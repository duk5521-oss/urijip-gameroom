// 자동 경기 시뮬레이션: 확률 조정용
import { newGame, pitch, steal, canSteal, makeRng } from '../engine.js';
import { STARTERS } from '../data.js';

const KINDS = ['fastball', 'slider', 'curve', 'changeup'];
const pick = (rng, arr, w) => {
  if (!w) return arr[Math.floor(rng() * arr.length)];
  let x = rng() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < arr.length; i++) { x -= w[i]; if (x < 0) return arr[i]; }
  return arr[arr.length - 1];
};

export function chooseDefense(strategy, rng) {
  if (strategy === 'random') return pick(rng, KINDS);
  if (strategy === 'mixed') return pick(rng, KINDS, [35, 25, 20, 20]);
  return strategy;
}
// 공격 선택. 'steal'을 돌려주면 도루
export function chooseOffense(strategy, s, rng) {
  if (strategy === 'random') {
    if (canSteal(s) && rng() < 0.25) return 'steal';
    return pick(rng, ['swing', 'take', 'bunt']);
  }
  if (strategy === 'mixed') {
    if (canSteal(s) && rng() < 0.15) return 'steal';
    const runnerOn1 = s.bases[0] && s.outs < 2;
    return pick(rng, ['swing', 'take', 'bunt'], runnerOn1 ? [55, 25, 20] : [65, 30, 5]);
  }
  return strategy;
}

export function playGame({ innings = 3, defense = 'mixed', offense = 'mixed', rng, starter, onResult }) {
  let s = newGame({ innings, starter: starter || STARTERS[Math.floor(rng() * 4)] });
  let n = 0;
  while (!s.over && n++ < 3000) {
    let r;
    if (s.half === 0) r = pitch(s, chooseDefense(defense, rng), rng);
    else {
      const c = chooseOffense(offense, s, rng);
      r = c === 'steal' ? steal(s, rng) : pitch(s, c, rng);
    }
    if (onResult) onResult(r, s);
    s = r.state;
  }
  return s;
}

export function simulate({ games = 1000, innings = 3, defense = 'mixed', offense = 'mixed', seed = 1 }) {
  const rng = makeRng(seed);
  let w = 0, hh = 0, ah = 0, ar = 0, hr = 0;
  for (let i = 0; i < games; i++) {
    const s = playGame({ innings, defense, offense, rng });
    if (s.winner === 1) w++;
    hh += s.hr[1]; ah += s.hr[0]; ar += s.score[0]; hr += s.score[1];
  }
  return { winRate: w / games, homeHR: hh / games, awayHR: ah / games, avgRuns: [ar / games, hr / games] };
}
