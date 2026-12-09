// 탐험 화면 그리기(임시 그림): 땅은 칸마다 단색과 간단한 무늬, 물체는 도형과 그림 글자.
// 진짜 땅 무늬·물체 그림은 Task 15에서 바꾼다. world.js가 view(카메라·효과)를 넘겨준다.
import { drawRobot } from './robotview.js';
import { sight, COOK } from './play.js';

// 구역 분위기별 바닥색
const THEME = {
  coral: '#2f6f8f', kelp: '#2b6156', wreck: '#3d5570', vent: '#4d4568', trench: '#1f3a5c',
  tile: '#cfc6b4', wood: '#a87a4f', frost: '#c4dde8', plank: '#7d5a3c', carpet: '#8c3a48',
  metal: '#6f7785', dune: '#c98a4f', ice: '#a8cfe0', redsoil: '#b0533a', crater: '#8a4636',
  grass: '#5c9a48', brick: '#9a6252', riverbank: '#8fa868', asphalt: '#4b5059', rooftop: '#6a6c78',
};
// 솟은 칸: [높이(칸), 윗면, 앞면]. 물속 지역은 따로.
const RAISED = {
  land: { '#': [0.5, '#4a4f5c', '#2c3038'], g: [0.18, '#8b8173', '#5f574c'], i: [0.45, '#c8f3ff', '#79c4e2'],
    I: [0.7, '#9fe2fb', '#4fa3cf'], b: [0.55, '#8a6a50', '#5c4433'], v: [0.5, '#3f8a3a', '#26582a'] },
  water: { '#': [0.6, '#3b4f73', '#243350'], r: [0.45, '#4d5d7a', '#2e3a54'], g: [0.2, '#56688a', '#36435e'],
    i: [0.45, '#bff0ff', '#6fb8d8'], I: [0.7, '#9fe2fb', '#4fa3cf'], b: [0.55, '#6b5a50', '#46392f'] },
};
const LANDMARK = {
  submarine: ['🛟', '잠수정'], shipwreck: ['⚓', '난파선'], chimney: ['🌋', '굴뚝'],
  oven: ['🔥', '오븐'], fridge: ['🧊', '냉장고'], longTable: ['🍽️', '긴 식탁'], cakeTable: ['🎂', '케이크 식탁'],
  lander: ['🚀', '착륙선'], radar: ['📡', '안테나'], solarPanel: ['🔋', '태양 전지판'], mesa: ['⛰️', '바위산'], oldRover: ['🛻', '옛 로버'],
  postOffice: ['📮', '우체국'], clockTower: ['🕰️', '시계탑'], house: ['🏠', '집'], statue: ['🗽', '동상'],
};
const TOY = {
  jelly: '🦑', bubbler: '🫧', crab: '🦀', fishes: '🐟', pot: '🍲', tomato: '🍅', toaster: '🍞', dishes: '🍽️',
  rollingRock: '🪨', dustDevil: '🌪️', oldProbe: '🛰️', geyser: '♨️', fountain: '⛲', flowerbed: '🌱', pigeons: '🕊️', trampoline: '🎪',
};
// 놀거리 반응 움직임(0.7초): 깡충, 숨기, 부풀기, 구르기, 빙글, 흔들
const REACT = {
  jelly: 'hop', toaster: 'hop', trampoline: 'squash', pigeons: 'fly', crab: 'hide', bubbler: 'puff', pot: 'puff',
  geyser: 'puff', fountain: 'puff', tomato: 'roll', rollingRock: 'roll', dustDevil: 'spin', fishes: 'spin',
  dishes: 'wobble', oldProbe: 'wobble', flowerbed: 'wobble',
};
const REACT_T = 0.7;
const ITEM = { clam: '🐚', batter: '🥣', plate: '🍽️', sample: '🔴', parcel: '📦', heavy: '🪨' };
// 팬 위 팬케이크 색(상태별)
const CAKE = { raw: '#f5e6b8', golden: '#e8a93a', flipped: '#c98428', done: '#b8741f' };
const ZONE = { home: '기지', table: '손님 식탁', house1: '1번 집', house2: '2번 집', house3: '3번 집' };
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

