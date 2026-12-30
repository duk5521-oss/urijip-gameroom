// 로켓 과학 카드 장면 4개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게. 뿜는 쪽은 파랑·빨강, 가는 쪽은 늘 노랑 화살표
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text><text y="19" text-anchor="middle" class="lbl-small">${small}</text></g></g>`;
const stars = (n = 40, H = 300) => Array.from({ length: n }, (_, i) => `<circle cx="${Math.round((i * 0.6180339 % 1) * 800)}" cy="${Math.round((i * 0.7548777 % 1) * H)}" r="${1.2 + i % 3 * 0.8}" fill="#fff" opacity="${0.4 + (i % 5) * 0.12}"/>`).join('');
const sky = (id, a, b, c) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="800" height="450" fill="url(#${id})"/>`;
const an = (attr, vals, times, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
const move = (vals, times, dur, sp = '') => `<animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${sp ? `calcMode="spline" keySplines="${sp}"` : ''}/>`;
const E = '.4 0 .6 1', OUT = '.1 .6 .3 1', LIN = '0 0 1 1';
// 화살표: a는 위에서 시계 방향으로 도는 각도
const arrow = (x, y, a, col, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 -62 L38 -18 H17 V44 H-17 V-18 H-38Z" fill="${col}" stroke="#1f2a5c" stroke-width="7" stroke-linejoin="round"/></g>`;
const say = (x, y, t, col = '#1f2a5c', s = 34) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${s}px;font-weight:900;fill:${col};paint-order:stroke;stroke:#fff;stroke-width:8px">${t}</text>`;
const GO = '#ffd84a', AIR = '#8fd8ff', WATER = '#3fa9f5', FIRE = '#ff7a3d';

export const ROCKET_SCENES = [
  { // 1. 풍선: 바람은 뒤로, 풍선은 앞으로
    voice: 's10-learn1', text: '풍선을 놓으면, 바람은 뒤로 슉! 풍선은 앞으로 슝! 뿜는 쪽의 반대쪽으로 가.',
    svg: () => { const D = 4.4, on = '0;0;1;1;0;0', tt = '0;.24;.28;.8;.86;1'; return `<svg viewBox="0 0 800 450" class="ls">${sky('r1', '#8fd4ff', '#c9ecff', '#fff3d6')}<path d="M0 392 Q200 366 400 388 T800 380 V450 H0z" fill="#8fd07a"/><path d="M0 392 Q200 366 400 388 T800 380" fill="none" stroke="#3f8a4a" stroke-width="5"/>
      <g fill="#fff" opacity=".9"><ellipse cx="120" cy="96" rx="70" ry="22"/><ellipse cx="650" cy="150" rx="84" ry="24"/></g>
      <g>${move('0 0;0 0;230 -22;250 -20;0 0', '0;.24;.78;.88;1', D, `${LIN};${OUT};${LIN};${E}`)}
        <g opacity="0">${an('opacity', on, tt, D)}${[0, 1, 2, 3, 4].map(i => `<path d="M0 0 h-62" stroke="${i % 2 ? '#fff' : AIR}" stroke-width="${15 - i * 1.4}" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="176 ${236 + (i - 2) * 4};${50 - i * 7} ${236 + (i - 2) * 25}" dur=".5s" begin="${-i * 0.1}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur=".5s" begin="${-i * 0.1}s" repeatCount="indefinite"/></path>`).join('')}</g>
        <path d="M196 236 L170 218 V254 Z" fill="#c22f3d" stroke="#1f2a5c" stroke-width="6" stroke-linejoin="round"/>
        <g><animateTransform attributeName="transform" type="scale" values="1;1;.78;.74;1" keyTimes="0;.24;.8;.88;1" dur="${D}s" repeatCount="indefinite"/><path d="M194 236 C214 178 268 152 322 156 C382 160 414 196 414 236 C414 276 382 312 322 316 C268 320 214 294 194 236Z" fill="#f2505d" stroke="#1f2a5c" stroke-width="7"/><path d="M300 178 C340 176 374 190 386 214" fill="none" stroke="#ffb9bf" stroke-width="13" stroke-linecap="round"/></g></g>
      ${arrow(170, 356, -90, AIR, 0.85)}${say(170, 420, '바람은 뒤로')}${arrow(600, 356, 90, GO, 0.85)}${say(600, 420, '풍선은 앞으로')}
      ${label(400, 52, '뿜는 쪽의 반대쪽으로!', '작용과 반작용', 'd1', 300)}</svg>`; },
  },
  { // 2. 물로켓
    voice: 's10-learn2', text: '물로켓도 똑같아. 물을 아래로 세게 밀어내면, 물도 로켓을 위로 밀어 줘.',
    svg: img => { const D = 4, tt = '0;.22;.26;.72;.78;1'; return `<svg viewBox="0 0 800 450" class="ls">${sky('r2', '#6fbcf5', '#bfe6ff', '#fff0cf')}<path d="M0 404 H800 V450 H0z" fill="#8fd07a"/><path d="M0 404 H800" stroke="#3f8a4a" stroke-width="6"/>
      <ellipse cx="400" cy="412" rx="110" ry="14" fill="#5fb7ea" opacity=".8"/><path d="M340 404 L372 342 M460 404 L428 342" stroke="#1f2a5c" stroke-width="13" stroke-linecap="round"/><path d="M340 404 L372 342 M460 404 L428 342" stroke="#c98a4a" stroke-width="6" stroke-linecap="round"/>
      <g>${move('0 0;0 0;0 -104;0 -112;0 0', '0;.22;.7;.84;1', D, `${LIN};${OUT};${LIN};${E}`)}
        <g opacity="0">${an('opacity', '0;0;1;1;0;0', tt, D)}<path d="M388 342 Q372 420 352 474 H448 Q428 420 412 342Z" fill="${WATER}" opacity=".75"/><path d="M394 342 Q388 410 380 474 H420 Q412 410 406 342Z" fill="#e9f8ff"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<image href="${img('r-drop')}" width="22" height="34" x="-11" y="-17"><animateTransform attributeName="transform" type="translate" values="400 350;${400 + (i - 3.5) * 24} ${470 + (i % 3) * 14}" dur=".55s" begin="${-i * 0.07}s" repeatCount="indefinite"/></image>`).join('')}</g>
        <path d="M360 306 L330 346 L366 336Z M440 306 L470 346 L434 336Z" fill="#e24b4a" stroke="#1f2a5c" stroke-width="6" stroke-linejoin="round"/>
        <clipPath id="r2b"><path d="M400 128 C430 152 444 182 444 216 V304 C444 326 424 334 414 344 H386 C376 334 356 326 356 304 V216 C356 182 370 152 400 128Z"/></clipPath><g clip-path="url(#r2b)"><rect x="350" y="120" width="100" height="230" fill="#e4f6ff"/><rect x="350" width="100" height="240" fill="${WATER}" y="236">${an('y', '236;236;334;334;236', '0;.24;.7;.9;1', D)}</rect><path d="M372 190 V300" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/></g>
        <path d="M400 128 C430 152 444 182 444 216 V304 C444 326 424 334 414 344 H386 C376 334 356 326 356 304 V216 C356 182 370 152 400 128Z" fill="none" stroke="#1f2a5c" stroke-width="7"/><path d="M400 122 C418 138 430 154 437 174 H363 C370 154 382 138 400 122Z" fill="#e24b4a" stroke="#1f2a5c" stroke-width="6"/></g>
      ${arrow(226, 214, 0, GO, 1.05)}${say(226, 300, '로켓은 위로')}${arrow(574, 306, 180, WATER, 1.05)}${say(574, 226, '물은 아래로')}
      ${label(156, 60, '물로 솟는 로켓', '물로켓', 'd1', 230)}<image href="${img('hero-cheer')}" x="652" y="286" width="126" height="126" preserveAspectRatio="xMidYMax meet"/></svg>`; },
  },
  { // 3. 스케이트 신고 벽 밀기
    voice: 's10-learn3', text: '스케이트를 신고 벽을 밀어 봐. 내가 벽을 밀면, 벽도 나를 밀어서 뒤로 가!',
    svg: img => { const D = 3.8; return `<svg viewBox="0 0 800 450" class="ls">${sky('r3', '#d9e6ff', '#eef4ff', '#fff6e2')}<path d="M0 372 H800 V450 H0z" fill="#b9dcf2"/><path d="M0 372 H800" stroke="#1f2a5c" stroke-width="6"/><path d="M60 402 H220 M300 424 H470 M80 432 H150" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
      <g stroke="#1f2a5c" stroke-width="5">${[0, 1, 2, 3, 4, 5].map(r => [0, 1, 2].map(c => `<rect x="${620 + c * 66 - (r % 2) * 33}" y="${90 + r * 47}" width="66" height="47" fill="${(r + c) % 2 ? '#d98a5e' : '#c97648'}"/>`).join('')).join('')}</g><path d="M620 88 V372" stroke="#1f2a5c" stroke-width="7"/><rect x="752" y="60" width="60" height="320" fill="#c97648"/>
      <g>${move('0 0;0 0;10 0;-270 0;-286 0;0 0', '0;.14;.24;.72;.84;1', D, `${LIN};${E};${OUT};${LIN};${E}`)}<image href="${img('hero-cart')}" x="376" y="164" width="262" height="211" preserveAspectRatio="xMidYMax meet"/></g>
      <g opacity="0">${an('opacity', '0;0;1;1;0;0', '0;.18;.22;.5;.56;1', D)}<path d="M604 226 l-22 -22 M600 252 h-32 M604 278 l-22 22" stroke="#ff8a3d" stroke-width="9" stroke-linecap="round"/></g>
      ${arrow(556, 128, 90, FIRE, 0.8)}${say(470, 140, '내가 벽을', '#1f2a5c', 30)}${arrow(150, 128, -90, GO, 0.8)}${say(262, 140, '나는 뒤로!', '#1f2a5c', 30)}
      ${label(400, 50, '밀면, 나도 밀려!', '작용과 반작용', 'd1', 250)}</svg>`; },
  },
  { // 4. 진짜 로켓 → 다음 모험은 우주
    voice: 's10-learn4', text: '진짜 로켓은 뜨거운 가스를 아래로 세게 뿜어서 우주까지 가. 다음 모험은, 우주야!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls">${sky('r4', '#0b0726', '#2a1a62', '#8a57a8')}${stars()}<image href="${img('r-isles')}" x="0" y="330" width="800" height="126" preserveAspectRatio="none" opacity=".8"/>
      <g transform="translate(652 118)"><path d="M-72 20 A76 20 -20 0 1 70 -26" fill="none" stroke="#ffe2a6" stroke-width="10"/><circle r="42" fill="#f2a873" stroke="#1f1638" stroke-width="5"/><path d="M-26 -20 Q0 -34 24 -24 M-36 6 Q-6 -8 30 4" fill="none" stroke="#ffe0b0" stroke-width="6" stroke-linecap="round"/><path d="M-72 20 C-46 42 58 4 70 -26" fill="none" stroke="#ffe2a6" stroke-width="10" stroke-linecap="round"/></g>
      <g transform="translate(152 196)"><circle r="24" fill="#8fd0ff" stroke="#1f1638" stroke-width="5"/><path d="M-16 -4 Q-4 -12 6 -6 T18 -2" fill="none" stroke="#e9f8ff" stroke-width="5" stroke-linecap="round"/></g>
      ${[0, 1, 2, 3].map(i => `<image href="${img('r-puff')}" width="70" height="70" x="-35" y="-35" opacity="0"><animateTransform attributeName="transform" type="translate" values="400 372;${330 + i * 48} 440" dur="1.3s" begin="${-i * 0.33}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="1.3s" begin="${-i * 0.33}s" repeatCount="indefinite"/></image>`).join('')}
      <g>${move('0 6;0 -10;0 6', '0;.5;1', 2.6, `${E};${E}`)}${[['#ff5a2a', 34, 104], ['#ffab2e', 23, 76], ['#fff3b8', 12, 46]].map(([c, w, L], i) => `<path fill="${c}" ${i ? '' : 'stroke="#1f1638" stroke-width="5"'}><animate attributeName="d" values="${[0, 9, -8, 0].map(k => `M${400 - w * 0.6} 316 C${400 - w * 1.4} ${316 + L * 0.35} ${400 - w * 0.7 + k} ${316 + L * 0.65} ${400 + k} ${316 + L - Math.abs(k)} C${400 + w * 0.7 + k} ${316 + L * 0.65} ${400 + w * 1.4} ${316 + L * 0.35} ${400 + w * 0.6} 316Z`).join(';')}" dur=".32s" repeatCount="indefinite"/></path>`).join('')}<image href="${img('r-rocket')}" x="316" y="60" width="168" height="266"/></g>
      ${arrow(236, 216, 0, GO, 0.9)}${say(226, 292, '로켓은 위로', '#1f2a5c', 30)}${arrow(546, 318, 180, FIRE, 0.9)}${say(612, 268, '가스는 아래로', '#1f2a5c', 30)}
      ${label(164, 58, '진짜 로켓도 똑같아', '로켓 엔진', 'd1', 260)}${label(646, 408, '다음 모험은 우주!', '11번 섬부터', 'd3', 240)}</svg>`,
  },
];
