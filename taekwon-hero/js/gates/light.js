// 스테이지 4 관문: 위에서 내려다본 동굴 바닥. 거울을 톡톡 돌려 등불 빛을 보석에 맞히면 돌문이 열림(3판)
import { heroActor } from '../hero-svg.js';
import { fitScene } from './fit.js';
import { wideGround, backdrop, WIDE } from './scenery.js';
// 빛은 곧게 가고, 거울에 부딪히면 들어온 각과 같은 각으로 튕긴다.

export const ORIENT = ['/', '|', '\\', '—'];   // 톡 할 때마다 다음으로(45도씩)
const eq = (a, b) => a[0] === b[0] && a[1] === b[1];

// 방향 [dx, dy] (화면 기준, 아래가 +y)
export function reflect(o, [dx, dy]) {
  const z = v => v || 0;   // -0 없애기
  if (o === 0) return [z(-dy), z(-dx)];             // '/'
  if (o === 2) return [dy, dx];                     // '\'
  if (o === 1) return dx ? [-dx, dy] : [dx, dy];   // '|': 옆에서 오면 되돌아감
  return dy ? [dx, -dy] : [dx, dy];                 // '—': 위아래에서 오면 되돌아감
}

// 판: 7칸 x 5칸. start는 처음 방향, sol은 정답 방향
export const LEVELS = [
  { cols: 7, rows: 5, src: { c: 0, r: 2, d: [1, 0] }, gem: { c: 3, r: 0 }, rocks: [],
    mirrors: [{ c: 3, r: 2, start: 2, sol: 0 }] },
  { cols: 7, rows: 5, src: { c: 0, r: 1, d: [1, 0] }, gem: { c: 1, r: 3 }, rocks: [],
    mirrors: [{ c: 4, r: 1, start: 1, sol: 2 }, { c: 4, r: 3, start: 2, sol: 0 }] },
  { cols: 7, rows: 5, src: { c: 0, r: 4, d: [1, 0] }, gem: { c: 5, r: 4 }, rocks: [{ c: 3, r: 4 }, { c: 6, r: 1 }],
    mirrors: [{ c: 2, r: 4, start: 1, sol: 0 }, { c: 2, r: 1, start: 3, sol: 0 }, { c: 5, r: 1, start: 0, sol: 2 }] },
];

// 빛 따라가기. pts: 칸 좌표로 꺾이는 점들, hit: gem | rock | wall | source | loop, lit: 빛을 꺾은 거울 번호
export function traceBeam(lv, dirs) {
  let pos = [lv.src.c, lv.src.r], d = lv.src.d;
  const pts = [[...pos]], lit = [], seen = new Set();
  for (let n = 0; n < 200; n++) {
    const key = `${pos}|${d}`;
    if (seen.has(key)) return { pts, hit: 'loop', lit };
    seen.add(key);
    const nx = [pos[0] + d[0], pos[1] + d[1]];
    if (nx[0] < 0 || nx[1] < 0 || nx[0] >= lv.cols || nx[1] >= lv.rows) { pts.push([pos[0] + d[0] / 2, pos[1] + d[1] / 2]); return { pts, hit: 'wall', lit }; }
    if (lv.rocks.some(k => eq([k.c, k.r], nx))) { pts.push([nx[0] - d[0] * 0.3, nx[1] - d[1] * 0.3]); return { pts, hit: 'rock', lit }; }
    if (eq([lv.gem.c, lv.gem.r], nx)) { pts.push(nx); return { pts, hit: 'gem', lit }; }
    if (eq([lv.src.c, lv.src.r], nx)) { pts.push(nx); return { pts, hit: 'source', lit }; }
    const mi = lv.mirrors.findIndex(m => eq([m.c, m.r], nx));
    pos = nx;
    if (mi >= 0) {
      const nd = reflect(dirs[mi], d);
      if (!eq(nd, d)) { pts.push([...nx]); if (!lit.includes(mi)) lit.push(mi); }
      d = nd;
    }
  }
  return { pts, hit: 'loop', lit };
}

function load(level) {
  const lv = LEVELS[level];
  return { level, dirs: lv.mirrors.map(m => m.start), spin: lv.mirrors.map(() => 0), taps: 0, done: false, won: false };
}
export function initLight() { return load(0); }

