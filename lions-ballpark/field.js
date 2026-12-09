// 위에서 본 야구장(SVG)과 애니메이션
import { POS_NAMES, PLAYERS, LINEUP, PITCHERS, AWAY } from './data.js';

const NS = 'http://www.w3.org/2000/svg';
export const BASE_POS = { H: [500, 845], '1B': [705, 640], '2B': [500, 435], '3B': [295, 640] };
export const FIELD_POS = {
  1: [500, 655], 2: [500, 905], 3: [680, 585], 4: [592, 470], 5: [320, 585],
  6: [408, 470], 7: [250, 330], 8: [500, 245], 9: [750, 330],
};
const BASE_KEYS = ['H', '1B', '2B', '3B', 'H'];
const FENCE_R = 650; // 홈에서 담장까지

let svg, layers, ball, ballSpin, ballShadow, batterTok, tokens = new Map(), speed = 1, cur = null, spin = 0;
let fx = () => {};   // 효과음(app이 넘겨줌)

const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
};
const H = BASE_POS.H;

export function initField(root) {
  svg = root; tokens = new Map(); svg.innerHTML = '';
  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <pattern id="mow" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45 500 845)">
      <rect width="80" height="80" fill="#2F8A3F"/><rect width="40" height="80" fill="#38974A"/></pattern>
    <pattern id="crowd" width="26" height="26" patternUnits="userSpaceOnUse">
      <rect width="26" height="26" fill="#14294B"/><circle cx="7" cy="8" r="4" fill="#2A4C86"/><circle cx="19" cy="18" r="4" fill="#1F3D70"/></pattern>
    <radialGradient id="glow"><stop offset="0" stop-color="#FFE08A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
    <radialGradient id="ballgrad" cx=".36" cy=".34" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F1EFEA"/><stop offset="1" stop-color="#C9C6BE"/></radialGradient>`;
  const fan = (r) => {
    const a = Math.PI / 4, l = [H[0] - r * Math.sin(a), H[1] - r * Math.cos(a)], rt = [H[0] + r * Math.sin(a), H[1] - r * Math.cos(a)];
    return `M${H[0]} ${H[1]} L${l[0]} ${l[1]} A${r} ${r} 0 0 1 ${rt[0]} ${rt[1]} Z`;
  };
  const g0 = el('g', { class: 'ground' }, svg);
  el('rect', { width: 1000, height: 1000, rx: 36, fill: 'url(#crowd)' }, g0);
  el('path', { d: fan(FENCE_R + 60), fill: '#0B2E1C' }, g0);          // 담장 너머 경고 트랙 바깥
  el('path', { d: fan(FENCE_R + 14), fill: '#0E4A2A' }, g0);          // 담장
  el('path', { d: fan(FENCE_R), fill: '#B87644' }, g0);               // 경고 트랙
  el('path', { d: fan(FENCE_R - 22), fill: 'url(#mow)' }, g0);        // 잔디
  el('path', { d: arcOnly(FENCE_R + 8), fill: 'none', stroke: '#FFD23F', 'stroke-width': 6 }, g0);
  // 내야 흙
  el('path', { d: `M${H[0]} ${H[1] + 40} L${BASE_POS['1B'][0] + 70} ${BASE_POS['1B'][1]} Q500 300 ${BASE_POS['3B'][0] - 70} ${BASE_POS['3B'][1]} Z`, fill: '#C98149' }, g0);
  el('path', { d: `M${H[0]} ${H[1] - 40} L${BASE_POS['1B'][0] - 55} ${BASE_POS['1B'][1]} L500 ${BASE_POS['2B'][1] + 60} L${BASE_POS['3B'][0] + 55} ${BASE_POS['3B'][1]} Z`, fill: 'url(#mow)' }, g0);
  el('circle', { cx: 500, cy: 655, r: 34, fill: '#C98149' }, g0);
  el('circle', { cx: 500, cy: 655, r: 8, fill: '#E9D9C6' }, g0);
  el('circle', { cx: H[0], cy: H[1], r: 62, fill: '#C98149' }, g0);
  // 파울 라인
  const fl = FENCE_R * Math.SQRT1_2;
  el('path', { d: `M${H[0]} ${H[1]} L${H[0] - fl} ${H[1] - fl} M${H[0]} ${H[1]} L${H[0] + fl} ${H[1] - fl}`, stroke: '#fff', 'stroke-width': 5, opacity: .9 }, g0);
  // 1루 → 2루 → 3루 주로(흰 실선). 홈-1루, 홈-3루는 위의 파울 라인이 맡는다.
  const [b1, b2, b3] = ['1B', '2B', '3B'].map(k => BASE_POS[k]);
  el('path', { d: `M${b1[0]} ${b1[1]} L${b2[0]} ${b2[1]} L${b3[0]} ${b3[1]}`, class: 'baseline', fill: 'none', stroke: '#fff', 'stroke-width': 5, opacity: .9, 'stroke-linejoin': 'round' }, g0);
  // 베이스
  for (const k of ['1B', '2B', '3B']) {
    const [x, y] = BASE_POS[k];
    el('rect', { x: x - 15, y: y - 15, width: 30, height: 30, fill: '#fff', transform: `rotate(45 ${x} ${y})`, class: 'base', 'data-base': k }, g0);
  }
  el('path', { d: `M${H[0] - 16} ${H[1] - 12} h32 v14 l-16 14 l-16 -14z`, fill: '#fff' }, g0);
  // 홈런 축하 빛
  el('circle', { id: 'hrglow', cx: 500, cy: 200, r: 260, fill: 'url(#glow)', opacity: 0 }, g0);

  layers = { trails: el('g', { class: 'trails' }, svg), fielders: el('g', {}, svg), runners: el('g', {}, svg), ball: el('g', {}, svg), badges: el('g', {}, svg) };
  for (let p = 1; p <= 9; p++) {
    const [x, y] = FIELD_POS[p];
    const g = el('g', { 'data-pos': p, class: 'fielder home', transform: `translate(${x} ${y})` }, layers.fielders);
    el('ellipse', { rx: 36, ry: 13, class: 'ring' }, g);
    figure(g, { glove: true });
    el('text', { y: 36, class: 'lbl' }, g).textContent = POS_NAMES[p];
  }
  batterTok = el('g', { class: 'batter-tok home' }, layers.runners);
  figure(batterTok, { bat: true, num: true });
  // 야구공: 흰 가죽 + 빨간 실밥 두 줄, 날아가며 돈다
  ballShadow = el('ellipse', { rx: 10, ry: 5, fill: '#000', opacity: 0 }, layers.ball);
  ball = el('g', { class: 'ball', opacity: 0 }, layers.ball);
  ballSpin = el('g', {}, ball);
  el('circle', { r: 13, fill: 'url(#ballgrad)', stroke: '#9A968C', 'stroke-width': 1 }, ballSpin);
  for (const sx of [-1, 1]) {
    el('path', { class: 'seam', d: `M${sx * 9} -9.5 C${sx * 3.5} -4 ${sx * 3.5} 4 ${sx * 9} 9.5`, fill: 'none', stroke: '#D62B2B', 'stroke-width': 1.6 }, ballSpin);
    const st = [];
    for (let k = 0; k < 5; k++) {
      const t = (k + .5) / 5, y = -9.5 + 19 * t, x = sx * (9 - 5.5 * 4 * t * (1 - t) * 1.0);
      st.push(`M${x - 2.2} ${y - 1.2} L${x + 2.2} ${y + 1.2}`);
    }
    el('path', { class: 'stitch', d: st.join(' '), stroke: '#D62B2B', 'stroke-width': 1.1, 'stroke-linecap': 'round' }, ballSpin);
  }
  injectStyle();
}

