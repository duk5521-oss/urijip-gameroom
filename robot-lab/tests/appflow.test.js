// 화면 테스트: 화면 흐름(인사, 출동, 웃긴 장면, 미션 완료, 카드, 새 파츠 소개)과 지역 잠금
import { test, eq, ok } from './harness.js';
import { START_PARTS } from '../parts.js';
import { initLab } from '../lab.js';
import { fresh } from '../storage.js';
import { KEY, sleep, frame, open, reopen, waitFor, record, saved, cell, center, shown, progressNow, SEA_OK, SEA_NO_HAND, LINES } from './apphelp.js';

test('흐름: 시작 화면 → [랩 불 켜기] 누르기 전엔 노바가 말하지 않음', async () => {
  const w = await open(null, { start: false });
  const said = record(w), st = w.document.querySelector('#start');
  await sleep(400);
  ok(!st.hidden && st.querySelector('button').textContent.includes('랩 불 켜기'), '시작 버튼이 없음');
  eq(said, [], '누르기 전에 말함');
  eq(w.document.querySelector('#nova .bubble').textContent, '');
  ok(!w.__rl.idle(), '누르기 전인데 idle');
  st.querySelector('button').click();
  ok(st.hidden, '시작 화면이 안 사라짐');
  ok(w.document.querySelector('#lab').classList.contains('lights'), '불 켜기 연출이 없음');
  await waitFor(() => said.includes(LINES['hello.back']), 2000, 'hello.back이 없음');
  await waitFor(() => !w.document.querySelector('#lab').classList.contains('lights'), 3000, '불 켜기 class가 안 떨어짐');
});

test('흐름: 첫 실행 → 불 켜기 → 인사, 안내 손가락, introSeen 저장, 다시 열면 hello.back', async () => {
  const w = await open(null, { intro: true });
  const said = record(w), hints = [];
  const mo = new w.MutationObserver(() => { if (w.document.querySelector('.hint')) hints.push(1); });
  mo.observe(w.document.body, { childList: true, subtree: true });
  w.__rl.tapStart();
  ok(w.document.querySelector('#lab').classList.contains('lights'), '랩 불 켜기 연출이 없음');
  await waitFor(() => said.includes(LINES['intro.3']) && w.__rl.idle(), 6000, '안내가 안 끝남');
  mo.disconnect();
  const keys = ['hello', 'intro.1', 'intro.2', 'intro.3'].map(k => LINES[k]);
  eq(said.filter(t => keys.includes(t)), keys, '인사·안내 순서');
  ok(hints.length > 0, '안내 화살표가 안 나옴');
  ok(!w.document.querySelector('.hint'), '안내 화살표가 남음');
  ok(progressNow().introSeen && w.__rl.getProgress().introSeen);
  const w2 = await reopen({ start: false });
  const said2 = record(w2);
  w2.__rl.tapStart();
  await waitFor(() => said2.length > 0, 2000, '다시 열었는데 인사가 없음');
  eq(said2[0], LINES['hello.back']);
});

test('흐름: intro.3 중 지도 톡 → introSeen 저장, 다시 열면 hello.back', async () => {
  const w = await open(null, { intro: true });
  const said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.3']), 6000, 'intro.3이 안 나옴');
  w.document.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(progressNow().introSeen, 'introSeen이 저장 안 됨');
  ok(!w.document.querySelector('.hint'), '안내 손가락이 남음');
  const w2 = await reopen({ start: false });
  const said2 = record(w2);
  w2.__rl.tapStart();
  await waitFor(() => said2.length > 0, 2000, '다시 열었는데 인사가 없음');
  eq(said2[0], LINES['hello.back']);
});

test('흐름: 세로 화면, 다른 탭을 보고 있어도 안내 손가락이 세 번 다 나온다', async () => {
  const w = await open(null, { intro: true, size: [390, 844] });
  const d = w.document, said = record(w);
  d.querySelector('.tab[data-tab="arm"]').click();
  let n = 0;
  const mo = new w.MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) if (x.classList && x.classList.contains('hint')) n++; });
  mo.observe(d.body, { childList: true });
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.3']) && w.__rl.idle(), 6000, '안내가 안 끝남');
  mo.disconnect();
  eq(n, 3, '안내 손가락 수');
});

