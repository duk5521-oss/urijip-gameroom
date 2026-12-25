// 달리기 구간 물리. 월드 단위: 무대 높이 = 1, 기본 땅 높이 = 0, 위가 +.
// 코스: ground(땅 구간, 높이 h) 사이의 빈 곳은 구덩이, platforms는 떠 있는 발판(위에서만 올라섬),
//       hazards(가시, 굴러오는 통), bolts(번개 조각), gateX(관문).
import { stationCourse, stationState, stepStation } from './station-run.js';
export const SPEED = 0.6;
export const JUMP_V = 2.0;
export const G = 4.6;
export const HERO_X = 0.3;
export const HERO_HW = 0.04;
export const BUMP_BACK = 0.3;
export const MAX_DT = 0.05;
export const STEP_MAX = 0.06;      // 이보다 낮은 턱은 그냥 올라감
export const FALL_Y = -0.4;        // 이 아래로 떨어지면 구덩이에 빠진 것
export const ROLL_RANGE = 1.5;     // 통이 이만큼 앞에 오면 굴러오기 시작
export const ROLL_V = 0.35;
export const HAZARD = { spike: { hw: 0.05, h: 0.08 }, barrel: { hw: 0.05, h: 0.1 }, gear: { hw: 0.065, h: 0.12 }, bush: { hw: 0.06, h: 0.08 }, fish: { hw: 0.065, h: 0.1 }, crab: { hw: 0.065, h: 0.1 }, tumble: { hw: 0.055, h: 0.11 }, ball: { hw: 0.06, h: 0.13 } };   // 물고기, 게는 크게 보이게(2026-11-30)   // 톱니 그림은 0.15, 판정은 이빨 안쪽
// 물 위 발판 (스테이지 2)
export const WATER_Y = -0.06;      // 물 표면
export const LILY_SINK = 1.2;      // 연잎이 다 잠기는 데 걸리는 시간
export const LILY_RISE = 1.0;      // 다시 떠오르는 시간
export const BUOY_MIN = 2.6;       // 부표가 튕겨 주는 최소 속도(높은 둑까지 닿음)
export const BUOY_MAX = 3.3;
export const BUOY_STRONG = -2.4;   // 이만큼 세게 내려앉으면 아주 높이
export const BUOY_K = 1.25;
export const CRAB = { range: 0.2, speed: 0.18 };
export const FISH_LEAP = 0.55;     // 물에서 뗏목까지 뛰어오르는 시간
export const FROG_NEAR = 0.7;
// 도르래 탑 (스테이지 3)
export const LIFT_T = 1.4;          // 승강기가 끝까지 올라가는 시간
export const LIFT_DOWN_T = 3.0;     // 내려서면 천천히 내려옴
export const HANDLE_T = 0.9;        // 손잡이가 끝까지 내려가는 시간
export const HANDLE_HOLD = 0.6;     // 손잡이에서 내려와도 문이 열린 채 있는 시간
export const HANDLE_CLOSE = 0.35;   // 그 뒤 초당 닫히는 정도
export const GATE_OPEN_K = 0.6;     // 이만큼 열리면 지나갈 수 있음
export const GATE_W = 0.12;
export const PENDULUM = { len: 0.48, amp: 0.75, period: 2.6, pivot: 0.6, r: 0.08 };   // 낮게 흔들려서 다가올 때 넘어 뛰면 됨
export const GEAR_V = ROLL_V * 1.25;
// 줄 그네(인디아나 존스): 평소엔 우리 쪽에 살랑살랑. 뛰어서 잡으면 앞뒤로 흔들리고, 화면을 톡 누르면 손을 놓음
export const SWING = { len: 0.7, rest: -0.55, sway: 0.07, fwd: 0.8, period: 2.3, back: 1.6, pivotH: 1.1, hang: 0.36, reach: 0.1, grace: 0.35 };
const ease = k => (1 - Math.cos(Math.PI * Math.min(1, k))) / 2;
export function swingAngle(s, t) {
  if (s.mode === 'ride') return (SWING.fwd + SWING.rest) / 2 - (SWING.fwd - SWING.rest) / 2 * Math.cos(2 * Math.PI * s.p / SWING.period);
  if (s.mode === 'back') return s.a0 + (SWING.rest - s.a0) * ease(s.k);
  return SWING.rest + SWING.sway * Math.sin(t * 2.2);
}
export function swingEnd(sw, s, t) {
  const a = swingAngle(s, t);
  return { x: sw.x + SWING.len * Math.sin(a), y: (sw.base || 0) + SWING.pivotH - SWING.len * Math.cos(a), a };
}
export function pendulumBob(h, t) {
  const p = { ...PENDULUM, ...h };
  const a = p.amp * Math.sin(2 * Math.PI * (t / p.period + (h.phase || 0)));
  return { x: h.x + p.len * Math.sin(a), y: (h.base || 0) + p.pivot - p.len * Math.cos(a), r: p.r, a };
}
export function boltY(b, t) {
  if (!b.basket) return b.y;
  return b.y0 + (b.y1 - b.y0) * (1 - Math.cos(2 * Math.PI * t / b.period)) / 2;
}
// 철문 성 (스테이지 5)
export const PAD = { v: 2.9, hw: 0.1 };                       // 자석 발판: 같은 극끼리 밀어내서 붕(꼭대기 약 0.91)
export const PORT = { open: 1.6, drop: 0.25, closed: 0.9, rise: 0.5, warn: 0.6, hw: 0.08, top: 0.85 };   // 쇠창살 문
export const KNIGHT = { start: 1.25, min: 0.85, k: 1.3 };     // 갑옷 기사: 뒤 1.25에서 시작(화면에 보임), 0.85까지 따라붙음. 추격 중 히어로 1.3배
export const DRAW = { rate: 0.016, max: 0.3, slices: 12 };    // 도개교: 초당 기울기(라디안), 최대, 발판 조각 수
const PORT_T = PORT.open + PORT.drop + PORT.closed + PORT.rise;
// 쇠창살 아래 끝 높이(땅 기준). 열림 top, 닫힘 0
export function portBottom(p, t) {
  const u = ((t + (p.phase || 0)) % PORT_T + PORT_T) % PORT_T;
  if (u < PORT.open) return PORT.top;
  if (u < PORT.open + PORT.drop) return PORT.top * (1 - (u - PORT.open) / PORT.drop);
  if (u < PORT.open + PORT.drop + PORT.closed) return 0;
  return PORT.top * (u - PORT.open - PORT.drop - PORT.closed) / PORT.rise;
}
export const portWarn = (p, t) => { const u = ((t + (p.phase || 0)) % PORT_T + PORT_T) % PORT_T; return u > PORT.open - PORT.warn && u < PORT.open; };
// 도개교 앞끝이 들린 높이(성 쪽 끝이 경첩)
export function drawbridgeLift(c, st) {
  if (!c.chase || !st.chase || st.chase.done) return 0;
  const b = c.chase.bridge, a = st.chase.on ? Math.min(DRAW.max, DRAW.rate * st.chase.t) : 0;
  return (b.x1 - b.x0) * Math.sin(a);
}
// 번개 질주: 켜진 빛의 다리 위에서는 빨라짐
export const lightK = (c, st) => { if (st.fly) return 1; for (let i = 0; i < c.plates.length; i++) { const b = c.plates[i].bridge; if (b?.k && st.plates[i].on && st.x >= b.x0 && st.x <= b.x1) return b.k; } return 1; };
const portWalls = (c, st) => (c.portcullis || []).filter(p => p.base + portBottom(p, st.t) < st.y + HERO_H - 0.01).map(p => ({ x0: p.x - PORT.hw, x1: p.x + PORT.hw, h: 9, gate: true }));
const gateWalls = (c, st) => (c.handles || []).filter((h, i) => st.handles[i].k < GATE_OPEN_K).map(h => ({ x0: h.gx, x1: h.gx + GATE_W, h: 9, gate: true }));

export function floatTop(f, s) {
  if (f.kind === 'lily') return WATER_Y + 0.035 - (s.sink || 0) * 0.13;
  if (f.kind === 'raft') return WATER_Y + 0.05 - (s.on ? 0.015 : 0);
  return WATER_Y + 0.09;   // buoy
}
export const TRAP = { ...HAZARD, pit: { hw: 0.08, h: 0 } };

// ---- 4스테이지 빛의 동굴 ----
export const HERO_H = 0.34;
export const MIRROR = { hw: 0.09, hh: 0.07 };                 // 머리로 칠 수 있는 거울 판정
export const CART = { k: 1.6 };                              // 광산 수레를 타면 이만큼 빨라짐
export const BOULDER = { start: 1.6, min: 0.85, back: 1.4, k: 1.12 };   // 뒤에서 쫓아오는 바위(그림과 소리만, 절대 안 잡힘)
export const STAL = { lead: 1.9, shake: 0.5, drop: 0.6, hw: 0.055, h: 0.1 };   // 종유석: 히어로가 1.9초 거리에 오면 흔들리다 떨어져 바닥 돌이 됨(수레 타면 더 일찍)
// 박쥐: 멀리선 높이 떠 있다가(밑으로 달려도 안전) 가까이 오면 히어로 쪽으로 덮쳐 날아 내려옴
// 거미: 멀리선 높이 매달려 있다가 가까이 오면 실을 타고 툭 떨어져 오르내림. 둘 다 언제 와도 점프로 넘을 수 있음(2026-12-08)
export const BAT = { hi: 0.5, lo: 0.11, bob: 0.02, trig: 1.15, swoop: 0.55, vx: 0.22, hw: 0.045, hh: 0.04 };   // 덮칠 때 히어로 쪽으로 날아와서 거미보다 점프 타이밍이 빡빡함
export const SPIDER = { hi: 0.6, lo: 0.13, bob: 0.03, trig: 0.75, drop: 0.28, hw: 0.045, hh: 0.04 };
const FLY = { bat: BAT, spider: SPIDER };
const smooth = k => k * k * (3 - 2 * k);
// 박쥐, 거미의 지금 높이(가운데). 움직임 상태(h.k: 0 높이 - 1 낮게)는 stepRun이 정함
export function hazardY(h, t) {
  const f = FLY[h.kind], k = h.k ?? 0, ph = (h.home ?? h.x) * 1.7;
  const bob = h.kind === 'bat' ? f.bob * Math.sin(t * 3 + ph) : f.bob * Math.sin(t * 4 + ph) * k;
  return (h.base ?? 0) + f.hi + (f.lo - f.hi) * smooth(k) + bob;
}   // 예전 코스 형식 호환

