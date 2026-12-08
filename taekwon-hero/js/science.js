// 다섯 관문의 과학 규칙. 화면과 상관없는 순수 함수만 둔다.
export const HERO_FORCE = 10;

// 지렛대: 막대 0(바위)-1(누르는 곳), 받침대 위치 x
export const ROCK = 20;
export const LEVER_SLOTS = [0.2, 0.35, 0.5, 0.65, 0.8];
export function leverEffort(fulcrumX, loadWeight) {
  return loadWeight * fulcrumX / (1 - fulcrumX);
}

// 자석
export const MAGNET_ITEMS = [
  { id: 'iron-key', label: '쇠 열쇠', sticks: true },
  { id: 'iron-nail', label: '쇠못', sticks: true },
  { id: 'tin-can', label: '통조림 캔', sticks: true },
  { id: 'wood-key', label: '나무 열쇠', sticks: false },
  { id: 'rubber-ball', label: '고무공', sticks: false },
  { id: 'coin', label: '동전', sticks: false, trick: true },
  { id: 'alu-can', label: '음료수 캔', sticks: false, trick: true },
];
export function isTrick(id) {
  return MAGNET_ITEMS.some(i => i.id === id && i.trick === true);
}

// 도르래
export const DOOR = 16;
export function pulleyForce(load, movable) {
  return load / (movable ? 2 : 1);
}
export function pulleyPull(height, movable) {
  return height * (movable ? 2 : 1);
}

// 빛 반사. 격자 문자: '.' 빈칸, '/' '\\' 거울, 'G' 보석, '#' 벽, 그 밖은 빈칸 취급
const STEP = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] };
const SLASH = { E: 'N', N: 'E', W: 'S', S: 'W' };
const BACK = { E: 'S', S: 'E', W: 'N', N: 'W' };
export function reflect(dir, mirror) {
  return (mirror === '/' ? SLASH : BACK)[dir];
}
export function parseGrid(lines) {
  return lines.map(l => Array.from(l));
}
export function traceBeam(grid, start, dir) {
  let [r, c] = start;
  const cells = [];
  for (let n = 0; n < 200; n++) {
    r += STEP[dir][0]; c += STEP[dir][1];
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[r].length) return { cells, hit: 'edge' };
    const ch = grid[r][c];
    if (ch === '#') return { cells, hit: 'wall' };
    cells.push([r, c]);
    if (ch === 'G') return { cells, hit: 'gem' };
    if (ch === '/' || ch === '\\') dir = reflect(dir, ch);
  }
  return { cells, hit: 'edge' };
}

// 뜨고 가라앉기
export const FLOAT_ITEMS = [
  { id: 'big-log', label: '큰 통나무', floats: true, voice: 's5-big' },
  { id: 'bottle', label: '빈 페트병', floats: true, voice: 's5-float' },
  { id: 'apple', label: '사과', floats: true, voice: 's5-float' },
  { id: 'iron-bowl', label: '쇠그릇', floats: true, voice: 's5-bowl' },
  { id: 'pebble', label: '작은 돌', floats: false, voice: 's5-pebble' },
  { id: 'brick', label: '벽돌', floats: false, voice: 's5-sink' },
  { id: 'iron-ball', label: '쇠공', floats: false, voice: 's5-sink' },
];
export const RAFT_NEED = 4;
