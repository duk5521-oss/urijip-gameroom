// 탐험 도구·목표·상자·놀거리: DOM·타이머 없는 순수 모듈.
// play.js의 step이 매 프레임 tick을 부르고, 팔 도구 버튼은 useTool을 부른다.
// 물건(items)·상자·놀거리의 x,y는 칸 왼쪽 위라서 가운데는 (x+0.5, y+0.5)다. 로봇 s.x,s.y는 가운데 좌표다.

const REACH = 1.2;        // 집게·택배 걸이·뒤집개·국자가 닿는 반경
const TOUCH = 0.8;        // 놀거리에 닿는 반경
const TOUCH_BIG = 0.55;   // 막힌 칸인 큰 볼거리의 가장자리에 닿는 거리(로봇은 0.35칸까지 다가간다)
const TOY_GAP = 1.5;      // 같은 놀거리(이동 즐길거리)는 1.5초에 한 번
const TOY_REACH = 1.5;    // 도구를 쓰면 앞 1.5칸 안 놀거리가 반응
const BOX_R = 1;          // 상자에 닿는 반경
const SIGHT = { off: 1.2, on: 3, pair: 4.5 };   // 보이는 반경: 조명 꺼짐·없음, 켬, 쌍
const RANGE = 1.5;        // 앞으로 쏘는 도구 사거리(쌍이면 2배)
const BATTER_NEAR = 2;    // 반죽 그릇이 팬에서 이만큼 안에 놓여 있으면 집게로 부을 수 있다
const BAT = 2;            // 뒤집개로 툭 치면 2칸 날아간다
// 팬: 이 상태로 몇 초 있으면 다음 상태
export const COOK = { raw: ['golden', 3], flipped: ['done', 2] };
// 앞 칸을 여는 도구 → 여는 칸(레이저 쌍은 두꺼운 얼음 I도)
const OPENS = { laser: ['i', 'v'], drill: ['b'], rocketgun: ['b'], water: ['v', 'x'] };
const STOP = ['#', 'i', 'I', 'b', 'v'];        // 빛줄기·물줄기가 못 지나가는 칸(열지 못하면 거기서 멈춤)
const NO_ITEM = { land: [...STOP, 'w', 'p'], water: STOP };   // 물건이 날아가 떨어질 수 없는 칸
const NOT_CARRY = ['creature', 'buried', 'pan', 'crate'];
// 로봇을 제자리에서 띄우는 놀거리·즐길거리: [초, 높이]
const BOUNCE = { geyser: [1.0, 1.8], trampoline: [0.8, 1.5], ramp: [0.7, 1.1] };

const tileAt = (s, x, y) => (y >= 0 && y < s.tiles.length && x >= 0 && x < s.tiles[y].length ? s.tiles[y][x] : '#');
const setTile = (s, x, y, t) => { const r = s.tiles[y]; s.tiles[y] = r.slice(0, x) + t + r.slice(x + 1); };
const cx = o => o.x + 0.5, cy = o => o.y + 0.5;
// 로봇에서 놀거리까지 가장 가까운 점 [dx, dy]. 여러 칸짜리(큰 수정)는 차지하는 칸의 가장자리까지
const toPoke = (s, o) => (o.w ? [Math.max(o.x - s.x, 0) || Math.min(o.x + o.w - s.x, 0), Math.max(o.y - s.y, 0) || Math.min(o.y + o.h - s.y, 0)] : [cx(o) - s.x, cy(o) - s.y]);
// 건드리면 반응하는 것: 놀거리 + 음이 있는 큰 볼거리(landmarks의 note, 반응은 toy 종류를 따른다)
const pokable = r => [...(r.toys || []), ...(r.landmarks || []).filter(l => l.note != null)];
const dist = (s, o) => Math.hypot(cx(o) - s.x, cy(o) - s.y);
const count = (s, id) => s.ab.tools[id] || 0;
const inRect = (z, x, y) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h;
const heavy = it => !!it.heavy || it.type === 'heavy';

