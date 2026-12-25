// 마을의 땅 그림: 이어진 강과 물가, 다리, 찻길, 이어진 담·생울타리, 두 층 옥상(턱·난간·비탈·노을빛).
// 모양은 townPlan(순수, tests/worldart)이 한 번 셈하고, 그리기는 worlddraw.js가 땅 조각을 만들 때 부른다. 매 프레임은 townFlow(물결)뿐이다.
// 담·턱의 덩어리는 식당의 벽과 같은 방법(roomdraw.js roomWalls)으로 그린다: 윗면은 뒤로 살짝 올라가고 앞면이 보인다.
// 그림 재료는 worldart.js의 town(skins), 자리는 regions.js의 town(bridges·fords·road·roof).
import { texRect, sized } from './worlddraw.js';
import { outline, roomSkins, roomWalls, roomShadow } from './roomdraw.js';
import { pitShapes, inLoops, noise } from './pitshape.js';

const TAU = Math.PI * 2;
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const K = (x, y) => x + ',' + y;
const rect = ([x, y, w, h], f) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) f(i, j); };

// ── 모양(순수) ──
// 이어진 칸 무리로 나눈다(상하좌우)
function pieces(cells) {
  const left = new Map(cells.map(c => [K(...c), c])), out = [];
  while (left.size) {
    const [k, c] = left.entries().next().value, g = [c];
    left.delete(k);
    for (let i = 0; i < g.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = K(g[i][0] + dx, g[i][1] + dy);
      if (left.has(q)) { g.push(left.get(q)); left.delete(q); }
    }
    out.push(g);
  }
  return out;
}
const boxOf = cells => { const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1]; };
// 앞면 토막들: 칸(크기 1/n)마다 아래가 트였으면. 이웃하면 잇는다 → [x0, x1, 바닥 y, 왼끝, 오른끝]
function fronts(cells, open, n = 1) {
  const out = [];
  for (const [x, y] of [...cells].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    if (!open(x, y)) continue;
    const f = out[out.length - 1];
    if (f && f[2] === (y + 1) / n && f[1] === x / n) f[1] = (x + 1) / n; else out.push([x / n, (x + 1) / n, (y + 1) / n, true, true]);
  }
  return out;
}
// 얇은 담(두께 반 칸): 칸 아래쪽 반을 지나는 띠(앞면 무늬가 칸 바닥에 맞는다. roomdraw.js frontTexture). 이웃 담과 지도 밖으로 이어진다. joins(x, y): 띠가 뻗어 나갈 이웃 칸인가
const N = 4;
// low: 이어진 낮은 담 칸. 윗면은 한 줄로 잇는다(높이 차이가 꼭 1/N칸이라 한 줄 밀면 맞닿는다). 앞면만 제 높이로
function thinWall(skin, cells, S, joins, low = new Set()) {
  const hi = [], lo = [], up = new Map(), base = new Map(), put = (l, x, y, d) => { l.push([x, y]); base.set(K(x, y), [x, y]); up.set(K(x, y + d), [x, y + d]); };
  const drop = low.size ? Math.round((S[skin].face - S.lowWall.face) * N) : 0;
  for (const [x, y] of cells) {
    const small = low.has(K(x, y)), l = small ? lo : hi, d = small ? drop : 0, add = (u, v) => put(l, x * N + u, y * N + v, d);
    for (const i of [1, 2]) for (const j of [2, 3]) add(i, j);
    for (const i of [1, 2]) {
      if (joins(x + 1, y)) add(3, i + 1);
      if (joins(x - 1, y)) add(0, i + 1);
      if (joins(x, y - 1)) { add(i, 0); add(i, 1); }
      if (!small && low.has(K(x, y + 1))) for (let k = 0; k < drop; k++) up.set(K(x * N + i, (y + 1) * N + k), [x * N + i, (y + 1) * N + k]);
    }
  }
  const shape = (l, h) => outline([...l.values()], () => false, { r: 0.55, fillet: 0.4 }).map(q => q.map(([x, y, r]) => [x / N, y / N - h, r / N])), box = boxOf(cells);
  const front = l => fronts(l, (x, y) => !base.has(K(x, y + 1)), N);
  const out = [{ skin, cells, top: shape(up, S[skin].face), body: shape(base, 0), fronts: front(hi), box }];
  if (lo.length) out.unshift({ skin: 'lowWall', cells, top: [], body: [], fronts: front(lo), box });
  return out;
}

