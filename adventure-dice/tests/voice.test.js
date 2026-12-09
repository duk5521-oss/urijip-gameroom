import { test, ok, eq } from './harness.js';
import { COLORS, CHARS } from '../js/game.js';
import { LINKS, ITEMS, EVENTS } from '../js/board.js';

const kinds = o => [...new Set(Object.values(o).map(v => v.kind ?? v))];
test('voice.json에 게임이 부르는 키가 모두 있고 길이가 0.2~8초', async () => {
  const vo = await fetch(`assets/voice.json?v=${Date.now()}`).then(r => r.json());
  const traps = ['lava', 'bridge', 'quicksand', 'pit'];
  const keys = [
    ...COLORS.flatMap(c => CHARS.map(ch => `turn-${c}-${ch.id}`)),
    ...COLORS.map(c => `win-${c}`),
    ...[1, 2, 3, 4, 5, 6].map(n => `n${n}`),
    ...Array.from({ length: 50 }, (_, i) => [`up-${i + 1}`, `down-${i + 1}`]).flat(),
    'title', 'pick-count', ...[1, 2, 3, 4, 5, 6].map(n => `pick-${n}`), 'go', 'resume',
    ...traps.map(k => `trap-${k}`),
    ...kinds(LINKS).filter(k => !traps.includes(k)).map(k => `ride-${k}`),
    ...['rocket', 'shield', 'boots', 'golddice'].map(k => `item-${k}`), 'block',
    ...['quake', 'rainbow', 'twister', 'magnet', 'portal', 'freeze'].map(k => `event-${k}`), 'magnet-none', 'frozen', 'again',
  ];
  for (const k of kinds(ITEMS)) ok(keys.includes(`item-${k}`), `item-${k}`);
  for (const k of kinds(EVENTS)) ok(keys.includes(`event-${k}`), `event-${k}`);
  eq(new Set(keys).size, 181, '키 개수');
  for (const k of keys) {
    ok(vo[k], `${k} 없음`);
    ok(vo[k][1] >= 0.2 && vo[k][1] <= 8, `${k} 길이 ${vo[k][1]}`);
  }
});
