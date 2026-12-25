// 탐험 움직임(play.js) 검사: 작은 가짜 지역에서 속도, 막힘, 날기, 점프, 로켓을 본다.
import { test, eq, ok, near } from './harness.js';
import { createPlay, step, useTool, goalProgress } from '../play.js';
import { REGIONS } from '../regions.js';
import { speedOn } from '../rules.js';

const bot = (move, body = 'core') => ({ body, move, left: null, right: null });
// 같은 줄을 세 번 쌓은 지도. 로봇은 가운데 줄(y=1)의 sx 칸에서 시작한다.
const strip = (row, sx = 0, medium = 'land') => ({ id: 'test', medium, map: [row, row, row], start: [sx, 1], items: [], boxes: [] });
const R = { dx: 1, dy: 0, special: false };
// dt초씩 n번. 난 이벤트를 모두 모아 돌려준다
function run(s, input, n, dt = 0.1) {
  const all = [];
  for (let i = 0; i < n; i++) all.push(...step(s, input, dt));
  return all;
}
const types = evs => evs.map(e => e.type);

test('처음 상태: 시작 칸 가운데, 땅 위, 지도 사본', () => {
  const r = strip('.....', 2);
  const s = createPlay(r, bot('wheel'), { boxes: [] });
  eq([s.x, s.y], [2.5, 1.5]);
  eq(s.alt, 0);
  eq(s.air, null);
  eq(s.tiles, r.map);
  ok(s.tiles !== r.map, '지도를 그대로 씀(사본이 아님)');
});

test('평지에서 바퀴 1초 = 3.2칸', () => {
  const s = createPlay(strip('..............'), bot('wheel'));
  const x0 = s.x;
  run(s, R, 10);
  near(s.x - x0, 3.2, 0.1);
  eq(s.facing, [1, 0]);
});

test('모래에서 바퀴는 1.5칸', () => {
  const s = createPlay(strip('ssssssssss'), bot('wheel'));
  const x0 = s.x;
  run(s, R, 10);
  near(s.x - x0, 1.5, 0.1);
});

test('물 앞에서 바퀴는 멈추고 blocked(w), 같은 땅은 2초에 한 번', () => {
  const s = createPlay(strip('..wwww'), bot('wheel'));
  const first = run(s, R, 22);                // 2.2초
  near(s.x, 2 - 0.35, 0.02, '물가에 바짝 붙어 멈춤');
  const b1 = first.filter(e => e.type === 'blocked');
  eq(b1, [{ type: 'blocked', tile: 'w' }]);
  const more = run(s, R, 8);                  // 3.0초까지
  eq(more.filter(e => e.type === 'blocked').length, 1, '2초 뒤 다시 한 번');
  near(s.x, 1.65, 0.02);
});

test('프로펠러: 누르지 않으면 구덩이 앞에서 멈춤', () => {
  const s = createPlay(strip('..pp....'), bot('propeller'));
  const evs = run(s, R, 15);
  ok(s.x < 2, '구덩이로 들어감');
  ok(evs.some(e => e.type === 'blocked' && e.tile === 'p'));
});

test('프로펠러: 누른 채 구덩이를 건너면 건넘, 건넌 뒤 떼면 내려옴', () => {
  const s = createPlay(strip('..pp....'), bot('propeller'));
  const up = run(s, { dx: 0, dy: 0, special: true }, 5);     // 0.5초 떠오름
  eq(types(up), ['takeoff']);
  near(s.alt, 1, 1e-9);
  run(s, { dx: 1, dy: 0, special: true }, 30);                // 3초 = 6칸
  ok(s.x > 5, `건너지 못함 x=${s.x}`);
  const down = run(s, { dx: 0, dy: 0, special: false }, 6);
  eq(s.alt, 0);
  eq(types(down), ['land']);
});

test('프로펠러: 구덩이 위에서 떼면 못 내려옴(alt 유지)', () => {
  const s = createPlay(strip('..pppp....'), bot('propeller'));
  run(s, { dx: 0, dy: 0, special: true }, 5);
  // 구덩이 한가운데(x≈3.5)까지
  while (s.x < 3.5) step(s, { dx: 1, dy: 0, special: true }, 0.02);
  const evs = run(s, { dx: 0, dy: 0, special: false }, 20);  // 2초 동안 뗌
  ok(s.alt > 0, '구덩이에 내려앉음');
  ok(!types(evs).includes('land'));
  // 떠 있는 채로 건너편까지 가면 내려온다
  run(s, { dx: 1, dy: 0, special: false }, 15);
  ok(s.x > 6, `건너편까지 못 감 x=${s.x}`);
  run(s, { dx: 0, dy: 0, special: false }, 6);
  eq(s.alt, 0);
});

test('다리 점프: 좁은 틈 건넘', () => {
  const s = createPlay(strip('..g....', 1), bot('legs'));
  const evs = run(s, { dx: 1, dy: 0, special: true }, 1);
  eq(types(evs), ['jump']);
  ok(s.alt > 0 && s.air && s.air.kind === 'jump');
  const rest = run(s, { dx: 0, dy: 0, special: false }, 6);
  eq(types(rest), ['land']);
  near(s.x, 3.5, 1e-6);
  eq(s.alt, 0);
  eq(s.air, null);
});

