const scores = [
  { bpm:148, root:40, chords:[0,0,-2,1], riff:[0,0,7,0,3,0,1,0], kick:'X..x..x.X..x.x..', snare:'....X.......X...', stab:'x.....x...x...x.', cutoff:610 },
  { bpm:156, root:38, chords:[0,3,-2,0], riff:[0,12,0,3,1,0,7,1], kick:'X...x.x.X.x...x.', snare:'....X..x....X...', stab:'x..x.....x...x..', cutoff:790 },
  { bpm:164, root:41, chords:[0,-1,-4,0], riff:[0,1,0,7,0,0,6,3], kick:'X.x.X..xX.x.X..x', snare:'....X.......X.x.', stab:'x....x..x..x..x.', cutoff:620 },
  { bpm:152, root:36, chords:[0,0,1,6], riff:[0,0,6,0,1,0,3,1], kick:'X...X.x.X...X.xx', snare:'....X.....x.X...', stab:'x...x.....x...x.', cutoff:490 },
  { bpm:168, root:37, chords:[0,-2,5,1], riff:[0,7,0,1,12,0,6,1], kick:'X..xx...X..xx.x.', snare:'....X..x....X..x', stab:'x..x..x...x.x...', cutoff:830 },
  { bpm:172, root:40, chords:[0,-3,-5,1], riff:[0,0,12,6,0,3,7,1], kick:'X.x.X.x.X..xX.x.', snare:'....X......xX.x.', stab:'x...x..x...x.x..', cutoff:710 },
  { bpm:162, root:35, chords:[0,1,3,-2], riff:[0,1,6,0,3,0,1,0], kick:'X.x.x..XX.x...x.', snare:'....X.x.....X...', stab:'x..x....x...x.x.', cutoff:510 },
  { bpm:174, root:38, chords:[0,-2,1,-5], riff:[0,7,1,0,6,0,12,1], kick:'X.xxx.x.X.xxx.x.', snare:'....X..x....X.xx', stab:'x.x...x...x..x..', cutoff:930 },
  { bpm:182, root:36, chords:[0,1,-3,6], riff:[0,1,0,6,12,0,7,1], kick:'X.xXX.x.X.xXX.xx', snare:'....X.x.....X.xx', stab:'x..x.x..x.x.x..x', cutoff:750 },
];

const effects = {
  select:[440,554], fire:[525,350], dino:[248,310], blue:[350,540],
  pop:[594,785], shield:[400,600,800], dash:[270,570], blocked:[840,1047],
  warning:[320,420], harm:[205,156], heal:[440,587,784], power:[294,392,587,784,1047],
  'enemy-shot':[230,160], 'boss-shot':[145,92,68], ram:[122,74],
  'fire-power':[190,375,610,910], 'dino-power':[95,142,214,350], 'blue-power':[230,460,920,1380],
  win:[523,659,784,1047,784,1047], lose:[523,440,392], ready:[650,950,1300],
};
const frequency = note => 440 * 2 ** ((note-69)/12);

let audio;
let noiseBuffer;
let mix;
let muted = false;
let wave = -1;
let section = '';
let music;
let next = 0;
let step = 0;

