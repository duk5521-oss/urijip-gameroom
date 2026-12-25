// 로봇 식당의 주문과 요리(cook.js), 음식·재료·기구·손님 데이터(dishes.js): 작은 가짜 주방에서 본다.
import { test, eq, ok, near } from './harness.js';
import { createPlay, step, useTool, goalParts } from '../play.js';
import { newKitchen, capacity, actionAt, useKitchen, tickKitchen, nextTarget, judge, readySeat, openStage, covered, cooks } from '../cook.js';
import { FOODS, TOOLS, DISHES, DISH_IDS, MYSTERY, STAGES, openAt, GUESTS, GUEST_IDS } from '../dishes.js';
import { DEX } from '../creatures.js';
import { REGIONS } from '../regions.js';

// 벽을 따라 기구 다섯, 선반 열넷, 손님 셋, 먹보 통. 로봇은 1~3줄을 다닌다
const MAP = ['#############', '#...........#', '#...........#', '#...........#', '#############'];
const st = (kind, id, x, y, more) => ({ id, kind, x, y, ...more });
const DEVICES = [['pan1', 'pan', 3], ['pan2', 'pan', 5], ['mixer', 'mixer', 7], ['pot', 'pot', 9], ['oven', 'oven', 11]].map(([id, tool, x]) => st('device', id, x, 0, { tool }));
const SPOTS = [[1, 0], [2, 0], [4, 0], [6, 0], [8, 0], [10, 0], [0, 1], [0, 2], [0, 3], [12, 1], [12, 2], [12, 3], [1, 4], [11, 4]];
const BINS = Object.keys(FOODS).map((food, i) => st('bin', `bin-${food}`, ...SPOTS[i], { food }));
const SEATS = [3, 6, 9].map((x, i) => st('seat', `seat${i + 1}`, x, 4));
const STATIONS = [...DEVICES, ...BINS, ...SEATS, st('trash', 'trash', 5, 4)];
const area = (more = {}) => ({
  id: 'test', medium: 'land', grid: true, map: MAP, start: [6, 2], items: [], boxes: [], stations: STATIONS,
  goal: { type: 'cook', count: 3, needsAny: ['claw', 'hook'] }, ...more,
});
const arms = (left, right) => ({ body: 'core', move: 'wheel', left, right });
const seeded = (n = 1) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const ONE = arms('lamp', 'claw'), TWO = arms('claw', 'claw'), HOOK = arms('lamp', 'hook'), FLIPPER = arms('flipper', 'claw'), LADLE = arms('ladle', 'claw');

// orders: 세 자리의 주문을 정해 둔다(기다린 시간은 첫 자리가 가장 길다). seen: 안 주면 마지막 천만 빼고 다 걷은 기록
function play(robot = ONE, { served = 0, dex = [], seen = STAGES.filter(o => o.at < served).map(o => `menu.${o.at}`), orders, seed = 7, stage } = {}, more) {
  const r = area(more), s = createPlay(r, robot, { boxes: [] }), k = s.kitchen = newKitchen(r, { dex, seen, served }, seeded(seed));
  if (stage != null) k.stage = stage;
  if (orders) k.seats.forEach((o, i) => Object.assign(o, { dish: `dish-${orders[i]}`, mood: 'wait', t: 9 - i }));
  return s;
}
const UP = [0, -1], DOWN = [0, 1], LEFT = [-1, 0], RIGHT = [1, 0];
const put = (s, x, y, facing) => { s.x = x + 0.5; s.y = y + 0.5; s.facing = facing; };
const face = (s, o) => put(s, ...(o.x === 0 ? [1, o.y, LEFT] : o.x === 12 ? [11, o.y, RIGHT] : o.y ? [o.x, 3, DOWN] : [o.x, 1, UP]));
const at = (s, id) => STATIONS.find(o => o.id === id);
const act = (s, id, side = 'right') => { face(s, at(s, id)); const a = actionAt(s, side); return a && a.act; };
// 그 앞에 서서 누른다(두 번 눌림 방지 시간은 지났다고 본다)
const use = (s, id, side = 'right') => { face(s, at(s, id)); s.kitchen.took = null; return useKitchen(s, side); };
const dev = (s, id) => s.kitchen.devices.find(d => d.id === id);
const load = (s, id, ...foods) => Object.assign(dev(s, id), { state: 'idle', t: 0, foods, dish: null });
const seat = (s, i) => s.kitchen.seats[i];
const types = evs => evs.map(e => e.type);
const pick = (evs, type) => evs.filter(e => e.type === type);
const food = id => ({ kind: 'food', id }), dish = id => ({ kind: 'dish', id: `dish-${id}` });
const wait = (s, sec) => { const out = []; for (let i = 0; i < Math.round(sec / 0.05); i++) tickKitchen(s, 0.05, out); return out; };
const next = (s, d) => { const n = nextTarget(s, d); return n && [n.act, STATIONS.find(o => o.x === n.x && o.y === n.y).id]; };

