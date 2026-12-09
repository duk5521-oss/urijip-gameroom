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

// ── 움직이는 조각(바퀴·프로펠러·무한궤도·조명·집게) ──
const mv = async () => import('../robotview.js');
const frames = (fn, n) => { for (let i = 0; i < n; i++) fn(); };

test('조각: 바퀴는 간 거리만큼 돌고, 왼쪽으로 가면 거꾸로 돈다', async () => {
  const { newMotion, stepMotion, rollAngle, ROLL_K } = await mv();
  const m = newMotion();
  frames(() => stepMotion(m, { dx: 0.04, dy: 0 }, 1 / 60), 25);   // 1칸(2.4칸/초)
  near(m.roll, 1, 1e-9, '오른쪽 1칸');
  near(rollAngle(m), ROLL_K, 1e-9, '돈 각도 = 거리 × ROLL_K');
  frames(() => stepMotion(m, { dx: 0, dy: 0.04 }, 1 / 60), 25);   // 세로로만: 마지막 방향(오른쪽) 그대로
  near(m.roll, 2, 1e-9, '세로로 1칸');
  frames(() => stepMotion(m, { dx: -0.04, dy: 0 }, 1 / 60), 50);
  near(m.roll, 0, 1e-9, '왼쪽 2칸이면 되돌아감');
  const before = m.roll;
  frames(() => stepMotion(m, { dx: 0, dy: 0 }, 1 / 60), 30);
  eq(m.roll, before, '서 있으면 안 돎');
});

test('조각: 아주 빨라도 한 프레임에 MAX_V까지만 돈다(바퀴가 거꾸로 도는 것처럼 보이지 않게)', async () => {
  const { newMotion, stepMotion, MAX_V } = await mv();
  const m = newMotion();
  stepMotion(m, { dx: 1, dy: 0 }, 1 / 60);   // 순간이동(링크·튕김)
  near(m.roll, MAX_V / 60, 1e-9);
});

test('조각: 프로펠러는 날 때 빨라지고 멈추면 천천히 선다', async () => {
  const { newMotion, stepMotion, SPIN_V } = await mv();
  const m = newMotion();
  frames(() => stepMotion(m, { spin: 1 }, 1 / 60), 120);
  near(m.spinV, SPIN_V, SPIN_V * 0.05, '최고 속도');
  ok(m.spin > 10, '날개 각도가 늘지 않음');
  frames(() => stepMotion(m, { spin: 0 }, 1 / 60), 180);
  ok(m.spinV < 0.5, '안 멈춤 ' + m.spinV);
});

test('조각: 조명은 켜면 밝아지고 끄면 꺼진다', async () => {
  const { newMotion, stepMotion, glowAlpha } = await mv();
  const m = newMotion();
  eq(glowAlpha(m), 0);
  frames(() => stepMotion(m, { light: 1 }, 1 / 60), 60);
  ok(glowAlpha(m) > 0.4, '켜도 안 밝음');
  frames(() => stepMotion(m, { light: 0 }, 1 / 60), 90);
  ok(glowAlpha(m) < 0.02, '꺼도 밝음');
});

test('조각: 집게는 도구를 쓸 때 잠깐 꽉 쥐었다(붙는 점 기준으로 돌았다) 돌아온다', async () => {
  const { newMotion, stepMotion, startGrab, armPose, GRAB_DUR } = await mv();
  const m = newMotion();
  eq(armPose(m), null, '쓰기 전에는 몸짓 없음');
  startGrab(m, 'right');
  frames(() => stepMotion(m, {}, 1 / 60), Math.round(GRAB_DUR * 30));   // 절반
  const pose = armPose(m);
  ok(pose('right').rot > 0.1, '오른팔: 시계 방향(끝이 아래로) ' + pose('right').rot);
  eq(pose('left'), null);
  eq(pose('move'), null);
  startGrab(m, 'left');
  frames(() => stepMotion(m, {}, 1 / 60), Math.round(GRAB_DUR * 30));
  ok(armPose(m)('left').rot < -0.1, '왼팔은 거울처럼 반대로');
  frames(() => stepMotion(m, {}, 1 / 60), Math.round(GRAB_DUR * 60));
  eq(armPose(m), null, '끝나면 제자리');
});

