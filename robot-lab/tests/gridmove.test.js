// 한 칸씩 움직이기(gridmove.js) 검사: 작은 시험 지도에서 칸 이동, 방향, 막힘, 날기, 뜀, 얼음, 나무 상자, 연결을 본다.
import { test, eq, ok, near } from './harness.js';
import { createPlay, step, useTool } from '../play.js';
import * as grid from '../gridmove.js';
import { REGIONS } from '../regions.js';
import { speedOn, reachable, SPEED } from '../rules.js';
import { initInput } from '../input.js';
import { startWorld } from '../world.js';

const { gridDir, frontCell } = grid;

const bot = (move, body = 'core') => ({ body, move, left: null, right: null });
const mk = (map, start, robot, extra = {}) => createPlay({ id: 'test', medium: 'land', grid: true, map, start, items: [], boxes: [], ...extra }, robot);
// 벽 두 줄 사이 한 줄 지도
const lane = (row, sx, robot, extra) => mk(['#'.repeat(row.length), row, '#'.repeat(row.length)], [sx, 1], robot, extra);
const N = { dx: 0, dy: 0, special: false }, UP_BTN = { ...N, special: true };
const R = { dx: 1, dy: 0, special: false }, L = { ...R, dx: -1 }, D = { dx: 0, dy: 1, special: false }, U = { ...D, dy: -1 };
const RS = { ...R, special: true };
function run(s, input, sec, dt = 0.05) {
  const all = [];
  for (let i = 0; i < Math.round(sec / dt); i++) all.push(...step(s, input, dt));
  return all;
}
const types = evs => evs.map(e => e.type);
const count = (evs, type) => evs.filter(e => e.type === type).length;
const at = (s, x, y, msg = '') => { eq([s.x, s.y], [x + 0.5, y + 0.5], msg); eq(s.go, null, msg); };
// 되풀이해도 같은 무작위 수
function rng(seed) {
  let a = seed;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

test('톡 밀면 한 칸, 멈추면 칸 가운데', () => {
  for (const sec of [0.001, 0.016, 0.05]) {
    const s = lane('..........', 2, bot('wheel'));
    step(s, R, sec);
    ok(s.go && s.go.to[0] === 3 && s.go.from[0] === 2 && s.go.t > 0 && s.go.dur > s.go.t, `가는 중 상태 ${JSON.stringify(s.go)}`);
    run(s, N, 1);
    at(s, 3, 1, `${sec}초`);
  }
});

test('가는 중에 새로 톡 밀어도 한 칸: 그 칸 가운데까지 간 다음 한 칸 더', () => {
  const s = mk(['......', '......', '......'], [0, 0], bot('wheel'));
  step(s, R, 0.05); step(s, N, 0.05); step(s, D, 0.05);
  eq(s.y, 0.5, '칸 사이에서 꺾음');
  run(s, N, 1);
  at(s, 1, 1);
});

test('손을 떼면 가던 칸에서 멈춘다: 누른 채 방향만 틀었다가 떼면 더 가지 않는다', () => {
  const s = mk(['......', '......'], [0, 0], bot('wheel'));
  step(s, R, 0.05); step(s, D, 0.05); run(s, N, 1);
  at(s, 1, 0);
});

test('가는 중에 다른 쪽을 누르고 있으면 칸 가운데에서 꺾고 남은 시간도 이어 간다', () => {
  const s = mk(['......', '......', '......', '......', '......'], [0, 0], bot('wheel'));
  run(s, R, 0.1);
  run(s, D, 0.9);
  eq(s.x, 1.5);
  near(s.x - 0.5 + s.y - 0.5, 3.2, 1e-6, '모두 3.2칸');
  eq(s.facing, [0, 1]);
});

test('반대쪽으로 밀면 칸 사이에서도 바로 돌아선다', () => {
  const s = lane('......', 2, bot('wheel'));
  run(s, R, 0.1);
  const x = s.x;
  step(s, L, 0.05);
  near(s.x, x - 0.16, 1e-6);
  eq(s.facing, [-1, 0]);
  run(s, N, 1);
  at(s, 2, 1);
});

test('누르고 있으면 멈칫하지 않는다: 바퀴 2초에 6.4칸(±0.1)', () => {
  const s = lane('..........', 0, bot('wheel'));
  let last = s.x;
  for (let i = 0; i < 125; i++) { step(s, R, 0.016); near(s.x - last, 3.2 * 0.016, 1e-6, `${i}번째 프레임`); last = s.x; }
  near(s.x - 0.5, 6.4, 0.1);
});

test('빠르기는 play.js와 같다: 모래, 가벼운 몸통, 대시', () => {
  const far = (row, robot, input = R) => { const s = lane(row, 0, robot); run(s, input, 1); return s.x - 0.5; };
  near(far('.'.repeat(12), bot('wheel', 'light')), 3.84, 1e-6);
  near(far('.'.repeat(12), bot('tread')), 1.6, 1e-6);
  near(far('s'.repeat(12), bot('wheel')), 1.5, 1e-6);
  near(far('.'.repeat(12), bot('wheel'), RS), 3.2 * (0.6 * 1.75 + 0.4), 0.13);   // 0.6초 동안 ×1.75(한 프레임 오차)
  // 모래에 들어서는 순간부터 느려진다: 0.5칸은 평지, 그다음은 모래
  const s = lane('.sssss', 0, bot('wheel'));
  run(s, R, 0.5 / 3.2 + 1 / 1.5, (0.5 / 3.2 + 1 / 1.5) / 20);
  near(s.x, 2, 1e-6);
});

test('대시하다 손을 떼면 가던 칸에서 멈춘다', () => {
  const s = lane('............', 1, bot('wheel'));
  eq(types(step(s, RS, 0.05)), ['dash']);
  run(s, RS, 0.1);
  const to = s.go.to[0];
  run(s, UP_BTN, 1);
  at(s, to, 1);
});

test('프레임이 들쭉날쭉해도(0.008~0.05초) 칸을 건너뛰거나 벽에 들어가지 않는다', () => {
  const map = ['.....#....', '.#.#...#..', '...#.#....', '.#.....##.', '....#.....'];
  for (let seed = 1; seed <= 40; seed++) {
    const r = rng(seed), s = mk(map, [0, 0], bot('wheel', seed % 2 ? 'light' : 'core'));
    let cell = [0, 0], input = R;
    for (let i = 0; i < 400; i++) {
      if (r() < 0.1) input = { ...[R, L, U, D][Math.floor(r() * 4)], special: r() < 0.5 };
      step(s, input, 0.008 + r() * 0.042);
      const c = [Math.floor(s.x), Math.floor(s.y)];
      ok(map[c[1]] && map[c[1]][c[0]] === '.', `벽 안 ${s.x},${s.y}`);
      ok(Math.abs(c[0] - cell[0]) + Math.abs(c[1] - cell[1]) <= 1, `칸을 건너뜀 ${cell} → ${c}`);
      ok(s.x % 1 === 0.5 || s.y % 1 === 0.5, `줄에서 벗어남 ${s.x},${s.y}`);
      cell = c;
    }
  }
});

test('비스듬히: 큰 쪽으로 가고, 45도 언저리에서 흔들어도 방향이 바뀌지 않는다', () => {
  eq(gridDir({ rx: 0.8, ry: 0.3 }, [0, 0]), [1, 0]);
  eq(gridDir({ rx: 0.6, ry: 0.7 }, [1, 0]), [1, 0]);
  eq(gridDir({ rx: 0.3, ry: 0.9 }, [1, 0]), [0, 1]);
  eq(gridDir({ rx: -0.6, ry: 0.7 }, [1, 0]), [0, 1], '반대쪽으로 넘어가면 지키지 않는다');
  eq(gridDir({ rx: -0.9, ry: 0.1 }, [1, 0]), [-1, 0]);
  eq(gridDir({ rx: 0, ry: 0 }, [1, 0]), [0, 0]);
  eq(gridDir({ dx: 0, dy: -1 }, [0, 0]), [0, -1], 'rx가 없으면 dx');
  const s = mk(Array(12).fill('.'.repeat(12)), [0, 0], bot('wheel'));
  for (let i = 0; i < 120; i++) { const a = Math.PI / 4 + (i % 2 ? 0.12 : -0.12); step(s, { dx: Math.SQRT1_2, dy: Math.SQRT1_2, rx: Math.cos(a), ry: Math.sin(a) }, 0.016); }
  eq(s.y, 0.5, '지그재그');
  ok(s.x > 6, `x=${s.x}`);
});

test('막힌 쪽으로 밀면 그대로 서서 그쪽을 본다', () => {
  const s = mk(['.#.', '#..', '...'], [1, 1], bot('wheel'));
  const evs = run(s, U, 2.2);
  at(s, 1, 1);
  eq(s.facing, [0, -1]);
  eq(frontCell(s), [1, 0]);
  eq(evs.filter(e => e.type === 'blocked'), [{ type: 'blocked', tile: '#' }, { type: 'blocked', tile: '#' }], '2초에 한 번');
  run(s, L, 0.1);
  eq(frontCell(s), [0, 1]);
  const e = mk(['..'], [0, 0], bot('wheel'));
  eq(run(e, U, 1), [], '지도 끝은 조용히');
  at(e, 0, 0);
});

test('프로펠러: p를 넘는 중 버튼을 떼도 안 떨어지고, 땅 칸에서 내려온다', () => {
  const s = lane('..ppp....', 1, bot('propeller'));
  eq(run(s, R, 0.3).filter(e => e.type === 'blocked').length, 1, '땅에서는 막힘');
  at(s, 1, 1);
  eq(types(run(s, UP_BTN, 0.5)), ['takeoff']);
  while (s.x < 3) step(s, RS, 0.02);
  let evs = run(s, N, 3);
  at(s, 3, 1);
  ok(s.alt >= 0.5, `조리대 위에서 alt=${s.alt}`);
  eq(evs, []);
  // 버튼 없이도 조리대 위를 한 칸씩 간다. 땅 칸에 가면 가운데에서 내려온다
  step(s, R, 0.05); evs = run(s, N, 1);
  at(s, 4, 1);
  eq(evs, []);
  step(s, R, 0.05); evs = run(s, N, 1.5);
  at(s, 5, 1);
  eq(types(evs), ['land']);
  eq(s.alt, 0);
});

test('프로펠러: 계속 밀고 가도 땅 칸 가운데에서 land, 멈칫하지 않는다', () => {
  const s = lane('.p........', 0, bot('propeller'));
  run(s, UP_BTN, 0.5);
  run(s, RS, 0.3);
  let lands = 0;
  for (let i = 0; i < 100; i++) {
    const x = s.x, evs = step(s, R, 0.02);
    near(s.x - x, 0.04, 1e-6, '멈칫');
    if (count(evs, 'land')) { lands++; near((s.x - 0.5) % 1, 0, 0.041, '칸 가운데가 아닌 곳에서 land'); }
    if (s.tiles[1][Math.floor(s.x)] === 'p') ok(s.alt >= 0.5, `조리대 위에서 내려감 ${s.alt}`);
  }
  eq(lands, 1);
  eq(s.alt, 0);
});

test('다리 2칸, 로켓 3칸, 못 내리면 출발 칸으로', () => {
  const hop = (row, sx, move, body, w) => {
    const s = lane(row, sx, bot(move, body), w);
    const evs = [...run(s, RS, 0.05), ...run(s, N, 2)];
    eq(s.alt, 0); at(s, Math.floor(s.x), 1);
    return [Math.floor(s.x) - sx, types(evs).filter(t => t !== 'link')];
  };
  eq(hop('.......', 1, 'legs'), [2, ['jump', 'land']]);
  eq(hop('..g....', 1, 'legs'), [2, ['jump', 'land']]);
  eq(hop('.......', 1, 'legs', 'light'), [2, ['jump', 'land']], '가벼운 몸통도 온 칸');
  eq(hop('.......', 1, 'rocket'), [3, ['rocket', 'land']]);
  eq(hop('.......', 1, 'rocket', 'light'), [3, ['rocket', 'land']]);
  eq(hop('..pp...', 1, 'rocket'), [3, ['rocket', 'land']]);
  eq(hop('..p.#..', 1, 'rocket'), [2, ['rocket', 'land']], '3칸째가 막히면 2칸째');
  // 멀리 못 내리면 한 칸씩 줄여 처음 내릴 수 있는 칸에
  eq(hop('...#...', 1, 'legs'), [1, ['jump', 'land']]);
  eq(hop('...pp..', 1, 'legs'), [1, ['jump', 'land']]);
  eq(hop('...#...', 1, 'rocket'), [1, ['rocket', 'land']]);
  eq(hop('...ppp.', 1, 'rocket'), [1, ['rocket', 'land']]);
  eq(hop('.......', 1, 'legs', 'core', { items: [{ id: 'c', type: 'crate', x: 3, y: 1 }] }), [1, ['jump', 'land']], '나무 상자 위에는 못 내린다');
  const back = m => [0, [m, 'bounceBack', 'land']];
  eq(hop('..pp...', 1, 'legs'), back('jump'));
  eq(hop('..#....', 1, 'legs'), back('jump'));
  eq(hop('..ppp..', 1, 'rocket'), back('rocket'));
  eq(hop('..', 1, 'rocket'), back('rocket'));
});

test('칸 사이에서 뛰어도 가운데에 내리고, 돌아올 때도 가운데로', () => {
  // 두 번째 지도: 1번 칸에서는 한 칸 덜 뛰어 2번 칸, 2번 칸에서는 못 내려 제자리
  for (const [row, move, land] of [['..........', 'legs', c => c + 2], ['...pppppp.', 'rocket', () => 2]]) {
    for (let k = 1; k < 12; k++) {
      const s = lane(row, 1, bot(move));
      run(s, R, k * 0.05);
      const c = Math.floor(s.x);
      step(s, { ...R, special: true }, 0.05); run(s, N, 2);
      at(s, land(c), 1, `${move} ${k}`);
    }
  }
});

test('얼음 ~: 끝나는 첫 칸에서 멈추고, 벽이면 앞에서 멈추고, 떠 있으면 미끄러지지 않는다', () => {
  const flick = (s, input = R) => { step(s, input, 0.05); return run(s, N, 4); };
  let s = lane('..~~~...', 1, bot('wheel'));
  eq(flick(s), []);
  at(s, 5, 1);
  s = lane('..~~~#..', 1, bot('wheel'));
  flick(s);
  at(s, 4, 1);
  flick(s, L);
  at(s, 1, 1, '얼음 위에서 되돌아 나옴');
  s = lane('..~~~...', 1, bot('propeller'));
  run(s, UP_BTN, 0.5);
  step(s, RS, 0.05); run(s, UP_BTN, 2);
  at(s, 2, 1);
  // 미끄러지는 동안에는 다른 쪽을 눌러도 그대로 가고, 1.5배 빠르다
  s = mk(['........', '.~~~~~..', '........'], [0, 1], bot('wheel'));
  run(s, R, 1 / 3.2, 1 / 32);
  near(s.x, 1.5, 1e-6);
  run(s, U, 0.5);
  near(s.x, 1.5 + 0.5 * 4.8, 1e-6);
  eq([s.y, s.go.slide, s.facing], [1.5, true, [1, 0]]);
  // 뛰어서 얼음에 내려도 그쪽으로 미끄러진다
  s = lane('...~~~..', 1, bot('legs'));
  step(s, RS, 0.05); run(s, N, 4);
  at(s, 6, 1);
});

test('얼음 ~: 미끄러지다 도구를 써서 옆을 돌아봐도 가던 쪽으로 끝까지 간다', () => {
  // 재료 통이 길 양옆에 줄지어 있다: 어느 칸에서 눌러도 로봇이 그쪽을 돌아본다
  const bins = [0, 2].flatMap(y => [...'0123456789'].map(x => ({ id: `b${x}${y}`, kind: 'bin', x: +x, y, food: y ? 'banana' : 'milk' })));
  const go = (move, start, first, presses) => {
    const s = createPlay({ id: 'test', medium: 'land', grid: true, map: ['##########', '..~~~~~...', '##########'], start: [start, 1], items: [], boxes: [],
      stations: bins.filter(b => b.y === 0), goal: { type: 'cook', count: 3 } }, { ...bot(move), right: 'claw' });
    step(s, first, 0.05);
    let turned = 0;
    for (let i = 0; i < 80; i++) {
      if (i % presses === 0) useTool(s, 'right');
      if (s.go && s.facing[1]) turned++;
      step(s, N, 0.05);
      if (s.x >= 7.5 && !s.go) break;
    }
    ok(turned > 0, '돌아보지 않음(시험이 헛돎)');
    return s;
  };
  for (const n of [1, 2, 3]) at(go('wheel', 1, R, n), 7, 1, `걸어서 ${n}`);
  at(go('legs', 1, RS, 1), 7, 1, '뛰어서');
});

test('칸 ~: 빠르기는 .과 같고 reachable은 보통 칸처럼 센다', () => {
  for (const m of Object.keys(SPEED.land)) eq(speedOn(m, '~', 'land'), speedOn(m, '.', 'land'), m);
  eq(reachable({ medium: 'land', map: ['.~~.'], start: [0, 0] }, bot('wheel')).size, 4);
});

test('나무 상자: 한 칸씩 밀리고 처음 자리에서 1칸까지만', () => {
  const items = [{ id: 'c', type: 'crate', x: 3, y: 1 }];
  const s = lane('........', 1, bot('wheel', 'tough'), { items }), c = s.crates[0];
  step(s, R, 0.05); run(s, N, 1);
  eq(c.x, 3);
  const evs = [...step(s, R, 0.05), ...run(s, N, 1)];
  at(s, 3, 1);
  eq([c.x, c.y], [4, 1]);
  eq(evs, [{ type: 'push', id: 'c' }]);
  eq(run(s, R, 1), [{ type: 'blocked', tile: 'crate' }], '1칸 넘게는 안 밀림');
  at(s, 3, 1);
  const w = lane('........', 2, bot('wheel'), { items });
  eq(run(w, R, 1), [{ type: 'blocked', tile: 'crate' }], '보통 몸통은 못 민다');
  const b = lane('....#...', 2, bot('tread'), { items });
  eq(run(b, R, 1), [{ type: 'blocked', tile: 'crate' }], '뒤가 막히면 안 밀림');
});

test('상자를 미는 중에 뛰어도 상자와 로봇 모두 칸에 맞는다', () => {
  const s = lane('..........', 2, bot('legs', 'tough'), { items: [{ id: 'c', type: 'crate', x: 3, y: 1 }] });
  run(s, R, 0.1);
  step(s, RS, 0.05); run(s, N, 2);
  eq(s.crates[0].x, 4);
  at(s, Math.floor(s.x), 1);
  ok(Math.floor(s.x) !== 4, '상자와 겹침');
});

test('연결(links): 지나가며 밟아도 한 번 타고, 도착한 칸 가운데에 선다', () => {
  const s = lane('...#....', 0, bot('wheel'), { links: [{ from: [2, 1], to: [5, 1] }, { from: [5, 1], to: [2, 1] }] });
  let evs = [];
  for (let i = 0; i < 40 && !count(evs, 'link'); i++) evs.push(...step(s, R, 0.05));
  eq(evs, [{ type: 'link', from: [2, 1], to: [5, 1] }]);
  at(s, 5, 1);
  eq(run(s, N, 1), [], '바로 되돌아가지 않는다');
  step(s, R, 0.05); run(s, N, 1); at(s, 6, 1);
  step(s, L, 0.05); evs = run(s, N, 1);
  eq(types(evs), ['link'], '나갔다 돌아오면 다시 탄다');
  at(s, 2, 1);
});

test('점프대: 칸 사이에서 튀어 올라도 칸 가운데에 내린다', () => {
  const s = lane('........', 0, bot('wheel'), { fun: [{ move: 'wheel', kind: 'ramp', x: 3, y: 1 }] });
  const evs = [];
  while (!s.air) evs.push(...step(s, R, 0.05));
  eq(types(evs), ['fun']);
  eq(types(run(s, N, 2)), ['land']);
  at(s, 3, 1);
  // 도구를 써서 살필 때 시작돼도 같다(tick 밖)
  const t = lane('........', 0, { ...bot('wheel'), right: 'claw' }, { toys: [{ id: 'g', kind: 'geyser', x: 3, y: 1 }] });
  run(t, R, 0.7); useTool(t, 'right'); run(t, N, 3);
  at(t, Math.floor(t.x), 1);
});

test('움직이다 입력이 끊기고 0.1초마다 5초 → 늘 칸 가운데에서 끝난다(무작위 200번)', () => {
  const map = ['..~~~.g..p', '.#..~...pp', '....~#.s..', 'pp.~~~.r..', '..g.......', '.#..p.~~~~'];
  const moves = ['wheel', 'propeller', 'legs', 'rocket', 'tread'], bodies = ['core', 'light', 'tough'];
  const extra = {
    items: [{ id: 'c', type: 'crate', x: 6, y: 4 }], links: [{ from: [9, 2], to: [0, 4] }],
    fun: [{ move: 'wheel', kind: 'ramp', x: 2, y: 2 }], toys: [{ id: 't', kind: 'trampoline', x: 3, y: 4 }],
  };
  for (let seed = 1; seed <= 200; seed++) {
    const r = rng(seed), s = mk(map, [0, 0], bot(moves[seed % 5], bodies[seed % 3]), extra);
    let input = N;
    const n = 40 + r() * 200;
    for (let i = 0; i < n; i++) {
      if (r() < 0.15) { const a = r() * Math.PI * 2; input = { dx: Math.cos(a), dy: Math.sin(a), rx: Math.cos(a), ry: Math.sin(a), special: r() < 0.4 }; }
      if (r() < 0.05) input = N;
      step(s, input, 0.008 + r() * 0.042);
      ok(Math.abs(s.facing[0]) + Math.abs(s.facing[1]) === 1, `facing ${s.facing}`);
    }
    run(s, N, 5, 0.1);
    const who = `${seed}번 ${s.ab.move}`, x = Math.floor(s.x), y = Math.floor(s.y), t = s.tiles[y][x];
    at(s, x, y, who);
    eq(s.air, null, who);
    ok(speedOn(s.ab.move, t, 'land') > 0 ? s.alt === 0 || s.crates.some(c => c.x === x && c.y === y) : s.alt >= 0.5, `${who} ${t} alt=${s.alt}`);
    ok(s.crates.every(c => Number.isInteger(c.x) && Number.isInteger(c.y)), who);
  }
});

test('큰 쪽이 막혔으면 절반 넘게 민 다른 쪽으로 간다', () => {
  const push = (rx, ry) => ({ dx: Math.SQRT1_2, dy: Math.SQRT1_2 * Math.sign(ry), rx, ry, special: false });
  const wall = ['..#', '..#', '..#', '...', '###'];
  let s = mk(wall, [1, 0], bot('wheel'));
  eq(run(s, push(0.8, 0.5), 0.5), [], '막힘 알림 없이');
  eq(s.x, 1.5); near(s.y, 2.1, 1e-6); eq(s.facing, [0, 1]);
  run(s, push(0.8, 0.5), 1);
  at(s, 2, 3, '오른쪽이 열리면 다시 오른쪽');
  s = mk(wall, [1, 0], bot('wheel'));
  run(s, push(0.8, 0.2), 1);
  at(s, 1, 0); eq(s.facing, [1, 0]);
  s = mk(wall, [1, 1], bot('wheel'));
  run(s, { dx: Math.SQRT1_2, dy: Math.SQRT1_2, special: false }, 0.2);   // 자판 대각선
  eq([s.x, s.facing], [1.5, [0, 1]]);
  // 톡 비스듬히 밀어도 한 칸
  s = mk(wall, [1, 0], bot('wheel'));
  step(s, push(0.8, 0.5), 0.016); run(s, N, 1);
  at(s, 1, 1);
  // 둘 다 막히면 큰 쪽을 보고 가만히
  s = mk(['..#', '.##'], [1, 0], bot('wheel'));
  for (let i = 0; i < 60; i++) { step(s, push(0.8, 0.6 + (i % 2) * 0.1), 0.016); at(s, 1, 0); eq(s.facing, [1, 0], `${i}번째 프레임`); }
  // 뛸 때도: 오른쪽에 못 내리면 아래로
  s = mk(['..#', '..#', '..#'], [1, 0], bot('legs'));
  step(s, { ...push(0.8, 0.5), special: true }, 0.05); run(s, N, 2);
  at(s, 1, 2);
});

// 35도 비스듬히: 큰 쪽은 아래, 다른 쪽도 절반 넘게 밀고 있다
const SLANT = { dx: Math.SQRT1_2, dy: Math.SQRT1_2, rx: Math.sin(35 * Math.PI / 180), ry: Math.cos(35 * Math.PI / 180), special: false };

test('프로펠러: 떠오르는 동안에는 옆으로 새지 않고 기다렸다가 한 칸짜리 조리대를 넘는다', () => {
  const map = ['.......', '###p###', '.......'], s = mk(map, [3, 0], bot('propeller'));
  const evs = [];
  for (let i = 0; i < 200 && s.y < 2.5; i++) { evs.push(...step(s, { ...SLANT, special: true }, 0.016)); if (s.y < 2.5) eq([s.x, s.facing], [3.5, [0, 1]], `${i}번째 프레임`); }
  eq(s.y, 2.5, '못 넘음');
  eq(types(evs), ['takeoff']);
  // 버튼을 안 눌러 넘을 수 없거나, 떠도 못 넘는 벽이면 전처럼 옆으로 간다
  const low = mk(map, [3, 0], bot('propeller'));
  run(low, SLANT, 0.2);
  ok(low.x > 3.5, '땅에서 멈춰 섬');
  const wall = mk(map, [2, 0], bot('propeller'));
  run(wall, { ...SLANT, special: true }, 0.2);
  ok(wall.x > 2.5, '벽 앞에서 기다림');
});

test('막힌 칸이 팬·재료 통·식탁이면 옆으로 새지 않고 그쪽을 바라본다', () => {
  const stations = [{ id: 'pan1', kind: 'pan', x: 1, y: 1 }, { id: 'b1', kind: 'bin', x: 3, y: 1, food: 'banana' }];
  for (const [x, facing] of [[1, [0, 1]], [3, [0, 1]], [2, [1, 0]]]) {   // 2번 칸 아래는 그냥 조리대
    const s = mk(['......', 'pppppp', '......'], [x, 0], bot('wheel'), { stations });
    step(s, SLANT, 0.05);
    eq(s.facing, facing, `${x}번 칸`);
    eq(s.x === x + 0.5, facing[1] === 1, `${x}번 칸 x=${s.x}`);
  }
  const s = mk(['......', 'pppppp', '......'], [1, 0], bot('wheel'), { stations });
  run(s, SLANT, 2);
  at(s, 1, 0); eq(frontCell(s), [1, 1]);
  // 떠 있으면 조리대 위 팬도 그대로 넘어간다
  const f = mk(['......', 'pppppp', '......'], [1, 0], bot('propeller'), { stations });
  for (let i = 0; i < 200 && f.y < 2.5; i++) step(f, { ...SLANT, rx: 0, special: true }, 0.016);
  eq([f.x, f.y], [1.5, 2.5]);
});

test('멈췄다 돌아오면(calm) 가던 칸 가운데까지만 간다', () => {
  const s = lane('..........', 1, bot('wheel'));
  step(s, R, 0.05); step(s, N, 0.05); step(s, R, 0.05);
  grid.calm(s);
  run(s, N, 2);
  at(s, 2, 1);
});

test('world.pause가 기억해 둔 톡 밀기를 지운다', () => {
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;left:0;top:0;width:640px;height:480px';
  const canvas = document.createElement('canvas');
  root.append(canvas); document.body.append(root);
  const s = createPlay({ ...REGIONS.kitchen, grid: true }, bot('wheel'));
  const h = startWorld(canvas, s, {}, { nextFrame: () => {} });
  try {
    s.next = [[1, 0]]; s.stick = [1, 0];
    h.pause(true);
    eq([s.next, s.stick], [null, [0, 0]]);
  } finally { h.stop(); root.remove(); }
});

test('조이스틱을 누른 채 연결 칸에 뛰어내리거나 튀어 내려도 먼저 탄다', () => {
  let s = lane('....#...', 1, bot('legs'), { links: [{ from: [3, 1], to: [6, 1] }] });
  let evs = step(s, RS, 0.05);
  while (!count(evs, 'land')) evs.push(...step(s, R, 0.05));
  evs.push(...step(s, R, 0.05));
  eq(types(evs), ['jump', 'land', 'link']);
  ok(s.x >= 6.5, `x=${s.x}`);
  s = lane('......#...', 1, bot('wheel'), { links: [{ from: [3, 1], to: [7, 1] }], fun: [{ move: 'wheel', kind: 'ramp', x: 3, y: 1 }] });
  evs = [];
  for (let i = 0; i < 40; i++) evs.push(...step(s, R, 0.05));
  eq(types(evs).slice(0, 3), ['fun', 'land', 'link']);
  ok(s.x >= 7.5, `x=${s.x}`);
});

test('나무 상자를 미는 중에 튀어 올라도 그대로 튀고 칸에 맞게 내린다', () => {
  const s = lane('.........', 2, bot('wheel', 'tough'), {
    items: [{ id: 'c', type: 'crate', x: 3, y: 1 }], fun: [{ move: 'wheel', kind: 'ramp', x: 3, y: 1 }],
  });
  const evs = [];
  while (!s.air) evs.push(...step(s, R, 0.05));
  eq(types(evs), ['push', 'fun']);
  step(s, N, 0.05);
  ok(s.air && s.air.kind === 'bounce' && s.alt > 0, '튀어 오르기가 취소됨');
  eq(types(run(s, N, 2)), ['land']);
  at(s, 3, 1);
  eq([s.crates[0].x, s.crates[0].y], [4, 1]);
});

// 격자가 아닌 곳: 격자 이동을 넣기 전 play.js로 잰 값
const FREE = `mars wheel 9.149824 25.627990 131848.6721 blocked11 dash41 toy7
mars propeller 8.105169 26.133483 136822.0040 blocked6 land28 takeoff29 toy2
mars rocket 9.101469 24.043305 117101.8233 blocked3 box1 land31 rocket32 toy5
mars legs 9.793250 25.492611 104981.3450 blocked5 jump38 land37 toy10
sea screw 8.413318 25.627991 127998.1624 blocked4 dive41 toy6
sea tread 9.649995 17.350004 88282.6103 blocked18 toy2`;
function freeTrace() {
  const out = [];
  for (const [id, move, body] of [['mars', 'wheel', 'tough'], ['mars', 'propeller', 'light'], ['mars', 'rocket', 'core'], ['mars', 'legs', 'light'], ['sea', 'screw', 'core'], ['sea', 'tread', 'tough']]) {
    const r = rng(7), s = createPlay(REGIONS[id], bot(move, body));
    const kinds = {};
    let input = N, sum = 0;
    for (let i = 0; i < 3000; i++) {
      if (r() < 0.06) { const a = Math.floor(r() * 8) * Math.PI / 4; input = { dx: Math.cos(a), dy: Math.sin(a), rx: 0.3, ry: -0.9, special: r() < 0.4 }; }
      for (const e of step(s, input, 0.008 + r() * 0.042)) kinds[e.type] = (kinds[e.type] || 0) + 1;
      sum += s.x + s.y * 2 + s.alt * 3 + s.facing[0];
      ok(!s.go, '격자로 감');
    }
    out.push([id, move, s.x.toFixed(6), s.y.toFixed(6), sum.toFixed(4), Object.keys(kinds).sort().map(k => k + kinds[k]).join(' ')].join(' '));
  }
  return out.join('\n');
}
test('grid가 아닌 지역은 예전과 똑같다', () => { eq(freeTrace(), FREE); });

test('조이스틱: 자르지 않은 벡터 rx, ry를 함께 준다', () => {
  const root = document.createElement('div');
  root.innerHTML = '<style>.stick{position:fixed;left:0;top:0;width:200px;height:200px}</style>';
  document.body.append(root);
  const input = initInput(root), stick = root.querySelector('.stick');
  const touch = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, clientX: x, clientY: y }));
  try {
    eq(input.read(), { dx: 0, dy: 0, rx: 0, ry: 0, special: false });
    touch(stick, 'pointerdown', 180, 130);
    let r = input.read();
    eq([r.dx, r.dy], [1, 0]);
    near(r.rx, 0.8, 1e-9); near(r.ry, 0.3, 1e-9);
    touch(window, 'pointermove', 400, 500);   // 밖으로 끌어도 1을 넘지 않는다
    r = input.read();
    near(Math.hypot(r.rx, r.ry), 1, 1e-9); near(r.rx / r.ry, 0.75, 1e-9);
    touch(window, 'pointermove', 110, 100);   // 가운데 쉬는 범위
    r = input.read();
    eq([r.dx, r.dy, r.rx, r.ry], [0, 0, 0, 0]);
    touch(window, 'pointermove', 180, 100);
    input.pause(true); input.pause(false);
    eq([input.read().rx, input.read().dx], [0, 0], '멈췄다 돌아오면 놓은 것으로');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    r = input.read();
    eq([r.dx, r.dy, r.rx, r.ry], [0, -1, 0, -1]);
  } finally { input.destroy(); root.remove(); }
});

