// 19장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(틀린 색 칠하기, 세 물감 갈색, 바나나에 물감, 엉뚱한 빛 쬐기, 청록 빛 보내기, 무지개 거꾸로)도 확인한다.
// 사용법: node tools/playtest-glassworks.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-19')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-glassworks';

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

  await shot('01-north');
  for (const v of ['east', 'south', 'west']) { await p.click('.nav-right'); await shot('02-' + v); }
  await p.click('.nav-right');

  // 1. 무지
  await view('north'); await clickObj('카멜레온 무지'); await p.waitForTimeout(14500); await shot('03-muji');
  await expect(async () => await has('glass'), '회색 조각을 못 받음');
  await clickObj('프리즘'); await clickObj('프리즘'); await shot('04-rainbow');
  await expect(async () => (await flags()).prism === 2, '프리즘 무지개가 안 뜸');

  // 2. 팔레트
  await view('east'); await clickObj('팔레트'); await shot('05a-palette');
  const put = async (pot, well) => { await clickObj(`${pot} 물감 단지`); await clickObj(`팔레트 ${well}번 칸`); };
  const paint = async (piece, well) => { await clickObj(`${piece} 조각`); await clickObj(`팔레트 ${well}번 칸`); };
  await put('빨강', 1); await paint('나뭇잎', 1);
  await expect(async () => !(await flags()).pc.leaf, '나뭇잎이 빨강으로 칠해짐');
  await paint('사과', 1);
  await put('빨강', 2); await put('노랑', 2); await paint('귤', 2);
  await put('노랑', 3); await put('파랑', 3); await paint('나뭇잎', 3);
  await put('파랑', 4); await paint('바다', 4);
  await put('빨강', 5); await put('파랑', 5); await paint('포도', 5);
  await put('빨강', 6); await put('노랑', 6); await put('파랑', 6); await paint('포도', 6);
  await paint('바나나', 3);
  await shot('05b-palette-done');
  await expect(async () => { const pc = (await flags()).pc; return pc.apple === 'R' && pc.tangerine === 'O' && pc.leaf === 'G' && pc.sea === 'B' && pc.grape === 'V' && !pc.banana; }, '물감 조각 다섯이 맞게 안 칠해짐');

  // 3. 빛 섞기
  await view('south'); await clickObj('흰 벽'); await clickObj('바나나 조각 벽에 대기');
  await clickObj('빨간 손전등'); await clickObj('파란 손전등'); await shot('06a-screen-rb');
  await clickObj('빛 쬐기'); await expect(async () => !(await flags()).pc.banana, '자홍 빛에 바나나가 물듦');
  await setF({ jamScr: 0 }); await clickObj('파란 손전등'); await clickObj('초록 손전등'); await shot('06b-screen-rg');
  await clickObj('빛 쬐기'); await expect(async () => (await flags()).pc.banana === 'Y', '빨강+초록 빛인데 바나나가 안 물듦');
  await p.waitForTimeout(5500);

  // 4. 잔상
  await view('south'); await clickObj('빨간 새 포스터');
  const bb = await p.locator(sel_('빨간 새')).boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(3300); await p.mouse.up();
  await p.waitForTimeout(700); await shot('07-afterimage');
  await expect(async () => (await flags()).after, '잔상이 안 보임');

  // 5. 거울 빛길: 청록(실패) → 빨강
  await view('west'); await clickObj('청록 하트'); await clickObj('거울 레일'); await shot('08a-rail');
  await clickObj('거울 1'); await clickObj('거울 2'); await clickObj('거울 2'); await clickObj('거울 2');
  await clickObj('거울 3'); await clickObj('거울 3'); await clickObj('거울 3');
  await clickObj('빛길 초록 손전등'); await clickObj('빛길 파란 손전등');
  await expect(async () => !(await flags()).doorOpen, '청록 빛으로 문이 열림');
  await setF({ jamRail: 0 }); await clickObj('빛길 빨간 손전등');
  await expect(async () => (await flags()).doorOpen, '빨간 빛이 수정에 닿았는데 안 열림');
  await shot('08b-rail-red'); await p.waitForTimeout(6000); await shot('09-west-open');
  await clickObj('수정 문'); await expect(async () => (await flags()).night, '남색 조각을 못 주움');

  // 6. 문자판: 거꾸로(실패) → 무지개 순서
  await view('north'); await clickObj('문자판 틀'); await shot('10a-dial');
  const order = ['사과', '귤', '바나나', '나뭇잎', '바다', '밤하늘', '포도'];
  const rev = ['사과', '포도', '밤하늘', '바다', '나뭇잎', '바나나', '귤'];
  for (let i = 0; i < 7; i++) { await clickObj(`${rev[i]} 조각 고르기`); await clickObj(`문자판 ${i + 1}번 칸`); }
  await expect(async () => !(await flags()).done, '거꾸로 끼웠는데 완성됨');
  await setF({ jamDial: 0 });
  for (let i = 0; i < 7; i++) { await clickObj(`${order[i]} 조각 고르기`); await clickObj(`문자판 ${i + 1}번 칸`); if (i === 3) await shot('10b-dial-half'); }
  await expect(async () => (await flags()).done && (await has('dial')), '무지개 순서인데 완성 안 됨');
  await shot('10c-dial-done');
  await p.evaluate(() => window.__game.openHint()); await shot('11-hint'); await p.keyboard.press('Escape');
  await p.waitForTimeout(13000); await shot('12-north-color');
  await view('west'); await clickObj('수정 문'); await p.waitForTimeout(2400); await shot('13-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
