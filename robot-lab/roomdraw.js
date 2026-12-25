// 방(로봇 식당)의 땅 그림: 이어진 벽·조리대 한 덩어리, 문지방, 얼음판, 바닥의 빛.
// 모양은 roomPlan(순수, tests/worldart)이 한 번 셈하고, 그리기는 worlddraw.js가 땅 조각을 만들 때만 부른다(매 프레임 아님).
// 벽은 비스듬히 내려다본 모양: 윗면은 뒤(위)로 lift칸 올라가고, 앞면은 벽 칸 안에서 face칸 높이다.
// 뒤로 올라간 만큼은 북쪽 칸에 선 로봇 발(칸 가운데 + 0.25)에 닿지 않아서, 땅에 그려 두어도 앞뒤가 맞는다.
import { variantOf } from './worldart.js';
import { texRect, sized } from './worlddraw.js';

const TAU = Math.PI * 2;
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

// ── 모양(순수) ──
// 칸 덩어리의 둘레 고리들: [[x, y, 모서리 둥글기]]. 꼭대기 변은 up만큼, 바닥 변은 down(x, y)만큼 위로 올린다.
// solid: 막힌 것이 이어지는 칸인가(이어진 쪽 모서리는 둥글리지 않는다)
export function outline(cells, solid, { up = 0, down = () => 0, r = 0.16, fillet = 0.1 } = {}) {
  const own = new Set(cells.map(([x, y]) => x + ',' + y)), has = (x, y) => own.has(x + ',' + y);
  const round = (x, y, dx, dy) => (has(x + dx, y) ? fillet : solid(x + dx, y) || solid(x, y + dy) ? 0 : r);
  // 변마다 [시작, 끝, 찍을 점들]. 덩어리가 늘 오른쪽
  const from = new Map();
  const edge = (x0, y0, x1, y1, pts) => { const k = x0 + ',' + y0; if (!from.has(k)) from.set(k, []); from.get(k).push({ d: [x1 - x0, y1 - y0], to: [x1, y1], pts, at: [x0, y0] }); };
  for (const [x, y] of cells) {
    if (!has(x, y - 1)) edge(x, y, x + 1, y, [[x, y - up, round(x, y, -1, -1)], [x + 1, y - up, round(x, y, 1, -1)]]);
    if (!has(x + 1, y)) edge(x + 1, y, x + 1, y + 1, []);
    if (!has(x, y + 1)) { const h = y + 1 - down(x, y); edge(x + 1, y + 1, x, y + 1, [[x + 1, h, round(x, y, 1, 1)], [x, h, round(x, y, -1, 1)]]); }
    if (!has(x - 1, y)) edge(x, y + 1, x, y, []);
  }
  const loops = [];
  for (const list of from.values()) while (list.length) {
    let e = list.pop();
    const [sx, sy] = e.at, pts = [];
    for (;;) {
      pts.push(...e.pts);
      if (e.to[0] === sx && e.to[1] === sy) break;
      const next = from.get(e.to.join()), d = e.d;
      // 대각선으로 맞닿은 꼭짓점: 덩어리를 오른쪽에 둔 채 오른쪽으로 꺾는다(두 덩어리가 붙지 않게)
      let i = next.findIndex(n => n.d[0] === -d[1] && n.d[1] === d[0]);
      if (i < 0 || next.length === 1) i = 0;
      e = next.splice(i, 1)[0];
    }
    // 겹친 점과 곧게 이어진 점은 뺀다
    let p = pts.filter((a, i) => { const b = pts[(i + 1) % pts.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6; });
    p = p.filter((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length]; return Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 1e-9; });
    loops.push(p);
  }
  return loops;
}
// 상하좌우로 이어진 무리로 나눈다. key(x, y): 무리 이름(없으면 빼는 칸). pad: 지도 밖 몇 칸까지
function groups(W, H, key, pad = 0) {
  const seen = new Set(), out = [], id = (x, y) => (y + 1) * (W + 2) + x + 1;
  for (let y = -pad; y < H + pad; y++) for (let x = -pad; x < W + pad; x++) {
    const k = key(x, y);
    if (!k || seen.has(id(x, y))) continue;
    const cells = [[x, y]];
    seen.add(id(x, y));
    for (let i = 0; i < cells.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const u = cells[i][0] + dx, v = cells[i][1] + dy;
      if (u < -pad || v < -pad || u >= W + pad || v >= H + pad || seen.has(id(u, v)) || key(u, v) !== k) continue;
      seen.add(id(u, v)); cells.push([u, v]);
    }
    out.push([k, cells]);
  }
  return out;
}

