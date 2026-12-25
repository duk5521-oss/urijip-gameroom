// 식당 화면 테스트가 함께 쓰는 것(appkitchen, apporder)
import { eq, ok } from './harness.js';
import { START_PARTS } from '../parts.js';
import { STAGES } from '../dishes.js';
import { open, waitFor, sleep, press, LINES } from './apphelp.js';

export const COOK_BOT = { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' };
// 손님 served명까지 드린 저장(그때까지 받은 파츠도 소개까지 끝났고, 딱 3·7·12명이면 마지막 천만 아직이다)
export function after(served, more = {}) {
  const got = STAGES.filter(o => o.at <= served);
  return { served, missions: served >= 3 ? { kitchen: true } : {}, boxes: got.map(o => o.box), owned: [...START_PARTS, ...got.map(o => o.part)], seen: [...got.map(o => `newpart.${o.part}`), ...got.filter(o => o.at < served).map(o => `menu.${o.at}`)], ...more };
}
// 휴대폰 가로 크기로 연다: 그리는 화면이 작아 빨리 끝난다(화면 크기별 배치는 layoutcheck.js가 잰다)
export async function openKitchen(patch = {}) {
  const w = await open(COOK_BOT, { patch, size: [812, 375] });
  w.__rl.skipSay(true);
  await w.__rl.enterWorld('kitchen', COOK_BOT);
  return w;
}
// 손님 자리 옆에 서서, 들고 있는 음식을 버튼으로 드린다(음식은 손에 쥐여 준다). dish를 주면 손님이 그것을 주문한 것으로 한다
export async function serve(w, i, dish) {
  const s = w.__rl.world.state, seat = s.kitchen.seats[i];
  // 먹고·나가고·새로 앉는 시간은 빨리 감는다(차례는 그대로 거친다)
  await waitFor(() => { if (seat.mood !== 'wait') seat.t = 99; return seat.mood === 'wait'; }, 9000, `${i}번 손님이 안 앉음`);
  const [dx, dy] = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([x, y]) => s.tiles[seat.y + y][seat.x + x] === '.');
  s.go = null; s.next = null;
  s.x = seat.x + dx + 0.5; s.y = seat.y + dy + 0.5; s.facing = [-dx, -dy];
  if (dish) seat.dish = dish;
  s.kitchen.hold = [{ kind: 'dish', id: seat.dish }];
  const id = s.kitchen.hold[0].id;
  press(w, 'left');
  eq(seat.mood, 'eat', '음식을 못 드림');
  await sleep(40);
  return id;
}
export const tray = w => w.document.querySelector('#world .tray');
// 은쟁반(4.2초)과 저절로 도는 시간을 빨리 감는다
export const rush = (w, k = 8) => { const real = w.setTimeout.bind(w); w.setTimeout = (fn, ms, ...a) => real(fn, ms > 3000 ? ms / k : ms, ...a); };
export const cardUp = (w, ms = 9000) => waitFor(() => w.__rl.screen() === 'card' && !w.document.querySelector('#card .acts').hidden, ms, '카드가 안 나옴');
// 은쟁반의 소리: 뚜껑 → 새 파츠가 차례로 났고, 그다음에 노바가 말을 시작했다
export async function trayCues(w, said, line, msg) {
  await waitFor(() => tray(w), 9000, `${msg}: 은쟁반이 안 나옴`);
  const heard = () => w.__rl.sound().played + w.__rl.sound().dropped, before = heard();
  eq(said.includes(LINES[line]), false, `${msg}: 말이 먼저 나옴`);
  await waitFor(() => said.includes(LINES[line]), 3000, `${msg}: 선물 말이 없음`);
  eq(w.__rl.sound().recent.slice(before - heard()), ['lid', 'newpart'], `${msg}: 말하기 전에 난 소리`);
}
export const pick = (w, v) => w.document.querySelector(`#card .acts [data-pick="${v}"]`).click();
export const inOrder = (said, keys) => { const at = keys.map(k => said.indexOf(LINES[k])); ok(at.every((v, i) => v >= 0 && (!i || v > at[i - 1])), `차례 ${keys} ${at} ${JSON.stringify(said)}`); };

// 랩에서 지역을 골라 출동한다. 탐험 화면이 뜨자마자 돌아온다
export async function goTo(w, id) {
  const d = w.document;
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 6000, '랩이 아님');
  d.querySelector(`.rg[data-region="${id}"]`).click(); d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 6000, `${id}로 안 감`);
}

// 노바를 느리게(배율 k) 해서 말하는 동안·축하하는 동안 음식을 드릴 틈을 만든다
export const novaPace = async (w, k) => (await w.eval(`import(${JSON.stringify(new URL('../nova.js', import.meta.url).href)})`))._setTimeScale(k);
