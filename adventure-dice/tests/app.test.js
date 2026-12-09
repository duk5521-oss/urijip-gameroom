import { test, eq, ok, near } from './harness.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
let frame;
const SAVE = { players: [{ char: 'dino', color: 'red', tint: false, pos: 3, shield: false }, { char: 'bunny', color: 'blue', tint: false, pos: 14, shield: false }, { char: 'robo-a', color: 'green', tint: false, pos: 27, shield: false }], turn: 0, winner: null };
async function open(w, h, save = SAVE) {
  if (frame) frame.remove();
  try { localStorage.setItem('adventure-dice-save', JSON.stringify(save)); } catch {}
  frame = document.createElement('iframe');
  frame.style.cssText = `width:${w}px;height:${h}px;position:fixed;left:-3000px;top:0;border:0`;
  frame.src = `index.html?v=${Date.now()}`;
  document.body.append(frame);
  for (let i = 0; i < 400; i++) { await sleep(25); const x = frame.contentWindow; if (x && x.__ad && x.__ad.ready) break; }
  const x = frame.contentWindow; ok(x.__ad && x.__ad.ready, '게임이 안 열림');
  x.document.getElementById('btn-resume').click();
  for (let i = 0; i < 100 && x.document.getElementById('hud').hidden; i++) await sleep(20);
  await sleep(100);
  return x;
}
export const resize = async (w, h) => { frame.style.width = w + 'px'; frame.style.height = h + 'px'; await sleep(150); };
export const getFrame = () => frame;
export { open };
const inside = (a, b, t = 2) => a.left >= b.left - t && a.right <= b.right + t && a.top >= b.top - t && a.bottom <= b.bottom + t;

test('iframe 412×915: 세로 배치, 캔버스 폭 1190, HUD가 넘치지 않음', async () => {
  const x = await open(412, 915), d = x.document, L = x.__ad.layout();
  ok(L.port, '세로 배치 아님'); eq(L.W, 1190);
  const hud = d.getElementById('hud').getBoundingClientRect();
  for (const el of d.querySelectorAll('#hud > *, #hud .dicebox > *, #order > *')) ok(inside(el.getBoundingClientRect(), hud), `HUD 밖으로 넘침: ${el.id || el.className}`);
  ok(hud.bottom <= x.innerHeight + 1, 'HUD가 화면 아래로 넘침');
  const dice = d.getElementById('dice').getBoundingClientRect();
  ok(dice.width > 40 && dice.height > 40, `주사위 버튼이 너무 작음 ${dice.width}`);
  const cv = d.getElementById('world').getBoundingClientRect();
  ok(cv.bottom <= hud.top + 2, '판과 HUD가 겹침');
});
test('iframe 1180×820: 가로 배치 1440×1000', async () => {
  const x = await open(1180, 820), L = x.__ad.layout();
  eq([L.port, L.W, L.H], [false, 1440, 1000]);
});
test('세로 배치 후 카메라 중심 = (W/2, H/2)', async () => {
  const x = await open(412, 915), L = x.__ad.layout(), c = x.__ad.camera();
  near(c.x, L.W / 2, 1, 'x'); near(c.y, L.H / 2, 1, 'y'); near(c.scale, 1, 0.01, 'scale');
});
