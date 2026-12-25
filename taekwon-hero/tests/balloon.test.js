import { test, ok, eq } from './harness.js';
import { initBalloon, pickAir, stepBalloon, liftOf } from '../js/gates/balloon.js';
const go = (id, sec, hold = () => true, s0 = pickAir(initBalloon(), id)) => { let s = s0, out = [], top = 0; for (let t = 0; t < sec; t += 1 / 60) { const r = stepBalloon(s, 1 / 60, hold(t)); s = r.state; top = Math.max(top, s.alt); if (r.out) out.push(r.out); } return { s, out, top }; };
test('열기구 관문: 찬 공기와 그냥 공기는 가득 넣어도 안 뜨고, 까닭을 한 번만 말한다', () => { for (const id of ['cold', 'plain']) { const r = go(id, 12); eq(r.out, [id]); eq(r.s.alt, 0); ok(r.s.full === 1 && !r.s.won); } });
test('열기구 관문: 더운 공기는 계속 꾹 누르면 구름섬까지 간다', () => { const r = go('hot', 12); eq(r.out, ['win']); ok(r.s.won); });
test('열기구 관문: 불을 끄면 식어서 다시 내려오고, 다시 누르면 이긴다', () => { const r = go('hot', 9, t => t < 3.2); ok(r.top > 0.06 && !r.s.won); eq(r.out, ['short']); eq(r.s.alt, 0); ok(go('hot', 12, () => true, r.s).s.won); });
test('열기구 관문: 더울수록 잘 뜨고, 찬 공기가 가장 무겁다', () => { ok(liftOf('hot', 1) > 0 && liftOf('hot', 0.8) < liftOf('hot', 1) && liftOf('hot', 0) < 0); ok(liftOf('cold', 0) < liftOf('plain', 0) && liftOf('plain', 0) < 0); });
test('열기구 관문: 공기를 안 고르면 아무 일 없고, 떠 있는 동안에는 공기를 못 바꾼다', () => { const s = initBalloon(); eq(stepBalloon(s, 0.1, true).state, s); const r = go('hot', 3.5); ok(r.s.alt > 0.02); eq(pickAir(r.s, 'cold').air, 'hot'); eq(pickAir(s, '없음'), s); });