test('다리 점프: 넓은 구덩이 앞에서는 bounceBack, 출발 칸으로 돌아옴', () => {
  const s = createPlay(strip('..pp...', 1), bot('legs'));
  const evs = run(s, { dx: 1, dy: 0, special: true }, 1);
  const rest = run(s, { dx: 0, dy: 0, special: false }, 12);
  eq(types([...evs, ...rest]), ['jump', 'bounceBack', 'land']);
  near(s.x, 1.5, 1e-6);
  eq(s.alt, 0);
});

test('점프는 벽을 넘지 않고 벽 앞에 내려앉음', () => {
  const s = createPlay(strip('...#...', 1), bot('legs'));
  run(s, { dx: 1, dy: 0, special: true }, 1);
  run(s, { dx: 0, dy: 0, special: false }, 12);
  ok(s.x < 3 - 0.34, `벽을 넘음 x=${s.x}`);
  eq(s.alt, 0);
});

test('로켓: 3칸 날아감(2칸 구덩이 건넘)', () => {
  const s = createPlay(strip('..pp.....', 1), bot('rocket'));
  const evs = run(s, { dx: 1, dy: 0, special: true }, 1);
  eq(types(evs), ['rocket']);
  const rest = run(s, { dx: 0, dy: 0, special: false }, 10);
  eq(types(rest), ['land']);
  near(s.x, 4.5, 1e-6);
});

test('가벼운 몸통은 1.2배, 점프 거리 2.5칸', () => {
  const s = createPlay(strip('..............'), bot('wheel', 'light'));
  const x0 = s.x;
  run(s, R, 10);
  near(s.x - x0, 3.2 * 1.2, 0.1);
  const j = createPlay(strip('..........', 1), bot('legs', 'light'));
  run(j, { dx: 1, dy: 0, special: true }, 1);
  run(j, { dx: 0, dy: 0, special: false }, 6);
  near(j.x - 1.5, 2.5, 1e-6);
});

test('물속 지역 스크루는 해구 위도 감', () => {
  const s = createPlay(strip('..ppp.....', 0, 'water'), bot('screw'));
  run(s, R, 15);
  ok(s.x > 4.5, `해구에서 멈춤 x=${s.x}`);
});

test('바퀴 대시는 0.6초 1.75배, 스크루 잠수 돌진은 물에서만', () => {
  const s = createPlay(strip('....................'), bot('wheel'));
  const evs = run(s, { dx: 1, dy: 0, special: true }, 1);
  eq(types(evs), ['dash']);
  run(s, { dx: 1, dy: 0, special: false }, 5);
  near(s.x - 0.5, 3.2 * 1.75 * 0.6, 0.1);
  const land = createPlay(strip('..........'), bot('screw'));
  eq(types(run(land, { dx: 1, dy: 0, special: true }, 1)), [], '땅에서 잠수 돌진');
  const sea = createPlay(strip('..........', 0, 'water'), bot('screw'));
  eq(types(run(sea, { dx: 1, dy: 0, special: true }, 1)), ['dive']);
});

test('대각선으로 벽을 따라 미끄러짐, 좁은 길 입구에서 가운데로 맞춰 줌', () => {
  const r = { id: 't', medium: 'land', start: [0, 1], items: [], boxes: [], map: [
    '##########',
    '..........',
    '##########',
  ] };
  const s = createPlay(r, bot('wheel'));
  run(s, { dx: Math.SQRT1_2, dy: Math.SQRT1_2, special: false }, 8);
  ok(s.x > 2, `벽에 걸려 멈춤 x=${s.x}`);
  near(s.y, 2 - 0.35, 0.02);
  // 한 칸짜리 길 입구: 길보다 조금 아래에 서 있어도 들어간다
  const g = { id: 't', medium: 'land', start: [0, 1], items: [], boxes: [], map: [
    '....######',
    '..........',
    '....######',
  ] };
  const t = createPlay(g, bot('wheel'));
  t.y = 1.75;
  run(t, R, 16);
  ok(t.x > 5, `입구에서 막힘 x=${t.x} y=${t.y}`);
});

test('로켓: 3칸째에 못 내리면 2칸째에 내림(. p . w)', () => {
  const s = createPlay(strip('.p.w....'), bot('rocket'));
  run(s, { dx: 1, dy: 0, special: true }, 1);
  const rest = run(s, { dx: 0, dy: 0, special: false }, 12);
  eq(types(rest), ['land']);
  near(s.x, 2.5, 1e-6);
});

test('엘리베이터(links): 들어가면 건너편으로, 바로 되돌아가지 않음, 나갔다 오면 다시', () => {
  const r = { ...strip('..........'), links: [{ from: [2, 1], to: [8, 1] }, { from: [8, 1], to: [2, 1] }] };
  const s = createPlay(r, bot('wheel'));
  const evs = run(s, R, 5);
  eq(evs.filter(e => e.type === 'link'), [{ type: 'link', from: [2, 1], to: [8, 1] }]);
  ok(s.x >= 8.5, `건너편으로 안 감 x=${s.x}`);
  eq(types(run(s, { dx: 0, dy: 0, special: false }, 5)), [], '바로 되돌아감');
  while (s.x < 9.3) step(s, R, 0.05);           // 도착 칸에서 나갔다가
  const back = run(s, { dx: -1, dy: 0, special: false }, 6);   // 다시 들어오면
  ok(back.some(e => e.type === 'link'), '다시 안 탐');
  ok(s.x < 3, `되돌아오지 않음 x=${s.x}`);
});

