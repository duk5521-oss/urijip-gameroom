// 땅·이동 규칙과 도달 검사: DOM 없는 순수 모듈.
import { abilities, launchBlock } from './assembly.js';
import { MOVE_IDS } from './parts.js';

// 격자 글자: . 평지(물속=바닷바닥) s 모래 r 돌밭(물속=높은 바위) w 물(땅 위만)
// g 좁은 틈·턱(물속=낮은 바위) p 구덩이·강·높은 단(물속=해구) # 벽(언제나 막힘)
// i 얼음 I 두꺼운 얼음 b 바위벽 v 덩굴 x 기름때·불 ~ 미끄러운 얼음 바닥(땅 위만, 격자 이동에서 미끄러진다)
export const TILE = ['.', 's', 'r', 'w', 'g', 'p', '#', 'i', 'I', 'b', 'v', 'x', '~'];

// 칸별 속도. 표에 없는 칸은 0(못 감). ~는 .과 같다.
export const SPEED = {
  land: {
    wheel: { '.': 1.6, '~': 1.6, s: 0.5, r: 0.5 },
    screw: { '.': 0.25, '~': 0.25, s: 0.25, w: 1.6 },
    propeller: { '.': 1, '~': 1, s: 1, r: 1 },
    tread: { '.': 0.8, '~': 0.8, s: 1, r: 1 },
    legs: { '.': 1, '~': 1, s: 1, r: 1 },
    rocket: { '.': 1, '~': 1, s: 1, r: 1 },
  },
  water: {
    screw: { '.': 1.6, r: 1.6, g: 1.6, p: 1.6 },
    tread: { '.': 0.5 },
    legs: { '.': 0.5 },
    rocket: { '.': 0.5 },
  },
};

export function speedOn(moveId, tile, medium) {
  const row = SPEED[medium] && SPEED[medium][moveId];
  return (row && row[tile]) || 0;
}

// 공중(날기·점프·로켓)일 때 넘을 수 있는 칸
export const AIR = {
  land: { legs: ['g'], propeller: ['g', 'p', 'w'], rocket: ['g', 'p', 'w'] },
  water: { legs: ['g'], rocket: ['g', 'r', 'p'] },
};

// 한 번에 넘을 수 있는 공중 칸 수 (play.js와 맞춤). 프로펠러는 떠 있을 수 있어 한도 없음.
const JUMP_LIMIT = { legs: 1, rocket: 2, propeller: Infinity };

// 물속에서 바퀴·프로펠러는 웃긴 실패
export function isFunnyFail(moveId, medium) {
  return medium === 'water' && (moveId === 'wheel' || moveId === 'propeller');
}

// 그 지역 평지에서 제 속도가 나는 이동 파츠(웃긴 장면 뒤에 알려 줄 것). 겨우 엉금엉금 가는 것은 뺀다
export const goodMoves = region => MOVE_IDS.filter(id => speedOn(id, '.', region.medium) > 0.5);

// 장애물 → 열 수 있는 도구 조합 목록(대안). ['laser','laser']는 레이저 2개.
export const OPENERS = {
  i: [['laser']],
  I: [['laser', 'laser']],
  b: [['drill'], ['rocketgun']],
  v: [['laser'], ['water']],
  x: [['water']],
};

