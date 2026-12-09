import { W, H, PORT, fit, cellPos, setLayout } from './layout.js';
import { createFx } from './fx.js';
import { createView, tinted } from './view.js';
import { createDirector } from './director.js';
import { takeTurn } from './rules.js';
import { createDiceLock, rollFace, faceFor, cubeFaces, SIDE_TRANSFORM } from './dice.js';
import { CHARS, COLORS, COLOR_KO, COLOR_HEX, newGame, turnLabel, save, load, clear, ranking } from './game.js';
import { createAudio } from './audio.js';
import { ICONS } from './board.js';

const $ = id => document.getElementById(id);
const storage = (() => { try { return window.localStorage; } catch { return null; } })() ?? { getItem: () => null, setItem() {}, removeItem() {} };
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}   // 아이폰 무음 스위치를 켜도 나레이션이 들리게(iOS 16.4+)
const SPEED = new URLSearchParams(location.search).has('fast') ? 8 : 1; // 자동 검증용
const wait = s => new Promise(r => setTimeout(r, s * 1000 / SPEED));
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

let loops = {}, sprite = {};
const audio = createAudio({ storage, loops, sprite });
// 목소리가 다 끝날 때까지 기다림 (길이는 목소리 묶음 표에서, 못 찾으면 넉넉히)
const said = [];   // 테스트용: 최근에 말한 키
const sayAndWait = (key, max) => { said.push(key); if (said.length > 50) said.shift(); return Promise.race([audio.say(key), wait(max ?? ((sprite[key]?.[1] ?? 4) + 1))]); };

