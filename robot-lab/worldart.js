// 지역 그림(땅 무늬·물체 webp) 목록과 불러오기. 그림을 만드는 법은 tools/world_art.py.
// 여기 있는 지역만 그림으로 그리고, 없는 지역(아직 그림 없음)은 worlddraw가 예전처럼 도형으로 그린다.
//
// ground: 구역 theme → [그림, 무늬 한 장이 덮는 칸 수]. base: 구역 밖 칸 무늬.
// sand: 모래(s) 칸 무늬. firm: 이 무늬 구역 안에서 모래가 아닌 칸(단단한 땅)에 쓸 무늬.
// sprite: 이름 → [그림, 폭(칸), 바닥 위치(칸 위 끝에서 칸 단위)]. 칸 글자(r # b i I g p v x),
//   물건(sample buried crate), 숨은 상자(box), 큰 볼거리(landmark kind, 폭은 차지하는 칸에 맞춤),
//   놀거리(toy kind, geyserOn은 솟는 중), 즐길거리(fun kind), 배경 생명(ambient kind, fx.js가 그린다)
// variants: '칸 글자@구역 theme' → 그림 이름들. 그 구역에서는 이 가운데 하나를 칸마다 정해 쓴다(variantOf). 없으면 칸 글자 그림
// wander: 구역 땅 무늬의 경계를 이만큼(칸)까지 매끈하게 구불구불 옮긴다(곧은 경계가 안 보이게. 규칙은 그대로. pitshape.js groundMap). ripple: 그 위에 얹는 세 칸짜리 물결 [크기(칸), 모양 번호](없으면 [0.6, 0])
// decor: 땅 무늬마다 빈 칸에 드문드문 놓는 작은 장식 [그림, 폭(칸), 납작한가](지나갈 수 있다). decorRate: 놓는 칸의 비율(없으면 0.3)
// ownSand: 이 무늬 구역의 모래 칸은 모래 무늬로 덮지 않는다(그 자리에 다른 색 모래 장식 decals를 깐다). blockShade: 바위 밑 그늘 진하기
// shine: 은은하게 반짝이는 그림 이름 → 빛 색('r,g,b')
// glow: 어둠 속에서도 빛나는 그림 이름(용암 틈). pit: 이어진 구덩이 바위·그늘 색('r,g,b'). 있으면 층층이 깊은 골짜기로 그린다(없으면 화성 크레이터 분지).
//   wall: 골짜기 안 바위 무늬(ground 이름), rocks: 절벽 가장자리에 늘어놓을 바위 그림(sprite 이름)
// pitRound: 구덩이 둘레를 [둥글게, 볼록하게](pitshape.js pitShapes의 round·bulge). 크게 하면 보이는 가장자리가 막힌 칸과 어긋난다(0.35칸까지, tests/worldart). rimRocks: 그 바깥 모서리에 놓는 바위 부스러기 그림(장식. 규칙이 있는 r·b 칸의 기본 그림은 쓰지 않는다)
// skins: 이어진 벽(#)·조리대(p)를 한 덩어리로 그리는 지역(식당. roomdraw.js). 어떤 벽인지는 variants로 고르고 이름은 sprite와 같다
//   quad: 벽 그림에서 앞면의 네 귀 [왼쪽 x, 위 y, 아래 y, 오른쪽 x, 위 y, 아래 y](px). face: 앞면 높이(칸), lift: 윗면이 뒤로 올라간 만큼(0.25 아래: 뒤에 선 로봇 발을 안 가린다)
//   top: 윗면 무늬({ ground } 또는 벽 그림 조각 { crop } 또는 도톰한 블록 { studs: 색 }, 긴 널빤지 { boards: 색 } 또는 한 칸짜리 판돌 { slab: 색 }, 기와 { tiles: 색 }(마을. 못 올라가는 지붕) = 바닥과 헷갈리지 않게), wash: 그 위에 입히는 색, rim·edge·light: 테두리 폭·색·빛, r: 모서리 둥글기, leafy: 잎 뭉치(flower: 벽 그림 속 꽃 한 송이 [x, y, 반지름](px))
// water: 강 무늬(마을. 땅·담·옥상을 townground.js가 그린다). sprite의 넷째 값: 그림에서 오려 쓸 자리 [x, y, 폭, 높이, 지울 네모들…](px)
// slick: 미끄러운 바닥(~) 무늬. 이런 지역의 구역 경계는 곧은 문지방이다(wander 0)
import { loadImages } from './loadimg.js';
const M = 'img/world/mars/', S = 'img/world/sea/', C = 'img/world/common/', K = 'img/world/kitchen/', T = 'img/world/town/';
// 지역마다 같이 쓰는 물체(숨은 상자, 덩굴, 기름때)
const COMMON = {
  box: [C + 'box.webp', 0.8, 0.86],
  v: [C + 'vine.webp', 1.1, 1.0],
  x: [C + 'grease.webp', 1.0, 0.82],
};

