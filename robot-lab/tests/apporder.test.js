// 화면 테스트: 로봇 식당의 첫 주문 읽기와 늦춘 말
import { test, eq, ok } from './harness.js';
import { DISHES, DISH_IDS, STAGES, openAt } from '../dishes.js';
import { unveil } from '../fx.js';
import { CUES } from '../kitchenui.js';
import { open, waitFor, sleep, record, center, touch, press, LINES } from './apphelp.js';
import { COOK_BOT, after, openKitchen, serve, goTo, novaPace, inOrder } from './cookhelp.js';

// ── 첫 주문 저절로 읽기 ──
const orders = said => said.filter(t => Object.keys(LINES).some(k => k.startsWith('order.') && LINES[k] === t));
const PLAYED = n => after(n, { seen: [...after(n).seen, ...STAGES.filter(o => o.at === n).map(o => `menu.${o.at}`)] });   // 걷을 천이 없는 저장
test('내린 뒤 첫 손님의 주문을 한 번 저절로 읽는다: 카드가 빛나고 화살표가 뜬다. 다시 들어오면 또 한 번', async () => {
  const w = await open(COOK_BOT, { patch: PLAYED(5), size: [812, 375] }), said = record(w), d = w.document;
  for (let i = 0; i < 2; i++) {
    said.length = 0;
    await goTo(w, 'kitchen');
    const k = w.__rl.world.state.kitchen, dish = k.seats[0].dish;
    await waitFor(() => orders(said).length, 4000, '주문을 안 읽음');
    eq([orders(said), k.tap], [[LINES[`order.${dish}`]], dish], `${i + 1}번째 방문`);
    await waitFor(() => d.querySelector('#world .order').classList.contains('called'), 500, '카드가 안 빛남');
    eq(d.querySelectorAll('#world .order.called').length, 1);
    ok(w.__rl.world.ui.arrow(), '화살표가 없음');
    await sleep(600);
    eq(orders(said).length, 1, '여러 번 읽음');
    d.querySelector('#world .back').click();
  }
});

test('첫 주문은 할 일 이야기나 "새 메뉴" 다음에 읽는다', async () => {
  for (const [patch, first] of [[{}, 'brief.kitchen'], [after(3), 'menu.open']]) {
    const w = await open(COOK_BOT, { patch, size: [812, 375] }), said = record(w);
    await goTo(w, 'kitchen');
    await waitFor(() => orders(said).length, 6000, `${first}: 주문을 안 읽음`);
    inOrder(said, [first, `order.${w.__rl.world.state.kitchen.seats[0].dish}`]);
  }
});

test('아이가 먼저 카드를 누르거나 재료를 집거나 음식을 드렸으면 첫 주문을 저절로 읽지 않는다', async () => {
  for (const how of ['카드', '재료', '드림']) {
    const w = await open(COOK_BOT, { patch: { ...PLAYED(5), dex: DISH_IDS }, size: [812, 375] }), said = record(w);
    await goTo(w, 'kitchen');
    await novaPace(w, 0.2);
    await waitFor(() => !w.document.body.classList.contains('flowing'), 1000);
    const s = w.__rl.world.state, k = s.kitchen;
    if (how === '카드') { const b = w.document.querySelectorAll('#world .order')[1]; touch(w, b, 'pointerdown', 3, center(b)); touch(w, b, 'pointerup', 3, center(b)); }
    if (how === '재료') {
      const bin = k.bins.find(b => b.food === 'dough'), [dx, dy] = [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([x, y]) => (s.tiles[bin.y + y] || '')[bin.x + x] === '.' && !s.region.stations.some(o => o.x === bin.x + x && o.y === bin.y + y));
      Object.assign(s, { x: bin.x + dx + 0.5, y: bin.y + dy + 0.5, facing: [-dx, -dy], go: null });
      press(w, 'left');
      eq(k.hold.map(h => h.id), ['dough'], '못 집음');
      k.hold = [];   // 도로 놓았어도 마찬가지다
    }
    if (how === '드림') await serve(w, 1);
    const want = how === '카드' ? [LINES[`order.${k.seats[1].dish}`]] : [];
    await sleep(1500);
    eq(orders(said), want, how);
  }
});

