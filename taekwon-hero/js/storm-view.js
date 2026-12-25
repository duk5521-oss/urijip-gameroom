// 번개 구름섬 장치 그리기: 스위치 발판과 전기 길, 빛의 다리, 찌릿 문, 케이블카와 먹구름, 전기 승강기, 구름 징검돌, 찌릿이. 켜지고 꺼지는 것은 물리(runner.js)와 딱 맞음
import { CAR, carY, stormAt, groundHAt, plateTop } from './runner.js';
const mod = (a, n) => ((a % n) + n) % n;
const hash = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
export const BOARD = 0.42;                                       // 케이블카에 올라타는 시간(초)
const CB = { w: 0.46, line: 0.66 };                              // 케이블카 폭, 바닥에서 굵은 줄까지 높이(월드)

export function createStorm(g, img, c) {
  let t = 0;
  const ready = im => im && im.complete && im.naturalWidth;
  const seen = (v, x, m = 1) => { const sx = v.toX(x); return sx > -v.unit * m && sx < v.W + v.unit * m; };
  const pic = (name, x, y, w, h) => { const im = img[name]; if (ready(im)) g.drawImage(im, x, y, w, h ?? w * im.naturalHeight / im.naturalWidth); };
  const ratio = n => { const im = img[n]; return ready(im) ? im.naturalHeight / im.naturalWidth : 1; };
  const glow = (x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // 지그재그 번개 줄. 아주 빠르게 모양이 바뀜
  function arc(x0, y0, x1, y1, amp, u, seed = 0, w = 1) {
    const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / (u * 0.055))), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, k = Math.floor(t * 22);
    g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < n; i++) { const q = i / n, d = (hash(i * 7 + k * 13 + seed * 31) - 0.5) * 2 * amp * u; g.lineTo(x0 + (x1 - x0) * q + nx * d, y0 + (y1 - y0) * q + ny * d); } g.lineTo(x1, y1);
    g.lineJoin = 'round'; g.lineCap = 'round'; for (const [lw, col] of [[0.034, 'rgba(60,200,255,.45)'], [0.016, '#ffe04a'], [0.007, '#fff']]) { g.lineWidth = lw * u * w; g.strokeStyle = col; g.stroke(); }
  }
  // 전깃줄: 땅을 따라가는 구리줄. on이면 노란 빛 알갱이가 달림
  function wire(v, x0, x1, hAt, on, dir = 1) {
    const { toX, yOf, unit } = v; if (toX(x1) < 0 || toX(x0) > v.W) return;
    g.beginPath(); for (let x = x0; ; x += 0.05) { const q = Math.min(x, x1); g[x === x0 ? 'moveTo' : 'lineTo'](toX(q), yOf(hAt(q) + 0.014)); if (x >= x1) break; }
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0d1330'; g.lineWidth = unit * 0.024; g.stroke(); g.strokeStyle = on ? '#fff3a0' : '#a8693c'; g.lineWidth = unit * 0.012; g.stroke();
    if (on) for (let x = x0 + mod(t * 1.1 * dir, 0.16); x < x1; x += 0.16) { const sx = toX(x), sy = yOf(hAt(x) + 0.014); g.fillStyle = 'rgba(255,224,74,.45)'; g.beginPath(); g.arc(sx, sy, unit * 0.022, 0, 7); g.fill(); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(sx, sy, unit * 0.011, 0, 7); g.fill(); }
  }
  const lamp = (v, x, h, on, s = 0.17) => { const W = s * v.unit / ratio('n-lamp'); if (on) glow(v.toX(x), v.yOf(h + s * 0.62), v.unit * 0.16, '255,224,110', 0.75); pic(on ? 'n-lampon' : 'n-lamp', v.toX(x) - W / 2, v.yOf(h) - s * v.unit, W, s * v.unit); };
  const gh = x => groundHAt(c, x) ?? 0;

  // 스위치 발판과 거기 이어진 전기 길. 발판 앞까지는 늘 전기가 와 있고, 밟아야 그 너머로 이어짐
  function plate(v, st, p, i) {
    const s = st.plates[i], { toX, yOf, unit } = v, xb = p.x0 - 0.42, end = p.bridge ? p.bridge.x0 : p.fence; if (!seen(v, p.x0, 2.4) && !seen(v, end, 2.4)) return;
    const live = p.fence !== undefined ? !s.on : s.on, hy = x => gh(Math.min(x, end - 0.02));
    wire(v, xb, p.x0 + 0.02, hy, true); wire(v, p.x1 - 0.02, end, hy, live);
    const bw = 0.17 * unit, bh = bw * ratio('n-battery'); glow(toX(xb), yOf(gh(xb) + 0.13), unit * 0.22, '90,210,255', 0.4 + 0.12 * Math.sin(t * 5)); pic('n-battery', toX(xb) - bw / 2, yOf(gh(xb) - 0.012) - bh, bw, bh);
    lamp(v, p.x1 + 0.1, gh(p.x1), live);
    // 발판: 빨간 단추 부분이 눌리면 상자 속으로 쏙
    const im = img['n-plate']; if (!ready(im)) return; const w = (p.x1 - p.x0 + 0.02) * unit, full = w * im.naturalHeight / im.naturalWidth, top = plateTop(p, s), cut = 0.29, X = toX((p.x0 + p.x1) / 2) - w / 2, base = yOf(p.base - 0.015);
    const boxH = full * (1 - cut), H = Math.min(0.15 * unit, full), kk = H / full, up = yOf(top);
    if (!s.on) glow(X + w / 2, up, unit * 0.3, '255,120,90', 0.28 + 0.2 * Math.sin(t * 6));
    g.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * cut + 1, X, up, w, full * cut * kk + 1);                                       // 단추
    g.fillStyle = '#c8141c'; g.fillRect(X + w * 0.218, up + full * cut * kk - 1, w * 0.562, Math.max(0, base - boxH * kk * 0.7 - up - full * cut * kk + 2));
    g.drawImage(im, 0, im.naturalHeight * cut, im.naturalWidth, im.naturalHeight * (1 - cut), X, base - boxH * kk * (s.on ? 0.42 : 0.8), w, boxH * kk * (s.on ? 0.42 : 0.8));   // 상자
    if (!s.on) { const q = mod(t * 1.4, 1), y = up - unit * (0.13 + 0.05 * Math.sin(q * Math.PI)); g.fillStyle = '#ffe04a'; g.strokeStyle = '#1f2a5c'; g.lineWidth = unit * 0.008; g.lineJoin = 'round'; g.beginPath(); const a = unit * 0.045; g.moveTo(X + w / 2, y + a); g.lineTo(X + w / 2 - a, y); g.lineTo(X + w / 2 - a * 0.42, y); g.lineTo(X + w / 2 - a * 0.42, y - a * 0.9); g.lineTo(X + w / 2 + a * 0.42, y - a * 0.9); g.lineTo(X + w / 2 + a * 0.42, y); g.lineTo(X + w / 2 + a, y); g.closePath(); g.fill(); g.stroke(); }
    if (p.bridge) bridge(v, st, p, s); else fence(v, p, !s.on);
  }
  // 빛의 다리: 꺼져 있을 때는 흐린 점선, 켜지면 앞에서부터 쭉 펼쳐지는 빛. 아래에 늘어진 꼬마전구가 남은 시간을 알려 줌
  function bridge(v, st, p, s) {
    const { toX, yOf, unit } = v, b = p.bridge, X0 = toX(b.x0 - 0.03), X1 = toX(b.x1 + (b.to ? 0 : 0.03)), y = yOf(b.h), th = unit * 0.055, left = p.T ? 1 - s.t / p.T : 1;
    // 늘어진 전구 줄
    const n = p.T ? 6 : 4, sag = 0.13, ly = q => b.h - 0.07 - sag * 4 * q * (1 - q), lx = q => b.x0 + (b.x1 - b.x0) * q;
    g.strokeStyle = '#0d1330'; g.lineWidth = unit * 0.01; g.beginPath(); for (let k = 0; k <= 20; k++) g[k ? 'lineTo' : 'moveTo'](toX(lx(k / 20)), yOf(ly(k / 20))); g.stroke();
    for (let k = 0; k < n; k++) { const q = (k + 0.5) / n, on = s.on && (p.T ? left > k / n : s.t > q * 0.35), x = toX(lx(q)), yy = yOf(ly(q)) + unit * 0.03; if (on) glow(x, yy, unit * 0.11, '255,226,110', 0.8); g.fillStyle = '#c98a1e'; g.fillRect(x - unit * 0.009, yy - unit * 0.032, unit * 0.018, unit * 0.018); g.fillStyle = on ? '#fff2a0' : '#5d6a92'; g.strokeStyle = '#0d1330'; g.lineWidth = unit * 0.006; g.beginPath(); g.arc(x, yy, unit * 0.022, 0, 7); g.fill(); g.stroke(); }
    if (!s.on) { g.strokeStyle = 'rgba(170,225,255,.6)'; g.lineWidth = unit * 0.01; g.setLineDash([unit * 0.05, unit * 0.045]); g.beginPath(); if (g.roundRect) g.roundRect(X0, y, X1 - X0, th, th / 2); else g.rect(X0, y, X1 - X0, th); g.stroke(); g.setLineDash([]); }
    else if (!(p.T && left < 0.25 && Math.floor(t * 9) % 2)) {
      const k = Math.min(1, s.t / 0.32), xe = X0 + (X1 - X0) * k, hot = !!b.k;
      g.save(); g.beginPath(); g.rect(X0, y - unit, xe - X0, unit * 2); g.clip();
      const gl = g.createLinearGradient(0, y - unit * 0.14, 0, y + unit * 0.2); gl.addColorStop(0, 'rgba(120,225,255,0)'); gl.addColorStop(0.42, hot ? 'rgba(255,226,110,.6)' : 'rgba(120,225,255,.6)'); gl.addColorStop(1, 'rgba(120,225,255,0)'); g.fillStyle = gl; g.fillRect(X0, y - unit * 0.14, X1 - X0, unit * 0.34);
      const gr = g.createLinearGradient(0, y, 0, y + th); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, hot ? '#ffe98a' : '#a8f0ff'); gr.addColorStop(1, hot ? '#ffab2e' : '#3fb4f0'); g.fillStyle = gr; g.fillRect(X0, y, X1 - X0, th);
      g.fillStyle = hot ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.8)'; const w = unit * 0.14, off = mod(t * unit * (hot ? 1.9 : 0.8), w); for (let x = X0 - w + off; x < X1; x += w) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.3, y); g.lineTo(x + w * 0.55, y + th / 2); g.lineTo(x + w * 0.3, y + th); g.lineTo(x, y + th); g.lineTo(x + w * 0.25, y + th / 2); g.closePath(); g.fill(); }
      g.strokeStyle = '#1f2a5c'; g.lineWidth = unit * 0.007; g.beginPath(); g.moveTo(X0, y + th); g.lineTo(X1, y + th); g.stroke();
      if (hot) for (let k2 = 0; k2 < 3; k2++) { const x = X0 + (X1 - X0) * hash(k2 + Math.floor(t * 7) * 3); arc(x, y + th, x + unit * 0.22, y + th, 0.05, unit, k2, 0.5); }
      g.restore(); if (k < 1) glow(xe, y + th / 2, unit * 0.2, '255,250,200', 1);
    }
    const cw = unit * 0.07, ch = cw * ratio('n-clamp'); pic('n-clamp', toX(b.x0) - cw * 0.75, y - ch * 0.32, cw, ch); if (!b.to) { g.save(); g.translate(toX(b.x1) + cw * 0.75, y - ch * 0.32); g.scale(-1, 1); pic('n-clamp', 0, 0, cw, ch); g.restore(); }
    else if (seen(v, b.x1)) { const q = mod(t * 1.6, 1); for (let k = 0; k < 3; k++) { const x = toX(b.x1 + 0.1 + k * 0.13), yy = yOf(b.h + 0.12 + k * 0.1), a = s.on ? 0.35 + 0.65 * Math.max(0, 1 - Math.abs(q * 3 - k)) : 0.25, r = unit * 0.045; g.globalAlpha = a; g.strokeStyle = '#ffe04a'; g.lineWidth = unit * 0.022; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * 0.9, yy + r * 0.2); g.lineTo(x + r * 0.5, yy - r * 0.5); g.lineTo(x + r * 0.1, yy + r); g.stroke(); } g.globalAlpha = 1; }
  }
  // 찌릿 문: 두 기둥 사이에 전기가 튐. 스위치로 끊으면 꺼짐
  function fence(v, p, on) {
    const { toX, yOf, unit } = v, h = gh(p.fence), H = 0.62 * unit, w = 0.15 * unit, d = 0.16;
    if (on) glow(toX(p.fence), yOf(h + 0.3), unit * 0.42, '90,210,255', 0.4 + 0.15 * Math.sin(t * 17));
    for (const k of [-1, 1]) pic('n-post', toX(p.fence + k * d) - w / 2, yOf(h - 0.012) - H, w, H);
    if (on) for (let k = 0; k < 5; k++) arc(toX(p.fence - d + 0.03), yOf(h + 0.06 + k * 0.115), toX(p.fence + d - 0.03), yOf(h + 0.06 + k * 0.115), 0.035, unit, k + 5);
  }
  // 전기 승강기: 빛나는 기둥 둘 사이로 오르내림
  function lift(v, st, l, i) {
    if (!seen(v, l.x0)) return; const { toX, yOf, unit } = v, s = st.lifts[i], h = l.h0 + (l.h1 - l.h0) * s.k, w = (l.x1 - l.x0 + 0.02) * unit, X = toX(l.x0 - 0.01), H = w * ratio('n-lift') * 0.8, top = yOf(l.h1 + 0.12), bot = yOf(l.h0 - 0.16);
    for (const x of [X + w * 0.07, X + w * 0.93]) { g.strokeStyle = '#0d1330'; g.lineWidth = unit * 0.034; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); g.strokeStyle = s.on ? '#8ff0ff' : '#4a7fc0'; g.lineWidth = unit * 0.016; g.stroke(); for (let q = mod(t * (s.on ? 1.6 : 0.4), 1); q < 6; q++) { const y = bot + (top - bot) * (q / 6); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, unit * 0.009, 0, 7); g.fill(); } }
    if (s.on) glow(X + w / 2, yOf(h) + H, unit * 0.32, '110,225,255', 0.75); pic('n-lift', X, yOf(h) - H * 0.04, w, H);
    if (!s.on && s.k < 0.05) for (let k = 0; k < 2; k++) { const q = mod(t * 0.9 + k / 2, 1), y = yOf(h + 0.12 + q * 0.3), x = X + w / 2, a = unit * 0.05; g.globalAlpha = Math.sin(Math.PI * q); g.strokeStyle = '#ffe04a'; g.lineWidth = unit * 0.02; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - a, y + a * 0.7); g.lineTo(x, y); g.lineTo(x + a, y + a * 0.7); g.stroke(); g.globalAlpha = 1; }
  }

  // ---- 케이블카 ----
  const lineY = (b, x) => carY(b, x) + CB.line - CAR.deck;
  function cable(v, b, live) {
    const { toX, yOf, unit } = v, xa = b.x0 - 0.35, xb = b.x1 + 0.3; if (toX(xb) < -unit || toX(xa) > v.W + unit) return;
    for (const [x, h] of [[b.x0 - 0.12, b.h0], [b.x1 + 0.14, b.h1]]) { const H = (CB.line + 0.1) * unit, w = 0.17 * unit; pic('n-post', toX(x) - w / 2, yOf(h - 0.012) - H, w, H); }
    g.beginPath(); for (let x = b.x0 - 0.12; ; x += 0.08) { const q = Math.min(x, b.x1 + 0.14); g[x === b.x0 - 0.12 ? 'moveTo' : 'lineTo'](toX(q), yOf(lineY(b, q))); if (q !== x || x >= b.x1 + 0.14) break; }
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0d1330'; g.lineWidth = unit * 0.026; g.stroke(); g.strokeStyle = live ? '#ffe98a' : '#8d97b8'; g.lineWidth = unit * 0.012; g.stroke();
    if (live) for (let x = b.x0 - 0.1 + mod(t * 1.3, 0.22); x < b.x1 + 0.14; x += 0.22) { g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(toX(x), yOf(lineY(b, x)), unit * 0.013, 0, 7); g.fill(); }
  }
  // x, y: 바닥 가운데(화면 px). 지붕과 기둥은 뒤, 몸통은 carFront가 태권 번개 앞에 그림
  function carBack(x, y, u, { on = false, sway = 0, line = CB.line } = {}) {
    const w = CB.w * u, h = w * ratio('n-car'), rw = w * 1.06, rh = rw * ratio('n-roof') * 0.8, ry = -(line - 0.09) * u;
    g.save(); g.translate(x, y - line * u); g.rotate(sway); g.translate(0, line * u);
    const pw = 0.11 * u; pic('n-pulley', -pw / 2, -line * u - pw * 0.3, pw); g.strokeStyle = '#0d1330'; g.lineWidth = u * 0.026; g.lineCap = 'butt'; for (const pass of [0, 1]) { for (const k of [-0.4, 0.4]) { g.beginPath(); g.moveTo(k * w, -h * 0.8); g.lineTo(k * w, ry + rh * 0.8); g.stroke(); } g.strokeStyle = '#f0b63a'; g.lineWidth = u * 0.014; }
    if (on) glow(0, ry + rh * 1.2, u * 0.24, '255,228,120', 0.55); pic('n-roof', -rw / 2, ry, rw, rh); g.restore();
  }
  function carFront(x, y, u, { on = false, sway = 0, line = CB.line } = {}) {
    const w = CB.w * u, h = w * ratio('n-car'); g.save(); g.translate(x, y - line * u); g.rotate(sway); g.translate(0, line * u); pic('n-car', -w / 2, -h, w, h);
    // 앞에 달린 켜짐 등
    const r = u * 0.022, lx = w * 0.44, ly = -h * 0.98; if (on) glow(lx, ly, u * 0.12, '255,226,110', 0.9); g.fillStyle = on ? '#fff2a0' : '#5d6a92'; g.strokeStyle = '#0d1330'; g.lineWidth = u * 0.007; g.beginPath(); g.arc(lx, ly, r, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  const ridePos = (v, st) => { const k = Math.min(1, st.car.t / BOARD); return [v.toX(st.x + 0.17 * (1 - k * k * (3 - 2 * k))), v.yOf(st.y - CAR.deck)]; };
  const swayOf = st => 0.035 * Math.sin(t * 1.9) - (st.car ? 0.05 * (st.car.v / CAR.v) : 0);
  const liveCar = st => st.car && st.car.on && st.car.zap <= 0;
  function storm(v, st, b, i, s, k) {
    if (!seen(v, s.x, 1.2)) return; const { toX, yOf, unit } = v, z = stormAt(s, st.t), x = toX(s.x) + (z.state === 'warn' ? Math.sin(t * 46) * unit * 0.008 : 0), yc = carY(b, s.x), yb = yc + 0.99, W = 0.5 * unit * (z.state === 'calm' ? 1 : 1.1), H = W * ratio('n-storm'), y = yOf(yb + 0.02 * Math.sin(t * 1.4 + k));
    // 번개 떨어질 자리: 예고 때 깜빡이는 빛 기둥
    if (z.state === 'warn') { const w = CAR.hw * 2 * unit, a = 0.16 + 0.34 * z.k * (0.6 + 0.4 * Math.sin(t * 24)); const gr = g.createLinearGradient(0, y, 0, yOf(yc)); gr.addColorStop(0, `rgba(255,232,110,${a})`); gr.addColorStop(1, `rgba(255,232,110,${a * 0.45})`); g.fillStyle = gr; g.fillRect(x - w / 2, y, w, yOf(yc - 0.05) - y); g.strokeStyle = `rgba(255,240,150,${0.4 + a})`; g.lineWidth = unit * 0.01; g.setLineDash([unit * 0.04, unit * 0.03]); g.strokeRect(x - w / 2, y, w, yOf(yc - 0.05) - y); g.setLineDash([]); }
    if (z.state !== 'calm') glow(x, y, unit * (0.36 + 0.14 * z.k), z.state === 'hit' ? '255,250,190' : '255,226,90', z.state === 'hit' ? 0.95 : 0.3 + 0.45 * z.k);
    if (z.state === 'hit') { arc(x, y + H * 0.2, x, yOf(yc + 0.02), 0.09, unit, 1 + k, 1.9); arc(x, y + H * 0.2, x + unit * 0.1, yOf(yc + 0.3), 0.07, unit, 4 + k, 0.8); glow(x, yOf(yc + 0.05), unit * 0.35, '255,250,200', 0.9 * (1 - z.k)); }
    pic('n-storm', x - W / 2, y - H * 0.55, W, H);
  }
  function parked(v, st, b, i) {                                   // 기다리는 케이블카, 내려 준 케이블카
    if (st.car?.i === i) return; const m = st.cars[i], x = m.done ? m.x : b.x0 + 0.17; if (!seen(v, x, 1.2)) return; const o = { sway: 0.03 * Math.sin(t * 1.3 + i) }, X = v.toX(x), Y = v.yOf(carY(b, x) - CAR.deck); carBack(X, Y, v.unit, o); carFront(X, Y, v.unit, o);
  }

  return {
    step(dt) { t += dt; },
    boardLift: st => st.car && st.car.t < BOARD ? 0.16 * Math.sin(Math.PI * st.car.t / BOARD) : 0,
    platform(v, s) { const w = (s.x1 - s.x0 + 0.12) * v.unit, X = v.toX((s.x0 + s.x1) / 2) - w / 2; if (X > v.W + 40 || X + w < -40) return true; glow(X + w / 2, v.yOf(s.h - 0.12), v.unit * 0.34, '190,215,255', 0.35); pic('n-step', X, v.yOf(s.h) - w * ratio('n-step') * 0.1, w); return true; },
    back(v, st) {
      c.lifts.forEach((l, i) => lift(v, st, l, i));
      c.cars.forEach((b, i) => { cable(v, b, st.car?.i === i && liveCar(st)); parked(v, st, b, i); });
      c.plates.forEach((p, i) => plate(v, st, p, i));
      if (seen(v, c.gateX + 0.9, 2)) {                             // 로켓섬으로 가는 큰 케이블카 정거장
        const h = gh(c.gateX + 0.5), u = v.unit * 1.4, x = v.toX(c.gateX + 0.78), y = v.yOf(h + 0.03), H = 1.02 * v.unit, w = 0.25 * v.unit, ly = y - CB.line * u; pic('n-post', v.toX(c.gateX + 0.36) - w / 2, v.yOf(h - 0.012) - H, w, H);
        g.strokeStyle = '#0d1330'; g.lineWidth = v.unit * 0.03; g.beginPath(); g.moveTo(v.toX(c.gateX + 0.36), ly); g.lineTo(x, ly); g.lineTo(x + v.unit * 6, ly - v.unit * 1.4); g.stroke(); g.strokeStyle = '#8d97b8'; g.lineWidth = v.unit * 0.013; g.stroke(); carBack(x, y, u, {}); carFront(x, y, u, {});
      }
      if (st.car) { const [x, y] = ridePos(v, st); carBack(x, y, v.unit, { on: liveCar(st), sway: swayOf(st) }); }
      // 번개 질주: 뒤로 길게 남는 번개 꼬리
      const p = c.plates.find((p, i) => p.bridge?.k && st.plates[i].on && st.x > p.bridge.x0 && st.x < p.bridge.x1 && !st.bumpT); if (p || st.fly?.dash) { const x = v.heroSX, y = v.yOf(st.y + 0.16); for (let k = 0; k < 4; k++) arc(x - v.unit * 0.05, y + (k - 1.5) * v.unit * 0.055, x - v.unit * (0.42 + 0.2 * hash(k + Math.floor(t * 12))), y + (k - 1.5) * v.unit * 0.085 + (st.fly ? st.vy * 0.16 * v.unit : 0), 0.035, v.unit, k + 9, 0.8); glow(x, y, v.unit * 0.3, '255,232,120', 0.6); }
    },
    hazard(v, st, h) {
      const { toX, yOf, unit } = v, x = toX(h.x), ball = (y, s, rot) => { const im = img['n-ball']; glow(x, y, s * 1.1, '90,210,255', 0.55); if (!ready(im)) return; g.save(); g.translate(x, y); g.rotate(rot); const f = 1 + 0.08 * Math.sin(t * 33); g.scale(f, f); g.drawImage(im, -s * 0.62, -s * 0.43, s * 1.24, s * 0.86); g.restore(); };
      if (h.look === 'spark') {
        if (h.on !== undefined && !st.plates[h.on].on) return true; if (h.gone) return true;
        ball(yOf(h.base + 0.072 + (h.active ? Math.abs(Math.sin(h.x * 9)) * 0.025 : 0)), 0.2 * unit, h.kind === 'tumble' ? -(h.roll || 0) / 0.07 : Math.sin(t * 9) * 0.3); return true;
      }
      if (h.look === 'strike') {
        const cy = h.base + 0.85, sh = h.state === 'shake', W = 0.46 * unit, H = W * ratio('n-storm'), X = x + (sh ? Math.sin(t * 46) * unit * 0.009 : 0), Y = yOf(cy + 0.015 * Math.sin(t * 1.5)), al = g.globalAlpha; g.globalAlpha = 1;
        if (sh || h.state === 'fall') { const q = 0.5 + 0.5 * Math.sin(t * 22); g.strokeStyle = `rgba(255,232,90,${0.5 + 0.5 * q})`; g.lineWidth = unit * 0.013; g.beginPath(); g.ellipse(x, yOf(h.base) + 1, unit * 0.09, unit * 0.022, 0, 0, 7); g.stroke(); glow(X, Y, unit * 0.36, '255,226,90', 0.35 + 0.3 * q); }
        if (h.state === 'fall') arc(x, Y + H * 0.2, x, yOf(h.base + 0.02), 0.08, unit, 2, 1.8);
        if (h.state === 'down') { g.globalAlpha = al; ball(yOf(h.base + 0.05), 0.17 * unit, Math.sin(t * 11) * 0.4); g.globalAlpha = 1; }
        pic('n-storm', X - W / 2, Y - H * 0.5, W, H); g.globalAlpha = al; return true;
      }
      return false;
    },
    front(v, st) {
      if (st.car) { const [x, y] = ridePos(v, st); if (st.car.t > BOARD * 0.75) carFront(x, y, v.unit, { on: liveCar(st), sway: swayOf(st) }); if (st.car.zap > 0) for (let k = 0; k < 3; k++) { const a = hash(k + Math.floor(t * 14)) * 7; arc(x, y - v.unit * 0.12, x + Math.cos(a) * v.unit * 0.3, y - v.unit * 0.2 + Math.sin(a) * v.unit * 0.2, 0.05, v.unit, k, 0.6); } }
      c.cars.forEach((b, i) => b.storms.forEach((s, k) => storm(v, st, b, i, s, k)));
    },
  };
}
