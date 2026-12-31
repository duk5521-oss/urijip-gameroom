// 탐험 화면 그리기(임시 그림): 땅은 칸마다 단색과 간단한 무늬, 물체는 도형과 그림 글자.
// 진짜 땅 무늬·물체 그림은 Task 15에서 바꾼다. world.js가 view(카메라·흔들림·로봇 몸짓·연출 fx)를 넘겨준다.
import { drawRobot, layoutRobot, robotBounds, armPose } from './robotview.js';
import { sight } from './play.js';
import { regionArt, variantOf } from './worldart.js';
import { cooks } from './cook.js';
import { KITCHEN_ART, kitchenParts, drawFront, drawHold, drawOver, drawDish } from './kitchendraw.js';
import { TOWN_ART, townProps, townParts, drawSigns, drawMark, drawHeld, robotOrder, slamBox, warmStamps } from './towndraw.js';
import { drawStamp } from './stampart.js';
import { drawArrow } from './guideui.js';
import { roomPlan, roomSkins, roomFloor, roomWalls, roomGround, roomShadow } from './roomdraw.js';
import { townPrep, townFields, sandBanks, townFloor, townWalls, townRails, townFlow } from './townground.js';
import { newChunkCache, chunkFrame, clearChunks } from './groundcache.js';
import { pitShapes, floorPebbles, pitRelief, chasmRocks, cornerRocks, boxBlur, groundMap, inLoops } from './pitshape.js';

// 구역 분위기별 바닥색
const THEME = {
  coral: '#2f6f8f', kelp: '#2b6156', wreck: '#3d5570', vent: '#4d4568', trench: '#1f3a5c',
  tile: '#cfc6b4', plank: '#7d5a3c',
  basesoil: '#b8674a', crystal: '#5f4a72',
  metal: '#6f7785', dune: '#c98a4f', ice: '#a8cfe0', redsoil: '#b0533a', crater: '#8a4636',
  grass: '#5c9a48', brick: '#9a6252', riverbank: '#8fa868', asphalt: '#4b5059', rooftop: '#6a6c78',
};
// 솟은 칸: [높이(칸), 윗면, 앞면]. 물속 지역은 따로.
const LOW = { p: 'roof', '#': 'wall' };   // 마을의 지붕과 담은 낮다(바로 뒤의 아기 오리가 가리지 않게)
const RAISED = {
  land: { '#': [0.5, '#4a4f5c', '#2c3038'], g: [0.18, '#8b8173', '#5f574c'], i: [0.45, '#c8f3ff', '#79c4e2'],
    I: [0.7, '#9fe2fb', '#4fa3cf'], b: [0.55, '#8a6a50', '#5c4433'], v: [0.5, '#3f8a3a', '#26582a'], roof: [0.4, '#b5705a', '#7f4738'], wall: [0.45, '#4a4f5c', '#2c3038'] },
  water: { '#': [0.6, '#3b4f73', '#243350'], r: [0.45, '#4d5d7a', '#2e3a54'], g: [0.2, '#56688a', '#36435e'],
    i: [0.45, '#bff0ff', '#6fb8d8'], I: [0.7, '#9fe2fb', '#4fa3cf'], b: [0.55, '#6b5a50', '#46392f'] },
};
const LANDMARK = {
  submarine: ['🛟', '잠수정'], shipwreck: ['⚓', '난파선'], chimney: ['🌋', '굴뚝'],
  lander: ['🚀', '착륙선'], radar: ['📡', '안테나'], solarPanel: ['🔋', '태양 전지판'], mesa: ['⛰️', '바위산'], oldRover: ['🛻', '옛 로버'],
  greenhouse: ['🌱', '온실'], containers: ['📦', '화물'], lampPost: ['💡', ''], flag: ['🚩', ''], meteorite: ['☄️', '운석'], lavaTube: ['🕳️', '용암 동굴'], crystalBig: ['💎', '큰 수정'],
  postOffice: ['📮', '우체국'], clockTower: ['🕰️', '시계탑'], house: ['🏠', '집'], statue: ['🗽', '동상'],
};
const TOY = {
  jelly: '🦑', bubbler: '🫧', crab: '🦀', fishes: '🐟', toaster: '🍞', dishes: '🍽️',
  rollingRock: '🪨', dustDevil: '🌪️', oldProbe: '🛰️', geyser: '♨️', fountain: '⛲', flowerbed: '🌱', pigeons: '🕊️', trampoline: '🎪',
  crystal: '💎', drone: '🚁', charger: '🔌',
};
// 놀거리 반응 움직임(0.7초): 깡충, 숨기, 부풀기, 구르기, 빙글, 흔들
const REACT = {
  jelly: 'hop', toaster: 'hop', trampoline: 'squash', pigeons: 'fly', crab: 'hide', bubbler: 'puff',
  geyser: 'puff', fountain: 'puff', rollingRock: 'roll', dustDevil: 'spin', fishes: 'spin',
  dishes: 'wobble', oldProbe: 'wobble', flowerbed: 'wobble',
  crystal: 'squash', charger: 'squash', cat: 'squash',
};
const REACT_T = 0.7;
// 드론: 건드리면 0.35초에 떠올라 떠 있다가 1.4초에 내려앉는다. age초 → 높이(칸)
const DRONE_T = 1.4;
export function droneLift(age) {
  if (age == null || age <= 0 || age >= DRONE_T) return 0;
  const sm = t => t * t * (3 - 2 * t);
  return 1.05 * sm(Math.min(1, age / 0.35)) * sm(Math.min(1, (DRONE_T - age) / 0.5));
}
const FLOAT = new Set(['jelly', 'fishes']);   // 그림으로 그릴 때 바닥에서 떠 있는 놀거리(그림자는 바닥에)
const ITEM = { clam: '🐚', sample: '🔴', parcel: '📦', heavy: '🪨' };
const ZONE = { home: '기지', table: '손님 식탁', house1: '1번 집', house2: '2번 집', house3: '3번 집' };
export const DARK_ALPHA = 0.74;   // 깜깜한 지역에서 불빛 밖 어둠. 큰 물체의 윤곽은 보이게
const FONT = 'Ssurround, system-ui, sans-serif';

// 같은 칸은 늘 같은 값(0~1)
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = c => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// 지역마다 한 번: 칸별 구역 색, 큰 볼거리가 덮는 칸
const cache = new WeakMap();
function prep(region) {
  let c = cache.get(region);
  if (c) return c;
  const H = region.map.length, W = region.map[0].length;
  const base = region.medium === 'water' ? '#2a5a7a' : '#8a8070';
  const color = [], covered = new Set();
  for (let y = 0; y < H; y++) {
    color.push([]);
    for (let x = 0; x < W; x++) {
      const a = (region.areas || []).find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
      color[y].push((a && THEME[a.theme]) || base);
    }
  }
  for (const l of region.landmarks || []) for (let y = l.y; y < l.y + l.h; y++) for (let x = l.x; x < l.x + l.w; x++) covered.add(`${x},${y}`);
  for (const o of region.stations || []) covered.add(`${o.x},${o.y}`);   // 식당의 기구·재료 선반·손님·먹보 통: 벽 대신 kitchendraw.js가 그린다
  // 마을의 이웃·우체국 선반이 선 칸: 벽 대신 towndraw.js가 그린다
  for (const h of region.homes || []) covered.add(h.host.join());
  if (region.post) for (let i = 0; i < region.post.w; i++) covered.add(`${region.post.x + i},${region.post.y}`);
  c = { W, H, color, covered };
  cache.set(region, c);
  return c;
}

