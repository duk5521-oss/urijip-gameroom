// 탐험 화면: 그리기 고리(requestAnimationFrame), 카메라, 조종, 효과음.
// 움직임 규칙은 play.js(순수), 그림은 worlddraw.js, 연출(알갱이·흔들림·배경 생명)은 fx.js에 있다.
import { step, useTool, goalParts, sight } from './play.js';
import { initInput } from './input.js';
import { drawWorld, releaseWorldArt } from './worlddraw.js';
import { PARTS } from './parts.js';
import { sfx } from './sound.js';
import { createFx, fxEvent, reducedMotion } from './fx.js';
import { newMotion, stepMotion, startGrab } from './robotview.js';

const TILT = 8 * Math.PI / 180;   // 가는 쪽으로 최대 8°
const SOUND = {
  takeoff: 'whoosh', jump: 'whoosh', rocket: 'whoosh', dash: 'whoosh', dive: 'splash', land: 'land', bounceBack: 'bump', blocked: 'bump', link: 'pop',
  grab: 'pop', drop: 'clack', deliver: 'chime', found: 'chime', box: 'boxopen', bat: 'pop', push: 'bump', tooHeavy: 'bump',
  funny: 'funny', plated: 'pop', lamp: 'clack', fun: 'whoosh', complete: 'fanfare', noDrop: 'bump',
};
const TOOL_SOUND = { laser: 'laser', drill: 'drill', water: 'splash', rocketgun: 'whoosh' };
const PAN_SOUND = { raw: 'splash', golden: 'chime', flipped: 'whoosh', done: 'chime' };
// 놀거리 효과음(꽃이 피면 chime)
const TOY_SOUND = {
  jelly: 'pop', bubbler: 'splash', crab: 'clack', fishes: 'whoosh', pot: 'splash', tomato: 'bump', toaster: 'pop', dishes: 'clack',
  rollingRock: 'bump', dustDevil: 'whoosh', oldProbe: 'clack', geyser: 'whoosh', fountain: 'splash', flowerbed: 'chime', pigeons: 'whoosh', trampoline: 'pop',
};
// 목표 글자: key → [그림, 이름]
const LABEL = { creature: ['✨', '빛나는 생물'], clam: ['🐚', '조개'], sample: ['🔴', '붉은 돌'], parcel: ['📦', '택배'], pancake: ['🥞', '팬케이크'] };

