// 화면 전환: 시작 → 지도 → 달리기 → 관문 → 격파 → 클리어 → 지도 (5개 다 깨면 엔딩)
import { installClock } from './pause.js';
import { createAudio } from './audio.js';
import { loadProgress, saveProgress, addStar, recordBolts, isUnlocked, allCleared } from './progress.js';
import { STAGES, CHAPTERS, chapterOf } from './stages.js';
import { mountRun } from './runner-view.js';
import { landImages } from './land-view.js';
import { createRun, levers, swingAngle, groundHAt } from './runner.js';
import { mountBreak } from './break.js';
import { mountLearn } from './learn.js';
import * as lever from './gates/lever.js';
import * as float from './gates/float.js';
import * as pulley from './gates/pulley.js';
import * as light from './gates/light.js';
import * as magnet from './gates/magnet.js';
import * as sail from './gates/sail.js';
import * as sling from './gates/sling.js';
import * as balloon from './gates/balloon.js';
import * as circuit from './gates/circuit.js';
import * as launch from './gates/launch.js';
import * as dock from './gates/dock.js';
import { mountWorld } from './world.js';
import { loadImages } from './assets.js';

const GATES = { lever, float, pulley, light, magnet, sail, sling, balloon, circuit, launch, dock };
const clock = installClock();      // 일시정지할 수 있는 시계
const $ = s => document.querySelector(s);
const IMG = n => `assets/img/${n}.webp`;

let storage; try { storage = window.localStorage; } catch { storage = undefined; }
let progress = loadProgress(storage);
let loops = {};
const sprite = {}, sfxSprite = {};   // 목소리와 효과음 묶음 파일의 위치표
const audio = createAudio({ storage, loops, sprite, sfxSprite });
fetch('assets/bgm/loops.json').then(r => r.json()).then(j => Object.assign(loops, j)).catch(() => {});
const table = (n, t, file) => fetch(`assets/${n}.json`).then(r => r.json()).then(j => { for (const k in j) t[k] = file ? [...j[k], file] : j[k]; }).catch(() => {});
const tables = Promise.all([table('voice', sprite), table('voice2', sprite, 'voice2.mp3'), table('sfx', sfxSprite), table('voice7', sprite, 'voice7.mp3'), table('sfx7', sfxSprite, 'voice7.mp3'), table('voice8', sprite, 'voice8.mp3'), table('sfx8', sfxSprite, 'voice8.mp3'), table('voice9', sprite, 'voice9.mp3'), table('sfx9', sfxSprite, 'voice9.mp3'), table('voice10', sprite, 'voice10.mp3'), table('sfx10', sfxSprite, 'voice10.mp3'), table('voice11', sprite, 'voice11.mp3'), table('sfx11', sfxSprite, 'voice11.mp3')]);   // 1장 목소리, 2장 목소리, 효과음

const imgCache = {};
const COMMON = ['hero-anim', 'hero-stand', 'hero-bump', 'hero-kick', 'hero-cheer',
  'spike', 'barrel', 'rock', 'board', 'dad-sit', 'hero-sit', 'bg-map'];
// 스테이지마다 영웅 모습이 다름: hero: 'h6'이면 hero-anim 자리에 h6-anim 그림을 씀
const imgOf = s => n => IMG(s.hero && n.startsWith('hero-') && n !== 'hero-sit' ? n.replace('hero', s.hero) : n);
const stageImages = s => [...COMMON, s.bg, s.gateSprite, ...landImages(s.land), ...(s.sprites || [])].filter(n => n && n !== 'none');
// 확인용: 코스 중간(x)에서 시작
function warp(course, x) {
  const st = createRun(course), c = st.course;
  const surf = c.ground.concat(levers(c, st)).filter(g => x >= g.x0 && x <= g.x1).sort((a, b) => b.h - a.h)[0];
  st.x = x; st.y = surf ? groundHAt(c, x) ?? surf.h : 0.5; st.onGround = !!surf;
  st.safe = c.ground.filter(g => g.x0 <= x).sort((a, b) => b.x0 - a.x0)[0] || st.safe;
  return st;
}
let mapAt = 0;   // 지도에서 태권 번개가 서 있는 정류장

