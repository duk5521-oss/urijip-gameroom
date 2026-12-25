// 소리: 미리 녹음한 노바 목소리(voice.mp3 + voice.json {키: [시작, 길이]})와 효과음.
// 효과음은 진짜 녹음 조각(sfx.mp3 + sfx.json, Kenney CC0)과 Web Audio 합성을 섞는다.
// 녹음을 못 불러오거나 깨져 있으면 같은 이름을 합성만으로 낸다(조용해지지 않게).
// 라이온즈 야구장 sound.js와 같은 구조다. 파일이 없거나 아이패드 소리가 잠겨 있어도
// 게임이 멈추지 않게 모든 대기에 제한 시간을 둔다.
// 소리 켜고 끄기는 저장(Progress.muted)이 기준이다. app.js가 setMuted로 알려 준다.

let ctx = null, buf = null, VO = {}, muted = false, quietMs = 0;
let cur = null;   // 지금 나오는 목소리 { src, done }

// 목소리를 못 낼 때 playVoice가 기다리는 시간(기본 0 = 바로 끝남)
export function setQuietMs(ms) { quietMs = ms; }
export function _reset() { buf = null; VO = {}; voiceLoading = null; resuming = null; }
// 테스트·녹음 페이지용: 다른 AudioContext(OfflineAudioContext 포함)로 바꾼다. 고리와 기록은 비운다
export function _setContext(c) {
  for (const L of loops.values()) { try { L.stop(L.ac.currentTime); } catch { /* 무시 */ } }
  loops.clear();
  if (amb) { try { amb.stop(amb.ac.currentTime); } catch { /* 무시 */ } amb = null; }
  ctx = c; bus = null; NB = null; CR = null; ends.fill(0); ringing.length = 0;
  for (const k in lastAt) delete lastAt[k];
}
export function _setVoice(vo, b) { VO = vo || {}; buf = b; }   // 테스트용: 가짜 녹음

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC(); } catch { ctx = null; }
  return ctx;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, sleep(ms)]);
// 소리를 낼 수 있는 상태인가(녹음 페이지의 OfflineAudioContext는 렌더 전에도 된다)
const live = ac => !!ac && (ac.state === 'running' || (typeof OfflineAudioContext !== 'undefined' && ac instanceof OfflineAudioContext));
// [시작, 길이] 숫자 두 개인가
const okSeg = s => Array.isArray(s) && s.length >= 2 && Number.isFinite(s[0]) && Number.isFinite(s[1]) && s[0] >= 0 && s[1] > 0;
function decode(ac, data) {
  return new Promise((res, rej) => {
    const p = ac.decodeAudioData(data, res, rej);
    if (p && p.then) p.then(res, rej);
  });
}
const getJson = url => fetch(url).then(r => (r.ok ? r.json() : null));
const getBin = url => fetch(url).then(r => (r.ok ? r.arrayBuffer() : null));

// opts.voice=false: 효과음만 불러온다(소리 듣기 판)
export async function initSound(base = '', { voice = true } = {}) {
  const jobs = [loadSprite(base)];
  if (voice) {
    const job = (async () => {
      const [vo, data] = await Promise.all([getJson(base + 'voice.json'), getBin(base + 'voice.mp3')]);
      if (!vo || !data) return;
      VO = vo;
      const ac = audio(); if (!ac) return;
      buf = await decode(ac, data);
    })().catch(() => {});
    voiceLoading = job;
    job.then(() => { if (voiceLoading === job) voiceLoading = null; });
    jobs.push(job);
  }
  await withTimeout(Promise.all(jobs), 8000);
}

// 첫 터치 때 불러서 소리 잠금을 푼다(아이패드). 여러 번 불러도 괜찮다.
let pend = null, pendAt = 0;   // 잠금 푸는 중(resume)이면 그 약속
let resuming = null, voiceLoading = null;   // 목소리 준비: 잠금 푸는 중, voice.mp3 받아 푸는 중(끝나면 null)
export function unlock() {
  const ac = audio(); if (!ac || ac.state === 'running') return;
  // 'suspended'뿐 아니라 아이패드의 'interrupted'(전화·앱 전환 뒤)도 다시 켠다
  if (ac.resume) {
    try {
      const r = pend = ac.resume().catch(() => {}); pendAt = performance.now();
      resuming = r;
      r.then(() => { if (resuming === r) resuming = null; });
    } catch { /* 무시 */ }
  }
  try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch { /* 무시 */ }
}

export function setMuted(b) {
  muted = !!b;
  if (muted) { stopVoice(); stopLoops(); stopSfx('mixer'); stopAmb(); } else startAmb();
}
export const isMuted = () => muted;

// 이 대사를 지금 목소리로 낼 수 있나(녹음이 있고, 소리가 켜져 있고, 잠금이 풀렸나)
// voice.json이 깨져 있어도 넘어가게 [시작, 길이] 숫자 두 개인지 확인한다
export function canPlay(key) {
  return !muted && !!buf && okSeg(VO[key]) && !!ctx && ctx.state === 'running';
}

// 이 대사를 목소리로 낼 준비(잠금 풀기, voice.mp3 풀기)가 아직 진행 중이면 끝날 때까지(최대 ms) 기다리는 약속.
// 기다릴 것이 없으면 null. sfx가 잠금 푸는 중(pend)을 기다리는 것과 같은 생각이다(첫 인사가 조용히 지나가지 않게).
// 제한 시간이 지나도 안 끝났으면 그 준비는 포기한다(다음 대사부터는 기다리지 않고 글자로, 준비되면 그때부터 목소리로)
export function voiceReady(key, ms) {
  if (muted) return null;
  if (Object.keys(VO).length && !okSeg(VO[key])) return null;   // 녹음이 없는 대사
  const a = !buf && voiceLoading, b = !live(ctx) && resuming;
  if (!a && !b) return null;
  return withTimeout(Promise.all([a, b]), ms).then(() => {
    if (a && voiceLoading === a && !buf) voiceLoading = null;
    if (b && resuming === b && !live(ctx)) resuming = null;
  });
}

// 대사 하나 재생: 구간 길이 + 0.15초 뒤에 끝난다. 못 내면 바로(quietMs 뒤) 끝난다.
// 말하는 동안 효과음·고리 소리는 작게 줄인다(노바 목소리가 잘 들리게)
export function playVoice(key) {
  if (!canPlay(key)) return sleep(quietMs);
  stopVoice();
  const [st, d] = VO[key];
  return new Promise(res => {
    const me = { src: null, done: res };
    cur = me;
    try {
      const src = ctx.createBufferSource(); src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0, st, d);
      me.src = src;
    } catch { cur = null; res(); return; }
    duck(true);
    // onended에 기대지 않고 시간으로 끝낸다(아이패드에서 onended가 안 올 때가 있음)
    setTimeout(() => { if (cur === me) { cur = null; duck(false); } res(); }, (d + 0.15) * 1000);
  });
}

// 나오는 목소리를 멈추고, 기다리던 쪽도 바로 끝나게 한다
export function stopVoice() {
  const c = cur; cur = null;
  if (!c) return;
  try { c.src && c.src.stop(); } catch { /* 이미 멈춤 */ }
  duck(false);
  c.done();
}

// ---------- 효과음 묶음(버스) ----------
// 한 번 소리(fx)와 고리(loops) → 줄이기(duck) → 전체(master) → 높은 소리 살짝 깎기 → 부드러운 리미터 → 스피커
// 목소리는 이 길을 지나지 않는다(그대로 스피커로).
const DUCK = 0.4;     // 목소리가 나오는 동안 효과음 크기(약 -8dB)
let bus = null, ducked = false, dst = null;
function getBus(ac) {
  if (bus && bus.ac === ac) return bus;
  bus = { ac, fx: ac.destination, loops: ac.destination, duck: null };
  try {
    const duckG = ac.createGain(), master = ac.createGain(), shelf = ac.createBiquadFilter(), comp = ac.createDynamicsCompressor();
    duckG.gain.value = ducked ? DUCK : 1;
    master.gain.value = 0.85;
    shelf.type = 'highshelf'; shelf.frequency.value = 6500; shelf.gain.value = -4;
    comp.threshold.value = -10; comp.knee.value = 6; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.15;
    duckG.connect(master); master.connect(shelf); shelf.connect(comp);
    // 압축기는 벽이 아니라(자동으로 키우기도 함) 여러 소리가 겹치면 0dB를 넘길 수 있다.
    // 마지막에 부드러운 안전 벽: 0.8까지는 그대로, 그 위는 tanh로 눌러 0.93을 넘지 않게(가장 큰 순간에만 걸린다)
    let out = comp;
    try {
      const clip = ac.createWaveShaper(), N = 2049, c = new Float32Array(N), K = 0.8, H = 0.15;
      for (let i = 0; i < N; i++) {
        const x = i / (N - 1) * 2 - 1, a = Math.abs(x);
        c[i] = Math.sign(x) * (a <= K ? a : K + H * Math.tanh((a - K) / H));
      }
      clip.curve = c; clip.oversample = 'none';   // 덧샘플링 필터가 꼭짓점을 다시 넘기지 않게
      comp.connect(clip); out = clip;
    } catch { /* 없으면 압축기까지만 */ }
    out.connect(ac.destination);
    bus = { ac, fx: duckG, loops: duckG, duck: duckG, comp };
  } catch { /* 오래된 기기: 그냥 스피커로 */ }
  return bus;
}
function duck(on) {
  ducked = on;
  const b = bus;
  if (!b || !b.duck || b.ac !== ctx) return;
  try {
    const t = b.ac.currentTime, g = b.duck.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(on ? DUCK : 1, t, on ? 0.05 : 0.25);   // 빨리 줄이고 천천히 돌아온다
  } catch { /* 무시 */ }
}

// ---------- 녹음 조각 ----------
// sfx.json: {묶음 이름: [[시작, 길이], ...], _sync: 맞춤 표시 시각}
// 브라우저마다 MP3 앞쪽 지연을 다르게 처리해서, 맨 앞 맞춤 표시(짧은 딱 소리)를 찾아 어긋난 만큼 옮긴다.
let sbuf = null, SEG = {}, shift = 0, useSprite = true;
async function loadSprite(base) {
  try {
    const [seg, data] = await Promise.all([getJson(base + 'sfx.json'), getBin(base + 'sfx.mp3')]);
    if (!seg || !data) return;
    const ac = audio(); if (!ac) return;
    _setSprite(seg, await decode(ac, data));
  } catch { /* 합성으로 낸다 */ }
}
// 테스트·소리 듣기 판용으로도 쓴다. b가 없거나 seg가 깨져 있으면 녹음 없이(합성)
export function _setSprite(seg, b) {
  const S = {};
  for (const [k, v] of Object.entries((b && seg) || {})) {
    if (!Array.isArray(v)) continue;
    const ok = v.filter(s => okSeg(s) && s[0] + s[1] <= b.duration + 0.01);
    if (ok.length) S[k] = ok;
  }
  shift = b && Number.isFinite(seg && seg._sync) ? findShift(b, seg._sync) : 0;
  SEG = S;
  sbuf = Object.keys(S).length ? b : null;
}
// 맞춤 표시는 t0 ± 0.06초 안에서만 찾는다(표시가 없어졌으면 다음 소리를 표시로 착각하지 않게 0)
const SYNC_WIN = 0.06;
function findShift(b, t0) {
  const d = b.getChannelData(0), sr = b.sampleRate;
  const a = Math.max(0, Math.floor(sr * (t0 - SYNC_WIN))), z = Math.min(d.length, Math.ceil(sr * (t0 + SYNC_WIN)));
  for (let i = a; i < z; i++) if (Math.abs(d[i]) > 0.4) return i / sr - t0;
  return 0;
}
export function _useSprite(on) { useSprite = !!on; }   // 소리 듣기 판: 녹음 끄고 합성만 들어 보기
const has = fam => useSprite && !!sbuf && !!SEG[fam];

// 녹음 조각 하나를 t에 낸다. 묶음에서 무작위로 하나 고르고 음높이를 ±4% 흔든다(같은 소리가 기계 같지 않게).
// o: to(보낼 곳), lp(높은 소리 깎기 Hz), max(최대 길이), r1·r1t(재생 속도를 r1까지 r1t초 동안 바꾸기)
// 낸 길이(초)를 돌려준다. 녹음이 없으면 0
let usedSample = false;   // 지금 내는 한 번 소리가 녹음 조각을 하나라도 썼나(크기 맞춤 고르기)
function smp(ac, fam, t, vol = 1, rate = 1, o) {
  if (!has(fam)) return 0;
  usedSample = true;
  const list = SEG[fam], [st, d] = list[(Math.random() * list.length) | 0];
  const r = rate * (1 + (Math.random() * 2 - 1) * 0.04);
  const s = ac.createBufferSource(); s.buffer = sbuf;
  s.playbackRate.setValueAtTime(r, t);
  if (o && o.r1) s.playbackRate.linearRampToValueAtTime(o.r1, t + (o.r1t || d));
  const g = ac.createGain(); g.gain.value = vol;
  let head = s;
  if (o && o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; s.connect(f); head = f; }
  head.connect(g).connect((o && o.to) || dst);
  const len = o && o.max ? Math.min(d, o.max) : d;
  if (len < d) { g.gain.setValueAtTime(vol, t + (len / r) * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + len / r); }
  s.start(t, Math.max(0, st + shift), len);
  return len / r;
}
// 고리용: 묶음의 첫 조각을 끝없이 돈다. 녹음이 없으면 null
function loopSrc(ac, fam, to, rate = 1) {
  if (!has(fam)) return null;
  const [st, d] = SEG[fam][0], a = Math.max(0, st + shift);
  const s = ac.createBufferSource(); s.buffer = sbuf; s.loop = true;
  s.loopStart = a; s.loopEnd = a + d;
  s.playbackRate.value = rate;
  s.connect(to); s.start(ac.currentTime, a);
  return s;
}

