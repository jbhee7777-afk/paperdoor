// 23장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(결 거스르기, 뒤집힌 지도 그대로 믿기, 빈 컵, 납작한 거울, 큰 문에 보통 열쇠, 작은 모자 그대로 주기)도 확인한다.
// 사용법: node tools/playtest-magicbox.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-23')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-magicbox';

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

  // 나뭇결 판
  await shot('01-north'); await click('요리조리'); await shot('02-yori'); await click('마술 상자');
  await click('왼쪽 아래 판'); await click('판을 오른쪽으로'); ok(!(await flags()).pn, '빈 자리 없이 밀림');
  await click('오른쪽 아래 판'); await shot('03-panels'); await click('판을 오른쪽으로'); ok(!(await flags()).pn, '결을 거슬러 밀림'); await click('판을 아래로');
  await click('가운데 아래 판'); await click('판을 오른쪽으로'); await click('왼쪽 아래 판'); await click('판을 오른쪽으로'); await shot('04-panels3'); await click('안쪽 손잡이');
  // 미로
  const T = { U: '위로', D: '아래로', L: '왼쪽으로', R: '오른쪽으로' }, tilt = async (s) => { for (const k of s) { await click(T[k] + ' 기울이기'); await p.waitForTimeout(250); } };
  await shot('05-maze'); await tilt('RUR'); ok(!(await flags()).maze, '뒤집힌 지도로 풀림'); await click('구슬 처음 자리로'); await tilt('URDLU'); await shot('05-maze2'); await tilt('LDRURU'); ok((await flags()).maze, '미로가 안 풀림');
  await p.waitForTimeout(2300); await shot('06-north2');
  // 고리
  await click('마술 상자'); await shot('07-rings'); await click('셋째 고리'); ok((await flags()).rg[2] === 1, '셋째 고리가 그냥 빠짐');
  const RN = { 1: '첫째 고리', 2: '둘째 고리', 3: '셋째 고리', 4: '넷째 고리' }; for (const [i, k] of [...'2141213121'].entries()) { await click(RN[k]); if (i === 4) await shot('07-rings2'); }
  ok((await flags()).rings && (await has('cyl')), '고리가 안 풀림'); await p.waitForTimeout(1500); await shot('08-slide');
  // 미닫이: 실제로 끌기
  const drag = async (k, d, n) => { const e = await p.$(`[aria-label="${k === 'K' ? '금 조각' : '나무 조각 ' + k}"]`), r = await e.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2, v = { '→': [114, 0], '←': [-114, 0], '↓': [0, 110], '↑': [0, -110] }[d]; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + v[0] * n, y + v[1] * n, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(120); };
  await drag('K', '→', 3); ok((await flags()).sl.K[0] === 0, '금 조각이 막힌 길을 지나감');
  const SOL = ['D↑1', 'E↓2', 'A→1', 'F↑1', 'B→2', 'G→1', 'H↓1', 'K→1', 'C↑3', 'K←1', 'H↑1', 'B←3', 'E↓1', 'F↓1', 'H↓1', 'K→3'];
  for (const [i, m] of SOL.entries()) { await drag(m[0], m[1], +m[2]); if (i === 9) await shot('08-slide2'); } ok((await flags()).slide, '미닫이가 안 풀림');
  await p.waitForTimeout(1300); await shot('09-lid'); await click('속 뚜껑 당기기'); await back();
  // 그림
  await view('south'); await shot('10-south'); await click('네모 거울'); await click('유리병'); await click('뭉개진 그림'); await shot('11-paint'); await use('mirror', '그림 한가운데'); ok(!(await flags()).cyl, '납작 거울이 통함'); await use('bottle', '그림 한가운데'); await use('cyl', '그림 한가운데'); await p.waitForTimeout(400); await click('그림 한가운데'); await shot('12-paint2'); await back();
  // 접시
  await view('east'); await shot('13-east'); await click('탁자 위 촛불'); await click('유리컵'); await click('보라색 물 접시'); await click('접시'); ok(!(await has('coin')), '젖은 채 집음'); await shot('14-plate'); await use('glass', '접시'); ok((await flags()).pl !== 2 && (await has('glass')), '빈 컵이 통함');
  await use('candle', '접시'); await shot('14-plate1'); await use('glass', '접시'); await p.waitForTimeout(1500); await shot('15-plate2'); await click('접시'); ok(await has('coin'), '동전 못 집음'); await back();
  // 유리 너머 촛불
  await click('탁자 위 촛불'); await click('유리벽과 꺼진 초'); await use('candle', '유리 너머 꺼진 초'); await use('candle', '유리벽 앞 탁자'); await shot('16-glass'); for (let i = 0; i < 3; i++) await click('유리에서 멀리'); ok(!(await flags()).bloom, '높이가 틀린데 핌'); await shot('16-glass1'); await click('책 한 권 더'); await click('책 한 권 더'); ok((await flags()).bloom, '꽃이 안 핌'); await p.waitForTimeout(900); await shot('17-glass2'); await back(); await click('화분'); ok(await has('coin2'), '꽃 동전 없음'); await shot('18-east2');
  // 속 뚜껑
  await view('north'); await click('마술 상자'); await use('coin', '왼쪽 동전 구멍'); await use('coin2', '오른쪽 동전 구멍'); await click('속 뚜껑 당기기'); ok(!(await flags()).open, '아무 무늬로 열림'); await setF({ jamL: 0 });
  for (const [i, n] of [4, 5, 1, 2].entries()) for (let k = 0; k < n; k++) await click(`눈금판 ${i + 1} 뒤로`); await shot('19-lid2'); await click('속 뚜껑 당기기'); ok((await flags()).open, '속 뚜껑이 안 열림'); await p.waitForTimeout(1900); await shot('20-north3');
  // 작은 방
  await click('마술 상자'); await shot('21-mini'); await click('작은 커튼'); await click('작은 의자'); ok(await has('chair'), '작은 의자 없음'); await back(); await shot('22-nochair'); await click('마술 상자'); await use('chair', '작은 깔개'); await use('chair', '작은 왼쪽 바닥'); await back(); await click('벽 높은 곳의 별'); ok(!(await has('key')), '밝은데 열쇠를 찾음');
  await click('마술 상자'); await click('왼쪽 작은 등불'); await shot('23-minidark'); await back(); await shot('24-dark'); await click('벽 높은 곳의 별'); ok(await has('key'), '별 뒤 열쇠 없음'); await view('west'); await shot('25-westdark');
  await use('key', '거인 열쇠 구멍 문'); ok(!(await flags()).door, '보통 열쇠로 큰 문이 열림');
  await view('north'); await click('마술 상자'); await click('오른쪽 작은 등불'); await use('key', '작은 깔개'); await shot('26-minikey'); await back(); await shot('27-bigkey'); await click('거인 열쇠'); await click('마술 상자'); await click('작은 깔개의 열쇠');
  await click('까만 점'); await back(); await use('hats', '요리조리'); ok(!(await flags()).hat, '작은 모자를 받음'); await click('마술 상자'); await use('hats', '작은 깔개'); await back(); await shot('28-bighat'); await click('깔개 위 모자');
  await use('hat', '요리조리'); ok(await has('drawing'), '그림 없음'); await shot('29-yori'); await click('마술 상자'); await use('key', '작은 문'); await p.waitForTimeout(1900); await shot('30-west'); await click('거인 열쇠 구멍 문'); await p.waitForTimeout(2200); await shot('31-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
