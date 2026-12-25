// 효과음 테스트: 녹음 묶음(sfx.mp3 + sfx.json), 소리마다 실제로 소리가 나는지(OfflineAudioContext로 렌더),
// 녹음이 없을 때 합성으로 나는지, 같은 소리 겹침 막기, 고리 소리 켜고 끄기, 목소리 동안 줄이기.
import { test, eq, ok } from './harness.js';
import {
  sfx, SFX_NAMES, SAMPLE_FAMILIES, LOOP_NAMES, setLoop, stopLoops, ambient, setMuted, playVoice, stopVoice,
  _setContext, _setSprite, _setVoice, _reset, _state, _pageHidden, _duck,
} from '../sound.js';
import { moveLoop, eventSound, sizzleLoop, startWorld } from '../world.js';
import { createPlay } from '../play.js';
import { REGIONS } from '../regions.js';
import { loadPartImages } from '../robotview.js';
import { fresh } from '../storage.js';

const SR = 44100;
// 헤드리스 테스트는 가상 시간이라, 다른 스레드 일(디코딩·렌더)을 기다리는 동안 아무 할 일이 없으면 시간이 끝까지 건너뛴다.
// 기다리는 동안 메시지를 주고받아 바쁘게 둔다(가상 시간은 흐르지 않는다)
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
  const bytes = data.byteLength;
  const b = await new OfflineAudioContext(1, SR, SR).decodeAudioData(data);
  return { seg, b, bytes };
})()));

// 렌더한 소리의 크기: [꼭짓점, RMS]
function level(buf, from = 0, to = buf.duration) {
  const d = buf.getChannelData(0), a = Math.floor(from * buf.sampleRate), z = Math.min(d.length, Math.floor(to * buf.sampleRate));
  let pk = 0, s = 0;
  for (let i = a; i < z; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; s += v * v; }
  return [pk, Math.sqrt(s / Math.max(1, z - a))];
}
// 가장 큰 30ms 구간의 RMS(짧은 효과음이 얼마나 크게 들리나)
function loud(buf) {
  const d = buf.getChannelData(0), w = Math.round(0.03 * buf.sampleRate);
  let best = 0;
  for (let a = 0; a + w <= d.length; a += w >> 1) {
    let s = 0;
    for (let i = a; i < a + w; i++) s += d[i] * d[i];
    best = Math.max(best, Math.sqrt(s / w));
  }
  return best;
}
// 소리 하나를 새 오프라인 소리판에 내고 렌더한다
async function render(name, o, sec = 2.2) {
  const off = new OfflineAudioContext(1, Math.round(SR * sec), SR);
  _setContext(off);
  sfx(name, o);
  return hold(off.startRendering());
}
function done() { _setContext(null); setMuted(false); _pageHidden(false); }

test('효과음 묶음: 600KB 이하, 모든 묶음에 구간이 있고, 디코딩하면 맞춤 표시를 찾음', async () => {
  const { seg, b, bytes } = await sprite();
  ok(bytes <= 600 * 1024, `sfx.mp3가 너무 큼 ${bytes}`);
  ok(Number.isFinite(seg._sync), '_sync가 없음');
  for (const f of SAMPLE_FAMILIES) {
    ok(Array.isArray(seg[f]) && seg[f].length >= 1, `${f} 구간이 없음`);
    for (const [st, d] of seg[f]) ok(st >= 0 && d > 0 && st + d <= b.duration, `${f} 구간이 소리 밖 ${st}+${d} > ${b.duration}`);
  }
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    _setSprite(seg, b);
    const s = _state();
    ok(s.sprite, '녹음이 안 붙음');
    eq(SAMPLE_FAMILIES.filter(f => !s.families.includes(f)), [], '빠진 묶음');
    ok(Math.abs(s.shift) < 0.06, `맞춤 어긋남이 너무 큼 ${s.shift}`);
  } finally { _setSprite(null); done(); }
});

test('녹음이 있으면 효과음마다 실제로 소리가 나고, 리미터 덕에 꼭짓점이 1을 넘지 않음', async () => {
  const { seg, b } = await sprite();
  try {
    for (const n of SFX_NAMES) {
      const off = new OfflineAudioContext(1, Math.round(SR * 2.2), SR);
      _setContext(off);
      _setSprite(seg, b);
      sfx(n, { slot: 'right', body: 'core' });
      const out = await hold(off.startRendering()), [pk] = level(out), l = loud(out);
      ok(l > 0.02, `${n}: 소리가 안 남 ${l}`);
      ok(pk < 1, `${n}: 꼭짓점 ${pk}`);
    }
  } finally { _setSprite(null); done(); }
});

test('녹음이 없거나 깨져도 모든 효과음이 합성으로 남(조용하지 않음)', async () => {
  try {
    for (const bad of [null, { clunk: 'x', _sync: 'y' }]) {
      _setSprite(bad, null);
      for (const n of SFX_NAMES) {
        const out = await render(n, { slot: 'move', body: 'tough' }), l = loud(out), [pk] = level(out);
        ok(l > 0.02, `${n}: 합성 소리가 안 남 ${l}`);
        ok(pk < 1, `${n}: 합성 꼭짓점 ${pk}`);
      }
    }
  } finally { done(); }
});

