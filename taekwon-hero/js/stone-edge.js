// 섬 끝 마감. 층마다 다르게 끝냄: 풀은 끝으로 갈수록 낮아지고, 돌길은 둥근 모서리에 테두리, 단청은 꽃과 꽃 사이, 돌벽은 돌과 돌 사이
// 돌벽: 벽을 세로로 곧게 자르면 돌이 반 토막 나므로, 돌과 돌 사이의 어두운 틈을 따라 잘리는 길을 찾음
const RES = 220, OUT = 0.02, IN = 0.13, STEP = 1 / RES;            // 찾는 촘촘함(월드 1에 몇 칸), 끝에서 바깥, 안쪽으로 찾는 폭(월드)

const wrap = (a, n) => ((a % n) + n) % n;

// cost(폭 w, 높이 h)의 맨 위에서 맨 아래까지 가장 값싼 길. 옆으로도 갈 수 있음. [[x, y], ...] (위에서 아래 차례)
export function seam(cost, w, h) {
  const D = new Float32Array(w * h), P = new Int8Array(w * h);      // 어디서 왔나: 0 위 왼쪽, 1 위, 2 위 오른쪽, 3 왼쪽, 4 오른쪽
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x; let b = y ? Infinity : 0, p = 1;
      if (y) for (let k = -1; k <= 1; k++) if (x + k >= 0 && x + k < w && D[i - w + k] < b) { b = D[i - w + k]; p = k + 1; }
      D[i] = b + cost[i]; P[i] = p;
    }
    if (y) for (const [a, e, s] of [[1, w, 1], [w - 2, -1, -1]]) for (let x = a; x !== e; x += s) { const i = y * w + x, v = D[i - s] + cost[i]; if (v < D[i]) { D[i] = v; P[i] = s > 0 ? 3 : 4; } }
  }
  let x = 0, y = h - 1; for (let k = 1; k < w; k++) if (D[y * w + k] < D[y * w + x]) x = k;
  const out = [];
  while (y >= 0) { out.push([x, y]); const p = P[y * w + x]; if (p === 3) x--; else if (p === 4) x++; else { if (!y) break; y--; x += p - 1; } }
  return out.reverse();
}

// 땅 그림의 밝기를 작게 한 번만 읽어 둠(그림을 읽는 일은 느려서 섬마다 다시 하지 않음)
const read = new WeakMap();
function bright(tex, A) {
  if (read.has(tex)) return read.get(tex);
  const w = Math.round(A.w * RES), h = Math.round(tex.height / tex.width * w), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const q = cv.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(tex, 0, 0, w, h);
  const d = q.getImageData(0, 0, w, h).data, v = new Uint8Array(w * h); for (let i = 0; i < v.length; i++) v[i] = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
  const m = { v, w, h }; read.set(tex, m); return m;
}

// tex: 땅 그림, A: 그림 재어 둔 값, x: 섬 끝, side: 안쪽 방향(왼쪽 끝 1, 오른쪽 끝 -1), uAt: 그 자리가 그림의 어디인지, hAt: 땅 높이, y0~y1: 벽 위와 아래(월드 높이). [[월드 x, 월드 y], ...]
export function stoneCut(tex, A, x, side, uAt, hAt, y0, y1) {
  const w = Math.round((OUT + IN) * RES), h = Math.max(2, Math.round((y0 - y1) * RES)), ppu = tex.width / A.w, wx = i => x + side * (i * STEP - OUT);
  const line = () => Array.from({ length: h }, (_, y) => [x + side * (0.035 + 0.012 * Math.sin(y / 9)), y0 - y * STEP]);
  try {
    const M = bright(tex, A), c = new Float32Array(w * h);
    for (let i = 0; i < w; i++) { const X = wrap(uAt(wx(i)), A.w) * RES | 0, Y = (hAt(wx(i)) + A.lip - y0) * RES; for (let y = 0; y < h; y++) c[y * w + i] = M.v[Math.min(M.h - 1, Math.max(0, Math.round(Y + y))) * M.w + Math.min(M.w - 1, X)]; }
    const s = Float32Array.from(c).sort(), lo = s[s.length * 0.04 | 0], hi = Math.max(lo + 1, s[s.length * 0.7 | 0]);
    for (let i = 0; i < c.length; i++) c[i] = 0.05 + Math.min(1.5, Math.max(0, (c[i] - lo) / (hi - lo))) + 0.6 * Math.abs(i % w * STEP - OUT - 0.035) + (i < w * 14 && i % w * STEP < OUT + 0.012 ? 2 : 0);   // 어두운 틈일수록, 벽 끝에 가까울수록 쌈
    const p = seam(c, w, h).map(([i, y]) => [wx(i), y0 - y * STEP]);
    return p.map((_, i) => { let a = 0, b = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(p.length - 1, i + 2); k++) { a += p[k][0]; b += p[k][1]; n++; } return [a / n, b / n]; });   // 살짝 매끄럽게
  } catch { return line(); }
}