test('막힘 알림은 정말 막혔을 때만: 벽 따라 미끄러질 때·지도 끝·프로펠러 떠오르는 중에는 없음', () => {
  const r = { id: 't', medium: 'land', start: [0, 1], items: [], boxes: [], map: ['##########', '..........', '##########'] };
  const s = createPlay(r, bot('wheel'));
  eq(run(s, { dx: Math.SQRT1_2, dy: Math.SQRT1_2, special: false }, 8).filter(e => e.type === 'blocked'), [], '미끄러지는데 막힘');
  const e = createPlay(strip('.....'), bot('wheel'));
  eq(types(run(e, { dx: -1, dy: 0, special: false }, 10)), [], '지도 끝에서 벽 대사');
  near(e.x, 0.35, 0.02);
  const p = createPlay(strip('.pp.....'), bot('propeller'));
  const up = run(p, { dx: 1, dy: 0, special: true }, 20);
  eq(up.filter(x => x.type === 'blocked'), [], '떠오르는 중에 구덩이 대사');
  ok(p.x > 3.5, `못 건넘 x=${p.x}`);
});

// ── 도구, 목표, 상자, 놀거리 ──
// 팔 도구를 단 로봇과 작은 가짜 지역
const arms = (move, left, right, body = 'core') => ({ body, move, left, right });
const area = (rows, more = {}) => ({ id: 't', medium: 'land', map: rows, start: [0, 1], items: [], boxes: [], ...more });
const row3 = (row, more) => area([row, row, row], more);
// 로봇을 (x, y) 칸 좌표에 세우고 바라보는 쪽을 정한다
const put = (s, x, y, facing = [1, 0]) => { s.x = x; s.y = y; s.facing = facing; };
const item = (s, id) => s.items.find(i => i.id === id);
const pick = (evs, type) => evs.filter(e => e.type === type);
// (tx, ty) 칸 가운데까지 몰고 간다(못 가면 실패)
function drive(s, tx, ty, label = '') {
  const gx = tx + 0.5, gy = ty + 0.5, all = [];
  for (let i = 0; i < 4000; i++) {
    const dx = gx - s.x, dy = gy - s.y, d = Math.hypot(dx, dy);
    if (d < 0.08 && !s.air) return all;
    const k = d < 0.3 ? 0.3 : 1;   // 거의 다 오면 천천히
    all.push(...step(s, { dx: dx / d * k, dy: dy / d * k, special: false }, 0.03));
  }
  throw new Error(`${label} (${tx},${ty})까지 못 감: x=${s.x.toFixed(2)} y=${s.y.toFixed(2)}`);
}

test('집게로 조개를 집어 home에 놓으면 진행', () => {
  const r = row3('..........', {
    medium: 'water', zones: { home: { x: 0, y: 0, w: 2, h: 3 } },
    items: [{ id: 'g1', type: 'creature', x: 9, y: 0 }, { id: 'clam', type: 'clam', x: 5, y: 1, to: 'home' }],
    goal: { type: 'sea', creatures: 1, carry: { item: 'clam', to: 'home' } },
  });
  const s = createPlay(r, arms('screw', null, 'claw'), { boxes: [] });
  eq(goalProgress(s), { done: 0, total: 2, complete: false });
  put(s, 3.5, 1.5);
  eq(pick(useTool(s, 'right'), 'grab'), [], '너무 멀리서 집음');
  put(s, 4.6, 1.5);
  const g = useTool(s, 'right');
  eq(pick(g, 'grab'), [{ type: 'grab', id: 'clam' }]);
  eq(s.carrying.map(i => i.id), ['clam']);
  drive(s, 1, 1);
  const d = useTool(s, 'right');
  eq(s.carrying, []);
  ok(pick(d, 'drop').length === 1, '놓기 이벤트 없음');
  eq(pick(d, 'deliver'), [{ type: 'deliver', id: 'clam' }]);
  eq(pick(d, 'goal'), [{ type: 'goal', done: 1, total: 2 }]);
  eq(goalProgress(s), { done: 1, total: 2, complete: false });
  // 다 놓은 물건은 다시 집히지 않는다
  eq(pick(useTool(s, 'right'), 'grab'), []);
});

test('조명 켜면 반경 3 안 생물 found, 쌍 조명은 4.5, 꺼져도 1.2 안은 보임', () => {
  const mk = () => row3('..............', {
    medium: 'water', dark: true,
    items: [{ id: 'c1', type: 'creature', x: 3, y: 1 }, { id: 'c2', type: 'creature', x: 5, y: 1 },
      { id: 'c4', type: 'creature', x: 6, y: 1 }, { id: 'c6', type: 'creature', x: 9, y: 1 }],
  });
  const s = createPlay(mk(), arms('screw', 'lamp', 'claw'));
  put(s, 2.5, 1.5);
  const e0 = step(s, { dx: 0, dy: 0 }, 0.05);
  eq([...s.found], ['c1'], '꺼진 채 1칸 거리');
  eq(pick(e0, 'found'), [{ type: 'found', id: 'c1' }]);
  const on = useTool(s, 'left');
  eq(pick(on, 'lamp'), [{ type: 'lamp', on: true }]);
  eq(s.lampOn, true);
  eq([...s.found].sort(), ['c1', 'c2']);
  useTool(s, 'left');
  eq(s.lampOn, false, '다시 누르면 꺼짐');
  const p = createPlay(mk(), arms('screw', 'lamp', 'lamp'));
  put(p, 2.5, 1.5);
  useTool(p, 'right');
  eq([...p.found].sort(), ['c1', 'c2', 'c4']);
});

