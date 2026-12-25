// 한 칸씩 움직이기: region.grid인 곳(로봇 식당)에서 play.js의 step 대신 돈다. DOM·타이머 없는 순수 모듈.
// 로봇은 칸 가운데에서 칸 가운데로 상하좌우로만 간다. 멈추면(s.go도 s.air도 없으면) 언제나 칸 가운데다.
// 빠르기·막힘·뜀 높이·연결은 play.js 것을 그대로 쓴다.
import { tick } from './playtools.js';
import {
  tileAt, blockedAt, passable, airTiles, light, special, speedHere, startSpecial, fly, hop, link, blocked, canPush,
  HOP, RISE, LOW, EMPTY,
} from './play.js';

const KEEP = 0.7;      // 지금 방향의 크기가 다른 축의 이만큼이면 방향을 지킨다(45도 언저리에서 떨지 않게)
const ASIDE = 0.5;     // 가려는 쪽이 막혔을 때 다른 축을 이만큼은 밀고 있어야 그쪽으로 간다
const SLIDE = 1.5;     // 얼음 위에서 미끄러지는 빠르기
const ICE = '~';
const PUSH_MAX = 1;    // 나무 상자는 처음 자리에서 1칸까지만 밀린다
const SKIM = 0.01;     // 가면서 내려올 때 칸 가운데에 닿을 때까지 남겨 두는 높이

const mid = ([x, y]) => [x + 0.5, y + 0.5];
const cellOf = s => [Math.floor(s.x), Math.floor(s.y)];
const pushed = d => !!(d[0] || d[1]);
const ahead = ([x, y], d, n = 1) => [x + d[0] * n, y + d[1] * n];
// 그 칸 가운데에 섰을 때 막는 것(칸 글자, 'crate', 'edge'). 설 수 있으면 null
const hitAt = (s, cell, high) => blockedAt(s, ...mid(cell), high);

// 조이스틱 → 상하좌우 하나(또는 [0,0]). prev: 바로 앞까지 밀던 방향
export function gridDir(input, prev) {
  const x = input.rx ?? input.dx ?? 0, y = input.ry ?? input.dy ?? 0;
  if (!x && !y) return [0, 0];
  const along = x * prev[0] + y * prev[1], side = Math.abs(prev[0] ? y : x);
  if (along > 0 && along >= KEEP * side) return [...prev];
  return Math.abs(x) >= Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
}

// 갈 방향들: 먼저 갈 쪽, 그쪽이 막혔을 때 갈 다른 축(절반 넘게 밀고 있을 때만). 안 밀면 []
function wants(input, dir) {
  if (!pushed(dir)) return [];
  const x = input.rx ?? input.dx ?? 0, y = input.ry ?? input.dy ?? 0;
  const [main, side] = dir[0] ? [x, y] : [y, x];
  if (!side || Math.abs(side) < ASIDE * Math.abs(main)) return [dir];
  return [dir, dir[0] ? [0, Math.sign(side)] : [Math.sign(side), 0]];
}

// 화면을 멈출 때(world.pause): 기억해 둔 톡 밀기를 지운다. 가던 칸만 마저 가고, 돌아와서 혼자 걷지 않게
export function calm(s) { s.next = null; s.stick = [0, 0]; }

// 바라보는 칸 [x, y]
export const frontCell = s => ahead(cellOf(s), s.facing);

export function gridStep(s, input, dt) {
  const ev = [];
  s.t += dt;
  const hold = !!input.special, press = hold && !s.held;
  s.held = hold;
  const was = s.stick, dirs = wants(input, s.stick = gridDir(input, was));
  // 칸 사이에서 새로 톡 민 것은 기억해 두었다가 칸 가운데에서 한 칸 간다(누르고 있던 것은 떼면 그만)
  if (dirs.length && s.go && !s.go.slide && (s.next || !pushed(was))) s.next = dirs;
  const sp = special(s);

  if (!s.air && press) { if (HOP[sp]) startHop(s, sp, dirs, ev); else startSpecial(s, sp, ev); }
  if (s.air && s.air.kind === 'bounce') landInCell(s);
  if (s.air) {
    const { kind, home, to } = s.air;
    hop(s, dt, ev);
    if (!s.air && !link(s, ev) && HOP[kind]) slideOn(s, [Math.sign(to[0] - home[0]), Math.sign(to[1] - home[1])]);
  } else {
    if (sp === 'fly') flyGrid(s, hold, dt, ev);
    if (s.alt > 0 || s.go || !link(s, ev)) walk(s, dirs, dt, ev);   // 연결 칸에 서 있으면 걷기보다 먼저 탄다
    s.boost = Math.max(0, s.boost - dt);
  }
  tick(s, dt, ev);   // 팬, 보이는 것, 상자, 놀거리, 목표(playtools.js)
  s.events = ev;
  return ev;
}

