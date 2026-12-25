// 메인 지도: 정류장을 누르면 태권 번개가 길을 따라 달려가고, 도착하면 "출발!" 카드가 뜬다.
import { MAP_W, MAP_H, PATHS, route, pointAt, routeLength } from './map-path.js';
import { isUnlocked as unlocked } from './progress.js';
import { heroActor } from './hero-svg.js';

const SPEED = 420;        // 지도 좌표(px)/초

export function mountWorld(el, { stages, progress, at, img = n => `assets/img/${n}.webp`, sfx = () => {}, onEnter, onMove = () => {}, chapter = 0, chapters = [{ from: 0, to: stages.length - 1, map: 'bg-map', path: 0 }], onChapter = () => {}, openAll = false }) {
  const isUnlocked = (p, i) => openAll || unlocked(p, i);
  const C = chapters[chapter], MAP_PATH = PATHS[C.path].path, nodeOf = i => PATHS[C.path].nodes[i - C.from];
  const firstNew = stages.findIndex((s, i) => i >= C.from && i <= C.to && s.gate && !progress.stars[i]);   // 아직 별이 없는 첫 스테이지만 반짝
  const pct = ([x, y]) => `left:${x / MAP_W * 100}%;top:${y / MAP_H * 100}%`;
  el.innerHTML = `<div class="world">
    <div class="world-box">
      <img class="world-map" src="${img(C.map)}" alt="">
      ${stages.map((s, i) => {
        if (i < C.from || i > C.to) return '';
        const open = isUnlocked(progress, i), star = progress.stars[i], b = progress.bolts?.[i] || 0;
        const next = i === firstNew, soon = !s.gate;
        return `<button class="node${open ? '' : ' locked'}${star ? ' done' : ''}${next ? ' next' : ''}${soon ? ' soon' : ''}" type="button" data-i="${i}" style="${pct(MAP_PATH[nodeOf(i)])}"
          aria-label="${s.id}번 ${s.name}, ${s.principle}${star ? ', 별 받음' : open ? '' : ', 잠김'}">
          <span class="n-dot">${open ? s.id : '🔒'}</span>
          <span class="n-name">${s.name}</span>
          ${star ? `<span class="n-badge"><b>★</b><i></i>${b}/10</span>` : ''}
        </button>`;
      }).join('')}
      <svg class="world-hero" viewBox="0 0 480 480" role="img" aria-label="태권 번개"><image class="hero-img" href="${img('hero-stand')}" x="80" y="25" width="320" height="420"/></svg>
      ${chapter > 0 ? `<button class="ch-go prev" type="button" aria-label="앞 지도로"><i></i><span>첫 번째 모험</span></button>` : ''}
      ${chapter < chapters.length - 1 ? `<button class="ch-go nxt" type="button" aria-label="다음 지도로"><span>바다로!</span><i></i></button>` : ''}
    </div>
    <div class="world-card" hidden>
      <span class="wc-num"></span>
      <span class="wc-txt"><b class="wc-name"></b><span class="wc-pr"></span></span>
      <button class="wc-go big-btn" type="button">출발!</button>
    </div>
  </div>`;
  const hero = el.querySelector('.world-hero'), card = el.querySelector('.world-card');
  const actor = heroActor(hero.querySelector('.hero-img'), img);
  let walking = false, raf = 0, alive = true;

  function place(p, dx = 0, pose = 'hero-stand') {
    hero.style.left = `${p[0] / MAP_W * 100}%`; hero.style.top = `${p[1] / MAP_H * 100}%`;
    hero.style.transform = `translate(-50%,-92%) scaleX(${dx < 0 ? -1 : 1})`;
    if (pose) actor.pose(pose);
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
    const r = route(nodeOf(at), nodeOf(i), MAP_PATH), L = routeLength(r);
    walking = true; card.hidden = true; actor.run(520);
    const t0 = performance.now();
    const step = now => {
      if (!alive) return;
      const d = (now - t0) / 1000 * SPEED, { p, dx } = pointAt(r, d);
      place(p, dx, null);
      if (d < L) raf = requestAnimationFrame(step);
      else { at = i; walking = false; place(MAP_PATH[nodeOf(i)]); onMove(i); showCard(i); }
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
  el.querySelector('.ch-go.prev')?.addEventListener('click', () => { if (!walking) onChapter(chapter - 1); });
  el.querySelector('.ch-go.nxt')?.addEventListener('click', () => { if (!walking) onChapter(chapter + 1); });
  place(MAP_PATH[nodeOf(at)]);
  showCard(at);
  return { destroy() { alive = false; actor.stop(); cancelAnimationFrame(raf); el.innerHTML = ''; } };
}