test('heavy는 집게 하나로 못 듦, 둘이면 듦', () => {
  const mk = () => row3('........', { items: [{ id: 'big', type: 'sample', heavy: true, x: 3, y: 1 }] });
  const one = createPlay(mk(), arms('wheel', null, 'claw'));
  put(one, 2.6, 1.5);
  const e = useTool(one, 'right');
  eq(one.carrying, []);
  eq(pick(e, 'tooHeavy'), [{ type: 'tooHeavy', id: 'big' }]);
  const two = createPlay(mk(), arms('wheel', 'claw', 'claw'));
  put(two, 2.6, 1.5);
  useTool(two, 'left');
  eq(two.carrying.map(i => i.id), ['big']);
});

test('택배 걸이는 둘까지 들고, 맞는 집에서 그 택배만 내린다', () => {
  const r = row3('..........', {
    zones: { house1: { x: 8, y: 0, w: 2, h: 3 } },
    items: [{ id: 'p1', type: 'parcel', x: 1, y: 1, to: 'house1' }, { id: 'p2', type: 'parcel', x: 2, y: 1, to: 'house2' },
      { id: 'p3', type: 'parcel', x: 2, y: 0, to: 'house3' }],
    goal: { type: 'deliver', count: 3 },
  });
  const s = createPlay(r, arms('wheel', null, 'hook'));
  put(s, 1.9, 1.5);
  useTool(s, 'right'); useTool(s, 'right');
  eq(s.carrying.map(i => i.id), ['p1', 'p2'], '가까운 것부터 둘');
  drive(s, 8, 1);
  const d = useTool(s, 'right');
  eq(pick(d, 'deliver').map(e => e.id), ['p1']);
  eq(s.carrying.length, 1);
  eq(goalProgress(s), { done: 1, total: 3, complete: false });
  // 맞는 집이 아니면 다 내려놓는다
  put(s, 5.5, 1.5);
  useTool(s, 'right');
  eq(s.carrying, []);
  eq(goalProgress(s).done, 1);
});

test('무한궤도로 crate 밀기, 바퀴로는 안 밀림, 뒤가 막히면 안 밀림', () => {
  const mk = row => row3(row, { items: [{ id: 'cr', type: 'crate', x: 3, y: 1 }] });
  const t = createPlay(mk('..........'), arms('tread', null, null));
  const evs = run(t, R, 25);
  ok(item(t, 'cr').x > 3.9, `안 밀림 crate x=${item(t, 'cr').x}`);
  ok(pick(evs, 'push').length >= 2, '밀기 이벤트 없음');
  eq(t.tiles, mk('..........').map, '지도가 바뀜');
  const w = createPlay(mk('..........'), arms('wheel', null, null));
  const we = run(w, R, 15);
  eq(item(w, 'cr').x, 3);
  near(w.x, 3 - 0.35, 0.02);
  ok(we.some(e => e.type === 'blocked' && e.tile === 'crate'), '막힘 이벤트 없음');
  const tough = createPlay(mk('..........'), arms('wheel', null, null, 'tough'));
  run(tough, R, 15);
  ok(item(tough, 'cr').x > 3, '튼튼한 몸통이 못 밈');
  const wall = createPlay(mk('....#.....'), arms('tread', null, null));
  run(wall, R, 25);
  eq(item(wall, 'cr').x, 3, '벽 쪽으로 밀림');
});

test('레이저로 얼음 열림, 두꺼운 얼음은 쌍 레이저만', () => {
  const one = createPlay(row3('..i.....'), arms('wheel', null, 'laser'));
  put(one, 1.5, 1.5);
  const e = useTool(one, 'right');
  eq(one.tiles[1], '........');
  eq(pick(e, 'open'), [{ type: 'open', tile: 'i', x: 2, y: 1, by: 'laser' }]);
  const thick = createPlay(row3('..I.....'), arms('wheel', null, 'laser'));
  put(thick, 1.5, 1.5);
  useTool(thick, 'right');
  eq(thick.tiles[1], '..I.....', '레이저 하나로 두꺼운 얼음');
  const pair = createPlay(row3('..I.....'), arms('wheel', 'laser', 'laser'));
  put(pair, 1.5, 1.5);
  useTool(pair, 'left');
  eq(pair.tiles[1], '........');
  // 사거리: 하나는 1.5칸, 쌍은 3칸
  const far = createPlay(row3('....i...'), arms('wheel', null, 'laser'));
  put(far, 1.5, 1.5);
  useTool(far, 'right');
  eq(far.tiles[1], '....i...', '1.5칸 밖을 엶');
  const farPair = createPlay(row3('....i...'), arms('wheel', 'laser', 'laser'));
  put(farPair, 1.5, 1.5);
  useTool(farPair, 'right');
  eq(farPair.tiles[1], '........');
  eq(one.region.map[1], '..i.....', '지역 원본 지도가 바뀜');
});

