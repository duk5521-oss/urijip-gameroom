// 화면 테스트: index.html?test=1 을 iframe(아이패드 가로 1366×1024)으로 열어 랩 조립을 확인한다.
import { test, eq, ok } from './harness.js';
import { fresh } from '../storage.js';
import { spill } from './layoutcheck.js';
import { START_PARTS } from '../parts.js';

const KEY = 'robot-lab-progress-v1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let frame;

// robot을 주면 그 로봇으로 저장해 두고 연다. 첫 안내는 본 것으로 하고(intro: true면 처음 켠 것처럼),
// [랩 불 켜기]를 누르고(start: false면 안 누름) 인사가 끝나 조용해질 때까지 기다린다. patch: 저장에 덮어쓸 값
async function open(robot, { intro = false, start = true, patch = {}, size, lock } = {}) {
  const p = { ...fresh(), ...patch };
  if (robot) p.robot = robot;
  p.introSeen = !intro;
  localStorage.setItem(KEY, JSON.stringify(p));
  const w = await reopen({ start: start && !intro, size, lock });
  if (start && !intro) await waitFor(() => w.__rl.idle(), 4000, '인사가 안 끝남');
  return w;
}
// 저장은 그대로 두고 앱을 다시 연다. start면 [랩 불 켜기]를 누른다
async function reopen({ start = true, size = [1366, 1024], lock = false } = {}) {
  if (frame) frame.remove();
  frame = document.createElement('iframe');
  frame.style.cssText = `width:${size[0]}px;height:${size[1]}px;position:fixed;left:-3000px;top:0;border:0`;
  frame.src = `index.html?test=1${lock ? '&lock=1' : ''}&v=${Date.now()}`;
  document.body.append(frame);
  for (let i = 0; i < 400; i++) {
    await sleep(25);
    const w = frame.contentWindow;
    if (w && w.__rl && w.__rl.ready) {
      await sleep(50);
      if (start) w.document.querySelector('#start button').click();
      return w;
    }
  }
  throw new Error('랩 화면이 안 열림');
}
async function waitFor(fn, ms = 3000, msg = '기다려도 안 됨') {
  for (let t = 0; t < ms; t += 10) { if (fn()) return; await sleep(10); }
  throw new Error(msg);
}
// 노바 말풍선에 뜬 대사를 차례로 모은다(노바가 화면을 옮겨 다녀도)
function record(w) {
  const said = [];
  const mo = new w.MutationObserver(() => {
    const b = w.document.querySelector('#nova .bubble'), t = b && b.textContent;
    if (t && t !== said[said.length - 1]) said.push(t);
  });
  mo.observe(w.document.body, { childList: true, characterData: true, subtree: true });
  return said;
}
const saved = () => JSON.parse(localStorage.getItem(KEY)).robot;
const cell = (w, id) => w.document.querySelector(`.shelf .cell[data-part="${id}"]`);
const sock = (w, slot) => w.document.querySelector(`.sock[data-socket="${slot}"]`);
const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

// 합성 pointer 이벤트로 el을 끌어 to 좌표에 놓는다
function drag(w, el, to) {
  const from = center(el);
  const fire = (type, p) => el.dispatchEvent(new w.PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: p.x, clientY: p.y,
  }));
  fire('pointerdown', from);
  fire('pointermove', { x: from.x + 25, y: from.y + 25 });
  fire('pointermove', to);
  fire('pointerup', to);
}

test('랩이 열리고 진열대에 18칸: 가진 7칸은 누를 수 있고 11칸은 잠김', async () => {
  const w = await open();
  const cells = [...w.document.querySelectorAll('.shelf .cell')];
  eq(cells.length, 18);
  const usable = cells.filter(c => !c.classList.contains('locked') && !c.disabled).map(c => c.dataset.part).sort();
  eq(usable, [...START_PARTS].sort());
  eq(cells.filter(c => c.classList.contains('locked') && c.disabled).length, 11);
});

test('바퀴를 톡 → move 자리에 바퀴', async () => {
  const w = await open({ body: 'core', move: 'screw', left: null, right: 'claw' });
  cell(w, 'wheel').click();
  eq(saved().move, 'wheel');
  eq(w.__rl.getProgress().robot.move, 'wheel');
});

test('끌어서 이동 파츠를 팔 자리에 놓으면 진열대로 복귀', async () => {
  const w = await open();
  const before = saved();
  drag(w, cell(w, 'screw'), center(sock(w, 'right')));
  eq(saved(), before);
  ok(!w.document.querySelector('.ghost'), '끌던 파츠가 화면에 남음');
});

test('끌어서 이동 자리에 놓으면 붙고, 팔 자리에 팔 도구도 붙는다', async () => {
  const w = await open();
  drag(w, cell(w, 'screw'), center(sock(w, 'move')));
  eq(saved().move, 'screw');
  drag(w, cell(w, 'lamp'), center(sock(w, 'left')));
  eq(saved(), { body: 'core', move: 'screw', left: 'lamp', right: 'claw' });
});

test('자리 밖에 놓으면 복귀', async () => {
  const w = await open();
  const before = saved();
  const st = w.document.querySelector('#stage').getBoundingClientRect();
  drag(w, cell(w, 'lamp'), { x: st.left + 8, y: st.top + 8 });
  eq(saved(), before);
  ok(!w.document.querySelector('.ghost'), '끌던 파츠가 화면에 남음');
});

test('붙은 집게를 톡 → 떨어짐', async () => {
  const w = await open();
  eq(saved().right, 'claw');
  w.document.querySelector('.piece[data-slot="right"]').click();
  eq(saved().right, null);
  ok(!cell(w, 'claw').classList.contains('on'), '진열대 집게가 아직 장착 표시');
});

test('이동 없이 출동 버튼 → "이동 파츠가 필요해요", 눌러도 랩 그대로', async () => {
  const w = await open({ body: 'core', move: null, left: null, right: 'claw' });
  const go = w.document.querySelector('#go');
  eq(go.textContent.trim(), '이동 파츠가 필요해요');
  go.click();
  eq(w.__rl.launches, []);
  ok(w.document.querySelector('#lab').getClientRects().length > 0, '랩이 사라짐');
  cell(w, 'wheel').click();
  eq(go.textContent.trim(), '출동!');
  go.click();
  eq(w.__rl.launches, ['sea']);
});

// 끌기를 손가락 pid로 시작만 한다(놓지 않음). 돌려준 fire로 이어서 보낸다
function startDrag(w, el, pid) {
  const from = center(el);
  const fire = (type, p) => el.dispatchEvent(new w.PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId: pid, pointerType: 'touch', isPrimary: pid === 1, clientX: p.x, clientY: p.y,
  }));
  fire('pointerdown', from);
  fire('pointermove', { x: from.x + 30, y: from.y + 30 });
  return fire;
}

test('끄는 중에 다른 손가락으로 칸을 톡 해도 로봇은 그대로', async () => {
  const w = await open();
  const before = saved();
  const fire = startDrag(w, cell(w, 'screw'), 1);
  cell(w, 'propeller').click();             // 두 번째 손가락의 톡
  w.document.querySelector('.piece[data-slot="right"]').click();
  eq(saved(), before);
  const st = w.document.querySelector('#stage').getBoundingClientRect();
  fire('pointerup', { x: st.left + 8, y: st.top + 8 });
  eq(saved(), before);
  ok(!w.document.querySelector('.ghost'), '끌던 파츠가 화면에 남음');
});

test('붙은 집게를 끌어 왼팔 자리에 놓으면 옮겨지고, 바깥에 놓으면 떨어진다', async () => {
  const w = await open();
  drag(w, w.document.querySelector('.piece[data-slot="right"]'), center(sock(w, 'left')));
  eq(saved(), { body: 'core', move: 'wheel', left: 'claw', right: null });
  const st = w.document.querySelector('#stage').getBoundingClientRect();
  drag(w, w.document.querySelector('.piece[data-slot="left"]'), { x: st.left + 8, y: st.top + 8 });
  eq(saved(), { body: 'core', move: 'wheel', left: null, right: null });
});

test('끄는 중 pointercancel → 끌던 그림 사라지고 로봇 그대로', async () => {
  const w = await open();
  const before = saved();
  const fire = startDrag(w, cell(w, 'screw'), 1);
  ok(w.document.querySelector('.ghost'), '끌기가 시작되지 않음');
  fire('pointercancel', center(sock(w, 'move')));
  ok(!w.document.querySelector('.ghost'), '끌던 그림이 남음');
  eq(saved(), before);
  cell(w, 'propeller').click();             // 취소 뒤에는 톡이 다시 된다
  eq(saved().move, 'propeller');
});

