import { test, eq, ok } from './harness.js';
import { fresh, load, save, openBox, finishMission, setRobot, markSeen, addDex, setMet, addServed, reward, _setBackend } from '../storage.js';
import { START_PARTS } from '../parts.js';
import { REGIONS } from '../regions.js';

const KEY = 'robot-lab-progress-v1';
function mem() {
  const m = {};
  return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
}
const boom = { getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); }, removeItem() { throw new Error('막힘'); } };

test('처음엔 fresh', () => {
  _setBackend(mem());
  const p = load();
  eq(p, fresh());
  eq(p.owned, START_PARTS);
  eq(p.robot, { body: 'core', move: 'wheel', left: null, right: 'claw' });
  eq(p.seen, []);
  eq(p.v, 1);
});

test('저장 후 다시 읽기', () => {
  _setBackend(mem());
  const p = { ...fresh(), introSeen: true, muted: true, seen: ['part.tough'] };
  save(p);
  eq(load(), p);
});

test('JSON이 깨지면 fresh', () => {
  const b = mem(); b.m[KEY] = '{깨진';
  _setBackend(b);
  eq(load(), fresh());
});

test('v가 2면 fresh', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), v: 2, muted: true });
  _setBackend(b);
  eq(load(), fresh());
});

test('localStorage가 예외를 던지면 fresh, save도 조용히', () => {
  _setBackend(boom);
  eq(load(), fresh());
  save(fresh());   // 던지지 않으면 통과
  ok(true);
});

test('모르는 파츠 id는 버림', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), owned: ['banana', 'laser', 'tough'] });
  _setBackend(b);
  const p = load();
  ok(!p.owned.includes('banana'));
  ok(p.owned.includes('tough'));
  for (const s of START_PARTS) ok(p.owned.includes(s));
  const b2 = mem(); b2.m[KEY] = JSON.stringify({ ...fresh(), owned: [] });
  _setBackend(b2);
  eq(load().owned, START_PARTS);
});

test('로봇에 안 가진 파츠가 있으면 그 자리 비움', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), robot: { body: 'banana', move: 'wheel', left: 'laser', right: 'claw' } });
  _setBackend(b);
  const r = load().robot;
  eq(r.body, 'core');
  eq(r.left, null);
  eq(r.right, 'claw');
  // 가졌더라도 자리 종류가 틀리면 비움
  const b2 = mem(); b2.m[KEY] = JSON.stringify({ ...fresh(), robot: { body: 'core', move: 'claw', left: 'wheel', right: 'lamp' } });
  _setBackend(b2);
  const r2 = load().robot;
  eq(r2.move, null);
  eq(r2.left, null);
  eq(r2.right, 'lamp');
});

test('openBox는 즉시 저장', () => {
  const b = mem();
  _setBackend(b);
  const boxId = Object.values(REGIONS)[0].boxes[0].id;
  const p0 = fresh();
  const p1 = openBox(p0, boxId, 'tough');
  eq(p0.boxes, []);   // 원본은 그대로
  ok(load().boxes.includes(boxId));
  ok(load().owned.includes('tough'));
  const p2 = openBox(p1, boxId, 'tough');   // 중복 없음
  eq(p2.owned.filter(x => x === 'tough').length, 1);
  eq(p2.boxes.filter(x => x === boxId).length, 1);
});

test('finishMission, setRobot, markSeen은 새 값을 저장', () => {
  _setBackend(mem());
  const p0 = fresh();
  const p1 = finishMission(p0, 'sea');
  eq(p0.missions, {});
  eq(load().missions, { sea: true });
  const p2 = markSeen(p1, 'part.tough');
  eq(markSeen(p2, 'part.tough').seen, ['part.tough']);
  eq(load().seen, ['part.tough']);
  const p3 = setRobot(p2, { body: 'core', move: 'screw', left: null, right: null });
  eq(load().robot.move, 'screw');
  eq(p2.robot.move, 'wheel');
  ok(p3.missions.sea);
});

test('옛 기록에 dex가 없어도 이어진다', () => {
  const b = mem(), { dex, ...old } = { ...fresh(), owned: [...START_PARTS, 'laser'], boxes: ['sea-laser'], missions: { mars: true } };
  eq(dex, []);
  b.m[KEY] = JSON.stringify(old);
  _setBackend(b);
  const p = load();
  ok(p.owned.includes('laser'));
  eq([p.boxes, p.missions, p.dex], [['sea-laser'], { mars: true }, []]);
});

test('dex의 모르는 id는 버리고 addDex는 겹치지 않는다', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), boxes: ['sea-laser'], dex: ['banana', 'turtle', 3, 'turtle', null, 'manta'] });
  _setBackend(b);
  let p = load();
  eq(p.dex, ['turtle', 'manta']); eq(p.boxes, ['sea-laser']);
  eq(addDex(p, 'manta'), p);
  p = addDex(p, 'octopus');
  eq(p.dex, ['turtle', 'manta', 'octopus']);
  eq(load().dex, p.dex, '바로 저장 안 됨');
  b.m[KEY] = JSON.stringify({ ...fresh(), dex: 'turtle' });
  eq(load().dex, []);
});

