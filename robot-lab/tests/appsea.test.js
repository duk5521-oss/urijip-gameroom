// 화면 테스트: 심해 촬영과 심해 미션
import { test, eq, ok } from './harness.js';
import { START_PARTS } from '../parts.js';
import { sleep, open, waitFor, record, center, openWorld, touch, progressNow, SEA_OK, noRoamers, walk, press, hurry, LINES } from './apphelp.js';

// ── 바다 생물 촬영 ──
const seaLife = (w, id) => w.__rl.world.life.list.find(c => c.species === id);
const beside = (w, id) => { const c = seaLife(w, id), s = w.__rl.world.state; s.x = c.x; s.y = c.y + 1; };

test('촬영: 처음 보는 생물 옆에 가면 도감에 바로 저장되고 설명한다, 바로 또 만나면 설명하지 않는다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw');
  await noRoamers(w);
  const said = record(w), kinds = [];
  const fx = w.__rl.world.fx, spawn = fx.spawn;
  fx.spawn = (k, o) => { kinds.push(k); return spawn(k, o); };
  ok(!w.__rl.getProgress().dex.includes('seahorse'));
  beside(w, 'seahorse');
  await waitFor(() => progressNow().dex.includes('seahorse'), 1000, '도감에 저장 안 됨');
  await waitFor(() => said.includes(LINES['dex.seahorse']), 2000, '설명이 없음');
  eq(kinds.filter(k => k === 'photo').length, 1, '사진틀');
  const s = w.__rl.world.state;
  s.x = 2.5; s.y = 4.5;
  await sleep(60);
  seaLife(w, 'seahorse').lastPhoto = -99;   // 8초를 기다린 셈
  beside(w, 'seahorse');
  await sleep(300);
  eq(said.filter(t => t === LINES['dex.seahorse']).length, 1, '또 설명함');
  eq(kinds.filter(k => k === 'photo').length, 1, '아는 생물은 반응만 한다');
  eq(progressNow().dex.filter(k => k === 'seahorse').length, 1);
});

test('촬영: 아는 생물은 세 번 만날 때마다 한 번 다시 설명한다. 횟수는 껐다 켜도 이어지고, 말하는 중이면 다음에 만날 때 한다', async () => {
  const meet = async (w, id) => {
    const s = w.__rl.world.state;
    s.x = 2.5; s.y = 4.5;
    await sleep(60);
    seaLife(w, id).lastPhoto = -99;   // 8초를 기다린 셈
    beside(w, id);
    await sleep(120);
    await waitFor(() => w.__rl.idle(), 3000);
  };
  const enter = async patch => {
    const w = await open(SEA_OK, { patch });
    await w.__rl.enterWorld('sea', SEA_OK);
    await noRoamers(w);
    const said = record(w), kinds = [], fx = w.__rl.world.fx, spawn = fx.spawn;
    fx.spawn = (k, o) => { kinds.push(k); return spawn(k, o); };
    return { w, told: () => said.splice(0).filter(t => t === LINES['dex.seahorse']).length,   // 지난번에 센 뒤로
      frames: () => kinds.filter(k => k === 'photo').length };
  };
  let g = await enter({ dex: ['seahorse'] });
  const got = [];
  for (let i = 0; i < 6; i++) { await meet(g.w, 'seahorse'); got.push(g.told()); }
  eq(got, [0, 0, 1, 0, 0, 1], '만날 때마다 설명했나');
  eq(g.frames(), 2, '다시 설명할 때 사진틀·이름');
  await meet(g.w, 'seahorse');
  eq(progressNow().met, { seahorse: 1 });
  eq(progressNow().dex, ['seahorse']);
  g = await enter({ dex: ['seahorse'], met: { seahorse: 2 } });   // 지난번에 두 번 만났다
  g.w.__rl.skipSay(false);
  g.w.__rl.world.fire([{ type: 'box', boxId: 'sea-tough', part: 'tough' }]);   // 노바가 말하는 중
  const s = g.w.__rl.world.state;
  s.x = 2.5; s.y = 4.5;
  await sleep(40);
  seaLife(g.w, 'seahorse').lastPhoto = -99;
  beside(g.w, 'seahorse');
  await waitFor(() => progressNow().met.seahorse === 3, 1000, '횟수를 안 셈');
  eq(g.frames(), 0, '말하는 중에 끼어듦');
  g.w.__rl.skipSay(true);
  await waitFor(() => g.w.__rl.idle(), 5000);
  await meet(g.w, 'seahorse');
  eq([g.told(), g.frames()], [1, 1], '다음에 만날 때 설명');
});

