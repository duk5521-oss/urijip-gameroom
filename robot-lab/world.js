// 탐험 화면: 그리기 고리(requestAnimationFrame), 카메라, 조종, 큰 움직임 연출.
// 움직임 규칙은 play.js(순수), 그림은 worlddraw.js에 있다.
import { step, useTool, goalParts, sight } from './play.js';
import { initInput } from './input.js';
import { drawWorld } from './worlddraw.js';
import { PARTS } from './parts.js';
import { sfx } from './sound.js';

const TILT = 8 * Math.PI / 180;   // 가는 쪽으로 최대 8°
const SOUND = {
  takeoff: 'whoosh', jump: 'whoosh', rocket: 'whoosh', dash: 'whoosh', dive: 'splash', land: 'land', bounceBack: 'bump', blocked: 'bump', link: 'pop',
  grab: 'pop', drop: 'clack', deliver: 'chime', found: 'chime', box: 'boxopen', bat: 'pop', push: 'bump', tooHeavy: 'bump',
  funny: 'funny', plated: 'pop', lamp: 'clack', fun: 'whoosh', complete: 'fanfare', noDrop: 'bump',
};
const TOOL_SOUND = { laser: 'laser', drill: 'drill', water: 'splash', rocketgun: 'whoosh' };
const PAN_SOUND = { raw: 'splash', golden: 'chime', flipped: 'whoosh', done: 'chime' };
// 놀거리: [효과음, 튀는 알갱이 색]
const TOY_FX = {
  jelly: ['pop', '255,150,220'], bubbler: ['splash', '200,240,255'], crab: ['clack', '255,120,80'], fishes: ['whoosh', '150,220,255'],
  pot: ['splash', '240,240,240'], tomato: ['bump', '230,60,50'], toaster: ['pop', '230,180,100'], dishes: ['clack', '230,230,240'],
  rollingRock: ['bump', '170,140,120'], dustDevil: ['whoosh', '220,170,120'], oldProbe: ['clack', '180,190,200'], geyser: ['whoosh', '235,245,255'],
  fountain: ['splash', '140,200,255'], flowerbed: ['chime', '255,140,200'], pigeons: ['whoosh', '245,245,245'], trampoline: ['pop', '255,210,80'],
};
const FUN = { ramp: '🤸', wind: '🌬️', stones: '🦘', current: '🌊', peak: '🚩' };
// 도구가 연 칸에서 튀는 조각 색
const SHARD = { i: '200,245,255', I: '170,230,255', b: '150,105,70', v: '90,180,70', x: '90,200,255' };
const BEAM = { laser: ['255,70,130', 0.09], water: ['110,200,255', 0.14] };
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
  // 화면 상태: 크기, 칸 크기 T, 카메라(왼쪽 위 칸 좌표), 흔들림, 효과
  // toys: 놀거리 id → 건드린 뒤 지난 초, light: 어둠 속 보이는 반경(부드럽게 바뀜)
  const v = { w: 1, h: 1, T: 1, port: false, pad: 0, zoom: 1, camX: 0, camY: 0, shake: 0, shakeX: 0, shakeY: 0, tilt: 0, fx: [], nudge: null, botX: 0, botY: 0, toys: {}, light: sight(state) };
  let snap = true, alive = true, last = 0, now = 0, pre = null;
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
  const pop = (x, y, ch, size = 0.6, rise = 1, dur = 1.1) => v.fx.push({ kind: 'emoji', ch, x, y, t: 0, dur, size, rise });
  // 위로 튀었다 떨어지는 조각(z 속도 vz)
  const burst = (x, y, color, n, speed, life, r = 0.09, delay = 0) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random() * 0.6);
      v.fx.push({ kind: 'puff', x, y, z: 0.3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: 2 + Math.random() * 2.5, t: -delay, dur: life, r, color, a: 0.95 });
    }
  };
  const itemAt = id => state.items.find(i => i.id === id);
  const toyAt = id => (state.region.toys || []).find(o => o.id === id);

  function handle(evs) {
    for (const e of evs) {
      effect(e);
      if (hooks.onEvent) { try { hooks.onEvent(e); } catch (err) { console.error(err); } }   // 연출 실패로 멈추지 않게
    }
  }

  // 큰 움직임 연출
  function effect(e) {
    const { x, y } = state;
    if (SOUND[e.type]) sfx(SOUND[e.type]);
    if (e.type === 'tool' || e.type === 'pan' || e.type === 'toy' || e.type === 'open' || e.type === 'firework' || e.type === 'goal') { toolFx(e); return; }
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
    } else if (e.type === 'grab') {
      // 물건이 로봇 쪽으로 끌려와 붙는다: 있던 자리에서 로봇까지 반짝이 줄
      const from = (pre && pre.get(e.id)) || [x, y];
      for (let i = 0; i <= 5; i++) {
        const k = i / 5;
        v.fx.push({ kind: 'puff', x: from[0] + (x - from[0]) * k, y: from[1] + (y - from[1]) * k, z: 0.5, vx: 0, vy: 0, t: -k * 0.12, dur: 0.35, r: 0.08, color: '190,250,255', a: 0.9 });
      }
      v.fx.push({ kind: 'ring', x: from[0], y: from[1] + 0.2, t: 0, dur: 0.4, color: '190,250,255', size: 0.6 });
    } else if (e.type === 'drop' || e.type === 'bat') {
      const it = itemAt(e.id);
      if (it) puff(it.x + 0.5, it.y + 0.7, '230,220,200', 6, 1, 0.4, 0.08);
    } else if (e.type === 'deliver') {
      const it = itemAt(e.id);
      const [ix, iy] = it ? [it.x + 0.5, it.y + 0.5] : [x, y];
      v.fx.push({ kind: 'ring', x: ix, y: iy + 0.2, t: 0, dur: 0.7, color: '255,210,63', size: 1.3 });
      burst(ix, iy, '255,215,80', 14, 2.2, 0.8);
      pop(ix, iy, '⭐', 0.8, 1.4, 1.3);
    } else if (e.type === 'found') {
      const it = itemAt(e.id);
      if (it) { v.fx.push({ kind: 'ring', x: it.x + 0.5, y: it.y + 0.6, t: 0, dur: 0.8, color: '140,255,240', size: 1.4 }); pop(it.x + 0.5, it.y + 0.2, '✨', 0.7, 1.2); }
    } else if (e.type === 'box') {
      v.shake = Math.max(v.shake, 0.3);
      v.fx.push({ kind: 'ring', x, y: y + 0.2, t: 0, dur: 0.9, color: '255,210,63', size: 2 });
      burst(x, y, '255,210,63', 22, 3, 1);
      pop(x, y, '🎁', 1, 1.6, 1.5);
    } else if (e.type === 'lamp') {
      v.fx.push({ kind: 'ring', x, y: y + 0.1, t: 0, dur: 0.5, color: '255,240,170', size: e.on ? 1.6 : 0.7 });
    } else if (e.type === 'funny') {
      // 팬케이크가 천장까지 휙
      v.shake = Math.max(v.shake, 0.2);
      pop(x, y, '🥞', 0.7, 4, 1.2);
    } else if (e.type === 'plated') {
      pop(x, y, '🥞', 0.6, 0.6, 0.7);
    } else if (e.type === 'noDrop') {
      v.nudge = { t: 0, dx: 0, dy: 1 };   // 떠 있을 때는 못 내려놓는다: 살짝 흔들
    } else if (e.type === 'tooHeavy') {
      v.shake = Math.max(v.shake, 0.12);
      pop(x, y, '💦', 0.5, 0.8, 0.8);
    } else if (e.type === 'push') {
      puff(x + state.facing[0] * 0.6, y + 0.4, '200,180,150', 5, 1.2, 0.4);
    } else if (e.type === 'dig') {
      const it = itemAt(e.id);
      if (it) { burst(it.x + 0.5, it.y + 0.5, '140,95,60', 12, 2, 0.7); pop(it.x + 0.5, it.y + 0.4, '🔴', 0.55, 1, 0.9); }
    } else if (e.type === 'fun') {
      v.fx.push({ kind: 'ring', x, y: y + 0.25, t: 0, dur: 0.6, color: '255,255,255', size: 1.3 });
      pop(x, y, FUN[e.kind] || '🎉', 0.7, 1.6);
    } else if (e.type === 'complete') {
      for (let i = 0; i < 3; i++) burst(x + (i - 1) * 1.5, y - 1, ['255,90,90', '255,220,80', '120,220,255'][i], 20, 3.5, 1.1, 0.1, i * 0.25);
      pop(x, y, '🏆', 1.1, 2, 2);
    }
  }

  // 도구·요리·놀거리·목표 연출
  function toolFx(e) {
    const { x, y } = state;
    if (e.type === 'tool') {
      if (TOOL_SOUND[e.part]) sfx(TOOL_SOUND[e.part]);
      if (!e.to) return;
      const [tx, ty] = e.to;
      if (BEAM[e.part]) {
        v.fx.push({ kind: 'beam', x1: x, y1: y, x2: tx, y2: ty, t: 0, dur: e.part === 'water' ? 0.45 : 0.35, color: BEAM[e.part][0], w: BEAM[e.part][1] });
        if (e.part === 'water') burst(tx, ty, '150,215,255', 8, 1.5, 0.5, 0.07);
      } else if (e.part === 'drill') {
        v.shake = Math.max(v.shake, 0.15);
        puff(tx, ty, '170,140,110', 8, 1.4, 0.5);
      } else if (e.part === 'rocketgun') {
        v.fx.push({ kind: 'shot', x1: x, y1: y, x2: tx, y2: ty, t: 0, dur: 0.3 });
      }
    } else if (e.type === 'open') {
      const cx = e.x + 0.5, cy = e.y + 0.5;
      burst(cx, cy, SHARD[e.tile] || '200,200,200', e.tile === 'b' ? 18 : 14, 2.6, 0.8, 0.1, e.by === 'rocketgun' ? 0.3 : 0);
      if (e.tile === 'b') v.shake = Math.max(v.shake, 0.3);
      if (e.tile === 'x') pop(cx, cy, '🫧', 0.5, 1, 0.8);
    } else if (e.type === 'firework') {
      // 작은 로켓이 날아간 뒤(0.3초) 하늘에서 터진다
      for (const c of ['255,90,90', '255,220,80', '120,220,255', '190,120,255']) burst(e.x, e.y, c, 8, 3.2, 1.1, 0.11, 0.3);
      setTimeout(() => { if (alive) sfx('firework'); }, 280);
    } else if (e.type === 'pan') {
      const it = itemAt(e.id);
      if (PAN_SOUND[e.state]) sfx(PAN_SOUND[e.state]);
      if (it) v.fx.push({ kind: 'ring', x: it.x + 0.5, y: it.y + 0.6, t: 0, dur: 0.5, color: '255,210,120', size: 0.8 });
      if (it && e.state === 'flipped') pop(it.x + 0.5, it.y + 0.3, '🥞', 0.45, 1, 0.6);
    } else if (e.type === 'toy') {
      const o = toyAt(e.id), fx = TOY_FX[e.kind] || ['pop', '255,255,255'];
      sfx(e.state === 'bloom' ? 'chime' : fx[0]);
      v.toys[e.id] = 0;
      if (o) {
        burst(o.x + 0.5, o.y + 0.5, fx[1], e.kind === 'geyser' || e.kind === 'fountain' ? 16 : 9, 1.8, 0.7);
        if (e.by === 'lamp') pop(o.x + 0.5, o.y + 0.2, '❗', 0.5, 0.8, 0.8);   // 조명에 놀람
        if (e.state === 'bloom') pop(o.x + 0.5, o.y + 0.3, '🌸', 0.7, 1.2);
      }
    } else if (e.type === 'goal') {
      goalEl.classList.remove('bump'); void goalEl.offsetWidth; goalEl.classList.add('bump');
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
    pre = null;
    handle(step(state, input.read(), dt));
    trail();
    hud();
    // 기울기: 가로로 움직이는 쪽으로
    const mx = dt ? (state.x - px) / dt : 0;
    const tt = Math.max(-1, Math.min(1, mx / 3)) * TILT;
    v.tilt += (tt - v.tilt) * Math.min(1, dt * 10);
    px = state.x; py = state.y;
    for (const f of v.fx) {
      f.t += dt;
      if (f.t < 0) continue;
      f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt;
      if (f.vz != null) { f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 9 * dt; }   // 튀는 조각은 떨어진다
    }
    v.fx = v.fx.filter(f => f.t < f.dur);
    for (const id in v.toys) if ((v.toys[id] += dt) > 1) delete v.toys[id];
    v.light += (sight(state) - v.light) * Math.min(1, dt * 6);   // 조명을 켜고 끌 때 부드럽게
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
  hud();
  resize();
  nextFrame(frame);

  return {
    resize,
    stop() {
      alive = false;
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
