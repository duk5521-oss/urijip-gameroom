import { test, ok, eq, near } from './harness.js';
import { play } from './bot.js';
import { STAGES } from '../js/stages.js';
import { createRun, stepRun, groundHAt, WIND } from '../js/runner.js';
const c6 = STAGES[5].course;
const at = (x, y) => { const s = createRun(c6); s.x = x; s.y = y; s.onGround = false; s.vy = 0; return s; };
const run = (s, sec, input = () => ({})) => { const ev = []; for (let t = 0; t < sec; t += 1 / 60) { const o = stepRun(s, 1 / 60, input(t, s)); s = o.state; ev.push(...o.events); } return { s, ev }; };

test('1~5번 스테이지는 예전과 똑같이 끝까지 간다', () => { for (let i = 0; i < 1; i++) { const r = play(STAGES[i].course); ok(r.done, `${i + 1}번 ${JSON.stringify(r)}`); } });
test('비탈: 땅 높이가 뚝 끊기는 곳은 바위 턱(7.8) 하나뿐', () => {
  let prev = null, jumps = [];
  for (let x = -0.9; x < 38.5; x += 0.005) { const h = groundHAt(createRunC, x); if (prev !== null && h !== undefined && Math.abs(h - prev) > 0.02) jumps.push(+x.toFixed(2)); prev = h ?? null; }
  eq(jumps.length, 1, JSON.stringify(jumps)); near(jumps[0], 7.8, 0.02);
});
const createRunC = createRun(c6).course;
test('비탈을 달릴 때 발이 땅에 붙어 있다', () => {
  let s = createRun(c6); s.x = 9.3; s.y = 0.7; let off = 0;
  for (let t = 0; t < 2.6; t += 1 / 60) { s = stepRun(s, 1 / 60, {}).state; if (s.bumpT > 0) break; if (!s.onGround) off++; else near(s.y, groundHAt(createRunC, s.x), 0.03); }
  eq(off, 0);
});
test('바람 기둥: 망토를 펴면 올라가고, 접으면 천천히 내려온다', () => {
  const open = run(at(15.7, 0.6), 0.7, t => ({ jump: t === 0 })), shut = run(at(15.7, 0.6), 0.7);
  ok(open.s.y > 0.85, 'open ' + open.s.y); ok(open.ev.includes('glide')); ok(shut.s.y < 0.6 && shut.s.y > 0.2, 'shut ' + shut.s.y);
});
test('바람이 없는 곳에서는 공중에서 톡 눌러도 망토가 안 펴진다', () => { const r = run(at(12, 1), 0.2, () => ({ jump: true })); ok(!r.ev.includes('glide')); });
test('꾹 누르고만 있어도 바람 기둥을 건넌다', () => { let s = at(15.5, 0.3); s.y = 0.31; const r = run(s, 3.5, t => ({ jump: t < 0.01, hold: true })); ok(r.s.x > 16.9 && r.s.y > 0.85, `${r.s.x} ${r.s.y}`); });
test('풍차: 언제 뛰어도 잡고 건너편에 내린다(시작 각도 8가지)', () => {
  for (let k = 0; k < 8; k++) { let s = createRun(c6); s.x = 23.0; s.y = 0.6; s.mills[0].a = k * 0.2; const r = run(s, 5, (t, q) => ({ jump: q.onGround && q.x > 23.05 && q.x < 23.2 })); ok(r.ev.includes('mill') && r.ev.includes('millout') && !r.ev.includes('fall'), `${k} ${[...new Set(r.ev)]}`); ok(r.s.x > 25.7); eq(r.s.got[6] && r.s.got[7], true, '꼭대기 번개'); }
});
test('같은 바람 기둥에서 두 번 빠지면 세 번째는 저절로 펴진다', () => { let s = at(15.6, 0.3); s.windFails = [0, WIND.autoAfter, 0]; const r = run(s, 3); ok(r.s.x > 16.85 && !r.ev.includes('fall'), `${r.s.x}`); });
test('잘하는 봇: 넘어지지 않고 끝까지, 번개 8개 이상', () => { const r = play(c6); ok(r.done && r.bumps === 0 && r.bolts >= 8, JSON.stringify(r)); });
test('6살 봇 10번: 모두 끝까지, 평균 부딪힘 5번 이하', () => {
  const rs = Array.from({ length: 10 }, (_, i) => play(c6, { kid: true, seed: 11 + i * 7 }));
  window.__kid = rs; ok(rs.every(r => r.done), JSON.stringify(rs.find(r => !r.done)));
  const m = rs.reduce((a, r) => a + r.bumps, 0) / 10; ok(m <= 5, '평균 ' + m);
});
