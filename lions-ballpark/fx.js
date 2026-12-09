// 폭죽과 꽃가루(캔버스 한 장)
const COLORS = ['#2F7CE0', '#FFFFFF', '#5BB0FF', '#FFD23F', '#0754A8'];
const GOLD = ['#FFD23F', '#FFB534', '#FFF1B8'];
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

function tick(f) { let d = false; const go = () => { if (!d) { d = true; f(); } }; if (!document.hidden) requestAnimationFrame(go); setTimeout(go, 34); }

function prep(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { c, w, h };
}

function run(canvas, total, spawn, step) {
  const { c, w, h } = prep(canvas);
  const parts = [];
  return new Promise(res => {
    const t0 = performance.now();
    const loop = () => {
      const now = performance.now(), t = (now - t0) / total;
      spawn(t, parts, w, h);
      c.clearRect(0, 0, w, h);
      for (const p of parts) step(p, c);
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
      if (t < 1 || parts.length) { if (t > 1.6) { c.clearRect(0, 0, w, h); res(); return; } tick(loop); }
      else { c.clearRect(0, 0, w, h); res(); }
    };
    loop();
  });
}

// 홈런 폭죽: bursts번 터짐. big이면 더 많고 금색.
export function fireworks(canvas, { bursts = 3, big = false, fast = false, onBurst } = {}) {
  const total = (fast ? 0.1 : 1) * (big ? 4000 : 2800) * (reduced() ? 0.4 : 1);
  const n = reduced() ? Math.min(bursts, 2) : bursts;
  const at = Array.from({ length: n }, (_, i) => (i / n) * 0.7);
  let fired = 0;
  return run(canvas, total, (t, parts, w, h) => {
    while (fired < n && t >= at[fired]) {
      const x = w * (0.2 + Math.random() * 0.6), y = h * (0.18 + Math.random() * 0.3);
      const pal = big && fired % 2 ? GOLD : COLORS;
      const cnt = (reduced() ? 30 : big ? 110 : 80);
      for (let i = 0; i < cnt; i++) {
        const a = Math.random() * Math.PI * 2, v = (big ? 5 : 4) * (0.4 + Math.random() * 0.8) * Math.min(w, h) / 500;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: 0.012 + Math.random() * 0.012, col: pal[i % pal.length], r: big ? 3.2 : 2.6 });
      }
      fired++; if (onBurst) onBurst(fired);
    }
  }, (p, c) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.vx *= 0.985; p.vy *= 0.985; p.life -= p.decay * (fast ? 6 : 1);
    c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  });
}

// 삼성 승리 꽃가루
export function confettiRain(canvas, { fast = false } = {}) {
  const total = (fast ? 0.1 : 1) * (reduced() ? 1200 : 3500);
  let made = false;
  return run(canvas, total, (t, parts, w, h) => {
    if (made) return; made = true;
    const cnt = reduced() ? 40 : 160;
    for (let i = 0; i < cnt; i++) parts.push({ x: Math.random() * w, y: -Math.random() * h * 0.6, vx: (Math.random() - 0.5) * 1.5, vy: 1.5 + Math.random() * 2.5, rot: Math.random() * 6, life: 1, decay: 0.004, col: COLORS.concat(GOLD)[i % 8], w: 8, h: 14 });
  }, (p, c) => {
    p.x += p.vx; p.y += p.vy; p.rot += 0.1; p.life -= p.decay * (fast ? 10 : 1);
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); c.fillStyle = p.col;
    c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot))); c.restore();
  });
}