// ---------- 사람 모양 선수 ----------
// 발이 (0,0). 팔다리는 관절(엉덩이·어깨)을 원점으로 둔 g 안에 그려서 CSS rotate로 움직인다.
function joint(parent, x, y, cls) { return el('g', { class: cls }, el('g', { transform: `translate(${x} ${y})` }, parent)); }
function figure(parent, { glove = false, bat = false, num = false } = {}) {
  el('ellipse', { rx: 15, ry: 5, cy: 1, class: 'shadow' }, parent);
  const f = el('g', { class: 'fig' }, parent);
  for (const [cls, x] of [['leg leg-l', -5], ['leg leg-r', 5]]) {
    const j = joint(f, x, -31, cls);
    el('rect', { x: -4, y: 0, width: 8, height: 23, rx: 3.5, class: 'pants' }, j);
    el('rect', { x: -4, y: 19, width: 8, height: 8, class: 'sock' }, j);
    el('ellipse', { cx: x < 0 ? -2 : 2, cy: 29, rx: 6, ry: 3.2, class: 'shoe' }, j);
  }
  el('rect', { x: -13, y: -59, width: 26, height: 31, rx: 8, class: 'body' }, f);
  el('rect', { x: -13, y: -33, width: 26, height: 4, class: 'belt' }, f);
  for (const [cls, x] of [['arm arm-l', -14], ['arm arm-r', 14]]) {
    const j = joint(f, x, -55, cls);
    el('rect', { x: -3.5, y: -2, width: 7, height: 22, rx: 3.5, class: 'sleeve' }, j);
    el('circle', { cx: 0, cy: 22, r: 4, class: 'skin' }, j);
    if (glove && x < 0) el('ellipse', { cx: 0, cy: 24, rx: 7.5, ry: 6.5, class: 'glove' }, j);
  }
  el('circle', { cx: 0, cy: -70, r: 10.5, class: 'skin head' }, f);
  el('path', { d: 'M-11 -71 A11 11 0 0 1 11 -71 Z', class: 'cap' }, f);
  el('ellipse', { cx: 0, cy: -71, rx: 14, ry: 3.2, class: 'cap brim' }, f);
  if (bat) {
    const j = joint(f, -6, -47, 'bat');   // 손 위치가 회전축
    el('line', { x1: 0, y1: 0, x2: -20, y2: -44, class: 'batwood' }, j);
  }
  if (num) el('text', { x: 0, y: -38, class: 'num' }, parent);
  return f;
}
// 잠깐 동작 하나(클래스)를 붙였다 뗀다
function pose(node, cls, ms) {
  if (!node) return;
  node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls);
  if (ms) setTimeout(() => node.classList.remove(cls), ms * Math.max(speed, .3));
}
// 홈런: 화면이 번쩍, 햇살 무늬 위로 커다란 금색 글자가 튀어나온다
function hrBurst(grand) {
  const box = svg.parentNode; if (!box) return;
  box.querySelectorAll(':scope > .hr-burst').forEach(x => x.remove());
  const d = document.createElement('div');
  d.className = `hr-burst${grand ? ' grand' : ''}`;
  d.style.setProperty('--sp', speed);
  d.innerHTML = `<i class="rays"></i><b>${grand ? '만루 홈런!' : '홈런!'}</b>`;
  box.append(d);
  setTimeout(() => d.remove(), 2800 * speed);
}
const fielderG = p => layers.fielders.querySelector(`[data-pos="${p}"]`);

function arcOnly(r) {
  const a = Math.PI / 4;
  return `M${H[0] - r * Math.sin(a)} ${H[1] - r * Math.cos(a)} A${r} ${r} 0 0 1 ${H[0] + r * Math.sin(a)} ${H[1] - r * Math.cos(a)}`;
}

