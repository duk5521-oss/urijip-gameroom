// 그림 불러오기: 하나가 끝없이 안 와도 기다림이 끝나고, 천천히라도 오고 있으면 포기하지 않는다. 가짜 그림으로 확인한다
import { test, eq, ok } from './harness.js';
import { loadImages, _setStall } from '../loadimg.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
// plan: 주소 → 몇 ms 뒤에 오나(없으면 영영 안 옴, -1이면 404, 목록이면 받을 때마다 차례로). asked: 받으러 간 주소
async function withFake(plan, stall, fn) {
  const Real = window.Image, asked = [];
  window.Image = class {
    set src(v) {
      this.url = v; asked.push(v);
      const ms = Array.isArray(plan[v]) ? plan[v].shift() : plan[v];
      if (ms === -1) setTimeout(() => this.onerror(), 5);
      else if (ms != null) setTimeout(() => this.onload(), ms);
    }
  };
  _setStall(stall);
  try { await fn(asked); } finally { window.Image = Real; _setStall(); }
}
const took = async p => { const t0 = performance.now(), v = await p; return [v, performance.now() - t0]; };

test('그림: 다 오면 바로 끝나고, 404는 두 번 더 받아 보고 그만둔다', () => withFake({ a1: 10, b1: 20, c1: -1 }, 4000, async asked => {
  const got = [];
  let [whole, ms] = await took(loadImages(['a1', 'b1'], (s, img) => got.push([s, img.url])).ready);
  ok(whole && ms < 200, `${whole} ${ms | 0}ms`);
  eq(got, [['a1', 'a1'], ['b1', 'b1']]);
  [whole, ms] = await took(loadImages(['a1', 'c1']).ready);
  ok(!whole && ms < 2500, `404를 오래 기다림 ${ms | 0}ms`);
  eq(asked.filter(s => s === 'c1').length, 3);
}));

test('그림: 받다가 한 번 끊겨도 다시 받아서 건네준다', () => withFake({ cut5: [-1, 10] }, 4000, async asked => {
  const got = [];
  ok(await loadImages(['cut5'], s => got.push(s)).ready, '끊긴 그림을 포기함');
  eq([got, asked], [['cut5'], ['cut5', 'cut5']]);
}));

test('그림: 하나가 끝없이 안 오면 멈춘 시간만큼만 기다리고, 다음에 부르면 그것만 다시 받는다', () => withFake({ a2: 10 }, 150, async asked => {
  const got = [];
  const [whole, ms] = await took(loadImages(['a2', 'hang2'], s => got.push(s)).ready);
  ok(!whole && ms >= 140 && ms < 500, `${whole} ${ms | 0}ms`);
  eq(got, ['a2']);
  await loadImages(['a2', 'hang2']).ready;
  eq(asked, ['a2', 'hang2', 'hang2']);
}));

test('그림: 느려도 하나씩 오고 있으면 다 올 때까지 기다린다(모두 합친 시간이 아니라 멈춘 시간)', () => withFake({ a3: 100, b3: 200, c3: 300, d3: 400, other3: 500, e3: 600 }, 150, async () => {
  const more = loadImages(['other3']);   // 같은 회선을 나눠 쓰는 다른 묶음이 오고 있어도 멈춘 것이 아니다
  const [whole, ms] = await took(loadImages(['a3', 'b3', 'c3', 'd3', 'e3']).ready);
  ok(whole && ms >= 590, `느린 그림을 포기함 ${ms | 0}ms`);
  await more.all;
}));

test('그림: 포기한 뒤에 늦게 온 그림도 건네준다', () => withFake({ late4: 300 }, 100, async asked => {
  const got = [], l = loadImages(['late4'], s => got.push(s));
  eq([await l.ready, got], [false, []]);
  eq([await l.all, got], [true, ['late4']]);
  eq(await loadImages(['late4']).ready, true);
  eq(asked.length, 1, '이미 온 그림을 또 받음');
}));
