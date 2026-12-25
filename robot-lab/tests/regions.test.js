import { test, eq, ok } from './harness.js';
import { REGIONS, REGION_ORDER, OPEN_REGIONS, isOpen } from '../regions.js';
import { TILE, reachable, distances, pathTo, unlockOrder, speedOn } from '../rules.js';
import { PARTS, START_PARTS } from '../parts.js';
import { emptyRobot } from '../assembly.js';
import { createPlay, step, useTool } from '../play.js';
import { actionAt, newKitchen, nextTarget } from '../cook.js';
import { FOODS } from '../dishes.js';
import { DEX } from '../creatures.js';

const bot = (move, left = null, right = null) => ({ ...emptyRobot(), move, left, right });
const key = (x, y) => `${x},${y}`;
const all = () => REGION_ORDER.map((id) => REGIONS[id]);
const cells = (z) => {
  const out = [];
  for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) out.push([x, y]);
  return out;
};
const center = (z) => [z.x + Math.floor(z.w / 2), z.y + Math.floor(z.h / 2)];
const eq2 = (a, b) => a[0] === b[0] && a[1] === b[1];
const inside = (r, x, y) => y >= 0 && y < r.map.length && x >= 0 && x < r.map[0].length;
const slotOf = (id) => PARTS[id].slot;
const START_MOVES = START_PARTS.filter((p) => slotOf(p) === 'move');
const START_ARMS = START_PARTS.filter((p) => slotOf(p) === 'arm');
const BOX_PARTS = Object.keys(PARTS).filter((p) => !START_PARTS.includes(p));
const BLOCKS = ['#', 'i', 'I', 'b', 'v', 'x'];

// 설계서 "여러 정답" 중 처음 파츠 조합. 맨 앞이 갈림길·지름길 검사의 대표 로봇이다.
const SOLUTIONS = {
  sea: [bot('screw', 'claw', 'lamp')],
  kitchen: [bot('wheel', 'claw', 'flipper'), bot('propeller', 'claw', 'lamp'), bot('screw', 'claw', 'flipper')],
  mars: [bot('wheel', 'claw')],
  town: [bot('propeller', 'claw'), bot('wheel', 'claw')],
};
// 설계서 "여러 정답" 중 처음 파츠가 아닌 것 (심해는 바닥을 걷는 로봇)
const ALTERNATIVES = {
  sea: [bot('tread', 'claw'), bot('legs', 'claw')],
  kitchen: [],
  mars: [bot('tread', 'claw'), bot('propeller', 'claw')],
  town: [],
};
// 미션에 드는 물건 종류 (묻힌 돌처럼 선택인 것은 빠짐. 식당은 물건 대신 stations를 쓴다)
const GOAL_ITEMS = { sea: ['creature', 'clam'], kitchen: [], mars: ['sample'], town: ['parcel'] };
// 놀거리 종류는 설계서 목록에서
const TOY_KINDS = {
  sea: ['jelly', 'crab', 'bubbler', 'fishes'],
  kitchen: ['toaster', 'tomato', 'pot', 'dishes', 'iceBlock', 'beehive', 'flowerbed'],
  mars: ['dustDevil', 'geyser', 'rollingRock', 'oldProbe', 'crystal', 'drone', 'charger'],
  town: ['pigeons', 'fountain', 'trampoline', 'flowerbed'],
};
// 이동 파츠별 즐길거리
const FUN_KIND = { wheel: 'ramp', propeller: 'wind', legs: 'stones', screw: 'current', rocket: 'peak' };

const goalItems = (r) => r.items.filter((i) => GOAL_ITEMS[r.id].includes(i.type));
const goalZones = (r) => [...new Set(['home', ...goalItems(r).filter((i) => i.to).map((i) => i.to)])];
const stations = (r, kind) => (r.stations || []).filter((o) => !kind || o.kind === kind);
// 팬·재료 통·식탁에 다가서는 칸: 상하좌우 옆 칸 가운데 걸을 수 있는 칸
const sidesOf = (r, o) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => [o.x + dx, o.y + dy])
  .filter(([x, y]) => inside(r, x, y) && speedOn('wheel', r.map[y][x], r.medium) > 0);
// 필수 길 검사용 지도: 미끄러운 얼음은 벽으로 친다(미끄러지지 않고도 다 갈 수 있어야 한다)
const dry = (r) => (r.grid ? { ...r, map: r.map.map((row) => row.replace(/~/g, '#')) } : r);
// 반드시 닿아야 하는 곳들. 하나마다 [닿으면 되는 칸들]: 목표 물건 칸, 목표 영역의 모든 칸, stations의 옆 칸 가운데 하나
const mustReach = (r) => [
  ...goalItems(r).map((i) => [[i.x, i.y]]),
  ...goalZones(r).flatMap((z) => cells(r.zones[z]).map((c) => [c])),
  ...stations(r).map((o) => sidesOf(r, o)),
];
// 갈림길·지름길에서 쓰는 목표: 목표 물건 칸 + 목표 영역 가운데 + stations. spots 가운데 하나에 닿으면 된다
const targets = (r) => [
  ...goalItems(r).map((i) => ({ name: i.id, at: [i.x, i.y], spots: [[i.x, i.y]] })),
  ...goalZones(r).map((z) => ({ name: z, at: center(r.zones[z]), spots: [center(r.zones[z])] })),
  ...stations(r).map((o) => ({ name: o.id, at: [o.x, o.y], spots: sidesOf(r, o) })),
];
const missing = (r, robot, list) => {
  const s = reachable(dry(r), robot);
  return list.filter((spots) => !spots.some(([x, y]) => s.has(key(x, y))));
};
// 여러 칸 가운데 가장 가까운 칸까지 걸음(못 가면 Infinity)
const nearestOf = (d, spots) => Math.min(...spots.map((c) => d.get(key(...c)) ?? Infinity));

