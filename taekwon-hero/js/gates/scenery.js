// 관문 화면(SVG 800x450)의 땅, 판자, 기둥, 벽: 달리기 화면과 같은 그림을 써서 이어져 보이게 함
import { LAND } from '../land-view.js';
const SIZE = { trail: [1224, 467], river: [1335, 440], tower: [1119, 463], cave: [1140, 443], castle: [1401, 431] };
// 잘라 쓴 조각: 그림의 (sx, sy, sw, sh)를 화면의 (x, y, w, h)에 늘려 붙임
const cut = (href, W, H, sx, sy, sw, sh, x, y, w, h) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none"><image href="${href}" width="${W}" height="${H}" preserveAspectRatio="none"/></svg>`;
// 땅: y가 발이 닿는 높이
export function ground(img, kind, y, x0 = 0, x1 = 800) {
  const [W, H] = SIZE[kind], s = LAND[kind].w * 330 / W, top = y - LAND[kind].feet * s, h = 456 - top; let out = '';
  for (let x = x0; x < x1; x += W * s) { const w = Math.min(W * s, x1 - x); out += cut(img(LAND[kind].tex), W, H, 0, 0, w / s, h / s, x, top, w + 0.7, h); }
  return `<g>${out}</g>`;
}
// 가로 판자: 양끝 쇠테는 그대로 두고 가운데만 늘림
export function plank(img, x, y, w, h) {
  const c = Math.min(w * 0.3, h * 82 / 120), f = img('g-plank');
  return `<g>${cut(f, 480, 120, 82, 0, 316, 120, x + c - 0.5, y, w - c * 2 + 1, h)}${cut(f, 480, 120, 0, 0, 82, 120, x, y, c, h)}${cut(f, 480, 120, 398, 0, 82, 120, x + w - c, y, c, h)}</g>`;
}
// 세로 기둥: 양끝 밧줄은 그대로
export function post(img, x, y, w, h) {
  const c = Math.min(h * 0.4, w * 99 / 108), f = img('g-post');
  return `<g>${cut(f, 108, 440, 0, 99, 108, 242, x, y + c - 0.5, w, h - c * 2 + 1)}${cut(f, 108, 440, 0, 0, 108, 99, x, y, w, c)}${cut(f, 108, 440, 0, 341, 108, 99, x, y + h - c, w, c)}</g>`;
}
// 탑 돌벽
export function wall(img, x, y, w, h) {
  const s = 0.43, rh = 278 * s; let out = '';
  for (let k = 0, yy = y; yy < y + h - 1; k++, yy += rh) { const hh = Math.min(rh, y + h - yy); out += cut(img('g-tower'), 1119, 463, k % 2 ? 330 : 0, 185, w / s, hh / s, x, yy, w, hh + 0.7); }
  return `<g>${out}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c2440" opacity=".12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#141a26" stroke-width="5"/></g>`;
}
// 과학 카드 배경: 그 섬 풍경을 옅게 깔아 설명 그림이 도드라지게 함. dark면 어둡게 누름
export function cardBg(img, n, kind, y, dark = false) {
  return `<image href="${img('bg-' + n)}" width="800" height="${kind ? y + 6 : 450}" preserveAspectRatio="xMidYMax slice"/><rect width="800" height="450" fill="${dark ? '#120e2c' : '#eef8ff'}" opacity="${dark ? 0.6 : 0.62}"/>${kind ? ground(img, kind, y) : ''}`;
}
export const seaBg = img => `<rect width="800" height="450" fill="#cfeaf8"/><image href="${img('w-cloud1')}" x="330" y="96" width="120" height="50" opacity=".6"/><image href="${img('w-isles')}" x="0" y="190" width="800" height="196" preserveAspectRatio="none" opacity=".5"/>`;
