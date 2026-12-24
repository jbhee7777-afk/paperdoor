// 22장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(엇갈린 간판, 먼 물물교환, 구슬 수만 센 셈, 빈 상자, 지름길, 따라 말하기)도 확인한다.
// 사용법: node tools/playtest-glyphmarket.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-22')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-glyphmarket';

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.setDefaultTimeout(8000);
  const errs = [], fails = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: OUT + n + '.png' }); };
  const click = async (label) => { await p.evaluate(() => { const t = document.querySelector('.tip'); if (t && !t.hidden) t.click(); document.querySelector('.subtitle').classList.remove('show'); }); await p.click(`[aria-label="${label}"]:visible >> nth=0`); await p.waitForTimeout(250); };
  const view = async (v) => { await p.evaluate((v) => window.__game.api.go(v), v); await p.waitForTimeout(350); };
  const back = async () => { await p.click('.nav-back'); await p.waitForTimeout(300); };
  const flags = () => p.evaluate(() => window.__game.s.flags);
  const has = (i) => p.evaluate((i) => window.__game.s.inv.includes(i), i);
  const setF = (o) => p.evaluate((o) => { Object.assign(window.__game.s.flags, o); window.__game.render(); }, o);
  const sub = () => p.evaluate(() => document.querySelector('.subtitle').textContent);
  const ok = (c, m) => { if (!c) fails.push(m); };
  const sel = async (i) => { await p.click(`.slot[data-item="${i}"]`); await p.waitForTimeout(150); };
  const use = async (i, label) => { await sel(i); await click(label); };

  // 재잘과 첫 줄
  await shot('01-north'); await click('재잘'); for (let i = 0; i < 4; i++) await click('재잘'); await shot('02-jaejal');
  const word = async (row, i, w) => { await click(`수첩 ${row}줄 ${i}번째 기호`); await click('뜻 ' + w); };
  await click('기호 수첩'); await word(1, 1, '불'); await word(1, 2, '물'); await word(1, 3, '꽃'); ok(!((await flags()).ok || {})[0], '틀린 줄이 확정됨');
  await word(1, 1, '물'); await word(1, 2, '불'); ok((await flags()).ok[0], '첫 줄이 확정 안 됨'); await shot('03-book'); await back();
  await click('우물 옆 간판');

  // 간판: 엇갈리게(실패) → 바르게
  await click('물 양동이'); await click('프라이팬'); await click('그물'); await view('south'); await shot('04-south'); await click('솔가지');
  await view('east'); await click('빨간 가게 간판'); await click('빈 통 팻말'); await shot('05-east');
  const hang = async (o) => { for (const [i, k] of o.entries()) await use(k, ['빨간', '파란', '초록', '노란'][i] + ' 가게 갈고리'); };
  await hang(['bucket', 'pan', 'net', 'pine']); ok(!(await flags()).open && (await has('net')), '엇갈린 간판이 열림');
  await hang(['bucket', 'pan', 'pine']); await shot('05-hung'); await use('net', '노란 가게 갈고리'); ok((await flags()).open, '가게가 안 열림'); await p.waitForTimeout(900); await shot('06-east-open');

  // 인형극
  await view('south'); await click('작은 무대'); for (let i = 0; i < 6; i++) { await click('다음 장면'); if (i === 3) { await p.waitForTimeout(900); await shot('07-stage'); } }
  await click('둘째 이야기'); for (let i = 0; i < 4; i++) await click('다음 장면'); await p.waitForTimeout(900); await shot('08-stage2'); await back();
  await click('장터 종');

  // 셈: 4(실패) → 22
  await click('구슬 셈판'); for (let i = 0; i < 4; i++) await click('호두 +1'); await click('자루에 담아 주기'); ok(!(await flags()).nuts && /구슬 수만/.test(await sub()), '4개 안내 없음'); await setF({ jamN: 0 });
  for (let i = 0; i < 3; i++) await click('호두 +5'); for (let i = 0; i < 3; i++) await click('호두 +1'); await shot('09-count'); await click('자루에 담아 주기'); ok(await has('shell'), '조개를 못 얻음'); await back();

  // 물물교환: 치즈 쪽 먼 길(다섯 번 넘김) → 가까운 길
  await view('east'); for (const t of ['게', '염소', '고양이', '두더지', '생쥐']) { await click(t + ' 상인'); await shot('10-' + t); }
  await use('shell', '염소 상인'); ok(await has('shell'), '안 받는 물건을 받음');
  for (const [g, t] of [['shell', '게'], ['salt', '염소'], ['cheese', '생쥐'], ['bell', '고양이'], ['lamp', '두더지']]) await use(g, t + ' 상인');
  ok((await has('shell')) && !(await has('rope')), '다섯 번 뒤에 처음으로 안 돌아감');
  for (const [g, t] of [['shell', '게'], ['salt', '고양이'], ['lamp', '두더지']]) await use(g, t + ' 상인');
  await view('west'); await click('문지기 수달'); await shot('11-west'); await use('rope', '문지기 수달'); ok(await has('letter'), '안내문을 못 얻음');
  await click('문지기 수달'); await shot('12-otter-ask'); await click('기름통 팻말'); await click('오두막 문패');

  // 여우: 빈 상자(실패, 말이 바뀜) → 바른 상자
  await click('여우 셋과 상자'); await click('그림 쪽지'); await click('여우 1'); await shot('13-masks'); await click('상자 하나'); ok(!(await flags()).fox && (await flags()).mk === 1, '빈 상자가 맞음'); await setF({ jamF: 0 });
  await click('상자 하나'); ok(await has('rubL'), '탁본 왼쪽을 못 얻음'); await shot('14-foxes'); await back();

  // 지도
  await use('letter', '마을 지도'); for (const n of ['강', '숲', '큰 나무', '집']) await click(n + ' 이름표');
  const road = async (r) => { for (const k of r) await click('갈림길 ' + k); };
  await road('bdz'); ok(!(await flags()).map, '지름길이 맞음'); await setF({ jamM: 0 }); await road('bceghf'); await shot('15-map'); await road('dz'); ok(await has('rubR'), '탁본 오른쪽을 못 얻음'); await back();

  // 비석: 수첩이 덜 찼을 때(막힘) → 틀린 글 → 바른 글
  await view('north'); await use('rubL', '비석'); await click('비석'); await shot('16-stone-half'); await use('rubR', '비석 앞면'); await click('글자 나'); ok(!(await flags()).st[0], '수첩을 안 채웠는데 써짐'); await back();
  await click('기호 수첩'); for (const [r, ws] of [[2, '나 너 주다'], [3, '나무 집 많다'], [4, '크다 아니다 종이'], [5, '가다 왼쪽 오른쪽']]) for (const [i, w] of ws.split(' ').entries()) await word(r, i + 1, w);
  ok(Object.values((await flags()).ok).filter(Boolean).length === 5, '수첩이 다 안 채워짐'); await shot('17-book-full'); await back();
  await click('비석'); for (const g of ['너', '나', '아니다']) await click('글자 ' + g); ok(!(await flags()).stone, '틀린 비석 글이 맞음'); await setF({ jamS: 0 }); await shot('18-stone');
  for (const g of ['나', '너', '아니다']) await click('글자 ' + g); ok(await has('posy'), '꽃다발을 못 얻음'); await p.waitForTimeout(1200); await shot('19-stone-done'); await back();

  // 말하기: 따라 말하기(실패) → 너 나 꽃 많다 주다
  await view('west'); await click('부두 문'); const speak = async (a) => { for (const [i, g] of a.entries()) { await click('문 글자판 ' + (i + 1)); await click('글자 ' + g); } };
  await speak(['나', '너', '꽃', '많다', '주다']); await shot('20-gate'); await click('수달에게 말하기'); ok(!(await flags()).gate && /따라 하니/.test(await sub()), '따라 말하기 안내 없음'); await setF({ jamG: 0 });
  await speak(['너', '나']); await click('수달에게 말하기'); ok(await has('drawing'), '그림을 못 얻음'); await p.waitForTimeout(2600); await shot('21-gate-open');
  await view('east'); await click('두더지 상인'); await shot('22-east-known'); await view('west');
  await click('부두 문'); await p.waitForTimeout(2200); await shot('23-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
