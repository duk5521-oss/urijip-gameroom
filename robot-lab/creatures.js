// 바다 생물 도감 데이터: DOM 없는 순수 모듈. 대사는 nova.js의 dex.<id>, 움직임은 sealife.js, 그리기는 creatureart.js.
// 식당 음식(dish-*)과 마을 우표(stamp-*)도 도감에 들어간다. 데이터는 dishes.js, neighbors.js.
// w: 지도에서 폭(칸). side: 옆모습 그림(오른쪽을 봄)이라 가는 쪽으로 뒤집는다.
// sway: 몸이 물결치는 모양(tentacle 촉수, swim 헤엄, flap 날갯짓, legs 다리, none 없음)
// glow: 어둠 위에 겹치는 빛 그림. hide: 숨은 모습 그림(둘 다 img와 같은 크기)
import { DISH_IDS } from './dishes.js';
import { STAMP_IDS } from './neighbors.js';

const I = 'img/creature/';
const SHALLOW = '얕은 바다', DEEP = '깊은 바다';
const CORAL = '산호 정원', KELP = '해초 숲', WRECK = '난파선', VENT = '뜨거운 굴뚝', TRENCH = '깊은 해구';

const LIST = [
  { id: 'turtle', name: '바다거북', depth: SHALLOW, area: CORAL, fact: '알은 모래밭에 낳아요', emoji: '🐢', w: 1.6, sway: 'swim', side: true },
  { id: 'clownfish', name: '흰동가리', depth: SHALLOW, area: CORAL, fact: '독 있는 말미잘 속에 살아요', emoji: '🐠', w: 0.6, sway: 'swim', side: true },
  { id: 'manta', name: '쥐가오리', depth: SHALLOW, area: CORAL, fact: '넓은 지느러미로 날듯이 헤엄쳐요', emoji: '🐟', w: 2.4, sway: 'flap', side: true },
  { id: 'seahorse', name: '해마', depth: SHALLOW, area: KELP, fact: '아빠가 배 주머니에 알을 품어요', emoji: '🐴', w: 0.68, sway: 'swim', side: true },
  { id: 'octopus', name: '문어', depth: SHALLOW, area: KELP, fact: '바위 색으로 변해 숨어요', emoji: '🐙', w: 1.35, sway: 'tentacle', side: false, hide: true },
  { id: 'atolla', name: '아톨라해파리', depth: DEEP, area: KELP, fact: '위험하면 파란 빛을 켜요', emoji: '🪼', w: 1.0, sway: 'tentacle', side: false, glow: true },
  { id: 'spidercrab', name: '키다리게', depth: DEEP, area: WRECK, fact: '다리를 펴면 작은 자동차만 해요', emoji: '🦀', w: 1.9, sway: 'legs', side: false },
  { id: 'nautilus', name: '앵무조개', depth: DEEP, area: WRECK, fact: '껍데기 속 공기 방으로 떠다녀요', emoji: '🐚', w: 1.1, sway: 'tentacle', side: true },
  { id: 'tubeworm', name: '관벌레', depth: DEEP, area: VENT, fact: '입이 없고 세균이 밥을 만들어 줘요', emoji: '🪱', w: 1.0, sway: 'none', side: false, hide: true },
  { id: 'dumbo', name: '덤보문어', depth: DEEP, area: VENT, fact: '귀 같은 지느러미로 헤엄쳐요', emoji: '🐙', w: 1.2, sway: 'flap', side: false },
  { id: 'vampire', name: '흡혈오징어', depth: DEEP, area: VENT, fact: '이름과 달리 피를 안 빨아요', emoji: '🦑', w: 1.35, sway: 'tentacle', side: false, glow: true },
  { id: 'anglerfish', name: '초롱아귀', depth: DEEP, area: TRENCH, fact: '머리 초롱불로 먹이를 불러요', emoji: '🐡', w: 1.35, sway: 'swim', side: true, glow: true },
  { id: 'giantsquid', name: '대왕오징어', depth: DEEP, area: TRENCH, fact: '눈이 농구공만큼 커요', emoji: '🦑', w: 3.4, sway: 'tentacle', side: true },
  { id: 'spermwhale', name: '향유고래', depth: DEEP, area: TRENCH, fact: '한 시간 넘게 숨을 참아요', emoji: '🐋', w: 7, sway: 'swim', side: true },
];

export const SPECIES = Object.fromEntries(LIST.map(s => [s.id, {
  ...s, img: `${I}${s.id}.webp`, ...(s.glow && { glow: `${I}${s.id}-glow.webp` }), ...(s.hide && { hide: `${I}${s.id}-hide.webp` }),
}]));

// 지역마다 도감에 들어가는 생물·음식·우표(도감에 보이는 순서)
export const DEX = { sea: LIST.map(s => s.id), kitchen: DISH_IDS, town: STAMP_IDS };
