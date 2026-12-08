// 스테이지 1 관문: 지렛대로 바위 들기
import { LEVER_SLOTS, leverEffort, ROCK, HERO_FORCE } from '../science.js';

export function initLever() {
  return { slot: LEVER_SLOTS.length - 1, won: false, tries: 0 };
}

export function reduceLever(state, action) {
  if (state.won) return { state, win: false };
  if (action.type === 'move') {
    if (!(action.slot >= 0 && action.slot < LEVER_SLOTS.length)) return { state, win: false };
    return { state: { ...state, slot: action.slot }, win: false };
  }
  if (action.type === 'push') {
    const effort = leverEffort(LEVER_SLOTS[state.slot], ROCK);
    if (effort <= HERO_FORCE) return { state: { ...state, won: true }, win: true, say: 's1-win', sfx: 'open', lift: 1 };
    return { state: { ...state, tries: state.tries + 1 }, win: false, say: 's1-fail', sfx: 'bump', lift: 0.35 * HERO_FORCE / effort };
  }
  return { state, win: false };
}

// 화면. 좌표는 SVG viewBox 800x450 기준
export const BAR_L = 140, BAR_R = 660, BAR_Y = 250, GROUND_Y = 372;
const MAX_TILT = 25 * Math.PI / 180;
const slotX = i => BAR_L + LEVER_SLOTS[i] * (BAR_R - BAR_L);

// 받침 위치(slot)와 기울기 비율 t(0-1)에서 막대 각도(도, +는 시계 방향 = 바위 쪽이 올라감)와 양 끝 높이
export function beamGeometry(slot, t) {
  const fx = slotX(slot), L = fx - BAR_L, R = BAR_R - fx;
  const full = Math.min(MAX_TILT, Math.asin(Math.min(1, (GROUND_Y - BAR_Y) / R)));
  const th = full * t;
  return { fx, angle: th * 180 / Math.PI, rockY: BAR_Y - L * Math.sin(th), pushY: BAR_Y + R * Math.sin(th),
    rockX: fx - L * Math.cos(th), pushX: fx + R * Math.cos(th) };
}

