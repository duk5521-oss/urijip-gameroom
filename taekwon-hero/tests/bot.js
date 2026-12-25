// 소리 없는 빠른 봇: 코스를 끝까지 달려 보고 결과를 돌려준다. kid=true면 늦게 누르고 가끔 깜빡함
import { createRun, stepRun, HAZARD, groundHAt, upWind, HERO_HW, ballY, BALL, trampTop, stormAt, STORM_T, CAR, levers, swingAngle } from '../js/runner.js';
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0, ((s ^ (s >>> 14)) >>> 0) / 4294967296)); }
export function play(course, { seed = 1, kid = false, noTap = false, limit = 400, onStep } = {}) {
  let st = createRun(course), t = 0, next = 0, tapAt = -1, holdK = null, burn = false, slow = 0; const r = rng(seed), c = st.course, ev = {};
  const dt = 1 / 60, falls = { x: 0 };
  while (st.phase === 'run' && t < limit) {
    let want = false;
    if (!noTap) {
      if (st.onGround) {
        const look = kid ? 0.17 + r() * 0.05 : 0.2;
        const hz = st.hazards.some((h, i) => h.kind !== 'ball' && !st.cleared[i] && !h.gone && h.state !== 'hang' && h.state !== 'shake' && h.x > st.x && h.x - st.x < look + (HAZARD[h.kind]?.hw || 0.055) * (h.active ? 1.6 : 1));
        const edge = groundHAt(c, st.x + 0.1) === undefined && !c.platforms.concat(levers(c, st)).some(p => st.x + 0.1 >= p.x0 && st.x + 0.1 <= p.x1);
        const mirror = (c.beams || []).some((b, i) => b.mirrors.some((m, k) => !st.beams[i].lit[k] && m.x > st.x && m.x - st.x < 0.42));
        const pad = (c.pads || []).some(p => p.x > st.x - 0.02 && p.x - st.x < 0.3);                      // 자석 발판은 밟아야 하니 뛰지 않음
        const iron = (c.ceils || []).some(ce => ce.kind === 'iron' && st.x > ce.x0 - 0.1 && st.x < ce.x0 + 0.25);
        const draw = c.chase && c.chase.bridge.x0 > st.x && c.chase.bridge.x0 - st.x < 0.12;      // 도개교는 들려 있으니 폴짝
        const tr = (c.tramps || []).some(p => p.x > st.x - 0.02 && p.x - st.x < 0.3 && Math.abs(trampTop(p) - st.y) < 0.12);   // 고무줄 발판도 밟아야 함
        const ball = st.hazards.some((h, i) => { if (h.kind !== 'ball' || st.cleared[i] || h.gone || h.bt === undefined || h.x < st.x) return false; const m = (h.x - st.x) / 0.9; return m < 0.36 && m > 0.2 && [m - 0.1, m, m + 0.1].some(q => ballY(h.bt + q) < BALL.head + 0.02); });
        const bolt = !kid && c.theme === 'band' && c.bolts.some((b, i) => !st.got[i] && b.x > st.x + 0.2 && b.x - st.x < 0.28 && b.y > st.y + 0.36 && b.y < st.y + 0.8);
        const plate = (c.plates || []).some((p, i) => !st.plates[i].on && p.x0 > st.x && p.x0 - st.x < (kid ? 0.08 + r() * 0.1 : 0.12) && Math.abs(p.base - st.y) < 0.05);
        want = plate || !pad && !tr && (ball || bolt || draw || iron || hz || edge || mirror || st.blockedT > 0.2);
      } else if (st.swing !== null && st.swing !== undefined) want = swingAngle(st.swings[st.swing], st.t) > 0.35 && st.swings[st.swing].p > 0.6;
      else if (st.tramp) want = !st.tramp.hi && st.tramp.t > 0.15 && t > next && (c.ground.some(q => q.h > st.y + 0.9 && q.x0 > st.x && q.x0 - st.x < 0.4) || (!kid && c.tramps[st.tramp.i].to === 32.6));
      else if (st.car || st.rcart) want = false;
      else if (c.jet && !st.jetUsed && !(st.bumpT > 0.4)) {                                   // 물로켓 신발: 벽에 막혔거나 아래가 빈 채로 내려가면 한 번 더 톡
        const land = c.ground.concat(c.platforms).some(p => st.x + 0.16 >= p.x0 && st.x - 0.02 <= p.x1 && (p.h1 ?? p.h) <= st.y + 0.02), up = !kid && c.bolts.some((b, i) => !st.got[i] && Math.abs(b.x - st.x - 0.25) < 0.2 && b.y > st.y + 0.45);
        want = t > next && (st.blocked ? st.vy < 0.6 : (!land && st.vy < -0.2) || (up && st.vy < 0.2 && st.vy > -0.5));
      }
      else if (upWind(c, st.x) >= 0) want = st.vy < 0.2 && st.glideT <= 0 && t > next;
    }
    // 케이블카: 앞의 먹구름이 곧 칠 것 같으면 끄고, 지나갈 틈이 있으면 켬. 6살 봇은 가끔 그냥 지나감
    if (st.car && !noTap && t > next) {
      const m = st.car, z = c.cars[m.i].storms.map(s => ({ s, d: s.x - st.x })).filter(q => q.d > -CAR.hw).sort((p, q) => p.d - q.d)[0];
      const T0 = z ? Math.max(0, (z.d - CAR.hw) / CAR.v) + (m.v < 0.2 ? 0.25 : 0) : 0, T1 = z ? (z.d + CAR.hw) / CAR.v + 0.35 : 0, w = z && stormAt(z.s, st.t), risky = z && z.d < 0.55 && z.d > CAR.hw && !(w.state === 'hit' && T0 > 0.4) && w.left < T1 && w.left + 0.35 > T0;
      if (m.zap <= 0 && m.t > 0.5) want = m.on ? risky && !(kid && Math.floor(st.t) % 3 === 0) : !risky;
    }
    if (want && tapAt < 0) { tapAt = t + (kid ? r() * 0.12 : 0); if (kid && r() < 0.1) { tapAt = -1; next = t + 0.4; } }
    if (st.sling) { if (holdK === null) holdK = kid ? Math.min(1, 0.45 + r() * 0.75) : 1; } else holdK = null;
    // 열기구: 다음에 넘을 것(돌기둥, 벼랑, 번개)보다 낮으면 불을 땜. 6살 봇은 늦게 누르고 늦게 뗌
    if (st.balloon) {
      const b = c.balloons[st.balloon.i], nxt = [...b.spires.map(q => ({ x: q.x, y: q.h + 0.12 })), { x: b.x1, y: b.h1 + 0.15 }].filter(q => q.x > st.x - 0.2).sort((p, q) => p.x - q.x)[0];
      const bolt = !kid && c.bolts.find((q, i) => !st.got[i] && q.x > st.x && q.x - st.x < 1.3), cold = b.colds.find(q => q.x > st.x - 0.3 && q.x - st.x < 1.2);
      let goal = nxt.x - st.x < 2.2 ? nxt.y : 0.6; if (bolt) goal = bolt.y - 0.15; if (cold && !kid) goal = cold.y > 1.5 ? cold.y - 1.25 : cold.y + 0.35;
      const w = st.y + st.vy * 0.45 < goal; if (w !== burn) { slow += dt; if (slow > (kid ? 0.35 + r() * 0.3 : 0.05)) { burn = w; slow = 0; } } else slow = 0;
    } else burn = false;
    // 물로켓 수레: 비탈이나 별돌이 가까우면 꾹. 6살 봇은 늦게 누르고 가끔 안 누름
    let water = false;
    if (st.rcart && !noTap) { const b = c.rcarts[st.rcart.i], q = [...b.ramps.map(z => z.x0), ...b.rocks.filter((z, j) => !st.rcart.rocks[j]).map(z => z.x)].some(x => x > st.x - 0.05 && x - st.x < (kid ? 0.7 : 1.4)); water = kid ? q && Math.floor(st.t * 0.8 + seed) % 3 !== 0 : q || st.rcart.wait > 0; }
    const jump = tapAt >= 0 && t >= tapAt; if (jump) { tapAt = -1; next = t + (kid ? 0.35 : 0.1); }
    const out = stepRun(st, dt, { jump, hold: burn || water || (!!st.sling && st.sling.t > (kid ? 0.6 : 0.1) && st.sling.k < holdK) }); st = out.state; t += dt;
    for (const e of out.events) ev[e] = (ev[e] || 0) + 1;
    if (out.events.includes('fall')) (ev.at ||= []).push(+falls.x.toFixed(1)); if (st.onGround && !st.bumpT) falls.x = st.x;
    onStep?.(st, t, out.events);
  }
  return { done: st.phase === 'gate', t: +t.toFixed(1), x: +st.x.toFixed(2), bumps: ev.bump || 0, falls: ev.fall || 0, bolts: st.got.filter(Boolean).length, got: st.got, ev };
}
