// 로봇 식당 그리기: 조리 기구와 넣은 재료, 재료 선반, 손님과 긴 식탁, 먹보 통, 벽에 걸린 것, 든 것, 바라보는 칸 빛(안내 화살표는 guideui.js).
// 규칙과 상태는 cook.js(s.kitchen), 부르는 곳은 worlddraw.js. 그림이 없으면 단순한 도형으로 그린다.
// 잠깐 하는 몸짓(천 걷기, 꿀꺽, 고개 젓기, 틀린 재료 튀어나오기)은 kitchenEvent가 때를 적어 두고 여기서 그린다.
// 캔버스 filter는 쓰지 않는다(아이패드 사파리).
import { stand } from './worlddraw.js';
import { loadImages } from './loadimg.js';
import { DISHES, FOODS, GUESTS, MYSTERY, TOOLS } from './dishes.js';
import { COOK, actionAt, judge, readySeat } from './cook.js';
import { frontCell } from './gridmove.js';
import { reducedMotion, unveil } from './fx.js';
import { HEAD, twinkles } from './guideui.js';
export { drawArrow } from './guideui.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math;
const I = 'img/kitchen/', pics = (...names) => Object.fromEntries(names.map(n => [n, `${I}${n}.webp`]));
const PIC = pics('pan-empty', 'pan-raw', 'pan-golden', 'pan-done', 'mixer', 'mixer-on', 'pot', 'pot-on', 'oven', 'oven-on', 'oven-open', 'cover', 'cover-big', 'trash', 'trash-open', 'trash-full');
const MYSTERY_IMG = `${I}${MYSTERY}.webp`;
export const COLOR = { dough: '#f3e2b0', strawberry: '#e8343f', kimchi: '#e0572a', milk: '#e6f1fb', banana: '#ffe066', tomato: '#d92b1c', pajeon: '#5fae3f', noodle: '#f2c84b', egg: '#fff4e0', cheese: '#ffd23f', choco: '#6b3a1e', bread: '#d98a35', meat: '#a8403a', rice: '#f6f3ea' };
const calm = reducedMotion() ? 0.3 : 1;   // 동작 줄이기: 흔들림을 줄인다

// ── 불러오기 ── 그림 경로 → 그림. 못 불러온 것은 빠지고(도형으로), 다시 부르면 빠진 것만 다시 받는다
export const KITCHEN_ART = new Map();
export async function loadKitchenArt(base = '') {
  const srcs = [...Object.values(PIC), MYSTERY_IMG, ...Object.values(DISHES).map(d => d.img),
    ...Object.values(FOODS).flatMap(f => [f.img, f.bin]), ...Object.values(GUESTS).flatMap(g => [g.wait, g.happy])];
  await loadImages(srcs.map(s => base + s), (src, img) => KITCHEN_ART.set(src.slice(base.length), img)).ready;
  return KITCHEN_ART;
}

// ── 잠깐 하는 몸짓 ── s.kitchen → 언제 무엇이 일어났나(탐험이 돈 초)
const shows = new WeakMap();
function showOf(k) {
  // cover: 천이 걷히기 시작하는 때(칸), put·bad·toss·out: 기구 id마다, no: 자리마다, gulp: 먹보 통, hint: 반짝일 선반과 기구
  if (!shows.has(k)) shows.set(k, { cover: {}, put: {}, bad: {}, toss: {}, out: {}, no: {}, gulp: null, hint: null });
  return shows.get(k);
}
const spot = o => `${o.x},${o.y}`;
export const UNVEIL = 0.8;   // 천 하나가 다 날아가기까지(초)
const NO = 0.9, OUT = 2.4, TOSS = 1.5, GULP = [0.34, 0.62, 2.1];   // GULP: 삼키는 때, 배부른 때, 돌아오는 때(초)

export function kitchenEvent(s, e, now) {
  const k = s.kitchen, S = showOf(k);
  if (e.type === 'open' && e.foods) for (const o of unveil(s, e)) S.cover[spot(o)] = now + o.delay;
  else if (e.type === 'put') S.put[e.id] = now;
  else if (e.type === 'no') S.no[e.seat] = now;
  else if (e.type === 'gulp') S.gulp = { at: now, dish: e.kind === 'dish', id: e.id, x: s.x, y: s.y };
  else if (e.type === 'mystery') S.out[e.id] = { at: now, foods: e.why === 'food' ? [...e.wrong] : [] };
  else if (e.type === 'plated') delete S.out[e.id];
  else if (e.type === 'short' || (e.type === 'funny' && e.kind === 'flipfail')) {
    const d = facing(s);
    if (d) (e.type === 'short' ? S.bad : S.toss)[d.id] = now;
  }
}
const facing = s => { const [x, y] = [Math.floor(s.x) + s.facing[0], Math.floor(s.y) + s.facing[1]]; return s.kitchen.devices.find(d => d.x === x && d.y === y); };
// 선반과 기구를 until까지 반짝인다. foods·tools: id 목록
export function kitchenHint(s, foods, tools, until) { showOf(s.kitchen).hint = { foods, tools, until }; }
export const hinted = (s, now) => { const h = showOf(s.kitchen).hint; return h && now < h.until ? h : null; };

