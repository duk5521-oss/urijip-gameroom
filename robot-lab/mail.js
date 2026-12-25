// 마을의 택배와 깜짝 사건: DOM·타이머 없는 순수 모듈. region.goal.type이 'mail'이면 playtools.js가 넘긴다.
// 선반(post)과 이웃(homes의 host)은 막힌 칸이고, 로봇은 그 앞에 서서 집게·택배 걸이를 쓴다(바라보는 쪽은 상관없다).
// 시간제한도 분실도 없다: 택배는 늘 셋이고 선반·로봇 손·이웃 가운데 한 곳에만 있다(땅에 내려놓지 않는다).
// 자리: 지도 데이터·mailAction·mailTarget의 x,y는 칸 번호, 사건(t.event)의 x,y는 로봇처럼 가운데 좌표다.
import { capacity } from './cook.js';
import { tileAt } from './play.js';
import { pathTo } from './rules.js';
import { HOMES, STAMP_IDS, EVENT_IDS, stampOf } from './neighbors.js';

const COUNT = 3;                                // 선반에 오는 택배 수
const FIRST = ['bakery', 'fire', 'diving'];     // 우표가 하나도 없을 때 첫 세 집
const REACH = 1.2;        // 선반·이웃·고양이에 손이 닿는 거리(가운데끼리), 아기 오리가 로봇을 알아보는 거리
const REST = 3;           // 셋을 다 드린 뒤 새 택배가 올 때까지(초)
// 이웃: 이 몸짓으로 몇 초 있으면 다음 몸짓. open(상자 열기)이 끝날 때 우표를 준다. away(곰이 불 끄러 감)는 사건이 되돌린다
const MOOD = { open: ['happy', 1.2], happy: ['wait', 2], tilt: ['wait', 1.2] };
const DUCK = { gap: 0.9, lost: 4, speed: 4, home: 2 };   // 뒤따르는 거리, 이보다 벌어지면 곁으로 폴짝, 빠르기(칸/초), 엄마를 알아보는 거리
const CAT = { fly: 1.5, tramp: 0.8 };                    // 날아서, 트램펄린을 밟아서 구하는 거리
const SMOKE = { water: 1.5, bell: 0.8, come: 2.5, back: 2 };   // 물대포·종이 닿는 거리, 곰이 달려오는 시간, 끄고 나서 돌아갈 때까지(초)
const GONE = 3;           // 푼 사건은 이만큼 뒤 사라진다(초)

export const mails = region => !!region.goal && region.goal.type === 'mail';   // 택배를 나르는 지역인가
export { capacity as handCap };   // 한 번에 드는 수: 식당과 같다

const away = (s, x, y) => Math.hypot(x - s.x, y - s.y);          // 로봇에서 (x, y)까지
const awayFrom = (s, [x, y]) => away(s, x + 0.5, y + 0.5);       // 로봇에서 칸 가운데까지
const setMood = (host, mood) => { host.mood = mood; host.t = 0; };

// ── 상태 ──
// dex: 도감에 있는 id들(생물·음식이 섞여 있어도 된다)
export function newTown(region, robot, dex, rand = Math.random) {
  const t = {
    parcels: [], served: 0, round: 0, news: [],
    hosts: Object.fromEntries(region.homes.map(h => [h.id, { mood: 'wait', t: 0 }])),
    event: null,
    // 안에서만 쓰는 값: 아는 우표(도감 + 이번에 받은 것), 스크루인가, 새 택배가 올 때까지 남은 초, 새 사건을 기다리나, 지난 사건, 길 안내 기억
    known: new Set(STAMP_IDS.filter(id => (dex || []).includes(id))), swims: robot.move === 'screw', rand, rest: 0, due: false, last: null, way: null,
  };
  t.parcels = newParcels(region, t);
  return t;
}

