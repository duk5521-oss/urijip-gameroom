// 바다 생물 그리기. 그림 한 장을 띠 14개로 나눠 띠마다 밀고(비틀고) 늘여서 살아 있는 것처럼 물결치게 한다.
// 탐험(drawCreature: sealife.js의 생물 하나)과 도감(drawSpecies: 종류와 자리만)이 같이 쓴다.
// 매 프레임 캔버스를 새로 만들지 않는다(줄인 사본과 빛 번짐은 한 번만 만들어 둔다). 캔버스 filter는 쓰지 않는다(아이패드 사파리).
import { SPECIES } from './creatures.js';
import { sized } from './worlddraw.js';
import { reducedMotion } from './fx.js';

const TAU = Math.PI * 2, REACT = 1.2;
const FONT = 'Ssurround, system-ui, sans-serif';
const FOOT = 0.38;        // 바닥에 선 생물의 발: 칸 가운데에서 아래로(칸)
const calm = reducedMotion() ? 1 / 3 : 1;   // 동작 줄이기: 흔들림을 1/3로

// ── 불러오기 ──
const ART = new Map();    // 그림 경로(SPECIES의 img·glow·hide) → 그림
const loading = new Map();
const loadImg = src => new Promise(res => {
  const img = new Image(), timer = setTimeout(() => res(null), 15000);
  const done = v => { clearTimeout(timer); res(v); };
  img.onload = () => { if (img.decode) img.decode().catch(() => {}); done(img); };
  img.onerror = () => done(null);
  img.src = src;
});
// 생물 그림을 모두 불러온다. 못 불러온 그림은 빠지고(그 생물은 이모지로), 다음에 부르면 다시 해 본다
export async function loadCreatureArt(base = '') {
  const srcs = Object.values(SPECIES).flatMap(s => [s.img, s.glow, s.hide]).filter(Boolean);
  await Promise.all(srcs.map(src => {
    if (ART.has(src)) return null;
    if (!loading.has(src)) loading.set(src, loadImg(base + src).then(img => { if (img) ART.set(src, img); loading.delete(src); }));
    return loading.get(src);
  }));
  return ART;
}

