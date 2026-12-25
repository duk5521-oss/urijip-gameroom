import { test, ok, eq } from './harness.js';
import { loadProgress, saveProgress, addStar, recordBolts, allCleared, STAGE_COUNT, PROGRESS_KEY } from '../js/progress.js';
const mem = v => { const m = { [PROGRESS_KEY]: v }; return { getItem: k => m[k] ?? null, setItem: (k, x) => (m[k] = x) }; };
test('예전 5개짜리 별과 번개 기록을 그대로 이어받는다', () => {
  const p = loadProgress(mem(JSON.stringify({ stars: [true, false, true, true, true], bolts: [10, 3, 0, 7, 9] })));
  eq(p.stars.length, STAGE_COUNT); eq(p.stars.slice(0, 6), [true, false, true, true, true, false]); eq(p.bolts.slice(0, 6), [10, 3, 0, 7, 9, 0]);
});
test('6번 별을 저장했다가 다시 읽는다', () => { const s = mem(null); saveProgress(s, recordBolts(addStar(loadProgress(s), 5), 5, 8)); const p = loadProgress(s); eq(p.stars[5], true); eq(p.bolts[5], 8); });
test('망가진 기록이면 빈 기록으로', () => { eq(loadProgress(mem('{깨짐')).stars.length, STAGE_COUNT); eq(loadProgress(mem('null')).bolts[0], 0); });
test('1장만 다 깼는지 따로 볼 수 있다', () => { let p = loadProgress(mem(null)); for (let i = 0; i < 5; i++) p = addStar(p, i); ok(allCleared(p, 0, 4)); ok(!allCleared(p, 5, 9)); ok(!allCleared(p)); });