test('고리 이음새: 고리 끝→처음으로 넘어갈 때 튀는 소리가 몸통 소리 수준(딸깍 없음)', async () => {
  const { seg, b } = await sprite();
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    _setSprite(seg, b);
    const sh = _state().shift, d = b.getChannelData(0), sr = b.sampleRate;
    const at = t => { const x = t * sr, i = Math.floor(x), f = x - i; return d[i] * (1 - f) + d[i + 1] * f; };   // 브라우저처럼 선형 보간
    for (const f of ['thrust', 'motor', 'engine']) {
      const [st, len] = seg[f][0], a = st + sh, z = a + len;
      // 몸통 안에서 이웃 샘플끼리의 차이(99.9번째 백분위)
      const steps = [];
      for (let i = Math.ceil(a * sr); i < Math.floor(z * sr) - 1; i++) steps.push(Math.abs(d[i + 1] - d[i]));
      steps.sort((p, q) => p - q);
      const p999 = steps[Math.floor(steps.length * 0.999)];
      // 고리 끝 바로 앞 샘플 → 고리 처음
      const wrap = Math.abs(at(a) - at(z - 1 / sr));
      ok(wrap <= 2 * p999, `${f}: 이음새 ${wrap.toFixed(4)} > 몸통 ${p999.toFixed(4)}×2`);
      // 고리 바깥 양쪽도 조용한 틈이 아니라 이어지는 소리여야 한다(몇 샘플 어긋나도 괜찮게)
      ok(level({ getChannelData: () => d, sampleRate: sr, duration: b.duration }, a - 0.05, a)[1] > 0.01, `${f}: 고리 앞이 비어 있음`);
      ok(level({ getChannelData: () => d, sampleRate: sr, duration: b.duration }, z, z + 0.05)[1] > 0.01, `${f}: 고리 뒤가 비어 있음`);
    }
  } finally { _setSprite(null); done(); }
});

test('맞춤 표시: ±0.06초 안에서만 찾고, 없으면 어긋남 0(다음 소리를 표시로 착각하지 않음)', () => {
  const mk = at => {
    const b = new OfflineAudioContext(1, SR, SR).createBuffer(1, SR, SR);
    b.getChannelData(0)[Math.round(at * SR)] = 0.8;
    return b;
  };
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    _setSprite({ _sync: 0.05, x: [[0.3, 0.1]] }, mk(0.075));
    ok(Math.abs(_state().shift - 0.025) < 1e-4, `어긋남 ${_state().shift}`);
    _setSprite({ _sync: 0.05, x: [[0.3, 0.1]] }, mk(0.154));   // 표시가 없어지고 0.154초에 첫 소리
    eq(_state().shift, 0);
  } finally { _setSprite(null); done(); }
});

test('크기 맞춤은 그 소리가 녹음을 실제로 썼는지로 고름(묶음 하나가 빠져도 합성 크기 그대로)', async () => {
  const { seg, b } = await sprite();
  try {
    for (const [n, fams] of [['laser', ['laser']], ['ui', ['click']], ['claw', ['clack']]]) {
      const S = { ...seg };
      for (const f of fams) delete S[f];
      _setSprite(S, b);
      const part = loud(await render(n));
      _setSprite(null);
      const syn = loud(await render(n));
      const diff = 20 * Math.log10(part / syn);
      ok(Math.abs(diff) < 4, `${n}: 묶음이 빠졌을 때 합성보다 ${diff.toFixed(1)}dB 다름`);
    }
  } finally { _setSprite(null); done(); }
});

test('여유 높이: 가장 무거운 철컥 3번(0.08초 간격) + 바퀴 모터 + 바람이 겹쳐도 꼭짓점 < 0.95', async () => {
  const { seg, b } = await sprite();
  const peaks = [];
  try {
    for (const withSprite of [true, false]) {
      for (let k = 0; k < 3; k++) {   // 무작위 조각·음높이가 바뀌니 여러 번
        const off = new OfflineAudioContext(1, SR * 2, SR);
        _setContext(off);
        if (withSprite) _setSprite(seg, b); else _setSprite(null);
        const p = { gain: 1, rate: 1.25, soft: false };
        for (let i = 0; i < 45; i++) off.suspend(i / 30).then(() => { setLoop('wheel', p); ambient('mars'); off.resume(); });
        for (const t of [0.4, 0.48, 0.56]) off.suspend(t).then(() => { sfx('snap', { slot: 'body', body: 'tough' }); off.resume(); });
        const out = await hold(off.startRendering()), [pk] = level(out);
        peaks.push(pk);
        stopLoops(); ambient(null);
      }
    }
    const worst = Math.max(...peaks);
    ok(worst < 0.95, `겹친 꼭짓점 ${worst.toFixed(3)} (${(20 * Math.log10(worst)).toFixed(2)}dBFS) 모두: ${peaks.map(v => v.toFixed(3)).join(' ')}`);
  } finally { _setSprite(null); done(); }
});

test('철컥(snap): 튼튼한 몸통은 낮게, 가벼운 몸통은 높게', async () => {
  const { seg, b } = await sprite();
  const rnd = Math.random;
  Math.random = () => 0.5;   // 같은 조각·같은 음높이로 비교
  // 소리의 무게 중심 주파수(영교차 수로 어림)
  const zc = buf => { const d = buf.getChannelData(0); let n = 0; for (let i = 1; i < 0.3 * SR; i++) if ((d[i - 1] < 0) !== (d[i] < 0)) n++; return n; };
  try {
    const z = {};
    for (const body of ['tough', 'core', 'light']) {
      const off = new OfflineAudioContext(1, SR, SR);
      _setContext(off); _setSprite(seg, b);
      sfx('snap', { slot: 'move', body });
      z[body] = zc(await hold(off.startRendering()));
    }
    ok(z.tough < z.core && z.core < z.light, `무게 순서가 틀림 ${JSON.stringify(z)}`);
  } finally { Math.random = rnd; _setSprite(null); done(); }
});

