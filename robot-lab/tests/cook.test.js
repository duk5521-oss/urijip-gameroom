// 로봇 식당의 주문과 요리(cook.js), 음식·손님 데이터(dishes.js): 작은 가짜 식당에서 본다.
import { test, eq, ok, near } from './harness.js';
import { createPlay, step, useTool, goalParts } from '../play.js';
import { newKitchen, capacity, actionAt, useKitchen, tickKitchen, nextTarget } from '../cook.js';
import { FOODS, DISHES, DISH_IDS, GUESTS, GUEST_IDS } from '../dishes.js';
import { DEX } from '../creatures.js';
import { REGIONS } from '../regions.js';

// 팬 2(윗벽), 재료 통 3, 식탁 3(아랫벽). 로봇은 1~3줄을 다닌다
const MAP = ['#############', '#...........#', '#...........#', '#...........#', '#############'];
const st = (id, kind, x, y, food) => ({ id, kind, x, y, ...(food && { food }) });
const STATIONS = [
  st('pan1', 'pan', 3, 0), st('pan2', 'pan', 5, 0),
  st('b1', 'bin', 8, 0, 'strawberry'), st('b2', 'bin', 10, 0, 'banana'), st('b3', 'bin', 0, 2, 'blueberry'),
  st('t1', 'seat', 3, 4), st('t2', 'seat', 6, 4), st('t3', 'seat', 9, 4),
];
const area = (more = {}) => ({
  id: 'test', medium: 'land', grid: true, map: MAP, start: [6, 2], items: [], boxes: [], stations: STATIONS,
  goal: { type: 'cook', count: 3 }, ...more,
});
const arms = (left, right, move = 'wheel') => ({ body: 'core', move, left, right });
const seeded = (n = 1) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const START = arms('flipper', 'claw');
function play(robot = START, dex = [], more) {
  const r = area(more), s = createPlay(r, robot, { boxes: [], dex });
  s.kitchen = newKitchen(r, dex, seeded(7));
  return s;
}
const UP = [0, -1], DOWN = [0, 1], LEFT = [-1, 0], RIGHT = [1, 0];
const put = (s, x, y, facing) => { s.x = x + 0.5; s.y = y + 0.5; s.facing = facing; };
const pick = (evs, type) => evs.filter(e => e.type === type);
const types = evs => evs.map(e => e.type);
const pan = (s, i = 0) => s.kitchen.pans[i];
const seat = (s, i) => s.kitchen.seats[i];
const food = id => ({ kind: 'food', id }), dish = id => ({ kind: 'dish', id });
const wait = (s, sec) => { const out = []; for (let i = 0; i < Math.round(sec / 0.05); i++) out.push(...step(s, { dx: 0, dy: 0 }, 0.05)); return out; };
const brief = a => a && [a.act, a.at, a.target.id];
// 조이스틱으로 (x, y) 칸까지 걸어가서 facing 쪽을 본다
function walk(s, x, y, facing) {
  const out = [], go = d => out.push(...step(s, { dx: d[0], dy: d[1] }, 0.05));
  for (let i = 0; i < 2000; i++) {
    const cx = Math.floor(s.x), cy = Math.floor(s.y);
    if (cx === x && cy === y) { out.push(...wait(s, 0.5)); go(facing); out.push(...wait(s, 0.5)); eq([s.x, s.y], [x + 0.5, y + 0.5]); eq(s.facing, facing); return out; }
    go(cx !== x ? [Math.sign(x - cx), 0] : [0, Math.sign(y - cy)]);
  }
  throw new Error(`(${x},${y})까지 못 감`);
}

test('음식 9가지: 순서, 이름, 신기한 점', () => {
  eq(DISH_IDS, 'dish-plain dish-strawberry dish-blueberry dish-cheese dish-banana dish-choco dish-kimchi dish-honey dish-pajeon'.split(' '));
  eq(DEX.kitchen, DISH_IDS);
  eq(DISH_IDS.map(id => [DISHES[id].name, DISHES[id].area, DISHES[id].fact]), [   // 설계서 표 그대로
    ['팬케이크', null, '공기 방울이 부풀어 폭신해요'],
    ['딸기 팬케이크', '냉장고 방', '겉에 콕콕 박힌 것이 진짜 열매예요'],
    ['블루베리 팬케이크', '냉장고 방', '하얀 가루는 열매를 지키는 옷이에요'],
    ['치즈 팬케이크', '냉장고 방', '치즈는 우유로 만들어요'],
    ['바나나 팬케이크', '창고', '바나나 나무는 사실 커다란 풀이에요'],
    ['초콜릿 팬케이크', '창고', '카카오 열매의 씨로 만들어요'],
    ['김치전', '창고', '소금에 절인 배추를 익혀 만들어요'],
    ['꿀 팬케이크', '텃밭', '꿀벌이 꽃에서 모아 만들어요'],
    ['파전', '텃밭', '하얀 줄기 같은 곳도 사실은 잎이에요'],
  ]);
  for (const id of DISH_IDS) {
    const d = DISHES[id];
    ok(d.id === id && d.fact.length <= 24 && d.img === `img/kitchen/${id}.webp`, id);
    if (d.food) { eq(id, `dish-${d.food}`); eq(FOODS[d.food].area, d.area); }
  }
  eq(Object.keys(FOODS), DISH_IDS.slice(1).map(id => DISHES[id].food), '재료 8개와 짝');
  for (const [id, f] of Object.entries(FOODS)) eq([f.id, !!f.name, f.img, f.bin], [id, true, `img/kitchen/food-${id}.webp`, `img/kitchen/bin-${id}.webp`]);
  eq(GUEST_IDS, 'bear penguin fox rabbit otter tiger'.split(' '));
  for (const id of GUEST_IDS) eq(GUESTS[id], { id, name: GUESTS[id].name, wait: `img/kitchen/${id}-wait.webp`, happy: `img/kitchen/${id}-happy.webp` });
});

