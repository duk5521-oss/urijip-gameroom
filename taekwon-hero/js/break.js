// 태권 격파: 송판을 탭하면 웅크렸다가 뛰어올라 날아 차고, 송판이 쪼개진 뒤 가볍게 착지한다. 한 번만.
import { heroActor } from './hero-svg.js';
const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k)), out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
const HIT = 400, DONE = 1080;      // 발이 닿는 순간, 착지하고 일어서는 순간(밀리초)
export function mountBreak(el, { say, sfx, onDone, img = n => `assets/img/${n}.webp` }) {
  const chips = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2, d = 90 + (i * 37) % 80;
    return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d - 40)}px;--r:${(i * 73) % 360}deg"></i>`;
  }).join('');
  el.innerHTML = `<div class="break">
    <div class="bk-stage">
      <svg class="bk-hero" viewBox="0 0 480 480" aria-hidden="true"><image class="hero-img" href="${img('hero-stand')}" x="80" y="25" width="320" height="420"/></svg>
      <button class="bk-target" type="button" aria-label="송판 격파">
        <span class="bk-board"><img class="half l" src="${img('board')}" alt=""><img class="half r" src="${img('board')}" alt=""></span>
        <span class="bk-burst"></span><span class="bk-chips">${chips}</span>
      </button>
    </div>
    <p class="tip">송판을 탁! 눌러요</p></div>`;
  const root = el.querySelector('.break'), hero = el.querySelector('.bk-hero'), actor = heroActor(el.querySelector('.hero-img'), img);
  let done = false, raf = 0; const timers = [];
  function act() {
    const tall = innerHeight > innerWidth, h = hero.clientHeight, X = tall ? 0 : Math.min(innerWidth * 0.14, 150), Y = tall ? -Math.min(innerHeight * 0.13, 120) : -h * 0.12;
    const t0 = performance.now(); let hit = false;
    const f = now => {
      const t = now - t0; let x = 0, y = 0, sx = 1, sy = 1, r = 0;
      if (t < 130) { actor.hop(0); const k = out(t / 130); sy = 1 - 0.1 * k; sx = 1 + 0.07 * k; x = -h * 0.05 * k; }                         // 웅크림
      else if (t < HIT) { const k = (t - 130) / (HIT - 130); if (k < 0.6) actor.hop(0.15 + k * 0.4); else actor.pose('hero-kick'); x = lerp(-h * 0.05, X, out(k)); y = lerp(0, Y, out(k)); sy = 1.06 - 0.06 * k; sx = 0.96 + 0.04 * k; r = -5 * k; }
      else if (t < 640) { actor.pose('hero-kick'); const k = (t - HIT) / 240; x = X + h * 0.02 * Math.sin(k * 9) * (1 - k); y = Y; r = -5; const z = 1 + 0.06 * (1 - k); sx = z; sy = z; }   // 맞는 순간 잠깐 멈춤
      else if (t < 900) { const k = (t - 640) / 260; actor.hop(0.6 + 0.3 * k); x = lerp(X, X * 0.5, k); y = Y * (1 - k * k); r = lerp(-5, 3, k); }
      else if (t < DONE) { const k = (t - 900) / 180; actor.hop(1); x = X * 0.5; sy = 1 - 0.09 * Math.sin(Math.PI * k); sx = 1 + 0.07 * Math.sin(Math.PI * k); }
      else { const k = (t - DONE) / 1000; actor.pose('hero-cheer'); x = X * 0.5; const j = Math.max(0, Math.sin(k * Math.PI * 2.4)) * Math.max(0, 1 - k * 0.45); y = -h * 0.07 * j; sy = 1 + 0.03 * j; }
      if (t >= HIT && !hit) { hit = true; root.classList.add('smash'); sfx('smash'); }
      hero.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`;
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }
  el.querySelector('.bk-target').addEventListener('pointerdown', e => {
    e.preventDefault();
    if (done) return; done = true;
    root.classList.add('go'); act();
    Promise.all([say('break'), new Promise(ok => timers.push(setTimeout(ok, DONE + 500)))]).then(() => timers.push(setTimeout(onDone, 700)));
  });
  return { destroy() { timers.forEach(clearTimeout); cancelAnimationFrame(raf); actor.stop(); el.innerHTML = ''; } };
}
