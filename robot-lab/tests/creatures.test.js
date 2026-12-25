// 바다 생물: 데이터, 움직임(sealife.js), 그리기(creatureart.js)
import { test, eq, ok } from './harness.js';
import { SPECIES, DEX } from '../creatures.js';
import { createLife } from '../sealife.js';
import { loadCreatureArt, drawCreature, drawSpecies, creatureBox } from '../creatureart.js';
import { REGIONS } from '../regions.js';
import { LINES } from '../nova.js';
import { reachable } from '../rules.js';
import { emptyRobot } from '../assembly.js';

const SEA = REGIONS.sea;
const seeded = (n = 1) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const bot = (x, y) => ({ x, y, alt: 0 });
const FAR = () => bot(-50, -50);
const life = n => createLife(SEA, { rand: seeded(n) });
const get = (l, id) => l.list.find(c => c.species === id);
const photos = evs => evs.filter(e => e.type === 'photo');
const canvas = () => { const c = document.createElement('canvas'); c.width = 400; c.height = 400; return c.getContext('2d', { willReadFrequently: true }); };
const run = (l, s, sec, dt = 0.1, r = 1.2) => { const out = []; for (let i = 0; i < Math.round(sec / dt); i++) out.push(...l.update(dt, s, r)); return out; };

test('생물 14종: 순서, 글자, 그림, 대사', async () => {
  eq(DEX.sea, 'turtle clownfish manta seahorse octopus atolla spidercrab nautilus tubeworm dumbo vampire anglerfish giantsquid spermwhale'.split(' '));
  const art = await loadCreatureArt();
  for (const id of DEX.sea) {
    const s = SPECIES[id];
    ok(s.id === id && s.name && s.fact && s.fact.length <= 24 && ['얕은 바다', '깊은 바다'].includes(s.depth) && `dex.${id}` in LINES, id);
    ok(LINES[`dex.${id}`].startsWith(s.name), `${id} 이름이 대사와 다름`);
    ok(SEA.areas.some(a => a.name === s.area), `${id} 구역 ${s.area}`);
    ok(s.w > 0 && s.emoji && ['tentacle', 'swim', 'flap', 'legs', 'none'].includes(s.sway) && typeof s.side === 'boolean', `${id} 모양`);
    for (const k of ['img', 'glow', 'hide']) if (s[k]) {
      const im = art.get(s[k]);
      ok(im && im.naturalWidth >= 250, `${s[k]} 그림을 못 불러옴`);
      eq([im.naturalWidth, im.naturalHeight], [art.get(s.img).naturalWidth, art.get(s.img).naturalHeight], `${s[k]} 크기`);
    }
  }
  eq(new Set([...SEA.life, ...SEA.items].map(l => l.species).filter(Boolean)).size, 14);
  eq(createLife(SEA).list.map(c => c.species).sort(), [...DEX.sea].sort());
});

test('생물이 저마다 말한 구역에 산다', () => {
  for (const c of life().list) {
    if (c.mode === 'pass') continue;
    const a = SEA.areas.find(z => c.x >= z.x && c.x < z.x + z.w && c.y >= z.y && c.y < z.y + z.h);
    eq(a && a.name, SPECIES[c.species].area, c.species);
  }
});

test('제자리 생물은 처음 파츠로 볼 수 있다(조명 없이도)', () => {
  const cells = [...reachable(SEA, { ...emptyRobot(), move: 'screw', left: 'claw', right: 'claw' })].map(k => k.split(',').map(Number));
  const still = life().list.filter(c => c.mode === 'still');
  eq(still.length, 9);
  for (const c of still) {
    ok('.s'.includes(SEA.map[Math.floor(c.y)][Math.floor(c.x)]), `${c.species} 자리가 막힘`);
    ok(cells.some(([x, y]) => Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) <= 1.2), `${c.species}에 못 다가감`);
  }
});

test('같은 순간에 둘이 보이면 둘 다 찍힌다', () => {
  const l = life(), a = get(l, 'seahorse'), b = get(l, 'octopus');
  const evs = photos(l.update(0.05, bot((a.x + b.x) / 2, (a.y + b.y) / 2), 4.5)).filter(e => ['seahorse', 'octopus'].includes(e.species));
  eq(evs.map(e => e.species).sort(), ['octopus', 'seahorse']);
  ok(evs.every(e => Number.isFinite(e.x) && Number.isFinite(e.y)));
});