test('파츠를 처음 집으면 노바가 말풍선으로 설명하고 다 말하면 seen에 저장, 두 번째는 설명 없음', async () => {
  const w = await open();
  const { LINES } = await import('../nova.js');
  const bubble = w.document.querySelector('#nova .bubble');
  cell(w, 'lamp').click();
  await sleep(0);
  eq(bubble.textContent, LINES['part.lamp']);
  ok(w.document.querySelector('#nova').classList.contains('talking'), '빛 고리가 출렁이지 않음');
  for (let i = 0; i < 80 && !w.__rl.getProgress().seen.includes('part.lamp'); i++) await sleep(25);   // 다 말한 뒤 저장
  ok(JSON.parse(localStorage.getItem(KEY)).seen.includes('part.lamp'), 'seen에 저장 안 됨');
  ok(w.__rl.getProgress().seen.includes('part.lamp'));
  const seen = [];
  const mo = new w.MutationObserver(() => seen.push(bubble.textContent));
  mo.observe(bubble, { childList: true, characterData: true, subtree: true });
  w.document.querySelector('.piece[data-part="lamp"]').click();     // 조명을 떼고
  cell(w, 'lamp').click();                                         // 다시 붙인다
  await sleep(50);
  mo.disconnect();
  eq(JSON.parse(localStorage.getItem(KEY)).seen.filter(s => s === 'part.lamp').length, 1);
  ok(!seen.slice(1).includes(LINES['part.lamp']), '두 번째에도 설명함');
});

// 펼친 폴드처럼 거의 네모난 가로 화면에서는 지도 칸이 좁다
test('랩: 어떤 화면에서도 글자가 상자 밖으로 안 나가고 진열대가 안 가려진다', async () => {
  for (const size of [[832, 690], [832, 580], [1092, 984], [700, 560], [1024, 600], [1366, 1024], [812, 375], [750, 832], [375, 812]]) {
    for (const lock of [false, true]) {
      const w = await open(null, { size, lock });
      await w.document.fonts.ready;
      const at = `${size.join('×')}${lock ? ' 잠금' : ''}`, r = s => w.document.querySelector(s).getBoundingClientRect();
      eq(spill(w.document), [], at);
      if (size[0] > size[1] * 1.1) {   // 가로: 팔 도구 진열대는 노바와 [출동!] 사이에 다 보인다
        ok(r('#shelf-arm').bottom <= r('#go').top + 1, `${at} 팔 도구가 [출동!]에 깔림`);
        ok(r('#shelf-arm').top >= r('#nova .orb').bottom - 1, `${at} 팔 도구가 노바에 닿음`);
      }
    }
  }
});

// ── 탐험 화면 ──
// ?world=로 바로 탐험을 연다. 크기는 iframe 크기
async function openWorld(region = 'mars', robot = 'core,wheel,,claw', size = [1366, 1024]) {
  localStorage.setItem(KEY, JSON.stringify(fresh()));
  if (frame) frame.remove();
  frame = document.createElement('iframe');
  frame.style.cssText = `width:${size[0]}px;height:${size[1]}px;position:fixed;left:-3000px;top:0;border:0`;
  frame.src = `index.html?test=1&world=${region}&robot=${robot}&v=${Date.now()}`;
  document.body.append(frame);
  for (let i = 0; i < 400; i++) {
    await sleep(25);
    const w = frame.contentWindow;
    if (w && w.__rl && w.__rl.world) { await sleep(100); return w; }
  }
  throw new Error('탐험 화면이 안 열림');
}
const touch = (w, el, type, pid, p) => el.dispatchEvent(new w.PointerEvent(type, {
  bubbles: true, cancelable: true, pointerId: pid, pointerType: 'touch', isPrimary: pid === 1, clientX: p.x, clientY: p.y,
}));

test('탐험: 조이스틱을 끌면서 팔 버튼을 누르면 이동과 도구가 둘 다 된다', async () => {
  const w = await openWorld();
  const d = w.document;
  ok(d.querySelector('#lab').hidden && !d.querySelector('#world').hidden, '탐험 화면으로 안 바뀜');
  const stick = d.querySelector('#world .stick'), right = d.querySelector('#world .tool[data-side="right"]');
  ok(d.querySelector('#world .tool[data-side="left"]').hidden, '빈 왼팔 버튼이 보임');
  ok(!right.hidden && right.querySelector('img').src.includes('claw'), '오른팔 버튼에 집게 그림이 없음');
  ok(!d.querySelector('#world .sp').hidden, '바퀴 특수 버튼이 없음');
  const s = w.__rl.world.state, x0 = s.x, y0 = s.y;
  const c = center(stick);
  touch(w, stick, 'pointerdown', 1, c);
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y + 4 });
  await sleep(100);
  touch(w, right, 'pointerdown', 2, center(right));
  touch(w, right, 'pointerup', 2, center(right));
  await sleep(300);
  ok(s.x > x0 + 0.5, `오른쪽으로 안 감 ${x0}→${s.x}`);
  eq(s.y, y0, '8방향: 오른쪽이면 y는 그대로');
  eq(w.__rl.tools, ['right']);
  touch(w, stick, 'pointerup', 1, c);
  await sleep(50);
  const x1 = s.x;
  await sleep(150);
  eq(s.x, x1, '손을 뗐는데 계속 감');
});

test('탐험: 가로→세로로 돌리면 canvas가 새 크기, 로봇은 가운데쯤, 버튼은 아래 띠', async () => {
  const w = await openWorld();
  frame.style.width = '1024px';
  frame.style.height = '1366px';
  await sleep(300);
  const d = w.document, cv = d.querySelector('#world canvas');
  const r = cv.getBoundingClientRect();
  eq([r.width, r.height], [1024, 1366]);
  eq([cv.width, cv.height], [1024, 1366].map(n => Math.round(n * Math.min(2, w.devicePixelRatio || 1))));
  const p = w.__rl.world.robotScreen();
  ok(Math.abs(p.x - 512) <= 1024 * 0.25 && Math.abs(p.y - 683) <= 1366 * 0.25, `로봇이 가운데에서 멂 ${JSON.stringify(p)}`);
  const ctl = [...d.querySelectorAll('#world .stick, #world .tool, #world .sp')].filter(b => !b.hidden);
  eq(ctl.length, 3);
  for (const b of ctl) {
    const br = b.getBoundingClientRect();
    ok(br.top >= 1366 * 0.7 && br.bottom <= 1366, `${b.className} 버튼이 아래 30% 밖 top=${br.top}`);
    ok(br.width >= 64 && br.height >= 64, `${b.className} 버튼이 64px보다 작음`);
  }
});

test('탐험: [랩으로] → 탐험이 멈추고 랩이 다시 보임', async () => {
  const w = await openWorld();
  const d = w.document;
  ok(d.querySelector('#world #nova'), '노바 말풍선이 탐험 화면에 없음');
  d.querySelector('#world .back').click();
  ok(!d.querySelector('#lab').hidden && d.querySelector('#world').hidden, '랩으로 안 돌아옴');
  eq(w.__rl.world, null);
  ok(!d.querySelector('#world .ctl'), '조종 버튼이 남음');
  ok(d.querySelector('#lab #nova'), '노바가 랩으로 안 돌아옴');
});

test('탐험 소리: 화성에 들어가면 바퀴 고리·바람·회오리가 돌고, [랩으로] 누르면 모두 멈춤', async () => {
  const w = await openWorld('mars', 'core,wheel,,claw');
  await waitFor(() => w.__rl.sound().loops.includes('wheel'), 3000, '바퀴 고리가 안 켜짐');
  const s = w.__rl.sound();
  eq(s.ambient, 'mars', '화성 바람이 없음');
  ok(s.loops.includes('devil'), '먼지 회오리 소리가 없음');
  w.document.querySelector('#world .back').click();
  eq(w.__rl.sound().loops, [], '랩에 왔는데 고리가 남음');
  eq(w.__rl.sound().ambient, null, '랩에 왔는데 바람이 남음');
});

test('탐험 소리: 프로펠러는 떠 있기만 해도 고리가 돌고, 소리를 끄면 멈춤', async () => {
  const w = await openWorld('mars', 'core,propeller,,claw');
  await waitFor(() => w.__rl.sound().loops.includes('propeller'), 3000, '프로펠러 고리가 안 켜짐');
  w.__rl.lab.refresh();
  w.document.querySelector('#world .back').click();
  w.document.querySelector('#sound').click();   // 소리 끄기
  ok(w.__rl.getProgress().muted, '소리가 안 꺼짐');
  await w.__rl.enterWorld('mars', { body: 'core', move: 'propeller', left: null, right: null });
  await sleep(200);
  eq(w.__rl.sound().loops, [], '소리를 껐는데 고리가 돎');
  eq(w.__rl.sound().ambient, null);
});

test('탐험: 지도 맨 아래에서도 로봇이 조종 버튼 밑에 숨지 않음(세로 띠, 휴대폰, 가로 조이스틱)', async () => {
  for (const size of [[1024, 1366], [375, 812], [1366, 1024]]) {
    const w = await openWorld('mars', 'core,wheel,,claw', size);
    const s = w.__rl.world.state;
    s.x = 1.5; s.y = s.tiles.length - 0.5;      // 왼쪽 아래 구석(조이스틱 쪽)
    w.__rl.world.resize();
    await sleep(100);
    const d = w.document, p = w.__rl.world.robotScreen();
    const port = size[0] < size[1];
    const top = (port ? d.querySelector('#world .ctl') : d.querySelector('#world .stick')).getBoundingClientRect().top;
    ok(p.y > 0 && p.y < top, `${size}: 로봇 y=${Math.round(p.y)}가 버튼 위(${Math.round(top)})가 아님`);
    ok(p.x > 0 && p.x < size[0], `${size}: 로봇이 화면 밖 x=${p.x}`);
  }
});