// ── 작은 도구 ──
const clamp01 = k => max(0, min(1, k));
const easeOut = k => 1 - (1 - clamp01(k)) ** 3;
const spring = k => (k >= 1 ? 1 : k <= 0 ? 0 : 1 - Math.exp(-6 * k) * cos(k * 9));   // 통 튀어나와 자리 잡는다
const since = (at, now, dur) => (at == null || now < at || now > at + dur ? null : (now - at) / dur);
const dprOf = ctx => (ctx.getTransform ? Math.abs(ctx.getTransform().a) || 1 : 1);
const isShut = (k, o) => (o.food ? FOODS[o.food] : TOOLS[o.tool]).open > k.stage;
const waiting = k => k.seats.filter(o => o.mood === 'wait' || o.mood === 'enter');
const wants = (k, dish) => waiting(k).find(o => o.dish === dish);
function oval(ctx, x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, max(0, rx), max(0, ry), 0, 0, TAU); ctx.fill(); }
function box(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// 둥글게 스러지는 빛. c: 'r,g,b'
function glow(ctx, x, y, rx, ry, c, a) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.55, `rgba(${c},${a * 0.55})`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
// (x, y)를 가운데로 k배, a만큼 기울여 그린다
function pose(ctx, x, y, k, a, draw) {
  ctx.save();
  ctx.translate(x, y); if (a) ctx.rotate(a); if (k !== 1) ctx.scale(k, k);
  draw();
  ctx.restore();
}
// 김: 뭉게뭉게 오르며 스러진다. k: 세기
function steam(ctx, cx, cy, Z, now, k = 1, c = '255,255,255') {
  for (let i = 0; i < 4; i++) {
    const q = (now * 0.5 + i / 4) % 1, r = Z * (0.06 + q * 0.1);
    oval(ctx, cx + (i - 1.5) * Z * 0.12 + sin(now * 2 + i * 2 + q * 4) * Z * 0.05, cy - q * Z * 0.6, r, r, `rgba(${c},${0.5 * k * sin(q * PI)})`);
  }
}
// 기구 밑에서 넘실거리는 불꽃
function flames(ctx, cx, y, rx, Z, now) {
  glow(ctx, cx, y, rx * 1.5, Z * 0.3, '255,140,30', 0.5);
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3, x = cx + u * rx, h = Z * (0.13 + 0.05 * sin(now * 13 + i * 2.3)) * (1 - u * u * 0.35), w = Z * 0.055;
    for (const [k, c] of [[1, '#ff6a1c'], [0.6, '#ffd84a']]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x - w * k, y); ctx.quadraticCurveTo(x - w * k, y - h * k * 0.5, x + sin(now * 9 + i) * w * 0.5, y - h * k); ctx.quadraticCurveTo(x + w * k, y - h * k * 0.5, x + w * k, y); ctx.fill();
    }
  }
}
// 뒤에서 도는 햇살. c: 'r,g,b'
function rays(ctx, cx, cy, R, now, c, a = 0.75) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, `rgba(255,252,225,${a})`); g.addColorStop(0.5, `rgba(${c},${a * 0.7})`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) { const t = i * TAU / 24 + now * 0.5 * calm, r = i % 2 ? R : R * 0.62; ctx.lineTo(cx + cos(t) * r, cy + sin(t) * r); }
  ctx.fill();
}
const cake = (ctx, cx, cy, r, c = '#e8a93a') => { oval(ctx, cx, cy + r * 0.12, r, r * 0.56, '#a8651c'); oval(ctx, cx, cy, r, r * 0.54, c); };
function tick(ctx, x, y, r) {   // 초록 동그라미와 흰 체크
  oval(ctx, x, y, r * 1.18, r * 1.18, '#ffffff'); oval(ctx, x, y, r, r, '#1fae52');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.32; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.02); ctx.lineTo(x - r * 0.1, y + r * 0.38); ctx.lineTo(x + r * 0.5, y - r * 0.36); ctx.stroke();
}
function cross(ctx, x, y, r) {   // 이건 아니에요: 보라 동그라미와 흰 가위표
  oval(ctx, x, y, r * 1.18, r * 1.18, '#ffffff'); oval(ctx, x, y, r, r, '#7a4fd0');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.34; ctx.lineCap = 'round';
  ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(x - r * 0.4, y - r * 0.4 * d); ctx.lineTo(x + r * 0.4, y + r * 0.4 * d); } ctx.stroke();
}

function ask(ctx, x, y, r) {   // 이대로 하면 뭐가 될까: 보라 동그라미와 흰 물음표
  oval(ctx, x, y, r * 1.18, r * 1.18, '#ffffff'); oval(ctx, x, y, r, r, '#7a4fd0');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - r * 0.24, r * 0.3, PI, PI * 2.4); ctx.lineTo(x, y + r * 0.24); ctx.stroke();
  oval(ctx, x, y + r * 0.6, r * 0.16, r * 0.16, '#ffffff');
}

// 재료 하나(가운데 cx, cy, 긴 쪽 w)
function drawFood(ctx, id, cx, cy, w, art = KITCHEN_ART) {
  const img = art.get(FOODS[id].img), k = img ? min(1, img.width / img.height) : 1;
  if (img) stand(ctx, img, cx, cy + w * k * img.height / img.width / 2, w * k, dprOf(ctx));
  else oval(ctx, cx, cy, w * 0.42, w * 0.42, COLOR[id]);
}
// 음식 한 접시(가운데 cx, cy, 폭 w). now를 주면 김이 오른다. 수수께끼 요리도 그린다
const dishImg = (id, art) => art.get(id === MYSTERY ? MYSTERY_IMG : DISHES[id] && DISHES[id].img);
export function drawDish(ctx, id, cx, cy, w, now = null, art = KITCHEN_ART) {
  const d = DISHES[id], img = dishImg(id, art);
  if (!d && id !== MYSTERY) return;
  if (img) stand(ctx, img, cx, cy + w * img.height / img.width / 2, w, dprOf(ctx));
  else {
    oval(ctx, cx, cy + w * 0.12, w * 0.5, w * 0.27, '#f4f1ea');
    if (d) d.foods.forEach((f, i) => oval(ctx, cx + (i - (d.foods.length - 1) / 2) * w * 0.22, cy, w * 0.17, w * 0.13, COLOR[f]));
    else cake(ctx, cx, cy, w * 0.34, '#8a5bd8');
  }
  const drink = d && d.tool === 'mixer';
  if (now != null && !drink) steam(ctx, cx, cy - w * 0.25, w * 1.1, now, 0.8, id === MYSTERY ? '214,190,255' : undefined);
}
// 긴 쪽이 size인 음식(키 큰 컵도 접시와 같은 크기로 보인다)
export function drawMeal(ctx, id, cx, cy, size, now = null, art = KITCHEN_ART) {
  const img = dishImg(id, art);
  drawDish(ctx, id, cx, cy, img ? size * min(1, img.width / img.height) : size, now, art);
}
// 동그라미 속 손님 얼굴: 이 음식을 기다리는 손님
function face(ctx, seat, x, y, r, art) {
  const g = GUESTS[seat.guest], img = g && art.get(g.wait);
  oval(ctx, x, y, r * 1.16, r * 1.16, '#ffffff'); oval(ctx, x, y, r * 1.06, r * 1.06, '#1fae52'); oval(ctx, x, y, r * 0.9, r * 0.9, '#fff0c4');
  if (!img) return;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, TAU); ctx.clip();
  stand(ctx, img, x, y - r * 0.86 + r * 2.3 * img.height / img.width, r * 2.3, dprOf(ctx));
  ctx.restore();
}

