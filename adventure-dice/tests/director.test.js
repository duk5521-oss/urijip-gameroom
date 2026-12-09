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
test('칸 세기: 숫자를 다 말한 뒤에 다음 칸으로 뜀 (숫자가 끊기지 않음)', async () => {
  const log = [];
  let talking = null;
  const anim = new Proxy({
    hop: async (i, cells, dur, onStep) => {   // 칸마다 10ms 걸려 뛰고, 닿을 때 onStep
      for (let k = 0; k < cells.length; k++) {
        log.push(`hop ${cells[k]}${talking ? ' (말하는 중!)' : ''}`);
        await new Promise(r => setTimeout(r, 10)); onStep(k, cells[k]);
      }
    },
  }, { get: (o, k) => o[k] ?? (async () => {}) });
  const say = k => { log.push(k); talking = k; return new Promise(r => setTimeout(() => { talking = null; r(); }, 40)); };
  const d = createDirector({ fx: fakeFx, anim, sound() {}, say, wait: () => Promise.resolve() });
  await d.play([{ t: 'move', who: 0, path: [4, 5, 6] }], { players: [{ color: 'red', char: 'dino', pos: 6 }], turn: 0, winner: null });
  const said = log.filter(l => l.startsWith('n'));
  ok(said.join() === 'n1,n2,n3', `숫자 순서 ${said.join()}`);
  ok(!log.some(l => l.includes('말하는 중')), log.join(' / '));
});
