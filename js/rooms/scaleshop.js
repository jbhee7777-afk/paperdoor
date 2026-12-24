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

  /* ── 가짜 금화 (zoom/balance: 왼쪽 접시 가운데 x≈429, 오른쪽 x≈1171, 접시 윗면 y≈540) ── */
  const COIN_SLOTS = [[60, 625], [160, 625], [260, 625], [360, 625], [460, 625], [1080, 625], [1180, 625], [1280, 625], [1380, 625]];
  const PANX = { L: 429, R: 1171 };
  function coinState(f) {
    if (!f.coin) f.coin = { pos: Array(9).fill('T'), cand: [0, 1, 2, 3, 4, 5, 6, 7, 8], used: 0, last: null, pick: false };
    return f.coin;
  }
  function coinReset(f, why, api) {
    f.coin = null; coinState(f);
    if (why) say(api, why, 4600);
  }
  function balanceWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-bal');
    const c = coinState(f);
    const tilt = c.last === 'L' ? { L: -20, R: 20 } : c.last === 'R' ? { L: 20, R: -20 } : { L: 0, R: 0 };
    ['L', 'R'].forEach((side) => {
      const x = side === 'L' ? 230 : 975;
      const pan = document.createElement('div'); pan.className = 'ss-pan';
      pan.style.cssText = `left:${x}px;top:${265 + tilt[side]}px;width:400px;height:390px;background:url(${game.src('zoom/balance.webp')}) ${-x}px -265px / 1600px 900px`;
      b.appendChild(pan);
      const on = c.pos.map((p, i) => (p === side ? i : -1)).filter((i) => i >= 0);
      on.forEach((ci, k) => {
        const row = k < 5 ? 0 : 1, n = row ? on.length - 5 : Math.min(5, on.length), j = row ? k - 5 : k;
        const cx = PANX[side] - (n - 1) * 26 + j * 52, cy = 500 - row * 30 + tilt[side];
        const co = document.createElement('button'); co.className = 'ss-coin' + (c.pick ? ' pick' : '');
        co.style.cssText = `left:${cx - 34}px;top:${cy}px;width:68px;height:52px`; co.setAttribute('aria-label', `금화 ${ci + 1}`);
        co.innerHTML = `<img alt="" src="${game.src('props/coin.webp')}"><span>${ci + 1}</span>`;
        co.onclick = (e) => { e.stopPropagation(); coinClick(ci); };
        b.appendChild(co);
      });
    });
    c.pos.forEach((p, i) => {
      if (p !== 'T') return;
      const [x, y] = COIN_SLOTS[i];
      const co = document.createElement('button'); co.className = 'ss-coin' + (c.pick ? ' pick' : '');
      co.style.cssText = `left:${x - 36}px;top:${y}px;width:72px;height:56px`; co.setAttribute('aria-label', `금화 ${i + 1}`);
      co.innerHTML = `<img alt="" src="${game.src('props/coin.webp')}"><span>${i + 1}</span>`;
      co.onclick = (e) => { e.stopPropagation(); coinClick(i); };
      b.appendChild(co);
    });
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
    cap(b, c.pick ? '가짜라고 생각하는 금화를 누르세요' : `금화를 누르면 왼쪽 → 오른쪽 → 내리기 · 남은 저울질 ${2 - c.used}번`, 'left:36px;top:300px;width:300px;font-size:21px');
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
  }

  /* ── 대저울 (zoom/steelyard_bare + 막대 그림: 받침점 555,450 · 눈금 1~10 x=715+82k) ── */
  const NOTCH = (n) => 715 + 82 * (n - 1);
  const WEIGHTS = [1, 2, 4, 8];
  const WSIZE = { 1: [34, 46], 2: [42, 57], 4: [50, 70], 8: [64, 87] };
  const BOX_W = 24;
  function steelyardWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-sy');
    f.hung = f.hung || {};
    const T = Object.entries(f.hung).reduce((a, [n, w]) => a + w * +n, 0);
    const B = f.boxHung ? BOX_W : 0;
    const ang = Math.max(-8, Math.min(8, (T - B) * 0.35));
    const g = document.createElement('div'); g.className = 'ss-beam';
    g.style.cssText = `transform-origin:555px 450px;transform:rotate(${ang}deg)`;
    img(g, game.src('zoom/steelyard_beam.webp'), 'left:100px;top:400px;width:1440px;height:320px');
    let lines = '';
    Object.entries(f.hung).forEach(([n, w]) => {
      const x = NOTCH(+n), [ww, hh] = WSIZE[w];
      lines += `<path d="M${x} 440 L${x} 500" stroke="#5a3a12" stroke-width="3"/>`;
      img(g, game.src(`props/w${w}.webp`), `left:${x - ww / 2}px;top:500px;width:${ww}px;height:${hh}px`);
    });
    if (f.boxHung) { lines += '<path d="M180 690 L180 712" stroke="#5a3a12" stroke-width="3"/>'; img(g, game.src('props/silverbox.webp'), 'left:118px;top:700px;width:124px;height:114px'); }
    g.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">${lines}</svg>`);
    b.appendChild(g);
    for (let n = 1; n <= 10; n++) {
      const nb = document.createElement('button'); nb.className = 'ss-notch' + (f.held ? ' ready' : '');
      nb.style.cssText = `left:${NOTCH(n) - 34}px;top:${360 + Math.tan((ang * Math.PI) / 180) * (NOTCH(n) - 555)}px;width:68px;height:80px`;
      nb.innerHTML = `<span>${n}</span>`; nb.setAttribute('aria-label', `눈금 ${n}`);
      nb.onclick = (e) => {
        e.stopPropagation();
        if (f.held) { if (f.hung[n]) { say(api, '그 눈금엔 벌써 추가 걸려 있어.'); return; } f.hung[n] = f.held; f.held = null; api.sfx('clink'); }
        else if (f.hung[n]) { delete f.hung[n]; api.sfx('tap'); }
        else { say(api, '아래 추 받침에서 추를 먼저 집어.'); return; }
        game.save(); steelyardWidget(container, api, game); after();
      };
      b.appendChild(nb);
    }
    // 추 받침 (추 상자가 다 차야 빌릴 수 있다)
    const used = Object.values(f.hung);
    if (f.boxFull) {
      WEIGHTS.forEach((w, i) => {
        if (used.includes(w)) return;
        const [ww, hh] = WSIZE[w], x = 960 + i * 110;
        const wb = document.createElement('button'); wb.className = 'piece ss-wt' + (f.held === w ? ' held' : '');
        wb.style.cssText = `left:${x - ww / 2}px;top:${672 - hh}px;width:${ww}px;height:${hh}px`;
        wb.setAttribute('aria-label', `추 ${w}`);
        wb.innerHTML = `<img alt="" src="${game.src(`props/w${w}.webp`)}">`;
        wb.onclick = (e) => { e.stopPropagation(); f.held = f.held === w ? null : w; api.sfx('tap'); game.save(); steelyardWidget(container, api, game); };
        b.appendChild(wb);
        cap(b, String(w), `left:${x - 24}px;top:676px;width:48px;font-size:20px;padding:0`);
      });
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
  }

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
  function tankWidget(container, api, game, dropping) {
    const f = api.flags;
    const b = box(container, 'ss-tank');
    f.over = f.over || {};
    const show = dropping ? 0 : f.cupNow || 0;
    let svg = '';
    if (show) svg += `<path d="M772 ${lvY(show)} L988 ${lvY(show)} L982 748 L778 748 Z" fill="rgba(120,180,205,.55)"/><path d="M772 ${lvY(show)} L988 ${lvY(show)}" stroke="#e6f6ff" stroke-width="3"/>`;
    Object.entries(f.over).forEach(([k, n]) => {
      svg += `<path d="M752 ${lvY(n)} L1000 ${lvY(n)}" stroke="${k === '1' ? '#8a2a1a' : '#1a4a8a'}" stroke-width="3" stroke-dasharray="8 6"/>`;
    });
    if (dropping) svg += `<path class="ss-pour" d="M838 470 Q842 520 860 600" stroke="rgba(150,200,225,.9)" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">${svg}</svg>`);
    Object.entries(f.over).forEach(([k, n]) => cap(b, `왕관 ${CNAME[k]}`, `left:600px;top:${lvY(n) - 20}px;width:140px;font-size:20px;padding:2px 0`));
    [1, 2].forEach((k) => {
      const x = k === 1 ? 720 : 930;
      const cb = document.createElement('button'); cb.className = 'piece ss-crown' + (dropping === k ? ' drop' : '');
      cb.style.cssText = `left:${x}px;top:30px;width:160px;height:117px`; cb.setAttribute('aria-label', `왕관 ${CNAME[k]} 넣기`);
      cb.innerHTML = `<img alt="" src="${game.src('props/crown.webp')}">`;
      cb.onclick = (e) => {
        e.stopPropagation(); if (game.busy) return;
        if (left(f.crownJam) > 0) { say(api, `구루가 왕관을 다시 닦는 중이야. ${left(f.crownJam)}초만.`); return; }
        game.busy = true; api.sfx('splash');
        tankWidget(container, api, game, k);
        game.after(1500, () => {
          game.busy = false; f.over[k] = overOf(f, k); f.cupNow = f.over[k];
          say(api, `왕관 ${CNAME[k]}을 넣었더니 물이 넘쳐 눈금컵에 ${f.over[k]}칸만큼 받혔어. 왕관을 꺼내고 수조를 다시 가득 채웠어.`, 4600);
          if (f.over[1] && f.over[2]) api.note('넘친 물', `무게가 같은 두 왕관. ㄱ은 ${f.over[1]}칸, ㄴ은 ${f.over[2]}칸만큼 물이 넘쳤다.`);
        });
      };
      b.appendChild(cb);
      cap(b, `왕관 ${CNAME[k]}`, `left:${x + 20}px;top:146px;width:120px;font-size:22px`);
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

  /* ── 물통 (zoom/jugs: 큰 통 5잔 · 작은 통 3잔 · 자물쇠 양동이) ── */
  const BIG = 5, SMALL = 3, GOAL = 4;
  const amount = (n, full) => (n === 0 ? '비었음' : n === full ? '가득' : '물이 조금 있음');
  function jugsWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-jugs');
    f.jb = f.jb || 0; f.js = f.js || 0; f.bk = f.bk || 0;
    if (f.doorOpen) { cap(b, '양동이 물 4잔 · 자물쇠가 열렸어', 'left:980px;top:220px;width:440px'); return; }
    const act = (fn, sound) => () => { if (game.busy) return; fn(); api.sfx(sound || 'water'); check(); game.save(); jugsWidget(container, api, game); };
    const pour = (from, to, cap2) => { const n = Math.min(f[from], cap2 - f[to]); f[from] -= n; f[to] += n; };
    btn(b, '큰 통 가득 채우기', 'left:20px;top:250px;width:280px;height:48px', act(() => { f.jb = BIG; }));
    btn(b, '큰 통 비우기', 'left:20px;top:306px;width:280px;height:48px', act(() => { f.jb = 0; }, 'splash'));
    btn(b, '큰 통 → 작은 통에 붓기', 'left:20px;top:362px;width:280px;height:48px', act(() => pour('jb', 'js', SMALL)));
    btn(b, '큰 통 → 양동이에 붓기', 'left:20px;top:418px;width:280px;height:48px', act(() => { f.bk += f.jb; f.jb = 0; }));
    btn(b, '작은 통 가득 채우기', 'left:700px;top:130px;width:310px;height:44px', act(() => { f.js = SMALL; }));
    btn(b, '작은 통 비우기', 'left:700px;top:180px;width:310px;height:44px', act(() => { f.js = 0; }, 'splash'));
    btn(b, '작은 통 → 큰 통에 붓기', 'left:700px;top:230px;width:310px;height:44px', act(() => pour('js', 'jb', BIG)));
    btn(b, '작은 통 → 양동이에 붓기', 'left:700px;top:280px;width:310px;height:44px', act(() => { f.bk += f.js; f.js = 0; }));
    cap(b, `큰 통(5잔) · ${amount(f.jb, BIG)}`, 'left:330px;top:470px;width:340px;font-size:22px');
    cap(b, `작은 통(3잔) · ${amount(f.js, SMALL)}`, 'left:720px;top:520px;width:300px;font-size:22px');
    cap(b, `자물쇠 양동이 · ${f.bk ? '물이 있음' : '비었음'}`, 'left:1050px;top:470px;width:310px;font-size:22px');
    function check() {
      if (f.bk === GOAL) {
        f.doorOpen = true; api.sfx('unlock');
        say(api, '양동이를 자물쇠 접시에 올리자 저울이 딱 수평! 철컥, 문이 열렸어.', 4600);
        game.after(1600, () => { game.s.zoom = null; game.s.view = 'west'; });
      } else if (f.bk > GOAL) {
        f.bk = 0; api.sfx('nope');
        say(api, '양동이를 올렸더니 접시가 쿵 내려가. 4잔보다 많은가 봐. 양동이를 비웠어.', 4200);
      } else if (f.bk > 0 && api.flags.bkSaid !== f.bk) {
        f.bkSaid = f.bk; say(api, '양동이를 올려 봤는데 접시가 아직 들려 있어. 물이 더 필요해.', 3600);
      }
    }
  }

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
        bg: 'bg/north.webp',
        objects: [
          { id: 'boxWeight', img: 'props/w4.webp', x: 981, y: 440, w: 54, h: 76, show: (s) => !!F(s).boxFull },
          { id: 'balance', x: 0, y: 0, w: 0, h: 0, img: '', hit: [395, 290, 390, 270], label: '접시저울', click: (api) => (api.flags.talked ? api.zoom('balance') : say(api, '반짝이는 접시저울. 접시가 텅 비었어.')) },
          {
            id: 'wbox', x: 0, y: 0, w: 0, h: 0, img: '', hit: [865, 440, 310, 120], label: '추 상자',
            click: (api) => say(api, api.flags.boxFull ? '추 상자가 꽉 찼어. 1, 2, 4, 8. 이 넷이면 1부터 15까지 다 만들 수 있대.' : '홈이 넷인데 두 번째로 큰 홈이 비었어. 크기를 보니 4짜리 추 자리야.'),
            use: { weight4: (api) => { api.set('boxFull'); api.take('weight4'); api.sfx('clink'); api.say('놋쇠 추가 빈 홈에 쏙! 추 상자가 꽉 찼어.', 3000); api.after(3000, () => api.say('구루: “고마워요! 이제 대저울에 쓸 추를 빌려 드릴 수 있어요.”', 4200, { who: 'guru' })); } },
          },
          { id: 'hourglass', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1210, 400, 95, 165], label: '모래시계', look: '모래가 위로 둥둥 떠서 흐르질 않아.' },
          { id: 'bookcase', x: 0, y: 0, w: 0, h: 0, img: '', hit: [0, 20, 230, 380], label: '책장', look: '책 몇 권이 책장에서 빠져나와 둥실 떠 있어.' },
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
          { id: 'lock', x: 0, y: 0, w: 0, h: 0, img: '', hit: [270, 0, 460, 205], label: '접시 자물쇠', look: (s) => (F(s).doorOpen ? '접시가 딱 수평이야.' : '왼쪽 접시엔 빈 양동이, 오른쪽 접시엔 놋쇠 추. 양동이 안쪽에 물 4잔 눈금이 있어. 정확히 4잔이어야 수평이 될 거야.') },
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
      balance: { bg: 'zoom/balance.webp', note: ['가짜 금화', '아홉 닢 중 하나가 조금 가볍다. 저울질은 두 번뿐.'], widget: balanceWidget },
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
      jugs: { bg: 'zoom/jugs.webp', note: ['물통', '큰 통 5잔, 작은 통 3잔. 눈금이 없어서 가득 채우거나 다 비운 것만 알 수 있다. 자물쇠 양동이엔 정확히 4잔.'], widget: jugsWidget },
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
      if (!f.doorOpen) return { key: 'jugs', steps: ['서쪽 자물쇠 양동이에 물을 정확히 4잔 담아야 해요. 통은 5잔짜리와 3잔짜리뿐이에요.', '큰 통을 채워 작은 통에 부으면 큰 통엔 2잔이 남아요. 이 2잔을 잘 써 보세요.', '큰 통 채우기 → 큰 통→작은 통 → 작은 통 비우기 → 큰 통→작은 통 → 큰 통 채우기 → 큰 통→작은 통 → 큰 통→양동이.'] };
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
