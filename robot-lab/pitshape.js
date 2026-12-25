// 구덩이 모양(그리기와 떼어 놓은 계산 부분). worlddraw.js가 그리고 tests/worldart.test.js가 확인한다.
// 이어진 구덩이 칸(p) 무리마다 둘레를 이어 고리(loop)로 만들고, 반 칸마다 점을 찍어 살짝 울퉁불퉁하게 민 뒤
// 모서리를 둥글게 깎는다(Chaikin). 좌표는 칸 단위. 고리는 구덩이 안쪽이 진행 방향 오른쪽(화면 좌표, y 아래)이다.
// 홀로 있는 구덩이(위아래좌우에 구덩이가 없음)는 lone으로 따로 준다(구덩이 그림을 쓴다).
// 지도 끝에 닿은 구덩이는 밖으로 2칸 더 이어진 것으로 본다(지도 끝에 턱이 생기지 않게). cells에는 지도 안 칸만 넣는다.
// round: 둘레를 더 둥글게(앞뒤 round점, 1/3칸씩의 평균을 두 번). 계단 모양 칸이 물결처럼 이어진다
// bulge: 네 칸 넘게 곧은 변의 가운데를 이만큼(칸) 볼록하게(화성 크레이터가 네모가 아니라 둥글게)
// 파일 끝의 groundMap은 구덩이가 아니라 땅 무늬 구역의 매끈한 경계를 셈한다.

const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

export function pitShapes(map, isPit = t => t === 'p', round = 0, bulge = 0) {
  const H = map.length, W = map[0].length;
  const P = pitAt(map, isPit), id = (x, y) => (y + 2) * (W + 4) + x + 2;
  const lone = [], seen = new Set(), groups = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!P(x, y) || seen.has(id(x, y))) continue;
    if (!P(x - 1, y) && !P(x + 1, y) && !P(x, y - 1) && !P(x, y + 1)) { lone.push([x, y]); seen.add(id(x, y)); continue; }
    // 무리 모으기(상하좌우로 이어진 칸)
    const cells = [], st = [[x, y]];
    seen.add(id(x, y));
    while (st.length) {
      const [cx, cy] = st.pop();
      cells.push([cx, cy]);
      for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        if (P(nx, ny) && !seen.has(id(nx, ny))) { seen.add(id(nx, ny)); st.push([nx, ny]); }
      }
    }
    groups.push({ ...shape(cells, P, round, bulge), cells: cells.filter(([cx, cy]) => cx >= 0 && cy >= 0 && cx < W && cy < H) });
  }
  return { holes: groups, lone };
}

// 그 칸이 구덩이인가. 지도 밖 2칸까지는 가장 가까운 지도 끝 칸을 따른다
function pitAt(map, isPit) {
  const H = map.length, W = map[0].length, cl = (v, n) => Math.max(0, Math.min(n - 1, v));
  return (x, y) => x >= -2 && y >= -2 && x < W + 2 && y < H + 2 && isPit(map[cl(y, H)][cl(x, W)]);
}
function shape(cells, P, round, bulge) {
  // 둘레 변(구덩이 안쪽이 오른쪽): 시작점 → 변들
  const out = new Map(), K = (x, y) => x + ',' + y;
  const edge = (x0, y0, x1, y1) => { const k = K(x0, y0); if (!out.has(k)) out.set(k, []); out.get(k).push([x0, y0, x1, y1]); };
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  for (const [x, y] of cells) {
    if (!P(x, y - 1)) edge(x, y, x + 1, y);
    if (!P(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
    if (!P(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
    if (!P(x - 1, y)) edge(x, y + 1, x, y);
    bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x + 1); by1 = Math.max(by1, y + 1);
  }
  const loops = [];
  for (const list of out.values()) {
    while (list.length) {
      const pts = [];
      let e = list.pop();
      const sx = e[0], sy = e[1];
      for (let guard = 0; guard < 100000; guard++) {
        pts.push([e[0], e[1]]);
        if (e[2] === sx && e[3] === sy) break;
        const next = out.get(K(e[2], e[3]));
        if (!next || !next.length) break;
        // 대각선으로 맞닿은 꼭짓점이면 오른쪽으로 꺾는 변을 고른다(안쪽을 따라가게)
        let pick = 0;
        if (next.length > 1) {
          const dx = e[2] - e[0], dy = e[3] - e[1];
          pick = next.findIndex(n => (n[2] - n[0]) === -dy && (n[3] - n[1]) === dx);
          if (pick < 0) pick = 0;
        }
        e = next.splice(pick, 1)[0];
      }
      loops.push(smooth(corners(pts), round, bulge));
    }
  }
  const M = 0.3;   // 울퉁불퉁·바깥 그늘 여유
  return { loops, box: [bx0 - M, by0 - M, bx1 + M, by1 + M] };
}

// 같은 방향으로 이어진 점은 빼고 꺾이는 점만
function corners(pts) {
  const n = pts.length, c = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], d = pts[(i + 1) % n];
    if ((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]) !== 0) c.push(b);
  }
  return c;
}

