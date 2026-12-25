// 1~5번 코스: 땅 높이가 뚝 떨어지지 않고, 봇이 끝까지 갈 수 있음
import { test, eq, ok } from './harness.js';
import { STAGES } from '../js/stages.js';
import { groundHAt, createRun } from '../js/runner.js';
import { play } from './bot.js';
for (const s of STAGES.slice(0, 5)) {
  test(`${s.id}번 코스: 이어진 땅에서 아래로 뚝 떨어지는 곳이 없음`, () => {
    const c = createRun(s.course).course, bad = []; let prev = null;
    for (let x = -0.9; x < c.gateX; x += 0.01) { const h = groundHAt(c, x); if (prev !== null && h !== undefined && prev - h > 0.06 && !(c.seesaw && Math.abs(x - c.seesaw.x0) < 0.05) && !(c.bridge && Math.abs(x - c.bridge.x1) < 0.1)) bad.push(x.toFixed(2)); prev = h ?? null; }
    eq(bad.join(' '), '');
  });
  test(`${s.id}번 코스: 봇이 끝까지 감`, () => { const r = play(s.course, { limit: 150 }); ok(r.done, `멈춘 곳 ${r.x}, 부딪힘 ${r.bumps}, 빠짐 ${r.falls}`); });
}
