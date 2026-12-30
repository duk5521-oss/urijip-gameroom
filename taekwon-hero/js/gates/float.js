// 스테이지 2 관문: 물건을 수조에 넣어 보고, 뜨는 것 4개로 뗏목 만들기
import { heroActor } from '../hero-svg.js';
import { fitScene } from './fit.js';
import { wideGround, backdrop, WIDE, plank } from './scenery.js';
import { FLOAT_ITEMS, RAFT_NEED } from '../science.js';

export function initFloat() {
  return { raft: [], tries: {}, won: false };
}

// 물건 하나를 물에 넣음. result: 'float' | 'sink' | 'ignored'
export function reduceFloat(state, action) {
  if (state.won || action.type !== 'drop') return { state, result: 'ignored', say: [], win: false };
  const item = FLOAT_ITEMS.find(i => i.id === action.id);
  if (!item || state.raft.includes(item.id)) return { state, result: 'ignored', say: [], win: false };
  const tries = { ...state.tries, [item.id]: (state.tries[item.id] || 0) + 1 };
  if (!item.floats) return { state: { ...state, tries }, result: 'sink', say: [item.voice], win: false };
  const raft = [...state.raft, item.id], win = raft.length >= RAFT_NEED;
  return { state: { ...state, tries, raft, won: win }, result: 'float', say: win ? [item.voice, 's5-win'] : [item.voice], win };
}