// ── 세운 것들: [정렬 y, 그리기] ── art: 그림 Map(없는 그림은 도형), spr(이름): 지역 그림(worldart.js의 sprite)
export function kitchenParts(ctx, s, v, art, sx, sy, Z, now, dpr, spr = () => null) {
  const k = s.kitchen, out = [], r = s.region;
  if (!k || !k.seats) return out;
  const seen = o => { const x = sx(o.x), y = sy(o.y); return !v.w || (x > -Z * 1.5 && x < v.w + Z * 0.5 && y > -Z * 1.5 && y < v.h + Z * 2); };
  const env = { s, k, S: showOf(k), art, Z, now, dpr, spr, hint: hinted(s, now), lamp: s.ab.tools.lamp && waiting(k)[0], sink: sinkOf(v, sy, Z, r) };
  for (const o of r.hangs || []) out.push([1, () => drawHang(ctx, o, sx(o.x), sy(o.y), env)]);
  for (const [list, draw] of [[k.bins, drawBin], [k.devices, drawDevice], [k.seats, drawSeat], [k.trash ? [k.trash] : [], drawTrash]]) {
    for (const o of list) if (seen(o)) out.push([o.y + 1.01, () => draw(ctx, o, sx(o.x), sy(o.y), env)]);
  }
  for (const o of r.tables || []) out.push([o.y + 1.02, () => { drawTable(ctx, o, sx(o.x), sy(o.y), env); for (const q of k.seats) if (seen(q)) drawPlate(ctx, q, sx(q.x), sy(q.y), env); }]);
  return out;
}
// 식탁 앞면이 지도 아래로 내려가는 깊이(칸): 납작한 휴대폰에서는 화면(세로는 조종 띠)에 잘리지 않게 얕게
const sinkOf = (v, sy, Z, r) => (v.h ? max(0.04, min(0.28, ((v.port ? v.h - v.pad : v.h) - sy(r.map.length)) / Z)) : 0.28);
const TABLE = 0.837;   // 식탁 그림 높이(칸, 폭 5/3칸)
const tableTop = (py, e) => py + e.Z * (1 + e.sink - TABLE);

// 벽에 걸린 것: 냄비와 등은 살랑살랑 흔들리고, 등은 빛나고, 창밖으로 구름이 지나간다. (x, y): 그림 가운데
function drawHang(ctx, o, x, y, { spr, Z, now, dpr }) {
  const sp = spr(o.art), w = o.w * Z;
  if (!sp) return;
  const h = w * sp.img.height / sp.img.width, top = y - h / 2, sway = { potRack: 0.018, hangLamp: 0.035 }[o.art] || 0;
  if (o.art === 'hangLamp') glow(ctx, x, y + h * 0.45, Z * 0.9, Z * 0.8, '255,222,130', 0.36 + 0.04 * sin(now * 2.3 + o.x));
  if (!sway) {
    stand(ctx, sp.img, x, y + h / 2, w, dpr);
    if (o.art === 'window') clouds(ctx, x - w / 2, top, w, h, now + o.x * 7);
    return;
  }
  ctx.save();
  ctx.translate(x, top); ctx.rotate(sin(now * 1.3 + o.x) * sway * calm);
  ctx.drawImage(sp.img, -w / 2, 0, w, h);
  ctx.restore();
}
function clouds(ctx, x, y, w, h, now) {
  ctx.save();
  ctx.beginPath();
  for (const u of [0.24, 0.52]) ctx.rect(x + w * u, y + h * 0.2, w * 0.235, h * 0.24);   // 위쪽 유리 두 장
  ctx.clip();
  for (let i = 0; i < 2; i++) {
    const cx = x + w * (0.1 + ((now * 0.025 + i * 0.5) % 1) * 0.85), cy = y + h * (0.29 + i * 0.05);
    for (const [u, r] of [[-0.05, 0.028], [0, 0.042], [0.05, 0.03]]) oval(ctx, cx + w * u, cy, w * r * 1.3, w * r, 'rgba(255,255,255,0.9)');
  }
  ctx.restore();
}

// 필요한 곳의 노란 빛(k: 세기), 초록은 준비됨
function beacon(ctx, cx, cy, Z, now, c, k) {
  glow(ctx, cx, cy, Z * 0.86, Z * 0.8, c, (0.75 + 0.2 * sin(now * 6)) * k);
}
// 천이 덮였나: 1이면 덮임, 0~1이면 걷히는 중(걷힌 정도), null이면 없음
function cloth(o, e) {
  if (isShut(e.k, o)) return 0;
  const at = e.S.cover[spot(o)];
  return at == null || e.now > at + UNVEIL ? null : max(0, (e.now - at) / UNVEIL);
}
// 천: 살짝 움츠렸다가 위로 휙 날아가며 돈다. w: 폭, foot: 바닥
function drawCloth(ctx, name, k, cx, foot, w, { art, Z, dpr }) {
  const img = art.get(PIC[name]), h = img ? w * img.height / img.width : w * 0.85, dip = k < 0.2 ? sin(k / 0.2 * PI) * 0.12 : 0, up = easeOut((k - 0.2) / 0.8);
  ctx.save();
  ctx.globalAlpha *= 1 - clamp01((k - 0.65) / 0.35);
  ctx.translate(cx + up * Z * 0.5, foot - up * Z * 1.7);
  if (up) ctx.rotate(up * 0.9);
  if (k) ctx.scale(1 + dip + up * 0.25, 1 - dip - up * 0.3);
  if (img) stand(ctx, img, 0, 0, w, dpr);
  else { ctx.fillStyle = '#4d9be0'; box(ctx, -w / 2, -h, w, h, w * 0.2); ctx.fill(); ctx.fillStyle = '#ffffff'; for (const u of [-0.3, 0, 0.3]) ctx.fillRect(w * u - w * 0.06, -h, w * 0.12, h); }
  ctx.restore();
}

function drawBin(ctx, b, px, py, e) {
  const { art, Z, now, dpr, hint, lamp } = e, img = art.get(FOODS[b.food].bin), cx = px + Z / 2, foot = py + Z * 0.95, c = cloth(b, e);
  const lit = c !== 0 && hint && hint.foods.includes(b.food), soft = c !== 0 && !lit && lamp && DISHES[lamp.dish].foods.includes(b.food);
  if (lit) beacon(ctx, cx, py + Z * 0.5, Z, now, '255,214,40', 1);
  else if (soft) beacon(ctx, cx, py + Z * 0.5, Z, now * 0.3, '255,236,150', 0.6);
  oval(ctx, cx, py + Z * 0.92, Z * 0.48, Z * 0.1, 'rgba(0,0,0,0.3)');
  if (c !== 0) pose(ctx, cx, foot, lit ? 1 + 0.06 * abs(sin(now * 5)) * calm : 1, 0, () => {
    if (img) { stand(ctx, img, 0, 0, Z * 0.94, dpr); return; }
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(-Z * 0.44, -Z * 0.56, Z * 0.88, Z * 0.56);
    ctx.fillStyle = '#a86a34'; ctx.fillRect(-Z * 0.44, -Z * 0.56, Z * 0.88, Z * 0.12);
    for (let i = 0; i < 3; i++) oval(ctx, Z * (-0.24 + i * 0.24), -Z * 0.62, Z * 0.15, Z * 0.15, COLOR[b.food]);
  });
  if (lit) twinkles(ctx, cx, py + Z * 0.45, Z * 0.5, now);
  if (c != null) drawCloth(ctx, 'cover', c, cx, foot, Z * 0.98, e);
}