// 파츠 하나를 더한 로봇: 이동·몸통은 바꾸고, 팔 도구는 빈 팔 또는 집게가 아닌 팔에 단다
function withPart(robot, p) {
  const r = { ...robot };
  if (slotOf(p) === 'move') r.move = p;
  else if (slotOf(p) === 'body') r.body = p;
  else if (!r.left) r.left = p;
  else if (!r.right) r.right = p;
  else if (r.right !== 'claw') r.right = p;
  else r.left = p;
  return r;
}
// 로봇이 needs 대안 하나를 채우나 (같은 도구 2개도 센다)
function satisfies(robot, needs) {
  const have = [robot.body, robot.move, robot.left, robot.right].filter(Boolean);
  return needs.some((alt) => {
    const left = [...have];
    return alt.every((p) => {
      const i = left.indexOf(p);
      if (i < 0) return false;
      left.splice(i, 1);
      return true;
    });
  });
}
// 처음 파츠만으로 만들 수 있는 모든 로봇: 이동 3 × 왼팔 × 오른팔
function startRobots() {
  const arms = [null, ...START_ARMS];
  const out = [];
  for (const m of START_MOVES) for (const l of arms) for (const rr of arms) out.push(bot(m, l, rr));
  return out;
}
// needs 대안 하나로 만든 로봇들: 이동 파츠가 없으면 처음 이동 3개 중 하나를 단다
function altRobots(alt) {
  const moves = alt.filter((p) => slotOf(p) === 'move');
  const arms = alt.filter((p) => slotOf(p) === 'arm');
  return (moves.length ? moves : START_MOVES).map((m) => bot(m, arms[0] || null, arms[1] || null));
}

test('지역 4곳, 상자 11개, 파츠 겹침 없음', () => {
  eq(REGION_ORDER, ['sea', 'kitchen', 'mars', 'town']);
  eq(Object.keys(REGIONS).sort(), [...REGION_ORDER].sort());
  for (const id of REGION_ORDER) {
    const r = REGIONS[id];
    eq(r.id, id);
    eq(r.real, id);
    ok(r.name && r.emoji && r.briefKey, `${r.id} 이름·이모지·briefKey`);
    eq(r.medium, r.id === 'sea' ? 'water' : 'land', `${r.id} medium`);
    eq(r.dark, r.id === 'sea', `${r.id} dark`);
  }
  const boxes = all().flatMap((r) => r.boxes);
  eq(boxes.length, 11);
  eq(new Set(boxes.map((b) => b.id)).size, 11, '상자 id 겹침');
  eq(boxes.map((b) => b.part).sort(), [...BOX_PARTS].sort());
  eq(all().map((r) => r.boxes.length), [3, 3, 3, 2]);
});

test('격자가 직사각형이고 시작 칸이 갈 수 있는 칸', () => {
  for (const r of all()) {
    const w = r.map[0].length, h = r.map.length;
    ok(w >= 36 && w <= 48 && h >= 24 && h <= 32, `${r.id} 크기 ${w}×${h}`);
    r.map.forEach((row, y) => {
      eq(row.length, w, `${r.id} ${y}번째 줄 길이`);
      for (const c of row) ok(TILE.includes(c), `${r.id} 모르는 칸 ${c}`);
    });
    const [sx, sy] = r.start;
    ok(speedOn(SOLUTIONS[r.id][0].move, r.map[sy][sx], r.medium) > 0, `${r.id} 시작 칸`);
    const home = r.zones.home;
    ok(sx >= home.x && sx < home.x + home.w && sy >= home.y && sy < home.y + home.h, `${r.id} 시작이 home 안`);
    for (const z of Object.values(r.zones)) for (const [x, y] of cells(z)) ok(inside(r, x, y), `${r.id} 영역이 지도 밖`);
    for (const o of [...r.items, ...r.boxes, ...r.toys, ...r.fun]) ok(inside(r, o.x, o.y), `${r.id} ${o.id || o.kind} 지도 밖`);
    for (const i of r.items) if (i.to) ok(r.zones[i.to], `${r.id} ${i.id}의 영역 ${i.to} 없음`);
    for (const l of r.links || []) {
      ok(inside(r, ...l.from) && inside(r, ...l.to), `${r.id} 링크 지도 밖`);
      ok((r.links || []).some((m) => eq2(m.from, l.to) && eq2(m.to, l.from)), `${r.id} 링크는 오가는 두 방향`);
    }
  }
});
test('처음 파츠로 모든 미션 가능', () => {
  eq(all().map((r) => r.goal.type), ['sea', 'cook', 'collect', 'deliver']);
  eq(REGIONS.sea.items.filter((i) => i.type === 'creature').length, REGIONS.sea.goal.creatures);
  eq(REGIONS.sea.items.find((i) => i.type === 'clam').to, 'home');
  eq(stations(REGIONS.kitchen, 'seat').length, REGIONS.kitchen.goal.count);
  eq(REGIONS.mars.items.filter((i) => i.type === 'sample').length, REGIONS.mars.goal.count);
  eq(REGIONS.town.items.filter((i) => i.type === 'parcel').length, REGIONS.town.goal.count);
  eq(new Set(REGIONS.town.items.filter((i) => i.type === 'parcel').map((i) => i.to)).size, 3, '택배는 서로 다른 집 3곳');
  for (const r of all()) {
    eq(r.goal.needsAny, ['claw', 'hook']);
    for (const s of SOLUTIONS[r.id]) eq(missing(r, s, mustReach(r)), [], `${r.id} ${s.move}`);
  }
});

