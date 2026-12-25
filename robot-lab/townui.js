// 마을 화면 위 것들: 위쪽 주소 카드 세 장, 집은 카드가 가운데로 크게 떴다 돌아가기, 도구 버튼의 할 일 그림, 길 안내.
// 규칙은 mail.js, 식당과 같이 쓰는 것은 guideui.js. 여기는 어디를 가리킬지만 정한다.
import { mailAction, mailTarget, mailWay } from './mail.js';
import { HOMES } from './neighbors.js';
import { svg, pic, fill, HEART, toolTodos, onPress, restGuide } from './guideui.js';
import { ROOFS, sightImg } from './towndraw.js';

const SHOW = 10;     // 화살표가 떠 있는 시간(초). 집이 멀어 식당(guideui.js)보다 길다
const LOST = 30;     // 든 채로 못 드리면 이만큼마다 화살표가 저절로 뜬다(초). 말로는 재촉하지 않는다
const BIG = 1.6;     // 막 집은 카드가 크게 떠 있는 시간(초)

const DROP = svg('<path d="M24 4C31 15 38 22 38 31a14 14 0 0 1-28 0C10 22 17 15 24 4Z" fill="#5cc4ff" stroke="#0f4c86" stroke-width="3"/><path d="M17 31a7 7 0 0 0 6 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>');
const PARCEL = pic('img/town/parcel.webp', '택배', '#d9a35c');
const TODO = { pick: PARCEL, give: PARCEL + HEART, wrong: PARCEL, save: pic('img/world/town/catHappy.webp', '고양이', '#f0a04a') + HEART, splash: DROP };

