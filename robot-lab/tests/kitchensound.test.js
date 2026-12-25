// 한 화면 주방의 소리: 믹서, 냄비, 오븐, 수수께끼 요리, 먹보 통, 천, 은쟁반 뚜껑, 재료 넣기, 갸웃 둘.
// OfflineAudioContext로 렌더해서 크기, 시작과 끝, 소리의 생김새, 겹쳤을 때, 노바가 말할 때를 잰다.
import { test, eq, ok } from './harness.js';
import { sfx, SFX_NAMES, setLoop, stopLoop, stopLoops, ambient, setMuted, _setContext, _setSprite, _state, _pageHidden, _duck } from '../sound.js';
import { CUES } from '../kitchenui.js';
import { unveil } from '../fx.js';
import { UNVEIL } from '../kitchendraw.js';
import { REGIONS } from '../regions.js';
import { STAGES, openAt } from '../dishes.js';

const SR = 44100;
const NEW = ['mixer', 'bubble', 'ding', 'poof', 'gulp', 'whisk', 'lid', 'put', 'short', 'no'];
const dB = v => 20 * Math.log10(v + 1e-9);

// 가상 시간이 렌더를 기다리는 동안 건너뛰지 않게 바쁘게 둔다(sound.test.js와 같다)
function hold(p) {
  let on = true;
  const ch = new MessageChannel();
  ch.port1.onmessage = () => { if (on) ch.port2.postMessage(0); };
  ch.port2.postMessage(0);
  return p.finally(() => { on = false; ch.port1.close(); });
}
let spriteP = null;
const sprite = () => spriteP || (spriteP = hold((async () => {
  const [seg, data] = await Promise.all([fetch('sfx.json').then(r => r.json()), fetch('sfx.mp3').then(r => r.arrayBuffer())]);
  return { seg, b: await new OfflineAudioContext(1, SR, SR).decodeAudioData(data) };
})()));
function done() { stopLoops(); ambient(null); _duck(false); _setSprite(null); _setContext(null); setMuted(false); _pageHidden(false); }

// events: [[시각, 함수]], frame: 1/30초마다 부르는 함수. 렌더한 소리 값을 돌려준다.
// 게임에서는 소리 길(버스)이 늘 켜져 있다. 막 만든 압축기는 짧은 소리의 앞을 6dB 넘게 줄여 실제보다 작게 재므로, 0.3초 먼저 켜 두고 그 뒤부터 잰다
const LEAD = 104 * 128;
async function scene(sec, events, frame) {
  const off = new OfflineAudioContext(1, Math.round(SR * sec) + LEAD, SR), at = new Map([[0, [() => { setLoop('hum', { gain: 0 }); stopLoop('hum'); }]]]);
  const add = (t, f) => { const k = (Math.round(t * SR / 128) * 128 + LEAD) / SR; at.set(k, [...(at.get(k) || []), f]); };   // 128개 묶음마다만 멈출 수 있다
  _duck(false); _setContext(off);
  if (frame) for (let i = 0; i < sec * 30 - 1; i++) add(i / 30, frame);
  for (const [t, f] of events) add(t, f);
  for (const [t, list] of at) off.suspend(t).then(() => { for (const f of list) f(); off.resume(); });
  return (await hold(off.startRendering())).getChannelData(0).subarray(LEAD);
}
const one = (name, sec = 3) => scene(sec, [[0, () => sfx(name)]]);

const cut = (d, a, z) => d.subarray(Math.max(0, Math.round(a * SR)), Math.min(d.length, Math.round(z * SR)));
const peak = (d, a = 0, z = d.length / SR) => cut(d, a, z).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const rms = (d, a = 0, z = d.length / SR) => { const c = cut(d, a, z); return Math.sqrt(c.reduce((s, v) => s + v * v, 0) / Math.max(1, c.length)); };
// 가장 큰 30ms의 크기
function loud(d) { let m = 0; for (let t = 0; t + 0.03 <= d.length / SR; t += 0.015) m = Math.max(m, rms(d, t, t + 0.03)); return m; }
// 빠른 푸리에 변환(제자리, 길이는 2의 거듭제곱)
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
    const w = -2 * Math.PI * k / len, c = Math.cos(w), q = Math.sin(w), x = i + k, y = x + len / 2;
    const r = re[y] * c - im[y] * q, m = re[y] * q + im[y] * c;
    re[y] = re[x] - r; im[y] = im[x] - m; re[x] += r; im[x] += m;
  }
}
// a~z초 소리에서 lo~hi Hz의 에너지 몫. 종소리처럼 가는 음도 놓치지 않게 모든 주파수를 더한다
function share(d, lo, hi, a, z) {
  const c = cut(d, a, z), N = 2 ** Math.ceil(Math.log2(c.length)), re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < c.length; i++) re[i] = c[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / c.length));
  fft(re, im);
  let inn = 0, all = 0;
  for (let i = 1; i < N / 2; i++) { const f = i * SR / N, e = re[i] ** 2 + im[i] ** 2; all += e; if (f >= lo && f < hi) inn += e; }
  return inn / all;
}
// 녹음 조각이 있을 때와 합성만일 때 둘 다
async function both(fn) {
  const { seg, b } = await sprite();
  try { for (const real of [true, false]) { _setSprite(real ? seg : null, real ? b : null); await fn(real ? '녹음' : '합성'); } } finally { done(); }
}

