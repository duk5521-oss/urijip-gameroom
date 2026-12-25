// 도감 창: 위의 탭(바다 생물·요리·우표) → 목록(찾은 것, 못 찾은 것은 검은 그림자) → 카드(움직이는 그림, 신기한 점, 다시 듣기).
// 요리 탭의 칸·카드 그림은 dexdish.js, 우표 탭은 dexstamp.js.
// 랩과 탐험이 같은 창을 쓴다. 게임을 멈추고 다시 돌리는 일은 여는 쪽(app.js)이 한다.
import { DEX, SPECIES } from './creatures.js';
import { drawSpecies, loadCreatureArt } from './creatureart.js';
import { say, hush, drain, coming } from './nova.js';
import { sfx } from './sound.js';
import { reducedMotion } from './fx.js';
import { DISH_KIND } from './dexdish.js';
import { STAMP_KIND } from './dexstamp.js';

const TWICE = 400;               // 화면이 바뀐 직후(ms)의 톡은 두 번 누른 것으로 보고 무시한다
const REACT_EVERY = 6, REACT = 1.8;   // 카드 속 생물이 재주를 보여 주는 간격과 길이(초)
const TAU = Math.PI * 2, sin = Math.sin;
const shallow = s => s.depth === '얕은 바다';
// 캔버스를 보이는 크기에 맞춘다. 크기가 없으면(안 보이면) null
function fit(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!w || !h) return null;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const ctx = cv.getContext('2d');
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx && { ctx, w, h };
}
// 상자(w × h)에 들어가는 생물 폭
function widthIn(art, id, w, h) {
  const img = art.get(SPECIES[id].img);
  return Math.min(w, h / (img ? img.height / img.width : 0.8));
}

