// 식당 화면: 주문표, 준비됨, 도구 버튼의 할 일 그림, 길 안내, 틀렸을 때, 남은 접시, 은쟁반, 그리기
import { test, eq, ok, near } from './harness.js';
import { REGIONS } from '../regions.js';
import { createPlay, useTool, step } from '../play.js';
import { actionAt, judge, nextTarget, openStage, readySeat } from '../cook.js';
import { DISHES, DISH_IDS, FOODS, GUESTS, MYSTERY, TOOLS } from '../dishes.js';
import { PARTS } from '../parts.js';
import { initInput } from '../input.js';
import { createKitchenUi } from '../kitchenui.js';
import { loadKitchenArt, kitchenParts, kitchenEvent, kitchenHint, drawFront, drawHold, drawDish, drawMeal, drawOver, drawArrow, freeSpot } from '../kitchendraw.js';
import { createFx, fxEvent } from '../fx.js';

const R = REGIONS.kitchen;
const at = (s, x, y, facing) => { s.x = x + 0.5; s.y = y + 0.5; s.facing = facing; s.go = null; };
// 그 칸(기구·선반·식탁) 옆에 서서 바라본다
function standBy(s, o) {
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const x = o.x + dx, y = o.y + dy, t = R.map[y] && R.map[y][x];
    if (t === '.' && !R.stations.some(q => q.x === x && q.y === y)) { at(s, x, y, [-dx, -dy]); return; }
  }
  throw new Error(`${o.id} 옆에 설 곳이 없음`);
}
// 화면 조각만 띄운다. 끝나면 end(). orders: 세 손님의 주문
function stage({ robot = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' }, served = 0, orders = ['strawberry', 'berrymilk', 'kimchi'] } = {}) {
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;left:-4000px;top:0;width:900px;height:700px';
  document.body.append(root);
  const input = initInput(root), hints = [], s = createPlay(R, robot, { boxes: [], dex: [] }), k = s.kitchen;
  k.served = served; openStage(s);
  k.seats.forEach((o, i) => { o.dish = `dish-${orders[i]}`; });
  input.setButtons({ left: robot.left, right: robot.right });
  const ui = createKitchenUi(root, s, { onHint: d => hints.push(d) });
  const $$ = q => [...root.querySelectorAll(q)];
  return { root, s, k, ui, hints, $$, cards: () => $$('.orders button.order'), dev: id => k.devices.find(d => d.id === id), bin: f => k.bins.find(b => b.food === f),
    todo: side => root.querySelector(`.tool[data-side="${side}"] .todo`), end() { ui.destroy(); input.destroy(); root.remove(); } };
}
// style.css를 붙이고(#world) 돌린다
async function styled(v, run) {
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = 'style.css';
  v.root.id = 'world';
  try {
    await new Promise((r, no) => { css.onload = r; css.onerror = no; document.head.append(css); });
    await run();
  } finally { css.remove(); }
}
const down = (el, Ev = PointerEvent) => el.dispatchEvent(new Ev('pointerdown', { bubbles: true, cancelable: true, pointerId: 9 }));
const srcs = el => [...el.querySelectorAll('img')].map(i => i.getAttribute('src'));
const foodsOf = card => [...card.querySelectorAll('.foods [data-food]')].map(e => e.dataset.food);

test('주문 카드: 손님, 음식, 재료, 기구가 주문과 같다. 모든 음식에서', () => {
  const v = stage({ served: 12 });
  try {
    for (let i = 0; i < DISH_IDS.length; i += 3) {
      v.k.seats.forEach((o, j) => { o.dish = DISH_IDS[i + j]; });   // 이벤트 없이 주문이 바뀌어도(openStage) 카드가 따라간다
      v.ui.update(i, false);
      v.k.seats.forEach((o, j) => {
        const card = v.cards()[j], d = DISHES[o.dish], label = card.getAttribute('aria-label');
        eq(srcs(card.querySelector('.face')), [GUESTS[o.guest].wait]);
        eq(srcs(card.querySelector('.dish')), [d.img]);
        eq(foodsOf(card), d.foods, `${d.name} 재료`);
        eq(srcs(card.querySelector('.foods')), d.foods.map(f => FOODS[f].img));
        eq(srcs(card.querySelector('.toolpic')), [TOOLS[d.tool].img], `${d.name} 기구`);
        ok([GUESTS[o.guest].name, d.name, ...d.foods.map(f => FOODS[f].name), TOOLS[d.tool].name].every(t => label.includes(t)), label);
      });
    }
  } finally { v.end(); }
});

test('드리면 그 칸만 바뀌고, 새 손님이 오면 새 주문. 칸(버튼)은 그대로다', () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const cards = v.cards(), seat = v.k.seats[1], old = seat.guest;
    v.k.hold.push({ kind: 'dish', id: seat.dish });
    standBy(v.s, seat);
    ok(useTool(v.s, 'left').some(e => e.type === 'serve'));
    v.ui.update(0.1, false);
    eq(cards.map(c => c.classList.contains('done')), [false, true, false]);
    ok(srcs(cards[1].querySelector('.face'))[0] === GUESTS[old].happy, '손님이 기뻐하지 않음');
    for (let i = 0; i < 100; i++) step(v.s, { dx: 0, dy: 0 }, 0.05);
    v.ui.update(5, false);
    ok(seat.guest !== old, '새 손님이 안 옴');
    eq(cards[1].classList.contains('done'), false);
    eq(foodsOf(cards[1]), DISHES[seat.dish].foods);
    ok(cards.every((c, i) => c === v.cards()[i]), '칸이 새로 만들어짐(누르던 손가락을 놓친다)');
  } finally { v.end(); }
});