test('탐험: enterWorld를 빠르게 두 번 부르면 마지막 것만 열림', async () => {
  const w = await open();
  const a = w.__rl.enterWorld('mars', { body: 'core', move: 'wheel', left: null, right: 'claw' });
  const b = w.__rl.enterWorld('town', { body: 'core', move: 'propeller', left: null, right: 'claw' });
  const [ra, rb] = await Promise.all([a, b]);
  eq(ra, null, '먼저 부른 것이 열림');
  ok(rb && w.__rl.world === rb, '나중 부른 것이 안 열림');
  eq(w.__rl.world.state.region.id, 'town');
  const d = w.document;
  eq(d.querySelectorAll('#world .ctl').length, 1, '조종 버튼이 두 벌');
  eq(d.querySelectorAll('#world .back').length, 1, '랩으로 버튼이 두 개');
});

// 돌아다니는 생물을 치운다(우연히 지나가다 찍혀 대사가 끼어들지 않게)
async function noRoamers(w) {
  const l = w.__rl.world.life.list;
  for (let i = l.length - 1; i >= 0; i--) if (l[i].mode !== 'still') l.splice(i, 1);
  await waitFor(() => w.__rl.idle() && !w.document.querySelector('#nova .bubble').textContent, 3000);   // 말풍선도 비워질 때까지
}
test('탐험: 상자에 닿으면 바로 기기에 저장되고 노바가 말함, 다시 안 열림', async () => {
  const w = await openWorld('sea', 'core,screw,lamp,claw');
  await noRoamers(w);
  const s = w.__rl.world.state;
  const bubble = w.document.querySelector('#world #nova .bubble'), said = [];
  s.x = 35.5; s.y = 24.6;                    // 깊은 해구 바닥 상자(35,25) 바로 위
  for (let i = 0; i < 40; i++) { await sleep(5); if (bubble.textContent && !said.includes(bubble.textContent)) said.push(bubble.textContent); }
  const saved = JSON.parse(localStorage.getItem(KEY));
  ok(saved.boxes.includes('sea-tough'), `저장 안 됨 ${JSON.stringify(saved.boxes)}`);
  ok(saved.owned.includes('tough'), '튼튼한 몸통이 안 생김');
  ok(w.__rl.getProgress().boxes.includes('sea-tough'));
  ok(!s.boxesLeft.some(b => b.id === 'sea-tough'), '상자가 남음');
  const { LINES } = await import('../nova.js');
  eq(said[0], LINES['box.found']);
  ok(!said.includes(LINES['newpart.tough']), '새 파츠 소개는 랩에 돌아가서 한다');
  await sleep(200);
  eq(JSON.parse(localStorage.getItem(KEY)).boxes.filter(id => id === 'sea-tough').length, 1);
});

test('탐험: 위쪽에 목표 글자(아이패드 24px 이상), 조명 버튼으로 켜짐, 다 이루면 complete 기록', async () => {
  const w = await openWorld('sea', 'core,screw,lamp,claw');
  const d = w.document, g = d.querySelector('#world .goal');
  ok(g && !g.hidden, '목표 글자가 없음');
  ok(g.textContent.includes('빛나는 생물 0/3') && g.textContent.includes('조개'), `목표 글자 ${g.textContent}`);
  ok(parseFloat(w.getComputedStyle(g).fontSize) >= 24, '글자가 작음');
  ok(g.getBoundingClientRect().top < 100, '위쪽이 아님');
  const lamp = d.querySelector('#world .tool[data-side="left"]');
  touch(w, lamp, 'pointerdown', 3, center(lamp));
  touch(w, lamp, 'pointerup', 3, center(lamp));
  const s = w.__rl.world.state;
  eq(s.lampOn, true);
  ok(lamp.classList.contains('lit'), '조명 버튼이 안 켜짐');
  // 생물 셋을 찾은 것으로 하고 조개를 들고 기지로
  for (const id of ['glow1', 'glow2', 'glow3']) s.found.add(id);
  s.x = 3.5; s.y = 4.5;
  s.carrying.push(s.items.find(i => i.id === 'clam'));
  await sleep(100);
  ok(g.textContent.includes('빛나는 생물 3/3'), `목표 글자 ${g.textContent}`);
  const claw = d.querySelector('#world .tool[data-side="right"]');
  touch(w, claw, 'pointerdown', 4, center(claw));
  touch(w, claw, 'pointerup', 4, center(claw));
  await sleep(100);
  eq(w.__rl.completes, ['sea']);
  ok(g.textContent.includes('조개 ✔'), `목표 글자 ${g.textContent}`);
});

test('탐험: 움직이면 바퀴가 구르고, 집게 버튼을 누르면 집게가 쥐고, 조명을 켜면 렌즈가 빛난다', async () => {
  const w = await openWorld('mars', 'core,wheel,lamp,claw');
  const d = w.document, W = w.__rl.world, m = W.motion;
  ok(m && m.roll === 0 && !m.grab, '처음부터 굴러감');
  const stick = d.querySelector('#world .stick'), c = center(stick);
  touch(w, stick, 'pointerdown', 1, c);
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  await sleep(250);
  touch(w, stick, 'pointerup', 1, c);
  ok(m.roll > 0.2, '오른쪽으로 갔는데 바퀴가 안 구름 ' + m.roll);
  const claw = d.querySelector('#world .tool[data-side="right"]'), lamp = d.querySelector('#world .tool[data-side="left"]');
  touch(w, claw, 'pointerdown', 2, center(claw));
  touch(w, claw, 'pointerup', 2, center(claw));
  ok(m.grab && m.grab.side === 'right', '집게가 안 쥠');
  touch(w, lamp, 'pointerdown', 3, center(lamp));
  touch(w, lamp, 'pointerup', 3, center(lamp));
  await sleep(500);
  ok(!m.grab, '집게가 제자리로 안 돌아옴');
  ok(m.glow > 0.8, '조명을 켰는데 렌즈가 안 빛남 ' + m.glow);
});

test('탐험 연출: 이벤트를 받으면 fx가 알갱이를 내고 1.5초 뒤 다 사라진다, 배경 생명이 있다', async () => {
  const w = await openWorld('town', 'core,wheel,laser,water');
  const W = w.__rl.world, s = W.state;
  ok(W.fx.critters().length >= 3, '배경 생명 없음');
  W.fire([{ type: 'land' }, { type: 'tool', part: 'laser', to: [s.x + 3, s.y] }, { type: 'firework', x: s.x + 2, y: s.y - 1 }, { type: 'fun', kind: 'ramp' }]);
  ok(W.fx.count() > 40, `알갱이 ${W.fx.count()}`);
  await sleep(1700);
  eq(W.fx.count(), 0, '1.5초 뒤에도 남음');
  eq(W.fx.pose().rot, 0, '공중제비가 안 끝남');
});

test('탐험: 연출이 오류를 내도 화면은 계속 돌고 complete는 앱에 전해진다', async () => {
  const w = await openWorld('town', 'core,wheel,claw,lamp');
  const W = w.__rl.world, s = W.state;
  const boom = () => { throw new Error('연출 고장(일부러)'); };
  W.fx.spawn = boom; W.fx.update = boom; W.fx.draw = boom; W.fx.pose = boom;
  const t0 = s.t;
  W.fire([{ type: 'land' }, { type: 'complete' }]);
  await sleep(250);
  ok(s.t > t0 + 0.05, `프레임이 멈춤 ${t0} → ${s.t}`);
  eq(w.__rl.completes, ['town']);
});

// ── 화면 흐름 ──
const { LINES } = await import('../nova.js');
const shown = el => !!el && el.getClientRects().length > 0;
const progressNow = () => JSON.parse(localStorage.getItem(KEY));
const SEA_OK = { body: 'core', move: 'screw', left: 'lamp', right: 'claw' };     // 심해에 딱 맞는 로봇
const SEA_NO_HAND = { body: 'core', move: 'screw', left: 'lamp', right: null };  // 집을 손이 없음

test('흐름: 시작 화면 → [랩 불 켜기] 누르기 전엔 노바가 말하지 않음', async () => {
  const w = await open(null, { start: false });
  const said = record(w), st = w.document.querySelector('#start');
  await sleep(400);
  ok(!st.hidden && st.querySelector('button').textContent.includes('랩 불 켜기'), '시작 버튼이 없음');
  eq(said, [], '누르기 전에 말함');
  eq(w.document.querySelector('#nova .bubble').textContent, '');
  ok(!w.__rl.idle(), '누르기 전인데 idle');
  st.querySelector('button').click();
  ok(st.hidden, '시작 화면이 안 사라짐');
  ok(w.document.querySelector('#lab').classList.contains('lights'), '불 켜기 연출이 없음');
  await waitFor(() => said.includes(LINES['hello.back']), 2000, 'hello.back이 없음');
  await waitFor(() => !w.document.querySelector('#lab').classList.contains('lights'), 3000, '불 켜기 class가 안 떨어짐');
});

