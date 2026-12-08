// 자석 과학 카드 장면 3개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
const label = (x, y, big, small, cls = '', w = 240) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text>
    <text y="19" text-anchor="middle" class="lbl-small">${small}</text>
  </g></g>`;
const room = `<rect width="800" height="450" fill="#2c2f4a"/><rect y="380" width="800" height="70" fill="#4a4d61"/><rect y="380" width="800" height="8" fill="#a3a7bd"/>`;
const tag = (x, y, t, cls = '', color = '#1f2a5c') => `<text x="${x}" y="${y}" text-anchor="middle" class="ptag ${cls}" fill="${color}">${t}</text>`;
// 물건 하나: (x, 바닥 y) 기준. pull이면 (dx, dy)만큼 끌려감
const item = (img, n, x, y, w, h, cls = '', dx = 0, dy = 0) =>
  `<g transform="translate(${x} ${y})"><g class="mi ${cls}" style="--dx:${dx}px;--dy:${dy}px"><image href="${img(n)}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/></g></g>`;
// 막대자석: 왼쪽 반 a극, 오른쪽 반 b극
const bar = (x, y, a, b) => `<g transform="translate(${x} ${y})">
  <rect x="-80" y="-24" width="80" height="48" rx="6" fill="${a === 'N' ? '#e24b4a' : '#3a7bd5'}" stroke="#1f2a5c" stroke-width="4"/>
  <rect x="0" y="-24" width="80" height="48" rx="6" fill="${b === 'N' ? '#e24b4a' : '#3a7bd5'}" stroke="#1f2a5c" stroke-width="4"/>
  <text x="-40" y="12" text-anchor="middle" class="pole">${a}</text><text x="40" y="12" text-anchor="middle" class="pole">${b}</text></g>`;

export const MAGNET_SCENES = [
  { // 1. 쇠는 착, 나머지는 그대로
    voice: 's2-learn1',
    text: '자석은 쇠를 좋아해. 못이랑 클립, 통조림 캔은 착 붙지만 연필, 고무공, 나무 열쇠는 안 붙어.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lm-iron">${room}
      <g transform="translate(400 150)"><image href="${img('glove')}" x="-55" y="-55" width="110" height="112"/></g>
      ${item(img, 'nail', 150, 380, 70, 60, 'pull p1', 215, -150)}${item(img, 'clip', 260, 380, 80, 50, 'pull p2', 120, -165)}${item(img, 'can-tin', 560, 380, 70, 70, 'pull p3', -130, -140)}
      ${item(img, 'pencil', 110, 380, 120, 40, 'stay')}${item(img, 'ball', 680, 380, 60, 60, 'stay')}${item(img, 'key-wood', 420, 380, 110, 50, 'stay')}
      ${tag(400, 260, '착! 착! 착!', 'd2', '#ffd23f')}
      ${label(400, 60, '쇠는 자석에 착!', '자석에 붙는 물체', 'd3', 270)}
    </svg>`,
  },
  { // 2. 반짝여도 쇠가 아니면 안 붙음
    voice: 's2-learn2',
    text: '동전이랑 알루미늄 캔, 금색 열쇠는 반짝이는 금속이지만 쇠가 아니라서 안 붙어.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lm-trick">${room}
      ${[170, 400, 630].map((x, k) => `<g transform="translate(${x} 175)"><g class="mi near${k}"><image href="${img('glove')}" x="-45" y="-45" width="90" height="92"/></g></g>`).join('')}
      ${item(img, 'coin', 170, 375, 80, 80, 'shake')}${item(img, 'can-alu', 400, 375, 60, 100, 'shake')}${item(img, 'key-gold', 630, 375, 130, 60, 'shake')}
      ${tag(170, 300, '?', 'd2', '#ffd23f')}${tag(400, 260, '?', 'd2', '#ffd23f')}${tag(630, 300, '?', 'd2', '#ffd23f')}
      ${label(400, 60, '반짝여도 쇠가 아니면 안 붙어요', '금속이지만 철이 아님', 'd3', 380)}
    </svg>`,
  },
  { // 3. N극 S극: 다른 극은 당기고 같은 극은 밀어냄
    voice: 's2-learn3',
    text: '자석에는 N극과 S극이 있어. 다른 극끼리는 끌어당기고, 같은 극끼리는 밀어내. 그래서 자석 발판이 붕 튀어 올랐지!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lm-poles">${room}
      <g transform="translate(0 150)">${bar(170, 0, 'S', 'N')}<g class="mi attract">${bar(390, 0, 'S', 'N')}</g></g>
      ${tag(300, 110, '당겨요! 착!', 'd1', '#3fb37f')}
      <g transform="translate(0 290)">${bar(170, 0, 'S', 'N')}<g class="mi repel">${bar(340, 0, 'N', 'S')}</g></g>
      ${tag(300, 250, '밀어내요!', 'd2', '#e24b4a')}
      <g transform="translate(640 380)"><g class="lead d3"><image href="${img('mag-pad')}" x="-80" y="-100" width="160" height="100"/></g></g>
      ${tag(640, 255, '그래서 붕!', 'd3', '#ffd23f')}
      ${label(400, 50, '같은 극은 밀고, 다른 극은 당겨요', 'N극과 S극', 'd3', 380)}
    </svg>`,
  },
];
