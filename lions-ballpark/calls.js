// 이벤트 → 외침(음성 키) + 화면 한 줄 설명
import { POS_NAMES, PLAYERS, LINEUP, PITCHERS } from './data.js';

const OUTS = ['무사', '1사', '2사'];
const BASES = { '000': '주자 없음', '100': '1루', '010': '2루', '001': '3루', '110': '1, 2루', '101': '1, 3루', '011': '2, 3루', '111': '만루' };
const TYPE = { ground: '땅볼', fly: '뜬공', line: '라인드라이브' };

export function situationCalls(s) {
  if (s.over || s.outs >= 3) return [];
  return [`${OUTS[s.outs]} ${BASES[s.bases.map(b => (b ? 1 : 0)).join('')]}`];   // 한 문장으로 녹음된 것 하나
}
export function situation(s) { return situationCalls(s).join(' '); }
const SITUATIONS = OUTS.flatMap(o => Object.values(BASES).map(b => `${o} ${b}`));   // 24가지

export function introCalls(team, idx) {
  return team === 1 ? [introLine(idx)] : [];   // 원정 타자는 외치지 않음
}
// '1번 타자 중견수 김지찬!' — 한 문장으로 녹음
export function introLine(idx) {
  const p = PLAYERS[LINEUP[idx]];
  return `${idx + 1}번 타자 ${p.pos} ${p.name}!`;
}
export function pitcherCalls(id) {
  const p = PITCHERS[id];
  return [p.role === '마무리' ? '마무리 투수' : '선발 투수', p.name];
}

export const VOICE_KEYS = [
  '스트라이크!', '볼!', '파울!', '헛스윙!', '삼진 아웃!', '볼넷!', '몸에 맞는 공!',
  '안타!', '2루타!', '3루타!', '홈런!', '만루 홈런!', '아웃!', '세이프!', '병살!', '희생 플라이!', '희생 번트!', '번트 안타!', '도루 성공!', '도루 실패!',
  '플레이 볼!', '공수 교대!', '연장전!', '끝내기!', '경기 끝!', '삼성 라이온즈 승리!', '원정팀 승리!',
  ...Object.values(POS_NAMES).flatMap(p => Object.values(TYPE).map(t => `${p} ${t}!`)),
  ...SITUATIONS,
  ...LINEUP.map((_, i) => introLine(i)), '선발 투수', '마무리 투수',
  ...Object.values(PITCHERS).map(p => p.name),
];

const HIT_MSG = { 1: '안타! 1루까지', 2: '2루타! 2루까지', 3: '3루타! 3루까지' };