test('여러 정답 확인', () => {
  for (const r of all()) {
    for (const s of ALTERNATIVES[r.id]) eq(missing(r, s, mustReach(r)), [], `${r.id} ${s.move}`);
  }
  // 마을: 스크루로 강을 따라 헤엄쳐 택배를 집고 강가 집 한 곳에 배달
  const town = REGIONS.town, screw = bot('screw', 'claw');
  const parcels = town.items.filter((i) => i.type === 'parcel');
  ok(parcels.some((p) => missing(town, screw, [[p.x, p.y], ...cells(town.zones[p.to])].map((c) => [c])).length === 0), '스크루 배달');
});

test('지역마다 처음 파츠로 열리는 상자 ≥1', () => {
  for (const r of all()) {
    ok(r.boxes.some((b) => b.needs.length === 0 || b.needs.some((alt) => alt.every((p) => START_PARTS.includes(p)))), r.id);
  }
});

test('상자 needs가 지도와 맞음', () => {
  const starts = startRobots();
  for (const r of all()) {
    for (const b of r.boxes) {
      if (b.hidden) ok(b.needs.every((alt) => alt.includes('lamp')), `${b.id} 숨은 상자는 lamp`);
      for (const alt of b.needs) {
        ok(altRobots(alt).some((rb) => reachable(r, rb).has(key(b.x, b.y))), `${b.id}: ${alt.join('+')}로 못 감`);
      }
      if (b.hidden) continue;
      for (const rb of starts) {
        if (satisfies(rb, b.needs)) continue;
        ok(!reachable(r, rb).has(key(b.x, b.y)), `${b.id}: ${rb.move}+${rb.left}+${rb.right}가 needs 없이 닿음`);
      }
    }
  }
});

test('화성·심해·식당이 열려 있고, 세 곳 상자 9개를 모두 열 수 있다', () => {
  eq(OPEN_REGIONS, ['mars', 'sea', 'kitchen']);
  for (const id of Object.keys(REGIONS)) eq(isOpen(id), OPEN_REGIONS.includes(id), id);
  const order = unlockOrder(Object.fromEntries(OPEN_REGIONS.map((id) => [id, REGIONS[id]])), START_PARTS);
  eq([...order].sort(), OPEN_REGIONS.flatMap((id) => REGIONS[id].boxes.map((b) => b.id)).sort());
  eq(order.length, 9);
});

test('모든 상자를 결국 열 수 있음', () => {
  eq(unlockOrder(REGIONS, START_PARTS).length, 11);
});

test('구역 4곳 이상, theme이 모두 다름, 넓이 합이 지도의 70% 이상', () => {
  for (const r of all()) {
    ok(r.areas.length >= 4 && r.areas.length <= 6, `${r.id} 구역 수`);
    eq(new Set(r.areas.map((a) => a.theme)).size, r.areas.length, `${r.id} theme 겹침`);
    const seen = new Set();
    for (const a of r.areas) {
      ok(a.id && a.name, `${r.id} 구역 이름`);
      for (const [x, y] of cells(a)) {
        ok(inside(r, x, y), `${r.id} ${a.id} 지도 밖`);
        ok(!seen.has(key(x, y)), `${r.id} ${a.id} 겹침 (${x},${y})`);
        seen.add(key(x, y));
      }
    }
    ok(seen.size >= 0.7 * r.map.length * r.map[0].length, `${r.id} 구역 넓이 ${seen.size}`);
  }
});

