import { test, eq, ok } from './harness.js';
import { newGame, applyCall, applyInPlay, applySteal, makeRng } from '../engine.js';
import { describe, situation, situationCalls, introCalls, pitcherCalls, VOICE_KEYS } from '../calls.js';
import { playGame } from './sim.js';

const g = (p = {}) => Object.assign(newGame({ innings: 3, starter: 'won' }), p);
const R = (team, idx = 0) => ({ team, idx });
const D = (s, r) => describe(r.events, r.state, s);
const tail = (a, n) => a.slice(a.length - n);

test('situation 문구', () => {
  eq(situation(g({ outs: 1, bases: [R(0), null, null] })), '1사 1루');
  eq(situation(g({ outs: 2, bases: [null, R(0), R(0, 1)] })), '2사 2, 3루');
  eq(situation(g({ outs: 0, bases: [R(0), R(0, 1), R(0, 2)] })), '무사 만루');
  eq(situation(g({ outs: 2 })), '2사 주자 없음');
  eq(situation(g({ outs: 1, bases: [R(0), null, R(0, 2)] })), '1사 1, 3루');
  eq(situation(g({ outs: 0, bases: [R(0), R(0, 1), null] })), '무사 1, 2루');
  eq(situation(g({ over: true })), '');
});
test('situationCalls', () => {
  // 아웃·주자를 따로 읽지 않고 한 문장(한 녹음)으로
  eq(situationCalls(g({ outs: 1, bases: [R(0), null, null] })), ['1사 1루']);
  eq(situationCalls(g({ bases: [R(0), R(0), R(0)] })), ['무사 만루']);
  eq(situationCalls(g({ outs: 2 })), ['2사 주자 없음']);
  eq(situationCalls(g({ over: true })), []);
});
test('유격수 땅볼 아웃 → calls', () => {
  const s = g(); const d = D(s, applyInPlay(s, { type: 'ground', pos: 6, hit: 0 }));
  eq(d.calls, ['유격수 땅볼!', '아웃!', '1사 주자 없음']);
  ok(d.msg.startsWith('유격수 땅볼! 1루에서 아웃'), d.msg); ok(d.msg.includes('1사 주자 없음'), d.msg);
});
test('볼넷', () => {
  const s = g({ balls: 3 }); const d = D(s, applyCall(s, 'ball'));
  eq(d.calls, ['볼!', '볼넷!', '무사 1루']); ok(d.msg.startsWith('볼 4개! 볼넷, 1루로 걸어가요'), d.msg);
});
test('볼 하나에는 상황 없음', () => {
  const s = g(); const d = D(s, applyCall(s, 'ball'));
  eq(d.calls, ['볼!']); ok(!d.msg.includes('무사'), d.msg);
});
test('2스트라이크 파울 → 그대로', () => {
  const s = g({ strikes: 2 }); const d = D(s, applyCall(s, 'foul'));
  eq(d.calls, ['파울!']); eq(d.msg, '파울! 스트라이크가 2개라 그대로예요');
});
test('삼진: 헛스윙/루킹/번트 파울', () => {
  const s = g({ strikes: 2 });
  eq(D(s, applyCall(s, 'swingMiss')).calls.slice(0, 2), ['헛스윙!', '삼진 아웃!']);
  eq(D(s, applyCall(s, 'strike')).calls.slice(0, 2), ['스트라이크!', '삼진 아웃!']);
  const b = D(s, applyCall(s, 'buntFoul')); eq(b.calls.slice(0, 2), ['파울!', '삼진 아웃!']); ok(b.msg.includes('번트'), b.msg);
});
test('3아웃 공수교대', () => {
  const s = g({ outs: 2 }); const d = D(s, applyInPlay(s, { type: 'fly', pos: 8, hit: 0 }));
  eq(d.calls, ['중견수 뜬공!', '아웃!', '공수 교대!']); ok(d.msg.includes('아웃 3개! 공수교대'), d.msg);
});
test('단타 후 calls 끝이 situationCalls', () => {
  const s = g({ bases: [R(0, 5), null, null], order: [6, 0] }); const r = applyInPlay(s, { type: 'line', pos: 8, hit: 1 });
  const d = D(s, r); eq(d.calls[0], '안타!'); eq(tail(d.calls, 1), situationCalls(r.state)); eq(tail(d.calls, 1), ['무사 1, 2루']);
});
test('만루 홈런 → 만루 홈런!(홈런! 대신)', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1), R(1, 1), R(1, 2)], order: [0, 3] });
  const d = D(s, applyInPlay(s, { type: 'fly', pos: 8, hit: 4 }));
  ok(d.calls.includes('만루 홈런!') && !d.calls.includes('홈런!'), d.calls.join()); ok(d.msg.includes('4점'), d.msg);
});
test('끝내기 → 끝내기!와 삼성 라이온즈 승리!', () => {
  const s = g({ inning: 3, half: 1, score: [2, 2], line: [[1, 1, 0], [1, 1, 0]], bases: [null, null, R(1, 2)], order: [0, 3] });
  const d = D(s, applyInPlay(s, { type: 'line', pos: 7, hit: 1 }));
  ok(d.calls.includes('끝내기!') && d.calls.includes('삼성 라이온즈 승리!'), d.calls.join()); ok(!d.calls.some(c => c.startsWith('무사')));
});
test('원정 승리', () => {
  const s = g({ inning: 3, half: 1, outs: 2, strikes: 2, score: [3, 1], line: [[1, 1, 1], [1, 0, 0]] });
  const d = D(s, applyCall(s, 'strike')); ok(d.calls.includes('원정팀 승리!') && d.calls.includes('경기 끝!'), d.calls.join());
});
test('연장전 외침', () => {
  const s = g({ inning: 3, half: 1, outs: 2, strikes: 2, score: [1, 1], line: [[1, 0, 0], [0, 1, 0]] });
  ok(D(s, applyCall(s, 'strike')).calls.includes('연장전!'));
});
test('도루 성공·실패', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1), null, null], order: [0, 1] });
  eq(D(s, applySteal(s, true)).calls, ['도루 성공!', '세이프!', '무사 2루']);
  eq(D(s, applySteal(s, false)).calls, ['도루 실패!', '1사 주자 없음']);
});
test('병살, 희생 플라이, 희생 번트', () => {
  let s = g({ bases: [R(0), null, null], order: [1, 0] });
  eq(D(s, applyInPlay(s, { type: 'ground', pos: 4, hit: 0 })).calls.slice(0, 2), ['2루수 땅볼!', '병살!']);
  s = g({ outs: 1, bases: [null, null, R(0)], order: [3, 0] });
  eq(D(s, applyInPlay(s, { type: 'fly', pos: 9, hit: 0 })).calls.slice(0, 2), ['우익수 뜬공!', '희생 플라이!']);
  s = g({ half: 1, line: [[0], [0]], bases: [R(1), null, null], order: [0, 1] });
  eq(D(s, applyInPlay(s, { type: 'bunt', pos: 1, hit: 0 })).calls[0], '희생 번트!');
  eq(D(s, applyInPlay(s, { type: 'bunt', pos: 5, hit: 1 })).calls[0], '번트 안타!');
});
test('타자·투수 소개', () => {
  eq(introCalls(1, 3), ['4번 타자 1루수 디아즈!']); eq(introCalls(0, 3), []);   // 원정 타자는 외치지 않음
  eq(pitcherCalls('won'), ['선발 투수', '원태인']); eq(pitcherCalls('kimjy'), ['마무리 투수', '김재윤']);
});
test('시뮬레이션 200판: 모든 calls 키가 VOICE_KEYS에 있고 msg는 30자 이하', () => {
  const keys = new Set(VOICE_KEYS), missing = new Set(), long = [];
  const rng = makeRng(77);
  for (let i = 0; i < 200; i++) playGame({ innings: 3, rng, defense: 'random', offense: 'random', onResult: (r, prev) => {
    const d = describe(r.events, r.state, prev);
    d.calls.forEach(k => keys.has(k) || missing.add(k));
    if (d.msg.length > 30) long.push(d.msg);
    for (const e of r.events) {
      if (e.t === 'batter') introCalls(e.team, e.idx).forEach(k => keys.has(k) || missing.add(k));
      if (e.t === 'closer') pitcherCalls(e.id).forEach(k => keys.has(k) || missing.add(k));
    }
  } });
  ok(!missing.size, '없는 키: ' + [...missing].join(', '));
  ok(!long.length, '긴 문구: ' + long.slice(0, 3).join(' / '));
});
test('VOICE_KEYS: 중복 없음, 수비수×타구 27개 포함', () => {
  eq(new Set(VOICE_KEYS).size, VOICE_KEYS.length);
  ok(VOICE_KEYS.includes('3루수 라인드라이브!') && VOICE_KEYS.includes('투수 땅볼!'));
  ok(VOICE_KEYS.includes('플레이 볼!') && VOICE_KEYS.includes('9번 타자 2루수 류지혁!') && VOICE_KEYS.includes('후라도'));
});

