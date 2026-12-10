import { test, ok } from './harness.js';
import { newChunkCache, chunkFrame, clearChunks } from '../groundcache.js';

// 땅 조각 기억: 아이패드 화면(9.36×7칸)으로 화성 지도(44×28칸, 조각 2칸)를 대각선으로 빠르게(8칸/초) 15초 돌아다닌다.
// 보이는 조각을 그 프레임에 만드는 일(끊김)이 거의 없고, 예산을 넘지 않고, 버린 조각은 모두 돌려줘야 한다
function roam(budgetMB, dirs, view = [9.36, 7], speed = 8, prefetch = 2) {
  const MB = 1 << 20, CH = 2, Wc = 44, Hc = 28, [vw, vh] = view;
  const cache = newChunkCache(budgetMB * MB);
  let camX = 0.3, camY = 0.2, vx = speed * dirs[0], vy = speed * dirs[1], syncFrames = 0, maxBytes = 0, drops = 0;
  const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
  for (let f = 0; f < 60 * 15; f++) {
    camX += vx / 60; camY += vy / 60;
    if (camX < 0 || camX > Wc - vw) { vx = -vx; camX = Math.max(0, Math.min(Wc - vw, camX)); }
    if (camY < 0 || camY > Hc - vh) { vy = -vy; camY = Math.max(0, Math.min(Hc - vh, camY)); }
    const i0 = Math.floor(cl(Math.floor(camX), Wc) / CH), i1 = Math.floor(cl(Math.floor(camX + vw), Wc) / CH);
    const j0 = Math.floor(cl(Math.floor(camY), Hc) / CH), j1 = Math.floor(cl(Math.floor(camY + vh), Hc) / CH);
    chunkFrame(cache, { i0, i1, j0, j1, cx: (camX + vw / 2) / CH, cy: (camY + vh / 2) / CH }, Wc / CH, Hc / CH,
      () => ({ bytes: 1.37 * MB }), () => drops++, () => {}, prefetch);
    if (f > 0 && cache.sync) syncFrames++;
    maxBytes = Math.max(maxBytes, cache.bytes);
  }
  return { cache, syncFrames, maxMB: maxBytes / MB, drops };
}

test('땅 조각 기억: 빨리 돌아다녀도 끊기지 않고 예산 안', () => {
  for (const [name, dirs, view] of [['대각선', [0.707, 0.707]], ['세로', [0.1, 1]], ['세로 화면', [0.6, 0.8], [7, 9.36]]]) {
    const r = roam(56, dirs, view);
    ok(r.syncFrames <= 2, `${name}: 보이는 조각을 그 자리에서 만든 프레임 ${r.syncFrames}`);
    ok(r.maxMB <= 56, `${name}: 최대 ${r.maxMB.toFixed(1)}MB`);
    ok(r.drops === r.cache.built - r.cache.map.size, `${name}: 버린 조각을 다 돌려주지 않음`);
    let left = 0;
    clearChunks(r.cache, () => left++);
    ok(left > 0 && r.cache.map.size === 0 && r.cache.bytes === 0, `${name}: 떠날 때 비우기`);
  }
  // 미리 만들기가 없으면 끊긴다(이 시험이 문제를 잡는지 확인)
  ok(roam(56, [0.707, 0.707], undefined, 8, 0).syncFrames > 20, '미리 만들기 없이도 안 끊김?');
});

// 구덩이 모양: 화성 크레이터 고리(8×8칸, 두께 2칸, 가운데 4×4 섬)는 구멍 하나에 고리 두 개(바깥·섬 둘레)
test('구덩이 모양: 크레이터 고리는 둥근 분지 하나', async () => {
  const { pitShapes, inLoops, floorPebbles } = await import('../pitshape.js');
  const { REGIONS } = await import('../regions.js');
  const { holes, lone } = pitShapes(REGIONS.mars.map);
  ok(holes.length === 1 && lone.length === 0, `구멍 ${holes.length}, 홀로 ${lone.length}`);
  const h = holes[0];
  ok(h.loops.length === 2, `고리 ${h.loops.length}`);
  ok(h.cells.length === 48, `구덩이 칸 ${h.cells.length}`);
  for (const [x, y] of h.cells) ok(inLoops(h.loops, x + 0.5, y + 0.5), `구덩이 칸 ${x},${y} 가운데가 구멍 밖`);
  ok(!inLoops(h.loops, 21.5, 19.5), '가운데 섬이 구멍 안');
  ok(!inLoops(h.loops, 10.5, 20.5), '바깥 땅이 구멍 안');
  const pb = floorPebbles(h, 0.7, 0.22);
  ok(pb.length > 5 && pb.every(([x, y]) => inLoops(h.loops, x, y)), `자갈 ${pb.length}`);
  // 홀로 있는 구덩이는 따로
  const one = pitShapes(['...', '.p.', '...']);
  ok(one.holes.length === 0 && one.lone.length === 1, '홀로 있는 구덩이');
});
