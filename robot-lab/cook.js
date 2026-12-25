// 로봇 식당의 주문과 요리: DOM·타이머 없는 순수 모듈. region.goal.type이 'cook'이면 playtools.js가 넘긴다.
// 기구·재료 선반·손님·먹보 통(region.stations의 device·bin·seat·trash)은 한 칸짜리이고 x,y는 칸 번호다. 로봇은 바로 옆 칸에서 바라보고 쓴다.
// 주문과 똑같은 음식만 손님이 받는다. 시간제한도 벌점도 없다: 음식은 타지 않고, 잘못 든 것은 먹보 통이 먹는다.
import { frontCell } from './gridmove.js';
import { FOODS, TOOLS, DISHES, DISH_IDS, GUEST_IDS, MYSTERY, STAGES, openAt } from './dishes.js';

// 저절로 익는 시간(초). flipped: 팬에서 뒤집은 다음. 냄비는 시간 대신 STIR번 젓는다(국자를 끼면 한 번)
export const COOK = { pan: 3, flipped: 1, mixer: 1.5, oven: 3 };
export const STIR = 3;
const FULL = 3;           // 기구 하나에 들어가는 재료 수
// 손님: 이 몸짓으로 몇 초 있으면 다음 몸짓. leave가 끝나면 그 자리에 새 손님이 들어온다. wait는 음식을 받을 때까지
const SEAT = { eat: ['leave', 2.5], leave: ['enter', 1], enter: ['wait', 1] };
const FIRST = ['dish-strawberry', 'dish-berrymilk', 'dish-kimchi'];   // 식당에 처음 왔을 때 첫 세 주문
const LAST = STAGES[STAGES.length - 1].at, AFTER = 5;   // 파츠를 다 받은 뒤에는 다섯 명마다 목표 한 번
const KEEP = 0.4;         // 방금 한 일을 이 시간(초) 안에는 되돌리지 않는다(두 집게를 함께 눌러도 헛일이 되지 않게)
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export const cooks = region => !!region.goal && region.goal.type === 'cook';   // 요리하는 지역인가
const count = (s, id) => s.ab.tools[id] || 0;
const cellOf = s => [Math.floor(s.x), Math.floor(s.y)];
// 한 번에 드는 수: 택배 걸이가 있거나 집게가 둘이면 2, 집게 하나면 1
export const capacity = s => (count(s, 'hook') ? 2 : Math.min(2, count(s, 'claw')));

// ── 상태 ──
// dex: 도감에 있는 id들(바다 생물이 섞여 있어도 된다), served: 지금까지 맞게 드린 손님 수(저장된 값)
// seen: 걷은 천의 기록 menu.3·7·12(app.js가 걷을 때 적는다). 여기 없는 천은 덮인 채로 시작하고, 화면이 openStage로 걷는다
export function newKitchen(region, opts, rand = Math.random) {
  const { dex = [], seen = [], served = 0 } = opts || {};
  const of = kind => (region.stations || []).filter(o => o.kind === kind).map(({ kind: _, ...o }) => o);
  const k = {
    // state: idle(넣는 중) → cook(익는 중) → done(담을 차례). 팬은 cook → flip(뒤집을 차례) → cook(flipped), 냄비는 stir(저을 차례)
    // t: 그 상태로 있은 초, stir: 남은 젓기, dish: 만드는 음식(MYSTERY일 수도. idle이면 null)
    devices: of('device').map(d => ({ ...d, foods: [], state: 'idle', t: 0, stir: 0, flipped: false, dish: null })),
    bins: of('bin'),
    // dish: 주문한 음식, mood: wait eat leave enter, ate: 받아서 먹은 음식(아직이면 null)
    seats: of('seat').map(o => ({ ...o, guest: null, dish: null, mood: 'wait', t: 0, ate: null })),
    trash: of('trash')[0] || null,
    hold: [], served, stage: STAGES.filter(o => o.at <= served && seen.includes(`menu.${o.at}`)).reduce((_, o) => o.at, 0),
    tap: null,   // 마지막에 누른 주문의 음식 id. 화면(kitchenui.js)이 적고, 드리면 지워진다
    flipTried: false,
    round: 0,    // 처음 임무(손님 셋)에서 채운 수
    // 안에서만 쓰는 값: 아는 음식(도감 + 이번에 드린 것), 남은 첫 주문, 다음 tick에 알릴 드린 음식, 방금 드린 음식, 방금 쓴 곳 { id, left: 남은 초 }
    known: new Set(DISH_IDS.filter(id => dex.includes(id))), first: served ? [] : [...FIRST], news: [], last: null,
    took: null, total: region.goal.count, rand,
  };
  k.round = Math.min(served, k.total);
  for (const seat of k.seats) invite(k, seat);
  return k;
}

