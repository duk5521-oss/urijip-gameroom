import { test, ok, eq, near } from './harness.js';
import { STAGES } from '../js/stages.js';
import { createRun, stepRun, SPEED } from '../js/runner.js';
import { STA, targetOf, botY } from '../js/station-run.js';
import { playStation } from './station-bot.js';
const base = { gateX: 30, theme: 'station', ceil: 0.95, ground: [{ x0: -1, x1: 34, h: 0 }] }, F = STA.r, T = base.ceil - STA.r;
const make = (o = {}) => createRun({ ...base, ...o });
const run = (s, sec, input = () => ({}), stop = () => false) => { const ev = []; let t = 0; for (; t < sec && !stop(s); t += 1 / 60) { const o = stepRun(s, 1 / 60, input(t, s)); s = o.state; ev.push(...o.events); } return { s, ev, t }; };
const tapAt = (...ts) => { const q = ts.slice(); return t => q.length && t >= q[0] ? (q.shift(), { jump: true }) : {}; };

test('11번 둥둥: 한 번 차면 멈추지도 휘지도 않고 반대쪽 벽까지 곧게 간다', () => {
  const pts = [], r = run(make(), 2, tapAt(0), s => { if (s.sta.mode === 'fly') pts.push([s.x, s.sta.cy]); return s.sta.mode === 'run' && s.sta.side === 1; });
  eq(r.s.sta.side, 1); near(r.s.sta.cy, T, 0.001); ok(pts.length > 20);
  const slope = (pts.at(-1)[1] - pts[0][1]) / (pts.at(-1)[0] - pts[0][0]); for (const [x, y] of pts) near(y, pts[0][1] + (x - pts[0][0]) * slope, 0.002);
  ok(r.ev.includes('kickoff') && r.ev.includes('mag'));
});
test('11번 둥둥: 떠 있는 동안 눌러도 방향이 안 바뀌고, 까닭을 알려 준다', () => { const a = run(make(), 1, tapAt(0)), b = run(make(), 1, tapAt(0, 0.2, 0.4)); near(a.s.x, b.s.x, 0.001); near(a.s.sta.cy, b.s.sta.cy, 0.001); ok(b.ev.includes('nosteer')); });
test('11번 둥둥: 천장에서 다시 차면 바닥으로 돌아온다', () => { const r = run(make(), 2.4, tapAt(0, 1.2)); eq(r.s.sta.side, 0); near(r.s.sta.cy, F, 0.001); });
test('11번 바닥 없는 곳: 떨어지지 않고 같은 빠르기로 곧게 지나간다', () => { const r = run(make({ gaps: [{ x0: 0.6, x1: 1.8, side: 0 }] }), 3.5, () => ({}), s => s.x > 2); near(r.t, 2 / SPEED, 0.05); ok(!r.ev.includes('fall') && r.ev.includes('overgap')); near(r.s.sta.cy, F, 0.001); });
test('11번 유리: 바닥 없는 쪽으로 날아가면 통 하고 되돌아온다', () => { const r = run(make({ gaps: [{ x0: 0, x1: 3, side: 1 }] }), 3, tapAt(0), s => s.sta.mode === 'run' && s.t > 0.3); ok(r.ev.includes('glass')); eq(r.s.sta.side, 0); });
test('11번 짐: 길을 막으면 멈추고, 톡 차면 짐을 넘어 천장으로 간다', () => { const c = { blocks: [{ x0: 1, x1: 1.3, h: 0.3, side: 0 }] }, w = run(make(c), 4).s; ok(w.blocked && w.x < 1); const r = run(w, 1.5, tapAt(0)); eq(r.s.sta.side, 1); ok(r.s.x > 1.05 && !r.ev.includes('bump')); });
test('11번 짐 위에 내려도 끼지 않고 끝까지 간다', () => { const r = run(make({ blocks: [{ x0: 0.8, x1: 1.6, h: 0.3, side: 1 }] }), 9, tapAt(0.6, 4), s => s.x > 3); ok(r.s.x > 3, `${r.s.x}`); });
test('11번 고장 난 판: 밟으면 뒤로 밀리고 다치지 않는다. 반대쪽이면 괜찮다', () => { const c = { hazards: [{ x: 1.5, kind: 'zap', side: 0 }] }, a = run(make(c), 5), b = run(make(c), 5, tapAt(0.2)); eq(a.ev.filter(e => e === 'bump').length, 1); eq(b.ev.filter(e => e === 'bump').length, 0); ok(a.s.x > 2 && b.s.x > 2); });
test('11번 떠다니는 로봇: 위아래로 다니고 닿으면 부딪힌다', () => { const h = { x: 1.2, kind: 'bot', y: 0.475, amp: 0.28, T: 2.4, side: 0 }; ok(Math.abs(botY(h, 0.6) - botY(h, 1.8)) > 0.5); const n = Array.from({ length: 12 }, (_, i) => run(Object.assign(make({ hazards: [{ ...h, phase: i / 12 }] })), 3, () => ({}), s => s.x > 1.6).ev.includes('bump')); ok(n.some(Boolean) && n.some(v => !v)); });
test('11번 큰 짐 밀기: 한 번 밀면 같은 빠르기로 끝까지 가며 앞의 로봇을 치운다', () => {
  const c = { pushes: [{ x: 1.6, to: 4.4 }], hazards: [{ x: 2.6, kind: 'bot', y: 0.475, amp: 0.2, T: 2, side: 0 }] }, w = run(make(c), 5).s; ok(w.blocked && w.x < 1.2); eq(run(w, 3).s.sta.boxes[0].x, 1.6);
  const a = run(w, 1, tapAt(0)), b = run(a.s, 0.5), v1 = (a.s.sta.boxes[0].x - 1.6), v2 = b.s.sta.boxes[0].x - a.s.sta.boxes[0].x; near(v2 / 0.5, v1, 0.05);
  const r = run(b.s, 12, () => ({}), s => s.x > 5); near(r.s.sta.boxes[0].x, 4.4, 0.001); ok(r.s.x > 5 && r.ev.concat(b.ev, a.ev).includes('smash') && r.ev.includes('boxdock') && !r.ev.includes('bump'));
});
const room = { rooms: [{ x0: 1, x1: 4.2, y0: -0.14, y1: 1.09, rings: [{ x: 1.6, y: 0.4 }, { x: 2.5, y: 0.8 }, { x: 3.4, y: 0.25 }] }] };
const good = s => s.sta.mode === 'ring' && Math.abs(s.sta.aim - targetOf(s.course, s).a) < 0.05;
test('11번 유리방: 화살표가 맞을 때 차면 곧게 다음 고리로 가고, 끝에서 다시 달린다', () => { const r = run(make(room), 30, (t, s) => ({ jump: good(s) }), s => s.x > 4.6 && s.sta.mode === 'run'); ok(r.s.x > 4.6, `${r.s.x} ${r.s.sta.mode}`); eq(r.ev.filter(e => e === 'grab').length, 3); ok(!r.ev.includes('miss') && !r.ev.includes('bump')); });
test('11번 유리방: 빗나가면 유리에 통 맞고 잡고 있던 고리로 돌아온다', () => { const at = run(make(room), 8, () => ({}), s => s.sta.mode === 'ring').s, k = at.sta.ring, r = run(at, 12, (t, s) => ({ jump: s.sta.mode === 'ring' && Math.abs(s.sta.aim - targetOf(s.course, s).a) > 0.5 && s.sta.fails === 0 }), s => s.sta.fails > 0 && s.sta.mode === 'ring'); ok(r.ev.includes('miss') && r.ev.includes('glass')); eq(r.s.sta.ring, k); });
test('11번 유리방: 아무것도 안 눌러도 별 친구가 도와서 끝까지 간다', () => { const r = run(make(room), 90, () => ({}), s => s.x > 4.6); ok(r.s.x > 4.6, `${r.s.x}`); });
const c11 = STAGES[10].course;
test('11번 잘하는 봇: 끝까지, 부딪힘 1번 이하, 번개 8개 이상', () => { const r = playStation(c11); window.__p11 = r; ok(r.done && r.bumps <= 1 && r.bolts >= 8, JSON.stringify(r)); });
test('11번 6살 봇 10번: 모두 끝까지, 평균 부딪힘 7번 이하', () => { const rs = Array.from({ length: 10 }, (_, i) => playStation(c11, { kid: true, seed: 5 + i * 9 })); window.__kid11 = rs; ok(rs.every(r => r.done), JSON.stringify(rs.find(r => !r.done))); const m = rs.reduce((a, r) => a + r.bumps, 0) / 10; ok(m <= 7, '평균 ' + m); });
