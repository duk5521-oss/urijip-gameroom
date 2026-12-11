// 50칸 함정 모험 판. 함정(뱀)은 아래로, 탈것(사다리)은 위로.
// 배치는 tools/sim.js(실제 규칙으로 여러 판 돌려 보기)로 점검했다: 같은 칸 도착 없음, 올라가자마자 미끄러지는 헛수고 드묾,
// 같은 그림이 두 칸 안에 붙지 않음, 지역 컨셉(정글·수정 동굴·불꽃 화산·구름 성)에 맞는 그림.
export const LAST = 50;

const TRAPS = ['lava', 'bridge', 'quicksand', 'pit'];
export const isTrap = kind => TRAPS.includes(kind);

// 함정 7, 탈것 6, 아이템 9(로켓, 방패, 번개 신발, 황금 주사위), 이벤트 12(지진, 무지개, 회오리, 자석, 순간이동 문, 얼음)
export const LINKS = {
  // 함정
  12: { to: 5, kind: 'quicksand' },
  14: { to: 8, kind: 'pit' },
  23: { to: 17, kind: 'bridge' },
  27: { to: 15, kind: 'lava' },
  32: { to: 26, kind: 'lava' },
  35: { to: 25, kind: 'lava' },
  43: { to: 37, kind: 'bridge' },
  // 탈것
  4: { to: 16, kind: 'vine' },
  7: { to: 13, kind: 'trampoline' },
  24: { to: 36, kind: 'elevator' },
  34: { to: 46, kind: 'cannon' },
  38: { to: 44, kind: 'cannon' },
  40: { to: 45, kind: 'balloon' },
};

export const ITEMS = {
  1: 'rocket', 10: 'rocket', 31: 'rocket',
  2: 'boots',
  3: 'golddice', 9: 'golddice',
  6: 'shield', 18: 'shield', 41: 'shield',
};
export const EVENTS = {
  11: 'rainbow', 42: 'rainbow', 48: 'rainbow',
  19: 'freeze', 22: 'freeze',
  20: 'portal', 29: 'portal',
  21: 'magnet', 33: 'magnet',
  28: 'quake',
  30: 'twister', 47: 'twister',
};

export const ZONES = [
  { name: 'jungle', from: 1, to: 12 },
  { name: 'cave', from: 13, to: 25 },
  { name: 'volcano', from: 26, to: 38 },
  { name: 'sky', from: 39, to: 50 },
];
export const BOARD = { LINKS, ITEMS, EVENTS };
// 판에 그리는 그림 이름(불러올 목록)
export const ICONS = ['start', 'trophy', ...new Set([...Object.values(LINKS).map(l => l.kind), ...Object.values(ITEMS), ...Object.values(EVENTS)])];
