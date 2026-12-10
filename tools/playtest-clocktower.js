// 20장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(종 거꾸로, 도르래 한 가닥, 큰 톱니 둘, 진자 길이, 바늘 앞모습 8시, 엉뚱한 종소리)도 확인한다.
// 사용법: node tools/playtest-clocktower.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-20')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-clocktower';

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
  const clickObj = async (label) => { await p.click(sel_(label)); await p.waitForTimeout(350); };
  const view = async (v) => { await p.evaluate((v) => window.__game.api.go(v), v); await p.waitForTimeout(500); };
  const flags = () => p.evaluate(() => window.__game.s.flags);
  const has = (i) => p.evaluate((i) => window.__game.s.inv.includes(i), i);
  const setF = (o) => p.evaluate((o) => { Object.assign(window.__game.s.flags, o); window.__game.render(); }, o);
  const expect = async (cond, msg) => { if (!(await cond())) fails.push(msg); };
  const sel = async (item) => { await p.click(`.slot[data-item="${item}"]`); await p.waitForTimeout(200); };
  const back = async () => { await p.evaluate(() => { window.__game.s.zoom = null; window.__game.render(); }); await p.waitForTimeout(400); };

  await shot('01-north');
  for (const v of ['east', 'south', 'west']) { await p.click('.nav-right'); await shot('02-' + v); }
  await p.click('.nav-right');

  // 1. 째깍
  await view('north'); await clickObj('생쥐 째깍'); await p.waitForTimeout(14800); await shot('03-jj');
  await expect(async () => (await has('bell_s')) && (await has('weight')) && (await has('dial')), '부품을 못 받음');
  await clickObj('수리 수첩'); await shot('04-journal'); await back();

  // 2. 종 틀: 거꾸로(실패) → 바르게
  await view('south');
  await sel('bell_l'); await clickObj('맨 위 고리'); await sel('bell_m'); await clickObj('가운데 고리'); await sel('bell_s'); await clickObj('맨 아래 고리');
  await expect(async () => !(await flags()).bellsOk && (await has('bell_l')), '큰 종이 위인데 맞았다고 함');
  await setF({ jamBell: 0 });
  await sel('bell_s'); await clickObj('맨 위 고리'); await sel('bell_m'); await clickObj('가운데 고리'); await sel('bell_l'); await clickObj('맨 아래 고리');
  await expect(async () => (await flags()).bellsOk, '종 틀이 안 맞음');
  await shot('05-bells');

  // 3. 도르래: 한 가닥(실패) → 움직도르래 + 천장
  await clickObj('감개 손잡이'); await shot('06a-pulley');
  await clickObj('손잡이 감기'); await expect(async () => !(await flags()).lift, '한 가닥으로 추가 올라감');
  await setF({ jamPul: 0 }); await clickObj('움직도르래 달기 떼기'); await shot('06b-pulley-mov');
  await clickObj('손잡이 감기'); await expect(async () => !(await flags()).lift, '줄 끝이 추 쪽인데 올라감');
  await setF({ jamPul: 0 }); await clickObj('줄 끝 묶을 곳 바꾸기'); await shot('06c-pulley-ok');
  await clickObj('손잡이 감기'); await expect(async () => (await flags()).lift, '움직도르래 두 가닥인데 안 올라감');
  await p.waitForTimeout(2600); await shot('06d-pulley-up'); await back();

  // 4. 톱니: 큰 톱니 둘(실패) → 가운데 둘 + 작은 하나
  await view('east'); await clickObj('톱니 벽'); await shot('07a-gears');
  await clickObj('바닥 톱니 1 (큰 톱니)'); await clickObj('바닥 톱니 5 (큰 톱니)'); await shot('07b-gears-LL');
  await clickObj('손잡이 돌리기'); await p.waitForTimeout(800); await shot('07c-gears-back');
  await expect(async () => !(await flags()).gearOk, '큰 톱니 둘(짝수)인데 맞았다고 함');
  await p.waitForTimeout(2200); await setF({ jamGear: 0 });
  await clickObj('바닥 톱니 2 (가운데 톱니)'); await clickObj('바닥 톱니 3 (작은 톱니)'); await clickObj('바닥 톱니 4 (가운데 톱니)');
  await clickObj('손잡이 돌리기'); await expect(async () => (await flags()).gearOk, '가운데 둘 + 작은 하나인데 안 맞음');
  await shot('07d-gears-ok'); await back();

  // 5. 진자: 2칸(실패) → 4칸
  await view('west'); await clickObj('진자 상자'); await clickObj('진자 걸기'); await shot('08a-case');
  await clickObj('진자 줄 늘이기'); await clickObj('이 길이로 고정');
  await expect(async () => !(await flags()).pend, '2칸인데 고정됨');
  await setF({ jamPend: 0 }); await clickObj('진자 줄 늘이기'); await clickObj('진자 줄 늘이기');
  await clickObj('이 길이로 고정'); await expect(async () => (await flags()).pend, '4칸인데 안 맞음');
  await shot('08b-case-ok'); await back();
  await clickObj('마지막 장'); await shot('09-lastpage'); await back();

  // 6. 문자판 + 바늘: 앞모습 8시 자리(실패) → 뒤집힌 8 자리
  await view('north'); await clickObj('문자판 창'); await shot('10a-back');
  await clickObj('문자판 끼우기'); await p.waitForTimeout(600); await shot('10b-back-dial');
  for (let i = 0; i < 4; i++) await clickObj('바늘 왼쪽으로 돌리기');
  await clickObj('바늘 고정'); await expect(async () => !(await flags()).handOk, '앞모습 8시 자리인데 맞았다고 함');
  await setF({ jamHand: 0 });
  for (let i = 0; i < 8; i++) await clickObj('바늘 오른쪽으로 돌리기');
  await clickObj('바늘 고정'); await expect(async () => (await flags()).handOk, '뒤집힌 8 자리인데 안 맞음');
  await shot('10c-back-hand'); await back();
  await p.evaluate(() => window.__game.openHint()); await shot('11-hint'); await p.keyboard.press('Escape');

  // 7. 종 치기: 크기 순서(실패) → 작은·큰·작은·가운데
  await view('south');
  for (const b of ['맨 위 종', '가운데 종', '맨 아래 종', '맨 위 종']) await clickObj(b);
  await expect(async () => !(await flags()).done, '엉뚱한 종소리로 결말이 옴');
  await setF({ jamRing: 0 });
  for (const b of ['맨 위 종', '맨 아래 종', '맨 위 종', '가운데 종']) await clickObj(b);
  await expect(async () => (await flags()).done, '맞는 종소리인데 결말이 안 옴');
  await p.waitForTimeout(9500); await shot('12-north-dawn');
  await view('west'); await shot('13-west-dawn'); await clickObj('마지막 장'); await shot('14-lastpage-done');
  await clickObj('책장 넘기기'); await p.waitForTimeout(2400); await shot('15-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
