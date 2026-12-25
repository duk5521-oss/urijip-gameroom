// 스테이지 11 관문: 태권 번개가 번개호에 먼저 타고, 앞으로 칙 → 불을 꺼도 계속 감 → 뒤로 칙 해서 느리게 → 정거장에 철컥
import { fitScene } from './fit.js';
import { skyRect, wideStars } from './scenery.js';
export const DOCK = { fast: 90, slow: 45, start: 1150, rest: 300, helpAfter: 2, helpAt: 170 };       // 빠르기(1초에 가는 거리), 처음 거리, 튕긴 뒤 서는 거리
export const initDock = () => ({ left: DOCK.start, v: 0, back: false, fails: 0, done: false });
// 칙 뿜기. dir 1 앞으로, -1 뒤로. out: 어떻게 됐는지
export function puff(s, dir) {
  if (s.done || s.back) return { state: s, out: null };
  if (dir > 0) return s.v >= DOCK.fast ? { state: s, out: null } : { state: { ...s, v: DOCK.fast }, out: 'go' };
  if (s.v <= 0) return { state: s, out: null };
  const v = s.v > DOCK.slow ? DOCK.slow : 0; return { state: { ...s, v }, out: v ? 'slow' : 'stop' };
}
// 시간이 흐름: 안 뿜어도 가던 빠르기 그대로
export function drift(s, dt) {
  if (s.done || !s.v) return { state: s, out: null };
  const left = s.left - s.v * dt;
  if (s.back) return left >= DOCK.rest ? { state: { ...s, left: DOCK.rest, v: 0, back: false }, out: null } : { state: { ...s, left }, out: null };
  if (left <= 0) return s.v > DOCK.slow ? { state: { ...s, left: 0, v: -DOCK.fast * 1.3, back: true, fails: s.fails + 1 }, out: 'hard' } : { state: { ...s, left: 0, v: 0, done: true }, out: 'dock' };
  if (s.fails >= DOCK.helpAfter && s.v > DOCK.slow && left < DOCK.helpAt) return { state: { ...s, left, v: DOCK.slow }, out: 'help' };
  return { state: { ...s, left }, out: null };
}