test('준비됨은 넣은 재료와 기구가 그 주문과 똑같을 때만. 넣은 재료에는 표시가 붙는다', () => {
  const v = stage();
  try {
    const pan = v.dev('pan1'), mixer = v.dev('mixer'), look = () => { v.ui.update(0, false); return v.cards().map(c => c.classList.contains('ready')); };
    const put = () => v.cards().map(c => [...c.querySelectorAll('.foods .in')].map(e => e.dataset.food));
    eq(look(), [false, false, false]);
    pan.foods = ['dough']; eq(look(), [false, false, false], '반죽만');
    pan.foods = ['strawberry', 'dough']; eq(look(), [true, false, false], '딸기 팬케이크(순서는 상관없다)');
    eq(put()[0], ['dough', 'strawberry']);
    pan.foods = ['dough', 'strawberry', 'kimchi']; eq(look(), [false, false, false], '딴것이 섞임');
    pan.foods = ['strawberry', 'milk']; eq(look(), [false, false, false], '기구가 다름');
    pan.foods = []; mixer.foods = ['milk', 'strawberry']; eq(look(), [false, true, false]);
    eq(put(), [[], ['strawberry', 'milk'], []]);
    Object.assign(mixer, { state: 'cook', dish: 'dish-berrymilk' }); eq(look(), [false, false, false], '시작하면 준비됨이 꺼진다');
    ok(v.cards()[1].classList.contains('making'), '만드는 중 표시');
    ok(v.$$('.order .ready').every(e => e.textContent.includes('준비됨')), '준비됨 글자');
  } finally { v.end(); }
});

test('카드가 바뀌어도 주문표 높이는 같다(바뀌면 지도가 툭 옮겨진다)', async () => {
  const v = stage({ served: 12 });
  try { await styled(v, async () => {
    const h = () => { v.ui.update(0, false); const b = v.root.querySelector('.orders'); return [b.offsetTop, b.offsetHeight]; }, first = h();
    ok(first[1] > 50, `높이 ${first}`);
    for (let i = 0; i < DISH_IDS.length; i += 3) { v.k.seats.forEach((o, j) => { o.dish = DISH_IDS[i + j]; }); eq(h(), first, `주문 ${i}`); }
    const d = DISHES[v.k.seats[0].dish], dev = v.k.devices.find(o => o.tool === d.tool);
    dev.foods = [...d.foods]; eq(h(), first, '준비됨');
    for (const mood of ['eat', 'leave', 'enter', 'wait']) { Object.assign(v.k.seats[1], { mood, ate: 'dish-pizza' }); eq(h(), first, mood); }
    v.ui.wrong(v.k.seats[2].id, [...DISHES[v.k.seats[2].dish].foods], DISHES[v.k.seats[2].dish].tool); eq(h(), first, '틀렸을 때');
    v.cards().forEach(c => c.querySelectorAll('img').forEach(i => i.dispatchEvent(new Event('error')))); eq(h(), first, '그림이 안 올 때');
  }); } finally { v.end(); }
});