// 새 택배 셋: 우표 없는 집 먼저(스크루는 물에서 가까운 순), 모자라면 받은 집(되도록 방금 드린 집은 빼고)
function newParcels(region, t) {
  const just = t.parcels.map(p => p.home), got = h => t.known.has(stampOf(h.id)), out = [];
  const add = h => { if (h && out.length < COUNT) out.push(h); };
  const any = list => list[Math.floor(t.rand() * list.length)];
  if (!t.known.size) FIRST.forEach(id => add(region.homes.find(h => h.id === id)));
  if (t.swims) region.homes.filter(h => !got(h) && !out.includes(h)).sort((a, b) => toWater(region, a) - toWater(region, b)).forEach(add);
  for (const ok of [h => !got(h), h => got(h) && !just.includes(h.id), got]) {
    const left = () => region.homes.filter(h => ok(h) && !out.includes(h));
    for (const far of [0, 1, 2]) if (!out.some(h => h.far === far)) add(any(left().filter(h => h.far === far)));   // 가까운 곳, 중간, 먼 곳
    while (out.length < COUNT && left().length) add(any(left()));
  }
  return out.map((h, slot) => ({ home: h.id, state: 'shelf', slot }));
}
// 이웃에서 가장 가까운 물까지(곧은 거리)
function toWater(region, { host: [hx, hy] }) {
  let d = Infinity;
  region.map.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === 'w') d = Math.min(d, Math.hypot(x - hx, y - hy)); });
  return d;
}

const homeOf = (s, id) => s.region.homes.find(h => h.id === id);
// 선반에서 이 택배가 놓인 칸(세 자리를 선반 폭에 고르게)
const slotAt = ({ x, y, w }, { slot }) => [x + (slot + 0.5) * w / COUNT - 0.5, y];

// ── 지금 누르면 할 일 ──
// { act, target: { id: 집 또는 사건 id, x, y } } 또는 null. 여럿이면 가장 가까운 것. 상태는 바꾸지 않는다
export function mailAction(s, side) {
  const t = s.town, part = s.robot && s.robot[side];
  if (!t) return null;
  const e = t.event && t.event.state !== 'done' ? t.event : null, acts = [];
  const add = (act, id, [x, y]) => acts.push({ act, target: { id, x, y } });
  if (part === 'water' && e && e.id === 'smoke' && away(s, e.x, e.y) <= SMOKE.water) add('splash', e.id, s.region.events.smoke.at);
  if (part === 'claw' || part === 'hook') {
    if (e && e.id === 'cat' && away(s, e.x, e.y) <= REACH) add('save', e.id, s.region.events.cat.tree);
    if (!s.air && s.alt === 0) { pickAct(s, add); hostAct(s, add); }   // 땅에 있을 때만 집고 드린다
  }
  const far = a => awayFrom(s, [a.target.x, a.target.y]);
  return acts.sort((a, b) => far(a) - far(b))[0] || null;
}

// 선반 앞이면 남은 택배 가운데 로봇에서 가까운 것
function pickAct(s, add) {
  const { post } = s.region, { parcels } = s.town;
  const nearX = Math.max(post.x + 0.5, Math.min(post.x + post.w - 0.5, s.x));   // 선반에서 가장 가까운 칸 가운데
  if (away(s, nearX, post.y + 0.5) > REACH || parcels.filter(p => p.state === 'held').length >= capacity(s)) return;
  const far = p => awayFrom(s, slotAt(post, p));
  const [p] = parcels.filter(q => q.state === 'shelf').sort((a, b) => far(a) - far(b));
  if (p) add('pick', p.home, slotAt(post, p));
}

// 이웃 앞: 이 집 택배를 들었으면 드리고, 다른 집 것만 들었으면 이웃이 갸웃한다.
// 선물을 열고 기뻐하는 동안과 곰이 자리를 비운 동안은 아무 일도 없다
function hostAct(s, add) {
  const { hosts, parcels } = s.town, held = parcels.filter(p => p.state === 'held');
  if (!held.length) return;
  for (const { id, host } of s.region.homes) {
    const { mood } = hosts[id];
    if (awayFrom(s, host) > REACH || (mood !== 'wait' && mood !== 'tilt')) continue;
    if (held.some(p => p.home === id)) add('give', id, host);
    else if (mood === 'wait') add('wrong', id, host);
  }
}

