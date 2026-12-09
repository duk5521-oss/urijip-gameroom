import { test, ok } from './harness.js';
import { createDirector } from '../js/director.js';

const fakeFx = new Proxy({}, { get: () => () => {} });
test('칸을 세는 마지막 숫자 목소리가 끝난 뒤에 이동이 끝남', async () => {
  let last = null;
  const anim = new Proxy({ hop: async (i, cells, dur, onStep) => { cells.forEach((c, k) => onStep(k, c)); } }, { get: (o, k) => o[k] ?? (async () => {}) });
  const say = k => { const p = new Promise(r => setTimeout(r, k === 'n3' ? 300 : 10)); if (k === 'n3') last = p; return p; };
  const d = createDirector({ fx: fakeFx, anim, sound() {}, say, wait: s => new Promise(r => setTimeout(r, s * 1000 / 20)) });
  const state = { players: [{ color: 'red', char: 'dino', pos: 3 }], turn: 0, winner: null };
  let spoken = false;
  const t0 = performance.now();
  await d.play([{ t: 'move', who: 0, path: [1, 2, 3] }], state);
  await Promise.race([last.then(() => { spoken = true; }), Promise.resolve()]);
  ok(spoken, `마지막 숫자가 끝나기 전에 넘어감 (${(performance.now() - t0) | 0}ms)`);
});
