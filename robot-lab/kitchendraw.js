// 로봇 식당 그리기: 팬·재료 통·식탁과 손님·말풍선, 든 것, 바라보는 칸 빛, 안내 화살표, 창고 어둠.
// 규칙과 상태는 cook.js(s.kitchen), 부르는 곳은 worlddraw.js. 그림이 없으면 단순한 도형으로 그린다.
// 캔버스 filter는 쓰지 않는다(아이패드 사파리).
import { stand } from './worlddraw.js';
import { loadImages } from './loadimg.js';
import { DISHES, FOODS, GUESTS } from './dishes.js';
import { COOK, actionAt } from './cook.js';
import { frontCell } from './gridmove.js';
import { reducedMotion } from './fx.js';

const TAU = Math.PI * 2, sin = Math.sin;
const PAN = Object.fromEntries(['empty', 'raw', 'golden', 'done'].map(k => [k, `img/kitchen/pan-${k}.webp`]));
const STOVE = 'img/world/kitchen/stove.webp', TABLE = 'img/world/kitchen/table.webp';
export const COLOR = { strawberry: '#e8343f', blueberry: '#3f5fc4', cheese: '#ffd23f', banana: '#ffe066', choco: '#6b3a1e', kimchi: '#e0572a', honey: '#f5a81c', pajeon: '#5fae3f' };
const HEAD = 0.66;       // 손님 머리 꼭대기: 식탁 칸 위로(칸)
const calm = reducedMotion() ? 0.3 : 1;   // 동작 줄이기: 흔들림을 줄인다

// ── 불러오기 ── 그림 경로 → 그림. 못 불러온 것은 빠지고(도형으로), 다시 부르면 빠진 것만 다시 받는다
export const KITCHEN_ART = new Map();
export async function loadKitchenArt(base = '') {
  const srcs = [...Object.values(PAN), STOVE, TABLE, ...Object.values(DISHES).map(d => d.img),
    ...Object.values(FOODS).flatMap(f => [f.img, f.bin]), ...Object.values(GUESTS).flatMap(g => [g.wait, g.happy])];
  await loadImages(srcs.map(s => base + s), (src, img) => KITCHEN_ART.set(src.slice(base.length), img)).ready;
  return KITCHEN_ART;
}

// ── 작은 도구 ──
const clamp01 = k => Math.max(0, Math.min(1, k));
const easeOut = k => 1 - (1 - clamp01(k)) ** 3;
const dprOf = ctx => (ctx.getTransform ? Math.abs(ctx.getTransform().a) || 1 : 1);
function oval(ctx, x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); }
function box(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * l, y + sin(a) * l); }
  ctx.fill();
}
// 번갈아 반짝이는 별 셋
function twinkles(ctx, cx, cy, R, now) {
  for (let i = 0; i < 3; i++) {
    const a = Math.max(0, sin(now * 3.4 + i * 2.1)), x = cx + Math.cos(i * 2.2 + 0.6) * R, y = cy + sin(i * 2.2 + 0.6) * R * 0.6;
    ctx.fillStyle = `rgba(120,70,0,${a * 0.5})`; star(ctx, x, y, R * 0.34 * a);
    ctx.fillStyle = `rgba(255,250,205,${a})`; star(ctx, x, y, R * 0.27 * a);
  }
}
// 김: 뭉게뭉게 오르며 스러진다. k: 세기
function steam(ctx, cx, cy, Z, now, k = 1) {
  for (let i = 0; i < 3; i++) {
    const q = (now * 0.55 + i / 3) % 1, r = Z * (0.05 + q * 0.08);
    oval(ctx, cx + (i - 1) * Z * 0.13 + sin(now * 2 + i * 2 + q * 4) * Z * 0.04, cy - q * Z * 0.5, r, r, `rgba(255,255,255,${0.55 * k * sin(q * Math.PI)})`);
  }
}
const cake = (ctx, cx, cy, r, c = '#e8a93a') => { oval(ctx, cx, cy + r * 0.12, r, r * 0.56, '#a8651c'); oval(ctx, cx, cy, r, r * 0.54, c); };

