// 로봇 식당의 음식·재료·기구·손님 데이터: DOM 없는 순수 모듈. 규칙은 cook.js, 대사는 nova.js의 dex.<음식 id>.
// open: 손님이 몇 명일 때 열리나(0은 처음부터, 그다음은 STAGES의 at)
const I = 'img/kitchen/';
const byId = list => Object.fromEntries(list.map(o => [o.id, o]));

export const FOODS = byId([
  ['dough', '반죽', 0], ['strawberry', '딸기', 0], ['kimchi', '김치', 0], ['milk', '우유', 0], ['banana', '바나나', 0],
  ['tomato', '토마토', 3], ['pajeon', '파', 3], ['noodle', '면', 3], ['egg', '달걀', 3],
  ['cheese', '치즈', 7], ['choco', '초콜릿', 7],
  ['bread', '빵', 12], ['meat', '고기', 12], ['rice', '밥', 12],
].map(([id, name, open]) => ({ id, name, img: `${I}food-${id}.webp`, bin: `${I}bin-${id}.webp`, open })));

export const TOOLS = byId([['pan', '팬', 'pan-empty', 0], ['mixer', '믹서', 'mixer', 0], ['pot', '냄비', 'pot', 3], ['oven', '오븐', 'oven', 7]]
  .map(([id, name, img, open]) => ({ id, name, img: `${I}${img}.webp`, open })));

// 차림표(도감에 보이는 순서). 기구와 재료 묶음은 모두 다르다
export const DISHES = byId([
  ['strawberry', '딸기 팬케이크', 'dough strawberry', 'pan', 0, '딸기 겉에 콕콕 박힌 것이 진짜 열매예요'],
  ['kimchi', '김치전', 'dough kimchi', 'pan', 0, '김치는 소금에 절인 배추로 만들어요'],
  ['berrymilk', '딸기 우유', 'strawberry milk', 'mixer', 0, '믹서 날이 돌며 회오리를 만들어요'],
  ['bananamilk', '바나나 우유', 'banana milk', 'mixer', 0, '바나나 나무는 사실 커다란 풀이에요'],
  ['tomatosoup', '토마토 수프', 'tomato milk', 'pot', 3, '빨간색은 토마토 속 색소 덕분이에요'],
  ['pajeon', '파전', 'dough pajeon', 'pan', 3, '파의 하얀 줄기 같은 곳도 사실은 잎이에요'],
  ['ramen', '달걀 라면', 'noodle egg pajeon', 'pot', 3, '달걀은 뜨거워지면 단단하게 굳어요'],
  ['pizza', '치즈 피자', 'dough tomato cheese', 'oven', 7, '치즈는 우유로 만들어요'],
  ['pasta', '토마토 스파게티', 'noodle tomato cheese', 'pot', 7, '면은 밀가루로 만들어요'],
  ['chococake', '초콜릿 케이크', 'dough egg choco', 'oven', 7, '초콜릿은 카카오 열매의 씨로 만들어요'],
  ['burger', '햄버거', 'bread meat cheese', 'pan', 12, '빵 속 구멍은 공기 방울 자국이에요'],
  ['friedrice', '김치볶음밥', 'rice kimchi egg', 'pan', 12, '밥알은 벼의 씨앗이에요'],
].map(([key, name, foods, tool, open, fact]) => ({ id: `dish-${key}`, name, foods: foods.split(' '), tool, open, fact, img: `${I}dish-${key}.webp` })));
export const DISH_IDS = Object.keys(DISHES);
export const MYSTERY = 'dish-mystery';   // 수수께끼 요리: 차림표와 도감에는 없다(DISHES에도 없다)

// 맞게 드린 손님이 at명째면 파츠 part를 받고(기록은 box 이름으로) 새 메뉴가 열린다
export const STAGES = [
  { at: 3, box: 'kitchen-ladle', part: 'ladle' },
  { at: 7, box: 'kitchen-hook', part: 'hook' },
  { at: 12, box: 'kitchen-water', part: 'water' },
];

// 손님 served명일 때 열려 있는 것들의 id
export function openAt(served) {
  const ids = all => Object.values(all).filter(o => o.open <= served).map(o => o.id);
  return { foods: ids(FOODS), tools: ids(TOOLS), dishes: ids(DISHES) };
}

export const GUESTS = byId([
  ['bear', '소방관 곰'], ['penguin', '우주비행사 펭귄'], ['fox', '탐험가 여우'],
  ['rabbit', '농부 토끼'], ['otter', '잠수부 수달'], ['tiger', '태권도 호랑이'],
].map(([id, name]) => ({ id, name, wait: `${I}${id}-wait.webp`, happy: `${I}${id}-happy.webp` })));
export const GUEST_IDS = Object.keys(GUESTS);

export const dishOf = food => `dish-${food || 'plain'}`;   // 임시: 첫 판 화면(kitchenui.js)이 불러온다. 과제 4에서 지움
