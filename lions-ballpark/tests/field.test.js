import { test, eq, ok } from './harness.js';
import { initField, playEvents, setRunners, FIELD_POS, BASE_POS, hitTarget, foulTarget } from '../field.js';
import { newGame, applyInPlay, applySteal, applyCall } from '../engine.js';

const NS = 'http://www.w3.org/2000/svg';
function mk() { const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 1000 1000'); document.body.append(svg); svg.style.cssText = 'position:fixed;left:-2000px;width:300px;height:300px'; initField(svg); return svg; }
const R = (team, idx = 0) => ({ team, idx });
const g = (p = {}) => Object.assign(newGame({ innings: 3, starter: 'won' }), p);
const pos = el => [+el.getAttribute('data-x'), +el.getAttribute('data-y')];
const near = (a, b, tol = 5) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol;

test('initField 후 수비수 9명', () => { const svg = mk(); eq(svg.querySelectorAll('[data-pos]').length, 9); ok(FIELD_POS[6] && BASE_POS['2B']); svg.remove(); });
test('setRunners(만루) → 토큰 3개', () => {
  const svg = mk(); setRunners(g({ bases: [R(0, 1), R(0, 2), R(0, 3)] }));
  eq(svg.querySelectorAll('.runner').length, 3); svg.remove();
});
test('run 이벤트 후 주자 토큰이 목적 베이스 근처', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  setRunners(s);
  const r = applySteal(s, true);
  await playEvents(r.events, r.state, { fast: true });
  const tok = svg.querySelector('.runner[data-runner="1-0"]');
  ok(tok, '토큰 없음'); ok(near(pos(tok), BASE_POS['2B']), JSON.stringify(pos(tok))); svg.remove();
});
test('2루타: 타자 토큰이 2루에', async () => {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'line', pos: 7, hit: 2 });
  await playEvents(r.events, r.state, { fast: true });
  ok(near(pos(svg.querySelector('.runner[data-runner="0-4"]')), BASE_POS['2B'])); svg.remove();
});
test('field 이벤트 → 해당 수비수 .lit', async () => {
  const svg = mk(); const s = g(); setRunners(s);
  const r = applyInPlay(s, { type: 'ground', pos: 6, hit: 0 });
  await playEvents(r.events, r.state, { fast: true });
  ok(svg.querySelector('[data-pos="6"]').classList.contains('lit')); ok(!svg.querySelector('[data-pos="5"]').classList.contains('lit')); svg.remove();
});
test('홈런: 주자 모두 사라짐, 토큰 0개', async () => {
  const svg = mk(); const s = g({ bases: [R(0, 1), null, R(0, 2)], order: [3, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 4 });
  await playEvents(r.events, r.state, { fast: true });
  eq(svg.querySelectorAll('.runner').length, 0); svg.remove();
});
test('3아웃 공수교대 → 주자 비우고 수비 색 바뀜', async () => {
  const svg = mk(); const s = g({ outs: 2, strikes: 2, bases: [R(0, 1), null, null] }); setRunners(s);
  ok(svg.querySelector('[data-pos="6"]').classList.contains('home'));
  const r = applyCall(s, 'strike');
  await playEvents(r.events, r.state, { fast: true });
  eq(svg.querySelectorAll('.runner').length, 0); ok(svg.querySelector('[data-pos="6"]').classList.contains('away')); svg.remove();
});
test('도루 실패 → 주자 없어짐, 아웃 표시', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] }); setRunners(s);
  const r = applySteal(s, false);
  await playEvents(r.events, r.state, { fast: true });
  eq(svg.querySelectorAll('.runner').length, 0); ok(svg.querySelector('.badge')?.textContent.includes('아웃')); svg.remove();
});