// 재료 하나(가운데 cx, cy, 폭 w)
function drawFood(ctx, id, cx, cy, w, art = KITCHEN_ART) {
  const img = art.get(FOODS[id].img), h = img ? w * img.height / img.width : w;
  const k = img ? Math.min(1, w / h) : 1;   // 세로로 긴 그림도 같은 크기로 보이게
  if (img) stand(ctx, img, cx, cy + h * k / 2, w * k, dprOf(ctx));
  else oval(ctx, cx, cy, w * 0.42, w * 0.42, COLOR[id]);
}
// 음식 한 접시(가운데 cx, cy, 폭 w). now를 주면 김이 오른다
export function drawDish(ctx, id, cx, cy, w, now = null, art = KITCHEN_ART) {
  const d = DISHES[id], img = d && art.get(d.img);
  if (!d) return;
  if (img) stand(ctx, img, cx, cy + w * img.height / img.width / 2, w, dprOf(ctx));
  else {
    oval(ctx, cx, cy + w * 0.12, w * 0.5, w * 0.27, '#f4f1ea');
    cake(ctx, cx, cy, w * 0.36);
    if (d.food) oval(ctx, cx, cy - w * 0.05, w * 0.17, w * 0.1, COLOR[d.food]);
  }
  if (now != null) steam(ctx, cx, cy - w * 0.3, w * 1.1, now, 0.8);
}

// ── 세운 것들: [정렬 y, 그리기] ── art: 그림 Map(없는 그림은 도형)
export function kitchenParts(ctx, s, v, art, sx, sy, Z, now, dpr) {
  const k = s.kitchen, out = [];
  if (!k || !k.seats) return out;
  const seen = o => { const x = sx(o.x), y = sy(o.y); return !v.w || (x > -Z * 1.5 && x < v.w + Z * 0.5 && y > -Z * 1.5 && y < v.h + Z * 2); };
  for (const [list, draw] of [[k.bins, drawBin], [k.pans, drawPan], [k.seats, drawSeat]]) {
    for (const o of list) if (seen(o)) out.push([o.y + 1.01, () => draw(ctx, o, art, sx(o.x), sy(o.y), Z, now, dpr, s)]);
  }
  return out;
}

function drawBin(ctx, b, art, px, py, Z, now, dpr) {
  const img = art.get(FOODS[b.food].bin), cx = px + Z / 2;
  oval(ctx, cx, py + Z * 0.9, Z * 0.5, Z * 0.13, 'rgba(0,0,0,0.32)');
  if (img) { stand(ctx, img, cx, py + Z * 0.98, Z * 0.98, dpr); return; }
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(px + Z * 0.06, py + Z * 0.4, Z * 0.88, Z * 0.56);
  ctx.fillStyle = '#a86a34'; ctx.fillRect(px + Z * 0.06, py + Z * 0.4, Z * 0.88, Z * 0.12);
  for (let i = 0; i < 3; i++) oval(ctx, px + Z * (0.26 + i * 0.24), py + Z * 0.34, Z * 0.15, Z * 0.15, COLOR[b.food]);
}

