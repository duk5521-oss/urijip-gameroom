// 마을 그리기: 건물·볼거리(칸 폭 그대로)와 간판, 우체국 선반의 택배, 문 앞의 이웃과 선물, 든 택배, 깜짝 사건(오리·고양이·연기와 곰), 느낌표.
// 규칙과 상태는 mail.js(s.town), 부르는 곳은 worlddraw.js. 그림이 없으면 단순한 도형으로 그린다. 그림 글자(이모지)는 쓰지 않는다.
// 캔버스 filter는 쓰지 않는다(아이패드 사파리).
import { stand } from './worlddraw.js';
import { loadImages } from './loadimg.js';
import { HOMES, HOSTS, STAMP_IDS, stampOf } from './neighbors.js';
import { reducedMotion } from './fx.js';
import { mailWay } from './mail.js';
import { twinkles } from './guideui.js';
import { SIGN as HOUSE_SIGN, warmStamp } from './stampart.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max } = Math;
const W = 'img/world/town/', K = 'img/world/kitchen/', C = 'img/world/common/', T = 'img/town/';
const FONT = 'Ssurround, system-ui, sans-serif';
const calm = reducedMotion() ? 0.3 : 1;   // 동작 줄이기: 흔들림을 줄인다
const PARCEL = `${T}parcel.webp`, SHELF = `${W}mailShelf.webp`;

// 볼거리 kind → 그림(온실은 식당 그림을 같이 쓴다)과 폭(칸). 건물(집 아홉·우체국)은 지도에 적힌 폭 그대로
export const sightImg = kind => (kind === 'greenhouse' ? K : W) + kind + '.webp';
const WIDE = { clock: 2.05, bell: 1.1, pinwheel: 1.4, boat: 2.2, bigTree: 3.5, greenhouse: 3, statue: 1.75, planter: 1.95, laundry: 3, elevator: 1.7, catTree: 2.3, tree: 1.5, lampPost: 0.62, bench: 1.95 };
// 놀거리·상자 그림 [경로, 폭, 바닥]: worlddraw의 toyArt·boxArt·itemArt가 쓴다
const PROPS = {
  fountain: [K + 'fountain.webp', 1.9, 0.95], trampoline: [W + 'trampoline.webp', 1.35, 0.95], pigeons: [W + 'pigeons.webp', 1.05, 0.92],
  flowerbed: [W + 'flowerbed.webp', 1.15, 0.92], flowerbedOn: [W + 'flowerbedOn.webp', 1.15, 0.92],
  box: [C + 'box.webp', 0.8, 0.86], crate: [K + 'crate.webp', 0.88, 0.92],
};
// 건물 그림 속 빈 간판의 가운데(그림 폭·높이의 몇 배)
const SIGN = { ...HOUSE_SIGN, post: [0.5, 0.475] };
const NAME = id => (id === 'post' ? '우체국' : HOMES[id].name);
const POST_ROOF = '#1d8a80';

// 지붕 모양(카드와 택배 꼬리표). 48×32 칸에 그린 [길, 색(없으면 지붕 색), 테두리]
const gable = [['M32 4h7v12h-7Z', '#c9a07a'], ['M24 3L46 20V28H2V20Z'], ['M12 18h24M7 23h34', 'none', '#ffffff90']];
export const ROOFS = {
  bakery: gable, fire: gable, diving: gable, farm: gable, vet: gable, library: gable,
  star: [['M4 29C4 9 14 3 24 3S44 9 44 29Z'], ['M24 4C17 11 16 20 16 28M24 4C31 11 32 20 32 28', 'none', '#ffd45c']],
  camp: [['M24 3L46 29H2Z'], ['M24 9L32 29H16Z', '#f7e3b0']],
  taekwondo: [['M13 5H35C37 14 42 19 47 19L45 28H3L1 19C6 19 11 14 13 5Z'], ['M18 8L15 25M24 8V25M30 8L33 25', 'none', '#b9b9cc']],
};

// ── 불러오기 ── 그림 경로 → 그림. 못 불러온 것은 빠지고(도형으로), 다시 부르면 빠진 것만 다시 받는다
export const TOWN_ART = new Map();
export async function loadTownArt(base = '') {
  const srcs = new Set([PARCEL, SHELF, `${W}post.webp`, `${W}duck.webp`, `${W}duckling.webp`, `${W}cat.webp`, `${W}catHappy.webp`, `${W}smokeBin.webp`,
    ...Object.keys(WIDE).map(sightImg), ...Object.values(PROPS).map(p => p[0]), ...Object.values(HOMES).flatMap(h => [`${W}${h.id}.webp`, h.gift.img, HOSTS[h.host].wait, HOSTS[h.host].happy])]);
  await loadImages([...srcs].map(s => base + s), (src, img) => TOWN_ART.set(src.slice(base.length), img)).ready;
  return TOWN_ART;
}
// worldart.js의 지역 그림과 같은 모양({ sprite })으로: 땅 그림이 아직 없을 때 놀거리·상자를 그림으로 세운다
const props = { sprite: {} };
export function townProps(art = TOWN_ART) {
  for (const [k, [src, w, foot]] of Object.entries(PROPS)) if (!props.sprite[k] && art.has(src)) props.sprite[k] = { img: art.get(src), w, foot };
  return props;
}

