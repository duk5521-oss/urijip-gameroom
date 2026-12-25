// 마을 배달(mail.js)과 이웃·우표 데이터(neighbors.js): 작은 가짜 마을에서 본다.
import { test, eq, ok, near } from './harness.js';
import { REGIONS } from '../regions.js';
import { createPlay, step, useTool, goalParts } from '../play.js';
import { mails, newTown, handCap, mailAction, useMail, mailTarget, mailWay } from '../mail.js';
import { capacity } from '../cook.js';
import { HOMES, HOME_IDS, HOSTS, STAMPS, STAMP_IDS } from '../neighbors.js';
import { GUESTS } from '../dishes.js';
import { DEX } from '../creatures.js';

// 윗벽·아랫벽에 이웃 일곱, 가운데 강(다리는 6번 줄), 왼쪽 아래는 엘리베이터로만 가는 옥상(이웃 둘)
const WALL = '#'.repeat(30), LAND = '......................ww......', ROOF = '...........' + '#'.repeat(19);
const MAP = [WALL, WALL, LAND, LAND, LAND, LAND, '.'.repeat(30), LAND, '...........#..........ww......', LAND, LAND, WALL, WALL, ROOF, ROOF, WALL];
const home = (id, x, y, far) => ({ id, building: id, host: [x, y], far });
const TOWN = {
  id: 'town', medium: 'land', map: MAP, start: [14, 3], items: [], boxes: [],
  goal: { type: 'mail', count: 3, needsAny: ['claw', 'hook'] },
  post: { x: 13, y: 1, w: 3 },
  homes: [
    home('bakery', 9, 1, 0), home('fire', 19, 1, 0), home('diving', 19, 11, 0),
    home('star', 2, 15, 2), home('camp', 26, 1, 1), home('farm', 26, 11, 1),
    home('taekwondo', 1, 1, 2), home('library', 8, 15, 2), home('vet', 5, 1, 1),
  ],
  events: { duck: { at: [10, 5], to: [21, 8] }, cat: { tree: [11, 8], tramp: 'tramp' }, smoke: { at: [18, 7], bell: [17, 4] } },
  links: [{ from: [2, 10], to: [5, 13] }, { from: [5, 13], to: [2, 10] }],
  toys: [{ id: 'tramp', kind: 'trampoline', x: 8, y: 9 }],
};
const FIRST = ['bakery', 'fire', 'diving'], EVENTS = ['duck', 'cat', 'smoke'];
const stamps = ids => ids.map(id => `stamp-${id}`);
const bot = (left, right, move = 'wheel') => ({ body: 'core', move, left, right });
const seeded = seed => { const r = lehmer(seed); for (let i = 0; i < 5; i++) r(); return r; };   // 작은 씨앗은 처음 몇 개가 0에 몰린다
const lehmer = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
function play(robot = bot(null, 'hook'), dex = [], seed = 7) {
  const s = createPlay(TOWN, robot, { boxes: [], dex });
  s.town = newTown(TOWN, robot, dex, seeded(seed));
  return s;
}
const only = (evs, type) => evs.filter(e => e.type === type);
const types = evs => evs.map(e => e.type);
const STILL = { dx: 0, dy: 0 }, UP = { ...STILL, special: true };
const wait = (s, sec, input = STILL) => { const out = []; for (let i = 0; i < Math.round(sec / 0.05); i++) out.push(...step(s, input, 0.05)); return out; };
const at = (s, x, y) => { s.x = x + 0.5; s.y = y + 0.5; };          // (x, y) 칸 가운데에 세운다
const host = id => TOWN.homes.find(h => h.id === id).host;
const visit = (s, id) => { const [x, y] = host(id); at(s, x, y === 1 ? 2 : y - 1); };   // 이웃 앞에 선다
const shelf = s => at(s, 14, 2);
const use = (s, side = 'right') => useTool(s, side).filter(e => e.type !== 'tool');
const homes = s => s.town.parcels.map(p => p.home);
const states = s => s.town.parcels.map(p => p.state);
const held = s => s.town.parcels.filter(p => p.state === 'held').map(p => p.home);
// 선반의 택배를 하나씩 모두 나른다. 난 이벤트를 돌려준다
function deliverAll(s) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    shelf(s); out.push(...use(s));
    visit(s, held(s)[0]); out.push(...use(s), ...wait(s, 1.3));
  }
  return out;
}
// 우표가 있는 마을에서 이 사건이 떠 있게 한다
function withEvent(id, robot, known = HOME_IDS) {
  const s = play(robot, stamps([...known, ...EVENTS.filter(e => e !== id)]));
  s.town.rest = 0.05;                                              // 새 택배가 올 때 사건도 온다
  eq(only(wait(s, 0.2), 'event'), [{ type: 'event', id, state: 'new' }]);
  return s;
}