test('드릴로 바위벽·buried → sample, 물대포는 덩굴·기름때, 로켓포는 바위벽+불꽃', () => {
  const d = createPlay(row3('..b.....', { items: [{ id: 'bu', type: 'buried', x: 1, y: 2 }] }), arms('tread', null, 'drill'));
  put(d, 1.5, 1.5);
  useTool(d, 'right');
  eq(d.tiles[1], '........');
  eq(item(d, 'bu').type, 'buried', '뒤쪽 아닌 곳을 팜');
  put(d, 1.5, 1.5, [0, 1]);
  const de = useTool(d, 'right');
  eq(item(d, 'bu').type, 'sample');
  eq(pick(de, 'dig'), [{ type: 'dig', id: 'bu' }]);
  const w = createPlay(row3('..vx....'), arms('wheel', null, 'water'));
  put(w, 1.5, 1.5);
  useTool(w, 'right');
  eq(w.tiles[1], '........');
  const g = createPlay(row3('..b.....'), arms('wheel', null, 'rocketgun'));
  put(g, 1.5, 1.5);
  const ge = useTool(g, 'right');
  eq(g.tiles[1], '........');
  eq(pick(ge, 'firework').length, 1);
});

// 주방 같은 작은 지역: 팬(2,1), 반죽 그릇(5,0), 접시(8,1), 손님 식탁 영역(10~11, 0~2)
const cookArea = () => row3('............', {
  zones: { table: { x: 10, y: 0, w: 2, h: 3 } },
  items: [{ id: 'pan', type: 'pan', x: 2, y: 1 }, { id: 'batter', type: 'batter', x: 5, y: 0 },
    { id: 'plate', type: 'plate', x: 8, y: 1, to: 'table' }],
  goal: { type: 'cook', count: 3 },
});
const panState = s => item(s, 'pan').pan;
function wait(s, sec) { return run(s, { dx: 0, dy: 0 }, Math.round(sec / 0.05), 0.05); }

test('요리 한 장: 붓기→3초→뒤집개→2초→접시→테이블 = 1/3', () => {
  const s = createPlay(cookArea(), arms('wheel', 'flipper', 'ladle'));
  eq(panState(s), 'empty');
  put(s, 2.5, 2.2);                       // 팬 앞
  useTool(s, 'left');
  eq(panState(s), 'empty', '반죽 전에 뒤집개가 뭘 함');
  const p = useTool(s, 'right');
  eq(panState(s), 'raw');
  eq(pick(p, 'pan'), [{ type: 'pan', id: 'pan', state: 'raw' }]);
  ok(!pick(wait(s, 2.5), 'pan').length, '3초 전에 노릇');
  eq(pick(wait(s, 0.6), 'pan'), [{ type: 'pan', id: 'pan', state: 'golden' }]);
  useTool(s, 'left');
  eq(panState(s), 'flipped');
  wait(s, 1.7);
  eq(panState(s), 'flipped', '2초 전에 다 됨');
  wait(s, 0.4);
  eq(panState(s), 'done');
  // 이 로봇은 집게가 없다 → 집게 로봇으로 바꿔 끝낸다
  const c = createPlay(cookArea(), arms('wheel', 'flipper', 'claw'));
  // 반죽 그릇을 들고 팬에서 집게로 붓기
  put(c, 5.5, 1.4); useTool(c, 'right');
  eq(c.carrying.map(i => i.id), ['batter']);
  put(c, 2.5, 2.2);
  useTool(c, 'right');
  eq(panState(c), 'raw', '반죽 그릇을 든 집게로 못 부음');
  useTool(c, 'right');                    // 그릇 내려놓기
  eq(c.carrying, []);
  wait(c, 3.1); useTool(c, 'left'); wait(c, 2.1);
  eq(panState(c), 'done');
  put(c, 8.3, 1.5); useTool(c, 'right');
  eq(c.carrying.map(i => i.id), ['plate']);
  put(c, 2.5, 2.2);
  const pl = useTool(c, 'right');
  eq(pick(pl, 'plated'), [{ type: 'plated', id: 'plate', pan: 'pan' }]);
  eq(panState(c), 'empty');
  eq(item(c, 'plate').full, true);
  drive(c, 10, 1);
  const d = useTool(c, 'right');
  eq(pick(d, 'goal'), [{ type: 'goal', done: 1, total: 3 }]);
  eq(c.cooked, 1);
  eq(goalProgress(c), { done: 1, total: 3, complete: false });
});

test('빈 접시를 식탁에 놓으면 세지 않음', () => {
  const c = createPlay(cookArea(), arms('wheel', null, 'claw'));
  put(c, 8.3, 1.5); useTool(c, 'right');
  drive(c, 10, 1);
  eq(pick(useTool(c, 'right'), 'goal'), []);
  eq(c.cooked, 0);
});

test('집게로 뒤집기: 첫 번은 flipfail, 두 번째 성공', () => {
  const c = createPlay(cookArea(), arms('wheel', null, 'claw'));
  put(c, 5.5, 1.4); useTool(c, 'right');   // 그릇 듦
  put(c, 2.5, 2.2); useTool(c, 'right');   // 부음
  wait(c, 3.1);
  eq(panState(c), 'golden');
  const f = useTool(c, 'right');
  eq(pick(f, 'funny'), [{ type: 'funny', kind: 'flipfail' }]);
  eq(panState(c), 'raw');
  eq(c.carrying.map(i => i.id), ['batter'], '뒤집다 그릇을 놓침');
  wait(c, 3.1);
  const g = useTool(c, 'right');
  eq(pick(g, 'funny'), []);
  eq(panState(c), 'flipped');
});

