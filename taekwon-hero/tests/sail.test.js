import { test, ok, eq } from './harness.js';
import { initSail, reduceSail, pushOf } from '../js/gates/sail.js';
const go = (...as) => { let s = initSail(), r; for (const a of as) { r = reduceSail(s, a); s = r.state; } return r; };
test('손수건은 조금, 그물은 거의 안 밀린다', () => { const a = go({ type: 'pick', id: 'small' }, { type: 'blow' }), b = go({ type: 'pick', id: 'net' }, { type: 'blow' }); eq(a.say, ['s6-small']); eq(b.say, ['s6-net']); ok(pushOf('small', 0) > pushOf('net', 0)); ok(!a.win && !b.win); });
test('넓은 돛은 옆으로 서 있으면 못 가고, 바람을 막게 돌리면 이긴다', () => {
  const side = go({ type: 'pick', id: 'big' }, { type: 'blow' }); eq(side.say, ['s6-side']); ok(!side.win);
  const win = go({ type: 'pick', id: 'big' }, { type: 'blow' }, { type: 'turn' }, { type: 'turn' }, { type: 'blow' }); ok(win.win); eq(win.say, ['s6-win']);
});
test('돛이 없으면 바람 버튼을 눌러도 아무 일 없음', () => eq(go({ type: 'blow' }).result, 'ignored'));
test('이긴 다음에는 더 눌러도 아무 일 없음', () => { const w = go({ type: 'pick', id: 'big' }, { type: 'turn' }, { type: 'turn' }, { type: 'blow' }); eq(reduceSail(w.state, { type: 'blow' }).result, 'ignored'); });
