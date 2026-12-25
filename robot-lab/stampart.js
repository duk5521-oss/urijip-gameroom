// 마을 우표 그림: 톱니 테두리의 크림색 종이 안에 건물과 웃는 이웃(사건 우표는 그 사건)을 겹쳐 그리고, 이름 띠와 소인을 찍는다.
// 한 번 그린 우표는 캔버스에 담아 두고 다시 쓰므로 매 프레임 불러도 가볍다. 도감(dexstamp.js)과 마을 화면이 같이 쓴다.
// 캔버스 filter는 쓰지 않는다(아이패드 사파리).
import { HOMES, HOSTS, STAMPS, stampOf } from './neighbors.js';
import { loadImages } from './loadimg.js';

const TAU = Math.PI * 2, { sin, cos, min, max } = Math;
const NX = 12, NY = 14;               // 톱니 수(가로, 세로)
export const STAMP_H = NY / NX;       // 폭이 1일 때의 높이
const PAD = 0.07;                     // 그림자 자리(폭의 몇 배)
const EDGE = 0.078, BAND = 0.155;     // 종이 여백, 이름 띠 높이
const FONT = 'Ssurround, system-ui, sans-serif';

// ── 우표마다의 그림 ──
const T = n => `img/world/town/${n}.webp`;
// 건물 그림 속 빈 간판의 가운데(그림 폭·높이의 몇 배). 글자는 게임 글꼴로 쓴다
export const SIGN = { bakery: [0.498, 0.395], fire: [0.5, 0.425], diving: [0.5, 0.475], star: [0.497, 0.5], camp: [0.498, 0.455], farm: [0.506, 0.37], taekwondo: [0.5, 0.42], library: [0.5, 0.445], vet: [0.503, 0.44] };
// 바탕색: 집은 지붕 색(검은 기와만 푸른 회색으로), 사건은 겹치지 않는 색
const TONE = { taekwondo: '#6470a0', duck: '#2fc49a', cat: '#a3cf3c', smoke: '#2bb4cc' };
// 사건 우표: [그림, 가운데 x, 발 y, 높이, 좌우 뒤집기]를 뒤에서부터. y와 높이는 그림 칸 높이의 몇 배
const SCENE = {
  duck: [[T('reeds'), 0.17, 0.72, 0.44], [T('reeds'), 0.86, 0.68, 0.36, true], [T('duck'), 0.61, 0.88, 0.7], [T('duckling'), 0.24, 0.95, 0.37]],
  cat: [[T('bigTree'), 0.5, 0.86, 0.84], [T('catHappy'), 0.53, 0.97, 0.62]],
  smoke: [[T('bell'), 0.33, 0.8, 0.68], [HOSTS.bear.happy, 0.69, 0.96, 0.6], [T('smokeBin'), 0.2, 0.97, 0.4]],
};
const ART = Object.fromEntries([
  ...Object.values(HOMES).map(h => [stampOf(h.id), { key: h.id, home: h, tone: TONE[h.id] || h.roof.color, srcs: [T(h.id), HOSTS[h.host].happy] }]),
  ...Object.entries(SCENE).map(([key, list]) => [stampOf(key), { key, tone: TONE[key], list, srcs: [...new Set(list.map(l => l[0]))] }]),
]);
export const stampTone = id => ART[id]?.tone || '#8a8f9c';   // 우표의 바탕색(카드 뒤의 빛)

// ── 불러오기 ── 그림 경로 → 그림. 못 불러온 것은 빠지고, 다시 부르면 빠진 것만 다시 받는다.
// late: 그만 기다린 뒤에 나머지까지 다 오면 한 번 부른다(칸을 다시 칠하게)
export const STAMP_ART = new Map();
export async function loadStampArt(base = '', late = null) {
  const srcs = [...new Set(Object.values(ART).flatMap(a => a.srcs))];
  const { ready, all } = loadImages(srcs.map(s => base + s), (src, img) => STAMP_ART.set(src.slice(base.length), img));
  if (!await ready && late) all.then(late);
  return STAMP_ART;
}

