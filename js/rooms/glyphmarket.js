/* 22장 「말이 다른 장터」 (5편 2장) — 모르는 기호의 뜻을 상황에서 알아낸다.
 * 규칙: 기호를 누르면 수첩에 옮겨 적는다. 뜻은 세 개씩 한 줄이 모두 맞아야 확정되고, 확정된 기호에는 어디서나 뜻이 붙는다.
 *  1 재잘의 몸짓 → 물·불·꽃 (종이)          2 합친 글자: 간판 넷(우물·부엌·숲·바다)에 물건 걸기 → 가게가 열린다
 *  3 막대 인형극: 나·너·주다 / 가다·왼쪽·오른쪽   4 아니다: 기름통·빈 통 팻말, 지도의 큰 나무·숲·집
 *  5 네 손가락 셈: 넷이 차면 윗줄 하나 → 1·1·2 = 22 → 조개
 *  6 물물교환 (다섯 번 안): 조개→소금→등잔→밧줄→종이배 = 길 안내문
 *  7 여우 셋 중 참말은 하나 → 탁본 왼쪽   8 길 안내문대로 지도에 길 긋기 → 탁본 오른쪽
 *  9 비석 빈칸 셋 → 꽃다발   10 수달에게 다섯 글자로 말하기 (나와 너를 뒤집어서!) → 두 번째 그림 */
