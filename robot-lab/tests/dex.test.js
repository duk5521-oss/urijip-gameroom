// 바다 생물 도감 테스트: 도감 창(dex.js)은 이 문서에서 바로, 랩·탐험에서 여는 것은 index.html?test=1 iframe으로 확인한다.
import { test, eq, ok } from './harness.js';
import { createDex } from '../dex.js';
import { DEX, SPECIES } from '../creatures.js';
import { DISHES, FOODS, TOOLS } from '../dishes.js';
import { STAMPS, STAMP_IDS, HOME_IDS } from '../neighbors.js';
import { drawStamp, loadStampArt, STAMP_H, _stampCache } from '../stampart.js';
import { LINES, say, hush, busy, _setTimeScale } from '../nova.js';
import { fresh } from '../storage.js';

const KEY = 'robot-lab-progress-v1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LATER = 450;   // 화면이 바뀐 직후의 톡은 무시하니 조금 기다렸다 누른다
async function waitFor(fn, ms = 3000, msg = '기다려도 안 됨') {
  for (let t = 0; t < ms; t += 10) { if (fn()) return; await sleep(10); }
  throw new Error(msg);
}

// ── 도감 창만 ──
// 가짜 노바와 도감 창을 붙인다. said: 말풍선에 뜬 대사와 뜬 때
function setup(found, nextFrame = cb => setTimeout(() => cb(performance.now()), 16)) {
  hush();
  _setTimeScale(0.05);
  for (const id of ['nova', 'dex']) document.getElementById(id)?.remove();
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-3000px;top:0;width:1000px;height:800px';
  box.innerHTML = '<div class="home"><i class="a"></i><div id="nova"><div class="orb"></div><div class="bubble"></div></div><i class="b"></i></div><div id="dex" hidden></div>';
  document.body.append(box);
  const root = box.querySelector('#dex'), bubble = box.querySelector('.bubble'), said = [];
  new MutationObserver(() => { if (bubble.textContent) said.push([bubble.textContent, performance.now()]); }).observe(bubble, { childList: true });
  const dex = createDex(root, { getProgress: () => ({ dex: found }), nextFrame });
  return { box, root, dex, said, lines: () => said.map(s => s[0]), cell: id => root.querySelector(`.cell[data-id="${id}"]`), end() { dex.close(); hush(); box.remove(); } };
}
// 그림에 칠해진 점: [불투명한 점 수, 그 점들의 가장 밝은 값]
function ink(cv) {
  if (!cv.width || !cv.height) return [0, 0];
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let n = 0, top = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; top = Math.max(top, d[i], d[i + 1], d[i + 2]); }
  return [n, top];
}

test('도감 목록: 14칸, 못 찾은 것은 이름을 숨긴다', async () => {
  const t = setup(['turtle']);
  t.dex.open('sea');
  ok(t.dex.isOpen() && !t.root.hidden, '안 열림');
  eq(t.root.querySelectorAll('.cell').length, 14);
  eq([...t.root.querySelectorAll('.cell.found')].map(c => c.dataset.id), ['turtle']);
  ok(t.root.textContent.includes('바다 생물 도감') && t.root.textContent.includes('1/14'), t.root.textContent);
  ok(!t.root.textContent.includes('완성'), '다 못 찾았는데 완성');
  ok(t.cell('turtle').textContent.includes('바다거북'));
  for (const id of DEX.sea.slice(1)) {
    const c = t.cell(id), label = c.getAttribute('aria-label');
    ok(c.textContent.includes('?') && c.textContent.includes(SPECIES[id].area), `${id}: 물음표·구역 ${c.textContent}`);
    ok(!t.root.textContent.includes(SPECIES[id].name) && !label.includes(SPECIES[id].name), `${id}: 이름이 보임`);
  }
  // 못 찾은 칸은 같은 그림을 검게 칠한 그림자
  await waitFor(() => ink(t.cell('manta').querySelector('canvas'))[0] > 50, 5000, '그림자가 안 그려짐');
  ok(ink(t.cell('manta').querySelector('canvas'))[1] < 40, '그림자가 검지 않음');
  ok(ink(t.cell('turtle').querySelector('canvas'))[1] > 120, '찾은 생물이 어두움');
  t.end();
});

test('도감 목록: 14종을 다 찾으면 제목에 완성 표시', () => {
  const t = setup(DEX.sea);
  t.dex.open();
  eq(t.root.querySelectorAll('.cell.found').length, 14);
  const head = t.root.querySelector('.head').textContent;
  ok(head.includes('14/14') && head.includes('완성'), head);
  t.end();
});

test('카드: 이름·바다 깊이·신기한 점·다시 듣기, 닫으면 대사가 멈춘다', async () => {
  const t = setup(['turtle', 'giantsquid']);
  t.dex.open();
  await sleep(LATER);
  t.cell('giantsquid').click();
  const card = t.root.querySelector('.dcard');
  ok(card, '카드가 안 열림');
  for (const s of ['대왕오징어', '깊은 바다', '깊은 해구', SPECIES.giantsquid.fact, '다시 듣기']) ok(card.textContent.includes(s), `${s} 없음: ${card.textContent}`);
  await waitFor(() => t.lines().includes(LINES['dex.giantsquid']), 1000, '설명을 안 읽음');
  await waitFor(() => !busy(), 2000);
  await sleep(LATER);
  card.querySelector('.again').click();
  await waitFor(() => t.lines().filter(x => x === LINES['dex.giantsquid']).length === 2, 1000, '다시 안 읽음');
  ok(busy());
  await sleep(LATER);
  card.querySelector('.again').click();
  await waitFor(() => busy(), 500);
  t.root.querySelector('.exit').click();   // 읽는 중에 목록으로
  ok(!busy(), '닫았는데 계속 말함');
  ok(!t.root.querySelector('.dcard') && t.dex.isOpen() && t.root.querySelectorAll('.cell').length === 14, '목록으로 안 돌아옴');
  await sleep(LATER);
  t.cell('turtle').click();
  ok(t.root.querySelector('.dcard').textContent.includes('얕은 바다'));
  await waitFor(() => busy(), 500);
  t.dex.close();
  ok(!busy() && !t.dex.isOpen() && t.root.hidden, '도감을 닫았는데 말하거나 열려 있음');
  t.end();
});

