import { test, eq, ok } from './harness.js';
import { LINKS, ITEMS, EVENTS, ZONES, BOARD, ICONS, isTrap } from '../js/board.js';
import { FX_KINDS } from '../js/director.js';
import { simulate } from '../tools/sim.js';

const zoneOf = n => ZONES.find(z => n >= z.from && n <= z.to).name;
// 지역 컨셉: 동굴에 덩굴, 화산에 얼음 같은 어색한 조합이 없게
const THEME = {
  jungle: ['quicksand', 'vine', 'trampoline', 'rainbow'],
  cave: ['pit', 'bridge', 'elevator', 'magnet', 'freeze', 'portal'],
  volcano: ['lava', 'cannon', 'portal', 'quake', 'magnet', 'twister'],
  sky: ['bridge', 'balloon', 'twister', 'rainbow'],
};
const kindAt = () => {
  const m = {};
  for (const [f, l] of Object.entries(LINKS)) m[+f] = l.kind;
  for (const [c, k] of Object.entries(ITEMS)) m[+c] = k;
  for (const [c, k] of Object.entries(EVENTS)) m[+c] = k;
  return m;
};

test('도착 칸은 서로 다르고 아무것도 없는 칸', () => {
  const ends = Object.values(LINKS).map(l => l.to), K = kindAt();
  eq(new Set(ends).size, ends.length, '같은 칸으로 도착하는 줄');
  for (const t of ends) ok(!K[t], `${t}번 도착 칸에 ${K[t]}`);
});
test('같은 그림은 두 칸 안에 붙지 않음', () => {
  const K = kindAt(), cells = Object.keys(K).map(Number);
  for (const a of cells) for (const b of cells) if (a < b && b - a <= 2) ok(K[a] !== K[b], `${a}·${b} 둘 다 ${K[a]}`);
});
test('얼음 칸은 판에 하나뿐', () => { eq(Object.values(EVENTS).filter(k => k === 'freeze').length, 1); });
test('지역 컨셉에 맞는 함정·탈것·이벤트', () => {
  for (const [f, l] of Object.entries(LINKS)) ok(THEME[zoneOf(+f)].includes(l.kind), `${f}번 ${l.kind}`);
  for (const [c, k] of Object.entries(EVENTS)) ok(THEME[zoneOf(+c)].includes(k), `${c}번 ${k}`);
  ok(Object.entries(LINKS).some(([f, l]) => l.kind === 'elevator' && zoneOf(+f) === 'cave'), '수정 동굴 엘리베이터');
});
test('시뮬레이션: 올라가자마자 미끄러지는 헛수고가 드묾', () => {
  const r = simulate(BOARD, { games: 10, players: 3, seed: 3 });
  ok(r.wasteTotal < 0.15, `헛수고 ${r.wasteTotal}/판`);
  ok(r.perPlayer.mean >= 6 && r.perPlayer.mean <= 10, `한 사람 굴림 ${r.perPlayer.mean}`);
});
test('판에 쓰는 그림 파일과 연출이 모두 있음', async () => {
  const kinds = new Set([...Object.values(LINKS).map(l => l.kind), ...Object.values(ITEMS), ...Object.values(EVENTS)]);
  for (const k of kinds) {
    ok(ICONS.includes(k), `ICONS에 ${k}`);
    ok((await fetch(`img/${k}.webp`, { method: 'HEAD' })).ok, `img/${k}.webp`);
  }
  for (const l of Object.values(LINKS)) ok(FX_KINDS.includes(l.kind), `연출에 ${l.kind}`);
  void isTrap;
});
