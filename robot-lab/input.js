// 탐험 조종: 왼쪽 아래 8방향 조이스틱, 오른쪽 아래 팔 도구 두 개와 이동 특수 버튼.
// 손가락마다 pointerId로 따로 쫓아서, 조이스틱을 끌면서 버튼을 눌러도 둘 다 된다.
// 컴퓨터에서는 화살표 키(움직이기)와 스페이스(특수)도 된다.
import { PARTS } from './parts.js';

const SPECIAL = {
  dash: ['💨', '부릉'], dive: ['🫧', '슝'], fly: ['🌀', '날기'], jump: ['⬆️', '점프'], rocket: ['🚀', '로켓'],
};
const DEAD = 0.22;   // 조이스틱 가운데 쉬는 범위(반지름 대비)
const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

// 벡터를 8방향으로 맞춘다. 대각선은 길이 1.
function snap8(vx, vy) {
  if (!vx && !vy) return [0, 0];
  const k = Math.round(Math.atan2(vy, vx) / (Math.PI / 4));
  const a = k * Math.PI / 4;
  const dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
  const n = Math.hypot(dx, dy);
  return [dx / n, dy / n];
}

export function initInput(root) {
  const ctl = document.createElement('div');
  ctl.className = 'ctl';
  ctl.innerHTML = `
<div class="stick" aria-label="움직이기"><i class="knob"></i></div>
<div class="btns">
  <button class="tool" data-side="left" hidden><img alt="" draggable="false"></button>
  <button class="tool" data-side="right" hidden><img alt="" draggable="false"></button>
  <button class="sp" hidden><span class="ic"></span><span class="t"></span></button>
</div>`;
  root.append(ctl);
  const stick = ctl.querySelector('.stick'), knob = ctl.querySelector('.knob'), sp = ctl.querySelector('.sp');
  const tools = [...ctl.querySelectorAll('.tool')];

  let held = false;   // 멈춤(도감을 연 동안): 새로 눌러도 받지 않는다
  let stickId = null, center = null, vec = [0, 0], raw = [0, 0];   // vec: 8방향, raw: 자르지 않은 벡터(길이 1까지)
  let spId = null;
  let toolCb = () => {};
  const keys = new Set();

  function aim(e) {
    const vx = e.clientX - center.x, vy = e.clientY - center.y;
    const m = Math.hypot(vx, vy), r = center.r;
    vec = m < r * DEAD ? [0, 0] : snap8(vx, vy);
    raw = m < r * DEAD ? [0, 0] : [vx / Math.max(m, r), vy / Math.max(m, r)];
    const k = Math.min(m, r * 0.62) / (m || 1);
    knob.style.transform = `translate(${vx * k}px, ${vy * k}px)`;
  }
  const down = e => {
    if (held || stickId !== null) return;
    e.preventDefault();
    stickId = e.pointerId;
    const b = stick.getBoundingClientRect();
    center = { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2 };
    stick.classList.add('on');
    aim(e);
  };
  const moveP = e => { if (e.pointerId === stickId) aim(e); };
  const up = e => {
    if (e.pointerId === stickId) {
      stickId = null; vec = [0, 0]; raw = [0, 0];
      knob.style.transform = '';
      stick.classList.remove('on');
    }
    if (e.pointerId === spId) { spId = null; sp.classList.remove('on'); }
  };
  stick.addEventListener('pointerdown', down);
  sp.addEventListener('pointerdown', e => { e.preventDefault(); if (held) return; spId = e.pointerId; sp.classList.add('on'); });
  for (const b of tools) {
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
      toolCb(b.dataset.side);
    });
  }
  const kd = e => {
    if (held) return;
    if (KEYS[e.key] || e.key === ' ') { keys.add(e.key); e.preventDefault(); }
  };
  const ku = e => keys.delete(e.key);
  const blur = () => keys.clear();
  window.addEventListener('pointermove', moveP);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  window.addEventListener('blur', blur);
  // 길게 눌러 메뉴, 핀치 확대 막기
  ctl.addEventListener('contextmenu', e => e.preventDefault());

  function read() {
    let [dx, dy] = vec, [rx, ry] = raw;
    if (!dx && !dy && keys.size) {
      let kx = 0, ky = 0;
      for (const k of keys) if (KEYS[k]) { kx += KEYS[k][0]; ky += KEYS[k][1]; }
      [dx, dy] = [rx, ry] = snap8(kx, ky);
    }
    return { dx, dy, rx, ry, special: spId !== null || keys.has(' ') };
  }

  // 멈추거나 다시 받는다. 누르고 있던 것은 모두 놓은 것으로 친다(다시 받을 때 혼자 걸어가지 않게)
  function pause(on) {
    held = !!on;
    stickId = spId = null; vec = [0, 0]; raw = [0, 0];
    keys.clear();
    knob.style.transform = '';
    stick.classList.remove('on'); sp.classList.remove('on');
  }

  function setButtons({ left, right, special } = {}) {
    for (const b of tools) {
      const id = b.dataset.side === 'left' ? left : right;
      b.hidden = !id || !PARTS[id];
      if (b.hidden) continue;
      b.querySelector('img').src = PARTS[id].img;
      b.setAttribute('aria-label', PARTS[id].name);
    }
    const s = special && SPECIAL[special];
    sp.hidden = !s;
    if (s) {
      sp.dataset.kind = special;
      sp.querySelector('.ic').textContent = s[0];
      sp.querySelector('.t').textContent = s[1];
    }
  }

  function destroy() {
    window.removeEventListener('pointermove', moveP);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
    window.removeEventListener('blur', blur);
    ctl.remove();
  }

  return { read, onTool(cb) { toolCb = cb || (() => {}); }, setButtons, pause, destroy, el: ctl };
}
