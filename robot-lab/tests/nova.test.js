// 노바 대사와 말하기 줄 세우기 테스트. 음성 파일 없이(말풍선 + 글자 길이 시간) 확인한다.
import { test, eq, ok, near } from './harness.js';
import { LINES, VOICE_KEYS, say, sayOnce, hush, drain, dropWaiting, busy, coming, saying, _setTimeScale } from '../nova.js';
import { PARTS, START_PARTS } from '../parts.js';
import { DISHES, DISH_IDS, FOODS, TOOLS } from '../dishes.js';
import { fresh, _setBackend } from '../storage.js';
import { SFX_NAMES, sfx, playVoice, canPlay, setMuted, initSound, unlock, _setContext, _setVoice, _reset } from '../sound.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const REGIONS = ['sea', 'kitchen', 'mars', 'town'];

function expectedKeys() {
  const k = ['hello', 'hello.back', 'intro.1', 'intro.2', 'intro.3'];
  for (const r of REGIONS) k.push(`brief.${r}`, `warn.noTool.${r}`, `done.${r}`, `real.${r}`);
  for (const id of Object.keys(PARTS)) k.push(`part.${id}`);
  for (const id of Object.keys(PARTS).filter(id => !START_PARTS.includes(id))) k.push(`newpart.${id}`);
  k.push('equip', 'equip.1', 'equip.2', 'equip.pair', 'launch', 'launch.noMove');
  for (const b of ['water', 'pit', 'gap', 'rock', 'wall', 'ice', 'ice2', 'boulder', 'vine', 'grease', 'bridge']) k.push(`blocked.${b}`);
  k.push('funny.sea.wheel', 'funny.sea.propeller', 'scene.mars.screw', 'scene.kitchen.screw', 'scene.kitchen.flipfail');
  k.push('box.found', 'goal.one', 'goal.one.1', 'back');
  for (const id of DISH_IDS) k.push(`order.${id}`, `dex.${id}`);
  k.push('cook.short', 'cook.wrongFood', 'cook.wrongTool', 'serve.no', 'trash.hint', 'reward.first', 'reward.more', 'menu.open', 'again.kitchen', 'dex.all.kitchen');
  return k;
}

// 테스트 문서에 가짜 노바(빛 고리 + 말풍선)를 붙인다
function fakeNova() {
  document.getElementById('nova')?.remove();
  const n = document.createElement('div');
  n.id = 'nova';
  n.innerHTML = '<div class="orb"></div><div class="bubble"></div>';
  n.style.cssText = 'position:fixed;left:-3000px;top:0';
  document.body.append(n);
  return n;
}

test('대사 키가 모두 있음', () => {
  const keys = expectedKeys();
  eq(keys.filter(k => k.startsWith('newpart.')).length, 11, 'newpart 개수');
  const missing = keys.filter(k => typeof LINES[k] !== 'string' || !LINES[k].trim());
  eq(missing, [], '빠진 대사');
  eq(VOICE_KEYS, Object.keys(LINES));
  ok(VOICE_KEYS.length >= 70, `대사 수 ${VOICE_KEYS.length}`);
});

test('대사 길이 <= 40', () => {
  const long = Object.entries(LINES).filter(([, t]) => t.length > 40).map(([k, t]) => `${k}(${t.length})`);
  eq(long, []);
});

test('주문 읽기에는 음식·재료·기구 이름이 그대로 들어가고, 첫 판 식당의 대사는 없다', () => {
  for (const id of DISH_IDS) {
    const d = DISHES[id], line = LINES[`order.${id}`];
    ok(line.startsWith(`${d.name}입니다. `), line);
    // 재료는 적힌 차례대로, 그다음에 기구
    const at = [...d.foods.map(f => FOODS[f].name), `${TOOLS[d.tool].name}에`].map(n => line.indexOf(n, d.name.length + 3));
    ok(at.every((v, i) => v > 0 && (!i || v > at[i - 1])), `${line} ${at}`);
    ok(LINES[`dex.${id}`].startsWith(`${d.name}입니다. `), LINES[`dex.${id}`]);
  }
  eq(Object.keys(LINES).filter(k => k.startsWith('where.') || (k.startsWith('dex.dish-') && !DISH_IDS.includes(k.slice(4)))), []);
});