// createPlay가 상태에 더하는 값
export function toolState() {
  return { toyState: {}, toyLast: {}, toyIn: new Set(), funTile: null, funLast: {}, clawFlipTried: false, goalDone: 0, completed: false };
}

// 지금 보이는 반경(칸)
export function sight(s) {
  if (!s.lampOn) return SIGHT.off;
  return count(s, 'lamp') >= 2 ? SIGHT.pair : SIGHT.on;
}

// 목표를 이루는 조각들: [{key, done, total}]. 화면 글자는 world가 key로 고른다
export function goalParts(s) {
  const g = s.region.goal;
  if (!g) return [];
  const done = type => s.items.filter(i => i.type === type && i.done).length;
  if (g.type === 'sea') {
    const found = s.items.filter(i => i.type === 'creature' && s.found.has(i.id)).length;
    return [{ key: 'creature', done: Math.min(found, g.creatures), total: g.creatures },
      { key: g.carry.item, done: Math.min(done(g.carry.item), 1), total: 1 }];
  }
  if (g.type === 'collect') return [{ key: g.item, done: Math.min(done(g.item), g.count), total: g.count }];
  if (g.type === 'deliver') return [{ key: 'parcel', done: Math.min(done('parcel'), g.count), total: g.count }];
  if (g.type === 'cook') return [{ key: 'pancake', done: Math.min(s.cooked, g.count), total: g.count }];
  return [];
}

export function goalProgress(s) {
  let done = 0, total = 0;
  for (const p of goalParts(s)) { done += p.done; total += p.total; }
  return { done, total, complete: total > 0 && done >= total };
}

// ── 팔 도구 버튼 ──
export function useTool(s, side) {
  const ev = [];
  const part = s.robot && s.robot[side];
  if (!part) return ev;
  const pair = count(s, part) >= 2;
  const range = RANGE * (pair ? 2 : 1);
  const tool = { type: 'tool', part, side };
  ev.push(tool);
  if (OPENS[part]) {
    const { end, cells } = shoot(s, part, pair, range, ev);
    tool.to = end;
    if (part === 'drill') dig(s, cells, ev);
    if (part === 'rocketgun') ev.push({ type: 'firework', x: end[0], y: end[1] });
  } else if (part === 'lamp') {
    s.lampOn = !s.lampOn;
    ev.push({ type: 'lamp', on: s.lampOn });
  } else if (part === 'claw' || part === 'hook') hand(s, part, ev);
  else if (part === 'flipper') flipper(s, ev);
  else if (part === 'ladle') { const p = nearPan(s); if (p && p.pan === 'empty') pour(p, ev); }
  pokeToys(s, part, ev);
  sense(s, ev);
  return ev;
}

// 바라보는 쪽으로 range칸까지 지나는 칸들(로봇이 선 칸부터). d = 그 칸에 처음 들어선 거리
// 대각선으로 벽 두 개가 맞닿은 모서리를 지나면 거기서 끊는다(틈으로 새어 나가지 않게). cut: 끊긴 거리
function ray(s, range) {
  const n = Math.hypot(s.facing[0], s.facing[1]) || 1, ux = s.facing[0] / n, uy = s.facing[1] / n;
  const cells = [];
  for (let i = 0; i <= Math.round(range * 10); i++) {
    const d = i / 10, x = Math.floor(s.x + ux * d), y = Math.floor(s.y + uy * d);
    const last = cells[cells.length - 1];
    if (last && last.x === x && last.y === y) continue;
    if (last && last.x !== x && last.y !== y && STOP.includes(tileAt(s, x, last.y)) && STOP.includes(tileAt(s, last.x, y))) {
      return { ux, uy, cells, cut: d };
    }
    cells.push({ x, y, d });
  }
  return { ux, uy, cells, cut: null };
}