test('그림이 늦으면 이름표가 먼저 보이다가 다 오면 그림으로 바뀐다. 이미 받아 둔 그림은 바로 그림', async () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const seat = v.k.seats[1], d = DISHES[seat.dish], src = d.img;
    const box = () => v.cards()[1].querySelector('.dish');
    const shown = () => [...box().children].filter(e => getComputedStyle(e).display !== 'none').map(e => (e.matches('.plain') ? e.textContent : e.localName));
    const redraw = now => { seat.guest = Object.keys(GUESTS).find(id => id !== seat.guest); v.ui.update(now, false); };
    try {
      d.img = `${src}?late=${Math.random()}`;   // 아직 받은 적 없는 주소
      redraw(0.1);
      eq(shown(), [d.name], '받는 동안 빈칸');
      const img = box().querySelector('img');
      if (!img.complete) await new Promise(r => { img.addEventListener('load', r); });
      eq(shown(), ['img']);
      eq(box().querySelectorAll('.plain').length, 0, '이름표가 남음');
      redraw(0.2);
      eq(shown(), ['img'], '이미 받은 그림인데 이름표가 깜빡임');
    } finally { d.img = src; }
  } finally { v.end(); }
});

test('그림을 못 불러오면 주문표와 도구 그림에 색 동그라미와 이름이 나온다', () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const seat = v.k.seats[1], card = v.cards()[1], d = DISHES[seat.dish];
    const fail = el => el.querySelectorAll('img').forEach(i => i.dispatchEvent(new Event('error')));
    const seen = el => [...el.querySelectorAll('.plain')].map(p => [p.textContent, !!p.style.getPropertyValue('--c')]);
    fail(card);
    eq(seen(card).map(o => o[0]).sort(), [GUESTS[seat.guest].name.split(' ').pop(), d.name, ...d.foods.map(f => FOODS[f].name), TOOLS[d.tool].name].sort());
    ok(seen(card).every(o => o[1]), '색이 없음');
    eq(card.querySelectorAll('img').length, 0);
    v.k.hold.push({ kind: 'dish', id: seat.dish });   // 드릴 음식, 꺼낼 재료
    standBy(v.s, seat);
    v.ui.update(0.1, false);
    fail(v.todo('left'));
    eq(seen(v.todo('left')), [[d.name, true]]);
    v.k.hold.length = 0;
    standBy(v.s, v.bin('milk'));
    v.ui.update(0.2, false);
    fail(v.todo('left'));
    eq(seen(v.todo('left')), [['우유', true]]);
  } finally { v.end(); }
});

// 칸 (x, y) 둘레를 그려 색을 합친다: 빛나면 달라진다
function shot(s, o, now) {
  const Z = 40, c = document.createElement('canvas'); c.width = c.height = Z * 2;
  const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#777'; g.fillRect(0, 0, 80, 80);
  for (const [, draw] of kitchenParts(g, s, { w: 0 }, new Map(), x => (x - o.x + 0.5) * Z, y => (y - o.y + 0.5) * Z, Z, now, 1).sort((a, b) => a[0] - b[0])) draw();
  return g.getImageData(40, 23, 1, 1).data.join();   // 물건 바로 위(옆 칸의 빛은 닿지 않는 곳)
}
test('카드를 누르면 onHint, 눌린 주문이 규칙에 적히고, 그 재료 선반과 기구가 4초 반짝인다', () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    eq(v.ui.arrow(), null);
    const lit = now => ['strawberry', 'dough', 'kimchi', 'milk'].map(f => shot(v.s, v.bin(f), now) !== base[f]), base = {};
    for (const f of ['strawberry', 'dough', 'kimchi', 'milk']) base[f] = shot(v.s, v.bin(f), 0);
    const pan = v.dev('pan1'), panBase = shot(v.s, pan, 0);
    down(v.cards()[0]);
    eq(v.hints, ['dish-strawberry']);
    eq(v.k.tap, 'dish-strawberry');
    v.ui.update(0.1, true);   // 노바가 말하는 중에도 화살표는 뜬다
    eq(lit(0.2), [true, true, false, false], '빛나는 선반');
    ok(shot(v.s, pan, 0.2) !== panBase, '기구가 안 빛남');
    const t = nextTarget(v.s, 'dish-strawberry'), a = v.ui.arrow();
    eq([a.x, a.y], [t.x, t.y]);
    v.ui.update(3.8, false); ok(v.ui.arrow(), '걸어가는 동안 사라짐'); eq(lit(3.9)[0], true);
    v.ui.update(4.2, false); eq(v.ui.arrow(), null, '4초가 지났는데 남음'); eq(lit(4.2), [false, false, false, false]);
    v.k.seats[0].mood = 'eat';   // 이미 드린 칸은 눌러도 조용하다
    v.ui.update(4.4, false); down(v.cards()[0]);
    eq(v.hints.length, 1);
  } finally { v.end(); }
});