test('숨은 상자는 조명 켤 때만 box 이벤트, 한 번만', () => {
  const mk = () => row3('..........', { boxes: [{ id: 'hb', x: 5, y: 1, part: 'hook', hidden: true }, { id: 'vb', x: 9, y: 1, part: 'drill' }] });
  const s = createPlay(mk(), arms('wheel', 'lamp', 'claw'), { boxes: [] });
  put(s, 4.6, 1.5);
  eq(pick(wait(s, 0.3), 'box'), [], '조명 없이 숨은 상자');
  const on = useTool(s, 'left');
  eq(pick(on, 'box'), [{ type: 'box', boxId: 'hb', part: 'hook', hidden: true }]);
  eq(s.boxesLeft.map(b => b.id), ['vb']);
  eq(pick(wait(s, 0.3), 'box'), [], '다시 남');
  const v = drive(s, 9, 1);
  eq(pick(v, 'box'), [{ type: 'box', boxId: 'vb', part: 'drill', hidden: false }]);
  // 이미 연 상자는 처음부터 없다
  const again = createPlay(mk(), arms('wheel', 'lamp', 'claw'), { boxes: ['hb'] });
  eq(again.boxesLeft.map(b => b.id), ['vb']);
});

test('놀거리: 수정은 음 번호(note)를 이벤트에 싣고, 충전소·드론은 로봇을 띄우지 않음', () => {
  const r = row3('..........', { toys: [{ id: 'c', kind: 'crystal', note: 3, x: 2, y: 1 }, { id: 'h', kind: 'charger', x: 5, y: 1 }] });
  const s = createPlay(r, arms('wheel', null, 'claw'));
  const e = run(s, { dx: 1, dy: 0 }, 40, 0.05);
  eq(pick(e, 'toy'), [{ type: 'toy', id: 'c', kind: 'crystal', by: 'touch', note: 3 }, { type: 'toy', id: 'h', kind: 'charger', by: 'touch' }]);
  ok(!s.air, '공중에 뜸');
});
test('큰 수정(여러 칸 볼거리): 네 방향에서 닿거나 도구가 닿으면 낮은 음, 1.5초에 한 번', () => {
  const big = REGIONS.mars.landmarks.find(l => l.id === 'bigCrystal'), ev = { type: 'toy', id: 'bigCrystal', kind: 'crystal', note: -1 };
  const at = (x, y, move = 'wheel', right = null) => { const s = createPlay(REGIONS.mars, arms(move, 'claw', right), { boxes: [] }); put(s, x, y); return s; };
  const mine = evs => evs.filter(e => e.id === 'bigCrystal');
  // 아래·왼쪽·위·오른쪽에서 걸어가 부딪친다
  for (const [x, y, dx, dy] of [[big.x + 1.5, big.y + big.h + 1.4, 0, -1], [big.x - 1.4, big.y + 1.5, 1, 0], [big.x + 1.5, big.y - 1.4, 0, 1], [big.x + big.w + 1.4, big.y + 1.5, -1, 0]]) {
    const s = at(x, y);
    eq(mine(run(s, { dx: 0, dy: 0 }, 1, 0.05)), [], '멀리서 울림');
    eq(mine(run(s, { dx, dy }, 60, 0.05)), [{ ...ev, by: 'touch' }], `(${x},${y})에서`);
  }
  // 도구: 앞 1.5칸 안이면 울리고, 바로 다시 쓰면 안 울리고, 등지면 안 울린다
  const s = at(big.x + 1.5, big.y + big.h + 1.2);
  s.facing = [0, 1];
  eq(mine(useTool(s, 'left')), []);
  s.facing = [0, -1];
  eq(mine(useTool(s, 'left')), [{ ...ev, by: 'claw' }]);
  eq(mine(useTool(s, 'left')), []);
  // 음이 없는 볼거리는 그대로 조용하다
  const m = REGIONS.mars.landmarks.find(l => l.id === 'meteorite'), q = at(m.x + 1.5, m.y + m.h + 0.4);
  eq(run(q, { dx: 0, dy: -1 }, 5, 0.05).filter(e => e.type === 'toy' && e.id === 'meteorite'), []);
});
test('놀거리: 닿으면 toy 이벤트, 1.5초 안 재발생 없음, 물대포로 꽃밭 bloom', () => {
  const r = row3('..........', { toys: [{ id: 'j', kind: 'jelly', x: 2, y: 1 }, { id: 'f', kind: 'flowerbed', x: 8, y: 1 }] });
  const s = createPlay(r, arms('wheel', null, 'water'));
  const a = run(s, { dx: 1, dy: 0 }, 9, 0.05);    // 0.45초: 해파리에 닿음
  eq(pick(a, 'toy'), [{ type: 'toy', id: 'j', kind: 'jelly', by: 'touch' }]);
  // 나갔다 바로 다시 들어와도 1.5초 안에는 없음
  const b = [...run(s, { dx: 1, dy: 0 }, 6, 0.05), ...run(s, { dx: -1, dy: 0 }, 6, 0.05)];
  eq(pick(b, 'toy'), []);
  put(s, 1.5, 1.5);
  wait(s, 1.5);
  eq(pick(run(s, { dx: 1, dy: 0 }, 8, 0.05), 'toy').length, 1, '1.5초 뒤 다시');
  // 물대포로 꽃밭
  put(s, 7.2, 1.5);
  const w = useTool(s, 'right');
  eq(pick(w, 'toy'), [{ type: 'toy', id: 'f', kind: 'flowerbed', by: 'water', state: 'bloom' }]);
  eq(s.toyState.f, 'bloom');
  wait(s, 3);
  eq(s.toyState.f, 'bloom', '꽃이 다시 짐');
  eq(s.tiles, r.map, '놀거리가 지도를 바꿈');
});