// { shore: 물 덩어리들(pitShapes), wet: 물이거나 다리·징검다리 밑인 칸, bridges: [{ x, y, w, h, flat(가로로 건넘) }], deck: 옥상 바닥 칸 → 'up'|'down',
//   walls: roomWalls가 그릴 덩어리, rails: [{ kind, pts, front }] 기둥과 줄(front: 다리 앞쪽 난간. 로봇 앞에 서야 해서 매 프레임 그린다), baked: 땅 조각에 그려서 따로 세우지 않는 칸 }
export function townPlan(region, cfg) {
  const { map } = region, H = map.length, W = map[0].length, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const covered = new Set(region.homes.map(h => K(...h.host)));
  for (const l of region.landmarks) rect([l.x, l.y, l.w, l.h], (x, y) => covered.add(K(x, y)));
  rect([region.post.x, region.post.y, region.post.w, 1], (x, y) => covered.add(K(x, y)));
  // 강: 다리와 징검다리 밑으로도 흐른다
  const under = new Set(), fords = new Set(region.fords.map(c => K(...c)));
  for (const b of region.bridges) rect(b, (x, y) => under.add(K(x, y)));
  const wetMap = map.map((row, y) => [...row].map((t, x) => (t === 'w' || under.has(K(x, y)) || fords.has(K(x, y)) ? 'w' : '.')).join(''));
  const wet = (x, y) => wetMap[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))] === 'w';
  const shore = pitShapes(wetMap, t => t === 'w', 2, 0.06).holes;
  const bridges = region.bridges.map(([x, y, w, h]) => ({ x, y, w, h, flat: Array.from({ length: w }, (_, i) => x + i).some(i => map[y - 1] && map[y - 1][i] === 'w') }));
  // 옥상 바닥: 위층에서 턱(p)과 앞 난간 줄에 막힐 때까지 번진다. 비탈 오른쪽은 아래층
  const { up, slope, front, box: [hx] } = region.roof, deck = new Map(), solid = (x, y) => (map[y][x] === 'p' && !covered.has(K(x, y))) || (x >= hx && y >= front && map[y][x] === '#');
  const flood = (seed, level, stop) => {
    const st = [seed];
    while (st.length) {
      const [x, y] = st.pop(), k = K(x, y);
      if (!inside(x, y) || deck.has(k) || solid(x, y) || stop(x, y)) continue;
      deck.set(k, level);
      st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  };
  flood(up, 'up', x => x >= slope[0] + slope[2]);
  flood(region.roof.down, 'down', () => false);
  // 턱(건물 덩어리)·생울타리·담
  const mass = [], hedge = [], brick = [], low = [], baked = new Set([...fords]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = map[y][x], k = K(x, y);
    if (covered.has(k) || fords.has(k) || !'p#g'.includes(t)) continue;
    baked.add(k);
    if (t === 'g') { if (!region.fences.some(f => f[0] === x && y >= f[1] && y < f[1] + f[2])) low.push([x, y]); }
    else (deck.has(k) ? hedge : t === 'p' || solid(x, y) ? mass : brick).push([x, y]);
  }
  const S = cfg.skins, walls = [];
  const lowSet = new Set(low.map(c => K(...c))), wallish = new Set([...brick.map(c => K(...c)), ...lowSet]);
  const joins = (x, y) => !inside(x, y) || wallish.has(K(x, y));
  for (const [i, g] of pieces([...brick, ...low]).entries()) {
    const small = g.filter(c => lowSet.has(K(...c)));
    walls.push(...(small.length === g.length ? thinWall('lowWall', g, S, joins) : thinWall(i % 2 ? 'ivyWall' : 'brickWall', g, S, joins, new Set(small.map(c => K(...c))))));
  }
  // 지도 오른쪽 끝의 턱과 생울타리는 한 칸 밖까지 이어 그린다(끝에 테두리가 보이지 않게)
  const wide = l => [...l, ...l.filter(([x]) => x === W - 1).map(([, y]) => [W, y])];
  const block = (skin, list, faceAt, parts) => {
    for (const cells of pieces(wide(list))) {
      const own = new Set(cells.map(c => K(...c))), has = (x, y) => own.has(K(x, y)), lift = S[skin].lift;
      const loops = low => outline(cells, () => false, { up: lift, down: (x, y) => (low ? faceAt(x, y) : 0), r: S[skin].r, fillet: 0.14 }), box = boxOf(cells);
      parts.forEach(([name, mine], i) => walls.push({ skin: name, cells, box, top: i ? [] : loops(true), body: i ? [] : loops(false), fronts: fronts(cells, (x, y) => !has(x, y + 1) && mine(x, y)) }));
    }
  };
  const inner = (x, y) => { const k = K(Math.min(x, W - 1), y + 1); return deck.has(k) || covered.has(k); };   // 바로 아래가 옥상 바닥(이나 엘리베이터)이면 낮은 턱, 땅이면 높은 건물 앞면
  block('ledge', mass, (x, y) => (inner(x, y) ? S.ledge.face : S.facade.face), [['ledge', inner], ['facade', (x, y) => !inner(x, y)]]);
  block('hedge', hedge, () => S.hedge.face, [['hedge', () => true]]);
  // 기둥과 줄: 다리 난간, 공원의 흰 울타리
  const rails = [];
  for (const b of bridges) {
    // 물 옆에만 세운다(땅이나 다른 다리로 드나드는 자리를 막아 보이지 않게)
    const side = (n, outside, at, front = false) => {
      let pts = [];
      for (let i = 0; i <= n; i++) {
        if (i < n && outside(i)) { if (!pts.length) pts.push(at(i)); pts.push(at(i + 1)); }
        else if (pts.length) { rails.push({ kind: 'rope', pts, front }); pts = []; }
      }
    };
    const open = (x, y) => wet(x, y) && !under.has(K(x, y));
    if (b.flat) for (const [y, o] of [[b.y + 0.1, b.y - 1], [b.y + b.h + 0.12, b.y + b.h]]) side(b.w, i => open(b.x + i, o), i => [b.x + i, y], o > b.y);
    else for (const [x, o] of [[b.x + 0.02, b.x - 1], [b.x + b.w - 0.02, b.x + b.w]]) side(b.h, i => open(o, b.y + i), i => [x, b.y + 0.12 + i]);
  }
  for (const [x, y, h] of region.fences) rails.push({ kind: 'picket', pts: Array.from({ length: h + 1 }, (_, i) => [x + (i % 2 ? 0.86 : 0.14), y + 0.4 + i * (h - 0.5) / h]) });   // 지그재그로 선 울타리
  const flow = [];   // 물결이 노는 자리: 물가에서 떨어진 곳만
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map[y][x] === 'w') for (let i = 0; i < 2; i++) {
    const u = x + 0.2 + 0.6 * hash(x + i * 3.7, y), v = y + 0.25 * (1 + i * 2) + 0.3 * (hash(x, y + i * 5.1) - 0.5);
    if (shore.some(h => [[-0.62, 0], [0.62, 0], [0, -0.42], [0, 0.2]].every(([a, b]) => inLoops(h.loops, u + a, v + b))) && !under.has(K(Math.floor(u), Math.floor(v - 0.5)))) flow.push([u, v, hash(x * 1.9 + i, y * 2.3)]);
  }
  // 징검다리 사이로 빠르게 흐르는 물결
  for (const [x, y] of region.fords) for (const v of [0.18, 0.5, 0.82]) for (const p of [[x, y + v, hash(x, v * 9)], [x + 1, y + v + 0.1, hash(v * 7, x)]]) if (shore.some(h => [-0.55, 0.55].every(d => inLoops(h.loops, p[0] + d, p[1])))) flow.push(p);
  return { shore, wet, under, bridges, deck, walls, rails, baked, flow };
}

