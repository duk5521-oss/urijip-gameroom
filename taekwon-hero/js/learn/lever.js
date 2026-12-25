// 지렛대 과학 카드 장면 3개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
import { cardBg, plank } from '../gates/scenery.js';
const GROUND = 372, BAR_Y = 268, L = 140, R = 660;
const label = (x, y, big, small, cls = '', w = 164) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text>
    <text y="19" text-anchor="middle" class="lbl-small">${small}</text>
  </g></g>`;
const base = img => cardBg(img, 1, 'trail', GROUND);
const fulcrum = (img, x) => `<image href="${img('g-wedge')}" x="${x - 58}" y="${BAR_Y + 2}" width="116" height="${GROUND - BAR_Y + 2}" preserveAspectRatio="none"/>`;
const beam = img => plank(img, L - 22, BAR_Y - 13, R - L + 44, 28);

export const LEVER_SCENES = [
  { // 1. 이름 알기
    voice: 's1-learn1',
    text: '지렛대는 막대랑 받침으로 무거운 걸 쉽게 드는 도구야.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ls-parts">${base(img)}
      ${fulcrum(img, 330)}${beam(img)}
      <image href="${img('rock')}" x="${L - 40}" y="${BAR_Y - 130}" width="150" height="130"/>
      <g transform="translate(${R + 50} 0) scale(-1 1)"><image href="${img('hero-stand')}" x="0" y="${BAR_Y - 170}" width="112" height="160"/></g>
      ${label(330, 408, '받침', '받침점', 'd1')}
      ${label(R - 10, 70, '누르는 곳', '힘점', 'd2')}
      ${label(L + 40, 70, '들리는 곳', '작용점', 'd3')}
      <path class="lead d2" d="M${R - 10} 102 V${BAR_Y - 175}" stroke="#1f2a5c" stroke-width="4" stroke-dasharray="8 8" fill="none"/>
      <path class="lead d3" d="M${L + 40} 102 V${BAR_Y - 135}" stroke="#1f2a5c" stroke-width="4" stroke-dasharray="8 8" fill="none"/>
    </svg>`,
  },
  { // 2. 받침이 가까우면 긴 쪽을 살짝 눌러도 번쩍
    voice: 's1-learn2',
    text: '받침을 바위 가까이 두면, 긴 쪽을 살짝만 눌러도 번쩍 들려!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ls-near">${base(img)}
      <g class="slide">${fulcrum(img, 244)}</g>
      <g class="tilt">
        ${beam(img)}
        <rect class="arm long" x="250" y="${BAR_Y - 13}" width="${R - 250}" height="26" rx="10" fill="#3fb37f" opacity=".85"/>
        <rect class="arm short" x="${L}" y="${BAR_Y - 13}" width="98" height="26" rx="10" fill="#ff8a3d" opacity=".9"/>
        <image href="${img('rock')}" x="${L - 40}" y="${BAR_Y - 130}" width="150" height="130"/>
      </g>
      <text class="arm-txt long" x="${(250 + R) / 2}" y="${BAR_Y + 60}" text-anchor="middle">길다!</text>
      <text class="arm-txt short" x="${L + 4}" y="${BAR_Y + 60}" text-anchor="middle">짧다</text>
      <g class="push"><path d="M${R - 20} 120 v70" stroke="#e24b4a" stroke-width="10" stroke-linecap="round"/><path d="M${R - 42} 172 l22 30 l22 -30" fill="#e24b4a"/></g>
      <text class="push" x="${R - 20}" y="104" text-anchor="middle">살짝 꾹</text>
      <g class="up"><path d="M${L + 35} 110 v-60" stroke="#3fb37f" stroke-width="10" stroke-linecap="round"/><path d="M${L + 13} 70 l22 -30 l22 30" fill="#3fb37f"/></g>
      <text class="up" x="${L + 120}" y="70" text-anchor="middle">번쩍!</text>
    </svg>`,
  },
  { // 3. 생활 속 지렛대: 시소. 아빠(무거움)가 받침 쪽으로 옮겨 앉으면 수평이 된다 (아빠 3배 무게 x 80 = 아이 1배 x 240)
    voice: 's1-learn3',
    text: '시소도 지렛대야. 아빠가 가운데 쪽에 앉으면 균형이 맞지?',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ls-seesaw">${base(img)}
      <image href="${img('g-wedge')}" x="342" y="302" width="116" height="72" preserveAspectRatio="none"/>
      <g class="plank">
        ${plank(img, 106, 286, 588, 28)}
        <g class="dad-move"><image href="${img('dad-sit')}" x="230" y="128" width="141" height="222"/></g>
        <image href="${img('hero-sit')}" x="568" y="196" width="111" height="143"/>
      </g>
      <circle cx="400" cy="300" r="10" fill="#ffd267" stroke="#1f2a5c" stroke-width="4"/>
      ${label(160, 60, '시소도 지렛대', '생활 속 지렛대', 'd1', 210)}
      <g transform="translate(470 120)"><g class="ok d3"><circle r="40" fill="#3fb37f" stroke="#fff" stroke-width="6"/><path d="M-18 0 l13 14 l24 -28" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>
      <text class="d3 bal" x="560" y="134">균형!</text>
    </svg>`,
  },
];
