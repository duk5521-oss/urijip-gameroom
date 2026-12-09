// 위에서 본 야구장(SVG)과 애니메이션
import { POS_NAMES, PLAYERS, LINEUP, PITCHERS } from './data.js';

const NS = 'http://www.w3.org/2000/svg';
export const BASE_POS = { H: [500, 845], '1B': [705, 640], '2B': [500, 435], '3B': [295, 640] };
export const FIELD_POS = {
  1: [500, 655], 2: [500, 905], 3: [680, 585], 4: [592, 470], 5: [320, 585],
  6: [408, 470], 7: [250, 330], 8: [500, 245], 9: [750, 330],
};
const BASE_KEYS = ['H', '1B', '2B', '3B', 'H'];
const FENCE_R = 650; // 홈에서 담장까지

let svg, layers, ball, ballShadow, batterTok, tokens = new Map(), speed = 1, cur = null;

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
    <radialGradient id="glow"><stop offset="0" stop-color="#FFE08A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>`;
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
    el('circle', { r: 34, class: 'ring' }, g);
    el('circle', { r: 19, class: 'dot' }, g);
    el('text', { y: 50, class: 'lbl' }, g).textContent = POS_NAMES[p];
  }
  batterTok = el('g', { class: 'batter-tok home' }, layers.runners);
  el('circle', { r: 20 }, batterTok);
  el('text', { y: 8, class: 'n' }, batterTok);
  ballShadow = el('ellipse', { rx: 10, ry: 6, fill: '#000', opacity: 0 }, layers.ball);
  ball = el('circle', { r: 11, fill: '#fff', stroke: '#C33', 'stroke-width': 2, opacity: 0 }, layers.ball);
  injectStyle();
}

function arcOnly(r) {
  const a = Math.PI / 4;
  return `M${H[0] - r * Math.sin(a)} ${H[1] - r * Math.cos(a)} A${r} ${r} 0 0 1 ${H[0] + r * Math.sin(a)} ${H[1] - r * Math.cos(a)}`;
}

