import { test, eq, ok } from './harness.js';
import { VOICE_KEYS } from '../calls.js';
import { LINEUP, STARTERS, CLOSER, PLAYERS, PITCHERS } from '../data.js';

const V = () => fetch('voice.json?v=' + Date.now()).then(r => { if (!r.ok) throw new Error('voice.json 없음'); return r.json(); });
test('모든 VOICE_KEYS가 voice.json에 있음', async () => {
  const v = await V(); const miss = VOICE_KEYS.filter(k => !v[k]);
  ok(!miss.length, '없음: ' + miss.join(', '));
});
test('voice.json 구간이 겹치지 않고 voice.mp3 길이 안에 있음', async () => {
  const v = await V();
  const buf = await fetch('voice.mp3?v=' + Date.now()).then(r => r.arrayBuffer());
  const audio = { duration: mp3Duration(new Uint8Array(buf)) };
  ok(audio.duration > 60, `mp3 길이 ${audio.duration}`);
  const segs = Object.entries(v).sort((a, b) => a[1][0] - b[1][0]);
  for (let i = 0; i < segs.length; i++) {
    const [k, [st, d]] = segs[i];
    ok(d > 0.2 && d < 4, `${k} 길이 ${d}`);
    ok(st + d <= audio.duration + 0.05, `${k} 끝 ${st + d} > ${audio.duration}`);
    if (i) ok(segs[i - 1][1][0] + segs[i - 1][1][1] <= st + 0.05, `${segs[i - 1][0]} 와 ${k} 겹침`);
  }
});
test('사진 14장이 모두 로드됨', async () => {
  const srcs = [...LINEUP.map(id => PLAYERS[id].photo), ...[...STARTERS, CLOSER].map(id => PITCHERS[id].photo)];
  eq(srcs.length, 14);
  const res = await Promise.all(srcs.map(src => new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(0); i.src = src; })));
  ok(res.every(w => w > 0), '못 읽음: ' + srcs.filter((_, i) => !res[i]).join(', '));
});

// MP3 프레임 머리를 세어 길이(초)를 구한다(헤드리스에서는 오디오 디코딩이 멈추므로)
function mp3Duration(b) {
  const BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], SR1 = [44100, 48000, 32000];
  let i = 0, frames = 0, sr = 44100;
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) i = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]);
  while (i + 4 <= b.length) {
    if (b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0) { i++; continue; }
    const ver = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, bri = b[i + 2] >> 4, sri = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
    if (ver !== 3 || layer !== 1 || bri === 0 || bri === 15 || sri === 3) { i++; continue; }
    sr = SR1[sri]; i += Math.floor(144 * BR1[bri] * 1000 / sr) + pad; frames++;
  }
  return frames * 1152 / sr;
}
