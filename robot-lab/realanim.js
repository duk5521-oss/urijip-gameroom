// 진짜 로봇 카드의 작은 반복 장면. 우리 파츠 그림으로 만든 로봇이 진짜 로봇처럼 일한다(한 바퀴 2~4초).
//   rov: 스크루 잠수정이 조명을 비추며 집게로 조개를 집는다
//   chefarm: 국자 팔로 냄비를 휘휘 젓는다
//   rover: 바퀴 로버가 화성을 달리고, 프로펠러 헬리콥터가 콩콩 뛰어오른다
//   drone: 프로펠러 드론이 택배 걸이로 상자를 날라 집 앞에 내려놓는다
// 로봇은 robotview.js(drawRobot, partPoint)로 그리고, 바다·냄비·상자 같은 소품만 여기서 그린다.
import { drawRobot, partPoint, loadPartImages } from './robotview.js';
import { reducedMotion } from './fx.js';

const TAU = Math.PI * 2;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const fract = x => x - Math.floor(x);

// ── 소품 ──
function grad(g, y0, y1, stops) {
  const lg = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => lg.addColorStop(i / (stops.length - 1), c));
  return lg;
}
function ellipse(g, x, y, rx, ry, fill, alpha = 1) {
  g.save(); g.globalAlpha *= alpha; g.fillStyle = fill;
  g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); g.fill(); g.restore();
}
// 반짝(네 갈래 별)
function sparkle(g, x, y, r, alpha = 1, color = '#fffbe0') {
  if (alpha <= 0 || r <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = r;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, l = i % 2 ? r * 0.28 : r;
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
  }
  g.closePath(); g.fill(); g.restore();
}
// 부채 조개
function shell(g, x, y, s, alpha = 1) {
  if (alpha <= 0 || s <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y);
  g.lineWidth = Math.max(1, s * 0.07); g.strokeStyle = '#7a3a2a'; g.lineJoin = 'round';
  g.fillStyle = grad(g, -s * 0.5, s * 0.5, ['#ffd9c0', '#ff9f7a', '#e66a52']);
  g.beginPath(); g.moveTo(0, s * 0.45);
  g.bezierCurveTo(-s * 0.75, s * 0.1, -s * 0.6, -s * 0.55, 0, -s * 0.5);
  g.bezierCurveTo(s * 0.6, -s * 0.55, s * 0.75, s * 0.1, 0, s * 0.45);
  g.fill(); g.stroke();
  g.lineWidth = Math.max(1, s * 0.04);
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, s * 0.4); g.lineTo(i * s * 0.22, -s * 0.42 + Math.abs(i) * s * 0.06); g.stroke(); }
  g.restore();
}
// 택배 상자
function parcel(g, x, y, s, alpha = 1) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y);
  g.lineWidth = Math.max(1, s * 0.06); g.strokeStyle = '#5a3414'; g.lineJoin = 'round';
  g.fillStyle = grad(g, 0, s, ['#e9b871', '#c98a43']);
  g.beginPath(); g.roundRect(-s / 2, 0, s, s * 0.82, s * 0.08); g.fill(); g.stroke();
  g.fillStyle = '#f6e6b8'; g.fillRect(-s * 0.08, 0, s * 0.16, s * 0.82);
  g.restore();
}
// 하트
function heart(g, x, y, s, alpha) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.fillStyle = '#ff5d8f'; g.shadowColor = '#ff9fbf'; g.shadowBlur = s * 0.6;
  g.beginPath(); g.moveTo(0, s * 0.35);
  g.bezierCurveTo(-s * 0.9, -s * 0.2, -s * 0.35, -s * 0.85, 0, -s * 0.3);
  g.bezierCurveTo(s * 0.35, -s * 0.85, s * 0.9, -s * 0.2, 0, s * 0.35);
  g.fill(); g.restore();
}
// 프로펠러 날개가 도는 모습(흐릿한 원판 + 도는 날개 두 줄)
function rotor(g, x, y, rx, T) {
  ellipse(g, x, y, rx, rx * 0.28, '#bff8ff', 0.28);
  g.save(); g.strokeStyle = '#e8fdff'; g.globalAlpha = 0.7; g.lineWidth = Math.max(1.5, rx * 0.12); g.lineCap = 'round';
  for (const k of [0, 0.5]) {
    const c = Math.cos(T * 38 + k * Math.PI) * rx;
    g.beginPath(); g.moveTo(x - c, y - rx * 0.04); g.lineTo(x + c, y + rx * 0.04); g.stroke();
  }
  g.restore();
}
function rotors(g, robot, cx, foot, u, T, tilt) {
  for (const ru of [0.13, 0.87]) {
    const p = partPoint(robot, 'move', ru, 0.45, cx, foot, u, { tilt });
    if (p) rotor(g, p[0], p[1], u * 0.24, T);
  }
}

