// 식당과 마을이 같이 쓰는 안내: 도구 버튼 귀퉁이의 할 일 그림, 쉬면 뜨는 길 안내, 화살표, 그림이 없을 때의 이름.
// 무엇을 할지는 cook.js·mail.js가, 어디를 가리킬지는 kitchenui.js·townui.js가 정한다.
import { reducedMotion } from './fx.js';
import { passable, tileAt } from './play.js';

export const SHOW = 4;      // 카드를 누르면 화살표가 뜨는 시간(초)
const REST = 10;            // 이만큼 쉬면 다음 할 일을 알려 준다(초)

// ── 할 일 그림 ──
export const svg = body => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
export const DOWN = '<i class="mk">' + svg('<path d="M24 44L6 24h11V5h14v19h11Z" fill="#ffc21a" stroke="#4a2600" stroke-width="4" stroke-linejoin="round"/>') + '</i>';
export const TURN = '<i class="mk">' + svg('<path d="M8 20A17 17 0 0 1 39 15M40 28A17 17 0 0 1 9 33" fill="none" stroke="#ffc21a" stroke-width="7" stroke-linecap="round"/><path d="M45 6v15H31ZM3 42V27h14Z" fill="#ffc21a"/>') + '</i>';
export const HEART = '<i class="mk">' + svg('<path d="M24 42C-4 22 10 4 24 15 38 4 52 22 24 42Z" fill="#ff5d86" stroke="#fff" stroke-width="4"/>') + '</i>';
// 그림 하나. 다 받을 때까지, 그리고 못 받으면 색 동그라미와 이름이 대신한다(fill)
export const pic = (src, name, color) => `<img src="${src}" alt="" draggable="false" data-name="${name}" data-c="${color}">`;
export function fill(el, html) {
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

// 도구 버튼(root 안의 .tool)마다 할 일 그림을 단다. look(어느 손) → { act, key, html } 또는 null. key가 바뀔 때만 다시 그린다
export function toolTodos(root, look) {
  const todos = [...root.querySelectorAll('.tool')].map(btn => {
    const el = document.createElement('span');
    el.className = 'todo';
    el.hidden = true;
    btn.append(el);
    return { side: btn.dataset.side, el, key: '' };
  });
  return {
    draw() {
      for (const t of todos) {
        const a = look(t.side), key = a ? a.key : '';
        if (key === t.key) continue;
        t.key = key;
        t.el.hidden = !a;
        if (!a) { delete t.el.dataset.act; t.el.innerHTML = ''; continue; }
        t.el.dataset.act = a.act;
        fill(t.el, a.html());
      }
    },
    destroy() { for (const t of todos) t.el.remove(); },
  };
}

// 카드를 누르면 ask(). 조이스틱을 쥔 채 다른 손가락으로도 눌린다. 초점을 가져가지 않는다
export function onPress(b, ask) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); ask(); });
  b.addEventListener('click', e => { if (e.detail === 0) ask(); });   // 키보드·보조 기기
}

// ── 쉬면 안내 ── update를 부른 뒤 resting()이 true면 다음 할 일을 가리킨다. 만지거나 움직이거나 노바가 말하면 다시 센다
export function restGuide(root, state) {
  let time = 0, touched = null, resting = false;   // touched: 마지막으로 만진 때
  const pos = { x: state.x, y: state.y };
  const touch = () => { touched = time; resting = false; };
  root.addEventListener('pointerdown', touch, true);
  window.addEventListener('keydown', touch);
  return {
    update(now, busy) {
      time = now;
      if (touched === null) touched = now;
      const [dx, dy] = state.stick || [0, 0];
      if (dx || dy || state.x !== pos.x || state.y !== pos.y) touch();
      pos.x = state.x; pos.y = state.y;
      if (now - touched >= REST && !busy) resting = true;
      if (busy) resting = false;
    },
    resting: () => resting,
    destroy() {
      root.removeEventListener('pointerdown', touch, true);
      window.removeEventListener('keydown', touch);
    },
  };
}

// ── 화살표 ──
const TAU = Math.PI * 2, sin = Math.sin;
const calm = reducedMotion() ? 0.3 : 1;   // 동작 줄이기: 흔들림을 줄인다
export const HEAD = 0.66;       // 식당 손님 머리 꼭대기: 식탁 칸 위로(칸)
export function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * l, y + sin(a) * l); }
  ctx.fill();
}
// 번갈아 반짝이는 별 셋
export function twinkles(ctx, cx, cy, R, now) {
  for (let i = 0; i < 3; i++) {
    const a = Math.max(0, sin(now * 3.4 + i * 2.1)), x = cx + Math.cos(i * 2.2 + 0.6) * R, y = cy + sin(i * 2.2 + 0.6) * R * 0.6;
    ctx.fillStyle = `rgba(120,70,0,${a * 0.5})`; star(ctx, x, y, R * 0.34 * a);
    ctx.fillStyle = `rgba(255,250,205,${a})`; star(ctx, x, y, R * 0.27 * a);
  }
}
// 목표 칸 위로 화살표 끝까지의 높이(칸): 앉은 손님은 말풍선 위, 마을 이웃은 머리 위, 선반은 택배 위
function tipOf(s, t) {
  const at = o => o.x === t.x && o.y === t.y, r = s.region;
  if (s.kitchen && s.kitchen.seats && s.kitchen.seats.find(at)) return HEAD + 1.32;
  if (s.town && r.homes.some(h => h.host[0] === t.x && h.host[1] === t.y)) return 1.2;
  if (s.town && r.post.y === t.y && t.x >= r.post.x - 0.5 && t.x < r.post.x + r.post.w) return 1.25;
  return 0;
}
// 칸 (x, y)에서 이 로봇이 땅으로 걸어 나갈 수 있는 옆 칸 쪽 [dx, dy]. 아래를 먼저 본다
const wayOut = (s, x, y) => [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([a, b]) => passable(s, tileAt(s, x + a, y + b), false)
  && !s.crates.some(c => Math.abs(c.x - x - a) < 1 && Math.abs(c.y - y - b) < 1)) || [0, 1];
