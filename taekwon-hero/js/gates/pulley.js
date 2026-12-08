// 스테이지 3 관문: 무거운 탑 문을 줄로 올리기. 도르래 하나로는 안 되고, 움직도르래를 걸면 힘이 반으로
import { pulleyForce, pulleyPull } from '../science.js';

export const DOOR_LOAD = 100;   // 문 무게(힘 단위)
export const HERO_MAX = 60;     // 태권 번개가 당길 수 있는 힘
export const PULL_T = 3.2;      // 움직도르래를 걸고 끝까지 올리는 데 꾹 누르는 시간

export function initPulley() { return { movable: false, door: 0, rope: 0, won: false }; }

// action: {type:'attach'} 움직도르래 걸기, {type:'pull', dt} 당기기
export function reducePulley(state, action) {
  if (state.won) return { state, result: 'ignored', force: 0 };
  if (action.type === 'attach') {
    if (state.movable) return { state, result: 'ignored', force: 0 };
    return { state: { ...state, movable: true }, result: 'attached', force: 0 };
  }
  if (action.type !== 'pull') return { state, result: 'ignored', force: 0 };
  const force = pulleyForce(DOOR_LOAD, state.movable);
  if (force > HERO_MAX) return { state, result: 'stuck', force };
  const door = Math.min(1, state.door + action.dt / PULL_T);
  const rope = pulleyPull(door, state.movable);                 // 줄은 문이 올라간 만큼의 두 배
  const won = door >= 1;
  return { state: { ...state, door, rope, won }, result: won ? 'win' : 'up', force };
}