// ── 도구 쓰기: mailAction이 고른 일을 그대로 한다 ──
// 우표는 드린 순간 news에 남고(바로 떠나도 앱이 저장한다), stamp 이벤트는 tickMail에서만 난다
export function useMail(s, side) {
  const a = mailAction(s, side), ev = [];
  if (!a) return ev;
  const t = s.town, { id } = a.target, parcel = t.parcels.find(p => p.home === id);
  if (a.act === 'pick') { parcel.state = 'held'; ev.push({ type: 'pick', home: id }); }
  else if (a.act === 'give') {
    parcel.state = 'done';
    t.served++;
    earn(t, id);
    setMood(t.hosts[id], 'open');
    ev.push({ type: 'give', home: id, gift: HOMES[id].gift });
    if (!t.event && !t.known.has(stampOf('duck'))) startEvent(s, 'duck', ev);   // 처음 온 날에는 첫 배달 뒤에 아기 오리
  } else if (a.act === 'wrong') { setMood(t.hosts[id], 'tilt'); ev.push({ type: 'wrong', home: id }); }
  else solve(s, ev);   // save, splash
  return ev;
}

const earn = (t, id) => { t.known.add(stampOf(id)); t.news.push(stampOf(id)); };
// 우표를 앱에 알린다
function tell(t, id, ev) {
  t.news = t.news.filter(n => n !== stampOf(id));
  ev.push({ type: 'stamp', stamp: stampOf(id) });
}

// ── 매 프레임: 사건, 새 택배, 이웃 ──
export function tickMail(s, dt, ev) {
  const t = s.town;
  tickEvent(s, dt, ev);
  if (t.rest > 0 && (t.rest -= dt) <= 1e-9) {
    t.rest = 0; t.round = 0;
    t.parcels = newParcels(s.region, t);
    t.due = !t.event || t.event.state === 'done';   // 안 푼 사건이 있으면 그대로 둔다
    ev.push({ type: 'parcels' });
  }
  if (t.due && !t.event) {
    t.due = false;
    // 우표 없는 사건부터, 다 있으면 돌아가며
    startEvent(s, EVENT_IDS.find(id => !t.known.has(stampOf(id))) || EVENT_IDS[(EVENT_IDS.indexOf(t.last) + 1) % EVENT_IDS.length], ev);
  }
  for (const [id, host] of Object.entries(t.hosts)) {
    host.t += dt;
    const next = MOOD[host.mood];
    if (!next || host.t < next[1] - 1e-9) continue;
    if (host.mood === 'open') {
      tell(t, id, ev);
      ev.push({ type: 'goal', done: ++t.round, total: COUNT });
      if (t.round === COUNT) { t.rest = REST; ev.push({ type: 'complete' }); }
    }
    setMood(host, next[0]);
  }
}

// ── 깜짝 사건: 한 번에 하나. 안 풀면 그대로 남는다 ──
function setEvent(e, state, ev) { e.state = state; e.t = 0; ev.push({ type: 'event', id: e.id, state }); }
function startEvent(s, id, ev) {
  const { at, tree } = s.region.events[id], [x, y] = at || tree;
  s.town.last = id;
  s.town.event = { id, state: 'new', x: x + 0.5, y: y + 0.5, t: 0 };
  ev.push({ type: 'event', id, state: 'new' });
}
function solve(s, ev) { earn(s.town, s.town.event.id); setEvent(s.town.event, 'done', ev); }

function tickEvent(s, dt, ev) {
  const t = s.town, e = t.event;
  if (!e) return;
  e.t += dt;
  if (e.state !== 'done') TICK[e.id](s, e, dt, ev);
  if (e.state !== 'done') return;
  if (t.news.includes(stampOf(e.id))) tell(t, e.id, ev);
  if (e.id === 'duck') { const [x, y] = s.region.events.duck.to; walk(e, x + 0.5, y + 0.5, dt); }   // 엄마 곁으로
  if (t.hosts.fire.mood === 'away' && e.t >= SMOKE.back - 1e-9) setMood(t.hosts.fire, 'wait');
  if (e.t >= GONE - 1e-9) t.event = null;
}

