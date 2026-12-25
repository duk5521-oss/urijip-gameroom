// 로봇 그리기 배치. 단위는 몸통 폭 = 1, 원점은 몸통 왼쪽 위.
// 랩 화면(DOM)과 탐험(canvas)이 같은 배치를 쓴다.
import { PARTS, PIECES } from './parts.js';
import { loadImages } from './loadimg.js';

const TAU = Math.PI * 2;

// 조각 목록(z 오름차순). 파츠의 plug 점이 몸통 sockets 점에 오도록 놓는다.
export function layoutRobot(robot) {
  const body = PARTS[robot.body];
  const pieces = [{ part: body.id, slot: 'body', x: 0, y: 0, w: body.w, h: body.w * body.aspect, flip: false, z: body.z }];
  for (const key of ['move', 'left', 'right']) {
    const id = robot[key];
    const part = id && PARTS[id];
    if (!part) continue;
    const flip = key === 'left';
    const w = part.w, h = part.w * part.aspect;
    const sx = body.sockets[key][0] * body.w, sy = body.sockets[key][1] * body.w * body.aspect;
    const px = flip ? 1 - part.plug[0] : part.plug[0];
    pieces.push({ part: id, slot: part.slot, x: sx - px * w, y: sy - part.plug[1] * h, w, h, flip, z: part.z });
  }
  return pieces.sort((a, b) => a.z - b.z);
}

export function robotBounds(pieces) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pieces) {
    x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x + p.w); y1 = Math.max(y1, p.y + p.h);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// el 안에 <img>를 로봇 범위 기준 %로 놓는다. opts.imgBase: 이미지 경로 앞부분
export function renderRobotDOM(el, robot, opts = {}) {
  const base = opts.imgBase || '';
  const pieces = layoutRobot(robot);
  const b = robotBounds(pieces);
  el.replaceChildren();
  el.style.position = 'relative';
  el.style.aspectRatio = `${b.w} / ${b.h}`;
  for (const p of pieces) {
    const img = document.createElement('img');
    img.src = base + PARTS[p.part].img;
    img.alt = '';
    img.draggable = false;
    const s = img.style;
    s.position = 'absolute';
    s.left = `${(p.x - b.x) / b.w * 100}%`;
    s.top = `${(p.y - b.y) / b.h * 100}%`;
    s.width = `${p.w / b.w * 100}%`;
    s.height = `${p.h / b.h * 100}%`;
    s.zIndex = p.z;
    s.pointerEvents = 'none';
    if (p.flip) s.transform = 'scaleX(-1)';
    el.appendChild(img);
  }
}

// 조각 → 자리 이름(body·move·left·right). 팔은 뒤집혔으면 왼팔
const pieceKey = p => (p.slot === 'arm' ? (p.flip ? 'left' : 'right') : p.slot);
// 조각 하나의 화면 자리(발 점 기준 px)와 붙는 점(plug)
function pieceBox(p, b, scale) {
  const x = (p.x - (b.x + b.w / 2)) * scale, y = (p.y - (b.y + b.h)) * scale;
  const w = p.w * scale, h = p.h * scale, pl = PARTS[p.part].plug;
  return { x, y, w, h, ax: x + (p.flip ? 1 - pl[0] : pl[0]) * w, ay: y + pl[1] * h };
}

