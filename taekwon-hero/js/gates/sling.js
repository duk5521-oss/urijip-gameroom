// 스테이지 7 관문: 태권 번개가 커다란 새총에 먼저 올라타고, 줄을 골라 걸고, 꾹 당겼다 놓아서 화산섬까지 날아감
import { heroActor } from '../hero-svg.js';
export const CORDS = [{ id: 'rope', label: '밧줄' }, { id: 'thin', label: '얇은 고무줄' }, { id: 'thick', label: '굵은 고무줄' }];
export const PULL = { min: 0.15, full: 0.8, T: 1.1 };
// 얼마나 멀리 날아가나(1이면 화산섬). 밧줄은 안 늘어나니 거의 안 날아가고, 같은 만큼 당기면 굵은 고무줄이 더 멀리
export const reachOf = (id, k) => id === 'rope' ? 0.04 : id === 'thin' ? 0.12 + 0.3 * k : id === 'thick' ? (k >= PULL.full ? 1 : 0.15 + 0.5 * k / PULL.full) : 0;
export const stretchOf = (id, k) => id === 'rope' ? Math.min(k, 0.05) : k;      // 눈에 보이게 늘어난 정도
export const initSling = () => ({ cord: null, won: false });
export function reduceSling(state, action) {
  const no = { state, result: 'ignored', say: [], win: false };
  if (state.won) return no;
  if (action.type === 'pick') return CORDS.some(c => c.id === action.id) ? { state: { ...state, cord: action.id }, result: 'pick', say: [], win: false } : no;
  if (action.type !== 'shoot' || !state.cord) return no;
  if (action.k < PULL.min) return { state, result: 'tap', say: ['s7-hint'], win: false };
  if (state.cord === 'rope') return { state, result: 'rope', say: ['s7-rope'], win: false };
  if (state.cord === 'thin') return { state, result: 'thin', say: ['s7-thin'], win: false };
  if (action.k < PULL.full) return { state, result: 'short', say: ['s7-short'], win: false };
  return { state: { ...state, won: true }, result: 'win', say: ['s7-win'], win: true };
}

