// 기기 저장(localStorage). 모든 접근은 try/catch — 막혀 있으면 조용히 기본값.
import { STARTERS, PITCHERS } from './data.js';
import { emptyPA } from './engine.js';

const K = { game: 'lions.game', record: 'lions.record', prefs: 'lions.prefs' };
let backend = null;
export function _setBackend(b) { backend = b; }
function store() { if (backend) return backend; try { return window.localStorage; } catch { return null; } }
function get(k) { try { const st = store(); return st ? st.getItem(k) : null; } catch { return null; } }
function set(k, v) { try { const st = store(); if (st) st.setItem(k, v); } catch { /* 저장 못 함 */ } }
function del(k) { try { const st = store(); if (st) st.removeItem(k); } catch { /* 무시 */ } }
function getJSON(k) { const v = get(k); if (v == null) return null; try { return JSON.parse(v); } catch { return null; } }

const NEED = ['innings', 'inning', 'half', 'outs', 'balls', 'strikes', 'bases', 'score', 'line', 'hits', 'hr', 'order', 'pitcher'];
export function saveGame(s) { set(K.game, JSON.stringify(s)); }
export function loadGame() {
  const s = getJSON(K.game);
  if (!s || typeof s !== 'object' || s.v !== 1 || s.over) return null;
  if (!NEED.every(k => k in s)) return null;
  if (!Array.isArray(s.bases) || s.bases.length !== 3 || !Array.isArray(s.line) || s.line.length !== 2) return null;
  // 선수 명단이 바뀌었거나 모양이 깨진 저장은 버린다(이어 하기에서 멈추지 않게)
  if (!PITCHERS[s.pitcher]) return null;
  const pair = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);
  if (!pair(s.score) || !pair(s.hits) || !pair(s.hr) || !Array.isArray(s.order) || s.order.length !== 2) return null;
  if (!s.order.every(n => Number.isInteger(n) && n >= 0 && n <= 8) || !s.line.every(Array.isArray)) return null;
  const okPA = Array.isArray(s.pa) && s.pa.length === 2 && s.pa.every(t => Array.isArray(t) && t.length === 9 && t.every(Array.isArray));
  if (!okPA) s.pa = emptyPA();   // 예전 저장엔 타석 기록이 없다
  return s;
}
export function clearGame() { del(K.game); }

export function getRecord() {
  const r = getJSON(K.record) || {};
  const n = x => (Number.isFinite(x) && x >= 0 ? x : 0);
  return { w: n(r.w), l: n(r.l), hr: n(r.hr) };
}
export function addResult(winner, samsungHR) {
  const r = getRecord();
  if (winner === 1) r.w++; else r.l++;
  r.hr += samsungHR || 0;
  set(K.record, JSON.stringify(r));
}

export function getPrefs() {
  const p = getJSON(K.prefs) || {};
  return { innings: [3, 5, 7, 9].includes(p.innings) ? p.innings : 3, starter: STARTERS.includes(p.starter) ? p.starter : 'hurado' };
}
export function setPrefs(p) { set(K.prefs, JSON.stringify({ innings: p.innings, starter: p.starter })); }
