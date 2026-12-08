// 연출 길이(초). 시뮬레이션과 화면이 같은 값을 쓴다.
export const T = { dice: 2.5, hop: 0.5, special: 3.6, announce: 1.9 };
const SPECIAL = new Set(['trap', 'ride', 'item', 'event', 'block', 'skip']);
export function stepSeconds(s) {
  if (s.t === 'move') return s.path.length * T.hop;
  if (SPECIAL.has(s.t)) return T.special;
  if (s.t === 'next') return T.announce;
  return 0;
}
export const turnSeconds = steps => T.dice + steps.reduce((a, s) => a + stepSeconds(s), 0);