test('흐름: 휴대폰 세로, 브리핑 말풍선이 떠 있어도 다른 미션을 톡 할 수 있다', async () => {
  const w = await open(null, { size: [390, 844] });
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => d.querySelector('#nova .bubble').textContent === LINES['brief.mars'], 2000, '브리핑 말풍선이 없음');
  for (const id of ['sea', 'kitchen', 'town']) {
    const c = center(d.querySelector(`.rg[data-region="${id}"]`));
    const top = d.elementFromPoint(c.x, c.y);
    ok(top && top.closest(`.rg[data-region="${id}"]`), `${id} 버튼이 가려짐: ${top && top.className}`);
  }
  const c = center(d.querySelector('.rg[data-region="town"]'));
  d.elementFromPoint(c.x, c.y).click();
  await waitFor(() => said.includes(LINES['brief.town']), 2000, '두 번째 브리핑이 없음');
  ok(d.querySelector('.rg[data-region="town"]').classList.contains('sel'));
});

test('흐름: 미션 버튼 → 브리핑과 지역 선택, 이동 없이 출동 → launch.noMove만', async () => {
  const w = await open({ body: 'core', move: null, left: null, right: 'claw' });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(d.querySelector('.rg[data-region="mars"]').classList.contains('sel'), '화성이 선택 안 됨');
  d.querySelector('#go').click();
  await waitFor(() => said.includes(LINES['launch.noMove']), 2000, 'launch.noMove가 없음');
  await sleep(100);
  eq(w.__rl.screen(), 'lab');
  ok(d.querySelector('#warn').hidden, '경고 창이 뜸');
  eq(w.__rl.launches, []);
});

test('흐름: 집게 없이 바다 출동 → 경고 창(필요한 도구 그림), [다시 조립] 누르면 랩', async () => {
  const w = await open(SEA_NO_HAND);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w), warn = d.querySelector('#warn');
  d.querySelector('#go').click();
  await waitFor(() => !warn.hidden, 2000, '경고 창이 안 뜸');
  ok(warn.querySelector('img[src*="claw"]'), '집게 그림이 없음');
  await waitFor(() => !warn.querySelector('.acts').hidden, 2000, '버튼이 안 나옴');
  ok(said.includes(LINES['warn.noTool.sea']), '경고 대사가 없음');
  const [re, go] = ['rebuild', 'anyway'].map(a => warn.querySelector(`[data-act="${a}"]`));
  eq([re.textContent.trim(), go.textContent.trim()], ['다시 조립', '그래도 출동']);
  re.click();
  ok(warn.hidden, '경고 창이 안 닫힘');
  eq(w.__rl.screen(), 'lab');
  await sleep(150);
  eq(w.__rl.entered, []);
  eq(saved(), SEA_NO_HAND);
});

test('흐름: [그래도 출동](두 번 톡) → 탐험 화면 한 번만', async () => {
  const w = await open(SEA_NO_HAND);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w), warn = d.querySelector('#warn');
  d.querySelector('#go').click();
  await waitFor(() => !warn.hidden && !warn.querySelector('.acts').hidden, 2000, '경고 창 버튼이 안 나옴');
  const go = warn.querySelector('[data-act="anyway"]');
  go.click(); go.click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await sleep(150);
  eq(w.__rl.entered, ['sea']);
  eq(d.querySelectorAll('#world .ctl').length, 1, '조종 버튼이 두 벌');
  ok(said.includes(LINES['launch']) || said.includes(LINES['launch.1']), '출동 대사가 없음');
  ok(warn.hidden && d.querySelector('#lab').hidden, '랩이나 경고 창이 남음');
});

test('흐름: 물속에 바퀴(출동 두 번 톡) → 웃긴 장면 → 대사 → 랩 복귀, 로봇 그대로', async () => {
  const robot = { body: 'core', move: 'wheel', left: null, right: 'claw' };
  const w = await open(robot);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('#go').click(); d.querySelector('#go').click();
  eq(w.__rl.launches, ['sea'], '두 번 출동함');
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  const f = d.querySelector('#funny'), cv = f.querySelector('canvas');
  ok(shown(f) && cv.width > 0 && d.querySelector('#lab').hidden, '웃긴 장면 화면이 안 보임');
  ok(f.textContent.includes('심해'), '지역 이름이 없음');
  ok(f.querySelector('#nova'), '노바가 웃긴 장면에 없음');
  await waitFor(() => w.__rl.screen() === 'lab', 8000, '랩으로 안 돌아옴');
  ok(said.includes(LINES['funny.sea.wheel']), '웃긴 실패 대사가 없음');
  ok(said.indexOf(LINES['funny.sea.wheel']) > said.findIndex(t => t === LINES['launch'] || t === LINES['launch.1']), '대사 순서');
  ok(f.hidden && !d.querySelector('#lab').hidden, '화면이 안 바뀜');
  eq(saved(), robot);
  eq(w.__rl.entered, []);
});

