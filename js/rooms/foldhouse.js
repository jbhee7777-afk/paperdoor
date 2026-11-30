/* 15장 「접히는 집」 (3편 마지막 · 어른 난이도) — 되찾을 것: 접힘
 * 종이로 접은 집이 자꾸 펼쳐지려 한다. 종이학 접이와 함께 '접어서 잇는' 세 가지를 풀어 앞면 세계로 돌아간다.
 *  1 접어 맞추기 포스터(MAD fold-in): 긴 포스터의 접는 선 다섯 개 중 ¼·¾ 두 선으로 접어 가운데 ½을 숨기면
 *    양 끝 가장자리가 붙어 끊긴 점선 '새 ─ 별'이 이어진다. 가운데 크게 그려진 '찻주전자 ─ 배'는 미끼
 *  2 지도 접기 지름길: 지도 위 표식 여섯. 접는 선 여섯 개 중 새를 별 위에 정확히 포개는 선 = 두 점의 수직이등분선
 *    (접기 = 대칭). 미끼: 찻주전자↔배를 포개는 선, 가운데를 지나는 세로선, 두 점을 지나는 선… 틀리면 지도가 구겨져 15초
 *  3 앞뒤 종이: 앞면엔 열쇠 왼쪽 절반, 뒷면(뒤집어 본 모습)엔 오른쪽 절반이 좌우 뒤집혀 있다. 등잔이 꺼져 비춰 볼 수 없다.
 *    앞에서 비추면 뒷면 그림은 다시 뒤집혀 보이므로 → 온전한 열쇠. 서쪽 문 그림 판 여섯 중 고르기 (틀리면 15초 잠김)
 *  4 문이 열리면 모리·달래·휘·너울이 무대에 모이고, 서쪽 문으로 앞면 세계(할머니 부엌)로
 */
