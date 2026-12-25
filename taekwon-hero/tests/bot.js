// 소리 없는 빠른 봇: 코스를 끝까지 달려 보고 결과를 돌려준다. kid=true면 늦게 누르고 가끔 깜빡함
import { createRun, stepRun, HAZARD, groundHAt, upWind, HERO_HW, levers, swingAngle } from '../js/runner.js';
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0, ((s ^ (s >>> 14)) >>> 0) / 4294967296)); }
export function play(course, { seed = 1, kid = false, noTap = false, limit = 400, onStep } = {}) {
  let st = createRun(course), t = 0, next = 0, tapAt = -1; const r = rng(seed), c = st.course, ev = {};
  const dt = 1 / 60;
  while (st.phase === 'run' && t < limit) {
    let want = false;
    if (!noTap) {
      if (st.onGround) {
        const look = kid ? 0.17 + r() * 0.05 : 0.2;
        const hz = st.hazards.some((h, i) => !st.cleared[i] && !h.gone && h.state !== 'hang' && h.state !== 'shake' && h.x > st.x && h.x - st.x < look + (HAZARD[h.kind]?.hw || 0.055) * (h.active ? 1.6 : 1));
        const edge = groundHAt(c, st.x + 0.1) === undefined && !c.platforms.concat(levers(c, st)).some(p => st.x + 0.1 >= p.x0 && st.x + 0.1 <= p.x1);
        const mirror = (c.beams || []).some((b, i) => b.mirrors.some((m, k) => !st.beams[i].lit[k] && m.x > st.x && m.x - st.x < 0.42));
        const pad = (c.pads || []).some(p => p.x > st.x - 0.02 && p.x - st.x < 0.3);                      // 자석 발판은 밟아야 하니 뛰지 않음
        const iron = (c.ceils || []).some(ce => ce.kind === 'iron' && st.x > ce.x0 - 0.1 && st.x < ce.x0 + 0.25);
        const draw = c.chase && c.chase.bridge.x0 > st.x && c.chase.bridge.x0 - st.x < 0.12;      // 도개교는 들려 있으니 폴짝
        want = !pad && (draw || iron || hz || edge || mirror || st.blockedT > 0.2);
      } else if (st.swing !== null && st.swing !== undefined) want = swingAngle(st.swings[st.swing], st.t) > 0.35 && st.swings[st.swing].p > 0.6;
      else if (upWind(c, st.x) >= 0) want = st.vy < 0.2 && st.glideT <= 0 && t > next;
    }
    if (want && tapAt < 0) { tapAt = t + (kid ? r() * 0.12 : 0); if (kid && r() < 0.1) { tapAt = -1; next = t + 0.4; } }
    const jump = tapAt >= 0 && t >= tapAt; if (jump) { tapAt = -1; next = t + (kid ? 0.35 : 0.1); }
    const out = stepRun(st, dt, { jump }); st = out.state; t += dt;
    for (const e of out.events) ev[e] = (ev[e] || 0) + 1;
    onStep?.(st, t, out.events);
  }
  return { done: st.phase === 'gate', t: +t.toFixed(1), x: +st.x.toFixed(2), bumps: ev.bump || 0, falls: ev.fall || 0, bolts: st.got.filter(Boolean).length, got: st.got, ev };
}
