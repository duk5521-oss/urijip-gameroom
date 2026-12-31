/* 변신 로봇 보스전 무대. window.B3 하나만 내보낸다. 이야기 진행과 말하기는 index.html이 맡는다 */
import { T, A_POSE, build, place, pose, POSE, stage, ease, D } from '../../../../robot-question/tools/3d/src/main.js';
import { GEAR, HAT, COLOR, FX } from '../../../../robot-question/tools/3d/src/gear.js';
import { mats, use, LV, tint } from '../../../../robot-question/tools/3d/src/kit.js';
import { buildBoss, BOSS } from './boss.js';
import { makeFx, makePost, shell, NOISE, GLOW, STREAK, SMOKE, FIRE, STAR } from './fx.js';
import { makeSound } from './sound.js';
import { makeArms } from './arms.js';
import { makeMaps } from './maps.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = Math.random, lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const E = { lin: x => x, out: x => 1 - (1 - x) ** 3, in: x => x * x * x, io: ease, back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, snap: x => 1 - 2 ** (-9 * x) };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .25 : 1;
const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
const st = stage(cv, 64, 64, 1), { S, C, R: G } = st; const B3 = {}, snd = makeSound(() => B3.ac?.());
Object.assign(st.L.shadow.camera, { left: -26, right: 26, top: 26, bottom: -16, far: 70 }); st.L.shadow.camera.updateProjectionMatrix(); st.L.position.set(-14, 26, 17); st.L.intensity = 2.3;
const flare = new T.PointLight('#ffa040', 0, 60, 1.6); S.add(flare); let flareL = 0; const light = (p, c, i) => { flare.position.copy(p); flare.color.set(c); flareL = i; };
const fx = makeFx(S), post = makePost(G, S, C);

/* 무대는 maps.js에 */
const tex = (n, f, rx = 1, ry = rx) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const blobT = tex(128, (g, n) => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(2,3,14,.85)'); q.addColorStop(.5, 'rgba(2,3,14,.5)'); q.addColorStop(1, 'rgba(2,3,14,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); });
const map = makeMaps({ S, fx, L: st.L, play: snd.play }), crash = map.crash;

/* 자세 */
const mixP = (a, b, t) => { const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[n] || [0, 0, 0], y = b[n] || [0, 0, 0]; o[n] = [0, 1, 2].map(i => x[i] + (y[i] - x[i]) * t); } return o; };
const mirP = p => { const o = {}; for (const n in p) { const m = n.length === 3 && n.endsWith('L') ? n.slice(0, 2) + 'R' : n.length === 3 && n.endsWith('R') ? n.slice(0, 2) + 'L' : n; o[m] = [p[n][0], -p[n][1], -p[n][2]]; } return o; };
const P = { hero: POSE.hero,
  guard: { hip: [6, -26, 0], waist: [6, 8, 0], chest: [8, 14, 0], head: [-10, 8, 0], shL: [-58, 0, 16], elL: [-88, 0, -14], shR: [-34, 0, -22], elR: [-104, 0, 18], thL: [-32, 0, 14], knL: [36, 0, -4], anL: [-8, 0, -8], thR: [14, -14, -18], knR: [26, 0, 4], anR: [-30, 0, 10] },
  dash: { hip: [34, 0, 0], waist: [12, 0, 0], chest: [10, 0, 0], head: [-44, 0, 0], shL: [48, 0, 26], elL: [-24, 0, 0], shR: [48, 0, -26], elR: [-24, 0, 0], thL: [-74, 0, 6], knL: [52, 0, 0], anL: [0, 0, 0], thR: [22, 0, -6], knR: [34, 0, 0], anR: [20, 0, 0] },
  windL: { hip: [6, 34, 0], waist: [4, 18, 0], chest: [4, 30, 0], head: [-8, -44, 0], shL: [42, 0, 34], elL: [-118, 0, 0], shR: [-62, 0, -14], elR: [-70, 0, 0], thL: [-18, 0, 16], knL: [34, 0, 0], anL: [-14, 0, -8], thR: [-6, 0, -18], knR: [30, 0, 0], anR: [-22, 0, 8] },
  punchL: { hip: [14, -34, 0], waist: [8, -18, 0], chest: [10, -30, 0], head: [-14, 48, 0], shL: [-96, 0, 4], elL: [-2, 0, 0], shR: [26, 0, -26], elR: [-112, 0, 0], thL: [-52, 0, 12], knL: [50, 0, 0], anL: [-6, 0, -6], thR: [30, 0, -16], knR: [14, 0, 0], anR: [-24, 0, 8] },
  upWind: { hip: [26, 30, 0], waist: [16, 16, 0], chest: [18, 22, 0], head: [-30, -30, 0], shL: [24, 0, 24], elL: [-84, 0, 0], shR: [-50, 0, -20], elR: [-80, 0, 0], thL: [-62, 0, 18], knL: [84, 0, 0], anL: [-26, 0, -8], thR: [-28, 0, -18], knR: [78, 0, 0], anR: [-40, 0, 8] },
  upper: { hip: [-8, -36, 0], waist: [-12, -16, 0], chest: [-22, -24, 0], head: [-14, 40, 0], shL: [-172, 0, 0], elL: [-22, 0, 0], shR: [34, 0, -22], elR: [-60, 0, 0], thL: [-64, 0, 8], knL: [92, 0, 0], anL: [20, 0, 0], thR: [12, 0, -6], knR: [10, 0, 0], anR: [34, 0, 0] },
  kick: { hip: [-24, 56, 0], waist: [-6, 10, 0], chest: [-6, 14, 0], head: [16, -60, 0], shL: [-20, 0, 46], elL: [-70, 0, 0], shR: [-56, 0, -30], elR: [-84, 0, 0], thL: [-104, 0, 34], knL: [4, 0, 0], anL: [20, 0, 0], thR: [22, 0, -14], knR: [8, 0, 0], anR: [-6, 0, 8] },
  tuck: { hip: [24, 0, 0], waist: [26, 0, 0], chest: [26, 0, 0], head: [22, 0, 0], shL: [-68, 0, 14], elL: [-96, 0, 0], shR: [-68, 0, -14], elR: [-96, 0, 0], thL: [-112, 0, 10], knL: [118, 0, 0], thR: [-112, 0, -10], knR: [118, 0, 0], anL: [20, 0, 0], anR: [20, 0, 0] },
  air: { hip: [-6, 14, 0], waist: [-6, 0, 0], chest: [-14, 0, 0], head: [6, 0, 0], shL: [-34, 0, 78], elL: [-30, 0, 0], shR: [-20, 0, -78], elR: [-30, 0, 0], thL: [-66, 0, 12], knL: [88, 0, 0], anL: [26, 0, 0], thR: [18, 0, -14], knR: [44, 0, 0], anR: [36, 0, 0] },
  up: { hip: [-10, 0, 0], waist: [-14, 0, 0], chest: [-20, 0, 0], head: [16, 0, 0], shL: [-196, 0, -8], elL: [-34, 0, 0], shR: [-196, 0, 8], elR: [-34, 0, 0], thL: [-30, 0, 10], knL: [72, 0, 0], thR: [24, 0, -12], knR: [60, 0, 0], anL: [30, 0, 0], anR: [30, 0, 0] },
  down: { hip: [30, 10, 0], waist: [22, 6, 0], chest: [26, 10, 0], head: [-34, 0, 0], shL: [-40, 0, -12], elL: [-8, 0, 0], shR: [-34, 0, 12], elR: [-14, 0, 0], thL: [-84, 0, 16], knL: [78, 0, 0], anL: [-20, 0, -8], thR: [16, 0, -18], knR: [62, 0, 0], anR: [-30, 0, 8] },
  crouch: { hip: [18, 0, 0], waist: [12, 0, 0], chest: [10, 0, 0], head: [-28, 0, 0], shL: [22, 0, 34], elL: [-92, 0, -10], shR: [22, 0, -34], elR: [-92, 0, 10], thL: [-62, 0, 26], knL: [86, 0, 0], anL: [-42, 0, -20], thR: [-62, 0, -26], knR: [86, 0, 0], anR: [-42, 0, 20] },
  gather: { hip: [8, 40, 0], waist: [4, 14, 0], chest: [4, 24, 0], head: [-6, -66, 0], shL: [-8, 0, -14], elL: [-96, 0, -20], shR: [22, 0, -14], elR: [-86, 0, 24], thL: [-44, 0, 24], knL: [58, 0, 0], anL: [-20, 0, -18], thR: [-26, 0, -26], knR: [58, 0, 0], anR: [-34, 0, 18] },
  beam: { hip: [14, 0, 0], waist: [6, 0, 0], chest: [4, 0, 0], head: [-18, 0, 0], shL: [-104, 0, -20], elL: [-8, 0, 0], shR: [-104, 0, 20], elR: [-8, 0, 0], thL: [-58, 0, 18], knL: [56, 0, 0], anL: [-10, 0, -10], thR: [30, 0, -18], knR: [18, 0, 0], anR: [-30, 0, 10] },
  hurt: { hip: [-18, 14, 0], waist: [-18, 10, 0], chest: [-24, 16, 0], head: [-34, 10, 0], shL: [-58, 0, 58], elL: [-30, 0, 0], shR: [-44, 0, -66], elR: [-40, 0, 0], thL: [-34, 0, 16], knL: [26, 0, 0], anL: [18, 0, -8], thR: [10, 0, -20], knR: [30, 0, 0], anR: [-8, 0, 8] },
  gut: { hip: [30, 0, 0], waist: [26, 0, 0], chest: [28, 0, 0], head: [20, 0, 0], shL: [-72, 0, 12], elL: [-34, 0, 0], shR: [-72, 0, -12], elR: [-34, 0, 0], thL: [-60, 0, 12], knL: [40, 0, 0], thR: [-46, 0, -14], knR: [44, 0, 0], anL: [0, 0, 0], anR: [0, 0, 0] },
  win: { hip: [0, -12, 0], waist: [-4, 0, 0], chest: [-10, 6, 0], head: [-14, 8, 0], shL: [-176, 0, 16], elL: [-8, 0, 0], shR: [16, 0, -38], elR: [-88, 0, 30], thL: [-8, 0, 15], knL: [8, 0, 0], anL: [0, 0, -12], thR: [2, -8, -17], knR: [6, 0, 0], anR: [-6, 0, 12] },
  boss: { hip: [8, 14, 0], waist: [8, 6, 0], chest: [12, 6, 0], head: [-18, -18, 0], shL: [-24, 0, 34], elL: [-58, 0, -10], shR: [-6, 0, -38], elR: [-46, 0, 8], thL: [-26, 0, 22], knL: [36, 0, 0], anL: [-14, 0, -16], thR: [2, -10, -24], knR: [30, 0, 0], anR: [-26, 0, 16] },
  roar: { hip: [4, 0, 0], waist: [2, 0, 0], chest: [-6, 0, 0], head: [2, 0, 0], shL: [-34, 0, 74], elL: [-72, 0, 0], shR: [-34, 0, -74], elR: [-72, 0, 0], thL: [-26, 0, 26], knL: [40, 0, 0], anL: [-10, 0, -20], thR: [-18, 0, -28], knR: [40, 0, 0], anR: [-18, 0, 20] },
  point: { hip: [8, 10, 0], waist: [6, 10, 0], chest: [6, 20, 0], head: [-10, -28, 0], shL: [18, 0, 30], elL: [-80, 0, 0], shR: [-92, 0, -4], elR: [-6, 0, 0], thL: [-24, 0, 22], knL: [32, 0, 0], anL: [-12, 0, -16], thR: [4, 0, -24], knR: [26, 0, 0], anR: [-24, 0, 16] } };