test('처음 파츠(집게+뒤집개)로 딸기 팬케이크 한 장을 끝까지', () => {
  const s = createPlay(area(), START, { boxes: [] }), all = [];
  const at = (x, y, f) => all.push(...walk(s, x, y, f));
  const use = side => { const e = useTool(s, side); all.push(...e); return e.slice(1); };   // 맨 앞은 tool
  at(8, 1, UP);
  eq(use('right'), [{ type: 'take', food: 'strawberry' }]);
  eq(s.kitchen.hold, [food('strawberry')]);
  at(3, 1, UP);
  eq(use('right'), [{ type: 'pan', id: 'pan1', state: 'raw' }]);
  eq(s.kitchen.hold, [food('strawberry')], '붓다가 재료를 놓침');
  eq(use('right'), [{ type: 'top', id: 'pan1', food: 'strawberry' }]);
  eq([s.kitchen.hold, pan(s).food], [[], 'strawberry']);
  eq(use('left'), [], '노릇해지기 전에 뒤집힘');
  eq(pick(wait(s, 2.9), 'pan'), [], '3초 전에 노릇');
  eq(pick(wait(s, 0.2), 'pan'), [{ type: 'pan', id: 'pan1', state: 'golden' }]);
  eq(use('left'), [{ type: 'pan', id: 'pan1', state: 'flipped' }]);
  eq(pick(wait(s, 1.9), 'pan'), [], '2초 전에 다 익음');
  eq(pick(wait(s, 0.2), 'pan'), [{ type: 'pan', id: 'pan1', state: 'done' }]);
  eq(use('right'), [{ type: 'plated', id: 'pan1', dish: 'dish-strawberry' }]);
  eq([s.kitchen.hold, pan(s).state, pan(s).food], [[dish('dish-strawberry')], 'empty', null]);
  eq(seat(s, 1).dish, 'dish-strawberry');
  at(6, 3, DOWN);
  eq(use('right'), [{ type: 'serve', seat: 't2', dish: 'dish-strawberry', match: true }]);
  eq([s.kitchen.hold, s.kitchen.served, seat(s, 1).mood, seat(s, 1).match], [[], 1, 'eat', true]);
  // 먹기 시작한 음식은 바로 다음 프레임에 알린다(world.js가 step의 이벤트에 새 음식인지 적는다)
  eq(step(s, { dx: 0, dy: 0 }, 0.02), [{ type: 'dish', dish: 'dish-strawberry' }, { type: 'goal', done: 1, total: 3 }]);
  eq(goalParts(s), [{ key: 'guest', done: 1, total: 3 }]);
  eq(pick(wait(s, 1), 'dish'), [], '두 번 알림');
});

test('택배 걸이만 있어도 손님 셋: 첫 뒤집기만 천장에 붙고 complete', () => {
  const s = createPlay(area(), arms('lamp', 'hook'), { boxes: [] }), all = [];
  const use = () => all.push(...useTool(s, 'right')), rest = n => all.push(...wait(s, n));
  for (const [x, i] of [[3, 0], [6, 1], [9, 2]]) {
    all.push(...walk(s, 3, 1, UP)); use(); rest(3.1); use();
    if (pan(s).state === 'raw') { rest(3.1); use(); }
    rest(2.1); use();
    all.push(...walk(s, x, 3, DOWN)); use();
    eq(seat(s, i).mood, 'eat'); rest(0.1);
  }
  eq(pick(all, 'funny'), [{ type: 'funny', kind: 'flipfail' }]);
  eq([pick(all, 'serve').length, pick(all, 'complete').length], [3, 1]);
});

test('팬 앞 순서: 노릇하거나 다 익어도 든 재료부터 올린다', () => {
  for (const state of ['raw', 'golden', 'flipped', 'done']) {
    const s = play(); put(s, 3, 1, UP);
    pan(s).state = state; s.kitchen.hold = [food('strawberry')];
    eq(brief(actionAt(s, 'right')), ['top', [3, 0], 'pan1'], state);
    eq(useKitchen(s, 'right'), [{ type: 'top', id: 'pan1', food: 'strawberry' }]);
    eq(pan(s).state, state, '올리다가 굽던 것이 바뀜');
  }
  // 재료가 이미 올라간 다 익은 팬: 담고, 손이 모자라면 든 재료가 돌아간다
  const s = play(); put(s, 3, 1, UP);
  Object.assign(pan(s), { state: 'done', food: 'banana' }); s.kitchen.hold = [food('strawberry')];
  eq(actionAt(s, 'right').act, 'plate');
  eq(useKitchen(s, 'right'), [{ type: 'putback', food: 'strawberry' }, { type: 'plated', id: 'pan1', dish: 'dish-banana' }]);
  eq(s.kitchen.hold, [dish('dish-banana')]);
  // 노릇하고 재료가 있으면 뒤집기, 굽는 중이면 할 일 없음
  Object.assign(pan(s), { state: 'golden', food: 'banana' }); s.kitchen.hold = [food('strawberry')];
  eq(actionAt(s, 'right').act, 'flip');
  pan(s).state = 'raw';
  eq(actionAt(s, 'right'), null);
  // 손이 둘이고 하나 비었으면 재료는 그대로
  const h = play(arms('claw', 'claw')); put(h, 3, 1, UP);
  Object.assign(pan(h), { state: 'done', food: 'banana' }); h.kitchen.hold = [food('strawberry')];
  eq(types(useKitchen(h, 'left')), ['plated']);
  eq(h.kitchen.hold, [food('strawberry'), dish('dish-banana')]);
  // 음식만 꽉 찼으면 고개만 젓는다
  Object.assign(pan(h), { state: 'done', food: null }); h.kitchen.hold = [dish('dish-plain'), dish('dish-banana')];
  eq(useKitchen(h, 'left'), [{ type: 'refuse' }]);
  eq([pan(h).state, h.kitchen.hold.length], ['done', 2]);
});

