import { test, eq, ok, near } from './harness.js';
import * as L from '../js/layout.js';

const SCREENS = [[1180, 820], [820, 1180], [412, 915]];
const use = ([vw, vh]) => { const f = L.fit(vw, vh); L.setLayout(f.port, f.h); return f; };
const rect = (p, w, h) => ({ x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - h / 2, y1: p.y + h / 2 });
const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const cells = () => Array.from({ length: 50 }, (_, i) => L.cellPos(i + 1));

test('가로·세로 배치: 1~50 이웃 칸 간격이 모두 DX 또는 DY', () => {
  for (const s of SCREENS) {
    use(s);
    const c = cells(), dx = [], dy = [];
    for (let i = 0; i < 49; i++) {
      const a = c[i], b = c[i + 1];
      if (Math.abs(a.y - b.y) < 0.5) dx.push(Math.abs(a.x - b.x));
      else { near(a.x, b.x, 0.5, `${s} 꺾이는 곳 x`); dy.push(Math.abs(a.y - b.y)); }
    }
    ok(dx.length && dy.length, `${s} 가로·세로 이동 둘 다 있어야`);
    for (const d of dx) near(d, dx[0], 0.5, `${s} DX`);
    for (const d of dy) near(d, dy[0], 0.5, `${s} DY`);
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
  ok(cells().every(p => p.y >= P(50).y - 0.5), '50이 맨 위');
  near(P(1).y, P(10).y, 0.5); ok(P(11).y < P(1).y, '위로 올라감');
  use([412, 915]);
  ok(P(1).x < P(5).x && P(6).x > P(10).x && P(46).x > P(50).x, '세로 방향');
  ok(cells().every(p => p.y >= P(50).y - 0.5) && P(6).y < P(1).y, '세로 50이 맨 위');
  eq(new Set(cells().map(p => Math.round(p.y))).size, 10, '세로 10줄');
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
