// 로봇랩 시작: 저장을 불러오고 랩을 연다. (출동 연출과 화면 흐름은 다음 작업에서 붙인다)
import { load, save, setRobot, openBox } from './storage.js';
import { initLab } from './lab.js';
import { initSound, unlock, setMuted } from './sound.js';
import { say, sayOnce, busy, hush, _setTimeScale } from './nova.js';
import { REGIONS } from './regions.js';
import { createPlay } from './play.js';
import { startWorld } from './world.js';
import { loadPartImages } from './robotview.js';

const TEST = new URLSearchParams(location.search).has('test');
let progress = load();
const launches = [];   // 출동한 지역 (테스트에서 확인)
const getProgress = () => progress;
const setProgress = p => { progress = p; };

// 소리 켜고 끄기는 저장이 기준이다
setMuted(progress.muted);
if (!TEST) initSound();
else _setTimeScale(0.05);   // 테스트에서는 노바 대사를 빨리 넘긴다
// 첫 터치 때 소리 잠금을 푼다(아이패드는 touchend·click에서만 풀리기도 해서 셋 다 듣는다)
for (const ev of ['pointerdown', 'touchend', 'click']) window.addEventListener(ev, unlock, { capture: true, passive: true });

const lab = initLab(document.getElementById('lab'), {
  getProgress,
  setRobot(robot) { progress = setRobot(progress, robot); },
  // 파츠를 처음 집으면 노바가 한 번 설명한다(그다음부터는 효과음만)
  onPick(id) { sayOnce(`part.${id}`, getProgress, setProgress); },
  onEquip(id, slot) {
    const r = progress.robot;
    if (busy()) return;   // 설명 중이면 장착 잡담은 건너뛴다
    const pair = slot !== 'move' && slot !== 'body' && r.left === id && r.right === id;
    say(pair ? 'equip.pair' : 'equip', { wait: false });
  },
  onLaunch(regionId) { launches.push(regionId); },
  onMission() {},
  onSound() { progress = { ...progress, muted: !progress.muted }; save(progress); setMuted(progress.muted); },
});

// ── 탐험 화면 ──
const labEl = document.getElementById('lab'), worldEl = document.getElementById('world');
// 못 가는 땅 → 노바 한마디
const BLOCKED = { w: 'water', p: 'pit', g: 'gap', r: 'rock', '#': 'wall', i: 'ice', I: 'ice2', b: 'boulder', v: 'vine', x: 'grease' };
const tools = [];      // 누른 팔 도구 버튼(테스트에서 확인)
const completes = [];  // 목표를 다 이룬 지역(완료 흐름은 다음 작업. 지금은 기록만)
let world = null, images = null, entering = 0;

// 노바 말풍선을 보이는 화면으로 옮긴다(노바는 #nova를 id로 찾는다)
function moveNova(toWorld) {
  const n = document.getElementById('nova');
  if (!n) return;
  if (toWorld) worldEl.append(n);
  else labEl.querySelector('#stage').before(n);
}

async function enterWorld(regionId, robot = progress.robot) {
  const region = REGIONS[regionId];
  if (!region) return null;
  const my = ++entering;   // 여러 번 불리면 마지막 부름만 들어간다
  exitWorld();
  images = images || await loadPartImages();
  if (my !== entering) return null;   // 기다리는 사이 더 나중 부름이 있었다
  hush();
  labEl.hidden = true;
  worldEl.hidden = false;
  moveNova(true);
  const state = createPlay(region, robot, progress);
  const h = startWorld(worldEl.querySelector('canvas'), state, images, {
    onEvent(e) {
      if (e.type === 'blocked' && BLOCKED[e.tile] && !busy()) say(`blocked.${BLOCKED[e.tile]}`, { wait: false });
      else if (e.type === 'box') foundBox(e);
      else if (e.type === 'goal' && e.done < e.total && !busy()) say('goal.one', { wait: false });
      else if (e.type === 'funny' && e.kind === 'flipfail') say('scene.kitchen.flipfail', { wait: false });
      else if (e.type === 'complete') completes.push(regionId);
    },
    onTool(side) { tools.push(side); },
    onExit: exitWorld,
    // 헤드리스 테스트(가상 시간)에서는 requestAnimationFrame이 돌지 않아 setTimeout으로 돌린다
    nextFrame: TEST ? cb => setTimeout(() => cb(performance.now()), 16) : undefined,
  });
  world = { state, ...h };
  if (window.__rl) window.__rl.world = world;
  return world;
}

// 상자를 찾으면 바로 기기에 저장하고(openBox가 save까지 한다) 노바가 알려 준다
function foundBox(e) {
  if (!progress.boxes.includes(e.boxId)) progress = openBox(progress, e.boxId, e.part);
  say('box.found', { variant: e.hidden ? 1 : 0, wait: false });
  say(`newpart.${e.part}`, { wait: false });
}

function exitWorld() {
  if (!world) return;
  world.stop();
  world = null;
  if (window.__rl) window.__rl.world = null;
  hush();
  moveNova(false);
  worldEl.hidden = true;
  labEl.hidden = false;
}

if (TEST) {
  window.__rl = { ready: true, lab, getProgress: () => progress, launches, enterWorld, world: null, tools, completes };
  // ?world=mars&robot=core,wheel,,claw 로 바로 탐험 화면을 연다(화면 확인용)
  const q = new URLSearchParams(location.search), wr = q.get('world');
  if (wr) {
    const [body, move, left, right] = (q.get('robot') || '').split(',');
    const robot = q.get('robot') ? { body: body || 'core', move: move || null, left: left || null, right: right || null } : progress.robot;
    enterWorld(wr, robot);
  }
}