// 1/3칸마다 점 → 바깥쪽(땅 쪽)으로 살짝 들쭉날쭉 → 모서리 둥글게(Chaikin 3번). 결과: [x0, y0, x1, y1, ...]
function smooth(cs, round, bulge) {
  const n = cs.length, turn = Math.sign(cs.reduce((v, a, i) => { const b = cs[(i + 1) % n]; return v + a[0] * b[1] - b[0] * a[1]; }, 0));   // 1 바깥 둘레, -1 가운데 섬 둘레
  let pts = [];
  for (let i = 0; i < n; i++) {
    const a = cs[i], b = cs[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len * 3));
    const nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;   // 바깥쪽(왼쪽) 방향
    for (let j = 0; j < k; j++) {
      const t = j / k, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      // 모서리 점은 그대로, 변 가운데 점은 -0.05 ~ +0.25칸 밀어낸다(구덩이가 칸보다 살짝 크고 테두리가 자연스럽게)
      // (round면 곧은 벽이 느릿하게 구불거리게. bulge면 가운데 섬은 조금 크게: 둥글게 깎인 섬 모서리의 걸을 수 있는 땅이 벽으로 보이지 않게)
      const off = round ? ((bulge && turn < 0 ? -0.12 : 0.14) + 0.16 * Math.sin(x * 1.9 + y * 1.35) + 0.1 * Math.sin(x * 0.8 - y * 2.6)) * (bulge ? 0.4 : 1) + (len >= 4 ? turn * bulge * Math.sin(Math.PI * t) : 0)
        : j === 0 ? 0.06 : -0.05 + 0.3 * hash(x * 3.1, y * 2.7);
      pts.push([x + nx * off, y + ny * off]);
    }
  }
  for (let it = 0; round && it < 2; it++) {
    const m = pts.length;
    pts = pts.map((_, i) => {
      let x = 0, y = 0;
      for (let k = -round; k <= round; k++) { const q = pts[(i + k + m) % m]; x += q[0]; y += q[1]; }
      return [x / (2 * round + 1), y / (2 * round + 1)];
    });
  }
  let p = pts;
  for (let it = 0; it < 3; it++) {
    const q = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p.flat();
}

