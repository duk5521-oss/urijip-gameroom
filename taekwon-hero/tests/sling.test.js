import { test, ok, eq } from './harness.js';
import { initSling, reduceSling, reachOf, PULL } from '../js/gates/sling.js';
const go = (...as) => { let s = initSling(), r; for (const a of as) { r = reduceSling(s, a); s = r.state; } return r; };
const pick = id => ({ type: 'pick', id }), shoot = k => ({ type: 'shoot', k });
test('새총 관문: 밧줄과 얇은 고무줄은 끝까지 당겨도 못 간다', () => { eq(go(pick('rope'), shoot(1)).say, ['s7-rope']); eq(go(pick('thin'), shoot(1)).say, ['s7-thin']); ok(reachOf('thin', 1) < 0.5 && reachOf('rope', 1) < 0.1); });
test('새총 관문: 굵은 고무줄은 많이 당겨야 이긴다', () => { const s = go(pick('thick'), shoot(0.5)); eq(s.say, ['s7-short']); ok(!s.win); const w = go(pick('thick'), shoot(PULL.full)); ok(w.win); eq(w.say, ['s7-win']); });
test('새총 관문: 많이 당길수록 멀리, 같은 만큼 당기면 굵은 쪽이 더 멀리', () => { for (const id of ['thin', 'thick']) ok(reachOf(id, 0.3) < reachOf(id, 0.6) && reachOf(id, 0.6) < reachOf(id, 1)); for (const k of [0.2, 0.5, 0.9]) ok(reachOf('thick', k) > reachOf('thin', k), k + ''); });
test('새총 관문: 줄이 없거나 톡만 하면 안 날아가고, 이긴 다음에는 아무 일 없음', () => { eq(go(shoot(1)).result, 'ignored'); eq(go(pick('thick'), shoot(0.1)).result, 'tap'); eq(go(pick('thick'), shoot(1), shoot(1)).result, 'ignored'); });