// 땅 무늬를 고를 때 보는 지역: 옥상은 따로 까니까 그 자리의 땅은 돌길로 둔다
export const townFields = region => ({ ...region, areas: region.areas.map(a => (a.theme === 'roof' ? { ...a, theme: 'paving' } : a)) });
// 물가 모래: 강 둘레 반 칸쯤을 모래로 바꾼다(가장자리는 들쭉날쭉). gm: groundMap의 결과, px: 칸당 점
export function sandBanks(gm, plan, px) {
  const sand = gm.names.indexOf('sand');
  if (sand < 0) return gm;
  for (let j = 0; j < gm.h; j++) for (let i = 0; i < gm.w; i++) {
    const x = (i + 0.5) / px, y = (j + 0.5) / px, cx = Math.floor(x), cy = Math.floor(y);
    let d = 9;
    for (let v = cy - 1; v <= cy + 1; v++) for (let u = cx - 1; u <= cx + 1; u++) if (plan.wet(u, v)) d = Math.min(d, Math.hypot(Math.max(u - x, 0, x - u - 1), Math.max(v - y, 0, y - v - 1)));
    if (d < 0.38 + 0.44 * noise(x * 0.9 + 7, y * 0.9)) gm.at[j * gm.w + i] = sand;
  }
  return gm;
}

