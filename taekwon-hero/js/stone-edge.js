// 돌벽 끝 마감: 벽을 세로로 곧게 자르면 돌이 반 토막 나므로, 돌과 돌 사이의 어두운 틈을 따라 잘리는 길을 찾음
const RES = 220, OUT = 0.02, IN = 0.13, STEP = 1 / RES;            // 찾는 촘촘함(월드 1에 몇 칸), 끝에서 바깥, 안쪽으로 찾는 폭(월드)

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

// tex: 땅 그림, A: 그림 재어 둔 값, x: 섬 끝, side: 안쪽 방향(왼쪽 끝 1, 오른쪽 끝 -1), hAt: 땅 높이, y0~y1: 벽 위와 아래(월드 높이). [[월드 x, 월드 y], ...]
export function stoneCut(tex, A, x, side, hAt, y0, y1) {
  const w = Math.round((OUT + IN) * RES), h = Math.max(2, Math.round((y0 - y1) * RES)), ppu = tex.width / A.w, wx = i => x + side * (i * STEP - OUT);
  const line = () => Array.from({ length: h }, (_, y) => [x + side * (0.035 + 0.012 * Math.sin(y / 9)), y0 - y * STEP]);
  try {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const q = cv.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < w; i++) q.drawImage(tex, Math.min(tex.width - 2, ((wx(i) % A.w + A.w) % A.w) * ppu), (hAt(wx(i)) + A.lip - y0) * ppu, 2, h * STEP * ppu, i, 0, 1, h);
    const d = q.getImageData(0, 0, w, h).data, c = new Float32Array(w * h); for (let i = 0; i < c.length; i++) c[i] = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    const s = Float32Array.from(c).sort(), lo = s[s.length * 0.04 | 0], hi = Math.max(lo + 1, s[s.length * 0.7 | 0]);
    for (let i = 0; i < c.length; i++) c[i] = 0.05 + Math.min(1.5, Math.max(0, (c[i] - lo) / (hi - lo))) + 0.6 * Math.abs(i % w * STEP - OUT - 0.035);   // 어두운 틈일수록, 벽 끝에 가까울수록 쌈
    const p = seam(c, w, h).map(([i, y]) => [wx(i), y0 - y * STEP]);
    return p.map((_, i) => { let a = 0, b = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(p.length - 1, i + 2); k++) { a += p[k][0]; b += p[k][1]; n++; } return [a / n, b / n]; });   // 살짝 매끄럽게
  } catch { return line(); }
}