// ---------- 합성 도구 ----------
let NB = null;   // 2초짜리 잡음(만들어 두고 같이 쓴다)
function noise(ac) {
  if (!NB || NB.ac !== ac) {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    NB = { ac, b };
  }
  const s = ac.createBufferSource(); s.buffer = NB.b; return s;
}
// 소리 하나의 크기 노드. 예약한 시각이 샘플 사이에 걸리면 첫 한 샘플이 처음 값(1)으로 새어 "딱" 한다. 주방 소리(CLEAN)는 0에서 시작해 막는다.
// 다른 지역의 소리는 이미 고른 결이라 그대로 둔다
let clean = false;
function amp0(ac) { const g = ac.createGain(); if (clean) g.gain.value = 0; return g; }
function env(ac, node, t, peak, attack, decay) {
  const g = amp0(ac); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  node.connect(g).connect(dst); return g;
}
function tone(ac, freq, t, dur, type = 'triangle', vol = 0.18) {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  env(ac, o, t, vol, 0.01, dur); o.start(t); o.stop(t + dur + 0.05);
}
// 음높이가 f0 → f1로 미끄러지는 소리
function slide(ac, f0, f1, t, dur, type = 'sine', vol = 0.2) {
  const o = ac.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(ac, o, t, vol, 0.005, dur); o.start(t); o.stop(t + dur + 0.05);
}
// 걸러 낸 잡음(바람, 물, 먼지)
function hiss(ac, t, dur, type, f0, f1, vol, q = 1) {
  const n = noise(ac); const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  n.connect(f);
  const g = amp0(ac); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g).connect(dst); n.start(t, Math.random()); n.stop(t + dur);
}
// 짧은 금속 "딱"
function tick(ac, t, freq, vol) {
  const n = noise(ac); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2; n.connect(f);
  env(ac, f, t, vol, 0.001, 0.045); n.start(t, Math.random()); n.stop(t + 0.06);
}
// 모터 "위잉"(서보): 올라갔다 살짝 내려온다
function servo(ac, t, dur, f0, f1, vol) {
  const o = ac.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
  o.frequency.exponentialRampToValueAtTime(f1 * 0.85, t + dur);
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = f1 * 1.5; f.Q.value = 1.4; o.connect(f);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g).connect(dst); o.start(t); o.stop(t + dur + 0.02);
}
// 작은 전기 "치직"(파츠가 이어질 때)
function zap(ac, t, vol) {
  hiss(ac, t, 0.05, 'highpass', 3000, 2200, vol, 0.7);
  slide(ac, 2400, 1200, t, 0.04, 'square', vol * 0.12);
}
// 반짝이 몇 개(높은 사인 "띵")
function sparkle(ac, t, n, vol, lo = 1800, hi = 3200) {
  for (let i = 0; i < n; i++) tone(ac, lo + Math.random() * (hi - lo), t + i * 0.06 + Math.random() * 0.02, 0.12, 'sine', vol);
}
// 알갱이 하나(자갈, 모래): 짧게 걸러 낸 잡음
function grain(ac, to, t, freq, q, vol, dur) {
  const n = noise(ac), f = ac.createBiquadFilter(), g = amp0(ac);
  f.type = 'bandpass'; f.frequency.value = freq * (0.8 + Math.random() * 0.4); f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f).connect(g).connect(to); n.start(t, Math.random() * 1.8); n.stop(t + dur + 0.01);
}

// 2초짜리 "바스락"(만들어 두고 같이 쓴다): 크기와 길이가 제각각인 아주 짧은 알갱이가 불규칙하게 튄다.
// 고른 잡음과 달리 테이프, 종이, 물 튀는 불처럼 결이 있는 소리의 바탕이 된다
let CR = null;
function crackle(ac) {
  if (!CR || CR.ac !== ac) {
    const sr = ac.sampleRate, b = ac.createBuffer(1, sr * 2, sr), d = b.getChannelData(0);
    let e = 0, k = 0;
    for (let i = 0; i < d.length; i++) {
      if (Math.random() * sr < 380) { e = Math.max(e, 0.15 + 0.6 * Math.random() ** 2); k = Math.exp(-1 / (sr * (0.0006 + Math.random() * 0.0025))); }
      d[i] = (Math.random() * 2 - 1) * e; e *= k;
    }
    CR = { ac, b };
  }
  const s = ac.createBufferSource(); s.buffer = CR.b; s.loop = true; return s;
}
// 바스락을 걸러 낸 소리. pts: [[시각(t부터 초), 크기], ...]를 따라 커지고 작아진다(처음과 끝은 0)
function rustle(ac, t, type, f0, f1, q, pts, rate = 1) {
  const n = crackle(ac), f = ac.createBiquadFilter(), g = amp0(ac), end = pts[pts.length - 1][0];
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + end);
  n.playbackRate.value = rate;
  g.gain.setValueAtTime(0, t);
  for (const [at, v] of pts) g.gain.linearRampToValueAtTime(v, t + at);
  n.connect(f).connect(g).connect(dst); n.start(t, Math.random() * 1.8); n.stop(t + end + 0.01);
}
// 단단한 물건의 울림 하나: 치는 순간 바로 가장 크고(2ms) 잦아드는 사인. 나무·쇠는 이것을 여러 개 겹친다
function ring(ac, t, freq, dur, vol) {
  const o = ac.createOscillator(); o.frequency.setValueAtTime(freq, t);
  env(ac, o, t, vol, 0.002, dur); o.start(t); o.stop(t + dur + 0.03);
}
// 왼쪽(-1)~오른쪽(1) 자리. 못 하는 기기에서는 가운데
function pan(ac, x, to) {
  if (!ac.createStereoPanner) return to;
  const p = ac.createStereoPanner(); p.pan.value = x; p.connect(to); return p;
}
// 새 울음 한 마디: 음높이가 f0 → f1 → f2로 휘는 짧은 사인
function chirp(ac, to, t, f0, f1, f2, dur, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.4); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.25));
  g.gain.setTargetAtTime(0, t + dur * 0.55, dur * 0.13);
  o.connect(g).connect(to); o.start(t); o.stop(t + dur * 1.5);
}

// 물방울 "뽀글" 하나: 음높이가 올라가는 짧은 사인
function bubble(ac, to, t, vol) {
  const f = 350 + Math.random() * 500;
  dst = to; slide(ac, f, f * 1.9, t, 0.05 + Math.random() * 0.04, 'sine', vol);
}

// 수정 음(-1은 큰 수정의 낮은 도): 다섯 음 음계라 어떤 순서로 울려도 어울린다(C5 D5 E5 G5 A5 C6)
const BELL = [523.25, 587.33, 659.25, 783.99, 880, 1046.5], BELL_LOW = 261.63;
// 부드러운 작은 종: 바탕음 + 한 옥타브 위 + 아주 작은 높은 울림. 높을수록 빨리 잦아든다
function bell(ac, t, f) {
  tone(ac, f, t, 0.8, 'sine', 0.2);
  tone(ac, f * 2, t, 0.45, 'sine', 0.07);
  tone(ac, f * 3.01, t, 0.18, 'sine', 0.025);
  return 0.85;
}