const TICK = {
  duck(s, e, dt, ev) {
    if (e.state === 'new') {
      if (away(s, e.x, e.y) > REACH) return;
      setEvent(e, 'follow', ev);
    }
    if (away(s, e.x, e.y) > DUCK.lost || ev.some(o => o.type === 'link')) beside(s, e);
    else walk(e, s.x, s.y, dt);
    if (awayFrom(s, s.region.events.duck.to) <= DUCK.home) solve(s, ev);
  },
  cat(s, e, dt, ev) {
    const tramp = (s.region.toys || []).find(o => o.id === s.region.events.cat.tramp);
    if (s.alt >= 0.5 ? away(s, e.x, e.y) <= CAT.fly : tramp && awayFrom(s, [tramp.x, tramp.y]) <= CAT.tramp) solve(s, ev);
  },
  smoke(s, e, dt, ev) {
    const bear = s.town.hosts.fire;
    if (e.state === 'coming') { if (e.t >= SMOKE.come - 1e-9) solve(s, ev); return; }
    // 곰이 선물을 여는 중이면 우표를 준 다음에 달려간다
    if (awayFrom(s, s.region.events.smoke.bell) > SMOKE.bell || bear.mood === 'open') return;
    setMood(bear, 'away');
    setEvent(e, 'coming', ev);
  },
};

// 오리가 (x, y) 쪽으로 걸어가 0.9칸 앞에서 선다. 강이나 턱은 폴짝 넘는다(막히지 않는다)
function walk(e, x, y, dt) {
  const d = Math.hypot(x - e.x, y - e.y), go = Math.min(d - DUCK.gap, DUCK.speed * dt);
  if (go <= 0) return;
  e.x += (x - e.x) / d * go; e.y += (y - e.y) / d * go;
}
// 로봇 뒤, 벽이면 옆이나 앞에 다시 나타난다
function beside(s, e) {
  const n = Math.hypot(...s.facing) || 1, fx = s.facing[0] / n * DUCK.gap, fy = s.facing[1] / n * DUCK.gap;
  const spots = [[-fx, -fy], [fy, -fx], [-fy, fx], [fx, fy]].map(([dx, dy]) => [s.x + dx, s.y + dy]);
  [e.x, e.y] = spots.find(([x, y]) => tileAt(s, Math.floor(x), Math.floor(y)) !== '#') || [s.x, s.y];
}

// ── 다음에 갈 곳(길 안내) ──
// 화살표가 가리킬 칸 { x, y } 또는 null. home을 주면 그 택배를 위해 갈 곳, 없으면 든 것부터
export function mailTarget(s, home) {
  if (!s.town) return null;
  const { parcels } = s.town, { post } = s.region, far = q => awayFrom(s, slotAt(post, q));
  const p = home ? parcels.find(q => q.home === home)
    : parcels.find(q => q.state === 'held') || parcels.filter(q => q.state === 'shelf').sort((a, b) => far(a) - far(b))[0];
  if (!p || p.state === 'done') return null;
  return via(s, p.state === 'held' ? homeOf(s, p.home).host : slotAt(post, p));
}

// (x, y) 앞까지 가는 길에 엘리베이터를 타야 하면 그 타는 곳. 매 프레임 불러도 되게 로봇이 선 칸이 바뀔 때만 다시 찾는다
function via(s, [x, y]) {
  const cell = [Math.floor(s.x), Math.floor(s.y)], key = [cell, x, y].join();
  const t = s.town, links = s.region.links || [];
  if (!links.length) return { x, y };
  if (!t.way || t.way.key !== key) {
    // 이웃·선반이 선 칸은 막혀 있으니 그 칸만 열어 놓고 길을 찾는다
    const cx = Math.round(x), map = s.tiles.map((row, i) => (i === y ? `${row.slice(0, cx)}.${row.slice(cx + 1)}` : row));
    const path = pathTo({ ...s.region, map, start: cell }, s.robot, cx, y) || [];
    // 길에서 처음 타는 것(이어 타야 하면 먼저 탈 것부터 가리킨다)
    const lift = path.findIndex((k, i) => links.some(l => k === l.from.join() && path[i + 1] === l.to.join()));
    t.way = { key, at: lift < 0 ? [x, y] : path[lift].split(',').map(Number) };
  }
  return { x: t.way.at[0], y: t.way.at[1] };
}
