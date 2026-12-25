// 고무줄섬 장치 그리기: 고무줄 발판(북), 고무줄 다리, 새총, 고무공. 늘어나고 돌아오는 모습이 물리(runner.js)와 딱 맞게
import { trampTop, trampDip, TRAMP, bandSag, slingPath, HAZARD, groundHAt } from './runner.js';
import { SEA } from './wind-view.js';
const RED = '#e5402c', DARK = '#5a1015', GOLD = '#ffd25e';
const FORK = { h: 0.58, w: 0.58 * 378 / 460, l: [0.165, 0.15], r: [0.86, 0.165] };     // 새총 틀: 줄이 묶이는 금고리 자리(그림 속 비율)

export function createBand(g, img, c) {
  let t = 0;
  const ready = im => im && im.complete && im.naturalWidth;
  const seen = (v, x, m = 1) => { const sx = v.toX(x); return sx > -v.unit * m && sx < v.W + v.unit * m; };
  function pic(name, sx, sy, w, h) { const im = img[name]; if (ready(im)) g.drawImage(im, sx, sy, w, h); }
  // 고무줄 한 가닥: 늘어날수록 가늘어짐
  function strand(pts, w, col = RED) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    for (const [lw, s] of [[w * 1.55, DARK], [w, col]]) { g.lineWidth = lw; g.strokeStyle = s; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
    g.lineWidth = Math.max(1, w * 0.25); g.strokeStyle = 'rgba(255,225,170,.85)'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] - w * 0.2) : g.moveTo(p[0], p[1] - w * 0.2))); g.stroke();
  }

  // ---- 발판 ----
  const drum = (v, p) => { const w = p.hw * 2 / 0.8 * v.unit, h = w * 258 / 489, sx = v.toX(p.x), sy = v.yOf(trampTop(p)); return { w, h, sx, sy, x: sx - w / 2, y: sy - h * 0.178, rx: w * 0.418, ry: h * 0.105 }; };
  function dipOf(st, i) {                                                     // 막이 내려간 깊이(월드). 튕긴 뒤에는 위아래로 떨다 멈춤
    if (st.tramp?.i === i) return trampDip(Math.min(1, st.tramp.t / TRAMP.T)) * st.tramp.amp;
    const m = st.tramps[i]; return m.t < 1.4 ? -m.amp * 0.55 * Math.exp(-m.t * 4.5) * Math.cos(m.t * 30) : 0;
  }
  function trampBack(v, st, p, i) {
    if (!seen(v, p.x)) return; const d = drum(v, p), dip = dipOf(st, i) * v.unit, land = groundHAt(c, p.x) !== undefined;
    if (!land) { const top = v.yOf(p.base - 0.13), bot = v.yOf(SEA - 0.06), w = (bot - top) * 0.74; pic('e-tower', d.sx - w / 2, top, w, bot - top); }   // 바다 위 발판은 바위 기둥 위에
    pic('e-tramp', d.x, d.y, d.w, d.h);
    g.save(); g.beginPath(); g.ellipse(d.sx, d.sy, d.rx, d.ry, 0, 0, 7); if (dip >= 0) g.clip();
    const gr = g.createLinearGradient(0, d.sy - d.ry, 0, d.sy + d.ry); gr.addColorStop(0, dip > 2 ? '#8e1d1c' : '#f2583d'); gr.addColorStop(1, '#ff8a5c'); g.fillStyle = gr;
    if (dip >= 0) { g.fillRect(d.sx - d.rx, d.sy - d.ry, d.rx * 2, d.ry * 2); } else { g.beginPath(); g.moveTo(d.sx - d.rx, d.sy); g.bezierCurveTo(d.sx - d.rx * 0.5, d.sy + dip * 1.3, d.sx + d.rx * 0.5, d.sy + dip * 1.3, d.sx + d.rx, d.sy); g.ellipse(d.sx, d.sy, d.rx, d.ry, 0, 0, Math.PI); g.fill(); }
    g.strokeStyle = 'rgba(255,240,190,.75)'; g.lineWidth = Math.max(1.5, v.unit * 0.006);
    for (const k of [0.78, 0.5, 0.22]) { const y = d.sy + dip * (1 - k * k); g.beginPath(); g.ellipse(d.sx, y, d.rx * k, d.ry * k, 0, 0, 7); g.stroke(); }
    g.restore();
  }
  function trampFront(v, st, p, i) {                                            // 앞쪽 북통: 쑥 들어간 다리를 가려 줌
    if (st.tramp?.i !== i) return; const d = drum(v, p), im = img['e-tramp']; if (!ready(im)) return;
    g.save(); g.beginPath(); g.moveTo(d.x - 4, d.sy); g.lineTo(d.sx - d.rx, d.sy); g.ellipse(d.sx, d.sy, d.rx, d.ry, 0, Math.PI, 0, true); g.lineTo(d.x + d.w + 4, d.sy); g.lineTo(d.x + d.w + 4, d.y + d.h + 4); g.lineTo(d.x - 4, d.y + d.h + 4); g.closePath(); g.clip();
    g.drawImage(im, d.x, d.y, d.w, d.h); g.restore();
  }

  // ---- 다리 ----
  function bridge(v, st, b, i) {
    const { toX, yOf, unit } = v; if (toX(b.x1) < -unit || toX(b.x0) > v.W + unit) return;
    const on = st.x > b.x0 && st.x < b.x1 && st.onGround && st.y < b.h + 0.02, T = st.bandT[i], q = T < 1.6 ? 0.075 * Math.exp(-T * 3) * Math.cos(T * 24) : 0, pts = [], rail = [], N = 26;
    for (let k = 0; k <= N; k++) {
      const x = b.x0 + (b.x1 - b.x0) * k / N, u = k / N, rest = (0.03 + q) * 4 * u * (1 - u); let d = rest;
      if (on) { const u0 = (st.x - b.x0) / (b.x1 - b.x0), s = bandSag(b, st.x), f = 0.035; d = u < u0 ? s * Math.min(1, u / Math.max(0.01, u0 - f)) : s * Math.min(1, (1 - u) / Math.max(0.01, 1 - u0 - f)); }
      pts.push([toX(x), yOf(b.h - d) + unit * 0.018]); rail.push([toX(x), yOf(b.h + 0.2 - d * 0.75 - 0.02 * 4 * u * (1 - u))]);
    }
    for (const x of [b.x0 - 0.06, b.x1 + 0.06]) { const h = 0.34 * unit, w = h * 132 / 320; pic('e-post', toX(x) - w / 2, yOf(b.h - 0.02) - h, w, h); }
    rail.unshift([toX(b.x0 - 0.06), yOf(b.h + 0.2)]); rail.push([toX(b.x1 + 0.06), yOf(b.h + 0.2)]); strand(rail, unit * 0.012, '#ffb52e');
    pts.unshift([toX(b.x0 - 0.05), yOf(b.h) + unit * 0.02]); pts.push([toX(b.x1 + 0.05), yOf(b.h) + unit * 0.02]); strand(pts, unit * 0.034);
    g.fillStyle = GOLD; for (let k = 2; k < pts.length - 2; k += 3) { g.beginPath(); g.arc(pts[k][0], pts[k][1], unit * 0.009, 0, 7); g.fill(); }
  }

  // ---- 새총 ----
  function sling(v, st, s, i) {
    if (!seen(v, s.x)) return; const { toX, yOf, unit } = v, W = FORK.w * unit, H = FORK.h * unit, x = toX(s.x + 0.04) - W / 2, y = yOf(s.base - 0.012) - H;
    const L = [x + W * FORK.l[0], y + H * FORK.l[1]], R = [x + W * FORK.r[0], y + H * FORK.r[1]], m = st.slings[i], on = st.sling?.i === i;
    let px, py;
    if (on) { px = toX(st.x - 0.075); py = yOf(st.y + 0.17); }
    else { const k = m.done && m.t < 1.6 ? 0.26 * (m.k || 0.6) * Math.exp(-m.t * 3.6) * Math.cos(m.t * 27) : 0; px = (L[0] + R[0]) / 2 + k * unit; py = yOf(s.base + 0.3 - 0.1 * Math.abs(k)); }
    const len = Math.hypot(px - L[0], py - L[1]) / unit, w = unit * 0.03 / (1 + len * 0.9);
    strand([R, [px, py - unit * 0.012]], w * 0.92, '#c93322'); pic('e-big', x, y, W, H); strand([L, [px, py + unit * 0.012]], w);
    g.save(); g.translate(px, py); g.rotate(on ? Math.atan2(py - L[1], L[0] - px) * -0.35 : 0); g.fillStyle = '#7a4322'; g.strokeStyle = '#2d1408'; g.lineWidth = unit * 0.008; g.beginPath(); if (g.roundRect) g.roundRect(-unit * 0.02, -unit * 0.05, unit * 0.04, unit * 0.1, unit * 0.016); else g.rect(-unit * 0.02, -unit * 0.05, unit * 0.04, unit * 0.1); g.fill(); g.stroke(); g.restore();
  }
  // 날아갈 길: 닿으면 금빛, 모자라면 흰색
  function aim(v, st) {
    if (!st.sling || st.sling.k < 0.08) return; const p = slingPath(c, st.sling.i, st.sling.k);
    g.lineWidth = v.unit * 0.006; g.strokeStyle = p.land ? '#a8500c' : 'rgba(31,42,92,.7)'; g.fillStyle = p.land ? '#ffe04a' : '#fff';
    p.pts.forEach((q, k) => { if (k % 3 !== 1) return; const r = v.unit * (0.022 - 0.006 * k / p.pts.length) * (1 + 0.18 * Math.sin(t * 9 - k * 0.6)); g.beginPath(); g.arc(v.toX(q.x), v.yOf(q.y + 0.17), r, 0, 7); g.fill(); g.stroke(); });
    if (p.land) { const q = p.pts[p.pts.length - 1]; g.strokeStyle = '#ffe04a'; g.lineWidth = v.unit * 0.014; g.beginPath(); g.ellipse(v.toX(q.x), v.yOf(q.y) - 2, v.unit * (0.08 + 0.012 * Math.sin(t * 8)), v.unit * 0.022, 0, 0, 7); g.stroke(); }
  }

  return {
    step(dt) { t += dt; },
    back(v, st) {
      const { toX, yOf, unit } = v;
      if (seen(v, -1.45, 1.2)) {                                                                            // 타고 온 돛단배
        const x = toX(-1.42), y = yOf(SEA - 0.03 + 0.012 * Math.sin(t * 1.7)), w = 0.62 * unit, h = w * 176 / 200; pic('w-boat', x - w * 0.56, y - h, w, h);
      }
      if (seen(v, c.gateX + 0.5, 1.2)) { const h = 0.95 * unit, w = h * 378 / 460, x = toX(c.gateX + 0.62) - w / 2, y = yOf((groundHAt(c, c.gateX + 0.5) ?? 0) - 0.012) - h; const a = [x + w * FORK.r[0], y + h * FORK.r[1]], b = [x + w * FORK.l[0], y + h * FORK.l[1]], m = [(a[0] + b[0]) / 2 - unit * 0.03, y + h * 0.42]; strand([a, m], unit * 0.03, '#c93322'); pic('e-big', x, y, w, h); strand([b, m], unit * 0.034); }
      c.bands.forEach((b, i) => bridge(v, st, b, i));
      c.tramps.forEach((p, i) => trampBack(v, st, p, i));
      c.slings.forEach((s, i) => sling(v, st, s, i));
    },
    hazard(v, st, h) {
      if (h.kind !== 'ball') return false; if (h.gone) return true;
      const im = img['e-ball'], s = 0.15 * v.unit, q = 1 - 0.28 * (h.sq || 0), y = (h.y ?? h.base) + HAZARD.ball.h / 2, x = v.toX(h.x), d = Math.min(1, Math.max(0, (h.y ?? 0) - h.base) / 0.7);
      if (groundHAt(c, h.x) !== undefined) { const a = g.globalAlpha; g.globalAlpha = a * 0.3 * (1 - 0.6 * d); g.fillStyle = '#3a1830'; g.beginPath(); g.ellipse(x, v.yOf(h.base) + 2, s * 0.45 * (1 - 0.45 * d), s * 0.1, 0, 0, 7); g.fill(); g.globalAlpha = a; }
      if (ready(im)) { g.save(); g.translate(x, v.yOf(y - 0.075 * (1 - q))); g.scale(2 - q, q); g.rotate(-(h.roll || 0)); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
      return true;
    },
    front(v, st) { c.tramps.forEach((p, i) => trampFront(v, st, p, i)); aim(v, st); },
  };
}
