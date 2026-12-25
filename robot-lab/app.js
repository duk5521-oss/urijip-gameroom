// 로봇랩 시작과 화면 흐름: 랩(조립) → 지도에서 미션 고르기 → [출동!] 점검 → 탐험 → 성공 → 진짜 로봇 카드 → 랩.
// 노바 대사는 늘 다 끝난 뒤에(await say) 다음 화면으로 넘어간다. 화면을 바꿀 때마다 대사를 멈추고(hush),
// 탐험을 멈추고, 웃긴 장면을 끊는다.
import { load, save, setRobot, openBox, finishMission, addDex, addServed, markSeen, setMet, AGAIN } from './storage.js';
import { initLab } from './lab.js';
import { initSound, unlock, setMuted, sfx, _state as soundState } from './sound.js';
import { say, sayOnce, busy, saying, coming, hush, drain, dropWaiting, _setTimeScale, LINES } from './nova.js';
import { REGIONS, isOpen } from './regions.js';
import { START_PARTS } from './parts.js';
import { launchCheck, goodMoves } from './rules.js';
import { createPlay, airTiles } from './play.js';
import { startWorld } from './world.js';
import { loadPartImages } from './robotview.js';
import { _setStall } from './loadimg.js';
import { loadRegionArt } from './worldart.js';
import { loadCreatureArt } from './creatureart.js';
import { loadKitchenArt } from './kitchendraw.js';
import { CUES } from './kitchenui.js';
import { loadTownArt } from './towndraw.js';
import { loadStampArt, forgetStamps } from './stampart.js';
import { capacity, cooks, covered, nextTarget, openStage } from './cook.js';
import { mails } from './mail.js';
import { DISHES, STAGES } from './dishes.js';
import { STAMPS } from './neighbors.js';
import { DEX } from './creatures.js';
import { playFunny, unveil, HIT } from './fx.js';
import { showCard } from './cards.js';
import { createDex } from './dex.js';
import { createScreens } from './screens.js';

const TEST = new URLSearchParams(location.search).has('test');
let progress = load();
const getProgress = () => progress;
const setProgress = p => { progress = p; };
// 테스트에서 확인하는 기록: 출동 누름, 실제로 연 탐험, 누른 팔 도구, 목표를 다 이룬 지역
const launches = [], entered = [], tools = [], completes = [];

// 연출 시간 배율(테스트에서는 빨리. skipSay(true)면 0)
let pace = TEST ? 0.05 : 1;
const wait = ms => new Promise(r => setTimeout(r, ms * pace));

// 소리 켜고 끄기는 저장이 기준이다
setMuted(progress.muted);
if (!TEST) initSound();
else _setTimeScale(0.05);   // 테스트에서는 노바 대사를 빨리 넘긴다
// 첫 터치 때 소리 잠금을 푼다(아이패드는 touchend·click에서만 풀리기도 해서 셋 다 듣는다)
for (const ev of ['pointerdown', 'touchend', 'click']) window.addEventListener(ev, unlock, { capture: true, passive: true });
// 버튼 "톡": 지역 고르기, 진열대 탭, 소리 켜기, 닫기, 경고창 버튼, [랩으로] (파츠·출동은 따로 소리가 있다)
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.rg:not(.soon), .tab, .order, #sound, .real .close, #warn [data-act], .btn.back')) sfx('ui');
});

const ui = createScreens();
const labEl = ui.el.lab, worldEl = ui.el.world;
let screen = 'lab';

// ── 흐름 잠금: 흐름(출동, 복귀, 완료…)이 도는 동안 버튼을 또 눌러도 무시한다 ──
let locked = false;
let revealing = null;   // 지금 진열 중인 새 파츠
async function run(fn) {
  if (locked) return false;
  locked = true;
  document.body.classList.add('flowing');   // 흐름 중에는 랩을 만져도 반응하지 않는다(style.css)
  try { await fn(); } catch (err) { console.error(err); show('lab'); }   // 고장 나도 아이가 갇히지 않게 랩으로
  finally { locked = false; document.body.classList.remove('flowing'); }
  giftTime();   // 흐름에 밀린 손님 선물이 있으면 지금
  return true;
}
// 지금 대사를 끊고 새로 시작한다. 첫 안내는 flow가 바뀌면 멈춘다
let flow = 0;
function cut() { flow++; if (introStep === 'intro.3' && saying('intro.3')) seeIntro(); hush(); }   // 마지막 안내("미션을 골라요")는 듣다가 바로 해 봐도 본 것이다(줄만 서 있었으면 아니다)