// ── 작은 도구 ──
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join(',')})`; };
// 톱니 테두리(왼쪽 위가 0,0이고 폭이 1). 가장자리마다 반달 모양으로 파인다
function outline(ctx) {
  const p = 1 / NX, r = p * 0.29, H = STAMP_H, q = TAU / 4;
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let i = 0; i < NX; i++) ctx.arc((i + 0.5) * p, 0, r, 2 * q, 0, true);
  ctx.lineTo(1, 0);
  for (let i = 0; i < NY; i++) ctx.arc(1, (i + 0.5) * p, r, -q, q, true);
  ctx.lineTo(1, H);
  for (let i = NX - 1; i >= 0; i--) ctx.arc((i + 0.5) * p, H, r, 0, 2 * q, true);
  ctx.lineTo(0, H);
  for (let i = NY - 1; i >= 0; i--) ctx.arc(0, (i + 0.5) * p, r, q, -q, true);
  ctx.closePath();
}
function box(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function star(ctx, x, y, r, n = 5, k = 0.46) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - TAU / 4, l = i % 2 ? r * k : r; ctx.lineTo(x + cos(a) * l, y + sin(a) * l); }
  ctx.closePath(); ctx.fill();
}
function paw(ctx, x, y, r) {
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.36, r * 0.56, r * 0.46, 0, 0, TAU); ctx.fill();
  for (const [a, b, k] of [[-0.72, -0.08, -0.4], [-0.27, -0.56, -0.12], [0.27, -0.56, 0.12], [0.72, -0.08, 0.4]]) { ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, r * 0.2, r * 0.28, k, 0, TAU); ctx.fill(); }
}
// 글자를 폭 w 안에, 크기 px를 넘지 않게. 크기 1짜리 글꼴은 못 쓰는 브라우저가 있어 100배로 쓰고 줄인다
function text(ctx, str, x, y, w, px) {
  ctx.save();
  ctx.font = `100px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const k = min(px / 100, w / ctx.measureText(str).width);
  ctx.translate(x, y); ctx.scale(k, k); ctx.fillText(str, 0, 6);
  ctx.restore();
}

