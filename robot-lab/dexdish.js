// 도감의 요리 탭: 음식 칸(못 만든 것은 검은 그림자)과 카드 그림(나무 식탁 위에서 김이 오르고, 만지면 통 튄다. 재료와 기구 그림도 보인다).
// 창·탭·읽어 주기는 dex.js가 한다.
import { DISHES, FOODS, TOOLS } from './dishes.js';
import { drawDish, loadKitchenArt } from './kitchendraw.js';
import { sfx } from './sound.js';
import { reducedMotion } from './fx.js';

const HOP = 0.7;                        // 통 튀는 시간(초)
// 무엇으로 만드나: 재료 그림들 → 기구 그림
const img = o => `<img src="${o.img}" alt="" draggable="false">`;
const recipe = d => `<span class="recipe" role="img" aria-label="재료는 ${d.foods.map(f => FOODS[f].name).join(', ')}, 기구는 ${TOOLS[d.tool].name}">${d.foods.map(f => img(FOODS[f])).join('')}<i class="to"></i>${img(TOOLS[d.tool])}</span>`;
const ratio = (art, id) => { const img = art.get(DISHES[id].img); return img ? img.height / img.width : 0.8; };

// 그림자: 음식 그림 모양을 한 번만 검게 칠해 두고 다시 쓴다(그림을 못 받아 도형으로 그린 것은 남기지 않는다)
const shadows = new Map();
function shadow(art, id) {
  if (shadows.has(id)) return shadows.get(id);
  const cv = document.createElement('canvas'), w = 240;
  cv.width = w; cv.height = Math.round(w * ratio(art, id));
  const ctx = cv.getContext('2d');
  drawDish(ctx, id, w / 2, cv.height / 2, w, null, art);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#1c0f06'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (art.get(DISHES[id].img)) shadows.set(id, cv);
  return cv;
}

export const DISH_KIND = {
  title: '요리 도감', tab: '요리', load: () => loadKitchenArt(),
  cell: id => ({ name: DISHES[id].name, cls: '', unknown: '아직 못 만든 음식' }),   // 못 만든 것은 그림자와 ?만
  paint(ctx, w, h, id, on, art) {
    const r = ratio(art, id), wide = Math.min(w * 0.82, h * 0.8 / r);
    if (on) drawDish(ctx, id, w / 2, h / 2, wide, null, art);
    else ctx.drawImage(shadow(art, id), (w - wide) / 2, (h - wide * r) / 2, wide, wide * r);
  },
  card(id) {
    const d = DISHES[id];
    return { name: d.name, fact: d.fact, cls: 'food', tags: recipe(d) };
  },
  scene: startTable,
};

// 김: 구불구불한 흰 줄기 셋이 피어오르며 스러진다. y: 피어나는 높이, len: 다 오른 길이
function steam(ctx, x, y, wide, len, t) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.32 + i * 0.37) % 1, fade = Math.sin(q * Math.PI);
    const bx = x + (i - 1) * wide * 0.2, by = y - q * len * 0.45;
    for (const [thick, a] of [[0.075, 0.1], [0.045, 0.16], [0.02, 0.26]]) {   // 겹쳐 그려 가장자리를 부드럽게
      ctx.strokeStyle = `rgba(255,255,255,${a * fade})`; ctx.lineWidth = wide * thick;
      ctx.beginPath();
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, px = bx + Math.sin(u * 7 - t * 2 + i * 2) * wide * 0.035 * (0.4 + u), py = by - u * len * 0.55;
        if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  }
}

// 따뜻한 나무 식탁: 널빤지와 위에서 비치는 등불
function table(ctx, w, h) {
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#7a4520'); base.addColorStop(1, '#b97c40');
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const n = 6, ph = h / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,220,160,.07)' : 'rgba(40,16,0,.07)';
    ctx.fillRect(0, i * ph, w, ph);
    ctx.fillStyle = 'rgba(45,18,2,.45)'; ctx.fillRect(0, i * ph, w, Math.max(1.5, h * 0.005));
    ctx.fillRect(w * ((i * 0.37 + 0.18) % 1), i * ph, Math.max(1.5, h * 0.005), ph);   // 널빤지 이음매
    ctx.strokeStyle = 'rgba(60,24,0,.18)'; ctx.lineWidth = 1.5; ctx.beginPath();     // 나뭇결
    for (const k of [0.35, 0.7]) {
      const y = (i + k) * ph;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y - ph * 0.14, w * 0.65, y + ph * 0.14, w, y - ph * 0.04);
    }
    ctx.stroke();
  }
  const lamp = ctx.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, Math.max(w, h) * 0.75);
  lamp.addColorStop(0, 'rgba(255,226,160,.5)'); lamp.addColorStop(0.55, 'rgba(255,200,120,.08)'); lamp.addColorStop(1, 'rgba(30,8,0,.55)');
  ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);
}

// fit(cv): 캔버스를 보이는 크기에 맞춘다(dex.js)
function startTable(cv, id, getArt, nextFrame, fit) {
  const calm = reducedMotion() ? 1 / 3 : 1;
  let alive = true, last = 0, t = 0, hop = HOP;   // hop: 튄 뒤 흐른 시간

  function draw(ctx, w, h) {
    table(ctx, w, h);
    const art = getArt();
    if (!art) return;   // 아직 불러오는 중
    const r = ratio(art, id), wide = Math.min(w * 0.76, h * 0.62 / r), cy = h * 0.6;
    const p = Math.min(1, hop / HOP);
    const up = p < 1 ? Math.abs(Math.sin(p * Math.PI * 2)) * (p < 0.5 ? 1 : 0.35) * h * 0.11 * calm : 0;   // 크게 한 번, 작게 한 번
    ctx.fillStyle = 'rgba(40,14,0,.35)';
    ctx.beginPath(); ctx.ellipse(w / 2, cy + wide * r * 0.4, wide * (0.47 - up / h), wide * r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    drawDish(ctx, id, w / 2, cy - up, wide, null, art);   // 폭은 그대로 두고 위치만 옮긴다(크기별 사본을 늘리지 않게)
    const top = cy - up - wide * r / 2;
    if (DISHES[id].tool !== 'mixer') steam(ctx, w / 2, top + wide * r * 0.2, wide, Math.min(wide * 0.6, top + wide * r * 0.2 - h * 0.03), t);
  }

  function frame(ts) {
    if (!alive) return;
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; t += dt; hop += dt;
    const f = fit(cv);
    if (f) {
      try { draw(f.ctx, f.w, f.h); }
      catch (err) { console.error(err); return; }   // 그림이 고장 나도 글과 목소리는 그대로
    }
    nextFrame(frame);
  }
  nextFrame(frame);
  return {
    stop() { alive = false; },
    poke() { if (hop >= HOP) { hop = 0; sfx('pop'); } },
  };
}