export const WORLD_ART = {
  mars: {
    base: 'redsoil', sand: 'dune', firm: { dune: 'redsoil' }, ownSand: ['crystal', 'crater'], wander: 2.2, ripple: [1, 25], pitRound: [2, 0.2], rimRocks: ['rockDark'], blockShade: 0.24, decorRate: 0.14,
    ground: {
      redsoil: [M + 'redsoil.webp', 2], basesoil: [M + 'basesoil.webp', 2.5], dune: [M + 'dune.webp', 2.5], crater: [M + 'crater.webp', 2],
      metal: [M + 'metal.webp', 3], ice: [M + 'ice.webp', 2.5], crystal: [M + 'crystal.webp', 2.5],
    },
    variants: {
      'r@basesoil': ['r', 'rockPebble'], 'r@dune': ['rockStripe', 'mushroom'], 'r@crater': ['rockDark', 'r'], 'r@redsoil': ['r', 'rockStripe', 'rockPebble'],
      'r@crystal': ['rockCrystal', 'rockDark'], 'r@ice': ['rockPebble', 'rockDark'],
      '#@basesoil': ['#', 'cliffStripe'], '#@dune': ['#', 'cliffStripe'],   // 얼음 상자 둘레는 높은 절벽만(줄무늬 절벽은 낮아서 틈으로 지나갈 수 있어 보인다)
    },
    decor: {
      redsoil: [['dPebbles', 0.8, true], ['rockPebble', 0.3], ['dPebbles', 0.6, true]], basesoil: [['dPebbles', 0.8, true], ['rockPebble', 0.28]],
      dune: [['dPebbles', 0.6, true], ['mushroom', 0.34]], crater: [['rockDark', 0.32], ['dPebbles', 0.7, true]],
      ice: [['ice1', 0.34], ['dPebbles', 0.6, true]], crystal: [['shards', 0.8, true], ['rockCrystal', 0.34], ['shards', 0.6, true]],
    },
    shine: { crystalBig: '200,130,255', crystalAmber: '255,205,90', crystalBlue: '110,220,255' },
    sprite: {
      ...COMMON,
      r: [M + 'rock.webp', 0.98, 0.94], '#': [M + 'cliff.webp', 1.26, 1.04], b: [M + 'boulder.webp', 1.08, 1.0],
      i: [M + 'ice1.webp', 1.1, 0.98], I: [M + 'ice2.webp', 1.08, 1.0], g: [M + 'ledge.webp', 1.05, 0.95],
      p: [M + 'pit.webp', 1.2, 1.08],
      sample: [M + 'sample.webp', 0.6, 0.8], buried: [M + 'buried.webp', 0.9, 0.86], crate: [M + 'crate.webp', 0.9, 0.98],
      lander: [M + 'lander.webp'], radar: [M + 'radar.webp'], solarPanel: [M + 'solar.webp'], mesa: [M + 'mesa.webp'], oldRover: [M + 'rover.webp'],
      rollingRock: [M + 'rollingRock.webp', 0.72, 0.86], dustDevil: [M + 'dustDevil.webp', 1.0, 0.9], oldProbe: [M + 'oldProbe.webp', 0.9, 0.92],
      geyser: [M + 'geyser.webp', 0.95, 0.88], geyserOn: [M + 'geyserOn.webp', 0.95, 0.88],
      miniRover: [M + 'miniRover.webp', 0.62, 0.9], tumbleweed: [M + 'tumbleweed.webp', 0.56, 0.9],   // 배경 생명(fx.js)
      rockPebble: [M + 'rockPebble.webp', 1.02, 0.95], rockStripe: [M + 'rockStripe.webp', 1.06, 0.96], rockDark: [M + 'rockDark.webp', 1.04, 0.95],
      rockCrystal: [M + 'rockCrystal.webp', 1.06, 0.95], mushroom: [M + 'mushroom.webp', 1.02, 0.98], cliffStripe: [M + 'cliffStripe.webp', 1.34, 1.04], ice1: [M + 'ice1.webp', 1.1, 0.98],
      greenhouse: [M + 'greenhouse.webp'], containers: [M + 'containers.webp'], lampPost: [M + 'lampPost.webp'], flag: [M + 'flag.webp'],
      meteorite: [M + 'meteorite.webp'], lavaTube: [M + 'lavaTube.webp'],
      crystalBig: [M + 'crystalBig.webp', 1.2, 0.96], crystalAmber: [M + 'crystalAmber.webp', 1.15, 0.96], crystalBlue: [M + 'crystalBlue.webp', 1.2, 0.96],
      drone: [M + 'drone.webp', 1.15, 0.86], charger: [M + 'charger.webp', 1.7, 0.94], shards: [M + 'shards.webp', 0.9, 0.9],
      dPad: [M + 'dPad.webp'], dTracks: [M + 'dTracks.webp'], dSalt: [M + 'dSalt.webp'], dPebbles: [M + 'dPebbles.webp'], dBlueSand: [M + 'dBlueSand.webp'], dHazard: [M + 'dHazard.webp'],   // 바닥 장식(regions.js decals)
      ramp: [M + 'ramp.webp', 0.95, 0.95], wind: [M + 'windVent.webp', 0.8, 0.9], peak: [M + 'peak.webp', 0.9, 0.92], stones: [M + 'stones.webp', 1.0, 0.95],
    },
  },
  sea: {
    base: 'wreck',
    ground: {
      trench: [S + 'trench.webp', 3], vent: [S + 'vent.webp', 2.5], wreck: [S + 'wreck.webp', 3],
      kelp: [S + 'kelp.webp', 2.5], coral: [S + 'coral.webp', 3],
    },
    pit: { rock: '70,104,158', shade: '1,4,14', wall: 'vent', rocks: ['trenchrock', 'basalt'] },
    glow: ['lavarock', 'chimney'], wander: 1.9, pitRound: [2, 0],
    decor: {
      coral: [['coral2', 0.34], ['coral1', 0.36], ['coral3', 0.32]], kelp: [['seagrass', 0.5], ['seagrass', 0.38], ['kelp3', 0.34]], wreck: [['trenchrock', 0.34], ['seagrass', 0.32], ['coral1', 0.3]],
      vent: [['basalt', 0.4], ['lavarock', 0.32], ['basalt', 0.28]], trench: [['trenchrock', 0.36], ['basalt', 0.3]],
    },
    variants: {
      'r@coral': ['coral1', 'coral2', 'coral3'], 'r@kelp': ['kelp1', 'kelp2', 'kelp3'], 'r@wreck': ['debris', 'trenchrock'],
      'r@vent': ['lavarock'], 'r@trench': ['trenchrock'], '#@vent': ['basalt'],
    },
    sprite: {
      ...COMMON,
      coral1: [S + 'coral1.webp', 1.12, 0.98], coral2: [S + 'coral2.webp', 1.02, 0.98], coral3: [S + 'coral3.webp', 1.08, 0.98],
      kelp1: [S + 'kelp1.webp', 1.15, 0.98], kelp2: [S + 'kelp2.webp', 1.2, 0.98], kelp3: [S + 'kelp3.webp', 1.12, 0.98],
      lavarock: [S + 'lavarock.webp', 1.06, 0.96], trenchrock: [S + 'trenchrock.webp', 1.08, 0.97], debris: [S + 'debris.webp', 1.1, 0.97],
      '#': [S + 'coralwall.webp', 1.26, 1.04], basalt: [S + 'basalt.webp', 1.2, 1.02], b: [S + 'boulder.webp', 1.12, 1.0],
      i: [M + 'ice1.webp', 1.1, 0.98], I: [M + 'ice2.webp', 1.08, 1.0], g: [S + 'ledge.webp', 1.1, 0.88],
      seagrass: [S + 'seagrass.webp', 0.9, 0.96], anemone: [S + 'anemone.webp', 1.15, 0.98],
      clam: [S + 'clam.webp', 0.72, 0.86], crate: [M + 'crate.webp', 0.9, 0.98],
      submarine: [S + 'submarine.webp'], shipwreck: [S + 'shipwreck.webp'], chimney: [S + 'chimney.webp'],
      jelly: [S + 'jelly.webp', 0.72, 0.84], bubbler: [S + 'bubbler.webp', 0.8, 0.88], crab: [S + 'crab.webp', 0.72, 0.86], fishes: [S + 'fishes.webp', 0.95, 0.84],
      fish: [S + 'fishes.webp', 0.8],   // 배경 생명(fx.js)
      current: [S + 'current.webp', 1.15, 0.95], stones: [S + 'stones.webp', 1.05, 0.95], peak: [S + 'peak.webp', 0.98, 0.96],
    },
  },
  kitchen: {
    base: 'plank', wander: 0, slick: 'slick', decorRate: 0.08,
    ground: {
      tile: [K + 'tile.webp', 4], frost: [K + 'frost.webp', 4], plank: [K + 'plank.webp', 3], carpet: [K + 'carpet.webp', 3], grass: [K + 'grass.webp', 3], slick: [K + 'slick.webp', 3],
    },
    variants: {
      '#@tile': ['wallTile'], '#@frost': ['wallFrost'], '#@plank': ['wallShelf'], '#@carpet': ['wallHall'], '#@grass': ['hedge'],
      'p@tile': ['counter'], 'p@carpet': ['counter'], 'p@frost': ['counterFrost'],
    },
    skins: {
      wallTile: { quad: [57, 43, 349, 320, 62, 372], face: 0.72, lift: 0.2, r: 0.17, top: { crop: [70, 125, 230, 190], tile: 1.4 }, wash: 'rgba(248,238,216,0.72)', rim: 0.085, edge: '#c9922f', light: 'rgba(255,240,180,0.95)' },
      wallFrost: { quad: [62, 45, 346, 325, 63, 367], face: 0.72, lift: 0.2, r: 0.2, top: { studs: '#4f86b3' }, rim: 0.085, edge: '#a9cbe2', light: 'rgba(240,250,255,0.95)' },
      wallShelf: { quad: [40, 52, 346, 346, 74, 370], face: 0.8, lift: 0.2, r: 0.12, top: { boards: '#565f6b' }, rim: 0.08, edge: '#8b8478', light: 'rgba(236,230,214,0.8)' },
      wallHall: { quad: [36, 55, 319, 360, 72, 346], face: 0.72, lift: 0.2, r: 0.17, top: { boards: '#8a3f2a' }, rim: 0.095, edge: '#cf9a30', light: 'rgba(255,240,170,0.95)' },
      hedge: { quad: [20, 42, 345, 398, 48, 372], face: 0.66, lift: 0.2, r: 0.2, top: { crop: [182, 176, 128, 112], tile: 0.8 }, wash: 'rgba(190,240,90,0.2)', leafy: true, flower: [88, 76, 25] },
      counter: { quad: [14, 62, 270, 378, 92, 300], face: 0.52, lift: 0.06, r: 0.14, top: { ground: 'plank', tile: 3 }, wash: 'rgba(246,190,112,0.62)', rim: 0.05, edge: '#d99a4c', light: 'rgba(255,232,180,0.9)' },
      counterFrost: { quad: [14, 62, 270, 378, 92, 300], face: 0.6, lift: 0.1, r: 0.14, top: { ground: 'frost', tile: 4 }, wash: 'rgba(206,218,228,0.78)', rim: 0.07, edge: '#b9c6d2', light: 'rgba(255,255,255,0.95)' },
    },
    decor: { grass: [['dPetals', 0.55, true], ['dPetals', 0.42, true]], frost: [['dFrost', 0.5, true], ['dFrost', 0.38, true]] },
    sprite: {
      ...COMMON, box: [C + 'box.webp', 0.8, 0.86],
      wallTile: [K + 'wallTile.webp', 1], wallFrost: [K + 'wallFrost.webp', 1], wallShelf: [K + 'wallShelf.webp', 1], wallHall: [K + 'wallHall.webp', 1], hedge: [K + 'hedge.webp', 1],
      counter: [K + 'counter.webp', 1], counterFrost: [K + 'counter.webp', 1], g: [K + 'ledge.webp', 1.02, 0.94],
      oven: [K + 'oven.webp'], bigFridge: [K + 'bigFridge.webp'], shelfTower: [K + 'shelfTower.webp'], cakeTable: [K + 'cakeTable.webp'], greenhouse: [K + 'greenhouse.webp'],
      toaster: [K + 'toaster.webp', 0.74, 0.86], pot: [K + 'pot.webp', 0.8, 0.86], dishes: [K + 'dishes.webp', 0.66, 0.86], tomato: [K + 'tomato.webp', 0.84, 0.88],
      iceBlock: [K + 'iceBlock.webp', 0.9, 0.9], beehive: [K + 'beehive.webp', 0.88, 0.92], flowerbed: [K + 'flowerbed.webp', 0.96, 0.92], flowerbedOn: [K + 'flowerbedOn.webp', 0.98, 0.92],
      mouse: [K + 'mouse.webp', 0.42, 0.9], cat: [K + 'cat.webp', 0.78, 0.9], bee: [K + 'bee.webp', 0.36],   // 배경 생명(fx.js)
      crate: [K + 'crate.webp', 0.88, 0.92], wind: [K + 'windVent.webp', 0.94, 0.88],
      counterSink: [K + 'counterSink.webp', 1, 1], counterBread: [K + 'counterBread.webp', 1, 1], iceCream: [K + 'iceCream.webp', 1, 1], batter: [K + 'batter.webp', 0.98, 1],   // 조리대·벽 자리에 서는 장식(regions.js stands)
      palm: [K + 'palm.webp', 1.1, 0.94], lamp: [K + 'lamp.webp', 0.62, 0.92], barrels: [K + 'barrels.webp', 1, 0.96], fountain: [K + 'fountain.webp', 1.9, 0.95], wheelbarrow: [K + 'wheelbarrow.webp', 1.05, 0.95],
      dRug: [K + 'dRug.webp'], dFlour: [K + 'dFlour.webp'], dPaws: [K + 'dPaws.webp'], dMat: [K + 'dMat.webp'], dFrost: [K + 'dFrost.webp'], dPetals: [K + 'dPetals.webp'],   // 바닥 장식(decals)
    },
  },
  town: {
    base: 'paving', water: true, wander: 1.7, decorRate: 0.16, blockShade: 0.2,
    ground: {
      paving: [T + 'paving.webp', 2.6], sand: [T + 'sand.webp', 3], grass: [K + 'grass.webp', 3], brick: [T + 'brick.webp', 2.4], roof: [T + 'roof.webp', 2], water: [T + 'water.webp', 3.5],
    },
    skins: {
      brickWall: { quad: [104, 70, 214, 336, 70, 214], face: 0.42, lift: 0.17, r: 0.14, top: { slab: '#ddd0b4' }, rim: 0.045, edge: '#cdb893', light: 'rgba(255,250,232,0.95)' },
      ivyWall: { quad: [12, 96, 312, 408, 96, 312], face: 0.42, lift: 0.17, r: 0.14, top: { slab: '#d3cda6' }, rim: 0.045, edge: '#b9b283', light: 'rgba(250,250,222,0.95)' },
      lowWall: { quad: [104, 150, 214, 336, 150, 214], face: 0.17, lift: 0.1, r: 0.14, top: { slab: '#ddd0b4' }, rim: 0.045, edge: '#cdb893', light: 'rgba(255,250,232,0.95)' },
      ledge: { quad: [92, 176, 216, 350, 176, 216], face: 0.4, lift: 0.2, r: 0.2, top: { tiles: '#4f6f8f' }, rim: 0.13, edge: '#f3e2c0', light: 'rgba(255,238,200,0.95)' },
      facade: { quad: [92, 70, 216, 350, 70, 216], face: 0.86, lift: 0.2, r: 0.2, top: { tiles: '#4f6f8f' }, rim: 0.13, edge: '#f3e2c0', light: 'rgba(255,238,200,0.95)' },
      hedge: { quad: [20, 42, 345, 398, 48, 372], face: 0.6, lift: 0.2, r: 0.2, top: { crop: [182, 176, 128, 112], tile: 0.8 }, wash: 'rgba(190,240,90,0.2)', leafy: true, flower: [88, 76, 25] },
    },
    decor: {
      grass: [['dPetals', 0.75, true], ['dLeaves', 0.55, true], ['dPetals', 0.55, true]], brick: [['dLeaves', 0.5, true]],
    },
    sprite: {
      ...COMMON,
      brickWall: [T + 'wall.webp', 1], ivyWall: [T + 'wallIvy.webp', 1], lowWall: [T + 'wall.webp', 1], ledge: [T + 'wall.webp', 1], facade: [T + 'wall.webp', 1], hedge: [K + 'hedge.webp', 1],
      bridgeRail: [T + 'bridgeRail.webp', 1], fence: [T + 'fence.webp', 1], railing: [T + 'railing.webp', 1], r: [T + 'reeds.webp', 1.05, 0.98], g: [T + 'ledge.webp', 1, 0.95],
      post: [T + 'post.webp'], bakery: [T + 'bakery.webp'], fire: [T + 'fire.webp'], diving: [T + 'diving.webp'], star: [T + 'star.webp'], camp: [T + 'camp.webp'], farm: [T + 'farm.webp'],
      taekwondo: [T + 'taekwondo.webp'], library: [T + 'library.webp'], vet: [T + 'vet.webp'], clock: [T + 'clock.webp'], bell: [T + 'bell.webp'], boat: [T + 'boat.webp'], pinwheel: [T + 'pinwheel.webp'],
      bigTree: [T + 'bigTree.webp'], greenhouse: [K + 'greenhouse.webp'], statue: [T + 'statue.webp'], planter: [T + 'planter.webp'], laundry: [T + 'laundry.webp'], elevator: [T + 'elevator.webp'],
      catTree: [T + 'catTree.webp'], tree: [T + 'tree.webp'], lampPost: [T + 'lampPost.webp'], bench: [T + 'bench.webp'],   // 볼거리(폭은 towndraw.js가 정한다)
      fountain: [K + 'fountain.webp', 1.9, 0.95], trampoline: [T + 'trampoline.webp', 1.35, 0.95], pigeons: [T + 'pigeons.webp', 1.05, 0.92],
      flowerbed: [T + 'flowerbed.webp', 1.15, 0.92], flowerbedOn: [T + 'flowerbedOn.webp', 1.15, 0.92], crate: [K + 'crate.webp', 0.88, 0.92],
      ramp: [M + 'ramp.webp', 1.05, 0.95], wind: [T + 'windVent.webp', 0.84, 0.92], stones: [T + 'ledge.webp', 0.58, 0.8], current: [S + 'current.webp', 1.1, 0.95], peak: [M + 'dPad.webp', 1.2, 1.05],
      pigeon: [T + 'pigeons.webp', 0.46, 0.9, [0, 0, 214, 168, [0, 140, 60, 28], [204, 62, 10, 106]]], duck: [T + 'duck.webp', 0.66, 0.9, [0, 0, 354, 312]], car: [T + 'car.webp', 1.3, 0.9], cat: [T + 'cat.webp', 0.72, 0.9],   // 배경 생명(fx.js)
      dChalk: [T + 'dChalk.webp'], dCrosswalk: [T + 'dCrosswalk.webp'], dLeaves: [T + 'dLeaves.webp'], dMat: [T + 'dMat.webp'], dPetals: [T + 'dPetals.webp'], dPuddle: [T + 'dPuddle.webp'],   // 바닥 장식(decals)
    },
  },
};