let current = null;   // 지금 화면이 쓰는 정리 함수
let visit = 0;        // 화면을 옮길 때마다 하나씩 늘어남: 떠난 스테이지의 늦은 일이 끼어들지 않게
function show(id) {
  visit++;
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

// 지도: 장마다 그림이 다르고, 가장자리 화살표로 오감
function openMap(ch = chapterOf(mapAt), sailTo = null, lit = null) {   // sailTo: 섬을 깨고 돌아왔을 때 배를 타고 건너갈 다음 섬
  show('map');
  audio.bgm('title');
  const C = CHAPTERS[ch];
  if (chapterOf(mapAt) !== ch) mapAt = STAGES.findIndex((s, i) => i >= C.from && i <= C.to && !progress.stars[i] && s.gate);
  if (mapAt < C.from || mapAt > C.to) mapAt = C.from;
  const heroOf = STAGES[mapAt]?.hero || [...STAGES.slice(C.from, C.to + 1)].map(s => s.hero).find(Boolean);   // 서 있는 섬의 옷차림으로
  const world = mountWorld($('#world-area'), {
    stages: STAGES, progress, at: mapAt, chapter: ch, chapters: CHAPTERS, openAll: location.hash === '#all', img: imgOf({ hero: heroOf }), sfx: n => audio.sfx(n), onMove: i => (mapAt = i),
    onChapter: n => { audio.sfx('open'); if (n > 0) audio.preload([n === 2 ? 'voice11.mp3' : 'voice2.mp3']); mapAt = -1; openMap(n); if (n > 0) audio.say('ch' + (n + 1)); },
    sailOn: sailTo, lit, onEnter: i => { if (!STAGES[i].gate) { toast('여기는 지금 만들고 있어요!'); return; } mapAt = i; startStage(i); },
  });
  current = () => world.destroy();
  $('#to-ending').hidden = !allCleared(progress, C.from, Math.min(C.to, STAGES.length - 1));
  if (ch === 0) audio.say('map');
}

// 스테이지
let bolts = { got: 0, total: 0 };
async function startStage(i, warpX = null) {
  const s = STAGES[i];
  show('stage'); const my = visit, here = () => my === visit;
  const area = $('#run-area'), gateEl = $('#gate-area');
  gateEl.hidden = true; area.hidden = false;
  $('#loading').hidden = false;
  if (chapterOf(i) > 0) audio.preload(['voice2.mp3', s.voice, s.bgm && `bgm/${s.bgm}.mp3`].filter(Boolean));
  const images = await loadImages(stageImages(s), { cache: imgCache });   // 그림을 다 불러온 뒤 시작(네모 방지)
  if (!here()) return;
  images.bg = images[s.bg];
  if (s.hero) for (const k of Object.keys(images)) if (k.startsWith(s.hero + '-')) images[k.replace(s.hero, 'hero')] = images[k];
  const img = imgOf(s);
  $('#loading').hidden = true;
  audio.bgm(s.bgm || 'run');   // 스테이지마다 다른 달리기 곡
  let run = mountRun(area, { ...s.course, gateSprite: s.gateSprite, land: s.land }, { startState: warpX === null ? null : warp({ ...s.course, gateSprite: s.gateSprite, land: s.land }, warpX), audio, img: images, onEvent: (ev, rs) => { if (ev === 'gate') { bolts = { got: rs.got.filter(Boolean).length, total: rs.got.length }; toGate(); } if (ev === 'bump') window.__bumps = (window.__bumps || 0) + 1; } });
  if (s.formVoice && warpX === null) audio.say(s.formVoice);      // "○○ 번개, 변신!"
  window.__runState = () => { if (!run) return null; const r = run.state(); return { x: r.x, y: r.y, onGround: r.onGround, got: r.got, cleared: r.cleared, hz: r.hazards.map(h => h.x), hzLive: r.hazards.map(h => h.kind !== 'fish' || (!!h.landed && !h.gone)), ground: r.course.ground, platforms: r.course.platforms, surf: r.course.ground.concat(r.course.platforms, levers(r.course, r)), blocked: r.blocked, swingA: r.swing !== null && r.swing !== undefined ? swingAngle(r.swings[r.swing], r.t) : null }; };
  window.__runRaw = () => run?.state() || null;
  let gate = null, brk = null;
  current = () => { run?.destroy(); gate?.destroy(); brk?.destroy(); };

  async function toGate() {
    audio.bgm('gate');
    await Promise.all([sayAndWait('gate', 3500), wait(1100)]);   // "앗, 길이 막혔다!"를 다 듣고 관문으로
    if (!run || !here()) return;
    run.destroy(); run = null; area.hidden = true; gateEl.hidden = false;
    gate = GATES[s.gate].mount(gateEl, { say: k => audio.say(k), sfx: n => audio.sfx(n), onWin: toLearn, img });
  }
  let learn = null;
  current = () => { run?.destroy(); gate?.destroy(); learn?.destroy(); brk?.destroy(); };
  function toLearn() {
    if (!here() || !gate) return;
    gate.destroy(); gate = null;
    if (!s.learn) { toBreak(); return; }
    audio.bgm(null);
    learn = mountLearn(gateEl, { ...s.learn, say: k => audio.say(k), onDone: () => { audio.hush(); toBreak(); }, img });
  }
  function toBreak() {
    if (!here()) return;
    learn?.destroy(); learn = null;
    audio.bgm(s.bgm || 'run');   // 스테이지마다 다른 달리기 곡
    brk = mountBreak(gateEl, { say: k => audio.say(k), sfx: n => audio.sfx(n), onDone: () => { if (here()) clear(i); }, img });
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
  // 한 장을 다 깬 순간에는 "○ 번째 모험 끝!", 그 밖에는 지도로
  const ch = chapterOf(i), C = CHAPTERS[ch];
  $('#clear-next').onclick = () => (allCleared(progress, C.from, C.to) && !(progress.seen || []).includes('end' + (ch + 1)) ? ending(ch) : openMap(ch, ch > 0 && i < C.to && STAGES[i + 1].gate ? i + 1 : null, i));
}

const ENDS = [{ hero: 'hero-cheer', title: '첫 번째 모험 끝!<br>번개 히어로 최고!', says: ['ending', 'ch1-end'] }, { hero: 'h10-cheer', title: '두 번째 모험 끝!<br>완전한 번개 최고!', says: ['ch2-end'] }];
let endAt = 0;
function ending(ch = 0) {
  endAt = ch; const E = ENDS[ch], seen = 'end' + (ch + 1);
  show('ending'); $('#ending').classList.toggle('two', ch === 1); $('#ending .end-hero').src = IMG(E.hero); $('#ending h2').innerHTML = E.title; $('#end-sea').hidden = ch > 1; $('#end-sea').textContent = ch ? '우주로 가자!' : '바다로 가자!';
  audio.bgm(null); audio.bgm('win');
  audio.sayQueue(E.says);
  if (!(progress.seen || []).includes(seen)) { progress = { ...progress, seen: [...(progress.seen || []), seen] }; saveProgress(storage, progress); }
}
$('#to-ending').addEventListener('click', () => ending(chapterOf(mapAt)));
$('#end-map').addEventListener('click', () => openMap(endAt));
$('#end-sea').addEventListener('click', () => { const n = endAt + 1; mapAt = CHAPTERS[n].from; openMap(n); audio.say('ch' + (n + 1)); });

// 소리 버튼
const muteBtn = $('#mute');
function drawMute() { muteBtn.textContent = audio.muted() ? '🔇' : '🔊'; muteBtn.setAttribute('aria-label', audio.muted() ? '소리 켜기' : '소리 끄기'); }
muteBtn.addEventListener('click', () => { audio.setMuted(!audio.muted()); drawMute(); });
drawMute();

// 다른 앱에 갔다 오면 멈췄다가 이어서
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); audio.pauseAll(); } else audio.resumeAll(); });

// 일시정지(스테이지에서만): 시계, 소리, 움직이는 그림을 모두 그 자리에서 멈춤
const pauseEl = $('#pause'), smil = on => document.querySelectorAll('#stage svg').forEach(s => { if (!s.ownerSVGElement) s[on ? 'unpauseAnimations' : 'pauseAnimations']?.(); });
function pause() {
  if (clock.paused() || $('#stage').hidden) return;
  clock.pause(); audio.hold(); smil(false); document.body.classList.add('paused'); pauseEl.hidden = false;
}
function resume(play = true) {
  if (!clock.paused()) return;
  pauseEl.hidden = true; document.body.classList.remove('paused'); smil(true); if (!play) audio.hush(); clock.resume(); audio.release();
}
$('#pause-btn').addEventListener('click', pause);
$('#pause-go').addEventListener('click', () => resume());
$('#pause-map').addEventListener('click', () => { resume(false); openMap(); });
window.addEventListener('resize', () => clock.redraw());

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2400); }

// 시연/테스트용 훅
window.__game = { audio, clock, pause, resume, startStage, openMap, clear: (i, got, total) => { bolts = { got, total }; clear(i); }, get progress() { return progress; } };
show('title');