// ---------- 한 번 소리 ----------
// 이름 → (ac, t, opts) 소리를 내고 대략 길이(초)를 돌려준다. 녹음이 없으면 같은 느낌을 합성으로 낸다.
const NONE = {};
// 몸통 무게: [음높이, 크기, 낮은 쿵 시작 Hz, 낮은 쿵 크기]. 튼튼한 몸통은 낮고 무겁게, 가벼운 몸통은 밝고 가볍게
const WEIGHT = { tough: [0.8, 1, 105, 0.6], core: [0.9, 0.9, 125, 0.48], light: [1.1, 0.75, 160, 0.3] };
const SFX = {
  // 철컥: 작은 것이 제자리에 들어감(내려놓기, 놀거리)
  clack(ac, t) {
    if (has('metalHeavy')) { smp(ac, 'metalHeavy', t, 0.5, 1.15); smp(ac, 'clack', t + 0.012, 0.4); return 0.25; }
    tick(ac, t, 3200, 0.7); tick(ac, t + 0.07, 2200, 0.8);
    slide(ac, 340, 160, t + 0.07, 0.1, 'square', 0.08);
    return 0.2;
  },
  // 파츠가 빠짐: 놓는 "탁" + 아래로 내려가는 바람
  eject(ac, t) {
    if (!smp(ac, 'drop', t, 0.7)) tick(ac, t, 2600, 0.5);
    hiss(ac, t + 0.02, 0.35, 'bandpass', 2200, 500, 0.3, 1.2);
    slide(ac, 700, 240, t + 0.02, 0.3, 'triangle', 0.08);
    return 0.4;
  },
  // 이륙·대시·점프 바람
  whoosh(ac, t) {
    hiss(ac, t, 0.6, 'bandpass', 350, 2200, 0.45, 1.1);
    slide(ac, 180, 480, t, 0.5, 'triangle', 0.05);
    smp(ac, 'field', t, 0.18, 1.4, { max: 0.4 });
    return 0.6;
  },
  // 착지 "쿵"
  land(ac, t) {
    if (has('punch')) {
      smp(ac, 'punch', t, 0.75, 0.9); smp(ac, 'thud', t, 0.5);
      smp(ac, 'knock', t, 0.55, 0.7);                         // 작은 스피커에서도 들리는 "툭"
      hiss(ac, t + 0.01, 0.3, 'lowpass', 1600, 300, 0.18);   // 먼지
      return 0.4;
    }
    slide(ac, 150, 45, t, 0.3, 'sine', 0.6);
    hiss(ac, t, 0.35, 'lowpass', 900, 200, 0.35);
    return 0.35;
  },
  // 못 가는 곳·잠긴 것 "통"(오류 삐 소리가 아니라 말랑하게)
  bump(ac, t) {
    smp(ac, 'soft', t, 0.7); smp(ac, 'knock', t, 0.85, 0.9);
    slide(ac, 440, 200, t, 0.12, 'sine', 0.3);   // 작은 스피커에서도 들리는 "통" 음
    if (!has('knock')) tick(ac, t, 900, 0.25);
    return 0.2;
  },
  // 레이저 "삐융"
  laser(ac, t) {
    if (smp(ac, 'laser', t, 0.7)) { tone(ac, 2637, t + 0.02, 0.15, 'sine', 0.03); return 0.4; }
    slide(ac, 1800, 320, t, 0.35, 'sawtooth', 0.07);
    slide(ac, 1810, 330, t, 0.35, 'square', 0.04);
    return 0.4;
  },
  // 뽁(놀거리, 거품)
  pop(ac, t) { slide(ac, 420, 1100, t, 0.07, 'sine', 0.3); return 0.1; },
  // 불꽃 "펑" + 반짝이
  firework(ac, t) {
    smp(ac, 'thrust', t, 0.45, 1.5, { max: 0.3 });
    hiss(ac, t, 0.6, 'lowpass', 1600, 300, 0.45);
    slide(ac, 120, 40, t, 0.35, 'sine', 0.4);
    if (has('ting')) for (let i = 0; i < 4; i++) smp(ac, 'ting', t + 0.15 + i * 0.08, 0.22, 1.2 + Math.random() * 0.5);
    else sparkle(ac, t + 0.15, 6, 0.05);
    return 0.7;
  },
  // 띠링: 생물 발견 등. o.note(-1~5)가 있으면 수정 하나의 맑은 종소리(낮은 도, 도레미솔라도)
  chime(ac, t, o) {
    if (o && o.note != null) return bell(ac, t, o.note < 0 ? BELL_LOW : BELL[o.note % BELL.length]);
    [1047, 1319, 1568].forEach((f, i) => tone(ac, f, t + i * 0.09, 0.35, 'sine', 0.13));
    return 0.6;
  },
  // 미션 성공 팡파르
  fanfare(ac, t) {
    const notes = [[523, 0, .12], [659, .13, .12], [784, .26, .12], [1047, .39, .3], [784, .72, .1], [1047, .84, .7]];
    for (const [f, at, d] of notes) {
      for (const det of [-6, 6]) {
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t + at); o.detune.value = det;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; o.connect(lp);
        env(ac, lp, t + at, 0.07, 0.02, d); o.start(t + at); o.stop(t + at + d + 0.06);
      }
    }
    smp(ac, 'bong', t + 0.84, 0.5, 1.5);
    if (has('ting')) for (let i = 0; i < 5; i++) smp(ac, 'ting', t + 0.9 + i * 0.1, 0.18, 1 + i * 0.12);
    return 1.6;
  },
  // 첨벙
  splash(ac, t) {
    hiss(ac, t, 0.5, 'bandpass', 2400, 600, 0.6, 0.8);
    for (let i = 0; i < 4; i++) slide(ac, 500 + Math.random() * 500, 1400, t + 0.05 + i * 0.06, 0.06, 'sine', 0.12);
    return 0.5;
  },
  // 드릴 "드르르륵" + 바위 긁는 소리
  drill(ac, t) {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.7);
    const lfo = ac.createOscillator(); lfo.frequency.value = 28;
    const lg = ac.createGain(); lg.gain.value = 0.5; lfo.connect(lg);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.04); g.gain.setValueAtTime(0.09, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    lg.connect(g.gain);
    o.connect(g).connect(dst);
    o.start(t); o.stop(t + 0.8); lfo.start(t); lfo.stop(t + 0.8);
    if (has('mining')) { smp(ac, 'mining', t + 0.04, 0.7); smp(ac, 'mining', t + 0.32, 0.6, 1.1); }
    else hiss(ac, t, 0.75, 'bandpass', 1800, 2200, 0.18, 2);
    return 0.8;
  },
  // 상자 열림: 걸쇠 "딸깍" + 뚜껑 "우웅" + 올라가는 반짝
  boxopen(ac, t) {
    if (has('switch')) {
      smp(ac, 'switch', t, 0.6);
      smp(ac, 'field', t + 0.05, 0.3, 0.8, { lp: 1800, max: 0.45 });
      smp(ac, 'rise', t + 0.15, 0.45);
      for (let i = 0; i < 3; i++) smp(ac, 'ting', t + 0.38 + i * 0.09, 0.22, 1.1 + i * 0.15);
      [784, 988, 1175, 1568].forEach((f, i) => tone(ac, f, t + 0.15 + i * 0.08, 0.22, 'sine', 0.05));
      return 0.8;
    }
    tick(ac, t, 1800, 0.6);
    [784, 988, 1175, 1568].forEach((f, i) => tone(ac, f, t + 0.12 + i * 0.08, 0.22, 'square', 0.06));
    return 0.6;
  },
  // 웃긴 실패 "뿌우웅~"
  funny(ac, t) {
    const o = ac.createOscillator(); o.type = 'square';
    o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.9);
    const vib = ac.createOscillator(); vib.frequency.value = 7;
    const vg = ac.createGain(); vg.gain.value = 18; vib.connect(vg).connect(o.frequency);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; o.connect(lp);
    env(ac, lp, t, 0.12, 0.02, 0.9);
    o.start(t); o.stop(t + 1); vib.start(t); vib.stop(t + 1);
    return 1;
  },

  // ── 랩(조립) ──
  // 랩 불 켜기: 낮은 웅 소리가 올라오고 → 홀로그램 반짝 → 부드러운 "봉"
  power(ac, t) {
    const o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(110, t + 1.1);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(180, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 1.1);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    o.connect(lp).connect(g).connect(dst); o.start(t); o.stop(t + 1.55);
    smp(ac, 'engine', t, 0.2, 0.6, { r1: 1.25, r1t: 1.1, max: 1.3 });
    if (!smp(ac, 'field', t + 0.55, 0.55, 1.1)) hiss(ac, t + 0.55, 0.6, 'bandpass', 800, 2400, 0.12, 3);
    sparkle(ac, t + 0.75, 4, 0.03, 2200, 3600);
    smp(ac, 'bong', t + 1.1, 0.6);
    tone(ac, 392, t + 1.1, 1.0, 'sine', 0.12); tone(ac, 784, t + 1.1, 0.8, 'sine', 0.05);
    return 2;
  },
  // 진열대에서 파츠를 들어 올림: 높고 가벼운 홀로그램 "슈잉"
  lift(ac, t) {
    if (!smp(ac, 'field', t, 0.32, 1.7, { max: 0.32 })) hiss(ac, t, 0.25, 'bandpass', 1200, 3200, 0.15, 2);
    slide(ac, 600, 1500, t, 0.14, 'sine', 0.06);
    tone(ac, 2093, t + 0.06, 0.12, 'sine', 0.025);
    return 0.3;
  },
  // 파츠가 로봇에 붙음: 묵직한 "철컹" + 낮은 "쿵"(60~120Hz) + 금속 울림 꼬리 + 짧은 모터 "위잉". opts {slot, body}
  // 이동 파츠는 더 낮게, 팔 도구는 "짤깍" + 모터, 몸통은 "쿵"이 더 크다. 몸통 무게(WEIGHT)에 따라 높낮이·무게가 바뀐다
  snap(ac, t, o) {
    const [r, v, f0, lv] = WEIGHT[o.body] || WEIGHT.core;
    const arm = o.slot === 'left' || o.slot === 'right' || o.slot === 'arm';
    const low = o.slot === 'move' ? 0.88 : 1, big = o.slot === 'body' ? 1.3 : 1;
    let tail = 0.46;   // 합성 울림 꼬리 길이
    // 낮은 쿵: 사인이 f0 → f0/2로 내려가며 0.25초쯤 울린다(작은 스피커에서는 아래 "몸통" 층이 대신 들린다)
    slide(ac, f0 * low, f0 * low * 0.45, t, 0.28, 'sine', lv * big);
    if (has('clunk')) {
      smp(ac, 'clunk', t, v, r * low * 0.9);
      smp(ac, 'punch', t, 0.45 * v * big, r * 0.75);            // 150~400Hz 몸통(작은 스피커에서도 묵직하게)
      smp(ac, 'thud', t, 0.5 * big, r);
      tail = 0.01 + smp(ac, 'ring', t + 0.01, 0.3 * v, r * low * 0.7, { lp: 1800 });   // 낮은 금속 울림 꼬리(튼튼한 몸통은 0.85초쯤)
      smp(ac, 'metalHeavy', t, 0.18 * v, r * 0.95, { lp: 3000 });         // 앞머리 "딱"은 살짝만
    } else {
      tick(ac, t, 2200 * r, 0.35); tick(ac, t + 0.04, 1500 * r, 0.45);
      slide(ac, 240 * r * low, 90 * r, t, 0.25, 'triangle', 0.25 * v);
      tone(ac, 330 * r * low, t + 0.01, 0.45, 'triangle', 0.06 * v);       // 합성 울림 꼬리
    }
    if (arm) {
      if (!smp(ac, 'clack', t + 0.06, 0.3, 0.95)) tick(ac, t + 0.06, 2200, 0.3);
      servo(ac, t + 0.07, 0.17, 340, 720, 0.045);
    } else servo(ac, t + 0.09, 0.2, 180 * r, 400 * r, 0.035);
    zap(ac, t + 0.015, 0.04);
    return Math.max(0.6, tail);   // 실제 울림 길이만큼 자리를 잡는다(겹침 수 세기)
  },
  // 버튼 "톡"(지역 고르기, 탭, 닫기, 소리 켜기)
  ui(ac, t) { if (!smp(ac, 'click', t, 0.5)) tick(ac, t, 2400, 0.3); return 0.06; },
  // 새 파츠 진열: 올라가는 반짝 + 띠리링
  newpart(ac, t) {
    smp(ac, 'rise', t, 0.35, 1, { lp: 4500 });
    [1047, 1319, 1568, 2093].forEach((f, i) => tone(ac, f, t + 0.12 + i * 0.07, 0.3, 'sine', 0.08));
    if (has('ting')) for (let i = 0; i < 4; i++) smp(ac, 'ting', t + 0.45 + i * 0.07, 0.2, 1 + i * 0.1);
    else sparkle(ac, t + 0.45, 4, 0.04);
    return 0.9;
  },
  // [출동!]: 빛 기둥이 차오르고(올라가는 소리) → "슈와앙"
  beam(ac, t) {
    const o = ac.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.45);
    const trem = ac.createOscillator(); trem.frequency.setValueAtTime(8, t); trem.frequency.linearRampToValueAtTime(24, t + 0.45);
    const tg = ac.createGain(); tg.gain.value = 0.04; trem.connect(tg);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    tg.connect(g.gain);
    o.connect(g).connect(dst); o.start(t); o.stop(t + 0.6); trem.start(t); trem.stop(t + 0.6);
    hiss(ac, t, 0.5, 'bandpass', 500, 3000, 0.12, 2);
    const w = t + 0.45;
    hiss(ac, w, 0.7, 'bandpass', 2400, 400, 0.4, 0.9);
    smp(ac, 'field', w, 0.55, 1);
    smp(ac, 'thrust', w, 0.3, 1.2, { max: 0.7 });
    slide(ac, 620, 240, w, 0.6, 'sine', 0.07);
    return 1.2;
  },

  // ── 탐험 ──
  // 집게·걸이를 씀: 모터 "위잉" + "짤깍"
  claw(ac, t) {
    servo(ac, t, 0.2, 300, 700, 0.06);
    if (!smp(ac, 'clack', t + 0.17, 0.5, 0.95)) tick(ac, t + 0.17, 2200, 0.5);
    return 0.35;
  },
  // 붉은 돌 줍기: 맑은 "띵" + 반짝
  pickup(ac, t) {
    if (!smp(ac, 'ting', t, 0.5)) tone(ac, 1760, t, 0.25, 'sine', 0.12);
    if (!smp(ac, 'clack', t + 0.02, 0.3, 1.15)) tick(ac, t + 0.02, 2600, 0.3);   // 돌이 집게에 "짤깍"
    tone(ac, 2349, t + 0.06, 0.2, 'sine', 0.04);
    return 0.3;
  },
  // 목표 하나·기지에 내려놓기: 확인 "띠링"
  goal(ac, t) {
    if (!smp(ac, 'confirm', t, 0.55)) return SFX.chime(ac, t);
    tone(ac, 1568, t + 0.12, 0.3, 'sine', 0.04);
    return 0.5;
  },
  // 조명 켜고 끄기 "딸깍"
  switch(ac, t) { if (!smp(ac, 'switch', t, 0.7)) { tick(ac, t, 2800, 0.5); tick(ac, t + 0.07, 2000, 0.4); } return 0.15; },
  // 로켓 뛰기: 분사 "푸화아"
  rocket(ac, t) {
    if (!smp(ac, 'thrust', t, 0.6, 1.15, { max: 1.0 })) hiss(ac, t, 0.9, 'lowpass', 1400, 300, 0.5);
    hiss(ac, t, 0.9, 'bandpass', 1100, 450, 0.3, 0.8);   // 작은 스피커에서도 들리는 "푸화"
    slide(ac, 90, 50, t, 0.8, 'sine', 0.15);
    return 1;
  },
  // 로켓포: 짧은 분사 + 휘익 날아감(펑은 firework가 따로)
  rocketgun(ac, t) {
    if (!smp(ac, 'thrust', t, 0.45, 1.4, { max: 0.3 })) hiss(ac, t, 0.3, 'lowpass', 1800, 500, 0.35);
    hiss(ac, t, 0.3, 'bandpass', 1500, 700, 0.25, 1);
    slide(ac, 500, 1400, t + 0.03, 0.25, 'sine', 0.08);
    return 0.35;
  },
  // 레이저로 얼음이 녹음: "치이익" + 깨지는 "쨍"
  melt(ac, t) {
    SFX.sizzle(ac, t);
    if (smp(ac, 'glassCrack', t + 0.28, 0.6)) smp(ac, 'ting', t + 0.3, 0.25, 0.8);
    else { tick(ac, t + 0.28, 3000, 0.5); tone(ac, 1700, t + 0.3, 0.2, 'sine', 0.06); }
    return 0.6;
  },
  // 녹는·타는 "치이익"(높지만 작게)
  sizzle(ac, t) {
    const n = noise(ac), f = ac.createBiquadFilter(), g = ac.createGain(), am = ac.createGain();
    f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 0.9;
    const lfo = ac.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 37;
    const lg = ac.createGain(); lg.gain.value = 0.35; lfo.connect(lg).connect(am.gain); am.gain.value = 0.6;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    n.connect(f).connect(am).connect(g).connect(dst);
    n.start(t, Math.random()); n.stop(t + 0.6); lfo.start(t); lfo.stop(t + 0.6);
    return 0.55;
  },
  // 드릴·로켓포로 바위벽이 무너짐(낮게 깎아 무섭지 않게)
  crumble(ac, t) {
    if (smp(ac, 'crumble', t, 0.7, 0.95, { lp: 2400 })) { smp(ac, 'thud', t, 0.4); smp(ac, 'mining', t + 0.05, 0.4, 0.9); return 0.9; }
    hiss(ac, t, 0.6, 'lowpass', 1200, 150, 0.5);
    slide(ac, 120, 45, t, 0.4, 'sine', 0.4);
    return 0.6;
  },
  // 간헐천 "푸슉"
  geyser(ac, t) {
    hiss(ac, t, 0.9, 'bandpass', 900, 2600, 0.35, 0.9);
    slide(ac, 95, 55, t, 0.4, 'sine', 0.25);
    smp(ac, 'thrust', t + 0.02, 0.3, 1.5, { max: 0.6, lp: 2600 });
    return 0.9;
  },
  // 다리 발소리 한 걸음
  step(ac, t) { if (!smp(ac, 'foot', t, 0.6, 1)) { slide(ac, 220, 90, t, 0.08, 'sine', 0.3); tick(ac, t, 900, 0.25); } return 0.12; },

  // ── 심해 ──
  // 사진 찰칵: "찰"(셔터 열림) + 0.085초 뒤 "칵"(닫힘), 작은 기계 몸통 울림
  shutter(ac, t) {
    const u = t + 0.085;
    tick(ac, t, 3800, 0.6); tick(ac, t + 0.008, 1900, 0.35);
    slide(ac, 420, 210, t, 0.035, 'triangle', 0.14);
    hiss(ac, t + 0.02, 0.06, 'bandpass', 2600, 1800, 0.08, 1.5);   // 안쪽 막이 "치" 움직임
    tick(ac, u, 2700, 0.7); tick(ac, u + 0.006, 1300, 0.45);
    slide(ac, 300, 130, u, 0.06, 'triangle', 0.2);
    smp(ac, 'click', u, 0.25, 0.9);
    return 0.22;
  },
  // 도감 넘기기·카드 열기: 종이 "사락" + 홀로그램 "팅"
  page(ac, t) {
    hiss(ac, t, 0.22, 'bandpass', 900, 3400, 0.22, 0.8);
    hiss(ac, t + 0.09, 0.14, 'bandpass', 3000, 1600, 0.09, 1);
    tone(ac, 1319, t + 0.1, 0.18, 'sine', 0.025); tone(ac, 1976, t + 0.14, 0.2, 'sine', 0.018);
    return 0.35;
  },
  // 고래 울음: 90 → 220 → 120Hz로 천천히 휘는 낮은 소리 2.5초. 배음(2~4배)은 아이패드 스피커에서도 들리게
  whale(ac, t) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.6); g.gain.setValueAtTime(1, t + 1.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    lp.connect(g).connect(dst);
    const echo = ac.createDelay(1), eg = ac.createGain();   // 멀리서 한 번 되돌아오는 울림
    echo.delayTime.value = 0.32; eg.gain.value = 0.25; g.connect(echo).connect(eg).connect(dst);
    const vib = ac.createOscillator(); vib.frequency.value = 4.5; vib.start(t); vib.stop(t + 2.55);
    for (const [h, v] of [[1, 0.16], [2, 0.11], [3, 0.055], [4, 0.025]]) {
      const o = ac.createOscillator(), og = ac.createGain(), vg = ac.createGain();
      o.frequency.setValueAtTime(90 * h, t);
      o.frequency.exponentialRampToValueAtTime(220 * h, t + 1.1);
      o.frequency.exponentialRampToValueAtTime(120 * h, t + 2.5);
      og.gain.value = v; vg.gain.value = 1.6 * h;
      vib.connect(vg).connect(o.frequency);
      o.connect(og).connect(lp); o.start(t); o.stop(t + 2.55);
    }
    return 2.9;
  },

  // ── 화성 놀거리 ──
  // 드론: 작은 날개 "위이잉" 올라갔다가 내려앉으며 잦아든다(1.4초), 끝에 "톡"
  drone(ac, t) {
    const g = ac.createGain(), lp = ac.createBiquadFilter(), am = ac.createGain(), lfoO = ac.createOscillator(), lg = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1500;
    am.gain.value = 0.7; lfoO.frequency.value = 26; lg.gain.value = 0.3; lfoO.connect(lg).connect(am.gain);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.25);
    g.gain.setValueAtTime(0.14, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    for (const [f, v] of [[190, 1], [285, 0.5]]) {
      const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; og.gain.value = v;
      o.frequency.setValueAtTime(f * 0.7, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.4);
      o.frequency.setValueAtTime(f * 1.5, t + 0.85); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 1.4);
      o.connect(og).connect(lp); o.start(t); o.stop(t + 1.45);
    }
    lp.connect(am).connect(g).connect(dst); lfoO.start(t); lfoO.stop(t + 1.45);
    hiss(ac, t, 1.2, 'bandpass', 700, 1300, 0.12, 0.9);
    slide(ac, 260, 140, t + 1.35, 0.08, 'sine', 0.12);
    return 1.5;
  },
  // 충전소: 번개 "치직" 두 번 + 기운이 차오르는 "위잉~띵"
  charge(ac, t) {
    zap(ac, t, 0.22); zap(ac, t + 0.09, 0.14); zap(ac, t + 0.22, 0.18);
    slide(ac, 220, 880, t + 0.08, 0.5, 'triangle', 0.13);
    slide(ac, 330, 1320, t + 0.08, 0.5, 'sine', 0.06);
    tone(ac, 1046.5, t + 0.56, 0.4, 'sine', 0.12); tone(ac, 1568, t + 0.6, 0.35, 'sine', 0.05);
    return 1;
  },

  // ── 로봇 식당 ──
  // 휙 뒤집기: 올라가는 바람 + 떨어져 "톡" + 짧게 "치익"
  flip(ac, t) {
    hiss(ac, t, 0.28, 'bandpass', 500, 3000, 0.4, 1.2);
    slide(ac, 280, 900, t, 0.22, 'triangle', 0.14);
    slide(ac, 260, 110, t + 0.36, 0.09, 'sine', 0.3);
    hiss(ac, t + 0.37, 0.18, 'highpass', 3200, 2600, 0.1, 0.7);
    return 0.58;
  },
  // 접시 "달그락": 도자기 울림 두 번
  plate(ac, t) {
    for (const [at, f, v] of [[0, 2100, 0.2], [0.09, 1760, 0.16]]) {
      tick(ac, t + at, f * 1.6, 0.35);
      tone(ac, f, t + at, 0.14, 'sine', v);
      tone(ac, f * 1.58, t + at, 0.07, 'sine', v * 0.45);
    }
    return 0.3;
  },
  // 문에 달린 종 "딸랑딸랑"
  doorbell(ac, t) {
    for (const [at, f, v] of [[0, 2093, 0.16], [0.12, 1760, 0.13], [0.26, 2093, 0.1]]) {
      tick(ac, t + at, 5200, 0.12);
      tone(ac, f, t + at, 0.5, 'sine', v);
      tone(ac, f * 1.34, t + at, 0.3, 'sine', v * 0.45);
      tone(ac, f * 2.01, t + at, 0.16, 'sine', v * 0.2);
    }
    return 0.8;
  },
  // 손님이 기뻐함: "음~ 냠!" 하고 통통 올라가는 소리 + 반짝
  yum(ac, t) {
    slide(ac, 330, 494, t, 0.16, 'triangle', 0.18);
    slide(ac, 494, 392, t + 0.14, 0.1, 'triangle', 0.12);
    slide(ac, 523, 988, t + 0.27, 0.22, 'triangle', 0.2);
    tone(ac, 1319, t + 0.42, 0.22, 'sine', 0.08); tone(ac, 1568, t + 0.5, 0.25, 'sine', 0.07);
    return 0.75;
  },

  // ── 한 화면 주방 ── 이름은 기구에 일어나는 일. 언제 내는지는 world.js가 정한다
  // 믹서 1.5초(cook.js COOK.mixer): 딸깍 → 모터가 올라가다 재료에 걸려 살짝 처지고 → 갈릴수록 가벼워져 높아지고 → 꺼지며 내려온다
  mixer(ac, t) {
    const D = 1.5, OFF = 1.24, r = 0.97 + Math.random() * 0.06, home = dst;
    const g = amp0(ac), body = ac.createBiquadFilter(), top = ac.createBiquadFilter();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.14); g.gain.setValueAtTime(1, t + OFF);
    for (const [at, v] of [[OFF + 0.12, 0.35], [D - 0.05, 0.06], [D, 0]]) g.gain.linearRampToValueAtTime(v, t + at);
    body.type = 'peaking'; body.frequency.value = 760; body.Q.value = 1.1; body.gain.value = 9;   // 플라스틱 몸통의 울림
    top.type = 'lowpass'; top.frequency.value = 4500; top.Q.value = 0.5;
    body.connect(top).connect(g).connect(home);
    // 빠르기 곡선: 모든 음과 날개 바람이 함께 따른다
    const spin = (p, f) => {
      p.setValueAtTime(f * 0.3, t);
      for (const [at, k] of [[0.15, 1.08], [0.3, 0.86], [0.75, 1], [OFF, 1.13], [D, 0.35]]) p.exponentialRampToValueAtTime(f * k, t + at);
    };
    const wob = ac.createOscillator(), wg = ac.createGain();   // 덩어리에 걸려 음이 흔들린다
    wob.frequency.value = 8.3; wg.gain.setValueAtTime(38, t); wg.gain.linearRampToValueAtTime(9, t + 1); wob.connect(wg); wob.start(t); wob.stop(t + D);
    for (const [type, f, v] of [['sawtooth', 124, 0.14], ['sawtooth', 249.5, 0.18], ['square', 373, 0.05], ['triangle', 1120, 0.06], ['sine', 1683, 0.035]]) {
      const o = ac.createOscillator(), og = ac.createGain(); o.type = type; og.gain.value = v; spin(o.frequency, f * r); wg.connect(o.detune);
      o.connect(og).connect(body); o.start(t); o.stop(t + D + 0.01);
    }
    // 날이 액체를 치는 소리: 잡음을 날개 도는 빠르기로 떤다. 위는 바람, 아래는 출렁이는 회오리
    const am = ac.createGain(), blade = ac.createOscillator(), bg = ac.createGain();
    am.gain.value = 0.6; bg.gain.value = 0.4; spin(blade.frequency, 62 * r); blade.connect(bg).connect(am.gain); blade.start(t); blade.stop(t + D);
    am.connect(g);
    for (const [f, q, v] of [[2700, 0.7, 0.34], [520, 1.3, 0.5]]) {
      const n = noise(ac), bp = ac.createBiquadFilter(), ng = ac.createGain();
      bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f * 0.7, t); bp.frequency.linearRampToValueAtTime(f * 1.15, t + OFF); ng.gain.value = v;
      n.connect(bp).connect(ng).connect(am); n.start(t, Math.random() * 0.4); n.stop(t + D);
    }
    // 덩어리가 날과 벽에 부딪는 "드르륵": 처음에 많고 갈리면서 줄어든다
    for (let at = 0.06; at < 0.95; at += 0.026 + at * 0.05 + Math.random() * 0.02) {
      const v = (1 - at) * (0.5 + Math.random() * 0.5);
      grain(ac, g, t + at, 1150, 2.2, 1.3 * v, 0.03); ring(ac, t + at, (380 + Math.random() * 240) * r, 0.035, 0.12 * v);
    }
    smp(ac, 'motor', t, 0.3, 1.5, { to: g, max: 1.45 });
    for (const [at, v] of [[0, 0.5], [OFF, 0.35]]) if (!smp(ac, 'switch', t + at, 0.5 * v)) { tick(ac, t + at, 2300, v); ring(ac, t + at, 520, 0.03, 0.15 * v); }
    return D;
  },
  // 냄비 한 번 젓기: 국자가 냄비 벽에 "통" → 크고 작은 방울이 "보글보글보글" 솟아 터진다
  bubble(ac, t) {
    const r = 0.92 + Math.random() * 0.16;
    for (const [f, v, d] of [[410, 0.1, 0.16], [986, 0.06, 0.13], [1730, 0.03, 0.08]]) ring(ac, t, f * r, d, v);
    hiss(ac, t, 0.75, 'lowpass', 420, 300, 0.12, 0.8);                    // 국물이 휘도는 낮은 소리
    hiss(ac, t + 0.03, 0.4, 'bandpass', 700, 1050, 0.09, 1);
    for (let i = 0, at = 0.05; i < 11; i++) {
      const big = i % 3 === 0, f = (big ? 290 + Math.random() * 110 : 430 + Math.random() * 360) * r, d = big ? 0.085 : 0.05, v = (big ? 0.34 : 0.22) * (1 - i * 0.05);
      const o = ac.createOscillator();
      o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * (big ? 1.5 : 1.8), t + at + d);
      env(ac, o, t + at, v, 0.006, d); o.start(t + at); o.stop(t + at + d + 0.03);
      if (big) grain(ac, dst, t + at + d * 0.8, 900, 1.2, 0.18, 0.018);   // 큰 방울이 터진다
      at += 0.048 + Math.random() * 0.035;
    }
    return 0.85;
  },
  // 오븐 타이머 "땡!": 태엽이 풀리는 "틱" → 두꺼운 종을 한 번 친다. 살짝 어긋난 두 음이 일렁이며 잦아든다
  ding(ac, t) {
    const r = 0.99 + Math.random() * 0.02, u = t + 0.035;
    tick(ac, t, 3000, 0.12);
    for (const [f, v, d] of [[1568, 0.22, 1.9], [1571.5, 0.07, 1.6], [3650, 0.1, 0.85], [3662, 0.04, 0.7], [6420, 0.04, 0.22], [9300, 0.015, 0.09]]) ring(ac, u, f * r, d, v);
    for (const [f, v, d] of [[392, 0.07, 0.07], [784, 0.03, 0.09]]) ring(ac, u, f * r, d, v);   // 오븐 몸통이 같이 "퉁"
    grain(ac, dst, u, 4200, 1, 0.3, 0.012);                               // 추가 닿는 순간
    return 1.9;
  },
  // 수수께끼 요리 "펑": 뚜껑이 들썩할 만큼 묵직하게 터지고 → 연기가 "푸스스" 퍼지며 → 냄비가 살짝 떤다
  poof(ac, t) {
    const r = 0.94 + Math.random() * 0.12;
    slide(ac, 150 * r, 46, t, 0.3, 'sine', 0.54);
    slide(ac, 620 * r, 230, t, 0.24, 'triangle', 0.5);                   // 작은 스피커에서도 들리는 "펑"
    grain(ac, dst, t, 620, 0.5, 1.7, 0.42);
    grain(ac, dst, t, 1500, 0.6, 0.8, 0.2);
    smp(ac, 'punch', t, 0.3, 0.8 * r);
    const n = noise(ac), f = ac.createBiquadFilter(), g = amp0(ac);
    f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.setValueAtTime(1700 * r, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.05); g.gain.exponentialRampToValueAtTime(0.11, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0002, t + 1.05);
    n.connect(f).connect(g).connect(dst); n.start(t, Math.random() * 0.8); n.stop(t + 1.07);
    for (const [at, v] of [[0.2, 1], [0.29, 0.7], [0.36, 0.45], [0.42, 0.25]]) for (const [h, k] of [[610, 0.07], [1490, 0.045], [2380, 0.02]]) ring(ac, t + at, h * r, 0.07, k * v);
    return 1.1;
  },
  // 먹보 통: 음식이 날아들고(0.34초, kitchendraw.js GULP) → 목으로 "꿀-꺽" → 배를 두드리듯 한 박자 쉬고 → 깡통 배에서 "끄으윽"
  gulp(ac, t) {
    const r = 0.95 + Math.random() * 0.1, u = t + 0.34, b = t + 0.8, home = dst;
    hiss(ac, t + 0.04, 0.28, 'bandpass', 500, 1300, 0.07, 1);
    // 꿀: 목이 좁아지며 내려가고, 꺽: 넘어가며 톡 올라온다
    slide(ac, 520 * r, 190, u, 0.1, 'sine', 0.5); grain(ac, dst, u, 620, 1.4, 0.5, 0.035);
    slide(ac, 170 * r, 400, u + 0.13, 0.07, 'sine', 0.55); slide(ac, 120, 70, u + 0.15, 0.1, 'sine', 0.3); grain(ac, dst, u + 0.19, 900, 2, 0.3, 0.02);
    smp(ac, 'soft', u, 0.35, 0.75);
    // 트림: 거칠게 떨리는 목청(톱니)이 "그으윽" 입 모양을 지난다
    const D = 0.42, o = ac.createOscillator(), am = ac.createGain(), rough = ac.createOscillator(), rg = ac.createGain(), g = amp0(ac);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(82 * r, b); o.frequency.linearRampToValueAtTime(112 * r, b + 0.12); o.frequency.linearRampToValueAtTime(66 * r, b + D);
    rough.type = 'triangle'; rough.frequency.setValueAtTime(33, b); rough.frequency.linearRampToValueAtTime(21, b + D);
    am.gain.value = 0.62; rg.gain.value = 0.38; rough.connect(rg).connect(am.gain);
    g.gain.setValueAtTime(0, b); g.gain.linearRampToValueAtTime(1, b + 0.04); g.gain.setValueAtTime(1, b + 0.2); g.gain.linearRampToValueAtTime(0, b + D);
    for (const [f0, f1, q, v] of [[330, 480, 3, 0.95], [820, 640, 5, 0.7], [1500, 1150, 6, 0.2]]) {
      const f = ac.createBiquadFilter(), fg = ac.createGain(); f.type = 'bandpass'; f.Q.value = q; fg.gain.value = v;
      f.frequency.setValueAtTime(f0 * r, b); f.frequency.linearRampToValueAtTime(f1 * r, b + 0.15); f.frequency.linearRampToValueAtTime(f0 * 0.9 * r, b + D);
      o.connect(f).connect(fg).connect(am);
    }
    am.connect(g).connect(home);
    o.start(b); o.stop(b + D + 0.01); rough.start(b); rough.stop(b + D + 0.01);
    for (const [f, v] of [[287, 0.06], [655, 0.03]]) ring(ac, b + D - 0.05, f * r, 0.16, v);   // 빈 깡통 배의 울림
    return 1.35;
  },
  // 천 걷기: 잡아채는 "휙" → 공중에서 "파라락" 펄럭인다. 가장 큰 때는 0.13초쯤(fx.js unveil의 빛과 함께)
  whisk(ac, t) {
    const r = 0.88 + Math.random() * 0.24;
    const n = noise(ac), f = ac.createBiquadFilter(), g = amp0(ac);
    f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(420 * r, t); f.frequency.exponentialRampToValueAtTime(2300 * r, t + 0.14); f.frequency.exponentialRampToValueAtTime(900 * r, t + 0.32);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.07); g.gain.linearRampToValueAtTime(0.95, t + 0.13); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.33);
    n.connect(f).connect(g).connect(dst); n.start(t, Math.random() * 1.5); n.stop(t + 0.34);
    rustle(ac, t, 'bandpass', 1500 * r, 3000 * r, 0.7, [[0.1, 0.5], [0.15, 1], [0.3, 0.2], [0.42, 0]]);   // 올이 스치는 결
    slide(ac, 210 * r, 95, t + 0.12, 0.09, 'sine', 0.26);                 // 두꺼운 천이 공기를 "펑" 친다
    for (const [at, v] of [[0.2, 0.5], [0.262, 0.36], [0.32, 0.22], [0.375, 0.12]]) grain(ac, dst, t + at, 560 * r, 0.8, v, 0.045);
    return 0.45;
  },
  // 은쟁반 뚜껑(kitchenui.js reward의 그림): 쟁반 위에서 "달그락" → 0.4초에 "스르챙-" 열려 크고 맑게 울린다
  lid(ac, t) {
    const r = 0.99 + Math.random() * 0.02, u = t + 0.4;
    // 두꺼운 은 그릇: 낮은 두 음은 무게, 위는 맑은 울림. 짝지은 음이 살짝 어긋나 일렁인다
    const DOME = [[262, 0.17, 0.5], [523, 0.17, 0.9], [1174, 0.18, 1.95], [1177.5, 0.07, 1.7], [1687, 0.05, 0.8], [2093, 0.11, 1.3], [2100, 0.04, 1.1], [3320, 0.06, 0.7], [4790, 0.035, 0.4], [6900, 0.015, 0.18]];
    for (const [at, v, h] of [[0, 0.24, 1], [0.1, 0.32, 1.06], [0.19, 0.22, 0.97], [0.26, 0.28, 1.04]]) {
      for (const [f, k, d] of DOME.slice(1)) ring(ac, t + at, f * h * r, Math.min(0.09, d * 0.1), k * v);   // 손에 눌려 울림이 짧다
      grain(ac, dst, t + at, 2600, 1, 0.5 * v, 0.02);
    }
    // 쟁반 가장자리를 스치며 떨어지는 "스르"
    hiss(ac, u - 0.1, 0.18, 'bandpass', 2600, 5200, 0.14, 1.6);
    for (const [f, k, d] of DOME) ring(ac, u, f * r, d, k);
    grain(ac, dst, u, 3000, 0.7, 0.45, 0.025);
    slide(ac, 170, 80, u, 0.14, 'sine', 0.3);
    smp(ac, 'metalHeavy', u, 0.28, 1.1); smp(ac, 'ring', u, 0.16, 1.2);
    return 2;
  },
  // 재료가 그릇에 담김: 말랑한 "톡" + 그릇이 작게 "통"
  put(ac, t) {
    const r = 0.92 + Math.random() * 0.16;
    slide(ac, 360 * r, 170, t, 0.08, 'sine', 0.4);
    grain(ac, dst, t, 800, 0.9, 0.5, 0.03);
    for (const [f, v, d] of [[690, 0.12, 0.13], [1510, 0.06, 0.12], [2480, 0.025, 0.07]]) ring(ac, t + 0.012, f * r, d, v);
    smp(ac, 'soft', t, 0.2, 1.1);
    return 0.2;
  },
  // 재료가 모자람: 나무 그릇을 두 번 "똑… 또옥?" 끝이 살짝 올라가 묻는 것처럼
  short(ac, t) {
    for (const [at, f, v] of [[0, 392, 0.8], [0.15, 494, 1]]) {
      const u = t + at;
      for (const [h, k, d] of [[1, 0.3, 0.26], [2.76, 0.07, 0.09], [0.5, 0.08, 0.14]]) ring(ac, u, f * h, d, k * v);
      grain(ac, dst, u, 900, 1.2, 0.22 * v, 0.016);
    }
    return 0.45;
  },
  // 주문과 다른 음식: 손님이 고개를 저으며 입을 다물고 "으음, 음"(부드럽게, 끝을 낮추되 화난 목소리는 아니게)
  no(ac, t) {
    const r = 0.95 + Math.random() * 0.1;
    for (const [at, f0, f1, f2, D, v] of [[0, 262, 330, 294, 0.24, 1], [0.27, 277, 294, 247, 0.26, 0.85]]) {
      const u = t + at, o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), bp = ac.createBiquadFilter(), g = amp0(ac), bg = ac.createGain();
      o.type = 'triangle'; o2.type = 'sawtooth';
      for (const x of [o, o2]) { x.frequency.setValueAtTime(f0 * r, u); x.frequency.linearRampToValueAtTime(f1 * r, u + D * 0.35); x.frequency.linearRampToValueAtTime(f2 * r, u + D); x.start(u); x.stop(u + D + 0.01); }
      lp.type = 'lowpass'; lp.frequency.value = 700; bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 2; bg.gain.value = 0.35;
      g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(0.3 * v, u + 0.045); g.gain.setValueAtTime(0.3 * v, u + D * 0.55); g.gain.linearRampToValueAtTime(0.03 * v, u + D * 0.88); g.gain.linearRampToValueAtTime(0, u + D);
      o.connect(lp); o2.connect(bp).connect(bg).connect(lp); lp.connect(g).connect(dst);
    }
    return 0.55;
  },

  // ── 드론 배달 마을 ──
  // 상자 뜯기: 테이프 "찌이익"(뜯을수록 빨라져 높아짐) → 끝이 "딱" → 골판지 뚜껑 두 장 "툭, 툭" → 작은 반짝. 첫 뚜껑은 0.25초(world.js가 상자 그림에 맞춘다)
  unwrap(ac, t) {
    const r = 0.94 + Math.random() * 0.12;
    rustle(ac, t, 'bandpass', 1500 * r, 3300 * r, 0.8, [[0.02, 1.0], [0.08, 0.75], [0.13, 1.25], [0.22, 1.8], [0.24, 0]], r);
    rustle(ac, t, 'bandpass', 420, 640, 1.2, [[0.03, 1.0], [0.21, 1.4], [0.24, 0]], 0.7 * r);   // 빈 상자가 같이 떤다
    tick(ac, t + 0.23, 2300, 0.35);
    for (const [at, v, f] of [[0.25, 1, 205 * r], [0.4, 0.6, 250 * r]]) {
      const u = t + at;
      rustle(ac, u - 0.09, 'bandpass', 700, 1500, 0.8, [[0.05, 0.2 * v], [0.09, 0]]);   // 접힌 데가 펴지며 "스윽"
      slide(ac, f, f * 0.7, u, 0.12, 'sine', 0.24 * v);
      ring(ac, u, f * 1.9, 0.1, 0.22 * v); ring(ac, u, f * 2.9, 0.06, 0.16 * v);
      grain(ac, dst, u, 950, 0.7, 0.6 * v, 0.06);
      smp(ac, 'soft', u, 0.25 * v, 1);
    }
    if (has('ting')) for (let i = 0; i < 3; i++) smp(ac, 'ting', t + 0.56 + i * 0.08, 0.14, 1.1 + i * 0.18);
    else sparkle(ac, t + 0.56, 3, 0.035, 2000, 3200);
    return 0.9;
  },
  // 우표 도장 "쾅!": 낮은 충격 + 나무 책상 울림 + 종이 눌리는 "착" → 책상 위 연필이 살짝 달그락
  stampHit(ac, t) {
    const r = 0.95 + Math.random() * 0.1;
    slide(ac, 165 * r, 48, t, 0.3, 'sine', 0.64);
    slide(ac, 620 * r, 250, t, 0.15, 'triangle', 0.5);   // 작은 스피커에서도 들리는 "쾅"
    // 책상 판의 울림: 높을수록 빨리 잦아든다
    for (const [f, v, d] of [[188, 0.2, 0.45], [327, 0.36, 0.42], [483, 0.36, 0.32], [742, 0.28, 0.2], [1180, 0.18, 0.11]]) ring(ac, t, f * r, d, v);
    grain(ac, dst, t, 1100, 0.6, 0.9, 0.06);
    rustle(ac, t + 0.006, 'highpass', 2600, 2000, 0.7, [[0.004, 0.9], [0.03, 0.4], [0.1, 0]]);
    smp(ac, 'punch', t, 0.5, 0.75 * r); smp(ac, 'thud', t, 0.45, 0.9 * r); smp(ac, 'knock', t, 0.6, 0.65 * r);
    for (const [at, v] of [[0.16, 0.08], [0.23, 0.05], [0.28, 0.03]]) { ring(ac, t + at, 1650 * r, 0.05, v); ring(ac, t + at, 2720 * r, 0.03, v * 0.6); }
    return 0.5;
  },
  // 비둘기 "푸드드득": 날개를 칠 때마다 공기 "푹" + 깃털 "샥". 점점 작고 먹먹하게 한쪽으로 멀어진다
  pigeon(ac, t) {
    const lp = ac.createBiquadFilter(), g = ac.createGain(), side = Math.random() < 0.5 ? -1 : 1, D = 1.35;
    const p = pan(ac, 0, dst), home = dst;
    if (p.pan) { p.pan.setValueAtTime(0, t); p.pan.linearRampToValueAtTime(0.7 * side, t + D); }
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(6500, t); lp.frequency.exponentialRampToValueAtTime(1300, t + D);
    g.gain.setValueAtTime(1, t); g.gain.setValueAtTime(1, t + 0.22); g.gain.exponentialRampToValueAtTime(0.03, t + D);
    lp.connect(g).connect(p); dst = lp;
    let at = 0;
    for (let i = 0; at < D - 0.12; i++) {
      const u = t + at, v = 0.8 + Math.random() * 0.3, f = 0.92 + Math.random() * 0.16;
      hiss(ac, u, 0.075, 'bandpass', 620 * f, 330 * f, 0.95 * v, 0.8);              // 내려치며 공기 "푹"
      if (i < 5) grain(ac, lp, u + 0.012, 1700, 0.8, 0.5 * v, 0.022);              // 날아오를 때는 날개끼리 부딪쳐 "탁"
      rustle(ac, u + 0.05, 'bandpass', 2300 * f, 3400 * f, 0.7, [[0.015, 0.34 * v], [0.05, 0]], 1.3);   // 올리며 깃털 "샥"
      at += 0.098 + i * 0.003 + Math.random() * 0.012;
    }
    dst = home;
    return D;
  },
  // 아기 오리 "꽥": 거친 목청(톱니)이 입 모양 셋을 지난다. 입이 열렸다 닫히며 음이 살짝 올랐다 떨어진다
  quack(ac, t) {
    const r = 0.94 + Math.random() * 0.12, D = 0.26;
    const o = ac.createOscillator(), rough = ac.createOscillator(), rg = ac.createGain(), am = ac.createGain(), g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(340 * r, t); o.frequency.exponentialRampToValueAtTime(455 * r, t + 0.05); o.frequency.exponentialRampToValueAtTime(290 * r, t + D);
    rough.type = 'triangle'; rough.frequency.value = 74; am.gain.value = 0.75; rg.gain.value = 0.25; rough.connect(rg).connect(am.gain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.014); g.gain.setValueAtTime(1, t + 0.1);
    g.gain.linearRampToValueAtTime(0.5, t + 0.19); g.gain.linearRampToValueAtTime(0, t + D);
    for (const [f0, f1, f2, q, v] of [[800, 1350, 1000, 5, 0.5], [1900, 2500, 2100, 7, 0.32], [3500, 3900, 3600, 6, 0.12]]) {
      const f = ac.createBiquadFilter(), fg = ac.createGain();
      f.type = 'bandpass'; f.Q.value = q; fg.gain.value = v;
      f.frequency.setValueAtTime(f0 * r, t); f.frequency.exponentialRampToValueAtTime(f1 * r, t + 0.08); f.frequency.exponentialRampToValueAtTime(f2 * r, t + D);
      o.connect(f).connect(fg).connect(am);
    }
    am.connect(g).connect(dst);
    o.start(t); o.stop(t + D + 0.01); rough.start(t); rough.stop(t + D + 0.01);
    hiss(ac, t, 0.07, 'bandpass', 1300, 1800, 0.06, 1.5);   // 부리가 열리는 숨
    return 0.3;
  },
  // 엘리베이터(lift는 랩에서 파츠를 드는 소리): 문이 "툭", 부드러운 모터가 올라가 느려지고 → 맑은 "땡"
  elevator(ac, t) {
    const T = 0.8, lp = ac.createBiquadFilter(), g = ac.createGain();
    slide(ac, 190, 105, t, 0.1, 'sine', 0.26); smp(ac, 'soft', t, 0.3, 0.8);
    lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.16); g.gain.setValueAtTime(0.5, t + T * 0.7); g.gain.linearRampToValueAtTime(0, t + T);
    lp.connect(g).connect(dst);
    for (const [h, type, v] of [[1, 'triangle', 0.2], [2.01, 'triangle', 0.13], [3, 'sine', 0.06], [4.02, 'sine', 0.03]]) {
      const o = ac.createOscillator(), og = ac.createGain(); o.type = type; og.gain.value = v;
      o.frequency.setValueAtTime(105 * h, t); o.frequency.exponentialRampToValueAtTime(205 * h, t + T * 0.65); o.frequency.exponentialRampToValueAtTime(180 * h, t + T);
      o.connect(og).connect(lp); o.start(t); o.stop(t + T + 0.02);
    }
    hiss(ac, t, T, 'bandpass', 380, 620, 0.14, 0.8);   // 줄과 바람
    const u = t + T;
    for (const [f, v, d] of [[1318.5, 0.14, 1.1], [1321, 0.05, 0.9], [2637, 0.05, 0.6], [3640, 0.03, 0.28], [7120, 0.015, 0.08]]) ring(ac, u, f, d, v);
    tick(ac, u, 4200, 0.06);
    return 1.5;
  },
  // 소방 종 "땡땡땡": 놋쇠 종을 추가 세 번 친다. 종의 여러 울림을 겹치고 바탕음은 두 개를 살짝 어긋내 일렁이게
  bell(ac, t) {
    const r = 0.98 + Math.random() * 0.04;
    for (const [at, v] of [[0, 0.8], [0.28, 0.9], [0.56, 1]]) {
      const u = t + at;
      for (const [f, a, d] of [[440, 0.07, 1.0], [880, 0.17, 1.1], [883.5, 0.1, 1.0], [1050, 0.13, 0.7], [1325, 0.06, 0.45], [1765, 0.17, 0.6], [2360, 0.09, 0.3], [2660, 0.08, 0.24], [3600, 0.05, 0.13]]) ring(ac, u, f * r, d, a * v);
      grain(ac, dst, u, 3800, 1.2, 0.3 * v, 0.018);   // 추가 부딪는 "깡"
    }
    return 1.6;
  },
  // 연기에 물: 물이 "촤" 닿고 → "치이익" 김이 오르며 잦아들고 → 물방울 "톡"
  douse(ac, t) {
    const r = 0.94 + Math.random() * 0.12;
    hiss(ac, t, 0.26, 'bandpass', 1500 * r, 700, 0.6, 0.7);
    slide(ac, 230, 110, t, 0.16, 'sine', 0.22);   // 불이 "푹" 꺼진다
    for (let i = 0; i < 3; i++) bubble(ac, dst, t + 0.03 + i * 0.05, 0.1);
    const n = noise(ac), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.setValueAtTime(4800 * r, t + 0.04); f.frequency.exponentialRampToValueAtTime(2300, t + 1.15);
    g.gain.setValueAtTime(0, t + 0.04); g.gain.linearRampToValueAtTime(0.36, t + 0.1); g.gain.linearRampToValueAtTime(0.24, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.15);
    n.connect(f).connect(g).connect(dst); n.start(t + 0.04, Math.random() * 0.8); n.stop(t + 1.17);
    rustle(ac, t + 0.06, 'bandpass', 3600, 2200, 0.7, [[0.05, 0.6], [0.35, 0.4], [0.8, 0.12], [1.05, 0]], 0.9);   // 숯이 타닥
    bubble(ac, dst, t + 1.1, 0.12);
    return 1.25;
  },
};
export const SFX_NAMES = Object.keys(SFX);
// 녹음 조각을 쓰는 묶음(sfx.json에 있어야 한다)
export const SAMPLE_FAMILIES = ['clunk', 'ring', 'metalHeavy', 'clack', 'soft', 'knock', 'thud', 'punch', 'glassCrack', 'ting', 'mining', 'crumble',
  'field', 'laser', 'foot', 'click', 'switch', 'drop', 'confirm', 'rise', 'bong', 'thrust', 'motor', 'engine'];