// 단청 한 칸이 딱 나누어떨어지게 그림을 아주 조금 늘이거나 줄임 → 양쪽 끝이 늘 꽃과 꽃 사이
export const MOTIF = 192;                                          // 단청 한 칸(그림 px)
export function motifFit(x0, x1, A, ppu) { const m = MOTIF / ppu, n = Math.max(1, Math.round((x1 - x0) / m)), k = n * m / (x1 - x0); return x => (x - x0) * k; }

// 섬(이나 징검돌)을 a~b 구간만 q에 그림. X, Y: 월드 → 캔버스 px, px: 월드 1의 px, ends: [[끝 x, 안쪽 방향, 돌벽 선이나 null], ...]
const EAVE = 0.02, TAPER = 0.1;                                    // 돌길이 처마처럼 나온 길이, 풀이 낮아지는 폭
export function drawBlock(q, tex, A, { a, b, x0, x1, uAt, hAt, ends, X, Y, px, bot, ink, shade }) {
  const ppu = tex.width / A.w, k = Math.abs(uAt(1) - uAt(0)), step = 2, [g0, g1] = A.slab.map(v => v / ppu), top = g0 - A.lip, base = g1 - A.lip;     // 돌길의 위, 아래(땅 높이에서 내려온 만큼)
  const strips = (lo, hi, f) => { for (let p = Math.floor(X(Math.max(a, lo)) / step) * step; p < X(Math.min(b, hi)); p += step) { const x = a + (p + step / 2 - X(a)) / px; if (x < lo || x > hi) continue; const [y, from, len, tall = len] = f(x), u = wrap(uAt(x), A.w) * ppu; if (tall > 0) q.drawImage(tex, u, from * ppu, Math.min(step / px * k * ppu, tex.width - u), len * ppu, p, Y(y), step + 0.5, tall * px); } };
  const near = ends.filter(([ex]) => ex > a - 0.2 && ex < b + 0.2), trace = pts => pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](X(x), Y(y)));
  const clipTo = paths => { near.forEach(([ex, side], i) => { const pts = paths[i], far = X((side > 0 ? b : a) + side); q.beginPath(); trace(pts); q.lineTo(X(pts[pts.length - 1][0]), 9e3); q.lineTo(far, 9e3); q.lineTo(far, -9e3); q.lineTo(X(pts[0][0]), -9e3); q.closePath(); q.clip(); }); };
  const outline = paths => { q.lineJoin = q.lineCap = 'round'; q.lineWidth = 0.011 * px; q.strokeStyle = ink; for (const pts of paths) { q.beginPath(); trace(pts); q.stroke(); } };
  const bend = (p0, p1, p2) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0, 1].map(j => (1 - t) ** 2 * p0[j] + 2 * t * (1 - t) * p1[j] + t * t * p2[j]); });

  // 돌벽
  const f = A.lip + A.band * 0.7, walls = near.map(([ex, side, cut]) => cut || [[ex + side * 0.035, 9], [ex + side * 0.035, -9]]);
  q.save(); clipTo(walls); strips(x0 - 0.03, x1 + 0.03, x => { const h = hAt(x); return [h - A.band * 0.7, f, h + A.lip - bot - f]; }); q.restore();
  outline(walls.filter((_, i) => near[i][2])); shade?.();
  // 단청: 옆은 곧게 내려오다가 아래에서 꽃무늬를 따라 둥글게
  const mid = A.band * 0.62, low = A.band * 0.98, dan = near.map(([ex, side]) => { const h = hAt(ex); return [[ex, h - base + 0.01], ...bend([ex, h - mid], [ex, h - low + 0.02], [ex + side * 0.045, h - low])]; });
  q.save(); clipTo(dan); strips(x0, x1, x => [hAt(x) - base, g1, A.lip + A.band - g1]); q.restore(); outline(dan);
  // 돌길: 처마처럼 살짝 나오고 모서리가 둥긂
  const eave = near.map(([ex, side]) => { const h = hAt(ex), e = ex - side * EAVE, t = h - top - 0.003, d = h - base + 0.003, c = 0.028; return [...bend([e + side * c, t], [e, t], [e, t - c]), ...bend([e, d + c * 0.6], [e, d], [e + side * c * 0.6, d])]; });
  q.save(); clipTo(eave); strips(x0 - EAVE, x1 + EAVE, x => [hAt(x) - top, g0, g1 - g0]); q.restore(); outline(eave);
  // 풀: 끝으로 갈수록 낮아져서 돌길에 스며듦
  strips(x0 - EAVE * 0.4, x1 + EAVE * 0.4, x => { const z = Math.min(x - x0, x1 - x) + EAVE * 0.4, w = z < TAPER ? Math.sin(Math.PI / 2 * Math.max(0, z / TAPER)) : 1; return [hAt(x) - top + g0 * w, 0, g0, g0 * w + 0.5 / px]; });
}