test('촬영: 조명을 켜서 미션 생물이 보이면 생물 설명이 먼저, 조종은 계속 된다', async () => {
  const w = await openWorld('sea', 'core,screw,lamp,claw');
  await noRoamers(w);
  const said = record(w), d = w.document;
  const s = w.__rl.world.state;
  s.x = 10.5; s.y = 23.4;   // 아톨라해파리(10,25)에서 2.1칸: 조명을 켜야 보인다
  await sleep(80);
  ok(!s.found.has('glow1') && !progressNow().dex.includes('atolla'), '조명 없이 보임');
  const lamp = d.querySelector('#world .tool[data-side="left"]'), stick = d.querySelector('#world .stick'), c = center(stick);
  touch(w, lamp, 'pointerdown', 3, center(lamp)); touch(w, lamp, 'pointerup', 3, center(lamp));
  ok(s.found.has('glow1') && progressNow().dex.includes('atolla'), '조명을 켜도 안 찍힘');
  const x0 = s.x;
  touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  await sleep(200);
  touch(w, stick, 'pointerup', 1, c);
  ok(s.x > x0 + 0.3, '찍는 동안 못 움직임');
  await waitFor(() => w.__rl.idle(), 3000);
  eq(said[0], LINES['dex.atolla']);
});

test('촬영: 걸어가다 미션 생물을 만나도 생물 설명이 먼저 나온다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw'), said = record(w), s = w.__rl.world.state;
  s.x = 21.5; s.y = 21.2;
  const stick = w.document.querySelector('#world .stick'), c = center(stick);
  touch(w, stick, 'pointerdown', 1, c); touch(w, stick, 'pointermove', 1, { x: c.x, y: c.y - 90 });
  await waitFor(() => s.found.has('glow2'), 3000, '흡혈오징어를 못 만남');
  touch(w, stick, 'pointerup', 1, c);
  await waitFor(() => w.__rl.idle(), 3000);
  // 들어가자마자 출발 지점을 지나던 생물이나 가는 길의 생물이 먼저 찍혔을 수는 있다(그것도 생물 설명이다)
  const at = said.indexOf(LINES['dex.vampire']), dexLines = Object.keys(LINES).filter(k => k.startsWith('dex.')).map(k => LINES[k]);
  ok(at >= 0 && said.slice(0, at).every(t => dexLines.includes(t)), `흡혈오징어 설명보다 먼저 나온 말 ${JSON.stringify(said)}`);
});

test('촬영: 설명 중에 미션이 끝나면 하던 설명만 끝까지 하고, 줄 선 설명은 건너뛰고 바로 축하한다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw');
  w.__rl.skipSay(false);
  await noRoamers(w);
  const said = [], b = w.document.querySelector('#nova .bubble');
  // 말풍선이 뜬 때를 적는다. 설명이 끝까지 나왔는지는 떠 있던 시간으로 본다
  new w.MutationObserver(() => { if (b.textContent) said.push([b.textContent, performance.now()]); }).observe(b, { childList: true, characterData: true, subtree: true });
  const ids = ['turtle', 'manta', 'clownfish', 'seahorse', 'octopus', 'nautilus', 'spidercrab'];
  w.__rl.world.fire(ids.map(species => ({ type: 'photo', species })));   // 일곱을 잇달아
  await waitFor(() => said.length, 1000, '설명이 안 나옴');
  await sleep(20);
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card', 6000, '카드 화면이 안 나옴');
  const first = said[0][0];   // 들어가자마자 지나가던 생물이 먼저 찍혔을 수도 있다
  ok(Object.keys(LINES).some(k => k.startsWith('dex.') && LINES[k] === first), `첫 말 ${first}`);
  eq(said[1][0], LINES['done.sea'], '줄 선 설명이 나왔거나 축하가 늦음');
  const shown = said[1][1] - said[0][1], want = first.length * 120 * 0.05;
  ok(shown >= want - 5, `하던 설명이 끊김 ${shown | 0}ms < ${want | 0}ms`);
  for (const id of ids) ok(progressNow().dex.includes(id), `${id}이 도감에 없음`);
  eq(progressNow().missions.sea, true);
});

