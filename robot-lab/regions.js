// 지역 4곳 데이터: DOM 없는 순수 모듈.
// map[y][x] 글자는 rules.js의 TILE과 같다(. 평지·바닷바닥 s 모래 r 돌밭·높은 바위 w 물 g 틈·턱·낮은 바위
// p 구덩이·강·높은 단·해구 # 벽 i 얼음 I 두꺼운 얼음 b 바위벽 v 덩굴 x 기름때). 좌표는 [x, y].
// zones: 놓는 자리(home = 시작 기지). items: 집는 물건(crate는 튼튼한 몸통·무한궤도로 미는 나무 상자. 놀거리라 길을 막지 않는 곳에 둔다). boxes: 숨은 상자(needs = 닿는 데 필요한 파츠 대안).
// areas: 바닥 무늬가 다른 구역. landmarks: 멀리서도 보이는 큰 볼거리(지도에서 #. note가 있으면 건드릴 때 toy 놀거리처럼 반응). toys: 건드리면 반응하는 놀거리.
// floors: 구역 안에서 바닥 무늬만 다른 자리(기지 철판. 둘레는 저절로 울퉁불퉁). decals: 바닥에 납작하게 깔리는 장식(가운데 x·y, 폭 w 칸, 기울기 rot, 진하기 a). 둘 다 걷는 데 영향이 없다.
// fun: 이동 파츠별 즐길거리(바퀴 점프대, 프로펠러 바람, 다리 징검다리, 스크루 물살, 로켓 바위 꼭대기). ambient: 배경 생명.

// 🌊 심해 탐사 (물속, 깜깜함). 바퀴·프로펠러는 웃긴 실패.
// - 왼쪽 위 산호 정원: 잠수정 기지(home). 산호 바위 사이 넓은 바닥.
// - 왼쪽 아래 해초 숲: 크기가 제각각인 해초 덤불(r) 사이로 구불구불한 길. 빛나는 생물 1.
// - 가운데 위 난파선: 큰 배 옆에 보물 조개. 바위 틈 상자(바위벽 b: 드릴·로켓포).
// - 가운데 아래 뜨거운 굴뚝: 굴뚝 옆 빛나는 생물 2, 바위 무더기, 낮은 바위 징검다리(다리).
// - 오른쪽 깊은 해구(p): 스크루만 바닥까지. 맨 아래 상자, 오른쪽 위 구석 얼음 동굴 상자(레이저),
//   건너편 빛나는 생물 3(걷는 로봇은 해구 머리를 돌아감), 높은 바위 꼭대기(로켓).
// - 산호 벽(x=13)이 왼쪽과 가운데를 가른다. 얼음 창(i: 레이저)과 바위 문(b: 드릴)이 지름길, 아니면 아래로 돌아간다.
const sea = {
  id: 'sea', name: '심해 탐사', emoji: '🌊', medium: 'water', dark: true,
  briefKey: 'brief.sea', real: 'sea',
  map: [
   //012345678901234567890123456789012345678901
    '.............#.........................###', // 0
    '.###...rr....#..rr......g.......r......ii.', // 1
    '.###...rr..g.#..rr.................g...###', // 2
    '........g....#....#########...............', // 3
    '.............i....#########.r...........r.', // 4
    '......rr.....i..g.#########.r....pppp.....', // 5
    '..g...rr..r..#....#########.....pppppp....', // 6
    '..........r..#......g...........pppppp.r..', // 7
    '.rr...g......#...gg.......r.....ppppppp...', // 8
    '.rr.......gg.#..........r.#b#..rppppppp...', // 9
    '....rr.......#......r.....#.#...pppppp....', // 10
    '....rr...r...#......r.....###...pppppp..r.', // 11
    '.............#.................ppppppp....', // 12
    '.rr...r..rr..#..rr........g.....ppppppp...', // 13
    '.rr..rrr..r..b..rr....r.........pppppp....', // 14
    '..r...r.....rb.......r....rr...gpppppp....', // 15
    '....r....rr.r#.....##.......r...ppppppp...', // 16
    '.rrrr..r..r..#.....##..g........pppppp....', // 17
    '...r...rr....#.....##...........ppppppp.r.', // 18
    '.r...r....rr.#...........rr....rpppppp....', // 19
    '.rr..rrr...r....g.....r...r.....pppppp....', // 20
    '..r....r.r...........rr.........ppppppp...', // 21
    '....rr...rr......rr......#...g..pppppprrr.', // 22
    '.r...r..rr.......rr..g...#......ppppppr.r.', // 23
    '.rr.....r..r............r.......pppppprrr.', // 24
    '...rr.r....r....g.g.g.....rr...ppppppp....', // 25
    '.r....r.rr..........r.....rr....pppppp....', // 26
    '.................................ppppp....', // 27
  ],
  start: [2, 4],
  zones: {
    home: { x: 1, y: 3, w: 4, h: 2 },
  },
  items: [
    { id: 'glow1', type: 'creature', species: 'atolla', x: 10, y: 25 },
    { id: 'glow2', type: 'creature', species: 'vampire', x: 21, y: 17 },
    { id: 'glow3', type: 'creature', species: 'anglerfish', x: 40, y: 12 },
    { id: 'clam', type: 'clam', x: 17, y: 4, to: 'home' },
    { id: 'crate1', type: 'crate', x: 30, y: 3 },
    { id: 'crate2', type: 'crate', x: 22, y: 11 },
    { id: 'crate3', type: 'crate', x: 29, y: 15 },
  ],
  boxes: [
    { id: 'sea-laser', x: 27, y: 10, part: 'legs', needs: [['drill'], ['rocketgun']] },
    { id: 'sea-rocket', x: 41, y: 1, part: 'rocket', needs: [['laser']] },
    { id: 'sea-tough', x: 35, y: 25, part: 'tough', needs: [['screw']] },
  ],
  goal: { type: 'sea', creatures: 3, carry: { item: 'clam', to: 'home' }, needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'coral', name: '산호 정원', theme: 'coral', x: 0, y: 0, w: 13, h: 12 },
    { id: 'kelp', name: '해초 숲', theme: 'kelp', x: 0, y: 12, w: 13, h: 16 },
    { id: 'wreck', name: '난파선', theme: 'wreck', x: 14, y: 0, w: 16, h: 12 },
    { id: 'vents', name: '뜨거운 굴뚝', theme: 'vent', x: 14, y: 12, w: 16, h: 16 },
    { id: 'trench', name: '깊은 해구', theme: 'trench', x: 30, y: 0, w: 12, h: 28 },
  ],
  landmarks: [
    { id: 'sub', kind: 'submarine', x: 1, y: 1, w: 3, h: 2 },
    { id: 'ship', kind: 'shipwreck', x: 18, y: 3, w: 9, h: 4 },
    { id: 'chimney', kind: 'chimney', x: 19, y: 16, w: 2, h: 3 },
  ],
  toys: [
    { id: 'jelly1', kind: 'jelly', x: 9, y: 4 },
    { id: 'bubbler1', kind: 'bubbler', x: 11, y: 7 },
    { id: 'crab1', kind: 'crab', x: 3, y: 10 },
    { id: 'crab2', kind: 'crab', x: 3, y: 12 },
    { id: 'fishes1', kind: 'fishes', x: 6, y: 19 },
    { id: 'jelly2', kind: 'jelly', x: 11, y: 22 },
    { id: 'fishes2', kind: 'fishes', x: 21, y: 1 },
    { id: 'crab3', kind: 'crab', x: 16, y: 9 },
    { id: 'bubbler2', kind: 'bubbler', x: 24, y: 8 },
    { id: 'jelly3', kind: 'jelly', x: 24, y: 14 },
    { id: 'bubbler3', kind: 'bubbler', x: 23, y: 25 },
    { id: 'crab4', kind: 'crab', x: 28, y: 20 },
    { id: 'jelly4', kind: 'jelly', x: 34, y: 10 },
    { id: 'fishes3', kind: 'fishes', x: 31, y: 20 },
    { id: 'crab5', kind: 'crab', x: 40, y: 27 },
  ],
  fun: [
    { move: 'screw', kind: 'current', x: 35, y: 16 },
    { move: 'legs', kind: 'stones', x: 17, y: 25 },
    { move: 'rocket', kind: 'peak', x: 39, y: 23 },
  ],
  ambient: [
    { kind: 'fish', area: 'coral' },
    { kind: 'fish', area: 'wreck' },
  ],
  // 도감 생물(creatures.js). 빛나는 생물 셋은 위 items에 있다. still: 제자리, roam: 구역 안을 돌아다님, pass: 가끔 지나감. prop: 함께 서 있는 물체 그림
  life: [
    { species: 'turtle', mode: 'roam', area: 'coral' },
    { species: 'clownfish', mode: 'still', x: 7, y: 9, prop: 'anemone' },
    { species: 'manta', mode: 'roam', area: 'coral' },
    { species: 'seahorse', mode: 'still', x: 6, y: 17, prop: 'seagrass' },
    { species: 'octopus', mode: 'still', x: 3, y: 23 },
    { species: 'spidercrab', mode: 'still', x: 28, y: 7 },
    { species: 'nautilus', mode: 'still', x: 19, y: 10 },
    { species: 'tubeworm', mode: 'still', x: 18, y: 19 },
    { species: 'dumbo', mode: 'roam', area: 'vents' },
    { species: 'giantsquid', mode: 'roam', area: 'trench' },
    { species: 'spermwhale', mode: 'pass', area: 'trench' },
  ],
};

