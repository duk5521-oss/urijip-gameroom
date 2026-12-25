// 전기 길 과학 카드 장면 4개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text><text y="19" text-anchor="middle" class="lbl-small">${small}</text></g></g>`;
const stars = (n = 34, H = 230) => Array.from({ length: n }, (_, i) => `<circle cx="${Math.round((i * 0.6180339 % 1) * 800)}" cy="${Math.round((i * 0.7548777 % 1) * H)}" r="${1.2 + i % 3 * 0.8}" fill="#fff" opacity="${0.35 + (i % 5) * 0.12}"/>`).join('');
const bg = (img, extra = '') => `<defs><linearGradient id="lsn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a4a"/><stop offset=".6" stop-color="#2b4a8c"/><stop offset="1" stop-color="#5f8fc0"/></linearGradient></defs>
  <rect width="800" height="450" fill="url(#lsn)"/>${stars()}<image href="${img('n-isles')}" x="0" y="258" width="800" height="192" preserveAspectRatio="none" opacity=".4"/>${extra}`;
const an = (attr, vals, times, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
const step = (attr, vals, times, dur) => an(attr, vals, times, dur, 'calcMode="discrete"');
// 전기 알갱이가 길을 따라 달림. on: [켜지는 때, 꺼지는 때](0~1), 없으면 늘
const flow = (d, n, sp, on, D) => `<g ${on ? 'opacity="0"' : ''}>${on ? step('opacity', on.v, on.t, D) : ''}${Array.from({ length: n }, (_, i) => `<circle r="9" fill="#ffe04a" stroke="#fff" stroke-width="3"><animateMotion path="${d}" dur="${sp}s" begin="${(-i * sp / n).toFixed(2)}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
const wire = (d, w = 12) => `<path d="${d}" fill="none" stroke="#1f2a5c" stroke-width="${w + 8}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e08a4a" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const battery = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-58" y="-30" width="116" height="60" rx="12" fill="#2f6fd0" stroke="#1f2a5c" stroke-width="6"/><rect x="28" y="-30" width="30" height="60" rx="8" fill="#f5b52e" stroke="#1f2a5c" stroke-width="6"/><rect x="58" y="-13" width="14" height="26" rx="4" fill="#ffd98a" stroke="#1f2a5c" stroke-width="5"/><path d="M-12 -22 L-32 4 H-16 L-24 22 L4 -6 H-12 L-2 -22 Z" fill="#ffe04a"/></g>`;
// 꼬마전구. lit: 불이 켜지는 모습(투명도 애니메이션을 넣을 수 있음)
const bulb = (x, y, lit, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g ${lit === true ? '' : 'opacity="0"'}>${lit === true ? '' : lit}<circle cy="-46" r="92" fill="#ffe98a" opacity=".45"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 -104 V-126" stroke="#ffe04a" stroke-width="9" stroke-linecap="round" transform="rotate(${-120 + i * 30} 0 -46)"/>`).join('')}</g><circle cy="-46" r="42" fill="#dfe9f5" stroke="#1f2a5c" stroke-width="6"/><g ${lit === true ? '' : 'opacity="0"'}>${lit === true ? '' : lit}<circle cy="-46" r="39" fill="#ffe04a"/></g><path d="M-14 -14 L-10 -46 L0 -34 L10 -46 L14 -14" fill="none" stroke="#7a4a1c" stroke-width="5" stroke-linejoin="round"/><rect x="-20" y="-10" width="40" height="28" rx="6" fill="#aab4c8" stroke="#1f2a5c" stroke-width="5"/></g>`;
const spoon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0 H62" stroke="#1f2a5c" stroke-width="20" stroke-linecap="round"/><ellipse cx="-38" rx="34" ry="21" fill="#dfe7f2" stroke="#1f2a5c" stroke-width="6"/><path d="M-8 0 H62" stroke="#c3cede" stroke-width="10" stroke-linecap="round"/><ellipse cx="-42" cy="-5" rx="16" ry="7" fill="#fff"/></g>`;
const coin = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="36" fill="#f0a94a" stroke="#1f2a5c" stroke-width="6"/><circle r="26" fill="none" stroke="#a8621a" stroke-width="4"/><path d="M0 -15 L5 -5 L16 -4 L8 4 L10 15 L0 9 L-10 15 L-8 4 L-16 -4 L-5 -5 Z" fill="#fff0bd"/></g>`;
const wood = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-15" width="140" height="30" rx="9" fill="#c98a4a" stroke="#1f2a5c" stroke-width="6"/><path d="M-54 -4 H10 M-20 6 H52" stroke="#8a5424" stroke-width="4" stroke-linecap="round"/></g>`;
const eraser = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-56" y="-24" width="112" height="48" rx="12" fill="#ff9ab0" stroke="#1f2a5c" stroke-width="6"/><rect x="-14" y="-24" width="70" height="48" fill="#4a7be0" stroke="#1f2a5c" stroke-width="6"/></g>`;
const cross = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke="#e24b4a" stroke-width="12" stroke-linecap="round"/></g>`;

export const STORM_SCENES = [
  { // 1. 빙 둘러 이어져야 흐름
    voice: 's9-learn1', text: '전기는 빙 둘러 이어진 길로만 흘러. 한 군데라도 끊어지면, 멈춰!',
    svg: img => { const D = 5.6, on = { v: '1;0;1', t: '0;.46;1' }, off = { v: '0;1;0', t: '0;.46;1' }, L = 'M400 352 H190 V150 H610 V352 H400'; return `<svg viewBox="0 0 800 450" class="ls ls-loop">${bg(img)}
      <rect x="120" y="86" width="560" height="328" rx="34" fill="#fff6dc" stroke="#1f2a5c" stroke-width="6"/>
      ${wire('M470 150 H610 V352 H190 V150 H330')}<g>${wire('M330 150 H470')}<animateTransform attributeName="transform" type="rotate" values="0 330 150;0 330 150;-34 330 150;-34 330 150;0 330 150" keyTimes="0;.42;.48;.94;1" dur="${D}s" repeatCount="indefinite"/></g><circle cx="330" cy="150" r="11" fill="#f5b52e" stroke="#1f2a5c" stroke-width="5"/><circle cx="470" cy="150" r="11" fill="#f5b52e" stroke="#1f2a5c" stroke-width="5"/>
      ${flow(L, 11, 3.2, on, D)}${battery(400, 352, 1.1)}<g transform="translate(610 262) rotate(0)">${bulb(0, 0, step('opacity', on.v, on.t, D), 1.05)}</g>
      <g opacity="1">${step('opacity', on.v, on.t, D)}<text x="400" y="262" text-anchor="middle" style="font-size:40px;font-weight:900;fill:#1f8a5a">이어짐, 반짝!</text></g><g opacity="0">${step('opacity', off.v, off.t, D)}<text x="400" y="262" text-anchor="middle" style="font-size:40px;font-weight:900;fill:#d23b3b">끊어짐, 멈춤!</text></g>
      ${label(400, 44, '빙 둘러 이어진 전기 길', '전기 회로', 'd1', 290)}</svg>`; },
  },
  { // 2. 쇠붙이는 통하고 나무와 고무는 안 통함
    voice: 's9-learn2', text: '숟가락이나 동전 같은 쇠붙이는 전기가 지나가. 나무랑 고무는 못 지나가.',
    svg: img => { const row = (y, x0, item, ok, b) => `<g transform="translate(${x0} ${y})"><rect x="6" y="-62" width="350" height="124" rx="24" fill="${ok ? '#e9fbef' : '#ffeeea'}" stroke="${ok ? '#2f9a63' : '#d25a4a'}" stroke-width="5"/>${wire('M26 0 H104')}${wire('M238 0 H292')}${ok ? flow('M26 0 H292', 6, 1.7) : flow('M26 0 H92', 2, 1.1)}${item(171, 0)}${bulb(316, 20, ok ? true : '', 0.62)}${ok ? '' : cross(100, -4, 0.7)}</g>`; return `<svg viewBox="0 0 800 450" class="ls ls-mat">${bg(img)}
      ${row(176, 24, (x, y) => spoon(x, y, 0.98), true)}${row(322, 24, (x, y) => coin(x, y, 1), true)}${row(176, 414, (x, y) => wood(x, y, 0.92), false)}${row(322, 414, (x, y) => eraser(x, y, 0.98), false)}
      <text x="60" y="142" class="mini">쇠숟가락</text><text x="60" y="288" class="mini">동전</text><text x="450" y="142" class="mini">나무</text><text x="450" y="288" class="mini">고무</text>
      ${label(206, 62, '전기가 지나가요', '도체', 'd1', 230)}${label(596, 62, '전기가 못 지나가요', '부도체', 'd2', 250)}</svg>`; },
  },
  { // 3. 스위치 + 콘센트 안전
    voice: 's9-learn3', text: '스위치는 전기 길을 잇고 끊는 문이야. 벽에 있는 콘센트는 위험하니까, 절대 만지면 안 돼!',
    svg: img => { const D = 4, on = { v: '0;1;0', t: '0;.4;.9' }; return `<svg viewBox="0 0 800 450" class="ls ls-sw"><rect width="800" height="450" fill="#fff1d8"/><path d="M0 382 H800 V450 H0z" fill="#d9a066"/><path d="M0 382 H800" stroke="#7a4a1c" stroke-width="6"/>
      <g opacity="0">${step('opacity', on.v, on.t, D)}<path d="M250 96 L70 382 H470 Z" fill="#ffe98a" opacity=".6"/></g>
      <path d="M250 0 V44" stroke="#1f2a5c" stroke-width="7"/><path d="M196 92 Q250 26 304 92 Z" fill="#e24b4a" stroke="#1f2a5c" stroke-width="6" stroke-linejoin="round"/><circle cx="250" cy="98" r="20" fill="#dfe9f5" stroke="#1f2a5c" stroke-width="5"/><circle cx="250" cy="98" r="18" fill="#ffe04a" opacity="0">${step('opacity', on.v, on.t, D)}</circle>
      <image href="${img('hero-stand')}" x="150" y="214" width="150" height="172" preserveAspectRatio="xMidYMax meet"/>
      <g transform="translate(396 236)"><rect x="-44" y="-60" width="88" height="120" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="6"/><g><animateTransform attributeName="transform" type="scale" calcMode="discrete" values="1 1;1 -1;1 1" keyTimes="0;.4;.9" dur="${D}s" repeatCount="indefinite"/><rect x="-24" y="-40" width="48" height="80" rx="10" fill="#d8dfec" stroke="#1f2a5c" stroke-width="5"/><rect x="-24" y="-40" width="48" height="38" rx="10" fill="#8fa2c4"/></g></g>
      ${label(396, 134, '잇고 끊는 문', '스위치', 'd1', 190)}
      <g class="later" transform="translate(640 226)"><rect x="-92" y="-84" width="184" height="150" rx="22" fill="#fff" stroke="#e24b4a" stroke-width="9"/><rect x="-52" y="-56" width="104" height="94" rx="20" fill="#eef2f8" stroke="#1f2a5c" stroke-width="6"/><circle cx="-19" cy="-9" r="9" fill="#1f2a5c"/><circle cx="19" cy="-9" r="9" fill="#1f2a5c"/><path d="M-70 -62 L70 46" stroke="#e24b4a" stroke-width="12" stroke-linecap="round"/><text y="112" text-anchor="middle" style="font-size:30px;font-weight:900;fill:#d23b3b;paint-order:stroke;stroke:#fff;stroke-width:8px">콘센트는 위험!</text></g></svg>`; },
  },
  { // 4. 로켓섬 → 다음 섬의 궁금증
    voice: 's9-learn4', text: '저기 로켓섬이 보인다! 무거운 로켓은 어떻게 하늘로 솟아오를까?',
    svg: img => `<svg viewBox="0 0 800 450" class="ls ls-next">${bg(img)}
      <path d="M-20 214 Q300 236 560 190" fill="none" stroke="#0d1330" stroke-width="9"/><path d="M-20 214 Q300 236 560 190" fill="none" stroke="#8fd8ff" stroke-width="3" stroke-dasharray="26 16"><animate attributeName="stroke-dashoffset" values="84;0" dur=".9s" repeatCount="indefinite"/></path>
      <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -11;0 0" dur="3.6s" repeatCount="indefinite"/><image href="${img('n-rocket')}" x="452" y="60" width="340" height="300" preserveAspectRatio="xMidYMid meet"/></g>
      <g><animateTransform attributeName="transform" type="translate" values="-60 -3;60 3;-60 -3" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/><path d="M200 226 V262" stroke="#0d1330" stroke-width="8"/><image href="${img('n-roof')}" x="128" y="246" width="144" height="58" preserveAspectRatio="none"/><path d="M148 300 V356 M252 300 V356" stroke="#5a3a12" stroke-width="7"/><image href="${img('hero-ride')}" x="150" y="290" width="104" height="104" preserveAspectRatio="xMidYMax meet"/><image href="${img('n-car')}" x="124" y="346" width="152" height="84" preserveAspectRatio="none"/></g>
      <text x="420" y="396" text-anchor="middle" class="huge">?</text>
      ${label(170, 60, '이어진 전기 길로', '케이블카', 'd1', 220)}${label(620, 402, '로켓은 어떻게 뜰까?', '다음 섬에서!', 'd3', 260)}</svg>`,
  },
];
