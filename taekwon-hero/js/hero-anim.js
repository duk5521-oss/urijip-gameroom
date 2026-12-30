// 태권 번개 움직임: 달리기 8장 + 점프 8장(hero-anim.webp, 4x4칸)을 상황에 맞게 골라 이어 주고, 몸의 눌림과 기울기를 용수철처럼 부드럽게 바꾼다.
// 물리(runner.js)는 건드리지 않고 보이는 모습만 정한다.
import { JUMP_V, SPEED, groundH } from './runner.js';

export const CELL = { w: 480, h: 480, ax: 250, base: 445, k: 0.34 / 420 };   // 칸 크기, 몸 가운데 x, 발 닿는 줄, 그림 1px의 월드 크기
export const F = { run: [0, 1, 2, 3, 4, 5, 6, 7], crouch: 8, off: 9, rise: 10, top: 11, drop: 12, fall: 13, land: 14, up: 15 };
export const STRIDE = 0.4;              // 두 걸음(8장)에 나아가는 거리: 발이 미끄러져 보이지 않게 실제로 간 거리에 맞춤
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// 공중 자세: 솟는 중 → 꼭대기 → 떨어지기 시작 → 착지 준비
export function airFrame(vy, airT) {
  if (vy > 0 && airT < 0.09) return F.off;
  if (vy > JUMP_V * 0.38) return F.rise;
  if (vy > -JUMP_V * 0.24) return F.top;
  if (vy > -JUMP_V * 0.62) return F.drop;
  return F.fall;
}
// 관문에서 한 번 폴짝 뛸 때(k: 0~1)
export const hopFrame = k => k < 0.1 ? F.crouch : k < 0.2 ? F.off : k < 0.42 ? F.rise : k < 0.58 ? F.top : k < 0.74 ? F.drop : k < 0.92 ? F.fall : F.land;

export function createHeroAnim({ glideK = 1 } = {}) {      // glideK: 망토를 편 그림에서 몸이 작게 그려졌으면 그만큼 키움
  const a = { phase: 0, airT: 0, landT: 0, landLen: 0, big: false, q: 0, qv: 0, rot: 0, px: null, wasAir: false, vy: 0, open: 0, frame: 0, pose: null };
  return {
    state: a,
    step(dt, st, slope = 0) {
      if (dt <= 0) return a;
      dt = Math.min(dt, 0.05);
      const dx = a.px === null ? 0 : st.x - a.px; a.px = st.x;
      const air = !st.onGround;
      if (air) { if (!a.wasAir) { a.airT = 0; if (st.vy > JUMP_V * 0.6) a.qv -= 3.2; } a.airT += dt; a.vy = st.vy; }
      else if (a.wasAir) {                                        // 막 착지함: 떨어진 빠르기만큼 눌렸다가 돌아옴
        const hit = clamp(-a.vy / JUMP_V, 0, 1.8);
        if (a.airT > 0.12 && hit > 0.3) { a.big = hit > 1.12; a.landLen = a.big ? 0.2 : 0.11; a.landT = a.landLen; a.qv += 2.2 + 1.7 * hit; a.landed = hit; a.phase = 0.13; }
      }
      a.wasAir = air;
      a.landT = Math.max(0, a.landT - dt);
      a.qv += (-420 * a.q - 24 * a.qv) * dt; a.q = clamp(a.q + a.qv * dt, -0.12, 0.17);
      if (!air) { const go = Math.abs(dx) > 0.3 ? 0 : Math.max(0, dx); a.phase = (a.phase + (go > 1e-5 ? go / STRIDE : SPEED * 0.55 * dt / STRIDE)) % 1; }   // 벽에 막히면 제자리걸음
      const glide = st.glideT > 0 && st.bumpT <= 0.4;
      a.open = clamp(a.open + (glide ? dt / 0.13 : -dt / 0.1), 0, 1);
      let want = air ? clamp(-st.vy * 0.075, -0.13, 0.12) : -Math.atan(slope) * 0.55;
      if (st.bumpT > 0.4) want = -0.28;
      if (glide) want = 0.07 * Math.sin(st.t * 5);
      const shot = st.fly && (st.fly.sling !== undefined || st.fly.dash) && st.bumpT <= 0.4;                  // 새총으로 날아가는 중: 나는 방향으로 몸이 기움
      if (shot) want = clamp(-Math.atan2(st.vy, st.fly.vx) * 0.62, -0.75, 0.6);
      if (st.sling || st.tramp || st.balloon || st.car || st.rcart) want = 0;
      a.rot += (want - a.rot) * Math.min(1, dt * 11);
      // 그림 고르기
      a.pose = st.rcart ? (st.rcart.t < 0.36 ? null : 'hero-cart') : st.jetT > 0 && air && st.bumpT <= 0.4 ? 'hero-jet' : st.car ? (st.car.t < 0.42 ? null : st.car.on && st.car.zap <= 0 ? 'hero-ride' : 'hero-stand') : st.balloon ? (st.balloon.t < 0.42 ? null : st.balloon.fire ? 'hero-ride' : 'hero-stand') : st.sling ? (st.sling.k > 0.03 ? 'hero-pull' : 'hero-stand') : shot ? 'hero-fly' : st.mill ? 'hero-hang' : glide ? 'hero-glide' : st.bumpT > 0.4 ? 'hero-bump' : null;
      a.frame = st.tramp ? F.crouch : air ? airFrame(st.vy, a.airT) : a.landT > 0 ? (a.big && a.landT > a.landLen * 0.5 ? F.land : F.up) : F.run[Math.floor(a.phase * 8) % 8];
      return a;
    },
    // 발끝(sx, sy)을 기준으로 그리기. pose를 주면 그 그림, 없으면 지금 동작 칸
    draw(g, img, sx, sy, unit, { pose = a.pose, rot = a.rot, still = false } = {}) {
      const k = CELL.k * unit, sy1 = 1 - a.q, sx1 = 1 + a.q * 0.75;
      g.save(); g.translate(sx, sy);
      const air = a.wasAir && !still, up = unit * (air ? 0.16 : 0);            // 공중에서는 몸 가운데를, 땅에서는 발을 축으로 기움
      g.translate(0, -up); if (!still) { g.rotate(rot); } g.translate(0, up);
      g.scale(sx1, sy1);
      const sheet = img['hero-anim'];
      if (pose) {
        const im = img[pose] || img['hero-stand'];
        if (im?.naturalWidth) { const kk = k * 420 / (im.naturalHeight > 500 ? im.naturalHeight : 420); if (pose === 'hero-glide') g.scale((0.72 + 0.28 * a.open) * glideK, (1.08 - 0.08 * a.open) * glideK); const w = im.naturalWidth * kk, h = im.naturalHeight * kk; g.drawImage(im, -w / 2, -h - (pose === 'hero-fly' ? unit * 0.05 : 0), w, h); }
      } else if (sheet?.naturalWidth) g.drawImage(sheet, (a.frame % 4) * CELL.w, Math.floor(a.frame / 4) * CELL.h, CELL.w, CELL.h, -CELL.ax * k, -CELL.base * k, CELL.w * k, CELL.h * k);
      g.restore();
    },
  };
}
// 비탈 기울기(바람섬)
export const slopeAt = (c, st) => { const s = st.onGround && c.ground.find(z => st.x >= z.x0 && st.x <= z.x1); return s && s.h1 !== undefined ? (groundH(s, st.x + 0.03) - groundH(s, st.x - 0.03)) / 0.06 : 0; };
