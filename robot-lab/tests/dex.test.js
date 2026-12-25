// 바다 생물 도감 테스트: 도감 창(dex.js)은 이 문서에서 바로, 랩·탐험에서 여는 것은 index.html?test=1 iframe으로 확인한다.
import { test, eq, ok } from './harness.js';
import { createDex } from '../dex.js';
import { DEX, SPECIES } from '../creatures.js';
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
function setup(found) {
  hush();
  _setTimeScale(0.05);
  for (const id of ['nova', 'dex']) document.getElementById(id)?.remove();
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-3000px;top:0;width:1000px;height:800px';
  box.innerHTML = '<div class="home"><i class="a"></i><div id="nova"><div class="orb"></div><div class="bubble"></div></div><i class="b"></i></div><div id="dex" hidden></div>';
  document.body.append(box);
  const root = box.querySelector('#dex'), bubble = box.querySelector('.bubble'), said = [];
  new MutationObserver(() => { if (bubble.textContent) said.push([bubble.textContent, performance.now()]); }).observe(bubble, { childList: true });
  const dex = createDex(root, { getProgress: () => ({ dex: found }), nextFrame: cb => setTimeout(() => cb(performance.now()), 16) });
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

test('랩: 첫 안내 중에 도감을 열면 안내가 멈추고 손가락이 사라진다', async () => {
  const w = await lab({ introSeen: false }), d = w.document;
  await waitFor(() => d.querySelector('.hint'), 4000, '안내가 없음');
  d.querySelector('#dexBtn').click();
  await sleep(100);
  ok(w.__rl.dex.isOpen() && !d.querySelector('.hint'), '손가락이 남음');
  ok(w.__rl.getProgress().introSeen);
  frame.remove();
});
