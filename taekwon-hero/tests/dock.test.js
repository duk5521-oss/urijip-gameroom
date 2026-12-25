import { test, ok, eq, near } from './harness.js';
import { DOCK, initDock, puff, drift } from '../js/gates/dock.js';
const run = (s, sec, act = () => null) => { const ev = []; for (let t = 0; t < sec; t += 1 / 60) { const d = act(s, t); if (d) { const p = puff(s, d); s = p.state; if (p.out) ev.push(p.out); } const r = drift(s, 1 / 60); s = r.state; if (r.out) ev.push(r.out); if (s.done) break; } return { s, ev }; };
const go = () => puff(initDock(), 1).state;
test('우주선 붙이기: 한 번 칙 하면 아무것도 안 눌러도 같은 빠르기로 계속 간다', () => { const a = run(go(), 1).s, b = run(a, 3).s; near(a.v, b.v, 1e-9); near((a.left - b.left) / 3, DOCK.fast, 2); });
test('우주선 붙이기: 뒤로 칙 하면 느려지고, 또 하면 딱 멈춘다. 멈췄을 때 뒤로는 안 간다', () => { const a = puff(go(), -1); eq([a.state.v, a.out], [DOCK.slow, 'slow']); const b = puff(a.state, -1); eq([b.state.v, b.out], [0, 'stop']); eq(puff(b.state, -1).state.v, 0); });
test('우주선 붙이기: 천천히 닿으면 철컥 붙는다', () => { const r = run(puff(go(), -1).state, 60); ok(r.s.done && r.s.left === 0); eq(r.ev, ['dock']); });
test('우주선 붙이기: 빠르게 닿으면 통 튕겨 나와 조금 떨어진 곳에 선다. 다시 할 수 있다', () => { const r = run(go(), DOCK.start / DOCK.fast + 6); eq(r.ev, ['hard']); eq(r.s.v, 0); near(r.s.left, DOCK.rest, 2); ok(!r.s.done); ok(run(puff(puff(r.s, 1).state, -1).state, 30).s.done); });
test('우주선 붙이기 도움: 두 번 튕기면 다음에는 저절로 느려져서 붙는다', () => { const r = run(initDock(), 90, s => (s.v === 0 && !s.back ? 1 : null)); ok(r.s.done, JSON.stringify(r)); eq(r.ev.filter(e => e === 'hard').length, 2); ok(r.ev.includes('help')); });