// 구역마다 다른 물체 그림: 칸 글자와 구역 theme에 맞는 그림 이름 하나(없으면 null). 같은 칸은 늘 같은 그림
export function variantOf(cfg, tile, theme, x, y) {
  const l = cfg.variants && cfg.variants[tile + '@' + theme];
  if (!l) return null;
  const n = Math.sin(x * 73.3 + y * 191.9 + 4) * 43758.5453;
  return l[Math.floor((n - Math.floor(n)) * l.length) % l.length];
}

// 그림 파일 목록(테스트용): [경로, 땅 무늬인가]
export function artFiles() {
  const out = new Map();
  for (const a of Object.values(WORLD_ART)) {
    for (const [src] of Object.values(a.ground)) out.set(src, true);
    for (const [src] of Object.values(a.sprite)) out.set(src, false);
  }
  return [...out];
}

// 그림의 한 자리만 오린다. 못 오리면(캔버스 메모리) 그림 전체를 쓴다
function cutOut(img, [x, y, w, h, ...wipe]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (!g) return img;
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  for (const r of wipe) g.clearRect(...r);
  return c;
}

const loaded = new Map(), files = new Map();   // 지역 → 쓰는 그림 모음 / 지역 → { have: 주소 → 온 그림, used: 모음에 넣은 그림 수 }

