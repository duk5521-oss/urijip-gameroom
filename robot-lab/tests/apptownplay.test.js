// 화면 테스트: 마을을 처음 파츠로 끝까지, 카메라, 물 앞의 말, 끌 때의 저장. apptown은 놀이 시간이 길어(가상 시간 120초) 나눠 둔다
import { test, eq, ok, near } from './harness.js';
import { pathTo } from '../rules.js';
import { layoutRobot, robotBounds } from '../robotview.js';
import { sleep, open, waitFor, center, touch, progressNow, press, walk, hurry, record, LINES } from './apphelp.js';
import { MAIL_BOT, R, tale, openTown, put, give, opened } from './townhelp.js';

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

test('막힘: 물 앞에서 바퀴·무한궤도·다리에게는 나무다리 이야기. 날 수 있는 로봇과 다른 지역은 그대로', async () => {
  for (const [region, move, key] of [['town', 'wheel', 'bridge'], ['town', 'tread', 'bridge'], ['town', 'legs', 'bridge'], ['town', 'propeller', 'water'], ['town', 'rocket', 'water'], ['mars', 'wheel', 'water']]) {
    const w = await open({ ...MAIL_BOT, move }, { size: [812, 375] }), said = record(w);
    w.__rl.skipSay(true);
    await w.__rl.enterWorld(region, { ...MAIL_BOT, move });
    await waitFor(() => w.__rl.idle(), 3000);
    w.__rl.skipSay(false); said.length = 0;
    w.__rl.world.fire([{ type: 'blocked', tile: 'w' }]);
    await waitFor(() => said.length, 1500, `${region} ${move}: 말이 없음`);
    eq(said[0], LINES[`blocked.${key}`], `${region} ${move}`);
    await waitFor(() => w.__rl.idle(), 3000, '말이 안 끝남');   // 녹음이 없어도 멈추지 않는다
  }
});

test('드린 뒤 우표가 찍히기 전에(도감을 연 채로도) 앱을 끄면 우표가 저장된다. 돌아오면 축하는 그대로 한 번', async () => {
  for (const how of ['pagehide', 'hidden', 'dex']) {
    const w = await openTown({ dex: ['stamp-duck'] }), d = w.document, s = w.__rl.world.state, said = record(w);
    w.__rl.skipSay(false);
    const hide = on => { Object.defineProperty(d, 'hidden', { value: on, configurable: true }); Object.defineProperty(d, 'visibilityState', { value: on ? 'hidden' : 'visible', configurable: true }); d.dispatchEvent(new w.Event('visibilitychange')); };
    const id = await give(w, 0), key = 'stamp-' + id;
    if (how === 'dex') { d.querySelector('#world .dexbtn').click(); await waitFor(() => w.__rl.dex.isOpen(), 2000); }
    ok(s.town.news.includes(key) && !progressNow().dex.includes(key), `${how}: 벌써 저장됨`);
    if (how === 'hidden') hide(true); else w.dispatchEvent(new w.Event('pagehide'));
    eq(progressNow().dex, ['stamp-duck', key], how);
    ok(!w.__rl.getProgress().dex.includes(key), '새 우표 연출이 사라짐');
    // 돌아오면 이어서: 우표가 한 번 찍히고 설명도 한 번
    if (how === 'hidden') hide(false);
    if (how === 'dex') w.__rl.dex.close();
    await opened(w, id);
    await waitFor(() => said.includes(tale(id)), 3000, `${how}: 우표 설명이 없음`);
    await waitFor(() => w.__rl.idle(), 5000);
    eq(said.filter(t => t === tale(id)).length, 1);
    eq(progressNow().dex, ['stamp-duck', key]);
  }
});

test('우표가 찍히기 전에 끈 뒤 다시 열면: 우표는 도감에 있고, 다시 드려도 새 우표처럼 축하하지 않는다', async () => {
  let w = await openTown({ dex: ['stamp-duck'] });
  const id = await give(w, 0);
  w.dispatchEvent(new w.Event('pagehide'));
  const kept = progressNow();
  w = await openTown(kept);
  const said = record(w), s = w.__rl.world.state;
  w.__rl.skipSay(false);
  s.town.parcels[0].home = id;
  eq(await give(w, 0), id);
  await opened(w, id); await sleep(300);
  ok(!said.includes(tale(id)), '새 우표처럼 설명함');
  eq(progressNow().dex, ['stamp-duck', 'stamp-' + id]);
  eq(progressNow().met['stamp-' + id], 1);
});