function injectStyle() {
  if (document.getElementById('field-style')) return;
  const st = document.createElement('style'); st.id = 'field-style';
  st.textContent = `
  .home{--jersey:#1F6FD1;--cap:#0B3D91;--pants:#F4F6FA;--sock:#0B3D91}
  .away{--jersey:#9AA3AD;--cap:#3B4350;--pants:#D3D8DF;--sock:#3B4350}
  .fig rect,.fig circle,.fig ellipse,.fig path{stroke:#0C1B33;stroke-width:1.6}
  .fig .body,.fig .sleeve{fill:var(--jersey)}.fig .pants{fill:var(--pants)}.fig .sock{fill:var(--sock);stroke:none}
  .fig .cap{fill:var(--cap)}.fig .belt{fill:#1C2536;stroke:none}.fig .shoe{fill:#20242C}
  .fig .skin{fill:#F1C9A0}.fig .glove{fill:#9A5B2A}
  .fig .batwood{stroke:#D9A55B;stroke-width:5.5;stroke-linecap:round}
  .shadow{fill:#000;opacity:.3}
  .num{font:15px Ssurround,sans-serif;fill:#fff;text-anchor:middle;pointer-events:none}
  .fig .leg,.fig .arm,.fig .bat{transition:transform .12s ease-out}
  .fig{transition:transform .2s ease-out}
  /* 수비수 */
  .fielder .ring{fill:none;stroke:#FFD23F;stroke-width:6;opacity:0}
  .fielder .lbl{font:28px Ssurround,sans-serif;fill:#fff;text-anchor:middle;paint-order:stroke;stroke:#0C1B33;stroke-width:7;opacity:.85}
  .fielder.lit .ring{opacity:1;animation:ring .7s ease-out}
  .fielder.lit .lbl{font-size:40px;opacity:1;fill:#FFD23F}
  .fielder.lit .fig{transform:scale(1.2)}
  @keyframes ring{from{opacity:0;stroke-width:22}to{opacity:1;stroke-width:6}}
  .fielder[data-pos="2"] .fig{transform:scale(1,.86)}                          /* 포수는 살짝 앉은 자세 */
  .fielder[data-pos="2"] .arm-l{transform:rotate(-70deg)}
  /* 달리기 */
  .run .leg-l{animation:stride .26s ease-in-out infinite alternate}
  .run .leg-r{animation:stride .26s ease-in-out infinite alternate-reverse}
  .run .arm-l{animation:swingArm .26s ease-in-out infinite alternate-reverse}
  .run .arm-r{animation:swingArm .26s ease-in-out infinite alternate}
  .run .fig{animation:bob .13s ease-in-out infinite alternate}
  @keyframes stride{from{transform:rotate(32deg)}to{transform:rotate(-32deg)}}
  @keyframes swingArm{from{transform:rotate(40deg)}to{transform:rotate(-40deg)}}
  @keyframes bob{from{transform:translateY(0)}to{transform:translateY(-4px)}}
  /* 공 잡기, 던지기 */
  .catch .arm-l{transform:rotate(155deg)}
  .throw .arm-r{animation:throwArm .32s ease-in forwards}
  @keyframes throwArm{0%{transform:rotate(0)}45%{transform:rotate(-200deg)}100%{transform:rotate(-320deg)}}
  /* 투수: 다리 들고 팔 뒤로 → 던지기 */
  .windup .leg-l{animation:kick .42s ease-in-out}
  .windup .arm-r{animation:pitchArm .42s ease-in forwards}
  .windup .arm-l{animation:pitchGlove .42s ease-in-out}
  @keyframes kick{0%,100%{transform:rotate(0)}45%,70%{transform:rotate(-75deg)}}
  @keyframes pitchArm{0%{transform:rotate(0)}55%{transform:rotate(-190deg)}80%{transform:rotate(-200deg)}100%{transform:rotate(-330deg)}}
  @keyframes pitchGlove{0%,100%{transform:rotate(0)}50%{transform:rotate(-120deg)}}
  /* 타자: 배트를 어깨 위에 → 스윙, 번트 */
  .batter-tok .arm-l{transform:rotate(-40deg)}.batter-tok .arm-r{transform:rotate(55deg)}
  .batter-tok.swing .bat{animation:swing .26s ease-in forwards}
  .batter-tok.swing .fig{animation:twist .26s ease-in forwards}
  @keyframes swing{0%{transform:rotate(0)}60%{transform:rotate(125deg)}100%{transform:rotate(200deg)}}
  @keyframes twist{to{transform:skewX(-6deg)}}
  .batter-tok.bunt .bat{transform:rotate(114deg)}
  .batter-tok.run .bat{display:none}                                          /* 뛸 때는 배트를 놓고 */
  .batter-tok.bunt .arm-l{transform:rotate(-80deg)}.batter-tok.bunt .arm-r{transform:rotate(80deg)}
  .trail.foul{stroke-dasharray:10 12;opacity:.5}
  .star{fill:#FFE37A;stroke:#B7791F;stroke-width:1.5}
  .badge.hit text{fill:#FFD23F;font-size:76px}
  .badge.hit{animation:hitpop .5s cubic-bezier(.2,1.8,.4,1)}
  @keyframes hitpop{0%{scale:.2}60%{scale:1.25}100%{scale:1}}
  .badge.hit{transform-box:fill-box;transform-origin:center}
  .spark{fill:#FFE37A;opacity:.9;animation:spark .7s ease-out forwards}
  @keyframes spark{to{opacity:0;r:2}}
  .run.hr .arm-l,.run.hr .arm-r{animation:cheerArm .22s ease-in-out infinite alternate}
  @keyframes cheerArm{from{transform:rotate(150deg)}to{transform:rotate(175deg)}}
  .run.hr .arm-r{animation-direction:alternate-reverse}
  svg.hr-shake{animation:shake .7s ease-out}
  @keyframes shake{10%,50%,90%{transform:translate(-9px,5px)}30%,70%{transform:translate(9px,-5px)}100%{transform:none}}
  .hr-burst{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;pointer-events:none;z-index:5}
  .hr-burst::before{content:'';position:absolute;inset:0;background:#FFF6D0;animation:flash calc(.5s * var(--sp,1)) ease-out forwards}
  @keyframes flash{from{opacity:.85}to{opacity:0}}
  .hr-burst .rays{position:absolute;width:160%;aspect-ratio:1;border-radius:50%;
    background:repeating-conic-gradient(rgba(255,210,63,.55) 0 9deg,transparent 9deg 22deg);
    -webkit-mask:radial-gradient(closest-side,#000 25%,transparent);mask:radial-gradient(closest-side,#000 25%,transparent);
    animation:rays calc(2.8s * var(--sp,1)) linear forwards}
  @keyframes rays{0%{transform:scale(.2) rotate(0);opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:scale(1) rotate(80deg);opacity:0}}
  .hr-burst b{position:relative;font:clamp(64px,17vmin,190px)/1 Ssurround,sans-serif;color:#FFD23F;white-space:nowrap;
    -webkit-text-stroke:6px #0C1B33;paint-order:stroke fill;text-shadow:0 8px 0 #B7791F,0 14px 30px rgba(0,0,0,.55);
    animation:pop calc(2.8s * var(--sp,1)) cubic-bezier(.2,1.5,.4,1) forwards}
  .hr-burst.grand b{font-size:clamp(52px,13vmin,150px);color:#FFE37A}
  @keyframes pop{0%{transform:scale(0) rotate(-12deg)}18%{transform:scale(1.25) rotate(4deg)}28%{transform:scale(1) rotate(0)}
    85%{transform:scale(1);opacity:1}100%{transform:scale(1.4);opacity:0}}
  @media (prefers-reduced-motion:reduce){.run .leg,.run .arm,.run .fig{animation:none}svg.hr-shake{animation:none}.hr-burst .rays{animation:none;opacity:.5}}
  .badge text{font:64px Ssurround,sans-serif;text-anchor:middle;paint-order:stroke;stroke:#0C1B33;stroke-width:12}
  .badge.out text{fill:#FF6A6A}.badge.safe text{fill:#5BE38A}.badge.big text{fill:#FFD23F;font-size:110px}.badge.call text{fill:#fff;font-size:52px}
  .trail{fill:none;stroke:#fff;stroke-width:5;stroke-dasharray:14 12;opacity:.7}
  .trail.throw{stroke:#FFD23F}
  `;
  document.head.append(st);
}