// ── 늦춘 말 ──
// 도감을 연 바로 뒤의 닫기는 잘못 누른 것으로 치니(dex.js early) 닫힐 때까지 누른다
const shutDex = w => waitFor(() => { if (w.__rl.dex.isOpen()) w.document.querySelector('#dex .exit').click(); return !w.__rl.dex.isOpen(); }, 3000, '도감이 안 닫힘');
test('늦춘 말은 그 사이 그 손님께 드렸거나 도감을 열었으면 나오지 않는다', async () => {
  const w = await openKitchen(after(4, { dex: DISH_IDS })), said = record(w), d = w.document, s = w.__rl.world.state, seat = s.kitchen.seats[0];
  const keys = { mystery: ['cook.wrongFood', { why: 'food', wrong: ['milk'] }], short: ['cook.short', { missing: DISHES[seat.dish].foods }], no: ['serve.no', { dish: 'dish-pizza' }] };
  for (const [type, [key, more]] of Object.entries(keys)) for (const how of ['그대로', '드림', '도감']) {
    await novaPace(w, 0.1);
    await w.__rl.enterWorld('kitchen', COOK_BOT);
    const st = w.__rl.world.state, at = st.kitchen.seats[0];
    more.missing &&= DISHES[at.dish].foods;
    said.length = 0;
    w.__rl.world.fire([{ type, id: 'pan1', seat: at.id, ...more }]);
    if (how === '드림') { at.ate = at.dish; at.mood = 'eat'; at.t = 0; }
    if (how === '도감') d.querySelector('#world .dexbtn').click();
    await sleep(250);
    if (how === '도감') { ok(w.__rl.dex.isOpen(), '도감이 안 열림'); await shutDex(w); await sleep(150); }
    eq(said.some(t => t.startsWith(LINES[key].slice(0, 8))), how === '그대로', `${type} ${how}`);
  }
});

test('"새 메뉴"는 천이 다 걷힌 다음에 시작하고, 그 사이 도감을 열었으면 닫은 뒤에 한다', async () => {
  for (const peek of [false, true]) {
    const w = await openKitchen(after(3)), said = record(w), d = w.document;
    w.__rl.skipSay(false); await novaPace(w, 1);
    d.querySelector('#world .back').click();
    await waitFor(() => w.__rl.screen() === 'lab', 2000);
    await novaPace(w, 0.05);
    await goTo(w, 'kitchen');
    await novaPace(w, 1);
    const s = w.__rl.world.state;
    await waitFor(() => s.kitchen.stage === 3, 4000, '천이 안 걷힘');
    const t = s.t, last = Math.max(...unveil(s, { foods: openAt(3).foods.filter(f => !openAt(0).foods.includes(f)), tools: openAt(3).tools.filter(f => !openAt(0).tools.includes(f)) }).map(o => o.delay));
    if (peek) {
      await waitFor(() => w.__rl.idle() || !d.body.classList.contains('flowing'), 1000);
      d.querySelector('#world .dexbtn').click();
      await sleep(2600);
      eq([w.__rl.dex.isOpen(), said.includes(LINES['menu.open'])], [true, false], '도감 위에서 말함');
      await shutDex(w);
    }
    await waitFor(() => said.includes(LINES['menu.open']), 6000, '새 메뉴 이야기가 없음');
    ok(s.t - t >= last + CUES.cloth / 1000 - 0.12, `천이 걷히는 중에 말함 ${(s.t - t).toFixed(2)}초`);
    ok(s.t - t < last + CUES.cloth / 1000 + 0.8, `너무 늦음 ${(s.t - t).toFixed(2)}초`);
    await novaPace(w, 0.05);
  }
});
