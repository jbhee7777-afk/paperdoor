// 24장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하고 끌면서 스크린샷을 남긴다.
// 틀린 길(안경 전 명단판, 두 분만 맞기, 엉뚱한 방, 종 순서 틀리기)도 확인한다.
// 사용법: node tools/playtest-foginn.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-24')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-foginn';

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
  const N = ['고양이', '거위', '염소', '두꺼비', '다람쥐', '여우'], O = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'];

  await shot('01-north'); await click('포근'); await shot('02-pogeun'); await click('손님 명단판'); ok(!(await p.evaluate(() => window.__game.s.zoom)), '안경 전에 명단판이 열림');
  await view('south'); await shot('03-south'); await click('담요 바구니'); ok(await has('glasses'), '안경 없음');
  for (const g of ['고양이', '염소', '거위']) { await click(g + ' 손님'); await click(g + ' 손님'); }
  await view('north'); await use('glasses', '포근'); await shot('04-glasses'); for (let i = 0; i < 4; i++) await click('포근');
  // 눌린 자국
  await click('숙박부'); await shot('05-page'); await drag([[400, 120], [1100, 130], [420, 170]]); ok(!(await flags()).rubbed, '엉뚱한 줄로 단서가 나옴');
  await drag([[560, 330], [1000, 330], [560, 370], [1000, 380], [560, 410], [1000, 420]]); ok((await flags()).rubbed, '눌린 자국이 안 나옴'); await shot('06-rub'); await back();
  // 압지와 거울
  await click('압지'); await shot('07-blot'); const f0 = await flags(); await drag([[f0.mx, f0.my], [800, 400], [1010, 320]]); ok((await flags()).blot, '거울로 안 읽힘'); await shot('08-mirror'); await back();
  await click('초인종 여섯 개'); await click('넷째 종'); await shot('09-bells'); await back();
  await click('고칠 곳 쪽지'); await shot('10-ceiling'); await back();
  await click('짐 보관함'); await shot('11-bags'); for (const l of ['화구통', '바이올린', '모자상자', '낚싯대', '우산', '지팡이']) await click(l); await back();
  await view('west'); await shot('12-west'); for (const g of ['여우', '다람쥐', '두꺼비']) { await click(g + ' 손님'); await click(g + ' 손님'); } await click('날씨 수첩'); await click('우산꽂이'); await click('현관 괘종시계'); await shot('13-clockH'); await back(); await click('현관문'); ok(!(await flags()).__won, '문이 그냥 열림');
  await view('south'); await click('식당 벽시계'); await shot('14-clockD'); await back(); await click('식탁의 촛대'); await shot('15-candles'); await drag([[1060, 250], [900, 250], [725, 250]]); ok((await flags()).candle, '초 견주기가 안 됨'); await shot('16-candles2'); await back();
  await view('east'); await shot('17-east'); await click('3호 문'); ok(!(await flags()).letter, '명단 전에 봉투를 받음'); await click('문틈의 리본 조각'); await click('낮은 옷걸이'); await click('층계');
  // 명단판
  const L = ['화구통', '바이올린', '지팡이', '낚싯대', '우산', '모자상자'], A = [[1, 0, 5], [5, 5, 2], [4, 1, 4], [2, 2, 3], [3, 4, 1], [6, 3, 6]];
  const fill = async (r, v) => { for (const [k, col] of ['방', '짐', '온 순서'].entries()) { await click(`${N[r]} ${col}`); if (r === 4 && k === 1) await shot('18-pick'); await p.click(`.fi-pop [aria-label="${k === 0 ? v[0] + '호' : k === 1 ? L[v[1]] : O[v[2] - 1]}"]`); await p.waitForTimeout(150); } };
  await view('north'); await click('손님 명단판'); await fill(0, A[0]); await fill(4, A[4]); await click('잉크로 적기'); ok(!(await flags()).lk.some(Boolean), '두 줄로 확정됨');
  await fill(5, [6, 2, 6]); await click('잉크로 적기'); ok(!(await flags()).lk.some(Boolean), '틀린 줄이 섞였는데 확정됨'); await setF({ inkJam: 0 });
  await fill(5, A[5]); await click('잉크로 적기'); ok((await flags()).lk.filter(Boolean).length === 3, '세 줄이 안 마름'); await shot('19-board3');
  await fill(1, A[1]); await fill(2, A[2]); await fill(3, A[3]); await click('잉크로 적기'); ok((await flags()).tabled, '명단이 안 끝남'); await shot('20-board6'); await back();
  await shot('21-north2'); await click('포근'); await click('숙박부'); await shot('22-last'); await back();
  await view('east'); await click('2호 문'); ok(!(await flags()).letter, '엉뚱한 방에서 봉투'); await click('3호 문'); ok((await has('envelope')) && (await has('drawing')), '봉투·그림 없음'); await shot('23-squirrel');
  // 종
  await view('north'); await click('포근'); await click('초인종 여섯 개'); for (const k of O) await click(k + ' 종'); ok(!(await flags()).bells, '아무 순서로 통함'); await setF({ bellJam: 0, seq: [] });
  for (const [i, k] of ['다섯째', '여섯째', '첫째', '셋째', '넷째', '둘째'].entries()) { await click(k + ' 종'); if (i === 2) await shot('24-bells'); } ok((await flags()).bells, '종이 안 통함');
  await p.waitForTimeout(2200); await shot('25-morning'); await click('현관문'); await p.waitForTimeout(2200); await shot('26-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
