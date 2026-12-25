import { test, ok, eq } from './harness.js';
import { newChunkCache, chunkFrame, clearChunks } from '../groundcache.js';
import { WORLD_ART, variantOf } from '../worldart.js';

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

test('심해 물체 그림은 구역마다 다르고 같은 칸은 늘 같다', () => {
  const c = WORLD_ART.sea;
  const set = th => new Set([...Array(60).keys()].map(i => variantOf(c, 'r', th, i % 8, i >> 3)));
  eq([...set('coral')].sort(), ['coral1', 'coral2', 'coral3']);
  eq([...set('kelp')].sort(), ['kelp1', 'kelp2', 'kelp3']);
  eq([...set('vent')], ['lavarock']); eq([...set('trench')], ['trenchrock']); eq([...set('wreck')].sort(), ['debris', 'trenchrock']);
  eq(variantOf(c, 'r', 'coral', 3, 4), variantOf(c, 'r', 'coral', 3, 4));
  eq(variantOf(c, 'r', '없는 구역', 1, 1), null);
});
test('화성 바위·절벽은 구역마다 두 가지 넘게, 같은 칸은 늘 같다', async () => {
  const { REGIONS } = await import('../regions.js');
  const c = WORLD_ART.mars, R = REGIONS.mars;
  const want = { basesoil: ['r', 'rockPebble'], dune: ['mushroom', 'rockStripe'], crater: ['r', 'rockDark'], redsoil: ['r', 'rockPebble', 'rockStripe'], crystal: ['rockCrystal', 'rockDark'] };
  for (const [th, l] of Object.entries(want)) eq([...c.variants['r@' + th]].sort(), l, th);
  // 실제 지도에 놓인 바위만 세어도 구역마다 두 가지 이상
  for (const a of R.areas) {
    const seen = new Set();
    R.map.forEach((row, y) => [...row].forEach((t, x) => {
      if (t !== 'r' || x < a.x || x >= a.x + a.w || y < a.y || y >= a.y + a.h) return;
      const n = variantOf(c, t, a.theme, x, y);
      eq(n, variantOf(c, t, a.theme, x, y));
      seen.add(n);
    }));
    ok(seen.size >= 2, `${a.name} 바위 ${[...seen]}`);
  }
  const cliffs = new Set([...Array(12).keys()].map(x => variantOf(c, '#', 'basesoil', x, 12)));
  eq([...cliffs].sort(), ['#', 'cliffStripe']);
});
test('variants에 적힌 그림은 모두 sprite에 있다', () => { for (const a of Object.values(WORLD_ART)) for (const l of Object.values(a.variants || {})) for (const n of l) ok(a.sprite[n], n); });

test('화성에 나오는 것은 모두 그림이 있다. 붉은 바닥 장식은 샘플 곁에 없다', async () => {
  const { REGIONS } = await import('../regions.js');
  const R = REGIONS.mars, c = WORLD_ART.mars;
  const has = k => ok(c.sprite[k], `${k} 그림 없음`);
  for (const l of [R.landmarks, R.toys, R.fun, R.ambient, R.decals]) for (const o of l) has(o.art || o.kind);
  for (const it of R.items) has(it.type);
  for (const a of [...R.areas, ...R.floors]) ok(c.ground[a.theme], `${a.theme} 땅 무늬 없음`);
  for (const l of Object.values(c.decor)) for (const [n] of l) has(n);
  for (const k of Object.keys(c.shine)) has(k);
  const samples = R.items.filter(i => i.type === 'sample');
  for (const d of R.decals) for (const i of samples) ok(Math.hypot(d.x - i.x - 0.5, d.y - i.y - 0.5) > d.w / 2 + 1, `${d.kind} (${d.x},${d.y})가 ${i.id} 옆`);
});

// 심해의 막힘 칸·물건·볼거리·놀거리·배경 생명은 빠짐없이 그림이 있다(그림 글자나 네모가 섞이지 않게). 생물은 따로 그린다
test('심해에 나오는 것은 모두 그림이 있다', async () => {
  const { REGIONS } = await import('../regions.js');
  const R = REGIONS.sea, c = WORLD_ART.sea;
  const has = k => ok(c.sprite[k], `${k} 그림 없음`);
  R.map.forEach((row, y) => [...row].forEach((t, x) => {
    if (t === '.' || t === 'p') return;
    const a = R.areas.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
    has(variantOf(c, t, a && a.theme, x, y) || t);
  }));
  for (const l of [R.landmarks, R.toys, R.fun, R.ambient]) for (const o of l) has(o.kind);
  for (const it of R.items) if (it.type !== 'creature') has(it.type);
  for (const a of R.areas) ok(c.ground[a.theme], `${a.theme} 땅 무늬 없음`);
  has('box');
});

// 해구: 지도 아래 끝까지 이어진 큰 구덩이. 끝에 턱이 생기지 않고(밖으로 이어짐), 가운데로 갈수록 깊고(어둡고), 모서리가 둥글다
test('구덩이 모양: 심해 해구는 지도 밖으로 이어지고 안쪽으로 깊어진다', async () => {
  const { pitShapes, pitRelief, chasmRocks, inLoops } = await import('../pitshape.js');
  const { REGIONS } = await import('../regions.js');
  const map = REGIONS.sea.map, H = map.length;
  const { holes, lone } = pitShapes(map, undefined, 2);
  ok(holes.length === 1 && lone.length === 0, `구멍 ${holes.length}, 홀로 ${lone.length}`);
  const h = holes[0];
  for (const [x, y] of h.cells) ok(y < H && inLoops(h.loops, x + 0.5, y + 0.5), `해구 칸 ${x},${y}`);
  ok(inLoops(h.loops, 35.5, H + 0.5), '지도 아래 끝에서 해구가 끊김');
  const r = pitRelief(h), at = (a, x, y) => a[Math.floor((y - h.box[1]) * r.px) * r.w + Math.floor((x - h.box[0]) * r.px)];
  for (const y of [8.5, 12.5, 19.5, 26.5]) {
    ok(at(r.dark, 35, y) > 0.85, `가운데가 안 깊음 ${y}: ${at(r.dark, 35, y)}`);
    const row = map[Math.floor(y)], e = row.indexOf('p') + 0.6;
    ok(at(r.dark, e, y) < at(r.dark, 35, y) - 0.1, `가장자리가 가운데만큼 어두움 ${y}: ${at(r.dark, e, y)}`);
  }
  ok(at(r.dark, 30.3, 24.5) === 0 && at(r.light, 30.3, 24.5) === 0, '해구 밖에 그늘');
  ok(r.w * r.h * 4 < 2 << 20, `깊이 그림이 너무 큼 ${r.w}×${r.h}`);
  const rocks = chasmRocks(h, r);
  ok(rocks.length > 60 && rocks.every(([, , size]) => size > 0.2 && size < 0.8), `절벽 바위 ${rocks.length}`);
  // 꺾임: 이웃한 두 토막이 이루는 각이 작다(네모난 모서리 없음)
  for (const L of h.loops) for (let i = 0, m = L.length; i < m; i += 2) {
    const at = k => [L[(i + k) % m], L[(i + k + 1) % m]], a = at(0), b = at(2), c = at(4);
    const t = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    ok(t < 0.35, `각진 모서리 ${b.map(v => v.toFixed(1))} ${t.toFixed(2)}`);
  }
});

test('어둠: 불빛 밖도 윤곽은 보인다', async () => {
  const { DARK_ALPHA } = await import('../worlddraw.js');
  eq(DARK_ALPHA, 0.74);
});
