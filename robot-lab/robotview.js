// 로봇 그리기 배치. 단위는 몸통 폭 = 1, 원점은 몸통 왼쪽 위.
// 랩 화면(DOM)과 탐험(canvas)이 같은 배치를 쓴다.
import { PARTS } from './parts.js';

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
export function drawRobot(ctx, robot, cx, footY, scale, images, opts = {}) {
  const pieces = layoutRobot(robot);
  const b = robotBounds(pieces);
  ctx.save();
  ctx.translate(cx, footY);
  if (opts.tilt) ctx.rotate(opts.tilt);
  for (const p of pieces) {
    const img = images.get(p.part);
    if (!img || !img.complete || !img.naturalWidth) continue;
    const { x, y, w, h, ax, ay } = pieceBox(p, b, scale);
    const pose = opts.pose && opts.pose(pieceKey(p), p);
    if (pose) {
      ctx.save();
      ctx.translate(ax + (pose.dx || 0) * scale, ay + (pose.dy || 0) * scale);
      if (pose.rot) ctx.rotate(pose.rot);
      ctx.translate(-ax, -ay);
    }
    if (p.flip) {
      ctx.save();
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
      ctx.restore();
    } else ctx.drawImage(img, x, y, w, h);
    if (pose) ctx.restore();
  }
  ctx.restore();
}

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

// 파츠 그림 전부 불러오기. 못 불러온 그림은 Map에서 빠진다.
export function loadPartImages(base = '') {
  return Promise.all(Object.values(PARTS).map(p => new Promise(res => {
    const img = new Image();
    img.onload = () => res([p.id, img]);
    img.onerror = () => res(null);
    img.src = base + p.img;
  }))).then(rows => new Map(rows.filter(Boolean)));
}