test('촬영: 미션이 끝난 뒤에는 새 생물을 찍지 않고, 하던 설명이 길었으면 팡파르를 다시 울린다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw');
  await noRoamers(w);
  const said = record(w), s = w.__rl.world.state;
  const kinds = [], fx = w.__rl.world.fx, spawn = fx.spawn;
  fx.spawn = (k, o) => { kinds.push(k); return spawn(k, o); };
  beside(w, 'seahorse');
  await waitFor(() => said.includes(LINES['dex.seahorse']), 1000, '설명이 없음');
  const dex = progressNow().dex;
  w.__rl.world.fire([{ type: 'complete' }]);
  eq(kinds.filter(k => k === 'complete').length, 1);
  beside(w, 'nautilus');   // 설명을 듣는 동안 새 생물 곁으로
  await sleep(100);
  ok(w.__rl.world && !said.includes(LINES['done.sea']), '설명을 듣는 중이어야 함');
  await waitFor(() => said.includes(LINES['done.sea']), 4000, '축하가 없음');
  eq(progressNow().dex, dex, '새 생물이 도감에 더해짐');
  eq(kinds.filter(k => k === 'complete').length, 2, '오래 기다렸는데 불꽃을 다시 안 터뜨림');
});

test('촬영: 다 찾은 축하 말이 줄만 서 있다가 미션이 끝나 빠지면 기억하지 않고, 다음에 다시 나온다', async () => {
  const { DEX } = await import('../creatures.js');
  let w = await open(SEA_OK, { patch: { dex: DEX.sea.filter(k => k !== 'octopus') } });
  await w.__rl.enterWorld('sea', SEA_OK);
  await noRoamers(w);
  let said = record(w);
  w.__rl.world.fire([{ type: 'photo', species: 'octopus' }]);
  await waitFor(() => said.includes(LINES['dex.octopus']), 1000, '설명이 없음');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => w.__rl.screen() === 'card', 6000, '카드 화면이 안 나옴');
  ok(!said.includes(LINES['dex.all']) && !progressNow().seen.includes('dex.all.sea'), '안 한 말을 들은 것으로 저장');
  const close = w.document.querySelector('#card .close');
  await waitFor(() => !close.hidden, 3000, '[닫기]가 안 나옴');
  close.click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 4000, '랩으로 안 돌아옴');
  await w.__rl.enterWorld('sea', SEA_OK);
  w.__rl.world.fire([{ type: 'photo', species: 'octopus' }]);
  await waitFor(() => progressNow().seen.includes('dex.all.sea'), 4000, '다음에 다시 안 나옴');
  ok(said.includes(LINES['dex.all']));
});

test('촬영: 여섯 화면 모두 고래에게 실제로 보이는 칸 범위를 넘긴다(세로는 조종 띠 위까지)', async () => {
  for (const size of [[1366, 1024], [1024, 1366], [1092, 880], [984, 1092], [812, 375], [375, 812]]) {
    const w = await openWorld('sea', 'core,screw,lamp,claw', size), h = w.__rl.world, s = h.state, update = h.life.update;
    let view = null;
    s.x = 38.5; s.y = 20.5; h.resize();   // 지도 오른쪽 끝에 카메라가 붙는 자리
    h.life.update = (dt, st, r, v) => { view = v; return update(dt, st, r, v); };
    await waitFor(() => view, 2000, '화면 범위를 안 넘김');
    const T = Math.min(...size) / 7, port = size[0] / size[1] <= 1.1, ctl = w.document.querySelector('#world .stick').parentElement;
    const bottom = port ? ctl.getBoundingClientRect().top : size[1];
    ok(Math.abs(view.w - size[0] / T) < 0.01 && Math.abs(view.h - bottom / T) < 0.05, `${size} 크기 ${view.w}x${view.h}, 기대 ${size[0] / T}x${bottom / T}`);
    ok(Math.abs(view.x + view.w - 42) < 0.01, `${size} 오른쪽 끝 ${view.x + view.w}`);
    ok(s.y > view.y && s.y < view.y + view.h, `${size} 로봇이 범위 밖`);
  }
});

