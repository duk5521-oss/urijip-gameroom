import { test, ok, eq } from './harness.js';
import { createHeroAnim, airFrame, hopFrame, F, STRIDE } from '../js/hero-anim.js';
import { createRun, stepRun, JUMP_V } from '../js/runner.js';
import { STAGES } from '../js/stages.js';
test('달리기는 간 거리만큼 8장이 차례로 넘어간다', () => {
  const h = createHeroAnim(), seen = []; let x = 0;
  for (let i = 0; i < 80; i++) { h.step(1 / 60, { x: x += STRIDE / 80, vy: 0, onGround: true, bumpT: 0, glideT: 0, t: i / 60 }); if (seen[seen.length - 1] !== h.state.frame) seen.push(h.state.frame); }
  eq(seen.slice(0, 8), [0, 1, 2, 3, 4, 5, 6, 7]);
});
test('점프: 박차기, 솟기, 꼭대기, 떨어지기, 착지 순서로 이어진다', () => {
  let st = createRun(STAGES[0].course); const h = createHeroAnim(), seq = []; let q = 0;
  for (let i = 0; i < 90; i++) { const r = stepRun(st, 1 / 60, { jump: i === 10 }); st = r.state; h.step(1 / 60, st); q = Math.max(q, h.state.q); if (i >= 10 && seq[seq.length - 1] !== h.state.frame) seq.push(h.state.frame); }
  eq(seq.slice(0, 6), [F.off, F.rise, F.top, F.drop, F.fall, F.up]); ok(q > 0.03 && q <= 0.17, '착지 눌림 ' + q); ok(Math.abs(h.state.q) < 0.02, '눌림이 돌아옴 ' + h.state.q);
});
test('모든 자세 값이 정해진 범위 안에 있다(튀는 프레임 없음)', () => {
  for (const s of STAGES.filter(s => s.gate)) { let st = createRun(s.course); const h = createHeroAnim(); let pr = 0; for (let i = 0; i < 1500; i++) { st = stepRun(st, 1 / 60, { jump: i % 47 === 0, hold: i % 90 < 30 }).state; h.step(1 / 60, st); const a = h.state; ok(Number.isFinite(a.q + a.rot + a.phase) && a.frame >= 0 && a.frame < 16, s.id); ok(Math.abs(a.rot - pr) < 0.09, '기울기가 튐 ' + (a.rot - pr)); pr = a.rot; } }
});
test('관문 폴짝은 웅크림에서 시작해 착지로 끝난다', () => { eq(hopFrame(0), F.crouch); eq(hopFrame(1), F.land); eq(airFrame(JUMP_V, 0), F.off); });
