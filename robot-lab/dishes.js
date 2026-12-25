// 로봇 식당의 음식·재료·손님 데이터: DOM 없는 순수 모듈. 규칙은 cook.js, 대사는 nova.js의 dex.<음식 id>.
const I = 'img/kitchen/';
const COLD = '냉장고 방', STORE = '창고', GARDEN = '텃밭';

// 재료 → 음식(도감에 보이는 순서). 음식 id는 'dish-' + 재료 id
const LIST = [
  { food: 'strawberry', from: '딸기', area: COLD, name: '딸기 팬케이크', fact: '겉에 콕콕 박힌 것이 진짜 열매예요' },
  { food: 'blueberry', from: '블루베리', area: COLD, name: '블루베리 팬케이크', fact: '하얀 가루는 열매를 지키는 옷이에요' },
  { food: 'cheese', from: '치즈', area: COLD, name: '치즈 팬케이크', fact: '치즈는 우유로 만들어요' },
  { food: 'banana', from: '바나나', area: STORE, name: '바나나 팬케이크', fact: '바나나 나무는 사실 커다란 풀이에요' },
  { food: 'choco', from: '초콜릿', area: STORE, name: '초콜릿 팬케이크', fact: '카카오 열매의 씨로 만들어요' },
  { food: 'kimchi', from: '김치', area: STORE, name: '김치전', fact: '소금에 절인 배추를 익혀 만들어요' },
  { food: 'honey', from: '꿀', area: GARDEN, name: '꿀 팬케이크', fact: '꿀벌이 꽃에서 모아 만들어요' },
  { food: 'pajeon', from: '파', area: GARDEN, name: '파전', fact: '하얀 줄기 같은 곳도 사실은 잎이에요' },
];
const byId = list => Object.fromEntries(list.map(o => [o.id, o]));

export const FOODS = byId(LIST.map(({ food, from, area }) => ({ id: food, name: from, area, img: `${I}food-${food}.webp`, bin: `${I}bin-${food}.webp` })));

export const dishOf = food => (food ? `dish-${food}` : 'dish-plain');   // 올린 재료(없으면 null) → 음식 id
export const DISHES = byId([{ food: null, area: null, name: '팬케이크', fact: '공기 방울이 부풀어 폭신해요' }, ...LIST].map(({ food, name, area, fact }) => (
  { id: dishOf(food), name, food, area, fact, img: `${I}${dishOf(food)}.webp` })));
export const DISH_IDS = Object.keys(DISHES);

export const GUESTS = byId([
  ['bear', '소방관 곰'], ['penguin', '우주비행사 펭귄'], ['fox', '탐험가 여우'],
  ['rabbit', '농부 토끼'], ['otter', '잠수부 수달'], ['tiger', '태권도 호랑이'],
].map(([id, name]) => ({ id, name, wait: `${I}${id}-wait.webp`, happy: `${I}${id}-happy.webp` })));
export const GUEST_IDS = Object.keys(GUESTS);