// t: { x, y }(칸). 목표가 보이면 그 위에서 통통, 안 보이면 로봇 곁에서 그쪽을 가리킨다.
// t.ahead [x, y](마을): 먼저 갈 길목. 로봇 곁 화살표는 이쪽을 가리키고, 목표가 보여도 담이나 물을 돌아가야 하면 함께 뜬다.
// rects: 화면 단추 자리 [[x0, y0, x1, y1]](그 밑에 깔린 목표는 안 보이는 것으로 친다)
export function drawArrow(ctx, s, v, t, sx, sy, Z, now, rects = []) {
  const tx = sx(t.x + 0.5), ty = sy(t.y + 0.5), bottom = v.port ? v.h - v.pad : v.h, hop = Math.abs(sin(now * 4)) * Z * 0.16 * calm;
  const inside = (x, y, m) => x > m && x < v.w - m && y > m && y < bottom - m && !rects.some(r => x > r[0] - m / 2 && x < r[2] + m / 2 && y > r[1] - m / 2 && y < r[3] + m / 2);
  const x = sx(s.x), y = sy(s.y) - Z * (0.3 + s.alt * 0.8), r = Z * 1.2 + hop, dx = t.x + 0.5 - s.x, dy = t.y + 0.5 - s.y;
  const a = t.ahead ? Math.atan2(t.ahead[1] + 0.5 - s.y, t.ahead[0] + 0.5 - s.x) : Math.atan2(ty - y, tx - x), seen = inside(tx, ty, Z * 0.35);
  ctx.save();
  if (!seen || (t.ahead && Math.hypot(dx, dy) > 1.5 && Math.cos(a - Math.atan2(dy, dx)) < 0.8)) arrow(ctx, x + Math.cos(a) * r, y + sin(a) * r, a, Z * 0.62);
  if (seen) {
    const p = (now * 0.9) % 1;
    ctx.strokeStyle = `rgba(255,214,60,${1 - p})`; ctx.lineWidth = Math.max(3, Z * 0.07);
    ctx.beginPath(); ctx.ellipse(tx, ty + Z * 0.1, Z * (0.5 + p * 0.35), Z * (0.42 + p * 0.3), 0, 0, TAU); ctx.stroke();
    twinkles(ctx, tx, ty, Z * 0.62, now);
    const up = tipOf(s, t), tip = ty - Z * (up || 0.62);
    // 막 내린 엘리베이터를 다시 타야 한다: 한 걸음 나왔다가 다시 들어가라고 화살표가 나갈 수 있는 옆 칸으로 나갔다 돌아온다
    if (s.town && (s.region.links || []).some(l => l.from[0] === t.x && l.from[1] === t.y) && Math.floor(s.x) === t.x && Math.floor(s.y) === t.y) {
      const q = (now * 0.55) % 1, out = q < 0.45, k = out ? q / 0.45 : 1 - (q - 0.45) / 0.55, far = Z * (0.55 + 0.75 * k + (out ? 0.62 : 0));
      const [ax, ay] = wayOut(s, t.x, t.y);
      arrow(ctx, tx + ax * far, ty + ay * far, Math.atan2(ay, ax) + (out ? 0 : Math.PI), Z * 0.62);
      ctx.restore();
      return;
    }
    const onBot = !up && Math.abs(s.x - t.x - 0.5) < 0.7 && s.y < t.y && s.y > t.y - 1.8;   // 위에 로봇이 서 있으면 아래에서 가리킨다
    if (!onBot && inside(tx, tip - Z * 0.3, Z * 0.2)) arrow(ctx, tx, tip - hop, Math.PI / 2, Z * 0.62);
    else arrow(ctx, tx, ty + Z * 0.62 + hop, -Math.PI / 2, Z * 0.62);   // 위에 자리가 없으면 아래에서 위로
  }
  ctx.restore();
}
// 끝이 (x, y)에 닿고 a쪽을 가리키는 통통한 화살표(길이 L)
function arrow(ctx, x, y, a, L) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath();
  for (const [u, w] of [[0, 0], [-0.52, 0.42], [-0.52, 0.18], [-1, 0.18], [-1, -0.18], [-0.52, -0.18], [-0.52, -0.42]]) ctx.lineTo(u * L, w * L);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4a2600'; ctx.lineWidth = L * 0.24; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = L * 0.13; ctx.stroke();
  ctx.fillStyle = '#ffc21a'; ctx.fill();
  ctx.restore();
}
