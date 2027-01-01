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
test('순간이동 문: 숫자가 정해진 다음에야 카메라가 움직이고 도착 칸을 보여 준다', async () => {
  for (const to of [28, 17]) {
    const log = [], note = k => (...a) => { log.push([k, ...a]); };
    const fx = new Proxy({}, { get: (o, k) => note(k) }), anim = new Proxy({}, { get: (o, k) => async (...a) => { log.push(['anim.' + k, ...a]); } });
    const d = createDirector({ fx, anim, sound() {}, say: async () => {}, wait: async s => { log.push(['wait', s]); } });
    await d.play([{ t: 'event', kind: 'portal', who: 0, moves: [{ who: 0, from: 20, to }] }], { players: [{ color: 'red', char: 'dino', pos: to }], turn: 0, winner: null });
    const diff = to - 20, word = diff > 0 ? `+${diff}` : `${diff}`;
    const shown = log.findLastIndex(e => e[0] === 'text' && e[3] === word), cams = log.flatMap((e, i) => e[0] === 'zoomTo' ? [i] : []);
    const beacon = log.findIndex(e => e[0] === 'beacon'), warp = log.findIndex(e => e[0] === 'anim.warp');
    ok(shown > 0 && cams.length === 2, `숫자 ${shown}, 카메라 ${cams}`);
    ok(cams[0] < shown && shown < cams[1], `카메라가 결과보다 먼저 움직임: 숫자 ${shown}, 카메라 ${cams}`);
    ok(shown < beacon && cams[1] < warp && beacon < warp, `도착 칸이 결과보다 먼저 보임: ${beacon}`);
    const hold = log.slice(shown, cams[1]).filter(e => e[0] === 'wait').reduce((t, e) => t + e[1], 0);
    ok(hold >= 0.8, `숫자를 볼 시간이 짧음 ${hold}`);
  }
});
