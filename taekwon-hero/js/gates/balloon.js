// 스테이지 8 관문: 태권 번개가 열기구 바구니에 먼저 타고, 풍선에 넣을 공기를 골라 꾹 눌러 넣어서 번개 구름섬까지 둥실 떠오름
import { heroActor } from '../hero-svg.js';
export const AIRS = [{ id: 'cold', label: '찬 공기' }, { id: 'plain', label: '그냥 공기' }, { id: 'hot', label: '더운 공기' }];
export const RISE = { fill: 1.3, warm: 1.2, cool: 1.5, up: 0.24, down: -0.4, ease: 2.6, say: 0.5 };
// 떠오르려는 힘: 바깥보다 더워야만 위로. 찬 공기는 무거워 아래로, 똑같은 공기는 풍선 무게 때문에 못 뜸
export const liftOf = (air, heat) => air === 'hot' ? RISE.down + (RISE.up - RISE.down) * heat : air === 'cold' ? RISE.down - 0.2 : RISE.down * 0.5;
export const initBalloon = () => ({ air: null, full: 0, heat: 0, alt: 0, v: 0, best: 0, asked: false, won: false });
export function pickAir(s, id) { return s.won || s.alt > 0.02 || !AIRS.some(a => a.id === id) ? s : { ...s, air: id, full: s.air === id ? s.full : Math.min(s.full, 0.35), heat: 0, best: 0, asked: false }; }
// 한 순간(dt초) 나아감. out: 이때 해 줄 말의 이름 또는 null. full: 풍선이 부푼 정도, heat: 속 공기의 따뜻함, alt: 높이(1이면 구름섬)
export function stepBalloon(state, dt, hold) {
  if (state.won || !state.air) return { state, out: null };
  const s = { ...state }, on = hold; let out = null;
  if (on) s.full = Math.min(1, s.full + dt / RISE.fill); else if (s.alt <= 0) s.full = Math.max(0.35, s.full - dt / 4);
  s.heat = s.air === 'hot' ? Math.min(1, Math.max(0, s.heat + (on ? dt / RISE.warm : -dt / RISE.cool))) : 0;
  const goal = s.full >= 1 || s.alt > 0 ? liftOf(s.air, s.heat) : RISE.down;
  s.v += (goal - s.v) * Math.min(1, RISE.ease * dt); s.alt = Math.max(0, s.alt + s.v * dt); if (s.alt <= 0) s.v = Math.max(0, s.v); s.best = Math.max(s.best, s.alt);
  if (s.alt >= 1) { s.alt = 1; s.won = true; return { state: s, out: 'win' }; }
  if (s.air !== 'hot' && s.full >= 1 && on && !s.asked) { s.asked = true; out = s.air; }
  if (s.air === 'hot' && s.alt <= 0 && s.best > 0.06 && !on) { s.best = 0; out = 'short'; }
  return { state: s, out };
}

