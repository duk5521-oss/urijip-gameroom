// 이펙트(fx.js) 검사: 알갱이 상한, 시간 안에 끝남, 움직임 줄이기, 놀거리·즐길거리·배경 생명 연결, 웃긴 장면
import { test, eq, ok } from './harness.js';
import { createFx, fxEvent, playFunny, tagSpot, CAP, KINDS, TOY_FX, FUN_FX, AMBIENT } from '../fx.js';
import { REGIONS } from '../regions.js';
import { createPlay } from '../play.js';

// 늘 같은 값이 나오는 가짜 난수
function seeded(n = 1) { return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
const fresh = (o = {}) => createFx({ rand: seeded(), ...o });
// 다 사라질 때까지 걸린 초(최대 limit초)
function lifetime(fx, limit = 5, dt = 1 / 60) {
  let t = 0;
  while (fx.count() > 0 && t < limit) { fx.update(dt); t += dt; }
  return t;
}
const bot = { body: 'core', move: 'wheel', left: 'claw', right: 'lamp' };

test('알갱이는 CAP(400)개를 넘지 않고 오래된 것부터 빠진다', () => {
  const fx = fresh();
  fx.spawn('land', { x: 1, y: 1 });
  const first = fx.list()[0];
  for (let i = 0; i < 60; i++) fx.spawn('complete', { x: 5, y: 5 });
  eq(CAP, 400);
  eq(fx.count(), CAP, '상한');
  ok(!fx.list().includes(first), '가장 오래된 알갱이가 남음');
  fx.spawn('box', { x: 2, y: 2 });
  ok(fx.list().some(p => p.k === 'pillar'), '새로 넣은 빛 기둥이 빠짐');
  eq(fx.count(), CAP);
});

test('모든 연출은 1.5초 안에 끝난다', () => {   // 마을 우표만 1.6초(이름을 읽을 틈)
  for (const kind of KINDS) {
    const fx = fresh();
    fx.spawn(kind, { x: 3, y: 3, to: [6, 3], from: [1, 3], tile: 'i', by: 'touch' });
    ok(fx.count() > 0, `${kind}: 아무것도 안 나옴`);
    const t = lifetime(fx);
    ok(t <= (kind === 'stamp' ? 1.6 + 1 / 60 : 1.5) + 1e-6, `${kind}: ${t.toFixed(2)}초`);
  }
});

test('움직임 줄이기: 알갱이가 적고 화면이 흔들리지 않는다', () => {
  const a = fresh(), b = fresh({ reduced: true });
  a.spawn('land', { x: 2, y: 2 }); b.spawn('land', { x: 2, y: 2 });
  ok(b.count() > 0 && b.count() < a.count() * 0.6, `줄인 쪽 ${b.count()} / 보통 ${a.count()}`);
  a.update(0.016); b.update(0.016);
  ok(Math.abs(a.offset().x) + Math.abs(a.offset().y) > 0, '보통은 흔들려야 함');
  eq(b.offset(), { x: 0, y: 0 }, '줄이면 안 흔들림');
});

test('흔들림 shake(4,200): 0.2초 뒤 멈춘다, 4px를 넘지 않는다', () => {
  const fx = fresh();
  fx.shake(4, 200);
  for (let i = 0; i < 10; i++) {
    fx.update(0.016);
    const o = fx.offset();
    ok(Math.abs(o.x) <= 4 && Math.abs(o.y) <= 4, `너무 셈 ${JSON.stringify(o)}`);
  }
  fx.update(0.2);
  eq(fx.offset(), { x: 0, y: 0 });
});

test('지역의 놀거리·즐길거리마다 서로 다른 반응이 있다', () => {
  const toys = new Set(), fun = new Set(), amb = new Set();
  for (const r of Object.values(REGIONS)) {
    for (const o of r.toys || []) toys.add(o.kind);
    for (const f of r.fun || []) fun.add(f.kind);
    for (const a of r.ambient || []) amb.add(a.kind);
  }
  for (const k of toys) ok(TOY_FX[k], `놀거리 ${k} 반응 없음`);
  for (const k of fun) ok(FUN_FX[k], `즐길거리 ${k} 반응 없음`);
  for (const k of amb) ok(AMBIENT[k], `배경 생명 ${k} 없음`);
  // 서로 다른 반응: 같은 함수를 두 종류가 같이 쓰지 않는다
  eq(new Set([...toys].map(k => TOY_FX[k])).size, toys.size, '놀거리 반응이 겹침');
  eq(new Set([...fun].map(k => FUN_FX[k])).size, fun.size, '즐길거리 반응이 겹침');
  for (const k of toys) {
    const fx = fresh();
    fx.spawn('toy', { x: 3, y: 3, kind: k, by: 'touch' });
    ok(fx.count() >= 6, `${k}: 반응이 너무 작음 ${fx.count()}`);
  }
});

test('드론은 떠올랐다가 1.5초 안에 내려앉고, 충전소는 로봇에게 번개를 친다', async () => {
  const { droneLift } = await import('../worlddraw.js');
  eq(droneLift(null), 0); eq(droneLift(0), 0); eq(droneLift(1.5), 0);
  ok(droneLift(0.7) > 0.8, `높이 ${droneLift(0.7)}`);
  const s = createPlay(REGIONS.mars, bot, { boxes: [] }), t = REGIONS.mars.toys.find(o => o.kind === 'charger');
  const fire = by => { const fx = fresh(); fxEvent(fx, { type: 'toy', id: t.id, kind: t.kind, by }, s); return fx; };
  const at = fire('touch').list().filter(p => p.k === 'beam').at(-1);
  ok(at && Math.hypot(at.x2 - s.x, at.y2 - s.y) < 0.5, '번개가 로봇에게 안 감');
  // 멀리서 도구로 건드리면 번개는 충전소에서
  const far = fire('laser').list().filter(p => p.k === 'beam').at(-1);
  ok(Math.hypot(far.x2 - t.x - 0.5, far.y2 - t.y - 0.5) < 0.5, '번개가 충전소에 안 침');
});

test('이벤트 → 연출: 상자는 빛 기둥, 미션 완료는 목표 한 칸보다 훨씬 크다', () => {
  const s = createPlay(REGIONS.town, bot, { boxes: [] });
  const fire = e => { const fx = fresh(); fxEvent(fx, e, s); return fx; };
  ok(fire({ type: 'box', boxId: 'b', part: 'laser' }).list().some(p => p.k === 'pillar'), '상자 빛 기둥 없음');
  const goal = fire({ type: 'goal', done: 1, total: 3 }).count();
  const done = fire({ type: 'complete' }).count();
  ok(done >= goal * 5 && done >= 120, `완료 ${done} / 목표 ${goal}`);
  // 알려진 이벤트는 모두 오류 없이 처리된다(놀거리·도구는 지역의 진짜 id로)
  const toy = REGIONS.town.toys[0], it = s.items[0];
  const evs = [
    { type: 'takeoff' }, { type: 'land' }, { type: 'jump' }, { type: 'rocket' }, { type: 'dive' }, { type: 'dash' },
    { type: 'blocked', tile: 'w' }, { type: 'bounceBack' }, { type: 'link', from: [1, 1], to: [2, 2] }, { type: 'push', id: 'crate1' },
    { type: 'tool', part: 'laser', to: [s.x + 3, s.y] }, { type: 'tool', part: 'water', to: [s.x + 3, s.y] },
    { type: 'tool', part: 'drill', to: [s.x + 2, s.y] }, { type: 'tool', part: 'rocketgun', to: [s.x + 4, s.y] },
    { type: 'tool', part: 'flipper' }, { type: 'open', tile: 'i', x: 3, y: 3, by: 'laser' }, { type: 'open', tile: 'b', x: 3, y: 3, by: 'drill' },
    { type: 'open', tile: 'v', x: 3, y: 3, by: 'water' }, { type: 'open', tile: 'x', x: 3, y: 3, by: 'water' },
    { type: 'firework', x: 9, y: 9 }, { type: 'lamp', on: true }, { type: 'grab', id: it.id }, { type: 'drop', id: it.id },
    { type: 'bat', id: it.id }, { type: 'deliver', id: it.id }, { type: 'found', id: it.id }, { type: 'dig', id: it.id },
    { type: 'tooHeavy', id: it.id }, { type: 'noDrop' }, { type: 'funny', kind: 'flipfail' }, { type: 'plated', id: it.id },
    { type: 'toy', id: toy.id, kind: toy.kind, by: 'water' },
    { type: 'fun', kind: 'ramp' }, { type: 'fun', kind: 'wind' }, { type: 'fun', kind: 'current' }, { type: 'fun', kind: 'stones' }, { type: 'fun', kind: 'peak' },
  ];
  for (const e of evs) ok(fire(e).count() > 0 || e.type === 'noDrop' || e.type === 'bounceBack', `${e.type}: 연출 없음`);
});

test('점프대 공중제비: 로봇이 한 바퀴 돈다, 막히면 살짝 튕긴다', () => {
  const fx = fresh();
  fx.spawn('fun', { x: 2, y: 2, kind: 'ramp' });
  let max = 0;
  for (let i = 0; i < 50; i++) { fx.update(0.016); max = Math.max(max, Math.abs(fx.pose().rot)); }
  ok(max > Math.PI, `덜 돎 ${max}`);
  fx.update(1);
  eq(fx.pose().rot, 0, '끝나면 바로 섬');
  fx.spawn('blocked', { x: 2, y: 2, dir: [1, 0] });
  fx.update(0.04);
  ok(fx.pose().dx < 0, '가던 반대쪽으로 안 튕김');
});

test('배경 생명: 구역 안을 돌아다니고, 로봇이 다가가면 달아난다', () => {
  const fx = fresh();
  fx.setRegion(REGIONS.sea);
  const cs = fx.critters();
  ok(cs.length >= REGIONS.sea.ambient.length, '생명이 없음');
  const area = id => REGIONS.sea.areas.find(a => a.id === id);
  const far = { x: 0.5, y: 0.5, alt: 0 };
  const start = cs.map(c => [c.x, c.y]);
  for (let i = 0; i < 300; i++) fx.update(1 / 30, far);
  ok(cs.some((c, i) => Math.hypot(c.x - start[i][0], c.y - start[i][1]) > 0.5), '안 움직임');
  for (const c of cs) {
    const a = area(c.area);
    ok(c.x >= a.x - 0.5 && c.x <= a.x + a.w + 0.5 && c.y >= a.y - 0.5 && c.y <= a.y + a.h + 0.5, `${c.kind} 구역 밖 ${c.x},${c.y}`);
  }
  // 로봇이 바로 옆에 오면 멀어진다
  const c = cs[0], near = { x: c.x + 0.3, y: c.y, alt: 0 };
  const d0 = Math.hypot(c.x - near.x, c.y - near.y);
  for (let i = 0; i < 15; i++) fx.update(1 / 30, near);
  ok(Math.hypot(c.x - near.x, c.y - near.y) > d0 + 0.5, '안 달아남');
});

test('물고기 떼 두 장은 가로로 0.9칸 넘게 떨어져 헤엄치고 크기가 다르다', () => {
  for (const seed of [1, 7, 42]) {
    const fx = createFx({ rand: seeded(seed) });
    fx.setRegion(REGIONS.sea);
    for (const id of ['coral', 'wreck']) { const [a, b] = fx.critters().filter(c => c.area === id && c.kind === 'fish'); ok(a.k !== b.k, '크기가 같음'); }
    for (let i = 0; i < 1800; i++) {
      fx.update(1 / 30, { x: 35, y: 25, alt: 0 });
      for (const id of ['coral', 'wreck']) { const [a, b] = fx.critters().filter(c => c.area === id); ok(Math.abs(a.x - b.x) > 0.9, `${id} ${(i / 30).toFixed(1)}초: ${Math.abs(a.x - b.x).toFixed(2)}칸`); }
    }
  }
});

test('큰 수정은 가운데에서 작은 수정보다 크게 반짝인다', () => {
  const s = createPlay(REGIONS.mars, bot, { boxes: [] }), a = fresh(), b = fresh(), l = REGIONS.mars.landmarks.find(o => o.id === 'bigCrystal');
  fxEvent(a, { type: 'toy', id: 'crystal1', kind: 'crystal', by: 'touch' }, s);
  fxEvent(b, { type: 'toy', id: l.id, kind: 'crystal', by: 'touch' }, s);
  ok(b.count() > a.count() * 1.8, `${a.count()} → ${b.count()}`);
  eq(b.list()[0].x, l.x + l.w / 2);
  ok(b.toys[l.id] === 0, '볼거리가 반짝일 시각이 없음');
});

// 생물 이름표 자리. 화면 셋의 실제 단추 자리(대강)와 이름표 크기로, 생물을 화면 곳곳에 놓아 본다
const SCREENS = {
  '1366×1024': { w: 1366, bottom: 1024, top: 86, Z: 146, tw: 118, th: 43, ui: [[20, 12, 158, 68], [20, 78, 139, 134], [548, 12, 820, 80], [1256, 12, 1352, 108], [20, 767, 257, 1004], [1200, 717, 1348, 865], [1060, 884, 1182, 1005], [1212, 884, 1334, 1005]] },
  '812×375': { w: 812, bottom: 375, top: 58, Z: 53.6, tw: 66, th: 22, ui: [[18, 12, 70, 68], [18, 78, 70, 134], [267, 12, 546, 52], [748, 12, 794, 58], [18, 237, 138, 357], [710, 191, 794, 275], [628, 285, 700, 357], [716, 285, 788, 357]] },
  '375×812': { w: 375, bottom: 600, top: 119, Z: 53.6, tw: 66, th: 22, ui: [[18, 12, 70, 64], [94, 12, 146, 64], [48, 72, 327, 113], [317, 12, 363, 58]] },
};
const hits = (a, b) => a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5;
test('이름표는 단추·목표 알약·로봇·다른 이름표를 가리지 않고 화면 안에 놓인다', () => {
  const rand = seeded(5);
  for (const [name, S] of Object.entries(SCREENS)) {
    const { w, top, bottom, Z, tw, th } = S, bot = [w / 2 - Z / 2, bottom / 2 - Z * 0.72, w / 2 + Z / 2, bottom / 2 + Z * 0.25];
    let bad = 0;
    for (let i = 0; i < 400; i++) {
      const cx = 40 + rand() * (w - 80), cy = top + rand() * (bottom - top - 40), box = { cx, cy, hw: Z * (0.5 + rand() * 0.5), hh: Z * (0.4 + rand() * 0.4) }, tags = [];
      for (const [dx, dy] of [[0, 0], [Z * 1.2, Z * 0.4]]) {   // 두 마리가 가까이
        const b = { ...box, cx: Math.min(w - 40, cx + dx), cy: Math.min(bottom - 40, cy + dy) };
        const avoid = [...S.ui.map(r => [...r, 6]), ...tags.map(r => [...r, 4]), [...bot, 3]];
        const s = tagSpot(b, tw, th, S, avoid, rand() < 0.5, null), r = [s.x - tw, s.y - th, s.x + tw, s.y + th];
        ok(r[0] >= 0 && r[2] <= w && r[1] >= top - 0.5 && r[3] <= bottom, `${name} 화면 밖 ${r}`);
        for (const u of S.ui) ok(!hits(r, u), `${name} 단추를 덮음 ${r.map(Math.round)} × ${u}`);
        if (hits(r, bot) || tags.some(t => hits(r, t))) bad++;
        tags.push(r);
      }
    }
    eq(bad, 0, `${name} 로봇·이름표를 덮은 수`);
  }
});
test('이름표는 로봇 반대쪽에 놓이고, 생물이 조금 움직여도 자리를 지킨다', () => {
  const S = SCREENS['1366×1024'], box = { cx: 683, cy: 500, hw: 100, hh: 80 }, area = S;
  ok(tagSpot(box, 100, 40, area, [], true, null).y < 420 && tagSpot(box, 100, 40, area, [], false, null).y > 580);
  let s = tagSpot(box, 100, 40, area, [], true, null);
  for (let i = 0; i < 60; i++) { box.cy -= 1; s = tagSpot(box, 100, 40, area, [], false, s); ok(s.y < box.cy, `${i}번째에 튐`); }
});

test('꼬리: 로켓 뜀에는 불꽃, 잠수 돌진에는 거품이 이어진다', () => {
  const s = createPlay(REGIONS.sea, { ...bot, move: 'screw' }, { boxes: [] });
  const fx = fresh();
  s.air = { kind: 'rocket' }; s.alt = 1;
  for (let i = 0; i < 10; i++) fx.update(1 / 60, s);
  ok(fx.list().some(p => p.trail === 'fire'), '불꽃 꼬리 없음');
  s.air = null; s.alt = 0; s.boost = 0.5;
  for (let i = 0; i < 10; i++) { s.x += 0.1; fx.update(1 / 60, s); }
  ok(fx.list().some(p => p.trail === 'bubble'), '거품 꼬리 없음');
});

test('그리기: canvas에 오류 없이 그린다(아래층·위층)', () => {
  const fx = fresh();
  fx.setRegion(REGIONS.town);
  for (const k of KINDS) fx.spawn(k, { x: 3, y: 3, to: [6, 3], from: [1, 3], tile: 'b', kind: 'pigeons', by: 'lamp' });
  fx.flash('255,255,255', 200);
  fx.update(0.3);
  const c = document.createElement('canvas'); c.width = 300; c.height = 200;
  const ctx = c.getContext('2d');
  const cam = { ox: 0, oy: 0, Z: 40, w: 300, h: 200 };
  fx.draw(ctx, cam, 'under'); fx.draw(ctx, cam, 'over');
  ok(ctx.getImageData(0, 0, 300, 200).data.some(v => v > 0), '아무것도 안 그림');
});

test('웃긴 장면 4가지: 4~6초 안에 끝나고 resolve한다', async () => {
  for (const kind of ['sea.wheel', 'sea.propeller', 'mars.screw', 'kitchen.screw']) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;left:-2000px;top:0;width:400px;height:300px';
    const cv = document.createElement('canvas');
    wrap.append(cv); document.body.append(wrap);
    let now = 0, frames = 0;
    const nextFrame = cb => setTimeout(() => { frames++; cb(now += 50); }, 0);
    await playFunny(cv, kind, { body: 'core', move: kind.endsWith('wheel') ? 'wheel' : kind.endsWith('propeller') ? 'propeller' : 'screw', left: null, right: null }, new Map(), { nextFrame });
    const secs = frames * 0.05;
    ok(secs >= 4 && secs <= 6, `${kind}: ${secs}초`);
    ok(cv.width > 0, '크기 안 맞춤');
    wrap.remove();
  }
});

