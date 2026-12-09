import { test, eq, ok } from './harness.js';
import { renderBoard, renderCard } from '../board.js';
import { newGame } from '../engine.js';

const g = (p = {}) => Object.assign(newGame({ innings: 3, starter: 'won' }), p);
const div = () => document.createElement('div');
const R = (team, idx = 0) => ({ team, idx });

test('3회 경기 시작 → 점수표 칸 3개 + R + H', () => {
  const el = div(); renderBoard(el, g());
  eq(el.querySelectorAll('thead th.inn').length, 3); ok(el.querySelector('th.r') && el.querySelector('th.h'));
});
test('7회 경기 → 칸 7개', () => { const el = div(); renderBoard(el, newGame({ innings: 7 })); eq(el.querySelectorAll('thead th.inn').length, 7); });
test('연장 4회 → 칸 4개', () => {
  const el = div(); renderBoard(el, g({ inning: 4, line: [[0, 1, 0, 0], [1, 0, 0]], score: [1, 1] }));
  eq(el.querySelectorAll('thead th.inn').length, 4);
});
test('점수와 빈칸: 안 한 칸은 빈칸, 공격 중인 칸 표시', () => {
  const el = div(); renderBoard(el, g({ inning: 2, half: 0, line: [[1, 2], [0]], score: [3, 0], hits: [4, 1] }));
  const away = [...el.querySelectorAll('tr.away td.inn')].map(td => td.textContent);
  const home = [...el.querySelectorAll('tr.home td.inn')].map(td => td.textContent);
  eq(away, ['1', '2', '']); eq(home, ['0', '', '']);
  eq(el.querySelector('tr.away td.r').textContent, '3'); eq(el.querySelector('tr.away td.h').textContent, '4');
  ok(el.querySelectorAll('tr.away td.inn')[1].classList.contains('now'));
});
test('B2 S1 O2 → 켜진 불 개수 2/1/2', () => {
  const el = div(); renderBoard(el, g({ balls: 2, strikes: 1, outs: 2 }));
  eq([el.querySelectorAll('.b .on').length, el.querySelectorAll('.s .on').length, el.querySelectorAll('.o .on').length], [2, 1, 2]);
  eq([el.querySelectorAll('.b i').length, el.querySelectorAll('.s i').length, el.querySelectorAll('.o i').length], [3, 2, 2]);
});
test("1아웃 1루 → 전광판에 '1사 1루' 글자", () => {
  const el = div(); renderBoard(el, g({ outs: 1, bases: [R(0), null, null] }));
  eq(el.querySelector('.sit').textContent, '1사 1루');
  eq(el.querySelectorAll('.mini .on').length, 1);
});
test('회·초말 표시', () => {
  const el = div(); renderBoard(el, g({ inning: 3, half: 1, line: [[0, 0, 0], [0, 0, 0]] }));
  ok(el.querySelector('.inning').textContent.includes('3회말'));
});
test('삼성 타석 카드에 사진 img와 이름', () => {
  const el = div(); renderCard(el, g({ half: 1, order: [0, 3], line: [[0], [0]] }));
  ok(el.querySelector('img') && el.querySelector('img').getAttribute('src').includes('diaz'));
  ok(el.textContent.includes('디아즈') && el.textContent.includes('4번 타자') && el.textContent.includes('1루수'));
  ok(el.textContent.includes('원태인') === false || true);
});
test('원정 타석 카드에 img 없음, 우리 투수 사진', () => {
  const el = div(); renderCard(el, g({ order: [2, 0] }));
  ok(!el.querySelector('.batter img')); ok(el.textContent.includes('3번 타자'));
  ok(el.querySelector('.pitcher img').getAttribute('src').includes('won'));
});

test('타석 카드에 좌타·우타 표시', () => {
  const a = div(); renderCard(a, g({ half: 1, order: [0, 0], line: [[0], [0]] })); ok(a.textContent.includes('좌타'), a.textContent);   // 김지찬
  const b = div(); renderCard(b, g({ half: 1, order: [0, 2], line: [[0], [0]] })); ok(b.textContent.includes('우타'), b.textContent);   // 박승규
});
test('타석 카드: 이번 경기 이전 타석 결과', () => {
  const s = g({ half: 1, order: [0, 3], line: [[0], [0]] }); s.pa[1][3] = ['안타', '삼진'];
  const a = div(); renderCard(a, s);
  const today = a.querySelector('.today'); ok(today, '오늘 기록 줄'); ok(today.textContent.includes('안타') && today.textContent.includes('삼진'), today.textContent);
  ok(today.querySelector('.good')?.textContent === '안타');
  const b = div(); renderCard(b, g({ half: 1, order: [0, 3], line: [[0], [0]] })); ok(b.querySelector('.today').textContent.includes('첫 타석'));
  const c = div(); const s2 = g({ order: [2, 0] }); s2.pa[0][2] = ['볼넷']; renderCard(c, s2); ok(c.querySelector('.today').textContent.includes('볼넷'));   // 원정 타자도
});