P.lift = { ...P.win, head: [-6, 20, 0], shL: [-118, 0, 14], elL: [-6, 0, 0] }; P.windR = mirP(P.windL); P.punchR = mirP(P.punchL);
const beast = (b, w, q) => { const s = Math.sin(w), c = Math.cos(w), A = b.A; if (b.kind === 'dino') { pose({ J: A }, { neck: [-8 + s * 2 - q * 14, 0, 0], head: [14 + c * 2 - q * 16, 0, 0], jaw: [10 + q * 34, 0, 0], body: [-q * 10, s * 2, s * 1.5], t1: [6, s * 9, 0], t2: [3, Math.sin(w - .6) * 11, 0], t3: [-5, Math.sin(w - 1.2) * 13, 0], t4: [-8, Math.sin(w - 1.8) * 15, 0], thL: [s * 34 - 4, 0, 0], thR: [-s * 34 - 4, 0, 0], knL: [Math.max(0, c) * 40, 0, 0], knR: [Math.max(0, -c) * 40, 0, 0], anL: [-s * 24 - Math.max(0, c) * 24, 0, 0], anR: [s * 24 - Math.max(0, -c) * 24, 0, 0], arL: [s * 14, 0, 0], arR: [-s * 14, 0, 0] }); A.body.position.y = 4.1 + Math.abs(c) * .3; }
  else if (b.kind === 'tiger') { const u = Math.max(0, c) * 36, v = Math.max(0, -c) * 36; pose({ J: A }, { body: [-q * 8, s * 1.5, 0], neck: [-4 - q * 10, 0, 0], head: [6 - q * 14, 0, 0], jaw: [q * 36, 0, 0], t1: [26 + c * 4, s * 12, 0], t2: [-14, Math.sin(w - .7) * 16, 0], t3: [-22, Math.sin(w - 1.4) * 18, 0], fL: [s * 32, 0, 0], fR: [-s * 32, 0, 0], fkL: [-u, 0, 0], fkR: [-v, 0, 0], fpL: [-s * 32 + u, 0, 0], fpR: [s * 32 + v, 0, 0], thL: [-s * 32, 0, 0], thR: [s * 32, 0, 0], knL: [v, 0, 0], knR: [u, 0, 0], anL: [s * 32 - v, 0, 0], anR: [-s * 32 - u, 0, 0] }); A.body.position.y = 3.75 + Math.abs(c) * .3; } };

