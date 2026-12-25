// 바람섬 그리기: 하늘과 바다는 화면 어디에서든 끝이 없게(빈 공간 없음), 땅은 높이 함수를 그대로 따라 휘어지게 한 덩어리로 그린다.
import { groundH, flowK } from './runner.js';
import { stoneCut } from './stone-edge.js';
import { ART, SKINS } from './wind-art.js';

const hash = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const mod = (a, n) => ((a % n) + n) % n;
const lerp = (a, b, k) => a + (b - a) * k;
export const SEA = -0.1;
const CAP = 0.045;               // 섬 끝 모서리 둥글기
const CHUNK = 0.8;               // 미리 그려 두는 땅 조각의 폭

// 땅을 섬(이어진 덩어리)으로 묶음. 틈이나 높은 턱에서만 나뉨
export function islands(ground) {
  const out = [];
  for (const s of ground.slice().sort((a, b) => a.x0 - b.x0)) {
    const cur = out[out.length - 1], end = cur && groundH(cur.segs[cur.segs.length - 1], cur.x1);
    if (cur && Math.abs(cur.x1 - s.x0) < 0.011 && Math.abs(end - s.h) < 0.02) { cur.segs.push(s); cur.x1 = s.x1; }
    else out.push({ x0: s.x0, x1: s.x1, segs: [s], tuck: cur && Math.abs(cur.x1 - s.x0) < 0.011 ? s.x0 : null });
  }
  return out;
}
export const islandH = (is, x) => { const cx = Math.min(is.x1, Math.max(is.x0, x)); return groundH(is.segs.find(s => cx <= s.x1) || is.segs[is.segs.length - 1], cx); };