// hooks: onEvent(e), onExit(), onTool(side), nextFrame(cb)(없으면 requestAnimationFrame. 테스트는 setTimeout)
export function startWorld(canvas, state, images, hooks = {}) {
  const root = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const input = initInput(root);
  const mv = state.ab.move && PARTS[state.ab.move];
  input.setButtons({ left: state.robot.left, right: state.robot.right, special: mv && mv.special });
  // 팔 도구 버튼: 도구를 쓰고(play.js) 연출한다
  input.onTool(side => {
    if (!alive) return;
    pre = new Map(state.items.map(i => [i.id, [i.x + 0.5, i.y + 0.5]]));   // 집기 연출: 물건이 있던 자리
    handle(useTool(state, side));
    if (state.robot[side] === 'claw' || state.robot[side] === 'hook') startGrab(v.motion, side);   // 집게가 꽉 쥔다
    lamps();
    if (hooks.onTool) hooks.onTool(side);
  });
  const lamps = () => {
    for (const b of input.el.querySelectorAll('.tool')) b.classList.toggle('lit', !!state.lampOn && state.robot[b.dataset.side] === 'lamp');
  };

  // 위쪽 가운데 목표 진행
  const goalEl = document.createElement('div');
  goalEl.className = 'goal';
  root.append(goalEl);
  let goalHtml = null;
  function hud() {
    const parts = goalParts(state);
    const html = parts.map(p => {
      const [ic, name] = LABEL[p.key] || ['⭐', p.key], ok = p.done >= p.total;
      return `<span class="${ok ? 'ok' : ''}">${ic} ${name}${p.total > 1 ? ` ${p.done}/${p.total}` : ''}${ok ? ' ✔' : ''}</span>`;
    }).join('<i>·</i>');
    if (html === goalHtml) return;
    goalHtml = html;
    goalEl.innerHTML = html;
    goalEl.hidden = !parts.length;
  }

  const back = document.createElement('button');
  back.className = 'btn back';
  back.innerHTML = '<span class="ic">🔧</span><span class="t">랩으로</span>';
  back.addEventListener('click', () => { if (hooks.onExit) hooks.onExit(); });
  root.append(back);

  const H = state.tiles.length, W = state.tiles[0].length;
  // 연출: 동작 줄이기 설정이면 알갱이를 줄이고 흔들지 않는다
  const reduced = reducedMotion();
  const fx = createFx({ reduced });
  fx.setRegion(state.region);
  // 화면 상태: 크기, 칸 크기 T, 카메라(왼쪽 위 칸 좌표), 흔들림(px), 로봇 몸짓(pose), 연출(fx)
  // toys: 놀거리 id → 건드린 뒤 지난 초(fx가 센다), light: 어둠 속 보이는 반경(부드럽게 바뀜), motion: 움직이는 조각(바퀴·날개·조명·집게)
  const v = { w: 1, h: 1, T: 1, port: false, pad: 0, zoom: 1, camX: 0, camY: 0, shakeX: 0, shakeY: 0, tilt: 0, fx, pose: fx.pose(), toys: fx.toys, light: sight(state), motion: newMotion(reduced) };
  let snap = true, alive = true, last = 0, now = 0, pre = null;
  const nextFrame = hooks.nextFrame || (cb => requestAnimationFrame(cb));
  let px = state.x, py = state.y;   // 지난 프레임 자리(기울기·움직이는 조각용)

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
    const zt = 1 - 0.1 * Math.min(1, state.alt);   // 날아오르면 살짝 멀어진다(0.9배)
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

  // 연출이 실패해도 게임은 멈추지 않고, 이벤트는 꼭 앱(onEvent)에 전한다
  let errs = 0;   // 같은 고장이 매 프레임 나도 기록은 몇 번만
  const safe = (fn, ...a) => { try { return fn(...a); } catch (err) { if (errs++ < 5) console.error(err); return undefined; } };
  function handle(evs) {
    for (const e of evs) {
      safe(effect, e);
      if (hooks.onEvent) { try { hooks.onEvent(e); } catch (err) { console.error(err); } }   // 연출 실패로 멈추지 않게
    }
  }

  // 이벤트마다 효과음 + 연출(fx.js)
  function effect(e) {
    if (SOUND[e.type]) sfx(SOUND[e.type]);
    if (e.type === 'tool' && TOOL_SOUND[e.part]) sfx(TOOL_SOUND[e.part]);
    else if (e.type === 'pan' && PAN_SOUND[e.state]) sfx(PAN_SOUND[e.state]);
    else if (e.type === 'toy') sfx(e.state === 'bloom' ? 'chime' : TOY_SOUND[e.kind] || 'pop');
    else if (e.type === 'firework') setTimeout(() => { if (alive) sfx('firework'); }, 280);   // 작은 로켓이 날아간 뒤 펑
    safe(fxEvent, fx, e, state, pre);
    if (e.type === 'link') snap = true;
    else if (e.type === 'goal') { goalEl.classList.remove('bump'); void goalEl.offsetWidth; goalEl.classList.add('bump'); }
  }

  function draw() { safe(drawWorld, ctx, state, v, images, now); }

  function frame(ts) {
    if (!alive) return;
    // 회전·창 크기 바뀜: resize 이벤트가 늦거나 안 와도 맞춘다
    if (root.clientWidth !== v.w || root.clientHeight !== v.h) resize();
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; now += dt;
    pre = null;
    handle(step(state, input.read(), dt));
    safe(() => fx.update(dt, state));
    hud();
    // 기울기: 가로로 움직이는 쪽으로
    const mx = dt ? (state.x - px) / dt : 0;
    const tt = Math.max(-1, Math.min(1, mx / 3)) * TILT;
    v.tilt += (tt - v.tilt) * Math.min(1, dt * 10);
    // 움직이는 조각: 땅에서 간 만큼 바퀴·무한궤도가 구르고, 프로펠러는 떠 있는 내내 돈다(날거나 움직이면 더 빨리)
    const ground = !state.air && state.alt === 0, dx = state.x - px, dy = state.y - py;
    const fly = state.robot.move === 'propeller' ? (state.alt > 0 || Math.hypot(dx, dy) > 1e-4 ? 1 : 0.6) : 0;
    safe(stepMotion, v.motion, { dx: ground ? dx : 0, dy: ground ? dy : 0, spin: fly, light: state.lampOn ? 1 : state.region.dark ? 0.35 : 0 }, dt);
    px = state.x; py = state.y;
    v.light += (sight(state) - v.light) * Math.min(1, dt * 6);   // 조명을 켜고 끌 때 부드럽게
    v.pose = safe(() => fx.pose()) || { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
    const o = safe(() => fx.offset()) || { x: 0, y: 0 };
    v.shakeX = o.x; v.shakeY = o.y;
    aimCamera(dt);
    draw();
    nextFrame(frame);
  }

  window.addEventListener('resize', resize);
  hud();
  resize();
  nextFrame(frame);

  return {
    resize,
    fx,
    motion: v.motion,   // 움직이는 조각 상태(테스트용)
    // 이벤트를 바로 연출한다(연출 확인 화면·테스트용). before: 집기 직전 물건 자리(id → [x, y])
    fire(evs, before) { pre = before || null; handle(evs); pre = null; },
    stop() {
      alive = false;
      releaseWorldArt();   // 땅 조각 캔버스 메모리를 돌려준다(아이패드)
      window.removeEventListener('resize', resize);
      input.destroy();
      back.remove();
      goalEl.remove();
      root.classList.remove('port');
    },
    // 로봇 발밑의 화면 좌표(CSS px): 테스트·연출용
    robotScreen() {
      const Z = v.T * v.zoom;
      return { x: (state.x - v.camX) * Z, y: (state.y - v.camY) * Z };
    },
  };
}
