// 보스 로봇(임시 이름: 킹 크러셔). 서진이가 정한 모습이 나오면 여기 모양과 색을 바꾼다
import * as T from '../../../../robot-question/tools/3d/src/three.js';
import { box, plate, side, cyl, cone, ball, ring, piece, mir, at, mats, use, D } from '../../../../robot-question/tools/3d/src/kit.js';
import { rig, frame } from '../../../../robot-question/tools/3d/src/robot.js';
export const PAL = { main: '#4a1c78', sub: '#14121f', trim: '#c41626', gold: '#a9b4cc', glow: '#ff0d06' };
const TR = p => { const [x = 0, y = 0, z = 0, a = 0, b = 0, c = 0, s = 1] = p; return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(a * D, b * D, c * D)), new T.Vector3(s, s, s)); };
export function buildBoss() {
  const g = new T.Group, J = rig(), mt = mats(PAL); use(mt); mt.glow.emissiveIntensity = 1.7; g.add(J.root); const A = { root: new T.Object3D }; g.add(A.root);
  const L = frame('truck').filter(e => e.j !== 'head'), add = (o, j, p = []) => L.push({ o, j, p, t: [0, 1] });
  // 머리: 뿔, 외눈 바이저, 강철 이빨
  add(piece({ sub: [at(box(1.5, 1.25, 1.5, { r: .2, tx: .8 }), [0, .2, -.1]), at(side([[-.2, -.3], [.9, -.25], [1.05, -.62], [.3, -.95], [-.3, -.8]], 1.25, .1), [0, 0, 0])],
    main: [at(side([[-.95, .3], [-.7, 1.0], [.3, 1.1], [1.0, .55], [.9, .36], [-.8, .2]], .62, .1), [0, .08, 0]), mir(s => at(plate([[-.5, -.8], [-.55, .5], [.1, .7], [.55, .2], [.4, -.6]], .24, .08), [s * .82, -.05, .05, 0, 90, 0]))],
    gold: [mir(s => [[0, 0, 0, .4, 1.0], [.55, .42, .06, .3, 1.0], [.86, 1.05, .16, .2, 1.05]].map(([x, y, z, r, l], i) => at(new T.CylinderGeometry(i === 2 ? 0 : r * .74, r, l, 7), [s * (.95 + x), .75 + y, z, 10, 0, s * [-62, -32, -8][i]]))), at(cone(.2, 1.1, 5), [0, 1.35, .35, 30])],
    glow: [at(plate([[-.62, .12], [-.2, .0], [0, -.1], [.2, 0], [.62, .12], [.55, .3], [0, .14], [-.55, .3]], .3, .04), [0, .16, .78])],
    bone: [[-2, -1, 0, 1, 2].map(i => [at(cone(.12, .34, 4), [i * .22, -.36, .92, 180]), at(cone(.11, .3, 4), [i * .22 + .1, -.66, .9])])] }), 'head', [0, .55, 0, 0, 0, 0, 1.12]);
  // 가슴: 붉은 심장로와 갈비뼈 장갑
  add(piece({ main: [mir(s => at(plate([[.05, .95], [1.7, 1.2], [1.95, .3], [1.3, -.9], [.55, -1.15], [.75, -.1]], .7, .14), [0, .1, .75, 0, s * 10, 0, [s, 1, 1]]))], trim: [mir(s => at(plate([[.75, .75], [1.55, .92], [1.65, .4], [1.0, .3]], .2, .05), [0, .12, 1.18, 0, s * 10, 0, [s, 1, 1]]))],
    gold: [at(ring(.72, .15), [0, -.05, 1.2]), mir(s => [0, 1, 2].map(i => at(cone(.13, .8, 5), [s * (1.0 - i * .16), -.45 - i * .32, 1.2, 0, 0, s * (70 + i * 12)])))], glow: [at(ball(.6), [0, -.05, 1.0]), mir(s => at(box(.55, .1, .12), [s * 1.4, -.35, 1.12, 0, s * 10, s * 24]))], dark: [at(cyl(.8, .5, { x: 90 }), [0, -.05, .85])] }), 'chest');
  // 어깨: 가시 돋은 큰 갑옷
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    add(piece({ main: [at(new T.SphereGeometry(1.45, 22, 12, 0, Math.PI * 2, 0, Math.PI * .56), [s * .35, .0, 0, 0, 0, s * -22, [1.05, 1, 1.12]])], trim: [at(ring(1.4, .16), [s * .33, -.05, 0, 90, 0, 0]).rotateZ(s * -.38)], sub: [at(plate([[-1.1, -.2], [-.9, .5], [.9, .5], [1.1, -.2]], .3, .08), [s * 1.55, .1, 0, 0, 90, s * -14])],
      gold: [[[0, 1.5, 0, -14, 1.7, .36], [.8, 1.2, .55, -42, 1.3, .27], [.8, 1.2, -.55, -42, 1.3, .27], [1.45, .55, 0, -76, 1.5, .3]].map(([x, y, z, r, l, w]) => at(cone(w, l, 6), [s * (x + .35), y, z, z * 26, 0, s * r]))], glow: [mir(q => at(box(.12, .5, .16), [s * 1.72, .16, q * .5, 0, 0, s * -14]))] }), 'sh' + k);
    add(piece({ gold: [[0, 1, 2].map(i => at(cone(.2, 1.0, 5), [s * 1.05, -.4 - i * .5, -.15, 0, 0, s * -68]))] }), 'el' + k);
    add(piece({ gold: [at(cone(.26, 1.3, 5), [0, .3, 1.35, 58])] }), 'kn' + k);
  }
  // 오른손: 철퇴 주먹
  add(piece({ sub: [at(ball(1.35, 22), [0, -.95, .1])], trim: [at(ring(1.36, .2), [0, -.95, .1, 90]), at(ring(1.36, .14, { y: 90 }), [0, -.95, .1])], gold: [[[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [.7, -.7, 0], [-.7, -.7, 0], [0, -.7, .7], [0, -.7, -.7]].map(([x, y, z]) => { const q = cone(.32, 1.0, 6).translate(0, 1.6, 0); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z).normalize())); return q.translate(0, -.95, .1); })] }), 'haR');
  // 등: 불 뿜는 굴뚝
  add(piece({ sub: [at(box(2.6, 2.0, 1.1, { r: .15 }), [0, .2, -.4])], steel: [mir(s => at(cyl(.42, 2.6, { t: .5 }), [s * 1.0, 1.7, -.6, -16, 0, s * -10]))], gold: [mir(s => at(cyl(.56, .3), [s * 1.22, 2.95, -.95, -16, 0, s * -10])), [0, 1, 2].map(i => at(cone(.26, 1.2, 5), [0, 1.0 - i * .8, -1.2, -66]))], glow: [mir(s => at(cyl(.4, .1), [s * 1.24, 3.1, -1.0, -16, 0, s * -10]))] }), 'back');
  for (const e of L) { e.lb = TR(e.p); e.aj = 'root'; e.la = TR([0, 1, 0, 0, 0, 0, .02]); e.hide = true; e.o.matrixAutoUpdate = false; g.add(e.o); }
  return { g, J, A, L, mt, kind: 'boss', pal: PAL };
}
