/* 23장 「담비 마술사의 상자」 (5편 3장) — 상자 맨 안쪽에는 이 방과 똑같은 작은 방이 있다. 작은 방에 한 일은 큰 방에도 일어난다.
 *  1 나뭇결 판: 결 방향으로만 밀린다. 빈 자리가 생겨야 옆 판이 움직인다 (세 번)
 *  2 기울이는 미로: 벽은 천 밑에 숨었다. 뚜껑 안쪽 자국이 지도인데, 뒤집힌 뚜껑이라 왼쪽과 오른쪽이 바뀌어 있다
 *  3 유객주 고리 넷 (최소 10번) → 은빛 원통      4 미닫이 상자 (최소 16번) → 눈금판과 동전 구멍
 *  5 젖지 않는 동전: 초를 켜고 컵을 덮으면 물이 컵 안으로   6 유리 너머 촛불: 거리와 높이를 맞추면 꽃이 핀다 → 동전
 *  7 늘어난 그림: 둥근 거울을 세우면 펴진다 → 눈금판 순서   8 작은 방: 작은 등불을 끄면 큰 방도 캄캄 → 진짜 별 하나가 빛난다
 *  9 작은 의자를 옮기면 큰 의자가 옮겨진다 → 별 뒤 열쇠   10 보통 열쇠를 작은 문에 → 거인 열쇠
 * 11 손톱만 한 모자를 작은 방에 놓으면 큰 방에는 진짜 모자 → 세 번째 그림 */