// 소리마다 크기 맞춤(dB): [녹음이 있을 때, 합성만일 때]. render_demos.py --levels로 잰 크기를 목표에 맞춘 값이다.
// 목표(가장 큰 30ms): 노바 목소리(약 -10dB)보다 작게. 큰 순간 -12~-14, 보통 -15~-18, 작은 버튼 -20~-24
const LEVEL = {
  clack: [4.6, 6.0], eject: [2.7, 9.2], whoosh: [0.8, 8.7], land: [3.4, 12.7], bump: [3.9, 9.7], laser: [0.8, 18.0],
  pop: [6.4, 6.4], firework: [5.5, 6.4], chime: [3.1, 3.1], fanfare: [9.1, 13.0], splash: [0.8, 0.5], drill: [-0.7, 0.2],
  boxopen: [-4.0, 13.2], funny: [3.7, 3.7], power: [-2.7, 7.2], lift: [-4.2, 15.4], snap: [7.9, 15.5], ui: [10.0, 22],
  newpart: [-3.3, 10.4], beam: [-0.9, 11.6], claw: [-0.5, 16.2], pickup: [11.1, 12.3], goal: [1.6, 5.1], switch: [-3.6, 16.2],
  rocket: [4.4, 5.7], rocketgun: [4.4, 7.3], melt: [-0.7, 16.9], sizzle: [13.9, 14.6], crumble: [3.2, 9.6], geyser: [3.7, 5.7],
  step: [9.4, 9.9], shutter: [6, 6], page: [7, 7], whale: [-4, -4], drone: [3, 3], charge: [3, 3],
  flip: [2, 2], plate: [5, 5], doorbell: [4, 4], yum: [5, 5],
  unwrap: [0, 0], stampHit: [-2, -1.5], pigeon: [9.5, 9.5], quack: [5.5, 5.5], elevator: [-1, -1], bell: [-3.3, -3.3], douse: [1, 1],
  mixer: [-7.5, -7], bubble: [2, 2], ding: [-2.7, -2.7], poof: [-6, -6], gulp: [-4, -3], whisk: [-3.5, -3.5], lid: [-4.2, -4.2], put: [-1.5, -1], short: [-3.7, -3.7], no: [-6.2, -6.2],   // 이 줄은 소리 길이 이미 켜진 채로 쟀다(게임처럼)
};
const CLEAN = new Set(['mixer', 'bubble', 'ding', 'poof', 'gulp', 'whisk', 'lid', 'put', 'short', 'no']);   // amp0 참고
const dB = v => Math.pow(10, v / 20);