// 지도에서 고를 수 있는 지역. 테스트는 ?lock=1을 붙일 때만 잠금이 적용된다(?test=1&world=<id> 바로가기도 그대로)
const regionOpen = id => (TEST && !new URLSearchParams(location.search).has('lock')) || isOpen(id);
const lab = initLab(labEl, {
  getProgress,
  isOpen: regionOpen,
  setRobot(robot) { progress = setRobot(progress, robot); },
  // 파츠를 처음 집으면 노바가 한 번 설명한다(그다음부터는 효과음만)
  onPick(id) { sayOnce(`part.${id}`, getProgress, setProgress); },
  onEquip(id, slot) {
    const r = progress.robot;
    if (busy()) return;   // 설명 중이면 장착 잡담은 건너뛴다
    const pair = slot !== 'move' && slot !== 'body' && r.left === id && r.right === id;
    say(pair ? 'equip.pair' : 'equip', { wait: false });
  },
  onMission(id) { if (locked) return; cut(); brief(id); },
  onNoMove() { if (locked) return; cut(); say('launch.noMove', { wait: false }); },
  onLaunch,
  onDex: openDex,
  hidden: () => pending(),
  onSound() { progress = { ...progress, muted: !progress.muted }; save(progress); setMuted(progress.muted); },
});

// 미션 브리핑. 끝까지 들으면 기억해 둔다(이번에 앱을 켠 동안). 기다리지 않는다(대사는 줄에서 차례로)
const briefed = new Set();
function brief(id) { say(`brief.${id}`).then(done => { if (done) briefed.add(id); }); }

// ── 도감: 랩과 탐험에서 연다. 탐험은 닫을 때까지 멈춘다 ──
// 노바가 하던 말은 도감 위에서 끝까지 한다. 첫 안내만은 쉬었다가 닫으면 이어서 한다(손가락이 도감에 가린 것을 가리키니까)
const dex = createDex(document.getElementById('dex'), { getProgress, nextFrame: TEST ? cb => setTimeout(() => cb(performance.now()), 16) : undefined });
let dexShut = Promise.resolve();   // 도감이 닫히면 끝난다
async function openDex() {
  if (locked || dex.isOpen()) return;
  if (introStep) { ui.clearHints(); hush(); }
  const w = world;
  if (w) w.pause(true);
  // 탐험에서는 그 지역 탭, 랩에서는 마지막으로 도감에 넣은 쪽(없으면 바다 생물)
  const last = progress.dex[progress.dex.length - 1], recent = Object.keys(DEX).find(k => DEX[k].includes(last));
  try { await (dexShut = dex.open(w ? w.state.region.id : recent)); }
  finally { if (w) w.pause(false); }   // 도감이 고장 나도 탐험은 다시 돈다
}

// ── 화면 바꾸기 ──
let world = null, images = null, entering = 0, funnyStop = null;
// keep: 탐험을 멈춘 채 남겨 둔다(식당·마을 카드에서 [더 요리하기]·[더 배달하기]로 이어 하게)
function show(name, { keep = false } = {}) {
  dex.close();
  cut();
  if (keep && world) world.pause(true);
  else if (name !== 'world') stopWorld();
  if (name !== 'funny' && funnyStop) { funnyStop.abort(); funnyStop = null; }
  worldEl.classList.remove('ending');
  ui.show(name);
  screen = name;
  if (name === 'lab') lab.refresh();
}

// ── [출동!] ──
function onLaunch(id) {
  if (locked) return;
  const region = REGIONS[id], robot = progress.robot;
  if (!region) return;
  launches.push(id);
  const c = launchCheck(robot, region);
  if (c.ok === 'warn') openWarn(id, c.missing);
  else if (c.funny) run(() => funnyFail(id, robot));
  else if (c.ok === true) run(() => launchTo(id, robot));
}

// 팔 도구가 없어 목표를 못 이룰 때: 노바가 먼저 알려 주고 고르게 한다(막지는 않는다)
let warnRegion = null;
function openWarn(id, missing) {
  run(async () => {
    cut();
    warnRegion = id;
    ui.openWarn(progress.owned, missing);
    await say(`warn.noTool.${id}`);
    if (ui.warnOpen()) ui.warnActs();
  });
}
document.getElementById('warn').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || locked || !ui.warnOpen()) return;
  ui.closeWarn();
  if (b.dataset.act === 'anyway') run(() => launchTo(warnRegion, progress.robot));
  else { cut(); revealSoon(); }   // 다시 조립: 랩 그대로
});

// 빛 기둥을 타고 출동한다(대사가 끝난 뒤 0.8초)
async function beamUp() {
  cut();
  await say('launch');
  sfx('beam');   // 빛 기둥이 차오르고 슈와앙
  ui.pillarUp(800 * pace);
  await wait(800);
}

