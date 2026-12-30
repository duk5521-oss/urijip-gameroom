import { test, ok, eq, near } from './harness.js';
import { play } from './bot.js';
import { STAGES } from '../js/stages.js';
import { createRun, stepRun, groundHAt, BALLOON, balloonGoal } from '../js/runner.js';
const c8 = STAGES[7].course, C = createRun(c8).course;
const at = (x, y, o = {}) => Object.assign(createRun(c8), { x, y, ...o });
const run = (s, sec, input = () => ({}), stop = () => false) => { const ev = []; let top = s.y, low = s.y, t = 0; for (; t < sec && !stop(s); t += 1 / 60) { const o = stepRun(s, 1 / 60, input(t, s)); s = o.state; top = Math.max(top, s.y); low = Math.min(low, s.y); ev.push(...o.events); } return { s, ev, top, low, t }; };
const dock = i => at(C.balloons[i].x0 - 0.1, C.balloons[i].h0);

test('8번 더운 공기 구멍: 망토를 펴면 벼랑 위로 올라간다', () => { const r = run(at(6.4, 0), 3, (t, s) => ({ jump: (s.onGround && s.x > 6.75) || (!s.onGround && s.glideT <= 0 && s.vy < 0.2) })); ok(r.s.x > 7.8 && r.s.y > 0.5, `${r.s.x} ${r.s.y}`); });
test('8번 열기구: 꾹 누르면 더워져 올라가고, 떼면 식어서 내려온다', () => {
  const up = run(dock(1), 2.2, () => ({ hold: true })), s1 = up.s; ok(s1.balloon && s1.balloon.heat > 0.95 && s1.y > C.balloons[1].h0 + 0.3, `${s1.y}`);
  const down = run(s1, 2.2); ok(down.s.balloon.heat < 0.05 && down.s.y < down.top - 0.15, `${down.s.y} ${down.top}`);
  ok(balloonGoal(1) > 0 && balloonGoal(0) < 0);
});
test('8번 열기구: 톡톡 눌러도 뜬다', () => { const a = run(dock(1), 2, t => ({ jump: Math.floor(t * 60) % 20 === 0 })), b = run(dock(1), 2); ok(a.s.y > b.s.y + 0.4, `${a.s.y} ${b.s.y}`); });
test('8번 열기구 셋: 아무것도 안 눌러도 용암에 안 빠지고 결국 건너편에 내린다', () => { C.balloons.forEach((b, i) => { const r = run(dock(i), 45, () => ({}), s => s.balloons[i].done && s.onGround); ok(r.s.balloons[i].done && !r.ev.includes('fall') && !r.ev.includes('bump'), `${i} ${r.s.x} ${r.s.y}`); ok(r.low >= 0, `${i} 낮음 ${r.low}`); near(r.s.y, groundHAt(C, r.s.x), 0.02); }); });
test('8번 열기구: 끝까지 꾹 눌러도 꼭대기에서 멈추고 건너편에 내린다', () => { C.balloons.forEach((b, i) => { const r = run(dock(i), 25, () => ({ hold: true }), s => s.balloons[i].done && s.onGround); ok(r.s.balloons[i].done && r.top <= b.top + 0.18 &&   /* 내릴 때 폴짝 뛰는 높이까지 */ !r.ev.includes('fall'), `${i} ${r.top} ${r.s.x}`); }); });
test('8번 돌기둥: 낮으면 앞에서 기다리고, 떠오르면 넘어간다', () => { const r = run(dock(1), 5.5), q = C.balloons[1].spires[0]; ok(r.s.x < q.x - 0.2 && r.ev.includes('spirewait'), `${r.s.x}`); const u = run(r.s, 4, () => ({ hold: true })); ok(u.s.x > q.x + 0.2 && u.s.y > q.h, `${u.s.x} ${u.s.y}`); });
test('8번 찬 구름: 닿으면 식어서 불이 잠깐 안 붙고 내려간다. 다치지는 않는다', () => {
  const r = run(dock(2), 9, () => ({ hold: true }), s => s.balloon?.cold > 0); ok(r.ev.includes('cold'), `${r.s.x} ${r.s.y}`);
  const y = r.s.y, n = run(r.s, BALLOON.cold * 0.95, () => ({ hold: true })); ok(n.s.y < y && n.s.balloon.heat === 0 && !n.ev.includes('bump'), `${y} ${n.s.y}`);
});
test('8번 용암 징검돌: 뛰어서 건널 수 있다', () => { const r = run(at(18.6, 0.3), 5.5, (t, s) => { const on = C.ground.concat(C.platforms).find(g => s.x >= g.x0 && s.x <= g.x1 && Math.abs(s.y - g.h) < 0.02); return { jump: s.onGround && on && on.x1 - s.x < 0.12 && s.x < 21.3 }; }, s => s.x > 21.6); ok(!r.ev.includes('fall') && r.s.x > 21.5, `${r.s.x}`); });
test('8번 잘하는 봇: 끝까지, 부딪힘 1번 이하, 번개 8개 이상', () => { const r = play(c8); window.__p8 = r; ok(r.done && r.bumps <= 1 && r.bolts >= 8, JSON.stringify(r)); });
test('8번 6살 봇 10번: 모두 끝까지, 평균 부딪힘 6번 이하', () => { const rs = Array.from({ length: 10 }, (_, i) => play(c8, { kid: true, seed: 11 + i * 7 })); window.__kid8 = rs; ok(rs.every(r => r.done), JSON.stringify(rs.find(r => !r.done))); const m = rs.reduce((a, r) => a + r.bumps, 0) / 10; ok(m <= 6, '평균 ' + m); });
test('8번 열기구: 번개가 바구니나 버너 가까이만 와도 먹는다. 걸을 때는 그대로', () => {
  const near1 = (dx, dy, fly) => { const i = c8.bolts.findIndex(b => b.x === 14.1), b = c8.bolts[i], s = fly ? run(dock(0), 0.3).s : at(0, 0); s.x = b.x + dx; s.y = b.y + dy; return stepRun(s, 1 / 60, {}).state.got[i]; };
  for (const [dx, dy] of [[-0.15, 0], [0.13, -0.3], [0, 0.17], [0, -0.47]]) ok(near1(dx, dy, true), `타고 ${dx} ${dy}`);
  for (const [dx, dy] of [[-0.24, 0], [0, 0.3], [0, -0.65]]) ok(!near1(dx, dy, true), `너무 멂 ${dx} ${dy}`);
  ok(!near1(-0.15, 0, false) && !near1(0, -0.47, false), '걸을 때');
});
