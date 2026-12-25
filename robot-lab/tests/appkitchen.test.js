// 화면 테스트: 로봇 식당
import { test, eq, ok } from './harness.js';
import { START_PARTS } from '../parts.js';
import { REGIONS } from '../regions.js';
import { pathTo } from '../rules.js';
import { nextTarget, actionAt } from '../cook.js';
import { KEY, sleep, open, reopen, waitFor, record, center, touch, shown, progressNow, SEA_OK, walk, press, hurry, LINES } from './apphelp.js';

const COOK_BOT = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' };
const ALL_DISHES = 'dish-plain dish-strawberry dish-blueberry dish-cheese dish-banana dish-choco dish-kimchi dish-honey dish-pajeon'.split(' ');
// 휴대폰 가로 크기로 연다: 그리는 화면이 작아 빨리 끝난다(화면 크기별 배치는 layoutcheck.js가 잰다)
async function openKitchen(patch = {}) {
  const w = await open(COOK_BOT, { patch, size: [812, 375] });
  w.__rl.skipSay(true);
  await w.__rl.enterWorld('kitchen', COOK_BOT);
  return w;
}
// 손님 자리 옆에 서서, 들고 있는 음식을 버튼으로 드린다(음식은 손에 쥐여 준다)
async function serve(w, i, dish) {
  const s = w.__rl.world.state, seat = s.kitchen.seats[i];
  // 먹고·나가고·새로 앉는 시간은 빨리 감는다(차례는 그대로 거친다)
  await waitFor(() => { if (seat.mood !== 'wait') seat.t = 99; return seat.mood === 'wait'; }, 9000, `${i}번 손님이 안 앉음`);
  const [dx, dy] = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([x, y]) => s.tiles[seat.y + y][seat.x + x] === '.');
  s.go = null; s.next = null;
  s.x = seat.x + dx + 0.5; s.y = seat.y + dy + 0.5; s.facing = [-dx, -dy];
  s.kitchen.hold = [{ kind: 'dish', id: dish || seat.dish }];
  const id = s.kitchen.hold[0].id;
  press(w, 'left');
  eq(seat.mood, 'eat', '음식을 못 드림');
  await sleep(40);
  return id;
}

test('식당 첫 성공: 설명을 끝까지 → 축하 → 카드 → [더 요리하기]면 같은 state로 이어지고 새 음식이 도감에 들어간다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, s = w.__rl.world.state;
  w.__rl.skipSay(false);
  const ids = [await serve(w, 0), await serve(w, 1), await serve(w, 2)];
  eq(new Set(ids).size, 3);
  ok(ids.every(id => progressNow().dex.includes(id)), `도감 ${progressNow().dex}`);
  eq(d.querySelectorAll('#world .order.done').length, 3, '축하 전에 주문표가 되돌아감');
  await waitFor(() => w.__rl.screen() === 'card', 9000, '카드가 안 나옴');
  ok(said.includes(LINES['dex.' + ids[0]]) && said.indexOf(LINES['done.kitchen']) > said.indexOf(LINES['dex.' + ids[0]]), '설명 → 축하 순서');
  ok(said.includes(LINES['dex.' + ids[2]]) && said.indexOf(LINES['done.kitchen']) > said.indexOf(LINES['dex.' + ids[2]]), '세 번째 음식 설명이 빠짐');
  eq(progressNow().missions, { kitchen: true });
  ok(w.__rl.world && w.__rl.world.state === s, '탐험이 사라짐');
  const t = s.t;
  const btns = [...d.querySelectorAll('#card .real button')];
  eq(btns.map(b => b.textContent), ['더 요리하기', '랩으로']);
  await waitFor(() => shown(btns[0]) && w.getComputedStyle(btns[0]).visibility === 'visible', 5000, '버튼이 안 나옴');
  eq(s.t, t, '카드를 보는 동안 식당이 돎');
  btns[0].click(); btns[1].click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.idle(), 3000, '식당으로 안 돌아옴');
  ok(w.__rl.world.state === s && !d.querySelector('#card .real'), '다른 식당');
  ok(!d.querySelector('#world').classList.contains('ending'), '[랩으로]가 계속 흐림');
  await waitFor(() => s.t > t, 2000, '식당이 안 움직임');
  const more = ALL_DISHES.find(id => !progressNow().dex.includes(id));
  await serve(w, 0, more);
  ok(progressNow().dex.includes(more), '이어서 만든 새 음식이 도감에 없음');
});

