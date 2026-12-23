// 21장 자동 플레이 테스트: 처음부터 탈출까지 실제로 클릭하며 스크린샷을 남긴다.
// 틀린 길(빵, 젖은 꿀, 맨 열쇠·젖은 자리, 높은 널빤지, 거꾸로 센 나이테, 난로 옆 도토리)도 확인한다.
// 사용법: node tools/playtest-twoseasons.js [스크린샷 폴더]
const { chromium } = require('playwright');
const path = require('path');
const OUT = (process.argv[2] || path.join(__dirname, '..', 'screenshots', 'playtest-21')) + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html') + '#play-twoseasons';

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
  const click = async (label) => { await p.click(`[aria-label="${label}"]:visible >> nth=0`); await p.waitForTimeout(250); };
  const view = async (v) => { await p.evaluate((v) => window.__game.api.go(v), v); await p.waitForTimeout(350); };
  const back = async () => { await p.click('.nav-back'); await p.waitForTimeout(300); };
  const flags = () => p.evaluate(() => window.__game.s.flags);
  const has = (i) => p.evaluate((i) => window.__game.s.inv.includes(i), i);
  const setF = (o) => p.evaluate((o) => { Object.assign(window.__game.s.flags, o); window.__game.render(); }, o);
  const sub = () => p.evaluate(() => document.querySelector('.subtitle').textContent);
  const ok = (c, m) => { if (!c) fails.push(m); };
  const sel = async (i) => { await p.click(`.slot[data-item="${i}"]`); await p.waitForTimeout(150); };
  const use = async (i, label) => { await sel(i); await click(label); };
  const season = async (v) => { await view('north'); await click('왼쪽 덧문'); ok((await flags()).season === v, '계절이 안 바뀜: ' + v); await p.waitForTimeout(500); };

  await shot('01-west-winter');
  await view('north'); await click('왼쪽 덧문'); ok(!(await flags()).seenS, '이야기 전에 덧문이 열림'); await shot('02-north-winter');
  await view('east'); await shot('02-east-winter'); await view('south'); await shot('02-south-winter');
  await view('west'); await click('도담 할아버지'); await shot('03-old');

  // 물건은 제 계절에 남는다 + 빵·젖은 꿀(실패) → 마른 꿀
  await view('north'); await click('나무 양동이'); ok(await has('jug'), '주전자를 못 얻음');
  await season('summer'); ok(!(await has('jug')), '겨울 물건이 여름으로 건너옴'); await shot('04-north-summer');
  await click('어린 도담'); await click('어린 도담'); await shot('05-plan'); await back();
  await view('south'); await click('빵'); await use('bread', '난로 옆 상자'); await shot('06-south-summer');
  await season('winter'); await view('south'); await click('난로 옆 상자'); ok(/곰팡이/.test(await sub()), '빵이 안 상함'); ok(await has('jug'), '겨울 가방이 사라짐');
  await season('summer'); await view('south'); await click('꿀단지'); ok(!(await has('honey')), '빵을 두고 꿀도 챙김');
  await click('난로 옆 상자'); await click('꿀단지'); ok(await has('honey'), '꿀을 못 챙김');
  await view('east'); await use('honey', '처마 밑'); await shot('07-east-summer');
  await season('winter'); await view('east'); await click('처마 밑'); ok(!(await has('honey_old')), '젖은 꿀이 멀쩡함');
  await season('summer'); await view('east'); await click('처마 밑'); await view('south'); await use('honey', '난로 옆 상자');
  await season('winter'); await view('south'); await click('난로 옆 상자'); ok(await has('honey_old'), '마른 꿀을 못 얻음');
  await view('west'); await use('honey_old', '도담 할아버지'); ok((await flags()).recall, '기억이 안 남');

  // 키 표시: 여름 확인 → 겨울 9번째(실패) → 5번째
  await season('summer'); await view('east'); await click('참나무 화분'); await click('고슴도치 표시'); await shot('08-planks-summer');
  await click('널빤지 (아래에서 5번째)'); ok(!(await has('key')), '비밀 자리가 미리 열림'); await back();
  await season('winter'); await view('east'); await click('참나무 화분');
  await click('널빤지 (아래에서 9번째)'); ok(!(await flags()).plank, '높은 널빤지가 열림'); await setF({ jamP: 0 });
  await click('널빤지 (아래에서 5번째)'); ok((await flags()).plank, '5번째 널빤지가 안 열림'); await shot('09-planks-winter'); await back();

  // 열쇠: 물병(실패) → 기름병을 젖은 구석(실패) → 기름병 + 상자
  await season('summer'); await view('east'); await click('참나무 화분'); await click('널빤지 (아래에서 5번째)'); ok(await has('key'), '새 열쇠를 못 얻음'); await back();
  await view('south'); await click('난로 옆 상자'); await use('key', '꽃병의 물'); await use('key_water', '난로 옆 상자');
  await season('winter'); await view('south'); await click('난로 옆 상자'); ok(!(await has('key_good')), '물병 열쇠가 멀쩡함');
  await season('summer'); await view('south'); await click('난로 옆 상자'); ok(await has('key'), '열쇠가 도로 안 나옴'); await use('key', '기름병');
  await view('west'); await use('key_oil', '돌 문 옆 구석'); await shot('10-west-summer');
  await season('winter'); await view('west'); await click('돌 문 옆 구석'); ok(!(await has('key_good')), '젖은 구석 열쇠가 멀쩡함');
  await season('summer'); await view('west'); await click('돌 문 옆 구석'); await click('납작한 돌 더미');
  await view('south'); await use('key_oil', '난로 옆 상자');
  // 돌은 어두운 구석(그대로) → 처마 밑, 도토리는 창가
  await view('east'); await use('stone', '처마 밑'); await view('north'); await click('도토리 바구니');
  await click('어린 도담'); await use('acorn', '평면도 창가 바닥'); await shot('11-plan-full'); await back();
  await season('winter'); await shot('12-tree');
  await view('south'); await click('난로 옆 상자'); ok(await has('key_good'), '반짝이는 열쇠를 못 얻음');
  await view('east'); await shot('13-ring'); await click('처마 밑'); ok(await has('ring'), '고리 돌을 못 얻음');
  await view('north'); await click('참나무'); await shot('14-attic'); await click('걸려 있는 막대'); ok(await has('rod'), '막대를 못 얻음'); await click('곰 인형'); await back();

  // 나이테 → 달력: 가운데부터 센 수(실패) → 4·7·12
  await view('south'); await click('통나무 단면'); await p.mouse.click(459 + 352 * 0.8, 477); await shot('15-rings'); ok(((await flags()).ringOn || []).length === 1, '나이테 표시가 안 됨'); await back();
  await click('달력 서랍'); await shot('16-calendar');
  const dial = async (vals) => { for (let i = 0; i < 3; i++) for (let k = 0; k < 20; k++) { const v = (await flags()).cal[i]; if (v === vals[i]) break; await p.click(`[aria-label="${i + 1}번째 칸 ${v < vals[i] ? '올리기' : '내리기'}"]`); } };
  await dial([5, 10, 13]); await click('서랍 당기기'); ok(!(await flags()).calOpen && /아기/.test(await sub()), '거꾸로 센 나이테 안내가 없음'); await setF({ jamC: 0 });
  await dial([12, 4, 7]); await click('서랍 당기기'); ok(await has('winkey'), '창문 열쇠를 못 얻음'); await back();

  // 얼음 쐐기
  await view('west'); await click('돌 상자'); await click('금이 간 돌 상자'); await use('jug', '금이 간 돌 상자'); await shot('17-box-wet'); ok(!(await flags()).split, '안 얼었는데 갈라짐');
  await click('창문'); ok(!(await flags()).split, '잠긴 창이 열림');
  await use('winkey', '창문'); await click('창문'); ok(await has('tip'), '돌 상자가 안 갈라짐'); await p.waitForTimeout(1300); await shot('18-box-split'); await back();
  await use('rod', '돌 문'); ok(!(await flags()).dRod, '끝 빠진 막대가 맞음');
  await sel('rod'); await p.click('.slot[data-item="tip"]'); ok(await has('rod_full'), '막대가 안 합쳐짐');
  await use('ring', '돌 문'); await use('rod_full', '돌 문'); await shot('19-door-2'); await use('key_good', '돌 문');
  ok((await flags()).door, '돌 문이 안 열림'); await p.waitForTimeout(1600); await shot('20-door-open');
  await p.evaluate(() => window.__game.openHint()); await shot('21-hint'); await p.keyboard.press('Escape');
  await click('돌 문'); await p.waitForTimeout(2200); await shot('22-ending');
  const f = await flags();
  console.log('won:', !!f.__won);
  console.log('fails:', fails.length ? fails : 'none');
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
  process.exit(f.__won && !errs.length && !fails.length ? 0 : 1);
})();
