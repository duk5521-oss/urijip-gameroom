import { test, eq, ok } from './harness.js';
import { REGIONS, REGION_ORDER, OPEN_REGIONS, isOpen } from '../regions.js';
import { TILE, reachable, distances, pathTo, unlockOrder, speedOn } from '../rules.js';
import { PARTS, START_PARTS } from '../parts.js';
import { emptyRobot } from '../assembly.js';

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
  kitchen: [bot('wheel', 'claw', 'flipper')],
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
// 미션에 드는 물건 종류 (묻힌 돌처럼 선택인 것은 빠짐)
const GOAL_ITEMS = { sea: ['creature', 'clam'], kitchen: ['batter', 'pan', 'plate'], mars: ['sample'], town: ['parcel'] };
// 놀거리 종류는 설계서 목록에서
const TOY_KINDS = {
  sea: ['jelly', 'crab', 'bubbler', 'fishes'],
  kitchen: ['toaster', 'tomato', 'pot', 'dishes'],
  mars: ['dustDevil', 'geyser', 'rollingRock', 'oldProbe', 'crystal', 'drone', 'charger'],
  town: ['pigeons', 'fountain', 'trampoline', 'flowerbed'],
};
// 이동 파츠별 즐길거리
const FUN_KIND = { wheel: 'ramp', propeller: 'wind', legs: 'stones', screw: 'current', rocket: 'peak' };

const goalItems = (r) => r.items.filter((i) => GOAL_ITEMS[r.id].includes(i.type));
const goalZones = (r) => [...new Set(['home', ...goalItems(r).filter((i) => i.to).map((i) => i.to)])];
// 반드시 닿아야 하는 칸: 목표 물건 칸 + 목표 영역의 모든 칸
const mustReach = (r) => [
  ...goalItems(r).map((i) => [i.x, i.y]),
  ...goalZones(r).flatMap((z) => cells(r.zones[z])),
];
// 갈림길·지름길에서 쓰는 목표 칸: 목표 물건 칸 + 목표 영역 가운데
const targets = (r) => [
  ...goalItems(r).map((i) => ({ name: i.id, at: [i.x, i.y] })),
  ...goalZones(r).map((z) => ({ name: z, at: center(r.zones[z]) })),
];
const missing = (r, robot, list) => {
  const s = reachable(r, robot);
  return list.filter(([x, y]) => !s.has(key(x, y)));
};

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
  eq(REGIONS.kitchen.items.filter((i) => i.type === 'plate').length, REGIONS.kitchen.goal.count);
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
  ok(parcels.some((p) => missing(town, screw, [[p.x, p.y], ...cells(town.zones[p.to])]).length === 0), '스크루 배달');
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

test('화성과 심해만 열려 있고, 두 곳 상자 6개를 모두 열 수 있다', () => {
  eq(OPEN_REGIONS, ['mars', 'sea']);
  for (const id of Object.keys(REGIONS)) eq(isOpen(id), OPEN_REGIONS.includes(id), id);
  const order = unlockOrder(Object.fromEntries(OPEN_REGIONS.map((id) => [id, REGIONS[id]])), START_PARTS);
  eq([...order].sort(), OPEN_REGIONS.flatMap((id) => REGIONS[id].boxes.map((b) => b.id)).sort());
  eq(order.length, 6);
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
  for (const r of all()) for (const robot of [...SOLUTIONS[r.id], ...ALTERNATIVES[r.id]]) {
    const [sx, sy] = r.start;
    for (const t of targets(r)) {
      const [tx, ty] = t.at;
      const path = pathTo(r, robot, tx, ty);
      ok(path, `${r.id} ${robot.move} ${t.name} 길 없음`);
      for (const k of path) {
        const [x, y] = k.split(',').map(Number);
        const near = (ax, ay) => Math.max(Math.abs(x - ax), Math.abs(y - ay)) <= 2;
        if (near(sx, sy) || near(tx, ty)) continue;
        const map = r.map.map((row, yy) => (yy === y ? row.slice(0, x) + '#' + row.slice(x + 1) : row));
        ok(reachable({ ...r, map }, robot).has(key(tx, ty)), `${r.id} ${robot.move} ${t.name}: (${x},${y})가 외길`);
      }
    }
  }
});

test('지름길: 상자 파츠 하나로 목표까지 30% 이상 짧아짐', () => {
  for (const r of all()) {
    const base = SOLUTIONS[r.id][0];
    const d0 = distances(r, base);
    const found = [];
    for (const p of BOX_PARTS) {
      const d1 = distances(r, withPart(base, p));
      for (const t of targets(r)) {
        const k = key(...t.at), a = d0.get(k), b = d1.get(k);
        if (a > 0 && b !== undefined && b <= 0.7 * a) found.push(`${p}→${t.name} ${a}→${b}`);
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
