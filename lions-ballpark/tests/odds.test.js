import { test, eq, ok, near } from './harness.js';
import { newGame, pitch, makeRng } from '../engine.js';
import { simulate } from './sim.js';

const fx = (v) => v.toFixed(3);
test('makeRng: 0 이상 1 미만, 같은 시드 같은 수열', () => {
  const a = makeRng(7), b = makeRng(7);
  for (let i = 0; i < 100; i++) { const x = a(); ok(x >= 0 && x < 1); eq(x, b()); }
});
test('같은 시드 → 같은 결과', () => {
  const s = newGame({ innings: 3, starter: 'won' });
  eq(pitch(s, 'curve', makeRng(42)), pitch(s, 'curve', makeRng(42)));
  const m = Object.assign(newGame({ innings: 3, starter: 'won' }), { half: 1, line: [[0], [0]] });
  eq(pitch(m, 'swing', makeRng(9)), pitch(m, 'swing', makeRng(9)));
});
test('pitch 이벤트가 맨 앞', () => {
  const r = pitch(newGame({}), 'fastball', makeRng(1));
  eq(r.events[0].t, 'pitch'); eq(r.events[0].kind, 'fastball');
});
function rates(choice, half, N = 2000) {
  const rng = makeRng(123); let miss = 0, inplay = 0, contact = 0, xbh = 0;
  const base = Object.assign(newGame({ innings: 3, starter: 'won' }), { half, line: [[0], [0]] });
  for (let i = 0; i < N; i++) {
    const r = pitch(base, choice, rng);
    if (r.events.some(e => e.t === 'call' && e.call === 'swingMiss')) miss++;
    if (r.events.some(e => e.t === 'contact')) { inplay++; contact++; }
    if (r.events.some(e => e.t === 'hit' && e.bases >= 2)) xbh++;
  }
  return { miss: miss / N, inplay: inplay / N, contact, xbh };
}
test('구종마다 결과 분포가 다름 (커브 헛스윙↑, 직구 인플레이↑)', () => {
  const c = rates('curve', 0), f = rates('fastball', 0);
  ok(c.miss > f.miss + 0.05, `커브 ${fx(c.miss)} 직구 ${fx(f.miss)}`);
  ok(f.inplay > c.inplay, `직구 ${fx(f.inplay)} 커브 ${fx(c.inplay)}`);
});
test('기다리기는 인플레이가 없음', () => { eq(rates('take', 1).contact, 0); });
test('번트는 장타 없음', () => { const b = rates('bunt', 1); eq(b.xbh, 0); ok(b.contact > 0); });

const R = {};
const sim = (k, o) => R[k] || (R[k] = simulate(o));
test('시뮬레이션 승률 (3회, 4000판, mixed/mixed) ≈ 0.66', () => {
  const r = sim('mm', { games: 4000, innings: 3, defense: 'mixed', offense: 'mixed', seed: 11 });
  near(r.winRate, 0.66, 0.04, `승률 ${fx(r.winRate)} 홈런 ${fx(r.homeHR)}/${fx(r.awayHR)} 득점 ${r.avgRuns.map(fx)}`);
});
test('시뮬레이션 승률 (random/random) 0.62~0.70', () => {
  const r = sim('rr', { games: 4000, innings: 3, defense: 'random', offense: 'random', seed: 12 });
  ok(r.winRate >= 0.62 && r.winRate <= 0.70, `승률 ${fx(r.winRate)} 득점 ${r.avgRuns.map(fx)}`);
});
test('한 버튼만 고집해도 0.50~0.80', () => {
  const bad = [], all = [];
  for (const d of ['fastball', 'slider', 'curve', 'changeup']) {
    const r = simulate({ games: 2000, innings: 3, defense: d, offense: 'mixed', seed: 21 });
    all.push(`${d} ${fx(r.winRate)}`); if (r.winRate < 0.5 || r.winRate > 0.8) bad.push(d);
  }
  for (const o of ['swing', 'take', 'bunt']) {
    const r = simulate({ games: 2000, innings: 3, defense: 'mixed', offense: o, seed: 22 });
    all.push(`${o} ${fx(r.winRate)}`); if (r.winRate < 0.5 || r.winRate > 0.8) bad.push(o);
  }
  ok(!bad.length, all.join(', '));
});
test('삼성 홈런 평균 3회 경기 1.0~1.4, 원정 홈런 < 삼성', () => {
  const r = sim('mm', { games: 4000, innings: 3, defense: 'mixed', offense: 'mixed', seed: 11 });
  ok(r.homeHR >= 1.0 && r.homeHR <= 1.4 && r.awayHR < r.homeHR, `삼성 ${fx(r.homeHR)} 원정 ${fx(r.awayHR)}`);
});
test('9회 경기 한 판 평균 득점 합 4~14', () => {
  const r = simulate({ games: 600, innings: 9, seed: 31 });
  const t = r.avgRuns[0] + r.avgRuns[1];
  ok(t >= 4 && t <= 14, `합 ${fx(t)}`);
});
test('7회 경기도 승률 0.60~0.72', () => {
  const r = simulate({ games: 1500, innings: 7, seed: 41 });
  ok(r.winRate >= 0.60 && r.winRate <= 0.72, `승률 ${fx(r.winRate)}`);
});