test('카드 그림은 계속 움직인다', async () => {
  const t = setup(['octopus']);
  t.dex.open();
  await sleep(LATER);
  t.cell('octopus').click();
  const cv = t.root.querySelector('.dcard canvas');
  cv.style.cssText = 'width:300px;height:200px';   // 여기에는 style.css가 없다
  const shot = () => cv.toDataURL();
  await sleep(300);
  const a = shot(); await sleep(200);
  const b = shot(); await sleep(200);
  ok(a.length > 5000 && a !== b && b !== shot(), '그림이 멈춰 있음');
  t.end();
});

test('못 찾은 칸을 누르면 카드가 열리지 않는다', async () => {
  const t = setup(['turtle']);
  t.dex.open();
  await sleep(LATER);
  t.cell('manta').click();
  await sleep(50);
  ok(!t.root.querySelector('.dcard') && !busy(), '못 찾은 생물의 카드가 열림');
  t.end();
});

test('열기: 닫힐 때 약속이 끝나고 노바가 제자리로, 연달아 두 번 눌러도 바로 닫히지 않는다', async () => {
  const t = setup(['turtle']);
  let closed = false;
  t.dex.open().then(() => { closed = true; });
  ok(t.root.querySelector('#nova'), '노바가 도감 위로 안 옴');
  t.root.querySelector('.exit').click();   // 도감 버튼을 두 번 톡
  await sleep(0);
  ok(t.dex.isOpen() && !closed, '두 번 톡에 닫힘');
  await sleep(LATER);
  t.root.querySelector('.exit').click();
  await sleep(0);
  ok(closed && t.root.hidden, '안 닫힘');
  eq([...t.box.querySelector('.home').children].map(e => e.id || e.className), ['a', 'nova', 'b']);
  t.end();
});

test('노바가 말하던 중: 그 말을 끝까지 하고 나서 카드를 읽는다, 기다리다 닫으면 카드만 취소', async () => {
  const t = setup(['turtle', 'manta', 'clownfish']);
  _setTimeScale(0.2);   // 카드를 누를 때까지 말하고 있게
  let told = null;
  say('dex.turtle').then(v => { told = v; });
  const second = say('dex.manta');
  await waitFor(() => t.said.length === 1, 1000);
  t.dex.open();
  await sleep(LATER);
  t.cell('clownfish').click();
  await waitFor(() => t.lines().includes(LINES['dex.clownfish']), 3000, '카드를 안 읽음');
  eq(t.lines(), ['turtle', 'manta', 'clownfish'].map(k => LINES[`dex.${k}`]), '대사 순서');
  eq([told, await second], [true, true], '하던 말이 끊김');
  for (const i of [0, 1]) ok(t.said[i + 1][1] - t.said[i][1] >= t.said[i][0].length * 120 * 0.2 - 5, '대사가 겹침');
  t.dex.close();
  // 기다리는 중에 닫기
  t.said.length = 0;
  const p = say('dex.turtle');
  await waitFor(() => t.said.length === 1, 1000);
  t.dex.open();
  await sleep(LATER);
  t.cell('clownfish').click();
  t.dex.close();
  eq(await p, true, '도감을 닫았더니 하던 말이 끊김');
  await sleep(300);
  eq(t.lines(), [LINES['dex.turtle']], '닫은 카드를 읽음');
  t.end();
});

test('방금 찍은 생물의 카드: 이미 나오는 대사는 다시 말하지 않고 카드 글만 강조한다', async () => {
  const t = setup(['turtle', 'manta']), on = c => t.root.classList.contains(c), times = k => t.lines().filter(x => x === LINES[k]).length;
  _setTimeScale(0.3);
  let told = null;
  say('dex.turtle').then(v => { told = v; });
  t.dex.open();
  await sleep(LATER);
  t.cell('turtle').click();
  await sleep(20);
  ok(busy() && on('telling'), '나오는 대사인데 카드 글이 강조되지 않음');
  await waitFor(() => !busy(), 3000);
  await sleep(200);
  eq([told, times('dex.turtle'), on('telling')], [true, 1, false], '끝까지 말함, 나온 횟수, 강조');
  t.root.querySelector('.again').click();   // 다시 듣기는 다시 읽는다
  await waitFor(() => times('dex.turtle') === 2, 1000, '다시 안 읽음');
  t.root.querySelector('.exit').click();
  await sleep(LATER);
  t.cell('turtle').click();                 // 끝난 뒤 새로 열면 읽는다
  await waitFor(() => times('dex.turtle') === 3, 1000, '끝난 뒤 연 카드를 안 읽음');
  t.end();
});

test('이미 나오는 대사를 따라가는 중 [다시 듣기]: 그 대사가 끝날 때까지 강조하고, 끝나면 처음부터 다시 읽는다', async () => {
  const t = setup(['turtle']), on = c => t.root.classList.contains(c), times = () => t.lines().filter(x => x === LINES['dex.turtle']).length;
  _setTimeScale(0.5);
  let told = null;
  say('dex.turtle').then(v => { told = v; });
  t.dex.open();
  await sleep(LATER);
  t.cell('turtle').click();
  await sleep(LATER);
  ok(on('telling') && told === null, '따라가는 중이어야 함');
  t.root.querySelector('.again').click();
  await sleep(0);
  while (told === null) { ok(on('telling') && !on('waiting'), '강조가 사라짐'); await sleep(10); }
  eq(told, true, '하던 말이 끊김');
  await waitFor(() => times() === 2, 1000, '다시 안 읽음');
  ok(on('telling'), '다시 읽는데 강조가 없음');
  await waitFor(() => !busy(), 3000);
  await sleep(50);
  eq([times(), on('telling'), on('waiting')], [2, false, false]);
  t.end();
});