// 앞으로 쏘는 도구: 열 수 있는 칸은 모두 열고(.), 못 여는 벽에서 멈춘다. 끝 점과 지난 칸을 돌려준다
function shoot(s, part, pair, range, ev) {
  const { ux, uy, cells, cut } = ray(s, range);
  const opens = part === 'laser' && pair ? [...OPENS.laser, 'I'] : OPENS[part];
  let end = cut == null ? range : Math.max(0.4, cut);
  const passed = [];
  for (const c of cells) {
    const t = tileAt(s, c.x, c.y);
    if (opens.includes(t)) {
      setTile(s, c.x, c.y, '.');
      ev.push({ type: 'open', tile: t, x: c.x, y: c.y, by: part });
    } else if (STOP.includes(t)) { end = Math.max(0.4, c.d); break; }
    passed.push(c);
  }
  return { end: [s.x + ux * end, s.y + uy * end], cells: passed };
}

// 드릴: 지난 칸에 묻힌 돌이 있으면 꺼낸다(붉은 돌 샘플이 된다)
function dig(s, cells, ev) {
  for (const it of s.items) {
    if (it.type !== 'buried') continue;
    const tx = Math.floor(cx(it)), ty = Math.floor(cy(it));
    if (!cells.some(c => c.x === tx && c.y === ty)) continue;
    it.type = 'sample';
    if (!it.to) it.to = (s.region.goal && s.region.goal.to) || 'home';
    ev.push({ type: 'dig', id: it.id });
  }
}

// ── 들기: 집게 하나는 1개(무거운 것은 집게 둘), 택배 걸이는 2개 ──
// 집게와 택배 걸이는 팬도 다룬다(반죽 그릇 기울이기, 뒤집기). 그래서 걸이만 단 로봇도 요리를 끝낼 수 있다
function hand(s, part, ev) {
  if (clawPan(s, ev)) return;
  if (platePan(s, ev)) return;
  if (s.carrying.length) {
    // 지금 선 곳이 제자리인 물건부터 내린다(택배 걸이로 두 개 들었을 때 맞는 집에 하나만)
    const mine = s.carrying.filter(it => { const z = zoneOf(s, it); return z && inRect(z, s.x, s.y); });
    if (mine.length) { drop(s, mine, ev); return; }
    const cap = count(s, 'hook') ? 2 : 1;
    if (s.carrying.length < cap && grab(s, ev)) return;
    drop(s, [...s.carrying], ev);
    return;
  }
  grab(s, ev);
}

const zoneOf = (s, it) => (it.to && s.region.zones && s.region.zones[it.to]) || null;
const loose = it => !NOT_CARRY.includes(it.type) && !it.done;

function nearest(s, list) {
  let best = null, bd = REACH + 1e-9;
  for (const it of list) { const d = dist(s, it); if (d <= bd) { best = it; bd = d; } }
  return best;
}

function grab(s, ev) {
  const it = nearest(s, s.items.filter(i => loose(i) && !s.carrying.includes(i)));
  if (!it) return false;
  if (heavy(it) && count(s, 'claw') < 2) { ev.push({ type: 'tooHeavy', id: it.id }); return true; }
  s.carrying.push(it);
  ev.push({ type: 'grab', id: it.id });
  return true;
}

// 로봇 앞(바라보는 쪽 0.3칸)에 내려놓는다. 제자리인지는 로봇이 선 곳으로 본다
// 떠 있을 때는 내려놓지 않는다(구덩이·물 위에 떨어져 못 줍게 되지 않게)
function drop(s, list, ev) {
  if (s.air || s.alt > 0) { ev.push({ type: 'noDrop' }); return; }
  const fx = s.x + s.facing[0] * 0.3, fy = s.y + s.facing[1] * 0.3;
  const ok = !NO_ITEM[s.region.medium === 'water' ? 'water' : 'land'].includes(tileAt(s, Math.floor(fx), Math.floor(fy)));
  for (const it of list) {
    s.carrying = s.carrying.filter(c => c !== it);
    it.x = (ok ? fx : s.x) - 0.5; it.y = (ok ? fy : s.y) - 0.5;
    ev.push({ type: 'drop', id: it.id });
    settle(s, it, s.x, s.y, ev);
  }
}