const sandy = (id, robot) => robot.move === 'screw' && REGIONS[id].medium === 'land' && `scene.${id}.screw` in LINES;
async function launchTo(id, robot) {
  await beamUp();
  const w = await enterWorld(id, robot);
  ui.pillarDown();
  if (!w) return;
  w.fire([{ type: 'land' }]);
  // 땅 위 지역에 스크루로 오면: 착지하자 모래(밀가루)가 분수처럼 솟는다. 한 번 보여 주고 그대로 진행
  // (강 마을 town은 스크루로 강을 헤엄치는 곳이라 모래 분수 장면이 일부러 없다 — LINES에 scene.town.screw가 없다)
  if (sandy(id, robot)) {
    const s = w.state, c = id === 'kitchen' ? '245,240,228' : undefined;
    try { for (let i = 0; i < 90; i++) w.fx.spawn('sandJet', { x: s.x + (Math.random() - 0.5) * 0.6, y: s.y, c }); } catch (err) { console.error(err); }
    sfx('geyser');   // 모래 분수 푸슉
    say(`scene.${id}.screw`, { wait: false });
  }
  // 지도를 안 누르고 바로 출동해서(또는 브리핑이 끊겨서) 할 일을 못 들었으면, 내린 뒤 한 번 알려 준다.
  // 이미 깬 곳이나 끝까지 들은 곳은 다시 말하지 않는다
  if (!progress.missions[id] && !briefed.has(id)) brief(id);
  if (cooks(REGIONS[id]) && covered(w.state)) { await wait(900); uncover(); }   // 지난번에 천을 걷기 전에 나갔으면, 내려선 다음에 걷는다
  if (cooks(REGIONS[id])) firstOrder(world);
}
// 식당에 내려 할 일 이야기와 "새 메뉴"까지 끝나면 첫 손님의 주문을 한 번 읽어 준다. 아이가 먼저 시작했으면(begun) 읽지 않는다
async function firstOrder(w) {
  const mine = () => !!w && world === w && !begun;
  await wait(900);
  while (mine() && (locked || busy() || dex.isOpen())) await new Promise(r => setTimeout(r, 100));
  if (mine()) w.ui.call();
}

// 웃긴 실패: 지역에 착지하자마자 웃긴 장면(5초) → 노바 한마디 → 랩으로. 로봇은 그대로
async function funnyFail(id, robot) {
  await beamUp();
  images = await loadPartImages();   // 이미 받았으면 바로. 지난번에 못 받은 그림이 있으면 그것만 다시
  show('funny');
  ui.pillarDown();
  ui.where(REGIONS[id]);
  const stop = new AbortController();
  funnyStop = stop;
  sfx('land');
  setTimeout(() => { if (!stop.signal.aborted) sfx('funny'); }, 700 * pace);
  // 헤드리스 테스트(가상 시간)는 requestAnimationFrame이 안 돌아 setTimeout으로. skipSay면 장면도 빨리 감는다
  let ft = 0;
  const nextFrame = !TEST ? undefined : pace ? cb => setTimeout(() => cb(performance.now()), 16) : cb => setTimeout(() => cb(ft += 50), 4);
  await playFunny(ui.el.funny.querySelector('canvas'), `${id}.${robot.move}`, robot, images, { signal: stop.signal, nextFrame });
  if (stop.signal.aborted) return;
  await say(`funny.${id}.${robot.move}`);
  show('lab');
  await revealNew();
  lab.tryMoves(goodMoves(REGIONS[id]));   // 무엇으로 바꾸면 되는지 진열대가 깜빡여 알려 준다
}

// ── 탐험 화면 ──
// 못 가는 땅 → 노바 한마디
const BLOCKED = { w: 'water', p: 'pit', g: 'gap', r: 'rock', '#': 'wall', i: 'ice', I: 'ice2', b: 'boulder', v: 'vine', x: 'grease' };
const LOW = { kitchen: 'counter', town: 'roof' };   // 식당의 p는 조리대, 마을의 p는 낮은 지붕
function wayRound(tile, regionId) {
  if (tile === 'p' && LOW[regionId]) return LOW[regionId];
  if (tile === 'w' && regionId === 'town' && !airTiles(world.state).includes('w')) return 'bridge';   // 마을에서 날지 못하는 로봇: 바로 옆에 나무다리가 있다
  return BLOCKED[tile];
}

// 식당과 마을: 미션을 깬 뒤에도 같은 곳에서 이어 한다(손님도 택배도 계속 온다). 음식과 우표도 같은 방법으로 도감에 넣는다
const endless = region => cooks(region) || mails(region);
const earned = id => id in DISHES || id in STAMPS;