// events: 엔진 결과, s: 결과 상태, prev: 던지기 전 상태(파울 설명에 씀)
export function describe(events, s, prev) {
  const calls = [];
  let msg = '';
  const find = t => events.find(e => e.t === t);
  const contact = find('contact'), out = find('out'), hit = find('hit'), call = find('call');
  const so = find('strikeout'), steal = find('steal');
  const runs = events.filter(e => e.t === 'score').reduce((a, e) => a + e.n, 0);
  let paOver = false;

  if (steal) {
    // 주자가 뛰는 동안 던진 공의 판정 → (삼진·볼넷) → 도루 결과
    paOver = true;
    const w = call ? (call.call === 'ball' ? '볼' : '스트라이크') : '';
    if (w) calls.push(`${w}!`);
    if (so) calls.push('삼진 아웃!'); else if (find('walk')) calls.push('볼넷!');
    const head = so ? '삼진! ' : find('walk') ? '볼넷! ' : w ? `${w}! ` : '';
    if (steal.ok) { calls.push('도루 성공!', '세이프!'); msg = `${head}도루 성공, 세이프`; }   // 몇 루인지는 뒤의 상황 설명에 나옴
    else { calls.push('도루 실패!'); msg = so ? '삼진에 도루 실패, 아웃 2개' : `${head}도루 실패, 아웃`; }
  } else if (find('hbp')) {
    paOver = true; calls.push('몸에 맞는 공!'); msg = '몸에 맞는 공! 1루로 걸어가요';
  } else if (contact) {
    paOver = true;
    const pos = POS_NAMES[contact.pos];
    if (hit) {
      if (hit.bases === 4) { calls.push(hit.grand ? '만루 홈런!' : '홈런!'); msg = hit.grand ? `만루 홈런! 한 번에 ${runs}점` : `홈런! 담장을 넘어 ${runs}점`; }
      else if (contact.type === 'bunt') { calls.push('번트 안타!'); msg = '번트 안타! 1루에서 세이프'; }
      else { calls.push(['', '안타!', '2루타!', '3루타!'][hit.bases]); msg = `${pos} 쪽 ${HIT_MSG[hit.bases]}`; }
    } else if (out) {
      const kind = contact.type === 'bunt' ? '땅볼' : TYPE[contact.type];
      const head = `${pos} ${kind}!`;
      if (out.how === 'dp') { calls.push(head, '병살!'); msg = `${head} 아웃 두 개, 병살`; }
      else if (out.how === 'sacFly') { calls.push(head, '희생 플라이!'); msg = '희생 플라이! 3루 주자 홈인'; }
      else if (out.how === 'sacBunt') { calls.push('희생 번트!'); msg = '희생 번트! 주자는 앞으로'; }
      else {
        calls.push(head, '아웃!');
        const moved = events.some(e => e.t === 'run' && e.from > 0);
        msg = contact.type === 'fly' ? `${head} 잡아서 아웃` : contact.type === 'line' ? `${head} 잡았다, 아웃` : out.how === 'force' ? `${head} 2루에서 아웃` : moved && !runs ? `${head} 아웃, 주자 앞으로` : `${head} 1루에서 아웃`;
      }
    }
  } else if (call) {
    const c = call.call;
    if (so) {
      paOver = true;
      calls.push(c === 'strike' ? '스트라이크!' : c === 'swingMiss' ? '헛스윙!' : '파울!', '삼진 아웃!');
      msg = c === 'strike' ? '스트라이크 3개! 서서 삼진' : c === 'swingMiss' ? '헛스윙! 스트라이크 3개, 삼진' : '2스트라이크 번트 파울은 삼진!';
    } else if (find('walk')) {
      paOver = true; calls.push('볼!', '볼넷!'); msg = '볼 4개! 볼넷, 1루로 걸어가요';
    } else if (c === 'ball') { calls.push('볼!'); msg = `볼! 존 밖이에요 (볼 ${s.balls})`; }
    else if (c === 'strike') { calls.push('스트라이크!'); msg = `스트라이크! 존에 들어왔어요`; }
    else if (c === 'swingMiss') { calls.push('헛스윙!'); msg = '헛스윙! 스트라이크'; }
    else if (c === 'foul' || c === 'buntFoul') {
      calls.push('파울!');
      msg = prev && prev.strikes === 2 ? '파울! 스트라이크가 2개라 그대로예요' : c === 'buntFoul' ? '번트 파울! 스트라이크' : '파울! 스트라이크';
    }
  }
  if (runs && !(hit && hit.bases === 4) && !(out && out.how === 'sacFly')) msg += ` ${runs}점!`;

  const over = find('gameOver'), side = find('side');
  if (over) {
    if (over.walkoff) { calls.push('끝내기!'); msg = `끝내기! ${msg}`; }
    calls.push('경기 끝!', over.winner === 1 ? '삼성 라이온즈 승리!' : '원정팀 승리!');
    msg = over.walkoff ? '끝내기! 삼성 라이온즈 승리!' : over.winner === 1 ? '경기 끝! 삼성 라이온즈 승리!' : '경기 끝! 원정팀 승리';
  } else if (side) {
    calls.push('공수 교대!');
    if (side.half === 0 && side.inning > s.innings) calls.push('연장전!');
    const first = msg.split('!')[0];
    msg = `${first ? first + '! ' : ''}아웃 3개! 공수교대`;
  } else if (paOver) {
    calls.push(...situationCalls(s));
    msg += ` · ${situation(s)}`;
  }
  return { calls, msg };
}