test('KINDS 목록은 연출 목록과 같다, 막힘·되튐은 살짝 흔든다', () => {
  eq([...KINDS].sort(), fresh().kinds().sort());
  for (const k of ['blocked', 'bounceBack']) {
    const fx = fresh();
    fx.spawn(k, { x: 1, y: 1, dir: [1, 0] });
    fx.update(0.016);
    ok(Math.abs(fx.offset().x) + Math.abs(fx.offset().y) > 0, `${k}: 안 흔들림`);
  }
});

const sceneBot = { body: 'core', move: 'wheel', left: null, right: null };
function fakeFrames() {
  const f = { n: 0, now: 0 };
  f.next = cb => setTimeout(() => { f.n++; cb(f.now += 50); }, 0);
  return f;
}

test('웃긴 장면: canvas·로봇이 없어도 throw 없이 resolve한다', async () => {
  let thrown = null, p;
  try { p = playFunny(null, 'sea.wheel', sceneBot, new Map(), { nextFrame: fakeFrames().next }); } catch (e) { thrown = e; }
  eq(thrown, null, '바로 throw함');
  ok(p instanceof Promise, 'Promise가 아님');
  await p;
  const cv = document.createElement('canvas');
  await playFunny(cv, 'mars.screw', null, new Map(), { nextFrame: fakeFrames().next });
});

