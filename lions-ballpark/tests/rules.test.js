import { test, eq, ok } from './harness.js';
import { newGame, applyCall, applyInPlay, applySteal, canSteal, battingTeam, currentBatter, pitch, steal, makeRng } from '../engine.js';

const g = (patch = {}) => Object.assign(newGame({ innings: 3, starter: 'won' }), patch);
const R = (team, idx = 0) => ({ team, idx });
const has = (r, t, pred = () => true) => r.events.some(e => e.t === t && pred(e));
const seq = (s, calls) => { let r = { state: s, events: [] }; const all = []; for (const c of calls) { r = applyCall(r.state, c); all.push(...r.events); } return { state: r.state, events: all }; };

test('새 경기: 1회초, 0아웃, 원정 공격', () => {
  const s = g();
  eq([s.inning, s.half, s.outs, s.balls, s.strikes], [1, 0, 0, 0, 0]);
  eq(battingTeam(s), 0); eq(currentBatter(s), { team: 0, idx: 0 });
  eq(s.pitcher, 'won'); eq(s.score, [0, 0]); eq(s.line, [[0], []]);
});
test('볼 4개 → 볼넷, 1루 주자 생김, 카운트 0-0', () => {
  const r = seq(g(), ['ball', 'ball', 'ball', 'ball']);
  ok(has(r, 'walk'));
  eq(r.state.bases[0], R(0, 0)); eq([r.state.balls, r.state.strikes], [0, 0]);
  eq(currentBatter(r.state), { team: 0, idx: 1 }); ok(has(r, 'batter', e => e.idx === 1));
});
test('만루 볼넷 → 밀어내기 1점', () => {
  const s = g({ balls: 3, bases: [R(0, 6), R(0, 7), R(0, 8)] });
  const r = applyCall(s, 'ball');
  eq(r.state.score[0], 1); eq(r.state.line[0][0], 1);
  eq(r.state.bases, [R(0, 0), R(0, 6), R(0, 7)]);
  ok(has(r, 'score', e => e.n === 1 && e.team === 0));
});
test('몸에 맞는 공 → 1루로', () => {
  const r = applyCall(g({ strikes: 2 }), 'hbp');
  ok(has(r, 'hbp')); eq(r.state.bases[0], R(0, 0)); eq(r.state.strikes, 0);
});
test('2스트라이크 파울 → 스트라이크 그대로 2', () => {
  const r = applyCall(g({ strikes: 2 }), 'foul');
  eq(r.state.strikes, 2); eq(r.state.outs, 0); ok(has(r, 'call', e => e.call === 'foul'));
});
test('파울은 스트라이크 2개까지 올라감', () => {
  eq(applyCall(g({ strikes: 1 }), 'foul').state.strikes, 2);
});
test('2스트라이크 번트 파울 → 삼진', () => {
  const r = applyCall(g({ strikes: 2 }), 'buntFoul');
  ok(has(r, 'strikeout', e => e.looking === false)); eq(r.state.outs, 1);
});
test('스트라이크 3개(루킹) → strikeout looking:true', () => {
  const r = seq(g(), ['strike', 'strike', 'strike']);
  ok(has(r, 'strikeout', e => e.looking === true)); eq(r.state.outs, 1);
  eq([r.state.balls, r.state.strikes], [0, 0]);
});
test('헛스윙 삼진 → looking:false', () => {
  ok(has(applyCall(g({ strikes: 2 }), 'swingMiss'), 'strikeout', e => e.looking === false));
});
test('3아웃 → 공수교대, 주자 비움, half 바뀜, side 이벤트', () => {
  const r = applyCall(g({ outs: 2, strikes: 2, bases: [R(0, 3), null, R(0, 1)] }), 'strike');
  eq(r.state.half, 1); eq(r.state.outs, 0); eq(r.state.bases, [null, null, null]);
  ok(has(r, 'side', e => e.inning === 1 && e.half === 1));
  eq(r.state.line, [[0], [0]]); eq(currentBatter(r.state), { team: 1, idx: 0 });
  ok(has(r, 'batter', e => e.team === 1 && e.idx === 0));
});
test('타순이 이어짐: 다음 이닝은 다음 타자부터', () => {
  const s = g({ half: 1, outs: 2, strikes: 2, order: [4, 6], line: [[0], [0]] });
  const r = applyCall(s, 'swingMiss');
  eq(r.state.order[1], 7); eq(r.state.inning, 2); eq(r.state.half, 0); eq(currentBatter(r.state), { team: 0, idx: 4 });
});
test('단타: 1루·2루 주자 → 2루 주자 홈인, 1루 주자 2루, 타자 1루', () => {
  const r = applyInPlay(g({ bases: [R(0, 5), R(0, 4), null], order: [6, 0] }), { type: 'line', pos: 8, hit: 1 });
  eq(r.state.bases, [R(0, 6), R(0, 5), null]); eq(r.state.score[0], 1); eq(r.state.hits[0], 1);
  ok(has(r, 'hit', e => e.bases === 1)); ok(has(r, 'run', e => e.from === 2 && e.to === 4));
});
test('2루타: 1루 주자는 3루', () => {
  const r = applyInPlay(g({ bases: [R(0, 5), null, null], order: [6, 0] }), { type: 'fly', pos: 7, hit: 2 });
  eq(r.state.bases, [null, R(0, 6), R(0, 5)]); eq(r.state.score[0], 0);
});
test('3루타: 주자 모두 홈', () => {
  const r = applyInPlay(g({ bases: [R(0, 5), R(0, 4), null], order: [6, 0] }), { type: 'line', pos: 9, hit: 3 });
  eq(r.state.bases, [null, null, R(0, 6)]); eq(r.state.score[0], 2);
});
test('홈런 만루 → 4점, hit 이벤트 grand:true, hr 증가', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), R(1, 1), R(1, 2)], order: [0, 3] });
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 4 });
  eq(r.state.score[1], 4); eq(r.state.hr[1], 1); eq(r.state.bases, [null, null, null]);
  ok(has(r, 'hit', e => e.bases === 4 && e.grand === true)); ok(has(r, 'score', e => e.n === 4));
});
test('솔로 홈런은 grand:false', () => {
  ok(has(applyInPlay(g(), { type: 'fly', pos: 7, hit: 4 }), 'hit', e => e.grand === false));
});
test('1루 주자 0아웃 땅볼 → 병살, outs 2', () => {
  const r = applyInPlay(g({ bases: [R(0, 0), null, null], order: [1, 0] }), { type: 'ground', pos: 6, hit: 0 });
  eq(r.state.outs, 2); eq(r.state.bases, [null, null, null]); ok(has(r, 'out', e => e.how === 'dp'));
  ok(has(r, 'throw', e => e.to === '2B')); ok(has(r, 'throw', e => e.to === '1B'));
});
test('주자 없이 땅볼 → 1루 송구 아웃', () => {
  const r = applyInPlay(g(), { type: 'ground', pos: 6, hit: 0 });
  eq(r.state.outs, 1); ok(has(r, 'out', e => e.how === 'ground' && e.pos === 6));
  ok(has(r, 'field', e => e.pos === 6)); ok(has(r, 'throw', e => e.from === 6 && e.to === '1B'));
});
test('3루 주자 1아웃 뜬공 → 희생플라이 1점, outs 2', () => {
  const r = applyInPlay(g({ outs: 1, bases: [null, null, R(0, 2)], order: [3, 0] }), { type: 'fly', pos: 9, hit: 0 });
  eq(r.state.outs, 2); eq(r.state.score[0], 1); eq(r.state.bases, [null, null, null]);
  ok(has(r, 'out', e => e.how === 'sacFly'));
});
test('2아웃 뜬공 3루 주자 → 득점 없이 공수교대', () => {
  const r = applyInPlay(g({ outs: 2, bases: [null, null, R(0, 2)] }), { type: 'fly', pos: 9, hit: 0 });
  eq(r.state.score[0], 0); eq(r.state.half, 1);
});
test('희생번트: 타자 아웃, 주자 한 베이스씩', () => {
  const r = applyInPlay(g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] }), { type: 'bunt', pos: 1, hit: 0 });
  eq(r.state.outs, 1); eq(r.state.bases, [null, R(1, 0), null]); ok(has(r, 'out', e => e.how === 'sacBunt'));
});
test('번트 안타: 모두 한 베이스씩', () => {
  const r = applyInPlay(g({ bases: [null, R(0, 0), null], order: [1, 0] }), { type: 'bunt', pos: 5, hit: 1 });
  eq(r.state.bases, [R(0, 1), null, R(0, 0)]); eq(r.state.score[0], 0);
});
test('3회 경기 3회초 끝에 삼성 리드 → 경기 끝, winner 1, 말 없음', () => {
  const s = g({ inning: 3, outs: 2, strikes: 2, score: [1, 3], line: [[0, 1, 0], [2, 1]] });
  const r = applyCall(s, 'swingMiss');
  ok(r.state.over); eq(r.state.winner, 1); eq(r.state.walkoff, false);
  ok(has(r, 'gameOver', e => e.winner === 1 && e.walkoff === false)); eq(r.state.line[1].length, 2);
  ok(!has(r, 'batter'));
});
test('3회말 동점에서 삼성 득점 → 즉시 끝내기 walkoff:true', () => {
  const s = g({ inning: 3, half: 1, score: [2, 2], line: [[1, 1, 0], [1, 1, 0]], bases: [null, null, R(1, 2)], order: [0, 3] });
  const r = applyInPlay(s, { type: 'line', pos: 7, hit: 1 });
  ok(r.state.over); eq(r.state.winner, 1); eq(r.state.walkoff, true); eq(r.state.score, [2, 3]);
  ok(has(r, 'gameOver', e => e.walkoff === true));
});
test('3회말 끝 원정 리드 → 원정 승리', () => {
  const s = g({ inning: 3, half: 1, outs: 2, strikes: 2, score: [3, 1], line: [[1, 1, 1], [1, 0, 0]] });
  const r = applyCall(s, 'strike');
  ok(r.state.over); eq(r.state.winner, 0);
});
test('3회말 끝 동점 → 4회초(연장) 시작', () => {
  const s = g({ inning: 3, half: 1, outs: 2, strikes: 2, score: [1, 1], line: [[1, 0, 0], [0, 1, 0]] });
  const r = applyCall(s, 'strike');
  ok(!r.state.over); eq([r.state.inning, r.state.half], [4, 0]); eq(r.state.line[0].length, 4);
  ok(has(r, 'side', e => e.inning === 4 && e.half === 0));
});
test('연장 4회말 끝내기', () => {
  const s = g({ inning: 4, half: 1, score: [1, 1], line: [[1, 0, 0, 0], [0, 1, 0, 0]], order: [0, 2] });
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 4 });
  ok(r.state.over); eq(r.state.walkoff, true);
});
test('3회초 시작 때 삼성 리드 → 마무리 등판 closer 이벤트, 한 번만', () => {
  const s = g({ inning: 2, half: 1, outs: 2, strikes: 2, score: [0, 2], line: [[0, 0], [2, 0]] });
  const r = applyCall(s, 'strike');
  ok(has(r, 'closer', e => e.id === 'kimjy')); eq(r.state.pitcher, 'kimjy'); ok(r.state.closerIn);
  const r2 = seq(r.state, ['strike', 'strike', 'strike']);
  ok(!has(r2, 'closer'));
});
test('삼성이 지고 있으면 마무리 안 나옴', () => {
  const s = g({ inning: 2, half: 1, outs: 2, strikes: 2, score: [2, 0], line: [[2, 0], [0, 0]] });
  const r = applyCall(s, 'strike');
  ok(!has(r, 'closer')); eq(r.state.pitcher, 'won');
});
test('도루 성공 → 1루 주자 2루', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  const r = applySteal(s, true);
  eq(r.state.bases, [null, R(1, 0), null]); ok(has(r, 'steal', e => e.from === 1 && e.ok));
  eq(currentBatter(r.state), { team: 1, idx: 1 });
});
test('도루 실패 → 주자 없어지고 outs+1', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  const r = applySteal(s, false);
  eq(r.state.bases, [null, null, null]); eq(r.state.outs, 1); ok(has(r, 'out', e => e.how === 'caught'));
});
test('2아웃 도루 실패 → 공수교대, 다음 이닝은 그 타자부터', () => {
  const s = g({ half: 1, outs: 2, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  const r = applySteal(s, false);
  eq([r.state.inning, r.state.half], [2, 0]); eq(r.state.order[1], 1);
});
test('canSteal: 초에는 false, 말 1루 주자+2루 빔이면 true, 만루면 false', () => {
  ok(!canSteal(g({ bases: [R(0, 0), null, null] })));
  ok(canSteal(g({ half: 1, bases: [R(1, 0), null, null] })));
  ok(canSteal(g({ half: 1, bases: [null, R(1, 0), null] })));
  ok(!canSteal(g({ half: 1, bases: [R(1, 0), R(1, 1), R(1, 2)] })));
  ok(!canSteal(g({ half: 1, bases: [null, null, R(1, 0)] })));
  ok(!canSteal(g({ half: 1 })));
});
test('입력 상태를 바꾸지 않음', () => {
  const s = g({ balls: 3, bases: [R(0, 1), R(0, 2), R(0, 3)] });
  const before = JSON.stringify(s);
  applyCall(s, 'ball'); applyInPlay(s, { type: 'fly', pos: 8, hit: 4 }); applySteal(g({ half: 1, bases: [R(1, 0), null, null] }), true);
  eq(JSON.stringify(s), before);
});
test('끝난 경기에는 아무 일도 없음', () => {
  const s = g({ over: true, winner: 1 });
  const r = applyCall(s, 'ball'); eq(r.events, []); eq(r.state, s);
});

// 리뷰 #3: 1루 주자 땅볼이 늘 병살은 아님
test('땅볼 gp:force → 1루 주자 2루에서 아웃, 타자 1루 세이프', () => {
  const r = applyInPlay(g({ bases: [R(0, 0), null, null], order: [1, 0] }), { type: 'ground', pos: 6, hit: 0, gp: 'force' });
  eq(r.state.outs, 1); eq(r.state.bases, [R(0, 1), null, null]);
  ok(has(r, 'out', e => e.how === 'force')); ok(has(r, 'throw', e => e.to === '2B'));
});
test('땅볼 gp:force 만루 → 2·3루 주자 밀려 1점', () => {
  const r = applyInPlay(g({ bases: [R(0, 0), R(0, 1), R(0, 2)], order: [3, 0] }), { type: 'ground', pos: 4, hit: 0, gp: 'force' });
  eq(r.state.outs, 1); eq(r.state.score[0], 1); eq(r.state.bases, [R(0, 3), null, R(0, 1)]);
});
test('땅볼 gp:first → 1루에서 아웃, 주자 한 베이스씩', () => {
  const r = applyInPlay(g({ bases: [R(0, 0), null, null], order: [1, 0] }), { type: 'ground', pos: 5, hit: 0, gp: 'first' });
  eq(r.state.outs, 1); eq(r.state.bases, [null, R(0, 0), null]);
  ok(has(r, 'out', e => e.how === 'ground')); ok(has(r, 'throw', e => e.to === '1B'));
});
test('실제 투구에서 병살 상황 땅볼 아웃의 병살 비율은 25~50%', () => {
  let rng = makeRng(7), dp = 0, n = 0;
  for (let i = 0; i < 6000 && n < 400; i++) {
    const s = g({ bases: [R(0, 0), null, null], order: [1, 0], balls: 0, strikes: 0 });
    const r = pitch(s, 'slider', rng);
    const o = r.events.find(e => e.t === 'out'); const c = r.events.find(e => e.t === 'contact');
    if (o && c && c.type === 'ground') { n++; if (o.how === 'dp') dp++; }
  }
  ok(n >= 100, `표본 ${n}`); ok(dp / n > 0.25 && dp / n < 0.5, `병살 ${dp}/${n}`);
});

// 도루: 투구와 함께 뛰고, 그 공의 볼·스트라이크가 카운트에 들어간다
const ST = (o = {}) => g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1], ...o });
test('도루 + 스트라이크: 카운트 1스트라이크, 판정 뒤에 도루', () => {
  const r = applySteal(ST(), true, 'strike');
  eq(r.state.strikes, 1); eq(r.state.bases, [null, R(1, 0), null]);
  const ts = r.events.map(e => e.t); ok(ts.indexOf('call') < ts.indexOf('steal') && ts.indexOf('steal') < ts.indexOf('throw'), ts.join());
});
test('도루 + 볼: 카운트 1볼', () => { eq(applySteal(ST(), false, 'ball').state.balls, 1); });
test('도루 중 볼넷: 밀려나는 1루 주자는 송구 없이 2루, 타자 1루', () => {
  const r = applySteal(ST({ balls: 3 }), false, 'ball');
  eq(r.state.bases, [R(1, 1), R(1, 0), null]); eq(r.state.outs, 0); ok(has(r, 'walk')); ok(!has(r, 'throw')); ok(!has(r, 'steal'));
  eq(r.state.order[1], 2); eq([r.state.balls, r.state.strikes], [0, 0]);
});
test('2루 주자 3루 도루 중 볼넷: 타자 1루, 도루는 그대로 송구', () => {
  const r = applySteal(ST({ balls: 3, bases: [null, R(1, 0), null] }), true, 'ball');
  eq(r.state.bases, [R(1, 1), null, R(1, 0)]); ok(has(r, 'walk')); ok(has(r, 'throw'));
});
test('도루 중 삼진 + 도루 실패: 아웃 두 개', () => {
  const r = applySteal(ST({ strikes: 2 }), false, 'strike');
  eq(r.state.outs, 2); ok(has(r, 'strikeout')); ok(has(r, 'out', e => e.how === 'caught')); eq(r.state.order[1], 2);
});
test('2아웃에 도루 중 삼진: 송구 없이 공수교대', () => {
  const r = applySteal(ST({ strikes: 2, outs: 2 }), true, 'strike');
  ok(has(r, 'strikeout')); ok(!has(r, 'throw')); eq([r.state.inning, r.state.half], [2, 0]);
});
test('steal(): 항상 투구가 먼저, 볼이나 스트라이크 판정', () => {
  const rng = makeRng(7);
  for (let n = 0; n < 30; n++) {
    const r = steal(ST(), rng);
    eq(r.events[0].t, 'pitch'); ok(['ball', 'strike'].includes(r.events[1].call), JSON.stringify(r.events[1]));
  }
});

