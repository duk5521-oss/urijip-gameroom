// 화면 테스트: 마을(드론 배달)
import { test, eq, ok } from './harness.js';
import { REGIONS } from '../regions.js';
import { DEX } from '../creatures.js';
import { sleep, open, waitFor, record, center, touch, shown, progressNow, press, LINES } from './apphelp.js';

const MAIL_BOT = { body: 'core', move: 'wheel', left: 'claw', right: 'water' };
const R = REGIONS.town, tale = id => LINES['dex.stamp-' + id];
// 휴대폰 가로 크기로 연다: 그리는 화면이 작아 빨리 끝난다(화면 크기별 배치는 layoutcheck.js가 잰다)
async function openTown(patch = {}) {
  const w = await open(MAIL_BOT, { patch, size: [812, 375] });
  w.__rl.skipSay(true);
  await w.__rl.enterWorld('town', MAIL_BOT);
  return w;
}
const put = (s, x, y) => { s.go = null; s.next = null; s.stick = null; s.x = x + 0.5; s.y = y + 0.5; };
// 이 집 택배를 들고 이웃 앞에 서서 버튼으로 드린다. 돌려주는 값: 집
async function give(w, i) {
  const s = w.__rl.world.state;
  await waitFor(() => s.town.parcels[i].state !== 'done', 6000, '새 택배가 안 옴');
  const p = s.town.parcels[i], [x, y] = R.homes.find(h => h.id === p.home).host;
  p.state = 'held';
  await waitFor(() => { const h = s.town.hosts[p.home]; if (h.mood === 'happy') h.t = 9; return h.mood === 'wait'; }, 3000, '이웃이 바쁨');
  put(s, x, y + 1);
  press(w, 'left');
  eq([p.state, s.town.hosts[p.home].mood], ['done', 'open'], '못 드림');
  return p.home;
}
const opened = (w, id) => waitFor(() => !w.__rl.world || !w.__rl.world.state.town.news.includes('stamp-' + id), 3000, '우표가 안 나옴');
const novaPace = async (w, k) => (await w.eval(`import(${JSON.stringify(new URL('../nova.js', import.meta.url).href)})`))._setTimeScale(k);
const cardUp = w => waitFor(() => w.__rl.screen() === 'card' && !w.document.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');
const events = said => said.filter(t => ['duck', 'cat', 'smoke'].some(id => t === LINES['event.' + id]));

test('첫 성공: 셋째 우표 설명을 끝까지 → 축하 → 카드 → [더 배달하기]면 같은 마을이 이어진다', async () => {
  const w = await openTown(), said = record(w), d = w.document, s = w.__rl.world.state;
  w.__rl.skipSay(false);
  const ids = [];
  for (const i of [0, 1, 2]) { ids.push(await give(w, i)); await opened(w, ids[i]); }
  ok(ids.every(id => progressNow().dex.includes('stamp-' + id)), `도감 ${progressNow().dex}`);
  eq(d.querySelectorAll('#world .order.done').length, 3);
  ok(w.__rl.world.fx.list().some(p => p.k === 'stamp' && p.stamp === 'stamp-' + ids[2]), '우표 연출이 없음');
  await cardUp(w);
  const at = t => said.indexOf(t);
  ok(at(tale(ids[0])) >= 0 && at(tale(ids[2])) > at(tale(ids[0])) && at(LINES['done.town']) > at(tale(ids[2])), `순서 ${said.join(' / ')}`);
  eq(progressNow().missions, { town: true });
  const btns = [...d.querySelectorAll('#card .real button')], t = s.t;
  eq(btns.map(b => b.textContent), ['더 배달하기', '랩으로']);
  await sleep(60); eq(s.t, t, '카드를 보는 동안 마을이 돎');
  btns[0].click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.idle(), 5000, '마을로 안 돌아옴');
  ok(w.__rl.world.state === s && !d.querySelector('#world').classList.contains('ending'));
  await waitFor(() => s.t > t, 2000, '마을이 안 움직임');
  await waitFor(() => s.town.parcels.every(p => p.state === 'shelf'), 6000, '새 택배가 안 옴');
  const more = await give(w, 0); await opened(w, more);
  ok(progressNow().dex.includes('stamp-' + more));
});

test('마지막 택배를 드릴 때 노바가 다른 말을 하고 있어도: 우표는 바로 저장, 하던 말 → 그 우표 설명 → 축하', async () => {
  const w = await openTown(), said = record(w);
  w.__rl.skipSay(false);
  const ids = [await give(w, 0)]; await opened(w, ids[0]);
  await waitFor(() => w.__rl.idle(), 5000);
  await novaPace(w, 0.3);
  ids.push(await give(w, 1)); await opened(w, ids[1]);
  ids.push(await give(w, 2)); await opened(w, ids[2]);
  ok(progressNow().dex.includes('stamp-' + ids[2]), '바로 저장되지 않음');
  await waitFor(() => said.includes(LINES['done.town']), 15000, '축하가 없음');
  eq(said.slice(-3), [tale(ids[1]), tale(ids[2]), LINES['done.town']]);
});