// ── 장면 ──
// draw(g, w, h, t, T, images): t는 한 바퀴 안 시간(0~period), T는 흐른 시간(배경이 끊김 없이 흐르게)
// still: 동작 줄이기일 때 보여 줄 한 순간
const ROV = { body: 'core', move: 'screw', left: 'lamp', right: 'claw' };
const CHEF = { body: 'core', move: 'wheel', left: 'claw', right: 'ladle' };
const ROVER = { body: 'core', move: 'wheel', left: null, right: 'claw' };
const HELI = { body: 'light', move: 'propeller', left: null, right: null };
const DRONE = { body: 'core', move: 'propeller', left: null, right: 'hook' };

export const ANIMS = {
  rov: {
    period: 3.2, still: 1.2,
    draw(g, w, h, t, T, img) {
      const S = Math.min(w, h), u = S * 0.3, P = this.period;
      g.fillStyle = grad(g, 0, h, ['#0d5488', '#06274a', '#020c1a']); g.fillRect(0, 0, w, h);
      // 위에서 비스듬히 내려오는 빛줄기
      g.save(); g.globalAlpha = 0.07; g.fillStyle = '#bff8ff';
      for (const k of [0.15, 0.45, 0.8]) {
        const x = w * k + Math.sin(T * 0.5 + k * 9) * S * 0.03;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + S * 0.08, 0); g.lineTo(x + S * 0.3, h); g.lineTo(x + S * 0.12, h); g.fill();
      }
      g.restore();
      // 떠다니는 바다 눈
      for (let i = 0; i < 18; i++) {
        const a = fract(i * 0.618), y = fract(i * 0.37 + T * 0.04) * h, x = (a * w + Math.sin(T * 0.7 + i) * S * 0.02);
        ellipse(g, x, y, S * 0.006, S * 0.006, '#cfefff', 0.5);
      }
      // 바닥과 조개 바위
      const floorY = h * 0.88, cx = w * 0.42;
      g.fillStyle = grad(g, floorY - S * 0.05, h, ['#2f6574', '#163847']);
      g.beginPath(); g.moveTo(0, floorY + S * 0.02); g.quadraticCurveTo(w * 0.5, floorY - S * 0.06, w, floorY + S * 0.03); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      const tip0 = partPoint(ROV, 'right', 0.7, 0.9, cx, 0, u);
      const shellX = tip0[0], shellY = floorY - u * 0.34;
      const footDown = shellY - tip0[1] - u * 0.06, footUp = footDown - S * 0.24;
      g.fillStyle = grad(g, shellY, floorY + S * 0.04, ['#4d7484', '#26495a']);
      g.beginPath(); g.ellipse(shellX, floorY + S * 0.01, u * 0.42, u * 0.3, 0, Math.PI, TAU); g.fill();
      // 잠수정: 내려가서(0~0.9) 집고(0.9~1.3) 올라온다(1.3~2.3). 조개는 반짝 하고 들어간다(2.4~2.8)
      const bob = Math.sin(t / P * TAU * 2) * u * 0.03;
      const foot = lerp(lerp(footUp, footDown, seg(t, 0, 0.9)), footUp, seg(t, 1.3, 2.3)) + bob;
      const grab = seg(t, 0.75, 0.95) - seg(t, 1.1, 1.3);
      const pose = k => (k === 'right' ? { rot: -0.1 * grab } : null);
      // 조명 빛(왼팔): 아래로 비춘다
      const lens = partPoint(ROV, 'left', 0.77, 0.5, cx, foot, u);
      g.save(); g.globalCompositeOperation = 'lighter';
      const lg = g.createRadialGradient(lens[0], lens[1], 0, lens[0], lens[1], S * 0.55);
      lg.addColorStop(0, '#bff8ffaa'); lg.addColorStop(1, '#36e6ff00');
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(lens[0], lens[1]); g.lineTo(lens[0] - S * 0.3, h); g.lineTo(lens[0] + S * 0.12, h); g.closePath(); g.fill();
      g.restore();
      // 스크루 거품
      for (const su of [0.15, 0.85]) {
        const sp = partPoint(ROV, 'move', su, 0.6, cx, foot, u);
        for (let i = 0; i < 5; i++) {
          const a = fract(T * 0.9 + i / 5 + su);
          ellipse(g, sp[0] + Math.sin(a * 7 + i) * u * 0.08, sp[1] - a * S * 0.4, u * (0.03 + 0.03 * a), u * (0.03 + 0.03 * a), '#d8fbff', 0.6 * (1 - a));
        }
      }
      // 바위 위 조개: 집기 전에는 바위에, 잡은 뒤에는 집게 끝에
      const held = t >= 1.05 && t < 2.8;
      const tip = partPoint(ROV, 'right', 0.7, 0.9, cx, foot, u, { pose });
      const sIn = 1 - seg(t, 2.45, 2.8), fadeIn = seg(t, 2.85, 3.15) + (t < 1.05 ? 1 : 0);
      if (!held) shell(g, shellX, shellY, u * 0.36, Math.min(1, fadeIn));
      drawRobot(g, ROV, cx, foot, u, img, { pose });
      if (held) shell(g, tip[0], tip[1] + u * 0.08, u * 0.36 * sIn);
      sparkle(g, tip[0], tip[1], u * 0.35 * Math.sin(Math.PI * seg(t, 2.35, 2.9)), 1);
      if (t > 0.9 && t < 1.3) sparkle(g, tip[0] + u * 0.1, tip[1] + u * 0.02, u * 0.18 * Math.sin(Math.PI * (t - 0.9) / 0.4), 0.9);
    },
  },

  chefarm: {
    period: 2.4, still: 0.3,
    draw(g, w, h, t, T, img) {
      const S = Math.min(w, h), u = S * 0.27, P = this.period;
      g.fillStyle = grad(g, 0, h, ['#5a3d26', '#2c1d12']); g.fillRect(0, 0, w, h);
      // 타일
      g.save(); g.strokeStyle = '#ffffff12'; g.lineWidth = 1;
      const tile = S * 0.12;
      for (let x = tile / 2; x < w; x += tile) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = tile / 2; y < h; y += tile) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.restore();
      // 조리대
      const top = h * 0.8;
      g.fillStyle = grad(g, top, h, ['#a9b9c7', '#5f6f7d', '#3b4651']); g.fillRect(0, top, w, h - top);
      g.fillStyle = '#d6e3ee'; g.fillRect(0, top, w, Math.max(2, S * 0.012));
      // 국자 팔이 원을 그리며 젓는다(한 바퀴에 두 번)
      const cx = w * 0.42, a = t / P * TAU * 2;
      const pose = k => (k === 'right' ? { rot: 0.1 * Math.sin(a), dx: 0.07 * Math.cos(a) }
        : k === 'left' ? { rot: 0.12 * Math.sin(a * 0.5 + 1) } : null);
      const rest = partPoint(CHEF, 'right', 0.76, 0.86, cx, top, u);
      const potX = rest[0] + u * 0.02, rimY = rest[1] - u * 0.06, rx = u * 0.46, potH = top - rimY;
      // 냄비 안쪽과 수프(로봇보다 먼저: 국자가 수프 위에 보인다)
      ellipse(g, potX, rimY, rx, rx * 0.26, '#2a3138');
      ellipse(g, potX, rimY + rx * 0.04, rx * 0.9, rx * 0.2, '#f2a33a');
      for (let i = 0; i < 4; i++) {
        const k = fract(T * 1.3 + i * 0.27), bx = potX + Math.sin(i * 2.3) * rx * 0.55;
        ellipse(g, bx, rimY + rx * 0.04, u * 0.05 * k, u * 0.025 * k, '#ffd27a', 1 - k);
      }
      drawRobot(g, CHEF, cx, top, u, img, { pose });
      // 냄비 몸통(국자 아래쪽을 가린다)과 손잡이
      g.save(); g.lineWidth = Math.max(1.5, u * 0.03); g.strokeStyle = '#2b333b';
      g.fillStyle = '#7b8896';
      for (const s of [-1, 1]) { g.beginPath(); g.roundRect(potX + s * rx * 1.02 - u * 0.09, rimY + potH * 0.2, u * 0.18, u * 0.07, u * 0.03); g.fill(); g.stroke(); }
      const pg = g.createLinearGradient(potX - rx, 0, potX + rx, 0);
      pg.addColorStop(0, '#6f7c89'); pg.addColorStop(0.35, '#e4ecf2'); pg.addColorStop(1, '#5d6976');
      g.fillStyle = pg;
      g.beginPath(); g.moveTo(potX - rx, rimY); g.ellipse(potX, rimY, rx, rx * 0.26, 0, Math.PI, 0, true);
      g.lineTo(potX + rx * 0.94, top - u * 0.02); g.quadraticCurveTo(potX, top + u * 0.05, potX - rx * 0.94, top - u * 0.02); g.closePath();
      g.fill(); g.stroke();
      g.restore();
      // 김
      for (let i = 0; i < 4; i++) {
        const k = fract(T * 0.55 + i / 4), x = potX + (i - 1.5) * rx * 0.35 + Math.sin(k * 5 + i) * u * 0.08;
        ellipse(g, x, rimY - k * u * 1.1, u * (0.08 + 0.12 * k), u * (0.06 + 0.08 * k), '#ffffff', 0.32 * (1 - k) * Math.min(1, k * 5));
      }
      // 맛있는 반짝
      sparkle(g, potX + rx * 0.5, rimY - u * 0.15, u * 0.16 * Math.max(0, Math.sin(a)), 0.9);
    },
  },

  rover: {
    period: 3, still: 1.6,
    draw(g, w, h, t, T, img) {
      const S = Math.min(w, h), u = S * 0.27, P = this.period;
      const horizon = h * 0.6;
      g.fillStyle = grad(g, 0, horizon, ['#3b1b22', '#7a3528', '#d07a48']); g.fillRect(0, 0, w, horizon);
      ellipse(g, w * 0.82, h * 0.16, S * 0.035, S * 0.035, '#fbe6c8', 0.8);
      // 먼 언덕(천천히 흐른다)
      g.fillStyle = '#8c3c24';
      g.beginPath(); g.moveTo(0, horizon);
      for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, horizon - S * (0.05 + 0.04 * Math.sin((x + T * S * 0.04) / S * 7)));
      g.lineTo(w, horizon); g.closePath(); g.fill();
      // 붉은 땅과 흘러가는 돌
      g.fillStyle = grad(g, horizon, h, ['#b5532e', '#8a3a1d', '#5e2612']); g.fillRect(0, horizon, w, h - horizon);
      const ground = h * 0.86, span = w + S * 0.4;
      for (let i = 0; i < 7; i++) {
        const depth = 0.55 + fract(i * 0.43) * 0.45, y = horizon + (ground + S * 0.06 - horizon) * depth;
        const x = fract(i * 0.31 - T * 0.12 * depth * depth) * span - S * 0.2, r = S * 0.03 * depth * (1 + fract(i * 0.7));
        ellipse(g, x, y, r * 1.4, r * 0.7, '#5a2311');
        ellipse(g, x - r * 0.3, y - r * 0.25, r * 0.6, r * 0.25, '#c4673d', 0.6);
      }
      // 헬리콥터: 올라가서(0.3~1.35) 잠깐 떠 있다가 내려온다(1.95~2.85)
      const hu = u * 0.62, hx = w * 0.74, hg = h * 0.76;
      const lift = seg(t, 0.3, 1.35) - seg(t, 1.95, 2.85), hy = hg - lift * S * 0.32 + Math.sin(T * 9) * hu * 0.02 * lift;
      ellipse(g, hx, hg + hu * 0.02, hu * (0.9 - 0.4 * lift), hu * (0.16 - 0.07 * lift), '#3a1408', 0.5 - 0.3 * lift);
      if (lift < 0.15) {
        for (let i = 0; i < 4; i++) {
          const k = fract(T * 2 + i / 4);
          ellipse(g, hx + (i % 2 ? 1 : -1) * (hu * 0.5 + k * hu * 0.6), hg - k * hu * 0.25, hu * (0.08 + 0.12 * k), hu * (0.05 + 0.06 * k), '#d8926a', 0.5 * (1 - k) * (1 - lift / 0.15));
        }
      }
      drawRobot(g, HELI, hx, hy, hu, img);
      rotors(g, HELI, hx, hy, hu, T);
      // 로버: 제자리에서 달리고 땅이 흘러간다. 덜컹덜컹
      const cx = w * 0.34, foot = ground - Math.abs(Math.sin(t / P * TAU * 4)) * u * 0.04, tilt = Math.sin(t / P * TAU * 2) * 0.03;
      const back = partPoint(ROVER, 'move', 0.12, 0.9, cx, foot, u, { tilt });
      for (let i = 0; i < 6; i++) {
        const k = fract(T * 1.6 + i / 6);
        ellipse(g, back[0] - k * u * 0.9, back[1] - k * u * 0.35, u * (0.06 + 0.16 * k), u * (0.05 + 0.1 * k), '#d8926a', 0.55 * (1 - k));
      }
      ellipse(g, cx, ground + u * 0.02, u * 0.85, u * 0.1, '#3a1408', 0.45);
      drawRobot(g, ROVER, cx, foot, u, img, { tilt });
    },
  },

  drone: {
    period: 3, still: 1.4,
    draw(g, w, h, t, T, img) {
      const S = Math.min(w, h), u = S * 0.24;
      g.fillStyle = grad(g, 0, h, ['#123a66', '#2f6fa6', '#7fbde6']); g.fillRect(0, 0, w, h);
      // 구름
      for (let i = 0; i < 3; i++) {
        const x = fract(i * 0.37 + T * 0.025) * (w + S * 0.6) - S * 0.3, y = h * (0.14 + i * 0.13);
        for (const [dx, dy, r] of [[0, 0, 0.07], [0.07, -0.03, 0.08], [0.15, 0, 0.06]]) ellipse(g, x + dx * S, y + dy * S, r * S, r * S * 0.8, '#ffffff', 0.75);
      }
      // 땅과 집
      const ground = h * 0.88;
      g.fillStyle = grad(g, ground, h, ['#5fb35f', '#2f7a3a']); g.fillRect(0, ground, w, h - ground);
      const hx = w * 0.74, hw = S * 0.34, hh = S * 0.22;
      g.save(); g.lineWidth = Math.max(1.5, S * 0.008); g.strokeStyle = '#3a2618'; g.lineJoin = 'round';
      g.fillStyle = '#f3e4c6'; g.beginPath(); g.rect(hx - hw / 2, ground - hh, hw, hh); g.fill(); g.stroke();
      g.fillStyle = '#d9534f'; g.beginPath(); g.moveTo(hx - hw * 0.62, ground - hh); g.lineTo(hx, ground - hh - S * 0.16); g.lineTo(hx + hw * 0.62, ground - hh); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#8a5a34'; g.beginPath(); g.rect(hx - hw * 0.36, ground - hh * 0.62, hw * 0.22, hh * 0.62); g.fill(); g.stroke();
      g.fillStyle = '#ffe58a'; g.beginPath(); g.rect(hx + hw * 0.08, ground - hh * 0.72, hw * 0.24, hh * 0.3); g.fill(); g.stroke();
      g.restore();
      const dropX = hx - hw * 0.62 - u * 0.25;
      // 드론: 왼쪽에서 날아와(0~1.0) 내려가고(0.6~1.3) 상자를 놓고(1.5) 오른쪽 위로 날아간다(1.6~2.5)
      const b = u * 0.62;
      const hk0 = partPoint(DRONE, 'right', 0.75, 0.95, 0, 0, u);   // 걸이 끝(발 점 기준)
      const lowFoot = ground - b * 0.82 - u * 0.1 - hk0[1] - u * 0.02, highFoot = h * 0.42;
      const arriveX = dropX - hk0[0];
      let cx = lerp(-S * 0.25, arriveX, seg(t, 0, 1.0)), foot = lerp(highFoot, lowFoot, seg(t, 0.6, 1.3));
      cx = lerp(cx, w + S * 0.3, seg(t, 1.6, 2.5)); foot = lerp(foot, h * 0.3, seg(t, 1.6, 2.4));
      const tilt = 0.14 * (seg(t, 0, 0.3) - seg(t, 0.7, 1.1)) + 0.18 * seg(t, 1.6, 1.9) - 0.18 * seg(t, 2.5, 2.8) + 0.14 * seg(t, 2.8, 3);
      foot += Math.sin(t / this.period * TAU * 3) * u * 0.02;
      const held = t < 1.5;
      const ha = partPoint(DRONE, 'right', 0.62, 0.93, cx, foot, u, { tilt }), hb = partPoint(DRONE, 'right', 0.88, 0.93, cx, foot, u, { tilt });
      const bx = held ? (ha[0] + hb[0]) / 2 : dropX, by = held ? Math.max(ha[1], hb[1]) + u * 0.1 : ground - b * 0.82;
      if (held) {
        g.save(); g.strokeStyle = '#3b2a1a'; g.lineWidth = Math.max(1, u * 0.025);
        g.beginPath(); g.moveTo(ha[0], ha[1]); g.lineTo(bx - b * 0.3, by); g.moveTo(hb[0], hb[1]); g.lineTo(bx + b * 0.3, by); g.stroke(); g.restore();
      }
      ellipse(g, bx, ground + b * 0.02, b * 0.6, b * 0.1, '#1d4a24', held ? 0.2 : 0.45);
      parcel(g, bx, by, b, held ? 1 : 1 - seg(t, 2.65, 2.95));
      heart(g, bx, by - b * 0.3 - seg(t, 1.6, 2.6) * u * 0.6, u * 0.3 * seg(t, 1.6, 1.85), 1 - seg(t, 2.4, 2.8));
      drawRobot(g, DRONE, cx, foot, u, img, { tilt });
      rotors(g, DRONE, cx, foot, u, T, tilt);
    },
  },
};