// ── 조리 기구 ── 시간 막대 없이 그림과 김, 불꽃으로만 보여 준다
// w: 폭, foot: 바닥, dx: 그림 가운데를 옆으로, at: 재료가 담기는 가운데, size: 재료 크기(칸), dish: 다 된 음식 자리와 크기
const RIG = {
  pan: { w: 0.98, foot: 0.74, dx: 0.12, at: [0, 0.41], size: 0.36, dish: [0, 0.27, 0.86] },
  mixer: { w: 0.7, foot: 0.88, dx: 0.07, at: [-0.02, 0.1], size: 0.27, dish: [0.04, 0.36, 0.92] },
  pot: { w: 0.94, foot: 0.84, dx: 0, at: [0, 0.24], size: 0.34, dish: [0, 0.2, 0.82] },
  oven: { w: 0.94, foot: 0.9, dx: 0, at: [-0.09, 0.42], size: 0.27, dish: [-0.03, 0.44, 0.78] },
};
const SPREAD = { 1: [[0, 0]], 2: [[-0.42, 0.04], [0.42, -0.04]], 3: [[-0.5, 0.14], [0.5, 0.14], [0, -0.22]] };
const FLIP = 0.5;       // 뒤집힌 음식이 공중에 떠 있는 시간(초)
const hot = d => d.state === 'cook' || d.state === 'flip' || d.state === 'stir';
const doughy = d => d.foods.includes('dough');

// 기구에 맞는 그림 이름들: [[이름, 진하기]]
function rigArt(d) {
  if (d.tool === 'mixer') return [[d.state === 'cook' ? 'mixer-on' : 'mixer', 1]];
  if (d.tool === 'pot') return [[d.state === 'stir' ? 'pot-on' : 'pot', 1]];
  if (d.tool === 'oven') return [[d.state === 'cook' ? 'oven-on' : d.state === 'done' ? 'oven-open' : 'oven', 1]];
  if (!doughy(d) || d.state === 'done') return [['pan-empty', 1]];
  if (d.state === 'cook') return d.flipped ? [['pan-golden', 1], ['pan-done', clamp01(d.t / COOK.flipped)]] : [['pan-raw', 1], ['pan-golden', clamp01((d.t / COOK.pan - 0.3) / 0.7)]];
  return [[d.state === 'flip' ? 'pan-golden' : 'pan-raw', 1]];
}