/* 싸우는 이 */
const MID = 5; const tv = V(), tq = new T.Quaternion, up = V(0, 1, 0);
class Fighter {
  constructor(b, scale, yaw, home, base) { this.b = b; this.s = scale; this.home = home; this.base = base; this.root = new T.Group; this.piv = new T.Group; this.piv.position.y = MID; this.root.add(this.piv); this.piv.add(b.g); b.g.position.y = -MID; this.root.scale.setScalar(scale); this.root.rotation.y = yaw; this.p = this.root.position; this.p.set(home, 0, 0); S.add(this.root); this.blob = new T.Mesh(new T.PlaneGeometry(12, 9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); S.add(this.blob);
    this.cur = base; this.from = base; this.to = base; this.pt = 1; this.pd = 1; this.pe = E.out; this.k = 1; this.flash = 0; this.shiver = 0; this.breath = 1; this.w = 0; this.speed = 0; this.roarK = 0; this.vx = 0; this.sh = shell(b, S); this.sh.color = b.pal.glow; this.id = R() * 9; this.gear = []; this.spin = []; this.gs = 1; this.fc = new T.Color('#fff'); }
  pose(p, d = .15, e = E.out) { this.from = this.cur; this.to = P[p] || p; this.pt = 0; this.pd = d; this.pe = e; return this; }
  step(dt, t) {
    const b = this.b; if (this.dead) return this.scatter(dt); this.pt = Math.min(1, this.pt + dt / this.pd); this.cur = mixP(this.from, this.to, this.pe(this.pt)); const q = { ...this.cur }, br = Math.sin(t * 2.6 + this.id) * this.breath; for (const [n, a] of [['chest', 2.2], ['shL', -1.8], ['shR', -1.8], ['thL', -1.4], ['thR', -1.4], ['knL', 2.6], ['knR', 2.6]]) q[n] = [(q[n]?.[0] || 0) + br * a, q[n]?.[1] || 0, q[n]?.[2] || 0]; pose(b, q);
    if (this.vx) { this.p.x += this.vx * dt; this.vx *= Math.exp(-5 * dt); if (this.p.y < .3 && Math.abs(this.vx) > 4 && R() < .6) { fx.smoke(V(this.p.x, .2, this.p.z), 1, map.dust, 2, 4); fx.sparks(V(this.p.x, .15, this.p.z + (R() - .5) * 3), 3, '#ffb040', 14); } if (Math.abs(this.vx) < .3) this.vx = 0; }
    b.J.root.position.y = -.09; b.g.updateMatrixWorld(true); const y = Math.min(b.g.worldToLocal(b.J.anL.getWorldPosition(tv)).y, b.g.worldToLocal(b.J.anR.getWorldPosition(tv)).y); b.J.root.position.y += .56 - y;
    if (this.k < 1) { this.w += dt * (4 + this.speed * 13); if (b.kind === 'dino' || b.kind === 'tiger') beast(b, this.w, this.roarK); else { for (const e of b.L) for (const w of e.wheels || (e.wheel ? [e.wheel] : [])) w.rotation.z -= dt * (4 + this.speed * 40) * Math.sign(w.rotation.y); b.A.root.position.y = (b.kind === 'rocket' ? .8 : 0) + Math.sin(t * 40) * .02; b.A.root.rotation.x = -this.speed * .05; } }
    const j = this.shiver * .16; b.g.position.set((R() - .5) * j, -MID, (R() - .5) * j); this.shiver = Math.max(0, this.shiver - dt * 2.4); place(b, this.k); this.sh.shade();
    this.flash = Math.max(0, this.flash - dt * 6.5); for (const n of ['main', 'sub', 'trim', 'gold', 'dark', 'chrome', 'steel']) { const m = b.mt[n]; if (m?.emissive) m.emissive.copy(this.fc).multiplyScalar(this.flash * 1.1); }
    const gk = this.k > .85 ? this.gs : 0; for (const g of this.gear) { g.v = lerp(g.v, g.on ? gk : 0, 1 - Math.exp(-14 * dt)); g.o.visible = g.v > .02; g.o.scale.setScalar(Math.max(.001, g.v * (g.big || 1))); } for (const s of this.spin) { s.o.rotation.x += s.v[0] * dt; s.o.rotation.y += s.v[1] * dt; s.o.rotation.z += s.v[2] * dt; }
    if (this.pet) { const q = this.pet, h = q.hop = Math.max(0, q.hop - dt * 4), a = this.root.rotation.y; const side = a > 1; tv.set(side ? this.p.x - 3.4 : 6, (side ? 12.6 : 5) + this.p.y * .5 + Math.sin(t * 3) * .4 + h, side ? this.p.z - 4.5 : 1); q.position.lerp(tv, 1 - Math.exp(-5 * dt)); q.rotation.set(-h * .5, a - .35, Math.sin(t * 2.2) * .1); q.scale.setScalar(1.15 + h * .3); }
    if (this.fx && this.k > .5 && R() < dt * 16) { const a = R() * 6.28, m = this.fx.m, p = V(this.p.x + Math.cos(a) * 4, this.p.y + R() * 10, this.p.z + Math.sin(a) * 4); fx.add(p, this.fx.c[R() * this.fx.c.length | 0], m === 'fire' ? { v: V(0, 5, 0), s: .7, grow: 1.4, t: FIRE, l: .5, a: .7 } : { v: V(0, m === 'down' ? -3 : 3, 0), s: .3 + R() * .3, t: m === 'bolt' ? GLOW : STAR, l: .9, b: 1.2 }); }
    this.sh.step(dt, t); const bh = Math.max(0, 1 - this.p.y / 26); this.blob.position.set(this.p.x, .05, this.p.z); this.blob.scale.setScalar(this.s * (1.5 - bh * .5)); this.blob.material.opacity = bh;
  }
  at(n, x = 0, y = 0, z = 0) { return this.b.J[n].localToWorld(V(x, y, z)); }
  get mid() { return V(this.p.x, this.p.y + MID * this.s * 1.15, this.p.z); }
  wear(slot, id, pal, on = true, big = 1) { const q = GEAR[id]; if (!q) return []; use(mats({ ...pal, ...q.own })); const out = []; for (const [j, p, o, spin] of q.make()) { const w = new T.Group, [x, y, z, a = 0, b = 0, c = 0] = p === 'hat' ? HAT(this.b.kind) : p; w.position.set(x, y, z); w.rotation.set(a * D, b * D, c * D); w.add(o); if (j === 'pet') { if (!this.pet) { this.pet = new T.Group; this.pet.hop = 0; S.add(this.pet); } this.pet.add(w); if (spin) this.spin.push({ o, v: spin }); continue; } this.b.J[j].add(w); const e = { slot, o: w, v: 0, on, big }; this.gear.push(e); out.push(e); if (spin) this.spin.push({ o, v: spin }); } return out; }
  shatter(v = 26) { this.dead = 1; this.sh.aura = 0; this.blob.visible = false; this.b.g.updateMatrixWorld(true); const c = this.mid; this.bits = this.b.L.map(e => { const m = e.o.matrixWorld.clone(); S.attach(e.o); e.o.matrixAutoUpdate = true; m.decompose(e.o.position, e.o.quaternion, e.o.scale); const d = e.o.position.clone().sub(c).add(V(R() - .5, R() * .8, R() - .5).multiplyScalar(3)).normalize(); return { o: e.o, v: d.multiplyScalar(v * (.5 + R() * .9)).add(V(0, 11, 0)), w: V(R() - .5, R() - .5, R() - .5).normalize(), r: 4 + R() * 12, l: 4 }; }); }
  scatter(dt) { this.sh.shade(); for (const q of this.bits) { q.v.y -= 30 * dt; q.o.position.addScaledVector(q.v, dt); q.o.quaternion.premultiply(tq.setFromAxisAngle(q.w, q.r * dt)); if (q.o.position.y < .7 && q.v.y < 0) { q.o.position.y = .7; if (q.v.y < -6) { fx.sparks(q.o.position, 5, '#ffb040', 12); snd.play('clank', .16, .6 + R() * .6); } q.v.y *= -.35; q.v.x *= .6; q.v.z *= .6; q.r *= .5; } else if (R() < dt * 9 && q.v.length() > 9) fx.smoke(q.o.position, 1, '#3a3644', 1.2, 1); } }
  drop() { for (const q of this.bits || []) q.o.removeFromParent(); this.root.removeFromParent(); this.pet?.removeFromParent(); this.pet?.traverse(m => m.geometry?.dispose()); this.blob.removeFromParent(); this.sh.dispose(); this.root.traverse(m => m.geometry?.dispose()); }
}

/* 시간: 때리는 순간 멈추고, 큰 장면은 느리게 */
let tm = 0, stop = 0, slow = 1, slowTo = 1, trauma = 0, hero, boss, L = { on: false }, jobs = [], tick0 = 0;
const wait = s => new Promise(r => jobs.push({ t: 0, d: s, r })), tw = (d, f, e = E.io) => new Promise(r => { f(0); jobs.push({ t: 0, d, f, e, r }); });
const kick = (f, d, e) => { tw(d, f, e); };
const shake = x => { trauma = Math.min(1.25, Math.max(trauma, x)); };
const pf = { blur: 0, lines: 0, flash: 0, dark: 0, night: 0 }, cut = (c = '#fff', v = .5) => { post.u.fc.value.set(c); pf.flash = Math.max(pf.flash, v * calm); };

/* 카메라 */
const cam = { p: V(-20, 8, 16), l: V(3, 6, 0), f: 40, roll: 0, fk: 0, lift: 0, drift: 1, cp: V(), cl: V() }; cam.cp.copy(cam.p); cam.cl.copy(cam.l); let camJob = 0;
const go = (p, l, f = 40, d = 0, e = E.io, roll = 0) => { const id = ++camJob, a = cam.p.clone(), b = cam.l.clone(), q = cam.f, r0 = cam.roll; cam.follow = null; p = V(...p); l = V(...l); if (!d) { cam.p.copy(p); cam.l.copy(l); cam.f = f; cam.roll = roll; return Promise.resolve(); } return tw(d, k => { if (id !== camJob) return; cam.p.lerpVectors(a, p, k); cam.l.lerpVectors(b, l, k); cam.f = lerp(q, f, k); cam.roll = lerp(r0, roll, k); }, e); };
const follow = (fn, f, roll = 0) => { camJob++; cam.follow = fn; cam.f = f; cam.roll = roll; const [p, l] = fn(); cam.p.copy(p); cam.l.copy(l); };
const wide = (d = .8) => go([-21, 9.4, 19.5], [1.2, 6.6, -1], 42, d);
const proj = p => { const q = p.clone().project(C); return [(q.x + 1) / 2, (1 - q.y) / 2]; };

/* 맞는 순간. power: 1 보통, 2 강, 3 초강 */
function smack(p, power, o = {}) {
  const c = o.c || hero.b.pal.glow, pw = [0, .085, .15, .24][power], f = boss;
  stop = Math.max(stop, pw * (calm < 1 ? .5 : 1)); shake([0, .5, .85, 1.2][power]); pf.blur = Math.max(pf.blur, [0, .03, .07, .13][power]); C.updateMatrixWorld(); const [sx, sy] = proj(p); post.u.ctr.value.set(sx, 1 - sy); cam.fk = [0, 2, 5, 8][power]; if (power > 1) cut(o.fl || '#fff', [0, 0, .08, .18][power]);
  fx.star(p, [0, 5.5, 8, 12][power], '#ffe08a', [0, .12, .17, .24][power]); fx.ring(p, [0, 6, 11, 18][power], c, .3); fx.sparks(p, [0, 34, 70, 130][power], '#ffb648', [0, 30, 42, 56][power], { dir: V(o.dx ?? 1, .25, 0) }); fx.sparks(p, [0, 12, 24, 44][power], c, [0, 22, 32, 44][power]); if (power > 1) { fx.fire(p, power * 7, 2.2 * power * .7, 13); fx.smoke(p, power * 4, '#57506a', 2.2, 8); fx.rubble(p, power * 4, 15, .55); } light(p, '#ffc070', [0, 90, 180, 330][power]);
  if (f && !f.dead) { f.flash = [0, .35, .5, .65][power]; f.shiver = [0, 1, 1.7, 2.4][power]; f.fc.set(power > 2 ? '#ffd8b0' : '#ffffff'); if (o.pose !== 0) f.pose(o.pose || 'hurt', .05); f.vx = o.vx ?? [0, 6, 17, 30][power]; }
  snd.play(power > 1 ? 'heavy' : 'hit', [0, .95, 1.1, 1.25][power], o.r || 1); if (power > 1) snd.play('hit', .8, .8); if (power > 2) snd.play('boom', .8);
  B3.onhit?.({ power, last: !!o.last, share: o.share || 0, x: sx, y: sy, word: o.word });
}
const dust = (x, n = 8, z = 0) => fx.smoke(V(x, .3, z), n, map.dust, 2.4, 9);
const land = (f, r = 9, w = 1) => { const p = V(f.p.x, .1, f.p.z); fx.wave(p, r, f === boss ? hot() : f.b.pal.glow, .5); dust(f.p.x, 7 * w, f.p.z); shake(.28 * w); snd.play('step', .9, f === boss ? .75 : 1); };
const leap = (f, x, h, d, flips = 0, e = E.lin) => { const a = f.p.x, y = f.p.y; return tw(d, k => { f.p.x = lerp(a, x, k); f.p.y = y * (1 - k) + 4 * h * k * (1 - k); f.piv.rotation.x = flips * 6.2832 * k; }, e).then(() => { f.p.y = 0; f.piv.rotation.x = 0; }); };
const homeP = f => tw(.5, (a => k => { f.p.x = lerp(a, f.home, k); })(f.p.x));
const settle = async () => { hero.pose('guard', .25); if (boss && !boss.dead) { boss.pose('boss', .4); if (Math.abs(boss.p.x - boss.home) > .4) { const a = boss.p.x; let n = 0; await tw(.55, k => { boss.p.x = lerp(a, boss.home, k); boss.p.y = Math.abs(Math.sin(k * 6.28)) * .4; if (k > .5 * n + .24) { n++; snd.play('step', .6, .8); shake(.18); dust(boss.p.x, 3); } }); boss.p.y = 0; } } };
const melee = on => { for (const g of hero.gear) if (g.slot === 'blade') g.on = on || g.keep; };

/* 1단계: 달려들어 연속 주먹, 발차기, 올려치기 */
async function combo() {
  const c = hero.b.pal.glow; hero.pose('crouch', .14); go([-17, 3.4, 9], [-6, 5, 0], 46, .18, E.out); snd.play('charge', .4, 3); hero.sh.aura = .9; await wait(.2);
  snd.play('whoosh', 1.2, .9); hero.pose('dash', .07); hero.sh.on = true; pf.lines = .8; dust(hero.p.x, 12); fx.wave(hero.p, 10, c, .4); fx.crack(hero.p, 3.4, c); shake(.4);
  follow(() => [V(hero.p.x - 6, 4.6, 11.5), V(hero.p.x + 6, 6.4, 0)], 50, .1); await tw(.2, (a => k => { hero.p.x = lerp(a, .4, k); })(hero.p.x), E.in); pf.lines = 0; hero.sh.on = false;
  go([.5, 5.6, 22], [5.6, 7.2, 0], 40, .3, E.out);
  const h = async (w, p, y, o) => { hero.pose(w, .07); await wait(.075); snd.play('whoosh', .5, 1.8); hero.pose(p, .045, E.snap); await wait(.045); hero.p.x += .5; smack(V(boss.p.x - 2.6, y, 2.2), 1, o); hero.p.x = Math.min(hero.p.x, boss.p.x - 7); };
  await h('windL', 'punchL', 8, { share: .16, vx: 2.5, pose: 'hurt', r: 1.05 }); await wait(.07);
  await h('windR', 'punchR', 7, { share: .16, vx: 2.5, pose: 'gut', r: 1.12 }); await wait(.06);
  go([9, 3.6, 21], [6.5, 7.6, 0], 44, .12, E.out, -.07); await h('windL', 'punchL', 8.6, { share: .16, vx: 2.5, r: 1.2 }); await wait(.05);
  await h('windR', 'kick', 6.8, { share: .2, vx: 5, pose: 'gut', r: .9 }); await wait(.1);
  // 올려치기: 보스가 뜬다
  hero.pose('upWind', .13); go([-1, 1.8, 18], [6.6, 9, 0], 50, .2, E.out, .1); await wait(.16); snd.play('whoosh', 1, 1.1); hero.pose('upper', .05, E.snap); hero.sh.on = true; const hx = hero.p.x; kick(k => { hero.p.y = Math.sin(k * Math.PI) * 6; hero.p.x = hx + k * 1.2; }, .62, E.lin); await wait(.05);
  fx.arc(V(hero.p.x + 2.5, 7, 1), 0, 0, -.6, 1, c, .3); smack(V(boss.p.x - 2, 9.5, 2.4), 2, { share: .32, vx: 9, last: true }); const bx = boss.p.x; snd.play('roar', .4, 1.4); await tw(.62, k => { boss.p.y = Math.sin(k * Math.PI) * 5; boss.piv.rotation.x = -Math.sin(k * Math.PI) * .7; }, E.lin); boss.p.y = 0; boss.piv.rotation.x = 0; hero.p.y = 0; hero.sh.on = false; land(boss, 14, 1.6); fx.crack(boss.p, 4.4, '#ff5a2a');
  hero.pose('tuck', .1); wide(.6); await leap(hero, hero.home, 5.5, .5, -1); hero.sh.aura = 0; land(hero, 7); await settle();
}
/* 2단계: 하늘로 뛰어올라 칼로 내리긋기 */
async function slash(id) {
  const c = id ? glowOf(id) : hero.b.pal.glow; hero.pose('crouch', .18); melee(true); hero.sh.aura = 1.1; snd.play('charge', .6, 2); go([-15, 2, 9.5], [-8, 6.5, 0], 44, .3, E.out); for (let i = 0; i < 5; i++) { fx.zap(hero.at('haL'), hero.at('haL', 0, 0, 6), c, .09, 7, 1.3); await wait(.07); }
  snd.play('whoosh', 1.2, .8); fx.wave(hero.p, 12, c, .45); fx.crack(hero.p, 4, c); dust(hero.p.x, 14); shake(.5); hero.sh.on = true; pf.lines = .6; hero.pose('up', .16); const y = 15, x0 = hero.p.x;
  follow(() => [V(-13, 2.4, 13), V(hero.p.x + 2, hero.p.y + 6, 0)], 56, -.08); await tw(.42, k => { hero.p.x = lerp(x0, 1, k); hero.p.y = y * E.out(k); hero.piv.rotation.x = 6.2832 * E.out(k); }, E.lin); hero.piv.rotation.x = 0; pf.lines = 0;
  // 꼭대기에서 잠깐 느리게
  slow = .16; go([-9, 23, 14], [4, 18.5, 0], 42, .12, E.out, .12); snd.play('ting', .9); fx.star(hero.at('haL', 0, 0, 5.4), 6, '#fff', .3); await wait(.11); slow = 1;
  pf.lines = 1; hero.pose('down', .1, E.in); snd.play('slash', 1.2); follow(() => [V(-5, 4.5, 17), V(hero.p.x + 4, hero.p.y * .6 + 6, 0)], 50, -.05); await tw(.13, k => { hero.p.y = y * (1 - k); hero.p.x = lerp(1, 3.6, k); }, E.in); hero.p.y = 0; pf.lines = 0;
  fx.arc(V(5.4, 7.6, 1.5), 0, .2, -1.35, 1.15, c, .34); fx.arc(V(5.4, 7.6, 1.2), 0, .3, -1.25, 1.35, '#ffffff', .22); fx.crack(V(7, 0, 0), 7, c); fx.wave(V(6, 0, 0), 24, c, .6); fx.rubble(V(6.5, .4, 0), 26, 22, 1); smack(V(boss.p.x - 1.8, 8, 2.6), 3, { share: id ? .35 : .6, vx: id ? 8 : 24, c }); await wait(.34); if (id) { hero.pose('lift', .16); await arms.skill(id, c); }
  // 되받아 올려 긋기
  hero.pose('windL', .1); await wait(.12); go([3, 3, 18], [12, 7, 0], 42, .18, E.out, .08); snd.play('slash', 1, 1.25); hero.pose('dash', .05); await tw(.11, (a => k => { hero.p.x = lerp(a, boss.p.x - 6, k); })(hero.p.x)); hero.pose('punchL', .05, E.snap); fx.arc(V(boss.p.x - 1.5, 7, 2), 0, 0, 1.0, 1.1, '#fff', .3); fx.arc(V(boss.p.x - 1.5, 7, 2.3), 0, 0, -.9, 1.1, c, .34); smack(V(boss.p.x - 1.6, 7.6, 2.6), 2, { share: .4, vx: 15, last: true, pose: 'gut', c }); if (id) arms.burst(id, V(boss.p.x - 1.6, 8, 2.6), c, 1.6); hero.sh.on = false; await wait(.45);
  snd.play('roar', .4, 1.3); hero.pose('tuck', .1); wide(.7); await leap(hero, hero.home, 8, .6, -2); land(hero, 8); melee(false); hero.sh.aura = 0; await settle();
}
/* 3단계: 변신해서 들이받고, 하늘에서 내리찍기 */
async function ultimate() {
  const c = hero.b.pal.glow; hero.pose('crouch', .2); hero.sh.aura = 1.3; snd.play('charge', .8, 1.3); const [hx] = [hero.p.x]; go([hx + 15, 5, 9], [hx, 7, 0], 38, 0, E.out, .1); go([hx + 12, 6.6, 7], [hx, 8, 0], 36, 1.1, E.out, .03); pf.night = 1; pf.lines = .7; B3.oncut?.(true); for (let i = 0; i < 9; i++) { for (let j = 0; j < 5; j++) { const a = R() * 6.28, q = V(hx + Math.cos(a) * 7, 1 + R() * 12, Math.sin(a) * 7); fx.add(q, c, { v: hero.mid.sub(q).multiplyScalar(2.6), t: STREAK, s: .1, st: .08, l: .36, b: 3 }); } fx.zap(hero.at('haL'), hero.at('haR'), c, .08, 8, 1.6); await wait(.12); }
  B3.oncut?.(false); pf.lines = 0;
  // 변신 돌격
  const m0 = hx; snd.play('morph', .9, 1.2); go([hx - 11, 3.2, 8.5], [hx + 4, 4, 0], 52, .3, E.out); hero.sh.aura = .5; const morph = tw(.42, k => { hero.k = 1 - k; }, E.lin); await morph; hero.k = 0; hero.speed = 1; hero.roarK = 1; snd.play('engine', 1); land(hero, 10); await tw(.34, k => { hero.p.x = hx - 2.5 * k; hero.b.g.position.y = -MID; if (R() < .8) { dust(hero.p.x - 3, 2); fx.sparks(V(hero.p.x - 3, .3, 0), 4, '#ffb040', 20, { dir: V(-1, .2, 0) }); } }, E.out);
  snd.play('whoosh', 1.5, .7); hero.sh.on = true; pf.lines = 1; pf.blur = .12; shake(.6); fx.wave(hero.p, 15, c, .5); follow(() => [V(hero.p.x - 9, 3, 7), V(hero.p.x + 9, 5, 0)], 64, -.12);
  await tw(.42, k => { hero.p.x = lerp(hx - 2.5, 4.2, k); for (const s of [1, -1]) fx.add(V(hero.p.x - 3, .8, s * 1.8), R() < .5 ? '#ff8a20' : c, { v: V(-20, 3 + R() * 4, s * 3), t: FIRE, s: 1.1, grow: 2.4, l: .4, b: 2, drag: 2 }); }, E.in);
  pf.lines = 0; go([2, 2, 17], [8, 9, 0], 52, 0, E.out, .1); smack(V(7, 5.4, 2), 3, { share: .4, vx: 7, word: 'CRASH!' }); fx.boom(V(7.5, 5, 0), .9); snd.play('roar', .5, 1.5);
  const bx = boss.p.x; const fly = tw(1.5, k => { boss.p.y = 17 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2); boss.piv.rotation.x = -k * 7.5; }, E.lin);
  const a0 = hero.p.x; hero.speed = .4; await tw(.2, k => { hero.p.x = lerp(a0, bx + 1, k); }, E.out); await wait(.06);
  // 솟구치며 로봇으로
  snd.play('morph', 1, 1.6); snd.play('whoosh', 1, 1); follow(() => [V(-5, 7 + hero.p.y * .55, 21), V(8, 5 + hero.p.y * .8, 0)], 52, .06); hero.pose('air', .1); const h0 = hero.p.x; await tw(.62, k => { hero.k = cl(k * 1.6); hero.p.y = 25 * E.out(k); hero.p.x = lerp(h0, bx - 1.5, k); hero.piv.rotation.x = -6.2832 * k; }, E.lin); hero.k = 1; hero.piv.rotation.x = 0; hero.roarK = 0; hero.speed = 0;
  slow = .2; hero.pose('up', .05); snd.play('ting', 1); go([hero.p.x - 9, hero.p.y + 11, 17], [hero.p.x + 1, hero.p.y + 3, 0], 46, .1, E.out, -.14); fx.star(hero.at('haL'), 7, '#fff', .35); await wait(.12); slow = 1; await fly;
  hero.pose('down', .06, E.snap); smack(V(boss.p.x - .5, boss.p.y + 9, 1), 3, { share: .3, vx: 0, word: 'BAM!', pose: 'gut' }); pf.lines = 1; const by = boss.p.y, hy = hero.p.y; go([-7, 3.4, 20], [8, 8, 0], 50, .1, E.out); await wait(.06); snd.play('whoosh', 1.4, .8);
  await tw(.17, k => { boss.p.y = by * (1 - k); hero.p.y = lerp(hy, 5, k); }, E.in); boss.p.y = 0; boss.piv.rotation.x = 0; pf.lines = 0; const gp = V(boss.p.x, .3, 0); fx.crack(gp, 11, '#ff6a20'); fx.wave(gp, 34, '#ffb060', .8); fx.wave(gp, 22, c, .55); fx.rubble(gp, 44, 27, 1.5); fx.boom(gp, 1.35); smack(V(boss.p.x, 3, 1), 3, { share: .3, vx: 6, last: true, word: 'KABOOM!', pose: 'gut' }); crash(V(30, 0, -8)); hero.pose('air', .1);
  await wait(.5); hero.pose('tuck', .1); wide(.9); const y1 = hero.p.y, x1 = hero.p.x; await tw(.7, k => { hero.p.x = lerp(x1, hero.home, k); hero.p.y = y1 * (1 - k) + 30 * k * (1 - k); hero.piv.rotation.x = -12.566 * k; }, E.lin); hero.p.y = 0; hero.piv.rotation.x = 0; hero.sh.on = false; land(hero, 11, 1.4); hero.sh.aura = 0; pf.night = 0; await settle();
}
/* 마지막: 모은 힘을 광선으로 */
async function finale() {
  const c = hero.b.pal.glow; pf.night = 1; const hx = hero.p.x; hero.pose('gather', .3); hero.sh.aura = 1.5; go([hx - 6, 4, 10], [hx + 2, 6.4, 0], 40, .5); B3.oncut?.(true); snd.play('charge', 1, .8); let ball = 0; const orb = () => hero.at('haL').lerp(hero.at('haR'), .5);
  await tw(1.7, k => { ball = k; const o = orb(); fx.add(o, c, { s: 1 + k * 3.4, t: GLOW, l: .08, b: 3, fix: 1 }); fx.add(o, '#fff', { s: .5 + k * 1.4, t: GLOW, l: .08, b: 4, fix: 1 }); for (let j = 0; j < 3; j++) { const d = V(R() - .5, R() - .3, R() - .5).normalize().multiplyScalar(8 + R() * 5), q = o.clone().add(d); fx.add(q, R() < .3 ? '#fff' : c, { v: d.multiplyScalar(-2.7), t: STREAK, s: .09, st: .07, l: .36, b: 3 }); } if (R() < .5) fx.zap(o, o.clone().add(V((R() - .5) * 9, (R() - .5) * 7, (R() - .5) * 9)), c, .08, 7, 1.4); shake(.2 + k * .4); light(o, c, 60 + k * 150); if (R() < .25) fx.rubble(V(hx + (R() - .5) * 8, .3, (R() - .5) * 8), 1, 9, .5); }, E.in); B3.oncut?.(false);
  hero.pose('beam', .07, E.snap); snd.play('boom', 1); snd.play('beam', 1.2); cut(c, .3); shake(1.2); fx.crack(hero.p, 7, c); fx.wave(hero.p, 24, c, .6); boss.pose('hurt', .08); boss.vx = 0; go([.5, 3.4, 27], [1.5, 7.6, 0], 47, .1, E.out, .05); let hits = 0;
  const bk = boss.p.x; setTimeout(() => {}, 0); const fire = tw(2.2, k => { const a = orb(), e = V(boss.p.x + .5, 7.6, 0), g = Math.min(1, k * 14), end = k > .9 ? (1 - k) / .1 : 1, r = (1.35 + Math.sin(tm * 60) * .16) * end; a.x += 1.2; fx.beam(a, a.clone().lerp(V(48, 8.2, 0), g), Math.max(.01, r), c); fx.add(a, '#fff', { s: 4.4 * end, t: GLOW, l: .07, b: 3, fix: 1 }); fx.star(e, 5 + R() * 5, '#fff', .07); fx.sparks(e, 5, R() < .5 ? c : '#ffd080', 44, { dir: V(1.4, .2, 0) }); if (R() < .4) fx.fire(e, 2, 3, 14); boss.shiver = 2; boss.flash = .06 + R() * .16; boss.p.x = bk + k * 5; dust(boss.p.x - 2, 1); shake(.65); pf.blur = Math.max(pf.blur, .035); light(e, c, 220); if (k * 9 > hits) { hits++; snd.play('hit', .4, .8 + R() * .4); B3.onhit?.({ power: 1, share: .06, ...(([x, y]) => ({ x, y }))(proj(e.clone().add(V(0, R() * 4, 0)))) }); } }, E.lin);
  await wait(1); go([-3, 3, 17], [11, 9, 0], 48, 0, E.out, -.08); go([0, 5, 16], [13, 9, 0], 48, 1.1, E.out, 0); await fire; fx.beam(V(), V(), 0); snd.play('roar', .8, 1.2);
  // 멈칫, 그리고 폭발
  boss.pose('roar', .4); hero.pose('hero', .5); for (let i = 0; i < 9; i++) { const q = boss.mid.add(V((R() - .5) * 6, (R() - .5) * 9, 2.5)); fx.boom(q, .35); boss.flash = .3; boss.shiver = 2; light(q, '#ffa050', 150); snd.play('hit', .8, .7 + R() * .5); shake(.4); await wait(.2 - i * .012); }
  slow = .25; pf.flash = 0; cut('#fff', .7); const q = boss.mid; boss.shatter(30); fx.boom(q, 2.4); fx.boom(q.clone().add(V(0, -4, 2)), 1.5); fx.crack(V(boss.p.x, 0, 0), 14, '#ff7a20'); fx.wave(V(boss.p.x, 0, 0), 46, '#ffd090', 1); fx.rubble(q, 60, 34, 1.4); shake(1.25); stop = .16; pf.blur = .24; light(q, '#ffb060', 700); snd.play('boom', 1.5, .8); snd.play('heavy', 1.2, .7); snd.play('boom', 1, .55, .25); crash(V(34, 0, 4)); crash(V(26, 0, -26)); B3.onhit?.({ power: 3, share: .5, last: true, word: 'K.O.!', x: .5, y: .4 }); go([-6, 6, 30], [6, 9, 0], 48, .5, E.out); await wait(.16); slow = 1; await wait(1.3); pf.night = 0; hero.sh.aura = .5;
  // 폭발을 뒤로하고 승리 자세
  boss.bits?.forEach(b => { if (b.o.position.z > 1 || b.o.position.x < 3) { b.o.scale.setScalar(.0001); b.v.set(0, 0, 0); } else if (b.v.z > 0) b.v.z *= -.5; }); // 승리 장면에서 카메라를 가릴 조각은 치운다
  hero.root.rotation.y = -.35; hero.pose('win', .35, E.back); go([hx - 3, 2.6, 17], [hx + 1.5, 7, 0], 42, 0); go([hx + 2, 4.2, 20], [hx + .6, 6.6, 0], 42, 3, E.out); fx.star(hero.at('haL'), 7, c, .4); snd.play('win', .8); snd.play('ting', .8); fx.wave(hero.p, 13, c, .6); smoke = 3;
}
let smoke = 0;