async function enterWorld(regionId, robot = progress.robot) {
  const region = REGIONS[regionId];
  if (!region) return null;
  const my = ++entering;   // 여러 번 불리면 마지막 부름만 들어간다
  // 파츠 그림과 지역 그림(땅 무늬·물체)을 불러 온 뒤 연다. 6초 동안 아무 그림도 안 오면 그냥 연다(loadimg.js). 없는 그림은 도형으로 그린다
  [images] = await Promise.all([loadPartImages(), loadRegionArt(regionId), region.life && loadCreatureArt(), cooks(region) && loadKitchenArt(), ...(mails(region) ? [loadTownArt(), loadStampArt()] : [])]);
  if (my !== entering) return null;   // 기다리는 사이 더 나중 부름이 있었다
  show('world');
  finale = false; served = later = surprise = gift = null; wrongs = shorts = nos = 0; star = begun = false; made.clear();
  const state = createPlay(region, robot, progress);
  const h = startWorld(worldEl.querySelector('canvas'), state, images, {
    onEvent(e) { worldEvent(e, regionId); },
    onTool(side) { tools.push(side); },
    isNew,
    onAgain: metAgain,
    onExit: goBack,
    onDex: openDex,
    onHint: whereIs,
    reading: id => saying(`clue.${id}`),
    busy: () => locked || busy(),
    // 헤드리스 테스트(가상 시간)에서는 requestAnimationFrame이 돌지 않아 setTimeout으로 돌린다
    nextFrame: TEST ? cb => setTimeout(() => cb(performance.now()), 16) : undefined,
  });
  world = { state, ...h };
  entered.push(regionId);
  if (window.__rl) window.__rl.world = world;
  return world;
}

function worldEvent(e, regionId) {
  if (e.type === 'box') { foundBox(e); return; }
  if (e.type === 'take' || e.type === 'serve') begun = true;
  if (e.type === 'serve') { saveServed(e.dish, regionId); return; }
  if (e.type === 'reward') { gift = { ...e, first: gifted === e.part }; if (e.at !== REGIONS[regionId].goal.count) giftTime(); return; }   // 첫 선물은 바로 뒤에 오는 complete의 축하에서
  if (e.type === 'complete') { missionDone(regionId); return; }
  if (e.type === 'photo') { photo(e.species, regionId); return; }
  if (e.type === 'dish' || e.type === 'stamp') { served = e.dish || e.stamp; discover(served); praise(regionId); tellSurprise(); return; }
  if (e.type === 'event' && e.state === 'new') { surprise = e.id; tellSurprise(); return; }
  if (locked) return;   // 흐름 중에는 잡담하지 않는다
  if (e.type === 'pick') say(`clue.${e.home}`, { wait: false, when: () => carrying(e.home) });   // 막 집은 택배의 단서. 하던 말이 있으면 그다음에(그때까지 들고 있으면)
  else if (e.type === 'funny' && e.kind === 'flipfail') say('scene.kitchen.flipfail', { wait: false });
  else if (e.type === 'mystery') { const k = e.why === 'tool' ? 'cook.wrongTool' : 'cook.wrongFood'; if (!coming(k)) say(k, { wait: false, after: CUES.mystery, when: stillAsks(e.seat) }); }
  else if (e.type === 'plated' || e.type === 'refuse') trashHint();
  else if (e.type === 'goal' && regionId === 'kitchen' && e.done === e.total) { if (e.done > STAGES.at(-1).at) say('again.kitchen', { wait: false }); }   // 파츠를 다 받은 뒤로 다섯 명마다
  else if (busy()) return;
  else if (e.type === 'blocked' && BLOCKED[e.tile]) say(`blocked.${wayRound(e.tile, regionId)}`, { wait: false });
  else if (e.type === 'wrong') { if (wrongs++ % 3 === 0) say('wrong.home', { wait: false }); }   // 세 번에 한 번만. 나머지는 이웃의 몸짓으로
  else if (e.type === 'short') { if (shorts++ % 3 === 0) say('cook.short', { wait: false, after: CUES.short, when: stillAsks(e.seat) }); }   // 모자란 재료는 카드에서 튄다
  else if (e.type === 'no') { if (nos++ % 3 === 0) say('serve.no', { wait: false, after: CUES.no, when: stillAsks(e.seat) }); }
  else if (e.type === 'goal' && e.done < e.total) say('goal.one', { wait: false });
}

// 식당에서 늦춘 말이 아직 쓸모 있나: 그 식당에 그대로 있고, 도감을 안 열었고, 그 손님이 같은 음식을 아직 기다린다(seat: 자리 id, 없으면 안 본다)
function stillAsks(id) {
  const w = world, seat = w.state.kitchen.seats.find(o => o.id === id), dish = seat && seat.dish;
  return () => world === w && !dex.isOpen() && (!seat || (seat.dish === dish && (seat.mood === 'wait' || seat.mood === 'enter')));
}
const carrying = home => !!world && !!world.state.town && world.state.town.parcels.some(p => p.home === home && p.state === 'held');

// 상자를 찾으면 바로 기기에 저장한다(openBox가 save까지 한다). 안에 든 새 파츠는 랩에 돌아가서 소개한다
function foundBox(e) {
  if (!progress.boxes.includes(e.boxId)) progress = openBox(progress, e.boxId, e.part);
  if (!locked) say('box.found', { variant: e.hidden ? 1 : 0, wait: false });
}

