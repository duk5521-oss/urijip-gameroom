// 탐험 움직임(play.js) 검사: 작은 가짜 지역에서 속도, 막힘, 날기, 점프, 로켓을 본다.
import { test, eq, ok, near } from './harness.js';
import { createPlay, step } from '../play.js';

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

test('평지에서 바퀴 1초 = 4.8칸', () => {
  const s = createPlay(strip('..............'), bot('wheel'));
  const x0 = s.x;
  run(s, R, 10);
  near(s.x - x0, 4.8, 0.2);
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
  run(s, { dx: 1, dy: 0, special: true }, 20);                // 2초 = 6칸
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
  run(s, { dx: 1, dy: 0, special: false }, 10);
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
  near(s.x - x0, 4.8 * 1.2, 0.2);
  const j = createPlay(strip('..........', 1), bot('legs', 'light'));
  run(j, { dx: 1, dy: 0, special: true }, 1);
  run(j, { dx: 0, dy: 0, special: false }, 6);
  near(j.x - 1.5, 2.5, 1e-6);
});

test('물속 지역 스크루는 해구 위도 감', () => {
  const s = createPlay(strip('..ppp.....', 0, 'water'), bot('screw'));
  run(s, R, 10);
  ok(s.x > 4.5, `해구에서 멈춤 x=${s.x}`);
});

test('바퀴 대시는 0.6초 2배, 스크루 잠수 돌진은 물에서만', () => {
  const s = createPlay(strip('....................'), bot('wheel'));
  const evs = run(s, { dx: 1, dy: 0, special: true }, 1);
  eq(types(evs), ['dash']);
  run(s, { dx: 1, dy: 0, special: false }, 5);
  near(s.x - 0.5, 4.8 * 2 * 0.6, 0.2);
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
  run(s, { dx: Math.SQRT1_2, dy: Math.SQRT1_2, special: false }, 5);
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
  run(t, R, 10);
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