test('겹침 막기: 같은 소리는 0.06초에 한 번, 한꺼번에 8개까지', async () => {
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    let s0 = _state();
    sfx('bump'); sfx('bump'); sfx('bump');
    let s = _state();
    eq(s.played - s0.played, 1, '같은 소리가 겹쳐 남');
    eq(s.dropped - s0.dropped, 2);
    _setContext(new OfflineAudioContext(1, SR, SR));
    s0 = _state();
    for (const n of SFX_NAMES.slice(0, 12)) sfx(n);
    s = _state();
    eq(s.played - s0.played, 8, '8개보다 많이 남');
  } finally { done(); }
});

test('고리 소리: 소리 끄기·화면 숨김에 멈추고, 다시 부르면 이어서 남. 배경 소리도 같음', async () => {
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    for (const n of LOOP_NAMES) setLoop(n, { gain: 1, rate: 0.5 });
    eq(_state().loops, LOOP_NAMES, '고리가 다 안 켜짐');
    ambient('mars');
    eq(_state().ambient, 'mars');
    setMuted(true);
    eq(_state().loops, [], '소리 끄기에 고리가 안 멈춤');
    eq(_state().ambient, null, '소리 끄기에 바람이 안 멈춤');
    setLoop('wheel', { gain: 1, rate: 1 });
    eq(_state().loops, [], '소리를 껐는데 고리가 켜짐');
    setMuted(false);
    eq(_state().ambient, 'mars', '소리를 켜도 바람이 안 돌아옴');
    setLoop('wheel', { gain: 1, rate: 1 });
    eq(_state().loops, ['wheel']);
    _pageHidden(true);
    eq(_state().loops, [], '화면이 숨었는데 고리가 남');
    eq(_state().ambient, null, '화면이 숨었는데 바람이 남');
    setLoop('wheel', { gain: 1, rate: 1 });
    eq(_state().loops, [], '숨은 화면에서 고리가 켜짐');
    _pageHidden(false);
    eq(_state().ambient, 'mars', '돌아와도 바람이 안 남');
    setLoop('wheel', { gain: 1, rate: 1 });
    eq(_state().loops, ['wheel']);
    stopLoops(); ambient(null);
    eq(_state().loops, []); eq(_state().ambient, null);
  } finally { done(); }
});

test('고리 소리: 빠르기 따라 나고, 멈추면 0.12초쯤에 걸쳐 조용해짐(녹음 없이도)', async () => {
  for (const withSprite of [true, false]) {
    const { seg, b } = await sprite();
    try {
      const off = new OfflineAudioContext(1, SR * 1.2, SR);
      _setContext(off);
      if (withSprite) _setSprite(seg, b); else _setSprite(null);
      const p = { gain: 1, rate: 1, soft: false };
      // 1/30초마다 값을 주다가 0.5초에 멈춘다
      for (let i = 0; i < 15; i++) off.suspend(i / 30).then(() => { setLoop('wheel', p); off.resume(); });
      off.suspend(0.5).then(() => { stopLoops(); off.resume(); });
      const out = await hold(off.startRendering());
      const [, on] = level(out, 0.25, 0.5), [, quiet] = level(out, 0.9, 1.2);
      ok(on > 0.01, `바퀴 소리가 작음 ${on} (녹음 ${withSprite})`);
      ok(quiet < on * 0.02, `멈췄는데 소리가 남 ${quiet} (녹음 ${withSprite})`);
    } finally { _setSprite(null); done(); }
  }
});

test('목소리가 나오는 동안 효과음을 줄이고(-8dB), 끝나면 되돌림', async () => {
  const ac = new AudioContext();
  try {
    _setContext(ac);
    if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 300))]);
    ok(ac.state === 'running', `소리판이 안 켜짐(${ac.state}): 이 테스트는 소리가 실제로 돌아야 검사할 수 있음`);
    sfx('ui');   // 효과음 길(버스)을 만든다
    const g = _state().duckGain;
    ok(g, '줄이기 노드가 없음');
    const calls = [];
    g.setTargetAtTime = (v, t, k) => { calls.push(v); return g; };
    _setVoice({ hello: [0, 0.1] }, ac.createBuffer(1, SR, SR));
    const p = playVoice('hello');
    ok(_state().ducked, '말하는 동안 안 줄임');
    eq(calls[0], 0.4);
    await p;
    ok(!_state().ducked, '말이 끝났는데 계속 줄임');
    eq(calls[calls.length - 1], 1);
    // 중간에 끊어도 되돌린다
    playVoice('hello');
    stopVoice();
    ok(!_state().ducked);
  } finally { _reset(); done(); ac.close(); }
});

test('물속 스크루는 물속 소리, 땅 위는 부르르륵', () => {
  const lp = {};
  eq(moveLoop('screw', 1, 0, '.', lp, 'water'), 'screwWater');
  ok(lp.gain > 0.3 && lp.rate <= 1.25);
  moveLoop('screw', 3.2, 0, '.', lp, 'water');   // 물속 최고 빠르기(2칸/초 × 1.6)
  eq([lp.gain, lp.rate], [1, 1]);
  eq(moveLoop('screw', 0.5, 0, '.', lp, 'land'), 'screw');
  eq(moveLoop('screw', 0.5, 0, '.', lp), 'screw');
  eq(moveLoop('tread', 1, 0, '.', lp, 'water'), 'tread');
});

