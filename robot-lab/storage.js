// 기기 저장(localStorage). 모든 접근은 try/catch — 막혀 있으면 조용히 기본값.
import { PARTS, START_PARTS } from './parts.js';
import { REGIONS } from './regions.js';
import { DEX } from './creatures.js';

const KEY = 'robot-lab-progress-v1';
let backend = null;
export function _setBackend(b) { backend = b; }
function store() { if (backend) return backend; try { return window.localStorage; } catch { return null; } }

const BOX_IDS = new Set(Object.values(REGIONS).flatMap(r => r.boxes.map(b => b.id)));
export const AGAIN = 3;   // 도감에 있는 생물은 이만큼 다시 만날 때마다 한 번 설명을 또 들려준다
const DEX_IDS = new Set(Object.values(DEX).flat());   // 바다 생물 + 식당 음식(dish-*) + 마을 우표(stamp-*)

export function fresh() {
  return {
    v: 1,
    owned: [...START_PARTS],
    boxes: [],
    missions: {},
    robot: { body: 'core', move: 'wheel', left: null, right: 'claw' },
    introSeen: false,
    muted: false,
    seen: [],
    dex: [],   // 도감에 들어간 생물·음식·우표 id
    met: {},   // 생물·음식·우표 id → 마지막 설명 뒤로 다시 만난 횟수(1~AGAIN)
  };
}

// 저장된 값이 깨졌거나 예전 것이어도 게임이 멈추지 않게 걸러 낸다.
function sanitize(raw) {
  const owned = [...START_PARTS, ...Object.keys(PARTS).filter(id => !START_PARTS.includes(id) && Array.isArray(raw.owned) && raw.owned.includes(id))];
  const boxes = Array.isArray(raw.boxes) ? [...new Set(raw.boxes.filter(id => BOX_IDS.has(id)))] : [];
  const missions = {};
  if (raw.missions && typeof raw.missions === 'object') {
    for (const id of Object.keys(REGIONS)) if (raw.missions[id] === true) missions[id] = true;
  }
  const r = raw.robot && typeof raw.robot === 'object' ? raw.robot : {};
  const pick = (id, kind) => (typeof id === 'string' && owned.includes(id) && PARTS[id].slot === kind ? id : null);
  const robot = { body: pick(r.body, 'body') || 'core', move: pick(r.move, 'move'), left: pick(r.left, 'arm'), right: pick(r.right, 'arm') };
  const seen = Array.isArray(raw.seen) ? raw.seen.filter(s => typeof s === 'string') : [];
  const dex = Array.isArray(raw.dex) ? [...new Set(raw.dex.filter(id => DEX_IDS.has(id)))] : [];
  const met = {};
  if (raw.met && typeof raw.met === 'object') {
    for (const id of dex) if (Number.isInteger(raw.met[id]) && raw.met[id] > 0 && raw.met[id] <= AGAIN) met[id] = raw.met[id];
  }
  return { v: 1, owned, boxes, missions, robot, introSeen: !!raw.introSeen, muted: !!raw.muted, seen, dex, met };
}

export function load() {
  try {
    const st = store();
    const s = st ? st.getItem(KEY) : null;
    if (s == null) return fresh();
    const raw = JSON.parse(s);
    if (!raw || typeof raw !== 'object' || raw.v !== 1) return fresh();
    return sanitize(raw);
  } catch { return fresh(); }
}

export function save(p) {
  try { const st = store(); if (st) st.setItem(KEY, JSON.stringify(p)); } catch { /* 저장 못 함 */ }
}

function commit(p) { save(p); return p; }

export function openBox(p, boxId, part) {
  return commit({
    ...p,
    boxes: p.boxes.includes(boxId) ? p.boxes : [...p.boxes, boxId],
    owned: p.owned.includes(part) ? p.owned : [...p.owned, part],
  });
}
export function finishMission(p, regionId) { return commit({ ...p, missions: { ...p.missions, [regionId]: true } }); }
export function setRobot(p, robot) { return commit({ ...p, robot: { ...robot } }); }
export function markSeen(p, key) { return p.seen.includes(key) ? p : commit({ ...p, seen: [...p.seen, key] }); }
export function addDex(p, id) { return p.dex.includes(id) ? p : commit({ ...p, dex: [...p.dex, id] }); }
export function setMet(p, id, n) {   // n이 0이면 지운다(처음부터 다시 센다)
  const { [id]: _, ...rest } = p.met;
  return commit({ ...p, met: n ? { ...rest, [id]: n } : rest });
}