// 🍳 로봇 식당 (한 칸씩 움직인다). 주방을 가운데 두고 방 넷이 바람개비처럼 둘러싼다: 어느 문으로 나가도 빙 돌아 다른 문으로 들어온다.
// - 가운데 주방: 팬 2개가 놓인 조리대 섬(p), 큰 오븐, 도마 탁자(p). 북쪽 문은 냉장고 방, 서쪽 문은 창고, 남쪽 문은 식당 홀.
//   남쪽 긴 조리대(p)는 프로펠러·로켓으로 홀에 바로 넘는 지름길, 동쪽 낮은 턱(g)은 다리·로켓·프로펠러로 텃밭에 가는 지름길.
//   오른쪽 위 구석 환풍구에 상자(턱 g: 다리·프로펠러).
// - 위 냉장고 방: 거대 냉장고 앞 미끄러운 호수(~), 얼음 기둥과 섬. 오른쪽 작은 얼음판을 미끄러지면 딸기 앞. 얼음을 안 밟아도 마른 바닥으로 다 돌 수 있다.
//   냉장고 옆 높은 선반(p 4칸) 끝에 상자(프로펠러. 로켓이 3칸 날아도 상자 곁에 못 닿게 4칸이다).
// - 왼쪽 창고(깜깜함): 높은 선반 사이 두 칸 길. 바나나는 주방 문 바로 앞, 그 옆으로 나무 상자 방에 드나드는 길, 초콜릿·김치는 안쪽. 맨 아래 구석에 숨은 상자(조명).
// - 아래 식당 홀: 문 앞에 식탁 셋, 왼쪽 쉼터, 기둥 벽 너머 케이크 잔치 방.
// - 오른쪽 텃밭: 구불구불한 산울타리, 비닐집, 벌통 옆 꿀, 아래쪽 파밭.
// stations: 팬·재료 통·식탁. 막힌 칸(#, p)에 있고 바로 옆 칸에서 바라보고 쓴다(cook.js).
const kitchen = {
  id: 'kitchen', name: '로봇 식당', emoji: '🍳', medium: 'land', dark: false, grid: true,
  briefKey: 'brief.kitchen', real: 'kitchen',
  map: [
   //0123456789012345678901234567890123456789
    '##############.#########################', // 0
    '###.....######pp#.......#####......#####', // 1
    '##.......#####pp#.......####.......#####', // 2
    '##....#..#####pp...~~~~.###........#####', // 3
    '#.............pp...~~~~................#', // 4
    '#....~~~#~~~.......~~~~................#', // 5
    '#...~~~~~.~~..............#...##....####', // 6
    '#.........................#...##......##', // 7
    '###..############...#######............#', // 8
    '#....##....#.###........g.#......###...#', // 9
    '#....##....#.............g###....####..#', // 10
    '#........###....ppppp.....##...........#', // 11
    '####.....###..............g............#', // 12
    '#.........................g.......##...#', // 13
    '#..............ppp..pp....####....##...#', // 14
    '#..###.....#p.............#####.......##', // 15
    '#..#.......#pp............#####......###', // 16
    '#..#..###..#ppppppppp#..#######..#######', // 17
    '#.....#....#...........................#', // 18
    '##....#..###...........................#', // 19
    '####.....###....#...#...#...#..........#', // 20
    '#...........................#....####..#', // 21
    '#.....................#..........####..#', // 22
    '#..###..#..#...........................#', // 23
    '#..###..#..###....##........#.........##', // 24
    '########################################', // 25
  ],
  start: [18, 10],
  zones: {
    home: { x: 17, y: 9, w: 3, h: 2 },
  },
  stations: [
    { id: 'pan1', kind: 'pan', x: 17, y: 11 },
    { id: 'pan2', kind: 'pan', x: 19, y: 11 },
    { id: 'binStrawberry', kind: 'bin', food: 'strawberry', x: 24, y: 3 },
    { id: 'binBlueberry', kind: 'bin', food: 'blueberry', x: 8, y: 1 },
    { id: 'binCheese', kind: 'bin', food: 'cheese', x: 1, y: 3 },
    { id: 'binBanana', kind: 'bin', food: 'banana', x: 9, y: 12 },
    { id: 'binChoco', kind: 'bin', food: 'choco', x: 7, y: 17 },
    { id: 'binKimchi', kind: 'bin', food: 'kimchi', x: 8, y: 23 },
    { id: 'binHoney', kind: 'bin', food: 'honey', x: 31, y: 7 },
    { id: 'binPajeon', kind: 'bin', food: 'pajeon', x: 34, y: 14 },
    { id: 'seat1', kind: 'seat', x: 20, y: 20 },
    { id: 'seat2', kind: 'seat', x: 24, y: 20 },
    { id: 'seat3', kind: 'seat', x: 22, y: 22 },
  ],
  items: [
    { id: 'crate1', type: 'crate', x: 8, y: 10 },
    { id: 'crate2', type: 'crate', x: 14, y: 22 },
    { id: 'crate3', type: 'crate', x: 30, y: 2 },
  ],
  boxes: [
    { id: 'kitchen-ladle', x: 14, y: 0, part: 'ladle', needs: [['propeller']] },
    { id: 'kitchen-hook', x: 1, y: 24, part: 'hook', needs: [['lamp']], hidden: true },
    { id: 'kitchen-water', x: 25, y: 9, part: 'water', needs: [['legs'], ['propeller']] },
  ],
  goal: { type: 'cook', count: 3, needsAny: ['claw', 'hook'] },
  // 벽은 그 벽 앞면이 보이는 방 것: 냉장고 방 남쪽 벽은 주방·창고, 주방 남쪽 벽은 홀
  areas: [
    { id: 'kitchen', name: '주방', theme: 'tile', x: 12, y: 8, w: 15, h: 9 },
    { id: 'fridge', name: '냉장고 방', theme: 'frost', x: 0, y: 0, w: 27, h: 8 },
    { id: 'store', name: '창고', theme: 'plank', dark: true, x: 0, y: 8, w: 12, h: 18 },
    { id: 'hall', name: '식당 홀', theme: 'carpet', x: 12, y: 17, w: 28, h: 9 },
    { id: 'garden', name: '텃밭', theme: 'grass', x: 27, y: 0, w: 13, h: 17 },
  ],
  landmarks: [
    { id: 'oven', kind: 'oven', x: 13, y: 8, w: 3, h: 2 },
    { id: 'bigFridge', kind: 'bigFridge', x: 9, y: 0, w: 5, h: 4 },
    { id: 'shelfTower', kind: 'shelfTower', x: 5, y: 9, w: 2, h: 2 },
    { id: 'cakeTable', kind: 'cakeTable', x: 33, y: 21, w: 4, h: 2 },
    { id: 'greenhouse', kind: 'greenhouse', x: 35, y: 1, w: 4, h: 3 },
  ],
  toys: [
    { id: 'toaster1', kind: 'toaster', x: 12, y: 9 },
    { id: 'pot1', kind: 'pot', x: 22, y: 9 },
    { id: 'tomato1', kind: 'tomato', x: 25, y: 15 },
    { id: 'dishes1', kind: 'dishes', x: 14, y: 16 },
    { id: 'ice1', kind: 'iceBlock', x: 9, y: 6 },
    { id: 'ice2', kind: 'iceBlock', x: 3, y: 1 },
    { id: 'ice3', kind: 'iceBlock', x: 20, y: 1 },
    { id: 'tomato2', kind: 'tomato', x: 2, y: 10 },
    { id: 'pot2', kind: 'pot', x: 10, y: 18 },
    { id: 'dishes2', kind: 'dishes', x: 10, y: 24 },
    { id: 'tomato3', kind: 'tomato', x: 2, y: 18 },
    { id: 'dishes3', kind: 'dishes', x: 18, y: 18 },
    { id: 'pot3', kind: 'pot', x: 26, y: 23 },
    { id: 'dishes4', kind: 'dishes', x: 29, y: 18 },
    { id: 'dishes5', kind: 'dishes', x: 31, y: 23 },
    { id: 'toaster2', kind: 'toaster', x: 37, y: 24 },
    { id: 'hive1', kind: 'beehive', x: 33, y: 7 },
    { id: 'hive2', kind: 'beehive', x: 29, y: 8 },
    { id: 'flowers1', kind: 'flowerbed', x: 37, y: 8 },
    { id: 'flowers2', kind: 'flowerbed', x: 28, y: 12 },
    { id: 'flowers3', kind: 'flowerbed', x: 29, y: 13 },
    { id: 'flowers4', kind: 'flowerbed', x: 30, y: 12 },
    { id: 'flowers5', kind: 'flowerbed', x: 37, y: 15 },
    { id: 'tomato4', kind: 'tomato', x: 34, y: 3 },
  ],
  fun: [
    { move: 'propeller', kind: 'wind', x: 23, y: 11 },
    { move: 'propeller', kind: 'wind', x: 36, y: 12 },
  ],
  ambient: [
    { kind: 'mouse', area: 'store' },
    { kind: 'cat', area: 'hall' },
    { kind: 'bee', area: 'garden' },
  ],
  naps: { cat: [25.4, 17] },   // 배경 생명 가운데 자리를 정해 잠든 것: 홀 벽 위 고양이
  // 장식(걷는 데 영향 없음). stands: 막힌 칸에 벽 대신 세우는 것(조리대 칸이면 조리대 위에). decals: 바닥에 납작하게(top: 벽 윗면에). trails: 밟아서 난 흙길.
  // lights: 바닥에 떨어진 빛 [x, y, 반지름 가로, 세로, 색, 진하기, 기울기](땅 조각에 한 번 그려 둔다)
  stands: [
    { art: 'batter', x: 18, y: 11 }, { art: 'counterBread', x: 16, y: 14 }, { art: 'counterSink', x: 21, y: 14 },
    { art: 'counterSink', x: 14, y: 17 }, { art: 'counterBread', x: 17, y: 17 }, { art: 'iceCream', x: 19, y: 17 },
    { art: 'barrels', x: 6, y: 19 }, { art: 'barrels', x: 3, y: 12 },
    { art: 'palm', x: 16, y: 20 }, { art: 'lamp', x: 28, y: 24 },
    { art: 'palm', x: 13, y: 24 }, { art: 'palm', x: 18, y: 24 }, { art: 'lamp', x: 19, y: 24 }, { art: 'palm', x: 38, y: 24 },
    { art: 'fountain', x: 33, y: 9, w: 2, h: 2 }, { art: 'wheelbarrow', x: 28, y: 1 },
  ],
  decals: [
    { kind: 'dMat', x: 18.5, y: 10.42, w: 1.7, a: 0.75 }, { kind: 'dMat', x: 18.5, y: 12.62, w: 1.7, a: 0.75 }, { kind: 'dFlour', x: 16.2, y: 15.45, w: 1, a: 0.6 }, { kind: 'dPaws', x: 22.6, y: 15.6, w: 1.5, rot: 1.3, a: 0.7 },
    { kind: 'dFrost', x: 11.4, y: 4.7, w: 1.6, a: 0.8 }, { kind: 'dFrost', x: 22.2, y: 1.8, w: 1.3, a: 0.8 }, { kind: 'dFrost', x: 3.2, y: 4.2, w: 1.2, a: 0.8 },
    { kind: 'dRug', x: 22.5, y: 21.3, w: 3.9 }, { kind: 'dRug', x: 14.4, y: 19.6, w: 2.4 }, { kind: 'dRug', x: 35, y: 22.5, w: 4.6 },
    { kind: 'dPetals', x: 28.5, y: 13.4, w: 1, a: 0.85 }, { kind: 'dPetals', x: 36.4, y: 5.2, w: 1.7, a: 0.9 }, { kind: 'dPetals', x: 36.2, y: 11.5, w: 1.1, rot: 2, a: 0.9 },
    { kind: 'dFrost', x: 0.9, y: 1.1, w: 1.2, top: true, a: 0.75 }, { kind: 'dFrost', x: 25.6, y: 1.7, w: 1.7, top: true, a: 0.75 }, { kind: 'dFrost', x: 16.5, y: 1, w: 0.7, top: true, a: 0.7 },
  ],
  trails: [
    [[26.4, 4.9], [28.6, 4.9], [32.2, 4.6], [32.6, 8.2], [31.6, 11.4], [32, 14], [32, 17.2]],
    [[31.9, 8.4], [29, 8.8], [28, 11.4]], [[32, 11.6], [34, 12], [36.6, 11.6], [37.6, 13.6]],
  ],
  lights: [
    [22.5, 21.2, 5.6, 3.6, '255,206,110', 0.55], [35, 22.6, 4.2, 2.8, '255,206,110', 0.5], [14.4, 21.4, 3, 2.2, '255,200,110', 0.36],
    [14.5, 10.7, 2.4, 1.3, '255,170,70', 0.34], [18.5, 12.4, 3.4, 1.8, '255,214,140', 0.26],
    [11.8, 4.9, 2.6, 1.5, '120,226,255', 0.4],
    [29.6, 4.4, 2.6, 1.1, '255,246,150', 0.6, -0.6], [33.6, 6, 2.4, 1, '255,246,150', 0.5, -0.6], [36.6, 9.4, 2.4, 1, '255,246,150', 0.56, -0.6], [30.4, 10.4, 2.8, 1.1, '255,246,150', 0.56, -0.6], [33.6, 15, 2.4, 1, '255,246,150', 0.54, -0.6],
  ],
};