test('재료를 둘 들었으면 아직 안 드린 주문에 맞는 것부터, 없으면 먼저 든 것', () => {
  const s = play(arms(null, 'hook')); put(s, 3, 1, UP);   // 주문: 기본, 딸기, 바나나
  const top = (...ids) => { Object.assign(pan(s), { state: 'raw', food: null }); s.kitchen.hold = ids.map(food); return useKitchen(s, 'right')[0].food; };
  eq(top('cheese', 'banana'), 'banana');
  eq(top('cheese', 'kimchi'), 'cheese');
  Object.assign(seat(s, 2), { mood: 'eat' });              // 바나나 손님은 이미 먹는 중
  eq(top('cheese', 'banana'), 'cheese');
});

test('다른 음식도 받아 주고 똑같이 센다', () => {
  const s = play(), all = [];
  for (const [x, id] of [[3, 'dish-choco'], [6, 'dish-honey'], [9, 'dish-cheese']]) {
    put(s, x, 3, DOWN); s.kitchen.hold = [dish(id)];
    const e = useKitchen(s, 'right');
    eq([e.length, e[0].type, e[0].dish, e[0].match], [1, 'serve', id, false]);
    all.push(...wait(s, 0.05));
  }
  eq(s.kitchen.served, 3);
  eq(all, [{ type: 'dish', dish: 'dish-choco' }, { type: 'goal', done: 1, total: 3 }, { type: 'dish', dish: 'dish-honey' }, { type: 'goal', done: 2, total: 3 },
    { type: 'dish', dish: 'dish-cheese' }, { type: 'goal', done: 3, total: 3 }, { type: 'complete' }], '음식을 알린 다음에 complete');
  eq(goalParts(s), [{ key: 'guest', done: 0, total: 3 }]);
});

test('식탁: 주문과 같은 음식을 먼저, 없으면 먼저 든 음식. 기다리는 손님에게만', () => {
  const s = play(arms('claw', 'claw')); put(s, 6, 3, DOWN);
  s.kitchen.hold = [dish('dish-plain'), dish('dish-strawberry')];
  eq(useKitchen(s, 'left')[0].dish, 'dish-strawberry');
  eq(actionAt(s, 'left'), null, '먹는 손님에게 또 드림');
  put(s, 9, 3, DOWN);
  s.kitchen.hold = [food('banana'), dish('dish-choco'), dish('dish-plain')].slice(0, 2);
  eq(useKitchen(s, 'left')[0], { type: 'serve', seat: 't3', dish: 'dish-choco', match: false });
  eq(s.kitchen.hold, [food('banana')]);
});

test('손: 집게 1, 집게 둘 2, 걸이 2 / 꽉 차면 먼저 든 재료와 바꿈 / 같은 통은 도로 넣음 / 음식만 꽉 차면 refuse', () => {
  const cap = (l, r) => capacity(play(arms(l, r)));
  eq([cap(null, 'claw'), cap('claw', 'claw'), cap(null, 'hook'), cap('claw', 'hook'), cap('hook', 'hook'), cap('flipper', 'ladle')], [1, 2, 2, 2, 2, 0]);
  const s = play(arms('flipper', 'hook'));
  const at = (x, y, f) => { put(s, x, y, f); return useKitchen(s, 'right'); };
  eq(at(8, 1, UP), [{ type: 'take', food: 'strawberry' }]);
  eq(at(10, 1, UP), [{ type: 'take', food: 'banana' }]);
  eq(at(1, 2, LEFT), [{ type: 'swap', food: 'blueberry', old: 'strawberry' }]);
  eq(s.kitchen.hold, [food('banana'), food('blueberry')]);
  eq(at(10, 1, UP), [{ type: 'putback', food: 'banana' }]);
  eq(s.kitchen.hold, [food('blueberry')]);
  s.kitchen.hold = [dish('dish-plain'), food('blueberry')];
  eq(at(8, 1, UP), [{ type: 'swap', food: 'strawberry', old: 'blueberry' }]);
  eq(s.kitchen.hold, [dish('dish-plain'), food('strawberry')]);
  s.kitchen.hold = [dish('dish-plain'), dish('dish-choco')];
  eq(at(8, 1, UP), [{ type: 'refuse' }]);
  eq(s.kitchen.hold.length, 2);
  // 뒤집개는 재료 통에서 할 일이 없다
  eq(actionAt(s, 'left'), null);
});