// ── 걷기 ──
// 칸 가운데에 닿으면 남은 시간을 다음 칸으로 넘겨 멈칫하지 않는다
function walk(s, dirs, dt, ev) {
  let left = dt;
  for (;;) {
    const g = s.go, want = dirs.length ? dirs : s.next;
    if (!g) {
      s.next = null;
      if (!want || !setOff(s, want, ev)) return;
    } else if (want && !g.slide && !g.push && want[0][0] === g.from[0] - g.to[0] && want[0][1] === g.from[1] - g.to[1]) {
      s.go = { ...g, from: g.to, to: g.from, t: g.dur - g.t };   // 반대쪽: 떠나온 칸으로 바로 돌아선다
      s.facing = want[0];
      s.next = null;
    }
    const { from, to } = s.go;
    left = advance(s, left);
    if (s.go) return;
    if (s.alt > 0 && s.alt <= SKIM && !s.held) { s.alt = 0; ev.push({ type: 'land' }); }
    if (s.alt === 0 && link(s, ev)) { s.next = null; return; }
    slideOn(s, [to[0] - from[0], to[1] - from[1]]);
    if (left <= 1e-9) return;
  }
}

// 지역마다 팬·재료 통·식탁이 있는 칸 "x,y" (한 번만 모은다)
const stationCells = new WeakMap();
function isStation(s, [x, y]) {
  let cells = stationCells.get(s.region);
  if (!cells) stationCells.set(s.region, cells = new Set((s.region.stations || []).map(o => `${o.x},${o.y}`)));
  return cells.has(`${x},${y}`);
}

// 막혔어도 옆으로 새지 않을 때: 쓰려고 다가선 팬·재료 통·식탁이거나, 떠오르는 중이라 곧 넘을 칸
const holdsAim = (s, to, hit) => isStation(s, to) || (special(s) === 'fly' && s.held && airTiles(s).includes(hit));

// 그쪽을 보고 옆 칸으로 출발한다. 막혔으면 다른 축으로, 그쪽도 안 되면 보기만 한다
function setOff(s, [dir, side], ev) {
  const high = s.alt >= 0.5;
  let to = ahead(cellOf(s), dir);
  const hit = hitAt(s, to, high), push = hit === 'crate' ? pushCrate(s, to, dir, ev) : null;
  s.facing = dir;
  if (hit && !push) {
    if (!side || holdsAim(s, to, hit) || hitAt(s, ahead(cellOf(s), side), high)) { blocked(s, hit, ev); return false; }
    s.facing = side;
    to = ahead(cellOf(s), side);
  }
  leave(s, to, push);
  return true;
}

function leave(s, to, push) {
  const from = cellOf(s), slide = s.alt === 0 && tileAt(s, ...from) === ICE;
  s.go = { from, to, t: 0, dur: 1 / cellSpeed(s, from, slide), slide, push };
}

const cellSpeed = (s, cell, slide) => speedHere(s, ...mid(cell)) * (slide ? SLIDE : 1);

// 얼음 칸에 들어섰으면 오던 쪽(dir)으로 계속 간다: 얼음이 끝나는 첫 칸 또는 막힌 곳 앞까지.
// 바라보는 쪽(facing)이 아니다: 미끄러지는 중에 도구를 쓰면 옆을 돌아본다
function slideOn(s, dir) {
  if (s.alt > 0 || tileAt(s, ...cellOf(s)) !== ICE) return;
  const to = ahead(cellOf(s), dir);
  if (hitAt(s, to, false)) return;
  leave(s, to, null);
  s.next = null;
}