// ── 그림 재료(지역마다 한 번) ──
export function townPrep(region, A) {
  const plan = townPlan(region, A), H = region.map.length, W = region.map[0].length;
  const skins = roomSkins(A);
  for (const s of Object.values(skins)) { s.front = even(s.front); if (s.top.slab) s.flat = slab(s.top.slab); if (s.top.tiles) s.flat = tiles(s.top.tiles); }
  if (skins.facade) skins.facade.front = facade(A.skins.facade.face);
  return { plan, skins, shade: roomShadow({ walls: plan.walls }, W, H), region };
}
// 담 윗면의 판돌: 한 칸에 하나, 두 줄이 반 칸씩 어긋난다. 얼룩과 작은 흠, 이음매
function slab(color) {
  const U = 192, c = document.createElement('canvas');
  c.width = c.height = U * 2;
  const g = c.getContext('2d');
  if (!g) throw new Error('판돌 캔버스를 못 만듦(메모리)');   // artPrep가 받아 도형으로
  g.fillStyle = color; g.fillRect(0, 0, U * 2, U * 2);
  for (let j = 0; j < 2; j++) for (let i = -1; i < 2; i++) {
    const x = (i + j / 2) * U, y = j * U, k = hash((i + 2) % 2 + 3, j + 5);
    g.fillStyle = k > 0.5 ? `rgba(255,248,226,${(k - 0.4) * 0.5})` : `rgba(120,78,40,${(0.6 - k) * 0.22})`; g.fillRect(x, y, U, U);
    g.fillStyle = 'rgba(255,250,232,0.5)'; g.fillRect(x + 3, y + 3, U - 3, 4); g.fillRect(x + 3, y + 3, 4, U - 3);
    g.fillStyle = 'rgba(96,60,30,0.42)'; g.fillRect(x, y, U, 3); g.fillRect(x, y, 3, U);
    g.fillStyle = 'rgba(96,60,30,0.16)'; g.fillRect(x, y + U - 5, U, 5); g.fillRect(x + U - 5, y, 5, U);
  }
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? 'rgba(110,72,38,0.16)' : 'rgba(255,250,236,0.4)'; g.beginPath(); g.arc(8 + hash(i, 3) * (U * 2 - 16), 8 + hash(i, 9) * (U * 2 - 16), 1.2 + 2.6 * hash(i, 6), 0, TAU); g.fill(); }
  return { img: c, tile: 2 };
}
// 지붕 기와: 골이 진 파란 기와 줄. 걷는 바닥(돌길·타일)과 한눈에 달라야 "저기는 못 가"를 안다
function tiles(color) {
  const U = 240, c = document.createElement('canvas'), n = 4, m = 3, w = U / n, h = U / m;
  c.width = c.height = U;
  const g = c.getContext('2d');
  if (!g) throw new Error('기와 캔버스를 못 만듦(메모리)');   // artPrep가 받아 도형으로
  g.fillStyle = '#26384c'; g.fillRect(0, 0, U, U);
  for (let j = -1; j <= m; j++) for (let i = 0; i < n; i++) {   // 위 줄 기와의 둥근 끝이 아래 줄을 덮는다: 아래 줄부터
    const y = (m - 1 - j) * h, k = hash(i + 2, (m - 1 - j + m) % m + 7), s = g.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    s.addColorStop(0, 'rgba(10,22,40,0.42)'); s.addColorStop(0.3, 'rgba(255,255,255,0.3)'); s.addColorStop(0.55, 'rgba(255,255,255,0.04)'); s.addColorStop(1, 'rgba(10,22,40,0.5)');
    const path = dy => { g.beginPath(); g.moveTo(i * w + 2, y + dy); g.lineTo(i * w + 2, y + h * 0.8 + dy); g.quadraticCurveTo((i + 0.5) * w, y + h * 1.3 + dy, (i + 1) * w - 2, y + h * 0.8 + dy); g.lineTo((i + 1) * w - 2, y + dy); g.closePath(); };
    path(9); g.fillStyle = 'rgba(8,16,30,0.5)'; g.fill();
    path(0); g.fillStyle = color; g.fill(); g.fillStyle = k > 0.5 ? `rgba(190,220,245,${(k - 0.5) * 0.3})` : `rgba(10,24,48,${(0.5 - k) * 0.3})`; g.fill(); g.fillStyle = s; g.fill();
  }
  return { img: c, tile: 1 };
}
// 앞면 무늬의 폭을 32의 배수로 맞춘다: 반씩 줄인 사본(worlddraw.js sized)에서 가로·세로 비율이 어긋나면 지도 아래쪽에서 앞면이 밀려 까맣게 빈다
function even(t) {
  const { width: w, height: h } = t.img;
  if (w % 32 === 0) return t;
  const c = document.createElement('canvas');
  c.width = Math.max(32, Math.round(w / 32) * 32); c.height = h;
  const g = c.getContext('2d');
  if (!g) return t;
  g.drawImage(t.img, 0, 0, c.width, h);
  return { img: c, tile: c.width / h };
}
// 옥상 아래 건물 앞면: 크림색 벽, 돌림띠, 불 켜진 창문. 높이 1칸 그림의 아래 face칸이 앞면
function facade(face) {
  const U = 240, w = U * 2, h = face * U, c = document.createElement('canvas');
  c.width = w; c.height = U;
  const g = c.getContext('2d');
  if (!g) throw new Error('건물 앞면 캔버스를 못 만듦(메모리)');   // artPrep가 받아 도형으로
  const T = U - h, R = (x, y, a, b, s) => { g.fillStyle = s; g.fillRect(x, T + y, a, b); };
  R(0, 0, w, h, '#eccfa6');
  for (let i = 0; i < 26; i++) R(hash(i, 1) * w, 20 + hash(i, 2) * (h - 50), 26, 9, i % 2 ? 'rgba(160,104,60,0.16)' : 'rgba(255,246,222,0.35)');   // 벽돌 자국
  R(0, 0, w, 15, '#c98f55'); R(0, 15, w, 6, 'rgba(70,34,14,0.38)');
  R(0, h - 24, w, 24, '#b58a62'); R(0, h - 27, w, 4, 'rgba(255,240,210,0.6)');
  for (let x = 0; x < w; x += 48) R(x, h - 24, 3, 24, 'rgba(70,40,20,0.35)');
  for (const x of [U * 0.5, U * 1.5]) {
    const y = 40, ww = 74, hh = h - 82;
    R(x - ww / 2 - 34, y, 26, hh, '#2f8f8a'); R(x + ww / 2 + 8, y, 26, hh, '#2f8f8a');   // 덧문
    for (let k = y + 8; k < y + hh - 6; k += 12) { R(x - ww / 2 - 30, k, 18, 4, 'rgba(8,50,50,0.4)'); R(x + ww / 2 + 12, k, 18, 4, 'rgba(8,50,50,0.4)'); }
    R(x - ww / 2 - 8, y - 8, ww + 16, hh + 16, '#8a5630');
    const s = g.createLinearGradient(0, T + y, 0, T + y + hh);
    s.addColorStop(0, '#ffdf8a'); s.addColorStop(1, '#ffb257');
    R(x - ww / 2, y, ww, hh, s);
    R(x - 3, y, 6, hh, '#8a5630'); R(x - ww / 2, y + hh * 0.45, ww, 5, '#8a5630');
    R(x - ww / 2 - 14, y + hh + 8, ww + 28, 9, '#f6e6c6');
  }
  return { img: c, tile: 2 };
}

