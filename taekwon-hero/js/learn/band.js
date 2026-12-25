// 고무줄 과학 카드 장면 4개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text><text y="19" text-anchor="middle" class="lbl-small">${small}</text></g></g>`;
const G = 0.4;
const bg = (img, y) => `<defs><linearGradient id="lbsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2ae"/><stop offset="1" stop-color="#fff8e4"/></linearGradient><pattern id="lbgr" patternUnits="userSpaceOnUse" x="0" y="${y - 55 * G}" width="${768 * G}" height="${519 * G}"><image href="${img('e-ground')}" width="${768 * G}" height="${519 * G}" preserveAspectRatio="none"/></pattern></defs>
  <rect width="800" height="450" fill="url(#lbsky)"/><image href="${img('e-isles')}" x="0" y="${y - 190}" width="800" height="192" preserveAspectRatio="none" opacity=".34"/><rect y="${y - 55 * G}" width="800" height="${460 - y + 55 * G}" fill="url(#lbgr)"/>`;
const an = (attr, vals, times, dur, extra = '') => `<animate attributeName="${attr}" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
const mv = (vals, times, dur) => `<animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="${times}" dur="${dur}s" repeatCount="indefinite"/>`;
const arrow = (x, y, len, w) => `<path d="M${x} ${y} h${len}" stroke="#e24b4a" stroke-width="${w}" stroke-linecap="round"/><path d="M${x + len - w * .3} ${y - w * 1.5} l${w * 2} ${w * 1.5} l${-w * 2} ${w * 1.5} z" fill="#e24b4a"/>`;
const hero = (img, n, w, h) => `<image href="${img('hero-' + n)}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}"/>`;
// 작은 새총: back만큼 당겼다 놓으면 공이 to까지 날아감
const shot = (img, x, y, back, to, top, dur) => {
  const L = [x - 24, y - 92], R = [x + 26, y - 90], T = '0;.35;.5;.54;1', b = (p, w) => { const rest = `M${p[0]} ${p[1]} L${x} ${y - 74}`, pull = `M${p[0]} ${p[1]} L${x - back} ${y - 60}`; return `<path d="${rest}" fill="none" stroke="#5a1015" stroke-width="${w + 4}" stroke-linecap="round">${an('d', [rest, pull, pull, rest, rest].join(';'), T, dur)}</path><path d="${rest}" fill="none" stroke="#e5402c" stroke-width="${w}" stroke-linecap="round">${an('d', [rest, pull, pull, rest, rest].join(';'), T, dur)}</path>`; };
  return `<path d="M${x} ${y - 78} Q${(x + to) / 2} ${top} ${to} ${y - 16}" fill="none" stroke="#1f2a5c" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round" opacity=".6"/>${b(R, 7)}<image href="${img('e-big')}" x="${x - 52}" y="${y - 118}" width="104" height="124"/>${b(L, 8)}
    <image href="${img('e-ball')}" x="-17" y="-17" width="34" height="34"><animateMotion dur="${dur}s" repeatCount="indefinite" calcMode="linear" keyPoints="${(() => { const l1 = back, l2 = Math.hypot(to - x, 60) + (y - top) * 0.55, s = l1 * 2 + l2; return `0;${(l1 / s).toFixed(3)};${(l1 / s).toFixed(3)};${(2 * l1 / s).toFixed(3)};1;1`; })()}" keyTimes="0;.35;.5;.54;.86;1" path="M${x} ${y - 74} L${x - back} ${y - 60} L${x} ${y - 74} Q${(x + to) / 2} ${top} ${to} ${y - 16}"/></image>`;
};
const coil = (h, n = 5, w = 44) => { let d = `M${-w} 0`; for (let i = 0; i < n; i++) d += ` L${w} ${-h * (i + 0.5) / n} L${-w} ${-h * (i + 1) / n}`; return d; };

export const BAND_SCENES = [
  { // 1. 늘어난 고무줄은 돌아가려고 당긴다
    voice: 's7-learn1', text: '고무줄은 늘어나면, 원래 모습으로 돌아가려고 해. 이 힘이 탄성이야.',
    svg: img => { const T = '0;.4;.62;.7;1', D = 3.4, y = 306, a = `M448 ${y} H618`, b = `M228 ${y} H618`; return `<svg viewBox="0 0 800 450" class="ls lb-pull">${bg(img, 372)}
      <image href="${img('e-post')}" x="590" y="196" width="74" height="180"/>
      <path d="${a}" stroke="#5a1015" fill="none" stroke-linecap="round" stroke-width="24">${an('d', [a, b, b, a, a].join(';'), T, D)}${an('stroke-width', '24;14;14;24;24', T, D)}</path><path d="${a}" stroke="#e5402c" fill="none" stroke-linecap="round" stroke-width="17">${an('d', [a, b, b, a, a].join(';'), T, D)}${an('stroke-width', '17;8;8;17;17', T, D)}</path>
      <g transform="translate(410 374)"><g>${mv('0 0;-220 0;-220 0;0 0;0 0', T, D)}${hero(img, 'pull', 186, 139)}</g></g>
      <g opacity="0">${an('opacity', '0;1;1;0;0', T, D)}${arrow(330, 246, 130, 16)}</g>
      ${label(236, 80, '돌아가려는 힘', '탄성', 'd2', 210)}${label(560, 80, '늘어났다!', '고무줄', 'd1', 170)}</svg>`; },
  },
  { // 2. 조금 당기면 가까이, 많이 당기면 멀리
    voice: 's7-learn2', text: '많이 늘일수록 더 세게 돌아가서 더 멀리 날아가. 진짜 새총은 사람한테 쏘면 안 돼!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lb-far">${bg(img, 404)}
      <rect y="196" width="800" height="12" fill="#c98a4a" stroke="#5b3a16" stroke-width="3"/>
      ${shot(img, 150, 200, 26, 330, 96, 3.2)}${shot(img, 150, 404, 96, 680, 160, 3.2)}
      <text x="360" y="150" class="tag no-t d1">조금 당기면 가까이</text><text x="690" y="352" text-anchor="middle" class="tag ok-t d2">멀리!</text>
      ${label(430, 340, '많이 당기면', '더 세게 돌아가', 'd2', 180)}
      <g class="later" transform="translate(700 78) scale(.82)"><circle r="56" fill="#fff" stroke="#e24b4a" stroke-width="10"/><circle cy="-14" r="13" fill="#1f2a5c"/><path d="M-22 30 q0 -28 22 -28 t22 28 z" fill="#1f2a5c"/><path d="M-38 -38 L38 38" stroke="#e24b4a" stroke-width="10"/><text y="84" text-anchor="middle" style="font-size:22px;fill:#d23b3b;paint-order:stroke;stroke:#fff;stroke-width:6px">사람한테는 안 돼!</text></g></svg>`,
  },
  { // 3. 용수철: 누르면 통
    voice: 's7-learn3', text: '용수철도 똑같아. 꾹 누르면, 통! 하고 다시 튀어 올라.',
    svg: img => { const D = 2.4, T = '0;.36;.5;.56;.78;1', c0 = coil(120), c1 = coil(48), c2 = coil(134), p = [c0, c1, c1, c2, c0, c0].join(';'), top = '0 0;0 72;0 72;0 -14;0 0;0 0'; return `<svg viewBox="0 0 800 450" class="ls lb-spring">${bg(img, 380)}
      <g transform="translate(220 378)"><path d="${c0}" fill="none" stroke="#1f2a5c" stroke-width="17" stroke-linejoin="round" stroke-linecap="round">${an('d', p, T, D)}</path><path d="${c0}" fill="none" stroke="#b9c6d6" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${an('d', p, T, D)}</path>
        <g transform="translate(0 -124)"><g>${mv(top, T, D)}<rect x="-58" y="-12" width="116" height="18" rx="8" fill="#e24b4a" stroke="#5a1212" stroke-width="4"/></g><g>${mv('0 0;0 72;0 72;0 -130;0 0;0 0', T, D)}<image href="${img('e-ball')}" x="-30" y="-72" width="60" height="60"/></g></g>
        <g opacity="0">${an('opacity', '0;1;1;0;0;0', T, D)}<path d="M96 -190 v64" stroke="#e24b4a" stroke-width="13" stroke-linecap="round"/><path d="M76 -132 h40 l-20 28 z" fill="#e24b4a"/></g></g>
      <g transform="translate(570 0)"><image href="${img('e-tramp')}" x="-130" y="262" width="260" height="137"/><g><ellipse cx="0" cy="287" rx="108" ry="14" fill="#f2583d" stroke="#ffe9b0" stroke-width="3">${an('ry', '14;14;14;14;14;14', T, D)}${an('cy', '287;300;300;284;287;287', T, D)}</ellipse></g>
        <g transform="translate(0 290)"><g>${mv('0 0;0 18;0 18;0 -120;0 0;0 0', T, D)}${hero(img, 'cheer', 118, 125)}</g></g></g>
      ${label(220, 72, '꾹 누르면 통!', '용수철', 'd1', 200)}${label(570, 52, '발판도 통!', '트램펄린', 'd2', 190)}</svg>`; },
  },
  { // 4. 새총으로 날면 금방 떨어진다 → 다음 섬의 궁금증(열기구)
    voice: 's7-learn4', text: '그런데 새총으로 날면 금방 다시 떨어져. 둥실둥실 떠 있으려면 어떻게 해야 할까?',
    svg: img => { const P = 'M110 330 Q300 -20 480 372'; return `<svg viewBox="0 0 800 450" class="ls lb-fly">${bg(img, 384)}
      <image href="${img('e-big')}" x="46" y="252" width="116" height="138"/><path d="${P}" fill="none" stroke="#1f2a5c" stroke-width="5" stroke-dasharray="2 15" stroke-linecap="round" opacity=".55"/>
      <g>${`<animateMotion dur="3.4s" repeatCount="indefinite" path="${P}" keyPoints="0;1;1" keyTimes="0;.72;1" calcMode="spline" keySplines=".3 .1 .7 .9;0 0 1 1"/>`}<image href="${img('hero-fly')}" x="-62" y="-32" width="124" height="64"/></g>
      <g class="fade"><image href="${img('e-cloud2')}" x="560" y="196" width="190" height="66"/><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -12;0 0" dur="3s" repeatCount="indefinite"/><image href="${img('hero-cheer')}" x="600" y="96" width="112" height="118"/></g></g>
      <text x="742" y="160" text-anchor="middle" class="huge">?</text>
      ${label(300, 62, '금방 떨어져', '아래로 당기는 힘', 'd1', 200)}${label(654, 322, '둥실 떠 있으려면?', '다음 섬에서!', 'd3', 240)}</svg>`; },
  },
];
