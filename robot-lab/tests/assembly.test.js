import { test, eq, ok } from './harness.js';
import { emptyRobot, attach, detach, autoSlot, abilities, launchBlock, slotKind } from '../assembly.js';

test('빈 로봇은 기본 코어', () => {
  eq(emptyRobot(), { body: 'core', move: null, left: null, right: null });
});

test('이동 자리에 바퀴', () => {
  const r = attach(emptyRobot(), 'move', 'wheel');
  ok(r.ok);
  eq(r.robot.move, 'wheel');
  eq(r.ejected, null);
});

test('교체하면 원래 파츠가 튕겨 나감', () => {
  const a = attach(emptyRobot(), 'move', 'wheel').robot;
  const b = attach(a, 'move', 'screw');
  ok(b.ok);
  eq(b.ejected, 'wheel');
  eq(b.robot.move, 'screw');
});

test('자리 종류가 다르면 거절', () => {
  const r = emptyRobot();
  const a = attach(r, 'left', 'wheel');
  eq(a.ok, false);
  eq(a.robot, r);
  eq(attach(r, 'move', 'claw').ok, false);
  eq(attach(r, 'body', 'claw').ok, false);
  eq(slotKind('left'), 'arm');
  eq(slotKind('right'), 'arm');
});

test('양팔에 같은 도구 → tools 2', () => {
  let r = attach(emptyRobot(), 'left', 'laser').robot;
  r = attach(r, 'right', 'laser').robot;
  eq(abilities(r).tools.laser, 2);
});

test('몸통은 못 뗌', () => {
  const r = emptyRobot();
  const d = detach(r, 'body');
  eq(d.ok, false);
  eq(d.robot, r);
});

test('autoSlot 팔 순서', () => {
  const r = emptyRobot();
  eq(autoSlot(r, 'claw'), 'right');
  const r1 = attach(r, 'right', 'claw').robot;
  eq(autoSlot(r1, 'lamp'), 'left');
  const r2 = attach(r1, 'left', 'lamp').robot;
  eq(autoSlot(r2, 'flipper'), 'right');
  eq(autoSlot(r, 'wheel'), 'move');
  eq(autoSlot(r, 'tough'), 'body');
});

test('이동 없으면 출동 막힘', () => {
  eq(launchBlock(emptyRobot()), 'noMove');
  eq(launchBlock(attach(emptyRobot(), 'move', 'wheel').robot), null);
});

test('원래 로봇을 바꾸지 않음', () => {
  const r = emptyRobot();
  const before = JSON.stringify(r);
  attach(r, 'move', 'wheel');
  detach(r, 'move');
  eq(JSON.stringify(r), before);
  const r2 = attach(r, 'right', 'claw').robot;
  const b2 = JSON.stringify(r2);
  detach(r2, 'right');
  eq(JSON.stringify(r2), b2);
});
