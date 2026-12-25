// 스테이지 3 도르래 탑 그리기: 모래주머니 승강기, 손잡이 문, 두레박 번개, 흔들 모래주머니, 톱니바퀴.
// 물리는 runner.js. 줄은 코드로 그린다(그림은 도르래, 발판, 주머니, 문만).
import { pendulumBob, boltY, PENDULUM, GATE_W, SWING, swingEnd } from './runner.js';

export function createTower(g, img) {
  function draw(name, cx, yTop, h, { rot = 0, alpha = 1, flip = false } = {}) {
    const im = img[name];
    if (!im || !im.complete || !im.naturalWidth) return 0;
    const w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha *= alpha; g.translate(cx, yTop + h / 2); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
    g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    return w;
  }
  const drawW = (name, x, yTop, w, h) => { const im = img[name]; if (im?.complete && im.naturalWidth) g.drawImage(im, x, yTop, w, h); };
  function rope(unit, pts) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, col] of [[0.014, '#3a2410'], [0.008, '#d9a35b']]) {
      g.strokeStyle = col; g.lineWidth = Math.max(2, unit * w);
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    }
    g.restore();
  }
  // 나무 기둥(세로)과 들보(가로): 양끝 밧줄과 쇠테는 그대로, 가운데 나무만 늘림
  function beam(xa, ya, xb, yb) {
    const im = img['g-post']; if (!im?.complete || !im.naturalWidth) return;
    const x = Math.min(xa, xb), y = Math.min(ya, yb), w = Math.abs(xb - xa), h = Math.abs(yb - ya), iw = im.naturalWidth, ih = im.naturalHeight, cap = ih * 0.225;
    const flat = w > h, T = (flat ? h : w) * 1.35, L = flat ? w : h, ch = Math.min(L * 0.4, cap * T / iw);
    g.save(); g.translate(x + w / 2, y + h / 2); if (flat) g.rotate(-Math.PI / 2);
    g.drawImage(im, 0, cap, iw, ih - cap * 2, -T / 2, -L / 2 + ch - 1, T, L - ch * 2 + 2);
    g.drawImage(im, 0, 0, iw, cap, -T / 2, -L / 2, T, ch); g.drawImage(im, 0, ih - cap, iw, cap, -T / 2, L / 2 - ch, T, ch);
    g.restore();
  }
  const pulley = (x, y, unit) => draw('pulley', x, y - unit * 0.2 * 0.63, unit * 0.2);   // 그림 속 바퀴 가운데(위에서 63%)를 (x, y)에

  // 모래주머니 승강기: 발판(왼쪽)과 모래주머니(벽 앞면)가 벽 위 도르래 하나에 걸림.
  // 발판이 올라간 만큼 모래주머니가 벽 앞면을 따라 내려감(줄 길이가 같으니까)
  function lifts(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.lifts.forEach((l, i) => {
      const s = st.lifts[i], sx0 = toX(l.x0), sx1 = toX(l.x1);
      if (sx1 < -unit * 2 || sx0 > W + unit * 2) return;
      const h = l.h0 + (l.h1 - l.h0) * s.k, py = yOf(l.h1 + 0.34), px = toX(l.x1 + 0.01);
      const postX = toX(l.x1 + 0.16);
      beam(postX - unit * 0.022, py - unit * 0.035, postX + unit * 0.022, yOf(l.h1) + 2, unit);   // 벽 위 기둥
      beam(px - unit * 0.03, py - unit * 0.07, postX + unit * 0.03, py - unit * 0.035, unit);     // 팔
      const platY = yOf(h);
      const bagTop = yOf(l.h1 + 0.02 - s.k * (l.h1 - l.h0)), bagH = unit * 0.21;
      rope(unit, [[sx0 + unit * 0.035, platY - unit * 0.02], [px - unit * 0.06, py]]);
      rope(unit, [[sx1 - unit * 0.035, platY - unit * 0.02], [px - unit * 0.06, py]]);
      rope(unit, [[px + unit * 0.06, py], [px + unit * 0.06, bagTop + unit * 0.02]]);
      draw('sandbag', px + unit * 0.06, bagTop, bagH);
      pulley(px, py, unit);
      const im = img.lift, ph = im?.naturalWidth ? (sx1 - sx0 + unit * 0.04) * im.naturalHeight / im.naturalWidth : unit * 0.06;
      drawW('lift', sx0 - unit * 0.02, platY - ph * 0.6, sx1 - sx0 + unit * 0.04, ph);   // 판 윗면이 그림 위에서 60%
    });
  }

  // 손잡이 문: 손잡이를 아래로 당기면 반대편 쇠창살 문이 올라감. 도르래는 문틀 위 들보에 달림
  function handles(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.handles.forEach((hd, i) => {
      const s = st.handles[i], sx0 = toX(hd.x0), sx1 = toX(hd.x1);
      if (sx1 < -unit * 2 || sx0 > W + unit * 2) return;
      const base = c.ground.find(gr => hd.gx >= gr.x0 && hd.gx <= gr.x1)?.h ?? 0;
      const gTop = base + 0.62, rise = 0.5 * s.k;
      const gx0 = toX(hd.gx - 0.08), gx1 = toX(hd.gx + GATE_W + 0.08), pil = unit * 0.07;
      const lintel = yOf(gTop + 0.1), py = yOf(gTop + 0.04), px = toX((hd.x0 + hd.x1) / 2);
      // 쇠창살 문(아래끝이 rise만큼 올라감). 문틀 안에서만 보이게
      g.save(); g.beginPath(); g.rect(gx0, lintel, gx1 - gx0, yOf(base) - lintel); g.clip();
      drawW('portcullis', gx0, yOf(base + rise + 0.62), gx1 - gx0, unit * 0.64);
      g.restore();
      // 돌 문틀과 들보
      const ph = yOf(base) - lintel + unit * 0.02;
      drawW('g-pillar', gx0 - pil * 1.35, lintel, pil * 1.7, ph); drawW('g-pillar', gx1 - pil * 0.35, lintel, pil * 1.7, ph);
      beam(gx0 - pil * 1.6, lintel - unit * 0.075, gx1 + pil * 1.6, lintel);
      beam(px - unit * 0.05, lintel - unit * 0.07, gx0 - pil + 2, lintel - unit * 0.035, unit);
      // 줄: 손잡이 → 도르래 → 들보 따라 → 문 위
      const hy = hd.top - (hd.top - hd.bot) * s.k, hx = (sx0 + sx1) / 2;
      rope(unit, [[hx, yOf(hy) - unit * 0.09], [px, py + unit * 0.05]]);
      rope(unit, [[px + unit * 0.06, py], [(gx0 + gx1) / 2, py], [(gx0 + gx1) / 2, yOf(base + rise + 0.62)]]);
      pulley(px, py, unit);
      const im = img.handle, bw = sx1 - sx0 + unit * 0.06, bh = im?.naturalWidth ? bw * im.naturalHeight / im.naturalWidth : unit * 0.1;
      g.save(); g.translate(hx, yOf(hy)); if (!s.on) g.rotate(0.04 * Math.sin(st.t * 2));
      drawW('handle', -bw / 2, -bh * 0.58, bw, bh);      // 막대 윗면(그림 위에서 58%)이 발판 높이
      g.restore();
    });
  }

  // 줄 그네: 구덩이 앞 기둥에서 뻗은 팔 끝(축)에 줄, 줄 끝에 나무 손잡이
  function swings(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.swings.forEach((sw, i) => {
      const px = toX(sw.x), py = yOf((sw.base || 0) + SWING.pivotH);
      if (px < -unit * 1.5 || px > W + unit * 1.5) return;
      const postX = toX(sw.x - 0.78), gY = yOf(sw.base || 0);
      beam(postX - unit * 0.025, py - unit * 0.05, postX + unit * 0.025, gY, unit);           // 기둥(구덩이 앞 땅에)
      beam(postX - unit * 0.03, py - unit * 0.06, px + unit * 0.05, py - unit * 0.02, unit);  // 팔
      const e = swingEnd(sw, st.swings[i], st.t);
      const im = img.handle, bw = unit * 0.24, bh = im?.naturalWidth ? bw * im.naturalHeight / im.naturalWidth : unit * 0.16;
      const ex = toX(e.x), ey = yOf(e.y);
      rope(unit, [[px, py], [ex, ey - bh * 0.62]]);
      g.save(); g.translate(ex, ey); g.rotate(e.a * 0.9);
      drawW('handle', -bw / 2, -bh * 0.66, bw, bh);       // 막대가 손 높이(e.y)에 오게
      g.restore();
      g.save(); g.fillStyle = '#5b5d6b'; g.beginPath(); g.arc(px, py, unit * 0.02, 0, 7); g.fill(); g.restore();
    });
  }

  // 두레박 번개: 도르래에 매달린 바구니가 오르내림
  function baskets(v, c, st) {
    const { toX, yOf, unit, W } = v;
    c.bolts.forEach((b, i) => {
      if (!b.basket) return;
      const sx = toX(b.x); if (sx < -unit || sx > W + unit) return;
      const y = boltY(b, st.t), top = b.y1 + 0.42;
      rope(unit, [[sx, yOf(top)], [sx, yOf(y + 0.15)]]);
      pulley(sx, yOf(top), unit);
      if (st.got[i]) return;
      const glow = g.createRadialGradient(sx, yOf(y + 0.05), 0, sx, yOf(y + 0.05), unit * 0.1);
      glow.addColorStop(0, `rgba(255,240,140,${0.5 + 0.2 * Math.sin(st.t * 6)})`); glow.addColorStop(1, 'rgba(255,220,80,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(sx, yOf(y + 0.05), unit * 0.1, 0, 7); g.fill();
      draw('bucket', sx, yOf(y + 0.16), unit * 0.17, { rot: 0.06 * Math.sin(st.t * 3 + i) });
    });
  }

  // 함정. 처리했으면 true
  function hazard(v, c, st, h, i) {
    const { toX, yOf, unit } = v;
    if (h.kind === 'gear') {
      const gh = 0.15 * unit;
      draw('gear', toX(h.x), yOf(h.base) - gh + unit * 0.005, gh, { rot: -(h.roll || 0) / 0.075, alpha: st.cleared[i] && st.x > h.x ? 0.5 : 1 });
      return true;
    }
    if (h.kind === 'pendulum') {
      const b = pendulumBob(h, st.t), p = { ...PENDULUM, ...h };
      const pivX = toX(h.x), pivY = yOf((h.base || 0) + p.pivot);
      const gY = yOf(h.base || 0), span = unit * (p.len + 0.12);     // 기둥 둘과 들보로 된 나무 틀
      beam(pivX - span - unit * 0.02, pivY - unit * 0.04, pivX - span + unit * 0.02, gY, unit);
      beam(pivX + span - unit * 0.02, pivY - unit * 0.04, pivX + span + unit * 0.02, gY, unit);
      beam(pivX - span - unit * 0.03, pivY - unit * 0.06, pivX + span + unit * 0.03, pivY - unit * 0.02, unit);
      rope(unit, [[pivX, pivY], [toX(b.x), yOf(b.y + b.r * 0.8)]]);
      draw('swingbag', toX(b.x), yOf(b.y + b.r * 1.3), unit * 0.2, { rot: -b.a, alpha: st.cleared[i] && st.x > h.x ? 0.6 : 1 });
      return true;
    }
    return false;
  }

  return { lifts, handles, baskets, swings, hazard };
}