test('흐름: 첫 실행 → 불 켜기 → 인사, 안내 손가락, introSeen 저장, 다시 열면 hello.back', async () => {
  const w = await open(null, { intro: true });
  const said = record(w), hints = [];
  const mo = new w.MutationObserver(() => { if (w.document.querySelector('.hint')) hints.push(1); });
  mo.observe(w.document.body, { childList: true, subtree: true });
  w.__rl.tapStart();
  ok(w.document.querySelector('#lab').classList.contains('lights'), '랩 불 켜기 연출이 없음');
  await waitFor(() => said.includes(LINES['intro.3']) && w.__rl.idle(), 6000, '안내가 안 끝남');
  mo.disconnect();
  const keys = ['hello', 'intro.1', 'intro.2', 'intro.3'].map(k => LINES[k]);
  eq(said.filter(t => keys.includes(t)), keys, '인사·안내 순서');
  ok(hints.length > 0, '안내 화살표가 안 나옴');
  ok(!w.document.querySelector('.hint'), '안내 화살표가 남음');
  ok(progressNow().introSeen && w.__rl.getProgress().introSeen);
  const w2 = await reopen({ start: false });
  const said2 = record(w2);
  w2.__rl.tapStart();
  await waitFor(() => said2.length > 0, 2000, '다시 열었는데 인사가 없음');
  eq(said2[0], LINES['hello.back']);
});

test('흐름: intro.3 중 지도 톡 → introSeen 저장, 다시 열면 hello.back', async () => {
  const w = await open(null, { intro: true });
  const said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.3']), 6000, 'intro.3이 안 나옴');
  w.document.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(progressNow().introSeen, 'introSeen이 저장 안 됨');
  ok(!w.document.querySelector('.hint'), '안내 손가락이 남음');
  const w2 = await reopen({ start: false });
  const said2 = record(w2);
  w2.__rl.tapStart();
  await waitFor(() => said2.length > 0, 2000, '다시 열었는데 인사가 없음');
  eq(said2[0], LINES['hello.back']);
});

test('흐름: 세로 화면, 다른 탭을 보고 있어도 안내 손가락이 세 번 다 나온다', async () => {
  const w = await open(null, { intro: true, size: [390, 844] });
  const d = w.document, said = record(w);
  d.querySelector('.tab[data-tab="arm"]').click();
  let n = 0;
  const mo = new w.MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) if (x.classList && x.classList.contains('hint')) n++; });
  mo.observe(d.body, { childList: true });
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.3']) && w.__rl.idle(), 6000, '안내가 안 끝남');
  mo.disconnect();
  eq(n, 3, '안내 손가락 수');
});

test('흐름: 휴대폰 세로, 브리핑 말풍선이 떠 있어도 다른 미션을 톡 할 수 있다', async () => {
  const w = await open(null, { size: [390, 844] });
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => d.querySelector('#nova .bubble').textContent === LINES['brief.mars'], 2000, '브리핑 말풍선이 없음');
  for (const id of ['sea', 'kitchen', 'town']) {
    const c = center(d.querySelector(`.rg[data-region="${id}"]`));
    const top = d.elementFromPoint(c.x, c.y);
    ok(top && top.closest(`.rg[data-region="${id}"]`), `${id} 버튼이 가려짐: ${top && top.className}`);
  }
  const c = center(d.querySelector('.rg[data-region="town"]'));
  d.elementFromPoint(c.x, c.y).click();
  await waitFor(() => said.includes(LINES['brief.town']), 2000, '두 번째 브리핑이 없음');
  ok(d.querySelector('.rg[data-region="town"]').classList.contains('sel'));
});

test('흐름: 미션 버튼 → 브리핑과 지역 선택, 이동 없이 출동 → launch.noMove만', async () => {
  const w = await open({ body: 'core', move: null, left: null, right: 'claw' });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(d.querySelector('.rg[data-region="mars"]').classList.contains('sel'), '화성이 선택 안 됨');
  d.querySelector('#go').click();
  await waitFor(() => said.includes(LINES['launch.noMove']), 2000, 'launch.noMove가 없음');
  await sleep(100);
  eq(w.__rl.screen(), 'lab');
  ok(d.querySelector('#warn').hidden, '경고 창이 뜸');
  eq(w.__rl.launches, []);
});

test('흐름: 집게 없이 바다 출동 → 경고 창(필요한 도구 그림), [다시 조립] 누르면 랩', async () => {
  const w = await open(SEA_NO_HAND);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w), warn = d.querySelector('#warn');
  d.querySelector('#go').click();
  await waitFor(() => !warn.hidden, 2000, '경고 창이 안 뜸');
  ok(warn.querySelector('img[src*="claw"]'), '집게 그림이 없음');
  await waitFor(() => !warn.querySelector('.acts').hidden, 2000, '버튼이 안 나옴');
  ok(said.includes(LINES['warn.noTool.sea']), '경고 대사가 없음');
  const [re, go] = ['rebuild', 'anyway'].map(a => warn.querySelector(`[data-act="${a}"]`));
  eq([re.textContent.trim(), go.textContent.trim()], ['다시 조립', '그래도 출동']);
  re.click();
  ok(warn.hidden, '경고 창이 안 닫힘');
  eq(w.__rl.screen(), 'lab');
  await sleep(150);
  eq(w.__rl.entered, []);
  eq(saved(), SEA_NO_HAND);
});

test('흐름: [그래도 출동](두 번 톡) → 탐험 화면 한 번만', async () => {
  const w = await open(SEA_NO_HAND);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w), warn = d.querySelector('#warn');
  d.querySelector('#go').click();
  await waitFor(() => !warn.hidden && !warn.querySelector('.acts').hidden, 2000, '경고 창 버튼이 안 나옴');
  const go = warn.querySelector('[data-act="anyway"]');
  go.click(); go.click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await sleep(150);
  eq(w.__rl.entered, ['sea']);
  eq(d.querySelectorAll('#world .ctl').length, 1, '조종 버튼이 두 벌');
  ok(said.includes(LINES['launch']) || said.includes(LINES['launch.1']), '출동 대사가 없음');
  ok(warn.hidden && d.querySelector('#lab').hidden, '랩이나 경고 창이 남음');
});

test('흐름: 물속에 바퀴(출동 두 번 톡) → 웃긴 장면 → 대사 → 랩 복귀, 로봇 그대로', async () => {
  const robot = { body: 'core', move: 'wheel', left: null, right: 'claw' };
  const w = await open(robot);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('#go').click(); d.querySelector('#go').click();
  eq(w.__rl.launches, ['sea'], '두 번 출동함');
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  const f = d.querySelector('#funny'), cv = f.querySelector('canvas');
  ok(shown(f) && cv.width > 0 && d.querySelector('#lab').hidden, '웃긴 장면 화면이 안 보임');
  ok(f.textContent.includes('심해'), '지역 이름이 없음');
  ok(f.querySelector('#nova'), '노바가 웃긴 장면에 없음');
  await waitFor(() => w.__rl.screen() === 'lab', 8000, '랩으로 안 돌아옴');
  ok(said.includes(LINES['funny.sea.wheel']), '웃긴 실패 대사가 없음');
  ok(said.indexOf(LINES['funny.sea.wheel']) > said.findIndex(t => t === LINES['launch'] || t === LINES['launch.1']), '대사 순서');
  ok(f.hidden && !d.querySelector('#lab').hidden, '화면이 안 바뀜');
  eq(saved(), robot);
  eq(w.__rl.entered, []);
});

// ── 웃긴 장면 뒤 알려 주기 ──
const tries = w => [...w.document.querySelectorAll('.shelf .cell.try')].map(c => c.dataset.part);
async function funnyTrip(w) {
  w.__rl.skipSay(true);
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  eq(tries(w), [], '아직 랩이 아님');
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 8000, '랩으로 안 돌아옴');
}

test('알려 주기: 바퀴로 심해에 다녀오면 스크루 칸만 깜빡이고, 스크루를 끼우면 꺼진다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: null });
  eq(tries(w), []);
  await funnyTrip(w);
  eq(tries(w), ['screw']);
  const st = w.getComputedStyle(cell(w, 'screw'));
  if (!w.matchMedia('(prefers-reduced-motion: reduce)').matches) ok(st.animationName !== 'none' && st.animationIterationCount === 'infinite', '깜빡이지 않음');
  cell(w, 'lamp').click(); cell(w, 'propeller').click();   // 물에서 안 통하는 파츠로 바꿔도 계속 알려 준다
  eq(tries(w), ['screw']);
  cell(w, 'screw').click();
  eq(tries(w), [], '끼웠는데 안 꺼짐');
  cell(w, 'wheel').click();
  eq(tries(w), [], '다시 켜짐');
});

test('알려 주기: 다른 지역을 고르면 꺼지고, 같은 지역을 다시 누르면 그대로다', async () => {
  const w = await open({ body: 'core', move: 'propeller', left: null, right: null }), rg = id => w.document.querySelector(`.rg[data-region="${id}"]`);
  await funnyTrip(w);
  rg('sea').click();
  eq(tries(w), ['screw']);
  rg('mars').click();
  eq(tries(w), []);
  rg('sea').click();
  eq(tries(w), []);
});

