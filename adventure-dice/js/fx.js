// 이펙트 엔진: 파티클, 화면 흔들림, 번쩍임, 빛 고리, 확대 카메라, 폭죽.
// 월드 좌표(1440x1000)에서 동작. draw()는 카메라 변환 안에서, drawOverlay()는 화면 좌표에서 부른다.
import { W, H } from './layout.js';
export const MAX_PARTICLES = 1500;

const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function createFx({ rng = Math.random } = {}) {
  let parts = [], rings = [], timers = [], banners = [], texts = [], beacons = [];
  let shakeP = 0, shakeT = 0, shakeD = 1, sx = 0, sy = 0;
  let flashC = null, flashT = 0, flashD = 1;
  const cam = { x: W / 2, y: H / 2, scale: 1 };
  let tween = null;

  function burst(x, y, o = {}) {
    const { count = 40, colors = ['#fff'], speed = 300, life = 1, gravity = 0, glow = true, shape = 'spark', size = 5, spread = Math.PI * 2, angle = 0 } = o;
    for (let i = 0; i < count; i++) {
      const a = angle + (rng() - 0.5) * spread, v = speed * (0.35 + 0.65 * rng());
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + 0.4 * rng()), age: 0,
        color: colors[Math.floor(rng() * colors.length)], gravity, glow, shape, size: size * (0.6 + 0.8 * rng()), spin: rng() * 6 });
    }
    if (parts.length > MAX_PARTICLES) parts = parts.slice(parts.length - MAX_PARTICLES);
  }
  const shake = (power, dur) => { shakeP = Math.max(shakeP, power); shakeT = dur; shakeD = dur; };
  const flash = (color, dur) => { flashC = color; flashT = dur; flashD = dur; };
  const glowRing = (x, y, color, { r0 = 10, r1 = 160, dur = 0.6, width = 10 } = {}) => rings.push({ x, y, color, r0, r1, dur, age: 0, width });
  function zoomTo(x, y, scale, dur) {
    const s = Math.max(1, scale);
    const hw = W / 2 / s, hh = H / 2 / s;
    tween = { from: { ...cam }, to: { x: Math.min(W - hw, Math.max(hw, x)), y: Math.min(H - hh, Math.max(hh, y)), scale: s }, t: 0, dur };
  }
  const resetCamera = () => { tween = null; Object.assign(cam, { x: W / 2, y: H / 2, scale: 1 }); };
  const zoomOut = dur => { tween = { from: { ...cam }, to: { x: W / 2, y: H / 2, scale: 1 }, t: 0, dur }; };
  const after = (sec, fn) => timers.push({ sec, fn });
  // 화면 가운데 큰 아이콘 쾅: 빛줄기 + 탄성 확대 (화면 좌표에 그림)
  const banner = (img, color, dur = 1.25, caption = '') => { if (img) banners.push({ img, color, dur, age: 0, caption }); };
  // 월드 좌표 글자(칸 번호, 1 2 3, -2 같은 것): 튀어나왔다가 위로 살짝 떠오르며 사라진다
  const text = (x, y, str, { color = '#fff', size = 64, dur = 1.2, stroke = '#000' } = {}) => texts.push({ x, y, str, color, size, dur, stroke, age: 0 });
  // 도착할 칸에 세우는 빛기둥
  const beacon = (x, y, color, dur = 1.5) => beacons.push({ x, y, color, dur, age: 0 });
  function fireworks(n = 7) {
    const cols = [['#ff4b4b', '#ffd23f'], ['#3d8bff', '#9ff'], ['#2fd37a', '#eaffb0'], ['#b06bff', '#ffc4ff'], ['#ff9330', '#fff3a0']];
    for (let i = 0; i < n; i++) after(i * 0.28, () => {
      const x = 200 + rng() * (W - 400), y = 150 + rng() * 400, c = cols[i % cols.length];
      burst(x, y, { count: 90, colors: c, speed: 420, life: 1.4, gravity: 260, shape: 'star', size: 5 });
      glowRing(x, y, c[0], { r1: 220, dur: 0.7, width: 6 });
    });
  }

  function update(dt) {
    for (const t of timers) t.sec -= dt;
    const due = timers.filter(t => t.sec <= 0); timers = timers.filter(t => t.sec > 0);
    due.forEach(t => t.fn());
    for (const p of parts) {
      p.age += dt; p.vy += p.gravity * dt;
      const drag = p.shape === 'dust' ? 0.9 : 0.97;
      p.vx *= Math.pow(drag, dt * 60); p.vy *= Math.pow(drag, dt * 60);
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    parts = parts.filter(p => p.age < p.life);
    for (const t of texts) t.age += dt; texts = texts.filter(t => t.age < t.dur);
    for (const b of beacons) b.age += dt; beacons = beacons.filter(b => b.age < b.dur);
    for (const bn of banners) bn.age += dt;
    banners = banners.filter(bn => bn.age < bn.dur);
    for (const r of rings) r.age += dt;
    rings = rings.filter(r => r.age < r.dur);
    if (shakeT > 0) {
      shakeT = Math.max(0, shakeT - dt);
      const k = shakeP * (shakeT / shakeD);
      sx = shakeT > 0 ? (rng() * 2 - 1) * k : 0; sy = shakeT > 0 ? (rng() * 2 - 1) * k : 0;
      if (!shakeT) shakeP = 0;
    }
    if (flashT > 0) flashT = Math.max(0, flashT - dt);
    if (tween) {
      tween.t = Math.min(tween.dur, tween.t + dt);
      const k = tween.dur ? ease(tween.t / tween.dur) : 1;
      for (const key of ['x', 'y', 'scale']) cam[key] = tween.from[key] + (tween.to[key] - tween.from[key]) * k;
      if (tween.t >= tween.dur) { Object.assign(cam, tween.to); tween = null; }
    }
  }

  function draw(ctx) {
    ctx.save();
    for (const b of beacons) {
      const k = b.age / b.dur, a = Math.min(1, b.age / 0.2) * (k > 0.8 ? (1 - k) / 0.2 : 1);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.75 + 0.25 * Math.sin(b.age * 12));
      const g = ctx.createLinearGradient(0, b.y - 340, 0, b.y);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, b.color); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b.x - 18, b.y - 340); ctx.lineTo(b.x + 18, b.y - 340); ctx.lineTo(b.x + 44, b.y); ctx.lineTo(b.x - 44, b.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = b.color; ctx.lineWidth = 8; ctx.shadowColor = b.color; ctx.shadowBlur = 24;
      for (const ph of [0, 0.5]) { const rr = 30 + ((b.age * 1.4 + ph) % 1) * 60; ctx.globalAlpha = a * (1 - ((b.age * 1.4 + ph) % 1)); ctx.beginPath(); ctx.ellipse(b.x, b.y, rr, rr * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.shadowBlur = 0;
    }
    for (const r of rings) {
      const k = r.age / r.dur, rad = r.r0 + (r.r1 - r.r0) * ease(k);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = r.color; ctx.lineWidth = r.width * (1 - k * 0.6);
      ctx.shadowColor = r.color; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.shadowBlur = 0;
    for (const p of parts) {
      const k = p.age / p.life, a = 1 - k;
      ctx.globalCompositeOperation = p.glow ? 'lighter' : 'source-over';
      ctx.globalAlpha = p.shape === 'dust' ? a * 0.6 : a;
      ctx.fillStyle = p.color;
      const s = p.size * (p.shape === 'ember' ? a : 1) * (p.shape === 'dust' ? 1 + k * 3 : 1);
      if (p.shape === 'spark') {
        ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
      } else if (p.shape === 'star') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin + p.age * 4); ctx.beginPath();
        for (let i = 0; i < 8; i++) { const rr = i % 2 ? s * 0.4 : s * 1.3, aa = i * Math.PI / 4; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    drawTexts(ctx);
  }
  function drawTexts(ctx) {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const t of texts) {
      const k = t.age / t.dur, pop = t.age < 0.18 ? 0.4 + 0.8 * (t.age / 0.18) : 1.2 - 0.2 * Math.min(1, (t.age - 0.18) / 0.2);
      ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
      ctx.font = `900 ${Math.round(t.size * pop)}px Surround, system-ui, sans-serif`;
      const y = t.y - k * 30;
      ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(6, t.size / 7); ctx.strokeStyle = t.stroke; ctx.strokeText(t.str, t.x, y);
      ctx.shadowColor = t.color; ctx.shadowBlur = 18; ctx.fillStyle = t.color; ctx.fillText(t.str, t.x, y); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
  function drawOverlay(ctx, w, h) {
    for (const bn of banners) {
      const k = bn.age / bn.dur, cx = w * 0.42, cy = h * 0.27;
      const inK = Math.min(1, bn.age / 0.25), outK = k > 0.75 ? (1 - k) / 0.25 : 1;
      const sc = (inK < 1 ? 1.5 * Math.sin(inK * Math.PI / 2) * (1 + 0.25 * Math.sin(inK * Math.PI)) : 1.5 - 0.1 * (k - 0.2)) * outK;
      ctx.save(); ctx.globalAlpha = 0.55 * outK; ctx.fillStyle = '#000';
      const vg = ctx.createRadialGradient(cx, cy, 50, cx, cy, w * 0.6); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * outK; ctx.translate(cx, cy); ctx.rotate(bn.age * 0.8);
      for (let i = 0; i < 14; i++) {
        ctx.rotate(Math.PI * 2 / 14); const g = ctx.createLinearGradient(0, 0, 520, 0); g.addColorStop(0, bn.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(520, -60); ctx.lineTo(520, 60); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.shadowColor = bn.color; ctx.shadowBlur = 40;
      const S = 190 / Math.max(bn.img.width, bn.img.height);
      ctx.drawImage(bn.img, -bn.img.width * S / 2, -bn.img.height * S / 2, bn.img.width * S, bn.img.height * S); ctx.restore();
      if (bn.caption) {
        ctx.save(); ctx.globalAlpha = outK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const cs = Math.min(1, bn.age / 0.25);
        let fs = Math.round(68 * (0.6 + 0.4 * cs));
        ctx.font = `900 ${fs}px Surround, system-ui, sans-serif`;
        const maxW = 2 * Math.min(cx - 30, 1180 - cx);   // 오른쪽 HUD를 넘지 않게
        const tw = ctx.measureText(bn.caption).width;
        if (tw > maxW) { fs = Math.floor(fs * maxW / tw); ctx.font = `900 ${fs}px Surround, system-ui, sans-serif`; }
        ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#1a0b00'; ctx.strokeText(bn.caption, cx, cy + 175);
        ctx.shadowColor = bn.color; ctx.shadowBlur = 24; ctx.fillStyle = '#fff6d0'; ctx.fillText(bn.caption, cx, cy + 175); ctx.restore();
      }
    }
    if (flashT > 0 && flashC) {
      ctx.save(); ctx.globalAlpha = 0.75 * (flashT / flashD); ctx.fillStyle = flashC; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
  }

  return {
    burst, shake, flash, glowRing, zoomTo, zoomOut, resetCamera, fireworks, after, banner, text, beacon, update, draw, drawOverlay,
    camera: () => ({ ...cam, shakeX: sx, shakeY: sy }),
    count: () => parts.length,
    busy: () => banners.length > 0 || texts.length > 0 || beacons.length > 0 || parts.length > 0 || rings.length > 0 || shakeT > 0 || flashT > 0 || !!tween || timers.length > 0,
  };
}
