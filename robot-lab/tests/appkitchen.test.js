// 화면 테스트: 로봇 식당
import { test, eq, ok } from './harness.js';
import { START_PARTS } from '../parts.js';
import { REGIONS } from '../regions.js';
import { pathTo } from '../rules.js';
import { nextTarget, actionAt } from '../cook.js';
import { DISHES, DISH_IDS, MYSTERY, STAGES } from '../dishes.js';
import { KEY, frame, sleep, open, reopen, waitFor, record, center, touch, shown, progressNow, SEA_OK, walk, press, hurry, LINES } from './apphelp.js';

const COOK_BOT = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' };
// 손님 served명까지 드린 저장(그때까지 받은 파츠도 소개까지 끝났고, 딱 3·7·12명이면 마지막 천만 아직이다)
function after(served, more = {}) {
  const got = STAGES.filter(o => o.at <= served);
  return { served, missions: served >= 3 ? { kitchen: true } : {}, boxes: got.map(o => o.box), owned: [...START_PARTS, ...got.map(o => o.part)], seen: [...got.map(o => `newpart.${o.part}`), ...got.filter(o => o.at < served).map(o => `menu.${o.at}`)], ...more };
}
// 휴대폰 가로 크기로 연다: 그리는 화면이 작아 빨리 끝난다(화면 크기별 배치는 layoutcheck.js가 잰다)
async function openKitchen(patch = {}) {
  const w = await open(COOK_BOT, { patch, size: [812, 375] });
  w.__rl.skipSay(true);
  await w.__rl.enterWorld('kitchen', COOK_BOT);
  return w;
}
// 손님 자리 옆에 서서, 들고 있는 음식을 버튼으로 드린다(음식은 손에 쥐여 준다). dish를 주면 손님이 그것을 주문한 것으로 한다
async function serve(w, i, dish) {
  const s = w.__rl.world.state, seat = s.kitchen.seats[i];
  // 먹고·나가고·새로 앉는 시간은 빨리 감는다(차례는 그대로 거친다)
  await waitFor(() => { if (seat.mood !== 'wait') seat.t = 99; return seat.mood === 'wait'; }, 9000, `${i}번 손님이 안 앉음`);
  const [dx, dy] = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([x, y]) => s.tiles[seat.y + y][seat.x + x] === '.');
  s.go = null; s.next = null;
  s.x = seat.x + dx + 0.5; s.y = seat.y + dy + 0.5; s.facing = [-dx, -dy];
  if (dish) seat.dish = dish;
  s.kitchen.hold = [{ kind: 'dish', id: seat.dish }];
  const id = s.kitchen.hold[0].id;
  press(w, 'left');
  eq(seat.mood, 'eat', '음식을 못 드림');
  await sleep(40);
  return id;
}
const tray = w => w.document.querySelector('#world .tray');
// 은쟁반(4.2초)과 저절로 도는 시간을 빨리 감는다
const rush = (w, k = 8) => { const real = w.setTimeout.bind(w); w.setTimeout = (fn, ms, ...a) => real(fn, ms > 3000 ? ms / k : ms, ...a); };
const cardUp = (w, ms = 9000) => waitFor(() => w.__rl.screen() === 'card' && !w.document.querySelector('#card .acts').hidden, ms, '카드가 안 나옴');
const pick = (w, v) => w.document.querySelector(`#card .acts [data-pick="${v}"]`).click();
const inOrder = (said, keys) => { const at = keys.map(k => said.indexOf(LINES[k])); ok(at.every((v, i) => v >= 0 && (!i || v > at[i - 1])), `차례 ${keys} ${at} ${JSON.stringify(said)}`); };