// 리뷰 #4: 도루 성공·희생플라이는 주자가 공보다 먼저 도착
async function arrivalOrder(s, r, baseKey, runnerKey) {
  const svg = mk(); setRunners(s);
  const target = BASE_POS[baseKey]; let tRunner = null, tBall = null, left = false; const t0 = performance.now();
  const iv = setInterval(() => {
    const now = performance.now() - t0;
    const tok = svg.querySelector(`.runner[data-runner="${runnerKey}"]`);
    if (tRunner == null && (!tok || near(pos(tok), target, 12))) tRunner = now;
    const b = svg.querySelector('.ball'), sh = b && b.previousElementSibling;   // 그림자 = 공의 땅 위치
    const d = b && +b.getAttribute('opacity') > 0 ? Math.hypot(+sh.getAttribute('cx') - target[0], +sh.getAttribute('cy') - 4 - target[1]) : null;
    if (d != null && d > 150) left = true;               // 공이 목표에서 멀어진 뒤에 도착한 것만 센다
    if (tBall == null && left && d != null && d < 40) tBall = now;   // 거의 도착(마지막 프레임은 곧바로 숨겨질 수 있음)
  }, 5);
  await playEvents(r.events, r.state);
  clearInterval(iv); svg.remove();
  return { tRunner, tBall };
}
test('도루 성공: 주자가 공보다 먼저 2루에', async () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] });
  const { tRunner, tBall } = await arrivalOrder(s, applySteal(s, true), '2B', '1-0');
  ok(tRunner != null && tBall != null && tRunner < tBall, `주자 ${tRunner} 공 ${tBall}`);
});
test('희생 플라이: 3루 주자가 공보다 먼저 홈에', async () => {
  const s = g({ half: 1, line: [[0], [0]], bases: [null, null, R(1, 2)], order: [0, 3] });
  const { tRunner, tBall } = await arrivalOrder(s, applyInPlay(s, { type: 'fly', pos: 8, hit: 0 }), 'H', '1-2');
  ok(tRunner != null && tBall != null && tRunner < tBall, `주자 ${tRunner} 공 ${tBall}`);
});

// 사람 모양 선수, 좌우 타석, 실밥 있는 공
test('수비수·주자·타자는 사람 모양(모자·머리·팔다리)', () => {
  const svg = mk(); setRunners(g({ bases: [R(0, 1), null, null] }));
  const f = svg.querySelector('[data-pos="6"]'), r = svg.querySelector('.runner'), b = svg.querySelector('.batter-tok');
  for (const n of [f, r, b]) { eq(n.querySelectorAll('.leg').length, 2); eq(n.querySelectorAll('.arm').length, 2); ok(n.querySelector('.head') && n.querySelector('.cap')); }
  ok(b.querySelector('.bat'), '타자 배트'); ok(f.querySelector('.glove'), '수비 글러브');
  svg.remove();
});
test('좌타자는 1루 쪽, 우타자는 3루 쪽 타석', () => {
  const svg = mk();
  setRunners(g({ half: 1, line: [[0], [0]], order: [0, 0] }));   // 김지찬 좌타
  const xL = pos(svg.querySelector('.batter-tok'))[0];
  setRunners(g({ half: 1, line: [[0], [0]], order: [0, 2] }));   // 박승규 우타
  const xR = pos(svg.querySelector('.batter-tok'))[0];
  ok(xL > BASE_POS.H[0] && xR < BASE_POS.H[0], `좌 ${xL} 우 ${xR}`);
  svg.remove();
});
test('공에 빨간 실밥 두 줄', () => { const svg = mk(); eq(svg.querySelectorAll('.ball .seam').length, 2); svg.remove(); });
test('타격 때 타자가 스윙 동작', async () => {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 0 });
  let swung = false; const mo = new MutationObserver(() => { if (svg.querySelector('.batter-tok.swing')) swung = true; });
  mo.observe(svg, { attributes: true, subtree: true, attributeFilter: ['class'] });
  await playEvents([{ t: 'pitch', kind: 'fastball', zone: true }, ...r.events], r.state, { fast: true }); mo.disconnect();
  ok(swung); svg.remove();
});
test('주자는 달릴 때 run 동작', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] }); setRunners(s);
  let ran = false; const mo = new MutationObserver(() => { if (svg.querySelector('.runner.run')) ran = true; });
  mo.observe(svg, { attributes: true, subtree: true, attributeFilter: ['class'] });
  const r = applySteal(s, true); await playEvents(r.events, r.state, { fast: true }); mo.disconnect();
  ok(ran); svg.remove();
});