(function () {
  const F = (s) => s.flags;
  const JAM_MS = 15000;
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);

  /* ── 포스터 (zoom/poster: 양피지 70~1532, 252~662) ── */
  const PX = 70, PY = 252, PW = 1462, PH = 410;
  const FOLDS = [1 / 8, 1 / 4, 1 / 2, 3 / 4, 7 / 8];
  const QA = PW / 4, QB = (PW * 3) / 4; // 365.5, 1096.5
  function posterArt(game) {
    // 포스터 위 그림 한 장 (양피지 기준 좌표)
    const art = document.createElement('div'); art.className = 'poster-art';
    art.style.cssText = `width:${PW}px;height:${PH}px`;
    const mark = (n, x, y, s) => { const im = document.createElement('img'); im.alt = ''; im.src = game.src(`props/mark_${n}.webp`); im.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px`; art.appendChild(im); };
    mark('bird', 165, 140, 170);
    mark('star', QB + 205, 130, 160);
    mark('teapot', 520, 150, 170);
    mark('boat', 940, 150, 170);
    mark('moon', 735, 300, 110);
    const svg = `<svg viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}" aria-hidden="true">
      <path d="M215 205 Q 290 250 ${QA} 300" fill="none" stroke="#4a3020" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>
      <path d="M${QB} 300 Q ${QB + 80} 250 ${QB + 160} 190" fill="none" stroke="#4a3020" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>
      <path d="M610 165 L 850 165" fill="none" stroke="#4a3020" stroke-width="9" stroke-dasharray="4 18" stroke-linecap="round"/>
    </svg>`;
    art.insertAdjacentHTML('afterbegin', svg);
    return art;
  }
  function posterWidget(container, api, game) {
    const f = api.flags;
    let box = container.querySelector('.poster-w');
    if (!box) { box = document.createElement('div'); box.className = 'poster-w'; container.appendChild(box); }
    box.innerHTML = '';
    f.picks = f.picks || [];
    const guide = document.createElement('div'); guide.className = 'fold-guide';
    guide.textContent = f.folded ? (f.foldin ? '끊겼던 점선이 하나로 이어졌어요' : '접어서 숨긴 부분은 뒤로 넘어갔어요') : `접을 점선 두 개를 고르세요 (${f.picks.length}/2)`;
    box.appendChild(guide);
    if (f.folded) {
      const [a, b] = f.folded.map((k) => FOLDS[k] * PW);
      const wL = a, wR = PW - b, total = wL + wR;
      const view = document.createElement('div'); view.className = 'poster-folded';
      view.style.cssText = `left:${800 - total / 2}px;top:${PY}px;width:${total}px;height:${PH}px`;
      const part = (x0, w, at) => { const d = document.createElement('div'); d.className = 'poster-part'; d.style.cssText = `left:${at}px;width:${w}px;height:${PH}px;background:url(${game.src('zoom/poster.webp')}) ${-(PX + x0)}px ${-PY}px / 1600px 900px`; const art = posterArt(game); art.style.left = -x0 + 'px'; d.appendChild(art); view.appendChild(d); };
      part(0, wL, 0); part(b, wR, wL);
      const crease = document.createElement('i'); crease.className = 'poster-crease'; crease.style.left = wL - 2 + 'px'; view.appendChild(crease);
      box.appendChild(view);
      const un = document.createElement('button'); un.className = 'plain-btn poster-btn'; un.textContent = '다시 펴기'; un.setAttribute('aria-label', '다시 펴기');
      un.style.cssText = 'left:690px;top:676px;width:220px;height:62px';
      un.onclick = (e) => { e.stopPropagation(); f.folded = null; f.picks = []; api.sfx('tap'); game.save(); posterWidget(container, api, game); };
      box.appendChild(un);
      return;
    }
    const art = posterArt(game); art.style.left = PX + 'px'; art.style.top = PY + 'px'; box.appendChild(art);
    FOLDS.forEach((fr, k) => {
      const x = PX + fr * PW;
      const b = document.createElement('button'); b.className = 'poster-line' + (f.picks.includes(k) ? ' on' : '');
      b.style.cssText = `left:${x - 22}px;top:${PY - 40}px;width:44px;height:${PH + 80}px`;
      b.setAttribute('aria-label', `접는 선 ${k + 1}`);
      b.onclick = (e) => {
        e.stopPropagation(); if (game.busy) return;
        f.picks = f.picks.includes(k) ? f.picks.filter((v) => v !== k) : [...f.picks, k].slice(-2);
        api.sfx('tap'); game.save(); posterWidget(container, api, game);
      };
      box.appendChild(b);
    });
    const go = document.createElement('button'); go.className = 'plain-btn poster-btn'; go.textContent = '두 선으로 접기'; go.setAttribute('aria-label', '두 선으로 접기');
    go.style.cssText = 'left:650px;top:676px;width:300px;height:62px';
    go.onclick = (e) => {
      e.stopPropagation(); if (game.busy) return;
      if (f.picks.length < 2) { api.say('접는 선을 두 개 골라야 해.'); return; }
      f.folded = [...f.picks].sort((a, b) => a - b); api.sfx('creak');
      if (f.folded[0] === 1 && f.folded[1] === 3 && !f.foldin) { f.foldin = true; api.note('접은 포스터', '가운데를 접어 숨기니 양 끝의 새와 별이 점선으로 이어졌다.'); }
      api.say(f.foldin ? '끊겨 있던 점선이 이어져서 새와 별이 한 줄로 연결됐어!' : '가운데를 뒤로 접어 넘겼어. 점선이 엉뚱하게 끊겨.', 3200);
      game.save(); posterWidget(container, api, game);
    };
    box.appendChild(go);
  }

  /* ── 지도 (zoom/map: 종이 안쪽 220~1380, 130~740) ── */
  const MAPR = { x0: 200, y0: 110, x1: 1400, y1: 760 };
  const MARKS = { bird: [430, 290], star: [1010, 570], teapot: [440, 600], boat: [1180, 270], key: [1230, 640], moon: [740, 210] };
  const MNAME = { bird: '새', star: '별', teapot: '찻주전자', boat: '배', key: '태엽 열쇠', moon: '달' };
  const LINES = [[[720, 430], [-280, 580]], [[810, 435], [330, 740]], [[720, 430], [0, 1]], [[430, 290], [580, 280]], [[720, 380], [1, 0]], [[985, 425], [-430, 490]]];
  const RIGHT = 0;
  const reflect = ([px, py], [[x0, y0], [dx, dy]]) => { const n = Math.hypot(dx, dy); dx /= n; dy /= n; const d = (px - x0) * dx + (py - y0) * dy; const qx = x0 + d * dx, qy = y0 + d * dy; return [2 * qx - px, 2 * qy - py]; };
  const side = ([px, py], [[x0, y0], [dx, dy]]) => Math.sign((px - x0) * dy - (py - y0) * dx);
  function clip([[x0, y0], [dx, dy]]) { // 선을 지도 사각형 안으로 자른 두 끝점
    const ts = [];
    if (dx) ts.push((MAPR.x0 - x0) / dx, (MAPR.x1 - x0) / dx);
    if (dy) ts.push((MAPR.y0 - y0) / dy, (MAPR.y1 - y0) / dy);
    const pts = ts.map((t) => [x0 + t * dx, y0 + t * dy]).filter(([x, y]) => x >= MAPR.x0 - 0.5 && x <= MAPR.x1 + 0.5 && y >= MAPR.y0 - 0.5 && y <= MAPR.y1 + 0.5);
    pts.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    return [pts[0], pts[pts.length - 1]];
  }
  function mapWidget(container, api, game) {
    const f = api.flags;
    let box = container.querySelector('.map-w');
    if (!box) { box = document.createElement('div'); box.className = 'map-w'; container.appendChild(box); }
    box.innerHTML = '';
    // 틀린 선은 구겨진 동안만 접힌 채 보이고, 다 펴지면 처음 모습으로 돌아간다
    if (!f.mapFolded && f.mapTry != null && left(f.mapJam) <= 0) f.mapTry = null;
    const fold = f.mapFolded ? RIGHT : f.mapTry;
    let svg = `<svg viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">`;
    LINES.forEach((l, k) => { const [a, b] = clip(l); svg += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${fold === k ? '#8a2a1a' : '#5a4030'}" stroke-width="${fold === k ? 5 : 3}" stroke-dasharray="14 12" opacity="${fold === k ? 0.95 : 0.6}"/>`; });
    svg += '</svg>';
    box.insertAdjacentHTML('afterbegin', svg);
    [['bird', '여기 (지도 탁자)'], ['star', '높은 선반']].forEach(([n, txt]) => {
      const [x, y] = MARKS[n]; const t = document.createElement('div'); t.className = 'map-tag'; t.textContent = txt;
      t.style.cssText = `left:${x - 110}px;top:${y + 50}px;width:220px`; box.appendChild(t);
    });
    Object.entries(MARKS).forEach(([n, [x, y]]) => {
      const im = document.createElement('img'); im.className = 'map-mark'; im.alt = ''; im.src = game.src(`props/mark_${n}.webp`);
      im.style.cssText = `left:${x - 55}px;top:${y - 55}px;width:110px;height:110px`; box.appendChild(im);
    });
    if (fold != null) { // 접힌 쪽(새가 있는 쪽) 표식이 포개지는 자리
      const l = LINES[fold], s0 = side(MARKS.bird, l);
      Object.entries(MARKS).forEach(([n, p]) => {
        if (side(p, l) !== s0) return;
        const [x, y] = reflect(p, l);
        const im = document.createElement('img'); im.className = 'map-ghost'; im.alt = ''; im.src = game.src(`props/mark_${n}.webp`);
        im.style.cssText = `left:${x - 55}px;top:${y - 55}px;width:110px;height:110px;transform:scaleX(-1)`; box.appendChild(im);
      });
    }
    // 접는 선 손잡이 (지도 가장자리)
    LINES.forEach((l, k) => {
      const ends = clip(l), a = k === 1 ? ends[1] : ends[0]; // 2번 선은 아래쪽 끝에 손잡이 (3번과 겹치지 않게)
      const b = document.createElement('button'); b.className = 'map-handle' + (fold === k ? ' on' : '');
      b.style.cssText = `left:${Math.min(1440, Math.max(150, a[0])) - 30}px;top:${Math.min(700, Math.max(70, a[1] - 60))}px;width:60px;height:60px`;
      b.textContent = String(k + 1); b.setAttribute('aria-label', `접는 선 ${k + 1}로 접기`);
      b.onclick = (e) => {
        e.stopPropagation(); if (game.busy || f.mapFolded) return;
        if (left(f.mapJam) > 0) { api.say(`구겨진 지도를 펴는 중이야… ${left(f.mapJam)}초만.`); return; }
        f.mapTry = k; api.sfx('creak'); game.save(); mapWidget(container, api, game);
        const [x, y] = reflect(MARKS.bird, l), [sx, sy] = MARKS.star;
        if (Math.hypot(x - sx, y - sy) < 25) {
          f.mapFolded = true; if (!api.has('sheet')) api.give('sheet'); game.save(); api.sfx('shine');
          houseFold(container, game);
          api.say('지도를 접자 방도 바스락 함께 접혔어! 높은 선반이 탁자 바로 옆까지 와서… 종이 한 장을 집었어.', 5600);
          game.busy = true;
          game.after(4000, () => { game.busy = false; game.s.zoom = null; });
          return;
        }
        f.mapJam = Date.now() + JAM_MS; game.save();
        api.say('새는 엉뚱한 곳에 닿았어. 지도가 구겨져 버렸어. 한동안 펴야 해.', 4200);
        game.after(JAM_MS + 100, () => {});
      };
      box.appendChild(b);
    });
  }

  /* ── 지도를 접으면 집(동쪽 벽)도 같이 접힌다: 선반과 탁자의 한가운데 수직선(지도 퍼즐과 같은 규칙)을 축으로 반이 넘어간다 ── */
  const SHELF = [1410, 200], TABLE = [960, 540];
  function houseFold(container, game) {
    const M = [(SHELF[0] + TABLE[0]) / 2, (SHELF[1] + TABLE[1]) / 2];
    const n = [SHELF[0] - TABLE[0], SHELF[1] - TABLE[1]];
    const sideOf = ([x, y]) => (x - M[0]) * n[0] + (y - M[1]) * n[1];
    const clipHalf = (keep) => { // 화면 사각형을 접는 선으로 잘라 한쪽만 남긴 다각형
      const R = [[0, 0], [1600, 0], [1600, 900], [0, 900]], out = [];
      R.forEach((a, i) => {
        const b = R[(i + 1) % 4], sa = sideOf(a) * keep, sb = sideOf(b) * keep;
        if (sa >= 0) out.push(a);
        if (sa * sb < 0) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
      });
      return 'polygon(' + out.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',') + ')';
    };
    const len = Math.hypot(n[0], n[1]), axis = [-n[1] / len, n[0] / len];
    const wrap = document.createElement('div'); wrap.className = 'house-fold';
    const layer = (keep, cls) => {
      const d = document.createElement('div'); d.className = cls; d.style.clipPath = clipHalf(keep);
      const bg = document.createElement('img'); bg.alt = ''; bg.src = game.src('bg/east.webp'); d.appendChild(bg);
      const add = (src, x, y, w, h) => { const im = document.createElement('img'); im.alt = ''; im.src = game.src(src); im.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; d.appendChild(im); };
      add('props/room_map.webp', 426, 503, 850, 187);
      add('props/mark_star.webp', 1392, 252, 50, 50);
      return d;
    };
    wrap.appendChild(layer(-1, 'hf-base'));
    const piece = layer(1, 'hf-piece');
    piece.style.transformOrigin = `${M[0]}px ${M[1]}px`;
    piece.style.setProperty('--ax', axis[0].toFixed(4)); piece.style.setProperty('--ay', axis[1].toFixed(4));
    const sh = document.createElement('img'); sh.alt = ''; sh.className = 'hf-sheet'; sh.src = game.src('props/room_shelf_sheet.webp');
    sh.style.cssText = 'left:1352px;top:142px;width:116px;height:116px'; piece.appendChild(sh);
    wrap.appendChild(piece);
    container.appendChild(wrap);
  }

  /* ── 앞뒤 종이 (zoom/sheet: 이젤 위 종이 510~1070, 120~640) ── */
  function sheetWidget(container, api, game) {
    const f = api.flags;
    let box = container.querySelector('.sheet-w');
    if (!box) { box = document.createElement('div'); box.className = 'sheet-w'; container.appendChild(box); }
    box.innerHTML = '';
    if (!f.sheetOn) return;
    const pap = document.createElement('div'); pap.className = 'sheet-paper' + (f.sheetBack ? ' back' : '');
    pap.style.cssText = 'left:512px;top:122px;width:556px;height:516px';
    const im = document.createElement('img'); im.alt = ''; im.src = game.src(`props/${f.sheetBack ? 'sheet_back' : 'sheet_front'}.webp`);
    im.style.cssText = 'left:68px;top:48px;width:420px;height:420px'; pap.appendChild(im);
    box.appendChild(pap);
    const b = document.createElement('button'); b.className = 'plain-btn sheet-btn'; b.textContent = f.sheetBack ? '앞면 보기' : '뒤집어 뒷면 보기'; b.setAttribute('aria-label', '종이 뒤집기');
    b.style.cssText = 'left:120px;top:690px;width:300px;height:66px';
    b.onclick = (e) => { e.stopPropagation(); f.sheetBack = !f.sheetBack; api.sfx('creak'); game.save(); sheetWidget(container, api, game); };
    box.appendChild(b);
  }

  /* ── 창에 비춘 종이: 앞면 그림 + 비쳐 보이는 뒷면 그림(좌우가 다시 뒤집혀 보임) ── */
  function lightWidget(container, api, game) {
    let box = container.querySelector('.sheet-w');
    if (!box) { box = document.createElement('div'); box.className = 'sheet-w'; container.appendChild(box); }
    box.innerHTML = '';
    const glow = document.createElement('div'); glow.className = 'light-glow'; box.appendChild(glow);
    const pap = document.createElement('div'); pap.className = 'sheet-paper lit';
    pap.style.cssText = 'left:522px;top:132px;width:556px;height:516px';
    const front = document.createElement('img'); front.alt = ''; front.src = game.src('props/sheet_front.webp');
    front.style.cssText = 'left:68px;top:48px;width:420px;height:420px'; pap.appendChild(front);
    const back = document.createElement('img'); back.alt = ''; back.className = 'see-through'; back.src = game.src('props/sheet_back.webp');
    back.style.cssText = 'left:68px;top:48px;width:420px;height:420px'; pap.appendChild(back);
    box.appendChild(pap);
  }

  /* ── 서쪽 문 그림 판 (zoom/door) ── */
  const TILES = ['naive', 'mirror', 'whole', 'twoleft', 'flipv', 'tworight'];
  function doorWidget(container, api, game) {
    const f = api.flags;
    let box = container.querySelector('.door-w');
    if (f.doorOpen) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.className = 'door-w'; container.appendChild(box); }
    box.innerHTML = '';
    TILES.forEach((t, i) => {
      const x = [560, 800, 1040][i % 3], y = i < 3 ? 215 : 715;
      const b = document.createElement('button'); b.className = 'piece door-tile';
      b.style.cssText = `left:${x - 70}px;top:${y - 70}px;width:140px;height:140px`;
      b.setAttribute('aria-label', `그림 판 ${i + 1}`);
      const im = document.createElement('img'); im.alt = ''; im.src = game.src(`props/keyc_${t}.webp`); b.appendChild(im);
      b.onclick = (e) => {
        e.stopPropagation(); if (game.busy) return;
        if (left(f.doorJam) > 0) { api.sfx('locked'); api.say(`판이 굳어 안 눌려. ${left(f.doorJam)}초쯤 뒤에.`); return; }
        if (t === 'whole') {
          f.doorOpen = true; game.busy = true; game.save(); api.sfx('unlock');
          api.say('찰칵. 온전한 열쇠 그림을 누르자 종이 문이 부채처럼 촤르르 펼쳐졌어. 그 너머로 아침 햇살과… 익숙한 부엌 냄새!', 6000);
          game.after(1600, () => { game.busy = false; api.flash('#fff6dc', 1000); game.s.zoom = null; game.save(); game.render(); });
          return;
        }
        f.doorJam = Date.now() + JAM_MS; game.save(); api.sfx('locked');
        api.say('철컥. 판이 굳어 버렸어.', 3000);
      };
      box.appendChild(b);
    });
  }

  function craneTalk(api) {
    const f = api.flags;
    if (!f.talked) {
      f.talked = true; api.lock(5400);
      api.say('접이: “왔구나! 나 기억하지? 종이학 접이야. 큰일이야, 이 집이 자꾸 펼쳐지려고 해. 접힘이 사라졌거든.”', 5400, { who: 'crane' });
      api.after(5400, () => api.say('접이: “서쪽 문 너머가 앞면 세계야. 문을 열 열쇠 그림은 동쪽 높은 선반 위 종이에 있는데… 너무 멀어서 아무도 못 닿아.”', 6200, { who: 'crane', note: '접이의 말' }));
      return;
    }
    if (f.doorOpen) { api.say('접이: “다들 모였어! 이제 마지막 장을 접어 닫자.”', 0, { who: 'crane' }); return; }
    if (api.has('sheet') || f.sheetOn) { api.say('접이: “얇은 종이는 빛에 비추면 속이 다 보여.”', 0, { who: 'crane' }); return; }
    api.say('접이: “접으면 멀리 있던 것도 가까이 와. 종이라면 다 그래.”', 0, { who: 'crane' });
  }

  Engine.registerRoom({
    id: 'foldhouse',
    chapter: '15장',
    title: '접히는 집',
    assets: 'assets/rooms/foldhouse/',
    sky: ['assets/rooms/foldhouse/bg/north.webp', 'assets/rooms/foldhouse/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'north',
    hintWait: 40,
    isLit: () => true,
    ambient: (s) => (F(s).doorOpen ? 'garden' : 'attic'),
    guide: { name: '종이학 접이', img: 'assets/rooms/desk/props/crane_idle.webp' },
    intro: '긴 통로 끝, 온통 종이로 접은 집이야. 벽이 바스락거리며 조금씩… 펴지고 있어.',

    repair(s, fix) {
      const f = s.flags;
      if (f.mapFolded && !f.doorOpen && !s.inv.includes('sheet')) fix.give('sheet');
    },

    items: {
      sheet: { name: '앞뒤 그림 종이', img: 'items/sheet.webp', desc: '얇은 종이 한 장. 앞면에도 뒷면에도 무언가 그려져 있어.' },
    },
    combos: [],

    views: {
      /* ───── 북쪽: 긴 포스터, 무대, 접이 ───── */
      north: {
        name: '긴 포스터',
        bg: 'bg/north.webp',
        objects: [
          { id: 'roomPoster', img: 'props/room_poster.webp', x: 270, y: 294, w: 1066, h: 246 },
          { id: 'poster', x: 0, y: 0, w: 0, h: 0, img: '', hit: [270, 285, 1070, 260], label: '긴 포스터', click: (api) => api.zoom('poster') },
          { id: 'stage', x: 0, y: 0, w: 0, h: 0, img: '', hit: [300, 620, 1000, 120], label: '낮은 무대', look: '종이로 접은 낮은 무대. 비어 있어.', show: (s) => !F(s).doorOpen },
          { id: 'mori', img: 'assets/rooms/bindery/props/mori_happy.webp', x: 290, y: 470, w: 300, h: 213, cls: 'bob', show: (s) => !!F(s).doorOpen },
          { id: 'dalle', img: 'assets/rooms/teahouse/props/dalle_happy.webp', x: 600, y: 495, w: 210, h: 192, cls: 'bob', show: (s) => !!F(s).doorOpen },
          { id: 'whi', img: 'assets/rooms/observatory/props/whi_happy.webp', x: 820, y: 497, w: 230, h: 192, cls: 'bob', show: (s) => !!F(s).doorOpen },
          { id: 'nuul', img: 'assets/rooms/shadow/props/nuul_happy.webp', x: 1060, y: 490, w: 170, h: 197, cls: 'bob', show: (s) => !!F(s).doorOpen },
          {
            id: 'crane', img: (s) => `assets/rooms/desk/props/${F(s).doorOpen ? 'crane_happy' : 'crane_idle'}.webp`, x: 40, y: 360, w: 220, h: 200, cls: 'bob',
            hit: [85, 370, 160, 190], label: '종이학 접이', click: craneTalk, wrong: '접이: “그건 문 쪽에 써 봐.”',
          },
        ],
      },

      /* ───── 동쪽: 지도 탁자, 높은 선반 ───── */
      east: {
        name: '지도 탁자',
        bg: 'bg/east.webp',
        objects: [
          { id: 'roomMap', img: (s) => (F(s).mapFolded ? 'props/room_map_folded.webp' : 'props/room_map.webp'), x: 426, y: 503, w: 850, h: 187 },
          { id: 'shelfSheet', img: 'props/room_shelf_sheet.webp', x: 1352, y: 142, w: 116, h: 116, show: (s) => !F(s).mapFolded },
          { id: 'shelfStar', img: 'props/mark_star.webp', x: 1392, y: 252, w: 50, h: 50, cls: 'paper-tag' },
          { id: 'map', x: 0, y: 0, w: 0, h: 0, img: '', hit: [380, 495, 900, 200], label: '탁자 위 지도', click: (api) => api.zoom('map') },
          { id: 'shelf', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1250, 225, 260, 100], label: '높은 선반', click: (api) => api.say(api.flags.mapFolded ? '선반이 비었어. 별 표시만 남았어.' : '별 표시가 붙은 높은 선반. 위에 종이 한 장이 있는데 너무 멀고 높아서 안 닿아.') },
          { id: 'window', x: 0, y: 0, w: 0, h: 0, img: '', hit: [80, 150, 260, 320], label: '종이 창', look: '창밖이 새벽빛으로 환해.',
            use: { sheet: (api) => { api.set('litSeen'); api.sfx('shine'); api.zoom('light'); } } },
        ],
      },

      /* ───── 남쪽: 책상, 꺼진 등잔, 이젤 ───── */
      south: {
        name: '책상',
        bg: 'bg/south.webp',
        objects: [
          { id: 'easelSheet', img: 'props/room_easel.webp', x: 894, y: 392, w: 96, h: 96, show: (s) => !!F(s).sheetOn },
          {
            id: 'easel', x: 0, y: 0, w: 0, h: 0, img: '', hit: [860, 330, 200, 250], label: '작은 이젤',
            click: (api) => (api.flags.sheetOn ? api.zoom('sheet') : api.say('빈 이젤이야.')),
            use: { sheet: (api) => { api.set('sheetOn'); api.sfx('pick'); api.zoom('sheet'); } },
          },
          { id: 'lamp', x: 0, y: 0, w: 0, h: 0, img: '', hit: [505, 340, 150, 235], label: '놋쇠 등잔', click: (api) => api.say('기름이 바닥났어. 불이 안 켜져.') },
          { id: 'birds', x: 0, y: 0, w: 0, h: 0, img: '', hit: [520, 230, 570, 130], label: '종이새 줄', look: '줄에 매단 종이새들이 바스락 흔들려.' },
        ],
      },

      /* ───── 서쪽: 종이 문 ───── */
      west: {
        name: '종이 문',
        bg: (s) => (F(s).doorOpen ? 'bg/west_open.webp' : 'bg/west.webp'),
        objects: [
          { id: 'plant', x: 0, y: 0, w: 0, h: 0, img: '', hit: [250, 470, 160, 300], label: '종이 화분', look: '종이로 접은 잎이 파릇해.' },
          {
            id: 'door', x: 0, y: 0, w: 0, h: 0, img: '', hit: [860, 150, 460, 610], label: '종이 문',
            click: (api) => { if (api.flags.doorOpen) { api.sfx('step'); api.win(); return; } api.zoom('door'); },
          },
        ],
      },
    },

    zooms: {
      poster: { bg: 'zoom/poster.webp', note: ['긴 포스터', '세로 점선 다섯 줄. 두 줄을 골라 접을 수 있다.'], widget: posterWidget },
      map: { bg: 'zoom/map.webp', note: ['탁자 위 지도', '이 집의 지도. 새 = 지금 있는 탁자, 별 = 높은 선반. 번호를 누르면 그 선으로 접힌다.'], widget: mapWidget },
      sheet: { bg: 'zoom/sheet.webp', widget: sheetWidget },
      light: { bg: 'bg/east.webp', note: ['창에 비춘 종이', '빛에 비추니 앞면 그림과 뒷면 그림이 한꺼번에 보인다.'], widget: lightWidget },
      door: { bg: 'zoom/door.webp', note: ['종이 문의 그림 판', '열쇠 그림 여섯 장.'], widget: doorWidget },
    },

    hints(s) {
      const f = s.flags, h = (i) => s.inv.includes(i);
      if (f.doorOpen) return { key: 'go', steps: ['문이 열렸어요. 다들 모였어요.', '서쪽 종이 문이에요.', '서쪽 종이 문을 누르세요.'] };
      if (!f.talked) return { key: 'talk', steps: ['누가 기다리고 있어요.', '북쪽 횃대의 종이학이에요.', '북쪽 종이학 접이를 누르세요.'] };
      if (!f.foldin && !f.mapFolded) return { key: 'poster', steps: ['접이 말로는 문을 열 그림이 높은 선반에 있대요. 먼저 북쪽 긴 포스터로 접기를 연습해요.', '가운데를 뒤로 접어 숨기면 양 끝 가장자리가 붙어서 끊긴 점선이 이어져요. 가운데 큰 그림은 눈속임이에요.', '포스터에서 2번(¼)과 4번(¾) 선을 골라 접으세요. 새와 별이 이어져요.'] };
      if (!f.mapFolded) return { key: 'map', steps: ['동쪽 지도의 새는 지금 서 있는 탁자, 별은 높은 선반이에요. 새를 별 위에 포개면 선반이 손에 닿아요.', '새를 별 위에 정확히 포개는 접는 선은, 새와 별을 잇는 선의 한가운데를 직각으로 지나요.', '지도에서 1번 선으로 접으세요.'] };
      if (!f.litSeen) return { key: 'light', steps: ['건너온 종이 앞뒤에 열쇠가 반쪽씩 그려져 있어요.', '얇은 종이는 밝은 빛에 비추면 앞뒤가 한꺼번에 보여요. 등잔은 꺼졌지만 환한 곳이 있죠.', '앞뒤 그림 종이를 고른 채 동쪽 종이 창을 누르세요.'] };
      return { key: 'door', steps: ['창에 비춰 본 열쇠 모양이 문을 여는 그림이에요.', '고리가 왼쪽, 이가 오른쪽인 온전한 열쇠예요.', '서쪽 문 그림 판에서 3번째 판을 누르세요.'] };
    },

    ending: {
      title: '접어 닫은 마지막 장',
      text: ['모리가 실을, 달래가 물을, 휘가 별빛을, 너울이 그림자를 건넸어요. 접이가 마지막 장을 반으로 사르르 접었지요.', '종이 집이 고요해지고, 문 너머로 할머니 부엌의 아침 햇살이 쏟아졌어요. 식탁 위엔 그 종이 책이 놓여 있었어요.', '책을 펼치면 뒷면에서 누군가 작게 손을 흔들어요. 이제 앞면도 뒷면도, 둘 다 우리 이야기예요.'],
      next: '3편 「종이의 뒷면」 끝. 함께해 줘서 고마워요!',
      image: 'assets/rooms/foldhouse/bg/west_open.webp',
    },
  });
})();
