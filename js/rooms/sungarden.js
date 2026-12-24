/* 18장 「해시계 정원」 (4편) — 되찾을 것: 진자(시간)
 * 해가 한 자리에 멈춘 늦은 오후 정원. 거북 정원사 느루와 '시간'을 되찾는다.
 *  1 사이펀: 호스를 연못에 담가 물을 채우고, 끝을 막은 채 꺼내 연못 물보다 '낮은' 물통에 놓으면 물이 저절로 넘어간다
 *    (빈 호스 → 아무 일 없음, 막지 않고 꺼냄 → 쏟아짐, 높은 곳 → 도로 연못으로, 15초)
 *  2 물 빠진 연못 바닥에서 해시계 바늘
 *  3 해시계: 해는 왼쪽 위 → 그림자는 오른쪽 아래. 시각은 바늘 끝(9시 쪽)이 아니라 그림자가 가리키는 눈금(4시)
 *  4 정원 일지: 4시에 할 일 = 분수에 물 주기 (뚜껑 덮인 가는 관의 꽃 표시까지)
 *  5 연통관: 가는 관은 뚜껑이 덮였지만, 이어진 관이라 다른 관에 부어도 높이가 똑같이 오른다 → 뜨개가 떠올라 받침돌 서랍 → 진자 추
 *  6 모래시계 7분·4분으로 꼭 9분 물 주기 → 꽃이 피고 꽃 속에 진자 줄 (틀리면 시들고 15초 뒤 새 봉오리)
 *  7 그네 실험: 줄이 4배 길어야 2배 느리다 → 진자 줄 4칸으로 묶기 → 해가 다시 기울고 넝쿨 문이 열린다
 */
