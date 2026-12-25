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

// ── 화면을 끝까지 채우는 그림들(fit.js와 함께 씀) ──
export const WIDE = { x0: -900, x1: 1700, y0: -1900, y1: 2300 };
const wideW = WIDE.x1 - WIDE.x0;
// 비늘 물결: 위 네 줄은 그리고, 그 아래는 같은 무늬를 되풀이해 끝까지
export function waves(id, y, r, fill, line, op = 1, x1 = WIDE.x1) {
  const dy = r * 0.55, one = (x, v) => `M${x - r} ${(v + r).toFixed(2)} a${r} ${r} 0 0 1 ${r * 2} 0 v${r} h${-r * 2} z M${x - r * 0.6} ${(v + r).toFixed(2)} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 1.2} 0`;
  const X0 = Math.floor(WIDE.x0 / r / 2) * r * 2, n = Math.ceil((x1 - X0) / r / 2) + 1; let rows = '', tile = '';
  for (let j = 0; j <= 4; j++) { let d = ''; for (let i = 0; i < n; i++) d += one(X0 + i * r * 2 + (j % 2 ? r : 0), y + j * dy); rows += `<path d="${d}"/>`; }
  for (let j = -4; j <= 3; j++) { let d = ''; for (let i = -1; i <= 2; i++) d += one(i * r * 2 + (j % 2 ? r : 0), j * dy); tile += `<path d="${d}"/>`; }
  const top = y + 4 * dy + r; let edge = `M${X0 - r} ${WIDE.y1} V${top}`; for (let i = 0; i < n; i++) edge += ` a${r} ${r} 0 0 1 ${r * 2} 0`;
  return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" x="0" y="${y}" width="${r * 2}" height="${dy * 2}"><g fill="${fill}" stroke="${line}" stroke-width="2"><rect width="${r * 2}" height="${dy * 2}" stroke="none"/>${tile}</g></pattern></defs><g opacity="${op}"><g fill="${fill}" stroke="${line}" stroke-width="2">${rows}</g><path d="${edge} V${WIDE.y1} z" fill="url(#${id})"/></g>`;
}
// 깊은 땅: 돌벽 부분을 거울처럼 아래로 이어 붙이고 깊어질수록 어둡게. top은 그림 맨 윗줄, d는 땅 윗부분 모양(없으면 끝까지 네모)
function deep(id, href, W, H, soil, s, top, x0, x1, dark, cap) {
  const sh = (H - soil) * s, w = W * s, end = top + H * s, pat = (k, y, h, im) => `<pattern id="${id}${k}" patternUnits="userSpaceOnUse" x="0" y="${y}" width="${w}" height="${h}">${im}</pattern>`, im = t => `<image href="${href}" width="${w}" height="${H * s}" preserveAspectRatio="none" transform="${t}"/>`;
  let out = `<defs>${pat('a', top - 6, H * s + 12, im('translate(0 6)'))}${pat('b', end, sh, im(`translate(0 ${H * s}) scale(1 -1)`))}${pat('c', end, sh, im(`translate(0 ${-soil * s})`))}<linearGradient id="${id}d" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${top + 150}" y2="${top + 900}"><stop offset="0" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity=".82"/></linearGradient></defs>`;
  for (let y = end, k = 0; y < WIDE.y1; y += sh, k++) out += `<rect x="${x0}" y="${y - 0.4}" width="${x1 - x0}" height="${sh + 0.8}" fill="url(#${id}${k % 2 ? 'c' : 'b'})"/>`;
  return `<g>${out}<path d="${cap ? `${cap} V${end + 0.4} H${x0} z` : `M${x0} ${top} H${x1} V${end + 0.4} H${x0} z`}" fill="url(#${id}a)"/><rect x="${x0}" y="${top + 150}" width="${x1 - x0}" height="${WIDE.y1 - top - 150}" fill="url(#${id}d)"/></g>`;
}
// 1~5번 땅
export function wideGround(img, kind, y, x0 = WIDE.x0, x1 = WIDE.x1) {
  const [W, H] = SIZE[kind], A = LAND[kind], s = A.w * 330 / W; return deep('gd-' + kind, img(A.tex), W, H, A.soil, s, y - A.feet * s, x0, x1, `rgb(${A.deep})`);
}
// 6~10번 섬의 땅. H: 그림 높이, right: 오른쪽 절벽 끝(없으면 끝까지)
export function isleGround(href, H, top, dark, right = null, G = 0.42) {
  const x0 = WIDE.x0, x1 = right ?? WIDE.x1; return deep('gd-isle', href, 768, H, 620, G, top, x0, x1, dark, right === null ? null : `M${x0} ${top} H${right - 24} q22 2 24 26`);
}
// 1~5번 배경: 옆으로 끝없이 이어지는 그림, 위는 하늘색으로 이어 줌
const SKY = { 1: ['#1fa9fd', '#0f6fd0'], 2: ['#21a9fd', '#0f6fd0'], 3: ['#20abfe', '#0f6fd0'], 4: ['#181439', '#0a0820'], 5: ['#2a2799', '#12104a'] }, TOPS = { 1: [1224, 698], 2: [781, 760], 3: [1160, 562], 4: [1488, 667], 5: [1120, 667] };
export function backdrop(img, n, bottom, shift = 0) {
  const [W, H] = TOPS[n], s = bottom / H, [lo, hi] = SKY[n], puffs = n < 4 ? [[90, -190, 1, 190], [560, -120, 3, 150], [330, -360, 2, 210], [-160, -330, 4, 170], [700, -470, 1, 200], [120, -600, 3, 180], [980, -230, 2, 190], [480, -800, 4, 210]] : [];
  return `<defs><pattern id="bd${n}" patternUnits="userSpaceOnUse" x="${shift}" y="-6" width="${W * s}" height="${bottom + 12}"><image href="${img('bgt-' + n)}" y="6" width="${W * s + 0.5}" height="${bottom}" preserveAspectRatio="none"/></pattern><linearGradient id="bs${n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-900" y2="0"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient><linearGradient id="bf${n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="60"><stop offset="0" stop-color="${lo}"/><stop offset="1" stop-color="${lo}" stop-opacity="0"/></linearGradient></defs>
    <rect x="${WIDE.x0}" y="${WIDE.y0}" width="${wideW}" height="${-WIDE.y0 + 2}" fill="url(#bs${n})"/><rect x="${WIDE.x0}" y="0" width="${wideW}" height="${bottom}" fill="url(#bd${n})"/><rect x="${WIDE.x0}" y="-4" width="${wideW}" height="64" fill="url(#bf${n})"/>${n === 5 ? wideStars(70, -900, -20) : ''}${puffs.map(([x, y, c, w]) => `<image href="${img('w-cloud' + c)}" x="${x}" y="${y}" width="${w}" height="${w * 0.42}" opacity=".95"/>`).join('')}`;
}
export const wideStars = (n, y0, y1, k = 1) => Array.from({ length: n }, (_, i) => `<circle cx="${(WIDE.x0 + (i * 0.618034 % 1) * wideW).toFixed(0)}" cy="${(y0 + (i * 0.7548777 % 1) * (y1 - y0)).toFixed(0)}" r="${(1.2 + (i % 4) * 0.8) * k}" fill="${['#fff6d0', '#ffffff', '#cfe4ff'][i % 3]}" opacity="${0.5 + (i % 4) * 0.15}"/>`).join('');
// 하늘 위쪽에 떠 있는 구름(세로로 긴 화면에서 보임)
export const highClouds = (img, p) => [[70, -150, 1, 200], [540, -90, 3, 170], [300, -320, 2, 230], [-190, -300, 4, 190], [690, -430, 1, 220], [90, -560, 4, 200], [980, -210, 2, 210], [470, -760, 3, 220], [1240, -80, 1, 190], [-80, -900, 2, 220]].map(([x, y, c, w]) => `<image href="${img(p + '-cloud' + c)}" x="${x}" y="${y}" width="${w}" height="${w * 0.38}" opacity=".92"/>`).join('');
export const skyRect = (id, bottom) => `<rect x="${WIDE.x0}" y="${WIDE.y0 - 2600}" width="${wideW}" height="${bottom - WIDE.y0 + 2600}" fill="url(#${id})"/>`;
