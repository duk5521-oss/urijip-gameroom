// 효과음과 음악을 그 자리에서 만들어 낸다(소리 파일 없음)
const R = () => Math.random() * 2 - 1, sat = x => Math.tanh(x);
const lp = () => { let y = 0; return (x, k) => y += (x - y) * k; };
export function makeSound(getAc) {
  let ac, ok = false, out, wet, buf = {}, mus = null, musG, duck = 1, main, vox, talking = false;
  // 크기 맞추기: 목소리가 늘 가장 크게. MAIN은 효과음과 음악 전체, TALK는 누가 말하는 동안 줄이는 정도, VOX는 목소리
  const MAIN = .4, TALK = .55, VOX = 1.35, MUSIC = .45;
  const DEF = {
    // 주먹: 낮은 북 + 쇳소리 + 터지는 잡음
    hit: [.42, (t, s) => { const f = 46 + 170 * Math.exp(-t * 34); s.p += f / 44100; return sat(3.2 * Math.sin(s.p * 6.283) * Math.exp(-t * 11) + s.a(R(), .5) * 3.4 * Math.exp(-t * 32) + (Math.sin(t * 6.283 * 1130) + Math.sin(t * 6.283 * 1733) * .7 + Math.sin(t * 6.283 * 2611) * .5) * .28 * Math.exp(-t * 17)) * .95; }],
    heavy: [1.15, (t, s) => { const f = 30 + 150 * Math.exp(-t * 20); s.p += f / 44100; return sat(4.4 * Math.sin(s.p * 6.283) * Math.exp(-t * 4.2) + s.a(R(), .32) * 5 * Math.exp(-t * 13) + s.b(R(), .05) * 9 * Math.exp(-t * 4) + (Math.sin(t * 6.283 * 523) + Math.sin(t * 6.283 * 811) * .8 + Math.sin(t * 6.283 * 1487) * .5) * .3 * Math.exp(-t * 7)); }],
    boom: [2.6, (t, s) => { const f = 24 + 90 * Math.exp(-t * 9); s.p += f / 44100; return sat(3.6 * Math.sin(s.p * 6.283) * Math.exp(-t * 2.1) + s.a(R(), .03 + .5 * Math.exp(-t * 7)) * 6 * Math.exp(-t * 2.3) + s.b(R(), .012) * 26 * Math.exp(-t * 1.5)); }],
    whoosh: [.5, (t, s) => { const u = t / .5, e = Math.sin(Math.PI * u) ** 2; return (s.a(R(), .05 + .4 * e) - s.b(R(), .02)) * e * 1.4; }],
    slash: [.55, (t, s) => { const n = R(), e = Math.min(1, t * 60) * Math.exp(-t * 9); return sat((n - s.a(n, .35)) * 1.5 * e + Math.sin(6.283 * (3100 * t - 1900 * t * t)) * .35 * Math.exp(-t * 8) + Math.sin(6.283 * (4300 * t - 1500 * t * t)) * .22 * Math.exp(-t * 7)); }],
    clank: [.3, t => (Math.sin(t * 6.283 * 743) + Math.sin(t * 6.283 * 1187) + Math.sin(t * 6.283 * 2093) * .7 + R() * .8 * Math.exp(-t * 90)) * .3 * Math.exp(-t * 19)],
    step: [.5, (t, s) => { s.p += (38 + 70 * Math.exp(-t * 30)) / 44100; return sat(3 * Math.sin(s.p * 6.283) * Math.exp(-t * 9) + s.a(R(), .12) * 2.4 * Math.exp(-t * 18)); }],
    roar: [1.7, (t, s) => { const f = 62 + 46 * Math.sin(Math.min(1, t / 1.5) * Math.PI) + 7 * Math.sin(t * 150); s.p += f / 44100; const e = Math.min(1, t * 7) * Math.min(1, (1.7 - t) * 2.4), w = (s.p % 1) * 2 - 1; return sat((s.a(w, .16) * 3 + s.b(R(), .11) * 3.4 * (.6 + .4 * Math.sin(t * 190))) * e) * .85; }],
    morph: [.8, (t, s) => { s.p += (90 + 900 * (t / .8) ** 2) / 44100; const q = t * 13 % 1; return sat((s.a((s.p % 1) * 2 - 1, .2) * .9 + (Math.sin(t * 6.283 * (700 + 160 * Math.floor(t * 13))) + R()) * .7 * Math.exp(-q * 9)) * Math.min(1, (.8 - t) * 8)); }],
    engine: [1.1, (t, s) => { s.p += (55 + 190 * t) / 44100; const w = (s.p % 1) * 2 - 1; return sat((s.a(w, .22) * 2.4 + s.b(R(), .07) * 2) * Math.min(1, t * 9) * Math.min(1, (1.1 - t) * 5)); }],
    beam: [2.4, (t, s) => { s.p += (110 + 14 * Math.sin(t * 60)) / 44100; const w = (s.p % 1) * 2 - 1, w2 = (s.p * 2.01 % 1) * 2 - 1; return sat((w + w2 * .7 + s.a(R(), .4) * 2.2 + Math.sin(s.p * 3.14) * 1.6) * 1.2 * Math.min(1, t * 26) * Math.min(1, (2.4 - t) * 3)) * .85; }],
    charge: [1.6, (t, s) => { const u = t / 1.6; s.p += (150 + 1100 * u * u) / 44100; return (Math.sin(s.p * 6.283) * .4 + ((s.p * 1.5 % 1) - .5) * .4 + s.a(R(), .1 + .5 * u) * .5) * u * Math.min(1, (1.6 - t) * 14) * (.75 + .25 * Math.sin(t * 90)); }],
    ting: [1.2, t => (Math.sin(t * 6.283 * 2637) + Math.sin(t * 6.283 * 3951) * .6 + Math.sin(t * 6.283 * 5274) * .3) * .34 * Math.exp(-t * 5)],
    laser: [.6, (t, s) => { s.p += (220 + 1900 * Math.exp(-t * 9)) / 44100; return sat((((s.p % 1) * 2 - 1) * 1.3 + R() * .25) * Math.exp(-t * 6)); }],
    up: [.7, t => [523, 659, 784, 1047].reduce((v, f, i) => v + (t > i * .09 ? Math.sin(6.283 * f * t) * Math.exp(-(t - i * .09) * 7) : 0), 0) * .35],
    win: [2.6, t => [[392, 0], [523, .16], [659, .32], [784, .48], [659, .74], [1047, .9], [784, .9], [1319, .9]].reduce((v, [f, a]) => v + (t > a ? (Math.sin(6.283 * f * t) + ((f * t % 1) - .5) * .7) * Math.exp(-(t - a) * 2.6) : 0), 0) * .3],
    kick: [.24, (t, s) => { s.p += (44 + 130 * Math.exp(-t * 36)) / 44100; return sat(2.4 * Math.sin(s.p * 6.283) * Math.exp(-t * 15)); }],
    snare: [.2, (t, s) => { const n = R(); return (n - s.a(n, .2)) * .75 * Math.exp(-t * 22) + Math.sin(t * 1200) * .3 * Math.exp(-t * 30); }],
    hat: [.05, (t, s) => { const n = R(); return (n - s.a(n, .6)) * .5 * Math.exp(-t * 90); }],
  };
  function ready() { // 소리는 처음 쓸 때가 아니라 미리 만들어 둔다
    const now = getAc(); if (!now) return false; if (ac === now) return ok; ac = now; ok = false; try { build(); ok = true; } catch (e) { console.error(e); } return ok;
  }
  function build() {
    buf = {};
    out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.attack.value = .002; out.release.value = .16; main = ac.createGain(); main.gain.value = MAIN * (talking ? TALK : 1); out.connect(main).connect(ac.destination);
    vox = ac.createDynamicsCompressor(); vox.threshold.value = -28; vox.ratio.value = 6; vox.attack.value = .002; vox.release.value = .2; const g = ac.createGain(); g.gain.value = VOX; vox.connect(g).connect(ac.destination);
    for (const n in DEF) { const [d, f] = DEF[n], b = ac.createBuffer(1, d * 44100 | 0, 44100), a = b.getChannelData(0), s = { p: 0, a: lp(), b: lp() }; for (let i = 0; i < a.length; i++) a[i] = f(i / 44100, s) * Math.min(1, (a.length - i) / 300); buf[n] = b; }
    // 울림. 이 버퍼만은 기기와 같은 샘플레이트여야 한다(PC와 아이패드는 48000이 많다)
    const c = ac.createConvolver(), sr = ac.sampleRate, ir = ac.createBuffer(2, sr * 1.6 | 0, sr); for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); for (let i = 0; i < a.length; i++) a[i] = R() * Math.exp(-i / sr * 4.2); } c.buffer = ir; wet = ac.createGain(); wet.gain.value = .16; wet.connect(c).connect(out);
    musG = ac.createGain(); musG.gain.value = 0; musG.connect(out);
  }
  const play = (n, v = 1, r = 1, at = 0) => { if (!ready() || ac.state !== 'running') return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = r * (.96 + Math.random() * .08); g.gain.value = v; s.connect(g); g.connect(out); g.connect(wet); s.start(ac.currentTime + at); return s; };
  // 아이 목소리를 로봇의 기합으로: 조금 낮추고 메아리를 넣는다
  const shout = (b, v = 1.1) => { if (!b || !ready() || ac.state !== 'running') return; const s = ac.createBufferSource(), g = ac.createGain(), d = ac.createDelay(.5), f = ac.createGain(), w = ac.createGain(); s.buffer = b; s.playbackRate.value = .9; g.gain.value = v; d.delayTime.value = .13; f.gain.value = .32; w.gain.value = .6; s.connect(g); g.connect(vox); g.connect(d); d.connect(f).connect(d); d.connect(vox); g.connect(w).connect(wet); s.start(); s.onended = () => setTimeout(() => { try { d.disconnect(); f.disconnect(); } catch {} }, 900); };
  /* 음악: 150박 전투곡 */
  const BASS = [40, 40, 52, 40, 40, 50, 40, 43, 36, 36, 48, 36, 38, 38, 50, 47], LEAD = [64, 0, 67, 71, 0, 69, 67, 0, 64, 0, 72, 71, 0, 67, 66, 0], hz = n => 440 * 2 ** ((n - 69) / 12);
  const note = (f, t, d, v, type, cut) => { const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(cut * .3, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(q).connect(g).connect(musG); o.start(t); o.stop(t + d); };
  const drum = (n, t, v) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; g.gain.value = v; s.connect(g).connect(musG); s.start(t); };
  function music(on) {
    if (!on) { clearInterval(mus); mus = null; if (ok) musG.gain.setTargetAtTime(0, ac.currentTime, .15); return; }
    if (!ready() || mus) return; let i = 0, t = ac.currentTime + .1; const S = 60 / 150 / 4; level(duck);
    mus = setInterval(() => { if (ac.state !== 'running') return; if (t < ac.currentTime) t = ac.currentTime + .05; while (t < ac.currentTime + .3) { const k = i % 16, bar = Math.floor(i / 16) % 8; if (k % 4 === 0) drum('kick', t, .9); if (k % 8 === 4) drum('snare', t, .7); if (k % 2) drum('hat', t, .5); if (bar === 7 && k > 11) drum('snare', t, .5);
      note(hz(BASS[(bar % 2 * 8 + (k >> 1)) % 16]), t, S * 1.7, .34, 'sawtooth', k % 4 ? 700 : 1300); const l = LEAD[(k + bar * 3) % 16]; if (l && bar > 1) note(hz(l + (bar > 5 ? 12 : 0)), t, S * 2.4, .09, 'square', 2600); i++; t += S; } }, 90);
  }
  const level = v => { duck = v; if (ok) musG.gain.setTargetAtTime(v * MUSIC, ac.currentTime, .06); };
  const talk = on => { talking = on; if (ok) main.gain.setTargetAtTime(MAIN * (on ? TALK : 1), ac.currentTime, on ? .03 : .15); };
  return { talk, voice: () => ready() ? vox : getAc().destination, play, shout, music, level, ready, get names() { return Object.keys(DEF); } };
}