// 자리에 새 손님과 새 주문: 손님도 음식도 다른 자리와 겹치지 않게. 열린 음식 가운데 도감에 없는 것부터, 다음은 방금 드린 것이 아닌 것
function invite(k, seat) {
  const others = k.seats.filter(o => o !== seat), any = list => list[Math.floor(k.rand() * list.length)];
  const free = openAt(k.stage).dishes.filter(id => !others.some(o => o.dish === id));
  const fresh = free.filter(id => !k.known.has(id)), other = free.filter(id => id !== k.last);
  seat.guest = any(GUEST_IDS.filter(id => id !== seat.guest && !others.some(o => o.guest === id)));
  seat.dish = k.first.shift() || any(fresh.length ? fresh : other.length ? other : free);
  seat.ate = null;
}

// 손님 수로는 열렸어야 할 데까지. 아직 안 걷은 천이 있나
const due = k => STAGES.filter(o => o.at <= k.served).reduce((_, o) => o.at, 0);
export const covered = s => due(s.kitchen) > s.kitchen.stage;
// 천 걷기: 손님 수에 맞는 데까지 연다. 새로 열린 것이 없으면 []
// 다시 들어와서 아직 아무것도 시작하지 않았으면 기다리던 손님도 새 음식을 주문한다
export function openStage(s) {
  const k = s.kitchen, was = openAt(k.stage), to = due(k);
  if (!covered(s)) return [];
  k.stage = to;
  const now = openAt(to), added = key => now[key].filter(id => !was[key].includes(id)), dishes = added('dishes');
  if (k.last === null && !k.hold.length && k.devices.every(d => d.state === 'idle' && !d.foods.length)) reorder(k, dishes);
  return [{ type: 'open', foods: added('foods'), tools: added('tools'), dishes }];
}

// 이미 만들어 본 음식을 기다리던 자리(없으면 끝자리)의 주문을 새로 열린 음식으로 바꾼다. 손님은 그대로
function reorder(k, dishes) {
  const again = k.seats.filter(o => k.known.has(o.dish)), left = [...dishes];
  for (const seat of again.length ? again : k.seats.slice(-1)) {
    const fresh = left.filter(id => !k.known.has(id)), from = fresh.length ? fresh : left;
    if (!from.length) break;
    if (k.tap === seat.dish) k.tap = null;
    seat.dish = from[Math.floor(k.rand() * from.length)];
    left.splice(left.indexOf(seat.dish), 1);
  }
}

// ── 주문과 견주기 ──
const isOpen = (k, o) => { const d = o.food ? FOODS[o.food] : o.tool ? TOOLS[o.tool] : null; return !!d && d.open <= k.stage; };   // 천이 걷힌 선반·기구인가
const within = (a, b) => a.every(f => b.includes(f));
const same = (a, b) => a.length === b.length && within(a, b);
const holds = (k, kind, id) => k.hold.some(h => h.kind === kind && h.id === id);
const entering = seat => (seat.mood === 'enter' ? 1 : 0);
const oldest = (a, b) => entering(a) - entering(b) || b.t - a.t;   // 오래 기다린 차례. 막 들어오는 손님은 맨 나중
// 아직 음식을 못 받은 손님: 마지막에 누른 주문, 그다음 오래 기다린 차례
const orders = k => k.seats.filter(o => o.mood === 'wait' || o.mood === 'enter').sort((a, b) => (b.dish === k.tap) - (a.dish === k.tap) || oldest(a, b));
const ordered = (k, dish) => orders(k).some(o => o.dish === dish);
// 그 음식을 이미 들고 있거나 만드는 중인가
const underway = (k, dish) => holds(k, 'dish', dish) || k.devices.some(d => d.state !== 'idle' && d.dish === dish);
const matches = (d, dish) => DISHES[dish].tool === d.tool && same(DISHES[dish].foods, d.foods);