const tween = (ms, step) => new Promise(done => {
  const t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / ms); step(k); k < 1 ? requestAnimationFrame(f) : done(); };
  requestAnimationFrame(f);
});
const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const wait = ms => new Promise(r => setTimeout(r, ms));

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initLever(), idle = 0, busy = false, alive = true;
  const HERO_H = 150, ROCK_W = 150, ROCK_H = 132;
  el.innerHTML = `
  <div class="gate lever">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="지렛대 관문">
      <image href="${img('bg-1')}" x="0" y="0" width="800" height="${GROUND_Y}" preserveAspectRatio="xMidYMax slice"/>
      <rect x="0" y="${GROUND_Y}" width="800" height="${450 - GROUND_Y}" fill="#7a5230"/><rect x="0" y="${GROUND_Y}" width="800" height="9" fill="#5aa846"/>
      <g class="slots">${LEVER_SLOTS.map((_, i) => `<circle cx="${slotX(i)}" cy="${GROUND_Y}" r="9" fill="#fff8" stroke="#30365b" stroke-width="3"/>`).join('')}</g>
      <g class="fulcrum" tabindex="0" role="slider" aria-label="받침대">
        <circle class="hit" cx="0" cy="${(GROUND_Y + BAR_Y) / 2 + 20}" r="66" fill="transparent"/>
        <polygon points="-44,${GROUND_Y} 44,${GROUND_Y} 0,${BAR_Y + 9}" fill="#ffd267" stroke="#30365b" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-26 ${GROUND_Y + 30} h52 M-26 ${GROUND_Y + 30} l10 -8 M-26 ${GROUND_Y + 30} l10 8 M26 ${GROUND_Y + 30} l-10 -8 M26 ${GROUND_Y + 30} l-10 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      </g>
      <g class="beam"><rect x="${BAR_L - 24}" y="${BAR_Y - 9}" width="${BAR_R - BAR_L + 48}" height="18" rx="6" fill="#b5762f" stroke="#5b3a16" stroke-width="4"/></g>
      <g class="rock-g"><image href="${img('rock')}" x="${-ROCK_W / 2}" y="${-ROCK_H}" width="${ROCK_W}" height="${ROCK_H}"/></g>
      <g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HERO_H * .38}" y="${-HERO_H}" width="${HERO_H * .76}" height="${HERO_H}"/></g>
    </svg>
    <button class="push-btn" type="button">꾹 밟기!</button>
  </div>`;
  const svg = el.querySelector('svg'), beam = el.querySelector('.beam'), ful = el.querySelector('.fulcrum'), btn = el.querySelector('.push-btn');
  const rockG = el.querySelector('.rock-g'), heroG = el.querySelector('.hero-g'), heroImg = el.querySelector('.hero-img');
  const heroHome = { x: 740, y: GROUND_Y };

  // 바위는 막대 왼쪽 끝 위, 히어로는 처음엔 오른쪽 땅 위(왼쪽을 바라봄)
  function drawBeam(t, rockOverride) {
    const g = beamGeometry(st.slot, t);
    ful.setAttribute('transform', `translate(${g.fx} 0)`);
    beam.setAttribute('transform', `rotate(${g.angle} ${g.fx} ${BAR_Y})`);
    if (!rockOverride) rockG.setAttribute('transform', `translate(${g.rockX + 46} ${g.rockY - 8}) rotate(${g.angle})`);
    return g;
  }
  function placeHero(x, y, pose = 'hero-stand', tilt = 0) {
    heroImg.setAttribute('href', img(pose));
    heroG.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(-1 1)`);
  }
  drawBeam(0); placeHero(heroHome.x, heroHome.y);

  function toSvgX(e) { const r = svg.getBoundingClientRect(); const s = Math.max(800 / r.width, 450 / r.height); return (e.clientX - r.left - (r.width - 800 / s) / 2) * s; }
  let dragging = false;
  ful.addEventListener('pointerdown', e => { if (busy) return; dragging = true; ful.setPointerCapture(e.pointerId); e.stopPropagation(); idle = 0; });
  ful.addEventListener('pointermove', e => {
    if (!dragging) return;
    const x = toSvgX(e); let best = 0;
    LEVER_SLOTS.forEach((_, i) => { if (Math.abs(slotX(i) - x) < Math.abs(slotX(best) - x)) best = i; });
    if (best !== st.slot) { st = reduceLever(st, { type: 'move', slot: best }).state; sfx('stick'); drawBeam(0); }
  });
  const stop = () => { dragging = false; };
  ful.addEventListener('pointerup', stop); ful.addEventListener('pointercancel', stop);
  ful.addEventListener('keydown', e => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (d && !busy) { st = reduceLever(st, { type: 'move', slot: st.slot + d }).state; drawBeam(0); }
  });

  // 히어로가 오른쪽 끝으로 뛰어올라 밟는다
  async function jumpOn() {
    const g0 = beamGeometry(st.slot, 0);
    const from = { ...heroHome }, to = { x: g0.pushX - 18, y: BAR_Y - 9 };
    placeHero(from.x, from.y, 'hero-jump');
    await tween(520, k => placeHero(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 150, 'hero-jump'));
    placeHero(to.x, to.y, 'hero-stand');
    sfx('bump');
  }
  async function jumpOff() {
    const g = beamGeometry(st.slot, 0), from = { x: g.pushX - 18, y: BAR_Y - 9 };
    await tween(420, k => placeHero(from.x + (heroHome.x - from.x) * k, from.y + (heroHome.y - from.y) * k - Math.sin(Math.PI * k) * 90, 'hero-jump'));
    placeHero(heroHome.x, heroHome.y);
  }
  const rideBeam = t => { const g = drawBeam(t); placeHero(g.pushX - 18 * Math.cos(g.angle * Math.PI / 180), g.pushY - 9, 'hero-stand', g.angle); };

  btn.addEventListener('click', async () => {
    if (busy) return;
    idle = 0;
    const r = reduceLever(st, { type: 'push' }); st = r.state;
    if (!r.say) return;
    busy = true; btn.disabled = true;
    await jumpOn();
    if (r.win) {
      const said = say(r.say);
      await tween(1800, k => rideBeam(ease(k)));                     // 천천히 끝까지 기울며 바위가 들림
      sfx('open');
      const g = beamGeometry(st.slot, 1);
      const rx = g.rockX + 46, ry = g.rockY - 8;                       // 바위가 뒤로 굴러 떨어짐
      await tween(900, k => rockG.setAttribute('transform', `translate(${rx - 260 * k} ${ry + (GROUND_Y - ry) * k * k}) rotate(${g.angle - 300 * k})`));
      rockG.style.display = 'none';
      btn.textContent = '번쩍!';
      await Promise.all([said, wait(1600)]);      // 설명이 끝난 다음에 화면 전환
      await wait(400);
      if (alive) onWin();
    } else {
      const said = Promise.race([say(r.say), wait(9000)]);
      const top = r.lift;                                              // 가까울수록 조금 더 들썩
      await tween(500, k => rideBeam(top * Math.sin(Math.PI * k) * (1 + 0.15 * Math.sin(k * 30))));
      rideBeam(0);
      await jumpOff();
      await said; if (!alive) return;                   // 설명을 다 듣고 다시 누를 수 있음(연타로 끊기지 않게)
      busy = false; btn.disabled = false;
    }
  });

  btn.disabled = true;                                  // 처음 설명이 끝나야 밟기 버튼이 켜짐
  Promise.race([say('s1-intro'), wait(9000)]).then(() => { if (alive && !busy) btn.disabled = false; });
  const timer = setInterval(() => { if (busy || st.won) return; if (++idle === 10) say('s1-hint'); if (idle > 20) idle = 0; }, 1000);
  return { destroy() { alive = false; clearInterval(timer); el.innerHTML = ''; } };
}
