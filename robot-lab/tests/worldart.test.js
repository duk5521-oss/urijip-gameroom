import { test, ok, eq } from './harness.js';
import { newChunkCache, chunkFrame, clearChunks } from '../groundcache.js';
import { WORLD_ART, variantOf } from '../worldart.js';
import { groundMap, pitShapes, inLoops } from '../pitshape.js';
import { decorPlan } from '../worlddraw.js';
import { REGIONS } from '../regions.js';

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
  const { holes, lone } = pitShapes(REGIONS.mars.map, undefined, ...WORLD_ART.mars.pitRound);
  ok(holes.length === 1 && lone.length === 0, `구멍 ${holes.length}, 홀로 ${lone.length}`);
  const h = holes[0];
  ok(h.loops.length === 2, `고리 ${h.loops.length}`);
  ok(h.cells.length === 48, `구덩이 칸 ${h.cells.length}`);
  for (const [x, y] of h.cells) ok(inLoops(h.loops, x + 0.5, y + 0.5), `구덩이 칸 ${x},${y} 가운데가 구멍 밖`);
  for (let y = 18; y < 22; y++) for (let x = 20; x < 24; x++) ok(!inLoops(h.loops, x + 0.5, y + 0.5), `섬 칸 ${x},${y} 가운데가 구멍 안`);
  // 둥글다: 네모 모서리는 깎이고, 보이는 가장자리는 막힌 칸에서 0.5칸 넘게 땅으로 나오지 않는다
  for (const [x, y] of [[18.2, 16.2], [25.8, 16.2], [18.2, 23.8], [25.8, 23.8]]) ok(!inLoops(h.loops, x, y), `네모난 모서리 ${x},${y}`);
  for (let k = 0; k <= 8; k++) for (const [x, y] of [[18 + k, 15.5], [18 + k, 24.5], [17.5, 16 + k], [26.5, 16 + k]]) ok(!inLoops(h.loops, x, y), `땅으로 너무 나옴 ${x},${y}`);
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
  for (let y = 0; y < 14; y++) for (let x = 30; x < 44; x++) eq(variantOf(c, '#', 'ice', x, y), null, '얼음 상자 둘레는 높은 절벽만');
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
  ok(rocks.length > 60 && rocks.every(([, , size]) => size > 0.2 && size <= 0.6), `절벽 바위 ${rocks.length}`);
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

// 땅 무늬 경계(groundMap): 칸이 아니라 칸당 8점으로 정해서 매끈하다
const PX = 8;
for (const id of ['mars', 'sea']) test(`땅 무늬 경계: ${id}는 칸 모양 계단도 외딴 얼룩도 없다`, () => {
  const R = REGIONS[id], g = groundMap(R, WORLD_ART[id], PX), { w, h, at, names } = g;
  eq([w, h], [R.map[0].length * PX, R.map.length * PX]);
  // 경계 토막이 칸 줄(8의 배수) 위에 몰려 있지 않다(고르면 1/8, 칸 모양이면 1)
  let on = 0, all = 0;
  for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) if (at[y * w + x] !== at[y * w + x - 1]) { all++; if (x % PX === 0) on++; }
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (at[y * w + x] !== at[y * w - w + x]) { all++; if (y % PX === 0) on++; }
  ok(all > 200 && on / all < 0.3, `칸 줄 위 경계 ${on}/${all}`);
  // 이어진 덩어리: 모래 말고는 세 칸 넓이보다 작은 것이 없다
  const seen = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) {
    if (seen[p]) continue;
    const st = [p];
    let n = 0;
    seen[p] = 1;
    while (st.length) {
      const q = st.pop(), x = q % w;
      n++;
      for (const r of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) if (r >= 0 && r < w * h && !seen[r] && at[r] === at[q]) { seen[r] = 1; st.push(r); }
    }
    ok(n >= 3 * PX * PX || names[at[p]] === 'dune', `외딴 얼룩 ${names[at[p]]} ${n}점 (${(p % w) / PX}, ${Math.floor(p / w) / PX})`);
  }
  // 구역 이름과 바닥이 크게 어긋나지 않는다: 구역 안쪽(가장자리에서 네 칸)은 그 구역 무늬
  for (const a of R.areas) {
    const k = names[at[Math.floor((a.y + a.h / 2) * PX) * w + Math.floor((a.x + a.w / 2) * PX)]], c = WORLD_ART[id];
    ok([a.theme, c.sand, (c.firm || {})[a.theme], ...(R.floors || []).map(f => f.theme)].includes(k), `${a.name} 가운데가 ${k}`);
  }
});

