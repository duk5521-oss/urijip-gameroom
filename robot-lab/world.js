// 탐험 화면: 그리기 고리(requestAnimationFrame), 카메라, 조종, 효과음.
// 움직임 규칙은 play.js(순수), 그림은 worlddraw.js, 연출(알갱이·흔들림·배경 생명)은 fx.js에 있다.
import { step, useTool, goalParts, sight, tileAt } from './play.js';
import { calm, frontCell } from './gridmove.js';
import { initInput } from './input.js';
import { drawWorld, releaseWorldArt, renewWorldArt } from './worlddraw.js';
import { PARTS } from './parts.js';
import { sfx, stopSfx, setLoop, stopLoop, stopLoops, ambient } from './sound.js';
import { createFx, fxEvent, reducedMotion, unveil, HIT } from './fx.js';
import { LID } from './towndraw.js';
import { newMotion, stepMotion, startGrab, layoutRobot, robotBounds } from './robotview.js';
import { createLife } from './sealife.js';
import { DEX, SPECIES } from './creatures.js';
import { drawCreature, creatureBox } from './creatureart.js';
import { cooks } from './cook.js';
import { DISHES } from './dishes.js';
import { createKitchenUi } from './kitchenui.js';
import { mails } from './mail.js';
import { createTownUi } from './townui.js';

const LOW = 0.62;
const MIN_CELL = 44;   // 식당 한 칸의 가장 작은 크기(px)
const BADGE = 12;      // 도구 버튼 왼쪽 위로 나오는 할 일 배지(px)
const FOOT = 0.35;     // 식당 지도 아래 여유(칸)
const TILT = 8 * Math.PI / 180;   // 가는 쪽으로 최대 8°
const SOUND = {
  takeoff: 'whoosh', jump: 'whoosh', rocket: 'rocket', dash: 'whoosh', dive: 'splash', land: 'land', bounceBack: 'bump', blocked: 'bump', link: 'pop',
  grab: 'pickup', drop: 'clack', deliver: 'goal', found: 'chime', box: 'boxopen', bat: 'pop', push: 'bump', tooHeavy: 'bump',
  funny: 'funny', plated: 'plate', guest: 'doorbell', dish: 'yum', take: 'pickup', putback: 'clack', swap: 'clack', refuse: 'bump', lamp: 'switch', fun: 'whoosh', complete: 'fanfare', noDrop: 'bump', dig: 'pop',
  put: 'put', flip: 'flip', stir: 'bubble', mystery: 'poof', short: 'short', no: 'no', gulp: 'gulp',   // 주방(조리 시작과 다 됨은 아래 eventSound)
  pick: 'pickup', give: 'doorbell', wrong: 'pop', parcels: 'newpart', stamp: 'stampHit',   // 다른 집은 "뽁?" 하고 가볍게(혼내는 소리가 아니다)
};
// 마을의 깜짝 사건: 사건 id + 상태. 새로 생길 때는 노바가 말하므로 소리가 없다
const EVENT_SOUND = { 'duck.follow': 'quack', 'smoke.coming': 'bell', 'smoke.done': 'douse', 'cat.done': 'yum' };
// 그림의 때에 맞춰 조금 뒤에 내는 소리(초). 택배: 상자는 LID에 뚜껑이 튀고 unwrap은 0.25초에 "툭" 열린다.
// 우표: HIT에 찍히고 stampHit은 0.03초쯤에 가장 크다. 마지막 배달의 팡파르(CHEER)는 쾅이 들린 다음에
const UNWRAP = LID - 0.25, GLAD = 0.6, SLAM = HIT - 0.03, SHINE = 0.2, CHEER = 0.4;
const TOOL_SOUND = { laser: 'laser', drill: 'drill', water: 'splash', rocketgun: 'rocketgun', claw: 'claw', hook: 'claw' };
// 도구로 연 땅: 얼음은 녹아 깨지고, 바위벽은 무너지고, 덩굴은 타고, 기름때는 씻긴다
const OPEN_SOUND = { i: 'melt', I: 'melt', b: 'crumble', v: 'sizzle', x: 'splash' };
// 조리 시작: 팬은 치이익, 믹서는 윙(1.5초), 냄비는 보글, 오븐은 문이 철컥
const COOK_SOUND = { pan: 'sizzle', mixer: 'mixer', pot: 'bubble', oven: 'clack' };
// 놀거리 효과음(꽃이 피면 chime)
const TOY_SOUND = {
  jelly: 'pop', bubbler: 'splash', crab: 'clack', fishes: 'whoosh', toaster: 'pop', dishes: 'clack',
  rollingRock: 'bump', dustDevil: 'whoosh', oldProbe: 'clack', geyser: 'geyser', fountain: 'splash', flowerbed: 'chime', pigeons: 'pigeon', trampoline: 'pop',
  crystal: 'chime', drone: 'drone', charger: 'charge', cat: 'yum',
};

