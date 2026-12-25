// 지도(bg-map.webp, 1600x900) 위 길의 가운데 선과 정류장 위치
export const MAP_W = 1600, MAP_H = 900;
export const MAP_PATH = [[40, 425], [150, 448], [240, 505], [330, 522], [415, 482], [500, 520], [600, 522], [660, 455],
  [720, 395], [800, 380], [870, 400], [910, 470], [960, 555], [1060, 580], [1150, 562], [1230, 500], [1300, 462], [1400, 446], [1540, 450]];
export const NODE_AT = [2, 4, 9, 13, 17];   // 산, 다리, 탑, 동굴, 성
export const START_AT = 0;
// 장마다 길과 정류장. 2장은 섬 다섯 개(bg-map2.webp)
export const PATHS = [{ path: MAP_PATH, nodes: NODE_AT },
  { path: [[247, 728], [350, 738], [455, 728], [520, 690], [550, 630], [574, 576], [660, 592], [740, 602], [800, 575], [845, 520], [857, 476],
    [960, 490], [1050, 495], [1108, 465], [1122, 420], [1130, 370], [1136, 332], [1240, 342], [1320, 335], [1385, 300], [1412, 245], [1420, 190], [1443, 160]], nodes: [0, 5, 10, 16, 22] }];

export function route(from, to, path = MAP_PATH) {
  if (from <= to) return path.slice(from, to + 1);
  return path.slice(to, from + 1).reverse();
}
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function routeLength(r) { let L = 0; for (let i = 1; i < r.length; i++) L += dist(r[i - 1], r[i]); return L; }
export function pointAt(r, d) {
  if (r.length < 2) return { p: r[0], dx: 0 };
  for (let i = 1; i < r.length; i++) {
    const L = dist(r[i - 1], r[i]);
    if (d <= L || i === r.length - 1) {
      const k = L ? Math.min(1, Math.max(0, d / L)) : 1;
      return { p: [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * k, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * k], dx: r[i][0] - r[i - 1][0] };
    }
    d -= L;
  }
}
