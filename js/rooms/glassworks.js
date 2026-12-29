/* 19장 「색유리 공방」 (4편) — 되찾을 것: 색유리 문자판(빛)
 * 색이 빠져나가 연필 그림처럼 회색이 된 유리 공방. 카멜레온 유리장인 무지와 '빛과 색'을 되찾는다.
 *  1 무지가 문자판에서 회색 유리 조각을 뺀다. 조각마다 그림(사과·귤·바나나·나뭇잎·바다·포도) → 그 물건의 색
 *  2 물감은 빨·노·파 셋뿐: 주황=빨+노, 초록=노+파, 보라=빨+파. 셋을 다 섞으면 탁한 갈색 (물감은 섞을수록 어두워진다)
 *  3 매끈한 바나나 조각은 물감이 안 묻는다 → 빛으로 물들인다. 노란 손전등은 없다 → 빨강+초록 빛 = 노랑 (빛은 섞을수록 밝아진다)
 *  4 빨간 새 포스터를 오래 본 뒤 흰 종이를 보면 청록 새(잔상은 반대색). 문 하트는 잔상으로 그린 청록 → 진짜 색은 빨강
 *  5 거울 빛길: 거울 셋을 45°씩 돌려 손전등 빛을 문 수정까지. 빨간 빛이어야 수정이 열린다 → 문 너머 남색(밤하늘) 조각
 *  6 문자판에 무지개 순서(꼭대기부터 시계 방향: 빨주노초파남보)로 일곱 조각 → 색이 돌아온다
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

  /* ── 조각과 색 ── */
  const ORDER = ['apple', 'tangerine', 'banana', 'leaf', 'sea', 'night', 'grape']; // 무지개 순서
  const NAME = { apple: '사과', tangerine: '귤', banana: '바나나', leaf: '나뭇잎', sea: '바다', night: '밤하늘', grape: '포도' };
  const WANT = { apple: 'R', tangerine: 'O', banana: 'Y', leaf: 'G', sea: 'B', night: 'I', grape: 'V' };
  const HEX = { R: '#d8343a', O: '#ee8a2a', Y: '#f2cf3a', G: '#3fa046', B: '#2f6fd0', I: '#39368f', V: '#8e44b8', N: '#6b5139' };
  const CNAME = { R: '빨강', O: '주황', Y: '노랑', G: '초록', B: '파랑', I: '남색', V: '보라', N: '탁한 갈색' };
  const ICON = {
    apple: '<path d="M0 -14 C -22 -26 -30 4 -14 20 C -7 27 -2 22 0 20 C 2 22 7 27 14 20 C 30 4 22 -26 0 -14 Z"/><path d="M0 -14 Q 2 -24 6 -28"/><path d="M4 -22 Q 14 -30 20 -22 Q 12 -16 4 -22 Z"/>',
    tangerine: '<circle r="20" cy="4"/><path d="M0 -16 Q 8 -28 18 -24 Q 12 -14 0 -16 Z"/><path d="M0 -16 L0 24 M-17 -6 L17 14 M-17 14 L17 -6"/>',
    banana: '<path d="M-24 -6 C -18 22 18 26 26 -8 C 14 10 -10 10 -24 -6 Z"/><path d="M26 -8 L 30 -14"/>',
    leaf: '<path d="M-22 18 C -24 -10 0 -24 24 -22 C 24 4 6 24 -22 18 Z"/><path d="M-22 18 L 16 -14 M-6 4 L -6 -10 M4 -4 L 12 -4"/>',
    sea: '<path d="M-26 -10 q 7 -8 13 0 t 13 0 t 13 0 t 13 0"/><path d="M-26 2 q 7 -8 13 0 t 13 0 t 13 0 t 13 0"/><path d="M-26 14 q 7 -8 13 0 t 13 0 t 13 0 t 13 0"/>',
    night: '<path d="M4 -20 A 20 20 0 1 0 18 12 A 15 15 0 1 1 4 -20 Z"/><path d="M18 -18 l3 6 6 1 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4 6 -1 Z"/>',
    grape: '<circle cx="-8" cy="-6" r="7"/><circle cx="8" cy="-6" r="7"/><circle cx="0" cy="6" r="7"/><circle cx="-14" cy="6" r="6"/><circle cx="14" cy="6" r="6"/><circle cx="0" cy="18" r="6"/><path d="M0 -13 L 2 -24 M2 -22 Q 12 -28 16 -20"/>',
  };
  const icon = (id, x, y, s, stroke) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${stroke}" stroke-width="${3 / s}" stroke-linecap="round" stroke-linejoin="round">${ICON[id]}</g>`;
  const pieceColor = (f, id) => (id === 'night' ? (f.night ? 'I' : null) : (f.pc || {})[id] || null);
  const chipSvg = (f, id) => {
    const c = pieceColor(f, id);
    return `<svg width="70" height="60" viewBox="-35 -30 70 60"><path d="M-30 -22 Q 0 -34 30 -22 L 18 22 Q 0 16 -18 22 Z" fill="${c ? HEX[c] : '#b5b5b5'}" stroke="#2b2b2b" stroke-width="4"/>${icon(id, 0, -2, 0.62, c === 'Y' || !c ? '#3a3a3a' : '#fff6e0')}</svg>`;
  };

  /* ── 팔레트 (zoom/palette: 우물 여섯) ── */
  const WELLS = [[487, 253], [743, 187], [1010, 220], [370, 423], [493, 563], [773, 563]];
  const mixOf = (w) => { const k = ['B', 'R', 'Y'].filter((c) => w.includes(c)).join(''); return { R: 'R', Y: 'Y', B: 'B', RY: 'O', BY: 'G', BR: 'V', BRY: 'N' }[k] || null; };
  // 우묵한 칸에 고인 물감: 울퉁불퉁한 가장자리, 붓으로 저은 자국, 젖은 반사광
  const paint = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M-94 -2C-96 -34 -58 -57 -8 -56C46 -58 92 -38 95 -6C97 28 58 53 6 55C-46 58 -91 34 -94 -2Z" fill="${c}" stroke="#241a12" stroke-width="3" stroke-opacity=".7"/>`
    + '<path d="M-92 -4C-92 -34 -54 -55 -6 -54C44 -55 88 -37 92 -8C70 -34 36 -42 -4 -41C-44 -42 -76 -28 -92 -4Z" fill="#1c120a" opacity=".34"/>'
    + '<g fill="none" stroke-linecap="round"><path d="M-62 12C-52 -22 40 -30 56 2C62 26 -18 36 -28 14C-30 0 22 -6 26 8" stroke="#fff" stroke-width="7" opacity=".2"/><path d="M-70 18C-58 42 30 48 70 18M-48 -14C-20 -34 40 -30 64 -10" stroke="#1c120a" stroke-width="4" opacity=".2"/><path d="M-66 6C-58 -16 -40 -24 -22 -27M-10 -29l9 -1" stroke="#fff" stroke-width="6" opacity=".72"/><path d="M40 40q22 -6 34 -20" stroke="#fff" stroke-width="3.4" opacity=".5"/></g>'
    + '<path d="M58 -48c10 -8 22 -6 24 2c2 9 -12 13 -20 9z" fill="' + c + '" stroke="#241a12" stroke-width="2.4" stroke-opacity=".6"/></g>';
  const PAL = { brush: null, piece: null };
  function paletteWidget(container, api, game) {
    const f = api.flags;
    if (!f.wells) f.wells = [[], [], [], [], [], []];
    if (!f.pc) f.pc = {};
    const b = box(container, 'ng-pal');
    let g = '';
    f.wells.forEach((w, i) => { const c = mixOf(w); if (c) g += paint(WELLS[i][0], WELLS[i][1] + 8, HEX[c]); });
    svg(b, g);
    // 물감 단지 셋
    [['R', 'pot_r', '빨강'], ['Y', 'pot_y', '노랑'], ['B', 'pot_b', '파랑']].forEach(([c, im, nm], i) => {
      const y = 70 + i * 140;
      const h = hot(b, `${nm} 물감 단지`, `left:1240px;top:${y}px;width:150px;height:136px` + (PAL.brush === c ? ';outline:4px dashed #fff4c0;outline-offset:2px;border-radius:12px' : ''), () => {
        PAL.brush = PAL.brush === c ? null : c; PAL.piece = null; api.sfx('tap');
        if (PAL.brush) say(api, `붓에 ${nm} 물감을 묻혔어. 팔레트 칸에 덜어 보자.`, 2600);
        paletteWidget(container, api, game);
      });
      img(h, game.src(`props/${im}.webp`), 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none');
    });
    // 조각 쟁반
    if (api.has('glass')) {
      ['apple', 'tangerine', 'banana', 'leaf', 'sea', 'grape'].forEach((id, i) => {
        const done = !!f.pc[id];
        const h = hot(b, `${NAME[id]} 조각`, `left:40px;top:${96 + i * 92}px;width:150px;height:84px` + (PAL.piece === id ? ';outline:4px dashed #fff4c0;outline-offset:2px;border-radius:12px' : ''), () => {
          if (done) { say(api, `${NAME[id]} 조각은 벌써 ${CNAME[f.pc[id]]}이야.`); return; }
          PAL.piece = PAL.piece === id ? null : id; PAL.brush = null; api.sfx('tap');
          if (PAL.piece) say(api, `${NAME[id]} 그림이 새겨진 조각을 들었어. 칠할 팔레트 칸을 눌러.`, 2600);
          paletteWidget(container, api, game);
        });
        h.innerHTML = `<span class="gw-chip">${chipSvg(f, id)}<b>${NAME[id]}</b></span>`;
      });
    }
    WELLS.forEach(([x, y], i) => {
      hot(b, `팔레트 ${i + 1}번 칸`, `left:${x - 100}px;top:${y - 62}px;width:200px;height:136px`, () => {
        const w = f.wells[i];
        if (PAL.brush) {
          if (!w.includes(PAL.brush)) w.push(PAL.brush);
          const c = mixOf(w); api.sfx('water'); game.save();
          if (c === 'N') say(api, '세 가지를 다 섞었더니… 탁한 갈색이 됐어. 물감은 섞을수록 어두워지나 봐.', 4600);
          else if (w.length === 2) say(api, `두 물감을 섞었더니 ${CNAME[c]}이 됐어!`, 3200);
          PAL.brush = null; paletteWidget(container, api, game); return;
        }
        if (PAL.piece) {
          const id = PAL.piece, c = mixOf(w);
          if (!c) { say(api, '빈 칸이야. 먼저 물감을 덜어야 해.'); return; }
          if (id === 'banana') { api.sfx('nope'); say(api, '바나나 조각은 너무 매끈해서 물감이 주르륵 미끄러져 버려. 무지는 이런 조각은 "빛으로 물들인다"고 했어.', 6000); PAL.piece = null; paletteWidget(container, api, game); return; }
          if (c === 'N') { api.sfx('nope'); say(api, '탁한 갈색으로는 무지개를 못 만들어. 닦아 냈어.', 3600); return; }
          if (c !== WANT[id]) { api.sfx('nope'); say(api, `${NAME[id]}이 ${CNAME[c]}일 리 없지. 금세 닦아 냈어.`, 3600); return; }
          f.pc[id] = c; PAL.piece = null; api.sfx('shine'); game.save();
          const n = Object.keys(f.pc).length;
          say(api, `${NAME[id]} 조각이 ${CNAME[c]}으로 물들었어!` + (n === 5 && !f.pc.banana ? ' 이제 바나나만 남았어.' : ''), 3600);
          paletteWidget(container, api, game); return;
        }
        if (w.length) { f.wells[i] = []; api.sfx('splash'); game.save(); say(api, '칸을 깨끗이 닦았어.'); paletteWidget(container, api, game); return; }
        say(api, '빈 팔레트 칸. 물감 단지를 누르고 이 칸을 누르면 덜 수 있어.');
      });
    });
    cap(b, PAL.brush ? `붓: ${CNAME[PAL.brush]}` : PAL.piece ? `든 조각: ${NAME[PAL.piece]}` : '물감은 빨강·노랑·파랑 세 가지뿐', 'left:560px;top:110px');
  }

  /* ── 흰 벽에 손전등 (zoom/screen) ── */
  const SPOT = { R: [700, 300], G: [900, 300], B: [800, 470] };
  const lightName = (set) => ({ R: '빨간', G: '초록', B: '파란', GR: '노란', BG: '청록', BR: '자홍', BGR: '하얀' }[['B', 'G', 'R'].filter((c) => set[c]).join('')] || '');
  function screenWidget(container, api, game) {
    const f = api.flags;
    if (!f.lit) f.lit = {};
    const b = box(container, 'ng-scr');
    const any = f.lit.R || f.lit.G || f.lit.B;
    if (any) { const d = document.createElement('div'); d.className = 'gw-dark'; b.appendChild(d); }
    Object.keys(SPOT).forEach((c) => {
      if (!f.lit[c]) return;
      const s = document.createElement('div'); s.className = 'gw-spot';
      s.style.cssText = `left:${SPOT[c][0] - 190}px;top:${SPOT[c][1] - 190}px;background:radial-gradient(circle, ${{ R: 'rgb(255,30,30)', G: 'rgb(30,255,30)', B: 'rgb(40,60,255)' }[c]} 55%, rgba(0,0,0,0) 72%)`;
      b.appendChild(s);
    });
    if (f.bananaUp && !(f.pc && f.pc.banana)) {
      const p = document.createElement('div'); p.className = 'gw-piece'; p.style.cssText = 'left:765px;top:330px'; p.innerHTML = chipSvg(f, 'banana'); b.appendChild(p);
    }
    [['R', 'fl_r', '빨간'], ['G', 'fl_g', '초록'], ['B', 'fl_b', '파란']].forEach(([c, im, nm], i) => {
      const h = hot(b, `${nm} 손전등`, `left:${430 + i * 270}px;top:648px;width:200px;height:110px` + (f.lit[c] ? ';filter:brightness(1.18) drop-shadow(0 0 7px rgba(255,246,190,.8))' : ''), () => {
        const t = left(f.jamScr);
        if (t > 0) { say(api, `조각이 뜨거워. 식을 때까지 기다려… ${t}초`); return; }
        f.lit[c] = !f.lit[c]; api.sfx('tap'); game.save();
        const on = ['R', 'G', 'B'].filter((k) => f.lit[k]);
        if (on.length >= 2 && !f.mixSeen) { f.mixSeen = true; say(api, '빛이 겹친 곳이 더 밝아져! 물감이랑 반대야.', 3600); }
        screenWidget(container, api, game);
      });
      img(h, game.src(`props/${im}.webp`), 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none');
    });
    if (f.pc && f.pc.banana) { cap(b, '바나나 조각이 노란 빛을 머금었어.', 'left:560px;top:110px'); return; }
    if (!api.has('glass')) { cap(b, '흰 벽에 손전등을 비춰 볼 수 있어.', 'left:580px;top:110px'); return; }
    if (!f.bananaUp) {
      btn(b, '바나나 조각 벽에 대기', 'left:640px;top:520px;width:320px', () => { f.bananaUp = true; api.sfx('tap'); game.save(); say(api, '바나나 조각을 빛이 모이는 흰 벽 가운데에 붙였어.', 3200); screenWidget(container, api, game); });
      return;
    }
    btn(b, '빛 쬐기', 'left:690px;top:520px;width:220px', () => {
      const t = left(f.jamScr);
      if (t > 0) { say(api, `조각이 뜨거워. 식을 때까지 기다려… ${t}초`); return; }
      const nm = lightName(f.lit);
      if (!nm) { say(api, '손전등을 하나도 안 켰어.'); return; }
      if (f.lit.R && f.lit.G && !f.lit.B) {
        f.pc = f.pc || {}; f.pc.banana = 'Y'; f.lit = {}; api.sfx('shine'); game.save(); api.lock(5200);
        api.say('빨간 빛과 초록 빛이 겹친 자리는 노란 빛! 매끈한 바나나 조각이 노랗게 물들었어.', 5200);
        screenWidget(container, api, game); return;
      }
      f.jamScr = Date.now() + 15000; api.sfx('nope'); game.save();
      say(api, `${nm} 빛을 쬐었더니 조각이 ${nm} 빛으로 달아올랐다가 다시 회색으로 식어. 바나나는 노랑이어야 해. 15초 동안 식혀야 해.`, 6000);
    });
  }

  /* ── 빨간 새 포스터 (zoom/poster: 새 530~1000 × 300~660) ── */
  const STARE = 3000;
  function posterWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ng-post');
    const h = hot(b, '빨간 새', 'left:530px;top:300px;width:470px;height:360px');
    const c = cap(b, f.after ? '빨간 새를 오래 보면 흰 종이에 청록 새가 남아.' : '빨간 새를 꾹 누른 채 오래 바라봐.', 'left:560px;top:110px');
    let t0 = 0, iv = null;
    const down = (e) => {
      e.preventDefault(); t0 = Date.now(); c.textContent = '빤히 바라보는 중…';
      iv = setInterval(() => { const s = Math.ceil((STARE - (Date.now() - t0)) / 1000); c.textContent = s > 0 ? `빤히 바라보는 중… ${s}` : '눈이 따끔해. 이제 손을 떼고 흰 종이를 봐!'; }, 200);
    };
    const up = () => {
      if (!t0) return;
      clearInterval(iv); const held = Date.now() - t0; t0 = 0;
      if (held < STARE) { c.textContent = '조금 더 오래 바라봐야 해.'; return; }
      const o = document.createElement('div'); o.className = 'gw-after';
      o.innerHTML = `<img alt="" src="${game.src('props/poster_blank.webp')}"><img alt="" class="ghost" src="${game.src('props/bird_after.webp')}">`;
      b.appendChild(o);
      if (!f.after) { f.after = true; game.save(); api.note('잔상', '빨간 새를 오래 보고 흰 종이를 보면 청록 새가 보인다. 잔상은 반대색으로 남는다.'); }
      api.sfx('shine');
      say(api, '어? 하얀 종이 위에 청록색 새가 둥실 떠올랐어! 빨간색을 오래 보면 그 반대색 청록이 남는구나.', 5200);
      setTimeout(() => { o.remove(); c.textContent = '빨간 새를 오래 보면 흰 종이에 청록 새가 남아.'; }, 5200);
    };
    h.addEventListener('pointerdown', down); h.addEventListener('pointerup', up); h.addEventListener('pointerleave', up);
  }

  /* ── 거울 빛길 (zoom/rail: 5칸 × 4줄) ── */
  const COLX = [360, 533, 693, 853, 1009, 1180], ROWY = [153, 293, 433, 573, 713];
  const cx = (c) => (COLX[c] + COLX[c + 1]) / 2, cy = (r) => (ROWY[r] + ROWY[r + 1]) / 2;
  const MIRRORS = [[1, 3], [1, 1], [3, 1]];
  const START = [0, 2, 1];
  const SRC_ROW = 3, GOAL_ROW = 1;
  function trace(st) {
    let c = -1, r = SRC_ROW, dx = 1, dy = 0;
    const pts = [[COLX[0] - 60, cy(SRC_ROW)]];
    for (let k = 0; k < 40; k++) {
      c += dx; r += dy;
      if (c < 0 || c > 4 || r < 0 || r > 3) {
        const end = c > 4 ? [COLX[5] + (r === GOAL_ROW ? 220 : 30), cy(Math.max(0, Math.min(3, r)))] : c < 0 ? [COLX[0] - 10, cy(r)] : [cx(c), r < 0 ? ROWY[0] - 10 : ROWY[4] + 10];
        pts.push(end);
        return { pts, hit: c > 4 && r === GOAL_ROW };
      }
      const m = MIRRORS.findIndex(([mc, mr]) => mc === c && mr === r);
      if (m < 0) continue;
      const s = st[m];
      pts.push([cx(c), cy(r)]);
      if (s === 0) { if (dy) return { pts, hit: false, back: true }; continue; }
      if (s === 2) { if (dx) return { pts, hit: false, back: true }; continue; }
      if (s === 1) { [dx, dy] = dx === 1 ? [0, -1] : dx === -1 ? [0, 1] : dy === -1 ? [1, 0] : [-1, 0]; }
      if (s === 3) { [dx, dy] = dx === 1 ? [0, 1] : dx === -1 ? [0, -1] : dy === 1 ? [1, 0] : [-1, 0]; }
    }
    return { pts, hit: false };
  }
  function railWidget(container, api, game) {
    const f = api.flags;
    if (!f.mir) f.mir = START.slice();
    if (!f.src) f.src = {};
    const b = box(container, 'ng-rail');
    const on = ['R', 'G', 'B'].filter((k) => f.src[k]);
    const rgb = `rgb(${f.src.R ? 255 : 30},${f.src.G ? 235 : 30},${f.src.B ? 255 : 30})`;
    const tr = trace(f.mir);
    let g = '';
    if (on.length && !f.doorOpen) {
      const d = tr.pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
      g += `<path d="${d}" fill="none" stroke="${rgb}" stroke-width="22" opacity="0.35" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${rgb}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (f.doorOpen) g += '<defs><radialGradient id="gwRub"><stop offset=".35" stop-color="#ff5a48" stop-opacity=".55"/><stop offset="1" stop-color="#ff4a3a" stop-opacity="0"/></radialGradient></defs><circle cx="1420" cy="413" r="118" fill="url(#gwRub)"/>' + Paint.img('ruby', 1366, 358, 108, 110);
    MIRRORS.forEach(([c, r], i) => {
      const ang = [0, -45, 90, 45][f.mir[i]];
      // 놋쇠 받침 위의 납작한 거울 (위에서 본 모습): 받침 그림자·테·나사, 거울 유리의 반사광과 연필 빗금
      let screws = ''; for (let k = 0; k < 4; k++) screws += `<g transform="rotate(${45 + k * 90}) translate(35 0)"><circle r="4.5" fill="#8f8f8f" stroke="#222" stroke-width="2"/><path d="M-3 0h6" stroke="#222" stroke-width="1.6"/></g>`;
      let hat = ''; for (let k = 0; k < 9; k++) hat += `<path d="M${-34 + k * 5} ${36 - Math.abs(k - 5)} l${10 + k} -${11 + k}" stroke="#2c2c2c" stroke-width="1.5" opacity=".5"/>`;
      g += `<g transform="translate(${cx(c)} ${cy(r)})"><ellipse cx="7" cy="10" rx="50" ry="48" fill="#000" opacity=".32"/><circle r="47" fill="url(#gwBase)" stroke="#1d1d1d" stroke-width="4.5"/><circle r="39" fill="none" stroke="#2b2b2b" stroke-width="2" opacity=".75"/><circle r="43" fill="none" stroke="#efefef" stroke-width="2" opacity=".35"/>${hat}${screws}<g transform="rotate(${ang})"><path d="M-66 6 L66 8 L62 20 L-60 19Z" fill="#000" opacity=".28"/><path d="M-68 -10 Q-70 0 -67 11 L67 12 Q70 1 68 -10 Z" fill="#6f6f6f" stroke="#1d1d1d" stroke-width="4" stroke-linejoin="round"/><path d="M-60 -6 L60 -6 L60 5 L-60 5Z" fill="url(#gwGlass)" stroke="#2a2a2a" stroke-width="1.6"/><path d="M-44 4 l9 -9 h11 l-9 9z M8 4 l9 -9 h22 l-9 9z" fill="#fff" opacity=".85"/><circle cx="-64" cy="1" r="5" fill="#a8a8a8" stroke="#1d1d1d" stroke-width="2.4"/><circle cx="64" cy="1" r="5" fill="#a8a8a8" stroke="#1d1d1d" stroke-width="2.4"/></g></g>`;
    });
    g = '<defs><radialGradient id="gwBase" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#d8d8d8"/><stop offset=".5" stop-color="#8b8b8b"/><stop offset="1" stop-color="#474747"/></radialGradient><linearGradient id="gwGlass" x1="0" x2="1" y1="0" y2=".2"><stop offset="0" stop-color="#b9c8d2"/><stop offset=".45" stop-color="#f6fbff"/><stop offset="1" stop-color="#93a6b3"/></linearGradient></defs>' + g;
    const srcK = on[0] || 'R';
    g += `<g transform="translate(${COLX[0] - 72} ${cy(SRC_ROW)}) rotate(-31) scale(-1 1)"${on.length ? '' : ' style="filter:grayscale(1)"'}><image href="${game.src(`props/${{ R: 'fl_r', G: 'fl_g', B: 'fl_b' }[srcK]}.webp`)}" x="-46" y="-85" width="190" height="130"/></g>`;
    svg(b, g);
    if (f.doorOpen) { cap(b, '수정이 빨갛게 빛나며 문이 열렸어.', 'left:560px;top:96px'); return; }
    MIRRORS.forEach(([c, r], i) => hot(b, `거울 ${i + 1}`, `left:${cx(c) - 70}px;top:${cy(r) - 62}px;width:140px;height:124px`, () => {
      f.mir[i] = (f.mir[i] + 1) % 4; api.sfx('tap'); game.save(); check(); railWidget(container, api, game);
    }));
    [['R', 'fl_r', '빨간'], ['G', 'fl_g', '초록'], ['B', 'fl_b', '파란']].forEach(([k, im, nm], i) => {
      const h = hot(b, `빛길 ${nm} 손전등`, `left:60px;top:${250 + i * 100}px;width:170px;height:92px` + (f.src[k] ? ';filter:brightness(1.18) drop-shadow(0 0 7px rgba(255,246,190,.8))' : ';opacity:0.8'), () => {
        const t = left(f.jamRail);
        if (t > 0) { say(api, `수정이 차갑게 식는 중이야… ${t}초`); return; }
        f.src[k] = !f.src[k]; api.sfx('tap'); game.save(); check(); railWidget(container, api, game);
      });
      img(h, game.src(`props/${im}.webp`), 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none');
    });
    cap(b, '손전등 빛을 거울로 꺾어 문 수정까지 보내 봐.', 'left:520px;top:96px');
    function check() {
      const lit = ['R', 'G', 'B'].filter((k) => f.src[k]);
      if (!lit.length) return;
      const t = trace(f.mir);
      if (t.back && !f.backSeen) { f.backSeen = true; say(api, '거울을 똑바로 마주 보게 놓으니 빛이 왔던 길로 되돌아가.', 3600); }
      if (!t.hit) return;
      if (lit.length === 1 && lit[0] === 'R') {
        f.doorOpen = true; f.src = {}; api.sfx('door'); game.save(); api.lock(5600);
        api.say('빨간 빛이 수정에 닿자 수정이 루비처럼 빨갛게 타올랐어! 철컥, 문이 열렸어.', 5600);
        api.after(5600, () => { api.go('west'); api.say('열린 문 너머 문턱에 짙은 남색 유리 조각이 반짝여.', 4200); });
        return;
      }
      const nm = lightName(f.src);
      f.src = {}; f.jamRail = Date.now() + 15000; api.sfx('nope'); game.save();
      say(api, nm === '청록' ? '청록 빛이 수정에 닿았는데… 수정이 차갑게 식어 버렸어. 하트에 보이는 색 그대로는 아니래. 15초 동안 식혀야 해.' : `${nm} 빛이 수정에 닿았는데 수정이 차갑게 식어 버렸어. 하트의 진짜 색이 아니야. 15초 동안 식혀야 해.`, 6400);
    }
  }

  /* ── 문자판 (zoom/dial: 가운데 (795,415), 유리 r 118~335) ── */
  const DC = [795, 418], R1 = 120, R2 = 334;
  const P = (a, r) => [DC[0] + Math.cos(a * Math.PI / 180) * r, DC[1] + Math.sin(a * Math.PI / 180) * r];
  const sector = (i) => {
    const a0 = -90 - 360 / 14 + i * 360 / 7, a1 = a0 + 360 / 7;
    const [x1, y1] = P(a0, R2), [x2, y2] = P(a1, R2), [x3, y3] = P(a1, R1), [x4, y4] = P(a0, R1);
    return `M${x1} ${y1} A${R2} ${R2} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R1} ${R1} 0 0 0 ${x4} ${y4} Z`;
  };
  const DSEL = { piece: null };
  function dialWidget(container, api, game) {
    const f = api.flags;
    if (!f.slots) f.slots = Array(7).fill(null);
    const b = box(container, 'ng-gdial');
    let g = '<defs><filter id="gwtex"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.25 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>';
    for (let i = 0; i < 7; i++) {
      const id = f.slots[i];
      const fill = f.done ? HEX[WANT[ORDER[i]]] : id ? HEX[pieceColor(f, id)] : f.taken ? '#2c3036' : '#b9b9b9';
      g += `<path d="${sector(i)}" fill="${fill}" opacity="${!id && f.taken && !f.done ? 0.88 : 0.96}"/><path d="${sector(i)}" fill="#fff" filter="url(#gwtex)"/>`;
      const sid = f.done ? ORDER[i] : id;
      if (sid) { const [x, y] = P(-90 + i * 360 / 7, (R1 + R2) / 2); g += icon(sid, x, y, 1.15, sid === 'banana' ? '#5a4a10' : '#fff6e0'); }
    }
    for (let i = 0; i < 7; i++) { const a = -90 - 360 / 14 + i * 360 / 7; const [x1, y1] = P(a, R1 - 4), [x2, y2] = P(a, R2 + 6); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2a2a2a" stroke-width="14" stroke-linecap="round"/>`; }
    g += `<circle cx="${DC[0]}" cy="${DC[1]}" r="${R2 + 4}" fill="none" stroke="#2a2a2a" stroke-width="14"/><circle cx="${DC[0]}" cy="${DC[1]}" r="${R1 - 2}" fill="none" stroke="#2a2a2a" stroke-width="12"/>`;
    svg(b, g);
    if (f.done) return;
    if (!f.taken) return;
    const mine = ORDER.filter((id) => (id === 'night' ? f.night : api.has('glass')) && !f.slots.includes(id));
    mine.forEach((id, k) => {
      const h = hot(b, `${NAME[id]} 조각 고르기`, `left:40px;top:${90 + k * 88}px;width:150px;height:80px` + (DSEL.piece === id ? ';outline:4px dashed #fff4c0;outline-offset:2px;border-radius:12px' : ''), () => {
        if (!pieceColor(f, id)) { say(api, `${NAME[id]} 조각은 아직 회색이야. 색부터 입혀야 해.`); return; }
        DSEL.piece = DSEL.piece === id ? null : id; api.sfx('tap');
        if (DSEL.piece) say(api, `${NAME[id]} 조각을 들었어. 끼울 칸을 눌러.`, 2400);
        dialWidget(container, api, game);
      });
      h.innerHTML = `<span class="gw-chip">${chipSvg(f, id)}<b>${NAME[id]}</b></span>`;
    });
    for (let i = 0; i < 7; i++) {
      const [x, y] = P(-90 + i * 360 / 7, (R1 + R2) / 2);
      hot(b, `문자판 ${i + 1}번 칸`, `left:${x - 70}px;top:${y - 70}px;width:140px;height:140px`, () => {
        const t = left(f.jamDial);
        if (t > 0) { say(api, `무지가 조각을 다시 고르는 중이야… ${t}초`); return; }
        if (f.slots[i]) { f.slots[i] = null; api.sfx('tap'); game.save(); dialWidget(container, api, game); return; }
        if (!DSEL.piece) { say(api, i === 0 ? '맨 꼭대기 칸이야. 왼쪽에서 조각을 골라 끼워.' : '빈 칸이야. 왼쪽에서 조각을 골라 끼워.'); return; }
        f.slots[i] = DSEL.piece; DSEL.piece = null; api.sfx('clink'); game.save();
        if (f.slots.every(Boolean)) {
          if (f.slots.every((id, k) => id === ORDER[k])) {
            f.done = true; api.take('glass'); api.give('dial'); api.sfx('win'); game.save(); api.lock(6000);
            api.flash('#fff3c4', 1600);
            api.say('마지막 조각을 끼우자 창으로 들어온 햇빛이 일곱 빛깔로 쏟아졌어! 공방에 색이 돌아왔어!', 6000);
            api.after(6000, () => { api.go('north'); api.say('무지: “제 색도 돌아왔어요! 문자판은 가져가세요. 서쪽 문 너머가 시계탑으로 가는 길이에요.”', 6000, { who: 'muji' }); });
          } else {
            f.slots = Array(7).fill(null); f.jamDial = Date.now() + 15000; api.sfx('nope'); game.save();
            say(api, '일곱 칸을 다 채웠는데 빛이 엉뚱하게 섞여서 탁해졌어. 무지가 조각을 다시 빼냈어. 무지개 순서가 아니었나 봐.', 6400);
          }
        }
        dialWidget(container, api, game);
      });
    }
  }

  function mujiTalk(api) {
    const f = api.flags;
    if (!f.taken) {
      f.taken = true; api.give('glass'); api.lock(6400);
      api.say('무지: “아… 손님이에요? 보시다시피 색이 몽땅 빠져나갔어요. 시계탑 문자판 유리도요. 저까지 회색이 됐지 뭐예요.”', 6400, { who: 'muji' });
      api.after(6400, () => api.say('무지: “틀에서 회색 조각을 빼 드릴게요. 조각마다 그림이 새겨져 있어요. 그 그림 색으로 물들여 주세요. 밤하늘 조각 하나는 서쪽 문 너머로 굴러가 버렸고요.”', 7600, { who: 'muji', note: '무지의 부탁' }));
      return;
    }
    if (f.done) { say(api, '무지: “고마워요! 색이 이렇게 반가울 줄이야.”'); return; }
    const n = ORDER.filter((id) => pieceColor(api.flags, id)).length;
    if (!f.pc || !f.pc.leaf || !f.pc.tangerine || !f.pc.grape) { say(api, '무지: “물감은 빨강·노랑·파랑뿐이에요. 그래도 섞으면 꽤 많은 색이 나오지요.”'); return; }
    if (!f.pc.banana) { say(api, '무지: “매끈한 바나나 조각은 물감 말고 빛으로 물들여요. 노란 손전등은 없지만… 빛끼리 섞으면 어떨까요?”'); return; }
    if (!f.doorOpen) { say(api, '무지: “서쪽 문 수정은 하트의 진짜 색 빛에만 열려요. 그 하트는… 제가 장난으로 잔상을 보고 그렸거든요.”'); return; }
    if (!f.night) { say(api, '무지: “문이 열렸네요! 문턱에 밤하늘 조각이 있을 거예요.”'); return; }
    if (n === 7) { say(api, '무지: “문자판은 무지개를 동그랗게 만 거예요. 꼭대기 칸부터 시곗바늘 도는 쪽으로요.”'); return; }
    say(api, '무지: “조각이 다 물들면 문자판에 끼워 주세요.”');
  }

  Engine.registerRoom({
    id: 'glassworks',
    chapter: '19장',
    title: '색유리 공방',
    assets: 'assets/rooms/glassworks/',
    sky: ['assets/rooms/glassworks/bg/north.webp', 'assets/rooms/glassworks/bg/north-color.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'north',
    hintWait: 45,
    isLit: () => true,
    ambient: (s) => (F(s).done ? 'party' : 'workshop'),
    guide: { name: '카멜레온 무지', img: 'assets/rooms/glassworks/props/muji_sad.webp' },
    intro: '진자가 데려다준 곳은 유리 공방이야. 그런데… 모든 게 연필로 그린 것처럼 회색이야.',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i);
      if (f.taken && !f.done && !has('glass')) fix.give('glass');
      if (f.done && !has('dial')) fix.give('dial');
    },

    items: {
      glass: { name: '회색 유리 조각', img: 'items/glass.webp', desc: '색이 빠진 문자판 조각들. 사과·귤·바나나·나뭇잎·바다·포도 그림이 새겨져 있어.' },
      dial: { name: '색유리 문자판', img: 'items/dial.webp', desc: '일곱 빛깔로 빛나는 시계탑 문자판.' },
    },
    combos: [],

    views: {
      /* ───── 북쪽: 큰 창, 문자판 틀, 프리즘 ───── */
      north: {
        name: '문자판 창',
        bg: (s) => (F(s).done ? 'bg/north-color.webp' : 'bg/north.webp'),
        objects: [
          { id: 'rainbow', img: 'props/rainbow.webp', x: 545, y: 560, w: 300, h: 155, cls: 'glow', show: (s) => F(s).prism === 2 && !F(s).done },
          { id: 'dial', x: 0, y: 0, w: 0, h: 0, img: '', hit: [600, 40, 560, 480], label: '문자판 틀', click: (api) => api.zoom('dial') },
          {
            id: 'prism', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1010, 400, 120, 130], label: '프리즘',
            click: (api) => {
              const f = api.flags;
              if (f.done) { say(api, '프리즘이 일곱 빛깔로 반짝여.'); return; }
              f.prism = ((f.prism || 0) + 1) % 4; api.sfx('tap'); api.save();
              if (f.prism === 2) { api.sfx('shine'); say(api, '프리즘을 돌리자 창 햇빛이 갈라져 작업대 종이에 무지개가 떴어! 위에서부터 빨강·주황·노랑·초록·파랑·남색·보라.', 6000); api.note('프리즘 무지개', '햇빛이 프리즘을 지나면 빨강·주황·노랑·초록·파랑·남색·보라 차례로 갈라진다.'); }
              else say(api, f.prism === 1 ? '프리즘을 살짝 돌렸어. 빛이 천장으로 튀었어.' : f.prism === 3 ? '빛이 창틀에 부딪혀 흩어졌어.' : '처음 자리로 돌아왔어. 빛이 그냥 지나가.');
            },
          },
          { id: 'template', x: 0, y: 0, w: 0, h: 0, img: '', hit: [530, 590, 320, 80], label: '작업대 종이', look: (s) => (F(s).prism === 2 ? '조각 본뜨기 종이에 무지개가 내려앉았어. 빨주노초파남보.' : '부채꼴 조각 본을 뜬 종이야.') },
          { id: 'candle', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1240, 470, 90, 170], label: '촛대', look: '촛불까지 회색이야. 불꽃이 차가워 보여.' },
          { id: 'shelfL', x: 0, y: 0, w: 0, h: 0, img: '', hit: [90, 110, 310, 370], label: '유리병 선반', look: '빈 유리병과 판유리. 모두 잿빛이야.' },
          { id: 'shelfR', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1207, 90, 255, 370], label: '조각 상자', look: '조각 상자 칸마다 회색 유리 부스러기뿐이야.' },
          { id: 'mujiS', img: 'props/muji_sad.webp', x: 250, y: 500, w: 178, h: 380, show: (s) => !s.flags.done && ORDER.filter((id) => pieceColor(s.flags, id)).length < 3, hit: [255, 510, 170, 365], label: '카멜레온 무지', click: mujiTalk, wrong: '무지: “그건 여기 말고 다른 데 써 봐요.”' },
          { id: 'mujiO', img: 'props/muji_wow.webp', x: 240, y: 500, w: 232, h: 380, show: (s) => !s.flags.done && ORDER.filter((id) => pieceColor(s.flags, id)).length >= 3, hit: [250, 510, 210, 365], label: '카멜레온 무지', click: mujiTalk, wrong: '무지: “그건 여기 말고 다른 데 써 봐요.”' },
          { id: 'mujiH', img: 'props/muji_happy.webp', x: 210, y: 500, w: 301, h: 380, show: (s) => !!s.flags.done, hit: [240, 510, 250, 365], label: '카멜레온 무지', click: mujiTalk },
        ],
      },

      /* ───── 동쪽: 물감 선반, 팔레트, 화로 ───── */
      east: {
        name: '물감 선반',
        bg: 'bg/east.webp',
        objects: [
          { id: 'palette', x: 0, y: 0, w: 0, h: 0, img: '', hit: [600, 480, 220, 100], label: '팔레트', click: (api) => api.zoom('palette') },
          { id: 'pots', x: 0, y: 0, w: 0, h: 0, img: '', hit: [720, 290, 240, 90], label: '물감 단지 셋', click: (api) => api.zoom('palette') },
          { id: 'furnace', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1110, 280, 350, 540], label: '유리 화로', look: '화로 불꽃마저 회색이야. 그래도 따뜻하긴 해.' },
          { id: 'jars', x: 0, y: 0, w: 0, h: 0, img: '', hit: [240, 90, 720, 200], label: '빈 물감 병', look: '물감 병이 모두 텅 비었어. 남은 건 빨강·노랑·파랑 단지 셋뿐.' },
          { id: 'brushes', x: 0, y: 0, w: 0, h: 0, img: '', hit: [290, 400, 140, 180], label: '붓 통', look: '붓이 가득 꽂혀 있어.' },
        ],
      },

      /* ───── 남쪽: 흰 벽, 손전등 셋, 빨간 새 포스터 ───── */
      south: {
        name: '흰 벽',
        bg: 'bg/south.webp',
        objects: [
          { id: 'screen', x: 0, y: 0, w: 0, h: 0, img: '', hit: [393, 100, 827, 407], label: '흰 벽', click: (api) => api.zoom('screen') },
          { id: 'flashes', x: 0, y: 0, w: 0, h: 0, img: '', hit: [510, 800, 580, 85], label: '손전등 셋', click: (api) => api.zoom('screen') },
          { id: 'poster', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1353, 180, 115, 207], label: '빨간 새 포스터', click: (api) => api.zoom('poster') },
          { id: 'shelfS', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1280, 500, 190, 360], label: '작은 선반', look: '상자와 물감 병. 회색이야.' },
          { id: 'shelfW', x: 0, y: 0, w: 0, h: 0, img: '', hit: [47, 150, 286, 370], label: '판유리 선반', look: '판유리가 잔뜩. 모두 색이 빠졌어.' },
        ],
      },

      /* ───── 서쪽: 수정 문, 청록 하트, 거울 레일 ───── */
      west: {
        name: '수정 문',
        bg: (s) => (F(s).doorOpen ? 'bg/west-open.webp' : 'bg/west.webp'),
        objects: [
          {
            id: 'door', x: 0, y: 0, w: 0, h: 0, img: '', hit: [620, 110, 360, 480], label: '수정 문',
            click: (api) => {
              const f = api.flags;
              if (!f.doorOpen) { api.sfx('locked'); say(api, '손잡이가 없어. 가운데 수정에 빛을 보내야 열린대. 문 앞 레일의 거울로 빛을 꺾을 수 있을 것 같아.'); return; }
              if (!f.night) { f.night = true; api.sfx('pick'); api.save(); say(api, '문턱에서 짙은 남색 유리 조각을 주웠어. 밤하늘 그림이 새겨져 있어!', 4400); return; }
              if (!f.done) { say(api, '문 너머 노을길이 보여. 하지만 문자판을 완성해서 가져가야 해.'); return; }
              api.sfx('door'); api.win();
            },
          },
          { id: 'heart', x: 0, y: 0, w: 0, h: 0, img: '', hit: [755, 490, 85, 70], label: '청록 하트', show: (s) => !F(s).doorOpen, look: '하트 아래 작은 글씨: “이 하트는 오래 바라본 뒤 흰 문에 남은 잔상을 그대로 그렸어요. 수정은 하트의 진짜 색 빛에만 열려요.”' },
          { id: 'crystal', x: 0, y: 0, w: 0, h: 0, img: '', hit: [707, 167, 180, 173], label: '문 수정', show: (s) => !F(s).doorOpen, look: '투명한 수정. 빛을 기다리는 것 같아.' },
          { id: 'rail', x: 0, y: 0, w: 0, h: 0, img: '', hit: [400, 600, 800, 200], label: '거울 레일', click: (api) => api.zoom('rail') },
          { id: 'shelfWL', x: 0, y: 0, w: 0, h: 0, img: '', hit: [173, 140, 334, 340], label: '선반', look: '병과 판유리. 모두 회색.' },
        ],
      },
    },

    zooms: {
      dial: { bg: 'zoom/dial.webp', note: ['문자판 틀', '일곱 칸짜리 동그란 틀. 조각을 골라 칸에 끼운다. 다시 누르면 뺄 수 있다.'], widget: dialWidget },
      palette: { bg: 'zoom/palette.webp', note: ['팔레트', '물감 단지는 빨강·노랑·파랑뿐. 칸에 덜어 섞을 수 있다.'], widget: paletteWidget },
      screen: { bg: 'zoom/screen.webp', note: ['흰 벽과 손전등', '손전등은 빨강·초록·파랑 셋. 흰 벽에 겹쳐 비출 수 있다.'], widget: screenWidget },
      poster: { bg: 'zoom/poster.webp', widget: posterWidget },
      rail: { bg: 'zoom/rail.webp', note: ['거울 빛길', '거울은 누를 때마다 45°씩 돈다. 빛은 들어온 각도 그대로 꺾인다.'], widget: railWidget },
    },

    hints(s) {
      const f = s.flags, pc = f.pc || {};
      if (f.done) return { key: 'go', steps: ['문자판이 완성됐어요!', '서쪽 문이 열려 있어요.', '서쪽 수정 문을 누르세요.'] };
      if (!f.taken) return { key: 'talk', steps: ['공방에 누가 있어요.', '북쪽 작업대 앞의 카멜레온이에요.', '북쪽 카멜레온 무지를 누르세요.'] };
      if (!(pc.apple && pc.tangerine && pc.leaf && pc.sea && pc.grape)) return { key: 'paint', steps: ['조각에 새겨진 그림의 색을 입혀요. 사과는 빨강, 귤은 주황, 나뭇잎은 초록, 바다는 파랑, 포도는 보라.', '물감은 빨강·노랑·파랑뿐이에요. 주황 = 빨강+노랑, 초록 = 노랑+파랑, 보라 = 빨강+파랑. 셋을 다 섞으면 갈색이 돼요.', '동쪽 팔레트에서 물감 단지 → 팔레트 칸으로 덜어 섞고, 조각을 골라 그 칸을 누르세요.'] };
      if (!pc.banana) return { key: 'light', steps: ['바나나 조각은 물감이 안 묻어요. 빛으로 물들여요.', '노란 손전등은 없어요. 빛은 섞을수록 밝아져요. 빨간 빛과 초록 빛이 겹치면 노란 빛이에요.', '남쪽 흰 벽에 바나나 조각을 대고 빨간·초록 손전등만 켠 뒤 "빛 쬐기"를 누르세요.'] };
      if (!f.doorOpen) return { key: 'rail', steps: ['서쪽 문 수정은 하트의 "진짜 색" 빛에만 열려요. 하트는 잔상으로 그렸대요.', '남쪽 빨간 새 포스터를 꾹 눌러 오래 본 뒤 떼어 보세요. 빨강의 잔상은 청록이에요. 그러니 청록 하트의 진짜 색은 빨강이에요.', '서쪽 거울 레일에서 빨간 손전등만 켜고, 1번·2번 거울을 "/" 모양, 3번 거울을 가로로 돌려 수정까지 보내세요.'] };
      if (!f.night) return { key: 'night', steps: ['문이 열렸어요.', '문턱에 조각이 있어요.', '서쪽 수정 문을 누르세요.'] };
      return { key: 'dial', steps: ['일곱 조각이 다 물들었어요. 북쪽 문자판에 끼워요.', '무지개 순서예요. 북쪽 프리즘을 돌려 보면 빨주노초파남보가 보여요. 꼭대기 칸부터 시곗바늘 도는 쪽으로.', '꼭대기부터 시계 방향으로: 사과, 귤, 바나나, 나뭇잎, 바다, 밤하늘, 포도.'] };
    },

    ending: {
      title: '돌아온 빛깔',
      text: ['마지막 조각이 끼워지자 창으로 들어온 햇빛이 일곱 빛깔로 쏟아졌어요. 잿빛 병과 붓과 화로에 하나둘 색이 번졌지요.', '무지의 꼬리가 스르르 풀리며 무지갯빛으로 물들었어요. 무지는 신이 나서 빙글빙글 돌았어요.', '“색이 돌아왔어요! 이제 시계탑으로 가요. 결말이 기다려요.”'],
      next: '4편 네 번째 부품, 색유리 문자판을 되찾았어요!',
      image: 'assets/rooms/glassworks/bg/north-color.webp',
    },
  });
})();