// 가던 칸으로 left초만큼 간다. 앞 반 칸은 떠나는 칸, 뒤 반 칸은 들어선 칸의 빠르기. 남은 시간을 돌려준다(닿으면 s.go = null)
function advance(s, left) {
  const g = s.go;
  let p = g.t / g.dur;
  while (left > 0 && p < 1) {
    const first = p < 0.5 - 1e-9, end = first ? 0.5 : 1;
    const v = cellSpeed(s, first ? g.from : g.to, g.slide), need = (end - p) / v;
    g.dur = 1 / v;
    if (left < need) { p += left * v; left = 0; } else { p = end; left -= need; }
  }
  g.t = p * g.dur;
  const d = [g.to[0] - g.from[0], g.to[1] - g.from[1]];
  [s.x, s.y] = p < 1 ? ahead(mid(g.from), d, p) : mid(g.to);
  if (g.push) [g.push.x, g.push.y] = [s.x - 0.5 + d[0], s.y - 0.5 + d[1]];   // 상자는 로봇 앞에 붙어 같이 간다
  if (p >= 1) s.go = null;
  return left;
}

// to 칸의 나무 상자를 한 칸 밀 수 있으면 그 상자, 아니면 null
function pushCrate(s, to, dir, ev) {
  const c = canPush(s) && s.crates.find(o => o.x === to[0] && o.y === to[1]);
  if (!c) return null;
  const [nx, ny] = ahead(to, dir);
  if (Math.abs(nx - c.home[0]) > PUSH_MAX || Math.abs(ny - c.home[1]) > PUSH_MAX) return null;
  if (!EMPTY.includes(tileAt(s, nx, ny)) || s.crates.some(o => o.x === nx && o.y === ny)) return null;
  ev.push({ type: 'push', id: c.id });
  return c;
}

// 칸 사이에서 뛰거나 튀어 오르면 가던 길을 그만둔다. 밀던 상자는 다음 칸에 맞춰 놓는다
function dropGo(s) {
  const g = s.go;
  if (g && g.push) [g.push.x, g.push.y] = [2 * g.to[0] - g.from[0], 2 * g.to[1] - g.from[1]];
  s.go = s.next = null;
}

// ── 특수 동작 ──
// 날기: 떠오르기와 제자리에서 내려오기는 play.js와 같다. 칸 사이에서는 두 칸 다 내려앉을 수 있을 때만 낮아지고 가운데에서 닿는다
function flyGrid(s, hold, dt, ev) {
  if (hold || !s.go) { fly(s, hold, dt, ev); return; }
  if (s.alt > 0 && !hitAt(s, s.go.from, false) && !hitAt(s, s.go.to, false)) s.alt = Math.max(SKIM, s.alt - dt / RISE);
}

// 점프·로켓: 지금 선 칸에서 온 칸 수만큼 앞 칸 가운데로. 못 내리면 한 칸씩 줄이고, 내릴 데가 없으면 그 칸 가운데로 돌아온다
function startHop(s, kind, dirs, ev) {
  const h = HOP[kind], base = cellOf(s);
  dropGo(s);
  if (!dirs.length) dirs = [s.facing];
  const dir = dirs.find(d => planHop(s, base, d, h.dist).ok) || dirs[0];
  const p = planHop(s, base, dir, h.dist);
  s.facing = dir;
  s.air = { kind, t: 0, dur: h.dur, from: [s.x, s.y], to: mid(p.to), home: mid(base), peak: h.peak * (light(s) ? 1.25 : 1), bad: !p.ok };
  ev.push({ type: kind });
}

// n칸 안에서 내릴 수 있는 가장 먼 칸. 없으면 ok: false이고, to는 돌아오기 전까지 날아갈 칸(높은 것 앞)
function planHop(s, base, dir, n) {
  let to = base, land = null, over = true;   // over: 여기까지 모두 넘을 수 있는 칸이었나
  for (let i = 1; i <= n; i++) {
    const c = ahead(base, dir, i), t = tileAt(s, ...c);
    if (!passable(s, t, false) && !airTiles(s).includes(t)) {
      over = false;
      if (!LOW.includes(t)) break;
    }
    if (over && !hitAt(s, c, false)) land = c;
    to = c;
  }
  return { to: land || to, ok: !!land };
}

// 놀거리가 띄워 올린 로봇(playtools bounce)은 지금 선 칸 가운데에 내린다. 내릴 수 없는 칸 위였으면 그냥 떠서 간다
function landInCell(s) {
  const c = cellOf(s), hit = hitAt(s, c, false);
  if (hit && !(hit === 'crate' && s.go && s.go.push)) { s.air = null; return; }   // 지금 밀고 있는 상자는 dropGo가 비켜 놓는다
  dropGo(s);
  s.air.to = mid(c);
}