// 화구 위의 팬. 익는 모습은 그림이 바뀌는 것과 김으로만 보여 준다(시간 막대 없음)
const FLIP = 0.45;       // 뒤집힌 팬케이크가 공중에 떠 있는 시간(초)
function drawPan(ctx, p, art, px, py, Z, now, dpr) {
  const cx = px + Z / 2, by = py + Z, fy = py + Z * 0.21, stove = art.get(STOVE);   // fy: 화구 가운데
  oval(ctx, cx, py + Z * 0.95, Z * 0.52, Z * 0.12, 'rgba(0,0,0,0.3)');
  if (stove) stand(ctx, stove, cx, by, Z * 0.98, dpr);
  else {
    ctx.fillStyle = '#8b929e'; ctx.fillRect(px, py + Z * 0.3, Z, Z * 0.7);
    ctx.fillStyle = '#c9ced8'; ctx.fillRect(px, py + Z * 0.02, Z, Z * 0.4);
    oval(ctx, cx, fy, Z * 0.32, Z * 0.14, '#ff8a2c');
  }
  const w = Z * 0.9, h = w * 195 / 320, air = p.state === 'flipped' && p.t < FLIP ? p.t / FLIP : 0;
  const paint = (name, a) => {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const img = art.get(PAN[name]);
    if (img) stand(ctx, img, cx + w * 0.11, fy + h * 0.47, w, dpr);
    else {
      ctx.fillStyle = '#2b2d33'; ctx.fillRect(cx + w * 0.3, fy - h * 0.12, w * 0.3, h * 0.13);
      oval(ctx, cx, fy, w * 0.36, h * 0.42, '#33363e');
      if (name !== 'empty') cake(ctx, cx, fy, w * 0.26, { raw: '#f5e6b8', golden: '#e8a93a', done: '#c98428' }[name]);
    }
    ctx.restore();
  };
  const [from, to] = { empty: ['empty'], raw: ['raw', 'golden'], golden: ['golden'], flipped: ['golden', 'done'], done: ['done'] }[p.state];
  if (air) paint('empty', 1);
  else {
    paint(from, 1);
    if (to) paint(to, clamp01((p.t / COOK[p.state][1] - 0.4) / 0.6));
  }
  const lift = air ? 4 * air * (1 - air) * Z * 0.75 * (calm < 1 ? 0.5 : 1) : 0;
  if (air) {
    ctx.save();
    ctx.translate(cx, fy - Z * 0.04 - lift); ctx.scale(1, Math.max(0.15, Math.abs(Math.cos(air * TAU))));
    cake(ctx, 0, 0, Z * 0.25);
    ctx.restore();
  }
  if (p.food && !air) for (const [x, y] of [[-0.11, -0.03], [0.1, -0.05], [0, 0.04]]) drawFood(ctx, p.food, cx + x * Z, fy + (y - 0.02) * Z, Z * 0.2, art);
  if (p.state !== 'empty') steam(ctx, cx, fy - Z * 0.12, Z, now + p.x, { raw: 0.55, flipped: 0.8, golden: 1, done: 1 }[p.state]);
  if (p.state === 'golden' || p.state === 'done') twinkles(ctx, cx, fy, Z * 0.42, now);   // 이제 할 일이 있다
}