test('2루 포스 아웃 설명: "2루에서 아웃", 상황 1사 1루', () => {
  const s = g({ bases: [R(0, 0), null, null], order: [1, 0] });
  const r = applyInPlay(s, { type: 'ground', pos: 6, hit: 0, gp: 'force' });
  const d = describe(r.events, r.state, s);
  ok(d.msg.startsWith('유격수 땅볼! 2루에서 아웃'), d.msg); ok(d.msg.endsWith('1사 1루'), d.msg); ok(d.msg.length <= 30, d.msg);
});
test('1루 아웃 + 진루 설명: "주자 앞으로", 상황 1사 2루', () => {
  const s = g({ bases: [R(0, 0), null, null], order: [1, 0] });
  const r = applyInPlay(s, { type: 'ground', pos: 5, hit: 0, gp: 'first' });
  const d = describe(r.events, r.state, s);
  ok(d.msg.includes('주자 앞으로'), d.msg); ok(d.msg.endsWith('1사 2루'), d.msg); ok(d.msg.length <= 30, d.msg);
});
test('상황 24가지(아웃 3 × 주자 8)가 모두 한 문장씩 녹음 목록에', () => {
  const combos = [];
  for (const o of ['무사', '1사', '2사']) for (const b of ['주자 없음', '1루', '2루', '3루', '1, 2루', '1, 3루', '2, 3루', '만루']) combos.push(`${o} ${b}`);
  ok(combos.every(c => VOICE_KEYS.includes(c)), combos.filter(c => !VOICE_KEYS.includes(c)).join());
  ok(!VOICE_KEYS.includes('무사') && !VOICE_KEYS.includes('주자 없음'));   // 따로 읽던 조각은 뺌
});
test('도루: 그 공의 판정을 먼저 외치고 도루 결과', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  eq(D(s, applySteal(s, true, 'strike')).calls, ['스트라이크!', '도루 성공!', '세이프!', '무사 2루']);
  eq(D(s, applySteal(s, false, 'ball')).calls, ['볼!', '도루 실패!', '1사 주자 없음']);
  const k = g({ ...s, strikes: 2 });
  const d = D(k, applySteal(k, false, 'strike'));
  eq(d.calls, ['스트라이크!', '삼진 아웃!', '도루 실패!', '2사 주자 없음']); ok(d.msg.includes('삼진'), d.msg);
  const w = g({ ...s, balls: 3 });
  eq(D(w, applySteal(w, true, 'ball')).calls, ['볼!', '볼넷!', '무사 1, 2루']);
});
test('삼성 타자 소개는 한 문장: 타순·포지션·이름', () => {
  eq(introCalls(1, 0), ['1번 타자 중견수 김지찬!']);
  eq(introCalls(1, 4), ['5번 타자 지명타자 최형우!']);
  for (let i = 0; i < 9; i++) ok(VOICE_KEYS.includes(introCalls(1, i)[0]));
  ok(!VOICE_KEYS.includes('1번 타자') && !VOICE_KEYS.includes('김지찬'));   // 따로 읽던 조각은 뺌
});