test('"대장님"이 hello와 done.*에 들어감', () => {
  for (const k of ['hello', ...REGIONS.map(r => `done.${r}`)]) ok(LINES[k].includes('대장님'), `${k}: ${LINES[k]}`);
});

test('음성 없을 때 say는 글자 길이 시간 뒤 끝남', async () => {
  hush();
  _setTimeScale(0.01);
  const key = Object.keys(LINES).find(k => LINES[k].length === 30) || 'hello';
  const want = Math.max(1500, LINES[key].length * 120) * 0.01;
  const t0 = performance.now();
  await say(key);
  near(performance.now() - t0, want, 30, `${key}(${LINES[key].length}글자)`);
  _setTimeScale(1);
});

test('say 두 번 → 순서대로, 말풍선에 글자가 뜸', async () => {
  hush();
  const nova = fakeNova();
  _setTimeScale(0.01);
  const order = [];
  const a = say('hello').then(() => order.push('a'));
  const b = say('blocked.wall').then(() => order.push('b'));
  await sleep(0);
  eq(nova.querySelector('.bubble').textContent, LINES.hello, '첫 대사가 먼저 뜸');
  ok(nova.classList.contains('talking'), '말하는 동안 빛 고리가 출렁임');
  await Promise.all([a, b]);
  eq(order, ['a', 'b']);
  eq(nova.querySelector('.bubble').textContent, LINES['blocked.wall']);
  _setTimeScale(1);
  hush();
  ok(!nova.classList.contains('talking'));
  nova.remove();
});

test('wait:false면 바로 돌아오지만 줄은 지킴', async () => {
  hush();
  const nova = fakeNova();
  _setTimeScale(0.01);
  const t0 = performance.now();
  const first = say('hello');
  await say('blocked.wall', { wait: false });
  ok(performance.now() - t0 < 10, '바로 돌아옴');
  eq(nova.querySelector('.bubble').textContent, LINES.hello, '앞 대사가 아직 말하는 중');
  await first;
  await sleep(3);
  eq(nova.querySelector('.bubble').textContent, LINES['blocked.wall']);
  _setTimeScale(1);
  hush();
  nova.remove();
});

test('변형은 차례로 돌아감, variant로 고를 수 있음', async () => {
  hush();
  const nova = fakeNova();
  _setTimeScale(0);
  const seen = [];
  for (let i = 0; i < 4; i++) { await say('equip'); seen.push(nova.querySelector('.bubble').textContent); }
  eq(new Set(seen.slice(0, 3)).size, 3, '세 가지가 다 나옴');
  eq(seen[3], seen[0], '한 바퀴 돌면 처음으로');
  await say('equip', { variant: 2 });
  eq(nova.querySelector('.bubble').textContent, LINES['equip.2']);
  _setTimeScale(1);
  hush();
  nova.remove();
});

test('hush 뒤에는 대기 중 대사가 안 나옴', async () => {
  hush();
  const nova = fakeNova();
  _setTimeScale(0.01);
  const shown = [];
  const mo = new MutationObserver(() => shown.push(nova.querySelector('.bubble').textContent));
  mo.observe(nova.querySelector('.bubble'), { childList: true, characterData: true, subtree: true });
  const a = say('hello'), b = say('blocked.wall');
  await sleep(0);
  hush();
  await Promise.all([a, b]);   // 멈춘 대사도 기다리는 쪽이 멈추지 않게 끝난다
  await sleep(60);
  mo.disconnect();
  ok(!shown.includes(LINES['blocked.wall']), `대기 중 대사가 나옴: ${JSON.stringify(shown)}`);
  ok(!nova.classList.contains('talking'));
  eq(nova.querySelector('.bubble').textContent, '', 'hush하면 말풍선을 치운다');
  _setTimeScale(1);
  nova.remove();
});

