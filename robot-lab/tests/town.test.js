// 마을 화면: 주소 카드, 도구 버튼의 할 일 그림, 길 안내, 그리기, 연출
import { test, eq, ok, near } from './harness.js';
import { REGIONS } from '../regions.js';
import { createPlay, useTool, step } from '../play.js';
import { mailAction, mailTarget } from '../mail.js';
import { HOMES, HOSTS, STAMPS } from '../neighbors.js';
import { initInput } from '../input.js';
import { createTownUi } from '../townui.js';
import { loadTownArt, townParts, drawSigns, drawHeld, drawMark } from '../towndraw.js';
import { drawArrow } from '../guideui.js';
import * as kitchendraw from '../kitchendraw.js';
import { createFx, fxEvent } from '../fx.js';

const R = REGIONS.town, HANDS = { body: 'core', move: 'wheel', left: 'claw', right: 'claw' };
const at = (s, x, y) => { s.x = x + 0.5; s.y = y + 0.5; };
const shelf = s => at(s, R.post.x + 1, R.post.y + 1);
const visit = (s, id) => { const [x, y] = R.homes.find(h => h.id === id).host; at(s, x, y + 1); };
const run = (s, sec) => { for (let i = 0; i < Math.round(sec / 0.05); i++) step(s, { dx: 0, dy: 0 }, 0.05); };
// 화면 조각만 띄운다. 끝나면 end()
function stage(robot = HANDS, dex = []) {
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;left:-4000px;top:0;width:900px;height:700px';
  document.body.append(root);
  const input = initInput(root), hints = [], s = createPlay(R, robot, { boxes: [], dex });
  input.setButtons({ left: robot.left, right: robot.right });
  const ui = createTownUi(root, s, { onHint: id => hints.push(id) });
  const $$ = q => [...root.querySelectorAll(q)];
  return { root, s, ui, hints, $$, card: id => $$('.orders button.order')[s.town.parcels.findIndex(p => p.home === id)],
    todo: side => root.querySelector(`.tool[data-side="${side}"] .todo`), end() { ui.destroy(); input.destroy(); root.remove(); } };
}
const down = el => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 9 }));
const has = (el, c) => el.classList.contains(c);
const point = ui => { const a = ui.arrow(); return a && [a.x, a.y]; };

test('주소 카드 세 장: 들면 빛나고 드리면 ✔, 새 택배가 오면 바뀐다', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false);
    const cards = v.$$('.orders button.order'), homes = s.town.parcels.map(p => p.home);
    eq(cards.length, 3);
    homes.forEach((id, i) => {
      ok(cards[i].getAttribute('aria-label').includes(HOMES[id].clue.text), cards[i].getAttribute('aria-label'));
      eq(cards[i].querySelector('.say').textContent.replace(/\s+/g, ' ').trim(), HOMES[id].clue.text);
      ok(cards[i].querySelector('img') && cards[i].querySelector('.roof svg'), '단서 그림이 없음');
      ok(cards[i].innerHTML.includes(HOMES[id].roof.color), '지붕 색이 아님');
      eq([has(cards[i], 'held'), has(cards[i], 'done')], [false, false]);
    });
    shelf(s);
    const id = mailAction(s, 'left').target.id;
    useTool(s, 'left'); ui.update(0.1, false);
    eq(cards.map(c => has(c, 'held')), homes.map(h => h === id));
    // 든 카드가 가운데로 크게 떴다가 1.6초 뒤 사라진다. 손가락은 그대로 지나간다
    const big = v.root.querySelector('.bigcard');
    ok(big && big.textContent.replace(/\s+/g, ' ').includes(HOMES[id].roof.name), '큰 카드가 없음');
    ui.update(1.8, false);
    eq(v.root.querySelector('.bigcard'), null, '큰 카드가 남음');
    visit(s, id); useTool(s, 'left'); ui.update(1.9, false);
    eq(cards.map(c => has(c, 'done')), homes.map(h => h === id));
    ok(!cards.some(c => has(c, 'held')));
    for (const h of homes.filter(o => o !== id)) { shelf(s); useTool(s, 'left'); if (!s.town.parcels.find(p => p.home === h && p.state === 'held')) useTool(s, 'left'); visit(s, h); useTool(s, 'left'); run(s, 1.3); }
    ui.update(3, false);
    ok(cards.every(c => has(c, 'done')));
    run(s, 3.2); ui.update(6, false);
    ok(cards.every((c, i) => c === v.$$('.orders button.order')[i]), '칸이 새로 만들어짐');
    ok(!cards.some(c => has(c, 'done')), '새 택배인데 ✔');
    s.town.parcels.forEach((p, i) => eq(cards[i].querySelector('.say').textContent.replace(/\s+/g, ' ').trim(), HOMES[p.home].clue.text));
  } finally { v.end(); }
});

