// 메인 지도: 정류장을 누르면 태권 번개가 길을 따라 달려가고, 도착하면 "출발!" 카드가 뜬다.
import { MAP_W, MAP_H, MAP_PATH, NODE_AT, route, pointAt, routeLength } from './map-path.js';
import { isUnlocked } from './progress.js';

const SPEED = 420;        // 지도 좌표(px)/초
const FRAMES = ['hero-run1', 'hero-run2', 'hero-run3', 'hero-run4'];

export function mountWorld(el, { stages, progress, at, img = n => `assets/img/${n}.webp`, sfx = () => {}, onEnter, onMove = () => {} }) {
  const pct = ([x, y]) => `left:${x / MAP_W * 100}%;top:${y / MAP_H * 100}%`;
  el.innerHTML = `<div class="world">
    <div class="world-box">
      <img class="world-map" src="${img('bg-map')}" alt="">
      ${stages.map((s, i) => {
        const open = isUnlocked(progress, i), star = progress.stars[i], b = progress.bolts?.[i] || 0;
        const next = i === progress.stars.findIndex(x => !x);   // 아직 별이 없는 첫 스테이지만 반짝
        return `<button class="node${open ? '' : ' locked'}${star ? ' done' : ''}${next ? ' next' : ''}" type="button" data-i="${i}" style="${pct(MAP_PATH[NODE_AT[i]])}"
          aria-label="${s.id}번 ${s.name}, ${s.principle}${star ? ', 별 받음' : open ? '' : ', 잠김'}">
          <span class="n-dot">${open ? s.id : '🔒'}</span>
          <span class="n-name">${s.name}</span>
          ${star ? `<span class="n-badge"><b>★</b><i></i>${b}/10</span>` : ''}
        </button>`;
      }).join('')}
      <img class="world-hero" src="${img('hero-stand')}" alt="태권 번개">
    </div>
    <div class="world-card" hidden>
      <span class="wc-num"></span>
      <span class="wc-txt"><b class="wc-name"></b><span class="wc-pr"></span></span>
      <button class="wc-go big-btn" type="button">출발!</button>
    </div>
  </div>`;
  const hero = el.querySelector('.world-hero'), card = el.querySelector('.world-card');
  let walking = false, raf = 0, alive = true;

  function place(p, dx = 0, pose = 'hero-stand') {
    hero.style.left = `${p[0] / MAP_W * 100}%`; hero.style.top = `${p[1] / MAP_H * 100}%`;
    hero.style.transform = `translate(-50%,-92%) scaleX(${dx < 0 ? -1 : 1})`;
    const src = img(pose); if (!hero.src.endsWith(src)) hero.src = src;
    hero.classList.toggle('idle', pose === 'hero-stand');
    follow(p);
  }
  // 세로 화면처럼 지도가 화면보다 넓으면 태권 번개가 가운데 오도록 밀어 준다
  const view = el.querySelector('.world');
  function follow(p) {
    if (view.scrollWidth <= view.clientWidth + 1) return;
    const box = el.querySelector('.world-box');
    view.scrollLeft = p[0] / MAP_W * box.clientWidth - view.clientWidth / 2;
  }
  function showCard(i) {
    const s = stages[i];
    card.querySelector('.wc-num').textContent = s.id;
    card.querySelector('.wc-name').textContent = s.name;
    card.querySelector('.wc-pr').textContent = s.principle;
    card.hidden = false;
    card.querySelector('.wc-go').onclick = () => { if (!walking) onEnter(i); };
  }
  function walkTo(i) {
    const r = route(NODE_AT[at], NODE_AT[i]), L = routeLength(r);
    walking = true; card.hidden = true;
    const t0 = performance.now();
    const step = now => {
      if (!alive) return;
      const d = (now - t0) / 1000 * SPEED, { p, dx } = pointAt(r, d);
      place(p, dx, FRAMES[Math.floor(now / 90) % 4]);
      if (d < L) raf = requestAnimationFrame(step);
      else { at = i; walking = false; place(MAP_PATH[NODE_AT[i]]); onMove(i); showCard(i); }
    };
    raf = requestAnimationFrame(step);
  }
  el.querySelectorAll('.node').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    if (walking) return;
    if (!isUnlocked(progress, i)) { sfx('bump'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    if (i === at) { showCard(i); return; }
    walkTo(i);
  }));
  place(MAP_PATH[NODE_AT[at]]);
  showCard(at);
  return { destroy() { alive = false; cancelAnimationFrame(raf); el.innerHTML = ''; } };
}
