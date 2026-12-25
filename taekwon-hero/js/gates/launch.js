// 스테이지 10 관문: 태권 번개가 로켓에 먼저 타고, 불을 어느 쪽으로 뿜을지 고른 뒤 힘을 가득 채워 우주로 솟아오름
import { heroActor } from '../hero-svg.js';
export const DIRS = [{ id: 'up', label: '위로 뿜기' }, { id: 'side', label: '옆으로 뿜기' }, { id: 'down', label: '아래로 뿜기' }];
export const FUEL = { fill: 2.2, leak: 0.16 };       // 꾹 누르는 시간(초), 떼면 1초에 새는 만큼
export const initLaunch = () => ({ dir: null, power: 0, ready: false });
// 뿜는 쪽 고르기. out: 이때 해 줄 말
export function aim(s, id) { return s.dir || !DIRS.some(d => d.id === id) ? { state: s, out: null } : { state: id === 'down' ? { ...s, dir: id } : s, out: 's10-' + id }; }
export function fuel(s, dt, hold) { if (!s.dir || s.ready) return s; const power = Math.min(1, Math.max(0, s.power + (hold ? dt / FUEL.fill : -dt * FUEL.leak))); return power > 0.9999 ? { ...s, power: 1, ready: true } : { ...s, power }; }

