import { test, ok, eq, near } from './harness.js';
import { play } from './bot.js';
import { STAGES } from '../js/stages.js';
import { createRun, stepRun, groundHAt, RCART, JUMP_V, G } from '../js/runner.js';
const c10 = STAGES[9].course, C = createRun(c10).course;
const at = (x, y = groundHAt(C, x), o = {}) => Object.assign(createRun(c10), { x, y, ...o });
const run = (s, sec, input = () => ({}), stop = () => false) => { const ev = []; let top = s.y, t = 0; for (; t < sec && !stop(s); t += 1 / 60) { const o = stepRun(s, 1 / 60, input(t, s)); s = o.state; top = Math.max(top, s.y); ev.push(...o.events); } return { s, ev, top, t }; };
const flat = 0.6, tapAt = (...ts) => { const q = ts.slice(); return t => q.length && t >= q[0] ? (q.shift(), { jump: true }) : {}; };

test('10번 물로켓 신발: 공중에서 톡 하면 한 번 더 솟는다(한 번 뜰 때 한 번만)', () => {
  const one = run(at(flat), 1.2, tapAt(0)), two = run(at(flat), 1.2, tapAt(0, 0.4)), three = run(at(flat), 1.2, tapAt(0, 0.4, 0.7));
  near(one.top, JUMP_V * JUMP_V / 2 / G, 0.03); ok(two.top > 0.72, `${two.top}`); eq(three.ev.filter(e => e === 'jet').length, 1);
});
test('10번 물로켓 신발: 두 번 빨리 톡톡 해도 높이 솟고, 내려서면 다시 쓸 수 있다', () => {
  const r = run(at(flat), 1.2, tapAt(0, 0.05)); ok(r.top > 0.66, `${r.top}`);
  let n = 0; run(at(-0.6), 4, (t, s) => ({ jump: s.onGround || (!s.jetUsed && s.vy < 0.2) }), s => { return s.x > 1.7; }); const q = run(at(-0.6), 3.4, (t, s) => ({ jump: s.onGround || (!s.jetUsed && s.vy < 0.2) })); n = q.ev.filter(e => e === 'jet').length; ok(n >= 2, `${n}`);
});
test('10번에서만 공중 톡이 된다', () => { const c = STAGES[5].course, s = Object.assign(createRun(c), { x: 0 }); ok(!run(s, 1, tapAt(0, 0.4)).ev.includes('jet')); });
const walls = C.ground.filter((q, i) => C.ground.some(p => Math.abs(p.x1 - q.x0) < 0.01 && q.h - (p.h1 ?? p.h) > 0.3));
test('10번 높은 벽: 그냥 뛰면 못 넘고, 톡 톡이면 넘는다', () => { ok(walls.length >= 3); for (const w of walls) { const p = C.ground.find(q => Math.abs(q.x1 - w.x0) < 0.01); const a = at(w.x0 - 0.3, p.h1 ?? p.h, { cleared: C.hazards.map(() => true) }); ok(run(a, 2, tapAt(0.3)).s.x < w.x0, `${w.x0}`); const r = run(a, 5, (t, s) => ({ jump: s.blockedT > 0.05 && s.onGround || (!s.onGround && !s.jetUsed && s.vy < 0.4) }), s => s.x > w.x0 + 0.1); ok(r.s.x > w.x0 && r.s.y >= w.h - 0.02, `${w.x0} ${r.s.y}`); } });
test('10번 도움: 벽 앞에서 한 번 뛰기만 되풀이해도 저절로 뿜어서 넘게 도와준다', () => { const w = walls[0], r = run(at(w.x0 - 0.2, 0, { cleared: C.hazards.map(() => true) }), 12, (t, s) => ({ jump: s.onGround && s.blockedT > 0.3 }), s => s.x > w.x0 + 0.1); ok(r.s.x > w.x0, `${r.s.x}`); });
const pits = C.ground.slice(0, -1).map((g, i) => [g, C.ground[i + 1]]).filter(([a, b]) => b.x0 - a.x1 > 0.6 && b.x0 - a.x1 < 0.8);
test('10번 넓은 구덩이: 한 번 뛰면 빠지고, 톡 톡이면 넘고, 두 번 빠지면 도와준다', () => {
  ok(pits.length >= 3);
  for (const [a, b] of pits) {
    const s0 = () => at(a.x1 - 0.3, undefined, { cleared: C.hazards.map(() => true) }), hop = (t, s) => ({ jump: s.onGround && a.x1 - s.x < 0.05 && s.x < a.x1 }), both = (t, s) => ({ jump: hop(t, s).jump || (!s.onGround && !s.jetUsed && s.vy < -0.2) });
    ok(run(s0(), 2.4, hop).ev.includes('fall'), `한 번 ${a.x1}`); const r = run(s0(), 3, both, s => s.x > b.x0 + 0.05 && s.onGround); ok(r.s.x > b.x0 && !r.ev.includes('fall'), `두 번 ${a.x1}`);
    const h = run(s0(), 16, hop, s => s.x > b.x0 + 0.05 && s.onGround); ok(h.s.x > b.x0, `도움 ${a.x1}`);
  }
});
const seat = i => at(C.rcarts[i].x0 - 0.05), aboard = i => run(seat(i), 1, () => ({}), s => s.rcart).s;
test('10번 물로켓 수레: 저절로 타고, 꾹 누르면 빨라지고, 떼면 느려진다', () => {
  const s = aboard(0); ok(s.rcart); const slow = run(s, 1.2).s, fast = run(s, 1.2, () => ({ hold: true })).s; ok(fast.x > slow.x + 0.25 && fast.rcart.v > 1.1, `${fast.rcart.v}`); ok(run(fast, 0.7).s.rcart.v < fast.rcart.v - 0.2);
});
test('10번 물로켓 수레: 느리면 비탈 앞에서 멈춰 기다리고, 꾹 누르면 힘을 모아 붕 날아 건넌다', () => {
  C.rcarts.forEach((b, i) => b.ramps.forEach(r => { const s0 = at(r.x0 - 0.25, undefined, { onGround: false, rcart: { i, t: 1, v: 0.55, charge: 0, wait: 0, tapT: 0, rocks: {} } });
    const w = run(s0, 1.5).s; near(w.x, r.x0, 0.01); ok(w.rcart.wait > 0.5); const f = run(w, 4, () => ({ hold: true }), s => s.x > r.to + 0.05); ok(f.ev.includes('rcartgo') && f.ev.includes('rcartfly') && f.ev.includes('rcartland') && f.s.rcart, `${r.x0}`); near(f.s.y, groundHAt(C, f.s.x), 0.02); }));
});
test('10번 물로켓 수레: 아무것도 안 눌러도 끝까지 가서 내린다. 다치지 않는다', () => C.rcarts.forEach((b, i) => { const r = run(seat(i), 60, () => ({}), s => s.rcarts[i].done && s.onGround); ok(r.s.rcarts[i].done && !r.ev.includes('bump') && !r.ev.includes('fall'), `${i} ${r.s.x}`); }));
test('10번 별돌: 빠르면 팡 부수고, 느리면 콩 하고 느려질 뿐이다', () => { const b = C.rcarts[0], k = b.rocks[0], s = v => at(k.x - 0.4, undefined, { onGround: false, rcart: { i: 0, t: 1, v, charge: 0, wait: 0, tapT: 0, rocks: {} } }); const a = run(s(1.4), 0.6, () => ({ hold: true })), z = run(s(0.55), 0.9); ok(a.ev.includes('rockbreak') && !z.ev.includes('rockbreak') && z.ev.includes('rockbonk') && !z.ev.includes('bump')); ok(a.s.rcart.v > 1 && z.s.rcart.v < 0.55); });
test('10번 잘하는 봇: 끝까지, 부딪힘 1번 이하, 번개 8개 이상', () => { const r = play(c10); window.__p10 = r; ok(r.done && r.bumps <= 1 && r.bolts >= 8, JSON.stringify(r)); });
test('10번 6살 봇 10번: 모두 끝까지, 평균 부딪힘 7번 이하', () => { const rs = Array.from({ length: 10 }, (_, i) => play(c10, { kid: true, seed: 5 + i * 9 })); window.__kid10 = rs; ok(rs.every(r => r.done), JSON.stringify(rs.find(r => !r.done))); const m = rs.reduce((a, r) => a + r.bumps, 0) / 10; ok(m <= 7, '평균 ' + m); });