const groundAt = (c, x) => c.ground.find(g => x >= g.x0 && x <= g.x1);
// 땅 높이: h1이 있으면 h에서 h1로 부드러운 비탈(처음과 끝이 평평하게 이어짐). 그림(wind-view.js)도 이 함수를 써서 발과 땅이 딱 맞음
export const groundH = (s, x) => s.h1 === undefined ? s.h : s.h + (s.h1 - s.h) * smooth(Math.min(1, Math.max(0, (x - s.x0) / (s.x1 - s.x0))));
export const groundHAt = (c, x) => { const s = groundAt(c, x); return s ? groundH(s, x) : undefined; };

// ---- 6스테이지 바람섬 ----
// winds: { kind:'up', x0, x1, base, top } 위로 솟는 바람 기둥 / { kind:'flow', x0, x1, k } 맞바람(k<1), 등바람(k>1)
export const WIND = { open: 0.7, rise: 1.0, pull: 6, sink: 0.45, holdT: 0.22, tailFall: 0.55, autoAfter: 2 };
export const upWind = (c, x) => (c.winds || []).findIndex(w => w.kind === 'up' && x >= w.x0 - 0.06 && x <= w.x1 + 0.02);
export const flowK = (c, x) => (c.winds || []).find(w => w.kind === 'flow' && x >= w.x0 && x <= w.x1)?.k ?? 1;
// 풍차: 날개 네 개가 늘 돌고 있음(각도 a는 오른쪽 0, 위 PI/2). 왼쪽에서 잡으면 위로 돌아 오른쪽에 내려 줌
export const MILL = { idle: 0.7, ride: 1.75, reach: 0.3, hang: 0.33, off: 0.12, snap: 0.25 };
// ---- 7스테이지 고무줄섬 ----
// tramps: { x, hw, base, v, vs, to? } 밟으면 쑥 눌렸다가 통. 눌렸을 때 톡 하면 더 깊이 눌려 vs로 튐. to가 있으면 그 자리로 딱 떨어지게 앞으로 나아감
export const TRAMP = { up: 0.05, dip: 0.16, dipHi: 0.25, T: 0.42, autoAfter: 3 };
export const trampTop = p => p.base + TRAMP.up;
// 눌린 깊이(0~1~0): 천천히 눌리고 빠르게 튀어 나옴
export const trampDip = q => q < 0.6 ? Math.sin(q / 0.6 * Math.PI / 2) : Math.cos((q - 0.6) / 0.4 * Math.PI / 2);
// slings: { x, back } 줄에 걸리면 멈추고, 꾹 누르는 동안 당겨지고, 떼면 날아감. 많이 당길수록 빠르고 멀리
export const SLING = { T: 1.0, back: 0.42, min: 0.15, autoAfter: 2, vx0: 0.8, vx1: 1.5, vy0: 1.4, vy1: 1.5 };
export const slingV = k => ({ vx: SLING.vx0 + SLING.vx1 * k, vy: SLING.vy0 + SLING.vy1 * k });
// 당긴 만큼 어디로 날아갈지(점선과 시험에서 같이 씀). 땅에 닿거나 바다에 빠질 때까지
export function slingPath(c, i, k, step = 0.03) {
  const sl = c.slings[i], v = slingV(k), out = []; let x = sl.x, y = sl.base, vy = v.vy;
  for (let t = 0; t < 2; t += step) {
    const px = x; x += v.vx * step; vy -= G * step; const py = y; y += vy * step; out.push({ x, y });
    const h = groundHAt(c, x); if (h !== undefined && y <= h) { const ok = py >= (groundHAt(c, px) ?? h) - STEP_MAX; return { pts: out, land: ok && x > sl.x + 0.5, x }; }
    if (y < (c.sea ?? FALL_Y)) return { pts: out, land: false, x };
  }
  return { pts: out, land: false, x };
}
// bands: { x0, x1, h, sag } 고무줄 다리: 밟은 자리가 늘어짐(가운데일수록 깊이)
export const BAND = { jump: 1.16 };
export const bandSag = (s, x) => s.sag * 4 * Math.min(1, Math.max(0, (x - s.x0) / (s.x1 - s.x0))) * (1 - Math.min(1, Math.max(0, (x - s.x0) / (s.x1 - s.x0))));
// 고무공: 통통 튀며 다가옴. 높이 떴을 때는 밑으로 지나갈 수 있음
export const BALL = { H: 0.62, T: Math.sqrt(8 * 0.62 / 4.6), v: 0.3, head: 0.27 };
export const ballY = bt => { const u = (bt % BALL.T + BALL.T) % BALL.T / BALL.T; return 4 * BALL.H * u * (1 - u); };
// ---- 8스테이지 화산섬 ----
// balloons: { x0, x1, top, spires:[{x,h,hw}], colds:[{x,y}] } 벼랑 끝(x0)에 매인 작은 열기구. 다가가면 저절로 타고, 건너편 벼랑(x1)에서 내림
// 꾹(또는 톡톡) = 불을 때서 공기가 더워짐(heat 0~1) → 위로. 떼면 식어서 → 천천히 아래로. 다치거나 떨어지는 일은 없음
export const BALLOON = { v: 0.55, warm: 0.75, cool: 1.5, up: 0.72, down: -0.42, tap: 0.3, ease: 3.2, low: 0.12, cold: 1.0, coldR: 0.24, autoAfter: 4, deck: 0.05, tall: 0.95 };
export const balloonGoal = heat => BALLOON.down + (BALLOON.up - BALLOON.down) * heat;      // 더울수록 빨리 올라가고, 식으면 내려감
// 앞을 막는 것(돌기둥, 건너편 벼랑)보다 낮으면 그 앞에서 기다림
export function balloonWall(c, i, x, nx, y) {
  const b = c.balloons[i];
  for (const s of b.spires || []) { const a = s.x - (s.hw ?? 0.1) - 0.13, e = s.x + (s.hw ?? 0.1) + 0.13; if (x <= a + 1e-9 && nx > a && y < s.h) return a; if (x > a && x < e && y < s.h) return null; }
  return nx > b.x1 - 0.17 && y < b.h1 - 0.02 ? b.x1 - 0.17 : null;
}
// ---- 9스테이지 번개 구름섬 ----
// plates: { x0, x1, base, bridge:{x0,x1,h}?, T?, fence? } 스위치 발판. 턱이 있어 뛰어올라야 하고, 올라서면 눌려 전기 길이 이어짐(fence가 있으면 거꾸로 끊어짐)
//   bridge: 전기가 흐르는 동안만 있는 빛의 다리. T: 켜져 있는 시간(없으면 계속). bridge.k: 번개 질주 빠르기, bridge.to: 끝에서 저절로 날아가 내릴 곳
// cars: { x0, x1, arc, storms:[{x, phase}] } 케이블카. 톡 = 스위치를 켜고 끔. 먹구름이 번개를 칠 때 밑에 있으면 잠깐 정전(다치지 않음)
export const PLATE = { up: 0.15, down: 0.03, press: 0.12, retry: 0.75 };
export const plateTop = (p, s) => p.base + PLATE.up + (PLATE.down - PLATE.up) * Math.min(1, s.k);
export const bridgeOn = (c, st, i) => !!c.plates[i].bridge && st.plates[i].on;
export const CAR = { v: 0.62, ease: 4, autoStart: 6, autoGo: 7, zapT: 1.3, hw: 0.15, deck: 0.05 };
export const STORM = { calm: 2.1, warn: 1.0, hit: 0.35 };
export const STORM_T = STORM.calm + STORM.warn + STORM.hit;
export const stormAt = (s, t) => { const u = ((t + (s.phase || 0)) % STORM_T + STORM_T) % STORM_T; return u < STORM.calm ? { state: 'calm', k: u / STORM.calm, left: STORM_T - STORM.hit - u } : u < STORM.calm + STORM.warn ? { state: 'warn', k: (u - STORM.calm) / STORM.warn, left: STORM_T - STORM.hit - u } : { state: 'hit', k: (u - STORM.calm - STORM.warn) / STORM.hit, left: 0 }; };
export const carY = (b, x) => { const k = Math.min(1, Math.max(0, (x - b.x0) / (b.x1 - b.x0))); return b.h0 + (b.h1 - b.h0) * smooth(k) + (b.arc || 0) * Math.sin(Math.PI * k) ** 2; };
const plateWalls = (c, st) => c.plates.flatMap((p, i) => [...(st.plates[i].on ? [] : [{ x0: p.x0, x1: p.x1, h: p.base + PLATE.up }]), ...(p.fence !== undefined && !st.plates[i].on ? [{ x0: p.fence - 0.05, x1: p.fence + 0.05, h: 9, gate: true }] : [])]);

