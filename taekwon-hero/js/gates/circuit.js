// 스테이지 9 관문: 태권 번개가 케이블카에 먼저 타고, 끊어진 전기 길 두 군데를 물건으로 이은 뒤 스위치를 켜서 로켓섬으로 감
import { heroActor } from '../hero-svg.js';
export const THINGS = [{ id: 'spoon', label: '쇠숟가락', metal: true }, { id: 'stick', label: '나무 막대', metal: false, why: 's9-wood' }, { id: 'coin', label: '동전', metal: true }, { id: 'eraser', label: '지우개', metal: false, why: 's9-rubber' }];
const thing = id => THINGS.find(q => q.id === id);
export const initCircuit = () => ({ slots: [null, null], won: false });
export const isFull = s => s.slots.every(Boolean);
// 첫 빈자리(또는 고른 자리)에 끼움. 이미 끼운 물건은 또 못 씀
export function put(s, id, at = s.slots.indexOf(null)) { return s.won || at < 0 || s.slots[at] || !thing(id) || s.slots.includes(id) ? s : { ...s, slots: s.slots.map((q, i) => i === at ? id : q) }; }
export function takeOut(s, at) { return s.won || !s.slots[at] ? s : { ...s, slots: s.slots.map((q, i) => i === at ? null : q) }; }
// 스위치를 켬: 전기가 어디까지 가는지. stop: 막힌 자리(-1이면 끝까지)
export function switchOn(s) {
  if (s.won || !isFull(s)) return { state: s, stop: null };
  const stop = s.slots.findIndex(id => !thing(id).metal); return stop < 0 ? { state: { ...s, won: true }, stop } : { state: s, stop, why: thing(s.slots[stop]).why };
}