// ── 작은 도구 ──
const clamp01 = k => max(0, min(1, k));
const easeOut = k => 1 - (1 - clamp01(k)) ** 3;
const dprOf = ctx => abs(ctx.getTransform().a) || 1;
function oval(ctx, x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); }
function box(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// 간판 글자: maxW를 넘으면 줄인다
function word(ctx, t, x, y, size, maxW, color) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `${size.toFixed(1)}px ${FONT}`;
  const w = ctx.measureText(t).width;
  if (w > maxW) ctx.font = `${(size * maxW / w).toFixed(1)}px ${FONT}`;
  ctx.fillStyle = color; ctx.fillText(t, x, y);
}
const paths = new Map();   // 지붕 길 → Path2D
function drawRoof(ctx, id, cx, cy, w) {
  const k = w / 48;
  ctx.save();
  ctx.translate(cx - w / 2, cy - 16 * k); ctx.scale(k, k);
  ctx.lineJoin = 'round'; ctx.lineWidth = 2.6;
  for (const [d, fill, line] of ROOFS[id]) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    if (fill !== 'none') { ctx.fillStyle = fill || HOMES[id].roof.color; ctx.fill(paths.get(d)); }
    ctx.strokeStyle = line || '#3a2414'; ctx.stroke(paths.get(d));
  }
  ctx.restore();
}
// 택배 한 상자(바닥 가운데 cx, by, 폭 w)와 어느 집 것인지 알려 주는 지붕 꼬리표
function drawParcel(ctx, home, cx, by, w, art, tag = true) {
  const img = art.get(PARCEL), h = w * 214 / 240;
  if (img) stand(ctx, img, cx, by, w, dprOf(ctx));
  else {
    ctx.fillStyle = '#d9a35c'; ctx.fillRect(cx - w / 2, by - h * 0.8, w, h * 0.8);
    ctx.fillStyle = '#d8262e'; ctx.fillRect(cx - w * 0.07, by - h * 0.8, w * 0.14, h * 0.8);
  }
  if (!tag) return;
  const r = w * 0.27, x = cx + w * 0.3, y = by - h * 0.2;
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#5a3413'; ctx.lineWidth = max(1.5, w * 0.03);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  drawRoof(ctx, home, x, y, r * 1.5);
}
function heart(ctx, x, y, r) {
  ctx.fillStyle = '#ff5d86'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = max(1.5, r * 0.2);
  ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.5, x, y - r * 0.45); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 2, y - r * 0.4, x, y + r);
  ctx.stroke(); ctx.fill();
}
function hearts(ctx, cx, cy, Z, t) {
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.7 + i / 3) % 1, r = Z * 0.1 * sin(min(1, q * 3) * Math.PI / 2), x = cx + (i - 1) * Z * 0.36 + sin(t * 3 + i) * Z * 0.03, y = cy - q * Z * 0.45;
    ctx.save();
    ctx.globalAlpha *= 1 - q;
    heart(ctx, x, y, r);
    ctx.restore();
  }
}

// ── 세운 것들: [정렬 y, 그리기] ── art: 그림 Map(없는 그림은 도형)
export function townParts(ctx, s, v, art, sx, sy, Z, now, dpr) {
  const t = s.town, r = s.region, out = [];
  if (!t) return out;
  const seen = (x, y, w = 1, up = 1) => !v.w || (sx(x + w) > -Z * 0.6 && sx(x) < v.w + Z * 0.6 && sy(y) > -Z * 0.3 && sy(y - up) < v.h);
  for (const l of r.landmarks || []) {
    const b = l.id in SIGN, w = b ? l.w : WIDE[l.kind] || l.w, img = art.get(sightImg(l.kind)), h = img ? w * img.height / img.width : l.h + 0.8, x = l.x + (l.w - w) / 2;
    if (!seen(x, l.y + l.h, w, h)) continue;
    const show = fade(l, s, x, w, h, now);
    out.push([l.y + l.h, () => {
      ctx.save();
      ctx.globalAlpha *= show;
      drawSight(ctx, l, img, sx(l.x + l.w / 2), sy(l.y + l.h), w * Z, h * Z, Z, now, dpr, s);
      ctx.restore();
    }]);
  }
  const { post } = r;
  if (seen(post.x, post.y + 1, post.w, 2)) out.push([post.y + 1, () => drawShelf(ctx, s, art, sx(post.x + post.w / 2), sy(post.y + 1), Z, now, dpr)]);
  for (const h of r.homes) if (seen(h.host[0] - 0.5, h.host[1] + 1, 2, 3)) out.push([h.host[1] + 1, () => drawHost(ctx, h.id, t.hosts[h.id], art, sx(h.host[0] + 0.5), sy(h.host[1] + 1), Z, now, dpr)]);
  out.push(...eventParts(ctx, s, art, sx, sy, Z, now, dpr));
  return out;
}