test('주방 소리: 이름이 모두 있음', () => eq(NEW.filter(n => !SFX_NAMES.includes(n)), []));

test('주방 소리: 크기가 알맞고(노바보다 작게), 시작과 끝에 뚝 소리가 없음', () => both(async how => {
  // 갸웃은 작게. 믹서는 길게 나므로 한가운데로
  const range = { put: [0.09, 0.22], short: [0.08, 0.18], no: [0.08, 0.18], bubble: [0.08, 0.2], mixer: [0.09, 0.2], whisk: [0.08, 0.2] };
  for (const n of NEW) {
    const d = await one(n), l = loud(d), pk = peak(d), who = `${n}(${how})`, [lo, hi] = range[n] || [0.1, 0.25];
    ok(l > lo && l < hi, `${who}: 크기 ${l.toFixed(3)}, 알맞은 크기 ${lo}~${hi}`);
    ok(pk < 0.8, `${who}: 꼭짓점 ${pk.toFixed(3)}`);
    let a = 0, z = d.length - 1;
    while (a < z && Math.abs(d[a]) < 1e-4) a++;
    while (z > a && Math.abs(d[z]) < 1e-4) z--;
    ok(peak(d, a / SR, (a + 4) / SR) < 0.03, `${who}: 시작이 뚝 ${peak(d, a / SR, (a + 4) / SR).toFixed(3)}`);   // 고요에서 네 샘플 만에 튀어 오르면 뚝
    ok(peak(d, z / SR - 0.004, z / SR) < 0.006, `${who}: 끝이 뚝 ${peak(d, z / SR - 0.004, z / SR).toFixed(4)}`);
    ok(z / SR < 2.6, `${who}: 꼬리가 김 ${(z / SR).toFixed(2)}초`);
  }
}));

test('믹서: 날이 돌기 시작해 1.5초 동안 고르게 윙, 끝나면 바로 조용함', () => both(async how => {
  const d = await one('mixer', 2.4), mid = rms(d, 0.4, 1.1);
  for (let t = 0.3; t < 1.15; t += 0.1) ok(Math.abs(dB(rms(d, t, t + 0.1)) - dB(mid)) < 5, `${how} ${t.toFixed(1)}초에 끊김`);
  ok(rms(d, 1.56, 1.75) < mid * 0.05, `${how}: 다 갈았는데 소리가 남`);
  ok(share(d, 300, 6000, 0.4, 1) > 0.4, `${how}: 작은 스피커에서 안 들림 ${share(d, 300, 6000, 0.4, 1)}`);
}));

test('냄비는 젓기마다 보글보글: 방울이 여러 번 솟고, 0.3초마다 저어도 뭉개지지 않음', () => both(async how => {
  const d = await one('bubble', 1.6);
  let n = 0;
  for (let t = 0.02, was = 0; t < 0.9; t += 0.015) { const v = rms(d, t, t + 0.015); if (v > was * 1.4 && v > 0.015) n++; was = v; }
  ok(n >= 5, `${how}: 방울 ${n}번`);
  ok(share(d, 150, 1500, 0, 0.8) > 0.6, `${how}: 둥근 소리가 아님 ${share(d, 150, 1500, 0, 0.8)}`);
  const s0 = _state();
  const three = await scene(2, [0, 0.3, 0.6].map(t => [t, () => sfx('bubble')]));
  eq(_state().played - s0.played, 3);
  ok(peak(three) < 0.8, `${how}: 겹친 꼭짓점 ${peak(three)}`);
}));

test('오븐은 땡 한 번: 맑고 높게 울리며 잦아듦', () => both(async how => {
  const d = await one('ding');
  ok(share(d, 1200, 10000, 0.05, 0.5) > 0.8, `${how}: 맑지 않음 ${share(d, 1200, 10000, 0.05, 0.5)}`);
  ok(rms(d, 0.02, 0.12) > rms(d, 0.4, 0.5) * 1.5 && rms(d, 0.4, 0.5) > rms(d, 1, 1.1) * 2 && rms(d, 0.4, 0.5) > 0.008, `${how}: 울림이 이상함`);
}));

