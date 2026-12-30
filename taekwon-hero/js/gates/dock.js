// 스테이지 11 관문: 태권 번개가 번개호에 먼저 타고, 앞으로 칙 → 불을 꺼도 계속 감 → 뒤로 칙 해서 느리게 → 정거장에 철컥
import { fitScene } from './fit.js';
import { WIDE } from './scenery.js';
// 빠르기(1초에 가는 거리), 처음 거리, 튕긴 뒤 서는 거리, 뒤로 칙 단추가 반짝이기 시작하는 거리. start는 "계속 가요" 설명(9초)을 다 듣고도 3초쯤 남는 거리
export const DOCK = { fast: 140, slow: 85, start: 1700, rest: 400, near: 450, helpAfter: 2, helpAt: 230 };
export const frameDt = ms => Math.min(1, Math.max(0, ms / 1000));      // 화면이 느려져도 게임 시간은 제대로 흐르게(1초까지)
export const initDock = () => ({ left: DOCK.start, v: 0, back: false, fails: 0, done: false });
// 칙 뿜기. dir 1 앞으로, -1 뒤로. out: 어떻게 됐는지
export function puff(s, dir) {
  if (s.done || s.back) return { state: s, out: null };
  if (dir > 0) return s.v >= DOCK.fast ? { state: s, out: null } : { state: { ...s, v: DOCK.fast }, out: 'go' };
  if (s.v <= 0) return { state: s, out: null };
  const v = s.v > DOCK.slow ? DOCK.slow : 0; return { state: { ...s, v }, out: v ? 'slow' : 'stop' };
}
// 시간이 흐름: 안 뿜어도 가던 빠르기 그대로
export function drift(s, dt) {
  if (s.done || !s.v) return { state: s, out: null };
  const left = s.left - s.v * dt;
  if (s.back) return left >= DOCK.rest ? { state: { ...s, left: DOCK.rest, v: 0, back: false }, out: null } : { state: { ...s, left }, out: null };
  if (left <= 0) return s.v > DOCK.slow ? { state: { ...s, left: 0, v: -DOCK.fast * 1.3, back: true, fails: s.fails + 1 }, out: 'hard' } : { state: { ...s, left: 0, v: 0, done: true }, out: 'dock' };
  if (s.fails >= DOCK.helpAfter && s.v > DOCK.slow && left < DOCK.helpAt) return { state: { ...s, left, v: DOCK.slow }, out: 'help' };
  return { state: { ...s, left }, out: null };
}

const wait = ms => new Promise(r => setTimeout(r, ms)), ease = k => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hash = i => { const x = Math.sin(i * 73.3 + 5.7) * 43758.5453; return x - Math.floor(x); };
const SW = 330, SH = SW * 496 / 900, SX = 70, SY = 150, NX = SX + SW * 0.985, NY = SY + SH * 0.571, PH = 300, PW = PH * 989 / 900, PX = 0.012 * PW, PY = NY - PH * 0.575, SEAT = [SX + SW * 0.5, SY + SH * 0.43], HH = 104, INK = '#1f1638';
const btn = (dir, name) => `<button class="item-btn" type="button" data-dir="${dir}" aria-label="${name}" disabled><svg viewBox="0 0 110 70" aria-hidden="true"><g transform="translate(55 35) scale(${dir} 1)"><path d="M46 0 L14 -28 V-12 H-18 V12 H14 V28Z" fill="${dir > 0 ? '#ffd84a' : '#8fe0ff'}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-28 -12 h-16 M-28 0 h-24 M-28 12 h-16" stroke="${dir > 0 ? '#ff8a3d' : '#4a8fe0'}" stroke-width="7" stroke-linecap="round"/></g></svg><span>${name}</span></button>`;