test('웃긴 장면: abort하면 바로 끝나고 더 그리지 않는다', async () => {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;left:-2000px;top:0;width:400px;height:300px';
  const cv = document.createElement('canvas');
  wrap.append(cv); document.body.append(wrap);
  const ac = new AbortController(), f = fakeFrames();
  const next = cb => f.next(ts => { if (f.n === 20) ac.abort(); cb(ts); });
  await playFunny(cv, 'sea.propeller', sceneBot, new Map(), { nextFrame: next, signal: ac.signal });
  const at = f.n;
  ok(at <= 21, `abort 뒤에도 ${at}프레임`);
  await new Promise(r => setTimeout(r, 60));
  eq(f.n, at, 'abort 뒤에도 그림');
  // 이미 abort된 signal이면 바로 끝난다
  const g = fakeFrames();
  await playFunny(cv, 'sea.wheel', sceneBot, new Map(), { nextFrame: g.next, signal: AbortSignal.abort() });
  eq(g.n, 0);
  wrap.remove();
});

test('웃긴 장면: 부모 크기가 0이면 늘려 그리지 않고 제때 끝난다, 크기가 바뀌면 다시 맞춘다', async () => {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;left:-2000px;top:0;width:0;height:0';
  const cv = document.createElement('canvas');
  wrap.append(cv); document.body.append(wrap);
  const f = fakeFrames();
  await playFunny(cv, 'kitchen.screw', sceneBot, new Map(), { nextFrame: f.next });
  eq([cv.width, cv.height], [300, 150], '크기 0인데 canvas를 바꿈');
  ok(f.n * 0.05 >= 4 && f.n * 0.05 <= 6, `${f.n * 0.05}초`);
  // 장면 도중에 부모가 커지면 그 크기로
  const g = fakeFrames();
  const next = cb => g.next(ts => { if (g.n === 10) wrap.style.cssText = 'position:fixed;left:-2000px;top:0;width:320px;height:200px'; cb(ts); });
  await playFunny(cv, 'mars.screw', sceneBot, new Map(), { nextFrame: next });
  eq(cv.width, Math.round(320 * Math.min(2, devicePixelRatio || 1)));
  wrap.remove();
});

