// 날기 테스트: 아이패드(1366×1024, dpr 2)에서 화성 프로펠러로 네 번 날아올랐다 내려앉는다(로봇은 제자리).
// 날아오르고 내려앉을 때 화면이 0.9배로 멀어졌다 돌아오는데(줌), 그동안
//  - 땅 조각을 다시 만들지 않아야 하고(다시 만들면 아이패드에서 0.1~0.2초씩 멈춘다)
//  - 그림 사본 캔버스가 쌓이지 않아야 한다(iOS 사파리는 캔버스 메모리가 차면 getContext가 null)
import { test, ok } from './harness.js';
import { startWorld } from '../world.js';
import { createPlay } from '../play.js';
import { REGIONS } from '../regions.js';
import { loadRegionArt } from '../worldart.js';
import { loadPartImages } from '../robotview.js';
import { fresh } from '../storage.js';
import { _artStats, releaseWorldArt, renewWorldArt } from '../worlddraw.js';

const MB = 1 << 20;
// 숫자 기록(보고서용): 결과 목록에 한 줄 남긴다
const note = t => document.getElementById('out').insertAdjacentHTML('beforeend', `<li class=n>${t}</li>`);

// 화면을 하나 만들고 startWorld를 직접 돌린다. 프레임은 손으로 넘긴다(60fps)
async function makeWorld(robot, { dpr = 2, size = [1366, 1024], images } = {}) {
  const dprWas = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  Object.defineProperty(window, 'devicePixelRatio', { value: dpr, configurable: true });
  await loadRegionArt('mars');
  images = images || await loadPartImages();
  const root = document.createElement('div');
  root.style.cssText = `position:fixed;left:-5000px;top:0;width:${size[0]}px;height:${size[1]}px`;
  const canvas = document.createElement('canvas');
  root.append(canvas);
  document.body.append(root);
  const state = createPlay(REGIONS.mars, robot, fresh());
  let cb = null, ts = 1000;
  const h = startWorld(canvas, state, images, { nextFrame: f => { cb = f; } });
  return {
    state, canvas, h,
    step(n) { for (let i = 0; i < n; i++) { const f = cb; cb = null; ts += 1000 / 60; if (f) f(ts); } },
    end() {
      h.stop(); root.remove();
      if (dprWas) Object.defineProperty(window, 'devicePixelRatio', dprWas); else delete window.devicePixelRatio;
    },
  };
}
const key = (type, k = ' ') => window.dispatchEvent(new KeyboardEvent(type, { key: k }));

test('날기: 네 번 날아올랐다 내려앉아도 땅 조각을 다시 만들지 않고, 그림 사본 캔버스가 쌓이지 않는다', async () => {
  // 이 테스트 동안 만든 캔버스를 모두 센다(크기 0이 아니면 아직 메모리를 잡고 있다)
  const made = [], orig = document.createElement;
  document.createElement = function (tag, ...a) {
    const el = orig.call(this, tag, ...a);
    if (String(tag).toLowerCase() === 'canvas') made.push(el);
    return el;
  };
  let W;
  try {
    W = await makeWorld({ body: 'core', move: 'propeller', left: null, right: 'claw' });
    W.step(60);   // 처음 화면(보이는 조각 + 둘레)
    const perFlight = [], syncPer = [];
    for (let k = 0; k < 4; k++) {
      const b0 = _artStats().chunkBuilds, s0 = _artStats().chunkSync;
      key('keydown'); W.step(120);   // 날아올라 2초 떠 있기
      key('keyup'); W.step(150);     // 내려앉고 2.5초
      perFlight.push(_artStats().chunkBuilds - b0);
      syncPer.push(_artStats().chunkSync - s0);
      ok(W.state.alt === 0, `${k + 1}번째: 안 내려앉음 alt=${W.state.alt}`);
    }
    const live = made.filter(c => c.width && c.height);
    const liveMB = live.reduce((n, c) => n + c.width * c.height * 4, 0) / MB;
    note(`날기 4번: 땅 조각 다시 만듦 ${perFlight.join('/')}(그 자리에서 ${syncPer.join('/')}), 사본 ${JSON.stringify(_artStats())}, 만든 캔버스 ${made.length}, 살아 있는 캔버스 ${live.length}개 ${liveMB.toFixed(1)}MB`);
    // 보이는 조각을 그 프레임에 만들지 않고(끊김 없음), 화면이 넓어지며 바뀐 둘레만 프레임당 2개까지 미리 만든다.
    // (고치기 전: 줌이 움직이는 동안 조각을 모두 버리고 다시 만들어 한 번 날 때 500~850개)
    ok(syncPer.every(n => n <= 1), `날 때 보이는 조각을 그 자리에서 만듦: ${syncPer.join('/')}`);
    ok(perFlight.every(n => n <= 24), `날 때마다 땅 조각을 다시 만듦: ${perFlight.join('/')}`);
    // 땅 조각 예산 56MB + 그림 사본 예산 24MB + 섞기용 한 장(화면 크기 22MB) + 줄인 사본 몇 MB
    ok(liveMB <= 56 + 24 + 23 + 8, `캔버스 메모리 ${liveMB.toFixed(1)}MB`);
    ok(live.length <= 120, `살아 있는 캔버스 ${live.length}개`);
    ok(made.length <= 160, `만든 캔버스 ${made.length}개(날 때마다 새로 만듦)`);
  } finally {
    document.createElement = orig;
    if (W) W.end();
  }
});

