import * as T from './three.js';import {RoundedBoxGeometry,mergeGeometries} from './three.js';
export const D=Math.PI/180;

let tex;function panel(){if(tex)return tex;const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');let seed=7;const R=()=>(seed=seed*16807%2147483647)/2147483647;
 g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let i=0;i<60;i++){g.fillStyle=`rgba(${R()>.5?'20,30,60':'255,255,255'},${.03+R()*.05})`;g.fillRect(R()*n,R()*n,60+R()*220,40+R()*160)}
 const X=[0],Y=[0];while(X.at(-1)<n-190)X.push(X.at(-1)+150+R()*120);while(Y.at(-1)<n-190)Y.push(Y.at(-1)+140+R()*130);
 const ln=(x,y,u,v)=>{g.lineWidth=5;g.strokeStyle='rgba(8,10,24,.62)';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(x+3.5,y+3.5);g.lineTo(u+3.5,v+3.5);g.stroke()};
 X.forEach((x,i)=>Y.forEach((y,j)=>{const w=(X[i+1]??n)-x,h=(Y[j+1]??n)-y,k=R();if(k<.62)ln(x,y,x+w,y);if(k>.3)ln(x,y,x,y+h);if(k>.82){ln(x+w*.3,y,x+w*.55,y+h*.35);ln(x+w*.55,y+h*.35,x+w,y+h*.35)}
  if(k>.45)for(const[p,q]of[[16,16],[w-16,16],[16,h-16]]){g.fillStyle='rgba(8,10,24,.6)';g.beginPath();g.arc(x+p,y+q,5.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(x+p-1.5,y+q-1.5,2.2,0,7);g.fill()}
  if(k<.16){for(let q=0;q<4;q++){g.fillStyle='rgba(8,10,24,.65)';g.fillRect(x+w*.3,y+h*.3+q*15,w*.36,7)}}}));
 tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
const paint=(c,o={})=>new T.MeshPhysicalMaterial({color:c,metalness:.42,roughness:.3,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.25,map:panel(),...o});
const metal=(c,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r,envMapIntensity:1.5,...o});
// 단계마다 색이 다른 로봇: [몸, 받침, 강조, 빛, 금속]. 첫 줄이 1단계
const pal=l=>l.map(([main,sub,trim,glow,gold='#ffb924'])=>({main,sub,trim,glow,gold}));
export const LV={
 car:pal([['#e00d1c','#0f45cc','#f4f7ff','#0a8cff'],['#0b57e6','#12204f','#ffd21a','#ffb300'],['#6a1fd8','#1c1440','#3fe8b0','#10e0a0'],['#1b2029','#4a0c10','#ff3d1a','#ff2a10','#c9d3e2'],['#e8a200','#7a1010','#fff3d0','#ff3010','#ffd860'],['#f4f7ff','#c01020','#0b57e6','#12c8ff'],['#0aa890','#10253a','#ff8a14','#ffd21a'],['#ff5a10','#2a1450','#ffe04a','#20f0ff','#ffd860']]),
 dino:pal([['#0ea043','#28304a','#ff7a12','#ffb300','#ffc22e'],['#d93414','#3a1512','#ffc81a','#ffc400'],['#0a9cc6','#0c3350','#ff5aa8','#ff3a9a','#d8ecff'],['#4a1f96','#1a1236','#8dff2a','#70ff10','#c9b6ff'],['#e8a200','#12502c','#f4f7ff','#10ff70','#ffd860'],['#f07a10','#1c2f66','#e8fff0','#20e0ff'],['#e6eefa','#1a5a48','#ff3a5a','#30ffa0','#b8d4f0'],['#1a2030','#0c4a30','#30ff70','#20ff60','#c9d3e2']]),
 tiger:pal([['#ff8412','#1e2a4c','#fff4e2','#12b8ff'],['#e6eefa','#2a4a80','#cfe0ff','#1a90ff','#b8d4f0'],['#f04a90','#3a1040','#ffe0ee','#ffd21a'],['#10a898','#0c2c38','#e0fff4','#50ffb0'],['#e8a200','#2a1a08','#fff3d0','#ff5a10','#ffd860'],['#1b57e0','#101c44','#ffd21a','#ff8a10'],['#d01828','#24101c','#ffe0a0','#ffb300'],['#1a1c28','#4a2090','#c060ff','#d040ff','#c9d3e2']]),
 truck:pal([['#1460e0','#14285c','#ffd21a','#12c8ff'],['#e01420','#40100f','#fff','#ffb300'],['#0e9a4a','#0c3a24','#ffe04a','#a0ff20'],['#ff7a10','#22293a','#fff','#12b8ff'],['#6420c8','#1c1440','#3fe8b0','#10e0a0'],['#ee4a90','#4a1238','#fff0a0','#ffd21a'],['#1c222c','#0c4a5a','#20d8ff','#10d0ff','#c9d3e2'],['#e8a200','#7a1010','#fff3d0','#ff3010','#ffd860'],['#f4f7ff','#1460e0','#ff5a10','#12a8ff'],['#0aa890','#10253a','#ffd21a','#ff8a10'],['#8a1020','#1a1420','#ffb924','#ff6a10'],['#5aa0f0','#1c2f66','#ffffff','#20f0ff','#d8ecff'],['#7ab010','#24300c','#1a1c20','#e0ff20'],['#16183a','#5a10a0','#ff4ac0','#40e0ff','#ffd860']]),
 rocket:pal([['#f2f5fb','#1c2f66','#e8202a','#12a8ff'],['#0a94c4','#0c3350','#ffd21a','#ffc400'],['#e01420','#3a1020','#ffffff','#ffb300'],['#5a24b4','#1a1236','#8dff2a','#70ff10','#c9b6ff'],['#0e9a4a','#0c3a24','#ff8a14','#ffd21a'],['#ff7a10','#12306a','#fff','#12b8ff'],['#1c222c','#3a1040','#ff3ac0','#ff2ab8','#c9d3e2'],['#e8a200','#123a80','#fff3d0','#1a90ff','#ffd860'],['#1460e0','#101c44','#ff8a14','#ffb300'],['#ee4a90','#3a1450','#fff0a0','#40e0ff'],['#10a898','#14284a','#ffd21a','#ff5a20','#ffd860']])};