// 뒤에 로봇이 가려지는 볼거리는 0.45까지 비친다(그것만, 부드럽게). 돌려주는 값: 진하기
const fades = new WeakMap();
function fade(l, s, x, w, h, now) {
  const base = l.y + l.h, feet = s.y + 0.25 - s.alt * 0.8, over = s.alt > 0.3 && onRoof(s, l);
  const hid = !over && s.y + 0.55 < base && s.x > x - 0.1 && s.x < x + w + 0.1 && feet > base - h + 0.35 && feet - 1.1 < base;
  const f = fades.get(l) || { a: 1, now };
  const dt = now - f.now;
  f.a += ((hid ? 0.45 : 1) - f.a) * (dt < 0 || dt > 0.6 ? 1 : 1 - Math.exp(-dt * 9));
  if (abs(f.a - (hid ? 0.45 : 1)) < 0.01) f.a = hid ? 0.45 : 1;
  f.now = now;
  fades.set(l, f);
  return f.a;
}
// 떠 있는 로봇이 낮은 지붕(p) 건물 위나 바로 뒤를 지나는가
const lowRoof = new WeakMap();
function onRoof(s, l) {
  if (!lowRoof.has(l)) lowRoof.set(l, l.w > 1 && [...s.region.map[l.y].slice(l.x, l.x + l.w)].some(c => c === 'p'));
  return lowRoof.get(l) && s.x > l.x - 0.6 && s.x < l.x + l.w + 0.6 && s.y > l.y - 2.5 && s.y < l.y + l.h;
}
// 로봇을 그릴 차례(정렬 y). 떠 있으면 낮은 지붕 위로 보이게 뒤로 미룬다
export function robotOrder(s) {
  let y = s.y + 0.55;
  if (s.alt <= 0.3) return y;
  y += 1.5 * min(1, s.alt);
  for (const l of s.region.landmarks || []) if (onRoof(s, l)) y = max(y, l.y + l.h + 0.01);
  return y;
}

function drawSight(ctx, l, img, cx, by, w, h, Z, now, dpr, s) {
  const e = s.town.event;
  oval(ctx, cx, by - Z * 0.1, w * (l.w > 1 ? 0.47 : 0.36), Z * (l.w > 1 ? 0.2 : 0.11), 'rgba(20,14,30,0.26)');
  ctx.save();
  ctx.translate(cx, by - Z * 0.04);
  if (l.kind === 'bell' && e && e.id === 'smoke' && e.state !== 'done') ctx.rotate(sin(now * (e.state === 'coming' ? 26 : 9)) * (e.state === 'coming' ? 0.09 : 0.04) * calm);   // 울려 달라고 흔들린다
  if (img) stand(ctx, img, 0, 0, w, dpr);
  else plainSight(ctx, l, w, h, Z);
  ctx.restore();
  if (l.id in SIGN) { const [u, k] = SIGN[l.id]; word(ctx, NAME(l.id), cx + (u - 0.5) * w, by - Z * 0.04 - h * (1 - k), h * 0.115, w * 0.42, '#4a2a10'); }
}
// 그림이 없을 때: 벽과 지붕 색, 빈 간판
function plainSight(ctx, l, w, h, Z) {
  if (!(l.id in SIGN)) {
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-w * 0.08, -h * 0.6, w * 0.16, h * 0.6);
    oval(ctx, 0, -h * 0.68, w * 0.42, h * 0.3, /tree/i.test(l.kind) ? '#4f9a3e' : '#c9b18a');
    return;
  }
  ctx.fillStyle = '#f3e2c4'; ctx.fillRect(-w * 0.42, -h * 0.55, w * 0.84, h * 0.55);
  ctx.fillStyle = l.id === 'post' ? POST_ROOF : HOMES[l.id].roof.color;
  ctx.beginPath(); ctx.moveTo(-w / 2, -h * 0.5); ctx.lineTo(0, -h); ctx.lineTo(w / 2, -h * 0.5); ctx.fill();
  const [u, k] = SIGN[l.id];
  ctx.fillStyle = '#f6e3b8'; box(ctx, (u - 0.5) * w - w * 0.24, -h * (1 - k) - h * 0.08, w * 0.48, h * 0.16, Z * 0.08); ctx.fill();
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(-w * 0.08, -h * 0.3, w * 0.16, h * 0.3);
}

// 우체국 선반: 바구니 세 자리에 남은 택배. 집을 수 있으면 반짝인다
function drawShelf(ctx, s, art, cx, by, Z, now, dpr) {
  const w = s.region.post.w * Z, img = art.get(SHELF), h = w * 299 / 441;
  oval(ctx, cx, by - Z * 0.06, w * 0.48, Z * 0.14, 'rgba(20,14,30,0.3)');
  if (img) stand(ctx, img, cx, by, w, dpr);
  else { ctx.fillStyle = '#a86a34'; ctx.fillRect(cx - w / 2, by - h * 0.6, w, h * 0.6); }
  const left = s.town.parcels.filter(p => p.state === 'shelf');
  for (const p of left) {
    const x = cx + (p.slot - 1) * w * 0.28, bob = abs(sin(now * 2.2 + p.slot)) * Z * 0.03 * calm;
    drawParcel(ctx, p.home, x, by - h * 0.44 - bob, Z * 0.66, art);
  }
  if (left.length && Math.hypot(s.x - s.region.post.x - s.region.post.w / 2, s.y - s.region.post.y - 1) < 4) twinkles(ctx, cx, by - h * 0.75, Z * 1.1, now);
}

