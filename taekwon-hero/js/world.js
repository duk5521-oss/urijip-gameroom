// 메인 지도: 정류장을 누르면 태권 번개가 길을 따라 달려가고, 도착하면 "출발!" 카드가 뜬다.
import { MAP_W, MAP_H, PATHS, route, pointAt, routeLength, voyage } from './map-path.js';
import { isUnlocked as unlocked } from './progress.js';
import { heroActor } from './hero-svg.js';
import { mapBoat, ABOARD as DECK, LIFT } from './map-boat.js';
import { mapShip, constellation } from './map-ship.js';
const PREV = ['', '첫 번째 모험', '두 번째 모험'], NEXT = ['바다로!', '우주로!'];

const SPEED = 420;        // 지도 좌표(px)/초

export function mountWorld(el, { stages, progress, at, img = n => `assets/img/${n}.webp`, sfx = () => {}, onEnter, onMove = () => {}, chapter = 0, chapters = [{ from: 0, to: stages.length - 1, map: 'bg-map', path: 0 }], onChapter = () => {}, openAll = false, sailOn = null, lit = null }) {
  const isUnlocked = (p, i) => openAll || unlocked(p, i);
  const C = chapters[chapter], MAP_PATH = PATHS[C.path].path, nodeOf = i => PATHS[C.path].nodes[i - C.from], sea = PATHS[C.path].sea;
  const firstNew = stages.findIndex((s, i) => i >= C.from && i <= C.to && s.gate && !progress.stars[i]);   // 아직 별이 없는 첫 스테이지만 반짝
  const pct = ([x, y]) => `left:${x / MAP_W * 100}%;top:${y / MAP_H * 100}%`;
  const five = MAP_PATH.length === 5 ? stages.slice(C.from, C.to + 1).map((s, k) => progress.stars[C.from + k]) : [];
  el.innerHTML = `<div class="world c${chapter + 1}">
    <div class="world-box">
      ${['dl', 'dr', 'u', 'd', 'l', 'r'].map(k => `<div class="world-edge ${k}" style="background-image:url(${img(C.map)})"></div>`).join('')}
      <img class="world-map" src="${img(C.map)}" alt="">
      ${PATHS[C.path].stars ? constellation(MAP_PATH, five, lit === null ? -1 : lit - C.from) : ''}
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
      ${chapter > 0 ? `<button class="ch-go prev" type="button" aria-label="앞 지도로"><i></i><span>${PREV[chapter]}</span></button>` : ''}
      ${chapter < chapters.length - 1 ? `<button class="ch-go nxt" type="button" aria-label="다음 지도로"><span>${NEXT[chapter]}</span><i></i></button>` : ''}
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
  const boat = sea && (sea.ship ? mapShip : mapBoat)(el.querySelector('.world-box'), hero, img), ABOARD = boat?.aboard ?? DECK;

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
    if (getComputedStyle(view).overflowX !== 'auto' || view.scrollWidth <= view.clientWidth + 1) return;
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
  // 2장: 뱃머리까지 걸어가 폴짝 배에 타고, 돛을 올려 건너간 다음, 폴짝 내려서 정류장까지 걸어간다
  const tween = (ms, f) => new Promise(done => { const t0 = performance.now(), step = now => { if (!alive) return; const k = Math.min(1, Math.max(0, (now - t0) / ms)); f(k, now); if (k < 1) raf = requestAnimationFrame(step); else done(); }; raf = requestAnimationFrame(step); });
  const stand = n => { const [x, y] = MAP_PATH[nodeOf(n)]; return sea?.stands?.[n - C.from] || [x, y - LIFT]; };          // 정류장에 서 있을 때 발 자리
  let face = 1, foot = null;
  function put([x, y], { s = 1, rot = 0 } = {}) {
    foot = [x, y]; hero.style.left = `${x / MAP_W * 100}%`; hero.style.top = `${(y + LIFT) / MAP_H * 100}%`;
    hero.style.transform = `translate(-50%,-92%) rotate(${rot}deg) scale(${face * s},${s})`; follow([x, y]);
  }
  const stroll = pts => { const L = routeLength(pts); actor.run(520); return tween(L / SPEED * 1000, k => { const { p, dx } = pointAt(pts, L * k); if (Math.abs(dx) > 1) face = Math.sign(dx); put(p); }); };
  const leap = (from, to, s0, s1) => { face = Math.sign(to()[0] - from[0]) || face; sfx('jump'); return tween(520, k => { actor.hop(k); const [x, y] = to(), e = k * k * (3 - 2 * k); put([from[0] + (x - from[0]) * e, from[1] + (y - from[1]) * e - Math.sin(Math.PI * k) * 62], { s: s0 + (s1 - s0) * e }); }); };
  async function sailTo(i) {
    const from = at - C.from, to = i - C.from, r = voyage(sea, from, to), L = routeLength(r), legs = Math.abs(to - from), dir = Math.sign(pointAt(r, 30).p[0] - r[0][0]) || 1;
    walking = true; card.hidden = true; hero.classList.remove('idle');
    await stroll([stand(at), ...sea.shores[from]]);
    boat.turn(dir); await leap(foot, () => boat.seat(), 1, ABOARD);
    face = dir; actor.pose('hero-stand'); boat.board(true); sfx(sea.ship ? 'mag' : 'flap');
    const ride = () => { const b = boat.pose(); face = b.dir; put(b.seat, { s: ABOARD, rot: b.rot }); };
    await tween(420, k => { boat.sail(k); ride(); }); sfx(sea.ship ? 'puffgo' : 'whoosh');
    await tween(Math.max(1500, L / (230 * (1 + 0.4 * (legs - 1))) * 1000), (k, now) => { const e = k * k * (3 - 2 * k), { p } = pointAt(r, L * e), q = pointAt(r, Math.min(L, L * e + 14)).p; boat.move(p, q[0] - p[0], q[1] - p[1], Math.sin(Math.PI * k), now); ride(); });
    sfx(sea.ship ? 'puffgo' : to < 3 ? 'splash' : 'whoosh'); await tween(300, k => { boat.sail(1 - k); ride(); });
    const shore = sea.shores[to]; boat.board(false); await leap(foot, () => shore[shore.length - 1], ABOARD, 1);
    await stroll([...shore].reverse().concat([stand(i)]));
    at = i; walking = false; settle(); onMove(i); showCard(i);
  }
  function settle() { const [x, y] = stand(at); place([x, y + LIFT]); }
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
    if (sea) sailTo(i); else walkTo(i);
  }));
  el.querySelector('.ch-go.prev')?.addEventListener('click', () => { if (!walking) onChapter(chapter - 1); });
  el.querySelector('.ch-go.nxt')?.addEventListener('click', () => { if (!walking) onChapter(chapter + 1); });
  if (lit !== null && PATHS[C.path].stars) setTimeout(() => { if (alive) sfx('starlit'); }, 350);
  settle(); boat?.moor(sea.docks[at - C.from]);
  if (sea && sailOn !== null && isUnlocked(progress, sailOn)) { walking = true; setTimeout(() => { if (alive) sailTo(sailOn); }, 700); } else showCard(at);
  return { destroy() { alive = false; boat?.destroy(); actor.stop(); cancelAnimationFrame(raf); el.innerHTML = ''; } };
}