test('줄 서 있는 대사의 카드: 차례가 되면 강조하고, 카드를 닫아도 그 대사는 끊기지 않는다', async () => {
  const t = setup(['turtle', 'manta']), on = c => t.root.classList.contains(c);
  _setTimeScale(0.2);
  const first = say('dex.turtle'), p = say('dex.manta');
  t.dex.open();
  await sleep(LATER);
  t.cell('manta').click();
  await sleep(20);
  ok(on('waiting') && !on('telling'), '기다리는 표시가 없음');
  await first; await sleep(20);
  ok(on('telling') && !on('waiting'), '차례가 됐는데 강조가 없음');
  await sleep(LATER - 40);
  t.root.querySelector('.exit').click();
  ok(!on('telling') && busy(), '카드를 닫았더니 찍을 때 나온 설명이 끊김');
  eq(await p, true);
  await sleep(100);
  eq(t.lines(), [LINES['dex.turtle'], LINES['dex.manta']]);
  t.end();
});

test('다시 듣기: 앞 대사를 기다리는 동안 표시가 있고, 닫으면 사라진다', async () => {
  const t = setup(['clownfish']), on = c => t.root.classList.contains(c);
  _setTimeScale(0.4);
  const p = say('dex.turtle');
  t.dex.open();
  await sleep(LATER);
  t.cell('clownfish').click();
  await sleep(LATER);
  t.root.querySelector('.again').click();
  await sleep(20);
  ok(on('waiting') && !on('telling'), '기다리는 표시가 없음');
  t.dex.close();
  ok(!on('waiting'), '닫았는데 표시가 남음');
  eq(await p, true);
  t.end();
});

// ── 요리 탭 ──
const tab = (t, id) => t.root.querySelector(`[role="tab"][data-tab="${id}"]`);

test('요리 탭: 12칸, 못 만든 것은 그림자와 ?만', async () => {
  const t = setup(['turtle', 'dish-kimchi']);
  t.dex.open('kitchen');
  eq(t.root.getAttribute('aria-label'), '요리 도감');
  eq([...t.root.querySelectorAll('[role="tab"]')].map(b => [b.textContent.trim(), b.getAttribute('aria-selected')]), [['바다 생물', 'false'], ['요리', 'true'], ['우표', 'false']]);
  eq(t.root.querySelectorAll('.cell').length, 12);
  eq([...t.root.querySelectorAll('.cell')].map(c => c.dataset.id), DEX.kitchen);
  eq([...t.root.querySelectorAll('.cell.found')].map(c => c.dataset.id), ['dish-kimchi']);
  const head = t.root.querySelector('.head').textContent;
  ok(head.includes('요리 도감') && head.includes('1/12') && !head.includes('완성'), head);
  ok(t.cell('dish-kimchi').textContent.includes('김치전'));
  for (const id of DEX.kitchen.filter(x => x !== 'dish-kimchi')) {
    const c = t.cell(id), d = DISHES[id], label = c.getAttribute('aria-label');
    eq([c.textContent.trim(), !!c.querySelector('.nm'), label.includes(d.name)], ['?', false, false], id);
  }
  await waitFor(() => ink(t.cell('dish-pajeon').querySelector('canvas'))[0] > 50, 5000, '그림자가 안 그려짐');
  ok(ink(t.cell('dish-pajeon').querySelector('canvas'))[1] < 60, '그림자가 검지 않음');
  ok(ink(t.cell('dish-kimchi').querySelector('canvas'))[1] > 150, '만든 음식이 어두움');
  await sleep(LATER);
  t.cell('dish-pizza').click();
  await sleep(50);
  ok(!t.root.querySelector('.dcard') && !busy(), '못 만든 음식의 카드가 열림');
  t.end();
});

test('음식 카드: 이름·한 줄·다시 듣기, 김이 오르는 그림이 움직인다', async () => {
  const t = setup(['dish-pizza']);
  t.dex.open('kitchen');
  await sleep(LATER);
  t.cell('dish-pizza').click();
  const card = t.root.querySelector('.dcard');
  ok(card, '카드가 안 열림');
  for (const s of ['치즈 피자', DISHES['dish-pizza'].fact, '다시 듣기']) ok(card.textContent.includes(s), `${s} 없음: ${card.textContent}`);
  // 재료 있는 곳 대신 재료들과 기구의 그림
  const { foods, tool } = DISHES['dish-pizza'], pics = [...card.querySelectorAll('.tags img')].map(i => i.getAttribute('src'));
  eq(pics, [...foods.map(f => FOODS[f].img), TOOLS[tool].img]);
  eq(card.querySelector('.tags [role="img"]').getAttribute('aria-label'), '재료는 반죽, 토마토, 치즈, 기구는 오븐');
  ok(!card.textContent.includes('undefined') && !card.querySelector('.tags .area'), card.textContent);
  await waitFor(() => t.lines().includes(LINES['dex.dish-pizza']), 1000, '설명을 안 읽음');
  const cv = card.querySelector('canvas');
  cv.style.cssText = 'width:300px;height:200px';
  await sleep(500);
  const a = cv.toDataURL(); await sleep(200);
  ok(a.length > 5000 && a !== cv.toDataURL(), '그림이 멈춰 있음');
  t.end();
});

test('음식 카드: 만지면 통 튀고, 다 튀면 제자리로', async () => {
  let next = null, ts = 1000;
  const t = setup(['dish-pizza'], cb => { next = cb; });   // 프레임을 손으로 넘겨 같은 때의 그림끼리 견준다
  t.dex.open('kitchen');
  await waitFor(() => ink(t.cell('dish-pizza').querySelector('canvas'))[0] > 50, 5000, '음식 그림이 안 옴');
  // 카드를 새로 열어 frames번 넘긴(한 번에 0.05초) 그림. tap: 첫 프레임 뒤에 만진다
  const shot = async (frames, tap) => {
    await sleep(LATER);
    t.cell('dish-pizza').click();
    const card = t.root.querySelector('.dcard'), cv = card.querySelector('canvas');
    cv.style.cssText = 'width:300px;height:200px';
    for (let i = 0; i <= frames; i++) {
      next(ts += 50);
      if (tap && i === 0) card.querySelector('.tank').click();
    }
    const url = cv.toDataURL();
    await sleep(LATER);
    card.querySelector('.exit').click();
    return url;
  };
  await shot(4);   // 첫 번째는 딱 맞는 크기 사본을 만드느라 다를 수 있다
  const still = await shot(4);
  ok(still === await shot(4), '안 만졌는데 같은 때의 그림이 다름');
  ok(still !== await shot(4, true), '만졌는데 안 튐');
  ok(await shot(20) === await shot(20, true), '다 튄 뒤에 제자리가 아님');
  t.end();
});

