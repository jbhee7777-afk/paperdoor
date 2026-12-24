/* 24장 「안개 여관」 (5편 4장) — 거짓말하는 손님은 없다. 하지만 잘못 안 손님은 있다.
 *  안경 찾기 → 단서 모으기(아무 순서) → 명단판(손님·방·짐·온 순서, 세 분이 맞아야 잉크가 마른다) → 맨 처음 온 손님 방 → 온 순서대로 종 울리기
 *  단서: 눌린 자국 · 압지와 거울 · 초인종 줄 · 천장 얼룩 · 소나기와 젖은 우산 · 시간 초 · 왼손 붓 · 한 시간 느린 식당 시계 · 옷걸이 · 리본 · 발굽 · 바이올린 소리
 *  정답이 하나뿐인지: tools/verify-part5.py */
(function () {
  const F = (s) => s.flags;
  const say = (api, t, ms, o) => api.say(t, ms || 0, o);
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const box = (c, cls) => { let b = c.querySelector('.' + cls); if (!b) { b = document.createElement('div'); b.className = cls + ' ts-layer'; c.appendChild(b); } b.innerHTML = ''; return b; };
  const hot = (parent, label, css, fn, cls) => { const b = document.createElement('button'); b.className = cls || 'ng-hot'; b.setAttribute('aria-label', label); b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(e); }; parent.appendChild(b); return b; };
  const add = (parent, cls, css, html) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; d.innerHTML = html || ''; parent.appendChild(d); return d; };
  const H = (id, hit, label, look, more) => Object.assign({ id, x: 0, y: 0, w: 0, h: 0, img: '', hit, label, look }, more || {});
  const uri = (w, h, body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${body}</svg>`);
  const redo = (api) => { api.save(); api.render(); };
  const im = (api, n) => `<img src="${api.game.src(n)}" alt="">`;
  // 끌기: el을 누른 채 움직이면 move(무대 x, 무대 y), 놓으면 end()
  // 끄는 동안 타이머가 방을 다시 그려도 잡은 물건을 놓치지 않게 위젯 그리기를 미룬다 (still)
  let grab = null, late = false;
  const still = (fn) => (c, api, game) => { if (grab && c.contains(grab)) { late = true; return; } grab = null; fn(c, api, game); };
  const drag = (api, el, move, end) => {
    let on = null;
    el.onpointerdown = (e) => { e.stopPropagation(); e.preventDefault(); on = api.game.toStage(e); grab = el; late = false; try { el.setPointerCapture(e.pointerId); } catch (_) { /* 포인터 없는 기기 */ } move(on, true); };
    el.onpointermove = (e) => { if (on) { e.stopPropagation(); move(api.game.toStage(e), false); } };
    el.onpointerup = el.onpointercancel = () => { if (on) { on = null; grab = null; const l = late; late = false; if (end) end(); if (l) api.render(); } };
    el.onclick = (e) => e.stopPropagation();
  };

  /* ── 손님·짐·정답 ── */
  const G = ['cat', 'goose', 'goat', 'toad', 'squirrel', 'fox'], GN = ['고양이', '거위', '염소', '두꺼비', '다람쥐', '여우'];
  const LG = ['paintbox', 'violin', 'cane', 'rod', 'umbrella', 'hatbox'], LN = ['화구통', '바이올린', '지팡이', '낚싯대', '우산', '모자상자'];
  const ANS = [[1, 0, 5], [5, 5, 2], [4, 1, 4], [2, 2, 3], [3, 4, 1], [6, 3, 6]]; // [방, 짐, 온 순서]
  const ORD = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'];

  /* ── 손으로 그린 숫자·작은 그림 ── */
  const DG = { 1: 'M9 10L14 5V27', 2: 'M6 10Q7 4 12 4Q18 4 18 10Q18 15 6 27H19', 3: 'M6 6Q18 2 18 10Q18 15 11 15Q19 15 19 21Q18 29 5 26', 4: 'M15 28V4L5 20H20', 5: 'M18 4H8L7 14Q19 11 19 20Q18 29 5 26', 6: 'M17 4Q6 9 6 20Q6 27 12 27Q19 27 19 20Q18 14 12 14Q8 14 6 18' };
  const plate = (n) => uri(60, 44, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#f3d486"/><stop offset="1" stop-color="#a8752a"/></linearGradient></defs><path d="M7 4H53Q53 9 57 9V35Q53 35 53 40H7Q7 35 3 35V9Q7 9 7 4Z" fill="url(#g)" stroke="#2a1608" stroke-width="2.4"/><path d="M10 8H50" stroke="#fff2c4" stroke-width="1.4" opacity=".7"/><circle cx="8.5" cy="22" r="1.8" fill="#4a2c0c"/><circle cx="51.5" cy="22" r="1.8" fill="#4a2c0c"/><path d="${DG[n]}" transform="translate(18 6.5)" fill="none" stroke="#2a1608" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
  const RIBBON = uri(60, 60, '<path d="M4 30Q20 18 34 27Q46 34 57 22L52 33L58 40Q44 46 32 39Q18 32 6 42Z" fill="#9c3440" stroke="#2f0d12" stroke-width="2"/><path d="M9 33Q22 24 34 32Q46 38 53 30" fill="none" stroke="#d9727a" stroke-width="1.8"/><path d="M4 30L6 42" stroke="#e8a0a0" stroke-width="1.5" stroke-dasharray="1.5 2"/>');
  const hoof = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * 1.35})" fill="#c69a5e" stroke="#2b1507" stroke-width="1.4"><path d="M-1 6Q-8 6 -7 -1Q-6 -8 -1 -10Z"/><path d="M1 6Q8 6 7 -1Q6 -8 1 -10Z"/></g>`;
  const HOOVES = uri(230, 420, [[58, 398, 1.25, -4], [92, 372, 1.2, 4], [66, 342, 1.12, 0], [98, 312, 1.05, 8], [80, 282, 1, 8], [112, 255, 0.92, 14], [100, 226, 0.84, 18], [130, 204, 0.76, 24]].map((a) => hoof(...a)).join(''));
  const REPAIR = uri(70, 90, '<path d="M4 6L64 3L67 84L6 87Z" fill="#f0dfb4" stroke="#3a220d" stroke-width="2"/><circle cx="35" cy="9" r="4.5" fill="#b03a32" stroke="#3a100c" stroke-width="1.4"/><path d="M14 24H56V50H14Z" fill="#c79a5a" stroke="#5a3818" stroke-width="1.5"/><path d="M24 33Q30 26 40 30Q50 32 44 40Q34 47 26 42Q20 38 24 33Z" fill="#7a4a1d"/><path d="M34 46Q31 53 34 55Q38 54 35 46Z" fill="#6aa3c4"/><path d="M14 60H54M14 67H50M14 74H40" stroke="#5a3818" stroke-width="2"/>');
  const hands = (h, m, r) => { const a = ((h % 12) + m / 60) * 30, b = m * 6; let t = ''; for (let i = 0; i < 12; i++) t += `<path d="M0 ${-r * 0.93}V${-r * (i % 3 ? 0.82 : 0.72)}" transform="rotate(${i * 30})" stroke="#3a220d" stroke-width="${r * (i % 3 ? 0.03 : 0.06)}" stroke-linecap="round"/>`; const hand = (g, l, w) => `<path d="M${-w} ${r * 0.12}L0 ${-l}L${w} ${r * 0.12}Z" transform="rotate(${g})" fill="#1f1208" stroke="#6b4316" stroke-width="${r * 0.012}"/>`; return t + hand(a, r * 0.5, r * 0.08) + hand(b, r * 0.8, r * 0.05) + `<circle r="${r * 0.07}" fill="#c08a2c" stroke="#1f1208" stroke-width="${r * 0.025}"/>`; };
  const face = (h, m) => uri(100, 100, `<g transform="translate(50 50)">${hands(h, m, 50)}</g>`);
  const clockWidget = (h, m, r) => (c) => { const b = box(c, 'fi-clock'); let n = ''; for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; n += `<text x="${Math.sin(a) * r * 0.6}" y="${-Math.cos(a) * r * 0.6 + r * 0.07}">${i}</text>`; } add(b, 'ts-svg', `left:${800 - r}px;top:${452 - r}px;width:${2 * r}px;height:${2 * r}px;`, `<svg viewBox="${-r} ${-r} ${2 * r} ${2 * r}" width="100%" height="100%"><g class="fi-nums" style="font-size:${r * 0.2}px">${n}</g>${hands(h, m, r)}</svg>`); };

  /* ── 1 눌린 자국: 빈 장을 연필로 문지른다 ── */
  const RX = 330, RY = 62, RW = 900, RH = 720, ROW = RH / 6;
  function pressed(g) { // 눌린 곳은 종이가 움푹해서 연필이 닿지 않는다
    g.save(); g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#000';
    // 다른 줄: 살살 쓴 글씨라 끊긴 선만 남았다
    g.lineWidth = 3; [0, 1, 3, 4, 5].forEach((r, k) => { let x = 250 + k * 27; const y = r * ROW + 66; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x, y + ((i * 7 + k * 5) % 14) - 7); g.quadraticCurveTo(x + 14, y - 22 + ((i * 11 + k * 3) % 30), x + 26, y + ((i * 5 + k * 9) % 18) - 6); g.stroke(); x += 62 + ((i * 13 + k * 17) % 40); } });
    // 셋째 줄: 발가락 끝이 동그란 넓적한 발도장 둘
    [[360, -8], [500, 9]].forEach(([x, rot]) => {
      g.save(); g.translate(x, 2 * ROW + 74); g.rotate((rot * Math.PI) / 180);
      g.beginPath(); g.ellipse(0, 18, 25, 19, 0, 0, 7); g.fill();
      [[-46, -4], [-19, -42], [19, -42], [46, -4]].forEach(([a, b]) => { g.lineWidth = 9; g.beginPath(); g.moveTo(a * 0.3, 12); g.quadraticCurveTo(a * 0.75, b * 0.35, a, b); g.stroke(); g.beginPath(); g.arc(a, b, 10.5, 0, 7); g.fill(); });
      g.restore();
    });
    g.restore();
  }
  function pageWidget(c, api) {
    if (c.querySelector('.fi-page')) return;
    const b = box(c, 'fi-page'), f = api.flags;
    ORD.forEach((n, i) => add(b, 'fi-row', `left:120px;top:${RY + i * ROW}px;width:${RX + RW - 120}px;height:${ROW}px;`, `<b>${n} 손님</b>`));
    const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; cv.className = 'fi-rub'; cv.setAttribute('aria-label', '빈 장'); cv.style.cssText = `left:${RX}px;top:${RY}px;width:${RW}px;height:${RH}px;`; b.appendChild(cv);
    const pen = add(b, 'fi-pencil', 'left:1235px;top:560px;', im(api, 'items/pencil.webp'));
    const g = cv.getContext('2d'); if (!g) return;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rub = (x, y) => { for (let i = 0; i < 26; i++) { const a = (rnd() - 0.5) * 92, d = (rnd() - 0.5) * 78, l = 22 + rnd() * 34; g.strokeStyle = `rgba(58,56,66,${0.1 + rnd() * 0.16})`; g.lineWidth = 2 + rnd() * 3.4; g.beginPath(); g.moveTo(x + a - l * 0.5, y + d + l * 0.42); g.lineTo(x + a + l * 0.5, y + d - l * 0.42); g.stroke(); } };
    const seen = new Set();
    const mark = (x, y) => { const cx = Math.floor(x / 60), cy = Math.floor(y / 60); seen.add(cx + ',' + cy); };
    if (f.rubbed) { for (let y = 20; y < RH; y += 52) for (let x = 20; x < RW; x += 60) rub(x, y); pressed(g); }
    let last = null, tick = 0;
    drag(api, cv, ([sx, sy], first) => {
      const x = sx - RX, y = sy - RY; pen.style.left = sx - 176 + 'px'; pen.style.top = sy - 148 + 'px'; pen.classList.add('on');
      if (first || !last) last = [x, y];
      const n = Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1]) / 26));
      for (let i = 1; i <= n; i++) { const px = last[0] + ((x - last[0]) * i) / n, py = last[1] + ((y - last[1]) * i) / n; rub(px, py); mark(px, py); }
      last = [x, y]; pressed(g); if (tick++ % 9 === 0) api.sfx('scrape');
      if (!f.rubbed && [5, 6, 7, 8].filter((k) => seen.has(k + ',4') || seen.has(k + ',5')).length >= 4) { f.rubbed = true; api.save(); api.sfx('shine'); say(api, '셋째 줄에 꾹 눌러 찍은 발도장이 하얗게 떠올랐어! 발가락이 넷이고, 끝이 동글동글해.', 7000, { note: '숙박부 셋째 줄' }); }
    }, () => { last = null; pen.classList.remove('on'); pen.style.left = '1235px'; pen.style.top = '560px'; });
  }

  /* ── 2 압지: 잉크를 눌러 말린 종이. 거울을 끌어다 댄다 ── */
  const PX = 330, PY = 130, PW = 940, PH = 500, GR = 170, GCX = 219, GCY = 209; // 거울 유리 반지름·중심(두 배 크기 그림 안)
  const BLOTS = [['버터 두 덩이', 70, 60, -5, 44], ['맨 끝 손님', 560, 110, 3, 54], ['6호 열쇠', 575, 225, 3, 54], ['양초 여섯 자루', 130, 215, 4, 42], ['창문 닦기', 640, 385, -4, 42], ['우표 세 장', 120, 370, -3, 46]];
  function blotWidget(c, api) {
    const b = box(c, 'fi-blot'), f = api.flags;
    const ink = BLOTS.map(([t, x, y, r, s]) => `<span style="right:${x}px;top:${y}px;font-size:${s}px;transform:rotate(${r}deg)">${t}</span>`).join('') + '<i style="left:80px;top:300px;width:46px;height:34px"></i><i style="left:470px;top:70px;width:26px;height:24px"></i><i style="left:830px;top:300px;width:58px;height:40px"></i>';
    const paper = (p, css) => add(p, 'fi-paper', css, `<div class="fi-ink">${ink}</div>`);
    paper(b, `left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;`);
    const m = add(b, 'fi-mirror', '', im(api, 'props/mirrorbig.webp')); m.setAttribute('aria-label', '손거울');
    const glass = add(m, 'fi-glass', `left:${GCX - GR}px;top:${GCY - GR}px;width:${2 * GR}px;height:${2 * GR}px;`), inner = paper(glass, `width:${PW}px;height:${PH}px;`);
    const put = (x, y) => { f.mx = x; f.my = y; m.style.left = x - GCX + 'px'; m.style.top = y - GCY + 'px'; inner.style.left = PX - x + GR + 'px'; inner.style.top = PY - y + GR + 'px'; inner.style.transformOrigin = `${x - PX}px ${y - PY}px`; inner.style.transform = 'scaleX(-1)'; };
    put(f.mx || 1240, f.my || 560);
    let off = [0, 0];
    drag(api, m, ([x, y], first) => { if (first) { off = [f.mx - x, f.my - y]; api.sfx('tap'); return; } put(Math.max(230, Math.min(1330, x + off[0])), Math.max(130, Math.min(650, y + off[1]))); }, () => {
      const x = f.mx - PX, y = f.my - PY; api.save();
      if (!f.blot && x > 560 && x < 830 && y > 90 && y < 300) { f.blot = true; api.sfx('shine'); say(api, '거울 속에서 글씨가 똑바로 섰어! “맨 끝 손님, 6호 열쇠.”', 6500, { note: '압지 글씨' }); }
    });
  }

  /* ── 3 초인종 줄: 종 여섯 → 방 여섯. 마지막에는 이 종을 온 순서대로 울린다 ── */
  const BX = [276, 488, 697, 907, 1120, 1330], PLX = [273, 486, 698, 909, 1119, 1329];
  const ROPE = [2, 6, 4, 1, 3, 5]; // 종 자리(왼쪽부터) → 방
  const MID = [[620, 380], [330, 860], [1010, 560], [560, 330], [900, 1240], [1180, 1010]];
  const ropeD = (i) => { const a = BX[i], z = PLX[ROPE[i] - 1], [m, n] = MID[i]; return `M${a} 368C${a} 420 ${m} 400 ${m} 455S${n} 520 ${n} 560S${z} 610 ${z} 652`; };
  function bellWidget(c, api) {
    const b = box(c, 'fi-bells'), f = api.flags;
    add(b, 'ts-svg', 'left:0;top:0;width:1600px;height:900px;', `<svg viewBox="0 0 1600 900" width="1600" height="900" fill="none" stroke-linecap="round">${[3, 0, 5, 2, 4, 1].map((i) => `<path d="${ropeD(i)}" stroke="#1d0f06" stroke-width="19"/><path d="${ropeD(i)}" stroke="#b98d4f" stroke-width="12"/><path d="${ropeD(i)}" stroke="#f0d49a" stroke-width="4" stroke-dasharray="7 9" opacity=".85"/>`).join('')}</svg>`);
    PLX.forEach((x, i) => add(b, 'fi-brass', `left:${x - 60}px;top:654px;width:120px;height:56px;`, `${i + 1}호`));
    add(b, 'fi-tag', 'left:930px;top:262px;width:92px;height:112px;', '<svg viewBox="0 0 92 112" width="92" height="112"><path d="M46 2V20" stroke="#8a2f2a" stroke-width="4"/><path d="M10 26L46 14L84 26V106H10Z" fill="#f6e8c2" stroke="#3a220d" stroke-width="3"/><circle cx="46" cy="25" r="4" fill="#3a220d"/><path d="M29 46H63L58 94H34Z" fill="#fffdf4" stroke="#4a5a68" stroke-width="3"/><path d="M31 58H61" stroke="#b9c8d2" stroke-width="3"/><path d="M38 41Q34 36 39 32M52 41Q48 36 53 32" fill="none" stroke="#9a8a70" stroke-width="2.6" stroke-linecap="round"/></svg>');
    const seq = f.seq || [];
    if (f.letter && !f.bells) add(b, 'ts-cap', 'left:560px;top:722px;width:480px;', `온 순서대로 깨우기 · 울린 종 ${seq.length} / 6`);
    BX.forEach((x, i) => {
      const h = hot(b, ORD[i] + ' 종', `left:${x - 80}px;top:155px;width:160px;height:205px;`, () => {
        api.sfx('clink'); if (window.Sfx && window.Sfx.tone) window.Sfx.tone([523, 587, 659, 784, 880, 1047][i], 0.9);
        if (h.animate) h.animate([{ transform: 'none' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 620 });
        if (!f.letter) { say(api, i === 3 ? '댕! 이 종에는 우유 잔을 그린 쪽지가 매달려 있어. 줄을 눈으로 따라가면 어느 방인지 알 수 있겠어.' : '댕~ 줄들이 한꺼번에 흔들려. 어느 방 줄인지는 눈으로 따라가 봐야겠어.', 5500, i === 3 ? { note: '우유 쪽지가 달린 종' } : {}); return; }
        if (f.bells) { say(api, '손님들이 벌써 모두 일어났어.'); return; }
        const n = left(f.bellJam); if (n > 0) { say(api, `종들이 아직 웅웅 울려. ${n}초만 기다리자.`); return; }
        const q = (f.seq || []).concat(ROPE[i]);
        if (q.length < 6) { f.seq = q; redo(api); return; }
        f.seq = [];
        if (q.every((r, k) => ANS.find((a) => a[2] === k + 1)[0] === r)) {
          f.bells = true; api.save(); api.lock(1500); api.after(1300, () => { api.go('west'); api.sfx('rooster'); api.flash('#ffe7a8', 900); say(api, '온 순서대로 문이 열리고, 발소리가 차례차례 내려왔어. 그러자 안개가 걷히고 아침이 왔어!', 7000); });
        } else { f.bellJam = Date.now() + 15000; api.sfx('nope'); say(api, '위층 아래층에서 “아직 내 차례가 아닌데…” 하는 소리가 나. 종들이 웅웅 울려서 15초쯤 기다려야겠어.', 6500); }
        redo(api);
      });
    });
  }

  /* ── 6 시간 초: 한 시간에 한 칸씩 탄다 ── */
  const HOLD = [359, 540, 715, 888, 1060, 1235], CTOP = 316, SEG = 42;
  function candleWidget(c, api) {
    const b = box(c, 'fi-candles'), f = api.flags, at = f.cand || [1, 4]; // [여우 초, 고양이 초] 자리
    HOLD.forEach((x, i) => { if (!at.includes(i)) hot(b, '빈 촛대', `left:${x - 60}px;top:${CTOP - 20}px;width:120px;height:240px;`, () => say(api, '빈 촛대야. 포근이 새 초를 꽂으려고 비워 뒀대.')); });
    [['fox', 5, '여우 초'], ['cat', 4, '고양이 초']].forEach(([who, seg, label], k) => {
      const h = 70 + seg * SEG, x = HOLD[at[k]];
      const e = add(b, 'fi-candle', `left:${x - 55}px;top:${CTOP - h}px;width:110px;height:${h + 78}px;`, `<div class="fi-wax" style="height:${h}px;background-image:url(${api.game.src('props/candle.webp')})"></div>` + Array.from({ length: seg }, (_, i) => `<u style="top:${h - 6 - i * SEG}px"></u>`).join('') + `<div class="fi-name" style="top:${h + 2}px">${im(api, 'props' + '/f_' + who + '.webp')}</div>`);
      e.setAttribute('aria-label', label); let off = 0, cx = x, moved = false;
      drag(api, e, ([sx], first) => { if (first) { off = cx - sx; e.style.zIndex = 5; return; } moved = true; cx = Math.max(300, Math.min(1300, sx + off)); e.style.left = cx - 55 + 'px'; }, () => {
        if (!moved) { api.sfx('tap'); say(api, `${label === '여우 초' ? '여우' : '고양이'} 손님이 왔을 때 켠 초야. 한 시간에 한 칸씩 타는 초라서 옆에 금이 그어져 있어. 촛대째 옮겨서 견줘 볼 수도 있겠어.`, 6500, { note: '한 시간에 한 칸 타는 초' }); return; }
        const free = HOLD.map((v, i) => i).filter((i) => i !== at[1 - k]).sort((p, q) => Math.abs(HOLD[p] - cx) - Math.abs(HOLD[q] - cx))[0];
        const n = at.slice(); n[k] = free; f.cand = n; api.sfx('clink');
        if (Math.abs(n[0] - n[1]) === 1 && !f.candle) { f.candle = true; say(api, '나란히 놓으니 딱 한 칸 차이야. 여우 초가 한 칸 더 길게 남았어.', 6500, { note: '여우 초와 고양이 초' }); }
        redo(api);
      });
    });
  }

  /* ── 9 명단판 ── */
  const CX = [294, 553, 801, 1048, 1303], RYS = [140, 238, 337, 437, 535, 635, 735];
  const blank = () => [0, 1, 2, 3, 4, 5].map(() => [null, null, null]);
  const cellTxt = (api, col, v) => (v == null ? '' : col === 0 ? `<b>${v}호</b>` : col === 1 ? im(api, 'props/' + LG[v] + '.webp') : `<b>${ORD[v - 1]}</b>`);
  function boardWidget(c, api) {
    const b = box(c, 'fi-board'), f = api.flags, t = f.tb || (f.tb = blank()), lk = f.lk || (f.lk = [0, 0, 0, 0, 0, 0]), pick = f.pick;
    ['손님', '방', '짐', '온 순서'].forEach((n, i) => add(b, 'fi-head', `left:${CX[i]}px;top:99px;width:${CX[i + 1] - CX[i]}px;`, n));
    G.forEach((g, r) => {
      const y = RYS[r] + 4, h = RYS[r + 1] - RYS[r] - 8;
      add(b, 'fi-guest' + (lk[r] ? ' done' : ''), `left:${CX[0] + 4}px;top:${y}px;width:${CX[1] - CX[0] - 10}px;height:${h}px;`, `${im(api, 'props' + '/f_' + g + '.webp')}<b>${GN[r]}</b>`);
      [0, 1, 2].forEach((col) => {
        const v = t[r][col], x = CX[col + 1] + 5, w = CX[col + 2] - CX[col + 1] - 10, on = pick && pick[0] === r && pick[1] === col;
        const el = hot(b, `${GN[r]} ${['방', '짐', '온 순서'][col]}`, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`, () => { if (lk[r]) { say(api, '잉크가 말라서 이 줄은 확실해.'); return; } f.pick = on ? null : [r, col]; api.sfx('tap'); redo(api); }, 'fi-cell' + (lk[r] ? ' ink' : v != null ? ' lead' : '') + (on ? ' on' : ''));
        el.innerHTML = cellTxt(api, col, v);
      });
    });
    if (f.tabled) return;
    if (pick) {
      const [r, col] = pick, px = col === 2 ? CX[2] + 0 - 170 : CX[col + 2] + 10, py = Math.min(430, Math.max(60, RYS[r] - 60));
      const pn = add(b, 'ts-panel fi-pop', `left:${px}px;top:${py}px;width:408px;height:290px;`);
      (col === 1 ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]).forEach((v, i) => {
        const own = t.findIndex((q) => q[col] === v), held = own >= 0 && lk[own];
        const e = hot(pn, col === 0 ? `${v}호` : col === 1 ? LN[v] : ORD[v - 1], `left:${14 + (i % 3) * 128}px;top:${14 + Math.floor(i / 3) * 98}px;width:120px;height:90px;`, () => { if (held) return; t.forEach((q) => { if (q[col] === v) q[col] = null; }); t[r][col] = v; f.pick = null; api.sfx('pick'); redo(api); }, 'fi-opt' + (held ? ' held' : own >= 0 ? ' used' : ''));
        e.innerHTML = cellTxt(api, col, v);
      });
      hot(pn, '이 칸 지우기', 'left:14px;top:214px;width:376px;height:60px;', () => { t[r][col] = null; f.pick = null; api.sfx('scrape'); redo(api); }, 'fi-opt').textContent = '지우기';
    }
    const cnt = lk.filter(Boolean).length;
    hot(b, '잉크로 적기', 'left:46px;top:470px;width:226px;height:84px;', () => {
      const n = left(f.inkJam); if (n > 0) { say(api, `번진 잉크가 아직 축축해. ${n}초만 말리자.`); return; }
      const full = [0, 1, 2, 3, 4, 5].filter((r) => !lk[r] && t[r].every((v) => v != null));
      if (full.length < 3) { api.sfx('nope'); say(api, '세 분은 가로줄을 다 채워야 적을 수 있어.'); return; }
      const good = full.filter((r) => t[r].every((v, k) => v === ANS[r][k]));
      f.pick = null;
      if (good.length < 3) { f.inkJam = Date.now() + 15000; api.sfx('nope'); say(api, '잉크가 스르르 번졌어. 세 분이 한 칸도 안 틀리고 다 맞아야 마르나 봐. 단서를 다시 맞춰 보자.', 6500); redo(api); return; }
      good.slice(0, 3).forEach((r) => { lk[r] = 1; }); api.sfx('shine');
      if (cnt) { f.tabled = true; api.save(); api.burst('confetti', 800, 430, 40); say(api, '여섯 줄이 모두 말랐어! 손님들이 짐을 찾아 들고 저마다 방으로 돌아갔어. 포근에게 알려 주자.', 7000); } else say(api, `${good.slice(0, 3).map((r) => GN[r]).join(', ')}. 세 줄의 잉크가 또렷하게 말랐어! 이제 세 분 남았어.`, 6500);
      redo(api);
    }, 'plain-btn fi-write').textContent = '잉크로 적기';
    add(b, 'ts-cap', 'left:46px;top:570px;width:226px;font-size:22px;', `확실한 줄 ${cnt} / 6`);
  }

  /* ── 캐릭터 말 ── */
  const TALK = {
    cat: [['“밤에 목이 말라서 줄을 당겨 종을 울렸어. 따뜻한 우유를 부탁했지. 방 번호는… 안개 때문에 깜빡했네.”', '고양이의 말'], ['반갑다고 앞발을 흔들어. 왼쪽 앞발에만 물감이 잔뜩 묻었어.', '고양이의 앞발']],
    goose: [['“같은 층 바로 옆방에서 바이올린 소리가 났어요. 어찌나 고운지 솔솔 잠들었지요.”', '거위의 말'], ['발가락이 셋이고 사이에 넓은 막이 있어. 발도장을 찍으면 부채 모양이겠어.', '거위의 발']],
    goat: [['“식당에 막 들어서니 벽시계가 일곱 시를 치더군. 이 귀로 똑똑히 들었네.”', '염소의 말'], ['발굽이 두 갈래로 갈라져 있어.', '염소의 발굽']],
    toad: [['“현관 괘종시계가 일곱 시를 칠 때 문을 열고 들어왔지. 틀림없어.”', '두꺼비의 말'], ['발가락 끝이 구슬처럼 동글동글해. 몸이 묵직해서 발도장도 꾹 찍히겠어.', '두꺼비의 발']],
    squirrel: [['“제 방은 옷걸이가 낮아서 목도리를 걸기 편했어요. 몇 호였더라?”', '다람쥐의 말'], ['여섯 손님 가운데 키가 제일 작아.', '다람쥐의 키']],
    fox: [['“내가 왔을 때 식탁에 내 몫으로 새 초를 켜 주더군. 얼굴 그림까지 달아서 말이야.”', '여우의 말'], ['장화가 보송보송해. 비를 맞고 온 건 아닌가 봐.', '여우의 장화']],
  };
  const guest = (id, x, y, w, h) => ({ id, img: `props/${id}.webp`, x, y, w, h, cls: 'ts-fit gm-foot', show: (s) => !F(s).tabled, label: GN[G.indexOf(id)] + ' 손님', wrong: '“내 것이 아닌데요.”', click: (api) => { const f = api.flags, k = 'n_' + id, n = f[k] || 0, l = TALK[id][n % 2]; f[k] = n + 1; api.sfx('tap'); say(api, l[0], 6500, n % 2 ? { note: l[1] } : { who: id, note: l[1] }); } });
  function pogeun(api) {
    const f = api.flags; f.met = true; f.pn = (f.pn || 0) + 1; const L = (t, n) => say(api, t, 8000, Object.assign({ who: 'po' }, n ? { note: n } : {}));
    if (!f.glasses) { L(f.pn % 2 ? '“누구세요? 안경이 없어서 온통 뿌예요. 어젯밤 식당 난로 옆에서 담요를 개고 나니 안경이 없더라고요.”' : '“숙박부 어제 장이 바람에 날아갔어요. 누가 어느 방 손님인지 모르니 짐도 못 돌려드리고, 문도 못 열어요.”', '여관 주인 포근'); return; }
    if (f.bells) { L('“상쾌한 아침이에요! 현관문이 열렸으니 조심히 가세요.”'); return; }
    if (f.letter) { L('“떠나기 전에 손님을 깨워 드려야 해요. 우리 여관은 꼭 온 순서대로 방 종을 울린답니다. 그래야 아침이 와요.”', '아침 종의 규칙'); return; }
    if (f.tabled) { L('“이제 생각났어요! 그날 밤 어떤 아이가 맨 처음 온 손님께 봉투를 맡기고 갔어요. 그 손님 방문을 두드려 보세요.”', '아이가 맡긴 봉투'); return; }
    const T = [['“이 산 안개를 쐬면 기억이 흐려져요. 그래도 우리 손님들은 거짓말은 안 해요. 다만 잘못 안 분은 있을지도 몰라요.”', '여관의 규칙'], ['“손님은 다섯 시부터 한 시간에 딱 한 분씩 오셨어요. 현관 시계가 칠 때마다요. 그 시계는 제가 아침마다 맞춰요.”', '손님이 온 시각'], ['“종이 울리면 부탁하신 것을 그려서 그 종에 매달아 둬요. 줄이 엉켜서 어느 방인지는 저도 한참 봐야 하지만요.”', '종에 매단 쪽지'], ['“숙박부는 오신 순서대로 한 줄씩 써요. 이름 대신 발도장을 꾹 찍는 분도 계셨죠.”', '숙박부 쓰는 법']];
    const l = T[(f.tn || 0) % 4]; f.tn = (f.tn || 0) + 1; L(...l);
  }

  /* ── 방문 ── */
  const DOORS = [[1, 595, 497], [2, 965, 497], [3, 1334, 497], [4, 595, 145], [5, 965, 145], [6, 1334, 145]];
  const KNOCK = { 1: '“아직 그림 그리는 중이야. 봉투? 나는 다섯째로 왔는걸.”', 2: '“봉투 같은 건 못 받았는데. 나보다 먼저 온 손님이 둘이나 있었어.”', 4: '“내가 왔을 땐 벌써 세 분이 계셨네.”', 5: '“저는 둘째였어요. 제 앞에 한 분이 계셨지요.”', 6: '“난 맨 끝에 왔다니까.”' };
  const door = ([n, x, y]) => H('door' + n, [x - 72, y, 140, n < 4 ? 240 : 182], `${n}호 문`, null, {
    wrong: '문에 쓸 물건은 아니야.', click: (api) => {
      const f = api.flags; api.sfx('locked');
      if (!f.tabled) { say(api, `똑똑. ${n}호는 잠겨 있고 아무 소리도 안 나. 손님들은 모두 식당과 현관에 나와 있어.`); return; }
      if (n !== 3) { say(api, KNOCK[n], 5500); return; }
      if (f.letter) { say(api, '“그 봉투, 꼭 주인을 찾아 주세요!”'); return; }
      f.letter = true; api.give('envelope'); api.give('drawing'); api.save(); api.sfx('door'); say(api, '다람쥐가 문을 빼꼼 열었어. “주인을 찾으면 주려고 갖고 있었어요. 받는 사람은 봄, 보낸 사람은… 지워졌네요. 이 그림도요.”', 9000, { note: '다람쥐가 맡아 둔 봉투' });
    },
  });
  const LAMP = (id, x, y) => H(id, [x, y, 60, 140], '벽 등불', '따뜻한 등불이야. 안개 낀 밤에도 여관이 노랗게 보였어.');

  const lug = (n, hit, look, note) => ({ n, hit, look, note });
  const BAGS = [
    lug(0, [170, 150, 320, 285], '물감 통이 든 화구통이야. 붓마다 털이 왼쪽으로만 닳았어. 왼손으로 그리는 손님인가 봐.', '화구통의 붓'),
    lug(1, [545, 165, 430, 180], '바이올린 가방이야. 뚜껑에 송진 가루가 묻었어. 어젯밤에도 켰나 봐.', '바이올린'),
    lug(5, [1040, 150, 270, 245], '꽃무늬 모자상자야. 자주색 리본 끝이 뜯겨 나갔어.', '모자상자의 리본'),
    lug(3, [170, 480, 600, 200], '낚싯대야. 줄 끝에서 물이 똑, 똑 떨어져. 밤새 방에 세워 뒀으면 바닥에 물이 고였겠어.', '낚싯대의 물방울'),
    lug(4, [850, 365, 125, 370], '우산이야. 짐 가운데 이것만 비를 맞아 흠뻑 젖었어.', '젖은 우산'),
    lug(2, [1350, 175, 105, 480], '손잡이를 깎은 지팡이야. 닳은 데도 젖은 데도 없어서 이것만 봐서는 누구 건지 모르겠어.', '지팡이'),
  ];

  Engine.registerRoom({
    id: 'foginn', chapter: '24장', title: '안개 여관', assets: 'assets/rooms/foginn/',
    sky: ['assets/rooms/foginn/bg/north.webp', 'assets/rooms/foginn/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'], start: 'north', hintWait: 50, isLit: () => true, ambient: (s) => (F(s).bells ? 'garden' : 'night'),
    guide: { name: '포근', img: 'assets/rooms/foginn/props/po_sad.webp' },
    intro: '안개를 헤치고 들어오니 산속 작은 여관이야. 잠모자를 쓴 두더지 주인이 접수대 앞에서 허둥대고 있어.',

    repair(s, fix) {
      const f = s.flags; f.pick = null;
      if (f.gl && !f.glasses && !s.inv.includes('glasses')) fix.give('glasses');
      if (f.letter) ['envelope', 'drawing'].forEach((i) => { if (!s.inv.includes(i)) fix.give(i); });
      if (f.lk && f.lk.every(Boolean)) f.tabled = true;
    },

    items: {
      glasses: { name: '동그란 안경', img: 'items/glasses.webp', desc: '담요 속에 들어 있던 작은 안경. 코가 긴 누군가의 것 같아.' },
      envelope: { name: '낡은 봉투', img: 'items/envelope.webp', desc: '받는 사람은 “봄”. 보낸 사람 이름은 문질러 지워졌어. 아직 한 번도 안 뜯은 편지야.' },
      drawing: { name: '네 번째 그림', img: 'items/drawing.webp', desc: '밤 기차를 타고 손을 흔드는 아이 그림. 이사 가던 밤인가 봐. 네 귀퉁이 가운데 이름 자리만 지워졌어.' },
    },
    combos: [{ a: 'envelope', b: 'drawing', say: '같은 아이가 남긴 거야. 편지는 받는 사람이 뜯어야 해.' }],

    views: {
      north: {
        name: '접수대', bg: 'bg/north.webp',
        objects: [
          LAMP('lampA', 288, 120), LAMP('lampB', 1045, 120),
          H('stairsN', [0, 140, 100, 260], '층계', '객실로 올라가는 층계야. 객실은 동쪽에 있어.'),
          H('keys', [685, 135, 265, 185], '열쇠판', '열쇠 여섯 개가 모두 돌아와 걸려 있어. 이것만 봐서는 누가 어느 방 손님인지 모르겠어.'),
          H('shelf', [430, 120, 220, 215], '선반', '화분과 낡은 장부들이야.'),
          H('win', [1190, 130, 285, 285], '안개 낀 창', (s) => (F(s).bells ? '안개가 걷히고 있어.' : '창밖이 온통 안개야. 안개를 보고 있으니 머릿속까지 뿌예지는 것 같아.')),
          H('bellsN', [630, 335, 375, 110], '초인종 여섯 개', null, { zoom: 'bells', wrong: '종은 그냥 당기면 돼.' }),
          { id: 'fix', img: REPAIR, x: 1012, y: 325, w: 66, h: 86, label: '고칠 곳 쪽지', click: (api) => { api.sfx('tap'); api.zoom('ceiling'); } },
          H('bookN', [675, 450, 275, 80], '숙박부', null, { click: (api) => { const f = api.flags; if (f.tabled) { api.zoom('last'); return; } api.sfx('step'); api.zoom('page'); say(api, f.rubbed ? '연필로 문지른 숙박부야.' : '어제 장은 뜯겨 나가고 바로 밑의 빈 장이 펼쳐져 있어. 비스듬히 보니 종이가 울퉁불퉁해. 옆에 연필이 있네.', 6000); } }),
          H('pencil', [952, 480, 62, 50], '연필', '심이 무른 연필이야. 숙박부 곁에 놓여 있어.'),
          H('blotN', [535, 450, 125, 80], '압지', null, { zoom: 'blot' }),
          H('mirrorN', [1040, 455, 160, 80], '손거울', '접수대에 놓인 손거울이야. 잉크 닦는 압지 옆에 가져다 두면 쓸모가 있겠어.', { click: (api) => { api.sfx('step'); api.zoom('blot'); } }),
          H('lampD', [420, 330, 130, 185], '탁자 등', '노란 갓을 쓴 등이야.'),
          { id: 'board', img: 'props/board.webp', x: 640, y: 548, w: 350, h: 217, label: '손님 명단판', cls: 'fi-boardobj', wrong: '명단판에는 알아낸 것을 적어야 해.', click: (api) => { const f = api.flags; if (!f.glasses) { api.sfx('tap'); say(api, '텅 빈 손님 명단판이야. 안경이 없는 주인은 아무것도 못 적었대. 먼저 포근부터 도와주자.'); return; } api.sfx('step'); api.zoom('board'); if (!f.tb) say(api, '여섯 손님의 방, 짐, 온 순서를 채우자. 세 분이 다 맞으면 잉크가 마른대.', 6000); } },
          H('chest', [1335, 505, 138, 170], '짐 보관함', null, { click: (api) => { if (api.flags.tabled) { say(api, '텅 비었어. 짐이 모두 주인을 찾아갔어.'); return; } api.sfx('creak'); api.zoom('bags'); } }),
          { id: 'po', img: (s) => (F(s).glasses ? 'props/po_happy.webp' : F(s).met ? 'props/po_sad.webp' : 'props/po_wow.webp'), x: 90, y: 492, w: 310, h: 372, cls: 'ts-fit gm-foot', label: '포근', click: pogeun, wrong: '“이건 뭔지 잘 안 보여요…”', use: { glasses: (api) => { const f = api.flags; f.glasses = true; f.met = true; api.take('glasses'); api.save(); api.sfx('win'); api.burst('spark', 270, 560, 18); say(api, '“보여요! 고마워요. 명단판을 같이 채워 주세요. 손님 여섯 분의 방, 짐, 온 순서를 알아내면 돼요. 궁금한 건 저한테 물어보세요.”', 9000, { who: 'po', note: '포근의 부탁' }); } } },
        ],
      },
      east: {
        name: '객실', bg: 'bg/east.webp', navY: 760,
        objects: [
          H('stairs', [20, 330, 260, 460], '층계', null, { click: (api) => say(api, '두 갈래로 갈라진 진흙 자국이 층계를 올라갔어. 내려온 자국은 없어. 이 자국의 주인은 위층 방이야.', 6000, { note: '층계의 진흙 자국' }) }),
          { id: 'hoof', img: HOOVES, x: 62, y: 395, w: 220, h: 400 },
          H('winE', [115, 160, 140, 230], '층계 창', '안개 때문에 산이 흐릿해.'),
          H('potE', [285, 580, 105, 175], '꽃병', '하얀 꽃이 소복해.'),
          ...DOORS.map(door),
          ...DOORS.map(([n, x, y]) => ({ id: 'plate' + n, img: plate(n), x: x - 27, y: y + (n < 4 ? 58 : 38), w: 54, h: 40 })),
          { id: 'ribbon', img: RIBBON, x: 1008, y: 272, w: 46, h: 46, label: '문틈의 리본 조각', click: (api) => { api.sfx('tap'); say(api, '5호 문틈에 자주색 리본 조각이 끼어 있어. 짐을 들이다가 걸렸나 봐.', 5500, { note: '5호 문틈의 리본' }); } },
          H('hookLow', [1412, 612, 58, 62], '낮은 옷걸이', null, { click: (api) => { api.sfx('tap'); say(api, '3호 옷걸이만 아주 낮게 달려 있어. 키가 제일 작은 손님에게 맞춰 준 방이래.', 6000, { note: '3호의 낮은 옷걸이' }); } }),
          H('hooks', [680, 535, 55, 65], '옷걸이', '어른 키에 맞춘 보통 옷걸이야.'), H('hooks2', [1050, 535, 55, 65], '옷걸이', '어른 키에 맞춘 보통 옷걸이야.'),
          { id: 'sqDoor', img: 'props/squirrel.webp', x: 1215, y: 605, w: 100, h: 150, cls: 'ts-fit gm-foot', show: (s) => !!F(s).letter && !F(s).bells },
        ],
      },
      south: {
        name: '식당', bg: 'bg/south.webp',
        objects: [
          H('fire', [108, 340, 82, 200], '난로', '장작이 타닥타닥 타. 포근이 여기서 담요를 갰다고 했어.'),
          LAMP('lampS', 312, 125), H('shelfS', [430, 130, 370, 260], '선반', '접시와 단지가 가지런해.'),
          H('winS', [1230, 140, 240, 270], '창밖', '안개 속에 나무 끝만 보여.'),
          { id: 'faceD', img: face(4, 20), x: 887, y: 175, w: 94, h: 94, cls: 'fi-flat' },
          H('clockD', [860, 110, 150, 270], '식당 벽시계', null, { zoom: 'clockD' }),
          H('candles', [545, 445, 470, 95], '식탁의 촛대', null, { zoom: 'candles' }),
          H('palette', [1070, 415, 200, 110], '붓과 팔레트', '손님이 식탁에서도 그림을 그렸나 봐. 팔레트의 엄지 구멍에 오른손 엄지 자국이 있어. 그럼 붓은 반대쪽 손으로 들었겠지?'),
          { id: 'basket', img: '', x: 0, y: 0, w: 0, h: 0, hit: [1378, 490, 95, 150], label: '담요 바구니', click: (api) => { const f = api.flags; if (f.gl) { say(api, '갠 담요뿐이야. 폭신해.'); return; } f.gl = true; api.give('glasses'); api.sfx('pick'); say(api, '개어 놓은 담요를 들추니 동그란 안경이 쏙 나왔어!'); } },
          guest('cat', 105, 560, 170, 300), guest('goat', 640, 545, 150, 330), guest('goose', 1130, 585, 170, 285),
        ],
      },
      west: {
        name: '현관', bg: (s) => (F(s).bells ? 'bg/west_open.webp' : 'bg/west.webp'),
        objects: [
          H('winW', [175, 155, 260, 250], '창', (s) => (F(s).bells ? '산이 초록으로 환해!' : '창밖은 안개뿐이야.')),
          H('diary', [345, 500, 110, 55], '날씨 수첩', null, { click: (api) => { api.sfx('tap'); say(api, '상자 속에 날씨 수첩이 있어. “어제. 다섯 시에 소나기가 잠깐 쏟아짐. 여섯 시부터는 비 한 방울 없이 안개만.”', 7000, { note: '어제 날씨' }); } }),
          H('exit', [625, 130, 350, 570], '현관문', null, { wrong: '문은 아침이 되어야 열려.', click: (api) => { if (!api.flags.bells) { api.sfx('locked'); say(api, api.flags.letter ? '아직 안개가 짙어서 안 열려. 손님들을 깨워야 아침이 온다고 했어.' : '안개가 짙어서 문이 꿈쩍도 안 해. 여관 일이 정리되어야 나갈 수 있겠어.'); return; } api.win(); } }),
          H('stand', [1012, 505, 95, 185], '우산꽂이', null, { click: (api) => { api.sfx('tap'); say(api, '우산은 짐 보관함으로 옮겼나 봐. 통 바닥에 빗물이 고여 있는데, 우산 하나에서 떨어진 만큼이야.', 6000, { note: '우산꽂이의 빗물' }); } }),
          { id: 'faceH', img: face(5, 20), x: 1203, y: 217, w: 96, h: 96, cls: 'fi-flat' },
          H('clockH', [1150, 120, 200, 320], '현관 괘종시계', null, { zoom: 'clockH' }),
          guest('fox', 420, 535, 165, 330), guest('squirrel', 985, 690, 130, 185), guest('toad', 1160, 590, 215, 285),
        ],
      },
    },

    zooms: {
      page: { bg: 'zoom/page.webp', dimLit: 0, widget: still(pageWidget) },
      blot: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(blotWidget) },
      bells: { bg: 'zoom/bells.webp', dimLit: 0, widget: bellWidget },
      candles: { bg: 'zoom/candles.webp', dimLit: 0, widget: still(candleWidget) },
      board: { bg: 'zoom/board.webp', dimLit: 0, widget: boardWidget },
      clockH: { bg: 'zoom/clock_hall.webp', dimLit: 0, widget: clockWidget(5, 20, 186), note: ['현관 괘종시계', '지금 다섯 시 이십 분을 가리켜.'] },
      clockD: { bg: 'zoom/clock_dine.webp', dimLit: 0, widget: clockWidget(4, 20, 182), note: ['식당 벽시계', '지금 네 시 이십 분을 가리켜.'] },
      ceiling: { bg: 'zoom/ceiling.webp', dimLit: 0, note: ['고칠 곳 쪽지', '우산 손님 방 천장에서 물이 샌다. 바로 위에서 떨어진 물이다.'], widget: (c) => { add(box(c, 'fi-note'), 'ts-cap', 'left:330px;top:640px;width:940px;', '고칠 곳: <b>우산 손님 방</b> 천장. 물이 바로 위에서 똑똑 샘.<br>(방 번호 적는 걸 깜빡했네. 포근)'); } },
      bags: { bg: 'zoom/floor.webp', dimLit: 0, objects: BAGS.map(({ n, hit, look, note }) => ({ id: 'bag' + n, img: `props/${LG[n]}.webp`, x: hit[0], y: hit[1], w: hit[2], h: hit[3], cls: 'ts-fit fi-bag', label: LN[n], click: (api) => { api.sfx('tap'); say(api, look, 6500, { note }); } })) },
      last: { bg: 'zoom/book.webp', dimLit: 0, note: ['숙박부 맨 끝 장', '“어린이 손님” 칸에 봄과, 지워진 이름 하나.'], widget: (c, api) => { const b = box(c, 'fi-last'); add(b, 'fi-hand', 'left:395px;top:390px;width:370px;', '어린이 손님'); add(b, 'fi-hand', 'left:865px;top:385px;width:320px;', '봄'); add(b, 'fi-smear', 'left:900px;top:475px;width:250px;height:76px;'); hot(b, '지워진 이름', 'left:880px;top:460px;width:290px;height:110px;', () => { api.sfx('tap'); say(api, '봄 옆에 이름이 하나 더 있었는데 누가 문질러 지웠어. 이 여관에도 둘이 함께 왔었구나.', 6500); }); } },
    },

    hints(s) {
      const f = s.flags, has = (i) => s.inv.includes(i), lk = (f.lk || []).filter(Boolean).length;
      if (f.bells) return { key: 'out', steps: ['아침이 왔어요!', '서쪽 현관이에요.', '활짝 열린 현관문을 누르세요.'] };
      if (f.letter) return { key: 'bells', steps: ['손님을 온 순서대로 깨워야 아침이 와요.', '명단판에서 온 순서대로 방 번호를 읽고, 접수대의 초인종 줄을 따라가 그 방의 종을 찾으세요.', '방 순서는 3, 5, 2, 4, 1, 6호예요. 왼쪽부터 다섯째, 여섯째, 첫째, 셋째, 넷째, 둘째 종을 울리세요.'] };
      if (f.tabled) return { key: 'letter', steps: ['포근에게 명단이 다 찼다고 알려 주세요.', '아이가 맨 처음 온 손님에게 봉투를 맡겼대요. 명단판에서 첫째 손님의 방을 찾으세요.', '동쪽 아래층 3호 문을 두드리세요.'] };
      if (!f.glasses) return { key: 'gl' + (has('glasses') ? 1 : 0), steps: ['포근은 안경이 없어서 아무것도 못 해요.', '어젯밤 식당 난로 옆에서 담요를 개다가 잃어버렸대요. 갠 담요는 어디 있을까요?', '남쪽 식당 오른쪽의 담요 바구니에서 안경을 찾아 포근에게 주세요.'] };
      const N = (t) => s.notes.some((n) => n.t === t);
      if (!f.rubbed) return { key: 'rub', steps: ['숙박부의 빈 장은 정말 비어 있을까요?', '위 장에 꾹 눌러 쓰면 아래 장이 움푹 파여요. 연필로 살살 문지르면 파인 곳만 하얗게 남아요.', '접수대 숙박부를 열고 셋째 줄을 문지르세요. 발가락 끝이 동그란 발은 두꺼비예요.'] };
      if (!f.blot) return { key: 'blot', steps: ['잉크를 눌러 말린 압지에는 글씨가 거꾸로 찍혀요.', '거꾸로 된 글씨는 거울에 비추면 바로 보여요.', '접수대 압지를 열고 거울을 오른쪽 위 글씨에 끌어다 놓으세요. 맨 끝 손님은 6호예요.'] };
      if (!f.candle) return { key: 'candle', steps: ['식당의 초는 손님이 올 때마다 새로 켠 거예요.', '한 시간에 한 칸씩 타요. 손님도 한 시간에 한 분씩 왔고요.', '두 초를 나란히 놓으면 한 칸 차이예요. 여우는 고양이 바로 다음에 왔어요.'] };
      if (!(N('우유 쪽지가 달린 종') && N('고양이의 말'))) return { key: 'milk', steps: ['종에 매단 쪽지는 그 방 손님이 부탁한 물건이에요.', '밤에 우유를 부탁한 손님은 식당에 있어요.', '접수대 초인종 가운데 우유 쪽지가 달린 넷째 종의 줄을 따라가면 1호예요. 고양이 방이에요.'] };
      if (!(N('현관 괘종시계') && N('식당 벽시계') && N('염소의 말'))) return { key: 'clock', steps: ['두꺼비와 염소가 둘 다 일곱 시에 왔대요. 한 시간에 한 분씩 왔는데 이상하지요?', '두 손님이 본 시계는 서로 달라요. 식당과 현관의 시계를 견줘 보세요.', '식당 시계는 한 시간 느려요. 염소는 사실 여덟 시, 두꺼비 바로 다음에 왔어요.'] };
      if (!(N('어제 날씨') && N('젖은 우산') && N('고칠 곳 쪽지') && N('낚싯대의 물방울'))) return { key: 'water', steps: ['젖은 짐이 두 개예요. 짐 보관함, 날씨 수첩, 접수대의 고칠 곳 쪽지를 살펴보세요.', '소나기는 첫 손님이 온 다섯 시에만 내렸어요. 그리고 물은 똑바로 아래로 떨어져요.', '우산 주인이 첫째 손님이고, 낚싯대 방은 우산 방 바로 위예요.'] };
      return { key: 'tb' + lk, steps: lk ? ['세 분이 남았어요. 이미 마른 줄의 방, 짐, 순서는 빼고 생각하세요.', '같은 층 바로 옆방의 바이올린, 낚싯대에서 떨어진 물을 다시 떠올려 보세요.', '고양이 1호 화구통 다섯째, 거위 5호 모자상자 둘째, 염소 4호 바이올린 넷째, 두꺼비 2호 지팡이 셋째, 다람쥐 3호 우산 첫째, 여우 6호 낚싯대 여섯째예요.'] : ['가장 확실한 손님부터 채우세요. 고양이, 여우, 다람쥐가 쉬워요.', '고양이는 왼손 붓과 우유 종, 다람쥐는 낮은 옷걸이와 젖은 우산, 여우는 맨 끝 손님과 낚싯대예요.', '고양이 1호 화구통 다섯째, 다람쥐 3호 우산 첫째, 여우 6호 낚싯대 여섯째를 채우고 잉크로 적으세요.'] };
    },

    ending: {
      title: '안개가 걷힌 아침',
      text: ['손님들이 온 순서대로 짐을 들고 인사했어요. 포근은 안경을 닦으며 말했지요. “기억은 흐려져도, 자국은 남는답니다.”', '다람쥐가 맡아 둔 봉투에는 받는 사람 “봄”만 적혀 있어요. 보낸 사람 자리는 지워졌어요.', '되찾은 그림 네 장이 가방 속에서 서로 끌리듯 바스락거려요. 숲길 끝에 하얀 화랑이 보여요.'],
      next: '5편 · 25장 「여름의 화랑」으로 이어져요',
      image: 'assets/rooms/foginn/bg/west_open.webp',
    },
  });
})();