test('drain: 줄에 선 대사가 모두 끝나야 끝나고, 비어 있거나 hush하면 바로 끝난다', async () => {
  hush();
  _setTimeScale(0.02);
  await drain();
  const ends = [];
  say('dex.turtle').then(v => ends.push(['turtle', v]));
  setTimeout(() => say('dex.manta').then(v => ends.push(['manta', v])), 10);   // 기다리는 사이 줄에 선 것도
  await drain();
  eq(ends, [['turtle', true], ['manta', true]]);
  ok(!busy());
  say('dex.turtle'); say('dex.manta');
  const t0 = performance.now();
  setTimeout(hush, 5);
  await drain();
  ok(performance.now() - t0 < 60, 'hush했는데 계속 기다림');
  _setTimeScale(1);
});

test('coming: 말하는 중이거나 줄에 선 대사만 알려 주고, 끝나거나 hush하면 비워진다', async () => {
  hush();
  _setTimeScale(0.05);
  ok(!coming('dex.turtle'));
  const log = [];
  say('dex.turtle').then(() => log.push('turtle 끝'));
  say('dex.manta').then(() => log.push('manta 끝'));
  ok(coming('dex.turtle') && coming('dex.manta') && !coming('dex.octopus'));
  const m = coming('dex.manta');
  m.begins.then(() => log.push('manta 시작'));
  await m.begins;
  ok(!coming('dex.turtle') && coming('dex.manta') && busy(), '끝난 대사가 남았거나 하는 중인 대사가 없음');
  await m.ends;
  await sleep(0);
  eq(log, ['turtle 끝', 'manta 시작', 'manta 끝']);
  ok(!coming('dex.manta') && !busy());
  // hush하면 바로 비워지고, 그 뒤에 줄 선 대사는 끊긴 대사가 늦게 끝나도 남아 있다
  say('dex.turtle'); say('dex.manta');
  const cut = coming('dex.manta');
  hush();
  ok(!coming('dex.turtle') && !coming('dex.manta') && !busy(), 'hush했는데 남음');
  const p = say('dex.octopus');
  await Promise.all([cut.begins, cut.ends]);   // 끊겨도 기다리는 쪽은 풀린다
  await sleep(0);
  ok(coming('dex.octopus') && busy(), '새 대사가 목록에서 빠짐');
  eq(await p, true);
  ok(!coming('dex.octopus') && !busy());
  _setTimeScale(1);
});

test('dropWaiting: 하던 말은 끝까지, 줄만 선 말은 안 하고 목록에서도 바로 빠진다. 그 뒤의 말은 제대로 나온다', async () => {
  hush();
  const nova = fakeNova(), b = nova.querySelector('.bubble'), shown = [];
  const mo = new MutationObserver(() => { const t = b.textContent; if (t && t !== shown[shown.length - 1]) shown.push(t); });
  mo.observe(b, { childList: true, characterData: true, subtree: true });
  _setTimeScale(0.05);
  const mem = {};
  _setBackend({ getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } });
  let p = { ...fresh(), seen: [] };
  const first = say('dex.turtle'), second = say('dex.manta'), once = sayOnce('part.lamp', () => p, v => { p = v; });
  await sleep(20);
  const line = coming('dex.manta');
  dropWaiting();
  ok(coming('dex.turtle') && !coming('dex.manta') && !coming('part.lamp') && busy(), '목록이 어긋남');
  await drain();
  eq([await first, await second, await once], [true, false, false]);
  await Promise.all([line.begins, line.ends]);   // 빠진 말을 기다리던 쪽도 풀린다
  ok(!busy() && !p.seen.includes('part.lamp'), '안 한 말을 들은 것으로 저장');
  eq(await say('dex.octopus'), true);
  eq(await sayOnce('part.lamp', () => p, v => { p = v; }), true, '빠진 말은 다음에 다시');
  await sleep(0);
  eq(shown, ['dex.turtle', 'dex.octopus', 'part.lamp'].map(k => LINES[k]));
  // 빼자마자 새로 줄을 세워도 목록이 맞다(빠진 줄이 늦게 정리되면서 새 줄을 지우지 않게)
  say('dex.turtle'); say('dex.manta'); dropWaiting();
  const next = say('dex.octopus');
  await coming('dex.octopus').begins; await sleep(0);
  ok(coming('dex.octopus') && saying('dex.octopus') && busy(), '새 말이 목록에서 빠짐');
  eq(await next, true);
  ok(!busy());
  dropWaiting();   // 빈 줄이어도 괜찮다
  mo.disconnect(); _setBackend(null); _setTimeScale(1); hush(); nova.remove();
});