test('카드를 읽다가 목록으로 나오면 대사가 멈추고, 탭을 바꾸면 목록·제목·개수가 바뀐다', async () => {
  const t = setup(['turtle', 'dish-pajeon']);
  t.dex.open('sea');
  await sleep(LATER);
  t.cell('turtle').click();
  await waitFor(() => busy(), 500);
  await sleep(LATER);
  t.root.querySelector('.exit').click();
  ok(!busy(), '목록으로 나왔는데 계속 말함');
  await sleep(LATER);
  tab(t, 'kitchen').click();
  ok(!busy(), '목록으로 나와 탭을 바꿨는데 계속 말함');
  eq([t.root.getAttribute('aria-label'), t.root.querySelectorAll('.cell').length, tab(t, 'kitchen').getAttribute('aria-selected')], ['요리 도감', 12, 'true']);
  await sleep(LATER);
  tab(t, 'sea').click();
  eq([t.root.getAttribute('aria-label'), t.root.querySelectorAll('.cell').length], ['바다 생물 도감', 14]);
  ok(t.root.querySelector('.head').textContent.includes('1/14'));
  t.end();
});

test('도감 없는 곳에서 열면 바다 생물부터', () => {
  const t = setup([]);
  t.dex.open('mars');
  eq([t.dex.isOpen(), t.root.getAttribute('aria-label')], [true, '바다 생물 도감']);
  t.end();
});

// ── 우표 탭 ── (대사 dex.stamp-*·dex.all.town은 나중에 녹음해 넣는다. 없어도 통과해야 한다)
test('우표 탭: 12칸, 못 받은 것은 빈 테두리와 ?와 구역 이름, 이름은 숨김', async () => {
  const t = setup(['turtle', 'stamp-bakery', 'stamp-duck']);
  t.dex.open('town');
  eq([t.root.getAttribute('aria-label'), tab(t, 'town')?.getAttribute('aria-selected')], ['우표 모음', 'true']);
  eq([...t.root.querySelectorAll('.cell')].map(c => c.dataset.id), STAMP_IDS);
  eq([...t.root.querySelectorAll('.cell.found')].map(c => c.dataset.id), ['stamp-bakery', 'stamp-duck']);
  const head = t.root.querySelector('.head').textContent;
  ok(head.includes('우표 모음') && head.includes('2/12') && !head.includes('완성'), head);
  ok(t.cell('stamp-bakery').textContent.includes('빵집'));
  for (const id of STAMP_IDS.filter(x => !['stamp-bakery', 'stamp-duck'].includes(x))) {
    const c = t.cell(id), s = STAMPS[id], label = c.getAttribute('aria-label');
    ok(c.textContent.includes('?') && c.textContent.includes(s.area), `${id}: 물음표·구역 ${c.textContent}`);
    ok(!c.textContent.includes(s.name) && !label.includes(s.name), `${id}: 이름이 보임`);
  }
  // 그림에 쓰인 색 수: 빈 테두리는 몇 가지, 받은 우표는 많다
  const hues = id => {
    const cv = t.cell(id).querySelector('canvas'), set = new Set();
    if (!cv.width || !cv.height) return 0;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) set.add((d[i] >> 4 << 8) | (d[i + 1] >> 4 << 4) | (d[i + 2] >> 4));
    return set.size;
  };
  await waitFor(() => hues('stamp-bakery') > 150, 5000, '받은 우표가 안 그려짐');
  ok(ink(t.cell('stamp-fire').querySelector('canvas'))[0] > 50 && hues('stamp-fire') < 60, `빈 테두리의 색 ${hues('stamp-fire')}`);
  await sleep(LATER);
  t.cell('stamp-fire').click();
  await sleep(50);
  ok(!t.root.querySelector('.dcard') && !busy(), '못 받은 우표의 카드가 열림');
  t.end();
});

test('우표 카드: 이름·신기한 점·구역·다시 듣기, 대사가 없으면 글자만 보이고 있으면 읽는다', async () => {
  const id = 'stamp-library', k = `dex.${id}`, was = LINES[k], t = setup([id]);
  try {
    delete LINES[k];
    t.dex.open('town');
    await sleep(LATER);
    t.cell(id).click();
    const card = t.root.querySelector('.dcard');
    for (const s of ['도서관', STAMPS[id].fact, '언덕 옥상', '다시 듣기']) ok(card.textContent.includes(s), `${s} 없음: ${card.textContent}`);
    await sleep(LATER);
    card.querySelector('.again').click();
    await sleep(50);
    ok(!busy() && !t.lines().length && !t.root.classList.contains('waiting') && !t.root.classList.contains('telling'), '없는 대사인데 말하거나 기다림');
    LINES[k] = was || STAMPS[id].fact;
    card.querySelector('.again').click();
    await waitFor(() => t.lines().includes(LINES[k]), 1000, '설명을 안 읽음');
  } finally { t.end(); if (was) LINES[k] = was; else delete LINES[k]; }
});

