import { test, eq, ok } from './harness.js';
import { REGIONS, REGION_ORDER, OPEN_REGIONS, isOpen } from '../regions.js';
import { TILE, reachable, distances, pathTo, unlockOrder, speedOn } from '../rules.js';
import { PARTS, START_PARTS, MOVE_IDS } from '../parts.js';
import { emptyRobot } from '../assembly.js';
import { createPlay, step, useTool, speedHere, RADIUS } from '../play.js';
import { actionAt, newKitchen, nextTarget } from '../cook.js';
import { FOODS } from '../dishes.js';
import { mailAction, mailTarget, mailWay } from '../mail.js';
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
  town: [bot('wheel', 'claw'), bot('propeller', 'claw'), bot('screw', 'claw')],
};
// 설계서 "여러 정답" 중 처음 파츠가 아닌 것 (심해는 바닥을 걷는 로봇)
const ALTERNATIVES = {
  sea: [bot('tread', 'claw'), bot('legs', 'claw')],
  kitchen: [],
  mars: [bot('tread', 'claw'), bot('propeller', 'claw')],
  town: [bot('tread', 'claw'), bot('legs', 'claw'), bot('rocket', 'claw')],
};
// 미션에 드는 물건 종류 (묻힌 돌처럼 선택인 것은 빠짐. 식당은 stations, 마을은 homes·events를 쓴다)
const GOAL_ITEMS = { sea: ['creature', 'clam'], kitchen: [], mars: ['sample'], town: [] };
// 놀거리 종류는 설계서 목록에서
const TOY_KINDS = {
  sea: ['jelly', 'crab', 'bubbler', 'fishes'],
  kitchen: ['toaster', 'tomato', 'pot', 'dishes', 'iceBlock', 'beehive', 'flowerbed'],
  mars: ['dustDevil', 'geyser', 'rollingRock', 'oldProbe', 'crystal', 'drone', 'charger'],
  town: ['pigeons', 'fountain', 'trampoline', 'flowerbed'],
};
// 마을의 낮은 지붕: 프로펠러가 넘어가게 볼거리 칸이 #이 아니라 p다
const LOW_ROOF = ['bakery', 'diving', 'farm', 'taekwondo', 'vet'];
// 이동 파츠별 즐길거리
const FUN_KIND = { wheel: 'ramp', propeller: 'wind', legs: 'stones', screw: 'current', rocket: 'peak' };

const goalItems = (r) => r.items.filter((i) => GOAL_ITEMS[r.id].includes(i.type));
const goalZones = (r) => [...new Set(['home', ...goalItems(r).filter((i) => i.to).map((i) => i.to)])];
const stations = (r, kind) => (r.stations || []).filter((o) => !kind || o.kind === kind);
// 팬·재료 통·식탁에 다가서는 칸: 상하좌우 옆 칸 가운데 걸을 수 있는 칸
const sidesOf = (r, o) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => [o.x + dx, o.y + dy])
  .filter(([x, y]) => inside(r, x, y) && speedOn('wheel', r.map[y][x], r.medium) > 0);
// 마을에서 들르는 곳: 우체국 선반 앞, 이웃 앞, 깜짝 사건 자리. at은 가운데, spots는 서면 되는 칸들
const visits = (r) => (r.homes ? [
  { name: '우체국', at: [r.post.x + 1, r.post.y], spots: Array.from({ length: r.post.w }, (_, i) => [r.post.x + i, r.post.y + 1]) },
  ...r.homes.map((h) => ({ name: h.id, at: h.host, spots: [[0, 1], [1, 0], [-1, 0]].map(([dx, dy]) => [h.host[0] + dx, h.host[1] + dy]).filter(([x, y]) => speedOn('wheel', r.map[y][x], r.medium) > 0) })),   // 손이 닿는 아래와 양옆(mail.js REACH. 대각선은 멀다)
  ...[['오리', r.events.duck.at], ['엄마 오리', r.events.duck.to], ['연기', r.events.smoke.at], ['종', r.events.smoke.bell]].map(([name, at]) => ({ name, at, spots: [at] })),
  { name: '고양이', at: r.events.cat.tree, spots: [[0, 1], [1, 0], [-1, 0]].map(([dx, dy]) => [r.events.cat.tree[0] + dx, r.events.cat.tree[1] + dy]) },
] : []);
// 필수 길 검사용 지도: 미끄러운 얼음은 벽으로 친다(미끄러지지 않고도 다 갈 수 있어야 한다)
const dry = (r) => (r.grid ? { ...r, map: r.map.map((row) => row.replace(/~/g, '#')) } : r);
// 반드시 닿아야 하는 곳들. 하나마다 [닿으면 되는 칸들]: 목표 물건 칸, 목표 영역의 모든 칸, stations의 옆 칸 가운데 하나
const mustReach = (r) => [
  ...goalItems(r).map((i) => [[i.x, i.y]]),
  ...goalZones(r).flatMap((z) => cells(r.zones[z]).map((c) => [c])),
  ...stations(r).map((o) => sidesOf(r, o)),
  ...visits(r).map((o) => o.spots),
];
// 갈림길·지름길에서 쓰는 목표: 목표 물건 칸 + 목표 영역 가운데 + stations. spots 가운데 하나에 닿으면 된다
const targets = (r) => [
  ...goalItems(r).map((i) => ({ name: i.id, at: [i.x, i.y], spots: [[i.x, i.y]] })),
  ...goalZones(r).map((z) => ({ name: z, at: center(r.zones[z]), spots: [center(r.zones[z])] })),
  ...stations(r).map((o) => ({ name: o.id, at: [o.x, o.y], spots: sidesOf(r, o) })),
  ...visits(r),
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
  eq(all().map((r) => r.goal.type), ['sea', 'cook', 'collect', 'mail']);
  eq(REGIONS.sea.items.filter((i) => i.type === 'creature').length, REGIONS.sea.goal.creatures);
  eq(REGIONS.sea.items.find((i) => i.type === 'clam').to, 'home');
  eq(stations(REGIONS.kitchen, 'seat').length, REGIONS.kitchen.goal.count);
  eq(REGIONS.mars.items.filter((i) => i.type === 'sample').length, REGIONS.mars.goal.count);
  for (const r of all()) {
    eq(r.goal.needsAny, ['claw', 'hook']);
    for (const s of SOLUTIONS[r.id]) eq(missing(r, s, mustReach(r)), [], `${r.id} ${s.move}`);
  }
});