// 방 하나의 모양. walls: [{ skin, top·body(둘레 고리), fronts: [[x0, x1, 바닥 y, 왼끝 둥근가, 오른끝]], box }], ice: [고리], sills: [[x0, y0, x1, y1]]
export function roomPlan(region, cfg) {
  const { map } = region, H = map.length, W = map[0].length;
  const theme = (x, y) => ((region.areas || []).find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || {}).theme;
  // 벽 대신 다른 것이 서 있는 칸: 재료 통·식탁, 벽 자리의 장식, 큰 볼거리(뒤로 벽이 이어지면 벽도 그린다)
  const gone = new Set();
  for (const o of region.stations || []) if (o.kind !== 'pan') gone.add(o.x + ',' + o.y);
  // 장식 그림이 안 왔으면 그 칸은 벽으로 둔다(안 보이는 것에 부딪히지 않게)
  for (const o of region.stands || []) if (cfg.sprite[o.art]) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (map[y][x] !== 'p') gone.add(x + ',' + y);
  for (const l of region.landmarks || []) for (let y = l.y; y < l.y + l.h; y++) {
    if (y === l.y && map[y][l.x - 1] === '#' && map[y][l.x + l.w] === '#') continue;
    for (let x = l.x; x < l.x + l.w; x++) gone.add(x + ',' + y);
  }
  const wall = (x, y) => (map[y][x] === '#' || map[y][x] === 'p') && !gone.has(x + ',' + y);
  const solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H || wall(x, y);
  // 지도 끝의 벽은 한 칸 밖까지 이어 그린다(끝에 테두리가 보이지 않게)
  const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
  const skinAt = (x, y) => { const u = cl(x, W), v = cl(y, H); return wall(u, v) ? variantOf(cfg, map[v][u], theme(u, v), u, v) : null; };
  const walls = groups(W, H, skinAt, 1).map(([skin, cells]) => {
    const S = cfg.skins[skin], fronts = [];
    for (const [x, y] of [...cells].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
      if (solid(x, y + 1)) continue;
      const f = fronts[fronts.length - 1];
      if (f && f[2] === y + 1 && f[1] === x) { f[1] = x + 1; f[4] = !solid(x + 1, y); }
      else fronts.push([x, x + 1, y + 1, !solid(x - 1, y), !solid(x + 1, y)]);
    }
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
    return { skin, cells, fronts, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1],
      top: outline(cells, solid, { up: S.lift, down: (x, y) => (solid(x, y + 1) ? S.lift : S.face), r: S.r }),
      body: outline(cells, solid, { up: S.lift, down: (x, y) => (solid(x, y + 1) ? S.lift : 0), r: S.r }) };
  });
  const ice = groups(W, H, (x, y) => (map[y][x] === '~' ? 'ice' : null)).map(([, cells]) => ({ cells, loops: outline(cells, () => false, { r: 0.42, fillet: 0.3 }) }));
  // 문지방: 바닥이 바뀌는 자리 가운데 두 쪽 다 트인 곳
  const sills = [];
  const put = (x0, y0, x1, y1) => { const s = sills.find(q => q[2] === x0 && q[3] === y0 && (q[0] === q[2]) === (x0 === x1)); if (s) { s[2] = x1; s[3] = y1; } else sills.push([x0, y0, x1, y1]); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (solid(x, y)) continue;
    if (y + 1 < H && !solid(x, y + 1) && theme(x, y) !== theme(x, y + 1)) put(x, y + 1, x + 1, y + 1);
    if (x + 1 < W && !solid(x + 1, y) && theme(x, y) !== theme(x + 1, y)) put(x + 1, y, x + 1, y + 1);
  }
  return { walls, ice, sills };
}

