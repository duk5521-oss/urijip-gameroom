// 로켓섬 장치 그리기: 물로켓 신발의 물줄기, 물로켓 수레, 비탈과 깃발, 부서지는 돌, 별똥돌, 별돌, 발사대의 로켓, 함께 나는 청룡 번개
import { RCART, STAL, groundHAt } from './runner.js';
const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hash = i => { const x = Math.sin(i * 73.3 + 5.7) * 43758.5453; return x - Math.floor(x); };
const CART_W = 0.54, WHEEL = 0.056, FLOOR = 0.045, SEAT = 0.098;          // 수레 폭, 바퀴 반지름, 몸통 아래 높이, 앉는 높이(월드)
const MAXDROP = 150;

export function createRocket(g, img, c) {
  let t = 0, ang = 0, roll = 0, px = null, fly = 0, acc = 0;
  const drops = [], chips = [], gone = {};
  const ready = im => im && im.complete && im.naturalWidth;
  const ratio = n => { const im = img[n]; return ready(im) ? im.naturalHeight / im.naturalWidth : 1; };
  const pic = (n, x, y, w, h) => { const im = img[n]; if (ready(im)) g.drawImage(im, x, y, w, h ?? w * im.naturalHeight / im.naturalWidth); };
  const seen = (v, x, m = 1) => { const sx = v.toX(x); return sx > -v.unit * m && sx < v.W + v.unit * m; };
  const glow = (x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const gh = x => groundHAt(c, x) ?? 0;
  const stand = (v, n, x, h, up = 0) => { if (!seen(v, x, 1)) return; const H = h * v.unit, w = H / ratio(n); pic(n, v.toX(x) - w / 2, v.yOf(gh(x) + up - 0.012) - H, w, H); };
  // 두 번 뿜어야 하는 자리(높은 벽, 넓은 구덩이) 앞의 화살표 푯말
  const signs = []; const gs = c.ground.slice().sort((a, b) => a.x0 - b.x0);
  gs.forEach((s, i) => { const n = gs[i + 1]; if (!n) return; const gap = n.x0 - s.x1, up = n.h - (s.h1 ?? s.h); if (c.rcarts.some(b => s.x1 > b.x0 && s.x1 < b.x1)) return; if (gap > 0.6 || (gap < 0.02 && up > 0.3)) signs.push(Math.max(s.x0 + 0.16, s.x1 - (gap > 0.6 ? 0.26 : 0.34))); });
  const drop = (x, y, vx, vy, r) => { if (drops.length > MAXDROP) drops.shift(); drops.push({ x, y, vx, vy, r, t: 0, k: hash(drops.length + t * 97) }); };

  const boardK = st => Math.min(1, st.rcart.t / RCART.board);
  const cartX = st => { const k = boardK(st); return st.x + 0.17 * (1 - k * k * (3 - 2 * k)); };
  // 수레가 기운 만큼 함께 기울여서 그림
  const tilt = (v, st, fn) => { const x = v.toX(cartX(st)), y = v.yOf(st.y); g.save(); g.translate(x, y); g.rotate(-ang); g.translate(-x, -y); fn(x, y); g.restore(); };
  function cartBody(x, y, u, squash = 0) {
    const w = CART_W * u, h = w * ratio('r-cart'), by = y - (FLOOR - squash * 0.02) * u;
    pic('r-cart', x - w * 0.5, by - h, w, h);
    for (const k of [-0.2, 0.33]) { const r = WHEEL * u, im = img['r-wheel']; if (!ready(im)) continue; g.save(); g.translate(x + k * w, y - r); g.rotate(roll); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); }
  }
  // 물줄기 심: 뿜는 곳에서 굵고 멀어질수록 퍼지며 사라짐
  function stream(x, y, dx, dy, len, w) {
    const n = 7, nx = -dy, ny = dx; for (const [ww, col] of [[1, 'rgba(58,160,240,.75)'], [0.62, 'rgba(150,222,255,.9)'], [0.28, '#ffffff']]) { g.fillStyle = col; g.beginPath(); for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const q = s > 0 ? i / n : 1 - i / n, b = w * ww * (0.55 + 0.75 * q) * (1 - q * q * 0.75) * (1 + 0.16 * Math.sin(t * 38 + q * 9 * s)), X = x + dx * len * q + nx * b * s, Y = y + dy * len * q + ny * b * s; g[s > 0 && i === 0 ? 'moveTo' : 'lineTo'](X, Y); } g.closePath(); g.fill(); }
  }
  function water(v, list) {
    const { toX, yOf, unit } = v; for (const p of list) { const a = 1 - p.t / p.life, r = p.r * unit * (0.5 + 0.5 * a), x = toX(p.x), y = yOf(p.y); g.globalAlpha = Math.min(1, a * 1.8); g.fillStyle = '#2f9bea'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#d8f4ff'; g.beginPath(); g.arc(x - r * 0.22, y - r * 0.25, r * 0.58, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  const arrow = (x, y, a, L, w, col) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -w * 0.5); g.lineTo(L - w * 1.3, -w * 0.5); g.lineTo(L - w * 1.3, -w * 1.15); g.lineTo(L, 0); g.lineTo(L - w * 1.3, w * 1.15); g.lineTo(L - w * 1.3, w * 0.5); g.lineTo(0, w * 0.5); g.closePath(); g.lineJoin = 'round'; g.lineWidth = w * 0.42; g.strokeStyle = '#1f2a5c'; g.stroke(); g.fillStyle = col; g.fill(); g.restore(); };
  // 비탈: 발치에 화살표 푯말과 출발문, 내릴 곳에 깃발
  function course(v, st) {
    for (const x of signs) stand(v, 'r-sign', x, 0.26);
    c.rcarts.forEach((b, i) => {
      stand(v, 'r-tank', b.x0 - 0.28, 0.27); stand(v, 'r-arch', b.x0 + 0.3, 0.62); stand(v, 'r-banner', b.x1 + 0.12, 0.42);
      b.ramps.forEach(r => { stand(v, 'r-sign', r.x0 - 0.1, 0.27); stand(v, 'r-banner', r.to + 0.42, 0.4);
        if (seen(v, r.x0, 1.5)) for (let k = 0; k < 4; k++) { const x = r.x0 + 0.1 + k * (r.x1 - r.x0 - 0.16) / 3.4, q = mod(t * 1.7 - k * 0.24, 1), y = v.yOf(gh(x) + 0.01), a = v.unit * 0.04, s = -Math.atan((gh(x + 0.03) - gh(x - 0.03)) / 0.06); g.save(); g.translate(v.toX(x), y); g.rotate(s); g.globalAlpha = 0.35 + 0.65 * Math.max(0, 1 - q * 1.6); g.strokeStyle = '#1f2a5c'; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [lw, col] of [[0.03, '#1f2a5c'], [0.017, '#ffd84a']]) { g.lineWidth = lw * v.unit; g.strokeStyle = col; g.beginPath(); g.moveTo(-a * 0.5, -a * 1.5); g.lineTo(a * 0.6, -a * 0.75); g.lineTo(-a * 0.5, 0); g.stroke(); } g.restore(); } });
      b.rocks.forEach((k, j) => { const s = st.rcarts[i].rocks[j], key = i * 9 + j; if (s === 1 || !seen(v, k.x)) return; const q = s === 2 ? Math.min(1, (gone[key] ??= 0) / 0.7) : 0; if (q >= 1) return; const h = 0.21 * v.unit, w = h / ratio('r-rock1'), y = v.yOf(gh(k.x) - 0.012 + Math.sin(Math.PI * q) * 0.3); g.save(); g.globalAlpha = 1 - q * q; g.translate(v.toX(k.x) + q * w, y - h / 2); g.rotate(q * 2.4); pic('r-rock1', -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1; });
      if (st.rcart?.i !== i) { const m = st.rcarts[i], x = m.done ? m.x : b.x0 + 0.17; if (seen(v, x)) { const y = v.yOf(gh(x)), ax = Math.atan((gh(x + 0.05) - gh(x - 0.05)) / 0.1), r = roll; roll = 0.3; g.save(); g.translate(v.toX(x), y); g.rotate(-ax); cartBody(0, 0, v.unit); g.restore(); roll = r; } }
    });
  }
  // 빠르게 달리거나 날 때, 뒤에서 함께 나는 청룡 번개
  function dragon(v, st) {
    if (fly < 0.02) return; const im = img['r-dragon']; if (!ready(im)) return; const u = v.unit, k = fly * fly * (3 - 2 * fly), w = 1.35 * u, h = w * ratio('r-dragon'), cx = v.heroSX + (-1.5 + 1.62 * k) * u + Math.sin(t * 1.3) * u * 0.05, cy = v.yOf(st.y + 0.78) + Math.sin(t * 2.1) * u * 0.05, n = 26, s = im.naturalWidth / n;
    glow(cx, cy, u * 0.8, '110,200,255', 0.32 * k); g.globalAlpha = Math.min(1, k * 1.6);
    for (let i = 0; i < n; i++) { const q = i / n, dy = Math.sin(t * 6 - q * 7) * u * 0.035 * (1.15 - q); g.drawImage(im, i * s, 0, Math.min(s + 1, im.naturalWidth - i * s), im.naturalHeight, cx - w / 2 + q * w, cy - h / 2 + dy, w / n + 0.8, h); }   // 몸이 물결치듯 출렁
    g.globalAlpha = 1;
  }

  return {
    signs,
    step(dt, st) {
      t += dt; if (!st) return; const m = st.rcart, dx = px === null ? 0 : st.x - px; px = st.x; if (m) roll += clamp(dx, 0, 0.1) / WHEEL;
      const want = !m ? 0 : m.fly ? Math.atan2(st.vy, RCART.fly) * 0.75 : boardK(st) < 1 ? 0 : Math.atan((gh(st.x + 0.09) - gh(st.x - 0.09)) / 0.18); ang += (want - ang) * Math.min(1, dt * 12);
      const fast = (m && (m.fly || m.v > 1.02)) ? 1 : 0; fly = clamp(fly + (fast ? dt / 0.55 : -dt / 0.8), 0, 1);
      acc += dt; const tick = acc > 1 / 50; if (tick) acc = 0;
      if (tick && st.jetT > 0 && !st.onGround) for (let k = 0; k < 4; k++) drop(st.x + (hash(t * 91 + k) - 0.5) * 0.1, st.y + 0.01, (hash(t * 57 + k * 3) - 0.5) * 0.7 + 0.1, -0.9 - hash(t * 31 + k) * 1.1, 0.01 + 0.013 * hash(k + t * 11));
      if (tick && m && (m.push || m.fly)) { const ca = Math.cos(ang), sa = Math.sin(ang), X = cartX(st) - 0.27 * ca - 0.13 * sa, Y = st.y + 0.13 * ca - 0.27 * sa; for (let k = 0; k < (m.fly ? 2 : 4); k++) drop(X, Y + (hash(t * 41 + k) - 0.5) * 0.03, (m.v || 0) * 0.5 - (1 + hash(t * 77 + k) * 1.1) * ca, (hash(t * 23 + k * 5) - 0.42) * 0.8 - sa, 0.01 + 0.014 * hash(k + t * 7)); }
      for (const p of drops) { p.life ??= 0.5 + 0.35 * p.k; p.t += dt; p.vy -= 2.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const h = groundHAt(c, p.x); if (h !== undefined && p.y < h && p.y > h - 0.15) { p.y = h; p.vy = Math.abs(p.vy) * 0.28; p.vx *= 0.6; } }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].t > drops[i].life) drops.splice(i, 1);
      for (const p of chips) { p.t += dt; p.vy -= 3.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; } for (let i = chips.length - 1; i >= 0; i--) if (chips[i].t > 0.9) chips.splice(i, 1);
      c.rcarts.forEach((b, i) => b.rocks.forEach((k, j) => { const s = st.rcarts[i].rocks[j], key = i * 9 + j; if (s === 2) gone[key] = (gone[key] ?? 0) + dt; if (s === 1 && !gone['b' + key]) { gone['b' + key] = 1; for (let n = 0; n < 16; n++) { const a = 0.2 + 2.4 * n / 15; chips.push({ x: k.x, y: gh(k.x) + 0.09, vx: Math.cos(a) * (0.6 + hash(n)) + 0.7, vy: Math.sin(a) * (0.7 + 0.8 * hash(n + 5)) + 0.3, t: 0, a: n, w: 6 - 12 * hash(n + 9), s: 0.02 + 0.026 * hash(n + 2), star: n % 4 === 0 }); } } }));
    },
    // 수레에 앉을 때 몸이 폴짝 떠올랐다가 자리에 앉음
    boardLift(st) { const m = st.rcart; if (!m) return 0; const k = boardK(st), e = k * k * (3 - 2 * k); return SEAT * e + 0.2 * Math.sin(Math.PI * k) + Math.max(0, m.y0 - st.y) * (1 - e) * (m.t < RCART.board ? 1 : 0); },
    rider(v, st, fn) { if (st.rcart.t < RCART.board * 0.8) return fn(-0.03 * boardK(st) * v.unit); tilt(v, st, () => fn(-0.035 * v.unit)); },
    platform(v, s) { const w = (s.x1 - s.x0 + 0.1) * v.unit, X = v.toX((s.x0 + s.x1) / 2) - w / 2, bob = 0; if (X > v.W + 40 || X + w < -40) return true; glow(X + w / 2, v.yOf(s.h - 0.1), v.unit * 0.32, '255,226,200', 0.3); pic('r-step', X, v.yOf(s.h) - w * ratio('r-step') * 0.07 + bob, w); return true; },
    back(v, st) {
      for (const x of [1.15, 26.62]) if (c.gateX > 40) stand(v, 'r-obs', x, 0.6);
      dragon(v, st); course(v, st);
      if (seen(v, c.gateX + 0.95, 2)) { const x = c.gateX + 0.98, h = gh(x), u = v.unit, P = 0.86 * u, H = 1.18 * u, w = H / ratio('r-rocket'), py = v.yOf(h + 0.0); stand(v, 'r-tank', x + 0.52, 0.42); glow(v.toX(x), v.yOf(h + 0.6), u * 0.9, '255,226,150', 0.35 + 0.08 * Math.sin(t * 2)); pic('r-pad', v.toX(x) - P / 2, py - P * ratio('r-pad') * 0.72, P); pic('r-rocket', v.toX(x) - w / 2, py - P * ratio('r-pad') * 0.42 - H, w, H); stand(v, 'r-banner', x - 0.52, 0.46); }
      // 물로켓 신발: 발밑으로 쏟아지는 물줄기
      if (st.jetT > 0 && !st.onGround) { const k = st.jetT / 0.4, u = v.unit; for (const d of [-0.035, 0.035]) stream(v.heroSX + d * u, v.yOf(st.y + 0.015), d * 1.2, 1, u * (0.16 + 0.2 * k), u * 0.03 * (0.5 + 0.5 * k)); }
      const m = st.rcart; if (m && (m.push || m.fly)) tilt(v, st, (x, y) => { const u = v.unit; stream(x - 0.262 * u, y - 0.128 * u, -1, 0.05, u * (m.wait > 0 ? 0.3 + 0.2 * m.charge : m.fly ? 0.3 : 0.36), u * (m.fly ? 0.032 : 0.042)); });
      water(v, drops);
    },
    hazard(v, st, h) {
      const { toX, yOf, unit } = v, x = toX(h.x);
      if (h.look === 'starball') { if (h.gone) return true; const im = img['r-ball'], s = 0.155 * unit, hop = h.active ? Math.abs(Math.sin(h.x * 9)) * 0.02 : 0; if (ready(im)) { g.save(); g.translate(x, yOf(h.base + 0.068 + hop)); g.rotate(-(h.roll || 0) / 0.075); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); } return true; }
      if (h.look === 'meteor') {
        const im = img['r-meteor'], state = h.state || 'hang', y0 = h.y ?? h.base + STAL.drop, up = (y0 - h.base) / STAL.drop, wy = y0 + 0.02 * up + (state === 'hang' ? 0.02 * Math.sin(t * 2 + h.x) : 0), s = 0.17 * unit, X = x + (state === 'shake' ? Math.sin(t * 46) * unit * 0.01 : 0), Y = yOf(wy + 0.075), al = g.globalAlpha;
        if (state === 'shake' || state === 'fall') { const q = 0.5 + 0.5 * Math.sin(t * 22); g.globalAlpha = 1; g.strokeStyle = `rgba(255,190,90,${0.55 + 0.45 * q})`; g.lineWidth = unit * 0.013; g.beginPath(); g.ellipse(x, yOf(h.base) + 1, unit * 0.09, unit * 0.022, 0, 0, 7); g.stroke(); }
        g.globalAlpha = al; if (state === 'fall') { const L = unit * 0.5; for (const [w, a, col] of [[0.075, 0.55, '255,130,50'], [0.045, 0.85, '255,214,110']]) { const gr = g.createLinearGradient(0, Y, 0, Y - L); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(X - w * unit, Y); g.quadraticCurveTo(X, Y - L * 1.1, X, Y - L); g.quadraticCurveTo(X, Y - L * 1.1, X + w * unit, Y); g.closePath(); g.fill(); } }
        if (state !== 'down') glow(X, Y, unit * 0.2, '255,170,80', state === 'shake' ? 0.75 : 0.45);
        if (state === 'hang' || state === 'shake') { const cw = 0.36 * unit; pic('r-cloud1', X - cw / 2, Y + s * 0.18, cw); }
        if (ready(im)) { g.save(); g.translate(X, Y); g.rotate(state === 'fall' ? t * 7 : state === 'down' ? 0.3 : Math.sin(t) * 0.1); g.drawImage(im, -s / 2, -s / 2, s, s * im.naturalHeight / im.naturalWidth); g.restore(); }
        return true;
      }
      return false;
    },
    front(v, st) {
      const u = v.unit, m = st.rcart;
      if (m) {
        tilt(v, st, (x, y) => { cartBody(x, y, u, m.land > 0 ? Math.sin(Math.PI * m.land / 0.3) : 0); });
        if (m.wait > 0) {                                                  // 힘 모으기: 물은 뒤로, 수레는 앞으로(화살표), 둥근 힘 눈금
          const x = v.toX(cartX(st)), y = v.yOf(st.y), k = m.charge, r = u * 0.085, X = x + u * 0.02, Y = y - u * 0.62; if (m.push) { arrow(X - u * 0.14, Y, Math.PI, u * (0.12 + 0.14 * k), u * 0.034, '#5cc6ff'); arrow(X + u * 0.14, Y, 0, u * (0.12 + 0.14 * k), u * 0.034, '#ffd84a'); }
          g.lineCap = 'round'; g.strokeStyle = 'rgba(31,42,92,.85)'; g.lineWidth = u * 0.045; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); g.strokeStyle = k > 0.95 ? '#fff' : '#ffd84a'; g.lineWidth = u * 0.026; g.beginPath(); g.arc(X, Y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, k)); g.stroke(); pic('r-drop', X - r * 0.42, Y - r * 0.6, r * 0.84);
        }
        // 빠를 때 스치는 바람 줄
        const f = m.fly ? 1 : clamp((m.v - 0.95) / 0.4, 0, 1); if (f > 0) { g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const q = mod(hash(i) - t * (1.4 + hash(i + 3)), 1), yy = v.yOf(st.y + 0.02 + 0.62 * hash(i + 8)), X = v.heroSX + (q * 1.6 - 0.75) * u; g.globalAlpha = f * 0.55 * Math.sin(Math.PI * q); g.strokeStyle = '#fff'; g.lineWidth = u * 0.009; g.beginPath(); g.moveTo(X, yy); g.lineTo(X + u * 0.17, yy); g.stroke(); } g.globalAlpha = 1; }
      }
      for (const p of chips) { const a = 1 - p.t / 0.9, x = v.toX(p.x), y = v.yOf(p.y), s = p.s * u; g.globalAlpha = Math.min(1, a * 2); g.save(); g.translate(x, y); g.rotate(p.a); if (p.star) pic('r-star', -s * 1.6, -s * 1.7, s * 3.2); else { g.fillStyle = p.s > 0.034 ? '#7d5aa0' : '#a57fc9'; g.strokeStyle = '#1f1638'; g.lineWidth = u * 0.006; g.beginPath(); g.moveTo(-s, -s * 0.5); g.lineTo(s * 0.4, -s); g.lineTo(s, s * 0.4); g.lineTo(-s * 0.3, s); g.closePath(); g.fill(); g.stroke(); } g.restore(); } g.globalAlpha = 1;
    },
  };
}