const wait = ms => new Promise(r => setTimeout(r, ms)), ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hash = i => { const x = Math.sin(i * 73.3 + 5.7) * 43758.5453; return x - Math.floor(x); };
const GY = 392, HH = 92, RX = 420, RH = 286, RW = RH * 569 / 900, NZ = GY - 16, TOP = NZ - RH, WY = TOP + RH * 0.357, WR = RW * 0.137, SPACE = 2500;   // 땅, 키, 로켓 자리, 뿜는 구멍, 창문, 우주까지
const COUNT = [750, 750, 750];                      // 셋, 둘, 하나 박자(목소리와 같음)
const ARW = { up: 0, side: 90, down: 180 };
const icon = id => `<svg viewBox="0 0 100 78" aria-hidden="true"><g transform="translate(50 40) rotate(${ARW[id]})"><path d="M0 -36 L25 -6 H11 V32 H-11 V-6 H-25Z" fill="#ff7a3d" stroke="#1f2a5c" stroke-width="6" stroke-linejoin="round"/><path d="M0 -23 L10 -11 H3 V20" fill="none" stroke="#ffd98a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initLaunch(), busy = true, alive = true, idle = 0, t = 0, last = 0, raf = 0, holding = false, hissT = 0, alt = 0, thrust = 0, jet = null, jetK = 0, lean = 0, squash = 0, shake = 0, aboard = false;
  const hero = { x: 60, y: GY, s: 1 }, G = 0.42;
  const waves = (y, r, fill, line, op, end = 480) => { let d = ''; for (let j = 0; y + j * r * 0.55 < end; j++) for (let x = -r * 2 * Math.ceil(420 / r / 2) + (j % 2 ? r : 0); x < 1240; x += r * 2) d += `<path d="M${x - r} ${y + j * r * 0.55 + r} a${r} ${r} 0 0 1 ${r * 2} 0 v${r} h${-r * 2} z M${x - r * 0.6} ${y + j * r * 0.55 + r} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.2} 0"/>`; return `<g fill="${fill}" stroke="${line}" stroke-width="2" opacity="${op}">${d}</g>`; };
  const stars = (n, y0, y1, k) => Array.from({ length: n }, (_, i) => `<circle cx="${(-360 + (i * 0.618034 % 1) * 1520).toFixed(0)}" cy="${(y0 + (i * 0.7548777 % 1) * (y1 - y0)).toFixed(0)}" r="${(1.2 + (i % 4) * 0.8) * k}" fill="${['#fff6d0', '#ffffff', '#cfe4ff'][i % 3]}" opacity="${0.5 + (i % 4) * 0.15}"/>`).join('');
  el.innerHTML = `<div class="gate sail sling launch" style="--bg:url(${img('r-isles')}),linear-gradient(#1a1046,#8a57a8 60%,#6f4dab 62%)">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="로켓에 불을 뿜어 우주로 가는 관문">
      <defs><linearGradient id="s10sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05030f"/><stop offset=".45" stop-color="#0b0726"/><stop offset=".78" stop-color="#2a1a62"/><stop offset=".91" stop-color="#8a57a8"/><stop offset="1" stop-color="#f3b7bd"/></linearGradient>
        <radialGradient id="s10gl"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".95"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient><radialGradient id="s10pl" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe7b8"/><stop offset=".55" stop-color="#f2a873"/><stop offset="1" stop-color="#a45a86"/></radialGradient>
        <radialGradient id="s10mk"><stop offset="0" stop-color="#ffbfe6" stop-opacity=".5"/><stop offset=".5" stop-color="#8f7bff" stop-opacity=".26"/><stop offset="1" stop-color="#8f7bff" stop-opacity="0"/></radialGradient>
        <clipPath id="s10w"><circle r="${WR.toFixed(1)}"/></clipPath>
        <pattern id="s10gr" patternUnits="userSpaceOnUse" x="0" y="${GY - 60 * G}" width="${768 * G}" height="${1378 * G}"><image href="${img('r-ground')}" width="${768 * G}" height="${1378 * G}" preserveAspectRatio="none"/></pattern></defs>
      <g class="sky"><rect x="-420" y="${-SPACE * 0.62 - 500}" width="1640" height="${SPACE * 0.62 + 960}" fill="url(#s10sky)"/>${stars(150, -SPACE * 0.62 - 460, 120, 1)}${stars(110, -SPACE * 0.62 - 40, -SPACE * 0.62 + 520, 1.15)}
        <ellipse cx="300" cy="${-SPACE * 0.62 + 160}" rx="720" ry="150" transform="rotate(-18 300 ${-SPACE * 0.62 + 160})" fill="url(#s10mk)"/>
        <g transform="translate(655 ${-SPACE * 0.62 + 96})"><circle r="120" fill="url(#s10gl)" opacity=".3"/><path d="M-92 26 A96 26 -20 0 1 88 -34" fill="none" stroke="#ffe2a6" stroke-width="12"/><circle r="52" fill="url(#s10pl)" stroke="#1f1638" stroke-width="5"/><path d="M-92 26 C-60 52 74 6 88 -34" fill="none" stroke="#1f1638" stroke-width="20" stroke-linecap="round"/><path d="M-92 26 C-60 52 74 6 88 -34" fill="none" stroke="#ffe2a6" stroke-width="12" stroke-linecap="round"/></g>
        <g transform="translate(120 ${-SPACE * 0.62 + 330})"><circle r="30" fill="#8fd0ff" stroke="#1f1638" stroke-width="5"/><path d="M-22 -8 Q-6 -18 6 -8 T24 -4 M-20 12 Q-4 4 10 14" fill="none" stroke="#e9f8ff" stroke-width="6" stroke-linecap="round"/></g></g>
      <g class="far">${[-1, 0, 1].map(k => `<g transform="translate(${k % 2 ? k * 800 + 800 : k * 800} 0) scale(${k % 2 ? -1 : 1} 1)"><image href="${img('r-isles')}" x="-1" y="196" width="802" height="150" preserveAspectRatio="none" opacity=".85"/></g>`).join('')}</g>
      <g class="cam">${waves(338, 26, '#cf9fd2', 'rgba(255,236,190,.6)', 0.95)}
        <path d="M-420 ${GY - 60 * G} H1220 V900 H-420z" fill="url(#s10gr)"/>
        <image href="${img('r-tree')}" x="-40" y="${GY - 158}" width="222" height="164"/><image href="${img('r-tree2')}" x="690" y="${GY - 150}" width="214" height="156"/><image href="${img('r-obs')}" x="-270" y="${GY - 190}" width="170" height="196"/>
        <image href="${img('r-tank')}" x="${RX + 128}" y="${GY - 112}" width="78" height="116"/><path d="M${RX + 132} ${GY - 24} C${RX + 104} ${GY - 6} ${RX + 90} ${GY - 40} ${RX + 34} ${GY - 34}" fill="none" stroke="#1f1638" stroke-width="13" stroke-linecap="round"/><path d="M${RX + 132} ${GY - 24} C${RX + 104} ${GY - 6} ${RX + 90} ${GY - 40} ${RX + 34} ${GY - 34}" fill="none" stroke="#f0b63a" stroke-width="6" stroke-linecap="round"/>
        <image href="${img('r-banner')}" x="${RX - 218}" y="${GY - 122}" width="70" height="126"/><image href="${img('r-pad')}" x="${RX - 112}" y="${GY - 36}" width="224" height="74"/>
        <g class="clouds">${[[-90, -230, 1, 330], [560, -420, 2, 360], [90, -760, 3, 300], [610, -980, 1, 280], [-140, -1220, 2, 320]].map(([x, y, n, w]) => `<image href="${img('r-cloud' + n)}" x="${x}" y="${y}" width="${w}" height="${w * 0.42}" opacity=".92"/>`).join('')}</g>
        <g class="smoke"></g>
        <g class="drg" opacity="0"><image href="${img('r-dragon')}" x="-215" y="-90" width="430" height="180"/></g>
        <g class="rk"><g class="fl"></g><image href="${img('r-rocket')}" x="${-RW / 2}" y="${-RH}" width="${RW}" height="${RH}"/>
          <g class="win" transform="translate(0 ${WY - NZ})" opacity="0"><circle r="${WR.toFixed(1)}" fill="#bfe8ff"/><g clip-path="url(#s10w)"><g class="face"><image href="${img('hero-stand')}" x="${-WR * 3.05}" y="${-WR * 1.25}" width="${WR * 5.4}" height="${WR * 5.6}" preserveAspectRatio="xMidYMin meet"/></g><path d="M${-WR} ${-WR * 0.1} L${-WR * 0.1} ${-WR} H${WR * 0.35} L${-WR} ${WR * 0.7}Z" fill="#fff" opacity=".28"/></g><circle r="${WR.toFixed(1)}" fill="none" stroke="#1f1638" stroke-width="4"/></g></g>
        <g class="ride"><g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HH / 2}" y="${-HH}" width="${HH}" height="${HH}"/></g></g>
        <g class="arr" opacity="0"><g class="a1"><path d="M0 -58 L34 -14 H15 V30 H-15 V-14 H-34Z" fill="#ff7a3d" stroke="#1f1638" stroke-width="6" stroke-linejoin="round"/></g><g class="a2"><path d="M0 -58 L34 -14 H15 V30 H-15 V-14 H-34Z" fill="#ffd84a" stroke="#1f1638" stroke-width="6" stroke-linejoin="round"/></g><text class="t1" text-anchor="middle">불</text><text class="t2" text-anchor="middle">로켓</text></g>
        <g class="meter" transform="translate(${RX - 262} 96)" opacity="0"><rect x="-27" y="-14" width="54" height="236" rx="27" fill="#1f1638"/><rect x="-17" y="-4" width="34" height="216" rx="17" fill="#4a3a86"/><clipPath id="s10m"><rect x="-17" y="-4" width="34" height="216" rx="17"/></clipPath><rect class="m-bar" clip-path="url(#s10m)" x="-17" y="212" width="34" height="0" fill="#ffb43a"/><path d="M4 -52 L-16 -24 H-3 L-8 -4 L16 -34 H3 L10 -52Z" transform="translate(0 -14)" fill="#ffd84a" stroke="#1f1638" stroke-width="4" stroke-linejoin="round"/></g>
      </g>
      <text class="cnt" x="640" y="168" text-anchor="middle"></text>
      <g class="tap" opacity="0" pointer-events="none"><circle class="ring" r="32" fill="none" stroke="#ff8a3d" stroke-width="7"/><text y="8" text-anchor="middle" class="tap-t">꾹~</text></g>
    </svg>
    <div class="side"><div class="shelf three" role="group" aria-label="불을 뿜을 쪽 고르기">${DIRS.map(d => `<button class="item-btn" type="button" data-id="${d.id}" aria-label="${d.label}" disabled>${icon(d.id)}<span>${d.label}</span></button>`).join('')}</div>
    <button class="push-btn blow" type="button" disabled>꾹 눌러 힘 채우기!</button></div></div>`;
  const $ = s => el.querySelector(s), NS = 'http://www.w3.org/2000/svg', actor = heroActor($('.hero-img'), img), hg = $('.hero-g'), blow = $('.blow'), btns = [...el.querySelectorAll('.item-btn')], cnt = $('.cnt');
  const mk = (tag, at, to) => { const c = document.createElementNS(NS, tag); for (const k in at) c.setAttribute(k, at[k]); to.append(c); return c; };
  const puffs = Array.from({ length: 46 }, () => ({ t: 9, life: 1, c: mk('image', { href: img('r-puff'), opacity: 0 }, $('.smoke')) })), flames = [['#ff5a2a', 1], ['#ffab2e', 0.7], ['#fff3b8', 0.36]].map(([c, k]) => ({ k, p: mk('path', { fill: c, 'stroke-linejoin': 'round', ...(k === 1 ? { stroke: '#1f1638', 'stroke-width': 5 } : {}) }, $('.fl')) }));
  const enable = () => { const r = !busy && !st.ready; btns.forEach(b => (b.disabled = !r || !!st.dir)); blow.disabled = !(r && st.dir); blow.classList.toggle('pulse', r && !!st.dir && !holding); $('.shelf').style.display = st.dir ? 'none' : ''; blow.style.display = st.dir ? '' : 'none'; };
  const tween = (ms, step) => new Promise(done => { const t0 = performance.now(); const f = n => { if (!alive) return done(); const q = Math.min(1, (n - t0) / ms); step(q); q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  const place = () => hg.setAttribute('transform', `translate(${hero.x.toFixed(1)} ${hero.y.toFixed(1)}) scale(${hero.s.toFixed(3)})`);
  const hint = on => { const g = $('.tap'); g.setAttribute('opacity', on ? 1 : 0); g.setAttribute('transform', `translate(${RX} 322)`); };
  const puff = (x, y, vx, vy, r, life = 1.5) => { const p = puffs.find(p => p.t >= p.life); if (p) Object.assign(p, { t: 0, life, x, y, vx, vy, r, a: hash(x + t * 9) * 360 }); };
  // 불꽃: 뿜는 구멍(0,0)에서 아래로. 위로 뿜을 때는 뾰족한 머리에서 위로, 옆은 아래 구멍에서 오른쪽으로
  function flame(k, dir) {
    $('.fl').setAttribute('transform', dir === 'up' ? `translate(0 ${-RH + 8}) rotate(180)` : dir === 'side' ? 'translate(26 -34) rotate(-90)' : 'translate(0 -8)');
    flames.forEach(({ k: q, p }, i) => { if (k < 0.02) return p.setAttribute('opacity', 0); const w = 34 * q * (0.6 + 0.4 * k), L = 190 * k * (0.45 + 0.55 * q) * (1 + 0.12 * Math.sin(t * 41 + i * 2) + 0.07 * Math.sin(t * 67 + i)), s = Math.sin(t * 33 + i) * 5; p.setAttribute('opacity', 1); p.setAttribute('d', `M${-w * 0.62} 0 C${-w * 1.5} ${L * 0.32} ${-w * 0.8 + s} ${L * 0.6} ${s} ${L} C${w * 0.8 + s} ${L * 0.6} ${w * 1.5} ${L * 0.32} ${w * 0.62} 0Z`); });
  }
  function arrows(a, b, k) { const g = $('.arr'); g.setAttribute('opacity', a ? k : 0); if (!a) return; const pos = { up: [0, TOP - 4], side: [152, NZ - 44], down: [0, NZ + 6] }[a[0]], beat = 1 + 0.07 * Math.sin(t * 8); $('.a1').setAttribute('transform', `translate(${RX + a[1]} ${a[2]}) rotate(${ARW[a[0]]}) scale(${beat})`); $('.a2').setAttribute('transform', `translate(${RX + b[1]} ${b[2]}) rotate(${b[0]}) scale(${beat})`); for (const [n, q, w] of [['.t1', a, ARW[a[0]]], ['.t2', b, b[0]]]) { $(n).setAttribute('x', RX + q[1] + (n === '.t1' ? 0 : 0)); $(n).setAttribute('y', q[2] + (q[3] ?? 62)); } }
  let mark = null;

  function draw(dt) {
    const cam = Math.max(0, alt - 24 * clamp(alt / 300, 0, 1)), sx = shake ? Math.sin(t * 71) * shake : 0, sy = shake ? Math.cos(t * 59) * shake * 0.6 : 0;
    $('.cam').setAttribute('transform', `translate(${sx.toFixed(1)} ${(cam + sy).toFixed(1)})`); $('.sky').setAttribute('transform', `translate(0 ${(cam * 0.62).toFixed(1)})`); $('.far').setAttribute('transform', `translate(0 ${(cam * 0.8).toFixed(1)})`);
    const tremble = holding ? 1.4 * st.power : 0; $('.rk').setAttribute('transform', `translate(${(RX + Math.sin(t * 60) * tremble).toFixed(1)} ${(NZ - alt).toFixed(1)}) rotate(${lean.toFixed(2)}) scale(${(1 + squash * 0.5).toFixed(3)} ${(1 - squash).toFixed(3)})`);
    $('.face').setAttribute('transform', `translate(${(Math.sin(t * 2) * 1.2).toFixed(1)} ${(Math.abs(Math.sin(t * 3)) * -1.6).toFixed(1)})`);
    jetK += ((jet ? 1 : 0) - jetK) * Math.min(1, dt * 14); flame(thrust || jetK * 0.62 || (holding ? 0.16 + 0.12 * st.power : 0), thrust || !jet && holding ? 'down' : jet || 'down');
    if (mark) arrows(mark[0], mark[1], Math.min(1, (mark[2] += dt) * 5)); else arrows(null);
    if (aboard && !alt && hash(Math.floor(t * 6)) > 0.7 && !jet) puff(RX - 70 + hash(t) * 140, GY - 4, (hash(t + 1) - 0.5) * 60, -8, 12, 1.2);
    if (thrust > 0.3 && alt < 420) for (let i = 0; i < 2; i++) { const s = hash(t * 13 + i) > 0.5 ? 1 : -1; puff(RX + s * 30, GY - 6, s * (90 + 190 * hash(t * 17 + i)), -20 - 40 * hash(t + i), 26 + 24 * hash(t * 3 + i), 1.7); }
    else if (thrust > 0.3 && hash(t * 31) > 0.55) puff(RX, NZ - alt + 150, (hash(t) - 0.5) * 60, 60, 17, 0.9);
    puffs.forEach(p => { p.t += dt; const q = p.t / p.life; if (q >= 1) return p.c.setAttribute('opacity', 0); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.1; const r = p.r * (0.6 + 1.3 * q); p.c.setAttribute('x', p.x - r); p.c.setAttribute('y', p.y - r); p.c.setAttribute('width', r * 2); p.c.setAttribute('height', r * 2); p.c.setAttribute('opacity', 0.9 * (1 - q * q)); });
    const d = $('.drg'), k = clamp((alt - 380) / 300, 0, 1) * clamp((SPACE - 60 - alt) / 500 + 0.0, 0, 1); d.setAttribute('opacity', k); if (k) { const a = alt / 330; d.setAttribute('transform', `translate(${(RX + Math.cos(a) * 185).toFixed(1)} ${(NZ - alt - 130 + Math.sin(a * 1.4) * 60).toFixed(1)}) rotate(-34) scale(.86)`); }
    $('.m-bar').setAttribute('y', 212 - 216 * st.power); $('.m-bar').setAttribute('height', 216 * st.power); $('.m-bar').setAttribute('fill', st.power > 0.96 ? '#ffe04a' : `hsl(${22 + 24 * st.power} 100% 58%)`);
  }
  function loop(now) {
    if (!alive || !$('.cam')) return; raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    if (holding) { hissT -= dt; if (hissT <= 0) { hissT = 0.62; sfx('charge'); } } else hissT = 0;
    if (!busy || holding) { st = fuel(st, dt, holding); if (st.ready && holding) blast(); }
    draw(dt);
  }
  async function talk(key) { busy = true; enable(); await say(key); if (!alive) return; await wait(150); busy = false; enable(); }
  // 고른 쪽으로 살짝 뿜어 봄: 로켓은 반대쪽으로 움찔
  async function pick(id) {
    if (busy || st.dir || !aboard) return; idle = 0; const r = aim(st, id); if (!r.out) return; busy = true; enable(); btns.forEach(b => b.classList.toggle('on', b.dataset.id === id)); sfx('jetgo'); jet = id;
    mark = { up: [['up', 96, TOP + 34, 60], [180, -96, TOP + 34, -48], 0], side: [['side', 152, NZ - 36, 62], [-90, -152, NZ - 36, 62], 0], down: [['down', 108, NZ - 62, -48], [0, -108, NZ - 62, 60], 0] }[id];
    const said = say(r.out); await tween(1500, q => { const k = Math.sin(Math.PI * Math.min(1, q * 1.15)) * (q < 0.87 ? 1 : 0); if (id === 'up') squash = 0.1 * k; if (id === 'side') lean = -11 * k; if (id === 'down') alt = 17 * k; }); squash = lean = alt = 0; if (!alive) return; if (id !== 'side') sfx('thud'); jet = null;
    await said; if (!alive) return; await wait(200); mark = null; st = r.state; btns.forEach(b => b.classList.remove('on')); busy = false; enable(); if (st.dir) { $('.meter').setAttribute('opacity', 1); hint(true); }
  }
  function press(e) { e.preventDefault(); if (busy || st.ready || !st.dir || holding) return; idle = 0; holding = true; hint(false); enable(); }
  function release() { if (!holding) return; holding = false; if (!st.ready) { enable(); hint(true); } }
  async function blast() {
    holding = false; busy = true; hint(false); enable(); blow.style.visibility = 'hidden'; sfx('dragon');
    const said = say('s10-count'); for (const [n, ms] of [['3', COUNT[0]], ['2', COUNT[1]], ['1', COUNT[2]]]) { cnt.textContent = n; cnt.classList.remove('go'); void cnt.getBoundingClientRect(); cnt.classList.add('go'); sfx('tick'); shake += 0.7; await wait(ms); if (!alive) return; }
    cnt.textContent = '발사!'; cnt.classList.add('go2'); cnt.classList.remove('go'); void cnt.getBoundingClientRect(); cnt.classList.add('go'); sfx('launch'); $('.meter').setAttribute('opacity', 0); mark = [['down', 108, NZ - 62, -48], [0, -108, NZ - 62, 60], 0];
    await tween(800, q => { thrust = 0.4 + 0.6 * q; shake = 2 + 3 * q; }); mark = null; if (!alive) return;
    let roar = 0; await tween(6400, q => { alt = SPACE * (q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2); shake = 5 * (1 - q) ** 1.5; if (q > 0.4 && !roar) { roar = 1; sfx('launch'); cnt.textContent = ''; } thrust = q < 0.8 ? 1 : 1 - 0.8 * (q - 0.8) / 0.2; });
    alt = SPACE; shake = 0; thrust = 0.2; await said; if (!alive) return; sfx('open'); $('.win').querySelector('image').setAttribute('href', img('hero-cheer')); await say('s10-win'); await wait(700); if (alive) onWin();
  }
  // 로켓에 먼저 폴짝: 발사대로 달려가 창문 자리로 쏙
  async function board() {
    place(); actor.run(); await tween(1500, q => { hero.x = 60 + 212 * q; place(); }); if (!alive) return; sfx('jump'); const a = { ...hero };
    await tween(900, q => { hero.x = a.x + (RX - a.x) * q; hero.y = a.y + (WY + HH * 0.2 - a.y) * q - Math.sin(Math.PI * q) * 70; hero.s = 1 - 0.55 * Math.max(0, q - 0.45) / 0.55; actor.hop(Math.min(0.8, q)); place(); });
    if (!alive) return; $('.ride').style.display = 'none'; actor.stop(); $('.win').setAttribute('opacity', 1); aboard = true; sfx('thud'); await tween(300, q => { squash = 0.05 * Math.sin(Math.PI * q); }); squash = 0;
  }
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  blow.addEventListener('pointerdown', press); $('.rk').addEventListener('pointerdown', press); window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release); blow.addEventListener('contextmenu', e => e.preventDefault());
  blow.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); }); blow.addEventListener('keyup', release);
  enable(); raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s10-intro'), wait(12000)]), board()]).then(() => { if (alive) { busy = false; enable(); } });      // 설명이 끝나야 고를 수 있음
  const timer = setInterval(() => { if (busy || holding || st.ready) return; if (++idle >= 14) { idle = 0; if (st.dir) hint(true); talk(st.dir ? 's10-fill' : 's10-hint'); } }, 1000);
  return { destroy() { alive = false; actor.stop(); cancelAnimationFrame(raf); clearInterval(timer); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); el.innerHTML = ''; } };
}