test('한 마리는 8초 안에 다시 찍히지 않는다', () => {
  const l = life(), at = bot(28.5, 8.4);
  const n = evs => photos(evs).filter(e => e.species === 'spidercrab').length;
  eq(n(run(l, at, 7.9)), 1);
  eq(n(run(l, FAR(), 1)), 0);
  const l2 = life();
  eq(n(run(l2, at, 1)), 1);
  eq(n(run(l2, FAR(), 2)) + n(run(l2, at, 1)), 0, '8초 안에 또 찍힘');
  eq(n(run(l2, FAR(), 9)) + n(run(l2, at, 1)), 1, '9초 뒤에도 안 찍힘');
});

test('14종 모두 가까이 가면 한 번 반응하고 1.2초 안팎으로 끝난다', () => {
  for (const id of DEX.sea) {
    const l = life(), c = get(l, id), whale = c.mode === 'pass';
    if (whale) c.next = 0;   // 고래는 바로 지나가게
    const evs = run(l, whale ? bot(35, 14) : bot(c.x, c.y + 1.1), whale ? 17 : 4, 0.05).filter(e => e.species === id);
    eq(evs.filter(e => e.type === 'react').length, 1, id);
    ok(evs.some(e => e.type === 'photo'), `${id} 사진이 없음`);
    ok(evs.findIndex(e => e.type === 'photo') < evs.findIndex(e => e.type === 'react'), `${id} 찍히기 전에 반응`);
    eq(c.react, -1, `${id} 반응이 안 끝남`);
  }
});

test('돌아다니는 생물 4종은 처음 파츠로 자기 구역 안에서 찍을 수 있다(조명 없이도)', () => {
  const cells = [...reachable(SEA, { ...emptyRobot(), move: 'screw', left: 'claw', right: 'claw' })].map(k => k.split(',').map(n => +n + 0.5));
  for (const seed of [1, 7, 99]) {
    const ids = life(seed).list.filter(c => c.mode === 'roam').map(c => c.species);
    eq([...ids].sort(), ['dumbo', 'giantsquid', 'manta', 'turtle']);
    for (const id of ids) {
      const l = life(seed), c = get(l, id), a = SEA.areas.find(z => z.name === SPECIES[id].area);
      const mine = cells.filter(([x, y]) => x > a.x && x < a.x + a.w && y > a.y && y < a.y + a.h);
      let shot = false;
      for (let i = 0; i < 600 && !shot; i++) {   // 갈 수 있는 칸 가운데 생물과 가장 가까운 곳에서 기다린다
        const [x, y] = mine.reduce((b, q) => (Math.hypot(q[0] - c.x, q[1] - c.y) < Math.hypot(b[0] - c.x, b[1] - c.y) ? q : b));
        shot = photos(l.update(0.05, bot(x, y), 1.2)).some(e => e.species === id);
      }
      ok(shot, `${id}가 30초 동안 안 찍힘(seed ${seed})`);
    }
  }
});

test('문어는 보이면 색이 드러나고 4칸 밖으로 가면 다시 숨는다', () => {
  const l = life(), c = get(l, 'octopus');
  run(l, FAR(), 1); eq(c.show, 0);
  run(l, bot(c.x, c.y + 1), 0.3, 0.05); ok(c.show > 0.05 && c.show < 0.9, `서서히 안 바뀜 ${c.show}`);
  run(l, bot(c.x, c.y + 1), 2); eq(c.show, 1);
  run(l, bot(c.x, c.y + 3.5), 3); eq(c.show, 1, '4칸 안인데 숨음');
  run(l, bot(c.x, c.y + 4.3), 3); eq(c.show, 0);
});

test('관벌레는 관 속으로 숨었다가 1.5초 뒤 나온다', () => {
  const l = life(), c = get(l, 'tubeworm'), at = bot(c.x, c.y + 1.1);
  for (let i = 0; i < 40 && c.react < 0.3; i++) l.update(0.05, at, 1.2);
  eq(c.hide, 1);
  run(l, at, 0.9, 0.05); eq(c.hide, 1, '너무 빨리 나옴');
  run(l, at, 1.5, 0.05); eq(c.hide, 0);
});

