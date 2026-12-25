// 이펙트: 알갱이·빛줄기·고리·빛 기둥·화면 번쩍임·흔들림·로봇 몸짓·배경 생명.
// createFx는 DOM·타이머가 없다(시간은 모두 dt초로 받는다). 좌표는 칸 단위, z는 높이(칸).
// world.js가 이벤트를 fxEvent로 넘기고 매 프레임 update·draw를 부른다.
// playFunny는 웃긴 실패 장면(5초)을 canvas에 따로 보여 준다.
import { drawRobot, layoutRobot, robotBounds } from './robotview.js';
import { PARTS } from './parts.js';
import { DISHES } from './dishes.js';
import { STAMPS } from './neighbors.js';

export const CAP = 400;   // 살아 있는 알갱이 상한(아이패드가 버벅이지 않게). 넘치면 오래된 것부터 뺀다
const FONT = 'Ssurround, system-ui, sans-serif';
const TAU = Math.PI * 2;

// 기기 설정 "동작 줄이기"
export function reducedMotion() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; }
}

// 색(r,g,b)
const C = {
  dust: '225,205,165', sand: '230,190,120', dirt: '150,100,60', white: '255,255,255', gold: '255,210,63', yellow: '255,235,120',
  pink: '255,120,200', cyan: '140,255,240', sky: '150,215,255', blue: '110,190,255', red: '255,80,80', orange: '255,150,40',
  fire: '255,110,30', green: '110,220,90', leaf: '80,170,60', ice: '200,245,255', rock: '160,120,85', smoke: '170,170,180',
  steam: '240,240,245', violet: '190,120,255', batter: '250,232,180', flour: '245,240,225',
};
const PARTY = [C.red, C.gold, C.sky, C.violet, C.green, C.pink];

// ── 배경 생명: 지역 ambient 종류마다 [그림, 마릿수, 속도(칸/초), 크기, 갈 수 있는 땅(없으면 아무 데나), 무리, 날기] ──
export const AMBIENT = {
  fish: { ch: '🐠', n: 2, speed: 1.1, size: 0.34, school: true, swim: true, gap: 1.4 },   // 그림 한 장에 다섯 마리. gap: 두 장이 뭉치지 않게 가로로 벌리는 칸
  cat: { ch: '🐈', n: 1, speed: 0.7, size: 0.45, tiles: '.s' },
  tumbleweed: { draw: 'weed', n: 2, speed: 1.2, size: 0.42, tiles: '.sr', roll: true },
  miniRover: { ch: '🚙', n: 1, speed: 0.6, size: 0.4, tiles: '.sr' },
  pigeon: { ch: '🕊️', n: 3, speed: 0.55, size: 0.3, fly: true, school: true, tiles: '.', right: true },   // right: 그림이 오른쪽을 본다
  duck: { ch: '🦆', n: 3, speed: 0.4, size: 0.34, tiles: 'w', float: true, right: true },               // float: 물 위에 떠 있다(발은 물속, 둘레에 물살)
  car: { ch: '🚗', n: 1, speed: 1.1, size: 0.5, road: true },   // road: 정해진 길(ambient의 path)만 오간다. 로봇 2칸 앞에서 멈춘다
  bee: { ch: '🐝', n: 3, speed: 0.8, size: 0.26, fly: true, hover: 0.55, visits: 'flowerbed' },   // hover: 늘 떠 있는 높이, visits: 이 놀거리 사이를 오간다
};