// 식탁과 손님. 앉아 기다리는 그림은 앞발을 식탁에 올리고 있어서 식탁 뒤에 세운다
function drawSeat(ctx, o, art, px, py, Z, now, dpr, s) {
  const cx = px + Z / 2, g = GUESTS[o.guest], eat = o.mood === 'eat', out = o.mood === 'leave';
  oval(ctx, cx, py + Z * 0.92, Z * 0.46, Z * 0.13, 'rgba(0,0,0,0.34)');
  if (g) {
    const puzzled = eat && !o.match && o.t < 0.6;   // 주문과 다르면 잠깐 갸웃하고는 기뻐한다
    const happy = (eat || out) && !puzzled, img = art.get(happy ? g.happy : g.wait);
    const show = o.mood === 'enter' ? easeOut(o.t / 0.6) : out ? 1 - clamp01((o.t - 0.35) / 0.6) : 1;
    const dy = (1 - show) * Z * 0.4 - (happy ? Math.abs(sin(o.t * 7)) * Z * 0.09 * calm : sin(now * 2 + o.x) * Z * 0.012);
    const foot = py + Z * 0.36 + dy, h = Z * (HEAD + 0.36);
    ctx.save();
    ctx.globalAlpha *= show;
    ctx.translate(cx, foot);
    if (puzzled) ctx.rotate(sin(o.t / 0.6 * Math.PI) * 0.26);
    if (img) stand(ctx, img, 0, 0, h * img.width / img.height, dpr);
    else {
      oval(ctx, 0, -h * 0.25, h * 0.32, h * 0.3, '#5b7fb8');
      oval(ctx, 0, -h * 0.68, h * 0.3, h * 0.3, '#e0a868');
      for (const i of [-1, 1]) oval(ctx, i * h * 0.1, -h * 0.7, h * 0.04, h * 0.05, '#2a1a10');
    }
    ctx.restore();
  }
  const table = art.get(TABLE);
  if (table) stand(ctx, table, cx, py + Z * 0.98, Z * 0.96, dpr);
  else {
    ctx.fillStyle = '#b8762c'; ctx.fillRect(cx - Z * 0.06, py + Z * 0.5, Z * 0.12, Z * 0.44);
    oval(ctx, cx, py + Z * 0.5, Z * 0.46, Z * 0.24, '#d8d2c4'); oval(ctx, cx, py + Z * 0.38, Z * 0.46, Z * 0.22, '#fffaf0');
  }
  if (eat && o.ate) {
    drawDish(ctx, o.ate, cx, py + Z * 0.24, Z * 0.6, now, art);
    if (o.match || o.t > 0.6) hearts(ctx, cx, py - Z * 0.55, Z, o.t);
  }
  if (o.dish && (o.mood === 'wait' || (o.mood === 'enter' && o.t > 0.5))) {
    // 로봇이 바로 뒤에 있으면 말풍선이 로봇을 가리지 않게 옅게
    const behind = Math.abs(s.x - o.x - 0.5) < 1 && s.y < o.y && s.y > o.y - 2.4;
    bubble(ctx, o.dish, cx, py - Z * (HEAD - 0.02), Z, art, behind ? 0.4 : 1, o.mood === 'enter' ? easeOut((o.t - 0.5) / 0.4) : 1);
  }
}
function hearts(ctx, cx, cy, Z, t) {
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.7 + i / 3) % 1, r = Z * 0.09 * sin(Math.min(1, q * 3) * Math.PI / 2), x = cx + (i - 1) * Z * 0.34 + sin(t * 3 + i) * Z * 0.03, y = cy - q * Z * 0.4;
    ctx.save();
    ctx.globalAlpha *= 1 - q;
    ctx.fillStyle = '#ff5d86'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, Z * 0.02);
    ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.5, x, y - r * 0.45); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 2, y - r * 0.4, x, y + r);
    ctx.stroke(); ctx.fill();
    ctx.restore();
  }
}
// 머리 위 말풍선. (cx, by): 꼬리 끝, a: 진하기, k: 나오는 정도
function bubble(ctx, dish, cx, by, Z, art, a, k) {
  const w = Z * 0.84, h = Z * 0.66, tail = Z * 0.1;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(cx, by);
  if (k < 1) ctx.scale(k, k);
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, Z * 0.035);
  ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#3a2a1e';
  box(ctx, -w / 2, -tail - h, w, h, Z * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-tail, -tail - 1); ctx.lineTo(0, 0); ctx.lineTo(tail, -tail - 1); ctx.stroke(); ctx.fill();
  box(ctx, -w / 2, -tail - h, w, h, Z * 0.2); ctx.fill();
  ctx.restore();
  if (k < 1) return;
  ctx.save(); ctx.globalAlpha *= a;
  drawDish(ctx, dish, cx, by - tail - h / 2, Z * 0.66, null, art);
  ctx.restore();
}

// 쓸 것도 집을 것도 없이 막힌 칸인가
function plain(s, x, y) {
  const at = o => o.x === x && o.y === y, r = s.region;
  return '#p'.includes((r.map[y] || '')[x] || '#') && ![r.stations, r.toys, r.fun, s.boxesLeft].some(l => l && l.some(at));
}

// ── 바라보는 칸 빛: 땅 바로 위. 할 일이 있는 칸은 환하게, 없으면 바라보는 칸만 은은하게 ──
export function drawFront(ctx, s, sx, sy, Z, now) {
  if (!s.kitchen || !s.kitchen.seats || s.air || s.alt > 0) return;
  const todo = ['left', 'right'].map(side => actionAt(s, side)).filter(a => a && a.act !== 'refuse').map(a => a.at);
  const [x, y] = todo[0] || frontCell(s), on = todo.length > 0;
  if (!on && s.go) return;   // 걷는 동안은 깜빡거리지 않게
  if (!on && plain(s, x, y)) return;   // 벽·조리대 장식은 쓸 수 있는 것처럼 보이지 않게
  const g = on ? 0.1 + 0.03 * sin(now * 5) : -0.08, px = sx(x - g), py = sy(y - g), w = (1 + g * 2) * Z;
  ctx.save();
  box(ctx, px, py, w, w, Z * 0.2);
  ctx.fillStyle = on ? 'rgba(255,226,110,0.5)' : 'rgba(255,250,215,0.16)'; ctx.fill();
  ctx.lineWidth = Math.max(2, Z * (on ? 0.06 : 0.03)); ctx.strokeStyle = on ? 'rgba(255,196,0,0.95)' : 'rgba(255,240,180,0.5)'; ctx.stroke();
  ctx.restore();
}

