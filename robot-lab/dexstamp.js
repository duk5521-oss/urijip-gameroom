// 도감의 우표 탭: 우표 모음책의 칸(못 받은 것은 빈 톱니 테두리)과 카드 그림(우표가 크게 보이고, 만지면 반짝이며 기울어진다).
// 창·탭·읽어 주기는 dex.js, 우표 그림은 stampart.js.
import { STAMPS, STAMP_IDS } from './neighbors.js';
import { drawStamp, forgetStamps, loadStampArt, stampTone, STAMP_H } from './stampart.js';
import { sfx } from './sound.js';
import { reducedMotion } from './fx.js';

const TILT = 1.3, EVERY = 6;              // 만졌을 때 흔들리는 시간, 저절로 반짝이는 간격(초)
const PIN = '<i class="pin"></i>';        // 구역 표시(그림 글자 대신 CSS로)
const fitW = (w, h) => Math.min(w, h / STAMP_H);

export const STAMP_KIND = {
  title: '우표 모음', tab: '우표', load: late => loadStampArt('', late), drop: forgetStamps,
  cell(id) {
    const s = STAMPS[id];
    return { name: s.name, place: s.area, pin: PIN, cls: '', unknown: `아직 못 받은 우표, ${s.area}` };
  },
  // 손으로 붙인 것처럼 조금씩 기울어 있다. 이름은 칸 아래에 크게 쓰므로 띠 없이 그린다
  paint(ctx, w, h, id, on, art) {
    drawStamp(ctx, id, w / 2, h / 2, fitW(w * 0.9, h * 0.92), { art, on, label: false, ask: false, tilt: on ? [-0.035, 0.02, 0.04, -0.015, 0.03][STAMP_IDS.indexOf(id) % 5] : 0 });
  },
  card(id) {
    const s = STAMPS[id];
    return { name: s.name, fact: s.fact, cls: 'stamp', tags: `<span class="area">${PIN}${s.area}</span>` };
  },
  scene: startPage,
};

// 모음책 한 쪽: 우표 색 바탕에 가운데가 환하고, 네 귀퉁이에 사진 꽂이
function page(ctx, w, h, tone, sw) {
  ctx.fillStyle = tone; ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.66);
  g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(0.5, 'rgba(24,20,60,.22)'); g.addColorStop(1, 'rgba(16,14,44,.78)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const c = sw * 0.17, x = sw * 0.56, y = sw * (STAMP_H / 2 + 0.06);
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const px = w / 2 + i * x, py = h / 2 + j * y;
    ctx.fillStyle = 'rgba(255,240,200,.32)';
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - i * c, py); ctx.lineTo(px, py - j * c); ctx.fill();
  }
}

// fit(cv): 캔버스를 보이는 크기에 맞춘다(dex.js)
function startPage(cv, id, getArt, nextFrame, fit) {
  const calm = reducedMotion() ? 1 / 4 : 1;
  let alive = true, last = 0, t = 0, touch = TILT, side = 1, shine = -0.5;   // touch: 만진 뒤 흐른 시간, shine: 반짝이기 시작한 뒤 흐른 시간

  function draw(ctx, w, h) {
    const sw = fitW(w * 0.8, h * 0.82), k = 1 - Math.min(1, touch / TILT);
    page(ctx, w, h, stampTone(id), sw);
    const art = getArt();
    if (!art) return;   // 아직 불러오는 중
    const tilt = side * 0.3 * calm * k * k * Math.sin(touch * 9) + 0.02 * calm * Math.sin(t * 0.9);
    const up = Math.sin(Math.min(1, touch / 0.45) * Math.PI) * calm;   // 톡 들렸다 내려온다
    drawStamp(ctx, id, w / 2, h / 2 - up * h * 0.02, sw * (1 + 0.05 * up), { art, on: true, tilt, now: shine });
  }

  function frame(ts) {
    if (!alive) return;
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; t += dt; touch += dt; shine += dt;
    if (shine > EVERY) shine = 0;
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
    poke() { if (touch > 0.4) { touch = 0; shine = 0; side = -side; sfx('chime'); } },
  };
}
