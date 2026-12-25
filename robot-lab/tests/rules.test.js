import { test, eq, ok } from './harness.js';
import { speedOn, isFunnyFail, canOpen, reachable, distances, pathTo, launchCheck, unlockOrder } from '../rules.js';
import { emptyRobot } from '../assembly.js';

const bot = (move, left = null, right = null) => ({ ...emptyRobot(), move, left, right });
const land = (map, extra = {}) => ({ medium: 'land', map, start: [0, 0], ...extra });
const reaches = (region, robot, x, y) => reachable(region, robot).has(`${x},${y}`);

test('표 값 그대로', () => {
  eq(speedOn('wheel', '.', 'land'), 1.6);
  eq(speedOn('wheel', 's', 'land'), 0.5);
  eq(speedOn('screw', 'w', 'land'), 1.6);
  eq(speedOn('screw', 'r', 'land'), 0);
  eq(speedOn('tread', '.', 'water'), 0.5);
  eq(speedOn('screw', 'p', 'water'), 1.6);
});

test('웃긴 실패는 물속 바퀴·프로펠러만', () => {
  eq(isFunnyFail('wheel', 'water'), true);
  eq(isFunnyFail('propeller', 'water'), true);
  eq(isFunnyFail('screw', 'water'), false);
  eq(isFunnyFail('legs', 'water'), false);
  eq(isFunnyFail('screw', 'land'), false);
  eq(isFunnyFail('wheel', 'land'), false);
});

test('벽은 누구도 못 감', () => {
  for (const m of ['wheel', 'screw', 'propeller', 'tread', 'legs', 'rocket']) {
    ok(!reaches(land(['.#.']), bot(m), 1, 0), m);
    ok(!reaches(land(['.#.']), bot(m), 2, 0), m);
  }
});

test('구덩이는 프로펠러·로켓만', () => {
  const r = land(['.p.']);
  ok(reaches(r, bot('propeller'), 2, 0));
  ok(reaches(r, bot('rocket'), 2, 0));
  for (const m of ['wheel', 'legs', 'tread']) ok(!reaches(r, bot(m), 2, 0), m);
});

test('좁은 틈은 다리도', () => {
  const r = land(['.g.']);
  ok(reaches(r, bot('legs'), 2, 0));
  ok(!reaches(r, bot('wheel'), 2, 0));
});

test('다리는 한 칸 틈만', () => {
  ok(!reaches(land(['.pp.']), bot('legs'), 3, 0));
  ok(!reaches(land(['.gg.']), bot('legs'), 3, 0));
});

test('로켓은 두 칸 틈까지', () => {
  ok(reaches(land(['.pp.']), bot('rocket'), 3, 0));
  ok(!reaches(land(['.ppp.']), bot('rocket'), 4, 0));
  ok(reaches(land(['.ppp.']), bot('propeller'), 4, 0));
});

test('얼음은 레이저, 두꺼운 얼음은 레이저 2개', () => {
  ok(canOpen('i', { laser: 1 }));
  ok(!canOpen('I', { laser: 1 }));
  ok(canOpen('I', { laser: 2 }));
  ok(reaches(land(['.i.']), bot('wheel', 'laser'), 2, 0));
  ok(!reaches(land(['.i.']), bot('wheel'), 2, 0));
  ok(!reaches(land(['.I.']), bot('wheel', 'laser'), 2, 0));
  ok(reaches(land(['.I.']), bot('wheel', 'laser', 'laser'), 2, 0));
});

test('바위벽은 드릴 또는 로켓포', () => {
  const r = land(['.b.']);
  ok(reaches(r, bot('wheel', 'drill'), 2, 0));
  ok(reaches(r, bot('wheel', 'rocketgun'), 2, 0));
  ok(!reaches(r, bot('wheel', 'claw'), 2, 0));
  ok(canOpen('v', { water: 1 }) && canOpen('v', { laser: 1 }) && !canOpen('v', {}));
  ok(canOpen('x', { water: 1 }) && !canOpen('x', { laser: 1 }));
});

test('links 따라감', () => {
  const r = land(['.#.'], { links: [{ from: [0, 0], to: [2, 0] }] });
  ok(reaches(r, bot('wheel'), 2, 0));
  ok(!reaches(land(['.#.']), bot('wheel'), 2, 0));
});

test('웃긴 실패·이동 없음이면 아무데도 못 감', () => {
  eq(reachable({ medium: 'water', map: ['...'], start: [0, 0] }, bot('wheel')).size, 0);
  eq(reachable(land(['...']), bot(null)).size, 0);
  ok(reaches(land(['...']), bot('wheel'), 2, 0));
});

test('출동 검사', () => {
  eq(launchCheck(bot(null), land(['..'])), { ok: false, reason: 'noMove' });
  eq(launchCheck(bot('wheel'), { medium: 'water', map: ['..'], start: [0, 0] }), { ok: true, funny: true });
  const g = land(['..'], { goal: { needsAny: ['claw', 'hook'] } });
  eq(launchCheck(bot('wheel'), g), { ok: 'warn', missing: ['claw', 'hook'] });
  eq(launchCheck(bot('wheel', 'claw'), g), { ok: true });
  eq(launchCheck(bot('wheel'), land(['..'])), { ok: true });
});

test('상자 열림 순서', () => {
  const regions = { r: land(['..'], { boxes: [
    { id: 'B', x: 1, y: 0, part: 'drill', needs: [['laser']] },
    { id: 'A', x: 0, y: 0, part: 'laser', needs: [] },
  ] }) };
  eq(unlockOrder(regions, []), ['A', 'B']);
  eq(unlockOrder({ r: { boxes: [{ id: 'B', part: 'drill', needs: [['laser']] }] } }, []), []);
  eq(unlockOrder(regions, ['laser']), ['B', 'A']); // 이미 가졌으면 목록 순서대로
});

test('손님 보상(rewards)은 언제나 얻을 수 있는 것으로 센다', () => {
  const cook = { boxes: [], rewards: [{ id: 'R1', part: 'ladle', at: 3 }, { id: 'R2', part: 'laser', at: 7 }] };
  eq(unlockOrder({ cook }, []), ['R1', 'R2']);
  // 보상으로 받은 파츠로 다른 지역 상자가 열린다
  eq(unlockOrder({ r: { boxes: [{ id: 'B', part: 'drill', needs: [['laser']] }] }, cook }, []), ['R1', 'R2', 'B']);
});

test('걸음 수와 가장 짧은 길: 걷기·점프·링크 모두 1걸음', () => {
  const d = distances(land(['....']), bot('wheel'));
  eq([...d.entries()], [['0,0', 0], ['1,0', 1], ['2,0', 2], ['3,0', 3]]);
  eq(distances(land(['.g.']), bot('legs')).get('2,0'), 1);
  eq(distances(land(['.#..'], { links: [{ from: [0, 0], to: [3, 0] }] }), bot('wheel')).get('2,0'), 2);
  eq(distances({ medium: 'water', map: ['..'], start: [0, 0] }, bot('wheel')).size, 0);
  eq(pathTo(land(['...', '.#.', '...']), bot('wheel'), 2, 2).length, 5);
  eq(pathTo(land(['..', '#.']), bot('wheel'), 1, 1), ['0,0', '1,0', '1,1']);
  eq(pathTo(land(['.#.']), bot('wheel'), 2, 0), null);
});