test('after·when: 줄 선 때부터 after만큼 지나야 말하고, 차례가 왔을 때 when이 아니면 건너뛴다. hush하면 바로 풀린다', async () => {
  hush();
  fakeNova();
  _setTimeScale(0.05);
  const t0 = performance.now();
  const late = say('dex.turtle', { after: 4000 }), next = say('dex.manta');
  await sleep(60);
  ok(busy() && coming('dex.turtle') && !saying('dex.turtle') && !saying('dex.manta'), '먼저 말함');
  for (let i = 0; i < 300 && !saying('dex.turtle'); i++) await sleep(5);
  ok(performance.now() - t0 >= 195, '안 기다림');
  eq([await late, await next], [true, true]);
  let on = true;
  const a = say('dex.turtle'), b = say('dex.manta', { when: () => on }), c = say('dex.octopus');
  on = false;
  eq([await a, await b, await c], [true, false, true]);
  const cut = say('dex.turtle', { after: 1e6 });
  await sleep(10); hush();
  eq(await cut, false); ok(!busy());
});

test('after: 앞말이 있을 때 줄 선 말은, 쉬기 전이든 쉬는 중이든 hush하면 사라지고 새 말이 끝까지 간다', async () => {
  hush();
  fakeNova();
  const ends = p => Promise.race([p, sleep(1500).then(() => '안 끝남')]);
  for (const cut of [0, 10, 90]) {   // 앞말 중(0, 10ms), 쉬는 중(90ms)
    _setTimeScale(0.02);
    const first = say('dex.turtle'), late = say('dex.manta', { after: 1e4 });
    await sleep(cut);
    hush();
    const next = say('dex.octopus'), more = say('dex.turtle');
    eq([await ends(next), await ends(more)], [true, true], `hush ${cut}ms`);
    eq(await ends(late), false); await ends(first);
    ok(!busy(), '줄이 남음');
  }
});

test('섞어 부르기: say·after·when·hush·dropWaiting을 아무렇게나 섞어도 모두 끝나고 줄이 빈다', async () => {
  hush();
  fakeNova();
  _setTimeScale(0.002);
  let seed = 7;
  const rnd = n => (seed = (seed * 16807) % 2147483647) % n, keys = ['dex.turtle', 'dex.manta', 'dex.octopus', 'back'];
  for (let round = 0; round < 25; round++) {
    const all = [], log = [];
    for (let i = 0; i < 8; i++) {
      const k = rnd(10);
      if (k < 3) { hush(); log.push('hush'); }
      else if (k === 3) { dropWaiting(); log.push('drop'); }
      else { const o = { after: rnd(2) * rnd(8000), when: rnd(4) ? undefined : () => false }; all.push(say(keys[rnd(4)], o)); log.push(`say ${o.after} ${!!o.when}`); }
      if (rnd(2)) await sleep(rnd(12));
    }
    const last = say('dex.turtle');
    eq(await Promise.race([Promise.all([...all, last]).then(() => 'ok'), sleep(2000).then(() => '멈춤')]), 'ok', `${round}: ${log.join(', ')}`);
    ok(await last && !busy(), `${round}: 마지막 말을 못 함`);
  }
});