(function () {
  const F = (s) => s.flags;
  const say = (api, t, ms, o) => api.say(t, ms || 0, o);
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const box = (c, cls) => { let b = c.querySelector('.' + cls); if (!b) { b = document.createElement('div'); b.className = cls + ' ts-layer'; c.appendChild(b); } b.innerHTML = ''; return b; };
  const hot = (parent, label, css, fn, cls) => { const b = document.createElement('button'); b.className = cls || 'ng-hot'; b.setAttribute('aria-label', label); b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(e); }; parent.appendChild(b); return b; };
  const add = (parent, cls, css, html) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; d.innerHTML = html || ''; parent.appendChild(d); return d; };
  const H = (id, hit, label, look, more) => Object.assign({ id, x: 0, y: 0, w: 0, h: 0, img: '', hit, label, look }, more || {});
  const uri = (w, h, body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${body}</svg>`);
  const lean = (c, dx, dy, ms) => c.animate && c.animate([{ transform: 'none' }, { transform: `perspective(1500px) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg)` }, { transform: 'none' }], { duration: ms || 460, easing: 'ease-in-out' });
  const jolt = (e) => e && e.animate && e.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 220 });
  const pic = (api, n, x, y, w, h, more) => `<image href="${api.game.src(n)}" x="${x}" y="${y}" width="${w}" height="${h}" ${more || ''}/>`;
  const redo = (api) => { api.save(); api.render(); };
  const im = (api, n) => `<img src="${api.game.src(n)}" alt="">`;

  /* ── 1 나뭇결 판 ── */
  const PANEL = [[385, 224, 263, 190], [668, 224, 266, 190], [952, 224, 266, 190], [385, 430, 263, 194], [668, 430, 266, 194], [952, 430, 266, 194]];
  const PNAME = ['왼쪽 위 판', '가운데 위 판', '오른쪽 위 판', '왼쪽 아래 판', '가운데 아래 판', '오른쪽 아래 판'];
  function panelWidget(c, api) {
    const b = box(c, 'mb-panels'), f = api.flags, p = f.pn || 0, src = api.game.src('zoom/panels.webp');
    const hole = (i) => add(b, 'mb-hole', `left:${PANEL[i][0]}px;top:${PANEL[i][1]}px;width:${PANEL[i][2]}px;height:${PANEL[i][3]}px;`);
    const piece = (from, to, on) => { const a = PANEL[from], z = PANEL[to]; const e = add(b, 'mb-piece', `left:${z[0]}px;top:${z[1]}px;width:${z[2]}px;height:${z[3]}px;background:url(${src}) ${-a[0]}px ${-a[1]}px / 1600px 900px;`); if (on && e.animate) e.animate([{ transform: `translateX(${a[0] - z[0]}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,0,.2,1)' }); return e; };
    const mv = f.pmv; f.pmv = null;
    if (p >= 1) { hole(5); if (mv === 1) { const d = add(b, 'mb-hole', `left:${PANEL[5][0]}px;top:${PANEL[5][1]}px;width:${PANEL[5][2]}px;height:${PANEL[5][3]}px;overflow:hidden;`, '<div></div>').firstChild; d.style.cssText = `position:absolute;inset:0;background:url(${src}) ${-PANEL[5][0]}px ${-PANEL[5][1]}px / 1600px 900px;transform:translateY(100%)`; if (d.animate) d.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 480, easing: 'ease-in' }); } }
    if (p >= 3) { hole(3); add(b, 'mb-knob', `left:${PANEL[3][0] + 4}px;top:${PANEL[3][1] + 4}px;width:255px;height:186px;`, im(api, 'props/drawer.webp')); } if (p >= 2) { if (p === 2) hole(4); piece(4, 5, mv === 2); } if (p >= 3) piece(3, 4, mv === 3);
    // 판이 지금 있는 자리 (판 번호 → 자리)
    const at = [0, 1, 2, p >= 3 ? 4 : 3, p >= 2 ? 5 : 4, p >= 1 ? -1 : 5];
    at.forEach((slot, i) => { if (slot < 0) return; const r = PANEL[slot]; hot(b, PNAME[i], `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;`, () => { f.ps = i; api.sfx('tap'); redo(api); }, 'ng-hot mb-pick' + (f.ps === i ? ' on' : '')); });
    if (p >= 3) hot(b, '안쪽 손잡이', 'left:440px;top:445px;width:150px;height:165px;', () => { api.sfx('creak'); f.ps = null; api.zoom('maze'); });
    if (f.ps == null) return;
    const r = PANEL[at[f.ps]]; if (!r) return;
    const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
    [['위로', 0, -1, '▲'], ['아래로', 0, 1, '▼'], ['왼쪽으로', -1, 0, '◀'], ['오른쪽으로', 1, 0, '▶']].forEach(([n, dx, dy, g]) => {
      hot(b, '판을 ' + n, `left:${cx + dx * 82 - 34}px;top:${cy + dy * 60 - 30}px;width:68px;height:60px;`, () => {
        const i = f.ps;
        if (i === 5) {
          if (dx) { api.sfx('nope'); say(api, '꿈쩍도 안 해. 나뭇결을 가로질러 밀어서 그런가?'); return; }
          if (dy < 0) { api.sfx('nope'); say(api, '위에는 다른 판이 있어서 막혀.'); return; }
          f.pn = 1; f.pmv = 1; f.ps = null; api.sfx('scrape'); say(api, '스르륵! 이 판만 나뭇결이 세로더니, 결을 따라 밑으로 쏙 내려갔어. 빈 자리가 생겼어.');
        } else if (dy) { api.sfx('nope'); say(api, '이 판은 결이 가로야. 위아래로는 꿈쩍도 안 해.'); return; }
        else if (i === 4 && p === 1 && dx > 0) { f.pn = 2; f.pmv = 2; f.ps = null; api.sfx('scrape'); say(api, '빈 자리로 스르륵. 뒤는 아직 막혀 있어.'); }
        else if (i === 3 && p === 2 && dx > 0) { f.pn = 3; f.pmv = 3; f.ps = null; api.sfx('unlock'); say(api, '찰칵! 왼쪽 판 뒤에 고리 달린 서랍이 숨어 있었어.'); }
        else { api.sfx('nope'); say(api, '결 방향은 맞는데, 옆에 빈 자리가 없어서 못 밀어.'); return; }
        redo(api);
      }, 'mb-arrow').textContent = g;
    });
  }

  /* ── 2 기울이는 미로 ── */
  const N = 6, START = [0, 5], GOAL = [5, 0];
  const WALL = [[0, 3, 0, 4], [0, 5, 1, 5], [1, 1, 1, 2], [1, 3, 1, 4], [1, 3, 2, 3], [1, 5, 2, 5], [2, 0, 3, 0], [3, 2, 3, 3], [4, 3, 4, 4], [5, 2, 5, 3], [5, 3, 5, 4]];
  const shut = (a, b, x, y) => WALL.some((w) => (w[0] === a && w[1] === b && w[2] === x && w[3] === y) || (w[0] === x && w[1] === y && w[2] === a && w[3] === b));
  const ROWY = [233, 301, 374, 451, 533, 620], cellXY = ([x, y]) => { const t = (ROWY[y] - 200) / 465, l = 490 - 50 * t, r = 1100 + 45 * t; return [l + ((x + 0.5) * (r - l)) / N, ROWY[y], 44 + 14 * t]; };
  function mazeWidget(c, api) {
    const b = box(c, 'mb-maze'), f = api.flags, pos = f.ball || START;
    // 뚜껑 안쪽 자국: 좌우가 바뀐 지도
    add(b, 'mb-lid', 'left:30px;top:226px;width:380px;height:400px;', im(api, 'props/lidmap.webp') + '<span>젖혀 연 뚜껑의 안쪽</span>');
    const [px, py, sz] = cellXY(f.ballFrom || pos), [nx, ny, nz] = cellXY(pos);
    const ball = add(b, 'mb-ball', `left:${px - sz / 2}px;top:${py - sz / 2}px;width:${sz}px;height:${sz}px;`);
    if (f.ballFrom) { f.ballFrom = null; requestAnimationFrame(() => requestAnimationFrame(() => { ball.style.left = nx - nz / 2 + 'px'; ball.style.top = ny - nz / 2 + 'px'; ball.style.width = ball.style.height = nz + 'px'; if (f.maze) { ball.style.transitionDuration = '.42s, .42s, .42s, .42s'; setTimeout(() => ball.classList.add('drop'), 430); } })); } else if (f.maze) ball.style.display = 'none';
    if (f.maze) return;
    const tilt = (dx, dy) => {
      lean(c, dx, dy);
      let [x, y] = pos, won = false;
      for (;;) { const a = x + dx, d = y + dy; if (a < 0 || d < 0 || a >= N || d >= N || shut(x, y, a, d)) break; x = a; y = d; if (x === GOAL[0] && y === GOAL[1]) { won = true; break; } }
      if (x === pos[0] && y === pos[1]) { api.sfx('tap'); if (!f.bump) { f.bump = true; say(api, '구슬이 안 움직여. 천 밑에 안 보이는 턱이 있나 봐.'); } redo(api); return; }
      f.ballFrom = pos; f.ball = [x, y]; api.sfx('step');
      if (won) { f.maze = true; f.pn = 3; api.after(700, () => { api.sfx('door'); api.flash('#ffe9b0', 900); say(api, '또르르… 톡! 구슬이 구멍에 빠지자 상자 앞판이 양쪽으로 활짝 열렸어. 안에 상자가 또 있어!', 6500); }); api.after(2100, () => { if (api.s.zoom === 'maze') api.game.closeZoom(); }); }
      redo(api);
    };
    [['위로', 0, -1, '▲', 1280, 270], ['왼쪽으로', -1, 0, '◀', 1204, 350], ['오른쪽으로', 1, 0, '▶', 1356, 350], ['아래로', 0, 1, '▼', 1280, 430]].forEach(([n, dx, dy, t, x, y]) => { hot(b, n + ' 기울이기', `left:${x}px;top:${y}px;width:76px;height:76px;`, () => tilt(dx, dy), 'mb-arrow').textContent = t; });
    hot(b, '구슬 처음 자리로', 'left:1208px;top:540px;width:220px;height:60px;', () => { f.ball = null; f.ballFrom = null; api.sfx('clink'); redo(api); }, 'plain-btn ts-ok').textContent = '구슬 처음 자리로';
  }

  /* ── 3 고리 넷 (유객주): 맨 앞은 늘, 다른 고리는 바로 앞 하나만 걸려 있을 때 ── */
  const RX = [1150, 910, 670, 430], ONAME = ['첫째', '둘째', '셋째', '넷째'];
  function ringWidget(c, api) {
    const b = box(c, 'mb-rings'), f = api.flags, r = f.rg || (f.rg = [1, 1, 1, 1]);
    const yy = (i) => (r[i] ? 442 : 632), mv = f.rmv; f.rmv = null; let g = '';
    RX.forEach((x, i) => { if (i > 2) return; const u = RX[i + 1] + (r[i + 1] ? 48 : 62), v = x - (r[i] ? 48 : 62), d = `M${v} ${yy(i)} Q${(u + v) / 2} ${Math.max(yy(i), yy(i + 1)) + 54} ${u} ${yy(i + 1)}`; g += `<path d="${d}" fill="none" stroke="#2b1608" stroke-width="13"/><path d="${d}" fill="none" stroke="#b98a4a" stroke-width="8"/><path d="${d}" fill="none" stroke="#f0d49a" stroke-width="7" stroke-dasharray="3 8"/>`; });
    add(b, 'mb-svg', 'left:0;top:0;width:1600px;height:900px;', `<svg viewBox="0 0 1600 900">${g}</svg>`);
    RX.forEach((x, i) => { const on = r[i], w = on ? 152 : 180, h = on ? 248 : 180, e = add(b, 'mb-ring', `left:${x - w / 2}px;top:${yy(i) - h / 2}px;width:${w}px;height:${h}px;`, im(api, on ? 'props/ring_on.webp' : 'props/ring_off.webp')); if (mv === i && e.animate) e.animate(on ? [{ transform: 'translateY(190px)' }, { transform: 'translateY(-14px)', offset: 0.75 }, { transform: 'none' }] : [{ transform: 'translate(70px,-190px)' }, { transform: 'translate(40px,-60px)', offset: 0.35 }, { transform: 'translateY(16px)', offset: 0.8 }, { transform: 'none' }], { duration: 380, easing: 'ease-in' }); });
    add(b, 'ts-cap', 'left:1230px;top:616px;width:220px;', '이쪽이 맨 앞 ▶');
    if (f.rings) return;
    RX.forEach((x, i) => hot(b, `${ONAME[i]} 고리`, `left:${x - 82}px;top:${r[i] ? 330 : 562}px;width:164px;height:${r[i] ? 224 : 112}px;`, () => {
      const front = r.slice(0, i);
      if (i && !(front[i - 1] && !front.slice(0, i - 1).some((v) => v))) {
        api.sfx('nope'); f.ringNo = (f.ringNo || 0) + 1;
        say(api, !front[i - 1] ? '줄이 헐렁해서 헛돌아. 바로 앞 고리가 막대에 걸려 있어야 버텨 주나 봐.' : '앞쪽 고리가 여럿 걸려 있어서 줄이 엉켜. 바로 앞 고리 하나만 남아야겠어.');
        redo(api); return;
      }
      r[i] = r[i] ? 0 : 1; f.rmv = i; api.sfx('clink');
      if (r.every((v) => !v)) { f.rings = true; api.give('cyl'); api.save(); api.sfx('unlock'); say(api, '고리가 다 빠졌어! 막대가 쑥 뽑히는데, 거울처럼 반짝이는 둥근 통이야. 뚜껑 밑에는 나무 조각이 빽빽해.', 7000, { note: '은빛 원통' }); api.after(1300, () => { if (api.s.zoom === 'rings') api.zoom('slide'); }); }
      redo(api);
    }));
    hot(b, '고리 다시 다 걸기', 'left:120px;top:210px;width:220px;height:58px;', () => { f.rg = [1, 1, 1, 1]; api.sfx('clink'); redo(api); }, 'plain-btn ts-ok').textContent = '고리 다시 다 걸기';
  }

  /* ── 4 미닫이 상자 ── */
  const SL = { G: [0, 0, 2, 1], E: [3, 0, 1, 2], A: [0, 1, 3, 1], D: [4, 1, 1, 2], K: [0, 2, 2, 1], H: [2, 2, 1, 2], C: [0, 3, 1, 2], F: [4, 3, 1, 2], B: [1, 4, 2, 1] };
  const SX = 506, SY = 163, CW = 114, CH = 110;
  const fresh = () => Object.fromEntries(Object.entries(SL).map(([k, v]) => [k, [v[0], v[1]]]));
  function slideRange(st, k) {
    const [, , w, h] = SL[k], hor = w > h, [x, y] = st[k], busy = {};
    Object.keys(SL).forEach((o) => { if (o !== k) for (let i = 0; i < SL[o][2]; i++) for (let j = 0; j < SL[o][3]; j++) busy[(st[o][0] + i) + ',' + (st[o][1] + j)] = 1; });
    let a = 0, z = 0;
    if (hor) { while (x - a - 1 >= 0 && !busy[(x - a - 1) + ',' + y]) a++; while (x + w + z < 5 && !busy[(x + w + z) + ',' + y]) z++; }
    else { while (y - a - 1 >= 0 && !busy[x + ',' + (y - a - 1)]) a++; while (y + h + z < 5 && !busy[x + ',' + (y + h + z)]) z++; }
    return [hor, a, z];
  }
  function slideWidget(c, api) {
    if (c.querySelector('.mb-block.held')) return; // 끄는 동안에는 다시 그리지 않는다
    const b = box(c, 'mb-slide'), f = api.flags, st = f.sl || (f.sl = fresh());
    Object.keys(SL).forEach((k) => {
      const [, , w, h] = SL[k], [x, y] = st[k], el = hot(b, k === 'K' ? '금 조각' : '나무 조각 ' + k, `left:${SX + x * CW + 3}px;top:${SY + y * CH + 3}px;width:${w * CW - 6}px;height:${h * CH - 6}px;`, () => {}, 'mb-block' + (k === 'K' ? ' gold' : ''));
      el.style.backgroundImage = `url(${api.game.src(k === 'K' ? 'props/blkg.webp' : h > w ? 'props/blkv.webp' : w === 3 ? 'props/blk3.webp' : 'props/blk2.webp')})`;
      if (f.slide) { el.style.pointerEvents = 'none'; if (k === 'K') { el.style.zIndex = 5; if (el.animate) el.animate([{ transform: 'none' }, { transform: 'translateX(330px)', opacity: 1, offset: 0.8 }, { transform: 'translateX(380px)', opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }); } return; }
      let from = null, rg = null, cur = 0;
      el.onpointerdown = (e) => { e.stopPropagation(); from = api.game.toStage(e); rg = slideRange(st, k); cur = 0; el.classList.add('held'); try { el.setPointerCapture(e.pointerId); } catch (_) { /* 마우스 없는 기기 */ } };
      el.onpointermove = (e) => { if (!from) return; const p = api.game.toStage(e), u = rg[0] ? CW : CH; cur = Math.max(-rg[1] * u, Math.min(rg[2] * u, rg[0] ? p[0] - from[0] : p[1] - from[1])); el.style.transform = rg[0] ? `translateX(${cur}px)` : `translateY(${cur}px)`; };
      const drop = (e) => {
        el.classList.remove('held'); if (!from) return;
        const p = api.game.toStage(e), u = rg[0] ? CW : CH, moved = Math.hypot(p[0] - from[0], p[1] - from[1]); from = null;
        let n = Math.round(cur / u);
        if (moved < 10) n = rg[2] ? 1 : rg[1] ? -1 : 0; // 톡 누르면 갈 수 있는 쪽으로 한 칸
        if (!n) { el.style.transform = ''; if (!rg[1] && !rg[2]) { api.sfx('tap'); jolt(el); } return; }
        st[k][rg[0] ? 0 : 1] += n; api.sfx('scrape');
        if (k === 'K' && st.K[0] === 3) { f.slide = true; api.save(); api.sfx('unlock'); say(api, '금 조각이 문으로 쏙 빠졌어! 속 뚜껑에 눈금판 넷과 동전 구멍 두 개가 나타났어.', 6000); api.after(1100, () => { if (api.s.zoom === 'slide') api.zoom('lid'); }); }
        redo(api);
      };
      el.onpointerup = drop; el.onpointercancel = () => { from = null; el.style.transform = ''; };
    });
    if (f.slide) return;
    add(b, 'ts-cap', 'left:1210px;top:210px;width:250px;', '조각을 밀어요.<br>톡 누르면 한 칸.');
    hot(b, '조각 처음대로', 'left:1235px;top:330px;width:200px;height:60px;', () => { f.sl = fresh(); api.sfx('clink'); redo(api); }, 'plain-btn ts-ok').textContent = '조각 처음대로';
  }

  /* ── 7 눈금판 무늬 ── */
  const SUIT = {
    spade: ['#2b2140', 'M50 6 C64 30 92 42 90 64 C88 82 64 84 56 68 L64 94 H36 L44 68 C36 84 12 82 10 64 C8 42 36 30 50 6Z'],
    heart: ['#b3202c', 'M50 92 C38 68 8 54 10 30 C12 8 42 6 50 30 C58 6 88 8 90 30 C92 54 62 68 50 92Z'],
    club: ['#2b2140', 'M50 6 A20 20 0 0 1 64 42 A20 20 0 1 1 57 68 L64 94 H36 L43 68 A20 20 0 1 1 36 42 A20 20 0 0 1 50 6Z'],
    dia: ['#b3202c', 'M50 4 L84 50 L50 96 L16 50Z'],
    moon: ['#b3202c', 'M66 8 A44 44 0 1 0 92 66 A36 36 0 0 1 66 8Z'],
    star: ['#2b2140', 'M50 4 L61 37 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 37Z'],
  };
  const SK = ['star', 'heart', 'club', 'dia', 'spade', 'moon'], ANSWER = ['spade', 'moon', 'heart', 'club'];
  const suit = (k) => `<svg viewBox="0 0 100 100"><path d="${SUIT[k][1]}" fill="${SUIT[k][0]}" stroke="#1c0f08" stroke-width="3" stroke-linejoin="round"/></svg>`;
  function lidWidget(c, api) {
    const b = box(c, 'mb-lidw'), f = api.flags, d = f.dl || (f.dl = [0, 0, 0, 0]);
    if (f.open) return;
    [420, 1188].forEach((x, i) => add(b, 'mb-coin' + ((f.coins || 0) > i ? ' in' : ''), `left:${x - 66}px;top:118px;width:132px;height:132px;`, (f.coins || 0) > i ? im(api, 'items/coin.webp') : ''));
    const p = add(b, 'mb-plate', `left:330px;top:300px;width:940px;height:290px;background-image:url(${api.game.src('props/dialplate.webp')});`);
    d.forEach((v, i) => {
      const x = 60 + i * 215;
      hot(p, `눈금판 ${i + 1} 앞으로`, `left:${x + 35}px;top:20px;width:105px;height:46px;`, () => { d[i] = (v + 5) % 6; api.sfx('dial'); redo(api); }, 'mb-arrow').textContent = '▲';
      add(p, 'mb-dial', `left:${x + 18}px;top:73px;width:140px;height:140px;`, suit(SK[v]));
      hot(p, `눈금판 ${i + 1} 뒤로`, `left:${x + 35}px;top:220px;width:105px;height:46px;`, () => { d[i] = (v + 1) % 6; api.sfx('dial'); redo(api); }, 'mb-arrow').textContent = '▼';
    });
    hot(b, '속 뚜껑 당기기', 'left:680px;top:602px;width:240px;height:66px;', () => {
      const t = left(f.jamL);
      if ((f.coins || 0) < 2) { api.sfx('locked'); say(api, f.coins ? '동전 구멍이 하나 더 비었어.' : '위쪽 동전 구멍 두 개가 비어서 손잡이가 안 당겨져.'); return; }
      if (t > 0) { say(api, `눈금판이 드르륵 돌고 있어… ${t}초`); return; }
      if (d.map((v) => SK[v]).join() === ANSWER.join()) {
        f.open = true; api.save(); api.sfx('grow'); api.flash('#ffe9b0', 1400);
        say(api, '상자가 꽃처럼 활짝 피었어! 한가운데에… 어? 우리가 서 있는 이 방이 조그맣게 들어 있어.', 7500, { note: '상자 속 작은 방' }); api.after(1300, () => { if (api.s.zoom === 'lid') api.game.closeZoom(); });
      } else { f.jamL = Date.now() + 10000; api.sfx('nope'); say(api, '덜컥. 무늬 순서가 아닌가 봐. 눈금판이 드르륵 헛돌아.'); }
      redo(api);
    }, 'plain-btn ts-ok').textContent = '속 뚜껑 당기기';
  }

  /* ── 6 유리 너머 촛불 ── */
  const book = (api, x, y, n) => ['book1', 'book2', 'book3'].slice(0, n).map((k, i) => pic(api, `props/${k}.webp`, x - 58 + i * 4, y - 27 - i * 24, 116 - i * 9, 32)).join('');
  // 초: 받침 가운데 아래가 (x, y). 켜진 초와 꺼진 초는 몸통 크기가 같다
  const candle = (api, x, y, lit, k, more) => (lit ? pic(api, 'props/candle_on.webp', x - 36 * k, y - 155 * k, 72 * k, 155 * k, more) : pic(api, 'props/candle_off.webp', x - 34.5 * k, y - 126 * k, 69 * k, 126 * k, more));
  const GX = 806, STEP = 60, FL = 8.9;
  function glassWidget(c, api) {
    const b = box(c, 'mb-glass'), f = api.flags, k = f.gk || 2, h = f.gh || 0, Y = 490; let g = '';
    for (let i = 1; i <= 8; i++) g += `<path d="M${GX - i * STEP} 505 v13 M${GX + i * STEP} 505 v13" stroke="#4a2408" stroke-width="5"/>`;
    g += book(api, GX + 5 * STEP, Y, 2) + candle(api, GX + 5 * STEP, Y - 44, false, 1);
    const was = f.gfrom || [k, h]; f.gfrom = null;
    add(b, 'mb-svg', 'left:0;top:0;width:1600px;height:900px;', `<svg viewBox="0 0 1600 900">${g}</svg>`);
    if (f.gc) { const e = add(b, 'mb-svg', 'left:0;top:0;width:1600px;height:900px;', `<svg viewBox="0 0 1600 900">${book(api, GX - k * STEP, Y, h)}${candle(api, GX - k * STEP, Y - (h ? h * 24 - 4 : 0), true, 1)}</svg>`); if ((was[0] !== k || was[1] !== h) && e.animate) e.animate([{ transform: `translate(${(k - was[0]) * STEP}px,${(h - was[1]) * 24}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
    add(b, 'mb-svg mb-pot', 'left:196px;top:310px;width:130px;height:196px;', im(api, f.bloom ? 'props/bloom.webp' : 'props/bud.webp'));
    // 꽃이 보는 모습
    let v = '<rect x="0" y="0" width="340" height="230" fill="#2c2036"/><path d="M0 186 H340 V230 H0Z" fill="#a8692c"/>';
    const line = (z) => 186 + 34 * (1 - z / 1.45) * -1; const zb = 1, zf = (FL + 5) / (FL + k), yb = line(zb) + 6, yf = line(zf) + 6;
    v += book(api, 170, yb, 2) + candle(api, 170, yb - 44, false, 0.86);
    if (f.gc) { const gx = 170 + (k - 5) * 13; v += `<g opacity=".62" transform="translate(${gx} ${yf}) scale(${zf})">${book(api, 0, 0, h)}${candle(api, 0, -(h ? h * 24 - 4 : 0), true, 0.86)}</g>`; }
    add(b, 'mb-eye', 'left:420px;top:66px;width:250px;height:206px;', `<svg viewBox="0 0 340 230">${v}</svg><span>유리 속에 보이는 모습</span>`);
    if (!f.gc || f.bloom) return;
    const set = (nk, nh) => {
      if (nk < 1 || nk > 8 || nh < 0 || nh > 3) { api.sfx('tap'); return; }
      f.gfrom = [k, h]; f.gk = nk; f.gh = nh; api.sfx('step');
      if (nk === 5 && nh === 2) { f.bloom = true; api.save(); api.after(500, () => { api.sfx('grow'); api.burst('spark', 260, 380, 14); say(api, '비친 불꽃이 안쪽 초의 심지에 딱 겹쳤어! 안쪽 초는 꺼져 있는데, 꽃은 켜진 줄 알고 활짝 피었어. 꽃 속에 뭔가 반짝여.', 7500, { note: '유리에 비친 초' }); }); }
      redo(api);
    };
    [['유리에서 멀리', '◀', 1130, 100, -1, 0], ['유리에 가까이', '▶', 1210, 100, 1, 0], ['책 한 권 더', '▲', 1310, 100, 0, 1], ['책 한 권 빼기', '▼', 1390, 100, 0, -1]].forEach(([n, t, x, y, a, z]) => { hot(b, n, `left:${x}px;top:${y}px;width:72px;height:72px;`, () => set(k - a, h + z), 'mb-arrow').textContent = t; });
    add(b, 'ts-cap', 'left:1126px;top:182px;width:160px;', '앞 초 자리'); add(b, 'ts-cap', 'left:1306px;top:182px;width:160px;', '앞 초 높이');
  }

  /* ── 5 접시 ── */
  function plateWidget(c, api) {
    const b = box(c, 'mb-platew'), f = api.flags, p = f.pl || 0, now = f.plnow; f.plnow = null; let g = '';
    if (p < 3) g += `<g opacity="${p >= 2 ? 1 : 0.5}">${pic(api, 'items/coin.webp', 440, 478, 112, 50, 'preserveAspectRatio="none"')}</g>`;
    if (p === 1) g += candle(api, 748, 532, true, 1.55);
    if (p >= 2) g += candle(api, 748, 530, false, 1.55) + pic(api, 'props/glass_down.webp', 618, 256, 260, 309) + `<g class="${now ? 'mb-rise' : ''}">${pic(api, 'props/glass_full.webp', 618, 256, 260, 309)}</g>`;
    add(b, 'mb-svg', 'left:0;top:0;width:1600px;height:900px;', `<svg viewBox="0 0 1600 900">${g}</svg>`);
  }

  /* ── 요리조리 ── */
  function yori(api) {
    const f = api.flags; f.met = true; f.yn = (f.yn || 0) + 1; const L = (t, n) => say(api, t, 7000, Object.assign({ who: 'yori' }, n ? { note: n } : {}));
    if (f.hat) return L('“이 모자는 제가 열 살 때부터 쓴 거예요. 그 그림은… 처음부터 들어 있었어요. 제 마술이 아니에요.”');
    if (f.tinyHat) return L('“찾았군요! 그런데… 손톱만 해졌네요. 제 머리에는 못 써요. 커지는 방법이 있을 텐데…”');
    if (f.open) return L(['“저 작은 방은 이 방이에요. 작은 방에 무슨 일이 생기면… 어휴, 저는 무서워서 손도 못 댔어요!”', '“문 열쇠는 제가 별 뒤에 숨겼어요. 그런데 이 방엔 별이 천 개라… 진짜 별은 하나뿐인데요.”', '“진짜 별과 그림 별이요? 낮에는 저도 못 가려요.”'][f.yn % 3], '요리의 말');
    if (f.maze) return L(['“속 상자는 저도 연 적이 없어요. 할머니 마술사가 그러셨죠. 풀려면 다시 걸 줄도 알아야 한다고요.”', '“꽃 화분이요? 그 꽃은 유리 안쪽 촛불만 쳐다봐요. 유리는 절대 안 열리는데 말이죠.”', '“젖은 손은 안 돼요! 물감이 묻으면 상자가 삐쳐서 안 열려요.”'][f.yn % 3], '요리의 말');
    return L(['“아, 안녕하세요. 담비 마술사 요리조리예요. 제일 아끼는 모자를 상자에 넣었다가… 못 꺼내고 있어요. 탁자 위 모자는 구멍 난 연습용이고요.”', '“상자는 나뭇결을 거스르면 화를 내요.”'][f.yn > 1 ? 1 : 0], '요리의 말');
  }

  /* ── 큰 방과 작은 방의 물건 ── */
  const dark = (s) => !!F(s).dark, DARK = (n) => ({ id: 'dark' + n, x: 0, y: 0, w: 1600, h: 900, img: '', cls: 'mb-dark', show: dark });
  const chairAt = (s) => F(s).chair || 'C'; // C 상자 앞 · L 왼쪽 벽 앞 · hand 손에
  const LAMP = (id, x) => H(id, [x, 135, 90, 190], '벽 등불', (s) => (dark(s) ? '등불이 꺼졌어. 아무도 손대지 않았는데!' : '벽 등불이야. 너무 높아서 끌 수가 없어.'), { wrong: '등불까지는 손이 안 닿아.' });
  const place = (at) => (api) => {
    const f = api.flags; f.chair = at; api.take('chair'); api.sfx('creak'); api.save(); api.flash('#fff0c8', 300);
    say(api, at === 'L' ? '작은 의자를 왼쪽 벽 앞에 놓았어. 뒤에서 쿵! 큰 의자가 왼쪽 벽 앞에 나타났어.' : '작은 의자를 상자 앞에 놓았어. 뒤에서 쿵! 큰 의자가 제자리로 돌아왔어.', 5500);
  };

  Engine.registerRoom({
    id: 'magicbox', chapter: '23장', title: '담비 마술사의 상자', assets: 'assets/rooms/magicbox/',
    sky: ['assets/rooms/magicbox/bg/north.webp', 'assets/rooms/magicbox/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'], start: 'north', hintWait: 45, isLit: () => true, ambient: (s) => (dark(s) ? 'night' : 'attic'),
    guide: { name: '요리조리', img: 'assets/rooms/magicbox/props/yori_sad.webp' },
    intro: '상자 모양 배의 뚜껑을 열고 내려오니 별무늬 벽지가 붙은 마술사의 방이야. 한가운데 커다란 상자 앞에서 누가 머리를 감싸고 있어.',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i);
      if (f.maze) f.ballFrom = null;
      if (f.rings && !f.cyl && !has('cyl')) fix.give('cyl');
      if (f.pl === 3 && !f.c1 && !has('coin')) fix.give('coin');
      if (f.fc && !f.c2 && !has('coin2')) fix.give('coin2');
      if (f.chair === 'hand' && !has('chair')) fix.give('chair');
      if (f.key && !f.door && !f.keyRug && !has('key')) fix.give('key');
      if (f.tinyHat && !f.hatRug && !f.bigHat && !has('hats')) fix.give('hats');
      if (f.bigHat && !f.hat && !has('hat')) fix.give('hat');
      if (f.hat && !has('drawing')) fix.give('drawing');
    },

    items: {
      candle: { name: '켜진 초', img: 'items/candle.webp', desc: '작은 불꽃이 흔들려. 따뜻해.' }, glass: { name: '유리컵', img: 'items/glass.webp', desc: '빈 유리컵. 엎어서 덮을 수도 있겠어.' },
      cyl: { name: '은빛 원통', img: 'items/cyl.webp', desc: '겉이 거울처럼 반짝이는 둥근 통. 내 얼굴이 홀쭉하게 비쳐.' },
      mirror: { name: '네모 거울', img: 'props/mirror.webp', desc: '납작한 네모 거울. 있는 그대로 비춰.' }, bottle: { name: '유리병', img: 'props/bottle.webp', desc: '속이 훤히 비치는 병.' },
      coin: { name: '접시의 금화', img: 'items/coin.webp', desc: '별이 새겨진 금화. 물 한 방울 안 묻었어.' }, coin2: { name: '꽃 속의 금화', img: 'items/coin.webp', desc: '꽃 속에 숨어 있던 금화. 별이 새겨져 있어.' },
      chair: { name: '손톱만 한 의자', img: 'items/chair.webp', desc: '작은 방에서 꺼낸 의자. 앉기엔 너무 작아. 돌려놓으면 될까?' },
      key: { name: '보통 열쇠', img: 'items/key.webp', desc: '평범한 크기의 열쇠. 서쪽 문 구멍에 대면 쏙 빠지겠어.' },
      hats: { name: '손톱만 한 모자', img: 'items/hat.webp', desc: '요리의 모자. 상자 속 작은 상자에 있었더니 손톱만 해졌어.' }, hat: { name: '요리의 모자', img: 'items/hat.webp', desc: '딱 머리에 맞는 크기로 돌아왔어!' },
      drawing: { name: '세 번째 그림', img: 'items/drawing.webp', desc: '리본 묶은 선물 상자 그림. 뒤에 “생일 축하해, 봄. 네 짝꿍이”라고 적혀 있어. 이름은 지워졌어.' },
    },
    combos: [
      { a: 'candle', b: 'glass', say: '초에 컵을 덮으니 불이 꺼지려고 해. 여기 말고, 쓸 자리가 있을 거야.' }, { a: 'coin', b: 'coin2', say: '똑같은 별 금화 두 닢이야. 구멍도 두 개일까?' },
    ],

    views: {
      north: {
        name: '마술 상자', bg: (s) => (F(s).open ? 'bg/north3.webp' : F(s).maze ? 'bg/north2.webp' : 'bg/north.webp'),
        objects: [
          LAMP('lampA', 228), LAMP('lampB', 1285),
          H('orbN', [118, 350, 185, 165], '별자리 모형과 수정 구슬', '구슬 속에 이 방이 거꾸로 비쳐.'),
          H('cab', [360, 95, 880, 555], '마술 상자', null, { click: (api) => { const f = api.flags; api.zoom(f.open ? 'mini' : f.slide ? 'lid' : f.rings ? 'slide' : f.maze ? 'rings' : 'panels'); }, wrong: (s) => (F(s).slide ? '상자를 가까이 보고 쓰자.' : '여기엔 쓸 자리가 없어.') }),
          { id: 'chairC', img: 'items/chair.webp', x: 690, y: 526, w: 220, h: 244, cls: 'ts-fit mb-big', show: (s) => chairAt(s) === 'C', label: '큰 의자', look: '푹신한 빨간 의자야. 너무 무거워서 밀어도 끌어도 꿈쩍 안 해.' },
          { id: 'chairL', img: 'items/chair.webp', x: 312, y: 526, w: 220, h: 244, cls: 'ts-fit mb-big', show: (s) => chairAt(s) === 'L', label: '큰 의자', look: '왼쪽 벽 앞에 의자가 놓였어. 올라서면 벽 높은 곳까지 손이 닿겠어.' },
          { id: 'keyBig', img: 'props/bigkey.webp', x: 560, y: 600, w: 520, h: 275, cls: 'ts-fit mb-big', show: (s) => !!F(s).keyRug, label: '거인 열쇠', look: '내 키보다 긴 열쇠가 쿵 떨어져 있어! 너무 무거워서 들 수가 없어. 서쪽 문까지 어떻게 옮기지?' },
          { id: 'hatBig', img: 'props/hat.webp', x: 560, y: 680, w: 190, h: 152, cls: 'ts-fit mb-big', show: (s) => !!F(s).hatRug, label: '깔개 위 모자', click: (api) => { api.flags.hatRug = false; api.flags.bigHat = true; api.give('hat'); api.sfx('pick'); api.save(); say(api, '진짜 크기로 돌아온 모자를 주웠어! 작은 방의 모자도 사라졌어.'); } },
          { id: 'yoriS', img: 'props/yori_sad.webp', x: 1175, y: 508, w: 190, h: 330, cls: 'ts-fit gm-foot', show: (s) => !F(s).hat && !(F(s).maze && !F(s).tinyHat) },
          { id: 'yoriP', img: 'props/yori_show.webp', x: 1140, y: 508, w: 272, h: 330, cls: 'ts-fit gm-foot gm-flip', show: (s) => !!F(s).maze && !F(s).open },
          { id: 'yoriW', img: 'props/yori_wow.webp', x: 1165, y: 508, w: 210, h: 330, cls: 'ts-fit gm-foot', show: (s) => !F(s).hat && !!F(s).open && !F(s).tinyHat },
          { id: 'yoriB', img: 'props/yori_bow.webp', x: 1160, y: 498, w: 260, h: 340, cls: 'ts-fit gm-foot', show: (s) => !!F(s).hat },
          H('yori', [1190, 530, 180, 300], '요리조리', null, {
            click: yori, wrong: '“그건 제 모자가 아니에요…”',
            use: {
              hats: (api) => say(api, '“제 모자! …인데 콩알 위에나 씌우겠어요. 작은 건 싫어요, 커야 해요!”', 6000, { who: 'yori' }),
              hat: (api) => { const f = api.flags; f.hat = true; api.take('hat'); api.give('drawing'); api.save(); api.sfx('win'); api.burst('confetti', 1280, 520, 40); say(api, '요리가 모자를 쓰고 꾸벅 인사하더니 모자에서 종이 한 장을 꺼냈어. “어? 이건 제 마술이 아니에요. 처음부터 들어 있었어요!”', 8500, { note: '세 번째 그림' }); },
            },
          }),
          DARK('N'),
          H('stars', [330, 110, 125, 290], '벽지의 별들', (s) => (dark(s) ? '그림 별은 어둠에 묻혔어.' : '벽지에 별이 가득해. 하나같이 똑같이 생겼어.')),
          { id: 'realstar', x: 370, y: 107, w: 100, h: 100, img: uri(100, 100, '<defs><radialGradient id="g"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#ffe89a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd860" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g)"/><path d="M50 8 L56 44 92 50 56 56 50 92 44 56 8 50 44 44Z" fill="#fffdf0"/>'), cls: 'ts-fit mb-glow', show: (s) => dark(s) && !F(s).key },
          H('star1', [378, 112, 84, 90], '벽 높은 곳의 별', null, { show: (s) => !F(s).key, click: (api) => {
            const f = api.flags;
            if (!f.dark) { say(api, '벽지에 별이 가득해. 하나같이 똑같이 생겼어.'); return; }
            if (chairAt(api.s) !== 'L') { say(api, '이 별만 빛나! 그런데 까치발을 해도 안 닿아. 밟고 올라설 게 있으면…'); return; }
            f.key = true; api.give('key'); api.save(); api.sfx('shine'); api.burst('spark', 420, 157, 12); say(api, '의자에 올라 빛나는 별을 돌리니 뒤에 열쇠가 숨어 있었어! 그냥 보통 크기 열쇠야.', 6500, { note: '별 뒤의 열쇠' });
          } }),
        ],
      },
      east: {
        name: '실험 탁자', bg: 'bg/east.webp',
        objects: [
          LAMP('lampC', 228), LAMP('lampD', 1285),
          H('fire', [350, 270, 125, 225], '탁자 위 촛불', null, { click: (api) => { if (api.has('candle')) { say(api, '초는 이미 하나 들고 있어.'); return; } api.give('candle'); api.sfx('pick'); say(api, '서랍에서 새 초를 꺼내 불을 옮겨 붙였어.'); } }),
          { id: 'glassO', img: 'items/glass.webp', x: 722, y: 366, w: 90, h: 110, cls: 'ts-fit', show: (s) => !F(s).gl, label: '유리컵', click: (api) => { api.flags.gl = true; api.give('glass'); api.sfx('clink'); say(api, '빈 유리컵을 챙겼어.'); } },
          { id: 'dryE', img: 'props/plate_dry.webp', x: 480, y: 410, w: 236, h: 70, show: (s) => (F(s).pl || 0) >= 2 },
          { id: 'candP', img: (s) => ((F(s).pl || 0) >= 2 ? 'props/candle_off.webp' : 'props/candle_on.webp'), x: 592, y: 350, w: 46, h: 104, cls: 'ts-fit gm-foot', show: (s) => (F(s).pl || 0) >= 1 },
          { id: 'glassU', img: 'props/glass_full.webp', x: 572, y: 358, w: 86, h: 102, cls: 'ts-fit', show: (s) => (F(s).pl || 0) >= 2 },
          H('plate', [485, 400, 225, 90], '보라색 물 접시', null, { zoom: 'plate', wrong: '접시를 가까이 보고 쓰자.' }),
          H('pane', [860, 190, 270, 300], '유리벽과 꺼진 초', null, { zoom: 'glass', wrong: '유리벽을 가까이 보고 쓰자.' }),
          { id: 'bloomE', img: 'props/bloom.webp', x: 1128, y: 262, w: 150, h: 220, cls: 'ts-fit gm-foot', show: (s) => !!F(s).bloom },
          H('bud', [1140, 285, 125, 200], '화분', null, { click: (api) => { const f = api.flags; if (!f.bloom) { say(api, '꽃봉오리가 유리 안쪽의 꺼진 초만 바라보고 있어.'); return; } if (f.fc) { say(api, '활짝 핀 꽃. 이제 빈 꽃이야.'); return; } f.fc = true; api.give('coin2'); api.sfx('pick'); say(api, '꽃 속에서 별 금화 한 닢이 나왔어!'); }, use: { candle: (api) => say(api, '초를 들이대니 꽃이 뜨겁다는 듯 더 오므라들어. 이 꽃은 유리 안쪽만 보고 있어.') } }),
          DARK('E'),
        ],
      },
      south: {
        name: '거울과 그림 탁자', bg: 'bg/south.webp',
        objects: [
          LAMP('lampF', 200), LAMP('lampG', 1308),
          H('bigmirror', [330, 200, 225, 210], '화장대 거울', '내 얼굴이 비쳐. 거울 속 방도 그대로네.'),
          H('stool', [355, 530, 150, 175], '동그란 의자', '푹신해 보이는데, 바닥에 못으로 박혀 있어.'),
          { id: 'mirO', img: 'props/mirror.webp', x: 604, y: 566, w: 92, h: 86, cls: 'ts-fit mb-big', show: (s) => !F(s).mr, label: '네모 거울', click: (api) => { api.flags.mr = true; api.give('mirror'); api.sfx('pick'); say(api, '벽에 기대 둔 네모 거울을 챙겼어.'); } },
          { id: 'botO', img: 'props/bottle.webp', x: 1276, y: 566, w: 76, h: 140, cls: 'ts-fit mb-big', show: (s) => !F(s).bt, label: '유리병', click: (api) => { api.flags.bt = true; api.give('bottle'); api.sfx('pick'); say(api, '빈 유리병을 챙겼어.'); } },
          H('hats', [845, 100, 385, 100], '모자 선반', '모자가 셋. 요리가 찾는 모자는 아니야. 먼지가 앉았어.'),
          H('balls', [880, 235, 340, 75], '공과 둥근 상자', '저글링 공들이 얌전히 쉬고 있어.'),
          { id: 'cylS', img: 'items/cyl.webp', x: 868, y: 390, w: 128, h: 158, cls: 'ts-fit mb-big', show: (s) => !!F(s).cyl },
          H('paint', [690, 425, 470, 165], '뭉개진 그림', null, { zoom: 'paint', wrong: '그림을 가까이 보고 쓰자.' }),
          DARK('S'),
        ],
      },
      west: {
        name: '거인 열쇠 구멍', bg: (s) => (F(s).door ? 'bg/west_open.webp' : 'bg/west.webp'),
        objects: [
          LAMP('lampH', 228), LAMP('lampI', 1285),
          H('post1', [365, 225, 170, 245], '별 포스터', '구름 위로 별 하나가 빛나는 그림. 다른 별은 하나도 안 그렸네.'),
          H('post2', [1075, 225, 165, 245], '모자 포스터', '모자에서 김이 모락모락 나는 그림.'),
          H('booksW', [1290, 500, 130, 70], '낡은 책', '“마술사는 큰 것을 움직이려고 작은 것을 만진다.” 첫 장에 이렇게만 적혀 있어.'),
          H('door', [600, 90, 400, 610], '거인 열쇠 구멍 문', null, {
            click: (api) => {
              const f = api.flags; if (!f.door) { api.sfx('locked'); say(api, '열쇠 구멍이 내 머리만 해! 이런 구멍에 맞는 열쇠가 있을까?'); return; }
              if (!f.hat) { say(api, '문은 열렸는데, 요리의 모자를 아직 못 찾아 줬어. 그림도 아직이야.'); return; } api.win();
            },
            use: { key: (api) => say(api, '열쇠가 구멍 속으로 쏙 빠질 뻔했어! 구멍은 거인 것인데, 열쇠는 보통 크기야.') }, wrong: '그걸론 이 커다란 문을 못 열어.',
          }),
          DARK('W'),
        ],
      },
    },

    zooms: {
      panels: { bg: 'zoom/panels.webp', dimLit: 0, widget: panelWidget },
      maze: { bg: 'zoom/maze.webp', dimLit: 0, widget: mazeWidget },
      rings: { bg: 'zoom/rings.webp', dimLit: 0, widget: ringWidget },
      slide: { bg: 'zoom/slide.webp', dimLit: 0, widget: slideWidget },
      lid: { bg: 'zoom/lid.webp', dimLit: 0, widget: lidWidget, objects: [['A', 420], ['B', 1188]].map(([n, x]) => {
        const put = (k, id) => (api) => { const f = api.flags; f[k] = true; f.coins = (f.coins || 0) + 1; api.take(id); api.sfx('clink'); api.save(); say(api, f.coins === 2 ? '딸깍! 금화 두 닢이 다 들어갔어. 이제 눈금판만 맞추면 돼.' : '딸깍. 금화가 쏙 들어갔어. 구멍이 하나 더 남았어.'); };
        return H('slot' + n, [x - 100, 95, 200, 180], n === 'A' ? '왼쪽 동전 구멍' : '오른쪽 동전 구멍', '별 금화가 들어갈 만한 둥근 홈이야.', { use: { coin: put('c1', 'coin'), coin2: put('c2', 'coin2') }, wrong: '둥근 동전 모양이 아니면 안 들어가.' });
      }) },
      plate: { bg: (s) => ((F(s).pl || 0) >= 2 ? 'zoom/plate_dry.webp' : 'zoom/plate.webp'), dimLit: 0, widget: plateWidget, objects: [
        H('plz', [320, 240, 750, 390], '접시', null, {
          click: (api) => {
            const f = api.flags, p = f.pl || 0;
            if (p < 2) { say(api, '보라색 물속에 금화가 있어. 손을 담그면 물감이 잔뜩 묻고, 젖은 손으로 만지면 나무 상자가 불어서 안 열릴 거야. 접시는 탁자에 붙어서 기울일 수도 없어.'); return; }
            if (p === 2) { f.pl = 3; api.give('coin'); api.sfx('pick'); say(api, '바싹 마른 접시에서 금화를 집었어. 손에 물 한 방울 안 묻었어!'); } else say(api, '물이 모두 컵 안에 들어가 있어. 신기하다.');
          },
          use: {
            candle: (api) => { const f = api.flags; if (f.pl) { say(api, '초는 이미 세웠어.'); return; } f.pl = 1; api.take('candle'); api.sfx('tap'); api.save(); say(api, '접시 한가운데에 켜진 초를 세웠어. 물은 그대로야.'); },
            glass: (api) => {
              const f = api.flags; if (!f.pl) { api.sfx('splash'); say(api, '컵을 엎어 덮어 봤지만 물은 그대로야. 컵 속이 공기로 꽉 차 있어서 물이 못 들어가나 봐.', 6000); return; }
              if (f.pl > 1) return; f.pl = 2; f.plnow = true; api.take('glass'); api.save(); api.sfx('water');
              say(api, '불이 꺼지자 물이 컵 안으로 쭈욱 빨려 올라갔어! 데워졌던 공기가 식으면서 줄어들어, 바깥 공기가 물을 밀어 넣은 거야.', 8000, { note: '컵 속으로 올라간 물' });
            },
          }, wrong: '그걸론 물을 치울 수 없어.',
        }),
      ] },
      glass: { bg: 'zoom/glass.webp', dimLit: 0, widget: glassWidget, objects: [
        H('glz', [340, 350, 440, 170], '유리벽 앞 탁자', (s) => (F(s).gc ? '앞쪽 초의 불꽃이 유리에 비쳐 보여.' : '유리 앞쪽이 비어 있어. 유리 너머에는 꺼진 초가 책 두 권 위에 있고.'), { use: { candle: (api) => { const f = api.flags; if (f.gc) { say(api, '초는 이미 놓았어.'); return; } f.gc = true; api.take('candle'); api.sfx('tap'); api.save(); say(api, '유리 앞에 켜진 초를 놓았어. 유리에 불꽃이 비쳐서 안쪽에 떠 있는 것처럼 보여!', 6500); } }, wrong: '그건 유리에 비춰도 소용없어.' }),
        H('glb', [1010, 280, 200, 230], '유리 너머 꺼진 초', '유리에 막혀 손이 안 닿아. 불을 붙일 수가 없어.', { use: { candle: (api) => say(api, '유리에 막혀서 불이 안 닿아.') } }),
      ] },
      // 원통에 비친 모습은 종이의 늘어난 무늬를 실제 거울 규칙으로 되비춰 구운 그림이다
      paint: { bg: (s) => (F(s).cyl ? 'zoom/paint_cyl.webp' : 'zoom/paint.webp'), dimLit: 0, objects: [
        H('ptz', [380, 60, 860, 560], '그림 한가운데', (s) => (F(s).cyl ? '뭉개졌던 그림이 둥근 거울 속에서 똑바로 서 있어! 왼쪽부터 네 무늬야.' : '무지개 물감 속에 이상하게 늘어난 무늬가 있어. 한가운데는 동그랗게 비어 있고.'), {
          use: {
            cyl: (api) => { const f = api.flags; f.cyl = true; api.take('cyl'); api.sfx('shine'); api.save(); say(api, '원통을 동그라미에 세우자, 늘어났던 무늬가 둥근 거울 속에서 제 모양으로 돌아왔어!', 6500, { note: '원통에 비친 무늬' }); },
            mirror: (api) => say(api, '납작한 거울에는 늘어난 그림이 늘어난 그대로 비쳐. 둥글게 늘어난 그림이니까…'), bottle: (api) => say(api, '유리병은 둥글긴 한데 속이 비쳐서 그림이 안 보여.'),
          }, wrong: '동그라미에 맞는 물건이 아니야.',
        }),
      ] },
      mini: { bg: 'zoom/mini.webp', dimLit: 0, objects: [
        { id: 'mcab', img: 'props/cab2.webp', x: 520, y: 300, w: 374, h: 280 },
        { id: 'mkh', img: (s) => (F(s).door ? 'items/key.webp' : 'props/keyhole.webp'), x: 994, y: 388, w: 52, h: 65, cls: 'ts-fit' },
        H('mcabh', [560, 300, 295, 240], '작은 상자', (s) => (F(s).tinyHat ? '작은 상자 속에 더 작은 방이 있고, 그 속에 더 작은 상자가… 어지러워!' : '작은 상자도 큰 상자랑 똑같이 활짝 피어 있어. 그 안에 까만 점 같은 게 있어.')),
        { id: 'mhat', img: 'props/hat.webp', x: 686, y: 438, w: 42, h: 34, cls: 'ts-fit mb-big', hit: [672, 424, 70, 62], show: (s) => !F(s).tinyHat, label: '까만 점', click: (api) => { api.flags.tinyHat = true; api.give('hats'); api.sfx('pick'); api.save(); say(api, '손톱 끝으로 집었더니… 요리의 모자야! 상자 속 상자에 들어가서 이렇게 작아졌나 봐.', 6500, { note: '손톱만 한 모자' }); } },
        H('mlampL', [455, 295, 56, 95], '왼쪽 작은 등불', null, { click: lamp }), H('mlampR', [872, 295, 56, 95], '오른쪽 작은 등불', null, { click: lamp }),
        H('mcurt', [300, 250, 110, 330], '작은 커튼', null, { click: (api) => { api.sfx('scrape'); say(api, '작은 커튼을 살짝 흔드니, 뒤에서 큰 커튼도 사르륵 흔들려. 설마…!'); } }),
        H('mtable', [375, 385, 85, 150], '작은 별자리 모형', '손톱만 한 별자리 모형이야. 옆에 구슬도 있어. 만지면 큰 것도 굴러갈 것 같아.'),
        H('mspare', [1118, 380, 120, 155], '작은 탁자', '연습용 모자까지 똑같이 놓여 있어.'),
        H('mdoor', [945, 280, 150, 270], '작은 문', (s) => (F(s).door ? '작은 문에 열쇠가 꽂혀 있어. 큰 문은 서쪽에서 활짝 열렸겠지?' : '서쪽 문이랑 똑같은 문이야. 작은 문의 열쇠 구멍은… 보통 열쇠만 하네?'), { use: {
          key: (api) => { const f = api.flags; f.door = true; api.take('key'); api.save(); api.sfx('door'); api.flash('#ffe9b0', 1500); say(api, '보통 열쇠를 작은 문에 꽂고 돌렸어. 쿠구궁! 서쪽에서 거인 열쇠가 돌아가는 소리가 나!', 7500, { note: '거인 열쇠' }); api.after(1500, () => { if (api.s.zoom === 'mini') api.go('west'); }); },
        }, wrong: '작은 문에는 안 맞아.' }),
        H('mfloorL', [500, 545, 100, 44], '작은 왼쪽 바닥', '작은 방의 왼쪽 벽 앞 바닥이야.', { use: { chair: place('L') }, wrong: '여기 놓기엔 어울리지 않아. 깔개 위라면 몰라도.' }),
        H('mfloorC', [640, 545, 135, 44], '작은 상자 앞 바닥', '작은 상자 앞 바닥이야.', { use: { chair: place('C') }, wrong: '여기 놓기엔 어울리지 않아. 깔개 위라면 몰라도.' }),
        { id: 'mchC', img: 'items/chair.webp', x: 662, y: 488, w: 92, h: 100, cls: 'ts-fit mb-big', show: (s) => chairAt(s) === 'C', label: '작은 의자', click: liftChair },
        { id: 'mchL', img: 'items/chair.webp', x: 502, y: 488, w: 92, h: 100, cls: 'ts-fit mb-big', show: (s) => chairAt(s) === 'L', label: '작은 의자', click: liftChair },
        H('mrug', [420, 592, 680, 44], '작은 깔개', '손바닥만 한 빨간 깔개야. 뭔가 올려놓을 수 있겠어.', { use: {
          key: (api) => { const f = api.flags; f.keyRug = true; api.take('key'); api.sfx('door'); api.flash('#fff0c8', 400); api.save(); say(api, '작은 깔개에 열쇠를 놓자, 뒤에서 쿠웅! 큰 깔개 위에 거인 열쇠가 떨어졌어!', 6500, { note: '작은 방의 규칙' }); },
          hats: (api) => { const f = api.flags; f.hatRug = true; api.take('hats'); api.sfx('grow'); api.flash('#fff0c8', 500); api.save(); say(api, '손톱만 한 모자를 작은 깔개에 놓았어. 뒤에서 톡! 큰 깔개 위에 진짜 크기 모자가 생겼어!', 6500, { note: '작은 방의 규칙' }); },
          hat: (api) => say(api, '이 모자를 또 놓으면 거인 모자가 될 거야. 지금이 딱 좋아.'), chair: (api) => say(api, '깔개 한가운데는 요리가 걸려 넘어지겠어. 벽 앞이나 상자 앞 바닥에 놓자.'),
        }, wrong: '그게 거인 크기로 나타나면 방이 꽉 찰 거야!' }),
        { id: 'mkey', img: 'items/key.webp', x: 760, y: 578, w: 70, h: 62, cls: 'ts-fit mb-big', show: (s) => !!F(s).keyRug, label: '작은 깔개의 열쇠', click: (api) => { api.flags.keyRug = false; api.give('key'); api.sfx('pick'); api.save(); say(api, '열쇠를 도로 집었어. 뒤에서 거인 열쇠도 휙 사라졌어.'); } },
        { id: 'mhatR', img: 'props/hat.webp', x: 640, y: 590, w: 44, h: 36, cls: 'ts-fit mb-big', show: (s) => !!F(s).hatRug },
        Object.assign(DARK('M'), { cls: 'mb-dark soft' }),
      ] },
    },

    hints(s) {
      const f = s.flags, has = (i) => s.inv.includes(i);
      if (f.hat && f.door) return { key: 'out', steps: ['문도 열고 그림도 찾았어요!', '서쪽이에요.', '활짝 열린 거인 문을 누르세요.'] };
      if (!f.maze && (f.pn || 0) < 3) return { key: 'pn' + (f.pn || 0), steps: ['상자 앞판 여섯 장의 나뭇결을 살펴보세요.', '판은 나뭇결 방향으로만 밀려요. 혼자 결이 세로인 판이 있어요.', '오른쪽 아래 판을 아래로, 가운데 아래 판을 오른쪽으로, 왼쪽 아래 판을 오른쪽으로 미세요.'] };
      if (!f.maze) return { key: 'maze', steps: ['뚜껑 안쪽의 자국은 숨은 벽의 지도예요. 그런데 구멍 자리가 이상하지 않나요?', '뚜껑을 젖혀서 열었으니 왼쪽과 오른쪽이 바뀌어 보여요. 거울처럼 뒤집어 생각하세요.', '처음 자리에서 위, 오른쪽, 아래, 왼쪽, 위, 왼쪽, 아래, 오른쪽, 위, 오른쪽, 위로 기울이세요.'] };
      if (!f.rings) return { key: 'rings', steps: ['오른쪽 맨 앞 첫째 고리는 언제든 움직여요. 다른 고리는 언제 움직이는지 눌러 보세요.', '바로 앞 고리 하나만 걸려 있어야 다음 고리가 움직여요. 그래서 뺀 고리를 다시 걸어야 할 때가 있어요.', '모두 건 상태에서 2, 1, 4, 1, 2, 1, 3, 1, 2, 1번 고리 순서로 누르세요.'] };
      if (!f.slide) return { key: 'slide', steps: ['금 조각을 오른쪽 문으로 빼는 상자예요. 긴 조각은 긴 쪽으로만 움직여요.', '오른쪽 세로 조각 둘과 가운데 세로 조각이 길을 막아요. 자리를 만들려면 금 조각도 잠깐 비켜야 해요.', '오른쪽 위 세로 조각을 올리고, 그 옆 세로 조각을 두 칸 내려요. 맨 윗줄 두 조각을 오른쪽으로 밀어 왼쪽을 비우고, 가운데 조각을 내려 금 조각을 한 칸 보내요. 왼쪽 세로 조각을 맨 위까지 올린 뒤 금 조각을 되돌리면, 맨 아랫줄 긴 조각을 왼쪽으로 밀어 길을 열 수 있어요.'] };
      if (!f.open) {
        if (!f.cyl) return { key: 'cyl', steps: ['고리에서 나온 원통은 겉이 거울이에요.', '남쪽 탁자의 그림은 둥글게 늘어나 있고 한가운데가 동그랗게 비었어요.', '뭉개진 그림을 가까이 보고 은빛 원통을 한가운데에 세우세요.'] };
        if ((f.pl || 0) < 3 && !f.c1 && !has('coin')) return { key: 'pl' + (f.pl || 0), steps: ['동쪽 접시의 물을 손대지 않고 치워야 해요.', '컵 속 공기를 데웠다가 식히면 공기가 줄어들어요. 그 자리로 물이 올라가요.', '켜진 초를 접시에 세우고 유리컵을 덮은 다음, 마른 접시의 금화를 집으세요.'] };
        if (!f.bloom) return { key: 'glass', steps: ['꽃은 유리 안쪽 초가 켜져야 피어요. 직접 켤 수는 없지만, 켜진 것처럼 보이게 할 수는 있어요.', '유리에 비친 초는 유리에서 똑같은 거리만큼 뒤에 있는 것처럼 보여요. 높이도 같아야 해요.', '유리벽 앞에 켜진 초를 놓고, 유리에서 다섯 칸 떨어진 자리에 책 두 권 높이로 맞추세요.'] };
        if (!f.fc) return { key: 'fc', steps: ['꽃이 피었어요!', '꽃 속을 보세요.', '동쪽 화분을 누르세요.'] };
        return { key: 'lid', steps: ['속 뚜껑에는 동전 구멍 둘과 눈금판 넷이 있어요.', '금화 두 닢을 위쪽 구멍에 넣고, 원통에 비친 무늬를 왼쪽부터 맞추세요. 종이의 무늬는 거꾸로 서 있으니 원통 쪽을 보세요.', '스페이드, 달, 하트, 클로버로 맞추고 속 뚜껑을 당기세요.'] };
      }
      if (!f.key) {
        if (!f.dark) return { key: 'dark', steps: ['요리가 열쇠를 “진짜 별” 뒤에 숨겼대요. 진짜 별은 언제 잘 보일까요?', '큰 방의 등불은 너무 높아요. 하지만 작은 방의 등불은 손이 닿아요.', '상자 속 작은 방에서 작은 등불을 눌러 끄세요.'] };
        if (chairAt(s) !== 'L') return { key: 'chair', steps: ['어두워지자 북쪽 벽에 별 하나만 빛나요. 그런데 너무 높아요.', '큰 의자는 무거워서 못 옮기지만, 작은 방의 의자는 집을 수 있어요.', '작은 의자를 집어서 작은 방의 왼쪽 바닥(작은 상자 왼쪽 앞)에 놓으세요.'] };
        return { key: 'star', steps: ['큰 의자가 별 밑에 왔어요!', '북쪽 왼쪽 벽 높은 곳이에요.', '빛나는 별을 누르세요.'] };
      }
      if (!f.door) return { key: 'door', steps: ['서쪽 문 구멍은 거인 크기인데 열쇠는 보통 크기예요.', '작은 방에 놓은 것은 큰 방에서 거인 크기가 돼요. 작은 방에도 똑같은 문이 있어요.', '보통 열쇠를 작은 방의 작은 문에 쓰세요.'] };
      if (!f.tinyHat) return { key: 'mhat', steps: ['요리는 모자를 상자에 넣었어요. 상자 속 작은 방에도 상자가 있지요.', '작은 상자 한가운데를 자세히 보세요.', '작은 상자 속 까만 점을 누르세요.'] };
      if (!f.bigHat) return { key: 'bhat', steps: ['모자가 손톱만 해요. 크게 만들 방법이 있을까요?', '작은 방에 놓은 것은 큰 방에서 커져요. 손톱만 한 것은 보통 크기가 되겠지요.', f.hatRug ? '북쪽 큰 깔개 위의 모자를 주우세요.' : '손톱만 한 모자를 작은 방의 깔개에 놓고, 큰 깔개에 나타난 모자를 주우세요.'] };
      return { key: 'yori', steps: ['모자가 제 크기로 돌아왔어요!', '모자 주인이 기다려요.', '요리조리에게 모자를 주세요.'] };
    },

    ending: {
      title: '처음부터 들어 있던 것',
      text: ['요리조리가 모자를 고쳐 쓰고 말했어요. “이 상자는 두 아이의 생일 선물이었대요. 봄이 풀고, 짝꿍이 숨기고… 짝꿍 이름은 모자 속에서도 못 찾았어요.”', '선물 상자 그림 뒤에는 “생일 축하해, 봄. 네 짝꿍이”라고 적혀 있었어요.', '거인 문 너머로 안개가 밀려와요. 멀리 여관 창문 하나가 노랗게 켜졌어요.'],
      next: '5편 · 24장 「안개 여관」으로 이어져요',
      image: 'assets/rooms/magicbox/bg/west_open.webp',
    },
  });

  function lamp(api) {
    const f = api.flags; f.dark = !f.dark; api.sfx('tap'); api.save();
    say(api, f.dark ? '손톱만 한 등불을 톡 껐더니… 큰 방의 등불까지 꺼졌어! 온 방이 캄캄해.' : '작은 등불을 켜니 큰 방도 환해졌어.', 5500, f.dark ? { note: '작은 방의 규칙' } : undefined);
  }
  function liftChair(api) {
    const f = api.flags; f.chair = 'hand'; api.give('chair'); api.sfx('pick'); api.save();
    say(api, '작은 의자를 집어 들었어. 그러자 뒤에서 휙! 큰 의자가 사라졌어.', 5500, { note: '작은 방의 규칙' });
  }
})();
