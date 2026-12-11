import { test, ok } from './harness.js';
import { createDirector } from '../js/director.js';

const fakeFx = new Proxy({}, { get: () => () => {} });
test('번개 신발·황금 주사위가 이미 "한 번 더"라고 했으면 끝에서 또 말하지 않음', async () => {
  for (const item of ['boots', 'golddice']) {
    const said = [];
    const anim = new Proxy({}, { get: () => async () => {} });
    const d = createDirector({ fx: fakeFx, anim, sound() {}, say: async k => { said.push(k); }, wait: () => Promise.resolve() });
    const state = { players: [{ color: 'red', char: 'dino', pos: 2 }], turn: 0, winner: null };
    await d.play([{ t: 'item', item, at: 2, who: 0 }, { t: 'again', who: 0 }], state);
    ok(said.includes('item-' + item) && !said.includes('again'), `${item}: ${said.join(', ')}`);
  }
});
test('칸 세기: 숫자 목소리 없이 효과음만, 한 칸 0.5초로 쭉 이어 뜀', async () => {
  const said = [], sounds = [], hops = [];
  const anim = new Proxy({
    hop: async (i, cells, dur, onStep) => { hops.push({ cells, dur }); cells.forEach((c, k) => onStep(k, c)); },
  }, { get: (o, k) => o[k] ?? (async () => {}) });
  const d = createDirector({ fx: fakeFx, anim, sound: n => sounds.push(n), say: async k => { said.push(k); }, wait: () => Promise.resolve() });
  await d.play([{ t: 'move', who: 0, path: [4, 5, 6] }], { players: [{ color: 'red', char: 'dino', pos: 6 }], turn: 0, winner: null });
  ok(!said.some(k => /^n\d$/.test(k)), `숫자 목소리 ${said.join()}`);
  ok(sounds.filter(n => n === 'hop').length === 3, `효과음 ${sounds.join()}`);
  ok(hops.length === 1 && hops[0].cells.join() === '4,5,6' && Math.abs(hops[0].dur - 1.5) < 1e-9, `한 번에 이어 뜀 ${JSON.stringify(hops)}`);
});