// 노바를 느리게(배율 k) 해서 말하는 동안·축하하는 동안 음식을 드릴 틈을 만든다
const novaPace = async (w, k) => (await w.eval(`import(${JSON.stringify(new URL('../nova.js', import.meta.url).href)})`))._setTimeScale(k);
// 세 분을 다 드려 축하가 시작된 뒤, 카드가 뜨기 전에 dishes(드린 음식들)를 한 자리씩 더 드린다
async function serveInFinale(w, dishes) {
  const s = w.__rl.world.state;
  w.__rl.skipSay(false);
  const ids = [await serve(w, 0), await serve(w, 1)];
  await novaPace(w, 0.4);
  ids.push(await serve(w, 2));
  const tags = [];
  for (const [i, dish] of dishes(ids).entries()) {
    Object.assign(s.kitchen.seats[i], { mood: 'wait', dish: 'dish-honey', ate: null, t: 0 });   // 손님이 금방 다시 앉은 셈
    await serve(w, i, dish);
    ok(w.document.querySelector('#world').classList.contains('ending') && w.__rl.screen() === 'world', '축하 중이 아님');
    tags.push(w.__rl.world.fx.list().some(p => p.name && p.dish === dish));
  }
  await novaPace(w, 0.05);
  return { ids, tags };
}

test('식당: 2·3번째를 잇달아 드려도 하던 설명 → 3번째 설명 → 축하 순서로 말한다', async () => {
  const w = await openKitchen(), said = record(w);
  w.__rl.skipSay(false);
  const ids = [await serve(w, 0)];
  await waitFor(() => said.includes(LINES['dex.' + ids[0]]) && w.__rl.idle(), 4000);
  await novaPace(w, 0.3);
  ids.push(await serve(w, 1), await serve(w, 2));
  await waitFor(() => said.includes(LINES['done.kitchen']), 9000, '축하가 없음');
  eq(said.filter(t => t !== LINES['goal.one']), [...ids.map(id => LINES['dex.' + id]), LINES['done.kitchen']]);
});

test('식당: 축하하는 동안 드린 새 음식도 도감에 들어가고, 설명은 [더 요리하기] 뒤 맨 먼저(마지막 것만) 한다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, more = ['dish-kimchi', 'dish-pajeon'];
  const { ids, tags } = await serveInFinale(w, ids => [...more, ids[0]]);
  ok(more.every(id => progressNow().dex.includes(id)), `도감 ${progressNow().dex}`);
  eq(tags, [true, true, false], '이름표');
  eq(progressNow().met[ids[0]], 1, '또 드린 횟수');
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
  ok(!more.some(id => said.includes(LINES['dex.' + id])), '축하 중에 설명이 끼어듦');
  const n = said.length;
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => said.length > n, 3000, '설명이 없음');
  eq(said[n], LINES['dex.dish-pajeon']);
  await waitFor(() => w.__rl.idle(), 4000);
  ok(!said.includes(LINES['dex.dish-kimchi']), '밀린 설명을 다 함');
});

test('식당: 축하하는 동안 드린 새 음식은 [랩으로] 가도 저장되고, 다음에 가서 뒤늦게 설명하지 않는다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document;
  await serveInFinale(w, () => ['dish-kimchi']);
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
  d.querySelector('#card .acts [data-pick="lab"]').click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 3000, '랩으로 안 감');
  ok(progressNow().dex.includes('dish-kimchi'), '도감에 없음');
  await w.__rl.enterWorld('kitchen', COOK_BOT);
  await sleep(200);
  ok(!said.includes(LINES['dex.dish-kimchi']), '뒤늦게 설명함');
});

