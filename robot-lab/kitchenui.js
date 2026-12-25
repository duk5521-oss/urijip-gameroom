// 로봇 식당의 화면 위 것들: 위쪽 주문 카드 셋, 남은 접시, 도구 버튼 귀퉁이의 할 일 그림, 길 안내, 은쟁반.
// 규칙은 cook.js, 마을과 같이 쓰는 것과 화살표는 guideui.js, 기구와 손님의 몸짓은 kitchendraw.js.
import { actionAt, judge, nextTarget, readySeat } from './cook.js';
import { DISHES, FOODS, GUESTS, MYSTERY, STAGES, TOOLS } from './dishes.js';
import { PARTS } from './parts.js';
import { COLOR, UNVEIL, kitchenEvent, kitchenHint } from './kitchendraw.js';
import { SHOW, svg, pic, fill, DOWN, TURN, HEART, toolTodos, onPress, restGuide } from './guideui.js';

// 할 일 그림 가운데 음식·재료가 아닌 것
const FLIP = svg('<ellipse cx="24" cy="36" rx="17" ry="8" fill="#e8a93a" stroke="#8a4c12" stroke-width="3"/><path d="M9 22C12 6 35 5 38 19" fill="none" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/><path d="M27 17l12 9 6-15Z" fill="#c2410c"/>');
const FIRE = svg('<path d="M25 3c3 9 14 14 14 27a15 15 0 0 1-30 0c0-7 4-10 6-16 3 2 4 5 4 8 4-4 7-10 6-19Z" fill="#ff7a1c" stroke="#a83200" stroke-width="3" stroke-linejoin="round"/><path d="M24 24c2 5 7 7 7 13a7 7 0 0 1-14 0c0-5 5-7 7-13Z" fill="#ffe04a"/>');
const SPIN = svg('<path d="M8 14c6-7 26-7 32 0M12 24c5-6 19-6 24 0M17 34c3-4 11-4 14 0" fill="none" stroke="#1787c9" stroke-width="6" stroke-linecap="round"/><path d="M44 5v14H31ZM40 17l-2 13-9-7ZM35 28l-3 12-8-7Z" fill="#1787c9"/>');
const STIR = svg('<path d="M10 20a15 9 0 0 1 28 2M39 30a15 9 0 0 1-29 1" fill="none" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/><path d="M44 12v14H31ZM4 40V27h13Z" fill="#c2410c"/>');
const QUEST = svg('<circle cx="24" cy="24" r="21" fill="#7a4fd0" stroke="#fff" stroke-width="4"/><path d="M17 18c1-9 15-8 14 1-1 5-7 5-7 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="36" r="3" fill="#fff"/>');
const ASK = `<i class="mk">${QUEST}</i>`;
const CHECK = svg('<circle cx="24" cy="24" r="21" fill="#1fae52" stroke="#fff" stroke-width="4"/><path d="M14 25l7 8 14-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>');
const STAR = svg('<path d="M24 3l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 18l15-1Z" fill="#ffd23f" stroke="#b86d00" stroke-width="3" stroke-linejoin="round"/>');
const PLATE = svg('<circle cx="24" cy="24" r="20" fill="currentColor" stroke="#fff" stroke-width="4"/><circle cx="24" cy="24" r="10" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>');

const foodPic = id => pic(FOODS[id].img, FOODS[id].name, COLOR[id]);
const dishPic = id => (id === MYSTERY ? pic(`img/kitchen/${MYSTERY}.webp`, '수수께끼', '#8a5bd8') : pic(DISHES[id].img, DISHES[id].name, COLOR[DISHES[id].foods.find(f => f !== 'dough')]));
const toolPic = id => pic(TOOLS[id].img, TOOLS[id].name, '#aab2bd');
const guestPic = (g, src) => pic(src, g.name.split(' ').pop(), '#c98a4b');   // 얼굴 칸은 좁아서 '곰'처럼 짧게
const heldPic = h => (h.kind === 'dish' ? dishPic : foodPic)(h.id);

