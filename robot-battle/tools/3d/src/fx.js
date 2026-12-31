// 타격 효과: 불꽃, 연기, 별 모양 충격, 바닥 고리와 금, 파편, 광선, 잔상, 화면 후처리
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
const R = Math.random, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), col = new T.Color;
export const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const ADD = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false };
export const GLOW = 0, STREAK = 1, SMOKE = 2, FIRE = 3, STAR = 4, RING = 5;

export function makeFx(S) {
  /* 알갱이: 한 번에 다 그린다 */
  const N = 1500, g = new T.InstancedBufferGeometry; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = {}; for (const [n, k] of [['iP', 3], ['iV', 3], ['iC', 4], ['iD', 4]]) { A[n] = new T.InstancedBufferAttribute(new Float32Array(N * k), k).setUsage(T.DynamicDrawUsage); g.setAttribute(n, A[n]); }
  const m = new T.ShaderMaterial({ side: 2, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, toneMapped: false,
    vertexShader: `attribute vec3 iP,iV;attribute vec4 iC,iD;varying vec2 q;varying vec4 c;varying vec2 d;void main(){q=position.xy;c=iC;d=iD.zw;vec4 v=viewMatrix*vec4(iP,1.);float s=iD.x;
      if(iD.y>0.){vec2 e=(viewMatrix*vec4(iV,0.)).xy;float l=length(e)+1e-4;e/=l;v.xy+=e*q.y*(s+l*iD.y)+vec2(-e.y,e.x)*q.x*s;}else{float a=iD.w,k=cos(a),n=sin(a);v.xy+=mat2(k,n,-n,k)*q*s;}
      gl_Position=projectionMatrix*v;if(iC.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying vec2 q;varying vec4 c;varying vec2 d;${NOISE}void main(){float r=length(q),a=0.,o=0.;int t=int(d.x+.5);vec3 k=c.rgb;
      if(t==0){a=exp(-r*r*5.)-.0067;}
      else if(t==1){a=(1.-abs(q.x))*(1.-abs(q.x))*smoothstep(-1.,.55,q.y)*smoothstep(1.,.8,q.y);k=mix(k,vec3(1.6),a*a*.6);}
      else if(t==2){float n=ns(q*2.1+d.y*7.)*.65+ns(q*5.+d.y*3.)*.35;a=smoothstep(1.,.25,r+n*.55)*.75;k*=.45+n*.8;o=1.;}
      else if(t==3){float n=ns(q*2.4+d.y*9.)*.6+ns(q*6.-d.y*5.)*.4;a=smoothstep(1.,.2,r+n*.6);k=mix(k*vec3(1.,.55,.35),k*1.5+.25,a);o=.35;}
      else if(t==4){float w=atan(q.y,q.x),p=pow(abs(cos(w*4.+d.y)),14.)*.95+pow(abs(cos(w*7.+d.y*3.)),22.)*.6+.16;a=smoothstep(p,p*.35,r)*1.4;k=mix(k,vec3(2.2),smoothstep(.5,.0,r));}
      else{a=smoothstep(.16,.0,abs(r-.82))*.9+smoothstep(1.,.5,r)*smoothstep(.2,.85,r)*.25;}
      a*=c.a;if(a<.003)discard;gl_FragColor=vec4(k*a,clamp(a*o,0.,1.));}` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 20; S.add(mesh);
  const P = Array.from({ length: N }, () => ({ l: 0 })); let pi = 0;
  // o: v 속도, g 중력, drag, s 크기, grow 끝 크기, st 늘어남, t 종류, l 수명, a 진하기, floor 바닥에 튐, fix 안 움직임
  const add = (p, c, o = {}) => { const q = P[pi], i = pi; pi = (pi + 1) % N; const v = o.v || V(); Object.assign(q, { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, g: 0, drag: 0, s: .4, grow: 0, st: 0, t: 0, a: 1, floor: 0, rot: R() * 6.28, spin: 0, fix: 0, late: 0 }, o); q.l = q.L = o.l || .6; col.set(c); const b = o.b || 1; A.iC.array.set([col.r * b, col.g * b, col.b * b, 0], i * 4); };
  const dirs = (v, up = 0, flat = 1) => { const a = R() * 6.28, y = (R() * 2 - 1) * flat + up, h = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))); return V(Math.cos(a) * h, y, Math.sin(a) * h).multiplyScalar(v); };
  const sparks = (p, n, c, v = 30, o = {}) => { for (let i = 0; i < n; i++) { const d = dirs(v * (.25 + R() * .9), o.up ?? .15); if (o.dir) d.addScaledVector(o.dir, v * .7 * R()); add(p, R() < .35 ? '#fff' : c, { v: d, g: 38, drag: 1.4, s: .1 + R() * .13, st: .035, t: STREAK, l: .3 + R() * .65, b: 2.6, floor: 1, ...o.p }); } };
  const smoke = (p, n, c = '#6a6474', s = 2, v = 5, o = {}) => { for (let i = 0; i < n; i++) add(V(p.x + (R() - .5) * s, p.y + R() * s * .4, p.z + (R() - .5) * s), c, { v: dirs(v * (.4 + R()), .35, .6), drag: 2.2, g: -1.5, s: s * (.35 + R() * .4), grow: s * (.9 + R() * .8), t: SMOKE, l: .7 + R() * .9, a: .62, ...o }); };
  const fire = (p, n, s = 2, v = 9, o = {}) => { for (let i = 0; i < n; i++) add(p, o.c || (R() < .5 ? '#ff8a1e' : '#ff4a12'), { v: dirs(v * (.2 + R()), .25), drag: 3, g: -5, s: s * (.4 + R() * .5), grow: s * (1 + R() * .7), t: FIRE, l: .3 + R() * .5, b: 1, a: .8, ...o }); };
  const star = (p, s, c = '#ffd76a', l = .16) => { add(p, c, { s: s * .4, grow: s * .72, t: STAR, l, b: 1.25 }); add(p, c, { s: s * .5, t: GLOW, l: l * 1.3, b: .5 }); };
  const ring = (p, s, c = '#fff', l = .35) => add(p, c, { s: s * .15, grow: s, t: RING, l, b: .8, a: .7, rot: 0 });
  const zap = (a, b, c = '#8fe6ff', w = .07, n = 9, j = 1) => { let u = a.clone(); for (let i = 1; i <= n; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(V((R() - .5) * j, (R() - .5) * j, (R() - .5) * j)); const d = q.clone().sub(u); add(u.clone().lerp(q, .5), c, { v: d, st: .5, s: w, t: 1, l: .09, b: 4, fix: 1 }); u = q; } };
  const boom = (p, s = 1, c) => { star(p, 8 * s, c || '#ffb040', .16); ring(p, 12 * s, c || '#ffb870', .4); fire(p, Math.round(20 * s + 6), 3 * s, 15 * s, { c }); smoke(p, Math.round(12 * s + 4), '#4a4450', 3.6 * s, 10 * s, { l: 1.6 }); sparks(p, Math.round(50 * s), c || '#ffa53a', 38 * s); };

  /* 바닥 고리 */
  const rings = [...Array(7)].map(() => { const e = new T.Mesh(new T.RingGeometry(.72, 1, 72, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...ADD, color: '#fff', side: 2 })); e.visible = false; e.position.y = .08; e.l = 0; S.add(e); return e; }); let ri = 0;
  const wave = (p, r, c = '#fff', l = .5, y = .08) => { const e = rings[ri++ % rings.length]; e.position.set(p.x, y, p.z); e.r = r; e.l = e.L = l; e.material.color.set(c).multiplyScalar(2); e.visible = true; };
  /* 바닥 금 */
  const crackTex = [0, 1].map(k => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); const q = x.createRadialGradient(0, 0, 0, 0, 0, 120); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); if (k) { x.fillStyle = q; x.beginPath(); x.arc(0, 0, 120, 0, 7); x.fill(); } let sd = 5; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; x.strokeStyle = '#fff'; x.lineCap = 'round'; const br = (a, X, Y, len, w) => { let n = Math.ceil(len / 22); for (let i = 0; i < n; i++) { const b = a + (rn() - .5) * 1.1, u = X + Math.cos(b) * 24, v = Y + Math.sin(b) * 24; x.lineWidth = w * (1 - i / n) + .8; x.beginPath(); x.moveTo(X, Y); x.lineTo(u, v); x.stroke(); X = u; Y = v; if (rn() < .33 && w > 3) br(b + (rn() < .5 ? .8 : -.8), X, Y, len * .4, w * .5); } }; if (k) x.filter = 'blur(3px)'; for (let i = 0; i < 13; i++) br(i / 13 * 6.283 + rn() * .3, 0, 0, 130 + rn() * 100, k ? 7 : 11); return new T.CanvasTexture(c); });
  const cracks = [...Array(5)].map(() => { const e = new T.Group, pl = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), a = new T.Mesh(pl, new T.MeshBasicMaterial({ map: crackTex[0], color: '#05060c', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), b = new T.Mesh(pl, new T.MeshBasicMaterial({ ...ADD, map: crackTex[1], color: '#ff6a1a' })); b.position.y = .02; e.add(a, b); e.visible = false; e.position.y = .04; e.a = a; e.b = b; e.l = 0; S.add(e); return e; }); let ci = 0;
  const crack = (p, s, c = '#ff6a1a') => { const e = cracks[ci++ % cracks.length]; e.position.x = p.x; e.position.z = p.z; e.rotation.y = R() * 6; e.scale.setScalar(s); e.l = 7; e.visible = true; e.b.material.color.set(c).multiplyScalar(1.6); };
  /* 파편 */
  const DN = 110, dm = new T.InstancedMesh(new T.DodecahedronGeometry(.5, 0), new T.MeshStandardMaterial({ color: '#59607a', roughness: .85, metalness: .15, flatShading: true }), DN); dm.frustumCulled = false; dm.castShadow = true; S.add(dm);
  const D = [...Array(DN)].map(() => ({ l: 0, p: V(), v: V(), r: new T.Euler, w: V(), s: V(1, 1, 1) })); let di = 0; const M = new T.Matrix4, QQ = new T.Quaternion;
  const rubble = (p, n, v = 15, s = 1) => { for (let i = 0; i < n; i++) { const d = D[di++ % DN]; d.p.set(p.x + (R() - .5) * 2, Math.max(.3, p.y), p.z + (R() - .5) * 2); d.v.copy(dirs(v * (.3 + R()), .7, .4)); d.w.set(R() * 14 - 7, R() * 14 - 7, R() * 14 - 7); const k = s * (.25 + R() * R() * 1.5); d.s.set(k, k * (.5 + R() * .6), k * (.6 + R() * .6)); d.l = 2.2 + R(); } };
  /* 얼음 기둥 */
  const IN = 48, im = new T.InstancedMesh(new T.ConeGeometry(.5, 1, 6).translate(0, .5, 0), new T.MeshStandardMaterial({ color: '#bfe8ff', emissive: '#1a78d0', emissiveIntensity: .7, roughness: .12, metalness: .3, flatShading: true }), IN); im.frustumCulled = false; S.add(im);
  const I = [...Array(IN)].map(() => ({ l: 0, p: V(), r: new T.Euler, h: 1, w: 1 })); let ii = 0;
  const spike = (p, n, h = 5, w = 3) => { for (let i = 0; i < n; i++) { const d = I[ii++ % IN], a = R() * 6.28, k = i ? .5 + R() * .5 : 0; d.p.set(p.x + Math.cos(a) * w * k, 0, p.z + Math.sin(a) * w * k); d.r.set(Math.sin(a) * k * .7, 0, -Math.cos(a) * k * .7); d.h = h * (i ? .4 + R() * .5 : 1); d.w = .5 + h * .16; d.l = d.L = 1.3 + R() * .3; } };
  /* 광선 */
  const beamM = o => new T.ShaderMaterial({ ...ADD, side: 2, uniforms: { t: { value: 0 }, c: { value: new T.Color }, a: { value: 1 }, k: { value: o } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 u;varying float f;uniform float t,a,k;uniform vec3 c;${NOISE}void main(){float n=ns(vec2(u.x*14.,u.y*9.-t*22.))*.6+ns(vec2(u.x*30.,u.y*22.-t*46.))*.4;float e=pow(f,k);gl_FragColor=vec4(mix(c,vec3(1.3),pow(e,2.5)*.75)*(e*(.25+n*1.0)),a);}` });
  const bg = new T.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0).rotateX(Math.PI / 2), beamG = new T.Group, b1 = new T.Mesh(bg, beamM(1.1)), b2 = new T.Mesh(bg, beamM(2.6)); b2.material.uniforms.a.value = .45; b2.scale.set(1.7, 1.7, 1); beamG.add(b1, b2); beamG.visible = false; beamG.traverse(e => e.frustumCulled = false); S.add(beamG);
  const beam = (a, b, r, c) => { if (!r) { beamG.visible = false; return; } beamG.visible = true; beamG.position.copy(a); beamG.lookAt(b); beamG.scale.set(r, r, a.distanceTo(b)); for (const q of [b1, b2]) { q.material.uniforms.c.value.set(c).multiplyScalar(1.6); } };
  /* 칼자국 */
  const arcG = (() => { const q = new T.RingGeometry(4, 9.5, 64, 10, 0, 3), p = q.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = (Math.hypot(x, y) - 4) / 5.5, a = Math.atan2(y, x) / 3; const f = Math.pow(u, 3) * Math.pow(Math.max(0, a), 1.3) * Math.min(1, (1 - a) * 7) * Math.min(1, (1 - u) * 9) * 2.2; c.push(f, f, f); } q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return q; })();
  const arcs = [...Array(4)].map(() => { const e = new T.Mesh(arcG, new T.MeshBasicMaterial({ ...ADD, vertexColors: true, side: 2 })); e.visible = false; e.l = 0; S.add(e); return e; }); let ai = 0;
  const arc = (p, rx, ry, rz, s, c, l = .28) => { const e = arcs[ai++ % arcs.length]; e.position.copy(p); e.rotation.set(rx, ry, rz, 'YXZ'); e.rz = rz; e.s = s; e.l = e.L = l; e.material.color.set(c).multiplyScalar(1.1); e.visible = true; };

  function step(dt, t) {
    let i = 0; for (const q of P) {
      if (q.l > 0) { q.l -= dt; if (!q.fix) { const k = Math.exp(-q.drag * dt); q.vx *= k; q.vy = q.vy * k - q.g * dt; q.vz *= k; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.floor && q.y < .06 && q.vy < 0) { q.y = .06; q.vy *= -.45; q.vx *= .7; q.vz *= .7; } }
        const u = Math.max(0, q.l / q.L), e = 1 - u * u * u; A.iP.setXYZ(i, q.x, q.y, q.z); A.iV.setXYZ(i, q.vx, q.vy, q.vz); A.iD.setXYZW(i, q.grow ? q.s + (q.grow - q.s) * e : q.s, q.st, q.t, q.st ? 0 : q.rot + e * .7); A.iC.setW(i, q.l <= 0 ? 0 : q.a * (q.t === SMOKE ? u * Math.min(1, (1 - u) * 6) : q.t === GLOW ? u * u : Math.min(1, u * 1.8))); }
      i++; }
    for (const n in A) A[n].needsUpdate = true;
    for (const e of rings) if (e.visible) { e.l -= dt; const u = 1 - e.l / e.L; e.scale.set(1 + e.r * (1 - (1 - u) ** 3), 1, 1 + e.r * (1 - (1 - u) ** 3)); e.material.opacity = Math.max(0, 1 - u); if (e.l <= 0) e.visible = false; }
    for (const e of cracks) if (e.visible) { e.l -= dt; e.a.material.opacity = Math.min(1, e.l) * .9; e.b.material.opacity = Math.max(0, (e.l - 5.2) / 1.8); if (e.l <= 0) e.visible = false; }
    for (const e of arcs) if (e.visible) { e.l -= dt; const u = 1 - e.l / e.L; e.rotation.z = e.rz - u * .9; e.scale.setScalar(e.s * (.9 + u * .35)); e.material.opacity = Math.max(0, 1 - u * u); if (e.l <= 0) e.visible = false; }
    for (let j = 0; j < DN; j++) { const d = D[j]; if (d.l > 0) { d.l -= dt; d.v.y -= 34 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < d.s.y * .4) { d.p.y = d.s.y * .4; if (d.v.y < -3) d.v.y *= -.38; else d.v.y = 0; d.v.x *= .72; d.v.z *= .72; d.w.multiplyScalar(.6); } d.r.x += d.w.x * dt; d.r.y += d.w.y * dt; d.r.z += d.w.z * dt; const k = Math.min(1, Math.max(0, d.l) * 2.5); M.compose(d.p, QQ.setFromEuler(d.r), sv.copy(d.s).multiplyScalar(k || 1e-4)); } else M.makeScale(0, 0, 0); dm.setMatrixAt(j, M); } dm.instanceMatrix.needsUpdate = true;
    for (let j = 0; j < IN; j++) { const d = I[j]; if (d.l > 0) { d.l -= dt; const k = Math.min(1, (d.L - d.l) * 12) * Math.min(1, Math.max(0, d.l) * 4); M.compose(d.p, QQ.setFromEuler(d.r), sv.set(d.w, Math.max(1e-4, d.h * k), d.w)); } else M.makeScale(0, 0, 0); im.setMatrixAt(j, M); } im.instanceMatrix.needsUpdate = true;
    for (const q of [b1, b2]) q.material.uniforms.t.value = t;
  }
  const sv = V();
  return { rock: dm.material, add, sparks, smoke, fire, star, ring, zap, boom, wave, crack, rubble, spike, beam, arc, step };
}

/* 로봇 한 대를 통째로 다시 그리는 껍데기: 잔상과 기운에 쓴다 */
export function shell(b, S, count = 6) {
  const pos = [], nor = [], id = [], n = b.L.length; b.g.updateMatrixWorld(true); const m = new T.Matrix4, nm = new T.Matrix3, v = V();
  b.L.forEach((e, k) => { const inv = e.o.matrixWorld.clone().invert(); e.o.traverse(o => { if (!o.isMesh) return; m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m); const p = o.geometry.attributes.position, q = o.geometry.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); id.push(k); } }); });
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('id', new T.Float32BufferAttribute(id, 1));
  const mk = aura => { const u = { M: { value: b.L.map(() => new T.Matrix4) }, c: { value: new T.Color }, a: { value: 0 }, w: { value: 0 }, t: { value: 0 } };
    const e = new T.Mesh(g, new T.ShaderMaterial({ ...ADD, side: aura ? T.BackSide : T.FrontSide, uniforms: u, vertexShader: `attribute float id;uniform mat4 M[${n}];uniform float w,t;varying float f;varying vec3 p;${NOISE}void main(){mat4 m=M[int(id+.5)];vec4 q=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);float k=ns(q.xy*1.1+vec2(q.z,-t*7.));q.xyz+=n*w*(.35+k)+vec3(0.,w*k*k*1.8*max(0.,n.y+.4),0.);p=q.xyz;vec4 v=viewMatrix*q;vec3 e=normalize(mat3(viewMatrix)*n);f=1.-abs(dot(e,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}`,
      fragmentShader: aura ? `uniform vec3 c;uniform float a,t;varying float f;varying vec3 p;${NOISE}void main(){float n=ns(p.xy*1.7+vec2(0.,-t*9.));gl_FragColor=vec4(c*(.35+n*1.3)*(1.-f*.65)*a,1.);}` : `uniform vec3 c;uniform float a;varying float f;void main(){gl_FragColor=vec4(c*(.1+pow(f,1.6)*1.3)*a,1.);}` })); e.frustumCulled = false; e.visible = false; e.renderOrder = aura ? 8 : 9; S.add(e); return e; };
  const grab = e => b.L.forEach((q, k) => { q.o.visible ? e.material.uniforms.M.value[k].copy(q.o.matrixWorld) : e.material.uniforms.M.value[k].makeScale(0, 0, 0); });
  // 그림자는 조각마다가 아니라 한 덩어리로 드리운다(그리는 횟수가 절반으로 준다)
  const su = { M: { value: b.L.map(() => new T.Matrix4) } }, sh = new T.Mesh(g, new T.ShaderMaterial({ colorWrite: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' }));
  sh.customDepthMaterial = new T.ShaderMaterial({ uniforms: su, vertexShader: `attribute float id;uniform mat4 M[${n}];void main(){gl_Position=projectionMatrix*viewMatrix*M[int(id+.5)]*vec4(position,1.);}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }); sh.material.uniforms = su; sh.castShadow = true; sh.frustumCulled = false; S.add(sh); for (const e of b.L) e.o.traverse(o => { o.castShadow = false; });
  const pool = [...Array(count)].map(() => mk(0)), au = mk(1); let i = 0, gap = 0; const o = { on: false, aura: 0, color: '#4ac8ff',
    ghost(l = .32) { const e = pool[i++ % count]; b.g.updateMatrixWorld(true); grab(e); e.l = e.L = l; e.visible = true; e.material.uniforms.c.value.set(o.color); },
    shade() { b.g.updateMatrixWorld(true); grab(sh); },
    step(dt, t) { if (o.on) { gap -= dt; if (gap <= 0) { o.ghost(); gap = .05; } } else gap = 0; for (const e of pool) if (e.visible) { e.l -= dt; e.material.uniforms.a.value = Math.max(0, e.l / e.L) * .26; if (e.l <= 0) e.visible = false; }
      au.visible = o.aura > .02; if (au.visible) { grab(au); const u = au.material.uniforms; u.c.value.set(o.color); u.a.value = Math.min(.5, o.aura * .3); u.w.value = .06 + o.aura * .3; u.t.value = t; } },
    dispose() { g.dispose(); sh.customDepthMaterial.dispose(); for (const e of [...pool, au, sh]) { e.removeFromParent(); e.material.dispose(); } } };
  return o;
}

/* 화면 후처리: 빛 번짐, 방사 흐림, 집중선, 색 어긋남, 번쩍임 */
export function makePost(R3, S, C) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), cp = new EffectComposer(R3, rt); cp.addPass(new RenderPass(S, C));
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .26, .45, 1); cp.addPass(bloom);
  const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, blur: { value: 0 }, lines: { value: 0 }, flash: { value: 0 }, dark: { value: 0 }, fc: { value: new T.Color('#fff') }, lc: { value: new T.Color('#fff') }, ctr: { value: new T.Vector2(.5, .5) }, t: { value: 0 }, asp: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float blur,lines,flash,dark,t,asp;uniform vec3 fc,lc;uniform vec2 ctr;varying vec2 u;${NOISE}
      vec3 aces(vec3 v){v*=1.05/.6;v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      void main(){vec2 d=u-ctr;float r=length(d*vec2(asp,1.));vec3 c;if(blur>.004){c=vec3(0.);float j=h21(u*913.+t);for(int i=0;i<9;i++){float k=(float(i)+j)/9.;vec2 p=u-d*blur*k;c+=vec3(texture2D(tDiffuse,p-d*blur*.22).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p+d*blur*.22).b);}c/=9.;}else c=texture2D(tDiffuse,u).rgb;
      c*=1.-dark;c=aces(c);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.16);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
      if(lines>.01){float a=atan(d.y*1.,d.x*asp)/6.2832,f=floor(t*22.);float n=ns(vec2(a*170.+f*17.,f))*ns(vec2(a*60.-f*9.,f*3.));float w=smoothstep(.34,.62,n+ (r-.55)*.35)*smoothstep(.24,.75,r);c=mix(c,lc,w*lines);}
      c*=1.-smoothstep(.55,1.25,r)*.45;c=mix(c,fc,flash);gl_FragColor=vec4(c,1.);}` }); cp.addPass(fin);
  return { cp, bloom, u: fin.uniforms, size(w, h, dpr) { cp.setPixelRatio(dpr); cp.setSize(w, h); bloom.setSize(w * dpr / 2, h * dpr / 2); fin.uniforms.asp.value = w / h; }, render(dt) { cp.render(dt); } };
}