// ── 그림 재료(지역마다 한 번) ──
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  const g = c.getContext('2d');
  if (!g) throw new Error('벽 무늬 캔버스를 못 만듦(메모리)');   // artPrep가 받아 도형으로
  g.imageSmoothingQuality = 'high';
  return [c, g];
};
// 벽 그림에서 앞면만 곧게 펴서, 좌우로 뒤집어 가며 이어 붙인 무늬(어디서 이어도 이음매가 없다). 높이 1칸, 앞면은 아래 face칸
// quad: 그림에서 앞면의 네 귀 [왼쪽 x, 위 y, 아래 y, 오른쪽 x, 위 y, 아래 y]
const U = 360;
function frontTexture(img, [x0, t0, b0, x1, t1, b1], face) {
  const h = face * U, w = Math.round((x1 - x0) * h / ((b0 - t0 + b1 - t1) / 2)), [c, g] = canvas(w * 2, U);
  for (let i = 0; i < w; i++) {
    const k = (i + 0.5) / w, x = x0 + (x1 - x0) * k, t = t0 + (t1 - t0) * k, b = b0 + (b1 - b0) * k;
    for (const u of [i, 2 * w - 1 - i]) g.drawImage(img, Math.min(x, img.width - 1), t, 1, b - t, u, U - h, 1, h);
  }
  return { img: c, tile: 2 * w / U };
}
// 그림의 한 조각을 상하좌우로 뒤집어 이은 윗면 무늬. tile: 한 장이 덮는 칸 수
function mirrored(img, [x, y, w, h], tile) {
  const [c, g] = canvas(w * 2, w * 2);
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.setTransform(sx, 0, 0, sy, w, w); g.drawImage(img, x, y, w, h, 0, 0, w, w); }
  return { img: c, tile };
}
// 못 온 그림 대신 쓰는 단색 무늬(한 장이 빠져도 방 전체가 네모 도형으로 돌아가지 않게. 늦게 오면 worldart.js가 바꿔 끼운다)
function plain(color) { const [c, g] = canvas(32, 32); g.fillStyle = color; g.fillRect(0, 0, 32, 32); return { img: c, tile: 1 }; }
// 못 온 땅 무늬는 그 구역 색으로 칠한 단색 무늬로 채운다. want: 무늬 이름 → 색
export function roomGround(ground, want) {
  const out = { ...ground };
  for (const [k, c] of Object.entries(want)) if (!out[k]) out[k] = plain(c);
  return out;
}
// 벽 윗면의 도톰한 블록(반 칸짜리). 바닥·얼음판 무늬와 헷갈리지 않게: 위·왼쪽은 밝고 아래·오른쪽은 어둡다
function studs(color) {
  const n = 128, a = 5, b = 25, [c, g] = canvas(n, n);
  g.fillStyle = color; g.fillRect(0, 0, n, n);
  const face = (style, ...p) => { g.fillStyle = style; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
  const A = [a, a], B = [n - a, a], C = [n - a, n - a], D = [a, n - a], p = [b, b], q = [n - b, b], r = [n - b, n - b], s = [b, n - b];
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, 0, n, a); g.fillRect(0, n - a, n, a); g.fillRect(0, a, a, n - 2 * a); g.fillRect(n - a, a, a, n - 2 * a);
  face('rgba(255,255,255,0.3)', A, B, q, p); face('rgba(255,255,255,0.13)', A, p, s, D);
  face('rgba(0,0,0,0.2)', B, C, r, q); face('rgba(0,0,0,0.36)', D, s, r, C);
  return { img: c, tile: 0.5 };
}
// 긴 널빤지(두 칸 길이, 한 칸에 두 줄, 나뭇결과 못). 가로로 이은 것과 세로로 이은 것 한 벌
function boards(color) {
  const n = 256, make = up => {
    const [c, g] = canvas(up ? n : n * 2, up ? n * 2 : n);
    if (up) { g.translate(n, 0); g.rotate(Math.PI / 2); }
    g.fillStyle = color; g.fillRect(0, 0, n * 2, n);
    for (let b = 0; b < 2; b++) {
      const y = b * n / 2, h = n / 2, end = b ? 360 : 120;
      g.fillStyle = b ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)'; g.fillRect(0, y, n * 2, h);
      for (let i = 0; i < 9; i++) {   // 나뭇결: 좌우가 이어지게 한 바퀴 도는 물결
        const v = y + 14 + i * 12 + 5 * hash(i, b), k = 1 + Math.floor(3 * hash(b, i));
        g.beginPath();
        for (let x = 0; x <= n * 2; x += 16) g.lineTo(x, v + 3 * Math.sin(x / (n * 2) * TAU * k + i * 2));
        g.strokeStyle = i % 3 ? 'rgba(12,14,20,0.26)' : 'rgba(225,232,240,0.16)'; g.lineWidth = 1.5 + 2 * hash(i, b + 4); g.stroke();
      }
      g.fillStyle = 'rgba(235,242,250,0.2)'; g.fillRect(0, y + 5, n * 2, 4);
      g.fillStyle = 'rgba(6,8,12,0.7)'; g.fillRect(0, y, n * 2, 5); g.fillRect(end, y, 5, h);   // 널 사이 틈, 이은 자리
      for (const u of [end - 16, end + 21]) for (const v of [y + 32, y + h - 26]) { g.beginPath(); g.arc(u, v, 5, 0, TAU); g.fill(); }
    }
    return { img: c, tile: up ? 1 : 2 };
  };
  return [make(false), make(true)];
}
// 벽들이 바닥에 드리우는 그림자(빛은 왼쪽 위): 번지는 그림자는 비싸서 지도 전체를 작게 한 번만 그려 두고, 땅 조각에는 늘여 붙인다
const SK = 24;   // 칸당 점
export function roomShadow(room, W, H) {
  const [c, g] = canvas(W * SK, H * SK), far = (W + 4) * SK;   // 몸통은 캔버스 밖에 그리고 그림자만 안에 떨어뜨린다
  g.fillStyle = '#000';
  for (const [blur, dx, dy, a] of [[0.4, 0.05, 0.09, 0.5], [0.1, 0.02, 0.05, 0.55]]) {
    g.shadowColor = `rgba(14,8,14,${a})`; g.shadowBlur = blur * SK; g.shadowOffsetX = far + dx * SK; g.shadowOffsetY = dy * SK;
    for (const w of room.walls) { g.beginPath(); trace(g, w.body, x => x * SK - far, y => y * SK, SK); g.fill(); }
  }
  return c;
}
export function roomSkins(cfg) {
  const out = {};
  for (const [name, S] of Object.entries(cfg.skins)) {
    const img = (cfg.sprite[name] || {}).img, t = S.top, base = S.edge || '#3f8f26', flat = t.ground && cfg.ground[t.ground];
    const [lie, stand] = t.boards ? boards(t.boards) : [];
    out[name] = { ...S, img, stand, front: img ? frontTexture(img, S.quad, S.face) : plain(base), flat: lie || (t.studs ? studs(t.studs) : flat ? { ...flat, tile: t.tile } : t.crop && img ? mirrored(img, t.crop, t.tile) : plain(base)) };
  }
  return out;
}