function drawDevice(ctx, d, px, py, e) {
  const { art, Z, now, dpr, hint, k, S } = e, rig = RIG[d.tool], cx = px + Z / 2, c = cloth(d, e);
  oval(ctx, cx, py + Z * (rig.foot - 0.03), Z * rig.w * 0.46, Z * 0.09, 'rgba(0,0,0,0.32)');
  if (c === 0) { drawCloth(ctx, 'cover-big', 0, cx, py + Z * 0.92, Z * 0.98, e); return; }
  const ready = readySeat(k, d), lit = hint && hint.tools.includes(d.tool), bad = since(S.bad[d.id], now, 0.5), put = since(S.put[d.id], now, 0.35);
  if (ready) beacon(ctx, cx, py + Z * 0.42, Z, now, '70,255,120', 1.1);
  else if (lit) beacon(ctx, cx, py + Z * 0.42, Z, now, '255,214,40', 1);
  if (hot(d) && d.tool !== 'mixer' && d.tool !== 'oven') flames(ctx, cx, py + Z * rig.foot, Z * 0.3, Z, now + d.x);
  const buzz = d.state === 'cook' && d.tool === 'mixer' ? sin(now * 70) * 0.014 : bad != null ? sin(bad * PI * 6) * 0.05 * (1 - bad) : 0;
  const air = d.tool === 'pan' && d.state === 'cook' && d.flipped && d.t < FLIP ? d.t / FLIP : null, stuck = since(S.toss[d.id], now, TOSS);
  ctx.save();
  ctx.translate(cx + buzz * Z * calm, py + Z * rig.foot);
  if (put != null) ctx.scale(1 + sin(put * PI) * 0.09, 1 - sin(put * PI) * 0.12);   // 재료를 받아 말랑
  for (const [name, a] of air != null || stuck != null ? [['pan-empty', 1]] : rigArt(d)) {
    if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha *= a;
    const img = art.get(PIC[name]);
    if (img) stand(ctx, img, rig.dx * Z, 0, rig.w * Z, dpr); else plainRig(ctx, d, name, Z);
    ctx.restore();
  }
  ctx.restore();
  if (d.state === 'cook' && d.tool === 'oven') glow(ctx, cx + rig.at[0] * Z, py + rig.at[1] * Z, Z * 0.42, Z * 0.34, '255,190,60', 0.4 + 0.25 * sin(now * 7));
  const ix = cx + rig.at[0] * Z, iy = py + rig.at[1] * Z;
  if (d.tool === 'mixer' && d.state === 'cook') swirl(ctx, d, ix, iy, e);
  else if (d.state !== 'done' && !(d.tool === 'oven' && d.state === 'cook') && air == null && stuck == null) inside(ctx, d, ix, iy, e);
  if (air != null) tossed(ctx, d, ix, iy - 4 * air * (1 - air) * Z * 0.95 * (calm < 1 ? 0.5 : 1), air * TAU, e);
  if (hot(d) && air == null) steam(ctx, ix, iy - Z * (d.tool === 'oven' ? 0.45 : 0.12), Z, now + d.x, { cook: 0.75, flip: 1, stir: 1 }[d.state]);
  if (d.state === 'done') finished(ctx, d, cx, py, e);
  else if (lit || ready) twinkles(ctx, cx, py + Z * 0.38, Z * 0.52, now);
  if (c != null) drawCloth(ctx, 'cover-big', c, cx, py + Z * 0.92, Z * 0.98, e);
}
// 그림이 없을 때의 기구. (0, 0): 바닥 가운데
function plainRig(ctx, d, name, Z) {
  if (d.tool === 'pan') {
    ctx.fillStyle = '#2b2d33'; ctx.fillRect(Z * 0.28, -Z * 0.42, Z * 0.32, Z * 0.09);
    oval(ctx, 0, -Z * 0.3, Z * 0.36, Z * 0.24, '#33363e');
    if (name !== 'pan-empty') cake(ctx, 0, -Z * 0.32, Z * 0.25, { 'pan-raw': '#f5e6b8', 'pan-golden': '#e8a93a', 'pan-done': '#c98428' }[name]);
  } else if (d.tool === 'pot') {
    ctx.fillStyle = '#aab2bd'; box(ctx, -Z * 0.34, -Z * 0.6, Z * 0.68, Z * 0.6, Z * 0.1); ctx.fill();
    oval(ctx, 0, -Z * 0.6, Z * 0.34, Z * 0.1, '#6fc3ee');
  } else if (d.tool === 'mixer') {
    ctx.fillStyle = '#d8322a'; box(ctx, -Z * 0.2, -Z * 0.32, Z * 0.4, Z * 0.32, Z * 0.06); ctx.fill();
    ctx.fillStyle = name === 'mixer-on' ? 'rgba(255,236,190,0.95)' : 'rgba(190,228,245,0.75)'; box(ctx, -Z * 0.2, -Z * 0.95, Z * 0.4, Z * 0.62, Z * 0.06); ctx.fill();
  } else {
    ctx.fillStyle = '#c93328'; box(ctx, -Z * 0.44, -Z * 0.8, Z * 0.88, Z * 0.8, Z * 0.2); ctx.fill();
    ctx.fillStyle = { oven: '#2a2422', 'oven-on': '#ffae3a', 'oven-open': '#8a4a24' }[name]; box(ctx, -Z * 0.34, -Z * 0.62, Z * 0.52, Z * 0.36, Z * 0.1); ctx.fill();
  }
}
// 기구 속에 넣은 재료들. 익는 동안은 지글지글(팬)·보글보글(냄비) 움직인다. 반죽은 팬 그림이 보여 준다
function inside(ctx, d, x, y, { Z, now, art }) {
  const list = d.tool === 'pan' ? d.foods.filter(f => f !== 'dough' || !art.get(PIC['pan-raw'])) : d.foods, size = RIG[d.tool].size * Z * (list.length > 2 ? 0.86 : 1);
  if (d.tool === 'mixer') {   // 좁은 통에는 아래부터 쌓인다
    list.forEach((f, i) => drawFood(ctx, f, x + (i % 2 ? 0.05 : -0.05) * Z, y + (0.12 - i * 0.17) * Z, size, art));
    return;
  }
  (SPREAD[list.length] || []).forEach(([u, v], i) => {
    const t = now * (d.tool === 'pot' ? 4 : 17) + i * 2, move = hot(d) ? calm : d.tool === 'pot' ? 0.4 * calm : 0;
    drawFood(ctx, list[i], x + u * size * 0.8, y + v * size + sin(t) * Z * (d.tool === 'pot' ? 0.025 : 0.01) * move, size, art);
  });
}
// 도는 믹서: 재료 빛깔 회오리와 그 속을 도는 재료
function swirl(ctx, d, x, y, { Z, now, art }) {
  const tint = COLOR[d.foods.find(f => f !== 'milk') || d.foods[0]] || '#ffe9c0';
  ctx.save();
  ctx.globalAlpha *= 0.62; ctx.lineCap = 'round'; ctx.strokeStyle = tint;
  for (let i = 0; i < 4; i++) {
    const r = Z * (0.17 - i * 0.025), a = now * 16 + i * 1.3;
    ctx.lineWidth = Z * 0.055;
    ctx.beginPath(); ctx.ellipse(x, y + Z * (-0.13 + i * 0.09), r, r * 0.36, 0, a, a + 4.4); ctx.stroke();
  }
  ctx.restore();
  d.foods.forEach((f, i) => { const a = now * 11 + i * TAU / d.foods.length; drawFood(ctx, f, x + cos(a) * Z * 0.1, y - Z * 0.02 + sin(a) * Z * 0.07, Z * 0.17, art); });
}
// 공중에서 도는 음식: 반죽이 든 것은 노릇한 부침, 아니면 재료들이 함께 튄다
function tossed(ctx, d, x, y, turn, { Z, art }) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, doughy(d) ? max(0.15, abs(cos(turn))) : 1);
  if (doughy(d)) cake(ctx, 0, 0, Z * 0.28);
  ctx.restore();
  d.foods.filter(f => f !== 'dough').forEach((f, i, l) => pose(ctx, x + (i - (l.length - 1) / 2) * Z * 0.24, y - sin(turn / 2) * i * Z * 0.12, 1, doughy(d) ? 0 : turn, () => drawFood(ctx, f, 0, 0, Z * 0.28, art)));
}
// 다 된 음식: 그 음식 그림이 햇살을 두르고 떠 있고, 주문한 손님 얼굴이 붙는다. 수수께끼 요리는 보랏빛
function finished(ctx, d, cx, py, { Z, now, art, k }) {
  const [dx, dy, size] = RIG[d.tool].dish, odd = d.dish === MYSTERY, seat = !odd && wants(k, d.dish), pop = spring(d.t / 0.6);
  const x = cx + dx * Z, y = py + dy * Z - abs(sin(now * 2.6)) * Z * 0.05 * calm;
  rays(ctx, x, y, Z * 0.78 * pop, now, odd ? '170,110,255' : seat ? '110,235,130' : '255,214,90');
  pose(ctx, x, y, pop, 0, () => drawMeal(ctx, d.dish, 0, 0, size * Z, null, art));
  if (d.tool !== 'mixer' || odd) steam(ctx, x, y - Z * 0.22, Z, now, 0.8, odd ? '200,160,255' : undefined);
  if (seat && pop > 0.8) face(ctx, seat, cx + Z * 0.4, py + Z * 0.02, Z * 0.2, art);
}

// ── 먹보 통 ── 드릴 데 없는 음식을 들고 있으면 입을 벌리고 기다린다
const junk = k => k.hold.find(h => h.kind === 'dish' && !wants(k, h.id));
function drawTrash(ctx, o, px, py, { art, Z, now, dpr, k, S, sink }) {
  const t = S.gulp && now >= S.gulp.at ? now - S.gulp.at : Infinity, cx = px + Z / 2, foot = py + Z * min(1, 0.96 + sink * 0.2);
  const eat = t < GULP[0], full = t >= GULP[1] && t < GULP[2], name = eat || (t > GULP[2] && junk(k)) ? 'trash-open' : full ? 'trash-full' : 'trash', img = art.get(PIC[name]);
  const chew = t >= GULP[0] && t < GULP[1] ? sin((t - GULP[0]) / (GULP[1] - GULP[0]) * PI * 2) * 0.16 : full ? sin((t - GULP[1]) * 9) * 0.05 * max(0, 1 - (t - GULP[1])) : name === 'trash-open' ? sin(now * 7) * 0.03 : 0;
  oval(ctx, cx, foot - Z * 0.03, Z * 0.44, Z * 0.1, 'rgba(0,0,0,0.34)');
  if (name === 'trash-open') glow(ctx, cx, py + Z * 0.45, Z * 0.8, Z * 0.75, '120,255,230', 0.5);
  ctx.save();
  ctx.translate(cx, foot); ctx.scale(1 + chew * calm, 1 - chew * calm);
  if (img) stand(ctx, img, 0, 0, Z * 1.02, dpr);
  else {
    ctx.fillStyle = '#17a08c'; box(ctx, -Z * 0.34, -Z * 0.62, Z * 0.68, Z * 0.62, Z * 0.14); ctx.fill();
    oval(ctx, 0, -Z * 0.66, Z * 0.36, name === 'trash-open' ? Z * 0.2 : Z * 0.12, name === 'trash-open' ? '#22302e' : '#8ff0df');
    for (const i of [-1, 1]) oval(ctx, i * Z * 0.12, -Z * 0.42, Z * 0.045, Z * 0.06, '#102420');
  }
  ctx.restore();
}

