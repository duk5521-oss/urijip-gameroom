// 바람 과학 카드 장면 4개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text><text y="19" text-anchor="middle" class="lbl-small">${small}</text></g></g>`;
const sky = '<rect width="800" height="450" fill="#d9f0ff"/>';
// 공기 알갱이: 왼쪽에서 오른쪽으로 날아가 to까지 감. hit이면 부딪혀 튕겨 나옴
const air = (x0, x1, ys, hit, col = '#4aa8e0') => ys.map((y, i) => [0, 1, 2].map(k => `<circle cx="${x0}" cy="${y}" r="9" fill="${col}" stroke="#fff" stroke-width="3"><animate attributeName="cx" values="${hit ? `${x0};${x1};${x1 - 60}` : `${x0};${x1}`}" ${hit ? 'keyTimes="0;.75;1"' : ''} dur="1.5s" begin="${(-(k * 0.5) - i * 0.17).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.8;1" dur="1.5s" begin="${(-(k * 0.5) - i * 0.17).toFixed(2)}s" repeatCount="indefinite"/></circle>`).join('')).join('');
const arrow = (x, y, len, w, cls = '') => `<g class="${cls}"><path d="M${x} ${y} h${len}" stroke="#e24b4a" stroke-width="${w}" stroke-linecap="round"/><path d="M${x + len - w * .3} ${y - w * 1.5} l${w * 2} ${w * 1.5} l${-w * 2} ${w * 1.5} z" fill="#e24b4a"/></g>`;
const water = (y, col = '#1ca6f6') => `<path d="M-60 ${y} ${'q20 -14 40 0 t40 0 '.repeat(12)} V460 H-60 Z" fill="${col}"><animateTransform attributeName="transform" type="translate" values="0 0;-80 0" dur="3s" repeatCount="indefinite"/></path>`;
const boat = (img, sail) => `<image href="${img('w-boat')}" x="-112" y="-170" width="200" height="176"/>${sail}`;

