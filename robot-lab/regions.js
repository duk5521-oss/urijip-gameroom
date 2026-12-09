// 지역 4곳 데이터: DOM 없는 순수 모듈.
// map[y][x] 글자는 rules.js의 TILE과 같다(. 평지·바닷바닥 s 모래 r 돌밭·높은 바위 w 물 g 틈·턱·낮은 바위
// p 구덩이·강·높은 단·해구 # 벽 i 얼음 I 두꺼운 얼음 b 바위벽 v 덩굴 x 기름때). 좌표는 [x, y].
// zones: 놓는 자리(home = 시작 기지). items: 집는 물건. boxes: 숨은 상자(needs = 닿는 데 필요한 파츠 대안).
// areas: 바닥 무늬가 다른 구역. landmarks: 멀리서도 보이는 큰 볼거리(지도에서 #). toys: 건드리면 반응하는 놀거리.
// fun: 이동 파츠별 즐길거리(바퀴 점프대, 프로펠러 바람, 다리 징검다리, 스크루 물살, 로켓 바위 꼭대기). ambient: 배경 생명.

// 🌊 심해 탐사 (물속, 깜깜함). 바퀴·프로펠러는 웃긴 실패.
// - 왼쪽 위 산호 정원: 잠수정 기지(home). 산호 바위 사이 넓은 바닥.
// - 왼쪽 아래 해초 숲: 키 큰 해초(r) 줄 사이로 좁은 길이 얽혀 있다. 빛나는 생물 1.
// - 가운데 위 난파선: 큰 배 옆에 보물 조개. 바위 틈 상자(바위벽 b: 드릴·로켓포).
// - 가운데 아래 뜨거운 굴뚝: 굴뚝 옆 빛나는 생물 2, 낮은 바위 징검다리(다리).
// - 오른쪽 깊은 해구(p): 스크루만 바닥까지. 맨 아래 상자, 건너편 얼음 동굴 상자(레이저), 높은 바위 꼭대기(로켓), 빛나는 생물 3.
// - 산호 벽(x=13)이 왼쪽과 가운데를 가른다. 얼음 창(i: 레이저)과 바위 문(b: 드릴)이 지름길, 아니면 아래로 돌아간다.
const sea = {
  id: 'sea', name: '심해 탐사', emoji: '🌊', medium: 'water', dark: true,
  briefKey: 'brief.sea', real: 'sea',
  map: [
   //012345678901234567890123456789012345678901
    '.............#............................', // 0
    '.###...rr....#..rr....................rr..', // 1
    '.###...rr..g.#..rr...............g....rr..', // 2
    '........g....#....#########...............', // 3
    '.............i....#########...............', // 4
    '......rr.....i..g.#########.....pppp......', // 5
    '..g...rr..r..#....#########....pppppp.....', // 6
    '..........r..#.................pppppp.....', // 7
    '.rr...g......#...gg...........rpppppp.####', // 8
    '.rr.......gg.#..........r......pppppp.ii.#', // 9
    '....rr.......#......r....#b#...pppppp.####', // 10
    '....rr...r...#......r....#.#..ppppppp.....', // 11
    '..g......r...#...........###..rppppp......', // 12
    '.............#.................pppppp..r..', // 13
    '.r..r..r..r..#.................ppppppp....', // 14
    '.r..r..r..r..b..rr.............ppppppp....', // 15
    '.r..r.....r..b..rr....r.......pppppppp....', // 16
    '.r..rr.r..r..#.....##..r......gppppppp....', // 17
    '....r..r.....#.....##..........pppppp.rrr.', // 18
    '.r.....r..r..#.....##....rr....pppppp.r.r.', // 19
    '.r..r..rr.r..#..g.........r....pppppp.rrr.', // 20
    '.r..r.....r..........r........ppppppp.....', // 21
    '.rr.r..r..r......rr......#....pppppppp....', // 22
    '....r..r.........rr..g...#.....ppppppp....', // 23
    '.r.....r..r...................rpppppp.g...', // 24
    '.r..r..r..r.....g.g.g..........pppppp.....', // 25
    '.r..r..r..r....................ppppppp....', // 26
    '................................pppppp....', // 27
  ],
  start: [2, 4],
  zones: {
    home: { x: 1, y: 3, w: 4, h: 2 },
  },
  items: [
    { id: 'glow1', type: 'creature', x: 8, y: 25 },
    { id: 'glow2', type: 'creature', x: 21, y: 18 },
    { id: 'glow3', type: 'creature', x: 39, y: 24 },
    { id: 'clam', type: 'clam', x: 17, y: 4, to: 'home' },
  ],
  boxes: [
    { id: 'sea-laser', x: 26, y: 11, part: 'laser', needs: [['drill'], ['rocketgun']] },
    { id: 'sea-rocket', x: 40, y: 9, part: 'rocket', needs: [['laser']] },
    { id: 'sea-tough', x: 34, y: 25, part: 'tough', needs: [['screw']] },
  ],
  goal: { type: 'sea', creatures: 3, carry: { item: 'clam', to: 'home' }, needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'coral', name: '산호 정원', theme: 'coral', x: 0, y: 0, w: 13, h: 14 },
    { id: 'kelp', name: '해초 숲', theme: 'kelp', x: 0, y: 14, w: 13, h: 14 },
    { id: 'wreck', name: '난파선', theme: 'wreck', x: 13, y: 0, w: 15, h: 14 },
    { id: 'vents', name: '뜨거운 굴뚝', theme: 'vent', x: 13, y: 14, w: 15, h: 14 },
    { id: 'trench', name: '깊은 해구', theme: 'trench', x: 28, y: 0, w: 14, h: 28 },
  ],
  landmarks: [
    { id: 'sub', kind: 'submarine', x: 1, y: 1, w: 3, h: 2 },
    { id: 'ship', kind: 'shipwreck', x: 18, y: 3, w: 9, h: 4 },
    { id: 'chimney', kind: 'chimney', x: 19, y: 17, w: 2, h: 3 },
  ],
  toys: [
    { id: 'jelly1', kind: 'jelly', x: 9, y: 4 },
    { id: 'jelly2', kind: 'jelly', x: 24, y: 15 },
    { id: 'jelly3', kind: 'jelly', x: 34, y: 13 },
    { id: 'crab1', kind: 'crab', x: 3, y: 12 },
    { id: 'crab2', kind: 'crab', x: 16, y: 13 },
    { id: 'crab3', kind: 'crab', x: 40, y: 26 },
    { id: 'bubbler1', kind: 'bubbler', x: 11, y: 7 },
    { id: 'bubbler2', kind: 'bubbler', x: 23, y: 25 },
    { id: 'fishes1', kind: 'fishes', x: 21, y: 1 },
    { id: 'fishes2', kind: 'fishes', x: 29, y: 20 },
  ],
  fun: [
    { move: 'screw', kind: 'current', x: 34, y: 16 },
    { move: 'legs', kind: 'stones', x: 17, y: 25 },
    { move: 'rocket', kind: 'peak', x: 39, y: 19 },
  ],
  ambient: [
    { kind: 'fish', area: 'coral' },
    { kind: 'turtle', area: 'kelp' },
    { kind: 'manta', area: 'trench' },
  ],
};