export const mats=p=>({main:paint(p.main),sub:paint(p.sub),trim:paint(p.trim,{metalness:.12}),gold:metal(p.gold,.2),chrome:metal('#eef3fb',.17),steel:metal('#8290a8',.36,{map:panel()}),dark:metal('#2a3040',.42,{map:panel()}),
 tyre:new T.MeshStandardMaterial({color:'#101115',roughness:.8}),glass:new T.MeshPhysicalMaterial({color:'#0b3a78',metalness:.7,roughness:.05,clearcoat:1,envMapIntensity:2.2}),
 glow:new T.MeshStandardMaterial({color:'#000',emissive:p.glow,emissiveIntensity:1.9}),lamp:new T.MeshStandardMaterial({color:'#889',emissive:'#fff0c0',emissiveIntensity:1.15}),tail:new T.MeshStandardMaterial({color:'#300',emissive:'#ff1420',emissiveIntensity:1.5}),bone:paint('#fff3d6',{metalness:0,roughness:.25,map:null}),stripe:paint('#12141c',{metalness:.3,map:null}),mouth:paint('#a01030',{map:null})});
export let M={};export const use=m=>{M=m};
// 배치: [x,y,z, rx,ry,rz(도), s]
export const at=(g,p=[])=>{const[x=0,y=0,z=0,a=0,b=0,c=0,s=1]=p;g=g.index?g.toNonIndexed():g;const q=new T.Quaternion().setFromEuler(new T.Euler(a*D,b*D,c*D));const S=Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s);g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),q,S));if(g.index===null&&S.x*S.y*S.z<0){flip(g)}return g};
const flip=g=>{for(const k in g.attributes){const a=g.attributes[k],n=a.itemSize,r=a.array;for(let i=0;i<a.count;i+=3)for(let j=0;j<n;j++){const u=(i+1)*n+j,v=(i+2)*n+j,t=r[u];r[u]=r[v];r[v]=t}}};
// 모서리를 둥글린 상자. tx,tz: 윗면 비율, sz: 윗면 앞뒤 밀기
export const box=(w,h,d,o={})=>{const g=new RoundedBoxGeometry(w,h,d,2,Math.min(o.r??.07,w/2.1,h/2.1,d/2.1)),p=g.attributes.position;const tx=o.tx??1,tz=o.tz??1,sz=o.sz??0,sx=o.sx??0;if(tx!==1||tz!==1||sz||sx){for(let i=0;i<p.count;i++){const k=(p.getY(i)/h+.5);p.setX(i,p.getX(i)*(1+(tx-1)*k)+sx*k);p.setZ(i,p.getZ(i)*(1+(tz-1)*k)+sz*k)}g.computeVertexNormals();const n=g.toNonIndexed();n.computeVertexNormals();return n}return g};
// 다각형 판: 점은 [x,y], 두께 d, 모서리 깎기 b
export const plate=(pts,d,b=.06,hole)=>{const s=pts instanceof T.Shape?pts:new T.Shape(pts.map(p=>new T.Vector2(...p)));if(hole)s.holes.push(new T.Path(hole.map(p=>new T.Vector2(...p))));const g=new T.ExtrudeGeometry(s,{depth:Math.max(d-2*b,.01),bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:14});g.translate(0,0,-Math.max(d-2*b,.01)/2);return g};
export const side=(pts,w,b=.07)=>plate(pts,w,b).rotateY(-Math.PI/2); // 점은 [z,y], 폭 w (x축)
export const cyl=(r,h,o={})=>new T.CylinderGeometry(o.t??r,r,h,o.n??24,1).rotateX((o.x??0)*D).rotateZ((o.z??0)*D);
export const cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n);
export const ball=(r,n=20)=>new T.SphereGeometry(r,n,Math.ceil(n*.7));
export const ring=(r,t,o={})=>new T.TorusGeometry(r,t,10,28).rotateY((o.y??0)*D);
// 납작한 면에도 빛이 흐르게 법선을 살짝 부풀리고, 면 방향에 맞춰 무늬 좌표를 만든다
function soft(g){g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3()),z=g.boundingBox.getSize(new T.Vector3()),p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),v=new T.Vector3;for(let i=0;i<p.count;i++){const f=i-i%3,ax=[n.getX(f),n.getY(f),n.getZ(f)].map(Math.abs),k=ax[0]>ax[1]&&ax[0]>ax[2]?0:ax[1]>ax[2]?1:2,q=[p.getX(i),p.getY(i),p.getZ(i)];uv[i*2]=(k===0?q[2]:q[0])/3.4+.13;uv[i*2+1]=(k===1?q[2]:q[1])/3.4+.37;
 v.set(n.getX(i)+.34*(q[0]-c.x)/(z.x+.3),n.getY(i)+.34*(q[1]-c.y)/(z.y+.3),n.getZ(i)+.34*(q[2]-c.z)/(z.z+.3)).normalize();n.setXYZ(i,v.x,v.y,v.z)}g.setAttribute('uv',new T.BufferAttribute(uv,2))}
