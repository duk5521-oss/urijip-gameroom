// 라이온즈 야구장 규칙 엔진 — DOM 없음. 상태를 받아 새 상태와 이벤트 목록을 돌려준다.
// 팀 번호: 0 = 원정, 1 = 삼성(홈). half 0 = 초(원정 공격), half 1 = 말(삼성 공격).
import { CLOSER } from './data.js';

export function newGame({ innings = 3, starter = 'hurado' } = {}) {
  return {
    v: 1, innings, inning: 1, half: 0, outs: 0, balls: 0, strikes: 0,
    bases: [null, null, null], score: [0, 0], line: [[0], []], hits: [0, 0], hr: [0, 0],
    order: [0, 0], pitcher: starter, closerIn: false, over: false, winner: null, walkoff: false,
  };
}

export const battingTeam = s => s.half;
export const currentBatter = s => ({ team: s.half, idx: s.order[s.half] });

export function canSteal(s) {
  if (s.over || s.half !== 1) return false;
  return stealFrom(s) !== 0;
}
// 앞 주자 우선: 2루 주자(3루 빔) → 1루 주자(2루 빔). 없으면 0
function stealFrom(s) {
  const [b1, b2, b3] = s.bases;
  if (b2 && !b3) return 2;
  if (b1 && !b2) return 1;
  return 0;
}

const clone = s => structuredClone(s);
const done = (s, events) => ({ state: s, events });

// 득점 기록
function addRuns(s, n, ev) {
  if (!n) return;
  const t = s.half;
  s.score[t] += n;
  s.line[t][s.inning - 1] += n;
  ev.push({ t: 'score', team: t, n });
}

// 주자 이동. moves: 각 베이스(1~3)의 주자가 몇 베이스 가는지, batter: 타자가 가는 베이스(0이면 안 나감)
// 이동은 3루 주자부터 처리한다.
function advance(s, moves, batterTo, ev) {
  const nb = [null, null, null];
  let runs = 0;
  for (let b = 3; b >= 1; b--) {
    const r = s.bases[b - 1];
    if (!r) continue;
    const to = Math.min(4, b + (moves[b] || 0));
    if (to !== b) ev.push({ t: 'run', runner: r, from: b, to });
    if (to === 4) runs++; else nb[to - 1] = r;
  }
  if (batterTo) {
    const r = { team: s.half, idx: s.order[s.half] };
    ev.push({ t: 'run', runner: r, from: 0, to: batterTo });
    if (batterTo === 4) runs++; else nb[batterTo - 1] = r;
  }
  s.bases = nb;
  addRuns(s, runs, ev);
  return runs;
}

// 밀려나는 주자만 한 베이스씩(볼넷·몸에 맞는 공)
function forceMoves(s) {
  const m = { 1: 0, 2: 0, 3: 0 };
  if (s.bases[0]) { m[1] = 1; if (s.bases[1]) { m[2] = 1; if (s.bases[2]) m[3] = 1; } }
  return m;
}

const isWalkoff = s => s.half === 1 && s.inning >= s.innings && s.score[1] > s.score[0];

function gameOver(s, winner, walkoff, ev) {
  s.over = true; s.winner = winner; s.walkoff = walkoff;
  s.balls = 0; s.strikes = 0;
  ev.push({ t: 'gameOver', winner, walkoff });
}

// 한 타석이 끝난 뒤(또는 도루 아웃 뒤) 정리: 끝내기 → 3아웃 → 다음 타자
function afterPlay(s, ev, paEnded) {
  if (isWalkoff(s)) { if (paEnded) s.order[1] = (s.order[1] + 1) % 9; gameOver(s, 1, true, ev); return; }
  if (paEnded) { s.order[s.half] = (s.order[s.half] + 1) % 9; s.balls = 0; s.strikes = 0; }
  if (s.outs >= 3) { sideChange(s, ev); return; }
  if (paEnded) ev.push({ t: 'batter', team: s.half, idx: s.order[s.half] });
}

function sideChange(s, ev) {
  s.outs = 0; s.balls = 0; s.strikes = 0; s.bases = [null, null, null];
  const last = s.inning >= s.innings;
  if (s.half === 0) {
    if (last && s.score[1] > s.score[0]) { gameOver(s, 1, false, ev); return; }
    s.half = 1;
    s.line[1][s.inning - 1] = 0;
  } else {
    if (last && s.score[0] !== s.score[1]) { gameOver(s, s.score[0] > s.score[1] ? 0 : 1, false, ev); return; }
    s.inning++; s.half = 0;
    s.line[0][s.inning - 1] = 0;
  }
  ev.push({ t: 'side', inning: s.inning, half: s.half });
  if (s.half === 0 && s.inning === s.innings && s.score[1] > s.score[0] && !s.closerIn) {
    s.closerIn = true; s.pitcher = CLOSER;
    ev.push({ t: 'closer', id: CLOSER });
  }
  ev.push({ t: 'batter', team: s.half, idx: s.order[s.half] });
}