test('우표를 만지면 기울어진다', async () => {
  let next = null, ts = 1000;
  const id = 'stamp-bakery', t = setup([id], cb => { next = cb; });   // 프레임을 손으로 넘긴다
  t.dex.open('town');
  await waitFor(() => ink(t.cell(id).querySelector('canvas'))[0] > 5000, 5000, '우표 그림이 안 옴');
  const shot = async (frames, tap) => {
    await sleep(LATER);
    t.cell(id).click();
    const card = t.root.querySelector('.dcard'), cv = card.querySelector('canvas');
    cv.style.cssText = 'width:300px;height:300px';
    for (let i = 0; i <= frames; i++) { next(ts += 50); if (tap && i === 0) card.querySelector('.tank').click(); }
    const lean = slope(cv);
    await sleep(LATER);
    card.querySelector('.exit').click();
    return lean;
  };
  // 우표 왼쪽 옆선이 기운 정도(똑바로면 0): 줄마다 처음 나오는 크림색 종이의 x를 직선으로 맞춘다
  const slope = cv => {
    const { width: w, height: h } = cv, d = cv.getContext('2d').getImageData(0, 0, w, h).data, pts = [];
    for (let y = Math.round(h * 0.3); y < h * 0.7; y++) for (let x = 0; x < w / 2; x++) {
      const i = (y * w + x) * 4;
      if (d[i] > 240 && d[i + 1] > 230 && d[i + 2] > 200) { pts.push([x, y]); break; }
    }
    ok(pts.length > h * 0.35, `우표 옆선을 못 찾음 ${pts.length}`);
    const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    return pts.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0) / pts.reduce((a, [, y]) => a + (y - my) ** 2, 0);
  };
  const still = await shot(4), tapped = await shot(4, true), later = await shot(30, true);
  ok(Math.abs(still) < 0.05, `안 만졌는데 기움 ${still}`);
  ok(Math.abs(tapped) > 0.12, `만졌는데 안 기움 ${tapped}`);
  ok(Math.abs(later) < 0.05, `다 흔들린 뒤에도 기움 ${later}`);
  t.end();
});

test('drawStamp: 열두 장이 저마다 다르고, 한 번 그린 우표는 다시 그리지 않으며, 담아 둔 것은 늘지 않는다', async () => {
  const art = await loadStampArt(), cv = document.createElement('canvas');
  cv.width = cv.height = 200;
  const ctx = cv.getContext('2d'), draw = (id, w, o) => { ctx.clearRect(0, 0, 200, 200); drawStamp(ctx, id, 100, 100, w, { art, on: true, ...o }); return cv.toDataURL(); };
  eq(new Set(STAMP_IDS.map(id => draw(id, 150))).size, 12, '서로 다른 우표');
  ok(STAMP_H > 1, '우표는 세로로 조금 길다');
  const flat = draw('stamp-vet', 150), { made } = _stampCache();
  ok(flat !== draw('stamp-vet', 150, { tilt: 0.2 }), 'tilt가 안 먹음');
  ok(flat !== draw('stamp-vet', 150, { now: 0.3 }), 'now가 안 먹음');
  for (let i = 0; i < 30; i++) draw('stamp-vet', 148 + i % 3, { tilt: i / 100, now: i / 60 });
  eq(_stampCache().made, made, '프레임마다 새로 그림');
  for (const id of STAMP_IDS) for (const w of [60, 150, 400, 800, 3000]) draw(id, w);
  ok(_stampCache().bytes <= 19e6, `담아 둔 우표 ${_stampCache().bytes}`);
  draw('stamp-none', 100);   // 없는 id도 깨지지 않는다
  for (const id of HOME_IDS) drawStamp(ctx, `stamp-${id}`, 100, 100, 100, { art: new Map(), on: true });   // 그림이 아직 없어도
});

test('우표 열두 장을 아이패드 칸 크기로 다시 칠해도 새로 만들지 않고, 도감을 닫으면 담아 둔 것을 비운다', async () => {
  const art = await loadStampArt(), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  // 1366×1024·화면 배율 2의 목록에서 우표 폭은 390점쯤. 넉넉히 430점까지. 그 사이에 카드(가장 큰 우표)를 봐도 남아 있다
  for (const w of [390, 430]) {
    const all = () => { for (const id of STAMP_IDS) drawStamp(ctx, id, 0, 0, w, { art, on: true, label: false, ask: false }); };
    all();
    drawStamp(ctx, 'stamp-cat', 0, 0, 1200, { art, on: true });
    const { made } = _stampCache();
    all();
    eq(_stampCache().made, made, `폭 ${w}: 다시 칠할 때 새로 만듦`);
  }
  const t = setup(['stamp-cat']);
  t.dex.open('town');
  t.dex.close();
  eq(_stampCache().bytes, 0, '닫은 뒤에 남은 그림');
  t.end();
});

// ── 랩·탐험에서 ──
let frame;
async function app(query, patch = {}, ready = w => w.__rl.world) {
  hush();
  localStorage.setItem(KEY, JSON.stringify({ ...fresh(), introSeen: true, ...patch }));
  frame?.remove();
  frame = document.createElement('iframe');
  frame.style.cssText = 'width:1366px;height:1024px;position:fixed;left:-3000px;top:0;border:0';
  frame.src = `index.html?test=1${query}&v=${Date.now()}`;
  document.body.append(frame);
  await waitFor(() => { const w = frame.contentWindow; return w && w.__rl && ready(w); }, 10000, '앱이 안 열림');
  await sleep(100);
  return frame.contentWindow;
}
const sea = patch => app('&world=sea&robot=core,screw,claw,lamp', patch);
const lab = async patch => { const w = await app('', patch, w => w.__rl.ready); w.document.querySelector('#start button').click(); return w; };
const touch = (w, el, type, id, p) => el.dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: p.x, clientY: p.y }));
const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const record = w => {
  const out = [];
  new w.MutationObserver(() => { const b = w.document.querySelector('#nova .bubble'), t = b && b.textContent; if (t && t !== out[out.length - 1]) out.push(t); })
    .observe(w.document.body, { childList: true, characterData: true, subtree: true });
  return out;
};