test('이웃 아홉과 우표 열둘: 순서, 이름, 신기한 점', () => {
  eq(HOME_IDS, 'bakery fire diving star camp farm taekwondo library vet'.split(' '));
  eq(STAMP_IDS, stamps([...HOME_IDS, ...EVENTS]));
  eq(DEX.town, STAMP_IDS);
  eq(HOME_IDS.map(id => [HOMES[id].name, HOSTS[HOMES[id].host].name, HOMES[id].gift.name, STAMPS[`stamp-${id}`].fact]), [   // 설계서 표 그대로
    ['빵집', '제빵사 너구리', '커다란 밀가루', '효모가 기체 방울을 만들어 빵이 부풀어요'],
    ['소방서', '소방관 곰', '반짝이는 새 호스', '소방차는 눈에 잘 띄는 색이에요'],
    ['잠수 가게', '잠수부 수달', '오리발', '오리발은 물을 더 많이 밀어내요'],
    ['천문대', '우주비행사 펭귄', '망원경 렌즈', '별은 낮에도 하늘에 떠 있어요'],
    ['탐험 캠프', '탐험가 여우', '나침반', '나침반 바늘은 북쪽을 가리켜요'],
    ['채소 가게', '농부 토끼', '당근 씨앗', '당근은 우리가 먹는 뿌리예요'],
    ['태권도장', '태권도 호랑이', '새 띠', '태권도는 하얀 띠부터 시작해요'],
    ['도서관', '사서 부엉이', '그림책', '책마다 번호가 있어 자리를 찾아요'],
    ['동물병원', '수의사 강아지', '붕대와 청진기', '강아지는 발바닥으로 땀을 흘려요'],
  ]);
  eq(EVENTS.map(id => [STAMPS[`stamp-${id}`].name, STAMPS[`stamp-${id}`].fact]), [
    ['길 잃은 아기 오리', '아기 오리는 처음 본 것을 엄마로 여겨요'],
    ['나무 위 고양이', '고양이는 수염으로 좁은 길을 재요'],
    ['쓰레기통에서 연기', '불을 보면 어른에게 알리고 119에 전화해요'],
  ]);
  eq(STAMP_IDS.filter(id => STAMPS[id].fact.length > 24), [], '24자 넘는 설명');
  ok(STAMP_IDS.every(id => STAMPS[id].id === id && ['큰길', '강가', '공원', '골목', '언덕 옥상'].includes(STAMPS[id].area)), '구역 이름');
  eq(new Set(HOME_IDS.map(id => HOMES[id].roof.color)).size, 9, '지붕 색이 겹침');
  eq(new Set(HOME_IDS.map(id => HOMES[id].roof.name)).size, 9, '지붕 이름이 겹침');
  for (const id of HOME_IDS) {
    const h = HOMES[id];
    eq([h.id, h.gift.img], [id, `img/town/gift-${id}.webp`]);
    ok(REGIONS.town.landmarks.some(l => l.kind === h.clue.near), `${id} 단서의 볼거리가 지도에 없음: ${h.clue.near}`);
    ok(h.clue.text.includes(h.roof.name), `${id} 단서에 지붕 색이 없음`);
  }
  eq(HOSTS.bear, GUESTS.bear, '식당 손님과 같은 이웃');
  eq(Object.keys(HOSTS).sort(), [...Object.keys(GUESTS), 'raccoon', 'owl', 'puppy'].sort());
  eq(HOSTS.owl, { id: 'owl', name: '사서 부엉이', wait: 'img/town/owl-wait.webp', happy: 'img/town/owl-happy.webp' });
});

test('이웃·선물 그림이 모두 있다', async () => {
  const srcs = [...Object.values(HOSTS).flatMap(h => [h.wait, h.happy]), ...HOME_IDS.map(id => HOMES[id].gift.img)];
  const bad = [];
  await Promise.all(srcs.map(async src => { if (!(await fetch(src, { method: 'HEAD' })).ok) bad.push(src); }));
  eq(bad, []);
});