// ── 그리기 ── (sx, sy: 칸 → px, r: 그리는 칸 범위)
function trace(ctx, loops, sx, sy, Z, dx = 0, dy = 0) {
  for (const p of loops) {
    const n = p.length;
    const at = i => p[(i + n) % n], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m = mid(at(0), at(1));
    ctx.moveTo(sx(m[0] + dx), sy(m[1] + dy));
    for (let i = 1; i <= n; i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), q = Math.min(b[2], Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, Math.hypot(c[0] - b[0], c[1] - b[1]) / 2);
      if (q > 0.01) ctx.arcTo(sx(b[0] + dx), sy(b[1] + dy), sx(c[0] + dx), sy(c[1] + dy), q * Z);
      else ctx.lineTo(sx(b[0] + dx), sy(b[1] + dy));
    }
    ctx.closePath();
  }
}
// 산울타리: 둘레에 잎 뭉치가 볼록볼록
function bumps(ctx, loops, sx, sy, Z) {
  for (const p of loops) p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 0.24));
    for (let j = 0; j < n; j++) {
      const k = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, R = (0.1 + 0.05 * hash(x * 3.7, y * 5.1)) * Z;
      ctx.moveTo(sx(x) + R, sy(y)); ctx.arc(sx(x), sy(y), R, 0, TAU);
    }
  });
}
const near = (b, r, m = 1) => b[2] + m >= r.x0 && b[0] - m <= r.x1 + 1 && b[3] + m >= r.y0 && b[1] - m <= r.y1 + 1;