// 지금 누르면 어떤 주문이 되나(초록): 그 손님 자리. 아니면 null
export const readySeat = (k, d) => (d.state === 'idle' && orders(k).find(o => matches(d, o.dish))) || null;

// 넣은 재료로 조리하면: { dish } 차림표의 음식 / { short: 자리, missing } 모자라서 시작하지 않음 / { mystery: true, why, wrong, seat }
export function judge(k, d) {
  const ready = readySeat(k, d), dish = ready ? ready.dish : openAt(k.stage).dishes.find(id => matches(d, id));
  if (dish) return { dish };
  const lack = o => DISHES[o.dish].foods.filter(f => !d.foods.includes(f));
  const part = orders(k).filter(o => DISHES[o.dish].tool === d.tool && within(d.foods, DISHES[o.dish].foods))
    .sort((a, b) => (b.dish === k.tap) - (a.dish === k.tap) || lack(a).length - lack(b).length)[0];
  return part ? { short: part, missing: lack(part) } : { mystery: true, ...blame(k, d) };
}

// 무엇이 틀렸나: { why: 'tool', wrong: [], seat } 재료는 맞고 기구가 다름 / { why: 'food', wrong: 섞인 다른 재료, seat }
// seat는 견준 주문. 이 기구를 쓰는 주문 가운데 누른 것, 가장 비슷한 것, 오래 기다린 것 차례. 기다리는 손님이 없으면 null
function blame(k, d) {
  const list = orders(k), foods = o => DISHES[o.dish].foods, here = list.filter(o => DISHES[o.dish].tool === d.tool);
  const other = list.find(o => same(foods(o), d.foods)) || (!here.length && list.find(o => within(d.foods, foods(o))));
  if (other && DISHES[other.dish].tool !== d.tool) return { why: 'tool', wrong: [], seat: other };
  const alike = o => d.foods.filter(f => foods(o).includes(f)).length;
  const seat = (here.length ? here : list).sort((a, b) => (b.dish === k.tap) - (a.dish === k.tap) || alike(b) - alike(a))[0] || null;
  const wrong = seat ? d.foods.filter(f => !foods(seat).includes(f)) : [];
  return { why: 'food', wrong: wrong.length ? wrong : [...d.foods], seat };
}

// ── 지금 누르면 할 일 ──
// { act, at: [x, y], target: 기구·선반·자리·먹보 통, i: 쓰거나 돌려보낼 든 것의 순서(없으면 -1) } 또는 null. 상태는 바꾸지 않는다
// cook은 모자라면 시작하지 않고 short만 난다(judge로 미리 알 수 있다). 자리에서 refuse는 주문과 다른 음식이라는 뜻(no)
export function actionAt(s, side) {
  const part = s.robot && s.robot[side];
  if (!s.kitchen || s.air || s.alt > 0) return null;
  // 기구·선반·손님·먹보 통을 바라보면 그곳만 쓴다(익는 팬을 보며 눌렀는데 등 뒤 선반으로 돌아서지 않게)
  const f = frontCell(s), { devices, bins, seats, trash } = s.kitchen;
  if ([...devices, ...bins, ...seats, trash].some(o => o && o.x === f[0] && o.y === f[1])) {
    const a = actOn(s, part, ...f);
    return a && !early(s, a) ? a : null;
  }
  // 다른 곳을 보고 있으면 옆 칸 가운데 할 일이 있는 딱 한 곳(고개만 저을 곳은 빼고)
  const [x, y] = cellOf(s);
  const near = DIRS.map(d => actOn(s, part, x + d[0], y + d[1])).filter(a => a && a.act !== 'refuse' && !isShort(s, a) && !early(s, a));
  return near.length === 1 ? near[0] : null;
}