// ── 웃긴 장면 뒤 알려 주기 ──
const tries = w => [...w.document.querySelectorAll('.shelf .cell.try')].map(c => c.dataset.part);
async function funnyTrip(w) {
  w.__rl.skipSay(true);
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  eq(tries(w), [], '아직 랩이 아님');
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 8000, '랩으로 안 돌아옴');
}

test('알려 주기: 바퀴로 심해에 다녀오면 스크루 칸만 깜빡이고, 스크루를 끼우면 꺼진다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: null });
  eq(tries(w), []);
  await funnyTrip(w);
  eq(tries(w), ['screw']);
  const st = w.getComputedStyle(cell(w, 'screw'));
  if (!w.matchMedia('(prefers-reduced-motion: reduce)').matches) ok(st.animationName !== 'none' && st.animationIterationCount === 'infinite', '깜빡이지 않음');
  cell(w, 'lamp').click(); cell(w, 'propeller').click();   // 물에서 안 통하는 파츠로 바꿔도 계속 알려 준다
  eq(tries(w), ['screw']);
  cell(w, 'screw').click();
  eq(tries(w), [], '끼웠는데 안 꺼짐');
  cell(w, 'wheel').click();
  eq(tries(w), [], '다시 켜짐');
});

test('알려 주기: 다른 지역을 고르면 꺼지고, 같은 지역을 다시 누르면 그대로다', async () => {
  const w = await open({ body: 'core', move: 'propeller', left: null, right: null }), rg = id => w.document.querySelector(`.rg[data-region="${id}"]`);
  await funnyTrip(w);
  rg('sea').click();
  eq(tries(w), ['screw']);
  rg('mars').click();
  eq(tries(w), []);
  rg('sea').click();
  eq(tries(w), []);
});

test('알려 주기: 세로 화면에서 다른 탭을 보다 출동했고 새 파츠 소개가 있어도 이동 탭이 열린다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: null }, { size: [390, 844], patch: GOT_TOUGH });
  w.document.querySelector('.tab[data-tab="arm"]').click();
  await funnyTrip(w);
  eq(tries(w), ['screw']);
  ok(shown(cell(w, 'screw')), '깜빡이는 칸이 안 보임');
});

test('알려 주기: 화성에 스크루로 가서 모래 분수를 보고 [랩으로] 오면 땅에서 통하는 가진 파츠가 깜빡인다', async () => {
  const w = await open({ body: 'core', move: 'screw', left: null, right: 'claw' });
  w.__rl.skipSay(true);
  const trip = async () => {
    w.document.querySelector('.rg[data-region="mars"]').click();
    w.document.querySelector('#go').click();
    await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world && w.__rl.idle(), 4000, '탐험 화면으로 안 감');
    w.document.querySelector('#world .back').click();
    await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 4000, '랩으로 안 돌아옴');
  };
  await trip();
  eq(tries(w), ['wheel', 'propeller'], '아직 못 찾은 파츠는 빼고');
  cell(w, 'wheel').click();
  await trip();
  eq(tries(w), [], '바퀴로 잘 다녀왔는데 깜빡임');
});

// 이 이름이 들어간 그림은 영영 오지 않는다(404가 아니라 멈춤)
function hang(w, name) {
  const src = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, 'src');
  Object.defineProperty(w.HTMLImageElement.prototype, 'src', { ...src, set(v) { if (!String(v).includes(name)) src.set.call(this, v); } });
}

test('느린 그림: 로봇 파츠 그림 하나가 끝없이 안 와도 웃긴 장면과 탐험이 열린다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: 'claw' });
  w.__rl.skipSay(true);
  hang(w, 'propeller');
  w.__rl.stall(300);
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  await waitFor(() => w.__rl.screen() === 'lab' && w.__rl.idle(), 8000, '랩으로 안 돌아옴');
  cell(w, 'screw').click(); cell(w, 'lamp').click();
  hang(w, 'img/');   // 심해 땅과 생물 그림도 모두
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 4000, '탐험이 안 열림');
});

