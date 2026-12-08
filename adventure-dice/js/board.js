// 100칸 함정 모험 판. 함정(뱀)은 아래로, 탈것(사다리)은 위로. 배치는 tools/sim.mjs로 맞춘다.
export const LAST = 50;

const TRAPS = ['lava', 'bridge', 'quicksand', 'pit'];
export const isTrap = kind => TRAPS.includes(kind);

// 50칸, 특수칸 36개. 함정 7, 탈것 6, 아이템 11(로켓, 방패, 번개 신발, 황금 주사위), 이벤트 12(지진, 무지개, 회오리, 자석, 순간이동 문, 얼음)
export const LINKS = {
  // 함정
  11: { to: 3, kind: 'quicksand' },
  19: { to: 8, kind: 'pit' },
  24: { to: 16, kind: 'bridge' },
  33: { to: 21, kind: 'lava' },
  37: { to: 27, kind: 'lava' },
  47: { to: 36, kind: 'bridge' },
  29: { to: 22, kind: 'quicksand' },
  // 탈것
  4: { to: 12, kind: 'vine' },
  9: { to: 16, kind: 'trampoline' },
  17: { to: 22, kind: 'vine' },
  26: { to: 35, kind: 'cannon' },
  31: { to: 39, kind: 'balloon' },
  40: { to: 46, kind: 'balloon' },
};

export const ITEMS = {
  6: 'rocket', 23: 'rocket', 43: 'rocket',
  5: 'shield', 13: 'shield', 30: 'shield', 45: 'shield',
  7: 'boots', 18: 'boots',
  10: 'golddice', 32: 'golddice',
};
export const EVENTS = {
  48: 'quake',
  2: 'rainbow', 15: 'rainbow', 34: 'rainbow',
  20: 'twister', 41: 'twister',
  14: 'magnet', 44: 'magnet',
  28: 'portal', 42: 'portal',
  25: 'freeze', 38: 'freeze',
};

export const ZONES = [
  { name: 'jungle', from: 1, to: 12 },
  { name: 'cave', from: 13, to: 25 },
  { name: 'volcano', from: 26, to: 38 },
  { name: 'sky', from: 39, to: 50 },
];
export const BOARD = { LINKS, ITEMS, EVENTS };