test('3명째: 음식 설명 → 축하 → 은쟁반 → 진짜 로봇 카드 → [더 요리하기]면 같은 식당에서 천이 걷힌다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, s = w.__rl.world.state;
  w.__rl.skipSay(false); rush(w);
  const ids = [await serve(w, 0), await serve(w, 1)];
  eq([progressNow().served, progressNow().boxes, progressNow().missions], [2, [], {}]);
  ids.push(await serve(w, 2));
  // 드린 바로 뒤: 축하를 듣기 전에 모두 저장돼 있다
  const p = progressNow();
  eq([p.served, p.boxes, p.owned.includes('ladle'), p.missions, [...p.dex].sort()], [3, ['kitchen-ladle'], true, { kitchen: true }, [...ids].sort()]);
  await waitFor(() => tray(w), 9000, '은쟁반이 안 나옴');
  inOrder(said, [`dex.${ids[0]}`, `dex.${ids[2]}`, 'done.kitchen']);
  ok(tray(w).textContent.includes('국자') && w.__rl.screen() === 'world' && s.kitchen.stage === 0, '파츠 이름이 없거나 천이 먼저 걷힘');
  const t = s.t;
  await cardUp(w);
  inOrder(said, ['done.kitchen', 'reward.first', 'real.kitchen']);
  ok(!tray(w), '은쟁반이 남음');
  eq(s.t, t, '은쟁반과 카드를 보는 동안 식당이 돎');
  const btns = [...d.querySelectorAll('#card .real button')];
  eq(btns.map(b => b.textContent), ['더 요리하기', '랩으로']);
  eq([w.__rl.world.state === s, s.kitchen.stage, said.includes(LINES['menu.open'])], [true, 0, false], '카드 전에 천이 걷힘');
  btns[0].click(); btns[1].click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.idle(), 5000, '식당으로 안 돌아옴');
  eq([w.__rl.world.state === s, s.kitchen.stage], [true, 3]);
  inOrder(said, ['real.kitchen', 'menu.open']);
  ok(!d.querySelector('#world').classList.contains('ending'), '[랩으로]가 계속 흐림');
  await waitFor(() => s.t > t, 2000, '식당이 안 움직임');
  await serve(w, 0, 'dish-ramen');
  eq([progressNow().served, progressNow().dex.includes('dish-ramen')], [4, true]);
  eq(w.__rl.completes, ['kitchen']);
});

test('7·12명째: 음식 설명 → 은쟁반(그동안 식당은 멈춤) → 천 걷기. 카드는 없다', async () => {
  for (const [n, part, box, name, dish] of [[7, 'hook', 'kitchen-hook', '택배 걸이', 'dish-ramen'], [12, 'water', 'kitchen-water', '물대포', 'dish-pizza']]) {
    const w = await openKitchen(after(n - 1)), said = record(w), s = w.__rl.world.state, stick = w.document.querySelector('#world .stick'), c = center(stick);
    rush(w); w.__rl.skipSay(false);
    await serve(w, 0, dish);
    const p = progressNow();
    eq([p.served, p.boxes.includes(box), p.owned.includes(part)], [n, true, true], `${n}명째 저장`);
    touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x, y: c.y - 90 });   // 조이스틱을 쥔 채
    const heard = () => w.__rl.sound().played + w.__rl.sound().dropped;
    await waitFor(() => tray(w), 9000, '은쟁반이 안 나옴');
    const before = heard();
    await waitFor(() => said.includes(LINES['reward.more']), 3000, '선물 말이 없음');
    eq(heard() - before, 2, '뚜껑과 새 파츠 소리가 말보다 먼저 나야 함');
    inOrder(said, [`dex.${dish}`, 'reward.more']);
    ok(tray(w).textContent.includes(name), tray(w).textContent);
    eq(tray(w).querySelectorAll('.menu span').length, DISH_IDS.filter(id => DISHES[id].open === n).length, '새 음식');
    const t = s.t;
    await sleep(150);
    w.document.querySelector('#world .back').click();
    eq([s.t, w.__rl.screen(), s.kitchen.stage < n], [t, 'world', true], '은쟁반 동안');
    await waitFor(() => !tray(w) && s.kitchen.stage === n, 9000, '천이 안 걷힘');
    await waitFor(() => w.__rl.idle(), 5000);
    inOrder(said, ['reward.more', 'menu.open']);
    await waitFor(() => s.t > t, 2000, '식당이 안 움직임');
    eq([w.__rl.screen(), w.__rl.world.state === s, w.document.querySelector('#world').classList.contains('ending'), w.__rl.completes, said.includes(LINES['real.kitchen'])], ['world', true, false, [], false]);
    await waitFor(() => !s.go, 2000, '혼자 걸음');
  }
});

