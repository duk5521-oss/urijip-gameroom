import { test, eq, ok, near } from './harness.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
let frame;
const SAVE = { players: [{ char: 'dino', color: 'red', tint: false, pos: 3, shield: false }, { char: 'bunny', color: 'blue', tint: false, pos: 14, shield: false }, { char: 'robo-a', color: 'green', tint: false, pos: 27, shield: false }], turn: 0, winner: null };
async function open(w, h, save = SAVE) {
  if (frame) frame.remove();
  try { localStorage.setItem('adventure-dice-save', JSON.stringify(save)); localStorage.setItem('adventure-dice-mute', '1'); } catch {}   // 테스트는 소리 없이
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
test('굴리는 중에 회전하면 끝난 뒤 세로 배치로, 말은 새 칸 위치에', async () => {
  const x = await open(1180, 820), d = x.document;
  const drive = setInterval(() => x.__ad.tick(0.05), 20);   // 화면 밖 iframe은 rAF가 거의 안 돌아서 직접 시간을 흘린다
  try {
  for (let i = 0; i < 200 && x.__ad.busy(); i++) await sleep(50);   // 시작 인사가 끝날 때까지
  d.getElementById('dice').click();
  await sleep(300);
  ok(x.__ad.busy(), '굴리는 중이어야');
  await resize(412, 915);
  eq(x.__ad.layout().port, false, '바쁜 동안에는 배치를 바꾸지 않음');
  for (let i = 0; i < 1200 && x.__ad.busy(); i++) await sleep(50);
  ok(!x.__ad.busy(), '연출이 끝나지 않음');
  await sleep(100);
  eq(x.__ad.layout().port, true, '끝난 뒤 세로 배치');
  const st = x.__ad.state(), i = st.turn === 0 ? st.players.length - 1 : st.turn - 1;   // 방금 굴린 사람
  const pos = st.players[i].pos, alone = st.players.filter(p => p.pos === pos).length === 1;
  const c = x.__ad.cell(pos), pc = x.__ad.piece(i);
  ok(pc, 'piece 훅');
  if (alone) { near(pc.x, c.x, 30, '말 x'); near(pc.y, c.y, 30, '말 y'); }
  } finally { clearInterval(drive); }
});
test('"톡! 눌러 굴려요"가 주사위 그림자에 가리지 않음 (가로·세로)', async () => {
  for (const [w, h] of [[1180, 820], [820, 1180], [412, 915]]) {
    const x = await open(w, h), d = x.document;
    const dice = d.getElementById('dice'), hint = d.getElementById('dice-hint');
    const scale = dice.getBoundingClientRect().width / dice.offsetWidth;   // 무대 확대 비율
    const shadow = 12 + dice.offsetHeight * 0.03;   // 아래 두께 12px + 준비 상태에서 커지는 만큼
    const gap = (hint.getBoundingClientRect().top - dice.getBoundingClientRect().bottom) / scale;
    ok(gap >= shadow, `${w}×${h} 글자와 주사위 사이 ${gap.toFixed(1)}px (그림자 ${shadow.toFixed(1)}px)`);
  }
});
test('주사위가 멈추면 나온 숫자를 한 번 말함("여섯!")', async () => {
  const x = await open(1180, 820), d = x.document;
  const drive = setInterval(() => x.__ad.tick(0.05), 20);
  try {
    for (let i = 0; i < 200 && x.__ad.busy(); i++) await sleep(50);
    x.__ad.said.length = 0;
    d.getElementById('dice').click();
    for (let i = 0; i < 1200 && x.__ad.busy(); i++) await sleep(50);
    const face = d.getElementById('roll-num').textContent, ns = x.__ad.said.filter(k => /^n\d$/.test(k));
    ok(ns.length === 1 && ns[0] === 'n' + face, `주사위 ${face}, 숫자 목소리 ${ns.join()}`);
  } finally { clearInterval(drive); }
});

// 최종 리뷰: 6명이 출발대에 서도 말이 판 왼쪽 끝에서 잘리지 않음, 가로 6인 HUD가 화면 안에 들어감
const SIX = { players: ['dino', 'bunny', 'robo-a', 'robo-b', 'princess-a', 'princess-b'].map((char, i) => ({ char, color: ['red', 'blue', 'green', 'yellow', 'purple', 'orange'][i], tint: false, pos: 0, shield: false })), turn: 0, winner: null };
for (const [w, h] of [[1180, 820], [412, 915]]) test(`${w}×${h}: 출발대 6명 말이 판 안(왼쪽 끝에서 안 잘림)`, async () => {
  const x = await open(w, h, SIX);
  for (let i = 0; i < 6; i++) { const p = x.__ad.piece(i); ok(p && p.x - 53 >= 0, `${i}번째 말이 왼쪽으로 잘림 x=${p && p.x}`); }
});
for (const [w, h] of [[1180, 820], [915, 412]]) test(`${w}×${h} 가로: 6명이어도 HUD 순위가 화면 안`, async () => {
  const x = await open(w, h, SIX), d = x.document;
  const hud = d.getElementById('hud').getBoundingClientRect();
  ok(hud.bottom <= x.innerHeight + 1, 'HUD가 화면 아래로 넘침');
  for (const el of d.querySelectorAll('#hud > *, #order > *')) { const r = el.getBoundingClientRect(); ok(r.bottom <= hud.bottom + 2, `HUD 밖으로 넘침: ${el.id || el.className} ${r.bottom} > ${hud.bottom}`); }
});
