import { test, eq, ok } from './harness.js';
import { initField, playEvents, setRunners, FIELD_POS, BASE_POS } from '../field.js';
import { newGame, applyInPlay, applySteal, applyCall } from '../engine.js';

const NS = 'http://www.w3.org/2000/svg';
function mk() { const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 1000 1000'); document.body.append(svg); svg.style.cssText = 'position:fixed;left:-2000px;width:300px;height:300px'; initField(svg); return svg; }
const R = (team, idx = 0) => ({ team, idx });
const g = (p = {}) => Object.assign(newGame({ innings: 3, starter: 'won' }), p);
const pos = el => [+el.getAttribute('data-x'), +el.getAttribute('data-y')];
const near = (a, b, tol = 5) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol;

test('initField 후 수비수 9명', () => { const svg = mk(); eq(svg.querySelectorAll('[data-pos]').length, 9); ok(FIELD_POS[6] && BASE_POS['2B']); svg.remove(); });
test('setRunners(만루) → 토큰 3개', () => {
  const svg = mk(); setRunners(g({ bases: [R(0, 1), R(0, 2), R(0, 3)] }));
  eq(svg.querySelectorAll('.runner').length, 3); svg.remove();
});
test('run 이벤트 후 주자 토큰이 목적 베이스 근처', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  setRunners(s);
  const r = applySteal(s, true);
  await playEvents(r.events, r.state, { fast: true });
  const tok = svg.querySelector('.runner[data-runner="1-0"]');
  ok(tok, '토큰 없음'); ok(near(pos(tok), BASE_POS['2B']), JSON.stringify(pos(tok))); svg.remove();
});
test('2루타: 타자 토큰이 2루에', async () => {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'line', pos: 7, hit: 2 });
  await playEvents(r.events, r.state, { fast: true });
  ok(near(pos(svg.querySelector('.runner[data-runner="0-4"]')), BASE_POS['2B'])); svg.remove();
});
test('field 이벤트 → 해당 수비수 .lit', async () => {
  const svg = mk(); const s = g(); setRunners(s);
  const r = applyInPlay(s, { type: 'ground', pos: 6, hit: 0 });
  await playEvents(r.events, r.state, { fast: true });
  ok(svg.querySelector('[data-pos="6"]').classList.contains('lit')); ok(!svg.querySelector('[data-pos="5"]').classList.contains('lit')); svg.remove();
});
test('홈런: 주자 모두 사라짐, 토큰 0개', async () => {
  const svg = mk(); const s = g({ bases: [R(0, 1), null, R(0, 2)], order: [3, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 4 });
  await playEvents(r.events, r.state, { fast: true });
  eq(svg.querySelectorAll('.runner').length, 0); svg.remove();
});
test('3아웃 공수교대 → 주자 비우고 수비 색 바뀜', async () => {
  const svg = mk(); const s = g({ outs: 2, strikes: 2, bases: [R(0, 1), null, null] }); setRunners(s);
  ok(svg.querySelector('[data-pos="6"]').classList.contains('home'));
  const r = applyCall(s, 'strike');
  await playEvents(r.events, r.state, { fast: true });
  eq(svg.querySelectorAll('.runner').length, 0); ok(svg.querySelector('[data-pos="6"]').classList.contains('away')); svg.remove();
});
test('도루 실패 → 주자 없어짐, 아웃 표시', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] }); setRunners(s);
  const r = applySteal(s, false);
  await playEvents(r.events, r.state, { fast: true });
  eq(svg.querySelectorAll('.runner').length, 0); ok(svg.querySelector('.badge')?.textContent.includes('아웃')); svg.remove();
});
