// 로봇랩 시작: 저장을 불러오고 랩을 연다. (노바·탐험·출동 연출은 다음 작업에서 붙인다)
import { load, save, setRobot } from './storage.js';
import { initLab } from './lab.js';

const TEST = new URLSearchParams(location.search).has('test');
let progress = load();
const launches = [];   // 출동한 지역 (테스트에서 확인)

const lab = initLab(document.getElementById('lab'), {
  getProgress: () => progress,
  setRobot(robot) { progress = setRobot(progress, robot); },
  onPick() {},
  onLaunch(regionId) { launches.push(regionId); },
  onMission() {},
  onSound() { progress = { ...progress, muted: !progress.muted }; save(progress); },
});

if (TEST) window.__rl = { ready: true, lab, getProgress: () => progress, launches };