test('그리기: 한 프레임이 그리다 멈춰도 다음 프레임의 변환(위치·배율)은 늘 처음 그대로', async () => {
  const real = await loadPartImages();
  let boom = true;   // 켜 두면 로봇 그림을 그리다 멈춘다(save·translate 뒤)
  const images = { get: id => { if (boom) throw new Error('그림 고장(일부러)'); return real.get(id); } };
  const err = console.error;
  console.error = () => {};
  let W;
  try {
    W = await makeWorld({ body: 'core', move: 'wheel', left: null, right: 'claw' }, { dpr: 2, images });
    const ctx = W.canvas.getContext('2d');
    const m = () => { const t = ctx.getTransform(); return [t.a, t.b, t.c, t.d, t.e, t.f].map(v => Math.round(v * 1000) / 1000); };
    W.step(3);
    boom = false;
    W.step(1);
    ok(String(m()) === '2,0,0,2,0,0', `로봇 그리다 멈춘 뒤 변환이 남음 ${m()}`);
    // 다른 곳에서 변환이 남아도(예외로 restore를 못 함) 다음 프레임은 처음 변환으로 그린다
    ctx.translate(37, 11); ctx.scale(1.5, 1.5);
    W.step(1);
    ok(String(m()) === '2,0,0,2,0,0', `남은 변환으로 그림 ${m()}`);
  } finally {
    console.error = err;
    if (W) W.end();
  }
});

test('날기: 날아오르며 움직여도 보이는 조각을 그 자리에서 만드는 일이 거의 없다', async () => {
  let W;
  try {
    W = await makeWorld({ body: 'core', move: 'propeller', left: null, right: 'claw' });
    W.step(60);
    const s0 = _artStats().chunkSync, b0 = _artStats().chunkBuilds;
    for (const dir of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
      key('keydown', dir); key('keydown');
      W.step(90);
      key('keyup');
      W.step(90);
      key('keyup', dir);
    }
    const sync = _artStats().chunkSync - s0;
    note(`날며 움직이기: 땅 조각 ${_artStats().chunkBuilds - b0}개 만듦, 그 자리에서 ${sync}개`);
    ok(sync <= 4, `보이는 조각을 그 자리에서 만듦 ${sync}개`);
  } finally { if (W) W.end(); }
});