test('수정 음(chime의 note): 음 번호마다 높이가 다르고 0.9초 안에 잦아듦. note가 없으면 예전 띠링', async () => {
  const zc = buf => { const d = buf.getChannelData(0); let n = 0; for (let i = Math.floor(0.05 * SR) + 1; i < 0.3 * SR; i++) if ((d[i - 1] < 0) !== (d[i] < 0)) n++; return n; };
  try {
    let last = 0;
    for (let note = 0; note < 6; note++) {
      const out = await render('chime', { note }), z = zc(out), [pk] = level(out);
      ok(z > last * 1.05, `${note}번 음이 안 높아짐 ${last} → ${z}`);
      last = z;
      ok(pk < 0.6 && loud(out) > 0.05, `${note}번 크기 ${pk}`);
      ok(level(out, 1.2, 2.2)[0] < 0.01, `${note}번 꼬리가 김`);
    }
    ok(zc(await render('chime', { note: -1 })) < zc(await render('chime', { note: 0 })) * 0.7, '큰 수정이 안 낮음');
    eq(eventSound({ type: 'toy', kind: 'crystal' }), 'chime');
    eq(eventSound({ type: 'toy', kind: 'drone' }), 'drone');
    eq(eventSound({ type: 'toy', kind: 'charger' }), 'charge');
  } finally { done(); }
});

test('심해 배경 소리와 새 효과음', async () => {
  try {
    for (const n of ['shutter', 'page', 'whale']) ok(SFX_NAMES.includes(n), `${n} 없음`);
    _setContext(new OfflineAudioContext(1, SR, SR));
    ambient('sea');
    eq(_state().ambient, 'sea');
    const s0 = _state();
    for (const n of ['shutter', 'page', 'whale']) sfx(n);
    eq(_state().played - s0.played, 3);
    ambient(null);
    eq(_state().ambient, null);
  } finally { done(); }
});

test('심해 배경: 매 프레임 불러 주면 4~9초마다 보글거리고, 꼭짓점은 작게', async () => {
  try {
    const peak = async frames => {
      const off = new OfflineAudioContext(1, SR * 12, SR);
      _setContext(off);
      ambient('sea');
      if (frames) for (let i = 1; i < 120; i++) off.suspend(i / 10).then(() => { ambient('sea'); off.resume(); });
      const out = await hold(off.startRendering());
      ambient(null);
      return level(out, 3, 12)[0];
    };
    const quiet = await peak(false), bubbly = await peak(true);
    ok(bubbly > quiet * 1.3, `보글거림이 안 남 ${quiet} → ${bubbly}`);
    ok(bubbly < 0.3, `배경이 너무 큼 ${bubbly}`);
  } finally { done(); }
});

test('심해 겹침: 배경 + 스크루 + 고래 + 찰칵이 겹쳐도 꼭짓점 < 1', async () => {
  const { seg, b } = await sprite(), p = { gain: 1, rate: 1.25, soft: false }, peaks = [];
  try {
    for (const withSprite of [true, false]) {
      const off = new OfflineAudioContext(1, SR * 5, SR);
      _setContext(off);
      if (withSprite) _setSprite(seg, b); else _setSprite(null);
      for (let i = 0; i < 48; i++) off.suspend(i / 10).then(() => { ambient('sea'); setLoop('screwWater', p); off.resume(); });
      for (const [t, n] of [[1.05, 'whale'], [1.75, 'shutter'], [2.15, 'shutter'], [2.45, 'shutter']]) off.suspend(t).then(() => { sfx(n); off.resume(); });
      const [pk] = level(await hold(off.startRendering()));
      peaks.push(pk);
      stopLoops(); ambient(null);
    }
    ok(Math.min(...peaks) > 0.1 && Math.max(...peaks) < 1, `겹친 꼭짓점 ${peaks.map(v => v.toFixed(3))}`);
  } finally { _setSprite(null); done(); }
});

test('ambient(null) 뒤에는 막 시작한 거품까지 멈춘다', async () => {
  const rnd = Math.random;
  Math.random = () => 0;   // 첫 거품은 꼭 4초 뒤
  try {
    const tail = async stop => {
      const off = new OfflineAudioContext(1, SR * 10, SR);
      _setContext(off);
      ambient('sea');
      for (let i = 1; i < 98; i++) off.suspend(i / 10).then(() => { ambient(stop && i > 41 ? null : 'sea'); off.resume(); });   // 4.1초: 거품 시작 직후
      const out = await hold(off.startRendering());
      ambient(null);
      return level(out, 4.5, 10)[0];
    };
    const on = await tail(false), quiet = await tail(true);
    ok(on > 0.02 && quiet < 0.002, `켜 둠 ${on}, 끔 ${quiet}`);
  } finally { Math.random = rnd; done(); }
});

// ---------- 로봇 식당 ----------
const KITCHEN_SFX = ['flip', 'plate', 'doorbell', 'yum'];   // 기구 소리는 kitchensound.test.js

test('식당 배경 소리와 새 효과음', async () => {
  try {
    for (const n of KITCHEN_SFX) ok(SFX_NAMES.includes(n), `${n} 없음`);
    ok(LOOP_NAMES.includes('sizzle'), '지글지글 고리 없음');
    _setContext(new OfflineAudioContext(1, SR, SR));
    ambient('kitchen');
    eq(_state().ambient, 'kitchen');
    const s0 = _state();
    for (const n of KITCHEN_SFX) sfx(n);
    eq(_state().played - s0.played, KITCHEN_SFX.length);
    ambient(null);
    for (const n of KITCHEN_SFX) {
      const out = await render(n), l = loud(out), [pk] = level(out);
      ok(l > 0.05 && l < 0.3, `${n}: 크기 ${l.toFixed(3)}`);
      ok(pk < 0.8, `${n}: 꼭짓점 ${pk.toFixed(3)}`);
    }
  } finally { done(); }
});

