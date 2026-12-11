// 판 배치 점검용 시뮬레이션. 브라우저에서 import해서 쓴다(게임은 이 파일을 쓰지 않음).
//   const s = await import('./tools/sim.js'); s.report(board)
import { takeTurn } from '../js/rules.js';
import { rollFace } from '../js/dice.js';
import { LAST, isTrap } from '../js/board.js';

const mulberry = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const special = (b, n) => !!(b.LINKS[n] || b.ITEMS[n] || b.EVENTS[n]);

// 게임 n판을 돌려 길이와 '꼬임'을 센다
export function simulate(board, { games = 20000, players = 3, seed = 7 } = {}) {
  const rng = mulberry(seed);
  const len = [], idle = {}, waste = {}, revisit = {}, hits = {};
  let turnsAll = 0;
  for (let g = 0; g < games; g++) {
    let st = { players: Array.from({ length: players }, () => ({ pos: 0, shield: false })), turn: 0, winner: null };
    const lastRide = Array(players).fill(null), seen = Array.from({ length: players }, () => ({}));
    let rolls = 0;
    while (st.winner == null && rolls < 2000) {
      const roll = rollFace(rng, !!st.players[st.turn].gold);
      const { state, steps } = takeTurn(st, roll, rng, board);
      rolls++;
      for (const s of steps) {
        if (s.t === 'ride') { lastRide[s.who] = { from: s.from, to: s.to, k: rolls }; hits[s.from] = (hits[s.from] || 0) + 1; }
        if (s.t === 'trap') {
          hits[s.from] = (hits[s.from] || 0) + 1;
          const r = lastRide[s.who];
          // 탈것으로 올라간 뒤 두 번 안에 함정으로 탈것 출발점보다 아래로 떨어짐 = 헛수고
          if (r && rolls - r.k <= players * 2 && s.to <= r.from) { const key = `${r.from}→${r.to} / ${s.from}→${s.to}`; waste[key] = (waste[key] || 0) + 1; }
          const v = seen[s.who]; v[s.from] = (v[s.from] || 0) + 1;
          if (v[s.from] === 3) revisit[s.from] = (revisit[s.from] || 0) + 1;
        }
        // 이벤트로 옮겨진 칸이 특수칸인데 아무 일도 안 일어남 = 아이가 헷갈림
        if (s.t === 'event') for (const m of s.moves || []) {
          if (m.to === m.from || !special(board, m.to)) continue;
          if (s.kind !== 'rainbow' && s.kind !== 'portal' || !board.LINKS[m.to]) { const key = `${s.kind}@${m.from}→${m.to}`; idle[key] = (idle[key] || 0) + 1; }
        }
      }
      st = state;
    }
    len.push(rolls / players); turnsAll += rolls;
  }
  len.sort((a, b) => a - b);
  const top = (o, k = 8) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([key, v]) => [key, +(v / games).toFixed(3)]);
  return {
    perPlayer: { mean: +(turnsAll / games / players).toFixed(1), p50: len[games >> 1], p90: len[Math.floor(games * 0.9)], p99: len[Math.floor(games * 0.99)] },
    waste: top(waste), revisit: top(revisit), idle: top(idle, 12),
    idleTotal: +(Object.values(idle).reduce((a, b) => a + b, 0) / games).toFixed(2),
    wasteTotal: +(Object.values(waste).reduce((a, b) => a + b, 0) / games).toFixed(2),
  };
}

// 판 위 선 모양 점검: 함정·탈것 선끼리 엇갈림, 선이 지나가는 특수칸, 도착칸이 특수칸인지
export function geometry(board, cellPos) {
  const segs = Object.entries(board.LINKS).map(([f, l]) => ({ f: +f, t: l.to, a: cellPos(+f), b: cellPos(l.to) }));
  const cross = (p, q, r, s) => { const d = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); return d(p, q, r) * d(p, q, s) < 0 && d(r, s, p) * d(r, s, q) < 0; };
  const crossings = [];
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++)
    if (cross(segs[i].a, segs[i].b, segs[j].a, segs[j].b)) crossings.push(`${segs[i].f}→${segs[i].t} × ${segs[j].f}→${segs[j].t}`);
  const badDest = segs.filter(s => special(board, s.t)).map(s => `${s.f}→${s.t}`);
  const sameDest = Object.entries(segs.reduce((o, s) => ((o[s.t] = (o[s.t] || 0) + 1), o), {})).filter(([, c]) => c > 1).map(([t]) => +t);
  // 같은 칸에서 오르는 길 바로 앞(1~6칸)에 함정이 몰려 있는지
  const rideIntoTrap = segs.filter(s => !isTrap(board.LINKS[s.f].kind)).map(s => {
    let n = 0; for (let k = 1; k <= 6; k++) { const l = board.LINKS[s.t + k]; if (l && isTrap(l.kind)) n++; } return [`${s.f}→${s.t}`, n];
  }).filter(([, n]) => n >= 2);
  return { crossings, badDest, sameDest, rideIntoTrap };
}

export function report(board, cellPos, opts) {
  return { sim2: simulate(board, { ...opts, players: 2 }), sim3: simulate(board, { ...opts, players: 3 }), sim4: simulate(board, { ...opts, players: 4 }), geo: geometry(board, cellPos) };
}
export { LAST };