const action = (act, o, i = -1) => ({ act, at: [o.x, o.y], target: o, i });
const isShort = (s, a) => a.act === 'cook' && !!judge(s.kitchen, a.target).short;
const early = (s, a) => !!s.kitchen.took && s.kitchen.took.id === a.target.id && (['take', 'putback', 'gulp'].includes(a.act) || isShort(s, a));

// 그 칸에서 이 도구가 할 일. 천에 덮인 곳은 없는 것과 같다
function actOn(s, part, x, y) {
  const k = s.kitchen, here = o => o.x === x && o.y === y, d = k.devices.find(here), bin = k.bins.find(here), seat = k.seats.find(here);
  if (part === 'flipper') return d && d.state === 'flip' ? action('flip', d) : null;
  if (part === 'ladle') return d && d.state === 'stir' ? action('stir', d) : null;
  if (part !== 'claw' && part !== 'hook') return null;
  if (d) return isOpen(k, d) ? deviceAct(s, d) : null;
  if (bin) return isOpen(k, bin) ? binAct(s, bin) : null;
  if (seat) return seatAct(k, seat);
  return k.trash && here(k.trash) ? trashAct(k) : null;
}

// 돌려보내거나 버릴 재료의 순서: 아직 안 만든 주문에 안 쓰는 것부터, 없으면 먼저 든 것. 재료가 없으면 -1
function spare(k) {
  const need = orders(k).filter(o => !underway(k, o.dish)).flatMap(o => DISHES[o.dish].foods);
  const i = k.hold.findIndex(h => h.kind === 'food' && !need.includes(h.id));
  return i >= 0 ? i : k.hold.findIndex(h => h.kind === 'food');
}

function binAct(s, bin) {
  const k = s.kitchen, i = k.hold.findIndex(h => h.kind === 'food' && h.id === bin.food);
  if (i >= 0) return action('putback', bin, i);
  if (k.hold.length < capacity(s)) return action('take', bin);
  const old = spare(k);
  return old >= 0 ? action('swap', bin, old) : action('refuse', bin);
}

function seatAct(k, seat) {
  if (seat.mood !== 'wait') return null;
  const right = k.hold.findIndex(h => h.kind === 'dish' && h.id === seat.dish);
  if (right >= 0) return action('serve', seat, right);
  const any = k.hold.findIndex(h => h.kind === 'dish');
  return any >= 0 ? action('refuse', seat, any) : null;
}

// 먹보 통: 수수께끼 요리 → 주문에 없는 음식 → 재료. 지금 주문에 맞는 음식은 먹지 않는다
function trashAct(k) {
  if (!k.hold.length) return null;
  const mystery = k.hold.findIndex(h => h.id === MYSTERY), i = mystery >= 0 ? mystery : k.hold.findIndex(h => h.kind === 'dish' && !ordered(k, h.id));
  const eat = i >= 0 ? i : spare(k);
  return eat >= 0 ? action('gulp', k.trash, eat) : action('refuse', k.trash);
}

function deviceAct(s, d) {
  const k = s.kitchen;
  if (d.state === 'flip' || d.state === 'stir') return action(d.state, d);
  if (d.state === 'done') {
    if (k.hold.length < capacity(s)) return action('plate', d);
    const old = spare(k);   // 손이 모자라면 든 재료를 돌려보내고 담는다
    return old >= 0 ? action('plate', d, old) : action('refuse', d);
  }
  if (d.state !== 'idle') return null;
  if (readySeat(k, d) || d.foods.length >= FULL) return action('cook', d);   // 초록이면 무엇을 들고 있든 조리(더 넣어 망치지 않게)
  if (k.hold.some(h => h.kind === 'food')) { const i = foodFor(k, d); return i >= 0 ? action('put', d, i) : action('refuse', d); }
  // 빈 기구: 이 기구를 쓰는 주문이 있으면 무엇이 필요한지 보여 준다(short)
  return d.foods.length || judge(k, d).short ? action('cook', d) : null;
}

