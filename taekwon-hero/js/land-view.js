// 1~5번 땅 그리기: 그림을 얇은 세로 조각으로 잘라 땅 높이를 따라 휘어 붙임 → 비탈에서도 풀과 돌이 안 끊김. 끝은 둥글고 구덩이 안쪽 벽도 보임.
import { islands, islandH } from './wind-view.js';

const hash = i => { const x = Math.sin(i * 127.1 + 5.3) * 43758.5453; return x - Math.floor(x); };
const mod = (a, n) => ((a % n) + n) % n;
const CHUNK = 0.8, DEPTH = 1.25;
// 땅 그림을 재어 둔 값. w: 그림 한 바퀴의 폭(월드), feet: 발이 닿는 줄(그림 px), soil: 아래로 되풀이할 흙(돌) 시작 줄, cap: 모서리 둥글기
const TREES = [['w-grass', 0.085, 5], ['w-flower1', 0.08, 3], ['w-flower2', 0.08, 3], ['w-rock2', 0.1, 1], ['bush', 0.12, 1]];
export const LAND = {
  trail: { tex: 'g-trail', bg: 'bgt-1', w: 1.3, feet: 60, soil: 235, cap: 0.05, deep: [46, 22, 12], line: '#2a1208', deco: [...TREES, ['w-pine', 0.36, 1]] },
  river: { tex: 'g-river', bg: 'bgt-2', w: 1.35, feet: 42, soil: 180, cap: 0.05, deep: [70, 40, 14], line: '#2b1a08', deco: TREES },
  tower: { tex: 'g-tower', bg: 'bgt-3', w: 1.2, feet: 52, soil: 323, cap: 0.022, deep: [32, 34, 48], line: '#141a26', deco: [['w-grass', 0.08, 3], ['w-flower1', 0.075, 2], ['w-flower2', 0.075, 2]] },
  cave: { tex: 'g-cave', bg: 'bgt-4', w: 1.25, feet: 32, soil: 156, cap: 0.04, deep: [16, 14, 44], line: '#0d0a26', deco: [] },
  castle: { tex: 'g-castle', bg: 'bgt-5', w: 1.45, feet: 18, soil: 212, cap: 0.014, deep: [12, 20, 52], line: '#0a1028', deco: [] },
};
export const landImages = kind => { const A = LAND[kind]; return A ? [A.tex, A.bg, ...A.deco.map(d => d[0]), 'g-plank', 'g-deck', 'g-crate', 'g-wedge', 'g-post', 'g-pillar'] : []; };

