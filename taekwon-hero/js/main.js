// 화면 전환: 시작 → 지도 → 달리기 → 관문 → 격파 → 클리어 → 지도 (5개 다 깨면 엔딩)
import { createAudio } from './audio.js';
import { loadProgress, saveProgress, addStar, recordBolts, isUnlocked, allCleared } from './progress.js';
import { STAGES } from './stages.js';
import { mountRun } from './runner-view.js';
import { createRun, levers, swingAngle } from './runner.js';
import { mountBreak } from './break.js';
import { mountLearn } from './learn.js';
import * as lever from './gates/lever.js';
import * as float from './gates/float.js';
import * as pulley from './gates/pulley.js';
import * as light from './gates/light.js';
import * as magnet from './gates/magnet.js';
import { mountWorld } from './world.js';
import { loadImages } from './assets.js';

const GATES = { lever, float, pulley, light, magnet };
const $ = s => document.querySelector(s);
const IMG = n => `assets/img/${n}.webp`;
const SPRITES = ['hero-run1', 'hero-run2', 'hero-run3', 'hero-run4', 'hero-jump', 'hero-bump', 'spike', 'barrel', 'rock'];

let storage; try { storage = window.localStorage; } catch { storage = undefined; }
let progress = loadProgress(storage);
let loops = {};
const sprite = {}, sfxSprite = {};   // 목소리와 효과음 묶음 파일의 위치표
const audio = createAudio({ storage, loops, sprite, sfxSprite });
fetch('assets/bgm/loops.json').then(r => r.json()).then(j => Object.assign(loops, j)).catch(() => {});
const tables = Promise.all([['voice', sprite], ['sfx', sfxSprite]].map(([n, t]) => fetch(`assets/${n}.json`).then(r => r.json()).then(j => Object.assign(t, j)).catch(() => {})));

const imgCache = {};
const COMMON = ['hero-stand', 'hero-run1', 'hero-run2', 'hero-run3', 'hero-run4', 'hero-jump', 'hero-bump', 'hero-kick', 'hero-cheer',
  'spike', 'barrel', 'rock', 'board', 'dad-sit', 'hero-sit', 'bg-map'];
const stageImages = s => [...COMMON, s.bg, s.gateSprite, ...(s.sprites || [])].filter(n => n && n !== 'none');
// 확인용: 코스 중간(x)에서 시작
function warp(course, x) {
  const st = createRun(course), c = st.course;
  const surf = c.ground.concat(levers(c, st)).filter(g => x >= g.x0 && x <= g.x1).sort((a, b) => b.h - a.h)[0];
  st.x = x; st.y = surf ? surf.h : 0.5; st.onGround = !!surf;
  st.safe = c.ground.filter(g => g.x0 <= x).sort((a, b) => b.x0 - a.x0)[0] || st.safe;
  return st;
}
let mapAt = 0;   // 지도에서 태권 번개가 서 있는 정류장

let current = null;   // 지금 화면이 쓰는 정리 함수
function show(id) {
  if (current) { current(); current = null; }
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
}

// 시작
const wait = ms => new Promise(r => setTimeout(r, ms));
// 대사가 끝날 때까지 기다림. 소리가 안 나는 상황에서도 멈추지 않게 최대 시간을 둠
const sayAndWait = (key, max = 6000) => Promise.race([audio.say(key), wait(max)]);
let going = false;
$('#go').addEventListener('click', async () => {
  if (going) return; going = true;
  audio.unlock();                               // 누른 그 순간에 소리 잠금 풀기(아이패드 사파리)
  await Promise.race([tables, wait(3000)]);   // 위치표가 있어야 목소리가 나옴
  const said = sayAndWait('title', 4000);
  audio.bgm('title');
  loadImages(stageImages(STAGES[0]), { cache: imgCache });
  audio.preload(['voice.mp3', 'sfx.mp3', 'bgm/run.mp3', 'bgm/gate.mp3', 'bgm/win.mp3']);
  await Promise.all([said, wait(900)]);    // "번개 히어로, 출동!"을 다 듣고 지도로
  await wait(250);
  going = false;
  if (!$('#title').hidden) openMap();      // 그 사이 다른 화면으로 갔으면 그대로 둠
});

// 지도
function openMap() {
  show('map');
  audio.bgm('title');
  if (!isUnlocked(progress, mapAt)) mapAt = 0;
  const world = mountWorld($('#world-area'), {
    stages: STAGES, progress, at: mapAt, img: IMG, sfx: n => audio.sfx(n), onMove: i => (mapAt = i),
    onEnter: i => { if (!STAGES[i].gate) { toast('이 관문은 지금 만들고 있어요!'); return; } mapAt = i; startStage(i); },
  });
  current = () => world.destroy();
  $('#to-ending').hidden = !allCleared(progress);
  audio.say('map');
}

