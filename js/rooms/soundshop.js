/* 16장 「울림 공방」 (4편 첫 장 · 3편보다 어려움) — 되찾을 것: 종(소리)
 * 노을빛 다락 악기 공방. 귀뚜라미 조율사 또르는 목소리를 잃어 쪽지로만 말한다.
 * 시계탑 종 셋을 문 옆 고리에 '문 위 부조' 순서로 걸면 공방에 소리가 돌아온다.
 *  1 진자 공명: 흔들개 진자의 길이를 정해 흔들면 '같은 길이' 진자만 덩달아 크게 흔들려 상자가 열린다.
 *    장부 그림에서 종이 든 상자는 오른쪽에서 두 번째(7칸). 틀린 상자를 열면 나사가 쏟아져 15초
 *  2 메트로놈 자장가: 고양이 숨 속도에 박자를 맞추면 푹 잠든다. 추를 '위로' 올릴수록 느려진다(축에서 멀수록 느림).
 *    추를 내리면 빨라져 고양이가 깬다. 깨면 10초
 *  3 실 전화기: 종이컵 + 실패. 실이 팽팽해야 소리가 건너간다. 가장 먼 고리에 걸어야 팽팽(가까운 고리는 처짐)
 *  4 종 깎기: 생쥐가 만든 작은 종은 물결 3번(가운데 종과 같은 소리). 줄칼로 한 번 깎을 때마다 반 번씩 높아진다.
 *    부조에는 4번이 필요 → 두 번. 너무 깎으면 소리가 찢어져 생쥐가 다시 부어 준다(20초)
 *  5 부조 물결 왼쪽부터 3·4·2. 큰 종일수록 느리게 떨려 물결이 적다 → 가운데 종 · 작은 종 · 큰 종 (크기 순서가 아님)
 */
