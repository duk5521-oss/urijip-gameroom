// 라이온즈 야구장 데이터. 라인업·능력치를 바꾸려면 여기만 고치면 된다.
// 이름·등번호·포지션·투타: 아티팩트 "2027 삼성 뎁스 차트"
// 능력치(1~5): con 정확도, pow 힘, spd 발, eye 선구안 — 2026 기록을 보고 정함

export const POS_NAMES = { 1: '투수', 2: '포수', 3: '1루수', 4: '2루수', 5: '3루수', 6: '유격수', 7: '좌익수', 8: '중견수', 9: '우익수' };

const P = (name, num, pos, posNo, bats, con, pow, spd, eye) =>
  ({ name, num, pos, posNo, bats, con, pow, spd, eye });

export const PLAYERS = {
  kimjc:  P('김지찬', '58', '중견수', 8, 'L', 5, 1, 5, 4),
  kimsy:  P('김성윤', '39', '우익수', 9, 'L', 4, 2, 5, 4),
  parksk: P('박승규', '66', '좌익수', 7, 'R', 3, 4, 3, 4),
  diaz:   P('디아즈', '0', '1루수', 3, 'L', 4, 5, 1, 3),
  choihw: P('최형우', '34', '지명타자', 0, 'L', 4, 5, 1, 4),
  leejh:  P('이재현', '7', '유격수', 6, 'R', 2, 4, 2, 3),
  kimyw:  P('김영웅', '30', '3루수', 5, 'L', 2, 4, 2, 2),
  kangmh: P('강민호', '47', '포수', 2, 'R', 3, 3, 1, 3),
  ryujh:  P('류지혁', '16', '2루수', 4, 'L', 4, 2, 5, 4),
};
for (const id in PLAYERS) PLAYERS[id].photo = `photos/${id}.jpg`;

export const LINEUP = ['kimjc', 'kimsy', 'parksk', 'diaz', 'choihw', 'leejh', 'kimyw', 'kangmh', 'ryujh'];

const Q = (name, num, role, stuff, control) => ({ name, num, role, stuff, control });
export const PITCHERS = {
  hurado:    Q('후라도', '75', '선발', 4, 5),
  won:       Q('원태인', '18', '선발', 4, 4),
  choiwt:    Q('최원태', '20', '선발', 4, 3),
  oloughlin: Q('오러클린', '', '선발', 3, 3),
  kimjy:     Q('김재윤', '62', '마무리', 5, 4),
};
for (const id in PITCHERS) PITCHERS[id].photo = `photos/${id}.jpg`;

export const STARTERS = ['hurado', 'won', 'choiwt', 'oloughlin'];
export const CLOSER = 'kimjy';

// 원정팀: 회색 유니폼, 등번호만
const B = (num, con, pow, spd, eye) => ({ num, con, pow, spd, eye });
export const AWAY = {
  name: '원정팀',
  batters: [
    B('1', 4, 1, 4, 3), B('2', 3, 2, 4, 3), B('3', 3, 3, 2, 3),
    B('4', 3, 4, 1, 2), B('5', 3, 3, 2, 3), B('6', 2, 3, 2, 2),
    B('7', 3, 2, 3, 2), B('8', 2, 2, 2, 2), B('9', 3, 1, 3, 2),
  ].map((b, i) => ({ ...b, bats: [2, 4, 7].includes(i) ? 'L' : 'R' })),   // 3·5·8번은 좌타
  pitcher: { stuff: 3, control: 1 },
};

// 확률표. 시뮬레이션(tests/odds.test.js)으로 승률 약 66%, 삼성 홈런 3회 경기 약 1.2개에 맞춤.
// 점수에 따라 몰래 바뀌는 보정은 없다 — 이 표와 선수 능력치가 전부.
// defense[구종]: zone 스트라이크 존에 들어갈 확률, swingZone/swingOut 타자가 휘두를 확률,
//   contactZone/contactOut 맞힐 확률, foulShare 맞힌 공 중 파울, hbp 존 밖 공 중 몸에 맞는 공,
//   hitMod 안타 확률 가감, power 장타 배율, gb/fb 땅볼·뜬공 비율(나머지 라인드라이브)
export const ODDS = {
  defense: {
    fastball: { zone: 0.60, swingZone: 0.72, swingOut: 0.30, contactZone: 0.84, contactOut: 0.60, foulShare: 0.42, hbp: 0.02, hitMod: 0.02, power: 1.10, gb: 0.35, fb: 0.35 },
    slider:   { zone: 0.48, swingZone: 0.70, swingOut: 0.34, contactZone: 0.80, contactOut: 0.50, foulShare: 0.38, hbp: 0.02, hitMod: -0.02, power: 0.90, gb: 0.55, fb: 0.22 },
    curve:    { zone: 0.42, swingZone: 0.68, swingOut: 0.30, contactZone: 0.76, contactOut: 0.38, foulShare: 0.36, hbp: 0.03, hitMod: -0.01, power: 0.85, gb: 0.45, fb: 0.30 },
    changeup: { zone: 0.48, swingZone: 0.70, swingOut: 0.33, contactZone: 0.76, contactOut: 0.46, foulShare: 0.38, hbp: 0.02, hitMod: -0.01, power: 0.95, gb: 0.30, fb: 0.50 },
  },
  // 원정 투수가 던지는 구종 비율
  awayMix: { fastball: 25, slider: 25, curve: 30, changeup: 20 },
  offense: {
    swing: { chase: -0.06 },            // 삼성 타자: 맞힐 확률은 defense[구종].contact*, 존 밖 공은 chase만큼 더 어려움
    take: {},                            // 휘두르지 않음
    bunt: { pullBack: 0.75, contactZone: 0.80, contactOut: 0.55, foulShare: 0.30, hit: 0.38, spdHit: 0.06 },
  },
  batted: {
    hit: 0.30,      // 인플레이 타구가 안타일 기본 확률
    con: 0.03,      // 정확도 1당
    stuff: 0.025,   // 투수 구위 1당(빼기)
    hr: 0.30,       // 안타 중 홈런 기본 비율
    powHr: 0.30,    // 힘 1당 홈런 배율 증가
    double: 0.22, triple: 0.035,
  },
  team: { home: { hit: 0.065, hr: 1.5 }, away: { hit: 0.045, hr: 0.6 } },
  steal: { base: 0.75, spd: 0.06, third: -0.05 },
  countSwing: 0.15, // 2스트라이크면 원정 타자가 더 휘두름
  groundDP: { dp: 0.35, force: 0.35 }, // 1루 주자 땅볼 아웃: 병살 35%, 2루 포스 아웃 35%, 나머지는 1루 아웃+진루
};
