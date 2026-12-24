// 17장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(가벼운 낚싯줄, 엉뚱한 물건 낚기, 찍어서 금화 고르기, 세 번째 저울질, 틀린 다이얼, 가짜 왕관, 넘친 양동이)도 확인한다.
// 사용법: node tools/playtest-scaleshop.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-17')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-scaleshop';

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

  // 물건을 잡아 (x, y)로 끌어다 놓는다
  const dragTo = async (label, x, y, wait = 300) => {
    const r = await p.locator(`[aria-label="${label}"]:visible`).first().boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(x - 30, y - 20, { steps: 4 }); await p.mouse.move(x, y, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(wait);
  };
  await shot('01-north');
  for (const v of ['east', 'south', 'west']) { await p.click('.nav-right'); await shot('02-' + v); }
  await p.click('.nav-right');

  // 1. 구루
  await view('north'); await clickObj('너구리 구루'); await p.waitForTimeout(14000); await shot('03-guru');

  // 2. 낚시: 낚싯대만(떠오름) → 납 추 달기 → 양배추(미끼) → 놋쇠 추
  await view('east'); await clickObj('낚싯대'); await sel('rod'); await clickObj('천장의 작은 놋쇠 추');
  await expect(async () => !(await has('weight4')), '가벼운 낚싯줄로 추를 낚음');
  await view('south'); await clickObj('서랍장'); await sel('rod'); await sel('sinker');
  await expect(async () => await has('rodS'), '낚싯대+납 추 조합 실패');
  await view('east'); await sel('rodS'); await clickObj('천장에 뜬 물건들');
  await sel('rodS'); await clickObj('천장의 작은 놋쇠 추');
  await expect(async () => await has('weight4'), '놋쇠 추를 못 낚음'); await shot('04-east-fished');
  await view('north'); await sel('weight4'); await clickObj('추 상자'); await p.waitForTimeout(7500);
  await expect(async () => (await flags()).boxFull, '추 상자가 안 참'); await shot('05-box');

  // 3. 금화: 찍어서 고르기(섞임) → 세 번째 저울질(섞임) → 3·3·3
  await clickObj('접시저울'); await shot('06a-balance');
  await clickObj('가짜 고르기'); await clickObj('금화 5');
  await expect(async () => !(await flags()).coinsDone, '찍어서 가짜를 맞힘');
  const weigh = async (L, R) => { for (const i of L) await dragTo(`금화 ${i + 1}`, 430, 560); for (const i of R) await dragTo(`금화 ${i + 1}`, 1184, 560); await clickObj('달아 보기'); };
  const clear = () => clickObj('모두 내리기');
  await weigh([0], [1]); await clear(); await weigh([2], [3]); await clear(); await clickObj('달아 보기');
  await expect(async () => (await flags()).coin.used === 0, '세 번째 저울질이 막히지 않음');
  await clickObj('금화 9'); await expect(async () => (await flags()).coin.pos[8] === 'L', '눌러서 금화 올리기 안 됨'); await clear();
  await weigh([0, 1, 2], [3, 4, 5]); await shot('06b-weigh1');
  let c = (await flags()).coin.cand; await clear();
  await weigh([c[0]], [c[1]]); await shot('06c-weigh2');
  c = (await flags()).coin.cand;
  await expect(async () => c.length === 1, '두 번 달았는데 후보가 하나로 안 줄어듦');
  await clickObj('가짜 고르기'); await clickObj(`금화 ${c[0] + 1}`); await p.waitForTimeout(600); await shot('06d-found');
  await expect(async () => (await flags()).coinsDone && (await has('silverbox')), '가짜를 찾았는데 은빛 상자를 못 받음');
  await p.waitForTimeout(12500); await back();

  // 4. 대저울: 아무렇게나(기울어짐) → 4@6 → 8@3
  await view('south'); await clickObj('곰과 생쥐 그림'); await clickObj('대저울');
  await sel('silverbox'); await clickObj('대저울 갈고리'); await shot('07a-steel-box');
  await dragTo('추 2', 715 + 82 * 8, 500);
  await expect(async () => !(await flags()).leveled, '아무렇게나 걸었는데 수평'); await shot('07b-steel-tilt');
  await dragTo('추 2', 1020, 700); await expect(async () => !Object.keys((await flags()).hung).length, '추를 선반에 못 돌려놓음');
  await clickObj('추 4'); await clickObj('눈금 6');
  await expect(async () => (await flags()).leveled, '4@6인데 수평 아님'); await shot('07c-steel-level');
  await clickObj('눈금 6'); await dragTo('추 8', 715 + 82 * 2, 480); await shot('07d-steel-8');
  await expect(async () => (await flags()).levels.length === 2, '8@3 검산이 안 됨'); await back();

  // 5. 금고: 23(틀림) → 24
  await clickObj('금고'); for (let i = 0; i < 2; i++) await clickObj('다이얼 10 오른쪽');
  for (let i = 0; i < 3; i++) await clickObj('다이얼 1 오른쪽'); await clickObj('손잡이 돌리기');
  await expect(async () => !(await flags()).safeOpen, '23인데 금고가 열림');
  await setF({ safeJam: 0 }); await clickObj('다이얼 1 오른쪽'); await shot('08a-safe'); await clickObj('손잡이 돌리기'); await p.waitForTimeout(1800);
  await expect(async () => (await flags()).safeOpen, '24인데 금고가 안 열림'); await shot('08b-safe-open');
  await clickObj('금고'); await expect(async () => await has('crowns'), '왕관을 못 꺼냄'); await p.waitForTimeout(9000);

  // 6. 넘친 물: 두 왕관 → ㄴ(가짜) → ㄱ
  await view('west'); await sel('crowns'); await clickObj('물 수조'); await shot('09a-tank');
  await clickObj('ㄱ이 진짜 금'); await expect(async () => !(await has('rope')), '물에 넣어 보지도 않았는데 추 줄이 나옴');
  await dragTo('왕관 ㄱ 넣기', 760, 230, 750); await p.screenshot({ path: OUT + '09a2-tank-dip.png' }); await p.waitForTimeout(1600); await clickObj('왕관 ㄴ 넣기'); await p.waitForTimeout(1900); await shot('09b-tank-both');
  await clickObj('ㄴ이 진짜 금'); await expect(async () => !(await has('rope')), '가짜 왕관에서 추 줄이 나옴');
  // 틀리면 섞인다: 다시 재서 물이 덜 넘친 쪽을 고른다
  await setF({ crownJam: 0, swap: true }); await clickObj('왕관 ㄱ 넣기'); await p.waitForTimeout(1900); await clickObj('왕관 ㄴ 넣기'); await p.waitForTimeout(1900);
  await clickObj('ㄴ이 진짜 금'); await p.waitForTimeout(1900);
  await expect(async () => await has('rope'), '진짜 왕관인데 추 줄을 못 얻음');

  // 7. 물통: 들어서 뜨고 붓고, 양동이를 건다. 5잔(넘침) → 쏟기 → 4잔
  await clickObj('물통 선반'); await shot('10a-jugs');
  const TANK = [900, 150], BIG = [322, 540], SMALL = [545, 575], PAIL = [728, 575], HOOK = [929, 520], W = 1650;
  await dragTo('양동이', ...TANK, 500); await expect(async () => (await flags()).bk === 0, '양동이로 바로 물을 뜸');
  await dragTo('큰 통', ...PAIL, 400); await expect(async () => (await flags()).bk === 0, '빈 통에서 물이 나옴');
  await dragTo('큰 통', ...TANK, 520); await p.screenshot({ path: OUT + '10a2-dip.png' }); await p.waitForTimeout(1200);
  await dragTo('큰 통', ...PAIL, 700); await p.screenshot({ path: OUT + '10a3-pour.png' }); await p.waitForTimeout(1000);
  await dragTo('양동이', ...HOOK, 900); await shot('10a4-heavy');
  await expect(async () => !(await flags()).doorOpen && (await flags()).bk === 5, '5잔을 걸었는데 문이 열림');
  await dragTo('양동이', ...TANK, W); await expect(async () => (await flags()).bk === 0 && !(await flags()).bkOn, '양동이를 못 비움');
  for (const [a, to] of [['큰 통', TANK], ['큰 통', SMALL], ['작은 통', TANK], ['큰 통', SMALL], ['큰 통', TANK], ['큰 통', SMALL]]) await dragTo(a, ...to, W);
  await expect(async () => (await flags()).jb === 4, '큰 통에 4잔이 안 남음'); await shot('10b-jugs-4');
  await clickObj('큰 통'); await clickObj('양동이'); await p.waitForTimeout(W); // 눌러서도 부을 수 있다
  await expect(async () => (await flags()).bk === 4 && !(await flags()).doorOpen, '양동이를 걸기 전에 문이 열림');
  await dragTo('양동이', ...HOOK, 900); await p.screenshot({ path: OUT + '10c-level.png' }); await p.waitForTimeout(2300);
  await expect(async () => (await flags()).doorOpen, '4잔인데 문이 안 열림'); await shot('11-west-open');

  // 8. 시계탑 추
  await clickObj('자물쇠 문'); await clickObj('시계탑 추');
  await expect(async () => !(await flags()).lifted, '맨손으로 추를 뺌');
  await sel('rope'); await clickObj('시계탑 추'); await expect(async () => await has('clockweight'), '시계탑 추를 못 얻음');
  await p.evaluate(() => window.__game.openHint()); await shot('12-hint'); await p.keyboard.press('Escape');
  await p.waitForTimeout(10500); await view('east'); await shot('13-east-landed');
  await view('north'); await shot('14-guru-happy');
  await view('west'); await clickObj('자물쇠 문'); await p.waitForTimeout(2400); await shot('15-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