test('간헐천에 올라가면 alt가 올랐다가 같은 칸에 착지', () => {
  const r = row3('..........', { toys: [{ id: 'gy', kind: 'geyser', x: 3, y: 1 }] });
  const s = createPlay(r, arms('wheel', null, null));
  const evs = [];
  let top = 0, at = null;
  for (let i = 0; i < 80; i++) {
    const e = step(s, { dx: at ? 0 : 1, dy: 0 }, 0.025);
    evs.push(...e);
    if (!at && e.some(x => x.type === 'toy')) at = [s.x, s.y];
    top = Math.max(top, s.alt);
  }
  ok(at, '간헐천이 반응 안 함');
  ok(top > 0.8, `안 솟음 alt=${top}`);
  eq(s.alt, 0);
  near(s.x, at[0], 1e-6); near(s.y, at[1], 1e-6);
  ok(evs.some(e => e.type === 'land'), '착지 이벤트 없음');
  eq(pick(evs, 'toy').length, 1, '내려와서 또 솟음');
});

test('이동 즐길거리: 맞는 이동 파츠로 들어가면 fun 이벤트', () => {
  const r = row3('..........', { fun: [{ move: 'wheel', kind: 'ramp', x: 3, y: 1 }, { move: 'legs', kind: 'stones', x: 6, y: 1 }] });
  const s = createPlay(r, arms('wheel', null, null));
  const evs = run(s, { dx: 1, dy: 0 }, 60, 0.05);
  eq(pick(evs, 'fun'), [{ type: 'fun', kind: 'ramp' }]);
  ok(evs.some(e => e.type === 'land'), '점프대에서 안 뜸');
});

test('실제 지역(REGIONS.sea)에서 screw+claw+lamp로 스크립트 경로를 따라가면 complete', () => {
  const s = createPlay(REGIONS.sea, arms('screw', 'lamp', 'claw'), { boxes: [] });
  const evs = [...useTool(s, 'left')];   // 조명 켜기
  eq(s.lampOn, true);
  // 칸 목록: 기지 → 산호 벽 왼쪽 길로 내려가 생물1 → 굴뚝 옆 생물2 → 해구 건너 생물3
  //        → 난파선 옆 조개 → 아래로 돌아 기지
  const PATH = [
    [2, 4], [12, 4], [12, 21], [12, 24], [11, 24],          // 생물1 (10,25)
    [20, 24], [22, 24], [22, 19],                           // 생물2 (21,17)
    [39, 19], [39, 13],                                      // 생물3 (40,12)
    [29, 13], [29, 8], [17, 8], [17, 5],                     // 조개 (17,4)
  ];
  for (const [x, y] of PATH) evs.push(...drive(s, x, y, 'sea'));
  eq([...s.found].sort(), ['glow1', 'glow2', 'glow3']);
  evs.push(...useTool(s, 'right'));
  eq(s.carrying.map(i => i.id), ['clam']);
  for (const [x, y] of [[17, 8], [14, 8], [14, 20], [12, 20], [12, 4], [3, 4]]) evs.push(...drive(s, x, y, 'home'));
  evs.push(...useTool(s, 'right'));
  eq(goalProgress(s), { done: 4, total: 4, complete: true });
  eq(pick(evs, 'complete').length, 1);
  eq(pick(evs, 'goal').map(e => e.done), [1, 2, 3, 4]);
});

// ── 고침 1차 ──
// 지금 칸에서 (tx, ty)까지 칸 가운데를 잇는 길(넓이 우선). 나무 상자 칸은 피한다
function route(s, tx, ty) {
  const H = s.tiles.length, W = s.tiles[0].length, start = [Math.floor(s.x), Math.floor(s.y)];
  const crate = new Set();
  for (const c of s.crates) for (const dy of [0, 1]) for (const dx of [0, 1]) crate.add(`${Math.floor(c.x + dx * 0.999)},${Math.floor(c.y + dy * 0.999)}`);
  const ok2 = (x, y) => x >= 0 && y >= 0 && x < W && y < H && speedOn(s.ab.move, s.tiles[y][x], s.region.medium) > 0 && !crate.has(`${x},${y}`);
  const prev = new Map([[start.join(','), null]]), q = [start];
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    if (x === tx && y === ty) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!prev.has(k) && ok2(x + dx, y + dy)) { prev.set(k, `${x},${y}`); q.push([x + dx, y + dy]); }
    }
  }
  const out = [];
  for (let k = `${tx},${ty}`; k; k = prev.get(k)) {
    if (!prev.has(k)) throw new Error(`(${tx},${ty})로 가는 길 없음`);
    out.unshift(k.split(',').map(Number));
  }
  return out;
}
const goTo = (s, tx, ty) => route(s, tx, ty).flatMap(([x, y]) => drive(s, x, y, `goTo ${tx},${ty}`));