// ── 카메라(world.js): 식당은 한 화면에 멈춰 있고, 다른 지역은 로봇을 따라간다 ──
const SIZES = [[1366, 1024], [1024, 768], [768, 1024], [984, 1092], [1092, 984], [812, 375], [667, 375], [375, 812]];
// 진짜 style.css를 쓰는 화면을 w×h로 열어 지역을 켠다. go(n): n프레임 돌린다, cover(): 화면을 덮는 버튼들 { name, x, y, w, h, round }
async function screen(w, h, region, robot, fn, hooks = {}) {
  const f = document.createElement('iframe');
  f.style.cssText = `position:fixed;left:-3000px;top:0;border:0;width:${w}px;height:${h}px`;
  f.srcdoc = `<!DOCTYPE html><link rel="stylesheet" href="${new URL('../style.css', import.meta.url)}"><div id="world"><canvas></canvas><div id="nova"><div class="orb"></div></div></div>`;
  document.body.append(f);
  await new Promise(r => { f.onload = r; });
  const root = f.contentDocument.querySelector('#world'), s = createPlay(region, robot, { boxes: [], dex: [] });
  let cb, t = 0;
  const g = startWorld(root.querySelector('canvas'), s, new Map(), Object.assign(hooks, { nextFrame: x => { cb = x; } }));
  const cover = () => ['.stick', '.tool[data-side="left"]', '.tool[data-side="right"]', '.sp', '.orb', '.back', '.dexbtn', '.orders'].map(q => {
    const e = root.querySelector(q), b = e.getBoundingClientRect();
    ok(b.width > 20 && b.height > 20, `${q}가 안 보임(시험이 헛돎)`);
    return { name: q, x: b.x, y: b.y, w: b.width, h: b.height, round: ['.stick', '.tool', '.sp', '.orb'].some(c => q.startsWith(c)) };
  });
  try {
    await fn({ s, g, root, cover, go: n => { for (let i = 0; i < n; i++) cb(t += 50); },
      size: (W, H) => { f.style.width = `${W}px`; f.style.height = `${H}px`; } });
  } finally { g.stop(); f.remove(); }
}
const ARMED = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' };
// 칸의 가운데 80%가 버튼에 덮이나(동그란 버튼은 동그라미로)
function hidden(c, b) {
  const p = c.w * 0.1, l = c.x + p, r = c.x + c.w - p, t = c.y + p, d = c.y + c.h - p;
  if (!b.round) return l < b.x + b.w && r > b.x && t < b.y + b.h && d > b.y;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  return Math.hypot(Math.max(l - cx, 0, cx - r), Math.max(t - cy, 0, cy - d)) < b.w / 2;
}
const SIDES = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const sidesOf = o => SIDES.map(([x, y]) => [o.x + x, o.y + y]).filter(([x, y]) => (REGIONS.kitchen.map[y] || '')[x] === '.');

