// 화면 테스트: index.html?test=1 을 iframe(아이패드 가로 1366×1024)으로 열어 랩 조립을 확인한다.
import { test, eq, ok } from './harness.js';
import { fresh } from '../storage.js';
import { START_PARTS } from '../parts.js';

const KEY = 'robot-lab-progress-v1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let frame;

// robot을 주면 그 로봇으로 저장해 두고 연다
async function open(robot) {
  const p = fresh();
  if (robot) p.robot = robot;
  localStorage.setItem(KEY, JSON.stringify(p));
  if (frame) frame.remove();
  frame = document.createElement('iframe');
  frame.style.cssText = 'width:1366px;height:1024px;position:fixed;left:-3000px;top:0;border:0';
  frame.src = `index.html?test=1&v=${Date.now()}`;
  document.body.append(frame);
  for (let i = 0; i < 400; i++) {
    await sleep(25);
    const w = frame.contentWindow;
    if (w && w.__rl && w.__rl.ready) { await sleep(50); return w; }
  }
  throw new Error('랩 화면이 안 열림');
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