// ---- 화면 맞추기 ----
const stage = $('stage'), canvas = $('world');
let view, fx, director, scale = 1, pendingFit = null;
// 연출 중에 화면을 돌리면 무대 크기만 바로 맞추고, 판 배치는 연출이 끝난 뒤(flushLayout) 바꾼다
const isBusy = () => !!(director?.busy() || lock.locked());
function resize() {
  const f = fit(window.innerWidth, window.innerHeight); scale = f.scale;
  stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.scale})`;
  document.body.classList.toggle('port', f.port); document.body.classList.toggle('tall', f.port && f.hudH >= 540);
  stage.style.width = f.w + 'px'; stage.style.height = f.h + 'px';
  $('hud').style.top = f.port ? (f.h - f.hudH) + 'px' : ''; $('hud').style.height = f.port ? f.hudH + 'px' : '';
  if (isBusy()) { pendingFit = f; return; }
  pendingFit = null; applyLayout(f);
}
function flushLayout() {
  if (!pendingFit || isBusy()) return;
  const f = pendingFit; pendingFit = null; applyLayout(f);
}
// 판 배치를 화면 방향에 맞춰 다시 계산하고, 캔버스·판 그림·카메라·말 위치를 새 배치로
function applyLayout(f) {
  setLayout(f.port, f.h);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * f.scale * dpr); canvas.height = Math.round(H * f.scale * dpr);
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  view?.rebuild?.(); fx?.resetCamera();
  if (view && state) view.setState(state, true);
}
window.addEventListener('resize', resize);

function loadImg(src) { return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }

// ---- 상태 ----
let state = null, nPlayers = 0, picks = [], shownTurn = 0, rolls = 0;
const lock = createDiceLock();
const IMG = {};

// 글자가 상자 밖으로 나가지 않게: 넘치면 글자 크기를 줄인다 (스테이지 좌표라 기기 크기와 무관)
function fitText(el, max, min = 14) {
  let size = max; el.style.fontSize = size + 'px';
  while (size > min && el.scrollWidth > el.clientWidth + 1) { size -= 1; el.style.fontSize = size + 'px'; }
}
function show(id) {
  for (const s of ['title', 'count', 'pick', 'win']) $(s).hidden = s !== id;
  $('hud').hidden = id !== 'game'; $('home-link').hidden = id === 'game' || id === 'win';
  view.setMode(id === 'title' || id === 'count' || id === 'pick' ? 'title' : 'game');
}
// 겹친 캐릭터는 색을 입힌 그림으로 (화면 DOM용)
const tintCache = new Map();
function charSrc(id, color, tint) {
  if (!tint) return `img/char-${id}.webp`;
  const k = id + color;
  if (!IMG['char-' + id]) return `img/char-${id}.webp`;
  if (!tintCache.has(k)) tintCache.set(k, tinted(IMG['char-' + id], COLOR_HEX[color]).toDataURL());
  return tintCache.get(k);
}
const pickSrc = k => charSrc(picks[k], COLORS[k], picks.indexOf(picks[k]) < k);
const playerSrc = p => charSrc(p.char, p.color, p.tint);

// ---- 타이틀 ----
function toTitle() {
  show('title'); audio.bgm('adventure');
  $('btn-resume').hidden = !load(storage);
  if (state) { state = null; }
  view.setState(demoState());
}
function demoState() {
  return { players: CHARS.map((c, i) => ({ char: c.id, color: COLORS[i], tint: false, pos: [0, 0, 0, 0, 0, 0][i], shield: false })), turn: -1, winner: null };
}
$('cast').innerHTML = CHARS.map(c => `<img src="img/char-${c.id}.webp" alt="${c.name}">`).join('');
$('btn-start').onclick = async () => {
  audio.unlock(); audio.bgm('adventure'); audio.sfx('sparkle');
  $('btn-start').disabled = true;
  await sayAndWait('title');
  $('btn-start').disabled = false;
  if (!$('title').hidden) toCount();
};
$('btn-resume').onclick = () => {
  if (state) return;                                  // 두 번 눌러도 한 판만
  audio.unlock(); audio.bgm('adventure');
  const s = load(storage); if (!s) return toCount();
  startGame(s, true);
};

// ---- 인원 ----
$('counts').innerHTML = [2, 3, 4, 5, 6].map(n => `<button data-n="${n}">${n}</button>`).join('');
$('counts').onclick = e => {
  const n = +e.target.closest('button')?.dataset.n; if (!n) return;
  audio.sfx('sparkle'); nPlayers = n; picks = []; toPick();
};
function toCount() { show('count'); audio.say('pick-count'); }

// ---- 캐릭터 고르기 ----
$('cards').innerHTML = CHARS.map(c => `<button class="card" data-id="${c.id}"><div class="taken"></div><img src="img/char-${c.id}.webp" alt=""><span>${c.name}</span></button>`).join('');
function toPick() {
  show('pick');
  const i = picks.length, hex = COLOR_HEX[COLORS[i]];
  $('pick-chip').style.background = hex; $('pick-chip').style.color = hex;
  $('pick-ask').textContent = `${i + 1}번째 친구, 골라 줘!`;
  fitText($('pick-ask'), 64, 30);
  $('picked').innerHTML = picks.map((id, k) => `<div class="pp" style="border-color:${COLOR_HEX[COLORS[k]]};background:${COLOR_HEX[COLORS[k]]}33"><img src="${pickSrc(k)}" alt=""></div>`).join('');
  for (const card of $('cards').children) {
    const taken = picks.map((id, k) => id === card.dataset.id ? k : -1).filter(k => k >= 0);
    card.querySelector('.taken').innerHTML = taken.map(k => `<i style="background:${COLOR_HEX[COLORS[k]]}"></i>`).join('');
  }
  audio.say('pick-' + (i + 1));
}
let picking = false;
$('cards').onclick = async e => {
  const id = e.target.closest('.card')?.dataset.id; if (!id || picking) return;
  picking = true; audio.sfx('sparkle'); audio.hush();
  picks.push(id);
  if (picks.length < nPlayers) { toPick(); picking = false; return; }
  $('picked').innerHTML = picks.map((pid, k) => `<div class="pp" style="border-color:${COLOR_HEX[COLORS[k]]};background:${COLOR_HEX[COLORS[k]]}33"><img src="${pickSrc(k)}" alt=""></div>`).join('');
  await wait(0.4); picking = false;
  startGame(newGame(picks), false);
};

// ---- 게임 ----
function renderDice(face, on = true) {
  $('dice').innerHTML = Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[face].includes(k) ? 'on' : ''}"></i>`).join('');
  $('dice').classList.toggle('on', on);
}
function renderHud() {
  const p = state.players[shownTurn];
  $('now').style.borderColor = COLOR_HEX[p.color];
  $('now-img').src = playerSrc(p);
  $('now-name').textContent = turnLabel(p);
  $('now-name').style.color = COLOR_HEX[p.color];
  fitText($('now-name'), 32, 16);
  $('now-pos').textContent = view.shownPos(shownTurn) ? `차례! · ${view.shownPos(shownTurn)}번 칸` : '차례! · 출발';
  $('order').innerHTML = state.players.map((q, i) => `<div class="op ${i === shownTurn ? 'me' : ''}" style="border-color:${COLOR_HEX[q.color]}"><img src="${playerSrc(q)}" alt=""><span style="color:${COLOR_HEX[q.color]}">${COLOR_KO[COLORS.indexOf(q.color)]}</span><b>${view.shownPos(i) || '출발'}</b></div>`).join('');
}
function setDiceReady(ready) {
  const gold = !!state?.players[state.turn]?.gold;
  $('dice').classList.toggle('ready', ready); $('dice').classList.toggle('wait', !ready); $('dice').classList.toggle('gold', gold);
  $('dice-hint').textContent = ready ? (gold ? '황금 주사위! 톡!' : '톡! 눌러 굴려요') : '';
}