test('dropWaiting: 앞말이 막 끝난 틈에 불러도 차례가 온 말 하나만 하고 나머지는 뺀다', async () => {
  hush();
  _setTimeScale(0.02);
  const log = [], add = k => v => log.push([k, v]);
  say('dex.turtle').then(() => { log.push(['틈', !saying('dex.turtle') && !saying('dex.manta')]); dropWaiting(); });
  say('dex.manta').then(add('manta')); say('dex.octopus').then(add('octopus'));
  await drain(); await sleep(0);
  eq(log, [['틈', true], ['manta', true], ['octopus', false]]);
  ok(!busy() && !coming('dex.octopus'));
  _setTimeScale(1);
});

test('saying: 말풍선에 떠 있는 대사만 참(줄만 선 대사는 아님)', async () => {
  hush();
  _setTimeScale(0.02);
  say('dex.turtle');
  const p = say('dex.manta');
  await sleep(0);
  eq(['dex.turtle', 'dex.manta'].map(saying), [true, false]);
  await coming('dex.manta').begins; await sleep(0);
  eq(['dex.turtle', 'dex.manta'].map(saying), [false, true]);
  await p; await sleep(0);
  ok(!saying('dex.manta'), '다 말했는데 남음');
  say('dex.turtle'); await sleep(0);
  hush();
  ok(!saying('dex.turtle'), 'hush했는데 남음');
  _setTimeScale(1);
});

test('sayOnce는 처음 한 번만 말하고 seen에 저장', async () => {
  hush();
  _setTimeScale(0);
  const mem = {};
  _setBackend({ getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } });   // 진짜 저장은 건드리지 않음
  let p = { ...fresh(), seen: [] };
  const get = () => p, set = v => { p = v; };
  eq(await sayOnce('part.claw', get, set), true);
  ok(p.seen.includes('part.claw'));
  eq(await sayOnce('part.claw', get, set), false);
  eq(p.seen.filter(s => s === 'part.claw').length, 1);
  eq(await sayOnce('없는.대사', get, set), false, '없는 대사는 말하지 않음');
  ok(JSON.parse(mem['robot-lab-progress-v1']).seen.includes('part.claw'), '기기에 저장됨');
  // 끝까지 듣기 전에 hush로 끊기면 저장하지 않고, 다음에 다시 말한다
  _setTimeScale(0.01);
  const cut = sayOnce('part.lamp', get, set);
  eq(await sayOnce('part.lamp', get, set), false, '말하는 중에 또 부르면 겹치지 않음');
  await sleep(0);
  hush();
  eq(await cut, false);
  ok(!p.seen.includes('part.lamp'), '끊겼는데 seen에 저장됨');
  eq(await sayOnce('part.lamp', get, set), true);
  ok(p.seen.includes('part.lamp'));
  _setBackend(null);
  _setTimeScale(1);
});

// 가짜 AudioContext와 가짜 녹음으로 목소리 길을 확인한다
function fakeAudio() {
  const log = [];
  const ctx = {
    state: 'running', destination: {}, currentTime: 0,
    createBufferSource() {
      return { buffer: null, connect() {}, start(...a) { log.push(['start', ...a]); }, stop() { log.push(['stop']); } };
    },
  };
  _setContext(ctx);
  _setVoice({ hello: [1.5, 0.05], bad: ['x', 1], bad2: [0, -1], bad3: 'oops' }, { fake: true });
  return log;
}
function realAudio() { _reset(); _setContext(null); setMuted(false); }

test('목소리 길: 녹음이 있으면 구간 길이 + 0.15초 뒤 끝남', async () => {
  hush();
  const log = fakeAudio();
  try {
    ok(canPlay('hello'), 'canPlay');
    ok(!canPlay('bad') && !canPlay('bad2') && !canPlay('bad3') && !canPlay('nope'), '깨진 구간 정보는 재생하지 않음');
    _setTimeScale(1);   // 목소리 길은 글자 길이 시간과 상관없어야 한다
    const t0 = performance.now();
    await say('hello');
    near(performance.now() - t0, 200, 40, '목소리 길이');
    eq(log[0], ['start', 0, 1.5, 0.05]);
  } finally { realAudio(); }
});