test('화성 바닥 장식은 지도 안, 철판은 착륙선 둘레에만, 모래 칸은 모래로 보인다', () => {
  const R = REGIONS.mars, c = WORLD_ART.mars, W = R.map[0].length, H = R.map.length, L = R.landmarks.find(l => l.id === 'lander');
  for (const f of R.floors) ok(f.x >= 0 && f.y >= 0 && f.x + f.w <= W && f.y + f.h <= H, '바닥이 지도 밖');
  for (const d of R.decals) ok(d.x > 0 && d.y > 0 && d.x < W && d.y < H, `${d.kind} (${d.x},${d.y}) 지도 밖`);
  const { w, at, names } = groundMap(R, c, PX), near = (x, y) => Math.hypot(Math.max(L.x - x, 0, x - L.x - L.w), Math.max(L.y - y, 0, y - L.y - L.h));
  let plate = 0;
  at.forEach((k, p) => {
    if (names[k] !== 'metal') return;
    plate++;
    const x = (p % w) / PX, y = Math.floor(p / w) / PX;
    ok(near(x, y) < 5.5, `철판이 멀리 있음 ${x},${y}`);
  });
  ok(plate > 40 * PX * PX, `철판 넓이 ${plate}`);
  const key = (x, y) => names[at[(y * PX + 4) * w + x * PX + 4]];
  for (let y = L.y; y < L.y + L.h + 2; y++) for (let x = L.x; x < L.x + L.w; x++) eq(key(x, y), 'metal', `착륙선 자리 ${x},${y}`);
  // 바퀴가 느려지는 모래 칸은 모래 무늬(크레이터·수정 골짜기는 장식이 대신한다)
  R.map.forEach((row, y) => [...row].forEach((t, x) => { if (t === 's' && !c.ownSand.includes(key(x, y))) eq(key(x, y), 'dune', `모래 칸 ${x},${y}`); }));
});

test('작은 장식은 물건·상자·놀거리·즐길거리·생물·볼거리 자리와 막힌 칸을 피한다', () => {
  for (const id of ['mars', 'sea']) {
    const R = REGIONS[id], c = WORLD_ART[id], { w, at, names } = groundMap(R, c, PX);
    const keys = R.map.map((row, y) => [...row].map((_, x) => names[at[(y * PX + 4) * w + x * PX + 4]]));
    const plan = decorPlan(R, c, keys), has = (x, y) => plan.has(y * 4096 + x);
    ok(plan.size > 60, `${id} 장식 ${plan.size}`);
    for (const o of [...R.items, ...R.boxes, ...R.toys, ...R.fun, ...(R.life || [])]) if (o.x != null) ok(!has(o.x, o.y), `${id} ${o.id || o.species || o.kind} 위에 장식`);
    for (const l of [...R.landmarks, ...Object.values(R.zones)]) for (let y = l.y; y < l.y + l.h; y++) for (let x = l.x; x < l.x + l.w; x++) ok(!has(x, y), `${id} ${l.id || '기지'} 위에 장식`);
    for (const k of plan.keys()) eq(R.map[k >> 12][k & 4095], '.', '빈 칸이 아닌 곳에 장식');
  }
});
