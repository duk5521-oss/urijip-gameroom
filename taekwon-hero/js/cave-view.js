// 스테이지 4 빛의 동굴 그리기: 거울과 빛줄기, 빛다리, 광산 수레와 레일, 굴러오는 바위, 종유석, 박쥐, 거미.
// 물리는 runner.js. 빛줄기와 레일은 코드로 그린다.
import { hazardY, STAL, BOULDER } from './runner.js';

export function createCave(g, img) {
  const dust = [];   // 바위, 종유석이 부서질 때 먼지
  function draw(name, cx, yBottom, h, { rot = 0, alpha = 1, flip = false, sx = 1, sy = 1 } = {}) {
    const im = img[name];
    if (!im || !im.complete || !im.naturalWidth) return 0;
    const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha *= alpha; g.translate(cx, yBottom - h / 2); if (rot) g.rotate(rot); g.scale(flip ? -sx : sx, sy);
    g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    return w;
  }
  function puff(x, y, n = 14, col = '#8a7f8f') {
    for (let k = 0; k < n; k++) { const a = Math.PI + Math.random() * Math.PI; dust.push({ x, y, vx: Math.cos(a) * (0.3 + Math.random() * 0.5), vy: -Math.sin(a) * (0.2 + Math.random() * 0.6), t: 0, col, r: 0.02 + Math.random() * 0.03 }); }
  }
  function step(dt) {
    for (const d of dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy -= 0.8 * dt; d.vx *= 0.97; }
    for (let i = dust.length - 1; i >= 0; i--) if (dust[i].t > 0.9) dust.splice(i, 1);
  }

  // 빛줄기: 겉은 넓고 흐린 빛, 속은 밝은 심
  function ray(pts, unit, k = 1, color = '#fff59d') {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    for (const [w, a, col] of [[0.06, 0.18, color], [0.03, 0.4, color], [0.012, 0.95, '#ffffff']]) {
      g.globalAlpha = a * k; g.strokeStyle = col; g.lineWidth = Math.max(2, unit * w);
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    }
    g.restore();
  }
  // 천장 수정(빛이 나오는 곳)
  function crystal(x, y, unit, t) {
    const r = unit * 0.06;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4);
    const rg = g.createRadialGradient(x, y, 2, x, y, r * 3); rg.addColorStop(0, '#fffde7'); rg.addColorStop(1, 'rgba(255,235,59,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r * 3, 0, 7); g.fill(); g.restore();
    g.save(); g.fillStyle = '#7fe7ff'; g.strokeStyle = '#123'; g.lineWidth = Math.max(2, unit * 0.006);
    g.beginPath(); g.moveTo(x - r, y - r * 1.4); g.lineTo(x + r, y - r * 1.4); g.lineTo(x + r * 0.6, y + r * 0.3); g.lineTo(x, y + r * 1.4); g.lineTo(x - r * 0.6, y + r * 0.3); g.closePath(); g.fill(); g.stroke(); g.restore();
  }

  function beams(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.beams.forEach((b, i) => {
      const s = st.beams[i];
      const xs = [b.src.x, ...b.mirrors.map(m => m.x), b.bridge.x1];
      if (toX(Math.max(...xs)) < -unit || toX(Math.min(...xs)) > W + unit) return;
      const src = [toX(b.src.x), yOf(b.src.y)];
      const mids = b.mirrors.map(m => [toX(m.x), yOf(m.y)]);
      const bridgeMid = [toX((b.bridge.x0 + b.bridge.x1) / 2), yOf(b.bridge.h)];
      // 수정 → 첫 거울은 늘 비춤. 켜진 거울까지 빛이 꺾여 이어짐
      const pts = [src, mids[0]];
      let k = 0;
      while (k < mids.length && s.lit[k]) { pts.push(k + 1 < mids.length ? mids[k + 1] : bridgeMid); k++; }
      ray(pts, unit, s.on ? 1 : 0.75);
      crystal(src[0], src[1], unit, st.t);
      // 빛다리: 반투명하게 빛나며 생겨남
      if (s.on) {
        const a = Math.min(1, s.t / 0.5), x0 = toX(b.bridge.x0), x1 = toX(b.bridge.x1), y = yOf(b.bridge.h);
        g.save(); g.globalAlpha = a;
        const lg = g.createLinearGradient(0, y - unit * 0.02, 0, y + unit * 0.05);
        lg.addColorStop(0, 'rgba(255,255,255,0.95)'); lg.addColorStop(1, 'rgba(120,220,255,0.35)');
        g.fillStyle = lg; g.fillRect(x0, y, (x1 - x0) * a, unit * 0.05);
        g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,245,157,0.35)'; g.fillRect(x0, y - unit * 0.03, (x1 - x0) * a, unit * 0.11);
        g.restore();
      }
      // 거울
      b.mirrors.forEach((m, j) => {
        const [mx, my] = mids[j], lit = s.lit[j];
        if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.fillStyle = '#fff59d'; g.beginPath(); g.arc(mx, my, unit * 0.09, 0, 7); g.fill(); g.restore(); }
        draw('mirror', mx, my + unit * 0.08, unit * 0.16, { rot: lit ? -0.35 : 0.2 });
        if (!lit && st.x < m.x && m.x - st.x < 1.2) {   // 아직 안 친 거울: 반짝반짝
          g.save(); g.globalAlpha = 0.5 + 0.5 * Math.sin(st.t * 8); g.strokeStyle = '#fff59d'; g.lineWidth = Math.max(2, unit * 0.008);
          g.beginPath(); g.arc(mx, my, unit * 0.1, 0, 7); g.stroke(); g.restore();
        }
      });
    });
  }

  // 레일(수레 구간 땅 위)과 끝 막이
  function rails(v, c, st) {
    if (!c.cart) return;
    const { toX, yOf, unit, W } = v;
    for (const s of c.ground) {
      const a = Math.max(s.x0, c.cart.x0 - 0.3), b = Math.min(s.x1, c.cart.x1 + 0.1);
      if (b <= a || toX(b) < 0 || toX(a) > W) continue;
      const y = yOf(s.h);
      const x0 = toX(a), x1 = toX(b), lw = Math.max(2, unit * 0.006); g.save(); g.lineCap = 'round';
      for (let x = Math.ceil(a / 0.1) * 0.1; x < b - 0.02; x += 0.1) {          // 침목
        const sx = toX(x); g.fillStyle = '#2b1a0c'; g.fillRect(sx - unit * 0.021, y - unit * 0.012, unit * 0.042, unit * 0.034); g.fillStyle = '#a5692f'; g.fillRect(sx - unit * 0.015, y - unit * 0.008, unit * 0.03, unit * 0.022); g.fillStyle = '#c98a4a'; g.fillRect(sx - unit * 0.015, y - unit * 0.008, unit * 0.03, unit * 0.006);
      }
      for (const [w, col, dy] of [[0.026, '#141020', 0], [0.016, '#8d9bb5', 0], [0.005, '#e6efff', -0.004]]) { g.strokeStyle = col; g.lineWidth = Math.max(lw * 0.5, unit * w); g.beginPath(); g.moveTo(x0, y - unit * (0.014 - dy)); g.lineTo(x1, y - unit * (0.014 - dy)); g.stroke(); }
      g.restore();
    }
    // 끝 막이(나무 버팀)와 좁은 통로 입구
    const ex = toX(c.cart.x1 + 0.12), gy = yOf(0.1);
    if (ex > -unit && ex < W + unit) {
      const post = (x, yT, yB, w, rot = 0) => { const im = img['g-post']; if (!im?.naturalWidth) return; g.save(); g.translate(x, (yT + yB) / 2); if (rot) g.rotate(rot); const L = yB - yT; g.drawImage(im, -w / 2, -L / 2, w, L); g.restore(); };
      const ax = toX(c.cart.x1 + 0.02);          // 갱도 문: 바위가 여기에 낌
      post(ax, gy - unit * 0.62, gy + unit * 0.01, unit * 0.085); post(ax + unit * 0.3, gy - unit * 0.62, gy + unit * 0.01, unit * 0.085);
      post(ax + unit * 0.15, gy - unit * 0.88, gy - unit * 0.36, unit * 0.09, Math.PI / 2);
      draw('lantern', ax + unit * 0.15, gy - unit * 0.45, unit * 0.13);
      post(ex, gy - unit * 0.13, gy + unit * 0.005, unit * 0.06);
    }
  }

  function cart(v, c, st, heroY) {
    if (!c.cart) return;
    const { toX, yOf, unit } = v;
    if (st.cart.on) draw('cart', toX(st.x), yOf(heroY) + unit * 0.03, unit * 0.16);
    else if (!st.cart.done) draw('cart', toX(c.cart.x0 + 0.05), yOf(0.1) + unit * 0.03, unit * 0.16);
    else draw('cart', toX(c.cart.x1 - 0.06), yOf(0.1) + unit * 0.02, unit * 0.16, { rot: 0.18 });
  }

  // 바위: 클수록 가까움. 굴러가며 돌고, 먼지를 튀김
  let lastBx = null, rot = 0;
  function boulder(v, c, st) {
    if (!st.boulder) return;
    const { toX, yOf, unit } = v, b = st.boulder;
    if (lastBx !== null) rot += (b.x - lastBx) / 0.25;
    if (lastBx !== null && b.x > lastBx && Math.random() < 0.5) puff(b.x - 0.1, 0.12, 2);
    lastBx = b.x;
    const h = 0.62, bx = toX(b.x), by = yOf(0.1);
    g.save(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(bx, by, unit * 0.26, unit * 0.04, 0, 0, 7); g.fill(); g.restore();
    draw('boulder', bx, by + unit * 0.02, unit * h, { rot });
  }
  const shake = st => {
    if (!st.boulder || st.boulder.stop || !st.cart?.on) return 0;
    const d = st.x - st.boulder.x;
    return Math.max(0, (BOULDER.start - d) / (BOULDER.start - BOULDER.min)) * 0.012 + 0.004;
  };

  // 어두운 동굴에서도 잘 보이게 뒤에 밝은 빛
  function halo(x, y, r) {
    g.save(); const rg = g.createRadialGradient(x, y, 1, x, y, r);
    rg.addColorStop(0, 'rgba(255,240,180,0.75)'); rg.addColorStop(0.55, 'rgba(255,220,120,0.35)'); rg.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  }
  function hazard(v, c, st, h, i) {
    const { toX, yOf, unit } = v, sx = toX(h.x);
    if (h.kind === 'bat') {
      const y = h.y ?? hazardY(h, st.t), flap = 0.75 + 0.25 * Math.sin(st.t * (h.go ? 30 : 22) + i);
      const dive = h.go && (h.k ?? 0) < 1 ? -0.35 : 0;   // 덮칠 때 머리를 숙임
      halo(sx, yOf(y), unit * 0.12);
      draw('bat', sx, yOf(y) + unit * 0.085, unit * 0.17, { sy: flap, rot: dive });
      return true;
    }
    if (h.kind === 'spider') {
      const y = h.y ?? hazardY(h, st.t);
      g.save(); g.strokeStyle = 'rgba(240,240,255,0.95)'; g.lineWidth = Math.max(2, unit * 0.005);
      g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, yOf(y) - unit * 0.05); g.stroke(); g.restore();
      halo(sx, yOf(y), unit * 0.11);
      draw('spider', sx, yOf(y) + unit * 0.08, unit * 0.16);
      return true;
    }
    if (h.kind === 'stalactite') {
      const state = h.state || 'hang';
      const y = state === 'fall' || state === 'down' ? h.y : (h.base ?? 0) + STAL.drop;
      // 바닥 그림자: 흔들릴 때부터 생겨서 떨어질수록 진해짐
      if (state === 'shake' || state === 'fall') {
        const k = state === 'fall' ? 1 - (h.y - h.base) / STAL.drop : (h.st || 0) / STAL.shake * 0.4;
        g.save(); g.fillStyle = `rgba(0,0,0,${0.2 + 0.4 * k})`; g.beginPath(); g.ellipse(sx, yOf(h.base), unit * (0.05 + 0.04 * k), unit * 0.018, 0, 0, 7); g.fill(); g.restore();
        if (state === 'shake') {   // 느낌표
          g.save(); g.font = `900 ${Math.round(unit * 0.1)}px system-ui,sans-serif`; g.textAlign = 'center';
          g.lineWidth = 6; g.strokeStyle = '#3b0000'; g.strokeText('!', sx, yOf(h.base) - unit * 0.06); g.fillStyle = '#ffeb3b'; g.fillText('!', sx, yOf(h.base) - unit * 0.06); g.restore();
        }
      }
      // 매달린 길이: 화면 천장에서 끝(y)까지. 떨어질 때도 같은 길이로
      const len = Math.max(unit * 0.22, yOf(h.base + STAL.drop) + unit * 0.02);
      if (state === 'down') { draw('stalactite', sx - unit * 0.04, yOf(h.base) + unit * 0.02, unit * 0.17, { rot: Math.PI * 0.5 }); draw('stalactite', sx + unit * 0.05, yOf(h.base) + unit * 0.02, unit * 0.12, { rot: -Math.PI * 0.6 }); }
      else {
        const jig = state === 'shake' ? Math.sin(st.t * 60) * unit * 0.01 : 0;
        if (state !== 'fall') {   // 천장 뿌리(바위)
          g.save(); g.fillStyle = '#2a2445'; g.beginPath(); g.ellipse(sx, 0, unit * 0.09, unit * 0.05, 0, 0, 7); g.fill(); g.restore();
          if (state === 'shake' && Math.random() < 0.4) puff(h.x + (Math.random() - 0.5) * 0.08, h.base + STAL.drop + 0.1, 1, '#9a92c0');
        }
        draw('stalactite', sx + jig, yOf(y), len);
      }
      return true;
    }
    return false;
  }

  function front(v) {
    const { toX, yOf, unit } = v;
    for (const d of dust) {
      g.save(); g.globalAlpha = Math.max(0, 1 - d.t / 0.9) * 0.8; g.fillStyle = d.col;
      g.beginPath(); g.arc(toX(d.x), yOf(d.y), unit * d.r * (1 + d.t), 0, 7); g.fill(); g.restore();
    }
  }

  return { step, beams, rails, cart, boulder, hazard, front, shake, puff };
}