// ── 식당 손님 ──
// 드리는 순간 손님 수·도감·보상 파츠·별을 한 번에 저장한다. 축하와 설명은 다음 프레임의 이벤트에서 하므로, 그 사이에 나가도 잃지 않는다
const made = new Set();     // 저장은 했지만 아직 새 음식이라고 알리지 않은 것
let gifted = null, star = false;   // gifted: 이번에 처음 받은 파츠, star: 이번에 처음 끝낸 임무
let gift = null;            // 아직 안 보여 준 선물 { at, part, first: 처음 받은 파츠인가 }
let shorts = 0, nos = 0;    // 모자람·안 받음 횟수(노바가 조용할 때만)
let begun = false;          // 이번 방문에 아이가 먼저 주문을 듣거나 재료를 집거나 음식을 드렸나(firstOrder)
function saveServed(dish, regionId) {
  const n = progress.served + 1, prize = STAGES.find(o => o.at === n), mission = n >= REGIONS[regionId].goal.count ? regionId : null;
  if (!progress.dex.includes(dish)) made.add(dish);
  if (prize) gifted = progress.owned.includes(prize.part) ? null : prize.part;
  star = !!mission && !progress.missions[mission];
  progress = addServed(progress, { dish, prize, mission });
}

// 은쟁반: 식당을 멈추고 새 파츠를 보여 준다(노바의 말까지 끝나야 끝난다). 이미 가진 파츠면 false
async function showGift(line) {
  const g = gift, w = world;
  gift = null;
  if (!g || !w || !g.first) return false;
  w.pause(true);
  for (const [name, at] of [['lid', CUES.lid], ['newpart', CUES.gift]]) setTimeout(() => { if (world === w) sfx(name); }, at * pace);
  await w.ui.reward({ part: g.part, dishes: Object.keys(DISHES).filter(id => DISHES[id].open === g.at), hold: say(line, { after: CUES.talk }) });
  return true;
}
// 7·12명째: 음식 설명 → 은쟁반(이미 가진 파츠면 칭찬만) → 천 걷기. 흐름이 도는 중이면 그 흐름이 끝난 뒤에(run)
function giftTime() {
  if (!gift || locked) return;
  if (!world) { gift = null; return; }
  const id = world.state.region.id;
  worldEl.classList.add('ending');
  run(async () => {
    finale = true;
    await lastWords();
    await wait(900);   // 손님이 먹는 모습을 잠깐 본다
    if (!await showGift('reward.more')) { sfx('fanfare'); await say('again.kitchen'); }
    worldEl.classList.remove('ending');
    goOn(id);
  });
}
// 멈춰 둔 식당·마을에서 그대로 이어 한다: 새 메뉴의 천부터 걷고, 축하하는 동안 받은 새 음식·우표 이야기를 한다
function goOn(regionId) {
  finale = false;
  world.pause(false);
  uncover();
  if (later) say(`dex.${later}`, { wait: false });
  later = null;
  praise(regionId);
  setTimeout(tellSurprise);   // 흐름이 풀린 다음에
}
// 천 걷기: 손님 수만큼 새 메뉴를 열고, 걷은 것을 적어 둔다(다음에 들어올 때 또 걷지 않게). 새로 열 것이 없으면 아무 일 없다
function uncover() {
  const evs = world && cooks(world.state.region) ? openStage(world.state) : [];
  if (!evs.length) return;
  progress = markSeen(progress, `menu.${world.state.kitchen.stage}`);
  world.fire(evs);
  tellMenu(world, world.state.t + Math.max(...unveil(world.state, evs[0]).map(o => o.delay)) + CUES.cloth / 1000);   // 천이 다 걷힌 다음에
}
// 탐험 시간(state.t)이 off초가 되면 "새 메뉴" 이야기를 한다. 그 사이 도감을 열었으면(천도 멈춘다) 닫은 뒤에
function tellMenu(w, off) {
  say('menu.open', { after: (off - w.state.t) * 1000, when: () => world === w && !dex.isOpen() }).then(done => {
    if (!done && world === w && dex.isOpen()) dexShut.then(() => { if (world === w) tellMenu(w, off); });
  });
}
// 드릴 데 없는 음식으로 손이 꽉 찼다: 먹보 통을 처음 한 번만 말로 알려 준다(그 뒤로는 화살표와 벌린 입만)
function trashHint() {
  const s = world && world.state, stuck = () => s.kitchen.hold.length >= capacity(s) && nextTarget(s)?.act === 'gulp';
  if (!s || progress.seen.includes('trash.hint') || coming('trash.hint') || !stuck()) return;
  say('trash.hint', { when: stuck }).then(done => { if (done) progress = markSeen(progress, 'trash.hint'); });
}

