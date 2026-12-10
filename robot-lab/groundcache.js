// 땅 조각 기억 관리(그리기와 떼어 놓아 테스트한다). worlddraw.js가 쓰고 tests/worldart.test.js가 확인한다.
// 지도를 CH×CH 칸 조각(i, j)으로 나눠 그려 둔 캔버스를 들고 있다가
//  - 화면에 보이는 조각은 꼭 있어야 한다(없으면 그 프레임에 만든다 = 끊김).
//  - 화면 둘레 한 줄은 가는 쪽부터 프레임마다 prefetch개까지 미리 만든다. 이미 있는 둘레 조각은 "방금 씀"으로 고친다.
//  - 바이트 예산(budget)을 넘으면 화면에서 먼 것부터, 같은 거리면 가는 반대쪽부터 버린다. 보이는 조각은 버리지 않는다.
// 버린 조각은 drop(c)로 넘긴다(캔버스 메모리를 바로 돌려주게 크기를 0으로).
// 매 프레임 새 배열·객체를 만들지 않는다(둘레를 두 번 훑어 가장 앞쪽 빈자리를 고른다).

export function newChunkCache(budget) {
  return { map: new Map(), bytes: 0, frame: 0, budget, est: 0, px: null, py: null, dx: 0, dy: 0, sync: 0, built: 0 };
}

const keyOf = (i, j) => i * 4096 + j;

// view: { i0, i1, j0, j1, cx, cy } — 보이는 조각 범위와 화면 가운데(조각 단위, 소수)
// nW, nH: 조각 개수. make(i, j) → 조각(bytes 필드 필요). drop(조각). 보이는 조각은 each(조각)로 넘긴다
export function chunkFrame(cache, view, nW, nH, make, drop, each, prefetch = 2) {
  const { i0, i1, j0, j1, cx, cy } = view;
  cache.frame++;
  cache.sync = 0;
  // 가는 방향(부드럽게 기억)
  if (cache.px != null) { cache.dx = cache.dx * 0.85 + (cx - cache.px); cache.dy = cache.dy * 0.85 + (cy - cache.py); }
  cache.px = cx; cache.py = cy;
  const dl = Math.hypot(cache.dx, cache.dy), ux = dl > 1e-6 ? cache.dx / dl : 0, uy = dl > 1e-6 ? cache.dy / dl : 0;
  // 버릴 순서 점수: 화면에서 떨어진 조각 수 − 가는 쪽이면 0.5
  const score = (i, j) => {
    const d = Math.max(i0 - i, i - i1, j0 - j, j - j1, 0);
    const ex = i + 0.5 - cx, ey = j + 0.5 - cy, el = Math.hypot(ex, ey) || 1;
    return d - 0.5 * (ex * ux + ey * uy) / el;
  };
  const add = (i, j) => {
    const c = make(i, j);
    c.i = i; c.j = j;
    cache.map.set(keyOf(i, j), c);
    cache.bytes += c.bytes; cache.est = c.bytes; cache.built++;
    return c;
  };
  // 1) 보이는 조각
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    let c = cache.map.get(keyOf(i, j));
    if (!c) { c = add(i, j); cache.sync++; }
    c.used = cache.frame;
    each(c);
  }
  // 2) 둘레: 있는 것은 고쳐 두고, 없는 것 중 가장 앞쪽부터 미리 만든다
  const inRing = (i, j) => i >= 0 && j >= 0 && i < nW && j < nH && (i < i0 || i > i1 || j < j0 || j > j1);
  for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) {
    if (!inRing(i, j)) continue;
    const c = cache.map.get(keyOf(i, j));
    if (c) c.used = cache.frame;
  }
  for (let n = 0; n < prefetch; n++) {
    let bi = 0, bj = 0, bs = Infinity;
    for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) {
      if (!inRing(i, j) || cache.map.has(keyOf(i, j))) continue;
      const s = score(i, j);
      if (s < bs) { bs = s; bi = i; bj = j; }
    }
    if (bs === Infinity) break;
    // 예산이 모자라면 이것보다 덜 필요한(점수가 큰) 조각이 있을 때만 만든다(만들고 곧바로 버리는 헛수고 방지)
    if (cache.bytes + cache.est > cache.budget && !(worst(cache, score, i0, i1, j0, j1).s > bs + 0.25)) break;
    add(bi, bj);
  }
  // 3) 예산을 넘으면 덜 필요한 것부터 버린다
  while (cache.bytes > cache.budget) {
    const w = worst(cache, score, i0, i1, j0, j1);
    if (!w.c) break;   // 남은 것은 모두 보이는 조각
    cache.map.delete(w.k);
    cache.bytes -= w.c.bytes;
    drop(w.c);
  }
}

// 보이지 않는 조각 중 가장 덜 필요한 것(점수가 가장 큰 것, 같으면 오래 안 쓴 것)
const W = { c: null, k: 0, s: -Infinity };
function worst(cache, score, i0, i1, j0, j1) {
  W.c = null; W.s = -Infinity;
  for (const [k, c] of cache.map) {
    if (c.i >= i0 && c.i <= i1 && c.j >= j0 && c.j <= j1) continue;
    const s = score(c.i, c.j) - c.used * 1e-9;
    if (s > W.s) { W.s = s; W.c = c; W.k = k; }
  }
  return W;
}

// 전부 버린다(월드를 떠날 때)
export function clearChunks(cache, drop) {
  if (!cache) return;
  for (const c of cache.map.values()) drop(c);
  cache.map.clear();
  cache.bytes = 0;
}
