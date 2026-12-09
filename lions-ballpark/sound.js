// 소리: 미리 녹음한 외침(voice.mp3 + voice.json)과 Web Audio로 만든 효과음
// 소리가 안 나는 상황(파일 실패, 아이패드 소리 잠김)에서도 게임이 멈추지 않게 모든 대기에 제한 시간을 둔다.

let ctx = null, buf = null, VO = {}, muted = false, quietMs = 400;
// 소리 없이 외침 하나를 기다리는 시간(테스트 모드에서 줄임)
export function setQuietMs(ms) { quietMs = ms; }
try { muted = localStorage.getItem('lions.mute') === '1'; } catch { /* 무시 */ }

export function _reset() { buf = null; VO = {}; }
export function _setContext(c) { ctx = c; }   // 테스트용
function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC(); } catch { ctx = null; }
  return ctx;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, sleep(ms)]);

export async function initSound(base = '') {
  const job = (async () => {
    const [vo, data] = await Promise.all([
      fetch(base + 'voice.json').then(r => (r.ok ? r.json() : null)),
      fetch(base + 'voice.mp3').then(r => (r.ok ? r.arrayBuffer() : null)),
    ]);
    if (!vo || !data) return;
    VO = vo;
    const ac = audio(); if (!ac) return;
    buf = await new Promise((res, rej) => {
      const p = ac.decodeAudioData(data, res, rej);
      if (p && p.then) p.then(res, rej);
    });
  })().catch(() => {});
  await withTimeout(job, 8000);
}

// 첫 터치 때 불러서 소리 잠금을 푼다(아이패드)
export function unlock() {
  const ac = audio(); if (!ac) return;
  // 'suspended'뿐 아니라 아이패드의 'interrupted'(전화·앱 전환 뒤)도 다시 켠다
  if (ac.state !== 'running' && ac.resume) ac.resume().catch(() => {});
  try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch { /* 무시 */ }
}

export function setMuted(b, save = true) { muted = !!b; if (save) try { localStorage.setItem('lions.mute', muted ? '1' : '0'); } catch { /* 무시 */ } }
export const isMuted = () => muted;

function playKey(k) {
  const seg = VO[k];
  if (muted || !buf || !seg || !ctx || ctx.state !== 'running') return sleep(quietMs);
  const [st, d] = seg;
  return withTimeout(new Promise(res => {
    try {
      const src = ctx.createBufferSource(); src.buffer = buf;
      const g = ctx.createGain(); g.gain.value = 1;
      src.connect(g).connect(ctx.destination);
      src.onended = res;
      src.start(0, st, d);
    } catch { res(); }
  }), (d + 1.5) * 1000);
}

// 차례로 말하기. 하나가 끝나야 다음.
export async function say(keys) {
  for (const k of keys) await playKey(k);
}

// ---------- 효과음 ----------
function noise(ac, sec) {
  const b = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * sec)), ac.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = b; return s;
}
function env(ac, node, t, peak, attack, decay) {
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  node.connect(g).connect(ac.destination); return g;
}
function tone(ac, freq, t, dur, type = 'triangle', vol = 0.18) {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  env(ac, o, t, vol, 0.01, dur); o.start(t); o.stop(t + dur + 0.05);
}
function crowd(ac, t, sec, vol) {
  const n = noise(ac, sec); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6;
  n.connect(f);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + sec * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
  f.connect(g).connect(ac.destination); n.start(t); n.stop(t + sec);
}

// 공이 날아가는 소리: 음이 올라갔다 내려가는 "부우웅~"(뜬공), 짧게 내려가는 "쉬익"(라인드라이브)
function whoosh(ac, t, dur, f0, fTop, f1, vol) {
  const o = ac.createOscillator(); o.type = 'triangle';
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(fTop, t + dur * 0.45);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.12, dur * 0.2));
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
  // 바람 소리
  const n = noise(ac, dur); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(f0 * 3, t); f.frequency.exponentialRampToValueAtTime(fTop * 3, t + dur * 0.45); f.frequency.exponentialRampToValueAtTime(f1 * 3, t + dur);
  n.connect(f);
  const g2 = ac.createGain(); g2.gain.setValueAtTime(0.0001, t);
  g2.gain.exponentialRampToValueAtTime(vol * 0.9, t + dur * 0.3);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g2).connect(ac.destination); n.start(t); n.stop(t + dur);
}

