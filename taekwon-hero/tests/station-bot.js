// 우주 정거장 봇: 그냥 가면 부딪히는지 미리 굴려 보고, 부딪힐 것 같으면 건너간다. kid는 늦게 누르고 가끔 깜빡함
import { createRun, stepRun } from '../js/runner.js';
import { targetOf } from '../js/station-run.js';
import { rng } from './bot.js';
const ahead = (s, sec, tap) => { let jump = tap; for (let t = 0; t < sec; t += 1 / 30) { const o = stepRun(s, 1 / 30, { jump }); jump = false; s = o.state; if (o.events.includes('bump')) return { bad: true, s }; } return { bad: false, s }; };
export function playStation(course, { kid = false, seed = 1, limit = 300 } = {}) {
  let st = createRun(course), t = 0, next = 0, due = -1, n = 0; const r = rng(seed), ev = {}, at = [], c = st.course;
  while (st.phase === 'run' && t < limit) {
    let want = false; const s = st.sta;
    if (t > next && due < 0) {
      if (s.mode === 'ring') want = Math.abs(s.aim - targetOf(c, st).a) < (kid ? 0.16 : 0.05);
      else if (s.mode === 'run') {
        if (st.blocked) want = st.blockedT > (kid ? 0.3 : 0.1);
        else if (++n % 3 === 0 && !s.air) {
          const near = st.hazards.some((h, i) => !st.cleared[i] && h.x > st.x && h.x - st.x < (kid ? 0.42 : 0.7)) || c.blocks.some(b => b.x0 > st.x && b.x0 - st.x < 0.5);
          if (near && ahead(st, kid ? 0.5 : 0.8, false).bad) want = kid || !ahead(st, 1.1, true).bad;
          else if (!kid) { const b = c.bolts.find((q, i) => !st.got[i] && q.x > st.x + 0.4 && q.x - st.x < 0.75); if (b && Math.abs(b.y - s.cy) > 0.4) want = !ahead(st, 1.3, true).bad; }
        }
      }
      if (want) { if (kid && r() < 0.12) { next = t + 0.35; want = false; } else due = t + (kid ? r() * 0.14 : 0); }
    }
    const jump = due >= 0 && t >= due; if (jump) { due = -1; next = t + 0.25; }
    const o = stepRun(st, 1 / 60, { jump }); st = o.state; t += 1 / 60;
    for (const e of o.events) { ev[e] = (ev[e] || 0) + 1; if (e === 'bump') at.push(+st.x.toFixed(1)); }
  }
  return { done: st.phase === 'gate', t: +t.toFixed(1), x: +st.x.toFixed(2), bumps: ev.bump || 0, at, bolts: st.got.filter(Boolean).length, got: st.got.map(Number).join(''), miss: ev.miss || 0 };
}
