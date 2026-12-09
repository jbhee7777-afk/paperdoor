// 18장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(빈 호스, 막지 않고 꺼내기, 높은 돌기둥, 바늘 끝으로 시각 읽기, 모래시계 잘못 재기, 줄 2칸)도 확인한다.
// 사용법: node tools/playtest-sungarden.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-18')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-sungarden';

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = [];
  const fails = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(1500);
  const shot = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: OUT + n + '.png' }); };
  const sel_ = (label) => `[aria-label="${label}"]:visible >> nth=0`;
  const clickObj = async (label) => { await p.click(sel_(label)); await p.waitForTimeout(450); };
  const tap = (label) => p.click(sel_(label));
  const sel = async (item) => { await p.click(`.slot[data-item="${item}"]`); await p.waitForTimeout(200); };
  const view = async (v) => { await p.evaluate((v) => window.__game.api.go(v), v); await p.waitForTimeout(500); };
  const flags = () => p.evaluate(() => window.__game.s.flags);
  const has = (i) => p.evaluate((i) => window.__game.s.inv.includes(i), i);
  const setF = (o) => p.evaluate((o) => { Object.assign(window.__game.s.flags, o); window.__game.render(); }, o);
  const expect = async (cond, msg) => { if (!(await cond())) fails.push(msg); };

  await shot('01-north');
  for (const v of ['east', 'south', 'west']) { await p.click('.nav-right'); await shot('02-' + v); }
  await p.click('.nav-right');

  // 1. 느루
  await view('north'); await clickObj('거북 느루'); await p.waitForTimeout(12500); await shot('03-neuru');

  // 2. 사이펀
  await view('east'); await clickObj('연못'); await shot('04a-pond');
  await clickObj('물통 안');
  await expect(async () => !(await flags()).drained, '빈 호스로 물이 빠짐');
  await clickObj('연못 물'); await shot('04b-hose-full'); await clickObj('물통 안');
  await expect(async () => !(await flags()).drained && (await flags()).hose === 'coil', '막지 않고 꺼냈는데 물이 빠짐');
  await clickObj('연못 물'); await clickObj('호스 끝'); await shot('04c-covered'); await clickObj('돌기둥 꼭대기');
  await expect(async () => !(await flags()).drained, '높은 돌기둥에 놓았는데 물이 빠짐');
  await setF({ jamPond: 0 });
  await clickObj('연못 물'); await clickObj('호스 끝'); await clickObj('물통 안');
  await expect(async () => (await flags()).drained, '낮은 물통에 놓았는데 물이 안 빠짐');
  await p.waitForTimeout(6000); await shot('05-east-drained');
  await clickObj('진흙 속 바늘'); await expect(async () => await has('pointer'), '바늘을 못 얻음'); await shot('06-east-picked');

  // 3. 해시계
  await view('north'); await sel('pointer'); await clickObj('해시계'); await shot('07a-sundial');
  await clickObj('9시 눈금'); await expect(async () => !(await flags()).time4, '바늘 끝(9시)으로 읽었는데 통과');
  await setF({ jamDial: 0 }); await clickObj('4시 눈금'); await p.waitForTimeout(12500);
  await expect(async () => (await flags()).time4, '4시를 골랐는데 안 됨'); await shot('07b-sundial-4');

  // 4. 일지 + 분수
  await view('south'); await clickObj('정원 일지'); await shot('08-journal');
  await view('west'); await clickObj('유리관 분수'); await clickObj('가는 관'); await shot('09a-fountain');
  for (let i = 0; i < 2; i++) await clickObj('굵은 관');
  await shot('09b-fountain-2');
  for (let i = 0; i < 3; i++) await clickObj('가운데 관');
  await expect(async () => await has('bob'), '꽃 표시까지 채웠는데 진자 추가 없음');
  await p.waitForTimeout(6000); await shot('09c-fountain-done');

  // 5. 모래시계: 일찍 멈추기(시듦) → 9분
  await view('south'); await clickObj('모래시계와 꽃봉오리'); await p.waitForTimeout(5500); await shot('10a-hourglass');
  await clickObj('물 주기 시작'); await p.waitForTimeout(3000); await clickObj('물 그만 주기');
  await expect(async () => !(await flags()).bloomed && (await flags()).wiltUntil > Date.now() - 100000, '일찍 멈췄는데 꽃이 핌'); await shot('10b-wilted');
  await setF({ wiltUntil: 0 }); await p.waitForTimeout(800);
  const t0 = Date.now();
  await tap('7분 모래시계'); await tap('4분 모래시계'); await tap('물 주기 시작');
  const at = async (min) => { const w = t0 + min * 2000 - Date.now(); if (w > 0) await p.waitForTimeout(w); };
  await at(4.02); await tap('4분 모래시계');
  await at(6.5); await shot('10c-running');
  await at(7.02); await tap('7분 모래시계');
  await at(8.02); await tap('7분 모래시계');
  await at(9.0); await tap('물 그만 주기');
  await p.waitForTimeout(800);
  await expect(async () => (await flags()).bloomed && (await has('cord')), '9분에 멈췄는데 꽃이 안 핌'); await shot('10d-bloom');
  await p.waitForTimeout(9000);

  // 6. 그네: 2칸(실패) → 4칸
  await view('west'); await clickObj('그네'); await clickObj('줄 늘이기'); await shot('11a-swing-2');
  await clickObj('진자 줄을 2칸으로 묶기'); await expect(async () => !(await has('pendulum')), '2칸으로 묶었는데 통과');
  await setF({ jamSwing: 0 }); await clickObj('줄 늘이기'); await clickObj('줄 늘이기'); await shot('11b-swing-4');
  await clickObj('진자 줄을 4칸으로 묶기'); await expect(async () => await has('pendulum'), '4칸인데 진자를 못 만듦');
  await p.evaluate(() => window.__game.openHint()); await shot('12-hint'); await p.keyboard.press('Escape');
  await p.waitForTimeout(12000); await view('north'); await shot('13-north-evening');
  await view('south'); await shot('14-south-bloom');
  await view('north'); await clickObj('넝쿨 문'); await p.waitForTimeout(2400); await shot('15-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