test('마을에만 s.town이 있고, 드는 수는 식당과 같다', () => {
  ok(mails(TOWN) && !mails({ goal: { type: 'cook' } }) && !mails({}));
  eq(createPlay({ ...TOWN, goal: { type: 'collect', item: 'sample', count: 1 } }, bot(null, 'claw')).town, null);
  ok(handCap === capacity, '식당과 다른 함수');
  eq([bot(null, 'claw'), bot('claw', 'claw'), bot(null, 'hook'), bot('water', 'lamp')].map(r => handCap(play(r))), [1, 2, 2, 0]);
});

test('들고 → 드리고 → 우표, 셋이면 complete 한 번, 3초 뒤 새 택배 셋', () => {
  const s = play(bot(null, 'claw'), ['stamp-duck']);
  s.town.parcels = FIRST.map((id, slot) => ({ home: id, state: 'shelf', slot }));
  eq(goalParts(s), [{ key: 'parcel', done: 0, total: 3 }]);
  at(s, 14, 4);
  eq([use(s), states(s)], [[], ['shelf', 'shelf', 'shelf']], '멀리서 집음');
  at(s, 13, 2);
  eq(use(s), [{ type: 'pick', home: 'bakery' }], '가까운 칸의 택배');
  eq(use(s), [], '집게 하나로 둘을 듦');
  visit(s, 'bakery');
  eq(use(s), [{ type: 'give', home: 'bakery', gift: HOMES.bakery.gift }]);
  eq([states(s), s.town.served, s.town.hosts.bakery.mood, s.town.news], [['done', 'shelf', 'shelf'], 1, 'open', ['stamp-bakery']], '우표는 드리는 순간 남는다');
  eq(wait(s, 1.1), [], '상자를 다 열기 전에 우표');
  eq(wait(s, 0.15), [{ type: 'stamp', stamp: 'stamp-bakery' }, { type: 'goal', done: 1, total: 3 }]);
  eq([s.town.hosts.bakery.mood, s.town.news, goalParts(s)[0].done], ['happy', [], 1]);
  wait(s, 1.9); eq(s.town.hosts.bakery.mood, 'happy');
  wait(s, 0.15); eq(s.town.hosts.bakery.mood, 'wait');
  at(s, 15, 2);
  eq(use(s), [{ type: 'pick', home: 'diving' }], '오른쪽 끝에서는 오른쪽 택배');
  visit(s, 'diving'); use(s); wait(s, 1.3);
  shelf(s); use(s); visit(s, 'fire'); use(s);
  let last = [];
  for (let i = 0; i < 30 && !only(last, 'stamp').length; i++) last = step(s, STILL, 0.05);
  eq(types(last), ['stamp', 'goal', 'complete'], '셋째 우표와 같은 step에');
  const before = s.town.parcels, quiet = wait(s, 2.9);
  eq([quiet, s.town.parcels === before, mailTarget(s)], [[], true, null], '3초 전에 새 택배');
  const more = wait(s, 0.2);
  eq(types(more), ['parcels', 'event']);
  eq([states(s), s.town.parcels.map(p => p.slot), s.town.served], [['shelf', 'shelf', 'shelf'], [0, 1, 2], 3]);
  eq(goalParts(s), [{ key: 'parcel', done: 0, total: 3 }]);
  eq(only(deliverAll(s), 'complete').length, 1, '다음 셋도 한 번');
});

test('다른 집이면 갸웃하고 택배는 그대로', () => {
  const s = play(bot(null, 'claw'));
  visit(s, 'vet');
  eq(use(s), [], '빈손인데 갸웃');
  shelf(s); use(s);
  const [mine] = held(s);
  visit(s, 'vet');
  eq(use(s), [{ type: 'wrong', home: 'vet' }]);
  eq([s.town.hosts.vet.mood, held(s), s.town.served], ['tilt', [mine], 0]);
  eq([mailAction(s, 'right'), use(s)], [null, []], '갸웃하는 동안 또 갸웃');
  wait(s, 1.3);
  eq(s.town.hosts.vet.mood, 'wait');
  visit(s, mine);
  eq(types(use(s)), ['give', 'event']);
});

test('둘을 들고 여러 번 눌러도 맞는 것 하나만 건넨다', () => {
  for (const robot of [bot(null, 'hook'), bot('claw', 'claw')]) {
    const s = play(robot);
    shelf(s); use(s); use(s); use(s);
    eq([held(s).length, mailAction(s, 'right')], [2, null], '둘까지만');
    const [a, b] = held(s), all = [];
    visit(s, b);
    for (let i = 0; i < 20; i++) { all.push(...use(s)); all.push(...wait(s, 0.05)); }
    eq(only(all, 'give').map(e => e.home), [b]);
    eq([only(all, 'wrong'), held(s), s.town.hosts[b].mood], [[], [a], 'open'], '선물을 여는 이웃이 갸웃함');
    ok(only(wait(s, 1), 'stamp').length === 1, '우표가 안 나옴');
  }
});