test('돌아다니는 생물은 자기 구역을 안 벗어나고 NaN이 없다', () => {
  for (const seed of [1, 7, 99]) {
    const l = life(seed), r = l.list.filter(c => c.mode === 'roam');
    eq(r.length, 4);
    const from = r.map(c => [c.x, c.y]), far = r.map(() => 0);
    for (let i = 0; i < 2400; i++) {
      const t = i * 0.05, s = bot(20 + 19 * Math.sin(t * 0.21), 14 + 13 * Math.sin(t * 0.13));   // 로봇이 지도를 휘젓고 다닌다
      if (i % 40 === 0) l.startle(s.x, s.y);
      l.update(0.05, s, 3);
      for (const c of l.list) for (const k of ['x', 'y', 'z', 'rot', 'turn', 'ph', 'show', 'hide']) ok(Number.isFinite(c[k]), `${c.species}.${k} = ${c[k]}`);
      r.forEach((c, j) => {
        const a = c.box;
        ok(c.x >= a.x && c.x <= a.x + a.w && c.y >= a.y && c.y <= a.y + a.h, `${c.species}가 구역 밖 ${c.x},${c.y}`);
        far[j] = Math.max(far[j], Math.hypot(c.x - from[j][0], c.y - from[j][1]));
      });
    }
    far.forEach((d, j) => ok(d > 3, `${r[j].species}가 거의 안 움직임 ${d}`));
  }
});

test('제자리 생물은 밀리거나 놀라도 제자리로 돌아온다', () => {
  const l = life(), still = l.list.filter(c => c.mode === 'still'), home = still.map(c => [c.x, c.y]);
  for (const c of still) for (let i = 0; i < 40; i++) { if (i % 10 === 0) l.startle(c.x, c.y); l.update(0.05, bot(c.x + 0.2, c.y), 3); }
  still.forEach((c, i) => ok(Math.hypot(c.x - home[i][0], c.y - home[i][1]) < 2, `${c.species}가 멀리 감`));
  run(l, FAR(), 12);
  still.forEach((c, i) => ok(Math.hypot(c.x - home[i][0], c.y - home[i][1]) < 0.02, `${c.species}가 안 돌아옴`));
});

test('향유고래는 60초 안에 한 번 이상 해구를 지나간다', () => {
  for (const seed of [1, 5, 42]) {
    const l = life(seed), w = get(l, 'spermwhale'), at = bot(35, 14);
    let lo = 99, hi = -99, calls = [], shots = 0;
    for (let i = 0; i < 1200; i++) {
      for (const e of l.update(0.05, at, 1.2)) { if (e.type === 'pass') calls.push(i * 0.05); if (e.type === 'photo' && e.species === 'spermwhale') shots++; }
      if (!w.on) continue;
      lo = Math.min(lo, w.y); hi = Math.max(hi, w.y);
      ok(w.x > 32 && w.x < 39, `고래가 해구 밖 ${w.x}`);
    }
    ok(lo < 0 && hi > 27, `해구를 다 안 지남 ${lo}~${hi}`);
    ok(shots >= 1, '6칸 안인데 안 찍힘');
    calls.slice(1).forEach((t, i) => ok(t - calls[i] >= 19.9 && t - calls[i] <= 35.1, `간격 ${t - calls[i]}`));
  }
});

test('향유고래는 해구 가장자리에서도 지나갈 때마다 찍힌다(조명 없이도)', () => {
  const miss = [];
  for (const [x, y] of [[40.5, 13.5], [40.5, 11], [40.5, 4.5], [39.5, 14], [30.5, 3.5]]) for (const down of [true, false]) {
    const l = life(), w = get(l, 'spermwhale');
    w.next = 0; w.down = !down;   // 지나가기 시작할 때 방향이 뒤집힌다
    if (!photos(run(l, bot(x, y), 19, 0.05)).some(e => e.species === 'spermwhale')) miss.push(`(${x},${y}) ${down ? '아래로' : '위로'}`);
  }
  eq(miss, []);
});