test('바라보는 칸에 할 일이 없으면 옆 칸 하나로 돌아서 쓴다. 둘이면 쓰지 않는다', () => {
  const stations = [st('p', 'pan', 2, 0), st('b', 'bin', 0, 1, 'banana'), st('t', 'seat', 8, 4)];
  const s = play(arms('flipper', 'claw'), [], { stations, map: ['####', '#...'].map(r => r.padEnd(13, r[r.length - 1])).concat(MAP.slice(2)) });
  put(s, 2, 1, DOWN);
  eq(brief(actionAt(s, 'right')), ['pour', [2, 0], 'p']);
  eq(s.facing, DOWN, 'actionAt이 로봇을 돌림');
  useKitchen(s, 'right');
  eq(s.facing, UP);
  // 팬과 재료 통 사이 칸: 집게는 할 일이 둘이라 안 쓰고, 뒤집개는 노릇한 팬 하나뿐이라 쓴다
  const m = play(arms('flipper', 'claw'), [], { stations: [st('p', 'pan', 1, 0), st('b', 'bin', 0, 1, 'banana')] });
  put(m, 1, 1, DOWN);
  eq(actionAt(m, 'right'), null);
  eq(useKitchen(m, 'right'), []);
  eq(m.facing, DOWN);
  pan(m).state = 'golden';
  eq(brief(actionAt(m, 'left')), ['flip', [1, 0], 'p']);
  pan(m).state = 'raw';                                   // 굽는 중인 팬은 할 일이 없다 → 통 하나
  eq(brief(actionAt(m, 'right')), ['take', [0, 1], 'b']);
  // 고개만 저을 통으로는 돌아서지 않는다
  m.kitchen.hold = [dish('dish-plain')];
  eq(actionAt(m, 'right'), null);
});

test('떠 있거나 뛰는 중에는 쓰지 않고, 걷는 중에는 지금 몸이 있는 칸에서 센다', () => {
  const s = play(); put(s, 3, 1, UP);
  s.alt = 0.5; eq(actionAt(s, 'right'), null); eq(useKitchen(s, 'right'), []);
  s.alt = 0; s.air = { kind: 'bounce' }; eq(actionAt(s, 'right'), null);
  s.air = null; eq(actionAt(s, 'right').act, 'pour');
  // 오른쪽으로 걸어 3 → 4칸: 반을 넘기 전에는 3칸 위의 팬
  step(s, { dx: 1, dy: 0 }, 0.05);
  ok(s.go && s.x > 3.5 && s.x < 4, `x=${s.x}`);
  eq(useKitchen(s, 'right'), [{ type: 'pan', id: 'pan1', state: 'raw' }]);
  eq(s.facing, UP);
  wait(s, 1);
  eq([s.x, s.y, s.go], [4.5, 1.5, null], '가던 칸으로 마저 가지 않음');
});

test('두 팔을 같은 프레임에 눌러도 재료·음식 수가 맞는다', () => {
  for (const [n, robot] of [[1, arms('claw', 'claw')], [2, arms('flipper', 'claw')], [3, arms('hook', 'ladle')], [4, arms('claw', 'hook')]]) {
    const s = play(robot), rnd = seeded(n * 97), k = s.kitchen, spots = [];
    for (let y = 1; y <= 3; y++) for (let x = 1; x <= 11; x++) for (const f of [UP, DOWN, LEFT, RIGHT]) spots.push([x, y, f]);
    const useful = spots.filter(([x, y, f]) => STATIONS.some(o => o.x === x + f[0] && o.y === y + f[1]));
    const held = [], pans = {};   // 이벤트만 보고 따로 센 것
    let plated = 0, served = 0;
    const lose = (kind, id) => { const i = held.findIndex(h => h.kind === kind && h.id === id); ok(i >= 0, `없는 ${id}가 나감`); held.splice(i, 1); };
    const count = evs => {
      for (const e of evs) {
        if (e.type === 'take') held.push(food(e.food));
        if (e.type === 'putback') lose('food', e.food);
        if (e.type === 'swap') { lose('food', e.old); held.push(food(e.food)); }
        if (e.type === 'top') { lose('food', e.food); ok(pans[e.id] === null, '두 번 올림'); pans[e.id] = e.food; }
        if (e.type === 'pan' && e.state === 'raw') { ok(!(e.id in pans), '굽던 팬에 또 부음'); pans[e.id] = null; }
        if (e.type === 'plated') { eq(e.dish, `dish-${pans[e.id] || 'plain'}`); delete pans[e.id]; held.push(dish(e.dish)); plated++; }
        if (e.type === 'serve') { lose('dish', e.dish); served++; }
      }
      const key = l => l.map(h => h.kind + h.id).sort();
      eq(key(k.hold), key(held), '든 것이 다름');
      ok(k.hold.length <= Math.max(capacity(s), 0), '손보다 많이 듦');
      eq(Object.fromEntries(k.pans.filter(p => p.state !== 'empty').map(p => [p.id, p.food])), Object.fromEntries(Object.keys(pans).sort().map(id => [id, pans[id]])), '팬이 다름');
      eq([k.served, plated - served], [served, held.filter(h => h.kind === 'dish').length]);
    };
    for (let i = 0; i < 3000; i++) {
      put(s, ...useful[Math.floor(rnd() * useful.length)]);
      const [a, b] = rnd() < 0.5 ? ['left', 'right'] : ['right', 'left'];
      count(useKitchen(s, a)); count(useKitchen(s, b));
      const ev = []; tickKitchen(s, 0.3, ev); count(ev);
    }
    if (n !== 2) ok(served > 20, `${n}번 로봇이 ${served}명만`);
  }
});

