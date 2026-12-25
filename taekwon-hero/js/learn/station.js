// 우주 정거장 과학 카드 장면 4개 (SVG 800x450). 가는 쪽은 늘 노랑 화살표, 지구가 당기는 쪽은 파랑 화살표
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text><text y="19" text-anchor="middle" class="lbl-small">${small}</text></g></g>`;
const stars = (n = 60, H = 450) => Array.from({ length: n }, (_, i) => `<circle cx="${Math.round((i * 0.6180339 % 1) * 800)}" cy="${Math.round((i * 0.7548777 % 1) * H)}" r="${1.2 + i % 3 * 0.8}" fill="#fff" opacity="${0.4 + (i % 5) * 0.12}"/>`).join('');
const space = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0726"/><stop offset=".65" stop-color="#251a63"/><stop offset="1" stop-color="#4a3a9c"/></linearGradient></defs><rect width="800" height="450" fill="url(#${id})"/>${stars()}`;
const an = (attr, vals, times, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
const move = (vals, times, dur, sp = '') => `<animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${sp ? `calcMode="spline" keySplines="${sp}"` : ''}/>`;
const E = '.4 0 .6 1', LIN = '0 0 1 1', STOP = '.1 .5 .3 1', GO = '#ffd84a', PULL = '#6fc3ff';
const arrow = (x, y, a, col, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 -62 L38 -18 H17 V44 H-17 V-18 H-38Z" fill="${col}" stroke="#1f2a5c" stroke-width="7" stroke-linejoin="round"/></g>`;
const say = (x, y, t, col = '#1f2a5c', s = 32) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${s}px;font-weight:900;fill:${col};paint-order:stroke;stroke:#fff;stroke-width:8px">${t}</text>`;
const dark = 'stroke="#1f1638" stroke-width="5" stroke-linejoin="round"';
// 작은 정거장(가운데 0,0)
const mini = `<g><path d="M-96 -12 h58 v24 h-58z M38 -12 h58 v24 h-58z" fill="#3f7fe0" ${dark}/><path d="M-77 -12 v24 M-57 -12 v24 M57 -12 v24 M77 -12 v24" stroke="#1f1638" stroke-width="3"/><path d="M-40 -20 Q0 -38 40 -20 L34 -32 Q0 -52 -34 -32Z" fill="#3a4a9a" ${dark}/><rect x="-40" y="-22" width="80" height="46" rx="20" fill="#c9b8f2" ${dark}/><path d="M-38 6 H38" stroke="#f0b63a" stroke-width="7"/><circle cx="-15" cy="-6" r="8" fill="#ffe9a0" stroke="#1f1638" stroke-width="3"/><circle cx="15" cy="-6" r="8" fill="#ffe9a0" stroke="#1f1638" stroke-width="3"/></g>`;
const earth = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 100})"><circle r="112" fill="#6fd0ff" opacity=".28"/><circle r="100" fill="#3f9df0" stroke="#1f1638" stroke-width="6"/><path d="M-62 -58 C-30 -86 8 -80 16 -58 C2 -40 -14 -44 -22 -22 C-44 -18 -40 6 -64 2 C-86 -14 -82 -40 -62 -58Z M28 -18 C54 -34 84 -20 88 6 C74 40 46 42 34 26 C22 14 10 -4 28 -18Z M-34 34 C-10 24 12 40 4 64 C-10 84 -40 78 -48 60Z" fill="#7fd06a" stroke="#2f8a4a" stroke-width="4"/><path d="M-84 20 Q-50 8 -18 18 M10 -84 Q40 -80 60 -66 M20 74 Q44 72 62 56" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/></g>`;