export function unlockAudio() {
  if (muted) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!audio && Audio) {
    try { audio = new Audio(); } catch { return; }
  }
  if (audio && audio.state !== 'running') audio.resume().catch(()=>{});
}
export function muteAudio(value) {
  muted=value;
  if (value) {
    stopMusic();
    if (audio) audio.suspend().catch(()=>{});
  }
}
function envelope(bus, source, at, length, volume, cutoff, filterType='lowpass') {
  const gain=audio.createGain();
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+Math.min(.008,length*.22));
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  if (cutoff) {
    const filter=audio.createBiquadFilter();
    filter.type=filterType;
    filter.frequency.value=cutoff;
    source.connect(filter).connect(gain);
  } else source.connect(gain);
  gain.connect(bus);
  source.start(at);
  source.stop(at+length+.006);
}
function tone(bus,hz,type,at,length,volume,end=hz,cutoff) {
  const osc=audio.createOscillator();
  osc.type=type;
  osc.frequency.setValueAtTime(hz,at);
  if (end!==hz) osc.frequency.exponentialRampToValueAtTime(end,at+length*.72);
  envelope(bus,osc,at,length,volume,cutoff);
}
function noise(at,length,volume,cutoff,type) {
  if (!noiseBuffer) {
    noiseBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.32),audio.sampleRate);
    const data=noiseBuffer.getChannelData(0);
    for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
  }
  const source=audio.createBufferSource();
  source.buffer=noiseBuffer;
  envelope(music,source,at,length,volume,cutoff,type);
}
export function sound(name,count) {
  if (muted || !audio || audio.state==='closed') return;
  const now=audio.currentTime;
  const notes=name==='count'?[430+(3-count)*130]:effects[name];
  const spacing=name==='win'?.11:.05;
  const low=['enemy-shot','boss-shot','ram','harm','dino','dino-power','warning'].includes(name);
  notes.forEach((freq,i)=>tone(audio.destination,freq,low?'triangle':'sine',now+i*spacing,.16,
    name==='count'?.18:.12,name==='count'?freq:freq*.74));
}
export function stopMusic() {
  if (music) music.disconnect();
  music=undefined;
  wave=-1;
  section='';
}
function startMusic(index,phase,now) {
  stopMusic();
  if (!mix) {
    mix=audio.createDynamicsCompressor();
    mix.threshold.value=-14;
    mix.knee.value=12;
    mix.ratio.value=3.2;
    mix.attack.value=.003;
    mix.release.value=.12;
    mix.connect(audio.destination);
  }
  wave=index;
  section=phase;
  music=audio.createGain();
  music.gain.value=phase==='fight'?.88:.64;
  music.connect(mix);
  next=now+.015;
  step=0;
}
function kick(at,accent) {
  tone(music,accent?157:110,'sine',at,.19,accent?.68:.46,42);
  tone(music,112,'triangle',at,.065,accent?.22:.15,53,850);
  if (accent) noise(at,.038,.20,1550,'bandpass');
}
function buildBeat(root,beat,at,interval) {
  if (beat%4===0) {
    kick(at,beat%8===0);
    tone(music,frequency(root-12),'triangle',at,interval*3,.32);
    tone(music,frequency(root+1),'sawtooth',at,interval*3,.18,frequency(root+1)*.98,410);
  }
  if (beat%2===1) noise(at,.05,beat>=10?.15:.08,3500,'highpass');
  if (beat>=8 && beat%2===0) {
    noise(at,.094,.16+(beat-8)*.013,1450,'bandpass');
    tone(music,80+beat*7,'triangle',at,.105,.16,60);
  }
}
function battleBeat(track,index,root,beat,bar,at,interval) {
  const drum=track.kick[beat];
  if (drum!=='.') kick(at,drum==='X');
  const snare=track.snare[beat];
  if (snare!=='.') {
    noise(at,snare==='X'?.16:.075,snare==='X'?.43:.22,1720,'bandpass');
    tone(music,223,'triangle',at,.085,snare==='X'?.27:.12,92,1550);
    if (snare==='X') noise(at,.09,.18,2500,'highpass');
  }
  if (beat%2===1 || index>=4) {
    noise(at,beat%4===3?.077:.038,beat%4===3?.13:.069,4700,'highpass');
  }
  if (beat%2===0 || (index>=2 && (beat===7 || beat===15))) {
    const note=track.riff[Math.floor(beat/2)];
    const bass=frequency(root+note);
    const cutoff=track.cutoff*(beat%4===0?1.15:.81);
    tone(music,bass,'sawtooth',at,interval*1.5,.24,bass*.99,cutoff);
    tone(music,bass*.5,'triangle',at,interval*1.85,.26);
  }
  if (track.stab[beat]==='x') {
    const tension=index===8?6:beat%2===0?3:1;
    const inversion=bar%2 && beat>=8?7:0;
    for (const note of [0,tension,7]) {
      const pitch=frequency(root+12+note+inversion);
      tone(music,pitch,'sawtooth',at,interval*(beat===0?3.65:1.6),beat===0?.13:.09,pitch*.98,track.cutoff*2.2);
    }
    if (beat===0) tone(music,frequency(root),'square',at,interval*3.75,.14,frequency(root)*.92,450);
  }
}
export function pumpMusic(index,phase) {
  if (muted || audio?.state!=='running') return;
  if (phase==='clear') {
    if (music) stopMusic();
    return;
  }
  const track=scores[index];
  const now=audio.currentTime;
  const interval=60/track.bpm/4;
  if (wave!==index || section!==phase) startMusic(index,phase,now);
  if (next<now) next=now+.01;
  while (next<now+.105) {
    const beat=step%16;
    const bar=Math.floor(step/16);
    const root=track.root+track.chords[bar%track.chords.length];
    if (phase==='count') buildBeat(root,beat,next,interval);
    else battleBeat(track,index,root,beat,bar,next,interval);
    next+=interval;
    step++;
  }
}
