// 로봇 식당의 주문과 요리: DOM·타이머 없는 순수 모듈. region.goal.type이 'cook'이면 playtools.js가 넘긴다.
// 팬·재료 통·식탁(region.stations)은 한 칸짜리이고 x,y는 칸 번호다. 로봇은 바로 옆 칸에서 바라보고 쓴다.
// 시간제한도 틀린 답도 없다: 음식은 타지 않고, 주문과 다른 음식도 똑같이 센다.
import { frontCell } from './gridmove.js';
import { DISHES, DISH_IDS, GUEST_IDS, dishOf } from './dishes.js';

// 팬: 이 상태로 몇 초 있으면 다음 상태. empty → raw(붓기) → golden → flipped(뒤집기) → done → 접시에 담으면 empty
export const COOK = { raw: ['golden', 3], flipped: ['done', 2] };
// 손님: 이 몸짓으로 몇 초 있으면 다음 몸짓. leave가 끝나면 그 자리에 새 손님이 들어온다. wait는 음식을 받을 때까지
const SEAT = { eat: ['leave', 2.5], leave: ['enter', 1], enter: ['wait', 1] };
const FIRST = ['dish-plain', 'dish-strawberry', 'dish-banana'];   // 도감에 음식이 하나도 없을 때 첫 세 주문
const LADLE = 2;          // 국자는 이만큼 떨어진 칸의 빈 팬까지 붓는다(대각선도 한 칸)
const KEEP = 0.4;         // 꺼낸 재료를 이 시간(초) 안에는 같은 통에 도로 넣지 않는다(두 집게를 함께 눌러도 헛일이 되지 않게)
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export const cooks = region => !!region.goal && region.goal.type === 'cook';   // 요리하는 지역인가
const count = (s, id) => s.ab.tools[id] || 0;
const cellOf = s => [Math.floor(s.x), Math.floor(s.y)];

// ── 상태 ──
// dex: 도감에 있는 id들(바다 생물이 섞여 있어도 된다)
export function newKitchen(region, dex, rand = Math.random) {
  const of = kind => (region.stations || []).filter(o => o.kind === kind).map(({ id, x, y, food }) => ({ id, x, y, ...(food && { food }) }));
  const known = new Set(DISH_IDS.filter(id => (dex || []).includes(id)));
  const k = {
    pans: of('pan').map(p => ({ ...p, state: 'empty', t: 0, food: null })),
    bins: of('bin'),
    // dish: 주문한 음식, ate: 받아서 먹은 음식(아직이면 null)
    seats: of('seat').map(o => ({ ...o, guest: null, dish: null, mood: 'wait', t: 0, match: false, ate: null })),
    hold: [], served: 0, flipTried: false,
    // 안에서만 쓰는 값: 아는 음식(도감 + 이번에 드린 것), 남은 첫 주문, 다음 tick에 알릴 드린 음식, 지난 complete 뒤로 먹은 손님 수,
    // 방금 재료를 꺼낸 통 { id, left: 도로 넣지 않을 남은 초 }
    known, first: known.size ? [] : [...FIRST], news: [], round: 0, total: region.goal.count, rand, took: null,
  };
  for (const seat of k.seats) invite(k, seat);
  return k;
}

// 자리에 새 손님과 새 주문: 손님도 음식도 다른 자리와 겹치지 않게. 도감에 없는 음식부터 주문한다
function invite(k, seat) {
  const others = k.seats.filter(o => o !== seat), any = list => list[Math.floor(k.rand() * list.length)];
  const free = DISH_IDS.filter(id => !others.some(o => o.dish === id)), fresh = free.filter(id => !k.known.has(id));
  seat.guest = any(GUEST_IDS.filter(id => id !== seat.guest && !others.some(o => o.guest === id)));
  seat.dish = k.first.shift() || any(fresh.length ? fresh : free);
  seat.match = false; seat.ate = null;
}

// 한 번에 드는 수: 택배 걸이가 있거나 집게가 둘이면 2, 집게 하나면 1
export const capacity = s => (count(s, 'hook') ? 2 : Math.min(2, count(s, 'claw')));