test('떠 있거나 뛰는 중에는 집거나 드리지 않는다. 날다가 내려와도 택배가 그대로다', () => {
  const s = play(bot(null, 'claw', 'propeller'));
  shelf(s);
  wait(s, 0.2, UP);
  ok(s.alt > 0, '안 뜸');
  eq([mailAction(s, 'right'), use(s)], [null, []], '떠서 집음');
  wait(s, 1); shelf(s); use(s);
  const [mine] = held(s);
  visit(s, mine); wait(s, 0.5, UP);
  eq([use(s), held(s)], [[], [mine]], '떠서 드림');
  // 강 위에서 버튼을 떼면 내려오지 않고, 뭍에 가면 내린다. 택배는 그대로
  at(s, 22, 4); wait(s, 0.5, UP); wait(s, 1);
  ok(s.alt > 0, '강에 내려앉음');
  use(s);
  wait(s, 2, { dx: 1, dy: 0 });
  eq([s.alt, held(s)], [0, [mine]]);
  visit(s, mine);
  eq(types(use(s))[0], 'give');
  const j = play(bot(null, 'claw', 'legs'));
  shelf(j); j.facing = [1, 0]; step(j, UP, 0.05);
  ok(j.air, '안 뜀'); shelf(j);
  eq(mailAction(j, 'right'), null, '뛰면서 집음');
});

test('고르기: 처음 셋, 그다음 우표 없는 집 먼저, 멀고 가까운 곳 섞기, 스크루는 물길 가까운 순', () => {
  const pick = (dex, move = 'wheel', seed = 1) => newTown(TOWN, bot(null, 'claw', move), stamps(dex), seeded(seed)).parcels.map(p => p.home);
  const far = ids => ids.map(id => TOWN.homes.find(h => h.id === id).far).sort();
  eq([pick([]), pick([], 'screw')], [FIRST, FIRST]);
  eq(newTown(TOWN, bot(null, 'claw'), ['turtle', 'dish-kimchi']).parcels.map(p => p.home), FIRST, '생물·음식은 우표가 아니다');
  const seen = new Set();
  for (let seed = 1; seed < 60; seed++) {
    const a = pick(['bakery'], 'wheel', seed);
    eq(far(a), [0, 1, 2], a.join()); ok(!a.includes('bakery'), '받은 집이 먼저 나옴');
    a.forEach(id => seen.add(id));
    const b = pick(FIRST, 'wheel', seed);                            // 가까운 집이 없으면 있는 것으로
    ok(b.every(id => !FIRST.includes(id)) && far(b)[0] === 1 && far(b)[2] === 2, b.join());
    const c = pick(HOME_IDS.filter(id => id !== 'star'), 'wheel', seed);
    ok(c.includes('star') && new Set(c).size === 3, c.join()); eq(far(c), [0, 1, 2]);
    eq(new Set(pick(HOME_IDS, 'wheel', seed)).size, 3);
  }
  eq(seen.size, 8, '안 나오는 집이 있음');
  eq(pick(FIRST, 'screw'), ['camp', 'farm', 'library']);
  eq(pick([...FIRST, 'camp', 'farm', 'library', 'vet'], 'screw').slice(0, 2), ['star', 'taekwondo'], '우표 없는 집이 먼저');
  // 우표를 다 모은 스크루도 다른 로봇처럼 멀고 가까운 곳을 섞어 아홉 집을 모두 다시 간다
  const w = play(bot(null, 'claw', 'screw'), stamps(HOME_IDS)), again = new Set();
  for (let i = 0; i < 12; i++) { eq(far(homes(w)), [0, 1, 2], homes(w).join()); homes(w).forEach(id => again.add(id)); deliverAll(w); wait(w, 3); }
  eq(again.size, 9, '스크루가 다시 안 가는 집이 있음');
  // 이어서 하면 이번에 드린 집도 아는 집이다
  const s = play(bot(null, 'claw'));
  deliverAll(s); wait(s, 3);
  ok(homes(s).every(id => !FIRST.includes(id)), homes(s).join());
  deliverAll(s); wait(s, 3); deliverAll(s);
  eq(HOME_IDS.filter(id => !s.town.known.has(`stamp-${id}`)), [], '세 번이면 아홉 집');
});