export const STATION_SCENES = [
  { // 1. 지구 둘레를 돌며 떨어지는 중
    voice: 's11-learn1', text: '정거장은 지구 둘레를 아주 빠르게 돌아. 옆으로 가면서, 지구 쪽으로 계속 떨어지는 거야.',
    svg: () => `<svg viewBox="0 0 800 450" class="ls">${space('st1')}${earth(400, 262, 78)}<circle cx="400" cy="262" r="152" fill="none" stroke="#ffe9a0" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round" opacity=".85"/>
      <g><animateTransform attributeName="transform" type="rotate" from="-46 400 262" to="314 400 262" dur="11s" repeatCount="indefinite"/><g transform="translate(400 110) scale(.92)">${mini}</g>${arrow(512, 112, 90, GO, 0.62)}${arrow(400, 164, 180, PULL, 0.42)}</g>
      ${arrow(96, 130, 90, GO, 0.55)}${say(202, 142, '옆으로 휙', '#1f2a5c', 28)}${arrow(96, 208, 180, PULL, 0.55)}${say(192, 218, '지구가 당겨', '#1f2a5c', 26)}
      ${label(400, 40, '돌면서 계속 떨어져', '궤도', 'd1', 290)}${label(650, 400, '떨어져도 안 부딪혀!', '옆으로 아주 빠르니까', 'd3', 270)}</svg>`,
  },
  { // 2. 모두 함께 떨어지니 둥둥
    voice: 's11-learn2', text: '정거장도, 나도, 물방울도 똑같이 함께 떨어져. 그래서 둥둥 떠 있는 거야!',
    svg: img => { const D = 5, fall = (x, y, s = 0.42) => `<g>${move('0 -4;0 8;0 -4', '0;.5;1', 1.2, `${E};${E}`)}${arrow(x, y, 180, PULL, s)}</g>`; return `<svg viewBox="0 0 800 450" class="ls">${space('st2')}
      <g stroke="#cfd8ff" stroke-width="5" stroke-linecap="round" opacity=".75">${Array.from({ length: 16 }, (_, i) => { const x = i % 2 ? 20 + (i * 37) % 110 : 670 + (i * 43) % 120; return `<path d="M${x} 0 v${40 + (i * 17) % 50}">${move('0 480;0 -100', '0;1', 0.9 + (i % 4) * 0.18)}</path>`; }).join('')}</g>
      <rect x="166" y="92" width="468" height="284" rx="54" fill="#e9e0ff" stroke="#1f1638" stroke-width="8"/><rect x="180" y="106" width="440" height="256" rx="42" fill="none" stroke="#f0b63a" stroke-width="8"/><circle cx="250" cy="180" r="34" fill="#251a63" stroke="#f0b63a" stroke-width="8"/><circle cx="550" cy="180" r="34" fill="#251a63" stroke="#f0b63a" stroke-width="8"/>
      <g>${move('0 6;0 -10;0 6', '0;.5;1', D, `${E};${E}`)}<image href="${img('hero-fly')}" x="298" y="150" width="204" height="134" preserveAspectRatio="xMidYMid meet"/></g>
      <g>${move('0 -6;8 8;0 -6', '0;.5;1', 4.2, `${E};${E}`)}<image href="${img('k-water')}" x="216" y="246" width="66" height="66"/></g><g>${move('0 6;-8 -8;0 6', '0;.5;1', 4.8, `${E};${E}`)}<g transform="rotate(-16 548 282)"><image href="${img('k-bowl')}" x="510" y="250" width="76" height="66"/></g></g>
      ${fall(118, 246, 0.8)}${fall(682, 246, 0.8)}${fall(400, 326)}${fall(312, 300)}${fall(478, 312)}
      ${label(400, 44, '다 함께 떨어져서 둥둥!', '무중량 상태', 'd1', 320)}${say(400, 426, '모두 똑같은 빠르기로', '#1f2a5c', 30)}</svg>`; },
  },
  { // 3. 땅에서는 쓸려서 멈추고, 우주에서는 계속
    voice: 's11-learn3', text: '땅에서 민 상자는 바닥에 쓸려서 금방 멈춰. 둥둥 뜬 상자는 쓸리지 않아서, 계속 가!',
    svg: img => { const D = 4.6; return `<svg viewBox="0 0 800 450" class="ls"><defs><clipPath id="st3a"><rect width="800" height="222"/></clipPath><clipPath id="st3b"><rect y="228" width="800" height="222"/></clipPath></defs><rect width="800" height="222" fill="#bfe6ff"/><rect y="166" width="800" height="60" fill="#8fd07a"/><path d="M0 166 H800" stroke="#3f8a4a" stroke-width="6"/>
      <g clip-path="url(#st3a)"><image href="${img('hero-push')}" x="40" y="52" width="106" height="116" preserveAspectRatio="xMidYMax meet"/><g>${move('0 0;0 0;150 0;150 0;0 0', '0;.1;.4;.98;1', D, `${LIN};${STOP};${LIN};${LIN}`)}<image href="${img('k-box')}" x="150" y="76" width="90" height="90"/></g>
        <g opacity="0">${an('opacity', '0;1;1;0;0', '0;.12;.34;.42;1', D)}<g>${move('0 0;0 0;150 0;150 0', '0;.1;.4;1', D, `${LIN};${STOP};${LIN}`)}<path d="M156 176 l-20 12 M172 180 l-14 16 M150 166 l-26 2" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/></g></g></g>
      <g clip-path="url(#st3b)"><rect y="228" width="800" height="222" fill="#1c1450"/>${stars(70)}<g>${move('0 -3;0 4;0 -3', '0;.5;1', 3)}<image href="${img('hero-push')}" x="40" y="290" width="106" height="116" preserveAspectRatio="xMidYMax meet"/></g>
        <path d="M250 352 H790" stroke="#ffe9a0" stroke-width="5" stroke-dasharray="3 16" stroke-linecap="round" opacity=".8"/><g>${move('0 0;0 0;680 0;680 0', '0;.1;.94;1', D)}<image href="${img('k-box')}" x="150" y="306" width="90" height="90"/></g></g>
      <path d="M0 225 H800" stroke="#1f2a5c" stroke-width="8"/>
      ${label(620, 70, '바닥에 쓸려서 멈춰', '마찰', 'd1', 262)}${say(468, 142, '땅', '#1f2a5c', 38)}${label(610, 416, '안 쓸리니까 계속 가!', '관성', 'd2', 268)}${say(212, 270, '우주', '#1f2a5c', 38)}</svg>`; },
  },
  { // 4. 멈추려면 반대로 밀기
    voice: 's11-learn4', text: '그래서 멈추고 싶으면, 가는 쪽의 반대로 밀어야 해. 우주선도 뒤로 칙! 다음은 달이야!',
    svg: img => { const D = 5.4, T = '0;.06;.5;.8;.97;1', X = '-60 0;-40 0;196 0;250 0;250 0;-60 0', on = (a, b) => an('opacity', '0;0;1;1;0;0', `0;${a};${a + 0.02};${b};${b + 0.02};1`, D); return `<svg viewBox="0 0 800 450" class="ls">${space('st4')}
      <g transform="translate(676 96)"><circle r="54" fill="#f6e9c4" stroke="#1f1638" stroke-width="5"/><circle cx="-16" cy="-14" r="12" fill="#dcc894"/><circle cx="20" cy="8" r="9" fill="#dcc894"/><circle cx="-8" cy="24" r="7" fill="#dcc894"/></g>
      <image href="${img('k-port')}" x="560" y="138" width="394" height="260"/>
      <g>${move(X, T, D, `${LIN};${LIN};${STOP};${LIN};${LIN}`)}<image href="${img('k-ship')}" x="76" y="164" width="248" height="137"/>
        <g opacity="0">${an('opacity', '1;1;0;0', '0;.07;.09;1', D)}<path d="M80 246 h-54 M80 230 l-40 -14 M80 262 l-40 14" stroke="#ffb43a" stroke-width="12" stroke-linecap="round"/></g>
        <g opacity="0">${on(0.5, 0.74)}<path d="M300 292 l44 14 M296 304 l34 28 M306 278 l48 -2" stroke="#8fe0ff" stroke-width="11" stroke-linecap="round"/>${arrow(200, 348, -90, PULL, 0.8)}</g></g>
      ${label(196, 48, '가는 쪽의 반대로 칙!', '속도 줄이기', 'd1', 288)}${say(210, 432, '뒤로 칙 해서 천천히', '#1f2a5c', 30)}${label(680, 410, '다음은 달!', '12번', 'd3', 170)}</svg>`; },
  },
];