// ── 그리기 ── (sx, sy: 칸 → px, r: 그리는 칸 범위)
const near = (x0, y0, x1, y1, r, m = 1) => x1 + m >= r.x0 && x0 - m <= r.x1 + 1 && y1 + m >= r.y0 && y0 - m <= r.y1 + 1;
function trace(ctx, loops, sx, sy) {
  ctx.beginPath();
  for (const L of loops) {
    ctx.moveTo(sx(L[0]), sy(L[1]));
    for (let i = 2; i < L.length; i += 2) ctx.lineTo(sx(L[i]), sy(L[i + 1]));
    ctx.closePath();
  }
}
// 땅 무늬 위, 장식 아래: 찻길 → 강 → 징검다리 → 다리 → 옥상
export function townFloor(ctx, G, A, r, sx, sy, Z, ox, oy, dpr) {
  const { plan, region } = G;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  if (region.road) road(ctx, region.road, sx, sy, Z);
  for (const h of plan.shore) if (near(...h.box, r)) river(ctx, h, A, r, sx, sy, Z, ox, oy, dpr);
  const steps = region.fords.filter(([x, y]) => near(x, y, x + 1, y + 1, r));
  ctx.save();
  if (steps.length) { trace(ctx, plan.shore.flatMap(h => h.loops), sx, sy); ctx.clip('evenodd'); }   // 물살이 땅으로 번지지 않게
  for (const [x, y] of steps) ford(ctx, x, y, sx, sy, Z, region.fun.some(f => f.x === x && f.y === y));
  ctx.restore();
  for (const b of plan.bridges) if (near(b.x, b.y, b.x + b.w, b.y + b.h, r)) bridge(ctx, b, sx, sy, Z);
  roof(ctx, G, A, r, sx, sy, Z, ox, oy, dpr);
  ctx.restore();
}
function road(ctx, { pts, w }, sx, sy, Z) {
  const line = (lw, c, dy = 0) => {
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y + dy)) : ctx.moveTo(sx(x), sy(y + dy))));
    ctx.strokeStyle = c; ctx.lineWidth = lw * Z; ctx.stroke();
  };
  line(w + 0.2, 'rgba(60,40,30,0.16)', 0.03); line(w + 0.12, '#e9ddc6'); line(w, '#8d9099'); line(w - 0.1, '#989ba4');
  ctx.save(); ctx.lineCap = 'butt'; ctx.setLineDash([0.42 * Z, 0.34 * Z]); line(0.06, 'rgba(255,244,205,0.85)'); ctx.restore();
}
function river(ctx, h, A, r, sx, sy, Z, ox, oy, dpr) {
  const runs = shoreNear(h.loops, r);
  if (!runs.length && !inLoops(h.loops, (r.x0 + r.x1 + 1) / 2, (r.y0 + r.y1 + 1) / 2)) return;   // 물가가 멀고 물도 아님
  const L = h.loops, X = sx(r.x0 - 1), Y = sy(r.y0 - 1), Wd = (r.x1 - r.x0 + 3) * Z, Hd = (r.y1 - r.y0 + 3) * Z;
  const edge = new Path2D();
  for (const q of runs) q.forEach(([x, y], i) => (i ? edge.lineTo(sx(x), sy(y)) : edge.moveTo(sx(x), sy(y))));
  const line = (lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw * Z; ctx.stroke(edge); };
  for (let i = 1; i <= 9; i++) line(0.062 * i, 'rgba(112,76,40,0.06)');   // 젖은 모래
  ctx.save();
  trace(ctx, L, sx, sy); ctx.clip('evenodd');
  if (A.ground.water) texRect(ctx, A.ground.water, ox, oy, Z, dpr, X, Y, Wd, Hd); else { ctx.fillStyle = '#35b3c9'; ctx.fillRect(X, Y, Wd, Hd); }
  ctx.fillStyle = 'rgba(16,96,150,0.2)'; ctx.fillRect(X, Y, Wd, Hd);                       // 가운데는 깊고
  for (let i = 1; i <= 16; i++) line(0.066 * i, 'rgba(178,246,232,0.052)');                // 물가는 얕고 맑다
  // 먼 쪽 물가: 흙 둑의 앞면과 그 그늘
  line(0.09, 'rgba(255,255,255,0.75)');
  for (const [d, c] of [[0.36, 'rgba(10,60,96,0.2)'], [0.3, 'rgba(10,60,96,0.2)'], [0.21, 'rgba(255,255,255,0.8)'], [0.17, '#a97a48'], [0.12, '#bf925c'], [0.05, '#dcb983']]) bank(ctx, runs, sx, sy, d, c);
  ctx.restore();
}
// 그리는 칸 가까이의 물가 토막만. 강 둘레는 지도 끝에서 끝까지라, 조각마다 다 그으면 걸을 때 끊긴다
export function shoreNear(loops, r, m = 1.5) {
  const out = [];
  for (const L of loops) {
    const n = L.length;
    let run = null;
    for (let i = 0; i < n; i += 2) {
      const a = [L[i], L[i + 1]], b = [L[(i + 2) % n], L[(i + 3) % n]];
      if (!near(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), r, m)) { run = null; continue; }
      if (run) run.push(b); else out.push(run = [a, b]);
    }
  }
  return out;
}
// 위쪽 가장자리(물이 아래)만 d칸 두께의 띠
function bank(ctx, runs, sx, sy, d, c) {
  ctx.beginPath();
  for (const q of runs) for (let i = 1; i < q.length; i++) {
    const [ax, ay] = q[i - 1], [bx, by] = q[i];
    if (bx <= ax) continue;   // 안쪽이 오른쪽: 오른쪽으로 가는 변 = 위 가장자리
    ctx.moveTo(sx(ax) - 0.5, sy(ay - 0.05)); ctx.lineTo(sx(bx) + 0.5, sy(by - 0.05)); ctx.lineTo(sx(bx) + 0.5, sy(by + d)); ctx.lineTo(sx(ax) - 0.5, sy(ay + d)); ctx.closePath();
  }
  ctx.fillStyle = c; ctx.fill('nonzero');
}
// 징검다리: 띄엄띄엄 놓인 작은 돌과 그 사이로 빠르게 흐르는 물살(바퀴로는 못 건너 보이게). art: 돌 그림이 따로 서는 칸(물살만)
function ford(ctx, x, y, sx, sy, Z, art) {
  const cx = sx(x + 0.5), cy = sy(y + (art ? 0.62 : 0.5)), stone = (dy, k, c) => { ctx.beginPath(); ctx.ellipse(cx, cy + dy * Z, 0.24 * k * Z, 0.17 * k * Z, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); };
  // 돌에 갈라져 아래로 흐르는 물살(ㅅ 꼴)
  for (const [w, l, a] of [[0.33, 0.34, 0.85], [0.42, 0.46, 0.45]]) {
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 0.045 * Z;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + d * (w - 0.08) * Z, cy - 0.12 * Z); ctx.quadraticCurveTo(cx + d * w * Z, cy + l * 0.45 * Z, cx + d * (w + 0.02) * Z * 0.86, cy + l * Z); ctx.stroke(); }
  }
  stone(0.08, 1.35, 'rgba(8,54,80,0.35)'); stone(0.05, 1.26, 'rgba(240,255,255,0.8)'); stone(0.07, 1.08, 'rgba(8,64,94,0.7)');
  if (art) return;
  stone(0.07, 1, '#7d6f5b'); stone(0, 1, '#c3b394'); stone(-0.02, 0.8, '#d8cbae');
}
// 다리: 물 위의 그림자, 나무 널, 앞쪽 옆면
function bridge(ctx, b, sx, sy, Z) {
  const e = 0.2, x0 = b.x - (b.flat ? e : 0.08), x1 = b.x + b.w + (b.flat ? e : 0.08), y0 = b.y + (b.flat ? 0 : -e), y1 = b.y + b.h + (b.flat ? 0 : e);
  const box = (a, c, u, v, s) => { ctx.fillStyle = s; ctx.fillRect(sx(a), sy(c), (u - a) * Z, (v - c) * Z); };
  for (const [d, a] of [[0.36, 0.12], [0.28, 0.16], [0.2, 0.22]]) box(x0 + (b.flat ? 0.1 : 0), y0 + 0.12, x1 + (b.flat ? -0.1 : 0.14), y1 + d, `rgba(6,40,66,${a})`);
  if (b.flat) for (let x = b.x + 0.5; x < b.x + b.w; x += 1) box(x - 0.09, y1, x + 0.09, y1 + 0.26, '#6d4320');   // 다리 기둥
  box(x0, y1 - 0.02, x1, y1 + 0.13, '#83522a'); box(x0, y1 + 0.09, x1, y1 + 0.13, '#5f3817');
  const long = b.flat ? x1 - x0 : y1 - y0, n = Math.round(long / 0.27), step = long / n;
  for (let i = 0; i < n; i++) {
    const k = hash(b.x + i * 1.3, b.y), l = 60 + k * 9, a = i * step, [p, q, u, v] = b.flat ? [x0 + a, y0, x0 + a + step, y1] : [x0, y0 + a, x1, y0 + a + step], g = 0.022;
    box(p, q, u, v, '#7a4a22');
    box(p, q, u - (b.flat ? g : 0), v - (b.flat ? 0 : g), `hsl(${29 + k * 5},52%,${l}%)`);
    ctx.fillStyle = 'rgba(255,238,200,0.35)'; b.flat ? ctx.fillRect(sx(p), sy(q), 0.03 * Z, (v - q) * Z) : ctx.fillRect(sx(p), sy(q), (u - p) * Z, 0.03 * Z);
    ctx.strokeStyle = 'rgba(110,62,22,0.25)'; ctx.lineWidth = 0.014 * Z;   // 나뭇결
    ctx.beginPath();
    for (const m of [0.4, 0.7]) b.flat ? (ctx.moveTo(sx(p + step * m), sy(q + 0.1 + k * 0.4)), ctx.lineTo(sx(p + step * m), sy(v - 0.2 - k * 0.3))) : (ctx.moveTo(sx(p + 0.1 + k * 0.4), sy(q + step * m)), ctx.lineTo(sx(u - 0.2 - k * 0.3), sy(q + step * m)));
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,38,14,0.7)';
    for (const m of [0.16, 1]) { ctx.beginPath(); b.flat ? ctx.arc(sx(p + step / 2), sy(m === 1 ? v - 0.16 : q + m), 0.022 * Z, 0, TAU) : ctx.arc(sx(m === 1 ? u - 0.16 : p + m), sy(q + step / 2), 0.022 * Z, 0, TAU); ctx.fill(); }
  }
}
function roof(ctx, G, A, r, sx, sy, Z, ox, oy, dpr) {
  const { plan: { deck }, region } = G, { slope: [vx, vy, vw, vh], lawn, box: [bx, by, bw, bh], step } = region.roof;
  if (!near(bx, by, bx + bw, by + bh, r)) return;
  ctx.save();
  ctx.beginPath();
  for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (deck.has(K(x, y))) ctx.rect(sx(x) - 0.5, sy(y) - 0.5, Z + 1, Z + 1);
  ctx.clip();
  const X = sx(bx), Y = sy(by), Wd = bw * Z, Hd = bh * Z;
  texRect(ctx, A.ground.roof || A.ground[A.base], ox, oy, Z, dpr, X, Y, Wd, Hd);
  // 아래층: 조금 어둡고, 가운데 잔디밭
  ctx.fillStyle = 'rgba(70,52,96,0.2)'; ctx.fillRect(sx(vx + vw), Y, X + Wd - sx(vx + vw), Hd);
  if (lawn && A.ground.grass) {
    const [lx, ly, lw, lh] = lawn, path = (d, dy = 0) => { ctx.beginPath(); ctx.roundRect(sx(lx - d), sy(ly - d + dy), (lw + 2 * d) * Z, (lh + 2 * d) * Z, 0.34 * Z); };
    path(0.13, 0.07); ctx.fillStyle = 'rgba(50,24,20,0.35)'; ctx.fill();
    path(0.1); ctx.fillStyle = '#eedfc2'; ctx.fill();
    ctx.save(); path(0); ctx.clip();
    texRect(ctx, A.ground.grass, ox, oy, Z, dpr, sx(lx), sy(ly), lw * Z, lh * Z);
    for (let i = 1; i <= 3; i++) { path(0); ctx.strokeStyle = 'rgba(20,50,10,0.16)'; ctx.lineWidth = 0.09 * i * Z; ctx.stroke(); }
    ctx.restore();
  }
  // 비탈: 위층에서 아래층으로 내려가는 널
  const g = ctx.createLinearGradient(sx(vx), 0, sx(vx + vw), 0);
  g.addColorStop(0, '#ffe2a8'); g.addColorStop(0.5, '#dba258'); g.addColorStop(1, '#8f5a2c');
  ctx.fillStyle = 'rgba(40,16,20,0.35)'; ctx.fillRect(sx(vx), sy(vy + 0.05), vw * Z, vh * Z);
  ctx.beginPath(); ctx.moveTo(sx(vx), sy(vy + 0.06)); ctx.lineTo(sx(vx + vw), sy(vy + 0.24)); ctx.lineTo(sx(vx + vw), sy(vy + vh - 0.22)); ctx.lineTo(sx(vx), sy(vy + vh - 0.4)); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  for (let i = 1; i < 8; i++) {   // 미끄럼막이 널
    const k = i / 8, x = vx + vw * k, a = vy + 0.06 + 0.18 * k, b = vy + vh - 0.4 + 0.18 * k;
    ctx.fillStyle = 'rgba(90,48,18,0.55)'; ctx.fillRect(sx(x), sy(a + 0.1), 0.05 * Z, (b - a - 0.2) * Z);
    ctx.fillStyle = 'rgba(255,240,205,0.7)'; ctx.fillRect(sx(x - 0.03), sy(a + 0.1), 0.03 * Z, (b - a - 0.2) * Z);
  }
  for (const d of [0.1, vh - 0.42]) {   // 양옆 노란 줄
    ctx.beginPath(); ctx.moveTo(sx(vx), sy(vy + d)); ctx.lineTo(sx(vx + vw), sy(vy + d + 0.18)); ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 0.15 * Z; ctx.stroke(); ctx.strokeStyle = '#ffc83d'; ctx.lineWidth = 0.09 * Z; ctx.stroke();
  }
  // 위층 턱이 아래층에 드리우는 그림자
  for (const [x, y, h] of step) {
    const q = ctx.createLinearGradient(sx(x), 0, sx(x + 0.95), 0);
    q.addColorStop(0, 'rgba(40,14,40,0.5)'); q.addColorStop(1, 'rgba(40,14,40,0)');
    ctx.fillStyle = q; ctx.fillRect(sx(x), sy(y), 0.95 * Z, h * Z);
  }
  // 노을빛: 왼쪽 위에서 비스듬히
  const s = ctx.createLinearGradient(X, Y, X + Wd * 0.8, Y + Hd);
  s.addColorStop(0, 'rgba(255,196,84,0.34)'); s.addColorStop(0.5, 'rgba(255,140,70,0.2)'); s.addColorStop(1, 'rgba(236,84,120,0.2)');
  ctx.fillStyle = s; ctx.fillRect(X, Y, Wd, Hd);
  ctx.restore();
}

