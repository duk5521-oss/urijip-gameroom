import { test, eq, ok } from './harness.js';
import * as L from '../js/layout.js';
import { createView, linkCurve } from '../js/view.js';
import { LINKS, ICONS } from '../js/board.js';
import { iceLayer, ICE_PAD } from '../js/ice.js';
import { CHARS } from '../js/game.js';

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
test('언 모습은 네모가 아니라 캐릭터 윤곽을 따르는 푸른 얼음', async () => {
  const tex = await load('img/freeze.webp');
  for (const ch of CHARS) {
    const img = await load(`img/char-${ch.id ?? ch}.webp`), c = iceLayer(img, tex), P = ICE_PAD, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const q = o.getContext('2d'); q.drawImage(img, P, P); const s = q.getImageData(0, 0, c.width, c.height).data;
    let body = 0, covered = 0, ice = 0, far = 0, R = 0, B = 0;
    for (let i = 0; i < d.length; i += 16) { if (s[i + 3] > 200) { body++; if (d[i + 3] > 240) covered++; } if (d[i + 3] > 128) { ice++; R += d[i]; B += d[i + 2]; } else far++; }
    eq(covered, body, '캐릭터가 모두 얼음에 덮임'); ok(far > d.length / 16 * 0.2, '빈 곳이 남아 윤곽이 보임'); ok(ice > body * 1.08, '몸보다 두툼함'); ok(B > R * 1.25, '푸른빛');
  }
});
test('얼음: 얼리면 생기고, 녹이면 깨져서 사라진다', async () => {
  const im = { ...(await images()), 'char-dino': await load('img/char-dino.webp') }; use([1180, 820]);
  const v = createView(document.createElement('canvas'), im, fakeFx), P = f => ({ players: [{ char: 'dino', color: 'green', pos: 22, frozen: f }, { char: 'dino', color: 'blue', pos: 3 }], turn: 0, winner: null });
  v.setState(P(true), true); eq(v.ice(0), 1, '이어 하기에서도 얼어 있음'); eq(v.ice(1), 0);
  v.setState(P(false)); v.anim.pulse(0, 'thaw'); for (let k = 0; k < 60; k++) v.update(1 / 30); eq(v.ice(0), 0);
  v.anim.pulse(1, 'freeze'); v.update(0.1); ok(v.ice(1) > 0 && v.ice(1) < 1); for (let k = 0; k < 30; k++) v.update(1 / 30); eq(v.ice(1), 1); v.draw();
});