test('탐험 중 도감: 여는 동안 로봇·생물이 멈추고, 닫은 뒤 첫 프레임에 튀지 않는다', async () => {
  const w = await sea(), d = w.document, s = w.__rl.world.state, stick = d.querySelector('#world .stick'), c = center(stick);
  const where = () => w.__rl.world.life.list.map(k => [k.x, k.y, k.ph]);
  const x00 = s.x, key = (type, k) => w.dispatchEvent(new w.KeyboardEvent(type, { key: k }));
  touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  key('keydown', 'ArrowRight');
  await waitFor(() => s.x > x00 + 0.2 && w.__rl.sound().loops.length, 3000, '안 움직임');
  d.querySelector('#world .dexbtn').click();
  ok(w.__rl.dex.isOpen(), '도감이 안 열림');
  eq(w.__rl.sound().loops, [], '도감을 열었는데 스크루 소리가 남음');
  const x0 = s.x, y0 = s.y, l0 = where();
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y + 2 });
  key('keydown', 'ArrowRight');   // 누르고 있으면 되풀이해서 온다
  await sleep(500);
  eq([s.x, s.y], [x0, y0], '도감을 열었는데 로봇이 움직임');
  eq(where(), l0, '도감을 열었는데 생물이 움직임');
  eq(w.__rl.sound().loops, [], '멈춘 동안 고리 소리가 다시 남');
  w.__rl.dex.close();
  await sleep(40);
  ok(where().every(([x, y], i) => Math.hypot(x - l0[i][0], y - l0[i][1]) < 0.3), '생물이 튐');
  await sleep(460);
  eq([s.x, s.y], [x0, y0], '닫은 뒤 혼자 움직임');
  ok(JSON.stringify(where()) !== JSON.stringify(l0), '닫은 뒤 생물이 안 움직임');
  ok(!stick.classList.contains('on') && !stick.querySelector('.knob').style.transform, '조이스틱이 눌린 모양으로 남음');
  touch(w, stick, 'pointerdown', 2, c); touch(w, stick, 'pointermove', 2, { x: c.x + 90, y: c.y });   // 다시 잡으면 간다
  await waitFor(() => s.x > x0 + 0.1, 2000, '닫은 뒤 조종이 안 됨');
  touch(w, stick, 'pointerup', 2, c);
});

test('탐험 중 도감: 찍고 바로 열어도 설명을 끝까지 하고, 도감에 그 생물이 있다', async () => {
  const w = await sea(), out = record(w), c = w.__rl.world.life.list.find(k => k.species === 'seahorse'), s = w.__rl.world.state;
  s.x = c.x; s.y = c.y + 1;
  await waitFor(() => out.includes(LINES['dex.seahorse']), 2000);
  w.document.querySelector('#world .dexbtn').click();
  ok(w.document.querySelector('#dex .cell.found[data-id="seahorse"]'), '방금 찍은 생물이 없음');
  ok(w.document.querySelector('#dex #nova').classList.contains('talking'), '하던 말이 끊김');
  await waitFor(() => w.__rl.idle(), 3000);
  w.__rl.dex.close();
  await sleep(0);
  ok(w.document.querySelector('#world > #nova'), '노바가 탐험 화면으로 안 돌아옴');
});

test('탐험의 도감 버튼: 도감이 있는 지역에만, 미션 축하 중에는 안 열리고 [랩으로] 뒤에는 사라진다', async () => {
  let w = await app('&world=mars&robot=core,wheel,,claw');
  ok(!w.document.querySelector('#world .dexbtn'), '화성에 도감 버튼');
  w = await sea();
  w.__rl.world.fire([{ type: 'complete' }]);
  w.document.querySelector('#world .dexbtn').click();
  ok(!w.__rl.dex.isOpen(), '축하 중에 도감이 열림');
  w = await sea();
  w.document.querySelector('#world .back').click();
  ok(!w.document.querySelector('#world .dexbtn'), '도감 버튼이 남음');
});

test('랩의 [도감]: 열고 닫으면 랩 그대로, 새 파츠 소개는 도감을 닫은 뒤에', async () => {
  const w = await lab({ owned: [...fresh().owned, 'tough'] }), out = record(w), d = w.document;
  d.querySelector('#dexBtn').click();   // 인사하는 중에
  ok(w.__rl.dex.isOpen(), '도감이 안 열림');
  eq(d.querySelectorAll('#dex .cell').length, 14);
  await sleep(1200);
  ok(!out.includes(LINES['newpart.tough']) && !d.body.classList.contains('flowing'), '도감 뒤에서 새 파츠를 소개함');
  w.__rl.dex.close();
  await waitFor(() => out.includes(LINES['newpart.tough']), 3000, '닫은 뒤 새 파츠 소개가 없음');
  ok(!d.querySelector('#lab').hidden && d.querySelector('#lab #nova'), '랩이 아님');
});

// 도감의 [닫기]를 두 번 톡톡 누르면 두 번째 톡은 밑에 있던 단추에 떨어진다
test('탐험: 도감 [닫기]를 두 번 톡톡 눌러도 밑의 [랩으로]가 눌리지 않는다', async () => {
  const w = await sea(), d = w.document;
  d.querySelector('#world .dexbtn').click();
  await sleep(LATER);
  d.querySelector('#dex .exit').click();
  ok(!w.__rl.dex.isOpen(), '도감이 안 닫힘');
  await sleep(150);
  d.querySelector('#world .back').click();
  await sleep(100);
  eq(w.__rl.screen(), 'world', '두 번째 톡에 탐험에서 나가짐');
  await sleep(LATER);
  d.querySelector('#world .back').click();
  await waitFor(() => w.__rl.screen() === 'lab', 3000, '조금 뒤에도 [랩으로]가 안 됨');
});

test('랩: 도감 [닫기]를 두 번 톡톡 눌러도 밑의 🏠 게임방이 눌리지 않는다', async () => {
  const w = await lab(), d = w.document;
  let went = 0;
  d.querySelector('#home').addEventListener('click', e => { if (!e.defaultPrevented) went++; e.preventDefault(); });   // 정말로 나가지는 않게
  d.querySelector('#dexBtn').click();
  await sleep(LATER);
  d.querySelector('#dex .exit').click();
  await sleep(150);
  d.querySelector('#home').click();
  eq(went, 0, '두 번째 톡에 게임방으로 나가짐');
  await sleep(LATER);
  d.querySelector('#home').click();
  eq(went, 1, '조금 뒤에도 🏠가 안 됨');
});