// 도감에 없는 생물인가. 미션이 끝난 뒤(finale)에는 찍지 않는다(바로 축하하러 가니까 설명할 틈이 없다. 다음에 만나면 찍힌다)
// 음식과 우표는 축하하는 동안 받아도 새 것이다: 바로 저장하고 이름표(우표는 쾅)도 띄운다. 설명만 이어 할 때로 미룬다(later)
let finale = false, praising = false;
let served = null, later = null;   // served: 막 드린 음식·막 받은 우표, later: 설명을 미룬 것(마지막 것만. 나머지는 도감에서 듣는다)
// 도감 설명. 우표는 쾅 찍히고 0.5초 뒤에 시작한다(바로 말하면 쾅 소리가 작아진다)
const tell = id => say(`dex.${id}`, { wait: false, after: id in STAMPS ? (HIT + 0.5) * 1000 : 0 });
const isNew = id => (!finale || earned(id)) && (made.has(id) || !progress.dex.includes(id));
// 처음 본 생물·처음 만든 음식·처음 받은 우표: 바로 도감에 저장하고 설명한다
function discover(id) {
  if (!isNew(id)) return;
  made.delete(id);
  progress = addDex(progress, id);
  if (finale) later = id;
  else tell(id);
}
// 생물이 찍혔다(처음이면 저장하고 설명. 설명은 줄을 서서 하나씩. 미션이 끝나면 하던 설명만 마저 하고 나머지는 건너뛴다. 도감에서 다시 들을 수 있다)
function photo(id, regionId) {
  discover(id);
  praise(regionId);
}
// 이 지역 도감(생물·음식)을 다 채웠으면 한 번 축하한다. 끝까지 못 들었으면 다음에 생물을 보거나 음식을 드릴 때 다시.
// 그 지역의 대사가 없으면 말없이 넘어간다(들은 것으로 저장하지도 않는다). 바다 생물의 대사는 dex.all
function praise(regionId) {
  const key = `dex.all.${regionId}`, line = regionId === 'sea' ? 'dex.all' : key, all = DEX[regionId] || [];
  if (finale || praising || !LINES[line] || !all.length || progress.seen.includes(key) || !all.every(k => progress.dex.includes(k))) return;
  praising = true;
  say(line).then(done => { praising = false; if (done) progress = markSeen(progress, key); });
}

// 도감에 있는 생물을 또 만났다: 세 번(AGAIN)에 한 번 설명을 다시 들려준다(true면 사진틀·이름도 나온다).
// 노바가 말하는 중이면 끼어들지 않고 세어만 두었다가, 다음에 만날 때 들려준다. 횟수는 기기에 저장해 껐다 켜도 이어진다
function metAgain(id) {
  if ((finale && !earned(id)) || !progress.dex.includes(id)) return false;   // 음식·우표는 축하 중에도 센다(locked라 설명은 다음에)
  const n = Math.min(AGAIN, (progress.met[id] || 0) + 1), again = n >= AGAIN && !locked && !busy();
  if (again) tell(id);
  progress = setMet(progress, id, again ? 0 : n);
  return again;
}

// 마을의 깜짝 사건: 생기면 한 번 알려 준다. 막 드린 택배의 우표가 아직 안 나왔으면 우표 이야기 다음에,
// 축하에 밀려 못 들었으면 이어 할 때(그때까지 안 풀렸으면) 말한다
let surprise = null, wrongs = 0;   // surprise: 아직 다 못 알린 사건, wrongs: 다른 집에 간 횟수(노바가 조용할 때만)
function tellSurprise() {
  const id = surprise, t = world && world.state.town, open = () => !!t.event && t.event.id === id && t.event.state === 'new';
  if (!id || !t || locked || t.news.length || coming(`event.${id}`)) return;
  if (!open()) { surprise = null; return; }   // 벌써 풀었다
  say(`event.${id}`, { when: open }).then(done => { if (done && surprise === id) surprise = null; });
}

// 마을 주소 카드를 눌렀다: 그 집 단서를 다시 읽어 준다.
// 식당 주문표를 눌렀다: 주문을 읽어 준다(어디로 갈지는 화살표와 반짝이는 선반이 알려 준다).
// 이미 하던 말은 끝까지 하고, 그동안 여러 번 누르면 마지막에 누른 것만 말한다(그 사이 미션이 끝났으면 말하지 않고 잊는다)
let asked = null, telling = null;
async function whereIs(id) {
  if (locked || !world) return;
  begun = true;
  const key = `${id in DISHES ? 'order' : 'clue'}.${id}`;
  asked = key === telling ? null : key;
  if (telling) return;
  try { while (asked && !locked) { telling = asked; asked = null; if (!await say(telling)) break; } } finally { telling = asked = null; }
}

// 우표가 찍히기 전에(드린 뒤 1.2초쯤, 또는 그때 연 도감에서) 앱을 끄거나 가리면: 그 우표까지 넣어 저장해 둔다.
// 손에 든 기록(progress)은 그대로 둔다. 끄지 않고 돌아오면 새 우표로 찍히고 설명도 나온다
function keepStamps() {
  const news = world && world.state.town ? world.state.town.news : [];
  if (news.length) save({ ...progress, dex: [...new Set([...progress.dex, ...news])] });
}
window.addEventListener('pagehide', keepStamps);
document.addEventListener('visibilitychange', () => { if (document.hidden) keepStamps(); });