const hot = () => boss?.b.B?.hot || '#ff7040', hotFire = () => boss?.b.id === 'king' ? undefined : hot();
/* 멀리서 하는 공격이 떨어지는 자리: 불덩이, 물기둥, 벼락, 얼음 */
const HAZARD = {
  fire: { up: q => fx.add(q, '#ff7a20', { v: V(-4, 38, (R() - .5) * 6), t: FIRE, s: 1.6, grow: 2.4, l: .5, b: 2.4 }), hit: q => { fx.boom(q, .6); fx.crack(q, 3.6); fx.rubble(q, 8, 17, .8); snd.play('boom', .55, 1.4 + R() * .3); } },
  water: { up: q => { for (let i = 0; i < 5; i++) fx.add(q, '#38c8ff', { v: V(-4 + R() * 3, 34 + R() * 8, (R() - .5) * 8), t: STREAK, st: .05, s: .35, l: .5, b: 2 }); }, hit: q => { for (let i = 0; i < 18; i++) { const a = R() * 6.28, r = 2 + R() * 5; fx.add(q, R() < .3 ? '#ffffff' : '#30b8ff', { v: V(Math.cos(a) * r, 16 + R() * 20, Math.sin(a) * r), g: 46, s: .22 + R() * .3, st: .03, t: STREAK, l: .8, b: .9, a: .8, floor: 1 }); } fx.smoke(q, 3, '#5fb4dc', 2.4, 7, { a: .4 }); fx.ring(q, 9, '#60d8ff', .4); fx.crack(q, 3.2, '#20b0ff'); snd.play('boom', .4, 1.9); snd.play('whoosh', .7, 1.5); } },
  bolt: { up: q => { fx.zap(q, q.clone().add(V(-6, 24, 0)), '#ffe040', .16, 10, 4); }, hit: q => { const s = q.clone().add(V((R() - .5) * 8, 30, (R() - .5) * 6)); for (let i = 0; i < 3; i++) fx.zap(s, q, i ? '#ffd810' : '#ffffff', .26 - i * .06, 13, 3.4); wait(.06).then(() => fx.zap(s, q, '#ffe860', .2, 13, 3.4)); fx.star(q, 9, '#ffe860', .18); fx.sparks(q, 34, '#ffe040', 32); fx.crack(q, 4, '#ffd010'); fx.rubble(q, 6, 16, .7); cut('#fff4b0', .16); snd.play('laser', .7, .6 + R() * .3); snd.play('boom', .5, 1.6); } },
  ice: { up: q => { for (let i = 0; i < 4; i++) fx.add(q, '#c8f0ff', { v: V(-4 + R() * 3, 34, (R() - .5) * 8), t: STAR, s: .7, l: .5, b: 1.6 }); }, hit: q => { fx.spike(q, 5, 6.5, 2.6); fx.star(q, 6, '#c8f0ff', .16); fx.sparks(q, 30, '#d8f6ff', 26); fx.smoke(q, 6, '#cfeeff', 2.4, 6); fx.wave(q, 9, '#80d8ff', .4); fx.crack(q, 3.4, '#60c8ff'); snd.play('ting', .6, .8 + R() * .7); snd.play('clank', .6, 1.6); } },
};
/* 보스의 공격은 아이 로봇이 멋지게 피한다 */
async function dodge(kind, rest = true) { // 0 내려치기를 옆으로 피하기, 1 쏟아지는 공격 사이로 달리기, 2 충격파 뛰어넘기
  const hz = HAZARD[boss.b.B.haz];
  if (kind === 2) { // 땅을 타고 달려오는 충격파: 높이 뛰어 공중제비로 넘기
    boss.pose('up', .3); go([-22, 5.5, 14], [0, 7, 0], 50, .35, E.out); snd.play('roar', .7, boss.b.B.roar); boss.sh.aura = 1.2; await wait(.5); boss.pose('down', .1, E.in); await wait(.1); boss.sh.aura = 0; const s = V(boss.p.x - 6, .3, 0); stop = .08; shake(1); snd.play('heavy', 1.1, .8); fx.crack(s, 7, hot()); fx.wave(s, 20, hot(), .5); fx.boom(s, .6, hotFire());
    follow(() => [V(-20, 3.4, 15), V(-6, 5 + hero.p.y * .5, 0)], 54, -.05); let n3 = 0, up = 0; const x0 = hero.p.x;
    await tw(1.0, k => { if (k * 9 > n3) { const x = lerp(s.x - 3, -24, n3 / 8); n3++; for (const z of [-3.6, 0, 3.6]) hz.hit(V(x, .3, z)); shake(.55); light(V(x, 2, 0), hot(), 170); } const j = cl((k - .22) / .62); if (j > 0 && !up) { up = 1; hero.pose('tuck', .1); hero.sh.on = true; snd.play('whoosh', 1.1, 1.5); pf.lines = .5; } hero.p.y = 54 * j * (1 - j); hero.p.x = x0 + 3 * j; hero.piv.rotation.x = 12.566 * j; }, E.lin);
    hero.p.y = 0; hero.piv.rotation.x = 0; pf.lines = 0; hero.sh.on = false; B3.onmiss?.(); land(hero, 9, 1.3); hero.pose('crouch', .06); await wait(.2); hero.pose('guard', .25); homeP(hero);
  } else if (kind === 0) { // 뛰어올라 철퇴로 내려치기: 옆으로 번개처럼
    boss.pose('roar', .25); go([-20, 6, 11], [2, 8, 0], 46, .4, E.out); snd.play('roar', .6, 1.2); await wait(.42); boss.pose('up', .3); snd.play('whoosh', 1, .7); const a = boss.p.x; follow(() => [V(-19, 4, 13), V(-2, 6 + boss.p.y * .5, 0)], 54, .05); let gone = 0;
    await tw(.72, k => { boss.p.x = lerp(a, -3.8, k); boss.p.y = 52 * k * (1 - k); if (k > .72 && !gone) { gone = 1; boss.pose('down', .12, E.in); hero.pose('dash', .06); hero.sh.on = true; snd.play('whoosh', 1.2, 1.7); pf.lines = .5; const z = hero.p.z; tw(.2, q => { hero.p.z = lerp(0, 8.5, q); hero.p.x = lerp(hero.home, -3, q); hero.piv.rotation.z = -.35 * Math.sin(q * Math.PI); }, E.out); } }, E.lin);
    boss.p.y = 0; pf.lines = 0; stop = .1; shake(1); snd.play('heavy', 1.1, .8); snd.play('boom', .6, 1.2); const q = V(-8.4, .3, 0); fx.crack(q, 7.5, hot()); fx.wave(q, 24, hot(), .6); fx.rubble(q, 26, 22, 1.1); fx.boom(q, .7, hotFire()); if (boss.b.id !== 'king') hz.hit(q); light(q, hot(), 230); B3.onmiss?.(); await wait(.28); hero.sh.on = false; hero.pose('air', .1);
    go([-15, 8, 19], [-2, 5, 0], 46, .5); const z0 = hero.p.z, x0 = hero.p.x; await tw(.42, k => { hero.p.z = lerp(z0, 0, k); hero.p.x = lerp(x0, -13, k); hero.p.y = 22 * k * (1 - k); hero.piv.rotation.x = -6.2832 * k; }, E.lin); hero.p.y = 0; hero.piv.rotation.x = 0; land(hero, 6); hero.pose('guard', .2); boss.pose('air', .15); snd.play('whoosh', .8, .8); const b = boss.p.x; await tw(.55, k => { boss.p.x = lerp(b, boss.home, k); boss.p.y = 18 * k * (1 - k); }, E.lin); boss.p.y = 0; land(boss, 11, 1.4); homeP(hero);
  } else { // 불덩이 비: 변신해서 사이로 달리기
    boss.pose('roar', .25); go([-21, 7, 13], [0, 9, 0], 48, .4, E.out); snd.play('roar', .7); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; hz.up(boss.at('back', s * 1.24, 3.2, -1)); snd.play('laser', .5, .8 + i * .05); shake(.2); await wait(.07); }
    snd.play('morph', .8, 1.4); await tw(.3, k => { hero.k = 1 - k; }, E.lin); hero.k = 0; hero.speed = 1; snd.play('engine', 1, 1.1); hero.sh.on = true; follow(() => [V(hero.p.x - 7, 5.4, hero.p.z + 13), V(hero.p.x + 3, 3, hero.p.z * .6)], 58, .06); const x0 = hero.p.x, yaw = hero.root.rotation.y; let n2 = 0;
    await tw(1.5, k => { const a = k * 6.2832, x = x0 + 5 * (1 - Math.cos(a)) * .5 + 0, z = Math.sin(a) * 9; const dx = x - hero.p.x, dz = z - hero.p.z; if (Math.hypot(dx, dz) > .01) hero.root.rotation.y = Math.atan2(dx, dz); hero.p.x = x; hero.p.z = z; if (k * 9 > n2) { n2++; const q = V(x - dx * 9 + (R() - .5) * 7, .3, z - dz * 9 + (R() - .5) * 5); hz.hit(q); fx.wave(q, 9, hot(), .4); light(q, hot(), 150); shake(.6); } dust(hero.p.x, 1, hero.p.z); }, E.lin);
    B3.onmiss?.(); hero.sh.on = false; hero.speed = 0; hero.p.set(hero.home, 0, 0); hero.root.rotation.y = yaw; snd.play('morph', .8, 1.6); wide(.6); await tw(.36, k => { hero.k = k; hero.p.y = 10 * k * (1 - k); }, E.lin); hero.k = 1; land(hero, 7); hero.pose('guard', .2); }
  if (rest) { await wide(.4); await settle(); }
}
/* 보스가 힘을 모으고 기다린다. 아이가 무엇을 할지 말하면 defend로 이어진다 */
let orbAt = null, orbS = 0; const O0 = () => V(boss.p.x - 6.4, 9.6, .5);
function orb(p, s) { // 보스가 던지는 기운 덩어리
  const c = hot(), hz = boss.b.B.haz; fx.add(p, c, { s: s * 2.3, t: GLOW, l: .07, b: 2, fix: 1 }); fx.add(p, '#fff', { s: s * 1.05, t: GLOW, l: .07, b: 2.6, fix: 1 }); fx.add(p, c, { s: s * 1.5, t: hz === 'ice' || hz === 'bolt' ? STAR : FIRE, l: .1, b: 1.3, fix: 1, rot: R() * 6 });
  if (R() < .5) fx.zap(p, p.clone().add(V((R() - .5) * s * 4, (R() - .5) * s * 4, (R() - .5) * s * 2)), c, .07, 6, 1); if (R() < .8) { const d = V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(s * 3.4); fx.add(p.clone().add(d), c, { v: d.multiplyScalar(-2.4), t: STREAK, s: .1, st: .06, l: .36, b: 2 }); }
}
const menace = async (up = .1) => { L.charge = undefined; hero.pose('guard', .3); boss.pose('gather', .35); snd.play('roar', .7, boss.b.B.roar); snd.play('charge', .8, .7); boss.sh.aura = .9; pf.night = .7; orbAt = O0(); orbS = .1; tw(1.1, k => { if (orbAt) orbS = .1 + 1.7 * k; }); tw(.6, (a => k => { cam.lift = lerp(a, up, k); })(cam.lift)); shake(.4); await go([-23, 8, 18], [.6, 8.4, -1], 44, .7, E.out); };
const toss = (to, d, f, h = 0) => { const a = orbAt || O0(), s = Math.max(1.6, orbS), q = V(); orbAt = null; boss.sh.aura = 0; boss.pose('beam', .06, E.snap); snd.play('whoosh', 1.4, .6); snd.play('laser', .7, .5); shake(.5); return tw(d, k => { q.lerpVectors(a, to, k); q.y += 4 * h * k * (1 - k); orb(q, s); f?.(k, q); }, E.lin); };
/* 받아치기: 막은 다음 번개처럼 파고들어 한 방 */
async function counter() {
  const c = hero.b.pal.glow; hero.pose('crouch', .1); hero.sh.aura = 1; snd.play('ting', 1, 1.2); fx.star(hero.at('haL'), 6, '#fff', .2); go([-19, 4, 11], [-4, 6.5, 0], 44, .14, E.out, .06); await wait(.2); snd.play('whoosh', 1.4, 1.1); hero.sh.on = true; hero.pose('dash', .06); pf.lines = 1; dust(hero.p.x, 10); fx.wave(hero.p, 11, c, .4); const x0 = hero.p.x, z0 = hero.p.z;
  follow(() => [V(hero.p.x - 6, 4.4, 12), V(hero.p.x + 7, 6.4, 0)], 54, .08); await tw(.2, k => { hero.p.x = lerp(x0, boss.p.x - 6.6, k); hero.p.z = z0 * (1 - k); }, E.in); pf.lines = 0; hero.pose('upper', .05, E.snap); go([-3, 3, 19], [6, 8, 0], 48, .1, E.out, -.08); await wait(.04); const p = V(boss.p.x - 2, 8.6, 2.2); smack(p, 2, { share: 1, vx: 15, last: true, word: 'COUNTER!' }); fx.arc(V(hero.p.x + 2.5, 7, 1), 0, 0, -.6, 1, c, .3); fx.wave(V(boss.p.x - 2, 0, 0), 17, c, .5); fx.crack(V(boss.p.x - 2, 0, 0), 5, c);
  await wait(.42); hero.pose('tuck', .1); wide(.6); await leap(hero, hero.home, 6, .5, -1); hero.sh.on = false; land(hero, 7);
}
/* 되돌아간 덩어리가 보스를 맞힌다 */
const back = async (a, s) => { const t = V(boss.p.x - 1.6, 8, 1), q = V(); snd.play('whoosh', 1.5, 1.3); pf.lines = .8; follow(() => [V(lerp(-14, -3, (q.x + 8) / 16), 5, 20), V(q.x * .6 + 3, 7.6, 0)], 50, -.06); await tw(.24, k => { q.lerpVectors(a, t, k); orb(q, s); }, E.in); pf.lines = 0; smack(t, 3, { share: 1, vx: 17, last: true, word: 'COUNTER!', c: hot() }); fx.boom(t, .9, hotFire()); HAZARD[boss.b.B.haz].hit(V(boss.p.x - 2, .3, 0)); fx.wave(V(boss.p.x, 0, 0), 24, hot(), .6); await wait(.5); };
/* 튕겨 올라간 덩어리는 하늘에서 터진다 */
const skyward = async (a, s) => { const t = V(6, 34, -22), q = V(); s *= .55; snd.play('whoosh', 1.2, 1.5); go([-20, 4, 17], [2, 17, -8], 58, .35, E.out); await tw(.4, k => { q.lerpVectors(a, t, k); orb(q, s); }, E.lin); fx.boom(t, 2, hotFire()); fx.sparks(t, 90, hot(), 40); fx.star(t, 18, '#fff', .24); light(t, hot(), 400); snd.play('boom', 1); shake(.5); await wait(.45); };
const domeM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: 2, side: 2, uniforms: { c: { value: new T.Color }, a: { value: 0 }, h: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 q;varying float f;void main(){q=position;vec4 p=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 q;varying float f;uniform vec3 c;uniform float a,h,t;float hx(vec2 p){p=abs(fract(p)-.5);return smoothstep(.40,.5,max(p.x*.866+p.y*.5,p.y));}void main(){vec2 u=vec2(atan(q.y,q.z)*3.2,q.x*5.);float e=hx(u+vec2(floor(u.y)*.5,0.));float r=length(q.yz);float w=smoothstep(.12,0.,abs(r-fract(t*1.6)))*h;gl_FragColor=vec4(c*(pow(f,2.)*.9+e*.4+.08+h*exp(-r*r*7.)*1.6+w)*a,1.);}' });
const dome = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, 6.2832, 0, 1.25).rotateZ(-Math.PI / 2), domeM); dome.visible = false; S.add(dome);
/* act: jump, run, block, fly, kick. hit이면 막고 나서 반격까지 */
async function defend(act, hit) {
  const hz = HAZARD[boss.b.B.haz], hx = hero.p.x; L.charge = undefined; hero.sh.aura = .5; pf.night = 0; tw(.25, (a => k => { cam.lift = lerp(a, 0, k); })(cam.lift));
  if (act === 'jump' || act === 'run') { orbAt = null; boss.sh.aura = 0; await dodge(act === 'jump' ? 2 : R() < .5 ? 0 : 1, !hit); if (hit) { hero.p.set(hero.home, 0, 0); await counter(); } }
  else if (act === 'block') { // 빛나는 방패로 버티다가 밀어낸다
    const g = hero.gear.find(e => e.slot === 'off') && hero.wearing?.off, c = g ? glowOf(g) : hero.b.pal.glow; hero.pose('beam', .1, E.snap); snd.play('up', 1, .7); domeM.uniforms.c.value.set(c); dome.visible = true; dome.position.set(hx + 1.2, 6, 0); tw(.18, k => { dome.scale.set(5.4 * k, 7.4 * k, 7.4 * k); domeM.uniforms.a.value = k * 1.2; }, E.back); go([-21, 5, 14], [-3, 7, 0], 48, .25, E.out, .05); await wait(.2); const p = V(hx + 7.6, 7, 0), s = Math.max(1.6, orbS); await toss(p, .3);
    stop = .07; shake(1); snd.play('heavy', 1.2, .8); snd.play('clank', 1, .7); cut(c, .2); fx.star(p, 12, '#fff', .2); fx.wave(V(p.x, 0, 0), 22, c, .5); fx.crack(V(hx + 5, 0, 0), 6, hot()); light(p, hot(), 260); domeM.uniforms.h.value = 1; pf.lines = .6; snd.play('beam', .8, 1.2); go([-19, 4, 11], [-4, 7, 0], 42, .7, E.out, -.04);
    await tw(.75, k => { const q = p.clone().add(V((R() - .5) * .5 - k * 1.6, (R() - .5) * .5, 0)); orb(q, s); hero.p.x = hx - 1.8 * k; dome.position.x = hero.p.x + 1.2; domeM.uniforms.t.value = k; fx.sparks(q.add(V(-1, 0, 0)), 5, R() < .5 ? c : hot(), 34, { dir: V(-.4, .5, 0) }); dust(hero.p.x - 2, 1); shake(.5); light(q, hot(), 200); if (R() < .2) fx.rubble(V(hero.p.x, .3, (R() - .5) * 7), 1, 12, .5); }, E.lin); pf.lines = 0; B3.onguard?.('BLOCK!');
    const a = V(hero.p.x + 7.4, 7, 0); hero.pose('punchL', .05, E.snap); stop = .08; shake(.9); snd.play('hit', 1.2, .7); snd.play('boom', .6, 1.5); fx.star(a, 14, c, .2); fx.ring(a, 16, c, .35); tw(.3, k => { dome.scale.set(5.4 + k * 5, 7.4 + k * 6, 7.4 + k * 6); domeM.uniforms.a.value = 1.4 * (1 - k); }, E.out).then(() => { dome.visible = false; domeM.uniforms.h.value = 0; }); await (hit ? back : skyward)(a, s);
  } else if (act === 'kick') { // 날아오는 덩어리를 뻥 찬다
    hero.pose('windL', .16); go([-20, 4.4, 13], [-3, 7, 0], 46, .3, E.out, -.05); await wait(.22); const p = V(hx + 5.4, 6.8, 1), s = Math.max(1.6, orbS); let w = 0; await toss(p, .36, k => { if (k > .55 && !w) { w = 1; hero.sh.on = true; hero.pose('kick', .1, E.in); tw(.34, q => { hero.root.rotation.y = Math.PI / 2 - 6.2832 * (1 - q); }, E.out); } });
    hero.root.rotation.y = Math.PI / 2; stop = .14; slow = .3; shake(1.1); snd.play('heavy', 1.3, 1); snd.play('hit', 1, .8); cut('#fff', .22); fx.star(p, 14, '#ffe08a', .22); fx.ring(p, 17, hot(), .35); fx.sparks(p, 70, hot(), 44, { dir: V(1, .4, 0) }); fx.wave(V(hx + 3, 0, 0), 17, hero.b.pal.glow, .5); light(p, '#ffe0a0', 330); await wait(.05); slow = 1; B3.onguard?.('KICK!'); await (hit ? back : skyward)(p, s); hero.sh.on = false;
  } else { // fly: 솟구쳐 날아서 넘긴다
    const c = hero.b.pal.glow, jets = () => { for (const n of ['anL', 'anR']) for (let i = 0; i < 2; i++) fx.add(hero.at(n, 0, -.6, 0), R() < .5 ? '#fff' : c, { v: V((R() - .5) * 4, -20 - R() * 10, (R() - .5) * 4), t: FIRE, s: 1, grow: 2.2, l: .3, b: 2 }); }; hero.pose('crouch', .12); go([-20, 3.4, 13], [-7, 6, 0], 48, .2, E.out); snd.play('charge', .5, 2.4); await wait(.2); hero.pose('up', .12); hero.sh.on = true; snd.play('whoosh', 1.5, 1.1); fx.wave(hero.p, 16, c, .5); fx.crack(hero.p, 5, c); dust(hx, 12); shake(.5); follow(() => [V(-22, 5 + hero.p.y * .4, 17), V(-3, 5 + hero.p.y * .75, 0)], 54, .07);
    const up = tw(.5, k => { hero.p.y = 17 * k; jets(); }, E.out); await wait(.14); const e = V(hx - 1, .6, 0); await toss(e, .34); stop = .05; B3.onguard?.('MISS!'); hz.hit(V(hx - 1, .3, 0)); fx.boom(e, 1, hotFire()); fx.crack(e, 8, hot()); fx.wave(e, 26, hot(), .6); fx.rubble(e, 22, 22, 1); shake(1); light(e, hot(), 260); await up;
    hero.pose('air', .15); let n = 0; const y0 = hero.p.y; await tw(1.15, k => { const a = k * 6.2832; hero.p.x = hx + 6 * (1 - Math.cos(a)) * .5; hero.p.y = y0 + Math.sin(a) * 4.5; hero.p.z = Math.sin(a) * -5; hero.piv.rotation.z = -Math.sin(a) * .5; hero.piv.rotation.x = Math.max(0, k - .55) / .45 * 6.2832; jets(); if (k * 5 > n) { n++; const q = V(hx - 5 + n * 3.4, .3, (R() - .5) * 9); hz.hit(q); shake(.4); } }, E.lin); hero.piv.rotation.set(0, 0, 0); hero.p.z = 0;
    if (hit) { // 하늘에서 내리꽂는 발차기
      snd.play('ting', 1); slow = .25; go([hero.p.x - 6, hero.p.y + 6, 13], [hero.p.x + 3, hero.p.y + 3, 0], 46, .08, E.out, -.1); fx.star(hero.at('anL'), 7, '#fff', .3); hero.pose('kick', .1); await wait(.1); slow = 1; pf.lines = 1; snd.play('whoosh', 1.5, .8); const x1 = hero.p.x, y1 = hero.p.y; follow(() => [V(-7, 4, 19), V(5, 6 + hero.p.y * .4, 0)], 52, -.08); await tw(.22, k => { hero.p.x = lerp(x1, boss.p.x - 5.6, k); hero.p.y = lerp(y1, 3, k); jets(); }, E.in); pf.lines = 0; const p = V(boss.p.x - 2, 8.6, 2); smack(p, 3, { share: 1, vx: 17, last: true, word: 'COUNTER!' }); fx.wave(V(boss.p.x - 2, 0, 0), 22, c, .5); fx.boom(p, .7); await wait(.4); hero.pose('tuck', .1); wide(.6); const x2 = hero.p.x, y2 = hero.p.y; await tw(.55, k => { hero.p.x = lerp(x2, hero.home, k); hero.p.y = y2 * (1 - k) + 26 * k * (1 - k); hero.piv.rotation.x = -6.2832 * k; }, E.lin); hero.piv.rotation.x = 0;
    } else { const y1 = hero.p.y; await tw(.5, k => { hero.p.y = y1 * (1 - k); jets(); }, E.in); }
    hero.p.y = 0; hero.sh.on = false; land(hero, 10, 1.3); hero.pose('crouch', .06); await wait(.12);
  }
  hero.sh.aura = 0; hero.sh.on = false; homeP(hero); await wide(.4); await settle();
}
/* 등장 */
async function intro() {
  boss.p.set(boss.home, 62, 0); boss.pose('air', .01); hero.k = 0; hero.speed = 1; hero.p.set(-46, 0, 0); hero.root.visible = true; go([-24, 3, 15], [-10, 5, 0], 52); snd.play('engine', 1, .9); follow(() => [V(-20, 2.2, 13), V(hero.p.x + 3, 3.4, 0)], 50, .05); hero.sh.on = true;
  await tw(.75, k => { hero.p.x = lerp(-46, -15, k); dust(hero.p.x - 3, 1); fx.sparks(V(hero.p.x - 2, .2, (R() - .5) * 4), 2, '#ffb040', 16); }, E.lin); hero.pose('air', .1); snd.play('morph', 1, 1); snd.play('whoosh', 1, .9); follow(() => [V(-17, 2.6, 21), V(hero.p.x + 2, hero.p.y * .75 + 5, 0)], 48, -.04); await tw(.8, k => { hero.k = cl((k - .1) * 1.5); hero.p.x = lerp(-15, hero.home, k); hero.p.y = 34 * k * (1 - k); hero.piv.rotation.x = 6.2832 * k; }, E.lin); hero.k = 1; hero.speed = 0; hero.p.y = 0; hero.piv.rotation.x = 0; hero.sh.on = false; hero.pose('hero', .2, E.back); land(hero, 12, 1.6); fx.crack(hero.p, 4.5, hero.b.pal.glow); stop = .06; go([-.5, 3, 12.5], [hero.home, 7, 0], 42, .5, E.out, .06); await wait(.95);
  // 보스가 떨어진다
  go([-14, 2, 13], [8, 9, 0], 56, .3, E.out); pf.night = 1; snd.play('whoosh', 1, .5); await tw(.55, k => { boss.p.y = 62 * (1 - k); fx.fire(V(boss.p.x, boss.p.y + 9, 0), 2, 4, 4, { c: hotFire() }); }, E.in); boss.p.y = 0; stop = .14; const q = V(boss.p.x, .3, 0); fx.crack(q, 11, hot()); fx.wave(q, 36, hot(), .8); fx.rubble(q, 46, 27, 1.5); fx.boom(q, 1.2, hotFire()); if (boss.b.id !== 'king') for (let i = 0; i < 6; i++) HAZARD[boss.b.B.haz].hit(V(boss.p.x + Math.cos(i * 1.05) * 7, .3, Math.sin(i * 1.05) * 6)); shake(1.25); cut(hot(), .15); light(q, hot(), 420); snd.play('boom', 1.3); snd.play('heavy', 1.2, .7); boss.pose('crouch', .05); hero.pose('guard', .2); await wait(.6);
  go([1, 3.4, 9], [8.6, 10.6, 0], 46, .5, E.out, .06); boss.pose('roar', .3, E.back); snd.play('roar', 1.1, boss.b.B.roar); shake(.5); pf.lines = .5; await wait(1.1); pf.lines = 0; pf.night = 0; boss.pose('boss', .4);
}