test('카드 첫 번째는 단서만, 두 번째는 화살표까지. 선반에 있으면 우체국을 가리킨다', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false);
    const c = v.card('bakery');
    down(c); ui.update(0.1, false);
    eq([v.hints, ui.arrow()], [['bakery'], null], '첫 번째');
    down(c); ui.update(0.2, false);
    eq(v.hints, ['bakery', 'bakery']);
    const a = point(ui);
    ok(a && a[1] === R.post.y && a[0] >= R.post.x - 0.5 && a[0] <= R.post.x + R.post.w, `우체국이 아님 ${a}`);
    ui.update(4.3, false);
    eq(ui.arrow(), null, '4초가 지났는데 남음');
    // 들면 노바가 단서를 읽어 주므로, 그다음 누르면 바로 화살표까지
    shelf(s); while (!s.town.parcels.some(p => p.home === 'fire' && p.state === 'held')) { useTool(s, 'left'); if (s.town.parcels.filter(p => p.state === 'held').length > 1) break; }
    const id = s.town.parcels.find(p => p.state === 'held').home;
    ui.update(5, false);
    down(v.card(id)); ui.update(5.1, false);
    eq(v.hints.at(-1), id);
    eq(point(ui), Object.values(mailTarget(s, id)));
    ui.update(9.3, false);
    // 노바가 말하는 중에는 새로 말하지 않고 화살표만
    const n = v.hints.length;
    ui.update(9.4, true); down(v.card(id)); ui.update(9.5, true);
    eq(v.hints.length, n, '말이 겹침');
    ok(ui.arrow(), '화살표가 없음');
    // 드린 카드는 조용하다
    s.town.parcels.find(p => p.home === id).state = 'done';
    ui.update(9.6, false);
    eq(ui.arrow(), null, '드렸는데 남음');
    down(v.card(id)); ui.update(9.7, false);
    eq([v.hints.length, ui.arrow()], [n, null]);
  } finally { v.end(); }
});

test('30초 못 찾으면 화살표가 한 번. 노바는 재촉하지 않는다', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false);
    shelf(s); useTool(s, 'left');
    const id = s.town.parcels.find(p => p.state === 'held').home;
    let t = 0;
    const roam = to => { const seen = []; for (; t < to; t += 0.5) { s.x += t % 1 ? 0.05 : -0.05; ui.update(t, false); if (ui.arrow()) seen.push(t); } return seen; };
    eq(roam(29.5), [], '너무 일찍 뜸');
    const seen = roam(80);
    ok(seen.length >= 7 && seen.length <= 9, `화살표가 뜬 때 ${seen}`);
    ok(seen[0] >= 30 && seen.at(-1) - seen[0] <= 4, `4초보다 김 ${seen}`);
    eq(v.hints, [], '재촉함');
    eq(s.town.parcels.find(p => p.home === id).state, 'held');
  } finally { v.end(); }
});

test('10초 쉬면 다음에 갈 곳을 가리키고, 움직이면 사라진다(식당과 같은 안내)', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false); ui.update(9.9, false);
    eq(ui.arrow(), null);
    ui.update(10.1, false);
    eq(point(ui), Object.values(mailTarget(s)));
    s.x += 0.1; ui.update(10.2, false);
    eq(ui.arrow(), null);
  } finally { v.end(); }
});