function drawFx(ctx, v, sx, sy, Z) {
  for (const f of v.fx) {
    if (f.t < 0) continue;   // 늦게 시작하는 효과(로켓이 날아간 뒤 터지는 불꽃)
    const p = f.t / f.dur;
    if (f.kind === 'ring') {
      ctx.strokeStyle = `rgba(${f.color || '230,210,170'},${(1 - p) * 0.8})`;
      ctx.lineWidth = Math.max(2, Z * 0.08 * (1 - p));
      const k = f.size || 1;
      ctx.beginPath(); ctx.ellipse(sx(f.x), sy(f.y), Z * (0.3 + p * 1.1) * k, Z * (0.12 + p * 0.42) * k, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (f.kind === 'beam') {
      // 빛줄기·물줄기: 굵은 바깥 빛 + 하얀 심
      const a = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8, x1 = sx(f.x1), y1 = sy(f.y1) - Z * 0.35, x2 = sx(f.x2), y2 = sy(f.y2) - Z * 0.3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(${f.color},${a * 0.55})`; ctx.lineWidth = Z * f.w * 2.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${a * 0.9})`; ctx.lineWidth = Z * f.w * 0.7;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    } else if (f.kind === 'shot') {
      // 작은 로켓: 끝 점까지 날아간다
      const x = sx(f.x1 + (f.x2 - f.x1) * p), y = sy(f.y1 + (f.y2 - f.y1) * p) - Z * (0.35 + Math.sin(p * Math.PI) * 0.4);
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(x, y, Z * 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, Z * 0.05, 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'emoji') {
      // 그림 글자가 솟아오르며 사라진다
      ctx.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
      emoji(ctx, f.ch, sx(f.x), sy(f.y) - Z * (0.4 + p * (f.rise || 1)), Z * (f.size || 0.6) * (p < 0.15 ? 0.5 + p / 0.3 : 1));
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = `rgba(${f.color},${(1 - p) * (f.a || 0.8)})`;
      ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y) - (f.z || 0) * Z, Z * f.r * (f.grow ? 1 + p : 1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
    }
  }
}

// 놀거리: 건드린 지 age초. 0.7초 동안 종류별로 움직인다
function toy(ctx, o, px, py, Z, now, age, state) {
  const ch = o.kind === 'flowerbed' && state === 'bloom' ? '🌷' : TOY[o.kind] || '❓';
  const p = age != null && age < REACT_T ? age / REACT_T : 1, k = Math.sin(p * Math.PI);
  let dx = 0, dy = 0, sc = 1, sx = 1, rot = 0;
  if (p < 1) {
    const r = REACT[o.kind];
    if (r === 'hop') dy = -k * Z * 0.6;
    else if (r === 'fly') dy = -k * Z * 1.4;
    else if (r === 'squash') { sc = 1 + k * 0.25; dy = k * Z * 0.08; }
    else if (r === 'hide') sc = 1 - k * 0.65;
    else if (r === 'puff') sc = 1 + k * 0.4;
    else if (r === 'roll') { dx = k * Z * 0.45; rot = p * Math.PI * 2; }
    else if (r === 'spin') sx = Math.cos(p * Math.PI * 4);
    else if (r === 'wobble') rot = Math.sin(p * Math.PI * 6) * (1 - p) * 0.45;
  }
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

// 팬: 팬케이크 색이 상태대로 바뀌고, 익는 동안 둘레에 시간 고리
function pan(ctx, it, px, py, Z, now) {
  const cx = px + Z / 2, cy = py + Z * 0.5;
  ctx.fillStyle = '#00000050';
  ctx.beginPath(); ctx.ellipse(cx, cy + Z * 0.2, Z * 0.4, Z * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2d33'; ctx.fillRect(cx + Z * 0.3, cy - Z * 0.04, Z * 0.32, Z * 0.08);   // 손잡이
  ctx.fillStyle = '#3c3f48'; ctx.beginPath(); ctx.ellipse(cx, cy, Z * 0.38, Z * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1f24'; ctx.beginPath(); ctx.ellipse(cx, cy, Z * 0.3, Z * 0.19, 0, 0, Math.PI * 2); ctx.fill();
  if (CAKE[it.pan]) {
    ctx.fillStyle = CAKE[it.pan];
    ctx.beginPath(); ctx.ellipse(cx, cy, Z * 0.24, Z * 0.15, 0, 0, Math.PI * 2); ctx.fill();
    if (it.pan === 'done' || it.pan === 'golden') emoji(ctx, '♨️', cx, cy - Z * 0.42 - Math.sin(now * 3) * Z * 0.04, Z * 0.3);
  }
  const c = COOK[it.pan];
  if (c) {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = Math.max(3, Z * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, Z * 0.46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, it.cook / c[1])); ctx.stroke();
  }
}

// 묻힌 돌: 반짝이는 자국
function buried(ctx, px, py, Z, now) {
  ctx.fillStyle = '#00000038';
  ctx.beginPath(); ctx.ellipse(px + Z / 2, py + Z * 0.6, Z * 0.3, Z * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const a = 0.5 + 0.5 * Math.sin(now * 4 + i * 2.1), r = Z * (0.05 + a * 0.05);
    const x = px + Z * (0.3 + i * 0.2), y = py + Z * (0.52 + (i % 2) * 0.1);
    ctx.fillStyle = `rgba(255,240,180,${0.4 + a * 0.6})`;
    ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.5, y); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.5, y); ctx.fill();
  }
}

// 찾은 빛나는 생물: 어둠 위에 빛나게
function creature(ctx, px, py, Z, now) {
  const cx = px + Z / 2, cy = py + Z * 0.42 + Math.sin(now * 1.8 + px) * Z * 0.08;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Z * 0.7);
  g.addColorStop(0, 'rgba(140,255,240,0.85)'); g.addColorStop(1, 'rgba(60,200,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Z * 0.7, 0, Math.PI * 2); ctx.fill();
  emoji(ctx, '🪼', cx, cy, Z * 0.55);
}

// 든 물건: 로봇 앞(바라보는 쪽)에 둥실 떠 있다. 빛 테두리로 잘 보이게
function carried(ctx, s, gx, footY, scale, Z, now) {
  const fx = s.facing[0] || 0, fy = s.facing[1] || 0;
  s.carrying.forEach((it, i) => {
    const ch = it.type === 'plate' && it.full ? '🥞' : ITEM[it.type] || '📦';
    const x = gx + (fx ? fx : 0.6) * Z * 0.62 + i * Z * 0.34 * (fx < 0 ? -1 : 1);
    const y = footY - scale * 0.42 + fy * Z * 0.18 - i * Z * 0.1 + Math.sin(now * 3 + i) * Z * 0.03;
    const g = ctx.createRadialGradient(x, y, 0, x, y, Z * 0.36);
    g.addColorStop(0, 'rgba(190,250,255,0.75)'); g.addColorStop(1, 'rgba(190,250,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Z * 0.36, 0, Math.PI * 2); ctx.fill();
    emoji(ctx, ch, x, y, Z * 0.48);
  });
}

// 로봇 + 그림자 + 날 때 바람 선
function robot(ctx, s, v, images, sx, sy, Z, now) {
  const persp = 1 + 0.08 * (s.y / s.tiles.length);       // 아래로 갈수록 아주 조금 크게(최대 +8%)
  const hover = s.ab.move === 'propeller' ? Z * (0.1 + Math.sin(now * 6) * 0.025) : 0;
  const lift = s.alt * 0.8 * Z + hover;
  const gx = sx(s.x) + v.botX, gy = sy(s.y) + Z * 0.25 + v.botY;   // botX/Y: 막혔을 때 살짝 튕김
  const a = Math.min(1, s.alt);
  ctx.fillStyle = `rgba(0,0,0,${0.38 - a * 0.16})`;
  ctx.beginPath(); ctx.ellipse(gx, gy, Z * 0.4 * (1 - a * 0.45) * persp, Z * 0.14 * (1 - a * 0.45) * persp, 0, 0, Math.PI * 2); ctx.fill();
  const scale = Z * 0.68 * persp * (1 + 0.12 * a);
  drawRobot(ctx, s.robot, gx, gy - lift, scale, images, { tilt: v.tilt });
  if (s.carrying.length) carried(ctx, s, gx, gy - lift, scale, Z, now);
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

export function drawWorld(ctx, s, v, images, now) {
  const P = prep(s.region), Z = v.T * v.zoom, water = s.region.medium === 'water';
  const ox = -v.camX * Z + v.shakeX, oy = -v.camY * Z + v.shakeY;
  const sx = x => x * Z + ox, sy = y => y * Z + oy;
  ctx.fillStyle = water ? '#04101f' : '#120c0a';
  ctx.fillRect(0, 0, v.w, v.h);
  const x0 = Math.max(0, Math.floor(v.camX) - 1), x1 = Math.min(P.W - 1, Math.ceil(v.camX + v.w / Z) + 1);
  const y0 = Math.max(0, Math.floor(v.camY) - 1), y1 = Math.min(P.H - 1, Math.ceil(v.camY + v.h / Z) + 2);
  const raised = RAISED[s.region.medium] || RAISED.land;

  // 1) 땅
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    ground(ctx, s.tiles[y][x], P.color[y][x], x, y, sx(x), sy(y), Z, water, now);
  }
  // 놓는 자리 표시
  ctx.setLineDash([Z * 0.15, Z * 0.1]);
  for (const [id, z] of Object.entries(s.region.zones || {})) {
    ctx.strokeStyle = '#ffd23fcc'; ctx.lineWidth = Math.max(2, Z * 0.04);
    ctx.strokeRect(sx(z.x) + 3, sy(z.y) + 3, z.w * Z - 6, z.h * Z - 6);
    if (ZONE[id]) {
      const fs = Math.max(13, Z * 0.18);
      ctx.save(); ctx.translate(sx(z.x) + Z * 0.12 + fs * ZONE[id].length * 0.5, sy(z.y) + Z * 0.06 + fs * 0.7);
      label(ctx, ZONE[id], 0, 0, fs); ctx.restore();
    }
  }
  ctx.setLineDash([]);

  // 2) 세운 것들: 아래쪽(y가 큰 것)일수록 나중에 그린다
  const list = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = s.tiles[y][x], spec = raised[t];
    if (spec && !P.covered.has(`${x},${y}`)) list.push([y + 1, () => block(ctx, t, spec, x, y, sx(x), sy(y), Z)]);
  }
  const inView = (x, y, w = 1, h = 1) => x + w >= x0 && x <= x1 + 1 && y + h >= y0 && y <= y1 + 2;
  for (const l of s.region.landmarks || []) if (inView(l.x, l.y, l.w, l.h)) list.push([l.y + l.h, () => landmark(ctx, l, sx(l.x), sy(l.y), Z, water)]);
  for (const o of s.region.toys || []) {
    if (inView(o.x, o.y)) list.push([o.y + 0.5, () => toy(ctx, o, sx(o.x), sy(o.y), Z, now, v.toys && v.toys[o.id], s.toyState && s.toyState[o.id])]);
  }
  for (const b of s.boxesLeft) if ((!b.hidden || b.seen) && inView(b.x, b.y)) list.push([b.y + 0.5, () => crate(ctx, sx(b.x), sy(b.y), Z)]);
  for (const it of s.items) {
    if (s.carrying.includes(it) || !inView(it.x, it.y)) continue;
    const px = sx(it.x), py = sy(it.y);
    if (it.type === 'crate') list.push([it.y + 1, () => woodCrate(ctx, px, py, Z)]);
    else if (it.type === 'pan') list.push([it.y + 0.5, () => pan(ctx, it, px, py, Z, now)]);
    else if (it.type === 'buried') list.push([it.y + 0.4, () => buried(ctx, px, py, Z, now)]);
    else if (it.type === 'plate' && it.full) list.push([it.y + 0.5, () => bob(ctx, '🥞', px, py, Z, now, 0.5)]);
    else if (ITEM[it.type]) list.push([it.y + 0.5, () => bob(ctx, ITEM[it.type], px, py, Z, now, 0.5)]);
  }
  list.push([s.y + 0.55, () => robot(ctx, s, v, images, sx, sy, Z, now)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, draw] of list) draw();

  // 3) 물속은 파랗게 일렁이고, 깜깜한 곳은 로봇 둘레만 보인다
  if (water) {
    ctx.fillStyle = `rgba(30,110,200,${0.16 + Math.sin(now * 1.3) * 0.04})`;
    ctx.fillRect(0, 0, v.w, v.h);
  }
  // 보이는 반경(sight: 꺼짐 1.2, 켬 3, 쌍 4.5)까지는 밝고 그 밖은 깜깜하다. v.light는 world가 부드럽게 바꾼 값
  if (s.region.dark) {
    const cx = sx(s.x), cy = sy(s.y) - s.alt * 0.8 * Z, r = Z * (v.light || sight(s));
    const g = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r + Z * 0.9);
    g.addColorStop(0, 'rgba(2,6,16,0)'); g.addColorStop(1, 'rgba(2,6,16,0.9)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, v.w, v.h);
    if (s.lampOn) {   // 조명: 로봇 둘레가 따뜻하게 밝아진다
      const l = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      l.addColorStop(0, 'rgba(255,240,190,0.16)'); l.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = l;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }
  // 찾은 빛나는 생물은 어둠 위에서도 빛난다
  for (const it of s.items) {
    if (it.type === 'creature' && s.found.has(it.id) && inView(it.x, it.y)) creature(ctx, sx(it.x), sy(it.y), Z, now);
  }
  drawFx(ctx, v, sx, sy, Z);
}