export const WIND_SCENES = [
  { // 1. 공기 알갱이들이 날아와 돛에 부딪혀 배를 민다
    voice: 's6-learn1', text: '바람은 움직이는 공기야. 공기가 와서 부딪히면 밀어 줘.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lw-air">${sky}
      <g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;120 0" keyTimes="0;.3;1" dur="5s" fill="freeze"/>
        ${air(-260, 372, [196, 232, 268, 304], true)}
        <g transform="translate(400 372)">${boat(img, `<image href="${img('w-sail-big')}" x="-10" y="-162" width="104" height="128"/>`)}</g></g>
      ${water(362)}
      <g class="later">${arrow(640, 262, 90, 14)}</g>
      ${label(170, 70, '움직이는 공기', '바람', 'd1', 220)}${label(600, 130, '부딪히면 밀어', '미는 힘', 'd3', 220)}</svg>`,
  },
  { // 2. 넓은 천은 많이 막고, 그물은 공기가 빠져나간다
    voice: 's6-learn2', text: '넓은 천은 바람을 많이 막아서 세게 밀려. 구멍 난 그물은 바람이 쏙쏙 빠져나가.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lw-net">${sky}<path d="M400 20 V430" stroke="#1f2a5c" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>
      <g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;46 0" keyTimes="0;.25;1" dur="4s" fill="freeze"/>${air(10, 176, [150, 186, 222, 258], true)}<image href="${img('w-sail-big')}" x="186" y="120" width="130" height="166"/></g>
      ${air(420, 790, [150, 186, 222, 258], false)}<image href="${img('w-sail-net')}" x="524" y="116" width="200" height="164"/>
      ${arrow(110, 336, 170, 20, 'later')}${arrow(590, 336, 26, 9, 'later')}
      <text x="200" y="408" text-anchor="middle" class="tag ok-t d2">쭉!</text><text x="610" y="408" text-anchor="middle" class="tag no-t d3">쏙쏙</text>
      ${label(200, 62, '많이 막으면 세게', '바람의 힘(풍력)', 'd1', 250)}${label(610, 62, '구멍으로 빠져나가', '막는 넓이가 작아', 'd2', 260)}</svg>`,
  },
  { // 3. 풍차와 큰 바람개비(전기)
    voice: 's6-learn3', text: '풍차도 바람으로 빙글빙글 돌아. 큰 바람개비는 전기도 만들어!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lw-mill">${sky}<rect y="392" width="800" height="58" fill="#7cc46a"/>${air(-20, 820, [120, 170, 214], false, '#8fcdf0')}
      <image href="${img('w-mill')}" x="88" y="130" width="200" height="270"/>
      <g transform="translate(188 206)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite"/>${[0, 90, 180, 270].map(a => `<image href="${img('w-blade')}" x="-23" y="-142" width="46" height="142" transform="rotate(${a})"/>`).join('')}</g><circle r="13" fill="#f5b52e" stroke="#3a2208" stroke-width="4"/></g>
      <path d="M492 396 L499 172 h12 L518 396 z" fill="#fff" stroke="#1f2a5c" stroke-width="4" stroke-linejoin="round"/>
      <g transform="translate(505 168)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3.4s" repeatCount="indefinite"/>${[0, 120, 240].map(a => `<path d="M-7 0 Q-15 -52 0 -128 Q11 -52 7 0 z" fill="#fff" stroke="#1f2a5c" stroke-width="4" stroke-linejoin="round" transform="rotate(${a})"/>`).join('')}</g><circle r="11" fill="#e24b4a" stroke="#1f2a5c" stroke-width="4"/></g>
      <path d="M518 388 C580 424 620 424 672 372" fill="none" stroke="#1f2a5c" stroke-width="6"/><path d="M518 388 C580 424 620 424 672 372" fill="none" stroke="#ffd84a" stroke-width="6" stroke-dasharray="8 22" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="30;0" dur=".5s" repeatCount="indefinite"/></path>
      <g transform="translate(690 326)"><circle class="shine" r="66" fill="#ffe680" opacity=".6"/><circle r="36" fill="#fff3b0" stroke="#1f2a5c" stroke-width="5"/><path d="M-12 8 l8 -20 l6 14 l8 -14" fill="none" stroke="#f0a51e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="-15" y="33" width="30" height="20" rx="5" fill="#8c99a8" stroke="#1f2a5c" stroke-width="4"/></g>
      ${label(330, 58, '바람이 빙글', '풍차', 'd1', 180)}${label(672, 58, '전기도 만들어!', '풍력 발전', 'd3', 220)}</svg>`,
  },
  { // 4. 우주에는 공기가 없다: 돛이 축 늘어지고 배는 그대로 → 다음 이야기의 궁금증
    voice: 's6-learn4', text: '그런데 우주에는 공기가 없어서 바람이 안 불어. 그럼 우주에서는 어떻게 날아갈까?',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lw-space"><rect width="800" height="450" fill="#141a44"/>
      ${Array.from({ length: 46 }, (_, i) => `<circle cx="${Math.round((i * 0.6180339 % 1) * 800)}" cy="${Math.round((i * 0.7548777 * 1.37 + i * i * 0.013) % 1 * 450)}" r="${1.5 + i % 3}" fill="#fff" opacity="${0.4 + (i % 5) * 0.12}"/>`).join('')}
      <circle cx="90" cy="450" r="150" fill="#3f9fd8"/><path d="M-20 372 q50 -50 96 -20 q30 34 84 16 q30 30 0 60 h-180 z" fill="#7cc46a"/><circle cx="90" cy="450" r="158" fill="none" stroke="#bfe6ff" stroke-width="8" opacity=".55"/>
      <g transform="translate(410 330)"><g class="drift">${boat(img, `<image href="${img('w-sail-flat')}" x="-44" y="-162" width="64" height="124" preserveAspectRatio="none"/>`)}</g></g>
      <circle cx="690" cy="92" r="40" fill="#fff3c0"/><circle cx="676" cy="82" r="8" fill="#e8d28c"/><circle cx="702" cy="104" r="11" fill="#e8d28c"/>
      <text x="590" y="300" class="huge">?</text>
      ${label(214, 70, '공기가 없어', '우주', 'd1', 190)}${label(620, 392, '바람도 안 불어', '바람 돛은 못 써', 'd2', 220)}</svg>`,
  },
];