// 여섯 화면: [이름, 화면 폭·높이, 조종 띠가 덮는 높이(px)]. 카메라 식은 world.js의 aimCamera와 같다(app.test.js가 실제 화면으로 맞춰 본다)
const SCREENS = [[1366, 1024, 307], [1024, 1366, 330], [1092, 880, 267], [984, 1092, 283], [812, 375, 184], [375, 812, 211]];
const viewAt = ([w, h, pad], x, y) => {
  const T = Math.min(w, h) / 7, port = w / h <= 1.1, area = (h - pad) / T, vw = w / T, vh = port ? area : h / T;
  return { x: Math.max(0, Math.min(42 - vw, x - vw / 2)), y: Math.max(0, Math.min(28 - area, y - vh / 2)), w: vw, h: vh };
};
// 고래 그림이 화면에 보이는 비율: 실제 그림의 불투명한 점(가운데에서 잰 칸)으로 센다. sealife.js의 어림 모양과 따로 재서 맞춰 본다
let WHALE = [];
async function whaleDots() {
  if (WHALE.length) return;
  const im = (await loadCreatureArt()).get(SPECIES.spermwhale.img), W = 70, H = Math.round(W * im.naturalHeight / im.naturalWidth), k = SPECIES.spermwhale.w / W;
  const g = canvas(); g.drawImage(im, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 60) WHALE.push([(x + 0.5 - W / 2) * k, (y + 0.5 - H / 2) * k]);
}
const shown = (c, v) => {
  const co = Math.cos(c.rot), si = Math.sin(c.rot);
  let n = 0;
  for (const [u, q] of WHALE) { const x = c.x + u * co - q * si, y = c.y + u * si + q * co; if (x > v.x && x < v.x + v.w && y > v.y && y < v.y + v.h) n++; }
  return n / WHALE.length;
};
// 고래가 한 번 지나가는 동안: 찍힐 때 보인 비율, 가장 많이 보인 비율, 운 때·처음 5% 보인 때·찍힌 때(초)
function onePass(screen, x, y, down) {
  const l = life(), w = get(l, 'spermwhale'), v = viewAt(screen, x, y), o = { best: 0, shot: null, at: null, from: null, cries: [] };
  l.list.splice(0, l.list.length, w);
  w.next = 0; w.down = !down;
  for (let i = 0; i < 400; i++) {
    const evs = l.update(0.05, bot(x, y), 1.2, v);
    if (!w.on) break;
    const n = shown(w, v);
    o.best = Math.max(o.best, n);
    if (n >= 0.05 && o.from === null) o.from = i * 0.05;
    for (const e of evs) {
      if (e.type === 'photo' && o.at === null) { o.shot = n; o.at = i * 0.05; }
      if (e.type === 'pass' && e.near) o.cries.push(i * 0.05);
    }
  }
  return o;
}

test('향유고래는 여섯 화면 모두에서 몸이 보일 때만 찍히고, 보이면 꼭 찍힌다. 울음도 그때 난다', async () => {
  await whaleDots();
  const bad = [];
  for (const sc of SCREENS) {
    for (let x = 26.5; x < 42; x++) for (let y = 0.5; y < 28; y += 3) for (const down of [true, false]) {
      const o = onePass(sc, x, y, down), at = `${sc[0]}x${sc[1]} (${x},${y}) ${down ? '아래로' : '위로'}`;
      if (o.at !== null && o.shot < Math.min(0.2, o.best * 0.75)) bad.push(`${at} 덜 보일 때 찍힘 ${o.shot.toFixed(2)}, 가장 많이 ${o.best.toFixed(2)}`);
      if (o.at === null && o.best > 0.15) bad.push(`${at} 보였는데 안 찍힘 ${o.best.toFixed(2)}`);
      if (o.cries.length !== (o.at === null ? 0 : 1)) bad.push(`${at} 울음 ${o.cries.length}번, 찍힘 ${o.at}`);
      else if (o.at !== null && !(o.at >= o.cries[0] && Math.abs(o.from - o.cries[0]) <= 3)) bad.push(`${at} 울음 ${o.cries[0].toFixed(1)}초, 5% 보임 ${o.from.toFixed(1)}초, 찍힘 ${o.at.toFixed(1)}초`);
    }
    for (const [x, y] of [[29, 21.5], [27, 8], [30, 27.5]]) { const o = onePass(sc, x, y, true); if (o.at === null && o.best > 0.15) bad.push(`${sc[0]}x${sc[1]} (${x},${y}) 보였는데 안 찍힘 ${o.best.toFixed(2)}`); }
    for (const down of [true, false]) ok(onePass(sc, 41.5, 20.5, down).at !== null, `${sc} 오른쪽 끝에서 안 찍힘`);
  }
  eq(bad.length, 0, bad.slice(0, 12).join(' | '));
});