test('알려 주기: 세로 화면에서 다른 탭을 보다 출동했고 새 파츠 소개가 있어도 이동 탭이 열린다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: null }, { size: [390, 844], patch: GOT_TOUGH });
  w.document.querySelector('.tab[data-tab="arm"]').click();
  await funnyTrip(w);
  eq(tries(w), ['screw']);
  ok(shown(cell(w, 'screw')), '깜빡이는 칸이 안 보임');
});

test('알려 주기: 화성에 스크루로 가서 모래 분수를 보고 [랩으로] 오면 땅에서 통하는 가진 파츠가 깜빡인다', async () => {
  const w = await open({ body: 'core', move: 'screw', left: null, right: 'claw' });
  w.__rl.skipSay(true);
  const trip = async () => {
    w.document.querySelector('.rg[data-region="mars"]').click();
    w.document.querySelector('#go').click();
    await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world && w.__rl.idle(), 4000, '탐험 화면으로 안 감');
    w.document.querySelector('#world .back').click();
    await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 4000, '랩으로 안 돌아옴');
  };
  await trip();
  eq(tries(w), ['wheel', 'propeller'], '아직 못 찾은 파츠는 빼고');
  cell(w, 'wheel').click();
  await trip();
  eq(tries(w), [], '바퀴로 잘 다녀왔는데 깜빡임');
});

// 이 이름이 들어간 그림은 영영 오지 않는다(404가 아니라 멈춤)
function hang(w, name) {
  const src = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, 'src');
  Object.defineProperty(w.HTMLImageElement.prototype, 'src', { ...src, set(v) { if (!String(v).includes(name)) src.set.call(this, v); } });
}

test('느린 그림: 로봇 파츠 그림 하나가 끝없이 안 와도 웃긴 장면과 탐험이 열린다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: 'claw' });
  w.__rl.skipSay(true);
  hang(w, 'propeller');
  w.__rl.stall(300);
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 8000, '랩으로 안 돌아옴');
  cell(w, 'screw').click(); cell(w, 'lamp').click();
  hang(w, 'img/');   // 심해 땅과 생물 그림도 모두
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 4000, '탐험이 안 열림');
});

test('흐름: 화성에 스크루 → 착지 때 모래 분수 대사 한 번, 탐험은 계속', async () => {
  const w = await open({ body: 'core', move: 'screw', left: null, right: 'claw' });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await waitFor(() => said.includes(LINES['scene.mars.screw']), 2000, '모래 분수 대사가 없음');
  await sleep(200);
  eq(said.filter(t => t === LINES['scene.mars.screw']).length, 1);
  eq(w.__rl.screen(), 'world');
});

test('흐름: 탐험 중 상자 → 앱 다시 열기 → owned에 그 파츠, 랩 화면, 같은 로봇', async () => {
  const w = await open(SEA_OK);
  w.__rl.skipSay(true);
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  const s = w.__rl.world.state;
  s.x = 35.5; s.y = 24.6;                    // 깊은 해구 바닥 상자(35,25) 바로 위
  await waitFor(() => progressNow().boxes.includes('sea-tough'), 2000, '상자가 저장 안 됨');
  const w2 = await reopen({ start: false });
  eq(w2.__rl.screen(), 'lab');
  ok(!w2.document.querySelector('#lab').hidden && w2.document.querySelector('#world').hidden, '랩 화면이 아님');
  ok(w2.__rl.getProgress().owned.includes('tough'), '튼튼한 몸통이 없음');
  eq(w2.__rl.getProgress().robot, SEA_OK);
  ok(cell(w2, 'tough').classList.contains('locked'), '소개 전인데 진열대에 보임');
  // 소개를 못 하고 앱을 닫았으니, 다시 켜면 인사 뒤에 진열하고 소개한다
  w2.__rl.skipSay(true);
  const said = record(w2);
  w2.__rl.tapStart();
  await waitFor(() => w2.__rl.idle(), 4000, '인사·소개가 안 끝남');
  const bi = said.indexOf(LINES['hello.back']);
  ok(bi >= 0 && said.indexOf(LINES['newpart.tough']) > bi, `인사 뒤 소개가 없음 ${JSON.stringify(said)}`);
  ok(!cell(w2, 'tough').classList.contains('locked'), '소개 뒤에도 잠김');
  ok(progressNow().seen.includes('newpart.tough'), '소개가 저장 안 됨');
  // 또 열면 다시 소개하지 않는다
  const w3 = await reopen({ start: false });
  w3.__rl.skipSay(true);
  const said3 = record(w3);
  w3.__rl.tapStart();
  await waitFor(() => w3.__rl.idle(), 4000, '인사가 안 끝남');
  ok(!said3.includes(LINES['newpart.tough']), '또 소개함');
  ok(!cell(w3, 'tough').classList.contains('locked'));
});

test('흐름: 탐험 중 [랩으로] → back 대사, 랩, 새 파츠 진열과 소개', async () => {
  const w = await open(SEA_OK);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  const s = w.__rl.world.state;
  s.x = 35.5; s.y = 24.6;
  await waitFor(() => progressNow().boxes.includes('sea-tough'), 2000, '상자가 저장 안 됨');
  const back = d.querySelector('#world .back');
  back.click(); back.click();
  eq(w.__rl.screen(), 'lab');
  ok(cell(w, 'tough').classList.contains('locked'), '소개 차례 전인데 진열대에 보임');
  await waitFor(() => w.__rl.idle(), 4000, '랩에서 흐름이 안 끝남');
  const bi = said.findIndex(t => t === LINES['back'] || t === LINES['back.1']);
  ok(bi >= 0, 'back 대사가 없음');
  ok(said.indexOf(LINES['newpart.tough']) > bi, `새 파츠 소개가 없음 ${JSON.stringify(said)}`);
  eq(said.filter(t => t === LINES['newpart.tough']).length, 1);
  eq(d.querySelector('.shelf .cell[data-part="tough"]').classList.contains('locked'), false);
});

test('흐름: 미션 완료 → done → 카드 → [닫기](두 번 톡) → 랩, missions 저장, 지도에 별', async () => {
  const w = await open(SEA_OK);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  w.__rl.world.fire([{ type: 'complete' }]);
  const back = d.querySelector('#world .back');
  eq(w.getComputedStyle(back).pointerEvents, 'none', '축하 중 [랩으로]가 눌림');
  ok(parseFloat(w.getComputedStyle(back).opacity) < 0.5, '축하 중 [랩으로]가 흐리지 않음');
  await waitFor(() => w.__rl.screen() === 'card', 4000, '카드 화면이 안 나옴');
  eq(progressNow().missions.sea, true, '미션 성공이 저장 안 됨');
  ok(said.includes(LINES['done.sea']), 'done 대사가 없음');
  const card = d.querySelector('#card'), close = card.querySelector('.close');
  ok(shown(card) && card.querySelector('#nova'), '카드에 노바가 없음');
  ok(card.textContent.includes('잠수정'), `카드 제목 ${card.textContent}`);
  await waitFor(() => !close.hidden, 2000, '[닫기]가 안 나옴');
  ok(said.indexOf(LINES['real.sea']) > said.indexOf(LINES['done.sea']), '카드 대사 순서');
  close.click(); close.click();
  await waitFor(() => w.__rl.screen() === 'lab', 2000, '랩으로 안 돌아옴');
  await waitFor(() => w.__rl.idle(), 3000, '랩에서 흐름이 안 끝남');
  const rg = d.querySelector('.rg[data-region="sea"]');
  ok(rg.classList.contains('done') && shown(rg.querySelector('.star')), '지도에 별이 없음');
  ok(w.__rl.getProgress().missions.sea);
  ok(card.hidden && d.querySelector('#world').hidden, '카드나 탐험이 남음');
});

test('카드: REAL에 네 지역, 모양이 맞음', async () => {
  const { REAL } = await import('../cards.js');
  eq(Object.keys(REAL).sort(), ['kitchen', 'mars', 'sea', 'town']);
  for (const [id, c] of Object.entries(REAL)) {
    ok(typeof c.title === 'string' && c.title, `${id} 제목`);
    ok(Array.isArray(c.photos) && Array.isArray(c.text) && c.text.length >= 1, `${id} 사진·글`);
    ok(typeof c.likeOurs === 'string' && ['rov', 'chefarm', 'rover', 'drone'].includes(c.anim), `${id} 닮은 점·애니`);
  }
});

test('흐름: 이미 성공한 지역을 또 해내면 카드 없이 짧게 칭찬하고 탐험 계속', async () => {
  const w = await open(SEA_OK, { patch: { missions: { sea: true } } });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="sea"]').click();   // 성공한 곳은 처음에 선택되지 않는다
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => said.includes(LINES['done.again']), 2000, '짧은 칭찬이 없음');
  await sleep(300);
  eq(w.__rl.screen(), 'world');
  ok(!said.includes(LINES['done.sea']) && !said.includes(LINES['real.sea']), 'done·카드를 또 함');
  ok(w.__rl.idle(), '흐름이 잠김');
  eq(w.getComputedStyle(d.querySelector('#world .back')).pointerEvents, 'auto');
});

