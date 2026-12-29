/* 21장 「두 계절 오두막」 (5편 1장) — 옛날 여름 ↔ 지금 겨울.
 * 규칙: 덧문을 닫았다 열면 계절이 바뀐다. 물건은 제 계절에 남고(가방이 둘), 여름에 남겨 둔 것만 겨울까지 간다.
 *  남겨 둘 자리 넷: 창가(볕) · 처마 밑(낙숫물) · 난로 옆 상자(마른 곳) · 돌 문 옆(어둡고 축축)
 *  1 꿀을 마른 곳에 → 도담이 맛보고 키 표시를 기억해 낸다 (꿀은 오래 안 상한다)
 *  2 키 표시: 나무는 꼭대기에서 자라 줄기의 표시는 올라가지 않는다 → 여름에 본 다섯째 널빤지 → 녹슨 열쇠
 *  3 열쇠: 여름 널빤지에서 새 열쇠 → 기름병에 담아 상자에 → 반짝이는 열쇠
 *  4 납작돌을 처마 밑에 → 고리 돌 (낙숫물이 댓돌을 뚫는다)
 *  5 도토리를 창가에 → 참나무 → 다락 → 끝 빠진 막대
 *  6 나이테: 껍질 쪽부터 좁은 테 4·7·12 → 달력 서랍 → 창문 열쇠
 *  7 얼음 쐐기: 돌 상자 틈에 물 + 창 열기 → 쩍 → 놋쇠 끝
 *  8 고리 돌 + 놋쇠 막대 + 열쇠 → 돌 문 */