test('수수께끼 펑: 바로 터지고 연기처럼 퍼짐. 낮은 쿵과 작은 스피커에서도 들리는 소리가 함께', () => both(async how => {
  const d = await one('poof');
  ok(rms(d, 0.01, 0.08) > rms(d, 0.35, 0.45) * 2, `${how}: 안 터짐`);
  ok(rms(d, 0.35, 0.45) > 0.004, `${how}: 연기가 없음`);
  ok(share(d, 40, 160, 0, 0.3) > 0.08 && share(d, 250, 3000, 0, 0.3) > 0.2, `${how}: 무게 ${share(d, 40, 160, 0, 0.3)} 들림 ${share(d, 250, 3000, 0, 0.3)}`);
}));

test('먹보 통: 음식이 들어가는 0.34초에 꿀꺽, 배가 부른 뒤에 낮은 트림', () => both(async how => {
  const d = await one('gulp');
  const swallow = rms(d, 0.34, 0.6), gap = rms(d, 0.66, 0.74), burp = rms(d, 0.8, 1.1);
  ok(swallow > rms(d, 0, 0.3) * 1.5, `${how}: 꿀꺽이 일찍 남`);
  ok(burp > gap * 2, `${how}: 꿀꺽과 트림이 안 나뉨 ${gap} ${burp}`);
  ok(share(d, 60, 1200, 0.8, 1.1) > 0.7, `${how}: 트림이 낮지 않음 ${share(d, 60, 1200, 0.8, 1.1)}`);
}));

test('천 다섯 장이 0.16초마다 걷혀도 하나도 빠지지 않고 넘치지 않음', () => both(async how => {
  const s0 = _state();
  const d = await scene(2, [0, 1, 2, 3, 4].map(i => [i * 0.16, () => sfx('whisk')]));
  eq(_state().played - s0.played, 5, how);
  eq(_state().dropped - s0.dropped, 0, how);
  ok(peak(d) < 0.8, `${how}: 꼭짓점 ${peak(d)}`);
}));

test('은쟁반 뚜껑: 달그락거리다 0.4초에 열리며 맑고 묵직하게 울림', () => both(async how => {
  const d = await one('lid');
  ok(rms(d, 0, 0.12) > 0.005, `${how}: 달그락이 없음`);
  ok(rms(d, 0.4, 0.5) > rms(d, 0, 0.36) * 1.8, `${how}: 열리는 순간이 약함`);
  ok(rms(d, 0.9, 1) > 0.006, `${how}: 울림이 짧음 ${rms(d, 0.9, 1)}`);
  ok(share(d, 150, 700, 0.4, 0.6) > 0.1, `${how}: 묵직하지 않음 ${share(d, 150, 700, 0.4, 0.6)}`);
  ok(share(d, 900, 8000, 0.5, 1) > 0.5, `${how}: 맑지 않음 ${share(d, 900, 8000, 0.5, 1)}`);
}));

test('갸웃 둘은 혼내지 않음: 짧고, 삐 소리처럼 날카롭지 않고, 기쁜 소리보다 작게', () => both(async how => {
  const glad = loud(await one('yum', 2));
  for (const n of ['short', 'no']) {
    const d = await one(n, 1.5);
    ok(loud(d) < glad, `${how} ${n}: 기쁜 소리보다 큼 ${loud(d)} ${glad}`);
    ok(share(d, 150, 1500, 0, 0.5) > 0.8, `${how} ${n}: 날카로움 ${share(d, 150, 1500, 0, 0.5)}`);
    ok(rms(d, 0.75, 1) < 0.002, `${how} ${n}: 김`);
  }
}));

test('지글지글 고리: 부르는 동안만 나고, 멈추면 뚝 소리 없이 0.3초 안에 조용함', () => both(async how => {
  let on = true;
  const d = await scene(1.5, [[0.8, () => { on = false; stopLoop('sizzle'); eq(_state().loops, []); }]], () => { if (on) setLoop('sizzle', { gain: 1 }); });
  ok(rms(d, 0.4, 0.8) > 0.01, `${how}: 안 지글거림`);
  ok(rms(d, 1.1, 1.5) < 0.0005, `${how}: 멈췄는데 남 ${rms(d, 1.1, 1.5)}`);
  // 뚝 끊지 않고 0.12초쯤에 걸쳐 줄인다: 멈춘 바로 뒤에는 아직 남아 있고 점점 작아진다
  const [was, soon, later] = [rms(d, 0.6, 0.79), rms(d, 0.81, 0.83), rms(d, 0.88, 0.92)];
  ok(soon > was * 0.35 && later > 0 && later < was * 0.3, `${how}: 멈출 때 뚝 ${[was, soon, later].map(v => v.toFixed(4))}`);
}));