// ── 첫 안내가 끊긴 채 남은 새 파츠 ──
// 첫 안내를 다 안 듣고 탐험하다 상자를 얻고 앱을 닫은 아이: 다시 켜면 안내가 남아 있고 새 파츠는 아직 소개 전
const GOT_TOUGH = { owned: [...START_PARTS, 'tough'], boxes: ['sea-tough'] };
const told = (w, said) => waitFor(() => said.includes(LINES['newpart.tough']) && w.__rl.idle() && !cell(w, 'tough').classList.contains('locked'), 5000,
  `새 파츠가 잠긴 채 남음 ${JSON.stringify(said)}`);

test('새 파츠: 첫 안내를 지도 단추로 끊어도 브리핑이 끝나면 소개하고 쓸 수 있다, 그동안 랩은 잠기지 않는다', async () => {
  const w = await open(null, { intro: true, patch: GOT_TOUGH }), said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.1']), 4000, '안내가 없음');
  ok(cell(w, 'tough').classList.contains('locked'));
  w.document.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(!w.document.body.classList.contains('flowing'), '브리핑을 듣는 동안 랩이 잠김');
  await told(w, said);
  ok(said.indexOf(LINES['newpart.tough']) > said.indexOf(LINES['brief.mars']), '브리핑보다 먼저 소개');
  ok(!progressNow().introSeen, '안 들은 안내를 본 것으로 저장');
  cell(w, 'tough').click();
  eq(saved().body, 'tough');
});

test('새 파츠: 안내·인사를 출동으로 끊고 경고 창에서 [다시 조립]을 누르면 그때 소개한다', async () => {
  for (const intro of [true, false]) {
    const w = await open(SEA_NO_HAND, { intro: true, patch: GOT_TOUGH });
    if (!intro) { localStorage.setItem(KEY, JSON.stringify({ ...progressNow(), introSeen: true })); await reopen({ start: false }); }
    const v = frame.contentWindow, said = record(v), warn = v.document.querySelector('#warn');
    v.__rl.tapStart();
    await waitFor(() => said.length, 2000, '인사가 없음');
    v.document.querySelector('.rg[data-region="sea"]').click();
    v.document.querySelector('#go').click();
    await waitFor(() => !warn.hidden && !warn.querySelector('.acts').hidden, 3000, '경고 창이 안 뜸');
    await sleep(100);
    ok(!said.includes(LINES['newpart.tough']), '경고 창 뒤에서 소개함');
    warn.querySelector('[data-act="rebuild"]').click();
    await told(v, said);
  }
});

test('새 파츠: 안내를 출동으로 끊고 웃긴 실패로 랩에 돌아와도 소개한다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: 'claw' }, { intro: true, patch: GOT_TOUGH }), said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.1']), 4000, '안내가 없음');
  w.__rl.skipSay(true);
  w.document.querySelector('.rg[data-region="sea"]').click();
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  await waitFor(() => w.__rl.screen() === 'lab', 8000, '랩으로 안 돌아옴');
  await told(w, said);
  ok(said.indexOf(LINES['newpart.tough']) > said.indexOf(LINES['funny.sea.wheel']), '소개 순서');
});

test('흐름: intro.3이 줄만 서 있을 때(파츠 설명 중) 지도를 누르면 본 것으로 치지 않는다', async () => {
  const w = await open(null, { intro: true }), said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.2']), 4000, 'intro.2가 없음');
  cell(w, 'lamp').click();   // 조명 설명이 intro.2 다음에, intro.3은 그 뒤에 줄을 선다
  await waitFor(() => said.includes(LINES['part.lamp']), 2000, '파츠 설명이 없음');
  await sleep(20);
  w.document.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(!said.includes(LINES['intro.3']), 'intro.3을 이미 말함(테스트 준비가 어긋남)');
  ok(!progressNow().introSeen, '듣지 않은 intro.3을 본 것으로 저장');
});

// ── 바다 생물 촬영 ──
const seaLife = (w, id) => w.__rl.world.life.list.find(c => c.species === id);
const beside = (w, id) => { const c = seaLife(w, id), s = w.__rl.world.state; s.x = c.x; s.y = c.y + 1; };

test('촬영: 처음 보는 생물 옆에 가면 도감에 바로 저장되고 설명한다, 바로 또 만나면 설명하지 않는다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw');
  await noRoamers(w);
  const said = record(w), kinds = [];
  const fx = w.__rl.world.fx, spawn = fx.spawn;
  fx.spawn = (k, o) => { kinds.push(k); return spawn(k, o); };
  ok(!w.__rl.getProgress().dex.includes('seahorse'));
  beside(w, 'seahorse');
  await waitFor(() => progressNow().dex.includes('seahorse'), 1000, '도감에 저장 안 됨');
  await waitFor(() => said.includes(LINES['dex.seahorse']), 2000, '설명이 없음');
  eq(kinds.filter(k => k === 'photo').length, 1, '사진틀');
  const s = w.__rl.world.state;
  s.x = 2.5; s.y = 4.5;
  await sleep(60);
  seaLife(w, 'seahorse').lastPhoto = -99;   // 8초를 기다린 셈
  beside(w, 'seahorse');
  await sleep(300);
  eq(said.filter(t => t === LINES['dex.seahorse']).length, 1, '또 설명함');
  eq(kinds.filter(k => k === 'photo').length, 1, '아는 생물은 반응만 한다');
  eq(progressNow().dex.filter(k => k === 'seahorse').length, 1);
});

test('촬영: 아는 생물은 세 번 만날 때마다 한 번 다시 설명한다. 횟수는 껐다 켜도 이어지고, 말하는 중이면 다음에 만날 때 한다', async () => {
  const meet = async (w, id) => {
    const s = w.__rl.world.state;
    s.x = 2.5; s.y = 4.5;
    await sleep(60);
    seaLife(w, id).lastPhoto = -99;   // 8초를 기다린 셈
    beside(w, id);
    await sleep(120);
    await waitFor(() => w.__rl.idle(), 3000);
  };
  const enter = async patch => {
    const w = await open(SEA_OK, { patch });
    await w.__rl.enterWorld('sea', SEA_OK);
    await noRoamers(w);
    const said = record(w), kinds = [], fx = w.__rl.world.fx, spawn = fx.spawn;
    fx.spawn = (k, o) => { kinds.push(k); return spawn(k, o); };
    return { w, told: () => said.splice(0).filter(t => t === LINES['dex.seahorse']).length,   // 지난번에 센 뒤로
      frames: () => kinds.filter(k => k === 'photo').length };
  };
  let g = await enter({ dex: ['seahorse'] });
  const got = [];
  for (let i = 0; i < 6; i++) { await meet(g.w, 'seahorse'); got.push(g.told()); }
  eq(got, [0, 0, 1, 0, 0, 1], '만날 때마다 설명했나');
  eq(g.frames(), 2, '다시 설명할 때 사진틀·이름');
  await meet(g.w, 'seahorse');
  eq(progressNow().met, { seahorse: 1 });
  eq(progressNow().dex, ['seahorse']);
  g = await enter({ dex: ['seahorse'], met: { seahorse: 2 } });   // 지난번에 두 번 만났다
  g.w.__rl.skipSay(false);
  g.w.__rl.world.fire([{ type: 'box', boxId: 'sea-tough', part: 'tough' }]);   // 노바가 말하는 중
  const s = g.w.__rl.world.state;
  s.x = 2.5; s.y = 4.5;
  await sleep(40);
  seaLife(g.w, 'seahorse').lastPhoto = -99;
  beside(g.w, 'seahorse');
  await waitFor(() => progressNow().met.seahorse === 3, 1000, '횟수를 안 셈');
  eq(g.frames(), 0, '말하는 중에 끼어듦');
  g.w.__rl.skipSay(true);
  await waitFor(() => g.w.__rl.idle(), 5000);
  await meet(g.w, 'seahorse');
  eq([g.told(), g.frames()], [1, 1], '다음에 만날 때 설명');
});

test('촬영: 조명을 켜서 미션 생물이 보이면 생물 설명이 먼저, 조종은 계속 된다', async () => {
  const w = await openWorld('sea', 'core,screw,lamp,claw');
  await noRoamers(w);
  const said = record(w), d = w.document;
  const s = w.__rl.world.state;
  s.x = 10.5; s.y = 23.4;   // 아톨라해파리(10,25)에서 2.1칸: 조명을 켜야 보인다
  await sleep(80);
  ok(!s.found.has('glow1') && !progressNow().dex.includes('atolla'), '조명 없이 보임');
  const lamp = d.querySelector('#world .tool[data-side="left"]'), stick = d.querySelector('#world .stick'), c = center(stick);
  touch(w, lamp, 'pointerdown', 3, center(lamp)); touch(w, lamp, 'pointerup', 3, center(lamp));
  ok(s.found.has('glow1') && progressNow().dex.includes('atolla'), '조명을 켜도 안 찍힘');
  const x0 = s.x;
  touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  await sleep(200);
  touch(w, stick, 'pointerup', 1, c);
  ok(s.x > x0 + 0.3, '찍는 동안 못 움직임');
  await waitFor(() => w.__rl.idle(), 3000);
  eq(said[0], LINES['dex.atolla']);
});

