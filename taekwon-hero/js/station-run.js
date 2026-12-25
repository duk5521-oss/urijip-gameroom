// 11번 우주 정거장 물리. 둥둥 떠 있는 곳이라 한 번 차면 같은 빠르기로 곧게 간다(휘지도, 느려지지도 않음).
// 바닥과 천장은 자석 신발로 달린다. 높이는 모두 몸 가운데(cy). side: 0 바닥, 1 천장
// 코스: gaps(유리 자리) { x0, x1, side }, blocks(고정된 짐) { x0, x1, h, side }, pushes(밀어야 하는 큰 짐) { x, to },
//       rooms(유리방) { x0, x1, y0, y1, rings:[{x, y}] }, hazards: zap { x, side } / bot { x, y, amp, T, phase }
export const STA = { r: 0.17, hw: 0.07, v: 0.85, box: 0.86, boxV: 0.95, zapHw: 0.1, zapH: 0.05, bot: 0.075, fly: 0.95, grab: 0.2, exitR: 0.32, sweep: 0.8, T: 3.6, back: 0.34, knock: 0.5, autoAfter: 9, helpAfter: 2 };
const RUN = 0.6, hits = (a0, a1, b0, b1) => a1 > b0 && a0 < b1;
export const botY = (h, t) => h.y + (h.amp || 0) * Math.sin(2 * Math.PI * (t / (h.T || 2.6) + (h.phase || 0)));
export const isGap = (c, side, x) => c.gaps.some(g => g.side === side && x > g.x0 && x < g.x1) || c.rooms.some(r => x > r.x0 && x < r.x1);
export const surfCy = (c, side, x) => { const h = c.blocks.reduce((m, b) => b.side === side && x + STA.hw > b.x0 && x - STA.hw < b.x1 ? Math.max(m, b.h) : m, 0); return side ? c.ceil - h - STA.r : h + STA.r; };
export const stationCourse = c => { c.gaps = c.gaps || []; c.blocks = c.blocks || []; c.pushes = c.pushes || []; c.rooms = c.rooms || []; };
export const stationState = c => ({ mode: 'run', side: 0, cy: STA.r, vx: RUN, vy: 0, mt: 0, air: false, boxes: c.pushes.map(p => ({ x: p.x, v: 0, done: false })), room: -1, ring: -1, aim: 0, aimT: 0, fails: 0, from: null, landT: 9, trail: null });
// 유리방에서 지금 노려야 할 곳(다음 고리 또는 나가는 문)과 그 방향
export function targetOf(c, st) {
  const s = st.sta, m = c.rooms[s.room]; if (!m) return null;
  const a = m.rings[s.ring], q = m.rings[s.ring + 1], to = q || { x: m.x1 + 0.12, y: STA.r, exit: true };
  return { ...to, a: Math.atan2(to.y - a.y, to.x - a.x), tol: Math.atan((q ? STA.grab : STA.exitR) * 0.9 / Math.hypot(to.x - a.x, to.y - a.y)) };
}
const land = (s, side, events) => { s.mode = 'run'; s.side = side; s.mt = 0; s.landT = 0; s.vy = 0; s.vx = RUN; s.air = false; events.push('mag'); };

