/* 25장 「여름의 화랑」 (5편 5장, 마지막) — 그림을 옮겨 가장자리를 이으면 그림 속 물건이 옆 그림으로 건너간다. 앞 네 장의 규칙을 다시 쓴다.
 *  1 두 폭 잇기: 집과 숲의 길을 맞추면 공이 굴러 넘어온다 → 숲 조각, 집 창문이 열린다
 *  2 그림 속 그림: 창문 → 화랑 → 밤 그림. 콩알만 하던 달이 손에 잡힌다        3 아홉 폭 지도: 길·강·돌담 잇기 (정답 하나)
 *  4 둘째 그림(22장 기호): 새의 부탁을 읽고 가게 찾기 → 종이배                 5 종이배를 샘에서 띄운다 → 손톱만 한 우표
 *  6 셋째 그림(23장 품은 방): 리본, 작은 봉투 문에 작은 우표 → 큰 문에 큰 우표
 *  7 첫째 그림(21장 옛날과 지금): 옛날 어린 가지를 리본으로 매면 지금 굵은 가지가 높은 액자에 닿는다 → 연필
 *  8 넷째 그림(24장 한 시간 느린 시계): 달로 밝히고 그날 밤 여섯 장면을 순서대로   9 네 그림 뒷면 잇기 → 해+많다
 * 10 표지의 지운 자리에 이름을 다시 쓴다 → 봉투 부치기 */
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
  const im = (api, n) => `<img src="${api.game.src(n)}" alt="" draggable="false">`;
  // 확대 화면 속에서 아이템 쓰기: 손에 든 것이 want면 true. 엉뚱한 것을 들었으면 알려 주고 null
  const held = (api, want, bad) => { const h = api.s.sel; if (!h) return false; if (h === want) return true; api.s.sel = null; api.sfx('nope'); say(api, bad || '여기에 쓸 물건은 아니야.'); api.render(); return null; };
  // 끌기: move(x, y, 첫번째?) → end(움직였나?)
  // 끄는 동안 타이머가 방을 다시 그려도 잡은 물건을 놓치지 않게 위젯 그리기를 미룬다 (still)
  let grab = null, late = false;
  const still = (fn) => (c, api, game) => { if (grab && c.contains(grab)) { late = true; return; } grab = null; fn(c, api, game); };
  const drag = (api, el, move, end) => {
    let on = null, far = false;
    el.onpointerdown = (e) => { e.stopPropagation(); e.preventDefault(); on = api.game.toStage(e); far = false; grab = el; late = false; try { el.setPointerCapture(e.pointerId); } catch (_) { /* 포인터 없는 기기 */ } move(on[0], on[1], true); };
    el.onpointermove = (e) => { if (!on) return; e.stopPropagation(); const p = api.game.toStage(e); if (Math.hypot(p[0] - on[0], p[1] - on[1]) > 9) far = true; if (far) move(p[0], p[1], false); };
    el.onpointerup = el.onpointercancel = () => { if (on) { on = null; grab = null; const l = late; late = false; if (end) end(far); if (l) api.render(); } };
    el.onclick = (e) => e.stopPropagation();
  };

  /* ── 비밀 글자 (22장과 같은 글자, ‘해’만 새로 나온다) ── */
  const G = {
    water: 'M20 22 H80 M34 22 C16 44 52 50 34 72 M66 22 C48 44 84 50 66 72 M24 86 H76', fire: 'M50 12 L20 84 H80 Z M50 46 V84',
    flower: 'M50 10 a16 16 0 1 0 .1 0 M50 42 V90 M50 66 L26 54 M50 66 L74 54', me: 'M22 34 V62 A28 24 0 0 0 78 62 V34 M50 30 V58', you: 'M22 66 V38 A28 24 0 0 1 78 38 V66 M50 70 V42',
    give: 'M18 26 H48 V74 H18 M48 50 H86 M72 34 L88 50 L72 66', tree: 'M50 12 V88 M50 34 L22 58 M50 34 L78 58 M30 88 H70', house: 'M12 46 L50 14 L88 46 M26 46 V86 M74 46 V86',
    many: 'M50 20 a7 7 0 1 0 .1 0 M24 62 a7 7 0 1 0 .1 0 M76 62 a7 7 0 1 0 .1 0', not: 'M16 84 L84 16 M20 24 L40 24 M60 76 H80', paper: 'M22 14 H60 L78 32 V86 H22 Z M60 14 V32 H78',
    go: 'M22 76 L44 50 L22 24 M52 76 L74 50 L52 24', lft: 'M78 20 H30 V80 M30 50 H58', rgt: 'M22 20 H70 V80 M70 50 H42',
    sun: 'M50 30 a20 20 0 1 0 .1 0 M50 8 V18 M50 82 V92 M8 50 H18 M82 50 H92 M20 20 L27 27 M73 73 L80 80 M80 20 L73 27 M27 73 L20 80',
    heart: 'M50 82 C6 52 20 20 40 24 Q48 26 50 38 Q52 26 60 24 C80 20 94 52 50 82',
  };
  const GN = { you: '너', me: '나', give: '주다', paper: '종이', house: '집', flower: '꽃', fire: '불', water: '물', tree: '나무', many: '많다', not: '아니다', go: '가다', lft: '왼쪽', rgt: '오른쪽' };
  const gl = (g, sz, col, w) => `<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><path d="${G[g]}" fill="none" stroke="${col || '#3a1c0a'}" stroke-width="${w || 9}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ── 1 두 폭 잇기 ── */
  const EX = [354, 802], EW = 443, EH = 422, EY = 276, OUT = { house: 363, forest: 283 }; // 길이 나가는 높이
  const ROAD = { house: `M226 332C250 372 340 352 ${EW} 363`, forest: `M0 283C50 290 70 318 108 322` };
  const road = (n) => `<svg viewBox="0 0 ${EW} ${EH}" width="${EW}" height="${EH}" fill="none"><path d="${ROAD[n]}" stroke="#5a4326" stroke-width="34"/><path d="${ROAD[n]}" stroke="#dcbf8a" stroke-width="28"/><path d="${ROAD[n]}" stroke="#a9854f" stroke-width="2.6" stroke-dasharray="12 10" transform="translate(0 6)"/></svg>`;
  function easelWidget(c, api) {
    const b = box(c, 'sg-easel'), f = api.flags, e = f.ez || (f.ez = { l: 'forest', r: 'house', yh: 0, yf: 0 });
    const Y = { house: e.yh, forest: e.yf };
    ['l', 'r'].forEach((side, k) => {
      const n = e[side], el = add(b, 'sg-pic', `left:${EX[k]}px;top:${EY + Y[n]}px;width:${EW}px;height:${EH}px;`, im(api, `props/p_${n}.webp`) + road(n) + (n === 'house' && f.ball && !f.rolling ? '<i class="sg-lit"></i>' : ''));
      el.setAttribute('aria-label', n === 'house' ? '집 그림' : '숲 그림');
      if (f.ball) { el.classList.add('still'); return; }
      let st, x = 0, y = 0;
      drag(api, el, (px, py, first) => { if (first) { st = [px, py]; x = y = 0; el.style.zIndex = 4; return; } x = px - st[0]; y = Math.max(-120 - Y[n], Math.min(120 - Y[n], py - st[1])); el.style.transform = `translate(${x}px,${y}px)`; }, (moved) => {
        if (!moved) { say(api, n === 'house' ? '언덕 위 집 그림이야. 빨간 공이 문 앞에 놓여 있어. 길은 오른쪽 끝에서 뚝 끊겼어.' : '숲 그림이야. 왼쪽 끝에서 길이 들어와 큰 나무 밑까지 가. 종이가 이젤에서 옆으로도, 위아래로도 움직여.', 6500); return; }
        const cx = EX[k] + x; if (k === 0 ? cx > 578 : cx < 578) { [e.l, e.r] = [e.r, e.l]; }
        const ny = Math.max(-120, Math.min(120, Math.round((Y[n] + y) / 40) * 40)); if (n === 'house') e.yh = ny; else e.yf = ny;
        api.sfx('clink');
        if (e.l === 'house' && e.yh + OUT.house === e.yf + OUT.forest) {
          f.ball = true; f.rolling = true; api.give('forest'); api.save(); api.lock(2300); api.sfx('unlock');
          say(api, '길이 이어졌어! 공이 또르르 굴러 옆 그림으로 건너가.', 3000);
          api.after(2300, () => { f.rolling = false; redo(api); api.sfx('clink'); say(api, '공이 숲의 큰 나무에 콩! 나뭇가지에서 둥근 숲 조각이 툭 떨어졌어. 그 소리에 집 창문 하나가 활짝 열리고 불이 켜졌어.', 8000, { note: '그림을 이으면' }); });
        } else if (e.l === 'house') say(api, '길끼리 높이가 안 맞아. 공이 꼼짝도 안 해.');
        redo(api);
      });
    });
    // 공
    const ho = [EX[e.l === 'house' ? 0 : 1], EY + e.yh], end = [EX[1] + 82, EY + e.yf + 298];
    const at = f.ball && !f.rolling ? end : [ho[0] + 236, ho[1] + 318], ball = add(b, 'sg-ball', `left:${at[0] - 17}px;top:${at[1] - 17}px;`, im(api, 'items/ball.webp'));
    if (f.rolling && ball.animate) ball.animate([[236, 318, 0], [300, 336, 200], [380, 342, 460], [EW, 346, 700], [EW + 60, 354, 900], [EW + 82, 361, 980]].map(([x, y, r]) => ({ transform: `translate(${x - 236}px,${y - 318}px) rotate(${r}deg)` })), { duration: 2200, easing: 'cubic-bezier(.45,.05,.7,1)', fill: 'forwards' });
    if (f.ball && !f.rolling) hot(b, '불 켜진 창문', `left:${EX[0] + 236}px;top:${EY + e.yh + 248}px;width:74px;height:72px;`, () => { api.sfx('step'); api.zoom('deep'); say(api, f.moon ? '창문 안은 이 화랑이야.' : '창문에 눈을 대자… 어? 창문 안에도 화랑이 있어!', 5000); });
  }

  /* ── 2 그림 속 그림 ── */
  function deepWidget(c, api) {
    const b = box(c, 'sg-deep'), f = api.flags;
    if (!f.deep) {
      const pic = add(b, 'sg-full', '', im(api, 'zoom/deep1.webp'));
      hot(b, '바닷가 그림', 'left:366px;top:292px;width:420px;height:392px;', () => { api.sfx('tap'); say(api, '바닷가 마을 그림이야. 창문마다 빈틈없이 덧문이 닫혀 있어서 더 들어갈 수 없어.'); });
      hot(b, '밤 그림', 'left:812px;top:292px;width:420px;height:392px;', () => { f.deep = 1; api.sfx('step'); api.lock(700); pic.style.transform = 'scale(2.6) translate(-14%, 2%)'; pic.style.opacity = 0.2; api.after(650, () => {}); api.save(); });
      if (!f.moon) hot(b, '콩알만 한 달', 'left:1108px;top:306px;width:70px;height:70px;', () => { api.sfx('nope'); say(api, '달이 콩알만 해서 손끝으로 못 집겠어. 더 가까이 가면 커질까?'); });
      return;
    }
    add(b, 'sg-full', '', im(api, 'zoom/deep2.webp'));
    if (!f.moon) { const m = hot(b, '커다란 달', 'left:960px;top:96px;width:230px;height:244px;', () => { f.moon = true; api.give('moon'); api.sfx('shine'); say(api, '가까이 오니 달이 손바닥만 해졌어. 살짝 떼니 따뜻하게 빛나!', 6000, { note: '가까이 가면 커진다' }); redo(api); }, 'sg-moon'); m.innerHTML = im(api, 'items/moon.webp'); }
    hot(b, '한 걸음 물러나기', 'left:70px;top:700px;width:210px;height:72px;', () => { f.deep = 0; api.sfx('step'); redo(api); }, 'plain-btn sg-btn').textContent = '한 걸음 뒤로';
  }

  /* ── 3·5 아홉 폭 지도 ── */
  const TN = ['light', 'house', 'forest', 'square', 'mill', 'orchard', 'hill', 'beach', 'sea'], TK = ['등대', '집', '숲', '광장', '물레방아', '과수원', '언덕', '모래밭', '바닷가 마을'];
  const WX = 396, WY = 74, TW = 268, TH = 248, W0 = [4, 6, 1, 8, -1, 0, 7, 3, 5];
  const wallOf = (f) => f.w || (f.w = W0.slice());
  const BOATS = [[6, 'M268 248L268 0'], [3, 'M268 496C290 420 420 410 440 370C460 330 470 250 536 248'], [4, 'M0 248C70 250 80 340 110 386S200 428 268 428S410 420 432 380S470 250 536 248'], [5, 'M0 248C66 250 76 330 96 370S246 420 268 496'], [8, 'M268 0L268 236']];
  function wallWidget(c, api) {
    const b = box(c, 'sg-wall'), f = api.flags, w = wallOf(f);
    const pos = (i) => [WX + (i % 3) * TW, WY + Math.floor(i / 3) * TH];
    add(b, 'sg-wallback', `left:${WX - 16}px;top:${WY - 16}px;width:${TW * 3 + 32}px;height:${TH * 3 + 32}px;`);
    w.forEach((t, i) => {
      const [x, y] = pos(i);
      if (t < 0) { hot(b, '빈칸', `left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;`, () => { const h = held(api, 'forest', '지도 조각이 들어갈 자리야.'); if (h) { w[i] = 2; api.take('forest'); api.sfx('clink'); say(api, '숲 조각이 딱 들어갔어! 이제 조각들을 서로 바꿀 수 있어.', 5000); check(); redo(api); } else if (h === false) say(api, '한 조각이 비었어. 집에서 이어지는 길이 들어갈 조각 같은데.'); }, 'sg-blank'); return; }
      const el = add(b, 'sg-tile' + (f.wall ? ' still' : ''), `left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;`, im(api, `props/t_${TN[t]}.webp`)); el.setAttribute('aria-label', TK[t] + ' 조각');
      if (f.wall) return;
      let st, X = 0, Y = 0;
      drag(api, el, (px, py, first) => { if (first) { st = [px, py]; X = Y = 0; el.style.zIndex = 5; api.sfx('tap'); return; } X = px - st[0]; Y = py - st[1]; el.style.transform = `translate(${X}px,${Y}px) scale(1.04)`; }, (moved) => {
        if (!moved) { el.style.zIndex = ''; if (api.s.sel) { held(api, '-', '먼저 지도를 다 맞춰야 해.'); return; } say(api, `${TK[t]} 조각이야. 끌어서 다른 조각과 바꿀 수 있어.`); return; }
        const j = [0, 1, 2, 3, 4, 5, 6, 7, 8].reduce((m, k) => { const p = pos(k), q = pos(m); return Math.hypot(p[0] - x - X, p[1] - y - Y) < Math.hypot(q[0] - x - X, q[1] - y - Y) ? k : m; }, i);
        if (j !== i) { [w[i], w[j]] = [w[j], w[i]]; api.sfx('clink'); check(); } redo(api);
      });
    });
    function check() { if (w.every((t, i) => t === i)) { f.wall = true; api.sfx('win'); api.burst('spark', 800, 440, 30); say(api, '길과 강과 돌담이 모두 이어졌어! 언덕의 샘에서 강물이 반짝반짝 흐르기 시작했어.', 7000, { note: '이어진 지도' }); } }
    if (!f.wall) return;
    if (f.sail) {
      const bt = add(b, 'sg-boat', '', im(api, 'items/boat.webp')); const ns = 'http://www.w3.org/2000/svg', pts = [];
      BOATS.forEach(([t, d]) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), [x, y] = pos(t); for (let k = 0; k <= 14; k++) { const q = p.getPointAtLength((L * k) / 14); pts.push({ transform: `translate(${x + q.x / 2 - 44}px,${y + q.y / 2 - 44}px)` }); } });
      if (bt.animate) bt.animate(pts, { duration: 5200, easing: 'linear', fill: 'forwards' });
      return;
    }
    w.forEach((t, i) => { const [x, y] = pos(i); hot(b, TK[t] + (t === 6 ? '의 샘' : ' 자리'), `left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;`, () => {
      const h = held(api, 'boat'); if (h === null) return;
      if (!h) { say(api, t === 6 ? '언덕 샘에서 강이 시작돼. 여기서 뭔가 띄우면 어디까지 갈까?' : t === 8 ? '강이 끝나는 바닷가 마을이야. 조그만 우체국이 보여.' : `${TK[t]} 그림이야.`); return; }
      if (t !== 6) { api.sfx('nope'); say(api, [3, 4, 5].includes(t) ? '여기서 띄우면 앞쪽 그림들을 못 거쳐. 강이 시작되는 곳에서 띄워 보자.' : '여기엔 강이 시작되는 곳이 없어. 배는 물이 솟는 데서 띄워야지.'); return; }
      f.sail = true; f.stamp = true; api.take('boat'); api.give('stamp'); api.save(); api.lock(5600); api.sfx('water'); say(api, '배가 언덕에서 광장, 물레방아, 과수원을 지나 흘러가!', 4500);
      api.after(5500, () => { f.sail = false; redo(api); api.sfx('shine'); say(api, '바닷가 우체국에 닿은 배가 손톱만 한 우표를 싣고 물길을 되돌아왔어! 그런데 너무 작아서 내 눈엔 겨우 보여.', 8000, { note: '손톱만 한 우표' }); }); redo(api);
    }); });
  }

  /* ── 4 둘째 그림: 새의 부탁 ── */
  const SHOPS = [[['water', 'house'], ['flower', 'house'], ['fire', 'house'], ['flower', 'house'], null, ['tree', 'many']], [['tree', 'many'], null, ['flower', 'house'], ['water', 'house'], ['fire', 'house'], ['flower', 'house']]];
  const DIR = ['rgt', 'lft'], SNAME = (p) => (!p ? '글자가 지워진 가게' : { waterhouse: '물과 집', flowerhouse: '꽃과 집', firehouse: '불과 집', treemany: '나무가 많은 곳' }[p.join('')]);
  function marketWidget(c, api) {
    const b = box(c, 'sg-market'), f = api.flags, v = f.mv || 0;
    add(b, 'sg-art', 'left:50px;top:150px;width:1080px;height:600px;', im(api, 'props/d_market.webp'));
    if (f.paper) { add(b, 'ts-cap', 'left:330px;top:112px;width:520px;', '새가 가볍게 고개를 숙여요.'); return; }
    SHOPS[v].forEach((p, i) => { const e = hot(b, `${i + 1}번째 가게`, `left:${64 + i * 176}px;top:${352 + [0, 14, 24, 24, 14, 0][i]}px;width:164px;height:104px;`, () => {
      const n = left(f.mJam); if (n > 0) { say(api, `새가 날개로 얼굴을 가리고 고개를 저어. ${n}초만 기다리자.`); return; }
      if (!p) { f.paper = true; api.give('boat'); api.sfx('win'); say(api, '간판이 지워진 가게에서 새가 종이 한 장을 물어다 줬어. “너에게 내가 종이를 준다”는 말이었어! 종이를 접어서 배를 만들었어.', 9000, { note: '새의 부탁' }); redo(api); return; }
      f.mJam = Date.now() + 10000; f.mv = 1 - v; api.sfx('nope');
      say(api, (p[0] === 'fire' ? '새가 “집, 불, 아니다”를 콕콕 쪼아. 여기는 아니래.' : p[0] === 'flower' ? '새가 방향 글자를 콕콕 쪼아. 꽃집이 아니라 그 옆인가 봐.' : '새가 갸우뚱해. 새의 말에 없던 가게야.') + ' 간판들이 휘리릭 자리를 바꿨어.', 7500); redo(api);
    }, 'sg-sign'); e.innerHTML = p ? p.map((g) => gl(g, 66)).join('') : '<i class="sg-rubbed"></i>'; });
    add(b, 'sg-bubble', 'left:1140px;top:64px;width:330px;height:270px;', [['you', 'me', 'paper', 'give'], ['flower', 'house', DIR[v], 'go'], ['fire', 'house', 'not']].map((r) => `<p>${r.map((g) => gl(g, 62)).join('')}</p>`).join(''));
    add(b, 'sg-legend', 'left:1140px;top:362px;width:330px;height:372px;', `<h4>재잘이 빌려준 수첩</h4>${Object.keys(GN).map((g) => `<span>${gl(g, 38)}${GN[g]}</span>`).join('')}`);
  }

  /* ── 6 셋째 그림: 상자 속 화랑 ── */
  function giftWidget(c, api) {
    const b = box(c, 'sg-gift'), f = api.flags;
    add(b, 'sg-art', 'left:230px;top:56px;width:1110px;height:740px;', im(api, 'props/d_gift.webp'));
    if (!f.rib) hot(b, '풀린 리본', 'left:1140px;top:515px;width:200px;height:240px;', () => { f.rib = true; api.give('ribbon'); api.sfx('pick'); say(api, '상자에서 풀려나온 리본 한 가닥을 얻었어. 부드럽지만 아주 질겨.', 5500); redo(api); });
    hot(b, '상자 속 방', 'left:640px;top:310px;width:400px;height:300px;', () => { if (api.s.sel) { held(api, '-', '상자 속을 가까이 보고 쓰자.'); return; } api.sfx('step'); api.zoom('tiny'); if (!f.st2) say(api, '상자 속 방이 이 화랑이랑 똑같아! 서쪽 벽의 봉투 문까지 있어. 문이 내 손바닥만 해.', 6500, { note: '상자 속 작은 화랑' }); });
  }
  function tinyWidget(c, api) {
    const b = box(c, 'sg-tiny'), f = api.flags;
    add(b, 'sg-cardbox', 'left:0;top:0;width:1600px;height:900px;');
    if (f.st2) add(b, 'sg-stamp', 'left:962px;top:320px;width:88px;height:96px;', im(api, 'items/stamp.webp'));
    hot(b, '작은 우표 자리', 'left:940px;top:300px;width:132px;height:130px;', () => {
      if (f.st2) { say(api, '작은 문에 작은 우표가 딱 붙었어.'); return; }
      const h = held(api, 'stamp', '여기는 우표를 붙이는 자리야.'); if (h === null) return;
      if (!h) { say(api, '손톱만 한 네모 자리야. 아주 작은 우표라면 꼭 맞겠어.'); return; }
      f.st2 = true; api.take('stamp'); api.sfx('clink'); api.save(); api.after(700, () => { api.sfx('door'); say(api, '작은 문에 작은 우표를 붙이자, 서쪽 벽에서 철썩! 하고 커다란 소리가 났어.', 7000, { note: '작은 방에 한 일' }); }); redo(api);
    });
    hot(b, '작은 봉투 문', 'left:480px;top:440px;width:640px;height:320px;', () => { api.sfx('tap'); say(api, '작은 봉투 문이야. 큰 문이랑 자국 하나까지 똑같아.'); });
    hot(b, '작은 책상', 'left:1180px;top:510px;width:250px;height:280px;', () => { api.sfx('tap'); say(api, '콩알만 한 책 한 권이 놓인 책상이야. 글씨가 너무 작아서 못 읽겠어. 진짜 책상에서 보자.'); });
  }

  /* ── 7 첫째 그림: 옛날에 맨 가지 ── */
  const BR = [884, 470], HF = [1345, 196], BA = (Math.atan2(HF[1] - BR[1], HF[0] - BR[0]) * 180) / Math.PI;
  const leaf = (x, y, r, s, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C5 -9 15 -15 21 -11C28 -15 36 -8 41 0C36 8 28 14 21 11C15 15 5 9 0 0ZM0 0H33" fill="${c}" stroke="#4a4a22" stroke-width="1.8"/>`;
  const limb = (now) => (now
    ? `<path d="M0 -17C90 -26 180 -4 290 -13C380 -20 450 -8 522 -4L524 4C450 6 380 -2 290 9C180 20 90 2 0 19Z" fill="#8a6a48" stroke="#3a2614" stroke-width="3.4"/><path d="M20 -4C110 -12 190 10 300 -2M60 9C130 0 200 14 260 6M330 -9Q410 -12 480 -3" fill="none" stroke="#4d3520" stroke-width="2.2"/><path d="M150 -14Q178 -44 214 -58M330 8Q352 34 392 48M420 -14Q440 -34 466 -42" fill="none" stroke="#6a4d30" stroke-width="8" stroke-linecap="round"/>${[[214, -58, -40, 1.1], [200, -52, -110, 0.9], [160, -26, -120, 0.9], [392, 48, 30, 1.1], [372, 40, 95, 0.9], [350, 26, 120, 0.8], [466, -42, -30, 1], [446, -36, -105, 0.9], [90, -18, -75, 0.9], [250, 14, 75, 1], [120, 14, 100, 0.8], [290, -14, -70, 0.9], [520, 0, 20, 1], [512, 2, 80, 0.8]].map((a, i) => leaf(...a, ['#a9b25a', '#94a24c', '#bcc06a'][i % 3])).join('')}`
    : `<path d="M0 -6Q60 -10 128 -2L128 2Q60 4 0 7Z" fill="#8fa552" stroke="#43501f" stroke-width="2.4"/>${leaf(126, 0, 0, 0.8, '#b9d36a')}${leaf(84, -4, -65, 0.7, '#a9c65c')}${leaf(58, 2, 70, 0.7, '#b9d36a')}`);
  function oakWidget(c, api) {
    const b = box(c, 'sg-oak'), f = api.flags, a = f.ang == null ? 18 : f.ang, tied = f.tied;
    add(b, 'sg-art' + (f.past ? ' past' : ''), 'left:40px;top:232px;width:900px;height:556px;', im(api, 'props/d_oak.webp'));
    const ok = tied && Math.abs(a - BA) < 5.5;
    add(b, 'sg-hiframe' + (ok && !f.past ? ' open' : ''), `left:${HF[0] - 120}px;top:${HF[1] - 95}px;width:240px;height:190px;`, ok && !f.past && !f.pen ? '' : '<i></i>');
    const ang = tied || f.past ? a : 18, tw = add(b, 'sg-limb' + (f.past ? ' twig' : ''), `left:${BR[0]}px;top:${BR[1] - 80}px;width:${f.past ? 190 : 560}px;height:160px;transform:rotate(${ang}deg);`, `<svg viewBox="0 -80 ${f.past ? 190 : 560} 160" width="${f.past ? 190 : 560}" height="160">${limb(!f.past && tied)}</svg>`);
    if (!f.past && !tied) tw.firstChild.innerHTML = `<g transform="scale(.36 .5)">${limb(true)}</g>`;
    if (tied) { const r = (a * Math.PI) / 180, x = BR[0] + Math.cos(r) * 92, y = BR[1] + Math.sin(r) * 92; add(b, 'ts-svg', 'left:0;top:0;width:1600px;height:900px;', `<svg viewBox="0 0 1600 900" width="1600" height="900" fill="none"><path d="M${x} ${y}Q${(x + 850) / 2 + 22} ${(y + 380) / 2} 846 372" stroke="#5e2a26" stroke-width="13" stroke-linecap="round"/><path d="M${x} ${y}Q${(x + 850) / 2 + 22} ${(y + 380) / 2} 846 372" stroke="#cf7f78" stroke-width="8" stroke-linecap="round"/><path d="M${x - 9} ${y - 14}q14 -12 20 4q-4 14 -20 24q-16 -10 -14 -20q2 -10 14 -8Z" fill="#cf7f78" stroke="#5e2a26" stroke-width="3"/></svg>`); }
    if (f.past) {
      let cur = a;
      tw.setAttribute('aria-label', '어린 가지');
      drag(api, tw, (x, y, first) => { if (first) return; cur = Math.max(-88, Math.min(55, (Math.atan2(y - BR[1], x - BR[0]) * 180) / Math.PI)); tw.style.transform = `rotate(${cur}deg)`; }, (moved) => {
        const h = held(api, 'ribbon', '가지를 붙들어 맬 만한 건 아니야.'); if (h === null) return;
        if (h) { f.tied = true; f.ang = a; api.take('ribbon'); api.sfx('combine'); say(api, '여린 가지에 리본을 묶었어. 이제 가지를 끌어다 놓으면 그 자리에 그대로 있어.', 6500, { note: '리본으로 맨 어린 가지' }); redo(api); return; }
        if (!moved) { say(api, tied ? '리본이 가지를 붙들고 있어. 끌면 다시 맬 수 있어.' : '갓 돋은 어린 가지야. 낭창낭창 잘 휘어.'); return; }
        if (!tied) { tw.style.transition = 'transform .5s cubic-bezier(.3,1.9,.5,1)'; tw.style.transform = 'rotate(18deg)'; api.sfx('nope'); say(api, '손을 놓으니 휙 돌아가 버려. 붙들어 맬 게 있으면 좋겠어.', 5500); return; }
        f.ang = cur; api.sfx('clink'); redo(api);
      });
    } else if (tied) hot(b, '굵은 가지', `left:${BR[0] + 20}px;top:${BR[1] - 60}px;width:150px;height:120px;`, () => { api.sfx('nope'); say(api, ok ? '가지가 자라 높은 액자의 문을 밀어 열었어!' : a < BA ? '가지가 너무 위로 자라 천장에 닿았어. 이제는 굵어서 꿈쩍도 안 해.' : '가지가 높은 액자 밑으로 지나가 버렸어. 이제는 굵어서 꿈쩍도 안 해.', 6000); });
    else hot(b, '잔가지', `left:${BR[0]}px;top:${BR[1] - 60}px;width:170px;height:130px;`, () => { api.sfx('nope'); say(api, '가지가 옆으로 굳어서 꿈쩍도 안 해. 어린 가지였을 때라면 휘었을 텐데.'); });
    hot(b, '유리문 액자', `left:${HF[0] - 120}px;top:${HF[1] - 95}px;width:240px;height:190px;`, () => {
      if (f.pen) { say(api, '텅 빈 액자야.'); return; }
      if (!ok || f.past) { api.sfx('nope'); say(api, '너무 높아서 손이 안 닿아. 유리 문이 달린 액자 속에 뭔가 길쭉한 게 들어 있어. 사다리는 레일만 남았어.', 6000); return; }
      f.pen = true; api.give('pencil'); api.sfx('pick'); say(api, '가지를 따라 연필 한 자루가 또르르 굴러 내려왔어. 자루에 잇자국이 두 가지야. 둘이 같이 쓰던 연필이구나.', 7500, { note: '둘이 쓰던 연필' }); redo(api);
    });
    if (ok && !f.past && !f.pen) add(b, 'sg-penin', `left:${HF[0] - 50}px;top:${HF[1] - 50}px;width:90px;`, im(api, 'items/pencil.webp'));
    const sw = hot(b, '덧문', 'left:560px;top:98px;width:330px;height:86px;', () => { f.past = !f.past; api.sfx('door'); api.flash(f.past ? '#e9f3c0' : '#f4e3c4', 380); redo(api); if (f.past) say(api, '그림 속이 옛날로 돌아갔어. 맨 끝 가지가 갓 돋은 새순이야.'); else if (tied) say(api, ok ? '옛날에 매어 둔 어린 가지가 굵게 자라 액자 밖으로 뻗었어. 높은 액자에 닿았어!' : '매어 둔 쪽으로 가지가 굵게 자랐어. 그런데 높은 액자에는 안 닿아.', 6500); }, 'sg-switch'); sw.innerHTML = `<b class="${f.past ? 'on' : ''}">옛날</b><b class="${f.past ? '' : 'on'}">지금</b>`;
  }

  /* ── 8 넷째 그림: 이사 가던 밤 ── */
  const face = (h, m) => { const a = ((h % 12) + m / 60) * 30; let t = ''; for (let i = 0; i < 12; i++) t += `<path d="M0 -44V${i % 3 ? -38 : -33}" transform="rotate(${i * 30})" stroke="#3a220d" stroke-width="${i % 3 ? 2 : 4}"/>`; return `<svg viewBox="-54 -54 108 108" width="108" height="108"><circle r="50" fill="#fdf3d6" stroke="#5a3818" stroke-width="6"/>${t}<path d="M-3 5L0 -25L3 5Z" transform="rotate(${a})" fill="#1f1208" stroke="#1f1208" stroke-width="2.5"/><path d="M-2 7L0 -40L2 7Z" transform="rotate(${m * 6})" fill="#6b2a1c" stroke="#6b2a1c" stroke-width="1.5"/><circle r="4" fill="#1f1208"/></svg>`; };
  const CARD = { // 진짜 순서: a c b d f e
    a: [6, 0, '현관', '수레가 여관 앞에 멈췄어요.'], c: [7, 0, '현관', '아이가 종이와 잉크를 빌려 갔어요.'], b: [6, 30, '식당', '아이가 편지를 다 쓰고 봉투를 붙였어요.'],
    d: [8, 0, '현관', '아이가 다람쥐에게 봉투를 맡겼어요.'], f: [8, 30, '현관', '아이가 수레에 올라 손을 흔들었어요.'], e: [7, 45, '식당', '수레 등불이 언덕을 넘어갔어요.'],
  };
  const TALE = 'acbdfe';
  function nightWidget(c, api) {
    const b = box(c, 'sg-night'), f = api.flags, art = add(b, 'sg-art' + (f.lit ? ' far' : ' dark'), 'left:190px;top:80px;width:1210px;height:660px;', im(api, 'props/d_night.webp'));
    if (!f.lit) {
      hot(b, '달이 지워진 하늘', 'left:190px;top:80px;width:1210px;height:660px;', () => { const h = held(api, 'moon', '캄캄한 하늘에 걸 만한 건 아니야.'); if (h) { f.lit = true; api.take('moon'); api.sfx('shine'); api.flash('#fff0b8', 700); say(api, '달을 걸자 안개 낀 밤이 환해졌어. 손님들이 기억하는 그날 밤 여섯 장면이 떠올랐어. 순서가 뒤죽박죽이야.', 8000, { note: '이사 가던 밤' }); redo(api); } else if (h === false) say(api, '너무 캄캄해서 아무것도 안 보여. 하늘에 둥글게 지운 자국이 있어. 달이 있던 자리인가 봐.', 6000, { note: '달 없는 밤 그림' }); }); return;
    }
    add(b, 'sg-moonup', 'left:470px;top:98px;width:92px;height:98px;', im(api, 'items/moon.webp'));
    add(b, 'sg-same', 'left:62px;top:86px;width:310px;height:128px;', `${face(10, 0)}<p>여관 현관 시계<br><em>아침마다 맞춘다</em></p>`); add(b, 'sg-same', 'left:1126px;top:86px;width:340px;height:128px;', `${face(9, 0)}<p>여관 식당 시계<br><em>현관과 같은 때</em></p>`);
    const o = f.ord || (f.ord = 'debfac'.split('')), at = (i) => [66 + (i % 3) * 472, 236 + Math.floor(i / 3) * 252];
    o.forEach((k, i) => {
      const [x, y] = at(i), d = CARD[k]; add(b, 'sg-slotn', `left:${x}px;top:${y}px;width:456px;height:238px;`);
      const el = add(b, 'sg-card' + (f.tale ? ' still' : ''), `left:${x}px;top:${y}px;width:456px;height:238px;`, `<b>${i + 1}</b><div>${face(d[0], d[1])}<small>${d[2]} 시계</small></div><p>${d[3]}</p>`); el.setAttribute('aria-label', '장면 ' + k);
      if (f.tale) return; let st, X = 0, Y = 0;
      drag(api, el, (px, py, first) => { if (first) { st = [px, py]; X = Y = 0; el.style.zIndex = 5; api.sfx('tap'); return; } X = px - st[0]; Y = py - st[1]; el.style.transform = `translate(${X}px,${Y}px) rotate(1.5deg)`; }, (moved) => {
        if (!moved) { el.style.zIndex = ''; return; }
        const j = [0, 1, 2, 3, 4, 5].reduce((m, q) => { const p = at(q), r = at(m); return Math.hypot(p[0] - x - X, p[1] - y - Y) < Math.hypot(r[0] - x - X, r[1] - y - Y) ? q : m; }, i);
        o.splice(j, 0, o.splice(i, 1)[0]); api.sfx('clink'); redo(api);
      });
    });
    if (f.tale) return;
    hot(b, '이야기 돌려 보기', 'left:640px;top:158px;width:320px;height:66px;', () => {
      const n = left(f.tJam); if (n > 0) { say(api, `그림이 아직 흔들려. ${n}초만 기다리자.`); return; }
      if (o.join('') === TALE) { f.tale = true; api.sfx('win'); api.burst('spark', 800, 420, 24); say(api, '장면들이 차례로 움직였어! 편지는 떠나는 아이가 봄에게 쓴 거였어. 다람쥐가 맡았는데 끝내 못 전했던 거야. 봄은 그걸 몰랐어.', 9500, { note: '그날 밤의 진짜 순서' }); redo(api); return; }
      f.tJam = Date.now() + 10000; api.sfx('nope'); const p = (k) => o.indexOf(k);
      say(api, p('b') < p('c') ? '이야기가 덜컥 멈췄어. 종이와 잉크를 빌리기도 전에 편지를 다 썼다고?' : p('d') < p('b') ? '이야기가 덜컥 멈췄어. 봉투를 붙이기도 전에 맡겼다고?' : p('e') < p('f') || p('e') < p('d') ? '이야기가 덜컥 멈췄어. 수레가 벌써 언덕을 넘었는데 아이가 아직 여관에 있다고?' : '이야기가 덜컥 멈췄어. 앞뒤가 안 맞는 장면이 있어.', 7000); redo(api);
    }, 'plain-btn sg-btn').textContent = '이야기 돌려 보기';
  }

  /* ── 9 네 그림 뒷면 ── */
  const BK = [[null, 'sun'], ['sun', 'heart'], ['heart', 'many'], ['many', null]], BKX = 200, BKW = 300, BKY = 230, BKH = 340;
  function backWidget(c, api) {
    const b = box(c, 'sg-back'), f = api.flags, st = f.bk || (f.bk = [[2, 1], [0, 0], [3, 1], [1, 0]]); // [그림, 거꾸로?] 왼쪽부터
    add(b, 'sg-table', 'left:150px;top:180px;width:1300px;height:440px;');
    st.forEach(([k, r], i) => {
      const el = add(b, 'sg-bcard' + (f.name1 ? ' still' : ''), `left:${BKX + i * BKW}px;top:${BKY}px;width:${BKW}px;height:${BKH}px;`, `<div style="transform:rotate(${r * 180}deg)"><span style="left:-100px">${BK[k][0] ? gl(BK[k][0], 200, '#7a4a3a', 7) : ''}</span><span style="left:${BKW - 100}px">${BK[k][1] ? gl(BK[k][1], 200, '#7a4a3a', 7) : ''}</span></div>`); el.setAttribute('aria-label', `뒷면 ${k + 1}`);
      if (f.name1) return; let s0, X = 0;
      drag(api, el, (px, py, first) => { if (first) { s0 = px; X = 0; el.style.zIndex = 5; return; } X = px - s0; el.style.transform = `translateX(${X}px) scale(1.02)`; }, (moved) => {
        if (moved) { const j = Math.max(0, Math.min(3, Math.round(i + X / BKW))); [st[i], st[j]] = [st[j], st[i]]; } else st[i][1] = 1 - r;
        api.sfx(moved ? 'clink' : 'dial');
        if (st.every((q, z) => q[0] === z && !q[1])) { f.name1 = true; api.sfx('win'); api.burst('spark', 800, 400, 26); say(api, '반쪽 무늬들이 이어졌어! 앞에는 햇살이 뻗은 동그라미, 뒤에는 ‘많다’. 두 글자를 합쳐 한 이름을 썼나 봐.', 8500, { note: '뒷면의 비밀 글자' }); }
        redo(api);
      });
    });
    add(b, 'ts-cap', 'left:420px;top:90px;width:760px;', f.name1 ? '이어진 글자 둘: 햇살 동그라미 + 많다' : '끌면 자리를 바꾸고, 톡 누르면 거꾸로 돌아가요.');
  }

  /* ── 10 표지에 이름 쓰기 ── */
  const SY = ['봄', '울', '여', '가', '해', '름', '겨', '을'], NX = 545, NY = 520, NW = 520, NH = 140;
  function coverWidget(c, api) {
    const b = box(c, 'sg-cover'), f = api.flags;
    add(b, 'sg-ttl', 'left:420px;top:230px;width:780px;', '우리 둘의 종이 문');
    add(b, 'sg-who', 'left:560px;top:330px;width:500px;', `<b>봄</b>${gl('flower', 78, '#7a4a3a', 8)}${gl('many', 78, '#7a4a3a', 8)}`);
    if (f.named) { add(b, 'sg-who done', 'left:540px;top:500px;width:540px;', `<b>여름</b>${gl('sun', 78, '#7a4a3a', 8)}${gl('many', 78, '#7a4a3a', 8)}`); return; }
    if (!f.write) {
      hot(b, '지운 자국', 'left:510px;top:540px;width:600px;height:96px;', () => {
        const h = held(api, 'pencil', '이걸로는 글씨를 쓸 수 없어.'); if (h === null) return;
        if (!h) { say(api, '이름을 문질러 지운 자국이야. 봄 이름 곁에는 비밀 글자가 둘 있어. ‘꽃’과 ‘많다’. 꽃이 많은 때… 그래서 봄이구나.', 7500, { note: '표지의 봄' }); return; }
        if (!f.name1) { api.sfx('nope'); say(api, '연필은 있는데, 무슨 이름인지 아직 몰라. 벽에 걸린 네 그림이 알고 있을 것 같아.', 5500); return; }
        f.write = 1; f.syl = []; api.take('pencil'); api.sfx('scrape'); say(api, '지운 자리에 이름을 다시 써 주자. 봄처럼, 비밀 글자 둘이 뜻하는 이름이야.', 6500); redo(api);
      }); return;
    }
    if (f.write === 1) {
      const q = f.syl || [];
      [0, 1].forEach((i) => add(b, 'sg-syl slot', `left:${690 + i * 120}px;top:528px;width:104px;height:112px;`, q[i] || ''));
      SY.forEach((t, i) => hot(b, '글자 ' + t, `left:1392px;top:${66 + i * 84}px;width:78px;height:76px;`, () => {
        const n = q.concat(t); api.sfx('tap'); f.syl = n; if (n.length < 2) { redo(api); return; }
        const w = n.join('');
        if (w === '여름') { f.write = 2; f.syl = []; api.sfx('shine'); say(api, '여름! 맞아, 해가 가장 많은 때야. 연필로 지운 자국 위를 살살 문질러 이름을 되살리자.', 7000, { note: '되찾은 이름' }); } else { f.syl = []; api.sfx('nope'); say(api, ['가을', '겨울'].includes(w) ? `${w}? 일 년 중에 해가 제일 많은 때는 아니야.` : `‘${w}’은 아닌 것 같아. 봄처럼 계절에서 따온 이름일까?`, 5500); }
        redo(api);
      }, 'sg-syl').textContent = t);
      return;
    }
    if (b.querySelector('canvas')) return;
    const cv = document.createElement('canvas'); cv.width = NW; cv.height = NH; cv.className = 'sg-trace'; cv.setAttribute('aria-label', '이름 쓸 자리'); cv.style.cssText = `left:${NX}px;top:${NY}px;width:${NW}px;height:${NH}px;`; b.appendChild(cv);
    const pen = add(b, 'sg-pen', `left:${NX + NW + 10}px;top:${NY - 40}px;`, im(api, 'items/pencil.webp')), g = cv.getContext('2d'), m = document.createElement('canvas'); m.width = NW; m.height = NH; const mg = m.getContext('2d'); if (!g || !mg) return;
    const font = '700 128px ' + (getComputedStyle(document.documentElement).getPropertyValue('--f-title').trim() || 'serif');
    const paint = () => { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, NW, NH); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#33303a'; g.fillText('여름', NW / 2, NH / 2 + 4); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = 0.13; g.fillText('여름', NW / 2, NH / 2 + 4); g.globalAlpha = 1; };
    paint(); const seen = new Set(); let last = null, t = 0;
    drag(api, cv, (sx, sy, first) => {
      const x = sx - NX, y = sy - NY; pen.style.left = sx - 8 + 'px'; pen.style.top = sy - 150 + 'px'; if (first || !last) last = [x, y];
      mg.lineCap = 'round'; mg.lineWidth = 52; mg.strokeStyle = '#000'; mg.beginPath(); mg.moveTo(last[0], last[1]); mg.lineTo(x + 0.1, y); mg.stroke();
      const n = Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1]) / 12)); for (let i = 0; i <= n; i++) { const px = last[0] + ((x - last[0]) * i) / n, py = last[1] + ((y - last[1]) * i) / n; if (px > 130 && px < 390 && py > -10 && py < NH + 10) seen.add(Math.floor(px / 26) + ',' + (py > NH / 2 ? 1 : 0)); }
      last = [x, y]; paint(); if (t++ % 8 === 0) api.sfx('scrape');
      if (!f.named && seen.size >= 17) { f.named = true; f.write = 0; api.save(); api.lock(1600); api.after(900, () => { api.sfx('win'); api.flash('#ffe27a', 900); api.burst('confetti', 800, 430, 60); say(api, '“봄, 여름.” 두 이름이 나란히 놓이자 종이에서 햇빛 같은 색이 번져 나왔어! 봉투에도 이름이 돌아왔어.', 8500, { note: '봄과 여름' }); }); }
    }, () => { last = null; });
  }

  /* ── 느지 ── */
  const four = (f) => !!(f.pen && f.paper && f.st2 && f.tale);
  function neuji(api) {
    const f = api.flags; f.met = true; const L = (t, n) => say(api, t, 8500, Object.assign({ who: 'ne' }, n ? { note: n } : {}));
    if (f.open) { L('“색이… 다… 돌아왔네요. 어서… 편지를… 따라가 보세요.”'); return; }
    if (f.named) { L('“여름… 그래요, 여름이었어요. 이제 봉투를… 봉투 문에… 부쳐 주세요.”'); return; }
    if (f.name1) { L('“해가… 많다? 봄 이름은… 표지에 어떻게 적혀 있었죠? 책상 위 책을… 보세요.”'); return; }
    if (four(f)) { L('“네 그림이… 모두 깨어났군요. 아이들은 늘… 그림 뒷면에… 비밀을 적곤 했지요.”', '그림의 뒷면'); return; }
    const T = [['“어서… 오세요. 이름 하나가… 지워진 날부터… 화랑의 색이… 다 빠졌어요.”', '느지 관장'], ['“여기 그림은요… 가장자리를 이으면… 물건이 옆 그림으로… 건너간답니다.”', '화랑의 규칙'], ['“손님이 가져온 네 그림이… 동쪽 벽에 걸렸어요. 저마다… 그 방에서 배운 대로… 해 달래요.”', '동쪽 벽의 네 그림']];
    L(...T[(f.tn || 0) % 3]); f.tn = (f.tn || 0) + 1;
  }

  const LAMP = (id, x, y) => H(id, [x, y, 95, 110], '벽 등', '등불 빛까지 연필로 그린 것 같아. 만지니 따뜻해.');
  const DR = [['oak', 371, '첫 번째 그림', '덧문이 달린 나무 그림'], ['market', 600, '두 번째 그림', '장터 그림'], ['gift', 829, '세 번째 그림', '선물 상자 그림'], ['night', 1057, '네 번째 그림', '밤 그림']];
  const pal = (id, img, x, y, w, h) => ({ id, img, x, y, w, h, cls: 'ts-fit gm-foot' + (id === 'p4' ? ' sg-warm' : ''), show: (s) => !!F(s).open });

  Engine.registerRoom({
    id: 'summergallery', chapter: '25장', title: '여름의 화랑', assets: 'assets/rooms/summergallery/',
    sky: ['assets/rooms/summergallery/bg/north.webp', 'assets/rooms/summergallery/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'], start: 'north', hintWait: 50, isLit: () => true, ambient: (s) => (F(s).named ? 'garden' : 'attic'),
    guide: { name: '느지', img: 'assets/rooms/summergallery/props/ne_sad.webp' },
    intro: '하얀 화랑에 들어서자 가방 속 그림 네 장이 날아가 벽에 걸렸어. 그런데 여기는 온통 연필 밑그림뿐이야. 색이 하나도 없어.',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i); f.rolling = false; f.sail = false; f.deep = 0;
      if (!f.sent && !has('envelope')) fix.give('envelope');
      if (f.ball && !has('forest') && !wallOf(f).includes(2)) fix.give('forest');
      if (f.moon && !f.lit && !has('moon')) fix.give('moon');
      if (f.paper && !f.stamp && !has('boat')) fix.give('boat');
      if (f.stamp && !f.st2 && !has('stamp')) fix.give('stamp');
      if (f.rib && !f.tied && !has('ribbon')) fix.give('ribbon');
      if (f.pen && !f.write && !f.named && !has('pencil')) fix.give('pencil');
      if (f.named && !f.write) f.write = 0;
    },

    items: {
      envelope: { name: '낡은 봉투', img: 'items/envelope.webp', desc: '받는 사람은 “봄”. 보낸 사람 이름은 지워졌어. 아직 한 번도 안 뜯은 편지야.' },
      forest: { name: '숲 지도 조각', img: 'props/t_forest.webp', desc: '왼쪽으로 길 하나가 나 있고, 나머지 세 쪽은 돌담이야.' },
      moon: { name: '손바닥만 한 달', img: 'items/moon.webp', desc: '그림 속에서 떼어 온 달. 어두운 곳을 환하게 비추겠어.' },
      boat: { name: '종이배', img: 'items/boat.webp', desc: '새가 준 종이로 접은 배. 물에 띄우면 어디까지 갈까?' },
      stamp: { name: '손톱만 한 우표', img: 'items/stamp.webp', desc: '해바라기 우표. 너무너무 작아서 큰 문에는 어림도 없겠어.' },
      ribbon: { name: '리본 한 가닥', img: uri(100, 100, '<path d="M14 70C4 40 40 22 56 38C74 56 44 78 34 58C26 40 66 12 88 30L82 42L94 48C78 40 62 48 58 62C52 84 24 92 14 70Z" fill="#cf7f78" stroke="#5e2a26" stroke-width="3.4" stroke-linejoin="round"/><path d="M22 66C18 46 44 34 52 44M42 58C40 44 66 26 82 34" fill="none" stroke="#efb5ac" stroke-width="3" stroke-linecap="round"/>'), desc: '선물 상자에서 풀려나온 리본. 뭔가를 묶어 두기 좋아.' },
      pencil: { name: '둘이 쓰던 연필', img: 'items/pencil.webp', desc: '잇자국이 두 가지인 연필. 지운 것도 다시 쓸 수 있어.' },
    },
    combos: [{ a: 'envelope', b: 'stamp', say: '봉투에 붙이기엔 우표가 너무 작아. 이 우표에 꼭 맞는 작은 문이 있을지도 몰라.' }, { a: 'envelope', b: 'pencil', say: '보낸 사람 이름을 써 주고 싶은데, 책 표지에 먼저 이름이 돌아와야 해.' }, { a: 'ribbon', b: 'pencil', say: '연필을 예쁘게 묶을 때가 아니야.' }],

    views: {
      north: {
        name: '지도 벽', bg: (s) => (F(s).wall ? 'bg/north_c.webp' : 'bg/north.webp'),
        objects: [
          ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ id: 'cell' + i, img: (s) => { const t = (F(s).w || W0)[i]; return t < 0 ? '' : 'props' + '/t_' + TN[t] + '.webp'; }, show: (s) => (F(s).w || W0)[i] >= 0, x: [597, 739, 880][i % 3], y: [239, 372, 501][Math.floor(i / 3)], w: 124, h: 114, cls: 'sg-cell' })),
          H('wallN', [545, 195, 510, 465], '아홉 폭 지도', null, { click: (api) => { api.sfx('step'); api.zoom('wall'); if (!api.flags.wall) say(api, '그림 조각마다 가장자리에 길, 강, 돌담이 있어. 뒤죽박죽이라 아무것도 안 이어져.', 6500, { note: '아홉 폭 지도' }); }, wrong: '지도를 가까이 보고 쓰자.' }),
          LAMP('lampA', 295, 310), LAMP('lampB', 1205, 310),
          H('sky', [470, 5, 660, 110], '천장 창', (s) => (F(s).wall ? '파란 하늘이 쨍해. 매미 소리도 들리는 것 같아.' : '하늘까지 연필로 그려 놓았어.')),
          H('benchN', [465, 715, 670, 130], '긴 의자', '의자 밑에 조그맣게 새긴 글씨가 있어. “여기는 우리 둘 자리.” 한 이름은 봄, 하나는 지워졌어.'),
          H('postN', [245, 170, 60, 130], '기둥', '손으로 쓸어 보니 연필 가루가 묻어나.'), H('panelN', [30, 670, 210, 110], '벽 아래 판자', '판자 결을 하나하나 정성껏 그렸어.'), H('floorN', [60, 800, 380, 70], '마룻바닥', '걸을 때마다 사각사각, 종이 밟는 소리가 나.'),
          ...[['ne', 'sg-pale', (f) => !f.wall && !f.name1 && !f.named, 'props/ne_sad.webp'], ['neW', 'sg-warm', (f) => (f.wall || f.name1) && !f.named, 'props/ne_wow.webp'], ['neH', 'sg-warm', (f) => f.named && !f.open, 'props/ne_happy.webp']].map(([id, c, on, img]) => ({ id, img, x: 1110, y: 455, w: 330, h: 400, cls: 'ts-fit gm-foot ' + c, show: (s) => !!on(F(s)), label: '느지', click: neuji, wrong: '“그건… 제 것이… 아니에요…”' })),
        ],
      },
      east: {
        name: '네 그림', bg: (s) => (four(F(s)) ? 'bg/east_c.webp' : 'bg/east.webp'), navY: 700,
        objects: [
          ...DR.map(([n, x]) => ({ id: 'dr' + n, img: 'props' + '/d_' + n + '.webp', x, y: 442, w: 176, h: 146, cls: 'ts-fit sg-hang' + (n === 'night' ? ' sg-nt' : '') })),
          { id: 'limb', img: uri(330, 260, `<g transform="translate(10 238) rotate(-38) scale(.6)">${limb(true)}</g>`), x: 506, y: 232, w: 300, h: 236, show: (s) => !!F(s).pen },
          ...DR.map(([n, x, label, look]) => H('hit' + n, [x - 12, 428, 200, 174], label, null, { wrong: '그림을 가까이 보고 쓰자.', click: (api) => { const f = api.flags; api.sfx('step'); if (four(f)) { api.zoom('backs'); if (!f.name1) say(api, '네 그림을 떼어 뒤집어 보니 뒷면마다 반쪽짜리 무늬가 있어.', 5500, { note: '그림 뒷면의 반쪽 무늬' }); return; } api.zoom(n); if (!f['v_' + n]) { f['v_' + n] = true; say(api, { oak: '두 아이가 나란히 앉은 그림이야. 그림 위에 작은 덧문이 달렸네. ‘옛날’과 ‘지금’?', market: '등불 장터 그림이야. 새 한 마리가 비밀 글자로 말을 걸어. 가게를 하나 골라 달라는 것 같아.', gift: '선물 상자 그림이야. 뚜껑이 열려 있고, 안에 아주 작은 방이 보여.', night: '안개 낀 밤, 여관 앞에 수레가 서 있어. 너무 캄캄해.' }[n], 7000); } } })),
          H('high', [700, 190, 200, 140], '높은 액자', null, { click: (api) => { api.sfx('nope'); say(api, api.flags.pen ? '나뭇가지가 뻗어 올라가 액자 문을 열어 놓았어.' : '아주 높이 걸린 작은 액자야. 손이 안 닿아. 바로 아래 첫 번째 그림 속 나무가 조금만 더 자라면 닿을 텐데.', 6500, { note: '높이 걸린 액자' }); }, wrong: '너무 높아서 안 닿아.' }),
          H('rail', [385, 338, 830, 45], '사다리 레일', '사다리는 없고 레일만 남았어. 누가 사다리까지 지웠나 봐.'),
          LAMP('lampC', 130, 325), LAMP('lampD', 1350, 325), H('benchE', [465, 715, 670, 130], '긴 의자', '앉아서 그림 네 장을 한눈에 볼 수 있어. 나란히 붙여 건 데는 까닭이 있겠지?'), H('skyE', [470, 5, 660, 110], '천장 창', '구름이 연필 자국처럼 흘러가.'),
        ],
      },
      south: {
        name: '이젤', bg: (s) => (F(s).moon ? 'bg/south_c.webp' : 'bg/south.webp'),
        objects: [
          { id: 'picL', img: (s) => 'props' + '/p_' + (F(s).ez || { l: 'forest' }).l + '.webp', x: 334, y: 424, w: 188, h: 200, cls: 'sg-cell sg-tiltL' }, { id: 'picR', img: (s) => 'props' + '/p_' + (F(s).ez || { r: 'house' }).r + '.webp', x: 607, y: 424, w: 188, h: 200, cls: 'sg-cell sg-tiltL' },
          H('easel', [318, 310, 500, 330], '이젤의 두 그림', null, { zoom: 'easels', wrong: '그림을 가까이 보고 쓰자.' }),
          H('winS', [835, 210, 375, 350], '정원 창', '여름 정원이야. 여기만 색이 조금 남아 있어. 누가 제일 좋아하던 풍경일까?'),
          H('tubes', [1030, 625, 220, 45], '물감', '물감이 모두 바싹 말랐어. 뚜껑에 “노랑은 네 거, 파랑은 내 거”라고 적혀 있어.'),
          H('eraser', [1258, 625, 80, 45], '지우개', '귀퉁이가 닳은 지우개야. 가루에서 연필 냄새가 나. 이걸로 이름을 지웠구나. 아주 속상했나 봐.'),
          H('legS', [330, 650, 480, 170], '이젤 다리', '이젤 두 개가 딱 붙어 있어. 나란히 앉아 그렸나 봐.'), H('tableS', [975, 685, 430, 140], '물감 탁자', '탁자 모서리에 작은 손자국 두 개가 찍혀 있어. 크기가 똑같아.'),
          LAMP('lampE', 125, 300), LAMP('lampF', 1360, 300), H('skyS', [470, 5, 660, 110], '천장 창', '햇살이 비스듬히 내려와.'),
        ],
      },
      west: {
        name: '봉투 문', bg: (s) => (F(s).open ? 'bg/west_open.webp' : 'bg/west.webp'),
        objects: [
          { id: 'bigst', img: 'items/stamp.webp', x: 962, y: 320, w: 88, h: 96, cls: 'sg-bigst', show: (s) => !!F(s).st2 && !F(s).open }, { id: 'bigst2', img: 'items/stamp.webp', x: 955, y: 308, w: 62, h: 66, cls: 'sg-bigst', show: (s) => !!F(s).open },
          H('door', [470, 265, 660, 515], '봉투 문', null, {
            click: (api) => { const f = api.flags; if (f.open) { api.win(); return; } api.sfx('locked'); say(api, !f.st2 ? '커다란 봉투 모양 문이야. 우표 자리가 비었고, 도장으로 꼭 봉해져 있어. 우표 없는 편지는 못 가지.' : !f.named ? '우표는 붙었는데 문이 안 열려. 보낸 사람 이름이 없는 편지라서 그런가 봐.' : '이름도 우표도 다 있어. 이제 편지를 부치면 돼.', 6500, f.st2 ? {} : { note: '봉투 모양 문' }); },
            use: {
              stamp: (api) => { api.sfx('nope'); say(api, '문은 집채만 한데 우표는 손톱만 해. 붙여 봐도 티도 안 나. 이 우표에 맞는 작은 문이 있으면…', 6500); },
              envelope: (api) => { const f = api.flags; if (!f.st2 || !f.named) { api.sfx('nope'); say(api, !f.named ? '보낸 사람 이름이 지워진 편지는 부칠 수 없어. 이름을 먼저 찾아 주자.' : '우표가 있어야 부칠 수 있어.', 5500); return; } f.sent = true; f.open = true; api.take('envelope'); api.save(); api.sfx('door'); api.flash('#fff3c0', 900); api.burst('confetti', 800, 420, 70); say(api, '봄에게, 여름이가. 봉투가 문틈으로 스르르 들어가자 문이 편지처럼 활짝 펼쳐졌어! 친구들이 배웅하러 왔어.', 9000); },
            },
          }),
          H('deskW', [1165, 505, 280, 310], '책상 위 책', null, { zoom: 'cover', wrong: '책을 가까이 보고 쓰자.', show: (s) => !F(s).open }),
          LAMP('lampG', 325, 310), LAMP('lampH', 1225, 310), H('skyW', [470, 5, 660, 110], '천장 창', '빛이 봉투 문으로 곧장 떨어져.'), H('postW', [245, 170, 60, 130], '기둥', '기둥에 키를 잰 자국이 두 줄 나란히 있어. 둘이 거의 똑같이 컸구나.'), H('panelW', [30, 670, 260, 110], '벽 아래 판자', '판자 틈에 해바라기 씨 하나가 끼어 있어.'), H('floorW', [500, 795, 220, 60], '마룻바닥', '문 앞 마루만 반질반질해. 누가 오래 서서 기다렸나 봐.'),
          pal('p1', 'assets/rooms/twoseasons/props/old_joy.webp', 50, 560, 190, 300), pal('p2', 'assets/rooms/foginn/props/po_happy.webp', 235, 590, 220, 270), pal('p3', 'assets/rooms/magicbox/props/yori_bow.webp', 1110, 580, 200, 280), pal('p4', 'props/ne_happy.webp', 1240, 535, 240, 325),
        ],
      },
    },

    zooms: {
      easels: { bg: 'zoom/easels.webp', dimLit: 0, widget: still(easelWidget) }, deep: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(deepWidget) }, wall: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(wallWidget) },
      oak: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(oakWidget) }, market: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(marketWidget) }, gift: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(giftWidget) }, tiny: { bg: 'bg/west.webp', dimLit: 0, widget: still(tinyWidget) },
      night: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(nightWidget) }, backs: { bg: 'zoom/desk.webp', dimLit: 0, widget: still(backWidget) }, cover: { bg: 'zoom/cover.webp', dimLit: 0, widget: still(coverWidget) },
    },

    hints(s) {
      const f = s.flags;
      if (f.open) return { key: 'out', steps: ['편지가 길을 떠났어요!', '서쪽이에요.', '활짝 펼쳐진 봉투 문을 누르세요.'] };
      if (f.named) return { key: 'send', steps: ['이름도 우표도 갖춰졌어요.', '가방 속 봉투를 부칠 차례예요.', '봉투를 들고 서쪽 봉투 문을 누르세요.'] };
      if (f.write === 2) return { key: 'trace', steps: ['이름을 되살릴 차례예요.', '표지의 지운 자국 위를 연필로 문지르세요.', '흐린 글씨가 다 진해질 때까지 왼쪽에서 오른쪽으로 여러 번 문지르세요.'] };
      if (f.name1) return { key: 'name', steps: ['서쪽 책상 위 책 표지에는 봄의 이름이 ‘꽃+많다’로 적혀 있어요.', '꽃이 많은 때가 봄이라면, 해가 많은 때는 언제일까요?', '표지의 지운 자국에 연필을 쓰고 ‘여’, ‘름’을 고르세요.'] };
      if (four(f)) return { key: 'backs', steps: ['네 그림이 모두 깨어났어요. 뒷면을 보세요.', '반쪽 무늬가 서로 맞닿게 놓고, 거꾸로 된 장은 톡 눌러 돌리세요. 빈 가장자리는 양 끝이에요.', '무늬가 왼쪽부터 햇살 동그라미, 하트, 작은 동그라미 셋이 되게 이으세요.'] };
      if (!f.ball) return { key: 'ball', steps: ['이젤의 두 그림에는 끊긴 길이 있어요.', '집 그림의 길은 오른쪽으로 나가고, 숲 그림의 길은 왼쪽에서 들어와요.', '집을 왼쪽, 숲을 오른쪽에 놓고, 숲을 아래로 두 칸쯤 내려 길 높이를 맞추세요.'] };
      if (!f.wall) return { key: 'wall' + (wallOf(f).includes(2) ? 1 : 0), steps: ['맨 바깥 둘레는 모두 돌담이에요. 돌담이 두 쪽 이상인 조각이 모서리에 와요.', '집과 숲은 길로 이어져요. 강은 언덕에서 시작해 바닷가 마을에서 끝나요.', '윗줄 등대, 집, 숲. 가운뎃줄 광장, 물레방아, 과수원. 아랫줄 언덕, 모래밭, 바닷가 마을이에요.'] };
      if (!f.paper) return { key: 'paper', steps: ['동쪽 두 번째 그림의 새가 비밀 글자로 부탁해요. 옆에 재잘의 수첩이 있어요.', '첫 줄은 “너에게 내가 종이를 준다”, 셋째 줄은 “불 집은 아니다”예요. 둘째 줄은 꽃집에서 어느 쪽으로 가라는 말일까요?', '꽃집이 둘이에요. 말한 방향의 바로 옆이 불 집이 아닌 쪽, 간판이 지워진 가게를 누르세요.'] };
      if (!f.st2) return f.stamp ? { key: 'st2', steps: ['우표가 손톱만 해서 큰 문에는 안 맞아요.', '작은 방에 한 일은 큰 방에도 일어나요. 세 번째 그림 속을 보세요.', '선물 상자 속 방으로 들어가 작은 봉투 문의 네모 자리에 우표를 붙이세요.'] } : { key: 'boat', steps: ['이어진 지도에는 강이 흘러요.', '강이 시작되는 그림에서 배를 띄우면 끝까지 갈 수 있어요.', '북쪽 지도에서 아랫줄 왼쪽 언덕에 종이배를 띄우세요.'] };
      if (!f.pen) return { key: 'pen' + (f.tied ? 1 : 0), steps: ['높은 액자에 닿으려면 첫 번째 그림의 나뭇가지가 그쪽으로 자라야 해요.', '굵은 가지는 못 휘어요. 옛날의 어린 가지를 묶어 두면 그대로 자라요. 묶을 것은 세 번째 그림에 있어요.', '덧문을 ‘옛날’로 하고 어린 가지에 리본을 쓴 다음, 가지 끝을 높은 액자 쪽으로 끌어 놓고 ‘지금’으로 바꾸세요.'] };
      if (!f.lit) return { key: 'moon' + (f.moon ? 1 : 0), steps: ['네 번째 그림에는 달이 지워졌어요.', '남쪽 집 그림의 창문이 열렸어요. 창문 안에도 그림이 있고, 가까이 갈수록 물건이 커져요.', '불 켜진 창문, 밤 그림 순서로 들어가 커다란 달을 떼어 네 번째 그림에 거세요.'] };
      return { key: 'tale', steps: ['두 시계는 같은 순간을 다르게 가리켜요.', '식당 시계는 한 시간 느려요. 식당 시계를 본 장면에는 한 시간을 더하세요.', '수레가 멈춤, 종이를 빌림, 봉투를 붙임, 다람쥐에게 맡김, 수레에 오름, 언덕을 넘음 순서예요.'] };
    },

    ending: {
      title: '봄과 여름',
      text: ['딩동. 할머니 집 초인종이 울렸어요. 문 앞에는 종이배 하나가 낡은 편지 위에 놓여 있었지요. “봄아, 멀리 가도 우리는 짝꿍이야. 여름이가.”', '“편지가 이제야 왔지 뭐니.” 할머니가 두 팔을 벌리자, 마루에 드리운 그림자 하나가 꼭 아홉 살 아이처럼 달려왔어요.', '책 표지에는 이제 두 이름이 나란히 적혀 있어요. 봄 · 여름.'],
      next: '5편 「지워진 이름」 끝! 지운 것은 다시 쓸 수 있어요.',
      image: 'assets/rooms/summergallery/bg/ending.webp',
    },
  });
})();