// ── 우표 한 장 그리기 ── (폭이 1인 자리에. 담아 둘 캔버스에 한 번만)
function picture(ctx, a, name, art, x, y, w, h) {
  const { tone } = a;
  const put = (src, cx, by, tall, flip) => {   // 가운데 cx, 발 by(칸 안의 비율), 높이 tall(칸 높이의 비율. 칸 폭의 97%까지만)
    const img = art.get(src);
    if (!img) return null;
    const r = img.width / img.height, iw = min(tall * h * r, w * 0.97), ih = iw / r, px = x + cx * w, py = y + by * h;
    ctx.save(); ctx.translate(px, py); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -iw / 2, -ih, iw, ih);
    ctx.restore();
    return { x: px - iw / 2, y: py - ih, w: iw, h: ih };
  };
  const shade = (cx, by, rx) => { ctx.fillStyle = 'rgba(20,24,50,.26)'; ctx.beginPath(); ctx.ellipse(x + cx * w, y + by * h, rx * w, rx * w * 0.16, 0, 0, TAU); ctx.fill(); };
  // 하늘과 퍼지는 빛살
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, mix(tone, '#ffffff', 0.18)); sky.addColorStop(0.75, mix(tone, '#ffffff', 0.62));
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  const sx = x + w / 2, sy = y + h * 0.62;
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  for (let i = 0; i < 14; i++) { const t = i / 14 * TAU + 0.1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + cos(t) * 2, sy + sin(t) * 2); ctx.lineTo(sx + cos(t + TAU / 28) * 2, sy + sin(t + TAU / 28) * 2); ctx.fill(); }
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.62);
  glow.addColorStop(0, 'rgba(255,255,255,.85)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  // 땅(아기 오리는 물)
  const pond = a.key === 'duck';
  ctx.fillStyle = pond ? '#62cfe6' : mix(tone, '#4c9a4a', 0.35);
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.77); ctx.quadraticCurveTo(x + w / 2, y + h * 0.68, x + w, y + h * 0.77); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.fill();
  if (pond) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.007; ctx.lineCap = 'round';
    for (const [cx, cy, r] of [[0.6, 0.9, 0.26], [0.24, 0.955, 0.14], [0.88, 0.84, 0.07], [0.09, 0.83, 0.06]]) { ctx.beginPath(); ctx.ellipse(x + cx * w, y + cy * h, r * w, r * w * 0.17, 0, 0.15 * TAU, 0.95 * TAU); ctx.stroke(); }
  }
  if (a.home) {
    shade(0.48, 0.885, 0.42);
    const b = put(a.srcs[0], 0.48, 0.9, 0.86);
    if (b) { ctx.fillStyle = '#5a3413'; const [u, v] = SIGN[a.key]; text(ctx, name, b.x + b.w * u, b.y + b.h * v, b.w * 0.4, b.h * 0.115); }
    shade(0.78, 0.965, 0.17);
    put(a.srcs[1], 0.79, 0.98, min(0.5, 0.43 / h));   // 띠가 없어 칸이 길어도 간판을 가리지 않게
  } else {
    for (const [src, cx, by, tall, flip] of a.list) {
      if (!pond) shade(cx, by - 0.015, tall * 0.3);
      const b = put(src, cx, by, tall, flip);
      if (b && src === T('smokeBin')) {   // 꺼진 뒤의 하얀 김 조금
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        for (const [dx, dy, r] of [[0.86, 0.2, 0.034], [1.02, 0.06, 0.044], [0.92, -0.12, 0.034], [1.08, -0.25, 0.024]]) { ctx.beginPath(); ctx.arc(b.x + b.w * dx, b.y + b.h * dy, r * w, 0, TAU); ctx.fill(); }
      }
    }
  }
}
// 소인: 두 겹 동그라미 안에 발자국(이웃)이나 별(사건), 옆으로 물결 세 줄
function postmark(ctx, a) {
  ctx.save();
  ctx.translate(0.185, 0.185); ctx.rotate(-0.22);
  ctx.globalAlpha = 0.62; ctx.strokeStyle = ctx.fillStyle = '#2c2f6b'; ctx.lineCap = 'round';
  ctx.lineWidth = 0.011; ctx.beginPath(); ctx.arc(0, 0, 0.125, 0, TAU); ctx.stroke();
  ctx.lineWidth = 0.006; ctx.beginPath(); ctx.arc(0, 0, 0.098, 0, TAU); ctx.stroke();
  if (a.home) paw(ctx, 0, 0, 0.068); else star(ctx, 0, 0, 0.072);
  ctx.lineWidth = 0.01;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    for (let k = 0; k <= 20; k++) ctx.lineTo(0.145 + k * 0.011, i * 0.042 + sin(k * 0.9) * 0.009);
    ctx.stroke();
  }
  ctx.restore();
}
function paper(ctx, fill) {
  ctx.save();
  const k = ctx.getTransform().a;   // 그림자 크기는 화면 점으로 센다
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 0.04 * k; ctx.shadowOffsetY = 0.016 * k;
  ctx.fillStyle = fill; outline(ctx); ctx.fill();
  ctx.restore();
}
function render(ctx, id, art, on, label, ask) {
  const a = ART[id], H = STAMP_H, x = EDGE, y = EDGE, w = 1 - 2 * EDGE, h = H - 2 * EDGE;
  if (!on) {   // 빈자리: 옅은 종이에 점선 칸과 물음표
    ctx.fillStyle = 'rgba(255,246,222,.2)'; outline(ctx); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,222,.8)'; ctx.lineWidth = 0.012; ctx.stroke();
    ctx.setLineDash([0.035, 0.03]); ctx.lineWidth = 0.01; ctx.strokeStyle = 'rgba(255,246,222,.55)'; box(ctx, x, y, w, h, 0.03); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff6de'; if (ask) text(ctx, '?', 0.5, H / 2, 0.6, 0.46);
    return;
  }
  paper(ctx, '#fff6e0');
  ctx.save();
  box(ctx, x, y, w, h, 0.028); ctx.clip();
  picture(ctx, a, STAMPS[id].name, art, x, y, w, label ? h - BAND : h);
  if (label) {
    const by = y + h - BAND;
    ctx.fillStyle = mix(a.tone, '#241536', 0.62); ctx.fillRect(x, by, w, BAND);
    ctx.fillStyle = a.home ? mix(a.tone, '#ffffff', 0.55) : '#ffd45c'; ctx.fillRect(x, by, w, 0.012);
    ctx.fillStyle = '#fffdf2'; text(ctx, STAMPS[id].name, 0.5, by + BAND * 0.53, w * 0.92, 0.112);
  }
  ctx.restore();
  // 안쪽 테두리: 사건 우표는 금색 두 겹(특별 우표)
  ctx.lineWidth = a.home ? 0.012 : 0.02; ctx.strokeStyle = a.home ? mix(a.tone, '#241536', 0.45) : '#e0a21c'; box(ctx, x, y, w, h, 0.028); ctx.stroke();
  if (!a.home) { ctx.lineWidth = 0.006; ctx.strokeStyle = '#fff0b4'; ctx.stroke(); }
  ctx.save(); outline(ctx); ctx.clip(); postmark(ctx, a); ctx.restore();
}

