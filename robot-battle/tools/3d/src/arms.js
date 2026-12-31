/* 장비 공격: 질문 게임 상점에서 산 장비가 그대로 필살기가 된다. 방패는 1단계, 무기는 2단계, 날개는 3단계.
   새 장비를 넣으면 KIND에 성질 하나만 적으면 된다 */
import * as T from 'three';
import { GLOW, STREAK, FIRE, STAR } from './fx.js';
const R = Math.random, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, pick = a => a[R() * a.length | 0];
const CANDY = ['#ff4fa0', '#ffe14a', '#5ae6ff', '#8dff5a', '#b98aff'];
const KIND = { sword: 'bolt', hammer: 'bolt', hex: 'bolt', axe: 'fire', fire: 'fire', pack: 'fire', jet: 'fire', lionsh: 'fire', saw: 'spark', drill: 'spark', fish: 'water', trident: 'water', minigun: 'water', pop: 'candy', bubble: 'candy', fly: 'candy', pencil: 'star', angel: 'star', starsh: 'star', ice: 'ice', heli: 'wind', drag: 'dark', gun: 'plasma' };

export function makeArms(k) {
  const { fx, snd, tw, wait, go, follow, smack, shake, light, pf, E, S, land, leap, wide, settle, dust, melee } = k, H = () => k.hero(), B = () => k.boss();
  const fly = (v, up = .2) => V(R() - .5, (R() - .5) + up, R() - .5).normalize().multiplyScalar(v * (.4 + R() * .9));
  /* 성질마다 다르게 터진다 */
  const burst = (el, p, c, s = 1) => {
    const n = Math.round(14 * s);
    if (el === 'bolt') { for (let i = 0; i < 2 + s * 2; i++) fx.zap(p, p.clone().add(fly(7 * s)), c, .1, 7, 1.6); fx.sparks(p, 16 * s, c, 34); }
    else if (el === 'fire') fx.fire(p, n, 2.6 * s, 13 * s);
    else if (el === 'dark') { for (let i = 0; i < n; i++) fx.add(p, pick([c, '#7a1cff', '#ff3adf']), { v: fly(13 * s, .4), drag: 3, g: -5, s: 1.2 * s, grow: 2.8 * s, t: FIRE, l: .3 + R() * .5, a: .8 }); }
    else if (el === 'water') { for (let i = 0; i < n * 1.6; i++) fx.add(p, pick(['#7fe0ff', '#e8fbff', c]), { v: fly(20 * s, .9), g: 40, s: .16 + R() * .3, t: GLOW, l: .5 + R() * .5, b: 1.4, floor: 1 }); fx.smoke(p, 4 * s, '#8fd8f4', 2.4 * s, 7); }
    else if (el === 'candy') { for (let i = 0; i < n; i++) fx.add(p, pick(CANDY), { v: fly(22 * s, .5), g: 18, drag: 1, s: .5 + R() * .9, t: STAR, l: .5 + R() * .6, b: 1.2 }); }
    else if (el === 'star') { for (let i = 0; i < n; i++) fx.add(p, pick([c, '#fff6c0', '#ffd64a']), { v: fly(20 * s, .3), drag: 1.6, s: .4 + R(), t: STAR, l: .4 + R() * .6, b: 1.4 }); }
    else if (el === 'ice') { for (let i = 0; i < n * 1.5; i++) fx.add(p, pick(['#e6fbff', '#7fdcff', c]), { v: fly(32 * s), g: 14, drag: 1, s: .16, st: .06, t: STREAK, l: .3 + R() * .5, b: 2.4 }); fx.smoke(p, 5 * s, '#d8f4ff', 2.6 * s, 8); }
    else if (el === 'wind') { fx.smoke(p, 9 * s, '#c8ffd8', 2.6 * s, 14, { l: .7 }); fx.ring(p, 9 * s, c, .3); }
    else if (el === 'plasma') { fx.ring(p, 7 * s, c, .28); for (let i = 0; i < n; i++) fx.add(p, pick([c, '#fff']), { v: fly(20 * s), drag: 3, s: .5 + R() * .5, t: GLOW, l: .3 + R() * .3, b: 2 }); }
    else fx.sparks(p, 40 * s, '#ffc04a', 40);
  };
  const trail = (el, p, c, s = 1) => { fx.add(p, c, { s: 1.5 * s, t: GLOW, l: .1, b: 2.4, fix: 1 }); fx.add(p, '#fff', { s: .7 * s, t: GLOW, l: .08, b: 3, fix: 1 }); if (el === 'fire' || el === 'dark') fx.add(p, el === 'dark' ? c : '#ff8a1e', { v: fly(2), s: .8 * s, grow: 1.8 * s, t: FIRE, l: .35, a: .7 }); else if (el === 'candy' || el === 'star') fx.add(p, el === 'candy' ? pick(CANDY) : c, { v: fly(3), s: .7 * s, t: STAR, l: .4 }); else fx.add(p, c, { v: fly(4), s: .35 * s, t: GLOW, l: .35, b: 1.5 }); };
  /* 날아가는 탄 하나 */
  const shot = (a, b, d, el, c, s = 1, bow = 0) => tw(d, u => { const p = a.clone().lerp(b, u); p.y += Math.sin(u * Math.PI) * bow; trail(el, p, c, s); }, E.lin).then(() => burst(el, b, c, .5 * s));
  const chest = (dx = -2, y = 8, z = 2.4) => V(B().p.x + dx, B().p.y + y, z), jit = (p, n) => p.add(V(0, (R() - .5) * n, (R() - .5) * n));

  /* 무기마다 다른 마무리. 칼 공격 가운데에 끼어든다 */
  const SKILL = {
    async bolt(c) { pf.night = 1; go([-6, 3, 21], [6, 11, 0], 54, .2, E.out, -.05); for (let i = 0; i < 5; i++) { const q = V(B().p.x + (R() - .5) * 3, 0, (R() - .5) * 3 + 1), top = V(q.x + (R() - .5) * 12, 34, -6); for (let j = 0; j < 3; j++) fx.zap(top, chest(0, 8, 1), j ? c : '#fff', j ? .55 : 1, 13, 3.4); fx.crack(q, 4 + i, c); fx.wave(q, 9 + i * 3, c, .4); k.cut('#dff2ff', .12); snd.play('laser', .5, .6 + i * .1); smack(jit(chest(), 4), i === 4 ? 2 : 1, { share: .07, vx: 1.5, pose: i % 2 ? 'gut' : 'hurt' }); for (let j = 0; j < 3; j++) { await wait(.05); fx.zap(top, chest(0, 8, 1), j % 2 ? '#fff' : c, .9 - j * .2, 13, 3.8); } } pf.night = 0; },
    async fire(c) { go([-13, 3.4, 16], [6, 5, 0], 54, .2, E.out, .06); const x0 = H().p.x + 3, x1 = B().p.x; snd.play('beam', .5, .8); for (let i = 0; i < 6; i++) { const p = V(lerp(x0, x1, i / 5), .4, 0); for (let j = 0; j < 9; j++) fx.add(p, pick(['#ff8a1e', '#ff4a12', '#ffd04a']), { v: V((R() - .5) * 5, 12 + R() * 22, (R() - .5) * 5), drag: 1.4, s: 1.2, grow: 3, t: FIRE, l: .4 + R() * .4, a: .85 }); fx.crack(p, 4.5, c); light(p, '#ff7a20', 260); shake(.4); snd.play('boom', .35, 1.3 + i * .05); await wait(.06); } smack(chest(-1, 7), 2, { share: .3, vx: 6 }); fx.boom(chest(0, 6), .8); await wait(.12); },
    async water(c) { go([-8, 2.6, 20], [7, 9, 0], 54, .2, E.out, .05); snd.play('whoosh', 1.2, .6); fx.wave(V(B().p.x, 0, 0), 18, c, .7); const f = B(); f.pose('air', .1); smack(chest(0, 3), 1, { share: .1, vx: 0, pose: 'air' }); await tw(.95, u => { f.p.y = 9 * Math.sin(u * Math.PI); f.piv.rotation.x = -u * 6.2832; for (let i = 0; i < 7; i++) { const a = R() * 6.28, r = 1.5 + R() * 2.4; fx.add(V(f.p.x + Math.cos(a) * r, .3, Math.sin(a) * r), pick(['#7fe0ff', '#e8fbff', c]), { v: V(Math.cos(a) * 3, 26 + R() * 14, Math.sin(a) * 3), g: 40, s: .3 + R() * .5, t: GLOW, l: .8, b: 1.1 }); } if (R() < .5) fx.smoke(V(f.p.x, 1 + R() * 9, 0), 1, '#8fd8f4', 4, 5); }, E.lin); f.p.y = 0; f.piv.rotation.x = 0; land(f, 15, 1.5); smack(chest(), 2, { share: .2, vx: 2, pose: 'gut' }); burst('water', chest(-1, 3), c, 1.6); },
    async candy(c) { go([-7, 3, 20], [6, 9, 0], 54, .2, E.out, -.05); snd.play('up', .8, 1.3); const all = []; for (let i = 0; i < 12; i++) { const t = jit(chest(-.5, 7), 6); all.push(shot(V(t.x - 12 + R() * 8, 28, t.z - 6 + R() * 10), t, .34, 'candy', pick(CANDY), 1.3).then(() => { smack(t, 1, { share: .025, vx: 1.2, pose: i % 2 ? 'gut' : 'hurt', c: pick(CANDY), r: 1 + i * .05 }); })); await wait(.055); } await Promise.all(all); burst('candy', chest(), c, 2); },
    async star(c) { go([-3, 6, 21], [5, 9, 0], 50, .2, E.out); const m = chest(-3.4, 8.4, 3.4), P = [...Array(6)].map((_, i) => { const a = Math.PI / 2 + i * 2 * 6.2832 / 5; return m.clone().add(V(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0)); }); for (let i = 0; i < 5; i++) { snd.play('slash', .4, 1.5 + i * .12); await tw(.11, u => { for (let j = 0; j < 4; j++) fx.add(P[i].clone().lerp(P[i + 1], Math.max(0, u - j * .06)), j ? c : '#fff', { s: .55, t: GLOW, l: .9 - i * .1, b: 1.8, fix: 1 }); }, E.lin); } snd.play('ting', 1); await wait(.14); smack(chest(-1.5, 8), 2, { share: .3, vx: 7 }); burst('star', m, c, 2.4); await wait(.1); },
  };
  const skill = (id, c) => (SKILL[KIND[id]] || SKILL.bolt)(c);

  /* 2단계 총: 쌍둥이 대포, 물총 */
  async function guns(id, c) {
    const h = H(), el = KIND[id], twin = id === 'gun', muzzle = s => twin ? h.at('back', s * 1.35, 2.05, 3.4) : h.at('haL', 0, .4, 2.6);
    h.pose(twin ? 'crouch' : 'hip', .2); h.sh.aura = 1; snd.play('charge', .7, 1.7); go([h.p.x + 9, 5, 9], [h.p.x, 7.5, 0], 42, .5, E.out, .06); pf.lines = .4;
    for (let i = 0; i < 8; i++) { for (const s of twin ? [1, -1] : [1]) { const m = muzzle(s); fx.add(m, c, { s: .7 + i * .24, t: GLOW, l: .1, b: 2.4, fix: 1 }); fx.add(m.clone().add(fly(5)), c, { v: V(), s: .3, t: GLOW, l: .2, b: 2 }); } await wait(.06); }
    pf.lines = 0; go([-20, 7, 15], [2.4, 7, 0], 50, .16, E.out, -.05); const n = twin ? 8 : 20, all = [];
    for (let i = 0; i < n; i++) { const m = muzzle(i % 2 ? 1 : -1), t = jit(chest(-1.6, 7.5), twin ? 4 : 5); fx.star(m, twin ? 4 : 2.2, c, .08); h.p.x -= twin ? .12 : .02; snd.play('laser', twin ? .7 : .35, twin ? .8 + R() * .2 : 1.6 + R() * .4); shake(twin ? .35 : .15); all.push(shot(m, t, twin ? .16 : .14, el, c, twin ? 1.4 : .8).then(() => { if (twin || i % 3 === 0) smack(t, 1, { share: twin ? .06 : .07, vx: 1.6, pose: i % 2 ? 'gut' : 'hurt', c }); })); await wait(twin ? .11 : .05); }
    await Promise.all(all); go([-18, 3.4, 16], [3, 7, 0], 52, .3, E.out, .06); snd.play('charge', .7, 2.6); await wait(.3); snd.play('beam', 1); snd.play('boom', .9); k.cut(c, .16); h.pose(twin ? 'crouch' : 'hip', .05); let u0 = 0;
    await tw(.75, u => { const a = twin ? muzzle(1).lerp(muzzle(-1), .5) : muzzle(1), e = chest(0, 7.5, 0); fx.beam(a, a.clone().lerp(e, Math.min(1, u * 9)), Math.max(.01, (u > .85 ? (1 - u) / .15 : 1) * (twin ? 1.1 : .8)), c); fx.star(e, 4 + R() * 4, '#fff', .07); if (R() < .5) burst(el, e, c, .5); shake(.45); if (u > u0 + .28) { u0 = u; smack(chest(-1.6, 7.5), 1, { share: .06, vx: 3, c }); } }, E.lin);
    fx.beam(V(), V(), 0); smack(chest(-1.4, 7.5), 3, { share: .4, vx: 24, last: true, c, word: twin ? 'BLAST!' : 'SPLASH!' }); burst(el, chest(), c, 2.4); fx.boom(chest(0, 6, 0), .9); h.sh.aura = 0; await wait(.5); wide(.6); const x = h.p.x; await tw(.25, u => { h.p.x = lerp(x, h.home, u); }); await settle();
  }
  /* 2단계 드릴: 파고들어 갈아 낸 뒤 뚫고 지나간다 */
  async function drill(id, c) {
    const h = H(), sp = h.spin.slice(), v0 = sp.map(s => s.v); sp.forEach(s => { s.v = s.v.map(x => x * 5); }); h.pose('hip', .15); h.sh.aura = 1; snd.play('engine', 1, 1.7); go([h.p.x + 8, 4, 9], [h.p.x + 1, 5.5, 0], 42, .4, E.out, .06); for (let i = 0; i < 6; i++) { fx.sparks(h.at('haL', 0, -.45, 3), 5, c, 16); await wait(.07); }
    snd.play('whoosh', 1.4, .8); h.sh.on = true; pf.lines = 1; h.pose('lunge', .08); dust(h.p.x, 12); fx.wave(h.p, 12, c, .4); follow(() => [V(h.p.x - 7, 4, 10), V(h.p.x + 7, 6.4, 0)], 54, -.08); const x0 = h.p.x; await tw(.24, u => { h.p.x = lerp(x0, B().p.x - 7.4, u); }, E.in); pf.lines = 0; go([1.5, 5, 18], [6, 6.6, 0], 42, .2, E.out, .05); snd.play('beam', .7, 1.5); let t = 0;
    await tw(1.05, u => { const p = V(B().p.x - 2.4, 5.4, 2.2); h.p.x = B().p.x - 7.4 + Math.sin(u * 90) * .1; fx.sparks(p, 7, pick(['#ffd35a', '#fff', c]), 38, { dir: V(-1.6, .6, .6) }); shake(.34); pf.blur = .03; if (u > t) { t += .14; smack(p, 1, { share: .07, vx: 1, pose: 'gut', r: 1.4 + u * .5, c }); } }, E.lin);
    snd.play('whoosh', 1.4, 1.2); const x1 = h.p.x; k.slowTo(.25); go([12, 3.4, 19], [10, 6.5, 0], 46, .1, E.out, -.1); await tw(.12, u => { h.p.x = lerp(x1, 16.5, u); h.p.z = Math.sin(u * Math.PI) * 4; }, E.lin); k.slowTo(1); smack(chest(0, 6.4), 3, { share: .5, vx: -6, last: true, word: 'KRAKOOM!', c }); fx.boom(chest(0, 5, 0), 1); fx.crack(B().p, 7, c); await wait(.5); sp.forEach((s, i) => { s.v = v0[i]; });
    h.pose('tuck', .1); wide(.8); await leap(h, h.home, 13, .7, -2); h.sh.on = false; h.sh.aura = 0; land(h, 9); await settle();
  }
  /* 3단계 날개: 날아올라 퍼붓고, 급강하해서 끝낸다 */
  async function wings(id, c) {
    const h = H(), el = KIND[id], w = h.gear.filter(g => g.slot === 'wing').map(g => ({ g, y: g.o.rotation.y, s: Math.sign(g.o.position.x) })), flap = a => w.forEach(q => { q.g.o.rotation.y = q.y + q.s * a; });
    h.pose('crouch', .2); h.sh.aura = 1.3; snd.play('charge', .8, 1.4); pf.night = 1; go([h.p.x - 9, 5, -9], [h.p.x, 7.5, 0], 44, 0); go([h.p.x - 12, 6, 4], [h.p.x + 1, 8, 0], 44, .8, E.out, .05); k.oncut(true);
    await tw(.8, u => { flap(Math.sin(u * 26) * .4 * u); burst0(el, h.at('back', (R() - .5) * 7, R() * 3, 0), c); if (R() < .3) { shake(.2); fx.zap(h.at('haL'), h.at('haR'), c, .07, 7, 1.4); } }, E.lin); k.oncut(false);
    snd.play('whoosh', 1.5, .8); fx.wave(h.p, 20, c, .6); fx.crack(h.p, 6, c); dust(h.p.x, 16); shake(.7); h.sh.on = true; h.pose('air', .1); follow(() => [V(-17, 3 + h.p.y * .35, 19), V(h.p.x + 5, h.p.y * .8 + 6, 0)], 52, -.07); const x0 = h.p.x;
    await tw(.5, u => { h.p.y = 16 * E.out(u); h.p.x = lerp(x0, -7, u); h.piv.rotation.y = 6.2832 * u; flap(Math.sin(u * 30) * .5); trail(el, h.at('back', 0, 0, -1), c, 1.6); }, E.lin); h.piv.rotation.y = 0; h.sh.on = false;
    // 하늘에서 퍼붓기
    go([-23, 15, 24], [-.5, 11.5, 0], 54, .25, E.out, .08); h.pose('beam', .15); const all = [], N = 14; for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1, a = h.at('back', s * (2 + R() * 2.4), 1 + R() * 2, 0), t = jit(chest(-1, 6.5), 7); flap(s * .3); snd.play(el === 'ice' ? 'ting' : 'laser', .4, 1.1 + R() * .5); all.push(shot(a, t, .26, el, el === 'candy' ? pick(CANDY) : c, 2, 3 * s).then(() => { smack(t, 1, { share: .03, vx: 1.4, pose: i % 2 ? 'gut' : 'hurt', c }); if (i % 4 === 0) { fx.crack(V(t.x, 0, t.z), 4, c); fx.rubble(V(t.x, .4, t.z), 6, 14, .7); } })); await wait(.065); } await Promise.all(all);
    // 급강하
    snd.play('ting', 1); k.slowTo(.2); go([h.p.x - 5, h.p.y + 9, 12], [h.p.x + 2, h.p.y + 5, 0], 44, .1, E.out, -.12); h.pose('up', .06); fx.star(h.at('haL'), 7, '#fff', .3); await wait(.12); k.slowTo(1); snd.play('whoosh', 1.6, .7); h.sh.on = true; pf.lines = 1; h.pose('kick', .1); flap(-.6); const y1 = h.p.y, x1 = h.p.x; follow(() => [V(-9, 3, 18), V(6, 5 + h.p.y * .5, 0)], 54, -.1);
    await tw(.24, u => { h.p.x = lerp(x1, B().p.x - 5, u); h.p.y = lerp(y1, 2.4, u); h.piv.rotation.x = .5; for (let j = 0; j < 3; j++) trail(el, h.at('back', (R() - .5) * 6, R() * 2, -1), c, 1.7); }, E.in); pf.lines = 0; h.piv.rotation.x = 0; const p = V(B().p.x, .3, 0); smack(chest(-1.4, 7), 3, { share: .4, vx: 26, last: true, word: 'KABOOM!', c }); burst(el, chest(-1, 6), c, 3); fx.boom(p, 1.2); fx.crack(p, 11, c); fx.wave(p, 34, c, .8); fx.wave(p, 20, '#fff', .5); fx.rubble(p, 40, 26, 1.4); k.crash(V(30, 0, -8));
    await wait(.55); h.pose('air', .1); wide(.9); const y2 = h.p.y, x2 = h.p.x; await tw(.8, u => { h.p.x = lerp(x2, h.home, u); h.p.y = y2 * (1 - u) + 34 * u * (1 - u); flap(Math.sin(u * 30) * .45); trail(el, h.at('back', 0, 0, -1), c, 1); }, E.io); flap(0); h.p.y = 0; h.sh.on = false; h.sh.aura = 0; land(h, 10); pf.night = 0; await settle();
  }
  const burst0 = (el, p, c) => trail(el, p, c, .9);
  /* 1단계 방패: 부메랑처럼 던져 세 번 때리고, 되받아 들이받는다 */
  async function shield(id, c) {
    const h = H(), el = KIND[id], gs = h.gear.filter(g => g.slot === 'off'); h.pose('windR', .16); h.sh.aura = .8; go([-15, 5, 12], [-4, 7, 0], 46, .25, E.out, .05); snd.play('charge', .4, 2.8); await wait(.24);
    h.root.updateMatrixWorld(true); const disc = new T.Group, mid = V(); gs[0].o.getWorldPosition(mid); disc.position.copy(mid); for (const g of gs) { const o = g.o.clone(); g.o.matrixWorld.decompose(o.position, o.quaternion, o.scale); o.position.sub(mid); disc.add(o); g.on = false; } S.add(disc); disc.scale.setScalar(1.5);
    snd.play('whoosh', 1.3, 1.2); h.pose('punchR', .06, E.snap); const spin = u => { disc.rotation.y += .55; trail(el, disc.position, c, 1.1); if (el === 'spark') fx.sparks(disc.position, 2, '#ffc04a', 14); };
    const arc = async (b, d, side) => { const a = disc.position.clone(), m = a.clone().lerp(b, .5).add(side); await tw(d, u => { const x = 1 - u; disc.position.set(0, 0, 0).addScaledVector(a, x * x).addScaledVector(m, 2 * x * u).addScaledVector(b, u * u); spin(u); }, E.lin); };
    follow(() => [V(-13, 6, 21), V(disc.position.x * .35 + 1, 7.4, 0)], 50, -.04);
    await arc(chest(-1.8, 8), .32, V(0, 1, 6)); smack(chest(-1.8, 8), 1, { share: .16, vx: 3, c, r: 1.3 }); burst(el, chest(-1.8, 8), c, .8); await wait(.03);
    await arc(chest(1.6, 9, -1), .3, V(3, 3, -9)); smack(chest(1.2, 9), 1, { share: .16, vx: -4, pose: 'gut', c, r: 1.4 }); burst(el, chest(1, 9), c, .8);
    await arc(chest(-.5, 13, .5), .3, V(5, 9, 4)); go([-10, 3, 17], [3, 8, 0], 50, .2, E.out, .08); smack(chest(-1, 11), 2, { share: .2, vx: 4, c, r: 1.2 }); burst(el, chest(-.5, 11), c, 1.2);
    await arc(h.at('elR'), .3, V(0, 5, 5)); disc.removeFromParent(); for (const g of gs) g.on = true; snd.play('clank', 1, 1.3); fx.star(h.at('elR'), 4, c, .14); await wait(.1);
    // 방패로 들이받기
    snd.play('whoosh', 1.3, .8); h.sh.on = true; pf.lines = .8; h.pose('punchR', .08); const x0 = h.p.x; follow(() => [V(h.p.x - 6, 4.4, 12), V(h.p.x + 7, 6.4, 0)], 52, .06); await tw(.22, u => { h.p.x = lerp(x0, B().p.x - 7, u); trail(el, h.at('elR', 0, -1, 1), c, 1.6); }, E.in); pf.lines = 0; smack(chest(-2, 7.4), 2, { share: .3, vx: 20, last: true, c, word: 'BASH!' }); burst(el, chest(-2, 7.4), c, 1.8); fx.crack(V(B().p.x - 3, 0, 0), 6, c); fx.wave(V(B().p.x - 3, 0, 0), 18, c, .5); h.sh.on = false; await wait(.45); h.pose('tuck', .1); wide(.6); await leap(h, h.home, 6, .5, -1); h.sh.aura = 0; land(h, 7); await settle();
  }
  /* 친구 로봇: 먼저 세 발을 쏜다 */
  async function pet(c) { const q = H().pet; if (!q) return; go([-19, 8, 11], [-4, 7.4, 0], 44, .2, E.out); snd.play('up', .4, 1.7); const all = []; for (let i = 0; i < 3; i++) { q.hop = 1; const t = jit(chest(-1.8, 8), 3); fx.star(q.position, 3, c, .1); snd.play('laser', .5, 1.8); all.push(shot(q.position.clone(), t, .2, 'star', c, .9, 1.5).then(() => smack(t, 1, { share: .04, vx: 1.5, c, r: 1.4 }))); await wait(.14); } await Promise.all(all); await wait(.05); }
  return { skill, guns, drill, wings, shield, pet, burst: (id, ...a) => burst(KIND[id], ...a) };
}
