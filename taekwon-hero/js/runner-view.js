// 달리기 구간 그리기와 입력. 물리는 runner.js, 화면 맞춤은 layout.js가 맡는다.
import { createRun, stepRun, HERO_X, HAZARD, WATER_Y, boltY, swingAngle } from './runner.js';
import { createRiver } from './river-view.js';
import { createTower } from './tower-view.js';
import { createCave } from './cave-view.js';
import { createCastle } from './castle-view.js';
import { createWind, SEA } from './wind-view.js';
import { createHeroAnim, slopeAt } from './hero-anim.js';
import { portBottom, drawbridgeLift, groundH } from './runner.js';

const ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
import { fitStage } from './layout.js';

const PROMPT_AHEAD = 0.9;

export function mountRun(el, course, { onEvent = () => {}, audio, img = {}, startState = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'run-canvas';
  el.append(canvas);
  const g = canvas.getContext('2d');
  let st = startState || createRun(course);
  const c = st.course;
  let fit, dpr, raf = 0, last = 0, jumpQueued = false, alive = true;
  const prompted = new Set();
  const fx = [];                 // 번개 조각 먹을 때 튀는 반짝이
  let hudBump = 0;
  let camY = 0;                  // 화면 높이: 서 있는 땅을 따라감. 점프에는 안 흔들림
  let footY = 0, visTop = 0.86;  // 마지막으로 딛은 높이, 화면에 보이는 땅선 위 높이
  const river = c.water ? createRiver(g, img) : null;
  const tower = (c.lifts?.length || c.handles?.length || c.swings?.length) ? createTower(g, img) : null;
  const cave = (c.beams?.length || c.cart) ? createCave(g, img) : null;
  const castle = (c.ceils?.length || c.chase) ? createCastle(g, img) : null;
  const wind = c.theme === 'wind' ? createWind(g, img, c) : null;
  let held = false, windSaid = {}, landed = 0;
  const hero = createHeroAnim();
  let zk = 1, zv = 0;            // 화면 멀어지기(바람섬)
  let stompT = 0, saidWood = false, portPrev = [];
  let rumbleT = 0, lookedUp = false, heroOff = null, liftSaid = false;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = el.clientWidth, h = el.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    fit = fitStage(w, h);
  }
  const onDown = e => { if (e.isPrimary !== false) { jumpQueued = true; held = true; e.preventDefault(); } };
  const onUp = e => { if (e.isPrimary !== false) held = false; };
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
  const ro = new ResizeObserver(resize); ro.observe(el);
  window.addEventListener('orientationchange', resize);
  resize();

  function frame(ts) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = 0; return; }
    const dt = last ? (ts - last) / 1000 : 0; last = ts;
    const r = stepRun(st, dt, { jump: jumpQueued, hold: held }); jumpQueued = false; st = r.state;
    for (const ev of r.events) {
      if (ev === 'jump') audio?.sfx('jump');
      if (ev === 'bump') { audio?.sfx('bump'); audio?.say('retry'); onEvent('bump', st); }
      if (ev === 'bolt') { audio?.sfx('bolt'); hudBump = 1; burst(); onEvent('bolt', st); }
      if (ev === 'gate') onEvent('gate', st);
      if (ev === 'seesaw') { audio?.sfx('bump'); if (!st.seesaw.strong) setTimeout(() => audio?.say('neol-weak'), 400); }
      if (ev === 'launch') { audio?.sfx('jump'); audio?.say('neol-ok'); }
      if (ev === 'boxbreak') { audio?.sfx('smash'); chips(c.seesaw.box); }
      if (ev === 'lever') { audio?.sfx('open'); audio?.say('bridge-ok'); }
      if (ev === 'splash') { audio?.sfx('splash'); river?.splash(st.x); wind?.splash(st.x); }
      if (ev === 'lily') { audio?.sfx('drip'); river?.ring(st.x, 0.5); river?.splash(st.x, 4, 0.35); }
      if (ev === 'raft') { audio?.sfx('drip'); river?.ring(st.x, 0.7); }
      if (ev === 'buoy') { audio?.sfx('pop'); river?.splash(st.x, 10, 0.8); }
      if (ev === 'buoystrong') audio?.say('buoy-ok');
      if (ev === 'lift') audio?.sfx('creak');
      if (ev === 'lifttop' && !liftSaid) { liftSaid = true; audio?.say('lift-ok'); }   // 처음 한 번만(둘째 승강기에선 '점프!'를 들려줌)
      if (ev === 'handle') audio?.sfx('creak');
      if (ev === 'grab') audio?.sfx('creak');
      if (ev === 'release') audio?.sfx('jump');
      if (ev === 'gateopen') { audio?.sfx('clank'); audio?.say('handle-ok'); }
      if (ev === 'bottle') audio?.sfx('pop');
      if (ev === 'fish') { audio?.sfx('drip'); const h = st.hazards.find(z => z.kind === 'fish' && z.active && z.t < 0.05); if (h) river?.splash(h.home + 0.45, 8, 0.7); }
      if (ev === 'mirror') audio?.sfx('clink');
      if (ev === 'beam') { audio?.sfx('beam'); audio?.say('beam-ok'); }
      if (ev === 'cart') audio?.sfx('cart');
      if (ev === 'boulder') { audio?.sfx('rumble'); setTimeout(() => audio?.say('boulder'), 500); rumbleT = 0.9; }
      if (ev === 'cartend') { audio?.sfx('smash'); audio?.say('cart-end'); }
      if (ev === 'boulderstop') { audio?.sfx('crash'); cave?.puff(c.cart.x1 - 0.2, 0.3, 30); }
      if (ev === 'shake') { audio?.sfx('creak'); if (!lookedUp) { lookedUp = true; audio?.say(wind ? 'cone' : 'look-up'); } }
      if (ev === 'glide') { audio?.sfx('flap'); wind?.whoosh(st.x, st.y); }
      if (ev === 'windin') audio?.sfx('whoosh');
      if (ev === 'mill') { audio?.sfx('millcreak'); wind?.whoosh(st.x, st.y); }
      if (ev === 'millout') { audio?.sfx('whoosh'); audio?.say('mill-ok'); }
      if (ev === 'drop') audio?.sfx('drop');
      if (ev === 'swoop') audio?.sfx('drop');
      if (ev === 'spiderdrop') audio?.sfx('pop');
      if (ev === 'crash') { audio?.sfx('smash'); const h = st.hazards.find(z => z.kind === 'stalactite' && z.state === 'down' && !z.puffed); if (h) { h.puffed = true; cave?.puff(h.x, h.base + 0.02, 12); wind?.dust(h.x, h.base + 0.02); } }
      castle?.event(ev, st);
      if (ev === 'cling') audio?.sfx('cling');
      if (ev === 'pad') audio?.sfx('boing');
      if (ev === 'woodbonk') { audio?.sfx('bump'); if (!saidWood) { saidWood = true; audio?.say('wood-no'); } }
      if (ev === 'portbump') audio?.sfx('clang');
      if (ev === 'knight') { audio?.sfx('stomp'); audio?.say('knight'); stompT = 0.32; setTimeout(() => audio?.say('bridge-up'), 2600); }
      if (ev === 'bridgeup') { audio?.sfx('thud'); setTimeout(() => audio?.say('safe'), 400); }
      if (ev === 'fishsplash') { const h = st.hazards.find(z => z.kind === 'fish' && z.gone && !z.splashed); if (h) { h.splashed = true; river?.splash(h.x, 8, 0.6); } }
    }
    for (const p of c.prompts) if (!prompted.has(p) && st.x > p.x - PROMPT_AHEAD) { prompted.add(p); audio?.say(p.voice); }
    // 바람 기둥을 처음 넘었을 때, 바람 속에서 망토를 안 펴고 머뭇거릴 때 한마디씩
    if (wind) {
      if (st.lastUp !== undefined && st.upI < 0 && st.onGround && !windSaid.ok && st.y > c.winds[st.lastUp].base + 0.5) { windSaid.ok = true; audio?.say('wind-ok'); }
      if (st.upI >= 0 && !st.onGround && st.glideT <= 0 && st.vy < 0) windSaid.shut = (windSaid.shut || 0) + dt; else if (st.onGround && st.upI < 0) windSaid.shut = 0;
      if (windSaid.shut > 0.8 && !windSaid.weak) { windSaid.weak = true; audio?.say('wind-weak'); }
      landed = st.onGround ? Math.max(0, landed - dt * 6) : 1;
    }
    const wasAir = hero.state.wasAir; hero.step(dt, st, slopeAt(c, st));
    if (wasAir && st.onGround && hero.state.landT > 0 && !st.cart?.on) puffs(st.x, st.y, hero.state.big ? 8 : 5);
    hudBump = Math.max(0, hudBump - dt * 3);
    if (st.onGround) footY = st.y;
    let camT = Math.max(0, footY - 0.05);                                   // 딛은 땅이 화면 아래쪽에 오게
    const head = wind ? 0.14 : 0.04, over = st.y + 0.34 > camT + visTop - head;
    if (over) camT = st.y + 0.34 - visTop + head;   // 부표, 널뛰기처럼 아주 높이 날 때만 따라 올라감
    if (wind) { const zt = st.mill ? (fit.portrait ? 0.85 : 0.66) : st.upI >= 0 && !st.onGround && st.y > 0.5 ? 0.84 : c.mills.some(m => st.x > m.x - 1.7 && st.x < m.x + 1.5) ? 0.74 : 1; zv += ((zt - zk) * 9 - zv * 6) * Math.min(dt, 0.05); zk = Math.min(1, Math.max(0.6, zk + zv * dt)); }
    camY += (camT - camY) * Math.min(1, dt * (wind ? (over ? 6 : 3.2) : 4));
    wind?.step(dt, st); river?.step(dt); cave?.step(dt); castle?.step(dt);
    if (st.knight && !st.knight.stop) { stompT -= dt; if (stompT <= 0) { audio?.sfx('stomp'); stompT = 0.32; } }
    (c.portcullis || []).forEach((p, i) => { const b = portBottom(p, st.t); if (Math.abs(p.x - st.x) < 1.6 && portPrev[i] > 0.1 && b <= 0.1) audio?.sfx('clang'); portPrev[i] = b; });
    if (st.boulder && !st.boulder.stop && st.cart?.on) { rumbleT -= dt; if (rumbleT <= 0) { audio?.sfx('rumble'); rumbleT = 0.9; } }
    for (const p of fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.plus) p.vy -= 1.2 * dt; }
    for (let i = fx.length - 1; i >= 0; i--) if (fx[i].t > 0.7) fx.splice(i, 1);
    draw();
  }

  const rrect = (x, y, w, h, r) => { if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  // 착지할 때 발밑에 살짝 이는 먼지
  function puffs(x, y, n) { for (let k = 0; k < n; k++) { const d = k % 2 ? 1 : -1; fx.push({ x: x + d * 0.03, y: y + 0.012, vx: d * (0.1 + 0.05 * k), vy: 0.1 + 0.03 * (k % 3), t: 0.15, puff: 0.018 + 0.006 * (k % 3) }); } }
  function chips(at) {
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; fx.push({ x: at.x, y: at.y, vx: Math.cos(a) * 0.4, vy: Math.sin(a) * 0.4 + 0.4, t: 0, chip: true }); }
  }
  let seen = st.got.slice();
  function burst() {
    c.bolts.forEach((b, i) => {
      if (!st.got[i] || seen[i]) return;
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * Math.PI * 2;
        fx.push({ x: b.x, y: boltY(b, st.t), vx: Math.cos(a) * 0.5, vy: Math.sin(a) * 0.5 + 0.3, t: 0 });
      }
      fx.push({ x: b.x, y: boltY(b, st.t) + 0.1, vx: 0, vy: 0.35, t: 0, plus: true });
    });
    seen = st.got.slice();
  }

  function sprite(name, x, yBottom, hUnits, unit, rot = 0) {
    const im = img[name];
    const h = hUnits * unit;
    if (im && im.complete && im.naturalWidth) {
      const w = h * im.naturalWidth / im.naturalHeight;
      g.save(); g.translate(x, yBottom - (rot ? h / 2 : 0)); if (rot) g.rotate(rot);
      g.drawImage(im, -w / 2, rot ? -h / 2 : -h, w, h); g.restore();
      return w;
    }
    return 0;   // 그림이 아직 없으면 아무것도 안 그림(빨간 네모 방지)
  }

  // 땅 색: 기본은 풀밭, 동굴은 돌바닥과 작은 수정
  const PAL = c.theme === 'castle'
    ? { d0: '#6b6f85', d1: '#4f5266', d2: '#2c2e3d', peb: ['#3c3f50', '#8d91a8'], wall: 'rgba(10,10,25,.45)', top0: '#4a4d61', top1: '#a3a7bd', bump: '#a3a7bd', deco: ['#ffcf5a', '#ff6b6b'], hill: ['#2a2c45', '#151628'], pit: '#0d0f1e' }
    : c.theme === 'cave'
    ? { d0: '#5a5280', d1: '#3d365e', d2: '#1d1933', peb: ['#2c2647', '#7a72a8'], wall: 'rgba(10,6,25,.5)', top0: '#3a3358', top1: '#8f88c4', bump: '#8f88c4', deco: ['#7fe7ff', '#d58bff'], hill: ['#3a3358', '#1d1933'], pit: '#120f22' }
    : { d0: '#a06a3a', d1: '#7d4f2a', d2: '#4e2f18', peb: ['#6b4425', '#b07c4a'], wall: 'rgba(40,20,8,.45)', top0: '#3f8a32', top1: '#5fbf45', bump: '#5fbf45', deco: ['#ffd24a', '#ff7aa8'], hill: ['#4f8f3a', '#2e5426'], pit: '#2a180c' };
  const hash = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

  // 땅 한 구간: 풀 띠, 흙, 자갈, 양옆 절벽 면
  function drawSeg(s, sx0, sx1, top, H, unit, toX) {
    if (sx1 < -20 || sx0 > canvas.width / dpr + 20) return;
    const grassH = Math.max(8, unit * 0.04);
    const dirt = g.createLinearGradient(0, top, 0, H);
    dirt.addColorStop(0, PAL.d0); dirt.addColorStop(0.3, PAL.d1); dirt.addColorStop(1, PAL.d2);
    g.fillStyle = dirt; g.fillRect(sx0, top, sx1 - sx0, H - top);
    g.save(); g.beginPath(); g.rect(sx0, top, sx1 - sx0, H - top); g.clip();
    if (c.theme === 'castle') {   // 성: 돌 벽돌 무늬
      const bh = unit * 0.11, bw = unit * 0.22;
      g.strokeStyle = 'rgba(20,20,40,.35)'; g.lineWidth = Math.max(1.5, unit * 0.004);
      for (let row = 0, y = top + grassH; y < H; row++, y += bh) {
        g.beginPath(); g.moveTo(sx0, y); g.lineTo(sx1, y); g.stroke();
        const off = (row % 2) * bw / 2, base = toX(0) % bw;
        for (let x = base + off - bw; x < sx1; x += bw) if (x > sx0) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + bh); g.stroke(); }
      }
    }
    const step = 0.09;
    for (let i = Math.floor(s.x0 / step); i < s.x1 / step; i++) {
      const x = toX(i * step), r = hash(i);
      g.fillStyle = r > 0.5 ? PAL.peb[0] : PAL.peb[1];
      g.beginPath(); g.ellipse(x + r * unit * step, top + grassH + (0.04 + r * 0.07) * unit, unit * (0.008 + r * 0.01), unit * (0.006 + r * 0.006), 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, top + (0.13 + hash(i + 9) * 0.02) * unit, unit * step + 1, unit * 0.012);
    }
    g.restore();
    // 절벽 면 그늘
    const wall = Math.max(5, unit * 0.02);
    g.fillStyle = PAL.wall; g.fillRect(sx0, top, wall, H - top); g.fillRect(sx1 - wall, top, wall, H - top);
    // 풀
    g.fillStyle = PAL.top0; g.fillRect(sx0, top, sx1 - sx0, grassH + 3);
    g.fillStyle = PAL.top1; g.fillRect(sx0, top, sx1 - sx0, grassH);
    for (let i = Math.floor(s.x0 / step); i <= s.x1 / step; i++) {
      const x = toX(i * step); if (x < sx0 || x > sx1) continue;
      const r = hash(i + 3);
      g.fillStyle = PAL.bump; g.beginPath(); g.arc(x, top + 1, unit * (0.012 + r * 0.012), Math.PI, 0); g.fill();
      if (r > 0.78) {
        g.fillStyle = r > 0.9 ? PAL.deco[0] : PAL.deco[1];
        if (c.theme === 'cave') { const cx = x + unit * 0.02, ch = unit * (0.02 + r * 0.015); g.beginPath(); g.moveTo(cx - unit * 0.007, top + 1); g.lineTo(cx, top - ch); g.lineTo(cx + unit * 0.007, top + 1); g.fill(); }
        else { g.beginPath(); g.arc(x + unit * 0.02, top - unit * 0.012, unit * 0.007, 0, 7); g.fill(); }
      }
    }
    // 가장자리 둥근 풀
    g.fillStyle = PAL.top1;
    for (const ex of [sx0, sx1]) { g.beginPath(); g.ellipse(ex, top + grassH * 0.5, grassH * 0.9, grassH * 0.6, 0, 0, 7); g.fill(); }
  }

  function drawPlatform(s, toX, yOf, unit) {
    const x0 = toX(s.x0), x1 = toX(s.x1), top = yOf(s.h), th = unit * 0.06;
    const wood = g.createLinearGradient(0, top, 0, top + th);
    wood.addColorStop(0, '#c99258'); wood.addColorStop(1, '#8a5a2e');
    g.fillStyle = wood; g.beginPath(); rrect(x0, top, x1 - x0, th, th * 0.4); g.fill();
    g.strokeStyle = '#5b3a16'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#5fbf45'; g.fillRect(x0 + 2, top - 2, x1 - x0 - 4, Math.max(6, unit * 0.018));
    g.strokeStyle = '#3f8a32'; g.lineWidth = 3;
    for (const vx of [x0 + (x1 - x0) * 0.2, x0 + (x1 - x0) * 0.7]) { g.beginPath(); g.moveTo(vx, top + th); g.quadraticCurveTo(vx + 6, top + th + unit * 0.05, vx, top + th + unit * 0.09); g.stroke(); }
  }

  // 번개 조각: 번쩍이는 빛 + 도는 반짝임 + 둥실둥실
  function drawBolt(x, y, s, t) {
    g.save(); g.translate(x, y + Math.sin(t * 3 + x * 0.01) * s * 0.08);
    const pulse = 1 + 0.12 * Math.sin(t * 7);
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.1 * pulse);
    halo.addColorStop(0, 'rgba(255,245,160,.95)'); halo.addColorStop(0.45, 'rgba(255,210,60,.45)'); halo.addColorStop(1, 'rgba(255,200,40,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(0, 0, s * 1.1 * pulse, 0, 7); g.fill();
    g.rotate(t * 1.6); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(2, s * 0.06);
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, s * 0.55); g.lineTo(0, s * 0.85 * pulse); g.stroke(); }
    g.rotate(-t * 1.6 - 0.15); g.scale(pulse, pulse);
    g.beginPath(); g.moveTo(s * 0.12, -s * 0.5); g.lineTo(-s * 0.22, s * 0.05); g.lineTo(-s * 0.02, s * 0.05); g.lineTo(-s * 0.14, s * 0.5); g.lineTo(s * 0.24, -s * 0.08); g.lineTo(s * 0.04, -s * 0.08); g.closePath();
    const bolt = g.createLinearGradient(0, -s * 0.5, 0, s * 0.5);
    bolt.addColorStop(0, '#fffbe0'); bolt.addColorStop(0.5, '#ffd84a'); bolt.addColorStop(1, '#ff9d1a');
    g.fillStyle = bolt; g.fill(); g.strokeStyle = '#b5560c'; g.lineWidth = Math.max(2, s * 0.07); g.lineJoin = 'round'; g.stroke();
    g.restore();
  }


  function plank(xa, ya, xb, yb, th, fill = '#c99258') {
    g.save(); g.translate(xa, ya); g.rotate(Math.atan2(yb - ya, xb - xa));
    const L = Math.hypot(xb - xa, yb - ya);
    g.fillStyle = fill; g.strokeStyle = '#5b3a16'; g.lineWidth = 3;
    g.beginPath(); rrect(0, -th, L, th, th * 0.4); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(91,58,22,.35)'; g.lineWidth = 2;
    for (let x = L * 0.15; x < L; x += L * 0.2) { g.beginPath(); g.moveTo(x, -th + 3); g.lineTo(x, -3); g.stroke(); }
    g.restore();
  }
  function wedge(x, yTop, yBot, w) {
    g.fillStyle = '#ffd267'; g.strokeStyle = '#1f2a5c'; g.lineWidth = 4; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - w, yBot); g.lineTo(x + w, yBot); g.lineTo(x, yTop); g.closePath(); g.fill(); g.stroke();
  }
  // 널뛰기: 받침 가운데, 밟으면 판이 뒤집히고 바위가 날아가 번개 상자를 깸
  function drawSeesaw(toX, yOf, unit) {
    const k = c.seesaw, sw = st.seesaw, mid = (k.x0 + k.x1) / 2;
    const f = sw.flipped ? ease(Math.min(1, sw.t / 0.25)) : 0;
    const hl = k.base + k.lift * (1 - f), hr = k.base + k.lift * f;
    wedge(toX(mid), yOf((hl + hr) / 2) + 2, yOf(k.base), unit * 0.06);
    plank(toX(k.x0), yOf(hl), toX(k.x1), yOf(hr), unit * 0.035);
    // 번개 상자
    if (!sw.box) {
      const bx = toX(k.box.x), by = yOf(k.box.y), bs = unit * 0.13;
      g.fillStyle = '#d9a05a'; g.strokeStyle = '#6b3d16'; g.lineWidth = 4;
      g.fillRect(bx - bs / 2, by - bs / 2, bs, bs); g.strokeRect(bx - bs / 2, by - bs / 2, bs, bs);
      g.beginPath(); g.moveTo(bx - bs / 2, by - bs / 2); g.lineTo(bx + bs / 2, by + bs / 2); g.moveTo(bx + bs / 2, by - bs / 2); g.lineTo(bx - bs / 2, by + bs / 2); g.stroke();
      drawBolt(bx, by, bs * 0.42, st.t);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(bx, by - bs / 2); g.lineTo(bx, yOf(k.box.y + 0.3)); g.stroke(); g.setLineDash([]);
    }
    // 바위: 처음엔 낮은 쪽(오른쪽) 끝. 세게 밟으면 위로 날아가 상자를 치고 뒤로 떨어짐, 약하면 살짝 들썩
    let rx = k.x1 - 0.06, ry = hr + 0.0, rot = 0;
    if (sw.flipped && sw.strong) {
      const t = sw.t;
      if (t < 0.5) { const q = t / 0.5; rx = k.x1 - 0.06 + (k.box.x - k.x1 + 0.06) * q; ry = hr + (k.box.y - 0.07 - hr) * (1 - (1 - q) ** 2); rot = q * 4; }
      else { const q = Math.min(1, (t - 0.5) / 0.8); rx = k.box.x + 0.5 * q; ry = k.box.y - 0.07 + 0.25 * q - 1.6 * q * q; rot = 4 + q * 6; }
    } else if (sw.flipped) { const q = Math.min(1, sw.t / 0.45); ry = hr + Math.sin(Math.PI * q) * 0.06; }
    if (ry > -0.5) sprite('rock', toX(rx), yOf(ry), 0.14, unit, rot);
  }
  // 지렛대 다리: 받침은 건너편, 짧은 쪽에 무거운 바위. 긴 쪽 끝을 밟으면 쿵 내려옴
  function drawBridge(toX, yOf, unit) {
    const b = c.bridge, d = st.bridge.down ? ease(Math.min(1, st.bridge.t / 0.6)) : 0;
    const rise = b.rise * (1 - d), L = b.x1 - (b.x0 - b.tip), S = 0.24;
    const hTip = b.h + rise, hShort = b.h - rise * S / L;
    wedge(toX(b.x1), yOf(b.h) + 2, yOf(b.h - 0.0) + unit * 0.06, unit * 0.045);
    plank(toX(b.x0 - b.tip), yOf(hTip), toX(b.x1 + S), yOf(hShort), unit * 0.04, '#b9824a');
    sprite('rock', toX(b.x1 + S - 0.07), yOf(hShort + 0.03), 0.17, unit);
    // 손잡이(밟는 곳) 표시
    if (!st.bridge.down) {
      const hx = toX(b.x0 - b.tip + 0.06), hy = yOf(hTip + 0.03);
      g.fillStyle = '#e24b4a'; g.strokeStyle = '#fff'; g.lineWidth = 3;
      g.beginPath(); g.arc(hx, hy, unit * 0.022 * (1 + 0.15 * Math.sin(st.t * 8)), 0, 7); g.fill(); g.stroke();
    }
  }

  // 바람섬 영웅: 풍차에서는 손이 날개 끝을 잡고 매달려 흔들림
  function drawWindHero(sx, yOf, unit) {
    const im = img['hero-hang'];
    if (!st.mill || !im?.naturalWidth) { hero.draw(g, img, sx, yOf(st.y), unit); return; }
    const k = (0.34 / 420) * unit, w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.save(); g.translate(sx, yOf(st.y + 0.33)); g.rotate(Math.cos(st.mill.a) * 0.45); g.drawImage(im, -w / 2, -h * 0.05, w, h); g.restore();
  }
  // 발밑 그림자: 높이 뛸수록 작고 옅어져서 어디에 내릴지 보임
  function heroShadow(toX, yOf, unit) {
    let top = null; for (const s of c.ground) if (st.x >= s.x0 && st.x <= s.x1) { const h = groundH(s, st.x); if (h <= st.y + 0.03 && (top === null || h > top)) top = h; }
    for (const s of c.platforms) if (st.x >= s.x0 && st.x <= s.x1 && s.h <= st.y + 0.03 && (top === null || s.h > top)) top = s.h;
    if (top === null || st.mill || st.cart?.on) return;
    const d = Math.min(1, Math.max(0, st.y - top) / 0.9), r = unit * 0.085 * (1 - 0.55 * d);
    g.globalAlpha = 0.28 * (1 - 0.7 * d); g.fillStyle = '#10204a'; g.beginPath(); g.ellipse(toX(st.x), yOf(top) + unit * 0.004, r, r * 0.22, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  }

  function draw() {
    const W = canvas.width / dpr, H = canvas.height / dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#2fa6f0'; g.fillRect(0, 0, W, H);   // 지난 화면이 남지 않게
    if (W < 40 || H < 40) return;      // 화면이 접혀 크기가 0일 때는 그리지 않음
    const { stage, zoom } = fit;
    const unit0 = stage.h / zoom, unit = unit0 * zk;                        // 바람섬에서 높이 오르면 화면이 살짝 멀어져 주변이 다 보임
    const groundY = wind && fit.portrait ? H * 0.7 : stage.y + stage.h - 0.14 * unit0 * zoom;   // 세로 화면 바람섬은 하늘을 넓게
    const chase = (st.cart?.on && st.boulder && !st.boulder.stop) || (st.knight && !st.knight.stop);
    if (heroOff === null) heroOff = HERO_X * stage.w;
    const heroTarget = chase ? Math.max(HERO_X * stage.w, Math.min(stage.w * 0.62, unit * 1.2)) : HERO_X * stage.w;
    heroOff += (heroTarget - heroOff) * Math.min(1, (chase ? 0.06 : 0.04));
    const heroSX = stage.x + heroOff;
    const toX = wx => heroSX + (wx - st.x) * unit;
    const yOf = h => groundY - (h - camY) * unit;
    visTop = groundY / unit;
    const v = { toX, yOf, unit, W, H };
    const quake = ((cave ? cave.shake(st) : 0) + (castle ? castle.shake(st) : 0)) * unit;
    g.save(); if (quake) g.translate((Math.random() - 0.5) * quake, (Math.random() - 0.5) * quake);
    // 배경: 아래끝을 땅에 맞추고, 한 장씩 좌우를 뒤집어 이어 붙임. 화면이 위로 따라가면 배경도 같이 내려감(아래끝이 늘 땅에 붙음)
    const v2 = wind && Object.assign(v, { unit0, camY, groundY, heroSX, heroOff: heroSX, horizon: groundY - 0.2 * unit + camY * 0.16 * unit });
    if (wind) wind.back(v2, st, dpr);
    else {
    const bg = img.bg;
    if (bg && bg.complete && bg.naturalWidth) {
      const s = groundY / bg.naturalHeight;
      const bw = bg.naturalWidth * s, bh = bg.naturalHeight * s, by = groundY - bh + (c.bgFixed ? 0 : camY * unit), off = -((st.x * unit * 0.3) % bw);
      if (by > 0) { g.fillStyle = '#2fa6f0'; g.fillRect(0, 0, W, by + 2); }
      const first = Math.floor(st.x * unit * 0.3 / bw);
      for (let x = off, i = first; x < W; x += bw, i++) {
        if (i % 2) { g.save(); g.translate(x + bw, by); g.scale(-1, 1); g.drawImage(bg, 0, 0, bw, bh); g.restore(); }
        else g.drawImage(bg, x, by, bw, bh);
      }
    } else { g.fillStyle = '#9fd3f5'; g.fillRect(0, 0, W, H); }
    // 구덩이 바닥(어둠) 위에 땅 구간을 덮어 그림
    if (river) river.back(v, c, st);
    else {
      const deep = g.createLinearGradient(0, groundY, 0, H);
      deep.addColorStop(0, '#2a180c'); deep.addColorStop(1, '#000');
      if (!c.bgFixed) { g.fillStyle = deep; g.fillRect(0, yOf(0), W, H - yOf(0)); }
      else {
        // 고정 배경(탑): 배경 그림 아래는 먼 산 색으로 채우고, 구덩이만 어둡게
        const hill = g.createLinearGradient(0, groundY, 0, H);
        hill.addColorStop(0, PAL.hill[0]); hill.addColorStop(1, PAL.hill[1]);
        g.fillStyle = hill; g.fillRect(0, groundY - 1, W, H - groundY + 1);
        const segs = c.ground.slice().sort((a, b) => a.x0 - b.x0);
        for (let k = 0; k + 1 < segs.length; k++) {
          const a = segs[k], b = segs[k + 1];
          if (b.x0 - a.x1 < 0.01) continue;
          const top = yOf(Math.min(a.h, b.h)) - 2, x0 = toX(a.x1), x1 = toX(b.x0);
          if (x1 < 0 || x0 > W) continue;
          const pit = g.createLinearGradient(0, top, 0, H); pit.addColorStop(0, PAL.pit); pit.addColorStop(1, '#000');
          g.fillStyle = pit; g.fillRect(x0, top, x1 - x0, H - top);
        }
      }
    }
    if (castle) castle.moat(v, c, st);
    for (const s of c.ground) drawSeg(s, toX(s.x0), toX(s.x1), yOf(s.h), H, unit, toX);
    }
    for (const s of c.platforms) drawPlatform(s, toX, yOf, unit);
    if (c.seesaw) drawSeesaw(toX, yOf, unit);
    if (c.bridge) drawBridge(toX, yOf, unit);
    if (river) { river.floats(v, c, st); river.frogs(v, c, st); river.bottles(v, c, st); }
    if (tower) { tower.baskets(v, c, st); tower.lifts(v, c, st); tower.handles(v, c, st); tower.swings(v, c, st); }
    if (cave) { cave.rails(v, c, st); cave.beams(v, c, st); cave.boulder(v, c, st); }
    if (castle) { castle.portBack(v, c, st); castle.ceils(v, c, st); castle.pads(v, c, st); castle.bridge(v, c, st); castle.knight(v, c, st); }
    // 함정
    st.hazards.forEach((h, i) => {
      const sx = toX(h.x); if (sx < -unit || sx > W + unit) return;
      g.globalAlpha = st.cleared[i] && h.x > st.x - 0.3 && h.x < st.x + 0.3 ? 0.45 : 1;
      if (wind && wind.hazard(v, st, h)) { /* 바람섬 함정 */ }
      else if (river && river.hazard(v, c, st, h, i)) { /* 강 함정 */ }
      else if (tower && tower.hazard(v, c, st, h, i)) { /* 탑 함정 */ }
      else if (cave && cave.hazard(v, c, st, h, i)) { /* 동굴 함정 */ }
      else if (h.kind === 'barrel') sprite('barrel', sx, yOf(h.base), 0.13, unit, -(h.roll || 0) / 0.065);
      else sprite('spike', sx, yOf(h.base), 0.1, unit);
      g.globalAlpha = 1;
    });
    // 관문 물체
    const gx = c.gateX + 0.32, gh = (c.ground.find(s => gx >= s.x0 && gx <= s.x1)?.h) ?? 0;
    if (c.gateSprite !== 'none') sprite(c.gateSprite || 'rock', toX(gx), yOf(gh), 0.34, unit);
    // 번개 조각
    c.bolts.forEach((b, i) => { if (!st.got[i] && !b.box && !b.bottle && !b.basket) { const sx = toX(b.x); if (sx > -unit && sx < W + unit) drawBolt(sx, yOf(b.y), unit * 0.095, st.t); } });
    // 히어로
    const bob = 0;
    const blink = st.bumpT > 0 && Math.floor(st.t * 12) % 2;
    if (cave) cave.cart(v, c, st, st.y + bob);
    if (!blink) heroShadow(toX, yOf, unit);
    if (wind && !blink) drawWindHero(heroSX, yOf, unit);
    else if (!blink) {
      const hang = st.hang !== null && st.hang !== undefined, ride = st.cart?.on && st.onGround, sw = st.swing !== null && st.swing !== undefined;
      const still = hang ? 'hero-cheer' : ride ? 'hero-stand' : undefined;
      hero.draw(g, img, heroSX, yOf(st.y) - (st.cart?.on ? unit * 0.06 : 0), unit, still ? { pose: still, still: true } : sw ? { rot: -swingAngle(st.swings[st.swing], st.t) * 0.7 } : {});
    }
    if (wind) wind.front(v2, st);
    if (river) river.front(v, c, st);
    if (cave) cave.front(v, c, st);
    if (castle) castle.front(v, c, st);
    // 반짝이 터짐 + "+1"
    for (const p of fx) {
      const a = Math.max(0, 1 - p.t / 0.7), px = toX(p.x), py = yOf(p.y);
      g.globalAlpha = a;
      if (p.plus) {
        g.font = `900 ${Math.round(unit * 0.075)}px system-ui,sans-serif`; g.textAlign = 'center';
        g.lineWidth = 6; g.strokeStyle = '#b5560c'; g.strokeText('+1', px, py); g.fillStyle = '#fff3a0'; g.fillText('+1', px, py);
      } else if (p.puff) {
        g.globalAlpha = a * 0.75; g.fillStyle = '#fff7e0'; g.beginPath(); g.arc(px, py, unit * p.puff * (0.6 + p.t * 1.6), 0, 7); g.fill();
      } else if (p.chip) {
        g.fillStyle = '#c98a4a'; g.save(); g.translate(px, py); g.rotate(p.t * 9); g.fillRect(-unit * 0.012, -unit * 0.008, unit * 0.024, unit * 0.016); g.restore();
      } else {
        g.fillStyle = p.t % 0.2 < 0.1 ? '#fffbe0' : '#ffd84a';
        g.beginPath(); g.arc(px, py, unit * 0.014 * a + 1, 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1;
    // 벽 앞에서 머뭇거리면 손가락 힌트
    const onLily = st.onGround && st.floats?.some((f, k) => f.on && c.floats[k].kind === 'lily');
    const swingNow = st.swing !== null && st.swing !== undefined && swingAngle(st.swings[st.swing], st.t) > 0.05 && st.swings[st.swing].p > 0.6;
    const mirrorNear = c.beams?.some((b, i) => b.mirrors.some((m, k) => !st.beams[i].lit[k] && m.x - st.x > 0.25 && m.x - st.x < 0.75));
    const ceilNear = st.onGround && (c.ceils || []).some(ce => ce.kind === 'iron' && st.x > ce.x0 - 0.15 && st.x < ce.x0 + 0.25);
    const bridgeNear = c.chase && drawbridgeLift(c, st) > 0.05 && c.chase.bridge.x0 - st.x > 0.08 && c.chase.bridge.x0 - st.x < 0.6;
    const openNow = wind && st.upI >= 0 && !st.onGround && st.glideT <= 0 && st.vy < 0.1;   // 바람 속: 지금 톡 하면 망토가 펴짐
    if (openNow || (wind && st.upI >= 0 && st.blockedT > 0.6) || st.blockedT > (onLily ? 0.35 : 3) || swingNow || mirrorNear || ceilNear || bridgeNear) {   // 가라앉는 연잎 위, 줄 그네가 앞으로 나갔을 때는 바로 알려 줌
      const hy = yOf(st.y + 0.45) + Math.sin(st.t * 8) * unit * 0.02;
      g.font = `${Math.round(unit * 0.09)}px system-ui,sans-serif`; g.textAlign = 'center'; g.fillText('👆', heroSX, hy);
      g.font = `900 ${Math.round(unit * 0.05)}px system-ui,sans-serif`; g.lineWidth = 5; g.strokeStyle = '#1f2a5c'; g.strokeText('톡!', heroSX + unit * 0.08, hy - unit * 0.04); g.fillStyle = '#fff'; g.fillText('톡!', heroSX + unit * 0.08, hy - unit * 0.04);
    }
    g.restore();   // 화면 흔들림 끝
    // 번개 조각 개수 (왼쪽 위)
    const n = st.got.filter(Boolean).length, sc = 1 + hudBump * 0.35, hx = Math.max(16, stage.x + 16), hy0 = wind ? 16 : Math.max(16, stage.y + 14);
    g.save(); g.translate(hx + 26, hy0 + 26); g.scale(sc, sc);
    g.fillStyle = 'rgba(31,42,92,.75)'; g.beginPath(); rrect(-26, -24, 130, 48, 24); g.fill();
    drawBolt(0, 0, 22, st.t);
    g.font = '900 24px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(`${n} / ${c.bolts.length}`, 26, 1); g.textBaseline = 'alphabetic';
    g.restore();
    // 세로 화면 힌트
    if (fit.portrait && fit.tapZones.length) {
      g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 18px system-ui,sans-serif'; g.textAlign = 'center';
      g.fillText('여기를 눌러도 점프!', W / 2, wind ? H * 0.9 : stage.y + stage.h + Math.min(60, (H - stage.y - stage.h) / 2));
    }
  }

  raf = requestAnimationFrame(frame);
  return {
    state: () => st,
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointerdown', onDown); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); window.removeEventListener('orientationchange', resize); canvas.remove(); },
  };
}