test('목소리 길: hush는 바로 멈춤, 소리를 끄면 목소리만 바로 멎고 글자는 읽을 시간만큼 남음', async () => {
  hush();
  const nova = fakeNova();
  const log = fakeAudio();
  try {
    _setVoice({ hello: [0, 5] }, { fake: true });   // 5초짜리
    let t0 = performance.now();
    let p = say('hello');
    await sleep(20);
    hush();
    await p;
    ok(performance.now() - t0 < 80, `hush가 늦음 ${performance.now() - t0}`);
    ok(log.some(e => e[0] === 'stop'), '소리를 멈추지 않음');
    ok(!nova.classList.contains('talking'));
    _setTimeScale(0.1);
    const read = LINES.hello.length * 120 * 0.1, stops = () => log.filter(e => e[0] === 'stop').length, n = stops();
    const mute = async () => { setMuted(false); t0 = performance.now(); p = say('hello'); await sleep(20); setMuted(true); };
    await mute();
    eq(stops(), n + 1, '소리를 껐는데 목소리가 남음');
    const next = say('blocked.wall');
    await sleep(50);
    eq(nova.querySelector('.bubble').textContent, LINES.hello, '읽기 전에 다음 글자로 넘어감');
    eq(await p, true);
    near(performance.now() - t0, read, 60, '글자가 남은 시간');
    await next;
    ok(!nova.classList.contains('talking'), '빛 고리가 계속 출렁임');
    // 읽는 동안 hush하면 바로 끝난다
    await mute();
    hush();
    eq(await p, false);
    ok(performance.now() - t0 < 80, `음소거 뒤 hush가 늦음 ${performance.now() - t0}`);
  } finally { realAudio(); _setTimeScale(1); hush(); nova.remove(); }
});

test('깨진 녹음 정보여도 say는 끝나고 빛 고리가 멈춤', async () => {
  hush();
  const nova = fakeNova();
  fakeAudio();
  try {
    _setVoice({ hello: [0, NaN] }, { fake: true });
    _setTimeScale(0.01);
    await say('hello');
    ok(!nova.classList.contains('talking'));
  } finally { realAudio(); _setTimeScale(1); hush(); nova.remove(); }
});

test('효과음 이름 57개(처음 14개 + 랩·화성 17개 + 심해 3개 + 화성 놀거리 2개 + 식당 4개 + 주방 10개 + 마을 7개), 소리가 잠겨 있어도 멈추지 않음', async () => {
  eq(SFX_NAMES, ['clack', 'eject', 'whoosh', 'land', 'bump', 'laser', 'pop', 'firework', 'chime', 'fanfare', 'splash', 'drill', 'boxopen', 'funny',
    'power', 'lift', 'snap', 'ui', 'newpart', 'beam',
    'claw', 'pickup', 'goal', 'switch', 'rocket', 'rocketgun', 'melt', 'sizzle', 'crumble', 'geyser', 'step',
    'shutter', 'page', 'whale', 'drone', 'charge',
    'flip', 'plate', 'doorbell', 'yum', 'mixer', 'bubble', 'ding', 'poof', 'gulp', 'whisk', 'lid', 'put', 'short', 'no',
    'unwrap', 'stampHit', 'pigeon', 'quack', 'elevator', 'bell', 'douse']);
  for (const n of SFX_NAMES) sfx(n);
  sfx('없는소리');
  const t0 = performance.now();
  await playVoice('hello');   // 녹음 없음 → 바로 끝남
  ok(performance.now() - t0 < 50);
});