test('조명을 끼면 첫째 주문의 재료 선반이 늘 은은하게 빛난다', () => {
  const see = right => { const v = stage({ robot: { body: 'core', move: 'wheel', left: 'claw', right } }); try { return ['dough', 'strawberry', 'kimchi', 'banana'].map(f => shot(v.s, v.bin(f), 9)); } finally { v.end(); } };
  const a = see('flipper'), b = see('lamp');
  eq(a.map((c, i) => c !== b[i]), [true, true, false, false]);
});

test('틀렸을 때: short·no·mystery가 맞는 카드와 그림을 움직인다', () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const moved = () => { const l = v.cards().map(c => (c.classList.contains('wrong') ? [...c.querySelectorAll('.jump')].map(e => e.dataset.food || e.className.split(' ')[0]) : null)); v.$$('.wrong, .jump').forEach(e => e.classList.remove('wrong', 'jump')); return l; };
    const [a, b, c] = v.k.seats.map(o => o.id);
    v.ui.event({ type: 'short', seat: a, missing: ['strawberry'] }); eq(moved(), [['strawberry'], null, null]);
    v.ui.event({ type: 'no', seat: b, dish: 'dish-kimchi' }); eq(moved(), [null, ['dish'], null]);
    v.ui.event({ type: 'mystery', id: 'pan1', why: 'tool', wrong: [], seat: c }); eq(moved(), [null, null, ['toolpic']]);
    v.ui.event({ type: 'mystery', id: 'pan1', why: 'food', wrong: ['milk'], seat: a }); eq(moved(), [['foods'], null, null], '틀린 재료는 카드에 없다: 재료 줄이 통째로');
    v.ui.event({ type: 'mystery', id: 'pan1', why: 'food', wrong: ['milk'], seat: null }); eq(moved(), [null, null, null], '손님이 없어도 조용히');
  } finally { v.end(); }
});

test('틀렸을 때의 흔들림은 끝나면 떨어진다: 채우면 초록 빛이 돌고, 손님 얼굴이 안 숨는다', async () => {
  const v = stage(), wait = ms => new Promise(r => setTimeout(r, ms));
  try { await styled(v, async () => {
    v.ui.update(0, false);
    const [a, b] = v.k.seats.map(o => o.id), [one, two] = v.cards(), name = el => getComputedStyle(el).animationName;
    const z = el => +getComputedStyle(el).zIndex || 0;
    v.ui.event({ type: 'short', seat: a, missing: ['strawberry'] });
    v.ui.event({ type: 'no', seat: b, dish: 'dish-kimchi' });
    eq(name(one), 'orderNo');
    ok(z(two.querySelector('.face')) > z(two.querySelector('.dish')), '음식이 튀는 동안 얼굴이 숨음');
    // 움직임이 끝났다는 알림이 오면 바로
    const done = (el, animationName) => el.dispatchEvent(new AnimationEvent('animationend', { animationName, bubbles: true }));
    done(one, 'orderNo'); ok(!one.classList.contains('wrong'), '카드'); eq(one.querySelectorAll('.jump').length, 1, '재료는 아직');
    done(one.querySelector('.jump'), 'picJump'); eq(one.querySelectorAll('.jump').length, 0);
    // 알림이 안 와도(움직임이 막힌 기기) 시간이 지나면. 잇달아 틀려도
    v.ui.event({ type: 'short', seat: a, missing: ['strawberry'] });
    await wait(1000); v.ui.event({ type: 'short', seat: a, missing: ['strawberry'] });
    await wait(2200);
    eq(v.$$('.wrong, .jump').length, 0, '안 떨어짐');
    v.dev('pan1').foods = ['dough', 'strawberry']; v.ui.update(3, false);
    eq(name(one), 'readyGlow');
  }); } finally { v.end(); }
});

test('남은 접시: 다음 파츠 그림자와 접시 칸이 손님 수와 같다', () => {
  for (const [served, part, full, slots] of [[0, 'ladle', 0, 3], [2, 'ladle', 2, 3], [3, 'hook', 0, 4], [6, 'hook', 3, 4], [7, 'water', 0, 5], [11, 'water', 4, 5], [12, null, 0, 5], [14, null, 2, 5]]) {
    const v = stage({ served });
    try {
      v.ui.update(0, false);
      const p = v.root.querySelector('.plates');
      eq([p.querySelectorAll('.slot').length, p.querySelectorAll('.slot.full').length], [slots, full], `손님 ${served}`);
      eq(srcs(p.querySelector('.next')), part ? [PARTS[part].img] : [], `손님 ${served} 다음 파츠`);
      ok(p.getAttribute('aria-label').includes(`${slots - full}`), p.getAttribute('aria-label'));
    } finally { v.end(); }
  }
});

