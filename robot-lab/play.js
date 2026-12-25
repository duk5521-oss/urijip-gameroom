// 탐험 움직임: DOM·타이머 없는 순수 모듈. 시간은 모두 dt(초)로 받는다.
// 좌표는 칸 단위이고 (x+0.5, y+0.5)가 칸 가운데다. alt는 높이(0 = 땅).
import { speedOn, AIR } from './rules.js';
import { abilities } from './assembly.js';
import { PARTS } from './parts.js';
import { tick, toolState } from './playtools.js';
import { gridStep } from './gridmove.js';
import { cooks, newKitchen } from './cook.js';
import { mails, newTown } from './mail.js';

export { useTool, goalProgress, goalParts, sight } from './playtools.js';
export { COOK } from './cook.js';

export const RADIUS = 0.35;   // 로봇 반지름(칸)
const BASE = 2;               // 기본 속도: 2칸/초 × speedOn (바퀴·물속 스크루 3.2칸/초. 6살이 방향을 잡을 수 있는 빠르기)
const CRAWL = 3;              // 엉금엉금 가는 땅(speedOn 0.5 아래)은 3칸/초 × speedOn: 더 늦추면 답답하다
const BOOST = 0.6;            // 대시·잠수 돌진: 0.6초 동안 ×DASH
const DASH = 1.75;
export const RISE = 0.4;      // 날기: 0→1까지 0.4초
export const HOP = {          // 점프·로켓: 바라보는 쪽으로 dist칸, 가장 높을 때 peak
  jump: { dur: 0.6, dist: 2, peak: 1 },
  rocket: { dur: 1.0, dist: 3, peak: 1.6 },
};
const BACK = { dur: 0.35, peak: 0.3 };   // 못 내려앉아 출발 칸으로 돌아가는 작은 뜀
const BLOCK_GAP = 2;          // 같은 땅 blocked는 2초에 한 번
const EDGE = 'edge';          // 지도 끝(조용히 막는다. 노바 대사 없음)
export const LOW = ['p', 'w', 'g', 'x'];   // 점프로 위를 지날 수는 있는 낮은 땅(넘지 못하면 돌아온다)
const PUSH = 0.5;             // 튼튼한 몸통·무한궤도가 나무 상자(crate)를 한 번에 미는 거리
const PUSH_GAP = 0.2;         // 밀기 사이 간격(초)
export const EMPTY = ['.', 's'];   // 상자를 밀어 넣을 수 있는 칸
const TETHER = 1.5;           // 나무 상자는 처음 자리에서 1.5칸까지만 밀린다(길을 막지 않게. regions 검사와 짝)

export function createPlay(region, robot, progress) {
  const opened = new Set((progress && progress.boxes) || []);
  const items = (region.items || []).map(i => (i.type === 'crate' ? { ...i, home: [i.x, i.y] } : { ...i }));
  return {
    region, robot, ab: abilities(robot),
    x: region.start[0] + 0.5, y: region.start[1] + 0.5,
    facing: [0, 1], alt: 0, air: null,
    tiles: region.map.slice(),
    items,
    boxesLeft: (region.boxes || []).filter(b => !opened.has(b.id)).map(b => ({ ...b })),
    carrying: [], lampOn: false, found: new Set(), delivered: 0, events: [],
    // 로봇 식당의 팬·손님·든 것(cook.js). 다른 지역은 null
    kitchen: cooks(region) ? newKitchen(region, progress && progress.dex) : null,
    // 마을의 택배·이웃·깜짝 사건(mail.js). 다른 지역은 null
    town: mails(region) ? newTown(region, robot, progress && progress.dex) : null,
    // 안에서만 쓰는 값
    t: 0, boost: 0, held: false, lastBlock: {}, linkLock: null,
    crates: items.filter(i => i.type === 'crate'), pushT: 0,
    // 격자 이동(gridmove.js): 가는 칸 { from, to, t, dur, slide, push }(칸 번호, 초), 밀고 있는 방향, 기억해 둔 톡 밀기(갈 방향들)
    go: null, stick: [0, 0], next: null,
    ...toolState(),
  };
}

export const light = s => s.ab.body === 'light';
export const special = s => (s.ab.move && PARTS[s.ab.move] && PARTS[s.ab.move].special) || null;
export const tileAt = (s, x, y) => (y >= 0 && y < s.tiles.length && x >= 0 && x < s.tiles[y].length ? s.tiles[y][x] : '#');
export const airTiles = s => (AIR[s.region.medium] && AIR[s.region.medium][s.ab.move]) || [];
// 이 칸을 지나갈 수 있나. high: 높이 떠 있음(alt≥0.5)이면 AIR 칸도 된다
export const passable = (s, t, high) => speedOn(s.ab.move, t, s.region.medium) > 0 || (high && airTiles(s).includes(t));

