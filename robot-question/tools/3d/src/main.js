import * as T from './three.js';import {D,mats,use,LV} from './kit.js';import {rig,frame} from './robot.js';import {car} from './car.js';import {dino,dinoRig} from './dino.js';import {tiger,tigerRig} from './tiger.js';import {truck} from './truck.js';import {rocket} from './rocket.js';
const KIND={car:[car],dino:[dino,dinoRig],tiger:[tiger,tigerRig],truck:[truck],rocket:[rocket]},Y0={car:1.3,dino:4,tiger:3.5,truck:2.2,rocket:5};
export {T,D};
const TR=p=>{const[x=0,y=0,z=0,a=0,b=0,c=0,s=1]=p;return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a*D,b*D,c*D)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s))};
export function build(kind){const g=new T.Group(),J=rig(),mt=mats(LV[kind][0]);use(mt);g.add(J.root);const A=KIND[kind][1]?.()||{root:new T.Object3D()};g.add(A.root);
 const L=[...KIND[kind][0](),...frame(kind)];for(const e of L){e.lb=TR(e.p);e.aj=e.aj||'root';e.la=TR(e.a||[0,Y0[kind],0,90,0,0,.02]);e.hide=!e.a;e.o.matrixAutoUpdate=false;g.add(e.o)}
 return{g,J,A,L,mt,kind}}
const a=new T.Vector3,b=new T.Vector3,qa=new T.Quaternion,qb=new T.Quaternion,sa=new T.Vector3,sb=new T.Vector3,m=new T.Matrix4,ma=new T.Matrix4,inv=new T.Matrix4;
export const ease=x=>x<0?0:x>1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
// k: 0 자동차, 1 로봇
export function place(r,k){r.g.updateMatrixWorld(true);inv.copy(r.g.matrixWorld).invert();for(const e of r.L){const t=ease((k-e.t[0])/(e.t[1]-e.t[0]));m.multiplyMatrices(inv,r.J[e.j].matrixWorld).multiply(e.lb);m.decompose(b,qb,sb);if(t>=1){e.o.matrix.copy(m)}else{ma.multiplyMatrices(inv,r.A[e.aj].matrixWorld).multiply(e.la).decompose(a,qa,sa);a.lerp(b,t);if(!e.flat)a.y+=Math.sin(t*Math.PI)*.9;a.z+=Math.sin(t*Math.PI)*(e.hide?.3:0);qa.slerp(qb,t);sa.lerp(sb,t);e.o.matrix.compose(a,qa,sa)}e.o.visible=!(e.hide&&t<=0)&&!(e.gone&&t>=1);e.o.matrixWorldNeedsUpdate=true}}
export const POSE={stand:{shL:[0,0,14],shR:[0,0,-14],elL:[-16,0,-6],elR:[-16,0,6],thL:[-3,0,9],thR:[-3,0,-9],knL:[5,0,-3],knR:[5,0,3],anL:[-2,0,-6],anR:[-2,0,6],head:[2,0,0]},
 hero:{hip:[0,-8,0],chest:[0,14,0],head:[0,-10,0],shL:[-28,0,30],shR:[14,0,-26],elL:[-62,0,-10],elR:[-34,0,8],thL:[-12,0,13],thR:[6,-10,-14],knL:[14,0,-4],knR:[10,0,4],anL:[-2,0,-9],anR:[-14,0,10]}};
export function pose(r,p,k=1){for(const n in r.J){if(n==='root')continue;const v=p[n]||[0,0,0];r.J[n].rotation.set(v[0]*D*k,v[1]*D*k,v[2]*D*k)}}
export function stage(cv,w,h,dpr){const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(dpr);R.setSize(w,h,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.2;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const S=new T.Scene();
 // 반사용 스튜디오: 큰 조명판 여러 장
 const E=new T.Scene();E.background=new T.Color('#0b1230');const pn=(c,i,w,h,x,y,z)=>{const q=new T.PlaneGeometry(w,h,1,4),cl=[];for(let y=0;y<5;y++)for(let x=0;x<2;x++){const f=[1,.8,.5,.22,.06][y];cl.push(f,f,f)}q.setAttribute('color',new T.Float32BufferAttribute(cl,3));const p=new T.Mesh(q,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i*1.5),side:2,vertexColors:true}));p.position.set(x,y,z);p.lookAt(0,0,0);E.add(p)};
 pn('#ffffff',7,9,5,0,12,3);pn('#ffffff',5,3,12,-11,3,6);pn('#bcd4ff',4,2.5,12,11,3,5);pn('#5b8cff',4,8,6,8,2,-11);pn('#ff7ad0',2.5,6,5,-9,1,-10);pn('#8fa4d8',.7,26,26,0,-9,0);pn('#ffffff',2,10,1,0,2,13);
 const env=()=>{S.environment=new T.PMREMGenerator(R).fromScene(E,.02).texture};env();
 const L=new T.DirectionalLight('#fff4e2',2.6);L.position.set(-5,13,9);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-9,right:9,top:12,bottom:-5,near:1,far:40});L.shadow.bias=-.0006;L.shadow.normalBias=.03;S.add(L);
 const B=new T.DirectionalLight('#6aa0ff',3);B.position.set(7,7,-9);S.add(B);const B2=new T.DirectionalLight('#ff6ac8',1.6);B2.position.set(-9,4,-7);S.add(B2);
 const C=new T.PerspectiveCamera(30,w/h,.1,200);return{R,S,C,L,env}}
export const A_POSE={neck:[-8,0,0],head:[14,0,0],jaw:[24,0,0],t1:[6,7,0],t2:[3,10,0],t3:[-5,12,0],t4:[-8,12,0],thL:[-14,0,0],thR:[12,0,0],knL:[4,0,0],knR:[-2,0,0],anL:[10,0,0],anR:[-10,0,0]};