// canvas에 그린다. scale = 몸통 폭 1이 차지하는 px. 로봇 맨 아래가 footY, 가로 가운데가 cx.
// opts.tilt: 발 점 기준 회전(라디안). opts.alt는 월드가 처리하므로 여기선 무시.
// opts.pose(key, piece): 파츠 하나만 움직일 때 { rot(라디안, 붙는 점 기준), dx, dy(몸통 폭 단위) } 또는 null
// opts.motion: 움직이는 조각 상태(newMotion). 없으면 파츠 그림만 그린다
export function drawRobot(ctx, robot, cx, footY, scale, images, opts = {}) {
  const pieces = layoutRobot(robot);
  const b = robotBounds(pieces);
  // 그리다 멈춰도(예외) save·restore 짝이 맞게: 바깥과 파츠마다 try/finally
  ctx.save();
  try {
    ctx.translate(cx, footY);
    if (opts.tilt) ctx.rotate(opts.tilt);
    for (const p of pieces) {
      const img = images.get(p.part);
      if (!img || !img.complete || !img.naturalWidth) continue;
      const { x, y, w, h, ax, ay } = pieceBox(p, b, scale);
      const pose = opts.pose && opts.pose(pieceKey(p), p);
      ctx.save();
      try {
        if (pose) {
          ctx.translate(ax + (pose.dx || 0) * scale, ay + (pose.dy || 0) * scale);
          if (pose.rot) ctx.rotate(pose.rot);
          ctx.translate(-ax, -ay);
        }
        // 여기부터 파츠 그림 안 좌표(0~w, 0~h). 왼팔은 좌우를 뒤집는다
        ctx.translate(x, y);
        if (p.flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
        ctx.drawImage(img, 0, 0, w, h);
        const extra = opts.motion && PARTS[p.part].pieces;
        if (extra) drawPieces(ctx, extra, img, w, h, images, opts.motion);
      } finally { ctx.restore(); }
    }
  } finally { ctx.restore(); }
}

// ── 움직이는 조각 ──
// opts.motion(newMotion·stepMotion)을 drawRobot에 주면 바퀴가 구르고, 프로펠러가 돌고, 무한궤도가 흐르고, 조명이 빛난다.
// 조각 자리는 parts.js의 pieces. 조각 그림이 없으면(못 불러옴) 그 조각만 건너뛰고 파츠 그림은 그대로 둔다.
export const ROLL_K = 2.5;     // 바퀴: 1칸 갈 때 도는 각도(라디안)
export const MAX_V = 4;        // 이보다 빨라도 이 속도(칸/초)로 돈다. 더 빠르면 60fps에서 바퀴가 거꾸로 도는 것처럼 보인다
export const BELT_K = 3;       // 무한궤도: 1칸 갈 때 흘러가는 마디 수
export const SPIN_V = 28;      // 프로펠러 최고 속도(라디안/초)
export const GRAB_DUR = 0.4;   // 집게 꽉 쥐기(초)
const GRAB_ROT = 0.22;         // 집게가 붙는 점을 축으로 도는 최대 각도(라디안, 약 13°)

// reduced: 기기 설정 "동작 줄이기"면 돌거나 흔들지 않는다(조명은 깜빡이지 않고 켜기만)
export function newMotion(reduced = false) {
  return { roll: 0, dir: 1, spin: 0, spinV: 0, glow: 0, t: 0, grab: null, reduced };
}

// 한 프레임. dx, dy: 이번 프레임에 땅에서 간 거리(칸). spin: 프로펠러 목표(0 멈춤 ~ 1 날기). light: 조명 목표 밝기(0~1)
export function stepMotion(m, { dx = 0, dy = 0, spin = 0, light = 0 } = {}, dt) {
  m.t += dt;
  if (!m.reduced) {
    if (dx) m.dir = dx < 0 ? -1 : 1;   // 세로로만 가면 마지막 가로 방향으로 돈다
    m.roll += m.dir * Math.min(Math.hypot(dx, dy), MAX_V * dt);
    const target = spin * SPIN_V;
    m.spinV += (target - m.spinV) * Math.min(1, dt * (target > m.spinV ? 3 : 1.5));   // 빨리 돌기 시작하고 천천히 선다
    m.spin = (m.spin + m.spinV * dt) % (TAU * 1000);
  }
  m.glow += (light - m.glow) * Math.min(1, dt * 6);
  if (m.grab && (m.grab.t += dt) >= GRAB_DUR) m.grab = null;
  return m;
}

export const rollAngle = m => m.roll * ROLL_K;
// 조명 렌즈의 밝기(0~1): 켜져 있으면 천천히 숨 쉬듯 밝아졌다 어두워진다
export const glowAlpha = m => (m.glow < 0.005 ? 0 : m.glow * (m.reduced ? 0.85 : 0.75 + 0.25 * Math.sin(m.t * 5)));

// 집게·걸이를 쓸 때: side('left'|'right') 팔이 꽉 쥐었다 돌아온다
export function startGrab(m, side) { if (!m.reduced) m.grab = { side, t: 0 }; }

// drawRobot의 opts.pose로 넘길 함수. 쥐는 중이 아니면 null. 오른팔은 시계 방향(끝이 아래로), 왼팔은 거울처럼 반대
export function armPose(m) {
  if (!m || !m.grab) return null;
  const { side, t } = m.grab, rot = (side === 'left' ? -1 : 1) * GRAB_ROT * Math.sin(Math.PI * Math.min(1, t / GRAB_DUR));
  return key => (key === side ? { rot } : null);
}

// 무한궤도 띠: 마디(knots) 사이 칸마다, 위 칸의 무늬가 phase(0~1)만큼 내려와 있다.
// 칸 하나를 두 토막(위 칸 아래쪽 무늬 → 이 칸 위쪽, 이 칸 위쪽 무늬 → 이 칸 아래쪽)으로 늘려 그린다. 맨 위 칸은 자기 무늬를 돌려 쓴다.
// 돌려주는 값: [{sy0, sy1, dy0, dy1}] 그림 높이 기준(0~1) 원본 → 그릴 자리
export function beltBands(knots, phase) {
  const p = ((phase % 1) + 1) % 1, out = [];
  for (let k = 0; k + 1 < knots.length; k++) {
    const top = knots[k], bot = knots[k + 1], h = bot - top;
    const [pt, pb] = k ? [knots[k - 1], top] : [top, bot];   // 위 칸(맨 위는 자기 자신)
    if (p > 0) out.push({ sy0: pt + (1 - p) * (pb - pt), sy1: pb, dy0: top, dy1: top + p * h });
    out.push({ sy0: top, sy1: top + (1 - p) * h, dy0: top + p * h, dy1: bot });
  }
  return out;
}

// 파츠 그림 안 좌표(0~w, 0~h)에서 조각을 그린다. img: 파츠 그림
function drawPieces(ctx, list, img, w, h, images, m) {
  for (const pc of list) {
    const pi = pc.img && images.get(pc.img);
    if (pc.img && !(pi && pi.complete && pi.naturalWidth)) continue;
    ctx.save();
    try { DRAW_PIECE[pc.kind](ctx, pc, pi, img, w, h, m); } finally { ctx.restore(); }
  }
}

const DRAW_PIECE = {
  // 바퀴: 돌린 바퀴 그림을 덮고, 바퀴 위를 지나는 몸체(cover)는 파츠 그림을 다시 그려 앞에 둔다
  roll(ctx, pc, pi, img, w, h, m) {
    const cx = pc.at[0] * w, cy = pc.at[1] * h, R = pc.r * w;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rollAngle(m));
    ctx.drawImage(pi, -R, -R, R * 2, R * 2);
    ctx.restore();
    if (!pc.cover) return;
    ctx.beginPath();
    pc.cover.forEach(([u, v], i) => (i ? ctx.lineTo(u * w, v * h) : ctx.moveTo(u * w, v * h)));
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, 0, 0, w, h);
  },
  // 프로펠러: 원판 안에서 멈춘 날개를 어둡게 덮고, 납작하게 누른 공간에서 날개를 돌린다(잔상 4장)
  spin(ctx, pc, pi, img, w, h, m) {
    const k = Math.min(1, m.spinV / SPIN_V);
    if (k < 0.02) return;
    const [dx, dy, rx, ry] = pc.disc, ex = dx * w, ey = dy * h, erx = rx * w, ery = ry * h;
    ctx.beginPath();
    ctx.ellipse(ex, ey, erx, ery, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = `rgba(28,36,44,${0.5 * k})`;
    ctx.fill();
    const L = pc.r * w * 2, bw = 1.8 * L * pi.naturalWidth / pi.naturalHeight;   // 작게 그려도 보이게 날개를 조금 두껍게
    ctx.translate(pc.at[0] * w, pc.at[1] * h);
    ctx.scale(1, ery / erx);
    for (const [da, a] of [[0, 0.95], [-0.3, 0.55], [-0.6, 0.3], [-0.9, 0.15]]) {
      ctx.save();
      ctx.globalAlpha = a * k;
      ctx.rotate(m.spin + da);
      ctx.drawImage(pi, -bw / 2, -L / 2, bw, L);
      ctx.restore();
    }
    ctx.globalAlpha = 0.14 * k;   // 도는 날개가 만드는 희미한 원판
    ctx.fillStyle = '#e6f8ff';
    ctx.beginPath();
    ctx.arc(0, 0, erx * 0.95, 0, TAU);
    ctx.fill();
  },
  // 무한궤도: 파츠 그림의 벨트 띠를 마디 사이로 흘린다(beltBands)
  belt(ctx, pc, pi, img, w, h, m) {
    const [x0, x1] = pc.x, IW = img.naturalWidth, IH = img.naturalHeight;
    for (const b of beltBands(pc.knots, m.roll * BELT_K)) {
      const sh = (b.sy1 - b.sy0) * IH, dh = (b.dy1 - b.dy0) * h;
      if (sh < 0.5 || dh < 0.05) continue;
      ctx.drawImage(img, x0 * IW, b.sy0 * IH, (x1 - x0) * IW, sh, x0 * w, b.dy0 * h, (x1 - x0) * w, dh);
    }
  },
  // 조명: 렌즈만 오려 겹치고, 둘레에 빛이 번진다
  glow(ctx, pc, pi, img, w, h, m) {
    const a = glowAlpha(m);
    if (a < 0.02) return;
    const cx = pc.at[0] * w, cy = pc.at[1] * h, R = pc.r * w, S = R / pc.lens;
    ctx.globalAlpha = a;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    ctx.drawImage(pi, cx - S / 2, cy - S / 2, S, S);
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 2.6);
    g.addColorStop(0, 'rgba(150,255,250,0.75)');
    g.addColorStop(1, 'rgba(150,255,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 2.6, 0, TAU);
    ctx.fill();
  },
};

