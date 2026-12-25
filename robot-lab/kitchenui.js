// 로봇 식당의 화면 위 것들: 위쪽 주문표 세 칸, 도구 버튼 귀퉁이의 할 일 그림, 길 안내(누른 주문·오래 쉼).
// 규칙은 cook.js, 화살표 그리기는 kitchendraw.js. 여기는 어디를 가리킬지만 정한다.
import { actionAt, nextTarget } from './cook.js';
import { DISHES, FOODS, GUESTS, dishOf } from './dishes.js';
import { COLOR } from './kitchendraw.js';

const SHOW = 4;      // 주문표를 누르면 화살표가 뜨는 시간(초)
const REST = 10;     // 이만큼 쉬면 다음 할 일을 알려 준다(초)

// 할 일 그림 가운데 음식·재료가 아닌 것
const svg = body => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
const POUR = svg('<path d="M24 4C31 15 38 22 38 31a14 14 0 0 1-28 0C10 22 17 15 24 4Z" fill="#ffeeb8" stroke="#8a5a1a" stroke-width="3"/><path d="M17 31a7 7 0 0 0 6 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>');
const FLIP = svg('<ellipse cx="24" cy="36" rx="17" ry="8" fill="#e8a93a" stroke="#8a4c12" stroke-width="3"/><path d="M9 22C12 6 35 5 38 19" fill="none" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/><path d="M27 17l12 9 6-15Z" fill="#c2410c"/>');
const DOWN = '<i class="mk">' + svg('<path d="M24 44L6 24h11V5h14v19h11Z" fill="#ffc21a" stroke="#4a2600" stroke-width="4" stroke-linejoin="round"/>') + '</i>';
const TURN = '<i class="mk">' + svg('<path d="M8 20A17 17 0 0 1 39 15M40 28A17 17 0 0 1 9 33" fill="none" stroke="#ffc21a" stroke-width="7" stroke-linecap="round"/><path d="M45 6v15H31ZM3 42V27h14Z" fill="#ffc21a"/>') + '</i>';
const HEART = '<i class="mk">' + svg('<path d="M24 42C-4 22 10 4 24 15 38 4 52 22 24 42Z" fill="#ff5d86" stroke="#fff" stroke-width="4"/>') + '</i>';
// 그림 하나. 다 받을 때까지, 그리고 못 받으면 색 동그라미와 이름이 대신한다(fill)
const pic = (src, name, color) => `<img src="${src}" alt="" draggable="false" data-name="${name}" data-c="${color}">`;
const foodPic = id => pic(FOODS[id].img, FOODS[id].name, COLOR[id]);
const dishPic = id => pic(DISHES[id].img, DISHES[id].name, COLOR[DISHES[id].food] || '#e8a93a');
const guestPic = (g, src) => pic(src, g.name.split(' ').pop(), '#c98a4b');   // 얼굴 칸은 좁아서 '곰'처럼 짧게
function fill(el, html) {
  el.innerHTML = html;
  for (const img of el.querySelectorAll('img')) {
    const p = document.createElement('span'), b = document.createElement('b');
    p.className = 'plain';
    p.style.setProperty('--c', img.dataset.c);
    b.textContent = img.dataset.name;
    p.append(b);
    img.addEventListener('error', () => img.replaceWith(p), { once: true });
    if (img.complete && img.naturalWidth) continue;   // 이미 받아 둔 그림은 바로(깜빡이지 않게)
    img.before(p);
    img.style.display = 'none';
    img.addEventListener('load', () => { p.remove(); img.style.display = ''; }, { once: true });
  }
}

// 할 일 a(cook.js actionAt) → 그림
function todoArt(s, a) {
  const o = a.target, held = s.kitchen.hold[a.i];
  switch (a.act) {
    case 'pour': return POUR;
    case 'flip': return FLIP;
    case 'plate': return dishPic(dishOf(o.food));
    case 'top': return foodPic(held.id) + DOWN;
    case 'putback': return foodPic(held.id) + TURN;
    case 'swap': return foodPic(o.food) + TURN;
    case 'serve': return dishPic(held.id) + HEART;
    case 'take': return foodPic(o.food);
    default: {   // refuse: 손이 꽉 찼다. 든 것을 흐리게 보여 준다
      const h = s.kitchen.hold[0];
      return h ? (h.kind === 'dish' ? dishPic : foodPic)(h.id) : '';
    }
  }
}

