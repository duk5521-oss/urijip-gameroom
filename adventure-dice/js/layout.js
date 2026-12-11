// 판 배치. 가로 화면은 판 1190x1000(오른쪽 250은 HUD)에 10칸x5줄, 세로 화면은 폭 1190에 5칸x10줄.
// 칸은 같은 간격의 지그재그: 1번 줄은 왼→오, 다음 줄은 오→왼 … 50은 맨 위.
// 모든 줄의 가운데가 살짝 솟은 물결(wave) 모양이라 줄 사이 간격은 어디서나 같다.
// W, H, CELL 등은 live binding이라 setLayout()을 부르면 이 값을 import한 모든 모듈이 새 값을 본다.
export let W = 1440, H = 1000, PORT = false;
export let CELL = { w: 99, h: 104 }, CELL_R = 49.5;
let G = null;   // { cols, x0, dx, y0, dy, wave, start }

// 세로 화면: 판(폭 1190)은 위, HUD는 아래 띠
export const PW = 1190, PH = 1450, HUD_MIN = 450, BOARD_MAX = 1900;
export const isPortrait = (vw, vh) => vw / vh < 1.13;

export function setLayout(port, stageH = PH) {
  PORT = !!port;
  if (!PORT) {
    W = 1440; H = 1000;
    CELL = { w: 99, h: 104 };
    G = { cols: 10, dx: 110, x0: 145, y0: 890, dy: 180, wave: 26, start: { x: 50, y: 890 } };
  } else {
    W = PW; H = Math.round(stageH - hudHeight(stageH));
    // 맨 위 줄 위에는 말이 설 자리(115), 맨 아래 칸은 판 안에(아래 여백 ≥ 칸 높이 절반)
    // 물결만큼 맨 위 줄을 더 내린다
    const t0 = 115; let dy = (H - t0 - 75) / 9.1;
    if (dy * 0.44 + 8 > 75) dy = (H - t0 - 8) / 9.54;
    const wave = Math.round(dy * 0.1), top = t0 + wave, bottom = top + 9 * dy;
    const dx = 216, h = Math.round(dy * 0.88), w = Math.min(Math.round(dx * 0.9), Math.round(h * 1.45));
    CELL = { w, h };
    G = { cols: 5, dx, x0: 100 + w / 2, y0: bottom, dy, wave, start: { x: 50, y: bottom } };
  }
  CELL_R = Math.min(CELL.w, CELL.h) / 2;
}
const hudHeight = stageH => Math.max(HUD_MIN, stageH - BOARD_MAX);

export function cellPos(n) {
  if (n <= 0) return { ...G.start };
  const i = Math.min(n, 50) - 1, r = Math.floor(i / G.cols), k = i % G.cols;
  const c = r % 2 === 0 ? k : G.cols - 1 - k;
  return { x: G.x0 + c * G.dx, y: G.y0 - r * G.dy - G.wave * Math.sin((c / (G.cols - 1)) * Math.PI) };
}
export const grid = () => ({ cols: G.cols, dx: G.dx, dy: G.dy, wave: G.wave });
export const boardRect = () => (PORT ? { x: 0, y: 0, w: W, h: H } : { x: 0, y: 0, w: 1190, h: 1000 });

export function fanOffsets(k) {
  if (k <= 1) return [{ dx: 0, dy: 0 }];
  const R = CELL_R * 0.5;
  return Array.from({ length: k }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / k;
    return { dx: R * Math.cos(a), dy: R * Math.sin(a) };
  });
}

export function fit(vw, vh) {
  // 길쭉한 휴대폰 세로는 남는 높이를 판이 가진다(판 최대 1900, 나머지는 HUD)
  const port = isPortrait(vw, vh), w = port ? PW : 1440, h = port ? Math.round(Math.min(2700, Math.max(PH, PW * vh / vw))) : 1000;
  const scale = Math.min(vw / w, vh / h);
  return { scale, ox: (vw - w * scale) / 2, oy: (vh - h * scale) / 2, port, w, h, hudH: port ? hudHeight(h) : 0 };
}

setLayout(false);