// 이 기구에 넣을 든 재료의 순서: 아직 안 만든 주문에 맞는 것 → 다른 주문에 맞는 것 → 이 기구의 주문에 들어가는 것 → 아무거나.
// 같으면 누른 주문의 것, 먼저 든 것. 이미 든 재료뿐이면 -1
function foodFor(k, d) {
  const list = orders(k).filter(o => DISHES[o.dish].tool === d.tool);
  const score = f => Math.min(9, ...list.map(o => {
    const { foods } = DISHES[o.dish];
    if (!foods.includes(f)) return 9;
    return (within(d.foods, foods) ? (underway(k, o.dish) ? 2 : 0) : 4) + (o.dish === k.tap ? 0 : 1);
  }));
  let best = -1;
  k.hold.forEach((h, i) => {
    if (h.kind === 'food' && !d.foods.includes(h.id) && (best < 0 || score(h.id) < score(k.hold[best].id))) best = i;
  });
  return best;
}

// ── 도구 쓰기: actionAt이 고른 일을 그대로 한다 ──
const setState = (d, state) => { d.state = state; d.t = 0; };

export function useKitchen(s, side) {
  const a = actionAt(s, side), ev = [];
  if (!a) return ev;
  const k = s.kitchen, o = a.target, [x, y] = cellOf(s);
  s.facing = [o.x - x, o.y - y];   // 쓰는 쪽을 본다
  const drop = () => k.hold.splice(a.i, 1)[0];
  if (['take', 'putback', 'swap', 'put', 'plate', 'gulp'].includes(a.act)) k.took = { id: o.id, left: KEEP };
  if (a.act === 'take') { k.hold.push({ kind: 'food', id: o.food }); ev.push({ type: 'take', food: o.food }); }
  else if (a.act === 'putback') ev.push({ type: 'putback', food: drop().id });
  else if (a.act === 'swap') {
    const old = drop().id;
    k.hold.push({ kind: 'food', id: o.food });
    ev.push({ type: 'swap', food: o.food, old });
  } else if (a.act === 'refuse') ev.push(k.seats.includes(o) ? { type: 'no', seat: o.id, dish: k.hold[a.i].id } : { type: 'refuse' });
  else if (a.act === 'put') { const food = drop().id; o.foods.push(food); ev.push({ type: 'put', id: o.id, food }); }
  else if (a.act === 'cook') cook(k, o, ev);
  else if (a.act === 'flip') flip(s, o, ev);
  else if (a.act === 'stir') {
    o.stir = count(s, 'ladle') ? 0 : o.stir - 1; o.t = 0;
    ev.push({ type: 'stir', id: o.id, left: o.stir });
    if (!o.stir) finish(k, o, ev);
  } else if (a.act === 'plate') {
    if (a.i >= 0) ev.push({ type: 'putback', food: drop().id });
    k.hold.push({ kind: 'dish', id: o.dish });
    ev.push({ type: 'plated', id: o.id, dish: o.dish });
    setState(o, 'idle'); Object.assign(o, { foods: [], flipped: false, dish: null });
  } else if (a.act === 'gulp') { const h = drop(); ev.push({ type: 'gulp', kind: h.kind, id: h.id }); }
  else if (a.act === 'serve') {
    const dish = drop().id;
    Object.assign(o, { mood: 'eat', t: 0, ate: dish });
    k.known.add(dish); k.served++; k.news.push(dish); k.last = dish;
    if (k.tap === dish) k.tap = null;
    ev.push({ type: 'serve', seat: o.id, dish });
  }
  return ev;
}

