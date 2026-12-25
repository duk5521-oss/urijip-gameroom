// 화면 테스트(app*.test.js)가 같이 쓰는 도우미: index.html?test=1 을 iframe(아이패드 가로 1366×1024)으로 열고 손가락처럼 만진다.
import { ok } from './harness.js';
import { fresh } from '../storage.js';
import { LINES } from '../nova.js';

export { LINES };
export const KEY = 'robot-lab-progress-v1';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export let frame;

// robot을 주면 그 로봇으로 저장해 두고 연다. 첫 안내는 본 것으로 하고(intro: true면 처음 켠 것처럼),
// [랩 불 켜기]를 누르고(start: false면 안 누름) 인사가 끝나 조용해질 때까지 기다린다. patch: 저장에 덮어쓸 값
export async function open(robot, { intro = false, start = true, patch = {}, size, lock } = {}) {
  const p = { ...fresh(), ...patch };
  if (robot) p.robot = robot;
  p.introSeen = !intro;
  localStorage.setItem(KEY, JSON.stringify(p));
  const w = await reopen({ start: start && !intro, size, lock });
  if (start && !intro) await waitFor(() => w.__rl.idle(), 4000, '인사가 안 끝남');
  return w;
}
// 저장은 그대로 두고 앱을 다시 연다. start면 [랩 불 켜기]를 누른다
export async function reopen({ start = true, size = [1366, 1024], lock = false } = {}) {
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
export async function waitFor(fn, ms = 3000, msg = '기다려도 안 됨') {
  for (let t = 0; t < ms; t += 10) { if (fn()) return; await sleep(10); }
  throw new Error(msg);
}
// 노바 말풍선에 뜬 대사를 차례로 모은다(노바가 화면을 옮겨 다녀도)
export function record(w) {
  const said = [];
  const mo = new w.MutationObserver(() => {
    const b = w.document.querySelector('#nova .bubble'), t = b && b.textContent;
    if (t && t !== said[said.length - 1]) said.push(t);
  });
  mo.observe(w.document.body, { childList: true, characterData: true, subtree: true });
  return said;
}
export const saved = () => JSON.parse(localStorage.getItem(KEY)).robot;
export const cell = (w, id) => w.document.querySelector(`.shelf .cell[data-part="${id}"]`);
export const sock = (w, slot) => w.document.querySelector(`.sock[data-socket="${slot}"]`);
export const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

// 합성 pointer 이벤트로 el을 끌어 to 좌표에 놓는다
export function drag(w, el, to) {
  const from = center(el);
  const fire = (type, p) => el.dispatchEvent(new w.PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: p.x, clientY: p.y,
  }));
  fire('pointerdown', from);
  fire('pointermove', { x: from.x + 25, y: from.y + 25 });
  fire('pointermove', to);
  fire('pointerup', to);
}

// ── 탐험 화면 ──
// ?world=로 바로 탐험을 연다. 크기는 iframe 크기
export async function openWorld(region = 'mars', robot = 'core,wheel,,claw', size = [1366, 1024]) {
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
export const touch = (w, el, type, pid, p) => el.dispatchEvent(new w.PointerEvent(type, {
  bubbles: true, cancelable: true, pointerId: pid, pointerType: 'touch', isPrimary: pid === 1, clientX: p.x, clientY: p.y,
}));

export const shown = el => !!el && el.getClientRects().length > 0;
export const progressNow = () => JSON.parse(localStorage.getItem(KEY));
export const SEA_OK = { body: 'core', move: 'screw', left: 'lamp', right: 'claw' };     // 심해에 딱 맞는 로봇
export const SEA_NO_HAND = { body: 'core', move: 'screw', left: 'lamp', right: null };  // 집을 손이 없음

// 돌아다니는 생물을 치운다(우연히 지나가다 찍혀 대사가 끼어들지 않게)
export async function noRoamers(w) {
  const l = w.__rl.world.life.list;
  for (let i = l.length - 1; i >= 0; i--) if (l[i].mode !== 'still') l.splice(i, 1);
  await waitFor(() => w.__rl.idle() && !w.document.querySelector('#nova .bubble').textContent, 3000);   // 말풍선도 비워질 때까지
}

// 손가락으로만: 조이스틱으로 (tx, ty)까지 간다. path: 지나갈 칸 가운데들. 막혀서 안 움직이면 실패
export async function walk(w, path, until = () => false) {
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
// 놀이 시간을 k배로 돌린다: 한 프레임의 길이(최대 0.05초)만 늘리고 규칙은 그대로다. 먼 길을 걷는 테스트가 오래 걸리지 않게
export function hurry(w, k = 3) { const p = w.performance, real = p.now.bind(p), t0 = real(); p.now = () => t0 + (real() - t0) * k; }
export const press = (w, side) => { const b = w.document.querySelector(`#world .tool[data-side="${side}"]`); touch(w, b, 'pointerdown', 5, center(b)); touch(w, b, 'pointerup', 5, center(b)); };