test('은쟁반: 뚜껑이 열리고 파츠와 이름, 다 끝나야 풀린다. destroy하면 바로 풀린다', async () => {
  const v = stage({ served: 3 });
  let gone = false;
  try {
    v.ui.update(0, false);
    let done = false;
    const t0 = performance.now(), p = v.ui.reward({ part: 'ladle', dishes: ['dish-pajeon'] }).then(() => { done = true; });
    const tray = v.root.querySelector('.tray');
    ok(tray, '은쟁반이 안 뜸');
    ok(srcs(tray).includes(PARTS.ladle.img) && srcs(tray).includes('img/kitchen/lid.webp') && srcs(tray).includes('img/kitchen/tray.webp') && srcs(tray).includes(DISHES['dish-pajeon'].img), '파츠·쟁반·새 음식 그림');
    ok(tray.textContent.includes(PARTS.ladle.name), '이름');
    await new Promise(r => setTimeout(r, 300));
    ok(!done, '열리기 전에 풀림');
    await p;
    ok(performance.now() - t0 > 2000, '너무 빨리 끝남');
    eq(v.root.querySelector('.tray'), null, '쟁반이 남음');
    let left = false;
    const q = v.ui.reward({ part: 'hook' }).then(() => { left = true; }), t1 = performance.now();
    v.ui.destroy(); gone = true;
    await q;
    ok(left && performance.now() - t1 < 500, 'destroy했는데 안 풀림');
    eq(v.root.querySelectorAll('.tray, .orders, .plates').length, 0);
    await v.ui.reward({ part: 'hook' });   // 떠난 뒤에 불러도 멈춰 있지 않다
  } finally { if (gone) v.root.remove(); else v.end(); }
});

test('은쟁반은 언제나 풀린다: 말이 안 끝나도, 파츠가 없어도, 아무것도 안 줘도', async () => {
  const v = stage({ served: 3 });
  const run = async o => { const t = performance.now(), p = v.ui.reward(o), tray = v.root.querySelector('.tray'), text = tray.textContent, imgs = srcs(tray); await p; return { text, imgs, ms: performance.now() - t }; };
  try {
    const stuck = await run({ part: 'ladle', hold: new Promise(() => {}) });
    ok(stuck.ms > 6000 && stuck.ms < 14000, `안 끝나는 말 ${stuck.ms}`);
    const bare = await run({ dishes: ['dish-pajeon', 'dish-ramen', 'dish-없음'] });
    eq(bare.imgs.filter(q => q.includes('/dish-')), [DISHES['dish-pajeon'].img, DISHES['dish-ramen'].img]);
    ok(bare.text.trim().length > 1 && bare.ms > 2000 && bare.ms < 6000, `${bare.text} ${bare.ms}`);
    for (const o of [undefined, {}, { part: 'x', dishes: null, hold: Promise.reject(new Error('말')) }]) ok((await run(o)).ms < 6000);
    eq(v.root.querySelectorAll('.tray').length, 0);
  } finally { v.end(); }
});

