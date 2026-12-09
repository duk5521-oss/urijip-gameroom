// 탐험 화면 그리기(임시 그림): 땅은 칸마다 단색과 간단한 무늬, 물체는 도형과 그림 글자.
// 진짜 땅 무늬·물체 그림은 Task 15에서 바꾼다. world.js가 view(카메라·효과)를 넘겨준다.
import { drawRobot } from './robotview.js';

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
  rollingRock: '🪨', dustDevil: '🌪️', oldProbe: '🛰️', geyser: '♨️', fountain: '⛲', flowerbed: '🌷', pigeons: '🕊️', trampoline: '🎪',
};
const ITEM = { creature: '✨', clam: '🐚', batter: '🥣', pan: '🍳', plate: '🍽️', sample: '🔴', parcel: '📦' };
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
    const p = f.t / f.dur;
    if (f.kind === 'ring') {
      ctx.strokeStyle = `rgba(${f.color || '230,210,170'},${(1 - p) * 0.8})`;
      ctx.lineWidth = Math.max(2, Z * 0.08 * (1 - p));
      ctx.beginPath(); ctx.ellipse(sx(f.x), sy(f.y), Z * (0.3 + p * 1.1), Z * (0.12 + p * 0.42), 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(${f.color},${(1 - p) * (f.a || 0.8)})`;
      ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y) - (f.z || 0) * Z, Z * f.r * (f.grow ? 1 + p : 1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
    }
  }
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
  for (const o of s.region.toys || []) if (inView(o.x, o.y)) list.push([o.y + 0.5, () => bob(ctx, TOY[o.kind] || '❓', sx(o.x), sy(o.y), Z, now)]);
  for (const b of s.boxesLeft) if (!b.hidden && inView(b.x, b.y)) list.push([b.y + 0.5, () => crate(ctx, sx(b.x), sy(b.y), Z)]);
  for (const it of s.items) if (ITEM[it.type] && !s.carrying.includes(it) && inView(it.x, it.y)) list.push([it.y + 0.5, () => bob(ctx, ITEM[it.type], sx(it.x), sy(it.y), Z, now, 0.5)]);
  list.push([s.y + 0.55, () => robot(ctx, s, v, images, sx, sy, Z, now)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, draw] of list) draw();

  drawFx(ctx, v, sx, sy, Z);

  // 3) 물속은 파랗게 일렁이고, 깜깜한 곳은 로봇 둘레만 보인다
  if (water) {
    ctx.fillStyle = `rgba(30,110,200,${0.16 + Math.sin(now * 1.3) * 0.04})`;
    ctx.fillRect(0, 0, v.w, v.h);
  }
  if (s.region.dark) {
    const cx = sx(s.x), cy = sy(s.y), r = Z * (s.lampOn ? 4.5 : 2.6);
    const g = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
    g.addColorStop(0, 'rgba(2,6,16,0)'); g.addColorStop(1, 'rgba(2,6,16,0.82)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, v.w, v.h);
  }
}
