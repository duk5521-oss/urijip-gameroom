// 도르래 과학 카드 장면 3개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
// 움직이는 것은 바깥 <g transform>로 자리를 잡고, 안쪽 <g class>에만 CSS 애니메이션을 건다.
// 줄은 세로 막대로 그리고, 위쪽을 고정한 채 길이(scaleY)만 바꿔서 짐이 올라간 만큼 줄어든 것처럼 보이게 한다.
const label = (x, y, big, small, cls = '', w = 210) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text>
    <text y="19" text-anchor="middle" class="lbl-small">${small}</text>
  </g></g>`;
const sky = `<rect width="800" height="450" fill="#d9f0ff"/><rect y="400" width="800" height="50" fill="#7cc46a"/>`;
const beamTop = (x0, x1) => `<rect x="${x0}" y="44" width="${x1 - x0}" height="20" rx="4" fill="#9c6a3a" stroke="#3a2410" stroke-width="4"/>`;
// 세로 줄: (x, y0)에서 아래로 len. cls가 있으면 위를 고정하고 길이가 바뀜
const rope = (x, y0, len, cls = '') => `<g transform="translate(${x} ${y0})"><g class="rp ${cls}"><rect x="-4" y="0" width="8" height="${len}" rx="3" fill="#d9a35b" stroke="#3a2410" stroke-width="2.5"/></g></g>`;
const wheel = (img, name, x, y, w = 70) => `<image href="${img(name)}" x="${x - w / 2}" y="${y - w * 0.82}" width="${w}" height="${w * 1.2}"/>`;
const tag = (x, y, t, cls = '', color = '#1f2a5c') => `<text x="${x}" y="${y}" text-anchor="middle" class="ptag ${cls}" fill="${color}">${t}</text>`;
const arrow = (x, y, len, up, color, cls = '') => up
  ? `<g class="${cls}"><path d="M${x} ${y} v${-len}" stroke="${color}" stroke-width="10" stroke-linecap="round"/><path d="M${x - 16} ${y - len + 6} l16 -20 l16 20" fill="${color}"/></g>`
  : `<g class="${cls}"><path d="M${x} ${y} v${len}" stroke="${color}" stroke-width="10" stroke-linecap="round"/><path d="M${x - 16} ${y + len - 6} l16 20 l16 -20" fill="${color}"/></g>`;
const hero = img => `<image href="${img('hero-stand')}" x="455" y="250" width="92" height="150"/>`;

export const PULLEY_SCENES = [
  { // 1. 고정도르래: 아래로 당기면 짐이 위로. 방향만 바뀌고 힘은 그대로
    voice: 's3-learn1',
    text: '고정도르래는 줄을 아래로 당기면 짐이 위로 올라가. 방향을 바꿔 주지만, 힘은 그대로야.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lp-fix">${sky}${beamTop(250, 560)}
      ${rope(370, 100, 190, 'shrink1')}
      ${rope(430, 100, 200)}
      <g transform="translate(430 300)"><g class="rp tail1"><rect x="-4" y="0" width="8" height="90" rx="3" fill="#d9a35b" stroke="#3a2410" stroke-width="2.5"/></g></g>
      <g transform="translate(370 290)"><g class="load1"><image href="${img('sandbag')}" x="-52" y="-6" width="104" height="120"/></g></g>
      ${wheel(img, 'pulley-fixed', 400, 100, 78)}
      ${hero(img)}
      ${arrow(560, 290, 80, false, '#e24b4a', 'a-down')}${arrow(250, 380, 80, true, '#3fb37f', 'a-up')}
      ${tag(560, 405, '당기면', 'd1', '#e24b4a')}${tag(250, 275, '올라가!', 'd2', '#1f8a5a')}
      ${tag(300, 420, '무게 10', 'd2')}${tag(610, 250, '힘 10', 'd3')}
      ${label(660, 100, '방향을 바꿔 줘', '고정도르래', 'd3')}
    </svg>`,
  },
  { // 2. 움직도르래: 두 줄이 나눠 들어서 힘이 반
    voice: 's3-learn2',
    text: '움직도르래를 걸면 두 줄이 짐을 나눠 들어서, 당기는 힘이 절반이 돼!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lp-move">${sky}${beamTop(250, 560)}
      <circle cx="314" cy="70" r="9" fill="none" stroke="#5b5d6b" stroke-width="5"/>
      <g class="glow">${rope(314, 74, 176, 'shrinkA')}${rope(366, 100, 150, 'shrinkB')}</g>
      ${rope(418, 100, 200)}
      <g transform="translate(418 300)"><g class="rp tail2"><rect x="-4" y="0" width="8" height="100" rx="3" fill="#d9a35b" stroke="#3a2410" stroke-width="2.5"/></g></g>
      <g transform="translate(340 250)"><g class="load2">
        <image href="${img('pulley-move')}" x="-30" y="-14" width="60" height="81"/>
        <image href="${img('sandbag')}" x="-48" y="62" width="96" height="110"/>
      </g></g>
      ${wheel(img, 'pulley-fixed', 392, 100, 70)}
      <image href="${img('hero-stand')}" x="440" y="250" width="92" height="150"/>
      ${tag(285, 190, '5', 'd1 big', '#2f7be0')}${tag(392, 205, '5', 'd1 big', '#2f7be0')}
      ${tag(340, 440, '무게 10', 'd2')}${tag(590, 250, '힘 5', 'd3', '#1f8a5a')}
      ${label(655, 100, '두 줄이 나눠 들어', '움직도르래', 'd2', 240)}
    </svg>`,
  },
  { // 3. 대신 줄은 두 배로: 짐 1칸 올리려면 줄 2칸. 국기 게양대, 크레인
    voice: 's3-learn3',
    text: '대신 줄은 두 배로 길게 당겨야 해. 국기 게양대랑 공사장 크레인도 도르래를 써!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lp-len">${sky}${beamTop(250, 470)}
      <circle cx="314" cy="70" r="9" fill="none" stroke="#5b5d6b" stroke-width="5"/>
      ${rope(314, 74, 176, 'shrinkA')}${rope(366, 100, 150, 'shrinkB')}
      ${rope(418, 100, 200)}
      <g transform="translate(418 300)"><g class="rp tail2"><rect x="-4" y="0" width="8" height="100" rx="3" fill="#d9a35b" stroke="#3a2410" stroke-width="2.5"/></g></g>
      <g transform="translate(340 250)"><g class="load2">
        <image href="${img('pulley-move')}" x="-30" y="-14" width="60" height="81"/>
        <image href="${img('sandbag')}" x="-48" y="62" width="96" height="110"/>
      </g></g>
      ${wheel(img, 'pulley-fixed', 392, 100, 70)}
      <g transform="translate(262 300)"><g class="bar1"><rect x="-10" y="-50" width="20" height="50" rx="6" fill="#3fb37f" stroke="#1f2a5c" stroke-width="3"/></g></g>
      <g transform="translate(450 300)"><g class="bar2"><rect x="-10" y="0" width="20" height="100" rx="6" fill="#e24b4a" stroke="#1f2a5c" stroke-width="3"/></g></g>
      ${tag(232, 236, '짐 1칸', 'd2', '#1f8a5a')}${tag(500, 420, '줄 2칸', 'd2', '#d23b3b')}
      <g class="icons">
        <g transform="translate(600 130)"><rect x="-4" y="0" width="8" height="270" fill="#8c99a8" stroke="#1f2a5c" stroke-width="3"/><circle cx="0" cy="0" r="9" fill="#ffd23f" stroke="#1f2a5c" stroke-width="3"/>
          <g class="flag"><path d="M4 18 h70 v46 h-70 z" fill="#fff" stroke="#1f2a5c" stroke-width="3"/>
            <path d="M27 41 a12 12 0 0 1 24 0 a6 6 0 0 1 -12 0 a6 6 0 0 0 -12 0 z" fill="#d23b3b"/><path d="M27 41 a12 12 0 0 0 24 0 a6 6 0 0 0 -12 0 a6 6 0 0 1 -12 0 z" fill="#2f5fc4"/>
            <g stroke="#1f2a5c" stroke-width="2.5"><path d="M12 25 l8 6 M10 28 l8 6 M8 31 l8 6"/><path d="M58 31 l8 -6 M60 34 l8 -6 M62 37 l8 -6"/><path d="M12 57 l8 -6 M10 54 l8 -6 M8 51 l8 -6"/><path d="M58 51 l8 6 M60 48 l8 6 M62 45 l8 6"/></g></g>
          <text x="0" y="300" text-anchor="middle" class="ptag small">국기 게양대</text></g>
        <g transform="translate(720 130)"><path d="M-6 270 V0 M-6 0 H60 M-6 30 L30 0" stroke="#f0a020" stroke-width="10" fill="none" stroke-linecap="round"/>
          <path d="M50 0 v120" stroke="#3a2410" stroke-width="4"/><rect x="38" y="120" width="24" height="22" fill="#8c99a8" stroke="#1f2a5c" stroke-width="3"/>
          <text x="10" y="300" text-anchor="middle" class="ptag small">크레인</text></g>
      </g>
      ${label(140, 110, '대신 줄은 두 배', '당기는 길이 2배', 'd1', 230)}
    </svg>`,
  },
];
