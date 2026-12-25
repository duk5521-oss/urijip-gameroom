// 달리기 구간 그리기와 입력. 물리는 runner.js, 화면 맞춤은 layout.js가 맡는다.
import { stormAt, CAR, lightK, createRun, stepRun, HERO_X, HAZARD, WATER_Y, boltY, swingAngle, trampTop } from './runner.js';
import { createRiver } from './river-view.js';
import { createTower } from './tower-view.js';
import { createCave } from './cave-view.js';
import { createCastle } from './castle-view.js';
import { createWind } from './wind-view.js';
import { createBand } from './band-view.js';
import { createFire } from './fire-view.js';
import { createStorm } from './storm-view.js';
import { createRocket } from './rocket-view.js';
import { createStation } from './station-view.js';
import { SKINS } from './wind-art.js';
import { createLand } from './land-view.js';
import { createHeroAnim, slopeAt } from './hero-anim.js';
import { portBottom, drawbridgeLift, groundH, groundHAt } from './runner.js';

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
  const tower = c.theme !== 'storm' && (c.lifts?.length || c.handles?.length || c.swings?.length) ? createTower(g, img) : null;
  const cave = (c.beams?.length || c.cart) ? createCave(g, img) : null;
  const castle = (c.ceils?.length || c.chase) ? createCastle(g, img) : null;
  const wind = SKINS[c.theme] ? createWind(g, img, c, SKINS[c.theme]) : null;
  const band = c.theme === 'band' ? createBand(g, img, c) : null;
  const fire = c.theme === 'fire' ? createFire(g, img, c, SKINS.fire) : null;
  const storm = c.theme === 'storm' ? createStorm(g, img, c) : null, rocket = c.theme === 'rocket' ? createRocket(g, img, c) : null, dev = fire || storm || rocket;
  const station = st.sta ? createStation(g, img, c) : null;
  const land = wind || station ? null : createLand(g, img, c, c.land || 'trail');
  let held = false, windSaid = {}, landed = 0;
  const hero = createHeroAnim({ glideK: fire ? 1.4 : 1 });
  let burnT = 0, humT = 0, sprayT = 0; const stormWas = {};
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
      if (ev === 'bump') { audio?.sfx('bump'); if (!r.events.includes('slingmiss')) audio?.say('retry'); onEvent('bump', st); }
      if (ev === 'bolt') { audio?.sfx('bolt'); hudBump = 1; burst(); onEvent('bolt', st); }
      if (ev === 'gate') onEvent('gate', st);
      if (ev === 'seesaw') { audio?.sfx('bump'); if (!st.seesaw.strong) setTimeout(() => audio?.say('neol-weak'), 400); }
      if (ev === 'launch') { audio?.sfx('jump'); audio?.say('neol-ok'); }
      if (ev === 'boxbreak') { audio?.sfx('smash'); chips(c.seesaw.box); }
      if (ev === 'lever') { audio?.sfx('open'); audio?.say('bridge-ok'); }
      if (ev === 'splash') { audio?.sfx(fire ? 'sizzle' : storm || rocket ? 'whoosh' : 'splash'); river?.splash(st.x); wind?.splash(st.x); }
      if (ev === 'lily') { audio?.sfx('drip'); river?.ring(st.x, 0.5); river?.splash(st.x, 4, 0.35); }
      if (ev === 'raft') { audio?.sfx('drip'); river?.ring(st.x, 0.7); }
      if (ev === 'buoy') { audio?.sfx('pop'); river?.splash(st.x, 10, 0.8); }
      if (ev === 'buoystrong') audio?.say('buoy-ok');
      if (ev === 'lift') audio?.sfx(storm ? 'hum' : 'creak');
      if (ev === 'lifttop' && !liftSaid && !storm) { liftSaid = true; audio?.say('lift-ok'); }   // 처음 한 번만(둘째 승강기에선 '점프!'를 들려줌)
      if (ev === 'handle') audio?.sfx('creak');
      if (ev === 'grab' && !station) audio?.sfx('creak');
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
      if (ev === 'shake') { audio?.sfx('creak'); if (!lookedUp) { lookedUp = true; if (!storm && !rocket) audio?.say(fire ? 'bomb' : wind ? 'cone' : 'look-up'); } }
      if (ev === 'glide') { audio?.sfx('flap'); wind?.whoosh(st.x, st.y); }
      if (ev === 'windin') audio?.sfx(fire ? 'steam' : 'whoosh');
      if (ev === 'mill') { audio?.sfx('millcreak'); wind?.whoosh(st.x, st.y); }
      if (ev === 'millout') { audio?.sfx('whoosh'); audio?.say('mill-ok'); }
      if (ev === 'drop') audio?.sfx('drop');
      if (ev === 'swoop') audio?.sfx('drop');
      if (ev === 'spiderdrop') audio?.sfx('pop');
      if (ev === 'crash') { audio?.sfx(storm ? 'thunder' : 'smash'); const h = st.hazards.find(z => z.kind === 'stalactite' && z.state === 'down' && !z.puffed); if (h) { h.puffed = true; cave?.puff(h.x, h.base + 0.02, 12); wind?.dust(h.x, h.base + 0.02); } }
      if (band) {
        if (ev === 'bounce' || ev === 'bouncehi') audio?.sfx('boing');
        if (ev === 'bouncehi' && !windSaid.hi) { windSaid.hi = true; audio?.say('tramp-ok'); }
        if (ev === 'bandland' || ev === 'ballhit') audio?.sfx('ballpop');
        if (ev === 'sling') audio?.sfx('creak');
        if (ev === 'stretch') audio?.sfx('stretch');
        if (ev === 'launchhero') { audio?.sfx('twang'); audio?.say('sling-go'); }
        if (ev === 'slingmiss') audio?.say('sling-weak');
        if (ev === 'slingland' && !windSaid.sling) { windSaid.sling = true; audio?.say('sling-ok'); }
      }
      if (fire) {
        if (ev === 'balloonin') { audio?.sfx('jump'); if (st.balloon?.i === 1) audio?.say('spire'); if (st.balloon?.i === 2) audio?.say('balloon-down'); }
        if ((ev === 'spirewait' || ev === 'cliffwait') && !st.balloon?.fire && st.t - (windSaid.up ?? -9) > 6) { windSaid.up = st.t; audio?.say('balloon-up'); }
        if (ev === 'cold') { audio?.sfx('sizzle'); if (!windSaid.cold) { windSaid.cold = true; audio?.say('coldcloud'); } }
        if (ev === 'balloonout') { audio?.sfx('jump'); if (st.balloons[1].done && !windSaid.ride) { windSaid.ride = true; audio?.say('balloon-ok'); } }
      }
      if (storm) {
        if (ev === 'switch') { audio?.sfx('flick'); audio?.sfx('zap'); const p = c.plates.find((p, i) => st.plates[i].on && st.plates[i].t < 0.05); if (p?.bridge?.k) audio?.say('rail'); else if (!windSaid.sw) { windSaid.sw = true; audio?.say('switch-ok'); } }
        if (ev === 'cut') { audio?.sfx('flick'); audio?.sfx('poweroff'); audio?.say('fence-ok'); }
        if (ev === 'lightoff' && c.plates.some((p, i) => p.bridge && !st.plates[i].on && st.x < p.bridge.x1 + 0.2 && st.x > p.x0 - 1.5)) audio?.sfx('poweroff');
        if (ev === 'dash') audio?.sfx('dashgo');
        if (ev === 'carin') audio?.sfx('jump');
        if (ev === 'caron') { audio?.sfx('flick'); humT = 0; if (st.car?.i === 0 && !windSaid.stop) { windSaid.stop = true; audio?.say('car-stop'); } else if (windSaid.wait && !windSaid.go) { windSaid.go = true; audio?.say('car-go'); } }
        if (ev === 'caroff') { audio?.sfx('flick'); audio?.sfx('poweroff'); windSaid.wait = true; }
        if (ev === 'carzap') { audio?.sfx('zap'); if (!windSaid.zap) { windSaid.zap = true; audio?.say('car-zap'); } }
        if (ev === 'carout') { audio?.sfx('jump'); if (st.cars.every(b => b.done)) audio?.say('car-ok'); }
        if (ev === 'lift' && !windSaid.lift) { windSaid.lift = true; audio?.say('elift'); }
      }
      if (rocket) {
        if (ev === 'jet') { audio?.sfx('jetgo'); windSaid.jet = (windSaid.jet || 0) + 1; }
        if (ev === 'rcartin') audio?.sfx('jump');
        if (ev === 'rcartwait' && !windSaid.up) { windSaid.up = true; audio?.say('wcart-up'); }
        if (ev === 'rcartgo') audio?.sfx('dragon');
        if (ev === 'rcartfly') { audio?.sfx('whoosh'); if (!windSaid.fly) { windSaid.fly = true; audio?.say('wcart-fly'); } }
        if (ev === 'rcartland') { audio?.sfx('drop'); puffs(st.x, st.y, 8); }
        if (ev === 'rockbreak') audio?.sfx('smash');
        if (ev === 'rockbonk') audio?.sfx('bump');
        if (ev === 'rcartout') { audio?.sfx('jump'); if (st.rcarts[0].done && !windSaid.ride) { windSaid.ride = true; audio?.say('wcart-ok'); } }
      }
      if (station) {
        station.event(ev, st); const talk = (k, once = true, gap = 0) => { if ((once && windSaid[k]) || st.t - (windSaid.at ?? -99) < gap) return; windSaid[k] = true; windSaid.at = st.t; audio?.say(k); };
        if (ev === 'kickoff' || ev === 'glass' || ev === 'mag' && st.sta.mode === 'run') audio?.sfx(ev);
        if (ev === 'mag' && st.sta.side === 1 && st.t > 7) talk('float-ok', true, 5);
        if (ev === 'zapped') audio?.sfx('zap');
        if (ev === 'push') { audio?.sfx('kickoff'); audio?.sfx('slide'); }
        if (ev === 'boxdock') { audio?.sfx('dock'); talk('push-ok'); }
        if (ev === 'grab') { audio?.sfx('clank'); if (st.sta.ring === 1) talk('ring-ok'); }
        if (ev === 'regrab') audio?.sfx('clank');
        if (ev === 'miss') { windSaid.miss = (windSaid.miss || 0) + 1; if (windSaid.miss < 4) talk('ring-miss', false); }
        if (ev === 'nosteer') talk('nosteer', true, 6);
      }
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
    if (wind && !band) {
      if (st.lastUp !== undefined && st.upI < 0 && st.onGround && !windSaid.ok && st.y > c.winds[st.lastUp].base + 0.5) { windSaid.ok = true; audio?.say(fire ? 'vent-ok' : 'wind-ok'); }
      if (st.upI >= 0 && !st.onGround && st.glideT <= 0 && st.vy < 0) windSaid.shut = (windSaid.shut || 0) + dt; else if (st.onGround && st.upI < 0) windSaid.shut = 0;
      if (windSaid.shut > 0.8 && !windSaid.weak) { windSaid.weak = true; audio?.say(fire ? 'vent-weak' : 'wind-weak'); }
      landed = st.onGround ? Math.max(0, landed - dt * 6) : 1;
    }
    if (st.balloon?.fire) { burnT -= dt; if (burnT <= 0) { burnT = 0.95; audio?.sfx('burner'); } } else burnT = 0;
    if (storm) {                                                                   // 케이블카 도는 소리, 화면 안 먹구름의 천둥
      if (st.car?.on && st.car.zap <= 0) { humT -= dt; if (humT <= 0) { humT = 1.05; audio?.sfx('hum'); } } else humT = 0;
      c.cars.forEach((b, i) => b.storms.forEach((s, k) => { const z = stormAt(s, st.t).state, key = i * 9 + k; if (z === 'hit' && stormWas[key] === 'warn' && Math.abs(s.x - st.x) < 1.6) audio?.sfx('thunder'); stormWas[key] = z; }));
    }
    if (rocket) {                                                                  // 물줄기 소리, 처음 뿜어서 벽을 넘었을 때 한마디
      if (st.rcart?.push) { sprayT -= dt; if (sprayT <= 0) { sprayT = 0.6; audio?.sfx(st.rcart.wait > 0 ? 'charge' : 'spray'); if (st.rcart.wait > 0) audio?.sfx('spray'); } } else sprayT = 0;
      if (windSaid.jet && !windSaid.jetOk && st.onGround && st.y > 0.5) { windSaid.jetOk = true; audio?.say('jet-ok'); }
    }
    const wasAir = hero.state.wasAir; hero.step(dt, st, slopeAt(c, st));
    if (wasAir && st.onGround && hero.state.landT > 0 && !st.cart?.on && !station) puffs(st.x, st.y, hero.state.big ? 8 : 5);
    hudBump = Math.max(0, hudBump - dt * 3);
    if (st.onGround) footY = st.y; else if (st.balloon) footY = Math.max(0, st.y - 0.2); else if (st.car) footY = Math.max(0, st.y - 0.12); else if (st.rcart) footY = Math.max(0, st.y - 0.04);
    const ahead = wind || !st.onGround ? undefined : groundHAt(c, st.x + 0.55);     // 내리막에서는 화면이 조금 먼저 내려가 앞길이 보임
    if (ahead !== undefined && ahead < footY) footY += (ahead - footY) * 0.6;
    let camT = Math.max(0, footY - 0.05);                                   // 딛은 땅이 화면 아래쪽에 오게
    const head = wind ? 0.14 : 0.04, tall = st.balloon ? 1.08 : st.car ? 1.05 : st.rcart ? 0.95 : 0.34, over = st.y + tall > camT + visTop - head;
    if (over) camT = st.y + tall - visTop + head;   // 부표, 널뛰기처럼 아주 높이 날 때만 따라 올라감
    if (wind) { const zt = st.rcart ? (st.rcart.t < 0.3 ? 0.85 : fit.portrait ? 0.66 : 0.68) : st.jetT > 0 || (st.jetUsed && !st.onGround) ? 0.86 : st.car ? (fit.portrait ? 0.74 : 0.7) : st.fly?.dash || lightK(c, st) > 1 ? (fit.portrait ? 0.76 : 0.8) : st.balloon ? (fit.portrait ? 0.7 : 0.62) : st.sling || st.fly?.sling !== undefined ? (fit.portrait ? 0.7 : 0.78) : st.mill ? (fit.portrait ? 0.75 : 0.66) : st.upI >= 0 && !st.onGround && st.y > 0.5 ? 0.84 : c.mills.some(m => st.x > m.x - 1.7 && st.x < m.x + 1.5) ? 0.74 : 1; zv += ((zt - zk) * 9 - zv * 6) * Math.min(dt, 0.05); zk = Math.min(1, Math.max(0.6, zk + zv * dt)); }
    camY += (camT - camY) * Math.min(1, dt * (wind ? (over ? 6 : 3.2) : 4));
    station?.step(dt, st); wind?.step(dt, st); band?.step(dt, st); dev?.step(dt, st); river?.step(dt); cave?.step(dt); castle?.step(dt);
    if (st.knight && !st.knight.stop) { stompT -= dt; if (stompT <= 0) { audio?.sfx('stomp'); stompT = 0.32; } }
    (c.portcullis || []).forEach((p, i) => { const b = portBottom(p, st.t); if (Math.abs(p.x - st.x) < 1.6 && portPrev[i] > 0.1 && b <= 0.1) audio?.sfx('clang'); portPrev[i] = b; });
    if (st.boulder && !st.boulder.stop && st.cart?.on) { rumbleT -= dt; if (rumbleT <= 0) { audio?.sfx('rumble'); rumbleT = 0.9; } }
    for (const p of fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.plus && !station) p.vy -= 1.2 * dt; }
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

  // 떠 있는 발판: 풀 덮인 통나무
  function drawPlatform(s, toX, yOf, unit) {
    if (dev) return dev.platform({ toX, yOf, unit, W: canvas.width / dpr }, s);
    const im = img['g-deck'], x0 = toX(s.x0) - unit * 0.03, w = toX(s.x1) - toX(s.x0) + unit * 0.06; if (!im?.naturalWidth) return;
    const h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, x0, yOf(s.h) - h * 0.2, w, h);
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
    g.rotate(-t * 1.6 - 0.15); g.scale(pulse * 1.55, pulse * 1.2);
    g.beginPath(); g.moveTo(s * 0.12, -s * 0.5); g.lineTo(-s * 0.22, s * 0.05); g.lineTo(-s * 0.02, s * 0.05); g.lineTo(-s * 0.14, s * 0.5); g.lineTo(s * 0.24, -s * 0.08); g.lineTo(s * 0.04, -s * 0.08); g.closePath();
    const bolt = g.createLinearGradient(0, -s * 0.5, 0, s * 0.5);
    bolt.addColorStop(0, '#fffbe0'); bolt.addColorStop(0.5, '#ffd84a'); bolt.addColorStop(1, '#ff9d1a');
    g.fillStyle = bolt; g.fill(); g.strokeStyle = '#a34a08'; g.lineWidth = Math.max(1.4, s * 0.045); g.lineJoin = 'round'; g.stroke();
    g.restore();
  }


  // 판자: 양끝 쇠테는 그대로 두고 가운데 나무만 늘림. 윗면이 밟는 높이
  function plank(xa, ya, xb, yb, th) {
    const im = img['g-plank']; if (!im?.naturalWidth) return;
    const L = Math.hypot(xb - xa, yb - ya), iw = im.naturalWidth, ih = im.naturalHeight, cap = iw * 0.17, hh = th * 1.35, cw = Math.min(L * 0.3, cap * hh / ih);
    g.save(); g.translate(xa, ya); g.rotate(Math.atan2(yb - ya, xb - xa)); g.translate(0, -th);
    g.drawImage(im, cap, 0, iw - cap * 2, ih, cw - 1, 0, L - cw * 2 + 2, hh);
    g.drawImage(im, 0, 0, cap, ih, 0, 0, cw, hh); g.drawImage(im, iw - cap, 0, cap, ih, L - cw, 0, cw, hh);
    g.restore();
  }
  function wedge(x, yTop, yBot, w) {
    const im = img['g-wedge']; if (!im?.naturalWidth) return;
    g.drawImage(im, x - w * 1.15, yTop - (yBot - yTop) * 0.06, w * 2.3, (yBot - yTop) * 1.1);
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
      const halo = g.createRadialGradient(bx, by, 0, bx, by, bs * 1.1); halo.addColorStop(0, `rgba(255,235,120,${0.6 + 0.2 * Math.sin(st.t * 5)})`); halo.addColorStop(1, 'rgba(255,220,80,0)');
      g.fillStyle = halo; g.fillRect(bx - bs * 1.1, by - bs * 1.1, bs * 2.2, bs * 2.2);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(bx, by - bs / 2); g.lineTo(bx, yOf(k.box.y + 0.3)); g.stroke(); g.setLineDash([]);
      sprite('g-crate', bx, by + bs * 0.55, 0.145, unit);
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
    plank(toX(b.x0 - b.tip), yOf(hTip), toX(b.x1 + S), yOf(hShort), unit * 0.04);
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
    if (st.rcart) { rocket.rider({ toX: x => sx + (x - st.x) * unit, yOf, unit }, st, dx => hero.draw(g, img, sx + dx, yOf(st.y + rocket.boardLift(st)), unit, { rot: 0 })); return; }
    if (st.balloon || st.car) { hero.draw(g, img, sx, yOf(st.y + (dev?.boardLift(st) || 0)), unit); return; }
    const im = img['hero-hang'];
    if (!st.mill || !im?.naturalWidth) { const p = st.tramp && c.tramps[st.tramp.i], top = p && trampTop(p); hero.draw(g, img, sx, yOf(p ? top - (top - st.y) * 0.62 : st.y), unit); return; }   // 북 속에 눌렸을 때 발이 북 밖으로 안 나오게
    const k = (0.34 / 420) * unit, w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.save(); g.translate(sx, yOf(st.y + 0.33)); g.rotate(Math.cos(st.mill.a) * 0.45); g.drawImage(im, -w / 2, -h * 0.05, w, h); g.restore();
  }
  // 발밑 그림자: 높이 뛸수록 작고 옅어져서 어디에 내릴지 보임
  function heroShadow(toX, yOf, unit) {
    let top = null; for (const s of c.ground) if (st.x >= s.x0 && st.x <= s.x1) { const h = groundH(s, st.x); if (h <= st.y + 0.03 && (top === null || h > top)) top = h; }
    for (const s of c.platforms) if (st.x >= s.x0 && st.x <= s.x1 && s.h <= st.y + 0.03 && (top === null || s.h > top)) top = s.h;
    if (top === null || st.mill || st.balloon || st.car || st.rcart || st.cart?.on) return;
    const d = Math.min(1, Math.max(0, st.y - top) / 0.9), r = unit * 0.085 * (1 - 0.55 * d);
    g.globalAlpha = 0.28 * (1 - 0.7 * d); g.fillStyle = '#10204a'; g.beginPath(); g.ellipse(toX(st.x), yOf(top) + unit * 0.004, r, r * 0.22, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  }

  // 손가락 힌트
  function tip(word, x, y, unit) {
    const dx = Math.max(34, unit * 0.08), dy = unit * 0.04; g.textAlign = 'center'; g.font = `${Math.round(Math.max(34, unit * 0.09))}px system-ui,sans-serif`; g.fillText('👆', x, y);
    g.textAlign = 'left'; g.font = `900 ${Math.round(Math.max(22, unit * 0.055))}px system-ui,sans-serif`; g.lineWidth = 6; g.strokeStyle = '#1f2a5c'; g.strokeText(word, x + dx * 0.55, y - dy); g.fillStyle = '#fff'; g.fillText(word, x + dx * 0.55, y - dy); g.textAlign = 'center';
  }

  function drawFx(toX, yOf, unit) {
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
  }
  function drawHud(stage, W, H) {
    // 번개 조각 개수 (왼쪽 위)
    const n = st.got.filter(Boolean).length, sc = 1 + hudBump * 0.35, hx = Math.max(16, stage.x + 16), hy0 = 16;
    g.save(); g.translate(hx + 26, hy0 + 26); g.scale(sc, sc);
    g.fillStyle = 'rgba(31,42,92,.75)'; g.beginPath(); rrect(-26, -24, 130, 48, 24); g.fill();
    drawBolt(0, 0, 22, st.t);
    g.font = '900 24px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(`${n} / ${c.bolts.length}`, 26, 1); g.textBaseline = 'alphabetic';
    g.restore();
    // 세로 화면 힌트
    if (fit.portrait && fit.tapZones.length) {
      g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 18px system-ui,sans-serif'; g.textAlign = 'center';
      if (station) { g.lineWidth = 5; g.strokeStyle = 'rgba(18,10,52,.8)'; g.lineJoin = 'round'; g.strokeText('아무 데나 톡!', W / 2, H * 0.92); g.fillStyle = '#fff'; }
      g.fillText(station ? '아무 데나 톡!' : '여기를 눌러도 점프!', W / 2, H * 0.92);
    }
  }

  function draw() {
    const W = canvas.width / dpr, H = canvas.height / dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#2fa6f0'; g.fillRect(0, 0, W, H);   // 지난 화면이 남지 않게
    if (W < 40 || H < 40) return;      // 화면이 접혀 크기가 0일 때는 그리지 않음
    const { stage, zoom } = fit;
    if (station) {                                          // 11번: 바닥과 천장이 있는 정거장은 통째로 따로 그림
      const { toX, yOf, unit, heroSX } = station.view(W, H, fit.portrait, st); station.back();
      c.bolts.forEach((b, i) => { const x = toX(b.x); if (!st.got[i] && x > -unit && x < W + unit) drawBolt(x, yOf(b.y), unit * 0.1, st.t); });
      station.front(); drawFx(toX, yOf, unit);
      const word = station.tip(st), s = st.sta; if (word) tip(word, heroSX - (st.blocked ? unit * 0.2 : 0), yOf(s.mode === 'ring' ? s.cy - 0.24 : s.side ? s.cy - 0.24 : s.cy + 0.24) + Math.sin(st.t * 8) * unit * 0.02 + (s.mode === 'ring' || s.side ? unit * 0.06 : 0), unit);
      drawHud(fit.portrait ? stage : { x: 0 }, W, H); return;
    }
    const unit0 = stage.h / (wind && fit.portrait ? 1.1 : zoom), unit = unit0 * zk;                        // 바람섬에서 높이 오르면 화면이 살짝 멀어져 주변이 다 보임
    const groundY = fit.portrait ? H * (wind ? 0.7 : 0.74) : stage.y + stage.h - 0.14 * unit0 * zoom;   // 세로 화면은 하늘을 넓게
    const chase = (st.cart?.on && st.boulder && !st.boulder.stop) || (st.knight && !st.knight.stop);
    if (heroOff === null) heroOff = HERO_X * stage.w;
    const heroTarget = chase ? Math.max(HERO_X * stage.w, Math.min(stage.w * (fit.portrait ? 0.5 : 0.62), unit * 1.2)) : HERO_X * stage.w;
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
    if (wind) { wind.back(v2, st, dpr); band?.back(v2, st); dev?.back(v2, st); }
    else {
    const bottom = land.back(v, st, groundY, camY, !!c.bgFixed);
    if (river) river.back(v, c, st, bottom);
    else {
      // 배경 아래끝은 골짜기 안개로 부드럽게 녹임
      const [f0, f1] = c.theme === 'castle' ? ['20,24,72', '6,10,30'] : c.theme === 'cave' ? ['24,34,92', '8,8,30'] : ['86,176,176', '14,52,58'], fy = bottom - unit * 0.2;
      const far = g.createLinearGradient(0, fy, 0, bottom + unit * 0.45);
      far.addColorStop(0, `rgba(${f0},0)`); far.addColorStop(0.3, `rgba(${f0},1)`); far.addColorStop(1, `rgba(${f1},1)`); g.fillStyle = far; g.fillRect(0, fy, W, H - fy);
      land.pits(v, H, c.moats || []);
    }
    if (castle) castle.moat(v, c, st);
    land.ground(v, st, dpr, H);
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
      if (band && band.hazard(v, st, h)) { /* 고무공 */ }
      else if (dev && dev.hazard(v, st, h)) { /* 뜨거운 돌, 화산돌 */ }
      else if (wind && wind.hazard(v, st, h)) { /* 바람섬 함정 */ }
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
    band?.front(v2, st); dev?.front(v2, st);
    if (wind) wind.front(v2, st);
    if (river) river.front(v, c, st);
    if (cave) cave.front(v, c, st);
    if (castle) castle.front(v, c, st);
    drawFx(toX, yOf, unit);
    // 벽 앞에서 머뭇거리면 손가락 힌트
    const onLily = st.onGround && st.floats?.some((f, k) => f.on && c.floats[k].kind === 'lily');
    const swingNow = st.swing !== null && st.swing !== undefined && swingAngle(st.swings[st.swing], st.t) > 0.05 && st.swings[st.swing].p > 0.6;
    const mirrorNear = c.beams?.some((b, i) => b.mirrors.some((m, k) => !st.beams[i].lit[k] && m.x - st.x > 0.25 && m.x - st.x < 0.75));
    const ceilNear = st.onGround && (c.ceils || []).some(ce => ce.kind === 'iron' && st.x > ce.x0 - 0.15 && st.x < ce.x0 + 0.25);
    const bridgeNear = c.chase && drawbridgeLift(c, st) > 0.05 && c.chase.bridge.x0 - st.x > 0.08 && c.chase.bridge.x0 - st.x < 0.6;
    const openNow = wind && st.upI >= 0 && !st.onGround && st.glideT <= 0 && st.vy < 0.1;   // 바람 속: 지금 톡 하면 망토가 펴짐
    if (st.sling) {                                                                        // 새총: 꾹 누르고, 다 당겨지면 손 떼기
      const full = st.sling.k > 0.96, w = full ? '손 떼!' : '꾹~'; if (!st.sling.held || full) tip(w, heroSX, yOf(st.y + 0.45) + Math.sin(st.t * (full ? 14 : 8)) * unit * 0.02, unit);
    } else if (st.balloon) {                                                               // 열기구: 막혔거나 처음 탔을 때 꾹 누르라고 알려 줌
      const m = st.balloon; if (!m.fire && m.cold <= 0 && (m.stuck > 0.3 || (m.i === 0 && m.t > 0.6 && m.heat < 0.3))) tip('꾹~', heroSX, yOf(st.y - 0.2) + Math.sin(st.t * 8) * unit * 0.02, unit);
    } else if (st.car) {                                                                   // 케이블카: 처음 켤 때, 앞 먹구름이 번쩍일 때, 다시 가도 될 때
      const m = st.car, z = c.cars[m.i].storms.find(s => s.x > st.x - CAR.hw), q = z && stormAt(z, st.t), near = z && z.x - st.x < 0.62 && z.x - st.x > CAR.hw, bad = near && (q.state !== 'calm' || q.left < 1.2);
      if (m.zap <= 0 && m.t > 0.5) { if (m.on && near && q.state === 'warn') tip('멈춰!', heroSX, yOf(st.y - 0.2) + Math.sin(st.t * 14) * unit * 0.02, unit); else if (!m.on && !bad && m.v < 0.1) tip('톡!', heroSX, yOf(st.y - 0.2) + Math.sin(st.t * 8) * unit * 0.02, unit); }
    } else if (st.rcart) {                                                                 // 물로켓 수레: 처음 탔을 때, 비탈 앞에서 멈췄을 때 꾹
      const m = st.rcart; if (!m.push && !m.fly && m.t > 0.6 && (m.wait > 0 || (m.t < 5 && m.i === 0 && m.v < 0.9))) tip('꾹~', heroSX, yOf(st.y - 0.16) + Math.sin(st.t * 8) * unit * 0.02, unit);
    } else if (rocket && !st.onGround && !st.jetUsed && !st.jetQ && st.vy < 0.7 && st.vy > -1 && st.bumpT <= 0 && (st.blocked || (st.jetFail > 0 && groundHAt(c, st.x) === undefined))) { tip('또 톡!', heroSX, yOf(st.y + 0.45), unit);      // 공중에서 한 번 더
    } else if (openNow || (storm && st.blockedT > 0.5) || (wind && st.upI >= 0 && st.blockedT > 0.6) || st.blockedT > (onLily ? 0.35 : 3) || swingNow || mirrorNear || ceilNear || bridgeNear) {   // 가라앉는 연잎 위, 줄 그네가 앞으로 나갔을 때는 바로 알려 줌
      tip('톡!', heroSX, yOf(st.y + 0.45) + Math.sin(st.t * 8) * unit * 0.02, unit);
    }
    g.restore();   // 화면 흔들림 끝
    drawHud(stage, W, H);
  }

  raf = requestAnimationFrame(frame);
  return {
    state: () => st,
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointerdown', onDown); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); window.removeEventListener('orientationchange', resize); canvas.remove(); },
  };
}
