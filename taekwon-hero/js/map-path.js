// 지도(bg-map.webp, 1600x900) 위 길의 가운데 선과 정류장 위치
export const MAP_W = 1600, MAP_H = 900;
export const MAP_PATH = [[40, 425], [150, 448], [240, 505], [330, 522], [415, 482], [500, 520], [600, 522], [660, 455],
  [720, 395], [800, 380], [870, 400], [910, 470], [960, 555], [1060, 580], [1150, 562], [1230, 500], [1300, 462], [1400, 446], [1540, 450]];
export const NODE_AT = [2, 4, 9, 13, 17];   // 산, 다리, 탑, 동굴, 성
export const START_AT = 0;
// 장마다 길과 정류장. 2장은 섬 다섯 개(bg-map2.webp)
export const PATHS = [{ path: MAP_PATH, nodes: NODE_AT },
  { path: [[247, 728], [350, 738], [455, 728], [520, 690], [550, 630], [574, 576], [660, 592], [740, 602], [800, 575], [845, 520], [857, 476],
    [960, 490], [1050, 495], [1108, 465], [1122, 420], [1130, 370], [1136, 332], [1240, 342], [1320, 335], [1385, 300], [1412, 245], [1420, 190], [1443, 160]], nodes: [0, 5, 10, 16, 22],
    // 뱃길. shores: 섬에서 배에 오르내리는 발 자리, docks: 배 대는 곳(물에 닿는 줄), legs: 섬 사이에서 거쳐 가는 점
    // stands: 정류장 바로 위가 좁은 섬에서 서 있을 발 자리
    sea: { stands: { 4: [1376, 160] }, shores: [[[320, 690], [395, 775]], [[700, 592]], [[1000, 508]], [[1255, 332]], [[1350, 158]]],
      docks: [[505, 805], [795, 660], [1115, 562], [1345, 402], [1280, 226]],
      legs: [[[620, 785], [725, 735]], [[905, 655], [1020, 625]], [[1235, 548], [1335, 490]], [[1440, 395], [1480, 325], [1410, 262]]] } },
  // 3장(bg-map3.webp): 별 다섯이 번개 모양. 별 사이는 번개호로 날아서 건넘
  { path: [[285, 395], [745, 455], [1200, 505], [470, 740], [1330, 760]], nodes: [0, 1, 2, 3, 4], stars: true,
    sea: { ship: true, shores: [[[330, 310]], [[790, 370]], [[1245, 420]], [[515, 655]], [[1285, 675]]],
      docks: [[490, 385], [955, 400], [1420, 300], [690, 690], [1080, 700]],
      legs: [[[620, 330], [800, 235]], [[1080, 330], [1240, 215]], [[1370, 200], [1030, 330], [900, 590]], [[850, 745], [980, 755]]] } }];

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

// 뱃길: 점들을 부드러운 곡선으로 이어 잘게 나눔. 여러 섬을 건너면 사이 섬 앞바다를 지나간다
const curve = pts => {
  const out = [pts[0]], at = i => pts[Math.min(pts.length - 1, Math.max(0, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 1; j <= 12; j++) {
    const t = j / 12, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)));
  }
  return out;
};
export function voyage(sea, from, to) {
  const a = Math.min(from, to), b = Math.max(from, to), pts = [sea.docks[a]];
  for (let i = a; i < b; i++) pts.push(...sea.legs[i], sea.docks[i + 1]);
  const r = curve(pts); return from < to ? r : r.reverse();
}
