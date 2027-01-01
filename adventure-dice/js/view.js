// 판 그리기 + 말 움직임(anim). 월드 좌표 1440x1000, 카메라 변환은 main이 걸어 준다.
import { W, H, CELL, CELL_R, cellPos, boardRect, fanOffsets, grid } from './layout.js';
import { LAST, LINKS, ITEMS, EVENTS, ZONES, isTrap } from './board.js';
import { COLOR_HEX } from './game.js';
import { iceLayer, drawIce } from './ice.js';

// 판 배경: 옛 그림을 흐리게 깔고 구역마다 어두운 색으로 물들인다(아래 정글 → 위 하늘)
const ZONE_BG = { jungle: '#0f2c18', cave: '#171238', volcano: '#2c0f0a', sky: '#10224a' };
// 모험길 색: 흙길 → 보라 수정길 → 붉은 바위길 → 하늘길
const TRAIL = { jungle: '#7a5a3a', cave: '#6a5fb0', volcano: '#8a4a32', sky: '#6a8cc4' };
const zoneOf = n => ZONES.find(z => n >= z.from && n <= z.to)?.name ?? 'jungle';
const PIECE_H = 100;

const easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

// 함정/탈것 길: 2차 베지어. 함정은 옆으로 휘고, 탈것은 위로 크게 솟는다.
export function linkCurve(from, to) {
  const a = cellPos(from), b = cellPos(to), trap = isTrap(LINKS[from]?.kind ?? 'lava') || to < from;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const bend = trap ? 0.28 : 0.18, side = (from % 2 ? 1 : -1);
  const B = boardRect(), m = 30;
  const c = { x: mx - dy / len * len * bend * side, y: my + dx / len * len * bend * side - (trap ? 0 : 60) };
  c.x = Math.min(B.x + B.w - m, Math.max(B.x + m, c.x)); c.y = Math.min(B.y + B.h - m, Math.max(B.y + m, c.y));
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
  let state = null, time = 0, sprites = [], ices = [], turn = -1, mode = 'game';
  const disp = [], shown = []; // 말 표시 위치 {x,y,z,sx,sy,rot,anim}
  let staticLayer = null, tileLayer = null, numLayer = null;

  // 흐리게: 작게 줄였다가 키워 그린다(캔버스 filter가 없는 사파리에서도 같게 보이게)
  function soft(src, w, h, k) {
    const a = document.createElement('canvas'); a.width = Math.max(1, Math.round(w / k)); a.height = Math.max(1, Math.round(h / k));
    const ag = a.getContext('2d'); ag.imageSmoothingQuality = 'high'; ag.drawImage(src, 0, 0, a.width, a.height);
    return a;
  }
  function zoneRect(n) {
    const G = grid(), p = cellPos(n), i = n - 1, r = Math.floor(i / G.cols), last = Math.floor(49 / G.cols);
    const c = r % 2 === 0 ? i % G.cols : G.cols - 1 - i % G.cols, y = cellPos(r * G.cols + 1).y;
    const x0 = c === 0 ? 0 : p.x - G.dx / 2, x1 = c === G.cols - 1 ? W : p.x + G.dx / 2;
    const y0 = r === last ? 0 : y - G.dy / 2, y1 = r === 0 ? H : y + G.dy / 2;
    return [x0, y0, x1 - x0, y1 - y0];
  }
  function trailPath(g) {
    const G = grid(), row = n => Math.floor((n - 1) / G.cols), B = boardRect();
    const s = cellPos(0), a1 = cellPos(1); g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(a1.x, a1.y);
    for (let n = 2; n <= LAST; n++) {
      const a = cellPos(n - 1), b = cellPos(n);
      if (row(n) !== row(n - 1)) {   // 줄 끝 U턴
        const side = a.x > W / 2 ? 1 : -1, cx = Math.min(B.x + B.w - 12, Math.max(B.x + 12, a.x + side * G.dx * 0.95));
        g.bezierCurveTo(cx, a.y, cx, b.y, b.x, b.y);
      } else g.lineTo(b.x, b.y);
    }
  }
  function zoneGradient(g, colors) {
    const lg = g.createLinearGradient(0, H, 0, 0);
    for (const z of ZONES) {
      let sum = 0; for (let n = z.from; n <= z.to; n++) sum += cellPos(n).y;
      lg.addColorStop(Math.min(1, Math.max(0, (H - sum / (z.to - z.from + 1)) / H)), colors[z.name]);
    }
    return lg;
  }
  function buildStatic() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#0b0818'; g.fillRect(0, 0, W, H);
    // 옛 그림을 흐리게(판을 덮도록 꽉 채움)
    let mapSoft = null, mw = W, mh = H, mx = 0, my = 0;
    if (images.map) {
      const k = Math.max(W / images.map.width, H / images.map.height);
      mw = images.map.width * k; mh = images.map.height * k; mx = (W - mw) / 2; my = (H - mh) / 2;
      mapSoft = soft(images.map, mw, mh, 10);
      g.globalAlpha = 0.75; g.drawImage(mapSoft, mx, my, mw, mh); g.globalAlpha = 1;
    }
    // 구역 색(칸이 차지한 자리대로, 경계는 흐리게)
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const og = o.getContext('2d');
    for (const z of ZONES) {
      og.fillStyle = ZONE_BG[z.name];
      for (let n = z.from; n <= Math.min(z.to, LAST); n++) og.fillRect(...zoneRect(n));
    }
    g.drawImage(soft(o, W, H, 40), 0, 0, W, H);
    if (mapSoft) { g.save(); g.globalAlpha = 0.28; g.globalCompositeOperation = 'screen'; g.drawImage(mapSoft, mx, my, mw, mh); g.restore(); }
    // 모험길: 굵은 길이 칸을 따라 구불구불, 줄 끝에서 U턴
    const tw = Math.min(CELL.w, CELL.h) * 0.77;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = tw + 16; trailPath(g); g.stroke();
    g.strokeStyle = zoneGradient(g, TRAIL); g.lineWidth = tw; trailPath(g); g.stroke();
    g.setLineDash([14, 18]); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 5; trailPath(g); g.stroke(); g.setLineDash([]);
    // 탈것: 가는 금빛 점선
    for (const [f, l] of Object.entries(LINKS)) {
      if (isTrap(l.kind)) continue;
      const cv = linkCurve(+f, l.to);
      g.save(); g.setLineDash([2, 12]); g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,224,130,0.7)'; g.lineWidth = 5; g.shadowColor = '#ffca28'; g.shadowBlur = 8; path(g, cv, 0.12, 0.84); g.stroke();
      g.restore();
    }
    return c;
  }
  // 칸 모양: 정글 나무 그루터기, 동굴 수정 육각, 화산 울퉁불퉁 바위, 하늘 구름 (반지름 56 기준 → 칸 크기로 늘림)
  const ROCK = [[-52, -40], [-10, -58], [40, -50], [58, -8], [50, 40], [8, 56], [-44, 48], [-58, 6]];
  const CLOUD = [[-30, 8, 34], [0, -16, 40], [32, 6, 34], [0, 18, 36]];
  function shapePath(g, zone) {
    g.beginPath();
    if (zone === 'jungle') g.ellipse(0, 0, 56, 54, 0, 0, Math.PI * 2);
    else if (zone === 'cave') { for (let i = 0; i < 6; i++) { const t = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](Math.cos(t) * 60, Math.sin(t) * 60); } g.closePath(); }
    else if (zone === 'volcano') { ROCK.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); }
    else for (const [x, y, r] of CLOUD) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
  }
  const tilt = n => { const h = Math.sin(n * 12.9898) * 43758.5453; return (h - Math.floor(h) - 0.5) * 0.16; };
  function tile(g, n) {
    const p = cellPos(n), z = zoneOf(n);
    g.save(); g.translate(p.x, p.y); g.rotate(tilt(n)); g.scale(CELL.w / 112, CELL.h / 112);
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 12; g.shadowOffsetY = 6;
    if (z === 'jungle') {
      g.fillStyle = '#c9a06a'; shapePath(g, z); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = '#6d4a26'; g.lineWidth = 7; g.stroke();
      g.strokeStyle = 'rgba(110,74,38,0.35)'; g.lineWidth = 2;
      for (const r of [40, 28]) { g.beginPath(); g.ellipse(0, 0, r, r * 0.95, 0, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = '#e8cf9f'; g.beginPath(); g.ellipse(0, 0, 36, 34, 0, 0, Math.PI * 2); g.fill();
    } else if (z === 'cave') {
      const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, '#e9e4ff'); gr.addColorStop(1, '#9d8fe8');
      g.fillStyle = gr; shapePath(g, z); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = '#5b4bc4'; g.lineWidth = 6; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -34); g.lineTo(-44, -6); g.stroke();
    } else if (z === 'volcano') {
      const gr = g.createLinearGradient(0, -58, 0, 58); gr.addColorStop(0, '#f3d2bd'); gr.addColorStop(1, '#c98f74');
      g.fillStyle = gr; shapePath(g, z); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = '#8a3a22'; g.lineWidth = 6; g.stroke();
    } else {
      g.strokeStyle = '#7aa7e0'; g.lineWidth = 8; shapePath(g, z); g.stroke();   // 바깥 테두리만 보이게 먼저 굵게
      g.shadowColor = 'transparent'; g.fillStyle = '#f4f8ff'; g.fill();
    }
    g.restore();
  }
  // 칸 층(투명 바탕)
  function buildTiles() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    for (let n = 1; n <= LAST; n++) tile(g, n);
    // 탈것 도착 칸: 금빛 테두리
    for (const l of Object.values(LINKS)) {
      if (isTrap(l.kind)) continue;
      const e = cellPos(l.to), z = zoneOf(l.to);
      g.save(); g.translate(e.x, e.y); g.rotate(tilt(l.to)); g.scale(CELL.w / 112, CELL.h / 112);
      if (z === 'sky') {   // 구름은 동그라미가 겹쳐 있어서 굵게 칠한 뒤 안쪽을 다시 덮어 바깥 테두리만 남긴다
        g.strokeStyle = 'rgba(255,215,64,0.95)'; g.lineWidth = 16; shapePath(g, z); g.stroke(); g.fillStyle = '#f4f8ff'; g.fill();
      } else { g.strokeStyle = 'rgba(255,215,64,0.95)'; g.lineWidth = 5; g.scale(1.1, 1.1); shapePath(g, z); g.stroke(); }
      g.restore();
    }
    return c;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function path(g, cv, t0 = 0, t1 = 1) { g.beginPath(); for (let i = 0; i <= 40; i++) { const p = cv(lerp(t0, t1, i / 40)); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } }

  // 번호 층(투명 바탕): 함정 길 위에 그려서 길이 번호를 가리지 않게. 아이콘 칸은 아래쪽 배지로 따로 보인다
  function buildNumbers() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), mn = Math.min(CELL.w, CELL.h);
    g.font = `800 ${Math.round(mn * 0.44)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (let n = 1; n <= LAST; n++) {
      if (LINKS[n] || ITEMS[n] || EVENTS[n]) continue;
      const p = cellPos(n);
      g.strokeStyle = 'rgba(251,244,226,0.95)'; g.lineWidth = 9; g.strokeText(String(n), p.x, p.y + 2);
      g.fillStyle = '#2a1e12'; g.fillText(String(n), p.x, p.y + 2);
    }
    return c;
  }
  function drawTrapPaths(heads = false) {
    for (const [f, l] of Object.entries(LINKS)) {
      if (!isTrap(l.kind)) continue;
      const cv = linkCurve(+f, l.to);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (heads) { arrowHead(cv, l.kind); ctx.restore(); continue; }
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
      ctx.restore();
    }
  }
  // 도착 쪽 화살촉(칸 위에 그린다)
  function arrowHead(cv, kind) {
    const e = cv(0.86), e0 = cv(0.82), ang = Math.atan2(e.y - e0.y, e.x - e0.x), r = 20;
    ctx.fillStyle = kind === 'lava' ? '#ffab40' : kind === 'pit' ? '#b388ff' : kind === 'bridge' ? '#bcaaa4' : '#d7a85a';
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(e.x + Math.cos(ang) * r, e.y + Math.sin(ang) * r);
    ctx.lineTo(e.x + Math.cos(ang + 2.4) * r, e.y + Math.sin(ang + 2.4) * r); ctx.lineTo(e.x + Math.cos(ang - 2.4) * r, e.y + Math.sin(ang - 2.4) * r);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function icon(name, x, y, size, bob = 0) {
    const im = images[name]; if (!im) return;
    const s = size / Math.max(im.width, im.height);
    ctx.drawImage(im, x - im.width * s / 2, y - im.height * s / 2 + bob, im.width * s, im.height * s);
  }
  function drawIcons() {
    const bob = k => Math.sin(time * 2.4 + k) * 4;
    const IS = Math.min(CELL.w, CELL.h) * 0.95;
    for (const [f, l] of Object.entries(LINKS)) { const p = cellPos(+f); icon(l.kind, p.x, p.y - 4, IS, bob(+f)); }
    for (const [c, it] of Object.entries(ITEMS)) {
      const p = cellPos(+c);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.2 * Math.sin(time * 4 + +c);
      ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(p.x, p.y, CELL_R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      icon(it, p.x, p.y - 4, IS * 0.9, bob(+c));
    }
    for (const [c, ev] of Object.entries(EVENTS)) {
      const p = cellPos(+c), on = ev === 'freeze' ? disp.reduce((m, d, i) => (shown[i] === +c && !d.anim ? Math.max(m, d.ice) : m), 0) : 0;
      ctx.globalAlpha = 1 - 0.85 * on; icon(ev, p.x, p.y - 4, IS * 0.95, bob(+c)); ctx.globalAlpha = 1;   // 언 친구가 서 있으면 얼음끼리 묻히지 않게 흐리게
    }
    // 아이콘에 가려진 칸 번호를 아래쪽 작은 배지로
    for (const c of [...Object.keys(LINKS), ...Object.keys(ITEMS), ...Object.keys(EVENTS)]) {
      const p = cellPos(+c);
      ctx.save(); ctx.fillStyle = 'rgba(20,12,40,0.85)'; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      const mn = Math.min(CELL.w, CELL.h), bw = Math.round(mn * 0.5), bh = Math.round(mn * 0.3), by = p.y + CELL.h / 2 - bh - 2;
      roundRect(ctx, p.x - bw / 2, by, bw, bh, bh / 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.max(22, Math.round(mn * 0.23))}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c, p.x, by + bh / 2 + 1); ctx.restore();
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
    ices = [];
    s.players.forEach((p, i) => { if (!disp[i]) { const t = target(i); disp[i] = { x: t.x, y: t.y, z: 0, sx: 1, sy: 1, rot: 0, anim: null, pulse: 0, ice: p.frozen ? 1 : 0, iceOn: !!p.frozen, crack: 0 }; } });
    disp.length = s.players.length;
  }
  function target(i) {
    const pos = shown[i];
    const same = state.players.map((p, j) => j).filter(j => shown[j] === pos && !(disp[j]?.anim));
    const k = same.indexOf(i), c = cellPos(pos);
    if (pos === 0) return { x: c.x + 6 + (k % 2) * 36, y: c.y - 8 - Math.floor(k / 2) * 60 };   // 왼쪽 열도 말 반폭(약 53) 안쪽: 판 끝에서 안 잘림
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
    pulse(i, kind) { if (disp[i]) { const d = disp[i]; d.pulse = 1; if (kind === 'freeze') { d.iceOn = true; d.crack = 0; } if (kind === 'thaw' && d.iceOn) { d.iceOn = false; d.ice = 1; d.crack = 0.01; } } },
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
      if (d.iceOn) d.ice = Math.min(1, d.ice + dt * 1.6);               // 발에서 머리로 얼어붙음
      else if (d.crack > 0 && (d.crack += dt * 1.3) >= 1) d.crack = d.ice = 0;   // 깨져서 흩어짐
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
        ctx.drawImage(img, -w / 2, -h, w, h);
        if (d.ice > 0) { ctx.shadowColor = 'transparent'; drawIce(ctx, ices[i] ??= iceLayer(img, images.freeze), w, h, s, { grow: d.ice, crack: d.crack, time }); }
        ctx.restore();
      }
      if (p.gold && !d.anim) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + 0.25 * Math.sin(time * 7);
        const rg = ctx.createRadialGradient(d.x, d.y - PIECE_H / 2, 10, d.x, d.y - PIECE_H / 2, 70);
        rg.addColorStop(0, '#fff3b0'); rg.addColorStop(1, 'rgba(255,193,7,0)'); ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(d.x, d.y - PIECE_H / 2, 70, 0, Math.PI * 2); ctx.fill(); ctx.restore();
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
    if (!staticLayer) rebuild();
    ctx.drawImage(staticLayer, 0, 0);
    ctx.drawImage(tileLayer, 0, 0);
    drawTrapPaths();
    ctx.drawImage(numLayer, 0, 0);
    drawTrapPaths(true);
    drawIcons();
    drawPieces();
  }

  // 배치가 바뀌면 배경·칸 층을 다시 만든다. 돌려주는 캔버스는 두 층을 합친 것(확인용)
  function rebuild() {
    staticLayer = buildStatic(); tileLayer = buildTiles(); numLayer = buildNumbers();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(staticLayer, 0, 0); g.drawImage(tileLayer, 0, 0); g.drawImage(numLayer, 0, 0);
    return c;
  }
  return { update, draw, anim, setState, ctx, rebuild, setTurn: t => { turn = t; }, setMode: m => { mode = m; }, shownPos: i => shown[i] ?? 0, ice: i => (disp[i] ? disp[i].ice * (1 - disp[i].crack) : 0), piece: i => (disp[i] ? { x: disp[i].x, y: disp[i].y } : null) };
}
