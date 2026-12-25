import { test, ok, eq, near } from './harness.js';
import { seam, stoneCut, motifFit, MOTIF } from '../js/stone-edge.js';
import { SKINS } from '../js/wind-art.js';
import { STAGES } from '../js/stages.js';
import { islands } from '../js/wind-view.js';

test('돌벽 끝: 어두운 틈을 따라 위에서 아래까지 이어진 길을 찾는다', () => {
  const w = 12, h = 30, c = new Float32Array(w * h).fill(1), at = y => y < 10 ? 2 : y < 20 ? 9 : 4;           // 옆으로 크게 꺾이는 틈
  for (let y = 0; y < h; y++) c[y * w + at(y)] = 0.01; for (const y of [10, 20]) for (let x = 2; x <= 9; x++) c[y * w + x] = 0.01;
  const p = seam(c, w, h); eq(p[0][1], 0); eq(p[p.length - 1][1], h - 1);
  ok(p.every(([x, y]) => c[y * w + x] < 0.5), '돌을 가로지름');
  ok(p.every(([x, y], i) => !i || (Math.abs(x - p[i - 1][0]) <= 1 && y - p[i - 1][1] <= 1 && y >= p[i - 1][1])), '끊긴 길');
});
test('돌벽 끝: 그림을 못 읽어도 멈추지 않고, 끝에서 너무 멀리 파먹지 않는다', () => {
  const A = { w: 1, lip: 0.05 }, t = document.createElement('canvas'); t.width = 100; t.height = 300;
  for (const tex of [t, { width: 100 }]) for (const side of [1, -1]) { const p = stoneCut(tex, A, 5, side, x => x, () => 1, 0.8, -0.2); ok(p.length > 50 && p.every(q => (q[0] - 5) * side > -0.03 && (q[0] - 5) * side < 0.14)); }
});
test('섬 끝: 6~10번 모든 섬에서 단청이 꽃과 꽃 사이에서 끝나고, 거의 늘어나지 않는다', () => {
  for (const st of STAGES.slice(5, 10)) { const A = SKINS[st.course.theme].ground, ppu = 768 / (768 / 1130), m = MOTIF / ppu; ok(A.slab && A.slab[0] < A.slab[1], st.name);
    for (const is of islands(st.course.ground)) { const u = motifFit(is.x0, is.x1, A, ppu), n = u(is.x1) / m, k = u(is.x1) / (is.x1 - is.x0); near(u(is.x0), 0, 1e-6); near(n, Math.round(n), 1e-6); ok(k > 0.88 && k < 1.12, `${st.name} ${is.x0} ${k}`); } }
});
