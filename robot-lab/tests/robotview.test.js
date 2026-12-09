import { test, eq, ok, near } from './harness.js';
import { PARTS } from '../parts.js';
import { emptyRobot } from '../assembly.js';
import { layoutRobot, robotBounds } from '../robotview.js';

const by = (ps, slot) => ps.find(p => p.slot === slot);

test('이음새 맞춤', () => {
  const body = PARTS.core;
  for (const m of ['wheel', 'screw', 'tread', 'propeller']) {
    const ps = layoutRobot({ ...emptyRobot(), move: m });
    const p = by(ps, 'move');
    near(p.x + PARTS[m].plug[0] * p.w, body.sockets.move[0], 0.001, m);
    near(p.y + PARTS[m].plug[1] * p.h, body.sockets.move[1] * body.aspect, 0.001, m);
  }
});

test('왼팔은 뒤집힘', () => {
  const body = PARTS.core;
  const ps = layoutRobot({ ...emptyRobot(), left: 'claw', right: 'claw' });
  const arms = ps.filter(p => p.slot === 'arm');
  const L = arms.find(p => p.flip), R = arms.find(p => !p.flip);
  ok(L && R);
  near(L.x + (1 - PARTS.claw.plug[0]) * L.w, body.sockets.left[0], 0.001);
  near(L.y + PARTS.claw.plug[1] * L.h, body.sockets.left[1] * body.aspect, 0.001);
  near(R.x + PARTS.claw.plug[0] * R.w, body.sockets.right[0], 0.001);
});

test('z 순서', () => {
  const ps = layoutRobot({ body: 'core', move: 'wheel', left: 'claw', right: 'lamp' });
  const z = s => by(ps, s).z;
  ok(z('arm') < z('move') && z('move') < z('body'));
  const pr = layoutRobot({ ...emptyRobot(), move: 'propeller' });
  ok(by(pr, 'move').z > by(pr, 'body').z);
  eq(pr.map(p => p.z), pr.map(p => p.z).slice().sort((a, b) => a - b));
});

test('빈 자리는 안 그림', () => {
  eq(layoutRobot(emptyRobot()).length, 1);
});

test('bounds가 모든 조각을 감쌈', () => {
  const ps = layoutRobot({ body: 'core', move: 'tread', left: 'lamp', right: 'claw' });
  const b = robotBounds(ps);
  for (const p of ps) {
    ok(p.x >= b.x - 1e-9 && p.y >= b.y - 1e-9 && p.x + p.w <= b.x + b.w + 1e-9 && p.y + p.h <= b.y + b.h + 1e-9);
  }
});

// 진짜 그림 6개는 투명 배경이어야 한다(구석 알파 0, 가운데 어딘가 알파 255)
test('진짜 파츠 그림은 투명 배경', async () => {
  for (const id of ['core', 'tread', 'screw', 'propeller', 'claw', 'lamp']) {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error(id + ' 그림 못 불러옴')); img.src = PARTS[id].img; }); // test.html 기준 상대 경로
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    eq(g.getImageData(0, 0, 1, 1).data[3], 0, id + ' 왼쪽 위 알파');
    let max = 0;
    const d = g.getImageData(c.width >> 2, c.height >> 2, c.width >> 1, c.height >> 1).data;
    for (let i = 3; i < d.length; i += 4) max = Math.max(max, d[i]);
    eq(max, 255, id + ' 가운데 알파');
  }
});

test('partPoint: 파츠 붙는 점은 몸통 자리, pose로 돌려도 붙는 점은 그대로', async () => {
  const { partPoint } = await import('../robotview.js');
  const r = { body: 'core', move: 'wheel', left: 'lamp', right: 'claw' };
  const b = robotBounds(layoutRobot(r)), body = PARTS.core, s = 100;
  // 몸통 오른쪽 자리(sockets.right)가 화면 어디인지: 가운데 cx=500, 맨 아래 footY=400
  const sx = 500 + (body.sockets.right[0] - (b.x + b.w / 2)) * s, sy = 400 + (body.sockets.right[1] * body.aspect - (b.y + b.h)) * s;
  const [px, py] = partPoint(r, 'right', ...PARTS.claw.plug, 500, 400, s);
  near(px, sx, 1e-6); near(py, sy, 1e-6);
  // 왼팔은 뒤집혀서 u가 거꾸로: 붙는 점이 왼쪽 자리
  const lx = 500 + (body.sockets.left[0] - (b.x + b.w / 2)) * s;
  near(partPoint(r, 'left', ...PARTS.lamp.plug, 500, 400, s)[0], lx, 1e-6);
  // 붙는 점 기준으로 90도 돌리면, 붙는 점에서 오른쪽에 있던 점이 아래로 간다
  const pose = k => (k === 'right' ? { rot: Math.PI / 2 } : null);
  const [qx, qy] = partPoint(r, 'right', ...PARTS.claw.plug, 500, 400, s, { pose });
  near(qx, sx, 1e-6); near(qy, sy, 1e-6);
  const u = PARTS.claw.plug[0] + 0.5, [ax, ay] = partPoint(r, 'right', u, PARTS.claw.plug[1], 500, 400, s, { pose });
  near(ax, sx, 1e-6); near(ay, sy + 0.5 * PARTS.claw.w * s, 1e-6);
  eq(partPoint({ body: 'core', move: null, left: null, right: null }, 'right', 0.5, 0.5, 0, 0, s), null);
});