test('땅볼 아웃: 송구 동안 타자가 1루 쪽으로 달림', async () => {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'ground', pos: 6, hit: 0 });
  let maxX = 0; const iv = setInterval(() => { const b = svg.querySelector('.batter-tok'); if (b.style.display !== 'none') maxX = Math.max(maxX, +b.getAttribute('data-x')); }, 3);
  await playEvents(r.events, r.state, { fast: true }); clearInterval(iv);
  ok(maxX > 620, `타자 x 최대 ${maxX}`); svg.remove();
});
test('포스 아웃: 송구 동안 1루 주자가 2루 쪽으로 달림', async () => {
  const svg = mk(); const s = g({ bases: [R(0, 0), null, null], order: [1, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'ground', pos: 6, hit: 0, gp: 'force' });
  let minY = 9999; const iv = setInterval(() => { const t = svg.querySelector('.runner[data-runner="0-0"]'); if (t) minY = Math.min(minY, +t.getAttribute('data-y')); }, 3);
  await playEvents(r.events, r.state, { fast: true }); clearInterval(iv);
  ok(minY < 520, `주자 y 최소 ${minY}`); svg.remove();
});

// 타구 종류별 체공 시간·공 크기·소리
async function watchHit(play, fast = true) {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyInPlay(s, play);
  const sounds = [], t0 = performance.now(); let maxScale = 0, tBat = null, tLit = null;
  const iv = setInterval(() => {
    const b = svg.querySelector('.ball');
    if (+b.getAttribute('opacity') > 0) { const m = /scale\(([\d.]+)\)/.exec(b.getAttribute('transform') || ''); if (m) maxScale = Math.max(maxScale, +m[1]); }
    if (tLit == null && svg.querySelector('.fielder.lit')) tLit = performance.now() - t0;
  }, 3);
  await playEvents(r.events, r.state, { fast, sfx: (n) => { sounds.push(n); if (n === 'bat' && tBat == null) tBat = performance.now() - t0; } });
  clearInterval(iv); svg.remove();
  return { sounds, maxScale, flight: tLit - tBat };
}
test('뜬공은 공이 크게 커졌다 작아지고 부우웅 소리', async () => {
  const w = await watchHit({ type: 'fly', pos: 8, hit: 0 });
  ok(w.maxScale > 2.2, `최대 크기 ${w.maxScale}`); ok(w.sounds.includes('bat') && w.sounds.includes('fly'), w.sounds.join());
});
test('라인드라이브는 조금만 커지고 쉬익 소리', async () => {
  const w = await watchHit({ type: 'line', pos: 9, hit: 1 });
  ok(w.maxScale > 1.1 && w.maxScale < 1.6, `최대 크기 ${w.maxScale}`); ok(w.sounds.includes('liner'), w.sounds.join());
});
test('땅볼은 낮게 두 번 이상 튀며 통통 소리', async () => {
  const w = await watchHit({ type: 'ground', pos: 6, hit: 0 });
  ok(w.maxScale < 1.35, `최대 크기 ${w.maxScale}`); ok(w.sounds.filter(n => n === 'bounce').length >= 2, w.sounds.join());
  ok(!w.sounds.includes('fly'));
});
test('체공 시간: 뜬공 2초 이상 > 땅볼 > 라인드라이브(0.9초 이상)', async () => {
  const fly = (await watchHit({ type: 'fly', pos: 8, hit: 0 }, false)).flight;
  const gr = (await watchHit({ type: 'ground', pos: 6, hit: 0 }, false)).flight;
  const ln = (await watchHit({ type: 'line', pos: 8, hit: 0 }, false)).flight;
  ok(fly >= 2000 && fly > gr && gr > ln && ln >= 900, `뜬공 ${fly} 땅볼 ${gr} 라인 ${ln}`);
});
test('홈런 공도 화면 위로 벗어나지 않음', async () => {
  const svg = mk(); const s = g({ order: [3, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 4 });
  let minY = 9999; const iv = setInterval(() => { const b = svg.querySelector('.ball'); if (+b.getAttribute('opacity') > 0) minY = Math.min(minY, +b.getAttribute('data-y')); }, 3);
  await playEvents(r.events, r.state, { fast: true }); clearInterval(iv); svg.remove();
  ok(minY >= 40, `공 y 최소 ${minY}`);
});
test('1루-2루-3루를 잇는 흰 실선', () => {
  const svg = mk(); const l = svg.querySelector('.baseline');
  ok(l && l.getAttribute('stroke') === '#fff' && !l.getAttribute('stroke-dasharray'));
  const d = l.getAttribute('d');
  for (const k of ['1B', '2B', '3B']) ok(d.includes(`${BASE_POS[k][0]} ${BASE_POS[k][1]}`), `${k} 빠짐: ${d}`);
  svg.remove();
});
test('도루: 투구가 날아가는 동안 주자가 먼저 뛰기 시작(포수 송구 전에)', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], bases: [R(1, 0), null, null], order: [0, 1] }); setRunners(s);
  const r = applySteal(s, true, 'strike');
  const ev = [{ t: 'pitch', kind: 'fastball', zone: true }, ...r.events];
  let leftBeforeThrow = false;
  const iv = setInterval(() => {
    const tok = svg.querySelector('.runner[data-runner="1-0"]');
    if (tok && !svg.querySelector('.trail.throw') && !near(pos(tok), BASE_POS['1B'], 20)) leftBeforeThrow = true;
  }, 3);
  await playEvents(ev, r.state, { fast: true }); clearInterval(iv); svg.remove();
  ok(leftBeforeThrow);
});