// 로봇(반지름 RADIUS를 감싼 네모)이 나무 상자와 겹치나
const onCrate = (c, x, y) => x + RADIUS > c.x && x - RADIUS < c.x + 1 && y + RADIUS > c.y && y - RADIUS < c.y + 1;

// 원(반지름 RADIUS)이 닿는 칸 중 막힌 칸 글자(나무 상자는 'crate'). 다 지나갈 수 있으면 null
export function blockedAt(s, x, y, high) {
  for (let ty = Math.floor(y - RADIUS); ty <= Math.floor(y + RADIUS - 1e-9); ty++) {
    for (let tx = Math.floor(x - RADIUS); tx <= Math.floor(x + RADIUS - 1e-9); tx++) {
      const inside = ty >= 0 && ty < s.tiles.length && tx >= 0 && tx < s.tiles[ty].length;
      const t = inside ? s.tiles[ty][tx] : EDGE;
      if (!passable(s, t, high)) return t;
    }
  }
  if (!high) for (const c of s.crates) if (onCrate(c, x, y)) return 'crate';
  return null;
}

export function step(s, input, dt) {
  if (s.region.grid) return gridStep(s, input, dt);   // 로봇 식당은 한 칸씩
  const ev = [];
  s.t += dt;
  const dx = input.dx || 0, dy = input.dy || 0, hold = !!input.special;
  const press = hold && !s.held;   // 막 누름
  s.held = hold;
  if (dx || dy) s.facing = [dx, dy];
  const sp = special(s);
  s.pushT = Math.max(0, s.pushT - dt);

  if (!s.air && press) startSpecial(s, sp, ev);
  if (s.air) { hop(s, dt, ev); tick(s, dt, ev); s.events = ev; return ev; }   // 점프·로켓 중에는 조종하지 않는다
  if (sp === 'fly') fly(s, hold, dt, ev);

  let mx = dx, my = dy;
  if (s.boost > 0 && !mx && !my) [mx, my] = s.facing;      // 대시는 손을 떼도 앞으로
  if (mx || my) {
    const v = speedHere(s) * dt;
    move(s, mx * v, my * v, ev);
  }
  if (s.alt === 0) link(s, ev);
  s.boost = Math.max(0, s.boost - dt);
  tick(s, dt, ev);   // 팬, 보이는 것, 상자, 놀거리, 목표(playtools.js)
  s.events = ev;
  return ev;
}

export function speedHere(s, x = s.x, y = s.y) {
  const med = s.region.medium, mv = s.ab.move;
  // 공중에서 AIR 칸 위를 지날 때는 평지 속도
  const v = speedOn(mv, tileAt(s, Math.floor(x), Math.floor(y)), med) || speedOn(mv, '.', med) || 1;
  return (v > 0.5 ? BASE : CRAWL) * v * (light(s) ? 1.2 : 1) * (s.boost > 0 ? DASH : 1);
}

export function startSpecial(s, sp, ev) {
  if (sp === 'dash') { s.boost = BOOST; ev.push({ type: 'dash' }); }
  else if (sp === 'dive') {
    const wet = s.region.medium === 'water' || tileAt(s, Math.floor(s.x), Math.floor(s.y)) === 'w';
    if (wet) { s.boost = BOOST; ev.push({ type: 'dive' }); }
  } else if (sp === 'jump' || sp === 'rocket') startHop(s, sp, ev);
}

// 날기: 누르는 동안 떠오르고, 떼면 내려온다. 갈 수 없는 칸 위에서는 내려오지 않는다.
export function fly(s, hold, dt, ev) {
  const top = light(s) ? 1.25 : 1, rate = 1 / RISE;
  if (hold) {
    if (s.alt === 0) ev.push({ type: 'takeoff' });
    s.alt = Math.min(top, s.alt + rate * dt);
  } else if (s.alt > 0 && !blockedAt(s, s.x, s.y, false)) {
    s.alt = Math.max(0, s.alt - rate * dt);
    if (s.alt === 0) ev.push({ type: 'land' });
  }
}

function startHop(s, kind, ev) {
  const h = HOP[kind], k = light(s) ? 1.25 : 1;
  const n = Math.hypot(s.facing[0], s.facing[1]) || 1;
  const ux = s.facing[0] / n, uy = s.facing[1] / n;
  let p = planHop(s, ux, uy, h.dist * k);
  // 로켓은 3칸째에 못 내리면 한 칸 덜 날아 2칸째에 내린다(rules.js 도달 검사처럼 공중 칸 1개만 넘기)
  if (!p.ok && kind === 'rocket') { const q = planHop(s, ux, uy, h.dist * k - 1); if (q.ok) p = q; }
  s.air = { kind, t: 0, dur: h.dur, from: [s.x, s.y], to: [s.x + ux * p.dist, s.y + uy * p.dist], peak: h.peak * k, bad: !p.ok };
  ev.push({ type: kind });
}