test('식당 카드에서 [랩으로]면 랩으로 가고 새 파츠를 소개한다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document;
  w.__rl.world.fire([{ type: 'box', boxId: 'kitchen-ladle', part: 'ladle' }, { type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 6000, '카드가 안 나옴');
  d.querySelector('#card .acts [data-pick="lab"]').click();
  await waitFor(() => w.__rl.screen() === 'lab', 2000, '랩으로 안 감');
  eq(w.__rl.world, null, '식당이 남아 돎');
  await waitFor(() => w.__rl.idle(), 4000);
  ok(said.includes(LINES['newpart.ladle']), '새 파츠 소개가 없음');
});

test('이미 깬 식당: 손님 셋마다 again.kitchen, 카드 없음', async () => {
  const w = await openKitchen({ missions: { kitchen: true }, dex: ALL_DISHES }), said = record(w);
  for (let n = 1; n <= 2; n++) {
    said.length = 0;
    for (const i of [0, 1, 2]) await serve(w, i);
    await waitFor(() => said.includes(LINES['again.kitchen']), 3000, `${n}번째 칭찬이 없음`);
    eq(w.__rl.completes.length, n);
    eq(w.__rl.screen(), 'world');
  }
  ok(!said.includes(LINES['done.again']) && !said.includes(LINES['done.kitchen']));
});

test('화성·심해의 카드는 예전처럼 [닫기] 하나', async () => {
  for (const id of ['mars', 'sea']) {
    const w = await open(SEA_OK);
    w.__rl.skipSay(true);
    await w.__rl.enterWorld(id, SEA_OK);
    w.__rl.world.fire([{ type: 'complete' }]);
    await waitFor(() => w.__rl.screen() === 'card', 6000, '카드가 안 나옴');
    eq(w.__rl.world, null, '탐험이 남음');
    eq([...w.document.querySelectorAll('#card .real button')].map(b => b.textContent), ['닫기']);
  }
});

test('식당: 조이스틱을 누른 채 카드가 떴다가 이어 하면 로봇이 칸 가운데에 서 있고 혼자 걷지 않는다', async () => {
  const w = await openKitchen(), d = w.document, s = w.__rl.world.state, stick = d.querySelector('#world .stick'), c = center(stick);
  const from = s.x;
  touch(w, stick, 'pointerdown', 1, c);
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  await sleep(120);
  ok(s.x > from + 0.1, '안 걸음');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 6000, '카드가 안 나옴');
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.idle(), 3000, '식당으로 안 돌아옴');
  await waitFor(() => !s.go, 2000, '계속 걸음');
  const p = [s.x, s.y];
  await sleep(300);
  eq([s.x, s.y], p, '혼자 걸음');
  eq([s.x % 1, s.y % 1], [0.5, 0.5], '칸 가운데가 아님');
});

test('식당: 정말 드린 음식이 처음이면 first, 아는 음식은 세 번째에 again(횟수는 한 번에 하나씩)', async () => {
  const w = await openKitchen({ missions: { kitchen: true }, dex: ALL_DISHES.slice(1) }), said = record(w), fx = w.__rl.world.fx;
  const tag = () => fx.list().find(p => p.name);
  await serve(w, 0, 'dish-plain');
  ok(tag() && tag().dish === 'dish-plain', '새 음식 이름표가 없음');
  await waitFor(() => said.includes(LINES['dex.dish-plain']), 2000, '새 음식 설명이 없음');
  ok(!progressNow().met['dish-plain'], '처음인데 만난 횟수를 셈');
  await waitFor(() => w.__rl.idle() && !tag(), 4000);
  for (const [i, n] of [[1, 1], [2, 2]]) {
    await serve(w, i, 'dish-honey');
    eq(progressNow().met['dish-honey'], n);
    ok(!tag(), '아는 음식인데 이름표');
  }
  await waitFor(() => w.__rl.idle(), 3000);
  await serve(w, 0, 'dish-honey');
  ok(tag() && tag().dish === 'dish-honey', '세 번째인데 이름표가 없음');
  ok(!progressNow().met['dish-honey'], '횟수가 안 돌아감');
});