(function () {
  const F = (s) => s.flags;
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const BELLS = ['bellBig', 'bellMid', 'bellSmall'];
  const BNAME = { bellBig: '큰 종', bellMid: '가운데 종', bellSmall: '작은 종' };
  const waves = (f, b) => (b === 'bellBig' ? 2 : b === 'bellMid' ? 3 : (f.smallW || 6) / 2);
  const RELIEF = [3, 4, 2];
  const ANSWER = ['bellMid', 'bellSmall', 'bellBig'];
  const ink = '#4a2c18';
  const wavePath = (x, y, w, n, a) => {
    let d = `M${x} ${y}`;
    const steps = Math.max(24, Math.round(n * 24));
    for (let i = 1; i <= steps; i++) { const t = i / steps; d += ` L${(x + t * w).toFixed(1)} ${(y - Math.sin(t * n * Math.PI * 2) * a).toFixed(1)}`; }
    return d;
  };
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

  /* ── 진자 벽 (zoom/pendulum: 막대 아래 y150에 매닮, 눈금 1칸 = y241, 12칸 = y749) ── */
  const tickY = (k) => 241 + (k - 1) * 46.2;
  const PEND = [{ x: 430, L: 10 }, { x: 560, L: 5 }, { x: 690, L: 9 }, { x: 950, L: 3 }, { x: 1080, L: 7 }, { x: 1210, L: 11 }];
  const SWX = 820;
  const PEND_MS = 15000;
  function pendulumWidget(container, api, game, swinging) {
    const f = api.flags;
    const b = box(container, 'ss-pend');
    const sw = f.swing || 4;
    const jam = left(f.pendJam) > 0;
    const period = (L) => (0.5 * Math.sqrt(L)).toFixed(2);
    let svg = `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true"><defs>
      <linearGradient id="ssBrass" x1="0" x2="1"><stop offset="0" stop-color="#7a5418"/><stop offset=".45" stop-color="#f0cf7a"/><stop offset="1" stop-color="#8a6020"/></linearGradient>
      <radialGradient id="ssBob" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#c99a3c"/><stop offset="1" stop-color="#6b4612"/></radialGradient></defs>`;
    PEND.forEach((p) => {
      const y = tickY(p.L) - 34;
      const big = swinging && p.L === sw, open = p.L === 7 && f.box7, spill = jam && p.L === f.pendTry;
      svg += `<g class="ss-swing ${big ? 'big' : swinging ? 'tiny' : ''}" style="transform-origin:${p.x}px 150px;animation-duration:${period(p.L)}s">
        <path d="M${p.x} 152 L${p.x} ${y}" stroke="#a07a44" stroke-width="5" stroke-linecap="round"/>
        <path d="M${p.x} 152 L${p.x} ${y}" stroke="#e2c48a" stroke-width="1.6" stroke-dasharray="3 5"/>
        <image href="${game.src(open || spill ? 'props/box_open.webp' : 'props/box_closed.webp')}" x="${p.x - 50}" y="${open || spill ? y - 60 : y}" width="100" height="${open || spill ? 118 : 59}"/>
      </g>`;
      svg += `<circle cx="${p.x}" cy="150" r="9" fill="url(#ssBrass)" stroke="#3a240c" stroke-width="2"/>`;
      if (spill) svg += `<image href="${game.src('props/nails.webp')}" x="${p.x - 60}" y="${y + 70}" width="120" height="116"/>`;
    });
    // 흔들개 (무거운 놋쇠 추, 길이를 바꿀 수 있다)
    const sy = tickY(sw);
    svg += `<g class="ss-swing ${swinging ? 'swinger' : ''}" style="transform-origin:${SWX}px 150px;animation-duration:${period(sw)}s">
      <path d="M${SWX} 150 L${SWX} ${sy}" stroke="url(#ssBrass)" stroke-width="9" stroke-linecap="round"/>
      <path d="M${SWX - 3} 156 L${SWX - 3} ${sy - 30}" stroke="#fff3c4" stroke-width="2" opacity=".6"/>
      <path d="M${SWX - 30} ${sy - 4} Q${SWX - 34} ${sy + 34} ${SWX} ${sy + 40} Q${SWX + 34} ${sy + 34} ${SWX + 30} ${sy - 4} Q${SWX} ${sy - 18} ${SWX - 30} ${sy - 4} Z" fill="url(#ssBob)" stroke="#3a240c" stroke-width="3"/>
      <path d="M${SWX - 16} ${sy + 4} Q${SWX - 14} ${sy + 22} ${SWX - 2} ${sy + 28}" stroke="#fff6d6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
    </g><circle cx="${SWX}" cy="150" r="12" fill="url(#ssBrass)" stroke="#3a240c" stroke-width="2"/>`;
    // 흔들개 높이 표시선 (눈금 → 흔들개)
    svg += `<path d="M232 ${sy} L${SWX - 40} ${sy}" stroke="#fff1cf" stroke-width="2" stroke-dasharray="6 10" opacity=".55"/>`;
    svg += '</svg>';
    b.insertAdjacentHTML('afterbegin', svg);
    for (let k = 1; k <= 12; k++) {
      const t = document.createElement('button'); t.className = 'ss-tick' + (k === sw ? ' on' : '');
      t.style.cssText = `left:136px;top:${tickY(k) - 22}px;width:150px;height:44px`;
      t.innerHTML = `<span>${k}</span>`; t.setAttribute('aria-label', `흔들개 ${k}칸`);
      t.onclick = (e) => { e.stopPropagation(); if (game.busy) return; f.swing = k; api.sfx('tap'); game.save(); pendulumWidget(container, api, game); };
      b.appendChild(t);
    }
    const cap = document.createElement('div'); cap.className = 'ss-cap'; cap.style.cssText = 'left:1262px;top:236px;width:200px';
    cap.textContent = `흔들개 길이 ${sw}칸`; b.appendChild(cap);
    btn(b, '흔들개 흔들기', 'left:1262px;top:290px;width:200px;height:64px', () => {
      if (game.busy) return;
      if (left(f.pendJam) > 0) { say(api, `엉킨 진자를 푸는 중이야… ${left(f.pendJam)}초만.`); return; }
      game.busy = true; api.sfx('creak');
      pendulumWidget(container, api, game, true);
      game.after(2800, () => {
        game.busy = false;
        const hit = PEND.find((p) => p.L === sw);
        if (!hit) { say(api, '흔들개만 혼자 흔들렸어. 다른 진자들은 거의 가만히 있어.', 3600); return; }
        if (hit.L === 7) {
          if (f.box7) { say(api, '열린 상자가 또 덩실덩실 흔들려.'); return; }
          f.box7 = true; api.give('bellMid'); api.sfx('unlock');
          say(api, '똑같은 길이의 진자가 덩달아 크게 흔들리더니… 걸쇠가 벽 고리에 걸려 상자가 툭! 가운데 종이 나왔어.', 5200);
          api.note('진자 벽', '흔들개를 흔들면 길이가 같은 진자만 따라서 크게 흔들린다.');
          return;
        }
        f.pendJam = Date.now() + PEND_MS; f.pendTry = hit.L; api.sfx('nope');
        say(api, '흔들개와 길이가 똑같은 진자만 덩달아 크게 흔들렸어! 그런데 그 상자가 열리면서 나사가 와르르… 진자끼리 엉켜 버렸어.', 5600);
        api.note('진자 벽', '흔들개를 흔들면 길이가 같은 진자만 따라서 크게 흔들린다.');
        game.after(PEND_MS + 100, () => {});
      });
    }, '흔들개 흔들기');
  }

  /* ── 장부 (zoom/ledger: 왼쪽 쪽 300~760, 오른쪽 쪽 780~1260, y 270~640) ── */
  function ledgerWidget(container, api, game) {
    const b = box(container, 'ss-ledger');
    let svg = `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true"><g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">`;
    svg += `<path d="M352 344 Q540 340 726 345" stroke-width="5"/>`;
    const xs = [380, 446, 512, 600, 666, 732];
    PEND.forEach((p, i) => {
      const x = xs[i], y = 346 + p.L * 21;
      svg += `<path d="M${x} 346 L${x + 1} ${y}" stroke-width="2.4"/>`;
      svg += `<path d="M${x - 20} ${y} L${x + 21} ${y + 1} L${x + 20} ${y + 25} L${x - 19} ${y + 24} Z" stroke-width="2.6"/>`;
      if (p.L === 7) svg += `<path d="M${x - 9} ${y + 19} Q${x - 8} ${y + 5} ${x} ${y + 4} Q${x + 8} ${y + 5} ${x + 9} ${y + 19} Z M${x - 1} ${y + 22} l2 0" stroke-width="2" fill="#c8963a" fill-opacity=".5"/>`;
    });
    svg += `<path d="M556 346 L557 ${346 + 7 * 21}" stroke-width="3" stroke-dasharray="7 6"/>
      <path d="M545 ${346 + 7 * 21} q11 -12 22 0 q-11 14 -22 0" stroke-width="3"/>`;
    svg += `</g>`;
    svg += `<path d="${wavePath(820, 470, 400, 2, 22)}" fill="none" stroke="${ink}" stroke-width="3"/>`;
    svg += `<path d="${wavePath(820, 560, 400, 4, 22)}" fill="none" stroke="${ink}" stroke-width="3"/></svg>`;
    b.insertAdjacentHTML('afterbegin', svg);
    const t = (txt, css) => { const d = document.createElement('div'); d.className = 'ss-hand'; d.style.cssText = css; d.innerHTML = txt; b.appendChild(d); };
    t('진자 상자 여섯', 'left:350px;top:285px;width:400px');
    t('(가운데 점선 = 흔들개)', 'left:350px;top:596px;width:400px;font-size:22px');
    t('종은 떨림이에요', 'left:820px;top:285px;width:420px');
    t('느린 떨림 = 물결이 적다 = 낮은 소리', 'left:820px;top:500px;width:430px;font-size:22px');
    t('잦은 떨림 = 물결이 많다 = 높은 소리', 'left:820px;top:590px;width:430px;font-size:22px');
  }

  /* ── 문 위 부조 (zoom/relief: 아치 셋 가운데 x 480 / 800 / 1135) ── */
  function reliefWidget(container, api, game) {
    const b = box(container, 'ss-relief');
    let svg = `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">`;
    [480, 800, 1135].forEach((cx, i) => {
      const d = wavePath(cx - 95, 470, 190, RELIEF[i], 26);
      svg += `<path d="${d}" fill="none" stroke="#f6d9a0" stroke-width="9" stroke-linecap="round" opacity=".55" transform="translate(2 3)"/>`;
      svg += `<path d="${d}" fill="none" stroke="#3b200e" stroke-width="7" stroke-linecap="round"/>`;
      svg += `<path d="M${cx - 34} 400 Q${cx - 32} 340 ${cx} 336 Q${cx + 32} 340 ${cx + 34} 400 L${cx + 42} 410 L${cx - 42} 410 Z M${cx - 6} 330 a6 6 0 1 1 12 0" fill="none" stroke="#3b200e" stroke-width="5" stroke-linejoin="round" opacity=".75"/>`;
    });
    svg += '</svg>';
    b.insertAdjacentHTML('afterbegin', svg);
  }

  /* ── 바이스 (zoom/vise: 턱 사이 x≈1150, 바닥 y≈410) ── */
  const OVER = 9; // 반 번 단위: 6 = 3번, 8 = 4번, 9 이상 = 찢어짐
  const SMALL_MS = 20000;
  function viseWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-vise');
    const v = f.vise && api.has(f.vise) ? f.vise : null;
    const W = { bellBig: 200, bellMid: 160, bellSmall: 110 };
    if (v) {
      const w = W[v], h = Math.round(w * 1.1);
      img(b, game.src(`items/${v === 'bellBig' ? 'bell_big' : v === 'bellMid' ? 'bell_mid' : 'bell_small'}.webp`), `left:${812 - w / 2}px;top:${372 - h}px;width:${w}px;height:${h}px`, 'ss-vbell');
    }
    const card = document.createElement('div'); card.className = 'ss-wavecard'; card.style.cssText = 'left:120px;top:100px;width:560px;height:190px'; b.appendChild(card);
    const tap = f.tapShow && f.tapShow.b === v ? f.tapShow : null;
    if (tap) {
      card.innerHTML = tap.torn
        ? `<svg viewBox="0 0 560 190" width="560" height="190"><path d="M30 95 L70 60 L90 140 L130 30 L150 150 L200 70 L230 120 L270 40 L300 160 L350 80 L380 110 L420 30 L450 150 L500 70 L530 95" fill="none" stroke="#8a2a1a" stroke-width="4"/></svg><p>찌지직… 찢어진 소리</p>`
        : `<svg viewBox="0 0 560 190" width="560" height="190"><path d="${wavePath(30, 95, 500, tap.n, 50)}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/></svg><p>${BNAME[v]} · 물결 ${Number.isInteger(tap.n) ? tap.n + '번' : Math.floor(tap.n) + '번 반'}</p>`;
    } else card.innerHTML = `<p class="ss-empty">${v ? '두드리면 떨림이 물결로 그려져요' : '종을 바이스에 물려 보세요'}</p>`;
    if (!v) return;
    const jamNow = () => v === 'bellSmall' && left(f.smallJam) > 0;
    btn(b, '두드려 보기', 'left:170px;top:330px;width:250px;height:64px', () => {
      if (jamNow()) { say(api, `생쥐가 작은 종을 다시 붓는 중이야. ${left(f.smallJam)}초만.`); return; }
      const n = waves(f, v); f.tapShow = { b: v, n }; api.sfx('clink'); game.save(); viseWidget(container, api, game);
      if (v === 'bellSmall' && n === 4 && !f.tuned) { f.tuned = true; game.save(); api.note('작은 종', '두 번 깎았더니 물결이 4번이 되었다.'); }
    });
    btn(b, '줄칼로 한 번 깎기', 'left:170px;top:414px;width:250px;height:64px', () => {
      if (!api.has('file')) { say(api, '깎을 도구가 없어. 줄칼이 어디 있었더라?'); return; }
      if (v !== 'bellSmall') { say(api, `${BNAME[v]}은 너무 두꺼워서 줄칼로는 안 깎여. 소리도 맑고.`); return; }
      if (jamNow()) { say(api, `생쥐가 작은 종을 다시 붓는 중이야. ${left(f.smallJam)}초만.`); return; }
      f.smallW = (f.smallW || 6) + 1; api.sfx('scrape');
      if (f.smallW >= OVER) {
        f.tapShow = { b: v, torn: true }; f.smallW = 6; f.tuned = false; f.smallJam = Date.now() + SMALL_MS; api.sfx('nope');
        say(api, '너무 얇게 깎았어! 소리가 찢어져… 생쥐에게 다시 부어 달라고 구멍으로 보냈어. 조금 기다려야 해.', 5200);
        game.after(SMALL_MS + 100, () => {});
      } else { f.tapShow = null; f.tuned = f.smallW === 8; say(api, '사각사각. 종 테두리가 조금 얇아졌어.'); }
      game.save(); viseWidget(container, api, game);
    });
  }

  /* ── 고양이와 메트로놈 (zoom/cat) ── */
  const beat = (p) => 0.35 + 0.15 * p; // 추가 축(아래 손잡이)에서 멀수록 느리다
  const CAT_P = 6, START_P = 2, CAT_MS = 10000;
  const MX = 1190, MY = 370, MW = 240, MH = 339, PIV = [MX + 130, MY + 254];
  function catWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-cat');
    const p = f.metro || START_P;
    const awake = left(f.catJam) > 0;
    if (!f.bigTaken) {
      const br = document.createElement('div'); br.className = 'ss-breath' + (awake ? ' awake' : '');
      br.style.cssText = `left:210px;top:470px;width:500px;height:200px;background:url(${game.src('zoom/cat.webp')}) -210px -470px / 1600px 900px;animation-duration:${(beat(CAT_P)).toFixed(2)}s`;
      b.appendChild(br);
    }
    img(b, game.src('props/metronome.webp'), `left:${MX}px;top:${MY}px;width:${MW}px;height:${MH}px`);
    const d = 70 + p * 19;
    const svg = `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">
      <g class="ss-arm" style="transform-origin:${PIV[0]}px ${PIV[1]}px;animation-duration:${beat(p).toFixed(2)}s">
        <path d="M${PIV[0]} ${PIV[1]} L${PIV[0]} ${PIV[1] - 236}" stroke="#5a3a12" stroke-width="8" stroke-linecap="round"/>
        <path d="M${PIV[0]} ${PIV[1]} L${PIV[0]} ${PIV[1] - 236}" stroke="#e8c87a" stroke-width="3" stroke-linecap="round"/>
        <path d="M${PIV[0] - 20} ${PIV[1] - d + 14} L${PIV[0] - 13} ${PIV[1] - d - 14} L${PIV[0] + 13} ${PIV[1] - d - 14} L${PIV[0] + 20} ${PIV[1] - d + 14} Z" fill="#c9962e" stroke="#3a240c" stroke-width="3" stroke-linejoin="round"/>
        <path d="M${PIV[0] - 9} ${PIV[1] - d - 8} L${PIV[0] - 12} ${PIV[1] - d + 9}" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>
      </g><circle cx="${PIV[0]}" cy="${PIV[1]}" r="10" fill="#d6a94a" stroke="#3a240c" stroke-width="3"/></svg>`;
    b.insertAdjacentHTML('beforeend', svg);
    const arm = b.querySelector('.ss-arm');
    if (arm) arm.addEventListener('animationiteration', () => api.sfx('tap'));
    const cap = document.createElement('div'); cap.className = 'ss-cap'; cap.style.cssText = 'left:900px;top:432px;width:220px';
    cap.textContent = `추 높이 ${p}칸`; b.appendChild(cap);
    const move = (dp) => {
      if (game.busy) return;
      if (left(f.catJam) > 0) { say(api, `고양이가 실눈을 뜨고 있어. ${left(f.catJam)}초만 기다리자.`); return; }
      const np = Math.max(1, Math.min(8, p + dp));
      if (np === p) return;
      f.metro = np; api.sfx('dial');
      if (np < START_P) {
        f.metro = START_P; f.catJam = Date.now() + CAT_MS; api.sfx('nope');
        say(api, '똑딱똑딱 너무 빨라졌어! 고양이가 귀를 쫑긋하고 깨 버렸어.', 4200);
        game.after(CAT_MS + 100, () => {});
      } else if (np === CAT_P && !f.catDeep) {
        game.after(3600, () => {
          if (f.metro !== CAT_P || f.catDeep || f.bigTaken) return;
          f.catDeep = true;
          say(api, '고양이 숨이 똑딱 소리에 딱 맞춰 오르내려… 새근새근, 아주 깊이 잠들었어.', 4600);
          api.note('메트로놈', '추를 위로 올릴수록 똑딱이 느려진다. 고양이 숨과 박자가 같아지면 푹 잠든다.');
        });
      }
      game.save(); catWidget(container, api, game);
    };
    btn(b, '추 위로 ▲', 'left:905px;top:484px;width:210px;height:62px', () => move(1), '메트로놈 추 위로');
    btn(b, '추 아래로 ▼', 'left:905px;top:562px;width:210px;height:62px', () => move(-1), '메트로놈 추 아래로');
  }
  function liftBasket(api) {
    const f = api.flags;
    if (f.bigTaken) { say(api, '고양이가 바구니에서 새근새근 자고 있어.'); return; }
    if (left(f.catJam) > 0) { say(api, `고양이가 바구니를 꼭 끌어안았어. ${left(f.catJam)}초만 기다리자.`); return; }
    if (!f.catDeep) {
      f.catJam = Date.now() + CAT_MS; api.sfx('nope');
      say(api, '살짝 들었는데 고양이가 번쩍 눈을 떴어! 바구니를 꼭 끌어안고 안 놔줘. 더 깊이 잠들어야 해.', 5000);
      api.after(CAT_MS + 100, () => {});
      return;
    }
    f.bigTaken = true; api.give('bellBig'); api.sfx('pick');
    say(api, '바구니를 살그머니 들고… 고양이 밑에서 큰 종을 쏙 빼냈어. 고양이는 꿈쩍도 안 해.', 4600);
  }

  /* ── 실 전화기 (zoom/wall: 고리 셋, 쥐구멍 x≈1405, y≈640) ── */
  const HOOKS = [[250, 190], [555, 345], [265, 480]];
  const HOLE = [1405, 640], STRING = 1240;
  function wallWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ss-wall');
    if (f.phoneDone) {
      img(b, game.src('props/mouse.webp'), 'left:1330px;top:500px;width:142px;height:150px');
      return;
    }
    if (!f.phoneOn) return;
    const k = f.phoneHook;
    let svg = `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">`;
    if (k != null) {
      const [hx, hy] = HOOKS[k], dist = Math.hypot(hx - HOLE[0], hy - HOLE[1]);
      const slack = Math.max(0, STRING - dist), s = Math.sqrt((3 * dist * slack) / 8);
      const mx = (hx + HOLE[0]) / 2, cy = Math.min(1560 - (hy + 24 + HOLE[1]) / 2, (hy + 24 + HOLE[1]) / 2 + 2 * s);
      const c = slack < 5 ? `M${HOLE[0]} ${HOLE[1]} L${hx} ${hy + 24}` : `M${HOLE[0]} ${HOLE[1]} Q${mx} ${cy} ${hx} ${hy + 24}`;
      svg += `<path d="${c}" fill="none" stroke="#3a2412" stroke-width="5"/><path d="${c}" fill="none" stroke="#e9dcc0" stroke-width="2.2"/>`;
    } else {
      svg += `<path d="M${HOLE[0]} ${HOLE[1]} q-60 70 -170 110" fill="none" stroke="#3a2412" stroke-width="5"/><path d="M${HOLE[0]} ${HOLE[1]} q-60 70 -170 110" fill="none" stroke="#e9dcc0" stroke-width="2.2"/>`;
    }
    svg += '</svg>';
    b.insertAdjacentHTML('afterbegin', svg);
    if (k != null) img(b, game.src('props/phone.webp'), `left:${HOOKS[k][0] - 30}px;top:${HOOKS[k][1] + 10}px;width:60px;height:125px`);
    else img(b, game.src('props/phone.webp'), 'left:1200px;top:700px;width:60px;height:125px;transform:rotate(-70deg)');
    HOOKS.forEach(([x, y], i) => {
      const h = document.createElement('button'); h.className = 'ss-hook' + (k === i ? ' on' : '');
      h.style.cssText = `left:${x - 55}px;top:${y - 55}px;width:110px;height:110px`;
      h.setAttribute('aria-label', `${i + 1}번 고리에 걸기`); h.innerHTML = `<span>${i + 1}</span>`;
      h.onclick = (e) => {
        e.stopPropagation(); if (game.busy) return;
        f.phoneHook = i; api.sfx('creak'); game.save(); wallWidget(container, api, game);
        const dist = Math.hypot(x - HOLE[0], y - HOLE[1]), slack = STRING - dist;
        if (slack < 5) {
          f.phoneDone = true; api.take('phone'); api.give('bellSmall'); game.save(); api.sfx('shine');
          api.lock(6000);
          say(api, '실이 팽팽해지자 컵 속에서 또렷한 목소리! 생쥐 대장장이: “작은 종을 다 만들었는데 소리가 둔해. 너희가 다듬어 줄래?”', 6000);
          api.after(6000, () => say(api, '구멍으로 작은 종이 또르르 굴러 나왔어. 생쥐: “얇게 다듬으면 소리가 달라질 거야. 너무 깎지는 말고!”', 5600));
          api.note('실 전화기', '실이 처지면 소리가 안 건너간다. 팽팽해야 들린다.');
          return;
        }
        say(api, slack > 250 ? '실이 축 늘어져서 바닥에 닿았어. 컵에 귀를 대도 아무 소리도 안 들려.' : '실이 조금 처졌어. 웅얼웅얼… 무슨 말인지 하나도 안 들려.', 4200);
      };
      b.appendChild(h);
    });
  }

  /* ── 서쪽 종 고리 ── */
  const HOOKX = [1062, 1125, 1188], HOOKY = 395;
  const HANG_MS = 15000;
  const BW = { bellBig: 74, bellMid: 58, bellSmall: 42 };
  const bellImg = (bk) => `items/${bk === 'bellBig' ? 'bell_big' : bk === 'bellMid' ? 'bell_mid' : 'bell_small'}.webp`;
  function hookObj(i) {
    const ok = (s) => !F(s).doorOpen;
    return [
      ...BELLS.map((bk) => ({ id: `hang${i}${bk}`, img: bellImg(bk), x: HOOKX[i] - BW[bk] / 2, y: HOOKY - 8, w: BW[bk], h: Math.round(BW[bk] * 1.1), show: (s) => ok(s) && (F(s).hang || [])[i] === bk })),
      {
        id: 'hook' + i, x: 0, y: 0, w: 0, h: 0, img: '', hit: [HOOKX[i] - 31, 335, 62, 150], label: `${i + 1}번째 종 고리`, show: ok,
        click: (api) => {
          const f = api.flags; f.hang = f.hang || [null, null, null];
          if (left(f.hangJam) > 0) { say(api, `종들이 아직 웽웽 울려. ${left(f.hangJam)}초만 기다리자.`); return; }
          const bk = f.hang[i];
          if (!bk) { say(api, '빈 고리야. 종을 하나 걸 수 있어.'); return; }
          f.hang[i] = null; api.give(bk); api.sfx('pick'); api.render();
        },
        use: Object.fromEntries(BELLS.map((bk) => [bk, (api) => hangBell(api, i, bk)])),
      },
    ];
  }
  function hangBell(api, i, bk) {
    const f = api.flags; f.hang = f.hang || [null, null, null];
    if (left(f.hangJam) > 0) { say(api, `종들이 아직 웽웽 울려. ${left(f.hangJam)}초만 기다리자.`); return; }
    if (f.hang[i]) api.give(f.hang[i]);
    f.hang[i] = bk; api.take(bk); api.sfx('clink'); api.render();
    if (f.hang.some((x) => !x)) { say(api, `${BNAME[bk]}을 ${i + 1}번째 고리에 걸었어.`); return; }
    const right = f.hang.every((x, j) => x === ANSWER[j]) && f.smallW === 8;
    if (right) {
      f.doorOpen = true; api.save(); api.lock(5200); api.sfx('win');
      say(api, '또르가 더듬이 활로 세 종을 차례로 톡, 톡, 톡… 공방 가득 맑은 화음! 노을빛 문이 스르르 열렸어.', 5200);
      api.after(5200, () => say(api, '또르: “목소리가 돌아왔어요! 고마워요. 이 종은 시계탑으로 가져가세요.”', 5000, { who: 'ttor' }));
      return;
    }
    f.hangJam = Date.now() + HANG_MS; api.sfx('nope'); api.save();
    const same = f.hang.includes('bellSmall') && waves(f, 'bellSmall') === 3;
    say(api, same ? '웽— 두 종이 똑같은 소리를 내서 화음이 뭉개졌어. 귀가 멍멍해.' : '웽— 화음이 어긋나서 귀가 멍멍해. 부조 그림과 다른가 봐.', 4600);
    api.after(HANG_MS + 100, () => {});
  }

  function ttorTalk(api) {
    const f = api.flags;
    if (!f.talked) {
      f.talked = true; api.lock(5600);
      say(api, '귀뚜라미가 목을 가리키며 고개를 젓더니, 쪽지를 내밀었어.', 2400);
      api.after(2400, () => api.say('쪽지: “조율사 또르예요. 공방의 소리를 잃어 목소리도 안 나와요. 시계탑 종 셋을 찾아 문 옆 고리에, 문 위 부조 그림 순서대로 걸어 주세요.”', 6400, { who: 'ttor', note: '또르의 쪽지' }));
      return;
    }
    if (f.doorOpen) { api.say('또르: “라라라~ 내 목소리! 이제 시계탑으로 가세요.”', 0, { who: 'ttor' }); return; }
    const got = BELLS.filter((bk) => api.has(bk) || (f.hang || []).includes(bk)).length;
    if (got === 3 && !f.tuned) { api.say('쪽지: “작은 종 소리가 가운데 종과 똑같아요. 부조는 더 높은 소리를 원해요.”', 0, { who: 'ttor' }); return; }
    api.say(`쪽지: “종 ${got}개를 찾았네요. 진자, 고양이, 쥐구멍… 공방 곳곳을 살펴봐요.”`, 0, { who: 'ttor' });
  }

  const useOnBench = Object.fromEntries(BELLS.map((bk) => [bk, (api) => { api.set('vise', bk); api.set('tapShow', null); api.sfx('clink'); api.zoom('vise'); }]));

  Engine.registerRoom({
    id: 'soundshop',
    chapter: '16장',
    title: '울림 공방',
    assets: 'assets/rooms/soundshop/',
    sky: ['assets/rooms/soundshop/bg/north.webp', 'assets/rooms/soundshop/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'north',
    hintWait: 45,
    isLit: () => true,
    ambient: () => 'workshop',
    guide: { name: '조율사 또르', img: 'assets/rooms/soundshop/props/ttor_sad.webp' },
    intro: '노을빛이 드는 다락 악기 공방이야. 그런데 이상해… 망치도 시계도 있는데 아무 소리가 안 나.',

    repair(s, fix) {
      const f = s.flags, at = (bk) => s.inv.includes(bk) || (f.hang || []).includes(bk);
      if (f.box7 && !at('bellMid')) fix.give('bellMid');
      if (f.bigTaken && !at('bellBig')) fix.give('bellBig');
      if (f.phoneDone && !at('bellSmall')) fix.give('bellSmall');
    },

    items: {
      file: { name: '줄칼', img: 'items/file.webp', desc: '쇠붙이를 사각사각 깎는 줄칼.' },
      cup: { name: '종이컵', img: 'items/cup.webp', desc: '바닥에 작은 구멍이 뚫린 종이컵.' },
      spool: { name: '실패', img: 'items/spool.webp', desc: '튼튼한 실이 감긴 실패.' },
      phone: { name: '실 전화기', img: 'props/phone.webp', desc: '종이컵에 실을 꿰었어. 실이 팽팽해야 소리가 건너간대.' },
      bellBig: { name: '큰 종', img: 'items/bell_big.webp', desc: '묵직하고 커다란 놋쇠 종.' },
      bellMid: { name: '가운데 종', img: 'items/bell_mid.webp', desc: '알맞은 크기의 놋쇠 종.' },
      bellSmall: { name: '작은 종', img: 'items/bell_small.webp', desc: '생쥐 대장장이가 만든 작은 종.' },
    },
    combos: [
      { a: 'cup', b: 'spool', result: 'phone', say: '컵 바닥 구멍에 실을 꿰어 묶었어. 실 전화기 완성!' },
    ],

    views: {
      /* ───── 북쪽: 작업대, 장부, 모노코드, 금 간 종, 또르 ───── */
      north: {
        name: '작업대',
        bg: 'bg/north.webp',
        objects: [
          { id: 'matPatch', img: 'props/mat_patch.webp', x: 708, y: 500, w: 354, h: 52, show: (s) => !!F(s).fileTaken },
          { id: 'violin', x: 0, y: 0, w: 0, h: 0, img: '', hit: [240, 160, 130, 250], label: '만들다 만 바이올린', look: '줄이 없는 바이올린 몸통. 또르가 만들던 건가 봐.' },
          { id: 'tools', x: 0, y: 0, w: 0, h: 0, img: '', hit: [450, 200, 650, 180], label: '벽의 공구들', look: '컴퍼스, 실톱, 끌, 집게, 소리굽쇠… 모두 가지런히 걸려 있어.' },
          { id: 'window', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1140, 50, 330, 320], label: '둥근 창', look: '해가 산 너머로 넘어가고 있어. 그런데 새소리 하나 안 들려.' },
          { id: 'ledger', x: 0, y: 0, w: 0, h: 0, img: '', hit: [270, 445, 280, 110], label: '장부', click: (api) => api.zoom('ledger'), use: useOnBench },
          { id: 'monochord', x: 0, y: 0, w: 0, h: 0, img: '', hit: [535, 400, 620, 92], label: '줄 하나짜리 악기', click: (api) => { api.sfx('clink'); say(api, '줄을 퉁겨 봤어. 받침을 옮겨 줄을 짧게 하면 더 높은 소리… 인데, 소리가 귀에 닿기 전에 사라져 버려.', 4600); }, use: useOnBench },
          {
            id: 'file', x: 0, y: 0, w: 0, h: 0, img: '', hit: [712, 500, 350, 52], label: '줄칼', show: (s) => !F(s).fileTaken,
            click: (api, node) => { api.set('fileTaken'); api.give('file', node); api.sfx('pick'); say(api, '줄칼을 챙겼어. 쇠를 사각사각 깎는 도구야.'); api.render(); },
          },
          { id: 'bench', x: 0, y: 0, w: 0, h: 0, img: '', hit: [170, 556, 1270, 40], label: '작업대 바이스', click: (api) => api.zoom('vise'), use: useOnBench },
          {
            id: 'drawer', x: 0, y: 0, w: 0, h: 0, img: '', hit: [645, 610, 315, 65], label: '작업대 서랍',
            click: (api, node) => { if (api.flags.cupTaken) { say(api, '서랍엔 대팻밥만 남았어.'); return; } api.set('cupTaken'); api.give('cup', node); api.sfx('pick'); say(api, '서랍 안에 종이컵이 있어. 바닥에 작은 구멍이 뚫렸네.'); },
          },
          { id: 'cracked', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1222, 412, 106, 132], label: '금 간 종', click: (api) => { api.sfx('nope'); say(api, '톡 쳐 봤더니 지잉… 떨림이 들쭉날쭉해. 금 간 종은 맑게 안 울려. 이건 못 쓰겠어.', 4200); } },
          { id: 'rolls', x: 0, y: 0, w: 0, h: 0, img: '', hit: [30, 500, 200, 270], label: '악보 바구니', look: '둘둘 만 악보들. 펼쳐 보니 음표가 하나도 없어.' },
          {
            id: 'ttor', img: (s) => (F(s).doorOpen ? 'props/ttor_happy.webp' : 'props/ttor_sad.webp'), x: 1040, y: 300, w: 176, h: 255, cls: 'bob',
            hit: [1062, 306, 146, 250], label: '조율사 또르', click: ttorTalk, wrong: '또르가 고개를 갸웃해. 쪽지: “그건 다른 데 써 봐요.”',
          },
        ],
      },

      /* ───── 동쪽: 진자 벽 ───── */
      east: {
        name: '진자 벽',
        bg: 'bg/east.webp',
        objects: [
          { id: 'boxOpen', img: 'props/box_open.webp', x: 989, y: 384, w: 112, h: 131, show: (s) => !!F(s).box7 },
          { id: 'pendulums', x: 0, y: 0, w: 0, h: 0, img: '', hit: [380, 90, 900, 600], label: '진자 벽', click: (api) => api.zoom('pendulum') },
          { id: 'eastBell', x: 0, y: 0, w: 0, h: 0, img: '', hit: [10, 500, 130, 90], label: '작은 탁자 위 종', look: '모형 종이야. 속이 비어서 울리지 않아.' },
          { id: 'chest', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1320, 520, 150, 360], label: '서랍장', look: '서랍마다 줄과 나사가 빼곡해.' },
        ],
      },

      /* ───── 남쪽: 고양이 바구니, 메트로놈, 쥐구멍 ───── */
      south: {
        name: '창가 의자',
        bg: (s) => (F(s).bigTaken ? 'bg/south-moved.webp' : 'bg/south.webp'),
        objects: [
          { id: 'basket', x: 0, y: 0, w: 0, h: 0, img: '', hit: [670, 430, 360, 200], label: '고양이 바구니', click: (api) => { if (!api.flags.bigTaken) say(api, '고양이가 바구니에서 자고 있어. 고양이 밑에 놋쇠 종이 반짝… 들면 깰 것 같아.', 3600); api.zoom('cat'); } },
          { id: 'metronome', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1210, 320, 130, 160], label: '메트로놈', click: (api) => api.zoom('cat') },
          {
            id: 'mousehole', x: 0, y: 0, w: 0, h: 0, img: '', hit: [195, 655, 135, 115], label: '쥐구멍',
            click: (api) => {
              const f = api.flags;
              if (f.phoneDone) { api.zoom('wall'); return; }
              if (f.phoneOn) { api.zoom('wall'); return; }
              say(api, '구멍 너머에서 망치질하는 그림자가 보여. “여보세요!” 불러도 소리가 안 건너가.', 4200);
            },
            use: { phone: (api) => { api.set('phoneOn'); api.sfx('pick'); api.zoom('wall'); }, cup: (api) => say(api, '컵만으로는 안 돼. 실이 있어야 소리가 건너가.') },
          },
          { id: 'hooks3', x: 0, y: 0, w: 0, h: 0, img: '', hit: [190, 200, 240, 310], label: '벽 고리 셋', look: '벽에 고리가 셋. 높이도 거리도 제각각이야.' },
          { id: 'blanket', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1100, 560, 230, 180], label: '담요', look: '포근한 담요. 고양이 냄새가 나.' },
        ],
      },

      /* ───── 서쪽: 종 문, 부조, 고리 셋 ───── */
      west: {
        name: '종 문',
        bg: (s) => (F(s).doorOpen ? 'bg/west-open.webp' : 'bg/west.webp'),
        objects: [
          { id: 'relief', x: 0, y: 0, w: 0, h: 0, img: '', hit: [510, 25, 580, 200], label: '문 위 부조', click: (api) => api.zoom('relief') },
          {
            id: 'door', x: 0, y: 0, w: 0, h: 0, img: '', hit: [600, 240, 390, 510], label: '종 문',
            click: (api) => { if (api.flags.doorOpen) { api.sfx('step'); api.win(); return; } api.sfx('locked'); say(api, '꼼짝도 안 해. 문 옆에 빈 고리 셋, 문 위엔 아치 세 개짜리 부조가 있어.'); },
          },
          ...hookObj(0), ...hookObj(1), ...hookObj(2),
          {
            id: 'chest', x: 0, y: 0, w: 0, h: 0, img: '', hit: [110, 600, 350, 170], label: '서랍장',
            click: (api, node) => { if (api.flags.spoolTaken) { say(api, '서랍엔 단추만 몇 개 남았어.'); return; } api.set('spoolTaken'); api.give('spool', node); api.sfx('pick'); say(api, '서랍에서 튼튼한 실패를 찾았어.'); },
          },
          { id: 'coat', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1250, 260, 180, 520], label: '옷걸이', look: '또르의 목도리가 걸려 있어. 줄자 무늬야.' },
          { id: 'scrolls', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1060, 580, 160, 200], label: '두루마리 바구니', look: '두루마리 악보들. 다 비어 있어.' },
        ],
      },
    },

    zooms: {
      pendulum: { bg: 'zoom/pendulum.webp', note: ['진자 벽', '길이가 다른 진자 여섯과 가운데 흔들개. 왼쪽 눈금으로 흔들개 길이를 바꿀 수 있다.'], widget: pendulumWidget },
      ledger: { bg: 'zoom/ledger.webp', note: ['또르의 장부', '진자 여섯 그림. 오른쪽에서 두 번째 상자에 종이 그려져 있다. 느린 떨림 = 낮은 소리.'], widget: ledgerWidget },
      relief: { bg: 'zoom/relief.webp', note: ['문 위 부조', '종 자리 셋. 물결이 왼쪽부터 3번, 4번, 2번 굽이친다.'], widget: reliefWidget },
      vise: { bg: 'zoom/vise.webp', widget: viseWidget, objects: [{ id: 'jaw', x: 0, y: 0, w: 0, h: 0, img: '', hit: [560, 200, 470, 300], label: '바이스 턱', look: '종을 물려 두는 바이스야.', use: useOnBench }] },
      cat: { bg: 'zoom/cat.webp', widget: catWidget, objects: [{ id: 'catBasket', x: 0, y: 0, w: 0, h: 0, img: '', hit: [180, 500, 600, 270], label: '바구니 들기', click: liftBasket }] },
      wall: { bg: 'zoom/wall.webp', widget: wallWidget },
    },

    hints(s) {
      const f = s.flags, h = (i) => s.inv.includes(i), at = (bk) => h(bk) || (f.hang || []).includes(bk);
      if (f.doorOpen) return { key: 'go', steps: ['공방에 소리가 돌아왔어요!', '서쪽 종 문이 열렸어요.', '서쪽 종 문을 누르세요.'] };
      if (!f.talked) return { key: 'talk', steps: ['누가 작업대 위에 있어요.', '북쪽 작업대의 귀뚜라미예요.', '북쪽 조율사 또르를 누르세요.'] };
      if (!f.box7) return { key: 'pend', steps: ['북쪽 장부에 진자 그림이 있어요. 종이 든 상자는 어느 것일까요?', '흔들개를 흔들면 길이가 똑같은 진자만 덩달아 크게 흔들려요. 종 상자는 오른쪽에서 두 번째 진자예요.', '동쪽 진자 벽에서 흔들개를 7칸으로 맞추고 흔드세요.'] };
      if (!f.bigTaken) return { key: 'cat', steps: ['남쪽 고양이 밑에 큰 종이 있어요. 그냥 들면 깨요.', '메트로놈 박자를 고양이 숨 속도에 맞추면 깊이 잠들어요. 추는 위로 올릴수록 느려져요.', '메트로놈 추를 6칸까지 올리고 잠시 기다린 뒤 바구니를 드세요.'] };
      if (!f.phoneDone) {
        if (!h('phone') && !f.phoneOn) return { key: 'phone', steps: ['남쪽 쥐구멍 너머에 누가 있어요. 그냥 부르면 안 들려요.', '종이컵과 실로 실 전화기를 만들 수 있어요. 컵은 북쪽 서랍, 실은 서쪽 서랍장에 있어요.', '종이컵과 실패를 합친 뒤 남쪽 쥐구멍에 쓰세요.'] };
        return { key: 'hook', steps: ['실 전화는 실이 처지면 소리가 건너가지 않아요.', '실 길이는 정해져 있어요. 쥐구멍에서 가장 먼 고리에 걸어야 팽팽해져요.', '1번 고리(맨 위 왼쪽)에 거세요.'] };
      }
      if (!f.tuned || !at('bellSmall')) return { key: 'tune', steps: ['작은 종은 가운데 종과 소리가 같아요(물결 3번). 부조엔 4번이 필요해요.', '작은 종을 북쪽 작업대 바이스에 물리고 줄칼로 깎으면 소리가 높아져요. 한 번에 반 번씩이에요.', '줄칼로 두 번 깎고 두드려서 물결 4번을 확인하세요.'] };
      return { key: 'hang', steps: ['서쪽 문 위 부조의 물결은 왼쪽부터 3·4·2번이에요.', '큰 종일수록 느리게 떨려 물결이 적어요. 2번 = 큰 종, 3번 = 가운데 종, 4번 = 깎은 작은 종.', '서쪽 고리에 왼쪽부터 가운데 종, 작은 종, 큰 종을 거세요.'] };
    },

    ending: {
      title: '소리가 돌아온 공방',
      text: ['세 종이 맑게 어우러지자 멈춰 있던 공방의 소리가 한꺼번에 돌아왔어요. 망치가 똑딱, 시계가 째깍, 고양이가 그르릉.', '또르가 처음으로 노래를 불렀어요. 귀뚤귀뚤, 아주 높고 맑은 소리였지요.', '“종을 시계탑으로 가져가세요. 다음 쪽은… 무게가 사라진 가게래요.”'],
      next: '4편 「멈춘 결말」 첫 부품, 종을 되찾았어요!',
      image: 'assets/rooms/soundshop/bg/west-open.webp',
    },
  });
})();