// ── 든 것: 로봇 곁에. (gx, foot): 로봇 발 ──
export function drawHold(ctx, s, gx, foot, Z, now, art = KITCHEN_ART) {
  if (!s.kitchen || !s.kitchen.hold) return;
  const [fx, fy] = s.facing;
  s.kitchen.hold.forEach((h, i) => {
    const x = gx + (fx || (i ? -1 : 1)) * Z * 0.5 + (fx ? i * fx * Z * 0.3 : 0);
    const y = foot - Z * (0.34 + (fx ? i * 0.12 : 0)) + fy * Z * 0.1 + sin(now * 3 + i) * Z * 0.02;
    oval(ctx, x, y, Z * 0.3, Z * 0.3, 'rgba(255,255,255,0.4)');
    if (h.kind === 'food') drawFood(ctx, h.id, x, y, Z * 0.44, art);
    else drawDish(ctx, h.id, x, y, Z * 0.56, now, art);
  });
}

// ── 안내 화살표 ── t: { x, y }(칸). 목표가 보이면 그 위에서 통통, 안 보이면 로봇 곁에서 그쪽을 가리킨다.
// rects: 화면 단추 자리 [[x0, y0, x1, y1]](그 밑에 깔린 목표는 안 보이는 것으로 친다)
export function drawArrow(ctx, s, v, t, sx, sy, Z, now, rects = []) {
  const k = s.kitchen, tx = sx(t.x + 0.5), ty = sy(t.y + 0.5), bottom = v.port ? v.h - v.pad : v.h, hop = Math.abs(sin(now * 4)) * Z * 0.16 * calm;
  const inside = (x, y, m) => x > m && x < v.w - m && y > m && y < bottom - m && !rects.some(r => x > r[0] - m / 2 && x < r[2] + m / 2 && y > r[1] - m / 2 && y < r[3] + m / 2);
  ctx.save();
  if (inside(tx, ty, Z * 0.35)) {
    const p = (now * 0.9) % 1;
    ctx.strokeStyle = `rgba(255,214,60,${1 - p})`; ctx.lineWidth = Math.max(3, Z * 0.07);
    ctx.beginPath(); ctx.ellipse(tx, ty + Z * 0.1, Z * (0.5 + p * 0.35), Z * (0.42 + p * 0.3), 0, 0, TAU); ctx.stroke();
    twinkles(ctx, tx, ty, Z * 0.62, now);
    const seat = k && k.seats.find(o => o.x === t.x && o.y === t.y);
    const tip = ty - Z * (seat ? HEAD + 1.32 : 0.62);
    const onBot = !seat && Math.abs(s.x - t.x - 0.5) < 0.7 && s.y < t.y && s.y > t.y - 1.8;   // 위에 로봇이 서 있으면 아래에서 가리킨다
    if (!onBot && inside(tx, tip - Z * 0.3, Z * 0.2)) arrow(ctx, tx, tip - hop, Math.PI / 2, Z * 0.62);
    else arrow(ctx, tx, ty + Z * 0.62 + hop, -Math.PI / 2, Z * 0.62);   // 위에 자리가 없으면 아래에서 위로
  } else {
    const x = sx(s.x), y = sy(s.y) - Z * (0.3 + s.alt * 0.8), a = Math.atan2(ty - y, tx - x), r = Z * 1.2 + hop;
    arrow(ctx, x + Math.cos(a) * r, y + sin(a) * r, a, Z * 0.62);
  }
  ctx.restore();
}
// 끝이 (x, y)에 닿고 a쪽을 가리키는 통통한 화살표(길이 L)
function arrow(ctx, x, y, a, L) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath();
  for (const [u, w] of [[0, 0], [-0.52, 0.42], [-0.52, 0.18], [-1, 0.18], [-1, -0.18], [-0.52, -0.18], [-0.52, -0.42]]) ctx.lineTo(u * L, w * L);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4a2600'; ctx.lineWidth = L * 0.24; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = L * 0.13; ctx.stroke();
  ctx.fillStyle = '#ffc21a'; ctx.fill();
  ctx.restore();
}

