// 구덩이 모양(그리기와 떼어 놓은 계산 부분). worlddraw.js가 그리고 tests/worldart.test.js가 확인한다.
// 이어진 구덩이 칸(p) 무리마다 둘레를 이어 고리(loop)로 만들고, 반 칸마다 점을 찍어 살짝 울퉁불퉁하게 민 뒤
// 모서리를 둥글게 깎는다(Chaikin). 좌표는 칸 단위. 고리는 구덩이 안쪽이 진행 방향 오른쪽(화면 좌표, y 아래)이다.
// 홀로 있는 구덩이(위아래좌우에 구덩이가 없음)는 lone으로 따로 준다(구덩이 그림을 쓴다).

const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

export function pitShapes(map, isPit = t => t === 'p') {
  const H = map.length, W = map[0].length;
  const P = (x, y) => x >= 0 && y >= 0 && x < W && y < H && isPit(map[y][x]);
  const lone = [], seen = new Set(), groups = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!P(x, y) || seen.has(y * W + x)) continue;
    if (!P(x - 1, y) && !P(x + 1, y) && !P(x, y - 1) && !P(x, y + 1)) { lone.push([x, y]); seen.add(y * W + x); continue; }
    // 무리 모으기(상하좌우로 이어진 칸)
    const cells = [], st = [[x, y]];
    seen.add(y * W + x);
    while (st.length) {
      const [cx, cy] = st.pop();
      cells.push([cx, cy]);
      for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        if (P(nx, ny) && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); st.push([nx, ny]); }
      }
    }
    groups.push(shape(cells, P));
  }
  return { holes: groups, lone };
}

function shape(cells, P) {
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
      loops.push(smooth(corners(pts)));
    }
  }
  const M = 0.3;   // 울퉁불퉁·바깥 그늘 여유
  return { cells, loops, box: [bx0 - M, by0 - M, bx1 + M, by1 + M] };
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
function smooth(cs) {
  const n = cs.length, pts = [];
  for (let i = 0; i < n; i++) {
    const a = cs[i], b = cs[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len * 3));
    const nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;   // 바깥쪽(왼쪽) 방향
    for (let j = 0; j < k; j++) {
      const t = j / k, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      // 모서리 점은 그대로, 변 가운데 점은 -0.05 ~ +0.25칸 밀어낸다(구덩이가 칸보다 살짝 크고 테두리가 자연스럽게)
      const off = j === 0 ? 0.06 : -0.05 + 0.3 * hash(x * 3.1, y * 2.7);
      pts.push([x + nx * off, y + ny * off]);
    }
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