test('식당: 주문표를 누르면(조이스틱을 쥔 채로도) 재료 있는 곳을 말하고, 위쪽 목표 글자는 없다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, s = w.__rl.world.state, stick = d.querySelector('#world .stick');
  touch(w, stick, 'pointerdown', 1, center(stick));
  const i = s.kitchen.seats.findIndex(o => o.dish === 'dish-banana'), card = d.querySelectorAll('#world .order')[i];
  touch(w, card, 'pointerdown', 2, center(card));
  await waitFor(() => said.includes(LINES['where.banana']), 2000, '어디 있는지 안 말함');
  ok(stick.classList.contains('on'), '조이스틱이 풀림');
  ok(!shown(d.querySelector('#world .goal')), '목표 글자가 주문표와 겹침');
});

test('식당: 조리대에 막히면 조리대 이야기, 팬·재료 통·식탁 앞에서는 말도 소리도 없다', async () => {
  const w = await openKitchen(), said = record(w), s = w.__rl.world.state, stick = w.document.querySelector('#world .stick'), c = center(stick);
  const push = async (x, y) => {
    s.go = null; s.lastBlock = {}; s.x = x + 0.5; s.y = y + 0.5;
    touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x, y: c.y + 90 });
    await sleep(150);
    touch(w, stick, 'pointerup', 1, c);
  };
  await push(4, 3);   // 팬 앞
  eq([s.x, s.y], [4.5, 3.5]);
  eq(said, []);
  ok(!w.__rl.world.fx.list().length, '팬 앞에서 부딪힌 연출');
  await push(6, 3);   // 팬과 냄비 사이 조리대
  await waitFor(() => said.length, 1000, '조리대 말이 없음');
  eq(said[0], LINES['blocked.counter']);
});

test('식당: 주문표를 잇달아 누르다 미션이 끝나면 하던 말만 하고 축하한다(두 번째 누른 말은 나중에도 안 한다)', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, s = w.__rl.world.state;
  w.__rl.skipSay(false);
  await novaPace(w, 0.2);
  const tap = dish => { const c = d.querySelectorAll('#world .order')[s.kitchen.seats.findIndex(o => o.dish === dish)]; touch(w, c, 'pointerdown', 2, center(c)); };
  tap('dish-strawberry');
  await waitFor(() => said.includes(LINES['where.strawberry']), 2000, '첫 주문 말이 없음');
  tap('dish-banana');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.idle(), 3000, '식당으로 안 돌아옴');
  await sleep(200);
  eq(said.slice(0, 2), [LINES['where.strawberry'], LINES['done.kitchen']]);
  ok(!said.includes(LINES['where.banana']), '밀린 주문 말을 함');
});

// ── 식당 열기 ──
// 손가락으로만 주문 dish의 다음 할 일을 한다: 갈 곳 옆 칸까지 조이스틱으로 걷고, 그쪽을 밀어 바라보고, 할 일이 뜬 도구 버튼을 누른다
const WALLS = REGIONS.kitchen.map.map((row, y) => [...row].map((t, x) => (t === '~' || REGIONS.kitchen.items.some(i => i.x === x && i.y === y) ? '#' : t)).join(''));   // 얼음과 나무 상자는 돌아간다
async function work(w, robot, dish) {
  const s = w.__rl.world.state, n = nextTarget(s, dish), stick = w.document.querySelector('#world .stick'), c = center(stick);
  if (!n) { await sleep(30); return null; }
  const cell = () => [Math.floor(s.x), Math.floor(s.y)];
  const path = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => pathTo({ ...REGIONS.kitchen, map: WALLS, start: cell() }, robot, n.x + dx, n.y + dy)).filter(Boolean).sort((a, b) => a.length - b.length)[0];
  if (path.length > 1) { await walk(w, path.slice(1).map(k => k.split(',').map(v => +v + 0.5))); await waitFor(() => !s.go, 1000, '안 멈춤'); }
  eq(cell().join(), path.at(-1), '갈 칸에 안 섬');
  const dir = [n.x - cell()[0], n.y - cell()[1]];
  if (s.facing.join() !== dir.join()) {
    touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x + dir[0] * 90, y: c.y + dir[1] * 90 });
    await waitFor(() => s.facing.join() === dir.join(), 1000, '안 바라봄');
    touch(w, stick, 'pointerup', 1, c);
  }
  const side = ['left', 'right'].find(k => actionAt(s, k));
  if (!side) { await sleep(30); return null; }   // 굽는 중
  const { act } = actionAt(s, side);
  press(w, side);
  await sleep(40);
  return act;
}