test('촬영: 걸어가다 미션 생물을 만나도 생물 설명이 먼저 나온다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw'), said = record(w), s = w.__rl.world.state;
  s.x = 21.5; s.y = 21.2;
  const stick = w.document.querySelector('#world .stick'), c = center(stick);
  touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x, y: c.y - 90 });
  await waitFor(() => s.found.has('glow2'), 3000, '흡혈오징어를 못 만남');
  touch(w, stick, 'pointerup', 1, c);
  await waitFor(() => w.__rl.idle(), 3000);
  // 들어가자마자 출발 지점을 지나던 생물이나 가는 길의 생물이 먼저 찍혔을 수는 있다(그것도 생물 설명이다)
  const at = said.indexOf(LINES['dex.vampire']), dexLines = Object.keys(LINES).filter(k => k.startsWith('dex.')).map(k => LINES[k]);
  ok(at >= 0 && said.slice(0, at).every(t => dexLines.includes(t)), `흡혈오징어 설명보다 먼저 나온 말 ${JSON.stringify(said)}`);
});

test('촬영: 설명 중에 미션이 끝나면 하던 설명만 끝까지 하고, 줄 선 설명은 건너뛰고 바로 축하한다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw');
  w.__rl.skipSay(false);
  await noRoamers(w);
  const said = [], b = w.document.querySelector('#nova .bubble');
  // 말풍선이 뜬 때를 적는다. 설명이 끝까지 나왔는지는 떠 있던 시간으로 본다
  new w.MutationObserver(() => { if (b.textContent) said.push([b.textContent, performance.now()]); }).observe(b, { childList: true, characterData: true, subtree: true });
  const ids = ['turtle', 'manta', 'clownfish', 'seahorse', 'octopus', 'nautilus', 'spidercrab'];
  w.__rl.world.fire(ids.map(species => ({ type: 'photo', species })));   // 일곱을 잇달아
  await waitFor(() => said.length, 1000, '설명이 안 나옴');
  await sleep(20);
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card', 6000, '카드 화면이 안 나옴');
  const first = said[0][0];   // 들어가자마자 지나가던 생물이 먼저 찍혔을 수도 있다
  ok(Object.keys(LINES).some(k => k.startsWith('dex.') && LINES[k] === first), `첫 말 ${first}`);
  eq(said[1][0], LINES['done.sea'], '줄 선 설명이 나왔거나 축하가 늦음');
  const shown = said[1][1] - said[0][1], want = first.length * 120 * 0.05;
  ok(shown >= want - 5, `하던 설명이 끊김 ${shown | 0}ms < ${want | 0}ms`);
  for (const id of ids) ok(progressNow().dex.includes(id), `${id}이 도감에 없음`);
  eq(progressNow().missions.sea, true);
});

test('촬영: 미션이 끝난 뒤에는 새 생물을 찍지 않고, 하던 설명이 길었으면 팡파르를 다시 울린다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw');
  await noRoamers(w);
  const said = record(w), s = w.__rl.world.state;
  const kinds = [], fx = w.__rl.world.fx, spawn = fx.spawn;
  fx.spawn = (k, o) => { kinds.push(k); return spawn(k, o); };
  beside(w, 'seahorse');
  await waitFor(() => said.includes(LINES['dex.seahorse']), 1000, '설명이 없음');
  const dex = progressNow().dex;
  w.__rl.world.fire([{ type: 'complete' }]);
  eq(kinds.filter(k => k === 'complete').length, 1);
  beside(w, 'nautilus');   // 설명을 듣는 동안 새 생물 곁으로
  await sleep(100);
  ok(w.__rl.world && !said.includes(LINES['done.sea']), '설명을 듣는 중이어야 함');
  await waitFor(() => said.includes(LINES['done.sea']), 4000, '축하가 없음');
  eq(progressNow().dex, dex, '새 생물이 도감에 더해짐');
  eq(kinds.filter(k => k === 'complete').length, 2, '오래 기다렸는데 불꽃을 다시 안 터뜨림');
});

test('촬영: 다 찾은 축하 말이 줄만 서 있다가 미션이 끝나 빠지면 기억하지 않고, 다음에 다시 나온다', async () => {
  const { DEX } = await import('../creatures.js');
  let w = await open(SEA_OK, { patch: { dex: DEX.sea.filter(k => k !== 'octopus') } });
  await w.__rl.enterWorld('sea', SEA_OK);
  await noRoamers(w);
  let said = record(w);
  w.__rl.world.fire([{ type: 'photo', species: 'octopus' }]);
  await waitFor(() => said.includes(LINES['dex.octopus']), 1000, '설명이 없음');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card', 6000, '카드 화면이 안 나옴');
  ok(!said.includes(LINES['dex.all']) && !progressNow().seen.includes('dex.all.sea'), '안 한 말을 들은 것으로 저장');
  const close = w.document.querySelector('#card .close');
  await waitFor(() => !close.hidden, 3000, '[닫기]가 안 나옴');
  close.click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 4000, '랩으로 안 돌아옴');
  await w.__rl.enterWorld('sea', SEA_OK);
  w.__rl.world.fire([{ type: 'photo', species: 'octopus' }]);
  await waitFor(() => progressNow().seen.includes('dex.all.sea'), 4000, '다음에 다시 안 나옴');
  ok(said.includes(LINES['dex.all']));
});

test('촬영: 여섯 화면 모두 고래에게 실제로 보이는 칸 범위를 넘긴다(세로는 조종 띠 위까지)', async () => {
  for (const size of [[1366, 1024], [1024, 1366], [1092, 880], [984, 1092], [812, 375], [375, 812]]) {
    const w = await openWorld('sea', 'core,screw,lamp,claw', size), h = w.__rl.world, s = h.state, update = h.life.update;
    let view = null;
    s.x = 38.5; s.y = 20.5; h.resize();   // 지도 오른쪽 끝에 카메라가 붙는 자리
    h.life.update = (dt, st, r, v) => { view = v; return update(dt, st, r, v); };
    await waitFor(() => view, 2000, '화면 범위를 안 넘김');
    const T = Math.min(...size) / 7, port = size[0] / size[1] <= 1.1, ctl = w.document.querySelector('#world .stick').parentElement;
    const bottom = port ? ctl.getBoundingClientRect().top : size[1];
    ok(Math.abs(view.w - size[0] / T) < 0.01 && Math.abs(view.h - bottom / T) < 0.05, `${size} 크기 ${view.w}x${view.h}, 기대 ${size[0] / T}x${bottom / T}`);
    ok(Math.abs(view.x + view.w - 42) < 0.01, `${size} 오른쪽 끝 ${view.x + view.w}`);
    ok(s.y > view.y && s.y < view.y + view.h, `${size} 로봇이 범위 밖`);
  }
});

test('촬영: 도감이 열려 멈춘 동안에는 고래가 화면에 있어도 안 찍히고, 닫으면 찍힌다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw'), s = w.__rl.world.state;
  s.x = 35; s.y = 14; w.__rl.world.resize();
  w.document.querySelector('#world .dexbtn').click();
  ok(w.__rl.dex.isOpen(), '도감이 안 열림');
  await sleep(60);
  const c = seaLife(w, 'spermwhale');
  c.on = true; c.down = true; c.next = 99; c.by = c.y = 13; c.x = c.bx = 35;   // 화면 한가운데
  await sleep(500);
  ok(!progressNow().dex.includes('spermwhale'), '멈췄는데 찍힘');
  eq(c.y, 13, '멈췄는데 고래가 움직임');
  w.__rl.dex.close();
  await waitFor(() => progressNow().dex.includes('spermwhale'), 2000, '닫았는데 안 찍힘');
});

test('촬영: 14종을 다 찾는 순간 한 번 축하하고 기억한다', async () => {
  const { DEX } = await import('../creatures.js');
  const w = await open(SEA_OK, { patch: { dex: DEX.sea.filter(k => k !== 'octopus') } });
  await w.__rl.enterWorld('sea', SEA_OK);
  const said = record(w);
  beside(w, 'octopus');
  await waitFor(() => progressNow().seen.includes('dex.all.sea'), 4000, '축하를 기억 안 함');
  eq(progressNow().dex.length, 14);
  ok(said.indexOf(LINES['dex.all']) > said.indexOf(LINES['dex.octopus']) && said.includes(LINES['dex.octopus']), JSON.stringify(said));
  seaLife(w, 'seahorse').lastPhoto = -99;
  beside(w, 'seahorse');
  await sleep(400);
  eq(said.filter(t => t === LINES['dex.all']).length, 1);
});