// 물건이 (px, py)에서 멈췄다: 제자리면 다 한 것으로 센다(접시는 팬케이크가 담겼을 때만)
function settle(s, it, px, py, ev) {
  const z = zoneOf(s, it);
  if (it.done || !z || !inRect(z, px, py)) return;
  if (it.type === 'plate') { if (!it.full) return; s.cooked++; } else s.delivered++;
  it.done = true;
  ev.push({ type: 'deliver', id: it.id });
}

// ── 요리: 팬 empty → raw(붓기) → golden(3초) → flipped(뒤집기) → done(2초) → 접시에 담기 ──
const nearPan = s => nearest(s, s.items.filter(i => i.type === 'pan'));
function setPan(p, state, ev) { p.pan = state; p.cook = 0; if (ev) ev.push({ type: 'pan', id: p.id, state }); }
const pour = (p, ev) => setPan(p, 'raw', ev);

// 반죽 그릇을 들고 있거나 팬 가까이 놓여 있으면 집게로 기울여 부을 수 있다
function batterReady(s, p) {
  return s.carrying.some(i => i.type === 'batter')
    || s.items.some(i => i.type === 'batter' && Math.hypot(cx(i) - cx(p), cy(i) - cy(p)) <= BATTER_NEAR);
}

// 집게·걸이로 팬 다루기: 붓기, 뒤집기(뒤집개가 없으면 처음 한 번은 천장에 붙는다)
function clawPan(s, ev) {
  const p = nearPan(s);
  if (!p) return false;
  if (p.pan === 'empty' && batterReady(s, p)) { pour(p, ev); return true; }
  if (p.pan !== 'golden') return false;
  if (!s.clawFlipTried && !count(s, 'flipper')) {
    s.clawFlipTried = true;
    setPan(p, 'raw', null);
    ev.push({ type: 'funny', kind: 'flipfail' });
  } else setPan(p, 'flipped', ev);
  return true;
}

// 다 구운 팬 앞에서 빈 접시를 들고 있으면 팬케이크를 담는다
function platePan(s, ev) {
  const p = nearPan(s);
  const plate = p && p.pan === 'done' && s.carrying.find(i => i.type === 'plate' && !i.full);
  if (!plate) return false;
  plate.full = true;
  setPan(p, 'empty', null);
  ev.push({ type: 'plated', id: plate.id, pan: p.id });
  return true;
}

// 뒤집개: 팬 앞이면 뒤집기만, 아니면 가까운 가벼운 물건을 바라보는 쪽으로 2칸 툭
function flipper(s, ev) {
  const p = nearPan(s);
  if (p) { if (p.pan === 'golden') setPan(p, 'flipped', ev); return; }
  const it = nearest(s, s.items.filter(i => loose(i) && !heavy(i) && !s.carrying.includes(i)));
  if (!it) return;
  const n = Math.hypot(s.facing[0], s.facing[1]) || 1, ux = s.facing[0] / n, uy = s.facing[1] / n;
  const bad = NO_ITEM[s.region.medium === 'water' ? 'water' : 'land'];
  let d = 0;
  for (let k = 1; k <= BAT * 10; k++) {
    if (bad.includes(tileAt(s, Math.floor(cx(it) + ux * k / 10), Math.floor(cy(it) + uy * k / 10)))) break;
    d = k / 10;
  }
  it.x += ux * d; it.y += uy * d;
  ev.push({ type: 'bat', id: it.id });
  settle(s, it, cx(it), cy(it), ev);
}

// ── 놀거리 ──
function poke(s, o, by, ev) {
  if (s.t - (s.toyLast[o.id] ?? -Infinity) < TOY_GAP - 1e-9) return;
  s.toyLast[o.id] = s.t;
  if (o.kind === 'flowerbed' && by === 'water') s.toyState[o.id] = 'bloom';   // 핀 꽃은 계속 남는다
  const e = { type: 'toy', id: o.id, kind: o.toy || o.kind, by };
  if (s.toyState[o.id]) e.state = s.toyState[o.id];
  if (o.note != null) e.note = o.note;   // 수정마다 다른 음
  ev.push(e);
  if (by === 'touch' && BOUNCE[o.kind]) bounce(s, o.kind);
}

