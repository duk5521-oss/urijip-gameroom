// 관문 그림을 화면 가득 채움: 꼭 보여야 할 네모(need)는 단추를 피한 자리에 맞추고, 남는 곳은 하늘과 땅이 이어져 보임
export const NEED = [0, 0, 800, 450], LOW = 0.6;       // LOW: 위아래가 남으면 조금 아래쪽에 놓아 하늘을 넓게
// 화면(W x H)과 단추를 뺀 자리(slot)로 보여 줄 범위를 계산. [x, y, w, h]
export function viewFor(W, H, slot, need = NEED) {
  const s = Math.max(0.05, Math.min(slot.w / need[2], slot.h / need[3]));
  const x = slot.x + (slot.w - need[2] * s) / 2, y = slot.y + (slot.h - need[3] * s) * LOW;
  return [need[0] - x / s, need[1] - y / s, W / s, H / s];
}
export function fitScene(el, need = NEED) {
  const gate = el.querySelector('.gate'), svg = gate.querySelector('.gate-scene'), slot = document.createElement('div');
  slot.className = 'gate-slot'; slot.style.setProperty('--ar', `${need[2]}/${need[3]}`); svg.after(slot); gate.classList.add('full');
  let cur = null, size = '', raf = 0;
  const put = v => { cur = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(2)).join(' ')); };
  function fit() {
    if (!svg.isConnected) { ro.disconnect(); cancelAnimationFrame(raf); return; }
    const g = gate.getBoundingClientRect(), r = slot.getBoundingClientRect(); if (g.width < 2 || r.width < 2 || r.height < 2) return;
    const to = viewFor(g.width, g.height, { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height }, need), key = `${g.width}x${g.height}`;
    cancelAnimationFrame(raf);
    if (!cur || key !== size) { size = key; put(to); return; }      // 화면 크기가 바뀌면 바로, 단추만 바뀌면 부드럽게
    const from = cur, t0 = performance.now(); if (from.every((n, i) => Math.abs(n - to[i]) < 0.5)) return put(to);
    const step = n => { if (!svg.isConnected) return; const k = Math.min(1, Math.max(0, (n - t0) / 320)), e = 1 - (1 - k) ** 3; put(from.map((a, i) => a + (to[i] - a) * e)); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const ro = new ResizeObserver(fit); [gate, ...gate.children].forEach(c => c !== svg && ro.observe(c)); fit();
}