// 이벤트 하나의 효과음 이름(없으면 null). 불꽃(firework)은 로켓이 날아간 뒤에, 우표(stamp)는 찍히는 때에, 식당의 천(open의 foods)은 한 장씩 따로 낸다
export function eventSound(e, region) {
  if (e.type === 'link' && region && mails(region)) return 'elevator';
  if (e.type === 'event') return EVENT_SOUND[`${e.id}.${e.state}`] || null;
  if (SOUND[e.type]) return SOUND[e.type];
  if (e.type === 'tool') return TOOL_SOUND[e.part] || null;
  if (e.type === 'cook') return COOK_SOUND[e.tool] || null;
  if (e.type === 'ready') return DISHES[e.dish] && DISHES[e.dish].tool === 'oven' ? 'ding' : 'chime';
  if (e.type === 'toy') return e.state === 'bloom' ? 'chime' : TOY_SOUND[e.kind] || 'pop';
  if (e.type === 'open') return OPEN_SOUND[e.tile] || null;
  if (e.type === 'photo') return e.first || e.again ? 'shutter' : null;   // 처음 보거나 다시 설명할 때만 찰칵(그 밖에는 반응만 한다)
  if (e.type === 'pass') return e.near ? 'whale' : null;       // 고래가 화면에 들어올 무렵 멀리서 우웅
  return null;
}

// 이동 파츠의 계속 나는 소리: 땅에서 간 빠르기(칸/초)로 크기·음높이를 정해 lp에 적는다(매 프레임 같은 lp를 다시 쓴다).
// top: 그 파츠가 가장 빨리 가는 빠르기. 프로펠러는 날개 도는 정도(fly 0~1, 떠 있기만 하면 0.6)를 그대로 쓴다.
// 돌려주는 값: 고리 이름(없으면 null)
const TOP = { wheel: 3.2, tread: 2, legs: 2, rocket: 2, screw: 0.75, screwWater: 3.2 };
export function moveLoop(move, speed, fly, tile, lp, medium = 'land') {
  if (move === 'propeller') { lp.gain = fly; lp.rate = fly; lp.soft = false; return 'propeller'; }
  if (!TOP[move]) return null;
  const name = move === 'screw' && medium === 'water' ? 'screwWater' : move;   // 물속 스크루만 소리가 다르다
  const r = speed / TOP[name];
  lp.gain = speed > 0.05 ? Math.min(1, 0.3 + 0.7 * r) : 0;
  lp.rate = Math.min(1.25, r);
  lp.soft = tile === 's';
  return name;
}
// 지글지글: 익는 팬 가운데 가장 가까운 것까지의 거리(칸)로 크기를 lp에 적는다. 1칸 안은 가장 크게, 7칸부터는 없음.
// devices: state.kitchen.devices({tool, x, y, state}, x·y는 칸 번호). 식당이 아니면 없다. 돌려주는 값: 고리 이름(없으면 null)
export function sizzleLoop(devices, x, y, lp) {
  let d = Infinity;
  for (const p of devices || []) if (p.tool === 'pan' && p.state === 'cook') d = Math.min(d, Math.hypot(p.x + 0.5 - x, p.y + 0.5 - y));
  const k = Math.min(1, (7 - d) / 6);
  if (!(k > 0)) return null;
  lp.gain = k * k;
  return 'sizzle';
}
// 목표 글자: key → [그림, 이름]
const LABEL = { creature: ['✨', '빛나는 생물'], clam: ['🐚', '조개'], sample: ['🔴', '붉은 돌'], parcel: ['📦', '택배'] };