// 🪐 화성 탐사. 붉은 돌 샘플 3개를 착륙선(home)으로.
// - 왼쪽 위 착륙 기지: 철판 위 착륙선, 온실, 화물 상자, 충전소, 드론, 안테나, 태양 전지판. 아래쪽은 무너진 바위벽(#, 왼쪽 b: 드릴·로켓포 지름길).
// - 가운데 위 모래 언덕(s): 바퀴는 헛돌아 느림. 큰 바위산(메사). 샘플 1.
// - 오른쪽 위 얼음 언덕: 얼음 언덕 속 상자(i: 레이저), 두꺼운 얼음 호수(I).
// - 오른쪽 아래 수정 골짜기: 큰 보라 수정, 건드리면 음이 다른 수정 6개, 얼음 덩어리 사이 샘플 3.
// - 왼쪽 아래 붉은 평원: 용암 동굴, 소금 땅. 바위벽 바로 아래 샘플 2, 돌밭(r) 한가운데 상자(바퀴·프로펠러), 묻힌 돌, 옛 탐사 로버.
// - 가운데 아래 크레이터: 둘레 구덩이(p 2칸) 안 봉우리에 상자(프로펠러·로켓).
const mars = {
  id: 'mars', name: '화성 탐사', emoji: '🪐', medium: 'land', dark: false,
  briefKey: 'brief.mars', real: 'mars',
  map: [
   //01234567890123456789012345678901234567890123
    '..............ssssss....ssssss..............', // 0
    '..........##..ssss..ssssss..ss....rr........', // 1
    '..###.....##..ss..ssssss.ssss.......iii.....', // 2
    '..###..###....s.sssrr.ssss..s......i###i....', // 3
    '#.###.####....ssss.rr.ss.s.ss.....i#####i...', // 4
    '...........##.ss.sssssss..ssss....i##.##i...', // 5
    '..............ssssss..ssssss.s....i##i##i...', // 6
    '.....r....ss....ssss###ss.sss......##i##....', // 7
    '..r.###...s.......ss####s..ss.......iii.....', // 8
    '........ss..r#s...s.####..ss................', // 9
    '...r..ss......ss....####...s....r...........', // 10
    '.rr........r..sss....##.............IIII....', // 11
    '##bb########..ss...................IIIIII...', // 12
    '...................................IIIIII...', // 13
    '................r.......rr..........IIII....', // 14
    '......rr...s......r.........................', // 15
    '..s..rrrr.........pppppppp......r.......r...', // 16
    '....rrrrrr.......rpppppppp........ii........', // 17
    '###.rrr.rrr.......pp....pp.r.....iiii...ii..', // 18
    '###.rrrrrr........pp....pp.###....ii....ii..', // 19
    '.....rrrr..s......pp....pp.###..............', // 20
    '......rr........r.pp....pp.........r........', // 21
    '..s.......r.......pppppppp.r....ii.....ii...', // 22
    '..................pppppppp......ii.###.ii...', // 23
    '.........r......s...r.....s........###......', // 24
    '.###......g.g...s.....rr..........r....s....', // 25
    '.###.............r....r....s...........sr...', // 26
    '............................................', // 27
  ],
  start: [3, 6],
  zones: {
    home: { x: 1, y: 5, w: 5, h: 2 },
  },
  items: [
    { id: 'rock1', type: 'sample', x: 25, y: 4, to: 'home' },
    { id: 'rock2', type: 'sample', x: 3, y: 14, to: 'home' },
    { id: 'rock3', type: 'sample', x: 40, y: 20, to: 'home' },
    { id: 'buried1', type: 'buried', x: 2, y: 23 },
    { id: 'buried2', type: 'buried', x: 27, y: 26 },
    { id: 'crate1', type: 'crate', x: 30, y: 6 },
    { id: 'crate2', type: 'crate', x: 13, y: 20 },
    { id: 'crate3', type: 'crate', x: 30, y: 21 },
  ],
  boxes: [
    { id: 'mars-tread', x: 21, y: 19, part: 'tread', needs: [['propeller'], ['rocket']] },
    { id: 'mars-drill', x: 37, y: 5, part: 'drill', needs: [['laser']] },
    { id: 'mars-legs', x: 7, y: 18, part: 'laser', needs: [['propeller'], ['wheel']] },
  ],
  goal: { type: 'collect', item: 'sample', count: 3, to: 'home', needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'base', name: '착륙 기지', theme: 'basesoil', x: 0, y: 0, w: 14, h: 13 },
    { id: 'dunes', name: '모래 언덕', theme: 'dune', x: 14, y: 0, w: 16, h: 13 },
    { id: 'ice', name: '얼음 언덕', theme: 'ice', x: 30, y: 0, w: 14, h: 14 },
    { id: 'crystal', name: '수정 골짜기', theme: 'crystal', x: 30, y: 14, w: 14, h: 14 },
    { id: 'plain', name: '붉은 평원', theme: 'redsoil', x: 0, y: 13, w: 15, h: 15 },
    { id: 'crater', name: '크레이터', theme: 'crater', x: 15, y: 14, w: 14, h: 13 },
  ],
  floors: [{ theme: 'metal', x: 0, y: 1, w: 8, h: 7 }],
  decals: [
    { kind: 'dPad', x: 3.5, y: 4.1, w: 4.3 },
    { kind: 'dHazard', x: 6.6, y: 5.5, w: 0.7 }, { kind: 'dHazard', x: 6.6, y: 6.5, w: 0.7 },
    { kind: 'dTracks', x: 9.3, y: 6.9, w: 2.6, rot: 0.08 }, { kind: 'dTracks', x: 11.3, y: 7.2, w: 2.6, rot: 0.2 }, { kind: 'dTracks', x: 13.2, y: 7.8, w: 2.6, rot: 0.32 },
    { kind: 'dBlueSand', x: 17.4, y: 9.2, w: 3.4 }, { kind: 'dBlueSand', x: 26.6, y: 7.6, w: 3.8, rot: 0.3 }, { kind: 'dBlueSand', x: 19.5, y: 1.2, w: 2.8, rot: -0.2 },
    { kind: 'dSalt', x: 12, y: 14.8, w: 3.4 }, { kind: 'dSalt', x: 6.6, y: 25.2, w: 3.8, rot: 0.4 }, { kind: 'dSalt', x: 13, y: 23.4, w: 2.4, rot: 1.2 },
    { kind: 'dBlueSand', x: 16.5, y: 25, w: 2.6, rot: 1.4 }, { kind: 'dBlueSand', x: 27, y: 25.4, w: 2.8, rot: 1 },
    { kind: 'dPebbles', x: 1.2, y: 8.6, w: 1.2 }, { kind: 'dPebbles', x: 7.6, y: 1.6, w: 1.2, rot: 0.7 },
    { kind: 'shards', x: 36.4, y: 25.4, w: 2.6 }, { kind: 'shards', x: 33.4, y: 15.6, w: 1.8 }, { kind: 'shards', x: 42.4, y: 23, w: 1.6, rot: 0.5 },
  ],
  landmarks: [
    { id: 'lander', kind: 'lander', x: 2, y: 2, w: 3, h: 3 },
    { id: 'radar', kind: 'radar', x: 10, y: 1, w: 2, h: 2 },
    { id: 'solar', kind: 'solarPanel', x: 4, y: 8, w: 3, h: 1 },
    { id: 'mesa', kind: 'mesa', x: 20, y: 8, w: 4, h: 3 },
    { id: 'rover', kind: 'oldRover', x: 1, y: 25, w: 3, h: 2 },
    { id: 'greenhouse', kind: 'greenhouse', x: 7, y: 3, w: 3, h: 2 },
    { id: 'containers', kind: 'containers', x: 11, y: 5, w: 2, h: 1 },
    { id: 'lamp1', kind: 'lampPost', x: 6, y: 4, w: 1, h: 1 },
    { id: 'lamp2', kind: 'lampPost', x: 13, y: 9, w: 1, h: 1 },
    { id: 'flag', kind: 'flag', x: 0, y: 4, w: 1, h: 1 },
    { id: 'meteorite', kind: 'meteorite', x: 27, y: 19, w: 3, h: 2 },
    { id: 'lavaTube', kind: 'lavaTube', x: 0, y: 18, w: 3, h: 2 },
    { id: 'bigCrystal', kind: 'crystalBig', toy: 'crystal', note: -1, x: 35, y: 23, w: 3, h: 2 },   // 둘레를 건드리면 낮은 음
  ],
  toys: [
    { id: 'roll1', kind: 'rollingRock', x: 12, y: 3 },
    { id: 'devil1', kind: 'dustDevil', x: 9, y: 9 },
    { id: 'devil2', kind: 'dustDevil', x: 18, y: 5 },
    { id: 'probe1', kind: 'oldProbe', x: 27, y: 10 },
    { id: 'roll2', kind: 'rollingRock', x: 16, y: 2 },
    { id: 'geyser1', kind: 'geyser', x: 36, y: 10 },
    { id: 'geyser2', kind: 'geyser', x: 42, y: 9 },
    { id: 'devil3', kind: 'dustDevil', x: 33, y: 24 },
    { id: 'roll3', kind: 'rollingRock', x: 37, y: 27 },
    { id: 'devil4', kind: 'dustDevil', x: 8, y: 22 },
    { id: 'probe2', kind: 'oldProbe', x: 11, y: 16 },
    { id: 'roll4', kind: 'rollingRock', x: 5, y: 13 },
    { id: 'probe3', kind: 'oldProbe', x: 28, y: 15 },
    { id: 'roll5', kind: 'rollingRock', x: 16, y: 26 },
    { id: 'geyser3', kind: 'geyser', x: 21, y: 25 },
    { id: 'charger1', kind: 'charger', x: 7, y: 7 },
    { id: 'drone1', kind: 'drone', x: 11, y: 7 },
    { id: 'drone2', kind: 'drone', x: 25, y: 2 },
    // 수정: note는 음 번호(도레미솔라도), art는 그림
    { id: 'crystal1', kind: 'crystal', art: 'crystalBlue', note: 0, x: 31, y: 17 },
    { id: 'crystal2', kind: 'crystal', art: 'crystalAmber', note: 1, x: 38, y: 17 },
    { id: 'crystal3', kind: 'crystal', art: 'crystalAmber', note: 2, x: 34, y: 23 },
    { id: 'crystal4', kind: 'crystal', art: 'crystalBlue', note: 3, x: 38, y: 24 },
    { id: 'crystal5', kind: 'crystal', art: 'crystalBig', note: 4, x: 42, y: 24 },
    { id: 'crystal6', kind: 'crystal', art: 'crystalBig', note: 5, x: 31, y: 25 },
  ],
  fun: [
    { move: 'wheel', kind: 'ramp', x: 17, y: 12 },
    { move: 'propeller', kind: 'wind', x: 28, y: 2 },
    { move: 'rocket', kind: 'peak', x: 22, y: 20 },
    { move: 'legs', kind: 'stones', x: 11, y: 25 },
  ],
  ambient: [
    { kind: 'tumbleweed', area: 'plain' },
    { kind: 'miniRover', area: 'dunes' },
  ],
};