// ── 차림표 ──
test('차림표: 12가지, 기구와 재료 묶음이 모두 다르다', () => {
  eq(DISH_IDS.map(id => [id, DISHES[id].name, DISHES[id].foods.join(), DISHES[id].tool, DISHES[id].open, DISHES[id].fact]), [   // 설계서 표 그대로
    ['dish-strawberry', '딸기 팬케이크', 'dough,strawberry', 'pan', 0, '딸기 겉에 콕콕 박힌 것이 진짜 열매예요'],
    ['dish-kimchi', '김치전', 'dough,kimchi', 'pan', 0, '김치는 소금에 절인 배추로 만들어요'],
    ['dish-berrymilk', '딸기 우유', 'strawberry,milk', 'mixer', 0, '믹서 날이 돌며 회오리를 만들어요'],
    ['dish-bananamilk', '바나나 우유', 'banana,milk', 'mixer', 0, '바나나 나무는 사실 커다란 풀이에요'],
    ['dish-tomatosoup', '토마토 수프', 'tomato,milk', 'pot', 3, '빨간색은 토마토 속 색소 덕분이에요'],
    ['dish-pajeon', '파전', 'dough,pajeon', 'pan', 3, '파의 하얀 줄기 같은 곳도 사실은 잎이에요'],
    ['dish-ramen', '달걀 라면', 'noodle,egg,pajeon', 'pot', 3, '달걀은 뜨거워지면 단단하게 굳어요'],
    ['dish-pizza', '치즈 피자', 'dough,tomato,cheese', 'oven', 7, '치즈는 우유로 만들어요'],
    ['dish-pasta', '토마토 스파게티', 'noodle,tomato,cheese', 'pot', 7, '면은 밀가루로 만들어요'],
    ['dish-chococake', '초콜릿 케이크', 'dough,egg,choco', 'oven', 7, '초콜릿은 카카오 열매의 씨로 만들어요'],
    ['dish-burger', '햄버거', 'bread,meat,cheese', 'pan', 12, '빵 속 구멍은 공기 방울 자국이에요'],
    ['dish-friedrice', '김치볶음밥', 'rice,kimchi,egg', 'pan', 12, '밥알은 벼의 씨앗이에요'],
  ]);
  eq(new Set(DISH_IDS.map(id => DISHES[id].tool + [...DISHES[id].foods].sort())).size, 12, '같은 요리법');
  eq(DEX.kitchen, DISH_IDS);
  eq(Object.keys(FOODS), 'dough strawberry kimchi milk banana tomato pajeon noodle egg cheese choco bread meat rice'.split(' '));
  eq(Object.values(FOODS).map(f => f.name).join(' '), '반죽 딸기 김치 우유 바나나 토마토 파 면 달걀 치즈 초콜릿 빵 고기 밥');
  for (const [id, f] of Object.entries(FOODS)) eq([f.id, f.img, f.bin], [id, `img/kitchen/food-${id}.webp`, `img/kitchen/bin-${id}.webp`]);
  eq(Object.values(TOOLS).map(t => [t.id, t.name, t.open]), [['pan', '팬', 0], ['mixer', '믹서', 0], ['pot', '냄비', 3], ['oven', '오븐', 7]]);
  for (const id of DISH_IDS) {
    const d = DISHES[id];
    eq([d.id, d.img], [id, `img/kitchen/${id}.webp`]);
    // 음식이 열릴 때 그 재료와 기구도 열려 있다
    ok(TOOLS[d.tool].open <= d.open && d.foods.every(f => FOODS[f].open <= d.open), id);
  }
  ok(!DISH_IDS.includes(MYSTERY) && MYSTERY === 'dish-mystery');
  eq(GUEST_IDS, 'bear penguin fox rabbit otter tiger'.split(' '));
  for (const id of GUEST_IDS) eq(GUESTS[id], { id, name: GUESTS[id].name, wait: `img/kitchen/${id}-wait.webp`, happy: `img/kitchen/${id}-happy.webp` });
});

test('단계마다 열리는 것이 설계서 표와 같다', () => {
  const steps = [
    [0, 'dough strawberry kimchi milk banana', 'pan mixer', 'strawberry kimchi berrymilk bananamilk'],
    [3, 'tomato pajeon noodle egg', 'pot', 'tomatosoup pajeon ramen'],
    [7, 'cheese choco', 'oven', 'pizza pasta chococake'],
    [12, 'bread meat rice', '', 'burger friedrice'],
  ];
  const list = t => t.split(' ').filter(Boolean), all = { foods: [], tools: [], dishes: [] };
  steps.forEach(([n, foods, tools, dishes], i) => {
    all.foods.push(...list(foods)); all.tools.push(...list(tools)); all.dishes.push(...list(dishes).map(d => `dish-${d}`));
    const last = i < 3 ? steps[i + 1][0] - 1 : 99;
    for (const served of [n, last]) for (const key of ['foods', 'tools', 'dishes']) eq([...openAt(served)[key]].sort(), [...all[key]].sort(), `${served}명 ${key}`);
  });
  eq(STAGES, [{ at: 3, box: 'kitchen-ladle', part: 'ladle' }, { at: 7, box: 'kitchen-hook', part: 'hook' }, { at: 12, box: 'kitchen-water', part: 'water' }]);
  // 천 걷기: 손님 수에 맞는 데까지 한 번에. 다 걷혔으면 할 일이 없다
  const s = play();
  eq([s.kitchen.stage, openStage(s)], [0, []]);
  s.kitchen.served = 3;
  eq(openStage(s), [{ type: 'open', foods: list(steps[1][1]), tools: ['pot'], dishes: ['dish-tomatosoup', 'dish-pajeon', 'dish-ramen'] }]);
  eq([s.kitchen.stage, openStage(s)], [3, []]);
  s.kitchen.served = 12;
  eq(openStage(s)[0].foods, ['cheese', 'choco', 'bread', 'meat', 'rice']);
  eq(s.kitchen.stage, 12);
  // 다시 들어오면: 걷은 천(seen의 menu.N)까지만 걷혀 있고, 못 본 것은 openStage가 걷는다. 손님 수보다 앞선 기록은 믿지 않는다
  eq([[0], [2], [3], [4], [3, 3], [4, 3], [7, 3], [8, 3], [8, 3, 7], [12, 3, 7], [13, 3, 7, 12], [40], [2, 3], [5, 3, 7]].map(([served, ...told]) => {
    const p = play(ONE, { served, seen: ['hello', ...told.map(n => `menu.${n}`)] }), was = p.kitchen.stage, has = covered(p);
    eq([has, openStage(p).length, covered(p)], [has, has ? 1 : 0, false], `${served}명 ${told}`);
    return [was, p.kitchen.stage];
  }), [[0, 0], [0, 0], [0, 3], [0, 3], [3, 3], [3, 3], [3, 7], [3, 7], [7, 7], [7, 12], [12, 12], [0, 12], [0, 0], [3, 3]]);
});

test('다시 들어와 천이 걷히면 새 음식을 바로 주문한다. 요리를 시작했으면 주문은 그대로', () => {
  for (const [served, n] of [[3, 7], [7, 10], [12, 12]]) for (let seed = 1; seed <= 40; seed++) for (const dex of [DISH_IDS.slice(0, n - 3), [], DISH_IDS]) {
    const back = () => play(ONE, { served, dex, seed: seed * 13 }), menu = k => k.seats.map(o => o.dish);
    const s = back(), k = s.kitchen, was = menu(k), guests = k.seats.map(o => o.guest);
    k.tap = was[2];
    const [{ dishes }] = openStage(s), now = menu(k);
    ok(now.some(d => dishes.includes(d)), `${served}명: ${now}`);
    ok(now.every((d, i) => d === was[i] || dishes.includes(d)), '옛 음식으로 바뀜');
    eq([new Set(now).size, k.seats.map(o => o.guest)], [3, guests]);
    eq(k.tap, now.includes(was[2]) ? was[2] : null, '사라진 주문을 기억함');
    // 하나라도 들었거나 넣었거나 익히는 중이거나, 이번에 한 명이라도 드렸으면 그대로
    for (const start of [
      q => { q.kitchen.hold = [food('dough')]; }, q => load(q, 'pan2', 'dough'), q => { dev(q, 'mixer').state = 'cook'; }, q => { q.kitchen.last = 'dish-kimchi'; },
    ]) { const q = back(); start(q); const old = menu(q.kitchen); eq([openStage(q).length, menu(q.kitchen)], [1, old]); }
  }
});

