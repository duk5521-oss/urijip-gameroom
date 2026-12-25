// 화면 테스트: 마을을 처음 파츠로 끝까지, 카메라. apptown은 놀이 시간이 길어(가상 시간 120초) 나눠 둔다
import { test, eq, ok, near } from './harness.js';
import { REGIONS } from '../regions.js';
import { pathTo } from '../rules.js';
import { layoutRobot, robotBounds } from '../robotview.js';
import { sleep, open, waitFor, center, touch, progressNow, press, walk, hurry } from './apphelp.js';

const R = REGIONS.town;
const put = (s, x, y) => { s.go = null; s.next = null; s.stick = null; s.x = x + 0.5; s.y = y + 0.5; };
const cardUp = w => waitFor(() => w.__rl.screen() === 'card' && !w.document.querySelector('#card .acts').hidden, 9000, '카드가 안 나옴');

test('처음 파츠로 조이스틱과 버튼만으로 첫 배달 셋을 끝낸다(바퀴, 프로펠러, 스크루)', async () => {
  for (const move of ['wheel', 'propeller', 'screw']) {
    const bot = { body: 'core', move, left: 'claw', right: 'claw' }, w = await open(bot, { lock: true, size: [812, 375] }), d = w.document;
    w.__rl.skipSay(true);
    d.querySelector('.rg[data-region="town"]').click();
    d.querySelector('#go').click();
    await waitFor(() => w.__rl.world, 3000, `${move}: 출동이 안 됨`);
    hurry(w, 3);
    const s = w.__rl.world.state;
    // (x, y) 아래로 가서, 버튼에 할 일 그림(act)이 뜰 때까지 다가선다
    const go = async (x, y, act) => {
      const path = pathTo({ ...R, start: [Math.floor(s.x), Math.floor(s.y)] }, bot, x, y + 1);
      ok(path, `${move}: (${x}, ${y + 1}) 길이 없음`);
      const fly = move === 'propeller' && d.querySelector('#world .sp');   // 프로펠러는 날기 버튼을 누른 채 곧장 간다
      if (fly) touch(w, fly, 'pointerdown', 4, center(fly));
      await walk(w, path.slice(1).map(k => k.split(',').map(v => +v + 0.5)));
      if (fly) { touch(w, fly, 'pointerup', 4, center(fly)); await waitFor(() => s.alt === 0, 2000, '안 내려옴'); }
      await walk(w, [[x + 0.5, y + 0.5]], () => [...d.querySelectorAll('#world .todo')].some(e => !e.hidden && e.dataset.act === act));
    };
    const drop = async p => {
      const [x, y] = R.homes.find(h => h.id === p.home).host, had = s.town.served;
      await go(x, y, 'give');
      press(w, 'left'); await sleep(60);
      eq([p.state, s.town.served], ['done', had + 1], `${move}: ${p.home}에 못 드림`);
    };
    await go(R.post.x + 1, R.post.y, 'pick');
    press(w, 'left'); press(w, 'right');
    let held = s.town.parcels.filter(p => p.state === 'held');
    eq(held.length, 2, `${move}: 두 손에 못 듦`);
    for (const p of held) await drop(p);
    await go(R.post.x + 1, R.post.y, 'pick');
    press(w, 'left');
    held = s.town.parcels.filter(p => p.state === 'held');
    eq(held.length, 1, `${move}: 셋째를 못 듦`);
    await drop(held[0]);
    await cardUp(w);
    eq(progressNow().missions, { town: true });
    eq(['bakery', 'fire', 'diving'].filter(id => !progressNow().dex.includes('stamp-' + id)), [], move);
  }
});

test('어느 줄에서나 로봇이 주소 카드에 가리지 않는다(맨 윗줄도, 날아올라도). 다른 지역의 카메라는 지도 위 끝에서 멈춘다', async () => {
  const bot = { body: 'core', move: 'propeller', left: 'claw', right: 'claw' }, tall = robotBounds(layoutRobot(bot)).h * 0.68 * 1.12;
  for (const size of [[1366, 1024], [812, 375], [375, 812]]) {
    const w = await open(bot, { size });
    w.__rl.skipSay(true);
    await w.__rl.enterWorld('town', bot);
    const s = w.__rl.world.state, T = Math.min(...size) / 7, end = () => w.document.querySelector('#world .orders').getBoundingClientRect().bottom;
    const head = () => w.__rl.world.robotScreen().y - (tall - 0.25 + 0.8 * s.alt) * T * (1 - 0.1 * s.alt);   // 로봇 머리 끝(px)
    for (const [x, y] of [[22, 0], [30, 2], [20, 24]]) for (const alt of [0, 1]) {
      for (let i = 0; i < (y > 5 ? 70 : 25); i++) { put(s, x, y); s.alt = alt; await sleep(16); }
      ok(head() >= end(), `${size} (${x}, ${y}) 높이 ${alt}: 머리 ${Math.round(head())}, 카드 끝 ${Math.round(end())}`);
      if (y === 0) {   // 지도 위 끝을 넘어간 자리도 땅이 이어져 보인다(까맣게 비지 않는다)
        const edge = Math.round(w.__rl.world.robotScreen().y - s.y * T * (1 - 0.1 * alt)), c = w.document.querySelector('#world canvas'), k = c.width / size[0];
        ok(edge > 20, `위로 안 올라감 ${edge}`);
        const p = c.getContext('2d').getImageData(0, Math.round((edge - 10) * k), c.width, 1).data;
        let dark = 0;
        for (let i = 0; i < p.length; i += 4) if (p[i] + p[i + 1] + p[i + 2] < 90) dark++;
        ok(dark < c.width / 4, `땅이 비어 보임 ${dark}/${c.width}`);
      }
      if (y > 5) ok(w.__rl.world.robotScreen().y <= size[1] * 0.75, '너무 아래로 내려감');
    }
  }
  for (const [id, x, y] of [['mars', 20, 1], ['sea', 20, 1]]) {   // 식당은 화면이 다시 만들어지는 중이라 뺀다
    const w = await open(bot, { size: [812, 375] });
    w.__rl.skipSay(true);
    await w.__rl.enterWorld(id, bot);
    const s = w.__rl.world.state;
    for (let i = 0; i < 90; i++) { put(s, x, y); s.alt = 0; await sleep(16); }
    near(w.__rl.world.robotScreen().y, s.y * 375 / 7, 1, `${id} 카메라가 달라짐`);
  }
});