const wait = ms => new Promise(r => setTimeout(r, ms)), ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hash = i => { const x = Math.sin(i * 73.3 + 5.7) * 43758.5453; return x - Math.floor(x); };
const SW = 330, SH = SW * 496 / 900, SX = 70, SY = 150, NX = SX + SW * 0.985, NY = SY + SH * 0.571, PH = 300, PW = PH * 989 / 900, PX = 0.012 * PW, PY = NY - PH * 0.575, SEAT = [SX + SW * 0.5, SY + SH * 0.43], HH = 104, INK = '#1f1638';
const btn = (dir, name) => `<button class="item-btn" type="button" data-dir="${dir}" aria-label="${name}" disabled><svg viewBox="0 0 110 70" aria-hidden="true"><g transform="translate(55 35) scale(${dir} 1)"><path d="M46 0 L14 -28 V-12 H-18 V12 H14 V28Z" fill="${dir > 0 ? '#ffd84a' : '#8fe0ff'}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-28 -12 h-16 M-28 0 h-24 M-28 12 h-16" stroke="${dir > 0 ? '#ff8a3d' : '#4a8fe0'}" stroke-width="7" stroke-linecap="round"/></g></svg><span>${name}</span></button>`;

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initDock(), alive = true, busy = true, aboard = false, t = 0, last = 0, raf = 0, idle = 0, gone = 0, shake = 0, nose = 0, hush = 0, told = {}, wob = 0; const hero = { x: -90, y: 210, rot: 0, s: 1 };
  el.innerHTML = `<div class="gate sail sling launch dock" style="--bg:linear-gradient(#0b0726,#251a63 60%,#1d3f8f)">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="우주선을 정거장에 살살 붙이는 관문">
      <defs><linearGradient id="s11sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-900" y2="1300"><stop offset="0" stop-color="#07041a"/><stop offset=".5" stop-color="#1a1150"/><stop offset="1" stop-color="#1d4fa8"/></linearGradient><linearGradient id="s11f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="s11m" maskUnits="userSpaceOnUse" x="-1400" y="-640" width="3600" height="1690"><rect x="-1400" y="-640" width="3600" height="1690" fill="url(#s11f)"/></mask>
        <radialGradient id="s11g"><stop offset="0" stop-color="#fff3b8" stop-opacity=".95"/><stop offset="1" stop-color="#ffc93a" stop-opacity="0"/></radialGradient>
        <clipPath id="s11c"><path d="M${SX + SW * 0.318} ${SY + SH * 0.4} C${SX + SW * 0.33} ${SY + SH * 0.13} ${SX + SW * 0.42} ${SY + SH * 0.02} ${SX + SW * 0.505} ${SY + SH * 0.02} C${SX + SW * 0.6} ${SY + SH * 0.02} ${SX + SW * 0.68} ${SY + SH * 0.15} ${SX + SW * 0.69} ${SY + SH * 0.36} Q${SX + SW * 0.5} ${SY + SH * 0.46} ${SX + SW * 0.318} ${SY + SH * 0.4}Z"/></clipPath></defs>
      <g class="sky">${skyRect('s11sky', 460)}${wideStars(190, -1700, -500)}<g mask="url(#s11m)"><g class="far"><image href="${img('k-space')}" x="-1150" y="-640" width="3005" height="1690" preserveAspectRatio="none"/></g></g></g>
      <g class="dust"></g>
      <g class="port"><image href="${img('k-port')}" x="0" y="${PY}" width="${PW * 1365 / 989}" height="${PH}"/><circle class="lamp" cx="${PW * 0.064}" cy="${NY}" r="62" fill="url(#s11g)" opacity="0"/></g>
      <g class="cam"><g class="puffs"></g><g class="ship"><g class="jet"></g><image href="${img('k-ship')}" x="${SX}" y="${SY}" width="${SW}" height="${SH}"/>
        <g clip-path="url(#s11c)"><g class="pilot" opacity="0"><image class="pl" href="${img('hero-seat')}" x="${SEAT[0] - 52}" y="${SEAT[1] - 80}" width="104" height="109" preserveAspectRatio="xMidYMin meet"/></g><path d="M${SX + SW * 0.36} ${SY + SH * 0.34} Q${SX + SW * 0.37} ${SY + SH * 0.12} ${SX + SW * 0.46} ${SY + SH * 0.07}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/></g></g></g>
      <g class="speed" opacity="0"><g class="sp1"><path d="M-30 -11 H4 V-25 L36 0 L4 25 V11 H-30Z"/></g><g class="sp2"><path d="M-30 -11 H4 V-25 L36 0 L4 25 V11 H-30Z"/></g><text class="t1" text-anchor="middle"></text></g>
      <g class="ride"><g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HH / 2}" y="${-HH / 2}" width="${HH}" height="${HH}"/></g></g>
      <g class="star" opacity="0"><circle r="150" fill="url(#s11g)"/><image href="${img('k-star')}" x="-48" y="-45" width="96" height="90"/></g>
    </svg>
    <div class="side"><div class="shelf two" role="group" aria-label="칙 뿜을 쪽 고르기">${btn(-1, '뒤로 칙')}${btn(1, '앞으로 칙')}</div></div></div>`;
  fitScene(el, [36, 20, 728, 410]);
  const $ = s => el.querySelector(s), NS = 'http://www.w3.org/2000/svg', btns = [...el.querySelectorAll('.item-btn')], mk = (tag, at, to) => { const c = document.createElementNS(NS, tag); for (const k in at) c.setAttribute(k, at[k]); to.append(c); return c; };
  const puffs = Array.from({ length: 40 }, () => ({ t: 9, L: 1, c: mk('circle', { opacity: 0 }, $('.puffs')) })), dust = Array.from({ length: 26 }, (_, i) => ({ x: hash(i) * 2200 - 700, y: hash(i + 30) * 1500 - 520, k: 0.35 + 0.9 * hash(i + 60), c: mk('path', { stroke: '#dfe6ff', 'stroke-width': 2 + 3 * hash(i + 90), 'stroke-linecap': 'round', opacity: 0.35 + 0.4 * hash(i + 12) }, $('.dust')) }));
  const fire = [['#ff7a2a', 1], ['#ffd84a', 0.62], ['#fff', 0.3]].map(([c, k]) => ({ k, p: mk('path', { fill: c, opacity: 0 }, $('.jet')) })); let jetK = 0;
  const want = () => st.done || st.back ? 0 : st.v > DOCK.slow ? -1 : st.v === 0 ? 1 : 0;                                                                             // 지금 누르면 좋은 단추
  const enable = () => btns.forEach(b => { const d = +b.dataset.dir, r = !busy && aboard && !st.done && !st.back; b.disabled = !r || (d > 0 ? st.v > 0 : st.v <= 0); b.classList.toggle('pulse', r && d === want()); });
  const tween = (ms, f) => new Promise(done => { const t0 = performance.now(); const go = n => { if (!alive) return done(); const q = clamp((n - t0) / ms, 0, 1); f(q); q < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); });
  const spray = (x, y, vx, vy, n, col) => { for (let i = 0; i < n; i++) { const p = puffs.find(p => p.t >= p.L); if (!p) return; Object.assign(p, { t: 0, L: 0.5 + 0.6 * hash(t * 9 + i), x, y, vx: vx * (0.6 + 0.8 * hash(t * 7 + i)), vy: vy + (hash(t * 5 + i * 3) - 0.5) * 90, r: 9 + 13 * hash(t + i) }); p.c.setAttribute('fill', col); } };
  function chick(dir) { sfx('puffgo'); if (dir > 0) { jetK = 1; spray(SX + 6, SY + SH * 0.63, -190, 0, 12, '#ffe2a6'); } else { nose = 1; spray(SX + SW * 0.86, SY + SH * 0.7, 170, 70, 12, '#cfeeff'); } }

  function draw(dt) {
    const px = NX - PX + st.left, bob = Math.sin(t * 1.4) * (st.done ? 0 : 4), sx = shake ? Math.sin(t * 60) * shake : 0; shake = Math.max(0, shake - dt * 14); wob = Math.max(0, wob - dt * 1.4);
    $('.port').setAttribute('transform', `translate(${(px + (wob ? Math.sin(t * 22) * 7 * wob : 0)).toFixed(1)} 0)`); $('.cam').setAttribute('transform', `translate(${sx.toFixed(1)} ${bob.toFixed(1)}) rotate(${(st.back ? Math.sin(t * 9) * 3 * Math.min(1, st.left / 60) * (1 - st.left / DOCK.rest) : 0).toFixed(2)} ${SX + SW / 2} ${SY + SH / 2})`);
    gone += st.v * dt; $('.far').setAttribute('transform', `translate(${clamp(-gone * 0.12, -330, 90).toFixed(1)} 0)`);
    dust.forEach(d => { d.x -= st.v * d.k * 1.5 * dt; if (d.x < -900) d.x += 2500; if (d.x > 1700) d.x -= 2500; const L = Math.max(0.1, st.v * d.k * 0.42); d.c.setAttribute('d', `M${d.x.toFixed(1)} ${d.y.toFixed(1)} h${L.toFixed(1)}`); });
    jetK = Math.max(0, jetK - dt * 1.7); nose = Math.max(0, nose - dt * 1.7);
    fire.forEach(({ k, p }, i) => { const f = Math.max(jetK, nose); if (f < 0.03) return p.setAttribute('opacity', 0); p.setAttribute('opacity', 1); const w = (jetK > nose ? 25 : 13) * (0.5 + 0.5 * k), L = (jetK > nose ? 118 : 66) * f * (0.4 + 0.6 * k) * (1 + 0.15 * Math.sin(t * 50 + i)); p.setAttribute('fill', nose > jetK ? ['#6fc3ff', '#cfeeff', '#fff'][i] : ['#ff7a2a', '#ffd84a', '#fff'][i]); p.setAttribute('d', `M0 ${-w} C${L * 0.5} ${-w * 1.1} ${L * 0.8} ${-w * 0.4} ${L} 0 C${L * 0.8} ${w * 0.4} ${L * 0.5} ${w * 1.1} 0 ${w}Z`); p.setAttribute('transform', jetK > nose ? `translate(${SX + 10} ${SY + SH * 0.63}) rotate(180)` : `translate(${SX + SW * 0.85} ${SY + SH * 0.69}) rotate(24)`); });
    puffs.forEach(p => { p.t += dt; const q = p.t / p.L; if (q >= 1) return p.c.setAttribute('opacity', 0); p.x += p.vx * dt; p.y += p.vy * dt; p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1)); p.c.setAttribute('r', (p.r * (0.5 + q)).toFixed(1)); p.c.setAttribute('opacity', (0.85 * (1 - q)).toFixed(2)); });
    const g = $('.speed'), on = aboard && !st.done; g.setAttribute('opacity', on ? 1 : 0); if (on) { const f = st.v > DOCK.slow, z = !st.v || st.back; g.setAttribute('transform', `translate(${SX + SW * 0.5} ${SY - 34 + bob})`); for (const [n, x, show] of [['.sp1', f ? -30 : 0, !z], ['.sp2', 34, f && !z]]) { $(n).setAttribute('opacity', show ? 1 : 0); $(n).setAttribute('transform', `translate(${x + Math.sin(t * 8) * 4} 0)`); } g.style.setProperty('--sp', f ? '#ff7a3d' : '#8dff7a'); $('.speed .t1').textContent = z ? st.back ? '통!' : '' : f ? '빠르다!' : '천천히'; $('.speed .t1').setAttribute('y', -40); }
    $('.pl').setAttribute('transform', `translate(0 ${(Math.sin(t * 2.2) * 1.5).toFixed(1)})`);
  }
  function loop(now) {
    if (!alive || !$('.cam')) return; raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    const r = drift(st, dt), was = st.back; st = r.state; if (r.out === 'dock') win(); if (r.out === 'hard') hard(); if (r.out === 'help') { chick(-1); tell('slow', 's11-slow'); enable(); } if (was && !st.back) { chick(1); enable(); }
    draw(dt);
  }
  // 말하는 동안에도 우주선은 계속 감. 말이 겹치지 않게 앞말이 끝난 뒤에만
  async function tell(id, key, once = true) { if (once && told[id]) return; told[id] = true; if (hush) return; hush = 1; await say(key); hush = 0; }
  async function press(dir) {
    if (busy) return; const r = puff(st, dir); if (!r.out) return; st = r.state; idle = 0; chick(dir);
    if (r.out === 'go' && !told.coast) { told.coast = true; busy = true; enable(); await wait(500); hush = 1; await Promise.race([say('s11-coast'), wait(11000)]); hush = 0; if (!alive) return; busy = false; enable(); return; }
    enable(); if (r.out === 'slow') tell('slow', 's11-slow'); if (r.out === 'stop') tell('stop', 's11-stop');
  }
  async function hard() { sfx('glass'); sfx('bump'); shake = 9; wob = 1; $('.pl').setAttribute('href', img('hero-bump')); spray(NX, NY, -120, 0, 12, '#ffd84a'); busy = true; enable(); await wait(250); hush = 1; await Promise.race([say('s11-hard'), wait(8000)]); hush = 0; if (!alive) return; $('.pl').setAttribute('href', img('hero-seat')); while (alive && st.back) await wait(100); busy = false; enable(); }
  async function win() {
    busy = true; enable(); $('.shelf').style.visibility = 'hidden'; sfx('dock'); shake = 4; for (let i = 0; i < 3; i++) spray(NX, NY, 0, 0, 6, '#ffe9a0'); $('.lamp').setAttribute('opacity', 1); while (alive && hush) await wait(80); await wait(500); if (!alive) return;
    $('.pl').setAttribute('href', img('hero-cheer')); sfx('starlit'); const said = say('s11-win'); await tween(1300, q => { const e = ease(q); $('.star').setAttribute('opacity', Math.min(1, q * 3)); $('.star').setAttribute('transform', `translate(${NX + 10} ${NY - 175 * e}) scale(${(0.3 + 0.9 * e).toFixed(3)}) rotate(${(360 * e).toFixed(1)})`); });
    const spin = tween(5200, q => $('.star').setAttribute('transform', `translate(${NX + 10} ${NY - 175}) scale(${(1.2 + 0.08 * Math.sin(q * 26)).toFixed(3)}) rotate(${(Math.sin(q * 14) * 9).toFixed(1)})`)); await said; if (!alive) return; await wait(700); if (alive) onWin(); await spin;
  }
  // 먼저 폴짝: 벽을 차고 둥둥 날아가 조종석으로(휘지 않는 곧은 길)
  const hg = $('.hero-g'), hi = $('.hero-img'), place = () => hg.setAttribute('transform', `translate(${hero.x.toFixed(1)} ${hero.y.toFixed(1)}) rotate(${hero.rot.toFixed(1)}) scale(${hero.s.toFixed(3)})`);
  async function board() { hi.setAttribute('href', img('hero-fly')); place(); await wait(500); sfx('kickoff'); const a = { ...hero }; hero.rot = Math.atan2(SEAT[1] - 40 - a.y, SEAT[0] - a.x) * 57.3; await tween(1900, q => { hero.x = a.x + (SEAT[0] - a.x) * q; hero.y = a.y + (SEAT[1] - 40 - a.y) * q; hero.s = 1 - 0.3 * clamp((q - 0.7) / 0.3, 0, 1); place(); }); if (!alive) return; $('.ride').style.display = 'none'; $('.pilot').setAttribute('opacity', 1); aboard = true; sfx('mag'); }
  btns.forEach(b => b.addEventListener('click', () => press(+b.dataset.dir)));
  enable(); raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s11-intro'), wait(12000)]), board()]).then(async () => { if (!alive) return; await wait(200); btns[1].classList.add('pulse'); await Promise.race([say('s11-go'), wait(6000)]); if (!alive) return; busy = false; enable(); });      // 설명이 끝나야 누를 수 있음
  const timer = setInterval(() => { if (busy || hush || st.done || st.v === DOCK.slow) { idle = 0; return; } if (++idle >= 14) { idle = 0; tell('hint', 's11-hint', false); } }, 1000);
  return { state: () => st, destroy() { alive = false; cancelAnimationFrame(raf); clearInterval(timer); el.innerHTML = ''; } };
}
