// 판 그리기 + 말 움직임(anim). 월드 좌표 1440x1000, 카메라 변환은 main이 걸어 준다.
import { W, H, cellPos, CELL_R, fanOffsets } from './layout.js';
import { LAST, LINKS, ITEMS, EVENTS, ZONES, isTrap } from './board.js';
import { COLOR_HEX } from './game.js';

const ZONE_TINT = { jungle: '#2e7d32', cave: '#3949ab', volcano: '#d84315', sky: '#f9a825' };
const zoneOf = n => ZONES.find(z => n >= z.from && n <= z.to)?.name ?? 'jungle';
const PIECE_H = 100;

const easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

// 함정/탈것 길: 2차 베지어. 함정은 옆으로 휘고, 탈것은 위로 크게 솟는다.
export function linkCurve(from, to) {
  const a = cellPos(from), b = cellPos(to), trap = isTrap(LINKS[from]?.kind ?? 'lava') || to < from;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const bend = trap ? 0.28 : 0.18, side = (from % 2 ? 1 : -1);
  const c = { x: mx - dy / len * len * bend * side, y: my + dx / len * len * bend * side - (trap ? 0 : 60) };
  return t => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });
}

export function tinted(img, hex) {
  const c = document.createElement('canvas');
  if (!img) { c.width = c.height = 1; return c; }   // 그림을 못 불러왔어도 멈추지 않게
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'color'; g.globalAlpha = 0.75; g.fillStyle = hex; g.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}