// 같은 소리는 0.06초에 한 번만, 한꺼번에 8개까지만(시끄럽게 쌓이지 않게)
const GAP = 0.06, MAX_ON = 8;
const lastAt = {}, ends = new Float64Array(MAX_ON), ringing = [];   // ringing: 자리마다 지금 나는 소리 { name, trim }
const stats = { played: 0, dropped: 0, recent: [] };   // recent: 마지막에 부른 소리 이름들(테스트용)
function play(ac, name, o) {
  const t = ac.currentTime;
  stats.recent.push(name);
  if (stats.recent.length > 12) stats.recent.shift();
  if (t - (lastAt[name] ?? -1) < GAP) { stats.dropped++; return; }
  let k = -1;
  for (let i = 0; i < MAX_ON; i++) if (ends[i] <= t) { k = i; break; }
  if (k < 0) { stats.dropped++; return; }
  lastAt[name] = t;
  try {
    const b = getBus(ac), lv = LEVEL[name], trim = lv ? ac.createGain() : null;
    dst = b.fx;
    if (trim) { trim.connect(b.fx); dst = trim; }
    usedSample = false; clean = CLEAN.has(name);
    ends[k] = t + (SFX[name](ac, t + 0.01, o || NONE) || 0.3);
    // 크기 맞춤은 이 소리가 녹음 조각을 실제로 썼는지로 고른다(묶음 하나가 빠져 합성으로 나도 알맞은 크기)
    if (trim) trim.gain.value = dB(usedSample ? lv[0] : lv[1]);
    ringing[k] = { name, trim };
    stats.played++;
  } catch { /* 소리 실패는 무시 */ }
  clean = false;
}