test('뒤집개가 없으면 처음 한 번만 천장에 붙고 재료는 팬에 남는다', () => {
  const s = play(arms(null, 'claw')); put(s, 3, 1, UP);
  Object.assign(pan(s), { state: 'golden', food: 'banana', t: 9 });
  eq(useKitchen(s, 'right'), [{ type: 'funny', kind: 'flipfail' }]);
  eq([pan(s).state, pan(s).t, pan(s).food, s.kitchen.flipTried], ['raw', 0, 'banana', true]);
  wait(s, 3.1);
  eq(useKitchen(s, 'right'), [{ type: 'pan', id: 'pan1', state: 'flipped' }]);
  // 다른 팬에서도 다시 실패하지 않는다. 뒤집개를 달았으면 집게로 뒤집어도 붙지 않는다
  put(s, 5, 1, UP); pan(s, 1).state = 'golden';
  eq(types(useKitchen(s, 'right')), ['pan']);
  const f = play(START); put(f, 3, 1, UP); pan(f).state = 'golden';
  eq(types(useKitchen(f, 'right')), ['pan']);
});

test('국자는 가까운 빈 팬 둘에 한꺼번에', () => {
  const s = play(arms('ladle', 'claw')); put(s, 3, 1, UP);
  eq(brief(actionAt(s, 'left')), ['pour', [3, 0], 'pan1']);
  eq(useKitchen(s, 'left'), [{ type: 'pan', id: 'pan1', state: 'raw' }, { type: 'pan', id: 'pan2', state: 'raw' }]);
  eq(actionAt(s, 'left'), null);
  pan(s, 1).state = 'empty';
  put(s, 5, 2, LEFT);
  eq(useKitchen(s, 'left').map(e => e.id), ['pan2'], '굽던 팬에 또 부음');
  eq(s.facing, LEFT, '바로 옆이 아닌 팬 때문에 돌아섬');
  pan(s, 1).state = 'empty';
  put(s, 5, 3, UP);
  eq(actionAt(s, 'left'), null, '3칸 밖');
});

test('첫 주문은 기본·딸기·바나나, 그다음은 도감에 없는 것부터, 자리끼리 안 겹침', () => {
  const orders = k => k.seats.map(o => o.dish), distinct = (k, at) => {
    eq([new Set(orders(k)).size, new Set(k.seats.map(o => o.guest)).size], [3, 3], at);
    ok(k.seats.every(o => DISHES[o.dish] && GUESTS[o.guest]), at);
  };
  eq(orders(createPlay(area(), START, { boxes: [], dex: ['turtle'] }).kitchen), ['dish-plain', 'dish-strawberry', 'dish-banana'], '바다 생물만 있으면 처음');
  for (let n = 1; n <= 30; n++) {
    const missing = ['dish-kimchi', 'dish-honey', 'dish-pajeon'];
    const k = newKitchen(area(), DISH_IDS.filter(id => !missing.includes(id)), seeded(n));
    eq(orders(k).sort(), [...missing].sort(), '도감에 없는 것부터'); distinct(k, '처음');
    distinct(newKitchen(area(), DISH_IDS, seeded(n)), '다 모음');
    // 하나만 남았으면 그 음식은 꼭 나오고 나머지는 아무거나
    ok(orders(newKitchen(area(), DISH_IDS.slice(0, 8), seeded(n))).includes('dish-pajeon'));
  }
  // createPlay는 저장된 도감(progress.dex)을 넘긴다
  ok(!orders(createPlay(area(), START, { dex: ['dish-plain'] }).kitchen).includes('dish-plain'));
  // 처음부터 주문대로 아홉 번 드리면 아홉 가지를 다 만난다(드린 음식은 아는 음식이 된다)
  const s = play(arms(null, 'claw')), got = [];
  for (let i = 0; i < 9; i++) {
    put(s, [3, 6, 9][i % 3], 3, DOWN);
    s.kitchen.hold = [dish(seat(s, i % 3).dish)];
    got.push(useKitchen(s, 'right')[0].dish);
    wait(s, 5); distinct(s.kitchen, `${i}번째`);
  }
  eq(got.sort(), [...DISH_IDS].sort());
});