export function createView(canvas, images, fx) {
  const ctx = canvas.getContext('2d');
  let state = null, time = 0, sprites = [], turn = -1, mode = 'game';
  const disp = [], shown = []; // 말 표시 위치 {x,y,z,sx,sy,rot,anim}
  let staticLayer = null;

  function buildStatic() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.drawImage(images.map, 0, 0, W, H);
    // 판 쪽을 살짝 어둡게 해서 칸이 돋보이게
    const v = g.createRadialGradient(W * 0.42, H / 2, 200, W * 0.42, H / 2, 900);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.3)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    // 길 이음선
    g.lineCap = 'round';
    for (let n = 1; n < LAST; n++) {
      const a = cellPos(n), b = cellPos(n + 1);
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 18; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      g.strokeStyle = 'rgba(255,236,200,0.28)'; g.lineWidth = 7; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    // 칸: 작은 반투명 돌판이라 그림이 비쳐 보인다
    const R = CELL_R - 4;
    for (let n = 1; n <= LAST; n++) {
      const p = cellPos(n), tint = ZONE_TINT[zoneOf(n)];
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
      const grd = g.createRadialGradient(p.x - 10, p.y - 12, 3, p.x, p.y, R);
      grd.addColorStop(0, 'rgba(255,250,235,0.92)'); grd.addColorStop(0.75, 'rgba(200,188,160,0.82)'); grd.addColorStop(1, 'rgba(110,98,80,0.85)');
      g.fillStyle = grd; g.beginPath(); g.arc(p.x, p.y, R, 0, Math.PI * 2); g.fill();
      g.restore();
      g.strokeStyle = tint; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, R - 1, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(40,30,20,0.92)'; g.font = '800 28px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(n), p.x, p.y + 1);
    }
    // 탈것: 가는 금빛 점선 + 도착 표시(작은 별 고리)
    for (const [f, l] of Object.entries(LINKS)) {
      if (isTrap(l.kind)) continue;
      const cv = linkCurve(+f, l.to);
      g.save(); g.setLineDash([2, 12]); g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,224,130,0.55)'; g.lineWidth = 4; g.shadowColor = '#ffca28'; g.shadowBlur = 8; path(g, cv, 0.12, 0.84); g.stroke();
      const e = cellPos(l.to);
      g.setLineDash([]); g.strokeStyle = 'rgba(255,215,64,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(e.x, e.y, CELL_R - 3, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    return c;
  }
  function path(g, cv, t0 = 0, t1 = 1) { g.beginPath(); for (let i = 0; i <= 40; i++) { const p = cv(lerp(t0, t1, i / 40)); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } }

  function drawTrapPaths() {
    for (const [f, l] of Object.entries(LINKS)) {
      if (!isTrap(l.kind)) continue;
      const cv = linkCurve(+f, l.to);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (l.kind === 'lava') {
        ctx.strokeStyle = 'rgba(40,0,0,0.7)'; ctx.lineWidth = 20; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.shadowColor = '#ff5722'; ctx.shadowBlur = 20; ctx.strokeStyle = '#ff6d00'; ctx.lineWidth = 12; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.shadowBlur = 0; ctx.setLineDash([18, 22]); ctx.lineDashOffset = -time * 60;
        ctx.strokeStyle = '#ffe082'; ctx.lineWidth = 4; path(ctx, cv, 0.05, 0.86); ctx.stroke();
      } else if (l.kind === 'bridge') {
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 18; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4; for (const o of [-8, 8]) { ctx.save(); ctx.translate(o * 0.7, o * 0.7); path(ctx, cv, 0.05, 0.86); ctx.stroke(); ctx.restore(); }
        ctx.setLineDash([7, 6]); ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 12; path(ctx, cv, 0.05, 0.84); ctx.stroke();
      } else if (l.kind === 'quicksand') {
        ctx.strokeStyle = 'rgba(60,40,10,0.6)'; ctx.lineWidth = 19; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.strokeStyle = '#d7a85a'; ctx.lineWidth = 12; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.setLineDash([3, 12]); ctx.lineDashOffset = -time * 25; ctx.strokeStyle = '#8d6e3a'; ctx.lineWidth = 5; path(ctx, cv, 0.05, 0.86); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 19; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.shadowColor = '#7c4dff'; ctx.shadowBlur = 16; ctx.strokeStyle = '#5e35b1'; ctx.lineWidth = 11; path(ctx, cv, 0.05, 0.86); ctx.stroke();
        ctx.shadowBlur = 0; ctx.setLineDash([10, 16]); ctx.lineDashOffset = -time * 50; ctx.strokeStyle = '#b388ff'; ctx.lineWidth = 4; path(ctx, cv, 0.05, 0.86); ctx.stroke();
      }
      // 도착 쪽 화살촉
      const e = cv(0.86), e0 = cv(0.82), ang = Math.atan2(e.y - e0.y, e.x - e0.x);
      ctx.setLineDash([]); ctx.shadowBlur = 0; ctx.fillStyle = l.kind === 'lava' ? '#ffab40' : l.kind === 'pit' ? '#b388ff' : '#d7a85a';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(e.x + Math.cos(ang) * 16, e.y + Math.sin(ang) * 16);
      ctx.lineTo(e.x + Math.cos(ang + 2.4) * 16, e.y + Math.sin(ang + 2.4) * 16); ctx.lineTo(e.x + Math.cos(ang - 2.4) * 16, e.y + Math.sin(ang - 2.4) * 16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  function icon(name, x, y, size, bob = 0) {
    const im = images[name]; if (!im) return;
    const s = size / Math.max(im.width, im.height);
    ctx.drawImage(im, x - im.width * s / 2, y - im.height * s / 2 + bob, im.width * s, im.height * s);
  }
  function drawIcons() {
    const bob = k => Math.sin(time * 2.4 + k) * 4;
    for (const [f, l] of Object.entries(LINKS)) { const p = cellPos(+f); icon(l.kind, p.x, p.y - 4, 92, bob(+f)); }
    for (const [c, it] of Object.entries(ITEMS)) {
      const p = cellPos(+c);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.2 * Math.sin(time * 4 + +c);
      ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(p.x, p.y, CELL_R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      icon(it, p.x, p.y - 4, 82, bob(+c));
    }
    for (const [c, ev] of Object.entries(EVENTS)) { const p = cellPos(+c); icon(ev, p.x, p.y - 4, 88, bob(+c)); }
    // 아이콘에 가려진 칸 번호를 아래쪽 작은 배지로
    for (const c of [...Object.keys(LINKS), ...Object.keys(ITEMS), ...Object.keys(EVENTS)]) {
      const p = cellPos(+c);
      ctx.save(); ctx.fillStyle = 'rgba(20,12,40,0.85)'; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p.x - 19, p.y + 24, 38, 24, 12) : ctx.rect(p.x - 19, p.y + 24, 38, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '800 17px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c, p.x, p.y + 37); ctx.restore();
    }
    const s = cellPos(0); icon('start', s.x, s.y - 30, 90);
    const g = cellPos(LAST);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.25 * Math.sin(time * 3);
    const rg = ctx.createRadialGradient(g.x, g.y, 5, g.x, g.y, 80); rg.addColorStop(0, '#fff3c4'); rg.addColorStop(1, 'rgba(255,200,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(g.x, g.y, 80, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    icon('trophy', g.x, g.y - 8, 96, bob(LAST));
  }

  // ---- 말 ----
  function setState(s, sync = false) {
    if (sync || !state || state.players.length !== s.players.length) { shown.length = 0; s.players.forEach((p, i) => { shown[i] = p.pos; }); disp.length = 0; }
    state = s;
    sprites = s.players.map(p => p.tint ? tinted(images['char-' + p.char], COLOR_HEX[p.color]) : images['char-' + p.char]);
    s.players.forEach((p, i) => { if (!disp[i]) { const t = target(i); disp[i] = { x: t.x, y: t.y, z: 0, sx: 1, sy: 1, rot: 0, anim: null, pulse: 0 }; } });
    disp.length = s.players.length;
  }
  function target(i) {
    const pos = shown[i];
    const same = state.players.map((p, j) => j).filter(j => shown[j] === pos && !(disp[j]?.anim));
    const k = same.indexOf(i), c = cellPos(pos);
    if (pos === 0) return { x: c.x - 28 + (k % 2) * 56, y: c.y - 8 - Math.floor(k / 2) * 60 };
    const o = fanOffsets(same.length)[Math.max(0, k)];
    return { x: c.x + o.dx, y: c.y + o.dy };
  }
  function run(i, dur, fn, end) {
    return new Promise(done => { disp[i].anim = { t: 0, dur: Math.max(0.01, dur), fn, done: () => { shown[i] = end; done(); } }; });
  }
  const anim = {
    setState,
    hop(i, cells, dur, onStep) {
      const start = { x: disp[i].x, y: disp[i].y }, pts = [start, ...cells.map(n => cellPos(n))];
      const per = dur / cells.length; let last = -1;
      return run(i, dur, (t, d) => {
        const k = Math.min(cells.length - 1e-6, t * cells.length), seg = Math.floor(k), u = k - seg;
        // 칸에 '닿는' 순간(점프의 끝)에 숫자를 센다
        if (u > 0.8 && seg !== last) { last = seg; onStep?.(seg, cells[seg]); }
        const a = pts[seg], b = pts[seg + 1];
        d.x = lerp(a.x, b.x, u); d.y = lerp(a.y, b.y, u); d.z = Math.sin(u * Math.PI) * 60;
        d.sy = u > 0.85 ? 0.85 : 1; d.sx = u > 0.85 ? 1.12 : 1;
        void per;
      }, cells.at(-1));
    },
    slide(i, from, to, dur, kind) {
      const cv = LINKS[from] && LINKS[from].to === to ? linkCurve(from, to) : (t => { const a = cellPos(from), b = cellPos(to); return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }; });
      const trail = { lava: ['#ff6d00', '#ffd54f'], bridge: ['#a1887f', '#6d4c41'], quicksand: ['#d7a85a', '#fff0c0'], pit: ['#b388ff', '#7c4dff'], quake: ['#a1887f', '#ffab40'], rainbow: ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'] }[kind] ?? ['#fff'];
      return run(i, dur, (t, d) => {
        const p = cv(easeIO(t)); d.x = p.x; d.y = p.y; d.z = 0; d.rot = Math.sin(t * Math.PI * 6) * 0.25 * (1 - t);
        if (fx) fx.burst(p.x, p.y - 10, { count: 4, colors: trail, shape: kind === 'bridge' || kind === 'quicksand' || kind === 'quake' ? 'dust' : 'ember', speed: 70, life: 0.7, size: 8, glow: kind !== 'bridge' && kind !== 'quicksand' && kind !== 'quake' });
      }, to);
    },
    fly(i, from, to, dur) {
      const cv = linkCurve(from, to);
      return run(i, dur, (t, d) => {
        const p = cv(easeIO(t)); d.x = p.x; d.y = p.y; d.z = Math.sin(t * Math.PI) * 120; d.rot = t * Math.PI * 2; const s = 1 + Math.sin(t * Math.PI) * 0.5; d.sx = d.sy = s;
        if (fx) fx.burst(p.x, p.y - d.z - 30, { count: 5, colors: ['#ffe082', '#fff', '#80d8ff'], shape: 'star', speed: 80, life: 0.7, size: 7 });
      }, to);
    },
    swap(moves, dur) {
      return Promise.all(moves.map((m, k) => {
        const a = cellPos(m.from), b = cellPos(m.to);
        return run(m.who, dur, (t, d) => {
          const e = easeIO(t), ang = t * Math.PI * 4 + k * Math.PI, r = Math.sin(t * Math.PI) * 70;
          d.x = lerp(a.x, b.x, e) + Math.cos(ang) * r; d.y = lerp(a.y, b.y, e) + Math.sin(ang) * r * 0.5; d.z = Math.sin(t * Math.PI) * 90; d.rot = t * Math.PI * 4;
        }, m.to);
      }));
    },
    // 순간이동: 빙글 돌며 작아져 사라졌다가 도착 칸에서 커지며 나타난다
    warp(i, from, to, dur) {
      const a = cellPos(from), b = cellPos(to);
      return run(i, dur, (t, d) => {
        const first = t < 0.5, u = first ? t / 0.5 : (t - 0.5) / 0.5, p = first ? a : b;
        d.x = p.x; d.y = p.y; d.z = 0; d.rot = (first ? u : 1 - u) * Math.PI * 3;
        d.sx = d.sy = first ? 1 - u : u;
        if (fx && Math.random() < 0.7) fx.burst(p.x, p.y - 40, { count: 4, colors: ['#18ffff', '#e040fb', '#fff'], shape: 'spark', speed: 160, life: 0.5, size: 5 });
      }, to);
    },
    pulse(i, kind) { if (disp[i]) disp[i].pulse = 1; void kind; },
    onHop: null,
  };

  function update(dt) {
    time += dt;
    if (!state) return;
    disp.forEach((d, i) => {
      if (d.anim) {
        const a = d.anim; a.t += dt; const t = Math.min(1, a.t / a.dur); a.fn(t, d);
        if (t >= 1) { d.anim = null; d.z = 0; d.rot = 0; d.sx = d.sy = 1; a.done(); }
      } else {
        const tg = target(i), k = Math.min(1, dt * 10);
        d.x += (tg.x - d.x) * k; d.y += (tg.y - d.y) * k; d.sx += (1 - d.sx) * k; d.sy += (1 - d.sy) * k;
      }
      d.pulse = Math.max(0, d.pulse - dt * 1.5);
    });
  }

  function drawPieces() {
    if (!state) return;
    const order = state.players.map((_, i) => i).sort((a, b) => (disp[a].y - disp[b].y) || ((a === turn) - (b === turn)));
    for (const i of order) {
      const d = disp[i], p = state.players[i], img = sprites[i], hex = COLOR_HEX[p.color], mine = i === turn;
      // 차례 빛기둥
      if (mine && !d.anim) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const lg = ctx.createLinearGradient(0, d.y - 170, 0, d.y + 10);
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, hex + 'aa');
        ctx.fillStyle = lg; ctx.globalAlpha = 0.55 + 0.25 * Math.sin(time * 5);
        ctx.fillRect(d.x - 30, d.y - 170, 60, 180); ctx.restore();
      }
      // 그림자 + 색 받침
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(d.x, d.y + 6, 26 - d.z * 0.06, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = hex; ctx.shadowBlur = mine ? 22 : 8;
      ctx.fillStyle = hex; ctx.beginPath(); ctx.ellipse(d.x, d.y + 2, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.restore();
      // 캐릭터
      if (img) {
        const s = PIECE_H / img.height * (mine ? 1.12 : 1) * (1 + d.pulse * 0.3);
        const w = img.width * s * d.sx, h = img.height * s * d.sy;
        ctx.save(); ctx.translate(d.x, d.y - d.z); ctx.rotate(d.rot);
        ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8;
        ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
      }
      if (p.gold && !d.anim) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + 0.25 * Math.sin(time * 7);
        const rg = ctx.createRadialGradient(d.x, d.y - PIECE_H / 2, 10, d.x, d.y - PIECE_H / 2, 70);
        rg.addColorStop(0, '#fff3b0'); rg.addColorStop(1, 'rgba(255,193,7,0)'); ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(d.x, d.y - PIECE_H / 2, 70, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      if (p.frozen && !d.anim) {
        // 얼음 덩어리 안에 갇힌 모습
        ctx.save(); const w = 74, h = PIECE_H + 16, x = d.x - w / 2, y = d.y - h + 6;
        const ig = ctx.createLinearGradient(x, y, x + w, y + h); ig.addColorStop(0, 'rgba(225,245,254,0.55)'); ig.addColorStop(1, 'rgba(129,212,250,0.45)');
        ctx.fillStyle = ig; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 12) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(x + 12, y + 14); ctx.lineTo(x + 26, y + 40); ctx.stroke();
        ctx.restore();
      }
      if (p.shield) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.2 * Math.sin(time * 6);
        ctx.strokeStyle = '#ffd740'; ctx.lineWidth = 4; ctx.shadowColor = '#ffd740'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.ellipse(d.x, d.y - d.z - PIECE_H / 2, 36, 50, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }
  }

  function draw() {
    if (mode === 'title') { ctx.drawImage(images.map, 0, 0, W, H); return; }
    if (!staticLayer) staticLayer = buildStatic();
    ctx.drawImage(staticLayer, 0, 0);
    drawTrapPaths();
    drawIcons();
    drawPieces();
  }

  return { update, draw, anim, setState, ctx, setTurn: t => { turn = t; }, setMode: m => { mode = m; }, shownPos: i => shown[i] ?? 0 };
}