// ── 손님과 긴 식탁 ── 손님은 식탁 뒤에 앉아 앞발을 올리고 로봇을 본다
function drawSeat(ctx, o, px, py, e) {
  const { art, Z, now, dpr, S } = e, cx = px + Z / 2, g = GUESTS[o.guest], out = o.mood === 'leave', no = since(S.no[o.id], now, NO);
  if (!g) return;
  const happy = o.mood === 'eat' || out, img = art.get(happy ? g.happy : g.wait);
  const show = o.mood === 'enter' ? easeOut(o.t / 0.6) : out ? 1 - clamp01((o.t - 0.35) / 0.6) : 1;
  const foot = tableTop(py, e) + Z * 0.22 + (1 - show) * Z * 0.4 - (happy ? abs(sin(o.t * 7)) * Z * 0.09 * calm : sin(now * 2 + o.x) * Z * 0.012), h = Z * (HEAD + 0.36);
  ctx.save();
  ctx.globalAlpha *= show;
  ctx.translate(cx + (no != null ? sin(no * PI * 6) * Z * 0.09 * (1 - no) : 0), foot);
  if (no != null) ctx.rotate(sin(no * PI * 6) * 0.12 * (1 - no));   // 고개를 젓는다(화난 얼굴은 아니다)
  if (img) stand(ctx, img, 0, 0, h * img.width / img.height, dpr);
  else {
    oval(ctx, 0, -h * 0.25, h * 0.32, h * 0.3, '#5b7fb8'); oval(ctx, 0, -h * 0.68, h * 0.3, h * 0.3, '#e0a868');
    for (const i of [-1, 1]) oval(ctx, i * h * 0.1, -h * 0.7, h * 0.04, h * 0.05, '#2a1a10');
  }
  ctx.restore();
  if (o.dish && (o.mood === 'wait' || (o.mood === 'enter' && o.t > 0.5))) {
    const k = o.mood === 'enter' ? spring((o.t - 0.5) / 0.5) : 1 + (no != null ? sin(no * PI * 3) ** 2 * 0.22 * (1 - no * 0.5) : 0);
    bubble(ctx, o.dish, cx - Z * 0.5, foot - h * 0.52, Z, art, k);
  }
}
// 손님 왼쪽 위 말풍선: 바라는 음식(조이스틱에 덜 가리게 올린다). (x, y): 꼬리 끝
function bubble(ctx, dish, x, y, Z, art, k) {
  const w = Z * 0.8, h = Z * 0.68, tail = Z * 0.1, top = -h * 1.08;
  pose(ctx, x, y, max(0.01, k), 0, () => {
    ctx.lineJoin = 'round'; ctx.lineWidth = max(2, Z * 0.04);
    ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#3a2a1e';
    box(ctx, -tail - w, top, w, h, Z * 0.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-tail - 1, -h * 0.55); ctx.lineTo(0, 0); ctx.lineTo(-tail - Z * 0.14, -h * 0.1); ctx.stroke(); ctx.fill();
    box(ctx, -tail - w, top, w, h, Z * 0.2); ctx.fill();
    drawMeal(ctx, dish, -tail - w / 2, top + h / 2, Z * 0.6, null, art);
  });
}
function drawTable(ctx, o, px, py, e) {
  const { spr, Z, dpr } = e, sp = spr(o.art), n = 3, w = o.w * Z / n, foot = py + Z * (1 + e.sink), top = tableTop(py, e);
  if (sp) { for (let i = 0; i < n; i++) stand(ctx, sp.img, px + w * (i + 0.5), foot, w * 1.012, dpr); return; }
  ctx.fillStyle = '#c4402e'; ctx.fillRect(px, top + Z * 0.26, o.w * Z, Z * (TABLE - 0.26));
  ctx.fillStyle = '#d98f45'; ctx.fillRect(px, top, o.w * Z, Z * 0.28);
}
// 식탁 위: 드린 음식과 하트
function drawPlate(ctx, o, px, py, e) {
  if (o.mood !== 'eat' || !o.ate) return;
  const { Z, now, art } = e, cx = px + Z / 2, y = tableTop(py, e);
  pose(ctx, cx, y + Z * 0.08, spring(o.t / 0.4), 0, () => drawMeal(ctx, o.ate, 0, 0, Z * 0.68, now, art));
  hearts(ctx, cx, y - Z * 0.7, Z, o.t);
}
function hearts(ctx, cx, cy, Z, t) {
  for (let i = 0; i < 4; i++) {
    const q = (t * 0.7 + i / 4) % 1, r = Z * 0.11 * sin(min(1, q * 3) * PI / 2), x = cx + (i - 1.5) * Z * 0.3 + sin(t * 3 + i) * Z * 0.04, y = cy - q * Z * 0.5;
    ctx.save();
    ctx.globalAlpha *= 1 - q;
    ctx.fillStyle = '#ff5d86'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = max(1.5, Z * 0.025);
    ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.5, x, y - r * 0.45); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 2, y - r * 0.4, x, y + r);
    ctx.stroke(); ctx.fill();
    ctx.restore();
  }
}