// root: 탐험 화면(#world. 도구 버튼 .tool이 이미 있다), onHint(음식 id): 주문을 눌렀다
export function createKitchenUi(root, state, { onHint } = {}) {
  const k = state.kitchen;
  const board = document.createElement('div');
  board.className = 'orders';
  root.append(board);
  root.classList.add('cooking');

  const open = seat => seat.mood === 'wait' || seat.mood === 'enter';
  let time = 0, touched = null, busyNow = false;   // touched: 마지막으로 만진 때
  let tap = null;       // 누른 주문 { dish, until }
  let resting = false;
  const pos = { x: state.x, y: state.y };
  const touch = () => { touched = time; resting = false; };

  // ── 주문표 ── 칸(버튼)은 그대로 두고 속만 바꾼다(누르고 있던 손가락을 놓치지 않게)
  const cards = k.seats.map(seat => {
    const b = document.createElement('button');
    b.className = 'order';
    b.type = 'button';
    const ask = () => {
      if (!open(seat)) return;
      tap = { dish: seat.dish, until: time + SHOW };
      if (onHint) onHint(seat.dish);
    };
    // 조이스틱을 쥔 채 다른 손가락으로도 눌린다. 초점을 가져가지 않는다
    b.addEventListener('pointerdown', e => { e.preventDefault(); ask(); });
    b.addEventListener('click', e => { if (e.detail === 0) ask(); });   // 키보드·보조 기기
    board.append(b);
    return { seat, b, key: '' };
  });
  function drawCard(c) {
    const { seat, b } = c, g = GUESTS[seat.guest], wait = open(seat), d = DISHES[wait ? seat.dish : seat.ate || seat.dish];
    const key = [seat.guest, d && d.id, wait].join();
    if (key === c.key) return;
    const fresh = wait && c.key !== '';
    c.key = key;
    b.classList.toggle('done', !wait);
    fill(b, `<span class="face">${guestPic(g, wait ? g.wait : g.happy)}</span><span class="dish">${dishPic(d.id)}</span><i class="ok" aria-hidden="true">✔</i>`);
    b.setAttribute('aria-label', wait ? `${g.name}, ${d.name} 주문. 재료가 어디 있는지 듣기` : `${g.name}, 다 드렸어요`);
    b.classList.remove('new');
    if (fresh) { void b.offsetWidth; b.classList.add('new'); }   // 새 주문은 통 튀어나온다
  }

  // ── 도구 버튼의 할 일 그림 ──
  const todos = [...root.querySelectorAll('.tool')].map(btn => {
    const el = document.createElement('span');
    el.className = 'todo';
    el.hidden = true;
    btn.append(el);
    return { side: btn.dataset.side, el, key: '' };
  });
  function drawTodo(t) {
    const a = actionAt(state, t.side), held = a && k.hold[a.i];
    const key = a ? [a.act, a.target.food, held && held.id, a.act === 'refuse' && k.hold[0] && k.hold[0].id].join() : '';
    if (key === t.key) return;
    t.key = key;
    t.el.hidden = !a;
    if (!a) { delete t.el.dataset.act; t.el.innerHTML = ''; return; }
    t.el.dataset.act = a.act;
    fill(t.el, todoArt(state, a));
  }

  root.addEventListener('pointerdown', touch, true);
  window.addEventListener('keydown', touch);

  return {
    // now: 탐험이 돈 시간(초), busy: 노바가 말하는 중인가
    update(now, busy) {
      time = now; busyNow = !!busy;
      if (touched === null) touched = now;
      const [dx, dy] = state.stick || [0, 0];
      if (dx || dy || state.x !== pos.x || state.y !== pos.y) touch();
      pos.x = state.x; pos.y = state.y;
      if (now - touched >= REST && !busyNow) resting = true;
      if (busyNow) resting = false;
      if (tap && (now >= tap.until || !k.seats.some(o => open(o) && o.dish === tap.dish))) tap = null;
      cards.forEach(drawCard);
      todos.forEach(drawTodo);
    },
    // 화살표가 가리킬 칸 { x, y } 또는 null
    arrow() {
      const t = tap ? nextTarget(state, tap.dish) : resting ? nextTarget(state) : null;
      return t && { x: t.x, y: t.y };
    },
    bump() { board.classList.remove('bump'); void board.offsetWidth; board.classList.add('bump'); },
    destroy() {
      root.removeEventListener('pointerdown', touch, true);
      window.removeEventListener('keydown', touch);
      for (const t of todos) t.el.remove();
      board.remove();
      root.classList.remove('cooking');
    },
  };
}
