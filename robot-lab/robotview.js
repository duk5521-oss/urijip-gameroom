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

// canvas에 그린다. scale = 몸통 폭 1이 차지하는 px. 로봇 맨 아래가 footY, 가로 가운데가 cx.
// opts.tilt: 발 점 기준 회전(라디안). opts.alt는 월드가 처리하므로 여기선 무시.
export function drawRobot(ctx, robot, cx, footY, scale, images, opts = {}) {
  const pieces = layoutRobot(robot);
  const b = robotBounds(pieces);
  ctx.save();
  ctx.translate(cx, footY);
  if (opts.tilt) ctx.rotate(opts.tilt);
  for (const p of pieces) {
    const img = images.get(p.part);
    if (!img || !img.complete || !img.naturalWidth) continue;
    const x = (p.x - (b.x + b.w / 2)) * scale, y = (p.y - (b.y + b.h)) * scale;
    const w = p.w * scale, h = p.h * scale;
    if (p.flip) {
      ctx.save();
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
      ctx.restore();
    } else ctx.drawImage(img, x, y, w, h);
  }
  ctx.restore();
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