// ── 몸이 물결치는 모양 ──
// rows: 가로 띠(위 0 → 아래 1). f(v, t, o) → [옆으로 밀기, 폭 배율]. cols: 세로 띠(왼쪽 0 → 오른쪽 1). f(u, t, o) → [위아래로 밀기, 띠 폭 배율].
// 밀기는 그림 폭의 비율. o.p: 반응 진행(0~1, 쉬면 0), o.k: 반응 세기(가운데가 가장 큼), o.walk: 옆걸음 빠르기
const sin = Math.sin, pos = v => Math.max(0, v);
const WAVE = {
  // 지느러미발이 아래쪽에 있어서 아래로 갈수록 앞뒤로 젓는다
  turtle: { rows: (v, t) => { const g = pos((v - 0.42) / 0.58); return [0.1 * g * g * sin(t * 2.2) + 0.012 * sin(t * 2.2 + 1), 1 + 0.05 * g * sin(t * 2.2 + 1.2)]; } },
  // 꼬리가 좌우로 살랑(옆에서 보면 짧아졌다 길어진다)
  clownfish: { cols: (u, t) => { const g = pos(1 - u / 0.42); return [0.05 * g * sin(t * 9 - 1) + 0.012 * sin(t * 9 + u * 4), 1 - 0.38 * g * (0.5 + 0.5 * sin(t * 9))]; } },
  // 양쪽 날개 끝이 크게 오르내린다. 반응하면 더 크게
  manta: { cols: (u, t, o) => { const g = Math.abs((u - 0.52) / 0.52); return [(0.1 + 0.11 * o.k) * (g ** 1.7 * sin(t * 2.4 - g * 0.9) - 0.12 * sin(t * 2.4)), 1 - 0.1 * g * (0.5 - 0.5 * sin(t * 2.4 - g))]; } },
  // 꼬리로 해초를 잡고 있어서 머리 쪽만 흔들린다
  seahorse: { rows: (v, t, o) => [(1 - v) ** 1.4 * (0.09 * sin(t * 1.6) + 0.16 * o.k * sin(o.p * TAU * 2)), 1] },
  octopus: { cols: (u, t) => { const g = Math.abs(2 * u - 1); return [0.05 * g ** 1.4 * sin(t * 1.7 + u * 7) - 0.012 * (1 - g) * sin(t * 1.4), 1 + 0.03 * sin(t * 1.4 + 1)]; } },
  // 갓은 오므렸다 펴고, 촉수는 뒤따라 흐느적
  atolla: { rows: (v, t) => { const g = pos((v - 0.3) / 0.7); return [0.13 * g ** 1.3 * sin(t * 1.9 - v * 5), 1 + 0.075 * sin(t * 2.2 - v * 4)]; } },
  // 발끝은 바닥에 두고 몸만 오르내린다. 옆걸음 중에는 다리를 번갈아 든다
  spidercrab: { cols: (u, t, o) => { const g = Math.abs(2 * u - 1); return [0.02 * (1 - g * g) * sin(t * 1.6) + 0.05 * o.walk * g * sin(t * 17 + u * 11), 1 + 0.02 * sin(t * 1.6 + 2)]; } },
  nautilus: { cols: (u, t, o) => { const g = pos((u - 0.6) / 0.4); return [(0.07 + 0.05 * o.k) * g * sin(t * 3.4 - u * 9), 1 - 0.25 * g * o.walk]; } },
  tubeworm: { rows: (v, t) => [0.055 * (1 - v) ** 1.6 * sin(t * 1.5 + v * 3), 1] },
  // 귀 같은 지느러미(위)를 펄럭이고, 다리 막(아래)은 엇박자로 오므렸다 편다
  dumbo: { rows: (v, t, o) => [0.02 * v * sin(t * 1.5 + v * 3), 1 + (0.17 + 0.13 * o.k) * pos(1 - v / 0.42) * sin(t * 3) - 0.13 * pos((v - 0.45) / 0.55) * sin(t * 3 - 0.9)] },
  // 반응하면 망토처럼 아래쪽을 활짝 편다
  vampire: { rows: (v, t, o) => { const g = pos((v - 0.28) / 0.72); return [0.035 * g * sin(t * 1.4 - v * 4), 1 + g * (0.09 * sin(t * 1.9 - v * 2) + 0.38 * o.k) + 0.12 * pos(1 - v / 0.2) * sin(t * 4.6)]; } },
  // 꼬리는 살랑, 머리에 달린 초롱(오른쪽 끝)은 까딱
  anglerfish: { cols: (u, t, o) => { const g = pos(1 - u / 0.4); return [0.045 * g * sin(t * 3.2) + pos((u - 0.86) / 0.14) * (0.03 * sin(t * 2.1) + 0.05 * o.k * sin(o.p * TAU * 3)), 1 - 0.3 * g * (0.5 + 0.5 * sin(t * 3.2 + 1))]; } },
  // 다리는 뒤로 갈수록 크게 물결치고, 몸통은 물을 뿜느라 부풀었다 줄어든다
  giantsquid: { cols: (u, t) => { const g = pos((u - 0.4) / 0.6); return [0.085 * g ** 1.3 * sin(t * 2.6 - u * 7), 1 + 0.05 * pos(1 - u / 0.4) * sin(t * 1.9)]; } },
  spermwhale: { cols: (u, t) => [0.13 * pos(1 - u / 0.8) ** 1.8 * sin(t * 1.3 - 0.6 + u * 2.4), 1] },
};