test('볼거리 2개 이상(남쪽 절반에도 1개), 놀거리 12개 이상(종류 4가지 이상, 구역마다 2개 이상), 놀거리 칸은 막히지 않음', () => {
  for (const r of all()) {
    ok(r.landmarks.length >= 2, `${r.id} 볼거리 수`);
    for (const l of r.landmarks) for (const [x, y] of cells(l)) eq(r.map[y][x], '#', `${r.id} ${l.id} (${x},${y})`);
    ok(r.landmarks.some((l) => l.y >= Math.floor(r.map.length / 2)), `${r.id} 남쪽 볼거리 없음`);
    ok(r.toys.length >= 12, `${r.id} 놀거리 수 ${r.toys.length}`);
    for (const a of r.areas) {
      const n = r.toys.filter((t) => t.x >= a.x && t.x < a.x + a.w && t.y >= a.y && t.y < a.y + a.h).length;
      ok(n >= 2, `${r.id} ${a.id} 구역 놀거리 ${n}개`);
    }
    ok(new Set(r.toys.map((t) => t.kind)).size >= 4, `${r.id} 놀거리 종류`);
    // 처음 이동 파츠 하나로라도 닿는 칸
    const any = new Set();
    for (const m of START_MOVES) for (const k of reachable(r, bot(m))) any.add(k);
    for (const t of r.toys) {
      ok(TOY_KINDS[r.id].includes(t.kind), `${r.id} 놀거리 종류 ${t.kind}`);
      ok(!BLOCKS.includes(r.map[t.y][t.x]) && any.has(key(t.x, t.y)), `${r.id} ${t.id} 막힘`);
    }
    // 이동 즐길거리: 그 이동 파츠로 닿는 칸
    ok(r.fun.length >= 2, `${r.id} 즐길거리 수`);
    for (const f of r.fun) {
      eq(f.kind, FUN_KIND[f.move], `${r.id} ${f.move} 즐길거리 종류`);
      ok(reachable(r, bot(f.move)).has(key(f.x, f.y)), `${r.id} ${f.kind}에 ${f.move}로 못 감`);
    }
    // 배경 생명 2종 이상(심해는 물고기 떼만: 나머지는 도감 생물이 맡는다), 구역 안에서
    ok(new Set(r.ambient.map((a) => a.kind)).size >= (r.id === 'sea' ? 1 : 2), `${r.id} 배경 생명`);
    for (const a of r.ambient) ok(r.areas.some((ar) => ar.id === a.area), `${r.id} ${a.kind} 구역 ${a.area}`);
  }
});

test('화성 새 놀거리: 수정은 음이 모두 다르고, 수정 골짜기에 모여 있음', () => {
  const r = REGIONS.mars, cr = r.toys.filter((t) => t.kind === 'crystal'), a = r.areas.find((z) => z.id === 'crystal');
  eq(a.name, '수정 골짜기');
  ok(cr.length >= 5, `수정 ${cr.length}개`);
  eq(cr.map((t) => t.note).sort(), cr.map((_, i) => i), '수정 음');
  for (const t of cr) ok(t.x >= a.x && t.x < a.x + a.w && t.y >= a.y && t.y < a.y + a.h, `${t.id} 골짜기 밖`);
  for (const k of ['drone', 'charger']) ok(r.toys.some((t) => t.kind === k), `${k} 없음`);
});

test('갈림길: 길 위 한 칸을 막아도 목표에 닿음 (모든 정답 로봇)', () => {
  for (const r of all().map(dry)) for (const robot of [...SOLUTIONS[r.id], ...ALTERNATIVES[r.id]]) {
    const [sx, sy] = r.start;
    for (const t of targets(r)) {
      const [tx, ty] = t.at;
      const path = t.spots.map((c) => pathTo(r, robot, ...c)).filter(Boolean).sort((a, b) => a.length - b.length)[0];
      ok(path, `${r.id} ${robot.move} ${t.name} 길 없음`);
      for (const k of path) {
        const [x, y] = k.split(',').map(Number);
        const near = (ax, ay) => Math.max(Math.abs(x - ax), Math.abs(y - ay)) <= 2;
        if (near(sx, sy) || near(tx, ty)) continue;
        const map = r.map.map((row, yy) => (yy === y ? row.slice(0, x) + '#' + row.slice(x + 1) : row));
        const s = reachable({ ...r, map }, robot);
        ok(t.spots.some((c) => s.has(key(...c))), `${r.id} ${robot.move} ${t.name}: (${x},${y})가 외길`);
      }
    }
  }
});

test('지름길: 상자 파츠 하나로 목표까지 30% 이상 짧아짐', () => {
  for (const r of all().map(dry)) {
    const base = SOLUTIONS[r.id][0];
    const d0 = distances(r, base);
    const found = [];
    for (const p of BOX_PARTS) {
      const d1 = distances(r, withPart(base, p));
      for (const t of targets(r)) {
        const a = nearestOf(d0, t.spots), b = nearestOf(d1, t.spots);
        if (a > 0 && a < Infinity && b <= 0.7 * a) found.push(`${p}→${t.name} ${a}→${b}`);
      }
    }
    ok(found.length >= 1, `${r.id} 지름길 없음`);
  }
});