test('도구 버튼의 할 일 그림이 actionAt과 같다(없으면 숨김)', () => {
  const v = stage();
  try {
    const { s, k, ui } = v, show = side => (v.todo(side).hidden ? null : v.todo(side).dataset.act), pan = v.dev('pan1');
    const same = msg => { ui.update(0, false); for (const side of ['left', 'right']) { const a = actionAt(s, side); eq(show(side), a && (a.act === 'cook' && !readySeat(k, a.target) ? (judge(k, a.target).short ? 'short' : 'odd') : a.act), `${msg} ${side}`); } };
    at(s, 5, 3, [0, -1]); same('빈 자리');
    standBy(s, pan);
    same('빈 팬'); eq(show('left'), 'short'); eq(show('right'), null);
    k.hold = [{ kind: 'food', id: 'dough' }]; same('반죽을 들고'); eq(show('left'), 'put'); eq(srcs(v.todo('left')), [FOODS.dough.img]);
    k.hold = []; pan.foods = ['dough']; same('모자란 팬'); eq(show('left'), 'short');
    pan.foods = ['dough', 'strawberry']; same('초록 팬'); eq(show('left'), 'cook');
    const fire = v.todo('left').innerHTML;
    pan.foods = ['dough', 'banana']; same('주문에 없는 조합'); eq(show('left'), 'odd'); ok(v.todo('left').innerHTML !== fire, '초록일 때와 같은 그림');
    k.seats[0].dish = 'dish-berrymilk'; pan.foods = ['dough', 'strawberry']; same('만들 수 있지만 아무도 안 시킨 음식'); eq(show('left'), 'odd'); eq(srcs(v.todo('left')), [DISHES['dish-strawberry'].img]); k.seats[0].dish = 'dish-strawberry';
    Object.assign(pan, { state: 'flip', dish: 'dish-strawberry' }); same('뒤집을 팬'); eq(show('right'), 'flip');
    Object.assign(pan, { state: 'done' }); same('다 된 팬'); eq(show('left'), 'plate'); eq(srcs(v.todo('left')), [DISHES['dish-strawberry'].img]);
    Object.assign(pan, { dish: MYSTERY }); same('수수께끼'); eq(srcs(v.todo('left')), ['img/kitchen/dish-mystery.webp']);
    standBy(s, v.bin('banana')); same('바나나 선반'); eq(srcs(v.todo('left')), [FOODS.banana.img]);
    k.hold = [{ kind: 'dish', id: MYSTERY }]; standBy(s, k.trash); same('먹보 통'); eq(show('left'), 'gulp');
    standBy(s, k.seats[0]); same('손님이 안 받음'); eq(show('left'), 'refuse');
    s.alt = 1; same('떠 있을 때'); eq(show('left'), null);
  } finally { v.end(); }
});

test('10초 쉬면 안내, 움직이면 사라짐. 노바가 말하는 중에는 안 뜸', () => {
  const v = stage();
  try {
    const { s, ui } = v;
    ui.update(0, false); ui.update(9.9, false);
    eq(ui.arrow(), null, '너무 일찍 뜸');
    ui.update(10.1, true);
    eq(ui.arrow(), null, '노바가 말하는데 뜸');
    ui.update(10.2, false);
    const t = nextTarget(s), a = ui.arrow();
    eq([a.x, a.y], [t.x, t.y]);
    s.x += 0.1; ui.update(10.3, false);
    eq(ui.arrow(), null, '움직였는데 남음');
    ui.update(20.4, false);
    ok(ui.arrow(), '다시 쉬었는데 안 뜸');
    down(v.root.querySelector('.tool'));
    ui.update(20.5, false);
    eq(ui.arrow(), null, '버튼을 눌렀는데 남음');
    // 벽에 대고 계속 미는 것은 쉬는 것이 아니다
    s.stick = [1, 0]; ui.update(40, false); s.stick = [0, 0]; ui.update(40.1, false);
    eq(ui.arrow(), null);
  } finally { v.end(); }
});

