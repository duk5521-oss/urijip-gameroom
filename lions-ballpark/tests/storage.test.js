import { test, eq, ok } from './harness.js';
import { saveGame, loadGame, clearGame, getRecord, addResult, getPrefs, setPrefs, _setBackend } from '../storage.js';
import { newGame } from '../engine.js';

function mem() { const m = {}; return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
const thrower = { getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); }, removeItem() { throw new Error('막힘'); } };
const g = () => Object.assign(newGame({ innings: 5, starter: 'won' }), { inning: 2, half: 1, outs: 1, balls: 2, score: [1, 3], line: [[1, 0], [3, 0]], bases: [{ team: 1, idx: 2 }, null, null] });

test('저장 후 불러오기 → 같은 상태', () => { _setBackend(mem()); const s = g(); saveGame(s); eq(loadGame(), s); });
test('저장 없음 → null', () => { _setBackend(mem()); eq(loadGame(), null); });
test('깨진 JSON → null', () => { const b = mem(); _setBackend(b); b.m['lions.game'] = '{깨짐'; eq(loadGame(), null); });
test('v:2 → null', () => { _setBackend(mem()); saveGame({ ...g(), v: 2 }); eq(loadGame(), null); });
test('끝난 경기 → null', () => { _setBackend(mem()); saveGame({ ...g(), over: true }); eq(loadGame(), null); });
test('필수 필드 없음 → null', () => { const b = mem(); _setBackend(b); b.m['lions.game'] = JSON.stringify({ v: 1, inning: 2 }); eq(loadGame(), null); });
test('clearGame → null', () => { _setBackend(mem()); saveGame(g()); clearGame(); eq(loadGame(), null); });
test('setItem이 throw → saveGame은 예외 없이 끝남', () => { _setBackend(thrower); saveGame(g()); clearGame(); addResult(1, 2); setPrefs({ innings: 7, starter: 'won' }); });
test('getItem이 throw → loadGame null, getRecord 기본값', () => {
  _setBackend(thrower); eq(loadGame(), null); eq(getRecord(), { w: 0, l: 0, hr: 0 }); eq(getPrefs(), { innings: 3, starter: 'hurado' });
});
test('addResult 두 번 → 전적 누적', () => {
  _setBackend(mem()); addResult(1, 2); addResult(0, 1); eq(getRecord(), { w: 1, l: 1, hr: 3 });
});
test('설정 저장', () => { _setBackend(mem()); eq(getPrefs(), { innings: 3, starter: 'hurado' }); setPrefs({ innings: 7, starter: 'won' }); eq(getPrefs(), { innings: 7, starter: 'won' }); });
test('이상한 설정값은 기본값', () => { const b = mem(); _setBackend(b); b.m['lions.prefs'] = JSON.stringify({ innings: 4, starter: 'nobody' }); eq(getPrefs(), { innings: 3, starter: 'hurado' }); _setBackend(null); });

// 리뷰 #2: 모르는 투수나 모양이 깨진 저장은 버림
test('저장된 투수가 PITCHERS에 없으면 loadGame null', () => {
  const s = newGame({ innings: 3, starter: 'won' }); s.pitcher = 'oldpitcher'; saveGame(s); eq(loadGame(), null);
});
test('order 범위 밖이나 score 길이가 틀리면 loadGame null', () => {
  const a = newGame({ innings: 3, starter: 'won' }); a.order = [0, 12]; saveGame(a); eq(loadGame(), null);
  const b = newGame({ innings: 3, starter: 'won' }); b.score = [0]; saveGame(b); eq(loadGame(), null);
});
test('예전 저장(타석 기록 없음)도 이어 하기, 기록은 빈 채로', () => {
  _setBackend(mem()); const s = g(); delete s.pa; saveGame(s);
  const l = loadGame(); ok(l); eq(l.pa.length, 2); ok(l.pa.every(t => t.length === 9));
});