test('카드를 읽는 동안에도 다 읽은 뒤에도 노바 말풍선이 카드를 가리지 않는다', async () => {
  const w = await lab({ dex: ['turtle'] }), d = w.document, seen = () => w.getComputedStyle(d.querySelector('#nova .bubble')).display !== 'none';
  await waitFor(() => w.__rl.idle(), 3000);
  d.querySelector('#dexBtn').click();
  await sleep(LATER);
  d.querySelector('#dex .cell[data-id="turtle"]').click();
  await waitFor(() => d.querySelector('#dex.telling'), 1000, '안 읽음');
  ok(!seen(), '읽는 동안 말풍선이 보임');
  await waitFor(() => !d.querySelector('#dex.telling'), 2000);
  ok(!seen(), '다 읽은 뒤 말풍선이 보임');
});

const eatery = patch => app('&world=kitchen&robot=core,wheel,claw,flipper', patch);
const label = w => w.document.querySelector('#dex').getAttribute('aria-label');

test('식당·심해에서는 그 지역 탭부터, 랩에서는 가장 최근에 찾은 것의 탭(없으면 바다 생물)', async () => {
  let w = await eatery();
  w.document.querySelector('#world .dexbtn').click();
  eq(label(w), '요리 도감', '식당');
  w.__rl.dex.close();
  w = await sea({ dex: ['turtle', 'dish-pajeon'] });
  w.document.querySelector('#world .dexbtn').click();
  eq(label(w), '바다 생물 도감', '심해');
  w.__rl.dex.close();
  // 랩: 마지막으로 도감에 넣은 쪽(아무것도 없으면 바다 생물)
  for (const [dex, want] of [[[], '바다 생물 도감'], [['turtle', 'dish-pajeon'], '요리 도감'], [['dish-pajeon', 'turtle'], '바다 생물 도감']]) {
    w = await lab({ dex });
    w.document.querySelector('#dexBtn').click();
    eq(label(w), want, `랩 ${dex}`);
    w.__rl.dex.close();
  }
});

test('열두 가지를 다 모으면 dex.all.kitchen을 한 번만', async () => {
  const w = await eatery({ dex: DEX.kitchen.slice(0, 10) }), out = record(w), all = () => out.filter(t => t === LINES['dex.all.kitchen']).length;
  const serve = dish => w.__rl.world.fire([{ type: 'dish', dish }]);
  await waitFor(() => w.__rl.idle(), 5000);
  serve(DEX.kitchen[10]);
  await waitFor(() => w.__rl.idle(), 5000);
  eq(all(), 0, '열한 가지에 축하');
  serve(DEX.kitchen[11]);
  await waitFor(() => w.__rl.getProgress().seen.includes('dex.all.kitchen'), 5000, '축하를 안 하거나 기억 안 함');
  ok(out.indexOf(LINES['dex.all.kitchen']) > out.indexOf(LINES[`dex.${DEX.kitchen[11]}`]), '설명보다 먼저 축하');
  serve(DEX.kitchen[11]);
  await sleep(300);
  await waitFor(() => w.__rl.idle(), 5000);
  eq(all(), 1);
  ok(!out.includes(LINES['dex.all']), '바다 생물 축하가 나옴');
});

test('마을에서 열면 우표부터, 랩에서는 마지막에 모은 쪽부터', async () => {
  let w = await app('&world=town&robot=core,wheel,claw,flipper', { dex: ['turtle'] });
  w.document.querySelector('#world .dexbtn').click();
  eq(label(w), '우표 모음', '마을');
  w.__rl.dex.close();
  for (const [dex, want] of [[['turtle', 'dish-pajeon', 'stamp-duck'], '우표 모음'], [['stamp-duck', 'dish-pajeon'], '요리 도감'], [['stamp-duck', 'turtle'], '바다 생물 도감']]) {
    w = await lab({ dex });
    w.document.querySelector('#dexBtn').click();
    eq(label(w), want, `랩 ${dex}`);
    w.__rl.dex.close();
  }
});

test('열두 장을 다 모으면 dex.all.town을 한 번만', async () => {
  const w = await app('&world=town&robot=core,wheel,claw,flipper', { dex: STAMP_IDS.slice(0, 10) }), out = record(w), lines = (await w.eval(`import('${new URL('nova.js', w.location.href)}')`)).LINES;
  lines['dex.all.town'] ||= '우표를 모두 모으셨습니다!';   // 아직 녹음하지 않은 대사
  for (const id of STAMP_IDS) lines[`dex.${id}`] ||= STAMPS[id].fact;
  const all = () => out.filter(t => t === lines['dex.all.town']).length;
  const got = species => w.__rl.world.fire([{ type: 'photo', species, first: true }]);   // 도감에 새로 넣는 길(사진·음식·우표가 같다)
  await waitFor(() => w.__rl.idle(), 5000);
  got(STAMP_IDS[10]);
  await waitFor(() => w.__rl.idle(), 5000);
  eq(all(), 0, '열한 장에 축하');
  got(STAMP_IDS[11]);
  await waitFor(() => w.__rl.getProgress().seen.includes('dex.all.town'), 5000, '축하를 안 하거나 기억 안 함');
  got(STAMP_IDS[11]);
  await sleep(300);
  await waitFor(() => w.__rl.idle(), 5000);
  eq(all(), 1);
  ok(!out.includes(LINES['dex.all']), '바다 생물 축하가 나옴');
});

test('지역 축하 대사가 없으면 바다 생물 축하를 대신 말하지 않고, 들은 것으로 저장하지도 않는다', async () => {
  const w = await app('&world=town&robot=core,wheel,claw,flipper', { dex: STAMP_IDS.slice(0, 11) }), out = record(w), lines = (await w.eval(`import('${new URL('nova.js', w.location.href)}')`)).LINES;
  delete lines['dex.all.town'];   // 이 iframe 안에서만
  await waitFor(() => w.__rl.idle(), 5000);
  w.__rl.world.fire([{ type: 'photo', species: STAMP_IDS[11], first: true }]);
  await waitFor(() => w.__rl.getProgress().dex.length === 12, 3000);
  await sleep(300);
  await waitFor(() => w.__rl.idle(), 5000);
  ok(!out.includes(LINES['dex.all']), '바다 생물 축하가 나옴');
  ok(!w.__rl.getProgress().seen.some(k => k.startsWith('dex.all')), '안 한 말을 들은 것으로 저장');
});

