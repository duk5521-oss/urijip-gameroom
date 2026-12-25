// 바다 생물의 움직임과 발견: DOM·타이머를 쓰지 않는 모듈(시간은 모두 dt초). 그리기는 creatureart.js.
// 좌표는 칸 단위. x, y는 생물이 떠 있는 바닥 자리(가운데), z는 바닥에서 뜬 높이다.
// 지역 데이터: life [{ species, mode: 'still', x, y } | { species, mode: 'roam'|'pass', area }]와 species가 붙은 물건(미션 생물).
import { SPECIES } from './creatures.js';
import { reducedMotion } from './fx.js';

const TAU = Math.PI * 2;
const PHOTO_GAP = 8;      // 한 마리는 8초에 한 번만 찍힌다
const REACT = 1.2;        // 반응 동작 길이(초)
const REACT_WAIT = 0.45;  // 찍힌 뒤 이만큼 있다가 반응한다(찍힌 모습이 먼저 보이게)
const REACT_GAP = 4, NEAR = 1.6;   // 바짝 다가가면 다시 반응한다(4초에 한 번)
const TUBE_HIDE = 1.5;    // 관벌레가 숨어 있는 시간
const FORGET = 4;         // 문어는 로봇이 4칸 밖으로 가면 다시 숨는다
const PASS_EVERY = [20, 35], PASS_SEE = 6, PASS_OVER = 4.5;   // 고래: 지나가는 간격(초), 찍히는 거리(화면을 모를 때), 지도 밖에서 시작하는 거리
// 고래 그림(머리가 오른쪽)을 꼬리부터 0.5칸 띠 14개로 나눈 몸의 위아래 끝(칸, 그림 가운데에서). 화면에 몇 %나 보이는지 어림한다
const WHALE = [[-2.19, -1.21], [-2.03, 1.18], [-1.69, 1.51], [-1.64, 2.18], [-1.74, 2.13], [-0.77, 1.9], [-0.86, 2.15], [-0.94, 2.09], [-1.04, 1.71], [-1.14, 1.61], [-1.24, 1.52], [-1.35, 1.47], [-1.39, 1.4], [-1.37, 0.99]];
const DOTS = WHALE.flatMap(([a, b], i) => { const n = Math.round((b - a) / 0.25); return Array.from({ length: n }, (_, k) => [i / 2 - 3.25, a + (k + 0.5) * (b - a) / n]); });
// PEEK보다 적게 보이면 없는 셈, GOOD만큼 보이면 바로 찰칵. 그 사이면 더 보일 때를 기다린다(가장 길게 PATIENCE초). 울음은 머리가 들어오기 CRY_LEAD칸 전에. AHEAD: 앞을 내다보는 칸
const PEEK = 0.11, GOOD = 0.25, PATIENCE = 2.5, CRY_LEAD = 1.5, AHEAD = 6, HALF = 3.4;
// 종류마다: z 뜬 높이, v 빠르기(칸/초), turn 도는 빠르기(라디안/초), beat 젓는 박자(라디안/초), inset 구역 끝에서 띄우는 거리
const MOVE = {
  turtle: { z: 0.55, v: 0.75, turn: 1.3, beat: 2.2, inset: 1 }, manta: { z: 0.75, v: 1.05, turn: 0.95, beat: 2.4, inset: 1.2 },
  dumbo: { z: 0.55, v: 0.45, turn: 1.5, beat: 3, inset: 1 }, giantsquid: { z: 0.5, v: 0.95, turn: 0.9, beat: 1.9, inset: 2.2 },
  spermwhale: { z: 0, v: 2.1, turn: 0, beat: 1.3, inset: 0 },
  clownfish: { z: 0.3 }, seahorse: { z: 0.1 }, atolla: { z: 0.35 }, nautilus: { z: 0.35 }, vampire: { z: 0.35 }, anglerfish: { z: 0.35 },
};
const ROOTED = ['clownfish', 'octopus', 'tubeworm', 'seahorse'];   // 말미잘·바위·관·해초를 떠나지 않는 것
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => a - TAU * Math.round(a / TAU);
const ease = (v, to, step) => (v < to ? Math.min(to, v + step) : Math.max(to, v - step));