// 스테이지
let bolts = { got: 0, total: 0 };
async function startStage(i, warpX = null) {
  const s = STAGES[i];
  show('stage');
  const area = $('#run-area'), gateEl = $('#gate-area');
  gateEl.hidden = true; area.hidden = false;
  $('#loading').hidden = false;
  const images = await loadImages(stageImages(s), { cache: imgCache });   // 그림을 다 불러온 뒤 시작(네모 방지)
  images.bg = images[s.bg];
  $('#loading').hidden = true;
  audio.bgm(s.bgm || 'run');   // 스테이지마다 다른 달리기 곡
  let run = mountRun(area, { ...s.course, gateSprite: s.gateSprite }, { startState: warpX === null ? null : warp({ ...s.course, gateSprite: s.gateSprite }, warpX), audio, img: images, onEvent: (ev, rs) => { if (ev === 'gate') { bolts = { got: rs.got.filter(Boolean).length, total: rs.got.length }; toGate(); } if (ev === 'bump') window.__bumps = (window.__bumps || 0) + 1; } });
  window.__runState = () => { if (!run) return null; const r = run.state(); return { x: r.x, y: r.y, onGround: r.onGround, got: r.got, cleared: r.cleared, hz: r.hazards.map(h => h.x), hzLive: r.hazards.map(h => h.kind !== 'fish' || (!!h.landed && !h.gone)), ground: r.course.ground, platforms: r.course.platforms, surf: r.course.ground.concat(r.course.platforms, levers(r.course, r)), blocked: r.blocked, swingA: r.swing !== null && r.swing !== undefined ? swingAngle(r.swings[r.swing], r.t) : null }; };
  window.__runRaw = () => run?.state() || null;
  let gate = null, brk = null;
  current = () => { run?.destroy(); gate?.destroy(); brk?.destroy(); };

  async function toGate() {
    audio.bgm('gate');
    await Promise.all([sayAndWait('gate', 3500), wait(1100)]);   // "앗, 길이 막혔다!"를 다 듣고 관문으로
    if (!run) return;
    run.destroy(); run = null; area.hidden = true; gateEl.hidden = false;
    gate = GATES[s.gate].mount(gateEl, { say: k => audio.say(k), sfx: n => audio.sfx(n), onWin: toLearn, img: IMG });
  }
  let learn = null;
  current = () => { run?.destroy(); gate?.destroy(); learn?.destroy(); brk?.destroy(); };
  function toLearn() {
    gate.destroy(); gate = null;
    if (!s.learn) { toBreak(); return; }
    audio.bgm(null);
    learn = mountLearn(gateEl, { ...s.learn, say: k => audio.say(k), onDone: () => { audio.hush(); toBreak(); }, img: IMG });
  }
  function toBreak() {
    learn?.destroy(); learn = null;
    audio.bgm(s.bgm || 'run');   // 스테이지마다 다른 달리기 곡
    brk = mountBreak(gateEl, { say: k => audio.say(k), sfx: n => audio.sfx(n), onDone: () => clear(i), img: IMG });
  }
}

let clearCount = 0;
function clear(i) {
  progress = recordBolts(addStar(progress, i), i, bolts.got);
  saveProgress(storage, progress);
  show('clear');
  $('#clear-title').textContent = `${STAGES[i].principle} 관문 통과!`;
  const row = $('#clear-bolts'); row.replaceChildren();
  for (let k = 0; k < bolts.total; k++) { const b = document.createElement('i'); b.className = k < bolts.got ? 'on' : ''; b.style.animationDelay = `${0.6 + k * 0.12}s`; row.append(b); }
  $('#clear-bolt-text').textContent = `번개 조각 ${bolts.got} / ${bolts.total}` + (progress.bolts[i] > bolts.got ? `  (최고 ${progress.bolts[i]})` : bolts.got === bolts.total ? '  다 모았다!' : '');
  audio.bgm(null); audio.bgm('win');
  audio.sayQueue([clearCount++ % 2 ? 'clear2' : 'clear1', 'star']);
  $('#clear-next').onclick = () => (allCleared(progress) ? ending() : openMap());
}

function ending() {
  show('ending');
  audio.bgm(null); audio.bgm('win');
  audio.say('ending');
}
$('#to-ending').addEventListener('click', ending);
$('#end-map').addEventListener('click', openMap);

// 소리 버튼
const muteBtn = $('#mute');
function drawMute() { muteBtn.textContent = audio.muted() ? '🔇' : '🔊'; muteBtn.setAttribute('aria-label', audio.muted() ? '소리 켜기' : '소리 끄기'); }
muteBtn.addEventListener('click', () => { audio.setMuted(!audio.muted()); drawMute(); });
drawMute();

// 다른 앱에 갔다 오면 멈췄다가 이어서
document.addEventListener('visibilitychange', () => (document.hidden ? audio.pauseAll() : audio.resumeAll()));

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2400); }

// 시연/테스트용 훅
window.__game = { audio, startStage, openMap, clear: (i, got, total) => { bolts = { got, total }; clear(i); }, get progress() { return progress; } };
show('title');
