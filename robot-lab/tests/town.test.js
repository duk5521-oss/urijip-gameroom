// 마을 화면: 주소 카드, 도구 버튼의 할 일 그림, 길 안내, 그리기, 연출
import { test, eq, ok, near } from './harness.js';
import { REGIONS } from '../regions.js';
import { createPlay, useTool, step, passable, tileAt } from '../play.js';
import { mailAction, mailTarget, mailWay } from '../mail.js';
import { HOMES, HOSTS, STAMPS } from '../neighbors.js';
import { initInput } from '../input.js';
import { createTownUi } from '../townui.js';
import { loadTownArt, townParts, drawSigns, drawHeld, drawMark, slamBox } from '../towndraw.js';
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
  let clue = null;   // 노바가 지금 읽는 단서(앱에서는 app.js가 알려 준다)
  const ui = createTownUi(root, s, { onHint: id => hints.push(id), reading: id => id === clue });
  const $$ = q => [...root.querySelectorAll(q)];
  return { root, s, ui, hints, $$, read(id) { clue = id; }, card: id => $$('.orders button.order')[s.town.parcels.findIndex(p => p.home === id)],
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
    v.read('bakery'); ui.update(0.15, true); v.read(null); ui.update(0.16, false);
    down(c); ui.update(0.2, false);
    eq(v.hints, ['bakery', 'bakery']);
    const a = point(ui);
    ok(a && a[1] === R.post.y && a[0] >= R.post.x - 0.5 && a[0] <= R.post.x + R.post.w, `우체국이 아님 ${a}`);
    ui.update(9.9, false); ok(ui.arrow(), '10초가 안 됐는데 사라짐');
    s.x += 0.01; ui.update(10.3, false);   // 움직이는 중(쉬면 뜨는 안내가 아니다)
    eq(ui.arrow(), null, '10초가 지났는데 남음');
    // 들면 노바가 단서를 읽어 준다. 듣고 나서 누르면 바로 화살표까지
    shelf(s); while (!s.town.parcels.some(p => p.home === 'fire' && p.state === 'held')) { useTool(s, 'left'); if (s.town.parcels.filter(p => p.state === 'held').length > 1) break; }
    const id = s.town.parcels.find(p => p.state === 'held').home;
    ui.update(11, false); v.read(id); ui.update(11.02, true); v.read(null); ui.update(11.04, false);
    down(v.card(id)); ui.update(11.1, false);
    eq(v.hints.at(-1), id);
    eq(point(ui), Object.values(mailTarget(s, id)));
    ui.update(21.3, false);
    // 노바가 말하는 중에는 새로 말하지 않고 화살표만
    const n = v.hints.length;
    ui.update(21.4, true); down(v.card(id)); ui.update(21.5, true);
    eq(v.hints.length, n, '말이 겹침');
    ok(ui.arrow(), '화살표가 없음');
    // 드린 카드는 조용하다
    s.town.parcels.find(p => p.home === id).state = 'done';
    ui.update(21.6, false);
    eq(ui.arrow(), null, '드렸는데 남음');
    down(v.card(id)); ui.update(21.7, false);
    eq([v.hints.length, ui.arrow()], [n, null]);
  } finally { v.end(); }
});

test('못 찾으면 30초마다 화살표가 10초씩. 노바는 재촉하지 않는다', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false);
    shelf(s); useTool(s, 'left');
    const id = s.town.parcels.find(p => p.state === 'held').home;
    let t = 0;
    const roam = to => { const seen = []; for (; t < to; t += 0.5) { s.x += t % 1 ? 0.05 : -0.05; ui.update(t, false); if (ui.arrow()) seen.push(t); } return seen; };
    eq(roam(29.5), [], '너무 일찍 뜸');
    for (const from of [30, 60, 90]) {
      const seen = roam(from + 29.5);
      ok(seen.length >= 19 && seen.length <= 21 && seen[0] >= from && seen[0] <= from + 1 && seen.at(-1) <= from + 11, `${from}초: 화살표가 뜬 때 ${seen}`);
    }
    eq(v.hints, [], '재촉함');
    eq(s.town.parcels.find(p => p.home === id).state, 'held');
  } finally { v.end(); }
});

test('단서: 노바가 실제로 읽기 전에는 들은 것이 아니고, 읽는 동안 그 카드가 튄다', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false); shelf(s);
    const id = mailAction(s, 'left').target.id, c = v.card(id);
    useTool(s, 'left'); ui.update(0.1, false);
    down(c); ui.update(0.2, false);   // 집었지만 아직 못 들었다: 단서만
    eq([v.hints, ui.arrow()], [[id], null], '말하지 않았는데 들은 것으로 침');
    v.read(id); ui.update(0.3, true);
    eq(v.$$('.order.reading'), [c], '읽는 카드가 튀지 않음');
    v.read(null); ui.update(0.4, false);
    eq(v.$$('.order.reading'), []);
    down(c); ui.update(0.5, false);
    eq(v.hints, [id, id]); ok(ui.arrow(), '들었는데 화살표가 없음');
  } finally { v.end(); }
});