function ground(ctx, t, col, x, y, px, py, Z, water, now) {
  const k = 0.95 + hash(x, y) * 0.1;
  ctx.fillStyle = shade(col, k);
  ctx.fillRect(px, py, Z + 1, Z + 1);
  if (t === 's') {
    ctx.fillStyle = shade('#e0be7a', k);
    ctx.fillRect(px, py, Z + 1, Z + 1);
    ctx.fillStyle = '#c9a25e';
    for (let i = 0; i < 5; i++) ctx.fillRect(px + hash(x + i, y) * Z * 0.9, py + hash(x, y + i) * Z * 0.9, Z * 0.05, Z * 0.05);
  } else if (t === 'w') {
    ctx.fillStyle = '#2f7fd0';
    ctx.fillRect(px, py, Z + 1, Z + 1);
    ctx.strokeStyle = '#9fd4ff88'; ctx.lineWidth = Math.max(2, Z * 0.03);
    for (let i = 0; i < 2; i++) {
      const wy = py + Z * (0.3 + i * 0.4), ph = now * 2 + x + i * 2;
      ctx.beginPath();
      ctx.moveTo(px + Z * 0.1, wy + Math.sin(ph) * Z * 0.04);
      ctx.quadraticCurveTo(px + Z * 0.5, wy - Z * 0.08 + Math.sin(ph) * Z * 0.04, px + Z * 0.9, wy + Math.sin(ph) * Z * 0.04);
      ctx.stroke();
    }
  } else if (t === 'p') {
    const g = ctx.createLinearGradient(0, py, 0, py + Z);
    g.addColorStop(0, water ? '#03101f' : '#140d0a');
    g.addColorStop(1, water ? '#0b2442' : '#3a2a22');
    ctx.fillStyle = g;
    ctx.fillRect(px, py, Z + 1, Z + 1);
  } else if (t === 'r' && !water) {
    // 돌밭: 납작한 돌 몇 개
    ctx.fillStyle = '#8d8a86';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(px + Z * (0.2 + hash(x + i, y) * 0.6), py + Z * (0.25 + hash(x, y + i) * 0.55), Z * 0.14, Z * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (t === 'x') {
    ctx.fillStyle = '#2a2016';
    ctx.beginPath(); ctx.ellipse(px + Z / 2, py + Z / 2, Z * 0.45, Z * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff33';
    ctx.beginPath(); ctx.ellipse(px + Z * 0.4, py + Z * 0.4, Z * 0.15, Z * 0.06, -0.4, 0, Math.PI * 2); ctx.fill();
  }
}

// 솟은 칸: 윗면은 높이만큼 위로, 앞면은 그 아래(비스듬히 내려다본 모양)
function block(ctx, t, spec, x, y, px, py, Z) {
  const [h, top, front] = spec, hp = h * Z;
  ctx.fillStyle = front;
  ctx.fillRect(px, py + Z - hp, Z + 1, hp + 1);
  ctx.fillStyle = shade(top, 0.95 + hash(x, y) * 0.1);
  ctx.fillRect(px, py - hp, Z + 1, Z + 1);
  if (t === 'v') {
    ctx.fillStyle = '#5fbf4f';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(px + Z * (0.2 + hash(x + i, y) * 0.6), py - hp + Z * (0.2 + hash(x, y + i) * 0.6), Z * 0.1, 0, Math.PI * 2); ctx.fill(); }
  } else if (t === 'b') {
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = Math.max(1.5, Z * 0.025);
    ctx.beginPath(); ctx.moveTo(px + Z * 0.2, py - hp + Z * 0.3); ctx.lineTo(px + Z * 0.5, py - hp + Z * 0.55); ctx.lineTo(px + Z * 0.8, py - hp + Z * 0.4); ctx.stroke();
  } else if (t === 'i' || t === 'I') {
    ctx.fillStyle = '#ffffffaa';
    ctx.fillRect(px + Z * 0.15, py - hp + Z * 0.15, Z * 0.12, Z * 0.5);
  }
}

function emoji(ctx, ch, cx, cy, size) {
  ctx.font = `${Math.round(size)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, cx, cy);
}
function label(ctx, text, cx, cy, size) {
  ctx.font = `${Math.round(size)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeStyle = '#000000b0'; ctx.lineJoin = 'round';
  ctx.strokeText(text, cx, cy);
  ctx.fillStyle = '#fff';
  ctx.fillText(text, cx, cy);
}

function landmark(ctx, l, px, py, Z, water) {
  const [ch, name] = LANDMARK[l.kind] || ['🏛️', ''];
  const hp = Math.min(1.1, l.h * 0.6) * Z, w = l.w * Z, h = l.h * Z;
  ctx.fillStyle = water ? '#1d2d4d' : '#3d3a44';
  ctx.fillRect(px, py + h - hp, w, hp);
  const g = ctx.createLinearGradient(0, py - hp, 0, py - hp + h);
  g.addColorStop(0, water ? '#4f6f9a' : '#77727f'); g.addColorStop(1, water ? '#33507a' : '#5a5662');
  ctx.fillStyle = g;
  ctx.fillRect(px, py - hp, w, h);
  ctx.strokeStyle = '#ffffff40'; ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py - hp + 1, w - 2, h - 2);
  const s = Math.min(w, h) * 0.6;
  emoji(ctx, ch, px + w / 2, py - hp + h / 2 - (name ? s * 0.2 : 0), s);
  if (name) label(ctx, name, px + w / 2, py - hp + h / 2 + s * 0.45, Math.max(14, Z * 0.24));
}

function crate(ctx, px, py, Z) {
  const s = Z * 0.62, x = px + (Z - s) / 2, y = py + Z * 0.55 - s;
  ctx.fillStyle = '#7a4f12'; ctx.fillRect(x, y + s * 0.25, s, s * 0.75);
  ctx.fillStyle = '#f2b63a'; ctx.fillRect(x, y, s, s * 0.8);
  ctx.strokeStyle = '#7a4f12'; ctx.lineWidth = Math.max(2, Z * 0.03); ctx.strokeRect(x, y, s, s * 0.8);
  ctx.fillStyle = '#5a3608';
  ctx.font = `${Math.round(s * 0.6)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('?', x + s / 2, y + s * 0.42);
}

function bob(ctx, ch, px, py, Z, now, k = 0.55) {
  ctx.fillStyle = '#00000040';
  ctx.beginPath(); ctx.ellipse(px + Z / 2, py + Z * 0.72, Z * 0.26, Z * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  emoji(ctx, ch, px + Z / 2, py + Z * 0.42 + Math.sin(now * 2.2 + px) * Z * 0.03, Z * k);
}

// 놀거리: 건드린 지 age초. 0.7초 동안 종류별로 움직인다
function react(kind, age, Z) {
  const p = age != null && age < REACT_T ? age / REACT_T : 1, k = Math.sin(p * Math.PI);
  let dx = 0, dy = 0, sc = 1, sx = 1, rot = 0;
  if (p < 1) {
    const r = REACT[kind];
    if (r === 'hop') dy = -k * Z * 0.6;
    else if (r === 'fly') dy = -k * Z * 1.4;
    else if (r === 'squash') { sc = 1 + k * 0.25; dy = k * Z * 0.08; }
    else if (r === 'hide') sc = 1 - k * 0.65;
    else if (r === 'puff') sc = 1 + k * 0.4;
    else if (r === 'roll') { dx = k * Z * 0.45; rot = p * Math.PI * 2; }
    else if (r === 'spin') sx = Math.cos(p * Math.PI * 4);
    else if (r === 'wobble') rot = Math.sin(p * Math.PI * 6) * (1 - p) * 0.45;
  }
  return { dx, dy, sc, sx, rot };
}
function toy(ctx, o, px, py, Z, now, age, state) {
  const ch = o.kind === 'flowerbed' && state === 'bloom' ? '🌷' : TOY[o.kind] || '❓';
  const { dx, dy, sc, sx, rot } = react(o.kind, age, Z);
  ctx.fillStyle = '#00000040';
  ctx.beginPath(); ctx.ellipse(px + Z / 2, py + Z * 0.72, Z * 0.26, Z * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(px + Z / 2 + dx, py + Z * 0.42 + Math.sin(now * 2.2 + px) * Z * 0.03 + dy);
  ctx.rotate(rot); ctx.scale(sx * sc, sc);
  emoji(ctx, ch, 0, 0, Z * 0.55);
  if (state === 'bloom') { emoji(ctx, '🌸', -Z * 0.28, Z * 0.1, Z * 0.32); emoji(ctx, '🌼', Z * 0.28, Z * 0.12, Z * 0.3); }
  ctx.restore();
}

// 나무 상자(밀 수 있음)
function woodCrate(ctx, px, py, Z) {
  const s = Z * 0.9, x = px + (Z - s) / 2, y = py + Z * 0.05;
  ctx.fillStyle = '#6b4320'; ctx.fillRect(x, y + s * 0.2, s, s * 0.8);
  ctx.fillStyle = '#b07a3e'; ctx.fillRect(x, y, s, s * 0.78);
  ctx.strokeStyle = '#6b4320'; ctx.lineWidth = Math.max(2, Z * 0.04);
  ctx.strokeRect(x, y, s, s * 0.78);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s * 0.78); ctx.moveTo(x + s, y); ctx.lineTo(x, y + s * 0.78); ctx.stroke();
}

// 묻힌 돌: 반짝이는 자국
function buried(ctx, px, py, Z, now, noShadow) {
  if (!noShadow) {
    ctx.fillStyle = '#00000038';
    ctx.beginPath(); ctx.ellipse(px + Z / 2, py + Z * 0.6, Z * 0.3, Z * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const a = 0.5 + 0.5 * Math.sin(now * 4 + i * 2.1), r = Z * (0.05 + a * 0.05);
    const x = px + Z * (0.3 + i * 0.2), y = py + Z * (0.52 + (i % 2) * 0.1);
    ctx.fillStyle = `rgba(255,240,180,${0.4 + a * 0.6})`;
    ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.5, y); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.5, y); ctx.fill();
  }
}

// ── 지역 그림(worldart.js): 그림이 있는 지역은 땅 무늬를 깔고 물체를 그림으로 세운다 ──
// 줄인 사본: 그림을 크게 줄여 그리면 거칠어져서(밉맵 없음) 절반씩 줄인 사본 중 알맞은 것을 쓴다
let mips = new WeakMap();
export function sized(img, px) {
  let l = mips.get(img);
  if (!l) mips.set(img, l = [img]);
  for (let i = 0; ; i++) {
    const cur = l[i];
    if (cur.width / 2 < px || cur.width < 48) return cur;
    if (!l[i + 1]) {
      if (l.failed) return cur;
      const c = document.createElement('canvas');
      c.width = Math.round(cur.width / 2); c.height = Math.round(cur.height / 2);
      const g = c.getContext('2d');
      // 캔버스 메모리가 모자라면(iOS) 줄인 사본 없이 지금 것을 그대로 줄여 그린다
      if (!g) { c.width = c.height = 0; l.failed = true; return cur; }
      g.imageSmoothingQuality = 'high';
      g.drawImage(cur, 0, 0, c.width, c.height);
      l[i + 1] = c;
    }
  }
}
let pats = new WeakMap();   // ctx → (그림 → 무늬)
function pattern(ctx, src) {
  let m = pats.get(ctx);
  if (!m) pats.set(ctx, m = new Map());
  if (!m.has(src)) m.set(src, ctx.createPattern(src, 'repeat'));
  return m.get(src);
}
// 땅 무늬로 사각형을 채운다. 무늬는 지도 (0,0)에 맞춰 깔려서 칸이 달라도 이어진다
export function texRect(ctx, t, ox, oy, Z, dpr, x, y, w, h) {
  const src = sized(t.img, t.tile * Z * dpr), k = t.tile * Z / src.width;
  ctx.save();
  try {
    ctx.translate(ox, oy); ctx.scale(k, k);
    ctx.fillStyle = pattern(ctx, src);
    ctx.fillRect((x - ox) / k, (y - oy) / k, w / k, h / k);
  } finally { ctx.restore(); }
}
// 딱 맞는 크기 사본: 같은 크기를 두 프레임 이어 그리면 그 크기로 한 번 줄여 두고, 그다음부터는 늘리지 않고 붙인다
// (회전·확대 중이거나 날아오르며 크기가 바뀌는 동안은 줄인 사본을 늘려 그린다)
// 줌이 움직이는 동안(날아오르기·내려앉기, settled=false)은 새로 만들지 않는다: 크기가 프레임마다 바뀌어 사본이 수백 개 생긴다.
// 모두 합쳐 EXACT_BUDGET까지만 들고, 넘으면 오래 안 쓴 것부터 버린다(이번 프레임에 쓴 것은 안 버리고, 자리가 없으면 안 만든다).
// 버린 사본은 크기를 바로 0으로(iOS는 GC 때까지 캔버스 메모리를 안 돌려준다)
const EXACT_BUDGET = 24 * 1024 * 1024;
let tick = 0, settled = true, exactBytes = 0, exactOffUntil = 0, exactMade = 0;
const exact = new WeakMap();   // 그림 → { map: 'w,h,뒤집기' → 캔버스, seen: 크기 → 마지막으로 요청한 프레임 }
const exactLru = new Map();    // 사본 캔버스 → [그 그림의 map, 키]. 앞쪽일수록 오래 안 쓴 것
function dropExact(c) {
  const [map, key] = exactLru.get(c);
  exactLru.delete(c); map.delete(key);
  exactBytes -= c.width * c.height * 4;
  c.width = c.height = 0;
}
function exactCopy(img, w, h, flip) {
  let e = exact.get(img);
  if (!e) exact.set(img, e = { map: new Map(), seen: new Map() });
  const key = w + ',' + h + (flip ? 'f' : '');
  let c = e.map.get(key);
  if (c) {
    if (c.used !== tick) { c.used = tick; exactLru.delete(c); exactLru.set(c, [e.map, key]); }   // 맨 뒤로(방금 씀)
    return c;
  }
  if (!settled || tick < exactOffUntil) return null;
  const at = e.seen.get(key);
  if (at !== tick) {
    if (e.seen.size > 16) e.seen.clear();
    e.seen.set(key, tick);
  }
  if (at !== tick - 1) return null;
  const bytes = w * h * 4;
  if (bytes > EXACT_BUDGET / 4) return null;   // 아주 큰 것은 사본 없이
  // 그림당 8벌(뒤집기 × 높이 3가지가 다 들어가게). 넘으면 그 그림의 가장 먼저 만든 것을 버린다
  if (e.map.size >= 8) {
    const old = e.map.values().next().value;
    if (old.used === tick) return null;
    dropExact(old);
  }
  for (const old of exactLru.keys()) {
    if (exactBytes + bytes <= EXACT_BUDGET || old.used === tick) break;
    dropExact(old);
  }
  if (exactBytes + bytes > EXACT_BUDGET) return null;
  c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  // 캔버스 메모리가 모자라면(iOS) 5초쯤 사본을 만들지 않고 줄인 그림을 늘려 그린다
  if (!g) { c.width = c.height = 0; exactOffUntil = tick + 300; return null; }
  g.imageSmoothingQuality = 'high';
  if (flip) { g.translate(w, 0); g.scale(-1, 1); }
  g.drawImage(sized(img, w), 0, 0, w, h);
  c.used = tick;
  e.map.set(key, c); exactLru.set(c, [e.map, key]);
  exactBytes += bytes; exactMade++;
  return c;
}
// 그림을 바닥 가운데(cx, by)에 세운다. w: 폭(px)
export function stand(ctx, img, cx, by, w, dpr, flip, hk = 1) {
  const h = w * img.height / img.width * hk;
  const m = ctx.getTransform && ctx.getTransform();
  if (m && !m.b && !m.c && m.d > 0) {   // 회전 없음: 기기 픽셀로 바꿔 딱 맞는 사본을 쓴다
    let X = m.a * (cx - w / 2) + m.e, Wd = m.a * w, f = !!flip;
    if (Wd < 0) { X += Wd; Wd = -Wd; f = !f; }
    const Y = m.d * (by - h) + m.f, c = Wd >= 2 && exactCopy(img, Math.round(Wd), Math.round(m.d * h), f);
    if (c) {
      ctx.save();
      try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, Math.round(X), Math.round(Y)); }
      finally { ctx.restore(); }
      return;
    }
  }
  const src = sized(img, w * dpr);
  if (!flip) { ctx.drawImage(src, cx - w / 2, by - h, w, h); return; }
  ctx.save();
  try { ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.drawImage(src, -w / 2, by - h, w, h); }
  finally { ctx.restore(); }
}
const spriteAt = (ctx, sp, px, py, Z, dpr, flip, hk) => stand(ctx, sp.img, px + Z / 2, py + sp.foot * Z, sp.w * Z, dpr, flip, hk);
// 줄지어 선 막힘 칸(절벽·바위)이 벽돌처럼 똑같아 보이지 않게: 칸마다 좌우 뒤집기, 높이 3가지, 옆으로 살짝 비키기
const VARY = { '#': [0.84, 1, 1.16], r: [0.92, 1, 1.08], b: [0.94, 1, 1.06] };
function blockArt(ctx, t, sp, x, y, px, py, Z, dpr) {
  const v = VARY[t], hv = hash(x * 1.31 + 5, y * 2.17), flip = hash(x, y) > 0.5;
  const hk = v ? v[Math.floor(hv * 3) % 3] : 1, dx = v ? (hash(x * 0.7, y * 1.9 + 3) - 0.5) * Z * 0.12 : 0;
  spriteAt(ctx, sp, px + dx, py, Z, dpr, flip, hk);
}
function shadow(ctx, cx, cy, rx, ry, a = 0.3) {
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
// 가장자리가 스러지는 그늘(방의 볼거리·장식·로봇). 색을 한 번 만들어 두는 둥근 빛을 어둡게 쓴다
const softShadow = (ctx, cx, cy, rx, ry, a) => {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(1, ry / rx);
  glowDot(ctx, '16,8,14', 0, 0, rx, a);
  ctx.restore();
};

// 지역마다 한 번: 칸별 땅 무늬(keys), 칸마다 바탕 무늬(base)와 겹칠 무늬(mix), 무늬별 부드러운 가림판(mask).
// 만들다 실패하면 null(그 지역은 도형으로)
const ART_RETRY = 120;   // 준비하다 실패하면(캔버스 메모리) 이만큼(프레임) 쉬었다 다시 해 본다. 실패할 때마다 두 배
let artCache = new WeakMap();
function artPrep(region, A) {
  const c = artCache.get(A);
  if (c && c.region === region && (c.G || tick < c.again)) return c.G;
  const wait = c && c.region === region ? Math.min(c.wait * 2, 3600) : ART_RETRY;
  let G = null;
  try {
    if (A.skins && !A.water) return (G = roomPrep(region, A));   // 방은 못 온 땅 무늬를 단색으로 채운다
    if (!A.ground[A.base]) throw new Error('지역 그림: 기본 땅 무늬가 없음');
    const areaAt = (x, y) => (region.areas || []).find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
    // 땅 무늬 경계는 칸당 MP점으로(매끈하게 구불구불). keys: 칸 가운데의 무늬(장식 고르기용)
    const town = A.water && townPrep(region, A);   // 마을: 강·담·옥상 모양은 townground.js
    const gm = town ? sandBanks(groundMap(townFields(region), A, MP), town.plan, MP) : groundMap(region, A, MP);
    const keys = region.map.map((row, y) => [...row].map((_, x) => gm.names[gm.at[(y * MP + MP / 2) * gm.w + x * MP + MP / 2]]));
    const themes = region.map.map((row, y) => [...row].map((_, x) => (areaAt(x, y) || {}).theme));
    // 구덩이: 이어진 것은 둥근 테두리의 깊은 분지로(모양을 한 번 계산), 홀로 있는 것은 구덩이 그림으로
    const pits = town ? { holes: [], lone: [] } : pitShapes(region.map, undefined, ...(A.pitRound || []));
    for (const h of pits.holes) {
      h.key = themes[h.cells[0][1]][h.cells[0][0]];
      if (A.pit) Object.assign(h, chasmPrep(h, A));   // 심해 해구
      else {
        h.pebbles = floorPebbles(h, PIT_WALL, PIT_LIP);
        const art = (A.rimRocks || []).map(n => A.sprite[n]).filter(Boolean);
        h.rim = art.length ? cornerRocks(h).map(([x, y, w, k, flip]) => [art[k % art.length].img, x, y, w, flip]) : [];
      }
    }
    if (town) for (const k of town.plan.deck.keys()) { const [x, y] = k.split(','); keys[y][x] = 'roof'; }
    G = { town, themes, decor: decorPlan(region, A, keys, town ? town.plan.shore : pits.holes), decals: (region.decals || []).filter(d => A.sprite[d.kind]), keys, ...blendPlan(gm), ...pits };
  } catch (err) { console.error(err); } finally { artCache.set(A, { region, G, wait, again: tick + wait }); }
  return G;
}
// 방(식당): 칸마다 무늬 하나. 벽·조리대 모양은 roomdraw.js
function roomPrep(region, A) {
  const at = (x, y) => (region.areas || []).find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  const want = { [A.base]: THEME[A.base] };
  for (const a of region.areas || []) want[a.theme] = THEME[a.theme] || THEME[A.base];
  A.ground = roomGround(A.ground, want);
  const keys = region.map.map((row, y) => [...row].map((_, x) => (at(x, y) || {}).theme || A.base)), room = roomPlan(region, A);
  return { themes: keys, keys, base: keys, mix: keys.map(l => l.map(() => [])), mask: {}, holes: [], lone: [], decor: decorPlan(region, A, keys),
    decals: (region.decals || []).filter(d => A.sprite[d.kind]), room, skins: roomSkins(A), shade: roomShadow(room, keys[0].length, keys.length), region };
}

// 빈 칸의 작은 장식: 물건·놀거리·기지 자리는 비워 두고 세 칸에 하나쯤(decorRate). 칸 → [그림, 가운데 x, 바닥 y(칸), 폭(칸), 뒤집기, 납작한가]
export function decorPlan(region, A, keys, holes = []) {
  const out = new Map();
  if (!A.decor) return out;
  const rate = A.decorRate || 0.3;
  const used = new Set(prep(region).covered);
  for (const o of [...region.items, ...region.boxes, ...region.toys, ...region.fun, ...(region.life || [])]) used.add(`${o.x},${o.y}`);
  // 큰 바닥 장식(소금 땅·푸른 모래) 위에는 겹쳐 놓지 않는다
  const onDecal = (x, y) => (region.decals || []).some(d => Math.hypot(x + 0.5 - d.x, y + 0.5 - d.y) < d.w / 2 + 0.3);
  // 붉은 샘플 둘레 두 칸은 비워 둔다(붉은 자갈과 헷갈리지 않게)
  for (const o of region.items) if (o.type === 'sample') for (let y = o.y - 2; y <= o.y + 2; y++) for (let x = o.x - 2; x <= o.x + 2; x++) used.add(`${x},${y}`);
  // 마을: 다리 위, 이웃 앞, 깜짝 사건 자리, 엘리베이터 앞은 비워 둔다
  for (const [x, y, w, h] of region.bridges || []) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) used.add(`${i},${j}`);
  for (const h of region.homes || []) for (const d of [-1, 0, 1]) used.add(`${h.host[0] + d},${h.host[1] + 1}`);
  for (const e of Object.values(region.events || {})) for (const p of [e.at, e.to, e.tree, e.bell]) if (p) for (const d of [0, 1]) used.add(`${p[0]},${p[1] + d}`);
  for (const l of region.links || []) used.add(l.from.join());
  if (region.road) for (let x = Math.floor(region.road.pts[0][0]); x <= region.road.pts[1][0]; x++) used.add(`${x},${Math.floor(region.road.pts[0][1])}`);
  for (const z of Object.values(region.zones)) for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) used.add(`${x},${y}`);
  region.map.forEach((row, y) => [...row].forEach((t, x) => {
    const list = (A.decor[keys[y][x]] || []).filter(([n]) => A.sprite[n]), h = hash(x * 2.7 + 1, y * 3.3);
    if (t !== '.' || used.has(`${x},${y}`) || h > rate || !list.length || onDecal(x, y)) return;
    const [name, w, flat] = list[Math.floor(h / rate * list.length) % list.length];
    const px = x + 0.25 + 0.5 * hash(x, y * 1.7), py = y + 0.45 + 0.45 * hash(x * 1.9, y), s = w * (0.85 + 0.3 * hash(y, x));
    // 둥근 구덩이 가장자리에 걸치면(벽이나 허공에 떠 보인다) 놓지 않는다
    if (holes.some(o => [-0.75, 0, 0.75].some(u => [-0.75, 0, 0.6].some(v => inLoops(o.loops, px + u * s, py + v * s))))) return;
    out.set(y * 4096 + x, [A.sprite[name].img, px, py, s, hash(x + 7, y) > 0.5, flat]);
  }));
  return out;
}

// 경계 섞기: 무늬 경계 양쪽 반 칸씩(한 칸 너비)에 걸쳐 이웃 무늬가 부드럽게 섞인다.
// 칸마다 바탕 = 칸과 그 둘레(5px)에 있는 무늬 중 순서가 가장 앞선 것, 겹칠 무늬 = 나머지.
// 무늬마다 자리(groundMap)를 흐리게 한 가림판(mask, 칸당 MP px)을 한 번 만들어 두고, 그릴 때는
// 무늬별로 [무늬 × 가림판]을 작은 캔버스에서 한 번에 합쳐 붙인다(무늬당 그리기 3번, 픽셀 읽기 없음).
// 이 섞기는 땅 조각을 처음 그릴 때만 한다(아래 땅 조각 기억).
// 바탕 무늬 위에 같은 무늬를 겹치면 그대로라서, 이웃 칸과 같은 식이 되어 경계에 줄이 안 생긴다
const MP = 8;
// 세 무늬가 만나는 곳에서 맨 아래 무늬가 줄로 비치지 않게, 무늬마다 자기와 아래 무늬들 가운데의 몫으로 겹친다(둘만 만나면 그대로)
function blendPlan({ w, h, names, at }) {
  const H = h / MP, W = w / MP, R = 5;   // R: 아래에서 흐리는 폭(2px 두 번) + 늘려 그릴 때 1px
  const base = [], mix = [], used = new Set(), here = new Set(at);
  for (let y = 0; y < H; y++) {
    base.push([]); mix.push([]);
    for (let x = 0; x < W; x++) {
      const near = new Set();
      for (let j = Math.max(0, y * MP - R); j < Math.min(h, (y + 1) * MP + R); j++) for (let i = Math.max(0, x * MP - R); i < Math.min(w, (x + 1) * MP + R); i++) near.add(at[j * w + i]);
      const ks = [...near].sort((a, b) => a - b).map(k => names[k]);
      base[y].push(ks[0]);
      mix[y].push(ks.slice(1));
      ks.slice(1).forEach(k => used.add(k));
    }
  }
  // 가림판: 무늬 자리 = 1, 나머지 0을 흐린 뒤, 잔물결로 경계를 살짝 들쭉날쭉하게 자르고 다시 살짝 흐린다(바람에 쌓인 모래처럼)
  const mask = {}, wave = ripple(w, h, 0), below = new Float32Array(w * h);   // below: 지금까지(아래 무늬들)의 몫 합
  names.forEach((k, n) => {
    if (!here.has(n)) return;
    let a = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = at[i] === n ? 1 : 0;
    a = boxBlur(a, w, h, MP / 4);
    for (let i = 0; i < a.length; i++) { below[i] += a[i]; a[i] = a[i] < 1e-4 ? 0 : a[i] / below[i]; }
    if (!used.has(k)) return;
    for (let i = 0; i < a.length; i++) a[i] = Math.max(0, Math.min(1, (a[i] - 0.5 + 0.42 * wave[i]) * 2.4 + 0.5));
    a = boxBlur(a, w, h, MP / 4);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    if (!g) { c.width = c.height = 0; throw new Error('경계 가림판 캔버스를 못 만듦(메모리)'); }   // artPrep가 받아 도형으로
    const img = g.createImageData(w, h);
    for (let i = 0; i < a.length; i++) img.data[i * 4 + 3] = Math.round(a[i] * 255);
    g.putImageData(img, 0, 0);
    mask[k] = c;
  });
  return { base, mix, mask };
}
// 잔물결: -1~1, 6px(3/4칸)마다 정한 값을 부드럽게 이은 것 + 그 절반 크기. 늘 같은 모양(칸 위치로 정함)
function ripple(w, h, seed) {
  const out = new Float32Array(w * h);
  const sm = t => t * t * (3 - 2 * t);
  for (const [step, amp] of [[6, 0.7], [3, 0.3]]) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gx = Math.floor(x / step), gy = Math.floor(y / step), fx = sm(x / step - gx), fy = sm(y / step - gy);
      const v = (i, j) => hash(i * 1.7 + step + seed, j * 2.3 - step) * 2 - 1;
      const top = v(gx, gy) * (1 - fx) + v(gx + 1, gy) * fx, bot = v(gx, gy + 1) * (1 - fx) + v(gx + 1, gy + 1) * fx;
      out[y * w + x] += amp * (top * (1 - fy) + bot * fy);
    }
  }
  return out;
}
// 무늬 하나를 가림판만큼 겹친다(땅 조각 캔버스에). 그 무늬를 겹칠 칸들의 둘레 사각형(칸 r)만 다룬다
let scratch = null;
function blendKey(ctx, G, A, key, r, sx, sy, Z, ox, oy, dpr) {
  const cv = ctx.canvas;
  if (!scratch) scratch = document.createElement('canvas');
  if (scratch.width < cv.width || scratch.height < cv.height) {   // 커지기만 한다(크기를 바꾸면 새로 만드는 셈이라)
    scratch.width = Math.max(scratch.width, cv.width); scratch.height = Math.max(scratch.height, cv.height);
  }
  const g = scratch.getContext('2d');
  // 캔버스 메모리가 모자라면(iOS) 경계 섞기만 건너뛴다(다음에 다시 만들어 본다)
  if (!g) { scratch.width = scratch.height = 0; scratch = null; return; }
  const X = sx(r.x0), Y = sy(r.y0), Wd = (r.x1 - r.x0 + 1) * Z, Hd = (r.y1 - r.y0 + 1) * Z;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.globalCompositeOperation = 'source-over';
  texRect(g, A.ground[key], ox, oy, Z, dpr, X, Y, Wd, Hd);   // 무늬는 불투명이라 칠한 곳은 새로 덮인다
  g.globalCompositeOperation = 'destination-in';             // 가림판 밖(사각형 밖 포함)은 지워진다
  g.drawImage(G.mask[key], r.x0 * MP, r.y0 * MP, (r.x1 - r.x0 + 1) * MP, (r.y1 - r.y0 + 1) * MP, X, Y, Wd, Hd);
  g.globalCompositeOperation = 'source-over';
  // 같은 크기 캔버스라 기기 픽셀 그대로 옮긴다
  const bx = Math.max(0, Math.floor(X * dpr)), by = Math.max(0, Math.floor(Y * dpr));
  const bw = Math.min(cv.width, Math.ceil((X + Wd) * dpr)) - bx, bh = Math.min(cv.height, Math.ceil((Y + Hd) * dpr)) - by;
  if (bw <= 0 || bh <= 0) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(scratch, bx, by, bw, bh, bx, by, bw, bh);
  ctx.restore();
}

// 움직이지 않는 땅(무늬·경계 섞기·구덩이)을 칸 r 범위만 그린다. 같은 바탕 무늬가 이어지는 칸은 한 번에 채운다
function groundLayer(ctx, s, G, A, r, sx, sy, Z, ox, oy, dpr) {
  const { x0, x1, y0, y1 } = r;
  for (let y = y0; y <= y1; y++) {
    for (let xs = x0; xs <= x1;) {
      const k = G.base[y][xs];
      let xe = xs;
      while (xe < x1 && G.base[y][xe + 1] === k) xe++;
      texRect(ctx, A.ground[k], ox, oy, Z, dpr, sx(xs), sy(y), (xe - xs + 1) * Z + 1, Z + 1);
      xs = xe + 1;
    }
  }
  // 경계 섞기: 겹칠 무늬마다 그 무늬를 겹칠 칸들의 둘레 사각형을 구해 한 번에
  const box = {};
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    for (const k of G.mix[y][x]) {
      const b = box[k];
      if (!b) box[k] = { x0: x, x1: x, y0: y, y1: y };
      else { b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y1 = y; }
    }
  }
  // 사각형을 한 칸 넓힌다: 사각형 가장자리 반투명 픽셀이 경계 줄로 보이지 않게(넓힌 칸에서는 겹쳐도 그대로)
  const H = G.base.length, W = G.base[0].length;
  for (const k of Object.keys(G.mask)) {
    const b = box[k];
    if (b) blendKey(ctx, G, A, k, { x0: Math.max(0, b.x0 - 1), x1: Math.min(W - 1, b.x1 + 1), y0: Math.max(0, b.y0 - 1), y1: Math.min(H - 1, b.y1 + 1) }, sx, sy, Z, ox, oy, dpr);
  }
  if (G.room) roomFloor(ctx, G.room, G.region, A, r, sx, sy, Z);
  if (G.town) townFloor(ctx, G.town, A, r, sx, sy, Z, ox, oy, dpr);
  for (const d of G.decals) decal(ctx, d, A.sprite[d.kind].img, r, sx, sy, Z, dpr);
  for (const h of G.holes) {
    const [hx0, hy0, hx1, hy1] = h.box;
    if (hx1 >= x0 && hx0 <= x1 + 1 && hy1 >= y0 && hy0 <= y1 + 1) (h.relief ? chasmArt : holeArt)(ctx, h, A, sx, sy, Z, ox, oy, dpr);
  }
  for (const [x, y] of G.lone) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && A.sprite.p) spriteAt(ctx, A.sprite.p, sx(x), sy(y), Z, dpr);
  }
  if (G.decor.size) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = G.decor.get(y * 4096 + x);
    if (d) prop(ctx, sized(d[0], d[3] * Z * dpr), sx(d[1]), sy(d[2]), d[3] * Z, d[4], d[5] ? 0 : 0.25);
  }
  if (G.town) townWalls(ctx, G.town, A, r, sx, sy, Z, ox, oy, dpr);
  if (G.room) {
    roomWalls(ctx, G.room, G.skins, G.shade, r, sx, sy, Z, ox, oy, dpr);
  }
}
// 바닥에 납작하게 깔린 장식(착륙장·바퀴 자국·소금 땅): 땅 조각에 한 번 그려 둔다. 칸 범위 r 밖이면 건너뛴다
function decal(ctx, d, img, r, sx, sy, Z, dpr) {
  const h = d.w * img.height / img.width, R = Math.hypot(d.w, h) / 2;
  if (d.x + R < r.x0 || d.x - R > r.x1 + 1 || d.y + R < r.y0 || d.y - R > r.y1 + 1) return;
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = d.a || 1;
  ctx.translate(sx(d.x), sy(d.y)); ctx.rotate(d.rot || 0);
  ctx.drawImage(sized(img, d.w * Z * dpr), -d.w * Z / 2, -h * Z / 2, d.w * Z, h * Z);
  ctx.restore();
}
// 땅에 붙은 작은 물체(땅 조각에 한 번 그려 둔다): 바닥 가운데 (px, py), 폭 w
function prop(ctx, img, px, py, w, flip, dim) {
  const h = w * img.height / img.width;
  if (dim) shadow(ctx, px, py - w * 0.06, w * 0.52, w * 0.16, dim);
  ctx.save();
  ctx.translate(px, py); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
}

// 땅 조각 기억: 지도를 CH×CH 칸 조각으로 나눠 기기 해상도로 한 번 그려 두고, 매 프레임은 조각을 그대로 붙인다
// (무늬 늘리기·섞기는 비싸서 아이패드에서 매 프레임 하면 느리다). 어떤 조각을 들고 있을지는 groundcache.js가 정한다.
// 날아올라 화면이 멀어질 때(zoom<1)만 조각을 줄여 붙인다.
// 예산 56MB: 12.9형 아이패드 가로(칸 292px, 조각 585px = 1.37MB)에서 보이는 조각만 최대 30개 = 41MB라
// 그보다 작게는 못 잡는다. 남는 15MB로 가는 쪽 둘레를 미리 만든다. iOS 사파리 캔버스 한도(224~384MB)의 1/4 아래
const broken = new Set();   // 그림 땅을 그리다 실패한 지역(그 뒤로는 도형. 월드를 떠나면 잊고 다음에 다시 그림으로)
// 땅 조각 캔버스를 못 만들면(iOS 캔버스 메모리) 조각 없이 화면에 바로 그리다가, until 프레임이 되면 다시 만들어 본다(실패할 때마다 두 배로 쉰다)
const NO_CHUNK = 60, noChunk = { until: 0, wait: NO_CHUNK };
const CH = 2, CHUNK_BUDGET = 56 * 1024 * 1024;
let chunks = null;
// 버린 조각 캔버스는 4개까지 다시 쓴다(새 캔버스를 자꾸 만들고 버리면 메모리 정리 때문에 가끔 크게 끊긴다).
// 나머지는 iOS가 GC 때까지 메모리를 안 돌려주므로 크기를 바로 0으로
const pool = [];
const dropChunk = c => { if (pool.length < 4 && c.width) pool.push(c); else c.width = c.height = 0; };
// 월드를 떠날 때(world.js stop) 조각과 섞기용 캔버스를 모두 돌려준다
export function releaseWorldArt() {
  freeCanvases();
  broken.clear();
  noChunk.until = 0; noChunk.wait = NO_CHUNK;
}
// 앱을 가렸다 돌아오면 iOS가 캔버스 속 그림을 지워 버렸을 수 있다: 만들어 둔 사본을 모두 버리고 원래 그림에서 다시 만든다
export function renewWorldArt() {
  releaseWorldArt();
  mips = new WeakMap(); pats = new WeakMap(); artCache = new WeakMap();
  glowArt = new WeakMap(); lights.clear();
}
function freeCanvases() {
  if (chunks) clearChunks(chunks, dropChunk);
  chunks = null;
  for (const c of pool) c.width = c.height = 0;
  pool.length = 0;
  if (scratch) { scratch.width = scratch.height = 0; scratch = null; }
  for (const c of [...exactLru.keys()]) dropExact(c);   // 딱 맞는 크기 사본도
}
// 테스트용 기록: 지금까지 만든 땅 조각 수(그중 보이는 조각을 그 프레임에 만든 수), 딱 맞는 크기 사본
let chunkBuilds = 0, chunkSync = 0;
export const _artStats = () => ({ chunkBuilds, chunkSync, exactLive: exactLru.size, exactMB: exactBytes / 1048576, exactMade });
function makeChunk(cache, s, G, A, i, j) {
  chunkBuilds++;
  const zd = cache.zd, H = G.base.length, W = G.base[0].length;
  const px0 = Math.floor(i * CH * zd), py0 = Math.floor(j * CH * zd);
  const w = Math.floor(Math.min(W, (i + 1) * CH) * zd) - px0 + 1, h = Math.floor(Math.min(H, (j + 1) * CH) * zd) - py0 + 1;
  const c = pool.pop() || document.createElement('canvas');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); }
  c.px0 = px0; c.py0 = py0; c.bytes = w * h * 4;
  if (!g) { dropChunk(c); throw new Error('땅 조각 캔버스를 못 만듦(메모리)'); }
  // 조각 테두리가 칸 경계와 딱 맞지 않아서(기기 px 반올림) 둘레 한 칸까지 그린다. 캔버스 밖은 잘려서 거의 공짜
  const r = { x0: Math.max(0, i * CH - 1), x1: Math.min(W, (i + 1) * CH + 1) - 1, y0: Math.max(0, j * CH - 1), y1: Math.min(H, (j + 1) * CH + 1) - 1 };
  groundLayer(g, s, G, A, r, x => x * zd - px0, y => y * zd - py0, zd, -px0, -py0, 1);
  return c;
}
// zd: 줌 1일 때 칸 크기(기기 px) = v.T × dpr. Z / zoom × dpr로 다시 계산하면 줌이 움직이는 동안 소수 오차로
// 값이 프레임마다 살짝 달라져 조각을 모두 버리고 다시 만든다(날아오를 때마다 끊김). 그래서 그대로 받는다.
// 줌이 움직이는 동안은 조각을 다시 만들지 않고 늘이거나 줄여 붙인다(blit)
function groundArt(ctx, s, G, A, r, sx, sy, Z, ox, oy, dpr, zoom, vw, vh, water, now, zd) {
  if (!chunks || chunks.G !== G || chunks.zd !== zd) {
    if (chunks) clearChunks(chunks, dropChunk);
    chunks = Object.assign(newChunkCache(CHUNK_BUDGET), { G, zd });
  }
  const cache = chunks, H = G.base.length, W = G.base[0].length;
  // 화면에 실제로 보이는 칸만(r은 세운 물체용 여유가 더 있다)
  const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
  const view = cache.view || (cache.view = {});
  view.i0 = Math.floor(cl(Math.floor(-ox / Z), W) / CH); view.i1 = Math.floor(cl(Math.floor((vw - ox) / Z), W) / CH);
  view.j0 = Math.floor(cl(Math.floor(-oy / Z), H) / CH); view.j1 = Math.floor(cl(Math.floor((vh - oy) / Z), H) / CH);
  view.cx = (vw / 2 - ox) / Z / CH; view.cy = (vh / 2 - oy) / Z / CH;
  const X0 = ox * dpr, Y0 = oy * dpr, one = Math.abs(zoom - 1) < 1e-4;
  cache.blit = one
    ? c => ctx.drawImage(c, Math.round(X0) + c.px0, Math.round(Y0) + c.py0)   // 늘리지 않고 그대로(빠름)
    : c => ctx.drawImage(c, X0 + c.px0 * zoom, Y0 + c.py0 * zoom, c.width * zoom, c.height * zoom);
  if (!cache.make) cache.make = (i, j) => makeChunk(cache, cache.s, cache.G, cache.A, i, j);
  cache.s = s; cache.A = A;
  // 조각을 못 만들어도(메모리 부족 등) 변환은 꼭 되돌린다. 못 만들면 들고 있던 것을 모두 놓고 화면에 바로 그린다(느려도 그림은 그대로)
  let direct = tick < noChunk.until;
  if (!direct) {
    if (noChunk.until) { noChunk.until = 0; if (scratch) { scratch.width = scratch.height = 0; scratch = null; } }   // 바로 그리며 커진 섞기 캔버스부터 돌려준다
    ctx.save();
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      chunkFrame(cache, view, Math.ceil(W / CH), Math.ceil(H / CH), cache.make, dropChunk, cache.blit);
      chunkSync += cache.sync;
    } catch (err) {
      console.warn(err);
      direct = true;
      noChunk.until = tick + noChunk.wait; noChunk.wait = Math.min(noChunk.wait * 2, 960);
    } finally {
      ctx.restore();
    }
    if (direct) freeCanvases();
  }
  if (direct) groundLayer(ctx, s, G, A, r, sx, sy, Z, ox, oy, dpr);
  // 매 프레임 바뀌는 땅: 물결, 기름때(물로 닦으면 사라짐)
  if (G.town) townFlow(ctx, G.town, r, sx, sy, Z, now);
  for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) {
    const t = s.tiles[y][x];
    if (t === 'x' && A.sprite.x) spriteAt(ctx, A.sprite.x, sx(x), sy(y), Z, dpr);
    else if (t === 'w' && !G.town) ground(ctx, t, '#2f7fd0', x, y, sx(x), sy(y), Z, water, now);
  }
}

// 구덩이 분지(이어진 구덩이, 화성 크레이터 고리): 위에서 비스듬히 내려다본 깊은 구덩이.
//  - 둘레는 pitshape.js가 만든 둥글고 살짝 울퉁불퉁한 고리. 바깥 땅에 부드러운 그늘
//  - 먼 쪽(위) 안벽: 땅 무늬가 아래로 내려갈수록 어두워진다(구덩이 모양을 아래로 조금씩 밀어 겹쳐 칠해서 테두리를 따라간다)
//  - 바닥: 벽 아래로 조금 밝은 흙먼지 바닥 + 작은 자갈. 벽과 바닥 사이는 어둡게(그늘)
//  - 옆벽: 좁게 어둡게. 앞쪽(아래) 턱: 밝은 턱 줄 + 턱 밑 그늘
// 그리기는 땅 조각을 만들 때만 한다(매 프레임 아님)
const PIT_WALL = 0.7, PIT_LIP = 0.22;
function holePath(ctx, h, sx, sy, dx, dy) {
  for (const L of h.loops) {
    ctx.moveTo(sx(L[0] + dx), sy(L[1] + dy));
    for (let i = 2; i < L.length; i += 2) ctx.lineTo(sx(L[i] + dx), sy(L[i + 1] + dy));
    ctx.closePath();
  }
}
// 구덩이 안에서, 구덩이를 (dx, dy)만큼 민 모양 밖인 띠(짝홀 규칙). 고리 안으로 잘라 둔 상태에서 부른다
function holeBand(ctx, h, sx, sy, dx, dy, style) {
  ctx.beginPath(); holePath(ctx, h, sx, sy, 0, 0); holePath(ctx, h, sx, sy, dx, dy);
  ctx.fillStyle = style; ctx.fill('evenodd');
}
// 둘레 줄을 방향별로: 바깥(땅 쪽) 방향의 세로 성분 ny가 범위 안인 토막만
function rimStroke(ctx, h, sx, sy, lo, hi, style, lw) {
  ctx.beginPath();
  for (const L of h.loops) {
    const n = L.length;
    for (let i = 0; i < n; i += 2) {
      const ax = L[i], ay = L[i + 1], bx = L[(i + 2) % n], by = L[(i + 3) % n];
      const len = Math.hypot(bx - ax, by - ay) || 1, ny = -(bx - ax) / len;
      if (ny < lo || ny > hi) continue;
      ctx.moveTo(sx(ax), sy(ay)); ctx.lineTo(sx(bx), sy(by));
    }
  }
  ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.stroke();
}
function holeArt(ctx, h, A, sx, sy, Z, ox, oy, dpr) {
  const t = A.ground[h.key] || A.ground[A.base];
  const [bx0, by0, bx1, by1] = h.box, X = sx(bx0), Y = sy(by0), Wd = (bx1 - bx0) * Z, Hd = (by1 - by0) * Z;
  ctx.save();
  ctx.lineJoin = 'round';
  // 바깥 땅에 부드러운 그늘(테두리가 칼같이 보이지 않게)
  ctx.beginPath(); holePath(ctx, h, sx, sy, 0, 0);
  ctx.strokeStyle = 'rgba(40,16,6,0.14)'; ctx.lineWidth = Z * 0.34; ctx.stroke();
  ctx.strokeStyle = 'rgba(40,16,6,0.18)'; ctx.lineWidth = Z * 0.16; ctx.stroke();
  // 여기부터 구덩이 안만
  ctx.beginPath(); holePath(ctx, h, sx, sy, 0, 0); ctx.clip('evenodd');
  // 안벽 재료: 땅 무늬를 조금 그늘지게
  texRect(ctx, t, ox, oy, Z, dpr, X, Y, Wd, Hd);
  ctx.fillStyle = 'rgba(70,28,10,0.12)'; ctx.fillRect(X, Y, Wd, Hd);
  // 먼 쪽 안벽: 아래로 갈수록 어둡게(밀어 겹칠수록 진해진다)
  const N = 14;
  ctx.fillStyle = 'rgba(16,6,2,0.12)';
  for (let i = 1; i <= N; i++) { ctx.beginPath(); holePath(ctx, h, sx, sy, 0, PIT_WALL * i / N); ctx.fill(); }
  // 바닥: 벽 아래로 조금 밝은 흙먼지
  ctx.save();
  ctx.beginPath(); holePath(ctx, h, sx, sy, 0, PIT_WALL); ctx.clip();
  texRect(ctx, t, ox, oy, Z, dpr, X, Y, Wd, Hd);
  ctx.fillStyle = 'rgba(46,22,12,0.58)'; ctx.fillRect(X, Y, Wd, Hd);
  // 벽 밑 그늘(바닥 쪽으로 번진다)
  holeBand(ctx, h, sx, sy, 0, PIT_WALL + 0.1, 'rgba(20,8,3,0.35)');
  holeBand(ctx, h, sx, sy, 0, PIT_WALL + 0.25, 'rgba(20,8,3,0.2)');
  // 작은 자갈(그늘 + 밝은 윗면)
  for (const [x, y, r] of h.pebbles) {
    const px = sx(x), py = sy(y), R = r * Z;
    ctx.fillStyle = 'rgba(20,8,3,0.35)';
    ctx.beginPath(); ctx.ellipse(px + R * 0.25, py + R * 0.45, R * 1.1, R * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgb(112,62,40)';
    ctx.beginPath(); ctx.ellipse(px, py, R, R * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(225,160,120,0.55)';
    ctx.beginPath(); ctx.ellipse(px - R * 0.25, py - R * 0.25, R * 0.45, R * 0.28, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // 옆벽: 왼쪽·오른쪽 가장자리를 좁게 어둡게
  for (const d of [0.07, 0.15, 0.26]) {
    holeBand(ctx, h, sx, sy, d, 0, 'rgba(18,7,3,0.22)');
    holeBand(ctx, h, sx, sy, -d, 0, 'rgba(18,7,3,0.22)');
  }
  // 앞쪽 턱 밑 그늘: 바닥이 턱에 가려 어둡다
  holeBand(ctx, h, sx, sy, 0, -0.1, 'rgba(14,5,2,0.4)');
  holeBand(ctx, h, sx, sy, 0, -PIT_LIP, 'rgba(14,5,2,0.3)');
  ctx.restore();
  // 테두리: 먼 쪽은 어두운 테두리, 앞쪽 턱은 밝게, 옆은 은은하게
  ctx.save();
  rimStroke(ctx, h, sx, sy, -1.01, -0.6, 'rgba(30,11,4,0.55)', Z * 0.045);
  rimStroke(ctx, h, sx, sy, -0.6, 0.7, 'rgba(30,11,4,0.4)', Z * 0.03);
  rimStroke(ctx, h, sx, sy, 0.7, 1.01, 'rgba(255,205,165,0.42)', Z * 0.032);
  ctx.restore();
  for (const [img, x, y, w, flip] of h.rim) prop(ctx, sized(img, w * Z * dpr), sx(x), sy(y), w * Z, flip, 0.35);   // 바깥 모서리의 바위 부스러기
}

// 깊은 바다 골짜기(A.pit이 있는 지역의 이어진 구덩이): pitshape.js가 셈한 깊이·빛(h.relief)을 땅 무늬 위에 입힌다.
// 층층이 깊어지고 왼쪽 위에서 빛이 온다. 가장자리 줄은 구덩이 안쪽으로만 살짝 밀어 그려 저절로 가늘어지게
function chasmArt(ctx, h, A, sx, sy, Z, ox, oy, dpr) {
  const [bx0, by0, bx1, by1] = h.box, X = sx(bx0), Y = sy(by0), Wd = (bx1 - bx0) * Z, Hd = (by1 - by0) * Z, { rock, shade } = A.pit;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath(); holePath(ctx, h, sx, sy, 0, 0);
  for (const w of [0.7, 0.42, 0.18]) { ctx.strokeStyle = `rgba(${shade},0.13)`; ctx.lineWidth = Z * w; ctx.stroke(); }   // 바깥 땅이 부드럽게 꺼진다
  ctx.beginPath(); holePath(ctx, h, sx, sy, 0, 0); ctx.clip('evenodd');
  texRect(ctx, A.ground[A.pit.wall] || A.ground[A.base], ox, oy, Z, dpr, X, Y, Wd, Hd);
  ctx.fillStyle = `rgba(${rock},0.3)`; ctx.fillRect(X, Y, Wd, Hd);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(h.relief, X, Y, Wd, Hd);
  for (const [d, c, w] of [[0.03, `rgba(${shade},0.6)`, 0.07], [-0.02, `rgba(${rock},0.75)`, 0.045]]) {
    ctx.beginPath(); holePath(ctx, h, sx, sy, d, d);
    ctx.strokeStyle = c; ctx.lineWidth = Z * w; ctx.stroke();
  }
  ctx.restore();
  // 절벽 가장자리와 안쪽 단에 늘어선 바위(깊을수록 어둡다). 캔버스 밖이면 건너뛴다
  const cw = ctx.canvas.width / dpr, ch = ctx.canvas.height / dpr;
  for (const [x, y, size, ring, kind, flip] of h.rocks) {
    const img = h.rockArt[kind % h.rockArt.length][ring], w = size * Z, hh = w * img.height / img.width, px = sx(x), py = sy(y);
    if (px + w < 0 || px - w > cw || py + w < 0 || py - hh > ch) continue;
    prop(ctx, sized(img, w * dpr), px, py, w, flip, 0.45);
  }
}
// 지역마다 한 번: 깊이·빛 그림, 바위 자리, 단마다 어둡게 물들인 바위 그림
function chasmPrep(h, A) {
  const r = pitRelief(h), { shade, rocks } = A.pit;
  const rockArt = (rocks || []).filter(n => A.sprite[n]).map(n => [0.12, 0.5, 0.74].map(k => {
    const img = A.sprite[n].img, c = document.createElement('canvas');
    c.width = Math.min(220, img.width); c.height = Math.round(c.width * img.height / img.width);
    const g = c.getContext('2d');
    if (!g) throw new Error('골짜기 캔버스를 못 만듦(메모리)');   // artPrep가 받아 도형으로
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(${shade},${k})`; g.fillRect(0, 0, c.width, c.height);
    return c;
  }));
  return { relief: reliefImage(r, A.pit), rockArt, rocks: rockArt.length ? chasmRocks(h, r) : [] };
}
// 깊이·빛 숫자를 작은 그림 한 장으로: 어두운 곳은 shade, 밝은 비탈은 rock
function reliefImage(r, { rock, shade }) {
  const c = document.createElement('canvas');
  c.width = r.w; c.height = r.h;
  const g = c.getContext('2d');
  if (!g) throw new Error('골짜기 캔버스를 못 만듦(메모리)');   // artPrep가 받아 도형으로
  const im = g.createImageData(r.w, r.h), d = im.data, R = rock.split(',').map(Number), S = shade.split(',').map(Number);
  for (let i = 0; i < r.dark.length; i++) {
    // 밝은 막 위에 어두운 막을 겹친 색과 투명도
    const k = r.dark[i], l = r.light[i] * (1 - k), al = k + l;
    for (let j = 0; j < 3; j++) d[i * 4 + j] = al ? (S[j] * k + R[j] * l) / al : 0;
    d[i * 4 + 3] = al * 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}

// 큰 볼거리: 차지하는 칸 폭에 맞추고(너무 높으면 줄임) 바닥을 맞춘다
function landmarkArt(ctx, l, sp, px, py, Z, dpr, noShadow, light, now, age, soft) {
  const w = Math.min(l.w * Z, (l.h + 0.9) * Z * sp.img.width / sp.img.height);
  const cx = px + l.w * Z / 2, by = py + l.h * Z;
  if (!noShadow && l.w > 5) {   // 아주 넓은 것(난파선): 납작한 타원 끝이 줄로 보이지 않게 번지는 그늘
    ctx.save();
    ctx.translate(cx, by - Z * 0.25); ctx.scale(w * 0.54, Z * 0.6);
    const g = ctx.createRadialGradient(0, 0, 0.35, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  } else if (!noShadow && soft) softShadow(ctx, cx, by - Z * 0.16, w * 0.58, Z * 0.42, 0.62);
  else if (!noShadow && l.w === 1) shadow(ctx, cx, by - Z * 0.14, w * 0.4, Z * 0.13, 0.26);   // 가로등·깃발
  else if (!noShadow) shadow(ctx, cx, by - Z * 0.22, w * 0.46, Z * 0.26, 0.28);
  if (light) shimmer(ctx, light, cx, by - Z * 0.9, w * 0.75, now, hitOf(age));
  stand(ctx, sp.img, cx, by - Z * 0.04, w, dpr);
  if (light) twinkle(ctx, cx, by - Z * 1.1, w * 0.75, now, Z * 0.2);
}

// 둥근 빛 하나: 색마다 한 번 만든 작은 그림을 늘려 붙인다(프레임마다 그라데이션을 만들지 않게). 못 만들면 빛 없이
const lights = new Map();
function glowDot(ctx, c, cx, cy, r, a) {
  let d = lights.get(c);
  if (!d) {
    lights.set(c, d = document.createElement('canvas'));
    d.width = d.height = 128;
    const x = d.getContext('2d');
    if (x) {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    }
  }
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.drawImage(d, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}
const hitOf = age => (age != null && age < 0.9 ? 1 - age / 0.9 : 0);   // 건드린 지 age초 → 번쩍임 1 → 0
// 수정 둘레의 은은한 빛과 번갈아 반짝이는 별 두 개. (cx, cy) 가운데, R 크기(px), hit: 건드린 직후 1 → 0
function shimmer(ctx, c, cx, cy, R, now, hit = 0) {
  const k = 0.5 + 0.5 * Math.sin(now * 1.3 + cx * 0.003 + cy * 0.002), r = R * (1 + hit * 0.35);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glowDot(ctx, c, cx, cy, r, 0.2 + 0.1 * k + 0.45 * hit);
  ctx.restore();
}
function twinkle(ctx, cx, cy, R, now, max = Infinity) {
  for (let i = 0; i < 2; i++) {
    const q = (now * 0.45 + i * 0.5 + hash(i, R)) % 1, a = Math.max(0, Math.sin(q * Math.PI * 2)), r = Math.min(R * 0.16, max) * a;
    if (r < 0.5) continue;
    const x = cx + R * (i ? 0.26 : -0.2), y = cy - R * (i ? 0.02 : 0.24);
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath();
    for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4, l = j % 2 ? r * 0.22 : r; ctx.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); }
    ctx.fill();
  }
}

// 놀거리 그림: 반응 움직임은 도형 그림과 같고, 간헐천은 솟는 동안 솟는 그림, 먼지 회오리는 늘 살랑인다
function toyArt(ctx, o, A, px, py, Z, now, age, dpr, state) {
  let sp = A.sprite[o.art || o.kind];
  if (o.kind === 'geyser' && age != null && age < 1 && A.sprite.geyserOn) sp = A.sprite.geyserOn;
  if (o.kind === 'flowerbed' && state === 'bloom' && A.sprite.flowerbedOn) sp = A.sprite.flowerbedOn;   // 활짝 핀 꽃밭
  let { dx, dy, sc, sx, rot } = react(o.kind, age, Z);
  if (o.kind === 'geyser') sc = 1 + (sc - 1) * 0.25;   // 솟는 그림이 있으니 부풀기는 살짝만
  const w = sp.w * Z, h = w * sp.img.height / sp.img.width, by = py + sp.foot * Z;
  const lift = o.kind === 'drone' ? droneLift(age) : 0, light = A.shine && A.shine[o.art];
  shadow(ctx, px + Z / 2, by - Z * 0.06, w * 0.36 * (1 - lift * 0.3), Z * 0.1, 0.25);
  if (lift) { dx += Math.sin(age * 9) * 0.05 * Z; dy -= lift * Z; rot += Math.sin(age * 7) * 0.08; }
  if (light) shimmer(ctx, light, px + Z / 2, by - h * 0.45, w * 0.85, now, hitOf(age));
  if (FLOAT.has(o.kind)) dy += (Math.sin(now * 1.6 + px * 0.01) * 0.05 - 0.2) * Z;
  ctx.save();
  try {
    ctx.translate(px + Z / 2 + dx, by - h / 2 + dy);
    if (o.kind === 'dustDevil') {
      rot += Math.sin(now * 1.7 + px * 0.01) * 0.08;
      dx = Math.sin(now * 0.9 + py * 0.01) * Z * 0.06;
      ctx.translate(dx, 0);
      ctx.globalAlpha = 0.88;
    }
    ctx.rotate(rot); ctx.scale(sx * sc, sc);
    stand(ctx, sp.img, 0, h / 2, w, dpr);
    if (light) twinkle(ctx, 0, 0, w * 0.8, now + px * 0.01);
  } finally { ctx.restore(); }
}

// 어둠 속에서도 빛나는 부분만 남긴 그림(용암 틈의 주황빛). 그림마다 한 번 만들어 둔다. 못 만들면 빈 그림
let glowArt = new WeakMap();
function glowOf(sp) {
  let g = glowArt.get(sp);
  if (g) return g;
  const c = document.createElement('canvas');
  c.width = Math.ceil(sp.img.width / 2); c.height = Math.ceil(sp.img.height / 2);
  glowArt.set(sp, g = { ...sp, img: c });
  const x = c.getContext('2d');
  if (!x) return g;
  x.drawImage(sp.img, 0, 0, c.width, c.height);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) d[i + 3] *= Math.max(0, Math.min(1, (d[i] - d[i + 2] - 90) / 90));   // 붉고 파랗지 않은 곳만
  x.putImageData(im, 0, 0);
  return g;
}

