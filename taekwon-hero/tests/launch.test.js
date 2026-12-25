import { test, ok, eq } from './harness.js';
import { DIRS, initLaunch, aim, fuel, FUEL } from '../js/gates/launch.js';
const down = () => aim(initLaunch(), 'down').state, run = (s, sec, hold) => { for (let t = 0; t < sec; t += 1 / 60) s = fuel(s, 1 / 60, hold); return s; };
test('로켓 관문: 아래로 뿜어야만 올라가고, 다른 쪽은 까닭을 말해 준다', () => { for (const d of DIRS) { const r = aim(initLaunch(), d.id); eq(r.out, 's10-' + d.id); eq(r.state.dir, d.id === 'down' ? 'down' : null); } eq(aim(down(), 'up').out, null); eq(aim(initLaunch(), '없음').out, null); });
test('로켓 관문: 방향을 고르기 전에는 힘이 안 모인다', () => { eq(run(initLaunch(), 3, true).power, 0); });
test('로켓 관문: 꾹 누르면 힘이 차고, 떼도 한꺼번에 사라지지 않고, 가득 차면 이긴다', () => { const a = run(down(), FUEL.fill * 0.6, true); ok(a.power > 0.5 && !a.ready); const b = run(a, 1, false); ok(b.power > 0.25 && b.power < a.power); const c = run(b, FUEL.fill, true); ok(c.ready); eq(run(c, 2, false).power, 1); });