function injectStyle() {
  if (document.getElementById('field-style')) return;
  const st = document.createElement('style'); st.id = 'field-style';
  st.textContent = `
  .fielder .dot{stroke:#fff;stroke-width:4}
  .fielder.home .dot{fill:#0754A8}.fielder.away .dot{fill:#7E8792}
  .fielder .ring{fill:none;stroke:#FFD23F;stroke-width:6;opacity:0}
  .fielder .lbl{font:28px Ssurround,sans-serif;fill:#fff;text-anchor:middle;paint-order:stroke;stroke:#0C1B33;stroke-width:7;opacity:.8}
  .fielder.lit .ring{opacity:1;animation:ring .7s ease-out}
  .fielder.lit .lbl{font-size:40px;opacity:1;fill:#FFD23F}
  .fielder.lit .dot{r:24}
  @keyframes ring{from{r:70;opacity:0}to{r:34;opacity:1}}
  .runner circle,.batter-tok circle{stroke:#fff;stroke-width:5}
  .runner.home circle,.batter-tok.home circle{fill:#2F7CE0}.runner.away circle,.batter-tok.away circle{fill:#9AA3AD}
  .runner text,.batter-tok text{font:24px Ssurround,sans-serif;fill:#fff;text-anchor:middle}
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
  ball.setAttribute('cx', x); ball.setAttribute('cy', y - h);
  ball.setAttribute('r', 11 + h * 0.06);
  ballShadow.setAttribute('cx', x); ballShadow.setAttribute('cy', y + 4);
}
function showBall(on) { ball.setAttribute('opacity', on ? 1 : 0); ballShadow.setAttribute('opacity', on ? .35 : 0); }

// ---------- 주자 ----------
const rkey = r => `${r.team}-${r.idx}`;
function makeRunner(r, at) {
  const g = el('g', { class: `runner ${r.team ? 'home' : 'away'}`, 'data-runner': rkey(r) }, layers.runners);
  el('circle', { r: 22 }, g);
  el('text', { y: 8 }, g).textContent = r.idx + 1;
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
  batterTok.querySelector('text').textContent = s.order[s.half] + 1;
  place(batterTok, [H[0] + (s.half === 1 ? -48 : 48), H[1] - 8]);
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
async function runPath(node, from, to, msPerBase = 420) {
  for (let b = from; b < to; b++) {
    const a = BASE_POS[BASE_KEYS[b]], c = BASE_POS[BASE_KEYS[b + 1]];
    await tween(msPerBase, t => place(node, lerp(a, c, t)));
  }
}

// 공 날리기
async function flyBall(a, b, ms, peak = 0, curve = [0, 0]) {
  showBall(true);
  await tween(ms, t => {
    const p = lerp(a, b, t);
    const bend = 4 * t * (1 - t);
    setBall([p[0] + curve[0] * bend * t, p[1] + curve[1] * bend], peak * bend);
  });
}

const PITCH = {
  fastball: { ms: 380, curve: [0, 0] }, slider: { ms: 470, curve: [70, 0] },
  curve: { ms: 560, curve: [-120, -70] }, changeup: { ms: 620, curve: [0, 0] },
};
const CALL_TEXT = { ball: '볼', strike: '스트라이크', swingMiss: '헛스윙', foul: '파울', buntFoul: '파울' };

function hitTarget(c) {
  const f = FIELD_POS[c.pos];
  const dir = [f[0] - H[0], f[1] - H[1]], len = Math.hypot(...dir), u = [dir[0] / len, dir[1] / len];
  if (c.hit === 4) return [H[0] + u[0] * (FENCE_R + 120), H[1] + u[1] * (FENCE_R + 120)];
  if (c.hit >= 2) return [H[0] + u[0] * (FENCE_R - 50), H[1] + u[1] * (FENCE_R - 50)];
  if (c.hit === 1 && c.type !== 'bunt') return [f[0] + u[0] * 40 + (c.pos === 8 ? 60 : 0), f[1] + u[1] * 40 + 20];
  return f;
}
const OUT_AT = { ground: '1B', dp: '1B', sacBunt: '1B', force: '2B' };

export async function playEvents(events, s, opts = {}) {
  speed = opts.fast ? 0.1 : 1;
  clearLit();
  layers.badges.innerHTML = ''; layers.trails.innerHTML = '';
  let lastContact = null, fieldPos = null;
  let carry = null;   // 주자와 함께 날아가는 송구(끝날 때까지 run 묶음에서 기다림)
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.t === 'pitch') {
      const k = PITCH[e.kind];
      await flyBall(FIELD_POS[1], [H[0] + (e.zone ? 0 : 34), H[1] - 6], k.ms, 30, k.curve);
    } else if (e.t === 'call') {
      if (e.call === 'foul' || e.call === 'buntFoul') await flyBall(ballPos(), [H[0] + 260, H[1] + 120], 380, 120);
      showBall(false);
      badge(CALL_TEXT[e.call], [H[0], H[1] - 90], 'call');
      await wait(450);
    } else if (e.t === 'hbp') {
      showBall(false); badge('몸에 맞는 공', [H[0], H[1] - 90], 'call'); await wait(450);
    } else if (e.t === 'contact') {
      lastContact = e;
      const tgt = hitTarget(e);
      const ms = e.hit === 4 ? 1500 : e.type === 'fly' ? 1000 : e.type === 'line' ? 520 : e.type === 'bunt' ? 520 : 700;
      const peak = e.hit === 4 ? 420 : e.type === 'fly' ? 300 : e.type === 'line' ? 40 : 0;
      trail(H, tgt);
      if (e.hit === 4) {
        const glow = svg.querySelector('#hrglow'); glow.setAttribute('cx', tgt[0]); glow.setAttribute('cy', tgt[1] + 60);
        tween(1500, t => glow.setAttribute('opacity', t < .7 ? t : (1 - t) * 2.3));
      }
      await flyBall(H, tgt, ms, peak);
      if (e.hit === 4) showBall(false);
    } else if (e.t === 'field') {
      fieldPos = e.pos; light(e.pos);
      if (lastContact && lastContact.hit !== 4) {
        // 수비수가 공 쪽으로 달려감
        const g = layers.fielders.querySelector(`[data-pos="${e.pos}"]`), from = FIELD_POS[e.pos], to = ballPos();
        await tween(260, t => g.setAttribute('transform', `translate(${lerp(from, to, t * .7).join(' ')})`));
        setTimeout(() => g.setAttribute('transform', `translate(${from.join(' ')})`), 1200 * speed);
      }
    } else if (e.t === 'throw') {
      const from = e.from === 2 ? [H[0], H[1] + 20] : ballPos(), to = BASE_POS[e.to];
      trail(from, to, 'throw');
      const stealOut = events[i - 1]?.t === 'steal' && !events[i - 1].ok;
      // 도루 성공·희생 플라이: 주자와 공이 함께 움직이고, 주자가 먼저 도착(세이프)
      const together = events[i + 1]?.t === 'run' && ((events[i - 1]?.t === 'steal' && events[i - 1].ok) || (events[i - 1]?.t === 'out' && events[i - 1].how === 'sacFly'));
      const p = flyBall(from, to, together ? 600 : 380, 40);
      if (together) { carry = p; continue; }
      if (stealOut) {
        const r = cur.bases[events[i - 1].from - 1];
        const node = r && tokens.get(rkey(r));
        if (node) { const a = BASE_POS[BASE_KEYS[events[i - 1].from]], b = BASE_POS[BASE_KEYS[events[i - 1].from + 1]]; await Promise.all([p, tween(380, t => place(node, lerp(a, b, t * .85)))]); }
        else await p;
      } else await p;
    } else if (e.t === 'run') {
      const group = [e];
      while (events[i + 1] && events[i + 1].t === 'run') group.push(events[++i]);
      await Promise.all(group.map(r => {
        let node = tokens.get(rkey(r.runner));
        if (r.from === 0) { node = node || makeRunner(r.runner, [H[0], H[1]]); place(node, H); batterTok.style.display = 'none'; }
        if (!node) return null;
        return runPath(node, r.from, r.to, lastContact && lastContact.hit === 4 ? 380 : 420).then(() => {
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
      if (e.how === 'dp' || e.how === 'force') { // 1루 주자는 2루에서 아웃
        const r = cur.bases[0], node = r && tokens.get(rkey(r)); if (node) { node.remove(); tokens.delete(rkey(r)); }
      }
      if (e.how === 'dp') badge('아웃!', BASE_POS['2B'], 'out');
      badge(e.how === 'dp' ? '병살!' : '아웃!', at, 'out');
      await wait(500);
    } else if (e.t === 'hit') {
      if (e.bases === 4) badge(e.grand ? '만루 홈런!' : '홈런!', [500, 330], 'big');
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

function ballPos() { return [+ball.getAttribute('cx') || H[0], (+ball.getAttribute('cy') || H[1])]; }