// ---- 타구가 떨어지는 자리: 다양하게, 페어·파울 지역 지키기 ----
const ang = p => Math.atan2(p[0] - BASE_POS.H[0], BASE_POS.H[1] - p[1]) * 180 / Math.PI;   // 0 = 정면, + = 1루 쪽
const dist = p => Math.hypot(p[0] - BASE_POS.H[0], p[1] - BASE_POS.H[1]);
test('안타·아웃 타구는 매번 다른 곳에, 항상 페어 지역(홈런 빼고 담장 안)', () => {
  const plays = [];
  for (const pos of [3, 4, 5, 6, 7, 8, 9]) for (const type of ['ground', 'fly', 'line']) for (const hit of [0, 1, 2, 3]) plays.push({ pos, type, hit });
  for (const c of plays) {
    const pts = Array.from({ length: 12 }, () => hitTarget(c));
    for (const p of pts) { ok(Math.abs(ang(p)) <= 44, `${JSON.stringify(c)} 각도 ${ang(p)}`); ok(dist(p) < 640, `${JSON.stringify(c)} 거리 ${dist(p)}`); }
    const spread = Math.max(...pts.map(p => Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1])));
    ok(spread > 25, `${JSON.stringify(c)} 늘 같은 곳(${spread})`);
  }
});
test('아웃 타구는 그 야수 근처, 안타는 야수에게서 떨어진 곳', () => {
  for (const pos of [6, 7, 8, 9]) for (let n = 0; n < 20; n++) {
    const f = FIELD_POS[pos];
    const o = hitTarget({ pos, type: 'fly', hit: 0 }); ok(Math.hypot(o[0] - f[0], o[1] - f[1]) < 110, `아웃 ${pos} ${o}`);
    const h = hitTarget({ pos, type: 'line', hit: 1 }); ok(Math.hypot(h[0] - f[0], h[1] - f[1]) > 50, `안타 ${pos} ${h}`);
  }
});
test('파울은 파울 지역 여기저기(화면 안)', () => {
  const pts = Array.from({ length: 60 }, () => foulTarget('foul'));
  for (const p of pts) {
    ok(Math.abs(ang(p)) > 45 || p[1] > BASE_POS.H[1], `페어 지역 ${p}`);
    ok(p[0] >= 20 && p[0] <= 980 && p[1] >= 20 && p[1] <= 990, `화면 밖 ${p}`);
  }
  ok(pts.some(p => p[0] < 500) && pts.some(p => p[0] > 500) && pts.some(p => p[1] > BASE_POS.H[1]), '3루 쪽·1루 쪽·뒤쪽 모두');
});
test('뜬공 아웃: 야수가 공 떨어지는 자리까지 달려가 잡음', async () => {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'fly', pos: 7, hit: 0 });
  const rnd = () => 0.97, land = hitTarget({ type: 'fly', pos: 7, hit: 0 }, rnd);   // 가장 멀리 떨어지게
  ok(Math.hypot(land[0] - FIELD_POS[7][0], land[1] - FIELD_POS[7][1]) > 50, '제자리에서 못 잡는 공');
  const fg = svg.querySelector('[data-pos="7"]'); let best = 1e9;
  const iv = setInterval(() => {
    const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(fg.getAttribute('transform'));
    best = Math.min(best, Math.hypot(+m[1] - land[0], +m[2] - land[1]));
  }, 3);
  await playEvents(r.events, r.state, { fast: true, rnd });
  clearInterval(iv); svg.remove();
  ok(best < 30, `야수와 공 거리 ${best}`);
});
test('파울 판정은 공이 떨어진 자리에', async () => {
  const svg = mk(); const s = g({ order: [4, 0] }); setRunners(s);
  const r = applyCall(s, 'foul');
  await playEvents([{ t: 'pitch', kind: 'fastball', zone: true }, ...r.events], r.state, { fast: true, rnd: () => 0.1 });
  const b = [...svg.querySelectorAll('.badge')].find(x => x.textContent.includes('파울'));
  ok(b, '파울 배지'); const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(b.getAttribute('transform'));
  ok(Math.hypot(+m[1] - BASE_POS.H[0], +m[2] - (BASE_POS.H[1] - 135)) > 60, `홈 위가 아닌 낙구 지점에 ${m[1]},${m[2]}`); svg.remove();
});
test('홈런: 큰 축하(금색 홈런 글자, 반짝이 꼬리, 화면 흔들림, 나팔 소리)', async () => {
  const svg = mk(); const s = g({ half: 1, line: [[0], [0]], order: [3, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'fly', pos: 8, hit: 4 });
  const seen = { burst: false, spark: false, shake: false }; const sounds = [];
  const iv = setInterval(() => {
    if (document.querySelector('.hr-burst')) seen.burst = true;
    if (svg.querySelector('.spark')) seen.spark = true;
    if (svg.classList.contains('hr-shake')) seen.shake = true;
  }, 3);
  await playEvents(r.events, r.state, { fast: true, sfx: n => sounds.push(n) });
  clearInterval(iv); svg.remove(); document.querySelectorAll('.hr-burst').forEach(x => x.remove());
  ok(seen.burst && seen.spark && seen.shake, JSON.stringify(seen)); ok(sounds.includes('homer'), sounds.join());
});
test('안타 축하: 통통 튀는 안타 글자, 별가루, 작은 환호(장타일수록 크게)', async () => {
  for (const [hit, word] of [[1, '안타'], [2, '2루타'], [3, '3루타']]) {
    const svg = mk(); const s = g({ half: 1, line: [[0], [0]], order: [3, 0] }); setRunners(s);
    const r = applyInPlay(s, { type: 'line', pos: 8, hit });
    const sounds = []; let stars = 0, pop = null;
    const iv = setInterval(() => { stars = Math.max(stars, svg.querySelectorAll('.star').length); pop = pop || svg.querySelector('.badge.hit'); }, 3);
    await playEvents(r.events, r.state, { fast: true, sfx: (n, o) => sounds.push([n, o]) });
    clearInterval(iv); svg.remove();
    ok(pop && pop.textContent.includes(word), `${word} 글자`); ok(stars >= 6 + hit * 2, `별 ${stars}`);
    const ch = sounds.find(([n]) => n === 'cheer'); ok(ch && ch[1].size === hit, JSON.stringify(sounds));
  }
});
// 공을 치면 바로 뛴다
async function moves(state, play, key) {
  const svg = mk(); setRunners(state);
  const r = applyInPlay(state, play);
  const bt = svg.querySelector('.batter-tok'), start = pos(bt), rs = key && pos(svg.querySelector(`.runner[data-runner="${key}"]`));
  let batterEarly = 0, runnerEarly = 0, runnerMax = 0;
  const iv = setInterval(() => {
    const thrown = !!svg.querySelector('.trail.throw');
    const tok = key && svg.querySelector(`.runner[data-runner="${key}"]`);
    const d = tok ? Math.hypot(...pos(tok).map((v, i) => v - rs[i])) : 0;
    runnerMax = Math.max(runnerMax, d);
    if (!thrown) {
      if (bt.style.display !== 'none') batterEarly = Math.max(batterEarly, Math.hypot(...pos(bt).map((v, i) => v - start[i])));
      runnerEarly = Math.max(runnerEarly, d);
    }
  }, 3);
  await playEvents(r.events, r.state, { fast: true }); clearInterval(iv); svg.remove();
  return { batterEarly, runnerEarly, runnerMax };
}
test('땅볼: 공이 굴러가는 동안(송구 전에) 타자도 주자도 뛰기 시작', async () => {
  const m = await moves(g({ bases: [null, R(0, 1), null], order: [3, 0] }), { type: 'ground', pos: 4, hit: 0, gp: 'first' }, '0-1');
  ok(m.batterEarly > 60 && m.runnerEarly > 60, JSON.stringify(m));
});
test('병살 땅볼: 송구 전에 1루 주자가 2루로 뛰고 있음', async () => {
  const m = await moves(g({ bases: [R(0, 1), null, null], order: [3, 0] }), { type: 'ground', pos: 6, hit: 0, gp: 'dp' }, '0-1');
  ok(m.runnerEarly > 60, JSON.stringify(m));
});
test('뜬공 아웃: 주자는 베이스 근처에서 기다림', async () => {
  const m = await moves(g({ bases: [R(0, 1), null, null], order: [3, 0] }), { type: 'fly', pos: 8, hit: 0 }, '0-1');
  ok(m.runnerMax < 60, JSON.stringify(m));
});
test('안타: 공이 날아가는 동안 타자가 1루로 뛰기 시작', async () => {
  const svg = mk(); const s = g({ order: [3, 0] }); setRunners(s);
  const r = applyInPlay(s, { type: 'line', pos: 8, hit: 1 });
  const bt = svg.querySelector('.batter-tok'), start = pos(bt); let early = 0;
  const iv = setInterval(() => { if (!svg.querySelector('.badge.hit') && bt.style.display !== 'none') early = Math.max(early, Math.hypot(...pos(bt).map((v, i) => v - start[i]))); }, 3);
  await playEvents(r.events, r.state, { fast: true }); clearInterval(iv); svg.remove();
  ok(early > 60, `타자 ${early}`);
});