// calm: 동작 줄이기(반응으로 움직이는 폭을 1/3로)
export function createLife(region, { rand = Math.random, calm = reducedMotion() } = {}) {
  const K = calm ? 1 / 3 : 1;
  const R = (a, b) => a + rand() * (b - a);
  const areas = region.areas || [];
  const src = [...(region.life || []), ...(region.items || []).filter(i => i.species).map(i => ({ species: i.species, mode: 'still', x: i.x, y: i.y }))];
  const list = src.map((l, i) => {
    const m = { z: 0, v: 0, turn: 0, beat: 1, inset: 0, ...MOVE[l.species] };
    const box = areas.find(a => a.id === l.area) || null;
    const c = {
      species: l.species, mode: l.mode, prop: l.prop || null, w: SPECIES[l.species].w, m, box,
      x: 0, y: 0, z: m.z,
      bx: 0, by: 0,             // 밀리기 전 자리(제자리 생물은 집)
      ox: 0, oy: 0, gx: 0,      // 집에서 벗어난 만큼(밀림·놀람), 옆걸음으로 가려는 만큼
      a: R(0, TAU), tx: 0, ty: 0, left: 0, flee: 0, fa: 0,
      rot: 0, dir: rand() < 0.5 ? -1 : 1, turn: 1, ph: R(0, TAU), seed: i * 1.37,
      walk: 0, show: 0, hide: 0, lit: 0,
      react: -1, wait: 0, lastReact: -Infinity,   // react: 반응이 시작된 지 지난 초(-1이면 쉬는 중), wait: 반응까지 남은 초
      t: 0, seen: false, near: false, lastPhoto: -Infinity,
      sheen: 1, cried: false, shot: false, most: 0, peek: 0,   // 고래: 은은한 빛의 세기, 울었나, 찍을 때가 됐나, 가장 많이 보인 비율, 보인 초
      on: l.mode !== 'pass', next: l.mode === 'pass' ? R(6, 14) : 0,
    };
    if (l.mode === 'still') { c.bx = l.x + 0.5; c.by = l.y + 0.5; }
    else if (l.mode === 'roam') { c.bx = R(box.x + m.inset, box.x + box.w - m.inset); c.by = R(box.y + m.inset, box.y + box.h - m.inset); }
    else { c.bx = passX(c, 0); c.by = -PASS_OVER; }
    c.turn = c.dir;
    c.x = c.bx; c.y = c.by;
    return c;
  });

  // 고래가 지나는 길: 해구(구역 안 구덩이 칸)의 가운데를 따라 살짝 휘어진다
  function passX(c, y) {
    if (c.mid == null) {
      let sum = 0, n = 0;
      region.map.forEach(row => [...row].forEach((t, x) => { if (t === 'p' && x >= c.box.x && x < c.box.x + c.box.w) { sum += x + 0.5; n++; } }));
      c.mid = n ? sum / n : c.box.x + c.box.w / 2;
    }
    return c.mid + Math.sin(y * 0.22) * 0.5;
  }

  const heading = (c, y) => (c.down ? 1 : -1) * Math.PI / 2 - Math.cos(y * 0.22) * 0.11;   // 머리부터 해구를 따라간다

  // 다음에 갈 곳. 로봇이 같은 구역에 있으면 가끔 궁금해서 곁을 지나간다
  function pick(c, s) {
    const a = c.box, m = c.m;
    const x0 = a.x + m.inset, x1 = a.x + a.w - m.inset, y0 = a.y + m.inset, y1 = a.y + a.h - m.inset;
    const curious = s && s.x > a.x && s.x < a.x + a.w && s.y > a.y && s.y < a.y + a.h && rand() < 0.45;
    c.tx = clamp(curious ? s.x + R(-2.2, 2.2) : R(x0, x1), x0, x1);
    c.ty = clamp(curious ? s.y + R(-1.6, 1.6) : R(y0, y1), y0, y1);
    c.left = R(5, 9);
  }

  function roam(c, dt, s) {
    const m = c.m, a = c.box;
    c.left -= dt; c.flee = Math.max(0, c.flee - dt);
    if (c.left <= 0 || Math.hypot(c.tx - c.bx, c.ty - c.by) < 0.8) pick(c, s);
    const want = c.flee > 0 ? c.fa : Math.atan2(c.ty - c.by, c.tx - c.bx), d = wrap(want - c.a), most = m.turn * dt * (c.flee > 0 ? 4 : 1);
    c.a = wrap(c.a + clamp(d, -most, most));
    c.ph += dt * m.beat * (c.flee > 0 ? 2 : 1);
    // 저을 때 쑥 나가고 미끄러질 때 느려진다. 인사하며 도는 동안은 거의 멈춘다
    const v = m.v * (0.6 + 0.8 * (0.5 + 0.5 * Math.sin(c.ph))) * (c.flee > 0 ? 1 + 1.6 * K : c.react >= 0 && c.species === 'turtle' ? 0.15 : 1);
    const nx = c.bx + Math.cos(c.a) * v * dt, ny = c.by + Math.sin(c.a) * v * 0.65 * dt;   // 비스듬히 내려다본 바닥이라 위아래는 조금 느리게
    c.bx = clamp(nx, a.x + 0.4, a.x + a.w - 0.4); c.by = clamp(ny, a.y + 0.4, a.y + a.h - 0.4);
    if (c.bx !== nx || c.by !== ny) { c.flee = 0; pick(c, null); }
    // 옆모습: 가는 쪽을 본다(거의 위아래로 갈 때는 보던 쪽 그대로). 오르내릴 때 몸을 기울인다
    if (Math.abs(Math.cos(c.a)) > 0.3) c.dir = Math.cos(c.a) > 0 ? 1 : -1;
    const tilt = Math.atan2(Math.sin(c.a) * 0.65, Math.max(0.35, Math.abs(Math.cos(c.a)))) * 0.55;
    c.rot += (tilt - c.rot) * Math.min(1, dt * 3);
  }

  function pass(c, dt) {
    const H = region.map.length;
    c.next -= dt;
    if (!c.on) {
      if (c.next > 0) return;
      c.on = true; c.down = !c.down; c.next = R(...PASS_EVERY);
      c.by = c.down ? -PASS_OVER : H + PASS_OVER;
      c.cried = c.shot = false; c.most = c.peek = 0;
    }
    c.ph += dt * c.m.beat;
    c.by += (c.down ? 1 : -1) * c.m.v * (0.9 + 0.2 * Math.sin(c.ph)) * dt;
    c.bx = passX(c, c.by);
    c.dir = 1;
    c.rot = heading(c, c.by) + Math.sin(c.ph) * 0.03;
    if (c.down ? c.by > H + PASS_OVER : c.by < -PASS_OVER) c.on = false;
  }

  function still(c, dt, s) {
    c.ph += dt * 2;
    // 가까이 온 로봇을 바라본다
    if (s && c.react < 0 && Math.hypot(s.x - c.x, s.y - c.y) < 4.5 && Math.abs(s.x - c.x) > 0.5) c.dir = s.x > c.x ? 1 : -1;
    // 옆걸음(키다리게)·뒤로 헤엄(앵무조개): 반응하는 동안 옆으로 갔다가 조금 쉬고 천천히 돌아온다
    if (c.species === 'spidercrab' || c.species === 'nautilus') {
      const pulse = c.species === 'nautilus' ? 0.35 + 1.3 * Math.max(0, Math.sin(c.react / REACT * TAU * 3)) : 1;   // 뿅, 뿅, 뿅
      const was = c.ox;
      if (c.react >= 0) c.ox = ease(c.ox, c.gx, dt * 1.15 * K * pulse);
      else if (c.t - c.lastReact > 3) c.ox = ease(c.ox, 0, dt * 0.45);
      c.walk = dt ? Math.min(1, Math.abs(c.ox - was) / dt) : 0;
    }
  }

  // 로봇이 바로 곁에 오면 살짝 비켜난다(제자리 생물은 비켰다가 돌아온다). 뿌리내린 것은 그대로
  function shy(c, dt, s) {
    if (ROOTED.includes(c.species) || c.mode === 'pass') return;
    const dx = c.x - s.x, dy = c.y - s.y, d = Math.hypot(dx, dy);
    if (d < 0.9) {
      const k = (0.9 - d) * 3 * dt / (d || 1);
      if (c.mode === 'roam') { c.bx += (dx || 0.1) * k; c.by += dy * k; } else { c.ox = clamp(c.ox + (dx || 0.1) * k, -0.9, 0.9); c.oy = clamp(c.oy + dy * k, -0.6, 0.6); }
    } else if (c.mode === 'still') {
      c.oy = ease(c.oy, 0, dt * 0.3);
      if (c.species !== 'spidercrab' && c.species !== 'nautilus') c.ox = ease(c.ox, 0, dt * 0.3);
    }
  }

  const startReact = (c, wait) => { if (c.react < 0 && c.wait <= 0) c.wait = wait; };

  function reaction(c, dt, ev) {
    if (c.react >= 0) {
      c.react += dt;
      if (c.react >= (c.species === 'tubeworm' ? TUBE_HIDE : REACT)) { c.react = -1; c.lastReact = c.t; }
    } else if (c.wait > 0 && (c.wait -= dt) <= 0) {
      c.react = 0; c.wait = 0;
      if (c.species === 'spidercrab') c.gx = c.dir * -0.95 * K;                    // 로봇 반대쪽으로 옆걸음
      if (c.species === 'nautilus') c.gx = c.dir * -1.05 * K;                      // 보던 쪽 반대로(뒤로)
      if (c.species === 'giantsquid') { c.flee = 1; c.fa = c.a; }                // 먹물을 남기고 휙
      ev.push({ type: 'react', species: c.species });
    }
    const on = c.react >= 0;
    if (c.species === 'tubeworm') c.hide = ease(c.hide, on ? 1 : 0, dt * (on ? 7 : 1.6));     // 쏙 들어가고 천천히 나온다
    if (c.species === 'clownfish') c.hide = ease(c.hide, on ? K : 0, dt * (on ? 4 : 1.8) * K);
    c.lit = Math.max(0, c.lit - dt / 1.6);
    c.turn = ease(c.turn, c.dir, dt * 6);
  }

  // 고래가 (x, y)에 있을 때 몸이 화면(v)에 보이는 비율(0~1)
  function part(c, x, y, rot, v) {
    const co = Math.cos(rot), si = Math.sin(rot);
    let n = 0;
    for (const [a, b] of DOTS) { const X = x + a * co - b * si, Y = y + a * si + b * co; if (X > v.x && X < v.x + v.w && Y > v.y && Y < v.y + v.h) n++; }
    return n / DOTS.length;
  }
  // 앞으로 AHEAD칸 가는 동안 가장 많이 보일 비율(길이 휘어 있어서 1칸씩 짚어 본다)
  function soon(c, v) {
    let best = 0;
    for (let i = 1; i <= AHEAD; i++) { const y = c.y + (c.down ? i : -i); best = Math.max(best, part(c, passX(c, y), y, heading(c, y), v)); }
    return best;
  }
  // 로봇이 고래 몸에서 얼마나 떨어졌나로 은은한 빛의 세기를 정한다: 몸 위에 겹치면 0, 2.2칸 밖이면 1(로봇 위로 고래 무늬가 비치지 않게)
  function apart(c, s) {
    const co = Math.cos(c.rot), si = Math.sin(c.rot);
    let d = Infinity;
    for (const [a, b] of DOTS) d = Math.min(d, Math.hypot(c.x + a * co - b * si - s.x, c.y + a * si + b * co - s.y));
    return clamp((d - 1) / 1.2, 0, 1);
  }
  // 고래를 찍을 때가 됐나. 화면을 모르면(view 없음) 6칸 안. 지나갈 때 한 번 운다: 화면에 들어올 무렵(안 보일 고래는 안 운다), 화면을 모르면 나타날 때
  function whale(c, d, dt, s, v, ev) {
    c.sheen = apart(c, s);
    const cry = near => { c.cried = true; ev.push({ type: 'pass', species: c.species, near }); };
    if (!v) { if (!c.cried) cry(Math.abs(s.x - c.mid) < 9); return d <= PASS_SEE; }
    if (c.shot) return true;
    if (c.y + HALF < v.y - CRY_LEAD || c.y - HALF > v.y + v.h + CRY_LEAD) return false;
    const now = part(c, c.x, c.y, c.rot, v), next = soon(c, v);
    if (!c.cried && Math.max(now, next) >= PEEK) cry(true);
    if (now >= PEEK) c.peek += dt;
    const leaving = c.most >= PEEK && now > 0.03 && now < c.most * 0.9 && next <= c.most;   // 로봇이 달아나거나 고래가 지나쳐서 줄어드는 중
    c.most = Math.max(c.most, now);
    c.shot = now >= GOOD || (now >= PEEK && (next <= now * 1.05 || c.peek > PATIENCE)) || leaving;
    if (c.shot && !c.cried) cry(true);
    return c.shot;
  }

  // 보이는 반경에 새로 들어오면 찰칵. 바짝 다가오면 반응
  function sense(c, dt, s, sightR, view, ev) {
    const d = c.on ? Math.hypot(c.x - s.x, c.y - s.y) : Infinity;
    const reach = sightR + (c.mode === 'roam' ? Math.max(0, c.w - 2) / 2 : 0);   // 몸이 크면 끝이 먼저 보인다
    const seen = c.mode === 'pass' ? c.on && whale(c, d, dt, s, view, ev) : d <= reach + 1e-9, near = d <= NEAR;
    if (seen && !c.seen && c.t - c.lastPhoto >= PHOTO_GAP) {
      c.lastPhoto = c.t;
      ev.push({ type: 'photo', species: c.species, x: c.x, y: c.y });
      startReact(c, REACT_WAIT);
    } else if (near && !c.near && c.t - c.lastReact >= REACT_GAP) startReact(c, 0.05);
    c.seen = seen; c.near = near;
    if (c.species === 'octopus') {
      if (seen) c.awake = true; else if (d > FORGET) c.awake = false;
      c.show = ease(c.show, c.awake ? 1 : 0, dt / 0.9);
    }
  }

  return {
    list,
    // s: 로봇 자리({x, y}). sightR: 지금 보이는 반경(칸). view: 화면에 보이는 칸 범위({x, y, w, h}). 고래는 커서 어둠 속에서도 보이니 화면에 걸치면 찍힌다(view가 없으면 6칸 안)
    update(dt, s, sightR, view) {
      const ev = [];
      for (const c of list) {
        c.t += dt;
        if (c.mode === 'roam') roam(c, dt, s);
        else if (c.mode === 'pass') pass(c, dt);
        else still(c, dt, s);
        if (!c.on) { c.seen = c.near = false; continue; }
        shy(c, dt, s);
        c.x = c.bx + c.ox; c.y = c.by + c.oy;
        if (c.mode === 'roam') {   // 비켜나도 구역 안
          c.x = c.bx = clamp(c.x, c.box.x + 0.4, c.box.x + c.box.w - 0.4);
          c.y = c.by = clamp(c.y, c.box.y + 0.4, c.box.y + c.box.h - 0.4);
        }
        reaction(c, dt, ev);
        sense(c, dt, s, sightR, view, ev);
      }
      return ev;
    },
    // 로봇이 (x, y)에서 도구를 썼다: 가까운 생물은 놀라 피한다(다치지 않는다)
    startle(x, y) {
      for (const c of list) {
        const d = Math.hypot(c.x - x, c.y - y);
        if (!c.on || c.mode === 'pass' || d > 2) continue;
        if (c.mode === 'roam') { c.flee = 1; c.fa = Math.atan2(c.y - y, c.x - x); }
        else startReact(c, 0.05);
      }
    },
  };
}