// 손가락으로만: 조이스틱으로 (tx, ty)까지 간다. path: 지나갈 칸 가운데들. 막혀서 안 움직이면 실패
async function walk(w, path, until = () => false) {
  const s = w.__rl.world.state, stick = w.document.querySelector('#world .stick'), c = center(stick);
  touch(w, stick, 'pointerdown', 1, c);
  for (const [tx, ty] of path) {
    for (let i = 0; Math.hypot(tx - s.x, ty - s.y) > 0.3 && !until(); i++) {
      ok(i < 700, `(${tx},${ty})로 가다 (${s.x.toFixed(1)},${s.y.toFixed(1)})에서 막힘`);
      const d = Math.hypot(tx - s.x, ty - s.y);
      touch(w, stick, 'pointermove', 1, { x: c.x + (tx - s.x) / d * 90, y: c.y + (ty - s.y) / d * 90 });
      await sleep(16);
    }
    if (until()) break;
  }
  touch(w, stick, 'pointerup', 1, c);
}
const press = (w, side) => { const b = w.document.querySelector(`#world .tool[data-side="${side}"]`); touch(w, b, 'pointerdown', 5, center(b)); touch(w, b, 'pointerup', 5, center(b)); };

test('처음 파츠(스크루·집게·조명)로 심해 미션을 끝까지 한다: 출동 → 생물 셋 → 조개 → 기지 → 카드 → 랩', async () => {
  const { pathTo } = await import('../rules.js');
  const { REGIONS } = await import('../regions.js');
  const robot = { body: 'core', move: 'screw', left: 'claw', right: 'lamp' };
  ok([robot.body, robot.move, robot.left, robot.right].every(p => START_PARTS.includes(p)), '처음 가진 파츠가 아님');
  const w = await open(robot, { lock: true }), d = w.document;
  w.__rl.skipSay(true);
  d.querySelector('.rg[data-region="sea"]').click();
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 5000, '심해로 출동이 안 됨');
  const s = w.__rl.world.state, R = REGIONS.sea;
  press(w, 'right');
  ok(s.lampOn, '조명이 안 켜짐');
  // 지금 자리에서 (x, y) 칸까지 칸 길을 따라간다. 나무 상자는 못 미니 돌아간다
  const crates = R.items.filter(i => i.type === 'crate');
  const map = R.map.map((row, y) => [...row].map((t, x) => (crates.some(c => c.x === x && c.y === y) ? '#' : t)).join(''));
  const go = (x, y, until) => walk(w, pathTo({ ...R, map, start: [Math.floor(s.x), Math.floor(s.y)] }, robot, x, y).map(k => k.split(',').map(n => +n + 0.5)), until);
  for (const it of R.items.filter(i => i.type === 'creature')) {
    await go(it.x, it.y, () => s.found.has(it.id));
    ok(s.found.has(it.id), `${it.species}를 못 찾음`);
    ok(progressNow().dex.includes(it.species), `${it.species}가 도감에 없음`);
  }
  const clam = s.items.find(i => i.id === 'clam');
  await go(clam.x, clam.y);
  press(w, 'left');
  ok(s.carrying.includes(clam), '조개를 못 집음');
  eq(w.__rl.completes, []);
  await go(3, 4);
  press(w, 'left');
  await waitFor(() => w.__rl.completes.length, 1000, '기지에 놓았는데 미션이 안 끝남');
  eq(w.__rl.completes, ['sea']);
  await waitFor(() => w.__rl.screen() === 'card', 6000, '카드 화면이 안 나옴');
  eq(progressNow().missions, { sea: true });
  const close = d.querySelector('#card .close');
  await waitFor(() => !close.hidden, 3000, '[닫기]가 안 나옴');
  close.click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 3000, '랩으로 안 돌아옴');
  ok(d.querySelector('.rg[data-region="sea"]').classList.contains('done'), '지도에 별이 없음');
  eq([...d.querySelectorAll('.rg.sel')].map(b => b.dataset.region), ['sea'], '돌아와도 갔던 곳이 골라져 있음');
});

// ── 공개: 화성과 심해를 연다(?lock=1이면 잠금이 걸린 채로 연다) ──
test('잠금: 화성과 심해가 열려 있고 나머지는 준비 중, 누르면 선택·출동이 안 된다', async () => {
  const w = await open(null, { lock: true });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  for (const id of ['mars', 'sea']) ok(!d.querySelector(`.rg[data-region="${id}"]`).classList.contains('soon'), `${id}가 안 열림`);
  d.querySelector('.rg[data-region="mars"]').click();
  for (const id of ['kitchen', 'town']) {
    const b = d.querySelector(`.rg[data-region="${id}"]`);
    ok(b.classList.contains('soon') && b.textContent.includes('준비 중') && b.querySelector('.lk'), `${id} 준비 중 표시`);
    b.click();
    ok(!b.classList.contains('sel') && b.getAttribute('aria-pressed') === null, `${id}가 선택됨`);
    ok(b.classList.contains('wig'), `${id} 흔들림 없음`);
  }
  await sleep(200);
  ok(!said.includes(LINES['brief.kitchen']) && !said.includes(LINES['brief.town']), '잠긴 지역 브리핑이 나옴');
  w.__rl.lab.setRegion('town');
  ok(!d.querySelector('.rg[data-region="town"]').classList.contains('sel'), 'setRegion으로 선택됨');
  // 눌러도 화성이 계속 선택 상태이고, 출동하면 화성으로 간다
  ok(d.querySelector('.rg[data-region="mars"]').classList.contains('sel'), '화성이 선택 안 됨');
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.launches.length > 0, 2000, '출동이 안 됨');
  eq(w.__rl.launches.at(-1), 'mars');
});

test('잠금: 화성은 고를 수 있다(브리핑 + 선택)', async () => {
  const w = await open(null, { lock: true });
  const d = w.document, said = record(w);
  const b = d.querySelector('.rg[data-region="mars"]');
  ok(!b.classList.contains('soon'));
  b.click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(b.classList.contains('sel') && b.getAttribute('aria-pressed') === 'true');
});

test('잠금: 처음 고른 곳은 열린 곳 가운데 아직 못 깬 곳, 다 깼어도 닫힌 곳은 아니다', async () => {
  for (const [missions, want] of [[{ mars: true }, 'sea'], [{ sea: true }, 'mars'], [{ sea: true, mars: true }, 'sea']]) {
    const w = await open(null, { lock: true, patch: { missions } });
    eq([...w.document.querySelectorAll('.rg.sel')].map(b => b.dataset.region), [want], JSON.stringify(missions));
  }
});

test('잠금: ?test=1 바로가기는 잠긴 지역도 연다(잠금은 아이 화면에만)', async () => {
  const w = await open(null);
  const d = w.document;
  ok(!d.querySelector('.rg[data-region="town"]').classList.contains('soon'));
  const lw = await open(null, { lock: true });
  const world = await lw.__rl.enterWorld('town');
  ok(world && lw.__rl.entered.includes('town'), '잠긴 지역 탐험이 안 열림');
});

const MARS_OK = { body: 'core', move: 'wheel', left: null, right: 'claw' };
test('흐름: 지도를 안 누르고 바로 출동해도 화성에 내리면 브리핑을 한 번 듣는다(이미 깬 곳은 안 함)', async () => {
  const w = await open(MARS_OK, { lock: true });
  w.__rl.skipSay(true);
  w.__rl.lab.setRegion('mars');   // 지도 단추를 누르지 않고 화성이 골라져 있는 상태
  const d = w.document, said = record(w);
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '화성 브리핑이 없음');
  ok(said.indexOf(LINES['brief.mars']) > said.indexOf(LINES.launch), '브리핑이 출동 대사보다 먼저');
  await sleep(300);
  eq(said.filter(t => t === LINES['brief.mars']).length, 1, '브리핑 횟수');
  // 이미 깬 화성: 내려도 브리핑 없음
  const w2 = await open(MARS_OK, { lock: true, patch: { missions: { mars: true } } });
  w2.__rl.skipSay(true);
  w2.__rl.lab.setRegion('mars');
  const said2 = record(w2);
  w2.document.querySelector('#go').click();
  await waitFor(() => w2.__rl.screen() === 'world' && w2.__rl.world, 3000, '탐험 화면으로 안 감');
  await sleep(400);
  ok(!said2.includes(LINES['brief.mars']), '깬 곳인데 브리핑');
});

test('흐름: 지도에서 브리핑을 끝까지 들은 뒤 출동하면 내려서 또 말하지 않는다', async () => {
  const w = await open(MARS_OK, { lock: true });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']) && w.__rl.idle(), 2000, '브리핑이 안 끝남');
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await sleep(400);
  eq(said.filter(t => t === LINES['brief.mars']).length, 1, '브리핑 횟수');
});

// ── 로봇 식당 ──
const COOK_BOT = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' };
const ALL_DISHES = 'dish-plain dish-strawberry dish-blueberry dish-cheese dish-banana dish-choco dish-kimchi dish-honey dish-pajeon'.split(' ');
async function openKitchen(patch = {}, opts = {}) {
  const w = await open(COOK_BOT, { patch, ...opts });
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
  touch(w, stick, 'pointerdown', 1, c);
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  await sleep(120);
  ok(s.x > 18.6, '안 걸음');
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
  await push(17, 10);   // 팬 앞
  eq([s.x, s.y], [17.5, 10.5]);
  eq(said, []);
  ok(!w.__rl.world.fx.list().length, '팬 앞에서 부딪힌 연출');
  await push(18, 10);   // 두 팬 사이 조리대
  await waitFor(() => said.length, 1000, '조리대 말이 없음');
  eq(said[0], LINES['blocked.counter']);
});
