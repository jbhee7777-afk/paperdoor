// 16장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(엉뚱한 진자, 메트로놈 추 내리기, 고양이 깨우기, 처진 실, 너무 깎기, 크기 순서로 걸기)도 확인한다.
// 사용법: node tools/playtest-soundshop.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-16')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-soundshop';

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
  const clickObj = async (label) => { await p.click(`[aria-label="${label}"]:visible, [data-id="${label}"]:visible >> nth=0`); await p.waitForTimeout(450); };
  const sel = async (item) => { await p.click(`.slot[data-item="${item}"]`); await p.waitForTimeout(200); };
  const view = async (v) => { await p.evaluate((v) => window.__game.api.go(v), v); await p.waitForTimeout(500); };
  const back = async () => { await p.click('.nav-back'); await p.waitForTimeout(400); };
  const flags = () => p.evaluate(() => window.__game.s.flags);
  const has = (i) => p.evaluate((i) => window.__game.s.inv.includes(i), i);
  const setF = (o) => p.evaluate((o) => Object.assign(window.__game.s.flags, o), o);
  const expect = async (cond, msg) => { if (!(await cond())) fails.push(msg); };

  await shot('01-north');
  for (const v of ['east', 'south', 'west']) { await p.click('.nav-right'); await shot('02-' + v); }
  await p.click('.nav-right');

  // 1. 또르, 장부, 줄칼, 서랍
  await view('north'); await clickObj('조율사 또르'); await p.waitForTimeout(9500); await shot('03-ttor');
  await clickObj('장부'); await shot('04-ledger'); await back();
  await clickObj('줄칼'); await clickObj('작업대 서랍'); await clickObj('금 간 종');
  await expect(async () => (await has('file')) && (await has('cup')), '줄칼·종이컵을 못 얻음'); await shot('05-north-taken');

  // 2. 부조
  await view('west'); await clickObj('문 위 부조'); await shot('06-relief'); await back();
  await clickObj('서랍장'); await expect(async () => await has('spool'), '실패를 못 얻음');

  // 3. 진자: 엉뚱한 길이(5칸) → 나사 → 7칸
  await view('east'); await clickObj('진자 벽'); await shot('07a-pendulum');
  await clickObj('흔들개 5칸'); await clickObj('흔들개 흔들기'); await p.waitForTimeout(1200); await shot('07b-swing');
  await p.waitForTimeout(2000); await expect(async () => !(await has('bellMid')), '틀린 진자로 종을 얻음'); await shot('07c-nails');
  await setF({ pendJam: 0 });
  await clickObj('흔들개 7칸'); await clickObj('흔들개 흔들기'); await p.waitForTimeout(3300);
  await expect(async () => await has('bellMid'), '7칸인데 가운데 종을 못 얻음'); await shot('07d-box'); await back(); await shot('07e-east-open');

  // 4. 고양이: 그냥 들기(깸) → 추 내리기(깸) → 추 6칸
  await view('south'); await clickObj('고양이 바구니'); await shot('08a-cat');
  await clickObj('바구니 들기'); await expect(async () => !(await has('bellBig')), '깊이 안 잠들었는데 큰 종을 얻음');
  await setF({ catJam: 0 });
  await clickObj('메트로놈 추 아래로'); await expect(async () => (await flags()).catJam > Date.now(), '추를 내려 빨라졌는데 고양이가 안 깸');
  await setF({ catJam: 0 });
  for (let i = 0; i < 4; i++) await clickObj('메트로놈 추 위로');
  await shot('08b-metro'); await p.waitForTimeout(4200);
  await expect(async () => (await flags()).catDeep, '박자를 맞췄는데 깊이 안 잠듦');
  await clickObj('바구니 들기'); await expect(async () => await has('bellBig'), '큰 종을 못 얻음'); await back(); await shot('08c-south-moved');

  // 5. 실 전화기: 처진 실 → 가장 먼 고리
  await sel('cup'); await sel('spool'); await expect(async () => await has('phone'), '실 전화기 조합 실패');
  await sel('phone'); await clickObj('쥐구멍'); await shot('09a-wall');
  await clickObj('2번 고리에 걸기'); await expect(async () => !(await has('bellSmall')), '처진 실로 들림'); await shot('09b-sag');
  await clickObj('3번 고리에 걸기'); await expect(async () => !(await has('bellSmall')), '조금 처진 실로 들림');
  await clickObj('1번 고리에 걸기'); await expect(async () => await has('bellSmall'), '팽팽한 실인데 작은 종을 못 얻음'); await shot('09c-taut');
  await p.waitForTimeout(6500); await back();

  // 6. 종 깎기: 세 번(찢어짐) → 다시 두 번
  await view('north'); await sel('bellSmall'); await clickObj('작업대 바이스'); await clickObj('두드려 보기'); await shot('10a-vise-3');
  for (let i = 0; i < 3; i++) await clickObj('줄칼로 한 번 깎기');
  await expect(async () => (await flags()).smallJam > Date.now(), '너무 깎았는데 안 찢어짐'); await shot('10b-torn');
  await setF({ smallJam: 0 });
  await clickObj('줄칼로 한 번 깎기'); await clickObj('줄칼로 한 번 깎기'); await clickObj('두드려 보기');
  await expect(async () => (await flags()).tuned, '두 번 깎았는데 물결 4번이 아님'); await shot('10c-vise-4');
  await sel('bellBig'); await clickObj('바이스 턱'); await clickObj('두드려 보기'); await shot('10d-vise-big'); await back();
  await p.evaluate(() => window.__game.openHint()); await shot('11-hint'); await p.keyboard.press('Escape');

  // 7. 종 걸기: 크기 순서(틀림) → 부조 순서
  await view('west');
  await sel('bellBig'); await clickObj('1번째 종 고리'); await sel('bellMid'); await clickObj('2번째 종 고리'); await sel('bellSmall'); await clickObj('3번째 종 고리');
  await expect(async () => !(await flags()).doorOpen, '크기 순서로 걸었는데 문이 열림'); await shot('12a-wrong');
  await setF({ hangJam: 0 });
  for (const k of [1, 2, 3]) await clickObj(`${k}번째 종 고리`);
  await sel('bellMid'); await clickObj('1번째 종 고리'); await sel('bellSmall'); await clickObj('2번째 종 고리'); await sel('bellBig'); await clickObj('3번째 종 고리');
  await expect(async () => (await flags()).doorOpen, '부조 순서인데 문이 안 열림'); await shot('12b-right');
  await p.waitForTimeout(10500); await shot('13-open');
  await view('north'); await shot('14-ttor-happy');
  await view('west'); await clickObj('종 문'); await p.waitForTimeout(2400); await shot('15-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