test('흐름: 화성에 스크루 → 착지 때 모래 분수 대사 한 번, 탐험은 계속', async () => {
  const w = await open({ body: 'core', move: 'screw', left: null, right: 'claw' });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await waitFor(() => said.includes(LINES['scene.mars.screw']), 2000, '모래 분수 대사가 없음');
  await sleep(200);
  eq(said.filter(t => t === LINES['scene.mars.screw']).length, 1);
  eq(w.__rl.screen(), 'world');
});

test('흐름: 탐험 중 상자 → 앱 다시 열기 → owned에 그 파츠, 랩 화면, 같은 로봇', async () => {
  const w = await open(SEA_OK);
  w.__rl.skipSay(true);
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  const s = w.__rl.world.state;
  s.x = 35.5; s.y = 24.6;                    // 깊은 해구 바닥 상자(35,25) 바로 위
  await waitFor(() => progressNow().boxes.includes('sea-tough'), 2000, '상자가 저장 안 됨');
  const w2 = await reopen({ start: false });
  eq(w2.__rl.screen(), 'lab');
  ok(!w2.document.querySelector('#lab').hidden && w2.document.querySelector('#world').hidden, '랩 화면이 아님');
  ok(w2.__rl.getProgress().owned.includes('tough'), '튼튼한 몸통이 없음');
  eq(w2.__rl.getProgress().robot, SEA_OK);
  ok(cell(w2, 'tough').classList.contains('locked'), '소개 전인데 진열대에 보임');
  // 소개를 못 하고 앱을 닫았으니, 다시 켜면 인사 뒤에 진열하고 소개한다
  w2.__rl.skipSay(true);
  const said = record(w2);
  w2.__rl.tapStart();
  await waitFor(() => w2.__rl.idle(), 4000, '인사·소개가 안 끝남');
  const bi = said.indexOf(LINES['hello.back']);
  ok(bi >= 0 && said.indexOf(LINES['newpart.tough']) > bi, `인사 뒤 소개가 없음 ${JSON.stringify(said)}`);
  ok(!cell(w2, 'tough').classList.contains('locked'), '소개 뒤에도 잠김');
  ok(progressNow().seen.includes('newpart.tough'), '소개가 저장 안 됨');
  // 또 열면 다시 소개하지 않는다
  const w3 = await reopen({ start: false });
  w3.__rl.skipSay(true);
  const said3 = record(w3);
  w3.__rl.tapStart();
  await waitFor(() => w3.__rl.idle(), 4000, '인사가 안 끝남');
  ok(!said3.includes(LINES['newpart.tough']), '또 소개함');
  ok(!cell(w3, 'tough').classList.contains('locked'));
});

test('흐름: 탐험 중 [랩으로] → back 대사, 랩, 새 파츠 진열과 소개', async () => {
  const w = await open(SEA_OK);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  const s = w.__rl.world.state;
  s.x = 35.5; s.y = 24.6;
  await waitFor(() => progressNow().boxes.includes('sea-tough'), 2000, '상자가 저장 안 됨');
  const back = d.querySelector('#world .back');
  back.click(); back.click();
  eq(w.__rl.screen(), 'lab');
  ok(cell(w, 'tough').classList.contains('locked'), '소개 차례 전인데 진열대에 보임');
  await waitFor(() => w.__rl.idle(), 4000, '랩에서 흐름이 안 끝남');
  const bi = said.findIndex(t => t === LINES['back'] || t === LINES['back.1']);
  ok(bi >= 0, 'back 대사가 없음');
  ok(said.indexOf(LINES['newpart.tough']) > bi, `새 파츠 소개가 없음 ${JSON.stringify(said)}`);
  eq(said.filter(t => t === LINES['newpart.tough']).length, 1);
  eq(d.querySelector('.shelf .cell[data-part="tough"]').classList.contains('locked'), false);
});

