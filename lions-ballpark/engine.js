// 라이온즈 야구장 규칙 엔진 — DOM 없음. 상태를 받아 새 상태와 이벤트 목록을 돌려준다.
// 팀 번호: 0 = 원정, 1 = 삼성(홈). half 0 = 초(원정 공격), half 1 = 말(삼성 공격).
import { CLOSER, ODDS, PLAYERS, LINEUP, PITCHERS, AWAY } from './data.js';

export function newGame({ innings = 3, starter = 'hurado' } = {}) {
  return {
    v: 1, innings, inning: 1, half: 0, outs: 0, balls: 0, strikes: 0,
    bases: [null, null, null], score: [0, 0], line: [[0], []], hits: [0, 0], hr: [0, 0],
    order: [0, 0], pitcher: starter, closerIn: false, over: false, winner: null, walkoff: false,
    pa: emptyPA(),   // 이번 경기 타석 기록: pa[팀][타순] = ['안타', '삼진', ...]
  };
}
export const emptyPA = () => [0, 1].map(() => Array.from({ length: 9 }, () => []));

// 한 타석의 결과를 짧은 말로
const OUT_WORD = { ground: '땅볼', fly: '뜬공', line: '직선타', bunt: '땅볼' };
function paLabel(ev) {
  const f = t => ev.find(e => e.t === t);
  const hit = f('hit'), c = f('contact'), out = f('out');
  if (hit) return hit.bases === 4 ? '홈런' : hit.bases > 1 ? `${hit.bases}루타` : c && c.type === 'bunt' ? '번트 안타' : '안타';
  if (f('strikeout')) return '삼진';
  if (f('walk')) return '볼넷';
  if (f('hbp')) return '몸에 맞는 공';
  if (out && out.how === 'dp') return '병살';
  if (out && out.how === 'sacFly') return '희생 플라이';
  if (out && out.how === 'sacBunt') return '희생 번트';
  return c ? OUT_WORD[c.type] || '아웃' : '아웃';
}
function recordPA(s, ev) {
  const t = s.half, i = s.order[t], pa = s.pa || emptyPA();
  s.pa = pa.map((team, k) => (k === t ? team.map((x, j) => (j === i ? [...x, paLabel(ev)] : x)) : team));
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

// 빠른 복사(상태는 숫자·문자열·배열·작은 객체뿐)
const clone = s => ({
  ...s, bases: s.bases.map(r => r && { ...r }), score: [...s.score], line: [s.line[0].slice(), s.line[1].slice()],
  hits: [...s.hits], hr: [...s.hr], order: [...s.order],
});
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
  if (paEnded) recordPA(s, ev);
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
    // 1루 주자·2아웃 미만: 병살(dp) / 2루 포스 아웃, 타자 1루(force) / 1루 아웃, 주자 진루(first)
    const gp = play.gp || 'dp';
    if (s.outs < 2 && s.bases[0] && gp === 'force') {
      const m = forceMoves(s);
      ev.push({ t: 'throw', from: pos, to: '2B' }, { t: 'out', how: 'force', pos });
      s.bases[0] = null; s.outs++;
      advance(s, { 2: m[2], 3: m[3] }, 1, ev);
    } else if (s.outs < 2 && s.bases[0] && gp === 'first') {
      // 1루에서 타자만 아웃, 주자들은 모두 한 베이스씩
      ev.push({ t: 'throw', from: pos, to: '1B' }, { t: 'out', how: 'ground', pos });
      s.outs++;
      advance(s, { 1: 1, 2: 1, 3: 1 }, 0, ev);
    } else if (s.outs < 2 && s.bases[0]) {
      ev.push({ t: 'throw', from: pos, to: '2B' }, { t: 'throw', from: pos === 4 ? 6 : 4, to: '1B' });
      ev.push({ t: 'out', how: 'dp', pos });
      s.bases[0] = null; s.outs += 2;
      if (s.outs < 3) advance(s, { 2: 1, 3: 1 }, 0, ev);   // 병살 사이에 다른 주자는 한 베이스(3루 주자 홈인)
    } else {
      ev.push({ t: 'throw', from: pos, to: '1B' });
      ev.push({ t: 'out', how: 'ground', pos });
      s.outs++;
      // 1루가 비었으면: 2·3루 주자가 한 베이스 가거나(진루 굴림) 그대로 멈춘다(dp 굴림). 3아웃이면 의미 없음.
      if (s.outs < 3 && gp !== 'dp') advance(s, { 1: 1, 2: 1, 3: 1 }, 0, ev);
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
// call: 주자가 뛰는 동안 타자가 그냥 본 공의 판정('ball' | 'strike'). 없으면 판정 없이 도루만.
export function applySteal(s0, ok, call) {
  if (!canSteal(s0)) return done(s0, []);
  const s = clone(s0), ev = [];
  const from = stealFrom(s);
  const r = s.bases[from - 1];
  let paEnded = false;
  if (call) {
    ev.push({ t: 'call', call });
    if (call === 'ball' && ++s.balls >= 4) {
      paEnded = true;
      ev.push({ t: 'walk' });
      const forced = from === 1 || !!s.bases[0];
      advance(s, forceMoves(s), 1, ev);
      if (forced) { afterPlay(s, ev, true); return done(s, ev); }   // 볼넷으로 밀려 가니 송구할 필요 없음
    } else if (call === 'strike' && ++s.strikes >= 3) {
      paEnded = true;
      ev.push({ t: 'strikeout', looking: true });
      s.outs++;
      if (s.outs >= 3) { afterPlay(s, ev, true); return done(s, ev); }
    }
  }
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
  afterPlay(s, ev, paEnded);
  return done(s, ev);
}

// ---------------- 랜덤 투구 ----------------
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const KINDS = ['fastball', 'slider', 'curve', 'changeup'];
function pickW(rng, obj) {
  const keys = Object.keys(obj); let x = rng() * keys.reduce((a, k) => a + obj[k], 0);
  for (const k of keys) { x -= obj[k]; if (x < 0) return k; }
  return keys[keys.length - 1];
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

function batterOf(s) {
  const idx = s.order[s.half];
  return s.half === 1 ? PLAYERS[LINEUP[idx]] : AWAY.batters[idx];
}
function pitcherOf(s) { return s.half === 0 ? PITCHERS[s.pitcher] : AWAY.pitcher; }

const OUT_POS = { ground: [[6, 26], [4, 22], [5, 20], [3, 14], [1, 8], [2, 2]], fly: [[8, 30], [7, 25], [9, 25], [6, 7], [4, 7], [5, 6]], line: [[6, 16], [4, 14], [5, 12], [8, 18], [7, 14], [9, 14], [3, 8], [1, 4]] };
const HIT_POS = [[7, 1], [8, 1], [9, 1]];
const pickPos = (rng, list) => { let x = rng() * list.reduce((a, p) => a + p[1], 0); for (const [p, w] of list) { x -= w; if (x < 0) return p; } return list[0][0]; };

// 인플레이 타구 결과
function batted(s, rng, k, bat, pit) {
  const B = ODDS.batted, T = s.half === 1 ? ODDS.team.home : ODDS.team.away;
  const pHit = clamp(B.hit + k.hitMod + T.hit + B.con * (bat.con - 3) - B.stuff * (pit.stuff - 3), 0.12, 0.55);
  const u = rng();
  const type = u < k.gb ? 'ground' : u < k.gb + k.fb ? 'fly' : 'line';
  if (rng() < pHit) {
    const pHr = clamp(B.hr * k.power * T.hr * (1 + B.powHr * (bat.pow - 3)), 0.01, 0.6);
    const p3 = B.triple * (1 + 0.4 * (bat.spd - 3));
    const p2 = B.double * (1 + 0.15 * (bat.pow - 3));
    const v = rng();
    let hit = 1;
    if (v < pHr) hit = 4; else if (v < pHr + p3) hit = 3; else if (v < pHr + p3 + p2) hit = 2;
    const t = hit === 4 ? 'fly' : hit >= 2 && type === 'ground' ? 'line' : type;
    return applyInPlay(s, { type: t, pos: pickPos(rng, HIT_POS), hit });
  }
  let gp;
  if (type === 'ground' && s.outs < 2 && s.bases[0]) { const g = rng(); gp = g < ODDS.groundDP.dp ? 'dp' : g < ODDS.groundDP.dp + ODDS.groundDP.force ? 'force' : 'first'; }
  return applyInPlay(s, { type, pos: pickPos(rng, OUT_POS[type]), hit: 0, gp });
}

function joinEv(head, r) { return { state: r.state, events: [head, ...r.events] }; }

// 한 구 던지기. 초: choice = 구종(삼성 투수). 말: choice = 'swing'|'take'|'bunt'(삼성 타자)
export function pitch(s, choice, rng) {
  if (s.over) return done(s, []);
  const bat = batterOf(s), pit = pitcherOf(s);
  const kind = s.half === 0 ? choice : pickW(rng, ODDS.awayMix);
  const k = ODDS.defense[kind];
  const zone = rng() < clamp(k.zone + 0.03 * (pit.control - 3), 0.2, 0.85);
  const head = { t: 'pitch', kind, zone };
  // 타자의 행동
  let act;
  if (s.half === 0) {
    const two = s.strikes === 2 ? ODDS.countSwing : 0;
    const p = zone ? k.swingZone + two : k.swingOut * (1 - 0.12 * (bat.eye - 3)) + two;
    act = rng() < p ? 'swing' : 'take';
  } else act = choice;

  if (act === 'take') {
    if (zone) return joinEv(head, applyCall(s, 'strike'));
    if (rng() < k.hbp) return joinEv(head, applyCall(s, 'hbp'));
    return joinEv(head, applyCall(s, 'ball'));
  }
  if (act === 'bunt') {
    const O = ODDS.offense.bunt;
    if (!zone && rng() < O.pullBack) return joinEv(head, applyCall(s, rng() < k.hbp ? 'hbp' : 'ball'));
    if (rng() >= (zone ? O.contactZone : O.contactOut)) return joinEv(head, applyCall(s, 'swingMiss'));
    if (rng() < O.foulShare) return joinEv(head, applyCall(s, 'buntFoul'));
    const hit = rng() < O.hit + O.spdHit * (bat.spd - 3) ? 1 : 0;
    const pos = pickPos(rng, [[1, 35], [5, 35], [3, 25], [2, 5]]);
    return joinEv(head, applyInPlay(s, { type: 'bunt', pos, hit }));
  }
  // 스윙
  const chase = s.half === 1 && !zone ? ODDS.offense.swing.chase : 0;
  const pc = clamp((zone ? k.contactZone : k.contactOut) + chase + 0.03 * (bat.con - 3) - 0.03 * (pit.stuff - 3), 0.15, 0.97);
  if (rng() >= pc) return joinEv(head, applyCall(s, 'swingMiss'));
  if (rng() < k.foulShare) return joinEv(head, applyCall(s, 'foul'));
  return joinEv(head, batted(s, rng, k, bat, pit));
}

// 도루 시도(빠른 주자일수록 성공)
export function steal(s, rng) {
  if (!canSteal(s)) return done(s, []);
  const from = stealFrom(s);
  const r = s.bases[from - 1];
  const spd = PLAYERS[LINEUP[r.idx]].spd;
  const S = ODDS.steal;
  const p = clamp(S.base + S.spd * (spd - 3) + (from === 2 ? S.third : 0), 0.15, 0.92);
  // 투수가 던지는 동안 뛴다. 타자는 공을 그냥 본다(존에 들어오면 스트라이크).
  const pit = pitcherOf(s), kind = pickW(rng, ODDS.awayMix);
  const zone = rng() < clamp(ODDS.defense[kind].zone + 0.03 * (pit.control - 3), 0.2, 0.85);
  return joinEv({ t: 'pitch', kind, zone }, applySteal(s, rng() < p, zone ? 'strike' : 'ball'));
}
