// 움직이지 않는 그림(하늘, 땅, 구름)을 따로 떼어 한 번만 그려 두고, 움직일 때는 통째로 밀기만 함.
// 큰 SVG 하나를 매 장면 다시 칠하면 아이패드에서 느려짐. 모양은 그대로(같은 SVG를 옮겨 담음)
const NS = 'http://www.w3.org/2000/svg';
// 보이는 범위(view)에서, d만큼 밀릴 수 있는 그림의 어디까지 그려 둘지. 전부 [왼쪽, 위, 오른쪽, 아래]
export function layerBox(view, box, dx, dy, m = 8) {
  const [x, y, w, h] = view, r = [Math.max(box[0], x - dx[1] - m), Math.max(box[1], y - dy[1] - m), Math.min(box[2], x + w - dx[0] + m), Math.min(box[3], y + h - dy[0] + m)];
  return r[2] > r[0] && r[3] > r[1] ? r : null;
}
// list: { g: 떼어 낼 묶음, box: 그림이 있는 범위, dx, dy: 밀리는 범위 }. 앞에 있을수록 뒤에 깔림. 모두 원래 그림(svg)보다 뒤에 놓임
export function mountLayers(svg, list) {
  const gate = svg.parentNode; gate.classList.add('lay');
  const all = list.map(({ g, box = [-1e5, -1e5, 1e5, 1e5], dx = [0, 0], dy = [0, 0] }) => {
    const el = document.createElement('div'), s = document.createElementNS(NS, 'svg'); el.className = 'lay-box'; s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true'); s.append(g); el.append(s); svg.before(el);
    return { el, s, box, dx, dy, x: 0, y: 0 };
  });
  let k = 1, seen = '', W = gate.clientWidth;
  const push = L => { L.el.style.transform = `translate3d(${(L.x * k).toFixed(2)}px,${(L.y * k).toFixed(2)}px,0)`; };
  const me = {
    // 화면 크기나 보이는 범위가 바뀌었으면 다시 맞춤. 매 장면 불러도 가벼움
    fit() {
      const vb = svg.getAttribute('viewBox'), key = vb + W; if (key === seen || !W) return; seen = key; const v = vb.split(' ').map(Number); k = W / v[2];
      for (const L of all) { const r = layerBox(v, L.box, L.dx, L.dy); L.el.style.display = r ? '' : 'none'; if (!r) continue; L.s.setAttribute('viewBox', `${r[0]} ${r[1]} ${r[2] - r[0]} ${r[3] - r[1]}`); Object.assign(L.el.style, { left: (r[0] - v[0]) * k + 'px', top: (r[1] - v[1]) * k + 'px', width: (r[2] - r[0]) * k + 'px', height: (r[3] - r[1]) * k + 'px' }); push(L); }
    },
    move(i, x, y) { const L = all[i]; if (L.x === x && L.y === y) return; L.x = x; L.y = y; push(L); },
    destroy() { ro.disconnect(); mo.disconnect(); },
  };
  // 일시정지 중에는 장면이 돌지 않으므로, 기기를 돌리면 여기서 바로 맞춤
  const ro = new ResizeObserver(() => { W = gate.clientWidth; me.fit(); }), mo = new MutationObserver(() => me.fit());
  ro.observe(gate); mo.observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
  return me;
}
