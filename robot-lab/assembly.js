// 조립 규칙: DOM 없는 순수 모듈. 모든 함수는 새 객체를 돌려주고 원본을 바꾸지 않는다.
import { PARTS } from './parts.js';

const SLOTS = ['body', 'move', 'left', 'right'];

export function emptyRobot() {
  return { body: 'core', move: null, left: null, right: null };
}

// 자리 이름 → 파츠 종류 (왼팔·오른팔은 둘 다 'arm')
export function slotKind(slot) {
  return slot === 'left' || slot === 'right' ? 'arm' : slot;
}

// 파츠를 자리에 단다. 종류가 안 맞거나 모르는 파츠면 ok:false, 로봇은 그대로(복사본).
export function attach(robot, slot, partId) {
  const part = PARTS[partId];
  if (!SLOTS.includes(slot) || !part || part.slot !== slotKind(slot)) {
    return { ok: false, robot: { ...robot }, ejected: null };
  }
  const old = robot[slot];
  const ejected = old && old !== partId ? old : null; // 같은 파츠면 튕겨 나가지 않음
  return { ok: true, robot: { ...robot, [slot]: partId }, ejected };
}

// 파츠를 뗀다. 몸통은 못 뗀다. 빈 자리는 ok:true, removed:null.
export function detach(robot, slot) {
  if (slot === 'body' || !SLOTS.includes(slot)) return { ok: false, robot: { ...robot }, removed: null };
  return { ok: true, robot: { ...robot, [slot]: null }, removed: robot[slot] };
}

// 진열대에서 톡 눌렀을 때 들어갈 자리: 팔은 빈 right → 빈 left → right(교체)
export function autoSlot(robot, partId) {
  const kind = PARTS[partId] && PARTS[partId].slot;
  if (kind === 'body') return 'body';
  if (kind === 'move') return 'move';
  if (!robot.right) return 'right';
  if (!robot.left) return 'left';
  return 'right';
}

// 로봇이 할 수 있는 것: 몸통, 이동, 달린 팔 도구와 개수(양팔 같은 도구면 2)
export function abilities(robot) {
  const tools = {};
  for (const s of ['left', 'right']) {
    if (robot[s]) tools[robot[s]] = (tools[robot[s]] || 0) + 1;
  }
  return { body: robot.body, move: robot.move, tools };
}

// 출동 막힘 이유 (이동 파츠가 없으면 'noMove')
export function launchBlock(robot) {
  return robot.move ? null : 'noMove';
}