const wait = ms => new Promise(r => setTimeout(r, ms));
const ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const GY = 400, SX = 226, BACK = 128, HH = 112;           // 땅 높이, 새총 가운데, 끝까지 당긴 거리, 태권 번개 키
const F = { w: 188, h: 229 }, FX = SX - 88, FY = GY + 6 - F.h, TL = [FX + F.w * 0.165, FY + F.h * 0.15], TR = [FX + F.w * 0.86, FY + F.h * 0.165];
const LOOK = { rope: { w: 9, c: '#d8b27a', d: '#6b4420', dash: '7 5' }, thin: { w: 5, c: '#ffd23f', d: '#8a5a08' }, thick: { w: 15, c: '#e5402c', d: '#5a1015' } };
const cordIcon = id => { const l = LOOK[id], p = id === 'rope' ? 'M12 46 C26 12 40 60 54 30 S78 22 88 40' : 'M50 12 C84 12 92 28 92 34 C92 50 76 56 50 56 C24 56 8 50 8 34 C8 24 22 12 50 12 Z', w = id === 'thick' ? 13 : l.w * 1.1; return `<svg viewBox="0 0 100 68" aria-hidden="true"><path d="${p}" fill="none" stroke="${l.d}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${l.c}" stroke-width="${w}" stroke-linecap="round"/>${l.dash ? `<path d="${p}" fill="none" stroke="${l.d}" stroke-width="${w * 0.8}" stroke-dasharray="2.5 7" opacity=".55"/>` : ''}</svg>`; };

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initSling(), busy = true, alive = true, idle = 0, holding = false, drag = null, k = 0, shown = 0, t = 0, last = 0, raf = 0, recoil = 9, rk = 0, flying = false, aboard = false;
  const hero = { x: 66, y: GY, r: 0, s: 1 };
  const waves = (y, r, fill, line, op, end = 470) => { let d = ''; for (let j = 0; y + j * r * 0.55 < end; j++) for (let x = -r * 2 + (j % 2 ? r : 0); x < 800 + r * 2; x += r * 2) d += `<path d="M${x - r} ${y + j * r * 0.55 + r} a${r} ${r} 0 0 1 ${r * 2} 0 v${r} h${-r * 2} z M${x - r * 0.6} ${y + j * r * 0.55 + r} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.2} 0"/>`; return `<g fill="${fill}" stroke="${line}" stroke-width="2" opacity="${op}">${d}</g>`; };
  const isles = `<image href="${img('e-isles')}" x="0" y="150" width="800" height="176" preserveAspectRatio="none"/>`, G = 0.42;
  el.innerHTML = `<div class="gate sail sling" style="--bg:url(${img('e-isles')}),linear-gradient(#f3a457,#fde3a6 55%,#2d8590 60%)">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="새총으로 화산섬까지 날아가기 관문">
      <defs><linearGradient id="s7sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef9a4a"/><stop offset=".5" stop-color="#fbc673"/><stop offset=".9" stop-color="#fff0c4"/></linearGradient><linearGradient id="s7sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0a8"/><stop offset="1" stop-color="#2d8590"/></linearGradient>
        <radialGradient id="s7sun"><stop offset=".22" stop-color="#fffbe6"/><stop offset=".25" stop-color="#ffeaa0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe28c" stop-opacity="0"/></radialGradient>
        <pattern id="s7gr" patternUnits="userSpaceOnUse" x="0" y="${GY - 55 * G}" width="${768 * G}" height="${519 * G}"><image href="${img('e-ground')}" width="${768 * G}" height="${519 * G}" preserveAspectRatio="none"/></pattern></defs>
      <rect x="-400" y="-300" width="1600" height="700" fill="url(#s7sky)"/><circle cx="452" cy="196" r="150" fill="url(#s7sun)"/>
      <image href="${img('e-cloud1')}" x="300" y="30" width="150" height="54" opacity=".95"/><image href="${img('e-cloud3')}" x="560" y="66" width="130" height="44" opacity=".85"/>
      <g opacity=".6">${isles}<g transform="translate(.5 0) scale(-1 1)">${isles}</g><g transform="translate(1599.5 0) scale(-1 1)">${isles}</g></g>
      <rect x="-400" y="322" width="1600" height="500" fill="url(#s7sea)"/>${waves(330, 26, '#79b9a8', 'rgba(255,240,190,.55)', 0.75)}
      <image href="${img('e-volcano')}" x="545" y="172" width="262" height="160"/><g class="smoke" fill="#fff3d8" stroke="#a8683a" stroke-width="3"></g>
      <g class="dots"></g>
      <g class="fly2"></g>
      <g class="front">${waves(376, 40, '#2f9a9c', 'rgba(255,214,120,.85)', 1, 1100)}</g>
      <image href="${img('e-rock2')}" x="296" y="392" width="118" height="52"/><path d="M-20 ${GY - 55 * G} H322 q22 2 24 26 V470 H-20 z" fill="url(#s7gr)"/><image href="${img('e-grass')}" x="6" y="${GY - 58}" width="78" height="56"/><image href="${img('e-flower1')}" x="286" y="${GY - 34}" width="50" height="33"/>
      <path class="b2o" fill="none" stroke-linecap="round"/><path class="b2" fill="none" stroke-linecap="round"/>
      <image href="${img('e-big')}" x="${FX}" y="${FY}" width="${F.w}" height="${F.h}"/>
      <path class="b1o" fill="none" stroke-linecap="round"/><path class="b1" fill="none" stroke-linecap="round"/><path class="b1d" fill="none"/>
      <rect class="pouch" x="-7" y="-21" width="14" height="42" rx="6" fill="#7a4322" stroke="#2d1408" stroke-width="3.5" opacity="0"/>
      <g class="ride"><g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HH / 2}" y="${-HH}" width="${HH}" height="${HH}"/></g></g>
      <g class="rings" fill="none" stroke="#fff" stroke-width="5"></g>
      <g class="tap" opacity="0" pointer-events="none"><circle class="ring" r="34" fill="none" stroke="#ff8a3d" stroke-width="7"/><text y="8" text-anchor="middle" class="tap-t">꾹!</text></g>
    </svg>
    <div class="side"><div class="shelf three" role="group" aria-label="줄 고르기">${CORDS.map(s => `<button class="item-btn" type="button" data-id="${s.id}" aria-label="${s.label}" disabled>${cordIcon(s.id)}<span>${s.label}</span></button>`).join('')}</div>
    <button class="push-btn blow" type="button" disabled>꾹 당기기!</button></div></div>`;
  const $ = s => el.querySelector(s), NS = 'http://www.w3.org/2000/svg', actor = heroActor($('.hero-img'), img), svg = $('.gate-scene'), hg = $('.hero-g');
  const btns = [...el.querySelectorAll('.item-btn')], blow = $('.blow');
  const dots = Array.from({ length: 16 }, () => { const c = document.createElementNS(NS, 'circle'); $('.dots').append(c); return c; });
  const puffs = Array.from({ length: 4 }, () => { const c = document.createElementNS(NS, 'circle'); $('.smoke').append(c); return c; });
  const enable = () => { const ready = !busy && !st.won; btns.forEach(b => (b.disabled = !ready)); blow.disabled = !ready || !st.cord; };
  const tween = (ms, step) => new Promise(done => { const t0 = performance.now(); const f = n => { if (!alive) return done(); const q = Math.min(1, (n - t0) / ms); step(q); q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  const place = () => hg.setAttribute('transform', `translate(${hero.x} ${hero.y}) rotate(${hero.r} 0 ${-HH / 2}) scale(${hero.s})`);
  // 날아가는 길: q는 0~1. 멀리 갈수록 높이 뜨고, 멀어지면서 작아짐
  const land = r => ({ x: SX + 30 + (642 - SX - 30) * r, y: r >= 1 ? 326 : 392 - 34 * r });
  const arc = (r, q) => { const e = land(r), h = 50 + 150 * r; return { x: SX + (e.x - SX) * q, y: GY + (e.y - GY) * q - 4 * h * q * (1 - q) }; };

  function drawBand() {
    const l = LOOK[st.cord], on = aboard && !flying; let x, y;
    if (on) { x = hero.x - 22; y = hero.y - 50; } else { const w = recoil < 1.6 ? 70 * rk * Math.exp(-recoil * 3.6) * Math.cos(recoil * 26) : 0; x = SX + w; y = GY - 116; }
    const pw = l ? l.w / (1 + (st.cord === 'rope' ? 0 : shown * 0.55)) : 0;
    for (const [c, p, dy] of [['b2', TR, -5], ['b1', TL, 5]]) {
      const d = l ? `M${p[0]} ${p[1]} L${x} ${y + dy}` : ''; $(`.${c}o`).setAttribute('d', d); $(`.${c}`).setAttribute('d', d); if (!l) continue;
      $(`.${c}o`).setAttribute('stroke', l.d); $(`.${c}o`).setAttribute('stroke-width', pw + 6); $(`.${c}`).setAttribute('stroke', l.c); $(`.${c}`).setAttribute('stroke-width', pw);
      if (c === 'b1') { $('.b1d').setAttribute('d', l.dash ? d : ''); $('.b1d').setAttribute('stroke', l.d); $('.b1d').setAttribute('stroke-width', pw * 0.8); $('.b1d').setAttribute('stroke-dasharray', '2.5 7'); $('.b1d').setAttribute('opacity', 0.5); }
    }
    const po = $('.pouch'); po.setAttribute('opacity', l ? 1 : 0); po.setAttribute('transform', `translate(${x} ${y})`);
  }
  function drawDots() {
    const show = !flying && !st.won && st.cord && k > 0.06, r = reachOf(st.cord, k), hit = r >= 1;
    dots.forEach((c, i) => { if (!show) { c.setAttribute('opacity', 0); return; } const p = arc(r, (i + 1) / dots.length); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y - 40 * (1 - 0.5 * r * (i + 1) / 16)); c.setAttribute('r', 6.5 - 2 * i / 16 + Math.sin(t * 9 - i * 0.7)); c.setAttribute('fill', hit ? '#ffe04a' : '#fff'); c.setAttribute('stroke', hit ? '#a8500c' : '#1f2a5c'); c.setAttribute('stroke-width', 2.5); c.setAttribute('opacity', 0.95); });
  }
  function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt; recoil += dt;
    if (holding && !flying) k = drag !== null ? drag : Math.min(1, k + dt / PULL.T); else if (!flying) k = Math.max(0, k - dt * 4);
    shown += (stretchOf(st.cord, k) - shown) * Math.min(1, dt * 16);
    if (aboard && !flying) { hero.x = SX - BACK * shown + (st.cord === 'rope' && k > 0.2 ? Math.sin(t * 46) * 1.6 : 0); hero.y = GY; hero.r = 0; place(); const p = holding && k > 0.04 ? 'hero-pull' : 'hero-stand'; if (p !== pose) { pose = p; actor.pose(p); } }
    puffs.forEach((c, i) => { const q = (t * 0.13 + i / 4) % 1; c.setAttribute('cx', 676 + 46 * q + 5 * Math.sin(t + i * 2)); c.setAttribute('cy', 196 - 74 * q); c.setAttribute('r', 7 + 17 * q); c.setAttribute('opacity', Math.min(1, q * 6) * (1 - q) * 0.85); });
    drawBand(); drawDots();
  }
  let pose = '';
  async function talk(key) { busy = true; enable(); await say(key); if (!alive) return; await wait(150); busy = false; enable(); }
  function hint(on) { const g = $('.tap'); g.setAttribute('opacity', on ? 1 : 0); g.setAttribute('transform', `translate(${SX} ${GY - 150})`); }

  function pick(id) {
    if (busy || st.won || holding) return; idle = 0; st = reduceSling(st, { type: 'pick', id }).state; hint(false); k = 0; recoil = 0; rk = 0.35;
    btns.forEach(b => b.classList.toggle('on', b.dataset.id === id)); sfx(id === 'rope' ? 'creak' : 'ballpop'); enable(); blow.classList.add('pulse'); hint(true);
  }
  function press(e) { e.preventDefault(); if (busy || st.won || !st.cord || holding) return; idle = 0; holding = true; k = 0; blow.classList.remove('pulse'); hint(false); sfx(st.cord === 'rope' ? 'creak' : 'stretch'); }
  // 태권 번개를 직접 뒤로 끌어도 됨
  const toX = e => { const m = svg.getScreenCTM(); return m ? (e.clientX - m.e) / m.a : 0; };
  let dx0 = 0;
  function grab(e) { if (busy || !st.cord || holding) return; press(e); if (holding) { dx0 = toX(e); drag = 0; } }
  function move(e) { if (holding && drag !== null) drag = Math.min(1, Math.max(0, (dx0 - toX(e)) / BACK)); }
  function release() { if (!holding) return; const kk = k; holding = false; drag = null; shoot(kk); }
  async function shoot(kk) {
    const r = reduceSling(st, { type: 'shoot', k: kk }); if (r.result === 'ignored') return;
    st = r.state;
    if (r.result === 'tap') { hint(true); return talk(r.say[0]); }
    busy = true; enable(); if (r.win) return finish();
    if (r.result === 'rope') { sfx('thud'); await Promise.all([say(r.say[0]), wait(900)]); if (!alive) return; await wait(150); busy = false; enable(); return; }
    const reach = reachOf(st.cord, kk), e = land(reach); await fly(reach, 620 + 700 * reach, kk);
    if (!alive) return; sfx('splash'); splash(e.x, e.y); hg.style.display = 'none';
    const said = say(r.say[0]); await wait(850); if (!alive) return;
    // 헤엄쳐서 돌아와 새총에 다시 폴짝
    hg.style.display = ''; hero.r = 0; hero.s = 0.92; actor.pose('hero-bump'); const x0 = e.x;
    await tween(500 + 500 * reach, q => { hero.x = x0 + (356 - x0) * ease(q); hero.y = e.y + 34 + 4 * Math.sin(q * 14); place(); });
    if (!alive) return; sfx('jump'); $('.ride').append(hg); hero.s = 1; const a = { x: hero.x, y: hero.y };
    await tween(620, q => { hero.x = a.x + (SX - a.x) * q; hero.y = a.y + (GY - a.y) * q - 110 * Math.sin(Math.PI * q); actor.hop(q); place(); });
    if (!alive) return; flying = false; pose = ''; k = shown = 0; await said; if (!alive) return; await wait(150); busy = false; enable(); blow.classList.add('pulse');
  }
  async function fly(reach, ms, kk) {
    flying = true; recoil = 0; rk = kk; sfx('twang'); actor.pose('hero-fly'); const x0 = hero.x, w = $('.fly2');
    await tween(110, q => { hero.x = x0 + (SX - x0) * q; place(); }); if (!alive) return; w.append(hg);
    await tween(ms, q => { const p = arc(reach, q), n = arc(reach, Math.min(1, q + 0.02)), b = arc(reach, Math.max(0, q - 0.02)); hero.x = p.x; hero.y = p.y; hero.r = Math.atan2(n.y - b.y, n.x - b.x) * 57.3 * 0.75; hero.s = 1 - 0.42 * reach * q; place(); });
  }
  function splash(x, y) { const g = $('.rings'); for (let i = 0; i < 3; i++) { const c = document.createElementNS(NS, 'ellipse'); g.append(c); c.setAttribute('cx', x); c.setAttribute('cy', y); wait(i * 160).then(() => tween(700, q => { c.setAttribute('rx', 14 + 60 * q); c.setAttribute('ry', 5 + 18 * q); c.setAttribute('opacity', 1 - q); })).then(() => c.remove()); } }
  async function finish() {
    hint(false); const go = say('s7-fly'); await Promise.all([fly(1, 2100, 1), go]); if (!alive) return;
    hero.r = 0; hero.s = 0.58; place(); actor.hop(0.95); sfx('thud'); await wait(240); if (!alive) return; actor.pose('hero-cheer');
    await say('s7-win'); await wait(500); if (alive) onWin();
  }
  // 태권 번개가 새총에 먼저 폴짝 올라탐
  async function board() {
    place(); await wait(700); if (!alive) return; sfx('jump'); const a = { ...hero };
    await tween(760, q => { hero.x = a.x + (SX - a.x) * q; hero.y = GY - Math.sin(Math.PI * q) * 120; actor.hop(q); place(); });
    if (!alive) return; aboard = true; sfx('ballpop');
  }
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  blow.addEventListener('pointerdown', press); $('.ride').addEventListener('pointerdown', grab); window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
  blow.addEventListener('contextmenu', e => e.preventDefault());
  blow.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); }); blow.addEventListener('keyup', release);
  raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s7-intro'), wait(9000)]), board()]).then(() => { if (alive) { busy = false; enable(); } });      // 처음 설명이 끝나야 고를 수 있음
  const timer = setInterval(() => { if (busy || holding || st.won) return; if (++idle >= 14) { idle = 0; hint(!!st.cord); talk(st.cord ? 's7-hint' : 's7-intro'); } }, 1000);
  return { destroy() { alive = false; actor.stop(); cancelAnimationFrame(raf); clearInterval(timer); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); el.innerHTML = ''; } };
}