// ── 담아 두기 ── 크기는 1.25배 계단으로 올려 만들어, 우표가 커졌다 작아지는 동안에도 몇 번만 새로 그린다.
// 목록 칸(띠 없는 그림)은 크기가 그대로이므로 1.1배 계단으로 알뜰하게. 한도는 아이패드 목록 열두 장(약 13MB)과 카드 한 장(약 5MB)
const BUDGET = 19e6, BIG = 900, kept = new Map();   // 가장 오래 안 쓴 것부터 버린다
let bytes = 0, made = 0, font = false;
export const _stampCache = () => ({ made, bytes });   // 테스트용
const step = (w, k) => min(BIG, Math.round(64 * k ** Math.ceil(Math.log(max(1, w) / 64) / Math.log(k) - 0.01)));
function fontReady() {
  try { font = font || document.fonts.check('20px Ssurround', '가'); } catch { font = true; }
  return font;
}
function stamp(id, art, on, label, ask, wide) {
  const W = step(wide, label ? 1.25 : 1.1), have = on ? ART[id].srcs.filter(s => art.get(s)).length : 0;
  const key = `${on ? id : ''}|${W}|${label}|${ask}|${have}|${fontReady()}`;   // 그림이나 글꼴이 늦게 오면 다시 그린다. 빈자리는 모두 같다
  let cv = kept.get(key);
  if (cv) { kept.delete(key); kept.set(key, cv); return cv; }
  cv = document.createElement('canvas');
  cv.width = Math.ceil(W * (1 + 2 * PAD)); cv.height = Math.ceil(W * (STAMP_H + 2 * PAD));
  const ctx = cv.getContext('2d');
  ctx.setTransform(W, 0, 0, W, W * PAD, W * PAD);
  ctx.imageSmoothingQuality = 'high';
  render(ctx, id, art, on, label, ask);
  made++;
  kept.set(key, cv); bytes += cv.width * cv.height * 4;
  trim(BUDGET, cv);
  return cv;
}
// 담아 둔 것이 limit를 넘으면 오래 안 쓴 것부터 버린다(keep은 남긴다)
function trim(limit, keep) {
  for (const [k, old] of kept) {
    if (bytes <= limit || old === keep) break;
    kept.delete(k); bytes -= old.width * old.height * 4;
    old.width = old.height = 0;   // 캔버스 메모리를 바로 돌려준다(아이패드)
  }
}
export const forgetStamps = () => trim(0);   // 도감을 닫을 때 모두 비운다

// 받은 우표를 폭 size(기기 점)로 미리 담아 둔다. 새로 그렸으면 true(마을: 쾅 찍히는 순간 끊기지 않게)
export function warmStamp(id, size, art = STAMP_ART) { const n = made; if (ART[id]) stamp(id, art, true, true, true, size); return made > n; }

// 우표 한 장(가운데 cx, cy, 폭 w). on이 아니면 빈 톱니 테두리와 물음표.
// tilt: 기울기(라디안). now: 반짝이기 시작한 뒤 흐른 시간(초). 빛이 한 번 쓸고 지나가고 별이 반짝인다. 안 주면 반짝이지 않는다
// size: 담아 둔 그림의 폭(기기 점). 커졌다 작아지는 동안 크기마다 새로 그리지 않게 정해 둘 때만 준다
// label: false면 이름 띠 없이 그림을 크게, ask: false면 물음표 없이(도감은 글자를 따로 띄운다)
export function drawStamp(ctx, id, cx, cy, w, { art = STAMP_ART, on = false, tilt = 0, now = null, label = true, ask = true, size = 0 } = {}) {
  if (!ART[id] || !(w > 0)) return;
  const m = ctx.getTransform(), cv = stamp(id, art, on, label, ask, size || w * Math.hypot(m.a, m.b));
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(tilt); ctx.transform(cos(tilt * 1.6), tilt * 0.16, 0, 1, 0, 0);   // 돌면서 살짝 옆으로 눕는다
  ctx.scale(w, w); ctx.translate(-0.5, -STAMP_H / 2);
  ctx.drawImage(cv, -PAD, -PAD, 1 + 2 * PAD, STAMP_H + 2 * PAD);
  if (on && now != null && now >= 0 && now < SHINE) shine(ctx, now);
  ctx.restore();
}
export const SHINE = 1.6;   // 반짝이는 시간(초)
function shine(ctx, t) {
  const p = t / 0.8;
  if (p < 1) {
    ctx.save();
    outline(ctx); ctx.clip();
    const x = -0.5 + p * 2.2, g = ctx.createLinearGradient(x - 0.24, 0, x + 0.24, 0.16);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1, STAMP_H);
    ctx.restore();
  }
  for (const [i, [x, y, r]] of [[0.04, 0.12, 0.1], [0.95, 0.06, 0.13], [0.98, 0.8, 0.09], [0.02, 1.1, 0.12], [0.6, 0, 0.07]].entries()) {
    const k = sin(min(1, max(0, (t - i * 0.14) / 0.9)) * Math.PI);
    if (k <= 0) continue;
    ctx.fillStyle = `rgba(255,196,40,${0.75 * k})`; star(ctx, x, y, r * k * 1.25, 4, 0.26);
    ctx.fillStyle = `rgba(255,255,240,${k})`; star(ctx, x, y, r * k, 4, 0.26);
  }
}