test('다시 만난 횟수(met): 저장했다 불러오고, 깨진 값은 버린다', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), dex: ['turtle', 'manta'], met: { turtle: 2, manta: 99, banana: 1, octopus: -1, seahorse: 'x' } });
  _setBackend(b);
  eq(load().met, { turtle: 2 });
  eq(setMet(load(), 'manta', 1).met, { turtle: 2, manta: 1 });
  eq(load().met, { turtle: 2, manta: 1 });
  eq(setMet(load(), 'turtle', 0).met, { manta: 1 });
  b.m[KEY] = JSON.stringify({ ...fresh(), met: null });
  eq(load().met, {});
});

test('옛 기록(생물만 있는 dex)이 그대로 이어지고 dish-도 저장된다. 모르는 dish-는 버린다', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), dex: ['turtle', 'manta'], met: { turtle: 2 } });
  _setBackend(b);
  let p = load();
  eq([p.dex, p.met], [['turtle', 'manta'], { turtle: 2 }]);
  p = setMet(addDex(addDex(p, 'dish-kimchi'), 'dish-pizza'), 'dish-kimchi', 1);
  eq([load().dex, load().met], [['turtle', 'manta', 'dish-kimchi', 'dish-pizza'], { turtle: 2, 'dish-kimchi': 1 }]);
  b.m[KEY] = JSON.stringify({ ...p, dex: [...p.dex, 'dish-plain', 'dish-mystery', 'strawberry'], met: { 'dish-plain': 1 } });
  eq([load().dex, load().met], [p.dex, {}]);
});

test('stamp-도 저장된다. 모르는 stamp-는 버린다. 옛 기록이 그대로 이어진다', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), boxes: ['sea-laser'], missions: { town: true }, dex: ['turtle', 'dish-pajeon'], met: { 'dish-pajeon': 2 } });
  _setBackend(b);
  let p = load();
  eq([p.dex, p.met, p.boxes, p.missions], [['turtle', 'dish-pajeon'], { 'dish-pajeon': 2 }, ['sea-laser'], { town: true }]);
  p = setMet(addDex(addDex(p, 'stamp-bakery'), 'stamp-duck'), 'stamp-bakery', 1);
  eq([load().dex, load().met], [['turtle', 'dish-pajeon', 'stamp-bakery', 'stamp-duck'], { 'dish-pajeon': 2, 'stamp-bakery': 1 }]);
  b.m[KEY] = JSON.stringify({ ...p, dex: [...p.dex, 'stamp-post', 'bakery'], met: { 'stamp-post': 1 } });
  eq([load().dex, load().met], [p.dex, {}]);
});

// ── 식당: 손님 수와 보상, 첫 판 기록 비우기 ──
test('손님 수: 드릴 때마다 하나씩, 깨진 값은 0', () => {
  const b = mem();
  _setBackend(b);
  eq([fresh().served, load().served], [0, 0]);
  const p = addServed(addServed(fresh()));
  eq([p.served, load().served], [2, 2]);
  for (const bad of [null, -1, 2.5, 'x', {}]) {
    b.m[KEY] = JSON.stringify({ ...p, owned: [...START_PARTS, 'ladle'], served: bad });
    eq([load().served, load().owned.includes('ladle')], [0, true], `served ${JSON.stringify(bad)}`);   // 깨진 것은 첫 판 기록이 아니다: 비우지 않는다
  }
});

test('보상은 상자와 같은 기록이고 불러와도 남는다', () => {
  _setBackend(mem());
  const p = reward(fresh(), { box: 'kitchen-ladle', part: 'ladle' });
  eq(p, openBox(fresh(), 'kitchen-ladle', 'ladle'));
  eq([load().boxes, load().owned.includes('ladle')], [['kitchen-ladle'], true]);
  eq(reward(p, { box: 'kitchen-ladle', part: 'ladle' }), p, '두 번 받음');
});

test('드리는 순간 손님 수·도감·파츠·별이 한 번에 저장된다', () => {
  const b = mem();
  let writes = 0;
  _setBackend({ ...b, setItem(k, v) { writes++; b.setItem(k, v); } });
  const p = addServed({ ...fresh(), served: 2, dex: ['turtle'] }, { dish: 'dish-kimchi', prize: { box: 'kitchen-ladle', part: 'ladle' }, mission: 'kitchen' });
  eq(writes, 1);
  eq(load(), p);
  eq([p.served, p.dex, p.boxes, p.owned.includes('ladle'), p.missions], [3, ['turtle', 'dish-kimchi'], ['kitchen-ladle'], true, { kitchen: true }]);
  eq(addServed(p, { dish: 'dish-kimchi' }).dex, p.dex, '도감에 두 번');
});