// 진짜 주방에서 팬케이크 세 장: 걸이(hook)로 반죽 그릇 기울이기·뒤집기·접시 나르기. flipSide가 있으면 그 팔로 뒤집는다
function cookAll(robot, flipWith) {
  const s = createPlay(REGIONS.kitchen, robot, { boxes: [] });
  const evs = [];
  const hookSide = robot.left === 'hook' ? 'left' : 'right';
  const use = side => { const e = useTool(s, side); evs.push(...e); return e; };
  const pan = s.items.find(i => i.id === 'pan1');
  const waitFor = st => { for (let i = 0; i < 200 && pan.pan !== st; i++) evs.push(...step(s, { dx: 0, dy: 0 }, 0.05)); eq(pan.pan, st); };
  evs.push(...goTo(s, 20, 6));
  use(hookSide);
  eq(s.carrying.map(i => i.id), ['batter']);
  for (const n of [1, 2, 3]) {
    evs.push(...goTo(s, 3, 3));
    use(hookSide);
    eq(pan.pan, 'raw', `${n}번째 붓기`);
    if (s.carrying.length) use(hookSide);   // 그릇은 팬 옆에 내려놓는다
    eq(s.carrying, []);
    waitFor('golden');
    use(flipWith(n));
    if (pan.pan === 'raw') { waitFor('golden'); use(flipWith(n)); }   // 첫 뒤집기는 천장에 붙을 수 있다
    eq(pan.pan, 'flipped', `${n}번째 뒤집기`);
    waitFor('done');
    const plate = s.items.find(i => i.type === 'plate' && !i.done && !i.full);
    evs.push(...goTo(s, plate.x, plate.y));
    use(hookSide);
    eq(s.carrying.map(i => i.id), [plate.id]);
    evs.push(...goTo(s, 3, 3));
    eq(pick(use(hookSide), 'plated').length, 1, `${n}번째 담기`);
    evs.push(...goTo(s, 25, 20));
    eq(pick(use(hookSide), 'deliver').length, 1, `${n}번째 배달`);
  }
  eq(goalProgress(s), { done: 3, total: 3, complete: true });
  eq(pick(evs, 'complete').length, 1);
  return evs;
}

test('진짜 주방: 걸이+조명(집게·뒤집개·국자 없음)으로 팬케이크 3장 complete, 첫 뒤집기만 flipfail', () => {
  const evs = cookAll(arms('wheel', 'lamp', 'hook'), () => 'right');
  eq(pick(evs, 'funny'), [{ type: 'funny', kind: 'flipfail' }]);
});

test('진짜 주방: 걸이+뒤집개로 complete, 뒤집개가 있으면 걸이로 뒤집어도 flipfail 없음', () => {
  const evs = cookAll(arms('wheel', 'flipper', 'hook'), n => (n === 1 ? 'right' : 'left'));
  eq(pick(evs, 'funny'), []);
});

test('떠 있을 때는 내려놓지 않음(noDrop), 내려앉으면 놓음', () => {
  const s = createPlay(row3('..........', { items: [{ id: 'cl', type: 'clam', x: 1, y: 1 }] }), arms('propeller', null, 'claw'));
  put(s, 1.5, 1.5);
  useTool(s, 'right');
  eq(s.carrying.length, 1);
  run(s, { dx: 0, dy: 0, special: true }, 5);
  ok(s.alt > 0, '안 뜸');
  const e = useTool(s, 'right');
  eq(pick(e, 'noDrop'), [{ type: 'noDrop' }]);
  eq(pick(e, 'drop'), []);
  eq(s.carrying.length, 1, '떠서 놓아 버림');
  run(s, { dx: 0, dy: 0, special: false }, 6);
  eq(s.alt, 0);
  eq(pick(useTool(s, 'right'), 'drop').length, 1);
  eq(s.carrying, []);
});

test('대각선 빛줄기는 벽 두 개가 맞닿은 모서리를 못 지나감', () => {
  const mk = r1 => area(['......', r1, '.#i...', '......']);
  const s = createPlay(mk('..#...'), arms('wheel', 'laser', 'laser'));
  put(s, 1.5, 1.5, [Math.SQRT1_2, Math.SQRT1_2]);
  const e = useTool(s, 'left');
  eq(s.tiles[2], '.#i...', '모서리 틈으로 얼음을 녹임');
  eq(pick(e, 'open'), []);
  // 한쪽이 트여 있으면 지나간다
  const o = createPlay(mk('......'), arms('wheel', 'laser', 'laser'));
  put(o, 1.5, 1.5, [Math.SQRT1_2, Math.SQRT1_2]);
  useTool(o, 'left');
  eq(o.tiles[2], '.#....');
});

test('type heavy도 무거운 것: 집게 둘이어야 듦', () => {
  const mk = () => row3('........', { items: [{ id: 'hv', type: 'heavy', x: 3, y: 1 }] });
  const one = createPlay(mk(), arms('wheel', 'hook', 'claw'));
  put(one, 2.6, 1.5);
  eq(pick(useTool(one, 'left'), 'tooHeavy'), [{ type: 'tooHeavy', id: 'hv' }]);
  eq(one.carrying, []);
  const two = createPlay(mk(), arms('wheel', 'claw', 'claw'));
  put(two, 2.6, 1.5);
  useTool(two, 'right');
  eq(two.carrying.map(i => i.id), ['hv']);
});

test('나무 상자는 처음 자리에서 1.5칸까지만 밀림', () => {
  const s = createPlay(row3('..............', { items: [{ id: 'cr', type: 'crate', x: 3, y: 1 }] }), arms('tread', null, null));
  run(s, R, 60);
  eq(item(s, 'cr').x, 4.5);
});
