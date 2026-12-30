import { test, ok, eq, near } from './harness.js';
import { installClock } from '../js/pause.js';
import { createAudio } from '../js/audio.js';
import { DOCK, frameDt, drift, puff, initDock } from '../js/gates/dock.js';
const real = window.setTimeout.bind(window), sleep = ms => new Promise(r => real(r, ms));
const use = async f => { const c = installClock(); try { await f(c); } finally { c.resume(); c.uninstall(); } };
test('일시정지: 시계와 기다리던 일이 멈추고, 이어 하면 남은 시간부터 간다', () => use(async c => {
  let hit = 0, n = 0; setTimeout(() => hit++, 200); const iv = setInterval(() => n++, 60); await sleep(80); c.pause(); const a = performance.now(), k = n; await sleep(400); eq([hit, n], [0, k]); eq(performance.now(), a);
  const t0 = a; c.resume(); await sleep(20); ok(performance.now() - t0 < 200, '쉰 시간이 섞임'); await sleep(300); eq(hit, 1); ok(n > k); clearInterval(iv); const m = n; await sleep(150); eq(n, m);
}));
test('일시정지: 장면 그리기도 멈추고, 이어 한 첫 장면의 시각이 뛰지 않는다', () => use(async c => {
  const ts = []; let on = true; const f = t => { ts.push(t); if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); await sleep(120); c.pause(); const k = ts.length; await sleep(400); eq(ts.length, k); c.resume(); await sleep(150); on = false;
  ok(ts.length > k); for (let i = 1; i < ts.length; i++) ok(ts[i] - ts[i - 1] >= 0 && ts[i] - ts[i - 1] < 300, `${ts[i] - ts[i - 1]}`);
}));
test('일시정지 중에 새로 건 일과 취소한 일도 제대로', () => use(async c => { let a = 0, b = 0; const x = setTimeout(() => b++, 30); c.pause(); setTimeout(() => a++, 30); clearTimeout(x); await sleep(150); eq([a, b], [0, 0]); c.resume(); await sleep(150); eq([a, b], [1, 0]); }));
test('일시정지 중에 화면을 돌리면 한 장만 다시 그린다', () => use(async c => { let n = 0; const f = () => { n++; requestAnimationFrame(f); }; const id = requestAnimationFrame(f); c.pause(); c.redraw(); for (let i = 0; i < 40 && !n; i++) await sleep(50); await sleep(100); eq(n, 1); }));
test('일시정지: 말은 끊기지 않고, 앱을 나갔다 와도 저절로 켜지지 않는다', () => {
  const log = []; const node = () => ({ connect() {}, gain: {}, start() {}, stop() { log.push('stop'); } });
  const a = createAudio({ makeAudio: () => ({ pause() {} }), makeContext: () => ({ state: 'running', createGain: node, createBufferSource: node, resume() { log.push('resume'); }, suspend() { log.push('suspend'); } }), load: async () => ({}), storage: { getItem: () => null, setItem() {} }, sprite: { a: [0, 1] } });
  a.unlock(); let ended = false; a.say('a').then(() => (ended = true)); log.length = 0; a.hold(); a.pauseAll(); a.resumeAll(); eq(log, ['suspend', 'suspend']); return Promise.resolve().then(() => { ok(!ended); a.release(); eq(log[2], 'resume'); });
});
test('우주선 붙이기: 화면이 느려도(1초에 8장) 1초에 가는 거리는 같다', () => { let s = puff(initDock(), 1).state; for (let i = 0; i < 8; i++) s = drift(s, frameDt(125)).state; near(DOCK.start - s.left, DOCK.fast, 0.01); });
test('우주선 붙이기: 설명 9초를 다 들어도 느리게 할 시간이 2.5초 넘게 남고, 바로 느리게 하면 6초 안에 붙는다', () => { const left = DOCK.start - 9 * DOCK.fast; ok(left / DOCK.fast > 2.5); ok(left / DOCK.slow < 6); });