// 점이 고리들 안에 있나(짝홀 규칙: 구덩이 고리 안, 가운데 섬 밖)
export function inLoops(loops, x, y) {
  let inside = false;
  for (const L of loops) {
    for (let i = 0, j = L.length - 2; i < L.length; j = i, i += 2) {
      const xi = L[i], yi = L[i + 1], xj = L[j], yj = L[j + 1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

// 바닥 자갈: 칸마다 0~2개. 벽(위쪽 wall칸) 아래이고 앞 턱(아래쪽 lip칸)에 안 가리는 자리만. [x, y, 반지름(칸)]
export function floorPebbles(hole, wall, lip) {
  const out = [];
  for (const [x, y] of hole.cells) {
    for (let k = 0; k < 2; k++) {
      if (hash(x + k * 7.3, y - k * 3.1) < 0.45) continue;
      const px = x + 0.15 + 0.7 * hash(x * 1.7 + k, y * 0.9), py = y + 0.15 + 0.7 * hash(x * 0.6, y * 1.9 + k);
      if (!inLoops(hole.loops, px, py) || !inLoops(hole.loops, px, py - wall - 0.1) || !inLoops(hole.loops, px, py + lip)) continue;
      out.push([px, py, 0.04 + 0.06 * hash(px * 5, py * 5)]);
    }
  }
  return out;
}

// 구덩이 바깥 모서리의 바위 부스러기: 둥글게 깎여 맨땅처럼 보이는 막힌 자리에 놓아 막힌 곳임을 보여 준다.
// 바위는 모서리 칸(막힌 칸) 안에만 있다. [x, 바닥 y, 폭(칸), 그림 번호, 뒤집기], 위에서 아래 순서
export function cornerRocks(hole) {
  const has = new Set(hole.cells.map(c => c.join())), out = [];
  for (const [x, y] of hole.cells) for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    if (has.has(`${x + dx},${y}`) || has.has(`${x},${y + dy}`)) continue;
    [[0.34, 0.47, 0.62], [0.64, 0.22, 0.26], [0.15, 0.62, 0.26]].forEach(([u, v, w], k) => {   // 모서리에서 안쪽으로 u, v칸
      const bottom = dy > 0 ? Math.min(0.97, 1.4 - v) : v;
      out.push([dx < 0 ? x + u : x + 1 - u, y + bottom, w * (0.92 + 0.16 * hash(x + k, y)), Math.floor(hash(x, y) * 97), hash(x + k, y * 2) > 0.5]);
    });
  }
  return out.sort((p, q) => p[1] - q[1]);
}

// 깊은 골짜기의 깊이와 빛: 둘레에서 멀수록 층층이 깊어지는 바위 비탈을 px칸당 점으로 셈한다(hole.box 범위).
// 결과 { w, h, px, dist, dark, light }: dist = 둘레까지 거리(칸, 밖은 0), dark 0~1 = 깊어서 + 그늘져서 어두운 정도, light 0~1 = 왼쪽 위 빛을 받는 비탈
export function pitRelief(hole, px = 28) {
  const [x0, y0, x1, y1] = hole.box, w = Math.round((x1 - x0) * px), h = Math.round((y1 - y0) * px), n = w * h;
  // 1) 안팎(가로줄마다 고리와 만나는 곳) → 둘레까지 거리(칸, 두 번 훑기)
  const D = new Float32Array(n);
  for (let j = 0; j < h; j++) {
    const y = y0 + (j + 0.5) / px, xs = [];
    for (const L of hole.loops) for (let i = 0, k = L.length - 2; i < L.length; k = i, i += 2) {
      if ((L[i + 1] > y) !== (L[k + 1] > y)) xs.push((L[k] - L[i]) * (y - L[i + 1]) / (L[k + 1] - L[i + 1]) + L[i]);
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let i = Math.max(0, Math.ceil((xs[k] - x0) * px - 0.5)); i < w && i < (xs[k + 1] - x0) * px - 0.5; i++) D[j * w + i] = 1e6;
    }
  }
  const A = 1 / px, B = Math.SQRT2 / px;
  const relax = (p, q, c) => { if (q >= 0 && q < n && D[q] + c < D[p]) D[p] = D[q] + c; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = j * w + i; if (i) relax(p, p - 1, A); relax(p, p - w, A); if (i) relax(p, p - w - 1, B); if (i < w - 1) relax(p, p - w + 1, B); }
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { const p = j * w + i; if (i < w - 1) relax(p, p + 1, A); relax(p, p + w, A); if (i < w - 1) relax(p, p + w + 1, B); if (i) relax(p, p + w - 1, B); }
  // 2) 거리 → 깊이: 단이 세 번(비탈 – 턱 – 비탈 – …), 단의 자리는 구불구불, 비탈은 울퉁불퉁한 바위
  const Z = new Float32Array(n), sm = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = j * w + i, d = D[p];
    if (!d) continue;
    const x = x0 + i / px, y = y0 + j / px, near = Math.min(1, d / 0.6);
    const big = noise(x * 0.9, y * 0.9) - 0.5, mid = noise(x * 2.6 + 9, y * 2.6) - 0.5, fine = noise(x * 7 + 5, y * 7 + 3) - 0.5;
    const e = d + near * (0.9 * big + 0.35 * mid);
    let z = 0.12 * d;
    for (const [at, wide, drop] of [[0, 0.42, 0.75], [1.05, 0.4, 0.5], [2.1, 0.45, 0.6]]) z += drop * sm((e - at) / wide);
    Z[p] = z + 0.07 * mid * near + 0.05 * fine * near;
  }
  // 3) 깊이와 기울기 → 어둠과 빛(빛은 왼쪽 위에서: 오른쪽·아래쪽 벽이 밝고 왼쪽·위쪽 벽은 그늘)
  const dark = new Float32Array(n), light = new Float32Array(n);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = j * w + i;
    if (!D[p]) continue;
    const gx = (Z[j * w + Math.min(w - 1, i + 1)] - Z[j * w + Math.max(0, i - 1)]) * px / 2, gy = (Z[Math.min(h - 1, j + 1) * w + i] - Z[Math.max(0, j - 1) * w + i]) * px / 2;
    const lit = -(gx * 0.6 + gy * 0.8), deep = Z[p] / 1.9;
    dark[p] = Math.min(0.96, 0.96 * Math.min(1, deep * 1.5 - 0.35 * deep * deep) + (lit < 0 ? Math.min(0.5, -lit * 0.36) : 0) * (1 - 0.5 * deep));
    light[p] = lit > 0 ? Math.min(0.6, lit * 0.42) : 0;
  }
  return { w, h, px, dist: D, dark, light };
}
// 골짜기 바위: 둘레(ring 0)와 안쪽 두 단(1, 2)의 가장자리를 따라 크기가 제각각인 바위. [x, y, 폭(칸), 단, 그림 번호, 뒤집기], 위에서 아래 순서
export function chasmRocks(hole, { w, h, px, dist }) {
  const out = [], [x0, y0] = hole.box;
  for (const L of hole.loops) for (const [ring, inset] of [[0, 0.02], [1, 1.08], [2, 2.1]]) {
    let left = 0.4;
    for (let i = 0; i < L.length; i += 2) {
      const n = L.length, ax = L[i], ay = L[i + 1], bx = L[(i + 2) % n], by = L[(i + 3) % n], len = Math.hypot(bx - ax, by - ay) || 1;
      if ((left -= len) > 0) continue;
      const a = hash(ax * 3.7, ay * 5.1 + ring), b = hash(ay * 2.3 + ring, ax * 4.9);
      left = ring ? 0.5 + 2.2 * a * a : 0.24 + 0.75 * a * a;
      const k = inset + 0.22 * (b - 0.5), x = ax - (by - ay) / len * k, y = ay + (bx - ax) / len * k, at = dist[Math.floor((y - y0) * px) * w + Math.floor((x - x0) * px)] || 0;
      if (ring && at < inset * 0.8) continue;   // 좁은 곳에서 건너편 벽에 붙는 바위는 뺀다
      out.push([x, y + 0.12, (0.28 + 0.32 * b * b) * (1 - ring * 0.1), ring, Math.floor(a * 97), b > 0.5]);
    }
  }
  return out.sort((p, q) => p[1] - q[1]);
}
// 부드러운 잡음 0~1
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}

