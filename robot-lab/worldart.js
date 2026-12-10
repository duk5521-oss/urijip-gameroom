// 지역 그림(땅 무늬·물체 webp) 목록과 불러오기. 그림을 만드는 법은 tools/world_art.py.
// 여기 있는 지역만 그림으로 그리고, 없는 지역(아직 그림 없음)은 worlddraw가 예전처럼 도형으로 그린다.
//
// ground: 구역 theme → [그림, 무늬 한 장이 덮는 칸 수]. base: 구역 밖 칸 무늬.
// sand: 모래(s) 칸 무늬. firm: 이 무늬 구역 안에서 모래가 아닌 칸(단단한 땅)에 쓸 무늬.
// sprite: 이름 → [그림, 폭(칸), 바닥 위치(칸 위 끝에서 칸 단위)]. 칸 글자(r # b i I g p v x),
//   물건(sample buried crate), 숨은 상자(box), 큰 볼거리(landmark kind, 폭은 차지하는 칸에 맞춤),
//   놀거리(toy kind, geyserOn은 솟는 중), 즐길거리(fun kind)
const M = 'img/world/mars/', C = 'img/world/common/';
// 지역마다 같이 쓰는 물체(숨은 상자, 덩굴, 기름때)
const COMMON = {
  box: [C + 'box.webp', 0.8, 0.86],
  v: [C + 'vine.webp', 1.1, 1.0],
  x: [C + 'grease.webp', 1.0, 0.82],
};

export const WORLD_ART = {
  mars: {
    base: 'redsoil', sand: 'dune', firm: { dune: 'redsoil' },
    ground: {
      redsoil: [M + 'redsoil.webp', 2], dune: [M + 'dune.webp', 2.5], crater: [M + 'crater.webp', 2],
      metal: [M + 'metal.webp', 3], ice: [M + 'ice.webp', 2.5],
    },
    sprite: {
      ...COMMON,
      r: [M + 'rock.webp', 0.98, 0.94], '#': [M + 'cliff.webp', 1.14, 1.04], b: [M + 'boulder.webp', 1.08, 1.0],
      i: [M + 'ice1.webp', 1.1, 0.98], I: [M + 'ice2.webp', 1.08, 1.0], g: [M + 'ledge.webp', 1.05, 0.95],
      p: [M + 'pit.webp', 1.2, 1.08],
      sample: [M + 'sample.webp', 0.6, 0.8], buried: [M + 'buried.webp', 0.9, 0.86], crate: [M + 'crate.webp', 0.9, 0.98],
      lander: [M + 'lander.webp'], radar: [M + 'radar.webp'], solarPanel: [M + 'solar.webp'], mesa: [M + 'mesa.webp'], oldRover: [M + 'rover.webp'],
      rollingRock: [M + 'rollingRock.webp', 0.72, 0.86], dustDevil: [M + 'dustDevil.webp', 1.0, 0.9], oldProbe: [M + 'oldProbe.webp', 0.9, 0.92],
      geyser: [M + 'geyser.webp', 0.95, 0.88], geyserOn: [M + 'geyserOn.webp', 0.95, 0.88],
      ramp: [M + 'ramp.webp', 0.95, 0.95], wind: [M + 'windVent.webp', 0.8, 0.9], peak: [M + 'peak.webp', 0.9, 0.92], stones: [M + 'stones.webp', 1.0, 0.95],
    },
  },
};

// 그림 파일 목록(테스트용): [경로, 땅 무늬인가]
export function artFiles() {
  const out = new Map();
  for (const a of Object.values(WORLD_ART)) {
    for (const [src] of Object.values(a.ground)) out.set(src, true);
    for (const [src] of Object.values(a.sprite)) out.set(src, false);
  }
  return [...out];
}

const loaded = new Map(), loading = new Map();
const loadImg = src => new Promise(res => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = src;
});

// 지역 그림을 모두 불러온다(그림이 없는 지역은 null). 못 불러온 그림은 빠지고, 그 물체는 도형으로 그린다.
// base: 그림 경로 앞에 붙일 경로(게임 폴더 밖 페이지에서 부를 때)
export function loadRegionArt(id, base = '') {
  const cfg = WORLD_ART[id];
  if (!cfg) return Promise.resolve(null);
  if (!loading.has(id)) {
    const pick = async table => Object.fromEntries((await Promise.all(Object.entries(table).map(async ([k, [src, ...rest]]) => [k, await loadImg(base + src), rest])))
      .filter(([, img]) => img).map(([k, img, rest]) => [k, { img, w: rest[0], foot: rest[1], tile: rest[0] }]));
    loading.set(id, Promise.all([pick(cfg.ground), pick(cfg.sprite)]).then(([ground, sprite]) => {
      const art = { ...cfg, ground, sprite };
      loaded.set(id, art);
      return art;
    }));
  }
  return loading.get(id);
}

// 불러 둔 지역 그림(아직 없으면 null)
export const regionArt = id => loaded.get(id) || null;