// ---- 10스테이지 로켓섬 ----
// jet: true인 섬에서는 물로켓 신발: 공중에서 톡 = 물을 아래로 뿜어 한 번 더 솟음(한 번 뜰 때 한 번). q: 너무 빨리 톡 했으면 이만큼 느려졌을 때 뿜음
export const JET = { v: 1.95, q: 0.9, show: 0.4, helpAfter: 2, wallAfter: 3 };
// rcarts: { x0, x1, ramps:[{x0 발치, x1 끝, to 내릴 곳, arc 높이}], rocks:[{x}] } 물로켓 수레. 저절로 타고, 꾹 = 뒤로 물을 뿜어 앞으로 빨라짐
export const RCART = { min: 0.55, max: 1.5, acc: 1.6, drag: 1.1, tap: 0.25, need: 1.15, charge: 0.7, go: 1.35, autoAfter: 4, fly: 1.25, smash: 1.0, board: 0.42 };

const floatBase = (c, x) => { const f = (c.floats || []).find(f => x >= f.x0 && x <= f.x1); if (f) return floatTop(f, {}); const p = (c.plates || []).find(p => p.bridge && x >= p.bridge.x0 && x <= p.bridge.x1); return p ? p.bridge.h : 0; };

// 예전 형식({length, traps})도 받아서 새 형식으로 바꾼다
export function normalize(course) {
  let ground = course.ground ? course.ground.map(g => ({ ...g })) : [{ x0: -1, x1: (course.length ?? course.gateX + 2) + 1, h: 0 }];
  for (const t of course.traps || []) {
    if (t.kind !== 'pit') continue;
    const a = t.x - TRAP.pit.hw, b = t.x + TRAP.pit.hw;
    ground = ground.flatMap(g => (b <= g.x0 || a >= g.x1) ? [g] : [{ ...g, x1: a }, { ...g, x0: b }].filter(s => s.x1 > s.x0));
  }
  const c = { ...course, ground, platforms: course.platforms || [], bolts: course.bolts || [], prompts: course.prompts || [], seesaw: course.seesaw || null, bridge: course.bridge || null,
    floats: course.floats || [], frogs: course.frogs || [], water: !!course.water, lifts: course.lifts || [], handles: course.handles || [], swings: course.swings || [],
    beams: course.beams || [], cart: course.cart || null, winds: course.winds || [], mills: course.mills || [], bands: course.bands || [], spouts: course.spouts || [] };
  c.tramps = (course.tramps || []).map(p => ({ hw: 0.16, v: 2.75, vs: 3.35, ...p, base: p.base ?? groundHAt(c, p.x) ?? 0 }));
  c.slings = (course.slings || []).map(p => ({ ...p, base: groundHAt(c, p.x) ?? 0 }));
  c.balloons = (course.balloons || []).map(b => ({ top: 2, spires: [], colds: [], ...b, h0: groundHAt(c, b.x0) ?? 0, h1: groundHAt(c, b.x1 + 0.02) ?? 0 }));
  c.plates = (course.plates || []).map(p => ({ ...p, base: groundHAt(c, p.x0) ?? 0 }));
  c.rcarts = (course.rcarts || []).map(b => ({ ramps: [], rocks: [], ...b, h0: groundHAt(c, b.x0) ?? 0 }));
  c.cars = (course.cars || []).map(b => ({ arc: 0, storms: [], ...b, h0: groundHAt(c, b.x0) ?? 0, h1: groundHAt(c, b.x1 + 0.02) ?? 0 }));
  const raw = course.hazards || (course.traps || []).filter(t => t.kind !== 'pit');
  c.ceils = c.ceils || []; c.pads = (c.pads || []).map(p => ({ ...p, base: groundAt(c, p.x)?.h ?? 0 })); c.portcullis = (c.portcullis || []).map(p => ({ ...p, base: groundAt(c, p.x)?.h ?? 0 }));
  c.hazards = raw.map(h => ({ ...h, home: h.x, base: groundHAt(c, h.x) ?? floatBase(c, h.x) }));
  if (c.theme === 'station') stationCourse(c);
  return c;
}

export function createRun(course) {
  const c = normalize(course);
  const start = groundAt(c, 0) || c.ground[0];
  return {
    course: c, x: 0, y: start.h, vy: 0, onGround: true, phase: 'run', t: 0, bumpT: 0,
    blocked: false, blockedT: 0, safe: start,
    hazards: c.hazards.map(h => ({ ...h })), cleared: c.hazards.map(() => false), got: c.bolts.map(() => false),
    seesaw: c.seesaw ? { flipped: false, strong: false, t: 0, box: false } : null,
    bridge: c.bridge ? { down: false, t: 0 } : null,
    floats: c.floats.map(() => ({ sink: 0, on: false, sunk: false, t: 9, squash: 0 })),
    frogs: c.frogs.map(() => ({ jumpT: -1 })),
    lifts: c.lifts.map(() => ({ k: 0, on: false, ride: false })),
    handles: c.handles.map(() => ({ k: 0, on: false, ride: false, hold: 0 })),
    swings: c.swings.map(() => ({ mode: 'idle', k: 0 })), swing: null,
    beams: c.beams.map(b => ({ lit: b.mirrors.map(() => false), on: false, t: 0 })),
    cart: c.cart ? { on: false, done: false } : null, boulder: null,
    hang: null, bonked: false, chase: c.chase ? { on: false, t: 0, done: false } : null, knight: null,
    glideT: 0, holdT: 0, upI: -1, windFails: c.winds.map(() => 0), mills: c.mills.map(m => ({ a: m.a0 || 0, w: MILL.idle })), mill: null,
    tramp: null, tramps: c.tramps.map(() => ({ n: 0, t: 9, amp: 0 })), sling: null, slings: c.slings.map(() => ({ done: false, fails: 0, t: 9 })), fly: null, bandT: c.bands.map(() => 9),
    plates: c.plates.map(() => ({ on: false, t: 0, k: 0, n: 0 })), car: null, cars: c.cars.map(b => ({ done: false, t: 0, x: b.x0 + 0.17, y: b.h0 })),
    jetUsed: false, jetQ: false, jetT: 0, jetFail: 0, wallN: 0, rcart: null, rcarts: c.rcarts.map(b => ({ done: false, t: 0, x: b.x0 + 0.17, y: b.h0, rocks: {} })),
    sta: c.theme === 'station' ? stationState(c) : null,
    balloon: null, balloons: c.balloons.map(b => ({ done: false, t: 0, x: b.x0 + 0.17, y: b.h0 })),
  };
}

// 판 높이: h에서 h1로 기울어질 수 있음
export const heightAt = (s, x) => s.sag ? s.h - bandSag(s, x) : s.h1 === undefined ? s.h : s.h + (s.h1 - s.h) * Math.min(1, Math.max(0, (x - s.x0) / (s.x1 - s.x0)));
export const NEOL_STRONG = -1.3;   // 널뛰기를 이만큼 세게(아래로 빠르게) 밟으면 바위가 날아감

// 지금 상태의 널뛰기 판과 지렛대 다리 판
export function levers(c, st) {
  const out = [];
  if (c.seesaw) {
    const k = c.seesaw, up = k.base + k.lift, f = st.seesaw.flipped;
    out.push({ x0: k.x0, x1: k.x1, h: f ? k.base : up, h1: f ? up : k.base, kind: 'seesaw' });
  }
  if (c.bridge) {
    const b = c.bridge, d = st.bridge.down;
    out.push({ x0: b.x0 - b.tip, x1: b.x1, h: d ? b.h : b.h + b.rise, h1: b.h, kind: 'bridge' });
  }
  c.floats.forEach((f, i) => {
    const s = st.floats[i];
    if (f.kind === 'lily' && s.sunk) return;            // 다 잠긴 연잎은 떠오를 때까지 못 밟음
    out.push({ x0: f.x0, x1: f.x1, h: floatTop(f, s), kind: f.kind, fi: i, safe: f.kind === 'raft' });
  });
  (c.lifts || []).forEach((l, i) => out.push({ x0: l.x0, x1: l.x1, h: l.h0 + (l.h1 - l.h0) * st.lifts[i].k, kind: 'lift', li: i }));
  (c.handles || []).forEach((h, i) => out.push({ x0: h.x0, x1: h.x1, h: h.top - (h.top - h.bot) * st.handles[i].k, kind: 'handle', hi: i }));
  if (c.chase && st.chase && !st.chase.done) {     // 도개교: 앞끝이 들린 비탈을 작은 조각들로
    const b = c.chase.bridge, lift = drawbridgeLift(c, st), n = DRAW.slices, w = (b.x1 - b.x0) / n;
    for (let k = 0; k < n; k++) out.push({ x0: b.x0 + k * w, x1: b.x0 + (k + 1) * w, h: b.h + lift * (1 - (k + 0.5) / n), kind: 'drawbridge' });
  }
  (c.bands || []).forEach((b, i) => out.push({ ...b, kind: 'band', ni: i }));
  (c.tramps || []).forEach((p, i) => out.push({ x0: p.x - p.hw, x1: p.x + p.hw, h: trampTop(p), kind: 'tramp', ti: i }));
  (c.plates || []).forEach((p, i) => { out.push({ x0: p.x0, x1: p.x1, h: plateTop(p, st.plates[i]), kind: 'plate', pi: i }); if (bridgeOn(c, st, i)) out.push({ ...p.bridge, kind: 'light', bi: i }); });
  (c.beams || []).forEach((b, i) => { if (st.beams?.[i]?.on) out.push({ ...b.bridge, kind: 'beam', bi: i, safe: true }); });
  return out;
}

// x에서 발밑이 될 수 있는 가장 높은 면(땅은 지금 높이에서 STEP_MAX 이내, 판은 위에서만). 발끝(HERO_HW)만 걸쳐도 올라선다
const FLOAT_HW = 0.07;             // 물 위 발판은 발끝이 조금 더 걸쳐도 올라섬(아이용 너그러움)
const under = (s, x) => { const hw = s.fi !== undefined ? FLOAT_HW : HERO_HW; return x + hw >= s.x0 && x - hw <= s.x1; };
function floorAt(c, x, y, onGround, extra = []) {
  let best = null;
  for (const s of c.ground) {
    const h = groundH(s, x);
    if (under(s, x) && h <= y + STEP_MAX + 1e-9 && (!best || h > best.h)) best = { ...s, h, h1: undefined, seg: s, ground: true };
  }
  for (const s of c.platforms.concat(extra)) {
    const h = heightAt(s, Math.min(s.x1, Math.max(s.x0, x)));
    if (under(s, x) && h <= y + (onGround ? STEP_MAX : 0) + 1e-9 && (!best || h > best.h)) best = { ...s, h, ground: false };
  }
  return best;
}

