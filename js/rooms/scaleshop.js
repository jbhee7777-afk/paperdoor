/* 17장 「너구리 저울 상점」 (4편) — 되찾을 것: 추(무게)
 * 시계탑 추가 사라져 가게 물건이 모두 천장에 둥둥 떠 있다. 너구리 상인 구루와 '무게'를 되찾는다.
 *  1 낚시: 가벼운 낚싯줄은 같이 떠오른다 → 납 추를 달아 천장의 놋쇠 추(4)를 끌어내린다 → 추 상자(1·2·4·8) 완성
 *  2 가짜 금화: 아홉 닢 중 하나가 가볍다. 저울은 두 번만 버틴다. 3·3·3으로 나누면 반드시 찾는다.
 *    (가짜는 '가장 많이 남는 쪽'으로 정해지므로 찍어서는 못 맞힌다. 세 번째 저울질·틀린 지목 → 섞어서 처음부터)
 *  3 대저울: 수평이면 (추 무게 × 눈금) = 물건 무게. 추 4를 눈금 6에, 추 8을 눈금 3에 걸어도 수평 → 은빛 상자 = 24
 *  4 금고 다이얼 24 → 똑같은 왕관 둘 (무게도 같다)
 *  5 넘친 물: 가득 찬 수조에 왕관을 넣고 넘친 물을 잰다. 무게가 같으면 더 많이 넘친(부피가 큰) 쪽이 가짜 → ㄱ이 진짜, 안에 추 줄
 *  6 물통: 5잔·3잔 통으로 자물쇠 양동이에 정확히 4잔 → 문이 열린다. 넘치면 쏟고 다시
 *  7 문 안쪽 고리의 시계탑 추를 추 줄로 들어 올리면 가게에 무게가 돌아온다
 */