test('아기 오리: 따라오고, 엘리베이터와 강을 건너도 곁에 있고, 엄마에게 가면 우표', () => {
  const s = play(bot(null, 'claw', 'propeller')), gap = () => Math.hypot(s.town.event.x - s.x, s.town.event.y - s.y);
  eq(s.town.event, null, '첫 배달 전에 나옴');
  shelf(s); use(s); visit(s, held(s)[0]);
  eq(use(s).slice(1), [{ type: 'event', id: 'duck', state: 'new' }]);
  const e = s.town.event;
  eq([e.x, e.y], [10.5, 5.5]);
  wait(s, 2);
  eq([e.state, e.x], ['new', 10.5], '멀리서 따라옴');
  at(s, 11, 5);
  eq(only(wait(s, 0.05), 'event'), [{ type: 'event', id: 'duck', state: 'follow' }]);
  let far = 0;
  for (let i = 0; i < 40; i++) { wait(s, 0.05, { dx: -1, dy: 0 }); far = Math.max(far, gap()); }
  ok(far < 1.6, `뒤처짐 ${far}`); near(gap(), 0.9, 0.05); ok(e.x > s.x, '뒤에 있지 않음');
  // 엘리베이터: 타자마자 곁에
  at(s, 2, 9);
  let rode = [];
  for (let i = 0; i < 40 && !only(rode, 'link').length; i++) rode = step(s, { dx: 0, dy: 1 }, 0.05);
  ok(only(rode, 'link').length && s.y > 13, '엘리베이터를 못 탐'); ok(gap() < 1, `엘리베이터 뒤 ${gap()}`);
  ok(MAP[Math.floor(e.y)][Math.floor(e.x)] !== '#', '벽 속에 나타남');
  // 갑자기 멀어져도(4칸 넘게) 곁으로
  at(s, 20, 3); wait(s, 0.05); ok(gap() < 1, `멀어진 뒤 ${gap()}`);
  // 강 건너기
  wait(s, 0.5, UP); wait(s, 5, { dx: 1, dy: 0, special: true });
  ok(s.x > 24 && gap() < 1.2, `강 건너 ${gap()}`);
  eq(e.state, 'follow');
  // 엄마 2칸 안
  wait(s, 1, { dx: 1, dy: 0 }); at(s, 18, 8); wait(s, 0.05); at(s, 20, 8);
  const done = wait(s, 0.05);
  eq(done.filter(o => o.type !== 'land'), [{ type: 'event', id: 'duck', state: 'done' }, { type: 'stamp', stamp: 'stamp-duck' }]);
  wait(s, 2.8);
  ok(s.town.event && Math.hypot(e.x - 21.5, e.y - 8.5) < 1, '엄마 곁으로 안 감');
  wait(s, 0.3);
  eq(s.town.event, null);
  eq(goalParts(s)[0].done, 1, '사건 우표는 배달로 세지 않는다');
});

test('고양이: 프로펠러·집게·트램펄린 어느 것으로도', () => {
  const DONE = [{ type: 'event', id: 'cat', state: 'done' }], STAMP = [{ type: 'stamp', stamp: 'stamp-cat' }];
  const solved = evs => evs.filter(e => e.type === 'event' || e.type === 'stamp');
  // 프로펠러
  let s = withEvent('cat', bot(null, 'lamp', 'propeller'));
  at(s, 12, 8); eq(solved(wait(s, 1)), [], '땅에서 저절로');
  eq(solved(wait(s, 0.5, UP)), [...DONE, ...STAMP]);
  // 집게·걸이
  for (const arm of ['claw', 'hook']) {
    s = withEvent('cat', bot(null, arm));
    at(s, 13, 8); eq(mailAction(s, 'right'), null, '멀리서');
    at(s, 12, 8);
    eq(mailAction(s, 'right'), { act: 'save', target: { id: 'cat', x: 11, y: 8 } });
    eq(use(s), DONE);
    eq(s.town.news, ['stamp-cat'], '바로 떠나도 우표가 남는다');
    eq([wait(s, 0.05), s.town.news, mailAction(s, 'right')], [STAMP, [], null]);
  }
  // 트램펄린(도구가 없어도)
  s = withEvent('cat', bot(null, null));
  at(s, 9, 9); s.x += 0.5; eq(solved(wait(s, 0.1)), []);
  at(s, 8, 9); eq(solved(wait(s, 0.05)), [...DONE, ...STAMP]);
});

