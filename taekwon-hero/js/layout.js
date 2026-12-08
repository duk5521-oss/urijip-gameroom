// 화면 크기에서 16:9 달리기 무대와 남는 탭 영역을 계산한다.
export const ASPECT = 16 / 9;

export function fitStage(w, h) {
  const portrait = h > w;
  let sw = w, sh = w / ASPECT;
  if (sh > h) { sh = h; sw = h * ASPECT; }
  const x = (w - sw) / 2, y = (h - sh) / 2;
  const tapZones = [];
  if (y > 0.5) tapZones.push({ x: 0, y: 0, w, h: y }, { x: 0, y: y + sh, w, h: h - y - sh });
  if (x > 0.5) tapZones.push({ x: 0, y: 0, w: x, h }, { x: x + sw, y: 0, w: w - x - sw, h });
  return { stage: { x, y, w: sw, h: sh }, tapZones, portrait, zoom: portrait ? 1.25 : 1 };
}