test('흐름: 미션 완료 → done → 카드 → [닫기](두 번 톡) → 랩, missions 저장, 지도에 별', async () => {
  const w = await open(SEA_OK);
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  w.__rl.world.fire([{ type: 'complete' }]);
  const back = d.querySelector('#world .back');
  eq(w.getComputedStyle(back).pointerEvents, 'none', '축하 중 [랩으로]가 눌림');
  ok(parseFloat(w.getComputedStyle(back).opacity) < 0.5, '축하 중 [랩으로]가 흐리지 않음');
  await waitFor(() => w.__rl.screen() === 'card', 4000, '카드 화면이 안 나옴');
  eq(progressNow().missions.sea, true, '미션 성공이 저장 안 됨');
  ok(said.includes(LINES['done.sea']), 'done 대사가 없음');
  const card = d.querySelector('#card'), close = card.querySelector('.close');
  ok(shown(card) && card.querySelector('#nova'), '카드에 노바가 없음');
  ok(card.textContent.includes('잠수정'), `카드 제목 ${card.textContent}`);
  await waitFor(() => !close.hidden, 2000, '[닫기]가 안 나옴');
  ok(said.indexOf(LINES['real.sea']) > said.indexOf(LINES['done.sea']), '카드 대사 순서');
  close.click(); close.click();
  await waitFor(() => w.__rl.screen() === 'lab', 2000, '랩으로 안 돌아옴');
  await waitFor(() => w.__rl.idle(), 3000, '랩에서 흐름이 안 끝남');
  const rg = d.querySelector('.rg[data-region="sea"]');
  ok(rg.classList.contains('done') && shown(rg.querySelector('.star')), '지도에 별이 없음');
  ok(w.__rl.getProgress().missions.sea);
  ok(card.hidden && d.querySelector('#world').hidden, '카드나 탐험이 남음');
});

test('카드: REAL에 네 지역, 모양이 맞음', async () => {
  const { REAL } = await import('../cards.js');
  eq(Object.keys(REAL).sort(), ['kitchen', 'mars', 'sea', 'town']);
  for (const [id, c] of Object.entries(REAL)) {
    ok(typeof c.title === 'string' && c.title, `${id} 제목`);
    ok(Array.isArray(c.photos) && Array.isArray(c.text) && c.text.length >= 1, `${id} 사진·글`);
    ok(typeof c.likeOurs === 'string' && ['rov', 'chefarm', 'rover', 'drone'].includes(c.anim), `${id} 닮은 점·애니`);
  }
});

test('흐름: 이미 성공한 지역을 또 해내면 카드 없이 짧게 칭찬하고 탐험 계속', async () => {
  const w = await open(SEA_OK, { patch: { missions: { sea: true } } });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="sea"]').click();   // 성공한 곳은 처음에 선택되지 않는다
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  w.__rl.world.fire([{ type: 'complete' }]);
  await waitFor(() => said.includes(LINES['done.again']), 2000, '짧은 칭찬이 없음');
  await sleep(300);
  eq(w.__rl.screen(), 'world');
  ok(!said.includes(LINES['done.sea']) && !said.includes(LINES['real.sea']), 'done·카드를 또 함');
  ok(w.__rl.idle(), '흐름이 잠김');
  eq(w.getComputedStyle(d.querySelector('#world .back')).pointerEvents, 'auto');
});

// ── 첫 안내가 끊긴 채 남은 새 파츠 ──
// 첫 안내를 다 안 듣고 탐험하다 상자를 얻고 앱을 닫은 아이: 다시 켜면 안내가 남아 있고 새 파츠는 아직 소개 전
const GOT_TOUGH = { owned: [...START_PARTS, 'tough'], boxes: ['sea-tough'] };
const told = (w, said) => waitFor(() => said.includes(LINES['newpart.tough']) && w.__rl.idle() && !cell(w, 'tough').classList.contains('locked'), 5000,
  `새 파츠가 잠긴 채 남음 ${JSON.stringify(said)}`);

test('새 파츠: 첫 안내를 지도 단추로 끊어도 브리핑이 끝나면 소개하고 쓸 수 있다, 그동안 랩은 잠기지 않는다', async () => {
  const w = await open(null, { intro: true, patch: GOT_TOUGH }), said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.1']), 4000, '안내가 없음');
  ok(cell(w, 'tough').classList.contains('locked'));
  w.document.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(!w.document.body.classList.contains('flowing'), '브리핑을 듣는 동안 랩이 잠김');
  await told(w, said);
  ok(said.indexOf(LINES['newpart.tough']) > said.indexOf(LINES['brief.mars']), '브리핑보다 먼저 소개');
  ok(!progressNow().introSeen, '안 들은 안내를 본 것으로 저장');
  cell(w, 'tough').click();
  eq(saved().body, 'tough');
});