// 나는 중인 한 번 소리를 0.12초 동안 줄이고 멈춘다
export function stopSfx(name) {
  ringing.forEach((s, k) => {
    if (!s || s.name !== name || !s.trim) return;
    ringing[k] = null;
    try { const t = s.trim.context.currentTime; s.trim.gain.setTargetAtTime(0, t, FADE); ends[k] = Math.min(ends[k], t + 0.2); } catch { /* 무시 */ }
  });
}

// name: SFX_NAMES 중 하나. o: 소리마다 쓰는 값(snap은 {slot, body})
export function sfx(name, o) {
  if (muted || !SFX[name]) return;
  const ac = audio(); if (!ac) return;
  if (!live(ac)) {
    // 잠금을 막 풀고 있으면(첫 터치) 풀리자마자 낸다
    if (pend && performance.now() - pendAt < 600) pend.then(() => { if (!muted && live(ac)) play(ac, name, o); });
    return;
  }
  play(ac, name, o);
}

// ---------- 계속 나는 소리(고리) ----------
// setLoop(name, {gain 0~1, rate 0~1.3, soft, hot})를 매 프레임 불러 값을 바꾼다(처음 부르면 시작).
// 크기·음높이는 0.12초쯤에 걸쳐 부드럽게 바뀐다(딸깍 소리 없게). stopLoop·stopLoops는 0.12초 동안 줄이고 멈춘다.
// 소리를 끄거나, 화면이 숨으면(앱 전환) 모두 멈춘다. 탐험 화면이 매 프레임 다시 부르니 돌아오면 다시 난다.
const FADE = 0.04;   // 시간 상수(초): 3배(0.12초)면 95% 바뀐다
const loops = new Map();
let hidden = false;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v) || 0;

