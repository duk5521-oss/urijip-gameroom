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
  ],
  pitcher: { stuff: 3, control: 3 },
};

// 확률표 — Task 3에서 채운다
export const ODDS = {};