// 할 일 a(cook.js actionAt) → 그림
function todoArt(s, a) {
  const k = s.kitchen, o = a.target, held = k.hold[a.i];
  switch (a.act) {
    case 'cook': return o.tool === 'mixer' ? SPIN : FIRE;
    case 'short': { const { missing } = judge(k, o); return foodPic(missing[0]) + ASK; }   // 이 재료가 아직 없다
    case 'odd': { const { dish } = judge(k, o); return dish ? dishPic(dish) + ASK : QUEST; }   // 아무도 안 시킨 조합: 만들 수 있는 음식이면 그 음식, 아니면 물음표
    case 'flip': return FLIP;
    case 'stir': return STIR;
    case 'plate': return dishPic(o.dish);
    case 'put': case 'gulp': return heldPic(held) + DOWN;
    case 'putback': return foodPic(held.id) + TURN;
    case 'swap': return foodPic(o.food) + TURN;
    case 'serve': return dishPic(held.id) + HEART;
    case 'take': return foodPic(o.food);
    default: {   // refuse: 손이 꽉 찼거나 손님이 바라는 것이 아니다. 든 것을 흐리게 보여 준다
      const h = held || k.hold[0];
      return h ? heldPic(h) : '';
    }
  }
}

const replay = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };   // 움직임을 처음부터
const TRAY = 4200;   // 은쟁반이 나와서 들어가기까지(ms). style.css .tray와 같은 시간
// 은쟁반과 천 걷기의 소리와 말(ms, app.js가 쓴다). lid: 뚜껑이 덜컹거리기 시작(0.4초 뒤 열림, style.css lidWait), gift: 파츠가 떠오름(giftUp),
// talk: 뚜껑 소리가 지나가고 이름이 뜰 때 노바가 말한다. cloth: 마지막 천이 날아가기 시작해서 다 걷힐 때까지. 그다음에 새 메뉴 이야기
// mystery·short·no: 수수께끼 요리가 펑 터진 다음, 모자란 재료가 튄 다음, 손님이 "으음" 하고 난 다음에 말한다
export const CUES = { lid: 550, gift: 1050, talk: 1500, cloth: UNVEIL * 1000, mystery: 700, short: 450, no: 550 };
const HOLD = 12000;  // 말(hold)이 안 끝나도 은쟁반은 이 시간(ms)이면 들어간다