test('새 파츠: 안내·인사를 출동으로 끊고 경고 창에서 [다시 조립]을 누르면 그때 소개한다', async () => {
  for (const intro of [true, false]) {
    const w = await open(SEA_NO_HAND, { intro: true, patch: GOT_TOUGH });
    if (!intro) { localStorage.setItem(KEY, JSON.stringify({ ...progressNow(), introSeen: true })); await reopen({ start: false }); }
    const v = frame.contentWindow, said = record(v), warn = v.document.querySelector('#warn');
    v.__rl.tapStart();
    await waitFor(() => said.length, 2000, '인사가 없음');
    v.document.querySelector('.rg[data-region="sea"]').click();
    v.document.querySelector('#go').click();
    await waitFor(() => !warn.hidden && !warn.querySelector('.acts').hidden, 3000, '경고 창이 안 뜸');
    await sleep(100);
    ok(!said.includes(LINES['newpart.tough']), '경고 창 뒤에서 소개함');
    warn.querySelector('[data-act="rebuild"]').click();
    await told(v, said);
  }
});

test('새 파츠: 안내를 출동으로 끊고 웃긴 실패로 랩에 돌아와도 소개한다', async () => {
  const w = await open({ body: 'core', move: 'wheel', left: null, right: 'claw' }, { intro: true, patch: GOT_TOUGH }), said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.1']), 4000, '안내가 없음');
  w.__rl.skipSay(true);
  w.document.querySelector('.rg[data-region="sea"]').click();
  w.document.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'funny', 3000, '웃긴 장면이 안 나옴');
  await waitFor(() => w.__rl.screen() === 'lab', 8000, '랩으로 안 돌아옴');
  await told(w, said);
  ok(said.indexOf(LINES['newpart.tough']) > said.indexOf(LINES['funny.sea.wheel']), '소개 순서');
});

test('흐름: intro.3이 줄만 서 있을 때(파츠 설명 중) 지도를 누르면 본 것으로 치지 않는다', async () => {
  const w = await open(null, { intro: true }), said = record(w);
  w.__rl.tapStart();
  await waitFor(() => said.includes(LINES['intro.2']), 4000, 'intro.2가 없음');
  cell(w, 'lamp').click();   // 조명 설명이 intro.2 다음에, intro.3은 그 뒤에 줄을 선다
  await waitFor(() => said.includes(LINES['part.lamp']), 2000, '파츠 설명이 없음');
  await sleep(20);
  w.document.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(!said.includes(LINES['intro.3']), 'intro.3을 이미 말함(테스트 준비가 어긋남)');
  ok(!progressNow().introSeen, '듣지 않은 intro.3을 본 것으로 저장');
});

// ── 공개: 네 지역을 모두 연다(?lock=1이면 아이 화면처럼 잠금이 걸린 채로 연다) ──
test('잠금: 네 지역이 모두 열려 있고, 마을을 골라 출동할 수 있다', async () => {
  const w = await open(null, { lock: true });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  eq([...d.querySelectorAll('.rg')].map(b => [b.dataset.region, b.classList.contains('soon')]), [['sea', false], ['kitchen', false], ['mars', false], ['town', false]]);
  ok(!d.querySelector('#map').textContent.includes('준비 중'));
  const b = d.querySelector('.rg[data-region="town"]');
  b.click();
  ok(b.classList.contains('sel') && b.getAttribute('aria-pressed') === 'true', '마을이 선택 안 됨');
  await waitFor(() => said.includes(LINES['brief.town']), 2000, '마을 브리핑이 없음');
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.launches.length > 0, 2000, '출동이 안 됨');
  eq(w.__rl.launches.at(-1), 'town');
});