export function stepRun(state, dt, input) {
  const events = [];
  if (state.phase !== 'run') return { state, events };
  dt = Math.min(dt, MAX_DT);
  const c = state.course;
  const st = { ...state, cleared: state.cleared.slice(), got: state.got.slice(), hazards: state.hazards.map(h => ({ ...h })) };
  st.t += dt;
  if (st.bumpT > 0) st.bumpT = Math.max(0, st.bumpT - dt);

  const tap = input.jump;
  if (st.sta) { stepStation(c, st, dt, tap, events); return { state: st, events }; }      // 11번: 둥둥 떠 있는 곳은 따로 계산
  if (c.tramps.length) st.tramps = st.tramps.map(p => ({ ...p, t: p.t + dt }));
  if (c.slings.length) st.slings = st.slings.map(p => ({ ...p, t: p.t + dt }));
  if (c.bands.length) st.bandT = st.bandT.map(v => v + dt);
  const pass = () => { collectBolts(c, st, events); st.hazards.forEach((h, k) => { if (h.kind === 'ball') moveBall(c, st, h, dt, events); if (!st.cleared[k] && h.x < st.x - 0.1) st.cleared[k] = true; }); return { state: st, events }; };
  // 고무줄 발판: 눌렸다가(이때 톡 하면 더 깊이) 통 튀어 오름
  if (st.tramp) {
    const p = c.tramps[st.tramp.i], m = { ...st.tramp, t: st.tramp.t + dt }; st.tramp = m;
    if (tap && !m.hi && m.t < TRAMP.T * 0.95) { m.hi = true; events.push('tramphi'); }
    m.amp += ((m.hi ? TRAMP.dipHi : TRAMP.dip) - m.amp) * Math.min(1, dt * 16);
    const q = Math.min(1, m.t / TRAMP.T);
    st.x += (p.x - st.x) * Math.min(1, dt * 9); st.y = trampTop(p) - trampDip(q) * m.amp; st.vy = 0; st.onGround = false; st.blocked = false; st.blockedT = 0;
    if (q >= 1) {
      st.y = trampTop(p); st.x = p.x; st.vy = m.hi ? p.vs : p.v; st.tramp = null; st.tramps[m.i] = { n: m.hi ? 0 : st.tramps[m.i].n + 1, t: 0, amp: m.amp };
      if (p.to !== undefined) { const h = (p.toH ?? trampTop(p)) - st.y, T = (st.vy + Math.sqrt(st.vy * st.vy - 2 * G * h)) / G; st.fly = { vx: (p.to - p.x) / T, tramp: true }; }
      events.push(m.hi ? 'bouncehi' : 'bounce');
    }
    return pass();
  }
  // 작은 열기구: 앞으로는 저절로, 높이는 불로
  if (c.balloons.length) st.balloons = st.balloons.map(b => ({ ...b, t: b.t + dt }));
  if (st.balloon) {
    const m = { ...st.balloon, t: st.balloon.t + dt }, b = c.balloons[m.i]; st.balloon = m;
    m.cold = Math.max(0, m.cold - dt); m.tapT = Math.max(0, m.tapT - dt); if (tap) m.tapT = BALLOON.tap;
    m.auto = m.stuck > BALLOON.autoAfter || (m.auto && m.stuck > 0);                           // 오래 못 뜨면 저절로 불이 붙음
    const fire = m.cold <= 0 && m.t > 0.25 && (input.hold || m.tapT > 0 || m.auto);
    if (fire && !m.fire) events.push('burn'); m.fire = fire;
    m.heat = Math.min(1, Math.max(0, m.heat + (fire ? dt / BALLOON.warm : -dt / (m.cold > 0 ? 0.35 : BALLOON.cool))));
    let goal = balloonGoal(m.heat);
    goal = Math.min(goal, (b.top - st.y) * 3); if (st.y < BALLOON.low + 0.12) goal = Math.max(goal, (BALLOON.low - st.y) * 3);   // 맨 위와 용암 바로 위에서는 부드럽게 멈춤
    st.vy += (goal - st.vy) * Math.min(1, BALLOON.ease * dt); st.y += st.vy * dt;
    m.v += (BALLOON.v - m.v) * Math.min(1, dt * 2.5);
    const nx = st.x + m.v * dt, w = balloonWall(c, m.i, st.x, nx, st.y);
    if (w !== null) { st.x = Math.min(nx, w); if (m.stuck === 0) events.push(w > b.x1 - 0.2 ? 'cliffwait' : 'spirewait'); m.stuck += dt; m.v = 0; } else { st.x = nx; m.stuck = 0; }
    // 돌기둥 위를 지나는 동안에는 그 아래로 내려가지 않음
    for (const s of b.spires) if (Math.abs(st.x - s.x) < (s.hw ?? 0.1) + 0.129 && st.y < s.h && st.x > s.x - (s.hw ?? 0.1) - 0.129) { st.y = s.h; st.vy = Math.max(0, st.vy); }
    b.colds.forEach((q, k) => { if (!m.hit[k] && Math.abs(st.x - q.x) < BALLOON.coldR + 0.1 && st.y < q.y + 0.14 && st.y + BALLOON.tall > q.y - 0.14) { m.hit = { ...m.hit, [k]: true }; m.cold = BALLOON.cold; events.push('cold'); } });
    st.onGround = false; st.blocked = false; st.blockedT = 0; st.bumpT = 0;
    st.balloons[m.i] = { done: false, t: 0, x: st.x, y: st.y, heat: m.heat };
    if (st.x >= b.x1 - 0.1 && st.y >= b.h1 - 0.03) { st.balloon = null; st.balloons[m.i] = { done: true, t: 0, x: st.x, y: st.y, heat: 1 }; st.vy = 1.15; st.y = Math.max(st.y, b.h1); events.push('balloonout'); }
    return pass();
  }
  // 스위치 발판: 켜져 있는 시간이 다 되면 꺼지고 다시 올라옴
  if (c.plates.length) st.plates = st.plates.map((p, i) => {
    const T = c.plates[i].T, t = p.t + dt; if (p.on && T && t >= T) { events.push('lightoff'); return { ...p, on: false, t: 0 }; }
    return { ...p, t, k: Math.min(1, Math.max(0, p.k + (p.on ? dt : -dt) / PLATE.press)) };
  });
  // 케이블카: 켜면 가고 끄면 멈춤
  if (c.cars.length) st.cars = st.cars.map(b => ({ ...b, t: b.t + dt }));
  if (st.car) {
    const m = { ...st.car, t: st.car.t + dt }, b = c.cars[m.i]; st.car = m;
    if (m.zap > 0) { m.zap = Math.max(0, m.zap - dt); if (m.zap === 0) events.push('caron'); }
    else if (tap && m.t > 0.45) { m.on = !m.on; m.off = 0; m.tapped = true; events.push(m.on ? 'caron' : 'caroff'); }
    else if (!m.on) { m.off += dt; if (m.off > (m.tapped ? CAR.autoGo : CAR.autoStart)) { m.on = true; m.off = 0; events.push('caron'); } }   // 오래 멈춰 있으면 저절로 켜짐
    m.v += ((m.on && m.zap <= 0 ? CAR.v : 0) - m.v) * Math.min(1, dt * CAR.ease * (m.zap > 0 ? 3 : 1));
    st.x += m.v * dt; const y = carY(b, st.x); st.vy = (y - st.y) / Math.max(dt, 1e-3); st.y = y;
    b.storms.forEach((s, k) => { const z = stormAt(s, st.t); if (z.state === 'hit' && m.zap <= 0 && !m.hit[k] && Math.abs(st.x - s.x) < CAR.hw) { m.hit = { ...m.hit, [k]: true }; m.zap = CAR.zapT; m.on = true; events.push('carzap'); } });
    st.onGround = false; st.blocked = false; st.blockedT = 0; st.bumpT = 0;
    st.cars[m.i] = { done: false, t: 0, x: st.x, y: st.y };
    if (st.x >= b.x1 - 0.1) { st.car = null; st.cars[m.i] = { done: true, t: 0, x: st.x, y: st.y }; st.vy = 1.15; st.y = Math.max(st.y, b.h1); events.push('carout'); }
    return pass();
  }
  // 물로켓 수레: 물을 뒤로 뿜으면 앞으로. 비탈은 충분히 빨라야 오름
  if (c.rcarts.length) st.rcarts = st.rcarts.map(b => ({ ...b, t: b.t + dt }));
  if (st.rcart) {
    const m = { ...st.rcart, t: st.rcart.t + dt }, b = c.rcarts[m.i]; st.rcart = m;
    m.tapT = Math.max(0, m.tapT - dt); if (tap) m.tapT = RCART.tap; m.land = Math.max(0, (m.land || 0) - dt);
    const push = m.t > RCART.board * 0.8 && (input.hold || m.tapT > 0 || m.wait > RCART.autoAfter); if (push && !m.push) events.push('spray'); m.push = push;
    if (m.fly) {
      const f = m.fly = { ...m.fly }; f.q = Math.min(1, f.q + RCART.fly * dt / (f.x1 - f.x0));
      const y = f.h0 + (f.h1 - f.h0) * f.q + f.arc * 4 * f.q * (1 - f.q); st.vy = (y - st.y) / Math.max(dt, 1e-3); st.x = f.x0 + (f.x1 - f.x0) * f.q; st.y = y;
      if (f.q >= 1) { m.fly = null; m.land = 0.3; m.v = 1.1; st.vy = 0; events.push('rcartland'); }
    } else if (m.wait > 0) {                                            // 비탈 발치에서 기다림: 꾹 누르면 힘이 모임
      m.wait += dt; m.v = 0; m.charge = Math.min(1, Math.max(0, m.charge + (push ? dt / RCART.charge : -dt * 0.6)));
      if (m.charge >= 1) { m.wait = 0; m.charge = 0; m.v = RCART.go; m.climb = true; events.push('rcartgo'); }
    } else {
      m.v += push ? RCART.acc * dt : (RCART.min - m.v) * Math.min(1, dt * (m.v < RCART.min ? 2.2 : RCART.drag)); m.v = Math.min(RCART.max, m.v); if (m.climb) m.v = Math.max(m.v, RCART.need);
      const px = st.x; let nx = px + m.v * dt; const up = b.ramps.find(r => px < r.x0 + 1e-9 && nx > r.x0), top = b.ramps.find(r => px < r.x1 && nx >= r.x1);
      if (up && !m.climb) { if (m.v < RCART.need) { nx = up.x0; m.wait = dt; m.v = 0; events.push('rcartwait'); } else m.climb = true; }
      st.x = nx; b.rocks.forEach((k, j) => { if (m.rocks[j] || nx < k.x - 0.2 || px > k.x) return; const hit = m.v >= RCART.smash; m.rocks = { ...m.rocks, [j]: hit ? 1 : 2 }; if (!hit) m.v = 0.2; events.push(hit ? 'rockbreak' : 'rockbonk'); });
      if (top) { st.x = top.x1; m.climb = false; m.fly = { q: 0, x0: top.x1, x1: top.to, h0: groundHAt(c, top.x1), h1: groundHAt(c, top.to), arc: top.arc ?? 0.3 }; events.push('rcartfly'); }
      const y = groundHAt(c, st.x); if (y !== undefined) st.y = y; st.vy = 0;
    }
    st.onGround = false; st.blocked = false; st.blockedT = 0; st.bumpT = 0; st.rcarts[m.i] = { done: false, t: 0, x: st.x, y: st.y, rocks: m.rocks };
    if (!m.fly && st.x >= b.x1) { st.rcart = null; st.rcarts[m.i] = { done: true, t: 0, x: st.x, y: st.y, rocks: m.rocks }; st.vy = 1.15; events.push('rcartout'); }
    return pass();
  }
  // 새총: 줄에 걸려 멈춤. 꾹 = 당기기, 떼면 = 발사
  if (st.sling) {
    const sl = c.slings[st.sling.i], m = { ...st.sling, t: st.sling.t + dt }; st.sling = m;
    if (st.slings[m.i].fails >= SLING.autoAfter && (tap || (m.held && !input.hold))) m.auto = true;   // 두 번 빠진 뒤에는 살짝만 당겨도 끝까지
    if (m.t > 0.15 && (input.hold || m.auto)) { if (!m.held) { m.held = true; events.push('stretch'); } m.k = Math.min(1, m.k + dt / SLING.T); }
    else if (m.held) {
      m.held = false;
      if (m.k >= SLING.min) m.go = true; else events.push('slingtap');
    } else m.k = Math.max(0, m.k - dt * 4);
    if (m.auto && m.k >= 1) m.go = true;
    st.x += (sl.x - (sl.back || SLING.back) * m.k - st.x) * Math.min(1, dt * 14); st.y = groundHAt(c, st.x) ?? sl.base; st.vy = 0; st.onGround = true; st.blocked = false; st.blockedT = 0;
    if (m.go) {
      const v = slingV(m.k); st.x = sl.x; st.y = sl.base; st.vy = v.vy; st.onGround = false; st.fly = { vx: v.vx, sling: m.i, k: m.k };
      st.slings[m.i] = { ...st.slings[m.i], done: true, t: 0, k: m.k }; st.sling = null; events.push('launchhero');
    }
    return pass();
  }
  if (input.jump && st.onGround) { const nb = c.bands.findIndex(b => st.x >= b.x0 && st.x <= b.x1 && st.y < b.h - 0.004); if (nb >= 0) st.bandT[nb] = 0; st.vy = JUMP_V * (nb >= 0 ? BAND.jump : 1); st.onGround = false; events.push('jump'); }

  // 물로켓 신발: 공중에서 톡
  if (c.jet) {
    st.jetT = Math.max(0, st.jetT - dt); const jumped = events.includes('jump');
    if (jumped && st.blockedT > 0) st.wallN++; if (st.onGround || jumped) { st.jetUsed = false; st.jetQ = false; }
    else if (!jumped && !st.jetUsed && !(st.bumpT > 0.4)) {
      if (tap) st.jetQ = true;
      const wide = groundHAt(c, st.x + 0.02) === undefined, help = st.vy < -0.1 && ((st.jetFail >= JET.helpAfter && wide) || (st.wallN >= JET.wallAfter && st.blocked));   // 자꾸 못 넘으면 저절로 뿜어 줌
      if ((st.jetQ && st.vy <= JET.q) || help) { st.vy = JET.v; st.jetUsed = true; st.jetQ = false; st.jetT = JET.show; events.push('jet'); }
    }
  }

  // 줄 그네: 매달린 동안은 줄 끝을 따라감(탭해도 안 떨어짐). 끝까지 가면 앞으로 폴짝 놓음
  if (c.swings.length) st.swings = st.swings.map(sw => {
    if (sw.mode === 'ride') return { ...sw, p: sw.p + dt };
    if (sw.mode === 'back') { const k = sw.k + dt / SWING.back; return k >= 1 ? { mode: 'idle', k: 0 } : { ...sw, k }; }
    return sw;
  });
  if (st.swing !== null && st.swing !== undefined) {
    const i = st.swing, e = swingEnd(c.swings[i], st.swings[i], st.t);
    st.x = e.x; st.y = e.y - SWING.hang; st.vy = 0; st.onGround = false; st.blocked = false; st.blockedT = 0;
    if (tap && st.swings[i].p > SWING.grace) {          // 톡! 손 놓기(잡자마자 연타한 탭은 무시)
      st.swing = null; st.swings = st.swings.map((sw, k) => k === i ? { mode: 'back', k: 0, a0: e.a } : sw);
      st.vy = 1.3; events.push('release');
      return { state: st, events };
    }
    collectBolts(c, st, events);
    st.hazards.forEach((h, k) => { if (!st.cleared[k] && h.x < st.x) st.cleared[k] = true; });
    return { state: st, events };
  }

  // 풍차: 날개는 늘 돌고, 매달린 동안은 날개 끝을 따라감(탭은 무시)
  if (c.mills.length) st.mills = st.mills.map((m, i) => { const w = m.w + ((st.mill?.i === i ? MILL.ride : MILL.idle) - m.w) * Math.min(1, dt * 4); return { a: m.a - w * dt, w }; });
  if (st.mill) {
    const ml = c.mills[st.mill.i], m = { ...st.mill, t: st.mill.t + dt }; st.mill = m;
    const a = st.mills[m.i].a + m.k * Math.PI / 2, q = smooth(Math.min(1, m.t / MILL.snap));
    const tx = ml.x + ml.r * Math.cos(a), ty = ml.y + ml.r * Math.sin(a) - MILL.hang;
    st.x = m.x0 + (tx - m.x0) * q; st.y = m.y0 + (ty - m.y0) * q; st.vy = 0; st.onGround = false; st.blocked = false; st.blockedT = 0; m.a = a;
    if (Math.sin(a) < MILL.off && Math.cos(a) > 0) { st.mill = null; st.vy = 0.5; events.push('millout'); }
    collectBolts(c, st, events);
    st.hazards.forEach((h, k) => { if (!st.cleared[k] && h.x < st.x) st.cleared[k] = true; });
    return { state: st, events };
  }

  // 바람 속 공중에서 톡 = 망토 활짝. 꾹 누르고 있으면 계속 펴 있음
  if (c.winds.length) {
    const up = upWind(c, st.x), tail = flowK(c, st.x) > 1;
    if (up !== st.upI) { if (up >= 0) events.push('windin'); }
    if (up >= 0) st.lastUp = up;
    st.upI = up;
    st.holdT = input.hold ? st.holdT + dt : 0;
    st.glideT = Math.max(0, st.glideT - dt);
    const air = !st.onGround && !events.includes('jump');
    if (air && (up >= 0 || tail)) {
      const auto = up >= 0 && st.windFails[up] >= WIND.autoAfter && st.vy < 0.3;
      if (tap || (st.holdT > WIND.holdT && st.vy < 0.9) || auto) {
        if (st.glideT <= 0) events.push('glide');
        st.glideT = tap || auto ? WIND.open : Math.max(st.glideT, 0.12);
      }
    } else st.glideT = 0;
  }

  // 쇠 천장에 매달림: 레일 끝까지 저절로 이동(탭은 무시), 끝에서 내려옴
  if (st.hang !== null && st.hang !== undefined) {
    const ce = c.ceils[st.hang];
    st.x += SPEED * dt; st.y = ce.y - HERO_H - 0.005; st.vy = 0; st.onGround = false; st.blocked = false; st.blockedT = 0;
    if (st.x >= ce.x1) { st.hang = null; events.push('unhang'); }
    collectBolts(c, st, events);
    st.hazards.forEach((h, k) => { if (!st.cleared[k] && h.x < st.x) st.cleared[k] = true; });
    return { state: st, events };
  }
  // 기사 추격: 시작점을 지나면 기사가 뒤에서 쫓아옴(절대 못 잡음). 도개교를 건너면 다리가 닫히고 기사는 멈춤
  if (st.chase) {
    st.chase = { ...st.chase };
    if (!st.chase.on && !st.chase.done && st.x >= c.chase.x0 && st.onGround) {
      st.chase.on = true; st.chase.t = 0; st.knight = { x: st.x - KNIGHT.start, stop: false }; events.push('knight');
    }
    if (st.chase.on) {
      st.chase.t += dt;
      if (st.x >= c.chase.bridge.x1 + 0.12 && st.onGround) { st.chase.on = false; st.chase.done = true; events.push('bridgeup', 'knstop'); }
    }
  }
  if (st.knight && !st.knight.stop) {
    const k = { ...st.knight };
    if (st.chase.on) k.x = Math.min(k.x + SPEED * KNIGHT.k * 1.15 * dt, st.x - KNIGHT.min, c.chase.bridge.x0 - 0.2);   // 해자 앞에서는 못 감
    else { k.stop = true; k.x = Math.min(k.x, c.chase.bridge.x0 - 0.3); }
    st.knight = k;
  }

  // 앞으로: 지금 높이보다 높은 땅(벽)은 못 지나감
  // 광산 수레: 시작점을 지나면 올라타고, 타는 동안 빠름. 끝점에서 폴짝 내림
  if (st.cart) {
    st.cart = { ...st.cart };
    if (!st.cart.on && !st.cart.done && st.x >= c.cart.x0 && st.onGround) {
      st.cart.on = true; events.push('cart', 'boulder');
      st.boulder = { x: st.x - BOULDER.start, stop: false };
    }
    if (st.cart.on && st.x >= c.cart.x1) {
      st.cart.on = false; st.cart.done = true; events.push('cartend');
      if (st.onGround) { st.vy = 1.4; st.onGround = false; }
    }
  }
  if (st.boulder && !st.boulder.stop) {
    const b = { ...st.boulder };
    if (st.cart.on) b.x = Math.min(b.x + SPEED * CART.k * BOULDER.k * dt, st.x - BOULDER.min);
    else { b.x = Math.min(b.x + SPEED * CART.k * BOULDER.k * dt, c.cart.x1 - 0.3); if (b.x >= c.cart.x1 - 0.3) { b.stop = true; events.push('boulderstop'); } }
    st.boulder = b;
  }
  const x0 = st.x;
  let nx = st.x + (st.fly ? st.fly.vx : SPEED) * (st.cart?.on ? CART.k : st.chase?.on ? KNIGHT.k : 1) * flowK(c, st.x) * lightK(c, st) * dt;
  const wall = c.ground.concat(gateWalls(c, st), portWalls(c, st), plateWalls(c, st)).find(g => nx + HERO_HW >= g.x0 && st.x + HERO_HW < g.x0 + 1e-9 && g.h > st.y + STEP_MAX);
  if (wall) {
    nx = Math.min(nx, wall.x0 - HERO_HW);
    if (!st.blocked) events.push('blocked');
    st.blocked = true; st.blockedT += dt;
  } else { st.blocked = false; st.blockedT = 0; }
  st.x = nx;
  // 열기구에 저절로 폴짝(뛰는 중이어도 탐)
  c.balloons.forEach((b, i) => {
    if (st.balloon || st.balloons[i].done || !(x0 < b.x0 && st.x >= b.x0)) return;
    st.balloon = { i, t: 0, heat: 0.45, v: 0.1, stuck: 0, cold: 0, tapT: 0, fire: false, hit: {}, x0: st.x, y0: st.y }; st.vy = 0; st.onGround = false; events.push('balloonin');
  });
  if (st.balloon) return { state: st, events };
  // 케이블카에 저절로 폴짝(처음에는 스위치가 꺼져 있음)
  c.cars.forEach((b, i) => {
    if (st.car || st.cars[i].done || !(x0 < b.x0 && st.x >= b.x0)) return;
    st.car = { i, t: 0, v: 0, on: false, off: 0, zap: 0, hit: {}, x0: st.x, y0: st.y }; st.vy = 0; st.onGround = false; events.push('carin');
  });
  if (st.car) return { state: st, events };
  // 물로켓 수레에 저절로 폴짝
  c.rcarts.forEach((b, i) => {
    if (st.rcart || st.rcarts[i].done || !(x0 < b.x0 && st.x >= b.x0)) return;
    st.rcart = { i, t: 0, v: 0.1, charge: 0, wait: 0, tapT: 0, push: false, rocks: {}, x0: st.x, y0: st.y }; st.y = groundHAt(c, st.x) ?? st.y; st.vy = 0; st.onGround = false; st.jetT = 0; events.push('rcartin');
  });
  if (st.rcart) return { state: st, events };
  // 번개 질주 다리의 끝: 저절로 크게 날아오름
  if (!st.fly) c.plates.forEach((p, i) => {
    const b = p.bridge; if (!b?.to || !st.plates[i].on || !(x0 < b.x1 && st.x >= b.x1) || st.y > b.h + 0.75 || st.y < b.h - 0.05) return;
    const h = groundHAt(c, b.to) ?? b.h; st.vy = b.vy ?? 2.6; const T = (st.vy + Math.sqrt(st.vy * st.vy + 2 * G * (st.y - h))) / G; st.fly = { vx: (b.to - st.x) / T, dash: true, t: 0 }; st.onGround = false; events.push('dash');
  });
  // 새총 줄에 걸림(뛰어넘지 못함)
  if (!st.fly) c.slings.forEach((sl, i) => {
    if (st.sling || st.slings[i].done || !(x0 < sl.x && st.x >= sl.x) || st.y > sl.base + 0.6) return;
    st.sling = { i, k: 0, t: 0, held: false }; st.x = sl.x; events.push('sling');
  });
  if (st.sling) return { state: st, events };

  // 위아래
  const prevY = st.y, wasGround = st.onGround;
  const up = st.upI >= 0 && !st.onGround ? c.winds[st.upI] : null;
  if (up && st.glideT > 0 && st.vy < WIND.rise) {          // 망토를 펴면 바람이 밀어 올림. 꼭대기에서는 둥실 떠 있음
    const goal = Math.max(-0.3, Math.min(WIND.rise, (up.top - st.y) * 4));
    st.vy += (goal - st.vy) * Math.min(1, WIND.pull * dt);
  } else if (up) st.vy = Math.max(st.vy - G * dt, Math.min(st.vy, -WIND.sink));   // 접으면 스르르 내려옴
  else if (st.glideT > 0) st.vy = Math.max(st.vy - G * dt, -WIND.tailFall);       // 등바람: 망토를 펴면 천천히 내려와 더 멀리
  else st.vy -= G * dt;
  const ny = st.y + st.vy * dt;
  const floor = floorAt(c, st.x, prevY, wasGround, levers(c, st));
  // 올라가는 중에는 착지하지 않음. 서 있던 발판이 내려가면(가라앉는 연잎) 발이 붙어서 같이 내려감
  if (floor && (ny <= floor.h || (wasGround && prevY - floor.h <= STEP_MAX)) && (st.vy <= 0 || wasGround)) {
    const impact = st.vy;
    st.y = floor.h; st.vy = 0; st.onGround = true;
    if (floor.ground || floor.safe) st.safe = floor;
    if (floor.ground) { st.lastSeg = floor; if (st.jetSeg !== floor.x0) { st.jetSeg = floor.x0; st.jetFail = 0; st.wallN = 0; } }
    if (st.fly) { if (st.fly.sling !== undefined) events.push('slingland'); st.fly = null; }
    if (floor.ti !== undefined && !st.tramp) {
      const n = st.tramps[floor.ti].n, hi = n >= TRAMP.autoAfter;
      st.tramp = { i: floor.ti, t: 0, amp: 0.04, hi }; events.push('tramp');
    }
    if (floor.ni !== undefined && !wasGround) events.push('bandland');
    if (floor.pi !== undefined && !st.plates[floor.pi].on) { st.plates = st.plates.map((p, i) => i === floor.pi ? { on: true, t: 0, k: p.k, n: p.n + 1 } : p); events.push(c.plates[floor.pi].fence !== undefined ? 'cut' : 'switch'); }
    if (floor.fi !== undefined) {
      const f = c.floats[floor.fi];
      if (!st.floats[floor.fi].on) { st.floats = st.floats.map((s, i) => i === floor.fi ? { ...s, on: true, t: 0, squash: 1 } : s); events.push(f.kind); }
      if (f.kind === 'buoy' && !wasGround) {        // 부표: 눌렸다가 튕겨 올림
        st.vy = Math.min(BUOY_MAX, Math.max(BUOY_MIN, -impact * BUOY_K)); st.onGround = false;
        if (impact <= BUOY_STRONG) events.push('buoystrong');
      }
    }
    // 널뛰기: 들린 쪽(왼쪽 절반)을 밟으면 판이 뒤집힘. 세게 밟으면 바위가 날아감
    if (floor.kind === 'seesaw' && !st.seesaw.flipped && st.x < (c.seesaw.x0 + c.seesaw.x1) / 2) {
      st.seesaw = { ...st.seesaw, flipped: true, strong: !wasGround && impact <= NEOL_STRONG, t: 0 };
      events.push('seesaw'); if (st.seesaw.strong) events.push('launch');
      st.y = c.seesaw.base + (st.y - c.seesaw.base) * 0;   // 밟은 쪽이 내려감
      const f = floorAt(c, st.x, st.y + 0.3, false, levers(c, st)); if (f) st.y = f.h;
    }
    // 지렛대 다리: 긴 쪽(다리+손잡이)을 밟으면 무거운 바위를 이기고 내려옴
    if (floor.kind === 'bridge' && !st.bridge.down) {
      st.bridge = { down: true, t: 0 }; events.push('lever');
    }
  } else { st.y = ny; st.onGround = false; }
  // 풍차 잡기: 날개가 네 개라 언제 뛰어도 왼쪽에 잡을 날개가 하나 있음
  if (!st.onGround) c.mills.forEach((ml, i) => {
    if (st.mill || st.bumpT > 0 || st.x < ml.x - ml.r - 0.25 || st.x > ml.x - ml.r + MILL.reach || st.y + HERO_H < ml.y - 0.45) return;
    let k = 0, best = -9;
    for (let j = 0; j < 4; j++) { const cs = -Math.cos(st.mills[i].a + j * Math.PI / 2 - MILL.ride * MILL.snap); if (cs > best) { best = cs; k = j; } }
    st.mill = { i, k, t: 0, x0: st.x, y0: st.y, a: st.mills[i].a + k * Math.PI / 2 }; st.vy = 0; events.push('mill');
  });
  // 거울: 뛰어서 머리로 치면 켜짐. 한 빛다리의 거울이 다 켜지면 다리가 생김
  if (c.beams.length) st.beams = st.beams.map((b, i) => {
    let nb = { ...b, t: b.t + dt };
    c.beams[i].mirrors.forEach((m, k) => {
      const head = st.y + HERO_H;
      if (!nb.lit[k] && !st.onGround && Math.abs(st.x - m.x) < MIRROR.hw && head >= m.y - MIRROR.hh && head <= m.y + MIRROR.hh + 0.12) {
        nb = { ...nb, lit: nb.lit.map((v, j) => j === k ? true : v) }; events.push('mirror');
        if (st.vy > 0) st.vy = 0;                        // 머리 콩
        if (!nb.on && nb.lit.every(Boolean)) { nb.on = true; nb.t = 0; events.push('beam'); }
      }
    });
    return nb;
  });
  // 천장: 쇠는 장갑이 착 붙고, 나무는 머리만 콩
  if (st.onGround) st.bonked = false;
  if (!st.onGround) c.ceils.forEach((ce, i) => {
    if (st.hang !== null || st.x < ce.x0 || st.x > ce.x1 || st.y + HERO_H < ce.y - 0.03) return;
    if (ce.kind === 'iron') { st.hang = i; st.y = ce.y - HERO_H - 0.005; st.vy = 0; events.push('cling'); }
    else if (!st.bonked) { st.bonked = true; st.y = ce.y - HERO_H - 0.03; if (st.vy > 0) st.vy = 0; events.push('woodbonk'); }
  });
  // 자석 발판: 밟으면 같은 극끼리 밀어내서 붕
  if (st.onGround) c.pads.forEach(pd => {
    if (Math.abs(st.x - pd.x) < PAD.hw && Math.abs(st.y - pd.base) < 0.01) { st.vy = PAD.v; st.onGround = false; events.push('pad'); }
  });
  // 쇠창살이 머리 위로 떨어지면 아픔(닫힌 문은 벽처럼 막기만 함)
  if (st.bumpT <= 0) for (const pc of c.portcullis) {
    if (Math.abs(st.x - pc.x) < PORT.hw + HERO_HW && pc.base + portBottom(pc, st.t) < st.y + HERO_H - 0.01) {
      events.push('bump', 'portbump'); st.x = pc.x - PORT.hw - HERO_HW - BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8; break;
    }
  }
  // 물 위 발판 상태: 올라탄 연잎은 가라앉고, 떠난 연잎은 떠오름
  if (st.floats.length) {
    const onIdx = st.onGround && floor && floor.fi !== undefined && st.y <= floor.h + 1e-6 ? floor.fi : -1;
    st.floats = st.floats.map((s, i) => {
      const f = c.floats[i], on = i === onIdx && f.kind !== 'buoy';
      let { sink, sunk } = s;
      if (f.kind === 'lily') {
        if (on) sink = Math.min(1, sink + dt / LILY_SINK); else sink = Math.max(0, sink - dt / LILY_RISE);
        if (sink >= 1) sunk = true; if (sink <= 0) sunk = false;
      }
      return { ...s, on, sink, sunk, t: s.t + dt, squash: Math.max(0, s.squash - dt * 3) };
    });
    if (onIdx >= 0 && st.floats[onIdx].sunk) { st.onGround = false; events.push('splash'); }   // 발밑 연잎이 잠김
  }
  // 승강기, 손잡이: 올라서 있으면 움직이고, 내려오면 되돌아감
  const standing = st.onGround && floor && st.y <= floor.h + 1e-6 ? floor : null;
  if (c.lifts.length) st.lifts = st.lifts.map((s, i) => {
    const l = c.lifts[i], on = standing?.li === i;
    // 한 번 올라서면 모래주머니가 떨어져서, 히어로가 발판 위(뛰는 중 포함)에 있는 동안은 계속 올라감
    const ride = on || (s.ride && st.x >= l.x0 - 0.06 && st.x <= l.x1 + 0.06 && !(st.onGround && standing && standing.li !== i));
    if (on && !s.ride) events.push('lift');
    const k = ride ? Math.min(1, s.k + dt / LIFT_T) : Math.max(0, s.k - dt / LIFT_DOWN_T);
    if (s.k < 1 && k >= 1) events.push('lifttop');
    return { on, ride, k };
  });
  if (c.handles.length) st.handles = st.handles.map((s, i) => {
    const hd = c.handles[i], on = standing?.hi === i;
    // 한 번 매달리면, 히어로가 손잡이 위에서 콩콩 뛰는 동안에도 계속 내려감(아이가 탭을 연타해도 열림)
    const ride = on || (s.ride && st.x >= hd.x0 - 0.06 && st.x <= hd.x1 + 0.06 && !(st.onGround && standing && standing.hi !== i));
    if (on && !s.on) events.push('handle');
    let { k, hold } = s;
    if (ride) { k = Math.min(1, k + dt / HANDLE_T); hold = HANDLE_HOLD; }
    else if (hold > 0) hold = Math.max(0, hold - dt);
    else k = Math.max(0, k - dt * HANDLE_CLOSE);
    if (s.k < GATE_OPEN_K && k >= GATE_OPEN_K) events.push('gateopen');
    return { on, ride, k, hold };
  });
  for (let i = 0; i < c.frogs.length; i++) {
    const fr = st.frogs[i];
    if (fr.jumpT < 0 && st.x > c.frogs[i].x - FROG_NEAR) { st.frogs = st.frogs.map((f, k) => k === i ? { jumpT: 0 } : f); events.push('frog'); }
    else if (fr.jumpT >= 0) st.frogs = st.frogs.map((f, k) => k === i ? { jumpT: f.jumpT + dt } : f);
  }
  if (c.sea !== undefined && prevY >= c.sea && st.y < c.sea && !st.onGround) events.push('splash');
  if (c.water && prevY >= WATER_Y && st.y < WATER_Y && !st.onGround) events.push('splash');
  if (st.seesaw) {
    st.seesaw = { ...st.seesaw, t: st.seesaw.t + dt };
    if (st.seesaw.strong && !st.seesaw.box && st.seesaw.t >= 0.5) {   // 날아간 바위가 상자에 닿음
      st.seesaw.box = true; events.push('boxbreak');
      c.bolts.forEach((b, i) => { if (b.box && !st.got[i]) { st.got[i] = true; events.push('bolt'); } });
    }
  }
  if (st.bridge) st.bridge = { ...st.bridge, t: st.bridge.t + dt };

  // 구덩이에 빠짐: 구덩이 바로 앞 땅에서 다시 시작
  if (st.y < (c.water ? WATER_Y - 0.22 : c.sea !== undefined ? c.sea - 0.3 : FALL_Y)) {
    if (c.winds.length) { const u = upWind(c, st.x); if (u >= 0) st.windFails = st.windFails.map((n, i) => i === u ? n + 1 : n); st.glideT = 0; }
    if (st.fly?.sling !== undefined) { const i = st.fly.sling; st.slings = st.slings.map((q, k) => k === i ? { ...q, done: false, fails: q.fails + 1 } : q); events.push('slingmiss'); }
    st.fly = null; st.tramp = null; st.jetFail++; st.jetUsed = false; st.jetQ = false; st.jetT = 0;
    const seg = st.safe;
    st.x = Math.max(seg.x0, seg.x1 - (seg.safe ? 0.6 : 0.45)); st.y = seg.safe && seg.fi !== undefined ? floatTop(c.floats[seg.fi], {}) : seg.seg ? groundH(seg.seg, st.x) : seg.h; st.vy = 0; st.onGround = true; st.bumpT = 0.8;
    c.slings.forEach((sl, i) => { if (!st.slings[i].done && sl.x >= seg.x0 && sl.x <= seg.x1 && st.x > sl.x - 0.3) { st.x = sl.x - 0.3; st.y = groundHAt(c, st.x) ?? st.y; } });   // 새총 앞에서 다시
    // 꺼진 빛의 다리 앞에서는 스위치 앞에서 다시(스위치를 지나친 채로 살아나면 못 건넘)
    c.plates.forEach((p, i) => { if (!st.plates[i].on && p.x0 >= seg.x0 - 0.01 && p.x1 <= seg.x1 + 0.01 && st.x > p.x0 - PLATE.retry) { st.x = Math.max(seg.x0 + 0.05, p.x0 - PLATE.retry); st.y = groundHAt(c, st.x) ?? st.y; } });
    // 아직 안 켜진 빛다리 앞이면, 안 친 첫 거울보다 앞에서 다시 시작(거울을 지나친 채로 살아나면 영영 못 깸)
    c.beams.forEach((b, i) => {
      if (st.beams[i].on || b.bridge.x0 < st.x - 0.01) return;
      const m = b.mirrors.find((m, k) => !st.beams[i].lit[k]);
      if (m && m.x - 0.7 < st.x) st.x = Math.max(seg.x0, m.x - 0.7);
    });
    if (st.chase?.on) {   // 도개교에서 떨어지면 추격을 처음부터
      st.chase = { on: false, t: 0, done: false }; st.knight = null;
      const g0 = groundAt(c, c.chase.x0 - 0.3); st.x = c.chase.x0 - 0.3; st.y = g0 ? g0.h : st.y;
    }
    if (st.boulder && st.cart?.on) st.boulder = { ...st.boulder, x: Math.min(st.boulder.x, st.x - BOULDER.back) };
    events.push('fall', 'bump');
  }

  // 가시, 굴러오는 통
  if (!st.onGround) c.swings.forEach((sw, i) => {
    if (st.swing !== null || st.swings[i].mode !== 'idle') return;
    const e = swingEnd(sw, st.swings[i], st.t);
    if (Math.abs(st.x - e.x) < SWING.reach && e.y >= st.y + 0.05 && e.y <= st.y + 0.6) {
      st.swing = i; st.swings = st.swings.map((s2, k) => k === i ? { mode: 'ride', p: 0 } : s2);
      st.x = e.x; st.y = e.y - SWING.hang; st.vy = 0; events.push('grab');
    }
  });

  st.hazards.forEach((h, i) => {
    if (h.kind === 'stalactite') {
      if (!h.state) { h.state = 'hang'; h.y = h.base + STAL.drop; h.vy = 0; h.st = 0; }
      if (h.state === 'hang' && h.x - st.x < STAL.lead * SPEED * (st.cart?.on ? CART.k : flowK(c, h.x - 0.6))) { h.state = 'shake'; h.st = 0; events.push('shake'); }
      else if (h.state === 'shake') { h.st += dt; if (h.st >= STAL.shake) { h.state = 'fall'; events.push('drop'); } }
      else if (h.state === 'fall') {
        h.vy -= G * dt; h.y += h.vy * dt;
        if (h.y <= h.base) { h.y = h.base; h.state = 'down'; events.push('crash'); }
        else if (st.bumpT <= 0 && Math.abs(st.x - h.x) < STAL.hw + HERO_HW && h.y < st.y + HERO_H && h.y + 0.16 > st.y) {
          events.push('bump'); st.x -= BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8;
        }
        return;
      }
      if (h.state !== 'down') return;
      if (st.cleared[i]) return;
      if (st.x > h.x + STAL.hw + HERO_HW) { st.cleared[i] = true; return; }
      if (st.bumpT > 0) return;
      if (Math.abs(st.x - h.x) < STAL.hw + HERO_HW && st.y < h.base + STAL.h) {
        events.push('bump'); st.cleared[i] = true; st.x -= BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8;
      }
      return;
    }
    if (FLY[h.kind]) {
      const f = FLY[h.kind];
      h.home ??= h.x; h.k ??= 0;
      if (!h.go && h.x - st.x < f.trig) { h.go = true; events.push(h.kind === 'bat' ? 'swoop' : 'spiderdrop'); }
      if (h.go) {
        h.k = Math.min(1, h.k + dt / (h.kind === 'bat' ? f.swoop : f.drop));
        if (h.kind === 'bat') h.x -= f.vx * dt;   // 히어로 쪽으로 날아옴
      }
      const hy = hazardY(h, st.t); h.y = hy;
      if (st.cleared[i]) return;
      if (st.x > h.x + f.hw + HERO_HW) { st.cleared[i] = true; return; }
      if (st.bumpT > 0) return;
      if (Math.abs(st.x - h.x) < f.hw + HERO_HW && st.y < hy + f.hh && st.y + HERO_H > hy - f.hh) {
        events.push('bump'); st.cleared[i] = true; st.x -= BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8;
      }
      return;
    }
    if (h.kind === 'ball') {
      moveBall(c, st, h, dt, events);
      if (st.cleared[i]) return;
      if (h.gone || st.x > h.x + HAZARD.ball.hw + HERO_HW) { st.cleared[i] = true; return; }
      if (st.bumpT > 0) return;
      if (Math.abs(st.x - h.x) < HAZARD.ball.hw + HERO_HW && h.y < st.y + BALL.head && h.y + HAZARD.ball.h > st.y) { events.push('bump'); st.cleared[i] = true; st.x -= BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8; }
      return;
    }
    if (h.kind === 'tumble' && !h.gone && (h.active || h.x - st.x < ROLL_RANGE)) {   // 회전초: 맞바람에 통통 굴러옴
      if (!h.active) { h.active = true; events.push('tumble'); }
      h.x -= ROLL_V * dt; h.roll = (h.roll || 0) + ROLL_V * dt;
      const b = groundHAt(c, h.x); if (b === undefined) h.gone = true; else h.base = b;
    }
    if (h.kind === 'barrel' && (h.active || h.x - st.x < ROLL_RANGE)) {
      h.active = true; h.x -= ROLL_V * dt; h.roll = (h.roll || 0) + ROLL_V * dt;
      h.base = groundHAt(c, h.x) ?? h.base;
    }
    if (h.kind === 'gear' && (h.active || h.x - st.x < ROLL_RANGE)) {   // 톱니바퀴: 통보다 빨리 굴러옴
      h.active = true; h.x -= GEAR_V * dt; h.roll = (h.roll || 0) + GEAR_V * dt;
      h.base = groundHAt(c, h.x) ?? h.base;
    }
    if (h.kind === 'pendulum') {                   // 흔들 모래주머니: 끝(주머니)에 닿으면 아픔
      if (st.cleared[i]) return;
      const b = pendulumBob(h, st.t);
      if (st.x > h.x + PENDULUM.len + 0.15) { st.cleared[i] = true; return; }
      if (st.bumpT > 0) return;
      if (Math.abs(st.x - b.x) < b.r + HERO_HW && b.y - b.r < st.y + 0.34 && b.y + b.r > st.y) {
        events.push('bump'); st.cleared[i] = true; st.x -= BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8;
      }
      return;
    }
    if (h.kind === 'crab') {                       // 집 근처를 왔다 갔다
      const p = (st.t * CRAB.speed / (2 * CRAB.range)) % 2;
      h.x = h.home + CRAB.range * (p < 1 ? 2 * p - 1 : 3 - 2 * p); h.dir = p < 1 ? 1 : -1;
    }
    if (h.kind === 'fish') {                       // 물에서 뗏목 위로 뛰어올라 히어로 쪽으로 퍼덕임
      if (!h.active && h.home - st.x < ROLL_RANGE) { h.active = true; h.t = 0; events.push('fish'); }
      if (h.active && !h.gone) {
        h.t += dt;
        if (h.t < FISH_LEAP) { const k = h.t / FISH_LEAP; h.x = h.home + 0.45 * (1 - k); h.y = WATER_Y + (h.base - WATER_Y) * k + 0.35 * Math.sin(Math.PI * k); }
        else {
          if (!h.landed) { h.landed = true; h.x = h.home; }
          h.x -= ROLL_V * 0.8 * dt; h.y = h.base;
          const under = c.floats.find(f => h.x >= f.x0 && h.x <= f.x1) || groundAt(c, h.x);
          if (!under) { h.gone = true; events.push('fishsplash'); }
        }
      }
    }
    if (st.cleared[i]) return;
    if (h.kind === 'fish' && (!h.landed || h.gone)) return;
    if (h.on !== undefined && !st.plates[h.on].on) return;                     // 꺼진 다리 위의 찌릿이
    const spec = HAZARD[h.kind];
    if (st.x > h.x + spec.hw + HERO_HW) { st.cleared[i] = true; return; }
    if (st.bumpT > 0) return;
    if (Math.abs(st.x - h.x) < spec.hw + HERO_HW && st.y < h.base + spec.h) {
      events.push('bump');
      st.cleared[i] = true;                       // 부딪힌 함정은 납작해져서 다시 지나갈 수 있음
      st.x -= BUMP_BACK; st.vy = 1.0; st.onGround = false; st.bumpT = 0.8;
    }
  });

  if (st.fly && events.includes('bump')) st.fly = null;
  collectBolts(c, st, events);
  if (st.x >= c.gateX) { st.x = c.gateX; st.phase = 'gate'; events.push('gate'); }
  return { state: st, events };
}

