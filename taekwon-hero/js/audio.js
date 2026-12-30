// 음성, BGM, 효과음. iOS 사파리는 Audio.volume을 무시하므로 BGM/효과음 볼륨은 Web Audio GainNode로 다룬다.
export const BGM_VOL = 0.6;
export const DUCK_VOL = 0.25;
export const MUTE_KEY = 'taekwon-hero-mute';

const defaultContext = () => new (globalThis.AudioContext || globalThis.webkitAudioContext)();
const defaultLoad = (ctx, url) => fetch(url).then(r => r.arrayBuffer())
  .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)));

export function createAudio({ makeAudio = () => new Audio(), makeContext = defaultContext, load = defaultLoad,
  storage = globalThis.localStorage, base = 'assets/', loops = {}, sprite = null, sfxSprite = null } = {}) {
  // sprite, sfxSprite: { 이름: [시작초, 길이초] }. 게임방 파일 수 제한 때문에 목소리는 voice.mp3, 효과음은 sfx.mp3 한 파일에서 잘라 쓴다
  let muted = false;
  try { muted = storage.getItem(MUTE_KEY) === '1'; } catch {}
  let held = false;      // 일시정지 중
  let unlocked = false, ctx = null, master = null, bgmGain = null;
  let bgmName = null, bgmSrc = null, bgmToken = 0;
  let pending = null, finish = null;
  const buffers = new Map();
  const voice = makeAudio();
  voice.preload = 'auto';

  function ensureCtx() {
    if (ctx) return ctx;
    try {
      ctx = makeContext();
      master = ctx.createGain(); master.connect(ctx.destination);
      bgmGain = ctx.createGain(); bgmGain.connect(master);
      master.gain.value = muted ? 0 : 1;
      bgmGain.gain.value = BGM_VOL;
    } catch { ctx = null; }
    return ctx;
  }
  function buffer(path) {
    if (!buffers.has(path)) buffers.set(path, load(ctx, base + path).catch(() => { buffers.delete(path); return null; }));
    return buffers.get(path);
  }
  let vsrc = null;
  function endVoice() {
    if (bgmGain) bgmGain.gain.value = BGM_VOL;
    const f = finish; finish = null; voice.onended = null;
    if (f) f();
  }
  function stopVoice() {
    voice.pause();
    if (vsrc) { const s = vsrc; vsrc = null; s.onended = null; try { s.stop(); } catch {} }
    endVoice();
  }
  function start(key) {
    stopVoice();
    return new Promise(resolve => {
      if (muted) { resolve(); return; }
      if (sprite) {
        const cut = sprite[key];
        if (!cut || !ensureCtx()) { resolve(); return; }
        finish = resolve;
        if (bgmGain) bgmGain.gain.value = DUCK_VOL;
        buffer(cut[2] || 'voice.mp3').then(buf => {
          if (finish !== resolve) return;          // 그 사이 다른 말이 시작됨
          if (!buf) { endVoice(); return; }
          const s = ctx.createBufferSource(); s.buffer = buf; s.connect(master);
          s.onended = () => { if (vsrc === s) { vsrc = null; endVoice(); } };
          vsrc = s; s.start(0, cut[0], cut[1]);
        });
        return;
      }
      finish = resolve;
      if (bgmGain) bgmGain.gain.value = DUCK_VOL;
      voice.onended = endVoice;
      voice.onerror = endVoice;
      voice.src = `${base}voice/${key}.mp3`;
      const p = voice.play();
      if (p && p.catch) p.catch(endVoice);
    });
  }

  return {
    unlock() {
      unlocked = true;
      if (ensureCtx() && ctx.state !== 'running') ctx.resume();
      if (pending) { const { key, resolve } = pending; pending = null; start(key).then(resolve); }
    },
    say(key) {
      if (!unlocked) {
        if (pending) pending.resolve();
        return new Promise(resolve => { pending = { key, resolve }; });
      }
      return start(key);
    },
    async sayQueue(keys) { for (const k of keys) await this.say(k); },
    bgm(name) {
      if (name === bgmName) return;
      bgmName = name; const my = ++bgmToken;
      if (bgmSrc) { try { bgmSrc.stop(); } catch {} bgmSrc = null; }
      if (!name || !ensureCtx()) return;
      buffer(`bgm/${name}.mp3`).then(buf => {
        if (!buf || my !== bgmToken) return;
        const s = ctx.createBufferSource(); s.buffer = buf;
        if (name !== 'win') { s.loop = true; if (loops[name]) { s.loopStart = 0; s.loopEnd = loops[name].seconds; } }
        s.connect(bgmGain); s.start(); bgmSrc = s;
      });
    },
    sfx(name) {
      if (muted || !ensureCtx()) return;
      const cut = sfxSprite ? sfxSprite[name] : null;
      if (sfxSprite && !cut) return;
      buffer(sfxSprite ? cut[2] || 'sfx.mp3' : `sfx/${name}.mp3`).then(buf => {
        if (!buf) return;
        const s = ctx.createBufferSource(); s.buffer = buf; s.connect(master);
        if (cut) s.start(0, cut[0], cut[1]); else s.start();
      });
    },
    setMuted(b) {
      muted = !!b;
      try { storage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
      ensureCtx();
      if (master) master.gain.value = muted ? 0 : 1;
      if (muted) stopVoice();
    },
    hush() { stopVoice(); },
    muted: () => muted,
    pauseAll() { if (!held) stopVoice(); if (ctx) ctx.suspend(); },
    resumeAll() { if (ctx && unlocked && !held) ctx.resume(); },
    // 일시정지: 말과 노래를 그 자리에서 멈췄다가 이어서
    hold() { held = true; if (ctx) ctx.suspend(); },
    release() { held = false; if (ctx && unlocked) ctx.resume(); },
    preload(paths) { if (ensureCtx()) for (const p of paths) buffer(p); },
    _bgmGain: () => bgmGain,
    _master: () => master,
  };
}