// 나무 상자(crate)는 튼튼한 몸통·무한궤도가 밀며 노는 것. 처음 자리에서 1.5칸 넘게는 안 밀린다(play.js).
// 그래서 처음 자리 둘레 5×5칸을 모두 벽으로 막아도 목표·상자에 닿는 길이 그대로여야 한다(못 미는 로봇이 갇히지 않게).
test('나무 상자: 지역마다 2~3개, 어디로 밀어도 목표·상자 길을 막지 않음', () => {
  for (const r of all()) {
    const crates = r.items.filter((i) => i.type === 'crate');
    ok(crates.length >= 2 && crates.length <= 3, `${r.id} 나무 상자 ${crates.length}개`);
    let map = r.map;
    for (const c of crates) {
      ok('.s'.includes(r.map[c.y][c.x]), `${r.id} ${c.id} 바닥이 아님`);
      map = map.map((row, y) => (Math.abs(y - c.y) <= 2
        ? [...row].map((t, x) => (Math.abs(x - c.x) <= 2 ? '#' : t)).join('') : row));
    }
    const walled = { ...r, map };
    for (const s of [...SOLUTIONS[r.id], ...ALTERNATIVES[r.id]]) eq(missing(walled, s, mustReach(r)), [], `${r.id} ${s.move}`);
    for (const b of r.boxes) for (const alt of b.needs) {
      ok(altRobots(alt).some((rb) => reachable(walled, rb).has(key(b.x, b.y))), `${b.id}: 나무 상자 둘레를 막으면 ${alt.join('+')}로 못 감`);
    }
    for (const o of [...r.toys, ...r.fun]) {
      const any = [...START_MOVES, o.move].filter(Boolean).some((m) => reachable(walled, bot(m)).has(key(o.x, o.y)));
      ok(any, `${r.id} ${o.id || o.kind}: 나무 상자 둘레를 막으면 못 감`);
    }
  }
});

