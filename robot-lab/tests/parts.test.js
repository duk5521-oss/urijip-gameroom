import { test, eq, ok } from './harness.js';
import { PARTS, PIECES, START_PARTS, BODY_IDS, MOVE_IDS, ARM_IDS } from '../parts.js';

test('파츠 18개, 자리별 3·6·9', () => {
  eq(Object.keys(PARTS).length, 18);
  eq(BODY_IDS.length, 3);
  eq(MOVE_IDS.length, 6);
  eq(ARM_IDS.length, 9);
  eq(BODY_IDS, ['core', 'tough', 'light']);
  eq(MOVE_IDS, ['wheel', 'screw', 'propeller', 'tread', 'legs', 'rocket']);
  eq(ARM_IDS, ['claw', 'lamp', 'flipper', 'ladle', 'drill', 'hook', 'laser', 'rocketgun', 'water']);
});

test('처음 가진 파츠 7개', () => {
  eq(START_PARTS, ['core', 'wheel', 'screw', 'propeller', 'claw', 'lamp', 'flipper']);
  for (const id of START_PARTS) eq(PARTS[id].start, true, id);
  const rest = Object.keys(PARTS).filter(id => !START_PARTS.includes(id));
  eq(rest.length, 11);
  for (const id of rest) eq(PARTS[id].start, false, id);
});

test('모든 파츠에 이름·설명·그림·비율', () => {
  for (const [id, p] of Object.entries(PARTS)) {
    eq(p.id, id);
    ok(p.name && p.name.length > 0, id + ' name');
    ok(p.desc && p.desc.length > 0 && p.desc.length <= 24, id + ' desc');
    ok(p.img.startsWith('img/parts/'), id + ' img');
    ok(typeof p.w === 'number' && typeof p.aspect === 'number', id + ' w/aspect');
    ok(p.plug.length === 2 && p.plug.every(n => typeof n === 'number' && n >= 0 && n <= 1), id + ' plug');
    eq(p.z, p.slot === 'arm' ? 1 : p.slot === 'body' ? 3 : id === 'propeller' ? 4 : 2, id + ' z');
  }
});

test('몸통은 자리 3곳 좌표가 0~1', () => {
  for (const id of BODY_IDS) {
    const s = PARTS[id].sockets;
    for (const k of ['move', 'left', 'right']) {
      ok(Array.isArray(s[k]) && s[k].length === 2, id + ' ' + k);
      ok(s[k].every(n => n >= 0 && n <= 1), id + ' ' + k + ' 범위');
    }
  }
});

test('special 배정', () => {
  eq(PARTS.wheel.special, 'dash');
  eq(PARTS.screw.special, 'dive');
  eq(PARTS.propeller.special, 'fly');
  eq(PARTS.legs.special, 'jump');
  eq(PARTS.rocket.special, 'rocket');
  eq(PARTS.tread.special, undefined);
  eq(PARTS.laser.fun, true);
  eq(PARTS.rocketgun.fun, true);
});

test('움직이는 조각 자리: 0~1 안, 그림 이름은 PIECES에 있음', () => {
  for (const id of ['wheel', 'propeller', 'tread', 'lamp']) {
    const ps = PARTS[id].pieces;
    ok(Array.isArray(ps) && ps.length > 0, id + ' pieces');
    for (const pc of ps) {
      ok(['roll', 'spin', 'belt', 'glow'].includes(pc.kind), id + ' kind ' + pc.kind);
      if (pc.img) ok(PIECES[pc.img], id + ' 그림 ' + pc.img);
      const nums = [...(pc.at || []), ...(pc.x || []), ...(pc.knots || []), ...(pc.disc || []), ...(pc.cover || []).flat()];
      ok(nums.length > 0 && nums.every(n => typeof n === 'number' && n >= 0 && n <= 1), id + ' 좌표 범위');
      if (pc.knots) ok(pc.knots.every((k, i) => !i || k > pc.knots[i - 1]), id + ' 마디는 위에서 아래로');
    }
  }
  // 조각이 없는 이동 파츠(몸을 흔드는 것으로 대신)
  for (const id of ['screw', 'legs', 'rocket']) eq(PARTS[id].pieces, undefined, id);
  eq(Object.keys(PIECES).sort(), ['lamp_on', 'propeller_blade', 'wheel_spin']);
  for (const src of Object.values(PIECES)) ok(src.startsWith('img/parts/') && src.endsWith('.webp'), src);
});
