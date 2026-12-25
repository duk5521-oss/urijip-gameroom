// 기기 저장(localStorage). 모든 접근은 try/catch — 막혀 있으면 조용히 기본값.
import { PARTS, START_PARTS } from './parts.js';
import { REGIONS } from './regions.js';
import { DEX } from './creatures.js';

const KEY = 'robot-lab-progress-v1';
let backend = null;
export function _setBackend(b) { backend = b; }
function store() { if (backend) return backend; try { return window.localStorage; } catch { return null; } }

const BOX_IDS = new Set(Object.values(REGIONS).flatMap(r => [...r.boxes, ...(r.rewards || [])].map(b => b.id)));   // 지도의 상자 + 식당 손님 보상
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
    served: 0, // 식당에서 맞게 드린 손님 수
  };
}

// 식당을 다시 만들기 전(첫 판)의 식당 기록을 비운다. 첫 판은 배포한 적이 없어 테스트하던 기기에만 있다. 다른 지역 기록은 그대로 둔다
function dropOldKitchen(raw) {
  const parts = REGIONS.kitchen.rewards.map(o => o.part), told = [...parts.map(id => `newpart.${id}`), 'dex.all.kitchen'];
  const without = (list, gone) => (Array.isArray(list) ? list.filter(id => !gone(id)) : list), dish = id => String(id).startsWith('dish-');
  return {
    ...raw, served: 0,
    owned: without(raw.owned, id => parts.includes(id)),
    boxes: without(raw.boxes, id => String(id).startsWith('kitchen-')),
    missions: { ...raw.missions, kitchen: false },
    seen: without(raw.seen, id => told.includes(id) || String(id).startsWith('menu.')),   // menu.N: 걷은 천
    dex: without(raw.dex, dish),   // 도감에서 빠지면 만난 횟수(met)도 sanitize가 버린다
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
  const served = Number.isInteger(raw.served) && raw.served > 0 ? raw.served : 0;
  return { v: 1, owned, boxes, missions, robot, introSeen: !!raw.introSeen, muted: !!raw.muted, seen, dex, met, served };
}

export function load() {
  try {
    const st = store();
    const s = st ? st.getItem(KEY) : null;
    if (s == null) return fresh();
    const raw = JSON.parse(s);
    if (!raw || typeof raw !== 'object' || raw.v !== 1) return fresh();
    if ('served' in raw) return sanitize(raw);
    return commit(sanitize(dropOldKitchen(raw)));   // 손님 수가 없는 기록은 처음 한 번만 비우고 바로 저장한다
  } catch { return fresh(); }
}

export function save(p) {
  try { const st = store(); if (st) st.setItem(KEY, JSON.stringify(p)); } catch { /* 저장 못 함 */ }
}

function commit(p) { save(p); return p; }

const plus = (list, id) => (list.includes(id) ? list : [...list, id]);
const withPart = (p, boxId, part) => ({ ...p, boxes: plus(p.boxes, boxId), owned: plus(p.owned, part) });
export function openBox(p, boxId, part) { return commit(withPart(p, boxId, part)); }
// 손님 보상도 상자와 같은 기록이다
export function reward(p, { box, part }) { return openBox(p, box, part); }
// 식당 손님 한 명. 함께 생긴 일도 한 번에 저장한다(드리자마자 앱을 꺼도 어긋나지 않게)
// dish: 드린 음식, prize: 이번에 받는 보상 { box, part }, mission: 이번에 끝낸 지역
export function addServed(p, { dish, prize, mission } = {}) {
  let q = { ...p, served: p.served + 1 };
  if (dish) q.dex = plus(q.dex, dish);
  if (mission) q.missions = { ...q.missions, [mission]: true };
  if (prize) q = withPart(q, prize.box, prize.part);
  return commit(q);
}
export function finishMission(p, regionId) { return commit({ ...p, missions: { ...p.missions, [regionId]: true } }); }
export function setRobot(p, robot) { return commit({ ...p, robot: { ...robot } }); }
export function markSeen(p, key) { return p.seen.includes(key) ? p : commit({ ...p, seen: [...p.seen, key] }); }
export function addDex(p, id) { return p.dex.includes(id) ? p : commit({ ...p, dex: [...p.dex, id] }); }
export function setMet(p, id, n) {   // n이 0이면 지운다(처음부터 다시 센다)
  const { [id]: _, ...rest } = p.met;
  return commit({ ...p, met: n ? { ...rest, [id]: n } : rest });
}
