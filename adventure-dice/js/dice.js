// 주사위 잠금: 굴리는 중이거나 연출 중엔 다시 못 굴린다.
export function createDiceLock() {
  let locked = false;
  return {
    tryRoll() { if (locked) return false; locked = true; return true; },
    hold() { locked = true; },
    release() { locked = false; },
    locked: () => locked,
  };
}
// 황금 주사위는 4, 5, 6만 나온다
export const rollFace = (rng = Math.random, gold = false) =>
  gold ? 4 + Math.min(2, Math.floor(rng() * 3)) : 1 + Math.min(5, Math.floor(rng() * 6));

// 3D 주사위: 면 위치마다 적힌 눈. 황금 주사위는 4-6만 적혀 있다
const SIDES = ['front', 'bottom', 'right', 'left', 'top', 'back'];
export const cubeFaces = gold => Object.fromEntries(SIDES.map((s, i) => [s, (gold ? [4, 5, 6, 6, 5, 4] : [1, 2, 3, 4, 5, 6])[i]]));
// 그 면이 앞을 보게 하는 회전(도)
const TURN = { front: [0, 0], back: [0, 180], right: [0, -90], left: [0, 90], top: [-90, 0], bottom: [90, 0] };
export function faceFor(v, gold = false) {
  const faces = cubeFaces(gold), side = SIDES.find(s => faces[s] === v);
  const [x, y] = TURN[side];
  return { side, x, y };
}
export const SIDE_TRANSFORM = {
  front: 'translateZ(var(--h))', back: 'rotateY(180deg) translateZ(var(--h))',
  right: 'rotateY(90deg) translateZ(var(--h))', left: 'rotateY(-90deg) translateZ(var(--h))',
  top: 'rotateX(90deg) translateZ(var(--h))', bottom: 'rotateX(-90deg) translateZ(var(--h))',
};