// 그림을 가운데 (0, 0), 폭 w로 물결치게 그린다. o.strips: 띠 수(없으면 14. 크게 그릴 때는 늘려야 층이 안 보인다). seam: 띠 사이가 벌어져 보이지 않게 겹치는 길이(더하는 빛은 겹친 줄이 밝아 보여서 짧게)
function wavy(ctx, img, id, w, t, o, seam) {
  const W = img.width, H = img.height, h = w * H / W, wave = WAVE[id], k = calm, STRIPS = o.strips || 14;
  if (wave.rows) {
    let [d0] = wave.rows(0, t, o);
    for (let i = 0; i < STRIPS; i++) {
      const v = i / STRIPS, [d1] = wave.rows(v + 1 / STRIPS, t, o), sc = 1 + (wave.rows(v + 0.5 / STRIPS, t, o)[1] - 1) * k;
      const hh = h / STRIPS, sy = v * H, sh = Math.min(H - sy, H / STRIPS + seam * H / h), dh = sh * h / H;
      ctx.save();
      ctx.transform(1, 0, (d1 - d0) * k * w / hh, 1, d0 * k * w, -h / 2 + v * h);   // 위 띠의 아래 끝과 이 띠의 위 끝이 이어지게 비튼다
      ctx.drawImage(img, 0, sy, W, sh, -w * sc / 2, 0, w * sc, dh);
      ctx.restore();
      d0 = d1;
    }
    return;
  }
  let x = w / 2, [d1] = wave.cols(1, t, o);   // 머리(오른쪽 끝)를 붙잡아 두고 왼쪽으로 이어 간다
  for (let i = STRIPS - 1; i >= 0; i--) {
    const u = i / STRIPS, [d0] = wave.cols(u, t, o), ww = w / STRIPS * (1 + (wave.cols(u + 0.5 / STRIPS, t, o)[1] - 1) * k);
    const sx = u * W, sw = Math.min(W - sx, W / STRIPS + seam * W / STRIPS / ww);
    x -= ww;
    ctx.save();
    ctx.transform(1, (d1 - d0) * k * w / ww, 0, 1, x, d0 * k * w);
    ctx.drawImage(img, sx, 0, sw, H, 0, -h / 2, sw * STRIPS / W * ww, h);
    ctx.restore();
    d1 = d0;
  }
}