// 고리 하나의 뼈대: amp(크기) → out. 안의 소리는 srcs에 모아 두었다가 함께 멈춘다
function rig(ac, out, vol) {
  const amp = ac.createGain(); amp.gain.value = 0; amp.connect(out);
  const L = { ac, amp, vol, srcs: [], g: -1, r: -1, acc: 0, last: ac.currentTime };
  L.run = node => { node.start(ac.currentTime); L.srcs.push(node); return node; };
  L.level = (gain, t) => {
    const v = clamp(gain, 0, 1) * vol;
    if (Math.abs(v - L.g) > 0.015 * vol || (v === 0 && L.g > 0)) { L.g = v; amp.gain.setTargetAtTime(v, t, FADE); }
  };
  L.stop = t => {
    amp.gain.cancelScheduledValues(t);
    amp.gain.setTargetAtTime(0, t, FADE);
    for (const s of L.srcs) { try { s.stop(t + 0.5); } catch { /* 무시 */ } }
  };
  return L;
}
function osc(L, type, freq, to) {
  const o = L.ac.createOscillator(); o.type = type; o.frequency.value = freq; o.connect(to); return L.run(o);
}
function gainNode(ac, v, to) { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; }
function filt(ac, type, freq, q, to) { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(to); return f; }
// LFO: 느린 떨림으로 param을 흔든다
function lfo(L, freq, depth, param, type = 'sine') {
  const o = L.ac.createOscillator(); o.type = type; o.frequency.value = freq;
  o.connect(gainNode(L.ac, depth, param));
  return L.run(o);
}
function noiseLoop(L, to) { const n = noise(L.ac); n.loop = true; n.connect(to); n.start(L.ac.currentTime, Math.random() * 1.8); L.srcs.push(n); return n; }
function sampleLoop(L, fam, to, rate) { const s = loopSrc(L.ac, fam, to, rate); if (s) L.srcs.push(s); return s; }
const setP = (p, v, t) => p.setTargetAtTime(v, t, FADE);

const LOOPS = {
  // 바퀴: 모터 "위이잉"(빠를수록 높게) + 자갈 "자글자글"(빠를수록 촘촘). 모래(soft)는 더 부드럽고 쉿 소리
  wheel(ac, out) {
    const L = rig(ac, out, 0.55);
    const mg = filt(ac, 'highpass', 160, 0.7, gainNode(ac, 0.5, L.amp));   // 작은 스피커가 못 내는 웅웅은 뺀다
    const m = sampleLoop(L, 'motor', mg, 0.6);
    let pitch;
    if (m) pitch = r => setP(m.playbackRate, 0.55 + 0.6 * r, L.ac.currentTime);
    else {
      const o = osc(L, 'sawtooth', 70, filt(ac, 'lowpass', 650, 0.7, gainNode(ac, 0.5, mg)));
      pitch = r => setP(o.frequency, 60 + 110 * r, L.ac.currentTime);
    }
    L.set = (p, t, dt) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) > 0.02) { L.r = r; pitch(r); }
      L.acc += dt * (p.soft ? 10 + r * 20 : r * 22);   // 모래는 느려도 쉬익쉬익 계속
      for (; L.acc >= 1; L.acc--) {
        if (L.g > 0.01) grain(ac, L.amp, t + Math.random() * 0.03, p.soft ? 3000 : 1500, p.soft ? 0.7 : 1.4, (p.soft ? 0.3 : 0.45) * (0.5 + Math.random() * 0.5), p.soft ? 0.06 : 0.025);
      }
    };
    return L;
  },
  // 무한궤도: 낮은 엔진 "웅" + 마디 "철컥철컥"(빠를수록 촘촘)
  tread(ac, out) {
    const L = rig(ac, out, 0.45);
    const eg = filt(ac, 'highpass', 110, 0.7, gainNode(ac, 0.55, L.amp));
    const m = sampleLoop(L, 'engine', eg, 0.6);
    const mo = sampleLoop(L, 'motor', filt(ac, 'highpass', 160, 0.7, gainNode(ac, 0.22, L.amp)), 0.4);   // 가운데 소리(작은 스피커)
    let pitch;
    if (m) pitch = r => { const t = L.ac.currentTime; setP(m.playbackRate, 0.6 + 0.45 * r, t); if (mo) setP(mo.playbackRate, 0.4 + 0.35 * r, t); };
    else {
      const o = osc(L, 'sawtooth', 45, filt(ac, 'lowpass', 380, 0.7, gainNode(ac, 0.6, eg)));
      pitch = r => setP(o.frequency, 40 + 35 * r, L.ac.currentTime);
    }
    L.set = (p, t, dt) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) > 0.02) { L.r = r; pitch(r); }
      L.acc += dt * r * 7;
      for (; L.acc >= 1; L.acc--) {
        if (L.g < 0.01) continue;
        const at = t + Math.random() * 0.02;
        if (!smp(ac, 'clack', at, 0.35, 0.7, { to: L.amp })) { dst = L.amp; tick(ac, at, 1500, 0.4); }
      }
    };
    return L;
  },
  // 프로펠러: 날개 "후두두두"(바람 소리를 20~30번/초 떨게) + 작은 모터. 떠 있기만 해도 작게 돈다
  propeller(ac, out) {
    const L = rig(ac, out, 0.5);
    const am = gainNode(ac, 0.55, L.amp);
    noiseLoop(L, filt(ac, 'bandpass', 800, 0.8, am));
    const beat = lfo(L, 16, 0.45, am.gain);
    const wh = osc(L, 'triangle', 170, filt(ac, 'lowpass', 1200, 0.7, gainNode(ac, 0.12, L.amp)));
    const m = sampleLoop(L, 'motor', gainNode(ac, 0.15, L.amp), 1.3);
    L.set = (p, t) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) < 0.02) return;
      L.r = r;
      setP(beat.frequency, 14 + 14 * r, t);
      setP(wh.frequency, 140 + 180 * r, t);
      if (m) setP(m.playbackRate, 1.1 + 0.5 * r, t);
    };
    return L;
  },
  // 다리: 작은 서보 "위잉" + 걸음마다 "쿵"(빠를수록 촘촘)
  legs(ac, out) {
    const L = rig(ac, out, 0.9);
    const sv = osc(L, 'sawtooth', 160, filt(ac, 'bandpass', 900, 2, gainNode(ac, 0.04, L.amp)));
    L.set = (p, t, dt) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) > 0.02) { L.r = r; setP(sv.frequency, 140 + 120 * r, t); }
      L.acc += dt * (r > 0.02 ? 1.5 + 2.5 * r : 0);
      for (; L.acc >= 1; L.acc--) {
        if (L.g < 0.01) continue;
        const at = t + 0.01;
        dst = L.amp;
        if (!smp(ac, 'foot', at, 0.7, 0.85, { to: L.amp })) { slide(ac, 160, 60, at, 0.08, 'sine', 0.35); tick(ac, at, 700, 0.15); }
        servo(ac, at + 0.05, 0.12, 300, 520, 0.03);
      }
    };
    return L;
  },
  // 스크루로 땅 위: 웃기게 헛도는 "부르르르륵" + 꿀렁꿀렁
  screw(ac, out) {
    const L = rig(ac, out, 0.3);
    const o = osc(L, 'sawtooth', 55, filt(ac, 'lowpass', 450, 1, gainNode(ac, 0.4, L.amp)));
    lfo(L, 6, 12, o.frequency);
    const am = gainNode(ac, 0.25, L.amp);
    noiseLoop(L, filt(ac, 'lowpass', 750, 0.7, am));
    lfo(L, 4.5, 0.2, am.gain);
    L.set = (p, t, dt) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) > 0.02) { L.r = r; setP(o.frequency, 50 + 45 * r, t); }
      L.acc += dt * (r > 0.02 ? 2.5 + 3 * r : 0);
      for (; L.acc >= 1; L.acc--) {
        if (L.g < 0.01) continue;
        dst = L.amp; slide(ac, 280 + Math.random() * 80, 110, t + 0.01, 0.09, 'sine', 0.18);
      }
    };
    return L;
  },
  // 물속 스크루: 부드러운 낮은 프로펠러 "우우웅"(날개가 살짝 일렁임) + 물살 + 보글보글(빠를수록 높고 잦게)
  screwWater(ac, out) {
    const L = rig(ac, out, 0.3);
    const am = gainNode(ac, 0.8, L.amp);
    const beat = lfo(L, 7, 0.18, am.gain);
    const low = filt(ac, 'lowpass', 700, 0.7, am);
    const os = [[92, 'triangle', 0.3], [184.6, 'sine', 0.2], [277, 'sine', 0.09]].map(([f, type, v]) => [osc(L, type, f, gainNode(ac, v, low)), f]);
    noiseLoop(L, filt(ac, 'lowpass', 500, 0.7, gainNode(ac, 0.22, am)));   // 물살
    L.set = (p, t, dt) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) > 0.02) {
        L.r = r; setP(beat.frequency, 6 + 7 * r, t);
        for (const [o, f] of os) setP(o.frequency, f * (0.9 + 0.45 * r), t);
      }
      L.acc += dt * (3 + 8 * r);
      for (; L.acc >= 1; L.acc--) if (L.g > 0.01) bubble(ac, L.amp, t + Math.random() * 0.05, 0.05 + Math.random() * 0.08);
    };
    return L;
  },
  // 로켓 파츠로 땅에서 움직임: 낮은 엔진 + 약한 분사
  rocket(ac, out) {
    const L = rig(ac, out, 0.36);
    const m = sampleLoop(L, 'engine', gainNode(ac, 0.45, L.amp), 0.8);
    const th = sampleLoop(L, 'thrust', filt(ac, 'lowpass', 1300, 0.7, gainNode(ac, 0.25, L.amp)), 0.9);
    if (!m) { osc(L, 'sawtooth', 60, filt(ac, 'lowpass', 300, 0.7, gainNode(ac, 0.4, L.amp))); }
    if (!th) noiseLoop(L, filt(ac, 'lowpass', 500, 0.7, gainNode(ac, 0.3, L.amp)));
    L.set = (p, t) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1.3);
      if (Math.abs(r - L.r) < 0.02) return;
      L.r = r;
      if (m) setP(m.playbackRate, 0.8 + 0.4 * r, t);
    };
    return L;
  },
  // 랩에서 파츠를 끄는 동안: 홀로그램 "우우웅"(끄는 속도에 따라 살짝 높게, 맞는 자리 근처(hot)면 더 높게)
  hum(ac, out) {
    const L = rig(ac, out, 0.14);
    const trem = gainNode(ac, 0.75, L.amp);
    lfo(L, 5.5, 0.25, trem.gain);
    const os = [[196, 0.35], [294, 0.3], [297.5, 0.25]].map(([f, v]) => [osc(L, 'sine', f, gainNode(ac, v, trem)), f]);
    noiseLoop(L, filt(ac, 'bandpass', 2600, 6, gainNode(ac, 0.12, trem)));
    L.set = (p, t) => {
      L.level(p.gain, t);
      const r = clamp(p.rate, 0, 1) + (p.hot ? 0.5 : 0);
      if (Math.abs(r - L.r) < 0.02) return;
      L.r = r;
      for (const [o, f] of os) setP(o.frequency, f * (1 + 0.18 * r), t);
    };
    return L;
  },
  // 먼지 회오리 가까이: 휘도는 바람(가까울수록 크게)
  devil(ac, out) {
    const L = rig(ac, out, 0.3);
    const sw = gainNode(ac, 0.7, L.amp);
    const f = filt(ac, 'bandpass', 900, 1.3, sw);
    noiseLoop(L, f);
    lfo(L, 0.8, 500, f.frequency);
    lfo(L, 0.37, 0.3, sw.gain);
    L.set = (p, t) => L.level(p.gain, t);
    return L;
  },
  // 지글지글(가까운 팬이 굽는 동안): 기름 "치이" + 톡톡 튀는 알갱이. 가까울수록 크게(gain)
  sizzle(ac, out) {
    const L = rig(ac, out, 0.3);
    const am = gainNode(ac, 0.7, L.amp);
    noiseLoop(L, filt(ac, 'bandpass', 3400, 0.8, gainNode(ac, 0.42, am)));
    noiseLoop(L, filt(ac, 'bandpass', 1500, 1.2, gainNode(ac, 0.2, am)));   // 작은 스피커에서도 들리는 "자글"
    for (const [f, rate, v] of [[2500, 0.9, 1.3], [1300, 0.61, 0.9]]) {      // 기름이 자글자글 튀는 결(두 벌의 빠르기가 달라 되풀이가 안 들린다)
      const n = crackle(ac); n.playbackRate.value = rate; n.connect(filt(ac, 'bandpass', f, 0.7, gainNode(ac, v, am))); L.run(n);
    }
    lfo(L, 7.3, 0.12, am.gain); lfo(L, 1.7, 0.12, am.gain);
    L.set = (p, t, dt) => {
      L.level(p.gain, t);
      L.acc += dt * 20;
      for (; L.acc >= 1; L.acc--) {
        if (L.g > 0.01) grain(ac, L.amp, t + Math.random() * 0.05, 2600, 1.2, 0.25 + Math.random() * 0.55, 0.012 + Math.random() * 0.015);
      }
    };
    return L;
  },
};
export const LOOP_NAMES = Object.keys(LOOPS);