test('보던 고래가 화면에서 빨리 멀어져도 놓치지 않는다', async () => {
  await whaleDots();
  // 고래가 들어오는데 로봇이 옆으로 달아난다: 잘 보일 때를 기다리다 못 찍으면 안 된다
  const l = life(), w = get(l, 'spermwhale');
  l.list.splice(0, l.list.length, w);
  w.next = 0; w.down = false;
  let best = 0, shot = false, x = 33;
  for (let i = 0; i < 400; i++) {
    const v = viewAt(SCREENS[1], x, 6);
    for (const e of l.update(0.05, bot(x, 6), 1.2, v)) if (e.type === 'photo') shot = true;
    if (!w.on) break;
    best = Math.max(best, shown(w, v));
    if (shown(w, v) > 0.16) x = Math.max(20, x - 0.2);   // 1초에 4칸
  }
  ok(best > 0.15 && best < 0.4, `상황이 안 만들어짐 ${best}`);
  ok(shot, `${best.toFixed(2)}까지 보였는데 안 찍힘`);
});

test('동작 줄이기: 옆걸음·뒷걸음·돌진·숨기도 1/3로 준다', () => {
  const go = (id, calm) => {
    const l = createLife(SEA, { rand: seeded(1), calm }), c = get(l, id), x0 = c.x;
    l.list.splice(0, l.list.length, c);
    c.dir = 1; c.react = -1; c.wait = 0.05; c.a = 0; c.tx = 99; c.left = 99;
    let far = 0, hide = 0;
    for (let i = 0; i < 26; i++) { l.update(0.05, bot(-50, -50), 1.2); far = Math.max(far, Math.abs(c.x - x0)); hide = Math.max(hide, c.hide); }
    return { far, hide };
  };
  for (const id of ['spidercrab', 'nautilus']) { const a = go(id, false).far, b = go(id, true).far; ok(a > 0.8 && b > 0.1 && b < a * 0.36, `${id} ${b} / ${a}`); }
  eq(go('clownfish', false).hide, 1);
  const h = go('clownfish', true).hide; ok(h > 0.2 && h < 0.36, `흰동가리 ${h}`);
  // 대왕오징어: 반응이 없을 때보다 더 나간 만큼을 견준다
  const plain = calm => { const l = createLife(SEA, { rand: seeded(1), calm }), c = get(l, 'giantsquid'), x0 = c.x; l.list.splice(0, l.list.length, c); c.a = 0; c.tx = 99; c.left = 99; for (let i = 0; i < 26; i++) l.update(0.05, bot(-50, -50), 1.2); return Math.abs(c.x - x0); };
  const a = go('giantsquid', false).far - plain(false), b = go('giantsquid', true).far - plain(true);
  ok(a > 0.8 && b > 0.05 && b < a * 0.4, `대왕오징어 ${b} / ${a}`);
});

test('숨어 있는(안 지나가는) 고래는 찍히지 않는다', () => {
  const l = life(), w = get(l, 'spermwhale');
  ok(!w.on);
  eq(photos(l.update(0.05, bot(w.x, w.y), 9)).filter(e => e.species === 'spermwhale'), []);
});

const inked = g => g.getImageData(0, 0, 400, 400).data.reduce((n, v, i) => n + (i % 4 === 3 && v > 20 ? 1 : 0), 0);

test('그림이 없으면 이모지로 그린다(예외 없음)', async () => {
  await loadCreatureArt();
  for (const id of DEX.sea) {
    const g = canvas();
    drawSpecies(g, id, 200, 200, 200, 1, { art: new Map() });
    ok(inked(g) > 500, `${id} 이모지가 안 보임`);
  }
  for (const c of life().list) { const g = canvas(); c.on = true; drawCreature(g, c, 200, 200, 60, 1, 'body', new Map()); ok(inked(g) > 100, c.species); drawCreature(g, c, 200, 200, 60, 1, 'glow', new Map()); }
});