// ── 맨 위에 뜨는 것 ── 기구마다 넣은 재료 칩(빠진 재료는 빈 칸), 뒤집기·젓기 표시, 튀어나오는 틀린 재료, 먹보 통으로 날아가는 음식
// top: 주문표 아래 끝(px)
// 폭 w, 높이 h인 것을 띄울 왼쪽 위 { x, y }. 기구 위가 먼저고, 주문표에 막히거나 로봇이 있으면 기구 아래, 그래도 로봇이 있으면 로봇 옆(기구 몸통은 안 덮는다).
// cx: 기구 가운데, py: 그 칸 위쪽, bot: 로봇이 있는 네모 [왼, 위, 오른, 아래], W: 화면 폭
export function freeSpot(w, h, cx, py, Z, top, bot, W = Infinity) {
  const up = py - Z * 0.1 - h, down = max(top, py + Z), mid = max(0, min(W - w, cx - w / 2)), right = bot[2] + Z * 0.06, left = bot[0] - Z * 0.06 - w;
  const free = ([x, y]) => y >= top && x >= 0 && x + w <= W && !(x < bot[2] && bot[0] < x + w && y < bot[3] && bot[1] < y + h);
  const [x, y] = [[mid, up], [mid, down], [right, down], [left, down], [right, up], [left, up]].find(free) || [mid, down];
  return { x, y };
}
const bodyOf = (at, sx, sy, Z) => [sx(at.x) - Z * 0.5, sy(at.y) - (0.72 + at.alt * 0.8) * Z, sx(at.x) + Z * 0.5, sy(at.y) + (0.25 - at.alt * 0.8) * Z];   // 로봇이 그려지는 네모(worlddraw.js와 같다)
export function drawOver(ctx, s, v, sx, sy, Z, now, top = 0, art = KITCHEN_ART) {
  const k = s.kitchen;
  if (!k || !k.devices) return;
  const S = showOf(k), W = v.w || Infinity, bot = bodyOf({ x: s.x, y: s.y, alt: s.alt || 0 }, sx, sy, Z);
  if (k.hold.length) bot[2] += Z * 0.36;   // 오른쪽에 든 것도 안 가린다
  for (const d of k.devices) {
    if (isShut(k, d)) continue;
    const cx = sx(d.x + 0.5), py = sy(d.y);
    if (d.state === 'flip' || d.state === 'stir') cue(ctx, d, cx, py, Z, now, top, bot, W);
    else if (d.foods.length && d.state !== 'done') chips(ctx, k, d, cx, py, Z, now, top, art, since(S.put[d.id], now, 0.4), bot, W);
    const stuck = since(S.toss[d.id], now, TOSS), o = S.out[d.id], q = o && since(o.at, now, OUT);
    if (stuck != null) splat(ctx, d, cx, py, stuck, { Z, art }, top);
    if (q != null) {
      o.from = o.from || { x: s.x, y: s.y, alt: s.alt || 0 };   // 튀어나올 때 로봇이 있던 곳을 피한다(걸어도 그림이 옮겨 다니지 않게)
      popOut(ctx, o.foods, cx, py, q * OUT, Z, top, art, bodyOf(o.from, sx, sy, Z), W);
    }
  }
  const g = S.gulp, t = g ? (now - g.at) / GULP[0] : 1;
  if (g && k.trash && t >= 0 && t < 1) {
    const x = g.x + (k.trash.x + 0.5 - g.x) * t, y = g.y + (k.trash.y + 0.35 - g.y) * t - sin(t * PI) * 0.7;
    pose(ctx, sx(x), sy(y), 1 - t * 0.55, t * 5 * calm, () => (g.dish ? drawMeal : drawFood)(ctx, g.id, 0, 0, Z * 0.6, ...(g.dish ? [null, art] : [art])));
  }
}
// 넣은 재료 칩: 주문 재료의 일부면 빠진 재료를 옅은 빈 칸으로, 딱 맞으면 초록과 체크, 아무도 안 시킨 조합이면 보라와 물음표
function chips(ctx, k, d, cx, py, Z, now, top, art, put, bot, W) {
  const ready = d.state === 'idle' && readySeat(k, d), j = d.state === 'idle' ? judge(k, d) : {}, lack = j.short ? j.missing : [], odd = d.state === 'idle' && !ready && !j.short;
  const all = [...d.foods, ...lack], c = Z * (all.length > 2 ? 0.34 : 0.42), pad = Z * 0.06, w = all.length * c + pad * 2, h = c + pad * 2;
  if (d.state !== 'idle' && py - Z * 0.1 - h < top) return;   // 익는 동안 위에 자리가 없으면 안 그린다(기구 속과 카드에 보인다)
  const { x, y } = freeSpot(w, h, cx, py, Z, top, bot, W), edge = ready ? '#22c55e' : odd ? '#7a4fd0' : '#8a5a2a';
  ctx.save();
  if (y > py) {   // 기구 아래나 옆: 꼬리로 제 기구를 가리킨다
    const u = max(x + h * 0.4, min(x + w - h * 0.4, cx));
    ctx.fillStyle = edge; ctx.beginPath(); ctx.moveTo(u - Z * 0.12, y + 1); ctx.lineTo(cx + (u - cx) * 0.6, y - Z * 0.15); ctx.lineTo(u + Z * 0.12, y + 1); ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,10,0,0.35)'; box(ctx, x, y + Z * 0.04, w, h, h * 0.4); ctx.fill();
  ctx.fillStyle = ready ? '#d9ffe2' : odd ? '#efe4ff' : '#fffdf6'; ctx.strokeStyle = edge; ctx.lineWidth = max(2, Z * (ready || odd ? 0.055 : 0.03));
  box(ctx, x, y, w, h, h * 0.4); ctx.fill(); ctx.stroke();
  all.forEach((f, i) => {
    const X = x + pad + c * (i + 0.5), Y = y + h / 2, has = i < d.foods.length, last = put != null && i === d.foods.length - 1;
    if (has) { pose(ctx, X, Y, last ? 1 + sin(put * PI) * 0.6 : 1, 0, () => drawFood(ctx, f, 0, 0, c * 0.94, art)); return; }
    ctx.save();
    ctx.strokeStyle = 'rgba(150,100,50,0.8)'; ctx.lineWidth = max(1.5, Z * 0.022); ctx.setLineDash([c * 0.16, c * 0.12]);
    ctx.beginPath(); ctx.arc(X, Y, c * 0.42, 0, TAU); ctx.stroke();
    ctx.globalAlpha *= 0.3 + 0.12 * sin(now * 4);
    drawFood(ctx, f, X, Y, c * 0.72, art);
    ctx.restore();
  });
  if (ready) tick(ctx, x + w, y + h * 0.12, Z * 0.14 * (1 + 0.1 * sin(now * 7) * calm));
  if (odd) ask(ctx, x + w, y + h * 0.12, Z * 0.14);
  ctx.restore();
}
// 지금 할 일: 뒤집기는 넘기는 화살표, 젓기는 도는 화살표와 남은 수만큼의 점
function cue(ctx, d, mid, py, Z, now, top, bot, W) {
  const R = Z * 0.27, w = R * 2.3, h = Z * (d.state === 'stir' ? 0.95 : 0.72), p = freeSpot(w, h, mid, py, Z, top, bot, W);
  const cx = p.x + w / 2, Y = p.y + Z * 0.1 + R * 1.14 - abs(sin(now * 5)) * Z * 0.1 * calm;
  glow(ctx, cx, Y, R * 2, R * 2, '255,214,60', 0.7);
  oval(ctx, cx, Y, R * 1.14, R * 1.14, '#ffffff'); oval(ctx, cx, Y, R, R, '#ff8a1c');
  ctx.save();
  ctx.translate(cx, Y);
  ctx.strokeStyle = ctx.fillStyle = '#ffffff'; ctx.lineWidth = R * 0.24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const head = (x, y, a, l) => { ctx.beginPath(); for (const u of [0, 2.25, -2.25]) ctx.lineTo(x + cos(a + u) * l, y + sin(a + u) * l); ctx.closePath(); ctx.fill(); };
  if (d.state === 'flip') {
    ctx.beginPath(); ctx.arc(0, R * 0.22, R * 0.52, PI * 1.02, PI * 1.82); ctx.stroke();
    head(R * 0.5, R * 0.1, PI * 0.42, R * 0.36);
    ctx.fillRect(-R * 0.6, R * 0.44, R * 1.2, R * 0.16);
  } else {
    ctx.rotate(now * 3.4 * (calm < 1 ? 0.4 : 1));
    for (const q of [0, PI]) { ctx.beginPath(); ctx.arc(0, 0, R * 0.5, q, q + PI * 0.68); ctx.stroke(); head(cos(q + PI * 0.8) * R * 0.5, sin(q + PI * 0.8) * R * 0.5, q + PI * 1.36, R * 0.3); }
  }
  ctx.restore();
  if (d.state === 'stir') for (let i = 0; i < d.stir; i++) { const x = cx + (i - (d.stir - 1) / 2) * R * 0.62; oval(ctx, x, Y + R * 1.42, R * 0.24, R * 0.24, '#5a2c00'); oval(ctx, x, Y + R * 1.42, R * 0.17, R * 0.17, '#ffd23f'); }
}
// 처음 뒤집기: 음식이 천장까지 휙 날아가 철퍼덕 붙었다가 도로 떨어진다. q: 0~1
function splat(ctx, d, cx, py, q, e, top) {
  const { Z } = e, base = py + Z * 0.4, roof = max(top + Z * 0.2, py - Z * 2.3), on = q > 0.22 && q < 0.72, k = q <= 0.22 ? easeOut(q / 0.22) : on ? 1 : 1 - clamp01((q - 0.72) / 0.28) ** 2, y = base + (roof - base) * k;
  if (on) {
    const p = clamp01((q - 0.22) / 0.12);
    ctx.save(); ctx.globalAlpha *= 1 - clamp01((q - 0.4) / 0.3); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Z * 0.05; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = PI * (0.05 + i * 0.1125), r = Z * (0.36 + p * 0.24); ctx.moveTo(cx + cos(a) * r, y + sin(a) * r * 0.7); ctx.lineTo(cx + cos(a) * (r + Z * 0.16), y + sin(a) * (r + Z * 0.16) * 0.7); }
    ctx.stroke(); ctx.restore();
  }
  ctx.save();
  ctx.translate(cx, y); if (on) ctx.scale(1.35 + 0.1 * sin(q * 60), 0.7 + 0.12 * sin(q * 60));
  tossed(ctx, d, 0, 0, on ? 0 : q * 26, e);
  ctx.restore();
}
// 틀린 재료: 기구에서 큰 그림으로 튀어나와 가위표가 붙고, 흔들리다 스러진다. t: 지난 초
function popOut(ctx, foods, cx, py, t, Z, top, art, bot, W) {
  if (!foods.length) return;
  const size = Z * (foods.length > 1 ? 0.95 : 1.25), k = spring(t / 0.7), fade = 1 - clamp01((t - OUT + 0.4) / 0.4), gap = size * 1.12, w = foods.length * gap + size * 0.12, h = size * 1.24;
  const p = freeSpot(w, h, cx, py, Z, top, bot, W), mid = p.x + w / 2, y = p.y + h / 2, from = py + Z * 0.35;
  foods.forEach((f, i) => {
    const x = cx + (mid + (i - (foods.length - 1) / 2) * gap - cx) * k, Y = from + (y - from) * k;
    ctx.save();
    ctx.globalAlpha *= fade;
    glow(ctx, x, Y, size * 0.9, size * 0.9, '190,140,255', 0.8);
    pose(ctx, x, Y, max(0.05, k), sin(t * 9) * 0.1 * calm, () => {
      oval(ctx, 0, 0, size * 0.6, size * 0.6, '#ffffff'); oval(ctx, 0, 0, size * 0.55, size * 0.55, '#f1e6ff');
      drawFood(ctx, f, 0, 0, size * 0.86, art);
      if (t > 0.35) cross(ctx, size * 0.42, -size * 0.4, size * 0.19);
    });
    ctx.restore();
  });
}

