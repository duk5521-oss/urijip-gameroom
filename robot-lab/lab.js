// 로봇랩 화면: 홀로그램 랩에서 파츠를 끌어 놓거나 톡 눌러 로봇을 조립한다.
import { PARTS, BODY_IDS, MOVE_IDS, ARM_IDS } from './parts.js';
import { attach, detach, autoSlot, slotKind, launchBlock } from './assembly.js';
import { layoutRobot, robotBounds, renderRobotDOM } from './robotview.js';
import { REGIONS, REGION_ORDER, isOpen as regionOpen } from './regions.js';
import { sfx, setLoop, stopLoop } from './sound.js';

// 로봇 틀(단위: 몸통 폭 1, 가로 2.3 × 세로 2.05). 몸통 왼쪽 끝은 늘 BX에 둔다.
// 틀 안에서 바닥(홀로그램 링 가운데)은 FLOOR 높이다. 로봇 발이 바닥에 닿게 몸통 높이를 조합마다 맞춘다.
const BX = 0.65, FLOOR = 2.0;
const FLOAT = { fly: 0.22, dive: 0.12 };   // 날거나 헤엄치는 이동 파츠는 살짝 떠 있다
const SNAP_R = 0.45;   // 놓기 판정 반경 = 몸통 폭 × 0.45
const DRAG_PX = 10;    // 이만큼 움직이면 톡이 아니라 끌기
const SLOTS = ['body', 'move', 'left', 'right'];
const SHELVES = [
  { kind: 'move', title: '이동', tab: '이동', ids: MOVE_IDS },
  { kind: 'arm', title: '팔 도구', tab: '팔', ids: ARM_IDS },
  { kind: 'body', title: '몸통', tab: '몸통', ids: BODY_IDS },
];
const noop = () => {};
const sleep = ms => new Promise(r => setTimeout(r, ms));

// layoutRobot 조각 → 자리 이름(팔은 뒤집혔으면 왼팔)
const slotOf = pc => (pc.slot === 'arm' ? (pc.flip ? 'left' : 'right') : pc.slot);
// 틀 단위 좌표로 놓기
function place(el, x, y, w, h) {
  const s = el.style;
  s.left = `calc(${x} * var(--u))`;
  s.top = `calc(${y} * var(--u))`;
  if (w != null) s.width = `calc(${w} * var(--u))`;
  if (h != null) s.height = `calc(${h} * var(--u))`;
}
const mid = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
// 상자 안에 그림 비율(높이/폭)대로 들어가는 사각형
function fit(r, aspect) {
  const w = Math.min(r.width, r.height / aspect), h = w * aspect;
  return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
}
const shown = el => !!el && el.getClientRects().length > 0;

function cellHTML(id) {
  const p = PARTS[id];
  return `<button class="cell" data-part="${id}"><img src="${p.img}" alt="" draggable="false"><span class="nm">${p.name}</span><i class="q">?</i></button>`;
}
function markup(isOpen) {
  const regions = REGION_ORDER.map(id => {
    const r = REGIONS[id];
    if (!isOpen(id)) return `<button class="rg soon" data-region="${id}" aria-disabled="true"><span class="em">${r.emoji}</span><span class="tx"><span class="nm">${r.name}</span><span class="cs"><i class="lk" aria-hidden="true">🔒</i>준비 중</span></span><i class="tip" aria-hidden="true">곧 열려요!</i></button>`;
    return `<button class="rg" data-region="${id}"><span class="em">${r.emoji}</span><span class="tx"><span class="nm">${r.name}</span><span class="bx"><span class="w">${r.rewards ? '받은 파츠' : '찾은 상자'} </span><b></b></span></span><span class="star">★</span></button>`;
  }).join('');
  const shelves = SHELVES.map(s =>
    `<section class="shelf" id="shelf-${s.kind}" data-kind="${s.kind}"><h2>${s.title}</h2><div class="grid">${s.ids.map(cellHTML).join('')}</div></section>`).join('');
  return `
<div class="bg" aria-hidden="true"><div class="floor"></div><div class="beam"></div><div class="lamp"></div>
  <div class="motes">${'<i></i>'.repeat(8)}</div>
  <div class="pad"><i class="shadow"></i><i class="disc"></i><i class="ring"></i><i class="ring2"></i><i class="ring3"></i></div></div>
<div class="top"><a class="btn" id="home" href="../index.html"><span class="ic">🏠</span><span class="t">게임방</span></a><button class="btn" id="sound"><span class="ic">🔊</span><span class="t">소리</span></button><button class="btn" id="dexBtn" aria-label="도감"><span class="ic">📖</span><span class="t">도감</span></button></div>
<nav id="map" aria-label="미션 지도">${regions}</nav>
<div id="nova"><div class="orb"></div><div class="bubble"></div></div>
<section id="stage"><div id="rig"><div id="fig"><div class="bot"></div></div><div id="hits"></div>
  ${SLOTS.map(s => `<i class="sock" data-socket="${s}"></i>`).join('')}<i class="scan"></i></div></section>
${shelves}
<div id="tabs">${SHELVES.map(s => `<button class="tab" data-tab="${s.kind}">${s.tab}</button>`).join('')}</div>
<button id="go">출동!</button>`;
}