test('식당 배경: 환풍기가 들리고 4~10초마다 달그락, 꼭짓점은 작게', async () => {
  const rnd = Math.random;
  try {
    const run = async frames => {
      const off = new OfflineAudioContext(1, SR * 14, SR);
      _setContext(off);
      ambient('kitchen');
      if (frames) for (let i = 1; i < 140; i++) off.suspend(i / 10).then(() => { ambient('kitchen'); off.resume(); });
      const out = await hold(off.startRendering());
      ambient(null);
      return out;
    };
    const fan = await run(false), busy = await run(true);
    ok(level(fan, 3, 14)[1] > 0.005, `환풍기가 안 들림 ${level(fan, 3, 14)[1]}`);
    ok(level(busy, 3, 14)[0] > level(fan, 3, 14)[0] * 1.3, `달그락이 안 남 ${level(fan, 3, 14)[0]} → ${level(busy, 3, 14)[0]}`);
    ok(level(busy, 3, 14)[0] < 0.3, `배경이 너무 큼 ${level(busy, 3, 14)[0]}`);
  } finally { Math.random = rnd; done(); }
});

test('식당 효과음 연결: 이벤트 → 소리 이름', () => {
  eq(['put', 'flip', 'stir', 'mystery', 'short', 'no', 'gulp', 'plated', 'guest', 'dish', 'take', 'putback', 'swap', 'refuse', 'serve'].map(type => eventSound({ type })),
    ['put', 'flip', 'bubble', 'poof', 'short', 'no', 'gulp', 'plate', 'doorbell', 'yum', 'pickup', 'clack', 'clack', 'bump', null]);
  // 조리 시작은 기구마다 다르고, 다 되면 오븐만 땡
  eq(['pan', 'mixer', 'pot', 'oven'].map(tool => eventSound({ type: 'cook', tool })), ['sizzle', 'mixer', 'bubble', 'clack']);
  eq(['dish-strawberry', 'dish-berrymilk', 'dish-ramen', 'dish-pizza'].map(dish => eventSound({ type: 'ready', dish })), ['chime', 'chime', 'chime', 'ding']);
  eq(eventSound({ type: 'open', foods: ['egg'], tools: [], dishes: [] }), null, '천은 한 장씩 따로 낸다');
  for (const o of REGIONS.kitchen.toys) ok(SFX_NAMES.includes(eventSound({ type: 'toy', kind: o.kind })), o.kind);
});

test('지글지글: 익는 팬만, 가까울수록 크게. 식당이 아니면 없음', () => {
  const lp = {}, at = (state, x = 5, tool = 'pan') => ({ tool, x, y: 5, state });
  eq(sizzleLoop(undefined, 5, 5, lp), null);
  eq(sizzleLoop([at('idle'), at('flip'), at('done'), at('cook', 5, 'oven'), at('cook', 5, 'mixer')], 5.5, 6.5, lp), null);
  eq(sizzleLoop([at('cook')], 5.5, 6.5, lp), 'sizzle');
  const near = lp.gain;
  ok(near > 0.9 && near <= 1, `옆 칸 ${near}`);
  eq(sizzleLoop([at('cook')], 5.5, 9.5, lp), 'sizzle');
  ok(lp.gain > 0 && lp.gain < near * 0.6, `4칸 ${lp.gain}`);
  eq(sizzleLoop([at('cook')], 5.5, 25.5, lp), null, '아주 멀면 끔');
  sizzleLoop([at('cook', 20), at('cook', 5)], 5.5, 6.5, lp);
  eq(lp.gain, near, '가장 가까운 팬');
});

test('지글지글 고리: 소리가 나고 너무 크지 않음', async () => {
  try {
    const off = new OfflineAudioContext(1, SR * 2, SR);
    _setContext(off);
    for (let i = 0; i < 60; i++) off.suspend(i / 30).then(() => { setLoop('sizzle', { gain: 1 }); off.resume(); });
    const [pk, rms] = level(await hold(off.startRendering()), 0.5, 2);
    stopLoops();
    ok(rms > 0.012 && rms < 0.09, `크기 ${rms.toFixed(4)}`);
    ok(pk < 0.5, `꼭짓점 ${pk.toFixed(3)}`);
  } finally { done(); }
});

// 화성 지도를 빌려 식당 상태(state.kitchen, state.go)만 얹고 프레임을 손으로 넘긴다
async function miniWorld(hooks = {}, region = REGIONS.mars) {
  const images = await loadPartImages();
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;left:-5000px;top:0;width:700px;height:500px';
  const canvas = document.createElement('canvas');
  root.append(canvas); document.body.append(root);
  const state = createPlay(region, { body: 'core', move: 'wheel', left: 'claw', right: null }, fresh());
  let cb = null, ts = 1000;
  const h = startWorld(canvas, state, images, { ...hooks, nextFrame: f => { cb = f; } });
  return {
    state, h,
    step(n = 1) { for (let i = 0; i < n; i++) { const f = cb; cb = null; ts += 1000 / 60; if (f) f(ts); } },
    end() { h.stop(); root.remove(); },
  };
}

test('식당 화면: 지글지글은 굽는 동안만, 도감을 열면 멈춤', async () => {
  let w = null;
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    w = await miniWorld();
    w.step(3);
    ok(!_state().loops.includes('sizzle'), '식당이 아닌데 지글지글');
    w.state.kitchen = { devices: [{ tool: 'pan', x: Math.floor(w.state.x), y: Math.floor(w.state.y) - 1, state: 'cook' }] };
    w.step(2);
    ok(_state().loops.includes('sizzle'), '굽는데 조용함');
    w.h.pause(true); w.step(2);
    ok(!_state().loops.includes('sizzle'), '도감을 열어도 지글지글');
    w.h.pause(false); w.step(2);
    ok(_state().loops.includes('sizzle'), '돌아와도 조용함');
    w.state.kitchen.devices[0].state = 'flip';
    w.step(2);
    ok(!_state().loops.includes('sizzle'), '다 구웠는데 지글지글');
  } finally { if (w) w.end(); done(); }
});