/* 매 순간 */
let W = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, 1.6), good = 2; const ms = [];
function size() { const r = L.el.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); G.setPixelRatio(dpr); G.setSize(W, H, false); post.size(W, H, dpr); C.aspect = W / H; }
const ro = new ResizeObserver(() => L.on && size());
function step(real) {
  real = Math.min(real, .05); if (stop > 0) { stop -= real; draw(real, 0); return; }
  const dt = real * slow; tm += dt; const list = jobs; jobs = []; for (const j of list) { j.t += dt; const k = j.d ? Math.min(1, j.t / j.d) : 1; try { j.f?.(j.e(k)); } catch (e) { console.error(e); } if (k >= 1) j.r(); else jobs.push(j); }
  if (hero) { hero.step(dt, tm); if (L.charge !== undefined) charging(dt); } if (boss) boss.step(dt, tm); if (smoke > 0) { smoke -= dt; if (R() < .4) fx.smoke(V(12 + R() * 8, 1, -6 + R() * 6), 1, '#3b3544', 6, 6, { l: 2.4 }); if (R() < .3) fx.fire(V(10 + R() * 12, .6, -5 + R() * 5), 1, 3, 4); }
  map.step(dt, tm); if (orbAt && boss) { orb(orbAt, orbS * (1 + Math.sin(tm * 9) * .06)); if (R() < .05) shake(.18); light(orbAt, hot(), 40 + orbS * 30); }
  fx.step(dt, tm); draw(real, dt);
}
function charging(dt) { const q = L.charge; hero.sh.aura = lerp(hero.sh.aura, .35 + q * 1.1, 1 - Math.exp(-9 * dt)); if (R() < .25 + q) { const a = R() * 6.28, p = V(hero.p.x + Math.cos(a) * 6, R() * 11, Math.sin(a) * 6); fx.add(p, hero.b.pal.glow, { v: hero.mid.sub(p).multiplyScalar(2.2), t: STREAK, s: .09, st: .08, l: .42, b: 3 }); } if (q > .35 && R() < q * .35) { fx.zap(hero.at('sh' + (R() < .5 ? 'L' : 'R')), hero.at('an' + (R() < .5 ? 'L' : 'R')), hero.b.pal.glow, .07, 7, 1.4); shake(.16 * q); } if (q > .6 && R() < .12) fx.rubble(V(hero.p.x + (R() - .5) * 7, .2, (R() - .5) * 7), 1, 7, .35); }
const n3 = (s, t) => Math.sin(t * 41 + s) * .6 + Math.sin(t * 67 + s * 3.1) * .4; let rt = 0;
function draw(real, dt) {
  rt += real; trauma = Math.max(0, trauma - real * 1.9); const s = trauma * trauma * calm; flareL = Math.max(0, flareL * Math.exp(-real * 9) - .5); flare.intensity = flareL; pf.blur = Math.max(0, pf.blur - real * .55); pf.flash = Math.max(0, pf.flash - real * 2.6); cam.fk = Math.max(0, cam.fk - real * 34); pf.dark = lerp(pf.dark, pf.night, 1 - Math.exp(-real * 7));
  if (cam.follow) { const [p, l] = cam.follow(); const k = 1 - Math.exp(-real * 16); cam.p.lerp(p, k); cam.l.lerp(l, k); }
  const asp = W / H, dr = cam.drift; C.position.set(cam.p.x + Math.sin(rt * .5) * .5 * dr + n3(1, rt) * s * 1.1, Math.max(.6, cam.p.y + Math.sin(rt * .37) * .3 * dr + n3(5, rt) * s * 1.1), cam.p.z + n3(9, rt) * s * .5); C.lookAt(cam.l.x + n3(3, rt) * s * .5, cam.l.y + n3(7, rt) * s * .5, cam.l.z); C.rotateZ(cam.roll + n3(11, rt) * s * .045);
  let f = cam.f - cam.fk; if (asp < 1.45) f = Math.min(88, 2 * Math.atan(Math.tan(f * D / 2) * Math.min(2.4, 1.45 / asp)) / D); C.fov = f; C.aspect = asp; if (cam.lift > .002) C.setViewOffset(W, H, 0, H * cam.lift, W, H); else C.clearViewOffset(); C.updateProjectionMatrix();
  const u = post.u; u.blur.value = pf.blur; u.lines.value = lerp(u.lines.value, pf.lines, 1 - Math.exp(-real * 20)); u.flash.value = Math.min(.92, pf.flash); u.t.value = rt % 100; u.dark.value = 0; map.draw(C, rt, pf.dark); st.L.intensity = 2.3 - pf.dark * 1.2; if (!B3.skip) post.render(real);
}
function loop(now) { if (!L.on || B3.manual) return; const dt = (now - tick0) / 1000; tick0 = now; if (!document.hidden && dt > 0) { step(dt); if (dt < .2) ms.push(dt); if (ms.length > 45) { const a = ms.reduce((x, y) => x + y) / ms.length; ms.length = 0; if (a > .024) { if (dpr > 1) { dpr = Math.max(1, dpr - .3); size(); } else if (good === 2) { good = 1; st.L.shadow.mapSize.set(1024, 1024); st.L.shadow.map?.dispose(); st.L.shadow.map = null; } else if (good === 1 && a > .032) { good = 0; dpr = .8; size(); } } } } requestAnimationFrame(loop); }