// w×h에서 기구·선반·손님·먹보 통마다 다가설 수 있는 모든 칸에 서 보고, 화면 밖이거나 버튼에 가리는 것을 모은다
async function lost(w, h) {
  const out = [];
  await screen(w, h, REGIONS.kitchen, ARMED, async ({ s, g, cover, go }) => {
    go(2);
    const covers = cover(), tool = covers.find(b => b.name.includes('left')), n = tool.w / 2;
    covers.push({ name: '할 일 배지', x: tool.x - tool.w * 0.12, y: tool.y - tool.w * 0.12, w: n, h: n, round: true });   // 도구 버튼 왼쪽 위(style.css .todo)
    for (const o of REGIONS.kitchen.stations) for (const [x, y] of sidesOf(o)) {
      Object.assign(s, { x: x + 0.5, y: y + 0.5, go: null });   // 좁은 화면은 따라가니 그 앞에 선 다음에 본다
      go(80);
      const f = g.fit(), T = f.w / 12, at = (u, v) => ({ x: f.x + u * T, y: f.y + v * T, w: T, h: T }), c = at(o.x, o.y);
      const off = q => q.x < -0.5 || q.x + T > w + 0.5 || q.y < -0.5 || q.y + T > h + 0.5;
      for (const [what, bad] of [['화면 밖', off(c)], ['로봇이 화면 밖', off(at(x, y))], ...covers.map(b => [b.name, hidden(c, b)])]) if (bad) out.push(`${w}×${h} ${o.id} (${x},${y}): ${what}`);
    }
  });
  return out;
}
test('여섯 크기에서 station이 조종 버튼과 주문표에 가리지 않는다', async () => {
  for (const [w, h] of SIZES) eq(await lost(w, h), []);
});
test('정사각에 가까운 화면(폭/높이 1.0~1.3)에서도 station이 가리지 않는다', async () => {
  for (const [w, h] of [[1092, 1092], [1092, 1000], [1092, 960], [1092, 940], [1092, 900], [1092, 850], [1024, 900], [820, 740], [720, 640], [660, 600]]) {
    eq(await lost(w, h), []);
    await screen(w, h, REGIONS.kitchen, ARMED, async ({ s, g, go }) => {
      const xs = [1.5, 5.5, 10.5].map(x => { Object.assign(s, { x, y: 2.5, go: null }); go(80); return g.fit().x; });
      ok(xs.every(x => Math.abs(x - xs[0]) < 0.01) && g.fit().w >= Math.min(w, h * 1.1) * 0.8, `${w}×${h} 카메라가 움직이거나 작음 ${xs} ${g.fit().w}`);
    });
  }
});
test('다 안 들어가는 낮은 화면(주소창이 보이는 휴대폰 가로)에서는 따라가서, 다가선 station이 언제나 보인다', async () => {
  for (const [w, h] of [[667, 331], [640, 360], [568, 320]]) eq(await lost(w, h), []);
});