test('연기: 물대포로 끄거나 종을 울린다. 곰이 없는 동안 소방서 택배는 기다린다', () => {
  let s = withEvent('smoke', bot(null, 'water'));
  at(s, 20, 7); eq(only(use(s), 'event'), [], '멀리서 꺼짐');
  at(s, 19, 7); s.facing = [-1, 0];
  eq(mailAction(s, 'right'), { act: 'splash', target: { id: 'smoke', x: 18, y: 7 } });
  eq(only(use(s), 'event'), [{ type: 'event', id: 'smoke', state: 'done' }]);
  eq([only(wait(s, 0.05), 'stamp'), s.town.hosts.fire.mood], [[{ type: 'stamp', stamp: 'stamp-smoke' }], 'wait']);
  // 종
  s = withEvent('smoke', bot(null, 'claw'));
  s.town.parcels = FIRST.map((id, slot) => ({ home: id, state: id === 'fire' ? 'held' : 'shelf', slot }));
  at(s, 17, 4);
  eq(wait(s, 0.05), [{ type: 'event', id: 'smoke', state: 'coming' }]);
  eq(s.town.hosts.fire.mood, 'away');
  visit(s, 'fire');
  eq([mailAction(s, 'right'), use(s), held(s)], [null, [], ['fire']], '곰이 없는데 드림');
  eq(wait(s, 2.4), []);
  eq(wait(s, 0.15), [{ type: 'event', id: 'smoke', state: 'done' }, { type: 'stamp', stamp: 'stamp-smoke' }]);
  wait(s, 1.8); eq([s.town.hosts.fire.mood, mailAction(s, 'right')], ['away', null]);
  wait(s, 0.3); eq(s.town.hosts.fire.mood, 'wait');
  eq(use(s)[0].type, 'give');
  // 곰이 달려오는 중에 물대포로 끄면 우표는 한 장, 곰은 2초 뒤 돌아간다
  s = withEvent('smoke', bot('water', 'claw'));
  at(s, 17, 4); wait(s, 1);
  at(s, 19, 7);
  eq([s.town.event.state, mailAction(s, 'left').act], ['coming', 'splash']);
  eq(only(use(s, 'left'), 'event'), [{ type: 'event', id: 'smoke', state: 'done' }]);
  eq(wait(s, 1.9), [{ type: 'stamp', stamp: 'stamp-smoke' }], '우표가 한 장이 아님');
  eq(s.town.hosts.fire.mood, 'away');
  wait(s, 0.2); eq(s.town.hosts.fire.mood, 'wait', '곰이 안 돌아옴');
  eq([wait(s, 1.5), s.town.event], [[], null], '꺼진 연기를 곰이 또 끔');
  // 막 드린 선물을 여는 중에 종을 울리면, 우표를 준 다음에 달려간다
  s = withEvent('smoke', bot(null, 'claw'));
  s.town.parcels = FIRST.map((id, slot) => ({ home: id, state: id === 'fire' ? 'held' : 'shelf', slot }));
  visit(s, 'fire'); use(s); at(s, 17, 4);
  const evs = wait(s, 1.4);
  eq(evs.map(e => e.state || e.type), ['stamp', 'goal', 'coming'], '소방서 우표를 잃음');
});

test('사건은 한 번에 하나, 안 풀어도 배달은 끝까지', () => {
  const s = play(bot(null, 'claw')), evs = [];
  for (let i = 0; i < 4; i++) { evs.push(...deliverAll(s)); at(s, 28, 4); evs.push(...wait(s, 3.2)); }
  eq(only(evs, 'complete').length, 4);
  eq(only(evs, 'event'), [{ type: 'event', id: 'duck', state: 'new' }], '안 푼 오리가 있는데 또');
  eq(s.town.event.state, 'new', '안 푼 사건이 사라짐');
  // 풀 때마다 우표 없는 사건부터, 다 있으면 돌아가며. 택배 셋마다 하나
  const order = [], t = s.town;
  for (let i = 0; i < 7; i++) {
    order.push(t.event.id);
    solve(s); at(s, 28, 4); wait(s, 3.2);
    eq(t.event, null, '택배가 오기 전에 새 사건');
    deliverAll(s); at(s, 28, 4); wait(s, 3.2);
  }
  eq(order, [...EVENTS, ...EVENTS, 'duck']);
  // 새 택배가 올 때 막 푼 사건이 아직 남아 있으면, 사라진 다음에 나온다
  deliverAll(s); at(s, 28, 4); wait(s, 1.5); solve(s);
  eq(only(wait(s, 2.5), 'event').filter(e => e.state === 'new'), []);
  eq(only(wait(s, 2), 'event').filter(e => e.state === 'new').length, 1);
});
// 떠 있는 사건을 푼다(집게 로봇)
function solve(s) {
  const { id } = s.town.event;
  if (id === 'duck') { at(s, 10, 5); wait(s, 0.05); at(s, 20, 8); wait(s, 0.05); }
  if (id === 'cat') { at(s, 12, 8); use(s); wait(s, 0.05); }
  if (id === 'smoke') { at(s, 17, 4); wait(s, 2.7); }
  eq(s.town.event.state, 'done', id);
}

