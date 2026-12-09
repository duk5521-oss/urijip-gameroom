// 로봇랩 시작: 저장을 불러오고 랩을 연다. (탐험·출동 연출은 다음 작업에서 붙인다)
import { load, save, setRobot } from './storage.js';
import { initLab } from './lab.js';
import { initSound, unlock, setMuted } from './sound.js';
import { say, sayOnce, busy, _setTimeScale } from './nova.js';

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

if (TEST) window.__rl = { ready: true, lab, getProgress: () => progress, launches };