// 그림마다 재어 둔 값: 땅 그림의 풀 위끝, 단청 아래끝, 한 바퀴 폭 / 풍차 몸통에서 가운데 축의 자리
export function createWind(g, img, course, S = SKINS.wind) {
  const P = S.p + '-';
  const isl = islands(course.ground);
  const c = { ...course, tex: S.ground, millHub: ART.millHub, hAt: x => { const s = course.ground.find(q => x >= q.x0 && x <= q.x1); return s && groundH(s, x); } };
  const chunks = new Map();
  let sea = null, seaKey = '', t = 0;
  const parts = [], fxLeaves = [];
  const ready = im => im && im.complete && im.naturalWidth;

  // ---- 하늘 ----
  function sky(v) {
    const { W, H, camY } = v, k = Math.min(1, camY / 2.2);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, k > 0.5 ? S.skyHi : S.sky[0]); gr.addColorStop(0.45, S.sky[1]); gr.addColorStop(0.8, S.sky[2]); gr.addColorStop(1, S.sky[3]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (S.sun) {                                                     // 낮게 뜬 늦은 오후의 해
      const x = W * 0.74, y = v.horizon - v.unit0 * 0.5, r = v.unit0 * 0.12, h = g.createRadialGradient(x, y, r * 0.6, x, y, r * 4.6); h.addColorStop(0, 'rgba(255,250,215,.95)'); h.addColorStop(0.28, 'rgba(255,236,160,.5)'); h.addColorStop(1, 'rgba(255,226,140,0)');
      g.fillStyle = h; g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }
  // 밤하늘: 반짝이는 별, 달, 세 겹으로 너울거리는 오로라
  let ribbons = null;
  function night(v, st) {
    const { W, unit0, horizon } = v, up = v.camY * 0.05 * unit0;
    for (let i = 0; i < 90; i++) { const x = mod(hash(i) * (W + 60) - st.x * unit0 * 0.012, W + 60) - 30, y = hash(i + 200) * horizon * 0.86, a = 0.45 + 0.4 * Math.sin(t * (0.8 + hash(i + 9) * 2) + i); g.globalAlpha = Math.max(0.12, a) * (1 - 0.5 * y / horizon); g.fillStyle = i % 7 ? '#ffffff' : '#ffe9a8'; g.beginPath(); g.arc(x, y, unit0 * (0.0022 + 0.0034 * hash(i + 77)), 0, 7); g.fill(); }
    g.globalAlpha = 1; if (S.space) return space(v, st, up);
    if (!ribbons) ribbons = [['120,255,214', '80,190,255'], ['190,150,255', '110,230,255'], ['110,245,190', '170,130,255']].map(([a, b]) => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const q = cv.getContext('2d'), gr = q.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, `rgba(${b},0)`); gr.addColorStop(0.45, `rgba(${b},.28)`); gr.addColorStop(0.86, `rgba(${a},.85)`); gr.addColorStop(1, `rgba(${a},0)`); q.fillStyle = gr; q.fillRect(0, 0, 4, 128); return cv; });
    const s = Math.max(5, W / 170);
    ribbons.forEach((cv, k) => { for (let x = -s; x < W + s; x += s) { const u = x / unit0 + st.x * 0.03 + k * 3.7, wv = Math.sin(u * 1.7 + t * 0.22 + k) + 0.55 * Math.sin(u * 3.9 - t * 0.31) + 0.25 * Math.sin(u * 9 + t * 0.6), h = unit0 * (0.3 + 0.1 * Math.sin(u * 2.3 + t * 0.4) + 0.05 * Math.sin(u * 21 + t * 1.1)), y = horizon * (0.3 + k * 0.14) + wv * unit0 * 0.065 + up; g.globalAlpha = (0.42 + 0.28 * Math.sin(u * 0.9 + t * 0.27 + k * 2)) * 0.85; g.drawImage(cv, x, y - h, s + 0.7, h); } });
    g.globalAlpha = 1;
    const x = W * 0.78, y = horizon - unit0 * 0.72 + up, r = unit0 * 0.085, h = g.createRadialGradient(x, y, r * 0.7, x, y, r * 4); h.addColorStop(0, 'rgba(255,246,205,.7)'); h.addColorStop(0.3, 'rgba(210,225,255,.25)'); h.addColorStop(1, 'rgba(190,210,255,0)');
    g.fillStyle = h; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); g.fillStyle = '#fff6d2'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(226,205,150,.55)'; for (const [a, b, q] of [[-0.35, -0.2, 0.2], [0.3, 0.32, 0.26], [0.25, -0.45, 0.13]]) { g.beginPath(); g.arc(x + a * r, y + b * r, q * r, 0, 7); g.fill(); }
  }
  // 하늘 끝: 은하수, 고리 달린 큰 별, 가끔 지나가는 별똥별
  let milky = null;
  function space(v, st, up) {
    const { W, unit0: u, horizon } = v;
    if (!milky) { milky = document.createElement('canvas'); milky.width = 512; milky.height = 128; const q = milky.getContext('2d'); for (let i = 0; i < 90; i++) { const x = hash(i) * 512, y = 64 + (hash(i + 40) + hash(i + 80) - 1) * 46, r = 14 + 26 * hash(i + 120), gr = q.createRadialGradient(x, y, 0, x, y, r), a = 0.1 * (1 - Math.abs(y - 64) / 60) * Math.min(1, Math.min(x, 512 - x) / 90); gr.addColorStop(0, `rgba(${['190,150,255', '255,190,230', '150,200,255'][i % 3]},${a * 2.1})`); gr.addColorStop(1, 'rgba(190,150,255,0)'); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 150; i++) { q.fillStyle = `rgba(255,246,225,${0.3 + 0.6 * hash(i + 7)})`; q.beginPath(); q.arc(hash(i + 300) * 512, 64 + (hash(i + 500) + hash(i + 700) - 1) * 50, 0.35 + 0.7 * hash(i), 0, 7); q.fill(); } }
    g.save(); g.translate(W * 0.42 - st.x * u * 0.01, horizon * 0.34 + up); g.rotate(-0.3); const mw = Math.max(W * 1.25, u * 2.4); g.globalAlpha = 0.9; g.drawImage(milky, -mw / 2, -mw * 0.17, mw, mw * 0.34); g.restore(); g.globalAlpha = 1;
    const x = W * 0.8 - st.x * u * 0.008, y = horizon - u * 0.74 + up, r = u * 0.1, h = g.createRadialGradient(x, y, r * 0.8, x, y, r * 3.6); h.addColorStop(0, 'rgba(255,214,170,.5)'); h.addColorStop(1, 'rgba(255,190,200,0)'); g.fillStyle = h; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    const ring = (a, b) => { g.save(); g.translate(x, y); g.rotate(-0.36); for (const [k, w, col] of [[1.9, 0.2, '#ffe2a6'], [1.58, 0.13, '#e8a25e']]) { g.strokeStyle = col; g.lineWidth = r * w; g.beginPath(); g.ellipse(0, 0, r * k, r * k * 0.27, 0, a, b); g.stroke(); } g.restore(); };
    ring(Math.PI, Math.PI * 2); const b = g.createLinearGradient(x - r, y - r, x + r, y + r); b.addColorStop(0, '#ffe7b8'); b.addColorStop(0.5, '#f2a873'); b.addColorStop(1, '#a45a86'); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,240,205,.45)'; g.lineWidth = r * 0.13; for (const k of [-0.5, -0.05, 0.42]) { g.beginPath(); g.ellipse(x, y + k * r, r * 1.2, r * 0.24, -0.36, 0, Math.PI); g.stroke(); } g.restore(); ring(0, Math.PI);
    const c0 = Math.floor(t / 4.2), q = (t / 4.2 - c0) * 4.2 / 0.9; if (q < 1) { const sx = W * (0.15 + 0.6 * hash(c0 + 3)) + q * u * 0.7, sy = horizon * (0.08 + 0.25 * hash(c0 + 8)) + q * u * 0.26 + up, gr = g.createLinearGradient(sx, sy, sx - u * 0.34, sy - u * 0.13); gr.addColorStop(0, `rgba(255,250,220,${Math.sin(Math.PI * q)})`); gr.addColorStop(1, 'rgba(255,250,220,0)'); g.strokeStyle = gr; g.lineWidth = u * 0.008; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - u * 0.34, sy - u * 0.13); g.stroke(); }
  }
  // 구름: 가로로도 위로도 끝없이 이어지는 칸마다 하나씩. 카메라가 올라가면 위쪽 구름이 내려와 보임
  function clouds(v, st, par, size, seed, alpha) {
    const { W, unit, horizon } = v, cw = 1.5 * size / 0.3, ch = 0.42;
    const ox = st.x * par + t * 0.012 * par * 4;
    g.globalAlpha = alpha;
    const i0 = Math.floor((ox - v.heroOff / unit - size) / cw), i1 = Math.ceil((ox + (W - v.heroOff) / unit + size) / cw);
    const rows = Math.ceil(horizon / unit / ch) + 1;
    for (let r = 0; r < rows; r++) for (let i = i0; i <= i1; i++) {
      const h = hash(i * 7 + r * 131 + seed); if (h < 0.3) continue;
      const im = img[P + 'cloud' + (1 + Math.floor(h * 97) % 4)]; if (!ready(im)) continue;
      const s = size * (0.75 + 0.5 * hash(i * 3 + r * 17 + seed)), x = v.heroSX + ((i + hash(i + r * 5 + seed) * 0.6) * cw - ox) * unit;
      const y = horizon - (0.42 + r * ch + (hash(i * 13 + r + seed) - 0.5) * 0.24) * unit;
      const w = s * unit, hh = w * im.naturalHeight / im.naturalWidth;
      if (y > -hh && y < v.H + hh) g.drawImage(im, x - w / 2, y - hh / 2, w, hh);
    }
    g.globalAlpha = 1;
  }
  // 먼 섬: 한 장을 좌우로 뒤집어 가며 이어 붙임(이음새 없음). 아래끝은 수평선
  function farIsles(v, st, par, height, alpha, seedShift, sink = 0) {   // sink: 산봉우리만 보이게 아래를 수평선 밑으로 숨김
    const im = img[P + 'isles']; if (!ready(im)) return;
    const h = height * v.unit, w = h * im.naturalWidth / im.naturalHeight, off = (st.x * par + seedShift) * v.unit;
    const first = Math.floor((off - v.heroOff) / w);
    const y0 = v.horizon - h * (1 - sink);
    g.save(); g.beginPath(); g.rect(0, -10, v.W, v.horizon + 10); g.clip(); g.globalAlpha = alpha;
    for (let i = first; ; i++) {
      const x = v.heroSX + i * w - off; if (x > v.W) break;
      if (mod(i, 2)) { g.save(); g.translate(x + w, y0); g.scale(-1, 1); g.drawImage(im, -0.5, 0, w + 1, h + 1); g.restore(); }
      else g.drawImage(im, x - 0.5, y0, w + 1, h + 1);
    }
    g.restore(); g.globalAlpha = 1;
  }

  // ---- 바다: 비늘 물결 무늬 타일 하나를 줄마다 어긋나게 깔기 ----
  function seaTile(unit) {
    const key = Math.round(unit); if (seaKey === key) return sea;
    seaKey = key;
    const make = (r, base, dark, line) => {
      const k = 2, cv = document.createElement('canvas'); cv.width = Math.round(r * 2 * k); cv.height = Math.round(r * 1.25 * k);
      const q = cv.getContext('2d'); q.scale(cv.width / (r * 2), cv.height / (r * 1.25));
      for (const cx of [0, r * 2, r]) { /* 가운데 비늘이 맨 위 */
        q.beginPath(); q.arc(cx, r * 1.02, r, Math.PI, 0); q.lineTo(cx + r, r * 1.3); q.lineTo(cx - r, r * 1.3); q.closePath(); if (cx !== r) continue;
        const gr = q.createLinearGradient(0, 0, 0, r * 1.25); gr.addColorStop(0, base); gr.addColorStop(1, dark); q.fillStyle = gr; q.fill();
        q.strokeStyle = line; for (const [m, lw] of [[0.97, 0.05], [0.72, 0.035], [0.47, 0.03]]) { q.lineWidth = r * lw * 1.4; q.beginPath(); q.arc(cx, r * 1.02, r * m, Math.PI, 0); q.stroke(); }
      }
      return cv;
    };
    sea = { far: make(unit * 0.055, ...S.far), near: make(unit * 0.085, ...S.near) };
    return sea;
  }
  function scales(tile, W, y0, y1, r, scroll, grow = 0) {
    let y = y0, row = 0;
    while (y < y1 + r) {
      const k = 1 + grow * row, w = r * 2 * k, h = r * 1.25 * k;
      const dx = Math.sin(t * 0.9 + row * 0.9) * r * 0.18, off = mod(scroll * k + (row % 2 ? w / 2 : 0) + dx, w);
      const bob = Math.sin(t * 1.3 + row * 1.7) * r * 0.06;
      for (let x = -off; x < W; x += w) g.drawImage(tile, x, y + bob, w + 0.6, h + 0.6);
      y += h * 0.42; row++;
    }
  }
  function backSea(v, st) {
    const { W, H, unit, horizon } = v; if (horizon > H) return;
    const gr = g.createLinearGradient(0, horizon, 0, Math.max(horizon + 1, H)); S.seaBack.forEach((q, i) => gr.addColorStop([0, 0.12, 1][i], q));
    g.fillStyle = gr; g.fillRect(0, horizon, W, H - horizon + 1);
    if (S.night) { const m = g.createLinearGradient(0, horizon - unit * 0.16, 0, horizon + unit * 0.02); m.addColorStop(0, `rgba(${S.mist || '169,191,236'},0)`); m.addColorStop(1, `rgba(${S.mist || '169,191,236'},.85)`); g.fillStyle = m; g.fillRect(0, horizon - unit * 0.16, W, unit * 0.18); }   // 구름 바다의 뽀얀 안개
    g.save(); g.beginPath(); g.rect(0, horizon + unit * 0.012, W, H); g.clip(); g.globalAlpha = 0.75;
    scales(seaTile(v.unit0).far, W, horizon + unit * 0.012, H, unit * 0.055, st.x * unit * 0.45, 0.05);
    g.restore(); g.globalAlpha = 1;
  }

  // ---- 땅 ----
  // 땅 그림을 아주 얇은 세로 조각으로 잘라, 조각마다 그 자리 땅 높이에 맞춰 붙임 → 비탈에서도 풀, 단청, 돌이 끊기지 않고 휘어짐
  // 돌벽을 아래로 거울처럼 이어 붙여 높은 섬에서도 모자라지 않게(이음새 없음)
  let tall = null;
  function groundTex() {
    const im = img[P + 'ground']; if (tall || !ready(im)) return tall;
    const W = im.naturalWidth, H = im.naturalHeight, y0 = S.ground.stoneY, sh = H - y0, N = Math.max(2, Math.ceil((2000 - H) / sh));
    tall = document.createElement('canvas'); tall.width = W; tall.height = H + sh * N; const q = tall.getContext('2d');
    q.drawImage(im, 0, 0);
    for (let k = 0; k < N; k++) { if (k % 2) q.drawImage(im, 0, y0, W, sh, 0, H + sh * k - 1, W, sh + 1); else { q.save(); q.translate(0, H + sh * (k + 1)); q.scale(1, -1); q.drawImage(im, 0, y0, W, sh, 0, 0, W, sh + 1); q.restore(); } }
    return tall;
  }
  // 섬 양쪽 끝에서 돌벽이 끝나는 선. 다른 땅과 맞붙은 끝(높은 턱)은 바위가 가려 주므로 곧게 둠
  function cutsOf(is, im) {
    const cut = (x, side) => isl.some(o => o !== is && Math.abs((side > 0 ? o.x1 : o.x0) - x) < 0.011) ? null : stoneCut(im, S.ground, x, side, a => islandH(is, a), islandH(is, x) - S.ground.band * 0.7, SEA - 0.12);
    return is.cuts || (is.cuts = [[is.x0, 1, cut(is.x0, 1)], [is.x1, -1, cut(is.x1, -1)]]);
  }
  function chunkOf(is, ii, n, unit, dpr) {
    const key = `${ii}:${n}:${Math.round(unit * dpr)}`; let ch = chunks.get(key);
    if (ch) { chunks.delete(key); chunks.set(key, ch); return ch; }
    const im = groundTex(); if (!im) return null;
    const x0 = n * CHUNK, x1 = x0 + CHUNK, px = unit * dpr, A = S.ground, ppu = im.width / A.w;      // 그림 px / 월드
    let top = -9; for (let k = 0; k <= 16; k++) top = Math.max(top, islandH(is, x0 + CHUNK * k / 16));
    top += A.lip + 0.02; const bot = SEA - 0.1;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(CHUNK * px) + 2; cv.height = Math.ceil((top - bot) * px);
    const q = cv.getContext('2d'); q.imageSmoothingQuality = 'high';
    const toY = h => (top - h) * px, step = 2;
    const strip = (p, wx, y, from, len) => { const u = mod(wx, A.w) * ppu; q.drawImage(im, u, from * ppu, Math.min(step / px * ppu, im.width - u), len * ppu, p, toY(y), step + 0.5, len * px); };
    // 돌벽: 섬 끝에서는 돌과 돌 사이 틈을 따라 잘라서 온전한 돌로 끝남
    const cuts = cutsOf(is, im), line = pts => pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo']((x - x0) * px, toY(y)));
    q.save();
    for (const [ex, side, pts] of cuts) if (ex > x0 - 0.2 && ex < x1 + 0.2) {
      const far = ((side > 0 ? x1 : x0) + side - x0) * px, e = pts || [[ex + side * 0.035, 9], [ex + side * 0.035, -9]];
      q.beginPath(); line(e); q.lineTo((e[e.length - 1][0] - x0) * px, cv.height + 9); q.lineTo(far, cv.height + 9); q.lineTo(far, -9); q.lineTo((e[0][0] - x0) * px, -9); q.closePath(); q.clip();
    }
    for (let p = 0; p < cv.width; p += step) { const wx = x0 + (p + step / 2) / px; if (wx < is.x0 - 0.03 || wx > is.x1 + 0.03) continue; const h = islandH(is, wx), f = A.lip + A.band * 0.7; strip(p, wx, h - A.band * 0.7, f, h + A.lip - bot - f); }
    q.restore();
    q.lineJoin = q.lineCap = 'round'; q.lineWidth = 0.013 * px; q.strokeStyle = `rgb(${S.shade.split(',').map(n => n * 0.55 | 0)})`;
    for (const [ex, , pts] of cuts) if (pts && ex > x0 - 0.2 && ex < x1 + 0.2) { q.beginPath(); line(pts); q.stroke(); }
    // 풀길과 단청: 모서리는 둥글게
    for (let p = 0; p < cv.width; p += step) {
      const wx = x0 + (p + step / 2) / px; if (wx < is.x0 || wx > is.x1) continue;
      const d = Math.min(wx - is.x0, is.x1 - wx), e = d < CAP ? CAP - Math.sqrt(CAP * CAP - (CAP - d) ** 2) : 0;
      const inset = d < 0.035 ? 1 - Math.sqrt(1 - (1 - d / 0.035) ** 2) : 0;                                       // 단청 아래 모서리도 둥글게
      strip(p, wx, islandH(is, wx) - e * 0.8 + A.lip, 0, A.lip + A.band * (1 - inset * 0.6));
    }
    // 그늘: 아래로 갈수록 바다빛으로 짙게, 섬 끝은 둥글게 보이도록 어둡게
    q.globalCompositeOperation = 'source-atop';
    for (let p = 0; p < cv.width; p += 4) {
      const wx = x0 + p / px, y = toY(islandH(is, wx) - 0.12), gr = q.createLinearGradient(0, y, 0, y + 0.7 * px);
      gr.addColorStop(0, `rgba(${S.shade},0)`); gr.addColorStop(1, `rgba(${S.shade},.62)`); q.fillStyle = gr; q.fillRect(p, y, 4, cv.height);
    }
    for (const [ex, dir] of [[is.x0, 1], [is.x1, -1]]) if (ex > x0 - 0.2 && ex < x1 + 0.2) {
      const a = (ex - x0) * px, b = a + dir * 0.13 * px, gr = q.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, 'rgba(15,20,45,.5)'); gr.addColorStop(1, 'rgba(15,20,45,0)');
      const o = a - dir * 0.03 * px; q.fillStyle = gr; q.fillRect(Math.min(o, b), 0, Math.abs(b - o), cv.height);
    }
    q.globalCompositeOperation = 'source-over';
    ch = { cv, top, x0 }; chunks.set(key, ch);
    while (chunks.size > 9) chunks.delete(chunks.keys().next().value);
    return ch;
  }
  // 섬 하나의 장식: 풀, 꽃, 바위, 소나무. 자리는 늘 같음
  const deco = isl.map((is, ii) => {
    const out = [], busy = [...c.hazards.map(h => h.home), ...c.mills.map(m => m.x), ...c.winds.filter(w => w.kind === 'up').map(w => (w.x0 + w.x1) / 2), ...(c.tramps || []).map(p => p.x), ...(c.slings || []).map(p => p.x), ...(c.balloons || []).map(b => b.x0 + 0.05), ...(c.plates || []).flatMap(p => [p.x0 - 0.42, p.x0, p.x1, p.fence ?? p.x1 + 0.1]), ...(c.cars || []).flatMap(b => [b.x0 - 0.1, b.x1 + 0.12]), ...(c.jet ? c.ground.flatMap(s => [s.x1 - 0.28]) : []), ...(c.rcarts || []).flatMap(b => [b.x0 - 0.28, b.x0 + 0.1, b.x0 + 0.45, b.x1 + 0.12, ...b.rocks.map(k => k.x), ...b.ramps.flatMap(r => [r.x0 - 0.1, r.x0 + 0.2, r.x0 + 0.5, r.to + 0.42])])];
    for (let k = 0, x = is.x0 + 0.12; x < is.x1 - 0.1; k++, x += 0.17 + hash(k + ii * 31) * 0.3) {
      const r = hash(k * 5 + ii * 77), near = busy.some(b => Math.abs(b - x) < 0.24); if (near) continue;
      const wide = is.x1 - is.x0 > 2 && x > is.x0 + 0.4 && x < is.x1 - 0.4;
      const [n, s] = r > 0.93 && wide ? [P + S.deco.tree[k % 2], S.deco.h] : r > 0.84 && wide ? [P + 'rock2', 0.12] : r > 0.66 ? [P + 'flower1', 0.085] : r > 0.5 ? [P + 'flower2', 0.085] : [P + 'grass', 0.085];
      out.push({ n, s: s * (0.85 + 0.3 * hash(k + 3)), x, sway: n === P + 'grass' || n.startsWith(P + 'flower') });
    }
    return out;
  });
  function stand(name, x, y, h, v, skew = 0, flip = false) {
    const im = img[name]; if (!ready(im)) return; const hh = h * v.unit, w = hh * im.naturalWidth / im.naturalHeight, sx = v.toX(x);
    if (sx < -w || sx > v.W + w) return;
    g.save(); g.translate(sx, v.yOf(y)); g.transform(flip ? -1 : 1, 0, skew, 1, 0, 0); g.drawImage(im, -w / 2, -hh, w, hh); g.restore();
  }
  function drawGround(v, st, dpr) {
    const { toX, yOf, unit, W } = v, wx0 = st.x - v.heroOff / unit, wx1 = wx0 + W / unit;
    // 오른쪽 섬부터 그려서, 턱의 바위 밑동이 앞쪽 낮은 땅에 자연스럽게 묻히게 함
    for (let ii = isl.length - 1; ii >= 0; ii--) {
      const is = isl[ii];
      if (is.x1 < wx0 - 0.6 || is.x0 > wx1 + 0.6) continue;
      for (const d of deco[ii]) if (d.x > wx0 - 0.4 && d.x < wx1 + 0.4) {
        const push = flowK(c, d.x), wind = push > 1 ? -0.35 : push < 1 ? 0.4 : -0.05;                  // 바람 부는 쪽으로 눕는 풀
        stand(d.n, d.x, islandH(is, d.x) - 0.006, d.s, v, d.sway ? wind + 0.12 * Math.sin(t * 4 + d.x * 5) : 0);
      }
      for (let n = Math.floor(Math.max(is.x0 - 0.03, wx0 - 0.02) / CHUNK); n * CHUNK < Math.min(is.x1 + 0.03, wx1 + 0.02); n++) {
        const ch = chunkOf(is, ii, n, v.unit0, dpr); if (!ch) continue; const z = unit / v.unit0 / dpr;
        g.drawImage(ch.cv, toX(ch.x0), yOf(ch.top), ch.cv.width * z, ch.cv.height * z);
      }
      // 섬 밑동: 물가 바위가 돌벽과 바다를 이어 줌
      stand(P + 'rock2', is.x0 + 0.05, SEA - 0.05, 0.17, v); stand(P + 'rock1', is.x1 - 0.07, SEA - 0.05, 0.16, v, 0, true);
      // 높은 턱: 네모난 벽 대신 이끼 낀 바위 절벽이 아래 땅과 이어 줌
      if (is.tuck !== null) {
        const lo = groundAtLow(is.tuck), hi = islandH(is, is.tuck), hgt = hi - lo;
        const th = S.space ? Math.min(0.85, hi - SEA + 0.1) : hi - SEA + 0.1;                         // 계단 탑처럼 높은 턱에서는 바위 기둥이 너무 커지지 않게
        if (th < hi - SEA + 0.09) { const t2 = lo - SEA + 0.08; stand(P + 'tower', is.tuck + t2 * 0.12, SEA - 0.06, t2, v); }                     // 아래쪽 틈은 바위 기둥을 하나 더 받쳐서 메움
        if (S.tower) stand(P + 'tower', is.tuck + (th - 0.1) * 0.15, hi + 0.04 - th, th, v); else stand(P + 'cliff', is.tuck + 0.2, SEA - 0.06, hi - SEA + 0.02, v);
        stand(P + 'grass', is.tuck + 0.02, hi - 0.02, 0.09, v, 0.1 * Math.sin(t * 4));
      }
    }
  }
  const groundAtLow = x => { const p = isl.find(i => Math.abs(i.x1 - x) < 0.02); return p ? islandH(p, x) : 0; };

  // ---- 바람 ----
  const COL = S.hot ? ['rgba(255,246,214,.9)', 'rgba(255,206,120,.75)', 'rgba(255,150,70,.7)'] : ['rgba(255,255,255,.85)', 'rgba(205,244,250,.7)', 'rgba(150,226,240,.6)'], GLOW = S.hot ? [255, 214, 130] : [214, 247, 252], LEAF = S.hot ? 'v-leaf' : 'w-leaf', FAN = S.hot ? 'v-vent' : 'w-fan';
  function upStream(w, v, st, front, noGlow = false) {
    const { toX, yOf, unit } = v, cx = (w.x0 + w.x1) / 2, wd = w.x1 - w.x0, x0 = toX(cx); if (x0 < -unit * 1.4 || x0 > v.W + unit * 1.4) return;
    const hgt = w.top + 0.42 - w.base, N = front ? 4 : 9;
    if (!front && !noGlow) { const m = glow(), gw = wd * 1.5 * unit; g.drawImage(m, x0 - gw / 2, yOf(w.base + hgt), gw, hgt * unit); }
    // 빙글 돌며 솟는 바람 줄기: 꼬리는 가늘고 머리는 굵게, 끝은 동그랗게 말림
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < N; i++) {
      const ph = hash(i + (front ? 40 : 0) + w.x0), k = mod(t * (0.5 + ph * 0.22) + ph + i / N, 1), L = 0.34, M = 18, fr = 8.5;
      const amp = q => wd * (0.2 + 0.24 * q) * unit, px = q => x0 + Math.sin(ph * 40 + q * fr) * amp(q), py = q => yOf(w.base + q * hgt);
      const a = Math.sin(Math.PI * k) ** 0.8 * (front ? 0.5 : 0.95), lw = unit * (front ? 0.013 : 0.02 + 0.012 * ph);
      g.strokeStyle = COL[i % 3];
      for (let m = 1; m <= M; m++) { const q0 = k - L + L * (m - 1) / M, q1 = k - L + L * m / M; if (q1 <= 0) continue; g.globalAlpha = a * (m / M); g.lineWidth = lw * (0.25 + 0.75 * m / M); g.beginPath(); g.moveTo(px(Math.max(0, q0)), py(Math.max(0, q0))); g.lineTo(px(q1), py(q1)); g.stroke(); }
      const ex = px(k), ey = py(k), r = unit * 0.036 * (0.7 + ph), d = Math.cos(ph * 40 + k * fr) > 0 ? 1 : -1;
      g.globalAlpha = a; g.lineWidth = lw; g.beginPath(); g.moveTo(ex, ey);
      for (let m = 1; m <= 14; m++) { const an = m / 14 * Math.PI * 1.7, rr = r * (1 - m / 19); g.lineTo(ex + d * Math.sin(an) * rr, ey - r + Math.cos(an) * rr); }
      g.stroke();
      if (!front && i % 3 === 0 && ready(img[LEAF])) { const im = img[LEAF], s = unit * 0.05; g.save(); g.translate(px(k) + d * unit * 0.06, py(k)); g.rotate(t * 3 + i); g.drawImage(im, -s / 2, -s / 2, s, s * im.naturalHeight / im.naturalWidth); g.restore(); }
    }
    g.globalAlpha = 1;
  }
  // 바람 기둥의 은은한 빛: 가장자리가 딱딱하지 않게 부드럽게 사라지는 그림을 한 번만 만들어 둠
  let glowC = null;
  function glow() {
    if (glowC) return glowC; glowC = document.createElement('canvas'); glowC.width = 96; glowC.height = 128; const q = glowC.getContext('2d'), d = q.createImageData(96, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 96; x++) { const h = 1 - y / 127, wd = 0.42 + 0.5 * h, u = Math.abs(x - 47.5) / 47.5 / wd, a = u >= 1 ? 0 : (Math.cos(Math.PI * u) + 1) / 2; const i = (y * 96 + x) * 4; d.data[i] = GLOW[0]; d.data[i + 1] = GLOW[1]; d.data[i + 2] = GLOW[2]; d.data[i + 3] = 255 * 0.62 * a * Math.min(1, (1 - h) * 1.5) * Math.min(1, h * 8 + 0.4); }
    q.putImageData(d, 0, 0); return glowC;
  }
  function flow(w, v, st) {
    const { toX, yOf, unit } = v, dir = w.k > 1 ? 1 : -1, sp = w.k > 1 ? 1.5 : 0.85, len = w.x1 - w.x0;
    g.lineCap = 'round'; const n = Math.round(len * 3.2);
    for (let i = 0; i < n; i++) {
      const r = hash(i * 3 + w.x0), q = mod(hash(i) + dir * t * sp * (0.7 + 0.5 * r) / len, 1), x = w.x0 + q * len, sx = toX(x); if (sx < -unit || sx > v.W + unit) continue;
      const gy = c.hAt(x), y = gy + 0.1 + r * 0.85, a = Math.min(1, Math.min(q, 1 - q) * 9) * 0.8, L = (0.2 + 0.22 * hash(i + 9)) * unit;
      g.globalAlpha = a; g.strokeStyle = COL[i % 2]; g.lineWidth = unit * (0.008 + 0.008 * r);
      g.beginPath(); g.moveTo(sx - dir * L, yOf(y)); g.quadraticCurveTo(sx - dir * L * 0.5, yOf(y + 0.03 * Math.sin(t * 2 + i)), sx, yOf(y));
      if (i % 3 === 0) { const rr = unit * 0.035; for (let m = 0; m <= 10; m++) { const an = m / 10 * Math.PI * 1.6; g.lineTo(sx + dir * Math.sin(an) * rr * (1 - m / 13), yOf(y) - rr + Math.cos(an) * rr * (1 - m / 13)); } }
      g.stroke();
      if (i % 4 === 1 && ready(img['w-leaf'])) { const im = img['w-leaf'], s = unit * 0.05; g.save(); g.translate(sx, yOf(y + 0.05 * Math.sin(t * 3 + i))); g.rotate(t * 4 * dir + i); g.drawImage(im, -s / 2, -s / 2, s, s * im.naturalHeight / im.naturalWidth); g.restore(); }
    }
    g.globalAlpha = 1;
  }
  // 바람개비: 바람 세기와 방향을 눈으로 보여 줌
  const wheels = S.wheels.filter(x => c.hAt(x) !== undefined);
  function pinwheels(v) {
    const im = img['w-pinwheel']; if (!ready(im)) return;
    for (const x of wheels) {
      const sx = v.toX(x); if (sx < -80 || sx > v.W + 80) continue; const y = c.hAt(x), k = flowK(c, x), h = 0.2, s = 0.12 * v.unit;
      g.strokeStyle = '#6b3d16'; g.lineWidth = v.unit * 0.012; g.beginPath(); g.moveTo(sx, v.yOf(y - 0.01)); g.lineTo(sx, v.yOf(y + h)); g.stroke();
      g.save(); g.translate(sx, v.yOf(y + h)); g.rotate(t * (k > 1 ? 13 : k < 1 ? -9 : 2.5) + x); g.drawImage(im, -s / 2, -s / 2, s, s * im.naturalHeight / im.naturalWidth); g.restore();
    }
  }
  function mills(v, st) {
    c.mills.forEach((m, i) => {
      const cx = v.toX(m.x), cy = v.yOf(m.y), u = v.unit; if (cx < -u * 2 || cx > v.W + u * 2) return;
      const tw = img['w-mill'], bl = img['w-blade'];
      if (ready(tw)) { const hub = c.millHub, hh = (m.y - (SEA - 0.06)) / (1 - hub.y) * u, w = hh * tw.naturalWidth / tw.naturalHeight; g.drawImage(tw, cx - w * hub.x, cy - hh * hub.y, w, hh); }
      if (ready(bl)) for (let k = 0; k < 4; k++) {
        const L = (m.r + 0.05) * u, w = Math.min(L * 0.3, L * bl.naturalWidth / bl.naturalHeight);
        g.save(); g.translate(cx, cy); g.rotate(-(st.mills[i].a + k * Math.PI / 2) + Math.PI / 2); g.drawImage(bl, -w / 2, -L, w, L); g.restore();
      }
      const r = u * 0.075, gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.6, '#f5b52e'); gr.addColorStop(1, '#b8740f');
      g.fillStyle = gr; g.strokeStyle = '#3a2208'; g.lineWidth = u * 0.01; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
    });
  }
  function fans(v) {
    for (const w of c.winds) if (w.kind === 'up') { const land = c.hAt((w.x0 + w.x1) / 2) !== undefined, wd = land ? 0.5 : 0.72, im = img[FAN]; if (!ready(im)) continue;
      const W = wd * v.unit, h = W * im.naturalHeight / im.naturalWidth, bob = land ? 0 : 0.008 * Math.sin(t * 1.6 + w.x0); g.drawImage(im, v.toX((w.x0 + w.x1) / 2) - W / 2, v.yOf((land ? w.base - 0.03 : SEA - 0.06) + bob) - h, W, h); }
  }

  return {
    step(dt, st) {
      t += dt;
      for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 2.4 * dt; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > 0.8) parts.splice(i, 1);
      for (const p of fxLeaves) p.t += dt; for (let i = fxLeaves.length - 1; i >= 0; i--) if (fxLeaves[i].t > 0.5) fxLeaves.splice(i, 1);
    },
    splash(x, y = SEA) { for (let k = 0; k < 18; k++) { const a = Math.PI * (0.15 + 0.7 * k / 17); parts.push({ x, y, vx: Math.cos(a) * 0.5, vy: 0.7 + Math.sin(a) * 0.7 * hash(k), t: 0 }); } },
    dust(x, y) { for (let k = 0; k < 10; k++) parts.push({ x, y, vx: (hash(k) - 0.5) * 0.9, vy: 0.3 + 0.4 * hash(k + 4), t: 0.2, dust: true }); },
    whoosh(x, y) { fxLeaves.push({ x, y, t: 0 }); },
    // 뒤: 하늘, 구름, 먼 섬, 바다, 풍차, 바람, 땅
    back(v, st, dpr) {
      sky(v); if (S.night) night(v, st);
      clouds(v, st, 0.05, 0.42, 5, 0.75);
      farIsles(v, st, 0.09, 1.25, 0.42, 3, 0.56);
      clouds(v, st, 0.12, 0.6, 77, 0.95);
      farIsles(v, st, 0.18, 0.5, 0.95, 0);
      backSea(v, st);
      mills(v, st); fans(v);
      for (const w of c.winds) if (w.kind === 'up') upStream(w, v, st, false);
      drawGround(v, st, dpr); pinwheels(v);
      const land = c.winds[0]; if (land && c.hAt((land.x0 + land.x1) / 2) !== undefined) { const im = img[FAN]; if (ready(im)) { const W = 0.5 * v.unit; g.drawImage(im, v.toX((land.x0 + land.x1) / 2) - W / 2, v.yOf(land.base - 0.02) - W * im.naturalHeight / im.naturalWidth, W, W * im.naturalHeight / im.naturalWidth); upStream(land, v, st, false, true); } }
      for (const w of c.winds) if (w.kind === 'flow') flow(w, v, st);
      const dg = img['w-dragon']; if (ready(dg)) stand('w-dragon', c.gateX + 0.55, c.hAt(c.gateX) - 0.01, 0.62, v);
    },
    hazard(v, st, h) {
      if (h.kind === 'spike') { stand(P + 'spike', h.x, c.hAt(h.home) - 0.012, 0.115, v); return true; }
      if (h.kind === 'tumble') {
        if (h.gone) return true; const im = img['w-tumble']; if (!ready(im)) return true; const s = 0.155 * v.unit, hop = h.active ? Math.abs(Math.sin(h.x * 9)) * 0.035 : 0;
        g.save(); g.translate(v.toX(h.x), v.yOf(h.base + 0.065 + hop)); g.rotate(-(h.roll || 0) / 0.07); g.drawImage(im, -s / 2, -s / 2, s, s * im.naturalHeight / im.naturalWidth); g.restore(); return true;
      }
      if (h.look === 'cone') {       // 솔방울: 소나무 가지에 매달려 있다가 흔들리고 뚝
        const im = img['w-cone'], pine = img['w-pine'], y = h.y ?? h.base + 0.6, sx = v.toX(h.x), u = v.unit; const px = sx + u * 0.3;
        if (ready(pine)) { const al = g.globalAlpha; g.globalAlpha = 1; const hh = u * 0.98, w = hh * pine.naturalWidth / pine.naturalHeight; g.drawImage(pine, px - w * 0.5, v.yOf(h.base - 0.02) - hh, w, hh); g.globalAlpha = al; }   // 나무는 부딪힌 솔방울과 함께 흐려지지 않게
        if (ready(im)) { const hh = u * 0.15, w = hh * im.naturalWidth / im.naturalHeight, sh = h.state === 'shake' ? Math.sin(h.st * 50) * 0.18 : 0; g.save(); g.translate(sx, v.yOf(y + 0.14)); g.rotate(sh + (h.state === 'down' ? 1.2 : 0)); if (h.state === 'down') g.drawImage(im, -w * 0.2, -hh * 0.05, w, hh); else g.drawImage(im, -w / 2, 0, w, hh); g.restore(); }
        return true;
      }
      return false;
    },
    // 앞: 바람 앞줄기, 앞바다(섬 밑동을 덮어서 화면 아래까지 늘 바다), 물보라
    front(v, st) {
      const { W, H, unit, yOf } = v;
      for (const w of c.winds) if (w.kind === 'up') upStream(w, v, st, true);
      const y = yOf(SEA);
      if (y < H + unit * 0.1) {
        g.fillStyle = S.deep; g.fillRect(0, y + unit * 0.05, W, Math.max(0, H - y));
        const cr = img[P + 'wave']; if (ready(cr)) { const h = unit * 0.13, w = h * cr.naturalWidth / cr.naturalHeight, off = st.x + t * 0.03; for (let i = Math.floor((off - v.heroOff / unit) / 1.35) - 1; i * 1.35 < off + W / unit; i++) { const x = v.heroSX + (i * 1.35 + hash(i) * 0.5 - off) * unit; if (hash(i + 50) > 0.35) g.drawImage(cr, x, y - h * 0.78 + Math.sin(t * 1.4 + i) * unit * 0.012, w, h); } }
        scales(seaTile(v.unit0).near, W, y - unit * 0.02, H, unit * 0.085, st.x * unit, 0.03);
      }
      for (const p of parts) { g.globalAlpha = Math.max(0, 1 - p.t / 0.8); g.fillStyle = p.dust ? '#fff3cf' : S.hot ? '#ffd24a' : '#eafcff'; g.beginPath(); g.arc(v.toX(p.x), yOf(p.y), unit * (p.dust ? 0.02 : 0.014), 0, 7); g.fill(); }
      for (const p of fxLeaves) { const k = p.t / 0.5; g.globalAlpha = (1 - k) * 0.9; g.strokeStyle = '#fff'; g.lineWidth = unit * 0.014 * (1 - k); g.beginPath(); g.ellipse(v.toX(st.x), yOf(st.y + 0.17), unit * (0.12 + 0.22 * k), unit * (0.05 + 0.1 * k), 0, 0, 7); g.stroke(); }
      g.globalAlpha = 1;
    },
  };
}