// 🍳 로봇 식당 주방.
// - 왼쪽 위 화구 줄: 기지(home), 팬 2개, 오븐 옆 좁은 틈 상자(턱 g: 다리·프로펠러).
// - 가운데 위 조리대: 반죽 그릇, 접시 3장, 낮은 조리대(p)와 밀가루(s).
// - 오른쪽 위 냉장고 앞: 거대 냉장고, 옆 높은 선반 꼭대기 상자(p 4칸: 프로펠러만). 냉동고, 쏟아진 얼음 조각(r).
// - 아래 왼쪽 창고: 선반 사이 좁은 길, 홀 쪽 문으로만 들어간다. 불 꺼진 구석에 숨은 상자(조명).
// - 아래 식당 홀: 테이블 사이 여러 길, 케이크 테이블 앞이 배달 자리(table). 물 웅덩이, 의자 징검다리.
// - 주방→홀 문: 가까운 문은 기름때(x: 물대포), 가운데는 낮은 턱(g: 다리·로켓), 바퀴는 맨 오른쪽 큰 문으로 돈다.
const kitchen = {
  id: 'kitchen', name: '로봇 식당', emoji: '🍳', medium: 'land', dark: false,
  briefKey: 'brief.kitchen', real: 'kitchen',
  map: [
   //0123456789012345678901234567890123456789
    '########################################', // 0
    '############.##...............#########.', // 1
    '############g.................#########p', // 2
    '#........###....pp...###......#########p', // 3
    '#...............pp...###......#########p', // 4
    '#...............pp............#########p', // 5
    '#....##.........pp......................', // 6
    '#....##.........pp...sss........rrr.....', // 7
    '#...............pp..ssss....##...rr.....', // 8
    '#...................sss.....##..........', // 9
    '#...................................##..', // 10
    '#.......................................', // 11
    '###############xx#########gg########..##', // 12
    '#...........#..........................#', // 13
    '#.####.####.#..##....##.....##....##...#', // 14
    '#...........#..##....##.....##....##...#', // 15
    '#.####.####.#..........................#', // 16
    '#...........#......g.g.g...............#', // 17
    '#.####.####....##.......####.......##..#', // 18
    '#..............##.......####.......##..#', // 19
    '#.####.####.#..........................#', // 20
    '#...........#...www....................#', // 21
    '#.####.####.#...www....................#', // 22
    '#......................................#', // 23
    '#...........#..........................#', // 24
    '########################################', // 25
  ],
  start: [3, 10],
  zones: {
    home: { x: 2, y: 9, w: 3, h: 2 },
    table: { x: 24, y: 20, w: 4, h: 2 },
  },
  items: [
    { id: 'batter', type: 'batter', x: 20, y: 6 },
    { id: 'pan1', type: 'pan', x: 3, y: 3 },
    { id: 'pan2', type: 'pan', x: 7, y: 3 },
    { id: 'plate1', type: 'plate', x: 23, y: 10, to: 'table' },
    { id: 'plate2', type: 'plate', x: 24, y: 10, to: 'table' },
    { id: 'plate3', type: 'plate', x: 25, y: 10, to: 'table' },
  ],
  boxes: [
    { id: 'kitchen-ladle', x: 39, y: 1, part: 'ladle', needs: [['propeller']] },
    { id: 'kitchen-hook', x: 1, y: 24, part: 'hook', needs: [['lamp']], hidden: true },
    { id: 'kitchen-water', x: 12, y: 1, part: 'water', needs: [['legs'], ['propeller']] },
  ],
  goal: { type: 'cook', count: 3, needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'stove', name: '화구 줄', theme: 'tile', x: 0, y: 0, w: 14, h: 12 },
    { id: 'counter', name: '조리대', theme: 'wood', x: 14, y: 0, w: 12, h: 12 },
    { id: 'fridge', name: '냉장고 앞', theme: 'frost', x: 26, y: 0, w: 14, h: 12 },
    { id: 'store', name: '창고', theme: 'plank', x: 0, y: 12, w: 13, h: 14 },
    { id: 'hall', name: '식당 홀', theme: 'carpet', x: 13, y: 12, w: 27, h: 14 },
  ],
  landmarks: [
    { id: 'oven', kind: 'oven', x: 9, y: 1, w: 3, h: 3 },
    { id: 'fridge', kind: 'fridge', x: 30, y: 0, w: 9, h: 6 },
    { id: 'cakeTable', kind: 'cakeTable', x: 24, y: 18, w: 4, h: 2 },
  ],
  toys: [
    { id: 'toaster1', kind: 'toaster', x: 19, y: 2 },
    { id: 'toaster2', kind: 'toaster', x: 27, y: 7 },
    { id: 'tomato1', kind: 'tomato', x: 10, y: 5 },
    { id: 'tomato2', kind: 'tomato', x: 24, y: 8 },
    { id: 'pot1', kind: 'pot', x: 5, y: 4 },
    { id: 'pot2', kind: 'pot', x: 11, y: 9 },
    { id: 'dishes1', kind: 'dishes', x: 14, y: 10 },
    { id: 'dishes2', kind: 'dishes', x: 19, y: 16 },
    { id: 'dishes3', kind: 'dishes', x: 36, y: 13 },
  ],
  fun: [
    { move: 'wheel', kind: 'ramp', x: 33, y: 23 },
    { move: 'propeller', kind: 'wind', x: 31, y: 10 },
    { move: 'legs', kind: 'stones', x: 20, y: 17 },
    { move: 'screw', kind: 'current', x: 17, y: 21 },
  ],
  ambient: [
    { kind: 'mouse', area: 'store' },
    { kind: 'cat', area: 'hall' },
  ],
};