/* 장비 공격 연결: 방패 1단계, 무기 2단계, 날개 3단계. 없으면 기본 공격 */
const glowOf = id => GEAR[id]?.own?.glow || hero.b.pal.glow;
const arms = makeArms({ fx, snd, tw, wait, go, follow, smack, shake, light, pf, E, S, land, leap, wide, settle, dust, melee, cut, crash, slowTo: v => { slow = v; }, oncut: v => B3.oncut?.(v), hero: () => hero, boss: () => boss });
const strike = async n => { const w = hero.wearing || {}, id = w[['off', 'arm', 'wing'][n - 1]]; if (w.pet) await arms.pet(glowOf(w.pet)); if (!id || !GEAR[id]) return [combo, slash, ultimate][n - 1](); const c = glowOf(id); if (n === 1) return arms.shield(id, c); if (n === 3) return arms.wings(id, c); return id === 'drill' ? arms.drill(id, c) : GUNS.includes(id) ? arms.guns(id, c) : slash(id); };
const palette = (kind, lv, id) => COLOR[id] ? { gold: '#ffb924', ...COLOR[id].c, _: COLOR[id] } : LV[kind][((/^lv(\d+)$/.exec(id || '')?.[1] || lv || 1) - 1) % LV[kind].length];
const GUNS = ['gun', 'minigun', 'drill'];
map.set('king');
Object.assign(B3, {
  map: map.set,
  snd, mount(el) { L.el = el; el.append(cv); ro.observe(el); L.on = true; size(); tick0 = performance.now(); requestAnimationFrame(loop); },
  /* 로봇 고르기 화면 */
  pick(kind, lv = 1, wear = {}) { hero?.drop(); boss?.drop(); boss = null; jobs = []; orbAt = null; dome.visible = false; slow = 1; stop = 0; Object.assign(pf, { lines: 0, night: 0 }); fx.beam(V(), V(), 0); const b = build(kind), pal = palette(kind, lv, wear.color); b.pal = pal; tint(b.mt, pal, pal._?.metal); hero = new Fighter(b, 1, .5, -8.6, P.hero); hero.p.set(0, 0, 0); for (const s of ['wing', 'off', 'head']) if (wear[s]) hero.wear(s, wear[s], pal); const own = wear.arm && !GUNS.includes(wear.arm); if (wear.arm && !own) hero.wear('arm', wear.arm, pal); hero.wear('blade', own ? wear.arm : 'sword', pal, false, 1.25).forEach(g => { g.keep = g.on = !!own; }); if (wear.pet) hero.wear('pet', wear.pet, pal); hero.wearing = wear; hero.fx = FX[wear.fx]; L.charge = undefined;
    cam.lift = .1; go([-5, 4.4, 26], [0, 5.6, 0], 36); hero.k = 0; hero.speed = .1; kick(k => { hero.k = k; }, .9, E.lin); snd.play('morph', .7); hero.pose('hero', .3); wait(.9).then(() => { land(hero, 9); snd.play('clank', .8, .7); }); },
  async start(id = 'king') { const h = hero; h.root.rotation.y = Math.PI / 2; h.p.set(h.home, 0, 0); h.base = P.guard; boss?.drop(); boss = new Fighter(buildBoss(id), 1.32, -Math.PI / 2, 8.8, P.boss); boss.sh.color = boss.b.B.aura; cam.lift = 0; map.set(id); await intro(); },
  /* 보스가 묻는다 */
  async ask() { L.charge = undefined; hero.pose('guard', .3); boss.pose('point', .3, E.back); tw(.4, (a => k => { cam.lift = lerp(a, .0, k); })(cam.lift)); snd.play('step', .5, .8); await go([.2, 5.4, 10.5], [8.4, 9.8, 0], 42, .55, E.out, .04); },
  listen(up = .17) { boss.pose('boss', .5); tw(.6, (a => k => { cam.lift = lerp(a, up, k); })(cam.lift)); return go([-24, 9.4, 19], [0.6, 8.8, -1], 43, .7); },
  hint() { boss.pose('roar', .3); snd.play('roar', .35, 1.7); setTimeout(() => boss?.pose('boss', .4), 700); },
  charge(v) { if (v === undefined) { L.charge = undefined; if (hero) hero.sh.aura = 0; return; } if (L.charge === undefined) { hero.pose('crouch', .3); L.charge = 0; } L.charge = cl(v); },
  talk(on) { if (boss && !boss.dead) boss.b.mt.glow.emissiveIntensity = on ? 1.7 + R() * 3 : 1.7; if (on) boss.shiver = Math.max(boss.shiver, .16); },
  async attack(n, voice) { L.charge = undefined; tw(.25, (a => k => { cam.lift = lerp(a, 0, k); })(cam.lift)); snd.shout(voice); await strike(n); },
  async finale(voice) { L.charge = undefined; cam.lift = 0; snd.shout(voice, 1.3); await finale(); }, dodge, menace, defend, // 방어: menace로 기다리다가 말한 대로 defend
  async weak() { boss.pose('crouch', .5); boss.shiver = 1; for (let i = 0; i < 4; i++) { const p = boss.mid.add(V((R() - .5) * 5, (R() - .5) * 6, 2.5)); fx.boom(p, .25); snd.play('hit', .4, 1.2); await wait(.14); } B3.smoky = 1; await go([-24, 9.4, 19], [0.6, 8.8, -1], 43, .5); },
  frames(n, dt = 1 / 30) { for (let i = 0; i < n; i++) step(dt); }, dbg: { get hero() { return hero; }, get boss() { return boss; }, go, cam, S, C, G, fx, smack, P, wide, get jobs() { return jobs.length; }, info: () => G.info.render, get dpr() { return dpr; } },
});
window.B3 = B3;