export function setLoop(name, p) {
  if (muted || hidden || !LOOPS[name]) return;
  const ac = audio(); if (!live(ac)) return;
  let L = loops.get(name);
  if (!L) {
    try { L = LOOPS[name](ac, getBus(ac).loops); } catch { return; }
    loops.set(name, L);
  }
  const t = ac.currentTime, dt = Math.min(0.1, Math.max(0, t - L.last));
  L.last = t;
  try { L.set(p || NONE, t, dt); } catch { /* 무시 */ }
}
const ON = { gain: 1, rate: 1 };
export function loop(name) { setLoop(name, ON); }
export function stopLoop(name) {
  const L = loops.get(name);
  if (!L) return;
  loops.delete(name);
  try { L.stop(L.ac.currentTime); } catch { /* 무시 */ }
}
export function stopLoops() { for (const n of [...loops.keys()]) stopLoop(n); }

// ---------- 배경 소리(지역마다) ----------
// ambient('mars')를 매 프레임 불러도 된다(이미 나고 있으면 그대로). ambient(null)이면 끈다.
// 소리를 끄거나 화면이 숨으면 멈췄다가, 다시 켜지면 이어서 난다.
const AMB = {
  // 화성: 아주 작은 낮은 바람, 느리게 불었다 잦아든다
  mars(ac, out) {
    const L = rig(ac, out, 1);
    const g1 = gainNode(ac, 0.55, L.amp);
    noiseLoop(L, filt(ac, 'lowpass', 380, 0.7, g1));
    lfo(L, 0.09, 0.4, g1.gain);
    const g2 = gainNode(ac, 0.3, L.amp);
    noiseLoop(L, filt(ac, 'bandpass', 700, 3, g2));            // 휘이잉(작은 스피커에서도 살짝)
    lfo(L, 0.055, 0.25, g2.gain);
    L.amp.gain.setTargetAtTime(0.25, ac.currentTime, 0.5);   // 1.5초쯤에 걸쳐 들어온다
    return L;
  },
  // 심해: 조용한 낮은 물속 울림 + 4~9초마다 작은 보글거림(tick: 매 프레임 ambient가 불러 준다)
  sea(ac, out) {
    const L = rig(ac, out, 1);
    const g1 = gainNode(ac, 0.6, L.amp);
    noiseLoop(L, filt(ac, 'lowpass', 220, 0.7, g1));
    lfo(L, 0.07, 0.25, g1.gain);
    const g2 = gainNode(ac, 0.22, L.amp);
    noiseLoop(L, filt(ac, 'bandpass', 420, 2.5, g2));          // 작은 스피커에서도 들리는 "우우"
    lfo(L, 0.043, 0.14, g2.gain);
    L.amp.gain.setTargetAtTime(0.3, ac.currentTime, 0.5);
    const gap = () => 4 + Math.random() * 5;
    let next = ac.currentTime + gap();
    L.tick = t => {
      if (t < next) return;
      next = t + gap();
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) bubble(ac, L.amp, t + 0.02 + i * 0.11 + Math.random() * 0.05, 0.3 + Math.random() * 0.25);
    };
    return L;
  },
  // 식당: 낮은 환풍기 + 4~10초마다 멀리서 그릇 달그락
  kitchen(ac, out) {
    const L = rig(ac, out, 1);
    const g1 = gainNode(ac, 0.55, L.amp);
    noiseLoop(L, filt(ac, 'lowpass', 260, 0.7, g1));
    lfo(L, 5.2, 0.05, g1.gain);                                  // 날개가 도는 느낌
    noiseLoop(L, filt(ac, 'bandpass', 520, 2, gainNode(ac, 0.2, L.amp)));   // 작은 스피커에서도 들리는 "우웅"
    osc(L, 'sine', 118, gainNode(ac, 0.05, L.amp));
    L.amp.gain.setTargetAtTime(0.32, ac.currentTime, 0.5);
    const gap = () => 4 + Math.random() * 6;
    let next = ac.currentTime + gap();
    L.tick = t => {
      if (t < next) return;
      next = t + gap();
      const n = 2 + Math.floor(Math.random() * 3);
      dst = L.amp;
      for (let i = 0; i < n; i++) {
        const at = t + 0.02 + i * 0.13 + Math.random() * 0.06, f = 1300 + Math.random() * 1200;
        tone(ac, f, at, 0.12, 'sine', 0.3 + Math.random() * 0.15);
        tone(ac, f * 1.53, at, 0.06, 'sine', 0.12);
      }
    };
    return L;
  },
  // 마을: 잔잔한 강물(낮은 물결 둘 + 얕은 데서 도르르) + 2.5~8초마다 새 한 마리가 다른 자리에서 운다.
  // 잡음 고리 둘은 빠르기가, 물결은 느린 떨림의 박자가 서로 달라 같은 모양이 돌아오지 않는다
  town(ac, out) {
    const L = rig(ac, out, 1);
    const g1 = gainNode(ac, 0.5, L.amp), g2 = gainNode(ac, 0.2, L.amp), g3 = gainNode(ac, 0.05, L.amp);
    const f2 = filt(ac, 'bandpass', 620, 0.9, g2);
    noiseLoop(L, filt(ac, 'lowpass', 330, 0.7, g1)).playbackRate.value = 0.83;
    noiseLoop(L, f2).playbackRate.value = 1.13;
    noiseLoop(L, filt(ac, 'bandpass', 1900, 0.7, g3)).playbackRate.value = 0.97;   // 물비늘
    lfo(L, 0.11, 0.2, g1.gain); lfo(L, 0.173, 0.08, g2.gain); lfo(L, 0.29, 160, f2.frequency); lfo(L, 0.067, 0.025, g3.gain);
    L.amp.gain.setTargetAtTime(0.22, ac.currentTime, 0.5);
    let next = ac.currentTime + 1 + Math.random() * 2, drip = next, last = -1;
    L.tick = t => {
      if (t >= drip) { drip = t + 0.25 + Math.random() * 1.1; bubble(ac, L.amp, t + 0.02, 0.08 + Math.random() * 0.14); }
      if (t < next) return;
      if (ducked) { next = t + 0.8 + Math.random(); return; }   // 노바가 말하는 동안에는 새로 울지 않는다
      next = t + 2.5 + Math.random() * 5.5;
      last = (last + 1 + Math.floor(Math.random() * (BIRDS.length - 1))) % BIRDS.length;   // 방금 운 새는 바로 또 울지 않는다
      // 멀수록 작고 먹먹하다. 건물에 부딪쳐 한 번 되돌아온다
      const far = Math.random(), x = (0.25 + Math.random() * 0.65) * (Math.random() < 0.5 ? -1 : 1);
      const air = filt(ac, 'lowpass', 7000 - 3000 * far, 0.5, pan(ac, x, L.amp));
      const echo = ac.createDelay(0.5); echo.delayTime.value = 0.11 + 0.1 * far; echo.connect(gainNode(ac, 0.12 + 0.16 * far, pan(ac, -x * 0.6, L.amp)));
      air.connect(echo);
      BIRDS[last](ac, air, t + 0.03, 0.36 - 0.18 * far, 0.92 + Math.random() * 0.16);
    };
    return L;
  },
};
// 마을의 새들: (ac, 보낼 곳, 시각, 크기, 음높이). 울 때마다 마디 수와 사이가 다르다. 노바 목소리보다 높은 데서 운다
const BIRDS = [
  // 참새 "짹, 짹짹"
  (ac, to, t, v, r) => {
    for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) {
      const k = r * (0.95 + Math.random() * 0.1);
      chirp(ac, to, t, 3500 * k, 5200 * k, 3300 * k, 0.07, v * (0.7 + Math.random() * 0.3));
      t += 0.13 + Math.random() * 0.16;
    }
  },
  // 박새 "쯔비 쯔비 쯔비"
  (ac, to, t, v, r) => {
    for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) {
      chirp(ac, to, t, 5600 * r, 5300 * r, 5000 * r, 0.08, v * 0.7);
      chirp(ac, to, t + 0.1, 4100 * r, 3900 * r, 3800 * r, 0.13, v);
      t += 0.3 + Math.random() * 0.04;
    }
  },
  // 휘파람처럼 "휘이, 호로로롱"
  (ac, to, t, v, r) => {
    chirp(ac, to, t, 2900 * r, 3500 * r, 3300 * r, 0.24, v * 0.8);
    for (let i = 0, n = 4 + Math.floor(Math.random() * 4); i < n; i++) chirp(ac, to, t + 0.32 + i * 0.075, 4000 * r - i * 110, 3500 * r - i * 110, 4100 * r - i * 110, 0.065, v * (1 - i * 0.08));
  },
  // 멀리서 작게 "찌르르르"
  (ac, to, t, v, r) => {
    for (let i = 0, n = 7 + Math.floor(Math.random() * 6); i < n; i++) chirp(ac, to, t + i * 0.052, 4700 * r, 5500 * r, 4500 * r, 0.04, v * 0.65 * Math.sin(Math.PI * (i + 1) / (n + 1)));
  },
];
let ambWant = null, amb = null;
export function ambient(name) {
  const want = AMB[name] ? name : null;
  if (want === ambWant && (amb || !want)) {
    if (amb && amb.tick) { try { amb.tick(amb.ac.currentTime); } catch { /* 무시 */ } }
    return;
  }
  ambWant = want;
  stopAmb();
  startAmb();
}
function startAmb() {
  if (!ambWant || amb || muted || hidden) return;
  const ac = audio(); if (!live(ac)) return;
  try { amb = AMB[ambWant](ac, getBus(ac).loops); amb.name = ambWant; } catch { amb = null; }
}
function stopAmb() {
  if (!amb) return;
  try { amb.stop(amb.ac.currentTime); } catch { /* 무시 */ }
  amb = null;
}

// 화면이 숨으면(앱 전환, 잠금) 고리와 배경 소리, 1.5초짜리 믹서를 멈추고, 돌아오면 배경 소리를 다시 낸다
function pageHidden(h) {
  hidden = !!h;
  if (hidden) { stopLoops(); stopSfx('mixer'); stopAmb(); } else startAmb();
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => pageHidden(document.hidden));

// 테스트·소리 듣기 판용
export const _pageHidden = pageHidden;
export const _duck = duck;
export function _state() {
  return {
    loops: [...loops.keys()], ambient: amb ? amb.name : null, ducked, sprite: !!sbuf, families: Object.keys(SEG),
    shift, played: stats.played, dropped: stats.dropped, recent: [...stats.recent], duckGain: bus && bus.duck ? bus.duck.gain : null,
  };
}
