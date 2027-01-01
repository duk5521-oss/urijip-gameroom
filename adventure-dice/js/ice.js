// 꽁꽁 언 모습: 캐릭터 윤곽을 그대로 두툼하게 감싼 얼음. 얼음 칸 그림(freeze.webp)의 결정 무늬를 입힌다.
export const ICE_PAD = 36;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TAU = Math.PI * 2;

export function iceLayer(img, tex) {
  const P = ICE_PAD, w = img?.width || 1, h = img?.height || 1, W = w + P * 2, H = h + P * 2;
  const fat = (r, color) => { const c = mk(W, H), g = c.getContext('2d'); if (img) { for (let k = 0; k < 28; k++) g.drawImage(img, P + Math.cos(k / 28 * TAU) * r, P + Math.sin(k / 28 * TAU) * r); g.drawImage(img, P, P); } if (color) { g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, W, H); } return c; };
  const shell = fat(13), inner = fat(6), out = mk(W, H), g = out.getContext('2d');
  // 몸통 얼음: 빛깔 + 결정 무늬 + 안에 비치는 캐릭터 + 겉면에 한 번 더 무늬
  const lg = g.createLinearGradient(0, 0, W * 0.5, H); lg.addColorStop(0, '#d9f6ff'); lg.addColorStop(0.45, '#63c8f7'); lg.addColorStop(1, '#1f86d6');
  g.drawImage(shell, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = lg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-atop';
  const skin = a => { if (!tex) return; const sx = tex.width * 0.1, sy = tex.height * 0.2, sw = tex.width * 0.8, sh = tex.height * 0.58, k = Math.max(W / sw, H / sh); g.globalAlpha = a; g.drawImage(tex, sx, sy, sw, sh, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k); g.globalAlpha = 1; };
  skin(0.8);
  if (img) {
    const b = mk(w, h), q = b.getContext('2d'); q.drawImage(img, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = '#3fb4f2'; q.globalAlpha = 0.78; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'screen'; q.fillStyle = '#2f7fb8'; q.globalAlpha = 0.2; q.fillRect(0, 0, w, h);
    q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(img, 0, 0);
    g.globalAlpha = 0.92; g.drawImage(b, P, P); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'soft-light'; skin(0.6);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(shell, 0, 0);   // 겹치기 방식에 따라 윤곽 밖으로 새는 무늬를 잘라 냄
  g.globalCompositeOperation = 'source-atop'; skin(0.08);
  // 비스듬한 번쩍 줄무늬
  g.save(); g.translate(W * 0.5, H * 0.4); g.rotate(-0.6); g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(-W, -34, W * 2, 20); g.fillRect(-W, -6, W * 2, 8); g.fillRect(-W, H * 0.3, W * 2, 14); g.restore();
  // 깎인 모서리: 테두리 안쪽은 밝게
  const rim = mk(W, H), r = rim.getContext('2d'); r.drawImage(shell, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(inner, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#eafaff'; r.fillRect(0, 0, W, H);
  g.globalAlpha = 0.8; g.drawImage(rim, 0, 0); g.globalAlpha = 1;
  // 위쪽에 쌓인 눈
  const snow = mk(W, H), s = snow.getContext('2d'); s.drawImage(shell, 0, 0); s.globalCompositeOperation = 'destination-out'; for (let y = 15; y <= 60; y += 5) s.drawImage(shell, 0, y); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, W, H);
  g.drawImage(snow, 0, 0);
  // 아래로 자란 고드름
  const tips = [];
  try {
    const d = shell.getContext('2d').getImageData(0, 0, W, H).data, on = (x, y) => y < H && d[(y * W + x) * 4 + 3] > 128;
    for (let x = P, k = 0; x < W - P; x += 15 + (k * 7) % 13, k++) for (let y = Math.floor(H * 0.3); y < H * 0.82; y++) if (on(x, y) && !on(x, y + 1) && !on(x, y + 26)) { tips.push([x, y, 20 + (k * 11) % 17, 6 + k % 3]); break; }
  } catch { /* 그림을 읽지 못하면 고드름만 빠진다 */ }
  g.globalCompositeOperation = 'source-over';
  for (const [x, y, len, half] of tips) { const q = g.createLinearGradient(0, y - 6, 0, y + len); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#aee6ff'); q.addColorStop(1, '#3fa9ec'); g.fillStyle = q; g.beginPath(); g.moveTo(x - half, y - 8); g.lineTo(x + half, y - 8); g.lineTo(x, y + len); g.closePath(); g.fill(); }
  // 바깥 선: 어느 칸 위에서도 윤곽이 보이게
  const edge = mk(W, H), e = edge.getContext('2d'); for (let k = 0; k < 16; k++) e.drawImage(out, Math.cos(k / 16 * TAU) * 6, Math.sin(k / 16 * TAU) * 6); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#0b3f86'; e.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-over'; g.drawImage(edge, 0, 0);
  return out;
}

// 얼음 그리기. 원점은 캐릭터 발밑 가운데. grow: 0→1 발에서 머리로 얼어붙음, crack: 0→1 조각나 흩어짐
export function drawIce(ctx, ice, w, h, k, { grow = 1, crack = 0, time = 0 } = {}) {
  const P = ICE_PAD * k, X = -w / 2 - P, Y = -h - P, W = w + P * 2, H = h + P * 2;
  if (crack > 0) {
    const C = 4, R = 6, cw = ice.width / C, ch = ice.height / R, sw = W / C, sh = H / R;
    for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) {
      const a = (i + 0.5) / C - 0.5, b = (j + 0.5) / R - 0.5, v = 90 + (i * 37 + j * 53) % 70;
      ctx.save(); ctx.globalAlpha *= Math.max(0, 1 - crack * crack); ctx.translate(X + (i + 0.5) * sw + a * v * 2.2 * crack, Y + (j + 0.5) * sh + b * v * 1.3 * crack - 70 * crack + 190 * crack * crack); ctx.rotate((a * 5 + b * 3) * crack);
      const q = 1 - crack * 0.3; ctx.scale(q, q);
      ctx.beginPath(); ctx.moveTo(-sw * (0.5 + (crack > 0.05 ? 0 : 0.02)), -sh * 0.5); ctx.lineTo(sw * 0.5, -sh * (0.5 - 0.3 * ((i + j) % 2) * Math.min(1, crack * 8))); ctx.lineTo(sw * (0.5 - 0.3 * (j % 2) * Math.min(1, crack * 8)), sh * 0.5); ctx.lineTo(-sw * 0.5, sh * 0.5); ctx.closePath(); ctx.clip();
      ctx.drawImage(ice, i * cw, j * ch, cw, ch, -sw / 2, -sh / 2, sw, sh); ctx.restore();
    }
    return;
  }
  ctx.save();
  if (grow < 1) { ctx.beginPath(); const top = Y + H * (1 - grow); ctx.moveTo(X, Y + H); ctx.lineTo(X, top); for (let n = 1; n <= 10; n++) ctx.lineTo(X + W * n / 10, top + (n % 2 ? -9 : 7)); ctx.lineTo(X + W, Y + H); ctx.closePath(); ctx.clip(); }
  ctx.drawImage(ice, X, Y, W, H); ctx.restore();
  if (grow < 1) return;
  // 반짝임 셋이 번갈아
  ctx.save(); ctx.fillStyle = '#fff';
  for (let n = 0; n < 3; n++) { const u = (time * 0.7 + n / 3) % 1, r = Math.sin(u * Math.PI) * 9, x = [-0.3, 0.28, 0.02][n] * w, y = -[0.78, 0.5, 0.22][n] * h; ctx.beginPath(); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, z = q % 2 ? r * 0.2 : r; ctx[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * z, y + Math.sin(a) * z); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