// 상자 흐림(가로·세로, 반지름 r px). 끝은 가장자리 값을 늘려 쓴다
export function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length), n = 2 * r + 1;
  const line = (src, dst, len, at) => {
    let sum = 0;
    for (let i = -r; i <= r; i++) sum += src[at(Math.min(len - 1, Math.max(0, i)))];
    for (let i = 0; i < len; i++) {
      dst[at(i)] = sum / n;
      sum += src[at(Math.min(len - 1, i + r + 1))] - src[at(Math.max(0, i - r))];
    }
  };
  for (let y = 0; y < h; y++) line(a, t, w, i => y * w + i);
  for (let x = 0; x < w; x++) line(t, o, h, i => i * w + x);
  return o;
}

// 땅 무늬 지도: 칸이 아니라 칸당 px점마다 어느 땅 무늬인지 정한다(cfg는 worldart.js의 지역 설정).
//  - 구역(areas) 경계는 느릿한 잡음만큼 밀어(wander칸 안쪽) 매끈하게 구불거린다. 세 칸보다 작은 외딴 얼룩은 둘레 무늬로 메운다
//  - 안쪽 바닥(floors, 기지 철판)과 모래 칸은 모서리를 둥글린다. 모래는 칸 자리를 지킨다(바퀴가 느려지는 곳이 보이게)
// 결과 { w, h, names, at }: at[j * w + i] = names 번호
export function groundMap(region, cfg, px) {
  const { map, areas = [], floors = [] } = region, H = map.length, W = map[0].length, w = W * px, h = H * px, n = w * h;
  const names = Object.keys(cfg.ground), idx = k => names.indexOf(cfg.ground[k] ? k : cfg.base), wander = cfg.wander || 0, [ripple, seed] = cfg.ripple || [0.6, 0];
  // 0~1 자국을 r만큼 두 번 흐린다: 모서리가 둥글어진다
  const soft = (inside, r) => {
    const a = new Float32Array(n);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a[j * w + i] = inside((i + 0.5) / px, (j + 0.5) / px, j * w + i) ? 1 : 0;
    return boxBlur(boxBlur(a, w, h, r), w, h, r);
  };
  const wave = (x, y, f, k) => 2 * k * (noise(x * f, y * f) - 0.5), F = 0.28 / (wander || 1);
  const push = (x, y) => wave(x, y, F, wander) + (wander ? wave(x + 13 + seed, y + 3, 0.35, ripple) + wave(x + 5, y + 31, 0.8, 0.2) : 0);   // 크게 + 중간 + 잔물결
  // 1) 점마다 가장 가까운 구역(살짝 민 자리에서). 구역 사이 벽 줄도 가까운 쪽을 따른다
  const own = new Uint8Array(n), far = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + 0.5) / px, y = (j + 0.5) / px;
    const u = Math.max(0, Math.min(W, x + push(x + 7, y + 50))), v = Math.max(0, Math.min(H, y + push(x + 50, y + 7)));
    let d = Infinity;
    areas.forEach((r, k) => { const q = far(r, u, v); if (q < d) { d = q; own[j * w + i] = k; } });
  }
  const best = new Float32Array(n), at = new Uint8Array(n).fill(idx(cfg.base)), theme = new Array(n).fill(cfg.base);
  areas.forEach((r, k) => {
    const a = soft((x, y, p) => own[p] === k, Math.round(px * 0.75));
    for (let p = 0; p < n; p++) if (a[p] > best[p]) { best[p] = a[p]; theme[p] = r.theme; }
  });
  // 2) 안쪽 바닥. 지도 끝에 닿은 변은 밖으로 이어진 것으로 본다
  for (const r of floors) {
    const x0 = r.x > 0 ? r.x : -9, y0 = r.y > 0 ? r.y : -9, x1 = r.x + r.w < W ? r.x + r.w : W + 9, y1 = r.y + r.h < H ? r.y + r.h : H + 9;
    const a = soft((x, y) => { const u = x + wave(x + 20, y, 0.45, 0.65), v = y + wave(x, y + 20, 0.45, 0.65); return u >= x0 && u < x1 && v >= y0 && v < y1; }, Math.round(px * 0.75));
    for (let p = 0; p < n; p++) if (a[p] > 0.5) theme[p] = r.theme;
  }
  // 3) 모래 칸, 단단한 땅
  const sway = (x, y) => Math.max(-0.46, Math.min(0.46, wave(x, y, 0.6, 0.55)));
  const isSand = (x, y) => map[Math.max(0, Math.min(H - 1, Math.floor(y)))][Math.max(0, Math.min(W - 1, Math.floor(x)))] === 's';   // 가장자리만 반 칸 안에서 물결친다
  const sand = cfg.sand && cfg.ground[cfg.sand] ? soft((x, y) => isSand(x + sway(x + 41, y + 60), y + sway(x + 60, y + 41)), Math.round(px / 4)) : null;
  for (let p = 0; p < n; p++) {
    const th = theme[p], bare = cfg.ownSand && cfg.ownSand.includes(th);
    const s = sand && !bare && sand[p] > 0.42 + 0.34 * (noise((p % w) / px * 1.3, Math.floor(p / w) / px * 1.3) - 0.5);
    at[p] = idx(s ? cfg.sand : (cfg.firm && cfg.firm[th]) || th);
  }
  // 4) 외딴 얼룩 메우기(모래 칸은 그대로 둔다)
  const seen = new Uint8Array(n), skip = idx(cfg.sand);
  for (let p = 0; p < n; p++) {
    if (seen[p]) continue;
    const k = at[p], list = [p];
    let side = -1;   // 둘레 무늬
    seen[p] = 1;
    for (let i = 0; i < list.length; i++) {
      const q = list[i], x = q % w;
      for (const r of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w < n ? q + w : -1]) {
        if (r < 0) continue;
        if (at[r] !== k) side = at[r]; else if (!seen[r]) { seen[r] = 1; list.push(r); }
      }
    }
    if (list.length < 3 * px * px && side >= 0 && !(cfg.ground[cfg.sand] && k === skip)) for (const q of list) at[q] = side;
  }
  return { w, h, names, at };
}