test('촬영: 도감이 열려 멈춘 동안에는 고래가 화면에 있어도 안 찍히고, 닫으면 찍힌다', async () => {
  const w = await openWorld('sea', 'core,screw,claw,claw'), s = w.__rl.world.state;
  s.x = 35; s.y = 14; w.__rl.world.resize();
  w.document.querySelector('#world .dexbtn').click();
  ok(w.__rl.dex.isOpen(), '도감이 안 열림');
  await sleep(60);
  const c = seaLife(w, 'spermwhale');
  c.on = true; c.down = true; c.next = 99; c.by = c.y = 13; c.x = c.bx = 35;   // 화면 한가운데
  await sleep(500);
  ok(!progressNow().dex.includes('spermwhale'), '멈췄는데 찍힘');
  eq(c.y, 13, '멈췄는데 고래가 움직임');
  w.__rl.dex.close();
  await waitFor(() => progressNow().dex.includes('spermwhale'), 2000, '닫았는데 안 찍힘');
});

test('촬영: 14종을 다 찾는 순간 한 번 축하하고 기억한다', async () => {
  const { DEX } = await import('../creatures.js');
  const w = await open(SEA_OK, { patch: { dex: DEX.sea.filter(k => k !== 'octopus') } });
  await w.__rl.enterWorld('sea', SEA_OK);
  const said = record(w);
  beside(w, 'octopus');
  await waitFor(() => progressNow().seen.includes('dex.all.sea'), 4000, '축하를 기억 안 함');
  eq(progressNow().dex.length, 14);
  ok(said.indexOf(LINES['dex.all']) > said.indexOf(LINES['dex.octopus']) && said.includes(LINES['dex.octopus']), JSON.stringify(said));
  seaLife(w, 'seahorse').lastPhoto = -99;
  beside(w, 'seahorse');
  await sleep(400);
  eq(said.filter(t => t === LINES['dex.all']).length, 1);
});


test('처음 파츠(스크루·집게·조명)로 심해 미션을 끝까지 한다: 출동 → 생물 셋 → 조개 → 기지 → 카드 → 랩', async () => {
  const { pathTo } = await import('../rules.js');
  const { REGIONS } = await import('../regions.js');
  const robot = { body: 'core', move: 'screw', left: 'claw', right: 'lamp' };
  ok([robot.body, robot.move, robot.left, robot.right].every(p => START_PARTS.includes(p)), '처음 가진 파츠가 아님');
  const w = await open(robot, { lock: true }), d = w.document;
  w.__rl.skipSay(true);
  d.querySelector('.rg[data-region="sea"]').click();
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 5000, '심해로 출동이 안 됨');
  hurry(w);
  const s = w.__rl.world.state, R = REGIONS.sea;
  press(w, 'right');
  ok(s.lampOn, '조명이 안 켜짐');
  // 지금 자리에서 (x, y) 칸까지 칸 길을 따라간다. 나무 상자는 못 미니 돌아간다
  const crates = R.items.filter(i => i.type === 'crate');
  const map = R.map.map((row, y) => [...row].map((t, x) => (crates.some(c => c.x === x && c.y === y) ? '#' : t)).join(''));
  const go = (x, y, until) => walk(w, pathTo({ ...R, map, start: [Math.floor(s.x), Math.floor(s.y)] }, robot, x, y).map(k => k.split(',').map(n => +n + 0.5)), until);
  for (const it of R.items.filter(i => i.type === 'creature')) {
    await go(it.x, it.y, () => s.found.has(it.id));
    ok(s.found.has(it.id), `${it.species}를 못 찾음`);
    ok(progressNow().dex.includes(it.species), `${it.species}가 도감에 없음`);
  }
  const clam = s.items.find(i => i.id === 'clam');
  await go(clam.x, clam.y);
  press(w, 'left');
  ok(s.carrying.includes(clam), '조개를 못 집음');
  eq(w.__rl.completes, []);
  await go(3, 4);
  press(w, 'left');
  await waitFor(() => w.__rl.completes.length, 1000, '기지에 놓았는데 미션이 안 끝남');
  eq(w.__rl.completes, ['sea']);
  await waitFor(() => w.__rl.screen() === 'card', 6000, '카드 화면이 안 나옴');
  eq(progressNow().missions, { sea: true });
  const close = d.querySelector('#card .close');
  await waitFor(() => !close.hidden, 3000, '[닫기]가 안 나옴');
  close.click();
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 3000, '랩으로 안 돌아옴');
  ok(d.querySelector('.rg[data-region="sea"]').classList.contains('done'), '지도에 별이 없음');
  eq([...d.querySelectorAll('.rg.sel')].map(b => b.dataset.region), ['sea'], '돌아와도 갔던 곳이 골라져 있음');
});