(function () {
  const F = (s) => s.flags;
  const left = (t) => Math.ceil(((t || 0) - Date.now()) / 1000);
  const say = (api, t, ms) => api.say(t, ms || 0);
  const box = (container, cls) => {
    let b = container.querySelector('.' + cls);
    if (!b) { b = document.createElement('div'); b.className = cls; container.appendChild(b); }
    b.innerHTML = '';
    return b;
  };
  const btn = (parent, text, css, fn, label) => {
    const b = document.createElement('button'); b.className = 'plain-btn ss-btn'; b.textContent = text; b.setAttribute('aria-label', label || text);
    b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.appendChild(b); return b;
  };
  const hot = (parent, label, css, fn) => {
    const b = document.createElement('button'); b.className = 'ng-hot'; b.setAttribute('aria-label', label);
    b.style.cssText = css; b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.appendChild(b); return b;
  };
  const img = (parent, src, css, cls) => { const im = document.createElement('img'); im.alt = ''; im.src = src; im.style.cssText = css; if (cls) im.className = cls; parent.appendChild(im); return im; };
  const cap = (parent, text, css) => { const d = document.createElement('div'); d.className = 'ss-cap'; d.style.cssText = css; d.textContent = text; parent.appendChild(d); return d; };
  const svg = (parent, inner, css) => {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;pointer-events:none;' + (css || '');
    d.innerHTML = `<svg viewBox="0 0 1600 900" width="1600" height="900" style="position:absolute;inset:0">${inner}</svg>`;
    parent.appendChild(d); return d;
  };

  /* ── 사이펀 (zoom/pond: 왼쪽 연못 물 y≈440~560, 오른쪽 풀밭 위 물통 1000~1487 × 553~753, 가운데 돌기둥 꼭대기 853~933 × 133~207) ── */
  const JAM_POND = 15000;
  function pondWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ng-pond');
    const st = f.hose || 'coil';
    if (f.drained) {
      svg(b, '<path d="M300 600 C 420 380, 700 360, 820 470 S 1050 640, 1180 640" fill="none" stroke="#2f5a2a" stroke-width="20" stroke-linecap="round"/><path d="M300 600 C 420 380, 700 360, 820 470 S 1050 640, 1180 640" fill="none" stroke="#5f9a48" stroke-width="10" stroke-linecap="round"/>');
      cap(b, '연못 물이 호스를 타고 물통으로 다 넘어갔어.', 'left:540px;top:120px');
      return;
    }
    if (st === 'coil') {
      img(b, game.src('props/hose.webp'), 'position:absolute;left:470px;top:740px;width:240px;height:94px;pointer-events:none');
    } else {
      const d = 'M300 540 C 380 380, 640 330, 720 420 S 780 520, 800 560';
      svg(b, `<path d="${d}" fill="none" stroke="#2f5a2a" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6aa852" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="${d}" fill="none" stroke="#bfe6ff" stroke-width="4" stroke-dasharray="10 14" opacity="0.8"/>`
        + (st === 'covered' ? '<ellipse cx="802" cy="566" rx="30" ry="22" fill="#e8b98f" stroke="#7a4b2a" stroke-width="4"/><path d="M786 560 q16 -10 32 0" stroke="#7a4b2a" stroke-width="3" fill="none"/>' : '<circle cx="800" cy="562" r="13" fill="#c9a443" stroke="#5a431a" stroke-width="4"/>'));
      cap(b, st === 'covered' ? '호스 속에 물이 가득, 끝은 엄지로 꽉 막았어.' : '호스 속까지 물이 가득 찼어.', 'left:540px;top:120px');
    }
    const jammed = () => {
      const t = left(f.jamPond);
      if (t > 0) { say(api, `호스 속 물이 다 빠질 때까지 기다려야 해… ${t}초`); return true; }
      return false;
    };
    const wrong = (text) => {
      f.hose = 'coil'; f.jamPond = Date.now() + JAM_POND; api.sfx('splash'); game.save();
      say(api, text, 5200); pondWidget(container, api, game);
    };
    hot(b, '연못 물', 'left:60px;top:440px;width:600px;height:130px', () => {
      if (jammed()) return;
      if (st !== 'coil') { say(api, '호스는 이미 물로 가득 차 있어.'); return; }
      f.hose = 'full'; api.sfx('water'); game.save();
      say(api, '호스를 연못에 푹 담갔어. 보글보글 공기 방울이 빠져나가고… 호스 속까지 물이 가득 찼어.', 4600);
      pondWidget(container, api, game);
    });
    if (st === 'coil') hot(b, '호스', 'left:470px;top:740px;width:240px;height:94px', () => say(api, '둘둘 감긴 고무 호스. 속이 텅 비었어.'));
    else hot(b, '호스 끝', 'left:760px;top:520px;width:90px;height:90px', () => {
      if (st === 'covered') { f.hose = 'full'; api.sfx('tap'); game.save(); say(api, '엄지를 뗐어.'); }
      else { f.hose = 'covered'; api.sfx('tap'); game.save(); say(api, '호스 끝을 엄지로 꽉 막았어. 이러면 들어 올려도 물이 안 쏟아질 거야.', 4000); }
      pondWidget(container, api, game);
    });
    const place = (where) => {
      if (jammed()) return;
      if (st === 'coil') { say(api, `빈 호스 끝을 ${where === 'trough' ? '물통에' : where === 'pillar' ? '돌기둥 위에' : '둑 위에'} 걸쳐 봤는데 아무 일도 없어. 호스 속이 텅 비어 있으니까.`, 4600); return; }
      if (st === 'full') { f.hose = 'coil'; api.sfx('splash'); game.save(); say(api, '끝을 막지 않고 들어 올렸더니… 호스 속 물이 주르르 다 쏟아져 버렸어.', 4600); pondWidget(container, api, game); return; }
      if (where === 'pillar') { wrong('높은 돌기둥 위에 끝을 놓자, 물이 거꾸로 쪼르륵 연못으로 돌아가 버렸어. 호스가 텅 비었어.'); return; }
      if (where === 'rim') { wrong('연못 둑 위에 끝을 놓았는데… 물이 넘어오다 말고 도로 연못으로 빠져 버렸어. 둑은 연못 물보다 높아.'); return; }
      f.drained = true; f.hose = 'done'; api.sfx('water'); game.save();
      api.lock(5200);
      api.say('연못 물보다 낮은 물통에 끝을 놓고 엄지를 뗐어. 쭈르르르! 손을 안 대도 물이 저절로 넘어가!', 5200);
      api.after(5200, () => { api.go('east'); api.say('연못 물이 쏙 빠졌어. 바닥 진흙 속에 뭔가 반짝여!', 4200); });
      pondWidget(container, api, game);
    };
    hot(b, '돌기둥 꼭대기', 'left:840px;top:120px;width:110px;height:100px', () => place('pillar'));
    hot(b, '연못 둑 위', 'left:560px;top:370px;width:180px;height:70px', () => place('rim'));
    hot(b, '물통 안', 'left:1030px;top:560px;width:430px;height:100px', () => place('trough'));
  }

  /* ── 해시계 (zoom/sundial: 가운데 (800,360), 눈금은 타원 rx 333~407, ry 253~313) ── */
  const DIAL = { cx: 800, cy: 360, rx: 370, ry: 283 };
  const tickXY = (h, k = 1) => { const a = (h % 12) * Math.PI / 6; return [DIAL.cx + Math.sin(a) * DIAL.rx * k, DIAL.cy - Math.cos(a) * DIAL.ry * k]; };
  const JAM_DIAL = 15000;
  function dialWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ng-dial');
    // 12시 눈금 바깥에 새긴 작은 해 (12시가 어디인지)
    const [sx, sy] = tickXY(12, 0.62);
    svg(b, `<g opacity="0.75" stroke="#7a5528" stroke-width="4" fill="none"><circle cx="${sx}" cy="${sy + 8}" r="13"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const r = d * Math.PI / 180; return `<line x1="${sx + Math.cos(r) * 19}" y1="${sy + 8 + Math.sin(r) * 19}" x2="${sx + Math.cos(r) * 27}" y2="${sy + 8 + Math.sin(r) * 27}"/>`; }).join('')}</g>`);
    if (!f.pointerIn) { cap(b, '가운데 홈이 비었어. 바늘이 꽂혀 있던 자리야.', 'left:40px;top:130px'); return; }
    const [tx, ty] = tickXY(4, 0.9);
    svg(b, `<polygon points="692,362 910,362 ${tx},${ty}" fill="#2b1d10" opacity="0.38"/>`
      + '<polygon points="680,362 912,362 912,236" fill="#c9a443" stroke="#5a431a" stroke-width="5" stroke-linejoin="round"/>'
      + '<polygon points="700,356 900,356 900,262" fill="none" stroke="#f3dc8a" stroke-width="3" opacity="0.8"/>'
      + '<rect x="676" y="358" width="240" height="12" rx="4" fill="#8a6a2a"/>');
    if (f.time4) { cap(b, '그림자는 4시를 가리켜. 정원은 4시에 멈췄어.', 'left:40px;top:130px'); return; }
    cap(b, '정원이 멈춘 시각은 몇 시일까? 그 눈금을 눌러 봐.', 'left:40px;top:130px');
    for (let h = 1; h <= 12; h++) {
      const [x, y] = tickXY(h);
      hot(b, `${h}시 눈금`, `left:${x - 42}px;top:${y - 42}px;width:84px;height:84px`, () => {
        const t = left(f.jamDial);
        if (t > 0) { say(api, `느루가 아직 고개를 갸웃거려. ${t}초만 기다려.`); return; }
        if (h === 4) {
          f.time4 = true; api.sfx('shine'); game.save(); api.lock(5600);
          api.say('그림자 끝이 4시 눈금에 닿아 있어. 시각은 바늘 끝이 아니라 그림자가 알려 주는 거야!', 5600);
          api.after(5600, () => api.say('느루: “4시! 해가 4시에 멈췄군요. 일지를 보면 4시에 할 일이 적혀 있어요. 물뿌리개는 제가 들고 따라갈게요.”', 6400, { who: 'neuru' }));
          dialWidget(container, api, game);
          return;
        }
        f.jamDial = Date.now() + JAM_DIAL; api.sfx('nope'); game.save();
        if (h === 9) say(api, '바늘 뾰족한 끝은 9시 쪽을 가리켜. 그런데 느루가 고개를 저어. “해시계는 바늘 끝으로 읽는 게 아니에요.”', 6000);
        else if (h === 10 || h === 11) say(api, '그쪽은 해가 떠 있는 쪽이야. 해를 향해 그림자가 생길 수는 없어. 느루가 고개를 갸웃거려.', 6000);
        else say(api, `${h}시? 그림자는 거기 없어. 느루가 고개를 갸웃거려.`, 5000);
      });
    }
  }

  /* ── 연통관 분수 (zoom/fountain: 가는 관 513~573, 가운데 관 696~823, 굵은 관 927~1107, 관 바닥 y≈612) ── */
  const TUBES = [{ x: 520, w: 46, top: 240 }, { x: 704, w: 111, top: 227 }, { x: 935, w: 164, top: 193 }];
  const FLOOR = 612, STEP = 44, MARK = 5;
  const levelY = (n) => FLOOR - STEP * n;
  function fountainWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ng-fount');
    const n = f.bobGot ? MARK : (f.pours || 0);
    const y = levelY(n);
    let g = '';
    TUBES.forEach((t) => { if (n > 0) g += `<rect x="${t.x}" y="${y}" width="${t.w}" height="${FLOOR - y}" fill="#7fc4e8" opacity="0.45"/><line x1="${t.x}" y1="${y}" x2="${t.x + t.w}" y2="${y}" stroke="#e8f8ff" stroke-width="3" opacity="0.9"/>`; });
    // 가는 관: 놋쇠 뚜껑, 꽃 표시, 나무 뜨개
    const mk = levelY(MARK);
    g += `<rect x="506" y="222" width="74" height="24" rx="6" fill="#c9a443" stroke="#5a431a" stroke-width="4"/><circle cx="543" cy="222" r="7" fill="#8a6a2a"/>`;
    g += `<line x1="516" y1="${mk}" x2="570" y2="${mk}" stroke="#8a2a3a" stroke-width="3" stroke-dasharray="6 5"/>`;
    g += `<g transform="translate(478 ${mk})" fill="#d4566a" stroke="#6a1f2a" stroke-width="2">${[0, 72, 144, 216, 288].map((d) => { const r = (d - 90) * Math.PI / 180; return `<circle cx="${Math.cos(r) * 10}" cy="${Math.sin(r) * 10}" r="8"/>`; }).join('')}<circle r="6" fill="#f2c94c"/></g>`;
    const fy = (n > 0 ? y : FLOOR) - 24;
    g += `<rect x="524" y="${fy}" width="38" height="24" rx="5" fill="#a9733f" stroke="#4a2c14" stroke-width="3"/><line x1="530" y1="${fy + 12}" x2="556" y2="${fy + 12}" stroke="#4a2c14" stroke-width="2"/>`;
    svg(b, g);
    if (f.bobGot) { cap(b, '꽃 표시까지 물이 찼어. 받침돌 서랍이 열려 있어.', 'left:560px;top:110px'); return; }
    cap(b, '가는 관 꽃 표시까지 물이 차야 한대.', 'left:580px;top:110px');
    hot(b, '가는 관', 'left:500px;top:220px;width:86px;height:400px', () => say(api, '가는 관은 놋쇠 뚜껑이 꽉 덮여서 물을 부을 수 없어. 안에 작은 나무 뜨개가 들어 있어.', 4600));
    const pour = (i) => {
      if (!f.time4) { say(api, '느루: “아직 물 줄 시각인지 몰라요. 해가 몇 시에 멈췄는지부터 알아야 해요.”', 0, { who: 'neuru' }); return; }
      f.pours = (f.pours || 0) + 1; api.sfx('water'); game.save();
      const k = f.pours;
      if (k >= MARK) {
        f.bobGot = true; f.pours = MARK; api.give('bob'); api.sfx('unlock'); game.save(); api.lock(5600);
        api.say(`${i === 1 ? '가운데' : '굵은'} 관에 부었는데 가는 관 물도 똑같이 올라와! 나무 뜨개가 꽃 표시에 닿자 '딸깍', 받침돌 서랍이 열렸어.`, 5600);
        api.after(5600, () => api.say('서랍 안에 동그란 놋쇠 추가 있었어. 시계탑 진자 추야!', 4200));
      } else if (k === 1) say(api, `${i === 1 ? '가운데' : '굵은'} 관에 물을 부었어. 어? 이어진 세 관의 물이 똑같은 높이로 올라와.`, 4600);
      else say(api, '쪼르르… 세 관의 물 높이가 나란히 또 올라왔어.', 2600);
      fountainWidget(container, api, game);
    };
    hot(b, '가운데 관', 'left:690px;top:220px;width:140px;height:400px', () => pour(1));
    hot(b, '굵은 관', 'left:920px;top:185px;width:195px;height:435px', () => pour(2));
  }

  /* ── 모래시계 (zoom/hourglass: 왼쪽 틀 가운데 x 480, 오른쪽 틀 x 1120, 유리 y 272~525, 가운데 화분 자리 680~920 × 553~627) ── */
  const MIN = 2000; // 1분 = 2초
  const GOAL = 9, TOL = 0.75;
  const HG = { run: null };
  function hgReset() { HG.t = 0; HG.A = { top: 0, cap: 7 }; HG.B = { top: 0, cap: 4 }; HG.water = null; }
  hgReset();
  function hgDraw(b) {
    const glass = (cx, g, half) => {
      const top = 272, mid = 398, bot = 525, w = half;
      const frac = g.top / g.cap, bfrac = 1 - frac;
      const flowing = g.top > 0;
      const th = (mid - top - 10) * frac, bh = (bot - mid - 10) * bfrac;
      const path = `M${cx - w} ${top} Q${cx - w} ${mid - 40} ${cx - 6} ${mid} Q${cx - w} ${mid + 40} ${cx - w} ${bot} L${cx + w} ${bot} Q${cx + w} ${mid + 40} ${cx + 6} ${mid} Q${cx + w} ${mid - 40} ${cx + w} ${top} Z`;
      const id = 'hgc' + cx;
      return `<clipPath id="${id}"><path d="${path}"/></clipPath>`
        + `<path d="${path}" fill="#dff3ff" opacity="0.28" stroke="#fff" stroke-width="3"/>`
        + `<g clip-path="url(#${id})"><rect x="${cx - w}" y="${mid - 6 - th}" width="${2 * w}" height="${th}" fill="#e0b25c"/><rect x="${cx - w}" y="${bot - bh}" width="${2 * w}" height="${bh}" fill="#e0b25c"/>`
        + (flowing ? `<rect x="${cx - 2}" y="${mid - 4}" width="4" height="${bot - mid - bh + 4}" fill="#d9a548"/>` : '') + '</g>'
        + `<path d="${path}" fill="none" stroke="#6b4a2a" stroke-width="3" opacity="0.6"/>`;
    };
    const d = b.querySelector('.ng-hgsvg');
    if (d) d.querySelector('svg').innerHTML = glass(480, HG.A, 62) + glass(1120, HG.B, 46);
    const w = b.querySelector('.ng-can');
    if (w) w.style.display = HG.water != null ? 'block' : 'none';
  }
  function hgStop() { if (HG.run) { clearInterval(HG.run); HG.run = null; } }
  function hgStart() {
    if (HG.run) return;
    let last = Date.now();
    HG.run = setInterval(() => {
      const b = document.querySelector('.ng-hg');
      if (!b) { hgStop(); hgReset(); return; }
      const now = Date.now(), dm = (now - last) / MIN; last = now;
      HG.t += dm;
      [HG.A, HG.B].forEach((g) => { if (g.top > 0) { g.top = Math.max(0, g.top - dm); if (g.top === 0 && window.Sfx) window.Sfx.play && window.Sfx.play('tap'); } });
      hgDraw(b);
      if (HG.water != null && HG.t - HG.water > GOAL + 2.2 && HG.fail) HG.fail('long');
    }, 50);
  }
  function hgWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ng-hg');
    const wilt = left(f.wiltUntil) > 0;
    const pot = f.bloomed ? 'props/bloom.webp' : wilt ? 'props/wilted.webp' : 'props/bud.webp';
    img(b, game.src(pot), f.bloomed ? 'position:absolute;left:705px;top:420px;width:190px;height:188px;pointer-events:none' : wilt ? 'position:absolute;left:720px;top:430px;width:165px;height:181px;pointer-events:none' : 'position:absolute;left:735px;top:425px;width:130px;height:171px;pointer-events:none');
    const sv = svg(b, '', ''); sv.classList.add('ng-hgsvg');
    cap(b, '7분', 'left:448px;top:612px');
    cap(b, '4분', 'left:1088px;top:612px');
    const can = document.createElement('div'); can.className = 'ng-can'; can.innerHTML = '<span></span><span></span><span></span>'; b.appendChild(can);
    hgDraw(b);
    if (f.bloomed) { hgStop(); cap(b, '봉오리가 활짝 피었어!', 'left:660px;top:110px'); return; }
    if (wilt) { hgStop(); cap(b, `새 봉오리가 올라오는 중… ${left(f.wiltUntil)}초`, 'left:600px;top:110px'); game.after(1000, () => {}); return; }
    HG.fail = (why) => {
      const dur = HG.t - HG.water;
      HG.water = null; hgStop(); hgReset();
      f.wiltUntil = Date.now() + 15000; api.sfx('nope'); game.save();
      const m = why === 'long' || dur > GOAL ? '너무 오래 줬나 봐. 봉오리가 물에 퉁퉁 불어서 고개를 푹 숙였어…' : '물이 모자랐나 봐. 봉오리가 열리다 말고 시들었어…';
      api.say(m + ' 15초면 새 봉오리가 올라온대.', 5600);
      hgWidget(container, api, game);
    };
    const flip = (g, name) => {
      g.top = g.cap - g.top; api.sfx('tap'); hgStart(); hgDraw(b);
      if (!f.hgSeen) { f.hgSeen = true; say(api, `${name} 모래시계를 뒤집었어. 모래가 사르르 흘러내려.`, 3000); }
    };
    hot(b, '7분 모래시계', 'left:390px;top:250px;width:180px;height:300px', () => flip(HG.A, '7분'));
    hot(b, '4분 모래시계', 'left:1040px;top:250px;width:160px;height:300px', () => flip(HG.B, '4분'));
    const wb = btn(b, HG.water == null ? '물 주기 시작' : '물 그만 주기', 'left:690px;top:250px;width:220px', () => {
      if (HG.water == null) {
        HG.water = HG.t; hgStart(); api.sfx('water'); wb.textContent = '물 그만 주기'; wb.setAttribute('aria-label', '물 그만 주기'); hgDraw(b);
        return;
      }
      const dur = HG.t - HG.water;
      if (Math.abs(dur - GOAL) <= TOL) {
        HG.water = null; hgStop(); hgReset();
        f.bloomed = true; api.give('cord'); api.sfx('grow'); game.save(); api.lock(5600);
        api.say('딱 9분! 봉오리가 스르르 열리더니 활짝 피었어. 꽃 속에 노끈이 돌돌 말려 있어!', 5600);
        api.after(5600, () => api.say('질기고 반들반들한 진자 줄이야. 이제 길이만 알면 돼.', 4000));
        hgWidget(container, api, game);
        return;
      }
      HG.fail(dur > GOAL ? 'long' : 'short');
    });
    if (!f.hgTold) { f.hgTold = true; say(api, '봉오리엔 꼭 9분 동안 물을 줘야 한대. 모래시계는 7분짜리와 4분짜리뿐이야.', 5200); }
  }

  /* ── 그네 실험 (zoom/swing: 고리 (607,345), (940,345)) ── */
  const UNIT = 30;
  const period = (L) => 1.3 * Math.sqrt(L);
  function swingWidget(container, api, game) {
    const f = api.flags;
    const b = box(container, 'ng-swing');
    const L = f.swingL || 1;
    const one = (x, len, label) => {
      const s = document.createElement('div'); s.className = 'ng-sw';
      const h = len * UNIT;
      s.style.cssText = `left:${x - 60}px;top:345px;width:120px;height:${h + 30}px;animation-duration:${period(len) / 2}s`;
      s.innerHTML = `<svg width="120" height="${h + 30}" viewBox="0 0 120 ${h + 30}"><path d="M60 0 L14 ${h} M60 0 L106 ${h}" stroke="#8a6a3a" stroke-width="5" fill="none"/><path d="M60 0 L14 ${h} M60 0 L106 ${h}" stroke="#d8b878" stroke-width="2" fill="none" stroke-dasharray="4 5"/><rect x="4" y="${h - 4}" width="112" height="20" rx="5" fill="#b07a3e" stroke="#4a2c14" stroke-width="3"/></svg>`;
      b.appendChild(s);
      cap(b, label, `left:${x + 70}px;top:${345 + h - 4}px`);
    };
    one(607, 1, '1칸');
    one(940, L, `${L}칸`);
    if (f.pendulum) { cap(b, '진자 줄은 4칸. 작은 그네가 두 번 흔들릴 때 한 번!', 'left:420px;top:120px'); return; }
    cap(b, '오른쪽 그네 줄 길이', 'left:1130px;top:560px');
    const setL = (v) => { f.swingL = Math.max(1, Math.min(16, v)); api.sfx('tap'); game.save(); swingWidget(container, api, game); };
    btn(b, '−', 'left:1150px;top:616px;width:70px', () => setL(L - 1), '줄 줄이기');
    btn(b, '+', 'left:1300px;top:616px;width:70px', () => setL(L + 1), '줄 늘이기');
    if (api.has('bob') && api.has('cord')) {
      btn(b, `진자 줄을 ${L}칸으로 묶기`, 'left:120px;top:600px;width:330px', () => {
        const t = left(f.jamSwing);
        if (t > 0) { say(api, `매듭이 꽉 엉켰어. 푸는 중… ${t}초`); return; }
        if (L === 4) {
          f.pendulum = true; api.take('bob'); api.take('cord'); api.give('pendulum'); api.sfx('grow'); game.save(); api.lock(6000);
          api.say('줄 4칸에 놋쇠 추를 꽉 묶었어. 살짝 흔들자… 똑…딱… 작은 그네가 두 번 흔들릴 때 진자는 딱 한 번!', 6000);
          api.after(6000, () => { api.flash('#ffd9a0', 1400); api.say('그 순간 멈춰 있던 해가 스르르 기울기 시작했어. 정원에 노을이 번져!', 5200); });
          swingWidget(container, api, game);
          return;
        }
        f.jamSwing = Date.now() + 15000; api.sfx('nope'); game.save();
        say(api, L === 2 ? '2칸이면 딱 두 배로 느릴 줄 알았는데… 흔들어 보니 1칸 그네가 두 번 흔들기 전에 벌써 돌아와. 매듭이 엉켜서 15초 동안 풀어야 해.' : `${L}칸으로 묶어 흔들어 보니 1칸 그네와 "두 번에 한 번"이 안 맞아. 매듭이 엉켜서 15초 동안 풀어야 해.`, 6400);
      });
    }
  }

  /* ── 정원 일지 (zoom/journal: 왼쪽 쪽 420~800, 오른쪽 쪽 813~1207, y 173~627) ── */
  function journalWidget(container, api, game) {
    const b = box(container, 'ng-journal');
    const L = document.createElement('div'); L.className = 'ng-page'; L.style.cssText = 'left:450px;top:200px;width:330px';
    L.innerHTML = '<b>느루의 정원 일지</b><small>해시계 그림자가 가리키는 시각에 할 일</small>'
      + '<p>2시 — 잡초 뽑기</p><p>4시 — 분수에 물 주기<br><i>뚜껑 덮인 가는 관의 꽃 표시까지</i></p><p>6시 — 새 모이 주기</p><p>9시 — 그네 줄 손보기</p><p>11시 — 낮잠</p>';
    b.appendChild(L);
    const R = document.createElement('div'); R.className = 'ng-page'; R.style.cssText = 'left:868px;top:200px;width:320px';
    R.innerHTML = '<b>봉오리 돌보기</b><p>봉오리는 꼭 <u>9분</u> 동안 물을 줘야 피어요. 짧아도 길어도 안 돼요.</p><p>큰 모래시계 7분, 작은 모래시계 4분.</p>'
      + '<b>시계탑 진자</b><p>째깍이가 그러는데, 진자는 작은 그네(줄 1칸)가 <u>두 번</u> 흔들릴 때 <u>한 번</u> 흔들려야 한대요.</p><p>줄 길이는 그네로 재 보세요.</p>';
    b.appendChild(R);
  }

  function neuruTalk(api) {
    const f = api.flags;
    if (!f.talked) {
      f.talked = true; api.lock(6400);
      api.say('느루: “어서 와요… 아주 천천히 말해서 미안해요. 해가 저 자리에 멈춰 버렸어요. 시계탑 진자가 없어서 시간이 흐르질 않아요.”', 6400, { who: 'neuru' });
      api.after(6400, () => api.say('느루: “해시계 바늘도 동쪽 연못에 퐁당 빠뜨렸어요. 연못이 깊어서 손이 안 닿아요.”', 5600, { who: 'neuru', note: '느루의 부탁' }));
      return;
    }
    if (f.pendulum) { say(api, '느루: “시간이 다시 흘러요! 넝쿨 문이 열렸어요.”'); return; }
    if (!f.drained) { say(api, '느루: “연못 물을 퍼내기엔 너무 많아요. 호스로 물을 옮길 수 있으면 좋을 텐데요.”'); return; }
    if (!f.pointerIn) { say(api, '느루: “바늘을 찾으면 해시계 가운데 홈에 꽂아 주세요.”'); return; }
    if (!f.time4) { say(api, '느루: “해시계는 바늘 끝으로 읽는 게 아니에요. 해가 비추면 생기는 것으로 읽지요.”'); return; }
    if (!f.bobGot) { say(api, '느루: “4시에는 분수에 물을 줘요. 정원 일지에 적혀 있지요.”'); return; }
    if (!f.bloomed) { say(api, '느루: “온실 봉오리는 꼭 9분이에요. 7분하고 4분 모래시계로 잴 수 있을까요?”'); return; }
    say(api, '느루: “진자 줄 길이는 그네로 재 보세요. 줄이 길면 천천히 흔들려요. 그런데 얼마나 길어야 두 배로 느려질까요?”');
  }

  Engine.registerRoom({
    id: 'sungarden',
    chapter: '18장',
    title: '해시계 정원',
    assets: 'assets/rooms/sungarden/',
    sky: ['assets/rooms/sungarden/bg/north.webp', 'assets/rooms/sungarden/bg/north-evening.webp'],
    order: ['north', 'east', 'south', 'west'],
    start: 'north',
    hintWait: 45,
    isLit: () => true,
    ambient: () => 'garden',
    guide: { name: '거북 느루', img: 'assets/rooms/sungarden/props/neuru_worry.webp' },
    intro: '추가 데려다준 곳은 담장 둘린 정원이야. 해가 하늘에 딱 멈춰 있어. 바람도, 새소리도 없어.',

    repair(s, fix) {
      const f = s.flags, has = (i) => s.inv.includes(i);
      if (f.bobGot && !f.pendulum && !has('bob')) fix.give('bob');
      if (f.bloomed && !f.pendulum && !has('cord')) fix.give('cord');
      if (f.pendulum && !has('pendulum')) fix.give('pendulum');
    },

    items: {
      pointer: { name: '해시계 바늘', img: 'items/pointer.webp', desc: '세모난 놋쇠 바늘. 해시계 가운데 홈에 꽂는 거야.' },
      bob: { name: '진자 추', img: 'items/bob.webp', desc: '동그랗고 묵직한 놋쇠 추. 고리가 달렸어.' },
      cord: { name: '진자 줄', img: 'items/cord.webp', desc: '꽃 속에 말려 있던 질긴 줄. 길이는 마음대로 묶을 수 있어.' },
      pendulum: { name: '시계탑 진자', img: 'items/pendulum.webp', desc: '줄 4칸에 놋쇠 추를 단 진자. 똑…딱… 시간이 흐른다.' },
    },
    combos: [
      { a: 'bob', b: 'cord', say: '아무 길이로나 묶으면 안 돼. 줄 길이를 재 보고 묶어야 해. 서쪽 그네에서 재 볼 수 있을 거야.' },
    ],

    views: {
      /* ───── 북쪽: 해시계, 넝쿨 문, 느루 ───── */
      north: {
        name: '해시계',
        bg: (s) => (F(s).pendulum ? 'bg/north-evening.webp' : 'bg/north.webp'),
        objects: [
          { id: 'pointerIn', img: 'props/pointer.webp', x: 724, y: 392, w: 156, h: 144, show: (s) => !!F(s).pointerIn && !F(s).pendulum },
          {
            id: 'gate', x: 0, y: 0, w: 0, h: 0, img: '', hit: [600, 100, 430, 300], label: '넝쿨 문',
            click: (api) => {
              if (!api.flags.pendulum) { api.sfx('locked'); say(api, '넝쿨이 문을 칭칭 감았어. 꿈쩍도 안 해.'); return; }
              api.sfx('door'); api.win();
            },
          },
          {
            id: 'dial', x: 0, y: 0, w: 0, h: 0, img: '', hit: [560, 440, 453, 250], label: '해시계',
            click: (api) => api.zoom('sundial'),
            use: { pointer: (api) => { api.set('pointerIn'); api.take('pointer'); api.sfx('clink'); api.zoom('sundial'); say(api, '바늘을 가운데 홈에 꽂았어. 딸깍! 해시계 위에 그림자가 생겼어.', 4200); } },
          },
          { id: 'hydrangea', x: 0, y: 0, w: 0, h: 0, img: '', hit: [140, 260, 260, 260], label: '수국 화분', look: '파란 수국. 꽃잎 하나 흔들리지 않아.' },
          { id: 'lemon', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1180, 220, 230, 300], label: '레몬 나무', look: (s) => (F(s).pendulum ? '레몬 잎이 바람에 살랑여.' : '레몬이 노랗게 익었는데 꼭지에서 떨어질 줄을 몰라.') },
          { id: 'neuruW', img: 'props/neuru_worry.webp', x: 1030, y: 460, w: 270, h: 323, show: (s) => !F(s).time4, hit: [1050, 470, 240, 300], label: '거북 느루', click: neuruTalk, wrong: '느루: “그건 여기 말고 다른 데 써 봐요.”' },
          { id: 'neuruO', img: 'props/neuru_wow.webp', x: 1060, y: 460, w: 222, h: 323, show: (s) => !!F(s).time4 && !F(s).pendulum, hit: [1060, 470, 222, 300], label: '거북 느루', click: neuruTalk, wrong: '느루: “그건 여기 말고 다른 데 써 봐요.”' },
          { id: 'neuruH', img: 'props/neuru_happy.webp', x: 1040, y: 460, w: 263, h: 323, show: (s) => !!F(s).pendulum, hit: [1050, 470, 240, 300], label: '거북 느루', click: neuruTalk },
        ],
      },

      /* ───── 동쪽: 연못, 호스, 물통 ───── */
      east: {
        name: '연못',
        bg: (s) => (F(s).drained ? 'bg/east-drained.webp' : 'bg/east.webp'),
        objects: [
          { id: 'mudPatch', img: 'props/mud_patch.webp', x: 360, y: 515, w: 235, h: 120, show: (s) => !!F(s).pointerGot },
          {
            id: 'pond', x: 0, y: 0, w: 0, h: 0, img: '', hit: [140, 420, 700, 320], label: '연못',
            click: (api) => {
              if (api.flags.drained) { say(api, api.flags.pointerGot ? '물 빠진 연못 바닥. 진흙뿐이야.' : '물이 빠진 바닥에 뭔가 반짝여.'); return; }
              if (!api.flags.talked) { say(api, '연꽃이 핀 둥근 연못. 바닥이 깊어서 안 보여.'); return; }
              api.zoom('pond');
            },
          },
          {
            id: 'pointer', x: 0, y: 0, w: 0, h: 0, img: '', hit: [380, 530, 190, 85], label: '진흙 속 바늘', show: (s) => !!F(s).drained && !F(s).pointerGot,
            click: (api, node) => { api.set('pointerGot'); api.give('pointer', node); api.sfx('pick'); say(api, '진흙 속에서 세모난 놋쇠 바늘을 건졌어. 해시계 바늘이야!', 4000); },
          },
          { id: 'hose', x: 0, y: 0, w: 0, h: 0, img: '', hit: [830, 630, 250, 165], label: '고무 호스', show: (s) => !F(s).drained, click: (api) => (api.flags.talked ? api.zoom('pond') : say(api, '둘둘 감긴 고무 호스.')) },
          { id: 'trough', x: 0, y: 0, w: 0, h: 0, img: '', hit: [990, 480, 460, 220], label: '돌 물통', look: (s) => (F(s).drained ? '물통에 연못 물이 찰랑찰랑.' : '풀밭에 놓인 빈 돌 물통. 연못보다 훨씬 낮아.') },
          { id: 'roses', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1320, 620, 150, 240], label: '장미', look: '장미 꽃잎에 맺힌 물방울이 떨어지다 말고 멈춰 있어.' },
        ],
      },

      /* ───── 남쪽: 온실 선반, 모래시계, 꽃봉오리, 정원 일지 ───── */
      south: {
        name: '온실 선반',
        bg: 'bg/south.webp',
        objects: [
          { id: 'bloomPot', img: 'props/bloom.webp', x: 742, y: 262, w: 190, h: 188, show: (s) => !!F(s).bloomed },
          { id: 'hourglass', x: 0, y: 0, w: 0, h: 0, img: '', hit: [510, 250, 380, 200], label: '모래시계와 꽃봉오리', click: (api) => api.zoom('hourglass') },
          { id: 'journal', x: 0, y: 0, w: 0, h: 0, img: '', hit: [660, 495, 300, 100], label: '정원 일지', click: (api) => api.zoom('journal') },
          { id: 'can', x: 0, y: 0, w: 0, h: 0, img: '', hit: [920, 270, 210, 180], label: '물뿌리개', look: '물이 가득 든 물뿌리개. 느루가 쓰는 거야.' },
          { id: 'basket', x: 0, y: 0, w: 0, h: 0, img: '', hit: [510, 495, 140, 100], label: '실 바구니', look: '털실과 가위. 털실은 너무 보들보들 늘어나서 진자 줄로는 못 써.' },
          { id: 'pots', x: 0, y: 0, w: 0, h: 0, img: '', hit: [975, 495, 120, 100], label: '빈 화분', look: '빈 토분 몇 개.' },
        ],
      },

      /* ───── 서쪽: 연통관 분수, 그네 ───── */
      west: {
        name: '분수와 그네',
        bg: 'bg/west.webp',
        objects: [
          { id: 'fountain', x: 0, y: 0, w: 0, h: 0, img: '', hit: [250, 260, 540, 520], label: '유리관 분수', click: (api) => api.zoom('fountain') },
          { id: 'swing', x: 0, y: 0, w: 0, h: 0, img: '', hit: [1130, 180, 190, 370], label: '그네', click: (api) => api.zoom('swing') },
          { id: 'tree', x: 0, y: 0, w: 0, h: 0, img: '', hit: [800, 120, 300, 520], label: '큰 나무', look: '아주 오래된 나무. 그네가 매달린 가지가 튼튼해.' },
        ],
      },
    },

    zooms: {
      pond: { bg: 'zoom/pond.webp', note: ['연못과 물통', '연못 물을 호스로 옮겨야 한다. 물통은 풀밭 위, 연못 물보다 낮다.'], widget: pondWidget },
      sundial: {
        bg: 'zoom/sundial.webp', widget: dialWidget,
        objects: [{ id: 'slot', x: 0, y: 0, w: 0, h: 0, img: '', hit: [660, 320, 280, 80], label: '바늘 홈', show: (s) => !F(s).pointerIn, click: (api) => say(api, '바늘을 꽂는 홈이야. 바늘은 연못에 빠졌다고 했지.'), use: { pointer: (api) => { api.set('pointerIn'); api.take('pointer'); api.sfx('clink'); say(api, '바늘을 가운데 홈에 꽂았어. 딸깍! 해시계 위에 그림자가 생겼어.', 4200); } } }],
      },
      journal: { bg: 'zoom/journal.webp', note: ['느루의 정원 일지', '4시: 분수에 물 주기(가는 관의 꽃 표시까지). 봉오리는 꼭 9분. 모래시계 7분·4분. 진자 = 1칸 그네가 두 번 흔들릴 때 한 번.'], widget: journalWidget },
      fountain: { bg: 'zoom/fountain.webp', note: ['유리관 분수', '세 관은 바닥에서 이어져 있다. 가는 관은 뚜껑이 덮였다.'], widget: fountainWidget },
      hourglass: { bg: 'zoom/hourglass.webp', widget: hgWidget },
      swing: { bg: 'zoom/swing.webp', note: ['그네 실험', '왼쪽 그네 줄은 1칸. 오른쪽 그네 줄은 1~16칸으로 바꿀 수 있다.'], widget: swingWidget },
    },

    hints(s) {
      const f = s.flags, h = (i) => s.inv.includes(i);
      if (f.pendulum) return { key: 'go', steps: ['시간이 다시 흘러요!', '북쪽 넝쿨 문이 열렸어요.', '북쪽 넝쿨 문을 누르세요.'] };
      if (!f.talked) return { key: 'talk', steps: ['정원에 누가 있어요.', '북쪽 해시계 옆의 거북이에요.', '북쪽 거북 느루를 누르세요.'] };
      if (!f.drained) return { key: 'siphon', steps: ['연못 물을 호스로 옮겨야 해요. 호스는 속이 물로 가득 차 있어야 물이 넘어가요.', '호스를 연못에 담가 채우고, 끝을 엄지로 막은 채 꺼내요. 끝을 연못 물보다 높은 곳에 두면 물이 되돌아가요.', '연못 물 → 호스 끝 누르기(막기) → 풀밭 위의 낮은 물통 안을 누르세요.'] };
      if (!f.pointerGot) return { key: 'pointer', steps: ['연못 물이 빠졌어요.', '바닥 진흙 속에 뭔가 반짝여요.', '동쪽 연못 바닥의 바늘을 누르세요.'] };
      if (!f.pointerIn) return { key: 'dial', steps: ['해시계 바늘을 찾았어요.', '북쪽 해시계 가운데 홈에 꽂아요.', '바늘을 고른 채 북쪽 해시계를 누르세요.'] };
      if (!f.time4) return { key: 'time', steps: ['해시계는 바늘 끝이 아니라 그림자로 시각을 읽어요.', '해는 왼쪽 위에 있어요. 그림자는 해 반대쪽, 오른쪽 아래로 생겨요. 맨 위 해 그림 눈금이 12시예요.', '그림자 끝이 닿은 4시 눈금을 누르세요.'] };
      if (!f.bobGot) return { key: 'fount', steps: ['정원 일지에 4시에 할 일이 적혀 있어요. 남쪽 선반의 일지를 보세요.', '분수의 가는 관은 뚜껑이 덮였지만, 세 관은 바닥에서 이어져 있어요. 이어진 관은 물 높이가 늘 같아요.', '서쪽 분수의 가운데 관이나 굵은 관에 물을 부어 꽃 표시까지 채우세요.'] };
      if (!f.bloomed) return { key: 'hg', steps: ['봉오리는 꼭 9분 물을 줘야 피어요. 7분과 4분 모래시계뿐이에요. 7+4=11은 너무 길어요.', '둘을 함께 뒤집고 물을 주기 시작해요. 4분에 작은 것을 다시 뒤집고, 7분에 큰 것이 끝나면 큰 것을 바로 뒤집어요.', '8분에 작은 것이 끝나면 큰 것을 또 뒤집어요. 방금 흘러내린 1분어치 모래가 다 떨어질 때(9분) 물을 그만 주세요.'] };
      if (!h('pendulum')) return { key: 'swing', steps: ['진자 줄 길이를 정해야 해요. 일지: 1칸 그네가 두 번 흔들릴 때 한 번.', '서쪽 그네에서 오른쪽 줄 길이를 바꿔 왼쪽 1칸 그네와 같이 흔들어 보세요. 2칸은 두 배로 느리지 않아요.', '줄이 4배(4칸)여야 2배로 느려요. 오른쪽을 4칸으로 맞추고 "진자 줄을 4칸으로 묶기"를 누르세요.'] };
      return { key: 'go', steps: ['진자를 만들었어요.', '시간이 흐르기 시작했어요.', '북쪽 넝쿨 문을 누르세요.'] };
    },

    ending: {
      title: '다시 흐르는 시간',
      text: ['진자가 똑…딱… 흔들리자 멈춰 있던 해가 스르르 기울었어요. 바람이 불고, 레몬 잎이 살랑이고, 연꽃이 고개를 끄덕였지요.', '느루는 아주 천천히, 그래도 아주 기쁘게 웃었어요. 넝쿨이 풀린 문 너머로 노을 진 오솔길이 보였어요.', '“시간이 다시 흘러요. 다음 쪽은… 색이 빠져나간 유리 공방이래요.”'],
      next: '4편 세 번째 부품, 진자를 되찾았어요!',
      image: 'assets/rooms/sungarden/bg/north-evening.webp',
    },
  });
})();
