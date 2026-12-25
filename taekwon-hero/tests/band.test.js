import { test, ok, eq, near } from './harness.js';
import { play } from './bot.js';
import { STAGES } from '../js/stages.js';
import { createRun, stepRun, groundHAt, slingPath, slingV, trampTop, TRAMP, SLING, ballY, BALL } from '../js/runner.js';
const c7 = STAGES[6].course, C = createRun(c7).course;
const at = (x, y, o = {}) => Object.assign(createRun(c7), { x, y, ...o });
const run = (s, sec, input = () => ({})) => { const ev = []; let top = s.y; for (let t = 0; t < sec; t += 1 / 60) { const o = stepRun(s, 1 / 60, input(t, s)); s = o.state; top = Math.max(top, s.y); ev.push(...o.events); } return { s, ev, top }; };
const pull = k => { let on = true; return (t, s) => { if (s.sling && s.sling.k >= k) on = false; return { hold: on }; }; };

test('7번 고무줄 발판: 밟으면 저절로 튀어 첫 턱을 넘는다', () => { const r = run(at(4.7, 0), 3.5); ok(r.ev.includes('bounce')); ok(r.s.x > 5.4 && r.s.y > 0.65, `${r.s.x} ${r.s.y}`); });
test('7번 높은 벽: 그냥은 못 넘고, 눌렸을 때 톡 하면 넘는다', () => {
  const plain = run(at(10.6, 0.2), 1.9), hi = run(at(10.6, 0.2), 3, (t, s) => ({ jump: !!s.tramp && s.tramp.t > 0.1 }));
  ok(plain.s.x < 11, 'plain ' + plain.s.x); ok(hi.s.x > 11.05 && hi.s.y > 1.2, `hi ${hi.s.x} ${hi.s.y}`); ok(hi.top > plain.top + 0.3);
});
test('7번 높은 벽: 아무것도 안 눌러도 몇 번 튄 뒤에는 저절로 넘는다', () => { const r = run(at(10.6, 0.2), 8); ok(r.s.x > 11.05, `${r.s.x}`); });
test('7번 새총: 많이 당길수록 멀리 간다', () => { let p = 0; for (const k of [0.2, 0.4, 0.6, 0.8, 1]) { const d = slingPath(C, 0, k).x; ok(d > p, k + ''); p = d; } });
test('7번 새총 둘: 끝까지 당기면 닿고, 조금 당기면 빠져서 다시 새총 앞으로', () => {
  for (const [i, x] of [[0, 19.65], [1, 27.95]]) {
    const y = C.slings[i].base, a = run(at(x - 0.2, y), 3.6, pull(1)), b = run(at(x - 0.2, y), 2.3, pull(0.3));
    ok(a.ev.includes('slingland') && !a.ev.includes('fall'), `${i} ${[...new Set(a.ev)]}`); ok(b.ev.includes('slingmiss') && b.s.x < x + 0.01, `${i} ${b.s.x} ${[...new Set(b.ev)]}`);
    ok(slingPath(C, i, 1).land && slingPath(C, i, 0.88).land && !slingPath(C, i, 0.3).land, '점선');
  }
});
test('7번 새총: 누르지 않으면 가만히 기다리고, 톡만 하면 안 날아간다', () => { const r = run(at(19.5, 0.6), 3, t => ({ jump: Math.floor(t * 60) % 40 === 0, hold: Math.floor(t * 60) % 40 < 5 })); ok(r.s.sling && !r.ev.includes('launchhero'), [...new Set(r.ev)] + ''); });
test('7번 새총: 두 번 빠지면 톡만 해도 끝까지 당겨진다', () => { const s = at(19.5, 0.6); s.slings[0].fails = SLING.autoAfter; const r = run(s, 4, t => ({ jump: t > 0.6 && t < 0.62 })); ok(r.ev.includes('slingland'), [...new Set(r.ev)] + ''); });
test('7번 고무줄 다리: 가운데에서 늘어지고 끝까지 빠지지 않고 건넌다', () => { let low = 9; const r = run(at(12.4, 1.3), 3, (t, s) => { if (s.x > 12.7 && s.x < 14.1) low = Math.min(low, s.y); return {}; }); near(low, 1.17, 0.02); ok(r.s.x > 14.1 && !r.ev.includes('fall')); });
test('7번 바다 발판 셋: 아무것도 안 눌러도 통통통 건넌다', () => { const r = run(at(31.4, 0.7), 6); ok(!r.ev.includes('fall') && r.s.x > 34, `${r.s.x} ${[...new Set(r.ev)]}`); const h = run(at(31.4, 0.7), 7, (t, s) => ({ jump: !!s.tramp })); ok(!h.ev.includes('fall') && h.s.x > 34, `톡 ${h.s.x}`); });
test('7번 고무공: 높이 떴을 때 밑으로 지나가면 안 부딪힌다', () => { ok(ballY(BALL.T / 2) > BALL.head + 0.2); near(ballY(BALL.T), 0, 1e-6); });
test('7번 잘하는 봇: 끝까지, 부딪힘 1번 이하, 번개 8개 이상', () => { const r = play(c7); window.__p7 = r; ok(r.done && r.bumps <= 1 && r.bolts >= 8, JSON.stringify(r)); });
test('7번 6살 봇 10번: 모두 끝까지, 평균 부딪힘 6번 이하', () => { const rs = Array.from({ length: 10 }, (_, i) => play(c7, { kid: true, seed: 11 + i * 7 })); window.__kid7 = rs; ok(rs.every(r => r.done), JSON.stringify(rs.find(r => !r.done))); const m = rs.reduce((a, r) => a + r.bumps, 0) / 10; ok(m <= 6, '평균 ' + m); });