// 장식 위: 담·턱 덩어리, 난간과 울타리
export function townWalls(ctx, G, A, r, sx, sy, Z, ox, oy, dpr) {
  // 지붕 둘레 네 방향의 그늘: 북·서쪽은 앞면이 안 보여서 이것이 높이를 알린다
  ctx.save(); ctx.lineJoin = 'round';
  for (const w of G.plan.walls) if (w.skin === 'ledge' && near(...w.box, r)) {
    ctx.beginPath();
    for (const l of w.body) { l.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y)))); ctx.closePath(); }
    ctx.strokeStyle = 'rgba(24,10,26,0.05)';
    for (let i = 1; i <= 16; i++) { ctx.lineWidth = i * 0.042 * Z; ctx.stroke(); }
  }
  ctx.restore();
  roomWalls(ctx, G.plan, G.skins, G.shade, r, sx, sy, Z, ox, oy, dpr);
  const img = A.sprite.railing && A.sprite.railing.img;
  for (const [x0, x1, y] of G.region.roof.rails) for (let x = x0; img && x < x1; x++) {   // 옥상 난간: 그림의 양 끝 기둥이 이웃과 겹친다
    if (!near(x, y - 1, x + 1, y, r)) continue;
    const w = 1.2155 * Z, h = w * img.height / img.width;
    ctx.fillStyle = 'rgba(60,24,20,0.22)'; ctx.fillRect(sx(x), sy(y) - 0.03 * Z, Z, 0.07 * Z);
    ctx.drawImage(sized(img, w * dpr), sx(x + 0.5) - w / 2, sy(y) - h, w, h);
  }
  for (const f of G.plan.rails) if (f.kind === 'picket') picket(ctx, f.pts, A, r, sx, sy, Z, dpr); else if (!f.front) rail(ctx, f, A, r, sx, sy, Z, dpr);
}
// 다리 앞쪽 난간: 물건·로봇과 함께 발 자리 순서로 그린다 → [발 y + 0.3, 그리기] (0.3은 로봇 줄 세우기와 같은 기준)
export function townRails(ctx, G, A, r, sx, sy, Z, dpr) {
  return G.plan.rails.filter(f => f.front && near(f.pts[0][0], f.pts[0][1] - 1, f.pts[f.pts.length - 1][0], f.pts[0][1], r)).map(f => [f.pts[0][1] + 0.3, () => rail(ctx, f, A, r, sx, sy, Z, dpr)]);
}
// 흰 울타리: 판자 그림을 비스듬히 눕혀 지그재그로 잇는다(말뚝은 곧게 선다)
function picket(ctx, pts, A, r, sx, sy, Z, dpr) {
  const img = A.sprite.fence && A.sprite.fence.img, h = 0.56;
  if (!img || !near(Math.min(...pts.map(p => p[0])), pts[0][1] - h, Math.max(...pts.map(p => p[0])), pts[pts.length - 1][1], r)) return;
  for (let i = 1; i < pts.length; i++) {
    const [[x0, y0], [x1, y1]] = pts[i - 1][0] < pts[i][0] ? [pts[i - 1], pts[i]] : [pts[i], pts[i - 1]], src = sized(img, Z * dpr);
    ctx.save();
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(30,40,14,0.28)'; ctx.lineWidth = 0.13 * Z;
    ctx.beginPath(); ctx.moveTo(sx(x0 + 0.05), sy(y0)); ctx.lineTo(sx(x1 + 0.05), sy(y1)); ctx.stroke();
    ctx.transform((x1 - x0) * Z / src.width, (y1 - y0) * Z / src.width, 0, h * Z / src.height, sx(x0), sy(y0 - h));
    ctx.drawImage(src, 0, 0);
    ctx.restore();
  }
}
const POST = { rope: ['bridgeRail', 0, 105, 230, 0.23] };   // [그림, 기둥의 x, 폭, 높이(px), 폭(칸)]
function rail(ctx, { kind, pts }, A, r, sx, sy, Z, dpr) {
  const [name, px, pw, ph, w] = POST[kind], img = A.sprite[name] && A.sprite[name].img, h = w * ph / pw;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  if (!near(Math.min(...xs), Math.min(...ys) - h, Math.max(...xs), Math.max(...ys), r)) return;
  ctx.save();
  ctx.lineCap = 'round';
  const cord = (up, sag, lw, c) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => { if (!i) ctx.moveTo(sx(x), sy(y - up)); else { const [u, v] = pts[i - 1]; ctx.quadraticCurveTo(sx((u + x) / 2), sy((v + y) / 2 - up + sag), sx(x), sy(y - up)); } });
    ctx.strokeStyle = c; ctx.lineWidth = lw * Z; ctx.stroke();
  };
  for (const [x, y] of pts) { ctx.fillStyle = 'rgba(30,18,20,0.28)'; ctx.beginPath(); ctx.ellipse(sx(x + 0.03), sy(y - 0.01), w * 0.62 * Z, w * 0.24 * Z, 0, 0, TAU); ctx.fill(); }
  const line = () => { cord(h * 0.66, 0.16, 0.085, '#7a4c1c'); cord(h * 0.66, 0.16, 0.055, '#efc983'); };
  const upright = pts.length > 1 && Math.abs(pts[1][0] - pts[0][0]) < 0.01;
  if (upright) line();
  for (const [x, y] of pts) if (img) ctx.drawImage(sized(img, img.width * w * Z * dpr / pw), ...crop(img, sized(img, img.width * w * Z * dpr / pw), px, 0, pw, ph), sx(x - w / 2), sy(y - h), w * Z, h * Z);
  if (!upright) line();
  ctx.restore();
}
const crop = (img, src, x, y, w, h) => { const k = src.width / img.width; return [x * k, y * k, w * k, h * k]; };

// 매 프레임: 물결이 천천히 흘러가고 윤슬이 반짝인다
export function townFlow(ctx, G, r, sx, sy, Z, now) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const [x, y, k] of G.plan.flow) {
    if (x < r.x0 - 1 || x > r.x1 + 2 || y < r.y0 - 1 || y > r.y1 + 2) continue;
    const q = (now * 0.16 + k) % 1, a = Math.sin(q * Math.PI), X = sx(x - 0.26 + q * 0.52), Y = sy(y + Math.sin(now * 1.3 + k * TAU) * 0.02), l = (0.13 + 0.11 * k) * Z;
    ctx.strokeStyle = `rgba(240,255,255,${(0.62 * a).toFixed(3)})`; ctx.lineWidth = Math.max(1.5, Z * 0.03);
    ctx.beginPath(); ctx.moveTo(X - l, Y); ctx.quadraticCurveTo(X - l / 2, Y - Z * 0.06, X, Y); ctx.quadraticCurveTo(X + l / 2, Y + Z * 0.05, X + l, Y); ctx.stroke();
  }
  ctx.restore();
}