// 조각: {재질:[도형...]} 을 재질별로 합친다
export function piece(def){const g=new T.Group();for(const[m,list]of Object.entries(def)){const ok=list.flat(9).filter(Boolean).map(q=>{q=q.index?q.toNonIndexed():q;soft(q);for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);q.clearGroups?.();return q});if(!ok.length)continue;const me=new T.Mesh(mergeGeometries(ok),M[m]);me.castShadow=m!=='glow'&&m!=='lamp';me.receiveShadow=true;g.add(me)}return g}
export const mir=f=>[f(1),f(-1)];
export function wheel(r=.8,w=.62){const rim=[],t=[];for(let i=0;i<5;i++){rim.push(at(box(.17,r*.62,.16,{tx:.7}),[0,0,0]).translate(0,r*.33,0).rotateZ(i*72*D).translate(0,0,w*.42))}for(let i=0;i<22;i++)t.push(at(box(.13,.09,w*.96,{r:.02}),[0,r,0]).rotateZ(i*360/22*D));
 const g=piece({tyre:[cyl(r,w,{x:90,n:36}),ring(r*.9,.1).translate(0,0,w*.42),t],chrome:[ring(r*.66,.07).translate(0,0,w*.5),rim,cyl(.15,.2,{x:90}).translate(0,0,w*.5)],dark:[cyl(r*.64,.06,{x:90}).translate(0,0,w*.46)],main:[ring(r*.74,.03).translate(0,0,w*.52)]});return g} // 바깥면 +z

export const squeeze=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const[x,y,z]=f(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g};

export const rigger=()=>{const J={root:new T.Object3D()};return[J,(n,p,x,y,z)=>{const o=new T.Object3D();o.position.set(x,y,z);J[p].add(o);J[n]=o}]};
export const pauldron=(s,k=1)=>{const g=piece({main:[at(plate([[-1.0,-.15],[-.75,.5],[.1,.72],[.85,.42],[1.05,-.2]],1.7,.13),[0,.15,0,0,0,0,[s,1,1]])],sub:[at(plate([[-.7,.45],[.1,.68],[.85,.4],[1.3,1.05],[.2,1.12]],1.1,.08),[0,.12,0,0,0,0,[s,1,1]])],gold:[at(plate([[-.72,.5],[.1,.74],[.9,.42],[1.0,.6],[.1,.94],[-.78,.68]],1.84,.05),[0,.1,0,0,0,0,[s,1,1]])],glow:[mir(q=>at(box(.5,.12,.1),[s*.1,.32,q*.86,0,0,s*8]))]});if(k!==1)for(const m of g.children)m.geometry.scale(k,k,k);return g};

// 이미 만든 로봇의 색만 바꾼다
export const tint=(mt,p,shine)=>{for(const k of['main','sub','trim','gold'])mt[k].color.set(p[k]||'#ffb924');for(const k of['main','sub','trim']){const m=mt[k];m.metalness=shine?.72:k==='trim'?.12:.42;m.roughness=shine?.2:.3;m.envMapIntensity=shine?2.3:1.25}mt.glow.emissive.set(p.glow)};