// ── 넣기와 조리 ──
test('한 번에 하나씩, 주문에 맞는 재료부터 넣는다', () => {
  const s = play(HOOK, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  k.hold = [food('banana'), food('dough')];
  eq(use(s, 'pan1'), [{ type: 'put', id: 'pan1', food: 'dough' }]);
  eq([dev(s, 'pan1').foods, k.hold, dev(s, 'pan1').state], [['dough'], [food('banana')], 'idle']);
  // 딸기와 김치 둘 다 맞으면 먼저 든 것, 누른 주문이 있으면 그 주문의 것
  k.hold = [food('strawberry'), food('kimchi')];
  eq(use(s, 'pan1')[0].food, 'strawberry');
  load(s, 'pan1', 'dough'); k.hold = [food('strawberry'), food('kimchi')]; k.tap = 'dish-kimchi';
  eq(use(s, 'pan1')[0].food, 'kimchi');
  // 이미 다른 팬에서 굽는 주문보다 아직 안 만든 주문의 것
  k.tap = null; load(s, 'pan1', 'dough'); k.hold = [food('kimchi'), food('strawberry')];
  Object.assign(dev(s, 'pan2'), { state: 'cook', foods: ['dough', 'kimchi'], dish: 'dish-kimchi' });
  eq(use(s, 'pan1')[0].food, 'strawberry');
  // 맞는 것이 없어도 넣을 수는 있다. 세 개까지
  load(s, 'mixer', 'dough', 'kimchi'); k.hold = [food('banana'), food('strawberry')];
  eq(use(s, 'mixer')[0].food, 'strawberry');
  eq(dev(s, 'mixer').foods.length, 3);
  eq(act(s, 'mixer'), 'cook', '세 개가 찼는데 더 넣음');
});

test('초록이면 재료를 들고 있어도 조리한다', () => {
  const s = play(HOOK, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  load(s, 'pan1', 'dough'); k.hold = [food('kimchi'), food('strawberry')];
  eq(readySeat(k, dev(s, 'pan1')), null);
  use(s, 'pan1');
  ok(readySeat(k, dev(s, 'pan1')) === seat(s, 0), '초록이 아님');
  eq(use(s, 'pan1'), [{ type: 'cook', id: 'pan1', tool: 'pan', dish: 'dish-kimchi' }]);
  eq([k.hold, dev(s, 'pan1').foods], [[food('strawberry')], ['dough', 'kimchi']], '딸기까지 들어감');
  eq([use(s, 'pan1'), k.hold], [[], [food('strawberry')]], '익는 중에 넣음');
  // 넣은 순서는 상관없고, 들어오는 손님의 주문도 센다. 먹고 있는 손님의 것은 아니다
  load(s, 'mixer', 'milk', 'strawberry'); seat(s, 1).mood = 'enter';
  ok(readySeat(k, dev(s, 'mixer')) === seat(s, 1));
  seat(s, 1).mood = 'eat'; eq(readySeat(k, dev(s, 'mixer')), null);
  // 기구가 다르거나 익는 중이면 초록이 아니다
  load(s, 'pan2', 'strawberry', 'milk'); seat(s, 1).mood = 'wait';
  eq([readySeat(k, dev(s, 'pan2')), readySeat(k, dev(s, 'pan1'))], [null, null]);
});

test('이미 든 재료는 넣지 않는다', () => {
  const s = play(HOOK, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  load(s, 'pan1', 'dough'); k.hold = [food('dough')];
  eq(use(s, 'pan1'), [{ type: 'refuse' }]);
  eq([k.hold, dev(s, 'pan1').foods], [[food('dough')], ['dough']]);
  k.hold = [food('dough'), food('kimchi')];
  eq(use(s, 'pan1'), [{ type: 'put', id: 'pan1', food: 'kimchi' }], '겹치지 않는 것은 넣는다');
});

test('모자라면 시작하지 않고 빠진 재료를 알린다', () => {
  const s = play(ONE, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  load(s, 'pan1', 'dough');
  const j = judge(k, dev(s, 'pan1'));
  eq([j.short === seat(s, 0), j.missing], [true, ['kimchi']], '오래 기다린 주문');
  eq(use(s, 'pan1'), [{ type: 'short', seat: 'seat1', missing: ['kimchi'] }]);
  eq([dev(s, 'pan1').state, dev(s, 'pan1').foods], ['idle', ['dough']]);
  k.tap = 'dish-strawberry';
  eq(use(s, 'pan1'), [{ type: 'short', seat: 'seat3', missing: ['strawberry'] }], '마지막에 누른 주문 먼저');
  // 누른 주문이 이 기구 것이 아니면 덜 모자란 주문. 음식만 들었으면 재료가 없는 것과 같다
  const p = play(ONE, { stage: 12, orders: ['ramen', 'tomatosoup', 'pasta'] });
  load(p, 'pot', 'tomato'); p.kitchen.tap = 'dish-ramen'; p.kitchen.hold = [dish('kimchi')];
  eq(use(p, 'pot'), [{ type: 'short', seat: 'seat2', missing: ['milk'] }]);
  // 빈 기구를 빈손으로 누르면 무엇이 필요한지 보여 준다. 그 기구를 쓰는 주문이 없으면 할 일이 없다
  p.kitchen.hold = [];
  eq(use(p, 'pot')[0].type, 'short');
  eq([act(p, 'pan1'), use(p, 'pan1')], [null, []]);
});

test('다른 재료나 기구면 수수께끼 요리와 까닭', () => {
  const s = play(ONE, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  const why = (id, ...foods) => { load(s, id, ...foods); const j = judge(k, dev(s, id)); return [j.mystery, j.why, j.wrong, j.seat && j.seat.id]; };
  eq(why('pan1', 'dough', 'kimchi', 'milk'), [true, 'food', ['milk'], 'seat1']);
  eq(why('pan1', 'dough', 'banana'), [true, 'food', ['banana'], 'seat1']);
  eq(why('pan1', 'dough', 'strawberry', 'milk'), [true, 'food', ['milk'], 'seat3'], '가장 비슷한 주문');
  k.tap = 'dish-kimchi'; eq(why('pan1', 'dough', 'strawberry', 'milk'), [true, 'food', ['strawberry', 'milk'], 'seat1'], '누른 주문'); k.tap = null;
  eq(why('pan1', 'strawberry', 'milk'), [true, 'tool', [], 'seat2'], '재료는 맞고 기구가 다름');
  eq(why('mixer', 'dough', 'kimchi'), [true, 'tool', [], 'seat1']);
  // 이 기구를 쓰는 주문이 없으면: 다른 기구 주문의 재료 일부는 기구가 다른 것
  Object.assign(seat(s, 1), { dish: 'dish-pajeon' });
  eq(why('mixer', 'dough'), [true, 'tool', [], 'seat1']);
  seat(s, 1).dish = 'dish-berrymilk';
  // 끝까지: 같은 동작을 거친 뒤 ready 대신 mystery
  load(s, 'pan1', 'dough', 'kimchi', 'milk');
  eq(use(s, 'pan1'), [{ type: 'cook', id: 'pan1', tool: 'pan', dish: MYSTERY }]);
  k.flipTried = true;
  eq(wait(s, 3.1), []);
  eq(types(use(s, 'pan1')), ['flip']);
  eq(wait(s, 1.1), [{ type: 'mystery', id: 'pan1', why: 'food', wrong: ['milk'], seat: 'seat1' }]);
  eq(use(s, 'pan1'), [{ type: 'plated', id: 'pan1', dish: MYSTERY }]);
  // 까닭은 다 된 때의 주문으로 본다: 기구가 다름, 익는 동안 손님이 바뀜
  k.hold = []; load(s, 'mixer', 'kimchi', 'dough'); use(s, 'mixer');
  eq(wait(s, 1.6), [{ type: 'mystery', id: 'mixer', why: 'tool', wrong: [], seat: 'seat1' }]);
  load(s, 'mixer', 'banana', 'strawberry'); use(s, 'mixer');
  Object.assign(seat(s, 1), { dish: 'dish-pajeon' }); Object.assign(seat(s, 2), { dish: 'dish-bananamilk' });
  eq(wait(s, 1.6), [{ type: 'mystery', id: 'mixer', why: 'food', wrong: ['strawberry'], seat: 'seat3' }]);
  Object.assign(seat(s, 1), { dish: 'dish-berrymilk' }); Object.assign(seat(s, 2), { dish: 'dish-strawberry' });
  // 주문에 없어도 차림표에 있으면 그 음식이 된다. 아직 안 열린 음식은 안 된다
  load(s, 'mixer', 'milk', 'banana'); eq(judge(k, dev(s, 'mixer')), { dish: 'dish-bananamilk' });
  load(s, 'pan1', 'pajeon', 'dough'); ok(judge(k, dev(s, 'pan1')).mystery);
  // 주문한 손님이 하나도 없어도 판정은 난다
  k.seats.forEach(o => { o.mood = 'eat'; });
  load(s, 'pan1', 'dough', 'milk'); const j = judge(k, dev(s, 'pan1'));
  eq([j.mystery, j.seat, j.wrong.length > 0], [true, null, true]);
});

// ── 드리기와 먹보 통 ──
test('주문과 다르면 받지 않고 세지 않는다', () => {
  const s = play(TWO, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  for (const id of ['strawberry', 'bananamilk', 'mystery']) {
    k.hold = [dish(id)];
    eq(act(s, 'seat1'), 'refuse');
    eq(use(s, 'seat1'), [{ type: 'no', seat: 'seat1', dish: `dish-${id}` }]);
    eq([k.hold, k.served, seat(s, 0).mood, wait(s, 0.1)], [[dish(id)], 0, 'wait', []]);
  }
  // 틀린 것을 둘 들어도, 재료와 함께 들어도 마찬가지
  for (const hold of [[dish('strawberry'), dish('mystery')], [dish('bananamilk'), dish('strawberry')], [food('dough'), dish('strawberry')], [dish('mystery'), food('kimchi')]]) {
    k.hold = [...hold];
    eq(use(s, 'seat1'), [{ type: 'no', seat: 'seat1', dish: hold.find(h => h.kind === 'dish').id }]);
    eq([k.hold, k.served, seat(s, 0).mood], [hold, 0, 'wait']);
  }
  // 여럿 들었으면 맞는 것을 드린다
  k.hold = [dish('strawberry'), dish('kimchi')];
  eq(use(s, 'seat1'), [{ type: 'serve', seat: 'seat1', dish: 'dish-kimchi' }]);
  eq([k.hold, k.served, seat(s, 0).mood, seat(s, 0).ate], [[dish('strawberry')], 1, 'eat', 'dish-kimchi']);
  eq(use(s, 'seat1'), [], '먹는 손님에게 또 드림');
  // 누른 주문은 그 음식을 드리면 잊는다. 다른 음식을 드리면 그대로
  k.tap = 'dish-strawberry'; k.hold = [dish('berrymilk')]; use(s, 'seat2'); eq(k.tap, 'dish-strawberry');
  k.hold = [dish('strawberry')]; use(s, 'seat3'); eq(k.tap, null);
  Object.assign(seat(s, 2), { mood: 'wait', dish: 'dish-strawberry' });
  k.hold = [food('kimchi')]; eq(use(s, 'seat3'), [], '재료를 드림');
  // 다른 손님 쪽으로 저절로 돌아서지 않는다
  k.hold = [dish('kimchi')]; put(s, 9, 3, UP); eq(actionAt(s, 'right'), null);
});

test('먹보 통: 차례, 주문에 맞는 음식은 안 먹는다', () => {
  const s = play(TWO, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  const eats = (...hold) => { k.hold = hold; const out = []; for (let i = 0; i < 4; i++) out.push(...use(s, 'trash').map(e => e.type === 'gulp' ? e.id : e.type)); return out; };
  eq(eats(food('dough'), dish('bananamilk'), dish('mystery')), [MYSTERY, 'dish-bananamilk', 'dough'], '수수께끼 → 주문에 없는 음식 → 재료');
  eq(eats(food('dough'), food('banana')), ['banana', 'dough'], '쓸모없는 재료부터');
  eq(eats(dish('kimchi')), Array(4).fill('refuse'));
  eq(k.hold, [dish('kimchi')]);
  seat(s, 0).mood = 'enter'; eq(eats(dish('kimchi'))[0], 'refuse', '막 들어오는 손님의 것');
  seat(s, 0).mood = 'eat'; eq(eats(dish('kimchi')), ['dish-kimchi']);
  k.hold = [dish('mystery')]; eq(use(s, 'trash'), [{ type: 'gulp', kind: 'dish', id: MYSTERY }]);
  eq(use(s, 'trash'), [], '빈손');
});

test('팬·냄비·믹서·오븐의 마무리와 파츠 도움', () => {
  const cook = (robot, id, ...foods) => { const s = play(robot, { stage: 12, orders: ['kimchi', 'ramen', 'pizza'] }); load(s, id, ...foods); eq(use(s, id)[0].type, 'cook'); return s; };
  // 팬: 3초 → 누를 때까지 기다림 → 뒤집고 1초. 뒤집개가 없으면 처음 한 번 천장에 붙고 재료는 남는다
  const s = cook(ONE, 'pan1', 'dough', 'kimchi'), pan = dev(s, 'pan1');
  eq([wait(s, 2.9), pan.state, act(s, 'pan1')], [[], 'cook', null]);
  wait(s, 0.2); eq([pan.state, act(s, 'pan1')], ['flip', 'flip']);
  wait(s, 30); eq(pan.state, 'flip', '기다리다 탐');
  eq(use(s, 'pan1'), [{ type: 'funny', kind: 'flipfail' }]);
  eq([pan.state, pan.t, pan.foods], ['cook', 0, ['dough', 'kimchi']]);
  wait(s, 3.1);
  eq(use(s, 'pan1'), [{ type: 'flip', id: 'pan1' }]);
  eq([wait(s, 0.9), act(s, 'pan1')], [[], null]);
  eq(wait(s, 0.2), [{ type: 'ready', id: 'pan1', dish: 'dish-kimchi' }]);
  eq([pan.state, act(s, 'pan1')], ['done', 'plate']);
  eq(use(s, 'pan1'), [{ type: 'plated', id: 'pan1', dish: 'dish-kimchi' }]);
  eq([pan.state, pan.foods, pan.dish, s.kitchen.hold], ['idle', [], null, [dish('kimchi')]]);
  // 다른 팬에서도 다시 붙지 않는다. 뒤집개를 달았으면 집게로 뒤집어도 한 번에
  s.kitchen.hold = []; load(s, 'pan2', 'dough', 'kimchi'); use(s, 'pan2'); wait(s, 3.1); eq(types(use(s, 'pan2')), ['flip']);
  for (const side of ['left', 'right']) { const f = cook(FLIPPER, 'pan1', 'dough', 'kimchi'); wait(f, 3.1); eq(types(use(f, 'pan1', side)), ['flip']); }
  // 냄비: 젓기 세 번, 국자를 끼면 한 번
  const p = cook(ONE, 'pot', 'egg', 'noodle', 'pajeon');
  eq(dev(p, 'pot').state, 'stir');
  wait(p, 30); eq(dev(p, 'pot').state, 'stir');
  eq([use(p, 'pot'), use(p, 'pot')], [[{ type: 'stir', id: 'pot', left: 2 }], [{ type: 'stir', id: 'pot', left: 1 }]]);
  eq(use(p, 'pot'), [{ type: 'stir', id: 'pot', left: 0 }, { type: 'ready', id: 'pot', dish: 'dish-ramen' }]);
  for (const side of ['left', 'right']) { const l = cook(LADLE, 'pot', 'egg', 'noodle', 'pajeon'); eq(types(use(l, 'pot', side)), ['stir', 'ready']); eq(dev(l, 'pot').state, 'done'); }
  // 믹서 1.5초, 오븐 3초: 저절로
  const m = cook(ONE, 'mixer', 'milk', 'banana');
  eq([wait(m, 1.4), wait(m, 0.2)], [[], [{ type: 'ready', id: 'mixer', dish: 'dish-bananamilk' }]]);
  const o = cook(ONE, 'oven', 'dough', 'tomato', 'cheese');
  eq([wait(o, 2.9), wait(o, 0.2)], [[], [{ type: 'ready', id: 'oven', dish: 'dish-pizza' }]]);
  // 국자는 냄비, 뒤집개는 팬에만 쓴다
  const x = play(arms('flipper', 'ladle'), { stage: 12 }), k = x.kitchen;
  for (const o2 of STATIONS) { k.hold = [food('dough')]; eq([act(x, o2.id, 'left'), act(x, o2.id, 'right')], [null, null], o2.id); }
  dev(x, 'pan1').state = 'flip'; dev(x, 'pot').state = 'stir';
  eq([act(x, 'pan1', 'left'), act(x, 'pan1', 'right'), act(x, 'pot', 'left'), act(x, 'pot', 'right')], ['flip', null, null, 'stir']);
});

test('3·7·12명째 보상과 complete 차례, 이어 세기', () => {
  const serve = (s, i) => { s.kitchen.hold = [{ kind: 'dish', id: seat(s, i).dish }]; eq(types(use(s, `seat${i + 1}`)), ['serve']); };
  const run = (served, n) => {
    const s = play(ONE, { served }), out = [];
    for (let i = 0; i < n; i++) { serve(s, i % 3); eq(types(out.splice(0)).length, 0); const e = []; tickKitchen(s, 0.01, e); out.push(...wait(s, 5).filter(o => o.type !== 'guest')); eq(out, [], '뒤늦은 알림'); run.log.push(e); }
    return s;
  };
  run.log = [];
  const s = run(0, 18), brief = run.log.map(e => e.map(o => (o.type === 'dish' ? 'dish' : o.type === 'goal' ? `${o.done}/${o.total}` : o.type === 'reward' ? o.part : o.type)).join(' '));
  eq(brief, ['dish 1/3', 'dish 2/3', 'dish 3/3 ladle complete', 'dish 4/7', 'dish 5/7', 'dish 6/7', 'dish 7/7 hook',
    'dish 8/12', 'dish 9/12', 'dish 10/12', 'dish 11/12', 'dish 12/12 water', 'dish 13/17', 'dish 14/17', 'dish 15/17', 'dish 16/17', 'dish 17/17', 'dish 18/22']);
  eq(run.log[2][2], { type: 'reward', at: 3, box: 'kitchen-ladle', part: 'ladle' });
  eq(s.kitchen.served, 18);
  // 저장된 수에서 이어 센다
  run.log = []; run(6, 1); run(2, 1);
  eq(run.log.map(types), [['dish', 'goal', 'reward'], ['dish', 'goal', 'reward', 'complete']]);
  // 드린 바로 뒤, 알리기 전에 나가도 served와 news에 남아 있다. 같은 프레임에 둘을 드려도 하나씩 센다
  const t = play(TWO, { served: 2 }); serve(t, 0);
  eq([t.kitchen.served, t.kitchen.news.length], [3, 1]);
  serve(t, 1);
  const e = []; tickKitchen(t, 0.01, e);
  eq(types(e), ['dish', 'goal', 'reward', 'complete', 'dish', 'goal']);
  eq(pick(e, 'goal').map(g => g.done), [3, 4]);
  eq(goalParts(t), [{ key: 'guest', done: 3, total: 3 }]);
});

test('닫힌 재료는 주문에 없다', () => {
  const first = play().kitchen;
  eq(first.seats.map(o => o.dish), ['dish-strawberry', 'dish-berrymilk', 'dish-kimchi']);
  for (let n = 1; n <= 60; n++) for (const served of [0, 3, 4, 8, 13]) {
    const s = play(ONE, { served, seed: n * 31, dex: n % 2 ? DISH_IDS.slice(0, n % 12) : [] }), k = s.kitchen;
    for (let i = 0; i < 9; i++) {
      const menu = openAt(k.stage).dishes, o = seat(s, i % 3);
      eq([new Set(k.seats.map(q => q.dish)).size, new Set(k.seats.map(q => q.guest)).size], [3, 3], '겹침');
      ok(k.seats.every(q => menu.includes(q.dish) && GUESTS[q.guest]), `${k.stage}: ${k.seats.map(q => q.dish)}`);
      const known = new Set([...k.known, o.dish]), gave = o.dish, others = k.seats.filter(q => q !== o).map(q => q.dish);
      k.hold = [{ kind: 'dish', id: o.dish }]; use(s, o.id); wait(s, 4);
      const fresh = menu.filter(d => !known.has(d) && !others.includes(d));
      ok(o.dish !== gave, '방금 드린 음식을 또 주문');
      if (fresh.length) ok(fresh.includes(o.dish), '도감에 없는 것부터가 아님');
    }
  }
  // 닫힌 선반과 기구는 할 일이 없다. 천이 걷히면 바로 쓴다
  const s = play();
  for (const o of STATIONS) {
    const shut = o.food ? FOODS[o.food].open > 0 : o.tool ? TOOLS[o.tool].open > 0 : false;
    s.kitchen.hold = o.tool ? [food('dough')] : [];
    if (o.kind === 'bin' || o.kind === 'device') eq(act(s, o.id), shut ? null : o.tool ? 'put' : 'take', o.id);
  }
  s.kitchen.served = 3; openStage(s); s.kitchen.hold = [];
  eq([act(s, 'bin-tomato'), act(s, 'bin-cheese')], ['take', null]);
});

// ── 막히지 않기 ──
// 화살표대로 한다. 가리킨 곳에서 할 일이 화살표의 act와 같은지도 본다. 돌려주는 값: 이벤트
function follow(s, msg) {
  const out = [], n = nextTarget(s);
  if (n) {
    const o = STATIONS.find(q => q.x === n.x && q.y === n.y), d = s.kitchen.devices.find(q => q.id === o.id);
    face(s, o); s.kitchen.took = null;
    const a = actionAt(s, 'right'), later = (d && d.state === 'cook') || (o.kind === 'seat' && s.kitchen.seats.find(q => q.id === o.id).mood === 'enter');
    if (!later) eq(a && [a.act, a.target.id], [n.act, o.id], msg);
    if (a) out.push(...useKitchen(s, 'right'));
  }
  tickKitchen(s, 0.25, out);
  return out;
}

test('화살표만 따라가면 집게 하나·둘·걸이·뒤집개·국자 로봇 모두 15명을 채운다(씨앗 200)', () => {
  for (const robot of [ONE, TWO, HOOK, FLIPPER, LADLE]) for (let seed = 1; seed <= 200; seed++) {
    const s = play(robot, { seed }), all = [], msg = `${robot.left}+${robot.right} 씨앗 ${seed}`, first = s.kitchen.seats.map(o => o.dish);
    let i = 0;
    for (; s.kitchen.served < 15 && i < 1500; i++) {
      const e = follow(s, msg);
      all.push(...e);
      if (pick(e, 'reward').length) openStage(s);
    }
    eq(s.kitchen.served >= 15, true, `${msg}: ${i}번에 ${s.kitchen.served}명`);
    eq(['no', 'short', 'mystery', 'refuse', 'gulp', 'putback', 'swap'].flatMap(t => pick(all, t)), [], `${msg}: 헛일`);
    eq(pick(all, 'dish').slice(0, 3).map(e => e.dish).sort(), [...first].sort(), `${msg}: 처음 손님이 밀림`);
    ok(new Set(pick(all, 'dish').map(e => e.dish)).size >= 9, `${msg}: 같은 음식만 나옴`);
  }
});

test('아무 버튼이나 눌러도(무작위 3000번) 할 일이 없는 상태가 없다', () => {
  [ONE, TWO, HOOK, FLIPPER, LADLE, arms('hook', 'ladle')].forEach((robot, n) => {
    const rnd = seeded(97 * (n + 1)), s = play(robot, { served: [0, 4, 8, 13, 13, 20][n], seed: n + 3 }), k = s.kitchen, cap = capacity(s);
    const own = robot.right === 'ladle' ? 'left' : 'right', key = l => l.map(h => h.kind + h.id).sort().join();
    let held = [], gave = k.served;   // 이벤트만 보고 따로 센 것
    const filled = {}, made = {}, want = {}, seen = { serve: 0, no: 0, mystery: 0 };   // 기구마다 넣은 재료와 그것으로 될 음식, 자리마다 주문
    const board = () => k.seats.forEach(o => { want[o.id] = o.dish; });
    const recipe = id => { const got = [...(filled[id] || [])].sort().join(); return openAt(k.stage).dishes.find(d => DISHES[d].tool === at(s, id).tool && [...DISHES[d].foods].sort().join() === got) || MYSTERY; };
    board();
    const lose = (kind, id) => { const i = held.findIndex(h => h.kind === kind && h.id === id); ok(i >= 0, `없는 ${id}가 나감`); held.splice(i, 1); };
    const count = evs => {
      for (const e of evs) {
        if (e.type === 'take' || e.type === 'swap') held.push(food(e.food));
        if (e.type === 'swap') lose('food', e.old);
        if (e.type === 'put' || e.type === 'putback') lose('food', e.food);
        if (e.type === 'put') (filled[e.id] = filled[e.id] || []).push(e.food);
        if (e.type === 'cook') { made[e.id] = recipe(e.id); eq(e.dish, made[e.id], '넣은 재료와 다른 음식'); }
        if (e.type === 'plated') { eq(e.dish, made[e.id], '만든 것과 다른 음식'); filled[e.id] = []; held.push({ kind: 'dish', id: e.dish }); }
        if (e.type === 'serve') { eq(e.dish, want[e.seat], '주문과 다른 음식을 받음'); want[e.seat] = null; lose('dish', e.dish); gave++; }
        if (e.type === 'no') ok(e.dish !== want[e.seat], '맞는 음식을 거절');
        if (e.type === 'guest') want[e.seat] = e.dish;
        if (e.type in seen) seen[e.type]++;
        if (e.type === 'gulp') lose(e.kind, e.id);
        if (e.type === 'reward') { openStage(s); board(); }
      }
      eq([key(k.hold), k.served], [key(held), gave], '든 것이 다름');
      ok(held.length <= cap && k.devices.every(d => d.foods.length <= 3 && new Set(d.foods).size === d.foods.length), '너무 많이 들어감');
    };
    for (let i = 0; i < 3000; i++) {
      face(s, STATIONS[Math.floor(rnd() * STATIONS.length)]);
      for (const side of rnd() < 0.5 ? ['left', 'right'] : ['right', 'left']) count(useKitchen(s, side));
      const ev = []; tickKitchen(s, 0.3, ev); count(ev);
      // 어디선가는 할 일이 있거나(고개 젓기·모자람 빼고), 기다리면 생긴다
      const busy = k.devices.some(d => d.state === 'cook') || k.seats.some(o => o.mood !== 'wait');
      ok(busy || STATIONS.some(o => { face(s, o); k.took = null; const a = actionAt(s, own); return a && a.act !== 'refuse' && !(a.act === 'cook' && judge(k, a.target).short); }), `${i}번째에 막힘`);
      ok(busy || nextTarget(s), `${i}번째에 화살표가 없음`);
      if (i % 20) continue;
      // 어질러진 부엌에서도 화살표만 따라가면 손님 둘을 채운다
      const goal = k.served + 2;
      let j = 0;
      for (; k.served < goal && j < 300; j++) {
        const f = follow({ ...s, robot: { ...robot, right: robot[own] } }, `${n}번 로봇 ${i}번째`);
        count(f);
      }
      ok(k.served >= goal, `${n}번 로봇 ${i}번째: 화살표를 따라가도 못 채움 ${JSON.stringify([k.hold, k.devices, k.seats])}`);
    }
    ok(seen.serve > 300 && seen.no > 10 && seen.mystery > 10, `너무 적게 봄 ${JSON.stringify(seen)}`);
  });
});

// ── 길 안내 ──
test('nextTarget: 드리기 → 먹보 통 → 뒤집기·젓기·담기 → 조리 → 넣기 → 재료', () => {
  const s = play(ONE, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen; put(s, 6, 2, UP);
  k.hold = [dish('strawberry')]; eq(next(s), ['serve', 'seat3']);
  k.hold = [dish('bananamilk')]; eq(next(s), ['gulp', 'trash'], '주문에 없는 바나나 우유');
  k.hold = [dish('mystery')]; eq(next(s), ['gulp', 'trash']);
  k.hold = []; put(s, 1, 2, UP); eq(next(s)[0], 'take');
  load(s, 'pan1', 'dough', 'kimchi'); eq(next(s), ['cook', 'pan1']);
  Object.assign(dev(s, 'pan1'), { state: 'flip', dish: 'dish-kimchi' }); eq(next(s), ['flip', 'pan1']);
  dev(s, 'pan1').state = 'done'; eq(next(s), ['plate', 'pan1']);
  // 익는 동안 다음 주문을 시작하고, 할 일이 없으면 익는 기구 앞에서 기다린다
  dev(s, 'pan1').state = 'cook'; k.hold = [food('milk')]; eq(next(s), ['put', 'mixer']);
  k.hold = []; k.seats[1].mood = k.seats[2].mood = 'eat'; eq(next(s), ['flip', 'pan1']);
  // 카드를 누른 주문만: 다른 일이 있어도 그 주문의 다음 할 일
  const f = play(ONE, { orders: ['kimchi', 'berrymilk', 'strawberry'] }); put(f, 1, 1, UP);
  load(f, 'pan1', 'dough'); eq([next(f, 'dish-kimchi'), next(f, 'dish-strawberry')], [['take', 'bin-kimchi'], ['take', 'bin-strawberry']]);
  load(f, 'mixer', 'milk', 'strawberry'); eq(next(f, 'dish-berrymilk'), ['cook', 'mixer']);
  f.kitchen.hold = [dish('mystery')]; eq(next(f, 'dish-kimchi'), ['gulp', 'trash'], '손이 꽉 참');
  f.kitchen.hold = [dish('kimchi')]; eq([next(f, 'dish-kimchi'), next(f, 'dish-strawberry')], [['serve', 'seat1'], ['serve', 'seat1']]);
  eq(next(f, 'dish-burger'), null, '주문하지 않은 음식');
});

// ── 손과 자리 ──
test('손: 집게 1, 집게 둘 2, 걸이 2 / 꽉 차면 바꿈 / 같은 선반은 도로 넣음 / 음식만 꽉 차면 refuse', () => {
  const cap = (l, r) => capacity(play(arms(l, r)));
  eq([cap(null, 'claw'), cap('claw', 'claw'), cap(null, 'hook'), cap('claw', 'hook'), cap('hook', 'hook'), cap('flipper', 'ladle')], [1, 2, 2, 2, 2, 0]);
  const s = play(HOOK, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  eq([use(s, 'bin-banana'), use(s, 'bin-dough')], [[{ type: 'take', food: 'banana' }], [{ type: 'take', food: 'dough' }]]);
  eq(use(s, 'bin-kimchi'), [{ type: 'swap', food: 'kimchi', old: 'banana' }]);
  eq(k.hold, [food('dough'), food('kimchi')]);
  eq(use(s, 'bin-dough'), [{ type: 'putback', food: 'dough' }]);
  k.hold = [dish('kimchi'), dish('mystery')];
  eq(use(s, 'bin-dough'), [{ type: 'refuse' }]);
  // 다 된 음식: 손이 모자라면 든 재료를 돌려보내고 담는다. 음식만 꽉 찼으면 고개만 젓는다
  Object.assign(dev(s, 'pan1'), { state: 'done', foods: ['dough', 'strawberry'], dish: 'dish-strawberry' });
  eq([use(s, 'pan1'), dev(s, 'pan1').state], [[{ type: 'refuse' }], 'done']);
  k.hold = [dish('kimchi'), food('dough')];
  eq(use(s, 'pan1'), [{ type: 'putback', food: 'dough' }, { type: 'plated', id: 'pan1', dish: 'dish-strawberry' }]);
  eq(k.hold, [dish('kimchi'), dish('strawberry')]);
});

test('두 집게를 함께 눌러도 방금 한 일을 되돌리지 않는다(0.4초)', () => {
  const s = play(TWO, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  const both = id => { face(s, at(s, id)); return [...types(useKitchen(s, 'left')), ...types(useKitchen(s, 'right'))]; };
  eq(both('bin-dough'), ['take']);
  wait(s, 0.35); eq(types(useKitchen(s, 'right')), []);
  wait(s, 0.05); eq(types(useKitchen(s, 'right')), ['putback']);
  k.took = null; k.hold = [food('dough')]; eq([both('bin-dough'), k.hold], [['putback'], []], '도로 넣자마자 또 집음');
  k.took = null; k.hold = [dish('mystery'), food('dough')]; eq([both('trash'), k.hold], [['gulp'], [food('dough')]], '재료까지 먹음');
  k.took = null; k.hold = [food('dough')]; eq(both('pan1'), ['put'], '넣자마자 모자란다고 함');
  k.took = null; k.hold = [food('kimchi'), food('strawberry')]; eq(both('pan1'), ['put', 'cook'], '초록이면 바로 조리');
});

test('바라보는 칸에 할 일이 없으면 옆 칸 하나로 돌아서 쓴다. 떠 있는 동안에는 쓰지 않는다', () => {
  const s = play(ONE, { orders: ['kimchi', 'berrymilk', 'strawberry'] }), k = s.kitchen;
  k.hold = [food('dough')]; put(s, 3, 1, DOWN);
  eq([actionAt(s, 'right').act, actionAt(s, 'right').at, s.facing], ['put', [3, 0], DOWN]);
  s.alt = 0.5; eq([actionAt(s, 'right'), useKitchen(s, 'right')], [null, []]); s.alt = 0;
  s.air = { kind: 'bounce' }; eq(actionAt(s, 'right'), null); s.air = null;
  eq([types(useKitchen(s, 'right')), s.facing], [['put'], UP]);
  k.took = null; put(s, 3, 1, DOWN); eq(actionAt(s, 'right'), null, '모자란 기구로는 돌아서지 않는다');
  k.hold = []; k.stage = 3; put(s, 1, 1, DOWN); eq(actionAt(s, 'right'), null, '선반이 둘이면 고르지 않는다');
  // 천에 덮인 선반이나 익는 기구를 바라보면 옆 선반으로 돌아서지 않는다
  k.stage = 0; eq(actionAt(s, 'right').target.id, 'bin-dough'); s.facing = LEFT; eq(actionAt(s, 'right'), null);
});

test('actionAt·nextTarget·judge는 상태를 바꾸지 않는다', () => {
  const rnd = seeded(5), s = play(TWO, { served: 13 }), k = s.kitchen, seen = new Set();
  const snap = () => JSON.stringify([s.x, s.y, s.facing, k, [...k.known]]);
  for (let i = 0; i < 3000; i++) {
    face(s, STATIONS[Math.floor(rnd() * STATIONS.length)]);
    const before = snap(), a = actionAt(s, 'left');
    nextTarget(s); k.devices.forEach(d => { judge(k, d); readySeat(k, d); }); for (const o of k.seats) nextTarget(s, o.dish);
    eq(snap(), before);
    const e = useKitchen(s, 'left');
    eq([!!a, a ? a.at : null], [e.length > 0, a ? [a.target.x, a.target.y] : null]);
    if (a) seen.add(a.act);
    if (rnd() < 0.1) for (let j = 0; j < 12; j++) follow(s);
    tickKitchen(s, 0.3, []);
  }
  eq([...seen].sort(), 'cook flip gulp plate put putback refuse serve stir swap take'.split(' '), '안 나온 할 일이 있음');
});

test('손님: 2.5초 먹고 1초 떠나고 1초 들어온다', () => {
  const s = play(), was = seat(s, 0).guest, moods = [], all = [];
  s.kitchen.hold = [{ kind: 'dish', id: seat(s, 0).dish }]; use(s, 'seat1');
  for (let i = 0; i < 100; i++) {
    const e = []; tickKitchen(s, 0.05, e); all.push(...e);
    if (!moods.length || moods[moods.length - 1][0] !== seat(s, 0).mood) moods.push([seat(s, 0).mood, i * 0.05]);
  }
  eq(moods.map(m => m[0]), ['eat', 'leave', 'enter', 'wait']);
  [0, 2.5, 3.5, 4.5].forEach((t, i) => near(moods[i][1], t, 0.11, moods[i][0]));
  eq(pick(all, 'guest'), [{ type: 'guest', seat: 'seat1', guest: seat(s, 0).guest, dish: seat(s, 0).dish }]);
  ok(seat(s, 0).guest !== was, '같은 손님이 바로 또 옴');
});

test('탐험에서: 도구 버튼과 step으로 요리한다. 부엌이 없거나 빈 지도도 열린다', () => {
  const s = play(ONE), all = [], tap = id => { face(s, at(s, id)); const e = useTool(s, 'right'); all.push(...e); all.push(...step(s, { dx: 0, dy: 0 }, 0.5)); };
  for (const id of ['bin-strawberry', 'mixer', 'bin-milk', 'mixer', 'mixer']) tap(id);
  for (let i = 0; i < 20; i++) all.push(...step(s, { dx: 0, dy: 0 }, 0.1));
  tap('mixer'); tap('seat2');
  eq(types(all).filter(t => t !== 'tool'), ['take', 'put', 'take', 'put', 'cook', 'ready', 'plated', 'serve', 'dish', 'goal']);
  ok(cooks(area()) && !cooks(REGIONS.sea));
  for (const opts of [undefined, null, {}]) eq(newKitchen(area(), opts).served, 0);
  const e = createPlay(area({ stations: undefined }), ONE, { boxes: [] });
  eq([e.kitchen.devices, e.kitchen.bins, e.kitchen.seats, e.kitchen.trash, nextTarget(e), actionAt(e, 'right')], [[], [], [], null, null, null]);
  eq(step(e, { dx: 0, dy: 0 }, 0.1), []);
  for (const id of ['sea', 'mars', 'town']) {
    const o = createPlay(REGIONS[id], ONE, { boxes: [] });
    eq([o.kitchen, actionAt(o, 'right'), useKitchen(o, 'right'), nextTarget(o)], [null, null, [], null], id);
  }
});

test('식당에서도 놀거리는 도구에 반응한다', () => {
  const s = play(ONE, {}, { toys: [{ id: 'dishes1', kind: 'dishes', x: 7, y: 2 }] });
  put(s, 6, 2, RIGHT);
  eq(types(useTool(s, 'right')), ['tool', 'toy']);
});