// ── 지금 누르면 할 일 ──
// { act, at: [x, y], target: 팬·재료 통·식탁, i: 쓰거나 돌려보낼 든 것의 순서(없으면 -1) } 또는 null. 상태는 바꾸지 않는다
export function actionAt(s, side) {
  const part = s.robot && s.robot[side];
  if (!s.kitchen || s.air || s.alt > 0) return null;
  if (part === 'ladle') return ladleAct(s);
  const front = actOn(s, part, ...frontCell(s));
  if (front) return early(s, front) ? null : front;   // 방금 꺼낸 통 앞에서는 옆 칸으로도 돌아서지 않는다
  // 바라보는 칸에 할 일이 없으면 옆 칸 가운데 할 일이 있는 딱 한 곳(고개만 저을 곳은 빼고)
  const [x, y] = cellOf(s);
  const near = DIRS.map(d => actOn(s, part, x + d[0], y + d[1])).filter(a => a && a.act !== 'refuse' && !early(s, a));
  return near.length === 1 ? near[0] : null;
}

const action = (act, o, i = -1) => ({ act, at: [o.x, o.y], target: o, i });
const firstOf = (k, kind) => k.hold.findIndex(h => h.kind === kind);   // 먼저 든 것
const early = (s, a) => a.act === 'putback' && !!s.kitchen.took && s.kitchen.took.id === a.target.id;
const ordering = seat => seat.mood === 'wait' || seat.mood === 'enter';

// 그 칸에서 이 도구가 할 일
function actOn(s, part, x, y) {
  const k = s.kitchen, here = list => list.find(o => o.x === x && o.y === y), pan = here(k.pans);
  if (part === 'flipper') return pan && pan.state === 'golden' ? action('flip', pan) : null;
  if (part !== 'claw' && part !== 'hook') return null;
  if (pan) return panAct(s, pan);
  const full = k.hold.length >= capacity(s), food = firstOf(k, 'food');
  const bin = here(k.bins);
  if (bin) {
    const same = k.hold.findIndex(h => h.kind === 'food' && h.id === bin.food);
    if (same >= 0) return action('putback', bin, same);
    if (!full) return action('take', bin);
    return food >= 0 ? action('swap', bin, food) : action('refuse', bin);
  }
  const seat = here(k.seats);
  if (!seat || seat.mood !== 'wait') return null;
  const right = k.hold.findIndex(h => h.kind === 'dish' && h.id === seat.dish), i = right >= 0 ? right : firstOf(k, 'dish');
  return i >= 0 ? action('serve', seat, i) : null;
}

// 팬 앞 순서: 붓기 → 든 재료 올리기 → 뒤집기 → 담기(애써 가져온 재료를 못 올리고 담아 버리지 않게)
function panAct(s, pan) {
  const k = s.kitchen, food = firstOf(k, 'food');
  if (pan.state === 'empty') return action('pour', pan);
  if (food >= 0 && pan.food === null) {
    // 아직 안 드린 주문에 맞는 재료 먼저
    const wanted = k.hold.findIndex(h => h.kind === 'food' && k.seats.some(o => ordering(o) && o.dish === dishOf(h.id)));
    return action('top', pan, wanted >= 0 ? wanted : food);
  }
  if (pan.state === 'golden') return action('flip', pan);
  if (pan.state !== 'done') return null;
  if (k.hold.length < capacity(s)) return action('plate', pan);
  return food >= 0 ? action('plate', pan, food) : action('refuse', pan);   // 손이 모자라면 먼저 든 재료를 돌려보낸다
}

const near = s => (a, b) => Math.hypot(a.x + 0.5 - s.x, a.y + 0.5 - s.y) - Math.hypot(b.x + 0.5 - s.x, b.y + 0.5 - s.y);
// 국자가 닿는 빈 팬들(가까운 것부터)
function ladlePans(s) {
  const [x, y] = cellOf(s);
  return s.kitchen.pans.filter(p => p.state === 'empty' && Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= LADLE).sort(near(s));
}
function ladleAct(s) { const [p] = ladlePans(s); return p ? action('pour', p) : null; }

