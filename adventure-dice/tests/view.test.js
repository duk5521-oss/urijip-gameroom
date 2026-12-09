import { test, eq, ok } from './harness.js';
import * as L from '../js/layout.js';
import { createView, linkCurve } from '../js/view.js';
import { LINKS } from '../js/board.js';

const ICONS = ['lava', 'bridge', 'quicksand', 'pit', 'trampoline', 'vine', 'balloon', 'cannon', 'rocket', 'shield', 'boots', 'quake', 'rainbow', 'twister', 'start', 'trophy', 'golddice', 'magnet', 'portal', 'freeze'];
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let IMG = null;
async function images() {
  if (IMG) return IMG;
  IMG = {};
  for (const n of ['map', ...ICONS]) IMG[n] = await load(`img/${n}.webp`);
  return IMG;
}
const fakeFx = { burst() {}, glowRing() {}, text() {}, beacon() {}, shake() {}, flash() {}, zoomTo() {}, zoomOut() {}, after() {} };
const use = ([vw, vh]) => { const f = L.fit(vw, vh); L.setLayout(f.port, f.h); };
const SCREENS = [[1180, 820], [412, 915], [820, 1180]];
const lum = d => 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2];

test('모든 함정·탈것 곡선이 판 영역 안 (가로·세로)', () => {
  for (const s of SCREENS) {
    use(s); const B = L.boardRect();
    for (const [f, l] of Object.entries(LINKS)) {
      const cv = linkCurve(+f, l.to);
      for (let i = 0; i <= 40; i++) {
        const p = cv(i / 40);
        ok(p.x >= B.x - 20 && p.x <= B.x + B.w + 20 && p.y >= B.y - 20 && p.y <= B.y + B.h + 20, `${s} ${f}→${l.to} 곡선이 판 밖 (${p.x | 0},${p.y | 0})`);
      }
    }
  }
});
test('배경이 칸보다 어둡고 차분함', async () => {
  const im = await images();
  for (const s of SCREENS) {
    use(s);
    const v = createView(document.createElement('canvas'), im, fakeFx), c = v.rebuild(), g = c.getContext('2d');
    const cells = Array.from({ length: 50 }, (_, i) => L.cellPos(i + 1));
    const free = (x, y) => cells.every(p => Math.abs(p.x - x) > L.CELL.w / 2 + 15 || Math.abs(p.y - y) > L.CELL.h / 2 + 15);
    const B = L.boardRect(), bg = [];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    while (bg.length < 50) {
      const x = B.x + 20 + rnd() * (B.w - 40), y = B.y + 20 + rnd() * (B.h - 40);
      if (free(x, y)) bg.push(lum(g.getImageData(x | 0, y | 0, 1, 1).data));
    }
    const tile = cells.map(p => lum(g.getImageData((p.x + L.CELL.w * 0.3) | 0, (p.y - L.CELL.h * 0.3) | 0, 1, 1).data));
    const m = a => a.reduce((x, y) => x + y, 0) / a.length, sd = a => Math.sqrt(m(a.map(x => (x - m(a)) ** 2)));
    ok(m(bg) <= 0.45 * m(tile), `${s} 배경 평균 ${m(bg) | 0} / 칸 ${m(tile) | 0}`);
    ok(sd(bg) <= 40, `${s} 배경 밝기 흔들림 ${sd(bg) | 0}`);
  }
});
test('rebuild 뒤 정적 캔버스 크기 = W×H', async () => {
  const im = await images();
  use([1180, 820]); const v = createView(document.createElement('canvas'), im, fakeFx);
  let c = v.rebuild(); eq([c.width, c.height], [1440, 1000]);
  use([412, 915]); c = v.rebuild(); eq([c.width, c.height], [L.W, L.H]);
  use([1180, 820]);
});
