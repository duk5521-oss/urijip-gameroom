// 관문 그림(SVG) 속 태권 번개: 서 있는 그림 대신 동작 칸을 재생해 걷고, 뛰고, 착지하게 한다.
import { CELL, F, hopFrame } from './hero-anim.js';
const NS = 'http://www.w3.org/2000/svg';
export function heroActor(im, img) {
  const h = +im.getAttribute('height'), cx = +im.getAttribute('x') + im.getAttribute('width') / 2, bot = +im.getAttribute('y') + h, k = h / 420;
  im.setAttribute('x', cx - h * 0.75); im.setAttribute('width', h * 1.5); im.setAttribute('preserveAspectRatio', 'xMidYMax meet');   // 어떤 자세든 같은 크기로
  const box = document.createElementNS(NS, 'svg'), sheet = document.createElementNS(NS, 'image');
  for (const [a, v] of Object.entries({ x: cx - CELL.ax * k, y: bot - CELL.base * k, width: CELL.w * k, height: CELL.h * k, viewBox: `0 0 ${CELL.w} ${CELL.h}`, overflow: 'hidden' })) box.setAttribute(a, v);
  sheet.setAttribute('href', img('hero-anim')); sheet.setAttribute('width', CELL.w * 4); sheet.setAttribute('height', CELL.h * 4);
  box.append(sheet); box.style.display = 'none'; im.after(box);
  let raf = 0;
  const frame = f => { im.style.display = 'none'; box.style.display = ''; box.setAttribute('viewBox', `${(f % 4) * CELL.w} ${Math.floor(f / 4) * CELL.h} ${CELL.w} ${CELL.h}`); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  return {
    pose(n) { stop(); box.style.display = 'none'; im.style.display = ''; if (im.getAttribute('href') !== img(n)) im.setAttribute('href', img(n)); },
    hop(q) { stop(); frame(hopFrame(q)); },
    run(per = 560) { stop(); const t0 = performance.now(); const f = t => { if (!im.isConnected) return; frame(F.run[Math.floor(Math.max(0, t - t0) / per * 8) % 8]); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); },
    stop,
  };
}