// 📦 드론 배달. 굽이치는 강과 물길이 있는 마을. 우체국에서 택배를 들고 단서를 보며 이웃 아홉을 찾아간다.
// - 위쪽 가운데·오른쪽 큰길: 우체국(home, 택배 선반 post, 나루터), 소방서(종 옆), 빵집(시계탑 옆).
// - 가운데 강가: 강이 S자로 흐르고 물길 고리가 섬을 만든다. 섬에 잠수 가게(돛단배 옆), 다리 다섯 곳으로 사방과 이어진다. 아래쪽 못가에 엄마 오리.
// - 왼쪽 위 공원: 채소 가게(온실 옆), 탐험 캠프(큰 나무 옆), 분수 풀밭. 물길이 가운데를 가른다. 북쪽 강 징검다리(g)는 다리 지름길.
// - 왼쪽 아래 골목: 담 사이 구불구불한 길, 동물병원(빨랫줄 옆), 태권도장(로봇 동상 옆). 덩굴(v) 안 상자, 태권도장 뒤 좁은 골목, 고양이 나무.
// - 오른쪽 언덕 옥상: 위층 천문대(바람개비 옆), 아래층 도서관(해바라기 옆). 사이는 턱(p)이고 비탈 (36~37,22~23)로만 이어진다. 엘리베이터는 층마다 하나씩.
//   난간(#)에 둘러싸인 발코니 상자(p 두 칸 건너: 프로펠러·로켓. 다리로 뛰면 1칸 안에 못 들게 멀다), 옥상 아래 모래 길 끝에 숨은 풀밭, 동쪽 물길 끝 뒤에 숨은 꽃밭.
// 낮은 지붕(빵집·잠수 가게·채소 가게·태권도장·동물병원)과 옥상 가장자리는 p, 강과 물길은 w(다리는 .), 낮은 담과 울타리는 g, 갈대는 r.
// post: 택배 선반(막힌 칸, 바로 아래에서 집는다). homes: 이웃 집(building = landmarks id, host = 이웃이 선 막힌 칸, far = 우체국에서 0 가까움·1 중간·2 멂).
// events: 깜짝 사건 자리(duck 아기 오리 → 엄마, cat 나무 칸과 트램펄린, smoke 쓰레기통과 소방서 종 앞).
const town = {
  id: 'town', name: '드론 배달', emoji: '📦', medium: 'land', dark: false,
  briefKey: 'brief.town', real: 'town',
  map: [
   //01234567890123456789012345678901234567890123
    '#.............wwww..........................', // 0
    '.......................#....##..#.#.........', // 1
    '...................####.....................', // 2
    '...pppp###..wwww.#.####.####.......pppp.##..', // 3
    '...pppp###..wwww...#....#######....pppp.##..', // 4
    '......#...g.wwww...................#.......#', // 5
    '..........g..gsg............................', // 6
    '..........g...wwww....#.....wwww.#..........', // 7
    '####..ww.....rwwwww.........wwww....wwwwwww.', // 8
    '####..wwwww..wwwwww..wwwww..wwwww..wwwwwwww.', // 9
    '...#..wwwww..wwwwww..wwwwwwwwwwww..ww..wwww.', // 10
    '......wwww....#..ww......wwwwww.........ww..', // 11
    '......www.................ww..........#.ww..', // 12
    '###...www............pppp.ww.#.##ppp..#.ww.p', // 13
    '###...#########wwwwr.pppp.ww...pppppp...pppp', // 14
    '..........pppp#www......#......p####pppppppp', // 15
    '###...###.pppp#www.............p#####p#.pppp', // 16
    '..#.......#.#.......#.....ww..p#...#.p#.####', // 17
    '..#.........g............ww.r.p#.....p..####', // 18
    'v##.........g...wwww.##.rww...p......p..#...', // 19
    '..#pppp#...ww..wwwwww##..ww...pp...ppp....##', // 20
    '..#pppp..wwww..wwwwwww...ww...#p...ppp....##', // 21
    '..#...#..www...##.rwwww..www..#p........####', // 22
    '..#................wwww...ww...p#.......pp..', // 23
    '..##........................#.pppppppppp####', // 24
    '..##.....ww###..................pppp..pppp..', // 25
    '....###.#........wwwwwwwwwwww...............', // 26
    '...............#.wwwwwwwwwwww...............', // 27
  ],
  start: [27, 6],
  links: [   // 엘리베이터 둘: 오가는 두 방향씩
    { from: [38, 14], to: [38, 18] }, { from: [38, 18], to: [38, 14] },   // 큰길 쪽 ↔ 아래층(도서관)
    { from: [30, 23], to: [31, 19] }, { from: [31, 19], to: [30, 23] },   // 섬 쪽 물길 옆 ↔ 위층(천문대)
  ],
  zones: { home: { x: 26, y: 5, w: 5, h: 2 } },
  post: { x: 28, y: 4, w: 3 },
  homes: [
    { id: 'bakery', building: 'bakery', host: [35, 5], far: 0 },
    { id: 'fire', building: 'fire', host: [19, 4], far: 0 },
    { id: 'diving', building: 'diving', host: [24, 15], far: 0 },
    { id: 'star', building: 'star', host: [35, 17], far: 1 },
    { id: 'camp', building: 'camp', host: [3, 10], far: 2 },
    { id: 'farm', building: 'farm', host: [6, 5], far: 1 },
    { id: 'taekwondo', building: 'taekwondo', host: [6, 22], far: 2 },
    { id: 'library', building: 'library', host: [40, 19], far: 1 },
    { id: 'vet', building: 'vet', host: [10, 17], far: 2 },
  ],
  events: {
    duck: { at: [9, 13], to: [23, 25] },
    cat: { tree: [16, 22], tramp: 'tramp2' },
    smoke: { at: [32, 5], bell: [17, 4] },
  },
  items: [
    { id: 'crate1', type: 'crate', x: 42, y: 1 },
    { id: 'crate2', type: 'crate', x: 2, y: 1 },
    { id: 'crate3', type: 'crate', x: 30, y: 15 },
  ],
  boxes: [
    { id: 'town-rocketgun', x: 0, y: 17, part: 'rocketgun', needs: [['laser'], ['water']] },
    { id: 'town-light', x: 43, y: 23, part: 'light', needs: [['propeller'], ['rocket']] },
  ],
  goal: { type: 'mail', count: 3, needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'street', name: '큰길', theme: 'paving', x: 18, y: 0, w: 26, h: 9 },
    { id: 'river', name: '강가', theme: 'sand', x: 16, y: 9, w: 14, h: 19 },
    { id: 'park', name: '공원', theme: 'grass', x: 0, y: 0, w: 14, h: 14 },
    { id: 'alley', name: '골목', theme: 'brick', x: 0, y: 14, w: 15, h: 14 },
    { id: 'hill', name: '언덕 옥상', theme: 'roof', x: 30, y: 14, w: 14, h: 12 },
  ],
  // 그림만(townground.js): 다리 상판 [x, y, 폭, 높이], 징검다리 칸, 흰 울타리 [x, y, 길이], 찻길, 옥상(위층·아래층의 한 칸, 비탈, 앞 난간 줄, 그림 범위, 아래층 잔디밭, 위층 그림자 [x, y, 길이], 난간 [x0, x1, 바닥 y])
  bridges: [[12, 1, 6, 2], [16, 12, 4, 2], [14, 17, 5, 2], [17, 24, 5, 2], [19, 9, 2, 3], [26, 15, 2, 2], [23, 21, 2, 3], [33, 9, 2, 2], [11, 9, 2, 2], [13, 20, 2, 2], [9, 23, 2, 2]],
  decals: [
    { kind: 'dCrosswalk', x: 29.5, y: 6.45, w: 1.1 }, { kind: 'dCrosswalk', x: 20.6, y: 6.45, w: 1.1 }, { kind: 'dCrosswalk', x: 35.5, y: 6.45, w: 1.1 },
    // 공원 왼쪽 위: 돗자리와 꽃, 나무 밑 낙엽
    { kind: 'dMat', x: 8.4, y: 1.2, w: 1.6 }, { kind: 'dPetals', x: 6.2, y: 0.8, w: 1.7, rot: 0.4 }, { kind: 'dPetals', x: 3.3, y: 0.7, w: 1.4, rot: -0.5 }, { kind: 'dPetals', x: 9.7, y: 2.6, w: 1.3, rot: 1.8 }, { kind: 'dLeaves', x: 1, y: 1.1, w: 1.3 },
    { kind: 'dLeaves', x: 2.2, y: 14.5, w: 1.8 }, { kind: 'dPetals', x: 1, y: 6.9, w: 1.2 }, { kind: 'dPetals', x: 12.6, y: 12.9, w: 1.7, a: 0.9 },
    // 큰길과 강가
    { kind: 'dLeaves', x: 24.4, y: 1.7, w: 1.5 }, { kind: 'dLeaves', x: 33.5, y: 2, w: 1.7, rot: 0.8 }, { kind: 'dPuddle', x: 40.4, y: 6.6, w: 1.2 }, { kind: 'dLeaves', x: 42.8, y: 6, w: 1.2, rot: 2 }, { kind: 'dPetals', x: 25.5, y: 25.3, w: 1.6 }, { kind: 'dLeaves', x: 28.8, y: 25.2, w: 1.2 },
    { kind: 'dMat', x: 22.6, y: 17, w: 1.2 }, { kind: 'dPetals', x: 22.2, y: 20.7, w: 1.4 },
    // 골목: 바닥 그림, 웅덩이
    { kind: 'dChalk', x: 8, y: 24.1, w: 1.5, a: 0.95 }, { kind: 'dChalk', x: 4.7, y: 15.6, w: 1.5, rot: 0.2, a: 0.9 }, { kind: 'dPuddle', x: 4.8, y: 24.9, w: 1.5 }, { kind: 'dPuddle', x: 4.2, y: 18.1, w: 1 }, { kind: 'dLeaves', x: 14.4, y: 26.8, w: 1.5 },
    // 옥상
    { kind: 'dMat', x: 34.6, y: 19.4, w: 1.2 }, { kind: 'dPetals', x: 41.6, y: 26.9, w: 1.9 },
  ],
  fords: [[13, 6], [14, 6], [15, 6]],
  fences: [[10, 5, 3]],
  road: { pts: [[17.7, 6.45], [37.2, 6.45]], w: 0.86 },
  roof: { up: [33, 18], down: [38, 18], slope: [36, 22, 2, 2], front: 24, box: [30, 14, 14, 11], lawn: [38.35, 19.85, 3.2, 1.75], step: [[38, 16, 6]], rails: [[30, 44, 24.42]] },
  floors: [   // 구역을 넘나드는 산책길과 풀밭
    { theme: 'paving', x: 31, y: 10, w: 13, h: 4 },
    { theme: 'grass', x: 38, y: 17, w: 6, h: 7 },
    { theme: 'paving', x: 36, y: 22, w: 2, h: 2 },
    { theme: 'grass', x: 39, y: 26, w: 5, h: 2 },
    { theme: 'grass', x: 22, y: 24, w: 7, h: 2 },
    { theme: 'grass', x: 20, y: 18, w: 4, h: 3 },
    { theme: 'sand', x: 10, y: 0, w: 3, h: 9 },
    { theme: 'sand', x: 3, y: 6, w: 8, h: 2 },
    { theme: 'sand', x: 4, y: 8, w: 2, h: 7 },
    { theme: 'paving', x: 20, y: 14, w: 6, h: 4 },
    { theme: 'sand', x: 30, y: 26, w: 9, h: 2 },
    { theme: 'sand', x: 28, y: 14, w: 2, h: 12 },
    { theme: 'sand', x: 30, y: 25, w: 14, h: 1 },
  ],
  landmarks: [
    { id: 'post', kind: 'post', x: 24, y: 3, w: 4, h: 2 },
    { id: 'bakery', kind: 'bakery', x: 35, y: 3, w: 4, h: 2 },
    { id: 'fire', kind: 'fire', x: 19, y: 2, w: 4, h: 2 },
    { id: 'diving', kind: 'diving', x: 21, y: 13, w: 4, h: 2 },
    { id: 'star', kind: 'star', x: 32, y: 15, w: 4, h: 2 },
    { id: 'camp', kind: 'camp', x: 0, y: 8, w: 4, h: 2 },
    { id: 'farm', kind: 'farm', x: 3, y: 3, w: 4, h: 2 },
    { id: 'taekwondo', kind: 'taekwondo', x: 3, y: 20, w: 4, h: 2 },
    { id: 'library', kind: 'library', x: 40, y: 17, w: 4, h: 2 },
    { id: 'vet', kind: 'vet', x: 10, y: 15, w: 4, h: 2 },
    { id: 'clock', kind: 'clock', x: 40, y: 3, w: 2, h: 2 },
    { id: 'bell', kind: 'bell', x: 17, y: 3, w: 1, h: 1 },
    { id: 'boat', kind: 'boat', x: 21, y: 19, w: 2, h: 2 },
    { id: 'pinwheel', kind: 'pinwheel', x: 36, y: 16, w: 1, h: 1 },
    { id: 'bigTree', kind: 'bigTree', x: 0, y: 13, w: 3, h: 2 },
    { id: 'greenhouse', kind: 'greenhouse', x: 7, y: 3, w: 3, h: 2 },
    { id: 'statue', kind: 'statue', x: 2, y: 24, w: 2, h: 2 },
    { id: 'planter', kind: 'planter', x: 42, y: 20, w: 2, h: 1 },
    { id: 'laundry', kind: 'laundry', x: 6, y: 16, w: 3, h: 1 },
    { id: 'liftA', kind: 'elevator', x: 38, y: 12, w: 1, h: 2 },
    { id: 'liftATop', kind: 'elevator', x: 38, y: 16, w: 1, h: 2 },
    { id: 'liftB', kind: 'elevator', x: 30, y: 21, w: 1, h: 2 },
    { id: 'liftBTop', kind: 'elevator', x: 31, y: 17, w: 1, h: 2 },
    { id: 'catTree', kind: 'catTree', x: 15, y: 22, w: 2, h: 1 },
    { id: 'tree1', kind: 'tree', x: 23, y: 1, w: 1, h: 1 }, { id: 'tree2', kind: 'tree', x: 32, y: 1, w: 1, h: 1 }, { id: 'tree3', kind: 'tree', x: 43, y: 5, w: 1, h: 1 },
    { id: 'tree4', kind: 'tree', x: 0, y: 0, w: 1, h: 1 }, { id: 'tree5', kind: 'tree', x: 14, y: 11, w: 1, h: 1 }, { id: 'tree6', kind: 'tree', x: 8, y: 26, w: 1, h: 1 },
    { id: 'tree7', kind: 'tree', x: 28, y: 24, w: 1, h: 1 }, { id: 'tree8', kind: 'tree', x: 34, y: 1, w: 1, h: 1 }, { id: 'tree9', kind: 'tree', x: 15, y: 27, w: 1, h: 1 },
    { id: 'lamp1', kind: 'lampPost', x: 22, y: 7, w: 1, h: 1 }, { id: 'lamp2', kind: 'lampPost', x: 33, y: 7, w: 1, h: 1 }, { id: 'lamp3', kind: 'lampPost', x: 29, y: 13, w: 1, h: 1 },
    { id: 'lamp4', kind: 'lampPost', x: 20, y: 17, w: 1, h: 1 }, { id: 'lamp5', kind: 'lampPost', x: 7, y: 20, w: 1, h: 1 }, { id: 'lamp6', kind: 'lampPost', x: 32, y: 23, w: 1, h: 1 },
    { id: 'bench1', kind: 'bench', x: 31, y: 13, w: 2, h: 1 }, { id: 'bench2', kind: 'bench', x: 28, y: 1, w: 2, h: 1 },
  ],
  toys: [
    { id: 'fountain1', kind: 'fountain', x: 12, y: 12 },
    { id: 'tramp1', kind: 'trampoline', x: 1, y: 5 },
    { id: 'flowers1', kind: 'flowerbed', x: 12, y: 8 },
    { id: 'flowers2', kind: 'flowerbed', x: 10, y: 12 },
    { id: 'pigeons1', kind: 'pigeons', x: 24, y: 7 },
    { id: 'pigeons2', kind: 'pigeons', x: 42, y: 6 },
    { id: 'flowers3', kind: 'flowerbed', x: 33, y: 3 },
    { id: 'flowers4', kind: 'flowerbed', x: 19, y: 16 },
    { id: 'pigeons3', kind: 'pigeons', x: 22, y: 18 },
    { id: 'pigeons4', kind: 'pigeons', x: 26, y: 24 },
    { id: 'pigeons5', kind: 'pigeons', x: 0, y: 20 },
    { id: 'flowers5', kind: 'flowerbed', x: 7, y: 18 },
    { id: 'tramp2', kind: 'trampoline', x: 15, y: 23 },
    { id: 'flowers6', kind: 'flowerbed', x: 32, y: 21 },
    { id: 'tramp3', kind: 'trampoline', x: 33, y: 22 },
    { id: 'pigeons6', kind: 'pigeons', x: 39, y: 23 },
    { id: 'tramp4', kind: 'trampoline', x: 42, y: 26 },
    { id: 'flowers7', kind: 'flowerbed', x: 40, y: 26 },
    { id: 'flowers8', kind: 'flowerbed', x: 42, y: 12 },
    { id: 'pigeons7', kind: 'pigeons', x: 30, y: 1 },
    { id: 'flowers9', kind: 'flowerbed', x: 6, y: 25 },
    { id: 'tramp5', kind: 'trampoline', x: 12, y: 27 },
    { id: 'pigeons8', kind: 'pigeons', x: 33, y: 27 },
  ],
  fun: [
    { move: 'wheel', kind: 'ramp', x: 38, y: 6 },
    { move: 'propeller', kind: 'wind', x: 34, y: 21 },
    { move: 'legs', kind: 'stones', x: 14, y: 6 },
    { move: 'screw', kind: 'current', x: 17, y: 10 },
    { move: 'rocket', kind: 'peak', x: 33, y: 20 },
  ],
  ambient: [
    { kind: 'pigeon', area: 'street' },
    { kind: 'pigeon', area: 'park' },
    { kind: 'duck', area: 'river' },
    { kind: 'car', area: 'street', path: [22.2, 32.6, 6.55] },   // 찻길만 오간다 [왼쪽 끝 x, 오른쪽 끝 x, y]. 두 끝은 소방서·빵집에 드리는 자리에서 2칸 넘게 떨어졌다
    { kind: 'cat', area: 'alley' },
  ],
};

export const REGIONS = { sea, kitchen, mars, town };
export const REGION_ORDER = ['sea', 'kitchen', 'mars', 'town'];
// 공개한 지역: 여기 든 지역만 아이가 고를 수 있다. 나머지는 지도에 "준비 중"으로 보인다(데이터·규칙·테스트는 그대로).
// 나중에 열 때는 이 목록에 id만 더하면 된다.
export const OPEN_REGIONS = ['mars', 'sea', 'kitchen', 'town'];
export const isOpen = id => OPEN_REGIONS.includes(id);