// 둥글게 번지는 파란 빛(한 번만 만든다). 못 만들면 null
let haloImg;
function halo() {
  if (haloImg !== undefined) return haloImg;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  if (!g) return haloImg = null;
  const r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  r.addColorStop(0, 'rgba(150,240,255,1)'); r.addColorStop(0.18, 'rgba(90,205,255,0.62)'); r.addColorStop(0.5, 'rgba(40,140,255,0.2)'); r.addColorStop(1, 'rgba(20,90,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 96, 96);
  return haloImg = c;
}
function light(ctx, x, y, r, a) {
  const c = halo();
  if (!c || a <= 0) return;
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(c, x - r, y - r, r * 2, r * 2);
}

// 스스로 빛나는 생물의 빛: 어둠 위에 더한다(lighter). w: 그림 폭, h: 높이
function glow(ctx, id, img, body, w, h, t, o, seam) {
  const a0 = ctx.globalAlpha, beat = 0.5 + 0.5 * sin(t * 1.9);
  if (id === 'anglerfish') {   // 초롱 하나가 천천히 숨 쉬고, 반응하면 반짝반짝
    const blink = o.k ? 0.5 + 0.5 * sin(o.p * TAU * 4 - 1.5) : 0;
    const y = -h * 0.36 + WAVE.anglerfish.cols(0.98, t, o)[0] * calm * w;
    light(ctx, w * 0.45, y, w * (0.5 + 0.08 * beat + 0.4 * blink), a0 * (0.6 + 0.2 * beat + 0.4 * blink));
  } else light(ctx, 0, id === 'atolla' ? -h * 0.2 : 0, w * (0.85 + 0.08 * beat + 0.35 * o.k), a0 * (0.3 + 0.12 * beat + 0.3 * o.k));
  ctx.globalAlpha = a0 * 0.24;                          // 몸도 어둠 속에서 희미하게
  if (body) wavy(ctx, body, id, w, t, o, seam);
  ctx.globalAlpha = a0 * Math.min(1, 0.75 + 0.25 * beat + o.k);
  if (img) wavy(ctx, img, id, w, t, o, seam);
  if (id === 'atolla') {   // 갓 둘레를 빛 구슬이 빙글빙글: 늘 천천히, 반응하면 밝고 빠르게
    const n = o.k ? 7 : 3, spin = t * 1.5 + o.p * TAU * 2.5;
    for (let i = 0; i < n; i++) {
      const a = spin + i * TAU / n, front = 0.5 + 0.5 * sin(a);
      light(ctx, w * (0.025 + 0.43 * Math.cos(a)), h * (-0.215 + 0.085 * sin(a)), w * (0.09 + 0.04 * front + 0.05 * o.k), a0 * (0.35 + 0.3 * front + 0.2 * o.k));
    }
  }
  ctx.globalAlpha = a0;
}

const REST = { p: 0, k: 0, walk: 0 };
// 종류 하나를 지금 자리(0, 0 = 그림 가운데)에 폭 w로. o: { p, k, walk, show(문어 색 0~1), hide(관벌레 숨음 0~1) }
function paint(ctx, id, w, t, o, layer, art) {
  const s = SPECIES[id], m = ctx.getTransform(), scale = Math.hypot(m.c, m.d) || 1, seam = 1.2 / scale;
  const fit = src => { const img = src && art.get(src); return img ? sized(img, w * scale) : null; };
  const body = fit(s.img);
  if (layer === 'glow') { if (s.glow) glow(ctx, id, fit(s.glow), body, w, body ? w * body.height / body.width : w, t, o, seam * 0.4); return; }
  if (layer === 'hint') { if (body) wavy(ctx, body, id, w, t, o, 0); return; }   // 이미 그린 몸 위에 더하는 빛: 띠를 겹치면 밝은 줄이 생긴다
  if (!body) {   // 그림을 못 불러옴: 이모지로
    ctx.font = `${Math.round(w * 0.8)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(s.emoji, 0, 0);
    return;
  }
  const a0 = ctx.globalAlpha, back = s.hide && fit(s.hide);
  const out = id === 'octopus' ? o.show ?? 1 : id === 'tubeworm' ? 1 - (o.hide ?? 0) : 1;   // 숨은 그림 위에 원래 그림을 얼마나 겹치나
  if (back && out < 1) wavy(ctx, back, id, w, t, o, seam);
  if (!back || out > 0) { ctx.globalAlpha = a0 * (back ? out : 1); wavy(ctx, body, id, w, t, o, seam); }
  ctx.globalAlpha = a0;
}

// 도감·그림자용: 종류 하나를 (cx, cy) 가운데에 폭 w로. o: { react(0~1), show, hide, face(-1이면 뒤집기), rot, glow(false면 빛 없음), strips(띠 수), art }
export function drawSpecies(ctx, id, cx, cy, w, now, o = {}) {
  const art = o.art || ART, p = o.react || 0, pose = { ...REST, p, k: p ? sin(p * Math.PI) : 0, show: o.show, hide: o.hide, strips: o.strips };
  ctx.save();
  try {
    ctx.translate(cx, cy + sin(now * 1.3) * w * 0.012 * calm);
    if (o.rot) ctx.rotate(o.rot);
    if (o.face === -1) ctx.scale(-1, 1);
    paint(ctx, id, w, now, pose, 'body', art);
    if (SPECIES[id].glow && o.glow !== false) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.6; paint(ctx, id, w, now, pose, 'glow', art); }
  } finally { ctx.restore(); }
}

const ratio = (id, art) => { const i = art.get(SPECIES[id].img); return i ? i.height / i.width : 0.8; };
// 생물이 차지하는 크기(칸): [폭, 높이, 바닥 자리에서 가운데까지 위로]. 사진틀이 감쌀 자리
export function creatureBox(c, art = ART) {
  const h = c.w * ratio(c.species, art);
  if (c.mode === 'pass') return [h * 1.05, c.w, 0];   // 머리를 아래위로 두고 지나간다
  if (c.species === 'clownfish') return [1.5, 1.15, 0.2];
  return [c.w, h, h / 2 - FOOT + c.z];
}

// 탐험 화면의 생물 하나. (px, py): 바닥 자리(칸 가운데)의 화면 좌표, Z: 칸 크기. layer 'body'(어둠 아래) | 'glow'(어둠 위, lighter로 섞어 부른다. 빛나는 종과 고래만)
export function drawCreature(ctx, c, px, py, Z, now, layer = 'body', art = ART) {
  const s = SPECIES[c.species];
  const hint = c.mode === 'pass';   // 고래는 조명 밖을 지날 때가 많아서, 어둠 위에 몸을 아주 은은하게 더해 준다
  if (layer === 'glow' && !s.glow && !hint) return;
  const t = now + c.seed, p = c.react >= 0 ? Math.min(1, c.react / REACT) : 0, k = sin(p * Math.PI);
  const o = { p, k, walk: c.walk, show: c.show, hide: c.hide };
  if (c.species === 'clownfish') { shoal(ctx, c, px, py, Z, t, o, layer, art); return; }
  const w = c.w * Z, h = w * ratio(c.species, art), swims = c.z > 0.2;
  let x = 0, y = (FOOT - c.z) * Z - h / 2, rot = 0, sc = 1;
  if (swims) { y += sin(t * 1.4) * 0.07 * Z * calm; x += sin(t * 0.7) * 0.05 * Z * calm; }   // 물에 떠서 흔들흔들
  if (c.mode === 'roam' && s.side) {
    // 가는 쪽으로 기울인다. 대왕오징어는 몸통 끝이 앞이라(뒤로 헤엄) 반대로 뒤집고, 비스듬한 그림을 조금 눕힌다
    rot = c.turn * (c.rot + (c.species === 'giantsquid' ? 0.3 : 0));
  } else if (c.mode === 'roam') rot = Math.cos(c.a) * 0.16;
  else if (c.mode === 'pass') { x = y = 0; rot = c.rot; }
  if (p > 0) {   // 반응 동작. 동작 줄이기면 움직이는 폭을 1/3로
    if (c.species === 'turtle') {   // 재주넘듯 한 바퀴. 동작 줄이기면 돌지 않고 고개만 들었다 내린다(덜 돌면 끝에서 튄다)
      const e = p * p * (3 - 2 * p) * TAU;
      rot -= c.dir * (calm < 1 ? k * 0.5 : e); x += c.dir * sin(e) * 0.5 * Z * calm; y -= (1 - Math.cos(e)) * 0.4 * Z * calm;
    }
    else if (c.species === 'manta') y -= k * 0.35 * Z * calm;
    else if (c.species === 'atolla' || c.species === 'vampire') sc = 1 + 0.12 * k * calm;
    else if (c.species === 'dumbo') y -= Math.abs(sin(p * TAU * 1.5)) * 0.22 * Z * calm;
    else if (c.species === 'nautilus') rot = c.turn * -0.12 * Math.abs(sin(p * TAU * 1.5)) * calm;
  }
  if (layer === 'body' && c.mode !== 'pass' && c.species !== 'giantsquid') {   // 바닥 그림자(깊은 해구 위를 다니는 것은 없음)
    ctx.fillStyle = `rgba(0,0,0,${swims ? 0.2 : 0.28})`;
    ctx.beginPath(); ctx.ellipse(px + x * 0.6, py + (FOOT - 0.05) * Z, w * (swims ? 0.3 : 0.4), w * (swims ? 0.08 : 0.1), 0, 0, TAU); ctx.fill();
  }
  ctx.save();
  try {
    ctx.translate(px + x, py + y);
    if (rot) ctx.rotate(rot);
    // 몸을 돌릴 때는 폭이 줄었다가 반대쪽으로 펴진다
    const flip = !s.side ? 1 : (c.species === 'giantsquid' ? -1 : 1) * (Math.abs(c.turn) < 0.18 ? (c.turn < 0 ? -0.18 : 0.18) : c.turn);
    ctx.scale(flip * sc, sc);
    if (hint && layer === 'glow') { ctx.globalAlpha *= 0.28 * (c.sheen ?? 1); paint(ctx, c.species, w, t, o, 'hint', art); }
    else paint(ctx, c.species, w, t, o, layer, art);
  } finally { ctx.restore(); }
}

// 흰동가리 세 마리: 말미잘 둘레를 저마다 맴돌다가, 놀라면 말미잘 속으로 쏙(작아지며 가운데로)
function shoal(ctx, c, px, py, Z, t, o, layer, art) {
  for (let i = 0; i < 3; i++) {
    const a = t * (0.75 + i * 0.13) + i * 2.1, home = c.hide * c.hide * (3 - 2 * c.hide);
    const x = (Math.cos(a) * (0.62 + i * 0.07)) * (1 - home) + (i - 1) * 0.16 * home, y = (sin(a * 2 + i) * 0.13 - 0.2 - (i - 1) * 0.27) * (1 - home) - 0.12 * home;
    const vx = -sin(a), w = c.w * (i ? 0.86 : 1) * (1 - 0.45 * home) * Z, turn = Math.abs(vx) < 0.2 ? (vx < 0 ? -0.2 : 0.2) : Math.sign(vx) * Math.min(1, 0.35 + Math.abs(vx));
    ctx.save();
    try {
      ctx.translate(px + x * Z, py + (y - c.z + 0.2) * Z);
      ctx.rotate(turn * 0.12 * sin(a * 2 + i + 1.5));
      ctx.scale(turn, 1);
      paint(ctx, c.species, w, t + i * 0.8, o, layer, art);
    } finally { ctx.restore(); }
  }
}
