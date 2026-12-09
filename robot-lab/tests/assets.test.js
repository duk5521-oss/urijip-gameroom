import { test, ok, near } from './harness.js';
import { PARTS } from '../parts.js';

// 그림 하나 불러오기(못 불러오면 null). 경로는 test.html 기준
const load = src => new Promise(res => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = src;
});

// 네 모서리 3×3 칸의 가장 큰 알파값
function cornerAlpha(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  let max = 0;
  for (const [x, y] of [[0, 0], [c.width - 3, 0], [0, c.height - 3], [c.width - 3, c.height - 3]]) {
    const d = g.getImageData(x, y, 3, 3).data;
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