// 파츠 그림은 한 번만 불러온다
let partImages = null;
const getImages = () => (partImages = partImages || loadPartImages());

// canvas에 kind 장면을 반복해서 그린다. canvas 크기는 CSS 크기를 따른다(바뀌면 다시 맞춘다).
// opts: images(파츠 그림 Map, 없으면 불러옴), nextFrame(cb)(테스트용, 없으면 requestAnimationFrame), reduced(없으면 기기 설정)
// 돌려주는 것: stop()(반복을 멈춘다), draw(t)(그 순간을 바로 그린다 — 테스트용)
// 동작 줄이기면 한 순간(still)만 그리고 반복하지 않는다. canvas가 문서에서 빠지면 저절로 멈춘다.
export function startAnim(canvas, kind, opts = {}) {
  const scene = ANIMS[kind];
  const ctx = canvas.getContext('2d');
  const reduced = opts.reduced ?? reducedMotion();
  const nextFrame = opts.nextFrame || (cb => requestAnimationFrame(cb));
  let images = opts.images || null, stopped = false, t0 = 0, cw = 0, ch = 0;

  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    if (w !== cw || h !== ch) {
      cw = w; ch = h;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(canvas.width / cw, 0, 0, canvas.height / ch, 0, 0);
    return true;
  }
  function draw(T) {
    if (!scene || !images || !fit()) return;
    try { scene.draw(ctx, cw, ch, reduced ? scene.still : fract(T / scene.period) * scene.period, T, images); } catch (err) { console.error(err); }
  }
  function frame(ts) {
    if (stopped) return;
    if (!canvas.isConnected) { stopped = true; return; }
    if (!t0) t0 = ts;
    draw((ts - t0) / 1000);
    nextFrame(frame);
  }
  const ready = images ? Promise.resolve(images) : getImages();
  ready.then(m => {
    images = m;
    if (stopped) return;
    if (reduced) draw(scene ? scene.still : 0);
    else nextFrame(frame);
  });
  return {
    stop() { stopped = true; },
    draw,
  };
}