function cook(k, d, ev) {
  const j = judge(k, d);
  if (j.short) { ev.push({ type: 'short', seat: j.short.id, missing: j.missing }); return; }
  d.dish = j.dish || MYSTERY; d.flipped = false; d.stir = d.tool === 'pot' ? STIR : 0;
  setState(d, d.tool === 'pot' ? 'stir' : 'cook');
  ev.push({ type: 'cook', id: d.id, tool: d.tool, dish: d.dish });
}

// 뒤집개가 없으면 처음 한 번은 천장에 붙는다(다시 굽는다. 재료는 남는다)
function flip(s, d, ev) {
  setState(d, 'cook');
  d.flipped = !!count(s, 'flipper') || s.kitchen.flipTried;
  if (!d.flipped) s.kitchen.flipTried = true;
  ev.push(d.flipped ? { type: 'flip', id: d.id } : { type: 'funny', kind: 'flipfail' });
}

// 까닭은 다 된 때의 주문표로 다시 본다(익는 동안 손님이 바뀌었을 수 있다)
function finish(k, d, ev) {
  setState(d, 'done');
  if (d.dish !== MYSTERY) { ev.push({ type: 'ready', id: d.id, dish: d.dish }); return; }
  const { why, wrong, seat } = blame(k, d);
  ev.push({ type: 'mystery', id: d.id, why, wrong, seat: seat && seat.id });
}

