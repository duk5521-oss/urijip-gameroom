// 빛 반사 과학 카드 장면 3개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
// 빛줄기는 stroke-dasharray로 그려지듯 뻗게 한다(pathLength=1).
const label = (x, y, big, small, cls = '', w = 220) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text>
    <text y="19" text-anchor="middle" class="lbl-small">${small}</text>
  </g></g>`;
const cave = `<rect width="800" height="450" fill="#2a2450"/><rect y="390" width="800" height="60" fill="#3d365e"/><rect y="390" width="800" height="8" fill="#8f88c4"/>`;
// 빛줄기: 겉 빛 + 속 심. cls로 언제 뻗을지 정함
const ray = (d, cls) => `<g class="ray ${cls}"><path d="${d}" pathLength="1" fill="none" stroke="#fff59d" stroke-opacity=".35" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const tag = (x, y, t, cls = '', color = '#1f2a5c') => `<text x="${x}" y="${y}" text-anchor="middle" class="ptag ${cls}" fill="${color}">${t}</text>`;

export const LIGHT_SCENES = [
  { // 1. 빛은 곧게 나아감
    voice: 's4-learn1',
    text: '빛은 휘지 않고 앞으로 곧게 쭉 나아가.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ll-straight">${cave}
      <image href="${img('lantern')}" x="60" y="230" width="70" height="124"/>
      ${ray('M130 290 H700', 'r1')}
      <rect x="700" y="120" width="40" height="270" rx="6" fill="#544b7d" stroke="#1d1933" stroke-width="4"/>
      <g class="lead d2"><path d="M560 250 l40 40 l-40 40" fill="none" stroke="#ffd23f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>
      ${tag(415, 250, '쭉 곧게!', 'd2', '#ffd23f')}
      <image href="${img('hero-stand')}" x="250" y="300" width="56" height="92"/>
      ${label(400, 90, '곧게 나아가요', '빛의 직진', 'd3')}
    </svg>`,
  },
  { // 2. 거울에서 같은 각도로 튕김
    voice: 's4-learn2',
    text: '거울에 부딪힌 빛은 들어온 만큼 같은 각도로 튕겨 나가. 이걸 빛의 반사라고 해.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ll-reflect">${cave}
      <image href="${img('lantern')}" x="90" y="70" width="60" height="106"/>
      <rect x="250" y="352" width="300" height="20" rx="8" fill="#9fe3ff" stroke="#1f2a5c" stroke-width="4"/><rect x="250" y="368" width="300" height="10" rx="4" fill="#b07c4a" stroke="#1f2a5c" stroke-width="3"/>
      <path d="M400 350 V150" stroke="#fff" stroke-width="3" stroke-dasharray="10 8" class="d2 fade"/>
      ${ray('M150 140 L400 350', 'r1')}${ray('M400 350 L650 140', 'r2')}
      <g class="lead d3"><path d="M400 290 A60 60 0 0 0 354 311" fill="none" stroke="#3fb37f" stroke-width="7"/><path d="M400 290 A60 60 0 0 1 446 311" fill="none" stroke="#3fb37f" stroke-width="7"/></g>
      ${tag(318, 262, '같아!', 'd3', '#3fb37f')}${tag(482, 262, '같아!', 'd3', '#3fb37f')}
      <image href="${img('gem')}" x="640" y="90" width="64" height="68"/>
      ${label(400, 70, '같은 각도로 튕겨요', '빛의 반사', 'd3', 260)}
    </svg>`,
  },
  { // 3. 잠망경, 자동차 거울
    voice: 's4-learn3',
    text: '잠망경이랑 자동차 거울도 반사를 써. 담 너머랑 뒤쪽을 볼 수 있지!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ll-scope">${cave}
      <rect x="300" y="200" width="60" height="190" fill="#8f6a4a" stroke="#3a2410" stroke-width="4"/>
      ${[0, 1, 2, 3].map(k => `<path d="M300 ${238 + k * 38} h60" stroke="#3a2410" stroke-width="3"/>`).join('')}
      <rect x="190" y="104" width="60" height="272" rx="8" fill="#4f9be8" stroke="#1f2a5c" stroke-width="5"/>
      <rect x="244" y="118" width="12" height="44" fill="#1d1933"/><rect x="184" y="318" width="12" height="44" fill="#1d1933"/>
      <path d="M198 162 l44 -44" stroke="#bfefff" stroke-width="9" stroke-linecap="round"/><path d="M198 362 l44 -44" stroke="#bfefff" stroke-width="9" stroke-linecap="round"/>
      <image href="${img('bat')}" x="470" y="100" width="80" height="56"/>
      ${ray('M470 140 L220 140 L220 340 L150 340', 'r1')}
      <image href="${img('hero-stand')}" x="70" y="290" width="62" height="102"/>
      ${tag(510, 200, '담 너머', 'd2', '#ffd23f')}
      <g transform="translate(660 300)"><g class="lead d3"><rect x="-70" y="-30" width="140" height="70" rx="22" fill="#e24b4a" stroke="#1f2a5c" stroke-width="4"/>
        <circle cx="-38" cy="44" r="16" fill="#1f2a5c"/><circle cx="38" cy="44" r="16" fill="#1f2a5c"/>
        <path d="M-60 -30 l20 -36 h56 l24 36" fill="#ffb4b4" stroke="#1f2a5c" stroke-width="4"/>
        <ellipse cx="-86" cy="-24" rx="18" ry="12" fill="#9fe3ff" stroke="#1f2a5c" stroke-width="4"/>
        <text x="0" y="86" text-anchor="middle" class="ptag small">자동차 거울</text></g></g>
      ${label(400, 70, '거울로 담 너머를 봐요', '잠망경', 'd3', 270)}
    </svg>`,
  },
];