test('이미 가진 파츠면 은쟁반 없이 축하와 천 걷기만 한다', async () => {
  let w = await openKitchen({ owned: [...START_PARTS, 'ladle'] }), said = record(w);
  w.__rl.skipSay(false);
  for (const i of [0, 1, 2]) await serve(w, i);
  await cardUp(w);
  ok(said.includes(LINES['done.kitchen']) && !said.includes(LINES['reward.first']) && !tray(w), '은쟁반이 나옴');
  eq([progressNow().boxes, progressNow().owned.filter(id => id === 'ladle').length], [['kitchen-ladle'], 1]);
  pick(w, 'more');
  await waitFor(() => w.__rl.idle() && w.__rl.world.state.kitchen.stage === 3, 4000, '천이 안 걷힘');
  const { owned } = after(3);
  w = await openKitchen(after(6, { owned: [...owned, 'hook'] })); said = record(w);
  w.__rl.skipSay(false);
  await serve(w, 0);
  await waitFor(() => w.__rl.idle() && w.__rl.world.state.kitchen.stage === 7, 6000, '천이 안 걷힘');
  inOrder(said, ['again.kitchen', 'menu.open']);
  ok(!said.includes(LINES['reward.more']), '은쟁반이 나옴');
});

test('세 번째 손님께 드리자마자 앱을 끄거나 [랩으로]를 눌러도 손님 수·국자·별이 남고, 다음에 들어오면 천이 걷힌다', async () => {
  for (const how of ['끄기', '랩으로']) {
    let w = await openKitchen(after(2));
    const s = w.__rl.world.state, seat = s.kitchen.seats[0], dish = seat.dish;
    Object.assign(s, { x: seat.x + 0.5, y: seat.y - 0.5, facing: [0, 1] }); s.kitchen.hold = [{ kind: 'dish', id: dish }];
    press(w, 'left');   // 다음 프레임을 기다리지 않는다
    if (how === '끄기') { w = await reopen({ lock: true, size: [812, 375] }); w.__rl.skipSay(true); }
    else w.document.querySelector('#world .back').click();
    const said = record(w), d = w.document;
    await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 5000, `${how}: 랩이 아님`);
    const p = progressNow();
    eq([p.served, p.boxes, p.owned.includes('ladle'), p.missions, p.dex], [3, ['kitchen-ladle'], true, { kitchen: true }, [dish]], how);
    ok(p.seen.includes('newpart.ladle') && (how === '끄기' || said.includes(LINES['newpart.ladle'])), `${how}: 새 파츠 소개가 없음`);
    eq(d.querySelector('.rg[data-region="kitchen"] .bx').textContent, '받은 파츠 1/3');
    for (const [k, on] of [[0, true], [1, false]]) {   // 한 번 걷었으면 다시 들어와도 또 걷지 않는다
      d.querySelector('.rg[data-region="kitchen"]').click(); d.querySelector('#go').click();
      await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world && w.__rl.idle(), 6000, `${how}: 식당으로 안 감`);
      eq([w.__rl.world.state.kitchen.served, w.__rl.world.state.kitchen.stage, said.includes(LINES['menu.open'])], [3, 3, on], `${how} ${k}번째`);
      ok(!tray(w), '은쟁반이 또 나옴');
      if (k) break;
      said.length = 0;
      d.querySelector('#world .back').click();
      await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 5000);
    }
    await serve(w, 0);
    eq(progressNow().served, 4, '이어 세기');
    eq(w.__rl.screen(), 'world');
  }
});