// 이번 경기 타석 기록
test('새 경기: 타석 기록 비어 있음(양 팀 9명)', () => {
  const s = newGame(); eq(s.pa.length, 2); ok(s.pa.every(t => t.length === 9 && t.every(x => Array.isArray(x) && !x.length)));
});
test('타석이 끝나면 그 타자 기록에 결과가 쌓임', () => {
  let s = g({ half: 1, line: [[0], [0]], order: [0, 0] });
  s = applyInPlay(s, { type: 'line', pos: 8, hit: 1 }).state;                 // 1번 안타
  s = applyInPlay(s, { type: 'fly', pos: 8, hit: 2 }).state;                  // 2번 2루타
  s = applyCall({ ...s, strikes: 2 }, 'strike').state;                        // 3번 삼진
  s = applyInPlay(s, { type: 'ground', pos: 6, hit: 0, gp: 'first' }).state; // 4번 땅볼
  s = applyCall({ ...s, balls: 3 }, 'ball').state;                            // 5번 볼넷
  eq(s.pa[1].slice(0, 5), [['안타'], ['2루타'], ['삼진'], ['땅볼'], ['볼넷']]);
  eq(s.pa[0][0], []);
});
test('타석 기록: 홈런·뜬공·병살·희생플라이·몸에 맞는 공', () => {
  const t = (st, play) => { const r = play.t ? applyCall(st, play.t) : applyInPlay(st, play); return r.state.pa[st.half][st.order[st.half]].at(-1); };
  eq(t(g(), { type: 'fly', pos: 8, hit: 4 }), '홈런');
  eq(t(g(), { type: 'fly', pos: 8, hit: 0 }), '뜬공');
  eq(t(g({ bases: [R(0, 1), null, null] }), { type: 'ground', pos: 6, hit: 0, gp: 'dp' }), '병살');
  eq(t(g({ bases: [null, null, R(0, 1)] }), { type: 'fly', pos: 8, hit: 0 }), '희생 플라이');
  eq(t(g(), { t: 'hbp' }), '몸에 맞는 공');
});
test('도루 중 삼진도 타석 기록에', () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1], strikes: 2 });
  eq(applySteal(s, true, 'strike').state.pa[1][1], ['삼진']);
});