test('식당 화면: 새 음식·다시 들려주는 음식은 yum에 chime을 더함', async () => {
  let w = null;
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    w = await miniWorld();
    const played = more => {
      _setContext(new OfflineAudioContext(1, SR, SR));   // 겹침 막기 기록을 비운다
      const s = _state().played;
      w.h.fire([{ type: 'dish', dish: 'dish-kimchi', ...more }]);
      return _state().played - s;
    };
    eq([played({}), played({ first: true }), played({ again: true })], [1, 2, 2]);
  } finally { if (w) w.end(); done(); }
});

test('천 걷기: 천 한 장마다 휙 한 번씩 왼쪽부터 차례로, 떠나면 남은 소리는 나지 않음', async () => {
  const out = [], w = await miniWorld({ sfx: n => out.push(n) }, REGIONS.kitchen);
  try {
    w.step(3); out.length = 0;
    const open = { type: 'open', foods: ['tomato', 'pajeon', 'noodle', 'egg'], tools: ['pot'], dishes: [] };
    w.h.fire([open]);
    const at = [];
    for (let i = 1; i <= 90; i++) { const n = out.length; w.step(); for (let k = out.length - n; k > 0; k--) at.push(i / 60); }
    eq(out, Array(5).fill('whisk'));
    at.forEach((t, i) => ok(Math.abs(t - i * 0.16) < 0.04, `천 소리 ${at}`));
    w.h.fire([open]); w.step(3);
    const n = out.length;
    w.h.stop(); w.step(60);
    eq(out.length, n, '떠났는데 소리');
  } finally { w.end(); done(); }
});

test('믹서를 돌리다 도감을 열거나 떠나면 윙 소리도 멈춤', async () => {
  for (const how of ['pause', 'stop']) {
    const off = new OfflineAudioContext(1, SR * 1.6, SR), w = await miniWorld({}, REGIONS.kitchen);
    try {
      _setContext(off);
      off.suspend(0).then(() => { w.h.fire([{ type: 'cook', id: 'mixer', tool: 'mixer', dish: 'dish-berrymilk' }]); off.resume(); });
      off.suspend(0.5).then(() => { w.h[how](true); ambient(null); off.resume(); });
      const buf = await hold(off.startRendering()), [, on] = level(buf, 0.3, 0.5), [, after] = level(buf, 0.8, 1.4);
      ok(on > 0.05 && after < on * 0.02, `${how}: ${on} → ${after}`);
    } finally { w.end(); done(); }
  }
});

test('식당 겹침: 배경 + 바퀴 + 지글지글 + 종이 겹쳐도 꼭짓점 < 0.95', async () => {
  const { seg, b } = await sprite(), peaks = [];
  try {
    for (const withSprite of [true, false]) {
      const off = new OfflineAudioContext(1, SR * 3, SR);
      _setContext(off);
      if (withSprite) _setSprite(seg, b); else _setSprite(null);
      const p = { gain: 1, rate: 1.25, soft: false };
      for (let i = 0; i < 80; i++) off.suspend(i / 30).then(() => { ambient('kitchen'); setLoop('wheel', p); setLoop('sizzle', p); off.resume(); });
      for (const [t, n] of [[0.45, 'doorbell'], [0.55, 'plate'], [0.65, 'yum'], [0.75, 'chime']]) off.suspend(t).then(() => { sfx(n); off.resume(); });
      const [pk] = level(await hold(off.startRendering()));
      peaks.push(pk);
      stopLoops(); ambient(null);
    }
    ok(Math.min(...peaks) > 0.1 && Math.max(...peaks) < 0.95, `겹친 꼭짓점 ${peaks.map(v => v.toFixed(3))}`);
  } finally { _setSprite(null); done(); }
});

// ---------- 드론 배달 마을 ----------
const TOWN_SFX = ['unwrap', 'stampHit', 'pigeon', 'quack', 'elevator', 'bell', 'douse'];   // elevator: lift는 랩에서 쓰는 이름이라
// 주파수 두 곳(lo~hi)의 에너지 비율. 넓은 간격으로 훑어 어림한다
function bandShare(buf, lo, hi, from, to) {
  const d = buf.getChannelData(0), a = Math.floor(from * SR), n = Math.floor((to - from) * SR);
  let inn = 0, all = 0;
  for (let f = 50; f < 10000; f *= 1.06) {
    const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w);
    let p = 0, q = 0;
    for (let i = 0; i < n; i++) { const x = d[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)) + c * p - q; q = p; p = x; }
    const e = (p * p + q * q - c * p * q) * f;   // 간격이 f에 비례한다
    all += e; if (f >= lo && f < hi) inn += e;
  }
  return inn / all;
}

test('마을 효과음: 이름마다 나고, 크기가 알맞고, 끝에 뚝 소리 없이 잦아듦(녹음이 있든 없든)', async () => {
  const { seg, b } = await sprite();
  try {
    eq(TOWN_SFX.filter(n => !SFX_NAMES.includes(n)), [], '빠진 효과음');
    _setContext(new OfflineAudioContext(1, SR, SR));
    ambient('town');
    eq(_state().ambient, 'town');
    const s0 = _state();
    for (const n of TOWN_SFX) sfx(n);
    eq(_state().played - s0.played, TOWN_SFX.length);
    ambient(null);
    eq(_state().ambient, null);
    for (const withSprite of [true, false]) {
      if (withSprite) _setSprite(seg, b); else _setSprite(null);
      for (const n of TOWN_SFX) {
        const out = await render(n, undefined, 3), l = loud(out), [pk] = level(out), who = `${n}(녹음 ${withSprite})`;
        ok(l > 0.08 && l < 0.3, `${who}: 크기 ${l.toFixed(3)}`);
        ok(pk < 0.85, `${who}: 꼭짓점 ${pk.toFixed(3)}`);
        ok(level(out, 2.4, 3)[0] < 0.002, `${who}: 꼬리가 김 ${level(out, 2.4, 3)[0]}`);
      }
    }
  } finally { _setSprite(null); done(); }
});