export function createFx({ rand = Math.random, reduced = false } = {}) {
  let parts = [];
  const toys = {};   // 놀거리 id → 건드린 뒤 지난 초(worlddraw가 놀거리를 움직인다)
  let shk = { p: 0, left: 0, total: 1 }, off = { x: 0, y: 0 };
  let flashes = [];
  const pz = {};     // 로봇 몸짓 타이머
  let wob = 0, moving = 0, px = null, py = null, emit = 0, clock = 0;
  let critters = [], region = null;
  const R = (a, b) => a + rand() * (b - a);
  const pick = a => a[Math.floor(rand() * a.length) % a.length];
  const N = n => (reduced ? Math.max(1, Math.round(n * 0.35)) : n);

  function add(p) {
    p.t = -(p.delay || 0);
    p.fs = `rgb(${p.c || C.white})`;
    if (p.glow || p.k === 'emoji' || p.k === 'beam' || p.k === 'pillar' || p.k === 'shot') p.over = true;
    parts.push(p);
    return p;
  }
  const trim = () => { if (parts.length > CAP) parts.splice(0, parts.length - CAP); };

  // ── 만드는 도구 ──
  // 둥글게 퍼지는 알갱이. spd: 바닥 방향 속도, up: 위로 튀는 속도(vz), g: 중력
  function dots(x, y, n, o = {}) {
    const cs = Array.isArray(o.c) ? o.c : [o.c || C.dust];
    for (let i = 0; i < N(n); i++) {
      const a = o.dir != null ? o.dir + R(-(o.cone || 0.5), o.cone || 0.5) : R(0, TAU);
      const sp = R(...(o.spd || [0.6, 1.6]));
      add({
        k: o.k || 'dot', x: x + R(-1, 1) * (o.jit || 0), y: y + R(-1, 1) * (o.jit || 0) * 0.5, z: (o.z || 0) + R(0, o.zj || 0),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5, vz: o.up ? R(...o.up) : 0, g: o.g || 0, drag: o.drag || 0,
        dur: R(...(o.life || [0.4, 0.7])), r: o.r || 0.1, c: pick(cs), a: o.a || 0.85, grow: o.grow || 1, glow: !!o.glow,
        spin: o.k === 'chip' ? R(-12, 12) : 0, rot: R(0, TAU), delay: (o.delay || 0) + R(0, o.stagger || 0), floor: o.floor, trail: o.trail, head: o.head, tail: o.tail,
      });
    }
  }
  const ring = (x, y, o = {}) => add({ k: 'ring', x, y, z: o.z || 0, r0: o.r0 || 0.3, r1: o.r1 || 1.4, dur: o.dur || 0.55, w: o.w || 0.08, c: o.c || C.dust, a: o.a || 0.85, glow: !!o.glow, delay: o.delay || 0 });
  // 그림 글자는 식당과 마을에서는 띄우지 않는다(그림으로 그린 곳이라 튄다. 다른 연출은 그대로)
  const pop = (x, y, ch, o = {}) => region && (region.grid || region.post) ? null : add({ k: 'emoji', ch, x, y, z: o.z || 0, vx: o.vx || 0, vy: o.vy || 0, size: o.size || 0.6, rise: o.rise ?? 1, dur: o.dur || 1.1, delay: o.delay || 0 });
  // 빛 줄(불꽃·속도선): 지나온 쪽으로 꼬리를 그린다
  const lines = (x, y, n, o = {}) => dots(x, y, n, { k: 'line', glow: true, life: [0.25, 0.5], spd: [3, 6], r: 0.04, ...o });
  const flash = (c, ms, a = 0.45) => { if (!reduced) flashes.push({ c, t: 0, dur: ms / 1000, a }); };
  function shake(power, ms) {
    if (reduced || power < shk.p * (shk.left / shk.total)) return;
    shk = { p: power, left: ms / 1000, total: ms / 1000 };
  }
  const poseSet = (k, v) => { if (!reduced || k === 'nudge') pz[k] = { t: 0, ...v }; };
  // 위층에서 별처럼 반짝이는 점
  const sparkle = (x, y, n, o = {}) => dots(x, y, n, { glow: true, spd: [0.3, 1.2], up: [1, 2.5], life: [0.5, 0.9], r: 0.06, z: 0.4, c: C.gold, ...o });
  const confetti = (x, y, n, o = {}) => dots(x, y, n, { k: 'chip', c: PARTY, spd: [0.5, 2.5], up: [3, 6], g: 7, life: [0.9, 1.3], r: 0.07, z: 0.5, a: 1, glow: true, ...o });
  const bubbles = (x, y, n, o = {}) => dots(x, y, n, { k: 'bubble', c: C.sky, spd: [0.1, 0.5], up: [1.2, 2.4], life: [0.6, 1.1], r: 0.07, jit: 0.25, a: 0.9, glow: true, ...o });
  // 하늘에서 터지는 불꽃 한 송이
  function burst(x, y, z, n, delay, cs = PARTY) {
    add({ k: 'dot', x, y, z, dur: 0.35, r: 1, c: cs[0], a: 0.55, glow: true, grow: 0.3, delay });   // 터지는 순간 번쩍
    lines(x, y, n, { z, c: cs, spd: [3, 5.5], up: [-3.5, 3.5], g: 2.5, life: [0.8, 1.0], drag: 1.4, delay, r: 0.055, head: true, tail: 0.11 });
    sparkle(x, y, Math.round(n / 3), { z, c: C.white, spd: [1, 2.5], up: [-1.5, 1.5], delay: delay + 0.25, life: [0.4, 0.7], r: 0.05 });
    ring(x, y, { z, r0: 0.3, r1: 2.8, dur: 0.5, c: cs[0], glow: true, w: 0.08, delay });
  }

  // ── 연출 목록: spawn(종류, {x, y, ...}) ──
  const dirOf = o => (o.dir ? Math.atan2(o.dir[1], o.dir[0]) : 0);
  const RECIPES = {
    takeoff(o) {
      ring(o.x, o.y + 0.25, { r1: 1.6, c: C.dust });
      dots(o.x, o.y + 0.25, 12, { spd: [1.2, 2.4], grow: 2.2, r: 0.12, life: [0.4, 0.7], drag: 2 });
      lines(o.x, o.y, 8, { c: C.white, z: 0.4, up: [-4, -2], spd: [0.5, 1.5], life: [0.2, 0.35], a: 0.7 });   // 아래로 내리치는 바람
      poseSet('squash', { dur: 0.3, k: -0.18 });
    },
    land(o) {
      ring(o.x, o.y + 0.25, { r1: 1.8, w: 0.1, c: C.dust });
      dots(o.x, o.y + 0.25, 16, { spd: [1.5, 3], grow: 2.4, r: 0.13, life: [0.45, 0.75], drag: 2.5 });
      dots(o.x, o.y + 0.25, 8, { c: [C.rock, C.dirt], spd: [1, 2.5], up: [2.5, 4.5], g: 14, r: 0.06, life: [0.5, 0.7], floor: true });
      shake(4, 200);
      poseSet('squash', { dur: 0.3, k: 0.28 });
    },
    jump(o) {
      ring(o.x, o.y + 0.25, { r1: 1.1 });
      dots(o.x, o.y + 0.25, 8, { spd: [1, 2], grow: 2, r: 0.1, drag: 2 });
      poseSet('squash', { dur: 0.25, k: -0.22 });
    },
    rocket(o) {
      ring(o.x, o.y + 0.25, { r1: 2, c: C.orange, glow: true, w: 0.1 });
      dots(o.x, o.y + 0.25, 16, { c: [C.fire, C.orange, C.yellow], glow: true, spd: [1.5, 3.5], up: [0, 1.5], r: 0.13, grow: 1.6, life: [0.35, 0.6], drag: 2 });
      dots(o.x, o.y + 0.25, 10, { c: C.smoke, spd: [1, 2], grow: 2.5, r: 0.14, life: [0.6, 0.9], drag: 2, a: 0.6 });
      shake(4, 180);
      poseSet('squash', { dur: 0.25, k: -0.25 });
    },
    dive(o) {
      bubbles(o.x, o.y, 18, { spd: [0.5, 2], up: [0.8, 2] });
      lines(o.x, o.y, 8, { c: C.sky, dir: dirOf(o) + Math.PI, cone: 0.35, spd: [3, 5], z: 0.3, life: [0.25, 0.4] });
    },
    dash(o) {
      lines(o.x, o.y, 10, { c: C.white, dir: dirOf(o) + Math.PI, cone: 0.25, spd: [4, 7], z: 0.35, zj: 0.5, life: [0.2, 0.35], a: 0.8 });
      dots(o.x, o.y + 0.25, 8, { dir: dirOf(o) + Math.PI, cone: 0.7, spd: [1, 2.5], grow: 2, r: 0.11, drag: 2 });
    },
    blocked(o) {
      const d = o.dir || [0, 1];
      lines(o.x + d[0] * 0.45, o.y + d[1] * 0.3, 6, { c: [C.white, C.yellow], z: 0.4, spd: [1.5, 3], up: [-1, 2], life: [0.15, 0.3] });
      ring(o.x + d[0] * 0.45, o.y + d[1] * 0.3, { r0: 0.1, r1: 0.6, dur: 0.3, c: C.white, glow: true, w: 0.05, z: 0.4 });
      poseSet('nudge', { dur: 0.25, dx: -d[0], dy: -d[1] });
      shake(2, 120);
    },
    bounceBack(o) {
      ring(o.x, o.y + 0.25, { r1: 0.9, dur: 0.4 });
      dots(o.x, o.y + 0.25, 6, { spd: [0.8, 1.6], grow: 1.8, drag: 2 });
      shake(2, 150);
    },
    noDrop(o) {
      dots(o.x, o.y + 0.25, 4, { spd: [0.3, 0.8], grow: 1.5, r: 0.08, life: [0.3, 0.4] });
      poseSet('nudge', { dur: 0.25, dx: 0, dy: 1 });
    },
    link(o) {
      ring(o.x, o.y + 0.25, { r1: 1.6, c: C.cyan, glow: true });
      sparkle(o.x, o.y, 14, { c: [C.cyan, C.white], up: [2, 4] });
    },
    grab(o) {
      const [fx, fy] = o.from || [o.x, o.y];
      for (let i = 0; i <= 7; i++) {
        const k = i / 7;
        add({ k: 'dot', x: fx + (o.x - fx) * k, y: fy + (o.y - fy) * k, z: 0.5, dur: 0.35, r: 0.09, c: C.cyan, a: 0.95, glow: true, grow: 0.5, delay: k * 0.12 });
      }
      ring(fx, fy + 0.2, { r1: 0.8, dur: 0.4, c: C.cyan, glow: true });
    },
    drop(o) { dots(o.x, o.y + 0.2, 8, { spd: [0.8, 1.6], grow: 1.8, r: 0.09, drag: 2 }); ring(o.x, o.y + 0.2, { r1: 0.8, dur: 0.35 }); },
    bat(o) {
      lines(o.x, o.y, 7, { c: C.white, dir: dirOf(o), cone: 0.4, spd: [3, 5], z: 0.4, life: [0.2, 0.35] });
      dots(o.x, o.y + 0.2, 6, { spd: [0.8, 1.6], grow: 1.8, drag: 2 });
      pop(o.x, o.y, '💨', { size: 0.45, rise: 0.4, dur: 0.6 });
    },
    deliver(o) {
      ring(o.x, o.y + 0.2, { r1: 2, dur: 0.8, c: C.gold, glow: true, w: 0.1 });
      sparkle(o.x, o.y, 18, { spd: [1, 2.5], up: [2, 4], g: 4 });
      confetti(o.x, o.y, 12);
      pop(o.x, o.y, '⭐', { size: 0.8, rise: 1.4, dur: 1.3 });
    },
    found(o) {
      ring(o.x, o.y + 0.1, { r1: 1.8, dur: 0.8, c: C.cyan, glow: true });
      sparkle(o.x, o.y, 16, { c: [C.cyan, C.white, C.sky], up: [1.5, 3.5] });
      pop(o.x, o.y - 0.3, '✨', { size: 0.7, rise: 1.2 });
    },
    box(o) {
      add({ k: 'pillar', x: o.x, y: o.y + 0.2, w: 1.1, dur: 1.4, c: C.gold, a: 0.9 });
      ring(o.x, o.y + 0.2, { r1: 2.6, dur: 0.9, c: C.gold, glow: true, w: 0.12 });
      ring(o.x, o.y + 0.2, { r1: 1.8, dur: 0.7, c: C.white, glow: true, w: 0.06, delay: 0.15 });
      lines(o.x, o.y, 14, { c: [C.gold, C.yellow, C.white], z: 0.6, spd: [5, 8], up: [-2, 3], life: [0.3, 0.5] });
      sparkle(o.x, o.y, 26, { spd: [1, 3], up: [3, 6], g: 5, life: [0.8, 1.2] });
      confetti(o.x, o.y, 16);
      pop(o.x, o.y, '🎁', { size: 1, rise: 1.6, dur: 1.4 });
      flash(C.gold, 220, 0.4);
      shake(8, 300);
    },
    lamp(o) {
      ring(o.x, o.y + 0.1, { r0: 0.4, r1: o.on ? 3 : 0.8, dur: o.on ? 0.6 : 0.35, c: '255,240,170', glow: true, w: 0.07 });
      if (o.on) sparkle(o.x, o.y, 12, { c: ['255,240,170', C.white], spd: [1.5, 3], up: [0.5, 2] });
    },
    funny(o) {   // 집게로 뒤집다가 음식이 천장까지 휙(음식은 kitchendraw.js가 그린다), 0.33초에 천장에 철퍼덕
      lines(o.x, o.y, 10, { c: [C.white, C.yellow], up: [4, 7], spd: [0.3, 1], z: 0.5, life: [0.25, 0.4] });
      ring(o.x, o.y, { r1: 1.1, dur: 0.35, c: C.white, glow: true, z: 0.3 });
      dots(o.x, o.y, 8, { c: [C.batter, C.white], spd: [0.6, 1.8], up: [-1, 0.5], g: 5, z: 2.2, r: 0.06, life: [0.5, 0.8], delay: 0.33 });
      shake(5, 220);
    },
    plated(o) {
      ring(o.x, o.y, { r1: 1, dur: 0.45, c: C.gold, glow: true, w: 0.06 });
      sparkle(o.x, o.y, 10);
    },
    // 식당의 기구: 재료 넣기, 조리 시작, 뒤집기, 젓기, 다 됨, 수수께끼 펑, 모자람
    put(o) {
      dots(o.x, o.y, 9, { c: [C.white, C.batter], spd: [0.5, 1.4], up: [1.5, 2.8], g: 9, r: 0.05, z: 0.4, life: [0.35, 0.55] });
      ring(o.x, o.y, { r1: 0.9, dur: 0.35, c: C.gold, glow: true, z: 0.3 });
    },
    cook(o) {   // 불이 확(팬·냄비), 빛이 번쩍(믹서·오븐)
      if (o.tool === 'mixer') { ring(o.x, o.y, { r1: 1.1, dur: 0.4, c: C.sky, glow: true, z: 0.5 }); lines(o.x, o.y, 12, { c: [C.white, C.sky, C.pink], z: 0.6, spd: [2, 4], up: [0, 3], life: [0.25, 0.45] }); return; }
      ring(o.x, o.y + 0.2, { r1: 1.3, dur: 0.45, c: C.orange, glow: true, w: 0.1 });
      dots(o.x, o.y + 0.2, 18, { c: [C.fire, C.orange, C.yellow], glow: true, spd: [0.8, 2.2], up: [1, 3.2], r: 0.1, grow: 0.3, life: [0.35, 0.65], drag: 1.5 });
      lines(o.x, o.y, 8, { c: [C.yellow, C.white], z: 0.3, spd: [1.5, 3.5], up: [1, 4], life: [0.25, 0.45] });
    },
    flip(o) {
      lines(o.x, o.y, 9, { c: [C.white, C.gold], up: [3, 5], spd: [0.3, 1.2], z: 0.5, life: [0.2, 0.4] });
      sparkle(o.x, o.y, 10, { z: 1, delay: 0.15 });
    },
    stir(o) {
      ring(o.x, o.y, { r0: 0.1, r1: 0.7, dur: 0.4, c: C.sky, glow: true, w: 0.06, z: 0.4 });
      dots(o.x, o.y, 9, { c: [C.sky, C.white, C.orange], spd: [0.4, 1.2], up: [1.8, 3], g: 9, r: 0.045, z: 0.5, life: [0.4, 0.6] });
    },
    ready(o) {
      ring(o.x, o.y, { r1: 1.6, dur: 0.55, c: C.gold, glow: true, w: 0.1, z: 0.3 });
      ring(o.x, o.y, { r1: 1.1, dur: 0.5, c: C.white, glow: true, w: 0.05, z: 0.3, delay: 0.12 });
      sparkle(o.x, o.y, 20, { c: [C.gold, C.white, C.yellow], spd: [0.8, 2.2], up: [2, 4] });
    },
    mystery(o) {   // 보랏빛 연기가 펑
      dots(o.x, o.y, 22, { c: [C.violet, '150,90,220', '220,180,255'], spd: [0.6, 2], up: [0.6, 2.4], drag: 1.8, grow: 2.6, r: 0.16, z: 0.4, a: 0.8, life: [0.7, 1.1] });
      ring(o.x, o.y, { r1: 1.7, dur: 0.5, c: C.violet, glow: true, w: 0.1, z: 0.4 });
      sparkle(o.x, o.y, 12, { c: [C.violet, C.pink, C.white], spd: [1, 2.4], up: [1.5, 3.5] });
      shake(4, 200);
    },
    short(o) { ring(o.x, o.y, { r1: 0.8, dur: 0.35, c: C.white, glow: true, w: 0.05, z: 0.3 }); dots(o.x, o.y, 5, { c: C.steam, spd: [0.3, 0.8], up: [0.5, 1.2], grow: 2, r: 0.07, z: 0.4, life: [0.35, 0.55] }); },
    // 이건 제 것이 아니에요(고개 젓기는 kitchendraw.js), 먹보 통이 꿀꺽(0.34초 뒤 삼킨다)
    no(o) { ring(o.x, o.y, { r1: 0.8, dur: 0.4, c: C.white, w: 0.05, z: 0.5 }); },
    gulp(o) {
      dots(o.x, o.y, 9, { c: [C.white, C.cyan], spd: [0.5, 1.4], up: [1.2, 2.6], g: 8, r: 0.05, z: 0.4, life: [0.35, 0.55], delay: 0.34 });
      ring(o.x, o.y, { r1: 1, dur: 0.4, c: C.cyan, glow: true, z: 0.3, delay: 0.34 });
      sparkle(o.x, o.y, 8, { c: [C.cyan, C.white], delay: 0.7, life: [0.4, 0.6] });
    },
    // 천이 휙 걷히며 새 선반과 기구가 나온다. list: unveil()
    unveil(o) {
      for (const { x, y, delay } of o.list || [{ x: o.x - 0.5, y: o.y - 0.5, delay: 0 }]) {
        const X = x + 0.5, Y = y + 0.5, d = delay + 0.16;
        ring(X, Y, { r1: 1.5, dur: 0.45, c: C.gold, glow: true, w: 0.09, delay: d });
        lines(X, Y, 9, { c: [C.white, C.gold, C.sky], z: 0.4, spd: [1.5, 3.5], up: [1, 4], life: [0.25, 0.4], delay: d });
        sparkle(X, Y, 8, { spd: [0.6, 1.8], up: [1.5, 3], life: [0.35, 0.5], delay: d });
      }
    },
    // 식당: 재료 꺼내기(선반에서 로봇에게 휙), 돌려보내기, 바꾸기, 손이 꽉 차 고개 젓기
    take(o) {
      const [fx, fy] = o.from || [o.x, o.y];
      for (let i = 0; i <= 6; i++) { const q = i / 6; add({ k: 'dot', x: fx + (o.x - fx) * q, y: fy + (o.y - fy) * q, z: 0.4 + Math.sin(q * Math.PI) * 0.4, dur: 0.35, r: 0.09, c: C.gold, a: 0.95, glow: true, grow: 0.5, delay: q * 0.14 }); }
      ring(fx, fy, { r1: 0.9, dur: 0.4, c: C.gold, glow: true });
      sparkle(fx, fy, 6);
    },
    putback(o) { ring(o.x, o.y, { r1: 0.9, dur: 0.4, c: C.white, glow: true }); dots(o.x, o.y + 0.2, 6, { spd: [0.6, 1.2], grow: 1.8, r: 0.08, drag: 2 }); },
    swap(o) { RECIPES.take(o); },
    refuse(o) { dots(o.x, o.y + 0.25, 3, { spd: [0.3, 0.7], grow: 1.5, r: 0.07, life: [0.3, 0.4] }); poseSet('nudge', { dur: 0.35, dx: 1, dy: 0 }); },
    // 손님이 앉는다
    guest(o) { ring(o.x, o.y + 0.2, { r1: 1.2, dur: 0.5, c: C.white, glow: true, w: 0.06 }); sparkle(o.x, o.y, 8, { c: [C.sky, C.white] }); },
    // 음식을 드린다: 폭죽(주문과 똑같은 음식만 받는다)
    serve(o) {
      for (const [dx, d, cs] of [[-0.8, 0, [C.gold, C.red, C.white]], [0.8, 0.14, [C.sky, C.green, C.white]]]) {
        lines(o.x + dx, o.y, 12, { z: 1.1, c: cs, spd: [2, 3.6], up: [-1.5, 3], g: 3, life: [0.45, 0.7], delay: d, r: 0.05, head: true });
        ring(o.x + dx, o.y, { z: 1.1, r0: 0.1, r1: 1.2, dur: 0.4, c: cs[0], glow: true, delay: d });
      }
      confetti(o.x, o.y, 22, { life: [0.8, 1.2] });
    },
    // 새 음식(또는 다시 설명하는 음식)의 이름: 접시 그림 + 이름표 1.8초(생물 사진틀과 같은 자리 고르기)
    dish(o) {
      if (o.name) add({ k: 'frame', dish: o.dish, x: o.x, y: o.y, w: 1.7, h: 1.45, up: 1.15, name: o.name, above: true, dur: 1.8, delay: 0.08 });   // 노바 말풍선이 뜬 다음에 자리를 고르게 잠깐 뒤에
      sparkle(o.x, o.y, o.name ? 14 : 4, { z: 1, c: [C.gold, C.white, C.yellow], life: [0.5, 0.8] });
    },
    // 마을: 택배 집기(선반에서 로봇에게 휙), 드리기(뚜껑이 튀는 때에 맞춰), 다른 집, 새 택배, 깜짝 사건
    pick(o) { RECIPES.take(o); },
    give(o) {
      ring(o.x, o.y + 0.3, { r1: 1.2, dur: 0.5, c: C.white, glow: true, w: 0.06 });
      lines(o.x, o.y, 12, { delay: 0.35, z: 0.4, c: [C.gold, C.white, C.pink], spd: [1.6, 3.2], up: [1, 4], g: 4, life: [0.4, 0.7], head: true });
      confetti(o.x, o.y, 18, { delay: 0.4, life: [0.7, 1.05] });
    },
    wrong(o) { ring(o.x, o.y + 0.3, { r1: 0.8, dur: 0.4, c: C.white, w: 0.05, a: 0.6 }); },
    parcels(o) { for (const u of [-1, 0, 1]) { ring(o.x + u, o.y + 0.2, { r1: 0.9, dur: 0.5, c: C.gold, glow: true, delay: (u + 1) * 0.14 }); sparkle(o.x + u, o.y, 8, { delay: (u + 1) * 0.14 }); } },
    event(o) {
      ring(o.x, o.y + 0.2, { r1: o.state === 'done' ? 1.8 : 1.2, dur: 0.6, c: o.state === 'done' ? C.pink : C.yellow, glow: true });
      sparkle(o.x, o.y, o.state === 'done' ? 18 : 8, { c: o.state === 'done' ? [C.pink, C.white, C.gold] : [C.yellow, C.white] });
      if (o.state === 'done') confetti(o.x, o.y, 14);
    },
    // 받은 우표: 화면 가운데에 쾅. 두 장이 잇달아 오면 앞 것이 끝난 다음에
    stamp(o) {
      const last = parts.filter(p => p.k === 'stamp').at(-1), delay = last ? Math.max(0, last.dur - last.t) : 0;
      add({ k: 'stamp', stamp: o.stamp, name: o.name, x: o.x, y: o.y, dur: 1.6, delay, tilt: R(-0.09, 0.09) });
      if (!delay) shake(5, 260);
    },
    tooHeavy(o) {
      pop(o.x, o.y, '💦', { size: 0.5, rise: 0.8, dur: 0.8 });
      dots(o.x, o.y, 5, { c: C.sky, spd: [0.8, 1.5], up: [2, 3], g: 10, r: 0.05, z: 0.9, life: [0.4, 0.6], glow: true });
      shake(3, 150);
    },
    push(o) { dots(o.x, o.y + 0.3, 8, { spd: [0.6, 1.4], grow: 2, r: 0.1, drag: 2, life: [0.35, 0.55] }); },
    dig(o) {
      dots(o.x, o.y, 16, { c: [C.dirt, C.rock], spd: [1, 2.5], up: [3, 5], g: 12, r: 0.08, life: [0.5, 0.8], floor: true });
      dots(o.x, o.y + 0.2, 8, { c: C.dirt, spd: [1, 2], grow: 2, r: 0.12, drag: 2, a: 0.6 });
      pop(o.x, o.y - 0.1, '🔴', { size: 0.55, rise: 1, dur: 0.9 });
      shake(3, 150);
    },
    goal(o) {
      sparkle(o.x, o.y, 12, { up: [2, 3.5] });
      ring(o.x, o.y + 0.2, { r1: 1.2, dur: 0.5, c: C.gold, glow: true, w: 0.05 });
    },
    complete(o) {   // 미션 완료: 불꽃 세 송이 + 쏟아지는 꽃가루 + 큰 고리
      flash(C.white, 260, 0.55);
      shake(6, 300);
      ring(o.x, o.y + 0.2, { r1: 4, dur: 1, c: C.gold, glow: true, w: 0.16 });
      ring(o.x, o.y + 0.2, { r1: 3, dur: 0.8, c: C.white, glow: true, w: 0.08, delay: 0.2 });
      lines(o.x, o.y, 18, { c: [C.gold, C.white], z: 0.8, spd: [6, 9], up: [-1, 4], life: [0.35, 0.55] });
      burst(o.x - 2.4, o.y - 0.3, 1.8, 34, 0, [C.red, C.gold, C.white]);
      burst(o.x + 2.4, o.y - 0.5, 2, 34, 0.2, [C.sky, C.violet, C.white]);
      burst(o.x, o.y - 0.6, 2.4, 38, 0.4, [C.gold, C.green, C.pink]);
      for (let i = 0; i < N(60); i++) {   // 위에서 쏟아지는 꽃가루
        add({ k: 'chip', x: o.x + R(-4.5, 4.5), y: o.y + R(-2.5, 1), z: R(3, 5), vx: R(-0.6, 0.6), vy: 0, vz: R(-2, 0), g: 3, drag: 0.5,
          dur: R(1.0, 1.3), r: R(0.06, 0.1), c: pick(PARTY), a: 1, glow: true, spin: R(-10, 10), rot: R(0, TAU), delay: R(0, 0.15) });
      }
      pop(o.x, o.y, '🏆', { size: 1.2, rise: 2, dur: 1.45 });
    },
    // 팔 도구
    tool(o) {
      const [tx, ty] = o.to || [o.x + (o.dir ? o.dir[0] : 1) * 1.2, o.y + (o.dir ? o.dir[1] : 0) * 1.2];
      const ang = Math.atan2(ty - o.y, tx - o.x);
      if (o.part === 'laser') {
        add({ k: 'beam', x1: o.x, y1: o.y, x2: tx, y2: ty, dur: 0.42, c: '255,60,140', w: 0.13 });
        add({ k: 'dot', x: o.x + Math.cos(ang) * 0.35, y: o.y + Math.sin(ang) * 0.35, z: 0.45, dur: 0.25, r: 0.3, c: '255,140,200', a: 0.9, glow: true, grow: 0.3 });
        lines(tx, ty, 12, { c: ['255,80,160', C.white, C.yellow], z: 0.35, spd: [2, 4.5], up: [-1, 3], g: 6, life: [0.25, 0.45] });
        ring(tx, ty, { r0: 0.1, r1: 0.9, dur: 0.35, c: '255,120,190', glow: true, w: 0.06, z: 0.3 });
      } else if (o.part === 'water') {
        add({ k: 'beam', x1: o.x, y1: o.y, x2: tx, y2: ty, dur: 0.5, c: '90,180,255', w: 0.17, water: true });
        const d = Math.hypot(tx - o.x, ty - o.y);
        for (let i = 0; i < N(10); i++) {   // 물줄기에서 흩날리는 물방울
          const k = R(0.15, 1), x = o.x + (tx - o.x) * k, y = o.y + (ty - o.y) * k;
          add({ k: 'dot', x, y, z: 0.35, vx: R(-0.5, 0.5), vy: R(-0.3, 0.3), vz: R(0.5, 2), g: 8, dur: R(0.35, 0.5), r: 0.05, c: C.sky, a: 0.9, glow: true, delay: k * 0.08 * d / 3 });
        }
        dots(tx, ty, 14, { c: [C.sky, C.white, C.blue], spd: [1, 2.5], up: [2, 4], g: 10, r: 0.06, z: 0.3, life: [0.4, 0.6], glow: true });
        ring(tx, ty, { r1: 1, dur: 0.45, c: C.sky, glow: true, w: 0.05 });
      } else if (o.part === 'drill') {
        dots(tx, ty, 10, { c: C.rock, spd: [1, 2.2], grow: 2.2, r: 0.12, drag: 2, life: [0.4, 0.7] });
        dots(tx, ty, 8, { c: [C.rock, C.dirt], spd: [1, 2.5], up: [2, 4], g: 12, r: 0.06, z: 0.3, life: [0.4, 0.6], floor: true });
        lines(tx, ty, 6, { c: [C.yellow, C.white], z: 0.35, spd: [2, 4], life: [0.15, 0.3] });
        shake(3, 200);
      } else if (o.part === 'rocketgun') {
        add({ k: 'shot', x1: o.x, y1: o.y, x2: tx, y2: ty, dur: 0.3 });
        for (let i = 0; i < N(6); i++) {   // 로켓 뒤 연기
          const k = i / 6;
          add({ k: 'dot', x: o.x + (tx - o.x) * k, y: o.y + (ty - o.y) * k, z: 0.35 + Math.sin(k * Math.PI) * 0.4, dur: 0.5, r: 0.1, c: C.smoke, a: 0.55, grow: 2.2, delay: k * 0.3 });
        }
        add({ k: 'dot', x: o.x + Math.cos(ang) * 0.35, y: o.y + Math.sin(ang) * 0.35, z: 0.4, dur: 0.2, r: 0.28, c: C.orange, a: 0.9, glow: true, grow: 0.4 });
      } else if (o.part === 'flipper') {
        lines(o.x + Math.cos(ang) * 0.5, o.y + Math.sin(ang) * 0.4, 6, { c: C.white, dir: ang - 1.2, cone: 0.3, spd: [3, 5], z: 0.4, life: [0.15, 0.3] });
      } else if (o.part === 'ladle') {
        dots(o.x + Math.cos(ang) * 0.5, o.y + Math.sin(ang) * 0.4, 6, { c: '240,220,170', spd: [0.2, 0.6], up: [0.5, 1.5], g: 8, z: 0.5, r: 0.06, life: [0.4, 0.6] });
      } else {
        ring(o.x + Math.cos(ang) * 0.6, o.y + Math.sin(ang) * 0.45, { r0: 0.1, r1: 0.5, dur: 0.3, c: C.cyan, glow: true, w: 0.05, z: 0.4 });
      }
    },
    // 도구가 연 칸
    open(o) {
      const d = o.by === 'rocketgun' ? 0.3 : 0;
      if (o.tile === 'i' || o.tile === 'I') {
        dots(o.x, o.y, o.tile === 'I' ? 20 : 14, { k: 'chip', c: [C.ice, C.white, '170,230,255'], spd: [1, 3], up: [2, 5], g: 10, r: 0.09, z: 0.4, life: [0.6, 0.9], glow: true, delay: d, floor: true });
        dots(o.x, o.y, 6, { c: C.steam, spd: [0.1, 0.5], up: [0.6, 1.2], grow: 2.6, r: 0.12, z: 0.4, life: [0.7, 1], a: 0.5, delay: d });
      } else if (o.tile === 'b') {
        dots(o.x, o.y, 18, { k: 'chip', c: [C.rock, C.dirt, '120,90,70'], spd: [1.5, 3.5], up: [3, 6], g: 12, r: 0.11, z: 0.4, life: [0.6, 0.9], delay: d, floor: true });
        dots(o.x, o.y + 0.2, 12, { c: C.dust, spd: [1, 2.5], grow: 2.6, r: 0.15, drag: 2, life: [0.6, 0.9], delay: d });
        shake(6, 260);
      } else if (o.tile === 'v') {
        dots(o.x, o.y, 14, { k: 'chip', c: [C.leaf, C.green], spd: [0.5, 2], up: [2, 4], g: 5, drag: 1, r: 0.08, z: 0.4, life: [0.8, 1.1], delay: d });
      } else if (o.tile === 'x') {
        bubbles(o.x, o.y, 10, { delay: d });
        dots(o.x, o.y, 8, { c: [C.sky, C.white], spd: [1, 2], up: [2, 3], g: 10, r: 0.05, glow: true, life: [0.4, 0.6], delay: d });
        pop(o.x, o.y, '🫧', { size: 0.5, rise: 1, dur: 0.8, delay: d });
      } else dots(o.x, o.y, 12, { k: 'chip', c: '200,200,200', spd: [1, 2.5], up: [2, 4], g: 10, r: 0.08, z: 0.4, delay: d });
      ring(o.x, o.y + 0.2, { r1: 1.1, dur: 0.45, c: o.tile === 'v' ? C.green : C.white, glow: true, w: 0.05, delay: d });
    },
    // 로켓포 불꽃놀이: 작은 로켓이 날아간 뒤(0.3초) 터진다
    firework(o) {
      burst(o.x, o.y, 1.5, 48, 0.3);
      add({ k: 'dot', x: o.x, y: o.y, z: 1.5, dur: 0.25, r: 0.6, c: C.white, a: 0.9, glow: true, grow: 0.2, delay: 0.3 });
      flash('255,240,210', 140, 0.18);
    },
    toy(o) {
      if (o.id) toys[o.id] = 0;
      (TOY_FX[o.kind] || TOY_FX.generic)(o, api);
      // 도구마다 다른 반응: 조명은 놀람, 물대포는 물보라, 레이저는 지지직, 드릴은 먼지
      if (o.by === 'lamp') { if (!pop(o.x, o.y - 0.3, '❗', { size: 0.5, rise: 0.8, dur: 0.8 })) sparkle(o.x, o.y - 0.3, 8, { c: [C.yellow, C.white] }); }
      else if (o.by === 'water') dots(o.x, o.y, 8, { c: [C.sky, C.white], spd: [1, 2], up: [2, 3.5], g: 10, r: 0.05, z: 0.3, glow: true, life: [0.4, 0.6] });
      else if (o.by === 'laser') lines(o.x, o.y, 6, { c: ['255,80,160', C.yellow], z: 0.4, spd: [1, 2.5], up: [1, 3], life: [0.2, 0.35] });
      else if (o.by === 'drill') dots(o.x, o.y + 0.2, 6, { spd: [0.8, 1.6], grow: 2, drag: 2 });
    },
    fun(o) { (FUN_FX[o.kind] || FUN_FX.generic)(o, api); },
    // 생물 촬영: 하얀 모서리 사진틀이 좁아지다 찰칵, 이름(name)이 있으면 1.8초 뜬다. follow: 틀이 따라갈 생물({x, y})
    photo(o) {
      add({ k: 'frame', x: o.x, y: o.y, w: o.w || 1, h: o.h || 1, up: o.up || 0, follow: o.follow, name: o.name, above: o.above, dur: o.name ? 1.8 : 0.9 });
      sparkle(o.x, o.y - (o.up || 0), 12, { c: [C.white, C.sky, C.gold], spd: [0.8, 2], up: [1, 2.5], delay: SNAP, life: [0.5, 0.8] });
    },
    // 대왕오징어 먹물: 뭉게뭉게 퍼지는 보랏빛 구름(깊은 바다가 어두워서 까맣게는 안 보인다)
    ink(o) {
      dots(o.x, o.y, 18, { c: ['92,66,150', '66,44,118', '40,26,84'], spd: [0.2, 1.2], up: [-0.2, 0.7], drag: 1.6, grow: 3.2, r: 0.2, jit: 0.3, z: 0.5, a: 0.7, life: [1, 1.4] });
      bubbles(o.x, o.y, 6);
    },
    bubble(o) { bubbles(o.x, o.y, o.n || 7, { z: o.z || 0.3, spd: [0.05, 0.3], up: [0.8, 1.8] }); },
    // 웃긴 장면용: 솟는 모래 한 줌, 털어 내는 모래, 뽀글 거품
    sandJet(o) { dots(o.x, o.y, 1, { k: rand() < 0.5 ? 'chip' : 'dot', c: o.c || C.sand, spd: [0.3, 1.2], up: [5, 8.5], g: 9, r: 0.08, a: 1, life: [0.9, 1.3], floor: true }); },
    sandShed(o) { dots(o.x, o.y, 2, { c: o.c || C.sand, spd: [2, 3.5], up: [1, 2.5], g: 10, r: 0.06, z: o.z || 0, life: [0.4, 0.6], floor: true }); },
    burble(o) { bubbles(o.x, o.y, 2, { spd: [0.1, 0.4], up: [1.5, 2.5], z: o.z || 0.1 }); },
  };

  // 놀거리·즐길거리 반응이 쓰는 도구 묶음
  const api = { dots, ring, pop, lines, sparkle, confetti, bubbles, shake, poseSet, add, R, C, N, PARTY, dirOf, pick };

  // 로켓 불꽃·잠수 거품·대시 흙먼지 꼬리
  function trail(dt, s) {
    const moved = px != null && (s.x !== px || s.y !== py);
    let kind = null, rate = 0;
    if (s.air && s.air.kind === 'rocket') { kind = 'fire'; rate = 70; }
    else if (s.boost > 0 && moved) { kind = s.ab && s.ab.move === 'screw' ? 'bubble' : 'dust'; rate = 40; }
    if (!kind) { emit = 0; return; }
    emit += dt * (reduced ? rate * 0.35 : rate);
    for (; emit >= 1; emit--) {
      if (kind === 'fire') {
        add({ k: 'dot', x: s.x + R(-0.12, 0.12), y: s.y + 0.25, z: Math.max(0, s.alt * 0.8 - 0.05), vx: R(-0.3, 0.3), vy: 0, vz: R(-2, -0.5),
          dur: R(0.3, 0.45), r: R(0.1, 0.17), c: pick([C.fire, C.orange, C.yellow]), a: 0.95, glow: true, grow: 0.4, trail: 'fire' });
      } else if (kind === 'bubble') {
        add({ k: 'bubble', x: s.x + R(-0.2, 0.2), y: s.y + R(-0.1, 0.2), z: R(0.1, 0.5), vx: 0, vy: 0, vz: R(0.6, 1.4), dur: R(0.5, 0.8), r: R(0.04, 0.08), c: C.sky, a: 0.9, glow: true, trail: 'bubble' });
      } else {
        add({ k: 'dot', x: s.x - (s.x - px) * 2 + R(-0.15, 0.15), y: s.y + 0.25, z: 0, vx: 0, vy: 0, vz: 0, dur: 0.5, r: 0.1, c: C.dust, a: 0.7, grow: 2, trail: 'dust' });
      }
    }
  }

  // ── 배경 생명 ──
  function setRegion(r) {
    region = r;
    critters = [];
    for (const a of (r && r.ambient) || []) {
      const spec = AMBIENT[a.kind], area = (r.areas || []).find(z => z.id === a.area);
      if (!spec || !area) continue;
      if (spec.road) { critters.push({ kind: a.kind, area: a.area, spec, box: area, path: a.path, x: a.path[0], y: a.path[2], z: 0, v: 0, wait: 0, face: 1, ph: 0, k: 1, a: 1, gone: false }); continue; }
      let lead = null;
      for (let i = 0; i < spec.n; i++) {
        let [x, y] = spot(spec, area), ox = R(-0.7, 0.7);
        if (spec.gap && lead) { ox = (i % 2 ? 1 : -1) * R(spec.gap, spec.gap + 0.3); x = lead.x + ox; y = lead.y; }
        const c = { kind: a.kind, area: a.area, spec, box: area, x, y, z: spec.swim ? 0.3 : 0, tx: x, ty: y, wait: R(0, 1.5), flee: 0, fvx: 0, fvy: 0, face: rand() < 0.5 ? -1 : 1, ph: R(0, TAU), lead: spec.school ? lead : null, ox, oy: R(-0.5, 0.5), k: spec.gap && lead ? 0.72 : 1 };   // k: 크기 배율
        const nap = r.naps && r.naps[a.kind];   // 자리를 정해 잠든 것
        if (nap) { [c.x, c.y] = nap; c.nap = true; }
        if (spec.school && !lead) lead = c;
        critters.push(c);
      }
    }
  }
  // 물건 둘레를 따지고 발 자리 순서로 그리는 지역(식당·마을)
  const tidy = () => !!region && !!(region.grid || region.post);
  // (x, y)에 설 수 있나. 벽 윗면이 북쪽 칸으로 조금 올라오니까 몸 둘레까지 본다(선반 위에 올라앉아 보이지 않게)
  function fits(spec, x, y) {
    const on = (u, v) => { const t = (region.map[Math.floor(v)] || '')[Math.floor(u)]; return !!t && spec.tiles.includes(t); };
    if (spec.float) return [-0.5, 0.5].every(d => on(x + d, y - 0.3) && on(x + d, y + 0.3));   // 물가와 다리에서 떨어져서
    return tidy() ? [-0.2, 0.2].every(d => on(x + d, y) && on(x + d, y + 0.34)) : on(x, y);
  }
  // 구역 안에서 그 생물이 설 수 있는 자리
  function spot(spec, a) {
    const stops = spec.visits ? (region.toys || []).filter(o => o.kind === spec.visits && o.x >= a.x && o.x < a.x + a.w && o.y >= a.y && o.y < a.y + a.h) : [];
    if (stops.length) { const o = pick(stops); return [o.x + 0.5 + R(-0.35, 0.35), o.y + 0.6 + R(-0.1, 0.3)]; }
    for (let k = 0; k < (spec.float ? 200 : 12); k++) {   // 물은 좁아서 더 찾아본다
      const m = 0.5 + (spec.gap || 0) * 1.3, x = a.x + R(m, a.w - m), y = a.y + R(0.5, a.h - 0.5);
      if (!spec.tiles) return [x, y];
      if (fits(spec, x, y)) return [x, y];
    }
    return [a.x + a.w / 2, a.y + a.h / 2];
  }
  // 차: 길 위를 천천히 오간다. 앞에 로봇이나 상자가 있으면 2칸 앞에서 부드럽게 멈춘다. 잠깐 기다려도 안 비키면 돌아가고,
  // 뒤도 막혔으면 스르르 사라졌다가 빈 쪽 길 끝에서 다시 나온다(로봇과 겹친 채 서 있거나 갇히지 않게). 로봇은 밀지 않는다
  function drive(c, dt, s) {
    const [x0, x1] = c.path, half = 0.65, things = [];
    if (s) for (const o of [s.alt > 1 ? null : { x: s.x, y: s.y }, ...(s.items || []).filter(i => i.type === 'crate' && !(s.carrying || []).includes(i)).map(i => ({ x: i.x + 0.5, y: i.y + 0.5 }))]) if (o && Math.abs(o.y - c.y) <= 1.2) things.push(o.x);
    if (c.gone) {
      c.a = Math.max(0, c.a - dt * 3); c.moving = false;
      if (c.a) return;
      const [x, face, clear] = [[x0, 1], [x1, -1]].map(([x, f]) => [x, f, Math.min(99, ...things.map(o => Math.abs(o - x)))]).sort((p, q) => q[2] - p[2])[0];
      if (clear > half + 2.5) Object.assign(c, { x, face, v: 0, wait: 0, gone: false });
      return;
    }
    c.a = Math.min(1, c.a + dt * 3);
    const far = f => (f > 0 ? x1 - c.x : c.x - x0), gap = f => Math.min(far(f), ...things.filter(o => (o - c.x) * f > 0).map(o => (o - c.x) * f - half - 2));   // 그쪽으로 더 갈 수 있는 거리
    const room = gap(c.face);
    c.v += (Math.max(0, Math.min(c.spec.speed, room * 1.6)) - c.v) * Math.min(1, dt * 8);
    if (room < 0.02) c.v = 0;
    c.x += c.face * Math.min(c.v * dt, Math.max(0, room));
    c.moving = c.v > 0.05; c.ph += dt * c.v * 5;
    if (room >= 0.06) { c.wait = 0; return; }
    const near = Math.min(99, ...things.map(o => Math.abs(o - c.x)));
    if ((c.wait += dt) < (near < half + 1 ? 0.4 : far(c.face) < 0.06 ? 1.6 : 3)) return;   // 바짝 붙으면 바로, 길 끝에서는 조금, 앞이 막혔으면 3초
    c.wait = c.v = 0;
    if (gap(-c.face) > 1) c.face = -c.face; else c.gone = true;
  }
  function moveCritter(c, dt, s) {
    const sp = c.spec;
    if (sp.road) { drive(c, dt, s); return; }
    if (c.nap) { c.ph += dt * 1.8; return; }   // 새근새근
    c.ph += dt * (2 + sp.speed * 3);
    if (s && c.flee <= 0 && Math.hypot(c.x - s.x, c.y - s.y) < 1.6 && s.alt < 2) {
      // 로봇이 다가오면 반대쪽으로 후다닥(새는 날아오른다)
      const d = Math.hypot(c.x - s.x, c.y - s.y) || 1, v = Math.max(3.5, sp.speed * 3);
      c.fvx = (c.x - s.x) / d * v; c.fvy = (c.y - s.y) / d * v;
      if (Math.abs(c.fvx) + Math.abs(c.fvy) < 0.1) c.fvx = v;
      c.flee = 0.8;
    }
    let vx = 0, vy = 0;
    if (c.flee > 0) {
      c.flee -= dt; vx = c.fvx; vy = c.fvy;
      if (sp.fly) c.z = Math.min(1.6, c.z + dt * 4);
      if (c.flee <= 0) { [c.tx, c.ty] = spot(sp, c.box); c.wait = 0; }
    } else {
      const up = sp.fly && sp.tiles && tidy() && !fits(sp, c.x, c.y) ? 0.9 : 0;   // 지붕이나 물 위에는 내려앉지 않는다
      if (sp.fly) c.z = Math.max(sp.hover || 0, up, c.z - dt * 1.2);
      let tx = c.tx, ty = c.ty;
      if (c.lead) { tx = c.lead.x + c.ox; ty = c.lead.y + c.oy; }
      const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
      if (!c.lead && d < 0.1) {
        if ((c.wait -= dt) <= 0) { [c.tx, c.ty] = spot(sp, c.box); c.wait = R(0.4, 2); }
      } else if (d > 0.05) {
        const v = Math.min(d / dt, sp.speed * (up ? 4 : c.lead ? Math.min(2, 0.6 + d) : 1));
        vx = dx / d * v; vy = dy / d * v;
      }
    }
    const ox = c.x, oy = c.y, free = () => fits(sp, c.x, c.y);
    c.x += vx * dt; c.y += vy * dt;
    if (tidy() && sp.tiles && !(sp.fly && c.z > 0.3) && !free()) {   // 식당·마을: 벽을 넘지 않는다. 벽을 따라 미끄러지거나, 막히면 다른 곳으로
      c.x = ox; if (!free()) { c.x = ox + vx * dt; c.y = oy; if (!free()) c.x = ox; }
      if (c.flee <= 0) { [c.tx, c.ty] = spot(sp, c.box); c.wait = 0; }
    }
    if (Math.abs(vx) > 0.05) c.face = vx > 0 ? 1 : -1;
    const b = c.box, nx = c.x, ny = c.y;
    c.x = Math.max(b.x + 0.2, Math.min(b.x + b.w - 0.2, c.x));
    c.y = Math.max(b.y + 0.2, Math.min(b.y + b.h - 0.2, c.y));
    // 구역 끝에 몰리면 벽을 따라 옆으로 달아난다
    if (c.flee > 0 && nx !== c.x) { c.fvy = (c.fvy >= 0 ? 1 : -1) * Math.max(Math.abs(c.fvy), Math.abs(c.fvx)); c.fvx = 0; }
    if (c.flee > 0 && ny !== c.y) { c.fvx = (c.fvx >= 0 ? 1 : -1) * Math.max(Math.abs(c.fvx), Math.abs(c.fvy)); c.fvy = 0; }
    c.moving = Math.hypot(vx, vy) > 0.05;
    c.roll = (c.roll || 0) + Math.hypot(vx, vy) * dt / (sp.size * 0.5) * c.face;   // 구르는 것: 간 거리만큼 돈다
  }

  // ── 매 프레임 ──
  function update(dt, s) {
    clock += dt;
    for (const p of parts) {
      p.t += dt;
      if (p.t < 0) continue;
      if (p.swirl) { p.ang += p.av * dt; p.rad += (p.dr || 0) * dt; p.x = p.cx + Math.cos(p.ang) * p.rad; p.y = p.cy + Math.sin(p.ang) * p.rad * 0.4; }
      if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
      p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
      if (p.vz != null) {
        if (p.g) p.vz -= p.g * dt;
        p.z = (p.z || 0) + p.vz * dt;
        if (p.z < 0) { if (p.floor) { p.z = 0; p.vz = 0; p.vx *= 0.5; p.vy *= 0.5; } else p.z = Math.max(p.z, -0.3); }
      }
      if (p.spin) p.rot += p.spin * dt;
    }
    parts = parts.filter(p => p.t < p.dur);
    for (const f of flashes) f.t += dt;
    flashes = flashes.filter(f => f.t < f.dur);
    for (const id in toys) if ((toys[id] += dt) > 1.5) delete toys[id];
    for (const k in pz) if ((pz[k].t += dt) >= pz[k].dur) delete pz[k];
    if (shk.left > 0) {
      shk.left = Math.max(0, shk.left - dt);
      const m = shk.p * (shk.left / shk.total);
      off = shk.left > 0 ? { x: (rand() * 2 - 1) * m, y: (rand() * 2 - 1) * m } : { x: 0, y: 0 };
    } else off = { x: 0, y: 0 };
    if (s) {
      trail(dt, s);
      // 땅에서 움직이면 몸을 살짝 흔든다. 움직이는 조각(바퀴·무한궤도·프로펠러)이 있는 이동 파츠는 조각이 대신 움직인다
      const sp = px == null || !dt ? 0 : Math.hypot(s.x - px, s.y - py) / dt;
      const mv = s.ab && s.ab.move && PARTS[s.ab.move], bare = !(mv && mv.pieces);
      moving += ((bare && sp > 0.3 && !s.air && s.alt === 0 ? 1 : 0) - moving) * Math.min(1, dt * 10);
      wob += dt * (6 + Math.min(sp, 6) * 2);
      px = s.x; py = s.y;
    }
    for (const c of critters) moveCritter(c, dt, s);
    trim();
  }

  // 로봇 몸짓(칸·라디안·배율): 막힘 튕김, 공중제비, 착지 찌그러짐, 바람에 솟음, 물살에 휩쓸림, 징검다리 깡충
  function pose() {
    const o = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
    const P = k => pz[k] && pz[k].t / pz[k].dur;
    if (pz.nudge) { const p = P('nudge'), a = Math.sin(p * TAU) * (1 - p) * 0.14; o.dx += pz.nudge.dx * a; o.dy += pz.nudge.dy * a; }
    if (pz.spin) { const p = P('spin'), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); o.rot += -TAU * e * (pz.spin.dir || 1); }
    if (pz.squash) { const p = P('squash'), q = pz.squash.k * (1 - p) * Math.cos(p * Math.PI * 1.5); o.sy *= 1 - q; o.sx *= 1 + q * 0.6; }
    if (pz.lift) { const p = P('lift'); o.dy -= Math.sin(p * Math.PI) * 0.7; o.rot += Math.sin(p * TAU * 2) * 0.08; }
    if (pz.sway) { const p = P('sway'); o.dx += Math.sin(p * Math.PI) * 0.6 * pz.sway.dir; o.rot += Math.sin(p * TAU * 1.5) * 0.15; }
    if (pz.hop) { const p = P('hop'); o.dy -= Math.abs(Math.sin(p * TAU)) * 0.35; }
    if (!reduced && moving > 0.01) { o.rot += Math.sin(wob) * 0.05 * moving; o.dy -= Math.abs(Math.sin(wob)) * 0.03 * moving; }
    return o;
  }

  // ── 그리기 ──
  // cam: {ox, oy, Z, w, h} — 화면 x = 칸 x × Z + ox. layer 'under'(어둠·물빛 아래) | 'over'(빛나는 것, 맨 위)
  function draw(ctx, cam, layer = 'over') {
    const { Z, ox, oy, w, h } = cam;
    const sx = x => x * Z + ox, sy = y => y * Z + oy;
    ctx.save();
    try {
      if (layer === 'under') {
        if (region && region.medium === 'water') snow(ctx, cam);
        for (const c of critters) if (!onFloor(c)) drawCritter(ctx, c, sx(c.x), sy(c.y), Z, w, h, cam);
        for (const p of parts) if (!p.over && p.t >= 0) drawPart(ctx, p, sx, sy, Z, false);
      } else {
        for (const p of parts) if (p.over && !p.glow && p.t >= 0) drawPart(ctx, p, sx, sy, Z, false);
        // 빛 알갱이 밑에 어두운 테두리를 먼저 깐다: 밝은 바닥(주방 타일·얼음·잔디)에서도 반짝이가 보이게
        for (const p of parts) if (p.glow && p.t >= 0) drawPart(ctx, p, sx, sy, Z, true);
        ctx.globalCompositeOperation = 'lighter';   // 빛은 더해서 어두운 화면에서 환하게
        for (const p of parts) if (p.glow && p.t >= 0) drawPart(ctx, p, sx, sy, Z, false);
        ctx.globalCompositeOperation = 'source-over';
        const frames = parts.filter(p => p.k === 'frame' && p.t >= 0), tags = [];
        for (const p of frames) (p.dish ? drawPlate : drawFrame)(ctx, p, sx, sy, cam, reduced);
        for (const p of frames) if (p.name && p.t >= SNAP) drawTag(ctx, p, sx, sy, cam, tags);   // 이름표는 틀 위에, 먼저 놓인 이름표를 피해
        for (const p of parts) if (p.k === 'stamp' && p.t >= 0) drawSlam(ctx, p, cam, reduced);
        for (const f of flashes) {
          ctx.globalAlpha = f.a * (1 - f.t / f.dur);
          ctx.fillStyle = `rgb(${f.c})`;
          ctx.fillRect(0, 0, w, h);
        }
      }
    } finally {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  // 식당·마을의 땅에 있는 배경 생명은 물건·로봇과 함께 발 자리 순서로 그린다: [발 y(칸) + 0.3, 그리기]. 0.3은 로봇 줄 세우기(s.y + 0.55 = 발 + 0.3)와 같은 기준
  const onFloor = c => tidy() && !(c.spec.fly && (region.grid || c.z > 0.3)) && !c.spec.swim;
  function grounded(ctx, cam) {
    return critters.filter(onFloor).map(c => [c.y + c.spec.size * 0.4 + 0.3, () => {
      try { drawCritter(ctx, c, c.x * cam.Z + cam.ox, c.y * cam.Z + cam.oy, cam.Z, cam.w, cam.h, cam); } catch (err) { console.error(err); }
    }]);
  }

  // 물속에 떠다니는 작은 알갱이(화면 기준, 시간으로만 움직인다)
  function snow(ctx, cam) {
    ctx.fillStyle = 'rgb(200,230,255)';
    for (let i = 0; i < 36; i++) {
      const hx = (Math.sin(i * 91.7) * 0.5 + 0.5), hy = (Math.sin(i * 47.3 + 1) * 0.5 + 0.5);
      const x = ((hx * cam.w + cam.ox * 0.3 + Math.sin(clock * 0.4 + i) * 20) % cam.w + cam.w) % cam.w;
      const y = ((hy * cam.h - clock * (8 + (i % 5) * 4) + cam.oy * 0.3) % cam.h + cam.h) % cam.h;
      ctx.globalAlpha = 0.25 + (i % 4) * 0.1;
      ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 3), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return {
    spawn(kind, o = {}) { const f = RECIPES[kind]; if (f) { f(o); trim(); } },
    update, draw, grounded, pose, shake, setRegion, toys,
    flash: (c, ms, a) => flash(c, ms, a),
    count: () => parts.length,
    list: () => parts,
    critters: () => critters,
    offset: () => off,
    kinds: () => Object.keys(RECIPES),
  };
}

// 연출 종류 이름(테스트용. createFx의 RECIPES와 같아야 한다 — fx.test.js가 확인)
export const KINDS = ['takeoff', 'land', 'jump', 'rocket', 'dive', 'dash', 'blocked', 'bounceBack', 'noDrop', 'link', 'grab', 'drop', 'bat',
  'deliver', 'found', 'box', 'lamp', 'funny', 'plated', 'tooHeavy', 'push', 'dig', 'goal', 'complete', 'tool', 'open', 'firework',
  'toy', 'fun', 'sandJet', 'sandShed', 'burble', 'photo', 'ink', 'bubble', 'take', 'putback', 'swap', 'refuse', 'guest', 'serve', 'dish',
  'put', 'cook', 'flip', 'stir', 'ready', 'mystery', 'short', 'no', 'gulp', 'unveil',
  'pick', 'give', 'wrong', 'parcels', 'event', 'stamp'];

const SHADE = 'rgb(25,15,5)';   // 빛 알갱이 밑 테두리 색

// ── 알갱이 하나 그리기 ── sh: 밑 테두리 단계(어두운 색, 조금 크게, 빔·글자·기둥은 건너뜀)
function drawPart(ctx, p, sx, sy, Z, sh) {
  const f = Math.min(1, p.t / p.dur);
  const ex = sh ? Math.max(1.5, Z * 0.022) : 0, am = sh ? 0.55 : 1, col = sh ? SHADE : p.fs;
  const x = sx(p.x), y = sy(p.y) - (p.z || 0) * Z + ex * 0.5;
  switch (p.k) {
    case 'dot': {
      const r = Z * p.r * (1 + (p.grow - 1) * f);
      if (r <= 0.2) return;
      ctx.globalAlpha = am * p.a * (p.glow || p.grow === 1 ? (f < 0.6 ? 1 : (1 - f) / 0.4) : 1 - f);   // 흙먼지(커지는 것)는 처음부터 옅어진다
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, r + ex, 0, TAU); ctx.fill();
      break;
    }
    case 'chip': {   // 돌·얼음 조각, 꽃가루, 잎: 빙글빙글 도는 네모
      ctx.globalAlpha = am * p.a * (f < 0.7 ? 1 : (1 - f) / 0.3);
      ctx.fillStyle = col;
      const s = Z * p.r;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 1.7) * 0.6 + 0.4 || 0.1);
      ctx.fillRect(-s - ex, -s * 0.6 - ex, s * 2 + ex * 2, s * 1.2 + ex * 2);
      ctx.restore();
      break;
    }
    case 'bubble': {
      ctx.globalAlpha = am * p.a * (f < 0.8 ? 1 : (1 - f) / 0.2);
      const r = Z * p.r * (1 + f * 0.5), wx = x + Math.sin(p.t * 9 + p.rot) * Z * 0.04;
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, r * 0.3) + ex * 2;
      ctx.beginPath(); ctx.arc(wx, y, r, 0, TAU); ctx.stroke();
      if (sh) break;
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.beginPath(); ctx.arc(wx - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); ctx.fill();
      break;
    }
    case 'line': {   // 불꽃·속도선: 지나온 쪽으로 꼬리
      ctx.globalAlpha = am * p.a * (f < 0.5 ? 1 : (1 - f) / 0.5);
      const k = p.tail || 0.06, tx = x - (p.vx || 0) * Z * k, ty = y - ((p.vy || 0) - (p.vz || 0)) * Z * k;
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, Z * p.r) + ex * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      if (p.head && !sh) { ctx.fillStyle = 'rgb(255,255,255)'; ctx.beginPath(); ctx.arc(x, y, Z * p.r * 0.8, 0, TAU); ctx.fill(); }   // 불꽃 머리
      break;
    }
    case 'ring': {
      ctx.globalAlpha = am * p.a * (1 - f);
      const e = 1 - (1 - f) * (1 - f), r = Z * (p.r0 + (p.r1 - p.r0) * e);
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, Z * p.w * (1 - f * 0.7)) + ex * 2;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, TAU); ctx.stroke();
      break;
    }
    case 'beam': {   // 빛줄기·물줄기: 굵은 바깥 빛 + 하얀 심, 끝이 번쩍
      if (sh) break;
      const a = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
      const x1 = sx(p.x1), y1 = sy(p.y1) - Z * 0.35, x2 = sx(p.x2), y2 = sy(p.y2) - Z * 0.3;
      const wob = 1 + Math.sin(p.t * 60) * 0.15;
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.fs;
      ctx.globalAlpha = a * 0.35; ctx.lineWidth = Z * p.w * 3.6 * wob;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = a * 0.85; ctx.lineWidth = Z * p.w * 1.8;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgb(255,255,255)'; ctx.globalAlpha = a; ctx.lineWidth = Z * p.w * 0.6;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const g = ctx.createRadialGradient(x2, y2, 0, x2, y2, Z * 0.5 * wob);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.4, `rgba(${p.c},${a * 0.7})`); g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x2, y2, Z * 0.5 * wob, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'shot': {   // 작은 로켓: 끝 점까지 포물선으로 날아간다
      if (sh) break;
      const xx = sx(p.x1 + (p.x2 - p.x1) * f), yy = sy(p.y1 + (p.y2 - p.y1) * f) - Z * (0.35 + Math.sin(f * Math.PI) * 0.4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgb(255,176,46)'; ctx.beginPath(); ctx.arc(xx, yy, Z * 0.12, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgb(255,255,255)'; ctx.beginPath(); ctx.arc(xx, yy, Z * 0.06, 0, TAU); ctx.fill();
      break;
    }
    case 'emoji': {   // 그림 글자가 솟아오르며 사라진다
      if (sh) break;
      ctx.globalAlpha = f < 0.7 ? 1 : (1 - f) / 0.3;
      const s = Z * p.size * (f < 0.15 ? 0.5 + f / 0.3 : 1);
      ctx.font = `${Math.round(s)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fillText(p.ch, x, y - Z * (0.4 + f * p.rise));
      break;
    }
    case 'toast': {   // 튀어 오른 식빵 한 장
      if (sh) break;
      const r = Z * p.r;
      ctx.globalAlpha = f < 0.8 ? 1 : (1 - f) / 0.2;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot);
      for (const [c, k] of [['rgb(150,84,30)', 1], ['rgb(240,190,110)', 0.78]]) {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(-r * 0.45 * k, -r * 0.5 * k, r * 0.55 * k, 0, TAU); ctx.arc(r * 0.45 * k, -r * 0.5 * k, r * 0.55 * k, 0, TAU); ctx.rect(-r * 0.85 * k, -r * 0.5 * k, r * 1.7 * k, r * 1.4 * k); ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'flower': {   // 꽃 한 송이: 꽃잎 다섯 장
      if (sh) break;
      const r = Z * p.r;
      ctx.globalAlpha = f < 0.7 ? 1 : (1 - f) / 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot);
      ctx.fillStyle = `rgb(${p.c})`;
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5, u = Math.cos(a) * r * 0.62, w = Math.sin(a) * r * 0.62; ctx.moveTo(u + r * 0.45, w); ctx.arc(u, w, r * 0.45, 0, TAU); } ctx.fill();
      ctx.fillStyle = 'rgb(255,205,50)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    case 'pillar': {   // 상자 빛 기둥: 땅에서 화면 위까지
      if (sh) break;
      const a = p.a * (f < 0.15 ? f / 0.15 : f > 0.6 ? (1 - f) / 0.4 : 1);
      const wd = Z * p.w * (f < 0.15 ? f / 0.15 : 1 - f * 0.4);
      const g = ctx.createLinearGradient(x - wd, 0, x + wd, 0);
      g.addColorStop(0, `rgba(${p.c},0)`); g.addColorStop(0.35, `rgba(${p.c},${a * 0.6})`); g.addColorStop(0.5, `rgba(255,255,240,${a})`);
      g.addColorStop(0.65, `rgba(${p.c},${a * 0.6})`); g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g; ctx.fillRect(x - wd, 0, wd * 2, y);
      const b = ctx.createRadialGradient(x, y, 0, x, y, wd * 1.4);
      b.addColorStop(0, `rgba(255,255,230,${a})`); b.addColorStop(1, `rgba(${p.c},0)`);
      ctx.fillStyle = b; ctx.beginPath(); ctx.ellipse(x, y, wd * 1.4, wd * 0.6, 0, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
  }
  ctx.globalAlpha = 1;
}

// 생물 사진틀: SNAP초 동안 좁아지다가 번쩍, 조금 머물다 사라진다. 이름표는 틀 곁에 크게.
// 화면 밖으로 나가지 않게 틀은 자르고(cam.bottom: 세로 화면은 조종 띠 위까지) 이름표는 tagSpot이 자리를 고른다
const SNAP = 0.24;
// 틀의 가운데와 반쪽 크기. 생물이 화면에 걸쳐 있으면 보이는 부분만 감싼다
function frameBox(p, sx, sy, { Z, w, h, bottom }) {
  const at = p.follow || p, span = (c, half, end) => { const a = Math.max(6, Math.min(end - 70, c - half)), b = Math.min(end - 6, Math.max(70, c + half)); return [(a + b) / 2, (b - a) / 2]; };
  const [cx, hw] = span(sx(at.x), (p.w / 2 + 0.16) * Z, w), [cy, hh] = span(sy(at.y - p.up), (p.h / 2 + 0.16) * Z, bottom || h);
  return { cx, cy, hw, hh };
}
const frameFade = p => { const gone = p.name ? 1.5 : 0.7; return p.t < gone ? 1 : Math.max(0, 1 - (p.t - gone) / (p.dur - gone)); };
function drawFrame(ctx, p, sx, sy, cam, reduced) {
  const { Z, w, h } = cam, t = p.t, { cx, cy, hw, hh } = frameBox(p, sx, sy, cam);
  const e = Math.min(1, t / SNAP), open = 1 + (1 - e) * (1 - e) * 1.1, a = frameFade(p);
  if (t >= SNAP) {   // 섬광: 틀 안은 환하게, 화면은 살짝(동작 줄이기면 틀 안만 아주 약하게)
    const f = 1 - (t - SNAP) / 0.26;
    if (f > 0) {
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.globalAlpha = f * f * (reduced ? 0.2 : 0.75); ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
      if (!reduced) { ctx.globalAlpha = f * f * 0.22; ctx.fillRect(0, 0, w, h); }
    }
  }
  const X = hw * open, Y = hh * open, L = Math.min(X, Y) * 0.42;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [c, lw] of [['rgb(8,20,38)', 0.085], ['rgb(255,255,255)', 0.05]]) {
    ctx.globalAlpha = a * (lw > 0.06 ? 0.5 : 1); ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, Z * lw);
    ctx.beginPath();
    for (const i of [-1, 1]) for (const j of [-1, 1]) { ctx.moveTo(cx + i * (X - L), cy + j * Y); ctx.lineTo(cx + i * X, cy + j * Y); ctx.lineTo(cx + i * X, cy + j * (Y - L)); }
    ctx.stroke();
  }
}

// 새 음식: 큰 접시가 통 튀어나와 햇살을 두르고 떠 있다(그리기는 cam.dish = kitchendraw.js drawDish)
// 먹는 손님 위가 단추나 노바 말풍선에 가리면 그 둘레에서 가장 덜 가리는 곳에 뜬다(한 번만 고른다)
function plateSpot(p, sx, sy, { Z, w, h, bottom }) {
  const cost = ([dx, dy]) => {
    const x = sx(p.x + dx), y = sy(p.y + dy - p.up), a = [x - p.w / 2 * Z, y - p.h / 2 * Z, x + p.w / 2 * Z, y + p.h / 2 * Z];
    const cover = (x0, y0, x1, y1) => Math.max(0, Math.min(a[2], x1) - Math.max(a[0], x0)) * Math.max(0, Math.min(a[3], y1) - Math.max(a[1], y0)) / (p.w * p.h * Z * Z);
    return (1 - cover(6, 6, w - 6, (bottom || h) - 6)) * 3 + p.ui.rects.reduce((n, r) => n + cover(...r) * 3, 0) + Math.hypot(dx, dy) * 0.12;
  };
  const [dx, dy] = [[0, 0], [-1.9, 0.2], [1.9, 0.2], [0, 2.4], [-1.9, 1.5], [1.9, 1.5]].map(o => [o, cost(o)]).sort((a, b) => a[1] - b[1])[0][0];
  return { x: p.x + dx, y: p.y + dy };
}
function drawPlate(ctx, p, sx, sy, cam, reduced) {
  if (!p.ui) p.ui = cam.ui ? cam.ui() : { top: 6, rects: [] };
  if (!p.follow) p.follow = plateSpot(p, sx, sy, cam);
  const { cx, cy, hw, hh } = frameBox(p, sx, sy, cam), q = Math.min(1, p.t / SNAP), pop = q < 1 ? q * (1 + 0.5 * Math.sin(q * Math.PI)) : 1, R = Math.max(hw, hh) * 1.15 * pop;
  if (R < 1) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = frameFade(p) * 0.9;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, 'rgba(255,246,190,1)'); g.addColorStop(0.55, 'rgba(255,214,90,0.75)'); g.addColorStop(1, 'rgba(255,190,40,0)');
  ctx.fillStyle = g;
  ctx.save();
  ctx.rotate(reduced ? 0 : p.t * 0.6);
  ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r = i % 2 ? R : R * 0.7; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = frameFade(p);
  if (cam.dish) cam.dish(ctx, p.dish, 0, 0, hw * 1.65 * pop);
  ctx.restore();
}

// 이름표 자리(가운데 x, y) 고르기. box: 사진틀 {cx, cy, hw, hh}, tw·th: 이름표 반쪽 크기, area: { w, top, bottom } 놓을 수 있는 범위,
// avoid: 피할 네모 [[x0, y0, x1, y1, 무게]](단추·조이스틱, 로봇, 먼저 놓인 이름표), above: 위쪽을 먼저 볼까(로봇 반대쪽), last: 지난 프레임 자리.
// 틀 위·아래(안 되면 틀 안쪽 끝)와, 거기서 피할 네모의 왼쪽·오른쪽으로 비킨 자리 가운데 가장 덜 가리는 곳
export function tagSpot({ cx, cy, hw, hh }, tw, th, { w, top, bottom }, avoid, above, last) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), X = x => clamp(x, tw + 6, w - tw - 6), Y = y => clamp(y, top + th, bottom - 6 - th);
  const over = (x, y, [x0, y0, x1, y1]) => Math.max(0, Math.min(x + tw, x1) - Math.max(x - tw, x0)) * Math.max(0, Math.min(y + th, y1) - Math.max(y - th, y0)) / (4 * tw * th);
  const cost = (x, y) => {
    let c = 0;
    for (const r of avoid) { const o = over(x, y, r); if (o > 0) c += (0.5 + o) * r[4]; }
    c += over(x, y, [cx - hw, cy - hh, cx + hw, cy + hh]);   // 생물도 되도록 안 가린다
    const far = Math.max(0, Math.abs(x - cx) - hw * 0.5) / tw, off = Math.max(0, Math.abs(y - cy) - hh - th * 1.4) / th;
    return c + far * 0.4 + (far > 1 ? 1 : 0) + off * 0.4;   // 틀에서 멀어지지 않게
  };
  const up = cy - hh - th * 1.35, down = cy + hh + th * 1.35, gap = 5;
  const ys = [up, down, cy + hh - th * 1.2, cy - hh + th * 1.2].map(Y);
  const xs = [cx, ...avoid.flatMap(r => [r[0] - tw - gap, r[2] + tw + gap])].map(X);
  let best = null;
  ys.forEach((y, i) => { for (const x of xs) { const c = cost(x, y) + (i > 1 ? 0.1 : (i === 0) === !!above ? 0 : 0.05); if (!best || c < best.c) best = { x, y, c, dx: x - cx, row: i }; } });
  if (last) {   // 거의 비슷하면 지난 자리를 지켜 이름이 튀지 않게
    const x = X(cx + last.dx), y = ys[last.row], c = cost(x, y);
    if (c <= best.c + 0.35) return { ...last, x, y };
  }
  return best;
}
// 쾅 찍히는 우표: 크게 내려와 찍히고(0.16초), 살짝 눌렸다가 빛이 한 번 쓸고 지나간 뒤 스러진다
export const HIT = 0.16;
function drawSlam(ctx, p, cam, reduced) {
  if (!cam.stamp) return;
  const top = cam.ui ? cam.ui().top : 0, H = cam.bottom || cam.h, turned = !p.box || p.box.W !== cam.w || p.box.H !== H, b = turned ? (p.box = { ...cam.slam(cam.w, H, top), W: cam.w, H }) : p.box, q = Math.min(1, p.t / HIT), after = p.t - HIT;
  const k = reduced ? 1 : q < 1 ? 2.3 - 1.3 * q * q : 1 - 0.07 * Math.exp(-after * 9) * Math.cos(after * 26);
  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.25 + q) * Math.min(1, (p.dur - p.t) / 0.25);
  if (after > 0) {   // 찍힌 자리에서 퍼지는 빛
    const r = b.w * (0.62 + 0.5 * Math.min(1, after / 0.35)), a = ctx.globalAlpha;
    ctx.globalAlpha = a * Math.max(0, 1 - after / 0.45); ctx.strokeStyle = 'rgb(255,214,70)'; ctx.lineWidth = b.w * 0.05;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.stroke();
    ctx.globalAlpha = a;
  }
  ctx.translate(b.x, b.y); ctx.scale(k, k);
  const m = ctx.getTransform(), dpr = Math.hypot(m.a, m.b) / k;
  cam.stamp(ctx, p.stamp, 0, 0, b.w, { on: true, tilt: p.tilt, now: after - 0.05, size: b.w * dpr });
  ctx.restore();
}
function drawTag(ctx, p, sx, sy, cam, tags) {
  const { Z, w, h } = cam, box = frameBox(p, sx, sy, cam);
  const q = Math.min(1, (p.t - SNAP) / 0.22), pop = q < 1 ? 1 + 0.35 * Math.sin(q * Math.PI) * (1 - q) - (1 - q) ** 3 : 1;   // 통통 튀며 나온다
  const size = Math.max(26, Math.min(64, Z * 0.36));
  ctx.font = `${Math.round(size)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(p.name).width / 2 + size * 0.6, th = size * 0.82;
  const ui = p.ui || (p.ui = cam.ui ? cam.ui() : { top: Math.min(70, h * 0.2), rects: [] });   // 단추·목표 알약 자리(사진 한 장에 한 번만 잰다)
  const avoid = [...ui.rects.map(r => [...r, 6]), ...tags.map(r => [...r, 4])];
  if (cam.robot) avoid.push([...cam.robot, 3]);
  const s = p.spot = tagSpot(box, tw, th, { w, top: ui.top, bottom: cam.bottom || h }, avoid, p.above, p.spot);
  tags.push([s.x - tw, s.y - th, s.x + tw, s.y + th]);
  ctx.save();
  ctx.translate(s.x, s.y); ctx.scale(pop, pop);
  ctx.globalAlpha = frameFade(p);
  ctx.fillStyle = 'rgba(6,18,38,0.86)'; ctx.strokeStyle = 'rgb(120,235,255)'; ctx.lineWidth = Math.max(2.5, size * 0.07);
  ctx.beginPath(); ctx.moveTo(-tw + th, -th); ctx.arcTo(tw, -th, tw, th, th); ctx.arcTo(tw, th, -tw, th, th); ctx.arcTo(-tw, th, -tw, -th, th); ctx.arcTo(-tw, -th, tw, -th, th); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgb(255,255,255)'; ctx.fillText(p.name, 0, size * 0.04);
  ctx.restore();
}

// 배경 생명 하나(화면 밖이면 건너뛴다)
// cam.art: 지역 그림이 있으면 kind 이름의 그림({img, w: 폭(칸)})으로 그린다(cam.sized로 알맞게 줄인 사본)
function drawCritter(ctx, c, x, y, Z, w, h, cam) {
  if (x < -Z || y < -Z || x > w + Z || y > h + Z) return;
  const sp = c.spec, s = Z * sp.size * c.k, bob = Math.sin(c.ph) * Z * (sp.swim ? 0.06 : sp.fly && c.z > 0 ? 0.08 : 0.02);
  const yy = y - c.z * Z * 0.8 - (sp.swim ? Z * 0.25 : 0) + bob;
  const art = cam && cam.art && cam.art[c.kind];
  const seen = c.a ?? 1;   // 차가 스르르 사라지고 나타날 때
  if (seen <= 0) return;
  if (!art && cam && cam.quiet) return;   // 마을: 그림이 없으면 그림 글자로 대신하지 않는다
  if (sp.float) {   // 물살 두 겹
    ctx.strokeStyle = 'rgb(240,255,255)'; ctx.lineWidth = Math.max(1.5, Z * 0.025);
    for (const q of [0, 0.5]) { const p = (c.ph * 0.12 + q) % 1; ctx.globalAlpha = 0.6 * (1 - p); ctx.beginPath(); ctx.ellipse(x, y + s * 0.34, Z * (0.24 + 0.16 * p), Z * (0.07 + 0.06 * p), 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 0.25; ctx.fillStyle = 'rgb(0,50,80)'; ctx.beginPath(); ctx.ellipse(x, y + s * 0.38, Z * 0.24, Z * 0.06, 0, 0, TAU); ctx.fill();
  } else if (!sp.swim) {
    ctx.globalAlpha = 0.3 * seen; ctx.fillStyle = 'rgb(0,0,0)';
    const rw = art ? art.w * Z * 0.42 : s * 0.4;
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.35, rw, s * 0.12, 0, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = (sp.swim ? 0.85 : 1) * seen;
  ctx.save();
  ctx.translate(x, yy);
  if (art) {
    // 그림: 바닥(y + s×0.4)에 맞춰 세운다. 구르는 것(roll)은 가운데를 축으로 돌고, 나머지는 가는 쪽을 본다(그림은 왼쪽을 봄)
    const iw = art.w * Z * c.k, ih = iw * art.img.height / art.img.width, img = cam.sized ? cam.sized(art.img, iw * 2) : art.img;
    if (sp.roll) {
      ctx.translate(0, s * 0.4 - ih / 2);
      ctx.rotate(c.roll || 0);
      ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    } else {
      if (c.nap) { ctx.translate(0, s * 0.4); ctx.scale(1, 1 + 0.035 * Math.sin(c.ph)); ctx.translate(0, -s * 0.4); }   // 숨 쉴 때마다 배가 오르내린다
      if (c.face > 0 !== !!sp.right) ctx.scale(-1, 1);
      const hop = c.moving && !sp.float ? -Math.abs(Math.sin(c.ph * 1.5)) * s * (sp.road ? 0.02 : 0.05) : 0;
      ctx.drawImage(img, -iw / 2, s * 0.4 - ih + hop, iw, ih);
    }
  } else if (sp.draw === 'weed') {   // 회전초: 굴러가는 갈색 덤불
    ctx.rotate(c.x * 2);
    ctx.strokeStyle = 'rgb(190,140,80)'; ctx.lineWidth = Math.max(1.5, s * 0.08);
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * (0.2 + i * 0.07), i * 0.7, 0, TAU); ctx.stroke(); }
  } else {
    if (c.face > 0) ctx.scale(-1, 1);   // 그림 글자는 왼쪽을 본다
    ctx.font = `${Math.round(s)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgb(255,255,255)';
    ctx.fillText(sp.ch, 0, c.moving && !sp.swim && !sp.fly ? -Math.abs(Math.sin(c.ph)) * s * 0.12 : 0);
  }
  ctx.restore();
  if (c.nap) for (let i = 0; i < 2; i++) {   // 잠꼬대 z
    const q = (c.ph * 0.16 + i * 0.5) % 1, k = Z * (0.13 + q * 0.12);
    ctx.globalAlpha = Math.sin(q * Math.PI);
    ctx.font = `${Math.round(k)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, k * 0.22); ctx.strokeStyle = 'rgba(40,16,24,0.8)'; ctx.fillStyle = 'rgb(255,255,255)';
    const zx = x + Z * (0.18 + q * 0.2), zy = y - Z * (0.42 + q * 0.4);
    ctx.strokeText('z', zx, zy); ctx.fillText('z', zx, zy);
  }
  ctx.globalAlpha = 1;
}

// ── 놀거리 반응(종류마다 다르게) ── o: {x, y(놀거리 가운데), by, state, dir}, f: 만드는 도구 묶음
export const TOY_FX = {
  jelly(o, f) {   // 튕기는 해파리: 분홍 고리 두 번 + 반짝
    f.ring(o.x, o.y, { r1: 1.3, dur: 0.5, c: f.C.pink, glow: true, z: 0.4 });
    f.ring(o.x, o.y, { r1: 1.6, dur: 0.5, c: f.C.pink, glow: true, z: 0.4, delay: 0.2 });
    f.sparkle(o.x, o.y, 10, { c: [f.C.pink, f.C.white], up: [2, 3.5] });
  },
  crab(o, f) {    // 숨는 게: 모래가 확
    f.dots(o.x, o.y + 0.2, 12, { c: f.C.sand, spd: [1, 2], grow: 2.2, r: 0.11, drag: 2, life: [0.5, 0.8] });
    f.dots(o.x, o.y, 5, { c: f.C.sand, spd: [0.5, 1.5], up: [2, 3], g: 10, r: 0.05, life: [0.4, 0.6] });
  },
  bubbler(o, f) { // 방울 뿜는 조개: 방울 기둥
    f.bubbles(o.x, o.y, 16, { spd: [0.05, 0.3], up: [1.8, 3], stagger: 0.4, life: [0.6, 0.9], r: 0.08 });
  },
  fishes(o, f) {  // 물고기 떼: 사방으로 휙 흩어짐
    f.dots(o.x, o.y, 10, { k: 'chip', c: [f.C.sky, '200,230,255', f.C.gold], spd: [3, 5], drag: 1.5, r: 0.09, z: 0.4, life: [0.5, 0.8], glow: true });
    f.bubbles(o.x, o.y, 5);
  },
  toaster(o, f) { // 튀어 오르는 토스터: 빵이 휙 + 부스러기
    for (const i of [-1, 1]) f.add({ k: 'toast', x: o.x + i * 0.1, y: o.y, z: 0.55, vx: i * 0.35, vy: 0, vz: 4.6 + i * 0.3, g: 9, dur: 1, r: 0.17, c: f.C.gold, a: 1, rot: i * 0.1, spin: i * 1.6 });
    f.dots(o.x, o.y, 8, { c: '200,150,80', spd: [0.5, 1.5], up: [3, 4.5], g: 10, r: 0.05, z: 0.5, life: [0.5, 0.8], floor: true });
    f.ring(o.x, o.y, { r1: 0.8, dur: 0.3, c: f.C.white, glow: true, z: 0.5 });
  },
  dishes(o, f) {  // 쌓인 접시: 쨍그랑 별빛
    f.lines(o.x, o.y, 8, { c: [f.C.white, '200,230,255'], z: 0.5, spd: [2, 3.5], up: [-1, 2], life: [0.15, 0.3] });
    f.sparkle(o.x, o.y, 6, { c: f.C.white, spd: [0.5, 1], up: [1, 2] });
  },
  cat(o, f) {     // 낮잠 자던 고양이: 기분 좋은 금빛이 살랑살랑
    f.ring(o.x, o.y + 0.2, { r1: 0.8, dur: 0.6, c: f.C.gold, w: 0.05 });
    f.dots(o.x, o.y, 7, { c: [f.C.pink, f.C.gold], spd: [0.1, 0.4], up: [0.8, 1.5], r: 0.06, z: 0.6, life: [0.7, 1.1], stagger: 0.4 });
  },
  rollingRock(o, f) {   // 굴러가는 돌: 지나간 자리에 흙먼지
    for (let i = 0; i < 6; i++) f.dots(o.x + i * 0.08, o.y + 0.25, 2, { spd: [0.2, 0.6], grow: 2.2, r: 0.1, drag: 2, delay: i * 0.08, c: f.C.dust });
    f.dots(o.x, o.y, 4, { c: f.C.rock, spd: [0.5, 1.2], up: [1.5, 2.5], g: 10, r: 0.05, floor: true });
  },
  dustDevil(o, f) {     // 먼지 회오리: 빙글빙글 솟는 먼지
    for (let i = 0; i < f.N(18); i++) {
      f.add({ k: 'dot', swirl: true, cx: o.x, cy: o.y, ang: f.R(0, TAU), rad: f.R(0.2, 0.5), av: f.R(7, 10), dr: 0.5, x: o.x, y: o.y, z: f.R(0, 0.4), vz: f.R(1, 2.2),
        dur: f.R(0.7, 1.1), r: f.R(0.07, 0.12), c: f.C.sand, a: 0.8, grow: 1.6 });
    }
  },
  oldProbe(o, f) {      // 옛 탐사선: 지지직 전기 + 깜빡
    f.lines(o.x, o.y, 10, { c: [f.C.yellow, f.C.sky], z: 0.5, spd: [1.5, 3], up: [-2, 2], life: [0.1, 0.25], stagger: 0.4 });
    f.ring(o.x, o.y, { r1: 1, dur: 0.4, c: f.C.sky, glow: true, z: 0.5 });
    f.ring(o.x, o.y, { r1: 1, dur: 0.4, c: f.C.sky, glow: true, z: 0.5, delay: 0.3 });
  },
  geyser(o, f) {        // 솟는 간헐천: 높은 물기둥
    f.dots(o.x, o.y, 24, { c: [f.C.white, f.C.sky, f.C.steam], spd: [0.1, 0.6], up: [5, 8], g: 9, r: 0.09, z: 0.2, life: [1.0, 1.25], glow: true, stagger: 0.2 });
    f.dots(o.x, o.y, 8, { c: f.C.steam, spd: [0.3, 1], grow: 3, r: 0.12, z: 0.2, life: [0.8, 1.1], a: 0.5 });
    f.ring(o.x, o.y + 0.2, { r1: 1.5, dur: 0.6, c: f.C.white });
  },
  fountain(o, f) {      // 분수: 우산처럼 퍼지는 물줄기
    f.dots(o.x, o.y, 28, { c: [f.C.sky, f.C.white, f.C.blue], spd: [1, 1.7], up: [3.5, 4.5], g: 9, r: 0.07, z: 0.5, life: [0.8, 1.0], glow: true });
    f.dots(o.x, o.y, 8, { c: [f.C.white, f.C.sky], spd: [0, 0.2], up: [5, 6], g: 9, r: 0.08, z: 0.5, life: [0.9, 1.1], glow: true, stagger: 0.2 });
    f.ring(o.x, o.y + 0.2, { r1: 1.4, dur: 0.7, c: f.C.sky, glow: true, delay: 0.3 });
  },
  flowerbed(o, f) {     // 꽃밭: 꽃잎이 날리고, 물을 주면 활짝
    const bloom = o.state === 'bloom';
    f.dots(o.x, o.y, bloom ? 22 : 10, { k: 'chip', c: bloom ? [f.C.pink, f.C.gold, '255,170,220', f.C.white] : [f.C.green, f.C.leaf], spd: [0.5, 1.8], up: [2, 4], g: 4, drag: 1, r: 0.07, z: 0.3, life: [0.9, 1.2], glow: bloom });
    if (bloom) {
      for (let i = 0; i < f.N(7); i++) f.add({ k: 'flower', x: o.x + f.R(-0.3, 0.3), y: o.y, z: f.R(0.4, 0.7), vx: f.R(-0.9, 0.9), vy: f.R(-0.2, 0.2), vz: f.R(1.6, 2.8), g: 2.2, drag: 0.8, dur: f.R(1, 1.3), r: f.R(0.08, 0.14), c: f.pick(['255,150,200', '255,255,255', '255,190,80']), a: 1, rot: f.R(0, TAU), spin: f.R(-2, 2) });
      f.sparkle(o.x, o.y, 10, { c: [f.C.pink, f.C.gold] });
    }
  },
  pigeons(o, f) {       // 비둘기 떼: 푸드덕 날아오름 + 깃털
    for (let i = 0; i < 3; i++) f.pop(o.x, o.y, '🕊️', { size: 0.4, rise: 1.6, dur: 1.1, vx: (i - 1) * 1.3 + f.R(-0.3, 0.3), vy: -0.4, delay: i * 0.08 });
    f.dots(o.x, o.y, 8, { k: 'chip', c: f.C.white, spd: [0.3, 1], up: [1, 2], g: 1.5, drag: 1.5, r: 0.05, z: 0.6, life: [0.9, 1.2] });
  },
  trampoline(o, f) {    // 트램펄린: 보잉 고리 두 겹 + 별
    f.ring(o.x, o.y + 0.1, { r1: 1.5, dur: 0.45, c: f.C.gold, glow: true, w: 0.1 });
    f.ring(o.x, o.y + 0.1, { r1: 1.2, dur: 0.45, c: f.C.gold, glow: true, w: 0.06, delay: 0.15 });
    f.sparkle(o.x, o.y, 8, { c: [f.C.gold, f.C.white], spd: [1, 2] });
  },
  crystal(o, f) {       // 수정: 자기 빛깔 고리가 퍼지고 반짝이가 솟는다
    const c = o.art === 'crystalAmber' ? f.C.gold : o.art === 'crystalBlue' ? f.C.sky : f.C.violet;
    const k = o.big ? 2 : 1;   // 큰 수정은 두 배 크게, 반짝이도 더 많이
    f.ring(o.x, o.y + 0.2, { r1: 1.3 * k, dur: 0.6, c, glow: true });
    f.ring(o.x, o.y + 0.2, { r1: 1.9 * k, dur: 0.7, c, glow: true, w: 0.05, delay: 0.15 });
    if (o.big) f.sparkle(o.x, o.y, 30, { c: [c, f.C.white, f.C.pink], spd: [1, 3], up: [2.5, 5], z: 0.6, zj: 1.2, r: 0.1, stagger: 0.4 });
    f.sparkle(o.x, o.y, 16, { c: [c, f.C.white], spd: [0.6, 1.6], up: [1.6, 3.4], z: 0.4, zj: 0.7, r: 0.07, stagger: 0.35 });
  },
  drone(o, f) {         // 드론: 날개 바람에 흙먼지가 둥글게 밀려나고, 내려앉을 때 한 번 더
    f.ring(o.x, o.y + 0.3, { r1: 1.5, dur: 0.6, c: f.C.dust });
    f.dots(o.x, o.y + 0.3, 12, { spd: [1.4, 2.4], grow: 2.4, r: 0.1, drag: 2, stagger: 0.4, life: [0.4, 0.7] });
    f.dots(o.x, o.y + 0.3, 6, { spd: [0.8, 1.4], grow: 2, r: 0.09, drag: 2, delay: 1.0, life: [0.3, 0.4] });
  },
  charger(o, f) {       // 충전소: 번개가 로봇(도구로 건드리면 충전소)에 번쩍, 빛이 몸을 타고 오르고 폴짝
    const [x, y] = o.by === 'touch' && o.bot ? o.bot : [o.x, o.y];
    for (const [k, d] of [[1, 0], [-1, 0.22]]) {   // 꺾인 번개 두 번
      const p = [[x + 0.3 * k, y - 2.2], [x - 0.22 * k, y - 1.5], [x + 0.2 * k, y - 0.9], [x, y - 0.15]];
      for (let i = 0; i < 3; i++) f.add({ k: 'beam', x1: p[i][0], y1: p[i][1], x2: p[i + 1][0], y2: p[i + 1][1], dur: 0.3, c: '120,235,255', w: 0.07, delay: d });
    }
    f.lines(x, y, 14, { c: [f.C.yellow, f.C.cyan, f.C.white], z: 0.5, spd: [2, 4], up: [-1, 3], life: [0.2, 0.4], stagger: 0.25 });
    for (let i = 0; i < 3; i++) f.ring(x, y + 0.25, { z: i * 0.35, r0: 0.5, r1: 0.95, dur: 0.45, c: f.C.cyan, glow: true, w: 0.07, delay: 0.25 + i * 0.14 });
    f.sparkle(x, y, 12, { c: [f.C.cyan, f.C.yellow], up: [2, 4], delay: 0.35 });
    f.pop(x, y - 0.5, '⚡', { size: 0.7, rise: 1, dur: 1, delay: 0.2 });
    if (o.by === 'touch') f.poseSet('hop', { dur: 0.7 });
  },
  generic(o, f) { f.sparkle(o.x, o.y, 8, { c: f.C.white }); f.ring(o.x, o.y, { r1: 1, c: f.C.white, glow: true }); },
};

// ── 이동 즐길거리(점프대 공중제비, 바람 기류, 징검다리, 물살, 바위 꼭대기) ── o: 로봇 자리
export const FUN_FX = {
  ramp(o, f) {
    f.poseSet('spin', { dur: 0.7, dir: o.dir && o.dir[0] < 0 ? -1 : 1 });
    f.lines(o.x, o.y, 10, { c: f.C.white, z: 0.5, zj: 0.6, dir: f.dirOf(o) + Math.PI, cone: 0.3, spd: [4, 6], life: [0.25, 0.4] });
    f.sparkle(o.x, o.y, 8, { c: [f.C.gold, f.C.white], z: 1 });
    f.ring(o.x, o.y + 0.25, { r1: 1.4, c: f.C.white, glow: true });
  },
  wind(o, f) {
    f.poseSet('lift', { dur: 1.2 });
    for (let i = 0; i < f.N(14); i++) {
      f.add({ k: 'line', x: o.x + f.R(-0.8, 0.8), y: o.y + f.R(-0.2, 0.3), z: f.R(0, 0.5), vx: 0, vy: 0, vz: f.R(3, 5), dur: f.R(0.4, 0.6), r: 0.035, c: '220,245,255', a: 0.85, glow: true, delay: f.R(0, 0.6) });
    }
    for (let i = 0; i < f.N(10); i++) {
      f.add({ k: 'dot', swirl: true, cx: o.x, cy: o.y, ang: f.R(0, TAU), rad: f.R(0.5, 0.9), av: f.R(5, 7), dr: 0, x: o.x, y: o.y, z: 0, vz: f.R(1.5, 2.5), dur: f.R(0.7, 1), r: 0.05, c: f.C.white, a: 0.8, glow: true });
    }
  },
  stones(o, f) {
    f.poseSet('hop', { dur: 0.8 });
    f.ring(o.x, o.y + 0.25, { r1: 1, dur: 0.4, c: f.C.gold, glow: true });
    f.ring(o.x, o.y + 0.25, { r1: 1, dur: 0.4, c: f.C.gold, glow: true, delay: 0.4 });
    f.sparkle(o.x, o.y, 8, { delay: 0.2 });
  },
  current(o, f) {
    const d = o.dir && (o.dir[0] || o.dir[1]) ? o.dir : [1, 0], a = Math.atan2(d[1], d[0]);
    f.poseSet('sway', { dur: 1.2, dir: d[0] >= 0 ? 1 : -1 });
    f.lines(o.x, o.y, 14, { c: [f.C.sky, f.C.white], dir: a, cone: 0.15, spd: [3, 5], z: 0.3, zj: 0.5, jit: 0.8, life: [0.3, 0.6], stagger: 0.5 });
    f.bubbles(o.x, o.y, 10, { spd: [1, 2.5], dir: a, cone: 0.4 });
  },
  peak(o, f) {
    f.pop(o.x, o.y, '🚩', { size: 0.7, rise: 1.2, dur: 1.4 });
    f.ring(o.x, o.y + 0.25, { r1: 2, dur: 0.7, c: f.C.gold, glow: true, w: 0.1 });
    f.lines(o.x, o.y, 10, { c: [f.C.gold, f.C.white], z: 0.8, spd: [4, 6], up: [-1, 3], life: [0.3, 0.5] });
    f.confetti(o.x, o.y, 22);
  },
  generic(o, f) { f.ring(o.x, o.y + 0.25, { r1: 1.3, c: f.C.white, glow: true }); f.sparkle(o.x, o.y, 6); },
};

// 식당에서 천이 걷히는 차례: open 이벤트(cook.js openStage)로 열리는 선반과 기구를 왼쪽부터 하나씩. [{ x, y, delay(초) }]
export function unveil(s, e) {
  const k = s.kitchen, list = [...k.bins.filter(b => e.foods.includes(b.food)), ...k.devices.filter(d => e.tools.includes(d.tool))].sort((a, b) => a.x - b.x || a.y - b.y);
  const gap = Math.min(0.2, 0.8 / list.length);   // 끝까지 1.5초 안에
  return list.map(({ x, y }, i) => ({ x, y, delay: i * gap }));
}

// ── 게임 이벤트 → 연출. s: play 상태, pre: 집기 직전 물건 자리(id → [x, y]) ──
export function fxEvent(fx, e, s, pre) {
  const at = { x: s.x, y: s.y, dir: s.facing };
  const item = id => s.items.find(i => i.id === id);
  const mid = it => (it ? { x: it.x + 0.5, y: it.y + 0.5 } : { x: s.x, y: s.y });
  const cook = (kind, ok) => ((s.kitchen && s.kitchen[kind]) || []).find(ok);
  const ahead = o => o.x === Math.floor(s.x) + s.facing[0] && o.y === Math.floor(s.y) + s.facing[1];   // 로봇이 바라보는 칸
  switch (e.type) {
    case 'tool': return fx.spawn('tool', { ...at, part: e.part, to: e.to });
    case 'open': return e.foods ? fx.spawn('unveil', { list: unveil(s, e) }) : fx.spawn('open', { x: e.x + 0.5, y: e.y + 0.5, tile: e.tile, by: e.by });
    case 'firework': return fx.spawn('firework', { x: e.x, y: e.y });
    case 'lamp': return fx.spawn('lamp', { ...at, on: e.on });
    case 'toy': {
      const o = [...(s.region.toys || []), ...(s.region.landmarks || [])].find(t => t.id === e.id);   // 큰 수정은 볼거리(여러 칸)
      return fx.spawn('toy', { ...(o ? { x: o.x + (o.w || 1) / 2, y: o.y + (o.h || 1) / 2 } : at), dir: s.facing, id: e.id, kind: e.kind, by: e.by, state: e.state, bot: [s.x, s.y], art: o && o.art, big: !!(o && o.w) });
    }
    case 'fun': return fx.spawn('fun', { ...at, kind: e.kind });
    case 'grab': return fx.spawn('grab', { ...at, from: (pre && pre.get(e.id)) || [s.x, s.y] });
    case 'drop': case 'deliver': case 'dig': case 'tooHeavy': return fx.spawn(e.type, mid(item(e.id)));
    case 'bat': return fx.spawn('bat', { ...mid(item(e.id)), dir: s.facing });
    case 'found': { const p = mid(item(e.id)); return fx.spawn('found', { x: p.x, y: p.y - 0.1 }); }
    // 식당: 기구·재료 선반·식탁·먹보 통 자리에서
    case 'put': case 'cook': case 'flip': case 'stir': case 'ready': case 'mystery': case 'plated': return fx.spawn(e.type, { ...mid(cook('devices', o => o.id === e.id) || item(e.id)), tool: e.tool });
    case 'short': return fx.spawn('short', mid(cook('devices', ahead)));
    case 'funny': return fx.spawn('funny', e.kind === 'flipfail' ? mid(cook('devices', ahead)) : at);
    case 'gulp': return fx.spawn('gulp', mid(s.kitchen && s.kitchen.trash));
    case 'take': case 'swap': { const p = mid(cook('bins', o => o.food === e.food)); return fx.spawn(e.type, { ...at, from: [p.x, p.y] }); }
    case 'guest': case 'no': case 'serve': return fx.spawn(e.type, mid(cook('seats', o => o.id === e.seat)));
    case 'dish': {   // 막 먹기 시작한 자리
      const eating = ((s.kitchen && s.kitchen.seats) || []).filter(o => o.ate === e.dish).sort((a, b) => a.t - b.t)[0];
      return fx.spawn('dish', { ...mid(eating), dish: e.dish, name: e.first || e.again ? DISHES[e.dish].name : undefined });
    }
    // 마을: 선반·이웃·사건 자리에서
    case 'pick': case 'parcels': {
      const { x, y, w } = s.region.post, p = s.town.parcels.find(o => o.home === e.home), c = [x + (p ? (p.slot + 0.5) * w / 3 : w / 2), y + 0.4];
      return fx.spawn(e.type, e.type === 'pick' ? { ...at, from: c } : { x: x + w / 2, y: y + 0.4 });
    }
    case 'give': case 'wrong': { const [x, y] = s.region.homes.find(h => h.id === e.home).host; return fx.spawn(e.type, mid({ x, y })); }
    case 'event': { const o = s.town.event, r = s.region.events[e.id], [x, y] = r.at || r.tree; return fx.spawn('event', { x: o ? o.x : x + 0.5, y: o ? o.y : y + 0.5, state: e.state }); }
    case 'stamp': return fx.spawn('stamp', { ...at, stamp: e.stamp, name: STAMPS[e.stamp].name });
    case 'push': { const p = mid(item(e.id)); return fx.spawn('push', { x: p.x, y: p.y, dir: s.facing }); }
    default: return fx.spawn(e.type, at);
  }
}

// ── 웃긴 실패 장면(5초): 물속 바퀴는 거품만, 물속 프로펠러는 바다 밖으로 퐁, 땅 위 스크루는 모래 분수 ──
const SCENE = 5;
const BACK = {
  sea: ['#0b3358', '#041226', '#6a6a58', '#4a4a40'],
  mars: ['#2a0f0a', '#6a2a1a', '#b0533a', '#8a3d2a'],
  kitchen: ['#2b2622', '#3a332c', '#cfc6b4', '#b0a690'],
  town: ['#16233a', '#2c4060', '#5c9a48', '#477a38'],
};

// 웃긴 장면을 canvas에 5초 보여 주고 resolve한다. 절대 reject하거나 바로 throw하지 않는다(그림이 실패해도 resolve).
// opts: signal(AbortSignal: abort하면 바로 멈추고 resolve — Task 12는 화면을 떠날 때 abort한다),
//       nextFrame(cb)(테스트), rand, reduced(없으면 기기 설정)
// canvas 크기는 매 프레임 부모 크기에 맞춘다. 부모 크기가 0이면 그리지 않고 시간만 흘려 제때 끝낸다.
// 화면이 멈춰도(백그라운드, nextFrame이 안 불림) 6.5초 뒤에는 끝난다.
export function playFunny(canvas, kind, robot, images, opts = {}) {
  return new Promise(resolve => {
    let done = false, timer = null;
    const signal = opts.signal;
    const finish = () => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      if (signal && signal.removeEventListener) signal.removeEventListener('abort', finish);
      resolve();
    };
    try {
      if (signal && signal.aborted) { finish(); return; }
      if (signal && signal.addEventListener) signal.addEventListener('abort', finish);
      timer = setTimeout(finish, (SCENE + 1.5) * 1000);
      const run = funnyScene(canvas, kind, robot, images, opts);
      const nextFrame = opts.nextFrame || (cb => requestAnimationFrame(cb));
      const frame = ts => {
        if (done) return;
        let end = true;
        try { end = run(ts); } catch (err) { console.error(err); }
        if (end) finish(); else nextFrame(frame);
      };
      nextFrame(frame);
    } catch (err) { console.error(err); finish(); }
  });
}

// 장면 하나: 매 프레임 부르는 함수를 돌려준다(끝나면 true)
function funnyScene(canvas, kind, robot, images, opts) {
  const [place, what] = String(kind).split('.');
  const ctx = canvas.getContext('2d');
  const rand = opts.rand || Math.random;
  const reduced = opts.reduced ?? reducedMotion();
  const calm = reduced ? 0.2 : 1;                 // 동작 줄이기: 흔들림을 줄인다
  const fx = createFx({ rand, reduced });
  if (place === 'sea') fx.setRegion({ medium: 'water' });
  const unit = robotBounds(layoutRobot(robot)).h; // 로봇 키(몸통 폭 = 1)
  const powder = place === 'kitchen' ? C.flour : C.sand;
  const SURF = 6;                                 // 프로펠러 장면: 물 위까지 높이(칸)
  let w = 0, h = 0, Z = 1, scale = 1, tall = 1;
  let t = 0, last = 0, bz = 0, camZ = 0, splash1 = false, splash2 = false, landed = false, popped = false, sink = 0, pile = 0;
  const acc = {};
  // 1초에 rate개씩(프레임 빠르기와 상관없이)
  const every = (key, rate, dt) => { acc[key] = (acc[key] || 0) + rate * dt; const n = Math.floor(acc[key]); acc[key] -= n; return n; };

  // canvas를 부모 크기에 맞춘다. 크기가 0이면 false
  function fit() {
    const box = canvas.parentElement || canvas;
    const cw = box.clientWidth, ch = box.clientHeight;
    if (!cw || !ch) return false;
    if (cw !== w || ch !== h) {
      w = cw; h = ch;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      Z = Math.min(w, h) / 5; scale = Z * 0.9; tall = unit * scale;
    }
    return true;
  }

  return function frame(ts) {
    const dt = last ? Math.min(0.05, Math.max(0, (ts - last) / 1000)) : 0;
    last = ts; t += dt;
    const shown = fit();
    const th = tall / Z;   // 로봇 키(칸)
    let rot = 0, jx = 0, show = true;
    if (place === 'sea' && what === 'wheel') {
      // 바퀴가 헛돌며 거품만 뽀글뽀글, 모래 속으로 조금씩 가라앉는다
      bz = Math.max(0, 0.3 - t * 1.2);
      if (t > 0.25 && !landed) { landed = true; fx.spawn('land', { x: 0, y: -0.25 }); }
      if (t > 0.5 && t < 4) {
        sink = Math.min(0.3, (t - 0.5) * 0.09);
        rot = Math.sin(t * 40) * 0.05 * calm; jx = Math.sin(t * 31) * 0.03 * calm;
        for (let i = every('b', 30, dt); i > 0; i--) fx.spawn('burble', { x: (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.2), y: 0 });
        for (let i = every('s', 18, dt); i > 0; i--) fx.spawn('sandShed', { x: 0, y: 0, z: 0.1, c: C.sand });
        for (let i = every('p', 15, dt); i > 0; i--) fx.spawn('push', { x: rand() - 0.5, y: -0.2 });
      } else if (t >= 4) rot = 0.12;
      if (t > 2.4 && !popped) { popped = true; fx.spawn('bat', { x: 0, y: -1 }); fx.spawn('open', { x: 0, y: -1.2, tile: 'x' }); }
    } else if (place === 'sea') {
      // 프로펠러가 돌자 바다 위로 솟구쳐 퐁! 하늘까지 갔다가 풍덩
      if (t < 0.8) { rot = Math.sin(t * 30) * 0.04 * calm; for (let i = every('b', 40, dt); i > 0; i--) fx.spawn('burble', { x: 0, y: 0, z: th }); }
      else if (t < 2.6) {
        const k = t - 0.8; bz = 0.5 * 3.7 * k * k; rot = Math.sin(t * 25) * 0.05 * calm;
        for (let i = every('b', 120, dt); i > 0; i--) fx.spawn('burble', { x: 0, y: 0, z: bz + rand() * th });
      } else {
        const k = t - 2.6; bz = SURF + 6 * k - 3.75 * k * k;
        rot = reduced ? 0 : k * 6;   // 하늘에서 데굴데굴(동작 줄이기면 안 돈다)
        if (!splash1) { splash1 = true; splash(-SURF); fx.flash('255,255,255', 180, 0.4); fx.shake(6, 250); }
        if (bz < SURF) { show = false; if (!splash2) { splash2 = true; splash(-SURF); } }
      }
      const target = Math.min(bz, SURF + 1.5);
      // 카메라: 로봇을 부드럽게 따라간다. 동작 줄이기면 바다 속·바다 위 두 장면으로 끊어 보여 준다
      camZ = reduced ? (bz < SURF - 2 ? 0 : SURF + 1.5) : camZ + (target - camZ) * Math.min(1, dt * 6);
    } else {
      // 땅 위 스크루: 쿵 착지하자 모래(밀가루)가 분수처럼 솟고, 뿅 튀어나와 털어 낸다
      if (t < 0.6) bz = 4 * (1 - (t / 0.6) ** 2);
      else if (!landed) { landed = true; bz = 0; fx.spawn('land', { x: 0, y: -0.25 }); fx.shake(7, 260); }
      if (t >= 0.6 && t < 2.6) {
        sink = Math.min(0.45, (t - 0.6) * 0.3);
        rot = Math.sin(t * 45) * 0.06 * calm;
        for (let i = every('j', t < 1 ? 120 : 240, dt); i > 0; i--) fx.spawn('sandJet', { x: (rand() - 0.5) * 0.5, y: 0, c: powder });
      } else if (t >= 2.6 && t < 3.3) {
        const k = (t - 2.6) / 0.7; bz = Math.sin(k * Math.PI) * 1.3; sink = 0.45 * (1 - k); pile = 1;
        if (!popped) { popped = true; fx.spawn('dig', { x: 0, y: 0 }); }
      } else if (t >= 3.3) {
        bz = 0; sink = 0;
        if (t < 4.2) {
          rot = Math.sin(t * 35) * 0.16 * calm; pile = Math.max(0, 1 - (t - 3.3) / 0.9);
          for (let i = every('s', 40, dt); i > 0; i--) fx.spawn('sandShed', { x: 0, y: 0, z: th * 0.9, c: powder });   // 몸을 털 때 옆으로 튀는 모래
        } else pile = 0;
      }
    }
    fx.update(dt);
    if (shown) {
      const off = fx.offset(), oy = h * 0.7 + camZ * Z * 0.85;
      const cam = { ox: w / 2 + off.x, oy: oy + off.y, Z, w, h };
      scene(cam);
      fx.draw(ctx, cam, 'under');
      if (show) bot(cam, rot, jx);
      if (place === 'sea') {
        ctx.fillStyle = `rgba(30,110,200,${0.14 + Math.sin(t * 1.3) * 0.04})`;
        ctx.fillRect(0, Math.max(0, cam.oy - SURF * Z), w, h);
      }
      fx.draw(ctx, cam, 'over');
    }
    return t >= SCENE;
  };

  function splash(y) {
    fx.spawn('toy', { x: 0, y, kind: 'fountain' });
    fx.spawn('toy', { x: 0, y, kind: 'geyser' });
  }

  function scene(cam) {
    const [top, bottom, ground, dark] = BACK[place] || BACK.mars;
    const gy = cam.oy;   // 땅(y=0) 화면 높이
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, gy));
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, Math.max(0, gy));
    if (place === 'sea' && what === 'propeller') {   // 물 위 하늘과 물결
      const sy = gy - SURF * cam.Z;
      if (sy > 0) {
        const k = ctx.createLinearGradient(0, 0, 0, sy);
        k.addColorStop(0, '#2b5f9e'); k.addColorStop(1, '#8cc4f0');
        ctx.fillStyle = k; ctx.fillRect(0, 0, w, sy);
        ctx.strokeStyle = '#d8f2ff'; ctx.lineWidth = Math.max(3, cam.Z * 0.05);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) ctx.lineTo(x, sy + Math.sin(x * 0.03 + t * 3) * cam.Z * 0.06);
        ctx.stroke();
      }
    }
    if (place === 'sea') {   // 물빛 일렁임
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(120,200,255,0.05)';
      for (let i = 0; i < 4; i++) {
        const x = ((i * 0.31 + t * 0.05) % 1) * w * 1.4 - w * 0.2;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w * 0.12, 0); ctx.lineTo(x - w * 0.1, gy); ctx.lineTo(x - w * 0.18, gy); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.fillStyle = ground; ctx.fillRect(0, gy, w, h - gy);
    ctx.fillStyle = dark;
    if (place === 'kitchen') {
      const c = cam.Z * 0.8;
      for (let x = 0; x < w; x += c) for (let y = gy; y < h; y += c) if ((Math.floor(x / c) + Math.floor((y - gy) / c)) % 2) ctx.fillRect(x, y, c, c);
    } else {
      for (let i = 0; i < 40; i++) ctx.fillRect((Math.sin(i * 12.9) * 0.5 + 0.5) * w, gy + (Math.sin(i * 7.7) * 0.5 + 0.5) * (h - gy), 4 + (i % 3) * 3, 3 + (i % 2) * 2);
    }
  }

  function bot(cam, rot, jx) {
    const x = cam.ox + jx * cam.Z, foot = cam.oy - bz * cam.Z + sink * tall * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';   // 그림자
    const k = Math.max(0.3, 1 - bz * 0.12);
    ctx.beginPath(); ctx.ellipse(cam.ox, cam.oy, scale * 0.45 * k, scale * 0.15 * k, 0, 0, TAU); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, cam.oy + (sink > 0 ? 0 : h)); ctx.clip();   // 모래에 묻힌 아래쪽은 안 보이게
    ctx.translate(x, foot - tall / 2); ctx.rotate(rot); ctx.translate(0, tall / 2);
    drawRobot(ctx, robot, 0, 0, scale, images, {});
    if (pile > 0) {   // 머리 위 모래 더미
      ctx.fillStyle = `rgb(${powder})`;
      ctx.beginPath(); ctx.ellipse(0, -tall * 0.98, scale * 0.42 * pile, scale * 0.2 * pile, 0, Math.PI, 0); ctx.fill();
    }
    ctx.restore();
    if (sink > 0) {   // 파묻힌 자리 둘레 모래 둔덕
      ctx.fillStyle = `rgb(${powder})`;
      ctx.beginPath(); ctx.ellipse(cam.ox, cam.oy, scale * 0.62, scale * 0.14, 0, 0, TAU); ctx.fill();
    }
  }
}