// 땅볼 때 주자들
test('1루 빔·2루 주자: 땅볼 진루(first) → 3루로, 그대로(dp 굴림) → 2루에 남음', () => {
  const s = g({ bases: [null, R(0, 1), null] });
  eq(applyInPlay(s, { type: 'ground', pos: 4, hit: 0, gp: 'first' }).state.bases, [null, null, R(0, 1)]);
  eq(applyInPlay(s, { type: 'ground', pos: 4, hit: 0, gp: 'dp' }).state.bases, [null, R(0, 1), null]);
});
test('3루 주자 1사: 땅볼 진루면 홈인 1점', () => {
  const r = applyInPlay(g({ outs: 1, bases: [null, null, R(0, 1)] }), { type: 'ground', pos: 6, hit: 0, gp: 'force' });
  eq(r.state.score[0], 1); eq(r.state.outs, 2); ok(has(r, 'run', e => e.from === 3 && e.to === 4));
});
test('1·3루 무사 병살: 3루 주자는 홈인(아웃 2개)', () => {
  const r = applyInPlay(g({ bases: [R(0, 1), null, R(0, 2)] }), { type: 'ground', pos: 6, hit: 0, gp: 'dp' });
  eq(r.state.outs, 2); eq(r.state.score[0], 1); eq(r.state.bases, [null, null, null]);
});
test('1·3루 1사 병살: 3아웃이라 점수 없음', () => {
  const r = applyInPlay(g({ outs: 1, bases: [R(0, 1), null, R(0, 2)] }), { type: 'ground', pos: 6, hit: 0, gp: 'dp' });
  eq(r.state.score[0], 0); eq([r.state.inning, r.state.half], [1, 1]);
});
test('1·3루 땅볼 1루 아웃(first): 모든 주자 한 베이스씩, 3루 주자 홈인', () => {
  const r = applyInPlay(g({ bases: [R(0, 1), null, R(0, 2)] }), { type: 'ground', pos: 4, hit: 0, gp: 'first' });
  eq(r.state.bases, [null, R(0, 1), null]); eq(r.state.score[0], 1); eq(r.state.outs, 1);
});
test('2아웃 땅볼: 주자는 의미 없음(3아웃, 점수 없음)', () => {
  const r = applyInPlay(g({ outs: 2, bases: [null, R(0, 1), R(0, 2)] }), { type: 'ground', pos: 6, hit: 0, gp: 'first' });
  eq(r.state.score[0], 0); eq(r.state.half, 1);
});