test('손님: 2.5초 먹고 1초 떠나고 1초 들어온다. 네 번째 손님부터도 계속 오고 6명째에 complete가 또 온다', () => {
  const s = play(), all = [], was = seat(s, 0).guest;
  put(s, 3, 3, DOWN); s.kitchen.hold = [dish('dish-plain')]; useKitchen(s, 'right');
  const moods = [];
  for (let i = 0; i < 100; i++) {
    const e = step(s, { dx: 0, dy: 0 }, 0.05); all.push(...e);
    if (!moods.length || moods[moods.length - 1][0] !== seat(s, 0).mood) moods.push([seat(s, 0).mood, i * 0.05, types(pick(e, 'guest')).length]);
  }
  eq(moods.map(m => m[0]), ['eat', 'leave', 'enter', 'wait']);
  [0, 2.5, 3.5, 4.5].forEach((t, i) => near(moods[i][1], t, 0.11, moods[i][0]));
  eq(moods.map(m => m[2]), [0, 0, 1, 0], '새 손님 알림은 들어올 때');
  eq(pick(all, 'guest'), [{ type: 'guest', seat: 't1', guest: seat(s, 0).guest, dish: seat(s, 0).dish }]);
  ok(seat(s, 0).guest !== was, '같은 손님이 바로 또 옴');
  for (let i = 1; i < 7; i++) {
    put(s, [3, 6, 9][i % 3], 3, DOWN); s.kitchen.hold = [dish('dish-plain')];
    eq(types(useKitchen(s, 'right')), ['serve'], `${i}번째`);
    all.push(...wait(s, 5));
  }
  eq([s.kitchen.served, pick(all, 'dish').length, pick(all, 'complete').length], [7, 7, 2]);
  eq(pick(all, 'goal').map(e => e.done), [1, 2, 3, 1, 2, 3, 1]);
  // 같은 프레임에 둘을 드려도 하나씩 센다
  const t = play(arms('claw', 'claw')), k = t.kitchen; k.hold = [dish('dish-plain'), dish('dish-choco')];
  put(t, 3, 3, DOWN); useKitchen(t, 'left'); put(t, 6, 3, DOWN); useKitchen(t, 'right');
  eq(types(wait(t, 0.05)), ['dish', 'goal', 'dish', 'goal']);
});

test('actionAt은 상태를 바꾸지 않고, useKitchen은 늘 actionAt과 같은 일을 한다', () => {
  const KIND = { take: 'take', putback: 'putback', swap: 'swap', refuse: 'refuse', pour: 'pan', top: 'top', flip: 'pan', plate: 'plated', serve: 'serve' };
  const rnd = seeded(5), snap = s => JSON.stringify([s.x, s.y, s.facing, s.kitchen, [...s.kitchen.known]]), seen = new Set();
  for (const robot of [arms('claw', 'hook'), arms('flipper', 'claw'), arms('ladle', 'claw')]) {
    const s = play(robot);
    for (let i = 0; i < 3000; i++) {
      put(s, 1 + Math.floor(rnd() * 11), 1 + 2 * Math.floor(rnd() * 2), [UP, DOWN, LEFT, RIGHT][Math.floor(rnd() * 4)]);
      const side = rnd() < 0.5 ? 'left' : 'right', before = snap(s), a = actionAt(s, side);
      eq(snap(s), before, 'actionAt이 상태를 바꿈');
      const evs = useKitchen(s, side);
      if (!a) { eq(evs, []); eq(snap(s), before); } else {
        const last = evs[evs.length - 1];
        ok(last.type === KIND[a.act] || last.kind === 'flipfail' && a.act === 'flip', `${a.act} → ${last.type}`);
        eq(last.id || last.seat || a.target.id, a.act === 'pour' ? last.id : a.target.id);
        eq([a.target.x, a.target.y], a.at);
        seen.add(a.act);
      }
      tickKitchen(s, 0.2, []);
    }
  }
  eq([...seen].sort(), Object.keys(KIND).sort(), '안 나온 할 일이 있음');
});

test('nextTarget: 빈손이면 재료 통, 재료를 들었으면 팬, 음식을 들었으면 손님', () => {
  const s = play(), k = s.kitchen; put(s, 6, 2, UP);   // 주문: 기본(t1), 딸기(t2), 바나나(t3)
  const next = d => { const n = nextTarget(s, d); return n && [n.act, n.x, n.y]; };
  eq(next(), ['pour', 5, 0], '첫 손님은 기본 팬케이크');
  k.hold = [food('strawberry')];
  eq(next(), ['pour', 5, 0], '재료를 들고 왔으면 다시 통으로 보내지 않는다');
  pan(s).state = 'raw';
  eq(next(), ['pour', 5, 0], '기본 팬케이크 몫 반죽은 남겨 두고 빈 팬에');
  pan(s, 1).state = 'raw';
  eq(next(), ['top', 5, 0], '반죽이 둘이면 가까운 팬에');
  pan(s, 1).food = 'banana';
  eq(next(), ['top', 3, 0], '남는 팬이 없으면 거기라도');
  pan(s).food = 'strawberry'; Object.assign(pan(s, 1), { state: 'empty', food: null });
  k.seats[0].dish = 'dish-choco';
  k.hold = []; eq(next(), ['take', 10, 0], '이 지도에 없는 재료와 굽고 있는 딸기는 건너뛰고 바나나');
  k.seats[0].dish = 'dish-plain';
  pan(s).state = 'golden'; eq(next(), ['flip', 3, 0]);
  pan(s).state = 'done'; eq(next(), ['plate', 3, 0]);
  k.hold = [dish('dish-banana')]; eq(next(), ['serve', 9, 4]);
  k.hold = [dish('dish-choco')]; eq(next(), ['serve', 6, 4], '주문과 달라도 가까운 손님');
  // 주문을 골라 물으면
  k.hold = []; Object.assign(pan(s), { state: 'empty', food: null });
  eq(next('dish-banana'), ['take', 10, 0]);
  eq(next('dish-plain'), ['pour', 5, 0]);
  k.hold = [food('banana')]; eq(next('dish-banana'), ['pour', 5, 0]);
  Object.assign(pan(s), { state: 'raw', food: 'banana' }); k.hold = [];
  eq(next('dish-banana'), ['flip', 3, 0], '이미 굽고 있는 팬');
  k.hold = [dish('dish-banana')]; eq(next('dish-banana'), ['serve', 9, 4]);
  k.hold = []; eq(next('dish-cheese'), null, '이 지도에 없는 재료');
  // 팬 둘에 다른 재료가 올라가 있으면: 든 재료를 쓸 팬(곧 빌 팬)을 가리키고, 손이 하나여도 담으러 간다
  for (const p of k.pans) Object.assign(p, { state: 'done', food: 'blueberry' });
  k.hold = [food('strawberry')];
  eq([next('dish-strawberry'), next()], [['plate', 5, 0], ['plate', 5, 0]]);
  k.hold = []; for (const p of k.pans) p.state = 'raw';
  for (const o of k.seats) o.mood = 'eat';
  eq(next(), null, '기다리는 것밖에 없음');
});