// 랩에서 지역을 골라 출동한다. 탐험 화면이 뜨자마자 돌아온다
async function goTo(w, id) {
  const d = w.document;
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 6000, '랩이 아님');
  d.querySelector(`.rg[data-region="${id}"]`).click(); d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 6000, `${id}로 안 감`);
}

test('축하하는 동안 4번째 손님께 드리고 [랩으로]를 골라도 다음에 들어오면 천이 걷히고 말한다. 그다음에는 조용하다', async () => {
  const w = await openKitchen(after(2)), said = record(w), d = w.document;
  rush(w); w.__rl.skipSay(false);
  await serve(w, 0); await serve(w, 1);
  await cardUp(w);
  eq(progressNow().served, 4);
  pick(w, 'lab');
  for (const [stage, told] of [[0, true], [3, false]]) {
    await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 6000);
    said.length = 0;
    await goTo(w, 'kitchen');
    eq(w.__rl.world.state.kitchen.stage, stage, '들어올 때');
    await waitFor(() => w.__rl.idle() && w.__rl.world.state.kitchen.stage === 3, 5000, '천이 안 걷힘');
    eq([said.includes(LINES['menu.open']), progressNow().seen.includes('menu.3')], [told, true]);
    d.querySelector('#world .back').click();
  }
});

test('걷을 천이 없으면 식당도 내리자마자 [랩으로]가 된다', async () => {
  for (const id of ['mars', 'kitchen']) {
    const w = await open(COOK_BOT, { patch: after(5, { missions: { mars: true, kitchen: true } }), size: [812, 375] });
    await goTo(w, id);
    await sleep(5);
    w.document.querySelector('#world .back').click();
    await sleep(5);
    eq(w.__rl.screen(), 'lab', id);
  }
});

test('3·7·12명째 흐름 내내 화면을 돌리고 [랩으로]·도감·주문표를 눌러도 멈추거나 끼어들지 않는다', async () => {
  for (const n of [3, 7, 12]) {
    const w = await openKitchen(after(n - 1)), said = record(w), d = w.document, s = w.__rl.world.state;
    rush(w); w.__rl.skipSay(false);
    await serve(w, 0);
    const done = () => (n === 3 ? w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden : s.kitchen.stage === n && w.__rl.idle());
    let trays = 0, was = false, turns = 0;
    for (let i = 0; !done() && i < 400; i++) {
      const now = !!tray(w);
      if (now && !was) trays++;
      was = now;
      if (s.kitchen.stage !== n) for (const q of ['.back', '.dexbtn', '.order']) d.querySelector(`#world ${q}`)?.click();
      if (i % 6 === 0) { const [a, b] = turns++ % 2 ? [812, 375] : [375, 812]; Object.assign(frame.style, { width: `${a}px`, height: `${b}px` }); }
      await sleep(25);
    }
    ok(done() && turns > 1, `${n}명째에서 멈춤 ${JSON.stringify(said)}`);
    eq([progressNow().served, progressNow().boxes, trays, w.__rl.dex.isOpen()], [n, STAGES.filter(o => o.at <= n).map(o => o.box), 1, false], `${n}명째`);
    eq(said.filter(t => t === LINES['menu.open']).length, n === 3 ? 0 : 1, `${n}명째 천`);
  }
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
    Object.assign(s.kitchen.seats[i], { mood: 'wait', ate: null, t: 0 });   // 손님이 금방 다시 앉은 셈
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
  eq(said.filter(t => t !== LINES['goal.one'] && t !== LINES['goal.one.1']).slice(0, 4), [...ids.map(id => LINES['dex.' + id]), LINES['done.kitchen']]);
});

