// 11번 우주 정거장 그리기: 창밖 우주 → 벽 → 유리 → 바닥과 천장 → 짐·함정 → 태권 번개. 바닥과 천장이 늘 화면 가운데 위아래로 온다.
import { STA, botY, targetOf, surfCy } from './station-run.js';
import { CELL, F, createHeroAnim } from './hero-anim.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), K = CELL.k, LINE = 0.0187, TILE = 2;       // LINE: 바닥 그림에서 발이 닿는 줄, TILE: 바닥 그림 한 장의 폭(월드)
const hash = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const INK = '#1f1638', GOLD = '#f0b63a', PALE = '#ffe9a0';
const TOYS = [['k-water', 0.15], ['k-bowl', 0.13], ['k-star', 0.12], ['k-pot', 0.17], ['k-water', 0.1], ['k-book', 0.14], ['k-wrench', 0.13]];

export function createStation(g, img, c) {
  const hero = createHeroAnim(), ok = n => img[n]?.naturalWidth ? img[n] : null, C = c.ceil, MID = C / 2, OPEN = [...c.rooms.map(r => ({ x0: r.x0, x1: r.x1, room: r }))];
  const busy = x => c.pushes.some(p => x > p.x - 0.8 && x < p.to + 0.8) || c.hazards.some(h => Math.abs(h.x - x) < 0.5) || c.bolts.some(b => Math.abs(b.x - x) < 0.25);
  const toys = []; for (let x = 0.4, i = 0; x < c.gateX; x += 0.75 + hash(i) * 0.7, i++) if (!busy(x)) { const [n, s] = TOYS[i % TOYS.length], room = c.rooms.find(r => x > r.x0 - 0.1 && x < r.x1 + 0.1); toys.push({ n, s, x, y: room ? (i % 2 ? 0.98 : 0.02) : 0.3 + hash(i + 40) * 0.42, vx: 0, vy: 0, a: hash(i + 9) * 6, va: (hash(i + 5) - 0.5) * 0.5, p: i, y0: room ? -0.05 : 0.1, y1: room ? 1.0 : C - 0.1 }); }
  const sparks = []; let t = 0, zoom = 1, camY = MID, off = null, spin = 0, was = null;
  const spark = (x, y, n, col, v = 0.4, r = 0.012) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, k = v * (0.4 + Math.random() * 0.8); sparks.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, L: 0.35 + Math.random() * 0.35, col, r }); } };   // 둥둥 떠 있으니 가루도 곧게 퍼지기만 함
  let v = null;
  const X = x => v.sx + (x - v.st.x) * v.unit, Y = y => v.cy - (y - camY) * v.unit;
  const pic = (n, x, y, h, { rot = 0, w = null, flipY = false, flipX = false, ay = 0.5 } = {}) => { const im = ok(n); if (!im) return; const H = h * v.unit, W = w ? w * v.unit : H * im.naturalWidth / im.naturalHeight; g.save(); g.translate(X(x), Y(y)); if (rot) g.rotate(rot); g.scale(flipX ? -1 : 1, flipY ? -1 : 1); g.drawImage(im, -W / 2, -H * ay, W, H); g.restore(); };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  // 월드의 a~b에서 자리(cut)들을 뺀 조각
  function pieces(a, b, cuts) { let out = [[a, b]]; for (const q of cuts) out = out.flatMap(([p, r]) => q.x1 <= p || q.x0 >= r ? [[p, r]] : [[p, q.x0], [q.x1, r]].filter(([m, n]) => n - m > 1e-6)); return out; }
  function back() {
    const im = ok('k-space'), { W, H } = v; g.fillStyle = '#120a34'; g.fillRect(0, 0, W, H); if (!im) return;
    const s = Math.max(W * 1.22 / im.naturalWidth, H * 1.08 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, k = clamp(v.st.x / c.gateX, 0, 1);
    g.drawImage(im, -(w - W) * k, -(h - H) * (0.5 + (camY - MID) * -0.6), w, h);
    for (let i = 0; i < 16; i++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i)) + i)), x = ((hash(i) * 1.3 * W - v.st.x * v.unit * 0.03) % (W + 40) + W + 40) % (W + 40) - 20, y = hash(i + 50) * H * 0.62, r = (1.2 + 1.8 * hash(i + 7)) * a; g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - r * 3); g.lineTo(x + r * 0.7, y - r * 0.7); g.lineTo(x + r * 3, y); g.lineTo(x + r * 0.7, y + r * 0.7); g.lineTo(x, y + r * 3); g.lineTo(x - r * 0.7, y + r * 0.7); g.lineTo(x - r * 3, y); g.lineTo(x - r * 0.7, y - r * 0.7); g.fill(); } g.globalAlpha = 1;
  }
  function walls(a, b) {
    const im = ok('k-wall'); if (!im) return; const w = C * im.naturalWidth / im.naturalHeight, top = Y(C), h = Y(0) - top;
    for (const [p, q] of pieces(a, b, OPEN)) {
      g.save(); g.beginPath(); g.rect(X(p), top - 2, X(q) - X(p), h + 4); g.clip();
      for (let k = Math.floor(p / w); k * w < q; k++) { const x = Math.floor(X(k * w)), x2 = Math.floor(X((k + 1) * w)); g.drawImage(im, x, top, x2 - x + 1, h);
        const cx = X((k + 0.5) * w), cy = top + h * 0.5, R = h * 0.33; g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = 'rgba(190,225,255,.07)'; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = R * 0.16; g.beginPath(); g.moveTo(cx - R, cy + R * 0.25); g.lineTo(cx + R * 0.25, cy - R); g.stroke(); g.lineWidth = R * 0.07; g.beginPath(); g.moveTo(cx - R * 0.7, cy + R * 0.5); g.lineTo(cx + R * 0.5, cy - R * 0.7); g.stroke(); g.restore(); }
      // 벽이 멀리 있어 보이게 위아래로 옅은 그늘
      const sh = g.createLinearGradient(0, top, 0, top + h); sh.addColorStop(0, 'rgba(24,14,70,.5)'); sh.addColorStop(0.16, 'rgba(24,14,70,.12)'); sh.addColorStop(0.84, 'rgba(24,14,70,.12)'); sh.addColorStop(1, 'rgba(24,14,70,.5)'); g.fillStyle = sh; g.fillRect(X(p), top, X(q) - X(p), h); g.restore();
    }
  }
  const glassLine = (x0, y0, x1, y1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  // 큰 유리방: 벽 대신 커다란 유리 통. 금테 갈빗대 사이로 우주가 다 보임
  function rooms() {
    for (const r of c.rooms) {
      if (X(r.x1) < -40 || X(r.x0) > v.W + 40) continue; const u = v.unit, x0 = X(r.x0), x1 = X(r.x1), y0 = Y(r.y1), y1 = Y(r.y0), n = Math.max(3, Math.round((r.x1 - r.x0) / 0.95)), w = (x1 - x0) / n;
      g.save(); rr(x0, y0, x1 - x0, y1 - y0, u * 0.2); const gl = g.createLinearGradient(0, y0, 0, y1); gl.addColorStop(0, 'rgba(170,225,255,.3)'); gl.addColorStop(0.25, 'rgba(170,225,255,.05)'); gl.addColorStop(0.8, 'rgba(170,225,255,.05)'); gl.addColorStop(1, 'rgba(170,225,255,.26)'); g.fillStyle = gl; g.fill(); g.clip();
      for (let i = 0; i < n; i++) { const a = x0 + i * w; glassLine(a + w * 0.18, y1 - u * 0.12, a + w * 0.62, y0 + u * 0.1, u * 0.055, 'rgba(255,255,255,.1)'); glassLine(a + w * 0.36, y1 - u * 0.12, a + w * 0.8, y0 + u * 0.1, u * 0.02, 'rgba(255,255,255,.13)'); }
      for (let i = 1; i < n; i++) for (const [lw, col] of [[u * 0.036, INK], [u * 0.022, '#c98f22'], [u * 0.009, PALE]]) glassLine(x0 + i * w, y0, x0 + i * w, y1, lw, col);
      g.restore();
      for (const [lw, col] of [[u * 0.075, INK], [u * 0.05, GOLD], [u * 0.016, PALE]]) { rr(x0, y0, x1 - x0, y1 - y0, u * 0.2); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); }
    }
  }
  function slab(a, b, side) {      // 바닥 띠(side 1이면 뒤집어 천장)
    const im = ok('k-floor'); if (!im) return; const u = v.unit, h = TILE * u * im.naturalHeight / im.naturalWidth, base = side ? Y(C) : Y(0), dir = side ? -1 : 1;
    for (const [p, q] of pieces(a, b, [...OPEN, ...c.gaps.filter(z => z.side === side)])) {
      const xa = X(p), xb = X(q); g.save(); g.translate(0, base); g.scale(1, dir); g.beginPath(); g.rect(xa, -h * LINE - 2, xb - xa, h + 4); g.clip();
      for (let k = Math.floor(p / TILE); k * TILE < q; k++) { const x = Math.floor(X(k * TILE)), x2 = Math.floor(X((k + 1) * TILE)); g.drawImage(im, x, -h * LINE, x2 - x + 1, h); }
      // 바깥쪽으로 갈수록 어두워지고, 맨 끝은 금테로 마감
      const e = h * (1 - LINE), sh = g.createLinearGradient(0, h * 0.3, 0, e); sh.addColorStop(0, 'rgba(14,8,46,0)'); sh.addColorStop(1, 'rgba(14,8,46,.62)'); g.fillStyle = sh; g.fillRect(xa, h * 0.3, xb - xa, e);
      for (const [y, lw, col] of [[e - u * 0.02, u * 0.07, INK], [e - u * 0.02, u * 0.045, GOLD], [e - u * 0.03, u * 0.012, PALE]]) glassLine(xa - u, y, xb + u, y, lw, col);
      g.restore();
      // 끊긴 옆면: 둥근 금기둥으로 마감
      for (const [x, s] of [[xa, 1], [xb, -1]]) { if (x < -u || x > v.W + u || (x === xa && p === a) || (x === xb && q === b)) continue; g.save(); g.translate(x + s * u * 0.022, base); g.scale(1, dir); rr(-u * 0.034, -h * LINE - u * 0.012, u * 0.068, e + u * 0.03, u * 0.03); const gr = g.createLinearGradient(-u * 0.034, 0, u * 0.034, 0); gr.addColorStop(0, '#b97a17'); gr.addColorStop(0.35, '#ffe08a'); gr.addColorStop(1, '#c98f22'); g.fillStyle = gr; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2, u * 0.008); g.stroke(); g.restore(); }
    }
    for (const z of c.gaps) if (z.side === side && X(z.x1) > -9 && X(z.x0) < v.W + 9) {          // 유리 자리: 바닥이 없는 대신 밖이 보이는 유리
      const xa = X(z.x0), w = X(z.x1) - xa, th = u * 0.085; g.save(); g.translate(0, base); g.scale(1, dir); g.fillStyle = 'rgba(160,220,255,.26)'; g.fillRect(xa, th * 0.5, w, th); glassLine(xa, th * 0.5, xa + w, th * 0.5, u * 0.012, 'rgba(255,255,255,.75)'); glassLine(xa, th * 1.5, xa + w, th * 1.5, u * 0.008, 'rgba(200,235,255,.55)');
      for (let x = xa + u * 0.1; x < xa + w - u * 0.06; x += u * 0.27) glassLine(x, th * 1.25, x + u * 0.05, th * 0.75, u * 0.01, 'rgba(255,255,255,.6)'); g.restore();
    }
  }
  function arc(x0, y0, x1, y1, k, w) { g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < 6; i++) g.lineTo(x0 + (x1 - x0) * i / 6 + (hash(Math.floor(t * 18) + i * 7 + k) - 0.5) * w, y0 + (y1 - y0) * i / 6 + (hash(Math.floor(t * 18) + i * 13 + k) - 0.5) * w); g.lineTo(x1, y1); g.strokeStyle = 'rgba(120,210,255,.55)'; g.lineWidth = v.unit * 0.022; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = v.unit * 0.008; g.stroke(); }
  function cargo() {
    for (const b of c.blocks) { const n = Math.round((b.x1 - b.x0) / b.h), w = (b.x1 - b.x0) / n; if (X(b.x1) < 0 || X(b.x0) > v.W) continue; for (let i = 0; i < n; i++) pic('k-box', b.x0 + (i + 0.5) * w, b.side ? C - b.h / 2 : b.h / 2, b.h + 0.012, { w: w + 0.006, flipY: !!b.side }); const y = b.side ? Y(C) : Y(0), d = b.side ? 1 : -1, u = v.unit; for (const x of [b.x0 + 0.03, b.x1 - 0.03]) { g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = u * 0.008; rr(X(x) - u * 0.03, Math.min(y, y + d * u * 0.05), u * 0.06, u * 0.05, u * 0.012); g.fill(); g.stroke(); } }
    v.st.sta.boxes.forEach((b, i) => {
      const p = c.pushes[i], u = v.unit; if (X(b.x) < -u || X(b.x) > v.W + u * 1.4 && X(p.to) > v.W + u) return;
      // 받침 자리: 도착할 곳의 금테 걸쇠
      for (const y of [0, C]) { const k = y ? 1 : -1; g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = u * 0.009; rr(X(p.to + STA.box / 2) - u * 0.02, Y(y) + (k < 0 ? -u * 0.16 : 0), u * 0.07, u * 0.16, u * 0.02); g.fill(); g.stroke(); }
      if (b.v) { g.globalAlpha = 0.8; for (let k = 0; k < 6; k++) { const y = 0.12 + k * 0.14, L = 0.25 + 0.35 * hash(k + Math.floor(t * 9)); glassLine(X(b.x - 0.5), Y(y), X(b.x - 0.5 - L), Y(y), u * 0.012, 'rgba(255,255,255,.75)'); } g.globalAlpha = 1; }
      const q = b.done ? 0 : 1; pic('k-box', b.x, MID + Math.sin(t * 1.7 + i) * 0.006 * q, STA.box, { w: STA.box, rot: Math.sin(t * 1.3 + i) * 0.006 * q });
      if (!b.v && !b.done && b.x - v.st.x < 1.6) { const k = 0.5 + 0.5 * Math.sin(t * 5); big(X(b.x - 0.08 + k * 0.05), Y(MID), 0, u * 0.17, 0.95); }     // 밀 쪽 화살표
    });
  }
  function big(x, y, a, s, al = 1, col = '#ffd84a') { g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(s, 0); g.lineTo(s * 0.2, -s * 0.62); g.lineTo(s * 0.2, -s * 0.27); g.lineTo(-s * 0.8, -s * 0.27); g.lineTo(-s * 0.8, s * 0.27); g.lineTo(s * 0.2, s * 0.27); g.lineTo(s * 0.2, s * 0.62); g.closePath(); g.lineJoin = 'round'; g.lineWidth = s * 0.26; g.strokeStyle = INK; g.stroke(); g.fillStyle = col; g.fill(); g.restore(); }
  function hazards() {
    const u = v.unit; v.st.hazards.forEach((h, i) => {
      if (X(h.x) < -u || X(h.x) > v.W + u) return;
      if (h.kind === 'zap') { const w = 0.3, H = w * 120 / 254, y = h.side ? C : 0; pic('k-zap', h.x, y + (h.side ? 0.012 : -0.012), H, { flipY: !!h.side, ay: 0.32 }); const d = h.side ? 1 : -1, y0 = Y(y); g.save(); const gl = g.createRadialGradient(X(h.x), y0, 0, X(h.x), y0, u * 0.2); gl.addColorStop(0, `rgba(130,215,255,${0.5 + 0.2 * Math.sin(t * 17)})`); gl.addColorStop(1, 'rgba(130,215,255,0)'); g.fillStyle = gl; g.fillRect(X(h.x) - u * 0.2, y0 - u * 0.2, u * 0.4, u * 0.4); arc(X(h.x - 0.1), y0, X(h.x + 0.03), y0 + d * u * 0.075, i, u * 0.045); arc(X(h.x + 0.1), y0, X(h.x - 0.04), y0 + d * u * 0.06, i + 5, u * 0.045); g.restore(); return; }
      if (h.gone) { const k = (v.st.t - h.goneT) / 0.9; if (k < 1) pic('k-bot', h.x + k * 1.5, botY(h, h.goneT) + k * 0.12, 0.2, { rot: k * 9 }); return; }
      g.setLineDash([u * 0.012, u * 0.05]); glassLine(X(h.x), Y(h.y + h.amp), X(h.x), Y(h.y - h.amp), u * 0.014, 'rgba(255,120,120,.7)'); g.setLineDash([]);
      pic('k-bot', h.x, botY(h, v.st.t), 0.21, { rot: Math.sin(t * 2.2 + i) * 0.35 });
    });
  }
  function rings() {
    const s = v.st.sta, u = v.unit; c.rooms.forEach((r, ri) => { if (X(r.x1) < 0 || X(r.x0) > v.W) return; r.rings.forEach((q, i) => {
      const x = X(q.x + 0.077), y = Y(q.y + 0.155), next = s.room === ri && i === s.ring + 1; for (const [lw, col] of [[u * 0.022, INK], [u * 0.011, '#cfd8ff']]) glassLine(x, y - u * 0.1, x, Y(r.y1) + u * 0.02, lw, col);
      if (next) { const k = 0.5 + 0.5 * Math.sin(t * 5), gl = g.createRadialGradient(x, y, 0, x, y, u * 0.2); gl.addColorStop(0, `rgba(255,230,120,${0.5 + 0.35 * k})`); gl.addColorStop(1, 'rgba(255,220,90,0)'); g.fillStyle = gl; g.fillRect(x - u * 0.2, y - u * 0.2, u * 0.4, u * 0.4); }
      pic('k-ring', q.x + 0.077, q.y + 0.155, 0.19, { ay: 0.68 }); }); });
  }
  function toysDraw() { for (const o of toys) if (X(o.x) > -80 && X(o.x) < v.W + 80) pic(o.n, o.x, o.y + Math.sin(t * 1.1 + o.p) * 0.012, o.s, { rot: Math.sin(o.a) * (o.va || 1) * 0.6 + (o.r || 0) }); }
  // 떠나온 곳에서 지금까지 온 길: 휘지 않는 곧은 점선
  function trail() { const s = v.st.sta; if (!s.trail || !['fly', 'glide', 'back'].includes(s.mode)) return; const u = v.unit; g.setLineDash([u * 0.004, u * 0.05]); glassLine(X(s.trail.x), Y(s.trail.y), X(v.st.x), Y(s.cy), u * 0.02, 'rgba(255,240,170,.95)'); g.setLineDash([]); }
  function aim() {
    const s = v.st.sta; if (s.mode !== 'ring') return; const to = targetOf(c, v.st), u = v.unit, good = Math.abs(s.aim - to.a) < to.tol, x = X(v.st.x), y = Y(s.cy), a = -s.aim, col = good ? '#8dff7a' : '#ffd84a', L = u * (good ? 0.95 : 0.7);
    g.setLineDash([u * 0.004, u * 0.045]); glassLine(x + Math.cos(a) * u * 0.24, y + Math.sin(a) * u * 0.24, x + Math.cos(a) * L, y + Math.sin(a) * L, u * 0.02, good ? 'rgba(190,255,170,.95)' : 'rgba(255,240,170,.75)'); g.setLineDash([]);
    big(x + Math.cos(a) * u * 0.33, y + Math.sin(a) * u * 0.33, a, u * (good ? 0.125 : 0.105), 1, col);
  }
  const sheet = (f, x, y, dir, rot = 0) => { const im = ok('hero-anim'); if (!im) return; const k = K * v.unit; g.save(); g.translate(x, y); g.scale(1, dir); if (rot) { g.translate(0, -0.17 * v.unit); g.rotate(rot); g.translate(0, 0.17 * v.unit); } g.drawImage(im, (f % 4) * CELL.w, Math.floor(f / 4) * CELL.h, CELL.w, CELL.h, -CELL.ax * k, -CELL.base * k, CELL.w * k, CELL.h * k); g.restore(); };
  const pose = (n, x, y, { rot = 0, fx = 1, dir = 1, foot = false, k = 1 } = {}) => { const im = ok(n); if (!im) return; const q = K * v.unit * k, w = im.naturalWidth * q, h = im.naturalHeight * q; g.save(); g.translate(x, y); g.scale(fx, dir); if (rot) g.rotate(rot); g.drawImage(im, -w / 2, foot ? -h : -h / 2, w, h); g.restore(); };
  function heroDraw() {
    const st = v.st, s = st.sta, u = v.unit, x = X(st.x), y = Y(s.cy), dir = s.side ? -1 : 1, foot = y + dir * STA.r * u; if (st.bumpT > 0 && s.mode !== 'knock' && Math.floor(st.t * 12) % 2) return;
    const box = s.boxes.find(b => !b.done && !b.v && b.x > st.x && b.x - st.x < 0.62);
    if (s.mode === 'knock') return pose('hero-bump', x, y, { rot: -0.25 - s.mt * 0.5, dir });
    if (s.mode === 'push') return pose('hero-push', x + u * 0.03, foot, { foot: true, dir });
    if (s.mode === 'ring') { const sw = Math.sin(t * 2.3) * 0.07 + (s.mt < 0.4 ? (0.4 - s.mt) * 1.1 : 0), hx = 0.077 * u, hy = -0.145 * u; g.save(); g.translate(x + hx, y + hy); g.rotate(sw); pose('hero-hang', -hx, -hy); g.restore(); return; }
    if (s.mode === 'glide') { if (s.mt < 0.1 && s.ring >= 0) return pose('hero-hang', x, y, { rot: 0.3 }); return pose('hero-fly', x, y, { rot: -Math.atan2(s.vy, s.vx) * 0.85, k: 1.02 }); }
    if (s.mode === 'back') return pose('hero-bump', x, y, { rot: -t * 3.2 % 6.283 });
    if (s.mode === 'enter') return sheet(F.fall, x, y + STA.r * u, 1);
    if (s.mode === 'fly') {
      const up = s.vy > 0, goal = surfCy(c, up ? 1 : 0, st.x), left = Math.abs(goal - s.cy) / Math.max(0.1, Math.abs(s.vy)), from = up ? 1 : -1, to = -from;
      if (s.trail && s.mt < 0.13) return sheet(s.mt < 0.05 ? F.crouch : F.off, x, y + from * STA.r * u, from);
      if (left < 0.13 || !s.trail) return sheet(left < 0.05 ? F.crouch : F.fall, x, y + to * STA.r * u, to);
      return pose('hero-fly', x, y, { rot: -Math.atan2(s.vy, s.vx) * 0.8, k: 1.02 });
    }
    if (box && st.blocked) return pose('hero-stand', x, foot, { foot: true, dir });
    if (s.air) return pose('hero-fly', x, y + Math.sin(t * 3) * u * 0.008, { rot: 0.02 * Math.sin(t * 2), dir, k: 1.02 });      // 바닥 없는 곳: 가던 대로 쭉
    const a = hero.state; sheet(s.landT < 0.07 ? F.land : s.landT < 0.13 ? F.up : F.run[Math.floor(a.phase * 8) % 8], x, foot, dir);
    if (s.landT < 0.3) { const k = s.landT / 0.3; g.globalAlpha = 1 - k; for (const m of [1, 0.62]) { g.beginPath(); g.ellipse(x, foot, u * 0.17 * m * (0.4 + k), u * 0.045 * m * (0.4 + k), 0, 0, 7); g.strokeStyle = m === 1 ? '#7fd8ff' : '#fff'; g.lineWidth = u * 0.012; g.stroke(); } g.globalAlpha = 1; }
  }
  function door() {      // 관문: 우주선이 붙을 큰 문
    const x = X(c.gateX + 0.62), y = Y(MID), R = v.unit * 0.4; if (x > v.W + R * 1.3 || x < -R) return; const ring = (r, col, lw) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); };
    g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#2b2a72'; g.fill(); ring(R, INK, R * 0.26); ring(R, GOLD, R * 0.19); ring(R, PALE, R * 0.04); g.save(); g.beginPath(); g.arc(x, y, R * 0.48, 0, 7); g.clip(); const im = ok('k-space'); if (im) g.drawImage(im, 300, 100, 700, 700, x - R * 0.5, y - R * 0.5, R, R); g.restore(); ring(R * 0.48, INK, R * 0.13); ring(R * 0.48, GOLD, R * 0.08);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; g.beginPath(); g.arc(x + Math.cos(a) * R * 0.74, y + Math.sin(a) * R * 0.74, R * 0.055, 0, 7); g.fillStyle = i % 2 === Math.floor(t * 2) % 2 ? '#8ff0ff' : '#4a63c4'; g.fill(); g.lineWidth = R * 0.02; g.strokeStyle = INK; g.stroke(); }
  }
  return {
    step(dt, st) {
      t += dt; const s = st.sta, inRoom = s.room >= 0; hero.step(dt, { ...st, onGround: s.mode === 'run' || s.mode === 'push', vy: 0 });
      zoom += ((inRoom ? 0.93 : 1) - zoom) * Math.min(1, dt * 2.5); camY += (MID + (s.cy - MID) * 0.1 - camY) * Math.min(1, dt * 3);
      for (const o of toys) {
        const dx = o.x - st.x, dy = o.y - s.cy; if (!o.hit && Math.abs(dx) < 0.13 + o.s / 2 && Math.abs(dy) < 0.13 + o.s / 2 && s.mode !== 'ring') { o.hit = true; o.vx = 0.34 + 0.2 * hash(o.p); o.vy = clamp(dy * 1.6 + (s.mode === 'fly' ? s.vy * 0.25 : 0), -0.3, 0.3); o.vr = (hash(o.p + 3) - 0.5) * 5; spark(o.x, o.y, 5, '#fff', 0.25, 0.008); }
        if (o.hit) { o.x += o.vx * dt; o.y += o.vy * dt; o.r = (o.r || 0) + o.vr * dt; if (o.y > o.y1 || o.y < o.y0) { o.y = clamp(o.y, o.y0, o.y1); o.vy *= -1; } } else o.a += dt * 0.9;      // 한 번 밀리면 곧게 계속 감
      }
      for (const p of sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; } for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].t > sparks[i].L) sparks.splice(i, 1);
      st.sta.boxes.forEach(b => { if (b.v && Math.random() < 0.4) spark(b.x - 0.45, Math.random() * C, 1, '#bfe8ff', 0.1, 0.008); });
    },
    event(ev, st) {
      const s = st.sta, y = s.cy; if (ev === 'mag') spark(st.x, y + (s.side ? 1 : -1) * STA.r, 7, '#8fe0ff', 0.45); if (ev === 'kickoff') spark(st.x, y, 9, '#ffe9a0', 0.4); if (ev === 'glass') spark(st.x, y + Math.sign(y - MID) * STA.r, 14, '#e6f7ff', 0.5); if (ev === 'grab') spark(st.x + 0.08, y + 0.15, 16, '#ffd84a', 0.5);
      if (ev === 'zapped') spark(st.x, y, 16, '#8fd8ff', 0.7); if (ev === 'smash') { const h = st.hazards.find(h => h.gone && st.t - h.goneT < 0.05); if (h) spark(h.x, botY(h, h.goneT), 18, '#ffb43a', 0.9, 0.016); } if (ev === 'boxdock') { const i = s.boxes.findIndex(b => b.done && Math.abs(b.x - st.x) < 9), b = s.boxes.filter(b => b.done).pop(); if (b) for (const q of [0.05, C - 0.05]) spark(b.x + 0.43, q, 12, '#ffd84a', 0.6); }
    },
    // 화면 맞춤: 바닥~천장이 가운데 오고, 앞이 넉넉히 보이게
    view(W, H, portrait, st) { const unit = (portrait ? W / 1.72 : Math.min(H / 1.3, W / 2.12)) * zoom, want = W * (portrait ? 0.27 : 0.3); off = off === null || Math.abs(off - want) > W * 0.4 ? want : off + (want - off) * 0.1; v = { W, H, st, unit, sx: off, cy: H * (portrait ? 0.48 : 0.5) }; return { toX: X, yOf: Y, unit, heroSX: off }; },
    back() { const a = v.st.x - v.sx / v.unit - 0.1, b = v.st.x + (v.W - v.sx) / v.unit + 0.1; back(); walls(a, b); door(); rooms(); toysDraw(); slab(a, b, 0); slab(a, b, 1); cargo(); hazards(); rings(); trail(); aim(); },
    front() { heroDraw(); for (const p of sparks) { g.globalAlpha = 1 - p.t / p.L; g.fillStyle = p.col; g.beginPath(); g.arc(X(p.x), Y(p.y), v.unit * p.r, 0, 7); g.fill(); } g.globalAlpha = 1; },
    // 지금 손가락으로 톡 하면 좋을 때 보여 줄 말
    tip(st) { const s = st.sta; if (s.mode === 'ring') { const q = targetOf(c, st); return s.mt > 0.4 && Math.abs(s.aim - q.a) < q.tol ? '지금!' : null; } if (st.blocked && st.blockedT > 0.4) return '톡!'; const z = st.hazards.find((h, i) => !st.cleared[i] && h.kind === 'zap' && h.side === s.side && h.x > st.x && h.x - st.x < 0.75); return s.mode === 'run' && !s.air && z && z === st.hazards[0] ? '톡!' : null; },
  };
}