(function () {
  const F = (s) => s.flags;
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const say = (api, t, ms, o) => api.say(t, ms || 0, o);
  const box = (c, cls) => { let b = c.querySelector('.' + cls); if (!b) { b = document.createElement('div'); b.className = cls + ' ts-layer'; c.appendChild(b); } b.innerHTML = ''; return b; };
  const hot = (parent, label, css, fn, cls) => { const b = document.createElement('button'); b.className = cls || 'ng-hot'; b.setAttribute('aria-label', label); b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(e); }; parent.appendChild(b); return b; };
  const add = (parent, cls, css, html) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; d.innerHTML = html || ''; parent.appendChild(d); return d; };
  const H = (id, hit, label, look, more) => Object.assign({ id, x: 0, y: 0, w: 0, h: 0, img: '', hit, label, look }, more || {});
  const IT = (i) => 'items/' + i + '.webp';
  const uri = (w, h, body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${body}</svg>`);

  /* ── 기호 15개 (100×100 칸, 선으로만) ── */
  const G = {
    water: 'M20 22 H80 M34 22 C16 44 52 50 34 72 M66 22 C48 44 84 50 66 72 M24 86 H76',
    fire: 'M50 12 L20 84 H80 Z M50 46 V84',
    flower: 'M50 10 a16 16 0 1 0 .1 0 M50 42 V90 M50 66 L26 54 M50 66 L74 54',
    me: 'M22 34 V62 A28 24 0 0 0 78 62 V34 M50 30 V58',
    you: 'M22 66 V38 A28 24 0 0 1 78 38 V66 M50 70 V42',
    give: 'M18 26 H48 V74 H18 M48 50 H86 M72 34 L88 50 L72 66',
    tree: 'M50 12 V88 M50 34 L22 58 M50 34 L78 58 M30 88 H70',
    house: 'M12 46 L50 14 L88 46 M26 46 V86 M74 46 V86',
    many: 'M50 20 a7 7 0 1 0 .1 0 M24 62 a7 7 0 1 0 .1 0 M76 62 a7 7 0 1 0 .1 0',
    big: 'M24 12 V88 M76 12 V88 M24 50 H76',
    not: 'M16 84 L84 16 M20 24 L40 24 M60 76 H80',
    paper: 'M22 14 H60 L78 32 V86 H22 Z M60 14 V32 H78',
    go: 'M22 76 L44 50 L22 24 M52 76 L74 50 L52 24',
    lft: 'M78 20 H30 V80 M30 50 H58',
    rgt: 'M22 20 H70 V80 M70 50 H42',
  };
  const W = { water: '물', fire: '불', flower: '꽃', me: '나', you: '너', give: '주다', tree: '나무', house: '집', many: '많다', big: '크다', not: '아니다', paper: '종이', go: '가다', lft: '왼쪽', rgt: '오른쪽' };
  const GROUPS = [['water', 'fire', 'flower'], ['me', 'you', 'give'], ['tree', 'house', 'many'], ['big', 'not', 'paper'], ['go', 'lft', 'rgt']];
  const WORDS = ['가다', '꽃', '나', '나무', '너', '많다', '물', '불', '생쥐', '아니다', '오른쪽', '왼쪽', '작다', '종이', '주다', '집', '크다', '해']; // 생쥐·작다·해는 미끼
  const PAL = ['water', 'fire', 'flower', 'tree', 'house', 'paper', 'me', 'you', 'give', 'go', 'lft', 'rgt', 'big', 'many', 'not'];
  const known = (f, g) => !!(f.ok || {})[GROUPS.findIndex((r) => r.includes(g))];
  const allKnown = (f) => GROUPS.every((r, i) => (f.ok || {})[i]);
  const mark = (g, x, y, sz, col, w) => `<path transform="translate(${x} ${y}) scale(${sz / 100})" d="${G[g]}" fill="none" stroke="${col || '#3a1c0a'}" stroke-width="${w || 10}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 뜻 글씨: 그림 파일(data URI) 속에서는 게임 글꼴을 못 쓰므로, 게임 글꼴로 구운 작은 그림을 얹는다
  const baked = {};
  const cap = (t, x, y, sz, col) => {
    const c = col || '#a03a22', k = t + c;
    if (!baked[k]) {
      const cv = document.createElement('canvas'), q = cv.getContext('2d'), font = '700 54px ' + (getComputedStyle(document.documentElement).getPropertyValue('--f-title').trim() || 'serif');
      q.font = font; cv.width = Math.ceil(q.measureText(t).width) + 12; cv.height = 72; q.font = font; q.fillStyle = c; q.textBaseline = 'alphabetic'; q.fillText(t, 6, 54);
      baked[k] = { u: cv.toDataURL(), w: cv.width, h: 72 };
    }
    const b = baked[k], s = sz / 54; return `<image href="${b.u}" x="${x - (b.w * s) / 2}" y="${y - 54 * s}" width="${b.w * s}" height="${b.h * s}"/>`;
  };
  // 글줄: 기호 이름, '' = 빈칸, 'i:' = 그림이 얹힐 자리
  const CW = 56, CH = 74;
  const lines = (f, rows, ox, oy, cc) => rows.map((r, j) => r.map((g, i) => (G[g] ? mark(g, ox + i * CW + 6, oy + j * CH, 44) + (known(f, g) ? cap(W[g], ox + i * CW + 28, oy + j * CH + 64, 21, cc) : '') : '')).join('')).join('');
  const bw = (rows) => Math.max(...rows.map((r) => r.length)) * CW + 28, bh = (rows) => rows.length * CH + 24;
  const bubble = (f, rows, tail) => { // tail: 꼬리 x (아래쪽)
    const w = bw(rows), h = bh(rows), t = tail == null ? w / 2 : tail;
    return uri(w, h + 20, `<path d="M14 5 Q${w / 2} 1 ${w - 14} 5 Q${w - 4} 6 ${w - 5} 18 V${h - 14} Q${w - 5} ${h - 3} ${w - 16} ${h - 4} H${t + 16} L${t} ${h + 16} L${t - 12} ${h - 4} H16 Q4 ${h - 3} 5 ${h - 14} V18 Q4 6 14 5Z" fill="#fff6dd" stroke="#2b1608" stroke-width="4" stroke-linejoin="round"/>` + lines(f, rows, 14, 14));
  };
  const plate = (f, row) => { const w = row.length * CW + 20; return uri(w, 78, `<path d="M4 5 L${w - 5} 3 L${w - 3} 74 L3 76 Z" fill="#e2b878" stroke="#2b1608" stroke-width="4"/>` + lines(f, [row], 10, 8)); };
  const board = (f, row) => uri(row.length * CW + 4, 72, `<rect x="0" y="${row.some((g) => known(f, g)) ? 46 : 99}" width="${row.length * CW + 4}" height="25" rx="7" fill="#3a1c0a" opacity=".82"/>` + lines(f, [row], 2, 0, '#fff0c8')); // 간판 나무에 바로 새긴 글씨

  /* ── 수첩에 옮겨 적기 ── */
  function see(api, where, gs) {
    const f = api.flags, at = f.at || (f.at = {}); let n = 0;
    gs.forEach((g) => { if (!at[g]) { at[g] = []; n++; } if (!at[g].includes(where)) at[g].push(where); });
    if (n && f.book) api.sfx('scrape');
    return n;
  }
  const BX = [[[440, 187, 112, 96], [565, 186, 108, 97], [685, 187, 111, 98]], [[428, 296, 117, 97], [553, 296, 117, 97], [679, 297, 116, 97]], [[415, 407, 120, 102], [548, 407, 120, 102], [677, 407, 118, 103]], [[866, 180, 105, 103], [985, 178, 108, 102], [1105, 176, 116, 104]], [[866, 290, 113, 102], [991, 287, 113, 98], [1117, 286, 118, 99]]];
  function bookWidget(c, api) {
    const b = box(c, 'gm-book'), f = api.flags, at = f.at || {}, m = f.mean || (f.mean = {}), ok = f.ok || (f.ok = {});
    GROUPS.forEach((r, gi) => r.forEach((g, i) => {
      const [x, y, w, h] = BX[gi][i], css = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
      if (!at[g]) { add(b, 'gm-empty', css, ''); return; }
      const e = hot(b, `수첩 ${gi + 1}줄 ${i + 1}번째 기호`, css, () => { if (ok[gi]) { say(api, `${W[g]}. 이 줄은 확실해!`); return; } f.pick = g; api.sfx('tap'); api.save(); api.render(); }, 'gm-cell' + (ok[gi] ? ' done' : '') + (f.pick === g && !ok[gi] ? ' on' : ''));
      e.innerHTML = `<svg viewBox="0 0 100 100" width="58" height="58">${mark(g, 0, 0, 100, '#2b1608', 10)}</svg><span>${m[g] || '?'}</span>`;
    }));
    const p = add(b, 'ts-panel', 'left:292px;top:520px;width:1010px;height:196px;'), g = f.pick;
    if (!g || known(f, g)) { add(p, 'gm-line', 'left:20px;top:20px;width:970px;height:156px;', `<div>${allKnown(f) ? '다섯 줄 모두 알아냈어요!' : '기호를 하나 고르고 뜻을 붙여요.<br>한 줄(세 개)이 <b>모두</b> 맞으면 확정돼요.'}</div>`); return; }
    add(p, 'gm-line sm', 'left:14px;top:4px;width:982px;height:46px;', '본 곳: ' + (at[g] || []).slice(-3).join(' · '));
    WORDS.forEach((w, i) => {
      hot(p, '뜻 ' + w, `left:${14 + (i % 9) * 110}px;top:${54 + (i > 8 ? 68 : 0)}px;width:102px;height:60px;`, () => {
        Object.keys(m).forEach((k) => { if (m[k] === w && !known(f, k)) delete m[k]; });
        if (Object.keys(m).some((k) => m[k] === w)) { say(api, `‘${w}’는 벌써 확실한 자리가 있어.`); return; }
        m[g] = w; api.sfx('tap');
        const gi = GROUPS.findIndex((r) => r.includes(g)), r = GROUPS[gi];
        if (r.every((k) => m[k])) {
          if (r.every((k) => m[k] === W[k])) { ok[gi] = true; f.pick = null; api.sfx('shine'); api.burst('spark', 700, 330, 24); say(api, allKnown(f) ? '다섯 줄이 모두 맞아! 이제 장터의 글자가 다 읽혀.' : '세 개가 딱 맞아떨어져! 이제 어디서든 이 글자는 읽을 수 있어.'); } else { api.sfx('nope'); say(api, '흠, 이 줄에 어딘가 안 맞는 뜻이 섞여 있어. 본 곳을 다시 떠올려 보자.'); }
        } else { const nx = r.find((k) => !m[k] && at[k]); if (nx) f.pick = nx; }
        api.save(); api.render();
      }, 'gm-word' + (m[g] === w ? ' on' : '')).textContent = w;
    });
  }
  const BOOKIMG = uri(120, 110, `<path d="M8 20 Q34 8 60 22 Q86 8 112 20 V94 Q86 84 60 98 Q34 84 8 94 Z" fill="#8a3f22" stroke="#2b1608" stroke-width="5" stroke-linejoin="round"/><path d="M15 18 Q38 8 60 22 V90 Q38 78 15 86 Z M105 18 Q82 8 60 22 V90 Q82 78 105 86 Z" fill="#fdeecb" stroke="#2b1608" stroke-width="3"/>${mark('flower', 22, 30, 30, '#2b1608', 11)}${mark('house', 68, 32, 30, '#2b1608', 11)}`);
  const bookObj = (v) => ({ id: 'book_' + v, x: 92, y: 768, w: 116, h: 106, img: BOOKIMG, label: '기호 수첩', cls: 'gm-bookbtn', show: (s) => !!F(s).book, zoom: 'book', wrong: '수첩에는 안 써도 돼.' });

  /* ── 재잘: 몸짓 대화 ── */
  const JJ = [
    { g: ['water'], flip: true, at: '재잘이 우물을 가리킬 때', t: '재잘이 우물 쪽을 가리키더니 꿀꺽꿀꺽 마시는 시늉을 해.' },
    { g: ['fire'], at: '재잘이 화덕을 가리킬 때', t: '재잘이 화덕 쪽을 가리키고 날개를 호호 불어. 뜨겁다는 걸까?' },
    { g: ['flower'], flip: true, at: '재잘이 비석 밑을 가리킬 때', t: '재잘이 비석 밑을 가리키고 코를 킁킁, 눈을 스르르 감아. 향기로운가 봐.' },
    { g: ['paper'], at: '재잘이 두루마리를 꺼낼 때', t: '재잘이 가방에서 두루마리 하나를 꺼내 팔랑팔랑 흔들어.' },
  ];
  const jjCur = (s) => JJ[((F(s).jj || 1) - 1) % JJ.length];
  function jaejal(api) {
    const f = api.flags;
    if (!f.book) { f.book = true; api.sfx('pick'); say(api, '새가 입을 벌리자 말 대신 이상한 글자가 퐁! 말을 잃어버렸나 봐. 뜻을 알아낼 때까지 수첩에 옮겨 적자. (재잘을 계속 눌러 봐요)', 7800, { who: 'jj', note: '기호 수첩' }); return; }
    if (f.gate) { say(api, '재잘: “고, 고마워! 나, 말이 나와! 문으로 나가 보자!”', 0, { who: 'jj' }); return; }
    f.jj = (f.jj || 0) + 1; f.jjOn = true; api.sfx('tap');
    const j = jjCur(api.s); see(api, j.at, j.g); say(api, j.t, 0, { who: 'jj' });
  }

  /* ── 간판 넷 ── */
  const SIGN = [['water', 'house'], ['fire', 'house'], ['tree', 'many'], ['water', 'many']], NEED = ['bucket', 'pan', 'pine', 'net'];
  const SX = [340, 665, 980, 1295], NM = ['빨간', '파란', '초록', '노란'];
  const hung = (f) => f.hung || (f.hung = [null, null, null, null]);
  function hang(api, i, it) {
    const f = api.flags, h = hung(f);
    if (h[i]) api.give(h[i]);
    h[i] = it; api.take(it); api.sfx('clink');
    if (h.every(Boolean)) {
      if (h.every((v, k) => v === NEED[k])) { f.open = true; api.save(); api.sfx('shine'); api.flash('#ffe2a0', 1000); say(api, '네 가게에 등불이 화르르 켜졌어! 우물, 부엌, 숲, 바다… 두 글자가 합쳐 한 낱말이 된 거였어. 상인들이 손짓해!', 7600, { note: '합친 글자' }); return; }
      h.forEach((v) => api.give(v)); f.hung = [null, null, null, null]; api.sfx('nope');
      say(api, '가게 안에서 고개를 절레절레. 물건이 모두 도로 내려왔어. 어딘가 짝이 안 맞나 봐. 두 글자를 합쳐서 생각해 보자.', 6000); return;
    }
    say(api, '갈고리에 걸었어. 네 개를 다 걸면 가게에서 대답해 줄 것 같아.');
  }
  const signObjs = SIGN.flatMap((g, i) => [
    { id: 'sg' + i, x: SX[i] - 88, y: 251, w: 176, h: 84, img: (s) => board(F(s), g), cls: 'ts-fit', hit: [SX[i] - 105, 245, 210, 92], label: NM[i] + ' 가게 간판', click: (api) => { see(api, NM[i] + ' 가게 간판', g); api.sfx('tap'); say(api, api.flags.open ? ['물이 있는 집, 우물! 두레박 가게야.', '불이 있는 집, 부엌! 냄비와 팬 가게야.', '나무가 많은 곳, 숲! 솔가지 가게야.', '물이 많은 곳, 바다! 그물 가게야.'][i] : '간판에 두 글자가 나란히 붙어 있어. 합쳐서 한 낱말일까?'); } },
    { id: 'hk' + i + 'i', x: SX[i] - 48, y: 372, w: 96, h: 96, img: (s) => IT(hung(F(s))[i]), cls: 'ts-fit', show: (s) => !F(s).open && !!hung(F(s))[i] },
    H('hk' + i, [SX[i] - 60, 345, 120, 125], NM[i] + ' 가게 갈고리', null, { show: (s) => !F(s).open, click: (api, n) => { const h = hung(api.flags); if (h[i]) { api.give(h[i], n); h[i] = null; say(api, '도로 내렸어.'); } else say(api, '빈 갈고리. 간판에 어울리는 물건을 걸라는 걸까?'); }, use: Object.fromEntries(NEED.map((k) => [k, (api) => hang(api, i, k)])), wrong: '갈고리에 걸 만한 물건이 아니야.' }),
  ]);
  const NAME = { bucket: '물 양동이', pan: '프라이팬', pine: '솔가지', net: '그물' };
  const pick = (id, x, y, w, t) => ({ id: 'pk_' + id, x, y, w, h: w * 0.95, img: IT(id), cls: 'ts-fit gm-pick', label: NAME[id], show: (s) => !F(s).open && !s.inv.includes(id) && !hung(F(s)).includes(id), click: (api, n) => { api.give(id, n); say(api, t); } });

  /* ── 물물교환 ── */
  const GOODS = ['shell', 'salt', 'cheese', 'bell', 'lamp', 'rope'], GN = { shell: '조개', salt: '소금', cheese: '치즈', bell: '종', lamp: '등잔', rope: '밧줄', boat: '종이배' };
  const want = (i) => ['me', 'you', 'i:' + i, 'give'], offer = (i) => ['you', 'me', 'i:' + i, 'give'];
  const TR = {
    crab: { n: '게 상인', x: 225, y: 595, w: 230, h: 180, deal: { shell: 'salt' }, rows: [want('shell'), offer('salt')], bx: 210 },
    goat: { n: '염소 상인', x: 470, y: 520, w: 170, h: 262, deal: { salt: 'cheese' }, rows: [want('salt'), offer('cheese')], bx: 430 },
    cat: { n: '고양이 상인', x: 750, y: 530, w: 208, h: 252, deal: { bell: 'lamp', salt: 'lamp' }, rows: [want('bell'), want('salt'), offer('lamp')], bx: 725 },
    mole: { n: '두더지 상인', x: 1040, y: 560, w: 190, h: 224, deal: { lamp: 'rope' }, rows: [[...want('bell'), 'not'], want('lamp'), offer('rope')], bx: 980 },
    mouse: { n: '생쥐 상인', x: 1290, y: 585, w: 160, h: 196, deal: { cheese: 'bell' }, rows: [want('cheese'), offer('bell')], bx: 1130 },
    otter: { n: '문지기 수달', x: 415, y: 500, w: 215, h: 256, deal: { rope: 'boat' }, rows: [want('rope'), offer('boat')], bx: 380 },
  };
  const ASK = [['me', 'you', 'flower', 'many', 'give'], ['you', 'me', 'paper', 'give']]; // 마지막 부탁
  const trRows = (t, f) => (t === 'otter' && f.boat ? ASK : TR[t].rows);
  function bell(api) { api.sfx('unlock'); }
  function talkTo(api, t) {
    const f = api.flags; f.bub = t; f.jjOn = false; api.sfx('tap');
    const rows = trRows(t, f); see(api, TR[t].n + '의 말', rows.flat().filter((g) => G[g]));
    if (t === 'otter' && f.gate) { say(api, '수달: “좋은 말이었어! 잘 가.”', 0, { who: t }); f.bub = null; return; }
    say(api, t === 'otter' && f.boat ? '수달이 빈손을 내밀며 문 쪽 글자판을 톡톡 쳐. 부탁이 바뀌었어! 뭐라고 대답하면 될까?' : `${TR[t].n}이 물건을 들고 뭐라고 말해. 누가 누구에게 준다는 걸까?`, 5200, { who: t });
  }
  function trade(api, t, g) {
    const f = api.flags, r = TR[t].deal[g];
    if (!r) { say(api, `${TR[t].n}이 고개를 저어. ${GN[g]}${g === 'cheese' || g === 'shell' ? '는' : '은'} 필요 없나 봐. 말을 다시 읽어 보자.`, 0, { who: t }); api.sfx('nope'); f.bub = t; return; }
    f.tr = (f.tr || 0) + 1; api.take(g);
    if (r === 'boat') {
      f.boat = true; f.bub = null; api.give('letter'); api.save(); api.sfx('shine');
      say(api, `${f.tr}번 만에 종이배를 얻었어! 어라, 배를 펼치니 안쪽에 글자가 빼곡해. 길 안내문이야. 지도에 대 보면 알겠지?`, 6800, { who: t, note: '종이배 속 길 안내문' }); return;
    }
    if (f.tr >= 5) {
      f.tr = 0; api.give('shell'); bell(api); api.flash('#1c2440', 1200);
      say(api, '댕— 댕— 다섯 번을 다 바꿨는데 종이배는 못 얻었어. 물건은 주인에게 돌아가고, 내 손엔 처음의 조개만 남았어. 더 짧은 길이 있을 거야.', 7600); return;
    }
    api.give(r); bell(api); say(api, `${GN[g]}${g === 'cheese' || g === 'shell' ? '를' : '을'} 주고 ${GN[r]}${r === 'cheese' ? '를' : '을'} 받았어. 장터 종이 댕! 앞으로 ${5 - f.tr}번 더 바꿀 수 있어.`, 5200, { who: t });
  }
  const trader = (t) => {
    const T = TR[t], show = (s) => (t === 'otter' ? true : !!F(s).open);
    const place = (f) => { const rows = trRows(t, f); return { x: T.bx, y: T.y - bh(rows) - 24, w: bw(rows), h: bh(rows) + 20, rows }; };
    const alts = t === 'otter' ? [{ boat: false }, { boat: true }] : [{ boat: null }];
    return [
      { id: t, img: 'props/' + t + '.webp', x: T.x, y: T.y, w: T.w, h: T.h, cls: 'ts-fit ts-bob', hit: [T.x + 14, T.y + 10, T.w - 28, T.h - 14], label: T.n, show, click: (api) => talkTo(api, t), use: Object.fromEntries([...GOODS.map((g) => [g, (api) => trade(api, t, g)]), ['posy', (api) => { talkTo(api, t); if (t === 'otter') say(api, '수달이 꽃다발을 보고 침을 꼴깍! 하지만 문의 글자판을 가리켜. 말로 해 달라는 거야.', 5200, { who: t }); }]]), wrong: '지금은 그게 필요 없나 봐.' },
      ...alts.flatMap((a, k) => {
        const f0 = { boat: a.boat }, p = place(f0), on = (s) => show(s) && F(s).bub === t && (a.boat == null || !!F(s).boat === a.boat);
        return [
          { id: `bb_${t}${k}`, x: p.x, y: p.y, w: p.w, h: p.h, img: (s) => bubble(F(s), p.rows, Math.min(p.w - 30, Math.max(30, T.x + T.w / 2 - p.x))), cls: 'gm-top', show: on },
          ...p.rows.flatMap((r, j) => r.map((g, i) => (g.startsWith('i:') ? { id: `bi_${t}${k}_${j}`, x: p.x + 14 + i * CW, y: p.y + 14 + j * CH, w: 54, h: 58, img: IT(g.slice(2)), cls: 'ts-fit gm-top', show: on } : null)).filter(Boolean)),
        ];
      }),
    ];
  };

  /* ── 막대 인형극 ── */
  const FL = '<svg viewBox="0 0 60 80" width="60" height="80"><path d="M30 34 V76 M30 58 L16 50" stroke="#2d5a2a" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#fff3dc" stroke="#2b1608" stroke-width="3"><circle cx="30" cy="11" r="9"/><circle cx="14" cy="22" r="9"/><circle cx="46" cy="22" r="9"/><circle cx="20" cy="38" r="9"/><circle cx="40" cy="38" r="9"/></g><circle cx="30" cy="26" r="8" fill="#eaa53a" stroke="#2b1608" stroke-width="3"/></svg>';
  const PLAY = [
    { n: '첫째 이야기', s: [ // m: 생쥐 x, g: 염소 x, who: 말하는 인형, f: 꽃 임자
      { m: 480, g: 930, f: 'm', t: '막이 올랐어. 생쥐 인형과 염소 인형이 인사해. (다음 장면을 눌러요)' },
      { m: 480, g: 930, f: 'm', who: 'm', r: ['me'], t: '생쥐 인형이 제 가슴을 톡톡 두드려.' },
      { m: 480, g: 930, f: 'm', who: 'g', r: ['me'], t: '이번엔 염소 인형이 제 가슴을 톡톡. …어? 같은 글자네!' },
      { m: 520, g: 930, f: 'm', who: 'm', r: ['you'], t: '생쥐 인형이 앞에 선 염소를 가리켜.' },
      { m: 560, g: 860, f: 'g', who: 'm', r: ['you', 'me', 'flower', 'give'], t: '생쥐가 말하며 꽃을 염소에게 건넸어.' },
      { m: 560, g: 860, f: 'm', who: 'g', r: ['you', 'me', 'flower', 'give'], t: '염소가 똑같은 말을 하며 꽃을 생쥐에게 건넸어.' },
      { m: 560, g: 860, f: 'g', who: 'g', r: ['me', 'you', 'flower', 'give'], t: '염소가 두 손을 내밀며 말하자, 생쥐가 꽃을 줬어. 앞의 두 글자 순서가 바뀌었는데?' },
    ] },
    { n: '둘째 이야기', s: [
      { m: 560, g: 860, t: '두 인형이 무대 가운데 섰어. (다음 장면을 눌러요)' },
      { m: 390, g: 860, who: 'm', r: ['lft', 'go'], t: '생쥐 인형이 무대 왼쪽으로 종종종.' },
      { m: 390, g: 1010, who: 'g', r: ['rgt', 'go'], t: '염소 인형이 무대 오른쪽으로 뚜벅뚜벅.' },
      { m: 390, g: 1010, who: 'g', r: ['go', 'not'], t: '염소 인형이 그 자리에 딱 멈춰 고개를 저어. 꼼짝도 안 해.' },
      { m: 620, g: 1010, who: 'm', r: ['rgt', 'go'], t: '생쥐 인형이 염소가 있는 오른쪽으로 종종종.' },
    ] },
  ];
  function stageWidget(c, api, game) {
    const b = box(c, 'gm-stage'), f = api.flags, p = f.play || (f.play = [0, 0]), P = PLAY[p[0]], cur = P.s[p[1]], was = game._gmPrev || cur;
    const actor = (k, o) => add(b, 'gm-doll', `left:${o[k] - (k === 'm' ? 100 : 85)}px;top:455px;width:${k === 'm' ? 200 : 170}px;height:285px;`, `<img src="${game.src('props/' + (k === 'm' ? 'mouse' : 'goat') + '.webp')}" alt="">`);
    const A = { m: actor('m', was), g: actor('g', was) };
    const fx = (o) => (o.f ? (o.f === 'm' ? o.m + 60 : o.g - 120) : -200);
    const fl = add(b, 'gm-flower', `left:${fx(was)}px;top:560px;`, cur.f ? FL : '');
    requestAnimationFrame(() => requestAnimationFrame(() => { A.m.style.left = cur.m - 100 + 'px'; A.g.style.left = cur.g - 85 + 'px'; fl.style.left = fx(cur) + 'px'; }));
    game._gmPrev = cur;
    if (cur.r) { const w = bw([cur.r]), x = Math.max(300, Math.min(1230 - w, cur[cur.who] - w / 2)); add(b, 'gm-say', `left:${x}px;top:330px;width:${w}px;height:${bh([cur.r]) + 20}px;`, `<img src="${bubble(f, [cur.r], cur[cur.who] - x)}" alt="">`); }
    const pn = add(b, 'ts-panel', 'left:24px;top:120px;width:236px;height:330px;');
    const go = (a, i) => { if (f.play[0] !== a) game._gmPrev = null; f.play = [a, i]; const k = PLAY[a].s[i]; if (k.r) see(api, `인형극 ${PLAY[a].n}`, k.r); api.sfx('step'); say(api, k.t, 5000); api.save(); api.render(); };
    PLAY.forEach((q, i) => { hot(pn, q.n, `left:18px;top:${18 + i * 76}px;width:200px;height:64px;`, () => go(i, 0), 'plain-btn gm-btn' + (p[0] === i ? ' on' : '')).textContent = q.n; });
    const last = p[1] >= P.s.length - 1;
    hot(pn, '다음 장면', 'left:18px;top:188px;width:200px;height:70px;', () => go(p[0], last ? 0 : p[1] + 1), 'plain-btn gm-btn').textContent = last ? '처음부터' : '다음 장면 ▶';
    add(pn, 'ts-psub', 'top:272px;', `${p[1] + 1} / ${P.s.length}`);
  }

  /* ── 네 손가락 셈 ── */
  const PRICE = [1, 1, 2], nuts = (v) => v[0] * 16 + v[1] * 4 + v[2], COUNT = nuts(PRICE);
  function countWidget(c, api) {
    const b = box(c, 'gm-count'), f = api.flags, n = f.nutN || 0;
    const bead = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="#c4502e" stroke="#2b1608" stroke-width="${r / 7}"/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.4}" rx="${r * 0.3}" ry="${r * 0.22}" fill="#ffb58c" opacity=".8"/>`;
    const nut = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#b9793a" stroke="#2b1608" stroke-width="3"/><path d="M${x} ${y - 12} Q${x + 5} ${y} ${x} ${y + 12}" stroke="#5a3010" stroke-width="2.5" fill="none"/>`;
    let g = '';
    PRICE.forEach((k, r) => { for (let i = 0; i < k; i++) g += bead(640 + i * 78, [295, 415, 530][r], 36); });
    const card = (x, y, k) => {
      const v = [Math.floor(k / 16), Math.floor(k / 4) % 4, k % 4];
      let t = `<path d="M${x} ${y + 4} L${x + 330} ${y} L${x + 326} ${y + 128} L${x + 4} ${y + 132} Z" fill="#fbeccb" stroke="#2b1608" stroke-width="4"/>`;
      for (let i = 0; i < k; i++) t += nut(x + 32 + (i % 4) * 32, y + 36 + Math.floor(i / 4) * 32);
      t += `<path d="M${x + 180} ${y + 16} V${y + 118} M${x + 310} ${y + 16} V${y + 118}" stroke="#6b3c18" stroke-width="8" stroke-linecap="round"/>`;
      v.forEach((q, r) => { t += `<path d="M${x + 180} ${y + 30 + r * 36} H${x + 310}" stroke="#6b3c18" stroke-width="5"/>`; for (let i = 0; i < q; i++) t += bead(x + 204 + i * 30, y + 30 + r * 36, 13); });
      return t;
    };
    g += card(70, 112, 3) + card(70, 256, 5) + card(1110, 112, 8);
    add(b, 'ts-svg', 'inset:0;', `<svg viewBox="0 0 1600 900" width="1600" height="900">${g}</svg>`);
    if (f.nuts) return;
    const p = add(b, 'ts-panel', 'left:420px;top:588px;width:760px;height:92px;');
    [[-5, 14], [-1, 104], [1, 330], [5, 420]].forEach(([d, x]) => { hot(p, `호두 ${d > 0 ? '+' : '−'}${Math.abs(d)}`, `left:${x}px;top:14px;width:82px;height:62px;`, () => { f.nutN = Math.max(0, Math.min(63, n + d)); api.sfx('tap'); api.save(); api.render(); }, 'ts-arrow').textContent = (d > 0 ? '+' : '−') + Math.abs(d); });
    add(p, 'ts-num', 'left:196px;top:10px;width:124px;height:70px;', String(n));
    hot(p, '자루에 담아 주기', 'left:520px;top:12px;width:222px;height:66px;', () => {
      const t = left(f.jamN); if (t > 0) { say(api, `다람쥐가 호두를 도로 세는 중이야… ${t}초`); return; }
      if (n === COUNT) { f.nuts = true; api.give('shell'); api.sfx('shine'); say(api, '스물두 개! 넷이 찰 때마다 윗줄 구슬 하나. 다람쥐 손가락이 넷이라 넷씩 묶는구나. 품삯으로 조개를 받았어!', 7000, { note: '네 손가락 셈' }); } else {
        f.jamN = Date.now() + 8000; api.sfx('nope');
        say(api, n === 4 ? '고개를 저어. 구슬 수만 세면 쪽지와 안 맞아. 호두 다섯 개는 왜 구슬이 둘뿐일까?' : n === 14 ? '아깝다는 표정! 가운뎃줄 구슬 하나가 넷이라면, 맨 윗줄 하나는 가운뎃줄 구슬이 몇 개 모인 걸까?' : n === 112 || n === 12 || n === 52 ? '고개를 저어. 열씩 묶는 셈이 아닌가 봐. 쪽지 셋을 견줘 보자.' : '고개를 저어. 판에 놓인 구슬과 개수가 안 맞나 봐. 쪽지 셋을 견줘 보자.', 6000);
      }
      api.save(); api.render();
    }, 'plain-btn ts-ok').textContent = '자루에 담아 주기';
  }

  /* ── 여우 셋: 참말은 하나 ── */
  const BOXG = ['water', 'fire', 'flower']; // 상자 셋의 이름표
  const MASK = [ // 말 = [상자, 아니다?] → 답은 딱 하나 (tools/verify-part5.py에서 검사)
    { say: [[0, 0], [1, 1], [0, 1]], ans: 1 },
    { say: [[2, 1], [0, 1], [2, 0]], ans: 0 },
    { say: [[1, 0], [2, 1], [1, 1]], ans: 2 },
  ];
  const FX = [340, 736, 1138];
  function maskWidget(c, api) {
    const b = box(c, 'gm-mask'), f = api.flags, M = MASK[(f.mk || 0) % 3];
    const face = (x, y, m) => (m ? `<path d="M${x - 22} ${y - 26} H${x + 22} V${y + 14} L${x} ${y + 28} L${x - 22} ${y + 14} Z" fill="#fff" stroke="#2b1608" stroke-width="4"/><circle cx="${x - 8}" cy="${y - 4}" r="4"/><circle cx="${x + 8}" cy="${y - 4}" r="4"/>` : `<path d="M${x - 26} ${y - 26} L${x - 12} ${y - 14} H${x + 12} L${x + 26} ${y - 26} L${x + 22} ${y + 8} L${x} ${y + 28} L${x - 22} ${y + 8} Z" fill="#e8873a" stroke="#2b1608" stroke-width="4"/><path d="M${x - 14} ${y - 2} q5 -6 10 0 M${x + 4} ${y - 2} q5 -6 10 0" fill="none" stroke="#2b1608" stroke-width="4"/>`);
    const drop = (x, y) => `<path d="M${x} ${y - 24} Q${x + 24} ${y + 6} ${x} ${y + 22} Q${x - 24} ${y + 6} ${x} ${y - 24}Z" fill="#7fb8d4" stroke="#2b1608" stroke-width="4"/>`;
    add(b, 'gm-card', 'left:16px;top:120px;width:206px;height:250px;', `<svg viewBox="0 0 206 250" width="206" height="250"><path d="M5 8 L200 4 L202 244 L4 246 Z" fill="#fbeccb" stroke="#2b1608" stroke-width="4"/>${face(38, 56, 0)}${drop(98, 56)}${mark('water', 136, 30, 52)}<path d="M16 100 H190" stroke="#b08a55" stroke-width="3"/>${face(38, 146, 1)}${drop(98, 146)}${mark('fire', 136, 120, 52)}<g transform="translate(0 214) scale(.72)">${face(80, 0, 0)}${face(142, 0, 1)}${face(204, 0, 1)}</g></svg>`);
    hot(b, '그림 쪽지', 'left:16px;top:120px;width:206px;height:250px;', () => { see(api, '여우들의 쪽지', ['water', 'fire']); say(api, '맨얼굴 여우는 물을 보고 바르게 말하고, 가면 여우는 물을 보고 거꾸로 말해. 맨 밑에는 맨얼굴 하나, 가면 둘. 저 셋 중 참말쟁이는 딱 한 명이야!', 7600, { note: '여우 셋의 비밀' }); api.render(); });
    FX.forEach((x, i) => {
      add(b, 'gm-fox', `left:${x - 112}px;top:188px;width:224px;height:308px;`, `<img src="${api.game.src(`props/fox_${f.fox ? 'f' : 'm'}${i + 1}.webp`)}" alt="">`);
      if (!f.fox) { const [k, no] = M.say[i], r = ['paper', BOXG[k], ...(no ? ['not'] : [])], w = bw([r]); add(b, 'gm-say', `left:${x + 40}px;top:104px;width:${w}px;height:${bh([r]) + 20}px;`, `<img src="${bubble(f, [r], 24)}" alt="">`); }
      hot(b, `여우 ${i + 1}`, `left:${x - 100}px;top:200px;width:200px;height:285px;`, () => { if (f.fox) { say(api, '여우들이 생글생글 웃어.'); return; } const [k, no] = M.say[i]; see(api, '여우들의 말', ['paper', BOXG[k], ...(no ? ['not'] : [])]); api.sfx('tap'); say(api, '여우가 탁자의 상자를 가리키며 말해. 참말일까, 거짓말일까?'); api.render(); });
      const bx = [156, 550, 954][i];
      add(b, 'gm-tag', `left:${bx + 214}px;top:${606}px;width:74px;height:74px;`, `<svg viewBox="0 0 74 74" width="74" height="74"><path d="M4 5 L70 3 L71 70 L3 71 Z" fill="#fbeccb" stroke="#2b1608" stroke-width="4"/>${mark(BOXG[i], 14, 13, 47)}</svg>`);
      hot(b, `상자 ${['하나', '둘', '셋'][i]}`, `left:${bx}px;top:498px;width:366px;height:200px;`, () => {
        if (f.fox) { say(api, '상자는 비었어.'); return; }
        const t = left(f.jamF); if (t > 0) { say(api, `여우들이 상자를 섞고 있어… ${t}초`); return; }
        if (i === M.ans) { f.fox = true; api.give('rubL'); api.sfx('shine'); api.burst('confetti', x, 480, 26); say(api, '종이다! 까만 숯으로 비석을 문질러 뜬 탁본 조각이야. 여우들이 가면을 벗고 깔깔 웃어.', 6200); } else { f.jamF = Date.now() + 10000; f.mk = ((f.mk || 0) + 1) % 3; api.sfx('nope'); say(api, '텅 비었어! 여우들이 낄낄대며 상자를 섞더니 말까지 바꿨어. 한 명만 참말이라고 치고 하나씩 따져 보자.', 6400); }
        api.save(); api.render();
      });
    });
  }

  /* ── 길 안내문과 지도 ── */
  const LETTER = [['big', 'tree', 'lft', 'go'], ['fire', 'house', 'lft', 'not'], ['water', 'many', 'go']];
  const ND = { a: [330, 420], b: [640, 350], c: [585, 580], d: [895, 345], e: [850, 625], f: [1130, 350], g: [1115, 630], h: [1445, 490], i: [490, 760], j: [832, 775], k: [1140, 770], z: [935, 262] };
  const ED = { a: 'bc', b: 'acd', c: 'abei', d: 'befz', e: 'cdgj', f: 'dgh', g: 'efhk', h: 'fg', i: 'c', j: 'e', k: 'g', z: 'd' };
  const CURVE = { ab: [440, 335], ac: [390, 510], fh: [1410, 370], gh: [1390, 600] };
  const LB = [['강 이름표', ['water'], 262, 640], ['숲 이름표', ['tree', 'many'], 118, 262], ['큰 나무 이름표', ['big', 'tree'], 690, 520], ['집 이름표', ['house'], 480, 268], ['다른 집 이름표', ['house'], 950, 712]];
  function mapWidget(c, api) {
    const b = box(c, 'gm-map'), f = api.flags, rt = f.rt || (f.rt = ['a']);
    let g = '', d = `M${ND.a.join(' ')}`;
    for (let i = 1; i < rt.length; i++) { const u = rt[i - 1], v = rt[i], q = CURVE[u + v] || CURVE[v + u]; d += q ? ` Q${q.join(' ')} ${ND[v].join(' ')}` : ` L${ND[v].join(' ')}`; }
    if (f.map || (f.letter && rt.length > 1)) g += `<path d="${d}" fill="none" stroke="#fff3cf" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c23b22" stroke-width="9" stroke-dasharray="20 13" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (f.letter && !f.map) Object.entries(ND).forEach(([k, [x, y]]) => { g += `<circle cx="${x}" cy="${y}" r="${k === rt[rt.length - 1] ? 17 : 12}" fill="${rt.includes(k) ? '#c23b22' : '#fff3cf'}" stroke="#2b1608" stroke-width="5"/>`; });
    add(b, 'ts-svg', 'inset:0;', `<svg viewBox="0 0 1600 900" width="1600" height="900">${g}</svg>`);
    LB.forEach(([n, gs, x, y]) => {
      const w = (gs.length * CW + 20) * 0.92; add(b, 'gm-lbl', `left:${x}px;top:${y}px;width:${w}px;height:72px;`, `<img src="${plate(f, gs)}" alt="">`);
      hot(b, n, `left:${x}px;top:${y}px;width:${w}px;height:72px;`, () => { see(api, '지도의 ' + n, gs); api.sfx('tap'); say(api, { '강 이름표': '강 옆에 붙은 이름표야.', '숲 이름표': '나무 여러 그루가 우거진 곳에 두 글자.', '큰 나무 이름표': '마을에서 제일 우람한 나무에도 두 글자. 숲의 이름표와 한 글자가 같아.', '집 이름표': '지붕 밑에 이름표가 하나.', '다른 집 이름표': '여기 지붕 밑에도 똑같은 글자야.' }[n]); api.render(); });
    });
    if (f.letter) add(b, 'gm-letter', 'left:1206px;top:590px;width:264px;height:238px;', `<img src="${uri(252, 238, `<path d="M4 8 L246 3 L249 232 L5 235 Z" fill="#fff6dd" stroke="#2b1608" stroke-width="4"/><path d="M126 5 V233 M5 119 H248" stroke="#d9c294" stroke-width="2"/>` + lines(f, LETTER, 14, 12))}" alt="">`);
    if (!f.letter || f.map) return;
    Object.entries(ND).forEach(([k, [x, y]]) => hot(b, '갈림길 ' + k, `left:${x - 32}px;top:${y - 32}px;width:64px;height:64px;border-radius:50%;`, () => {
      const t = left(f.jamM); if (t > 0) { say(api, `붉은 실이 엉켰어. 푸는 중… ${t}초`); return; }
      const e = rt[rt.length - 1];
      if (k === e) { if (rt.length > 1) { rt.pop(); api.sfx('tap'); } else say(api, '다리에서 출발해. 이어진 갈림길을 눌러 길을 그어 보자.'); } else if (rt.includes(k)) { while (rt[rt.length - 1] !== k) rt.pop(); api.sfx('tap'); } else if (!ED[e].includes(k)) { say(api, '거기까지 바로 이어진 길이 없어. 옆 갈림길부터 차례로.'); api.sfx('nope'); } else {
        rt.push(k); api.sfx('step');
        if (k === 'z') {
          const p = rt.join('');
          if (p === 'abceghfdz') { f.map = true; api.give('rubR'); api.sfx('shine'); api.burst('spark', 935, 262, 30); say(api, '큰 나무 왼쪽으로, 불 피운 집은 왼쪽이 아닌 쪽으로, 그리고 바다로! 부두에 닿자 지도 틈에서 탁본 조각이 스르르 나왔어.', 7600, { note: '지도의 길' }); } else {
            const tr = p.includes('bc') || p.includes('cb'), h = p.includes('h'); f.jamM = Date.now() + 6000; f.rt = ['a']; api.sfx('nope');
            say(api, !tr ? '부두에 왔는데 아무 일도 없어. 첫 줄이 말한 큰 나무 옆길을 제대로 지났을까?' : !h ? '부두에 왔는데 아무 일도 없어. 둘째 줄, 연기 나는 집은 어느 쪽으로 지나라는 걸까?' : '부두에 왔는데 아무 일도 없어. 안내문의 줄 순서대로 지났는지 다시 보자.', 6000);
          }
        }
      }
      api.save(); api.render();
    }));
  }

  /* ── 글자 고르는 판 ── */
  function palette(b, api, x, y, cols, sz, fn) {
    const f = api.flags, rows = Math.ceil(PAL.length / cols), p = add(b, 'ts-panel', `left:${x}px;top:${y}px;width:${cols * sz + 22}px;height:${rows * sz + 20}px;`);
    PAL.forEach((g, i) => { hot(p, '글자 ' + W[g], `left:${10 + (i % cols) * sz}px;top:${8 + Math.floor(i / cols) * sz}px;width:${sz - 8}px;height:${sz - 8}px;`, () => fn(g), 'gm-key').innerHTML = `<svg viewBox="0 0 100 126" width="${(sz - 14) * 0.78}" height="${sz - 14}">${mark(g, 6, 0, 88, '#2b1608', 10)}${known(f, g) ? cap(W[g], 50, 120, 29) : ''}</svg>`; });
  }

  /* ── 비석 ── */
  const COL = [['you', 0, 'flower', 'give'], ['me', 0, 'paper', 'give'], ['lft', 0, 'rgt', 'go']], ANS = ['me', 'you', 'not'];
  const CX = [686, 806, 918], RY = [262, 392, 500, 606];
  const TRACE = ['<path d="M-6 -20 V10" />', '<path d="M4 20 V-8" />', '<path d="M-26 24 L-4 2" />'];
  function stoneWidget(c, api) {
    const b = box(c, 'gm-stone'), f = api.flags, v = f.st || (f.st = [null, null, null]);
    const on = [f.rL, f.rL, f.rR]; let g = '';
    COL.forEach((col, i) => col.forEach((k, j) => {
      if (!on[i]) return;
      if (k) { g += mark(k, CX[i] - 36, RY[j] - 38, 72, '#36180a', 10) + (known(f, k) ? cap(W[k], CX[i], RY[j] + 52, 21, '#8a2c14') : ''); } else if (v[i]) { g += mark(v[i], CX[i] - 32, RY[j] - 38, 64, '#fff0c8', 10) + (known(f, v[i]) ? cap(W[v[i]], CX[i], RY[j] + 42, 19, '#ffe2a0') : ''); } else g += `<g transform="translate(${CX[i]} ${RY[j]})" stroke="#d8bf95" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75">${TRACE[i]}</g>`;
    }));
    if (f.stone) g += '<g fill="none" stroke="#6b2f1a" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M700 668 q10 -16 20 0 q-10 14 -20 0 M735 660 v24 M728 672 h16"/><path d="M850 662 l28 20 M848 676 l26 8 M856 658 l24 10" opacity=".5"/></g>';
    add(b, 'ts-svg', 'inset:0;', `<svg viewBox="0 0 1600 900" width="1600" height="900">${g}</svg>`);
    if (f.stone) { hot(b, '비석 밑 아이 글씨', 'left:680px;top:645px;width:230px;height:50px;', () => say(api, '비석 밑에 아이 글씨가 둘. 하나는 “봄”, 하나는 누가 문질러 지웠어. 이 글자는 두 아이가 만든 비밀 글자였구나!', 6400, { note: '비밀 글자를 만든 아이들' })); return; }
    if (!f.rL || !f.rR) return;
    ANS.forEach((_, i) => hot(b, `비석 빈칸 ${i + 1}`, `left:${CX[i] - 46}px;top:${RY[1] - 46}px;width:92px;height:92px;`, () => { f.sti = i; api.sfx('tap'); api.save(); api.render(); }, 'gm-slot' + ((f.sti || 0) === i ? ' on' : '')));
    palette(b, api, 1060, 130, 4, 92, (k) => {
      if (!allKnown(f)) { say(api, '아직 뜻을 모르는 글자가 있어. 수첩 다섯 줄을 모두 채우고 나서 읽어 보자.'); api.sfx('nope'); return; }
      const t = left(f.jamS); if (t > 0) { say(api, `돌가루가 날려서 잠깐… ${t}초`); return; }
      v[f.sti || 0] = k; api.sfx('tap'); f.sti = [0, 1, 2].find((i) => !v[i]) ?? f.sti;
      if (v.every(Boolean)) {
        if (v.every((x, i) => x === ANS[i])) { f.stone = true; api.give('posy'); api.sfx('grow'); api.flash('#fff0c0', 1200); say(api, '“너에게 내가 꽃을 주고, 나에게 네가 종이를 주고, 왼쪽 말고 오른쪽으로 가자.” 읽자마자 비석 밑에 꽃이 와르르 피었어! 한 아름 땄어.', 8400, { note: '비석의 글' }); } else { f.st = [null, null, null]; f.sti = 0; f.jamS = Date.now() + 8000; api.sfx('nope'); say(api, '글자가 스르르 지워졌어. 위에서 아래로 한 줄씩 읽어 보자. 빈칸에 남은 긁힌 자국도 힌트야.', 6000); }
      }
      api.save(); api.render();
    });
  }
  const rub = (fl, id) => (api) => { const f = api.flags; f[fl] = true; api.take(id); api.sfx('scrape'); say(api, f.rL && f.rR ? '탁본 두 조각을 다 맞췄어! 닳은 글자가 또렷해졌는데, 가운데 세 칸은 아예 파여 나갔어.' : '탁본을 대고 닳은 자리를 맞춰 보니 글자가 보여! 하지만 아직 반쪽이야.', 5600); };
  const stoneUse = { rubL: rub('rL', 'rubL'), rubR: rub('rR', 'rubR') };

  /* ── 문: 직접 말하기 ── */
  const SAY = ['you', 'me', 'flower', 'many', 'give'], GX = [436, 616, 798, 981, 1164];
  function gateWidget(c, api) {
    const b = box(c, 'gm-gate'), f = api.flags, v = f.gt || (f.gt = [null, null, null, null, null]);
    if (f.boat) { add(b, 'gm-fox', 'left:20px;top:150px;width:150px;height:180px;', `<img src="${api.game.src('props/otter.webp')}" alt="">`); const w = bw(ASK), h = bh(ASK); add(b, 'gm-say', `left:180px;top:104px;width:${w}px;height:${h + 20}px;`, `<img src="${bubble(f, ASK, 16)}" alt="">`); }
    GX.forEach((x, i) => { const e = hot(b, `문 글자판 ${i + 1}`, `left:${x - 62}px;top:418px;width:124px;height:124px;`, () => { f.gti = i; if (v[i]) v[i] = null; api.sfx('tap'); api.save(); api.render(); }, 'gm-slot gate' + ((f.gti || 0) === i ? ' on' : '')); if (v[i]) e.innerHTML = `<svg viewBox="0 0 100 126" width="86" height="108">${mark(v[i], 6, 0, 88, '#2b1608', 10)}${known(f, v[i]) ? cap(W[v[i]], 50, 122, 26) : ''}</svg>`; });
    palette(b, api, 236, 584, 15, 74, (k) => { v[f.gti || 0] = k; const nx = [0, 1, 2, 3, 4].find((i) => !v[i]); if (nx != null) f.gti = nx; api.sfx('tap'); api.save(); api.render(); });
    hot(b, '수달에게 말하기', 'left:1010px;top:300px;width:250px;height:72px;', () => {
      if (!f.boat) { say(api, '문지기가 아직 아무것도 묻지 않았어. 먼저 장터를 둘러보자.'); return; }
      if (!f.stone) { say(api, '말은 할 수 있어도, 줄 꽃이 없잖아. 꽃부터 구해야겠어.'); api.sfx('nope'); return; }
      if (v.some((x) => !x)) { say(api, '다섯 칸을 모두 채우자.'); return; }
      const t = left(f.jamG); if (t > 0) { say(api, `수달이 아직 갸웃거려… ${t}초`); return; }
      if (v.join() === SAY.join()) {
        f.gate = true; f.bub = null; api.take('posy'); api.give('drawing'); api.save(); api.sfx('door'); api.flash('#ffe9b0', 1500);
        say(api, '“너에게 내가 꽃을 많이 줄게!” 수달이 활짝 웃으며 꽃을 받고, 그림 한 장을 내밀었어. 덜컹, 부두로 가는 문이 열렸어!', 8400, { note: '두 번째 그림' }); api.after(1500, () => api.game.closeZoom());
      } else {
        f.jamG = Date.now() + 8000; api.sfx('nope');
        say(api, v.join() === ASK[0].join() ? '수달이 어리둥절하더니 꽃 한 송이를 도로 내밀어. 똑같이 따라 하니 “네가 나에게 달라”는 말이 됐나 봐! 이번엔 내가 말하는 쪽이야.' : v.slice().sort().join() === SAY.slice().sort().join() ? '수달이 갸웃. 글자는 맞는데 순서가 이상한가 봐. 장터 말은 누구에게, 누가, 무엇을, 어떻게 순서였지?' : '수달이 갸웃. 무슨 말인지 모르겠나 봐. 수달의 부탁을 다시 읽어 보자.', 7000);
      }
      api.save(); api.render();
    }, 'plain-btn ts-ok').textContent = '수달에게 말하기';
  }
  const gateClick = (api) => { if (api.flags.gate) api.win(); else { api.sfx('step'); see(api, '수달의 말', trRows('otter', api.flags).flat().filter((g) => G[g])); api.zoom('gate'); } };

  const rubImg = (l) => uri(120, 130, `<path d="${l ? 'M6 8 L88 5 L80 40 L92 70 L82 124 L8 122 Z' : 'M30 6 L112 8 L114 122 L34 125 L44 72 L28 40 Z'}" fill="#3b3733" stroke="#17120e" stroke-width="4" stroke-linejoin="round"/>${mark(l ? 'you' : 'lft', l ? 24 : 56, 18, 38, '#f1e7d2', 9)}${mark(l ? 'flower' : 'rgt', l ? 24 : 56, 72, 38, '#f1e7d2', 9)}`);
  const POSY = uri(120, 130, `<path d="M60 124 L42 62 M60 124 L60 58 M60 124 L80 62 M50 92 L28 84 M70 92 L94 82" stroke="#2d5a2a" stroke-width="7" stroke-linecap="round"/><path d="M42 104 L78 104 L84 126 L36 126 Z" fill="#b8472f" stroke="#2b1608" stroke-width="4" stroke-linejoin="round"/>` + [[34, 46], [62, 28], [90, 48], [62, 62]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x + 12 * Math.cos((a - 90) / 57.3)}" cy="${y + 12 * Math.sin((a - 90) / 57.3)}" r="9" fill="#fff3dc" stroke="#2b1608" stroke-width="3"/>`).join('') + `<circle cx="${x}" cy="${y}" r="7" fill="#eaa53a" stroke="#2b1608" stroke-width="3"/>`).join(''));
  const LETTERIMG = uri(252, 238, `<path d="M4 8 L246 3 L249 232 L5 235 Z" fill="#fff6dd" stroke="#2b1608" stroke-width="5"/>` + lines({}, LETTER, 14, 16));

  Engine.registerRoom({
    id: 'glyphmarket', chapter: '22장', title: '말이 다른 장터', assets: 'assets/rooms/glyphmarket/',
    sky: ['assets/rooms/glyphmarket/bg/north.webp', 'assets/rooms/glyphmarket/bg/north.webp'],
    order: ['north', 'east', 'south', 'west'], start: 'north', hintWait: 45, isLit: () => true, ambient: () => 'sea',
    guide: { name: '재잘', img: 'assets/rooms/glyphmarket/props/jj_sad.webp' },
    intro: '돌 문을 지나니 등불 켜진 부두 장터야. 그런데 말소리도 간판도 하나도 못 알아듣겠어. 횃대 위 새가 나를 빤히 봐.',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i);
      if (f.nuts && !f.boat && !GOODS.some(has)) { fix.give('shell'); f.tr = 0; }
      if (f.boat && !f.letter && !has('letter')) fix.give('letter');
      if (f.fox && !f.rL && !has('rubL')) fix.give('rubL');
      if (f.map && !f.rR && !has('rubR')) fix.give('rubR');
      if (f.stone && !f.gate && !has('posy')) fix.give('posy');
      if (f.gate && !has('drawing')) fix.give('drawing');
    },

    items: {
      bucket: { name: '물 양동이', img: IT('bucket'), desc: '우물물을 길어 올리는 양동이.' }, pan: { name: '프라이팬', img: IT('pan'), desc: '불 위에 올려 요리하는 팬.' },
      pine: { name: '솔가지', img: IT('pine'), desc: '솔방울이 달린 가지. 숲 냄새가 나.' }, net: { name: '그물', img: IT('net'), desc: '물고기를 잡는 그물. 짠 냄새가 나.' },
      shell: { name: '조개', img: IT('shell'), desc: '반들반들한 소라 조개. 장터에서 바꿀 수 있겠어.' }, salt: { name: '소금 자루', img: IT('salt'), desc: '하얀 소금이 가득한 자루.' },
      cheese: { name: '치즈', img: IT('cheese'), desc: '고소한 냄새가 솔솔.' }, bell: { name: '작은 종', img: IT('bell'), desc: '흔들면 딸랑딸랑.' },
      lamp: { name: '등잔', img: IT('lamp'), desc: '작은 불이 켜진 등잔.' }, rope: { name: '밧줄', img: IT('rope'), desc: '배를 묶을 만큼 튼튼한 밧줄.' },
      letter: { name: '길 안내문', img: LETTERIMG, desc: '종이배를 펼치니 나온 글. 세 줄이야. 서쪽 지도에 대 보자.' },
      rubL: { name: '탁본 왼쪽', img: rubImg(true), desc: '비석을 숯으로 문질러 뜬 종이. 비석에 대면 닳은 글자가 보일 거야.' }, rubR: { name: '탁본 오른쪽', img: rubImg(false), desc: '탁본의 오른쪽 조각.' },
      posy: { name: '꽃다발', img: POSY, desc: '비석 밑에 핀 꽃 한 아름. 꽃이 많아!' },
      drawing: { name: '두 번째 그림', img: IT('drawing'), desc: '해와 배, 빈칸 여섯 개. 두 아이가 비밀 글자를 적던 종이야. 한 아이 이름은 지워져 있어.' },
    },
    combos: [{ a: 'rubL', b: 'rubR', say: '찢어진 자리가 꼭 맞아! 그런데 종이만으론 못 읽겠어. 비석에 대 보자.' }],

    views: {
      north: {
        name: '비석 광장', bg: 'bg/north.webp',
        objects: [
          { id: 'nsign', x: 212, y: 152, w: 130, h: 70, img: (s) => board(F(s), ['water', 'house']), cls: 'ts-fit', hit: [198, 145, 158, 85], label: '우물 옆 간판', click: (api) => { see(api, '우물 옆 간판', ['water', 'house']); api.sfx('tap'); say(api, '우물 바로 위 간판이야. 두 글자가 나란히 붙어 있어.'); } },
          H('well', [105, 300, 295, 330], '우물', '깊은 우물. 두레박에 맑은 물이 찰랑찰랑해.'),
          H('stone', [690, 215, 200, 380], '비석', null, { click: (api) => { const f = api.flags; if (!f.rL && !f.rR) { say(api, '오래된 비석. 글자가 비바람에 닳아서 하나도 안 보여. 옛날에 누가 본떠 둔 게 있으면 좋을 텐데.', 5600); api.sfx('tap'); } else api.zoom('stone'); }, use: stoneUse, wrong: '비석에는 안 맞아.' }),
          H('flowersN', [600, 515, 90, 85], '비석 밑 꽃', '하얀 꽃이 피어 있어. 향기가 좋아.'),
          H('shipN', [915, 180, 110, 200], '돛단배', '돛단배가 천천히 흔들려.'),
          H('fireN', [1245, 470, 220, 240], '화덕', '모닥불 위에서 수프가 보글보글. 뜨거워!'),
          pick('bucket', 418, 640, 104, '우물 옆에 남는 양동이가 있었어.'), pick('pan', 1120, 690, 118, '화덕 옆에 놓인 프라이팬을 챙겼어.'), pick('net', 892, 452, 150, '말뚝에 걸린 그물을 챙겼어.'),
          { id: 'jjr', img: (s) => (!F(s).book ? 'props/jj_sad.webp' : F(s).jj && jjCur(s).g[0] === 'paper' ? 'props/jj_wow.webp' : 'props/jj_point.webp'), x: 1035, y: 232, w: 180, h: 192, cls: 'ts-fit gm-foot', show: (s) => !F(s).gate && !(F(s).jj && jjCur(s).flip) },
          { id: 'jjl', img: 'props/jj_point.webp', x: 1010, y: 232, w: 180, h: 192, cls: 'ts-fit gm-foot gm-flip', show: (s) => !F(s).gate && !!F(s).jj && !!jjCur(s).flip },
          { id: 'jjs', img: 'props/jj_sing.webp', x: 1015, y: 225, w: 210, h: 200, cls: 'ts-fit gm-foot', show: (s) => !!F(s).gate },
          H('jj', [1035, 235, 170, 190], '재잘', null, { click: jaejal, wrong: '재잘이 고개를 갸웃해. 그건 필요 없나 봐.' }),
          { id: 'jjb', x: 1068, y: 122, w: 92, h: 128, img: (s) => bubble(F(s), [jjCur(s).g], 42), cls: 'ts-fit gm-top', show: (s) => !!F(s).jj && !!F(s).jjOn && !F(s).gate },
          bookObj('n'),
        ],
      },
      east: {
        name: '간판 넷', bg: (s) => (F(s).open ? 'bg/east_hung.webp' : 'bg/east.webp'),
        objects: [
          ...signObjs,
          ...SX.map((x, i) => H('stall' + i, [x - 150, 500, 290, 200], NM[i] + ' 가게', (s) => (F(s).open ? '가게 문이 활짝 열렸어.' : '주인이 안 보여. 간판 밑 갈고리가 비어서 아직 안 연 걸까?'))),
          { id: 'drysg', x: 104, y: 622, w: 112, h: 66, img: (s) => plate(F(s), ['water', 'not']), cls: 'ts-fit', hit: [100, 600, 125, 115], label: '빈 통 팻말', click: (api) => { see(api, '빈 통의 팻말', ['water', 'not']); api.sfx('tap'); say(api, '통을 들여다보니 바싹 말라 텅 비었어. 바닥에 구멍이 났네. 팻말에 두 글자.'); } },
          ...['crab', 'goat', 'cat', 'mole', 'mouse'].flatMap(trader),
          bookObj('e'),
        ],
      },
      south: {
        name: '다람쥐 가게와 인형극', bg: 'bg/south.webp',
        objects: [
          H('shopS', [90, 380, 440, 270], '다람쥐 가게', '유리병마다 도토리와 호두가 가득. 다람쥐는 바빠서 꼬리만 보여.'),
          H('squirrel', [215, 165, 245, 115], '다람쥐 간판', '다람쥐 조각. 앞발 손가락을 세어 보니… 하나, 둘, 셋, 넷. 네 개야!', { look: '다람쥐 조각. 앞발 손가락을 세어 보니… 하나, 둘, 셋, 넷. 네 개야!' }),
          { id: 'beadsS', x: 588, y: 380, w: 140, h: 215, img: uri(140, 215, [[20, 12], [20, 65], [20, 120], [48, 120]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="14" fill="#c4502e" stroke="#2b1608" stroke-width="3.5"/>`).join('')), hit: [555, 350, 190, 315], label: '구슬 셈판', click: (api) => { api.sfx('step'); if (!api.flags.nuts) say(api, '셈판에 구슬이 놓여 있어. 다람쥐가 빈 자루를 흔들어. 이만큼 호두를 담아 달라는 거야!', 5600); api.zoom('count'); }, wrong: '구슬 셈판에는 안 써.' },
          H('stageS', [905, 300, 405, 365], '작은 무대', null, { click: (api) => { api.sfx('step'); if (!api.flags.play) { api.flags.play = [0, 0]; say(api, PLAY[0].s[0].t); } api.zoom('stage'); }, wrong: '인형극 무대야. 그건 안 써.' }),
          H('bellS', [1325, 205, 145, 195], '장터 종', null, { click: (api) => { const f = api.flags; see(api, '커다란 장터 종의 이름표', ['big']); api.sfx('tap'); say(api, f.nuts && !f.boat ? `집채만 한 종에 글자 하나. 물건을 한 번 바꿀 때마다 울려. 앞으로 ${5 - (f.tr || 0)}번!` : '집채만 한 종이야! 올려다보니 목이 아파. 글자 하나가 붙어 있어.'); } }),
          { id: 'bellsg', x: 1357, y: 228, w: 76, h: 78, img: (s) => plate(F(s), ['big']), cls: 'ts-fit' },
          pick('pine', 610, 690, 116, '바닥에 떨어진 솔가지를 주웠어. 숲 냄새가 나.'),
          bookObj('s'),
        ],
      },
      west: {
        name: '부두 문', bg: (s) => (F(s).gate ? 'bg/west_open.webp' : 'bg/west.webp'),
        objects: [
          H('hut', [160, 400, 85, 220], '문지기 오두막', '창 안에 배 그림이 잔뜩 붙어 있어.'),
          { id: 'hutsg', x: 160, y: 330, w: 76, h: 78, img: (s) => plate(F(s), ['house']), cls: 'ts-fit', label: '오두막 문패', click: (api) => { see(api, '오두막 문패', ['house']); api.sfx('tap'); say(api, '오두막 문 위의 문패. 글자 하나야.'); } },
          { id: 'oilsg', x: 86, y: 622, w: 120, h: 72, img: (s) => plate(F(s), ['fire', 'not']), cls: 'ts-fit', hit: [80, 600, 135, 105], label: '기름통 팻말', click: (api) => { see(api, '기름통의 팻말', ['fire', 'not']); api.sfx('tap'); say(api, '등잔 기름통이야. 기름 냄새가 코를 찔러. 큼지막한 팻말에 두 글자. 뭘 조심하라는 걸까?', 5200); } },
          H('gate', [640, 300, 320, 310], '부두 문', null, { click: gateClick, wrong: '문이 아니라 수달에게 줘야 할까?' }),
          { id: 'minimap', x: 1203, y: 302, w: 262, h: 146, img: 'props/minimap.webp', hit: [1195, 290, 275, 145], label: '마을 지도', click: (api) => { api.sfx('step'); api.zoom('map'); }, use: { letter: (api) => { api.flags.letter = true; api.take('letter'); api.sfx('scrape'); api.zoom('map'); say(api, '안내문을 지도 옆에 붙였어. 왼쪽 다리에서 출발해 갈림길을 차례로 누르면 붉은 실로 길을 그을 수 있어.', 6400); } }, wrong: '지도에는 안 맞아.' },
          ...[1147, 1262, 1378].map((x, i) => ({ id: 'fx' + i, x: x - 48, y: 440, w: 96, h: 131, img: (s) => `props/fox_${F(s).fox ? 'f' : 'm'}${i + 1}.webp`, cls: 'ts-fit' })),
          H('foxes', [1092, 445, 340, 190], '여우 셋과 상자', null, { click: (api) => { api.sfx('step'); if (!api.flags.fox) say(api, '똑같은 가면을 쓴 여우 셋. 상자 하나에만 뭔가 들었나 봐.'); api.zoom('masks'); }, wrong: '여우들이 고개를 저어.' }),
          ...trader('otter'),
          bookObj('w'),
        ],
      },
    },

    zooms: {
      book: { bg: 'zoom/notebook.webp', dimLit: 0, widget: bookWidget },
      count: { bg: 'zoom/abacus.webp', dimLit: 0, widget: countWidget },
      stage: { bg: 'zoom/stage.webp', dimLit: 0, widget: stageWidget },
      masks: { bg: 'zoom/masks.webp', dimLit: 0, widget: maskWidget },
      map: { bg: 'zoom/map.webp', dimLit: 0, widget: mapWidget, objects: [{ id: 'mapuse', x: 0, y: 0, w: 0, h: 0, img: '', hit: [90, 110, 1370, 690], label: '지도판', look: '마을 지도야. 이름표 몇 개가 붙어 있어.', use: { letter: (api) => { api.flags.letter = true; api.take('letter'); api.sfx('scrape'); say(api, '안내문을 지도 옆에 붙였어. 왼쪽 다리에서 출발해 갈림길을 차례로 누르면 붉은 실로 길을 그을 수 있어.', 6400); } } }] },
      stone: { bg: 'zoom/stone.webp', dimLit: 0, widget: stoneWidget, objects: [{ id: 'stuse', x: 0, y: 0, w: 0, h: 0, img: '', hit: [600, 150, 400, 540], label: '비석 앞면', look: (s) => (F(s).rL && F(s).rR ? '위에서 아래로 읽는 글이야. 빈칸을 고르고 오른쪽 글자판에서 글자를 넣어 보자.' : '반쪽은 아직 닳아서 안 보여. 탁본이 한 조각 더 있을 거야.'), use: stoneUse }] },
      gate: { bg: 'zoom/gate.webp', dimLit: 0, widget: gateWidget },
    },

    hints(s) {
      const f = s.flags, has = (i) => s.inv.includes(i), at = f.at || {}, ok = f.ok || {};
      if (f.gate) return { key: 'out', steps: ['부두 문이 열렸어요!', '서쪽이에요.', '열린 부두 문을 누르세요.'] };
      if (!f.book) return { key: 'jj', steps: ['횃대 위의 새가 할 말이 있나 봐요.', '북쪽 비석 오른쪽이에요.', '재잘을 누르세요.'] };
      if (!ok[0]) return { key: 'g0', steps: ['재잘을 여러 번 누르면 몸짓이 바뀌어요.', '재잘이 무엇을 가리키는지 보세요. 우물, 화덕, 비석 밑이에요.', '왼쪽 아래 수첩의 첫 줄을 물, 불, 꽃으로 채우세요.'] };
      if (!f.open) return { key: 'sign', steps: ['간판은 두 글자가 합쳐 한 낱말이 돼요. 북쪽 우물 옆 간판도 보세요.', '물+집은 우물, 불+집은 부엌이에요. 서쪽 지도의 이름표를 보면 나무+점 셋도 알 수 있어요.', '동쪽 갈고리에 왼쪽부터 양동이, 프라이팬, 솔가지, 그물을 거세요. (양동이·팬·그물은 북쪽, 솔가지는 남쪽)'] };
      if (!f.nuts) return { key: 'nuts', steps: ['남쪽 셈판의 쪽지 셋을 견줘 보세요. 호두 다섯 개가 구슬 둘이에요.', '다람쥐는 손가락이 넷이라, 구슬 넷이 차면 윗줄 구슬 하나로 바꿔요. 맨 윗줄 하나는 가운뎃줄 넷과 같아요.', '16 + 4 + 2. 호두 22개를 담아 주세요.'] };
      if (!f.boat) return { key: 'trade', steps: ['상인마다 받고 싶은 것과 주는 것을 말해요. 남쪽 인형극 첫째 이야기를 보면 누가 주는지 알 수 있어요.', '첫 줄이 상인이 받고 싶은 것, 마지막 줄이 주는 것이에요. 고양이는 두 가지 중 아무거나 받아요. 치즈 쪽으로 가면 멀어요.', '게(조개→소금), 고양이(소금→등잔), 두더지(등잔→밧줄), 서쪽 수달(밧줄→종이배) 순서로 바꾸세요.'] };
      if (!allKnown(f)) {
        const i = [1, 2, 3, 4].find((k) => !ok[k]);
        return { key: 'g' + i, steps: ['수첩에 빈 줄이 남았어요. 기호를 고르면 어디서 봤는지 나와요.', { 1: '남쪽 인형극 첫째 이야기예요. 생쥐도 염소도 제 가슴을 두드리며 같은 글자를 말해요. 그러니 이름은 아니에요.', 2: '서쪽 지도의 이름표를 모두 눌러 보세요. 숲과 큰 나무에 같은 글자가 있어요.', 3: '남쪽 큰 종, 동쪽 빈 통과 서쪽 기름통의 팻말, 북쪽 재잘의 네 번째 몸짓이에요.', 4: '남쪽 인형극 둘째 이야기예요. 움직일 때마다 나오는 글자와 방향마다 다른 글자가 있어요.' }[i], { 1: '왼쪽 둘째 줄: 나, 너, 주다.', 2: '왼쪽 셋째 줄: 나무, 집, 많다.', 3: '오른쪽 첫 줄: 크다, 아니다, 종이.', 4: '오른쪽 둘째 줄: 가다, 왼쪽, 오른쪽.' }[i]] };
      }
      if (!f.fox) { const M = MASK[(f.mk || 0) % 3]; return { key: 'fox' + (f.mk || 0), steps: ['서쪽 여우 셋 중 참말을 하는 건 딱 한 명이에요.', '종이가 어느 상자에 있다고 정해 놓고, 참말이 몇 개인지 세어 보세요. 딱 하나가 되는 상자를 찾아요.', `지금은 ‘${W[BOXG[M.ans]]}’ 이름표가 붙은 상자예요.`] }; }
      if (!f.map) return { key: 'map', steps: ['종이배 속 길 안내문을 서쪽 지도에 대 보세요.', '큰 나무 왼쪽 길, 연기 나는 집은 왼쪽이 아닌 쪽, 마지막은 물이 많은 곳이에요. 같은 갈림길은 두 번 지나지 않아요.', '다리 → 나무 왼쪽 위 → 나무 왼쪽 아래 → 가게 아래 → 연기 나는 집 왼쪽 아래 → 맨 오른쪽 → 연기 나는 집 왼쪽 위 → 나무 오른쪽 위 → 부두 순서로 누르세요.'] };
      if (!f.stone) return { key: 'stone', steps: ['탁본 두 조각을 북쪽 비석에 대고, 위에서 아래로 한 줄씩 읽어요.', '첫 두 줄은 서로 주고받는 이야기예요. 셋째 줄은 왼쪽과 오른쪽 중 한쪽으로만 가요. 빈칸에 남은 자국도 보세요.', '왼쪽부터 나, 너, 아니다를 넣으세요.'] };
      return { key: 'say', steps: ['서쪽 수달이 무엇을 부탁하는지 읽어 보세요.', '수달의 말을 그대로 따라 하면 “네가 나에게 달라”는 뜻이 돼요. 말하는 사람이 바뀌면 나와 너도 바뀌어요.', '부두 문에 너, 나, 꽃, 많다, 주다를 차례로 넣고 말하세요.'] };
    },

    ending: {
      title: '둘이 만든 말',
      text: ['재잘이 처음으로 소리 내어 말했어요. “고, 고마워! …이건 둘이 만든 말이었어. 한 명은 봄. 한 명은… 아, 부리 끝에서 맴돌아!”', '그림 속 빈칸 여섯 개에는 비밀 글자가 희미하게 남아 있었지요.', '부두 끝에 커다란 상자 모양 배가 기다리고 있어요. 뚜껑에는 마술 모자가 그려져 있네요.'],
      next: '5편 · 23장 「담비 마술사의 상자」는 만드는 중이에요',
      image: 'assets/rooms/glyphmarket/bg/west_open.webp',
    },
  });
})();