export function canOpen(tile, tools) {
  const alts = OPENERS[tile];
  if (!alts) return false;
  return alts.some((combo) => {
    const need = {};
    for (const t of combo) need[t] = (need[t] || 0) + 1;
    return Object.keys(need).every((t) => (tools[t] || 0) >= need[t]);
  });
}

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// 시작 칸에서 넓게 퍼져 나간다. "x,y" → {d: 걸음 수, prev: 바로 앞 칸 "x,y" 또는 null}
// 한 칸 걷기, 점프 한 번, 링크 한 번이 모두 1걸음이다.
function search(region, robot) {
  const { move, tools } = abilities(robot);
  const seen = new Map();
  if (!move || isFunnyFail(move, region.medium)) return seen;
  const { map, medium } = region;
  const tileAt = (x, y) => (y >= 0 && y < map.length && x >= 0 && x < map[y].length ? map[y][x] : '#');
  // 그 칸에 설 수 있나: 걸을 수 있거나, 열 수 있는 장애물(열린 뒤엔 평지)
  const standable = (t) =>
    speedOn(move, t, medium) > 0 || (canOpen(t, tools) && speedOn(move, '.', medium) > 0);
  const air = (AIR[medium] && AIR[medium][move]) || [];
  const limit = JUMP_LIMIT[move] || 0;
  const links = region.links || [];

  const [sx, sy] = region.start;
  const queue = [[sx, sy]];
  seen.set(`${sx},${sy}`, { d: 0, prev: null });
  for (let qi = 0; qi < queue.length; qi++) {
    const [x, y] = queue[qi];
    const here = `${x},${y}`;
    const d = seen.get(here).d + 1;
    const push = (nx, ny) => {
      const k = `${nx},${ny}`;
      if (!seen.has(k)) { seen.set(k, { d, prev: here }); queue.push([nx, ny]); }
    };
    for (const [dx, dy] of DIRS) {
      const t = tileAt(x + dx, y + dy);
      if (standable(t)) { push(x + dx, y + dy); continue; }
      // 점프: 공중 칸을 1..limit개 넘어 다음 칸에 착지
      let k = 0;
      while (air.includes(tileAt(x + dx * (k + 1), y + dy * (k + 1)))) k++;
      if (k >= 1 && k <= limit) {
        const lx = x + dx * (k + 1), ly = y + dy * (k + 1);
        if (standable(tileAt(lx, ly))) push(lx, ly);
      }
    }
    for (const l of links) if (l.from[0] === x && l.from[1] === y) push(l.to[0], l.to[1]);
  }
  return seen;
}

// 시작 칸에서 갈 수 있는 칸을 "x,y"로 모은다.
export function reachable(region, robot) {
  return new Set(search(region, robot).keys());
}

// 갈 수 있는 칸마다 가장 짧은 걸음 수: Map "x,y" → 걸음 수
export function distances(region, robot) {
  const out = new Map();
  for (const [k, v] of search(region, robot)) out.set(k, v.d);
  return out;
}

// 시작 칸에서 (x,y)까지 가장 짧은 길: ["x,y", …] (시작과 끝 포함), 못 가면 null
export function pathTo(region, robot, x, y) {
  const seen = search(region, robot);
  let k = `${x},${y}`;
  if (!seen.has(k)) return null;
  const path = [];
  while (k) { path.push(k); k = seen.get(k).prev; }
  return path.reverse();
}

// 출동 전 점검
export function launchCheck(robot, region) {
  if (launchBlock(robot)) return { ok: false, reason: 'noMove' };
  if (isFunnyFail(robot.move, region.medium)) return { ok: true, funny: true };
  const needs = region.goal && region.goal.needsAny;
  if (needs && needs.length) {
    const { tools } = abilities(robot);
    if (!needs.some((t) => tools[t])) return { ok: 'warn', missing: [...needs] };
  }
  return { ok: true };
}

// 가진 파츠로 상자를 하나씩 열며, 더 열 게 없을 때까지 연 상자 id를 순서대로. 손님 보상(rewards)은 언제나 얻을 수 있다
export function unlockOrder(regions, start) {
  const boxes = [];
  for (const r of Object.values(regions)) boxes.push(...(r.boxes || []), ...(r.rewards || []));
  const owned = new Set(start);
  const opened = new Set();
  const order = [];
  let progress = true;
  while (progress) {
    progress = false;
    for (const b of boxes) {
      if (opened.has(b.id)) continue;
      const needs = b.needs || [];
      if (needs.length === 0 || needs.some((alt) => alt.every((p) => owned.has(p)))) {
        opened.add(b.id);
        order.push(b.id);
        owned.add(b.part);
        progress = true;
      }
    }
  }
  return order;
}