// 배포된 판(main 3033a73)이 남기는 모양 그대로: served도 음식도 없다
const SON = {
  '화성만 하던 때(도감 전)': { v: 1, owned: [...START_PARTS, 'tread', 'laser'], boxes: ['mars-tread', 'mars-legs'], missions: { mars: true },
    robot: { body: 'core', move: 'tread', left: 'laser', right: 'claw' }, introSeen: true, muted: false, seen: ['hello', 'intro.1', 'intro.2', 'intro.3', 'part.laser', 'newpart.tread', 'newpart.laser'] },
  '화성·심해를 하는 중': { v: 1, owned: [...START_PARTS, 'tough', 'tread', 'legs', 'rocket', 'drill', 'laser'], boxes: ['mars-tread', 'mars-legs', 'mars-drill', 'sea-tough', 'sea-laser', 'sea-rocket'],
    missions: { sea: true, mars: true }, robot: { body: 'tough', move: 'screw', left: 'lamp', right: 'drill' }, introSeen: true, muted: true,
    seen: ['hello', 'part.wheel', 'newpart.drill', 'newpart.legs', 'dex.all.sea'], dex: ['turtle', 'spermwhale', 'octopus'], met: { turtle: 2, octopus: 3 } },
  '막 시작한 기록': { v: 1, owned: [...START_PARTS], boxes: [], missions: {}, robot: { body: 'core', move: 'wheel', left: null, right: 'claw' }, introSeen: false, muted: false, seen: ['hello'], dex: [], met: {} },
};
test('배포된 판의 화성·심해 기록은 조금도 안 바뀐다(손님 수 0만 붙는다)', () => {
  for (const [name, raw] of Object.entries(SON)) {
    const b = mem(); b.m[KEY] = JSON.stringify(raw);
    _setBackend(b);
    const want = { dex: [], met: {}, ...raw, served: 0 };
    eq(load(), want, name);
    eq(JSON.parse(b.m[KEY]), want, `${name}: 저장된 값`);
    eq(load(), want, `${name}: 두 번째 열기`);
  }
});

// 아빠의 테스트판: 첫 판 식당을 해 본 기록
const DAD = { ...SON['화성·심해를 하는 중'], owned: [...SON['화성·심해를 하는 중'].owned, 'ladle', 'hook', 'water', 'light'], boxes: [...SON['화성·심해를 하는 중'].boxes, 'kitchen-ladle', 'kitchen-hook', 'kitchen-water', 'town-light'],
  missions: { sea: true, kitchen: true, mars: true, town: true }, robot: { body: 'tough', move: 'screw', left: 'ladle', right: 'drill' },
  seen: ['hello', 'part.ladle', 'menu.3', 'newpart.ladle', 'newpart.hook', 'newpart.water', 'newpart.drill', 'dex.all.kitchen', 'dex.all.town'],
  dex: ['turtle', 'dish-plain', 'dish-kimchi', 'stamp-duck', 'octopus'], met: { turtle: 2, 'dish-kimchi': 1, 'stamp-duck': 1 } };
test('첫 판 식당 기록은 한 번만 비운다. 다른 지역은 그대로이고, 두 번째로 열 때는 아무것도 안 지운다', () => {
  const b = mem(); b.m[KEY] = JSON.stringify(DAD);
  _setBackend(b);
  const p = load();
  eq([...p.owned].sort(), [...SON['화성·심해를 하는 중'].owned, 'light'].sort());
  eq(p.boxes, [...SON['화성·심해를 하는 중'].boxes, 'town-light']);
  eq(p.missions, { sea: true, mars: true, town: true });
  eq(p.robot, { body: 'tough', move: 'screw', left: null, right: 'drill' }, '국자를 든 손만 빈다');
  eq(p.seen, ['hello', 'part.ladle', 'newpart.drill', 'dex.all.town']);
  eq([p.dex, p.met], [['turtle', 'stamp-duck', 'octopus'], { turtle: 2, 'stamp-duck': 1 }]);
  eq([p.served, p.muted, p.introSeen], [0, true, true]);
  eq(JSON.parse(b.m[KEY]), p, '비운 것이 바로 저장되지 않음');
  // 새 식당에서 받은 것은 다시 열어도 남는다
  const q = markSeen(addServed({ ...p, served: 2 }, { dish: 'dish-kimchi', prize: { box: 'kitchen-ladle', part: 'ladle' }, mission: 'kitchen' }), 'newpart.ladle');
  eq(load(), { ...q, owned: load().owned });
  eq([...load().owned].sort(), [...q.owned].sort());
});

test('저장이 막혀 있어도 비우기에서 멈추지 않는다', () => {
  _setBackend({ getItem: () => JSON.stringify(DAD), setItem() { throw new Error('막힘'); } });
  eq([load().served, load().missions.kitchen], [0, undefined]);
});
