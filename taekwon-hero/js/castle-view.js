// 스테이지 5 철문 성 그리기: 쇠 천장, 나무 들보, 자석 발판, 쇠창살 문, 해자 물, 도개교, 갑옷 기사.
// 물리는 runner.js. 사슬, 물, 경고등은 코드로 그린다.
import { PORT, portBottom, portWarn, DRAW, drawbridgeLift } from './runner.js';

export function createCastle(g, img) {
  const fx = [];      // 불꽃, 먼지
  let padT = -9, slamT = -9, t = 0;
  const ok = n => img[n]?.complete && img[n].naturalWidth;
  function draw(name, cx, yBottom, h, { rot = 0, alpha = 1, flip = false } = {}) {
    if (!ok(name)) return 0;
    const im = img[name], w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.globalAlpha *= alpha; g.translate(cx, yBottom - h / 2); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
    g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    return w;
  }
  // 그림을 가로로 이어 붙여 [x0, x1] 채우기
  function tile(name, x0, x1, yTop, h) {
    if (!ok(name)) { g.fillStyle = name === 'rail-iron' ? '#6b6f80' : '#9a6a3a'; g.fillRect(x0, yTop, x1 - x0, h); return; }
    const im = img[name], w = h * im.naturalWidth / im.naturalHeight;
    g.save(); g.beginPath(); g.rect(x0, yTop - 2, x1 - x0, h + 4); g.clip();
    for (let x = x0; x < x1; x += w * 0.96) g.drawImage(im, x, yTop, w, h);
    g.restore();
  }
  function spark(x, y, n, col = '#ffd23f') {
    for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, s = 0.3 + Math.random() * 0.6; fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col, r: 0.012 + Math.random() * 0.015 }); }
  }
  function step(dt) {
    t += dt;
    for (const d of fx) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy -= 0.6 * dt; }
    for (let i = fx.length - 1; i >= 0; i--) if (fx[i].t > 0.7) fx.splice(i, 1);
  }
  function event(ev, st) {
    if (ev === 'pad') { padT = t; spark(st.x, st.y + 0.05, 16, '#ff5a5a'); }
    if (ev === 'cling') spark(st.x, st.y + 0.36, 14, '#bfe7ff');
    if (ev === 'bridgeup') slamT = t;
  }

  // 천장: 쇠 레일(리벳), 나무 들보. 위로 매단 사슬
  function ceils(v, c, st) {
    const { toX, yOf, unit } = v;
    for (const ce of c.ceils) {
      const x0 = toX(ce.x0), x1 = toX(ce.x1);
      if (x1 < -50 || x0 > v.W + 50) continue;
      const th = unit * 0.08, top = yOf(ce.y) - th;
      g.save(); g.strokeStyle = ce.kind === 'iron' ? '#3b3f4f' : '#5a3a1c'; g.lineWidth = Math.max(2, unit * 0.008);
      for (const x of [x0 + unit * 0.08, x1 - unit * 0.08]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, top + 2); g.stroke(); }
      g.restore();
      tile(ce.kind === 'iron' ? 'rail-iron' : 'beam-wood', x0, x1, top, th);
      if (ce.kind === 'iron') {   // 자석 장갑이 붙는 쇠라는 표시: 반짝
        const k = 0.5 + 0.5 * Math.sin(t * 4);
        g.save(); g.globalAlpha = 0.25 + 0.25 * k; g.fillStyle = '#bfe7ff'; g.fillRect(x0, top + th - 3, x1 - x0, 3); g.restore();
      }
    }
  }
  // 해자 물: 구덩이 중 water로 표시된 곳
  function moat(v, c, st) {
    const { toX, yOf, unit } = v;
    for (const m of c.moats || []) {
      const x0 = toX(m.x0), x1 = toX(m.x1), y = yOf(-0.1);
      if (x1 < 0 || x0 > v.W) continue;
      const gr = g.createLinearGradient(0, y, 0, v.H); gr.addColorStop(0, '#2c6fb3'); gr.addColorStop(1, '#0d2244');
      g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, v.H - y);
      g.save(); g.strokeStyle = 'rgba(200,235,255,.7)'; g.lineWidth = Math.max(2, unit * 0.006); g.beginPath();
      for (let x = x0; x <= x1; x += unit * 0.02) g.lineTo(x, y + Math.sin(x / (unit * 0.05) + t * 3) * unit * 0.008);
      g.stroke(); g.restore();
    }
  }
  // 자석 발판: 밟히면 위 자석이 눌렸다가 튐
  function pads(v, c, st) {
    const { toX, yOf, unit } = v;
    for (const pd of c.pads) {
      const x = toX(pd.x); if (x < -80 || x > v.W + 80) continue;
      const near = Math.abs(st.x - pd.x) < 0.3, dtp = t - padT;
      const squash = near && dtp < 0.25 ? 1 - 0.15 * Math.sin(Math.PI * dtp / 0.25) : 1;
      g.save(); g.translate(x, yOf(pd.base)); g.scale(1, squash);
      if (!draw('mag-pad', 0, 0, unit * 0.2)) { g.fillStyle = '#e24b4a'; g.fillRect(-unit * 0.09, -unit * 0.12, unit * 0.18, unit * 0.12); }
      g.restore();
      // 같은 극끼리 밀어내는 물결
      g.save(); g.strokeStyle = '#ff8a8a'; g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 6); g.lineWidth = 2;
      for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(x, yOf(pd.base) - unit * 0.2, unit * (0.05 + 0.03 * k + 0.01 * Math.sin(t * 5)), Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      g.restore();
    }
  }
  // 쇠창살 문: 돌 아치 뒤, 창살은 히어로 앞에(front)
  function portBack(v, c, st) {
    const { toX, yOf, unit } = v;
    for (const p of c.portcullis) {
      const x = toX(p.x); if (x < -100 || x > v.W + 100) continue;
      if (ok('arch')) { const ah = unit * 0.86, aw = unit * 0.5; g.drawImage(img.arch, x - aw / 2, yOf(p.base) - ah, aw, ah); }
      if (portWarn(p, st.t) && Math.floor(t * 8) % 2 === 0) {   // 곧 떨어짐: 빨간 불
        g.save(); g.fillStyle = '#ff3b30'; g.shadowColor = '#ff3b30'; g.shadowBlur = unit * 0.06;
        g.beginPath(); g.arc(x, yOf(p.base + 0.8), unit * 0.03, 0, 7); g.fill(); g.restore();
      }
    }
  }
  function portFront(v, c, st) {
    const { toX, yOf, unit } = v;
    for (const p of c.portcullis) {
      const x = toX(p.x); if (x < -100 || x > v.W + 100) continue;
      const bot = p.base + portBottom(p, st.t), w = unit * 0.2, h = unit * 0.8;
      const yb = yOf(bot);
      g.save(); g.beginPath(); g.rect(x - w, yOf(p.base + 0.78), w * 2, yb - yOf(p.base + 0.78)); g.clip();
      if (ok('portcullis')) g.drawImage(img.portcullis, x - w / 2, yb - h, w, h);
      else { g.fillStyle = '#555'; g.fillRect(x - w / 2, yb - h, w, h); }
      g.restore();
    }
  }
  // 도개교: 성 쪽 끝(x1)이 경첩. 추격 중엔 앞끝이 들리고, 건너면 쾅 세워짐
  function bridge(v, c, st) {
    if (!c.chase) return;
    const { toX, yOf, unit } = v, b = c.chase.bridge;
    const hx = toX(b.x1), hy = yOf(b.h), L = (b.x1 - b.x0) * unit;
    let a = st.chase?.done ? Math.PI / 2 : Math.asin(Math.min(1, drawbridgeLift(c, st) / (b.x1 - b.x0)));
    if (st.chase?.done && t - slamT < 0.35) a = Math.PI / 2 * Math.min(1, (t - slamT) / 0.35 + 0.3);
    // 사슬: 성벽 위에서 다리 앞끝으로
    const ex = hx - L * Math.cos(a), ey = hy - L * Math.sin(a);
    g.save(); g.strokeStyle = '#2b2b33'; g.lineWidth = Math.max(3, unit * 0.012); g.setLineDash([unit * 0.02, unit * 0.012]);
    g.beginPath(); g.moveTo(hx + unit * 0.05, yOf(b.h + 1.0)); g.lineTo(ex + unit * 0.05, ey); g.stroke(); g.restore();
    g.save(); g.translate(hx, hy); g.rotate(a);
    const th = unit * 0.09;
    if (ok('drawbridge')) g.drawImage(img.drawbridge, -L, -th * 0.55, L, th * 1.6);
    else { g.fillStyle = '#8a5a2b'; g.fillRect(-L, -th / 2, L, th); }
    g.restore();
  }
  // 갑옷 기사: 쿵쿵 달려옴. 멈추면 해자 앞에서 씩씩
  function knight(v, c, st) {
    if (!st.knight) return;
    const { toX, yOf, unit } = v, kx = toX(st.knight.x);
    const gh = (c.ground.find(s => st.knight.x >= s.x0 && st.knight.x <= s.x1)?.h) ?? 0;
    const run = !st.knight.stop, f = run ? (Math.floor(t / 0.16) % 2 ? 'knight2' : 'knight1') : 'knight1';
    const bob = run ? Math.abs(Math.sin(t * Math.PI / 0.16)) * unit * 0.015 : 0;
    g.save(); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(kx, yOf(gh) + 2, unit * 0.12, unit * 0.025, 0, 0, 7); g.fill(); g.restore();
    if (!draw(f, kx, yOf(gh) - bob, unit * 0.46)) { g.fillStyle = '#9aa3b5'; g.fillRect(kx - unit * 0.08, yOf(gh + 0.46), unit * 0.16, unit * 0.46); }
    if (!run) { g.save(); g.font = `900 ${Math.round(unit * 0.08)}px sans-serif`; g.fillStyle = '#fff'; g.strokeStyle = '#1f2a5c'; g.lineWidth = 5; g.textAlign = 'center';
      g.strokeText('!?', kx, yOf(gh + 0.56)); g.fillText('!?', kx, yOf(gh + 0.56)); g.restore(); }
    if (run && Math.random() < 0.15) fx.push({ x: st.knight.x - 0.05, y: 0.02, vx: -0.2, vy: 0.2, t: 0, col: '#9a92c0', r: 0.025 });
  }
  function front(v, c, st) {
    portFront(v, c, st);
    const { toX, yOf, unit } = v;
    for (const d of fx) { g.globalAlpha = Math.max(0, 1 - d.t / 0.7); g.fillStyle = d.col; g.beginPath(); g.arc(toX(d.x), yOf(d.y), unit * d.r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  // 화면 흔들림: 기사가 가까우면 쿵쿵, 다리가 닫히면 쾅
  function shake(st) {
    let s = 0;
    if (st.knight && !st.knight.stop) s = Math.max(0, 0.012 - (st.x - st.knight.x - 0.9) * 0.008) * (Math.floor(t / 0.16) % 2 ? 1 : 0.3);
    if (t - slamT < 0.4) s = Math.max(s, 0.02 * (1 - (t - slamT) / 0.4));
    return s;
  }
  return { step, event, ceils, moat, pads, portBack, bridge, knight, front, shake };
}