test('그리기: 그림이 있어도 없어도 모든 상태를 오류 없이 그린다', async () => {
  const c = document.createElement('canvas'); c.width = 720; c.height = 520;
  const ctx = c.getContext('2d'), Z = 60, sx = x => x * Z, sy = y => y * Z, v = { w: 720, h: 520, pad: 0, port: false, dpr: 1 };
  const s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: 'lamp' }, { boxes: [], dex: [] }), k = s.kitchen;
  const art = await loadKitchenArt();
  eq([...art.keys()].filter(q => !art.get(q)).length, 0);
  ok(art.size === 16 + 1 + DISH_IDS.length + 28 + 12, `그림 ${art.size}장`);
  const paint = (map, now) => {
    const list = kitchenParts(ctx, s, v, map, sx, sy, Z, now, 1);
    ok(list.length >= 20 && list.every(p => p.length === 2 && isFinite(p[0])), `조각 ${list.length}`);
    for (const [, draw] of list.sort((a, b) => a[0] - b[0])) draw();
    drawOver(ctx, s, v, sx, sy, Z, now, 60, map);
    near(ctx.globalAlpha, 1, 0); eq(ctx.globalCompositeOperation, 'source-over');
  };
  const sets = { pan: [[], ['dough'], ['dough', 'kimchi'], ['rice', 'kimchi', 'egg'], ['milk']], mixer: [[], ['strawberry', 'milk']], pot: [[], ['noodle', 'egg', 'pajeon']], oven: [[], ['dough', 'tomato', 'cheese']] };
  const states = { pan: ['idle', 'cook', 'flip', 'cook2', 'done'], mixer: ['idle', 'cook', 'done'], pot: ['idle', 'stir', 'done'], oven: ['idle', 'cook', 'done'] };
  for (const served of [0, 13]) for (const map of [art, new Map()]) {
    k.served = served; k.stage = 0; const open = openStage(s);
    for (let i = 0; i < 5; i++) for (const t of [0, 0.3, 1.2]) {
      for (const d of k.devices) { const st = states[d.tool][i % states[d.tool].length], f = sets[d.tool][i % sets[d.tool].length]; Object.assign(d, { state: st.replace('2', ''), flipped: st === 'cook2', foods: [...f], t, stir: 2, dish: i % 2 ? MYSTERY : 'dish-kimchi' }); }
      k.seats.forEach((o, j) => Object.assign(o, { mood: ['enter', 'wait', 'eat', 'leave'][(i + j) % 4], t, ate: 'dish-pajeon' }));
      paint(map, 5 + i + t);
    }
    for (const e of [...open, { type: 'put', id: 'pan1', food: 'dough' }, { type: 'no', seat: 'seat1', dish: 'dish-kimchi' }, { type: 'gulp', kind: 'dish', id: MYSTERY }, { type: 'gulp', kind: 'food', id: 'milk' }, { type: 'mystery', id: 'pan1', why: 'food', wrong: ['milk', 'egg'], seat: null }, { type: 'mystery', id: 'oven', why: 'tool', wrong: [], seat: 'seat1' }]) {
      kitchenEvent(s, e, 50); for (const t of [0, 0.2, 0.5, 0.8, 1.4, 2.3, 3]) paint(map, 50 + t);
    }
    for (const id of ['pan1', 'mixer']) { standBy(s, k.devices.find(d => d.id === id)); for (const e of [{ type: 'short', seat: 'seat1', missing: ['milk'] }, { type: 'funny', kind: 'flipfail' }]) { kitchenEvent(s, e, 60); for (const t of [0, 0.3, 0.8, 1.4]) paint(map, 60 + t); } }
    kitchenHint(s, Object.keys(FOODS), Object.keys(TOOLS), 80); paint(map, 79);
    k.hold = [{ kind: 'food', id: 'banana' }, { kind: 'dish', id: MYSTERY }]; drawHold(ctx, s, 100, 100, Z, 1, map); paint(map, 90);
    k.hold = [{ kind: 'dish', id: 'dish-berrymilk' }]; k.seats[1].dish = 'dish-berrymilk'; drawHold(ctx, s, 100, 100, Z, 1, map); k.hold = [];
    for (const id of [...DISH_IDS, MYSTERY]) { drawDish(ctx, id, 100, 100, 80, 1, map); drawMeal(ctx, id, 100, 100, 80, 1, map); }
  }
  drawFront(ctx, s, sx, sy, Z, 1);
  drawArrow(ctx, s, { w: 720, h: 520, pad: 0 }, { x: 4, y: 3 }, sx, sy, Z, 1);
  near(ctx.globalAlpha, 1, 0); eq(ctx.globalCompositeOperation, 'source-over');
});

test('기구 위에 뜨는 것은 주문표·로봇·기구 몸통을 피한다: 위가 막히면 아래, 로봇이 있으면 옆', () => {
  const Z = 44, hit = (p, w, h, b) => p.x < b[2] && b[0] < p.x + w && p.y < b[3] && b[1] < p.y + h;
  const body = (x, y) => [x - Z * 0.5, y - Z * 0.72, x + Z * 0.5, y + Z * 0.25];
  // [기구 가운데 x, 칸 위쪽 y, 주문표 아래 끝, 로봇 x, y]: 멀리, 주문표에 붙은 첫 줄, 그 앞에 로봇, 섬 북쪽, 섬 남쪽, 양쪽 끝
  const spots = [[200, 200, 60, 500, 300], [200, 66, 72, 500, 300], [200, 66, 72, 200, 128], [200, 200, 60, 200, 178], [200, 200, 60, 200, 266], [30, 66, 72, 30, 128], [500, 66, 72, 500, 128]];
  for (const [w, h] of [[Z * 1.15, Z * 0.46], [Z * 0.62, Z * 0.95], [Z * 2.2, Z * 1.2]]) for (const [cx, py, top, x, y] of spots) {
    const p = freeSpot(w, h, cx, py, Z, top, body(x, y), 528), at = JSON.stringify([w, h, cx, py, x, y, p]);
    ok(!hit(p, w, h, body(x, y)), `로봇을 가림 ${at}`);
    ok(p.y >= top && p.x >= 0 && p.x + w <= 528, `화면 밖이나 주문표 뒤 ${at}`);
    ok(p.y + h <= py + 1 || p.y >= py + Z * 0.9, `기구를 덮음 ${at}`);
  }
  eq(freeSpot(40, 20, 200, 200, Z, 60, body(500, 300), 528).x, 180, '평소에는 기구 위 가운데');
});