export function mount(el, { say, sfx, onWin, img = n => `assets/img/${n}.webp` }) {
  let st = initDock(), alive = true, busy = true, aboard = false, t = 0, last = 0, raf = 0, idle = 0, gone = 0, shake = 0, nose = 0, hush = 0, told = {}, wob = 0;
  const hero = { x: -90, y: 210, rot: 0, s: 1, on: true, pose: 'hero-stand' }, star = { on: 0, x: 0, y: 0, s: 1, rot: 0 }; let seat = 'hero-seat', lamp = false;
  el.innerHTML = `<div class="gate sail sling launch dock" style="--bg:linear-gradient(#0b0726,#251a63 60%,#1d3f8f)">
    <canvas class="dock-cv" aria-hidden="true"></canvas>
    <svg class="gate-scene" viewBox="0 0 800 450" aria-label="우주선을 정거장에 살살 붙이는 관문">
    </svg>
    <div class="side"><div class="shelf two" role="group" aria-label="칙 뿜을 쪽 고르기">${btn(-1, '뒤로 칙')}${btn(1, '앞으로 칙')}</div></div></div>`;
  fitScene(el, [36, 20, 728, 410]);
  const $ = s => el.querySelector(s), btns = [...el.querySelectorAll('.item-btn')], svg = $('.gate-scene'), cv = $('.dock-cv'), g = cv.getContext('2d');
  // 사파리는 큰 SVG 그림을 매 장면 다시 칠하느라 느려서, 달리기 화면처럼 캔버스에 그림
  const pics = Object.fromEntries(['k-space', 'k-port', 'k-ship', 'k-star', 'hero-stand', 'hero-fly', 'hero-seat', 'hero-bump', 'hero-cheer'].map(n => { const i = new Image(); i.src = img(n); return [n, i]; })), ready = i => i.complete && i.naturalWidth > 0;
  const pic = (n, x, y, w, h, top = false) => { const i = pics[n]; if (!ready(i)) return; const k = Math.min(w / i.naturalWidth, h / i.naturalHeight), W = i.naturalWidth * k, H = i.naturalHeight * k; g.drawImage(i, x + (w - W) / 2, top ? y : y + (h - H) / 2, W, H); };
  const puffs = Array.from({ length: 40 }, () => ({ t: 9, L: 1 })), dust = Array.from({ length: 26 }, (_, i) => ({ x: hash(i) * 2200 - 700, y: hash(i + 30) * 1500 - 520, k: 0.35 + 0.9 * hash(i + 60), w: 2 + 3 * hash(i + 90), a: 0.35 + 0.4 * hash(i + 12) })); let jetK = 0;
  const want = () => st.done || st.back ? 0 : st.v > DOCK.slow ? st.left < DOCK.near ? -1 : 0 : st.v === 0 ? 1 : 0;                                                                             // 지금 누르면 좋은 단추
  let wanted = 0; const enable = () => btns.forEach(b => { const d = +b.dataset.dir, r = !busy && aboard && !st.done && !st.back; b.disabled = !r || (d > 0 ? st.v >= DOCK.fast : st.v <= 0); b.classList.toggle('pulse', r && d === want()); });
  const tween = (ms, f) => new Promise(done => { const t0 = performance.now(); const go = n => { if (!alive) return done(); const q = clamp((n - t0) / ms, 0, 1); f(q); q < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); });
  const spray = (x, y, vx, vy, n, col) => { for (let i = 0; i < n; i++) { const p = puffs.find(p => p.t >= p.L); if (!p) return; Object.assign(p, { t: 0, L: 0.5 + 0.6 * hash(t * 9 + i), x, y, vx: vx * (0.6 + 0.8 * hash(t * 7 + i)), vy: vy + (hash(t * 5 + i * 3) - 0.5) * 90, r: 9 + 13 * hash(t + i) }); p.col = col; } };
  function chick(dir) { sfx('puffgo'); if (dir > 0) { jetK = 1; spray(SX + 6, SY + SH * 0.63, -190, 0, 12, '#ffe2a6'); } else { nose = 1; spray(SX + SW * 0.86, SY + SH * 0.7, 170, 70, 12, '#cfeeff'); } }

  // 우주 그림의 위아래 끝을 미리 한 번만 흐려 둠
  let far = null, back = null, backKey = '';
  function farPic() {
    if (far || !ready(pics['k-space'])) return far; const i = pics['k-space'], c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const q = c.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'destination-in';
    const f = q.createLinearGradient(0, 0, 0, c.height); for (const [k, a] of [[0, 0], [0.12, 1], [0.88, 1], [1, 0]]) f.addColorStop(k, `rgba(255,255,255,${a})`); q.fillStyle = f; q.fillRect(0, 0, c.width, c.height); return (far = c);
  }
  // 움직이지 않는 하늘과 별은 화면 크기가 바뀔 때만 다시 그림
  function backPic(vx, vy, k) {
    const key = [vx, vy, k, cv.width, cv.height].join(); if (key === backKey) return back; backKey = key; back = back || document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const q = back.getContext('2d'); q.setTransform(k, 0, 0, k, -vx * k, -vy * k);
    const f = q.createLinearGradient(0, -900, 0, 1300); f.addColorStop(0, '#07041a'); f.addColorStop(0.5, '#1a1150'); f.addColorStop(1, '#1d4fa8'); q.fillStyle = f; q.fillRect(vx, vy, cv.width / k, cv.height / k);
    for (let i = 0; i < 190; i++) { q.globalAlpha = 0.5 + (i % 4) * 0.15; q.fillStyle = ['#fff6d0', '#ffffff', '#cfe4ff'][i % 3]; q.beginPath(); q.arc(WIDE.x0 + (i * 0.618034 % 1) * (WIDE.x1 - WIDE.x0), -1700 + (i * 0.7548777 % 1) * 1200, 1.2 + (i % 4) * 0.8, 0, 7); q.fill(); } return back;
  }
  const glow = (x, y, r) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, 'rgba(255,243,184,.95)'); f.addColorStop(1, 'rgba(255,201,58,0)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const GLASS = new Path2D(`M${SX + SW * 0.318} ${SY + SH * 0.4} C${SX + SW * 0.33} ${SY + SH * 0.13} ${SX + SW * 0.42} ${SY + SH * 0.02} ${SX + SW * 0.505} ${SY + SH * 0.02} C${SX + SW * 0.6} ${SY + SH * 0.02} ${SX + SW * 0.68} ${SY + SH * 0.15} ${SX + SW * 0.69} ${SY + SH * 0.36} Q${SX + SW * 0.5} ${SY + SH * 0.46} ${SX + SW * 0.318} ${SY + SH * 0.4}Z`), SHINE = new Path2D(`M${SX + SW * 0.36} ${SY + SH * 0.34} Q${SX + SW * 0.37} ${SY + SH * 0.12} ${SX + SW * 0.46} ${SY + SH * 0.07}`), ARROW = new Path2D('M-30 -11 H4 V-25 L36 0 L4 25 V11 H-30Z');
  function draw(dt) {
    // 화면 맞춤: fit.js가 정한 보이는 범위(viewBox)를 그대로 씀
    const [vx, vy, vw] = svg.getAttribute('viewBox').split(' ').map(Number), box = cv.parentNode, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(box.clientWidth * dpr), H = Math.round(box.clientHeight * dpr); if (!W || !H || !vw) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const k = W / vw, at = f => { g.save(); f(); g.restore(); };
    const bob = Math.sin(t * 1.4) * (st.done ? 0 : 4), sx = shake ? Math.sin(t * 60) * shake : 0, px = NX - PX + st.left + (wob ? Math.sin(t * 22) * 7 * wob : 0); shake = Math.max(0, shake - dt * 14); wob = Math.max(0, wob - dt * 1.4); jetK = Math.max(0, jetK - dt * 1.7); nose = Math.max(0, nose - dt * 1.7); gone += st.v * dt;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(backPic(vx, vy, k), 0, 0); g.setTransform(k, 0, 0, k, -vx * k, -vy * k); g.lineCap = 'round'; g.lineJoin = 'round';
    if (farPic()) g.drawImage(far, -1150 + clamp(-gone * 0.12, -330, 90), -640, 3005, 1690);
    g.strokeStyle = '#dfe6ff'; for (const d of dust) { d.x -= st.v * d.k * 1.5 * dt; if (d.x < -900) d.x += 2500; if (d.x > 1700) d.x -= 2500; g.globalAlpha = d.a; g.lineWidth = d.w; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + Math.max(0.1, st.v * d.k * 0.28), d.y); g.stroke(); } g.globalAlpha = 1;
    if (px < vx + vw) at(() => { g.translate(px, 0); pic('k-port', 0, PY, PW * 1365 / 989, PH); if (lamp) glow(PW * 0.064, NY, 62); });
    at(() => {
      const r = st.back ? Math.sin(t * 9) * 3 * Math.min(1, st.left / 60) * (1 - st.left / DOCK.rest) : 0; g.translate(sx, bob); g.translate(SX + SW / 2, SY + SH / 2); g.rotate(r / 57.3); g.translate(-SX - SW / 2, -SY - SH / 2);
      for (const p of puffs) { p.t += dt; const q = p.t / p.L; if (q >= 1) continue; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 0.85 * (1 - q); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r * (0.5 + q), 0, 7); g.fill(); } g.globalAlpha = 1;
      const f = Math.max(jetK, nose), main = jetK > nose; if (f >= 0.03) at(() => { if (main) { g.translate(SX + 10, SY + SH * 0.63); g.rotate(Math.PI); } else { g.translate(SX + SW * 0.85, SY + SH * 0.69); g.rotate(24 / 57.3); }
        [1, 0.62, 0.3].forEach((m, i) => { const w = (main ? 25 : 13) * (0.5 + 0.5 * m), L = (main ? 118 : 66) * f * (0.4 + 0.6 * m) * (1 + 0.15 * Math.sin(t * 50 + i)); g.fillStyle = (main ? ['#ff7a2a', '#ffd84a', '#fff'] : ['#6fc3ff', '#cfeeff', '#fff'])[i]; g.beginPath(); g.moveTo(0, -w); g.bezierCurveTo(L * 0.5, -w * 1.1, L * 0.8, -w * 0.4, L, 0); g.bezierCurveTo(L * 0.8, w * 0.4, L * 0.5, w * 1.1, 0, w); g.closePath(); g.fill(); }); });
      pic('k-ship', SX, SY, SW, SH);
      at(() => { g.clip(GLASS); if (aboard) pic(seat, SEAT[0] - 52, SEAT[1] - 80 + Math.sin(t * 2.2) * 1.5, 104, 109, true); g.globalAlpha = 0.55; g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke(SHINE); });
    });
    if (aboard && !st.done) at(() => { const f = st.v > DOCK.slow, z = !st.v || st.back; g.translate(SX + SW * 0.5, SY - 34 + bob); g.strokeStyle = INK;
      for (const [x, show] of [[f ? -30 : 0, !z], [34, f && !z]]) if (show) at(() => { g.translate(x + Math.sin(t * 8) * 4, 0); g.fillStyle = f ? '#ff7a3d' : '#8dff7a'; g.lineWidth = 6; g.fill(ARROW); g.stroke(ARROW); });
      const word = z ? st.back ? '통!' : '' : f ? '빠르다!' : '천천히'; if (word) { g.font = "900 34px ui-rounded,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif"; g.textAlign = 'center'; g.lineWidth = 8; g.strokeText(word, 0, -40); g.fillStyle = '#fff'; g.fillText(word, 0, -40); } });
    if (hero.on) at(() => { g.translate(hero.x, hero.y); g.rotate(hero.rot / 57.3); g.scale(hero.s, hero.s); pic(hero.pose, -HH / 2, -HH / 2, HH, HH); });
    if (star.on) at(() => { g.globalAlpha = star.on; g.translate(star.x, star.y); g.scale(star.s, star.s); g.rotate(star.rot / 57.3); glow(0, 0, 150); pic('k-star', -48, -45, 96, 90); });
  }
  function loop(now) {
    if (!alive || !cv.isConnected) return; raf = requestAnimationFrame(loop); const dt = last ? frameDt(now - last) : 0; last = now; t += dt;
    const r = drift(st, dt), was = st.back; st = r.state; if (r.out === 'dock') win(); if (r.out === 'hard') hard(); if (r.out === 'help') { chick(-1); tell('slow', 's11-slow'); enable(); } if (was && !st.back) { chick(1); enable(); }
    const w = want(); if (w !== wanted) { wanted = w; enable(); }      // 가까워지면 뒤로 칙이 반짝
    draw(dt);
  }
  // 말하는 동안에도 우주선은 계속 감. 말이 겹치지 않게 앞말이 끝난 뒤에만
  async function tell(id, key, once = true) { if (once && told[id]) return; told[id] = true; if (hush) return; hush = 1; await say(key); hush = 0; }
  async function press(dir) {
    if (busy) return; const r = puff(st, dir); if (!r.out) return; st = r.state; idle = 0; chick(dir);
    if (r.out === 'go' && !told.coast) { told.coast = true; busy = true; enable(); await wait(500); hush = 1; await Promise.race([say('s11-coast'), wait(11000)]); hush = 0; if (!alive) return; busy = false; enable(); return; }
    enable(); if (r.out === 'slow') tell('slow', 's11-slow'); if (r.out === 'stop') tell('stop', 's11-stop');
  }
  async function hard() { sfx('glass'); sfx('bump'); shake = 9; wob = 1; seat = 'hero-bump'; spray(NX, NY, -120, 0, 12, '#ffd84a'); busy = true; enable(); await wait(250); hush = 1; await Promise.race([say('s11-hard'), wait(8000)]); hush = 0; if (!alive) return; seat = 'hero-seat'; while (alive && st.back) await wait(100); busy = false; enable(); }
  async function win() {
    busy = true; enable(); $('.shelf').style.visibility = 'hidden'; sfx('dock'); shake = 4; for (let i = 0; i < 3; i++) spray(NX, NY, 0, 0, 6, '#ffe9a0'); lamp = true; while (alive && hush) await wait(80); await wait(500); if (!alive) return;
    seat = 'hero-cheer'; sfx('starlit'); const said = say('s11-win'); await tween(1300, q => { const e = ease(q); Object.assign(star, { on: Math.min(1, q * 3), x: NX + 10, y: NY - 175 * e, s: 0.3 + 0.9 * e, rot: 360 * e }); });
    const spin = tween(5200, q => Object.assign(star, { s: 1.2 + 0.08 * Math.sin(q * 26), rot: Math.sin(q * 14) * 9 })); await said; if (!alive) return; await wait(700); if (alive) onWin(); await spin;
  }
  // 먼저 폴짝: 벽을 차고 둥둥 날아가 조종석으로(휘지 않는 곧은 길)
  async function board() { hero.pose = 'hero-fly'; await wait(500); sfx('kickoff'); const a = { ...hero }; hero.rot = Math.atan2(SEAT[1] - 40 - a.y, SEAT[0] - a.x) * 57.3; await tween(1900, q => { hero.x = a.x + (SEAT[0] - a.x) * q; hero.y = a.y + (SEAT[1] - 40 - a.y) * q; hero.s = 1 - 0.3 * clamp((q - 0.7) / 0.3, 0, 1); }); if (!alive) return; hero.on = false; aboard = true; sfx('mag'); }
  btns.forEach(b => b.addEventListener('click', () => press(+b.dataset.dir)));
  enable(); raf = requestAnimationFrame(loop);
  Promise.all([Promise.race([say('s11-intro'), wait(12000)]), board()]).then(async () => { if (!alive) return; await wait(200); btns[1].classList.add('pulse'); await Promise.race([say('s11-go'), wait(6000)]); if (!alive) return; busy = false; enable(); });      // 설명이 끝나야 누를 수 있음
  const timer = setInterval(() => { if (busy || hush || st.done || st.v === DOCK.slow) { idle = 0; return; } if (++idle >= 14) { idle = 0; tell('hint', 's11-hint', false); } }, 1000);
  return { state: () => st, destroy() { alive = false; cancelAnimationFrame(raf); clearInterval(timer); el.innerHTML = ''; } };
}
