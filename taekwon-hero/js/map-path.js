// 지도(bg-map.webp, 1600x900) 위 길의 가운데 선과 정류장 위치
export const MAP_W = 1600, MAP_H = 900;
export const MAP_PATH = [[40, 425], [150, 448], [240, 505], [330, 522], [415, 482], [500, 520], [600, 522], [660, 455],
  [720, 395], [800, 380], [870, 400], [910, 470], [960, 555], [1060, 580], [1150, 562], [1230, 500], [1300, 462], [1400, 446], [1540, 450]];
export const NODE_AT = [2, 4, 9, 13, 17];   // 산, 다리, 탑, 동굴, 성
export const START_AT = 0;

export function route(from, to) {
  if (from <= to) return MAP_PATH.slice(from, to + 1);
  return MAP_PATH.slice(to, from + 1).reverse();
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