// ---------- 시간 ----------
// rAF가 멈추거나 느려도(배경 탭, 헤드리스) 애니메이션이 멈추지 않게 타이머로 받친다
function tick(f) {
  let done = false; const go = () => { if (!done) { done = true; f(); } };
  if (!document.hidden) requestAnimationFrame(go);
  setTimeout(go, 34);
}
function tween(ms, step) {
  ms *= speed;
  return new Promise(res => {
    const t0 = performance.now();
    const go = () => { const t = Math.min(1, (performance.now() - t0) / Math.max(1, ms)); step(t); if (t < 1) tick(go); else res(); };
    go();
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms * speed));
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function place(node, [x, y]) {
  node.setAttribute('transform', `translate(${x} ${y})`);
  node.setAttribute('data-x', Math.round(x)); node.setAttribute('data-y', Math.round(y));
}
function setBall([x, y], h = 0) {
  const px = +ball.getAttribute('data-x') || x, py = +ball.getAttribute('data-y') || y;
  spin = (spin + Math.hypot(x - px, y - h - py) * 4) % 360;   // 굴러가는 만큼 돈다
  ball.setAttribute('transform', `translate(${x} ${y - h}) scale(${1 + h * 0.0045})`);
  ballSpin.setAttribute('transform', `rotate(${spin})`);
  ball.setAttribute('data-x', Math.round(x)); ball.setAttribute('data-y', Math.round(y - h));
  ballShadow.setAttribute('cx', x); ballShadow.setAttribute('cy', y + 4);
  // 공이 높이 뜰수록 그림자는 작고 옅게
  ballShadow.setAttribute('rx', 10 / (1 + h * 0.004)); ballShadow.setAttribute('ry', 5 / (1 + h * 0.004));
  ballShadow.setAttribute('data-op', Math.max(.12, .35 - h * 0.0005));
}
function showBall(on) { ball.setAttribute('opacity', on ? 1 : 0); ballShadow.setAttribute('opacity', on ? (ballShadow.getAttribute('data-op') || .35) : 0); }

// ---------- 주자 ----------
const rkey = r => `${r.team}-${r.idx}`;
function makeRunner(r, at) {
  const g = el('g', { class: `runner ${r.team ? 'home' : 'away'}`, 'data-runner': rkey(r) }, layers.runners);
  figure(g, { num: true });
  g.querySelector('.num').textContent = r.idx + 1;
  place(g, at); tokens.set(rkey(r), g);
  return g;
}

export function setRunners(s) {
  cur = s;
  const want = new Map();
  s.bases.forEach((r, i) => { if (r) want.set(rkey(r), [r, BASE_POS[BASE_KEYS[i + 1]]]); });
  for (const [k, g] of tokens) if (!want.has(k)) { g.remove(); tokens.delete(k); }
  for (const [k, [r, at]] of want) { const g = tokens.get(k) || makeRunner(r, at); place(g, at); }
  // 수비 색, 이름표
  const def = 1 - s.half;
  layers.fielders.querySelectorAll('.fielder').forEach(g => {
    g.classList.toggle('home', def === 1); g.classList.toggle('away', def === 0);
  });
  // 타자
  batterTok.classList.toggle('home', s.half === 1); batterTok.classList.toggle('away', s.half === 0);
  const idx = s.order[s.half];
  batterTok.querySelector('.num').textContent = idx + 1;
  // 우타자는 3루 쪽(왼쪽), 좌타자는 1루 쪽(오른쪽) 타석. 좌타자는 거울처럼 뒤집는다.
  const lefty = (s.half === 1 ? PLAYERS[LINEUP[idx]].bats : AWAY.batters[idx].bats) === 'L';
  batterTok.classList.remove('swing', 'bunt', 'run');
  batterTok.querySelector('.fig').setAttribute('transform', lefty ? 'scale(-1 1)' : '');
  place(batterTok, [H[0] + (lefty ? 52 : -52), H[1] - 4]);
  batterTok.style.display = s.over ? 'none' : '';
}

function fielderName(p) {
  if (!cur || cur.half !== 0) return POS_NAMES[p];
  if (p === 1) return `투수 ${PITCHERS[cur.pitcher].name}`;
  const id = LINEUP.find(i => PLAYERS[i].posNo === p);
  return id ? `${POS_NAMES[p]} ${PLAYERS[id].name}` : POS_NAMES[p];
}
function light(p) {
  const g = layers.fielders.querySelector(`[data-pos="${p}"]`);
  g.classList.add('lit'); g.querySelector('.lbl').textContent = fielderName(p);
}
function clearLit() {
  layers.fielders.querySelectorAll('.lit').forEach(g => { g.classList.remove('lit'); g.querySelector('.lbl').textContent = POS_NAMES[g.dataset.pos]; });
  layers.fielders.querySelectorAll('.run,.catch,.throw,.windup').forEach(g => g.classList.remove('run', 'catch', 'throw', 'windup'));
}

function badge(text, at, cls) {
  const g = el('g', { class: `badge ${cls}` }, layers.badges);
  el('text', {}, g).textContent = text;
  const [x, y] = at;
  g.setAttribute('transform', `translate(${Math.min(880, Math.max(120, x))} ${Math.max(90, y - 45)})`);
  tween(260, t => g.setAttribute('opacity', t));
  return g;
}
function trail(a, b, cls = '') {
  const p = el('path', { d: `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, class: `trail ${cls}` }, layers.trails);
  return p;
}

// 주자 한 명을 베이스를 따라 from → to 로
const here = node => (node.hasAttribute('data-x') ? [+node.getAttribute('data-x'), +node.getAttribute('data-y')] : null);
async function runPath(node, from, to, msPerBase = 420) {
  node.classList.add('run');
  for (let b = from; b < to; b++) {
    // 첫 구간은 지금 있는 곳(도루 때 이미 몇 걸음 나간 자리)에서 출발
    const a = (b === from && here(node)) || BASE_POS[BASE_KEYS[b]], c = BASE_POS[BASE_KEYS[b + 1]];
    await tween(msPerBase, t => place(node, lerp(a, c, t)));
  }
  node.classList.remove('run');
}

// 공 날리기
// h0·h1: 출발·도착 높이(손 높이에서 던지고 가슴 높이에서 받는다)
// bounces: 땅볼처럼 땅에 튀는 횟수(hop은 첫 튐 높이). 튈 때마다 onBounce.
async function flyBall(a, b, ms, peak = 0, curve = [0, 0], h0 = 0, h1 = 0, { bounces = 0, hop = 0, onBounce } = {}) {
  setBall(a, h0); showBall(true);
  let hops = 0;
  await tween(ms, t => {
    const p = lerp(a, b, t);
    const bend = 4 * t * (1 - t);
    let h = h0 + (h1 - h0) * t + peak * bend;
    if (bounces) {
      h = h0 * Math.max(0, 1 - t * bounces * 1.5) + hop * (1 - t) * Math.abs(Math.sin(Math.PI * bounces * t));
      const k = Math.min(bounces, Math.floor(t * bounces + 1e-6));
      while (hops < k) { hops++; if (onBounce) onBounce(); }
    }
    setBall([p[0] + curve[0] * bend * t, p[1] + curve[1] * bend], h);
    ballShadow.setAttribute('opacity', ball.getAttribute('opacity') > 0 ? ballShadow.getAttribute('data-op') : 0);
  });
}

const PITCH = {
  fastball: { ms: 380, curve: [0, 0] }, slider: { ms: 470, curve: [70, 0] },
  curve: { ms: 560, curve: [-120, -70] }, changeup: { ms: 620, curve: [0, 0] },
};
const CALL_TEXT = { ball: '볼', strike: '스트라이크', swingMiss: '헛스윙', foul: '파울', buntFoul: '파울' };

// ---------- 타구가 떨어지는 자리 ----------
// 홈에서 본 각도(도: 0 = 정면, + = 1루 쪽)와 거리. 파울 라인은 ±45도.
const polar = (deg, d) => [H[0] + d * Math.sin(deg * Math.PI / 180), H[1] - d * Math.cos(deg * Math.PI / 180)];
const angOf = p => Math.atan2(p[0] - H[0], H[1] - p[1]) * 180 / Math.PI;
const U = (rnd, a, b) => a + (b - a) * rnd();
const FAIR = 43;
const fairA = a => Math.max(-FAIR, Math.min(FAIR, a));
// 같은 야수 쪽 타구라도 매번 다른 곳에: 아웃은 그 야수 근처, 안타는 야수 사이·앞, 장타는 외야 사이·선상 깊숙이
export function hitTarget(c, rnd = Math.random) {
  const f = FIELD_POS[c.pos], fa = angOf(f), fd = Math.hypot(f[0] - H[0], f[1] - H[1]);
  const sgn = fa > 5 ? 1 : fa < -5 ? -1 : (rnd() < .5 ? -1 : 1);
  const outfield = c.pos >= 7;
  if (c.hit === 4) return polar(Math.max(-30, Math.min(30, fa * .8 + U(rnd, -12, 12))), FENCE_R + 120);   // 담장 너머, 화면 안
  if (c.type === 'bunt') return c.pos === 2 ? [H[0] + U(rnd, -35, 35), H[1] - U(rnd, 30, 60)] : lerp(H, f, U(rnd, .35, .65));
  if (c.pos === 2) return [H[0] + U(rnd, -70, 70), H[1] - U(rnd, 15, 70)];   // 포수 앞 뜬공
  if (!c.hit) {
    if (c.type === 'ground') return polar(fairA(fa + U(rnd, -7, 7)), fd + U(rnd, -15, 10));
    return polar(fairA(fa + U(rnd, -6, 6)), Math.min(FENCE_R - 25, fd + (outfield ? U(rnd, -80, 60) : U(rnd, -45, 35))));
  }
  if (c.hit === 1) {
    if (!outfield) return polar(fairA(fa + (rnd() < .5 ? -1 : 1) * U(rnd, 10, 17)), c.type === 'fly' ? U(rnd, 310, 380) : U(rnd, 400, 470));   // 내야수 사이로
    return polar(fairA(fa + U(rnd, -16, 16)), fd - U(rnd, 70, 160));   // 외야수 앞에 뚝
  }
  if (c.hit === 2) {
    const r = rnd();
    return polar(r < .35 ? sgn * U(rnd, 37, FAIR) : r < .7 ? sgn * U(rnd, 13, 24) : fairA(fa + U(rnd, -10, 10)), FENCE_R - U(rnd, 35, 100));
  }
  return polar(sgn * U(rnd, 24, FAIR), FENCE_R - U(rnd, 20, 55));   // 3루타: 구석 깊숙이
}
// 파울: 뒤 그물, 1·3루 관중석, 선 바로 밖(아슬아슬). 번트 파울은 홈 옆으로 데굴데굴.
export function foulTarget(kind = 'foul', rnd = Math.random) {
  const s = rnd() < .5 ? -1 : 1, r = rnd();
  let p;
  if (kind === 'buntFoul') p = polar(s * U(rnd, 55, 85), U(rnd, 50, 130));
  else if (r < .25) p = [H[0] + U(rnd, -150, 150), U(rnd, 940, 985)];
  else if (r < .45) p = polar(s * U(rnd, 46.5, 49), U(rnd, 380, 600));
  else p = polar(s * U(rnd, 52, 80), U(rnd, 160, 520));
  return [Math.max(25, Math.min(975, p[0])), Math.max(25, Math.min(985, p[1]))];
}
// 가장 가까운 외야수(내야를 빠져나간 공을 주우러 감)
function nearestOF(p) { return [7, 8, 9].sort((a, b) => Math.hypot(...FIELD_POS[a].map((v, i) => v - p[i])) - Math.hypot(...FIELD_POS[b].map((v, i) => v - p[i])))[0]; }
function runTo(g, from, to, ms, then) {
  g.classList.add('run');
  return tween(ms, t => g.setAttribute('transform', `translate(${lerp(from, to, t).join(' ')})`)).then(() => { g.classList.remove('run'); if (then) then(); });
}
const OUT_AT = { ground: '1B', dp: '1B', sacBunt: '1B', force: '2B' };

export async function playEvents(events, s, opts = {}) {
  speed = opts.fast ? 0.1 : 1;
  fx = opts.sfx || (() => {});
  const rnd = opts.rnd || Math.random;
  let chased = null;   // 공을 따라 이미 달려간 수비수
  clearLit();
  layers.badges.innerHTML = ''; layers.trails.innerHTML = '';
  let lastContact = null, fieldPos = null;
  let carry = null;   // 주자와 함께 날아가는 송구(끝날 때까지 run 묶음에서 기다림)
  let lead = null;    // 도루 주자가 투구 때 먼저 뛰는 움직임
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.t === 'pitch') {
      const k = PITCH[e.kind], nx = events[i + 1];
      const bunt = (nx?.t === 'contact' && nx.type === 'bunt') || (nx?.t === 'call' && nx.call === 'buntFoul');
      const swing = !bunt && (nx?.t === 'contact' || (nx?.t === 'call' && (nx.call === 'swingMiss' || nx.call === 'foul')));
      if (bunt) batterTok.classList.add('bunt');
      pose(fielderG(1), 'windup', 460);              // 투수 와인드업
      const st = events.find(x => x.t === 'steal'), sr = st && cur.bases[st.from - 1], sn = sr && tokens.get(rkey(sr));
      if (sn) {
        // 도루: 투수가 던지기 시작하면 주자가 먼저 뛴다(포수가 받을 때쯤 반 넘게)
        const a = BASE_POS[BASE_KEYS[st.from]], c = BASE_POS[BASE_KEYS[st.from + 1]];
        sn.classList.add('run');
        lead = tween(330 + k.ms + 380, t => place(sn, lerp(a, c, t * .55)));
      }
      await wait(330);
      if (swing) setTimeout(() => pose(batterTok, 'swing', 700), k.ms * 0.62 * speed);
      await flyBall(FIELD_POS[1], [H[0] + (e.zone ? 0 : 34), H[1] - 6], k.ms, 18, k.curve, 52, 30);
    } else if (e.t === 'call') {
      let at = [H[0], H[1] - 90];
      if (e.call === 'foul' || e.call === 'buntFoul') {
        const bunt = e.call === 'buntFoul', tgt = foulTarget(e.call, rnd), far = Math.hypot(tgt[0] - H[0], tgt[1] - H[1]);
        const ms = bunt ? 800 : 700 + far * 1.2, peak = bunt ? 0 : U(rnd, 120, 280);
        fx('bat', { soft: bunt });
        if (!bunt) fx(far > 300 ? 'fly' : 'liner', { dur: ms * speed / 1000, peak });
        trail(H, tgt, 'foul');
        await flyBall(ballPos(), tgt, ms, peak, [0, 0], 30, 0, bunt ? { bounces: 2, hop: 10, onBounce: () => fx('bounce') } : {});
        at = tgt;   // 판정은 공이 떨어진 자리에
      } else { pose(fielderG(2), 'catch', 500); fx('mitt'); }   // 포수가 받음
      showBall(false);
      badge(CALL_TEXT[e.call] + (at[1] < H[1] - 100 ? '!' : ''), at, 'call');
      await wait(450);
    } else if (e.t === 'hbp') {
      showBall(false); badge('몸에 맞는 공', [H[0], H[1] - 90], 'call'); await wait(450);
    } else if (e.t === 'contact') {
      lastContact = e;
      const tgt = hitTarget(e, rnd);
      // 타구마다 체공 시간과 높이(=공 크기)가 다르다. 아이가 따라 볼 수 있게 넉넉하게.
      const hr = e.hit === 4, ground = e.type === 'ground' || e.type === 'bunt';
      const ms = hr ? 3000 : e.type === 'fly' ? 2200 : e.type === 'line' ? (e.hit >= 2 ? 1300 : 1100) : e.type === 'bunt' ? 1100 : 1400;
      const h1 = ground ? 0 : 12;
      // 가장 높이 뜬 순간에도 공이 화면(위쪽 50) 안에 있게 높이를 줄인다
      let peak = hr ? 560 : e.type === 'fly' ? 380 : e.type === 'line' ? 60 : 0;
      for (let t = 0.05; t < 1; t += 0.05) peak = Math.min(peak, (H[1] + (tgt[1] - H[1]) * t - 30 - (h1 - 30) * t - 50) / (4 * t * (1 - t)));
      trail(H, tgt);
      if (hr) {
        const glow = svg.querySelector('#hrglow'); glow.setAttribute('cx', tgt[0]); glow.setAttribute('cy', tgt[1] + 60);
        tween(ms, t => glow.setAttribute('opacity', t < .7 ? t : (1 - t) * 2.3));
      }
      fx('bat', { soft: e.type === 'bunt' });
      if (hr || e.type === 'fly') fx('fly', { dur: ms * speed / 1000, peak });
      else if (e.type === 'line') fx('liner', { dur: ms * speed / 1000 });
      let sparks = null;
      if (hr) sparks = setInterval(() => {   // 홈런 공은 반짝이 꼬리를 남긴다
        const c = el('circle', { cx: ballPos()[0], cy: ballPos()[1], r: 9 + rnd() * 7, class: 'spark' }, layers.trails);
        setTimeout(() => c.remove(), 700 * speed);
      }, 45 * speed);
      // 공을 치면 바로 뛴다: 타자는 1루 쪽으로, 땅볼·안타면 이번 플레이에 움직이는 주자도 다음 베이스로.
      // 뜬공·직선타 아웃이면 주자는 베이스 근처에서 기다린다.
      const leads = [];
      if (!hr) {
        const bp = here(batterTok) || H, share = ground ? .75 : e.hit ? .6 : .4;
        batterTok.classList.remove('swing', 'bunt'); batterTok.classList.add('run');
        leads.push(tween(ms * .85, t => place(batterTok, lerp(bp, BASE_POS['1B'], t * share))));
        if (ground || e.hit) {
          const movers = new Set(events.filter(x => x.t === 'run' && x.from > 0).map(x => x.from));
          const o = events.find(x => x.t === 'out');
          if (o && (o.how === 'dp' || o.how === 'force') && cur.bases[0]) movers.add(1);
          for (const fb of movers) {
            const rr = cur.bases[fb - 1], n = rr && tokens.get(rkey(rr));
            if (!n) continue;
            const a = BASE_POS[BASE_KEYS[fb]], c = BASE_POS[BASE_KEYS[fb + 1]];
            n.classList.add('run');
            leads.push(tween(ms * .85, t => place(n, lerp(a, c, t * (ground ? .55 : .45)))));
          }
        }
      }
      const flight = flyBall(H, tgt, ms, peak, [0, 0], 30, h1,
        ground ? { bounces: e.type === 'bunt' ? 2 : 3, hop: e.type === 'bunt' ? 12 : 36, onBounce: () => fx('bounce') } : {});
      const fg = !hr && fielderG(e.pos), from = FIELD_POS[e.pos];
      if (fg && e.hit) {
        chased = e.pos;
        if (e.pos < 7 && Math.hypot(tgt[0] - H[0], tgt[1] - H[1]) > 330) {
          // 내야를 빠져나간 공: 내야수는 몸을 날려 보고, 가까운 외야수가 주우러 간다
          setTimeout(() => runTo(fg, from, lerp(from, tgt, .3), ms * .35), ms * .15 * speed);
          const of = nearestOF(tgt), og = fielderG(of);
          setTimeout(() => runTo(og, FIELD_POS[of], lerp(FIELD_POS[of], tgt, .9), ms * .6), ms * .3 * speed);
          setTimeout(() => og.setAttribute('transform', `translate(${FIELD_POS[of].join(' ')})`), (ms + 2600) * speed);
        } else setTimeout(() => runTo(fg, from, lerp(from, tgt, .85), ms * .7), ms * .25 * speed);   // 공을 쫓아 달린다
      } else if (fg) {
        // 아웃: 공이 떨어질 자리까지 달려가 글러브를 든다
        chased = e.pos;
        setTimeout(() => runTo(fg, from, tgt, ms * (ground ? .6 : .75), () => fg.classList.add('catch')), ms * .1 * speed);
      }
      await flight; await Promise.all(leads);
      if (sparks) clearInterval(sparks);
      if (hr) {
        showBall(false); fx('homer');
        svg.classList.add('hr-shake'); setTimeout(() => svg.classList.remove('hr-shake'), 700 * speed);
      } else if (e.hit && Math.abs(angOf(tgt)) > 36) badge('페어!', tgt, 'safe');   // 선 근처에 떨어진 안타
    } else if (e.t === 'field') {
      fieldPos = e.pos; light(e.pos);
      if (lastContact && lastContact.hit !== 4) {
        const g = fielderG(e.pos), from = FIELD_POS[e.pos], to = ballPos();
        g.classList.remove('run');
        if (chased !== e.pos && Math.hypot(to[0] - from[0], to[1] - from[1]) > 30) {
          // 수비수가 공 쪽으로 달려감
          g.classList.add('run');
          await tween(380, t => g.setAttribute('transform', `translate(${lerp(from, to, t * .7).join(' ')})`));
          g.classList.remove('run');
        }
        pose(g, 'catch', 600); fx('mitt');
        setTimeout(() => g.setAttribute('transform', `translate(${from.join(' ')})`), 1400 * speed);
      }
    } else if (e.t === 'throw') {
      if (lead) { await lead; lead = null; }
      const from = e.from === 2 ? [H[0], H[1] + 20] : ballPos(), to = BASE_POS[e.to];
      trail(from, to, 'throw');
      const stealOut = events[i - 1]?.t === 'steal' && !events[i - 1].ok;
      // 도루 성공·희생 플라이: 주자와 공이 함께 움직이고, 주자가 먼저 도착(세이프)
      const together = events[i + 1]?.t === 'run' && ((events[i - 1]?.t === 'steal' && events[i - 1].ok) || (events[i - 1]?.t === 'out' && events[i - 1].how === 'sacFly'));
      const thrower = fielderG(e.from === 2 ? 2 : e.from);
      if (thrower) { thrower.classList.remove('catch'); pose(thrower, 'throw', 400); await wait(120); }
      const p = flyBall(from, to, together ? 700 : 450, 40, [0, 0], 40, 34).then(() => fx('mitt'));
      if (together) { carry = p; continue; }
      // 공과 같이 베이스로 뛰다가 아웃되는 주자(도루 실패, 포스·병살의 1루 주자, 1루 땅볼의 타자)
      const outEv = events.slice(i + 1).find(x => x.t === 'out');
      let chase = null;
      if (stealOut) {
        const f = events[i - 1].from, r = cur.bases[f - 1], n = r && tokens.get(rkey(r));
        chase = [n, (n && here(n)) || BASE_POS[BASE_KEYS[f]], BASE_POS[BASE_KEYS[f + 1]]];
      } else if (outEv && e.to === '2B' && (outEv.how === 'force' || outEv.how === 'dp') && cur.bases[0]) {
        const n = tokens.get(rkey(cur.bases[0]));
        chase = [n, (n && here(n)) || BASE_POS['1B'], BASE_POS['2B']];
      } else if (outEv && e.to === '1B' && ['ground', 'dp', 'sacBunt'].includes(outEv.how)) {
        chase = [batterTok, [+batterTok.getAttribute('data-x'), +batterTok.getAttribute('data-y')], BASE_POS['1B']];
      }
      const node = chase && chase[0];
      if (node) {
        node.classList.add('run');
        await Promise.all([p, tween(450, t => place(node, lerp(chase[1], chase[2], t * .85)))]);
        node.classList.remove('run');
      } else await p;
    } else if (e.t === 'run') {
      const group = [e];
      while (events[i + 1] && events[i + 1].t === 'run') group.push(events[++i]);
      await Promise.all(group.map(r => {
        let node = tokens.get(rkey(r.runner));
        if (r.from === 0) { const at = here(batterTok) || H; node = node || makeRunner(r.runner, at); place(node, at); batterTok.style.display = 'none'; }   // 이미 뛰던 자리에서 이어서
        if (!node) return null;
        if (lastContact && lastContact.hit === 4) node.classList.add('hr');   // 두 팔 번쩍 들고 베이스 한 바퀴
        return runPath(node, r.from, r.to, lastContact && lastContact.hit === 4 ? 420 : 500).then(() => {
          node.classList.remove('hr');
          if (r.to === 4) { node.remove(); tokens.delete(rkey(r.runner)); }
        });
      }).concat(carry ? [carry] : []));
      carry = null;
    } else if (e.t === 'out') {
      showBall(false);
      const at = e.how === 'caught' ? BASE_POS[events.find(x => x.t === 'steal').from === 1 ? '2B' : '3B'] : OUT_AT[e.how] ? BASE_POS[OUT_AT[e.how]] : FIELD_POS[e.pos || fieldPos || 8];
      if (e.how === 'caught') {
        const st = events.find(x => x.t === 'steal'); const r = cur.bases[st.from - 1];
        const node = r && tokens.get(rkey(r)); if (node) { node.remove(); tokens.delete(rkey(r)); }
        if (e.pos) light(e.pos);
      }
      if (['ground', 'dp', 'sacBunt', 'fly', 'line', 'sacFly'].includes(e.how)) batterTok.style.display = 'none';   // 타자 아웃(1루에서, 또는 잡혀서)
      if (e.how === 'dp' || e.how === 'force') { // 1루 주자는 2루에서 아웃
        const r = cur.bases[0], node = r && tokens.get(rkey(r)); if (node) { node.remove(); tokens.delete(rkey(r)); }
      }
      if (e.how === 'dp') badge('아웃!', BASE_POS['2B'], 'out');
      badge(e.how === 'dp' ? '병살!' : '아웃!', at, 'out');
      await wait(500);
    } else if (e.t === 'hit') {
      if (e.bases === 4) hrBurst(e.grand);
      else {
        // 안타 축하: 공이 떨어진 자리에 별가루, 통통 튀는 글자, 작은 환호(장타일수록 크게)
        const at = ballPos(), n = 6 + e.bases * 4;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2, r = 50 + e.bases * 22;
          const st = el('path', { d: 'M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6Z', class: 'star', transform: `translate(${at[0]} ${at[1]})` }, layers.trails);
          tween(520, t => st.setAttribute('transform', `translate(${at[0] + Math.cos(a) * r * t} ${at[1] + Math.sin(a) * r * t}) rotate(${t * 180}) scale(${1.4 - t})`))
            .then(() => st.remove());
        }
        badge(['', '안타!', '2루타!', '3루타!'][e.bases], [at[0], at[1] - 40], 'hit');
        fx('cheer', { size: e.bases });
      }
    } else if (e.t === 'steal' && e.ok) {
      // 성공: 뒤따르는 throw + run 이벤트가 움직임을 맡음
    } else if (e.t === 'strikeout') {
      showBall(false); badge('삼진!', [H[0], H[1] - 150], 'out'); await wait(350);
    } else if (e.t === 'walk') {
      badge('볼넷', [H[0], H[1] - 150], 'safe');
    }
  }
  // 안타·볼넷·도루 성공이면 도착 베이스에 '세이프!'
  const hit = events.find(e => e.t === 'hit' && e.bases < 4), st = events.find(e => e.t === 'steal' && e.ok);
  if (hit) badge('세이프!', BASE_POS[BASE_KEYS[hit.bases]], 'safe');
  if (st) badge('세이프!', BASE_POS[BASE_KEYS[st.from + 1]], 'safe');
  showBall(false);
  await wait(hit || st ? 450 : 150);
  setRunners(s);
  speed = 1;
}

function ballPos() { return [+ball.getAttribute('data-x') || H[0], (+ball.getAttribute('data-y') || H[1])]; }