test('걸을 때 흔들기: 움직이는 조각이 없는 이동 파츠(다리·스크루·로켓)만', () => {
  const sway = move => {
    const s = createPlay(REGIONS.mars, { ...bot, move }, { boxes: [] });
    const fx = fresh();
    let max = 0;
    for (let i = 0; i < 40; i++) { s.x += 0.05; fx.update(1 / 60, s); max = Math.max(max, Math.abs(fx.pose().rot)); }
    return max;
  };
  ok(sway('legs') > 0.01, '다리가 안 흔들림');
  ok(sway('screw') > 0.01, '스크루가 안 흔들림');
  eq(sway('wheel'), 0, '바퀴는 굴러가니 몸을 흔들지 않음');
  eq(sway('tread'), 0, '무한궤도도');
});

// ── 로봇 식당 ──
test('뒤집기 실패 연출은 칸 사이를 걷는 중에도 앞에 있는 팬에서 나온다', () => {
  const R = REGIONS.kitchen, s = createPlay(R, { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' }, { boxes: [], dex: [] });
  const pan = s.kitchen.devices.find(d => d.id === 'pan1'), first = (x, y) => {
    Object.assign(s, { x, y, facing: [0, 1] });
    const fx = fresh(); fxEvent(fx, { type: 'funny', kind: 'flipfail' }, s);
    return fx.list().find(p => p.x != null);
  };
  const a = first(pan.x + 0.5, pan.y - 0.5);
  for (const d of [-0.3, 0.3]) { const b = first(pan.x + 0.5 + d, pan.y - 0.5); ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.01, `몸이 ${d}칸 비켜 있으면 팬을 못 찾음`); }
});

test('식당에서는 그림 글자를 띄우지 않는다. 바다·화성은 그대로', () => {
  const texts = (id, spawn) => { const fx = fresh(); fx.setRegion(REGIONS[id]); spawn(fx); return fx.list().filter(p => p.ch || p.k === 'pop').length; };
  const each = [
    ...['box', 'deliver', 'found', 'tooHeavy', 'bat', 'complete', 'dig'].map(t => fx => fx.spawn(t, { x: 5, y: 5, dir: [1, 0] })),
    ...REGIONS.kitchen.toys.map(o => fx => fx.spawn('toy', { x: o.x, y: o.y, id: o.id, kind: o.kind, by: 'lamp', state: 'bloom' })),
  ];
  each.forEach((f, i) => eq(texts('kitchen', f), 0, `식당 ${i}번째`));
  for (const id of ['mars', 'sea']) ok(texts(id, each[0]) > 0, `${id} 상자 연출이 바뀜`);
  for (const o of REGIONS.kitchen.toys) { const fx = fresh(); fx.setRegion(REGIONS.kitchen); fx.spawn('toy', { x: o.x, y: o.y, id: o.id, kind: o.kind, by: 'touch' }); ok(fx.count() > 0, `${o.kind} 반응이 사라짐`); }
});

// 한 화면 주방에는 배경 생명이 없다(고양이는 놀거리). 잠든 자리(naps)와 벽 피하기는 작은 방에서 본다
const DEN = {
  id: 'den', medium: 'land', grid: true, toys: [],
  map: ['##########', '#...#....#', '#...#....#', '#......p.#', '#......p.#', '##########'],
  areas: [{ id: 'room', theme: 'tile', x: 0, y: 0, w: 10, h: 6 }],
  ambient: [{ kind: 'miniRover', area: 'room' }, { kind: 'cat', area: 'room' }, { kind: 'bird', area: 'room' }], naps: { cat: [4.5, 1.2] },
};
test('칸으로 걷는 지역: 잠든 고양이는 제자리에서 자고, 땅에 다니는 것은 벽을 넘지 않는다', () => {
  const R = DEN, fx = fresh();
  fx.setRegion(R);
  const cs = fx.critters(), cat = cs.find(c => c.kind === 'cat'), mice = cs.filter(c => c.kind === 'miniRover');
  ok(cat && mice.length, '배경 생명이 없음');
  const on = c => R.map[Math.floor(c.y)][Math.floor(c.x)];
  for (let i = 0; i < 1800; i++) {
    const m = mice[Math.floor(i / 200) % mice.length];
    fx.update(1 / 30, i % 200 < 60 ? { x: m.x + 0.4, y: m.y, alt: 0 } : { x: cat.x, y: cat.y - 1, alt: 0 });
    for (const c of mice) ok(!'#p'.includes(on(c)), `벽 속 (${c.x.toFixed(1)},${c.y.toFixed(1)}) ${i}`);
    for (const c of mice) ok(!'#p'.includes(R.map[Math.floor(c.y + 0.3)][Math.floor(c.x)]), `선반 위 (${c.x.toFixed(1)},${c.y.toFixed(1)}) ${i}`);
  }
  eq([cat.x, cat.y], R.naps.cat);
});
test('칸으로 걷는 지역의 땅 생물은 발 자리로 줄을 서고(grounded), 새와 바다 생물은 아니다', () => {
  const ctx = document.createElement('canvas').getContext('2d'), cam = { ox: 0, oy: 0, Z: 60, w: 2400, h: 1560 };
  const fx = fresh(); fx.setRegion(DEN);
  const floor = fx.critters().filter(c => c.kind !== 'bird'), list = fx.grounded(ctx, cam);
  eq(list.length, floor.length);
  list.forEach(([y, draw], i) => { const foot = floor[i].y + floor[i].spec.size * 0.4; ok(Math.abs(y - foot - 0.3) < 1e-9, `로봇(발 + 0.3)과 다른 기준 ${y} / ${foot}`); draw(); });
  for (const id of ['mars', 'sea']) { fx.setRegion(REGIONS[id]); eq(fx.grounded(ctx, cam).length, 0, id); }
});