async function startGame(s, resumed) {
  state = s; shownTurn = s.turn;
  view.setState(state, true); view.setTurn(shownTurn);
  show('game'); renderDice(1); renderHud(); setDiceReady(false);
  lock.hold();
  try {
    await sayAndWait(resumed ? 'resume' : 'go');
    if (state !== s) return;
    const p = state.players[shownTurn];
    await sayAndWait(`turn-${p.color}-${p.char}`);
    if (state !== s) return;
    setDiceReady(true);
  } finally { if (state === s || !state) { lock.release(); flushLayout(); } }
}

// ---- 가운데 큰 주사위 ----
let spins = 0;
async function showRoll(face, gold) {
  const cube = $('cube'), roll = $('roll'), faces = cubeFaces(gold);
  cube.classList.toggle('gold', gold);
  cube.innerHTML = Object.entries(faces).map(([side, v]) => `<div class="side" style="transform:${SIDE_TRANSFORM[side]}">${Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[v].includes(k) ? 'on' : ''}"></i>`).join('')}</div>`).join('');
  $('roll-tag').textContent = gold ? '황금 주사위!' : '';
  $('roll-num').textContent = String(face);
  roll.hidden = false; roll.className = '';
  cube.style.transition = 'none';
  cube.style.transform = `rotateX(${Math.random() * 360}deg) rotateY(${Math.random() * 360}deg)`;
  void cube.offsetWidth;
  requestAnimationFrame(() => roll.classList.add('on', 'tossing'));
  const f = faceFor(face, gold); spins += 2 + Math.floor(Math.random() * 2);
  cube.style.transition = '';
  cube.style.transform = `rotateX(${f.x + 360 * spins}deg) rotateY(${f.y + 360 * (spins + 1)}deg) rotateZ(${360 * spins}deg)`;
  await wait(1.35);
  roll.classList.add('landed'); audio.sfx(gold ? 'shield' : 'sparkle');
  const v = sayAndWait('n' + face);   // 나온 숫자를 한 번 말한다("여섯!")
  await wait(0.9); await v;
  roll.classList.remove('on');
  await wait(0.25); roll.hidden = true;
}

$('dice').onclick = async () => {
  if (!state || state.winner != null || !lock.tryRoll()) return;
  try {                                               // 중간에 무슨 일이 나도 주사위가 영영 잠기지 않게
    audio.unlock(); audio.hush(); setDiceReady(false); rolls++;
    audio.sfx('dice');
    const gold = !!state.players[state.turn].gold;
    const face = rollFace(Math.random, gold);
    await showRoll(face, gold);
    renderDice(face);
    const r = takeTurn(state, face);
    state = r.state; view.setState(state);
    await director.play(r.steps, state);
    shownTurn = state.turn; view.setTurn(shownTurn); renderHud();
    if (state.winner != null) { clear(storage); return toWin(); }
    save(storage, state);
    setDiceReady(true);
  } finally { lock.release(); flushLayout(); }
};

$('btn-mute').onclick = () => { audio.setMuted(!audio.muted()); $('btn-mute').textContent = audio.muted() ? '🔇' : '🔊'; };
$('btn-exit').onclick = () => { if (director.busy() || lock.locked()) return; audio.hush(); toTitle(); };   // 굴리는 중, 설명 중엔 못 나감(옛 판이 새 판에 끼어들지 않게)

// ---- 우승 ----
function toWin() {
  show('win'); audio.bgm(null); audio.bgm('win');
  const order = ranking(state), w = state.players[state.winner];
  $('win-title').textContent = `${turnLabel(w)} 우승!`;
  fitText($('win-title'), 96, 40);
  const heights = [230, 170, 130, 110, 100, 90];
  const pos = [1, 0, 2, 3, 4, 5].filter(k => k < order.length); // 가운데 1등
  $('podium').innerHTML = pos.map(k => {
    const i = order[k], p = state.players[i];
    return `<div class="pd"><img src="${playerSrc(p)}" style="height:${k ? 150 - k * 12 : 230}px" alt=""><b style="height:${heights[k]}px;border-top:10px solid ${COLOR_HEX[p.color]}">${k + 1}</b></div>`;
  }).join('');
  for (let k = 0; k < 4; k++) fx.after(k * 1.2, () => fx.fireworks(6));
}
$('btn-again').onclick = () => { audio.bgm('adventure'); startGame(newGame(state.players.map(p => p.char)), false); };
$('btn-home').onclick = () => toTitle();

// ---- 루프 ----
let last = performance.now(), amb = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * SPEED; last = now;
  tick(dt);
  requestAnimationFrame(frame);
}
// 한 장면 진행(테스트에서는 __ad.tick으로 직접 시간을 흘린다: 화면 밖 iframe은 rAF가 거의 안 돌아서)
function tick(dt) {
  if (!$('title').hidden || !$('count').hidden || !$('pick').hidden) {
    amb += dt;
    while (amb > 0.08) { amb -= 0.08; fx.burst(Math.random() * W, H * (0.35 + Math.random() * 0.4), { count: 2, colors: ['#ff9100', '#ffd54f', '#ff3d00'], shape: 'ember', speed: 40, life: 2.5, gravity: -60, size: 4, angle: -Math.PI / 2, spread: 1 }); }
  }
  fx.update(dt); view.update(dt);
  const ctx = view.ctx, dpr = canvas.width / W, cam = fx.camera();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#120c26'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * cam.scale, 0, 0, dpr * cam.scale, dpr * (W / 2 - cam.x * cam.scale + cam.shakeX), dpr * (H / 2 - cam.y * cam.scale + cam.shakeY));
  view.draw(); fx.draw(ctx);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.drawOverlay(ctx, W, H);
}

document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pauseAll(); else audio.resumeAll(); });

(async function boot() {
  resize();
  const names = [['map', 'img/map.webp'], ...ICONS.map(n => [n, `img/${n}.webp`]), ...CHARS.map(c => ['char-' + c.id, `img/char-${c.id}.webp`])];
  const got = await Promise.all(names.map(([, s]) => loadImg(s)));
  names.forEach(([k], i) => { IMG[k] = got[i]; });
  try { Object.assign(loops, await fetch('assets/bgm/loops.json').then(r => r.json())); } catch {}
  try { Object.assign(sprite, await fetch('assets/voice.json').then(r => r.json())); } catch {}
  fx = createFx(); view = createView(canvas, IMG, fx);
  director = createDirector({ fx, anim: view.anim, sound: n => audio.sfx(n), say: k => sayAndWait(k), wait, banner: (name, color, dur, cap) => fx.banner(IMG[name], color, dur, cap) });
  audio.preload(['voice.mp3', 'bgm/adventure.mp3', 'bgm/win.mp3', ...['dice', 'hop', 'lava', 'bridge', 'quicksand', 'pit', 'boing', 'whoosh', 'boom', 'sparkle', 'shield', 'quake', 'wind', 'fanfare'].map(n => `sfx/${n}.mp3`)]);
  $('loading').hidden = true;
  toTitle();
  requestAnimationFrame(t => { last = t; frame(t); });
  window.__ad = { ready: true, layout: () => ({ W, H, port: PORT }), busy: () => director.busy() || lock.locked(), camera: () => fx.camera(), piece: i => view.piece(i), state: () => state, cell: n => cellPos(n), tick, said };
  window.__game = { fitText, showRoll, get state() { return state; }, get rolls() { return rolls; }, lock, director, cellPos, view };
})();