test('식당: 축하하는 동안 드린 새 음식도 도감에 들어가고, 설명은 [더 요리하기]로 천이 걷힌 다음에(마지막 것만) 한다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, more = ['dish-bananamilk', 'dish-pajeon'];
  rush(w);
  const { ids, tags } = await serveInFinale(w, ids => [...more, ids[0]]);
  ok(more.every(id => progressNow().dex.includes(id)), `도감 ${progressNow().dex}`);
  eq(tags, [true, true, false], '이름표');
  eq(progressNow().met[ids[0]], 1, '또 드린 횟수');
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
  ok(!more.some(id => said.includes(LINES['dex.' + id])), '축하 중에 설명이 끼어듦');
  const n = said.length;
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => said.includes(LINES['dex.dish-pajeon']), 5000, '설명이 없음');
  eq(said.slice(n, n + 2), [LINES['menu.open'], LINES['dex.dish-pajeon']]);
  await waitFor(() => w.__rl.idle(), 4000);
  ok(!said.includes(LINES['dex.dish-bananamilk']), '밀린 설명을 다 함');
  eq(progressNow().served, 6);
});

test('식당: 축하하는 동안 드린 새 음식은 [랩으로] 가도 저장되고, 다음에 가서 뒤늦게 설명하지 않는다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document;
  rush(w);
  await serveInFinale(w, () => ['dish-pajeon']);
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
  d.querySelector('#card .acts [data-pick="lab"]').click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 3000, '랩으로 안 감');
  ok(progressNow().dex.includes('dish-pajeon'), '도감에 없음');
  await w.__rl.enterWorld('kitchen', COOK_BOT);
  await sleep(200);
  ok(!said.includes(LINES['dex.dish-pajeon']), '뒤늦게 설명함');
});

test('식당 카드에서 [랩으로]면 랩으로 가고 새 파츠를 소개한다. 천은 다음에 들어올 때 걷힌다', async () => {
  const w = await openKitchen(after(2)), said = record(w), d = w.document;
  rush(w);
  await serve(w, 0);
  await cardUp(w);
  pick(w, 'lab');
  await waitFor(() => w.__rl.screen() === 'lab', 2000, '랩으로 안 감');
  eq(w.__rl.world, null, '식당이 남아 돎');
  await waitFor(() => w.__rl.idle(), 4000);
  ok(said.includes(LINES['newpart.ladle']) && !said.includes(LINES['menu.open']), '새 파츠 소개가 없거나 천이 걷힘');
  ok(!d.querySelector('.shelf .cell[data-part="ladle"]').classList.contains('locked'), '국자가 잠겨 있음');
  d.querySelector('.rg[data-region="kitchen"]').click(); d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && said.includes(LINES['menu.open']), 6000, '천이 안 걷힘');
  eq(w.__rl.world.state.kitchen.stage, 3);
});

test('12명 뒤로는 다섯 명마다 again.kitchen. 카드도 은쟁반도 없다', async () => {
  const w = await openKitchen(after(12, { served: 13, dex: DISH_IDS, seen: ['dex.all.kitchen', ...STAGES.flatMap(o => [`newpart.${o.part}`, `menu.${o.at}`])] })), said = record(w), again = () => said.filter(t => t === LINES['again.kitchen']).length;
  for (let n = 14; n <= 22; n++) {
    await serve(w, n % 3);
    await waitFor(() => w.__rl.idle(), 3000);
    eq([progressNow().served, again()], [n, n < 17 ? 0 : n < 22 ? 1 : 2], `${n}명째`);
  }
  eq([w.__rl.screen(), w.__rl.completes, !!tray(w)], ['world', [], false]);
});

