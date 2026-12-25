import { test, ok, eq, near } from './harness.js';
import { play } from './bot.js';
import { STAGES } from '../js/stages.js';
import { createRun, stepRun, groundHAt, stormAt, STORM_T, STORM, CAR, carY, bridgeOn, lightK, SPEED } from '../js/runner.js';
const c9 = STAGES[8].course, C = createRun(c9).course;
const at = (x, y, o = {}) => Object.assign(createRun(c9), { x, y, ...o });
const run = (s, sec, input = () => ({}), stop = () => false) => { const ev = []; let low = s.y, top = s.y, t = 0; for (; t < sec && !stop(s); t += 1 / 60) { const o = stepRun(s, 1 / 60, input(t, s)); s = o.state; low = Math.min(low, s.y); top = Math.max(top, s.y); ev.push(...o.events); } return { s, ev, low, top, t }; };
const nearPlate = i => at(C.plates[i].x0 - 0.4, C.plates[i].base);
const hop = (t, s) => ({ jump: s.onGround && s.blockedT > 0.05 });

test('9번 스위치: 안 뛰면 턱에 막혀 기다리고, 다리는 꺼져 있다', () => { const r = run(nearPlate(0), 3); ok(r.s.blocked && !bridgeOn(C, r.s, 0) && r.s.x < C.plates[0].x0, `${r.s.x}`); });
test('9번 스위치: 어디서 뛰어도 발판에 내려앉아 켜지고, 빛의 다리로 건넌다', () => {
  for (const d of [0.03, 0.1, 0.2, 0.3, 0.38]) for (const i of [0, 1, 3]) { let done = false; const p = C.plates[i], r = run(nearPlate(i), 9, (t, s) => { const j = !done && s.onGround && p.x0 - s.x < d; if (j) done = true; return { jump: j || (s.onGround && s.blockedT > 0.05) }; }, s => s.x > p.bridge.x1 - 0.7); ok(r.ev.includes('switch') && !r.ev.includes('fall'), `${i} ${d} ${r.s.x}`); }
});
test('9번 빛의 다리: 시간이 지나면 꺼지고, 떨어져도 스위치 앞에서 다시 할 수 있다', () => {
  const p = C.plates[1], s0 = nearPlate(1), r = run(s0, 2, hop, s => s.plates[1].on), w = { ...r.s, plates: r.s.plates.map((q, i) => i === 1 ? { ...q, t: p.T - 0.05 } : q), x: p.bridge.x0 + 1, y: p.bridge.h, onGround: true, vy: 0 };
  const f = run(w, 2.5); ok(f.ev.includes('lightoff') && f.ev.includes('fall'), JSON.stringify(f.ev)); ok(f.s.x < p.x0 + 0.01, `${f.s.x}`);
  const g = run(f.s, 9, hop, s => s.x > p.bridge.x1 + 1); ok(g.s.x > p.bridge.x1, `${g.s.x}`);
});
test('9번 번개 질주: 빛의 다리에서 빨라지고, 끝에서 날아 다음 섬에 내린다', () => {
  for (const i of [1, 3]) for (const jump of [false, true]) { const p = C.plates[i], b = p.bridge, s0 = Object.assign(at(b.x0 + 0.1, b.h), { cleared: C.hazards.map(() => true) }); s0.plates[i] = { on: true, t: 0, k: 1, n: 1 }; ok(lightK(C, s0) > 1.5); const r = run(s0, 8, (t, s) => ({ jump: jump && s.onGround && b.x1 - s.x < 0.25 && s.x < b.x1 }), s => s.x > b.to - 0.05 && s.onGround); ok(r.ev.includes('dash') && !r.ev.includes('fall') && !r.ev.includes('bump'), `${i} ${r.s.x} ${r.ev}`); near(r.s.x, b.to, 0.1); near(r.s.y, groundHAt(C, r.s.x), 0.02); }
});
test('9번 찌릿 문: 스위치로 끊기 전에는 막고, 끊으면 지나간다', () => { const p = C.plates[2], a = Object.assign(at(p.x1 + 0.05, p.base)); const s1 = run(a, 3).s; ok(s1.x < p.fence, `${s1.x}`); const r = run(nearPlate(2), 5, hop, s => s.x > p.fence + 0.2); ok(r.ev.includes('cut') && r.s.x > p.fence, `${r.s.x}`); });
test('9번 전기 승강기: 올라서면 저절로 위층까지', () => { const l = C.lifts[0], r = run(at(l.x0 - 0.2, l.h0), 6, () => ({}), s => s.x > l.x1 + 0.2); near(r.s.y, l.h1, 0.02); });
test('9번 먹구름: 빛을 모으는 예고 다음에만 친다', () => { const s = { phase: 0 }; let seen = ''; for (let t = 0; t < STORM_T; t += 0.02) { const z = stormAt(s, t).state; if (!seen.endsWith(z)) seen += ' ' + z; } eq(seen.trim(), 'calm warn hit'); ok(STORM.warn >= 0.9 && STORM.calm > 2 * CAR.hw / CAR.v + 1); });
const dock = i => at(C.cars[i].x0 - 0.1, C.cars[i].h0);
test('9번 케이블카: 처음엔 꺼져 있고, 톡 하면 가고, 톡 하면 멈춘다', () => {
  const a = run(dock(0), 1.5).s; ok(a.car && !a.car.on); const x0 = a.x; const b = run(a, 1.2, t => ({ jump: t === 0 })).s; ok(b.car.on && b.x > x0 + 0.4, `${b.x - x0}`);
  const d = run(b, 1.5, t => ({ jump: t === 0 })).s, e = run(d, 1).s; ok(!d.car.on && Math.abs(e.x - d.x) < 0.02, `${e.x - d.x}`);
});
test('9번 케이블카: 아무것도 안 눌러도 저절로 켜져 건너편에 내린다. 다치지 않는다', () => C.cars.forEach((b, i) => { const r = run(dock(i), 45, () => ({}), s => s.cars[i].done && s.onGround); ok(r.s.cars[i].done && !r.ev.includes('bump') && !r.ev.includes('fall'), `${i} ${r.s.x}`); near(r.s.y, groundHAt(C, r.s.x), 0.02); }));
test('9번 케이블카: 번개가 칠 때 밑에 있으면 잠깐 정전됐다가 다시 간다', () => {
  const b = C.cars[0], z = b.storms[0], s0 = at(z.x, carY(b, z.x), { t: STORM_T - STORM.hit - 0.05 - z.phase, onGround: false, car: { i: 0, t: 1, v: 0, on: true, off: 0, zap: 0, hit: {} } });
  const r = run(s0, 0.6); ok(r.ev.includes('carzap') && r.s.car.zap > 0, `${r.ev}`); const x = r.s.x, q = run(r.s, CAR.zapT + 1); ok(q.s.x > x + 0.3 && !q.ev.includes('bump'), `${q.s.x - x}`);
});
test('9번 잘하는 봇: 끝까지, 부딪힘 1번 이하, 정전 없음, 번개 8개 이상', () => { const r = play(c9); window.__p9 = r; ok(r.done && r.bumps <= 1 && !r.ev.carzap && r.bolts >= 8, JSON.stringify(r)); });
test('9번 6살 봇 10번: 모두 끝까지, 평균 부딪힘 6번 이하', () => { const rs = Array.from({ length: 10 }, (_, i) => play(c9, { kid: true, seed: 11 + i * 7 })); window.__kid9 = rs; ok(rs.every(r => r.done), JSON.stringify(rs.find(r => !r.done))); const m = rs.reduce((a, r) => a + r.bumps, 0) / 10; ok(m <= 6, '평균 ' + m); });