// ── 이웃: 자기 집 문 앞에 서 있다. 식당 손님 여섯은 앞발을 올린 그림이라 지붕 색 띠를 두른 작은 나무 가판대 뒤에 선다 ──
const LEAN = new Set(['bear', 'penguin', 'fox', 'rabbit', 'otter', 'tiger']);
const PAW = { bear: '#6b3f22', penguin: '#2f5fae', fox: '#c9601f', rabbit: '#fff8f0', otter: '#6f4a33', tiger: '#f39a2c', raccoon: '#4b3d42', owl: '#9a5a26', puppy: '#f3c98a' };
export const LID = 0.35;      // 상자를 열기 시작하는 때(초)
function drawHost(ctx, id, m, art, cx, by, Z, now, dpr) {
  const who = HOMES[id].host, lean = LEAN.has(who);
  oval(ctx, cx, by - Z * 0.1, Z * (lean ? 0.6 : 0.42), Z * 0.13, 'rgba(20,14,30,0.32)');
  if (m.mood !== 'away') {   // 곰이 불을 끄러 간 동안은 자리가 빈다
    const glad = m.mood === 'happy' || (m.mood === 'open' && m.t > LID), tilt = m.mood === 'tilt' ? sin(clamp01(m.t / 1.2) * Math.PI) : 0;
    ctx.save();
    ctx.translate(cx, by - Z * (lean ? 0.4 : 0.1) - (glad ? abs(sin(m.t * 7)) * Z * 0.1 * calm : sin(now * 2 + cx) * Z * 0.012));
    ctx.rotate(tilt * 0.24);
    drawWho(ctx, who, glad, art, Z * (lean ? 1.16 : 1.36), dpr);
    ctx.restore();
    if (tilt > 0) wave(ctx, cx - Z * 0.6, by - Z * 0.95, Z, m.t, tilt, PAW[who]);
  }
  if (lean) stall(ctx, cx, by - Z * 0.05, Z, HOMES[id].roof.color);
  if (m.mood === 'open') unbox(ctx, id, m.t, art, cx, by, Z, dpr);
  else if (m.mood === 'happy') {
    const a = 1 - clamp01((m.t - 1.5) / 0.4);
    ctx.save(); ctx.globalAlpha *= a; gift(ctx, id, 1, art, cx, by, Z, dpr, m.t); ctx.restore();
    hearts(ctx, cx, by - Z * 1.5, Z, m.t);
  }
}
function drawWho(ctx, who, glad, art, h, dpr) {
  const img = art.get(glad ? HOSTS[who].happy : HOSTS[who].wait);
  if (img) { stand(ctx, img, 0, 0, h * img.width / img.height, dpr); return; }
  oval(ctx, 0, -h * 0.25, h * 0.32, h * 0.3, '#5b7fb8');
  oval(ctx, 0, -h * 0.68, h * 0.3, h * 0.3, PAW[who]);
  for (const i of [-1, 1]) oval(ctx, i * h * 0.1, -h * 0.7, h * 0.04, h * 0.05, '#2a1a10');
}
function stall(ctx, cx, by, Z, color) {
  const w = Z * 1.06, h = Z * 0.44, x = cx - w / 2;
  ctx.lineWidth = max(1.5, Z * 0.022); ctx.strokeStyle = '#4a2a10';
  ctx.fillStyle = '#b9803f'; box(ctx, x + Z * 0.05, by - h * 0.8, w - Z * 0.1, h * 0.8, Z * 0.05); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(74,42,16,0.35)';
  for (let i = 1; i < 5; i++) ctx.fillRect(x + w * i / 5 - Z * 0.008, by - h * 0.62, Z * 0.016, h * 0.56);
  ctx.fillStyle = color; box(ctx, x + Z * 0.05, by - h * 0.78, w - Z * 0.1, h * 0.26, Z * 0.03); ctx.fill();
  ctx.fillStyle = '#e8b56e'; box(ctx, x, by - h, w, h * 0.3, Z * 0.06); ctx.fill(); ctx.stroke();
}
// 다른 집 택배: 갸웃하며 손을 흔든다(반갑게. 틀렸다는 표시는 없다)
function wave(ctx, x, y, Z, t, k, color) {
  const a = sin(t * 13) * 0.5 * (calm < 1 ? 0.4 : 1), r = Z * 0.15;
  ctx.save();
  ctx.globalAlpha *= min(1, k * 2);
  ctx.translate(x, y + Z * 0.3); ctx.rotate(a);
  ctx.lineWidth = max(1.5, Z * 0.025); ctx.strokeStyle = '#3a2414'; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -Z * 0.3, r, 0, TAU);
  for (const i of [-1, 0, 1]) { const u = i * 0.62, px = sin(u) * r * 1.15, py = -Z * 0.3 - cos(u) * r * 1.15; ctx.moveTo(px + r * 0.42, py); ctx.arc(px, py, r * 0.42, 0, TAU); }
  ctx.stroke(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= min(1, k * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = max(2, Z * 0.035);
  for (const i of [-1, 1]) { ctx.beginPath(); ctx.arc(x, y + Z * 0.02, Z * 0.32, i < 0 ? Math.PI * 0.85 : -Math.PI * 0.15, i < 0 ? Math.PI * 1.15 : Math.PI * 0.15); ctx.stroke(); }
  ctx.restore();
}
// 상자가 들썩이다가(0.35초) 뚜껑이 튀어 오르고, 안에 든 물건이 커지며 튀어나온다
function unbox(ctx, id, t, art, cx, by, Z, dpr) {
  const w = Z * 0.8, h = w * 214 / 240, y = by + Z * 0.02, cut = 0.42, shake = t < LID ? sin(t * 60) * Z * 0.02 * calm : 0, q = clamp01((t - LID) / 0.7);
  const part = (y0, y1, dx, dy, rot, a) => {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(cx + dx, y - h * (1 - (y0 + y1) / 2) + dy); ctx.rotate(rot);
    ctx.beginPath(); ctx.rect(-w, -h * (y1 - y0) / 2, w * 2, h * (y1 - y0)); ctx.clip();
    drawParcel(ctx, id, 0, h * (1 - (y0 + y1) / 2), w, art, false);
    ctx.restore();
  };
  if (t < LID) { part(0, 1, shake, 0, 0, 1); return; }
  oval(ctx, cx, y - h * (1 - cut), w * 0.44, h * 0.12, '#5a3413');   // 열린 상자 속
  part(cut, 1, 0, 0, 0, 1 - clamp01((t - 0.95) / 0.25));
  part(0, cut, q * Z * 0.75, -sin(min(1, q * 1.15) * Math.PI) * Z * 0.9, q * 4.5, 1 - clamp01((q - 0.6) / 0.4));
  gift(ctx, id, easeOut((t - LID) / 0.55), art, cx, by, Z, dpr, t);
}
// 상자에서 나온 물건. k: 나온 정도(0 상자 속 → 1 머리 위에 크게)
function gift(ctx, id, k, art, cx, by, Z, dpr, t) {
  const g = HOMES[id].gift, img = art.get(g.img), w = Z * (0.25 + 0.65 * k) * (1 + 0.12 * sin(k * Math.PI)), y = by - Z * (0.5 + 1.38 * k);
  if (k <= 0) return;
  oval(ctx, cx, y, w * 0.72, w * 0.72, `rgba(255,244,190,${0.5 * k})`);
  if (img) { const f = min(1, img.width / img.height); stand(ctx, img, cx, y + w * f * img.height / img.width / 2 + sin(t * 5) * Z * 0.02, w * f, dpr); }
  else { oval(ctx, cx, y, w * 0.42, w * 0.42, '#ffd45c'); word(ctx, g.name, cx, y, w * 0.26, w * 1.4, '#4a2a10'); }
  twinkles(ctx, cx, y, w * 0.7, t);
}

// ── 깜짝 사건 ──
function eventParts(ctx, s, art, sx, sy, Z, now, dpr) {
  const e = s.town.event, r = s.region.events, out = [];
  const put = (src, x, y, w, o = {}) => {   // 발 자리 (x, y)칸
    const img = art.get(W + src + '.webp'), px = sx(x), py = sy(y) - (o.up || 0) * Z;
    if (!o.fly) oval(ctx, px, sy(y) - Z * 0.03, w * Z * 0.36, Z * 0.08, 'rgba(20,14,30,0.28)');
    ctx.save();
    ctx.globalAlpha *= o.a ?? 1;
    ctx.translate(px, py); if (o.rot) ctx.rotate(o.rot);
    if (img) stand(ctx, img, 0, 0, w * Z, dpr, o.flip);
    else oval(ctx, 0, -w * Z * 0.35, w * Z * 0.4, w * Z * 0.35, o.c || '#f0a04a');
    ctx.restore();
  };
  const done = e && e.state === 'done', end = done ? 1 - clamp01((e.t - 2.5) / 0.5) : 1;
  // 엄마 오리는 늘 강가에 있다. 아기를 만나면 폴짝폴짝
  const [mx, my] = r.duck.to, home = e && e.id === 'duck';
  out.push([my + 0.9, () => {
    put('duck', mx + 0.5, my + 0.9, 0.95, { flip: home ? e.x < mx + 0.5 : false, up: home && done ? abs(sin(e.t * 6)) * 0.18 * calm : 0, c: '#ffffff' });
    if (home && done) hearts(ctx, sx(mx + 0.5), sy(my) - Z * 0.1, Z, e.t);
  }]);
  if (!e) return out;
  if (e.id === 'duck') {
    const look = done ? mx + 0.5 : e.state === 'follow' ? s.x : e.x + sin(now * 0.8);   // 길을 잃으면 두리번거린다
    out.push([e.y + 0.4, () => put('duckling', e.x, e.y + 0.3, 0.6, { flip: look < e.x, up: abs(sin(now * (e.state === 'follow' ? 9 : 4))) * 0.08 * calm, a: end, c: '#ffd83f' })]);
  } else if (e.id === 'cat') {
    const q = done ? clamp01(e.t / 0.5) : 0, x = e.x + 0.35 * (1 - q) + 0.2 * q, up = 1.32 * (1 - q) + sin(q * Math.PI) * 0.5;
    out.push([e.y + 0.62, () => {
      put(done ? 'catHappy' : 'cat', x, e.y + 0.48 + 0.5 * q, done ? 0.95 : 0.82, { fly: !done, up, a: end, rot: done ? 0 : sin(now * 5) * 0.03 * calm });
      if (done && e.t > 0.4) hearts(ctx, sx(x), sy(e.y) - Z * 0.6, Z, e.t);
    }]);
  } else smokeParts(ctx, s, e, art, sx, sy, Z, now, dpr, end, put, out);
  return out;
}
// 연기 나는 쓰레기통: 작고 무섭지 않은 연기. 종을 울리면 곰이 달려와 끄고, 하이파이브하듯 기뻐한 뒤 돌아간다
function smokeParts(ctx, s, e, art, sx, sy, Z, now, dpr, end, put, out) {
  const done = e.state === 'done', thick = done ? 1 - clamp01(e.t / 0.8) : 1;
  out.push([e.y + 0.45, () => {
    put('smokeBin', e.x, e.y + 0.42, 0.78, { a: end, c: '#5b6b80' });
    for (let i = 0; i < 4; i++) {
      const q = (now * 0.4 + i / 4) % 1, k = sin(q * Math.PI) * thick;
      if (k > 0.02) oval(ctx, sx(e.x) + sin(now * 1.6 + i * 2 + q * 3) * Z * 0.09, sy(e.y) - Z * (0.55 + q * 1.1), Z * (0.1 + q * 0.17), Z * (0.09 + q * 0.14), `rgba(226,228,236,${0.72 * k})`);
    }
    if (done) hearts(ctx, sx(e.x), sy(e.y) - Z * 0.8, Z, e.t);
  }]);
  if (s.town.hosts.fire.mood !== 'away') return;
  const [hx, hy] = s.region.homes.find(h => h.id === 'fire').host, a = [hx + 0.5, hy + 1.3], b = [e.x - 0.95, e.y + 0.42];
  const q = e.state === 'coming' ? clamp01(e.t / 2.3) : 1 - clamp01((e.t - 1.1) / 0.9), x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, run = q > 0 && q < 1;
  out.push([y + 0.3, () => {
    oval(ctx, sx(x), sy(y) - Z * 0.02, Z * 0.4, Z * 0.1, 'rgba(20,14,30,0.3)');
    ctx.save();
    ctx.translate(sx(x), sy(y) - (run ? abs(sin(now * 11)) * Z * 0.16 : 0) * calm);
    if (run) ctx.rotate(sin(now * 11) * 0.08 * calm);
    drawWho(ctx, 'bear', true, art, Z * 1.25, dpr);
    ctx.restore();
    if (e.state === 'coming' && q >= 1) for (let i = 0; i < 5; i++) { const p = (now * 2 + i / 5) % 1; oval(ctx, sx(x + 0.35 + p * 0.6), sy(y - 0.6) - sin(p * Math.PI) * Z * 0.35 - Z * 0.1, Z * 0.05, Z * 0.05, '#7fd0ff'); }
  }]);
}

// ── 든 택배: 로봇 곁에. (gx, foot): 로봇 발 ──
export function drawHeld(ctx, s, gx, foot, Z, now, art = TOWN_ART) {
  if (!s.town) return;
  const dir = s.facing[0] < 0 ? -1 : 1;
  s.town.parcels.filter(p => p.state === 'held').forEach((p, i) => {
    const x = gx + dir * (i ? -1 : 1) * Z * 0.52, y = foot - Z * 0.16 + sin(now * 3 + i) * Z * 0.02;
    oval(ctx, x, y - Z * 0.22, Z * 0.34, Z * 0.34, 'rgba(255,255,255,0.35)');
    drawParcel(ctx, p.home, x, y, Z * 0.56, art);
  });
}

// ── 간판: 로봇이 건물 3칸 안에 오면 크게 떠오른다(글자 22px 이상). ui: { top, rects }(화면 단추 자리) ──
export const BOARD = 3;
export function drawSigns(ctx, s, v, art, sx, sy, Z, now, ui) {
  const list = [], seen = v.signs || (v.signs = new Map()), dt = max(0, min(0.1, now - (v.signsAt ?? now)));
  v.signsAt = now;
  for (const l of s.region.landmarks || []) {
    if (!(l.id in SIGN)) continue;
    const d = Math.hypot(max(l.x - s.x, 0, s.x - l.x - l.w), max(l.y - s.y, 0, s.y - l.y - l.h)), near = d <= BOARD;
    const k = (seen.get(l.id) || 0) + (near ? 1 : -1) * dt * 5;
    if (k <= 0 && !near) { seen.delete(l.id); continue; }
    seen.set(l.id, clamp01(v.signsAt === now && dt === 0 && !seen.has(l.id) ? 1 : k));
    list.push([d, l, seen.get(l.id)]);
  }
  const bottom = v.port ? v.h - v.pad : v.h, used = [];
  const body = [sx(s.x) - Z * 0.88, sy(s.y) - Z * (0.95 + s.alt * 0.8), sx(s.x) + Z * 0.88, sy(s.y) + Z * 0.3];
  const busy = id => { const h = s.town.hosts[id]; return h && (h.mood === 'open' || h.mood === 'happy'); };
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  for (const [, l, k] of list.sort((a, b) => a[0] - b[0])) {
    const [u, m] = SIGN[l.id], img = art.get(sightImg(l.kind)), h = img ? l.w * img.height / img.width : l.h + 0.8, name = NAME(l.id);
    const size = max(22, Z * 0.42), q = easeOut(k);
    ctx.font = `${size}px ${FONT}`;
    const rw = l.id === 'post' ? 0 : size * 1.75;   // 이름 왼쪽의 지붕 그림: 화면 밖이라 안 보이는 지붕도 주소 카드와 맞춰 볼 수 있다
    const hw = (ctx.measureText(name).width + rw) / 2 + size * 0.6, hh = size * (rw ? 0.9 : 0.78);
    let x = max(hw + 6, min(v.w - hw - 6, sx(l.x + l.w * u))), y = max((ui.top || 0) + hh + 6, sy(l.y + l.h - h * (1 - m)));
    const rect = () => [x - hw, y - hh, x + hw, y + hh];
    if (hit(rect(), body)) y = body[1] - hh - 4 > (ui.top || 0) + hh ? body[1] - hh - 4 : body[3] + hh + 4;
    // 단추에 가리거나 이웃의 얼굴을 덮으면 그 아래나 옆으로 비켜 선다. 이웃까지 피할 자리가 없으면 단추만 피한다
    const home = s.region.homes.find(o => o.id === l.id), who = home && [sx(home.host[0] + 0.05), sy(home.host[1] - 0.45), sx(home.host[0] + 0.95), sy(home.host[1] + 1)];
    const x0 = x, y0 = y, under = () => (ui.rects || []).find(b => hit(rect(), b)), face = () => !!who && hit(rect(), who), stuck = under();
    if (stuck || face()) {
      const beside = b => (b ? [[x0, b[3] + hh + 6], [b[2] + hw + 6, y0], [b[0] - hw - 6, y0]] : []);
      const spots = [...beside(stuck), ...(who ? beside(who).slice(1) : [])], fits = ([a, b]) => { x = a; y = b; return !under() && !hit(rect(), body) && x > hw && x < v.w - hw; };
      if (!spots.some(p => fits(p) && !face()) && !(stuck ? spots : [[x0, y0]]).some(fits)) { x = x0; y = y0; }
    }
    // 선물을 여는 이웃 위, 화면 밖 건물, 단추 밑, 더 가까운 건물의 간판과 겹치는 것은 띄우지 않는다
    if (busy(l.id) || sx(l.x + l.w) < Z * 0.3 || sx(l.x) > v.w - Z * 0.3 || y + hh > bottom || used.some(b => hit(rect(), b)) || (ui.rects || []).some(b => hit(rect(), b))) continue;
    used.push(rect());
    ctx.save();
    ctx.globalAlpha *= clamp01(k * 1.6);
    ctx.translate(x, y); ctx.scale(0.7 + 0.3 * q, 0.7 + 0.3 * q);
    box(ctx, -hw, -hh, hw * 2, hh * 2, hh * 0.45);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2a1608'; ctx.lineWidth = size * 0.3; ctx.stroke();
    ctx.fillStyle = '#ffeec4'; ctx.fill();
    ctx.strokeStyle = l.id === 'post' ? POST_ROOF : HOMES[l.id].roof.color; ctx.lineWidth = size * 0.13; ctx.stroke();
    if (rw) drawRoof(ctx, l.id, -hw + size * 0.4 + rw * 0.45, 0, rw * 0.9);
    word(ctx, name, rw / 2, size * 0.04, size, hw * 2, '#2f1a0a');
    ctx.restore();
  }
}

// ── 깜짝 사건 느낌표: 그 자리 위에서 통통. 화면 밖이면 가장자리에서 그리로 가는 길을 가리킨다 ──
// 아기 오리가 따라오는 동안에는 엄마 오리 위의 하트. 화면 밖이면 엄마 얼굴이 그쪽을 가리킨다
const TALL = { duck: 0.55, cat: 1.75, smoke: 1.5 };
export function drawMark(ctx, s, v, sx, sy, Z, now, ui, art) {
  const ev = s.town && s.town.event, mom = ev && ev.id === 'duck' && ev.state === 'follow';
  if (!ev || (ev.state !== 'new' && !mom)) return;
  const [mx, my] = s.region.events.duck.to, e = mom ? { x: mx + 0.5, y: my + 0.9, tall: 1.05 } : { x: ev.x, y: ev.y, tall: TALL[ev.id] };
  const bottom = v.port ? v.h - v.pad : v.h, r = max(20, Z * 0.26), rects = ui.rects || [], hop = abs(sin(now * 4)) * r * 0.35 * calm;
  const free = (x, y, m) => !rects.some(b => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m);
  // 보이면 바로 위에(위가 단추에 가리면 옆에)
  const x = sx(e.x), side = Z * 0.8 + r, mid = sy(e.y - e.tall * 0.55);
  for (const [px, py, a] of [[x, sy(e.y - e.tall) - r, Math.PI / 2], [x + side, mid, Math.PI], [x - side, mid, 0]]) {
    if (px < r * 1.4 || px > v.w - r * 1.4 || py < r * 1.4 || py > bottom - r * 0.5 || !free(px, py, r * 0.6)) continue;
    if (mom) heart(ctx, px - cos(a) * hop, py - sin(a) * hop, r * (0.8 + 0.12 * sin(now * 5) * calm));
    else bang(ctx, px - cos(a) * hop, py - sin(a) * hop, r, a);
    return;
  }
  const cx = v.w / 2, cy = bottom / 2, m = r * 1.7, { ahead } = mailWay(s, mom ? [mx, my] : [Math.floor(e.x), Math.floor(e.y)]);
  const a = ahead ? Math.atan2(ahead[1] + 0.5 - s.y, ahead[0] + 0.5 - s.x) : Math.atan2(sy(e.y) - cy, sx(e.x) - cx);   // 먼저 갈 길목 쪽(화살표와 같다)
  let far = min((v.w / 2 - m) / max(0.001, abs(cos(a))), (bottom / 2 - m) / max(0.001, abs(sin(a))));
  while (far > 0 && !free(cx + cos(a) * far, cy + sin(a) * far, r * 1.5)) far -= 8;   // 단추에 가리지 않게 안쪽으로
  (mom ? momFace : bang)(ctx, cx + cos(a) * (far + hop * 0.5), cy + sin(a) * (far + hop * 0.5), r * (mom ? 1.15 : 0.9), a, art);
}
// 노란 동그라미 속 느낌표. a: 뾰족한 꼬리가 가리키는 쪽
// 한쪽이 뾰족해 a 쪽을 가리키는 동그란 바탕
function balloon(ctx, r, a, color) {
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, a + 0.5, a - 0.5 + TAU); ctx.lineTo(cos(a) * r * 1.55, sin(a) * r * 1.55); ctx.closePath();
  ctx.strokeStyle = '#4a2600'; ctx.lineWidth = r * 0.34; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.16; ctx.stroke();
  ctx.fillStyle = color; ctx.fill();
}
// 엄마 오리 얼굴이 든 표시(그림이 없으면 하트)
function momFace(ctx, x, y, r, a, art) {
  const img = art && art.get(`${W}duck.webp`), k = img ? img.width / 354 : 1;
  ctx.save();
  ctx.translate(x, y);
  balloon(ctx, r, a, '#8fd3f5');
  ctx.beginPath(); ctx.arc(0, 0, r * 0.94, 0, TAU); ctx.clip();
  if (img) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 172 * k, 0, 182 * k, 182 * k, -r * 0.92, -r * 0.8, r * 1.84, r * 1.84); }
  else heart(ctx, 0, 0, r * 0.5);
  ctx.restore();
}
function bang(ctx, x, y, r, a) {
  ctx.save();
  ctx.translate(x, y);
  balloon(ctx, r, a, '#ffc21a');
  ctx.fillStyle = '#4a2600';
  ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.62); ctx.lineTo(r * 0.2, -r * 0.62); ctx.lineTo(r * 0.11, r * 0.14); ctx.lineTo(-r * 0.11, r * 0.14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, r * 0.44, r * 0.16, 0, TAU); ctx.fill();
  ctx.restore();
}

// ── 쾅 찍히는 우표 ── 화면 가운데에 크게. fx.js의 'stamp'가 이 크기로 그린다
export function slamBox(w, h, top = 0) {
  const H = 14 / 12, size = min(w * 0.44, (h - top) * 0.62 / H, 460);
  return { x: w / 2, y: top + (h - top) / 2, w: size };
}
// 곧 나올 우표를 미리 담아 둔다(처음 그릴 때 느려서 쾅 찍히는 순간 끊기지 않게): 상자를 여는 동안과 사건이 떠 있는 동안. 한 프레임에 한 장
export function warmStamps(s, w, h, top, dpr) {
  const e = s.town.event, size = slamBox(w, h, top).w * dpr;
  for (const id of [...s.town.news, ...(e && e.state !== 'done' ? [stampOf(e.id)] : [])]) if (STAMP_IDS.includes(id) && warmStamp(id, size)) return;
}
