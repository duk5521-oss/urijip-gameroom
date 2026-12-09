import { test, eq, ok } from './harness.js';
import { canSteal } from '../engine.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
let frame;
async function open(q = '') {
  if (frame) frame.remove();
  frame = document.createElement('iframe');
  frame.style.cssText = 'width:1366px;height:1024px;position:fixed;left:-3000px;top:0';
  frame.src = `index.html?test=1&seed=5${q}&v=${Date.now()}`;
  document.body.append(frame);
  for (let i = 0; i < 400; i++) { await sleep(25); if (frame.contentWindow && frame.contentWindow.__lb && frame.contentWindow.__lb.ready) return frame.contentWindow; }
  throw new Error('게임 화면이 안 열림');
}
const saved = () => { try { return JSON.parse(localStorage.getItem('lions.game')); } catch { return null; } };
const visible = (w, sel) => { const e = w.document.querySelector(sel); return !!e && !e.hidden && e.getClientRects().length > 0; };
const record = () => { try { return JSON.parse(localStorage.getItem('lions.record')) || { w: 0, l: 0, hr: 0 }; } catch { return { w: 0, l: 0, hr: 0 }; } };

test('시작 화면: 선발 4명, 경기 길이 3·5·7·9, 플레이 볼 버튼', async () => {
  localStorage.removeItem('lions.game');
  const w = await open();
  ok(visible(w, '#title'));
  eq(w.document.querySelectorAll('#title [data-starter]').length, 4);
  eq([...w.document.querySelectorAll('#title [data-innings]')].map(b => +b.dataset.innings), [3, 5, 7, 9]);
  ok(w.document.querySelector('#play')); ok(!visible(w, '#resume'), '저장 없는데 이어 하기가 보임');
});
test('플레이 볼 → 경기 시작, 초에는 구종 버튼 4개', async () => {
  const w = await open();
  w.document.querySelector('#title [data-innings="5"]').click();
  w.document.querySelector('#title [data-starter="won"]').click();
  w.document.querySelector('#play').click();
  await w.__lb.idle();
  ok(!visible(w, '#title')); eq(w.__lb.getState().innings, 5); eq(w.__lb.getState().pitcher, 'won');
  eq([...w.document.querySelectorAll('#pad [data-act]')].map(b => b.dataset.act), ['fastball', 'slider', 'curve', 'changeup']);
});
test('연타: act 두 번 연달아 → 투구 한 번만', async () => {
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  const n0 = w.__lb.pitches();
  const a = w.__lb.act('fastball'); const b = w.__lb.act('fastball');
  eq(await b, false); await a;
  eq(w.__lb.pitches(), n0 + 1);
});
test('act 직후(애니메이션 전) 저장된 상태 == 결과 상태', async () => {
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  const p = w.__lb.act('curve');
  ok(w.__lb.isBusy()); eq(saved(), JSON.parse(JSON.stringify(w.__lb.getState())));
  await p; ok(!w.__lb.isBusy());
});
test('말: 스윙·번트·기다리기, 주자 1루면 도루 보임', async () => {
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  const s = w.__lb.getState();
  await w.__lb.setState({ ...s, half: 1, line: [[0], [0]], bases: [null, null, null] });
  eq([...w.document.querySelectorAll('#pad [data-act]')].map(b => b.dataset.act), ['swing', 'bunt', 'take']);
  await w.__lb.setState({ ...s, half: 1, line: [[0], [0]], bases: [{ team: 1, idx: 0 }, null, null] });
  eq([...w.document.querySelectorAll('#pad [data-act]')].map(b => b.dataset.act), ['swing', 'bunt', 'take', 'steal']);
});
test('다시 열기 → 이어 하기 → 같은 점수·회·카운트', async () => {
  let w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  for (let i = 0; i < 6; i++) await w.__lb.act('slider');
  const before = w.__lb.getState();
  w = await open();
  ok(visible(w, '#resume'), '이어 하기 안 보임');
  w.document.querySelector('#resume').click(); await w.__lb.idle();
  const s = w.__lb.getState();
  eq([s.inning, s.half, s.outs, s.balls, s.strikes, s.score, s.bases], [before.inning, before.half, before.outs, before.balls, before.strikes, before.score, before.bases]);
  ok(!visible(w, '#title'));
});
test('자동으로 한 판 끝까지 → 종료 화면, 에러 0, 저장 지움, 전적 +1', async () => {
  const r0 = record();
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'choiwt' });
  const kinds = ['fastball', 'slider', 'curve', 'changeup'], offs = ['swing', 'swing', 'take', 'bunt'];
  let n = 0;
  while (!w.__lb.getState().over && n++ < 600) {
    const s = w.__lb.getState();
    const c = s.half === 0 ? kinds[n % 4] : canSteal(s) && n % 5 === 0 ? 'steal' : offs[n % 4];
    await w.__lb.act(c);
  }
  ok(w.__lb.getState().over, '경기가 안 끝남');
  await w.__lb.idle();
  ok(visible(w, '#end'), '종료 화면 안 보임');
  eq(w.__lb.errors, []);
  eq(saved(), null);
  const r1 = record(); eq(r1.w + r1.l, r0.w + r0.l + 1);
  ok(w.document.querySelector('#end').textContent.includes('홈런'));
  const hub = w.document.querySelector('#end a[href="../index.html"]'); ok(hub && visible(w, '#end a[href="../index.html"]'), '종료 화면에 게임방 버튼');
});
// 리뷰 #2: 시작 중 오류가 나도 게임이 멈추지 않음
test('없는 투수로 시작해 오류 → 바쁨 풀리고 시작 화면', async () => {
  const w = await open();
  await w.__lb.newGame({ innings: 3, starter: 'nobody' }).catch(() => {});
  ok(!w.__lb.isBusy(), '바쁨이 안 풀림'); ok(visible(w, '#title'), '시작 화면 아님');
  eq(saved(), null);
});
// 리뷰 #1: 축하 중 '다시 하기' → 이전 경기 마무리가 새 화면을 건드리지 않음
test('축하 중 다시 하기 → 에러 없음, 시작 화면 유지', async () => {
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  let p = null;
  for (let k = 0; k < 40 && !p; k++) {
    await w.__lb.setState({ ...w.__lb.getState(), over: false, inning: 3, half: 0, outs: 2, balls: 0, strikes: 2, score: [0, 5], line: [[0, 0, 0], [5, 0]], bases: [null, null, null] });
    const q = w.__lb.act('fastball');
    if (w.__lb.getState().over) p = q; else await q;
  }
  ok(p, '경기를 끝내지 못함');
  for (let i = 0; i < 400 && !visible(w, '#end'); i++) await sleep(5);
  w.document.querySelector('#again').click();
  await p; await sleep(50);
  eq(w.__lb.errors, []); ok(visible(w, '#title')); ok(!w.__lb.isBusy());
});
test('원정 타자가 나와도 "원정팀 N번 타자" 글자 없음', async () => {
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  ok(!/원정팀 \d+번 타자/.test(w.document.querySelector('#msg').textContent), w.document.querySelector('#msg').textContent);
});
test('처음으로 → 시작 화면, 이어 하기 보임', async () => {
  const w = await open(); await w.__lb.newGame({ innings: 3, starter: 'hurado' });
  await w.__lb.act('fastball');
  w.document.querySelector('#home').click(); await w.__lb.idle();
  ok(visible(w, '#title')); ok(visible(w, '#resume'));
  frame.remove(); frame = null; localStorage.removeItem('lions.game');
});
test('시작 화면에 게임방으로 돌아가는 버튼', async () => {
  const w = await open();
  const a = w.document.querySelector('#title a[href="../index.html"]');
  ok(a && visible(w, '#title a[href="../index.html"]') && a.textContent.includes('게임방'), '게임방 버튼');
});
