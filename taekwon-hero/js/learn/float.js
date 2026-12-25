// 뜨고 가라앉기 과학 카드 장면 3개 (SVG 800x450). 이름표: 쉬운 말 크게 + 교과서 용어 작게
// 움직이는 것은 바깥 <g transform>로 자리를 잡고, 안쪽 <g class>에만 CSS 애니메이션을 건다(두 transform이 서로 덮지 않게).
import { cardBg } from '../gates/scenery.js';
const label = (x, y, big, small, cls = '', w = 200) => `
  <g transform="translate(${x} ${y})"><g class="lbl ${cls}">
    <rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="16" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
    <text y="-4" text-anchor="middle" class="lbl-big">${big}</text>
    <text y="19" text-anchor="middle" class="lbl-small">${small}</text>
  </g></g>`;
const sky = img => cardBg(img, 2);
// 수조: 뒤 물(진함)과 앞 물(반투명)을 따로 그려서 잠긴 부분이 물속처럼 보이게
const tankBack = (x, y, w, h, surf) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="rgba(255,255,255,.55)"/>
  <rect x="${x + 6}" y="${surf}" width="${w - 12}" height="${y + h - surf - 6}" fill="#1ca6f6" opacity=".55"/>`;
const tankFront = (x, y, w, h, surf) => `
  <rect x="${x + 6}" y="${surf}" width="${w - 12}" height="${y + h - surf - 6}" fill="rgba(30,150,235,.45)"/>
  <path d="M${x + 6} ${surf} h${w - 12}" stroke="#fff" stroke-width="4"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="#1f2a5c" stroke-width="4"/>
  <path d="M${x + 16} ${y + 18} v${Math.min(110, h - 40)}" stroke="rgba(255,255,255,.8)" stroke-width="7" stroke-linecap="round"/>`;
const arrowUp = (x, y, len, w, color, cls = '') => `<g class="${cls}"><path d="M${x} ${y} v${-len}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x - w * 1.6} ${y - len + w * 0.6} l${w * 1.6} ${-w * 2} l${w * 1.6} ${w * 2}" fill="${color}"/></g>`;
const arrowDown = (x, y, len, w, color, cls = '') => `<g class="${cls}"><path d="M${x} ${y} v${len}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x - w * 1.6} ${y + len - w * 0.6} l${w * 1.6} ${w * 2} l${w * 1.6} ${-w * 2}" fill="${color}"/></g>`;

export const FLOAT_SCENES = [
  { // 1. 물은 위로 밀어 준다: 물속에 꾹 누른 부표가 퐁 튀어 오름
    voice: 's5-learn1',
    text: '공을 물속으로 꾹 누르면, 물이 위로 밀어 올려. 손을 떼면 퐁 튀어 오르지!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lf-push">${sky(img)}
      ${tankBack(220, 150, 360, 260, 230)}
      <g transform="translate(400 230)"><g class="ball"><image href="${img('buoy')}" x="-52" y="-78" width="104" height="124"/></g></g>
      ${tankFront(220, 150, 360, 260, 230)}
      <g class="press">${arrowDown(400, 40, 70, 12, '#e24b4a')}<text x="470" y="80" class="press-t">꾹!</text></g>
      <g class="push-up">${arrowUp(300, 395, 90, 10, '#2f7be0')}${arrowUp(500, 395, 90, 10, '#2f7be0')}${arrowUp(400, 400, 60, 10, '#2f7be0')}</g>
      <text x="400" y="118" text-anchor="middle" class="pop-t">퐁!</text>
      ${label(675, 90, '물이 밀어 줘', '부력', 'd3', 190)}
    </svg>`,
  },
  { // 2. 가벼우면 뜨고 무거우면 가라앉는다: 연잎 혼자 vs 태권 번개가 탄 연잎
    voice: 's5-learn2',
    text: '연잎 혼자는 둥둥 뜨지만, 태권 번개가 올라타면 가라앉아. 물이 밀어 주는 힘보다 무거우면 가라앉는 거야.',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lf-lily">${sky(img)}
      ${tankBack(40, 170, 340, 240, 260)}${tankBack(420, 170, 340, 240, 260)}
      <g transform="translate(210 260)"><g class="bob"><image href="${img('lily')}" x="-95" y="-48" width="190" height="85"/></g></g>
      <g transform="translate(590 260)"><g class="sink">
        <image href="${img('lily')}" x="-95" y="-48" width="190" height="85"/>
        <image href="${img('hero-stand')}" x="-48" y="-160" width="96" height="136"/>
      </g></g>
      ${tankFront(40, 170, 340, 240, 260)}${tankFront(420, 170, 340, 240, 260)}
      <g class="w1">${arrowDown(150, 120, 46, 8, '#e24b4a')}${arrowUp(270, 400, 46, 8, '#2f7be0')}</g>
      <g class="w2">${arrowDown(510, 30, 110, 12, '#e24b4a')}${arrowUp(680, 400, 46, 8, '#2f7be0')}</g>
      <text x="210" y="150" text-anchor="middle" class="tag ok-t d1">둥둥</text>
      <text x="590" y="440" text-anchor="middle" class="tag no-t d3">꼬르륵</text>
      ${label(210, 62, '혼자면 가벼워', '뜬다', 'd1', 220)}
      ${label(640, 62, '타면 무거워', '가라앉는다', 'd2', 210)}
    </svg>`,
  },
  { // 3. 같은 쇠라도 속이 비면 뜬다: 쇠공은 가라앉고 쇠그릇은 뜬다 → 큰 쇠배
    voice: 's5-learn3',
    text: '쇠공은 가라앉지만, 속이 빈 쇠그릇은 물을 많이 밀어내서 떠. 그래서 커다란 쇠배도 뜨는 거야!',
    svg: img => `<svg viewBox="0 0 800 450" class="ls lf-iron">${sky(img)}
      ${tankBack(40, 150, 300, 260, 230)}${tankBack(370, 150, 300, 260, 230)}
      <g transform="translate(190 230)"><g class="drop"><image href="${img('item-iron-ball')}" x="-42" y="-42" width="84" height="84"/></g></g>
      <g transform="translate(520 230)"><g class="bob2"><image href="${img('item-iron-bowl')}" x="-64" y="-52" width="128" height="83"/></g></g>
      ${tankFront(40, 150, 300, 260, 230)}${tankFront(370, 150, 300, 260, 230)}
      <text x="190" y="135" text-anchor="middle" class="tag no-t d1">쇠공: 퐁당</text>
      <text x="520" y="135" text-anchor="middle" class="tag ok-t d2">쇠그릇: 둥둥</text>
      <g transform="translate(735 255)"><g class="ship">
        <path d="M-60 -10 h120 l-22 44 h-76 z" fill="#8c99a8" stroke="#1f2a5c" stroke-width="4" stroke-linejoin="round"/>
        <rect x="-60" y="2" width="120" height="8" fill="#e24b4a"/>
        <rect x="-22" y="-44" width="44" height="34" rx="4" fill="#fff" stroke="#1f2a5c" stroke-width="4"/>
        <rect x="-8" y="-66" width="16" height="24" fill="#e24b4a" stroke="#1f2a5c" stroke-width="4"/>
        <path d="M-75 36 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0" stroke="#1ca6f6" stroke-width="6" fill="none"/>
      </g></g>
      <text x="735" y="340" text-anchor="middle" class="tag ok-t d3">큰 쇠배도!</text>
      ${label(355, 60, '속이 비면 쇠도 떠', '모양이 달라요', 'd3', 260)}
    </svg>`,
  },
];