test('그리기: 캔버스 메모리가 차서 그림 사본을 못 만들어도(getContext가 null) 멈추지 않고 그림을 늘려 그린다', async () => {
  // iOS 사파리 캔버스 한도에 닿은 셈: 딱 맞는 크기 사본·줄인 사본을 만들 때만 getContext가 null
  const gc = HTMLCanvasElement.prototype.getContext;
  let full = false;
  HTMLCanvasElement.prototype.getContext = function (...a) {
    if (full && /exactCopy|sized/.test(new Error().stack)) return null;
    return gc.apply(this, a);
  };
  const errs = [], err = console.error;
  console.error = (...a) => errs.push(String(a[0] && a[0].message || a[0]));
  let W;
  try {
    W = await makeWorld({ body: 'core', move: 'propeller', left: null, right: 'claw' });
    W.step(30);
    full = true;
    const made0 = _artStats().exactMade;
    key('keydown'); W.step(120); key('keyup'); W.step(150);   // 줌이 바뀌어 새 크기 사본이 필요하다
    full = false;
    eq0(errs, '그리다 오류');
    ok(_artStats().exactMade === made0, '사본을 만듦');
    ok(W.state.alt === 0, '안 내려앉음');
    // 메모리가 돌아오면 잠시 뒤(5초) 다시 사본을 만든다(다시 날아올라 새 크기가 필요할 때)
    W.step(320);
    key('keydown'); W.step(120); key('keyup');
    ok(_artStats().exactMade > made0, '메모리가 돌아와도 사본을 안 만듦');
  } finally {
    HTMLCanvasElement.prototype.getContext = gc;
    console.error = err;
    if (W) W.end();
  }
});
function eq0(list, msg) { ok(list.length === 0, `${msg}: ${list.slice(0, 3).join(' | ')}`); }

// 화면 한 점씩 띄엄띄엄 읽어 그림으로 그린 화면끼리 견준다(도형 땅은 색이 크게 다르다)
function look(W) {
  const c = document.createElement('canvas'); c.width = 60; c.height = 44;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(W.canvas, 0, 0, 60, 44);
  return g.getImageData(0, 0, 60, 44).data;
}
const apart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += Math.abs(a[i] - b[i]); return n / a.length; };

test('그리기: 땅 조각이나 준비 캔버스를 못 만들어도 화성이 도형으로 바뀌지 않고, 메모리가 돌아오면 다시 조각으로 그린다', async () => {
  const gc = HTMLCanvasElement.prototype.getContext, warn = console.warn, err = console.error, errs = [];
  let full = false, W;
  HTMLCanvasElement.prototype.getContext = function (...a) { return full && !this.isConnected ? null : gc.apply(this, a); };
  console.warn = () => {}; console.error = (...a) => errs.push(String(a[0] && a[0].message || a[0]));
  try {
    W = await makeWorld({ body: 'core', move: 'wheel', left: null, right: 'claw' }, { dpr: 1, size: [1180, 820] });
    W.step(30);
    const good = look(W);
    W.h.resize();
    full = true; releaseWorldArt(); W.step(2); full = false;   // 조각을 새로 만들어야 하는 순간 메모리가 모자람
    const poor = apart(good, look(W));
    ok(poor < 8, `메모리가 모자라자 도형으로 바뀜(차이 ${poor.toFixed(1)})`);
    const b0 = _artStats().chunkBuilds;
    W.step(150);
    ok(_artStats().chunkBuilds > b0 + 4, '메모리가 돌아와도 조각을 다시 안 만듦');
    ok(apart(good, look(W)) < 6, '돌아온 화면이 다름');
    // 돌아왔을 때(renew) 준비 단계에서 모자라도 곧 그림으로 돌아온다
    full = true; renewWorldArt(); W.step(2); full = false;
    W.step(300);
    const back = apart(good, look(W));
    ok(back < 6, `준비에 실패한 뒤 도형으로 굳음(차이 ${back.toFixed(1)})`);
    note(`메모리 부족 화면 차이 ${poor.toFixed(1)}, 회복 ${back.toFixed(1)}`);
  } finally {
    HTMLCanvasElement.prototype.getContext = gc; console.warn = warn; console.error = err;
    if (W) W.end();
  }
});