// 지금은 닫힌 지역이 없지만, 새 지역을 만드는 동안 다시 쓴다
test('준비 중인 지역: 표시가 있고, 눌러도 선택·출동이 안 된다', () => {
  const root = document.createElement('div'), missions = [], launched = [];
  root.style.cssText = 'position:fixed;left:-4000px;top:0;width:1366px;height:1024px';
  document.body.append(root);
  try {
    const lab = initLab(root, { getProgress: () => ({ ...fresh(), robot: MARS_OK, missions: { sea: true, kitchen: true } }), setRobot() {}, isOpen: id => id !== 'town', onMission: id => missions.push(id), onLaunch: id => launched.push(id) });
    const b = root.querySelector('.rg[data-region="town"]'), sel = () => [...root.querySelectorAll('.rg.sel')].map(e => e.dataset.region);
    ok(b.classList.contains('soon') && b.textContent.includes('준비 중') && b.querySelector('.lk'), '준비 중 표시');
    b.click(); lab.setRegion('town');
    ok(b.classList.contains('wig'), '흔들림 없음');
    eq([sel(), b.getAttribute('aria-pressed'), missions], [['mars'], null, []]);
    root.querySelector('#go').click();
    eq(launched, ['mars']);
  } finally { root.remove(); }
});

test('잠금: 화성은 고를 수 있다(브리핑 + 선택)', async () => {
  const w = await open(null, { lock: true });
  const d = w.document, said = record(w);
  const b = d.querySelector('.rg[data-region="mars"]');
  ok(!b.classList.contains('soon'));
  b.click();
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '브리핑이 없음');
  ok(b.classList.contains('sel') && b.getAttribute('aria-pressed') === 'true');
});

test('잠금: 처음 고른 곳은 아직 못 깬 곳, 다 깼으면 첫 곳', async () => {
  for (const [missions, want] of [[{ mars: true }, 'sea'], [{ sea: true }, 'kitchen'], [{ sea: true, mars: true }, 'kitchen'], [{ sea: true, kitchen: true }, 'mars'], [{ sea: true, kitchen: true, mars: true }, 'town'], [{ sea: true, kitchen: true, mars: true, town: true }, 'sea']]) {
    const w = await open(null, { lock: true, patch: { missions } });
    eq([...w.document.querySelectorAll('.rg.sel')].map(b => b.dataset.region), [want], JSON.stringify(missions));
  }
});

const MARS_OK = { body: 'core', move: 'wheel', left: null, right: 'claw' };
test('흐름: 지도를 안 누르고 바로 출동해도 화성에 내리면 브리핑을 한 번 듣는다(이미 깬 곳은 안 함)', async () => {
  const w = await open(MARS_OK, { lock: true });
  w.__rl.skipSay(true);
  w.__rl.lab.setRegion('mars');   // 지도 단추를 누르지 않고 화성이 골라져 있는 상태
  const d = w.document, said = record(w);
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await waitFor(() => said.includes(LINES['brief.mars']), 2000, '화성 브리핑이 없음');
  ok(said.indexOf(LINES['brief.mars']) > said.indexOf(LINES.launch), '브리핑이 출동 대사보다 먼저');
  await sleep(300);
  eq(said.filter(t => t === LINES['brief.mars']).length, 1, '브리핑 횟수');
  // 이미 깬 화성: 내려도 브리핑 없음
  const w2 = await open(MARS_OK, { lock: true, patch: { missions: { mars: true } } });
  w2.__rl.skipSay(true);
  w2.__rl.lab.setRegion('mars');
  const said2 = record(w2);
  w2.document.querySelector('#go').click();
  await waitFor(() => w2.__rl.screen() === 'world' && w2.__rl.world, 3000, '탐험 화면으로 안 감');
  await sleep(400);
  ok(!said2.includes(LINES['brief.mars']), '깬 곳인데 브리핑');
});

test('흐름: 지도에서 브리핑을 끝까지 들은 뒤 출동하면 내려서 또 말하지 않는다', async () => {
  const w = await open(MARS_OK, { lock: true });
  w.__rl.skipSay(true);
  const d = w.document, said = record(w);
  d.querySelector('.rg[data-region="mars"]').click();
  await waitFor(() => said.includes(LINES['brief.mars']) && w.__rl.idle(), 2000, '브리핑이 안 끝남');
  d.querySelector('#go').click();
  await waitFor(() => w.__rl.screen() === 'world' && w.__rl.world, 3000, '탐험 화면으로 안 감');
  await sleep(400);
  eq(said.filter(t => t === LINES['brief.mars']).length, 1, '브리핑 횟수');
});