// 파츠 하나(key: body·move·left·right) 그림 속 점(u, v: 0~1, 파츠 그림 그대로 = 오른쪽을 향한 그림 기준)이
// drawRobot을 같은 값으로 불렀을 때 화면 어디에 오는지 [x, y]. 그 파츠가 없으면 null. opts는 drawRobot과 같다(tilt, pose)
export function partPoint(robot, key, u, v, cx, footY, scale, opts = {}) {
  const pieces = layoutRobot(robot), b = robotBounds(pieces);
  const p = pieces.find(q => pieceKey(q) === key);
  if (!p) return null;
  const { x, y, w, h, ax, ay } = pieceBox(p, b, scale);
  let px = x + (p.flip ? 1 - u : u) * w, py = y + v * h;
  const pose = opts.pose && opts.pose(key, p);
  if (pose) {
    const r = pose.rot || 0, c = Math.cos(r), s = Math.sin(r), dx = px - ax, dy = py - ay;
    px = ax + (pose.dx || 0) * scale + dx * c - dy * s;
    py = ay + (pose.dy || 0) * scale + dx * s + dy * c;
  }
  if (opts.tilt) {
    const c = Math.cos(opts.tilt), s = Math.sin(opts.tilt);
    [px, py] = [px * c - py * s, px * s + py * c];
  }
  return [cx + px, footY + py];
}

// 파츠 그림과 움직이는 조각 그림 전부 불러오기(파츠 id·조각 이름 → 그림). 못 불러온 그림은 Map에서 빠지고,
// 늦게라도 오면 같은 Map에 들어가 바로 쓰인다. 다시 부르면 빠진 것만 다시 받는다
const partArt = new Map();
export async function loadPartImages(base = '') {
  const ids = new Map([...Object.values(PARTS).map(p => [base + p.img, p.id]), ...Object.entries(PIECES).map(([id, src]) => [base + src, id])]);
  await loadImages([...ids.keys()], (src, img) => partArt.set(ids.get(src), img)).ready;
  return partArt;
}
