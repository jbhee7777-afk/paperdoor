// 확대 화면에서 함께 쓰는 "그린 재질" 도우미. 줄·호스·놋쇠 막대처럼 길이가 바뀌는 물건도 배경 그림과 같은 결로 보이게 한다.
// 그림은 assets/common/ 에 있다. SVG 조각(글자열)을 돌려주므로 방 파일의 svg() 안에 그대로 넣으면 된다.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const url = (n) => `assets/common/${n}.webp`;
  const n1 = (v) => Math.round(v * 10) / 10;
  // 길을 따라 step 간격으로 [x, y, 방향x, 방향y]
  function walk(d, step) {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    const len = p.getTotalLength(), out = [], n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) {
      const s = (len * i) / n, a = p.getPointAtLength(Math.max(0, s - 1)), b = p.getPointAtLength(Math.min(len, s + 1)), c = p.getPointAtLength(s), l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      out.push([c.x, c.y, (b.x - a.x) / l, (b.y - a.y) / l]);
    }
    return out;
  }
  const side = (pts, k) => 'M' + pts.map(([x, y, u, v]) => `${n1(x + v * k)} ${n1(y - u * k)}`).join('L'); // 길 옆으로 k만큼 비킨 선
  const line = (d, c, w, o, more) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="butt"${o ? ` opacity="${o}"` : ''}${more || ''}/>`;
  const Paint = {
    url,
    img: (n, x, y, w, h, more) => `<image href="${url(n)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${more ? ' ' + more : ''}/>`,
    // 꼬인 밧줄
    rope(d, w) {
      const pts = walk(d, w * 0.62), t = w * 0.36, k = w * 0.46;
      const tw = pts.map(([x, y, u, v]) => `M${n1(x + v * k - u * t)} ${n1(y - u * k - v * t)}Q${n1(x + u * t * 0.2)} ${n1(y + v * t * 0.2)} ${n1(x - v * k + u * t)} ${n1(y + u * k + v * t)}`).join('');
      return line(d, '#2a1809', w + 3) + line(d, '#a97c42', w) + line(side(pts, w * 0.22), '#dcb274', w * 0.3, 0.8) + line(side(pts, -w * 0.32), '#6b451d', w * 0.3, 0.55) + line(tw, '#4a2d11', Math.max(1.1, w * 0.13), 0.85);
    },
    // 천을 짜 넣은 고무 호스
    hose(d, w) {
      const pts = walk(d, w * 0.42), k = w * 0.45, t = w * 0.3; let a = '', b = '';
      pts.forEach(([x, y, u, v]) => { a += `M${n1(x + v * k - u * t)} ${n1(y - u * k - v * t)}L${n1(x - v * k + u * t)} ${n1(y + u * k + v * t)}`; b += `M${n1(x + v * k + u * t)} ${n1(y - u * k + v * t)}L${n1(x - v * k - u * t)} ${n1(y + u * k - v * t)}`; });
      return line(d, '#14240f', w + 4) + line(d, '#3f7a33', w) + line(side(pts, -w * 0.3), '#1f4a1c', w * 0.36, 0.7) + line(side(pts, w * 0.16), '#6fae52', w * 0.34, 0.75) + line(a + b, '#1c3f18', 1.2, 0.55) + line(side(pts, w * 0.27), '#cfe9ae', w * 0.1, 0.7);
    },
    // 놋쇠 막대 (곧은 선)
    rod(x1, y1, x2, y2, w) {
      const d = `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`, pts = walk(d, 24);
      return line(d, '#2a1a08', w + 3.4) + line(d, '#a9762b', w) + line(side(pts, -w * 0.3), '#6d4614', w * 0.38, 0.8) + line(side(pts, w * 0.16), '#ecc670', w * 0.26) + line(side(pts, w * 0.2), '#fff2c0', w * 0.1, 0.8);
    },
  };
  window.Paint = Paint;
})();
