// 소리: 미리 녹음한 노바 목소리(voice.mp3 + voice.json {키: [시작, 길이]})와 Web Audio로 만든 효과음.
// 라이온즈 야구장 sound.js와 같은 구조다. 파일이 없거나 아이패드 소리가 잠겨 있어도
// 게임이 멈추지 않게 모든 대기에 제한 시간을 둔다.
// 소리 켜고 끄기는 저장(Progress.muted)이 기준이다. app.js가 setMuted로 알려 준다.

let ctx = null, buf = null, VO = {}, muted = false, quietMs = 0;
let cur = null;   // 지금 나오는 목소리 { src, done }

// 목소리를 못 낼 때 playVoice가 기다리는 시간(기본 0 = 바로 끝남)
export function setQuietMs(ms) { quietMs = ms; }
export function _reset() { buf = null; VO = {}; }
export function _setContext(c) { ctx = c; }   // 테스트용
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

// 첫 터치 때 불러서 소리 잠금을 푼다(아이패드). 여러 번 불러도 괜찮다.
export function unlock() {
  const ac = audio(); if (!ac || ac.state === 'running') return;
  // 'suspended'뿐 아니라 아이패드의 'interrupted'(전화·앱 전환 뒤)도 다시 켠다
  if (ac.resume) ac.resume().catch(() => {});
  try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch { /* 무시 */ }
}

export function setMuted(b) { muted = !!b; if (muted) stopVoice(); }
export const isMuted = () => muted;

// 이 대사를 지금 목소리로 낼 수 있나(녹음이 있고, 소리가 켜져 있고, 잠금이 풀렸나)
// voice.json이 깨져 있어도 넘어가게 [시작, 길이] 숫자 두 개인지 확인한다
export function canPlay(key) {
  const seg = VO[key];
  const okSeg = Array.isArray(seg) && seg.length >= 2 && Number.isFinite(seg[0]) && Number.isFinite(seg[1]) && seg[0] >= 0 && seg[1] > 0;
  return !muted && !!buf && okSeg && !!ctx && ctx.state === 'running';
}

// 대사 하나 재생: 구간 길이 + 0.15초 뒤에 끝난다. 못 내면 바로(quietMs 뒤) 끝난다.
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
    // onended에 기대지 않고 시간으로 끝낸다(아이패드에서 onended가 안 올 때가 있음)
    setTimeout(() => { if (cur === me) cur = null; res(); }, (d + 0.15) * 1000);
  });
}

// 나오는 목소리를 멈추고, 기다리던 쪽도 바로 끝나게 한다
export function stopVoice() {
  const c = cur; cur = null;
  if (!c) return;
  try { c.src && c.src.stop(); } catch { /* 이미 멈춤 */ }
  c.done();
}

// ---------- 효과음 (합성) ----------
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
// 음높이가 f0 → f1로 미끄러지는 소리
function slide(ac, f0, f1, t, dur, type = 'sine', vol = 0.2) {
  const o = ac.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(ac, o, t, vol, 0.005, dur); o.start(t); o.stop(t + dur + 0.05);
}
// 걸러 낸 잡음(바람, 물, 먼지)
function hiss(ac, t, dur, type, f0, f1, vol, q = 1) {
  const n = noise(ac, dur); const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  n.connect(f);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g).connect(ac.destination); n.start(t); n.stop(t + dur);
}
// 짧은 금속 "딱"
function tick(ac, t, freq, vol) {
  const n = noise(ac, 0.05); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2; n.connect(f);
  env(ac, f, t, vol, 0.001, 0.045); n.start(t); n.stop(t + 0.06);
}

const SFX = {
  // 철컥: 파츠가 자리에 붙음
  clack(ac, t) {
    tick(ac, t, 3200, 0.7); tick(ac, t + 0.07, 2200, 0.8);
    slide(ac, 340, 160, t + 0.07, 0.1, 'square', 0.08);
  },
  // 튕김: 파츠가 떨어져 날아감
  eject(ac, t) { tick(ac, t, 2600, 0.5); slide(ac, 300, 900, t + 0.02, 0.22, 'triangle', 0.16); },
  // 이륙·출동 바람
  whoosh(ac, t) { hiss(ac, t, 0.7, 'bandpass', 400, 2400, 0.5, 1.2); slide(ac, 180, 520, t, 0.6, 'triangle', 0.07); },
  // 착지 "쿵"
  land(ac, t) {
    slide(ac, 150, 45, t, 0.3, 'sine', 0.6);
    hiss(ac, t, 0.35, 'lowpass', 900, 200, 0.35);
  },
  // 못 가는 곳에 살짝 튕김 "통"
  bump(ac, t) { slide(ac, 260, 110, t, 0.1, 'sine', 0.35); tick(ac, t, 900, 0.25); },
  // 레이저 "삐융"
  laser(ac, t) {
    slide(ac, 1800, 320, t, 0.35, 'sawtooth', 0.07);
    slide(ac, 1810, 330, t, 0.35, 'square', 0.04);
  },
  // 뽁(놀거리, 거품, 물건 집기)
  pop(ac, t) { slide(ac, 420, 1100, t, 0.07, 'sine', 0.3); },
  // 불꽃 "쾅" + 반짝이
  firework(ac, t) {
    hiss(ac, t, 0.6, 'lowpass', 1600, 300, 0.55);
    slide(ac, 120, 40, t, 0.35, 'sine', 0.4);
    for (let i = 0; i < 6; i++) tone(ac, 1800 + Math.random() * 1600, t + 0.15 + i * 0.07, 0.08, 'sine', 0.05);
  },
  // 띠링: 목표 하나 달성, 새 파츠
  chime(ac, t) { [1047, 1319, 1568].forEach((f, i) => tone(ac, f, t + i * 0.09, 0.35, 'sine', 0.13)); },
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
  },
  // 첨벙
  splash(ac, t) {
    hiss(ac, t, 0.5, 'bandpass', 2400, 600, 0.6, 0.8);
    for (let i = 0; i < 4; i++) slide(ac, 500 + Math.random() * 500, 1400, t + 0.05 + i * 0.06, 0.06, 'sine', 0.12);
  },
  // 드릴 "드르르륵"
  drill(ac, t) {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.7);
    const lfo = ac.createOscillator(); lfo.frequency.value = 28;
    const lg = ac.createGain(); lg.gain.value = 0.5; lfo.connect(lg);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.04); g.gain.setValueAtTime(0.12, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    lg.connect(g.gain);
    o.connect(g).connect(ac.destination);
    o.start(t); o.stop(t + 0.8); lfo.start(t); lfo.stop(t + 0.8);
    hiss(ac, t, 0.75, 'bandpass', 1800, 2200, 0.18, 2);
  },
  // 상자 열림: 딸깍 + 올라가는 반짝
  boxopen(ac, t) {
    tick(ac, t, 1800, 0.6);
    [784, 988, 1175, 1568].forEach((f, i) => tone(ac, f, t + 0.12 + i * 0.08, 0.22, 'square', 0.06));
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
  },
};
export const SFX_NAMES = Object.keys(SFX);

export function sfx(name) {
  if (muted || !SFX[name]) return;
  const ac = audio(); if (!ac || ac.state !== 'running') return;
  try { SFX[name](ac, ac.currentTime + 0.01); } catch { /* 소리 실패는 무시 */ }
}
