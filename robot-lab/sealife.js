// 바다 생물의 움직임과 발견: DOM·타이머 없는 순수 모듈(시간은 모두 dt초). 그리기는 creatureart.js.
// 좌표는 칸 단위. x, y는 생물이 떠 있는 바닥 자리(가운데), z는 바닥에서 뜬 높이다.
// 지역 데이터: life [{ species, mode: 'still', x, y } | { species, mode: 'roam'|'pass', area }]와 species가 붙은 물건(미션 생물).
import { SPECIES } from './creatures.js';

const TAU = Math.PI * 2;
const PHOTO_GAP = 8;      // 한 마리는 8초에 한 번만 찍힌다
const REACT = 1.2;        // 반응 동작 길이(초)
const REACT_WAIT = 0.45;  // 찍힌 뒤 이만큼 있다가 반응한다(찍힌 모습이 먼저 보이게)
const REACT_GAP = 4, NEAR = 1.6;   // 바짝 다가가면 다시 반응한다(4초에 한 번)
const TUBE_HIDE = 1.5;    // 관벌레가 숨어 있는 시간
const FORGET = 4;         // 문어는 로봇이 4칸 밖으로 가면 다시 숨는다
const PASS_EVERY = [20, 35], PASS_SEE = 6, PASS_OVER = 4.5;   // 고래: 지나가는 간격(초), 찍히는 거리(화면을 모를 때), 지도 밖에서 시작하는 거리
// 고래 몸통이 가운데에서 뻗은 만큼(칸: 지느러미를 뺀 좌우, 머리에서 꼬리까지 위아래)과 화면에 걸쳐야 하는 만큼(칸, 넓이는 칸²).
// 좌우가 1칸보다 작은 까닭: 폭 7칸인 세로 화면의 지도 오른쪽 끝에서는 몸통이 0.8칸쯤만 걸친다. 울음은 머리가 들어오기 조금 전에
const BODY = { x: 1.35, y: 3.3 }, PEEK = { x: 0.5, y: 2, area: 2 }, CRY_LEAD = 1.5, AHEAD = 6;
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

export function createLife(region, { rand = Math.random } = {}) {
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
    const v = m.v * (0.6 + 0.8 * (0.5 + 0.5 * Math.sin(c.ph))) * (c.flee > 0 ? 2.6 : c.react >= 0 && c.species === 'turtle' ? 0.15 : 1);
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
      c.cried = false;
    }
    c.ph += dt * c.m.beat;
    c.by += (c.down ? 1 : -1) * c.m.v * (0.9 + 0.2 * Math.sin(c.ph)) * dt;
    c.bx = passX(c, c.by);
    c.dir = 1;
    c.rot = (c.down ? 1 : -1) * Math.PI / 2 - Math.cos(c.by * 0.22) * 0.11 + Math.sin(c.ph) * 0.03;   // 머리부터 해구를 따라간다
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
      if (c.react >= 0) c.ox = ease(c.ox, c.gx, dt * 1.15 * pulse);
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
      if (c.species === 'spidercrab') c.gx = c.dir * -0.95;                      // 로봇 반대쪽으로 옆걸음
      if (c.species === 'nautilus') c.gx = c.dir * -1.05;                        // 보던 쪽 반대로(뒤로)
      if (c.species === 'giantsquid') { c.flee = 1; c.fa = c.a; }                // 먹물을 남기고 휙
      ev.push({ type: 'react', species: c.species });
    }
    const on = c.react >= 0;
    if (c.species === 'tubeworm') c.hide = ease(c.hide, on ? 1 : 0, dt * (on ? 7 : 1.6));     // 쏙 들어가고 천천히 나온다
    if (c.species === 'clownfish') c.hide = ease(c.hide, on ? 1 : 0, dt * (on ? 4 : 1.8));
    c.lit = Math.max(0, c.lit - dt / 1.6);
    c.turn = ease(c.turn, c.dir, dt * 6);
  }

  // 고래 몸통이 자리 (x, y)에 있을 때 화면(v)에 걸친 만큼(칸). 떨어져 있으면 0보다 작다
  const lapX = (x, v) => Math.min(x + BODY.x, v.x + v.w) - Math.max(x - BODY.x, v.x);
  const lapY = (y, v) => Math.min(y + BODY.y, v.y + v.h) - Math.max(y - BODY.y, v.y);
  // 고래가 (x, y)에 있으면 눈에 띌 만큼 화면에 걸치나
  const shows = (x, y, v) => { const w = lapX(x, v), h = lapY(y, v); return w > PEEK.x && h > PEEK.y && w * h > PEEK.area; };
  // 곧 화면에 보일까: 길이 휘어 있어서 앞으로 갈 AHEAD칸을 1칸씩 짚어 본다
  function willShow(c, v) {
    for (let i = 0; i <= AHEAD; i++) {
      const y = c.y + (c.down ? i : -i);
      if (shows(passX(c, y), y, v)) return true;
    }
    return false;
  }
  // 고래가 보이나. 지나갈 때 한 번 운다: 화면을 알면 들어올 무렵(화면에 안 보일 고래는 안 운다), 모르면 나타날 때
  function whale(c, d, s, v, ev) {
    if (!c.cried && (!v || (lapY(c.y, v) > -CRY_LEAD && willShow(c, v)))) { c.cried = true; ev.push({ type: 'pass', species: c.species, near: !!v || Math.abs(s.x - c.mid) < 9 }); }
    return v ? shows(c.x, c.y, v) : d <= PASS_SEE;
  }

  // 보이는 반경에 새로 들어오면 찰칵. 바짝 다가오면 반응
  function sense(c, dt, s, sightR, view, ev) {
    const d = c.on ? Math.hypot(c.x - s.x, c.y - s.y) : Infinity;
    const reach = sightR + (c.mode === 'roam' ? Math.max(0, c.w - 2) / 2 : 0);   // 몸이 크면 끝이 먼저 보인다
    const seen = c.mode === 'pass' ? c.on && whale(c, d, s, view, ev) : d <= reach + 1e-9, near = d <= NEAR;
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
