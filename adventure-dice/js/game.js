// 게임 준비, 색 배정, 저장/불러오기, 순위.
export const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
export const COLOR_KO = ['빨간', '파란', '초록', '노란', '보라', '주황'];
export const COLOR_HEX = { red: '#ff4b4b', blue: '#3d8bff', green: '#2fd37a', yellow: '#ffd23f', purple: '#b06bff', orange: '#ff9330' };
export const CHARS = [
  { id: 'dino', name: '공룡' },
  { id: 'bunny', name: '토끼' },
  { id: 'robo-a', name: '번개 로봇' },
  { id: 'robo-b', name: '강철 로봇' },
  { id: 'princess-a', name: '불꽃 공주' },
  { id: 'princess-b', name: '크리스탈 공주' },
];
export const SAVE_KEY = 'adventure-dice-save';

export function newGame(charIds) {
  const players = charIds.map((char, i) => ({ char, color: COLORS[i], tint: charIds.indexOf(char) < i, pos: 0, shield: false }));
  return { players, turn: 0, winner: null };
}

export const turnLabel = p => `${COLOR_KO[COLORS.indexOf(p.color)]} ${CHARS.find(c => c.id === p.char)?.name ?? ''}`;

export function save(storage, state) { try { storage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {} }
export function clear(storage) { try { storage.removeItem(SAVE_KEY); } catch {} }
export function load(storage) {
  try {
    const s = JSON.parse(storage.getItem(SAVE_KEY));
    const ok = s && Array.isArray(s.players) && s.players.length >= 2 && s.players.length <= 6 && Number.isInteger(s.turn)
      && s.players.every(p => CHARS.some(c => c.id === p.char) && COLORS.includes(p.color) && Number.isInteger(p.pos));
    return ok ? s : null;
  } catch { return null; }
}

export function ranking(state) {
  return state.players.map((p, i) => i).sort((a, b) =>
    (b === state.winner) - (a === state.winner) || state.players[b].pos - state.players[a].pos || a - b);
}
