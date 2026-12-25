// 식당 화면: 주문표, 도구 버튼의 할 일 그림, 길 안내, 그리기
import { test, eq, ok, near } from './harness.js';
import { REGIONS } from '../regions.js';
import { createPlay, useTool, step } from '../play.js';
import { actionAt, nextTarget } from '../cook.js';
import { DISHES, GUESTS } from '../dishes.js';
import { initInput } from '../input.js';
import { createKitchenUi } from '../kitchenui.js';
import { loadKitchenArt, kitchenParts, drawFront, drawHold, drawDish, drawArrow, areaDark } from '../kitchendraw.js';
import { createFx, fxEvent } from '../fx.js';

const R = REGIONS.kitchen;
const at = (s, x, y, facing) => { s.x = x + 0.5; s.y = y + 0.5; s.facing = facing; s.go = null; };
const stationOf = f => R.stations.find(f);
// 그 칸(팬·통·식탁) 옆에 서서 바라본다
function standBy(s, o) {
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const x = o.x + dx, y = o.y + dy, t = R.map[y] && R.map[y][x];
    if (t === '.' && !R.stations.some(q => q.x === x && q.y === y)) { at(s, x, y, [-dx, -dy]); return; }
  }
  throw new Error(`${o.id} 옆에 설 곳이 없음`);
}
// 화면 조각만 띄운다. 끝나면 end()
function stage(robot = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' }, dex = []) {
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;left:-4000px;top:0;width:900px;height:700px';
  document.body.append(root);
  const input = initInput(root), hints = [], s = createPlay(R, robot, { boxes: [], dex });
  input.setButtons({ left: robot.left, right: robot.right });
  const ui = createKitchenUi(root, s, { onHint: d => hints.push(d) });
  const $$ = q => [...root.querySelectorAll(q)];
  return { root, s, ui, hints, $$, todo: side => root.querySelector(`.tool[data-side="${side}"] .todo`), end() { ui.destroy(); input.destroy(); root.remove(); } };
}
const down = (el, Ev = PointerEvent) => el.dispatchEvent(new Ev('pointerdown', { bubbles: true, cancelable: true, pointerId: 9 }));
const srcs = el => [...el.querySelectorAll('img')].map(i => i.getAttribute('src'));

test('주문표: 세 칸에 손님과 음식, 드리면 바뀐다', () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const cards = v.$$('.orders button.order'), seats = v.s.kitchen.seats;
    eq(cards.length, 3);
    seats.forEach((seat, i) => {
      eq(srcs(cards[i]), [GUESTS[seat.guest].wait, DISHES[seat.dish].img]);
      const name = cards[i].getAttribute('aria-label');
      ok(name.includes(GUESTS[seat.guest].name) && name.includes(DISHES[seat.dish].name), name);
      ok(!cards[i].classList.contains('done'));
    });
    // 두 번째 손님께 드린다: ✔, 손님이 바뀌면 새 주문
    const seat = seats[1], old = seat.guest;
    v.s.kitchen.hold.push({ kind: 'dish', id: seat.dish });
    standBy(v.s, seat);
    eq(useTool(v.s, 'left').map(e => e.type).includes('serve'), true);
    v.ui.update(0.1, false);
    eq(cards.map(c => c.classList.contains('done')), [false, true, false]);
    ok(srcs(cards[1])[0] === GUESTS[old].happy, '손님이 기뻐하지 않음');
    for (let i = 0; i < 80; i++) step(v.s, { dx: 0, dy: 0 }, 0.05);
    v.ui.update(4, false);
    ok(seat.guest !== old, '새 손님이 안 옴');
    eq(cards[1].classList.contains('done'), false);
    eq(srcs(cards[1]), [GUESTS[seat.guest].wait, DISHES[seat.dish].img]);
    ok(cards.every((c, i) => c === v.$$('.orders button.order')[i]), '칸이 새로 만들어짐(누르던 손가락을 놓친다)');
  } finally { v.end(); }
});