export function createLand(g, img, c, kind) {
  const A = LAND[kind], isl = islands(c.ground), chunks = new Map();
  const ready = im => im && im.complete && im.naturalWidth;
  const rgba = a => `rgba(${A.deep},${a})`;
  // 옆 땅과 붙어 있는 끝은 둥글리지 않음: 낮은 쪽이 높은 쪽 밑으로 평평하게 들어감
  isl.forEach((is, i) => {
    const L = isl[i - 1], N = isl[i + 1];
    is.i = i; is.lowL = !!L && Math.abs(L.x1 - is.x0) < 0.011 && islandH(L, L.x1) > islandH(is, is.x0);
    is.lowR = !!N && Math.abs(N.x0 - is.x1) < 0.011 && islandH(N, N.x0) > islandH(is, is.x1);
    is.a = is.x0 - (is.lowL ? 0.12 : 0); is.b = is.x1 + (is.lowR ? 0.12 : 0);
  });
  // 낮은 땅부터 그려야 높은 땅의 벽이 앞에 옴
  const order = isl.slice().sort((p, q) => Math.max(islandH(p, p.x0), islandH(p, p.x1)) - Math.max(islandH(q, q.x0), islandH(q, q.x1)));

  let tall = null;                       // 흙 부분을 거울처럼 아래로 이어 붙인 긴 그림
  function tex() {
    const im = img[A.tex]; if (tall || !ready(im)) return tall;
    const W = im.naturalWidth, H = im.naturalHeight, sh = H - A.soil, n = 5;
    tall = document.createElement('canvas'); tall.width = W; tall.height = H + sh * n; const q = tall.getContext('2d'); q.drawImage(im, 0, 0);
    for (let k = 0; k < n; k++) {
      q.save(); const y = H + sh * k; if (k % 2 === 0) { q.translate(0, y + sh); q.scale(1, -1); } else q.translate(0, y);
      q.drawImage(im, 0, A.soil, W, sh, 0, 0, W, sh + 1); q.restore();
    }
    return tall;
  }
  function chunkOf(is, n, unit, dpr) {
    const key = `${is.i}:${n}:${Math.round(unit * dpr)}`; let ch = chunks.get(key);
    if (ch) { chunks.delete(key); chunks.set(key, ch); return ch; }
    const im = tex(); if (!im) return null;
    const x0 = n * CHUNK, px = unit * dpr, ppu = im.width / A.w, lip = A.feet / ppu;
    let top = -9, low = 9; for (let k = 0; k <= 16; k++) { const h = islandH(is, x0 + CHUNK * k / 16); top = Math.max(top, h); low = Math.min(low, h); }
    top += lip + 0.01; const bot = low - DEPTH;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(CHUNK * px) + 2; cv.height = Math.ceil((top - bot) * px);
    const q = cv.getContext('2d'); q.imageSmoothingQuality = 'high'; const step = 2, C = A.cap, toY = h => (top - h) * px;
    for (let p = 0; p < cv.width; p += step) {
      const wx = x0 + (p + step / 2) / px; if (wx < is.a || wx > is.b) continue;
      const d = Math.min(is.lowL ? 9 : wx - is.x0, is.lowR ? 9 : is.x1 - wx), e = d < C ? C - Math.sqrt(C * C - (C - d) ** 2) : 0;
      const h = islandH(is, wx) - e * 0.8, u = mod(wx, A.w) * ppu, uw = Math.min(step / px * ppu, im.width - u), len = h + lip - bot;
      q.drawImage(im, u, 0, uw, len * ppu, p, toY(h + lip), step + 0.5, len * px);
      const gr = q.createLinearGradient(0, toY(h - 0.16), 0, toY(h - 0.72)); gr.addColorStop(0, rgba(0)); gr.addColorStop(0.4, rgba(0.4)); gr.addColorStop(0.7, rgba(0.86)); gr.addColorStop(1, rgba(1));
      q.fillStyle = gr; q.fillRect(p, toY(h - 0.16), step + 0.5, cv.height);
    }
    q.globalCompositeOperation = 'source-atop';      // 절벽 옆면: 안쪽으로 부드러운 그늘과 굵은 테두리
    for (const [ex, dir, flat] of [[is.x0, 1, is.lowL], [is.x1, -1, is.lowR]]) if (!flat && ex > x0 - 0.2 && ex < x0 + CHUNK + 0.2) {
      const a = (ex - x0) * px, b = a + dir * 0.1 * px, gr = q.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, rgba(0.6)); gr.addColorStop(1, rgba(0));
      q.fillStyle = gr; q.fillRect(Math.min(a, b), 0, Math.abs(b - a), cv.height);
      const lw = 0.008 * px, y = toY(islandH(is, ex) - C * 0.55); const lg = q.createLinearGradient(0, y, 0, y + 0.6 * px); lg.addColorStop(0, A.line); lg.addColorStop(1, rgba(1)); q.fillStyle = lg; q.fillRect(dir > 0 ? a : a - lw, y, lw, cv.height);
    }
    ch = { cv, top, x0, bot }; chunks.set(key, ch);
    while (chunks.size > 9) chunks.delete(chunks.keys().next().value);
    return ch;
  }

  // 길가의 풀, 꽃, 바위: 함정과 장치 옆은 비워 둠
  const busy = [...c.hazards.map(h => h.home), ...[c.seesaw, c.bridge].filter(Boolean).flatMap(b => [b.x0 - 0.2, (b.x0 + b.x1) / 2, b.x1 + 0.2]),
    ...(c.lifts || []).flatMap(l => [l.x0, l.x1 + 0.1]), ...(c.handles || []).flatMap(h => [h.x0, h.gx]), ...(c.swings || []).map(s => s.x - 0.78), c.gateX + 0.3];
  const bag = A.deco.flatMap(([n, s, k]) => Array(k).fill([n, s]));
  const deco = isl.map((is, ii) => {
    const out = []; if (!bag.length) return out;
    for (let k = 0, x = is.x0 + 0.1; x < is.x1 - 0.08; k++, x += 0.16 + hash(k + ii * 31) * 0.32) {
      if (busy.some(b => Math.abs(b - x) < 0.22)) continue;
      const [n, s] = bag[Math.floor(hash(k * 7 + ii * 53) * bag.length)], big = s > 0.095;
      if (big && (x < is.x0 + 0.3 || x > is.x1 - 0.3)) continue;
      out.push({ n, x, s: s * (0.85 + 0.3 * hash(k + 3)), sway: !big });
    }
    return out;
  });
  function stand(name, x, y, h, v, skew = 0) {
    const im = img[name]; if (!ready(im)) return; const hh = h * v.unit, w = hh * im.naturalWidth / im.naturalHeight, sx = v.toX(x); if (sx < -w || sx > v.W + w) return;
    g.save(); g.translate(sx, v.yOf(y)); g.transform(1, 0, skew, 1, 0, 0); g.drawImage(im, -w / 2, -hh, w, hh); g.restore();
  }

  // 배경: 좌우가 이어지는 그림을 되풀이. 높이 오르면 조금만 따라 내려가고, 위 빈 곳은 하늘 맨 윗줄을 늘여 이어 줌. 돌려주는 값은 배경 아래끝
  function back(v, st, groundY, camY, fixed) {
    const bg = img[A.bg], { W, unit } = v; if (!ready(bg)) return groundY;
    const s = groundY / bg.naturalHeight * 1.02, bw = bg.naturalWidth * s, bh = bg.naturalHeight * s, by = groundY - bh + (fixed ? 0 : camY * unit * 0.35);
    for (let x = -mod(st.x * unit * 0.3, bw); x < W; x += bw) {
      if (by > 0) g.drawImage(bg, 0, 1, bg.naturalWidth, 2, x, 0, bw + 0.6, by + 1);
      g.drawImage(bg, x, by, bw + 0.6, bh);
    }
    return by + bh;
  }
  // 구덩이: 새까만 네모 대신 깊은 골짜기. 먼 숲에서 그늘로 서서히 어두워지고, 아래쪽에 흙벽이 어렴풋이 보임
  function pits(v, H, skip) {
    const im = tex(); if (!im) return; const { toX, yOf, unit, W } = v, z = unit * A.w / im.width;
    for (let k = 0; k + 1 < isl.length; k++) {
      const a = isl[k], b = isl[k + 1]; if (b.x0 - a.x1 < 0.02 || skip.some(m => m.x0 < b.x0 && m.x1 > a.x1)) continue;
      const wa = a.x1 - 0.06, xa = toX(wa), xb = toX(b.x0 + 0.06); if (xb < 0 || xa > W) continue;
      const y = yOf(Math.min(islandH(a, a.x1), islandH(b, b.x0)) - 0.1);
      g.save(); g.beginPath(); g.rect(xa, y, xb - xa, Math.max(0, H - y)); g.clip();
      g.globalAlpha = 0.3; for (let x = xa - mod(wa + 0.4, A.w) * unit; x < xb; x += im.width * z) g.drawImage(im, 0, A.soil, im.width, im.height - A.soil, x, y + 0.2 * unit, im.width * z + 0.5, (im.height - A.soil) * z);
      g.globalAlpha = 1; const gr = g.createLinearGradient(0, y + 0.06 * unit, 0, y + 0.55 * unit); gr.addColorStop(0, rgba(0)); gr.addColorStop(0.3, rgba(0.62)); gr.addColorStop(1, rgba(1)); g.fillStyle = gr; g.fillRect(xa, y, xb - xa, H);
      g.restore();
    }
  }
  function ground(v, st, dpr, H) {
    const { toX, yOf, unit, W } = v, wx0 = st.x - toX(st.x) / unit, wx1 = wx0 + W / unit;
    for (const is of order) {
      if (is.b < wx0 - 0.4 || is.a > wx1 + 0.4) continue;
      if (is.x1 - is.x0 < 0.15) {                      // 아주 좁은 땅은 돌기둥으로
        const im = img['g-pillar'], w = 0.11 * unit, x = toX((is.x0 + is.x1) / 2), y = yOf(islandH(is, is.x0)); if (!ready(im)) continue;
        g.drawImage(im, x - w / 2, y, w, 0.5 * unit); g.drawImage(im, im.naturalWidth * 0.1, im.naturalHeight * 0.3, im.naturalWidth * 0.8, im.naturalHeight * 0.5, x - w * 0.4, y + 0.42 * unit, w * 0.8, H); continue;
      }
      for (const d of deco[is.i]) if (d.x > wx0 - 0.4 && d.x < wx1 + 0.4) stand(d.n, d.x, islandH(is, d.x) + 0.012, d.s, v, d.sway ? 0.08 * Math.sin(st.t * 2.2 + d.x * 5) : 0);
      for (let n = Math.floor(Math.max(is.a, wx0 - 0.02) / CHUNK); n * CHUNK < Math.min(is.b, wx1 + 0.02); n++) {
        const ch = chunkOf(is, n, unit, dpr); if (!ch) continue;
        const x = toX(ch.x0), y = yOf(ch.top), hh = ch.cv.height / dpr; g.drawImage(ch.cv, x, y, ch.cv.width / dpr, hh);
        if (y + hh < H) { g.fillStyle = rgba(1); const a = Math.max(x, toX(is.a)), b = Math.min(x + CHUNK * unit + 1, toX(is.b)); g.fillRect(a, y + hh - 1, b - a, H - y - hh + 1); }
      }
      if (kind === 'river') { stand('w-rock2', is.x0 + 0.03, -0.1, 0.13, v); stand('w-rock1', is.x1 - 0.03, -0.1, 0.12, v); }
    }
  }
  return { back, pits, ground };
}
