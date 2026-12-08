// 스테이지 5 관문: 철문에 자물쇠 3개. 판마다 물건을 톡 하면 자석 장갑이 날아가서 대 봄.
// 쇠는 착 붙고(쇠 열쇠는 자물쇠로, 나머지 쇠는 바구니로), 나무, 고무, 연필은 안 붙음.
// 동전, 알루미늄 캔, 금색(놋쇠) 열쇠는 반짝이는 금속이지만 쇠가 아니라서 안 붙음(헷갈리는 물건).

export const ITEMS = {
  'key-iron': { iron: true }, nail: { iron: true }, 'can-tin': { iron: true }, clip: { iron: true },
  'key-wood': { iron: false }, ball: { iron: false }, pencil: { iron: false },
  coin: { iron: false, trick: true }, 'can-alu': { iron: false, trick: true }, 'key-gold': { iron: false, trick: true },
};
export const LEVELS = [
  ['key-wood', 'key-iron', 'ball'],
  ['coin', 'key-iron', 'can-alu', 'nail'],
  ['key-gold', 'can-tin', 'pencil', 'key-iron', 'clip'],
];

function load(level) {
  const n = LEVELS[level].length;
  return { level, found: Array(n).fill(false), tried: Array(n).fill(false), done: false, won: false };
}
export function initMagnet() { return load(0); }

// action: {type:'tap', i} 물건 대 보기, {type:'next'} 다음 판
// result: nope 안 붙음 | trick 반짝이 금속인데 안 붙음(처음 한 번) | stick 쇠(바구니로) | key 쇠 열쇠(쇠가 더 남음) | level 판 끝 | win 승리 | ignored
export function reduceMagnet(state, action) {
  if (action.type === 'next') {
    if (!state.done || state.won) return { state, result: 'ignored' };
    return { state: load(state.level + 1), result: 'next' };
  }
  const items = LEVELS[state.level], name = items[action.i];
  if (action.type !== 'tap' || state.done || state.won || !name || state.found[action.i]) return { state, result: 'ignored' };
  const it = ITEMS[name];
  const tried = state.tried.slice(); const first = !tried[action.i]; tried[action.i] = true;
  if (!it.iron) return { state: { ...state, tried }, result: it.trick && first ? 'trick' : 'nope' };
  const found = state.found.slice(); found[action.i] = true;
  const all = items.every((n, k) => !ITEMS[n].iron || found[k]);
  const done = all, won = all && state.level === LEVELS.length - 1;
  return { state: { ...state, tried, found, done, won }, result: won ? 'win' : done ? 'level' : name === 'key-iron' ? 'key' : 'stick' };
}

// ---------- 화면 (SVG 800x450) ----------
const DOOR = { x: 548, y: 150, w: 230, h: 213 };
const LOCK_Y = [0.3, 0.52, 0.74].map(k => DOOR.y + DOOR.h * k);
const LOCK_X = DOOR.x + DOOR.w / 2;
const TABLE_Y = 300, HOME = { x: 290, y: 95 }, BASKET = { x: 95, y: 395 };
const wait = ms => new Promise(r => setTimeout(r, ms));
const W_OF = { 'key-iron': 100, 'key-wood': 100, 'key-gold': 100, pencil: 110, clip: 80, nail: 66, ball: 58, coin: 58, 'can-alu': 44, 'can-tin': 62 };

