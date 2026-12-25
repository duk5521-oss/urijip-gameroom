import { test, ok, eq } from './harness.js';
import { newChunkCache, chunkFrame, clearChunks } from '../groundcache.js';
import { WORLD_ART, variantOf } from '../worldart.js';
import { groundMap, pitShapes, inLoops, cornerRocks } from '../pitshape.js';
import { decorPlan, uiRects } from '../worlddraw.js';
import { roomPlan, roomSkins, roomGround } from '../roomdraw.js';
import { drawFront } from '../kitchendraw.js';
import { createPlay } from '../play.js';
import { REGIONS } from '../regions.js';

const PX = 8;   // 땅 무늬 지도의 칸당 점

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
  // 둥글다: 네모 모서리는 깎인다
  for (const [x, y] of [[18.2, 16.2], [25.8, 16.2], [18.2, 23.8], [25.8, 23.8]]) ok(!inLoops(h.loops, x, y), `네모난 모서리 ${x},${y}`);
  ok(!inLoops(h.loops, 10.5, 20.5), '바깥 땅이 구멍 안');
  const pb = floorPebbles(h, 0.7, 0.22);
  ok(pb.length > 5 && pb.every(([x, y]) => inLoops(h.loops, x, y)), `자갈 ${pb.length}`);
  // 홀로 있는 구덩이는 따로
  const one = pitShapes(['...', '.p.', '...']);
  ok(one.holes.length === 0 && one.lone.length === 1, '홀로 있는 구덩이');
});

