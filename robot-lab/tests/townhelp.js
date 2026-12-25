// 마을 화면 테스트가 함께 쓰는 것(apptown, apptownplay)
import { eq } from './harness.js';
import { REGIONS } from '../regions.js';
import { open, waitFor, press, LINES } from './apphelp.js';

export const MAIL_BOT = { body: 'core', move: 'wheel', left: 'claw', right: 'water' };
export const R = REGIONS.town, tale = id => LINES['dex.stamp-' + id];
// 휴대폰 가로 크기로 연다: 그리는 화면이 작아 빨리 끝난다(화면 크기별 배치는 layoutcheck.js가 잰다)
export async function openTown(patch = {}) {
  const w = await open(MAIL_BOT, { patch, size: [812, 375] });
  w.__rl.skipSay(true);
  await w.__rl.enterWorld('town', MAIL_BOT);
  return w;
}
export const put = (s, x, y) => { s.go = null; s.next = null; s.stick = null; s.x = x + 0.5; s.y = y + 0.5; };
// 이 집 택배를 들고 이웃 앞에 서서 버튼으로 드린다. 돌려주는 값: 집
export async function give(w, i) {
  const s = w.__rl.world.state;
  await waitFor(() => s.town.parcels[i].state !== 'done', 6000, '새 택배가 안 옴');
  const p = s.town.parcels[i], [x, y] = R.homes.find(h => h.id === p.home).host;
  p.state = 'held';
  await waitFor(() => { const h = s.town.hosts[p.home]; if (h.mood === 'happy') h.t = 9; return h.mood === 'wait'; }, 3000, '이웃이 바쁨');
  put(s, x, y + 1);
  press(w, 'left');
  eq([p.state, s.town.hosts[p.home].mood], ['done', 'open'], '못 드림');
  return p.home;
}
export const opened = (w, id) => waitFor(() => !w.__rl.world || !w.__rl.world.state.town.news.includes('stamp-' + id), 3000, '우표가 안 나옴');