test('할 일 그림이 mailAction과 같다(없으면 숨김)', () => {
  const v = stage({ ...HANDS, right: 'water' }), { s, ui } = v;
  try {
    const show = side => (v.todo(side).hidden ? null : v.todo(side).dataset.act);
    const same = (msg, want) => { ui.update(0, false); for (const side of ['left', 'right']) { const a = mailAction(s, side); eq(show(side), a && a.act, `${msg} ${side}`); } eq([show('left'), show('right')], want, msg); };
    same('출발', [mailAction(s, 'left') && 'pick', null]);
    at(s, 10, 10); same('빈 자리', [null, null]);
    shelf(s); same('선반', ['pick', null]);
    useTool(s, 'left'); same('손이 참', [null, null]);
    const id = s.town.parcels.find(p => p.state === 'held').home;
    visit(s, id); same('맞는 집', ['give', null]);
    visit(s, 'camp'); same('다른 집', ['wrong', null]);
    s.alt = 1; same('떠 있을 때', [null, null]); s.alt = 0;
    const put = (id, [x, y]) => { s.town.event = { id, state: 'new', x: x + 0.5, y: y + 0.5, t: 0 }; at(s, x, y + 1); };
    put('cat', R.events.cat.tree); same('고양이', ['save', null]);
    put('smoke', R.events.smoke.at); same('연기', [null, 'splash']);
    ok(v.$$('.todo').filter(e => !e.hidden).every(e => e.querySelector('img, svg')), '빈 그림');
  } finally { v.end(); }
});

test('식당 화면은 전과 똑같다(guideui로 뽑은 뒤에도 kitchen 테스트 그대로 통과)', () => {
  // 화살표는 한곳(guideui)에 있고 식당은 그것을 그대로 내보낸다. 나머지는 kitchen.test.js·appkitchen.test.js가 고치지 않은 채로 지킨다
  ok(kitchendraw.drawArrow === drawArrow, '화살표가 두 벌');
});

test('화면을 떠나면 카드·할 일 그림·큰 카드가 모두 사라진다', () => {
  const v = stage();
  shelf(v.s); v.ui.update(0, false); useTool(v.s, 'left'); v.ui.update(0.1, false);
  v.ui.destroy();
  try { eq(v.$$('.orders, .todo, .bigcard').length, 0); ok(!v.root.classList.contains('mailing')); } finally { v.end = null; v.root.remove(); }
});

test('그리기: 그림이 있어도 없어도 모든 상태를 오류 없이 그리고, 그림 글자(이모지)를 쓰지 않는다', async () => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 500;
  const ctx = c.getContext('2d'), Z = 60, words = [], real = ctx.fillText.bind(ctx);
  ctx.fillText = (t, ...a) => { words.push(t); real(t, ...a); };
  const s = createPlay(R, HANDS, { boxes: [], dex: [] }), art = await loadTownArt();
  ok(art.size >= 50, `그림 ${art.size}장`);
  const spots = [[26, 1], [15, 11], [0, 3], [0, 16], [32, 13], [14, 18]];
  for (const map of [art, new Map()]) for (const mood of ['wait', 'open', 'happy', 'tilt', 'away']) for (const [i, [cx, cy]] of spots.entries()) {
    const sx = x => (x - cx) * Z, sy = y => (y - cy) * Z, v = { w: 600, h: 500, pad: 0, T: Z, zoom: 1, dpr: 1 };
    for (const h of Object.values(s.town.hosts)) Object.assign(h, { mood, t: 0.7 });
    const id = ['duck', 'cat', 'smoke'][i % 3], ev = R.events[id], [x, y] = ev.at || ev.tree;
    for (const state of ['new', 'follow', 'coming', 'done']) {
      s.town.event = { id, state, x: x + 0.5, y: y + 0.5, t: 1 };
      s.town.parcels.forEach((p, k) => { p.state = ['shelf', 'held', 'done'][k]; });
      at(s, cx + 4, cy + 4);
      const parts = townParts(ctx, s, v, map, sx, sy, Z, 1.2, 1);
      ok(parts.length > 2 && parts.every(p => p.length === 2 && isFinite(p[0])), `조각 ${parts.length}`);
      for (const [, draw] of parts) draw();
      drawSigns(ctx, s, v, map, sx, sy, Z, 1.2, { top: 0, rects: [] });
      drawMark(ctx, s, v, sx, sy, Z, 1.2, { top: 0, rects: [] });
      drawHeld(ctx, s, 200, 200, Z, 1.2, map);
    }
  }
  drawArrow(ctx, s, { w: 600, h: 500, pad: 0 }, { x: 38, y: 14 }, x => (x - 34) * Z, y => (y - 10) * Z, Z, 1);
  near(ctx.globalAlpha, 1, 0); eq(ctx.globalCompositeOperation, 'source-over');
  eq(words.filter(t => /\p{Extended_Pictographic}/u.test(t)), []);
  ok(['빵집', '우체국', '동물병원', '천문대'].every(n => words.includes(n)), '간판 글자가 없음');
});

