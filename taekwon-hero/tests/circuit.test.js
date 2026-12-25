import { test, ok, eq } from './harness.js';
import { THINGS, initCircuit, put, takeOut, switchOn, isFull } from '../js/gates/circuit.js';
const fill = (a, b) => put(put(initCircuit(), a), b);
test('전기 길 관문: 쇠붙이 둘을 끼우고 켜야만 이긴다', () => { for (const a of THINGS) for (const b of THINGS) if (a !== b) { const r = switchOn(fill(a.id, b.id)); eq(r.state.won, a.metal && b.metal); eq(r.stop, !a.metal ? 0 : !b.metal ? 1 : -1); } });
test('전기 길 관문: 빈자리가 있으면 켜지지 않고, 같은 물건은 두 번 못 끼운다', () => { const s = put(initCircuit(), 'coin'); ok(!isFull(s)); eq(switchOn(s).stop, null); eq(put(s, 'coin'), s); eq(put(s, '없음'), s); });
test('전기 길 관문: 막힌 까닭을 물건마다 다르게 말하고, 그 물건만 빼면 다시 할 수 있다', () => { const s = fill('spoon', 'eraser'), r = switchOn(s); eq(r.why, 's9-rubber'); eq(switchOn(fill('stick', 'coin')).why, 's9-wood'); const q = takeOut(s, r.stop); eq(q.slots, ['spoon', null]); ok(switchOn(put(q, 'coin')).state.won); });