// 🪐 화성 탐사. 붉은 돌 샘플 3개를 착륙선(home)으로.
// - 왼쪽 위 착륙 기지: 착륙선, 안테나. 아래쪽은 무너진 바위벽(#, 왼쪽 b: 드릴·로켓포 지름길).
// - 가운데 위 모래 언덕(s): 바퀴는 헛돌아 느림. 큰 바위산(메사). 샘플 1.
// - 오른쪽 얼음 언덕: 얼음 언덕 속 상자(i: 레이저), 두꺼운 얼음 호수(I), 얼음 덩어리 사이 샘플 3.
// - 왼쪽 아래 붉은 평원: 바위벽 바로 아래 샘플 2, 돌밭(r) 한가운데 상자(바퀴·프로펠러), 묻힌 돌.
// - 가운데 아래 크레이터: 둘레 구덩이(p 2칸) 안 봉우리에 상자(프로펠러·로켓).
const mars = {
  id: 'mars', name: '화성 탐사', emoji: '🪐', medium: 'land', dark: false,
  briefKey: 'brief.mars', real: 'mars',
  map: [
   //01234567890123456789012345678901234567890123
    '..............ssssss....ssssss..............', // 0
    '..........##..ssss..ssssss..ss....rr........', // 1
    '..###.....##..ss..ssssss.ssss.......iii.....', // 2
    '..###.........s.sssrr.ssss..s......i###i....', // 3
    '..###...r.....ssss.rr.ss.s.ss.....i#####i...', // 4
    '..............ss.sssssss..ssss....i##.##i...', // 5
    '..............ssssss..ssssss.s....i##i##i...', // 6
    '.....r..........ssss###ss.sss......##i##....', // 7
    '..r.......s.......ss####s..ss.......iii.....', // 8
    '........ss....s...s.####..ss................', // 9
    '...r....s.....ss....####...s....r...........', // 10
    '..............sss....##.............IIII....', // 11
    '##bb########..ss...................IIIIII...', // 12
    '...................................IIIIII...', // 13
    '................r.......rr..........IIII....', // 14
    '......rr..........r.........................', // 15
    '.....rrrr.........pppppppp......r.......r...', // 16
    '....rrrrrr.......rpppppppp........ii........', // 17
    '....rrr.rrr.......pp....pp.r.....iiii...ii..', // 18
    '....rrrrrr........pp....pp........ii....ii..', // 19
    '.....rrrr.........pp....pp..................', // 20
    '......rr........r.pp....pp.........r........', // 21
    '..................pppppppp.r....ii.....ii...', // 22
    '..................pppppppp......ii.....ii...', // 23
    '.........r..........r.......................', // 24
    '...r......g.g...s..........r......r.........', // 25
    '........................................r...', // 26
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
    { id: 'buried2', type: 'buried', x: 27, y: 25 },
  ],
  boxes: [
    { id: 'mars-tread', x: 21, y: 19, part: 'tread', needs: [['propeller'], ['rocket']] },
    { id: 'mars-drill', x: 37, y: 5, part: 'drill', needs: [['laser']] },
    { id: 'mars-legs', x: 7, y: 18, part: 'legs', needs: [['propeller'], ['wheel']] },
  ],
  goal: { type: 'collect', item: 'sample', count: 3, to: 'home', needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'base', name: '착륙 기지', theme: 'metal', x: 0, y: 0, w: 14, h: 13 },
    { id: 'dunes', name: '모래 언덕', theme: 'dune', x: 14, y: 0, w: 16, h: 13 },
    { id: 'ice', name: '얼음 언덕', theme: 'ice', x: 30, y: 0, w: 14, h: 28 },
    { id: 'plain', name: '붉은 평원', theme: 'redsoil', x: 0, y: 13, w: 14, h: 15 },
    { id: 'crater', name: '크레이터', theme: 'crater', x: 14, y: 13, w: 16, h: 15 },
  ],
  landmarks: [
    { id: 'lander', kind: 'lander', x: 2, y: 2, w: 3, h: 3 },
    { id: 'radar', kind: 'radar', x: 10, y: 1, w: 2, h: 2 },
    { id: 'mesa', kind: 'mesa', x: 20, y: 8, w: 4, h: 3 },
  ],
  toys: [
    { id: 'devil1', kind: 'dustDevil', x: 18, y: 5 },
    { id: 'devil2', kind: 'dustDevil', x: 8, y: 22 },
    { id: 'devil3', kind: 'dustDevil', x: 33, y: 24 },
    { id: 'geyser1', kind: 'geyser', x: 36, y: 10 },
    { id: 'geyser2', kind: 'geyser', x: 41, y: 16 },
    { id: 'roll1', kind: 'rollingRock', x: 12, y: 3 },
    { id: 'roll2', kind: 'rollingRock', x: 16, y: 26 },
    { id: 'probe1', kind: 'oldProbe', x: 11, y: 16 },
    { id: 'probe2', kind: 'oldProbe', x: 28, y: 14 },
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

// 📦 드론 배달. 강이 흐르는 마을.
// - 오른쪽 위 큰길: 우체국(home, 택배 3개), 시계탑 꼭대기 상자(p 2칸: 프로펠러·로켓).
// - 가운데 강가: 강(w)과 다리 두 곳, 모래톱. 강가 집(house2)은 스크루로도 간다.
// - 왼쪽 위 공원: 울타리 안 정원. 큰 문은 아래쪽, 오른쪽 옆문은 덩굴(v: 레이저·물대포 지름길). 공원 집(house1).
// - 왼쪽 아래 골목: 집 사이 좁은 길, 덩굴 골목 끝 상자(레이저·물대포), 공사 잔해(b).
// - 오른쪽 아래 옥상: 높은 건물(p) 위 옥상 집(house3). 바퀴는 엘리베이터(links)로 오르내린다.
const town = {
  id: 'town', name: '드론 배달', emoji: '📦', medium: 'land', dark: false,
  briefKey: 'brief.town', real: 'town',
  map: [
   //01234567890123456789012345678901234567890123
    '.............#......wwww....................', // 0
    '.........#####......wwww.s..##..#######.###.', // 1
    '.........#####......wwww.ss.##..#######.###.', // 2
    '.........#####.....swwww..s.....#######.###.', // 3
    '.............v.........................pp.pp', // 4
    '......www....v...........................p..', // 5
    '......www....#......wwww.................p..', // 6
    '..g.g.....##.#.....swwww....................', // 7
    '..........##.#....ssswwww...................', // 8
    '.............#.....sswwww...###.####..####..', // 9
    '.............#......wwww....###.####..####..', // 10
    '##..##########...##.wwww....###.####..####..', // 11
    '.................##.wwww....................', // 12
    '....................wwww.s..................', // 13
    '.####.####.####.....wwww.ss.................', // 14
    '.####.####.####....swwww..s...ppppppppp.....', // 15
    '.####.####.####...sswwww......ppppppppp.##..', // 16
    '...................swwww......pp.....pp.##..', // 17
    '.####v####.####.....wwww......pp.....pp.....', // 18
    '.####v####b####.....wwwws.....pp.....pp.##..', // 19
    '.####.####.####.....wwww......pp.....pp.##..', // 20
    '.#########.####...............pp.....pp.....', // 21
    '..............................ppppppppp.....', // 22
    '.###.#####.##.##....wwww......ppppppppp.....', // 23
    '.###.#####.##.##...swwww....................', // 24
    '.###.......##.....sswwww.s..##.....##..###..', // 25
    '.###.#####.##.##....wwww.ss.##.....##..###..', // 26
    '....................wwww....................', // 27
  ],
  start: [35, 5],
  links: [{ from: [34, 24], to: [34, 21] }, { from: [34, 21], to: [34, 24] }], // 엘리베이터: 오가는 두 방향
  zones: {
    home: { x: 33, y: 4, w: 4, h: 2 },
    house1: { x: 10, y: 4, w: 2, h: 1 },
    house2: { x: 17, y: 13, w: 2, h: 2 },
    house3: { x: 33, y: 18, w: 2, h: 2 },
  },
  items: [
    { id: 'parcel1', type: 'parcel', x: 33, y: 4, to: 'house1' },
    { id: 'parcel2', type: 'parcel', x: 34, y: 4, to: 'house2' },
    { id: 'parcel3', type: 'parcel', x: 36, y: 4, to: 'house3' },
  ],
  boxes: [
    { id: 'town-rocketgun', x: 5, y: 20, part: 'rocketgun', needs: [['laser'], ['water']] },
    { id: 'town-light', x: 41, y: 4, part: 'light', needs: [['propeller'], ['rocket']] },
  ],
  goal: { type: 'deliver', count: 3, needsAny: ['claw', 'hook'] },
  areas: [
    { id: 'park', name: '공원', theme: 'grass', x: 0, y: 0, w: 17, h: 13 },
    { id: 'alley', name: '골목', theme: 'brick', x: 0, y: 13, w: 17, h: 15 },
    { id: 'river', name: '강가', theme: 'riverbank', x: 17, y: 0, w: 10, h: 28 },
    { id: 'street', name: '큰길', theme: 'asphalt', x: 27, y: 0, w: 17, h: 14 },
    { id: 'roof', name: '옥상', theme: 'rooftop', x: 27, y: 14, w: 17, h: 14 },
  ],
  landmarks: [
    { id: 'post', kind: 'postOffice', x: 32, y: 1, w: 7, h: 3 },
    { id: 'clock', kind: 'clockTower', x: 40, y: 1, w: 3, h: 3 },
    { id: 'house1', kind: 'house', x: 9, y: 1, w: 4, h: 3 },
  ],
  toys: [
    { id: 'pigeons1', kind: 'pigeons', x: 6, y: 9 },
    { id: 'pigeons2', kind: 'pigeons', x: 30, y: 7 },
    { id: 'pigeons3', kind: 'pigeons', x: 34, y: 20 },
    { id: 'fountain1', kind: 'fountain', x: 4, y: 3 },
    { id: 'fountain2', kind: 'fountain', x: 38, y: 12 },
    { id: 'tramp1', kind: 'trampoline', x: 11, y: 9 },
    { id: 'tramp2', kind: 'trampoline', x: 16, y: 25 },
    { id: 'flowers1', kind: 'flowerbed', x: 2, y: 6 },
    { id: 'flowers2', kind: 'flowerbed', x: 7, y: 2 },
    { id: 'flowers3', kind: 'flowerbed', x: 25, y: 16 },
  ],
  fun: [
    { move: 'wheel', kind: 'ramp', x: 29, y: 8 },
    { move: 'propeller', kind: 'wind', x: 39, y: 17 },
    { move: 'legs', kind: 'stones', x: 3, y: 7 },
    { move: 'screw', kind: 'current', x: 21, y: 10 },
    { move: 'rocket', kind: 'peak', x: 35, y: 19 },
  ],
  ambient: [
    { kind: 'bird', area: 'park' },
    { kind: 'duck', area: 'river' },
    { kind: 'cat', area: 'alley' },
  ],
};

export const REGIONS = { sea, kitchen, mars, town };
export const REGION_ORDER = ['sea', 'kitchen', 'mars', 'town'];