// 둥글게 번지는 빛(바닥에 떨어진 햇살·샹들리에 불빛). [x, y, 반지름 가로, 세로, 색, 진하기, 기울기]
function pool(ctx, [x, y, rx, ry, c, a, rot = 0], sx, sy, Z) {
  ctx.save();
  ctx.translate(sx(x), sy(y)); ctx.rotate(rot); ctx.scale(rx * Z, ry * Z);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.45, `rgba(${c},${a * 0.62})`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
// 벽 아래 깔리는 것: 오솔길, 바닥의 빛, 얼음판, 문지방
export function roomFloor(ctx, room, region, A, r, sx, sy, Z, ox, oy, dpr) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  // 길과 빛은 제 구역 안에만(문 너머 다른 바닥에 묻지 않게)
  const within = (x, y, paint) => {
    const a = region.areas.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    ctx.save();
    ctx.beginPath(); ctx.rect(sx(a.x), sy(a.y), a.w * Z, a.h * Z); ctx.clip();
    paint(); ctx.restore();
  };
  for (const t of region.trails || []) within(...t[1], () => { for (let w = 1.36; w > 0.6; w -= 0.08) {   // 밟아서 난 흙길: 가장자리가 스러진다
    ctx.beginPath();
    t.forEach(([x, y], i) => {
      if (!i) { ctx.moveTo(sx(x), sy(y)); return; }
      const n = t[i + 1];
      if (n) ctx.quadraticCurveTo(sx(x), sy(y), sx((x + n[0]) / 2), sy((y + n[1]) / 2)); else ctx.lineTo(sx(x), sy(y));
    });
    ctx.strokeStyle = 'rgba(204,166,106,0.12)'; ctx.lineWidth = w * Z; ctx.stroke();
  } });
  for (const l of region.lights || []) if (near([l[0] - l[2], l[1] - l[2], l[0] + l[2], l[1] + l[2]], r, 0)) within(l[0], l[1], () => pool(ctx, l, sx, sy, Z));
  for (const i of room.ice) {
    const path = (dx = 0, dy = 0) => { ctx.beginPath(); trace(ctx, i.loops, sx, sy, Z, dx, dy); };
    // 둘레로 번진 서리
    for (let w = 0.72; w > 0.1; w -= 0.08) { path(); ctx.strokeStyle = 'rgba(232,248,255,0.1)'; ctx.lineWidth = w * Z; ctx.stroke(); }
    ctx.save();
    path(); ctx.clip();
    texRect(ctx, A.ground[A.slick] || A.ground.frost || A.ground[A.base], ox, oy, Z, dpr, sx(r.x0), sy(r.y0), (r.x1 - r.x0 + 1) * Z, (r.y1 - r.y0 + 1) * Z);
    ctx.fillStyle = 'rgba(120,205,255,0.16)'; ctx.fillRect(sx(r.x0), sy(r.y0), (r.x1 - r.x0 + 1) * Z, (r.y1 - r.y0 + 1) * Z);
    // 비스듬한 빛줄기(거울처럼 매끈하다): 지도에 붙은 자리
    for (const [x, y] of i.cells) {
      const k = hash(x * 3.1, y * 7.7);
      if ((x + y) % 2) continue;
      for (const [off, w, a] of [[0, 0.13, 0.5], [0.22, 0.05, 0.4]]) {
        const u = x + 0.3 + k * 0.25 + off, v = y + 0.22 + k * 0.1, l = 0.34 + k * 0.2;
        ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = w * Z;
        ctx.beginPath(); ctx.moveTo(sx(u + l * 0.5), sy(v)); ctx.lineTo(sx(u - l * 0.3), sy(v + l)); ctx.stroke();
      }
    }
    path(); ctx.strokeStyle = 'rgba(46,120,176,0.35)'; ctx.lineWidth = Z * 0.2; ctx.stroke();            // 얼음 두께(안쪽 그늘)
    path(-0.02, -0.03); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Z * 0.075; ctx.stroke();
    ctx.restore();
  }
  for (const [x0, y0, x1, y1] of room.sills) {
    if (!near([x0, y0, x1, y1], r)) continue;
    const flat = y0 === y1, w = 0.17, X = sx(x0), Y = sy(y0), L = (flat ? x1 - x0 : y1 - y0) * Z;
    ctx.save();
    ctx.translate(X, Y);
    if (!flat) { ctx.rotate(Math.PI / 2); ctx.scale(1, -1); }
    for (let h = 0.56; h > 0.18; h -= 0.05) { ctx.fillStyle = 'rgba(20,10,4,0.06)'; ctx.fillRect(0, (0.02 - h / 2) * Z, L, h * Z); }
    const g = ctx.createLinearGradient(0, -w / 2 * Z, 0, w / 2 * Z);
    g.addColorStop(0, '#f0d9a4'); g.addColorStop(0.25, '#c79a55'); g.addColorStop(0.75, '#9c7036'); g.addColorStop(1, '#5f401c');
    ctx.fillStyle = g; ctx.fillRect(0, -w / 2 * Z, L, w * Z);
    ctx.fillStyle = 'rgba(70,42,14,0.75)';
    for (let i = 0; i < L / Z; i++) for (const u of [0.14, 0.86]) { ctx.beginPath(); ctx.arc((i + u) * Z, 0, Z * 0.025, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

// 세로로 뻗은 벽 칸(널빤지를 세로로 놓을 자리): 위아래로 이어진 길이가 좌우보다 긴 칸
const upright = w => {
  if (w.up) return w.up;
  const own = new Set(w.cells.map(String)), run = (x, y, dx, dy) => { let n = 0; while (own.has([x + dx * (n + 1), y + dy * (n + 1)].join())) n++; return n; };
  return (w.up = w.cells.filter(([x, y]) => run(x, y, 0, -1) + run(x, y, 0, 1) > run(x, y, -1, 0) + run(x, y, 1, 0)));
};
// 벽·조리대 덩어리들: 그림자 → 앞면 → 윗면
export function roomWalls(ctx, room, skins, shade, r, sx, sy, Z, ox, oy, dpr) {
  // 둘레 네모가 아니라 칸으로 고른다: 지도 둘레를 두르는 벽은 네모가 방 전체라 먼 조각에서도 그리게 된다
  const list = room.walls.filter(w => near(w.box, r) && w.cells.some(([x, y]) => x >= r.x0 - 1 && x <= r.x1 + 1 && y >= r.y0 - 1 && y <= r.y1 + 1));
  ctx.save();
  ctx.lineJoin = 'round';
  // 바닥 그림자(roomShadow). 몸통을 까맣게 채운 자리는 앞면·윗면이 덮는다
  const nx = r.x1 - r.x0 + 1, ny = r.y1 - r.y0 + 1;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(shade, r.x0 * SK, r.y0 * SK, nx * SK, ny * SK, sx(r.x0), sy(r.y0), nx * Z, ny * Z);
  ctx.fillStyle = '#1a1216';
  for (const w of list) { ctx.beginPath(); trace(ctx, w.body, sx, sy, Z); ctx.fill(); }
  for (const w of list) {
    const S = skins[w.skin];
    for (const [x0, x1, y, endL, endR] of w.fronts) {
      if (!near([x0, y - 1, x1, y], r)) continue;
      const X = sx(x0), Y = sy(y - S.face), Wd = (x1 - x0) * Z, Hd = S.face * Z, q = Z * 0.09;
      ctx.save();
      // 아래 귀퉁이만 둥글게(위는 윗면이 덮는다)
      ctx.beginPath(); ctx.moveTo(X, Y - Z * 0.14); ctx.lineTo(X + Wd, Y - Z * 0.14);
      ctx.arcTo(X + Wd, Y + Hd, X, Y + Hd, endR ? q : 0); ctx.arcTo(X, Y + Hd, X, Y, endL ? q : 0); ctx.closePath(); ctx.clip();
      ctx.fillStyle = S.leafy ? '#2c7a1a' : S.edge; ctx.fillRect(X, Y - Z * 0.2, Wd, Z * 0.22);   // 윗면의 둥근 귀퉁이 아래로 보이는 자리
      texRect(ctx, S.front, ox, oy, Z, dpr, X, Y, Wd, Hd);
      // 끝은 둥글게 돌아가는 것처럼 어둡게, 이어지는 안쪽 구석은 그늘
      const side = (at, dir, a, l) => {
        const g = ctx.createLinearGradient(at, 0, at + dir * l * Z, 0);
        g.addColorStop(0, `rgba(12,8,16,${a})`); g.addColorStop(1, 'rgba(12,8,16,0)');
        ctx.fillStyle = g; ctx.fillRect(dir > 0 ? at : at - l * Z, Y, l * Z, Hd);
      };
      side(X, 1, endL ? 0.3 : 0.4, endL ? 0.16 : 0.24); side(X + Wd, -1, endR ? 0.46 : 0.34, endR ? 0.22 : 0.2);
      const v = ctx.createLinearGradient(0, Y, 0, Y + Hd);
      v.addColorStop(0, 'rgba(255,255,255,0.08)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, S.leafy ? 'rgba(4,22,10,0.55)' : 'rgba(10,6,16,0.26)');
      ctx.fillStyle = v; ctx.fillRect(X, Y, Wd, Hd);
      ctx.restore();
    }
    const path = (dx = 0, dy = 0) => { ctx.beginPath(); trace(ctx, w.top, sx, sy, Z, dx, dy); };
    if (S.leafy) {   // 잎 뭉치 밑 그늘
      ctx.save(); ctx.translate(0, Z * 0.06);
      ctx.beginPath(); bumps(ctx, w.top, sx, sy, Z); ctx.fillStyle = 'rgba(8,34,6,0.4)'; ctx.fill(); ctx.restore();
    }
    ctx.save();
    path(); if (S.leafy) bumps(ctx, w.top, sx, sy, Z);
    ctx.clip();
    const X = sx(Math.max(r.x0, w.box[0]) - 0.5), Y = sy(Math.max(r.y0, w.box[1]) - 0.5), Wd = sx(Math.min(r.x1 + 1, w.box[2]) + 0.5) - X, Hd = sy(Math.min(r.y1 + 1, w.box[3]) + 0.5) - Y;
    if (Wd > 0 && Hd > 0) {
      texRect(ctx, S.flat, ox, S.top.studs || S.stand ? oy - S.lift * Z : oy, Z, dpr, X, Y, Wd, Hd);
      if (S.stand) for (const [x, y] of upright(w)) if (x >= r.x0 - 1 && x <= r.x1 + 1 && y >= r.y0 - 1 && y <= r.y1 + 1) texRect(ctx, S.stand, ox, oy - S.lift * Z, Z, dpr, sx(x), sy(y - S.lift), Z, Z);
      if (S.wash) { ctx.fillStyle = S.wash; ctx.fillRect(X, Y, Wd, Hd); }
    }
    const line = (dx, dy, lw, c) => { path(dx, dy); ctx.strokeStyle = c; ctx.lineWidth = lw * 2 * Z; ctx.stroke(); };
    if (S.leafy) {   // 둥글게 말려 내려가는 잎: 아래·오른쪽은 어둡고 위·왼쪽은 밝다
      for (let i = 2; i <= 6; i += 2) { line(-0.03, -0.05, i * 0.03, 'rgba(4,40,8,0.115)'); line(0.05, 0.07, i * 0.022, 'rgba(228,255,140,0.105)'); }
      // 하얀 꽃 몇 송이(벽 그림에서 오려 붙인다)
      const [fx, fy, fr] = S.flower, img = S.img;
      if (img) for (const [x, y] of w.cells) {
        if (hash(x * 5.3, y * 3.9) > 0.55 || x < r.x0 - 1 || x > r.x1 + 1 || y < r.y0 - 1 || y > r.y1 + 1) continue;
        const X = sx(x + 0.24 + 0.5 * hash(x, y * 2.3)), Y = sy(y - S.lift + 0.18 + 0.3 * hash(x * 1.7, y)), R = Z * 0.075;
        ctx.save();
        ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.clip();
        ctx.drawImage(sized(img, img.width * R / fr * dpr), X - fx * R / fr, Y - fy * R / fr, img.width * R / fr, img.height * R / fr);
        ctx.restore();
      }
    } else {
      for (let i = 1; i <= 5; i++) line(0.01, 0.015, S.rim + i * 0.022, 'rgba(30,16,12,0.09)');   // 테두리 안쪽 그늘(판이 살짝 패였다)
      line(0, 0, S.rim, S.edge);
      line(0.012, 0.018, S.rim * 0.28, S.light);               // 왼쪽 위로 빛
      line(-0.012, -0.012, S.rim * 0.12, 'rgba(30,14,4,0.45)');
    }
    ctx.restore();
  }
  ctx.restore();
}

// ── 매 프레임: 얼음의 반짝임과 냉장고 방의 찬 김 ──
// dot(색, x, y, 반지름, 진하기): worlddraw.js의 둥근 빛
export function roomAir(ctx, region, room, sx, sy, Z, now, r, dot) {
  for (const i of room.ice) for (const [x, y] of i.cells) {
    if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1 || hash(x * 1.7, y * 2.9) > 0.5) continue;
    const a = Math.max(0, Math.sin(now * 1.5 + hash(x, y) * TAU)) ** 4, R = Z * 0.17 * a, X = sx(x + 0.25 + 0.5 * hash(y, x)), Y = sy(y + 0.25 + 0.5 * hash(x + 9, y));
    if (R < 1) continue;
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath();
    for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4, l = j % 2 ? R * 0.2 : R; ctx.lineTo(X + Math.cos(t) * l, Y + Math.sin(t) * l); }
    ctx.fill();
  }
  for (const a of region.areas) {
    if (a.theme !== 'frost' || !near([a.x, a.y, a.x + a.w, a.y + a.h], r, 0)) continue;
    ctx.save();
    ctx.beginPath(); ctx.rect(sx(a.x), sy(a.y), a.w * Z, a.h * Z); ctx.clip();
    for (let i = 0; i < 36; i++) {   // 바닥에 깔려 천천히 흐르는 하얀 김
      const p = (now * 0.012 * (0.7 + hash(i, 1)) + hash(i, 2)) % 1, x = a.x - 2 + p * (a.w + 4), y = a.y + 1.2 + hash(i, 3) * (a.h - 1.6) + Math.sin(now * 0.3 + i) * 0.25;
      if (x + 2.4 < r.x0 || x - 2.4 > r.x1 + 1) continue;
      ctx.save();
      ctx.translate(sx(x), sy(y)); ctx.scale(1, 0.34);
      dot(ctx, '235,248,255', 0, 0, Z * (1.7 + hash(i, 4)), 0.42 + 0.1 * Math.sin(now * 0.6 + i * 2));
      ctx.restore();
    }
    ctx.restore();
  }
}
