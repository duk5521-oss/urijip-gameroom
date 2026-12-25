// 2장 지도 위의 용돛배: 뒤쪽(돛대, 돛)과 앞쪽(뱃전) 그림 사이에 태권 번개가 탄다. 하늘 길에서는 구름을 타고 떠간다.
import { MAP_W, MAP_H } from './map-path.js';
export const LIFT = 88, ABOARD = 0.8;            // LIFT: 지도에서 태권 번개 발이 정류장 점보다 위에 놓이는 높이(지도 px), ABOARD: 배에 탔을 때 크기
const U = 176 / 480, W = 640, H = 563, X = 240 - W / 2, Y = 445 - H * 0.9, MAST = X + W * 0.528, SEAT = [-150, -68];   // 그림 칸(480) 안의 배 크기와 자리
const NS = 'http://www.w3.org/2000/svg', rad = Math.PI / 180;
export const skyAt = y => { const k = Math.min(1, Math.max(0, (545 - y) / 75)); return k * k * (3 - 2 * k); };       // 0 바다, 1 하늘

export function mapBoat(box, hero, img) {
  const boat = `<image href="${img('w-boat')}" x="${X}" y="${Y}" width="${W}" height="${H}"`;
  hero.insertAdjacentHTML('beforebegin', `<svg class="world-wake" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="none" aria-hidden="true"></svg>
    <svg class="world-boat back" viewBox="0 0 480 480" aria-hidden="true">${boat}/><g class="mb-sail"><image href="${img('w-sail-big')}" x="0" y="0" width="282" height="350"/></g></svg>
    <svg class="world-boat front" viewBox="0 0 480 480" aria-hidden="true"><defs><clipPath id="mbHull"><path d="M${X - 5} ${Y + H * 0.62} Q${X + W / 2} ${Y + H * 0.765} ${X + W + 5} ${Y + H * 0.5} V${Y + H + 5} H${X - 5} z"/></clipPath></defs>${boat} clip-path="url(#mbHull)"/>
      <g class="mb-foam"><ellipse cx="240" cy="452" rx="262" ry="26" fill="#fff" opacity=".55"/><path d="M-20 450 q32 -30 65 0 t65 0 t65 0 t65 0 t65 0 t65 0 t65 0 t65 0 q-20 34 -260 34 t-260 -34z" fill="#3fb3c8"/><path d="M-20 450 q32 -30 65 0 t65 0 t65 0 t65 0 t65 0 t65 0 t65 0 t65 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>
      <g class="mb-cloud"><image href="${img('w-cloud2')}" x="-130" y="352" width="430" height="190"/><image href="${img('w-cloud1')}" x="150" y="372" width="400" height="172"/></g></svg>`);
  const q = s => box.querySelector(s), parts = [q('.world-boat.back'), q('.world-boat.front')], sailG = q('.mb-sail'), foam = q('.mb-foam'), cloud = q('.mb-cloud'), wake = q('.world-wake');
  let p = [0, 0], dir = 1, tilt = 0, rot = 0, dy = 0, up = 0, go = 0, last = null, raf = 0, manned = false;
  const rock = now => { const t = now / 1000; rot = tilt + Math.sin(t * 2.1) * (1.6 + go * 1.8); dy = Math.sin(t * 2.7) * (2.5 + go * 2.5); };
  function draw() {
    const sky = skyAt(p[1]), pull = 0.94 + 0.06 * Math.sin(performance.now() / 150);
    for (const s of parts) { s.style.left = `${p[0] / MAP_W * 100}%`; s.style.top = `${(p[1] + dy) / MAP_H * 100}%`; s.style.transform = `translate(-50%,-92%) rotate(${rot}deg) scaleX(${dir})`; }
    sailG.setAttribute('transform', `translate(${MAST - 22} ${Y + 14}) scale(${0.62 + 0.38 * up * pull} ${Math.max(0.16, up)})`);
    foam.style.opacity = 1 - sky; cloud.style.opacity = sky;
  }
  const loop = now => { raf = requestAnimationFrame(loop); go = Math.max(0, go - 0.02); rock(now); draw(); };
  raf = requestAnimationFrame(loop);
  const seat = () => { const x = SEAT[0] * U * dir, y = SEAT[1] * U, c = Math.cos(rot * rad), s = Math.sin(rot * rad); return [p[0] + x * c - y * s, p[1] + dy + x * s + y * c]; };
  function puff() {                                 // 뒤에 남는 물보라나 구름
    const sky = skyAt(p[1]) > 0.5, el = document.createElementNS(NS, 'ellipse'), a = { cx: p[0] - dir * (70 + Math.random() * 30), cy: p[1] + 4 + Math.random() * 12, rx: sky ? 24 : 30, ry: sky ? 14 : 7, fill: sky ? '#fff4d8' : '#ffffff', stroke: sky ? '#e8b64a' : '#9fe4ee', 'stroke-width': 2.5 };
    for (const k in a) el.setAttribute(k, a[k]); el.addEventListener('animationend', () => el.remove()); wake.append(el);
  }
  return {
    moor(at) { p = [...at]; dir = 1; tilt = 0; up = 0; draw(); },
    turn(d) { dir = d; draw(); },
    board(on) { manned = on; if (!on) tilt = 0; },
    sail(k) { up = 1 - (1 - k) ** 2; },
    move(at, vx, vy, k, now) {
      p = [...at]; go = Math.max(go, k); if (Math.abs(vx) > 1.5) dir = Math.sign(vx);
      const want = Math.max(-13, Math.min(13, Math.atan2(vy, Math.abs(vx) + 6) / rad * 0.3)) * dir; tilt += (want - tilt) * 0.08; rock(now); draw();
      if (last === null || Math.hypot(p[0] - last[0], p[1] - last[1]) > 26) { last = [...p]; puff(); }
    },
    seat, pose: () => ({ seat: seat(), rot, dir, manned }),
    destroy() { cancelAnimationFrame(raf); },
  };
}