test('조각: 동작 줄이기면 돌지 않고 집게도 가만히, 조명은 깜빡이지 않고 켜진다', async () => {
  const { newMotion, stepMotion, startGrab, armPose, glowAlpha } = await mv();
  const m = newMotion(true);
  frames(() => stepMotion(m, { dx: 0.05, dy: 0, spin: 1, light: 1 }, 1 / 60), 60);
  eq(m.roll, 0); eq(m.spin, 0);
  startGrab(m, 'right');
  eq(armPose(m), null);
  const a = glowAlpha(m);
  ok(a > 0.4, '조명이 안 켜짐');
  frames(() => stepMotion(m, { light: 1 }, 1 / 60), 7);
  near(glowAlpha(m), a, 0.02, '깜빡임');
});

test('조각: 무한궤도 띠는 마디 사이를 이어서 흘러간다(빈틈·겹침 없음)', async () => {
  const { beltBands } = await mv();
  const knots = [0.3, 0.4, 0.55, 0.75, 1];
  for (const p of [0, 0.25, 0.5, 0.99]) {
    const bands = beltBands(knots, p);
    near(bands[0].dy0, knots[0], 1e-9, '맨 위');
    near(bands[bands.length - 1].dy1, knots[knots.length - 1], 1e-9, '맨 아래');
    for (let i = 1; i < bands.length; i++) near(bands[i].dy0, bands[i - 1].dy1, 1e-9, `이음 ${p}`);
    for (const b of bands) ok(b.sy0 >= knots[0] - 1e-9 && b.sy1 <= 1 + 1e-9 && b.sy1 >= b.sy0 && b.dy1 >= b.dy0, `범위 ${p}`);
  }
  // 0이면 제자리 그대로, 거의 1이면 한 마디 아래로 내려간 모양
  for (const b of beltBands(knots, 0)) { near(b.sy0, b.dy0, 1e-9); near(b.sy1, b.dy1, 1e-9); }
  const end = beltBands(knots, 0.999).filter(b => b.dy1 - b.dy0 > 0.05);
  near(end[1].sy0, knots[0], 0.01, '둘째 마디 자리에 첫 마디 무늬');
  // 음수 위상도 0~1로 접는다
  eq(beltBands(knots, -0.25), beltBands(knots, 0.75));
});

// 진짜 그림으로 그려 본다: 바퀴를 굴리면 바퀴 자리 픽셀만 바뀌고 몸통은 그대로
test('조각: drawRobot에 motion을 주면 바퀴 자리만 바뀐다', async () => {
  const { drawRobot, partPoint, newMotion, loadPartImages } = await mv();
  const images = await loadPartImages();
  for (const id of ['wheel_spin', 'propeller_blade', 'lamp_on']) ok(images.get(id), id + ' 조각 그림이 Map에 없음');
  const r = { body: 'core', move: 'wheel', left: 'lamp', right: 'claw' };
  const shot = motion => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 400;
    const g = c.getContext('2d', { willReadFrequently: true });
    drawRobot(g, r, 200, 390, 150, images, { motion });
    return g;
  };
  const m = newMotion(); m.roll = 0.3;
  const a = shot(null), b = shot(newMotion()), c = shot(m);
  const px = (g, [x, y]) => Array.from(g.getImageData(Math.round(x), Math.round(y), 1, 1).data);
  const P = PARTS.wheel.pieces[0];
  // 바퀴 가운데에서 반지름 절반쯤(바퀴 무늬 자리)
  const wheelAt = partPoint(r, 'move', P.at[0] - P.r * 0.5, P.at[1], 200, 390, 150);
  const bodyAt = partPoint(r, 'body', 0.5, 0.4, 200, 390, 150);
  eq(px(b, bodyAt), px(a, bodyAt), '서 있을 때 몸통');
  eq(px(c, bodyAt), px(a, bodyAt), '굴러도 몸통 그대로');
  const diff = (g1, g2, [x, y]) => {
    const d1 = g1.getImageData(x - 6, y - 6, 12, 12).data, d2 = g2.getImageData(x - 6, y - 6, 12, 12).data;
    let s = 0; for (let i = 0; i < d1.length; i++) s += Math.abs(d1[i] - d2[i]);
    return s / d1.length;
  };
  ok(diff(b, c, wheelAt.map(Math.round)) > 3, '굴렸는데 바퀴가 그대로');
});