// ── 한 구역만 어둡게(창고). v.light: 로봇 둘레 밝은 반경(칸) ──
// 칸당 M점짜리 작은 캔버스에 어둠을 그리고 빛을 파낸 뒤 화면 크기로 늘려 붙인다(부드럽고 가볍다)
const M = 16, FEATHER = 0.6, DARK = 0.74;
const masks = new WeakMap();
let sheet = null;
// 구역 모양의 어둠: 가장자리가 FEATHER칸에 걸쳐 번진다. 지도 끝에 닿은 쪽은 번지지 않는다. 못 만들면 null
function maskOf(a, W, H) {
  if (masks.has(a)) return masks.get(a);
  const c = document.createElement('canvas');
  c.width = (a.w + 2) * M; c.height = (a.h + 2) * M;
  const g = c.getContext('2d');
  let out = null;
  if (g) {
    const smooth = q => { const k = clamp01(q / FEATHER + 0.5); return k * k * (3 - 2 * k); };
    // i: 구역 왼쪽(위) 끝에서 몇 칸 안쪽인가
    const side = (i, n, open0, open1) => (open0 ? smooth(i) : 1) * (open1 ? smooth(n - i) : 1);
    const im = g.createImageData(c.width, c.height);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const k = side((x + 0.5) / M - 1, a.w, a.x > 0, a.x + a.w < W) * side((y + 0.5) / M - 1, a.h, a.y > 0, a.y + a.h < H), i = (y * c.width + x) * 4;
      im.data[i] = 2; im.data[i + 1] = 6; im.data[i + 2] = 16; im.data[i + 3] = 255 * DARK * k;
    }
    g.putImageData(im, 0, 0);
    out = c;
  }
  masks.set(a, out);
  return out;
}
export function areaDark(ctx, s, v, sx, sy, Z) {
  const q = M / Z, H = s.tiles.length, W = s.tiles[0].length;
  for (const a of s.region.areas || []) {
    if (!a.dark || sx(a.x - 1) > v.w || sx(a.x + a.w + 1) < 0 || sy(a.y - 1) > v.h || sy(a.y + a.h + 1) < 0) continue;
    const m = maskOf(a, W, H);
    if (!sheet) sheet = document.createElement('canvas');
    const w = Math.ceil(v.w * q), h = Math.ceil(v.h * q), g = m && sheet.getContext('2d');
    if (!g) return;
    if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; }
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    g.drawImage(m, sx(a.x - 1) * q, sy(a.y - 1) * q);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r0, r1, k) => {
      const l = g.createRadialGradient(x, y, r0 * M, x, y, r1 * M);
      l.addColorStop(0, `rgba(0,0,0,${k})`); l.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = l; g.fillRect(x - r1 * M, y - r1 * M, r1 * M * 2, r1 * M * 2);
    };
    const r = v.light || 1.8, bins = (s.kitchen && s.kitchen.bins || []).filter(b => b.x >= a.x && b.x < a.x + a.w && b.y >= a.y && b.y < a.y + a.h);
    for (const b of bins) hole(sx(b.x + 0.5) * q, sy(b.y + 0.4) * q, 0.3, 1.1, 0.5);
    hole(sx(s.x) * q, (sy(s.y) - s.alt * 0.8 * Z) * q, r * 0.8, r + 0.9, 1);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sheet, 0, 0, w / q, h / q);
    // 재료 통은 어둠 속에서도 희미하게 따뜻한 빛이 난다
    ctx.globalCompositeOperation = 'lighter';
    for (const b of bins) {
      const x = sx(b.x + 0.5), y = sy(b.y + 0.45), R = Z * 1.1, l = ctx.createRadialGradient(x, y, 0, x, y, R);
      l.addColorStop(0, 'rgba(255,190,90,0.2)'); l.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = l; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    }
    ctx.restore();
  }
}