const wait = ms => new Promise(r => setTimeout(r, ms));
const ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const GY = 400, BX = 330, HH = 92, UP = 620, SC = 0.86;            // 땅 높이, 열기구 자리, 태권 번개 키, 구름섬까지의 높이, 열기구 크기
const ICON = {
  cold: '<g stroke="#2f7fd0" stroke-width="7" stroke-linecap="round" fill="none"><path d="M50 8V60M27 21L73 47M73 21L27 47"/><path d="M42 13l8 8 8-8M42 55l8-8 8 8" stroke-width="5"/></g>',
  plain: '<g fill="none" stroke="#5f7f94" stroke-width="7" stroke-linecap="round"><path d="M12 24H62a10 10 0 1 0-10-12"/><path d="M12 38H80a10 10 0 1 1-10 12"/><path d="M20 52H48"/></g>',
  hot: '<path d="M50 4C56 20 76 26 76 44A26 22 0 0 1 24 44C24 34 32 30 34 20C40 24 42 28 43 32C48 26 51 16 50 4Z" fill="#ff7a1f" stroke="#7a1f08" stroke-width="5" stroke-linejoin="round"/><path d="M51 34C54 42 62 44 62 52A12 10 0 0 1 38 52C38 46 44 44 45 38C48 40 49 42 49 44C51 41 52 38 51 34Z" fill="#ffd84a"/>',
};

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initBalloon(), busy = true, alive = true, idle = 0, holding = false, t = 0, last = 0, raf = 0, aboard = false, cam = 0, ending = false, puffT = 0;
  const hero = { x: 70, y: GY };
  const waves = (y, r, fill, line, op, end = 470) => { let d = ''; for (let j = 0; y + j * r * 0.55 < end; j++) for (let x = -r * 2 * Math.ceil(320 / r / 2) + (j % 2 ? r : 0); x < 1120; x += r * 2) d += `<path d="M${x - r} ${y + j * r * 0.55 + r} a${r} ${r} 0 0 1 ${r * 2} 0 v${r} h${-r * 2} z M${x - r * 0.6} ${y + j * r * 0.55 + r} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.2} 0"/>`; return `<g fill="${fill}" stroke="${line}" stroke-width="2" opacity="${op}">${d}</g>`; };
  const G = 0.42, stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 0.618034 % 1 * 800).toFixed(0)}" cy="${(-660 + (i * 0.7548777 % 1) * 420).toFixed(0)}" r="${1.4 + i % 3}" fill="#fff6d0" opacity="${0.5 + (i % 4) * 0.12}"/>`).join('');
  el.innerHTML = `<div class="gate sail sling balloon" style="--bg:url(${img('v-isles')}),linear-gradient(#7a5a9c,#f08a4e 55%,#a5321c 60%)">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="열기구로 번개 구름섬까지 떠오르기 관문">
      <defs><linearGradient id="s8sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1b4e"/><stop offset=".42" stop-color="#5a4590"/><stop offset=".7" stop-color="#d9706a"/><stop offset=".88" stop-color="#ffb35e"/><stop offset="1" stop-color="#ffe3a0"/></linearGradient>
        <radialGradient id="s8sun"><stop offset=".2" stop-color="#fff6cf"/><stop offset=".24" stop-color="#ffdf8a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb35e" stop-opacity="0"/></radialGradient>
        <radialGradient id="s8glow" cx=".5" cy=".82" r=".75"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ff9a2e" stop-opacity=".75"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>
        <pattern id="s8gr" patternUnits="userSpaceOnUse" x="0" y="${GY - 55 * G}" width="${768 * G}" height="${519 * G}"><image href="${img('v-ground')}" width="${768 * G}" height="${519 * G}" preserveAspectRatio="none"/></pattern></defs>
      <g class="cam"><rect x="-400" y="-760" width="1600" height="1090" fill="url(#s8sky)"/>${stars}<circle cx="600" cy="212" r="150" fill="url(#s8sun)"/>
        <image href="${img('v-cloud1')}" x="60" y="60" width="170" height="60"/><image href="${img('v-cloud3')}" x="610" y="-40" width="150" height="50" opacity=".9"/><image href="${img('v-cloud2')}" x="70" y="-170" width="190" height="66" opacity=".95"/><image href="${img('v-cloud4')}" x="560" y="-250" width="170" height="58" opacity=".85"/>
        <g opacity=".85">${[0, -1, 1].map(k => `<g transform="translate(${k ? (k < 0 ? 0 : 1600) : 0} 0) scale(${k ? -1 : 1} 1)"><image href="${img('v-isles')}" x="-1" y="142" width="802" height="190" preserveAspectRatio="none"/></g>`).join('')}</g>
        <rect x="-400" y="328" width="1600" height="500" fill="#a5321c"/>${waves(330, 26, '#e0632a', 'rgba(255,220,120,.6)', 0.85)}${waves(384, 40, '#d8451c', 'rgba(255,214,90,.9)', 1, 760)}
        <g class="isle"><image class="sky-isle" href="${img('v-sky')}" x="436" y="-326" width="330" height="250" preserveAspectRatio="none"/></g>
        <path d="M-400 ${GY - 55 * G} H424 q22 2 24 26 V760 H-400 z" fill="url(#s8gr)"/><image href="${img('v-grass')}" x="4" y="${GY - 56}" width="74" height="54"/><image href="${img('v-flower1')}" x="386" y="${GY - 36}" width="50" height="35"/><image href="${img('v-rock2')}" x="392" y="388" width="120" height="54"/>${waves(424, 40, '#d8451c', 'rgba(255,214,90,.9)', 1, 760)}
        <g class="tie" stroke="#6b3d16" stroke-width="5" stroke-linecap="round" fill="none"><path d="M${BX - 45} ${GY - 26} L${BX - 82} ${GY + 2}"/><path d="M${BX + 45} ${GY - 26} L${BX + 82} ${GY + 2}"/></g>
        <g class="puffs"></g><g class="craft"><g class="bag"><image class="bag-img" href="${img('v-balloon')}" x="-128" y="-268" width="256" height="256"/><ellipse class="bag-glow" cx="0" cy="-128" rx="96" ry="112" fill="url(#s8glow)" opacity="0"/><ellipse class="bag-chill" cx="0" cy="-128" rx="96" ry="112" fill="#8fd0ff" opacity="0"/><g class="dots"></g></g>
          <g class="ropes" stroke="#3a1c08" stroke-width="6" stroke-linecap="round"></g><g class="ropes2" stroke="#e2a24a" stroke-width="2.6" stroke-linecap="round"></g>
          <g class="flame" opacity="0"><path d="M0 -46 C10 -24 24 -16 22 4 A22 18 0 0 1 -22 4 C-22 -8 -12 -12 -10 -24 C-4 -20 -2 -14 -2 -10 C2 -20 3 -32 0 -46Z" fill="#ff7a1f" stroke="#a52a08" stroke-width="4" stroke-linejoin="round"/><path d="M0 -20 C4 -10 11 -6 10 4 A10 9 0 0 1 -10 4 C-10 -4 -2 -6 0 -20Z" fill="#fff0a0"/></g>
          <image class="burner" href="${img('v-burner')}" x="-26" y="-22" width="52" height="42"/>
          <image class="bk" href="${img('v-basket')}" x="-64" y="-56" width="128" height="72" preserveAspectRatio="none"/></g>
        <g class="ride"><g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HH / 2}" y="${-HH}" width="${HH}" height="${HH}"/></g></g>
      </g>
      <g class="meter" transform="translate(746 60)"><rect x="-17" y="-20" width="34" height="250" rx="17" fill="#fff" stroke="#1f2a5c" stroke-width="5"/><circle cy="246" r="28" fill="#fff" stroke="#1f2a5c" stroke-width="5"/><circle class="m-ball" cy="246" r="19" fill="#5aa8ee"/><rect class="m-bar" x="-8" y="210" width="16" height="24" rx="8" fill="#5aa8ee"/></g>
      <g class="tap" opacity="0" pointer-events="none"><circle class="ring" r="34" fill="none" stroke="#ff8a3d" stroke-width="7"/><text y="8" text-anchor="middle" class="tap-t">꾹!</text></g>
    </svg>
    <div class="side"><div class="shelf three" role="group" aria-label="공기 고르기">${AIRS.map(s => `<button class="item-btn" type="button" data-id="${s.id}" aria-label="${s.label}" disabled><svg viewBox="0 0 100 68" aria-hidden="true">${ICON[s.id]}</svg><span>${s.label}</span></button>`).join('')}</div>
    <button class="push-btn blow" type="button" disabled>꾹 넣기!</button></div></div>`;
  const $ = s => el.querySelector(s), NS = 'http://www.w3.org/2000/svg', actor = heroActor($('.hero-img'), img), hg = $('.hero-g');
  const btns = [...el.querySelectorAll('.item-btn')], blow = $('.blow');
  const mk = (n, box) => Array.from({ length: n }, () => { const c = document.createElementNS(NS, 'circle'); box.append(c); return c; });
  const dots = mk(16, $('.dots')), puffs = mk(10, $('.puffs')).map(c => { c.setAttribute('opacity', 0); return { c, t: 9 }; });
  const lines = ['ropes', 'ropes2'].map(k => Array.from({ length: 4 }, () => { const p = document.createElementNS(NS, 'path'); $('.' + k).append(p); return p; }));
  const enable = () => { const ready = !busy && !st.won; btns.forEach(b => (b.disabled = !ready || holding || st.alt > 0.02)); blow.disabled = !ready || !st.air; };
  const tween = (ms, step) => new Promise(done => { const t0 = performance.now(); const f = n => { if (!alive) return done(); const q = Math.min(1, (n - t0) / ms); step(q); q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  const place = () => hg.setAttribute('transform', `translate(${hero.x} ${hero.y})`);
  let pose = ''; const setPose = p => { if (p !== pose) { pose = p; actor.pose(p); } };
  let slide = 0;                                                                    // 마지막에 구름섬 쪽으로 옆으로 떠감

  function draw(dt) {
    const y = GY - 6 - UP * ease(st.alt) * 0.5 - UP * st.alt * 0.5 + (st.alt > 0.01 ? Math.sin(t * 1.8) * 4 : 0), x = BX + slide, f = st.full, limp = 1 - f, sway = Math.sin(t * 1.3) * (st.alt > 0.01 ? 2.2 : 0.7);
    // 화면이 열기구를 따라 올라감
    cam += (st.won ? 556 : Math.max(0, GY - y - 16)) * Math.min(1, dt * (st.won ? 2.5 : 5)) - cam * Math.min(1, dt * (st.won ? 2.5 : 5)); $('.cam').setAttribute('transform', `translate(0 ${cam.toFixed(1)})`);
    $('.craft').setAttribute('transform', `translate(${x} ${y}) rotate(${sway}) scale(${SC})`); $('.tie').style.opacity = st.alt > 0.005 || slide ? 0 : 1;
    // 풍선: 덜 찼을 때는 쭈글쭈글 처져 있고, 차면 빵빵
    const by = -132 + 18 * limp, sx = 0.55 + 0.45 * f + (holding ? 0.012 * Math.sin(t * 22) : 0), sy = 0.5 + 0.5 * f; $('.bag').setAttribute('transform', `translate(0 ${by}) rotate(${(limp * 9 * Math.sin(t * 1.1)).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    $('.bag-glow').setAttribute('opacity', (st.air === 'hot' ? 0.25 * (holding ? 1 : 0) + 0.55 * st.heat : 0).toFixed(2)); $('.bag-chill').setAttribute('opacity', st.air === 'cold' ? (0.4 * f).toFixed(2) : 0);
    lines.forEach(L => L.forEach((p, i) => { const s = i < 2 ? -1 : 1, k = i % 2 ? 0.55 : 1; p.setAttribute('d', `M${s * 56 * k} -44 L${s * 50 * k * sx} ${by - 26 * sy}`); }));
    // 공기 알갱이: 더우면 빠르고 넓게(적게 남음), 차면 천천히 옹기종기
    const n = !st.air ? 0 : st.air === 'cold' ? 16 : st.air === 'plain' ? 12 : Math.round(12 - 5 * st.heat), sp = st.air === 'cold' ? 0.5 : st.air === 'plain' ? 1.1 : 1.1 + 2.6 * st.heat, col = st.air === 'cold' ? '#2f7fd0' : st.air === 'plain' ? '#7fa6ba' : `hsl(${40 - 30 * st.heat} 95% 55%)`;
    dots.forEach((c, i) => { const on = i < n && f > 0.4; c.setAttribute('opacity', on ? 0.9 : 0); if (!on) return; const w = st.air === 'cold' ? 0.62 : 0.8, a = t * sp * (0.7 + (i % 5) * 0.13) + i * 2.4; c.setAttribute('cx', (Math.sin(a) * 84 * w * (0.4 + 0.6 * ((i * 0.618) % 1))).toFixed(1)); c.setAttribute('cy', ((st.air === 'cold' ? -92 : -132) + Math.cos(a * 1.27 + i) * 92 * w * (0.35 + 0.65 * ((i * 0.755) % 1))).toFixed(1)); c.setAttribute('r', 7); c.setAttribute('fill', col); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 2.5); });
    const fire = holding && st.air === 'hot', fl = $('.flame'); fl.setAttribute('opacity', fire ? 1 : 0); fl.setAttribute('transform', `translate(0 -146) scale(${(1 + 0.12 * Math.sin(t * 31)).toFixed(2)} ${(1.15 + 0.22 * Math.sin(t * 23)).toFixed(2)})`); $('.burner').setAttribute('y', -146);
    if (aboard && !ending) { hero.x = x + sway * 0.6; hero.y = y - 9; place(); setPose(holding ? 'hero-ride' : 'hero-stand'); }
    // 찬 바람, 그냥 바람이 들어가는 모습
    if (holding && st.air !== 'hot') { puffT -= dt; if (puffT <= 0) { puffT = 0.12; const p = puffs.find(p => p.t > 0.6); if (p) { p.t = 0; p.k = Math.random() - 0.5; } } }
    puffs.forEach(p => { p.t += dt; const q = p.t / 0.6; if (q > 1) { p.c.setAttribute('opacity', 0); return; } p.c.setAttribute('cx', x + p.k * 50 * (1 - q)); p.c.setAttribute('cy', y - 86 - 70 * q); p.c.setAttribute('r', 11 * (1 - 0.4 * q)); p.c.setAttribute('fill', st.air === 'cold' ? '#a8dcff' : '#f1f6f8'); p.c.setAttribute('stroke', st.air === 'cold' ? '#2f7fd0' : '#7fa6ba'); p.c.setAttribute('stroke-width', 3); p.c.setAttribute('opacity', Math.min(1, (1 - q) * 2)); });
    // 온도계
    const T = !st.air ? 0.4 : st.air === 'cold' ? 0.4 - 0.32 * f : st.air === 'plain' ? 0.4 : 0.4 + 0.6 * st.heat, h = 14 + 208 * T, mc = T < 0.3 ? '#3b8fe6' : T < 0.55 ? '#8fb6c8' : `hsl(${46 - 44 * (T - 0.5) * 2} 92% 52%)`;
    $('.m-bar').setAttribute('y', 236 - h); $('.m-bar').setAttribute('height', h); $('.m-bar').setAttribute('fill', mc); $('.m-ball').setAttribute('fill', mc);
  }
  let burnT = 0;
  function loop(now) {
    if (!alive || !$('.cam')) return; raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    if (aboard && !ending) {
      if (holding) { burnT -= dt; if (burnT <= 0) { burnT = st.air === 'hot' ? 0.75 : 0.9; sfx(st.air === 'hot' ? 'burner' : 'steam'); } } else burnT = 0;
      const r = stepBalloon(st, dt, holding); st = r.state;
      if (r.out === 'win') finish(); else if (r.out) { holding = false; if (r.out === 'cold') sfx('sizzle'); if (r.out === 'short') sfx('thud'); talk('s8-' + r.out); }
      else if (!holding && !busy) enable();
    }
    draw(dt);
  }
  async function talk(key) { busy = true; enable(); await say(key); if (!alive) return; await wait(150); busy = false; enable(); if (key === 's8-short') { blow.classList.add('pulse'); hint(true); } }
  function hint(on) { const g = $('.tap'); g.setAttribute('opacity', on ? 1 : 0); g.setAttribute('transform', `translate(${BX + 118} 330)`); }
  function pick(id) {
    if (busy || st.won || holding || st.alt > 0.02) return; idle = 0; st = pickAir(st, id);
    btns.forEach(b => b.classList.toggle('on', b.dataset.id === id)); sfx('pop'); enable(); blow.classList.add('pulse'); hint(true);
  }
  function press(e) { e.preventDefault(); if (busy || st.won || !st.air || holding) return; idle = 0; holding = true; blow.classList.remove('pulse'); hint(false); enable(); }
  function release() { if (!holding) return; holding = false; if (!st.won) { enable(); if (st.alt <= 0 && st.full < 1 && !busy) { hint(true); } } }
  async function finish() {
    holding = false; hint(false); enable(); const go = say('s8-fly'); setPose('hero-ride');
    await tween(1900, q => { slide = 46 * ease(q); $('.meter').style.opacity = 1 - q; }); await go; if (!alive) return;
    // 구름섬에 폴짝 내림
    ending = true; sfx('jump'); const a = { ...hero }, L = { x: 552, y: -326 + 250 * 0.375 }; pose = '';
    await tween(760, q => { hero.x = a.x + (L.x - a.x) * q; hero.y = a.y + (L.y - a.y) * q - 86 * Math.sin(Math.PI * q); actor.hop(q); place(); });
    if (!alive) return; sfx('thud'); await wait(180); if (!alive) return; actor.pose('hero-cheer'); await say('s8-win'); await wait(500); if (alive) onWin();
  }
  // 바구니에 먼저 폴짝
  async function board() {
    place(); await wait(700); if (!alive) return; sfx('jump'); const a = { ...hero };
    await tween(800, q => { hero.x = a.x + (BX - a.x) * q; hero.y = a.y + (GY - 16 - a.y) * q - Math.sin(Math.PI * q) * 118; actor.hop(q); place(); });
    if (!alive) return; $('.craft').before($('.ride')); pose = ''; aboard = true; sfx('thud');
  }
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  blow.addEventListener('pointerdown', press); $('.craft').addEventListener('pointerdown', press); window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
  blow.addEventListener('contextmenu', e => e.preventDefault());
  blow.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); }); blow.addEventListener('keyup', release);
  raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s8-intro'), wait(10000)]), board()]).then(() => { if (alive) { busy = false; enable(); } });      // 처음 설명이 끝나야 고를 수 있음
  const timer = setInterval(() => { if (busy || holding || st.won || st.alt > 0) return; if (++idle >= 14) { idle = 0; hint(!!st.air); talk(st.air ? 's8-hint' : 's8-intro'); } }, 1000);
  return { destroy() { alive = false; actor.stop(); cancelAnimationFrame(raf); clearInterval(timer); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); el.innerHTML = ''; } };
}