// 단서: 볼거리 그림 + 지붕 색을 칠한 지붕 모양, 그 옆에 두 줄 글("시계탑 옆" / "주황 지붕")
const roof = id => `<i class="roof"><svg viewBox="0 0 48 32" aria-hidden="true">${ROOFS[id].map(([d, fill, line]) => `<path d="${d}" fill="${fill || HOMES[id].roof.color}" stroke="${line || '#3a2414'}" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}</svg></i>`;
function clue(id) {
  const { clue: { text, near }, roof: { name } } = HOMES[id], sight = text.slice(0, text.length - name.length).trim();
  return `<span class="pics">${pic(sightImg(near), sight.replace(/ 옆$/, ''), '#8fc7e8')}${roof(id)}</span><span class="say${name.length > 6 ? ' long' : ''}">${sight} <br>${name}</span>`;
}

// root: 탐험 화면(#world. 도구 버튼 .tool이 이미 있다), onHint(집 id): 카드를 눌렀으니 단서를 읽어 달라, reading(집 id): 노바가 지금 그 단서를 읽나
export function createTownUi(root, state, { onHint, reading } = {}) {
  const t = state.town;
  const board = document.createElement('div');
  board.className = 'orders addr';
  root.append(board);
  root.classList.add('mailing');

  let time = 0, talking = false;
  let tap = null;      // 화살표를 띄운 택배 { home, until }
  let big = null;      // 크게 뜬 카드 { el, until }
  const at = i => t.parcels[i];

  // ── 주소 카드 ── 칸(버튼)은 그대로 두고 속만 바꾼다. heard: 단서를 들었나, next: 들었으면 화살표가 저절로 뜰 때
  const cards = t.parcels.map((_, i) => {
    const b = document.createElement('button');
    b.className = 'order';
    b.type = 'button';
    const c = { i, b, key: '', p: null, heard: false, next: null };
    onPress(b, () => {
      const p = at(i);
      if (!p || p.state === 'done') return;
      if (c.heard || talking) tap = { home: p.home, until: time + SHOW };   // 처음엔 단서만. 노바가 말하는 중이면 말없이 화살표만
      if (talking) return;
      if (onHint) onHint(p.home);
    });
    board.append(b);
    return c;
  });
  function drawCard(c) {
    const p = at(c.i), key = p.home + p.state;
    if (p !== c.p) {   // 새 택배
      const fresh = !!c.p;
      Object.assign(c, { p, heard: false, next: null });
      fill(c.b, `${clue(p.home)}<i class="ok" aria-hidden="true">✔</i>`);
      c.b.classList.remove('new');
      if (fresh) { void c.b.offsetWidth; c.b.classList.add('new'); }
    }
    if (key === c.key) return;
    c.key = key;
    const held = p.state === 'held';
    c.b.classList.toggle('held', held);
    c.b.classList.toggle('done', p.state === 'done');
    const { text } = HOMES[p.home].clue;
    c.b.setAttribute('aria-label', p.state === 'done' ? `${text}, 배달했어요` : `${text}${held ? ', 들고 있는 택배' : ''}. 단서 듣기`);
    if (held && c.next === null) { c.next = time + LOST; grow(c); }   // 집으면 노바가 단서를 읽어 준다(app.js)
  }
  // 막 집은 카드: 가운데로 크게 떴다가 제자리로. 그림일 뿐이라 손가락은 그대로 지나간다(그동안에도 조종된다)
  const shrink = () => { if (big) big.el.remove(); big = null; };
  function grow(c) {
    shrink();
    const el = document.createElement('div'), to = c.b.getBoundingClientRect(), o = root.getBoundingClientRect();
    el.className = 'bigcard';
    el.setAttribute('aria-hidden', 'true');
    fill(el, clue(c.p.home));
    root.append(el);
    const from = el.getBoundingClientRect(), mid = r => [r.left + r.width / 2, r.top + r.height / 2];
    const [x, y] = mid(to), cx = o.left + el.offsetLeft, cy = o.top + el.offsetTop;   // left·top 50%가 가운데
    el.style.setProperty('--dx', `${Math.round(x - cx)}px`);
    el.style.setProperty('--dy', `${Math.round(y - cy)}px`);
    el.style.setProperty('--k', String(Math.max(0.1, to.height / (el.offsetHeight || from.height || 1)).toFixed(3)));
    big = { el, until: time + BIG };
  }

  // ── 도구 버튼의 할 일 그림, 쉬면 안내 ──
  const todos = toolTodos(root, side => { const a = mailAction(state, side); return a && { act: a.act, key: a.act, html: () => TODO[a.act] }; });
  const rest = restGuide(root, state);

  // 가리킬 칸 { x, y }과, 그것이 화면 밖일 때 먼저 갈 길목(ahead)
  const point = home => {
    const g = mailTarget(state, home);
    return g && { ...g, ahead: mailWay(state, [g.x, g.y]).ahead };
  };
  return {
    // now: 탐험이 돈 시간(초), busy: 노바가 말하는 중인가
    update(now, busy) {
      time = now; talking = !!busy;
      rest.update(now, busy);
      cards.forEach(drawCard);
      for (const c of cards) {   // 읽는 단서의 카드는 살짝 튄다. 읽어 준 다음부터가 들은 것이다
        const on = !!reading && reading(c.p.home);
        if (on) c.heard = true;
        c.b.classList.toggle('reading', on);
      }
      if (tap && (now >= tap.until || !t.parcels.some(p => p.home === tap.home && p.state !== 'done'))) tap = null;
      for (const c of cards) {   // 다른 화살표가 떠 있으면 끝나기를 기다린다
        if (c.p.state !== 'held' || tap || now < c.next) continue;
        c.next = now + LOST;
        tap = { home: c.p.home, until: now + SHOW };
      }
      if (big && now >= big.until) shrink();
      todos.draw();
    },
    // 화살표가 가리킬 칸 { x, y, ahead } 또는 null
    arrow: () => (tap ? point(tap.home) : rest.resting() ? point() : null),
    bump() { board.classList.remove('bump'); void board.offsetWidth; board.classList.add('bump'); },
    pause: shrink,   // 도감을 열면 크게 뜬 카드는 바로 제자리로
    destroy() {
      rest.destroy();
      todos.destroy();
      board.remove();
      shrink();
      root.classList.remove('mailing');
    },
  };
}