test('그림이 늦으면 이름표가 먼저 보이다가 다 오면 그림으로 바뀐다. 이미 받아 둔 그림은 바로 그림', async () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const seat = v.s.kitchen.seats[1], d = DISHES[seat.dish], dish = v.$$('.orders button.order')[1].querySelector('.dish'), src = d.img;
    const box = () => v.$$('.orders button.order')[1].querySelector('.dish');
    const shown = () => [...box().children].filter(e => getComputedStyle(e).display !== 'none').map(e => (e.matches('.plain') ? e.textContent : e.localName));
    const redraw = now => { seat.guest = Object.keys(GUESTS).find(id => id !== seat.guest); v.ui.update(now, false); };
    ok(dish, '음식 칸');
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
    const seat = v.s.kitchen.seats[1], card = v.$$('.orders button.order')[1];
    const fail = el => el.querySelectorAll('img').forEach(i => i.dispatchEvent(new Event('error')));
    const seen = el => [...el.querySelectorAll('.plain')].map(p => [p.textContent, !!p.style.getPropertyValue('--c')]);
    fail(card);
    eq(seen(card), [[GUESTS[seat.guest].name.split(' ').pop(), true], [DISHES[seat.dish].name, true]]);
    eq(card.querySelectorAll('img').length, 0);
    // 드릴 음식, 꺼낼 재료
    v.s.kitchen.hold.push({ kind: 'dish', id: seat.dish });
    standBy(v.s, seat);
    v.ui.update(0.1, false);
    fail(v.todo('left'));
    eq(seen(v.todo('left')), [[DISHES[seat.dish].name, true]]);
    v.s.kitchen.hold.length = 0;
    standBy(v.s, stationOf(o => o.food === 'choco'));
    v.ui.update(0.2, false);
    fail(v.todo('left'));
    eq(seen(v.todo('left')), [['초콜릿', true]]);
  } finally { v.end(); }
});

test('주문표를 누르면 onHint를 부르고 화살표가 4초 동안 재료 통(기본은 빈 팬)을 가리킨다', () => {
  const v = stage();
  try {
    v.ui.update(0, false);
    const cards = v.$$('.orders button.order'), k = v.s.kitchen;
    eq(v.ui.arrow(), null);
    const i = k.seats.findIndex(o => o.dish === 'dish-strawberry'), bin = stationOf(o => o.food === 'strawberry');
    down(cards[i]);
    eq(v.hints, ['dish-strawberry']);
    v.ui.update(0.1, true);   // 노바가 말하는 중에도 화살표는 뜬다
    eq([v.ui.arrow().x, v.ui.arrow().y], [bin.x, bin.y]);
    at(v.s, 18, 12, [0, 1]);
    v.ui.update(3.8, false);
    ok(v.ui.arrow(), '걸어가는 동안 사라짐');
    v.ui.update(4.2, false);
    eq(v.ui.arrow(), null, '4초가 지났는데 남음');
    down(cards[k.seats.findIndex(o => o.dish === 'dish-plain')]);
    v.ui.update(4.3, false);
    const a = v.ui.arrow();
    ok(k.pans.some(p => p.x === a.x && p.y === a.y), '빈 팬을 안 가리킴');
    // 이미 드린 칸은 눌러도 조용하다
    k.seats[0].mood = 'eat';
    v.ui.update(4.4, false);
    down(cards[0]);
    eq(v.hints.length, 2);
  } finally { v.end(); }
});

test('도구 버튼의 할 일 그림이 actionAt과 같다(없으면 숨김)', () => {
  const v = stage();
  try {
    const { s, ui } = v, k = s.kitchen, show = side => (v.todo(side).hidden ? null : v.todo(side).dataset.act);
    const same = msg => { ui.update(0, false); for (const side of ['left', 'right']) { const a = actionAt(s, side); eq(show(side), a && a.act, `${msg} ${side}`); } };
    at(s, 18, 10, [1, 0]); same('빈 자리');
    standBy(s, k.pans[0]);
    k.pans[0].state = 'empty'; same('빈 팬'); eq(show('left'), 'pour'); eq(show('right'), null);
    k.pans[0].state = 'golden'; same('노릇한 팬'); eq(show('right'), 'flip');
    k.pans[0].state = 'done'; k.pans[0].food = 'honey'; same('다 구운 팬'); eq(show('left'), 'plate');
    eq(srcs(v.todo('left')), [DISHES['dish-honey'].img]);
    const bin = k.bins.find(b => b.food === 'choco');
    standBy(s, bin); same('초콜릿 통'); eq(srcs(v.todo('left')), ['img/kitchen/food-choco.webp']);
    s.alt = 1; same('떠 있을 때'); eq(show('left'), null);
    ok(v.$$('.tool > img').every(i => /img\/parts|webp|png/.test(i.src)), '도구 그림이 바뀜');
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
  const c = document.createElement('canvas'); c.width = 600; c.height = 500;
  const ctx = c.getContext('2d'), Z = 60, sx = x => (x - 16) * Z, sy = y => (y - 9) * Z;
  const s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: 'claw' }, { boxes: [], dex: [] }), k = s.kitchen;
  const art = await loadKitchenArt();
  ok(art.size >= 41, `그림 ${art.size}장`);
  for (const map of [art, new Map()]) {
    for (const mood of ['enter', 'wait', 'eat', 'leave']) for (const state of ['empty', 'raw', 'golden', 'flipped', 'done']) {
      for (const p of k.pans) Object.assign(p, { state, t: 0.4, food: 'kimchi' });
      for (const o of k.seats) Object.assign(o, { mood, t: 0.3, ate: mood === 'eat' ? 'dish-honey' : null });
      const parts = kitchenParts(ctx, s, { dpr: 1 }, map, sx, sy, Z, 1.2, 1);
      ok(parts.length >= 13 && parts.every(p => p.length === 2 && isFinite(p[0])), `조각 ${parts.length}`);
      for (const [, draw] of parts) draw();
    }
  }
  k.hold = [{ kind: 'food', id: 'banana' }, { kind: 'dish', id: 'dish-plain' }];
  drawFront(ctx, s, sx, sy, Z, 1);
  drawHold(ctx, s, 100, 100, Z, 1);
  drawDish(ctx, 'dish-plain', 100, 100, 80, 1);
  drawArrow(ctx, s, { w: 600, h: 500, pad: 0 }, { x: 24, y: 3 }, sx, sy, Z, 1);
  near(ctx.globalAlpha, 1, 0); eq(ctx.globalCompositeOperation, 'source-over');
});

