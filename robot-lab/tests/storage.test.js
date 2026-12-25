import { test, eq, ok } from './harness.js';
import { fresh, load, save, openBox, finishMission, setRobot, markSeen, addDex, setMet, _setBackend } from '../storage.js';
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
  p = setMet(addDex(addDex(p, 'dish-kimchi'), 'dish-plain'), 'dish-kimchi', 1);
  eq([load().dex, load().met], [['turtle', 'manta', 'dish-kimchi', 'dish-plain'], { turtle: 2, 'dish-kimchi': 1 }]);
  b.m[KEY] = JSON.stringify({ ...p, dex: [...p.dex, 'dish-pizza', 'strawberry'], met: { 'dish-pizza': 1 } });
  eq([load().dex, load().met], [p.dex, {}]);
});

test('stamp-도 저장된다. 모르는 stamp-는 버린다. 옛 기록이 그대로 이어진다', () => {
  const b = mem(); b.m[KEY] = JSON.stringify({ ...fresh(), boxes: ['sea-laser'], missions: { town: true }, dex: ['turtle', 'dish-plain'], met: { 'dish-plain': 2 } });
  _setBackend(b);
  let p = load();
  eq([p.dex, p.met, p.boxes, p.missions], [['turtle', 'dish-plain'], { 'dish-plain': 2 }, ['sea-laser'], { town: true }]);
  p = setMet(addDex(addDex(p, 'stamp-bakery'), 'stamp-duck'), 'stamp-bakery', 1);
  eq([load().dex, load().met], [['turtle', 'dish-plain', 'stamp-bakery', 'stamp-duck'], { 'dish-plain': 2, 'stamp-bakery': 1 }]);
  b.m[KEY] = JSON.stringify({ ...p, dex: [...p.dex, 'stamp-post', 'bakery'], met: { 'stamp-post': 1 } });
  eq([load().dex, load().met], [p.dex, {}]);
});