// ── 로봇 식당 ──
const kitchen = REGIONS.kitchen;
const walkable = (r, x, y) => inside(r, x, y) && speedOn('wheel', r.map[y][x], r.medium) > 0;
const areaAt = (r, x, y) => r.areas.find((a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h);
// 두 바닥 칸 사이 걸음(얼음은 안 밟고)
const stepsFrom = (c) => distances({ ...dry(kitchen), start: c }, SOLUTIONS.kitchen[0]);

test('식당: 한 칸씩 움직이고, 구역 다섯 곳, 물건은 나무 상자뿐', () => {
  eq([kitchen.grid, kitchen.map[0].length, kitchen.map.length], [true, 40, 26]);
  eq(kitchen.areas.map((a) => [a.id, a.name, a.theme, !!a.dark]), [
    ['kitchen', '주방', 'tile', false], ['fridge', '냉장고 방', 'frost', false], ['store', '창고', 'plank', true],
    ['hall', '식당 홀', 'carpet', false], ['garden', '텃밭', 'grass', false]]);
  eq(areaAt(kitchen, ...kitchen.start).id, 'kitchen');
  ok(kitchen.items.every((i) => i.type === 'crate'));
  eq(Object.keys(kitchen.zones), ['home']);
  eq(kitchen.goal, { type: 'cook', count: 3, needsAny: ['claw', 'hook'] });
  eq(kitchen.landmarks.map((l) => l.kind).sort(), ['bigFridge', 'cakeTable', 'greenhouse', 'oven', 'shelfTower']);
  eq(kitchen.ambient, [{ kind: 'mouse', area: 'store' }, { kind: 'cat', area: 'hall' }, { kind: 'bee', area: 'garden' }]);
  eq([...new Set(kitchen.toys.map((t) => t.kind))].sort(), [...TOY_KINDS.kitchen].sort());
  eq(kitchen.boxes.map((b) => [b.id, b.part, b.needs, !!b.hidden]), [
    ['kitchen-ladle', 'ladle', [['propeller']], false], ['kitchen-hook', 'hook', [['lamp']], true], ['kitchen-water', 'water', [['legs'], ['propeller']], false]]);
});

test('식당: 팬 2, 재료 통 8가지, 식탁 3이 막힌 칸에 있고 바로 옆에 설 수 있다', () => {
  eq(['pan', 'bin', 'seat'].map((k) => stations(kitchen, k).length), [2, 8, 3]);
  eq(stations(kitchen).length, 13);
  eq(new Set(stations(kitchen).map((o) => o.id)).size, 13, 'id 겹침');
  eq(stations(kitchen, 'bin').map((o) => o.food).sort(), Object.keys(FOODS).sort(), '재료마다 통 하나');
  const room = { strawberry: 'fridge', blueberry: 'fridge', cheese: 'fridge', banana: 'store', choco: 'store', kimchi: 'store', honey: 'garden', pajeon: 'garden' };
  eq(Object.fromEntries(stations(kitchen, 'bin').map((o) => [o.food, areaAt(kitchen, o.x, o.y).id])), room);
  const used = new Map(), covered = new Set(kitchen.landmarks.flatMap(cells).map((c) => key(...c)));
  for (const o of stations(kitchen)) {
    ok('#p'.includes(kitchen.map[o.y][o.x]), `${o.id} 막힌 칸이 아님`);
    ok(!covered.has(key(o.x, o.y)), `${o.id}가 볼거리에 가려짐`);
    if (o.kind !== 'bin') eq(areaAt(kitchen, o.x, o.y).id, o.kind === 'pan' ? 'kitchen' : 'hall', o.id);
    const sides = sidesOf(kitchen, o);
    ok(sides.every(([x, y]) => kitchen.map[y][x] === '.'), `${o.id} 앞이 얼음`);
    ok(sides.length >= (o.kind === 'bin' ? 1 : 2), `${o.id} 옆 칸 ${sides.length}개`);
    for (const m of START_MOVES) eq(missing(kitchen, bot(m), [sides]), [], `${o.id}에 ${m}로 못 감`);
    // 한 칸에 서면 쓸 곳이 하나뿐(어느 것을 쓸지 헷갈리지 않게)
    for (const c of sides) { ok(!used.has(key(...c)), `(${c})에서 ${used.get(key(...c))}와 ${o.id}가 겹침`); used.set(key(...c), o.id); }
  }
  const [a, b] = stations(kitchen, 'pan');
  eq([Math.abs(a.x - b.x), a.y - b.y], [2, 0], '팬 사이 한 칸');
  const seats = stations(kitchen, 'seat');
  for (const p of seats) for (const q of seats) ok(Math.hypot(p.x - q.x, p.y - q.y) <= 4, `${p.id}-${q.id} 멀다`);
});

test('식당: 재료까지 거리(걸음)', () => {
  for (const pan of stations(kitchen, 'pan')) {
    const from = sidesOf(kitchen, pan).map(stepsFrom);
    for (const o of stations(kitchen)) {
      if (o.kind === 'pan') continue;
      const d = Math.min(...from.map((m) => nearestOf(m, sidesOf(kitchen, o))));
      const max = o.kind === 'seat' || ['strawberry', 'banana'].includes(o.food) ? 14 : 26;
      ok(d <= max, `${pan.id} → ${o.id} ${d}걸음`);
    }
  }
});

test('식당: 얼음 어디에 들어가도 gridStep으로 다시 나올 수 있다', () => {
  const firm = reachable(dry(kitchen), SOLUTIONS.kitchen[0]);
  const s = createPlay(kitchen, SOLUTIONS.kitchen[0], { boxes: [] });
  // (x, y)에서 한쪽으로 톡 밀었을 때 멈추는 칸
  const slide = ([x, y], [dx, dy]) => {
    Object.assign(s, { x: x + 0.5, y: y + 0.5, go: null, next: null, stick: [0, 0], air: null, alt: 0 });
    step(s, { dx, dy }, 0.05);
    for (let i = 0; i < 400 && s.go; i++) step(s, { dx: 0, dy: 0 }, 0.05);
    ok(!s.go, `(${x},${y})에서 안 멈춤`);
    return [Math.floor(s.x), Math.floor(s.y)];
  };
  const ice = cells({ x: 0, y: 0, w: 40, h: 26 }).filter(([x, y]) => kitchen.map[y][x] === '~');
  ok(ice.length >= 20, `얼음 ${ice.length}칸`);
  for (const [x, y] of ice) eq(areaAt(kitchen, x, y).id, 'fridge');
  const ends = new Map(), endsOf = (c) => {
    if (!ends.has(key(...c))) ends.set(key(...c), [[1, 0], [-1, 0], [0, 1], [0, -1]].map((d) => slide(c, d)));
    return ends.get(key(...c));
  };
  for (const c of ice) {
    const seen = new Set([key(...c)]), queue = [c];
    let out = false;
    for (let i = 0; i < queue.length && !out; i++) for (const e of endsOf(queue[i])) {
      if (firm.has(key(...e))) { out = true; break; }
      if (!seen.has(key(...e))) { seen.add(key(...e)); queue.push(e); }
    }
    ok(out, `(${c})에서 못 나옴`);
  }
});

test('식당: 방마다 드나드는 길이 둘 이상, 길 폭은 두 칸 이상', () => {
  const r = dry(kitchen), doors = {};
  // 구역 경계를 넘는 걸음들을 이웃끼리 묶으면 문 하나
  const gaps = [];
  for (const [x, y] of cells({ x: 0, y: 0, w: 40, h: 26 })) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    if (!walkable(r, x, y) || !walkable(r, x + dx, y + dy)) continue;
    const a = areaAt(r, x, y).id, b = areaAt(r, x + dx, y + dy).id;
    if (a !== b) gaps.push({ x, y, dx, ab: [a, b].sort().join('-') });
  }
  for (const g of gaps) {
    if (gaps.some((o) => o.ab === g.ab && o.dx === g.dx && o.x === g.x - (g.dx ? 0 : 1) && o.y === g.y - (g.dx ? 1 : 0))) continue;   // 문의 첫 칸만
    let w = 1;
    while (gaps.some((o) => o.ab === g.ab && o.dx === g.dx && o.x === g.x + (g.dx ? 0 : w) && o.y === g.y + (g.dx ? w : 0))) w++;
    ok(w >= 2, `${g.ab} 문 폭 ${w} (${g.x},${g.y})`);
    for (const id of g.ab.split('-')) doors[id] = (doors[id] || 0) + 1;
  }
  for (const a of r.areas) ok(doors[a.id] >= 2, `${a.id} 문 ${doors[a.id]}개`);
});