test('주방이 가장 시끄러울 때: 배경 + 지글지글 + 바퀴 + 믹서 + 냄비 + 땡 + 펑이 겹쳐도 꼭짓점 < 0.95', () => both(async how => {
  const p = { gain: 1, rate: 1.25, soft: false };
  const d = await scene(2.4, [[0.3, 'mixer'], [0.45, 'bubble'], [0.6, 'ding'], [0.62, 'poof'], [0.7, 'lid'], [0.75, 'whisk'], [0.8, 'gulp']].map(([t, n]) => [t, () => sfx(n)]),
    () => { ambient('kitchen'); setLoop('sizzle', p); setLoop('wheel', p); });
  ok(peak(d) > 0.1 && peak(d) < 0.95, `${how}: ${peak(d).toFixed(3)}`);
}));

test('노바가 말하는 동안에는 주방 소리가 모두 뚜렷이 작아져 말(약 -10dB)을 덮지 않음', () => both(async how => {
  for (const n of [...NEW, 'sizzle고리']) {
    const run = async talk => {
      const d = await (n === 'sizzle고리' ? scene(1.5, [[0, () => _duck(talk)]], () => setLoop('sizzle', { gain: 1 })) : scene(2.4, [[0, () => _duck(talk)], [0.4, () => sfx(n)]]));
      stopLoops(); _duck(false);
      return loud(d);
    };
    const free = await run(false), under = await run(true);
    ok(under < free * 0.65 && dB(under) < -18, `${how} ${n}: ${dB(free).toFixed(1)} → ${dB(under).toFixed(1)}dB`);
  }
}));

// 3·7·12명째: 노바가 말하기 전에 큰 소리가 지나가고, 말하는 동안에는 모두 말보다 12dB 넘게 작다
test('은쟁반: 뚜껑은 노바가 말하기 전에 크게 울리고, 말이 시작되면 남은 울림이 말을 덮지 않음', () => both(async how => {
  const [lid, gift, talk] = [CUES.lid, CUES.gift, CUES.talk].map(v => v / 1000);
  const d = await scene(4, [[lid, () => sfx('lid')], [gift, () => sfx('newpart')], [talk, () => _duck(true)]], () => ambient('kitchen'));
  ok(dB(loud(cut(d, lid + 0.38, talk))) > -16, `${how}: 뚜껑이 작음 ${dB(loud(cut(d, lid + 0.38, talk))).toFixed(1)}dB`);
  ok(dB(loud(cut(d, talk + 0.15, 4))) < -22, `${how}: 말하는 동안 ${dB(loud(cut(d, talk + 0.15, 4))).toFixed(1)}dB`);
}));

test('믹서는 소리를 끄거나 화면을 가리면 바로 멈춘다', () => both(async how => {
  const plain = rms(await one('mixer', 1.4), 0.6, 1.3);
  ok(plain > 0.005, `${how}: 믹서가 안 남`);
  for (const [name, stop, back] of [['소리 끄기', () => setMuted(true), () => setMuted(false)], ['화면 가림', () => _pageHidden(true), () => _pageHidden(false)]]) {
    const d = await scene(1.4, [[0, () => sfx('mixer')], [0.3, stop]]);
    ok(rms(d, 0.6, 1.3) < plain * 0.1, `${how} ${name}: 계속 남 ${rms(d, 0.6, 1.3).toFixed(4)}`);
    back();
  }
}));

test('천 걷기: 새 메뉴 말은 마지막 천이 걷힌 다음이고, 그 뒤에 요리를 시작해도 말을 덮지 않음', () => both(async how => {
  const of = kind => REGIONS.kitchen.stations.filter(o => o.kind === kind), k = { bins: of('bin'), devices: of('device') };
  let was = 0;
  for (const { at } of STAGES) {
    const a = openAt(was), b = openAt(at), list = unveil({ kitchen: k }, { foods: b.foods.filter(f => !a.foods.includes(f)), tools: b.tools.filter(f => !a.tools.includes(f)) });
    was = at;
    ok(CUES.cloth / 1000 >= UNVEIL, '천이 다 날아가기 전에 말함');
    const talk = list.at(-1).delay + CUES.cloth / 1000;   // app.js uncover
    const d = await scene(talk + 2.2, [...list.map(o => [o.delay, () => sfx('whisk')]), [talk, () => _duck(true)], [talk + 0.3, () => sfx('mixer')], [talk + 0.6, () => sfx('put')], [talk + 0.9, () => sfx('ding')]],
      () => { ambient('kitchen'); setLoop('sizzle', { gain: 1 }); });
    ok(dB(loud(cut(d, 0, talk))) > -18, `${how} ${at}명째: 천이 작음`);
    ok(dB(loud(cut(d, talk + 0.15, talk + 2.2))) < -18, `${how} ${at}명째: 말하는 동안 ${dB(loud(cut(d, talk + 0.15, talk + 2.2))).toFixed(1)}dB`);
  }
}));