// 화면. SVG 800x450. 수조(가운데), 강과 뗏목 틀(오른쪽), 태권 번개(왼쪽). 물건 선반은 HTML 버튼
const TANK = { x0: 200, x1: 500, top: 150, surf: 212, bot: 372 };
const SIZE = 0.42;                 // 물건 그림(원래 크기 비율 유지) → 화면 배율
const NAT = { 'big-log': [333, 233], bottle: [284, 171], apple: [218, 250], 'iron-bowl': [306, 198], pebble: [148, 118], brick: [281, 195], 'iron-ball': [218, 218] };
const SUB = { 'big-log': 0.45, bottle: 0.3, apple: 0.62, 'iron-bowl': 0.35 };   // 뜰 때 물에 잠기는 비율
const SLOT = i => ({ x: 588 + i * 46, y: 372 });
const RIVER_X = 556;
const tween = (ms, step) => new Promise(done => {
  const t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / ms); step(k); k < 1 ? requestAnimationFrame(f) : done(); };
  requestAnimationFrame(f);
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const easeIn = k => k * k, easeOut = k => 1 - (1 - k) ** 2;

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initFloat(), busy = false, idle = 0, alive = true;
  const HERO_H = 150;
  const wave = (x, t) => TANK.surf + 3 * Math.sin(x * 0.05 + t * 3);
  el.innerHTML = `
  <div class="gate float" style="--bg:url(${img('bgt-2')})">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="뗏목 만들기 관문">
      ${backdrop(img, 2, 380)}
      <rect x="${RIVER_X}" y="352" width="${WIDE.x1 - RIVER_X}" height="${WIDE.y1 - 352}" fill="url(#rvDeep)"/><defs><linearGradient id="rvDeep" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="352" y2="1100"><stop offset="0" stop-color="#1288dc"/><stop offset=".45" stop-color="#0b62b4"/><stop offset="1" stop-color="#083a78"/></linearGradient></defs>
      <path class="river-wave" fill="#1ca6f6" d=""/>
      ${wideGround(img, 'river', 372, WIDE.x0, RIVER_X)}
      <rect x="${RIVER_X - 5}" y="362" width="5" height="1900" rx="2" fill="#2b1a08"/>
      <g class="raft-frame">
        ${plank(img, 582, 374, 208, 20)}
        ${[0, 1, 2, 3].map(i => `<circle class="slot" cx="${SLOT(i).x + 25}" cy="365" r="17" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>`).join('')}
      </g>
      <image class="raft-done" href="${img('raft-done')}" x="590" y="300" width="190" height="105" opacity="0"/>
      <g class="tank-back">
        <rect x="${TANK.x0}" y="${TANK.top}" width="${TANK.x1 - TANK.x0}" height="${TANK.bot - TANK.top}" rx="10" fill="rgba(220,245,255,.35)"/>
        <rect class="tank-water" x="${TANK.x0 + 6}" y="${TANK.surf}" width="${TANK.x1 - TANK.x0 - 12}" height="${TANK.bot - TANK.surf - 6}" fill="#1ca6f6" opacity=".55"/>
      </g>
      <g class="items"></g>
      <path class="tank-front" fill="rgba(30,150,235,.42)" d=""/>
      <path class="tank-line" fill="none" stroke="#fff" stroke-width="3" d=""/>
      <g class="fx"></g>
      <rect x="${TANK.x0}" y="${TANK.top}" width="${TANK.x1 - TANK.x0}" height="${TANK.bot - TANK.top}" rx="10" fill="none" stroke="#e8fbff" stroke-width="7"/>
      <rect x="${TANK.x0}" y="${TANK.top}" width="${TANK.x1 - TANK.x0}" height="${TANK.bot - TANK.top}" rx="10" fill="none" stroke="#30365b" stroke-width="3"/>
      <path d="M${TANK.x0 + 18} ${TANK.top + 20} v120" stroke="rgba(255,255,255,.7)" stroke-width="8" stroke-linecap="round"/>
      <g class="raft-ride"></g>
      <g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HERO_H * .38}" y="${-HERO_H}" width="${HERO_H * .76}" height="${HERO_H}"/></g>
    </svg>
    <div class="shelf" role="group" aria-label="물건">
      ${FLOAT_ITEMS.map(i => `<button class="item-btn" type="button" data-id="${i.id}" aria-label="${i.label}"><img src="${img('item-' + i.id)}" alt=""><span>${i.label}</span></button>`).join('')}
    </div>
  </div>`;
  fitScene(el);
  const $ = s => el.querySelector(s);
  const items = $('.items'), fx = $('.fx'), heroG = $('.hero-g'), heroImg = $('.hero-img'), actor = heroActor(heroImg, img);
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.append(n); return n; };
  const placeHero = (x, y, pose = 'hero-stand', tilt = 0) => { typeof pose === 'number' ? actor.hop(pose) : actor.pose(pose); heroG.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt})`); };
  placeHero(110, 372);

  // 물결: 수조와 강
  let raf = 0;
  const frame = now => {
    if (!alive) return;
    const t = now / 1000;
    const pts = [];
    for (let x = TANK.x0 + 6; x <= TANK.x1 - 6; x += 10) pts.push(`${x} ${wave(x, t).toFixed(1)}`);
    $('.tank-front').setAttribute('d', `M${TANK.x0 + 6} ${TANK.bot - 6} L${pts.join(' L')} L${TANK.x1 - 6} ${TANK.bot - 6} Z`);
    $('.tank-line').setAttribute('d', `M${pts.join(' L')}`);
    let r = `M${RIVER_X} ${WIDE.y1}`;
    for (let x = RIVER_X; x <= WIDE.x1; x += 12) r += ` L${x} ${(360 + 3 * Math.sin(x * 0.04 + t * 2.4)).toFixed(1)}`;
    $('.river-wave').setAttribute('d', r + ` L${WIDE.x1} ${WIDE.y1} Z`);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  function splash(x, y, n = 10) {
    for (let k = 0; k < n; k++) {
      const c = mk('circle', { cx: x, cy: y, r: 4 + Math.random() * 4, fill: '#e6f8ff' }, fx);
      const a = Math.PI * (0.15 + 0.7 * k / (n - 1)), v = 80 + Math.random() * 60;
      tween(600, q => { c.setAttribute('cx', x + Math.cos(a) * v * q); c.setAttribute('cy', y - Math.sin(a) * v * q + 160 * q * q); c.setAttribute('opacity', 1 - q); }).then(() => c.remove());
    }
  }
  function bubbles(x, y0, y1) {
    for (let k = 0; k < 6; k++) {
      const c = mk('circle', { cx: x, cy: y0, r: 3 + k % 3 * 2, fill: 'none', stroke: '#fff', 'stroke-width': 2 }, fx);
      wait(k * 120).then(() => tween(800, q => { c.setAttribute('cy', y0 - (y0 - y1) * q); c.setAttribute('cx', x + 8 * Math.sin(q * 9 + k)); c.setAttribute('opacity', 1 - q * 0.8); })).then(() => c.remove());
    }
  }

  async function test(id, btn) {
    const r = reduceFloat(st, { type: 'drop', id });
    if (r.result === 'ignored') return;
    busy = true; idle = 0; st = r.state;
    for (const b of el.querySelectorAll('.item-btn')) b.disabled = true;
    btn.classList.add('picked');
    const [nw, nh] = NAT[id], w = nw * SIZE, h = nh * SIZE, cx = (TANK.x0 + TANK.x1) / 2;
    const g = mk('g', {}, items), im = mk('image', { href: img('item-' + id), x: -w / 2, y: -h / 2, width: w, height: h }, g);
    const at = (x, y, rot = 0, s = 1) => g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${s})`);
    const y0 = 60, ySurf = TANK.surf;
    await tween(380, k => at(cx, y0 + (ySurf - h / 2 - y0) * easeIn(k), -8 * k));
    sfx('splash'); splash(cx, ySurf);
    if (r.result === 'float') {
      const rest = ySurf - h / 2 + h * SUB[id];
      await tween(650, k => at(cx, ySurf - h / 2 + (rest - (ySurf - h / 2)) * (1 + 0.5 * Math.sin(k * Math.PI * 2.5) * (1 - k)), -8 + 8 * k));
      const said = say(r.say[0]);
      for (let k = 0; k < 3; k++) await tween(400, q => at(cx, rest + 3 * Math.sin(q * Math.PI * 2), 2 * Math.sin(q * Math.PI * 2)));
      await wait(700);
      // 뗏목 틀로 옮겨 묶기
      const slot = SLOT(st.raft.length - 1), sc = 50 / Math.max(w, h);
      await tween(800, k => at(cx + (slot.x + 25 - cx) * k, rest + (slot.y - 8 - rest) * k - Math.sin(Math.PI * k) * 90, 0, 1 + (sc - 1) * k));
      sfx('stick');
      el.querySelectorAll('.slot')[st.raft.length - 1]?.setAttribute('opacity', '0');
      btn.classList.add('done');
      if (r.win) return finish(r, said);
      await said;                                   // 설명을 다 들은 다음에 다음 물건
    } else {
      const said = say(r.say[0]);
      bubbles(cx + 10, TANK.bot - 30, TANK.surf + 10);
      await tween(1100, k => at(cx, ySurf - h / 2 + (TANK.bot - 8 - h / 2 - (ySurf - h / 2)) * easeOut(k), -8 + 20 * k));
      await wait(1500);
      await tween(350, k => g.setAttribute('opacity', 1 - k));
      g.remove();
      btn.classList.remove('picked'); btn.classList.add('sank');
      await said;
    }
    for (const b of el.querySelectorAll('.item-btn')) if (!b.classList.contains('done')) b.disabled = false;
    busy = false;
  }

  // 마지막 물건 설명 → "뗏목 완성!" → 뗏목 타고 건너기. 말이 다 끝난 다음에 과학 카드로
  async function finish(r, said) {
    await said; await wait(300);
    const won = say(r.say[1]);
    // 물건 4개가 뗏목으로 묶임
    const done = $('.raft-done');
    await tween(600, k => { done.setAttribute('opacity', k); items.setAttribute('opacity', 1 - k); });
    sfx('open');
    await wait(1600);
    // 태권 번개가 뗏목에 올라타고 강을 건넘
    const from = { x: 110, y: 372 }, to = { x: 690, y: 330 };
    await tween(700, k => placeHero(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 160, k));
    placeHero(to.x, to.y, 'hero-cheer'); sfx('drip');
    await wait(500);
    await tween(1800, k => { const dx = 260 * easeIn(k); done.setAttribute('x', 590 + dx); placeHero(to.x + dx, to.y + 3 * Math.sin(k * 12), 'hero-cheer'); });
    await won; await wait(500);
    if (alive) onWin();
  }

  for (const b of el.querySelectorAll('.item-btn')) b.addEventListener('click', () => { if (!busy) test(b.dataset.id, b); });
  busy = true;                                          // 처음 설명이 끝나야 물건을 고를 수 있음
  Promise.race([say('s5-intro'), wait(9000)]).then(() => { if (alive) busy = false; });
  const timer = setInterval(() => { if (busy || st.won) return; if (++idle === 14) { say('s5-intro'); idle = 0; } }, 1000);
  return { destroy() { alive = false; cancelAnimationFrame(raf); clearInterval(timer); el.innerHTML = ''; } };
}