test('식당: 프로펠러는 긴 조리대를 넘어 홀로, 다리는 턱을 넘어 텃밭으로 질러간다', () => {
  const far = (move, id) => nearestOf(distances(dry(kitchen), bot(move, 'claw')), sidesOf(kitchen, stations(kitchen).find((o) => o.id === id)));
  ok(far('propeller', 'seat1') <= 0.7 * far('wheel', 'seat1'), `홀 ${far('wheel', 'seat1')}→${far('propeller', 'seat1')}`);
  ok(far('legs', 'binPajeon') <= 0.7 * far('wheel', 'binPajeon'), `텃밭 ${far('wheel', 'binPajeon')}→${far('legs', 'binPajeon')}`);
});

// 로봇이 진짜 지도를 걸어 다니며 done(이벤트들)이 참이 될 때까지 손님 주문을 해낸다. 난 이벤트를 모두 돌려준다.
// next: 다음에 갈 곳을 고르는 법, done의 두 번째 값: 처음 온 손님들 [자리, 음식]
function cookFor(robot, done, next = nextTarget, { dex = [], seed = 5, turns = 400 } = {}) {
  const evs = [], who = robot.move;
  const s = createPlay(kitchen, robot, { boxes: [], dex });
  s.kitchen = newKitchen(kitchen, dex, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
  const first = s.kitchen.seats.map((o) => [o.id, o.dish]);
  const cell = () => [Math.floor(s.x), Math.floor(s.y)];
  const tap = (d, dt = 0.05) => { evs.push(...step(s, { dx: d[0], dy: d[1] }, dt)); for (let i = 0; i < 200 && s.go; i++) evs.push(...step(s, { dx: 0, dy: 0 }, 0.05)); };
  const walk = (spots) => {   // 가장 가까운 옆 칸까지 한 칸씩
    const near = spots.map((c) => pathTo({ ...dry(kitchen), start: cell() }, SOLUTIONS.kitchen[0], ...c)).filter(Boolean).sort((a, b) => a.length - b.length)[0];
    for (const k of near.slice(1)) {
      const [x, y] = k.split(',').map(Number), [cx, cy] = cell();
      tap([x - cx, y - cy]);
      eq([s.x, s.y], [x + 0.5, y + 0.5], `${who} ${k}`);
    }
  };
  for (let i = 0; i < turns && !done(evs, first); i++) {
    const n = next(s);
    if (!n) { evs.push(...step(s, { dx: 0, dy: 0 }, 0.05)); continue; }
    const o = stations(kitchen).find((q) => q.x === n.x && q.y === n.y);
    walk(sidesOf(kitchen, o));
    const [cx, cy] = cell();
    tap([o.x - cx, o.y - cy]);
    eq([cell(), s.facing], [[cx, cy], [o.x - cx, o.y - cy]], `${who} ${o.id} 바라보기`);
    const side = ['left', 'right'].find((a) => actionAt(s, a));
    if (!side) { evs.push(...step(s, { dx: 0, dy: 0 }, 0.05)); continue; }   // 굽는 중
    const a = actionAt(s, side);
    eq([a.act, a.target.id], [n.act, o.id], who);
    evs.push(...useTool(s, side));
  }
  return evs;
}

test('식당: 처음 로봇이 진짜 지도를 걸어 다니며 세 손님의 주문을 그대로 해낸다', () => {
  for (const robot of SOLUTIONS.kitchen) {
    const evs = cookFor(robot, (l) => l.some((e) => e.type === 'complete')), who = robot.move;
    const served = evs.filter((e) => e.type === 'serve');
    eq(served.length, 3, `${who} 드린 수`);
    ok(served.every((e) => e.match), `${who} 다른 음식을 드림`);
    ok(evs.some((e) => e.type === 'complete'), `${who} 안 끝남`);
  }
});

test('식당: 쉬면 뜨는 화살표만 따라가도 처음 기다리던 세 손님이 모두 자기 주문을 받는다', () => {
  const others = DEX.kitchen.filter((id) => id !== 'dish-plain');
  let plain = 0;
  for (const robot of SOLUTIONS.kitchen) for (const dex of [[], others, DEX.kitchen]) for (const seed of [5, 77, 1234, 98765]) {
    let want;
    const serves = (l) => l.filter((e) => e.type === 'serve');
    const got = (l, [id, d]) => serves(l).some((e) => e.seat === id && e.dish === d && e.match);
    const evs = cookFor(robot, (l, first) => { want = first; return first.every((o) => got(l, o)); }, nextTarget, { dex, seed });
    const msg = `${robot.move} 도감 ${dex.length} 씨앗 ${seed}: ${want.map((o) => o[1])} / ${serves(evs).map((e) => e.dish)}`;
    if (want.some(([, d]) => d === 'dish-plain')) plain++;
    for (const o of want) ok(got(evs, o), `${msg} ${o[0]}가 못 받음`);
    ok(serves(evs).length <= 5, `${msg} 너무 늦음`);
  }
  ok(plain >= SOLUTIONS.kitchen.length * 8, `플레인이 섞인 경우 ${plain}`);
});

test('처음 파츠 조합들로 아홉 음식을 모두 만들어 도감을 채울 수 있다', () => {
  for (const robot of SOLUTIONS.kitchen) {
    ok([robot.body, robot.move, robot.left, robot.right].every((p) => START_PARTS.includes(p)), '처음 가진 파츠가 아님');
    // 주문 하나를 골라 드릴 때까지 그것만 한다(주문표를 눌러 가며 하듯). 도감에 없는 음식부터 주문하니 손님 열둘 안에 다 모인다
    let seat = null;
    const next = (s) => {
      if (!seat || seat.mood !== 'wait') seat = s.kitchen.seats.filter((o) => o.mood === 'wait').sort((a, b) => b.t - a.t)[0];
      return seat ? nextTarget(s, seat.dish) : null;
    };
    const dishes = (l) => l.filter((e) => e.type === 'dish').map((e) => e.dish);
    const made = dishes(cookFor(robot, (l) => new Set(dishes(l)).size >= DEX.kitchen.length, next, { turns: 2000 }));   // 하나씩 구워 기다리는 차례가 많다
    eq([...new Set(made)].sort(), [...DEX.kitchen].sort(), robot.move);
    ok(made.length <= 12, `${robot.move} 손님 ${made.length}명`);
  }
});

test('식당: 나무 상자를 밀 수 있는 어느 자리로 밀어도 막혀 버리는 바닥이 없다', () => {
  const r = dry(kitchen);
  const robots = ['wheel', 'screw', 'propeller', 'legs', 'rocket', 'tread'].map((m) => ({ ...bot(m), body: 'tough' })).concat(bot('tread'));
  const put = (x, y) => ({ ...r, map: r.map.map((row, yy) => (yy === y ? row.slice(0, x) + '#' + row.slice(x + 1) : row)) });
  for (const c of kitchen.items.filter((i) => i.type === 'crate')) for (const robot of robots) {
    const free = reachable(r, robot), seen = new Set([key(c.x, c.y)]), queue = [[c.x, c.y]];
    for (const [x, y] of queue) {
      const now = reachable(put(x, y), robot);
      eq([...free].filter((k) => k !== key(x, y) && !now.has(k)), [], `${robot.body}+${robot.move}: ${c.id}가 (${x},${y})에 있으면 갇히는 칸`);
      // 뒤에 설 수 있고 앞이 빈 바닥이면 한 칸 밀린다(처음 자리에서 1칸까지, gridmove.js)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!now.has(key(x - dx, y - dy)) || Math.abs(nx - c.x) > 1 || Math.abs(ny - c.y) > 1 || r.map[ny][nx] !== '.' || seen.has(key(nx, ny))) continue;
        seen.add(key(nx, ny)); queue.push([nx, ny]);
      }
    }
    ok(queue.length >= 2, `${c.id}가 ${robot.move}로 안 밀림`);
  }
});