test('건물: 폭은 칸 그대로(4칸), 뒤에 로봇이 있는 건물만 비치고, 떠 있는 로봇은 비치게 하지 않는다', async () => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 700;
  const ctx = c.getContext('2d'), Z = 100, art = await loadTownArt(), s = createPlay(R, { ...HANDS, move: 'propeller' }, { boxes: [], dex: [] });
  let ox = 18;
  const sx = x => (x - ox) * Z, sy = y => y * Z, post = R.landmarks.find(l => l.id === 'post'), bakery = R.landmarks.find(l => l.id === 'bakery');
  const alphas = () => {
    const v = { w: 900, h: 700, pad: 0, T: Z, zoom: 1, dpr: 1 }, seen = {}, real = ctx.drawImage;
    let at0 = 0;
    ctx.drawImage = (img, ...a) => { const wide = Math.round(a.length === 4 ? a[2] : img.width); if (wide === post.w * Z) (seen[at0] = seen[at0] || []).push(+ctx.globalAlpha.toFixed(2)); };
    try { for (const now of [1, 1.5, 2, 2.5, 3]) { at0 = now; for (const [, draw] of townParts(ctx, s, v, art, sx, sy, Z, now, 1)) draw(); } } finally { ctx.drawImage = real; }
    return seen[3];
  };
  at(s, 26, 6);
  eq(alphas(), [1, 1], '앞에 섰는데 비침');
  at(s, 25, 2);
  eq(alphas().sort(), [0.45, 1], '뒤에 섰는데 안 비침');
  s.alt = 1; ox = 33; s.x = bakery.x + 2; s.y = bakery.y + 1;
  eq(alphas(), [1], '지붕 위로 나는데 비침');
});

test('연출: 드리면 상자 자리에서, 우표는 1.6초 동안 이름과 함께. 두 장이면 차례로', () => {
  const s = createPlay(R, HANDS, { boxes: [], dex: [] }), fx = createFx();
  fx.setRegion(R);
  const [hx, hy] = R.homes.find(h => h.id === 'bakery').host;
  fxEvent(fx, { type: 'give', home: 'bakery', gift: HOMES.bakery.gift }, s);
  ok(fx.list().length && fx.list().every(p => Math.hypot(p.x - hx - 0.5, p.y - hy - 0.5) < 2), '이웃 자리가 아님');
  fxEvent(fx, { type: 'stamp', stamp: 'stamp-bakery' }, s);
  fxEvent(fx, { type: 'stamp', stamp: 'stamp-duck' }, s);
  const slams = fx.list().filter(p => p.k === 'stamp');
  eq(slams.map(p => [p.stamp, p.dur, p.name]), [['stamp-bakery', 1.6, STAMPS['stamp-bakery'].name], ['stamp-duck', 1.6, STAMPS['stamp-duck'].name]]);
  ok(slams[1].t <= slams[0].t - 1.5, '두 장이 겹침');
  for (const e of [{ type: 'pick', home: 'fire' }, { type: 'wrong', home: 'fire' }, { type: 'parcels' }, { type: 'event', id: 'duck', state: 'new' }, { type: 'event', id: 'smoke', state: 'done' }, { type: 'complete' }, { type: 'goal', done: 1, total: 3 }]) {
    const f = createFx(); f.setRegion(R); fxEvent(f, e, s);
    ok(f.count() > 0, e.type + ' 연출 없음');
    ok(!f.list().some(p => p.k === 'emoji'), e.type + '에 이모지');
  }
  for (const o of R.toys) { const f = createFx(); f.setRegion(R); fxEvent(f, { type: 'toy', id: o.id, kind: o.kind, by: 'lamp' }, s); ok(f.count() > 0 && !f.list().some(p => p.k === 'emoji'), o.kind + '에 이모지'); }
  ok(HOSTS.raccoon.happy);
});
