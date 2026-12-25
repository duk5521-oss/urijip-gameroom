import { test, ok, near } from './harness.js';
import { PARTS } from '../parts.js';

// 그림 하나 불러오기(못 불러오면 null). 경로는 test.html 기준
const load = src => new Promise(res => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = src;
});

// 네 모서리 n×n 칸의 가장 큰 알파값
function cornerAlpha(img, n = 3) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  let max = 0;
  for (const [x, y] of [[0, 0], [c.width - n, 0], [0, c.height - n], [c.width - n, c.height - n]]) {
    const d = g.getImageData(x, y, n, n).data;
    for (let i = 3; i < d.length; i += 4) max = Math.max(max, d[i]);
  }
  return max;
}

const imgs = Promise.all(Object.values(PARTS).map(async p => [p, await load(p.img)]));

test('파츠 그림 18장 모두 로드', async () => {
  const rows = await imgs;
  ok(rows.length === 18, '파츠 수');
  for (const [p, img] of rows) {
    ok(img, p.id + ' 그림을 못 불러옴');
    ok(img.naturalWidth > 300, `${p.id} 그림이 너무 작음(${img.naturalWidth}px, 임시 그림?)`);
    ok(cornerAlpha(img) === 0, p.id + ' 모서리가 투명하지 않음');
  }
});

test('파츠 비율(aspect)이 그림 비율과 같음', async () => {
  for (const [p, img] of await imgs) {
    near(p.aspect, img.naturalHeight / img.naturalWidth, 0.01 * p.aspect, p.id);
  }
});

// 진짜 로봇 카드 사진: 게임 폴더 안 webp(긴 변 1200 이하), 출처 한 줄. CC BY 계열이면 라이선스 링크도 있어야 한다
test('카드 사진이 모두 로드되고 credit이 비어 있지 않음', async () => {
  const { REAL } = await import('../cards.js');
  for (const [id, c] of Object.entries(REAL)) {
    ok(c.photos.length === 1, `${id} 사진 수 ${c.photos.length}`);
    for (const p of c.photos) {
      ok(/^img\/real\/[a-z]+-\d\.webp$/.test(p.src), `${id} 사진 경로 ${p.src}`);
      const img = await load(p.src);
      ok(img, `${p.src}를 못 불러옴`);
      const long = Math.max(img.naturalWidth, img.naturalHeight);
      ok(long >= 600 && long <= 1200, `${p.src} 긴 변 ${long}px`);
      ok(typeof p.credit === 'string' && p.credit.startsWith('사진: ') && p.credit.length > 8, `${p.src} 출처 "${p.credit}"`);
      if (/CC BY/.test(p.credit)) ok(/^https:\/\/creativecommons\.org\/licenses\//.test(p.license || ''), `${p.src} 라이선스 링크`);
    }
  }
});

test('노바 대사가 모두 voice.json에 있고 voice.mp3 안에 들어감', async () => {
  const { VOICE_KEYS } = await import('../nova.js');
  const vo = await fetch('voice.json').then(r => r.json());
  const buf = await fetch('voice.mp3').then(r => r.arrayBuffer());
  // 고정 비트레이트 MP3: 첫 프레임 머리에서 비트레이트를 읽어 길이를 잰다(헤드리스에선 디코딩이 멈춤)
  const h = new Uint8Array(buf, 0, 4);
  ok(h[0] === 0xff && (h[1] & 0xe0) === 0xe0, 'voice.mp3 머리가 MP3가 아님');
  const kbps = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][h[2] >> 4];
  const audio = { duration: buf.byteLength * 8 / (kbps * 1000) };
  for (const k of VOICE_KEYS) {
    const seg = vo[k];
    ok(Array.isArray(seg) && seg.length === 2, k + ' 구간 없음');
    ok(seg[1] > 0.5, `${k} 너무 짧음(${seg[1]}초)`);
    ok(seg[0] + seg[1] <= audio.duration + 0.05, `${k} 파일 끝을 넘음`);
  }
});

test('움직이는 조각 그림이 모두 로드되고 모서리가 투명함', async () => {
  const { PIECES } = await import('../parts.js');
  for (const [id, src] of Object.entries(PIECES)) {
    const img = await load(src);
    ok(img, id + ' 그림을 못 불러옴');
    ok(img.naturalWidth >= 100 && img.naturalHeight >= 300, `${id} 그림이 너무 작음(${img.naturalWidth}×${img.naturalHeight})`);
    ok(cornerAlpha(img) === 0, id + ' 모서리가 투명하지 않음');
  }
});