test('우표 쾅: 바로 부딪치고, 낮은 충격과 작은 스피커에서도 들리는 나무 울림이 함께', async () => {
  try {
    const out = await render('stampHit'), d = out.getChannelData(0);
    let at = 0;
    for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > Math.abs(d[at])) at = i;
    ok(at / SR < 0.06, `가장 큰 순간이 늦음 ${at / SR}`);
    ok(bandShare(out, 40, 160, 0, 0.3) > 0.12, `낮은 쿵이 약함 ${bandShare(out, 40, 160, 0, 0.3)}`);
    ok(bandShare(out, 160, 900, 0, 0.3) > 0.15, `나무 울림이 약함 ${bandShare(out, 160, 900, 0, 0.3)}`);
  } finally { done(); }
});

test('비둘기는 멀어지고, 종은 세 번 땡, 엘리베이터는 올라간 뒤 땡, 연기는 치익', async () => {
  try {
    const pg = await render('pigeon');
    ok(level(pg, 0, 0.35)[1] > level(pg, 0.8, 1.15)[1] * 2.5, '비둘기가 안 멀어짐');
    ok(level(pg, 0.8, 1.15)[1] > 0.0015, '비둘기가 너무 일찍 사라짐');
    // 종: 칠 때마다 바로 앞보다 커진다
    const be = await render('bell');
    for (const t of [0.29, 0.57]) ok(level(be, t, t + 0.04)[1] > level(be, t - 0.06, t - 0.02)[1] * 1.4, `${t}초 종이 안 들림`);
    const el = await render('elevator');
    ok(bandShare(el, 1000, 5000, 0.85, 1.3) > 0.8, '끝에 땡이 없음');
    ok(bandShare(el, 60, 900, 0.15, 0.6) > 0.6, '올라가는 소리가 낮고 부드럽지 않음');
    ok(bandShare(await render('douse'), 1500, 10000, 0.15, 0.6) > 0.6, '치익이 아님');
  } finally { done(); }
});

// 높은 소리만(이웃 샘플 차이): 새소리를 강물과 가른다
function high(buf, from, to) {
  const d = buf.getChannelData(0);
  let m = 0;
  for (let i = Math.floor(from * SR) + 1; i < to * SR && i < d.length; i++) m = Math.max(m, Math.abs(d[i] - d[i - 1]));
  return m;
}
// 새의 거리와 차례는 무작위라, 시험에서는 씨앗(seed)을 정한 난수로 늘 같은 새를 부른다
async function town(frames, talk = false, seed = 7) {
  const off = new OfflineAudioContext(2, SR * 14, SR);
  Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  _setContext(off);
  _duck(talk);
  ambient('town');
  if (frames) for (let i = 1; i < 280; i++) off.suspend(i / 20).then(() => { ambient('town'); off.resume(); });
  const out = await hold(off.startRendering());
  ambient(null);
  return out;
}

test('마을 배경: 잔잔한 강물에 새소리가 드문드문, 자리를 바꾸며. 노바가 말하는 동안에는 새로 울지 않음', async () => {
  const rnd = Math.random;
  try {
    const river = await town(false), birds = await town(true);
    ok(level(river, 3, 14)[1] > 0.004, `강물이 안 들림 ${level(river, 3, 14)[1]}`);
    ok(high(birds, 0, 14) > high(river, 0, 14) * 2, `새소리가 안 남 ${high(river, 0, 14)} → ${high(birds, 0, 14)}`);
    ok(level(birds, 3, 14)[0] < 0.2, `배경이 너무 큼 ${level(birds, 3, 14)[0]}`);
    // 왼쪽과 오른쪽이 다르다(가운데에만 있지 않음)
    const l = birds.getChannelData(0), r = birds.getChannelData(1);
    let diff = 0;
    for (let i = 0; i < l.length; i++) diff = Math.max(diff, Math.abs(l[i] - r[i]));
    ok(diff > 0.005, `새 자리가 안 바뀜 ${diff}`);
    const quiet = await town(true, true);
    ok(high(quiet, 0, 14) < high(birds, 0, 14) * 0.3, `노바가 말하는데 새가 욺 ${high(quiet, 0, 14)}`);
  } finally { Math.random = rnd; _duck(false); done(); }
});

test('마을 겹침: 배경 + 프로펠러 + 우표 + 비둘기 + 띠링이 겹쳐도 꼭짓점 < 0.95', async () => {
  const { seg, b } = await sprite(), peaks = [];
  try {
    for (const withSprite of [true, false]) {
      for (let k = 0; k < 3; k++) {
        const off = new OfflineAudioContext(1, SR * 2, SR);
        _setContext(off);
        if (withSprite) _setSprite(seg, b); else _setSprite(null);
        const p = { gain: 1, rate: 1 };
        for (let i = 0; i < 55; i++) off.suspend(i / 30).then(() => { ambient('town'); setLoop('propeller', p); off.resume(); });
        for (const [t, n] of [[0.45, 'unwrap'], [0.65, 'pigeon'], [0.75, 'stampHit'], [0.77, 'chime'], [0.85, 'bell']]) off.suspend(t).then(() => { sfx(n); off.resume(); });
        peaks.push(level(await hold(off.startRendering()))[0]);
        stopLoops(); ambient(null);
      }
    }
    ok(Math.min(...peaks) > 0.1 && Math.max(...peaks) < 0.95, `겹친 꼭짓점 ${peaks.map(v => v.toFixed(3))}`);
  } finally { _setSprite(null); done(); }
});