// 도구를 쓰면 앞 1.5칸 안(바로 곁은 방향 상관없이) 놀거리가 반응한다
function pokeToys(s, part, ev) {
  for (const o of pokable(s.region)) {
    const [vx, vy] = toPoke(s, o), d = Math.hypot(vx, vy);
    if (d <= TOY_REACH && (d < 0.6 || vx * s.facing[0] + vy * s.facing[1] >= 0)) poke(s, o, part, ev);
  }
}

// 제자리에서 띄웠다가 같은 자리에 내려놓는다(play.js hop이 움직인다)
function bounce(s, kind) {
  if (s.air) return;
  const [dur, peak] = BOUNCE[kind];
  s.air = { kind: 'bounce', t: 0, dur, from: [s.x, s.y], to: [s.x, s.y], peak };
}

// ── 매 프레임 ──
export function tick(s, dt, ev) {
  for (const p of s.items) {
    const next = p.type === 'pan' && COOK[p.pan];
    if (!next) continue;
    p.cook += dt;
    if (p.cook >= next[1] - 1e-9) setPan(p, next[0], ev);
  }
  sense(s, ev);
}

// 로봇 둘레를 살핀다: 든 물건 따라오기, 보이는 생물·숨은 상자, 상자 열기, 놀거리, 즐길거리, 목표
function sense(s, ev) {
  for (const it of s.carrying) { it.x = s.x - 0.5; it.y = s.y - 0.5; }
  const r = sight(s) + 1e-9;
  for (const it of s.items) {
    if (it.type === 'creature' && !s.found.has(it.id) && dist(s, it) <= r) {
      s.found.add(it.id);
      ev.push({ type: 'found', id: it.id });
    }
  }
  for (const b of s.boxesLeft) if (b.hidden && s.lampOn && dist(s, b) <= r) b.seen = true;
  s.boxesLeft = s.boxesLeft.filter(b => {
    if (dist(s, b) > BOX_R + 1e-9 || (b.hidden && !s.lampOn)) return true;
    ev.push({ type: 'box', boxId: b.id, part: b.part, hidden: !!b.hidden });
    return false;   // 한 번 열면 다시 나오지 않는다
  });
  // 놀거리: 반경 안에 들어서는 순간(땅 가까이 있을 때) 반응
  for (const o of pokable(s.region)) {
    const inside = Math.hypot(...toPoke(s, o)) <= (o.w ? TOUCH_BIG : TOUCH);
    if (inside && !s.toyIn.has(o.id) && s.alt < 0.5) poke(s, o, 'touch', ev);
    if (inside) s.toyIn.add(o.id); else s.toyIn.delete(o.id);
  }
  // 이동 즐길거리: 맞는 이동 파츠로 그 칸에 들어설 때
  const tx = Math.floor(s.x), ty = Math.floor(s.y), k = `${tx},${ty}`;
  if (k !== s.funTile) {
    s.funTile = k;
    const f = (s.region.fun || []).find(f => f.x === tx && f.y === ty && f.move === s.ab.move);
    if (f && s.t - (s.funLast[k] ?? -Infinity) >= TOY_GAP - 1e-9) {
      s.funLast[k] = s.t;
      ev.push({ type: 'fun', kind: f.kind });
      if (BOUNCE[f.kind]) bounce(s, f.kind);
    }
  }
  checkGoal(s, ev);
}

function checkGoal(s, ev) {
  const p = goalProgress(s);
  if (p.done > s.goalDone) { s.goalDone = p.done; ev.push({ type: 'goal', done: p.done, total: p.total }); }
  if (p.complete && !s.completed) { s.completed = true; ev.push({ type: 'complete' }); }
}