// 뜀 계획: 지나는 칸을 보고 착지할 곳을 정한다.
// 벽처럼 높은 것은 그 앞까지만 날고, 못 넘는 낮은 것(구덩이·물·턱)을 지나거나 착지 칸이 막혔으면 ok:false(돌아온다).
// rules.js의 도달 검사와 같게 공중에서는 AIR 칸만 넘는다.
function planHop(s, ux, uy, dist) {
  const air = airTiles(s);
  let bad = false;
  for (let d = 0.05; d <= dist; d += 0.05) {
    const t = tileAt(s, Math.floor(s.x + ux * d), Math.floor(s.y + uy * d));
    if (passable(s, t, false) || air.includes(t)) continue;
    if (LOW.includes(t)) { bad = true; continue; }
    dist = d - 0.05;
    break;
  }
  const land = tileAt(s, Math.floor(s.x + ux * dist), Math.floor(s.y + uy * dist));
  return { dist, ok: !bad && passable(s, land, false) };
}

// 엘리베이터 같은 연결(region.links): 땅 위에서 from 칸에 들어서면 to 칸 가운데로.
// 도착한 칸을 벗어나기 전에는 다시 타지 않는다(바로 되돌아가지 않게). 탔으면 true
export function link(s, ev) {
  const tx = Math.floor(s.x), ty = Math.floor(s.y), here = `${tx},${ty}`;
  if (s.linkLock && s.linkLock !== here) s.linkLock = null;
  if (s.linkLock) return false;
  const l = (s.region.links || []).find(k => k.from[0] === tx && k.from[1] === ty);
  if (!l) return false;
  s.x = l.to[0] + 0.5; s.y = l.to[1] + 0.5;
  s.linkLock = `${l.to[0]},${l.to[1]}`;
  ev.push({ type: 'link', from: [...l.from], to: [...l.to] });
  return true;
}

export function hop(s, dt, ev) {
  const a = s.air;
  a.t = Math.min(a.dur, a.t + dt);
  const p = a.t / a.dur;
  s.x = a.from[0] + (a.to[0] - a.from[0]) * p;
  s.y = a.from[1] + (a.to[1] - a.from[1]) * p;
  s.alt = a.peak * 4 * p * (1 - p);
  if (p < 1) return;
  s.air = null; s.alt = 0;
  [s.x, s.y] = a.to;
  if (a.kind === 'back' || a.kind === 'bounce') { ev.push({ type: 'land' }); return; }   // 돌아오기·제자리 뛰기
  const tx = Math.floor(s.x), ty = Math.floor(s.y);
  if (a.bad || !passable(s, tileAt(s, tx, ty), false)) {
    // 착지 칸이 갈 수 없는 칸이거나 넘지 못하는 땅을 지났으면 출발 칸으로 돌아간다
    s.air = { kind: 'back', t: 0, dur: BACK.dur, from: [s.x, s.y], to: a.home || a.from, peak: BACK.peak };
    s.alt = 0.001;
    ev.push({ type: 'bounceBack' });
    return;
  }
  // 몸이 옆 칸에 걸치면 착지 칸 가운데 쪽으로 당긴다(칸 가운데는 늘 설 수 있다)
  const cx = tx + 0.5, cy = ty + 0.5, x0 = s.x, y0 = s.y;
  for (let k = 0; blockedAt(s, s.x, s.y, false) && k < 10; k++) {
    s.x = x0 + (cx - x0) * (k + 1) / 10;
    s.y = y0 + (cy - y0) * (k + 1) / 10;
  }
  ev.push({ type: 'land' });
}

// 축 하나로 움직여 본다. 막히면 막힌 데까지 바짝 붙고 막은 칸 글자를 돌려준다
function tryAxis(s, ddx, ddy) {
  const high = s.alt >= 0.5;
  const hit = blockedAt(s, s.x + ddx, s.y + ddy, high);
  if (!hit) { s.x += ddx; s.y += ddy; return null; }
  let lo = 0, hi = 1;
  for (let i = 0; i < 10; i++) {
    const m = (lo + hi) / 2;
    if (blockedAt(s, s.x + ddx * m, s.y + ddy * m, high)) hi = m; else lo = m;
  }
  s.x += ddx * lo; s.y += ddy * lo;
  return hit;
}