// 쓸 것도 집을 것도 없이 막힌 칸인가
function plain(s, x, y) {
  const at = o => o.x === x && o.y === y, r = s.region;
  return '#p'.includes((r.map[y] || '')[x] || '#') && ![r.stations, r.toys, r.fun, s.boxesLeft].some(l => l && l.some(at));
}

// ── 바라보는 칸 빛: 땅 바로 위. 할 일이 있는 칸은 환하게, 없거나 재료가 모자란 기구는 은은하게 ──
export function drawFront(ctx, s, sx, sy, Z, now) {
  if (!s.kitchen || !s.kitchen.seats || s.air || s.alt > 0) return;
  const real = a => a && a.act !== 'refuse' && !(a.act === 'cook' && judge(s.kitchen, a.target).short);
  const todo = ['left', 'right'].map(side => actionAt(s, side)).filter(real).map(a => a.at);
  const [x, y] = todo[0] || frontCell(s), on = todo.length > 0;
  if (!on && s.go) return;   // 걷는 동안은 깜빡거리지 않게
  if (!on && plain(s, x, y)) return;   // 벽·조리대 장식은 쓸 수 있는 것처럼 보이지 않게
  const g = on ? 0.1 + 0.03 * sin(now * 5) : -0.08, px = sx(x - g), py = sy(y - g), w = (1 + g * 2) * Z;
  ctx.save();
  box(ctx, px, py, w, w, Z * 0.2);
  ctx.fillStyle = on ? 'rgba(255,226,110,0.5)' : 'rgba(255,250,215,0.16)'; ctx.fill();
  ctx.lineWidth = max(2, Z * (on ? 0.06 : 0.03)); ctx.strokeStyle = on ? 'rgba(255,196,0,0.95)' : 'rgba(255,240,180,0.5)'; ctx.stroke();
  ctx.restore();
}

// ── 든 것: 로봇 곁에. (gx, foot): 로봇 발. 드릴 음식에는 주문한 손님 얼굴이 붙는다 ──
export function drawHold(ctx, s, gx, foot, Z, now, art = KITCHEN_ART) {
  const k = s.kitchen;
  if (!k || !k.hold) return;
  const [fx, fy] = s.facing;
  k.hold.forEach((h, i) => {
    const x = gx + (fx || (i ? -1 : 1)) * Z * 0.5 + (fx ? i * fx * Z * 0.34 : 0);
    const y = foot - Z * (0.34 + (fx ? i * 0.12 : 0)) + fy * Z * 0.1 + sin(now * 3 + i) * Z * 0.02;
    oval(ctx, x, y, Z * 0.31, Z * 0.31, 'rgba(255,255,255,0.5)');
    if (h.kind === 'food') { drawFood(ctx, h.id, x, y, Z * 0.48, art); return; }
    drawMeal(ctx, h.id, x, y, Z * 0.64, now, art);
    const seat = wants(k, h.id);
    if (seat) face(ctx, seat, x + Z * 0.26, y - Z * 0.3, Z * 0.15, art);
  });
}
