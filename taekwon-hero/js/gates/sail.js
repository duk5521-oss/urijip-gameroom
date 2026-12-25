// 스테이지 6 관문: 태권 번개가 돛 없는 배에 먼저 타고, 배 위에서 돛을 골라 끌어 올린 뒤 바람을 막게 돌려서 출발
import { heroActor } from '../hero-svg.js';
export const SAILS = [{ id: 'small', label: '손수건', im: 'w-sail-small' }, { id: 'net', label: '큰 그물', im: 'w-sail-net' }, { id: 'big', label: '넓은 돛', im: 'w-sail-flat' }];
// 돛이 바람을 막는 만큼 밀림. 넓은 돛은 45도씩 돎(0: 바람과 나란히, 2: 바람을 정면으로 막음)
export const pushOf = (id, turn) => id === 'small' ? 0.24 : id === 'net' ? 0.05 : id === 'big' ? Math.max(0.04, Math.abs(Math.sin(turn * Math.PI / 4)) ** 2) : 0;
export const initSail = () => ({ sail: null, turn: 0, won: false });
export function reduceSail(state, action) {
  const no = { state, result: 'ignored', say: [], win: false };
  if (state.won) return no;
  if (action.type === 'pick') return SAILS.some(s => s.id === action.id) ? { state: { ...state, sail: action.id, turn: 0 }, result: 'pick', say: [], win: false } : no;
  if (action.type === 'turn') return state.sail === 'big' ? { state: { ...state, turn: (state.turn + 1) % 4 }, result: 'turn', say: [], win: false } : no;
  if (action.type !== 'blow' || !state.sail) return no;
  if (state.sail !== 'big') return { state, result: state.sail, say: [`s6-${state.sail}`], win: false };
  const t = state.turn;
  if (t === 2) return { state: { ...state, won: true }, result: 'win', say: ['s6-win'], win: true };
  return { state, result: t === 0 ? 'side' : 'half', say: [t === 0 ? 's6-side' : 's6-half'], win: false };
}