// 숨은 파츠 상자: 밀 수 있는 나무 상자와 헷갈리지 않게 하늘색 빛이 숨 쉬듯 크게 퍼지고, 빛 고리가 1.6초마다 번진다
function boxGlow(ctx, sp, px, py, Z, now) {
  const cx = px + Z / 2, cy = py + Z * 0.55, k = 0.5 + 0.5 * Math.sin(now * 3.2), R = Z * (0.7 + 0.12 * k);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, `rgba(110,225,255,${0.45 + 0.3 * k})`); g.addColorStop(0.55, `rgba(70,190,255,${0.18 + 0.16 * k})`); g.addColorStop(1, 'rgba(70,190,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.8, 0, 0, Math.PI * 2); ctx.fill();
  const p = (now / 1.6) % 1;   // 번지는 고리
  ctx.strokeStyle = `rgba(150,240,255,${0.7 * (1 - p)})`; ctx.lineWidth = Math.max(2, Z * 0.035);
  ctx.beginPath(); ctx.ellipse(cx, py + sp.foot * Z - Z * 0.06, Z * (0.3 + 0.5 * p), Z * (0.11 + 0.18 * p), 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
function boxArt(ctx, sp, px, py, Z, now, dpr) {
  const cx = px + Z / 2;
  boxGlow(ctx, sp, px, py, Z, now);
  shadow(ctx, cx, py + sp.foot * Z - Z * 0.05, Z * 0.34, Z * 0.1);
  spriteAt(ctx, sp, px, py + Math.sin(now * 2.2 + px) * Z * 0.02, Z, dpr);
  // 반짝이 두 개(상자 위에서 번갈아)
  for (let i = 0; i < 2; i++) {
    const q = (now * 0.9 + i * 0.5) % 1, a = Math.sin(q * Math.PI);
    const sx = cx + Z * (i ? 0.26 : -0.22), sy = py + Z * (0.18 - q * 0.2), r = Z * 0.07 * a;
    ctx.fillStyle = `rgba(230,252,255,${a})`;
    ctx.beginPath(); ctx.moveTo(sx, sy - r * 2); ctx.lineTo(sx + r * 0.5, sy); ctx.lineTo(sx, sy + r * 2); ctx.lineTo(sx - r * 0.5, sy); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx - r * 2, sy); ctx.lineTo(sx, sy + r * 0.5); ctx.lineTo(sx + r * 2, sy); ctx.lineTo(sx, sy - r * 0.5); ctx.fill();
  }
}

// 미션 조개: 파란 조개 놀거리와 헷갈리지 않게 따뜻한 진줏빛이 숨 쉬듯 빛나고 별이 반짝인다(어둠 위에도 한 번 더)
function clamGlow(ctx, px, py, Z, now) {
  const cx = px + Z / 2, cy = py + Z * 0.58;
  glowDot(ctx, '255,214,160', cx, cy, Z * 0.85, 0.42 + 0.14 * Math.sin(now * 2.2));
  twinkle(ctx, cx, cy - Z * 0.05, Z * 0.8, now, Z * 0.12);
}
// 물건 그림: 붉은 돌과 미션 조개는 은은히 빛나고, 묻힌 돌은 흙 둔덕 위에 반짝임
function itemArt(ctx, it, sp, px, py, Z, now, dpr) {
  if (it.type === 'sample') {
    glowDot(ctx, '255,150,70', px + Z / 2, py + Z * 0.6, Z * 0.5, 0.3 + 0.15 * Math.sin(now * 3 + px));
  } else if (it.type === 'clam') clamGlow(ctx, px, py, Z, now);
  shadow(ctx, px + Z / 2, py + sp.foot * Z - Z * 0.05, sp.w * Z * 0.4, Z * 0.09, 0.25);
  spriteAt(ctx, sp, px, py, Z, dpr);
  if (it.type === 'buried') buried(ctx, px, py - Z * 0.08, Z, now, true);
}

// 든 물건: 로봇 앞(바라보는 쪽)에 둥실 떠 있다. 빛 테두리로 잘 보이게
function carried(ctx, s, gx, footY, scale, Z, now, A, dpr) {
  const fx = s.facing[0] || 0, fy = s.facing[1] || 0;
  s.carrying.forEach((it, i) => {
    const ch = ITEM[it.type] || '📦';
    const x = gx + (fx ? fx : 0.6) * Z * 0.62 + i * Z * 0.34 * (fx < 0 ? -1 : 1);
    const y = footY - scale * 0.42 + fy * Z * 0.18 - i * Z * 0.1 + Math.sin(now * 3 + i) * Z * 0.03;
    const g = ctx.createRadialGradient(x, y, 0, x, y, Z * 0.36);
    g.addColorStop(0, 'rgba(190,250,255,0.75)'); g.addColorStop(1, 'rgba(190,250,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Z * 0.36, 0, Math.PI * 2); ctx.fill();
    const sp = A && A.sprite[it.type];
    if (sp) stand(ctx, sp.img, x, y + Z * 0.22, Z * 0.48, dpr);
    else emoji(ctx, ch, x, y, Z * 0.48);
  });
}

// 로봇 키의 절반(몸통 폭 = 1 단위). 공중제비는 몸 가운데를 축으로 돈다
const halfH = new WeakMap();
function half(robot) {
  if (!halfH.has(robot)) halfH.set(robot, robotBounds(layoutRobot(robot)).h / 2);
  return halfH.get(robot);
}

// 로봇 + 그림자 + 날 때 바람 선. v.pose: 막힘 튕김·공중제비·착지 찌그러짐·걸을 때 흔들림(fx.js)
function robot(ctx, s, v, images, sx, sy, Z, now, A, dpr) {
  const P = v.pose || { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  const persp = 1 + 0.08 * (s.y / s.tiles.length);       // 아래로 갈수록 아주 조금 크게(최대 +8%)
  const hover = s.ab.move === 'propeller' ? Z * (0.1 + Math.sin(now * 6) * 0.025) : 0;
  const lift = s.alt * 0.8 * Z + hover;
  const gx = sx(s.x) + P.dx * Z, gy = sy(s.y) + Z * 0.25;
  const a = Math.min(1, s.alt);
  ctx.fillStyle = `rgba(0,0,0,${0.38 - a * 0.16})`;
  ctx.beginPath(); ctx.ellipse(gx, gy, Z * 0.4 * (1 - a * 0.45) * persp, Z * 0.14 * (1 - a * 0.45) * persp, 0, 0, Math.PI * 2); ctx.fill();
  const scale = Z * 0.68 * persp * (1 + 0.12 * a), foot = gy - lift + P.dy * Z;
  ctx.save();
  try {
    ctx.translate(gx, foot);
    if (P.rot) { const hc = half(s.robot) * scale; ctx.translate(0, -hc); ctx.rotate(P.rot); ctx.translate(0, hc); }
    if (P.sx !== 1 || P.sy !== 1) ctx.scale(P.sx, P.sy);
    drawRobot(ctx, s.robot, 0, 0, scale, images, { tilt: v.tilt, motion: v.motion, pose: armPose(v.motion) });   // 움직이는 조각·집게 쥐기
  } finally { ctx.restore(); }
  if (s.carrying.length) carried(ctx, s, gx, foot, scale, Z, now, A, dpr);
  if (s.kitchen) drawHold(ctx, s, gx, foot, Z, now);
  if (s.town) drawHeld(ctx, s, gx, foot, Z, now);
  if (s.alt > 0.3 && !s.air) {
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = Math.max(2, Z * 0.025); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (now * 1.6 + i / 3) % 1, y = gy - lift - Z * (0.2 + i * 0.35);
      const x = gx + (i % 2 ? 1 : -1) * Z * (0.75 + ph * 0.5);
      ctx.globalAlpha = 1 - ph;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (i % 2 ? 1 : -1) * Z * 0.35, y + Z * 0.05); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

// 불빛 밖 어둠: r까지는 맑고 R부터는 고르게 어둡다. 화면 전체를 그라데이션으로 칠하면 느려서(큰 아이패드 화면)
// 고른 어둠은 단색으로, 그라데이션은 스러지는 고리에만 칠한다. 이음매가 안 보이게 경계는 화면 점에 맞춘다
export function darkness(ctx, w, h, cx, cy, r, R, dpr) {
  const at = (v, max) => Math.max(0, Math.min(max, Math.round(v * dpr) / dpr)), q = r * 0.7;
  const box = d => [at(cx - d, w), at(cy - d, h), at(cx + d, w), at(cy + d, h)];
  // 큰 네모에서 작은 네모를 뺀 테두리
  const ring = ([x0, y0, x1, y1], [a0, b0, a1, b1]) => {
    for (const [x, y, ex, ey] of [[x0, y0, x1, b0], [x0, b1, x1, y1], [x0, b0, a0, b1], [a1, b0, x1, b1]]) if (ex > x && ey > y) ctx.fillRect(x, y, ex - x, ey - y);
  };
  ctx.fillStyle = `rgba(2,6,16,${DARK_ALPHA})`;
  ring([0, 0, w, h], box(R));
  const g = ctx.createRadialGradient(cx, cy, r, cx, cy, R);
  g.addColorStop(0, 'rgba(2,6,16,0)'); g.addColorStop(1, `rgba(2,6,16,${DARK_ALPHA})`);
  ctx.fillStyle = g;
  ring(box(R), box(q));
}

export function drawWorld(ctx, s, v, images, now) {
  const P = prep(s.region), Z = v.T * v.zoom, water = s.region.medium === 'water';
  const ox = -v.camX * Z + v.shakeX, oy = -v.camY * Z + v.shakeY;
  const sx = x => x * Z + ox, sy = y => y * Z + oy;
  ctx.fillStyle = water ? '#04101f' : '#120c0a';
  ctx.fillRect(0, 0, v.w, v.h);
  const x0 = Math.max(0, Math.floor(v.camX) - 1), x1 = Math.min(P.W - 1, Math.ceil(v.camX + v.w / Z) + 1);
  const y0 = Math.max(0, Math.floor(v.camY) - 1), y1 = Math.min(P.H - 1, Math.ceil(v.camY + v.h / Z) + 2);
  const raised = RAISED[s.region.medium] || RAISED.land;
  // 지역 그림이 있으면 그림으로(A·G), 없으면 도형으로 그린다
  const art = !broken.has(s.region.id) && regionArt(s.region.id), G = art && artPrep(s.region, art);
  let A = G && art;
  const dpr = (ctx.getTransform && ctx.getTransform().a) || 1;
  tick++;
  settled = v.settled !== false;   // 줌이 멈췄나(world.js). 움직이는 동안은 딱 맞는 크기 사본을 새로 만들지 않는다

  // 1) 땅. 조각도 바로 그리기도 안 되면 이 지역은 떠날 때까지 도형으로 그린다
  if (A) {
    try { groundArt(ctx, s, G, A, { x0, x1, y0, y1 }, sx, sy, Z, ox, oy, dpr, v.zoom || 1, v.w, v.h, water, now, v.T * dpr); }
    catch (err) { console.error(err); freeCanvases(); broken.add(s.region.id); A = null; }
  }
  if (!A) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    ground(ctx, s.town && s.tiles[y][x] === 'p' ? '.' : s.tiles[y][x], P.color[y][x], x, y, sx(x), sy(y), Z, water, now);
  }
  // 지도 아래 끝: 땅이 뚝 잘리지 않고 어둠 속으로 스러진다(조종 버튼 뒤로 지도 밖이 보이는 자리)
  if (A && sy(P.H) < v.h) {
    const y = sy(P.H), g = ctx.createLinearGradient(0, y - Z * 0.9, 0, y), c = water ? '4,16,31' : '18,12,10';
    g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},1)`);
    ctx.fillStyle = g; ctx.fillRect(0, y - Z * 0.9, v.w, Z * 0.9 + 1);
  }
  // 지도 위 끝(마을): 맨 윗줄에서 로봇이 주소 카드 뒤에 숨지 않게 카메라가 더 올라간 자리(world.js under). 땅을 거울처럼 이어 그리고 위로 갈수록 어둡게
  if (s.town && sy(0) > 0) {
    const e = Math.round(sy(0) * dpr), c = ctx.canvas, g = ctx.createLinearGradient(0, 0, 0, e);
    g.addColorStop(0, 'rgba(18,12,10,0.75)'); g.addColorStop(1, 'rgba(18,12,10,0)');
    ctx.save();
    ctx.setTransform(1, 0, 0, -1, 0, 2 * e); ctx.drawImage(c, 0, e, c.width, e, 0, e, c.width, e);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, e);
    ctx.restore();
  }
  const town = !!s.town, S = A || (town && townProps());   // 마을: 땅 그림이 없어도 놀거리·상자는 그림으로
  const spr = k => S && S.sprite[k];
  // 놓는 자리 표시
  const eatery = cooks(s.region);   // 로봇 식당
  ctx.setLineDash([Z * 0.15, Z * 0.1]);
  for (const [id, z] of Object.entries((!eatery && !town && s.region.zones) || {})) {   // 식당에는 가져다 놓을 곳이 없다(출발 자리에는 발판 장식)
    ctx.strokeStyle = '#ffd23fcc'; ctx.lineWidth = Math.max(2, Z * 0.04);
    ctx.strokeRect(sx(z.x) + 3, sy(z.y) + 3, z.w * Z - 6, z.h * Z - 6);
    if (ZONE[id]) {
      const fs = Math.max(13, Z * 0.18);
      ctx.save();
      try { ctx.translate(sx(z.x) + Z * 0.12 + fs * ZONE[id].length * 0.5, sy(z.y) + Z * 0.06 + fs * 0.7); label(ctx, ZONE[id], 0, 0, fs); }
      finally { ctx.restore(); }
    }
  }
  ctx.setLineDash([]);
  if (eatery) drawFront(ctx, s, sx, sy, Z, now);

  // 2) 세운 것들: 아래쪽(y가 큰 것)일수록 나중에 그린다
  // glows: 어둠 위에 다시 그릴 빛 [칸 x, 칸 y, 그리기, 빛 번짐 반지름(칸, 0이면 없음)]
  const list = [], glows = [], dark = s.region.dark;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = s.tiles[y][x], spec = raised[eatery && t === 'p' ? '#' : (town && LOW[t]) || t];   // 식당의 p는 구덩이가 아니라 조리대, 마을의 p는 낮은 지붕(그림이 없을 때도 솟아 보이게)
    if (P.covered.has(`${x},${y}`) || (A && G.room && (t === '#' || t === 'p')) || (A && G.town && G.town.plan.baked.has(`${x},${y}`))) continue;   // 방의 벽·조리대는 땅 조각에 있다
    const name = A && variantOf(A, t, G.themes[y][x], x, y), sp = spr(name || t);   // 구역마다 다른 그림(심해 산호·해초·용암 바위)
    if (sp && t !== 'p' && t !== 'x') {
      list.push([t === 'r' ? y + 0.5 : y + 1, () => {
        if (t === 'r' && A.blockShade) shadow(ctx, sx(x + 0.5), sy(y + 0.86), Z * 0.52, Z * 0.15, A.blockShade);   // 바위가 땅에 앉아 보이게
        blockArt(ctx, t, sp, x, y, sx(x), sy(y), Z, dpr);
      }]);
      if (dark && A.glow && A.glow.includes(name)) glows.push([x + 0.5, y + 0.5, () => blockArt(ctx, t, glowOf(sp), x, y, sx(x), sy(y), Z, dpr), 0.9]);
    }
    else if (spec) list.push([y + 1, () => block(ctx, t, spec, x, y, sx(x), sy(y), Z)]);
  }
  const inView = (x, y, w = 1, h = 1) => x + w >= x0 && x <= x1 + 1 && y + h >= y0 && y <= y1 + 2;
  if (!town) for (const l of s.region.landmarks || []) {   // 마을의 건물·볼거리는 towndraw.js가 제 폭으로
    if (!inView(l.x, l.y, l.w, l.h)) continue;
    if (spr(l.kind)) {
      list.push([l.y + l.h, () => landmarkArt(ctx, l, A.sprite[l.kind], sx(l.x), sy(l.y), Z, dpr, false, A.shine && A.shine[l.kind], now, v.toys && v.toys[l.id], !!G.room)]);
      if (dark && A.glow && A.glow.includes(l.kind)) glows.push([l.x + l.w / 2, l.y + l.h / 2, () => landmarkArt(ctx, l, glowOf(A.sprite[l.kind]), sx(l.x), sy(l.y), Z, dpr, true), l.h * 0.7]);
    }
    else list.push([l.y + l.h, () => landmark(ctx, l, sx(l.x), sy(l.y), Z, water)]);
  }
  if (A) for (const o of s.region.stands || []) {   // 벽 자리에 선 장식
    const w = o.w || 1, h = o.h || 1, sp = spr(o.art);
    if (!sp || !inView(o.x, o.y, w, h)) continue;
    list.push([o.y + h, () => {
      const cx = sx(o.x + w / 2), by = sy(o.y + h - 1 + sp.foot);
      if (s.region.map[o.y][o.x] !== 'p') softShadow(ctx, cx + Z * 0.04, by - Z * 0.06 * h, sp.w * Z * 0.56, Z * 0.19 * h, 0.6);
      stand(ctx, sp.img, cx, by, sp.w * Z, dpr);
    }]);
  }
  for (const o of s.region.toys || []) {
    if (!inView(o.x, o.y)) continue;
    const age = v.toys && v.toys[o.id];
    if (spr(o.art || o.kind)) list.push([o.y + 0.5, () => toyArt(ctx, o, S, sx(o.x), sy(o.y), Z, now, age, dpr, s.toyState && s.toyState[o.id])]);
    else list.push([o.y + 0.5, () => toy(ctx, o, sx(o.x), sy(o.y), Z, now, age, s.toyState && s.toyState[o.id])]);
  }
  // 즐길거리 자리(점프대·바람 구멍·바위 꼭대기·징검다리): 그림이 있을 때만. 로봇이 그 위로 지나간다
  if (A) for (const f of s.region.fun || []) if (spr(f.kind) && inView(f.x, f.y)) list.push([f.y + 0.3, () => spriteAt(ctx, A.sprite[f.kind], sx(f.x), sy(f.y), Z, dpr)]);
  for (const b of s.boxesLeft) {
    if ((b.hidden && !b.seen) || !inView(b.x, b.y)) continue;
    if (spr('box')) {
      list.push([b.y + 0.5, () => boxArt(ctx, S.sprite.box, sx(b.x), sy(b.y), Z, now, dpr)]);
      if (dark) glows.push([b.x + 0.5, b.y + 0.5, () => boxGlow(ctx, A.sprite.box, sx(b.x), sy(b.y), Z, now), 0]);
    }
    else list.push([b.y + 0.5, () => crate(ctx, sx(b.x), sy(b.y), Z)]);
  }
  for (const it of s.items) {
    if (s.carrying.includes(it) || !inView(it.x, it.y)) continue;
    const px = sx(it.x), py = sy(it.y);
    if (dark && it.type === 'clam' && spr('clam')) glows.push([it.x + 0.5, it.y + 0.5, () => clamGlow(ctx, px, py, Z, now), 0]);
    if (spr(it.type)) list.push([it.y + (it.type === 'crate' ? 1 : it.type === 'buried' ? 0.4 : 0.5), () => itemArt(ctx, it, S.sprite[it.type], px, py, Z, now, dpr)]);
    else if (it.type === 'crate') list.push([it.y + 1, () => woodCrate(ctx, px, py, Z)]);
    else if (it.type === 'buried') list.push([it.y + 0.4, () => buried(ctx, px, py, Z, now)]);
    else if (ITEM[it.type]) list.push([it.y + 0.5, () => bob(ctx, ITEM[it.type], px, py, Z, now, 0.5)]);
  }
  // 도감 생물(sealife.js가 움직이고 creatureart.js가 그린다. world.js가 v.life·v.drawCreature로 이어 준다)
  const seen = v.life ? v.life.list.filter(c => creatureInView(c, sx, sy, Z, v)) : [], creature = (c, layer) => v.drawCreature(ctx, c, sx(c.x), sy(c.y), Z, now, layer);
  for (const c of seen) {
    if (c.prop && spr(c.prop)) list.push([c.by, () => spriteAt(ctx, A.sprite[c.prop], sx(c.bx - 0.5), sy(c.by - 0.5), Z, dpr)]);
    if (c.mode === 'pass') creature(c, 'body');   // 고래는 해구 속 깊은 곳을 지나가서 로봇·바위보다 아래
    else list.push([c.y + (c.hide > 0.5 && c.prop ? -0.01 : 0.01 + (c.mode === 'roam' ? 0.5 : 0)), () => creature(c, 'body')]);
  }
  if (eatery) list.push(...kitchenParts(ctx, s, v, KITCHEN_ART, sx, sy, Z, now, dpr, spr));
  if (A && G.town) list.push(...townRails(ctx, G.town, A, { x0, x1, y0, y1 }, sx, sy, Z, dpr));
  if (town) list.push(...townParts(ctx, s, v, TOWN_ART, sx, sy, Z, now, dpr));
  // 배경 생명 그림(있는 지역만): fx.js가 kind 이름으로 찾아 그린다. size → 알맞게 줄인 그림
  const cam = { ox, oy, Z, w: v.w, h: v.h, art: A ? A.sprite : null, sized, bottom: v.port ? v.h - v.pad : v.h,
    robot: [sx(s.x) - Z * 0.5, sy(s.y) - (0.72 + s.alt * 0.8) * Z, sx(s.x) + Z * 0.5, sy(s.y) + (0.25 - s.alt * 0.8) * Z], ui: () => uiRects(ctx.canvas), dish: drawDish, stamp: drawStamp, slam: slamBox, quiet: town };   // 생물 이름표가 피할 자리
  if (v.fx && v.fx.grounded) list.push(...v.fx.grounded(ctx, cam));   // 칸으로 걷는 지역의 땅 생물은 발 자리로 앞뒤를 가린다
  list.push([town ? robotOrder(s) : s.y + 0.55, () => robot(ctx, s, v, images, sx, sy, Z, now, A, dpr)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, draw] of list) draw();
  // 배경 생명·흙먼지(물빛·어둠 아래)
  fxDraw(ctx, v, cam, 'under');

  // 3) 물속은 파랗게 일렁이고(빛 줄기가 천천히 흐른다), 깜깜한 곳은 로봇 둘레만 보인다
  if (water) {
    ctx.fillStyle = `rgba(30,110,200,${0.16 + Math.sin(now * 1.3) * 0.04})`;
    ctx.fillRect(0, 0, v.w, v.h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 0.23 + now * 0.03 + Math.sin(now * 0.5 + i) * 0.02) % 1) * v.w * 1.4 - v.w * 0.2;
      // 줄기 폭 방향으로 가운데만 밝고 가장자리는 스러진다(기울어진 줄기에 직각인 방향)
      const tx = v.w * 0.2, n = v.h * v.w * 0.08 / (v.h * v.h + tx * tx), g = ctx.createLinearGradient(x, 0, x + v.h * n, tx * n);
      g.addColorStop(0, 'rgba(120,200,255,0)'); g.addColorStop(0.5, 'rgba(120,200,255,0.08)'); g.addColorStop(1, 'rgba(120,200,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + v.w * 0.08, 0); ctx.lineTo(x - v.w * 0.12, v.h); ctx.lineTo(x - v.w * 0.22, v.h); ctx.fill();
    }
    ctx.restore();
  }
  // 보이는 반경(sight: 꺼짐 1.2, 켬 3, 쌍 4.5)까지는 밝고 그 밖은 깜깜하다. v.light는 world가 부드럽게 바꾼 값
  if (s.region.dark) {
    const cx = sx(s.x), cy = sy(s.y) - s.alt * 0.8 * Z, r = Z * (v.light || sight(s));
    darkness(ctx, v.w, v.h, cx, cy, r * 0.8, r + Z * 0.9, dpr);
    if (s.lampOn) {   // 조명: 로봇 둘레가 따뜻하게 밝아진다. 있는 색을 밝히는 섞기라 깊은 해구 바닥은 뿌옇게 뜨지 않고 어두운 채다
      ctx.save();
      ctx.globalCompositeOperation = 'color-dodge';
      const l = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      l.addColorStop(0, 'rgb(60,55,42)'); l.addColorStop(1, 'rgb(0,0,0)');   // 검정 = 그대로
      ctx.fillStyle = l;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();   // 네모 귀퉁이는 어차피 검정이라 원만 칠한다
      ctx.restore();
    }
    // 스스로 빛나는 것(용암 틈·숨은 상자)은 어둠 위에 빛을 더한다. 불빛 안에서는 이미 보이므로 어두워지는 만큼만
    ctx.save();
    try {
      ctx.globalCompositeOperation = 'lighter';
      for (const [x, y, paint, halo] of glows) {
        const k = Math.max(0, Math.min(1, (Math.hypot(sx(x) - cx, sy(y) - cy) - r * 0.8) / (r * 0.2 + Z * 0.9)));
        if (!k) continue;
        ctx.globalAlpha = k * (halo ? 0.8 + 0.2 * Math.sin(now * 1.7 + x * 2.3) : 1);
        paint();
        if (halo) {
          const R = halo * Z, h = ctx.createRadialGradient(sx(x), sy(y), 0, sx(x), sy(y), R);
          h.addColorStop(0, 'rgba(255,110,30,0.22)'); h.addColorStop(1, 'rgba(255,90,20,0)');
          ctx.fillStyle = h; ctx.fillRect(sx(x) - R, sy(y) - R, R * 2, R * 2);
        }
      }
    } finally { ctx.restore(); }
  }
  if (eatery) drawOver(ctx, s, v, sx, sy, Z, now, uiRects(ctx.canvas).top, KITCHEN_ART);   // 넣은 재료 칩과 할 일 표시는 로봇 위에
  // 스스로 빛나는 생물은 어둠 위에서도 빛난다. 막 찍힌 생물은 섬광을 받아 잠깐 환하다(로봇 뒤에 있으면 로봇을 덮어서 뺀다)
  for (const c of seen) {
    ctx.save();
    try {
      const behind = c.mode === 'pass' || (c.y < s.y && s.y - c.y < 1.6 && Math.abs(c.x - s.x) < c.w / 2 + 0.5);   // 로봇 뒤에 겹친 생물
      if (c.lit > 0 && !behind) { ctx.globalAlpha = Math.min(1, c.lit * 1.6) * (1 - c.hide); creature(c, 'body'); ctx.globalAlpha = 1; }
      const far = Math.max(0, Math.min(1, (Math.hypot(c.x - s.x, c.y - s.y) - (v.light || 0) * 0.8) / 1.2));   // 불빛 안에서는 빛을 줄여 몸 색이 보이게
      ctx.globalAlpha = 0.45 + 0.55 * far;
      ctx.globalCompositeOperation = 'lighter';
      creature(c, 'glow');
    } finally { ctx.restore(); }
  }
  const ui = town && uiRects(ctx.canvas);
  if (town) { drawSigns(ctx, s, v, TOWN_ART, sx, sy, Z, now, ui); drawMark(ctx, s, v, sx, sy, Z, now, ui, TOWN_ART); warmStamps(s, v.w, cam.bottom, ui.top, dpr); }
  // 빛나는 연출(빛줄기·불꽃·빛 기둥·글자)은 어둠 위에
  fxDraw(ctx, v, cam, 'over');
  if ((eatery || town) && v.arrow) drawArrow(ctx, s, v, v.arrow, sx, sy, Z, now, uiRects(ctx.canvas).rects);
}

// 화면에 걸치는 생물만 그린다(빛 번짐까지 넉넉히)
function creatureInView(c, sx, sy, Z, v) {
  if (!c.on) return false;
  const R = (c.w * 0.75 + 0.6) * Z, x = sx(c.x), y = sy(c.y - c.z);
  return x > -R && x < v.w + R && y > -R && y < v.h + R;
}

// 화면 위에 놓인 단추·조이스틱·목표 알약 자리(캔버스 기준 px): { top: 목표 알약 바로 아래, rects: [[x0, y0, x1, y1]] }
// 재는 일이 비싸서(화면 배치를 다시 셈한다) 0.25초 동안 기억한다. 화면 크기가 바뀌면 바로 다시 잰다
const uiSeen = new WeakMap();
export function uiRects(canvas, t = performance.now()) {
  const old = uiSeen.get(canvas), size = canvas.width + 'x' + canvas.height;
  if (old && old.size === size && t - old.t < 250) return old.val;
  const val = measureUi(canvas);
  uiSeen.set(canvas, { t, size, val });
  return val;
}
function measureUi(canvas) {
  const root = canvas.parentElement, o = canvas.getBoundingClientRect(), rects = [];
  let top = 6;
  for (const e of (root ? root.querySelectorAll('.goal, .orders, .back, .dexbtn, .stick, .btns button, #nova .orb' + (root.matches('.cooking, .mailing') ? ', #nova .bubble' : '')) : [])) {
    const b = e.getBoundingClientRect();
    if (!b.width) continue;
    rects.push([b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top]);
    if (e.matches('.goal, .orders')) top = b.bottom - o.top + 6;
  }
  return { top, rects };
}

// 연출 그리기가 실패해도 지도는 계속 그린다
function fxDraw(ctx, v, cam, layer) {
  if (!v.fx || !v.fx.draw) return;
  try { v.fx.draw(ctx, cam, layer); } catch (err) { console.error(err); }
}