test('창고 어둠: 창고만 어둡고, 로봇 둘레는 밝고, 가장자리는 번진다', () => {
  const c = document.createElement('canvas'), Z = 20;
  c.width = 40 * Z; c.height = 26 * Z;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: null }, { boxes: [], dex: [] });
  const lum = (x, y) => ctx.getImageData(Math.floor(x * Z), Math.floor(y * Z), 1, 1).data[0];
  const paint = light => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); areaDark(ctx, s, { w: c.width, h: c.height, light }, x => x * Z, y => y * Z, Z); };
  at(s, 6, 20, [0, 1]);
  paint(1.8);
  ok(lum(18, 10) > 250 && lum(20, 22) > 250, '창고 밖이 어두움');
  ok(lum(2, 11) < 110, `창고 안이 안 어두움 ${lum(2, 11)}`);
  ok(lum(6.5, 20.5) > 245 && lum(7.6, 20.5) > 225, '로봇 둘레가 어두움');
  ok(lum(9.7, 20.5) < 130, `빛이 너무 멀리 감 ${lum(9.7, 20.5)}`);
  const edge = lum(12, 11);
  ok(edge > 120 && edge < 240, `가장자리가 뚝 끊김 ${edge}`);
  const bin = s.kitchen.bins.find(b => b.food === 'choco');
  at(s, 2, 9, [0, 1]); paint(1.8);
  ok(lum(bin.x + 0.5, bin.y + 0.5) > lum(2, 22) + 15, '재료 통 빛이 없음');
  at(s, 6, 20, [0, 1]); paint(3);
  ok(lum(8.9, 20.5) > 200, '조명을 켜도 안 넓어짐');
});

test('연출: 팬·통·식탁 자리에서 나오고, 주문과 같으면 폭죽, 새 음식은 접시와 이름표 1.8초', () => {
  const s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: null }, { boxes: [], dex: [] }), k = s.kitchen;
  const fire = e => { const fx = createFx(); fxEvent(fx, e, s); return fx.list(); };
  const close = (list, o, r = 1.2) => list.some(p => p.x != null && Math.hypot(p.x - o.x - 0.5, p.y - o.y - 0.5) < r);
  ok(close(fire({ type: 'pan', id: 'pan2', state: 'golden' }), k.pans[1]), '팬 연출이 팬에 없음');
  ok(close(fire({ type: 'take', food: 'cheese' }), k.bins.find(b => b.food === 'cheese')), '꺼내기 연출이 통에 없음');
  ok(close(fire({ type: 'guest', seat: 'seat2' }), k.seats[1]), '손님 연출이 자리에 없음');
  const hit = fire({ type: 'serve', seat: 'seat1', dish: 'dish-plain', match: true }), miss = fire({ type: 'serve', seat: 'seat1', dish: 'dish-plain', match: false });
  ok(close(hit, k.seats[0]) && hit.length > miss.length * 2 && miss.length > 0, `폭죽 ${hit.length} / ${miss.length}`);
  Object.assign(k.seats[2], { mood: 'eat', ate: 'dish-honey', t: 0 });
  const tag = fire({ type: 'dish', dish: 'dish-honey', first: true }).find(p => p.name);
  ok(tag && tag.name === '꿀 팬케이크' && tag.dish === 'dish-honey' && tag.dur === 1.8 && close([tag], k.seats[2]), '이름표가 없음');
  ok(!fire({ type: 'dish', dish: 'dish-honey' }).some(p => p.name), '아는 음식에도 이름표');
  for (const type of ['putback', 'swap', 'top', 'refuse', 'plated']) ok(fire({ type, id: 'pan1', food: 'honey' }).length || type === 'refuse', type + ' 연출 없음');
});