// 보이는 대로 막힌다: 보이는 가장자리(고리)와 막힌 칸이 어긋난 자리에서 가장자리까지 가장 먼 거리(칸)
test('크레이터: 막혔는데 맨땅처럼, 걸을 수 있는데 벽처럼 보이는 깊이가 0.35칸을 넘지 않는다', () => {
  const M = REGIONS.mars.map, { loops } = pitShapes(M, undefined, ...WORLD_ART.mars.pitRound).holes[0];
  const edge = (x, y) => {
    let d = Infinity;
    for (const L of loops) for (let i = 0, j = L.length - 2; i < L.length; j = i, i += 2) {
      const bx = L[i] - L[j], by = L[i + 1] - L[j + 1], t = Math.max(0, Math.min(1, ((x - L[j]) * bx + (y - L[j + 1]) * by) / (bx * bx + by * by || 1)));
      d = Math.min(d, Math.hypot(x - L[j] - bx * t, y - L[j + 1] - by * t));
    }
    return d;
  };
  const worst = { bare: [0], wall: [0] };
  for (let j = 0; j <= 200; j++) for (let i = 0; i <= 200; i++) {
    const x = 17 + i / 20 + (i % 20 ? 0 : i < 100 ? 0.001 : -0.001), y = 15 + j / 20 + (j % 20 ? 0 : j < 100 ? 0.001 : -0.001);   // 칸 모서리는 두 칸 다 재려고 살짝 비킨다
    const pit = M[Math.floor(y)][Math.floor(x)] === 'p', seen = inLoops(loops, x, y);
    if (pit === seen) continue;
    const d = edge(x, y), k = pit ? 'bare' : 'wall';
    if (d > worst[k][0]) worst[k] = [d, x, y];
  }
  // 바깥 모서리 넷에는 바위 부스러기가 있고, 막힌 칸 안에만 놓인다
  const rocks = cornerRocks({ cells: M.flatMap((row, y) => [...row].flatMap((t, x) => (t === 'p' ? [[x, y]] : []))) });
  eq(rocks.length, 12);
  for (const [cx, cy] of [[18, 16], [26, 16], [18, 24], [26, 24]]) eq(rocks.filter(([x, y]) => Math.abs(x - cx) < 1 && Math.abs(y - cy) < 1).length, 3, `모서리 ${cx},${cy}`);
  for (const [x, y, w] of rocks) ok(M[Math.floor(y)][Math.floor(x - w / 2)] === 'p' && M[Math.floor(y)][Math.floor(x + w / 2)] === 'p', `바위 ${x},${y}가 막힌 칸 밖`);
  const say = v => v.map(n => n.toFixed(2)).join(' ');
  ok(worst.bare[0] <= 0.35 && worst.wall[0] <= 0.35, `맨땅처럼 ${say(worst.bare)} / 벽처럼 ${say(worst.wall)}`);
});
test('작은 장식은 구덩이 벽이나 허공에 걸치지 않는다', () => {
  for (const id of ['mars', 'sea']) {
    const R = REGIONS[id], c = WORLD_ART[id], { w, at, names } = groundMap(R, c, PX), { holes } = pitShapes(R.map, undefined, ...c.pitRound);
    const keys = R.map.map((row, y) => [...row].map((_, x) => names[at[(y * PX + 4) * w + x * PX + 4]]));
    for (const [, x, y, s, , flat] of decorPlan(R, c, keys, holes).values()) for (const u of [-0.5, 0, 0.5]) for (const v of flat ? [-0.4, 0, 0.4] : [-0.5, 0]) {
      ok(!holes.some(h => inLoops(h.loops, x + u * s, y + v * s)), `${id} (${x.toFixed(1)},${y.toFixed(1)}) 장식이 구덩이 위`);
    }
  }
});
test('화성 구역 경계는 곧지 않다: 좌우로 한 점(1/8칸) 안에 머무는 곧은 토막이 세 칸을 넘지 않는다', () => {
  const { w, at, names } = groundMap(REGIONS.mars, WORLD_ART.mars, PX);
  // 줄마다 왼쪽 무늬가 끝나는 [j, i](점). 기지 안쪽 모래가 가로막은 줄은 뺀다
  const line = (key, x0, x1, y0, y1) => {
    const out = [];
    for (let j = y0 * PX; j < y1 * PX; j++) { let i = x0 * PX; while (i < x1 * PX && names[at[j * w + i]] === key) i++; if (i > x0 * PX && i < x1 * PX) out.push([j, i]); }
    return out;
  };
  for (const [name, pts] of [['기지·모래 언덕', line('basesoil', 12, 18, 0, 13)], ['크레이터·수정', line('crater', 27, 34, 14, 26)]]) {
    ok(pts.length > 60, `${name} 줄 ${pts.length}`);
    pts.forEach(([j0], a) => {
      let lo = Infinity, hi = 0, end = j0;
      for (const [j, i] of pts.slice(a)) { lo = Math.min(lo, i); hi = Math.max(hi, i); if (hi - lo > 1) break; end = j; }
      ok(end - j0 < 3 * PX, `${name} y ${j0 / PX}부터 ${(end - j0 + 1) / PX}칸이 곧음`);
    });
  }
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
test('구덩이 모서리 바위(장식)는 울퉁불퉁 바위·바위벽 칸의 기본 그림을 쓰지 않는다', () => {
  for (const [id, a] of Object.entries(WORLD_ART)) for (const n of a.rimRocks || []) {
    ok(a.sprite[n], `${id} ${n} 그림 없음`);
    for (const t of ['r', 'b']) if (a.sprite[t]) ok(a.sprite[n][0] !== a.sprite[t][0], `${id} 모서리 바위 ${n}이 '${t}' 칸과 같은 그림`);
  }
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
  for (const id of ['mars', 'sea', 'kitchen']) {
    const R = REGIONS[id], c = WORLD_ART[id], { w, at, names } = groundMap(R, c, PX);
    const keys = R.map.map((row, y) => [...row].map((_, x) => names[at[(y * PX + 4) * w + x * PX + 4]]));
    const plan = decorPlan(R, c, keys), has = (x, y) => plan.has(y * 4096 + x);
    if (id !== 'kitchen') ok(plan.size > 60, `${id} 장식 ${plan.size}`);   // 한 화면 주방은 자리를 정한 장식만 쓴다
    for (const o of [...R.items, ...R.boxes, ...R.toys, ...R.fun, ...(R.life || []), ...(R.stations || [])]) if (o.x != null) ok(!has(o.x, o.y), `${id} ${o.id || o.species || o.kind} 위에 장식`);
    for (const l of [...R.landmarks, ...Object.values(R.zones)]) for (let y = l.y; y < l.y + l.h; y++) for (let x = l.x; x < l.x + l.w; x++) ok(!has(x, y), `${id} ${l.id || '기지'} 위에 장식`);
    for (const k of plan.keys()) eq(R.map[k >> 12][k & 4095], '.', '빈 칸이 아닌 곳에 장식');
  }
});

test('어둠은 필요한 자리만 나눠 칠해도 화면 전체를 한 번에 칠한 것과 같다', async () => {
  const { darkness, DARK_ALPHA } = await import('../worlddraw.js');
  const W = 200, H = 150, r = 40, out = 55;
  for (const dpr of [1, 1.5, 2]) for (const [cx, cy] of [[100, 75], [83.37, 61.21], [5.4, 140.6], [199, 2], [-30, 75], [100, -80]]) {
    const [a, b] = [0, 1].map(k => {
      const c = document.createElement('canvas');
      c.width = W * dpr; c.height = H * dpr;
      const g = c.getContext('2d');
      g.scale(dpr, dpr); g.fillStyle = '#7fb2d8'; g.fillRect(0, 0, W, H);
      if (k) darkness(g, W, H, cx, cy, r, out, dpr);
      else {
        const d = g.createRadialGradient(cx, cy, r, cx, cy, out);
        d.addColorStop(0, 'rgba(2,6,16,0)'); d.addColorStop(1, `rgba(2,6,16,${DARK_ALPHA})`);
        g.fillStyle = d; g.fillRect(0, 0, W, H);
      }
      return g.getImageData(0, 0, c.width, c.height).data;
    });
    let worst = 0;
    for (let i = 0; i < a.length; i++) worst = Math.max(worst, Math.abs(a[i] - b[i]));
    ok(worst <= 3, `배율 ${dpr}, 불빛 ${cx},${cy}: 색 차이 ${worst}`);
  }
});

test('지역 그림: 몇 장이 멈춰도 온 것만으로 열고, 늦게 다 오면 한꺼번에 바꿔 끼운다. 새것이 없으면 같은 모음을 쓴다', async () => {
  const { loadRegionArt, regionArt } = await import('../worldart.js');
  const { _setStall } = await import('../loadimg.js');
  const Real = window.Image, held = [], id = '_시험';
  WORLD_ART[id] = { base: 'a', ground: { a: ['_a.webp', 4] }, sprite: { b: ['_b.webp', 1, 0.5], c: ['_c.webp', 2, 0.9] } };
  window.Image = class { set src(v) { this.url = v; if (v.includes('_a')) setTimeout(() => this.onload(), 5); else held.push(this); } };
  _setStall(80);
  try {
    const first = await loadRegionArt(id);
    eq([Object.keys(first.ground), Object.keys(first.sprite)], [['a'], []]);
    held[0].onload();
    await new Promise(r => setTimeout(r, 20));
    ok(regionArt(id) === first, '하나 올 때마다 바꿔 끼움');
    held[1].onload();
    await new Promise(r => setTimeout(r, 20));
    const late = regionArt(id);
    eq([late.sprite.b.img.url, late.sprite.b.w, late.sprite.c.foot], ['_b.webp', 1, 0.9]);
    ok(await loadRegionArt(id) === late, '다 있는데 새로 만듦');
  } finally { window.Image = Real; _setStall(); delete WORLD_ART[id]; }
});

// ── 로봇 식당 ──
// 방 그림 규칙(이어진 벽·얼음판·문지방·장식 자리)은 작은 방 둘에서 본다. 한 화면 주방에는 얼음도 문도 없다
const ROOMS = {
  id: 'rooms', medium: 'land', grid: true,
  map: ['##############', '#.....#......#', '#.~~~........#', '#.~~~........#', '#.....#......#', '#.....#.ppppp#', '#............#', '#..##.#......#', '#..##.#..#...#', '##############'],
  areas: [{ id: 'a', theme: 'frost', x: 0, y: 0, w: 7, h: 10 }, { id: 'b', theme: 'tile', x: 7, y: 0, w: 7, h: 10 }],
  stations: [{ id: 'pan1', kind: 'pan', x: 9, y: 5 }, { id: 'b1', kind: 'bin', food: 'milk', x: 9, y: 0 }], landmarks: [],
  stands: [{ art: 'palm', x: 9, y: 8 }, { art: 'fountain', x: 3, y: 7, w: 2, h: 2 }, { art: 'counterBread', x: 11, y: 5 }],
};
const areaAt = (R, x, y) => R.areas.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
test('식당에 나오는 것은 모두 그림이 있다(그림 글자로 그리는 물체가 없다)', () => {
  const R = REGIONS.kitchen, c = WORLD_ART.kitchen, has = k => ok(c.sprite[k], `${k} 그림 없음`);
  for (const l of [R.landmarks, R.toys, R.fun, R.ambient, R.decals]) for (const o of l) has(o.kind);
  for (const o of R.stands) has(o.art);
  for (const it of R.items) has(it.type);
  for (const k of ['box', 'g', 'flowerbedOn']) has(k);
  for (const l of Object.values(c.decor)) for (const [n] of l) has(n);
  for (const a of R.areas) ok(c.ground[a.theme], `${a.theme} 바닥 없음`);
});
test('식당의 벽·조리대 칸마다 입힐 그림이 있다', () => {
  const R = REGIONS.kitchen, c = WORLD_ART.kitchen;
  R.map.forEach((row, y) => [...row].forEach((t, x) => { if (t === '#' || t === 'p') ok(c.skins[variantOf(c, t, areaAt(R, x, y).theme, x, y)], `${t} (${x},${y})`); }));
  for (const [k, s] of Object.entries(c.skins)) { ok(c.sprite[k], k); ok(s.lift < 0.25, `${k} 윗면이 뒤에 선 로봇 발을 가림`); }
});
// 다각형 안인가(모서리 둥글기는 뺀 모양)
const inPoly = (loops, x, y) => inLoops(loops.map(p => p.flatMap(([a, b]) => [a, b])), x, y);
test('미끄러운 칸(~)에만 얼음판이 깔린다', () => {
  const R = ROOMS, c = WORLD_ART.kitchen, { ice } = roomPlan(R, c);
  eq([ice.length, roomPlan(REGIONS.kitchen, c).ice.length], [1, 0]);
  ok(c.ground[c.slick] && c.ground[c.slick][0].endsWith('slick.webp'), '얼음 무늬');
  R.map.forEach((row, y) => [...row].forEach((t, x) => eq(ice.some(i => inPoly(i.loops, x + 0.5, y + 0.5)), t === '~', `(${x},${y}) ${t}`)));
  ok(ice.every(i => i.loops.every(l => l.every(p => p[2] >= 0.3))), '각진 얼음 모서리');
});
test('이어진 벽은 한 덩어리다: 벽 칸은 덮이고, 걸을 수 있는 칸 가운데와 로봇 발은 안 덮인다', () => {
  const R = ROOMS, { walls, sills } = roomPlan(R, WORLD_ART.kitchen);
  const away = new Set([...R.stations.filter(o => o.kind !== 'pan'), ...R.stands.filter(o => R.map[o.y][o.x] !== 'p')].flatMap(o => { const l = []; for (let j = 0; j < (o.h || 1); j++) for (let i = 0; i < (o.w || 1); i++) l.push(`${o.x + i},${o.y + j}`); return l; }));
  for (const l of R.landmarks) for (let y = l.y; y < l.y + l.h; y++) for (let x = l.x; x < l.x + l.w; x++) away.add(`${x},${y}`);
  const on = (x, y) => walls.some(w => inPoly(w.body, x, y));
  R.map.forEach((row, y) => [...row].forEach((t, x) => {
    if (away.has(`${x},${y}`)) return;
    const wall = t === '#' || t === 'p';
    eq(on(x + 0.5, y + 0.5), wall, `(${x},${y}) ${t}`);
    if (!wall) ok(!on(x + 0.5, y + 0.75), `(${x},${y}) 로봇 발이 벽에 덮임`);
  }));
  ok(walls.length < 40, `벽 덩어리 ${walls.length}`);
  // 긴 조리대는 앞면도 한 번에
  ok(walls.some(w => w.skin === 'counter' && w.fronts.some(([a, b, y]) => a === 8 && b === 13 && y === 6)), '긴 조리대 앞면이 끊김');
  // 문지방은 방과 방 사이 트인 자리에만
  eq(sills.length, 2, '문지방');
  for (const [x0, y0, x1, y1] of sills) for (const d of [-0.5, 0.5]) for (let k = 0.5; k < Math.max(x1 - x0, y1 - y0); k++) {
    const [x, y] = y0 === y1 ? [x0 + k, y0 + d] : [x0 + d, y0 + k];
    ok(!'#p'.includes(R.map[Math.floor(y)][Math.floor(x)]), `문지방 (${x},${y})가 벽 속`);
  }
});
test('식당의 서 있는 장식은 막힌 칸에만, 놓인 것과 겹치지 않는다. 바닥 장식은 지도 안', () => {
  const R = REGIONS.kitchen, used = new Set([...R.stations, ...R.items, ...R.boxes, ...R.toys, ...R.fun].map(o => `${o.x},${o.y}`));
  for (const o of R.stands) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) {
    ok('#p'.includes(R.map[y][x]), `${o.art} (${x},${y})가 걷는 칸`);
    ok(!used.has(`${x},${y}`), `${o.art} (${x},${y}) 겹침`);
    used.add(`${x},${y}`);
  }
  for (const d of R.decals) ok(d.x > 0 && d.y > 0 && d.x < 12 && d.y < 8, d.kind);
});
test('재료 통·팬 바로 위아래 칸에는 장식을 세우지 않는다(겹쳐서 집을 것이 안 보이지 않게)', () => {
  const R = REGIONS.kitchen;
  for (const o of R.stations) if (o.kind === 'bin') for (const d of R.stands) ok(!(o.x >= d.x && o.x < d.x + (d.w || 1) && Math.abs(o.y - d.y) <= 1), `${o.id} 앞뒤에 ${d.art}`);
});
test('바라보는 칸 빛: 바닥·재료 통·놀거리·상자에는 비치고, 벽과 조리대 장식에는 안 비친다', () => {
  const s = createPlay(REGIONS.kitchen, { body: 'core', move: 'wheel', left: 'claw', right: null }, { boxes: [], dex: [] });
  const c = document.createElement('canvas'); c.width = c.height = 120;
  const g = c.getContext('2d', { willReadFrequently: true });
  const lit = (x, y) => {   // 위 칸에 서서 (x, y)를 바라본다
    Object.assign(s, { x: x + 0.5, y: y - 0.5, facing: [0, 1], go: null });
    g.clearRect(0, 0, 120, 120);
    drawFront(g, s, u => (u - x) * 60 + 30, v => (v - y) * 60 + 30, 60, 0);
    return g.getImageData(60, 60, 1, 1).data[3] > 0;
  };
  ok(!lit(6, 4), '빵 조리대');
  ok(!lit(9, 7), '벽');
  ok(lit(8, 6), '바닥'); ok(lit(8, 7), '먹보 통'); ok(lit(4, 4), '팬'); ok(lit(7, 4), '냄비'); ok(lit(9, 6), '고양이');
  s.boxesLeft.push({ id: 't', x: 9, y: 7 }); ok(lit(9, 7), '막힌 칸 위 상자');
});
test('벽 그림이 몇 장 안 와도 방 그림을 만든다', () => {
  const c = WORLD_ART.kitchen, tile = document.createElement('canvas');
  const out = roomSkins({ ...c, sprite: {}, ground: { plank: { img: tile, tile: 3 } } });
  for (const k of Object.keys(c.skins)) ok(out[k].front.img.width && out[k].flat.img, k);
});
test('단추 자리는 0.25초 동안 한 번만 재고, 화면 크기가 바뀌면 다시 잰다', () => {
  const root = document.createElement('div'), canvas = document.createElement('canvas');
  root.append(canvas); canvas.width = 100;
  let n = 0;
  const real = root.querySelectorAll.bind(root);
  root.querySelectorAll = q => { n++; return real(q); };
  const a = uiRects(canvas, 1000);
  ok(uiRects(canvas, 1200) === a && n === 1, `잰 횟수 ${n}`);
  uiRects(canvas, 1260); eq(n, 2);
  canvas.width = 200; uiRects(canvas, 1270); eq(n, 3);
});
test('걷는 바닥과 같은 무늬를 벽 윗면에 쓰지 않는다(조리대는 낮고 앞면이 늘 보여서 괜찮다)', () => {
  for (const [k, S] of Object.entries(WORLD_ART.kitchen.skins)) if (!k.startsWith('counter')) ok(!S.top.ground, `${k} 윗면이 ${S.top.ground} 바닥 무늬`);
});
test('장식 그림이 안 오면 그 자리에 벽이 선다', () => {
  const R = ROOMS, c = WORLD_ART.kitchen, { palm, fountain, ...sprite } = c.sprite;
  const has = (cfg, x, y) => roomPlan(R, cfg).walls.some(w => w.cells.some(q => q[0] === x && q[1] === y));
  const p = R.stands.find(o => o.art === 'palm'), f = R.stands.find(o => o.art === 'fountain');
  for (const [x, y] of [[p.x, p.y], [f.x, f.y], [f.x + 1, f.y + 1]]) { ok(!has(c, x, y), `그림이 있는데 벽 (${x},${y})`); ok(has({ ...c, sprite }, x, y), `안 보이는 막힌 칸 (${x},${y})`); }
});
test('못 온 땅 무늬는 단색으로 채우고, 온 것은 그대로 둔다', () => {
  const tile = { img: document.createElement('canvas'), tile: 4 }, g = roomGround({ tile }, { tile: '#fff', plank: '#7d5a3c' });
  ok(g.tile === tile && g.plank.img.width > 0 && g.plank.tile > 0);
});