test('칸은 44px 이상, 좁으면 가로로만 따라간다', async () => {
  for (const [w, h] of SIZES) await screen(w, h, REGIONS.kitchen, ARMED, async ({ s, g, go }) => {
    const at = (x, y) => { Object.assign(s, { x: x + 0.5, y: y + 0.5, go: null }); go(80); return { ...g.fit() }; };
    const spots = [[1, 2], [10, 2], [1, 6], [10, 6], [5, 3]].map(c => at(...c)), T = g.fit().w / 12, msg = `${w}×${h}`;
    ok(T >= 44, `${msg} 칸 ${T}`);
    near(g.fit().h, T * 8, 1e-6);
    for (const f of spots) eq([f.y, f.w, f.h], [spots[0].y, spots[0].w, spots[0].h], `${msg} 세로나 크기가 움직임`);
    if (g.fit().w <= w) for (const f of spots) near(f.x, (w - f.w) / 2, 1e-6, `${msg} 가운데가 아님`);
    else {
      eq(T, 44, `${msg} 좁은데 칸이 큼`);
      near(spots[0].x, 0, 0.5, '왼쪽 끝'); near(spots[1].x, w - g.fit().w, 0.5, '오른쪽 끝');
    }
    // 넓은 화면은 남는 자리를 다 쓴다: 가로나 세로 가운데 하나는 꽉 찬다
    if (T > 44) ok(T * 12 > w - 24 || T * 8.35 > h * 0.55, `${msg} 칸 ${T}이 작음`);
  });
});