export function mount(el, { say: speak, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  // 기다리는 대사는 소리가 안 나는 상황(아이패드 소리 잠김 등)에서도 영영 멈추지 않게 최대 9초
  const say = k => Promise.race([speak(k), wait(9000)]);
  let st = initMagnet(), alive = true, busy = false, idle = 0, basketN = 0;
  el.innerHTML = `
  <div class="gate magnet">
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="자석 장갑 관문">
      <image href="${img('bg-5')}" x="0" y="0" width="800" height="450" preserveAspectRatio="xMidYMid slice"/>
      <rect x="0" y="0" width="800" height="450" fill="#0b0820" opacity="0.4"/>
      <rect x="0" y="395" width="800" height="55" fill="#4a4d61"/><rect x="0" y="395" width="800" height="6" fill="#a3a7bd"/>
      <image class="door" href="${img('iron-door')}" x="${DOOR.x}" y="${DOOR.y}" width="${DOOR.w}" height="${DOOR.h + 32}" preserveAspectRatio="xMidYMax meet"/>
      <g class="locks">${LOCK_Y.map((y, k) => `<circle cx="${LOCK_X}" cy="${y}" r="34" fill="#fff3b0" opacity=".35"/><image class="lk" data-k="${k}" href="${img('lock')}" x="${LOCK_X - 32}" y="${y - 36}" width="64" height="70"/>`).join('')}</g>
      <rect x="30" y="${TABLE_Y}" width="500" height="18" rx="6" fill="#8a5a2b" stroke="#3a2410" stroke-width="4"/>
      <rect x="50" y="${TABLE_Y + 18}" width="14" height="77" fill="#6b4422"/><rect x="496" y="${TABLE_Y + 18}" width="14" height="77" fill="#6b4422"/>
      <image href="${img('basket')}" x="${BASKET.x - 60}" y="${BASKET.y - 70}" width="120" height="76"/>
      <g class="heap"></g>
      <g class="items"></g>
      <g class="fly"></g>
      <g class="glove-g" transform="translate(${HOME.x} ${HOME.y})"><circle class="glow" r="46" fill="#ff5a5a" opacity="0.18"/><image href="${img('glove')}" x="-40" y="-40" width="80" height="82"/></g>
      <g class="hint" opacity="0"><circle class="ring" r="44" fill="none" stroke="#ffd23f" stroke-width="6"/><text class="tap-t" y="-52" text-anchor="middle">톡!</text></g>
      <g class="hero-g" transform="translate(${DOOR.x - 30} 420)"><image class="hero-img" href="${img('hero-stand')}" x="-36" y="-118" width="72" height="118"/></g>
      <text class="lv" x="280" y="40" text-anchor="middle"></text>
    </svg>
  </div>`;
  const $ = s => el.querySelector(s);
  const glove = $('.glove-g');
  let gp = { ...HOME };
  // 장갑(과 붙은 물건)을 부드럽게 옮김
  function moveGlove(to, ms, carry) {
    const from = { ...gp }, t0 = performance.now();
    return new Promise(done => {
      const f = now => {
        if (!alive) return done();
        const k = Math.min(1, (now - t0) / ms), e = k * k * (3 - 2 * k);
        gp = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
        glove.setAttribute('transform', `translate(${gp.x} ${gp.y})`);
        if (carry) carry.setAttribute('transform', `translate(${gp.x} ${gp.y + 52})`);
        k < 1 ? requestAnimationFrame(f) : done();
      };
      requestAnimationFrame(f);
    });
  }
  const slots = n => Array.from({ length: n }, (_, k) => 80 + (k + 0.5) * (430 / n));
  function drawLevel() {
    const items = LEVELS[st.level], xs = slots(items.length);
    $('.items').innerHTML = items.map((n, i) => {
      const w = W_OF[n] || 70;
      return `<g class="it" data-i="${i}" transform="translate(${xs[i]} ${TABLE_Y})"><rect x="${-w / 2 - 8}" y="-80" width="${w + 16}" height="84" fill="transparent"/>
        <g class="wob"><image href="${img(n)}" x="${-w / 2}" y="-70" width="${w}" height="68" preserveAspectRatio="xMidYMax meet"/></g></g>`;
    }).join('');
    for (const g of el.querySelectorAll('.it')) g.addEventListener('pointerdown', e => { e.preventDefault(); tap(+g.dataset.i); });
    $('.lv').textContent = `${st.level + 1} / ${LEVELS.length}`;
  }
  function showHint() {
    const items = LEVELS[st.level], i = items.findIndex((n, k) => ITEMS[n].iron && !st.found[k]);
    if (i < 0) return;
    $('.hint').setAttribute('transform', `translate(${slots(items.length)[i]} ${TABLE_Y - 36})`); $('.hint').setAttribute('opacity', 1);
  }

  async function tap(i) {
    if (busy || !alive) return;
    const r = reduceMagnet(st, { type: 'tap', i });
    if (r.result === 'ignored') return;
    busy = true; idle = 0; $('.hint').setAttribute('opacity', 0);
    const items = LEVELS[st.level], name = items[i], x = slots(items.length)[i];
    st = r.state;
    await moveGlove({ x, y: TABLE_Y - 110 }, 380);
    if (!alive) return;
    const node = el.querySelector(`.it[data-i="${i}"]`);
    if (r.result === 'nope' || r.result === 'trick') {
      sfx('bump');
      const wob = node.querySelector('.wob'); wob.classList.remove('nope'); void wob.getBBox(); wob.classList.add('nope');
      const said = say(r.result === 'trick' ? 's2-trick' : 's2-no');
      await moveGlove(HOME, 420);
      await said;                                   // 설명을 다 들은 다음에 다음 물건(중간에 끊기지 않게)
      if (!alive) return;
      busy = false; return;
    }
    // 쇠: 착! 물건이 장갑에 붙어 따라옴
    sfx('cling'); const yes = say('s2-yes');
    const w = W_OF[name] || 70;
    const carry = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    carry.innerHTML = `<image href="${img(name)}" x="${-w / 2}" y="-8" width="${w}" height="60" preserveAspectRatio="xMidYMin meet"/>`;
    node.style.opacity = 0; $('.fly').appendChild(carry);
    await moveGlove({ x, y: TABLE_Y - 118 }, 160, carry);
    if (name === 'key-iron') {
      await moveGlove({ x: LOCK_X - 10, y: LOCK_Y[st.level] - 60 }, 600, carry);
      if (!alive) return;
      carry.remove(); sfx('clank');
      el.querySelector(`.lk[data-k="${st.level}"]`).setAttribute('href', img('lock-open'));
      el.querySelector(`.lk[data-k="${st.level}"]`).classList.add('popped');
    } else {
      await moveGlove({ x: BASKET.x + (basketN % 3 - 1) * 22, y: BASKET.y - 120 }, 600, carry);
      if (!alive) return;
      carry.remove(); sfx('pop');
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      h.setAttribute('href', img(name)); h.setAttribute('x', BASKET.x - 30 + (basketN % 3) * 14); h.setAttribute('y', BASKET.y - 92 - Math.floor(basketN / 3) * 8);
      h.setAttribute('width', 46); h.setAttribute('height', 40); $('.heap').appendChild(h); basketN++;
    }
    await moveGlove(HOME, 450);
    await yes;                                      // "착!" 대사가 끝난 다음에 다음 말
    if (!alive) return;
    if (r.result === 'key') { await wait(300); await say('more-iron'); if (!alive) return; }
    if (r.result === 'level') {
      $('.hero-img').setAttribute('href', img('hero-cheer')); sfx('pop');
      await Promise.all([say('lock-open'), wait(1700)]); if (!alive) return;   // 다 듣고 다음 판으로
      st = reduceMagnet(st, { type: 'next' }).state;
      $('.hero-img').setAttribute('href', img('hero-stand'));
      drawLevel();
    }
    if (r.result === 'win') { await finish(); return; }
    busy = false;
  }

  async function finish() {
    await wait(600); if (!alive) return;
    sfx('open');
    $('.door').setAttribute('href', img('iron-door-open')); $('.locks').style.opacity = 0;
    const said = say('s2-win');
    await wait(900);
    $('.hero-img').setAttribute('href', img('hero-run1'));
    const g = $('.hero-g'), x0 = DOOR.x - 30, x1 = DOOR.x + DOOR.w / 2;
    const t0 = performance.now();
    await new Promise(done => { const f = now => { const k = Math.min(1, (now - t0) / 1100); g.setAttribute('transform', `translate(${x0 + (x1 - x0) * k} 420) scale(${1 - 0.35 * k})`); g.style.opacity = 1 - Math.max(0, k - 0.6) * 2.5; k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
    await Promise.all([said, wait(500)]);
    if (alive) onWin();
  }

  drawLevel();
  busy = true;                                      // 처음 설명을 다 듣고 나서 물건을 누를 수 있음
  say('s2-intro').then(() => { if (alive) busy = false; });
  const timer = setInterval(() => { if (busy || st.won) return; if (++idle === 10) { say('s2-hint'); showHint(); idle = 0; } }, 1000);
  return { destroy() { alive = false; clearInterval(timer); el.innerHTML = ''; } };
}