// hooks: onEvent(e), onExit(), onDex()(도감 버튼), onTool(side), isNew(생물 id)(도감에 없는 생물인가), onAgain(생물 id)(아는 생물을 또 만났다. 다시 설명하면 true), nextFrame(cb)(없으면 requestAnimationFrame. 테스트는 setTimeout)
// 식당·마을: isNew·onAgain은 음식과 우표도 묻는다. onHint(음식 id 또는 집 id)(주문표·주소 카드를 눌렀다), busy()(노바가 말하는 중인가. 그동안은 길 안내가 안 뜬다)
export function startWorld(canvas, state, images, hooks = {}) {
  const root = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const input = initInput(root);
  const mv = state.ab.move && PARTS[state.ab.move];
  input.setButtons({ left: state.robot.left, right: state.robot.right, special: mv && mv.special });
  // 팔 도구 버튼: 도구를 쓰고(play.js) 연출한다
  input.onTool(side => {
    if (!alive || paused) return;
    pre = new Map(state.items.map(i => [i.id, [i.x + 0.5, i.y + 0.5]]));   // 집기 연출: 물건이 있던 자리
    const evs = useTool(state, side), used = evs[0] && evs[0].part;
    handle(living(0));   // 조명을 켜서 보이게 된 생물: 찰칵·설명이 목표 이벤트보다 먼저
    if (life && used && used !== 'lamp') life.startle(state.x + state.facing[0] * 0.8, state.y + state.facing[1] * 0.8);
    handle(evs);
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
  // 식당은 주문표, 마을은 주소 카드가 목표 글자를 대신한다(kitchenui.js·townui.js, 같은 모양)
  const createUi = cooks(state.region) ? createKitchenUi : mails(state.region) ? createTownUi : null;
  const ui = createUi && createUi(root, state, { onHint: d => { if (alive && !paused && hooks.onHint) hooks.onHint(d); }, reading: hooks.reading });
  if (ui) goalEl.hidden = true;
  function hud() {
    if (ui) { safe('주문표', () => ui.update(now, !!(hooks.busy && hooks.busy()))); return; }   // 카드가 고장 나도 게임은 멈추지 않는다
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
  // 도감이 있는 지역에만 [도감]
  const dexBtn = DEX[state.region.id] ? document.createElement('button') : null;
  if (dexBtn) {
    dexBtn.className = 'btn dexbtn';
    dexBtn.setAttribute('aria-label', '도감');
    dexBtn.innerHTML = '<span class="ic">📖</span><span class="t">도감</span>';
    dexBtn.addEventListener('click', () => { if (hooks.onDex) hooks.onDex(); });
    root.append(dexBtn);
  }

  const H = state.tiles.length, W = state.tiles[0].length;
  // 연출: 동작 줄이기 설정이면 알갱이를 줄이고 흔들지 않는다
  const reduced = reducedMotion();
  const fx = createFx({ reduced });
  fx.setRegion(state.region);
  // 화면 상태: 크기, 칸 크기 T, 카메라(왼쪽 위 칸 좌표), 흔들림(px), 로봇 몸짓(pose), 연출(fx)
  // toys: 놀거리 id → 건드린 뒤 지난 초(fx가 센다), light: 어둠 속 보이는 반경(부드럽게 바뀜), motion: 움직이는 조각(바퀴·날개·조명·집게)
  // dpr: 기기 픽셀 배율(그리기 전에 매 프레임 변환을 이것으로 되돌린다), settled: 줌이 멈췄나
  // life: 도감 생물(sealife.js). worlddraw가 drawCreature로 그린다
  const life = state.region.life ? createLife(state.region) : null;
  // 어두운 구역이 있으면 조명 없이도 1.8칸은 보인다
  const DIM = (state.region.areas || []).some(a => a.dark) ? 1.8 : 0, reach = () => Math.max(DIM, sight(state));
  // fit: 지도 전체를 담는 지역(식당)이면 지도가 놓인 화면 자리 { x, y, w, h }(px). 다른 지역은 null
  const v = { life, drawCreature, w: 1, h: 1, T: 1, dpr: 1, port: false, pad: 0, keys: [0, 1], zoom: 1, settled: true, camX: 0, camY: 0, fit: null, shakeX: 0, shakeY: 0, tilt: 0, fx, pose: fx.pose(), toys: fx.toys, light: reach(), arrow: null, motion: newMotion(reduced) };
  let snap = true, alive = true, paused = false, last = 0, now = 0, pre = null;
  const nextFrame = hooks.nextFrame || (cb => requestAnimationFrame(cb));
  let px = state.x, py = state.y;   // 지난 프레임 자리(기울기·움직이는 조각용)

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    v.w = w; v.h = h;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(v.w * dpr); canvas.height = Math.round(v.h * dpr);
    v.dpr = dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    v.T = Math.min(v.w, v.h) / 7;   // 칸 크기 = 화면 짧은 변의 1/7
    v.port = v.w / v.h <= 1.1;      // 랩 화면과 같은 기준(세로·정사각에 가까우면 아래 띠)
    root.classList.toggle('port', v.port);
    // 아래쪽에서 조종 버튼이 덮는 높이: 세로는 띠 전체, 가로는 조이스틱·버튼 중 높은 쪽
    const tops = v.port ? [input.el] : [...input.el.querySelectorAll('.stick, .btns')];
    v.pad = Math.max(0, v.h - Math.min(...tops.map(e => e.getBoundingClientRect().top)));
    if (!v.port) { const [l, r] = tops.map(e => e.getBoundingClientRect()); v.keys = [l.right, r ? r.left : v.w]; }
    if (state.region.fit) fitRoom();
    const board = root.querySelector('.addr');
    cards = board ? board.offsetTop + board.offsetHeight : 0;
    snap = true;
    aimCamera(0);
    draw();
  }

  // 지도 전체를 담는 지역(식당): 주문표와 조종 버튼 사이에 다 들어가는 가장 큰 칸. 쓸 것이 있는 첫 줄(need) 위의 벽과
  // 맨 아래 여유(FOOT: 손님 발)는 자리가 모자라면 양보해서 납작한 휴대폰에서도 44px을 지킨다.
  // 세로 화면은 남는 높이의 가운데. 가로 화면은 조종 버튼이 지도와 겹치니 위로 붙이고, 그래도 가리는 것이 있으면 조금씩 내리거나 칸을 줄여 본다.
  // 그래도 안 되면 follow: 로봇과 양옆 칸이 조이스틱과 도구 버튼 사이에 오도록 지도를 가로로 민다
  let room = null;   // top: 주문표 아래 끝, y: 지도 위 끝, over: 칸이 44px인데도 세로로 넘치는 높이(아주 납작한 창), follow. 모두 px
  function fitRoom() {
    const top = boardEnd(), space = (v.port ? v.h - v.pad : v.h) - top;
    const first = Math.min(H, ...(state.region.stations || []).map(o => o.y)), need = H - first;
    // 칸이 T일 때 지도 위 끝 [가장 위, 가장 아래]. 자리가 모자라면 맨 아래에 맞춘 한 곳
    const range = T => {
      const spare = space - H * T, foot = Math.min(FOOT * T, Math.max(0, space - need * T));
      return [top + Math.min(0, spare - foot), top + spare - foot];
    };
    const most = Math.max(MIN_CELL, Math.floor(Math.min(v.w / W, space / (H + FOOT)))), [up, down] = range(most);
    v.T = most;
    room = { top, y: v.port ? (up + down) / 2 : up, over: Math.max(0, need * most - space), follow: false };
    if (v.port || W * most > v.w) return;
    const hits = covers();
    if (!room.over) for (let T = most; T >= Math.max(MIN_CELL, most * 0.85); T--) {
      const [a, b] = range(T);
      for (let y = a; y <= b + 0.01; y += 4) if (!hits(T, y)) { v.T = T; room.y = y; return; }
    }
    room.follow = room.over > 0 || hits(most, up);
  }
  // 칸 T, 지도 위 끝 y로 가운데 두면 가리는 것이 있나(칸 가운데 80%)를 재는 함수. 조종 버튼은 동그라미, 도구 버튼은 할 일 배지(style.css .todo)까지
  function covers() {
    const box = q => [...root.querySelectorAll(q)].map(e => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width > 0);
    const rects = box('.back, .dexbtn').map(([, b]) => b), rounds = box('.stick, .tool, .sp').flatMap(([e, { x, y, width: n }]) =>
      [[x + n / 2, y + n / 2, n / 2], ...(e.dataset.side ? [[x + n * 0.13, y + n * 0.13, n / 4]] : [])]);
    return (T, y) => state.region.stations.some(o => {
      const l = (v.w - W * T) / 2 + (o.x + 0.1) * T, t = y + (o.y + 0.1) * T, r = l + 0.8 * T, d = t + 0.8 * T;
      return rects.some(b => l < b.right && r > b.left && t < b.bottom && d > b.top)
        || rounds.some(([cx, cy, n]) => Math.hypot(Math.max(l - cx, 0, cx - r), Math.max(t - cy, 0, cy - d)) < n);
    });
  }
  // 주문표 아래 끝(px). 통통 튀는 몸짓에 흔들리지 않게 offset으로 잰다
  function boardEnd() {
    const b = root.querySelector('.orders');
    return b ? b.offsetTop + b.offsetHeight : 0;
  }

  // 가로 화면에서 로봇이 설 높이(0 위 ~ 1 아래). 마을은 집 앞에 섰을 때 지붕까지 보이게 아래쪽 62%.
  // 지도 옆 끝에서 로봇이 조이스틱·버튼 쪽으로 가면 그 위로 비켜 선다
  function low(camX, Z, vh, areaH) {
    if (!mails(state.region)) return 0.5;
    const x = (state.x - camX) * Z, room = Math.min(x - v.keys[0], v.keys[1] - x) / Z - 0.6, free = Math.max(0, Math.min(1, room));
    const above = Math.min(LOW, Math.max(0.4, (areaH - 0.4) / vh));
    return above + (LOW - above) * free;
  }

  // 마을: 로봇 머리가 주소 카드 바로 아래에 오는 카메라 높이(칸). 맨 윗줄에서는 모자란 만큼만 지도 위 끝을 넘어간다(그 자리는 worlddraw가 땅을 이어 그린다)
  const tall = robotBounds(layoutRobot(state.robot)).h * 0.68;   // 로봇 키(칸). 배율은 worlddraw robot()과 같다
  let cards = 0;   // 주소 카드 아래 끝(px)
  function under(Z) {
    if (!mails(state.region)) return Infinity;
    const alt = state.air ? 0 : state.alt;   // 점프·로켓은 금방 내려오니 따라 오르내리지 않는다
    return state.y + 0.1 - alt * 0.8 - tall * (1 + 0.12 * Math.min(1, alt)) * (1 + 0.08 * state.y / H) - cards / Z;
  }

  // 카메라: 로봇을 따라가고(세로 화면이면 아래 띠 위 가운데), 지도 밖은 안 보이게 막는다.
  // 지도 아래 끝에서는 지도 끝이 조종 버튼 바로 위에 오게 해서 로봇이 버튼 밑에 숨지 않는다.
  function aimCamera(dt) {
    if (room) { aimRoom(dt); return; }
    const zt = 1 - 0.1 * Math.min(1, state.alt);   // 날아오르면 살짝 멀어진다(0.9배)
    // 거의 다 왔으면 딱 맞춘다(줌이 멈춰야 worlddraw가 딱 맞는 크기 그림 사본을 만든다)
    v.zoom = snap || Math.abs(zt - v.zoom) < 0.001 ? zt : v.zoom + (zt - v.zoom) * Math.min(1, dt * 4);
    v.settled = v.zoom === zt;
    const Z = v.T * v.zoom, vw = v.w / Z, vh = v.h / Z;
    const clampTo = (c, size, view) => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, c)));
    const tx = clampTo(state.x - vw / 2, W, vw);
    const areaH = (v.h - v.pad) / Z;   // 조종 버튼에 안 가리는 높이(칸)
    const ty = clampTo(state.y - (v.port ? areaH / 2 : vh * low(tx, Z, vh, areaH)), H, areaH);
    const k = snap ? 1 : Math.min(1, dt * 7);
    v.camX = clampTo(v.camX + (tx - v.camX) * k, W, vw);
    v.camY = Math.min(clampTo(v.camY + (ty - v.camY) * k, H, areaH), under(Z));
    snap = false;
  }

  // 식당 카메라: 멈춰 있고 날아올라도 줌이 그대로다. 화면이 지도보다 좁거나 버튼에 가리는 것이 있으면 가로로 따라간다
  function aimRoom(dt) {
    const T = v.T, vw = v.w / T, k = snap ? 1 : Math.min(1, dt * 7);
    let to = W <= vw ? (W - vw) / 2 : Math.max(0, Math.min(W - vw, state.x - vw / 2));
    // 로봇 양옆 1.5칸이 두 버튼 묶음 사이에 들어오는 만큼만(오른쪽은 도구 버튼에 뜨는 할 일 배지 자리까지)
    if (room.follow) to = Math.max(state.x + 1.5 - (v.keys[1] - BADGE) / T, Math.min(state.x - 1.5 - v.keys[0] / T, to));
    v.camX = Math.abs(to - v.camX) < 0.001 ? to : v.camX + (to - v.camX) * k;
    // 넘치는 만큼은 로봇이 위쪽에 있을 때만 내려 준다(보통 크기에서는 0)
    v.camY = -(room.y + room.over * Math.max(0, Math.min(1, 1 - (state.y - 2.5) / (H - 4)))) / T;
    v.fit = { x: -v.camX * T, y: -v.camY * T, w: W * T, h: H * T };
    snap = false;
  }

  // 연출이 실패해도 게임은 멈추지 않고, 이벤트는 꼭 앱(onEvent)에 전한다
  // 같은 고장이 매 프레임 나도 기록은 다섯 번만. 한 고장이 다른 고장을 가리지 않게 부른 곳(at)마다 따로 센다
  const errs = {};
  const report = (at, err) => { errs[at] = (errs[at] || 0) + 1; if (errs[at] <= 5) console.error(err); };
  const safe = (at, fn, ...a) => { try { return fn(...a); } catch (err) { report(at, err); return undefined; } };
  function handle(evs) {
    for (const e of evs) {
      safe(`이벤트 ${e.type}`, effect, e);
      if (hooks.onEvent) { try { hooks.onEvent(e); } catch (err) { console.error(err); } }   // 연출 실패로 멈추지 않게
    }
  }

  // 지금 화면에 보이는 칸 범위(세로 화면은 조종 띠 위까지). worlddraw의 cam과 같은 범위
  function view() {
    const Z = v.T * v.zoom;
    return { x: v.camX, y: v.camY, w: v.w / Z, h: (v.port ? v.h - v.pad : v.h) / Z };
  }
  // 도감 생물을 dt초 움직이고 생긴 이벤트를 돌려준다. 처음 보는 생물인지(first)는 앱이 안다
  function living(dt) {
    const evs = (life && safe('생물', () => life.update(dt, state, sight(state), view()))) || [];
    for (const e of evs) {
      if (e.type !== 'photo') continue;
      e.first = !hooks.isNew || hooks.isNew(e.species);
      e.again = !e.first && !!hooks.onAgain && !!safe('다시 설명', hooks.onAgain, e.species);
    }
    return evs;
  }
  // 생물 연출: 처음 보거나 다시 설명할 때는 사진틀과 이름, 그 밖에는 반응만
  function lifeEffect(e) {
    const c = life && life.list.find(o => o.species === e.species);
    if (!c) return;
    if (e.type === 'photo') {
      if (!e.first && !e.again) return;
      const [w, h, up] = creatureBox(c);
      c.lit = 1;
      fx.spawn('photo', { x: c.x, y: c.y, w, h, up, follow: c, above: state.y > c.y, name: SPECIES[c.species].name });
    } else if (e.type === 'react') {
      if (c.species === 'giantsquid') fx.spawn('ink', { x: c.x - c.dir * c.w * 0.3, y: c.y });   // 다리 쪽(뒤)으로 푹
      else fx.spawn('bubble', { x: c.x, y: c.y, z: c.z + 0.3 });
    }
  }

  // 조금 뒤에 낼 소리. 탐험이 돈 시간(now)으로 재서, 도감을 보는 동안에는 그림과 함께 기다리고 떠나면 나지 않는다
  const cues = [], play = hooks.sfx || sfx;   // 테스트에서는 소리 이름을 받아 본다
  const cue = (wait, name) => cues.push({ at: now + wait, name });
  function playCues() {
    for (let i = 0; i < cues.length; i++) if (cues[i].at <= now) play(cues.splice(i--, 1)[0].name);
  }
  // 우표: 앞 우표가 아직 있으면 그다음에 찍히므로(fx.js) 그만큼 더 기다린다
  const slamIn = () => { const slam = fx.list().filter(p => p.k === 'stamp').at(-1); return SLAM + (slam ? Math.max(0, -slam.t) : 0); };
  function stampCue(name, first) {
    const wait = slamIn();
    cue(wait, name);
    if (first) cue(wait + SHINE, 'chime');
  }

  // 이벤트마다 효과음 + 연출(fx.js)
  function effect(e) {
    const name = eventSound(e, state.region);
    if (e.type === 'stamp') { safe('연출 stamp', fxEvent, fx, e, state, pre); stampCue(name, e.first); return; }
    if (e.type === 'open' && e.foods) for (const o of unveil(state, e)) cue(o.delay, 'whisk');   // 천이 걷히는 차례대로
    if (e.type === 'give') { cue(UNWRAP, 'unwrap'); cue(GLAD, 'yum'); }
    if (e.type === 'complete' && mails(state.region)) cue(slamIn() + CHEER, name);
    else if (name) play(name, e.note != null ? { note: e.note } : undefined);
    else if (e.type === 'firework') setTimeout(() => { if (alive) sfx('firework'); }, 280);   // 작은 로켓이 날아간 뒤 펑
    if (e.type === 'dish' && (e.first || e.again)) sfx('chime');   // 새 음식·다시 설명하는 음식
    if (e.type === 'photo' || e.type === 'react' || e.type === 'pass') { safe('생물 연출', lifeEffect, e); return; }
    safe(`연출 ${e.type}`, fxEvent, fx, e, state, pre);
    if (ui && ui.event) safe('주문표 이벤트', ui.event, e);
    if (e.type === 'link') snap = true;
    else if (e.type === 'goal' && ui) ui.bump();
    else if (e.type === 'goal') { goalEl.classList.remove('bump'); void goalEl.offsetWidth; goalEl.classList.add('bump'); }
  }

  // 매 프레임 변환·투명도·섞기를 처음으로 되돌리고 그린다. 한 번 그리다 멈춰(예외) restore를 못 해도
  // 다음 프레임부터 지도가 밀리거나 커지지 않게. 멈춘 프레임에 남은 save는 모두 푼다(빈 상태에서 restore는 아무 일 없음)
  function draw() {
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (ctx.setLineDash) ctx.setLineDash([]);
    try { drawWorld(ctx, state, v, images, now); }
    catch (err) {
      report('그리기', err);
      for (let i = 0; i < 64; i++) ctx.restore();
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    }
  }

  // 계속 나는 소리: 이동 파츠(빠르기에 따라), 지역 바람, 가까운 먼지 회오리. lp·dp는 매 프레임 다시 쓴다(새로 만들지 않음)
  const lp = { gain: 0, rate: 0, soft: false }, dp = { gain: 0 }, zp = { gain: 0 };
  const devils = (state.region.toys || []).filter(o => o.kind === 'dustDevil');
  const quiet = () => { stopLoops(); stopSfx('mixer'); };   // 멈추거나 떠날 때. 믹서는 한 번 소리지만 1.5초라 그림과 함께 멈춘다
  function sounds(dt, dist, fly) {
    playCues();
    ambient(state.region.id);
    const spd = dt ? dist / dt : 0;
    const name = moveLoop(state.robot.move, spd, fly, tileAt(state, Math.floor(state.x), Math.floor(state.y)), lp, state.region.medium);
    if (name) setLoop(name, lp);
    if (devils.length) {
      let d = Infinity;
      for (const o of devils) d = Math.min(d, Math.hypot(o.x + 0.5 - state.x, o.y + 0.5 - state.y));
      const k = Math.max(0, 1 - d / 6);
      dp.gain = k * k;
      setLoop('devil', dp);
    }
    if (sizzleLoop(state.kitchen && state.kitchen.devices, state.x, state.y, zp)) setLoop('sizzle', zp);
    else stopLoop('sizzle');
  }

  // 식당의 팬·재료 통·식탁 앞에서 막힌 것은 쓰려고 다가선 것이다: 말도 소리도 없다(막히면 그쪽을 바라본다)
  const stations = new Set((state.region.stations || []).map(o => `${o.x},${o.y}`));
  // 마을의 이웃·선반 앞도 같다. 마을은 칸에 맞춰 서지 않으므로 바라보는 쪽 바로 앞에 닿은 것을 찾는다
  const { homes = [], post } = state.region;
  const doors = [...homes.map(h => [...h.host, 1]), ...(post ? [[post.x, post.y, post.w]] : [])];
  const atDoor = () => doors.some(([x, y, w]) => {
    const dx = Math.max(x, Math.min(x + w, state.x)) - state.x, dy = Math.max(y, Math.min(y + 1, state.y)) - state.y;
    return Math.hypot(dx, dy) < 0.6 && dx * state.facing[0] + dy * state.facing[1] > 0;
  });
  const atStation = e => e.type === 'blocked' && ((stations.size > 0 && stations.has(frontCell(state).join())) || (e.tile === '#' && atDoor()));

  function frame(ts) {
    if (!alive) return;
    // 회전·창 크기 바뀜: resize 이벤트가 늦거나 안 와도 맞춘다
    if (root.clientWidth !== v.w || root.clientHeight !== v.h || (room && boardEnd() !== room.top)) resize();
    if (paused) { last = 0; nextFrame(frame); return; }   // 다시 돌 때 첫 프레임은 0초부터(순간이동하지 않게)
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; now += dt;
    pre = null;
    const evs = step(state, input.read(), dt).filter(e => !atStation(e));
    // 손님이 먹기 시작한 음식, 이웃에게 받은 우표: 새 것(first)인지, 다시 설명할 차례(again)인지 생물과 같은 방법으로 적는다
    for (const e of evs) {
      const id = e.type === 'dish' ? e.dish : e.type === 'stamp' ? e.stamp : null;
      if (!id) continue;
      e.first = !hooks.isNew || hooks.isNew(id);
      e.again = !e.first && !!hooks.onAgain && !!safe('다시 설명', hooks.onAgain, id);
    }
    handle(living(dt));   // 찍힌 생물 설명이 '빛나는 생물을 찾았다'는 말보다 먼저 줄을 서게, step의 이벤트보다 먼저 전한다
    handle(evs);
    safe('알갱이', () => fx.update(dt, state));
    hud();
    // 기울기: 가로로 움직이는 쪽으로
    const mx = dt ? (state.x - px) / dt : 0;
    const tt = Math.max(-1, Math.min(1, mx / 2)) * TILT;
    v.tilt += (tt - v.tilt) * Math.min(1, dt * 10);
    // 움직이는 조각: 땅에서 간 만큼 바퀴·무한궤도가 구르고, 프로펠러는 떠 있는 내내 돈다(날거나 움직이면 더 빨리)
    const ground = !state.air && state.alt === 0, dx = state.x - px, dy = state.y - py;
    const fly = state.robot.move === 'propeller' ? (state.alt > 0 || Math.hypot(dx, dy) > 1e-4 ? 1 : 0.6) : 0;
    safe('조각', stepMotion, v.motion, { dx: ground ? dx : 0, dy: ground ? dy : 0, spin: fly, light: state.lampOn ? 1 : state.region.dark ? 0.35 : 0 }, dt);
    safe('소리', sounds, dt, ground ? Math.hypot(dx, dy) : 0, fly);
    px = state.x; py = state.y;
    v.light += (reach() - v.light) * Math.min(1, dt * 6);   // 조명을 켜고 끌 때 부드럽게
    v.pose = safe('몸짓', () => fx.pose()) || { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
    const o = safe('흔들림', () => fx.offset()) || { x: 0, y: 0 };
    v.shakeX = o.x; v.shakeY = o.y;
    v.arrow = ui && (safe('화살표', ui.arrow) || null);
    aimCamera(dt);
    draw();
    nextFrame(frame);
  }

  // 앱을 가리거나 떠나면 땅 조각 메모리를 돌려주고, 돌아오면 사본을 새로 만든다(iOS는 가린 동안 캔버스 속 그림을 지우기도 한다)
  const veil = () => { if (document.hidden) releaseWorldArt(); else { renewWorldArt(); draw(); } };
  document.addEventListener('visibilitychange', veil);
  window.addEventListener('pagehide', releaseWorldArt);
  window.addEventListener('resize', resize);
  hud();
  resize();
  nextFrame(frame);

  return {
    resize,
    fx,
    motion: v.motion,   // 움직이는 조각 상태(테스트용)
    life,               // 도감 생물(테스트용)
    // 이벤트를 바로 연출한다(연출 확인 화면·테스트용). before: 집기 직전 물건 자리(id → [x, y])
    fire(evs, before) { pre = before || null; handle(evs); pre = null; },
    // 도감을 보는 동안 멈춘다: 로봇·생물·연출·이동 소리가 서고, 배경 소리만 잔잔히 남는다
    pause(on) {
      if (!alive) return;
      paused = !!on;
      input.pause(paused);
      if (paused && ui && ui.pause) ui.pause();
      if (paused) { quiet(); calm(state); }   // 식당에서 기억해 둔 톡 밀기도 놓은 것으로
    },
    stop() {
      alive = false;
      quiet();         // 바퀴·날개·회오리·믹서 소리를 0.12초 동안 줄이고 멈춘다
      ambient(null);
      releaseWorldArt();   // 땅 조각 캔버스 메모리를 돌려준다(아이패드)
      document.removeEventListener('visibilitychange', veil);
      window.removeEventListener('pagehide', releaseWorldArt);
      window.removeEventListener('resize', resize);
      input.destroy();
      back.remove();
      if (dexBtn) dexBtn.remove();
      goalEl.remove();
      if (ui) ui.destroy();
      root.classList.remove('port');
    },
    ui,                 // 주문표나 주소 카드(kitchenui.js·townui.js). 식당은 ui.reward로 은쟁반을 띄운다
    fit: () => v.fit,   // 지도 전체를 담는 지역이면 지도가 놓인 화면 자리(테스트용)
    // 로봇 발밑의 화면 좌표(CSS px): 테스트·연출용
    robotScreen() {
      const Z = v.T * v.zoom;
      return { x: (state.x - v.camX) * Z, y: (state.y - v.camY) * Z };
    },
  };
}