// 화면 (SVG 800x450)
const DOOR = { x: 322, w: 156, top: 196, bot: 400, rise: 130 };
const FIX = { x: 474, y: 54 };            // 고정도르래 바퀴 가운데
const ANCHOR = { x: 362, y: 28 };          // 움직도르래 쓸 때 줄 한쪽을 묶는 고리
const HANDS = { x: 628, y: 300 };
const SHELF = { x: 120, y: 318 };
const tween = (ms, step) => new Promise(done => {
  const t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / ms); step(k); k < 1 ? requestAnimationFrame(f) : done(); };
  requestAnimationFrame(f);
});
const wait = ms => new Promise(r => setTimeout(r, ms));

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initPulley(), holding = false, stuckT = 0, told = 0, busy = false, alive = true, idle = 0, last = 0, raf = 0;
  el.innerHTML = `
  <div class="gate pulley">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="탑 문 올리기 관문">
      <image href="${img('bg-3')}" x="0" y="0" width="800" height="400" preserveAspectRatio="xMidYMax slice"/>
      <rect x="0" y="400" width="800" height="50" fill="#5aa846"/><rect x="0" y="408" width="800" height="42" fill="#7a5230"/>
      <rect x="236" y="40" width="328" height="360" fill="#a3a5b4" stroke="#2b2d3a" stroke-width="4"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(r => `<path d="M236 ${80 + r * 40} h328" stroke="#7f8192" stroke-width="3"/>` + [0, 1, 2, 3, 4].map(k => `<path d="M${256 + k * 70 + (r % 2) * 35} ${40 + r * 40} v40" stroke="#7f8192" stroke-width="3"/>`).join('')).join('')}
      <g class="door-clip"><clipPath id="pc-door"><rect x="${DOOR.x}" y="${DOOR.top - 6}" width="${DOOR.w}" height="${DOOR.bot - DOOR.top + 6}"/></clipPath>
        <rect x="${DOOR.x}" y="${DOOR.top - 6}" width="${DOOR.w}" height="${DOOR.bot - DOOR.top + 6}" fill="#2a1c12"/>
        <image class="door" clip-path="url(#pc-door)" href="${img('tower-door')}" x="${DOOR.x}" y="${DOOR.top}" width="${DOOR.w}" height="${DOOR.bot - DOOR.top}"/></g>
      <image href="${img('arch')}" x="${DOOR.x - 42}" y="${DOOR.top - 52}" width="${DOOR.w + 84}" height="${DOOR.bot - DOOR.top + 56}"/>
      <rect x="250" y="6" width="380" height="20" rx="4" fill="#9c6a3a" stroke="#3a2410" stroke-width="4"/>
      <rect x="610" y="6" width="20" height="394" fill="#9c6a3a" stroke="#3a2410" stroke-width="4"/>
      <circle cx="${ANCHOR.x}" cy="${ANCHOR.y + 6}" r="8" fill="none" stroke="#5b5d6b" stroke-width="5"/>
      <path class="rope" fill="none" stroke="#3a2410" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d=""/>
      <path class="rope2" fill="none" stroke="#d9a35b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d=""/>
      <image href="${img('pulley-fixed')}" x="${FIX.x - 32}" y="${FIX.y - 54}" width="64" height="82"/>
      <g class="mov"><image class="mov-img" href="${img('pulley-move')}" x="-30" y="-40" width="60" height="81"/></g>
      <circle class="mov-hit" cx="${SHELF.x}" cy="${SHELF.y}" r="88" fill="transparent"/>
      <g class="mov-hint" opacity="0"><circle class="ring" cx="${SHELF.x}" cy="${SHELF.y}" r="52" fill="none" stroke="#ffd23f" stroke-width="6"/><text x="${SHELF.x}" y="${SHELF.y - 64}" text-anchor="middle" class="tap-t">톡!</text></g>
      <rect x="${SHELF.x - 50}" y="${SHELF.y + 42}" width="100" height="14" rx="5" fill="#9c6a3a" stroke="#3a2410" stroke-width="3"/>
      <image class="coil" href="${img('rope')}" x="${HANDS.x - 30}" y="370" width="80" height="44" opacity="0"/>
      <g class="hero-g"><image class="hero-img" href="${img('hero-stand')}" x="-46" y="-150" width="92" height="150"/></g>
      <g transform="translate(712 120)">
        <text x="0" y="-12" text-anchor="middle" class="gauge-t">힘</text>
        <rect x="-22" y="0" width="44" height="200" rx="10" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
        <rect class="force" x="-16" y="194" width="32" height="0" rx="6" fill="#3fb37f"/>
        <path d="M-32 ${200 - HERO_MAX * 1.6} h64" stroke="#1f2a5c" stroke-width="4" stroke-dasharray="7 5"/>
        <text x="0" y="230" text-anchor="middle" class="gauge-s">내 힘</text>
      </g>
      <text class="count" x="130" y="120" text-anchor="middle"></text>
    </svg>
    <button class="push-btn pull-btn" type="button">당겨!</button>
  </div>`;
  const $ = s => el.querySelector(s);
  const heroG = $('.hero-g'), heroImg = $('.hero-img'), mov = $('.mov'), btn = $('.pull-btn');
  let movAt = { x: SHELF.x, y: SHELF.y }, heroAt = { x: 664, y: 400 }, tilt = 0, shake = 0;

  const doorTop = () => DOOR.top - DOOR.rise * st.door;
  function render(now = 0) {
    const ring = { x: 400, y: doorTop() + 22 };
    if (st.movable) movAt = { x: ring.x, y: ring.y - 48 };
    mov.setAttribute('transform', `translate(${movAt.x} ${movAt.y})`);
    $('.door').setAttribute('y', doorTop());
    const handY = HANDS.y + (holding ? 10 : 0);
    let d;
    if (!st.movable) d = `M${ring.x} ${ring.y} L${FIX.x - 26} ${FIX.y} A26 26 0 0 1 ${FIX.x + 26} ${FIX.y} L${HANDS.x} ${handY}`;
    else d = `M${ANCHOR.x} ${ANCHOR.y + 12} L${movAt.x - 25} ${movAt.y - 10} A25 25 0 0 0 ${movAt.x + 25} ${movAt.y - 10} L${FIX.x - 26} ${FIX.y} A26 26 0 0 1 ${FIX.x + 26} ${FIX.y} L${HANDS.x} ${handY}`;
    $('.rope').setAttribute('d', d); $('.rope2').setAttribute('d', d);
    const sh = shake ? Math.sin(now / 30) * 3 * shake : 0;
    heroG.setAttribute('transform', `translate(${heroAt.x + sh} ${heroAt.y}) rotate(${tilt})`);
    $('.coil').setAttribute('opacity', st.rope > 0.05 ? 1 : 0);
    $('.coil').setAttribute('transform', `translate(${HANDS.x + 10} 400) scale(${0.6 + st.rope * 0.5}) translate(${-HANDS.x - 10} -400)`);
    const doorN = Math.round(st.door * 4), ropeN = Math.round(st.rope * 4);
    $('.count').textContent = st.movable || st.door > 0 ? `문 ${doorN}칸 · 줄 ${ropeN}칸` : '';
  }
  function setForce(f) {
    const h = Math.min(200, f * 1.6) - 6;
    const r = $('.force'); r.setAttribute('height', Math.max(0, h)); r.setAttribute('y', 194 - Math.max(0, h));
    r.setAttribute('fill', f > HERO_MAX ? '#e24b4a' : '#3fb37f');
  }

  async function onStuckFirst() {
    told++;
    await say('s3-fail');
    if (!alive || st.movable) return;
    await wait(200);
    $('.mov-hint').setAttribute('opacity', 1);
    say('s3-hint');
  }

  function frame(now) {
    if (!alive) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (holding && !busy) {
      const r = reducePulley(st, { type: 'pull', dt });
      setForce(r.force);
      if (r.result === 'stuck') {
        shake = 1; tilt = -8; stuckT += dt;
        if (stuckT > 1.0 && told === 0) onStuckFirst();
      } else if (r.result === 'up' || r.result === 'win') {
        shake = 0; tilt = -12; st = r.state;
        if (Math.random() < dt * 3) sfx('creak');
        if (r.result === 'win') finish();
      }
    } else { shake = 0; tilt = 0; }
    render(now);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  async function attach() {
    if (busy || st.movable) return;
    busy = true; idle = 0;
    $('.mov-hint').setAttribute('opacity', 0);
    const from = { ...movAt }, ring = { x: 400, y: doorTop() + 22 - 48 };
    await tween(700, k => { movAt = { x: from.x + (ring.x - from.x) * k, y: from.y + (ring.y - from.y) * k - Math.sin(Math.PI * k) * 120 }; render(); });
    st = reducePulley(st, { type: 'attach' }).state;
    sfx('stick'); render();
    busy = false;
  }

  async function finish() {
    busy = true; holding = false; btn.disabled = true; btn.textContent = '번쩍!';
    sfx('open');
    const said = say('s3-win');
    heroImg.setAttribute('href', img('hero-cheer'));
    await wait(900);
    heroImg.setAttribute('href', img('hero-run1'));
    const from = { ...heroAt };
    await tween(1300, k => { heroAt = { x: from.x + (400 - from.x) * k, y: 400 }; render(); });
    heroImg.setAttribute('href', img('hero-cheer'));
    await Promise.all([said, wait(600)]);      // 설명이 끝난 다음에 화면 전환
    await wait(400);
    if (alive) onWin();
  }

  const press = e => { e.preventDefault(); if (busy || st.won) return; holding = true; idle = 0; heroImg.setAttribute('href', img('hero-stand')); };
  const release = () => { holding = false; stuckT = 0; setForce(0); };
  btn.addEventListener('pointerdown', press);
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) btn.addEventListener(ev, release);
  mov.addEventListener('click', attach); $('.mov-hint').addEventListener('click', attach); $('.mov-hit').addEventListener('click', attach);   // 작은 화면에서도 누르기 쉽게 넓은 판정
  mov.style.cursor = 'pointer';
  render();
  busy = true;                                          // 처음 설명이 끝나야 당기기 시작
  Promise.race([say('s3-intro'), wait(9000)]).then(() => { if (alive) busy = false; });
  const timer = setInterval(() => { if (busy || st.won || holding) return; if (++idle === 12) { say(st.movable ? 's3-intro' : 's3-hint'); if (!st.movable) $('.mov-hint').setAttribute('opacity', 1); idle = 0; } }, 1000);
  return { destroy() { alive = false; cancelAnimationFrame(raf); clearInterval(timer); el.innerHTML = ''; } };
}