// ── 도구 쓰기: actionAt이 고른 일을 그대로 한다 ──
const setPan = (pan, state, ev) => { pan.state = state; pan.t = 0; ev.push({ type: 'pan', id: pan.id, state }); };

export function useKitchen(s, side) {
  const a = actionAt(s, side), ev = [];
  if (!a) return ev;
  const k = s.kitchen, o = a.target, [x, y] = cellOf(s), dir = [o.x - x, o.y - y];
  if (Math.abs(dir[0]) + Math.abs(dir[1]) === 1) s.facing = dir;   // 쓰는 쪽을 본다(국자로 멀리 부을 때는 그대로)
  const drop = () => k.hold.splice(a.i, 1)[0].id;
  if (a.act === 'take' || a.act === 'swap') k.took = { id: o.id, left: KEEP };
  if (a.act === 'take') { k.hold.push({ kind: 'food', id: o.food }); ev.push({ type: 'take', food: o.food }); }
  else if (a.act === 'putback') ev.push({ type: 'putback', food: drop() });
  else if (a.act === 'swap') {
    const old = drop();
    k.hold.push({ kind: 'food', id: o.food });
    ev.push({ type: 'swap', food: o.food, old });
  } else if (a.act === 'refuse') ev.push({ type: 'refuse' });
  else if (a.act === 'pour') for (const p of s.robot[side] === 'ladle' ? ladlePans(s) : [o]) setPan(p, 'raw', ev);
  else if (a.act === 'top') { o.food = drop(); ev.push({ type: 'top', id: o.id, food: o.food }); }
  else if (a.act === 'flip') flip(s, o, ev);
  else if (a.act === 'plate') {
    if (a.i >= 0) ev.push({ type: 'putback', food: drop() });
    const dish = dishOf(o.food);
    k.hold.push({ kind: 'dish', id: dish });
    Object.assign(o, { state: 'empty', t: 0, food: null });
    ev.push({ type: 'plated', id: o.id, dish });
  } else if (a.act === 'serve') {
    const dish = drop(), match = dish === o.dish;
    Object.assign(o, { mood: 'eat', t: 0, match, ate: dish });
    k.known.add(dish); k.served++; k.news.push(dish);
    ev.push({ type: 'serve', seat: o.id, dish, match });
  }
  return ev;
}

// 뒤집개가 없으면 처음 한 번은 천장에 붙는다(팬에서 다시 굽는다. 올린 재료는 남는다)
function flip(s, pan, ev) {
  if (count(s, 'flipper') || s.kitchen.flipTried) { setPan(pan, 'flipped', ev); return; }
  s.kitchen.flipTried = true;
  pan.state = 'raw'; pan.t = 0;
  ev.push({ type: 'funny', kind: 'flipfail' });
}

// ── 매 프레임: 굽기, 손님 ──
// 먹기 시작(dish)·goal·complete는 드린 바로 다음 tick에 이 순서로 난다:
// world.js가 step의 dish 이벤트에 새 음식인지 적고, 세 번째 손님의 음식도 축하보다 먼저 도감에 들어간다
export function tickKitchen(s, dt, ev) {
  const k = s.kitchen;
  if (k.took && (k.took.left -= dt) <= 1e-9) k.took = null;
  for (const dish of k.news.splice(0)) {
    k.round++;
    ev.push({ type: 'dish', dish }, { type: 'goal', done: k.round, total: k.total });
    if (k.round >= k.total) { k.round = 0; ev.push({ type: 'complete' }); }
  }
  for (const pan of k.pans) {
    const next = COOK[pan.state];
    if (!next) continue;
    pan.t += dt;
    if (pan.t >= next[1] - 1e-9) setPan(pan, next[0], ev);
  }
  for (const seat of k.seats) {
    seat.t += dt;
    const next = SEAT[seat.mood];
    if (!next || seat.t < next[1] - 1e-9) continue;
    [seat.mood] = next; seat.t = 0;
    if (seat.mood !== 'enter') continue;
    invite(k, seat);
    ev.push({ type: 'guest', seat: seat.id, guest: seat.guest, dish: seat.dish });
  }
}

