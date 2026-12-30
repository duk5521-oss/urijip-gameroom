import { test, ok, eq, near } from './harness.js';
import { layerBox, mountLayers } from '../js/gates/layers.js';
// 게임이 쓰는 스타일(index.html)을 그대로 가져와 시험
const css = document.createElement('style'); css.textContent = (await (await fetch('index.html')).text()).match(/\.gate>\.lay-box\{[^}]*\}\.lay-box>svg\{[^}]*\}/)[0];
const later = () => new Promise(r => setTimeout(r, 60));
function stage() {
  const box = document.createElement('div'); box.className = 'gate'; box.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:300px;visibility:hidden';
  box.innerHTML = '<svg class="gate-scene" viewBox="0 0 800 600" style="position:absolute;inset:0;width:100%;height:100%"><g class="bg"><rect id="lay-r" x="100" y="200" width="80" height="40"/></g></svg>'; box.append(css); document.body.append(box);
  const svg = box.firstChild; return { box, svg, back: mountLayers(svg, [{ g: svg.querySelector('.bg'), dy: [0, 500] }]), at: () => { const r = box.querySelector('#lay-r').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, end() { this.back.destroy(); box.remove(); } };
}
const same = (a, b) => a.forEach((n, i) => near(n, b[i], 0.6, `${i}번째`));
test('떼어 낸 그림: 밀릴 만큼만 더 그리고, 그림이 없는 곳은 빼 둔다', () => { eq(layerBox([0, 0, 800, 450], [-1e4, 100, 1e4, 1e4], [0, 0], [-10, 500], 0), [0, 100, 800, 460]); eq(layerBox([0, 0, 800, 450], [0, 900, 800, 1000], [0, 0], [0, 100], 0), null); });
test('떼어 낸 그림: 원래 자리에 놓이고, 민 만큼만 움직인다', async () => { const s = stage(); try { await later(); same(s.at(), [50, 100, 40, 20]); s.back.move(0, 0, 60); same(s.at(), [50, 130, 40, 20]); } finally { s.end(); } });
test('떼어 낸 그림: 장면이 멈춰 있어도 화면을 돌리면 바로 다시 맞는다', async () => { const s = stage(); try { await later(); s.box.style.width = '300px'; s.box.style.height = '400px'; s.svg.setAttribute('viewBox', '50 0 600 800'); await later(); same(s.at(), [25, 100, 40, 20]); ok(s.box.classList.contains('lay')); } finally { s.end(); } });
