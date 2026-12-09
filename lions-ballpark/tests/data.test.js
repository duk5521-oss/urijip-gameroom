import { test, eq, ok } from './harness.js';
import { PLAYERS, LINEUP, PITCHERS, STARTERS, CLOSER, AWAY, POS_NAMES } from '../data.js';

test('LINEUP 9명, 모두 PLAYERS에 있음', () => {
  eq(LINEUP.length, 9);
  for (const id of LINEUP) ok(PLAYERS[id], `${id} 없음`);
});
test('수비 위치 2~9 빠짐없이 + 지명타자 1명', () => {
  eq(LINEUP.map(id => PLAYERS[id].posNo).sort((a, b) => a - b), [0, 2, 3, 4, 5, 6, 7, 8, 9]);
});
test('디아즈는 4번, 등번호 "0", 1루수', () => {
  eq(PLAYERS[LINEUP[3]].name, '디아즈');
  eq(PLAYERS.diaz.num, '0');
  eq(PLAYERS.diaz.posNo, 3);
});
test('타순은 김지찬부터 류지혁까지', () => {
  eq(LINEUP, ['kimjc', 'kimsy', 'parksk', 'diaz', 'choihw', 'leejh', 'kimyw', 'kangmh', 'ryujh']);
});
test('선발 4명과 마무리가 PITCHERS에 있음', () => {
  eq(STARTERS, ['hurado', 'won', 'choiwt', 'oloughlin']);
  for (const id of [...STARTERS, CLOSER]) ok(PITCHERS[id], `${id} 없음`);
  eq(CLOSER, 'kimjy');
});
test('원정팀 타자 9명', () => { eq(AWAY.batters.length, 9); eq(AWAY.name, '원정팀'); });
test('능력치는 1~5 정수', () => {
  const chk = (o, keys) => keys.forEach(k => ok(Number.isInteger(o[k]) && o[k] >= 1 && o[k] <= 5, `${o.name || o.num}.${k}=${o[k]}`));
  Object.values(PLAYERS).forEach(p => chk(p, ['con', 'pow', 'spd', 'eye']));
  AWAY.batters.forEach(b => chk(b, ['con', 'pow', 'spd', 'eye']));
  Object.values(PITCHERS).forEach(p => chk(p, ['stuff', 'control']));
  chk(AWAY.pitcher, ['stuff', 'control']);
});
test('수비 위치 이름 9개', () => { eq(POS_NAMES[6], '유격수'); eq(Object.keys(POS_NAMES).length, 9); });