test('식당: 냉장고 옆 높은 선반 상자는 다리·로켓으로 못 열고 프로펠러로 연다', () => {
  const box = kitchen.boxes.find((b) => b.id === 'kitchen-ladle');
  const opened = (evs) => evs.some((e) => e.type === 'box' && e.boxId === box.id);
  for (const move of ['legs', 'rocket']) for (const body of ['core', 'light']) {
    const robot = { ...bot(move), body };
    const near = [...reachable(kitchen, robot)].map((k) => k.split(',').map(Number)).filter(([x, y]) => Math.abs(x - box.x) + Math.abs(y - box.y) <= 8);
    ok(near.length >= 10, `${move} 설 칸 ${near.length}`);
    for (const [x, y] of near) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const s = createPlay({ ...kitchen, start: [x, y] }, robot, { boxes: [] }), evs = [];
      evs.push(...step(s, { dx, dy, special: true }, 0.02));
      for (let i = 0; i < 100; i++) evs.push(...step(s, { dx, dy, special: false }, 0.02));
      ok(!opened(evs), `${body}+${move}가 (${x},${y})에서 (${dx},${dy})로 뛰어 상자를 엶`);
    }
  }
  const shelf = kitchen.map.findIndex((row, y) => y > box.y && row[box.x] !== 'p');
  const s = createPlay({ ...kitchen, start: [box.x, shelf] }, bot('propeller'), { boxes: [] }), evs = [];
  for (let i = 0; i < 200 && !opened(evs); i++) evs.push(...step(s, { dx: 0, dy: -1, special: true }, 0.05));
  ok(opened(evs), '프로펠러로 못 엶');
});