test('아주 늦게 온 우표 그림: 기다리기를 그만둔 뒤에 와도 칸을 다시 칠하고, 닫은 뒤에는 칠하지 않는다', async () => {
  for (const shut of [false, true]) {
    const w = await lab({ dex: ['stamp-bakery'] }), d = w.document, held = [];
    const { _stampCache: cache } = await w.eval(`import('${new URL('stampart.js', w.location.href)}')`);
    await waitFor(() => w.__rl.idle(), 5000);
    // 빵집 건물 그림만 붙잡아 둔다
    const Real = w.Image;
    w.Image = function () {
      const img = new Real(), src = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, 'src');
      Object.defineProperty(img, 'src', { get: () => src.get.call(img), set: v => { const go = () => src.set.call(img, v); if (/town\/bakery/.test(v)) held.push(go); else go(); } });
      return img;
    };
    w.__rl.stall(300);
    d.querySelector('#dexBtn').click();
    const pic = () => { const cv = d.querySelector('#dex .cell[data-id="stamp-bakery"] canvas'); return cv.width && ink(cv)[0] > 5000 ? cv.toDataURL() : ''; };
    await waitFor(pic, 8000, '그림을 포기한 뒤에도 칸이 비어 있음');
    eq(held.length, 1, '붙잡은 그림');
    const before = pic();
    if (shut) w.__rl.dex.close();
    const { made } = cache();
    held[0]();
    if (shut) { await sleep(600); eq(cache().made, made, '닫은 뒤에 칠함'); }
    else await waitFor(() => pic() !== before, 5000, '늦게 온 그림이 칸에 안 나옴');
  }
});

test('랩: 도감 그림을 미리 불러와 둔다', async () => {
  const w = await lab(), srcs = DEX.sea.map(id => SPECIES[id].img);
  const got = () => { const all = w.performance.getEntriesByType('resource').map(r => r.name); return srcs.filter(x => all.some(n => n.includes(x))).length; };
  await waitFor(() => got() === srcs.length, 5000, `도감을 열기 전에 온 그림 ${got()}/${srcs.length}`);
});

// 첫 안내
const steps = ['intro.1', 'intro.2', 'intro.3'].map(k => LINES[k]);
const reopened = async p => { const w = await app('', p, w => w.__rl.ready), out = record(w); w.document.querySelector('#start button').click(); return [w, out]; };

test('랩: 첫 안내 중에 도감을 열면 안내가 쉬고, 닫으면 그 자리부터 이어서 한다', async () => {
  const [w, out] = await reopened({ introSeen: false }), d = w.document;
  await waitFor(() => out.includes(steps[1]), 4000, '안내가 없음');
  d.querySelector('#dexBtn').click();
  await sleep(100);
  ok(w.__rl.dex.isOpen() && !d.querySelector('.hint') && !d.querySelector('#nova').classList.contains('talking'), '안내가 안 쉼');
  ok(!w.__rl.getProgress().introSeen, '다 듣지 않았는데 본 것으로 저장');
  await sleep(LATER);
  ok(!d.querySelector('.hint') && !out.includes(steps[2]), '도감 뒤에서 안내가 나옴');
  d.querySelector('#dex .exit').click();
  await waitFor(() => d.querySelector('.hint'), 1000, '닫은 뒤 손가락이 안 나옴');
  eq(d.querySelector('#lab #nova .bubble').textContent, steps[1], '끊긴 안내부터 다시 하지 않음');
  await waitFor(() => w.__rl.idle(), 4000);
  eq(out.filter(x => steps.includes(x)), steps, '이어지는 순서');
  ok(w.__rl.getProgress().introSeen, '다 들었는데 저장 안 됨');
});

test('랩: 첫 인사 중에 도감을 열면 인사는 끝까지, 안내는 닫은 뒤에', async () => {
  const [w, out] = await reopened({ introSeen: false }), d = w.document;
  await waitFor(() => out.includes(LINES.hello), 2000);
  d.querySelector('#dexBtn').click();
  ok(d.querySelector('#nova').classList.contains('talking'), '인사가 끊김');
  await sleep(1000);
  ok(!out.includes(steps[0]) && !d.querySelector('.hint') && !w.__rl.getProgress().introSeen, '도감 뒤에서 안내가 나오거나 본 것으로 저장');
  w.__rl.dex.close();
  await waitFor(() => w.__rl.idle() && w.__rl.getProgress().introSeen, 5000, '남은 안내를 안 함');
  eq(out.filter(x => steps.includes(x)), steps);
});

test('랩: 첫 안내가 지도 단추로 끊기면 다음에 남은 것만 이어 하고, 다 들으면 다시 안 나온다', async () => {
  let [w, out] = await reopened({ introSeen: false });
  await waitFor(() => out.includes(steps[1]), 4000);
  w.document.querySelector('.rg[data-region="mars"]').click();
  await sleep(50);
  const p = w.__rl.getProgress();
  ok(!p.introSeen && !w.document.querySelector('.hint'), '끊겼는데 본 것으로 저장하거나 손가락이 남음');
  [w, out] = await reopened(p);
  await waitFor(() => w.__rl.idle() && w.__rl.getProgress().introSeen, 5000, '남은 안내를 안 함');
  eq(out.filter(x => [LINES.hello, LINES['hello.back'], ...steps].includes(x)), [LINES['hello.back'], steps[1], steps[2]]);
  [w, out] = await reopened(w.__rl.getProgress());
  await waitFor(() => out.includes(LINES['hello.back']) && w.__rl.idle(), 3000);
  ok(!out.some(x => steps.includes(x)), '다 들었는데 또 나옴');
  frame.remove();
});