// 고무공 움직임: 가까워지면 통통 튀며 굴러옴. 섬 끝에서는 바다로 퐁당
function moveBall(c, st, h, dt, events) {
  if (h.gone) return;
  if (h.bt === undefined) { h.bt = h.phase || 0; h.y = h.base + ballY(h.bt); }
  h.bt += dt; const was = Math.floor((h.bt - dt) / BALL.T), hit = Math.floor(h.bt / BALL.T) > was;
  if (h.active || h.x - st.x < 2.2) { if (!h.active) { h.active = true; events.push('ball'); } h.x -= BALL.v * dt; h.roll = (h.roll || 0) + dt * 3; }
  const b = groundHAt(c, h.x); if (b === undefined) { h.fallV = (h.fallV || 0) - G * dt; h.y += h.fallV * dt; if (h.y < (c.sea ?? FALL_Y)) h.gone = true; return; }
  h.base = b; h.y = b + ballY(h.bt); if (hit && h.active && Math.abs(h.x - st.x) < 1.2) events.push('ballhit'); h.sq = hit ? 1 : Math.max(0, (h.sq || 0) - dt * 7);
}
// 번개 조각: 몸(발-머리)에 닿으면 먹음. 열기구를 타면 방향을 바로 못 바꾸므로 바구니와 버너까지 넉넉하게
const REACH = { x: 0.08, down: 0.1, up: 0.36 }, REACH_FLY = { x: 0.17, down: 0.2, up: 0.5 };
function collectBolts(c, st, events) {
  const r = st.balloon ? REACH_FLY : REACH;
  c.bolts.forEach((b, i) => {
    const by = boltY(b, st.t);
    if (!b.box && !st.got[i] && Math.abs(st.x - b.x) < r.x && by >= st.y - r.down && by <= st.y + r.up) { st.got[i] = true; events.push('bolt'); if (b.bottle) events.push('bottle'); if (b.basket) events.push('basket'); }
  });
}