(function () {
  const F = (s) => s.flags;
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const say = (api, t, ms) => api.say(t, ms || 0);
  const box = (container, cls) => {
    let b = container.querySelector('.' + cls);
    if (!b) { b = document.createElement('div'); b.className = cls; container.appendChild(b); }
    b.innerHTML = '';
    return b;
  };
  const btn = (parent, text, css, fn, label) => {
    const b = document.createElement('button'); b.className = 'plain-btn ss-btn'; b.textContent = text; b.setAttribute('aria-label', label || text);
    b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.appendChild(b); return b;
  };
  const img = (parent, src, css, cls) => { const im = document.createElement('img'); im.alt = ''; im.src = src; im.style.cssText = css; if (cls) im.className = cls; parent.appendChild(im); return im; };
  const cap = (parent, text, css) => { const d = document.createElement('div'); d.className = 'ss-cap'; d.style.cssText = css; d.textContent = text; parent.appendChild(d); return d; };

  // 끌어 옮기기: 끄는 동안(과 붓는 연출 동안)에는 타이머가 방을 다시 그려도 위젯을 그대로 둔다
  let grab = null, late = false, hold = null;
  const still = (fn) => (c, api, game) => { if ((grab && c.contains(grab)) || (hold && Date.now() < hold.till && c.contains(hold.el))) { late = true; return; } grab = hold = null; fn(c, api, game); };
  const drag = (api, el, end) => {
    let on = null, far = false, d = [0, 0]; const base = el.style.transform || '';
    el.onpointerdown = (e) => { e.stopPropagation(); e.preventDefault(); if (api.game.busy) return; on = api.game.toStage(e); far = false; d = [0, 0]; grab = el; late = false; try { el.setPointerCapture(e.pointerId); } catch (_) { /* 포인터 없는 기기 */ } };
    el.onpointermove = (e) => { if (!on) return; const p = api.game.toStage(e); d = [p[0] - on[0], p[1] - on[1]]; if (!far && Math.hypot(d[0], d[1]) < 10) return; if (!far) { far = true; el.style.zIndex = 40; el.style.transition = 'none'; api.sfx('tap'); } el.style.transform = `translate(${d[0]}px,${d[1]}px) ${base}`; };
    el.onpointerup = el.onpointercancel = (e) => { if (!on) return; const p = [on[0] + d[0], on[1] + d[1]]; on = null; grab = null; const l = late; late = false; end(far && e.type !== 'pointercancel', p, d); if (l) api.render(); };
    el.onclick = (e) => e.stopPropagation();
  };
  const div = (parent, cls, css, html) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; d.innerHTML = html || ''; parent.appendChild(d); return d; };
  // 접시 앞쪽 테두리만 남기는 모양 (접시 안에 담긴 물건 앞에 겹친다). 접시 그림은 (240,255)에서 오렸다
  const LIP = 'polygon(' + Array.from({ length: 21 }, (_, i) => { const x = 14 + i * 17.6, k = (x - 190) / 178; return `${x}px ${(300 + 25 * Math.sqrt(Math.max(0, 1 - k * k))).toFixed(1)}px`; }).join(',') + ',380px 385px,0px 385px)';

  /* ── 가짜 금화 (zoom/balance: 왼쪽 접시 가운데 x≈429, 오른쪽 x≈1171, 접시 윗면 y≈540) ── */
  const COIN_SLOTS = [386, 466, 546, 1064, 1142, 1220, 1298, 1376, 1454].map((x) => [x, 704]); // 자막에 가리지 않는 탁자 위 한 줄
  function coinState(f) {
    if (!f.coin) f.coin = { pos: Array(9).fill('T'), cand: [0, 1, 2, 3, 4, 5, 6, 7, 8], used: 0, last: null, pick: false };
    return f.coin;
  }
  function coinReset(f, why, api) {
    f.coin = null; coinState(f);
    if (why) say(api, why, 4600);
  }
  const balanceWidget = still((container, api, game) => {
    const f = api.flags;
    const b = box(container, 'ss-bal');
    const c = coinState(f);
    const ang = c.last === 'L' ? 4 : c.last === 'R' ? -4 : 0, dy = 377 * Math.sin((ang * Math.PI) / 180), src = game.src('props/bal_pan.webp');
    img(b, game.src('props/bal_beam.webp'), `left:360px;top:195px;width:880px;height:120px;transform-origin:440px 55px;transform:rotate(${ang}deg)`, 'ss-arm2');
    const coin = (i, x, y) => {
      const co = document.createElement('button'); co.className = 'ss-coin' + (c.pick ? ' pick' : '');
      co.style.cssText = `left:${x - 39}px;top:${y - 28}px;width:78px;height:56px`; co.setAttribute('aria-label', `금화 ${i + 1}`);
      co.innerHTML = `<img alt="" draggable="false" src="${game.src('props/coin.webp')}"><span>${i + 1}</span>`;
      drag(api, co, (moved, p) => {
        if (!moved) { coinClick(i); return; }
        if (c.pick) { balanceWidget(container, api, game); return; }
        const to = p[1] < 668 && p[0] < 700 ? 'L' : p[1] < 668 && p[0] > 900 ? 'R' : 'T';
        if (c.pos[i] !== to) { c.pos[i] = to; c.last = null; api.sfx('clink'); game.save(); }
        balanceWidget(container, api, game);
      });
      b.appendChild(co);
    };
    ['L', 'R'].forEach((side) => {
      const x = side === 'L' ? 240 : 994, y = 255 + (side === 'L' ? -dy : dy);
      img(b, src, `left:${x}px;top:${y}px;width:380px;height:385px`, 'ss-pan2');
      const on = c.pos.map((p, i) => (p === side ? i : -1)).filter((i) => i >= 0);
      on.forEach((ci, k) => { const row = k < 5 ? 0 : 1, n = row ? on.length - 5 : Math.min(5, on.length), jj = row ? k - 5 : k; coin(ci, x + 190 - (n - 1) * 27 + jj * 54, y + (on.length > 5 ? 278 + row * 20 : 292)); });
      img(b, src, `left:${x}px;top:${y}px;width:380px;height:385px;clip-path:${LIP}`, 'ss-pan2');
    });
    div(b, 'ss-hub', `background-image:url(${game.src('zoom/balance_bg.webp')})`);
    c.pos.forEach((p, i) => { if (p === 'T') coin(i, ...COIN_SLOTS[i]); });
    function coinClick(i) {
      if (game.busy) return;
      if (c.pick) {
        if (c.cand.length === 1 && c.cand[0] === i) {
          f.coinsDone = true; c.pick = false; api.give('silverbox'); api.sfx('unlock'); game.save();
          api.lock(5600);
          api.say(`구루: “맞아요! ${i + 1}번이 가짜예요. 딱 두 번 만에 찾다니!” 구루가 은빛 상자를 건넸어.`, 5600, { who: 'guru' });
          api.after(5600, () => api.say('구루: “금고 다이얼 숫자는 이 은빛 상자의 무게예요. 남쪽 대저울은 수평이 되면 (추 무게 × 눈금 번호) = 물건 무게랍니다.”', 7000, { who: 'guru', note: '구루의 쪽지' }));
          balanceWidget(container, api, game);
          return;
        }
        api.sfx('nope');
        coinReset(f, c.cand.length > 1 ? `구루: “어머, ${i + 1}번은 진짜예요. 아직 가짜일 수 있는 금화가 여럿 남았거든요.” 금화를 다시 섞었어.` : `구루: “${i + 1}번은 진짜예요!” 금화를 다시 섞었어.`, api);
        game.save(); balanceWidget(container, api, game); return;
      }
      c.pos[i] = c.pos[i] === 'T' ? 'L' : c.pos[i] === 'L' ? 'R' : 'T';
      c.last = null; api.sfx('clink'); game.save(); balanceWidget(container, api, game);
    }
    div(b, 'ss-rule', 'left:36px;top:304px;width:246px', `<b>남은 저울질 ${2 - c.used}번</b>${c.pick ? '가짜라고 생각하는 금화를 눌러요' : '금화를 접시로 끌어 올려요'}<hr>저울질은 두 번까지!<br>세 번째로 달면 <u>처음부터</u><br>잘못 골라도 <u>처음부터</u>`);
    btn(b, `달아 보기`, 'left:36px;top:90px;width:280px;height:58px', () => {
      if (game.busy) return;
      const L = c.pos.map((p, i) => (p === 'L' ? i : -1)).filter((i) => i >= 0), R = c.pos.map((p, i) => (p === 'R' ? i : -1)).filter((i) => i >= 0);
      if (c.used >= 2) { api.sfx('nope'); coinReset(f, '삐걱— 저울이 세 번째는 못 버텨! 금화가 와르르 섞였어. 처음부터 다시.', api); game.save(); balanceWidget(container, api, game); return; }
      if (!L.length || !R.length) { say(api, '양쪽 접시에 금화를 올려야 비교할 수 있어.'); return; }
      if (L.length !== R.length) { say(api, '양쪽 개수가 다르면 비교가 안 돼. 개수를 맞춰 봐.'); return; }
      // 가짜는 가장 많은 후보가 남는 쪽으로 (찍기로는 못 맞힌다)
      const inL = c.cand.filter((i) => L.includes(i)), inR = c.cand.filter((i) => R.includes(i)), off = c.cand.filter((i) => !L.includes(i) && !R.includes(i));
      const best = [['E', off], ['L', inL], ['R', inR]].sort((a, bb) => bb[1].length - a[1].length)[0];
      c.cand = best[1]; c.last = best[0]; c.used += 1; api.sfx('creak');
      say(api, c.last === 'E' ? '저울이 딱 수평이야. 올린 금화는 모두 진짜!' : c.last === 'L' ? '왼쪽 접시가 쓱 올라갔어. 왼쪽이 더 가벼워!' : '오른쪽 접시가 쓱 올라갔어. 오른쪽이 더 가벼워!', 3400);
      game.save(); balanceWidget(container, api, game);
    });
    btn(b, c.pick ? '고르기 그만' : '가짜 고르기', 'left:36px;top:160px;width:280px;height:58px', () => { c.pick = !c.pick; api.sfx('tap'); game.save(); balanceWidget(container, api, game); });
    btn(b, '모두 내리기', 'left:36px;top:230px;width:280px;height:58px', () => { c.pos = Array(9).fill('T'); c.last = null; api.sfx('tap'); game.save(); balanceWidget(container, api, game); });
  });

  /* ── 대저울 (zoom/steelyard_bare + 막대 그림: 받침점 555,450 · 눈금 1~10 x=715+82k) ── */
  const NOTCH = (n) => 715 + 82 * (n - 1);
  const WEIGHTS = [1, 2, 4, 8];
  const WSIZE = { 1: [46, 62], 2: [58, 79], 4: [72, 101], 8: [88, 120] }, SHELF_X = { 1: 905, 2: 1020, 4: 1145, 8: 1285 };
  const BOX_W = 24;
  const steelyardWidget = still((container, api, game) => {
    const f = api.flags;
    const b = box(container, 'ss-sy');
    f.hung = f.hung || {};
    const T = Object.entries(f.hung).reduce((a, [n, w]) => a + w * +n, 0);
    const B = f.boxHung ? BOX_W : 0;
    const ang = Math.max(-8, Math.min(8, (T - B) * 0.35));
    const g = document.createElement('div'); g.className = 'ss-beam';
    g.style.cssText = `transform-origin:555px 450px;transform:rotate(${ang}deg)`;
    if (f.boxHung) img(g, game.src('props/silverbox.webp'), 'left:93px;top:664px;width:166px;height:153px');
    img(g, game.src('zoom/steelyard_beam.webp'), 'left:100px;top:400px;width:1440px;height:320px');
    let front = '';
    Object.entries(f.hung).forEach(([n, w]) => {
      const x = NOTCH(+n), [ww, hh] = WSIZE[w], nk = 506 + hh * 0.2, r = ww * 0.19;
      // 눈금 홈에 건 놋쇠 고리: 홈에서 내려와 추의 목을 감는다
      front += `<path d="M${x - r} ${nk} L${x - 6} 440 Q${x} 428 ${x + 6} 440 L${x + r} ${nk} Q${x} ${nk + 11} ${x - r} ${nk}" fill="none" stroke="#2c1806" stroke-width="8" stroke-linejoin="round"/><path d="M${x - r} ${nk} L${x - 6} 440 Q${x} 428 ${x + 6} 440 L${x + r} ${nk} Q${x} ${nk + 11} ${x - r} ${nk}" fill="none" stroke="#d9a441" stroke-width="4" stroke-linejoin="round"/>`;
      weight(g, w, x, 500 + hh, +n);
    });
    g.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">${front}</svg>`);
    b.appendChild(g);
    for (let n = 1; n <= 10; n++) {
      const nb = document.createElement('button'); nb.className = 'ss-notch' + (f.held ? ' ready' : '');
      nb.style.cssText = `left:${NOTCH(n) - 34}px;top:${360 + Math.tan((ang * Math.PI) / 180) * (NOTCH(n) - 555)}px;width:68px;height:80px`;
      nb.innerHTML = `<span>${n}</span>`; nb.setAttribute('aria-label', `눈금 ${n}`);
      nb.onclick = (e) => {
        e.stopPropagation();
        if (f.held) { if (f.hung[n]) { say(api, '그 눈금엔 벌써 추가 걸려 있어.'); return; } f.hung[n] = f.held; f.held = null; api.sfx('clink'); }
        else if (f.hung[n]) { delete f.hung[n]; api.sfx('tap'); }
        else { say(api, '선반의 추를 끌어다 걸면 돼.'); return; }
        game.save(); steelyardWidget(container, api, game); after();
      };
      b.appendChild(nb);
    }
    // 추: 끌어서 눈금에 걸고, 끌어내려 선반에 되돌린다 (눌러서 집고 눌러서 걸어도 된다)
    function weight(parent, w, x, base, from) {
      const [ww, hh] = WSIZE[w], wb = document.createElement('button'); wb.className = 'ss-wt' + (f.held === w ? ' held' : '');
      wb.style.cssText = `left:${x - ww / 2}px;top:${base - hh}px;width:${ww}px;height:${hh}px`; wb.setAttribute('aria-label', `추 ${w}`);
      wb.innerHTML = `<img alt="" draggable="false" src="${game.src(`props/w${w}.webp`)}"><b style="font-size:${20 + ww * 0.2}px">${w}</b>`;
      drag(api, wb, (moved, p) => {
        if (!moved) { if (from) delete f.hung[from]; else f.held = f.held === w ? null : w; api.sfx('tap'); }
        else {
          const n = Math.round((p[0] - NOTCH(1)) / 82) + 1, ok = p[1] < 650 && p[1] > 300 && n >= 1 && n <= 10 && Math.abs(p[0] - NOTCH(n)) < 41;
          f.held = null;
          if (ok && f.hung[n] && n !== from) say(api, '그 눈금엔 벌써 추가 걸려 있어.');
          else { if (from) delete f.hung[from]; if (ok) f.hung[n] = w; api.sfx(ok ? 'clink' : 'tap'); }
        }
        game.save(); steelyardWidget(container, api, game); if (moved) after();
      });
      parent.appendChild(wb);
    }
    // 추 선반 (추 상자가 다 차야 빌릴 수 있다)
    img(b, game.src('props/shelf.webp'), 'left:820px;top:690px;width:640px;height:73px');
    const used = Object.values(f.hung);
    if (f.boxFull) {
      WEIGHTS.forEach((w) => { if (!used.includes(w)) weight(b, w, SHELF_X[w], 697, 0); });
    } else cap(b, '빌려 쓸 추가 없어. 추 상자가 다 차야 해', 'left:900px;top:610px;width:520px;font-size:22px');
    cap(b, !f.boxHung ? '갈고리가 비었어' : T === B ? '딱 수평!' : T > B ? '추 쪽이 무거워 기울었어' : '상자 쪽이 무거워 기울었어', 'left:80px;top:130px;width:400px');
    function after() {
      if (!f.boxHung) return;
      const t = Object.entries(f.hung).reduce((a, [n, w]) => a + w * +n, 0);
      if (t !== BOX_W) return;
      const one = Object.entries(f.hung).length === 1 ? Object.entries(f.hung)[0] : null;
      f.levels = f.levels || [];
      const key = Object.entries(f.hung).map(([n, w]) => `${w}@${n}`).sort().join('+');
      const again = f.levels.length > 0 && !f.levels.includes(key);
      if (!f.levels.includes(key)) f.levels.push(key);
      f.leveled = true; game.save(); api.sfx('shine');
      if (one) api.note('대저울', `추 ${one[1]}을 눈금 ${one[0]}에 걸었더니 은빛 상자와 수평.`);
      say(api, again ? '또 수평이야! 다르게 걸어도 (추 × 눈금)이 같으면 똑같이 수평이 되네.' : one ? `딱 수평! 추 ${one[1]}을 눈금 ${one[0]}에 걸었어.` : '딱 수평!', 4400);
    }
  });

  /* ── 금고 (zoom/safe: 다이얼 가운데 834,386) ── */
  const SAFE_MS = 15000;
  function safeWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-safe');
    const v = f.dial || 0;
    let ring = '';
    for (let k = 0; k < 40; k++) {
      const a = ((k * 9 - 90) * Math.PI) / 180, r1 = k % 5 ? 150 : 140;
      ring += `<path d="M${834 + Math.cos(a) * r1} ${386 + Math.sin(a) * r1} L${834 + Math.cos(a) * 168} ${386 + Math.sin(a) * 168}" stroke="#3a240c" stroke-width="${k % 5 ? 2 : 4}"/>`;
      if (k % 5 === 0) ring += `<text x="${834 + Math.cos(a) * 118}" y="${386 + Math.sin(a) * 118 + 9}" text-anchor="middle" font-size="26" fill="#3a240c" font-family="Gowun Batang, serif" font-weight="700">${k}</text>`;
    }
    b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">
      <g style="transform-origin:834px 386px;transform:rotate(${-v * 9}deg);transition:transform .25s">${ring}</g>
      <path d="M834 206 L818 180 L850 180 Z" fill="#8a2a1a" stroke="#3a1a0c" stroke-width="3"/></svg>`);
    cap(b, String(v), 'left:774px;top:362px;width:120px;font-size:34px');
    const turn = (d) => { if (game.busy || f.safeOpen) return; f.dial = (v + d + 40) % 40; api.sfx('dial'); game.save(); safeWidget(container, api, game); };
    btn(b, '◀ 10', 'left:560px;top:600px;width:130px;height:60px', () => turn(-10), '다이얼 10 왼쪽');
    btn(b, '◀ 1', 'left:700px;top:600px;width:130px;height:60px', () => turn(-1), '다이얼 1 왼쪽');
    btn(b, '1 ▶', 'left:840px;top:600px;width:130px;height:60px', () => turn(1), '다이얼 1 오른쪽');
    btn(b, '10 ▶', 'left:980px;top:600px;width:130px;height:60px', () => turn(10), '다이얼 10 오른쪽');
    btn(b, '손잡이 돌리기', 'left:330px;top:600px;width:220px;height:60px', () => {
      if (game.busy) return;
      if (left(f.safeJam) > 0) { api.sfx('locked'); say(api, `다이얼이 뻑뻑해. ${left(f.safeJam)}초만 기다리자.`); return; }
      if (v === BOX_W) {
        f.safeOpen = true; api.sfx('unlock'); game.save();
        say(api, '철컥! 금고 문이 열렸어. 안에… 똑같이 생긴 금 왕관이 두 개?', 4200);
        game.after(1400, () => { game.s.zoom = null; });
        return;
      }
      f.safeJam = Date.now() + SAFE_MS; api.sfx('locked'); game.save();
      say(api, '철컥… 꿈쩍도 안 해. 다이얼이 뻑뻑해졌어.', 3600);
      game.after(SAFE_MS + 100, () => {});
    });
  }

  /* ── 넘친 물 (zoom/tank: 물이 가득 찬 수조, 꼭지 아래 눈금컵 안쪽 x 770~990, 바닥 y 750) ── */
  const OVER = { 1: 3, 2: 4 }; // ㄱ(진짜) 3칸, ㄴ(가짜) 4칸
  const realOf = (f) => (f.swap ? 2 : 1), overOf = (f, k) => (k === realOf(f) ? OVER[1] : OVER[2]);
  const CNAME = { 1: 'ㄱ', 2: 'ㄴ' };
  const lvY = (n) => 750 - n * 26;
  const CROWN_MS = 20000;
  const tankWidget = still((container, api, game) => tankDraw(container, api, game));
  function tankDraw(container, api, game, dropping) {
    const f = api.flags;
    const b = box(container, 'ss-tank');
    f.over = f.over || {};
    const show = dropping ? 0 : f.cupNow || 0;
    let svg = '';
    if (show) svg += `<path d="M772 ${lvY(show)} L988 ${lvY(show)} L982 748 L778 748 Z" fill="rgba(120,180,205,.55)"/><path d="M772 ${lvY(show)} L988 ${lvY(show)}" stroke="#e6f6ff" stroke-width="3"/>`;
    Object.entries(f.over).forEach(([k, n]) => {
      if (+k === dropping) return;
      svg += `<path d="M752 ${lvY(n)} L1000 ${lvY(n)}" stroke="${k === '1' ? '#8a2a1a' : '#1a4a8a'}" stroke-width="3" stroke-dasharray="8 6"/>`;
    });
    if (dropping) svg += `<path class="ss-pour" d="M838 470 Q842 520 860 600" stroke="rgba(150,200,225,.9)" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">${svg}</svg>`);
    Object.entries(f.over).filter(([k]) => +k !== dropping).forEach(([k, n]) => cap(b, `왕관 ${CNAME[k]}`, `left:600px;top:${lvY(n) - 20}px;width:140px;font-size:20px;padding:2px 0`));
    [1, 2].forEach((k) => {
      const x = k === 1 ? 440 : 1010, cb = document.createElement('button'); cb.className = 'ss-crown';
      cb.style.cssText = `left:${x}px;top:244px;width:150px;height:110px`; cb.setAttribute('aria-label', `왕관 ${CNAME[k]} 넣기`);
      cb.innerHTML = `<img alt="" draggable="false" src="${game.src('props/crown.webp')}">`;
      const dip = (d) => {
        if (left(f.crownJam) > 0) { say(api, `구루가 왕관을 다시 닦는 중이야. ${left(f.crownJam)}초만.`); tankWidget(container, api, game); return; }
        game.busy = true; f.over[k] = overOf(f, k); f.cupNow = f.over[k]; game.save();
        if (f.over[1] && f.over[2]) api.note('넘친 물', `무게가 같은 두 왕관. ㄱ은 ${f.over[1]}칸, ㄴ은 ${f.over[2]}칸만큼 물이 넘쳤다.`);
        tankDraw(container, api, game, k);
        const el = container.querySelector(`[aria-label="왕관 ${CNAME[k]} 넣기"]`); hold = { el, till: Date.now() + 1700 };
        const to = [800 - x - 75, -12], from = d || [0, 0]; api.sfx('splash');
        if (el && el.animate) el.animate([{ transform: `translate(${from[0]}px,${from[1]}px)`, clipPath: 'inset(0 0 0 0)' }, { transform: `translate(${to[0]}px,${to[1] - 60}px)`, clipPath: 'inset(0 0 0 0)', offset: 0.35 }, { transform: `translate(${to[0]}px,${to[1]}px)`, clipPath: 'inset(0 0 25% 0)', offset: 0.55 }, { transform: `translate(${to[0]}px,${to[1] + 70}px)`, clipPath: 'inset(0 0 100% 0)' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
        game.after(1500, () => { game.busy = false; hold = null; if (game.s.zoom === 'tank') say(api, `왕관 ${CNAME[k]}을 넣었더니 물이 넘쳐 눈금컵에 ${f.over[k] || 0}칸만큼 받혔어. 왕관을 꺼내고 수조를 다시 가득 채웠어.`, 4600); });
      };
      if (!dropping) drag(api, cb, (moved, p, d) => { if (!moved) { dip(); return; } if (p[1] < 345 && p[1] > 90 && p[0] > 280 && p[0] < 1300) dip(d); else tankWidget(container, api, game); });
      b.appendChild(cb);
      cap(b, `왕관 ${CNAME[k]}`, `left:${x + 5}px;top:366px;width:140px;font-size:24px`);
    });
    btn(b, 'ㄱ이 진짜 금', 'left:1150px;top:40px;width:220px;height:56px', () => pick(1));
    btn(b, 'ㄴ이 진짜 금', 'left:1150px;top:106px;width:220px;height:56px', () => pick(2));
    function pick(k) {
      if (game.busy) return;
      if (left(f.crownJam) > 0) { say(api, `구루가 왕관을 다시 닦는 중이야. ${left(f.crownJam)}초만.`); return; }
      if (!f.over[1] || !f.over[2]) { say(api, '아직 몰라. 두 왕관을 모두 물에 넣어 보고 비교해야 해.'); return; }
      if (k === realOf(f)) {
        f.realPicked = true; api.take('crowns'); api.give('rope'); api.sfx('shine'); game.save();
        say(api, `왕관 ${CNAME[k]} 안쪽을 보니… 튼튼한 추 줄이 감겨 있어! 같은 무게인데 물이 덜 넘쳤으니, 더 작고 단단한 진짜 금이었던 거야.`, 6000);
        api.note('진짜 왕관', '무게가 같으면, 부피가 작은(물이 덜 넘친) 쪽이 더 무거운 재료 = 진짜 금.');
        game.after(1600, () => { game.s.zoom = null; });
        return;
      }
      // 틀리면 두 왕관이 뒤섞인다 (남은 하나를 누르는 찍기 방지)
      f.crownJam = Date.now() + CROWN_MS; f.swap = Math.random() < 0.5; f.over = {}; f.cupNow = 0; api.sfx('nope'); game.save();
      say(api, `왕관 ${CNAME[k]}을 살짝 긁어 보니… 속이 놋쇠야! 구루가 두 왕관을 반짝반짝 닦다가 그만 뒤섞어 버렸대. 물에 다시 넣어 봐야겠어.`, 5600);
      tankWidget(container, api, game);
      game.after(CROWN_MS + 100, () => {});
    }
  }

  /* ── 물통 (zoom/jugs_bg: 위쪽 수조 · 선반 위 큰 통 5잔, 작은 통 3잔, 양동이 · 오른쪽은 문 자물쇠에 이어진 저울) ──
   *  들어서 옮긴다: 빈 통 → 수조 = 가득 / 물 든 통 → 수조 = 비우기 / 통 → 통·양동이 = 붓기 / 양동이 → 저울 고리 = 무게 달기 */
  const BIG = 5, SMALL = 3, GOAL = 4, PAIL = 8;
  const JUG = { // 바닥 가운데 x, 크기, 입구 타원(그림 속 비율: x, y, rx, ry)
    jb: { n: '큰 통', cap: BIG, x: 322, w: 244, h: 253, img: 'jug_big', m: [0.42, 0.062, 0.2, 0.026], t: [0.42, 0.62] },
    js: { n: '작은 통', cap: SMALL, x: 545, w: 158, h: 170, img: 'jug_small', m: [0.4, 0.055, 0.2, 0.028], t: [0.4, 0.62] },
    bk: { n: '양동이', cap: PAIL, x: 728, w: 172, h: 180, img: 'bucket', m: [0.5, 0.145, 0.4, 0.088], t: null },
  };
  const LOCK = { x: 692, y: 227, s: 0.56 }, BASE = 655, HOOK = [929, 398];
  let hand = null;
  const lockAng = (f) => (!f.bkOn ? 6 : f.bk >= GOAL ? (f.bk === GOAL ? 0 : -6) : 6 - f.bk);
  const jugsWidget = still((container, api, game) => {
    const f = api.flags;
    f.jb = f.jb || 0; f.js = f.js || 0; f.bk = f.bk || 0; if (f.doorOpen) { f.bkOn = true; f.bk = GOAL; }
    const b = box(container, 'ss-jugs'), ang = lockAng(f), dy = 377 * LOCK.s * Math.sin((ang * Math.PI) / 180), pan = game.src('props/bal_pan.webp');
    // 저울: 왼쪽은 양동이 고리, 오른쪽은 '물 4잔' 추
    const L = div(b, 'ss-lock', `transform:translate(${LOCK.x}px,${LOCK.y}px) scale(${LOCK.s})`), ry = 255 + 377 * Math.sin((ang * Math.PI) / 180);
    img(L, game.src('props/bal_beam.webp'), `left:360px;top:195px;width:880px;height:120px;transform-origin:440px 55px;transform:rotate(${ang}deg)`, 'ss-arm2');
    img(L, game.src('props/bal_post.webp'), 'left:560px;top:80px;width:480px;height:695px');
    img(L, pan, `left:994px;top:${ry}px;width:380px;height:385px`, 'ss-pan2');
    img(L, game.src('props/w8.webp'), `left:1118px;top:${ry + 150}px;width:132px;height:180px`, 'ss-pan2');
    div(L, 'ss-pan2 ss-engr', `left:1118px;top:${ry + 226}px;width:132px;`, '4잔');
    img(L, pan, `left:994px;top:${ry}px;width:380px;height:385px;clip-path:${LIP}`, 'ss-pan2');
    const hy = HOOK[1] - dy;
    const rimY = hy + 62, at = (id) => (id === 'bk' && f.bkOn ? [HOOK[0], rimY + JUG.bk.h - 16] : [JUG[id].x, BASE]);
    b.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 1600 900" width="1600" height="900" fill="none" stroke-linecap="round"><path d="M${HOOK[0]} ${hy - 12}V${hy + 2}q0 14 -12 12q-9 -2 -8 -11" stroke="#2c1806" stroke-width="9"/><path d="M${HOOK[0]} ${hy - 12}V${hy + 2}q0 14 -12 12q-9 -2 -8 -11" stroke="#d9a441" stroke-width="5"/></svg>`);
    const els = {}, redraw = () => { game.save(); jugsWidget(container, api, game); };
    Object.keys(JUG).forEach((id) => {
      const J = JUG[id], [x, y] = at(id), n = f[id], [mx, my, rx, ryy] = J.m, full = n / J.cap;
      const el = document.createElement('button'); el.className = 'ss-jug' + (hand === id ? ' held' : ''); el.setAttribute('aria-label', J.n);
      el.style.cssText = `left:${x - J.w / 2}px;top:${y - J.h}px;width:${J.w}px;height:${J.h}px`;
      // 입구로 보이는 물: 많을수록 높고 넓다
      const wy = my + (1 - full) * ryy * 0.9, wk = 0.62 + full * 0.34;
      const water = n ? `<ellipse cx="${mx * J.w}" cy="${wy * J.h}" rx="${rx * J.w * wk}" ry="${ryy * J.h * wk}" fill="${full > 0.95 ? '#8fc6dc' : '#4f8ba6'}" stroke="#dff4fb" stroke-width="2"/><path d="M${(mx - rx * 0.4) * J.w} ${wy * J.h}h${rx * J.w * 0.5}" stroke="#eefaff" stroke-width="2.5" stroke-linecap="round"/>` : '';
      const handle = id === 'bk' ? (f.bkOn ? `<path d="M10 34 Q${J.w / 2} ${-2 * 48 - 26} ${J.w - 10} 34" fill="none" stroke="#1f1a16" stroke-width="9"/><path d="M10 34 Q${J.w / 2} ${-2 * 48 - 26} ${J.w - 10} 34" fill="none" stroke="#9aa0a2" stroke-width="5"/>` : `<path d="M8 38 Q${J.w / 2} 150 ${J.w - 8} 38" fill="none" stroke="#1f1a16" stroke-width="8"/><path d="M8 38 Q${J.w / 2} 150 ${J.w - 8} 38" fill="none" stroke="#9aa0a2" stroke-width="4.5"/>`) : '';
      el.innerHTML = `<img alt="" draggable="false" src="${game.src(`props/${J.img}.webp`)}"><svg viewBox="0 0 ${J.w} ${J.h}" width="${J.w}" height="${J.h}">${water}${handle}</svg>${J.t ? `<b style="left:${J.t[0] * 100}%;top:${J.t[1] * 100}%;font-size:${J.w * 0.19}px">${J.cap}잔</b>` : ''}`;
      if (!f.doorOpen) drag(api, el, (moved, p, d) => {
        if (moved) { hand = null; const to = where(p, id); if (to) act(id, to, d); else jugsWidget(container, api, game); return; }
        if (hand && hand !== id) { const h = hand; hand = null; act(h, id); return; }
        hand = hand === id ? null : id; api.sfx('tap');
        if (hand) say(api, `${J.n}을 들었어. ${n === 0 ? '비었어.' : n === J.cap ? '물이 가득 찼어.' : '물이 조금 들었어.'} 끌어서 수조나 ${id === 'bk' ? '저울 고리로' : '다른 통으로'} 옮길 수 있어.`.replace('큰 통을', '큰 통을').replace('양동이을', '양동이를'), 4200);
        jugsWidget(container, api, game);
      }); else el.style.pointerEvents = 'none';
      b.appendChild(el); els[id] = el;
    });
    if (hand && !f.doorOpen) { // 눌러서 들었을 때 누를 수 있는 곳
      const spot = (label, css, to) => { const s = document.createElement('button'); s.className = 'ss-spot'; s.setAttribute('aria-label', label); s.style.cssText = css; s.onclick = (e) => { e.stopPropagation(); const h = hand; hand = null; act(h, to); }; b.appendChild(s); };
      spot('수조 물', 'left:690px;top:84px;width:700px;height:120px;', 'tank'); if (hand === 'bk') { spot(f.bkOn ? '선반 자리' : '저울 고리', f.bkOn ? 'left:640px;top:470px;width:180px;height:190px;' : 'left:840px;top:370px;width:180px;height:270px;', f.bkOn ? 'shelf' : 'hook'); }
    }
    function where(p, id) {
      if (p[1] < 235 && p[0] > 480) return 'tank';
      const inb = (k) => { const [x, y] = at(k), J = JUG[k]; return k !== id && Math.abs(p[0] - x) < J.w / 2 + 18 && p[1] > y - J.h - 110 && p[1] < y + 40; };
      if (id === 'bk') return !f.bkOn && p[0] > 832 && p[0] < 1070 && p[1] > 300 ? 'hook' : f.bkOn && p[0] < 832 && p[1] > 400 ? 'shelf' : ['jb', 'js'].find(inb);
      return ['bk', 'js', 'jb'].find(inb);
    }
    function act(id, to, d) {
      if (game.busy) return;
      const J = JUG[id], el = els[id];
      if (to === 'hook' || to === 'shelf') { f.bkOn = to === 'hook'; api.sfx('clink'); weigh(); redraw(); return; }
      if (id === 'bk' && to !== 'tank') { api.sfx('nope'); say(api, '양동이는 입이 너무 넓어서 통에는 못 부어. 수조에 쏟을 수는 있어.', 4200); redraw(); return; }
      let tx, ty, pourIt = true;
      if (to === 'tank') { tx = 880; ty = 78; if (f[id] === 0) { if (id === 'bk') { api.sfx('nope'); say(api, '양동이로 바로 뜨면 몇 잔인지 알 수 없어. 통으로 재서 부어야 해.', 4200); redraw(); return; } f[id] = J.cap; pourIt = false; } else { f[id] = 0; if (id === 'bk') f.bkOn = false; } }
      else {
        const T = JUG[to], n = Math.min(f[id], T.cap - f[to]);
        if (!f[id]) { api.sfx('nope'); say(api, `${J.n}이 비었어. 먼저 수조에서 물을 떠야 해.`); redraw(); return; }
        if (!n) { api.sfx('nope'); say(api, `${T.n}${to === 'bk' ? '가' : '이'} 벌써 가득해서 더 못 부어.`); redraw(); return; }
        const [x, y] = at(to); tx = x + (T.m[0] - 0.5) * T.w; ty = y - T.h + T.m[1] * T.h; f[id] -= n; f[to] += n;
      }
      game.save();
      // 들어서 기울이는 모습 (값은 벌써 바뀌었으니 도중에 닫아도 된다)
      const [hx, hyy] = at(id), th = pourIt ? -62 : -28, r = (th * Math.PI) / 180, ox = -0.4 * J.w, oy = -0.46 * J.h;
      const sx = ox * Math.cos(r) - oy * Math.sin(r), sy = ox * Math.sin(r) + oy * Math.cos(r), cx = pourIt ? tx - sx + 4 : tx, cy = pourIt ? ty - sy - 34 : 118;
      const mv = [cx - hx, cy - (hyy - J.h / 2)], from = d || [0, 0], ms = 1250; hold = { el, till: Date.now() + ms + 200 }; game.busy = true; el.style.zIndex = 40;
      const T3 = (a, q) => `translate(${a[0]}px,${a[1]}px) rotate(${q}deg)`;
      if (el.animate) el.animate([{ transform: T3(from, 0) }, { transform: T3(mv, 0), offset: 0.28 }, { transform: T3(mv, th), offset: 0.45 }, { transform: T3(mv, th), offset: 0.78 }, { transform: T3([0, 0], 0) }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
      const fx = document.createElement('div'); fx.className = 'ss-stream'; b.appendChild(fx);
      if (pourIt) { fx.style.cssText = `left:${tx - 7}px;top:${ty - 34}px;height:${to === 'tank' ? 26 : 44}px`; } else fx.remove();
      game.after(350, () => api.sfx(pourIt ? 'water' : 'splash')); if (!pourIt) game.after(420, () => api.burst('bubble', tx, 96, 10));
      game.after(ms, () => { hold = null; game.busy = false; if (to === 'bk' && f.bkOn) weigh(); });
    }
    function weigh() {
      if (!f.bkOn || f.doorOpen) return;
      if (f.bk === GOAL) {
        f.doorOpen = true; game.save(); api.lock(2300); api.after(500, () => { api.sfx('unlock'); say(api, '저울이 딱 수평! 물 4잔이 맞았어. 철컥, 문이 열렸어.', 4600); });
        api.after(2300, () => { if (game.s.zoom === 'jugs') { game.s.zoom = null; game.s.view = 'west'; } });
      } else if (f.bk > GOAL) { api.sfx('nope'); say(api, '쿵! 양동이 쪽이 내려갔어. 4잔보다 많아. 수조에 쏟고 다시 재 보자.', 4600); }
      else say(api, f.bk ? '추 쪽이 아직 무거워. 물이 더 필요해.' : '빈 양동이로는 어림없어. 물 4잔을 담아야 수평이 돼.', 4000);
    }
  });

  function guruTalk(api) {
    const f = api.flags;
    if (!f.talked) {
      f.talked = true; api.lock(6000);
      api.say('구루: “어서 와요… 아니, 둥둥 떠오르지 마세요! 시계탑 추가 사라져서 가게 물건이 몽땅 무게를 잃었어요.”', 6000, { who: 'guru' });
      api.after(6000, () => api.say('구루: “추 상자 빈 홈에 맞는 추가 천장에 붙어 버렸어요. 그리고 금화 아홉 닢 중 하나는 가짜예요. 가짜는 조금 가볍지만, 늙은 저울은 딱 두 번만 버텨요.”', 7600, { who: 'guru', note: '구루의 부탁' }));
      return;
    }
    if (f.lifted) { api.say('구루: “무게가 돌아왔어요! 이제 셈도 장사도 척척이에요.”', 0, { who: 'guru' }); return; }
    if (f.doorOpen && f.realPicked) { api.say('구루: “문 안쪽 고리에 시계탑 추가 걸려 있어요. 추 줄로 들어 보세요!”', 0, { who: 'guru' }); return; }
    if (f.safeOpen && !f.realPicked) { api.say('구루: “진짜 금 왕관 안쪽에만 추 줄이 감겨 있어요. 둘 다 무게는 똑같아서 저울로는 못 가려요.”', 0, { who: 'guru' }); return; }
    if (f.coinsDone && !f.safeOpen) { api.say('구루: “대저울은 수평이 되면 (추 무게 × 눈금 번호) = 물건 무게예요. 벽의 곰과 생쥐 그림처럼요.”', 0, { who: 'guru' }); return; }
    if (!f.boxFull) { api.say('구루: “추 상자 빈 홈에 맞는 추부터요. 천장에 붙어서 사다리로도 안 닿아요.”', 0, { who: 'guru' }); return; }
    if (!f.coinsDone) { api.say('구루: “금화는 저울에 딱 두 번! 어떻게 나눠 올려야 반드시 찾을까요?”', 0, { who: 'guru' }); return; }
    api.say('구루: “서쪽 문 위 자물쇠는 물이 정확히 4잔이어야 수평이 돼요.”', 0, { who: 'guru' });
  }

  Engine.registerRoom({
    id: 'scaleshop',
    chapter: '17장',
    title: '너구리 저울 상점',
    assets: 'assets/rooms/scaleshop/',
    sky: ['assets/rooms/scaleshop/bg/north.webp', 'assets/rooms/scaleshop/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'north',
    hintWait: 45,
    isLit: () => true,
    ambient: (s) => (F(s).lifted ? 'party' : 'attic'),
    guide: { name: '너구리 구루', img: 'assets/rooms/scaleshop/props/guru_worry.webp' },
    intro: '종소리가 데려다준 곳은 작은 잡화점이야. 그런데 물건들이… 천장에 둥둥 붙어 있어!',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i);
      if (f.bkOn && f.bk === GOAL && !f.doorOpen) fix.set ? fix.set('doorOpen') : (f.doorOpen = true);
      if (f.coinsDone && !has('silverbox')) fix.give('silverbox');
      if (f.realPicked && !f.lifted && !has('rope')) fix.give('rope');
      if (f.lifted && !has('clockweight')) fix.give('clockweight');
      if (f.weightGot && !f.boxFull && !has('weight4')) fix.give('weight4');
    },

    items: {
      rod: { name: '낚싯대', img: 'items/rod.webp', desc: '가벼운 낚싯줄이 달린 낚싯대.' },
      sinker: { name: '납 추', img: 'items/sinker.webp', desc: '묵직한 납 낚시추. 이건 아직 무게가 남아 있어!' },
      rodS: { name: '추 단 낚싯대', img: 'items/rod.webp', desc: '줄 끝에 납 추를 달았어. 던지면 줄이 쭉 뻗어.' },
      weight4: { name: '놋쇠 추', img: 'items/weight.webp', desc: '점 네 개가 찍힌 놋쇠 추.' },
      silverbox: { name: '은빛 상자', img: 'props/silverbox.webp', desc: '고리가 달린 작은 은빛 상자. 이 무게가 금고 다이얼 숫자래.' },
      crowns: { name: '왕관 두 개', img: 'items/crowns.webp', desc: '똑같이 생긴 금 왕관 둘. 저울에 올려도 수평이야.' },
      rope: { name: '추 줄', img: 'items/rope.webp', desc: '진짜 금 왕관 안에 감겨 있던 튼튼한 줄.' },
      clockweight: { name: '시계탑 추', img: 'items/clockweight.webp', desc: '시계탑의 묵직한 놋쇠 추. 무게가 가득해.' },
    },
    combos: [
      { a: 'rod', b: 'sinker', result: 'rodS', say: '낚싯줄 끝에 납 추를 달았어. 이제 줄이 아래로 쭉 늘어져.' },
    ],

    views: {
      /* ───── 북쪽: 카운터, 접시저울, 추 상자, 모래시계 ───── */
      north: {
        name: '카운터',
        bg: (s) => (F(s).lifted ? 'bg/north-landed.webp' : 'bg/north.webp'),
        objects: [
          { id: 'boxWeight', img: 'props/w4.webp', x: 976, y: 449, w: 56, h: 62, show: (s) => !!F(s).boxFull },
          { id: 'balance', x: 0, y: 0, w: 0, h: 0, img: '', hit: [395, 290, 390, 270], label: '접시저울', click: (api) => (api.flags.talked ? api.zoom('balance') : say(api, '반짝이는 접시저울. 접시가 텅 비었어.')) },
          {
            id: 'wbox', x: 0, y: 0, w: 0, h: 0, img: '', hit: [865, 440, 310, 120], label: '추 상자',
            click: (api) => say(api, api.flags.boxFull ? '추 상자가 꽉 찼어. 1, 2, 4, 8. 이 넷이면 1부터 15까지 다 만들 수 있대.' : '홈이 넷인데 두 번째로 큰 홈이 비었어. 크기를 보니 4짜리 추 자리야.'),
            use: { weight4: (api) => { api.set('boxFull'); api.take('weight4'); api.sfx('clink'); api.say('놋쇠 추가 빈 홈에 쏙! 추 상자가 꽉 찼어.', 3000); api.after(3000, () => api.say('구루: “고마워요! 이제 대저울에 쓸 추를 빌려 드릴 수 있어요.”', 4200, { who: 'guru' })); } },
          },
          { id: 'hourglass', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1210, 400, 95, 165], label: '모래시계', look: '모래가 위로 둥둥 떠서 흐르질 않아.' },
          { id: 'bookcase', x: 0, y: 0, w: 0, h: 0, img: '', hit: [0, 20, 230, 380], label: '책장', look: (s) => (F(s).lifted ? '책들이 책장에 얌전히 꽂혔어.' : '책 몇 권이 책장에서 빠져나와 둥실 떠 있어.') },
          { id: 'window', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1360, 20, 150, 380], label: '창문', look: '창밖 나뭇잎도 위로 흩날려.' },
          {
            id: 'guru', img: (s) => (F(s).lifted ? 'props/guru_happy.webp' : F(s).coinsDone ? 'props/guru_wow.webp' : 'props/guru_worry.webp'), x: 222, y: 360, w: 170, h: 237, cls: 'bob',
            hit: [232, 368, 150, 225], label: '너구리 구루', click: guruTalk, wrong: '구루: “그건 여기 말고 다른 데 써 봐요.”',
          },
        ],
      },

      /* ───── 동쪽: 천장에 뜬 물건들, 사다리, 낚싯대 ───── */
      east: {
        name: '빈 선반',
        bg: (s) => (F(s).lifted ? 'bg/east-landed.webp' : 'bg/east.webp'),
        objects: [
          { id: 'ceilPatch', img: 'props/ceil_patch.webp', x: 846, y: 150, w: 70, h: 80, show: (s) => !!F(s).weightGot && !F(s).lifted },
          {
            id: 'ceiling', x: 0, y: 0, w: 0, h: 0, img: '', hit: [180, 0, 1260, 230], label: '천장에 뜬 물건들', show: (s) => !F(s).lifted,
            click: (api) => say(api, '병, 주전자, 장화, 양배추… 모두 천장에 붙었어. 너무 높아.'),
            use: {
              rod: (api) => say(api, '낚싯줄을 휙 던졌는데 줄까지 둥실 떠올라 버려. 줄 끝에 무거운 걸 달아야 해.'),
              rodS: (api) => { api.sfx('nope'); say(api, '납 추가 쭉 날아가 양배추를 감았어. 끌어내렸는데… 손을 놓자 다시 둥실. 이건 필요 없어.', 4200); },
            },
          },
          {
            id: 'ceilWeight', x: 0, y: 0, w: 0, h: 0, img: '', hit: [836, 145, 90, 90], label: '천장의 작은 놋쇠 추', show: (s) => !F(s).weightGot,
            click: (api) => say(api, '천장에 작은 놋쇠 추가 붙어 있어. 추 상자의 빈 홈에 맞을 것 같아! 그런데 너무 높아.'),
            use: {
              rod: (api) => say(api, '낚싯줄을 휙 던졌는데 줄까지 둥실 떠올라 버려. 줄 끝에 무거운 걸 달아야 해.'),
              rodS: (api, node) => { api.set('weightGot'); api.give('weight4', node); api.sfx('pick'); say(api, '납 추가 쭉 날아가 줄이 놋쇠 추를 칭칭! 살살 끌어내려 손에 꽉 쥐었어.', 4200); },
            },
          },
          { id: 'ladder', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1090, 630, 230, 230], label: '사다리', look: '맨 위 칸에 올라가도 천장엔 한참 모자라.' },
          { id: 'rod', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1370, 510, 100, 300], label: '낚싯대', show: (s) => !F(s).rodTaken, click: (api, node) => { api.set('rodTaken'); api.give('rod', node); api.sfx('pick'); say(api, '구석의 낚싯대를 챙겼어.'); } },
          { id: 'shelves', x: 0, y: 0, w: 0, h: 0, img: '', hit: [420, 300, 830, 300], label: '선반', look: (s) => (F(s).lifted ? '물건들이 제자리에 얌전히 앉았어.' : '물건이 다 날아가서 텅 비었어.') },
          { id: 'barrel', x: 0, y: 0, w: 0, h: 0, img: '', hit: [20, 640, 360, 220], label: '통과 상자', look: '통 뚜껑이 들썩들썩. 안의 사과가 떠오르려나 봐.' },
        ],
      },

      /* ───── 남쪽: 대저울, 금고, 곰과 생쥐 그림, 서랍장 ───── */
      south: {
        name: '대저울',
        bg: (s) => (F(s).safeOpen ? 'bg/south-open.webp' : 'bg/south.webp'),
        objects: [
          { id: 'crownsIn', img: 'items/crowns.webp', x: 1205, y: 640, w: 170, h: 146, show: (s) => !!F(s).safeOpen && !F(s).crownsTaken },
          { id: 'steelyard', x: 0, y: 0, w: 0, h: 0, img: '', hit: [330, 200, 740, 250], label: '대저울', click: (api) => api.zoom('steelyard') },
          { id: 'painting', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1100, 40, 360, 300], label: '곰과 생쥐 그림', look: '큰 곰은 시소 한가운데 가까이, 작은 생쥐는 맨 끝에 앉았어. 그런데 시소가 딱 수평이야!' },
          {
            id: 'safe', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1130, 400, 340, 400], label: '금고',
            click: (api, node) => {
              const f = api.flags;
              if (!f.safeOpen) { api.zoom('safe'); return; }
              if (!f.crownsTaken) { f.crownsTaken = true; api.give('crowns', node); api.sfx('pick'); api.say('왕관 두 개를 꺼냈어. 접시저울에 올려 보니 딱 수평. 무게가 똑같아.', 4200); api.after(4200, () => api.say('구루: “진짜 금 왕관 안쪽에만 추 줄이 감겨 있었어요. 하나는 가짜인데… 저울로는 못 가려요.”', 5200, { who: 'guru' })); return; }
              say(api, '금고가 텅 비었어.');
            },
          },
          {
            id: 'drawers', x: 0, y: 0, w: 0, h: 0, img: '', hit: [800, 480, 290, 310], label: '서랍장',
            click: (api, node) => { if (api.flags.sinkerTaken) { say(api, '서랍엔 단추와 실밖에 없어.'); return; } api.set('sinkerTaken'); api.give('sinker', node); api.sfx('pick'); say(api, '서랍에서 납 낚시추를 찾았어. 이건 아직 묵직해!'); },
          },
          { id: 'shelf', x: 0, y: 0, w: 0, h: 0, img: '', hit: [330, 500, 450, 300], label: '선반', look: '두루마리와 빈 병들. 병 속 공기 방울이 위로만 몰려 있어.' },
        ],
      },

      /* ───── 서쪽: 접시 자물쇠 문, 물통, 수조 ───── */
      west: {
        name: '자물쇠 문',
        bg: (s) => (F(s).doorOpen ? 'bg/west-open.webp' : 'bg/west.webp'),
        objects: [
          { id: 'cwImg', img: 'props/clockweight.webp', x: 604, y: 452, w: 56, h: 138, show: (s) => !!F(s).doorOpen && !F(s).lifted },
          { id: 'lock', x: 0, y: 0, w: 0, h: 0, img: '', hit: [270, 0, 460, 205], label: '접시 자물쇠', look: (s) => (F(s).doorOpen ? '접시가 딱 수평이야.' : '왼쪽엔 양동이를 거는 자리, 오른쪽엔 “물 4잔”이라고 새긴 추. 양동이에 물이 정확히 4잔이어야 수평이 될 거야.') },
          {
            id: 'door', x: 0, y: 0, w: 0, h: 0, img: '', hit: [280, 215, 260, 640], label: '자물쇠 문',
            click: (api) => {
              const f = api.flags;
              if (!f.doorOpen) { api.sfx('locked'); say(api, '잠겼어. 문 위 접시 자물쇠가 기울어 있어.'); return; }
              if (!f.lifted) { say(api, '문 안쪽 고리에 묵직한 놋쇠 추가 걸려 있어. 시계탑 추야!'); return; }
              api.sfx('step'); api.win();
            },
          },
          {
            id: 'cw', x: 0, y: 0, w: 0, h: 0, img: '', hit: [570, 430, 120, 190], label: '시계탑 추', show: (s) => !!F(s).doorOpen && !F(s).lifted,
            click: (api) => say(api, '꿈쩍도 안 해. 이 추만은 무게가 그대로라 맨손으로는 고리에서 못 빼. 튼튼한 줄을 걸어 들어야 해.'),
            use: {
              rope: (api, node) => {
                api.set('lifted'); api.take('rope'); api.give('clockweight', node); api.sfx('grow'); api.save();
                api.say('추 줄을 고리에 걸어 영차 들어 올렸어! 그 순간 쿵, 쿵… 가게 물건들이 하나둘 제자리로 내려앉았어.', 5600);
                api.after(5600, () => api.say('구루: “무게가 돌아왔어요! 이 추를 시계탑에 꼭 달아 주세요.”', 4600, { who: 'guru' }));
              },
            },
          },
          { id: 'jugs', x: 0, y: 0, w: 0, h: 0, img: '', hit: [800, 130, 360, 190], label: '물통 선반', click: (api) => api.zoom('jugs') },
          {
            id: 'tank', x: 0, y: 0, w: 0, h: 0, img: '', hit: [730, 520, 650, 300], label: '물 수조',
            click: (api) => say(api, api.flags.crownsTaken && !api.flags.realPicked ? '물이 찰랑찰랑 가득 찼어. 무엇이든 넣으면 넘칠 거야.' : '물이 가장자리까지 찰랑찰랑 가득 찼어.'),
            use: { crowns: (api) => { api.sfx('splash'); api.zoom('tank'); } },
          },
          { id: 'tap', x: 0, y: 0, w: 0, h: 0, img: '', hit: [970, 390, 100, 100], label: '수도꼭지', look: '물은 여기서 마음껏 받을 수 있어.' },
          { id: 'westBarrel', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1400, 560, 75, 260], label: '통', look: '빈 나무통.' },
        ],
      },
    },

    zooms: {
      balance: { bg: 'zoom/balance_bg.webp', note: ['가짜 금화', '아홉 닢 중 하나가 조금 가볍다. 저울질은 두 번뿐.'], widget: balanceWidget },
      steelyard: {
        bg: 'zoom/steelyard_bare.webp', note: ['대저울', '왼쪽 갈고리에 물건, 오른쪽 눈금 1~10에 추를 건다.'], widget: steelyardWidget,
        objects: [{
          id: 'syHook', x: 0, y: 0, w: 0, h: 0, img: '', hit: [90, 560, 200, 200], label: '대저울 갈고리',
          click: (api) => { const f = api.flags; if (f.boxHung) { f.boxHung = false; api.sfx('tap'); say(api, '상자를 내렸어.'); } else say(api, '빈 갈고리야. 달아 볼 물건을 걸 수 있어.'); },
          use: { silverbox: (api) => { api.set('boxHung'); api.sfx('clink'); say(api, '은빛 상자를 갈고리에 걸었어. 막대가 상자 쪽으로 기울었어.'); } },
        }],
      },
      safe: { bg: 'zoom/safe.webp', widget: safeWidget },
      tank: { bg: 'zoom/tank.webp', note: ['물 수조', '가장자리까지 물이 가득. 넘친 물은 꼭지 아래 눈금컵으로 흐른다.'], widget: tankWidget },
      jugs: { bg: 'zoom/jugs_bg.webp', note: ['물통', '큰 통 5잔, 작은 통 3잔. 눈금은 없다. 빈 통을 수조에 담그면 가득, 물 든 통을 수조에 가져가면 쏟아진다. 양동이에 정확히 4잔을 담아 저울 고리에 건다.'], widget: jugsWidget },
    },

    hints(s) {
      const f = s.flags, h = (i) => s.inv.includes(i);
      if (f.lifted) return { key: 'go', steps: ['가게에 무게가 돌아왔어요!', '서쪽 문이 열려 있어요.', '서쪽 자물쇠 문을 누르세요.'] };
      if (!f.talked) return { key: 'talk', steps: ['카운터 위에 누가 있어요.', '북쪽 카운터의 너구리예요.', '북쪽 너구리 구루를 누르세요.'] };
      if (!f.weightGot) return { key: 'fish', steps: ['추 상자 빈 홈에 맞는 추는 동쪽 천장에 붙었어요. 사다리로는 안 닿아요.', '낚싯줄만 던지면 줄도 둥실 떠올라요. 아직 무게가 남은 납 추를 달아 보세요. 납 추는 남쪽 서랍장에 있어요.', '낚싯대 + 납 추를 합쳐서 동쪽 천장의 작은 놋쇠 추에 쓰세요.'] };
      if (!f.boxFull) return { key: 'box', steps: ['놋쇠 추를 얻었어요.', '북쪽 추 상자의 빈 홈에 맞아요.', '놋쇠 추를 고른 채 북쪽 추 상자를 누르세요.'] };
      if (!f.coinsDone) return { key: 'coins', steps: ['가짜 금화는 두 번 만에 반드시 찾을 수 있어요. 한 번 달 때 세 갈래(왼쪽·오른쪽·안 올림)로 나뉘는 걸 이용해요.', '3닢·3닢을 양쪽에 올려요. 올라간 쪽에 가짜가 있고, 수평이면 안 올린 3닢에 있어요.', '남은 3닢 중 1닢·1닢을 양쪽에 올려요. 올라간 쪽이 가짜, 수평이면 안 올린 1닢이 가짜예요.'] };
      if (!f.safeOpen && !(f.levels || []).length) return { key: 'steel', steps: ['금고 다이얼 숫자는 은빛 상자의 무게예요. 남쪽 대저울로 재요.', '은빛 상자를 갈고리에 걸고 추를 눈금에 걸어요. 수평이면 (추 무게 × 눈금 번호) = 상자 무게예요.', '추 4를 눈금 6에 걸어 보세요. 수평이 돼요.'] };
      if (!f.safeOpen) return { key: 'safe', steps: ['대저울이 수평일 때 (추 무게 × 눈금 번호)를 계산해요.', '추 4 × 눈금 6 = 24. 추 8 × 눈금 3도 24예요.', '남쪽 금고 다이얼을 24에 맞추고 손잡이를 돌리세요.'] };
      if (!f.realPicked) {
        if (!f.crownsTaken) return { key: 'crowns', steps: ['금고가 열렸어요.', '안에 왕관 두 개가 있어요.', '남쪽 금고를 눌러 왕관을 꺼내세요.'] };
        return { key: 'tank', steps: ['무게가 같은 두 왕관 중 진짜 금을 가려야 해요. 물이 가득 찬 수조가 있죠.', '물에 넣으면 왕관 부피만큼 물이 넘쳐요. 무게가 같으면 금은 무거운 재료라 더 작아요. 물이 덜 넘친 쪽이 진짜예요.', '왕관 두 개를 서쪽 수조에 쓰고 둘 다 넣어 본 뒤, 물이 덜 넘친(3칸) 왕관을 고르세요.'] };
      }
      if (!f.doorOpen) return { key: 'jugs', steps: ['물통 선반의 양동이에 물을 정확히 4잔 담아 저울에 걸어야 해요. 통은 5잔짜리와 3잔짜리뿐이에요.', '큰 통을 채워 작은 통에 부으면 큰 통엔 2잔이 남아요. 이 2잔을 잘 써 보세요. 물 든 통을 수조에 가져가면 비워져요.', '큰 통 채우기, 큰 통을 작은 통에 붓기, 작은 통 비우기, 큰 통을 작은 통에 붓기, 큰 통 채우기, 큰 통을 작은 통에 붓기. 큰 통에 남은 4잔을 양동이에 붓고 양동이를 저울 고리에 거세요.'] };
      if (h('rope')) return { key: 'lift', steps: ['문이 열렸어요. 안쪽 고리에 시계탑 추가 있어요.', '맨손으로는 안 빠져요. 튼튼한 줄이 있죠.', '추 줄을 고른 채 서쪽 문 안의 시계탑 추를 누르세요.'] };
      return { key: 'lift', steps: ['시계탑 추가 문 안에 있어요.', '추 줄이 필요해요.', '서쪽 문 안의 시계탑 추에 추 줄을 쓰세요.'] };
    },

    ending: {
      title: '무게가 돌아온 가게',
      text: ['시계탑 추를 들어 올리자 둥둥 떠 있던 병과 장화와 양배추가 쿵, 쿵 제자리에 내려앉았어요.', '구루는 금화를 세고, 주판알을 튕기고, 모래시계를 뒤집었어요. 이번엔 모래가 사르르 아래로 흘렀지요.', '“추를 시계탑에 꼭 달아 주세요. 다음 쪽은… 해가 한 자리에 멈춘 정원이래요.”'],
      next: '4편 두 번째 부품, 추를 되찾았어요!',
      image: 'assets/rooms/scaleshop/bg/west-open.webp',
    },
  });
})();