test('nextTarget(주문): 음식으로 손이 꽉 찼으면 재료 통이나 못 담을 팬 대신 가까운 손님', () => {
  const next = (s, d) => { const n = nextTarget(s, d); return n && [n.act, n.x, n.y]; };
  const s = play(), k = s.kitchen; put(s, 9, 2, UP);   // 손 하나, 주문: 기본(t1), 딸기(t2), 바나나(t3)
  k.hold = [dish('dish-choco')];
  eq(['dish-strawberry', 'dish-plain', 'dish-banana'].map(d => next(s, d)), Array(3).fill(['serve', 9, 4]));
  Object.assign(pan(s), { state: 'done', food: 'strawberry' });
  eq(next(s, 'dish-strawberry'), ['serve', 9, 4], '못 담을 팬');
  seat(s, 2).mood = 'eat';
  eq(next(s, 'dish-strawberry'), ['serve', 6, 4], '먹는 손님은 빼고');
  k.hold = [dish('dish-plain')];
  eq(next(s, 'dish-plain'), ['serve', 3, 4], '고른 음식을 들었으면 그 손님');
  // 손이 하나 남았거나 재료를 들고 있으면 전처럼
  const h = play(arms(null, 'hook')); put(h, 9, 2, UP);
  h.kitchen.hold = [dish('dish-choco')]; eq(next(h, 'dish-strawberry'), ['take', 8, 0]);
  h.kitchen.hold = [dish('dish-choco'), food('banana')]; eq(next(h, 'dish-strawberry'), ['take', 8, 0]);
});

test('nextTarget(기본): 재료 없는 다 익은 팬, 노릇한 팬, 빈 팬 차례. act는 거기서 actionAt이 할 일과 같다', () => {
  const s = play(arms(null, 'claw')); put(s, 5, 2, UP);   // pan2가 더 가깝다
  const set = (a, b) => [a, b].forEach(([state, f], i) => Object.assign(pan(s, i), { state, food: f || null }));
  for (const [a, b, x, act] of [
    [['done'], ['empty'], 3, 'plate'], [['golden'], ['empty'], 3, 'flip'], [['done'], ['golden'], 3, 'plate'], [['raw'], ['empty'], 5, 'pour'],
    [['empty'], ['done', 'banana'], 3, 'pour'], [['flipped'], ['golden', 'banana'], 3, null],
  ]) for (const hold of [[], [food('strawberry')]]) {
    set(a, b); s.kitchen.hold = hold; put(s, 5, 2, UP);
    const n = nextTarget(s, 'dish-plain'), msg = JSON.stringify([a, b, hold]);
    eq([n.x, n.y], [x, 0], msg);
    if (!hold.length && act) eq(n.act, act, msg);
    put(s, x, 1, UP);
    const real = actionAt(s, 'right');
    eq(n.act, real ? real.act : 'plate', msg);   // 뒤집어 둔 팬: 기다렸다가 담기
  }
});

test('두 집게를 함께 눌러도 방금 꺼낸 재료를 도로 넣지 않는다(0.4초)', () => {
  const s = play(arms('claw', 'claw')), k = s.kitchen; put(s, 8, 1, UP);
  const press = () => { const a = actionAt(s, 'right'), e = useKitchen(s, 'right'); eq(!a, !e.length, 'actionAt과 다름'); return types(e); };
  eq(types(useKitchen(s, 'left')), ['take']);
  eq(press(), []);
  wait(s, 0.35); eq(press(), []);
  eq(k.hold, [food('strawberry')]);
  wait(s, 0.05); eq(press(), ['putback']);
  eq(k.hold, []);
  // 바꿔 든 재료도 같다
  k.hold = [food('banana'), food('blueberry')];
  eq([press(), press()], [['swap'], []]);
  eq(k.hold, [food('blueberry'), food('strawberry')]);
  // 다른 통에는 바로 도로 넣을 수 있다
  k.hold = [food('blueberry')]; put(s, 1, 2, LEFT);
  eq(press(), ['putback']);
  // 통 옆에 빈 팬이 있어도 두 번째 집게가 팬으로 돌아서지 않고, 뒤집개는 전처럼 쓴다
  const stations = [st('p', 'pan', 1, 0), st('b', 'bin', 0, 1, 'banana')];
  const c = play(arms('claw', 'claw'), [], { stations }); put(c, 1, 1, LEFT);
  eq([types(useKitchen(c, 'left')), types(useKitchen(c, 'right')), c.facing], [['take'], [], LEFT]);
  const f = play(arms('flipper', 'claw'), [], { stations }); put(f, 1, 1, LEFT); pan(f).state = 'golden';
  eq([types(useKitchen(f, 'right')), types(useKitchen(f, 'left'))], [['take'], ['pan']]);
});