test('반죽이 든 팬만 팬케이크 반죽 그림을 쓴다', async () => {
  const s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: null }, { boxes: [], dex: [] }), k = s.kitchen, pan = k.devices.find(d => d.id === 'pan1');
  k.stage = 12;
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), art = await loadKitchenArt(), used = new Set();
  const spy = new Proxy(art, { get: (t, key) => (key === 'get' ? src => { used.add(src.split('/').pop()); return t.get(src); } : Reflect.get(t, key)) });
  const see = foods => {
    used.clear();
    for (const [state, flipped] of [['idle', false], ['cook', false], ['flip', false], ['cook', true], ['done', false]]) { Object.assign(pan, { foods, state, flipped, t: 0.8, dish: 'dish-friedrice' }); for (const [, draw] of kitchenParts(ctx, s, {}, spy, x => x * 40, y => y * 40, 40, 1, 1)) draw(); }
    return [...used].filter(n => /^pan-(raw|golden|done)/.test(n)).sort();
  };
  eq(see(['dough', 'kimchi']), ['pan-done.webp', 'pan-golden.webp', 'pan-raw.webp']);
  eq(see(['rice', 'kimchi', 'egg']), []);
});

test('연출: 기구·선반·식탁·먹보 통 자리에서 나온다. 새 음식은 접시와 이름표 1.8초, 천은 하나씩 걷힌다', () => {
  const s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: null }, { boxes: [], dex: [] }), k = s.kitchen;
  const fire = e => { const fx = createFx(); fxEvent(fx, e, s); return fx.list(); }, dev = id => k.devices.find(d => d.id === id);
  const close = (list, o, r = 1.2) => list.some(p => p.x != null && Math.hypot(p.x - o.x - 0.5, p.y - o.y - 0.5) < r) && list.every(p => isFinite(p.x == null ? p.x1 : p.x));
  for (const e of [{ type: 'put', food: 'dough' }, { type: 'cook', tool: 'oven', dish: 'dish-pizza' }, { type: 'flip' }, { type: 'stir', left: 1 }, { type: 'ready', dish: 'dish-pizza' }, { type: 'mystery', why: 'food', wrong: ['milk'], seat: null }, { type: 'plated', dish: 'dish-pizza' }]) ok(close(fire({ ...e, id: 'oven' }), dev('oven')), `${e.type} 연출이 기구에 없음`);
  ok(close(fire({ type: 'take', food: 'cheese' }), k.bins.find(b => b.food === 'cheese')), '꺼내기 연출이 선반에 없음');
  ok(close(fire({ type: 'guest', seat: 'seat2' }), k.seats[1]), '손님 연출이 자리에 없음');
  ok(close(fire({ type: 'gulp', kind: 'food', id: 'milk' }), k.trash), '먹보 통');
  const hit = fire({ type: 'serve', seat: 'seat1', dish: 'dish-strawberry' });
  ok(close(hit, k.seats[0]) && hit.length > 40, `폭죽 ${hit.length}`);
  Object.assign(k.seats[2], { mood: 'eat', ate: 'dish-ramen', t: 0 });
  const tag = fire({ type: 'dish', dish: 'dish-ramen', first: true }).find(p => p.name);
  ok(tag && tag.name === '달걀 라면' && tag.dish === 'dish-ramen' && tag.dur === 1.8 && close([tag], k.seats[2]), '이름표가 없음');
  ok(!fire({ type: 'dish', dish: 'dish-ramen' }).some(p => p.name), '아는 음식에도 이름표');
  for (const type of ['putback', 'swap', 'refuse', 'short', 'no']) ok(fire({ type, id: 'pan1', food: 'milk', seat: 'seat1', missing: [] }).length, type + ' 연출 없음');
  k.served = 3;
  const [open] = openStage(s), list = fire(open);
  for (const o of [...open.foods.map(f => k.bins.find(b => b.food === f)), ...k.devices.filter(d => open.tools.includes(d.tool))]) ok(close(list, o, 0.9), `${o.id} 천`);
  ok(new Set(list.map(p => Math.round(-p.t * 20))).size >= 5, '한꺼번에 걷힘');
});
