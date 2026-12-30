// 더운 공기 과학 카드 장면 4개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text><text y="19" text-anchor="middle" class="lbl-small">${small}</text></g></g>`;
const G = 0.4;
const bg = (img, y) => `<defs><linearGradient id="lfsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b8"/><stop offset="1" stop-color="#fff3dc"/></linearGradient><pattern id="lfgr" patternUnits="userSpaceOnUse" x="0" y="${y - 55 * G}" width="${768 * G}" height="${519 * G}"><image href="${img('v-ground')}" width="${768 * G}" height="${519 * G}" preserveAspectRatio="none"/></pattern></defs>
  <rect width="800" height="450" fill="url(#lfsky)"/><image href="${img('v-isles')}" x="0" y="${y - 190}" width="800" height="192" preserveAspectRatio="none" opacity=".3"/><rect y="${y - 55 * G}" width="800" height="${460 - y + 55 * G}" fill="url(#lfgr)"/>`;
const an = (attr, vals, times, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
const mv = (vals, times, dur) => `<animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${times.split(';').slice(1).map(() => '.4 0 .6 1').join(';')}"/>`;
const up = (x, y, len, w, col = '#e24b4a') => `<path d="M${x} ${y} v${-len}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x - w * 1.5} ${y - len + w * .3} l${w * 1.5} ${-w * 2} l${w * 1.5} ${w * 2} z" fill="${col}"/>`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g><animateTransform attributeName="transform" type="scale" values="1 1;1.08 1.18;.95 .96;1 1" dur=".5s" repeatCount="indefinite"/><path d="M0 -46 C10 -24 24 -16 22 4 A22 18 0 0 1 -22 4 C-22 -8 -12 -12 -10 -24 C-4 -20 -2 -14 -2 -10 C2 -20 3 -32 0 -46Z" fill="#ff7a1f" stroke="#a52a08" stroke-width="4" stroke-linejoin="round"/><path d="M0 -20 C4 -10 11 -6 10 4 A10 9 0 0 1 -10 4 C-10 -4 -2 -6 0 -20Z" fill="#fff0a0"/></g></g>`;
// 상자 안 공기 알갱이: 차면 옹기종기 천천히, 더우면 멀리멀리 빠르게
const air = (n, w, h, col, dur, seed = 0) => Array.from({ length: n }, (_, i) => { const p = k => [((i * 0.618 + k * 0.37 + seed) % 1 - 0.5) * w, ((i * 0.7549 + k * 0.53 + seed) % 1 - 0.5) * h], a = [0, 1, 2, 0].map(p); return `<circle r="9" fill="${col}" stroke="#fff" stroke-width="3">${`<animate attributeName="cx" values="${a.map(q => q[0].toFixed(0)).join(';')}" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="cy" values="${a.map(q => q[1].toFixed(0)).join(';')}" dur="${dur}s" repeatCount="indefinite"/>`}</circle>`; }).join('');
// 열기구 하나(풍선 아래 끝이 0,0 근처, 바구니 바닥이 y)
const craft = (img, who, fire = '') => `<g stroke="#5b3010" stroke-width="5" stroke-linecap="round"><path d="M-42 -34 L-36 -104M42 -34 L36 -104"/></g><image href="${img('v-balloon')}" x="-104" y="-284" width="208" height="208"/>${fire}<image href="${img('v-burner')}" x="-20" y="-100" width="40" height="32"/><image href="${img('hero-' + who)}" x="-40" y="-86" width="80" height="80" preserveAspectRatio="xMidYMax meet"/><image href="${img('v-basket')}" x="-50" y="-44" width="100" height="56" preserveAspectRatio="none"/>`;

export const FIRE_SCENES = [
  { // 1. 더워진 공기는 퍼져서 가벼워짐
    voice: 's8-learn1', text: '공기는 따뜻해지면 넓게 퍼져서 가벼워져. 그래서 위로 둥실 올라가!',
    svg: img => { const D = 4.2; return `<svg viewBox="0 0 800 450" class="ls lf-air">${bg(img, 400)}
      <g transform="translate(210 0)"><g transform="translate(0 316)"><rect x="-76" y="-66" width="152" height="132" rx="26" fill="#d9efff" stroke="#2f7fd0" stroke-width="6"/>${air(14, 112, 92, '#3b8fe6', 7)}</g></g>
      <g transform="translate(570 0)"><g>${mv('0 0;0 0;0 -80;0 -80;0 0', '0;.12;.55;.8;1', D)}<g transform="translate(0 290)"><rect x="-100" y="-86" width="200" height="172" rx="34" fill="#ffe7c2" stroke="#f0701e" stroke-width="6"/>${air(9, 158, 130, '#ff8a2e', 1.7, 0.3)}</g></g>${flame(-40, 392, 0.8)}${flame(0, 392, 1)}${flame(40, 392, 0.8)}<g class="later">${up(136, 330, 110, 15)}</g></g>
      ${label(210, 208, '옹기종기, 무거워', '찬 공기', 'd1', 220)}${label(560, 54, '넓게 퍼져서 가벼워', '더운 공기', 'd2', 250)}</svg>`; },
  },
  { // 2. 열기구: 데우면 위로, 식으면 아래로
    voice: 's8-learn2', text: '열기구는 불로 풍선 속 공기를 데워. 데우면 올라가고, 식으면 내려와.',
    svg: img => { const D = 5.4, T = '0;.45;.55;1'; return `<svg viewBox="0 0 800 450" class="ls lf-balloon">${bg(img, 414)}
      <g transform="translate(400 408)"><g>${mv('0 0;0 -92;0 -92;0 0', T, D)}${craft(img, 'ride', `<g>${an('opacity', '1;1;0;0', '0;.45;.5;1', D, 'calcMode="discrete"')}${flame(0, -98, 0.95)}</g>`)}</g></g>
      <g>${an('opacity', '1;1;0;0', '0;.46;.5;1', D)}${up(212, 322, 130, 18)}<text x="212" y="364" text-anchor="middle" class="tag ok-t">데우면 위로!</text></g>
      <g opacity="0">${an('opacity', '0;0;1;1', '0;.52;.56;1', D)}<g transform="translate(588 176)"><path d="M0 0 v130" stroke="#3b8fe6" stroke-width="18" stroke-linecap="round"/><path d="M-27 125 l27 36 l27 -36 z" fill="#3b8fe6"/></g><text x="588" y="372" text-anchor="middle" class="tag" style="fill:#2a6fc0">식으면 아래로</text></g>
      ${label(150, 64, '불로 공기를 데워', '열기구', 'd1', 220)}</svg>`; },
  },
  { // 3. 방 안에서도: 따뜻한 공기는 위, 찬 공기는 아래 + 불 안전
    voice: 's8-learn3', text: '방에서도 따뜻한 공기는 위로, 찬 공기는 아래로 가. 진짜 불은 어른만 켤 수 있어!',
    svg: img => { const wave = (x, y, col, dir, b) => `<path d="M${x} ${y} q14 -18 0 -36 t0 -36" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 ${dir > 0 ? -30 : 40};0 ${dir > 0 ? 70 : -90}" dur="2.4s" begin="${b}s" repeatCount="indefinite"/>${an('opacity', '0;1;0', '0;.4;1', 2.4, `begin="${b}s"`)}</path>`; return `<svg viewBox="0 0 800 450" class="ls lf-room"><rect width="800" height="450" fill="#fff1d8"/><path d="M0 372 H800 V450 H0z" fill="#d9a066"/><path d="M0 372 H800" stroke="#7a4a1c" stroke-width="6"/>${[90, 250, 410, 570, 730].map(x => `<path d="M${x} 375 L${x - 34} 450" stroke="#b77f45" stroke-width="4"/>`).join('')}
      <rect x="0" y="0" width="800" height="150" fill="#ff9a4a" opacity=".22"/><rect x="0" y="250" width="800" height="122" fill="#5aa8ee" opacity=".2"/>
      <rect x="316" y="96" width="150" height="120" rx="10" fill="#bfe3f7" stroke="#7a4a1c" stroke-width="8"/><path d="M391 96 V216 M316 156 H466" stroke="#7a4a1c" stroke-width="6"/><circle cx="356" cy="128" r="5" fill="#fff"/><circle cx="430" cy="142" r="5" fill="#fff"/><circle cx="420" cy="190" r="5" fill="#fff"/><circle cx="348" cy="190" r="5" fill="#fff"/>
      <g transform="translate(150 372)"><rect x="-56" y="-104" width="112" height="98" rx="14" fill="#f6f1ea" stroke="#1f2a5c" stroke-width="6"/><rect x="-40" y="-88" width="80" height="58" rx="8" fill="#ff8a3a"/>${[-24, -8, 8, 24].map(x => `<path d="M${x} -84 V-34" stroke="#ffe08a" stroke-width="6" stroke-linecap="round"/>`).join('')}<path d="M-40 -6 v6 M40 -6 v6" stroke="#1f2a5c" stroke-width="10" stroke-linecap="round"/></g>
      ${wave(110, 250, '#f0701e', -1, 0)}${wave(150, 250, '#f0701e', -1, -0.8)}${wave(190, 250, '#f0701e', -1, -1.6)}${wave(520, 290, '#3b8fe6', 1, -0.3)}${wave(566, 290, '#3b8fe6', 1, -1.1)}${wave(612, 290, '#3b8fe6', 1, -1.9)}
      <image href="${img('hero-cheer')}" x="330" y="238" width="124" height="140" preserveAspectRatio="xMidYMax meet"/>
      ${label(150, 54, '따뜻한 공기는 위로', '가벼운 공기', 'd1', 252)}${label(600, 340, '찬 공기는 아래로', '무거운 공기', 'd2', 220)}
      <g class="later" transform="translate(700 96) scale(.82)"><circle r="56" fill="#fff" stroke="#e24b4a" stroke-width="10"/>${flame(0, 20, 0.95)}<path d="M-38 -38 L38 38" stroke="#e24b4a" stroke-width="10"/><text y="86" text-anchor="middle" style="font-size:25px;font-weight:900;fill:#d23b3b;paint-order:stroke;stroke:#fff;stroke-width:7px">불은 어른만!</text></g></svg>`; },
  },
  { // 4. 구름섬의 번개 → 다음 섬의 궁금증(전기 길)
    voice: 's8-learn4', text: '그런데 구름섬에는 번개가 번쩍번쩍! 번개는 전기야. 전기는 어떤 길로 흘러갈까?',
    svg: img => { const bolt = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M10 0 L-24 62 L-2 62 L-18 124 L34 44 L8 44 L26 0 Z" fill="#ffe04a" stroke="#fff" stroke-width="5" stroke-linejoin="round" opacity="0"><animate attributeName="opacity" values="0;0;1;.2;1;0;0" keyTimes="0;.5;.52;.56;.6;.7;1" dur="2.6s" begin="${b}s" repeatCount="indefinite"/></path></g>`; return `<svg viewBox="0 0 800 450" class="ls lf-sky"><defs><linearGradient id="lfn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171642"/><stop offset=".65" stop-color="#4a3a86"/><stop offset="1" stop-color="#8d5a9c"/></linearGradient></defs><rect width="800" height="450" fill="url(#lfn)"/>
      ${Array.from({ length: 36 }, (_, i) => `<circle cx="${Math.round((i * 0.6180339 % 1) * 800)}" cy="${Math.round((i * 0.7548777 % 1) * 260)}" r="${1.4 + i % 3}" fill="#fff" opacity="${0.4 + (i % 5) * 0.12}"/>`).join('')}
      <rect width="800" height="450" fill="#e8dcff" opacity="0"><animate attributeName="opacity" values="0;0;.38;.05;.28;0;0" keyTimes="0;.5;.52;.56;.6;.7;1" dur="2.6s" repeatCount="indefinite"/></rect>
      ${bolt(500, 292, 1, 0)}${bolt(620, 286, 1.15, -1.2)}<image href="${img('v-sky')}" x="356" y="66" width="420" height="272" preserveAspectRatio="xMidYMid meet"/>
      <g transform="translate(180 412)"><g>${mv('0 0;0 -16;0 0', '0;.5;1', 3.4)}${craft(img, 'ride', flame(0, -98, 0.95))}</g></g>
      <text x="410" y="410" text-anchor="middle" class="huge">?</text>
      ${label(180, 60, '번쩍번쩍 번개', '전기', 'd1', 200)}${label(620, 404, '전기가 가는 길은?', '다음 섬에서!', 'd3', 240)}</svg>`; },
  },
];
