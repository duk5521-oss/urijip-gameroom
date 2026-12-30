// 3장 지도 위의 번개호: 뒤쪽(유리 안쪽)과 앞쪽(몸통) 그림 사이에 태권 번개가 타서 유리로 얼굴이 보인다. map-boat.js와 쓰는 법이 같다.
import { MAP_W, MAP_H } from './map-path.js';
const U = 176 / 480, W = 700, H = W * 496 / 900, X = 240 - W / 2, Y = 445 - H * 0.8, NS = 'http://www.w3.org/2000/svg', rad = Math.PI / 180, SEAT = [2, (Y + H * 0.045 + 424 * 0.6 - 445) * U];
const P = (x, y) => `${(X + W * x).toFixed(1)} ${(Y + H * y).toFixed(1)}`, dome = `M${P(0.318, 0.42)} C${P(0.33, 0.13)} ${P(0.42, 0.02)} ${P(0.505, 0.02)} C${P(0.6, 0.02)} ${P(0.68, 0.15)} ${P(0.69, 0.375)} Q${P(0.5, 0.47)} ${P(0.318, 0.42)}Z`;
export function mapShip(box, hero, img) {
  hero.insertAdjacentHTML('beforebegin', `<svg class="world-wake" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="none" aria-hidden="true"></svg>
    <svg class="world-boat back" viewBox="0 0 480 480" aria-hidden="true"><g class="ms-fire"><path d="M0 -44 C-70 -50 -130 -22 -190 0 C-130 22 -70 50 0 44Z" fill="#ff7a2a"/><path d="M0 -28 C-46 -32 -84 -14 -122 0 C-84 14 -46 32 0 28Z" fill="#ffd84a"/><path d="M0 -13 C-22 -14 -44 -6 -62 0 C-44 6 -22 14 0 13Z" fill="#fff"/></g><path d="${dome}" fill="#9fdcff"/></svg>
    <svg class="world-boat front" viewBox="0 0 480 480" aria-hidden="true"><defs><mask id="msHull" maskUnits="userSpaceOnUse" x="${X - 10}" y="${Y - 10}" width="${W + 20}" height="${H + 20}"><rect x="${X - 10}" y="${Y - 10}" width="${W + 20}" height="${H + 20}" fill="#fff"/><path d="${dome}" fill="#000"/></mask></defs>
      <image href="${img('k-ship')}" x="${X}" y="${Y}" width="${W}" height="${H}" mask="url(#msHull)"/><path d="${dome}" fill="#bfe8ff" opacity=".16"/><path d="M${P(0.36, 0.33)} Q${P(0.375, 0.13)} ${P(0.455, 0.075)}" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".75"/></svg>`);
  const q = s => box.querySelector(s), parts = [q('.world-boat.back'), q('.world-boat.front')], fire = q('.ms-fire'), wake = q('.world-wake');
  let p = [0, 0], dir = 1, tilt = 0, rot = 0, dy = 0, up = 0, go = 0, last = null, raf = 0;
  const rock = now => { const t = now / 1000; rot = tilt + Math.sin(t * 1.5) * 1.6; dy = Math.sin(t * 1.9) * 4; };
  function draw() {
    for (const s of parts) { s.style.left = `${p[0] / MAP_W * 100}%`; s.style.top = `${(p[1] + dy) / MAP_H * 100}%`; s.style.transform = `translate(-50%,-92%) rotate(${rot}deg) scaleX(${dir})`; }
    fire.setAttribute('transform', `translate(${X + W * 0.035} ${Y + H * 0.63}) scale(${(up * (0.55 + 0.6 * go) * (0.92 + 0.12 * Math.sin(performance.now() / 34))).toFixed(3)} ${(0.6 + 0.4 * up).toFixed(3)})`);
  }
  const loop = now => { raf = requestAnimationFrame(loop); go = Math.max(0, go - 0.02); rock(now); draw(); }; raf = requestAnimationFrame(loop);
  const seat = () => { const x = SEAT[0] * dir, y = SEAT[1], c = Math.cos(rot * rad), s = Math.sin(rot * rad); return [p[0] + x * c - y * s, p[1] + dy + x * s + y * c]; };
  function puff() { const el = document.createElementNS(NS, 'ellipse'), a = { cx: p[0] - dir * (130 + Math.random() * 20), cy: p[1] - 20 + (Math.random() - 0.5) * 22, rx: 17, ry: 15, fill: '#ffe9a0', stroke: '#ffb43a', 'stroke-width': 2.5 }; for (const k in a) el.setAttribute(k, a[k]); el.addEventListener('animationend', () => el.remove()); wake.append(el); }
  return {
    aboard: 0.6, moor(at) { p = [...at]; dir = 1; tilt = 0; up = 0; draw(); }, turn(d) { dir = d; draw(); }, board(on) { if (!on) tilt = 0; }, sail(k) { up = 1 - (1 - k) ** 2; },
    move(at, vx, vy, k, now) { p = [...at]; go = Math.max(go, k); if (Math.abs(vx) > 1.5) dir = Math.sign(vx); const want = Math.max(-26, Math.min(26, Math.atan2(vy, Math.abs(vx) + 4) / rad * 0.6)) * dir; tilt += (want - tilt) * 0.08; rock(now); draw(); if (last === null || Math.hypot(p[0] - last[0], p[1] - last[1]) > 24) { last = [...p]; puff(); } },
    seat, pose: () => ({ seat: seat(), rot, dir }), destroy() { cancelAnimationFrame(raf); },
  };
}
// 번개 모양 별자리: 별 다섯을 옅은 점선으로 잇고, 켜진 별끼리는 빛나는 선. lit는 방금 켜진 별
const STAR = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 0.46 : 1; return `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`; }).join(' L');
export function constellation(pts, on, lit = -1) {
  const seg = (a, b, i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`; return `<path d="${d}" stroke="#cfd8ff" stroke-width="5" stroke-dasharray="2 16" opacity=".75"/>${on[i] && on[i + 1] ? `<g class="${lit === i || lit === i + 1 ? 'cs-new' : ''}" style="--L:${L.toFixed(0)}"><path d="${d}" stroke="#ffb43a" stroke-width="20" opacity=".4"/><path d="${d}" stroke="#fff3b8" stroke-width="8"/></g>` : ''}`; };
  return `<svg class="world-stars" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="csg"><stop offset="0" stop-color="#fff3b8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc93a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient></defs><g fill="none" stroke-linecap="round">${pts.slice(1).map((b, i) => seg(pts[i], b, i)).join('')}</g>
    ${pts.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="${on[i] ? 'cs-on' : 'cs-off'}${lit === i ? ' cs-lit' : ''}">${on[i] ? `<circle r="140" fill="url(#csg)"/>` : ''}<path d="M${STAR}Z" transform="scale(88)" fill="${on[i] ? '#ffd84a' : 'rgba(120,130,200,.55)'}" stroke="${on[i] ? '#a34a08' : '#dfe6ff'}" stroke-width=".075" stroke-linejoin="round"/></g></g>`).join('')}</svg>`;
}
