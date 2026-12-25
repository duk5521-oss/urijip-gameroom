// 화산섬 장치 그리기: 타는 열기구(풍선, 줄, 불꽃, 온도계), 돌기둥, 찬 구름, 용암 분수, 징검돌. 불꽃과 풍선 빛은 물리(runner.js)의 heat와 딱 맞음
import { BALLOON, groundHAt } from './runner.js';
import { SEA } from './wind-view.js';
import { stoneCut } from './stone-edge.js';
const mod = (a, n) => ((a % n) + n) % n;
const EN = { w: 0.6, y: 0.4 }, BK = { w: 0.42, h: 0.2 };        // 풍선 폭과 아래 끝 높이(발 기준), 바구니 크기(월드)
export const BOARD = 0.42;                                       // 바구니에 올라타는 시간(초)

export function createFire(g, img, c, S) {
  let t = 0;
  const ready = im => im && im.complete && im.naturalWidth;
  const seen = (v, x, m = 1) => { const sx = v.toX(x); return sx > -v.unit * m && sx < v.W + v.unit * m; };
  const pic = (name, x, y, w, h) => { const im = img[name]; if (ready(im)) g.drawImage(im, x, y, w, h); };
  const rr = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };

  function flame(x, y, s, k) {                                    // 불꽃: 바깥은 주황, 속은 노랑
    const fl = 1 + 0.12 * Math.sin(t * 31) + 0.07 * Math.sin(t * 53), h = s * (0.5 + 0.8 * k) * fl, w = s * 0.42;
    for (const [q, a, b] of [[1, '#ff6a14', '#a52a08'], [0.55, '#ffe57a', null]]) {
      g.fillStyle = a; g.beginPath(); g.moveTo(x, y - h * q); g.bezierCurveTo(x + w * 0.3 * q, y - h * 0.55 * q, x + w * 1.15 * q, y - h * 0.35 * q, x + w * 0.85 * q, y); g.quadraticCurveTo(x, y + s * 0.16 * q, x - w * 0.85 * q, y); g.bezierCurveTo(x - w * 1.15 * q, y - h * 0.35 * q, x - w * 0.3 * q, y - h * 0.55 * q, x, y - h * q); g.fill();
      if (b) { g.strokeStyle = b; g.lineWidth = Math.max(1, s * 0.05); g.stroke(); }
    }
  }
  // 열기구 뒤쪽(풍선, 줄, 버너, 바구니). x, y: 바구니 바닥 가운데(화면 px), u: 월드 1의 px
  function craft(x, y, u, { heat = 0, fire = 0, sway = 0, cold = 0 } = {}) {
    g.save(); g.translate(x, y); g.rotate(sway);
    const w = EN.w * u * (0.97 + 0.03 * heat), h = w * 460 / 434, by = -EN.y * u;
    if (heat > 0.05) { const gr = g.createRadialGradient(0, by - h * 0.45, w * 0.2, 0, by - h * 0.45, w * 0.8); gr.addColorStop(0, `rgba(255,190,70,${0.5 * heat})`); gr.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gr; g.fillRect(-w, by - h * 1.3, w * 2, h * 1.7); }
    pic('v-balloon', -w / 2, by - h, w, h);
    if (heat > 0.03 || cold) {                                    // 속 공기 빛: 더우면 주황, 식으면 파랑
      const gr = g.createRadialGradient(0, by - h * 0.12, w * 0.02, 0, by - h * 0.35, w * 0.55), q = cold ? '110,190,255' : '255,130,20'; gr.addColorStop(0, `rgba(${cold ? '215,240,255' : '255,240,150'},${cold ? 0.7 : 0.75 * heat})`); gr.addColorStop(0.55, `rgba(${q},${cold ? 0.42 : 0.38 * heat})`); gr.addColorStop(1, `rgba(${q},0)`);
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, by - h * 0.55, w * 0.485, h * 0.44, 0, 0, 7); g.fill();
    }
    const top = by - h * 0.04, rim = -BK.h * u * 0.86;
    for (const [lw, col] of [[0.017, '#3a1c08'], [0.008, '#e2a24a']]) { g.strokeStyle = col; g.lineWidth = lw * u; g.lineCap = 'round'; for (const k of [-1, -0.45, 0.45, 1]) { g.beginPath(); g.moveTo(k * BK.w * 0.45 * u, rim); g.lineTo(k * w * 0.13, top); g.stroke(); } }
    const bw = 0.095 * u, bh = bw * 170 / 196; if (fire) flame(0, by + bh * 0.2, 0.15 * u, fire); pic('v-burner', -bw / 2, by + bh * 0.05, bw, bh);
    pic('v-basket', -BK.w * u / 2, -BK.h * u, BK.w * u, BK.h * u); g.restore();
  }
  // 바구니 앞면: 안에 탄 다리를 가려 줌
  function basketFront(x, y, u, sway = 0) {
    const im = img['v-basket']; if (!ready(im)) return; const w = BK.w * u, h = BK.h * u;
    g.save(); g.translate(x, y); g.rotate(sway); g.beginPath(); g.moveTo(-w * 0.6, -h * 0.84); g.lineTo(-w * 0.48, -h * 0.84); g.bezierCurveTo(-w * 0.4, -h * 0.66, w * 0.4, -h * 0.66, w * 0.48, -h * 0.84); g.lineTo(w * 0.6, -h * 0.84); g.lineTo(w * 0.6, h * 0.2); g.lineTo(-w * 0.6, h * 0.2); g.closePath(); g.clip(); g.drawImage(im, -w / 2, -h, w, h); g.restore();
  }
  // 온도계: 지금 풍선 속 공기가 얼마나 더운지
  function meter(x, y, u, heat, cold) {
    const h = 0.34 * u, w = 0.05 * u, k = 0.08 + 0.92 * heat, col = cold ? '#3b8fe6' : heat < 0.4 ? '#6fb4d8' : `hsl(${46 - 44 * (heat - 0.4) / 0.6} 95% 52%)`;
    g.lineWidth = u * 0.009; g.strokeStyle = '#1f2a5c'; g.fillStyle = '#fff'; rr(x - w / 2, y - h, w, h + w * 0.6, w / 2); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y + w * 0.7, w * 0.82, 0, 7); g.fill(); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(x, y + w * 0.7, w * 0.55, 0, 7); g.fill(); rr(x - w * 0.24, y - (h - w * 0.5) * k, w * 0.48, (h - w * 0.5) * k + w * 0.5, w * 0.24); g.fill();
  }
  const board = st => { const k = Math.min(1, st.balloon.t / BOARD); return k * k * (3 - 2 * k); };
  const swayOf = st => 0.05 * Math.sin(t * 1.7) + (st.balloon?.fire ? 0.008 * Math.sin(t * 27) : 0);
  // 타고 있는 열기구의 화면 자리: 처음엔 나루에 매인 자리에서 태권 번개 쪽으로 다가옴
  const ridePos = (v, st) => [v.toX(st.x + 0.17 * (1 - board(st))), v.yOf(st.y - BALLOON.deck)];

  function balloon(v, st, b, i) {
    const { toX, yOf, unit } = v, m = st.balloons[i];
    if (st.balloon?.i === i) return;
    if (!m.done) {                                                 // 나루에 매여 기다림
      if (!seen(v, b.x0, 1.2)) return; const x = b.x0 + 0.17, y = b.h0 - BALLOON.deck + 0.012 * Math.sin(t * 1.8 + i);
      g.strokeStyle = '#6b3d16'; g.lineWidth = unit * 0.012; g.beginPath(); g.moveTo(toX(b.x0 - 0.1), yOf(b.h0 + 0.02)); g.quadraticCurveTo(toX(b.x0 - 0.04), yOf(b.h0 + 0.02), toX(x - 0.18), yOf(y + 0.12)); g.stroke();
      g.fillStyle = '#7a4322'; g.strokeStyle = '#2d1408'; g.lineWidth = unit * 0.008; rr(toX(b.x0 - 0.12), yOf(b.h0 + 0.075), unit * 0.036, unit * 0.09, unit * 0.01); g.fill(); g.stroke();
      craft(toX(x), yOf(y), unit, { heat: 0.4 + 0.08 * Math.sin(t * 2), sway: 0.03 * Math.sin(t * 1.3) });
    } else if (m.t < 7) {                                          // 내려 준 뒤 하늘로 둥실 떠나감
      const x = m.x + 0.05 - 0.1 * m.t, y = m.y - BALLOON.deck + 0.12 * m.t + 0.09 * m.t * m.t; if (!seen(v, x, 1.2) || yOf(y) < -unit * 0.4) return;
      craft(toX(x), yOf(y), unit, { heat: 0.8, fire: m.t % 1.8 < 0.8 ? 0.5 : 0, sway: 0.05 * Math.sin(t * 1.4) });
    }
  }
  function spire(v, s) { if (!seen(v, s.x)) return; const h = (s.h - SEA + 0.09) * v.unit, w = Math.min(0.34 * v.unit, h * 262 / 900), y = v.yOf(s.h + 0.015); pic('v-spire', v.toX(s.x) - w / 2, y, w, h); }
  function coldCloud(v, st, b, i, q, k) {
    if (!seen(v, q.x)) return; const { toX, yOf, unit } = v, hit = st.balloon?.i === i && st.balloon.hit[k], w = 0.5 * unit * (hit ? 1.08 : 1), h = w * 260 / 345, x = toX(q.x) + (hit && st.balloon.cold > 0 ? Math.sin(t * 40) * unit * 0.008 : 0), y = yOf(q.y + 0.02 * Math.sin(t * 1.5 + k * 2));
    const gr = g.createRadialGradient(x, y, w * 0.2, x, y, w * 0.85); gr.addColorStop(0, 'rgba(200,235,255,.55)'); gr.addColorStop(1, 'rgba(200,235,255,0)'); g.fillStyle = gr; g.fillRect(x - w, y - w, w * 2, w * 2);
    pic('v-cold', x - w / 2, y - h * 0.42, w, h);
    g.fillStyle = '#eaf7ff'; for (let j = 0; j < 7; j++) { const f = mod(t * 0.35 + j / 7, 1); g.globalAlpha = Math.sin(Math.PI * f); g.beginPath(); g.arc(x + (mod(j * 0.618, 1) - 0.5) * w * 0.9 + Math.sin(t * 2 + j) * unit * 0.02, y + h * 0.3 + f * unit * 0.4, unit * 0.009, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  // 용암 분수: 보글보글 솟았다가 떨어짐(부딪히지 않음)
  function spout(v, x, i) {
    if (!seen(v, x, 0.4)) return; const { toX, yOf, unit } = v, T = 2.6 + (i % 3) * 0.7, q = mod(t + i * 1.37, T), sx = toX(x), y0 = SEA - 0.03; if (q > 1.5) return;
    const H = 0.24 + 0.08 * (i % 3), a = Math.sin(Math.PI * Math.min(1, q / 1.5)); const gr = g.createRadialGradient(sx, yOf(y0), 0, sx, yOf(y0), unit * 0.28); gr.addColorStop(0, `rgba(255,230,120,${0.6 * a})`); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(sx - unit * 0.3, yOf(y0) - unit * 0.3, unit * 0.6, unit * 0.6);
    for (let k = 0; k < 13; k++) { const p = (q - mod(k * 0.37, 1) * 0.55) / (0.62 + 0.3 * mod(k * 0.618, 1)); if (p < 0 || p > 1) continue; const d = (mod(k * 0.7549, 1) - 0.5) * 0.44, r = unit * (0.011 + 0.017 * mod(k * 0.43, 1)) * (1 - 0.35 * p); g.fillStyle = k % 3 ? '#ff8a1e' : '#ffd84a'; g.strokeStyle = '#a5240c'; g.lineWidth = unit * 0.006; g.beginPath(); g.arc(sx + d * p * unit, yOf(y0 + 4 * H * (0.45 + 0.65 * mod(k * 0.618, 1)) * p * (1 - p)), r, 0, 7); g.fill(); g.stroke(); }
  }

  // 징검돌 하나를 미리 그려 둠: 단청 꽃은 꽃과 꽃 사이에서, 돌은 돌 틈에서 끝나 반 토막이 없음
  const stones = new Map();
  function stoneOf(s, w, unit) {
    const im = img['v-ground']; if (!ready(im)) return null; const px = unit * Math.min(2, window.devicePixelRatio || 1), old = stones.get(s); if (old && Math.abs(old.px - px) < 1) return old;
    const A = S.ground, pad = 0.03, dep = s.h - SEA + 0.1, k = im.naturalWidth / A.w, tile = A.w / 4, u = tile * (c.platforms.indexOf(s) % 2), cv = document.createElement('canvas'); cv.width = Math.ceil((w + pad * 2) * px); cv.height = Math.ceil((dep + A.lip) * px);
    const q = cv.getContext('2d'), X = x => (x - u + pad) * px, Y = y => (A.lip - y) * px, put = (y0, y1) => { const a = u - pad, n = w + pad * 2, l = Math.max(0, -a); if (l) q.drawImage(im, (A.w - l) * k, (A.lip - y0) * k, l * k, (y0 - y1) * k, 0, Y(y0), l * px, (y0 - y1) * px); q.drawImage(im, (a + l) * k, (A.lip - y0) * k, (n - l) * k, (y0 - y1) * k, l * px, Y(y0), (n - l) * px, (y0 - y1) * px); };
    const L = stoneCut(im, A, u, 1, () => 0, -A.band * 0.7, -dep), R = stoneCut(im, A, u + w, -1, () => 0, -A.band * 0.7, -dep), line = (p, go) => p.forEach(([x, y], i) => q[i || go ? 'lineTo' : 'moveTo'](X(x), Y(y)));
    q.imageSmoothingQuality = 'high'; q.save(); q.beginPath(); line(L); line(R.slice().reverse(), true); q.closePath(); q.clip(); put(-A.band * 0.7, -dep);
    const gr = q.createLinearGradient(X(u), 0, X(u + w), 0); gr.addColorStop(0, 'rgba(20,5,20,.5)'); gr.addColorStop(0.25, 'rgba(20,5,20,0)'); gr.addColorStop(0.75, 'rgba(20,5,20,0)'); gr.addColorStop(1, 'rgba(20,5,20,.5)'); q.fillStyle = gr; q.fillRect(0, 0, cv.width, cv.height); q.restore();
    q.lineJoin = q.lineCap = 'round'; q.lineWidth = 0.013 * px; q.strokeStyle = '#1f0610'; for (const p of [L, R]) { q.beginPath(); line(p); q.stroke(); }
    q.save(); q.beginPath(); if (q.roundRect) q.roundRect(X(u), Y(A.lip), w * px, (A.lip + A.band) * px, 0.045 * px); else q.rect(X(u), Y(A.lip), w * px, (A.lip + A.band) * px); q.clip(); put(A.lip, -A.band); q.restore();
    const o = { cv, pad, px }; stones.set(s, o); return o;
  }

  return {
    step(dt) { t += dt; },
    boardLift: st => st.balloon && st.balloon.t < BOARD ? 0.16 * Math.sin(Math.PI * st.balloon.t / BOARD) : 0,       // 바구니로 폴짝 뛰는 높이
    // 징검돌: 섬과 같은 풀길과 단청을 두른 돌기둥
    platform(v, s) {
      const { toX, yOf, unit } = v, A = S.ground, x0 = s.x0 - 0.03, w = s.x1 - s.x0 + 0.06, X = toX(x0), W = w * unit; if (X + W < -40 || X > v.W + 40) return true;
      const st = stoneOf(s, w, unit); if (!st) return true;
      pic('v-rock2', X - W * 0.16, yOf(SEA + 0.1), W * 1.32, W * 1.32 * 0.38);
      g.drawImage(st.cv, X - st.pad * unit, yOf(s.h + A.lip), st.cv.width / st.px * unit, st.cv.height / st.px * unit);
      return true;
    },
    back(v, st) {
      c.spouts.forEach((x, i) => spout(v, x, i));
      c.balloons.forEach((b, i) => { b.spires.forEach(s => spire(v, s)); b.colds.forEach((q, k) => coldCloud(v, st, b, i, q, k)); balloon(v, st, b, i); });
      if (seen(v, c.gateX + 0.6, 1.6)) { const h = groundHAt(c, c.gateX + 0.5) ?? 0; craft(v.toX(c.gateX + 0.72), v.yOf(h - 0.01), v.unit * 1.45, { heat: 0.35 + 0.1 * Math.sin(t * 1.6), sway: 0.02 * Math.sin(t) }); }      // 구름섬까지 갈 큰 열기구
      if (st.balloon) { const m = st.balloon, [x, y] = ridePos(v, st); craft(x, y, v.unit, { heat: m.heat, fire: m.fire ? 0.5 + 0.5 * m.heat : 0, sway: swayOf(st), cold: m.cold > 0 ? 1 : 0 }); }
    },
    hazard(v, st, h) {
      const { toX, yOf, unit } = v, x = toX(h.x);
      if (h.look === 'hot') {
        if (h.gone) return true; const im = img['v-hot'], s = 0.15 * unit, hop = h.active ? Math.abs(Math.sin(h.x * 9)) * 0.03 : 0, y = yOf(h.base + 0.068 + hop); if (!ready(im)) return true;
        const gr = g.createRadialGradient(x, y, s * 0.3, x, y, s); gr.addColorStop(0, 'rgba(255,170,50,.65)'); gr.addColorStop(1, 'rgba(255,140,30,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2);
        g.save(); g.translate(x, y); g.rotate(-(h.roll || 0) / 0.07); g.drawImage(im, -s / 2, -s / 2, s, s * im.naturalHeight / im.naturalWidth); g.restore(); return true;
      }
      if (h.look === 'bomb') {                                      // 하늘에서 떨어지는 화산돌: 떨어질 자리에 빛나는 동그라미가 먼저 보임
        if (h.state === 'hang') return true;
        if (h.state === 'down') { const s = 0.15 * unit; pic('v-rock1', x - s / 2, yOf(h.base - 0.012) - s * 0.67, s, s * 0.67); return true; }
        g.strokeStyle = `rgba(255,${120 + 90 * Math.sin(t * 18)},40,.95)`; g.lineWidth = unit * 0.012; g.beginPath(); g.ellipse(x, yOf(h.base) + 1, unit * 0.085, unit * 0.02, 0, 0, 7); g.stroke();
        const k = h.state === 'shake' ? 1 - Math.min(1, h.st / 0.5) : 0, y = (h.y ?? h.base + 0.6) + 1.3 * k * k, s = 0.3 * unit; pic('v-bomb', x - s * 0.32 + Math.sin(t * 40) * unit * 0.004, yOf(y - 0.01) - s, s * 161 / 251, s); return true;
      }
      return false;
    },
    front(v, st) {
      if (!st.balloon) return; const m = st.balloon, [x, y] = ridePos(v, st); if (m.t > BOARD * 0.75) basketFront(x, y, v.unit, swayOf(st));
      meter(x + v.unit * 0.33, y - v.unit * 0.1, v.unit, m.heat, m.cold > 0);
    },
  };
}