function stopWorld() {
  if (!world) return;
  const { kitchen, town } = world.state;
  for (const id of (kitchen || town)?.news || []) progress = addDex(progress, id);   // 드리자마자 떠나서 아직 못 전한 음식·우표도 저장한다
  world.stop();
  world = null;
  forgetStamps();   // 쾅 연출에 쓰려고 담아 둔 우표 그림(아이패드 메모리)
  if (window.__rl) window.__rl.world = null;
}

// [랩으로]: 랩으로 돌아와 노바가 맞이하고, 새 파츠가 있으면 진열한다. 찾은 상자는 이미 저장되어 있다
function goBack() {
  const id = world && world.state.region.id, odd = id && sandy(id, world.state.robot);   // 땅에 스크루로 갔었나
  run(async () => {
    show('lab');
    await say('back');
    await revealNew();
    if (odd) lab.tryMoves(goodMoves(REGIONS[id]));
  });
}

// 하던 말만 마저 듣는다(바로 축하하게). 줄만 서 있던 말은 빼되, 막 드린 음식·막 받은 우표의 설명은 남긴다
async function lastWords() {
  const last = `dex.${served}`, due = coming(last);
  dropWaiting();
  if (due && !coming(last)) tell(served);
  await drain();
}

// 미션 성공: 저장 → 축하 → done → (식당은 은쟁반) → 진짜 로봇 카드 → 랩(새 파츠 진열). 식당과 마을은 카드에서 이어 하기도 고를 수 있다
// 이미 성공한 지역을 또 해내면 카드는 다시 보여 주지 않고 짧게 칭찬만 하고 계속 탐험한다(남은 상자 찾기)
function missionDone(regionId) {
  completes.push(regionId);
  const again = !!progress.missions[regionId] && !star;   // 식당은 드릴 때 이미 저장했다
  star = false;
  progress = finishMission(progress, regionId);   // 흐름이 막혀도 성공은 꼭 저장한다
  const goesOn = endless(REGIONS[regionId]);
  if (again && gift) { giftTime(); return; }
  if (again) { if (!locked) say(goesOn ? `again.${regionId}` : 'done.again', { wait: false }); return; }
  worldEl.classList.add('ending');   // 축하하는 동안 [랩으로]는 흐리게(눌러도 안 되니까)
  run(async () => {
    finale = true;   // 지금부터는 새 생물을 찍지 않는다(설명이 붙어 축하가 밀리지 않게)
    const t0 = performance.now(), w = world;
    await lastWords();
    if (performance.now() - t0 > 1500 * pace && w) {   // 듣는 사이 불꽃과 팡파르가 끝났으면 다시 터뜨린다
      sfx('fanfare');
      try { w.fx.spawn('complete', { x: w.state.x, y: w.state.y }); } catch (err) { console.error(err); }
    }
    cut();
    await wait(900);   // 팡파르와 불꽃을 잠깐 본다
    await say(`done.${regionId}`);
    await showGift('reward.first');
    show('card', { keep: goesOn });
    // 장면은 탐험에서 불러 둔 파츠 그림을 쓴다. 헤드리스 테스트는 requestAnimationFrame이 안 돌아 setTimeout으로
    const pick = await showCard(ui.el.card, regionId, { images, nextFrame: TEST ? cb => setTimeout(() => cb(performance.now()), 16) : undefined,
      actions: goesOn ? [['more', cooks(REGIONS[regionId]) ? '더 요리하기' : '더 배달하기'], ['lab', '랩으로']] : undefined });
    if (pick === 'more' && world) {   // 멈춰 둔 식당·마을에서 그대로 이어 한다
      show('world');
      goOn(regionId);
      return;
    }
    show('lab');
    await revealNew();
  });
}

// 상자에서 얻었지만 아직 소개하지 않은 파츠(seen에 newpart.<id>가 없음). 소개 전에는 진열대에서 잠가 둔다
function pending() {
  return progress.owned.filter(id => !START_PARTS.includes(id) && id !== revealing && !progress.seen.includes(`newpart.${id}`));
}
// 하나씩: 조명을 받으며 진열대에 올라가고 노바가 소개한다. 끝까지 소개해야 seen에 저장(끊기면 다음에 다시)
async function revealNew() {
  for (let id = pending()[0]; id; id = pending()[0]) {
    revealing = id;
    sfx('newpart');
    const [, told] = await Promise.all([lab.showNewPart(id), sayOnce(`newpart.${id}`, getProgress, setProgress)]);
    revealing = null;
    if (!told) break;
  }
  revealing = null;
  if (screen === 'lab') lab.refresh();
}