export function initLab(root, opts) {
  const { getProgress, setRobot, onPick = noop, onEquip = noop, onLaunch = noop, onNoMove = noop, onMission = noop, onSound = noop, onDex = noop } = opts;
  const hidden = opts.hidden || (() => []);   // 가졌지만 아직 소개 전이라 진열대에서 잠가 둘 파츠
  // 아이가 고를 수 있는 지역(테스트가 다른 지역도 열 수 있게 바꿀 수 있다)
  const isOpen = opts.isOpen || regionOpen;
  root.innerHTML = markup(isOpen);
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const stage = $('#stage'), rig = $('#rig'), fig = $('#fig'), bot = fig.firstElementChild, hits = $('#hits'), go = $('#go');
  const p0 = getProgress();
  // 열린 지역 중 아직 못 깬 곳부터. 다 깼으면 열린 첫 곳으로(닫힌 지역은 고를 수 없다)
  const openIds = REGION_ORDER.filter(isOpen);
  const fallback = () => openIds.find(id => !getProgress().missions[id]) || openIds[0] || 'mars';
  let region = fallback();
  let tab = 'move';
  let tries = [];       // 웃긴 장면 뒤에 "이걸 끼워 봐요" 하고 깜빡이는 이동 파츠
  let u = 100;          // 몸통 폭 1 = u px
  let drag = null;      // 끌고 있는 파츠
  let swallowClick = false, swallowTimer = 0;
  const robot = () => getProgress().robot;
  const cellOf = id => $(`.shelf .cell[data-part="${id}"]`);
  const sockOf = slot => $(`.sock[data-socket="${slot}"]`);
  const imgOf = slot => fig.querySelector(`img[data-slot="${slot}"]`);

  // ── 배치: 무대 크기에 맞춰 u와 링 위치를 정한다 ──
  function layout() {
    const R = root.getBoundingClientRect(), S = stage.getBoundingClientRect();
    if (!S.width || !S.height) return;
    u = Math.max(24, Math.min(S.width / 2.45, S.height / 2.35));
    const cx = S.left - R.left + S.width / 2;
    const fy = S.top - R.top + S.height / 2 - 1.15 * u + FLOOR * u;
    root.style.setProperty('--u', `${u}px`);
    root.style.setProperty('--cx', `${cx}px`);
    root.style.setProperty('--fy', `${fy}px`);
  }

  // ── 그리기 ──
  function renderRobot() {
    const r = robot(), pieces = layoutRobot(r), b = robotBounds(pieces);
    const mv = r.move && PARTS[r.move];
    const oy = FLOOR + 0.02 - (b.y + b.h) - ((mv && FLOAT[mv.special]) || 0);   // 몸통 위쪽 높이
    renderRobotDOM(bot, r);
    place(fig, BX + b.x, oy + b.y, b.w);
    [...bot.children].forEach((img, i) => { img.dataset.slot = slotOf(pieces[i]); });
    // 붙은 파츠를 톡 누르거나 끌어낼 자리(몸통은 못 뗀다)
    hits.replaceChildren(...pieces.filter(pc => pc.slot !== 'body').map(pc => {
      const h = document.createElement('button');
      h.className = 'piece';
      h.dataset.slot = slotOf(pc);
      h.dataset.part = pc.part;
      h.setAttribute('aria-label', `${PARTS[pc.part].name} 떼기`);
      place(h, BX + pc.x, oy + pc.y, pc.w, pc.h);
      return h;
    }));
    const body = PARTS[r.body];
    for (const s of $$('.sock')) {
      const k = s.dataset.socket;
      const [sx, sy] = k === 'body' ? [0.5, 0.5] : body.sockets[k];
      place(s, BX + sx * body.w, oy + sy * body.w * body.aspect);
    }
  }

  function refresh() {
    const p = getProgress(), r = p.robot;
    const on = new Set(SLOTS.map(s => r[s]).filter(Boolean)), later = hidden();
    if (tries.includes(r.move)) tries = [];   // 하나 끼웠으면 그만 알려 준다
    for (const c of $$('.shelf .cell')) {
      const id = c.dataset.part, own = p.owned.includes(id) && !later.includes(id);
      c.classList.toggle('locked', !own);
      c.disabled = !own;
      c.setAttribute('aria-label', own ? PARTS[id].name : '아직 못 찾은 파츠');
      c.classList.toggle('on', on.has(id));
      c.classList.toggle('try', own && tries.includes(id));
    }
    for (const b of $$('.rg:not(.soon)')) {
      const id = b.dataset.region, { boxes: list, rewards = [] } = REGIONS[id], boxes = [...list, ...rewards];   // 식당은 상자 대신 손님 보상
      const n = boxes.filter(x => p.boxes.includes(x.id)).length;
      b.querySelector('.bx b').textContent = `${n}/${boxes.length}`;
      b.classList.toggle('done', !!p.missions[id]);
      b.classList.toggle('sel', id === region);
      b.setAttribute('aria-pressed', String(id === region));
    }
    const snd = $('#sound');
    snd.querySelector('.ic').textContent = p.muted ? '🔇' : '🔊';
    snd.setAttribute('aria-pressed', String(!p.muted));
    const blocked = launchBlock(r) === 'noMove';
    go.textContent = blocked ? '이동 파츠가 필요해요' : '출동!';
    go.classList.toggle('blocked', blocked);
    setTab(tab);
    renderRobot();
  }

  function setTab(k) {
    tab = k;
    root.dataset.tab = k;
    for (const t of $$('.tab')) t.classList.toggle('sel', t.dataset.tab === k);
  }
  // 이 지역에서 통하는 이동 파츠(ids) 가운데 가진 것을 은은하게 깜빡인다. 하나를 끼우거나 다른 지역을 고르면 꺼진다
  function tryMoves(ids) {
    tries = ids;
    if (ids.length) setTab('move');   // 세로 화면은 탭이라, 깜빡이는 칸이 보이게
    refresh();
  }
  function setRegion(id) {
    if (!REGIONS[id] || !isOpen(id)) return;
    if (id !== region) tryMoves([]);
    region = id;
    for (const b of $$('.rg:not(.soon)')) {
      b.classList.toggle('sel', b.dataset.region === id);
      b.setAttribute('aria-pressed', String(b.dataset.region === id));
    }
  }

  // ── 연출 ──
  // 파츠 그림 하나를 from → to로 날린다. arc: 튕겨 나가듯 위로 휘어서
  function fly(id, from, to, o = {}) {
    const p = PARTS[id], g = new Image();
    g.src = p.img; g.alt = ''; g.className = 'flyer'; g.draggable = false;
    Object.assign(g.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    root.appendChild(g);
    const f = o.flip ? ' scaleX(-1)' : '';
    const end = to || from;
    const a = mid(from), b = mid(end), dx = b.x - a.x, dy = b.y - a.y, s = end.width / from.width;
    const frames = [{ transform: `translate(0,0) scale(1) rotate(0deg)${f}`, opacity: 1 }];
    if (o.arc) frames.push({ offset: 0.35, transform: `translate(${dx * 0.2 + o.arc}px,${Math.min(dy, 0) * 0.2 - 1.1 * u}px) scale(${(1 + s) / 2}) rotate(${o.arc > 0 ? 200 : -200}deg)${f}` });
    frames.push({ transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(${o.arc ? (o.arc > 0 ? 360 : -360) : 0}deg)${f}`, opacity: to ? 1 : 0 });
    const ms = o.ms || 320;
    return new Promise(res => {
      let done = false;
      const fin = () => { if (done) return; done = true; g.remove(); res(); };
      try { g.animate(frames, { duration: ms, easing: o.arc ? 'cubic-bezier(.3,.5,.4,1)' : 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).onfinish = fin; } catch { /* 애니메이션 없음 */ }
      setTimeout(fin, ms + 150);
    });
  }
  // 진열대 칸의 그림 자리(칸이 안 보이면 그 탭 버튼)
  function shelfRect(id) {
    const c = cellOf(id), p = PARTS[id];
    if (shown(c)) return fit(c.querySelector('img').getBoundingClientRect(), p.aspect);
    const t = $(`.tab[data-tab="${p.slot}"]`);
    return shown(t) ? fit(t.getBoundingClientRect(), p.aspect) : null;
  }
  function bump(id) {
    const c = cellOf(id);
    if (!c) return;
    c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    setTimeout(() => c.classList.remove('bump'), 450);
  }
  // 철컥: 자리에서 섬광 링이 퍼지고 로봇이 살짝 덜컹. 소리는 자리(이동·팔·몸통)와 몸통 무게에 따라 다르다
  function flash(slot) {
    const s = sockOf(slot), f = document.createElement('i');
    sfx('snap', { slot, body: robot().body });
    f.className = 'snap';
    f.style.left = s.style.left; f.style.top = s.style.top;
    rig.appendChild(f);
    setTimeout(() => f.remove(), 700);
    try { fig.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${0.03 * u}px)` }, { transform: 'translateY(0)' }], { duration: 200 }); } catch { /* 무시 */ }
  }
  // 새로 붙은 파츠가 from에서 날아와 자리에 앉는다
  function arrive(slot, from) {
    const img = imgOf(slot);
    if (!img || !from) { flash(slot); return; }
    const to = img.getBoundingClientRect();
    img.style.visibility = 'hidden';
    fly(robot()[slot], from, to, { flip: slot === 'left', ms: 220 }).then(() => {
      img.style.visibility = '';
      flash(slot);
    });
  }
  // 떨어지거나 교체된 파츠가 튕겨 날아가 진열대로 돌아간다
  function eject(id, from, flip) {
    sfx('eject');
    if (!from) { bump(id); return; }
    const to = shelfRect(id);
    const arc = to && mid(to).x < mid(from).x ? -0.4 * u : 0.4 * u;
    fly(id, from, to, { flip, arc, ms: 650 }).then(() => bump(id));
  }
  const slotRects = () => Object.fromEntries(SLOTS.map(s => [s, imgOf(s) && imgOf(s).getBoundingClientRect()]));

  // ── 조립 ──
  function commit(r) { setRobot(r); refresh(); }
  function put(r, slot, id, from) {
    const before = slotRects();
    const res = attach(r, slot, id);
    if (!res.ok) return false;
    commit(res.robot);
    if (res.ejected) eject(res.ejected, before[slot], slot === 'left');
    arrive(slot, from);
    onEquip(id, slot);
    return true;
  }
  function tapCell(c) {
    const id = c.dataset.part;
    sfx('lift');
    onPick(id);
    const from = fit(c.querySelector('img').getBoundingClientRect(), PARTS[id].aspect);
    put(robot(), autoSlot(robot(), id), id, from);
  }
  function tapPiece(h) {
    const slot = h.dataset.slot, before = slotRects();
    const res = detach(robot(), slot);
    if (!res.ok || !res.removed) return;
    commit(res.robot);
    eject(res.removed, before[slot], slot === 'left');
  }
  function launch() {
    if (launchBlock(robot())) {
      // 이동 파츠가 필요하다고 알려 준다: 버튼 흔들고 이동 자리·진열대를 반짝
      setTab('move');
      root.classList.remove('need-move'); void root.offsetWidth; root.classList.add('need-move');
      clearTimeout(launch.t);
      launch.t = setTimeout(() => root.classList.remove('need-move'), 1600);
      onNoMove();
      return;
    }
    if (!isOpen(region)) region = fallback();
    onLaunch(region);
  }
  // 준비 중인 지역을 누르면: 선택은 안 되고 살짝 통통 튕기며 "곧 열려요!"
  function tapSoon(b) {
    sfx('bump');
    for (const o of $$('.rg.wig')) if (o !== b) o.classList.remove('wig');   // 말풍선은 하나만
    b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
    clearTimeout(b._t);
    b._t = setTimeout(() => b.classList.remove('wig'), 1400);
  }

  // ── 끌어 놓기 (Pointer Events) ──
  // 손가락 위치에서 가장 가까운, 놓을 수 있는 자리(반경 안)
  function nearest(kind, x, y) {
    let best = null, bd = SNAP_R * PARTS[robot().body].w * u;
    for (const s of $$('.sock')) {
      if (slotKind(s.dataset.socket) !== kind) continue;
      const c = mid(s.getBoundingClientRect()), d = Math.hypot(c.x - x, c.y - y);
      if (d <= bd) { bd = d; best = s.dataset.socket; }
    }
    return best;
  }
  function startDrag(d) {
    const p = PARTS[d.part], g = new Image();
    g.src = p.img; g.alt = ''; g.className = 'ghost'; g.draggable = false;
    g.style.width = `${p.w * u}px`; g.style.height = `${p.w * p.aspect * u}px`;
    root.appendChild(g);
    d.ghost = g;
    root.classList.add('dragging');
    sfx('lift');
    d.hum = { gain: 1, rate: 0, hot: false };   // 끄는 동안 홀로그램 "우웅"(끄는 빠르기·맞는 자리 근처에 따라)
    for (const s of $$('.sock')) s.classList.toggle('ok', slotKind(s.dataset.socket) === p.slot && s.dataset.socket !== d.from);
    if (d.from) {
      const img = imgOf(d.from);
      if (img) img.style.visibility = 'hidden';
    } else {
      d.src.classList.add('lift');
      onPick(d.part);
    }
  }
  // 그림의 붙는 점(plug)이 손가락 끝에 오게 따라다닌다. 왼팔 자리 근처면 좌우를 뒤집어 보여 준다
  function moveGhost(d, x, y) {
    const p = PARTS[d.part], t = nearest(p.slot, x, y);
    for (const s of $$('.sock')) s.classList.toggle('hot', s.dataset.socket === t);
    const now = performance.now(), hum = d.hum;
    if (d.mt) { const sp = Math.hypot(x - d.mx, y - d.my) / Math.max(8, now - d.mt) * 1000; hum.rate += (Math.min(1, sp / 1500) - hum.rate) * 0.3; }
    d.mx = x; d.my = y; d.mt = now; hum.hot = !!t;
    setLoop('hum', hum);
    const bodyX = mid(sockOf('body').getBoundingClientRect()).x;
    const flip = p.slot === 'arm' && (t ? t === 'left' : x < bodyX);
    const w = p.w * u, h = w * p.aspect, ax = flip ? 1 - p.plug[0] : p.plug[0];
    const st = d.ghost.style;
    st.left = `${x - ax * w}px`; st.top = `${y - p.plug[1] * h}px`;
    st.transform = flip ? 'scaleX(-1)' : '';
  }
  function endDrag(d) {
    root.classList.remove('dragging');
    stopLoop('hum');
    for (const s of $$('.sock')) s.classList.remove('ok', 'hot');
    const r = d.ghost.getBoundingClientRect();
    d.ghost.remove();
    return r;
  }
  function drop(d, x, y) {
    const t = nearest(PARTS[d.part].slot, x, y);
    const from = endDrag(d);
    let r = robot();
    if (d.from) {
      if (t === d.from) { renderRobot(); arrive(t, from); return; }   // 제자리
      r = detach(r, d.from).robot;
      if (!t) { commit(r); eject(d.part, from, d.from === 'left'); return; }
    } else if (!t) {
      // 맞는 자리가 없으면 진열대로 돌아간다
      fly(d.part, from, shelfRect(d.part), { ms: 300 }).then(() => d.src.classList.remove('lift'));
      return;
    }
    if (d.src) d.src.classList.remove('lift');
    put(r, t, d.part, from);
  }
  function cancelDrag(d) {
    const from = endDrag(d);
    if (d.from) { renderRobot(); return; }
    fly(d.part, from, shelfRect(d.part), { ms: 300 }).then(() => d.src.classList.remove('lift'));
  }

  root.addEventListener('pointerdown', e => {
    if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    swallowClick = false;
    const src = e.target.closest('.shelf .cell:not(.locked), .piece');
    if (!src) return;
    drag = { pid: e.pointerId, src, part: src.dataset.part, from: src.classList.contains('piece') ? src.dataset.slot : null, x0: e.clientX, y0: e.clientY, ghost: null };
    try { src.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 등 */ }
  });
  window.addEventListener('pointermove', e => {
    const d = drag;
    if (!d || e.pointerId !== d.pid) return;
    if (!d.ghost) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_PX) return;
      startDrag(d);
    }
    e.preventDefault();
    moveGhost(d, e.clientX, e.clientY);
  }, { passive: false });
  window.addEventListener('pointerup', e => {
    const d = drag;
    if (!d || e.pointerId !== d.pid) return;
    drag = null;
    if (d.ghost) {
      // 끌기 직후 따라오는 click만 무시하고, click이 안 오면 곧 푼다
      swallowClick = true;
      clearTimeout(swallowTimer);
      swallowTimer = setTimeout(() => { swallowClick = false; }, 400);
      drop(d, e.clientX, e.clientY);
    }
  });
  window.addEventListener('pointercancel', e => {
    const d = drag;
    if (!d || e.pointerId !== d.pid) return;
    drag = null;
    if (d.ghost) cancelDrag(d);
  });

  // 톡 누르기(끌기 중의 다른 손가락 click, 끌기 직후 따라오는 click은 무시)
  root.addEventListener('click', e => {
    if (drag) return;
    if (swallowClick) { swallowClick = false; return; }
    const t = e.target.closest('button');
    if (!t) return;
    if (t.matches('.shelf .cell')) { if (!t.classList.contains('locked')) tapCell(t); }
    else if (t.matches('.piece')) tapPiece(t);
    else if (t.matches('.rg.soon')) tapSoon(t);
    else if (t.matches('.rg')) { setRegion(t.dataset.region); onMission(t.dataset.region); }
    else if (t.matches('.tab')) setTab(t.dataset.tab);
    else if (t === go) launch();
    else if (t.id === 'sound') { onSound(); refresh(); }
    else if (t.id === 'dexBtn') onDex();
  });

  // 새 파츠: 조명을 받으며 진열대에 철컥 올라간다
  async function showNewPart(id) {
    refresh();
    const c = cellOf(id);
    if (!c) return;
    setTab(PARTS[id].slot);
    c.classList.remove('fresh'); void c.offsetWidth; c.classList.add('fresh');
    await sleep(1700);
    c.classList.remove('fresh');
  }

  // 핀치 확대·길게 눌러 메뉴 막기(iOS는 user-scalable=no를 무시한다. 메뉴가 뜨면 끌기가 끊긴다)
  for (const ev of ['gesturestart', 'gesturechange']) root.addEventListener(ev, e => e.preventDefault());
  root.addEventListener('contextmenu', e => e.preventDefault());

  refresh();
  layout();
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(layout);
    ro.observe(root); ro.observe(stage);
  } else window.addEventListener('resize', layout);

  return { refresh, setRegion, showNewPart, setTab, tryMoves };
}