// 좁은 길 입구에서 살짝 비껴 서 있으면 길 가운데로 당겨 준다(조이스틱이 8방향이라 맞추기 어렵다)
// axis 0: x로 가다 막힘 → y를 맞춘다. 1: y로 가다 막힘 → x를 맞춘다
function assist(s, axis, dir, amt) {
  const high = s.alt >= 0.5;
  const side = axis ? s.x : s.y, fwd = axis ? s.y : s.x;
  const ahead = Math.floor(fwd + dir * (RADIUS + 0.02));
  const lanes = [Math.floor(side - RADIUS), Math.floor(side + RADIUS - 1e-9)];
  if (lanes[0] === lanes[1]) return false;
  let best = null;
  for (const l of lanes) {
    const t = axis ? tileAt(s, l, ahead) : tileAt(s, ahead, l);
    if (passable(s, t, high) && (best === null || Math.abs(l + 0.5 - side) < Math.abs(best + 0.5 - side))) best = l;
  }
  if (best === null) return false;
  const c = best + 0.5, d = Math.sign(c - side) * Math.min(amt, Math.abs(c - side));
  if (!d) return false;
  return !(axis ? tryAxis(s, d, 0) : tryAxis(s, 0, d));
}

function move(s, ddx, ddy, ev) {
  const x0 = s.x, y0 = s.y;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(ddx), Math.abs(ddy)) / 0.2));   // 한 번에 0.2칸씩
  let hit = null;
  for (let i = 0; i < n; i++) {
    const sx = ddx / n, sy = ddy / n;
    let hx = sx ? tryAxis(s, sx, 0) : null;
    let hy = sy ? tryAxis(s, 0, sy) : null;
    if (hx && !sy && assist(s, 0, Math.sign(sx), Math.abs(sx))) hx = null;
    if (hy && !sx && assist(s, 1, Math.sign(sy), Math.abs(sy))) hy = null;
    hit = hit || hx || hy;
  }
  // 알림은 정말 막혔을 때만: 가려는 쪽으로 거의 못 갔을 때(벽 따라 미끄러지는 중이면 조용히),
  // 지도 끝이 아닐 때, 프로펠러가 떠오르는 중에 넘을 칸이 아닐 때
  // 튼튼한 몸통·무한궤도는 나무 상자를 민다(미는 중에는 막힘 알림 없음)
  if (hit === 'crate' && canPush(s) && (s.pushT > 0 || pushCrate(s, ddx, ddy, ev))) return;
  const want = Math.hypot(ddx, ddy);
  const went = want ? ((s.x - x0) * ddx + (s.y - y0) * ddy) / want : 0;
  if (hit && went <= want * 0.25) blocked(s, hit, ev);
}

// 막힘 알림: 지도 끝과 넘으려고 떠오르는 중에는 조용히, 같은 땅은 2초에 한 번
export function blocked(s, hit, ev) {
  const climbing = special(s) === 'fly' && s.held && s.alt < (light(s) ? 1.25 : 1) && airTiles(s).includes(hit);
  if (hit === EDGE || climbing) return;
  if (s.t - (s.lastBlock[hit] ?? -Infinity) >= BLOCK_GAP - 1e-6) {
    s.lastBlock[hit] = s.t;
    ev.push({ type: 'blocked', tile: hit });
  }
}

export const canPush = s => s.ab.body === 'tough' || s.ab.move === 'tread';

// 가는 쪽(큰 축)으로 닿은 나무 상자를 0.5칸 민다. 뒤 칸이 비어 있을 때만
function pushCrate(s, ddx, ddy, ev) {
  const ax = Math.abs(ddx) >= Math.abs(ddy);
  const dx = ax ? Math.sign(ddx) : 0, dy = ax ? 0 : Math.sign(ddy);
  const c = s.crates.find(o => onCrate(o, s.x + dx * 0.05, s.y + dy * 0.05));
  if (!c) return false;
  const nx = c.x + dx * PUSH, ny = c.y + dy * PUSH;
  if (Math.abs(nx - c.home[0]) > TETHER + 1e-9 || Math.abs(ny - c.home[1]) > TETHER + 1e-9) return false;
  for (let ty = Math.floor(ny); ty <= Math.floor(ny + 1 - 1e-9); ty++) {
    for (let tx = Math.floor(nx); tx <= Math.floor(nx + 1 - 1e-9); tx++) if (!EMPTY.includes(tileAt(s, tx, ty))) return false;
  }
  if (s.crates.some(o => o !== c && Math.abs(o.x - nx) < 1 && Math.abs(o.y - ny) < 1)) return false;
  c.x = nx; c.y = ny;
  s.pushT = PUSH_GAP;
  ev.push({ type: 'push', id: c.id });
  return true;
}
