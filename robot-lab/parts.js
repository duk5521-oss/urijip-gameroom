// 파츠 18개 데이터. w: 몸통 폭 1 기준 상대 폭, plug: 그림 안 붙는 점(0~1), aspect: 높이/폭.
// plug·sockets: 18개 모두 진짜 그림에 맞춘 값. 팔 도구는 어깨 원통 굵기를 집게와 맞추고, 랩 무대(폭 2.45) 안에 들어가게 팔 길이를 맞췄다.
// 몸통 tough·light는 옆·아래 원통 끝이 자리(sockets). 맞춤 확인: tools/preview.html (?combo=몸통,이동,왼팔,오른팔)
const BODY_SOCKETS = { move: [0.5, 0.86], left: [0.10, 0.49], right: [0.90, 0.49] };
const MOVE_PLUG = [0.5, 0.1];   // 이동 파츠: 위쪽 가운데가 몸통에 붙는다
const ARM_PLUG = [0.08, 0.5];   // 팔 도구: 오른쪽을 향하고 왼쪽 끝이 몸에 붙는다

const BODY = { slot: 'body', plug: [0.5, 0.5], z: 3 };
const MOVE = { slot: 'move', plug: MOVE_PLUG, z: 2 };
const ARM = { slot: 'arm', plug: ARM_PLUG, z: 1 };

const list = [
  { ...BODY, id: 'core', name: '기본 코어', desc: '뭐든 잘하는 균형 몸통', start: true, w: 1, aspect: 0.994, sockets: BODY_SOCKETS },
  { ...BODY, id: 'tough', name: '튼튼한 몸통', desc: '무거운 바위도 쓱쓱 밀어요', start: false, w: 1.1, aspect: 0.734, sockets: { move: [0.5, 0.93], left: [0.05, 0.41], right: [0.95, 0.41] } },
  { ...BODY, id: 'light', name: '가벼운 몸통', desc: '더 빠르고 더 높이 날아요', start: false, w: 1.1, aspect: 0.738, sockets: { move: [0.5, 0.93], left: [0.05, 0.4], right: [0.95, 0.4] } },

  { ...MOVE, id: 'wheel', name: '바퀴', desc: '평지에서 가장 빨라요', start: true, plug: [0.5, 0.2], w: 1.3, aspect: 0.417, special: 'dash' },
  { ...MOVE, id: 'screw', name: '스크루', desc: '물속을 쌩쌩 헤엄쳐요', start: true, plug: [0.5, 0.349], w: 1.40, aspect: 0.526, special: 'dive' },
  { ...MOVE, id: 'propeller', name: '프로펠러', desc: '붕 떠서 높이 날아올라요', start: true, plug: [0.5, 0.296], w: 1.75, aspect: 0.274, z: 4, special: 'fly' },
  { ...MOVE, id: 'tread', name: '무한궤도', desc: '돌밭과 모래도 씩씩하게!', start: false, plug: [0.5, 0.235], w: 1.22, aspect: 0.765 },
  { ...MOVE, id: 'legs', name: '다리', desc: '콩콩 뛰어 틈을 넘어요', start: false, plug: [0.5, 0.07], w: 0.95, aspect: 1.168, special: 'jump' },
  { ...MOVE, id: 'rocket', name: '로켓 부스터', desc: '휙 날아 구덩이를 건너요', start: false, plug: [0.5, 0.11], w: 1, aspect: 0.918, special: 'rocket' },

  { ...ARM, id: 'claw', name: '집게', desc: '물건을 집었다 놓아요', start: true, plug: [0.097, 0.187], w: 0.72, aspect: 1.255 },
  { ...ARM, id: 'lamp', name: '조명', desc: '어두운 곳을 환하게!', start: true, plug: [0.096, 0.49], w: 0.70, aspect: 0.526 },
  { ...ARM, id: 'flipper', name: '뒤집개', desc: '음식을 뒤집고 툭 쳐요', start: true, plug: [0.056, 0.471], w: 0.76, aspect: 0.239 },
  { ...ARM, id: 'ladle', name: '국자', desc: '수프와 물을 떠서 부어요', start: false, plug: [0.087, 0.188], w: 0.75, aspect: 0.939 },
  { ...ARM, id: 'drill', name: '드릴', desc: '바위를 뚫고 땅을 파요', start: false, plug: [0.081, 0.493], w: 0.76, aspect: 0.381 },
  { ...ARM, id: 'hook', name: '택배 걸이', desc: '상자를 두 개나 매달아요', start: false, plug: [0.083, 0.249], w: 0.76, aspect: 0.676 },
  { ...ARM, id: 'laser', name: '레이저', desc: '얼음과 덩굴을 녹여요', start: false, plug: [0.082, 0.497], w: 0.76, aspect: 0.363, fun: true },
  { ...ARM, id: 'rocketgun', name: '로켓포', desc: '쾅! 바위벽과 불꽃놀이', start: false, plug: [0.084, 0.534], w: 0.76, aspect: 0.471, fun: true },
  { ...ARM, id: 'water', name: '물대포', desc: '불 끄고 식물을 키워요', start: false, plug: [0.082, 0.617], w: 0.76, aspect: 0.485 },
];

export const PARTS = {};
for (const p of list) PARTS[p.id] = { ...p, img: `img/parts/${p.id}.webp` };

const ids = slot => list.filter(p => p.slot === slot).map(p => p.id);
export const BODY_IDS = ids('body');
export const MOVE_IDS = ids('move');
export const ARM_IDS = ids('arm');
export const START_PARTS = ['core', 'wheel', 'screw', 'propeller', 'claw', 'lamp', 'flipper'];