const wait = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, step) => new Promise(done => { const t0 = performance.now(); const f = n => { const k = Math.min(1, (n - t0) / ms); step(k); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
const ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const HOME = 330, WATER = 352, HOLD = 1.25;      // 배 처음 자리, 물 높이, 이만큼 누르면 결과가 나옴(초)
const BOAT = { w: 200, h: 176, mast: 0.56 };

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initSail(), busy = true, alive = true, idle = 0, holding = false, hold = 0, wind = 0, boatX = HOME, t = 0, last = 0, raf = 0, sailing = false, turnShown = 0, puff = 0, raise = 1;
  const scale = (y, r, fill, line, op, end = 470) => { let d = ''; for (let j = 0; y + j * r * 0.55 < end; j++) for (let x = -r * 2 + (j % 2 ? r : 0); x < 800 + r * 2; x += r * 2) d += `<path d="M${x - r} ${y + j * r * 0.55 + r} a${r} ${r} 0 0 1 ${r * 2} 0 v${r} h${-r * 2} z M${x - r * 0.6} ${y + j * r * 0.55 + r} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.2} 0"/>`; return `<g fill="${fill}" stroke="${line}" stroke-width="2" opacity="${op}">${d}</g>`; };
  el.innerHTML = `<div class="gate sail" style="--bg:url(${img('w-isles')}),linear-gradient(#7fbce8,#cfe9f2 55%,#1f93a8 60%)">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="돛단배 띄우기 관문">
      <defs><linearGradient id="s6sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f97de"/><stop offset=".8" stop-color="#d6f0f6"/></linearGradient><linearGradient id="s6sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc6cf"/><stop offset="1" stop-color="#1f8aa6"/></linearGradient></defs>
      <rect x="-400" y="-300" width="1600" height="700" fill="url(#s6sky)"/>
      <image href="${img('w-cloud1')}" x="300" y="26" width="150" height="62" opacity=".9"/><image href="${img('w-cloud3')}" x="560" y="60" width="130" height="58" opacity=".8"/>
      <g opacity=".85"><image href="${img('w-isles')}" x="0" y="118" width="800" height="196" preserveAspectRatio="none"/><g transform="translate(.5 0) scale(-1 1)"><image href="${img('w-isles')}" x="0" y="118" width="800" height="196" preserveAspectRatio="none"/></g><g transform="translate(1599.5 0) scale(-1 1)"><image href="${img('w-isles')}" x="0" y="118" width="800" height="196" preserveAspectRatio="none"/></g></g>
      <rect x="-400" y="312" width="1600" height="500" fill="url(#s6sea)"/>${scale(326, 26, '#4fb7c6', 'rgba(255,250,225,.45)', 0.7)}
      <g class="goal"><image href="${img('w-rock2')}" x="690" y="296" width="130" height="78"/><image href="${img('w-pine')}" x="706" y="190" width="130" height="120"/><path d="M706 312 v-70" stroke="#6b3d16" stroke-width="6" stroke-linecap="round"/><path class="flag" d="M706 242 l44 14 l-44 14 z" fill="#e24b4a" stroke="#5a1212" stroke-width="3" stroke-linejoin="round"/></g>
      <g class="streaks" fill="none" stroke-linecap="round"></g>
      <clipPath id="s6hull"><rect x="-140" y="-30" width="280" height="90"/></clipPath>
      <g class="boat"><image href="${img('w-boat')}" x="${-BOAT.w * BOAT.mast}" y="${-BOAT.h + 34}" width="${BOAT.w}" height="${BOAT.h}"/><g class="sailg"></g><g class="ride" pointer-events="none"></g><image clip-path="url(#s6hull)" pointer-events="none" href="${img('w-boat')}" x="${-BOAT.w * BOAT.mast}" y="${-BOAT.h + 34}" width="${BOAT.w}" height="${BOAT.h}"/></g>
      <g class="front">${scale(384, 40, '#1f93aa', 'rgba(255,243,205,.75)', 1, 1100)}</g>
      <image href="${img('w-dragon')}" x="-18" y="212" width="216" height="180"/>
      <g class="hero-g" transform="translate(176 398)"><image class="hero-img" href="${img('hero-stand')}" x="-44" y="-118" width="88" height="118"/></g>
      <g class="mini" transform="translate(668 104)" opacity="0">
        <circle r="66" fill="#fffdf2" stroke="#1f2a5c" stroke-width="5"/><g class="mw" fill="none" stroke="#2f9fd0" stroke-width="5" stroke-linecap="round"></g>
        <g class="mr"><rect x="-36" y="-6" width="72" height="12" rx="6" fill="#f0a51e" stroke="#5b3a16" stroke-width="4"/></g><circle r="8" fill="#6b3d16"/>
        <text y="92" text-anchor="middle" class="mini-t">위에서 본 돛</text></g>
      <g class="tap" opacity="0"><circle class="ring" r="34" fill="none" stroke="#ff8a3d" stroke-width="7"/><text y="8" text-anchor="middle" class="tap-t">톡!</text></g>
    </svg>
    <div class="side"><div class="shelf three" role="group" aria-label="돛 고르기">${SAILS.map(s => `<button class="item-btn" type="button" data-id="${s.id}" aria-label="${s.label}" disabled><img src="${img(s.im)}" alt=""><span>${s.label}</span></button>`).join('')}</div>
    <button class="push-btn blow" type="button" disabled>바람 꾹!</button></div></div>`;
  const $ = s => el.querySelector(s), NS = 'http://www.w3.org/2000/svg', actor = heroActor($('.hero-img'), img);
  const btns = [...el.querySelectorAll('.item-btn')], blow = $('.blow');
  const streaks = Array.from({ length: 11 }, (_, i) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('stroke-width', 5 + (i % 3) * 2); p.setAttribute('stroke', i % 2 ? '#fff' : '#c9f3fa'); $('.streaks').append(p); return { p, y: 212 + i * 13, o: (i * 0.618) % 1 }; });
  const minis = [-34, -12, 12, 34].map(y => { const p = document.createElementNS(NS, 'path'); $('.mw').append(p); return { p, y }; });
  const enable = () => { const ready = !busy && !st.won; btns.forEach(b => (b.disabled = !ready)); blow.disabled = !ready || !st.sail; };

  function drawSail() {
    const g = $('.sailg'); g.innerHTML = ''; if (!st.sail) return;
    const im = document.createElementNS(NS, 'image'); g.append(im); im.setAttribute('class', 'sailim');
    im.setAttribute('preserveAspectRatio', 'none');
  }
  // 돛 모양: 나란할 때는 넓은 앞면이 다 보이고, 바람을 막게 돌수록 옆에서 본 모습이 되어 불룩해짐
  function placeSail() {
    const im = $('.sailim'); if (!im) return;
    const f = wind * (0.6 + 0.4 * Math.sin(t * 9)), top = -BOAT.h + 42;
    let n, x, y, w, h, tr = '';
    if (st.sail === 'small') { n = 'w-sail-small'; w = 74; h = 57; x = -w / 2; y = top; tr = `skewX(${-13 * f})`; }
    else if (st.sail === 'net') { n = 'w-sail-net'; w = 158; h = 122; x = -w / 2; y = top; tr = `skewX(${-4 * f})`; }
    else {
      const a = turnShown * Math.PI / 4, face = Math.abs(Math.cos(a));
      if (face < 0.4) { n = 'w-sail-big'; h = 122; w = 98 * (0.62 + 0.38 * puff); x = -8; y = top; }
      else { n = 'w-sail-flat'; w = 128 * face; h = 122; x = -w / 2 + (1 - face) * 14; y = top; tr = face > 0.95 ? `skewY(${2.2 * f})` : `skewX(${-9 * f})`; }
    }
    if (im.getAttribute('href') !== img(n)) im.setAttribute('href', img(n));
    for (const [k, v] of Object.entries({ x, y: 0, width: w, height: h })) im.setAttribute(k, v);
    im.setAttribute('transform', `translate(0 ${y + (1 - raise) * 112}) scale(1 ${Math.max(0.06, raise)}) ${tr}`);   // raise: 돛을 줄로 끌어 올리는 중
  }
  function drawWind() {
    const sx = boatX, block = st.sail === 'big' ? pushOf('big', turnShown) : 0;
    for (const s of streaks) {
      const q = (t * 0.75 + s.o) % 1, x0 = 178, x = x0 + q * 640, y = s.y, len = 78;
      let op = wind * Math.min(1, q * 6) * Math.min(1, (1 - q) * 4) * 0.95, d;
      const inSail = y > 214 && y < 342, small = st.sail === 'small' && y > 214 && y < 268;
      if (((block > 0.3 && inSail && (block > 0.9 || Math.round(y) % 2)) || small) && x > sx - 14) {        // 돛에 부딪힌 바람은 막혀서 동그랗게 말림
        const over = Math.min(1, (x - sx + 14) / 90); op *= 1 - over; const X = sx - 14;
        d = `M${X - len * (1 - over)} ${y} H${X - 12} q12 0 12 -12 t-12 -10`;
      } else if (st.sail === 'big' && block < 0.3 && inSail && x > sx - 80) { const b = Math.exp(-(((x - sx) / 70) ** 2)) * (y > 278 ? 5 : -5); d = `M${x - len} ${y} Q${x - len / 2} ${y + b} ${x} ${y + b}`; }
      else d = `M${x - len} ${y} q${len / 2} ${6 * Math.sin(t * 5 + s.o * 9)} ${len} 0`;
      s.p.setAttribute('d', d); s.p.setAttribute('opacity', op);
    }
    if (st.sail === 'big') for (const m of minis) {
      const a = turnShown * Math.PI / 4, q = (t * (wind > 0.1 ? 1.1 : 0.35) + m.y * 0.013 + 1) % 1, stop = Math.abs(m.y) < 36 * Math.abs(Math.sin(a)) + 3 && Math.abs(Math.sin(a)) > 0.3 ? -12 + m.y / Math.tan(a || 1) * (Math.abs(Math.sin(a)) > 0.95 ? 0 : 1) : 56;
      const x1 = Math.min(stop, -56 + q * 112); m.p.setAttribute('d', `M${Math.max(-56, x1 - 26)} ${m.y} H${x1}`); m.p.setAttribute('opacity', 0.35 + 0.65 * wind);
    }
    $('.mr').setAttribute('transform', `rotate(${turnShown * 45})`);
  }
  function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    wind += ((holding || sailing ? 1 : 0) - wind) * Math.min(1, dt * 5);
    turnShown += (st.turnTo - turnShown || 0) * Math.min(1, dt * 9);
    puff += ((st.sail === 'big' && st.turn === 2 ? wind : 0) - puff) * Math.min(1, dt * 6);
    if (!sailing) {
      if (holding) { hold += dt; if (hold >= HOLD && !busy) result(); }
      const goal = HOME + (holding || wind > 0.3 ? pushOf(st.sail, st.turn) * 330 * ease(Math.min(1, hold / HOLD)) : 0);
      boatX += (goal - boatX) * Math.min(1, dt * (goal > boatX ? 4 : 1.8));
    }
    $('.boat').setAttribute('transform', `translate(${boatX} ${WATER + 34 + 3 * Math.sin(t * 1.9)}) rotate(${1.4 * Math.sin(t * 1.5) + 4 * puff})`);
    $('.flag').setAttribute('transform', `translate(706 256) skewY(${7 * Math.sin(t * 5)}) translate(-706 -256)`);
    placeSail(); drawWind();
  }
  st.turnTo = 0;
  const set = s => { const to = s.sail === st.sail ? st.turnTo + (s.turn !== st.turn ? 1 : 0) : 0; if (s.sail !== st.sail) turnShown = 0; st = { ...s, turnTo: to }; };
  async function talk(key) { busy = true; enable(); await say(key); if (!alive) return; await wait(150); busy = false; enable(); }
  function hint(on) { const g = $('.tap'); g.setAttribute('opacity', on ? 1 : 0); g.setAttribute('transform', `translate(${HOME} 276)`); }

  async function pick(id) {
    if (busy || st.won) return; idle = 0; set(reduceSail(st, { type: 'pick', id }).state); hold = 0; hint(false);
    btns.forEach(b => b.classList.toggle('on', b.dataset.id === id)); sfx('creak'); raise = 0; drawSail();
    $('.mini').setAttribute('opacity', 0); busy = true; enable(); actor.pose('hero-cheer');
    await tween(620, k => { raise = ease(k); }); if (!alive) return;
    sfx('flap'); actor.pose('hero-stand'); busy = false; enable(); blow.classList.add('pulse');
  }
  function turn() { if (busy || holding || st.won || st.sail !== 'big') return; idle = 0; const r = reduceSail(st, { type: 'turn' }); set(r.state); sfx('creak'); hint(false); blow.classList.add('pulse'); }
  function press(e) { e.preventDefault(); if (busy || st.won || !st.sail || holding) return; idle = 0; holding = true; hold = 0; blow.classList.remove('pulse'); hint(false); sfx('whoosh'); }
  const release = () => { if (holding) { holding = false; hold = 0; } };
  async function result() {
    const r = reduceSail(st, { type: 'blow' }); if (r.result === 'ignored') return;
    if (r.win) { set(r.state); return finish(); }
    busy = true; enable();
    const said = say(r.say[0]); await wait(1100); holding = false; hold = 0;       // 결과를 잠깐 보여 준 뒤 배는 제자리로
    await said; if (!alive) return; await wait(150);
    if (st.sail === 'big') { $('.mini').setAttribute('opacity', 1); hint(true); }
    busy = false; enable();
  }
  async function finish() {
    busy = true; sailing = true; enable(); hint(false); sfx('flap');
    const said = say('s6-win'), x0 = boatX;
    await tween(1500, k => { boatX = x0 + 70 * ease(k); });
    await said; if (!alive) return; await wait(250);
    const go = say('s6-sail'); actor.pose('hero-cheer');
    const x1 = boatX; await tween(2300, k => { boatX = x1 + 560 * k * k; });
    await go; await wait(400); if (alive) onWin();
  }
  // 태권 번개가 배에 폴짝 올라탐. 그 뒤로는 배와 함께 움직임
  const SEAT = { x: -76, y: -14 };
  async function board() {
    const hg = $('.hero-g'), a = { x: 176, y: 398 };
    await wait(700); if (!alive) return; sfx('jump');
    await tween(760, k => { if (!alive) return; const bx = boatX + SEAT.x, by = WATER + 34 + SEAT.y; hg.setAttribute('transform', `translate(${a.x + (bx - a.x) * k} ${a.y + (by - a.y) * k - Math.sin(Math.PI * k) * 130})`); actor.hop(k); });
    if (!alive) return; $('.ride').append(hg); hg.setAttribute('transform', `translate(${SEAT.x} ${SEAT.y})`); actor.pose('hero-stand'); sfx('splash');
  }
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  blow.addEventListener('pointerdown', press); window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
  blow.addEventListener('contextmenu', e => e.preventDefault());
  blow.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); }); blow.addEventListener('keyup', release);
  $('.sailg').addEventListener('pointerdown', turn); $('.mini').addEventListener('pointerdown', turn); $('.tap').addEventListener('pointerdown', turn);
  raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s6-intro'), wait(9000)]), board()]).then(() => { if (alive) { busy = false; enable(); } });      // 처음 설명이 끝나야 고를 수 있음
  const timer = setInterval(() => { if (busy || holding || st.won) return; if (++idle >= 14) { idle = 0; if (st.sail === 'big' && st.turn !== 2) hint(true); talk(!st.sail ? 's6-intro' : st.sail === 'big' && st.turn === 0 && $('.mini').getAttribute('opacity') === '1' ? 's6-side' : 's6-hint'); } }, 1000);
  return { destroy() { alive = false; actor.stop(); cancelAnimationFrame(raf); clearInterval(timer); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); el.innerHTML = ''; } };
}