test('여러 정답 확인', () => {
  for (const r of all()) {
    for (const s of ALTERNATIVES[r.id]) eq(missing(r, s, mustReach(r)), [], `${r.id} ${s.move}`);
  }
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

test('네 지역이 모두 열려 있고 상자를 모두 열 수 있다', () => {
  eq(OPEN_REGIONS, ['mars', 'sea', 'kitchen', 'town']);
  for (const id of Object.keys(REGIONS)) eq(isOpen(id), OPEN_REGIONS.includes(id), id);
  const order = unlockOrder(Object.fromEntries(OPEN_REGIONS.map((id) => [id, REGIONS[id]])), START_PARTS);
  eq([...order].sort(), OPEN_REGIONS.flatMap((id) => REGIONS[id].boxes.map((b) => b.id)).sort());
  eq(order.length, 11);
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
    for (const l of r.landmarks) for (const [x, y] of cells(l)) ok(r.map[y][x] === '#' || (LOW_ROOF.includes(l.id) && r.id === 'town' && r.map[y][x] === 'p'), `${r.id} ${l.id} (${x},${y})`);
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

// ── 드론 배달(마을) ──
const town = REGIONS.town;
const HOME_ORDER = ['bakery', 'fire', 'diving', 'star', 'camp', 'farm', 'taekwondo', 'library', 'vet'];
const placeOf = (name) => visits(town).find((v) => v.name === name).spots;
// 이웃 앞 가로 3 × 세로 2칸
const porch = (h) => cells({ x: h.host[0] - 1, y: h.host[1] + 1, w: 3, h: 2 });
const isWater = (x, y) => inside(town, x, y) && town.map[y][x] === 'w';
// 칸별 실제 빠르기(play.js speedHere)로 잰 가장 빠른 길: "x,y" → { t 초, n 칸 수, prev }. 상하좌우로만 가니 진짜보다 조금 느리다.
// fly면 프로펠러가 낮은 곳을 떠서 넘는다. from을 여러 개 주면 가장 가까운 곳에서부터
function fastest(robot, { from = [town.start], fly = false, by = 't', links = town.links } = {}) {
  const s = createPlay(town, robot, { boxes: [] }), done = new Map(), open = new Map(from.map((c) => [key(...c), { t: 0, n: 0, prev: null }]));
  const can = (x, y) => inside(town, x, y) && (speedOn(robot.move, town.map[y][x], 'land') > 0 || (fly && 'gpw'.includes(town.map[y][x])));
  while (open.size) {
    let k = null;
    for (const [q, v] of open) if (k === null || v[by] < open.get(k)[by]) k = q;
    const v = open.get(k), [x, y] = k.split(',').map(Number);
    open.delete(k); done.set(k, v);
    const go = (nx, ny, t) => {
      const q = key(nx, ny), w = { t: v.t + t, n: v.n + 1, prev: k };
      if (!done.has(q) && (!open.has(q) || w[by] < open.get(q)[by])) open.set(q, w);
    };
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (can(x + dx, y + dy)) go(x + dx, y + dy, 0.5 / speedHere(s, x + 0.5, y + 0.5) + 0.5 / speedHere(s, x + dx + 0.5, y + dy + 0.5));
    }
    for (const l of links) if (eq2(l.from, [x, y])) go(...l.to, 0);
  }
  return done;
}
const least = (d, spots, by = 't') => Math.min(...spots.map((c) => (d.has(key(...c)) ? d.get(key(...c))[by] : Infinity)));

test('마을: 구역 다섯, 물건은 나무 상자뿐, 우체국 선반 바로 아래에서 집는다', () => {
  eq([town.map[0].length, town.map.length, !!town.grid], [44, 28, false]);
  eq(town.areas.map((a) => [a.id, a.name, a.theme]), [
    ['street', '큰길', 'paving'], ['river', '강가', 'sand'], ['park', '공원', 'grass'], ['alley', '골목', 'brick'], ['hill', '언덕 옥상', 'roof']]);
  for (const f of town.floors) ok(town.areas.some((a) => a.theme === f.theme) && cells(f).every(([x, y]) => inside(town, x, y)), `바닥 ${f.theme} (${f.x},${f.y})`);
  ok(town.items.every((i) => i.type === 'crate'));
  eq(Object.keys(town.zones), ['home']);
  eq(town.goal, { type: 'mail', count: 3, needsAny: ['claw', 'hook'] });
  eq(town.boxes.map((b) => [b.id, b.part, b.needs]), [['town-rocketgun', 'rocketgun', [['laser'], ['water']]], ['town-light', 'light', [['propeller'], ['rocket']]]]);
  eq(town.post.w, 3);
  const home = town.zones.home, covered = new Set(town.landmarks.flatMap(cells).map((c) => key(...c)));
  for (let i = 0; i < town.post.w; i++) {
    const x = town.post.x + i, y = town.post.y;
    eq([town.map[y][x], town.map[y + 1][x], town.map[y + 2][x]], ['#', '.', '.'], `선반 ${x}`);
    ok(!covered.has(key(x, y)), '선반이 건물에 가려짐');
    ok(x >= home.x && x < home.x + home.w && y + 1 >= home.y && y + 1 < home.y + home.h, '선반 앞이 우체국 앞이 아님');
  }
  ok(town.toys.length >= 14, `놀거리 ${town.toys.length}`);
  ok(new Set(town.landmarks.map((l) => l.kind).filter((k) => !HOME_ORDER.includes(k))).size >= 6, '볼거리 종류');
  eq([...new Set(town.fun.map((f) => f.move))].sort(), ['legs', 'propeller', 'rocket', 'screw', 'wheel']);
});

test('마을: 집 아홉, 이웃 앞은 넓고 서로 안 겹친다', () => {
  eq(town.homes.map((h) => h.id), HOME_ORDER);
  const used = new Map(), covered = new Set(town.landmarks.flatMap(cells).map((c) => key(...c)));
  for (const h of town.homes) {
    const b = town.landmarks.find((l) => l.id === h.building), [x, y] = h.host;
    eq([b.kind, b.w, b.h], [h.id, 4, 2], `${h.id} 건물`);
    for (const [bx, by] of cells(b)) eq(town.map[by][bx], LOW_ROOF.includes(h.id) ? 'p' : '#', `${h.id} 지붕`);
    eq([town.map[y][x], covered.has(key(x, y))], ['#', false], `${h.id} 이웃 칸`);
    // 문(아래 가운데 두 칸)을 가리지 않고 문 옆 앞에 선다
    ok(y === b.y + b.h && (x === b.x || x === b.x + b.w - 1), `${h.id} 이웃 자리 (${x},${y})`);
    ok([[0, 1], [-1, 0], [1, 0]].filter(([dx, dy]) => walkable(town, x + dx, y + dy)).length >= 2, `${h.id} 이웃 둘레`);
    for (const c of porch(h)) {
      eq((town.map[c[1]] || '')[c[0]], '.', `${h.id} 앞 (${c})`);
      ok(!used.has(key(...c)), `${h.id} 앞이 ${used.get(key(...c))}와 겹침`); used.set(key(...c), h.id);
    }
  }
  const things = [...town.toys, ...town.boxes, ...town.items, ...town.fun].map((o) => [o.x, o.y]);
  for (const c of [...things, ...town.links.map((l) => l.from), town.events.duck.at, town.events.duck.to, town.events.smoke.at, town.events.smoke.bell]) {
    ok(!used.has(key(...c)), `${used.get(key(...c))} 앞에 다른 것 (${c})`);
  }
  // 고양이 나무는 막힌 칸, 트램펄린은 바로 곁
  const { cat, smoke } = town.events, tramp = town.toys.find((t) => t.id === cat.tramp), bell = town.landmarks.find((l) => l.kind === 'bell');
  eq([town.map[cat.tree[1]][cat.tree[0]], tramp.kind], ['#', 'trampoline']);
  ok(Math.hypot(tramp.x - cat.tree[0], tramp.y - cat.tree[1]) <= 1.5, '트램펄린이 멀다');
  eq(smoke.bell, [bell.x, bell.y + 1], '종 바로 앞');
});

test('마을: 집마다 단서로 쓸 볼거리가 하나뿐이고 다섯 칸 안에 있다', () => {
  const NEAR = { bakery: 'clock', fire: 'bell', diving: 'boat', star: 'pinwheel', camp: 'bigTree', farm: 'greenhouse', taekwondo: 'statue', library: 'planter', vet: 'laundry' };
  const gap = (l, [x, y]) => Math.hypot(Math.max(l.x - x - 0.5, 0, x + 0.5 - l.x - l.w), Math.max(l.y - y - 0.5, 0, y + 0.5 - l.y - l.h));
  const apart = (l, b) => Math.hypot(Math.max(l.x - b.x - b.w, 0, b.x - l.x - l.w), Math.max(l.y - b.y - b.h, 0, b.y - l.y - l.h));   // 볼거리와 건물 사이
  for (const [id, kind] of Object.entries(NEAR)) {
    const l = town.landmarks.filter((o) => o.kind === kind);
    eq(l.length, 1, `${kind} 수`);
    // 이웃까지도, 건물까지도 그 집이 가장 가깝다(건물은 1.5칸 넘게 차이가 나서 헷갈리지 않는다)
    const near = [...town.homes].sort((a, b) => gap(l[0], a.host) - gap(l[0], b.host));
    eq(near[0].id, id, `${kind}에서 가장 가까운 이웃`);
    ok(gap(l[0], near[0].host) <= 5, `${id}와 ${kind} ${gap(l[0], near[0].host)}`);
    const wall = Object.fromEntries(town.homes.map((h) => [h.id, apart(l[0], town.landmarks.find((o) => o.id === h.building))]));
    for (const h of town.homes) if (h.id !== id) ok(wall[h.id] >= wall[id] + 1.5, `${kind}: ${id} ${wall[id]}칸, ${h.id} ${wall[h.id]}칸`);
  }
});

test('마을: 모든 이동 파츠가 처음 파츠만으로 아홉 집과 세 사건 자리에 닿는다', () => {
  for (const m of MOVE_IDS) for (const v of visits(town)) {
    eq(missing(town, bot(m, 'claw'), [v.spots]), [], `${m} ${v.name}`);
    ok(reachable({ ...town, start: v.spots.find((c) => reachable(town, bot(m)).has(key(...c))) }, bot(m)).has(key(...town.start)), `${m} ${v.name}에서 못 돌아옴`);
  }
});

test('마을: 바퀴 15초, 스크루 25초 안쪽. 처음 세 집은 바퀴 7초', () => {
  const wheel = fastest(bot('wheel')), screw = fastest(bot('screw'));
  for (const v of visits(town)) {
    ok(least(wheel, v.spots) <= 15, `바퀴 ${v.name} ${least(wheel, v.spots)}`);
    ok(least(screw, v.spots) <= 25, `스크루 ${v.name} ${least(screw, v.spots)}`);
  }
  for (const id of ['bakery', 'fire', 'diving']) ok(least(wheel, placeOf(id)) <= 7, `${id} ${least(wheel, placeOf(id))}`);
  // 처음 세 집은 우체국에서 서로 다른 쪽(60도 넘게 벌어짐)
  const dir = ['bakery', 'fire', 'diving'].map((id) => { const [x, y] = town.homes.find((h) => h.id === id).host; return Math.atan2(y - town.start[1], x - town.start[0]); });
  for (const a of dir) for (const b of dir) if (a !== b) ok(Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > Math.PI / 3, `방향 ${dir}`);
  // far는 바퀴로 가까운 순서 그대로
  const near = [...town.homes].sort((a, b) => least(wheel, placeOf(a.id)) - least(wheel, placeOf(b.id)));
  eq(near.map((h) => h.far), [0, 0, 0, 1, 1, 1, 2, 2, 2], near.map((h) => h.id).join(' '));
});

test('마을: 진짜로 몰아 봐도 바퀴 15초, 스크루 25초 안에 이웃 앞에 선다(엘리베이터도 탄다)', () => {
  const play = { ...town, goal: { type: 'collect', item: 'none', count: 1, to: 'home' }, toys: [], fun: [] };   // 움직임만 본다
  for (const [move, max] of [['wheel', 15], ['screw', 25]]) {
    const map = fastest(bot(move));
    for (const h of town.homes) {
      let k = placeOf(h.id).map((c) => key(...c)).sort((a, b) => map.get(a).t - map.get(b).t)[0];
      const path = [];
      while (k) { path.unshift(k.split(',').map(Number)); k = map.get(k).prev; }
      const s = createPlay(play, bot(move), { boxes: [] });
      let i = 1;
      while (i < path.length && s.t < 40) {
        const dx = path[i][0] + 0.5 - s.x, dy = path[i][1] + 0.5 - s.y, d = Math.hypot(dx, dy);
        if (d < 0.12) { i++; continue; }
        const evs = step(s, { dx: dx / d, dy: dy / d }, Math.min(0.02, d / speedHere(s)));
        if (evs.some((e) => e.type === 'link')) i += 2;   // 문 칸에 들어서자마자 위층 문 앞
      }
      ok(i === path.length && s.t <= max, `${move} ${h.id}: ${path[i]} ${s.t.toFixed(1)}초`);
    }
  }
});

// 조이스틱과 버튼만으로 spots 가운데 가장 가까운 칸까지 간다(걸어서. 엘리베이터는 탄다). 돌려주는 값: 그동안의 이벤트
function drive(s, robot, spots) {
  const map = fastest(robot, { from: [[Math.floor(s.x), Math.floor(s.y)]] }), path = [], evs = [];
  let k = spots.map((c) => key(...c)).filter((c) => map.has(c)).sort((a, b) => map.get(a).t - map.get(b).t)[0];
  ok(k, `${robot.move}: (${spots.join(' / ')})로 가는 길이 없음`);
  while (k) { path.unshift(k.split(',').map(Number)); k = map.get(k).prev; }
  for (let i = 0, n = 0; i < path.length; n++) {
    ok(n < 6000, `${robot.move}: (${path[i]})로 가다 (${s.x.toFixed(1)}, ${s.y.toFixed(1)})에서 막힘`);
    const dx = path[i][0] + 0.5 - s.x, dy = path[i][1] + 0.5 - s.y, d = Math.hypot(dx, dy);
    if (d < 0.12) { i++; continue; }
    const got = step(s, { dx: dx / d, dy: dy / d }, Math.min(0.03, d / speedHere(s)));
    evs.push(...got);
    if (got.some((e) => e.type === 'link')) i += 2;
  }
  return evs;
}
test('이동 파츠 여섯 가지로 열두 우표를 모두 모을 수 있다', () => {
  for (const m of MOVE_IDS) {
    const robot = bot(m, 'claw', null), s = createPlay(town, robot, { boxes: [], dex: [] }), got = [], t = s.town;
    const go = (spots) => { for (const e of drive(s, robot, spots)) if (e.type === 'stamp') got.push(e.stamp); };
    const rest = (sec) => { for (let i = 0; i < sec / 0.05; i++) for (const e of step(s, { dx: 0, dy: 0 }, 0.05)) if (e.type === 'stamp') got.push(e.stamp); };
    const spotOf = (name) => visits(town).find((v) => v.name === name).spots;
    for (let round = 0; new Set(got).size < 12; round++) {
      ok(round < 6, `${m}: ${round}바퀴를 돌아도 ${got.length}장 ${got}`);
      for (let i = 0; i < 3; i++) {
        go(spotOf('우체국')); useTool(s, 'left');
        const p = t.parcels.find((q) => q.state === 'held');
        ok(p, `${m}: 못 집음`);
        go(spotOf(p.home)); useTool(s, 'left');
        eq(p.state, 'done', `${m}: ${p.home}에 못 드림`);
        rest(1.5);
        // 깜짝 사건은 도구 없이 푼다: 엄마에게 데려가기, 트램펄린 톡, 종 울리기
        const e = t.event;
        if (!e || e.state === 'done') continue;
        if (e.id === 'duck') { go(spotOf('오리')); go(spotOf('엄마 오리')); }
        else if (e.id === 'cat') { const o = town.toys.find((q) => q.id === town.events.cat.tramp); go([[o.x, o.y]]); }
        else { go(spotOf('종')); rest(3); }
        rest(0.2);
        eq(e.state, 'done', `${m}: ${e.id}을 못 풂`);
      }
      rest(3.5);
    }
    eq([...got].sort(), [...DEX.town].sort(), m);
  }
});

// 조이스틱 8방향(input.js snap8과 같다)
const stick = (dx, dy) => { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, x = Math.round(Math.cos(a)), y = Math.round(Math.sin(a)), n = Math.hypot(x, y); return { dx: x / n, dy: y / n }; };
test('마을: 화살표가 가리키는 쪽으로만 밀어도(8방향) 집·우체국·깜짝 사건에 닿는다. 강이나 담 앞에서 막히지 않는다', () => {
  for (const [move, max] of [['wheel', 15], ['screw', 40], ['tread', 30], ['legs', 25], ['rocket', 25]]) {
    const robot = bot(move, 'claw');
    const follow = (name, s, goal, there) => {
      while (!there()) {
        const [x, y] = goal(), [ax, ay] = mailWay(s, [x, y]).ahead;
        step(s, stick(ax + 0.5 - s.x, ay + 0.5 - s.y), 0.03);
        ok(s.t < max, `${move} ${name}: (${s.x.toFixed(1)}, ${s.y.toFixed(1)})에서 (${ax}, ${ay}) 쪽으로 못 감`);
      }
    };
    const { duck, cat, smoke } = town.events, tramp = town.toys.find((o) => o.id === cat.tramp);
    for (const h of town.homes) for (const back of [false, true]) {
      const s = createPlay(town, robot, { boxes: [], dex: DEX.town }), act = back ? 'pick' : 'give';
      if (back) { s.x = h.host[0] + 0.5; s.y = h.host[1] + 1.5; }
      s.town.parcels = [{ home: h.id, state: back ? 'shelf' : 'held', slot: 1 }];
      follow(back ? `${h.id}에서 우체국` : h.id, s, () => { const g = mailTarget(s, h.id); return [g.x, g.y]; }, () => { const a = mailAction(s, 'left'); return a && a.act === act; });
    }
    for (const [name, [x0, y0], [x, y]] of [['오리', town.homes[0].host, duck.at], ['엄마 오리', [duck.at[0], duck.at[1] - 1], duck.to], ['트램펄린', town.homes[8].host, [tramp.x, tramp.y]], ['종', town.homes[2].host, smoke.bell]]) {
      const s = createPlay(town, robot, { boxes: [], dex: DEX.town });
      s.x = x0 + 0.5; s.y = y0 + 1.5;
      follow(name, s, () => { const { lift } = mailWay(s, [x, y]); return lift || [x, y]; }, () => Math.hypot(x + 0.5 - s.x, y + 0.5 - s.y) < 0.8);
    }
  }
});

test('마을: 나무 상자 둘레와 물가에서도 화살표만 따라가면 8초 넘게 막히지 않고, 화살표가 앞뒤로 떨지 않는다', () => {
  const crates = town.items.filter((i) => i.type === 'crate'), D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const at = (x, y) => (town.map[y] || '')[x], tramp = town.toys.find((o) => o.id === town.events.cat.tramp), { duck, smoke } = town.events;
  const goals = [...town.homes.map((h) => [h.host, 1.6]), [[town.post.x + 1, town.post.y], 1.6], ...[duck.at, duck.to, smoke.at, smoke.bell, [tramp.x, tramp.y]].map((c) => [c, 1.2])];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // react: 방향을 고쳐 잡는 데 걸리는 시간(초). 사람처럼 조금씩 다르게
  const follow = (move, react, from, [goal, near]) => {
    const s = createPlay(town, bot(move, 'claw'), { boxes: [], dex: [] }), who = `${move} ${react}초 (${from}) → (${goal})`;
    s.x = from[0] + 0.5; s.y = from[1] + 0.5;
    let next = 0, dir = { dx: 0, dy: 0 }, last = null, flips = 0, still = [s.x, s.y, 0];
    while (Math.hypot(goal[0] + 0.5 - s.x, goal[1] + 0.5 - s.y) >= near) {
      if (s.t >= next) {
        next = s.t + react * (0.75 + 0.5 * rnd());
        const cell = [Math.floor(s.x), Math.floor(s.y)], { lift } = mailWay(s, goal), { ahead } = mailWay(s, lift || goal);
        // 막 내린 엘리베이터를 다시 타야 하면 한 걸음 나왔다 들어간다(guideui.js 화살표)
        const [x, y] = ahead || (lift ? D4.map(([a, b]) => [cell[0] + a, cell[1] + b]).find(([a, b]) => at(a, b) === '.') : goal);
        const dx = x + 0.5 - s.x, dy = y + 0.5 - s.y, a = Math.atan2(dy, dx);
        if (ahead && last !== null && Math.cos(a - last) < -0.5 && Math.hypot(dx, dy) > 0.6) flips++;
        last = ahead ? a : null;
        dir = stick(dx, dy);
      }
      step(s, dir, 0.03);
      s.town.event = null;
      if (Math.hypot(s.x - still[0], s.y - still[1]) > 1) still = [s.x, s.y, s.t];
      ok(s.t - still[2] <= 8 && s.t < 90, `${who}: (${s.x.toFixed(1)}, ${s.y.toFixed(1)})에서 막힘`);
    }
    ok(react > 0.2 || flips < 3, `${who}: 화살표가 ${flips}번 뒤집힘`);   // 늦게 고쳐 잡으면 길목을 지나쳤다 돌아온다
  };
  for (const move of ['wheel', 'screw']) {
    const cells = [...reachable(town, bot(move))].map((k) => k.split(',').map(Number)).filter(([x, y]) => '.w'.includes(at(x, y)) && !crates.some((c) => c.x === x && c.y === y));
    const box = cells.filter(([x, y]) => crates.some((c) => Math.max(Math.abs(c.x - x), Math.abs(c.y - y)) <= 2) || (x > 25 && x < 32 && y > 16 && y < 24));   // 상자 셋과 섬 엘리베이터 둘레
    const shore = cells.filter(([x, y]) => D4.some(([a, b]) => '.w'.includes(at(x + a, y + b) || '#') && at(x + a, y + b) !== at(x, y)));
    ok(box.length > 40 && shore.length > 100, `${box.length} ${shore.length}`);
    [0.03, 0.2, 0.35].forEach((react, i) => { [...box.filter((_, n) => n % 3 === i), ...shore.filter((_, n) => n % 9 === i * 3)].forEach((from, n) => goals.forEach((g, m) => { if ((n + m) % 5 === 0) follow(move, react, from, g); })); });   // 전부는 오래 걸려 고루 뽑아 본다
  }
});

test('마을: 스크루는 물 밖 어디서든 물로 돌아간다', () => {
  const water = cells({ x: 0, y: 0, w: 44, h: 28 }).filter(([x, y]) => isWater(x, y));
  const back = fastest(bot('screw'), { from: water });   // 링크는 양쪽이라 거꾸로 재도 같다
  for (const k of reachable(town, bot('screw'))) ok(back.has(k) && back.get(k).t <= 25, `(${k})에서 물까지 ${back.has(k) ? back.get(k).t : '못 감'}`);
  // 이웃 앞과 사건 자리는 물길에서 세 칸 안쪽(옥상 두 집은 엘리베이터 앞이)
  const near = (list) => Math.min(...list.flatMap(([x, y]) => water.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y))));
  for (const v of visits(town)) if (!['star', 'library', '우체국'].includes(v.name)) ok(near(v.spots) <= 3, `${v.name} 물길까지 ${near(v.spots)}`);
  eq(town.links.length, 4, '엘리베이터 둘');
  for (const l of [town.links[0], town.links[2]]) ok(near([l.from]) <= 3, `엘리베이터 (${l.from}) 물길까지 ${near([l.from])}`);
});

test('마을: 옥상은 엘리베이터로만 걸어 오르고, 두 층이 비탈로 이어진다', () => {
  const none = reachable({ ...town, links: [] }, bot('wheel'));
  for (const id of ['star', 'library']) for (const c of placeOf(id)) ok(!none.has(key(...c)), `${id}에 엘리베이터 없이 닿음`);
  const roof = reachable({ ...town, links: [], start: placeOf('star')[0] }, bot('wheel'));
  ok(placeOf('library').some((c) => roof.has(key(...c))), '층 사이 비탈이 없음');
  for (const l of [town.links[0], town.links[2]]) ok(none.has(key(...l.from)) && roof.has(key(...l.to)), `엘리베이터 (${l.from})`);
});

test('마을: 집마다 드나드는 길이 둘 이상(가는 길 한가운데 3×3칸을 막아도 간다)', () => {
  for (const m of ['wheel', 'screw']) {
    const d = fastest(bot(m), { by: 'n' });
    for (const h of town.homes) {
      const spots = placeOf(h.id), far = (x, y, [a, b]) => Math.max(Math.abs(x - a), Math.abs(y - b));
      let k = spots.map((c) => key(...c)).sort((a, b) => d.get(a).n - d.get(b).n)[0];
      for (; k; k = d.get(k).prev) {
        const [x, y] = k.split(',').map(Number);
        if (far(x, y, town.start) <= 3 || spots.some((c) => far(x, y, c) <= 3)) continue;
        const map = town.map.map((row, yy) => (Math.abs(yy - y) <= 1 ? [...row].map((t, xx) => (Math.abs(xx - x) <= 1 ? '#' : t)).join('') : row));
        ok(missing({ ...town, map }, bot(m), [spots]).length === 0, `${m} ${h.id}: (${k}) 둘레가 외길`);
      }
    }
  }
});

test('마을: 프로펠러로 가면 걸어가는 길보다 30% 넘게 짧은 집이 넷 이상', () => {
  const walk = fastest(bot('propeller'), { by: 'n' }), fly = fastest(bot('propeller'), { by: 'n', fly: true });
  const got = town.homes.map((h) => [h.id, least(fly, placeOf(h.id), 'n') / least(walk, placeOf(h.id), 'n')]).filter(([, r]) => r < 0.7);
  ok(got.length >= 4, got.join(' / '));
});

test('마을: 건물 뒤로 지나가는 칸은 지붕에 두 칸 넘게 가려지지 않는다', () => {
  // 그림의 높이 ÷ 폭 (img/world/town)
  const TALL = { post: 1.01, bakery: 0.96, fire: 0.98, diving: 1.01, star: 1.12, camp: 0.9, farm: 0.94, taekwondo: 0.92, library: 0.92, vet: 0.93, clock: 1.8 };
  for (const l of town.landmarks) {
    if (!TALL[l.kind]) continue;
    const rows = Math.round(l.w * TALL[l.kind]) - l.h;   // 반 칸 넘게 가려지는 줄 수
    for (let x = l.x; x < l.x + l.w; x++) {
      const n = Array.from({ length: rows }, (_, i) => l.y - 1 - i).filter((y) => walkable(town, x, y)).length;
      ok(n <= 2, `${l.id} 뒤 ${x}열 ${n}칸`);
    }
  }
});

test('마을: 다리는 강에 둘 이상, 물길마다 하나 이상, 물은 어디서나 두 칸 폭', () => {
  // 강을 건너는 다리: 다리를 하나씩 막아도 왼쪽 마을에 갈 수 있다
  const west = placeOf('taekwondo'), on = ([a, b, c, d], x, y) => x >= a && x <= c && y >= b && y <= d;
  const over = [[12, 1, 17, 2], [16, 12, 19, 13], [14, 17, 18, 18], [17, 24, 21, 25]];
  // 물길 다리: 섬 북·동·남, 큰길 동쪽, 공원, 골목 둘
  const small = [[19, 9, 20, 11], [26, 15, 27, 16], [23, 21, 24, 23], [33, 9, 34, 10], [11, 9, 12, 10], [13, 20, 14, 21], [9, 23, 10, 24]];
  for (const [x0, y0, x1, y1] of [...over, ...small]) {
    const span = cells({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
    for (const [x, y] of span) eq(town.map[y][x], '.', `다리 (${x},${y})`);
    ok(span.some(([x, y]) => isWater(x - 1, y) || isWater(x, y - 1)) && span.some(([x, y]) => isWater(x + 1, y) || isWater(x, y + 1)), `다리 (${x0},${y0}) 양옆이 물이 아님`);
  }
  // 물(강은 지도 밖으로 이어지고, 다리 아래로도 흐른다)
  const wet = (x, y) => !inside(town, x, y) || isWater(x, y) || [...over, ...small].some((b) => on(b, x, y));
  const shut = (keep) => town.map.map((row, y) => [...row].map((t, x) => (over.some((b, i) => i !== keep && on(b, x, y)) ? 'w' : t)).join(''));
  for (let i = 0; i < over.length; i++) eq(missing({ ...town, map: shut(i) }, bot('wheel'), [west]), [], `다리 ${i}만 있을 때`);
  eq(missing({ ...town, map: shut(-1) }, bot('wheel'), [west]).length, 1, '강을 다리 없이 건넘');
  // 물 한 덩어리: 스크루가 어느 물길이든 간다. 물 칸은 모두 2×2 물 안에 들어 있다(좁은 도랑 없음)
  const swim = reachable(town, bot('screw'));
  for (const [x, y] of cells({ x: 0, y: 0, w: 44, h: 28 })) {
    if (!isWater(x, y)) continue;
    ok(swim.has(key(x, y)), `(${x},${y}) 물에 못 감`);
    ok([[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([a, b]) => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([c, d]) => wet(x + a + c, y + b + d))), `(${x},${y}) 좁은 물`);
  }
});

test('마을: 나무 상자를 어디로 밀어도 갇히거나 집·사건이 막히지 않는다', () => {
  const robots = MOVE_IDS.map((m) => bot(m, 'claw')), free = robots.map((r) => reachable(town, r));
  const crates = town.items.filter((i) => i.type === 'crate');
  for (const c of crates) {
    let n = 0;
    // 처음 자리에서 1.5칸 안, 반 칸씩(play.js TETHER·PUSH). 상자가 덮는 칸이 모두 빈 바닥인 자리마다
    for (let oy = -1.5; oy <= 1.5; oy += 0.5) for (let ox = -1.5; ox <= 1.5; ox += 0.5) {
      const x = c.x + ox, y = c.y + oy, on = new Set();
      for (const cy of [Math.floor(y), Math.ceil(y)]) for (const cx of [Math.floor(x), Math.ceil(x)]) on.add(key(cx, cy));
      if ([...on].some((k) => { const [a, b] = k.split(',').map(Number); return !inside(town, a, b) || !'.s'.includes(town.map[b][a]); })) continue;
      n++;
      const map = town.map.map((row, b) => [...row].map((t, a) => (on.has(key(a, b)) ? '#' : t)).join(''));
      robots.forEach((r, i) => {
        const now = reachable({ ...town, map }, r);
        eq([...free[i]].filter((k) => !on.has(k) && !now.has(k)), [], `${r.move}: ${c.id}가 (${x},${y})에 있으면 갇히는 칸`);
      });
    }
    ok(n >= 6, `${c.id} 밀 자리 ${n}`);
  }
});

test('마을: 옥상 발코니 상자는 다리로 못 열고 프로펠러와 로켓으로 연다', () => {
  const box = town.boxes.find((b) => b.id === 'town-light');
  const opened = (evs) => evs.some((e) => e.type === 'box' && e.boxId === box.id);
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // (x, y)에 서서 한쪽으로 뛴 뒤 계속 민다. t초 동안
  const leap = (robot, x, y, [dx, dy], t) => {
    const s = createPlay(town, robot, { boxes: [] }), evs = [];
    Object.assign(s, { x, y });
    evs.push(...step(s, { dx, dy, special: true }, 0.02));
    for (let i = 0; i < t / 0.02 && !opened(evs); i++) evs.push(...step(s, { dx, dy, special: false }, 0.02));
    return opened(evs);
  };
  const nearCells = (robot) => [...reachable(town, robot)].map((k) => k.split(',').map(Number)).filter(([x, y]) => Math.abs(x - box.x) <= 6 && Math.abs(y - box.y) <= 6 && !eq2([x, y], [box.x, box.y]));
  for (const body of ['core', 'tough', 'light']) {
    const robot = { ...bot('legs'), body }, near = nearCells(robot);
    ok(near.length >= 20, `설 칸 ${near.length}`);
    const free = (x, y) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => walkable(town, Math.floor(x + a * (RADIUS - 0.01)), Math.floor(y + b * (RADIUS - 0.01))));
    for (const [cx, cy] of near) for (const ox of [0.05, 0.35, 0.5, 0.65, 0.95]) for (const oy of [0.05, 0.35, 0.5, 0.65, 0.95]) {   // 칸 가운데가 아니어도
      if (!free(cx + ox, cy + oy)) continue;
      for (const d of D8) ok(!leap(robot, cx + ox, cy + oy, d, 0.62), `${body}+legs가 (${cx + ox},${cy + oy})에서 (${d})로 뛰어 상자를 엶`);
    }
    const rocket = { ...bot('rocket'), body };
    ok(nearCells(rocket).some(([x, y]) => D8.some((d) => leap(rocket, x + 0.5, y + 0.5, d, 1.5))), `${body}+rocket으로 못 엶`);
    const s = createPlay(town, { ...bot('propeller'), body }, { boxes: [] }), evs = [];
    Object.assign(s, { x: box.x - 3.5, y: box.y + 0.5 });
    for (let i = 0; i < 200 && !opened(evs); i++) evs.push(...step(s, { dx: 1, dy: 0, special: true }, 0.05));
    ok(opened(evs), `${body}+propeller로 못 엶`);
  }
});

test('마을: 진짜 지도에서 길 안내가 어디서나 맞다(집 또는 먼저 탈 엘리베이터, 가장 빠른 길)', () => {
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], cells = [];
  town.map.forEach((row, y) => [...row].forEach((c, x) => cells.push([x, y, c])));
  for (const m of MOVE_IDS) {
    const s = Object.assign(createPlay(town, bot(m, 'claw'), { boxes: [] }), { crates: [] }), same = (a, b) => Math.abs(a - b) < 1e-6;
    const speed = (c) => speedOn(m, c, 'land'), pace = new Map(cells.map(([x, y, c]) => [c, 0.5 / speedHere(s, x + 0.5, y + 0.5)])), half = (c) => pace.get(c);   // 반 칸 가는 시간
    const open = (c) => speed(c) > 0 || (m === 'propeller' && 'gpw'.includes(c)), at = (x, y) => (town.map[y] || '')[x] || '#';
    // goal까지 걸리는 시간을 칸마다: 더 줄지 않을 때까지 거꾸로 되풀이한다(mail.js와 다른 방법)
    const times = (goal, lifts) => {
      const t = new Map([[key(...goal), 0]]);
      for (let more = true; more;) {
        more = false;
        for (const [x, y, c] of cells) {
          if (!open(c) || (x === goal[0] && y === goal[1])) continue;
          let best = t.get(key(x, y)) ?? Infinity;
          const was = best;
          for (const [dx, dy] of D4) {
            const nx = x + dx, ny = y + dy, end = nx === goal[0] && ny === goal[1];
            if (end ? speed(c) > 0 || open(at(nx, ny)) : open(at(nx, ny))) best = Math.min(best, (t.get(key(nx, ny)) ?? Infinity) + half(c) + half(at(nx, ny)));
          }
          if (lifts) for (const l of town.links) if (l.from[0] === x && l.from[1] === y) best = Math.min(best, (t.get(key(...l.to)) ?? Infinity) + 2 * half(c));
          if (best < was - 1e-9) { t.set(key(x, y), best); more = true; }
        }
      }
      return t;
    };
    const toLift = town.links.map((l) => ({ l, t: times(l.from, false) }));
    const homes = town.homes.map((h) => ({ ...h, walk: times(h.host, false), all: times(h.host, m !== 'propeller') }));   // 프로펠러는 날아서 다 가니 엘리베이터를 안 탄다
    s.town.parcels.length = 1;
    // 바퀴와 스크루만 칸마다 아홉 집을 다 보고, 나머지는 칸마다 두 집씩 돌아가며 본다
    const full = m === 'wheel' || m === 'screw';
    let n = MOVE_IDS.indexOf(m) * 2;
    for (const k of reachable(town, bot(m))) {
      n += 2;
      const [x, y] = k.split(',').map(Number);
      s.x = x + 0.5; s.y = y + 0.5; s.town.way = null;
      for (const h of full ? homes : [homes[n % 9], homes[(n + 1) % 9]]) {
        Object.assign(s.town.parcels[0], { home: h.id, state: 'held' });
        const to = mailTarget(s, h.id), best = h.all.get(k);
        // 뛰어 들어간 자리(걸어서는 못 나옴)에서는 길목만 있으면 된다
        const right = best === undefined ? m === 'legs' || m === 'rocket' : eq2([to.x, to.y], h.host) ? same(h.walk.get(k), best)
          : toLift.some(({ l, t }) => eq2([to.x, to.y], l.from) && same(t.get(k) + 2 * half(at(...l.from)) + h.all.get(key(...l.to)), best));
        ok(right, `${m} (${k}) → ${h.id}: (${to.x},${to.y}) 를 가리킴`);
        ok(mailWay(s, [to.x, to.y]).ahead || eq2([x, y], [to.x, to.y]), `${m} (${k}) → ${h.id}: 갈 길목이 없음`);
      }
    }
  }
});

test('마을: 진짜 지도에서 집고, 드리고, 고양이와 종에 손이 닿는다', () => {
  const s = createPlay(town, bot('wheel', 'claw'), { boxes: [] }), t = s.town;
  const stand = ([x, y]) => Object.assign(s, { x: x + 0.5, y: y + 0.5 });
  // 선반 바로 아래 세 칸: 칸마다 자기 앞의 택배
  t.parcels.forEach((p, i) => {
    stand(placeOf('우체국')[i]);
    const a = mailAction(s, 'left');
    eq([a.act, a.target.id], ['pick', p.home], `선반 ${i}`);
  });
  // 아홉 집: 아래와 양옆 어디서든 드리고, 다른 집 앞에서는 아니다. 손이 다른 이웃에게 닿지 않는다
  for (const h of town.homes) {
    t.parcels.forEach((p) => { p.state = 'done'; });
    Object.assign(t.parcels[0], { home: h.id, state: 'held' });
    ok(placeOf(h.id).length >= 2, `${h.id} 설 칸`);
    for (const o of town.homes) for (const c of placeOf(o.id)) {
      stand(c);
      const a = mailAction(s, 'left');
      eq([a.act, a.target.id], [o.id === h.id ? 'give' : 'wrong', o.id], `${h.id} 택배를 들고 (${c})`);
    }
  }
  // 깜짝 사건: 진짜로 그 칸에 서 본다
  const { cat, duck, smoke } = town.events, tramp = town.toys.find((o) => o.id === cat.tramp);
  t.parcels.forEach((p) => { p.state = 'done'; });
  const arise = (id, [x, y]) => { t.event = { id, state: 'new', x: x + 0.5, y: y + 0.5, t: 0 }; };
  arise('cat', cat.tree);
  const under = placeOf('고양이').filter(([x, y]) => walkable(town, x, y));
  ok(under.length >= 1, '고양이 나무 곁에 설 칸 없음');
  for (const c of under) { stand(c); eq(mailAction(s, 'left').act, 'save', `(${c})`); }
  const solved = (id, at, on, move = 'wheel') => {
    const p = createPlay(town, bot(move, 'claw'), { boxes: [] });
    p.town.event = { id, state: 'new', x: at[0] + 0.5, y: at[1] + 0.5, t: 0 };
    Object.assign(p, { x: on[0] + 0.5, y: on[1] + 0.5 });
    step(p, { dx: 0, dy: 0 }, 0.02);
    return p.town.event.state;
  };
  eq(solved('cat', cat.tree, [tramp.x, tramp.y]), 'done', '트램펄린');
  eq(solved('smoke', smoke.at, smoke.bell), 'coming', '종');
  eq(solved('duck', duck.at, duck.at), 'follow', '아기 오리');
});

test('마을: 두 층은 비탈 자리로만 이어진다', () => {
  // 비탈 네 칸을 막으면 위층과 아래층이 따로 떨어진다
  const slope = cells({ x: 36, y: 22, w: 2, h: 2 });
  for (const [x, y] of slope) eq(town.map[y][x], '.', `비탈 (${x},${y})`);
  const map = town.map.map((row, y) => [...row].map((t, x) => (slope.some((c) => eq2(c, [x, y])) ? '#' : t)).join(''));
  const up = reachable({ ...town, map, links: [], start: placeOf('star')[0] }, bot('wheel'));
  ok(up.size >= 20 && !placeOf('library').some((c) => up.has(key(...c))), '비탈 말고도 이어짐');
  // 층마다 바닥 무늬가 다르고(아래층은 풀밭), 바깥 테두리가 곧은 네모가 아니다: 왼쪽·위·아래 가장자리가 두 줄 넘게 들쭉날쭉
  const p = cells({ x: 30, y: 12, w: 14, h: 15 }).filter(([x, y]) => town.map[y][x] === 'p');
  const edge = (i, j, pick) => new Set([...new Set(p.map((c) => c[i]))].map((v) => pick(...p.filter((c) => c[i] === v).map((c) => c[j])))).size;
  ok(edge(1, 0, Math.min) >= 2 && edge(0, 1, Math.min) >= 2 && edge(0, 1, Math.max) >= 2, '옥상이 네모');
  ok(town.floors.some((f) => f.theme === 'grass' && f.x >= 37 && f.y >= 15 && f.y + f.h <= 25), '아래층 바닥 무늬');
});