test('마을 효과음 연결: 이벤트 → 소리 이름. 엘리베이터 소리는 마을만', () => {
  eq(['pick', 'give', 'wrong', 'parcels', 'stamp'].map(type => eventSound({ type }, REGIONS.town)), ['pickup', 'doorbell', 'pop', 'newpart', 'stampHit']);
  eq([eventSound({ type: 'link' }, REGIONS.town), eventSound({ type: 'link' }, REGIONS.mars), eventSound({ type: 'link' })], ['elevator', 'pop', 'pop']);
  const ev = (id, state) => eventSound({ type: 'event', id, state });
  eq([ev('duck', 'follow'), ev('smoke', 'coming'), ev('smoke', 'done'), ev('cat', 'done')], ['quack', 'bell', 'douse', 'yum']);
  eq(['duck', 'cat', 'smoke'].map(id => ev(id, 'new')), [null, null, null], '생길 때는 노바가 말한다');
  eq(eventSound({ type: 'toy', kind: 'pigeons' }), 'pigeon');
  // 마을 놀거리마다 있는 소리가 이어져 있다
  for (const o of REGIONS.town.toys) ok(SFX_NAMES.includes(eventSound({ type: 'toy', kind: o.kind })), o.kind);
});

test('배달 소리의 이름과 차례: 마을은 배달마다 쾅만(goal 소리 없음), 마지막 팡파르는 쾅 0.4초 뒤. 다른 지역은 그대로', async () => {
  const heard = async (region, evs) => {
    const out = [], w = await miniWorld({ sfx: name => out.push(name) }, region);
    try { w.step(3); w.h.fire(evs); const now = out.splice(0); w.step(9); const slam = out.splice(0); w.step(20); const soon = out.splice(0); w.step(20); return [now, slam, soon, out]; }
    finally { w.end(); }
  };
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    const stamp = { type: 'stamp', stamp: 'stamp-bakery', first: true }, goal = done => ({ type: 'goal', done, total: 3 });
    eq(await heard(REGIONS.town, [stamp, goal(1)]), [[], ['stampHit'], ['chime'], []]);
    eq(await heard(REGIONS.town, [stamp, goal(3), { type: 'complete' }]), [[], ['stampHit'], ['chime'], ['fanfare']]);
    eq(await heard(REGIONS.mars, [goal(3), { type: 'complete' }]), [['fanfare'], [], [], []]);
  } finally { done(); }
});

test('상자 뜯기: 뚜껑이 "툭" 열리는 때가 0.25초(world.js가 이때를 그림에 맞춘다)', async () => {
  try {
    const out = await render('unwrap');
    ok(bandShare(out, 100, 600, 0.26, 0.36) > 0.5, `뚜껑이 안 들림 ${bandShare(out, 100, 600, 0.26, 0.36)}`);
    ok(bandShare(out, 1000, 10000, 0.05, 0.2) > 0.5, `그 전은 테이프가 아님 ${bandShare(out, 1000, 10000, 0.05, 0.2)}`);
  } finally { done(); }
});

test('마을 화면: 상자와 우표 소리가 그림의 때에 맞고, 도감을 열면 기다리고, 두 장은 차례로', async () => {
  let w = null;
  try {
    _setContext(new OfflineAudioContext(1, SR, SR));
    w = await miniWorld({}, REGIONS.town);
    w.step(3);
    eq(_state().ambient, 'town');
    const calls = () => _state().played + _state().dropped;
    // evs를 전하고 n프레임 동안 소리가 난 때(초)를 적는다
    const when = (evs, n) => {
      const out = [], c0 = calls();
      w.h.fire(evs);
      for (let k = calls() - c0; k > 0; k--) out.push(0);
      for (let i = 1; i <= n; i++) { const c = calls(); w.step(); for (let k = calls() - c; k > 0; k--) out.push(i / 60); }
      return out;
    };
    const close = (got, want, msg) => { eq(got.length, want.length, `${msg}: ${got}`); got.forEach((t, i) => ok(Math.abs(t - want[i]) < 0.035, `${msg}: ${got} ≠ ${want}`)); };
    // 드리기: 초인종 → 0.1초 뒤 뜯기(뚜껑은 0.35초) → 물건이 나오면 기뻐함
    close(when([{ type: 'give', home: 'bakery', gift: {} }], 90), [0, 0.1, 0.6], '드리기');
    // 우표: 화면에 찍히는 0.16초에 쾅(소리는 0.024초 뒤 가장 크다). 처음 받은 우표만 띠링
    close(when([{ type: 'stamp', stamp: 'stamp-bakery', first: true }], 110), [0.13, 0.33], '새 우표');
    close(when([{ type: 'stamp', stamp: 'stamp-bakery', again: true }], 110), [0.13], '아는 우표');
    close(when([{ type: 'stamp', stamp: 'stamp-bakery' }, { type: 'stamp', stamp: 'stamp-duck' }], 220), [0.13, 1.73], '두 장');
    // 찍히기 전에 도감을 열면 닫은 다음에 찍히고 그때 소리가 난다
    w.h.fire([{ type: 'stamp', stamp: 'stamp-bakery' }]);
    const c = calls();
    w.h.pause(true); w.step(60);
    eq(calls(), c, '멈췄는데 소리');
    w.h.pause(false); w.step(12);
    eq(calls() - c, 1, '돌아왔는데 조용함');
    // 떠나면 남은 소리는 나지 않는다
    w.h.fire([{ type: 'give', home: 'bakery', gift: {} }]);
    const c1 = calls();
    w.h.stop(); w.step(60);
    eq(calls(), c1, '떠났는데 소리');
  } finally { if (w) w.end(); done(); }
});