test('식당에서는 날아올라도 줌이 그대로다', async () => {
  await screen(1024, 768, REGIONS.kitchen, { ...ARMED, move: 'propeller' }, async ({ s, g, go }) => {
    go(2);
    const was = { ...g.fit() };
    ok(was.w > 0, 'fit 없음');
    s.alt = 1; go(1);
    eq({ ...g.fit() }, was); s.alt = 1; go(10); eq({ ...g.fit() }, was);
  });
});

test('화면을 돌리면 다시 맞는다', async () => {
  await screen(1024, 768, REGIONS.kitchen, ARMED, async ({ g, root, go, size, cover }) => {
    go(2);
    const wide = { ...g.fit() };
    size(768, 1024); go(2);
    ok(root.classList.contains('port'), '세로 배치가 아님');
    const T = g.fit().w / 12;
    ok(T >= 44 && T !== wide.w / 12 && g.fit().w <= 768, `세로 칸 ${T}`);
    ok(g.fit().y >= cover().find(b => b.name === '.orders').y, '주문표 위로 올라감');
    size(1024, 768); go(2);
    eq({ ...g.fit() }, wide);
  });
});

// 바꾸기 전 world.js로 적어 둔 로봇의 화면 자리: 시작한 자리 / 왼쪽 아래로 옮긴 바로 다음 / 따라잡은 뒤 / 지도 가운데
const CAMERA = `mars 1366 1024 512.00,512.00 219.43,2413.71 219.43,512.00 683.00,512.00
sea 1366 1024 365.71,512.00 219.43,2603.89 219.43,512.00 683.00,512.00
town 1366 1024 683.00,634.88 -1951.48,2536.59 219.43,634.88 683.00,634.88
mars 812 375 187.50,187.50 80.36,883.93 80.36,187.50 406.00,187.50
sea 812 375 133.93,187.50 80.36,953.57 80.36,187.50 406.00,187.50
town 812 375 406.00,232.50 -613.33,906.90 80.36,169.57 406.00,232.50
mars 375 812 187.50,300.45 80.36,1073.90 80.36,520.53 187.50,300.45
sea 375 812 133.93,241.07 80.36,1104.95 80.36,520.53 187.50,300.45
town 375 812 187.50,300.45 -755.36,1073.90 80.36,520.53 187.50,300.45`;
test('다른 지역 카메라는 전과 같다', async () => {
  const out = [];
  for (const [w, h] of [[1366, 1024], [812, 375], [375, 812]]) for (const id of ['mars', 'sea', 'town']) {
    await screen(w, h, REGIONS[id], { body: 'core', move: id === 'sea' ? 'screw' : 'propeller', left: 'claw', right: 'lamp' }, async ({ s, g, go }) => {
      eq(g.fit(), null);
      const l = [], p = () => { const q = g.robotScreen(); l.push([q.x, q.y].map(v => v.toFixed(2)).join(',')); };
      go(2); p();
      Object.assign(s, { x: 1.5, y: REGIONS[id].map.length - 1.5 }); go(1); p(); go(60); p();
      Object.assign(s, { x: 20.3, y: 12.7 }); go(60); p();
      out.push([id, w, h, ...l].join(' '));
    });
  }
  eq(out.join('\n'), CAMERA);
});

test('고장 하나가 다른 고장을 가리지 않는다: 부른 곳마다 다섯 번까지 적고, 게임은 계속 돈다', async () => {
  const boom = msg => () => { throw new Error(msg); }, hooks = {};
  await screen(812, 375, REGIONS.kitchen, ARMED, async ({ s, g, go }) => {
    const real = console.error, seen = {};
    console.error = err => { const m = (err && err.message) || String(err); seen[m] = (seen[m] || 0) + 1; };
    try {
      g.fx.update = boom('연출'); g.fx.pose = boom('몸짓');
      go(20);
      hooks.busy = boom('주문표');   // 나중에 난 고장(주문표를 고칠 때 묻는다)
      const t = s.t;
      go(20);
      ok(s.t > t, '게임이 멈춤');
    } finally { console.error = real; }
    eq([seen['연출'], seen['몸짓'], seen['주문표']], [5, 5, 5]);
  }, hooks);
});