// ── 매 프레임: 조리, 손님 ──
// 먹기 시작(dish)·goal·reward·complete는 드린 바로 다음 tick에 이 순서로 난다:
// world.js가 step의 dish 이벤트에 새 음식인지 적고, 세 번째 손님의 음식도 축하보다 먼저 도감에 들어간다.
// goal의 total은 다음 파츠를 받는 손님 수(12명 뒤로는 다섯 명마다)
export function tickKitchen(s, dt, ev) {
  const k = s.kitchen;
  if (k.took && (k.took.left -= dt) <= 1e-9) k.took = null;
  while (k.news.length) {
    const dish = k.news.shift(), done = k.served - k.news.length;
    const next = STAGES.find(o => o.at >= done), total = next ? next.at : LAST + Math.ceil((done - LAST) / AFTER) * AFTER;
    k.round = Math.min(done, k.total);
    ev.push({ type: 'dish', dish }, { type: 'goal', done, total });
    if (next && next.at === done) ev.push({ type: 'reward', ...next });
    if (done === k.total) ev.push({ type: 'complete' });
  }
  for (const d of k.devices) {
    d.t += dt;
    if (d.state !== 'cook' || d.t < COOK[d.flipped ? 'flipped' : d.tool] - 1e-9) continue;
    if (d.tool === 'pan' && !d.flipped) setState(d, 'flip');
    else finish(k, d, ev);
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
// { x, y, act: 거기서 할 일(집게·걸이로) } 또는 null. 익는 중인 기구나 막 들어오는 손님이면 기다렸다가 할 일이다.
// dish를 주면 그 주문을 위해 갈 곳(주문이 없으면 null). 이대로만 따라가면 언제나 손님이 채워진다
const go = (o, act) => (o ? { x: o.x, y: o.y, act } : null);
const near = s => (a, b) => Math.hypot(a.x + 0.5 - s.x, a.y + 0.5 - s.y) - Math.hypot(b.x + 0.5 - s.x, b.y + 0.5 - s.y);
const later = d => go(d, d.state === 'cook' ? (d.tool === 'pan' && !d.flipped ? 'flip' : 'plate') : d.state === 'done' ? 'plate' : d.state);

export function nextTarget(s, dish) {
  const k = s.kitchen;
  if (!k || !capacity(s)) return null;
  const list = orders(k).sort(oldest), closest = l => l.sort(near(s))[0];
  const only = dish && list.find(o => o.dish === dish);
  if (dish && !only) return null;
  const mine = list.filter(o => holds(k, 'dish', o.dish)), open = k.devices.filter(d => isOpen(k, d));
  const full = k.hold.length >= capacity(s), food = spare(k) >= 0;

  // 드리기 → 음식으로만 손이 꽉 찼으면 먹보 통
  if (only && mine.includes(only)) return go(only, 'serve');
  const give = closest(mine.filter(o => o.mood === 'wait'));
  if (give && (!only || (full && !food))) return go(give, 'serve');
  const junk = k.hold.some(h => h.kind === 'dish' && !ordered(k, h.id));
  if (full && !food && junk && k.trash) return go(k.trash, 'gulp');

  // 뒤집기·젓기 → 담기
  const now = open.filter(d => (d.state === 'flip' || d.state === 'stir') && (!only || d.dish === only.dish));
  if (now.length) return later(closest(now));
  const todo = (only ? [only] : list).filter(o => !underway(k, o.dish)).map(o => plan(s, o, open, full, food)).filter(Boolean)
    .sort((a, b) => a.rank - b.rank || a.lack - b.lack);   // 같으면 오래 기다린 주문
  const [best] = todo;
  const wanted = d => (only ? d.dish === only.dish : ordered(k, d.dish)) && !holds(k, 'dish', d.dish);
  const done = (!full || food) && closest(open.filter(d => d.state === 'done' && wanted(d)));
  // 손이 꽉 찼으면 든 재료부터 넣는다(애써 가져온 재료를 돌려보내지 않게)
  if (done && !(full && !only && todo.some(t => t.rank === PUT))) return go(done, 'plate');
  // 조리 → 든 재료 넣기 → 다음 재료(또는 막힌 기구 비우기)
  if (best) return best.to;

  // 지금 할 일이 없으면: 버릴 음식, 익는 기구, 막 들어오는 손님 차례로 기다린다
  if (junk && !only && k.trash) return go(k.trash, 'gulp');
  const busy = open.filter(d => d.state === 'cook' && (!only || d.tool === DISHES[only.dish].tool));
  const wait = closest(busy.filter(wanted)) || closest(busy);
  if (wait) return later(wait);
  return mine.length ? go(mine[0], 'serve') : only ? nextTarget(s) : null;
}

// 그 주문을 만들려면 지금 할 일 { rank, lack: 모자란 재료 수, to } 또는 null(기다려야 한다).
// 벌인 일을 먼저 끝내고, 새로 벌일 때는 오래 기다린 주문부터
const READY = 0, PUT = 1, STARTED = 2, NEW = 3;
function plan(s, order, open, full, food) {
  const k = s.kitchen, { foods, tool } = DISHES[order.dish], closest = l => l.sort(near(s))[0], tools = open.filter(d => d.tool === tool);
  const slot = tools.filter(d => d.state === 'idle' && within(d.foods, foods)).sort((a, b) => b.foods.length - a.foods.length || near(s)(a, b))[0];
  if (!slot) return clear(s, tools, full, food);
  const lack = foods.filter(f => !slot.foods.includes(f)), started = slot.foods.length ? STARTED : NEW;
  if (!lack.length) return { rank: READY, lack: 0, to: go(slot, 'cook') };
  if (lack.some(f => holds(k, 'food', f))) return { rank: PUT, lack: lack.length, to: go(slot, 'put') };
  const bin = (!full || food) && closest(k.bins.filter(b => lack.includes(b.food)));
  return bin ? { rank: started, lack: started === NEW ? 0 : lack.length, to: go(bin, full ? 'swap' : 'take') } : null;
}

// 쓸 기구가 모두 다른 것으로 차 있다: 다 된 것은 담고, 잘못 넣은 것은 그대로 조리해서 치운다. 그 전에 든 재료는 도로 넣는다
function clear(s, tools, full, food) {
  const k = s.kitchen, step = to => (to ? { rank: NEW, lack: 0, to } : null);
  const done = (!full || food) && tools.find(d => d.state === 'done');
  if (done) return step(go(done, 'plate'));
  const stuck = tools.find(d => d.state === 'idle' && !judge(k, d).short);
  if (!stuck) return null;
  if (!food || deviceAct(s, stuck).act === 'cook') return step(go(stuck, 'cook'));
  const held = k.hold[spare(k)].id;
  return step(go(k.bins.find(b => b.food === held), 'putback') || go(k.trash, 'gulp'));
}