test('모자람·안 받음은 세 번에 한 번만, 다른 재료·기구는 늘 말한다. 먹보 통은 처음 한 번만', async () => {
  const w = await openKitchen(after(4, { dex: DISH_IDS })), said = record(w), s = w.__rl.world.state, count = k => said.filter(t => t === LINES[k]).length;
  // 사이사이 말풍선이 비워져야 같은 말도 새로 센다
  const fire = async e => { w.__rl.world.fire([e]); await waitFor(() => w.__rl.idle() && !w.document.querySelector('#nova .bubble').textContent, 3000); };
  const seat = s.kitchen.seats[0].id;
  for (let i = 0; i < 6; i++) { said.length = i ? said.length : 0; await fire({ type: 'short', seat, missing: ['dough'] }); }
  const shorts = said.length;
  said.length = 0;
  for (let i = 0; i < 6; i++) await fire({ type: 'no', seat, dish: 'dish-pizza' });
  eq([shorts <= 2 && shorts > 0, count('serve.no') <= 2 && count('serve.no') > 0], [true, true], '세 번에 한 번');
  said.length = 0;
  await fire({ type: 'mystery', id: 'pan1', why: 'food', wrong: ['milk'], seat });
  await fire({ type: 'mystery', id: 'pan1', why: 'tool', wrong: [], seat });
  await fire({ type: 'mystery', id: 'pan1', why: 'food', wrong: ['milk'], seat });
  eq(said, ['cook.wrongFood', 'cook.wrongTool', 'cook.wrongFood'].map(k => LINES[k]));
  said.length = 0;
  await fire({ type: 'plated', id: 'pan1', dish: MYSTERY });   // 손에 든 것이 없으면(버릴 것이 없으면) 말하지 않는다
  eq(count('trash.hint'), 0);
  s.kitchen.hold = [{ kind: 'dish', id: MYSTERY }];
  for (let i = 0; i < 2; i++) await fire({ type: 'plated', id: 'pan1', dish: MYSTERY });
  eq([count('trash.hint'), progressNow().seen.includes('trash.hint')], [1, true]);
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
  const w = await openKitchen(after(12, { served: 13, dex: DISH_IDS.slice(1) })), said = record(w), fx = w.__rl.world.fx;
  const tag = () => fx.list().find(p => p.name);
  await serve(w, 0, 'dish-strawberry');
  ok(tag() && tag().dish === 'dish-strawberry', '새 음식 이름표가 없음');
  await waitFor(() => said.includes(LINES['dex.dish-strawberry']), 2000, '새 음식 설명이 없음');
  ok(!progressNow().met['dish-strawberry'], '처음인데 만난 횟수를 셈');
  await waitFor(() => w.__rl.idle() && !tag(), 4000);
  for (const [i, n] of [[1, 1], [2, 2]]) {
    await serve(w, i, 'dish-pizza');
    eq(progressNow().met['dish-pizza'], n);
    ok(!tag(), '아는 음식인데 이름표');
  }
  await waitFor(() => w.__rl.idle(), 3000);
  await serve(w, 0, 'dish-pizza');
  ok(tag() && tag().dish === 'dish-pizza', '세 번째인데 이름표가 없음');
  ok(!progressNow().met['dish-pizza'], '횟수가 안 돌아감');
});

test('식당: 주문표를 누르면(조이스틱을 쥔 채로도) 주문을 읽어 주고, 위쪽 목표 글자는 없다', async () => {
  const w = await openKitchen(), said = record(w), d = w.document, s = w.__rl.world.state, stick = d.querySelector('#world .stick');
  touch(w, stick, 'pointerdown', 1, center(stick));
  const card = d.querySelectorAll('#world .order')[1];
  touch(w, card, 'pointerdown', 2, center(card));
  await waitFor(() => said.includes(LINES[`order.${s.kitchen.seats[1].dish}`]), 2000, '주문을 안 읽음');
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
  await waitFor(() => said.includes(LINES['order.dish-strawberry']), 2000, '첫 주문 말이 없음');
  tap('dish-berrymilk');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card' && !d.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.idle(), 3000, '식당으로 안 돌아옴');
  await sleep(200);
  eq(said.slice(0, 2), [LINES['order.dish-strawberry'], LINES['done.kitchen']]);
  ok(!said.includes(LINES['order.dish-berrymilk']), '밀린 주문 말을 함');
});