const wait = ms => new Promise(r => setTimeout(r, ms));
const ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const GY = 400, HH = 92, TOP = 74, GAPS = [[206, 296], [402, 492]], CX = 336, LINE = 176, FAR = 900;     // 땅, 키, 전깃줄 높이, 빈자리 둘, 케이블카 자리, 굵은 줄 높이, 로켓섬까지
const ICON = {
  spoon: '<path d="M44 34H92" stroke="#1f2a5c" stroke-width="15" stroke-linecap="round"/><ellipse cx="25" cy="34" rx="21" ry="14" fill="#dfe7f2" stroke="#1f2a5c" stroke-width="4.5"/><path d="M44 34H92" stroke="#c3cede" stroke-width="7" stroke-linecap="round"/><ellipse cx="22" cy="31" rx="10" ry="5" fill="#fff"/>',
  stick: '<rect x="5" y="24" width="90" height="20" rx="7" fill="#c98a4a" stroke="#1f2a5c" stroke-width="4.5"/><path d="M16 31H58M38 38H84" stroke="#8a5424" stroke-width="3" stroke-linecap="round"/>',
  coin: '<circle cx="50" cy="34" r="28" fill="#f0a94a" stroke="#1f2a5c" stroke-width="4.5"/><circle cx="50" cy="34" r="20" fill="none" stroke="#a8621a" stroke-width="3"/><path d="M50 21L54 30L63 31L56 37L58 46L50 41L42 46L44 37L37 31L46 30Z" fill="#fff0bd"/>',
  eraser: '<rect x="10" y="17" width="80" height="34" rx="9" fill="#ff9ab0" stroke="#1f2a5c" stroke-width="4.5"/><rect x="42" y="17" width="48" height="34" fill="#4a7be0" stroke="#1f2a5c" stroke-width="4.5"/>',
};

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initCircuit(), busy = true, alive = true, idle = 0, t = 0, last = 0, raf = 0, aboard = false, ending = false, trip = 0, reach = 0, live = false, humT = 0, closed = false;
  const hero = { x: 48, y: GY }, W0 = 90, W1 = 604;
  const waves = (y, r, fill, line, op, end = 470) => { let d = ''; for (let j = 0; y + j * r * 0.55 < end; j++) for (let x = -r * 2 * Math.ceil(420 / r / 2) + (j % 2 ? r : 0); x < 2200; x += r * 2) d += `<path d="M${x - r} ${y + j * r * 0.55 + r} a${r} ${r} 0 0 1 ${r * 2} 0 v${r} h${-r * 2} z M${x - r * 0.6} ${y + j * r * 0.55 + r} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.2} 0"/>`; return `<g fill="${fill}" stroke="${line}" stroke-width="2" opacity="${op}">${d}</g>`; };
  const G = 0.42, stars = Array.from({ length: 60 }, (_, i) => `<circle cx="${(-300 + (i * 0.618034 % 1) * 1400).toFixed(0)}" cy="${((i * 0.7548777 % 1) * 260).toFixed(0)}" r="${1.2 + i % 3 * 0.7}" fill="#fff6d0" opacity="${0.4 + (i % 4) * 0.14}"/>`).join('');
  // 전기 길: 건전지 통 위 → 전깃줄(빈자리 둘) → 큰 바퀴 → 땅으로 내려와 스위치 → 건전지 통 아래로 한 바퀴
  const segs = [`M${W0} 262V${TOP}H${GAPS[0][0]}`, `M${GAPS[0][1]} ${TOP}H${GAPS[1][0]}`, `M${GAPS[1][1]} ${TOP}H${W1}V140`, `M${W1} 212V${GY - 12}H480`, `M392 ${GY - 12}H${W0}V346`], LOOP = `M${W0} 262V${TOP}H${W1}V${GY - 12}H${W0}V346`;
  el.innerHTML = `<div class="gate sail sling circuit" style="--bg:url(${img('n-isles')}),linear-gradient(#121a56,#4a68b8 60%,#4f63c0 62%)">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="전기 길을 이어 케이블카로 로켓섬에 가는 관문">
      <defs><linearGradient id="s9sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a56"/><stop offset=".45" stop-color="#26388c"/><stop offset=".8" stop-color="#4a68b8"/><stop offset="1" stop-color="#9fbde4"/></linearGradient>
        <linearGradient id="s9au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fc8ff" stop-opacity="0"/><stop offset=".8" stop-color="#7dffd8" stop-opacity=".6"/><stop offset="1" stop-color="#7dffd8" stop-opacity="0"/></linearGradient>
        <radialGradient id="s9gl"><stop offset="0" stop-color="#ffe98a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient>
        <pattern id="s9gr" patternUnits="userSpaceOnUse" x="0" y="${GY - 55 * G}" width="${768 * G}" height="${519 * G}"><image href="${img('n-ground')}" width="${768 * G}" height="${1285 * G}" preserveAspectRatio="none"/></pattern></defs>
      <g class="back"><rect x="-400" y="-60" width="1600" height="560" fill="url(#s9sky)"/>${stars}<path class="au" d="M-400 60 C-160 10 60 120 300 66 S760 10 1200 84 V170 C860 100 620 190 320 150 S-120 130 -400 180Z" fill="url(#s9au)"/><path class="au" d="M-400 150 C-100 90 180 190 420 140 S900 110 1200 160 V236 C900 180 640 250 380 214 S-100 210 -400 250Z" fill="url(#s9au)" opacity=".7"/>
        <g class="far" opacity=".8">${[-1, 0, 1, 2].map(k => `<g transform="translate(${k % 2 ? k * 800 + 800 : k * 800} 0) scale(${k % 2 ? -1 : 1} 1)"><image href="${img('n-isles')}" x="-1" y="176" width="802" height="170" preserveAspectRatio="none"/></g>`).join('')}</g></g>
      <g class="cam">${waves(338, 26, '#6f86d8', 'rgba(255,240,190,.55)', 0.9)}
        <g class="isle"><image href="${img('n-rocket')}" x="${CX + FAR + 66}" y="118" width="470" height="442" preserveAspectRatio="none"/></g>
        <path d="M-400 ${GY - 55 * G} H648 q22 2 24 26 V760 H-400 z" fill="url(#s9gr)"/><image href="${img('n-rock2')}" x="606" y="394" width="130" height="58"/><image href="${img('n-tree')}" x="-140" y="${GY - 150}" width="215" height="150"/>${waves(424, 40, '#5a6ecb', 'rgba(255,234,165,.8)', 1, 500)}
        <image href="${img('n-post')}" x="${CX - 178}" y="${LINE - 26}" width="112" height="${GY - LINE + 28}" preserveAspectRatio="none"/><image href="${img('n-post')}" x="${W1 - 58}" y="${LINE - 48}" width="116" height="${GY - LINE + 50}" preserveAspectRatio="none"/>
        <path class="line" d="M${CX - 122} ${LINE} H${W1} L${CX + FAR + 330} ${LINE - 4}" fill="none" stroke="#0d1330" stroke-width="11"/><path d="M${CX - 122} ${LINE} H${W1} L${CX + FAR + 330} ${LINE - 4}" fill="none" stroke="#aeb9d8" stroke-width="4.5"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">${segs.map(d => `<path d="${d}" stroke="#0d1330" stroke-width="15"/>`).join('')}${segs.map(d => `<path class="cu" d="${d}" stroke="#d98a4e" stroke-width="8"/>`).join('')}</g>
        <g class="lamps">${[150, 349, 548].map(x => `<g class="lamp" transform="translate(${x} ${TOP})"><circle class="gl" cy="30" r="52" fill="url(#s9gl)" opacity="0"/><path d="M0 0V14" stroke="#0d1330" stroke-width="6"/><image class="off" href="${img('n-lamp')}" x="-19" y="8" width="38" height="65"/><image class="on" href="${img('n-lampon')}" x="-19" y="8" width="38" height="65" opacity="0"/></g>`).join('')}</g>
        <image href="${img('n-battery')}" x="${W0 - 34}" y="250" width="68" height="104"/><rect x="${W0 - 40}" y="350" width="80" height="16" rx="5" fill="#6b3d16" stroke="#0d1330" stroke-width="4"/>
        <g class="wheel" transform="translate(${W1} ${LINE})"><circle r="38" fill="#f0b63a" stroke="#0d1330" stroke-width="6"/><circle r="27" fill="#2f4aa0" stroke="#0d1330" stroke-width="4"/><path d="M0 -25V25M-25 0H25M-18 -18L18 18M18 -18L-18 18" stroke="#ffe08a" stroke-width="6"/><circle r="9" fill="#fff3c0" stroke="#0d1330" stroke-width="4"/></g>
        ${GAPS.map(([a, b], i) => `<g class="gap" data-i="${i}" transform="translate(${(a + b) / 2} ${TOP})"><rect x="-54" y="-34" width="108" height="68" rx="16" fill="rgba(13,19,48,.55)" stroke="#ffe08a" stroke-width="5" stroke-dasharray="11 9"/><text class="q" y="13" text-anchor="middle">?</text><g class="it" transform="translate(-50 -34)"></g><image href="${img('n-clamp')}" x="-66" y="-26" width="30" height="42"/><image href="${img('n-clamp')}" x="-66" y="-26" width="30" height="42" transform="scale(-1 1)"/></g>`).join('')}
        <g class="sw" transform="translate(436 ${GY - 12})"><rect x="-58" y="-9" width="116" height="24" rx="8" fill="#2b3a78" stroke="#0d1330" stroke-width="5"/><circle cx="-44" cy="-6" r="10" fill="#f0b63a" stroke="#0d1330" stroke-width="4"/><circle cx="44" cy="-6" r="10" fill="#f0b63a" stroke="#0d1330" stroke-width="4"/><g class="arm" transform="rotate(-38 -44 -8)"><path d="M-44 -8H40" stroke="#0d1330" stroke-width="15" stroke-linecap="round"/><path d="M-44 -8H40" stroke="#d98a4e" stroke-width="8" stroke-linecap="round"/><circle cx="44" cy="-8" r="13" fill="#e24b4a" stroke="#0d1330" stroke-width="5"/></g></g>
        <g class="dots"></g><g class="car-b"><image href="${img('n-pulley')}" x="-19" y="${LINE - GY - 14}" width="38" height="28"/><path d="M-60 -52V${LINE - GY + 66}M60 -52V${LINE - GY + 66}" stroke="#0d1330" stroke-width="9"/><path d="M-60 -52V${LINE - GY + 66}M60 -52V${LINE - GY + 66}" stroke="#f0b63a" stroke-width="4"/><image href="${img('n-roof')}" x="-84" y="${LINE - GY + 12}" width="168" height="64" preserveAspectRatio="none"/></g>
        <g class="ride"><g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="${-HH / 2}" y="${-HH}" width="${HH}" height="${HH}"/></g></g>
        <g class="car-f"><image href="${img('n-car')}" x="-80" y="-59" width="160" height="62" preserveAspectRatio="none"/></g>
        <g class="zap" opacity="0"><path d="M-8 -30L-20 2H-6L-14 30L20 -6H4L14 -30Z" fill="#ffe04a" stroke="#1f2a5c" stroke-width="5" stroke-linejoin="round"/></g>
      </g>
      <g class="tap" opacity="0" pointer-events="none"><circle class="ring" r="32" fill="none" stroke="#ff8a3d" stroke-width="7"/><text y="8" text-anchor="middle" class="tap-t">톡!</text></g>
    </svg>
    <div class="side"><div class="shelf four" role="group" aria-label="끼울 물건 고르기">${THINGS.map(s => `<button class="item-btn" type="button" data-id="${s.id}" aria-label="${s.label}" disabled><svg viewBox="0 0 100 68" aria-hidden="true">${ICON[s.id]}</svg><span>${s.label}</span></button>`).join('')}</div>
    <button class="push-btn blow" type="button" disabled>스위치 켜기!</button></div></div>`;
  const $ = s => el.querySelector(s), NS = 'http://www.w3.org/2000/svg', actor = heroActor($('.hero-img'), img), hg = $('.hero-g');
  const btns = [...el.querySelectorAll('.item-btn')], go = $('.blow'), gaps = [...el.querySelectorAll('.gap')], lamps = [...el.querySelectorAll('.lamp')];
  const loopP = document.createElementNS(NS, 'path'); loopP.setAttribute('d', LOOP); const LEN = loopP.getTotalLength(), up = 262 - TOP, at = x => up + x - W0;       // 전기 길 길이로 잰 자리
  const dots = Array.from({ length: 34 }, () => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 7); c.setAttribute('fill', '#ffe04a'); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 2.5); c.setAttribute('opacity', 0); $('.dots').append(c); return c; });
  const enable = () => { const ready = !busy && !st.won; btns.forEach(b => { const used = st.slots.includes(b.dataset.id); b.disabled = !ready || used || isFull(st); b.classList.toggle('picked', used); }); go.disabled = !ready || !isFull(st); go.classList.toggle('pulse', ready && isFull(st)); };
  const tween = (ms, step) => new Promise(done => { const t0 = performance.now(); const f = n => { if (!alive) return done(); const q = Math.min(1, (n - t0) / ms); step(q); q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  const place = () => hg.setAttribute('transform', `translate(${hero.x} ${hero.y})`);
  const hint = (x, y) => { const g = $('.tap'); g.setAttribute('opacity', x === undefined ? 0 : 1); if (x !== undefined) g.setAttribute('transform', `translate(${x} ${y})`); };
  function show() { gaps.forEach((q, i) => { const id = st.slots[i]; q.querySelector('.it').innerHTML = id ? ICON[id] : ''; q.querySelector('.q').style.display = id ? 'none' : ''; q.classList.toggle('full', !!id); }); }
  const arm = on => { closed = on; $('.arm').setAttribute('transform', `rotate(${on ? 0 : -38} -44 -8)`); };

  function draw(dt) {
    const cam = Math.max(0, trip * FAR + 150 * trip * trip); $('.cam').setAttribute('transform', `translate(${-cam.toFixed(1)} 0)`); $('.far').setAttribute('transform', `translate(${(-cam * 0.16).toFixed(1)} 0)`);
    el.querySelectorAll('.au').forEach((p, i) => p.setAttribute('transform', `translate(${(Math.sin(t * 0.25 + i * 2) * 60).toFixed(1)} ${(Math.sin(t * 0.4 + i) * 8).toFixed(1)})`));
    const x = CX + FAR * trip, bob = aboard ? Math.sin(t * 1.7) * 1.6 : 0, sway = Math.sin(t * 1.3) * 0.8 + (live && trip > 0 && trip < 1 ? -2.6 : 0), tr = `translate(${x.toFixed(1)} ${GY + 2}) rotate(${sway.toFixed(2)} 0 ${LINE - GY})`;
    $('.car-b').setAttribute('transform', tr); $('.car-f').setAttribute('transform', tr);
    if (aboard && !ending) { hero.x = x - sway * 2.6; hero.y = GY - 17 + bob * 0.3; place(); }
    if (live) $('.wheel').setAttribute('transform', `translate(${W1} ${LINE}) rotate(${(t * 260) % 360})`);
    // 전기 알갱이: 지금 전기가 닿은 데까지만 달림
    dots.forEach((c, i) => { const s = (i / dots.length * LEN + t * 210) % LEN; if (s > reach) { c.setAttribute('opacity', 0); return; } const p = loopP.getPointAtLength(s); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('opacity', 1); });
    lamps.forEach((l, i) => { const on = reach > at([150, 349, 548][i]); l.querySelector('.gl').setAttribute('opacity', on ? 0.75 + 0.2 * Math.sin(t * 8 + i) : 0); l.querySelector('.on').setAttribute('opacity', on ? 1 : 0); l.querySelector('.off').setAttribute('opacity', on ? 0 : 1); });
  }
  function loop(now) {
    if (!alive || !$('.cam')) return; raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    if (live && trip > 0 && trip < 1) { humT -= dt; if (humT <= 0) { humT = 1.05; sfx('hum'); } }
    draw(dt);
  }
  async function talk(key) { busy = true; enable(); await say(key); if (!alive) return; await wait(120); busy = false; enable(); }
  async function pick(id) {
    if (busy || st.won || isFull(st)) return; idle = 0; hint(); const n = put(st, id); if (n === st) return; st = n; show(); sfx('pop'); enable();
    if (isFull(st)) { await talk('s9-ready'); if (alive && !busy) hint(436, GY - 60); }
  }
  async function turnOn() {
    if (busy || st.won || !isFull(st)) return; idle = 0; hint(); const r = switchOn(st); busy = true; enable(); arm(true); sfx('flick'); await wait(120); if (!alive) return; sfx('zap');
    const end = r.stop < 0 ? LEN : at(GAPS[r.stop][0]) + 6; await tween(r.stop < 0 ? 1500 : 500 + 400 * r.stop, q => { reach = end * q; }); if (!alive) return;
    if (r.stop >= 0) {                                               // 막힌 자리에서 멈춤 → 까닭을 말하고 그 물건만 툭 빠짐
      const z = $('.zap'), gx = GAPS[r.stop][0] - 6; z.setAttribute('transform', `translate(${gx} ${TOP + 4})`); z.setAttribute('opacity', 1); gaps[r.stop].classList.add('nope'); sfx('thud'); await say(r.why); if (!alive) return;
      z.setAttribute('opacity', 0); gaps[r.stop].classList.remove('nope'); sfx('poweroff'); arm(false); reach = 0; const it = gaps[r.stop].querySelector('.it'); await tween(420, q => it.setAttribute('transform', `translate(-50 ${-34 + 190 * q * q}) rotate(${40 * q} 50 34)`)); if (!alive) return; it.setAttribute('transform', 'translate(-50 -34)');
      st = takeOut(st, r.stop); show(); busy = false; enable(); return;
    }
    st = r.state; live = true; reach = LEN; const said = say('s9-go'); actor.pose('hero-ride'); await wait(350);
    await tween(4600, q => { trip = ease(q); }); trip = 1; await said; if (!alive) return;
    ending = true; sfx('jump'); $('.car-f').after($('.ride')); const a = { ...hero }, L = { x: CX + FAR + 180, y: 118 + 442 * 0.47 };                // 로켓섬 풀밭에 폴짝
    await tween(760, q => { hero.x = a.x + (L.x - a.x) * q; hero.y = a.y + (L.y - a.y) * q - 96 * Math.sin(Math.PI * q); actor.hop(q); place(); });
    if (!alive) return; sfx('thud'); await wait(180); if (!alive) return; actor.pose('hero-cheer'); await say('s9-win'); await wait(500); if (alive) onWin();
  }
  // 케이블카에 먼저 폴짝
  async function board() {
    place(); actor.run(); await tween(1500, q => { hero.x = 48 + 176 * q; place(); }); if (!alive) return; sfx('jump'); const a = { ...hero };
    await tween(760, q => { hero.x = a.x + (CX - a.x) * q; hero.y = a.y + (GY - 17 - a.y) * q - Math.sin(Math.PI * q) * 60; actor.hop(q); place(); });
    if (!alive) return; actor.pose('hero-stand'); aboard = true; sfx('thud');
  }
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id))); go.addEventListener('click', turnOn); $('.sw').addEventListener('click', turnOn);
  gaps.forEach((q, i) => q.addEventListener('click', () => { if (busy || st.won || !st.slots[i]) return; idle = 0; hint(); st = takeOut(st, i); show(); sfx('pop'); enable(); }));     // 끼운 물건을 톡 하면 빠짐
  show(); raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s9-intro'), wait(13000)]), board()]).then(async () => { if (!alive) return; await talk('s9-hint'); });      // 설명이 끝나야 고를 수 있음
  const timer = setInterval(() => { if (busy || st.won) return; if (++idle >= 14) { idle = 0; if (isFull(st)) hint(436, GY - 60); talk(isFull(st) ? 's9-ready' : 's9-hint'); } }, 1000);
  return { destroy() { alive = false; actor.stop(); cancelAnimationFrame(raf); clearInterval(timer); el.innerHTML = ''; } };
}
