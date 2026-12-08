// 논리 좌표 1440x1000. 왼쪽 아래 출발대(0)에서 10칸씩 지그재그로 5줄 올라가 맨 위 50.
export const W = 1440, H = 1000;
export const BOARD = { x: 40, y: 20, w: 1140, h: 960 };
export const CELL_R = 46;
const X0 = 207, DX = 102, Y0 = 920, DY = 180;

export function cellPos(n) {
  if (n <= 0) return { x: 92, y: Y0 + 10 };
  const i = Math.min(n, 50) - 1, r = Math.floor(i / 10), k = i % 10;
  const c = r % 2 === 0 ? k : 9 - k;
  // 줄마다 물결치는 길: 가운데가 살짝 솟았다 내려앉는다
  return { x: X0 + c * DX, y: Y0 - r * DY - 30 * Math.sin((c / 9) * Math.PI) * (r % 2 ? -1 : 1) };
}

export function fanOffsets(k) {
  if (k <= 1) return [{ dx: 0, dy: 0 }];
  const R = 24;
  return Array.from({ length: k }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / k;
    return { dx: R * Math.cos(a), dy: R * Math.sin(a) };
  });
}

// 세로 화면: 판(왼쪽 1190)은 위, 오른쪽 HUD는 아래 띠로 옮겨 1190x1450 무대
export const PW = 1190, PH = 1450;
export const isPortrait = (vw, vh) => vw / vh < 1.13;
export function fit(vw, vh) {
  // 길쭉한 휴대폰 세로는 남는 아래 공간만큼 HUD를 키운다
  const port = isPortrait(vw, vh), w = port ? PW : W, h = port ? Math.round(Math.min(2100, Math.max(PH, PW * vh / vw))) : H;
  const scale = Math.min(vw / w, vh / h);
  return { scale, ox: (vw - w * scale) / 2, oy: (vh - h * scale) / 2, port, w, h };
}