export function sfx(name, opts = {}) {
  if (muted) return;
  const ac = audio(); if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + 0.01;
  try {
    if (name === 'bat') {
      // "딱!" 나무 배트: 높은 딱 소리 + 짧은 울림. 번트는 작게 "톡"
      const v = opts.soft ? 0.35 : 1;
      const n = noise(ac, 0.08); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.5; n.connect(f);
      env(ac, f, t, 0.95 * v, 0.001, 0.07); n.start(t); n.stop(t + 0.09);
      tone(ac, opts.soft ? 900 : 1450, t, 0.09, 'square', 0.14 * v);
      tone(ac, 520, t, 0.18, 'triangle', 0.22 * v);
    } else if (name === 'fly') {
      const dur = Math.max(0.3, opts.dur || 2), hi = 520 + Math.min(1, (opts.peak || 380) / 560) * 380;
      whoosh(ac, t + 0.05, dur, 240, hi, 170, 0.09);
    } else if (name === 'liner') {
      whoosh(ac, t + 0.03, Math.max(0.25, opts.dur || 1), 700, 620, 300, 0.07);
    } else if (name === 'homer') {
      // 홈런 축하 나팔: 올라가는 화음 + 길게 끄는 마지막 음
      const notes = [[523, 0, .12], [659, .13, .12], [784, .26, .12], [1047, .39, .32], [988, .74, .1], [1047, .86, .7]];
      for (const [f, at, d] of notes) {
        for (const det of [-6, 6]) {
          const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t + at); o.detune.value = det;
          const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; o.connect(lp);
          env(ac, lp, t + at, 0.07, 0.02, d); o.start(t + at); o.stop(t + at + d + 0.06);
        }
      }
      crowd(ac, t + 0.2, 2.4, 0.4);
    } else if (name === 'bounce') {
      // 땅에 튀는 "통"
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      env(ac, o, t, 0.35, 0.002, 0.09); o.start(t); o.stop(t + 0.12);
      const n = noise(ac, 0.04); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; n.connect(f);
      env(ac, f, t, 0.25, 0.001, 0.035); n.start(t); n.stop(t + 0.05);
    } else if (name === 'mitt') {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.1);
      env(ac, o, t, 0.6, 0.003, 0.12); o.start(t); o.stop(t + 0.16);
      const n = noise(ac, 0.05); env(ac, n, t, 0.25, 0.001, 0.04); n.start(t); n.stop(t + 0.05);
    } else if (name === 'cheer') {
      // 안타 환호: 장타일수록 길고 크게 + 짧은 "따단!"
      const n = opts.size || 1;
      crowd(ac, t, 1.2 + 0.4 * n, 0.25 + 0.08 * n);
      [659, 784, 1047].slice(0, n).forEach((f, i) => tone(ac, f, t + 0.05 + i * 0.1, 0.12, 'square', 0.06));
      if (n > 1) tone(ac, 1319, t + 0.05 + n * 0.1, 0.25, 'square', 0.06);
    }
    else if (name === 'bigCheer') { crowd(ac, t, 3.2, 0.6); crowd(ac, t + 0.2, 2.8, 0.35); }
    else if (name === 'firework') {
      const n = noise(ac, 0.5); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; n.connect(f);
      env(ac, f, t, 0.5, 0.005, 0.45); n.start(t); n.stop(t + 0.5);
    } else if (name === 'organ') {
      [392, 523, 659, 784].forEach((fq, i) => tone(ac, fq, t + i * 0.14, 0.16, 'square', 0.08));
      tone(ac, 1046, t + 0.6, 0.45, 'square', 0.09);
    }
  } catch { /* 소리 실패는 무시 */ }
}