// 지역 그림을 모두 불러온다(그림이 없는 지역은 null). 못 불러온 그림은 빠지고, 그 물체는 도형으로 그린다(다음에 들어올 때 다시 받는다).
// 기다리다 포기한 그림이 늦게 다 오면 그때 한꺼번에 바꿔 끼운다(하나 올 때마다 땅을 새로 그리면 버벅인다).
// base: 그림 경로 앞에 붙일 경로(게임 폴더 밖 페이지에서 부를 때)
export async function loadRegionArt(id, base = '') {
  const cfg = WORLD_ART[id];
  if (!cfg) return null;
  if (!files.has(id)) files.set(id, { have: new Map(), used: -1 });
  const f = files.get(id), { have } = f;
  const pick = table => Object.fromEntries(Object.entries(table).filter(([, [src]]) => have.has(src))
    .map(([k, [src, w, foot, cut]]) => [k, { img: cut ? cutOut(have.get(src), cut) : have.get(src), w, foot, tile: w }]));
  // 새로 온 그림이 있을 때만 모음을 새로 만든다(그대로면 만들어 둔 땅 그림을 계속 쓴다)
  const build = () => {
    if (f.used === have.size) return;
    f.used = have.size;
    loaded.set(id, { ...cfg, ground: pick(cfg.ground), sprite: pick(cfg.sprite) });
  };
  const srcs = [...Object.values(cfg.ground), ...Object.values(cfg.sprite)].map(([src]) => base + src);
  const { ready, all } = loadImages(srcs, (src, img) => have.set(src.slice(base.length), img));
  const whole = await ready;
  build();
  if (!whole) all.then(build);
  return loaded.get(id);
}

// 불러 둔 지역 그림(아직 없으면 null)
export const regionArt = id => loaded.get(id) || null;