test('nextTarget(쉴 때): 새로 시작할 일은 오래 기다린 주문부터, 막 들어오는 손님은 맨 나중', () => {
  const s = play(), k = s.kitchen; put(s, 6, 2, UP);   // 주문: 기본(t1), 딸기(t2), 바나나(t3)
  const next = () => { const n = nextTarget(s); return n && [n.act, n.x, n.y]; };
  const ages = (...t) => t.forEach((v, i) => { seat(s, i).t = v; });
  ages(5, 9, 20); eq(next(), ['take', 10, 0]);
  ages(5, 20, 9); eq(next(), ['take', 8, 0]);
  ages(20, 5, 9); eq(next(), ['pour', 5, 0]);
  pan(s).state = 'raw'; eq(next(), ['take', 10, 0], '기본은 굽는 중이니 그다음 오래된 바나나');
  pan(s).food = 'banana'; eq(next(), ['pour', 5, 0], '반죽을 바나나에 썼으면 다시 붓는다');
  pan(s, 1).state = 'raw'; eq(next(), null, '빈 팬이 날 때까지 다음 재료는 꺼내지 않는다');
  for (const p of k.pans) Object.assign(p, { state: 'empty', food: null });
  seat(s, 1).mood = 'enter'; ages(0.5, 0.9, 0.2); eq(next(), ['pour', 5, 0]);
  seat(s, 0).mood = 'eat'; eq(next(), ['take', 10, 0]);
});

test('nextTarget만 따라가면 처음 파츠로 손님 여섯까지 모두 자기 주문을 받고, 처음 온 셋은 뒤로 밀리지 않는다', () => {
  // 재료 통 여덟을 다 놓아, 막히면 대신 부어 주는 일 없이 화살표만 따라간다
  const spots = [[8, 0], [10, 0], [0, 1], [0, 2], [0, 3], [12, 1], [12, 2], [12, 3]];
  const stations = [...STATIONS.filter(o => o.kind !== 'bin'), ...Object.keys(FOODS).map((f, i) => st(`b${i}`, 'bin', ...spots[i], f))];
  const others = DISH_IDS.filter(id => id !== 'dish-plain');
  for (const robot of [START, arms('claw', 'claw'), arms('lamp', 'hook'), arms('ladle', 'claw')]) for (const dex of [[], others, DISH_IDS]) for (const seed of [7, 977, 5555, 40404]) {
    const r = area({ stations }), s = createPlay(r, robot, { boxes: [], dex }), all = [];
    s.kitchen = newKitchen(r, dex, seeded(seed));
    const first = s.kitchen.seats.map(o => [o.id, o.dish]), msg = JSON.stringify([robot.left, robot.right, dex.length, seed, first]);
    for (let i = 0; i < 1500 && pick(all, 'complete').length < 2; i++) {
      const n = nextTarget(s);
      if (n) {
        if (n.x === 0) put(s, 1, n.y, LEFT); else if (n.x === 12) put(s, 11, n.y, RIGHT); else put(s, n.x, n.y ? 3 : 1, n.y ? DOWN : UP);
        const a = actionAt(s, 'right');
        eq(a && [a.act, a.target.x, a.target.y], [n.act, n.x, n.y], msg);
        all.push(...useKitchen(s, 'right'));
      }
      all.push(...wait(s, 0.1));
    }
    const served = pick(all, 'serve');
    eq([pick(all, 'complete').length, served.every(e => e.match)], [2, true], msg);
    for (const [id, d] of first) ok(served.slice(0, 5).some(e => e.seat === id && e.dish === d), `${msg} ${id} ${d}가 밀림: ${served.map(e => e.dish)}`);
  }
});

test('stations가 없는 식당 지도도 열리고 움직인다. 다른 지역에는 부엌이 없다', () => {
  const s = createPlay({ ...REGIONS.kitchen, stations: undefined }, START, { boxes: [] });
  eq([s.kitchen.pans, s.kitchen.seats, s.kitchen.hold], [[], [], []]);
  eq(types(useTool(s, 'right')), ['tool']);
  wait(s, 0.2);
  eq([goalParts(s), nextTarget(s), actionAt(s, 'right')], [[{ key: 'guest', done: 0, total: 3 }], null, null]);
  for (const id of ['sea', 'mars', 'town']) {
    const o = createPlay(REGIONS[id], START, { boxes: [] });
    eq([o.kitchen, actionAt(o, 'right'), useKitchen(o, 'right'), nextTarget(o)], [null, null, [], null], id);
  }
});

test('식당에서도 놀거리는 도구에 반응하고, 나무 상자는 집히지 않는다', () => {
  const s = play(START, [], { toys: [{ id: 'dishes1', kind: 'dishes', x: 7, y: 2 }], items: [{ id: 'crate1', type: 'crate', x: 5, y: 2 }] });
  put(s, 6, 2, RIGHT);
  eq(types(useTool(s, 'right')), ['tool', 'toy']);
  put(s, 6, 2, LEFT);
  useTool(s, 'right'); useTool(s, 'left');
  eq([s.carrying, s.kitchen.hold, s.items[0].x], [[], [], 5]);
});
