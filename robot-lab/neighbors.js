// 마을의 집·이웃·우표 데이터: DOM 없는 순수 모듈. 규칙은 mail.js, 대사는 nova.js의 dex.<우표 id>·clue.<집 id>.
import { GUESTS } from './dishes.js';

const I = 'img/town/';
const STREET = '큰길', RIVER = '강가', PARK = '공원', ALLEY = '골목', HILL = '언덕 옥상';
const byId = list => Object.fromEntries(list.map(o => [o.id, o]));

// 이웃: 식당 손님 여섯이 자기 일터에 있고, 셋은 새 친구
export const HOSTS = { ...GUESTS, ...byId([['raccoon', '제빵사 너구리'], ['owl', '사서 부엉이'], ['puppy', '수의사 강아지']]
  .map(([id, name]) => ({ id, name, wait: `${I}${id}-wait.webp`, happy: `${I}${id}-happy.webp` }))) };

// 집(택배와 우표가 보이는 순서). name: 간판 글자, roof: [부르는 말, 카드에 칠할 색], near: 바로 옆 큰 볼거리 [부르는 말, landmarks의 kind], gift: 상자 안 물건
const LIST = [
  { id: 'bakery', name: '빵집', host: 'raccoon', area: STREET, roof: ['주황 지붕', '#f0812a'], near: ['시계탑', 'clock'], gift: '커다란 밀가루', fact: '효모가 기체 방울을 만들어 빵이 부풀어요' },
  { id: 'fire', name: '소방서', host: 'bear', area: STREET, roof: ['빨간 지붕', '#d8262e'], near: ['커다란 종', 'bell'], gift: '반짝이는 새 호스', fact: '소방차는 눈에 잘 띄는 색이에요' },
  { id: 'diving', name: '잠수 가게', host: 'otter', area: RIVER, roof: ['하늘색 지붕', '#3f9fe0'], near: ['돛단배', 'boat'], gift: '오리발', fact: '오리발은 물을 더 많이 밀어내요' },
  { id: 'star', name: '천문대', host: 'penguin', area: HILL, roof: ['남색 둥근 지붕', '#25408f'], near: ['바람개비', 'pinwheel'], gift: '망원경 렌즈', fact: '별은 낮에도 하늘에 떠 있어요' },
  { id: 'camp', name: '탐험 캠프', host: 'fox', area: PARK, roof: ['초록 천막', '#3f8a3a'], near: ['큰 나무', 'bigTree'], gift: '나침반', fact: '나침반 바늘은 북쪽을 가리켜요' },
  { id: 'farm', name: '채소 가게', host: 'rabbit', area: PARK, roof: ['노란 지붕', '#f6c62a'], near: ['유리 온실', 'greenhouse'], gift: '당근 씨앗', fact: '당근은 우리가 먹는 뿌리예요' },
  { id: 'taekwondo', name: '태권도장', host: 'tiger', area: ALLEY, roof: ['검은 기와지붕', '#3a3a46'], near: ['로봇 동상', 'statue'], gift: '새 띠', fact: '태권도는 하얀 띠부터 시작해요' },
  { id: 'library', name: '도서관', host: 'owl', area: HILL, roof: ['보라 지붕', '#7237b0'], near: ['해바라기', 'planter'], gift: '그림책', fact: '책마다 번호가 있어 자리를 찾아요' },
  { id: 'vet', name: '동물병원', host: 'puppy', area: ALLEY, roof: ['분홍 지붕', '#ee7fae'], near: ['빨랫줄', 'laundry'], gift: '붕대와 청진기', fact: '강아지는 발바닥으로 땀을 흘려요' },
];

// clue: 주소 카드의 단서. 노바가 읽는 말은 nova.js의 clue.<집 id>
export const HOMES = byId(LIST.map(({ id, name, host, roof: [roof, color], near: [sight, near], gift }) => ({
  id, name, host, roof: { name: roof, color }, gift: { name: gift, img: `${I}gift-${id}.webp` }, clue: { text: `${sight} 옆 ${roof}`, near },
})));
export const HOME_IDS = Object.keys(HOMES);

// 깜짝 사건(처음 나오는 순서)
const EVENTS = [
  { id: 'duck', name: '길 잃은 아기 오리', area: RIVER, fact: '아기 오리는 처음 본 것을 엄마로 여겨요' },
  { id: 'cat', name: '나무 위 고양이', area: PARK, fact: '고양이는 수염으로 좁은 길을 재요' },
  { id: 'smoke', name: '쓰레기통에서 연기', area: STREET, fact: '불을 보면 어른에게 알리고 119에 전화해요' },
];
export const EVENT_IDS = EVENTS.map(e => e.id);

// 우표 열두 장(도감에 보이는 순서): 집 아홉, 사건 셋. 집 우표의 이름은 간판과 같다
export const stampOf = id => `stamp-${id}`;   // 집·사건 id → 우표 id
export const STAMPS = byId([...LIST, ...EVENTS].map(({ id, name, area, fact }) => ({ id: stampOf(id), name, area, fact })));
export const STAMP_IDS = Object.keys(STAMPS);