test('축하하는 동안 푼 사건의 우표도 저장되고, 설명은 이어 할 때', async () => {
  const w = await openTown(), said = record(w), d = w.document, s = w.__rl.world.state;
  w.__rl.skipSay(false);
  for (const i of [0, 1]) await opened(w, await give(w, i));
  await novaPace(w, 0.4);
  await opened(w, await give(w, 2));
  ok(d.querySelector('#world').classList.contains('ending') && w.__rl.screen() === 'world', '축하 중이 아님');
  eq(s.town.event.id, 'duck');
  const [x, y] = R.events.duck.to;
  Object.assign(s.town.event, { state: 'follow', x: x + 0.5, y: y + 1.5 }); put(s, x + 1, y + 1);
  await waitFor(() => progressNow().dex.includes('stamp-duck'), 2000, '사건 우표가 저장되지 않음');
  await novaPace(w, 0.05);
  await cardUp(w);
  ok(!said.includes(tale('duck')), '축하 중에 설명이 끼어듦');
  const n = said.length;
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => said.length > n, 3000, '설명이 없음');
  eq(said[n], tale('duck'));
});

test('축하에 밀려 못 들은 깜짝 사건은 이어 할 때 알려 준다', async () => {
  const w = await openTown({ dex: ['stamp-bakery'] }), said = record(w), d = w.document, s = w.__rl.world.state;
  s.town.round = 2; s.town.parcels.forEach((p, i) => { if (i) p.state = 'done'; });
  w.__rl.skipSay(false);
  const id = await give(w, 0); await opened(w, id);
  await cardUp(w);
  eq(events(said), [], '축하 중에 말함');
  d.querySelector('#card .acts [data-pick="more"]').click();
  await waitFor(() => events(said).length === 1, 5000, '사건을 안 알려 줌');
  eq(s.town.event.state, 'new');
});

test('드리자마자 [랩으로] → 우표가 남아 있다', async () => {
  const w = await openTown(), id = await give(w, 0);
  ok(!progressNow().dex.includes('stamp-' + id), '벌써 저장됨(시험이 늦음)');
  w.document.querySelector('#world .back').click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 4000, '랩으로 안 감');
  ok(progressNow().dex.includes('stamp-' + id), '우표가 사라짐');
});

test('이미 깬 마을: 셋마다 again.town, 카드 없음', async () => {
  const w = await openTown({ missions: { town: true }, dex: DEX.town }), said = record(w), s = w.__rl.world.state;
  for (let n = 1; n <= 2; n++) {
    said.length = 0;
    await waitFor(() => { if (s.town.rest > 0.1) s.town.rest = 0.1; return s.town.parcels.every(p => p.state === 'shelf'); }, 6000, '새 택배가 안 옴');
    for (const i of [0, 1, 2]) await opened(w, await give(w, i));
    await waitFor(() => said.includes(LINES['again.town']), 4000, `${n}번째 칭찬이 없음`);
    eq([w.__rl.completes.length, w.__rl.screen()], [n, 'world']);
  }
  ok(!said.includes(LINES['done.again']) && !said.includes(LINES['done.town']));
});

test('택배를 집으면 단서를 읽고, 카드를 누르면 다시 읽는다. 다른 집은 세 번에 한 번만 말한다', async () => {
  const w = await openTown(), said = record(w), d = w.document, s = w.__rl.world.state, stick = d.querySelector('#world .stick');
  put(s, R.post.x + 1, R.post.y + 1);
  press(w, 'left');
  const id = s.town.parcels.find(p => p.state === 'held').home;
  await waitFor(() => d.querySelector('#world .bigcard'), 500, '큰 카드가 없음');
  eq(w.getComputedStyle(d.querySelector('#world .bigcard')).pointerEvents, 'none');
  await waitFor(() => said.includes(LINES['clue.' + id]) && w.__rl.idle(), 3000, '단서를 안 읽음');
  ok(!shown(d.querySelector('#world .goal')), '목표 글자가 카드와 겹침');
  await waitFor(() => !d.querySelector('#nova .bubble').textContent, 3000);
  said.length = 0;
  touch(w, stick, 'pointerdown', 1, center(stick));
  const card = d.querySelectorAll('#world .order')[s.town.parcels.findIndex(p => p.home === id)];
  touch(w, card, 'pointerdown', 2, center(card));
  await waitFor(() => said.includes(LINES['clue.' + id]), 2000, '다시 안 읽음');
  ok(stick.classList.contains('on'), '조이스틱이 풀림');
  touch(w, stick, 'pointerup', 1, center(stick));
  const other = R.homes.find(h => h.id !== id && h.id !== 'camp').host;
  let n = 0;
  for (let i = 0; i < 4; i++) {
    await waitFor(() => w.__rl.idle() && !d.querySelector('#nova .bubble').textContent, 3000);
    said.length = 0;
    put(s, other[0], other[1] + 1);
    press(w, 'left');
    await sleep(120);
    if (said.includes(LINES['wrong.home'])) n++;
    s.town.hosts[R.homes.find(h => h.host === other).id].t = 9;
    await sleep(60);
  }
  eq(n, 2, '네 번 가운데 1·4번째');
});

test('막힘: 낮은 지붕은 지붕 이야기, 선반·이웃 앞에서는 말도 소리도 없다', async () => {
  const w = await openTown(), said = record(w), s = w.__rl.world.state, stick = w.document.querySelector('#world .stick'), c = center(stick);
  const push = async (x, y, dx, dy) => {
    put(s, x, y); s.lastBlock = {};
    touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x + dx * 90, y: c.y + dy * 90 });
    await sleep(250);
    touch(w, stick, 'pointerup', 1, c);
  };
  await push(R.post.x + 1, R.post.y + 1, 0, -1);
  await push(35, 6, 0, -1);   // 빵집 이웃 앞
  eq(said, [], '선반·이웃 앞에서 말함');
  ok(!w.__rl.world.fx.list().some(p => p.k === 'dust'), '부딪힌 연출');
  await push(37, 5, 0, -1);
  await waitFor(() => said.length, 1500, '지붕 말이 없음');
  eq(said[0], LINES['blocked.roof']);
});