// action: {type:'tap', i} 거울 돌리기, {type:'next'} 다음 판
export function reduceLight(state, action) {
  if (action.type === 'next') {
    if (!state.done || state.won) return { state, result: 'ignored' };
    return { state: load(state.level + 1), result: 'next' };
  }
  const lv = LEVELS[state.level];
  if (action.type !== 'tap' || state.done || state.won || !lv.mirrors[action.i]) return { state, result: 'ignored' };
  const dirs = state.dirs.slice(), spin = state.spin.slice();
  dirs[action.i] = (dirs[action.i] + 1) % 4; spin[action.i]++;
  const trace = traceBeam(lv, dirs);
  const done = trace.hit === 'gem', won = done && state.level === LEVELS.length - 1;
  return { state: { ...state, dirs, spin, taps: state.taps + 1, done, won }, result: won ? 'win' : done ? 'level' : 'turn', trace };
}

// ---------- 화면 (SVG 800x450) ----------
const CELL = 62, BX = 150, BY = 70;   // 판 왼쪽 위
const cx = c => BX + (c + 0.5) * CELL, cy = r => BY + (r + 0.5) * CELL;
const DOOR = { x: 632, y: 150, w: 150, h: 145 * 1.55 };
const wait = ms => new Promise(r => setTimeout(r, ms));

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initLight(), alive = true, busy = false, idle = 0, missSaid = false, beamOn = 0;
  const W = 7 * CELL, H = 5 * CELL;
  el.innerHTML = `
  <div class="gate light" style="--bg:url(${img('bgt-4')})">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="거울 돌리기 관문">
      ${backdrop(img, 4, 440)}
      <rect x="${WIDE.x0}" y="${WIDE.y0}" width="${WIDE.x1 - WIDE.x0}" height="${WIDE.y1 - WIDE.y0}" fill="#0b0820" opacity="0.45"/>${wideGround(img, 'cave', 426)}
      <rect x="${BX - 14}" y="${BY - 14}" width="${W + 28}" height="${H + 28}" rx="18" fill="#2a2445" stroke="#0f0b22" stroke-width="5"/>
      ${Array.from({ length: 35 }, (_, k) => { const c = k % 7, r = Math.floor(k / 7); return `<rect x="${BX + c * CELL + 2}" y="${BY + r * CELL + 2}" width="${CELL - 4}" height="${CELL - 4}" rx="8" fill="${(c + r) % 2 ? '#4a4270' : '#544b7d'}"/>`; }).join('')}
      <g class="pieces"></g>
      <g class="beam" style="mix-blend-mode:screen"><polyline class="b0" fill="none" stroke="#fff59d" stroke-opacity=".25" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline class="b1" fill="none" stroke="#fff59d" stroke-opacity=".55" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline class="b2" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g class="mirrors"></g>
      <g class="hint" opacity="0"><circle class="ring" r="36" fill="none" stroke="#ffd23f" stroke-width="6"/><text class="tap-t" y="-44" text-anchor="middle">톡!</text></g>
      <image class="door" href="${img('cave-door')}" x="${DOOR.x}" y="${DOOR.y}" width="${DOOR.w}" height="${DOOR.h}" preserveAspectRatio="xMidYMax meet"/>
      <g class="sockets">${[0, 1, 2].map(k => `<g transform="translate(${DOOR.x + 35 + k * 40} ${DOOR.y - 22})"><circle r="15" fill="#1d1933" stroke="#8f88c4" stroke-width="3"/><image class="sock" data-k="${k}" href="${img('gem')}" x="-17" y="-18" width="34" height="36" opacity="0"/></g>`).join('')}</g>
      <g class="hero-g" transform="translate(${DOOR.x - 40} 430)"><image class="hero-img" href="${img('hero-stand')}" x="-40" y="-130" width="80" height="130"/></g>
      <text class="lv" x="${BX + W / 2}" y="${BY - 24}" text-anchor="middle"></text>
    </svg>
  </div>`;
  fitScene(el);
  const $ = s => el.querySelector(s);
  const heroImg = $('.hero-img'), actor = heroActor(heroImg, img);

  function drawLevel() {
    const lv = LEVELS[st.level];
    turns.length = 0;
    $('.pieces').innerHTML =
      lv.rocks.map(k => `<image href="${img('rock-top')}" x="${cx(k.c) - 28}" y="${cy(k.r) - 28}" width="56" height="56"/>`).join('') +
      `<g class="gem-g" style="transform-box:fill-box;transform-origin:center"><circle class="gem-glow" cx="${cx(lv.gem.c)}" cy="${cy(lv.gem.r)}" r="34" fill="#ffd54f" opacity="0"/>
        <image href="${img('gem')}" x="${cx(lv.gem.c) - 27}" y="${cy(lv.gem.r) - 29}" width="54" height="58"/></g>` +
      `<image href="${img('lantern')}" x="${cx(lv.src.c) - 17}" y="${cy(lv.src.r) - 30}" width="34" height="60"/>`;
    $('.mirrors').innerHTML = lv.mirrors.map((m, i) => `<g class="mir" data-i="${i}" transform="translate(${cx(m.c)} ${cy(m.r)})">
        <circle r="31" fill="transparent"/><g class="spin" style="transform:rotate(${-45 * (st.dirs[i] + 1)}deg)"><image href="${img('mirror-top')}" x="-29" y="-26" width="58" height="53"/></g></g>`).join('');
    for (const g of el.querySelectorAll('.mir')) g.addEventListener('pointerdown', e => { e.preventDefault(); tap(+g.dataset.i); });
    $('.lv').textContent = `${st.level + 1} / ${LEVELS.length}`;
    drawBeam(traceBeam(lv, st.dirs));
  }
  function drawBeam(t) {
    const p = t.pts.map(([c, r]) => `${cx(c)},${cy(r)}`).join(' ');
    for (const k of ['.b0', '.b1', '.b2']) $(k).setAttribute('points', p);
    const beam = $('.beam'); beam.style.transition = 'none'; beam.style.opacity = 0;
    clearTimeout(beamOn); beamOn = setTimeout(() => { beam.style.transition = 'opacity .25s'; beam.style.opacity = 1; }, 230);   // 거울이 다 돈 다음 빛이 켜짐
  }
  // 아직 안 맞은 거울 중 첫째에 반지 표시
  function showHint() {
    const lv = LEVELS[st.level], i = lv.mirrors.findIndex((m, k) => st.dirs[k] !== m.sol);
    if (i < 0) return;
    $('.hint').setAttribute('transform', `translate(${cx(lv.mirrors[i].c)} ${cy(lv.mirrors[i].r)})`); $('.hint').setAttribute('opacity', 1);
  }

  async function tap(i) {
    if (busy || !alive) return;
    const r = reduceLight(st, { type: 'tap', i });
    if (r.result === 'ignored') return;
    st = r.state; idle = 0; $('.hint').setAttribute('opacity', 0);
    sfx('clink');
    spinTo(i);
    drawBeam(r.trace);
    if (r.result === 'turn') {
      if (st.taps > LEVELS[st.level].mirrors.length * 2 + 1 && !missSaid) { missSaid = true; say('s4-miss'); showHint(); }
      return;
    }
    busy = true;
    await wait(450); if (!alive) return;
    sfx('beam');
    const glow = $('.gem-glow');
    glow.style.transition = 'opacity .3s'; glow.setAttribute('opacity', 0.85); $('.gem-g').classList.add('lit');
    actor.pose('hero-cheer');
    const sock = el.querySelector(`.sock[data-k="${st.level}"]`); sock.style.transition = 'opacity .4s'; sock.setAttribute('opacity', 1);
    if (r.result === 'level') {
      sfx('pop');
      await wait(1500); if (!alive) return;
      st = reduceLight(st, { type: 'next' }).state; missSaid = false;
      actor.pose('hero-stand');
      drawLevel(); busy = false;
      return;
    }
    await finish();
  }
  // 거울은 늘 한 방향(왼쪽으로)으로 45도씩 돈다: 누적 회전
  const turns = [];
  function spinTo(i) {
    turns[i] = (turns[i] ?? -45 * (LEVELS[st.level].mirrors[i].start + 1)) - 45;
    const s = el.querySelector(`.mir[data-i="${i}"] .spin`);
    s.style.transition = 'transform .22s ease-out'; s.style.transform = `rotate(${turns[i]}deg)`;
  }

  async function finish() {
    await wait(700); if (!alive) return;
    sfx('open');
    $('.door').setAttribute('href', img('cave-door-open'));
    const said = say('s4-win');
    await wait(900);
    actor.run();
    const g = $('.hero-g'), x0 = DOOR.x - 40, x1 = DOOR.x + DOOR.w / 2;
    const t0 = performance.now();
    await new Promise(done => { const f = now => { const k = Math.min(1, (now - t0) / 1100); g.setAttribute('transform', `translate(${x0 + (x1 - x0) * k} 430) scale(${1 - 0.35 * k})`); g.style.opacity = 1 - Math.max(0, k - 0.6) * 2.5; k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
    await Promise.all([said, wait(500)]);
    if (alive) onWin();
  }

  drawLevel();
  say('s4-intro');
  const timer = setInterval(() => { if (busy || st.won) return; if (++idle === 10) { say('s4-hint'); showHint(); idle = 0; } }, 1000);
  return { destroy() { alive = false; clearInterval(timer); clearTimeout(beamOn); el.innerHTML = ''; } };
}
