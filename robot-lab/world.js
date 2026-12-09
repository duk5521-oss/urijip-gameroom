// 탐험 화면: 그리기 고리(requestAnimationFrame), 카메라, 조종, 큰 움직임 연출.
// 움직임 규칙은 play.js(순수), 그림은 worlddraw.js에 있다.
import { step } from './play.js';
import { initInput } from './input.js';
import { drawWorld } from './worlddraw.js';
import { PARTS } from './parts.js';
import { sfx } from './sound.js';

const TILT = 8 * Math.PI / 180;   // 가는 쪽으로 최대 8°
const SOUND = { takeoff: 'whoosh', jump: 'whoosh', rocket: 'whoosh', dash: 'whoosh', dive: 'splash', land: 'land', bounceBack: 'bump', blocked: 'bump', link: 'pop' };

// hooks: onEvent(e), onExit(), onTool(side), nextFrame(cb)(없으면 requestAnimationFrame. 테스트는 setTimeout)
export function startWorld(canvas, state, images, hooks = {}) {
  const root = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const input = initInput(root);
  const mv = state.ab.move && PARTS[state.ab.move];
  input.setButtons({ left: state.robot.left, right: state.robot.right, special: mv && mv.special });
  input.onTool(side => { if (hooks.onTool) hooks.onTool(side); });

  const back = document.createElement('button');
  back.className = 'btn back';
  back.innerHTML = '<span class="ic">🔧</span><span class="t">랩으로</span>';
  back.addEventListener('click', () => { if (hooks.onExit) hooks.onExit(); });
  root.append(back);

  const H = state.tiles.length, W = state.tiles[0].length;
  // 화면 상태: 크기, 칸 크기 T, 카메라(왼쪽 위 칸 좌표), 흔들림, 효과
  const v = { w: 1, h: 1, T: 1, port: false, pad: 0, zoom: 1, camX: 0, camY: 0, shake: 0, shakeX: 0, shakeY: 0, tilt: 0, fx: [], nudge: null, botX: 0, botY: 0 };
  let snap = true, alive = true, last = 0, now = 0;
  const nextFrame = hooks.nextFrame || (cb => requestAnimationFrame(cb));
  let px = state.x, py = state.y;   // 지난 프레임 위치(기울기용)

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    v.w = w; v.h = h;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(v.w * dpr); canvas.height = Math.round(v.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    v.T = Math.min(v.w, v.h) / 7;   // 칸 크기 = 화면 짧은 변의 1/7
    v.port = v.w / v.h <= 1.1;      // 랩 화면과 같은 기준(세로·정사각에 가까우면 아래 띠)
    root.classList.toggle('port', v.port);
    // 아래쪽에서 조종 버튼이 덮는 높이: 세로는 띠 전체, 가로는 조이스틱·버튼 중 높은 쪽
    const tops = v.port ? [input.el] : [...input.el.querySelectorAll('.stick, .btns')];
    v.pad = Math.max(0, v.h - Math.min(...tops.map(e => e.getBoundingClientRect().top)));
    snap = true;
    aimCamera(0);
    draw();
  }

  // 카메라: 로봇을 따라가고(세로 화면이면 아래 띠 위 가운데), 지도 밖은 안 보이게 막는다.
  // 지도 아래 끝에서는 지도 끝이 조종 버튼 바로 위에 오게 해서 로봇이 버튼 밑에 숨지 않는다.
  function aimCamera(dt) {
    const zt = 1 - 0.12 * Math.min(1, state.alt);   // 날아오르면 살짝 멀어진다
    v.zoom = snap ? zt : v.zoom + (zt - v.zoom) * Math.min(1, dt * 4);
    const Z = v.T * v.zoom, vw = v.w / Z, vh = v.h / Z;
    const clampTo = (c, size, view) => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, c)));
    const tx = clampTo(state.x - vw / 2, W, vw);
    const areaH = (v.h - v.pad) / Z;   // 조종 버튼에 안 가리는 높이(칸)
    const ty = clampTo(state.y - (v.port ? areaH : vh) / 2, H, areaH);
    const k = snap ? 1 : Math.min(1, dt * 7);
    v.camX = clampTo(v.camX + (tx - v.camX) * k, W, vw);
    v.camY = clampTo(v.camY + (ty - v.camY) * k, H, areaH);
    snap = false;
  }

  const puff = (x, y, color, n, spread, life, r = 0.12, z = 0) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = spread * (0.4 + Math.random() * 0.6);
      v.fx.push({ kind: 'puff', x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5, t: 0, dur: life, r, color, grow: true, a: 0.7 });
    }
  };
  // 큰 움직임 연출
  function effect(e) {
    const { x, y } = state;
    if (SOUND[e.type]) sfx(SOUND[e.type]);
    if (e.type === 'takeoff' || e.type === 'jump' || e.type === 'rocket') {
      v.fx.push({ kind: 'ring', x, y: y + 0.25, t: 0, dur: 0.55 });
      puff(x, y + 0.25, '230,210,170', 8, 1.6, 0.5);
    } else if (e.type === 'land') {
      v.fx.push({ kind: 'ring', x, y: y + 0.25, t: 0, dur: 0.5 });
      puff(x, y + 0.25, '220,190,150', 12, 2.2, 0.55, 0.14);
      v.shake = 0.25;
    } else if (e.type === 'bounceBack' || e.type === 'blocked') {
      v.shake = Math.max(v.shake, 0.12);
      // 막히면 로봇이 가던 반대쪽으로 살짝 튕긴다(그림만, 0.15초)
      if (e.type === 'blocked') v.nudge = { t: 0, dx: -state.facing[0], dy: -state.facing[1] };
    } else if (e.type === 'link') {
      v.fx.push({ kind: 'ring', x, y: y + 0.25, t: 0, dur: 0.5, color: '120,230,255' });
      snap = true;
    } else if (e.type === 'dive') {
      puff(x, y, '200,240,255', 10, 1.4, 0.6, 0.1);
    } else if (e.type === 'dash') {
      puff(x, y + 0.25, '230,210,170', 6, 1.2, 0.4);
    }
  }
  // 이어지는 꼬리: 로켓 불꽃, 잠수 거품, 대시 흙먼지
  function trail() {
    const { x, y } = state;
    if (state.air && state.air.kind === 'rocket') {
      v.fx.push({ kind: 'puff', x: x + (Math.random() - 0.5) * 0.2, y: y + 0.25, z: state.alt * 0.8, vx: 0, vy: 0, t: 0, dur: 0.45, r: 0.16, color: Math.random() < 0.5 ? '255,170,40' : '255,90,30', a: 0.9 });
    } else if (state.boost > 0 && (x !== px || y !== py)) {
      const c = state.ab.move === 'screw' ? '210,245,255' : '225,205,165';
      v.fx.push({ kind: 'puff', x: x - (x - px) * 2, y: y + 0.2, z: 0, vx: 0, vy: 0, t: 0, dur: 0.5, r: 0.1, color: c, grow: true, a: 0.7 });
    }
  }

  function draw() { drawWorld(ctx, state, v, images, now); }

  function frame(ts) {
    if (!alive) return;
    // 회전·창 크기 바뀜: resize 이벤트가 늦거나 안 와도 맞춘다
    if (root.clientWidth !== v.w || root.clientHeight !== v.h) resize();
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; now += dt;
    const evs = step(state, input.read(), dt);
    for (const e of evs) {
      effect(e);
      if (hooks.onEvent) { try { hooks.onEvent(e); } catch (err) { console.error(err); } }   // 연출 실패로 멈추지 않게
    }
    trail();
    // 기울기: 가로로 움직이는 쪽으로
    const mx = dt ? (state.x - px) / dt : 0;
    const tt = Math.max(-1, Math.min(1, mx / 3)) * TILT;
    v.tilt += (tt - v.tilt) * Math.min(1, dt * 10);
    px = state.x; py = state.y;
    for (const f of v.fx) { f.t += dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; }
    v.fx = v.fx.filter(f => f.t < f.dur);
    v.shake = Math.max(0, v.shake - dt);
    v.botX = v.botY = 0;
    if (v.nudge) {
      const p = (v.nudge.t += dt) / 0.15;
      if (p >= 1) v.nudge = null;
      else { const a = Math.sin(p * Math.PI * 2) * (1 - p) * v.T * 0.06; v.botX = v.nudge.dx * a; v.botY = v.nudge.dy * a; }
    }
    const sh = v.shake * v.T * 0.25;
    v.shakeX = (Math.random() - 0.5) * sh; v.shakeY = (Math.random() - 0.5) * sh;
    aimCamera(dt);
    draw();
    nextFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  nextFrame(frame);

  return {
    resize,
    stop() {
      alive = false;
      window.removeEventListener('resize', resize);
      input.destroy();
      back.remove();
      root.classList.remove('port');
    },
    // 로봇 발밑의 화면 좌표(CSS px): 테스트·연출용
    robotScreen() {
      const Z = v.T * v.zoom;
      return { x: (state.x - v.camX) * Z, y: (state.y - v.camY) * Z };
    },
  };
}