test('처음 파츠(바퀴·집게·뒤집개)로 식당 미션을 조이스틱과 버튼만으로 끝까지 한다: 출동 → 손님 셋 → 카드 → 랩', async () => {
  ok(Object.values(COOK_BOT).every(p => START_PARTS.includes(p)), '처음 가진 파츠가 아님');
  const w = await open(COOK_BOT, { lock: true, size: [812, 375] }), d = w.document;
  w.__rl.skipSay(true);
  d.querySelector('.rg[data-region="kitchen"]').click();
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 5000, '식당으로 출동이 안 됨');
  hurry(w);
  const acts = [];
  for (const { dish } of w.__rl.world.state.kitchen.seats.map(o => ({ ...o }))) {
    for (let i = 0; i < 400; i++) { const a = await work(w, COOK_BOT, dish); if (a) acts.push(a); if (a === 'serve') break; }
  }
  eq(w.__rl.completes, ['kitchen'], `한 일 ${acts}`);
  eq(['pour', 'take', 'top', 'flip', 'plate', 'serve'].map(a => acts.filter(b => b === a).length), [3, 2, 2, 3, 3, 3], `${acts}`);
  eq([...progressNow().dex].sort(), ['dish-banana', 'dish-plain', 'dish-strawberry'], '주문한 음식');
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 6000, '카드가 안 나옴');
  eq(progressNow().missions, { kitchen: true });
  d.querySelector('#card .acts [data-pick="lab"]').click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 3000, '랩으로 안 돌아옴');
  ok(d.querySelector('.rg[data-region="kitchen"]').classList.contains('done'), '지도에 별이 없음');
});

test('화성·심해만 있던 때의 저장으로 열어도 기록이 그대로이고, 식당에 바로 갈 수 있다', async () => {
  const old = { v: 1, owned: [...START_PARTS, 'tread', 'tough'], boxes: ['sea-tough'], missions: { mars: true, sea: true }, robot: COOK_BOT,
    introSeen: true, muted: false, seen: ['hello', 'newpart.tread', 'newpart.tough'], dex: ['turtle', 'octopus'] };   // met도 음식도 없다
  localStorage.setItem(KEY, JSON.stringify(old));
  const w = await reopen({ lock: true }), d = w.document;
  await waitFor(() => w.__rl.idle(), 4000, '인사가 안 끝남');
  w.__rl.skipSay(true);
  eq([...d.querySelectorAll('.rg.done')].map(b => b.dataset.region), ['sea', 'mars']);
  eq([...d.querySelectorAll('.rg.sel')].map(b => b.dataset.region), ['kitchen'], '새로 열린 곳이 골라져 있음');
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world && w.__rl.idle(), 5000, '식당으로 안 감');
  eq(w.__rl.entered, ['kitchen']);
  const dish = await serve(w, 0);
  const now = progressNow();
  eq(now.dex, ['turtle', 'octopus', dish]);
  eq([now.missions, now.boxes, [...now.owned].sort()], [old.missions, old.boxes, [...old.owned].sort()]);
});