// 랩에서 하던 말과 도감이 끝나는 대로 소개한다(기다리는 동안 랩은 잠그지 않는다). 안내나 인사가 도중에 끊겨도
// 새 파츠가 다음 탐험을 다녀올 때까지 잠겨 있지 않게. 그 사이 출동했거나 경고 창이 떴으면 그쪽이 끝날 때 소개한다
async function revealSoon() {
  do { await drain(); await dexShut; } while (busy() || dex.isOpen());
  if (screen === 'lab' && !ui.warnOpen() && pending().length) run(revealNew);
}

// ── 처음 켤 때: 랩 불이 켜지며 인사하고, 조립을 손가락으로 한 번 안내한다 ──
// 끝까지 들은 안내만 seen에 저장한다. 도중에 끊기면(지도를 누르는 등) 다음에 켤 때 남은 것만 한다
let introRunning = false, introStep = '';   // introStep: 지금 말하는 안내
async function intro() {
  const my = flow, live = () => my === flow;
  const $ = s => labEl.querySelector(s);
  introRunning = true;
  labEl.classList.add('lights');
  try {
    await say(progress.seen.includes('hello') ? 'hello.back' : 'hello');
    if (!live()) return;
    setProgress(markSeen(progress, 'hello'));
    // 세로 화면은 진열대가 탭이라, 가리킬 칸이 보이게 이동 탭을 연다
    const steps = [
      ['intro.1', () => ui.hint($('.shelf .cell[data-part="propeller"]'), $('#stage'))],
      ['intro.2', () => ui.hint($('.shelf .cell[data-part="screw"]'))],
      ['intro.3', () => ui.hint($('#map'), $('#go'))],
    ];
    for (const [key, point] of steps) {
      if (progress.seen.includes(key)) continue;
      do {   // 말하는 도중에 도감을 열면 닫은 뒤에 이 안내부터 다시
        await dexShut;
        if (!live()) return;
        introStep = key;
        lab.setTab('move');
        point();
        await say(key);
        if (!live()) return;
        introStep = '';
      } while (dex.isOpen());
      setProgress(markSeen(progress, key));
    }
    seeIntro();
  } finally {
    ui.clearHints();
    introRunning = false; introStep = '';
    revealSoon();
  }
}

function seeIntro() {
  if (progress.introSeen) return;
  progress = { ...progress, introSeen: true };
  save(progress);
}

// 다시 켤 때: 인사하고, 소개 못 한 새 파츠가 있으면 진열한다
let greeting = false;
async function greetBack() {
  greeting = true;
  try { await say('hello.back'); await revealSoon(); } finally { greeting = false; }   // 도감을 보고 있으면 새 파츠는 닫은 뒤에
}

// ── 시작: 어두운 랩에 [랩 불 켜기] 버튼 하나. 누르면 소리 잠금을 풀고(아이패드) 불이 켜지며 인사한다 ──
// 누르기 전에는 노바가 말하지 않는다(아이패드는 터치 전에 소리가 안 나서 대사가 조용히 지나가 버린다)
const startEl = document.getElementById('start');
let started = false;
function begin() {
  if (started) return;
  started = true;
  unlock();
  sfx('power');   // 잠금이 풀리자마자 웅 → 반짝 → 봉
  startEl.hidden = true;
  lightsOn();
  if (!progress.introSeen) intro();
  else greetBack();
  // 도감 그림은 첫인사가 나오는 동안 조용히 미리 불러온다(도감을 열면 바로 보이게)
  setTimeout(loadCreatureArt, 3000 * pace);
}
startEl.querySelector('button').addEventListener('click', begin);
// 랩 불 켜기 연출(한 번 끝나면 class를 떼어 다시 랩에 올 때 또 깜빡이지 않게)
function lightsOn() {
  labEl.classList.add('lights');
  const off = () => { labEl.classList.remove('lights'); labEl.removeEventListener('animationend', end); };
  const end = e => { if (e.animationName === 'lightsOn') off(); };
  labEl.addEventListener('animationend', end);
  setTimeout(off, 2000);
}

const q = new URLSearchParams(location.search);
if (TEST) {
  window.__rl = {
    ready: true, lab, dex, launches, entered, tools, completes, enterWorld, world: null,
    getProgress: () => progress,
    screen: () => screen,
    idle: () => started && !locked && !busy() && !introRunning && !greeting,
    tapStart: begin,
    skipSay(on) { pace = on ? 0 : 0.05; _setTimeScale(pace); },
    stall: _setStall,   // 그림을 얼마나 기다리나(ms)
    sound: soundState,   // 고리·배경 소리 상태(테스트용)
  };
}
// ?test=1&world=mars&robot=core,wheel,,claw 로 바로 탐험 화면을 연다(화면 확인용)
if (TEST && q.get('world')) {
  const [body, move, left, right] = (q.get('robot') || '').split(',');
  const robot = q.get('robot') ? { body: body || 'core', move: move || null, left: left || null, right: right || null } : progress.robot;
  started = true;
  startEl.hidden = true;
  enterWorld(q.get('world'), robot).then(w => w && uncover());
}