test('둘을 들면: 둘째 택배의 30초 화살표는 첫째 것이 끝나기를 기다렸다가 뜬다', () => {
  const v = stage(), { s, ui } = v;
  try {
    ui.update(0, false);
    shelf(s); useTool(s, 'left'); useTool(s, 'right');
    const held = s.town.parcels.filter(p => p.state === 'held').map(p => p.home), seen = {};
    eq(held.length, 2);
    for (let t = 0; t < 60; t += 0.5) {
      s.x += t % 1 ? 0.05 : -0.05; ui.update(t, false);
      const a = ui.arrow(), id = a && held.find(h => { const m = mailTarget(s, h); return m.x === a.x && m.y === a.y; });
      if (a) (seen[id] = seen[id] || []).push(t);
    }
    eq(Object.keys(seen).sort(), [...held].sort(), '한 집만 가리킴');
    ok(Object.values(seen).every(l => l.length >= 19 && l.at(-1) - l[0] <= 10), JSON.stringify(seen));
  } finally { v.end(); }
});

test('큰 카드가 뜬 사이 멈추면(도감) 바로 제자리로 간다', () => {
  const v = stage();
  try {
    v.ui.update(0, false); shelf(v.s); useTool(v.s, 'left'); v.ui.update(0.1, false);
    ok(v.root.querySelector('.bigcard'));
    v.ui.pause();
    eq(v.root.querySelector('.bigcard'), null);
    v.ui.update(0.2, false);
    eq(v.root.querySelector('.bigcard'), null);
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

test('화살표: 화면 밖이면 로봇 곁에서 먼저 갈 길목 쪽을, 보여도 돌아가야 하면 로봇 곁에 하나 더 가리킨다', () => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 500;
  const ctx = c.getContext('2d'), Z = 60, s = createPlay(R, HANDS, { boxes: [], dex: [] }), real = ctx.rotate.bind(ctx);
  let turns = [];
  ctx.rotate = a => { turns.push(Math.round(a * 180 / Math.PI)); real(a); };
  const show = t => { turns = []; drawArrow(ctx, s, { w: 600, h: 500, pad: 0 }, t, x => (x - s.x) * Z + 300, y => (y - s.y) * Z + 250, Z, 0); return turns; };
  at(s, 26, 8);
  eq(show({ x: 26, y: 20 }), [90], '길목이 없으면 곧장');
  eq(show({ x: 26, y: 20, ahead: [20, 8] }), [180], '화면 밖: 길목 쪽만');
  eq(show({ x: 26, y: 11, ahead: [22, 8] }), [180, 90], '보이는데 돌아가야 함: 둘 다');
  eq(show({ x: 26, y: 11, ahead: [26, 10] }), [90], '곧장 가면 됨');
});

test('막 내린 엘리베이터를 다시 타야 할 때: 화살표가 실제로 걸어 나갈 수 있는 옆 칸을 가리켰다가 돌아온다. 모든 도착 칸, 모든 이동 파츠에서', () => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 500;
  const ctx = c.getContext('2d'), Z = 60, move = ctx.translate.bind(ctx), turn = ctx.rotate.bind(ctx);
  let tip = null, dir = null;
  ctx.translate = (x, y) => { tip = [x, y]; move(x, y); };
  ctx.rotate = a => { dir = a; turn(a); };
  ok(R.links.length >= 4, '엘리베이터가 없음');
  for (const m of ['wheel', 'screw', 'propeller', 'tread', 'legs', 'rocket']) for (const { to: [x, y] } of R.links) {
    const s = createPlay(R, { ...HANDS, move: m }, { boxes: [], dex: [] }), who = `${m} (${x},${y})`;
    at(s, x, y);
    const show = now => { drawArrow(ctx, s, { w: 600, h: 500, pad: 0 }, { x, y }, X => (X - x) * Z + 300, Y => (Y - y) * Z + 250, Z, now); return [Math.round(Math.cos(dir)), Math.round(Math.sin(dir))]; };
    const [dx, dy] = show(0.4 / 0.55), [px, py] = [(tip[0] - 330) / Z, (tip[1] - 280) / Z];
    eq(Math.abs(dx) + Math.abs(dy), 1, `${who} 방향`);
    ok(passable(s, tileAt(s, x + dx, y + dy), false), `${who}: 못 가는 칸 (${x + dx},${y + dy})을 가리킴`);
    ok(px * dx + py * dy > 0.5 && Math.abs(px * dy) + Math.abs(py * dx) < 0.01, `${who}: 화살표 자리 ${px},${py}`);
    eq(show(0.9 / 0.55).map(v => v + 0), [-dx, -dy].map(v => v + 0), `${who} 돌아올 때`);
  }
  // 막힌 쪽이 나무 상자뿐이어도 비킨다
  const s = createPlay(R, HANDS, { boxes: [], dex: [] });
  at(s, 38, 18);
  const free = [[0, 1], [1, 0], [-1, 0], [0, -1]].filter(([a, b]) => passable(s, tileAt(s, 38 + a, 18 + b), false));
  if (free.length > 1) {
    s.crates.push({ id: 't', x: 38 + free[0][0], y: 18 + free[0][1], home: [0, 0] });
    drawArrow(ctx, s, { w: 600, h: 500, pad: 0 }, { x: 38, y: 18 }, X => (X - 38) * Z + 300, Y => (Y - 18) * Z + 250, Z, 0.4 / 0.55);
    eq([Math.round(Math.cos(dir)), Math.round(Math.sin(dir))].map(v => v + 0), free[1], '상자 쪽을 가리킴');
  }
});

test('큰 간판에는 그 집 지붕 그림이 함께 있다(우체국은 없다)', async () => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 700;
  const ctx = c.getContext('2d'), Z = 100, s = createPlay(R, HANDS, { boxes: [], dex: [] }), art = await loadTownArt(), real = ctx.fill.bind(ctx);
  let roofs = [];
  ctx.fill = (...a) => { if (a[0] instanceof Path2D) roofs.push(ctx.fillStyle); real(...a); };
  for (const { id, host: [x, y] } of R.homes) {
    at(s, x, y + 1); roofs = [];
    drawSigns(ctx, s, { w: 900, h: 700, pad: 0 }, art, X => (X - x + 4) * Z, Y => (Y - y + 4) * Z, Z, 1, { top: 0, rects: [] });
    ctx.fillStyle = HOMES[id].roof.color;   // 캔버스가 적는 꼴로 맞춘다
    ok(roofs.includes(ctx.fillStyle), `${id} 간판에 지붕이 없음 ${roofs}`);
  }
  const { x, y } = R.post;
  at(s, x + 1, y + 1); roofs = [];
  drawSigns(ctx, s, { w: 900, h: 700, pad: 0 }, art, X => (X - x + 3) * Z, Y => (Y - y + 4) * Z, Z, 1, { top: 0, rects: [] });
  eq(roofs.length, 0);
});