// ── 바다 생물 탭 ──
const SEA_KIND = {
  title: '바다 생물 도감', tab: '바다 생물', load: () => loadCreatureArt(),
  cell(id) {
    const s = SPECIES[id];
    return { name: s.name, place: s.area, cls: shallow(s) ? ' shallow' : '', unknown: `아직 못 찾은 생물, ${s.area}` };
  },
  paint(ctx, w, h, id, on, art) {
    drawSpecies(ctx, id, w / 2, h / 2, widthIn(art, id, w * 0.86, h * 0.84), 1.1, { art, glow: on });
    if (on) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#02060d'; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  },
  card(id) {
    const s = SPECIES[id];
    return { name: s.name, fact: s.fact, cls: shallow(s) ? 'shallow' : '', tags: `<span class="depth"><i></i>${s.depth}</span><span class="area">📍 ${s.area}</span>` };
  },
  scene: startTank,
};
// 탭 순서. 키는 DEX의 지역 id
const KINDS = { sea: SEA_KIND, kitchen: DISH_KIND, town: STAMP_KIND };

// root: 빈 칸(#dex). getProgress().dex: 찾은 생물·만든 음식 id. nextFrame(cb): 없으면 requestAnimationFrame(테스트용)
export function createDex(root, { getProgress, nextFrame = cb => requestAnimationFrame(cb) }) {
  let finish = null, shut = null;   // 닫힐 때 부를 함수, open이 돌려준 약속
  let kind = 'sea', ids = [], tank = null, watch = null, still = 0, home = null;
  const arts = {};   // 탭마다 불러 둔 그림

  // ── 카드 읽어 주기 ──
  // 노바가 하던 말이 있으면 끝까지 듣고 나서 읽는다. 하던 말(줄 선 말)이 바로 이 카드의 대사면(방금 찍은 생물)
  // 새로 말하지 않고 그 대사에 맞춰 글만 강조한다. again: [다시 듣기]는 (따라가던 대사가 있으면 그 뒤에) 늘 새로 읽는다
  // 카드를 닫으면 카드가 시킨 대사(mine)만 멈춘다
  let turn = 0, mine = false;
  const mark = now => { for (const c of ['waiting', 'telling']) root.classList.toggle(c, c === now); };   // 기다리는 중 / 읽는 중
  async function tell(id, again) {
    quiet();
    const my = turn, key = `dex.${id}`, line = coming(key);
    mark('waiting');
    if (line) {
      await line.begins;
      if (my !== turn) return;
      mark('telling');
      await line.ends;
      if (my !== turn) return;
      if (!again) { mark(''); return; }
      mark('waiting');
    }
    await drain();
    if (my !== turn) return;
    mark('telling');
    mine = true;
    await say(key);
    if (my !== turn) return;
    mine = false;
    mark('');
  }
  function quiet() {
    turn++;
    mark('');
    if (mine) { mine = false; hush(); }
  }

  // ── 노바를 도감 위로 옮겼다가 제자리로 ──
  function takeNova() {
    const n = document.getElementById('nova');
    if (!n) return;
    home = { n, parent: n.parentNode, next: n.nextSibling };
    root.append(n);
  }
  function giveNova() {
    if (!home) return;
    const { n, parent, next } = home;
    home = null;
    parent.insertBefore(n, next && next.parentNode === parent ? next : null);
  }

  // ── 목록 ──
  function list() {
    const has = new Set(getProgress().dex), found = ids.filter(id => has.has(id)).length, all = found === ids.length;
    const v = document.createElement('div');
    v.className = `view list${all ? ' all' : ''}`;
    v.innerHTML = `
<div class="head"><button class="btn exit" aria-label="닫기"><span class="ic">✕</span><span class="t">닫기</span></button>
  <div class="tabs" role="tablist">${Object.entries(KINDS).map(([k, o]) => `<button role="tab" data-tab="${k}" aria-selected="${k === kind}">${o.tab}</button>`).join('')}</div>
  <h1><span>${KINDS[kind].title}</span><b class="count">${all ? '<i>★</i> 완성! ' : ''}${found}/${ids.length}</b></h1></div>
<div class="cells">${ids.map((id, i) => {
    const c = KINDS[kind].cell(id), on = has.has(id);
    return `<button class="cell ${on ? 'found' : 'unknown'}${c.cls}" data-id="${id}" style="--i:${i}" aria-label="${on ? c.name : c.unknown}">
  <span class="pic"><canvas aria-hidden="true"></canvas>${on ? '' : '<i class="ask">?</i>'}</span>${on || c.place ? `<span class="nm">${on ? c.name : `${c.pin || '<i>📍</i>'}${c.place}`}</span>` : ''}</button>`;
  }).join('')}</div>`;
    swap(v);
    for (const c of v.querySelectorAll('.cell')) c.addEventListener('click', () => {
      if (early()) return;
      if (c.classList.contains('found')) { card(c.dataset.id); return; }
      sfx('bump');   // 아직 못 찾음: 물음표가 통통 튄다
      c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope');
    });
    for (const b of v.querySelectorAll('[role="tab"]')) b.addEventListener('click', () => {
      if (early() || b.dataset.tab === kind) return;
      sfx('page');
      quiet();
      show(b.dataset.tab);
    });
    paintCells();
  }
  // 탭 하나를 펼친다. 그 탭의 그림이 오면 칸을 칠한다
  function show(k) {
    kind = k;
    ids = DEX[k];
    root.setAttribute('aria-label', KINDS[k].title);
    root.classList.toggle('food', k === 'kitchen');
    root.classList.toggle('album', k === 'town');
    list();
    // 그만 기다린 뒤에 늦게 온 그림이 있으면 그때 한 번 더 칠한다(닫혔거나 다른 탭이면 안 한다)
    const paint = () => { if (finish && kind === k) paintCells(); };
    KINDS[k].load(paint).then(a => { arts[k] = a; paint(); });
  }
  // 칸 그림은 한 번만 그린다(크기가 바뀌면 다시). 그림을 다 불러오기 전에는 비워 둔다
  function paintCells() {
    const art = arts[kind];
    if (!art) return;
    for (const c of root.querySelectorAll('.cell')) {
      const f = fit(c.querySelector('canvas')), id = c.dataset.id;
      if (!f) continue;
      const { ctx, w, h } = f, on = c.classList.contains('found');
      ctx.clearRect(0, 0, w, h);
      KINDS[kind].paint(ctx, w, h, id, on, art);
    }
  }

  // ── 카드 ──
  function card(id) {
    const s = KINDS[kind].card(id), v = document.createElement('div');
    v.className = `view dcard ${s.cls}`;
    v.innerHTML = `
<button class="btn exit" aria-label="목록으로"><i class="arrow"></i><span class="t">목록</span></button>
<button class="tank" aria-label="${s.name} 만져 보기"><canvas aria-hidden="true"></canvas><i class="frame"></i></button>
<div class="info">
  <p class="tags">${s.tags}</p>
  <h1>${s.name}</h1>
  <p class="fact">${s.fact}</p>
  <button class="again"><i class="wave" aria-hidden="true"><b></b><b></b><b></b></i>다시 듣기</button>
</div>`;
    sfx('page');
    swap(v);
    tank = KINDS[kind].scene(v.querySelector('canvas'), id, () => arts[kind], nextFrame, fit);
    v.querySelector('.tank').addEventListener('click', () => tank && tank.poke());
    v.querySelector('.again').addEventListener('click', () => { if (!early()) tell(id, true); });
    tell(id);
  }

  // ── 화면 갈아 끼우기 ──
  const early = () => performance.now() - still < TWICE;
  function clear() {
    if (tank) { tank.stop(); tank = null; }
    for (const cv of root.querySelectorAll('canvas')) cv.width = cv.height = 0;   // 캔버스 메모리를 바로 돌려준다(아이패드)
    root.querySelector('.view')?.remove();
  }
  function swap(v) {
    clear();
    root.prepend(v);
    still = performance.now();
    v.querySelector('.exit').addEventListener('click', () => {
      if (early()) return;
      sfx('ui');
      if (v.classList.contains('dcard')) { quiet(); list(); } else { close(); swallow(); }
    });
  }
  // [닫기]를 톡톡 두 번 누르면 두 번째 톡이 밑에 있던 단추([랩으로], 🏠)에 떨어진다. 닫은 직후의 톡은 삼킨다
  function swallow() {
    const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
    window.addEventListener('click', eat, true);
    setTimeout(() => window.removeEventListener('click', eat, true), TWICE);
  }

  // 도감을 연다(그 지역 탭부터. 도감이 없는 곳이면 바다 생물). 닫힐 때 끝나는 약속을 돌려준다(이미 열려 있으면 그 약속)
  function open(regionId = 'sea') {
    if (finish) return shut;
    shut = new Promise(res => { finish = res; });
    root.hidden = false;
    sfx('page');
    takeNova();
    show(KINDS[regionId] ? regionId : 'sea');
    if (window.ResizeObserver) { watch = new ResizeObserver(paintCells); watch.observe(root); }
    return shut;
  }
  function close() {
    if (!finish) return;
    const done = finish;
    finish = null;
    quiet();
    if (watch) { watch.disconnect(); watch = null; }
    giveNova();
    clear();
    for (const o of Object.values(KINDS)) o.drop?.();   // 담아 둔 그림도 비운다
    root.hidden = true;
    done();
  }

  for (const ev of ['gesturestart', 'gesturechange', 'contextmenu']) root.addEventListener(ev, e => e.preventDefault());
  return { open, close, isOpen: () => !!finish };
}

// ── 카드 그림: 물결치는 물속에서 생물이 떠다닌다. 가끔(또는 만지면) 재주를 보여 준다 ──
const WATER = {
  shallow: { top: '#5fe3e6', mid: '#1794b8', low: '#0b4f7d', sand: '#d9c48a', ray: 0.07, line: 0.42 },
  deep: { top: '#1d5c9c', mid: '#0d2f63', low: '#050f26', sand: '#24406a', ray: 0.045, line: 0.14 },
};
function startTank(cv, id, getArt, nextFrame) {
  const s = SPECIES[id], c = WATER[shallow(s) ? 'shallow' : 'deep'], calm = reducedMotion() ? 1 / 3 : 1;
  let alive = true, last = 0, t = 0, trick = -2, size = '', bg = null, floor = null, ray = null;   // trick: 재주 진행(초). 음수면 쉬는 중

  function water(ctx, w, h) {
    if (size !== `${w}x${h}`) {
      size = `${w}x${h}`;
      bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, c.top); bg.addColorStop(0.45, c.mid); bg.addColorStop(1, c.low);
      ray = ctx.createLinearGradient(0, 0, 0, h * 0.92);
      ray.addColorStop(0, '#b8f4ff'); ray.addColorStop(1, '#b8f4ff00');
      floor = ctx.createLinearGradient(0, h * 0.84, 0, h);
      floor.addColorStop(0, c.sand); floor.addColorStop(1, c.low);
    }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    // 위에서 비치는 빛줄기: 겹쳐 그려 가장자리를 부드럽게, 아래로 갈수록 옅게(ray 색)
    ctx.fillStyle = ray;
    for (let i = 0; i < 4; i++) {
      const x = w * (0.12 + i * 0.27 + 0.04 * sin(t * 0.35 + i * 2)), lean = w * (0.1 + 0.03 * sin(t * 0.27 + i));
      ctx.globalAlpha = c.ray * (0.6 + 0.4 * sin(t * 0.6 + i * 1.7));
      for (let k = 1; k <= 5; k++) {
        const b = w * (0.012 + 0.004 * (i % 2)) * k;
        ctx.beginPath(); ctx.moveTo(x - b, 0); ctx.lineTo(x + b, 0); ctx.lineTo(x + b * 2.6 - lean, h); ctx.lineTo(x - b * 2.6 - lean, h); ctx.fill();
      }
    }
    // 물결: 굵었다 가늘어지는 빛 띠
    ctx.fillStyle = '#c8f6ff';
    for (let j = 0; j < 8; j++) {
      const y = h * (0.05 + j * 0.105), a = h * (0.013 - j * 0.0008), v = (j % 2 ? 1 : -1) * (0.55 + j * 0.05), n = 40;
      const at = u => y + a * (sin(u * 9 + t * v + j * 1.9) + 0.55 * sin(u * 21 - t * 0.8 + j));
      const thick = u => h * 0.007 * Math.max(0, 0.25 + sin(u * 10 - t * v * 1.4 + j * 2.6));
      ctx.globalAlpha = c.line * (1 - j * 0.1);
      ctx.beginPath(); ctx.moveTo(0, at(0));
      for (let k = 1; k <= n; k++) ctx.lineTo(k / n * w, at(k / n) - thick(k / n));
      for (let k = n; k >= 0; k--) ctx.lineTo(k / n * w, at(k / n) + thick(k / n));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    // 바닥 모래 언덕
    ctx.fillStyle = floor; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(0, h * 0.92); ctx.bezierCurveTo(w * 0.3, h * 0.84, w * 0.55, h * 0.97, w, h * 0.88); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // 얕은 바다는 거품이 오르고, 깊은 바다는 눈 같은 알갱이가 내린다. front: 생물 앞에 그릴 것
  function specks(ctx, w, h, front) {
    const m = Math.min(w, h), up = shallow(s);
    for (let i = front ? 0 : 1; i < 26; i += 2) {
      const k = (i * 0.618) % 1, p = (t * (0.035 + 0.04 * k) * calm + i * 0.377) % 1;
      const x = w * ((i * 0.271 + 0.05) % 1) + sin(t * 0.8 + i) * m * 0.015, y = h * (up ? 1.05 - p * 1.1 : p * 1.1 - 0.05);
      ctx.globalAlpha = (front ? 0.75 : 0.4) * Math.min(1, 6 * p * (1 - p));
      ctx.beginPath(); ctx.arc(x, y, m * (up ? 0.007 + 0.013 * k : 0.002 + 0.004 * k), 0, TAU);
      if (up) { ctx.strokeStyle = '#e8fdff'; ctx.lineWidth = Math.max(1, m * 0.003); ctx.stroke(); } else { ctx.fillStyle = '#bfe4ff'; ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function creature(ctx, w, h) {
    const art = getArt();
    if (!art) return;   // 아직 불러오는 중
    const p = trick > 0 ? trick / REACT : 0, k = sin(p * Math.PI);
    const o = { art, react: p, strips: 40, rot: (0.05 * sin(t * 0.5) + 0.03 * sin(t * 0.83)) * calm };
    if (id === 'octopus') o.show = 1 - Math.min(1, k * 1.5);                        // 바위 색으로 변했다가 돌아온다
    else if (id === 'tubeworm') o.hide = Math.min(1, k * 1.6);                      // 관 속으로 쏙
    else if (id === 'turtle' && calm === 1) o.rot -= p * p * (3 - 2 * p) * TAU;    // 한 바퀴
    const x = w * (0.5 + 0.035 * calm * sin(t * 0.43)), y = h * (0.49 + 0.03 * calm * sin(t * 0.71));
    const wide = widthIn(art, id, w * 0.8, h * 0.76);
    ctx.fillStyle = 'rgba(0,8,24,.3)';   // 바닥 그림자
    ctx.beginPath(); ctx.ellipse(x, h * 0.93, wide * 0.36, h * 0.022, 0, 0, TAU); ctx.fill();
    drawSpecies(ctx, id, x, y, wide * (1 + 0.04 * k), t, o);
  }

  function frame(ts) {
    if (!alive) return;
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; t += dt; trick += dt;
    if (trick > REACT) trick = -REACT_EVERY;
    const f = fit(cv);
    if (f) {
      try { water(f.ctx, f.w, f.h); specks(f.ctx, f.w, f.h, false); creature(f.ctx, f.w, f.h); specks(f.ctx, f.w, f.h, true); }
      catch (err) { console.error(err); return; }   // 그림이 고장 나도 글과 목소리는 그대로
    }
    nextFrame(frame);
  }
  nextFrame(frame);
  return {
    stop() { alive = false; },
    poke() { if (trick <= 0) { trick = 0.001; sfx('pop'); } },
  };
}