// 아이패드 첫 터치: 소리 잠금이 비동기로 풀리고(resume), voice.mp3는 아직 받아 푸는 중(decode)인 가짜 AudioContext.
// resumeMs 뒤 running, voice.mp3는 decodeMs 뒤 풀림(null이면 영영 안 풀림). 효과음 묶음은 못 푼 셈 친다
function slowAudio({ resumeMs = 120, decodeMs = 600, state = 'suspended' } = {}) {
  const log = [];
  const ctx = {
    state, destination: {}, currentTime: 0,
    resume() { return new Promise(r => setTimeout(() => { ctx.state = 'running'; r(); }, resumeMs)); },
    createBuffer() { return {}; },
    createBufferSource() {
      return { buffer: null, connect() {}, start(...a) { log.push(['start', ...a]); }, stop() { log.push(['stop']); } };
    },
    decodeAudioData(data, ok, bad) {
      if (data.byteLength < 1e6) { setTimeout(() => bad(new Error('효과음 묶음은 안 씀')), 0); return; }
      if (decodeMs != null) setTimeout(() => ok({ duration: 400 }), decodeMs);
    },
  };
  _reset();
  _setContext(ctx);
  return log;
}
async function waitFor(fn, ms, msg) {
  for (let t = 0; t < ms; t += 10) { if (fn()) return; await sleep(10); }
  throw new Error(msg);
}

test('첫 인사: 소리 잠금이 풀리는 중이고 voice.mp3를 아직 푸는 중이어도 목소리로 말하고, 다 말하기 전엔 안 끝남', async () => {
  hush();
  const nova = fakeNova();
  const log = slowAudio();
  const VO = await fetch('voice.json').then(r => r.json());
  try {
    const loading = initSound();   // voice.mp3를 받아 0.6초 걸려 푼다
    unlock();                      // [랩 불 켜기]: 잠금 푸는 중(0.12초)
    const t0 = performance.now();
    let done = false;
    const p = say('hello').then(() => { done = true; });
    const voiced = () => log.find(e => e[0] === 'start' && e.length === 4);
    await waitFor(voiced, 3000, '첫 인사가 목소리 없이 지나감');
    ok(performance.now() - t0 < 2600, `목소리가 너무 늦음 ${Math.round(performance.now() - t0)}ms`);
    eq(voiced().slice(2), VO.hello, '인사 구간');
    eq(nova.querySelector('.bubble').textContent, LINES.hello, '말풍선');
    await sleep(300);
    ok(!done, '목소리가 끝나기 전에 say가 끝남');
    hush();
    await p;
    await loading;
  } finally { realAudio(); hush(); nova.remove(); }
});

test('목소리 준비 기다리기는 2.5초까지: 그 뒤엔 글자로 말하고 글자 길이만큼, 다음 대사부터는 안 기다림, hush하면 바로 멈춤', async () => {
  hush();
  const nova = fakeNova();
  slowAudio({ decodeMs: null, state: 'running' });   // voice.mp3가 영영 안 풀림
  try {
    initSound();
    _setTimeScale(0.01);
    const key = 'blocked.wall', textMs = Math.max(1500, LINES[key].length * 120) * 0.01;
    let t0 = performance.now();
    const p = say(key);
    await sleep(5);
    eq(nova.querySelector('.bubble').textContent, '', '기다리는 동안 글자가 먼저 뜸');
    await p;
    const took = performance.now() - t0;
    ok(took >= 2400 && took < 2500 + textMs + 400, `기다린 시간 ${Math.round(took)}ms`);
    t0 = performance.now();
    await say(key);
    ok(performance.now() - t0 < textMs + 100, `두 번째 대사도 기다림 ${Math.round(performance.now() - t0)}ms`);
    // 기다리는 중 hush → 바로 끝나고 말하지 않음
    slowAudio({ decodeMs: null, state: 'running' });
    initSound();
    t0 = performance.now();
    const q = say('hello');
    await sleep(30);
    hush();
    await q;
    ok(performance.now() - t0 < 150, `hush가 늦음 ${Math.round(performance.now() - t0)}ms`);
    eq(nova.querySelector('.bubble').textContent, '', 'hush 뒤 말풍선');
  } finally { realAudio(); _setTimeScale(1); hush(); nova.remove(); }
});

test('국자 설명은 지금 규칙(냄비를 한 번만 젓는다)과 같다', () => {
  eq([LINES['part.ladle'], PARTS.ladle.desc], ['국자입니다. 한 번만 저어도 냄비 요리가 완성됩니다.', '냄비를 한 번에 저어요']);
});
