// 25장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하고 끌면서 스크린샷을 남긴다.
// 틀린 길(높이가 안 맞는 길, 꽃집, 엉뚱한 가지, 장면 순서, 틀린 이름, 우표를 큰 문에)도 확인한다.
// 사용법: node tools/playtest-summergallery.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-25')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-summergallery';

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
  const ok = (c, m) => { if (!c) fails.push(m); };
  const use = async (i, label) => { await p.click(`.slot[data-item="${i}"]`); await p.waitForTimeout(150); await click(label); };
  const drag = async (pts) => { await p.mouse.move(...pts[0]); await p.mouse.down(); for (const q of pts.slice(1)) await p.mouse.move(...q, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(250); };
  const T9 = (i) => [396 + (i % 3) * 268 + 134, 74 + Math.floor(i / 3) * 248 + 124];
  await shot('01-north'); for (let i = 0; i < 3; i++) await click('느지');
  await click('아홉 폭 지도'); await shot('02-wall0'); await back();
  // 두 폭 잇기
  await view('south'); await shot('03-south'); await click('이젤의 두 그림'); await shot('04-easels');
  await drag([[1020, 480], [800, 480], [570, 480]]); ok((await flags()).ez.l === 'house', '그림이 안 바뀜'); ok(!(await flags()).ball, '높이가 안 맞는데 공이 구름'); await shot('05-swapped');
  await drag([[1020, 480], [1020, 520], [1020, 560]]); ok((await flags()).ball, '길이 안 이어짐'); await p.waitForTimeout(900); await shot('06-roll'); await p.waitForTimeout(1600); await shot('07-ball');
  await click('불 켜진 창문'); await shot('08-deep1'); await click('콩알만 한 달'); ok(!(await has('moon')), '작은 달이 집힘'); await click('밤 그림'); await p.waitForTimeout(800); await shot('09-deep2'); await click('커다란 달'); ok(await has('moon'), '달 없음'); await click('한 걸음 물러나기'); await back();
  if (await p.evaluate(() => window.__game.s.zoom)) await back();
  // 지도
  await view('north'); await click('아홉 폭 지도'); await use('forest', '빈칸'); await shot('10-wall1');
  for (let i = 0; i < 9; i++) { const w = (await flags()).w, j = w.indexOf(i); if (j !== i) await drag([T9(j), [800, 440], T9(i)]); } ok((await flags()).wall, '지도가 안 맞음'); await shot('11-wall'); await back(); await shot('12-north_c');
  // 장터
  await view('east'); await shot('13-east'); await click('두 번째 그림'); await shot('14-market'); await click('2번째 가게'); ok(!(await flags()).paper, '꽃집이 통함'); await shot('15-market2'); await click('2번째 가게'); ok(!(await flags()).paper, '기다림 없이 통함'); await setF({ mJam: 0 }); await click('2번째 가게'); ok(await has('boat'), '종이배 없음'); await shot('16-paper'); await back();
  // 배
  await view('north'); await click('아홉 폭 지도'); await use('boat', '물레방아 자리'); ok(!(await has('stamp')), '아무 데서나 배가 뜸'); if (!(await p.evaluate(() => window.__game.s.sel))) await p.click('.slot[data-item="boat"]'); await click('언덕의 샘'); await p.waitForTimeout(1500); await shot('17-sail'); await p.waitForTimeout(3600); ok(await has('stamp'), '우표 없음'); await back();
  // 큰 문에 작은 우표
  await view('west'); await shot('18-west'); await use('stamp', '봉투 문'); ok(await has('stamp'), '큰 문에 작은 우표가 붙음'); await use('envelope', '봉투 문'); ok(await has('envelope'), '이름 없이 부쳐짐');
  await view('east'); await click('세 번째 그림'); await shot('19-gift'); await click('풀린 리본'); await click('상자 속 방'); await shot('20-tiny'); await use('stamp', '작은 우표 자리'); await shot('21-stamped'); await back(); if (await p.evaluate(() => window.__game.s.zoom)) await back();
  // 옛날과 지금
  await click('첫 번째 그림'); await shot('22-oak'); await click('잔가지'); await click('덧문'); await shot('23-past'); await drag([[980, 500], [960, 430], [940, 410]]); await use('ribbon', '어린 가지'); ok((await flags()).tied, '리본이 안 묶임');
  await click('덧문'); await p.waitForTimeout(400); await click('유리문 액자'); ok(!(await has('pencil')), '엉뚱한 가지로 닿음'); await shot('24-wrong'); await click('덧문');
  { const t = await p.evaluate(() => (window.__game.s.flags.ang * Math.PI) / 180); await drag([[884 + Math.cos(t) * 80, 470 + Math.sin(t) * 80], [950, 420], [884 + 86, 470 - 51]]); } await shot('25-tied'); await click('덧문'); await shot('26-grown'); await click('유리문 액자'); ok(await has('pencil'), '연필 없음'); await back();
  // 이사 가던 밤
  await click('네 번째 그림'); await shot('27-dark'); await use('moon', '달이 지워진 하늘'); await shot('28-cards'); await click('이야기 돌려 보기'); ok(!(await flags()).tale, '뒤죽박죽이 통함'); await setF({ tJam: 0 });
  const C6 = (i) => [66 + (i % 3) * 472 + 228, 236 + Math.floor(i / 3) * 252 + 119];
  for (const [i, k] of [...'abcdfe'].entries()) { const o = (await flags()).ord, j = o.indexOf(k); if (j !== i) await drag([C6(j), [800, 470], C6(i)]); } await click('이야기 돌려 보기'); ok(!(await flags()).tale, '시계 그대로 읽은 순서가 통함'); await setF({ tJam: 0 });
  for (const [i, k] of [...'acbdfe'].entries()) { const o = (await flags()).ord, j = o.indexOf(k); if (j !== i) await drag([C6(j), [800, 470], C6(i)]); } await click('이야기 돌려 보기'); ok((await flags()).tale, '바른 순서가 안 통함'); await shot('29-tale'); await back(); await shot('30-east_c');
  // 뒷면
  await click('첫 번째 그림'); await shot('31-backs'); for (let i = 0; i < 4; i++) { let b4 = (await flags()).bk, j = b4.findIndex((q) => q[0] === i); if (j !== i) await drag([[350 + j * 300, 400], [800, 400], [350 + i * 300, 400]]); b4 = (await flags()).bk; if (b4[i][1]) { await p.mouse.click(350 + i * 300, 400); await p.waitForTimeout(250); } } ok((await flags()).name1, '뒷면이 안 이어짐'); await shot('32-joined'); await back();
  // 이름
  await view('west'); await click('책상 위 책'); await shot('33-cover'); await use('pencil', '지운 자국'); await click('글자 가'); await click('글자 을'); ok((await flags()).write === 1, '틀린 이름이 통함'); await click('글자 여'); await shot('34-syl'); await click('글자 름'); ok((await flags()).write === 2, '이름이 안 통함');
  await drag([[600, 560], [800, 555], [1010, 560]]); await shot('35-trace'); await drag([[1010, 610], [800, 620], [600, 615], [900, 560], [1000, 610]]); await p.waitForTimeout(1700); ok((await flags()).named, '이름이 안 써짐'); await shot('36-named'); await back();
  await shot('37-west'); await use('envelope', '봉투 문'); await p.waitForTimeout(900); await shot('38-open'); await click('봉투 문'); await p.waitForTimeout(2200); await shot('39-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