// 투구 판정 하나(볼·스트라이크·헛스윙·파울·번트 파울·몸에 맞는 공)
export function applyCall(s0, call) {
  if (s0.over) return done(s0, []);
  const s = clone(s0), ev = [];
  if (call === 'hbp') {
    ev.push({ t: 'hbp' });
    advance(s, forceMoves(s), 1, ev);
    afterPlay(s, ev, true);
    return done(s, ev);
  }
  ev.push({ t: 'call', call });
  if (call === 'ball') {
    s.balls++;
    if (s.balls >= 4) {
      ev.push({ t: 'walk' });
      advance(s, forceMoves(s), 1, ev);
      afterPlay(s, ev, true);
    }
    return done(s, ev);
  }
  if (call === 'foul') { if (s.strikes < 2) s.strikes++; return done(s, ev); }
  // strike, swingMiss, buntFoul — 세 번째 스트라이크면 삼진
  s.strikes++;
  if (s.strikes >= 3) {
    ev.push({ t: 'strikeout', looking: call === 'strike' });
    s.outs++;
    afterPlay(s, ev, true);
  }
  return done(s, ev);
}

// 공이 앞으로 굴러가거나 날아간 결과
export function applyInPlay(s0, play) {
  if (s0.over) return done(s0, []);
  const s = clone(s0), ev = [];
  const { type, pos, hit } = play;
  ev.push({ t: 'contact', type, pos, hit });
  ev.push({ t: 'field', pos });
  if (hit >= 1) {
    const grand = hit === 4 && s.bases.every(Boolean);
    s.hits[s.half]++;
    if (hit === 4) s.hr[s.half]++;
    ev.push({ t: 'hit', bases: hit, grand });
    let moves;
    if (type === 'bunt') moves = { 1: 1, 2: 1, 3: 1 };
    else if (hit === 1) moves = { 1: 1, 2: 2, 3: 1 };
    else if (hit === 2) moves = { 1: 2, 2: 2, 3: 1 };
    else moves = { 1: 3, 2: 2, 3: 1 };
    advance(s, moves, hit, ev);
    afterPlay(s, ev, true);
    return done(s, ev);
  }
  // 아웃
  if (type === 'ground') {
    if (s.outs < 2 && s.bases[0]) {
      ev.push({ t: 'throw', from: pos, to: '2B' }, { t: 'throw', from: pos === 4 ? 6 : 4, to: '1B' });
      ev.push({ t: 'out', how: 'dp', pos });
      s.bases[0] = null; s.outs += 2;
    } else {
      ev.push({ t: 'throw', from: pos, to: '1B' });
      ev.push({ t: 'out', how: 'ground', pos });
      s.outs++;
    }
  } else if (type === 'bunt') {
    ev.push({ t: 'throw', from: pos, to: '1B' });
    const sac = s.outs < 2 && s.bases.some(Boolean);
    ev.push({ t: 'out', how: sac ? 'sacBunt' : 'ground', pos });
    s.outs++;
    if (sac) advance(s, { 1: 1, 2: 1, 3: 1 }, 0, ev);
  } else if (type === 'fly' && s.outs < 2 && s.bases[2]) {
    ev.push({ t: 'out', how: 'sacFly', pos });
    s.outs++;
    ev.push({ t: 'throw', from: pos, to: 'H' });
    advance(s, { 3: 1 }, 0, ev);
  } else {
    ev.push({ t: 'out', how: type, pos });
    s.outs++;
  }
  afterPlay(s, ev, true);
  return done(s, ev);
}

// 도루(삼성 공격 때만)
export function applySteal(s0, ok) {
  if (!canSteal(s0)) return done(s0, []);
  const s = clone(s0), ev = [];
  const from = stealFrom(s);
  const r = s.bases[from - 1];
  ev.push({ t: 'steal', from, ok });
  ev.push({ t: 'throw', from: 2, to: from === 1 ? '2B' : '3B' });
  s.bases[from - 1] = null;
  if (ok) {
    s.bases[from] = r;
    ev.push({ t: 'run', runner: r, from, to: from + 1 });
  } else {
    ev.push({ t: 'out', how: 'caught', pos: from === 1 ? 6 : 5 });
    s.outs++;
  }
  afterPlay(s, ev, false);
  return done(s, ev);
}