// ── 식당 열기 ──
// 손가락으로만 주문 dish의 다음 할 일을 한다: 갈 곳 옆 칸까지 조이스틱으로 걷고, 그쪽을 밀어 바라보고, 할 일이 뜬 도구 버튼을 누른다
async function work(w, robot, dish) {
  const s = w.__rl.world.state, n = nextTarget(s, dish), stick = w.document.querySelector('#world .stick'), c = center(stick);
  if (!n) { await sleep(30); return null; }
  const cell = () => [Math.floor(s.x), Math.floor(s.y)];
  const path = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => pathTo({ ...REGIONS.kitchen, start: cell() }, robot, n.x + dx, n.y + dy)).filter(Boolean).sort((a, b) => a.length - b.length)[0];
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

// 지금 주문에서 화살표대로만 해서 손님 n명째까지 드린다. 돌려주는 값: 한 일들
async function cookTo(w, robot, n) {
  const acts = [], k = w.__rl.world.state.kitchen;
  for (let i = 0; k.served < n; i++) { ok(i < 900, `${k.served}명에서 막힘 ${acts.slice(-12)}`); const a = await work(w, robot); if (a) acts.push(a); }
  return acts;
}

test('처음 파츠(바퀴·집게·뒤집개)로 조이스틱과 버튼만으로: 출동 → 손님 셋 → 은쟁반 → 카드 → [더 요리하기] → 열두 명 너머까지', async () => {
  ok(Object.values(COOK_BOT).every(p => START_PARTS.includes(p)), '처음 가진 파츠가 아님');
  const w = await open(COOK_BOT, { lock: true, size: [812, 375] }), d = w.document;
  w.__rl.skipSay(true); rush(w);
  d.querySelector('.rg[data-region="kitchen"]').click();
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world && w.__rl.idle(), 5000, '식당으로 출동이 안 됨');
  hurry(w);
  const acts = await cookTo(w, COOK_BOT, 3);
  eq(acts.filter(a => a === 'serve').length, 3);
  ok(!acts.some(a => ['gulp', 'putback', 'swap', 'refuse'].includes(a)), `헛일이 있음 ${acts}`);
  const { dex } = progressNow();
  ok(dex.length > 1 && dex.every(id => DISHES[id].open === 0), `주문한 음식 ${dex}`);
  await cardUp(w);
  eq(w.__rl.completes, ['kitchen']);
  pick(w, 'more');
  await waitFor(() => w.__rl.idle() && w.__rl.world.state.kitchen.stage === 3, 4000, '천이 안 걷힘');
  // 그대로 열두 명째까지: 7·12명째마다 은쟁반과 천 걷기를 지나 이어진다
  const k = w.__rl.world.state.kitchen;
  await cookTo(w, COOK_BOT, 7);
  await waitFor(() => tray(w), 5000, '7명째 은쟁반이 없음');
  await waitFor(() => w.__rl.idle() && k.stage === 7, 5000, '7명째 천이 안 걷힘');
  await cookTo(w, COOK_BOT, 12);
  await waitFor(() => tray(w), 5000, '12명째 은쟁반이 없음');
  await waitFor(() => w.__rl.idle() && k.stage === 12, 5000, '12명째 천이 안 걷힘');
  await cookTo(w, COOK_BOT, 13);
  eq([progressNow().served, progressNow().boxes, w.__rl.completes, w.__rl.screen()], [13, STAGES.map(o => o.box), ['kitchen'], 'world']);
  w.document.querySelector('#world .back').click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 15000, '랩에서 새 파츠 셋 소개가 안 끝남');
  eq(STAGES.filter(o => !progressNow().seen.includes(`newpart.${o.part}`)), []);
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
  eq([now.dex, now.served], [['turtle', 'octopus', dish], 1]);
  eq([now.missions, now.boxes, [...now.owned].sort()], [old.missions, old.boxes, [...old.owned].sort()]);
});
