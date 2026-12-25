// 스테이지 2 강 그리기: 물(뒤, 앞 두 겹), 물 위 발판, 강 함정, 빈 병, 개구리, 물보라와 물결.
// 물리는 runner.js. 여기서는 그리기와 눈에 보이는 효과만.
import { WATER_Y, floatTop, FISH_LEAP, ROLL_RANGE } from './runner.js';

const LILY_LEAF = 0.6;     // 연잎 그림에서 잎 윗면 높이(위에서부터 비율)
const BUOY_BALL = 0.17;    // 부표 그림에서 공 꼭대기 높이(고리 아래)
const RAFT_CAP = 150;      // 뗏목 그림 양 끝 자르는 폭(원본 픽셀)

export function createRiver(g, img) {
  const parts = [];          // 물보라 방울
  const rings = [];          // 물결 고리
  const frogSplashed = new Set();

  function draw(name, x, yTop, h, { rot = 0, flip = false, sx = 1, sy = 1, alpha = 1 } = {}) {
    const im = img[name];
    if (!im || !im.complete || !im.naturalWidth) return 0;
    const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha *= alpha; g.translate(x, yTop + h / 2); if (rot) g.rotate(rot); g.scale((flip ? -1 : 1) * sx, sy);
    g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    return w;
  }

  let pieces = null;
  function raftPieces() {
    if (pieces) return pieces;
    const im = img.raft; if (!im || !im.complete || !im.naturalWidth) return null;
    const cut = (x, w) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, x, 0, w, im.naturalHeight, 0, 0, w, im.naturalHeight); return cv; };
    pieces = { l: cut(0, RAFT_CAP), m: cut(RAFT_CAP, im.naturalWidth - 2 * RAFT_CAP), r: cut(im.naturalWidth - RAFT_CAP, RAFT_CAP), h: im.naturalHeight };
    return pieces;
  }

  function drawW(name, x, yTop, w, h) {
    const im = img[name]; if (!im || !im.complete || !im.naturalWidth) return;
    g.drawImage(im, x - w / 2, yTop, w, h);
  }

  // 수면 높이(월드): 잔물결 두 겹
  const wave = (x, t) => WATER_Y + 0.006 * Math.sin(x * 9 + t * 2.4) + 0.004 * Math.sin(x * 23 - t * 3.1);

  function gaps(c, x0, x1) {
    const segs = c.ground.filter(s => s.x1 > x0 - 1 && s.x0 < x1 + 1).sort((a, b) => a.x0 - b.x0);
    const out = []; let cur = x0 - 1;
    for (const s of segs) { if (s.x0 > cur) out.push([cur, s.x0]); cur = Math.max(cur, s.x1); }
    if (cur < x1 + 1) out.push([cur, x1 + 1]);
    return out;
  }

  // 뒤쪽 물: 화면 전체 수면 아래를 채움(땅이 위에 덮임)
  function back(v, c, st, bottom) {
    const { toX, yOf, W, H, unit } = v;
    const top = yOf(WATER_Y), surf = Math.min(yOf(0), bottom) - 2;   // 배경 그림 아래끝(땅 높이)부터 물로 채움
    g.fillStyle = '#1ca6f6'; g.fillRect(0, surf, W, top - surf + 2);
    const deep = g.createLinearGradient(0, top, 0, Math.max(top + 1, H));
    deep.addColorStop(0, '#1ca6f6'); deep.addColorStop(0.35, '#1288dc'); deep.addColorStop(1, '#0a4f9a');
    g.fillStyle = deep; g.fillRect(0, top - 2, W, H - top + 2);
    // 물속 빛줄기
    g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = Math.max(2, unit * 0.006);
    for (let i = 0; i < 9; i++) {
      const wx = Math.floor(st.x - 1) + i * 0.37, x = toX(wx + 0.05 * Math.sin(st.t + i)), y = top + unit * (0.05 + (i % 3) * 0.05);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + unit * 0.12, y); g.stroke();
    }
  }

  // 앞쪽 물: 땅 사이(강)만, 반투명. 잠긴 연잎과 히어로 발을 덮어 물속처럼 보이게
  function front(v, c, st) {
    const { toX, yOf, W, H, unit } = v;
    const x0 = st.x - (toX(st.x)) / unit, x1 = x0 + W / unit;
    for (const [a, b] of gaps(c, x0, x1)) {
      const sa = Math.max(-10, toX(a)), sb = Math.min(W + 10, toX(b));
      if (sb <= sa) continue;
      g.save(); g.beginPath(); g.rect(sa, 0, sb - sa, H); g.clip();
      g.beginPath(); g.moveTo(sa, H);
      const step = Math.max(6, unit * 0.02);
      for (let x = sa; x <= sb + step; x += step) g.lineTo(x, yOf(wave(x0 + (x - toX(x0)) / unit, st.t)));
      g.lineTo(sb + step, H); g.closePath();
      const f = g.createLinearGradient(0, yOf(WATER_Y), 0, yOf(WATER_Y) + unit * 0.25);
      f.addColorStop(0, 'rgba(40,180,250,.5)'); f.addColorStop(0.5, 'rgba(20,130,220,.72)'); f.addColorStop(1, 'rgba(10,90,180,.85)');
      g.fillStyle = f; g.fill();
      // 물결 머리(흰 줄)
      g.beginPath();
      for (let x = sa; x <= sb + step; x += step) { const y = yOf(wave(x0 + (x - toX(x0)) / unit, st.t)); x === sa ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(2, unit * 0.007); g.stroke();
      // 반짝임
      for (let i = Math.floor(a / 0.23); i < b / 0.23; i++) {
        const k = (Math.sin(i * 12.9898) * 43758.5) % 1, ph = (st.t * 0.8 + Math.abs(k)) % 1;
        if (ph > 0.5) continue;
        const wx = i * 0.23 + Math.abs(k) * 0.2, sx = toX(wx), sy = yOf(WATER_Y) + unit * (0.03 + Math.abs(k) * 0.12);
        g.fillStyle = `rgba(255,255,255,${0.7 * Math.sin(ph * Math.PI * 2)})`;
        g.fillRect(sx - unit * 0.015, sy, unit * 0.03, Math.max(2, unit * 0.005));
      }
      g.restore();
    }
    // 물결 고리, 물보라
    for (const r of rings) {
      const a = 1 - r.t / r.life; if (a <= 0 || r.t < 0) continue;
      g.strokeStyle = `rgba(255,255,255,${0.8 * a})`; g.lineWidth = Math.max(1.5, unit * 0.005);
      g.beginPath(); g.ellipse(toX(r.x), yOf(WATER_Y), unit * (0.04 + r.t * r.grow), unit * (0.01 + r.t * r.grow * 0.22), 0, 0, 7); g.stroke();
    }
    for (const p of parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      g.fillStyle = `rgba(230,248,255,${a})`;
      g.beginPath(); g.arc(toX(p.x), yOf(p.y), unit * p.r * (0.6 + a * 0.4), 0, 7); g.fill();
    }
  }

  function floats(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.floats.forEach((f, i) => {
      const s = st.floats[i], sx0 = toX(f.x0), sx1 = toX(f.x1);
      if (sx1 < -unit || sx0 > W + unit) return;
      const bob = s.on ? 0 : 0.004 * Math.sin(st.t * 2.2 + i);
      const top = floatTop(f, s) + bob, mid = (sx0 + sx1) / 2;
      if (f.kind === 'lily') {
        const w = (f.x1 - f.x0) * 1.1 * unit, im = img.lily, h = (im?.naturalWidth ? w * im.naturalHeight / im.naturalWidth : w * 0.64) * 0.7;   // 납작하게: 물에 뜬 잎
        const sq = s.squash * Math.sin(s.t * 18) * 0.5 + s.squash * 0.5;
        g.save(); g.translate(mid, yOf(top)); g.scale(1 + 0.06 * sq, 1 - 0.18 * sq); g.translate(-mid, -yOf(top));
        drawW('lily', mid, yOf(top) - h * LILY_LEAF, w, h);
        if (s.sink > 0.35) {                  // 잎 위로 물이 넘쳐 들어옴
          g.fillStyle = `rgba(60,190,255,${Math.min(0.75, (s.sink - 0.35) * 1.4)})`;
          g.beginPath(); g.ellipse(mid, yOf(top) + h * 0.12, w * 0.36 * Math.min(1, s.sink), h * 0.13, 0, 0, 7); g.fill();
        }
        g.restore();
      } else if (f.kind === 'raft') {
        const pc = raftPieces(), h = 0.1 * unit, y = yOf(top) - unit * 0.01 + s.squash * unit * 0.01 * Math.sin(s.t * 20);
        if (pc) {   // 양 끝은 그대로, 가운데만 늘림. 조각을 미리 잘라 두어 가장자리 번짐이 없음
          const k = h / pc.h, cap = pc.l.width * k, wTot = sx1 - sx0 + unit * 0.02, x = sx0 - unit * 0.01;
          g.drawImage(pc.l, x, y, cap, h);
          g.drawImage(pc.m, x + cap - 1, y, Math.max(1, wTot - 2 * cap + 2), h);
          g.drawImage(pc.r, x + wTot - cap, y, cap, h);
        }
      } else {
        const h = 0.21 * unit, sq = s.squash;
        const dip = sq > 0 ? Math.sin((1 - sq) * Math.PI * 2.5) * sq * 0.06 : 0;   // 쑥 눌렸다 튀어 오르며 출렁
        g.save(); g.translate(mid, yOf(WATER_Y)); g.scale(1 + 0.16 * sq, 1 - 0.14 * sq); g.translate(-mid, -yOf(WATER_Y));
        draw('buoy', mid, yOf(top - dip) - h * BUOY_BALL, h);
        g.restore();
      }
    });
  }

  // 강 함정. 처리했으면 true
  function hazard(v, c, st, h, i) {
    const { toX, yOf, unit } = v;
    const sx = toX(h.x);
    if (h.kind === 'bush') { draw('bush', sx, yOf(h.base) - 0.11 * unit + unit * 0.012, 0.11 * unit); return true; }
    if (h.kind === 'crab') {
      const ch = 0.12 * unit;
      draw('crab', sx, yOf(h.base) - ch + unit * 0.006 - Math.abs(Math.sin(st.t * 14)) * unit * 0.006, ch, { rot: 0.07 * Math.sin(st.t * 14) });
      return true;
    }
    if (h.kind === 'fish') {
      const fh = 0.14 * unit;
      if (!h.active) {                        // 뛰기 전: 물방울이 보글보글 올라옴
        if (h.home - st.x < ROLL_RANGE + 0.8) {
          for (let k = 0; k < 3; k++) {
            const ph = (st.t * 1.6 + k / 3) % 1;
            g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - ph)})`; g.lineWidth = Math.max(1.5, unit * 0.004);
            g.beginPath(); g.arc(toX(h.home + 0.45 + 0.02 * Math.sin(k * 2 + st.t * 3)), yOf(WATER_Y + 0.01 + ph * 0.05), unit * (0.008 + k * 0.003), 0, 7); g.stroke();
          }
        }
        return true;
      }
      if (h.gone) return true;
      if (!h.landed) {
        const k = Math.min(1, h.t / FISH_LEAP);
        draw('fish', sx, yOf(h.y) - fh * 0.5, fh, { flip: true, rot: -0.9 + 1.6 * k });
      } else {
        const hop = Math.abs(Math.sin(st.t * 11)) * 0.035;
        draw('fish', sx, yOf(h.base + hop) - fh, fh, { flip: true, rot: 0.25 * Math.sin(st.t * 22) });
      }
      return true;
    }
    return false;
  }

  function bottles(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.bolts.forEach((b, i) => {
      if (!b.bottle || st.got[i]) return;
      const sx = toX(b.x); if (sx < -unit || sx > W + unit) return;
      const y = b.y + 0.008 * Math.sin(st.t * 2.6 + i), rot = -0.35 + 0.12 * Math.sin(st.t * 2 + i);
      const glow = g.createRadialGradient(sx, yOf(y + 0.05), 0, sx, yOf(y + 0.05), unit * 0.09);
      glow.addColorStop(0, `rgba(255,240,140,${0.55 + 0.2 * Math.sin(st.t * 6)})`); glow.addColorStop(1, 'rgba(255,220,80,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(sx, yOf(y + 0.05), unit * 0.09, 0, 7); g.fill();
      draw('bottle', sx, yOf(y + 0.1), 0.1 * unit, { rot });
    });
  }

  function frogs(v, c, st) {
    const { toX, yOf, unit } = v;
    c.frogs.forEach((fr, i) => {
      const s = st.frogs[i];
      const fi = c.floats.findIndex(f => fr.x >= f.x0 && fr.x <= f.x1);
      const base = fi >= 0 ? floatTop(c.floats[fi], st.floats[fi]) : (c.ground.find(g2 => fr.x >= g2.x0 && fr.x <= g2.x1)?.h ?? WATER_Y);
      const fh = 0.085 * unit;
      if (s.jumpT < 0) { const br = 1 + 0.04 * Math.sin(st.t * 5 + i); draw('frog', toX(fr.x), yOf(base) - fh * br + unit * 0.004, fh * br, { flip: true }); return; }
      const k = s.jumpT / 0.6;
      if (k < 1) {
        const x = fr.x + 0.4 * k, y = base + 0.28 * Math.sin(Math.PI * k) - (base - WATER_Y + 0.1) * k * k;   // 포물선으로 뛰어 물속으로
        draw('frog', toX(x), yOf(y) - fh, fh, { rot: -0.5 + k * 1.4 });
      } else if (!frogSplashed.has(i)) { frogSplashed.add(i); splash(fr.x + 0.4, 8, 0.6); }
    });
  }

  function splash(x, n = 14, power = 1) {
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (0.15 + 0.7 * (k / Math.max(1, n - 1))) + (Math.random() - 0.5) * 0.3;
      parts.push({ x, y: WATER_Y, vx: Math.cos(a) * 0.35 * power, vy: Math.sin(a) * (0.6 + Math.random() * 0.5) * power, t: 0, life: 0.7, r: 0.008 + Math.random() * 0.01 });
    }
    ring(x, 0.9); ring(x, 0.5, 0.15);
  }
  function ring(x, grow = 0.6, delay = 0) { rings.push({ x, t: -delay, life: 0.9, grow }); }

  function step(dt) {
    for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 3 * dt; }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].life || parts[i].y < WATER_Y - 0.03) parts.splice(i, 1);
    for (const r of rings) r.t += dt;
    for (let i = rings.length - 1; i >= 0; i--) if (rings[i].t > rings[i].life) rings.splice(i, 1);
  }

  return { back, front, floats, hazard, bottles, frogs, splash, ring, step };
}
