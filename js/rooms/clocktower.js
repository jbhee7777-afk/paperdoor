/* 20장 「멈춘 시계탑」 (4편 결말) — 네 부품(종·추·진자·문자판)을 달아 시계를 다시 걷게 한다.
 * 생쥐 시계탑지기 째깍. 4편에서 배운 원리를 한 번 더, 조금 비틀어 쓴다.
 *  1 종 틀: 맨 위 고리에 가장 높은 소리 → 작은 종이 위 (16장: 작을수록 높다)
 *  2 추 올리기: 추 무게 12, 째깍 힘은 6. 줄 끝을 천장 고리에 묶고 움직도르래를 추에 달아야 두 가닥이 나눠 든다
 *  3 톱니 레일: 맞물린 톱니는 서로 반대로 돈다. 큰 톱니 둘도 틈에 꼭 맞지만 바늘이 거꾸로 돈다 → 가운데 둘 + 작은 하나(홀수)
 *  4 진자: 째깍 두 번에 한 번 왕복 = 1칸 진자의 두 배 시간 = 4칸 (18장 그네)
 *  5 문자판: 탑 안(뒤)에서 보면 숫자가 좌우로 뒤집혀 9가 오른쪽에 있다
 *  6 바늘: 마지막 장 "여덟 시" → 안에서는 오른쪽 아래(앞에서 본 4시 자리)
 *  7 종 치기: 마지막 장 네 귀퉁이 물결(많을수록 높은 소리)을 시곗바늘 도는 쪽으로 → 작은·큰·작은·가운데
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
  const hot = (parent, label, css, fn) => {
    const b = document.createElement('button'); b.className = 'ng-hot'; b.setAttribute('aria-label', label);
    b.style.cssText = css; if (fn) b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.appendChild(b); return b;
  };
  const img = (parent, src, css, cls) => { const im = document.createElement('img'); im.alt = ''; im.src = src; im.style.cssText = css; if (cls) im.className = cls; parent.appendChild(im); return im; };
  const cap = (parent, text, css) => { const d = document.createElement('div'); d.className = 'ss-cap'; d.style.cssText = css; d.textContent = text; parent.appendChild(d); return d; };
  const svg = (parent, inner, css) => {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;pointer-events:none;' + (css || '');
    d.innerHTML = `<svg viewBox="0 0 1600 900" width="1600" height="900" style="position:absolute;inset:0">${inner}</svg>`;
    parent.appendChild(d); return d;
  };
  const ready = (f) => !!(f.bellsOk && f.lift && f.gearOk && f.pend && f.dialIn && f.handOk);

  /* ── 손글씨 숫자 (선으로 그린 숫자, 거울에 비춘 듯 뒤집을 수 있다) ── */
  const DIG = {
    1: 'M-6 -14 L2 -22 L2 22',
    2: 'M-12 -12 Q-10 -24 2 -23 Q14 -22 12 -8 Q10 2 -12 22 L14 22',
    3: 'M-12 -18 Q2 -28 12 -16 Q14 -4 0 -2 Q16 0 13 13 Q8 26 -12 18',
    6: 'M10 -20 Q-4 -26 -10 -8 Q-14 8 -8 18 Q2 26 10 16 Q14 6 6 -1 Q-4 -6 -11 4',
    8: 'M0 -2 Q-12 -6 -10 -15 Q-6 -24 0 -23 Q8 -23 10 -15 Q12 -6 0 -2 Q-14 4 -12 13 Q-9 23 0 23 Q10 23 12 13 Q13 4 0 -2',
    9: 'M11 -4 Q4 6 -6 2 Q-14 -4 -10 -14 Q-4 -24 6 -22 Q13 -18 11 -4 Q9 14 -6 23',
  };
  const numeral = (n, x, y, s, mirror, color) => {
    const ds = String(n).split('');
    const g = ds.map((d, i) => `<path d="${DIG[d]}" transform="translate(${(i - (ds.length - 1) / 2) * 28} 0)"/>`).join('');
    return `<g transform="translate(${x} ${y}) scale(${mirror ? -s : s} ${s})" fill="none" stroke="${color}" stroke-width="${5 / s}" stroke-linecap="round" stroke-linejoin="round">${g}</g>`;
  };

  /* ── 소리 ── */
  const FREQ = { s: 1046, m: 784, l: 523 };
  const BELLNAME = { s: '작은 종', m: '가운데 종', l: '큰 종' };
  const ring = (k) => { if (window.Sfx) window.Sfx.tone(FREQ[k], 1.1); };

  /* ── 종 틀 (남쪽 벽 위에서 바로) ── */
  const HOOKS = [[322, 262], [322, 425], [322, 588]];
  const BELLH = { s: 92, m: 108, l: 124 };
  const BELLIMG = { s: 'props/bell_s.webp', m: 'props/bell_m.webp', l: 'props/bell_l.webp' };
  const BELLW = { s: 141 / 285, m: 154 / 289, l: 198 / 331 };
  const TUNE = ['s', 'l', 's', 'm'];

  function hang(api, i, k) {
    const f = api.flags;
    if (!f.hooks) f.hooks = [null, null, null];
    const t = left(f.jamBell);
    if (t > 0) { say(api, `째깍이 종 틀을 다시 조이는 중이야… ${t}초`); return; }
    if (f.hooks[i]) { say(api, '이 고리엔 벌써 종이 걸려 있어.'); return; }
    f.hooks[i] = k; api.take('bell_' + k); api.sfx('clink'); ring(k); api.save();
    if (f.hooks.every(Boolean)) {
      if (f.hooks[0] === 's' && f.hooks[1] === 'm' && f.hooks[2] === 'l') {
        f.bellsOk = true; api.save(); api.sfx('shine');
        say(api, '위에서부터 딩 — 동 — 덩. 소리가 계단처럼 차례로 낮아져! 종 틀이 딱 맞게 자리를 잡았어.', 5200);
        api.note('종 틀', '맨 위 작은 종(높은 소리), 가운데 종, 맨 아래 큰 종(낮은 소리). 종을 누르면 칠 수 있다.');
      } else {
        ['s', 'm', 'l'].forEach((b) => api.give('bell_' + b));
        f.hooks = [null, null, null]; f.jamBell = Date.now() + 15000; api.sfx('nope'); api.save();
        say(api, '종 틀이 삐걱 기울더니 종이 와르르 내려왔어. 째깍: “맨 위엔 가장 높은 소리가 와야 틀이 버텨요!” (15초)', 6400);
      }
    }
  }

  function ringBell(api, i) {
    const f = api.flags, k = (f.hooks || [])[i];
    if (!k) return;
    ring(k); api.anim('bell' + i + k, 'ct-ring', 700);
    if (!f.bellsOk) return;
    if (f.done) return;
    const t = left(f.jamRing);
    if (t > 0) { say(api, `종이 아직 웅웅 떨려… ${t}초 뒤에 다시 쳐 봐.`, 1800); return; }
    f.seq = (f.seq || []).concat(k); api.save();
    if (f.seq.length < 4) return;
    const seq = f.seq; f.seq = []; api.save();
    if (!ready(f)) {
      say(api, '종소리가 탑 안에 울려 퍼졌어. 하지만 시계가 아직 멈춰 있어서 아무 일도 일어나지 않아.', 4200);
      return;
    }
    if (seq.join() !== TUNE.join()) {
      f.jamRing = Date.now() + 10000; api.sfx('nope'); api.save();
      say(api, '시계가 째깍거리긴 하는데… 결말은 오지 않았어. 째깍: “마지막 장 테두리의 종소리 순서가 아니에요.” (10초)', 6000);
      return;
    }
    finale(api);
  }

  function finale(api) {
    const f = api.flags;
    f.done = true; api.save(); api.lock(9000);
    api.sfx('sunrise'); api.flash('#ffe6b8', 1800);
    api.say('딩 — 덩 — 딩 — 동! 마지막 종소리와 함께 큰 바늘이 째깍, 한 칸 움직였어!', 4400);
    api.after(4400, () => {
      api.go('north');
      api.say('째깍: “시계가 걸어요! 창밖이 밝아 와요… 서쪽 책상의 마지막 장을 봐요, 글자가 쓰이고 있어요!”', 6000, { who: 'jj' });
    });
  }

  /* ── 추와 도르래 (zoom/pulley) ── */
  const HUB = [1398, 408], FIX = [800, 318], ANCH = [660, 112];
  function pulleyWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ct-pul');
    const moving = !!f.mov, end = f.end || 'w'; // end: 'w'(추에 묶기) 'c'(천장 고리)
    const up = f.lift ? 250 : 0;
    const wx = moving ? 705 : 750, wTop = 585 - up;
    const rope = (d) => `<path d="${d}" fill="none" stroke="#6b4a23" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d6a866" stroke-width="5" stroke-dasharray="9 7" stroke-linecap="round"/>`;
    const wheel = (x, y, r) => `<g><circle cx="${x}" cy="${y}" r="${r + 6}" fill="#3b2a18"/><circle cx="${x}" cy="${y}" r="${r}" fill="#8a6a3c" stroke="#2c1d0f" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r - 12}" fill="none" stroke="#c99a52" stroke-width="5"/>${[0, 60, 120].map((a) => `<line x1="${x + Math.cos(a * Math.PI / 180) * (r - 12)}" y1="${y + Math.sin(a * Math.PI / 180) * (r - 12)}" x2="${x - Math.cos(a * Math.PI / 180) * (r - 12)}" y2="${y - Math.sin(a * Math.PI / 180) * (r - 12)}" stroke="#5a4020" stroke-width="7"/>`).join('')}<circle cx="${x}" cy="${y}" r="11" fill="#e8c27a" stroke="#2c1d0f" stroke-width="4"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#fff6d8"/></g>`;
    let g = '';
    // 천장 고리 + 고정도르래
    g += `<path d="M${FIX[0]} 250 L${FIX[0]} ${FIX[1] - 50}" stroke="#3b2a18" stroke-width="12"/>`;
    g += `<circle cx="${ANCH[0]}" cy="${ANCH[1] + 14}" r="16" fill="none" stroke="#b8893f" stroke-width="7"/>`;
    // 줄
    const into = `M${HUB[0]} ${HUB[1]} L${FIX[0] + 40} ${FIX[1] - 40} Q${FIX[0]} ${FIX[1] - 62} ${FIX[0] - 50} ${FIX[1]}`;
    if (moving) {
      const my = wTop - 38;
      if (end === 'c') g += rope(`${into} L750 ${my} Q705 ${my + 62} 660 ${my} L${ANCH[0]} ${ANCH[1] + 28}`);
      else g += rope(`${into} L750 ${my - 30} L${wx} ${my - 46}`);
    } else if (end === 'w') g += rope(`${into} L750 ${wTop}`);
    else g += rope(`${into} L750 500 Q705 560 680 470 L${ANCH[0]} ${ANCH[1] + 28}`);
    g += wheel(FIX[0], FIX[1], 50);
    svg(b, g);
    // 추
    const wh = 300, ww = Math.round(wh * 124 / 372);
    img(b, game.src('props/weight_body.webp'), `position:absolute;left:${wx - ww / 2}px;top:${wTop + 8}px;width:${ww}px;height:${wh}px;transition:top 2.4s ease-in-out;pointer-events:none`);
    if (moving) svg(b, `<line x1="${wx}" y1="${wTop - 38}" x2="${wx}" y2="${wTop + 16}" stroke="#3b2a18" stroke-width="9"/>${wheel(wx, wTop - 38, 44)}`);
    if (f.lift) { cap(b, '추가 위로 올라갔어! 기계에 힘이 들어왔어.', 'left:420px;top:96px;width:760px'); return; }
    // 고르는 단추
    const card = document.createElement('div'); card.className = 'ct-card'; card.style.cssText = 'left:60px;top:240px;width:360px'; b.appendChild(card);
    card.innerHTML = '<b>움직도르래</b>';
    btn(card, moving ? '추에 달려 있어 (떼기)' : '떼어 놓았어 (추에 달기)', 'position:static;display:block;width:100%;margin:8px 0', () => { f.mov = !f.mov; api.sfx('clink'); game.save(); pulleyWidget(container, api, game); }, '움직도르래 달기 떼기');
    const card2 = document.createElement('div'); card2.className = 'ct-card'; card2.style.cssText = 'left:60px;top:400px;width:360px'; b.appendChild(card2);
    card2.innerHTML = '<b>줄 끝 묶을 곳</b>';
    btn(card2, end === 'w' ? '추(쪽)에 묶었어 (바꾸기)' : '천장 고리에 묶었어 (바꾸기)', 'position:static;display:block;width:100%;margin:8px 0', () => { f.end = end === 'w' ? 'c' : 'w'; api.sfx('clink'); game.save(); pulleyWidget(container, api, game); }, '줄 끝 묶을 곳 바꾸기');
    btn(b, '손잡이 감기', 'left:1160px;top:560px;height:64px', () => {
      const t = left(f.jamPul);
      if (t > 0) { say(api, `째깍이 팔을 주무르는 중이야… ${t}초`); return; }
      if (!api.has('weight')) { say(api, '매달 추가 없어.'); return; }
      if (!moving && end === 'c') { api.sfx('nope'); say(api, '줄만 스르륵 감겨 올라와. 줄이 추를 안 잡았어!', 3400); return; }
      const strands = moving && end === 'c' ? 2 : 1;
      if (strands === 1) {
        f.jamPul = Date.now() + 12000; api.sfx('nope'); game.save();
        say(api, `째깍이 손잡이에 매달려도 꿈쩍 안 해. 줄 한 가닥이 추 무게 12를 혼자 다 들고 있어. 째깍 힘은 6까지래. (12초)`, 6000);
        return;
      }
      f.lift = true; api.take('weight'); api.sfx('creak'); game.save();
      api.note('도르래', '움직도르래를 추에 달고 줄 끝을 천장 고리에 묶으면 줄 두 가닥이 추를 나눠 든다. 손잡이엔 절반(6)만 걸린다.');
      say(api, '끼익, 끼익… 줄 두 가닥이 추를 나눠 드니 손잡이가 가벼워! 추가 천천히 올라가.', 5000);
      pulleyWidget(container, api, game);
      api.after(5000, () => say(api, '째깍: “기계에 힘이 들어왔어요! 그런데 동쪽에서 헛도는 소리가 나요. 톱니가 빠져 있나 봐요.”', 5600, { who: 'jj' }));
    });
    if (f.jamPul && left(f.jamPul) > 0) cap(b, '손잡이에 걸리는 힘: 12 (째깍 힘: 6)', 'left:1040px;top:470px;width:470px');
  }

  /* ── 톱니 레일 (zoom/gears) ── */
  const XC = 540, XH = 1050, GY = 445;
  const GD = { L: 255, M: 190, S: 130 };
  const FLOOR = ['L', 'M', 'S', 'M', 'L'];
  const GIMG = { L: 'props/gear_l.webp', M: 'props/gear_m.webp', S: 'props/gear_s.webp' };
  const railLen = (r) => r.reduce((a, i) => a + GD[FLOOR[i]], 0);
  const GS = { spin: 0 };
  function gearsWidget(container, api, game) {
    const f = api.flags;
    if (!f.rail) f.rail = [];
    const b = box(container, 'ct-gear');
    // 레일 판 (헛도는 축 자리를 덮는 놋쇠 홈)
    svg(b, `<defs><linearGradient id="ctbr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3b765"/><stop offset="0.5" stop-color="#a87a35"/><stop offset="1" stop-color="#6e4b1d"/></linearGradient></defs>
      <rect x="548" y="388" width="494" height="114" rx="22" fill="#3b2812" opacity="0.5" transform="translate(6 8)"/>
      <rect x="548" y="388" width="494" height="114" rx="22" fill="url(#ctbr)" stroke="#3b2812" stroke-width="5"/>
      <rect x="566" y="436" width="458" height="18" rx="9" fill="#2a1a0a"/>
      ${[572, 1018].map((x) => `<circle cx="${x}" cy="404" r="7" fill="#f3d28a" stroke="#3b2812" stroke-width="3"/><circle cx="${x}" cy="486" r="7" fill="#f3d28a" stroke="#3b2812" stroke-width="3"/>`).join('')}`);
    // 레일 위 톱니
    let x = XC, dir = -1;
    const spinning = f.gearOk || GS.spin > Date.now();
    f.rail.forEach((id, k) => {
      const d = GD[FLOOR[id]], cx = x + d / 2;
      const h = hot(b, `레일 ${k + 1}번째 톱니 빼기`, `left:${cx - d / 2}px;top:${GY - d / 2}px;width:${d}px;height:${d}px;border-radius:50%`, () => {
        if (f.gearOk) { say(api, '톱니가 잘 맞물려 돌고 있어. 그대로 두자.'); return; }
        f.rail.splice(k, 1); api.sfx('tap'); game.save(); gearsWidget(container, api, game);
      });
      const per = (d / 130) * 2.4;
      img(h, game.src(GIMG[FLOOR[id]]), `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(6px 10px 6px rgba(0,0,0,.55));${spinning ? `animation:ct-spin ${per}s linear infinite${dir < 0 ? ' reverse' : ''}` : ''}`);
      x += d; dir = -dir;
    });
    const used = railLen(f.rail), gap = XH - XC - used;
    // 방향 화살표 (돌려 본 뒤)
    if (f.lastTurn) {
      const arr = (cx, cy, r, cw, col) => {
        const a0 = -150, a1 = -30, p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
        const [x0, y0] = p(cw ? a0 : a1), [x1, y1] = p(cw ? a1 : a0);
        return `<path d="M${x0} ${y0} A${r} ${r} 0 0 ${cw ? 1 : 0} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" marker-end="url(#ctar${cw ? 1 : 0})"/>`;
      };
      const ok = f.lastTurn === 'cw';
      svg(b, `<defs><marker id="ctar1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${ok ? '#7fe07a' : '#ff7a6a'}"/></marker><marker id="ctar0" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${ok ? '#7fe07a' : '#ff7a6a'}"/></marker></defs>
        ${arr(353, 445, 205, true, '#fff0b8')}${arr(1225, 445, 205, ok, ok ? '#7fe07a' : '#ff7a6a')}`);
      cap(b, '손잡이: 시계 방향', 'left:200px;top:168px;width:300px');
      cap(b, ok ? '바늘: 시계 방향' : '바늘: 거꾸로!', 'left:1075px;top:168px;width:300px');
    }
    if (f.gearOk) { cap(b, '바늘 톱니가 시계 방향으로 돌아!', 'left:560px;top:96px;width:480px'); return; }
    // 바닥 톱니 (아직 안 쓴 것)
    FLOOR.forEach((sz, i) => {
      if (f.rail.includes(i)) return;
      const d = GD[sz] * 0.36, cx = 610 + i * 92;
      const h = hot(b, `바닥 톱니 ${i + 1} (${sz === 'L' ? '큰' : sz === 'M' ? '가운데' : '작은'} 톱니)`, `left:${cx - d / 2}px;top:${622 - d / 2}px;width:${d}px;height:${d}px;border-radius:50%`, () => {
        const t = left(f.jamGear);
        if (t > 0) { say(api, `톱니를 다시 줍는 중이야… ${t}초`); return; }
        if (used + GD[sz] > XH - XC) { api.sfx('nope'); say(api, '그 톱니는 남은 틈에 안 들어가. 레일 톱니를 빼고 다시 골라 봐.'); return; }
        f.rail.push(i); f.lastTurn = null; api.sfx('clink'); game.save(); gearsWidget(container, api, game);
      });
      img(h, game.src(GIMG[sz]), 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(4px 6px 4px rgba(0,0,0,.6))');
    });
    btn(b, '손잡이 돌리기', 'left:110px;top:96px;height:60px', () => {
      const t = left(f.jamGear);
      if (t > 0) { say(api, `톱니를 다시 줍는 중이야… ${t}초`); return; }
      if (!f.lift) { say(api, '손잡이가 헐렁하게 헛돌아. 기계에 힘을 줄 추가 아직 바닥에 있어. (남쪽 도르래)', 4200); return; }
      if (!f.rail.length) { say(api, '레일이 텅 비어서 바늘 톱니까지 힘이 안 가.'); return; }
      if (gap > 2) { api.sfx('nope'); say(api, '드르륵… 마지막 톱니와 바늘 톱니 사이에 틈이 남아서 헛돌아. 틈이 꼭 맞게 채워야 해.', 4200); return; }
      const n = f.rail.length;
      GS.spin = Date.now() + 2600;
      if (n % 2 === 0) {
        f.lastTurn = 'ccw'; f.jamGear = Date.now() + 15000; api.sfx('nope'); game.save();
        gearsWidget(container, api, game);
        say(api, `톱니 ${n}개가 꼭 맞물려 돌았는데… 바늘이 거꾸로 돌아! 째깍: “시간이 뒤로 가요!” 톱니를 떼어 바닥에 내려놓았어. (15초)`, 6400);
        game.after(2600, () => { f.rail = []; });
        return;
      }
      f.lastTurn = 'cw'; f.gearOk = true; api.sfx('shine'); game.save();
      api.note('톱니 방향', '맞물린 톱니는 서로 반대로 돈다. 가운데 톱니가 홀수 개(3개)여야 바늘이 손잡이와 같은 쪽으로 돈다.');
      gearsWidget(container, api, game);
      say(api, `가운데 톱니 ${n}개! 손잡이가 시계 방향, 바늘도 시계 방향으로 돌아!`, 4600);
      api.after(4600, () => {
        if (!f.pend) say(api, '그런데 바늘이 휘리릭 풀려 버려. 째깍: “박자를 잡아 줄 진자가 없어서 그래요. 서쪽 진자 상자에 걸어 주세요.”', 6000, { who: 'jj' });
      });
    });
    if (!f.lastTurn) cap(b, `남은 틈: ${gap > 2 ? '있음' : '꼭 맞음'}`, 'left:645px;top:96px;width:310px');
  }

  /* ── 진자 상자 (zoom/case) ── */
  const PIV = [818, 248], UNIT = 42, BEAT = 1.3;
  const period = (L) => BEAT * Math.sqrt(L);
  function caseWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ct-case');
    const L = f.len || 1;
    if (!f.bobHung) {
      if (api.has('bob')) btn(b, '진자 걸기', 'left:1110px;top:300px;height:64px', () => { f.bobHung = true; f.len = 1; api.take('bob'); api.sfx('clink'); game.save(); caseWidget(container, api, game); });
      else cap(b, '진자 걸 자리가 비어 있어.', 'left:1020px;top:220px;width:480px');
      return;
    }
    // 칸 눈금
    let ticks = '';
    for (let k = 1; k <= 9; k++) ticks += `<line x1="${PIV[0] + 96}" y1="${PIV[1] + k * UNIT}" x2="${PIV[0] + 118}" y2="${PIV[1] + k * UNIT}" stroke="#f3d28a" stroke-width="4" stroke-linecap="round"/>${k % 2 === 0 ? `<circle cx="${PIV[0] + 128}" cy="${PIV[1] + k * UNIT}" r="4" fill="#f3d28a"/>` : ''}`;
    svg(b, ticks);
    // 진자
    const T = f.pend ? period(4) : period(L);
    const p = document.createElement('div');
    p.className = 'ct-pend';
    p.style.cssText = `position:absolute;left:${PIV[0] - 60}px;top:${PIV[1]}px;width:120px;height:${L * UNIT + 70}px;transform-origin:60px 0;animation:ct-swing ${T}s ease-in-out infinite;pointer-events:none`;
    p.innerHTML = `<svg width="120" height="${L * UNIT + 70}" style="position:absolute;inset:0"><defs><linearGradient id="ctrod" x1="0" x2="1"><stop offset="0" stop-color="#7a5626"/><stop offset=".5" stop-color="#f0cc7c"/><stop offset="1" stop-color="#7a5626"/></linearGradient></defs><rect x="55" y="0" width="10" height="${L * UNIT}" fill="url(#ctrod)" stroke="#3b2812" stroke-width="1.5"/><circle cx="60" cy="0" r="9" fill="#e8c27a" stroke="#3b2812" stroke-width="3"/></svg>`;
    img(p, game.src('props/bob_disc.webp'), `position:absolute;left:${60 - 37}px;top:${L * UNIT - 18}px;width:74px;height:114px`);
    b.appendChild(p);
    // 째깍 박자 등
    const lamp = document.createElement('div'); lamp.className = 'ct-beat'; lamp.style.animationDuration = BEAT + 's'; b.appendChild(lamp);
    cap(b, '째깍 박자', 'left:300px;top:380px;width:200px');
    cap(b, f.pend ? '진자 고정: 4칸' : `진자 길이: ${L}칸`, 'left:1040px;top:180px;width:400px');
    if (f.pend) return;
    btn(b, '줄 줄이기 ▲', 'left:1110px;top:270px;height:60px', () => { if (L > 1) { f.len = L - 1; api.sfx('tap'); game.save(); caseWidget(container, api, game); } }, '진자 줄 줄이기');
    btn(b, '줄 늘이기 ▼', 'left:1110px;top:350px;height:60px', () => { if (L < 9) { f.len = L + 1; api.sfx('tap'); game.save(); caseWidget(container, api, game); } }, '진자 줄 늘이기');
    btn(b, '이 길이로 고정', 'left:1090px;top:470px;height:64px', () => {
      const t = left(f.jamPend);
      if (t > 0) { say(api, `째깍이 진자를 다시 푸는 중이야… ${t}초`); return; }
      if (L !== 4) {
        f.jamPend = Date.now() + 15000; api.sfx('nope'); game.save();
        say(api, L < 4 ? '시계가 째깍째깍째깍 숨넘어가게 빨라! 진자가 너무 빨리 오가. (15초)' : '시계가 째… 깍… 늘어지게 느려. 진자가 너무 천천히 오가. (15초)', 5200);
        return;
      }
      f.pend = true; api.sfx('shine'); game.save();
      api.note('진자', '째깍 두 번에 한 번 왕복 = 4칸. 1칸 진자보다 네 배 길면 두 배 느리게 오간다.');
      say(api, '째깍, 째깍 — 두 박에 딱 한 번 오가! 시계가 제 걸음으로 걷기 시작했어.', 5000);
      caseWidget(container, api, game);
    });
  }

  /* ── 문자판 뒷면 (zoom/clockback) ── */
  const HC = [800, 333], NUMR = 196;
  const RAIN = ['#e04a3a', '#f08a2c', '#f2d23a', '#4caf50', '#3b7de0', '#4740a8', '#9a4cc4'];
  const P = (deg, r) => [HC[0] + r * Math.cos((deg - 90) * Math.PI / 180), HC[1] + r * Math.sin((deg - 90) * Math.PI / 180)];
  function backWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ct-back');
    if (!f.dialIn) {
      if (api.has('dial')) btn(b, '문자판 끼우기', 'left:1250px;top:300px;height:64px', () => {
        f.dialIn = true; api.take('dial'); api.sfx('shine'); game.save(); backWidget(container, api, game);
        say(api, '색유리 문자판을 창틀에 끼웠어. 그런데… 탑 안에서 보니 숫자가 이상해. 9가 오른쪽에 있고 3이 왼쪽에 있어. 글자도 거울에 비친 것처럼 뒤집혔어!', 7000);
        api.note('문자판 뒷면', '탑 안(문자판 뒤)에서 보면 숫자가 좌우로 뒤집힌다. 12는 위, 6은 아래 그대로지만 9가 오른쪽, 3이 왼쪽.');
      });
      else cap(b, '창틀 둘레가 비어 있어. 문자판을 끼울 자리 같아.', 'left:470px;top:96px;width:660px');
      return;
    }
    // 색유리 (뒤에서 보면 시계 반대 방향으로 빨주노초파남보)
    const sec = (a0, a1, r0, r1) => { const [x0, y0] = P(a0, r1), [x1, y1] = P(a1, r1), [x2, y2] = P(a1, r0), [x3, y3] = P(a0, r0); return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3} Z`; };
    let g = '';
    RAIN.forEach((c, i) => { const a0 = -(i + 1) * 360 / 7 + 360, a1 = a0 + 360 / 7; g += `<path d="${sec(a0, a1, 70, 300)}" fill="${c}" opacity="0.34"/>`; });
    [[12, 0], [3, -90], [6, 180], [9, 90]].forEach(([n, a]) => { const [x, y] = P(a, NUMR); g += `<circle cx="${x}" cy="${y}" r="40" fill="#1d1408" opacity="0.55"/>${numeral(n, x, y, 1.2, true, '#ffe9b0')}`; });
    for (let k = 0; k < 12; k++) { if (k % 3 === 0) continue; const [x0, y0] = P(k * 30, NUMR - 14), [x1, y1] = P(k * 30, NUMR + 14); g += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#ffe9b0" stroke-width="7" stroke-linecap="round"/>`; }
    svg(b, g, 'mix-blend-mode:normal');
    // 바늘
    const idx = f.hand == null ? 0 : f.hand;
    const [tx, ty] = P(idx * 30, 165);
    svg(b, `<line x1="${HC[0]}" y1="${HC[1]}" x2="${tx}" y2="${ty}" stroke="#3b2812" stroke-width="20" stroke-linecap="round"/><line x1="${HC[0]}" y1="${HC[1]}" x2="${tx}" y2="${ty}" stroke="#e7bd68" stroke-width="11" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="15" fill="#e7bd68" stroke="#3b2812" stroke-width="5"/><circle cx="${HC[0]}" cy="${HC[1]}" r="22" fill="#c99a52" stroke="#3b2812" stroke-width="5"/>`);
    if (f.handOk) { cap(b, '바늘을 고정했어.', 'left:1180px;top:300px;width:330px'); return; }
    const turn = (d) => { f.hand = (idx + d + 12) % 12; api.sfx('dial'); game.save(); backWidget(container, api, game); };
    btn(b, '◀ 바늘 돌리기', 'left:90px;top:300px;height:64px', () => turn(-1), '바늘 왼쪽으로 돌리기');
    btn(b, '바늘 돌리기 ▶', 'left:1250px;top:300px;height:64px', () => turn(1), '바늘 오른쪽으로 돌리기');
    btn(b, '바늘 고정', 'left:1270px;top:420px;height:64px', () => {
      const t = left(f.jamHand);
      if (t > 0) { say(api, `째깍이 바늘 나사를 다시 푸는 중이야… ${t}초`); return; }
      const front = (12 - idx) % 12 || 12;
      if (idx !== 4) {
        f.jamHand = Date.now() + 15000; api.sfx('nope'); game.save();
        say(api, `째깍이 창밖으로 몸을 내밀고 보더니 고개를 저었어. “밖에서 보면 ${front}시예요!” (15초)`, 5600, { who: 'jj' });
        return;
      }
      f.handOk = true; api.sfx('clink'); game.save();
      api.note('멈춘 시각', '마지막 장의 여덟 시. 탑 안에서 보면 오른쪽 아래(뒤집힌 8 자리)에 바늘을 둔다.');
      say(api, '째깍이 창밖으로 몸을 내밀고 보더니 손뼉을 쳤어. “밖에서 보면 딱 여덟 시예요! 이야기가 멈춘 그 시각!”', 5600, { who: 'jj' });
      backWidget(container, api, game);
    });
  }

  /* ── 마지막 장 (zoom/lastpage: 왼쪽 쪽 230~560, 오른쪽 테두리 안 830~1250, y 200~600) ── */
  const MED = [[830, 200], [1235, 200], [1270, 585], [840, 585]]; // 시계 방향
  function pageWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ct-page');
    const wave = (x, y, n) => {
      const w = 96, step = w / n; let d = `M${x - w / 2} ${y}`;
      for (let k = 0; k < n; k++) { const x0 = x - w / 2 + k * step; d += ` Q${x0 + step / 4} ${y - 16} ${x0 + step / 2} ${y} T${x0 + step} ${y}`; }
      return `<path d="${d}" fill="none" stroke="#6b4a1c" stroke-width="4.5" stroke-linecap="round"/>`;
    };
    const WAVES = { s: 4, m: 3, l: 2 };
    svg(b, MED.map(([x, y], i) => wave(x, y, WAVES[TUNE[i]])).join(''));
    const L = document.createElement('div'); L.className = 'ct-pagetext'; L.style.cssText = 'left:340px;top:230px;width:330px';
    L.innerHTML = f.done
      ? '<p>시계탑이 째깍, 다시 걸었어요.</p><p>바늘이 여덟 시를 지나자 밤하늘 끝이 발그레 밝아 왔지요.</p>'
      : '<p>…그날 밤 <b>여덟 시</b>, 시계탑 바늘이 멈추었습니다.</p><p>그 뒤로 이 이야기는 한 줄도 나아가지 못했지요.</p>';
    b.appendChild(L);
    const R = document.createElement('div'); R.className = 'ct-pagetext'; R.style.cssText = 'left:900px;top:265px;width:300px;text-align:center';
    R.innerHTML = f.done
      ? '<p>비어 있던 마지막 장에 이렇게 적혔어요.</p><p><b>― 그리고 모두,<br>다음 장으로 걸어갔습니다.</b></p>'
      : '<p class="ct-small">결말을 부르는 종소리<br>(네 귀퉁이를 시곗바늘 도는 쪽으로)</p>';
    b.appendChild(R);
    if (f.done) btn(b, '책장 넘기기', 'left:900px;top:470px;height:64px', () => { api.sfx('door'); api.win(); });
  }

  function jjTalk(api) {
    const f = api.flags;
    if (!f.parts) {
      f.parts = true; ['bell_s', 'bell_m', 'bell_l', 'weight', 'bob', 'dial'].forEach((i) => api.give(i)); api.lock(6600);
      api.say('째깍: “와, 부품을 다 찾아오셨어요? 종 셋, 추, 진자, 문자판! 이 탑이 멈춘 뒤로 책의 마지막 장이 텅 비어 버렸어요.”', 6600, { who: 'jj' });
      api.after(6600, () => api.say('째깍: “부품을 하나씩 제자리에 달아 주세요. 할아버지가 남긴 수리 수첩이 오른쪽 책상에 있어요. 시계가 다시 걸으면, 종을 쳐서 결말을 불러야 해요.”', 7600, { who: 'jj', note: '째깍의 부탁' }));
      return;
    }
    if (f.done) { say(api, '째깍: “고마워요! 마지막 장을 봐요, 서쪽 책상이에요!”'); return; }
    if (!f.bellsOk) { say(api, '째깍: “종 틀은 남쪽에 있어요. 맨 위엔 가장 높은 소리가 와야 해요.”'); return; }
    if (!f.lift) { say(api, '째깍: “추가 너무 무거워요. 저는 6까지밖에 못 들어요. 추는 12인데…”'); return; }
    if (!f.gearOk) { say(api, '째깍: “동쪽 톱니 레일에 톱니가 빠졌어요. 바늘은 시계 방향으로 돌아야 해요!”'); return; }
    if (!f.pend) { say(api, '째깍: “진자는 서쪽 상자에요. 째깍 두 번에 한 번 왕복해야 해요.”'); return; }
    if (!f.dialIn) { say(api, '째깍: “창틀에 문자판을 끼워 주세요. 창을 누르면 돼요.”'); return; }
    if (!f.handOk) { say(api, '째깍: “바늘은 이야기가 멈춘 시각에 맞춰야 해요. 마지막 장에 적혀 있을 거예요. 아, 저는 늘 탑 안에서만 시계를 봤어요.”'); return; }
    say(api, '째깍: “이제 종을 쳐서 결말을 불러요! 마지막 장 테두리에 종소리가 숨어 있대요.”');
  }

  const bellObj = (i, k) => {
    const h = BELLH[k], w = Math.round(h * BELLW[k]);
    return {
      id: 'bell' + i + k, img: BELLIMG[k], x: HOOKS[i][0] - Math.round(w / 2), y: HOOKS[i][1] - 8, w, h,
      show: (s) => (F(s).hooks || [])[i] === k,
      hit: [262, HOOKS[i][1] - 10, 120, 120],
      label: ['맨 위 종', '가운데 종', '맨 아래 종'][i],
      click: (api) => ringBell(api, i),
    };
  };
  const hookObj = (i) => ({
    id: 'hook' + i, x: 0, y: 0, w: 0, h: 0, img: '',
    show: (s) => !(F(s).hooks || [])[i],
    hit: [262, HOOKS[i][1] - 90, 120, 120],
    label: ['맨 위 고리', '가운데 고리', '맨 아래 고리'][i],
    look: '종을 걸 고리야. 가방에서 종을 골라 대 봐.',
    use: { bell_s: (api) => hang(api, i, 's'), bell_m: (api) => hang(api, i, 'm'), bell_l: (api) => hang(api, i, 'l') },
    wrong: '여긴 종을 거는 고리야.',
  });

  Engine.registerRoom({
    id: 'clocktower',
    chapter: '20장',
    title: '멈춘 시계탑',
    assets: 'assets/rooms/clocktower/',
    sky: ['assets/rooms/clocktower/bg/north.webp', 'assets/rooms/clocktower/bg/north-dawn.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'north',
    hintWait: 45,
    isLit: () => true,
    ambient: (s) => (F(s).done ? 'party' : 'night'),
    guide: { name: '생쥐 째깍', img: 'assets/rooms/clocktower/props/jj_sad.webp' },
    intro: '문자판을 품고 노을길을 지나자 커다란 시계탑 안이야. 거대한 톱니들이 꼼짝도 안 하고, 바늘도 멈춰 있어.',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i), hooks = f.hooks || [];
      if (!f.parts) return;
      ['s', 'm', 'l'].forEach((k) => { if (!hooks.includes(k) && !has('bell_' + k)) fix.give('bell_' + k); });
      if (!f.lift && !has('weight')) fix.give('weight');
      if (!f.bobHung && !has('bob')) fix.give('bob');
      if (!f.dialIn && !has('dial')) fix.give('dial');
    },

    items: {
      bell_s: { name: '작은 종', img: 'props/bell_s.webp', desc: '가장 작은 종. 딩― 하고 높게 울려.' },
      bell_m: { name: '가운데 종', img: 'props/bell_m.webp', desc: '가운데 크기 종.' },
      bell_l: { name: '큰 종', img: 'props/bell_l.webp', desc: '가장 큰 종. 덩― 하고 낮게 울려.' },
      weight: { name: '시계탑 추', img: 'items/weight.webp', desc: '구루의 가게에서 되찾은 묵직한 추. 무게 12.' },
      bob: { name: '진자', img: 'items/bob.webp', desc: '느루의 정원에서 만든 진자. 줄 길이를 바꿀 수 있어.' },
      dial: { name: '색유리 문자판', img: 'items/dial.webp', desc: '무지가 준 일곱 빛깔 문자판.' },
    },
    combos: [],

    views: {
      /* ───── 북쪽: 큰 문자판 창(뒷면), 기계, 째깍, 수리 수첩 ───── */
      north: {
        name: '문자판 뒷면',
        bg: (s) => (F(s).done ? 'bg/north-dawn.webp' : 'bg/north.webp'),
        objects: [
          { id: 'face', x: 0, y: 0, w: 0, h: 0, img: '', hit: [420, 20, 720, 420], label: '문자판 창', click: (api) => api.zoom('back') },
          {
            id: 'machine', x: 0, y: 0, w: 0, h: 0, img: '', hit: [420, 470, 560, 280], label: '시계 기계',
            look: (s) => { const f = F(s); if (f.done) return '톱니가 째깍째깍 기분 좋게 돌아.'; if (!f.lift) return '기계에 힘이 없어. 추가 바닥에 내려와 있대.'; if (!f.gearOk) return '힘은 들어왔는데 어딘가에서 헛돌아. 동쪽 톱니 레일이야.'; if (!f.pend) return '바늘이 휘리릭 풀려 버려. 진자가 박자를 잡아 줘야 해.'; return '기계가 째깍째깍 제 걸음으로 걸어.'; },
          },
          { id: 'journal', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1180, 570, 170, 100], label: '수리 수첩', click: (api) => api.zoom('journal') },
          { id: 'shelfN', x: 0, y: 0, w: 0, h: 0, img: '', hit: [90, 200, 260, 380], label: '책장', look: '혼천의와 모래시계, 두루마리. 시계탑지기의 물건이야.' },
          { id: 'stairs', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1250, 140, 190, 250], label: '계단', look: '위층 종루로 가는 계단. 문이 잠겨 있어.' },
          { id: 'jjS', img: 'props/jj_sad.webp', x: 1015, y: 400, w: 135, h: 260, show: (s) => !F(s).done && !ready(F(s)), hit: [1015, 405, 135, 255], label: '생쥐 째깍', click: jjTalk, wrong: '째깍: “그건 거기 말고 제자리에 달아 주세요.”' },
          { id: 'jjO', img: 'props/jj_wow.webp', x: 1005, y: 400, w: 150, h: 260, show: (s) => !F(s).done && ready(F(s)), hit: [1010, 405, 145, 255], label: '생쥐 째깍', click: jjTalk },
          { id: 'jjH', img: 'props/jj_happy.webp', x: 1000, y: 400, w: 165, h: 260, show: (s) => !!F(s).done, hit: [1005, 405, 155, 255], label: '생쥐 째깍', click: jjTalk },
        ],
      },

      /* ───── 동쪽: 톱니 기계실 ───── */
      east: {
        name: '톱니 기계실',
        bg: 'bg/east.webp',
        objects: [
          { id: 'gearwall', x: 0, y: 0, w: 0, h: 0, img: '', hit: [390, 90, 800, 560], label: '톱니 벽', click: (api) => api.zoom('gears') },
          { id: 'floorgears', x: 0, y: 0, w: 0, h: 0, img: '', hit: [330, 690, 900, 190], label: '바닥 톱니', click: (api) => api.zoom('gears') },
          { id: 'shelfE', x: 0, y: 0, w: 0, h: 0, img: '', hit: [90, 150, 210, 380], label: '책장', look: '태엽 설계도가 꽂혀 있어.' },
          { id: 'deskE', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1230, 470, 240, 150], label: '작은 책상', look: '촛대와 연필꽂이. 기름 냄새가 나.' },
        ],
      },

      /* ───── 남쪽: 종 틀, 감개, 도르래 ───── */
      south: {
        name: '종 틀과 도르래',
        bg: 'bg/south.webp',
        objects: [
          hookObj(0), hookObj(1), hookObj(2),
          ...[0, 1, 2].flatMap((i) => ['s', 'm', 'l'].map((k) => bellObj(i, k))),
          { id: 'winch', x: 0, y: 0, w: 0, h: 0, img: '', hit: [590, 520, 560, 270], label: '감개 손잡이', click: (api) => api.zoom('pulley') },
          { id: 'pulleyS', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1240, 60, 180, 720], label: '도르래', click: (api) => api.zoom('pulley') },
          { id: 'frame', x: 0, y: 0, w: 0, h: 0, img: '', hit: [130, 130, 90, 650], label: '종 틀', look: '고리 셋이 달린 나무 틀. 위·가운데·아래.' },
        ],
      },

      /* ───── 서쪽: 진자 상자, 마지막 장 책상 ───── */
      west: {
        name: '마지막 장 책상',
        bg: (s) => (F(s).done ? 'bg/west-dawn.webp' : 'bg/west.webp'),
        objects: [
          { id: 'bobW', img: 'props/bob.webp', x: 343, y: 240, w: 42, h: 190, cls: 'ct-swingW', show: (s) => !!F(s).pend && !F(s).done },
          { id: 'case', x: 0, y: 0, w: 0, h: 0, img: '', hit: [230, 100, 280, 680], label: '진자 상자', click: (api) => api.zoom('case') },
          { id: 'lastpage', x: 0, y: 0, w: 0, h: 0, img: '', hit: [840, 500, 260, 130], label: '마지막 장', click: (api) => api.zoom('page') },
          { id: 'quill', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1380, 520, 90, 110], label: '깃펜', look: (s) => (F(s).done ? '깃펜 끝에 잉크가 반짝여. 누가 방금 쓴 것처럼.' : '잉크가 말라 있어. 아무도 다음 줄을 쓰지 못했나 봐.') },
          { id: 'windowW', x: 0, y: 0, w: 0, h: 0, img: '', hit: [560, 40, 520, 420], label: '둥근 창', look: (s) => (F(s).done ? '밤하늘 끝이 분홍빛으로 밝아 와.' : '멀리 마을 불빛이 보여. 시간이 멈춘 밤이야.') },
        ],
      },
    },

    zooms: {
      back: { bg: 'zoom/clockback.webp', note: ['문자판 창', '탑 안에서 문자판을 뒤에서 본다. 가운데 축에 큰 바늘이 달렸다.'], widget: backWidget },
      gears: { bg: 'zoom/gears.webp', note: ['톱니 레일', '왼쪽 손잡이 톱니와 오른쪽 바늘 톱니 사이 레일에 바닥 톱니를 끼운다. 톱니는 왼쪽부터 차례로 맞물린다.'], widget: gearsWidget },
      pulley: { bg: 'zoom/pulley.webp', note: ['추와 도르래', '천장 고리에 고정도르래. 움직도르래를 추에 달 수 있고, 줄 끝은 추 쪽이나 천장 고리에 묶을 수 있다.'], widget: pulleyWidget },
      case: { bg: 'zoom/case.webp', widget: caseWidget },
      page: { bg: 'zoom/lastpage.webp', note: ['마지막 장', '“그날 밤 여덟 시, 시계탑 바늘이 멈추었습니다.” 오른쪽 쪽 네 귀퉁이 동그라미에 물결이 그려져 있다.'], widget: pageWidget },
      journal: {
        bg: 'zoom/paper',
        note: ['째깍의 수리 수첩', '종: 맨 위가 가장 높은 소리. 추: 두 가닥이 나눠 들면 절반. 톱니: 맞물리면 반대로 돈다. 진자: 째깍 두 번에 한 번 왕복.'],
        text: '<h3>시계탑 수리 수첩</h3><p><b>종 틀</b> — 맨 위 고리에 가장 <em>높은</em> 소리, 맨 아래에 가장 낮은 소리.</p><p><b>추</b> — 할아버지 말씀: “무거운 건 줄 <em>두 가닥</em>이 나눠 들게 하렴. 그럼 한 가닥은 절반만 들면 돼.” (내 힘은 6까지)</p><p><b>톱니</b> — 맞물린 톱니는 서로 <em>반대로</em> 돈다. 손잡이도 바늘도 시계 방향이어야 해.</p><p><b>진자</b> — 째깍 소리 두 번에 딱 한 번 왕복.</p><p class="sign">— 시계탑지기 째깍</p>',
      },
    },

    hints(s) {
      const f = s.flags;
      if (f.done) return { key: 'go', steps: ['시계가 다시 걸어요!', '마지막 장에 글자가 쓰였어요.', '서쪽 책상의 마지막 장을 열고 "책장 넘기기"를 누르세요.'] };
      if (!f.parts) return { key: 'talk', steps: ['탑 안에 누가 있어요.', '북쪽 오른쪽 책상 위의 생쥐예요.', '북쪽 생쥐 째깍을 누르세요.'] };
      if (!f.bellsOk) return { key: 'bells', steps: ['남쪽 종 틀 고리 셋에 종을 걸어요. 수첩에 "맨 위가 가장 높은 소리"라고 적혀 있어요.', '16장에서 배웠지요. 작은 종일수록 소리가 높아요.', '맨 위 고리에 작은 종, 가운데 고리에 가운데 종, 맨 아래 고리에 큰 종을 거세요.'] };
      if (!f.lift) return { key: 'lift', steps: ['추(12)가 째깍 힘(6)보다 두 배 무거워요. 남쪽 도르래를 눌러요.', '고정도르래는 방향만 바꿔요. 추를 줄 두 가닥이 나눠 들어야 절반이 돼요.', '움직도르래를 추에 달고, 줄 끝을 천장 고리에 묶은 뒤 "손잡이 감기"를 누르세요.'] };
      if (!f.gearOk) return { key: 'gears', steps: ['동쪽 톱니 레일의 틈을 바닥 톱니로 꼭 맞게 채워요.', '큰 톱니 둘도 꼭 맞지만, 맞물린 톱니는 서로 반대로 돌아서 가운데 톱니가 짝수면 바늘이 거꾸로 돌아요.', '가운데 톱니 둘과 작은 톱니 하나, 모두 셋을 끼우고 "손잡이 돌리기"를 누르세요.'] };
      if (!f.pend) return { key: 'pend', steps: ['서쪽 진자 상자에 진자를 걸어요. 째깍 두 번에 한 번 왕복해야 해요.', '18장 그네를 떠올려요. 줄이 네 배 길면 두 배 느리게 오가요. 1칸 진자는 째깍 한 번에 한 번이에요.', '진자 길이를 4칸으로 맞추고 "이 길이로 고정"을 누르세요.'] };
      if (!f.dialIn) return { key: 'dial', steps: ['북쪽 문자판 창에 색유리 문자판을 끼워요.', '북쪽 큰 둥근 창을 눌러요.', '"문자판 끼우기"를 누르세요.'] };
      if (!f.handOk) return { key: 'hand', steps: ['바늘을 이야기가 멈춘 시각에 맞춰요. 서쪽 마지막 장에 "여덟 시"라고 적혀 있어요.', '여기는 탑 안, 문자판 뒤예요. 9가 오른쪽에 있지요. 뒤에서 보면 좌우가 뒤집혀요.', '9 바로 아래 칸(오른쪽 아래, 보통 시계의 4시 자리)에 바늘을 두고 "바늘 고정"을 누르세요.'] };
      return { key: 'ring', steps: ['남쪽 종을 쳐서 결말을 불러요. 순서는 마지막 장 오른쪽 쪽 네 귀퉁이에 있어요.', '물결이 많을수록 높은 소리, 높은 소리는 작은 종이에요. 왼쪽 위부터 시곗바늘 도는 쪽으로 읽어요.', '작은 종 → 큰 종 → 작은 종 → 가운데 종 차례로 누르세요. (맨 위 → 맨 아래 → 맨 위 → 가운데)'] };
    },

    ending: {
      title: '다시 걷는 시계',
      text: ['딩 — 덩 — 딩 — 동. 종소리가 퍼지자 시계탑이 째깍, 다시 걸었어요. 밤하늘 끝이 발그레 밝아 왔지요.', '탑 창밖에서 또르와 구루, 느루와 무지가 손을 흔들었어요. 째깍도 꼬리를 흔들며 웃었고요.', '비어 있던 마지막 장에 이렇게 적혔어요. “― 그리고 모두, 다음 장으로 걸어갔습니다.”'],
      next: '4편 「멈춘 결말」 끝! 멈췄던 이야기가 다시 흘러가요.',
      image: 'assets/rooms/clocktower/bg/ending.webp',
    },
  });
})();