export function stepStation(c, st, dt, tap, events) {
  const s = st.sta = { ...st.sta, boxes: st.sta.boxes.map(b => ({ ...b })) }, D = STA; s.mt += dt; s.landT += dt;
  st.blocked = false;
  // 밀린 큰 짐: 아무도 안 밀어도 같은 빠르기로 계속 감
  s.boxes.forEach((b, i) => {
    if (!b.v) return; b.x += b.v * dt;
    st.hazards.forEach((h, k) => { if (h.kind === 'bot' && !h.gone && Math.abs(h.x - b.x) < D.box / 2 + 0.05) { h.gone = true; h.goneT = st.t; st.cleared[k] = true; events.push('smash'); } });
    if (b.x >= c.pushes[i].to) { b.x = c.pushes[i].to; b.v = 0; b.done = true; events.push('boxdock'); }
  });
  const kick = () => { s.mode = 'fly'; s.mt = 0; s.vy = s.side ? -D.v : D.v; s.vx = RUN; s.side = 1 - s.side; s.air = false; s.trail = { x: st.x, y: s.cy }; events.push('kickoff'); };
  if (s.mode === 'run') {
    let nx = st.x + RUN * dt; const box = s.boxes.find(b => !b.done && !b.v && b.x > st.x && nx > b.x - D.box / 2 - D.hw - 0.05), block = c.blocks.find(b => b.side === s.side && st.x <= b.x0 && nx + D.hw > b.x0 && Math.abs(s.cy - (s.side ? c.ceil - D.r : D.r)) < b.h - 0.02);
    if (box) { nx = Math.max(st.x, Math.min(nx, box.x - D.box / 2 - D.hw - 0.05)); st.blocked = true; } else if (block) { nx = Math.min(nx, block.x0 - D.hw); st.blocked = true; }
    st.x = nx;
    const room = c.rooms.findIndex(r => st.x >= r.x0 && st.x < r.x1);
    if (room >= 0) { const q = c.rooms[room].rings[0], d = Math.hypot(q.x - st.x, q.y - s.cy); s.room = room; s.ring = -1; s.mode = 'glide'; s.mt = 0; s.vx = (q.x - st.x) / d * D.fly; s.vy = (q.y - s.cy) / d * D.fly; s.air = false; s.trail = { x: st.x, y: s.cy }; events.push('kickoff', 'roomin'); }
    else {
      const gap = isGap(c, s.side, st.x), want = surfCy(c, s.side, st.x);
      if (gap && !s.air) events.push('overgap'); if (!gap && s.air) { s.landT = 0; events.push('mag'); } s.air = gap;
      if (Math.abs(want - s.cy) > 0.02 && !gap) { s.mode = 'fly'; s.vx = RUN; s.vy = (s.side ? 1 : -1) * 0.5; s.mt = 0.2; s.trail = null; }     // 짐 끝에서 내려섬: 자석 신발이 살살 끌어당김
      if (tap) { if (box) { box.v = D.boxV; s.mode = 'push'; s.mt = 0; events.push('push'); } else if (gap) events.push('nosteer'); else kick(); }
    }
  } else if (s.mode === 'push') { if (s.mt > 0.42) { s.mode = 'run'; s.mt = 0; } }
  else if (s.mode === 'fly') {
    if (tap && s.mt > 0.12) events.push('nosteer');
    const nx = st.x + s.vx * dt, wall = c.blocks.find(b => st.x + D.hw <= b.x0 + 1e-6 && nx + D.hw > b.x0 && (b.side ? s.cy + D.r > c.ceil - b.h : s.cy - D.r < b.h)), box = s.boxes.find(b => !b.done && b.x > st.x && nx > b.x - D.box / 2 - D.hw - 0.05);
    if (!wall && !box) st.x = nx;                                                                                                       // 짐 옆면을 스치면 위로 다 올라갈 때까지 앞으로 못 감
    s.cy += s.vy * dt; const side = s.vy > 0 ? 1 : 0, goal = surfCy(c, side, st.x);
    if (side ? s.cy >= goal : s.cy <= goal) { s.cy = goal; if (isGap(c, side, st.x)) { s.vy = -s.vy; s.side = 1 - side; s.trail = { x: st.x, y: s.cy }; events.push('glass'); } else land(s, side, events); }
  } else if (s.mode === 'knock') {
    const k = Math.min(1, s.mt / D.knock), e = 1 - (1 - k) ** 2; st.x = s.from.x + (s.from.tx - s.from.x) * e; s.cy = s.from.y + (s.from.ty - s.from.y) * e; if (k >= 1) land(s, s.side, events);
  } else if (s.mode === 'ring') {
    const m = c.rooms[s.room], q = m.rings[s.ring], to = targetOf(c, st), help = s.fails >= D.helpAfter; st.x += (q.x - st.x) * Math.min(1, dt * 14); s.cy += (q.y - s.cy) * Math.min(1, dt * 14);
    s.aimT += dt; s.aim = to.a + D.sweep * (help ? 0.6 : 1) * Math.cos(2 * Math.PI * s.aimT / (D.T * (help ? 1.25 : 1)));
    if ((tap && s.mt > 0.2) || (s.mt > D.autoAfter && Math.abs(s.aim - to.a) < 0.04)) { s.mode = 'glide'; s.mt = 0; s.vx = Math.cos(s.aim) * D.fly; s.vy = Math.sin(s.aim) * D.fly; s.trail = { x: st.x, y: s.cy }; events.push('kickoff'); }
  } else if (s.mode === 'glide') {
    const m = c.rooms[s.room], to = s.ring < 0 ? { ...m.rings[0] } : targetOf(c, st); st.x += s.vx * dt; s.cy += s.vy * dt;
    if (tap && s.mt > 0.12) events.push('nosteer');
    const d = Math.hypot(to.x - st.x, to.y - s.cy);
    if (to.exit && (d < D.exitR || st.x > to.x) && s.cy < 0.75) { s.mode = 'enter'; s.mt = 0; s.from = { x: st.x, y: s.cy, tx: Math.max(to.x, st.x) + 0.1, ty: D.r }; }
    else if (!to.exit && d < D.grab) { s.ring++; s.mode = 'ring'; s.mt = 0; s.aimT = 0; s.fails = 0; s.trail = null; events.push('grab'); }
    else if (s.cy > m.y1 - D.r + 0.04 || s.cy < m.y0 + D.r - 0.04 || st.x > to.x + 0.3) { const q = m.rings[Math.max(0, s.ring)], L = Math.hypot(q.x - st.x, q.y - s.cy); s.mode = 'back'; s.mt = 0; s.fails++; s.vx = (q.x - st.x) / L * D.fly; s.vy = (q.y - s.cy) / L * D.fly; s.trail = { x: st.x, y: s.cy }; events.push('glass', 'miss'); }
  } else if (s.mode === 'back') {
    const q = c.rooms[s.room].rings[Math.max(0, s.ring)], L = Math.hypot(q.x - st.x, q.y - s.cy), step = D.fly * dt; if (L <= step + 0.02) { st.x = q.x; s.cy = q.y; s.ring = Math.max(0, s.ring); s.mode = 'ring'; s.mt = 0; s.aimT = 0; s.trail = null; events.push('regrab'); } else { st.x += (q.x - st.x) / L * step; s.cy += (q.y - s.cy) / L * step; }
  } else if (s.mode === 'enter') {
    const k = Math.min(1, s.mt / 0.35); st.x = s.from.x + (s.from.tx - s.from.x) * k; s.cy = s.from.y + (s.from.ty - s.from.y) * k; if (k >= 1) { s.room = -1; land(s, 0, events); events.push('roomout'); }
  }
  // 함정. 부딪히면 왔던 쪽 벽으로 살짝 밀려날 뿐
  if ((s.mode === 'run' || s.mode === 'fly') && st.bumpT <= 0) st.hazards.forEach((h, i) => {
    if (st.cleared[i] || h.gone || st.bumpT > 0) return; const dx = Math.abs(h.x - st.x);
    const hit = h.kind === 'zap' ? dx < D.zapHw + 0.03 && (h.side ? s.cy + D.r > c.ceil - D.zapH : s.cy - D.r < D.zapH) : dx < D.bot + 0.04 && Math.abs(botY(h, st.t) - s.cy) < D.bot + D.r - 0.03;
    if (!hit) return; st.cleared[i] = true; st.bumpT = 0.9; if (s.mode === 'fly' && s.trail) s.side = 1 - (s.vy > 0 ? 1 : 0);
    let tx = st.x - D.back; for (const b of c.blocks) if (hits(tx - D.hw, st.x, b.x0, b.x1)) tx = Math.max(tx, Math.min(st.x, b.x1 + D.hw)); for (const r of c.rooms) if (tx < r.x1 && st.x >= r.x1) tx = r.x1 + 0.05;
    s.from = { x: st.x, y: s.cy, tx, ty: surfCy(c, s.side, tx) }; s.mode = 'knock'; s.mt = 0; s.trail = null; events.push('bump'); if (h.kind === 'zap') events.push('zapped');
  });
  st.hazards.forEach((h, i) => { if (!st.cleared[i] && h.x < st.x - 0.15) st.cleared[i] = true; });
  c.bolts.forEach((b, i) => { if (!st.got[i] && Math.abs(st.x - b.x) < 0.14 && Math.abs(b.y - s.cy) < D.r + 0.07) { st.got[i] = true; events.push('bolt'); } });
  st.blockedT = st.blocked ? st.blockedT + dt : 0; st.y = s.cy - D.r; st.vy = s.vy; st.onGround = s.mode === 'run' && !s.air;
  if (st.x >= c.gateX && s.mode === 'run') { st.phase = 'gate'; events.push('gate'); }
}