test('무작위 5000번: 택배는 늘 셋이고 사라지거나 늘지 않는다', () => {
  for (const [robot, seed] of [[bot('claw', 'hook', 'propeller'), 3], [bot('water', 'claw', 'legs'), 11]]) {
    const s = play(robot, [], seed), r = seeded(seed), all = [], spots = [[14, 2], [13, 2], [15, 2], [14, 2], [13, 2], [15, 2], [17, 4], [12, 8], [19, 7], [8, 9], [10, 5], [20, 8], [2, 9]];
    let sent = 0;
    for (let i = 0; i < 5000; i++) {
      const before = s.town.parcels, k = r();
      if (k < 0.2 && !s.air) {
        if (r() < 0.5) at(s, ...spots[Math.floor(r() * spots.length)]);
        else visit(s, (r() < 0.5 && held(s)[0]) || HOME_IDS[Math.floor(r() * 9)]);
      }
      else if (k < 0.45) { const e = useTool(s, r() < 0.5 ? 'left' : 'right'); all.push(...e); sent += only(e, 'give').length; }
      else all.push(...step(s, { dx: Math.round(r() * 2 - 1), dy: Math.round(r() * 2 - 1), special: r() < 0.08 }, 0.05));
      const t = s.town;
      ok(t.parcels.length === 3 && new Set(homes(s)).size === 3, homes(s).join());
      eq(t.parcels.map(p => p.slot), [0, 1, 2]);
      ok(states(s).every(x => ['shelf', 'held', 'done'].includes(x)), states(s).join());
      ok(held(s).length <= handCap(s), '너무 많이 듦');
      if (t.parcels !== before) ok(before.every(p => p.state === 'done'), '안 드린 택배가 바뀜');
      ok(!s.items.length && !s.carrying.length, '택배가 물건이 됨');
    }
    const stamped = only(all, 'stamp').filter(e => HOME_IDS.some(id => e.stamp === `stamp-${id}`)).length;
    const opening = Object.values(s.town.hosts).filter(h => h.mood === 'open').length;
    eq([s.town.served, stamped + opening], [sent, sent], '우표가 사라짐');
    eq(only(all, 'complete').length, Math.floor(stamped / 3));
    // 푼 사건마다 우표 한 장(방금 손으로 푼 것은 다음 step에 나온다)
    const solved = only(all, 'event').filter(e => e.state === 'done').map(e => `stamp-${e.id}`);
    eq([...only(all, 'stamp').map(e => e.stamp).filter(id => EVENTS.includes(id.slice(6))), ...s.town.news.filter(id => EVENTS.includes(id.slice(6)))], solved, '사건 우표');
    ok(solved.length > 2, `사건을 너무 적게 풂 ${robot.move} ${solved.length}`);
    ok(sent > 12, `너무 적게 배달함 ${robot.move} ${sent}`);
  }
});

test('mailAction은 상태를 바꾸지 않고 useMail과 늘 같다', () => {
  const EVENT = { pick: 'pick', give: 'give', wrong: 'wrong', save: 'event', splash: 'event' }, seen = new Set();
  const snap = s => JSON.stringify({ ...s, region: 0, found: 0, toyIn: 0, town: { ...s.town, known: [...s.town.known] } });
  for (let seed = 1; seed < 9; seed++) {
    const s = play(seed % 2 ? bot('water', 'hook') : bot('claw', 'claw'), stamps(seed % 3 ? ['duck'] : ['duck', 'cat']), seed), r = seeded(seed);
    s.town.rest = 0.05; wait(s, 0.1);
    for (let i = 0; i < 400; i++) {
      const k = r();
      if (k < 0.3) at(s, 13 + Math.floor(r() * 3), 2); else if (k < 0.8) visit(s, HOME_IDS[Math.floor(r() * 9)]); else at(s, ...(r() < 0.5 ? [12, 8] : [19, 7]));
      const side = r() < 0.5 ? 'left' : 'right', before = snap(s), a = mailAction(s, side);
      eq(snap(s), before, 'mailAction이 상태를 바꿈');
      const evs = useMail(s, side);
      if (!a) { eq([evs, snap(s)], [[], before]); } else {
        seen.add(a.act);
        eq(evs[0].type, EVENT[a.act]);
        eq(evs[0].home || evs[0].id, a.target.id);
      }
      wait(s, 0.3);
    }
  }
  eq([...seen].sort(), Object.keys(EVENT).sort());
});