test('아기 오리가 따라오는 동안 엄마 오리가 있는 쪽을 알려 준다: 화면 밖이면 가장자리에 얼굴, 안이면 엄마 위에 하트', async () => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 500;
  const ctx = c.getContext('2d'), Z = 60, art = await loadTownArt(), duck = art.get('img/world/town/duck.webp'), s = createPlay(R, HANDS, { boxes: [], dex: [] });
  const [mx, my] = R.events.duck.to, real = ctx.drawImage.bind(ctx), realFill = ctx.fill.bind(ctx);
  ok(duck, '그림이 없음');
  let faces = [], hearts = 0;
  ctx.drawImage = (img, ...a) => { if (img === duck) { const m = ctx.getTransform(), [x, y, w, h] = a.slice(-4); faces.push([m.e + m.a * (x + w / 2), m.f + m.d * (y + h / 2)]); } real(img, ...a); };
  ctx.fill = (...a) => { if (ctx.fillStyle === '#ff5d86') hearts++; realFill(...a); };
  const show = (state, cx, cy) => { faces = []; hearts = 0; s.town.event = { id: 'duck', state, x: 10, y: 10, t: 0 }; drawMark(ctx, s, { w: 600, h: 500, pad: 0 }, x => (x - cx) * Z, y => (y - cy) * Z, Z, 0.4, { top: 0, rects: [] }, art); return [faces.length, hearts > 0]; };
  eq(show('new', 5, 5), [0, false]);
  at(s, 5, 5);
  eq(show('follow', 5, 5), [1, false]);   // 엄마는 멀리: 거기로 가는 길목 쪽 가장자리
  const [[x, y]] = faces, [ax, ay] = mailWay(s, [mx, my]).ahead;
  ok(Math.max(Math.abs(x - 300) / 300, Math.abs(y - 250) / 250) > 0.6 && x > 0 && x < 600 && y > 0 && y < 500, `가장자리가 아님 ${x},${y}`);
  ok(Math.abs(Math.atan2(y - 250, x - 300) - Math.atan2(ay + 0.5 - s.y, ax + 0.5 - s.x)) < 0.2, `길목 쪽이 아님 ${x},${y}`);
  eq(show('follow', mx - 4, my - 4), [0, true]);
  eq(show('done', 5, 5), [0, false]);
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

test('우표가 찍히는 동안 화면을 돌려도 가운데에 온다. 주문표가 1~2px 흔들리는 것은 따라가지 않는다', () => {
  const s = createPlay(R, HANDS, { boxes: [], dex: [] }), fx = createFx(), ctx = document.createElement('canvas').getContext('2d'), seen = [];
  fx.setRegion(R);
  fxEvent(fx, { type: 'stamp', stamp: 'stamp-duck' }, s);
  for (const [w, h, top] of [[812, 375, 0], [812, 375, 9], [375, 812, 0]]) {
    fx.update(0.2, s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    fx.draw(ctx, { Z: 50, ox: 0, oy: 0, w, h, bottom: h, art: null, ui: () => ({ top, rects: [] }), slam: slamBox, stamp: c => { const m = c.getTransform(); seen.push([Math.round(m.e / w * 100), Math.round(m.f / h * 100)]); } });
  }
  eq(seen, [[50, 50], [50, 50], [50, 50]]);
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