test('향유고래는 어둠 위에도 은은하게 비치고, 빛이 없는 다른 생물은 그렇지 않다', async () => {
  await loadCreatureArt();
  const g = canvas(), c = get(life(), 'spermwhale');
  drawCreature(g, c, 200, 200, 40, 1, 'glow');
  const d = g.getImageData(200, 200, 1, 1).data[3];
  ok(d > 30 && d < 130, `은은하지 않음 ${d}`);
  const h = canvas(), t = get(life(), 'turtle');
  drawCreature(h, t, 200, 200, 60, 1, 'glow');
  eq(inked(h), 0);
  // 로봇이 몸 위에 있으면 빛을 끈다(로봇 위로 고래 무늬가 비치지 않게), 멀어지면 다시 켠다
  const l = life(), w = get(l, 'spermwhale'), at = (x, y) => { w.on = true; w.down = true; w.by = 14; l.update(0, bot(x, y), 1.2); const q = canvas(); drawCreature(q, w, 200, 200, 40, 1, 'glow'); return inked(q); };
  for (const y of [11.3, 14, 17]) eq(at(35, y), 0, `몸 위(35,${y})인데 빛남`);
  ok(at(40.5, 14) > 1000, '떨어져 있는데 빛이 없음');
});

test('그림: 14종 모두 그려지고, 시간이 지나면 모양이 움직이고, 변환이 되돌아온다', async () => {
  await loadCreatureArt();
  for (const id of DEX.sea) {
    const a = canvas(), b = canvas();
    drawSpecies(a, id, 200, 200, 240, 0.2, {}); drawSpecies(b, id, 200, 200, 240, 0.9, {});
    ok(inked(a) > 3000, `${id} 안 그려짐`);
    const A = a.getImageData(0, 0, 400, 400).data, B = b.getImageData(0, 0, 400, 400).data;
    ok(A.some((v, i) => Math.abs(v - B[i]) > 40), `${id} 안 움직임`);
    const m = a.getTransform(); eq([m.a, m.b, m.c, m.d, m.e, m.f], [1, 0, 0, 1, 0, 0]); eq(a.globalAlpha, 1);
  }
  for (const c of life().list) { const [w, h, up] = creatureBox(c); ok(w > 0 && h > 0 && Number.isFinite(up), c.species); }
});

test('동작 줄이기: 반응할 때 몸이 움직이는 폭도 1/3로 준다', async () => {
  const real = window.matchMedia;
  let calm;
  window.matchMedia = q => ({ matches: /reduced-motion/.test(q) });
  try { calm = await import(`../creatureart.js?calm=${Date.now()}`); } finally { window.matchMedia = real; }
  // 반응하는 동안 몸 가운데(첫 translate)와 기울기(첫 rotate)가 쉴 때와 얼마나 다른가
  const swing = (mod, id) => {
    const c = get(life(), id), at = react => {
      const g = canvas(), out = { x: 0, y: 0, a: null }, { translate, rotate } = g;
      let first = true;
      g.translate = (x, y) => { if (first) { out.x = x; out.y = y; first = false; } translate.call(g, x, y); };
      g.rotate = a => { out.a ??= a; rotate.call(g, a); };
      c.react = react;
      mod.drawCreature(g, c, 200, 200, 60, 1, 'body', new Map());
      return out;
    };
    const rest = at(-1);
    let move = 0, turn = 0, end = 0;
    for (let i = 1; i <= 24; i++) {
      const o = at(i * 0.05);
      move = Math.max(move, Math.hypot(o.x - rest.x, o.y - rest.y)); end = Math.abs((o.a || 0) - (rest.a || 0)); turn = Math.max(turn, end);
    }
    return { move, turn, end };
  };
  for (const id of ['turtle', 'dumbo', 'manta']) {
    const a = swing({ drawCreature }, id), b = swing(calm, id);
    ok(a.move > 10, `${id} 원래 움직임 ${a.move}`);
    ok(b.move > 0 && b.move < a.move * 0.36, `${id} ${b.move} / ${a.move}`);
  }
  const t = swing(calm, 'turtle');
  ok(t.turn < Math.PI / 4 && t.end < 0.01, `바다거북이 많이 돌거나 끝에서 튐 ${t.turn}, ${t.end}`);
});
