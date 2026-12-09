import { test, eq, ok } from './harness.js';
import { initSound, say, setMuted, isMuted, sfx, _reset, unlock, _setContext } from '../sound.js';
import { fireworks, confettiRain } from '../fx.js';

const timeIt = async f => { const t0 = performance.now(); await f(); return (performance.now() - t0) / 1000; };
const cv = () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; document.body.append(c); return c; };

test('voice 파일이 없어도 initSound는 끝남', async () => {
  _reset(); const t = await timeIt(() => initSound('없는폴더/')); ok(t < 9, `${t}초`);
});
test('소리 데이터가 없어도 say는 제한 시간 안에 끝남', async () => {
  setMuted(false, false); const t = await timeIt(() => say(['홈런!', '안타!'])); ok(t < 4, `${t}초`);
});
test('음소거면 say(3개)는 약 1.2초', async () => {
  setMuted(true, false); ok(isMuted());
  const t = await timeIt(() => say(['볼!', '볼넷!', '1사'])); ok(t >= 1.0 && t < 1.8, `${t}초`); setMuted(false, false);
});
test('빈 목록 say는 바로 끝남', async () => { const t = await timeIt(() => say([])); ok(t < 0.1, `${t}초`); });
test('효과음은 소리 없이도 에러 없음', () => { for (const n of ['bat', 'mitt', 'cheer', 'bigCheer', 'firework', 'organ']) sfx(n); });
test('타구 효과음(부우웅·쉬익·통통)도 에러 없음', () => { sfx('fly', { dur: 1.2, peak: 300 }); sfx('liner', { dur: 0.8 }); sfx('bounce'); sfx('bat', { soft: true }); sfx('없는소리'); sfx('homer'); });
test('fireworks bursts:3 → 끝남', async () => {
  const c = cv(); const t = await timeIt(() => fireworks(c, { bursts: 3, fast: true })); ok(t < 3, `${t}초`); c.remove();
});
test('큰 폭죽과 꽃가루도 끝남', async () => {
  const c = cv(); await fireworks(c, { bursts: 5, big: true, fast: true }); await confettiRain(c, { fast: true }); c.remove();
});

// 리뷰: 아이패드 'interrupted'(전화·앱 전환 뒤)에서도 unlock이 소리를 다시 켬
test("unlock은 'interrupted' 상태도 resume", () => {
  let resumed = false;
  const fake = { state: 'interrupted', resume() { resumed = true; return Promise.resolve(); }, createBuffer: () => ({}), createBufferSource: () => ({ connect() {}, start() {} }), destination: {} };
  _setContext(fake); unlock(); _setContext(null);
  ok(resumed);
});