test('mailTarget: 선반이면 우체국, 들었으면 그 집, 다른 층이면 엘리베이터, 다 드렸으면 없음', () => {
  const s = play(bot(null, 'claw'), stamps(HOME_IDS));
  s.town.parcels = ['star', 'camp', 'vet'].map((home, slot) => ({ home, state: 'shelf', slot }));
  at(s, 14, 4);
  eq([mailTarget(s), mailTarget(s, 'star'), mailTarget(s, 'camp')], [{ x: 14, y: 1 }, { x: 13, y: 1 }, { x: 14, y: 1 }]);
  eq(mailTarget(s, 'farm'), null, '이번 택배가 아닌 집');
  s.town.parcels[0].state = 'held';
  eq([mailTarget(s), mailTarget(s, 'star')], [{ x: 2, y: 10 }, { x: 2, y: 10 }], '옥상은 엘리베이터로');
  at(s, 5, 14);
  eq([mailTarget(s), mailTarget(s, 'camp')], [{ x: 2, y: 15 }, { x: 5, y: 13 }], '올라오면 그 집, 우체국은 내려가서');
  s.town.parcels[0].state = 'done'; s.town.parcels[1].state = 'held';
  at(s, 14, 4);
  eq([mailTarget(s), mailTarget(s, 'star'), mailTarget(s, 'vet')], [{ x: 26, y: 1 }, null, { x: 15, y: 1 }]);
  s.town.parcels.forEach(p => { p.state = 'done'; });
  eq(mailTarget(s), null);
});

test('길 안내는 나무 상자를 돌아가고, 상자가 밀리면 다시 찾고, 상자가 길을 다 막았으면 상자가 없는 셈 친다', () => {
  // 윗길(3번 줄)과 아랫길(1번 줄)이 있는 방. 오른쪽 끝으로 간다
  const map = ['##########', '#........#', '#..####..#', '#........#', '##########'];
  const r = { ...TOWN, map, start: [1, 3], links: [], toys: [], items: [{ id: 'c', type: 'crate', x: 4, y: 3 }] };
  const s = createPlay(r, bot(null, 'claw'), { boxes: [], dex: [] }), c = s.crates[0];
  at(s, 1, 3);
  ok(mailWay(s, [8, 3]).ahead[1] < 3, `상자 쪽을 가리킴 ${mailWay(s, [8, 3]).ahead}`);
  c.x = 4.5; c.y = 1; ok(mailWay(s, [8, 3]).ahead[1] === 3, '상자가 비켰는데 그대로');
  c.y = 2.5; ok(mailWay(s, [8, 3]).ahead[1] < 3, '반 칸 걸친 상자를 못 봄');
  s.crates.push({ id: 'd', x: 5, y: 1, home: [5, 1] });
  eq(mailWay(s, [8, 3]).ahead, [8, 3], '둘 다 막혔을 때');
});

test('mailTarget: 엘리베이터를 이어 타야 하면 먼저 탈 것을 가리킨다', () => {
  // 세 층: 왼쪽 → 가운데 → 오른쪽. 나중에 탈 것이 목록에는 먼저 있다
  const up2 = [{ from: [6, 2], to: [9, 2] }, { from: [9, 2], to: [6, 2] }], up1 = [{ from: [2, 2], to: [5, 2] }, { from: [5, 2], to: [2, 2] }];
  const map = ['############', '...#...#....', '...#...#....', '############'];
  for (const links of [[...up2, ...up1], [...up1, ...up2]]) {
    const r = { ...TOWN, map, start: [0, 1], links, toys: [], post: { x: 0, y: 0, w: 3 }, homes: [...TOWN.homes.filter(h => h.id !== 'star'), home('star', 10, 0, 2)] };
    const s = createPlay(r, bot(null, 'claw'), { boxes: [], dex: [] });
    s.town.parcels = ['star', 'fire', 'vet'].map((id, slot) => ({ home: id, state: slot ? 'shelf' : 'held', slot }));
    eq(mailTarget(s), { x: 2, y: 2 });
    at(s, 5, 1); eq(mailTarget(s), { x: 6, y: 2 });
    at(s, 10, 1); eq([mailTarget(s), mailTarget(s, 'fire')], [{ x: 10, y: 0 }, { x: 9, y: 2 }]);
  }
});
