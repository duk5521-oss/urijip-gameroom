import { test, eq, ok, near } from './harness.js';
import * as L from '../js/layout.js';

const SCREENS = [[1180, 820], [820, 1180], [412, 915]];
const use = ([vw, vh]) => { const f = L.fit(vw, vh); L.setLayout(f.port, f.h); return f; };
const rect = (p, w, h) => ({ x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - h / 2, y1: p.y + h / 2 });
const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const cells = () => Array.from({ length: 50 }, (_, i) => L.cellPos(i + 1));

test('줄 안은 DX, 같은 열의 윗줄은 DY 간격(물결 모양은 모든 줄이 같음)', () => {
  for (const s of SCREENS) {
    use(s);
    const G = L.grid(), c = cells(), row = n => Math.floor((n - 1) / G.cols);
    const col = n => (row(n) % 2 === 0 ? (n - 1) % G.cols : G.cols - 1 - (n - 1) % G.cols);
    for (let n = 1; n < 50; n++) {
      if (row(n) === row(n + 1)) near(Math.abs(c[n].x - c[n - 1].x), G.dx, 0.5, `${s} ${n}→${n + 1} DX`);
      else near(c[n].x, c[n - 1].x, 0.5, `${s} 꺾이는 곳 x`);
    }
    for (let n = 1; n <= 50 - G.cols; n++) {
      const r = row(n) + 1, m = r * G.cols + (r % 2 === 0 ? col(n) : G.cols - 1 - col(n)) + 1;
      near(c[n - 1].y - c[m - 1].y, G.dy, 0.5, `${s} ${n}↑${m} DY`);
    }
    const mid = Math.floor(G.cols / 2) + 1;
    ok(c[0].y - c[mid - 1].y > 5, `${s} 줄 가운데가 솟아야(물결)`);
  }
});
test('칸끼리 겹치지 않고 판 영역 안', () => {
  for (const s of SCREENS) {
    use(s);
    const B = L.boardRect(), rs = cells().map(p => rect(p, L.CELL.w, L.CELL.h));
    rs.forEach((r, i) => {
      ok(r.x0 >= B.x - 0.5 && r.x1 <= B.x + B.w + 0.5 && r.y0 >= B.y - 0.5 && r.y1 <= B.y + B.h + 0.5, `${s} ${i + 1}번 칸이 판 밖`);
      for (let j = i + 1; j < rs.length; j++) ok(!hit(r, rs[j]), `${s} ${i + 1}·${j + 1} 겹침`);
    });
    ok(B.x >= 0 && B.y >= 0 && B.x + B.w <= L.W + 0.5 && B.y + B.h <= L.H + 0.5, `${s} 판 영역이 월드 밖`);
  }
});
test('출발대는 어떤 칸과도 겹치지 않음', () => {
  for (const s of SCREENS) {
    use(s);
    const st = rect(L.cellPos(0), 90, 90);
    cells().forEach((p, i) => ok(!hit(st, rect(p, L.CELL.w, L.CELL.h)), `${s} 출발대가 ${i + 1}번과 겹침`));
    ok(st.x0 >= 0 && st.x1 <= L.W && st.y0 >= 0 && st.y1 <= L.H, `${s} 출발대가 월드 밖`);
  }
});
test('지그재그 방향', () => {
  use([1180, 820]);
  const P = L.cellPos;
  ok(P(1).x < P(10).x && P(11).x > P(20).x && P(41).x < P(50).x, '가로 방향');
  ok(cells().every(p => p.y >= P(50).y - L.grid().wave - 0.5), '50이 맨 윗줄');
  near(P(1).y, P(10).y, 0.5); ok(P(11).y < P(1).y, '위로 올라감');
  use([412, 915]);
  ok(P(1).x < P(5).x && P(6).x > P(10).x && P(46).x > P(50).x, '세로 방향');
  ok(cells().every(p => p.y >= P(50).y - L.grid().wave - 0.5) && P(6).y < P(1).y, '세로 50이 맨 윗줄');
  eq(new Set([1, 10, 11, 20, 21, 30, 31, 40, 41, 50].map(n => Math.round(P(n).y))).size, 10, '세로 10줄');
});
test('칸 크기 기준', () => {
  let f = use([1180, 820]);
  ok(!f.port && Math.min(L.CELL.w, L.CELL.h) * f.scale >= 80, `아이패드 가로 ${Math.min(L.CELL.w, L.CELL.h) * f.scale}`);
  f = use([412, 915]);
  ok(f.port && Math.min(L.CELL.w, L.CELL.h) * f.scale >= 44, `휴대폰 세로 ${Math.min(L.CELL.w, L.CELL.h) * f.scale}`);
  near(L.CELL_R, Math.min(L.CELL.w, L.CELL.h) / 2, 0.01, 'CELL_R');
});
test('세로 판 높이 = 무대 높이 − HUD', () => {
  for (const s of [[820, 1180], [412, 915]]) {
    const f = use(s);
    ok(f.port && f.hudH >= 450, `${s} hudH ${f.hudH}`);
    eq(L.H, f.h - f.hudH, `${s} H`); eq(L.W, 1190, `${s} W`); ok(L.PORT, 'PORT');
  }
  const f = use([1180, 820]);
  eq([L.W, L.H, L.PORT, f.hudH], [1440, 1000, false, 0]);
});