(function () {
  const F = (s) => s.flags;
  const win = (s) => F(s).season !== 'summer'; // 겨울(지금)인가
  const spots = (f) => f.spot || (f.spot = {});
  const got = (f) => f.got || (f.got = {});
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const say = (api, t, ms, o) => api.say(t, ms || 0, o);
  const box = (container, cls) => {
    let b = container.querySelector('.' + cls);
    if (!b) { b = document.createElement('div'); b.className = cls + ' ts-layer'; container.appendChild(b); }
    b.innerHTML = ''; return b;
  };
  const hot = (parent, label, css, fn, cls) => {
    const b = document.createElement('button'); b.className = cls || 'ng-hot'; b.setAttribute('aria-label', label);
    b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(e); }; parent.appendChild(b); return b;
  };
  const add = (parent, cls, css, html) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; d.innerHTML = html || ''; parent.appendChild(d); return d; };
  const H = (id, hit, label, look, more) => Object.assign({ id, x: 0, y: 0, w: 0, h: 0, img: '', hit, label, look }, more || {});
  const S = (o) => Object.assign({}, o, { show: (s) => !win(s) && (!o.show || o.show(s)) });
  const W = (o) => Object.assign({}, o, { show: (s) => win(s) && (!o.show || o.show(s)) });

  /* ── 계절 바꾸기: 가방도 계절마다 따로 ── */
  function shutters(api) {
    const f = api.flags, s = api.s;
    if (!f.talk) { say(api, '덧문이 뻑뻑해. 먼저 서쪽 의자 옆 할아버지께 여쭤보자.'); api.sfx('locked'); return; }
    const toSummer = win(s);
    if (toSummer) { f.bagW = s.inv.slice(); s.inv = (f.bagS || []).slice(); f.season = 'summer'; } else { f.bagS = s.inv.slice(); s.inv = (f.bagW || []).slice(); f.season = 'winter'; }
    s.sel = null; api.sfx('creak'); api.flash(toSummer ? '#2a1808' : '#0c1420', 1100); api.save(); api.render();
    if (toSummer && !f.seenS) { f.seenS = true; say(api, '덧문을 닫았다 여니… 여름이야! 나무 냄새가 새것이고, 저기 어린 도담이 있어. 겨울 물건은 가방에서 사라졌네. 제 계절에 남는구나.', 7600, { note: '두 계절' }); } else if (!toSummer && !f.seenW) { f.seenW = true; say(api, '다시 겨울. 여름 물건은 여름에 두고 왔어. 하지만 여름에 어딘가 남겨 둔 건… 지금도 그 자리에 있을까?', 6400); } else say(api, toSummer ? '덧문을 닫았다 열었어. 매미 소리, 옛날 여름이야.' : '덧문을 닫았다 열었어. 소복소복, 지금 겨울이야.');
  }

  /* ── 여름에 남겨 두기 ── */
  const SPOT = {
    window: { name: '창가 바닥', desc: '볕이 제일 잘 드는 바닥이야. 널 틈으로 흙이 보여.' },
    eaves: { name: '처마 밑', desc: '처마 끝에서 물방울이 똑, 똑. 언제나 같은 자리에 떨어져.' },
    hearth: { name: '난로 옆 상자', desc: '빈 나무 상자. 난로 옆이라 바싹 말라 있어.' },
    dark: { name: '돌 문 옆 구석', desc: '볕이 안 드는 구석. 바닥이 늘 축축해서 고사리가 자라.' },
  };
  const LEAVE = ['acorn', 'stone', 'honey', 'bread', 'key', 'key_oil', 'key_water', 'key_paper'];
  const NAME = { acorn: '도토리', stone: '납작한 돌', honey: '꿀단지', bread: '빵', key: '쇠 열쇠', key_oil: '기름병 속 열쇠', key_water: '물병 속 열쇠', key_paper: '종이로 싼 열쇠' };
  const jo = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
  const IMG = (c) => 'items/' + c + '.webp';
  const allS = (s) => [...(win(s) ? F(s).bagS || [] : s.inv), ...Object.values(spots(F(s)))];
  const hasS = (s, base) => allS(s).some((c) => c && c.split('_')[0] === base);
  function place(api, k, c) {
    const f = api.flags, sp = spots(f);
    if (sp[k]) { say(api, `${SPOT[k].name}에는 벌써 ${jo(NAME[sp[k]], '이', '가')} 있어. 자리마다 하나씩만 둘 수 있어.`); api.sfx('nope'); return; }
    sp[k] = c; got(f)[k] = false; api.take(c); api.sfx(k === 'window' && c === 'acorn' ? 'dig' : 'tap'); api.save();
    say(api, k === 'window' && c === 'acorn' ? '널 틈 흙에 도토리를 꼭꼭 눌러 심었어. 겨울엔 어떻게 되어 있을까?' : `${SPOT[k].name}에 남겨 뒀어. 오랜 세월이 지나면 어떻게 될까?`);
  }
  function pickUp(api, k, n) {
    const f = api.flags, sp = spots(f), c = sp[k];
    if (!c) { say(api, SPOT[k].desc + (f.kidTalk ? ' 여기에 물건을 남겨 둘 수 있겠다.' : '')); api.sfx('tap'); return; }
    sp[k] = null; api.give(c === 'key_water' || c === 'key_paper' ? 'key' : c, n);
    say(api, c === 'key_water' || c === 'key_paper' ? '도로 꺼내서 열쇠만 챙겼어. 다른 방법을 써 보자.' : '도로 가방에 넣었어.');
  }
  // 오랜 세월이 지난 뒤의 모습: { img, say, give }
  function aged(c, k) {
    const dry = k === 'hearth' || k === 'window';
    if (c === 'acorn') return { img: 'acorn', say: { eaves: '물에 잠겨 까맣게 썩은 도토리야. 물이 너무 많았어.', hearth: '바싹 마른 도토리가 그대로 있어. 흙도 볕도 없으니 싹이 안 텄네.', dark: '도토리에서 하얗고 가느다란 싹이 나왔다가 시들었어. 볕을 못 봤구나.' }[k] };
    if (c === 'stone') return k === 'eaves' ? { img: 'ring', give: 'ring', say: '세상에, 납작돌 한가운데가 뻥 뚫렸어! 작은 물방울이 오랜 세월 같은 자리를 두드린 거야.' } : { img: 'stone', say: '납작한 돌이 그대로 있어. 돌은 가만히 두면 안 변하나 봐. 뭔가 계속 두드려 줘야…' };
    if (c === 'honey') return dry ? { img: 'honey', give: 'honey_old', say: '꿀단지야! 뚜껑을 여니 달콤한 냄새 그대로야. 꿀은 이렇게 오래 두어도 안 상하는구나.' } : { img: 'honey', say: '단지에 빗물이 스며 꿀이 묽어졌어. 시큼한 냄새가 나. 젖지 않는 곳이면 괜찮았을 텐데.' };
    if (c === 'bread') return { img: 'bread_bad', say: '으, 돌처럼 굳고 곰팡이가 폈어. 빵은 오래 못 가네.' };
    if (c === 'key_oil') return dry ? { img: 'key_oil', give: 'key_good', say: '기름을 닦아 내니… 반짝! 열쇠가 하나도 안 녹슬었어. 기름이 물과 공기를 막아 준 거야.' } : { img: 'key_oil', say: '코르크 마개가 눅눅하게 썩어서 기름이 다 샜어. 열쇠도 벌겋게 녹슬었네.' };
    return { img: 'key_rust', say: { key: '그냥 둔 열쇠는 온통 시뻘건 녹이야.', key_water: '물속의 열쇠는 흐물흐물 녹슬었어. 쇠에 물은 안 되겠다.', key_paper: '종이가 삭아서 바람이 들었어. 열쇠도 녹투성이야.' }[c] + ' 이걸론 문을 못 열어.' };
  }
  function openWinter(api, k, n) {
    const f = api.flags, c = spots(f)[k];
    if (k === 'window' && c === 'acorn') { api.zoom('attic'); return; }
    if (!c || got(f)[k]) { say(api, { window: '햇볕 드는 바닥에 흙이 드러나 있어. 옛날에 여기 뭔가 심었더라면…', eaves: '고드름 끝에서 물방울이 똑, 똑. 옛날부터 늘 이 자리였겠지.', hearth: '낡은 나무 상자. 안은 바싹 말랐는데 비어 있어.', dark: '볕이 안 드는 구석. 시든 고사리뿐이야.' }[k]); api.sfx('tap'); return; }
    const a = aged(c, k); api.sfx(k === 'hearth' ? 'creak' : 'scrape');
    if (a.give) { got(f)[k] = true; if (a.give !== 'ring' || !f.dRing) api.give(a.give, n); api.sfx('shine'); }
    say(api, a.say, 5600);
  }
  // 벽 위의 자리 하나 = 여름 누르기 / 겨울 누르기 / 놓인 물건 그림
  const useAll = (k) => Object.fromEntries(LEAVE.map((c) => [c, (api) => place(api, k, c)]));
  const spotObjs = (k, hs, hw, p) => [
    S({ id: 'sp_' + k + '_si', x: p[0], y: p[1], w: p[2], h: p[2], img: (s) => IMG(spots(F(s))[k]), cls: 'ts-fit', show: (s) => !!spots(F(s))[k] && !(k === 'window' && spots(F(s))[k] === 'acorn') }),
    ...(k === 'hearth' ? [] : [W({ id: 'sp_' + k + '_wi', x: p[0], y: p[1], w: p[2], h: p[2], img: (s) => IMG(aged(spots(F(s))[k], k).img), cls: 'ts-fit', show: (s) => !!spots(F(s))[k] && !got(F(s))[k] && !(k === 'window' && spots(F(s))[k] === 'acorn') })]),
    S(H('sp_' + k + '_s', hs, SPOT[k].name, null, { click: (api, n) => pickUp(api, k, n), use: useAll(k), wrong: '그건 남겨 두지 않아도 돼.' })),
    W(H('sp_' + k + '_w', hw || hs, SPOT[k].name, null, { click: (api, n) => openWinter(api, k, n) })),
  ];

  /* ── 도담 ── */
  function oldTalk(api) {
    const f = api.flags;
    if (!f.talk) {
      f.talk = true; api.sfx('tap');
      say(api, '도담 할아버지: “저 돌 문 안에 친구와 그린 그림이 있단다. 문을 열려면 둥근 고리 돌, 긴 놋쇠 막대, 쇠 열쇠가 있어야 해.”', 7000, { who: 'old', note: '돌 문의 구멍 셋' });
      api.after(7200, () => say(api, '도담 할아버지: “북쪽 덧문을 닫았다 열어 보렴. 옛날 여름이 보일 게다. 물건을 들고 건널 순 없지만, 그때 남겨 둔 것은 지금까지 있지.”', 8000, { who: 'old', note: '덧문의 비밀' }));
      return;
    }
    if (f.door) { say(api, '도담 할아버지: “고맙다. 그 아이 이름이… 혀끝에 맴도는데. 다음 쪽은 말이 다른 장터란다.”', 0, { who: 'old' }); return; }
    if (!f.recall) { say(api, '도담 할아버지: “열쇠를 어디 감췄더라… 늙으니 가물가물해. 어릴 때 먹던 그 맛을 한 번만 보면 떠오를 텐데.”', 6400, { who: 'old', note: '도담의 기억' }); return; }
    if (!f.plank) { say(api, '도담 할아버지: “나무에 새긴 내 키 표시와 같은 높이 널빤지 뒤란다. 헌데 나무가 저리 컸으니 표시도 까마득히 올라갔으려나?”', 7000, { who: 'old' }); return; }
    const need = [!f.dRing && '둥근 고리 돌', !f.dRod && '긴 놋쇠 막대', !f.dKey && '안 녹슨 열쇠'].filter(Boolean);
    say(api, `도담 할아버지: “이제 ${need.join(', ')}만 있으면 되겠구나.”` + (!f.dRod && !f.rod ? ' “막대는 다락에 걸어 뒀는데 사다리가 삭아 버렸지. 창가에 나무라도 자랐으면 타고 오를 텐데, 허허.”' : !f.dRod && !f.tip ? ' “막대 끝의 놋쇠는 저 돌 상자에 넣었지. 뚜껑이 돌에 붙어 버렸지 뭐냐.”' : ''), 8200, { who: 'old' });
  }
  function giveHoney(api) {
    const f = api.flags; f.recall = true; api.take('honey_old'); api.sfx('shine');
    say(api, '도담 할아버지: “이 맛…! 생각났다! 나무에 내 키를 새기고, 바로 그 높이 널빤지 뒤에 쇠 열쇠를 감췄어. 동쪽 뒷문 옆이란다.”', 7600, { who: 'old', note: '도담의 키 표시' });
  }
  function kidTalk(api) {
    const f = api.flags;
    if (!f.kidTalk) {
      f.kidTalk = true; say(api, '어린 도담: “안녕! 난 도담이야. 오래오래 남기고 싶은 게 있으면 이 네 자리에 둬 봐. 그림도 그려 놨어!” (한 번 더 누르면 평면도를 봐요)', 7200, { who: 'kid', note: '남겨 둘 자리 넷' });
    } else api.zoom('plan');
  }

  /* ── 여름 물건 ── */
  function food(api, id, n) {
    const f = api.flags, o = id === 'honey' ? 'bread' : 'honey';
    if (hasS(api.s, id)) { say(api, `${jo(NAME[id], '은', '는')} 벌써 하나 챙겼어.`); return; }
    if (api.has(o)) api.take(o);
    if (Object.values(spots(f)).includes(o)) { say(api, '어린 도담: “간식은 한 번에 하나만이야! 남겨 둔 걸 먼저 가져와.”', 0, { who: 'kid' }); return; }
    api.give(id, n); say(api, id === 'honey' ? '작은 꿀단지를 하나 챙겼어.' : '갓 구운 빵을 하나 챙겼어. 고소해!');
  }
  function wrapKey(api, to, t) { api.take('key'); api.give(to); api.sfx('combine'); say(api, t); }
  const src = (id, take, have) => (api, n) => { if (hasS(api.s, id)) { say(api, have); return; } api.give(id, n); say(api, take); };

  /* ── 널빤지 벽 ── */
  const PL = [868, 787, 709, 627, 544, 463, 380, 297, 215, 133, 55]; // 아래에서 n번째 = PL[n-1]..PL[n]
  const MINE = 5, OTHER = 6;
  function plankClick(api, n) {
    const f = api.flags, w = win(api.s);
    if (!f.recall) { say(api, w ? '널빤지가 여러 장이야. 그냥 벽 같은데…' : '반듯한 새 널빤지야.'); return; }
    if (!w) {
      if (n === MINE && f.plank) { if (hasS(api.s, 'key')) { say(api, '빈자리야. 열쇠는 벌써 꺼냈어.'); return; } api.give('key'); say(api, '널빤지 뒤에 새 열쇠가 반짝! 이대로 두면 겨울엔 녹슬어 버려. 안 녹슬게 남겨 둘 방법이 없을까?', 6200); return; }
      say(api, n === MINE ? '어린 도담: “앗, 거긴 안 돼! 비밀 자리란 말이야. 어른이 되면 열 거야.”' : '똑똑. 꽉 막힌 소리야.', 0, { who: 'kid' }); return;
    }
    const t = left(f.jamP); if (t > 0) { say(api, `손이 시려. 조금만 녹이고… ${t}초`); return; }
    if (n === MINE) {
      if (f.plank) { say(api, '비어 있는 널빤지 뒤. 여름의 그 자리에는 아직 새 열쇠가 있을 거야.'); return; }
      f.plank = true; api.sfx('creak'); say(api, '열렸다! 나무는 꼭대기에서 자라니까 줄기의 표시는 그 높이 그대로였어. 그런데 열쇠가… 온통 녹슬어 바스러져. 여름의 새 열쇠를 안 녹슬게 남겨 둬야 해!', 8400, { note: '널빤지 뒤 열쇠' });
    } else {
      f.jamP = Date.now() + 6000; api.sfx('nope');
      say(api, n >= 8 ? '아무것도 없어. 나무가 컸다고 표시까지 위로 올라간 건 아닌가 봐. 여름에 표시를 다시 볼까?' : n === OTHER ? '여긴 비었어. 이 높이는… 도담 말고 다른 아이의 키였을지도 몰라.' : '똑똑. 꽉 막힌 벽이야. 여름의 표시 높이를 잘 보고 오자.');
    }
    api.save();
  }
  function planksWidget(c, api) {
    const b = box(c, 'ts-planks'), w = win(api.s);
    for (let n = 2; n <= 10; n++) hot(b, `널빤지 (아래에서 ${n}번째)`, `left:${w ? 660 : 640}px;top:${PL[n] + 5}px;width:${n > 9 ? 700 : 410}px;height:${PL[n - 1] - PL[n] - 10}px;`, () => { plankClick(api, n); api.render(); });
    if (w && api.flags.plank) add(b, 'ts-svg', 'left:676px;top:462px;width:298px;height:84px;', `<img src="${api.game.src('props/plankhole.webp')}" alt="">`);
    if (!w) {
      const y1 = (PL[MINE] + PL[MINE - 1]) / 2, y2 = (PL[OTHER] + PL[OTHER - 1]) / 2;
      const tag = (y, inner) => Paint.img('tag', 0, 0, 62, 134, `transform="translate(548 ${y + 31}) rotate(-90) translate(0 0)"`).replace('translate(0 0)', 'translate(0 0) scale(1 1)') + inner;
      const line = (y, c) => Paint.rope(`M534 ${y}q11 5 24 -1`, 8) + `<path d="M534 ${y}q11 5 24 -1" fill="none" stroke="${c}" stroke-width="8" opacity=".62"/>`;
      add(b, 'ts-marks', 'left:480px;top:340px;width:220px;height:240px;', `<svg viewBox="480 340 220 240" width="220" height="240">${line(y1, '#a8402f')}${line(y2, '#4d6a8a')}${tag(y1, `<g transform="translate(634 ${y1 + 3}) scale(1.1)" stroke="#3a1c0a" stroke-width="3" fill="#a8642c"><path d="M-20 12 L-22 -2 L-14 -4 L-12 -16 L-4 -10 L2 -20 L8 -10 L17 -14 L17 -2 Q26 4 22 12 Z"/><circle cx="14" cy="3" r="2.5" fill="#1c0d04" stroke="none"/></g>`)}${tag(y2, `<g transform="translate(634 ${y2})" stroke="#9a948c" stroke-width="9" stroke-linecap="round" opacity=".7"><path d="M-22 6 L16 -10 M-16 15 L24 -3 M-22 -6 L2 -16"/></g>`)}</svg>`);
      hot(b, '고슴도치 표시', `left:590px;top:${y1 - 34}px;width:74px;height:66px;`, () => { say(api, '고슴도치 그림 옆에 금이 그어져 있어. 도담의 키야! 바로 뒤 널빤지는 아래에서 몇 번째지?', 5600, { note: '도담의 키 표시 (여름)' }); });
      hot(b, '문질러 지운 표시', `left:590px;top:${y2 - 34}px;width:74px;height:66px;`, () => { say(api, '도담보다 조금 더 높은 금. 옆의 그림은 누가 문질러 지웠어. …친구가 한 명 더 있었구나.', 5600, { note: '지워진 표시' }); });
    }
  }

  /* ── 나이테 ── */
  const NARROW = [4, 7, 12], RINGS = 16;
  const WID = Array.from({ length: RINGS }, (_, i) => (NARROW.includes(i + 1) ? 0.36 : [1, 1.08, 0.94, 1, 1.05][i % 5]));
  const UNIT = 1 / (WID.reduce((a, b) => a + b, 0) + 0.8);
  const edge = (n) => 1 - WID.slice(0, n).reduce((a, b) => a + b, 0) * UNIT; // n번째 테 안쪽 가장자리 (0 = 껍질)
  function ringsWidget(c, api) {
    const b = box(c, 'ts-rings'), f = api.flags, on = f.ringOn || [];
    const cx = 459, cy = 477, rx = 352, ry = 398;
    const path = (k, seed) => { let d = ''; for (let i = 0; i <= 72; i++) { const a = (i / 72) * Math.PI * 2, w = 1 + 0.006 * Math.sin(a * 5 + seed) + 0.005 * Math.sin(a * 9 + 1); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * k * w).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * k * w).toFixed(1); } return d + 'Z'; };
    let g = '';
    for (let n = 0; n < RINGS; n++) g += `<path d="${path(edge(n), 1)}" fill="${on.includes(n + 1) ? '#e88f4a' : n % 2 ? '#dba868' : '#e3b577'}" stroke="none"/>`;
    g += `<path d="${path(edge(RINGS), 1)}" fill="#c98d4e"/>`;
    for (let n = 1; n <= RINGS; n++) g += `<path d="${path(edge(n), 1)}" fill="none" stroke="#6d3c17" stroke-width="3.4" opacity=".9"/><path d="${path(edge(n) + 0.007, 1)}" fill="none" stroke="#8d5526" stroke-width="2.4" opacity=".35"/>`;
    g += `<image href="${api.game.src('props/ringgrain.webp')}" x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" preserveAspectRatio="none"/>`; // 나뭇결·갈라진 금
    const d = add(b, 'ts-ringsvg', 'inset:0;', `<svg viewBox="0 0 1600 900" width="1600" height="900">${g}</svg>`);
    const s = d.querySelector('svg'); s.setAttribute('role', 'button'); s.setAttribute('aria-label', '나이테');
    s.onclick = (e) => {
      e.stopPropagation(); const [x, y] = api.game.toStage(e); const r = Math.hypot((x - cx) / rx, (y - cy) / ry); if (r > 1) return;
      let n = 1; while (n <= RINGS && r < edge(n)) n++; if (n > RINGS) return;
      f.ringOn = on.includes(n) ? on.filter((v) => v !== n) : [...on, n]; api.sfx('tap'); api.save(); api.render();
    };
    const t = add(b, 'ts-cap', 'left:960px;top:560px;width:470px;', '테를 누르면 색칠해서 표시할 수 있어요');
    t.style.pointerEvents = 'none';
  }

  /* ── 달력 서랍 ── */
  function calWidget(c, api) {
    const b = box(c, 'ts-cal'), f = api.flags, v = f.cal || (f.cal = [1, 1, 1]);
    const drop = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 -26 Q22 4 0 20 Q-22 4 0 -26Z" fill="#7fb0c8" stroke="#2c4654" stroke-width="4"/><path d="M-26 18 L26 -22" stroke="#a8402f" stroke-width="7" stroke-linecap="round"/></g>`;
    add(b, 'ts-svg', 'inset:0;', `<svg viewBox="0 0 1600 900" width="1600" height="900">${drop(716, 340)}${drop(812, 335)}${drop(908, 340)}</svg>`);
    if (f.calOpen) { add(b, 'ts-cap', 'left:560px;top:760px;width:480px;', '서랍은 열려 있어요'); return; }
    const p = add(b, 'ts-panel', 'left:1060px;top:180px;width:360px;height:430px;', '<div class="ts-ptitle">비가 안 온 해 셋</div><div class="ts-psub">올해를 1번으로 셉니다</div>');
    v.forEach((n, i) => {
      const x = 28 + i * 106;
      hot(p, `${i + 1}번째 칸 올리기`, `left:${x}px;top:118px;width:92px;height:64px;`, () => { v[i] = n % RINGS + 1; api.sfx('dial'); api.save(); api.render(); }, 'ts-arrow').textContent = '▲';
      add(p, 'ts-num', `left:${x}px;top:186px;width:92px;height:84px;`, String(n));
      hot(p, `${i + 1}번째 칸 내리기`, `left:${x}px;top:274px;width:92px;height:64px;`, () => { v[i] = (n + RINGS - 2) % RINGS + 1; api.sfx('dial'); api.save(); api.render(); }, 'ts-arrow').textContent = '▼';
    });
    hot(p, '서랍 당기기', 'left:60px;top:352px;width:240px;height:64px;', () => {
      const t = left(f.jamC); if (t > 0) { say(api, `서랍이 꽉 물렸어… ${t}초`); return; }
      const k = v.slice().sort((x, y) => x - y).join();
      if (k === NARROW.join()) { f.calOpen = true; api.sfx('unlock'); api.give('winkey'); say(api, '딸깍! 가문 해엔 나무가 조금밖에 못 자라 테가 좁아. 서랍 속에 작은 놋쇠 열쇠가 있었어.', 6000); } else {
        f.jamC = Date.now() + 8000; api.sfx('locked');
        say(api, k === NARROW.map((n) => RINGS + 1 - n).sort((x, y) => x - y).join() ? '덜컥. 가운데는 나무가 아기였을 때야. 올해 자란 테는 어느 쪽에 있을까?' : k === NARROW.map((n) => n - 1).join() ? '덜컥. 거의 다 왔어. 올해를 1번으로 세라고 했지?' : '덜컥. 비가 안 온 해엔 나무가 어떻게 자랐을까? 남겨진 기록이 이 방에 있을 거야.', 6000);
      }
      api.save(); api.render();
    }, 'plain-btn ts-ok').textContent = '서랍 당기기';
  }

  // 금을 따라 스며든 물: 어두운 테 · 맑은 물 · 반짝임
  const CR = ['M12 14C18 24 26 28 32 34C44 42 58 48 66 60C70 68 68 78 62 90', 'M115 128C114 146 116 164 110 176C102 190 84 196 78 208C72 222 74 238 70 250C76 262 80 272 82 282', 'M70 250C62 262 44 268 30 280'];
  const WET = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 285" width="260" height="570" fill="none" stroke-linecap="round" stroke-linejoin="round">${CR.map((d) => `<path d="${d}" stroke="#16323e" stroke-width="9" opacity=".75"/><path d="${d}" stroke="#5fa9c4" stroke-width="5.4"/><path d="${d}" stroke="#d6f2fa" stroke-width="1.8" stroke-dasharray="9 13 3 17" transform="translate(-1 -1)"/>`).join('')}<path d="M62 90C60 104 54 112 54 120" stroke="#5fa9c4" stroke-width="3" opacity=".7"/></svg>`);

  /* ── 돌 상자와 창 ── */
  function split(api) {
    const f = api.flags; f.split = true; f.tip = true; api.give('tip'); api.save(); api.sfx('splash'); api.flash('#dcefff', 1200); api.burst('spark', 890, 640, 30);
    say(api, '찬 바람이 쌩— 틈의 물이 얼면서… 쩍! 돌 상자가 갈라졌어! 물은 얼면 부피가 늘어나거든. 안에서 놋쇠 막대 끝이 나왔어. 창은 도로 닫자.', 7600);
  }
  function westWindow(api) {
    const f = api.flags;
    if (!f.winOpen) { say(api, '창에 작은 놋쇠 자물쇠가 달려 있어. 바깥은 꽁꽁 얼어붙는 추위야.'); api.sfx('locked'); return; }
    api.sfx('creak');
    if (f.wet && !f.split) { split(api); return; }
    api.flash('#e6f2ff', 900); say(api, f.split ? '으, 추워! 얼른 닫자.' : '창을 여니 살을 에는 바람이 쌩! 뭐든 금방 얼겠어. 으, 일단 닫자.');
  }
  function pour(api) {
    const f = api.flags;
    if (f.split) { say(api, '상자는 벌써 열렸어.'); return; }
    if (f.wet) { say(api, '틈에 물이 벌써 찰랑찰랑해. 난롯불 덕에 얼지는 않네.'); return; }
    f.wet = true; api.take('jug'); api.sfx('water'); say(api, '금이 간 틈으로 물이 쪼르르 스며들었어. 방 안이 따뜻해서 그냥 물 그대로야. 이 물이 만약…', 5600);
  }
  const boxClick = (api) => { const f = api.flags; api.sfx('tap'); say(api, f.split ? '얼음이 쪼갠 돌 상자. 속이 비었어.' : f.wet ? '틈에 물이 고여 있어. 따뜻해서 얼지 않아.' : '뚜껑이 몸통에 딱 붙었어. 망치로 두드려도 꿈쩍 안 해. 가느다란 금만 하나 가 있어.'); };

  /* ── 돌 문 ── */
  function doorUse(api, flag, item, t) {
    const f = api.flags; f[flag] = true; api.take(item); api.sfx('clink');
    if (f.dRing && f.dRod && f.dKey) {
      f.door = true; api.give('drawing'); api.save(); api.sfx('door'); api.flash('#fff3c4', 1500);
      say(api, '그르르릉… 돌 문이 열리고 여름 햇살이 쏟아져! 문 안쪽에 그림 한 장이 붙어 있었어. 나무 아래 두 아이… 그런데 한 아이의 이름이 지워졌어.', 8400, { note: '첫 번째 그림' });
    } else say(api, t);
  }
  function doorClick(api) {
    const f = api.flags;
    if (!win(api.s)) { say(api, '새로 만든 돌 문. 둥근 구멍, 긴 홈, 열쇠 구멍이 있어. 어린 도담: “어른이 되면 셋을 다 모아 열 거야!”', 5600); return; }
    if (f.door) { api.win(); return; }
    api.sfx('locked'); say(api, '돌 문에 구멍이 셋. ' + [[f.dRing, '둥근 구멍'], [f.dRod, '긴 홈'], [f.dKey, '열쇠 구멍']].map(([k, n]) => `${n}${k ? ' 채움' : ' 비었음'}`).join(', ') + '.');
  }

  const planSpot = (k, x, y, r) => [
    { id: 'pl_' + k + '_i', x: x - 45, y: y - 45, w: 90, h: 90, img: (s) => IMG(spots(F(s))[k]), cls: 'ts-fit', show: (s) => !!spots(F(s))[k] },
    H('pl_' + k, [x - r, y - r * 0.75, r * 2, r * 1.5], '평면도 ' + SPOT[k].name, null, { click: (api, n) => pickUp(api, k, n), use: useAll(k), wrong: '그건 남겨 두지 않아도 돼.' }),
  ];

  Engine.registerRoom({
    id: 'twoseasons',
    chapter: '21장',
    title: '두 계절 오두막',
    assets: 'assets/rooms/twoseasons/',
    sky: ['assets/rooms/twoseasons/bg/north_w.webp', 'assets/rooms/twoseasons/bg/north_w.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'west',
    hintWait: 45,
    isLit: () => true,
    ambient: (s) => (win(s) ? 'night' : 'garden'),
    guide: { name: '도담 할아버지', img: 'assets/rooms/twoseasons/props/old.webp' },
    intro: '책 표지, 할머니 이름 옆에 지우개 자국이 있었어. 문지르자 문이 열리고… 눈 덮인 오두막이야. 누가 의자 옆에 서 있어.',

    repair(s, fix) {
      const f = s.flags;
      if (!win(s)) return;
      const has = (i) => s.inv.includes(i);
      if (f.rod && !f.dRod && !has('rod') && !has('rod_full')) fix.give('rod');
      if (f.tip && !f.dRod && !has('tip') && !has('rod_full')) fix.give('tip');
      if (f.calOpen && !f.winOpen && !has('winkey')) fix.give('winkey');
      if (f.door && !has('drawing')) fix.give('drawing');
    },

    items: {
      acorn: { name: '도토리', img: IMG('acorn'), desc: '통통한 도토리. 참나무 씨앗이야.' },
      stone: { name: '납작한 돌', img: IMG('stone'), desc: '손바닥만 한 납작한 돌. 구멍은 없어.' },
      honey: { name: '꿀단지', img: IMG('honey'), desc: '여름 꿀이 가득 든 작은 단지.' },
      bread: { name: '빵', img: IMG('bread'), desc: '갓 구운 빵. 오늘 먹어야 맛있어.' },
      key: { name: '쇠 열쇠', img: IMG('key'), desc: '새로 만든 쇠 열쇠. 겨울에 본 건 녹투성이였는데…' },
      key_oil: { name: '기름병 속 열쇠', img: IMG('key_oil'), desc: '기름에 푹 잠긴 열쇠. 물도 공기도 닿지 않아.' },
      key_water: { name: '물병 속 열쇠', img: IMG('key_water'), desc: '물에 잠긴 열쇠.' },
      key_paper: { name: '종이로 싼 열쇠', img: IMG('key_paper'), desc: '종이로 꽁꽁 싸고 끈으로 묶었어.' },
      honey_old: { name: '오래된 꿀단지', img: IMG('honey'), desc: '오랜 세월이 지나도 달콤한 냄새 그대로야.' },
      ring: { name: '고리 돌', img: IMG('ring'), desc: '물방울이 뚫어 놓은 둥근 고리 돌.' },
      key_good: { name: '반짝이는 열쇠', img: IMG('key'), desc: '기름 덕분에 하나도 안 녹슨 쇠 열쇠.' },
      rod: { name: '끝 빠진 막대', img: IMG('rod'), desc: '긴 나무 막대. 끝에 뭔가 끼웠던 자국이 있어.' },
      tip: { name: '놋쇠 끝', img: IMG('tip'), desc: '막대 끝에 끼우는 둥근 놋쇠 마개.' },
      rod_full: { name: '놋쇠 막대', img: IMG('rod_full'), desc: '끝에 놋쇠를 끼운 긴 막대. 돌 문의 긴 홈에 꼭 맞겠어.' },
      winkey: { name: '작은 놋쇠 열쇠', img: IMG('winkey'), desc: '창문 자물쇠처럼 작은 데 맞을 열쇠.' },
      jug: { name: '물 주전자', img: IMG('jug'), desc: '물이 찰랑찰랑 담긴 주전자.' },
      drawing: { name: '첫 번째 그림', img: IMG('drawing'), desc: '나무 아래 손을 잡은 두 아이. 한 아이 밑에는 “봄”, 다른 아이 이름은 지워져 있어.' },
    },
    combos: [
      { a: 'rod', b: 'tip', result: 'rod_full', say: '딸깍! 막대 끝에 놋쇠가 꼭 끼워졌어.' },
      { a: 'bread', b: 'honey', say: '맛있겠다! 하지만 지금 먹으면 남길 게 없잖아.' },
      { a: 'key', b: 'honey', say: '끈적끈적한 꿀 열쇠는 문에 안 들어가겠어.' },
    ],

    views: {
      north: {
        name: '덧문 창',
        bg: (s) => (!win(s) ? 'bg/north_s.webp' : spots(F(s)).window === 'acorn' ? 'bg/north_tree.webp' : 'bg/north_w.webp'),
        objects: [
          H('shL', [420, 215, 140, 350], '왼쪽 덧문', null, { click: shutters }),
          H('shR', [1045, 215, 135, 350], '오른쪽 덧문', null, { click: shutters }),
          H('winN', [585, 255, 430, 130], '창밖', (s) => (win(s) ? '온 세상이 하얘. 냇물도 꽁꽁 얼었어.' : '냇물이 반짝이고 자작나무 잎이 살랑거려.')),
          H('flowN', [590, 390, 130, 165], '꽃병', (s) => (win(s) ? '바싹 마른 들꽃. 버리지 않고 오래 간직했구나.' : '갓 꺾은 들꽃. 누군가 두 아이 몫으로 두 다발을 섞어 꽂았어.')),
          H('cup', [860, 500, 70, 60], '컵', (s) => (win(s) ? '그 컵이 아직 같은 자리에 있어! 여름에 둔 건 정말 겨울까지 남나 봐.' : '손때 묻은 컵 하나. 바닥에 꽃 그림이 있어.')),
          H('hatch', [645, 25, 320, 120], '다락 문', null, { click: (api) => { const f = api.flags; if (win(api.s) && spots(f).window === 'acorn') api.zoom('attic'); else say(api, win(api.s) ? '천장의 다락 문. 사다리가 삭아 없어졌어. 너무 높아.' : '천장의 다락 문. 어린 도담은 아직 못 올라간대.'); } }),
          S(H('basketS', [115, 400, 150, 155], '도토리 바구니', null, { click: src('acorn', '바구니에서 통통한 도토리 하나를 얻었어.', '도토리는 하나면 충분해.') })),
          W(H('basketW', [115, 400, 150, 155], '빈 바구니', '도토리가 가득했을 바구니. 지금은 먼지뿐이야.')),
          S(H('bucketS', [205, 650, 115, 145], '나무 양동이', '맑은 샘물이 담긴 양동이. 손을 담그니 시원해.')),
          W(H('bucketW', [205, 650, 115, 145], '나무 양동이', null, { click: (api, n) => { const f = api.flags; if (f.wet || f.split) say(api, '물은 이제 필요 없어.'); else if (api.has('jug')) say(api, '주전자에 물이 벌써 가득해.'); else { api.give('jug', n); api.sfx('water'); say(api, '방 안에 둬서 얼지 않았어. 곁의 주전자에 물을 떠 담았어.'); } } })),
          H('chestN', [1205, 580, 270, 215], '긴 상자', (s) => (win(s) ? '낡은 담요와 어린이 장갑 네 짝. 두 아이 것이야.' : '겨울 담요가 들어 있어. 지금은 더워서 필요 없겠다.')),
          ...spotObjs('window', [540, 690, 480, 140], [540, 700, 480, 130], [745, 715, 84]),
          W(H('tree', [660, 160, 250, 530], '참나무', null, { show: (s) => spots(F(s)).window === 'acorn', click: (api) => { const f = api.flags; if (!f.seenTree) { f.seenTree = true; api.sfx('grow'); say(api, '여름에 심은 도토리가 이렇게 큰 참나무가 됐어! 가지를 계단처럼 밟고 다락으로…', 5200); } api.zoom('attic'); } })),
          S({ id: 'kid', img: (s) => (F(s).kidTalk ? 'props/kid_joy.webp' : 'props/kid.webp'), x: 1035, y: 565, w: 170, h: 245, cls: 'ts-fit ts-bob', hit: [1050, 570, 145, 240], label: '어린 도담', click: kidTalk, wrong: '어린 도담: “그건 남겨 둘 자리에 둬 봐!”' }),
          S({ id: 'motesN', img: '', x: 420, y: 230, w: 760, h: 560, cls: 'ts-sun' }),
          W({ id: 'snowN', img: '', x: 588, y: 262, w: 426, h: 268, cls: 'ts-snow' }),
        ],
      },
      east: {
        name: '뒷문과 처마',
        bg: (s) => (win(s) ? 'bg/east_w.webp' : 'bg/east_s.webp'),
        objects: [
          H('gate', [440, 265, 240, 400], '뒷문 밖', (s) => (win(s) ? '눈밭에 작은 발자국… 오래전에 누가 뛰어간 길 같아.' : '들판 너머로 이어진 돌길. 두 아이가 매일 뛰놀던 길이래.')),
          H('doorE', [240, 215, 180, 520], '뒷문', (s) => (win(s) ? '문짝이 삐걱거려. 손잡이는 아직 튼튼해.' : '새 나무 냄새가 나는 문.')),
          H('step', [345, 705, 400, 65], '디딤판', '문 앞 나무 디딤판. 신발 두 켤레 자국이 있어.'),
          H('sapling', [800, 280, 220, 490], '참나무 화분', null, { click: (api) => { if (!win(api.s) && !api.flags.markSeen) { api.flags.markSeen = true; } api.zoom('planks'); } }),
          H('wallE', [1025, 200, 150, 400], '널빤지 벽', null, { click: (api) => api.zoom('planks') }),
          H('can', [1030, 610, 150, 160], '물뿌리개', (s) => (win(s) ? '물뿌리개 속 눈이 소복해.' : '참나무에 줄 물이 담겨 있어. 매일 번갈아 줬대.')),
          H('tools', [1190, 330, 285, 380], '정원 도구', (s) => (win(s) ? '삽과 쇠스랑이 벌겋게 녹슬었어. 쇠는 물기와 바람에 약하구나.' : '삽과 쇠스랑, 갈퀴. 새것이라 반짝여.')),
          H('rockE', [90, 700, 120, 60], '바위', (s) => (win(s) ? '눈 모자를 쓴 바위.' : '햇볕에 따뜻해진 바위.')),
          H('eaveE', [150, 60, 1200, 110], '처마', (s) => (win(s) ? '고드름이 줄줄이 달렸어. 끝에서 물이 똑똑 떨어져.' : '비 갠 뒤라 처마 끝에서 물방울이 떨어져. 늘 같은 자리야.')),
          { id: 'dripE', img: '', x: 768, y: 100, w: 10, h: 720, cls: 'ts-drip' },
          ...spotObjs('eaves', [640, 782, 270, 78], null, [728, 772, 88]),
        ],
      },
      south: {
        name: '난로와 부엌',
        bg: (s) => (win(s) ? 'bg/south_w.webp' : 'bg/south_s.webp'),
        objects: [
          H('shS', [85, 235, 95, 330], '덧문', null, { click: shutters }),
          H('shS2', [490, 235, 75, 330], '덧문', null, { click: shutters }),
          H('winS', [290, 265, 190, 260], '창밖', (s) => (win(s) ? '창에 하얀 성에가 꼈어.' : '나비 두 마리가 나란히 날아가.')),
          S(H('jarS', [185, 380, 105, 185], '꽃병의 물', '들꽃이 꽂힌 물병. 물이 맑아.', { use: { key: (api) => wrapKey(api, 'key_water', '빈 병에 물을 붓고 열쇠를 퐁당 넣었어. 물속이면 괜찮을까?') } })),
          W(H('jarW', [185, 420, 105, 145], '마른 꽃병', '물이 다 말랐어. 꽃도 바스락거려.')),
          H('hearthS', [670, 440, 260, 200], '벽난로', (s) => (win(s) ? '타닥타닥. 방 안이 얼지 않는 건 이 불 덕분이야.' : '여름이라 불을 안 피웠어. 그래도 돌이 바싹 말라 있어.')),
          H('mantel', [575, 345, 450, 55], '벽난로 선반', (s) => (win(s) ? '선반에 액자를 놓았던 자국이 둘. 하나는 비어 있어.' : '선반에 조약돌 두 개가 나란히.')),
          H('chimney', [640, 140, 320, 190], '굴뚝', '돌을 차곡차곡 쌓은 굴뚝. 도담네 할아버지가 쌓았대.'),
          S(H('bread', [1070, 310, 125, 80], '빵', null, { click: (api, n) => food(api, 'bread', n) })),
          S(H('milk', [1198, 280, 75, 105], '우유', '고소한 우유. 하지만 하루만 지나도 상할걸.')),
          S(H('honeyS', [1285, 300, 75, 85], '꿀단지', null, { click: (api, n) => food(api, 'honey', n) })),
          S(H('oil', [1372, 250, 66, 110], '기름병', '들기름이 든 병. 어린 도담: “톱날에 바르면 녹이 안 슬어!”', { use: { key: (api) => wrapKey(api, 'key_oil', '기름을 병에 덜어 열쇠를 푹 담갔어. 물도 공기도 닿지 않아.') } })),
          S(H('paper', [1300, 362, 175, 58], '두루마리 종이', '포장지로 쓰는 두꺼운 종이.', { use: { key: (api) => wrapKey(api, 'key_paper', '종이로 열쇠를 꽁꽁 싸고 끈으로 묶었어.') } })),
          W(H('shelfW', [1050, 380, 400, 40], '빈 선반', '먼지만 소복한 선반. 여름엔 먹을 게 가득했는데.')),
          W(H('cal', [1160, 175, 175, 200], '달력 서랍', null, { click: (api) => api.zoom('calendar') })),
          W(H('logs', [1030, 520, 150, 135], '장작더미', '차곡차곡 쌓은 장작. 지난가을에 벤 나무래.')),
          W(H('log', [1055, 660, 135, 105], '통나무 단면', null, { click: (api) => api.zoom('rings') })),
          ...spotObjs('hearth', [1110, 470, 310, 325], [1200, 595, 275, 210], [1190, 590, 92]),
          W({ id: 'fire', img: '', x: 600, y: 420, w: 400, h: 330, cls: 'ts-fire' }),
          W({ id: 'snowS', img: '', x: 192, y: 268, w: 288, h: 270, cls: 'ts-snow' }),
        ],
      },
      west: {
        name: '돌 문과 작업대',
        bg: (s) => (!win(s) ? 'bg/west_s.webp' : F(s).door ? 'bg/west_open.webp' : 'bg/west_w.webp'),
        objects: [
          H('door', [235, 210, 420, 500], '돌 문', null, { click: doorClick, wrong: (s) => (win(s) ? '이 구멍들엔 안 맞아.' : '옛날 문은 아직 열 때가 아니야.'), use: {
            ring: (api) => doorUse(api, 'dRing', 'ring', '둥근 구멍에 고리 돌이 쏙! 딱 맞아.'),
            rod_full: (api) => doorUse(api, 'dRod', 'rod_full', '긴 홈에 놋쇠 막대가 딸깍 걸렸어.'),
            key_good: (api) => doorUse(api, 'dKey', 'key_good', '열쇠가 부드럽게 들어갔어. 녹 하나 없이!'),
            rod: (api) => say(api, '막대가 홈에서 헐렁거려. 끝에 끼우는 게 빠졌나 봐.'),
          } }),
          W({ id: 'dr1', img: IMG('ring'), x: 405, y: 306, w: 100, h: 98, cls: 'ts-fit', show: (s) => F(s).dRing && !F(s).door }),
          W({ id: 'dr2', img: 'props/rod_h.webp', x: 372, y: 428, w: 166, h: 34, cls: 'ts-fit', show: (s) => F(s).dRod && !F(s).door }),
          W({ id: 'dr3', img: IMG('key'), x: 428, y: 490, w: 54, h: 90, cls: 'ts-fit', show: (s) => F(s).dKey && !F(s).door }),
          ...spotObjs('dark', [205, 712, 160, 80], [90, 590, 150, 180], [205, 705, 72]),
          S(H('stones', [85, 695, 115, 65], '납작한 돌 더미', null, { click: src('stone', '납작하고 단단한 돌을 하나 골랐어. 구멍은 없네.', '돌은 하나면 돼.') })),
          S(H('fern', [125, 575, 110, 115], '고사리', '축축하고 어두운 데서도 잘 자라는 고사리야.')),
          H('winW', [700, 255, 300, 230], '서쪽 창', null, { click: (api) => (win(api.s) ? westWindow(api) : say(api, '바람이 살랑 들어와. 참 좋은 날이야.')), use: { winkey: (api) => { api.flags.winOpen = true; api.take('winkey'); api.sfx('unlock'); say(api, '딸깍! 창 자물쇠가 풀렸어. 이제 창을 열 수 있어.'); } } }),
          H('vaseW', [690, 385, 100, 150], '보라 꽃병', (s) => (win(s) ? '이 꽃만은 새로 꽂은 거야. 할아버지는 아직 누군가를 기다리나 봐.' : '보라색 꽃. 도담의 친구가 제일 좋아하는 꽃이래.')),
          W({ id: 'boxSplit', img: 'props/box_split.webp', x: 838, y: 592, w: 226, h: 166, show: (s) => !!F(s).split }),
          S(H('boxS', [850, 605, 200, 140], '돌 상자', '놋쇠 장식을 넣어 둔 돌 상자. 어린 도담이 꾹 눌러 닫아 놨어.')),
          W(H('boxW', [850, 605, 200, 140], '돌 상자', null, { click: (api) => (api.flags.split ? boxClick(api) : api.zoom('box')), use: { jug: pour }, wrong: '돌이라 꿈쩍도 안 해.' })),
          H('toolsW', [1070, 285, 380, 155], '공구 벽', (s) => (win(s) ? '톱도 끌도 반짝여. 날마다 기름을 발라 닦았대.' : '새 톱과 끌. 어린 도담: “기름칠은 매일 해야 해!”')),
          S(H('bench', [1070, 470, 400, 290], '작업대', '대팻밥이 수북해. 작은 나무 배 두 척을 깎는 중이야.')),
          W({ id: 'old', img: (s) => (F(s).door ? 'props/old_joy.webp' : F(s).recall ? 'props/old_wow.webp' : 'props/old.webp'), x: 1085, y: 455, w: 210, h: 330, cls: 'ts-fit', hit: [1090, 460, 200, 320], label: '도담 할아버지', click: oldTalk, use: { honey_old: giveHoney }, wrong: '도담 할아버지: “허허, 그건 네가 쓰려무나.”' }),
          W(H('chair', [1320, 500, 150, 270], '안락의자', '담요가 걸린 의자. 맞은편에 의자 하나를 더 놓을 자리가 비어 있어.')),
          W({ id: 'snowW', img: '', x: 705, y: 262, w: 296, h: 248, cls: 'ts-snow', show: (s) => true }),
        ],
      },
    },

    zooms: {
      plan: { bg: 'zoom/floor.webp', note: ['오두막 평면도', '물건을 남겨 둘 자리 넷: 볕 드는 창가 · 물방울 떨어지는 처마 밑 · 바싹 마른 난로 옆 · 어둡고 축축한 돌 문 옆. 자리마다 하나씩.'], objects: [...planSpot('window', 805, 330, 110), ...planSpot('eaves', 353, 449, 84), ...planSpot('hearth', 1115, 511, 90), ...planSpot('dark', 432, 645, 90)] },
      planks: { bg: (s) => (win(s) ? 'zoom/planks_w.webp' : 'zoom/planks_s.webp'), widget: planksWidget },
      rings: { bg: 'zoom/rings.webp', note: ['통나무 단면', '지난가을에 벤 나무. 바깥으로 한 해에 한 테씩 자랐다. 테의 폭이 저마다 다르다.'], widget: ringsWidget },
      calendar: { bg: 'zoom/calendar.webp', note: ['달력 서랍', '줄이 그어진 빗방울 셋. “비가 안 온 해 셋. 올해를 1번으로 셉니다.”'], widget: calWidget },
      attic: {
        bg: 'zoom/attic.webp',
        objects: [
          { id: 'rodA', img: IMG('rod'), x: 1165, y: 185, w: 230, h: 230, cls: 'ts-fit', show: (s) => !F(s).rod, hit: [1180, 150, 220, 270], label: '걸려 있는 막대', click: (api, n) => { api.flags.rod = true; api.give('rod', n); say(api, '고리에 걸린 긴 막대를 내렸어. 그런데 한쪽 끝이 허전해. 뭔가 끼웠던 자국이 있어.', 5200); } },
          H('teddy', [1040, 535, 170, 200], '곰 인형', '곰 인형 목에 리본. 뒤집어 보니 “도담이에게, 네 단짝이”. 이름 자리만 하얗게 지워졌어.'),
          H('horse', [150, 440, 330, 300], '흔들목마', '흔들목마 안장에 두 사람이 앉은 자국이 있어.'),
          H('top', [850, 700, 90, 90], '팽이', '팽그르르! 아직도 잘 돌아.'),
          H('trunkA', [50, 400, 240, 280], '여행 가방', '이삿짐을 싸다 만 가방. 바닷가 마을 엽서가 한 장 들어 있어.'),
          H('booksA', [1110, 425, 150, 115], '책', '두 사람이 같이 쓴 여름 일기. 마지막 장이 뜯겨 있어.'),
          H('winA', [590, 160, 380, 230], '둥근 창', '저 멀리 얼어붙은 냇물이 보여.'),
        ],
      },
      box: {
        bg: 'zoom/box.webp',
        objects: [
          { id: 'splitZ', img: 'props/box_split_z.webp', x: 592, y: 520, w: 592, h: 380, show: (s) => !!F(s).split },
          { id: 'snowB', img: '', x: 180, y: 0, w: 850, h: 265, cls: 'ts-snow' },
          { id: 'wetB', img: WET, x: 850, y: 545, w: 130, h: 285, show: (s) => F(s).wet && !F(s).split },
          H('winB', [180, 30, 850, 235], '창문', null, { click: westWindow, use: { winkey: (api) => { api.flags.winOpen = true; api.take('winkey'); api.sfx('unlock'); say(api, '딸깍! 창 자물쇠가 풀렸어. 이제 창을 열 수 있어.'); } } }),
          H('boxB', [612, 540, 556, 340], '금이 간 돌 상자', null, { click: boxClick, use: { jug: pour }, wrong: '두드리고 긁어도 꿈쩍도 안 해.' }),
        ],
      },
    },

    hints(s) {
      const f = s.flags, w = win(s), sp = spots(f), has = (i) => s.inv.includes(i) || (f.bagW || []).includes(i);
      const inS = (id) => hasS(s, id), go = w ? '북쪽 덧문을 눌러 여름으로 간 뒤, ' : '';
      if (f.door) return { key: 'out', steps: ['돌 문이 열렸어요!', '서쪽이에요.', '열린 돌 문을 누르세요.'] };
      if (!f.talk) return { key: 'talk', steps: ['누군가 오두막에 있어요.', '서쪽 의자 옆이에요.', '도담 할아버지를 누르세요.'] };
      if (!f.seenS) return { key: 'shut', steps: ['할아버지가 옛날을 보는 방법을 알려 줬어요.', '북쪽 창의 덧문이에요.', '북쪽 창 양옆의 덧문을 누르세요.'] };
      if (!f.recall) return has('honey_old') ? { key: 'honey2', steps: ['옛날 맛을 찾았어요.', '그 맛을 그리워한 사람에게 드려요.', '겨울 서쪽에서 오래된 꿀단지를 고른 채 도담 할아버지를 누르세요.'] } : { key: 'honey', steps: ['할아버지가 옛날에 먹던 맛을 그리워해요. 여름에 남겨 둔 것은 겨울까지 있어요.', '남쪽 여름 선반의 음식 중 오래 두어도 안 상하는 게 있어요. 물기 없는 곳에 둬야 해요.', go + '남쪽 꿀단지를 챙겨 난로 옆 상자에 넣고, 겨울에 상자를 열어 보세요.'] };
      if (!f.plank) return { key: 'plank', steps: ['키 표시와 같은 높이의 널빤지예요. 여름 화분의 표시를 먼저 봐요.', '나무는 꼭대기에서 자라요. 줄기에 새긴 표시는 위로 올라가지 않아요. 고슴도치 그림이 있는 쪽이 도담이에요.', '겨울 동쪽 참나무 화분을 누르고, 아래에서 다섯 번째 널빤지를 누르세요.'] };
      if (!f.dRing) return has('ring') ? { key: 'ring2', steps: ['고리 돌을 얻었어요.', '돌 문의 둥근 구멍과 크기가 같아요.', '겨울 서쪽에서 고리 돌을 고른 채 돌 문을 누르세요.'] } : { key: 'ring', steps: ['둥근 고리 돌이 필요해요. 단단한 돌에 구멍을 낼 만큼 끈질긴 게 있어요.', '여름 서쪽 구석에 납작한 돌이 있어요. 늘 같은 자리에 떨어지는 것은?', sp.eaves === 'stone' ? '겨울 동쪽 처마 밑을 누르세요.' : go + '서쪽 구석의 납작한 돌을 동쪽 처마 밑 웅덩이에 두고, 겨울에 가 보세요.'] };
      if (!f.dKey) return has('key_good') ? { key: 'key2', steps: ['안 녹슨 열쇠예요!', '돌 문의 열쇠 구멍에 써요.', '겨울 서쪽에서 반짝이는 열쇠를 고른 채 돌 문을 누르세요.'] } : { key: 'key', steps: ['열쇠가 녹슬지 않게 여름에 남겨 둬야 해요.', '쇠는 물과 공기를 만나면 녹슬어요. 둘 다 막아 주는 게 여름 선반에 있어요. 어린 도담이 톱에 바르는 것이에요.', (inS('key') ? go : go + '동쪽 다섯 번째 널빤지에서 열쇠를 꺼내고, ') + '열쇠를 고른 채 남쪽 기름병을 누른 뒤 난로 옆 상자에 넣으세요. 겨울에 상자를 열면 돼요. (상자에 다른 게 있으면 먼저 꺼내세요)'] };
      if (!f.rod && !has('rod_full')) return { key: 'rod', steps: ['막대는 다락에 있는데 사다리가 없어요. 오랜 세월이 사다리를 만들어 줄 수 있어요.', '여름 북쪽 바구니의 도토리는 볕과 흙이 있어야 자라요.', sp.window === 'acorn' ? '겨울 북쪽 참나무를 타고 올라가 막대를 누르세요.' : go + '북쪽 바구니의 도토리를 볕 드는 창가 바닥에 심고, 겨울에 나무를 타고 오르세요.'] };
      if (!f.calOpen) return { key: 'cal', steps: ['겨울 남쪽 벽의 달력 서랍을 봐요. 비가 안 온 해를 기억하는 게 이 방에 있어요.', '통나무 단면을 봐요. 비가 안 온 해엔 테가 좁아요. 올해 자란 테는 껍질 바로 안쪽이에요.', '달력 서랍을 4, 7, 12로 맞추고 "서랍 당기기"를 누르세요.'] };
      if (!f.split) return { key: 'ice', steps: ['겨울 서쪽 돌 상자의 틈을 벌려야 해요. 힘으로는 안 돼요.', '물은 얼면 부피가 늘어나요. 방 안은 난로 때문에 따뜻해서 안 얼어요.', '북쪽 양동이에서 뜬 물을 돌 상자에 붓고, 작은 놋쇠 열쇠로 서쪽 창을 연 다음 창을 누르세요.'] };
      return { key: 'rod3', steps: ['막대와 놋쇠 끝이 모였어요.', '둘을 합쳐 돌 문의 긴 홈에 써요.', '가방에서 막대와 놋쇠 끝을 합친 뒤, 겨울 서쪽 돌 문에 쓰세요.'] };
    },

    ending: {
      title: '여름이 남긴 것',
      text: ['돌 문 너머로 옛날 여름의 햇살이 쏟아졌어요. 도담 할아버지는 그림을 오래오래 들여다봤지요.', '“그래, 우리는 셋이었단다. 나와 봄이와… 그 아이 이름이 혀끝에 맴도는데.”', '문 밖에서 등불이 하나둘 켜졌어요. 그런데 들려오는 말소리를 한마디도 알아들을 수가 없네요.'],
      next: '5편 · 22장 「말이 다른 장터」로 이어져요',
      image: 'assets/rooms/twoseasons/bg/west_open.webp',
    },
  });
})();