// ── 다음에 갈 곳(길 안내) ──
// { x, y, act: 거기서 할 일 } 또는 null. dish를 주면 그 주문을 위해 갈 곳
const NEXT = { empty: 'pour', raw: 'flip', golden: 'flip', flipped: 'plate', done: 'plate' };   // 굽는 중이면 기다렸다가 할 일
const go = (o, act) => (o ? { x: o.x, y: o.y, act } : null);

export function nextTarget(s, dish) {
  const k = s.kitchen;
  if (!k) return null;
  const holds = (kind, id) => k.hold.some(h => h.kind === kind && h.id === id);
  const pan = ok => k.pans.filter(ok).sort(near(s))[0], bin = food => k.bins.find(b => b.food === food);
  const batter = p => p.state !== 'empty' && p.food === null;
  const empty = p => p.state === 'empty', batters = k.pans.filter(batter).length;
  // 든 재료를 올릴 팬: 반죽이 있는 팬, 없으면 빈 팬에 붓기부터. keep: 재료 없이 구울 몫으로 남겨 둘 반죽 수(빈 팬이 없으면 그것이라도)
  const toTop = (keep = 0) => go(batters > keep && pan(batter), 'top') || go(pan(empty), 'pour') || go(pan(batter), 'top');
  const waiting = k.seats.filter(o => o.mood === 'wait').sort(near(s));
  if (dish) {
    const { food } = DISHES[dish];
    if (holds('dish', dish)) return go(k.seats.find(o => ordering(o) && o.dish === dish), 'serve');
    // 음식으로 손이 꽉 찼으면 재료도 음식도 더 못 든다: 먼저 가까운 손님께
    if (k.hold.length && k.hold.length >= capacity(s) && firstOf(k, 'food') < 0) return go(waiting[0], 'serve');
    // 그 팬에서 할 일(굽는 중이면 기다렸다가 할 일)
    const use = p => { const a = p && panAct(s, p); return p ? go(p, a && a.act !== 'refuse' ? a.act : NEXT[p.state]) : null; };
    const bare = state => pan(p => p.state === state && p.food === null);
    if (!food) return use(bare('done') || bare('golden') || bare('empty') || pan(batter) || pan(() => true));
    const on = pan(p => p.food === food);
    if (on) return use(on);
    return holds('food', food) ? toTop() || use(pan(() => true)) : go(bin(food), 'take');
  }
  if (firstOf(k, 'dish') >= 0 && waiting.length) return go(waiting.find(o => holds('dish', o.dish)) || waiting[0], 'serve');
  // 아직 손에 없는 주문. 오래 기다린 것부터(t는 그 몸짓으로 있은 시간이라, 막 들어오는 손님은 기다리는 손님 뒤)
  const need = k.seats.filter(o => ordering(o) && !holds('dish', o.dish))
    .sort((a, b) => (a.mood === 'enter') - (b.mood === 'enter') || b.t - a.t).map(o => DISHES[o.dish].food);
  const plain = need.includes(null), keep = plain ? 1 : 0;
  if (firstOf(k, 'food') >= 0 && k.pans.some(p => p.food === null)) return toTop(keep);
  const golden = pan(p => p.state === 'golden');
  if (golden) return go(golden, 'flip');
  const free = k.hold.length < capacity(s);
  const plate = free || firstOf(k, 'food') >= 0;   // 재료를 들고 있으면 돌려보내고 담을 수 있다
  const done = plate && pan(p => p.state === 'done' && (p.food || plain));
  if (done) return go(done, 'plate');
  // 새로 시작할 일: 아직 굽지 않는 주문 가운데 가장 오래 기다린 것. 구울 팬이 있을 때만(남의 반죽을 쓰거나 재료를 도로 넣지 않게)
  if (pan(empty) || batters > keep) {
    const todo = need.find(f => (f ? free && bin(f) && !holds('food', f) && !k.pans.some(p => p.food === f) : !batters));
    if (todo !== undefined) return todo ? go(bin(todo), 'take') : go(pan(empty), 'pour');
  }
  return plate ? go(pan(p => p.state === 'done'), 'plate') : null;
}