// 지역 그림(땅 무늬·물체): 모두 불러와지고, 물체는 네 모서리가 투명(땅 무늬는 꽉 찬 정사각)
test('지역 그림 모두 로드', async () => {
  const { artFiles, WORLD_ART } = await import('../worldart.js');
  const files = artFiles();
  ok(WORLD_ART.mars && WORLD_ART.sea && WORLD_ART.kitchen && WORLD_ART.town && files.length >= 150, `그림 수 ${files.length}`);
  ok(files.some(([src]) => src.startsWith('img/world/common/')), '공통 그림이 없음');
  for (const k of ['miniRover', 'tumbleweed']) ok(files.some(([src]) => src === `img/world/mars/${k}.webp`), k + ' 배경 생명 그림이 없음');
  for (const k of ['water', 'paving', 'sand', 'brick', 'roof', 'wall', 'bridgeRail', 'railing', 'car', 'reeds']) ok(files.some(([src]) => src === `img/world/town/${k}.webp`), k + ' 마을 그림이 없음');
  for (const [src, tile] of files) {
    ok(/^img\/world\/(mars|sea|kitchen|town|common)\/[A-Za-z0-9]+\.webp$/.test(src), `경로 ${src}`);
    const img = await load(src);
    ok(img, src + '를 못 불러옴');
    if (tile) {
      ok(img.naturalWidth === img.naturalHeight && img.naturalWidth >= 256 && img.naturalWidth <= 512, `${src} 땅 무늬 크기 ${img.naturalWidth}×${img.naturalHeight}`);
    } else {
      ok(Math.max(img.naturalWidth, img.naturalHeight) >= 150, `${src} 그림이 너무 작음`);
      // 창문은 네모난 창틀이 그림 끝까지 꽉 찬다. 흰 울타리의 기둥과 횡단보도 줄은 모서리가 조금만 둥글어서 맨 끝 점만 본다
      ok(src.endsWith('/window.webp') || cornerAlpha(img, /town\/(fence|dCrosswalk)\.webp$/.test(src) ? 1 : 3) === 0, src + ' 모서리가 투명하지 않음');
    }
  }
});

// 식당 그림 폴더에 아무도 안 쓰는 파일이 남아 있지 않다. 폴더 목록은 시험 서버(serve.py)가 준다
test('식당 그림: 쓰는 그림이 모두 있고, 안 쓰는 그림 파일이 없다', async () => {
  const { artFiles } = await import('../worldart.js'), { sightImg } = await import('../towndraw.js'), { loadKitchenArt } = await import('../kitchendraw.js'), { FOODS, TOOLS, GUESTS } = await import('../dishes.js');
  const list = async dir => { const html = await fetch(dir).then(r => r.text()); return [...html.matchAll(/href="([^"?/]+\.webp)"/g)].map(m => dir + m[1]); };
  const text = (await Promise.all(['towndraw.js', 'kitchenui.js'].map(f => fetch(f).then(r => r.text())))).join('\n');
  const used = new Set([...(await loadKitchenArt()).keys(), ...artFiles().map(([src]) => src), ...Object.values(FOODS).flatMap(f => [f.img, f.bin]), ...Object.values(TOOLS).map(t => t.img), ...Object.values(GUESTS).flatMap(g => [g.wait, g.happy])]);
  for (const [, n] of text.matchAll(/K \+ '([A-Za-z]+\.webp)'/g)) used.add('img/world/kitchen/' + n);   // 마을이 빌려 쓰는 그림
  used.add(sightImg('greenhouse'));
  for (const [src] of text.matchAll(/img\/kitchen\/[a-z-]+\.webp/g)) used.add(src);
  for (const dir of ['img/kitchen/', 'img/world/kitchen/']) {
    const files = await list(dir);
    ok(files.length > 10, `${dir} 목록을 못 읽음 ${files.length}`);
    const idle = files.filter(f => !used.has(f)), gone = [...used].filter(f => f.startsWith(dir) && !files.includes(f));
    ok(!idle.length, `안 쓰는 그림 ${idle.join(' ')}`);
    ok(!gone.length, `없는 그림 ${gone.join(' ')}`);
  }
});