// root: 탐험 화면(#world. 도구 버튼 .tool이 이미 있다), onHint(음식 id): 주문을 눌렀다
export function createKitchenUi(root, state, { onHint } = {}) {
  const k = state.kitchen;
  const board = document.createElement('div'), plates = document.createElement('div');
  board.className = 'orders';
  plates.className = 'plates';
  plates.setAttribute('role', 'img');
  root.append(board, plates);
  root.classList.add('cooking');

  const open = seat => seat.mood === 'wait' || seat.mood === 'enter';
  let time = 0, alive = true;
  let tap = null;       // 누른 주문 { dish, until }

  // ── 주문 카드 ── 칸(버튼)은 그대로 두고 속만 바꾼다(누르고 있던 손가락을 놓치지 않게). 높이는 늘 같다(바뀌면 지도가 다시 맞춰진다)
  const cards = k.seats.map(seat => {
    const b = document.createElement('button');
    b.className = 'order';
    b.type = 'button';
    onPress(b, () => call(seat));
    board.append(b);
    return { seat, b, key: '', look: '' };
  });
  // 이 손님의 주문을 읽는다(카드를 눌렀을 때). 카드와 재료 선반·기구가 빛나고 화살표가 뜬다
  function call(seat) {
    if (!open(seat)) return;
    const { id, foods, tool } = DISHES[seat.dish];
    tap = { dish: id, until: time + SHOW };
    k.tap = id;   // 규칙도 이 주문을 먼저 본다
    kitchenHint(state, foods, [tool], tap.until);
    if (onHint) onHint(id);
  }
  function drawCard(c) {
    const { seat, b } = c, g = GUESTS[seat.guest], wait = open(seat), d = DISHES[wait ? seat.dish : seat.ate || seat.dish];
    const key = [seat.guest, d.id, wait].join();
    if (key !== c.key) {
      const fresh = wait && c.key !== '';
      c.key = key; c.look = '';
      fill(b, `<span class="dish">${dishPic(d.id)}</span><span class="face">${guestPic(g, wait ? g.wait : g.happy)}</span>`
        + `<span class="foods">${d.foods.map(f => `<i data-food="${f}">${foodPic(f)}</i>`).join('')}</span><span class="toolpic">${toolPic(d.tool)}</span>`
        + `<span class="ready">${CHECK}<b>준비됨</b></span><i class="ok" aria-hidden="true">${CHECK}</i>`);
      b.setAttribute('aria-label', wait ? `${g.name}, ${d.name} 주문. 재료는 ${d.foods.map(f => FOODS[f].name).join(', ')}, 기구는 ${TOOLS[d.tool].name}` : `${g.name}, 다 드렸어요`);
      b.classList.toggle('done', !wait);
      b.classList.remove('new', 'wrong');
      if (fresh) replay(b, 'new');   // 새 주문은 통 튀어나온다
    }
    b.classList.toggle('called', wait && !!tap && tap.dish === d.id);
    drawState(c, d, wait);
  }
  // 기구에 넣은 재료, 준비됨, 만드는 중, 들고 있음
  function drawState(c, d, wait) {
    const mine = wait ? k.devices.filter(o => o.tool === d.tool) : [], ready = mine.some(o => readySeat(k, o) === c.seat);
    const held = wait && k.hold.some(h => h.id === d.id), making = held || mine.some(o => o.state !== 'idle' && o.dish === d.id);
    const put = mine.filter(o => o.state === 'idle' && o.foods.every(f => d.foods.includes(f))).sort((a, b) => b.foods.length - a.foods.length)[0];
    const has = making ? d.foods : put ? put.foods : [], look = [ready, held, making, ...has].join();
    if (look === c.look) return;
    c.look = look;
    c.b.classList.toggle('ready', ready);
    c.b.classList.toggle('making', making);
    c.b.classList.toggle('held', held);
    for (const el of c.b.querySelectorAll('.foods [data-food]')) el.classList.toggle('in', has.includes(el.dataset.food));
  }

  // ── 남은 접시 ── 다음 파츠의 그림자와, 거기까지 채울 접시. 다 받은 뒤에는 다섯 접시마다 별
  let plateKey = '';
  function drawPlates() {
    const next = STAGES.find(o => o.at > k.stage), from = next ? k.stage : k.stage + Math.floor((k.served - k.stage) / 5) * 5, all = next ? next.at - from : 5, full = Math.min(all, k.served - from);
    const key = [next && next.part, all, full].join();
    if (key === plateKey) return;
    const more = plateKey !== '';
    plateKey = key;
    fill(plates, `<span class="next">${next ? pic(PARTS[next.part].img, PARTS[next.part].name, '#22303c') : STAR}</span><span class="slots">${Array.from({ length: all }, (_, i) => `<i class="slot${i < full ? ' full' : ''}">${PLATE}</i>`).join('')}</span>`);
    plates.setAttribute('aria-label', `${next ? '다음 선물' : '별'}까지 손님 ${all - full}명`);
    if (more) replay(plates, 'bump');
  }

  // ── 도구 버튼의 할 일 그림, 쉬면 안내 ──
  const todos = toolTodos(root, side => {
    const a = actionAt(state, side), held = a && k.hold[a.i];
    if (!a) return null;
    const j = a.act === 'cook' && !readySeat(k, a.target) && judge(k, a.target), lack = j && j.missing, act = lack ? 'short' : j ? 'odd' : a.act;
    return { act, key: [act, a.target.id, a.target.dish, lack && lack[0], j && j.dish, held && held.id, act === 'refuse' && k.hold[0] && k.hold[0].id].join(), html: () => todoArt(state, { ...a, act }) };
  });
  const rest = restGuide(root, state);

  // ── 은쟁반 ── 떠 있는 것: { el, end }
  let tray = null;
  // part가 없으면 파츠 없는 축하: 쟁반 위에 새 음식들이, 그것도 없으면 별이 나온다
  function reward({ part, dishes, hold } = {}) {
    if (!alive) return Promise.resolve();
    if (tray) tray.end();
    const el = document.createElement('div'), p = PARTS[part], menu = (dishes || []).filter(d => DISHES[d]);
    el.className = 'tray';
    el.setAttribute('role', 'status');
    fill(el, `<div class="shine"></div><div class="silver"><img class="base" src="img/kitchen/tray.webp" alt=""><span class="gift${p ? '' : ' feast'}">${p ? pic(p.img, p.name, '#36c8ff') : menu.map(dishPic).join('') || STAR}</span><img class="lid" src="img/kitchen/lid.webp" alt=""></div>`
      + `<b class="nm">${p ? p.name : menu.length ? '새 음식!' : '최고예요!'}</b><div class="menu">${(p ? menu : []).map((d, i) => `<span style="--i:${i}">${dishPic(d)}</span>`).join('')}</div>`);
    root.append(el);
    return new Promise(resolve => {
      let timer = null, late = null;
      const mine = tray = { end() { clearTimeout(timer); clearTimeout(late); el.remove(); if (tray === mine) tray = null; resolve(); } };
      // 뚜껑이 열리고 다 보여 준 뒤, hold(노바의 말)도 끝나면 물러난다
      const shown = new Promise(r => { timer = setTimeout(r, TRAY - 400); });
      const said = Promise.race([Promise.resolve(hold).catch(() => {}), new Promise(r => { late = setTimeout(r, HOLD - 400); })]);
      Promise.all([shown, said]).then(() => {
        if (tray !== mine) return;
        el.classList.add('out');
        timer = setTimeout(mine.end, 400);
      });
    });
  }

  // 잠깐 하는 움직임(wrong·jump): 끝나면 뗀다. 남아 있으면 초록 빛을 막고 손님 얼굴을 가린다. 끝났다는 알림이 안 오는 기기는 시간으로
  const flashes = new Map(), ENDS = { orderNo: 'wrong', picJump: 'jump', dishJump: 'jump' };
  function calmDown(el, name) { clearTimeout(flashes.get(el)); flashes.delete(el); el.classList.remove(name); }
  function flash(el, name) {
    clearTimeout(flashes.get(el));
    replay(el, name);
    flashes.set(el, setTimeout(calmDown, 1800, el, name));
  }
  board.addEventListener('animationend', e => { if (ENDS[e.animationName]) calmDown(e.target, ENDS[e.animationName]); });

  // 틀렸을 때: 그 손님의 카드가 흔들리고, 살펴볼 그림(재료·기구, 둘 다 아니면 음식)이 튄다. seat: 자리 id
  function wrong(seat, foods = [], tool = null) {
    const c = cards.find(o => o.seat.id === seat);
    if (!c || !open(c.seat)) return;
    c.b.classList.remove('new');
    flash(c.b, 'wrong');
    const mine = foods.map(f => c.b.querySelector(`.foods [data-food="${f}"]`)).filter(Boolean);
    const jump = tool ? ['.toolpic'] : foods.length ? ['.foods'] : ['.dish'];
    for (const el of !tool && mine.length ? mine : jump.map(q => c.b.querySelector(q))) if (el) flash(el, 'jump');
  }

  return {
    // now: 탐험이 돈 시간(초), busy: 노바가 말하는 중인가
    update(now, busy) {
      time = now;
      rest.update(now, busy);
      if (tap && (now >= tap.until || !k.seats.some(o => open(o) && o.dish === tap.dish))) tap = null;
      cards.forEach(drawCard);
      drawPlates();
      todos.draw();
    },
    // 게임 이벤트(cook.js, openStage의 open까지). world.js가 하나씩 넘긴다
    event(e) {
      kitchenEvent(state, e, time);
      if (e.type === 'short') { wrong(e.seat, e.missing); kitchenHint(state, e.missing, [], time + 3); }   // 빠진 재료 선반이 반짝인다
      else if (e.type === 'no') wrong(e.seat);
      else if (e.type === 'mystery') {
        const seat = k.seats.find(o => o.id === e.seat), tool = e.why === 'tool' && seat ? DISHES[seat.dish].tool : null;
        wrong(e.seat, e.wrong, tool);
        if (tool) kitchenHint(state, [], [tool], time + SHOW);   // 맞는 기구가 반짝인다
      }
    },
    wrong,
    // 카드를 누른 것과 똑같이 주문 하나를 읽는다: 눌러 둔 주문, 없으면 첫 손님
    call() { const seats = k.seats.filter(open), seat = seats.find(o => o.dish === k.tap) || seats[0]; if (seat) call(seat); },
    // 은쟁반: 뚜껑이 열리고 파츠와 이름, 새 음식들이 나온다. 다 끝나면(hold를 주면 그것까지 끝나면) 풀리고, destroy하면 바로 풀린다
    reward,
    // 화살표가 가리킬 칸 { x, y } 또는 null
    arrow() {
      const t = tap ? nextTarget(state, tap.dish) : rest.resting() ? nextTarget(state) : null;
      return t && { x: t.x, y: t.y };
    },
    bump() { replay(board, 'bump'); },
    destroy() {
      alive = false;
      if (tray) tray.end();
      flashes.forEach(clearTimeout);
      rest.destroy();
      todos.destroy();
      board.remove();
      plates.remove();
      root.classList.remove('cooking');
    },
  };
}
