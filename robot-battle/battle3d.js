/* three.js (MIT License, Copyright 2010-2025 three.js authors, threejs.org) + 변신 로봇 보스전. 고치려면 tools/3d */
(()=>{var Ux=Object.defineProperty;var Fx=(i,t)=>{for(var e in t)Ux(i,e,{get:t[e],enumerable:!0})};var De={};Fx(De,{ACESFilmicToneMapping:()=>$a,AddEquation:()=>Gs,AddOperation:()=>Tp,AdditiveAnimationBlendMode:()=>Sf,AdditiveBlending:()=>ks,AgXToneMapping:()=>df,AlphaFormat:()=>yf,AlwaysCompare:()=>Tf,AlwaysDepth:()=>Vo,AlwaysStencilFunc:()=>Up,AmbientLight:()=>Ol,AnimationAction:()=>ql,AnimationClip:()=>Os,AnimationLoader:()=>xu,AnimationMixer:()=>Iu,AnimationObjectGroup:()=>Cu,AnimationUtils:()=>gu,ArcCurve:()=>cl,ArrayCamera:()=>Hl,ArrowHelper:()=>Qu,AttachedBindMode:()=>Kh,Audio:()=>Wl,AudioAnalyser:()=>Ru,AudioContext:()=>Ya,AudioListener:()=>Au,AudioLoader:()=>wu,AxesHelper:()=>ju,BackSide:()=>bn,BasicDepthPacking:()=>Dp,BasicShadowMap:()=>ig,BatchedMesh:()=>nl,BezierInterpolant:()=>Ll,Bone:()=>Aa,BooleanKeyframeTrack:()=>Vi,Box2:()=>Yl,Box3:()=>pn,Box3Helper:()=>$u,BoxGeometry:()=>zi,BoxHelper:()=>Ju,BufferAttribute:()=>Pe,BufferGeometry:()=>he,BufferGeometryLoader:()=>Vl,ByteType:()=>gf,Cache:()=>_i,Camera:()=>Ir,CameraHelper:()=>Zu,CanvasTexture:()=>Ds,CapsuleGeometry:()=>al,CatmullRomCurve3:()=>hl,CineonToneMapping:()=>uf,CircleGeometry:()=>ol,ClampToEdgeWrapping:()=>Fn,Clock:()=>Fu,Color:()=>St,ColorKeyframeTrack:()=>Va,ColorManagement:()=>Te,Compatibility:()=>Gg,CompressedArrayTexture:()=>fu,CompressedCubeTexture:()=>du,CompressedTexture:()=>Mr,CompressedTextureLoader:()=>_u,ConeGeometry:()=>Ns,ConstantAlphaFactor:()=>Sp,ConstantColorFactor:()=>yp,Controls:()=>ef,CubeCamera:()=>Lr,CubeDepthTexture:()=>Ca,CubeReflectionMapping:()=>li,CubeRefractionMapping:()=>Xi,CubeTexture:()=>Ls,CubeTextureLoader:()=>vu,CubicBezierCurve:()=>Pa,CubicBezierCurve3:()=>ul,CubicInterpolant:()=>Il,CullFaceBack:()=>rf,CullFaceFront:()=>ap,CullFaceFrontBack:()=>ng,CullFaceNone:()=>rp,Curve:()=>qn,CurvePath:()=>dl,CustomBlending:()=>Zl,CustomToneMapping:()=>ff,CylinderGeometry:()=>ai,Cylindrical:()=>Bu,Data3DTexture:()=>mr,DataArrayTexture:()=>pr,DataTexture:()=>On,DataTextureLoader:()=>yu,DataUtils:()=>nf,DecrementStencilOp:()=>vg,DecrementWrapStencilOp:()=>Mg,DefaultLoadingManager:()=>Zp,DepthFormat:()=>vi,DepthStencilFormat:()=>Ei,DepthTexture:()=>Bi,DetachedBindMode:()=>Ap,DirectionalLight:()=>fs,DirectionalLightHelper:()=>Yu,DiscreteInterpolant:()=>Pl,DodecahedronGeometry:()=>Sr,DoubleSide:()=>Ti,DstAlphaFactor:()=>mp,DstColorFactor:()=>xp,DynamicCopyUsage:()=>Ug,DynamicDrawUsage:()=>Af,DynamicReadUsage:()=>Lg,EdgesGeometry:()=>ll,EllipseCurve:()=>br,EqualCompare:()=>Bp,EqualDepth:()=>Wo,EqualStencilFunc:()=>Tg,EquirectangularReflectionMapping:()=>Fr,EquirectangularRefractionMapping:()=>Or,Euler:()=>hn,EventDispatcher:()=>Xn,ExternalTexture:()=>Ia,ExtrudeGeometry:()=>Tr,FileLoader:()=>oi,Float16BufferAttribute:()=>ou,Float32BufferAttribute:()=>Dt,FloatType:()=>mn,Fog:()=>Ko,FogExp2:()=>$o,FramebufferTexture:()=>uu,FrontSide:()=>wi,Frustum:()=>Oi,FrustumArray:()=>Ea,GLBufferAttribute:()=>Nu,GLSL1:()=>Og,GLSL3:()=>Ef,GreaterCompare:()=>zp,GreaterDepth:()=>qo,GreaterEqualCompare:()=>wf,GreaterEqualDepth:()=>Xo,GreaterEqualStencilFunc:()=>Cg,GreaterStencilFunc:()=>Eg,GridHelper:()=>Xu,Group:()=>Mn,HTMLTexture:()=>pu,HalfFloatType:()=>fn,HemisphereLight:()=>Nl,HemisphereLightHelper:()=>Wu,IcosahedronGeometry:()=>xl,ImageBitmapLoader:()=>bu,ImageLoader:()=>Bs,ImageUtils:()=>Jo,IncrementStencilOp:()=>_g,IncrementWrapStencilOp:()=>yg,InstancedBufferAttribute:()=>ri,InstancedBufferGeometry:()=>Pr,InstancedInterleavedBuffer:()=>Gl,InstancedMesh:()=>yr,Int16BufferAttribute:()=>ru,Int32BufferAttribute:()=>au,Int8BufferAttribute:()=>nu,IntType:()=>Ql,InterleavedBuffer:()=>Ps,InterleavedBufferAttribute:()=>os,Interpolant:()=>hs,InterpolateBezier:()=>Qh,InterpolateDiscrete:()=>_a,InterpolateLinear:()=>Zo,InterpolateSmooth:()=>Fo,InterpolationSamplingMode:()=>kg,InterpolationSamplingType:()=>zg,InvertStencilOp:()=>Sg,KeepStencilOp:()=>Oo,KeyframeTrack:()=>zn,LOD:()=>jo,LatheGeometry:()=>Mi,Layers:()=>gr,LessCompare:()=>Op,LessDepth:()=>Ho,LessEqualCompare:()=>bf,LessEqualDepth:()=>fr,LessEqualStencilFunc:()=>Ag,LessStencilFunc:()=>wg,Light:()=>bi,LightProbe:()=>zl,LightShadow:()=>Cr,Line:()=>yi,Line3:()=>ku,LineBasicMaterial:()=>Sn,LineCurve:()=>La,LineCurve3:()=>fl,LineDashedMaterial:()=>Cl,LineLoop:()=>il,LineSegments:()=>Qn,LinearFilter:()=>$e,LinearInterpolant:()=>Ga,LinearMipMapLinearFilter:()=>lg,LinearMipMapNearestFilter:()=>og,LinearMipmapLinearFilter:()=>qi,LinearMipmapNearestFilter:()=>mf,LinearSRGBColorSpace:()=>ya,LinearToneMapping:()=>cf,LinearTransfer:()=>Ma,Loader:()=>An,LoaderUtils:()=>qa,LoadingManager:()=>Wa,LoopOnce:()=>Ep,LoopPingPong:()=>Cp,LoopRepeat:()=>Rp,MOUSE:()=>tg,Material:()=>un,MaterialBlending:()=>sg,MaterialLoader:()=>kl,MathUtils:()=>Xp,Matrix2:()=>zu,Matrix3:()=>ce,Matrix4:()=>te,MaxEquation:()=>up,Mesh:()=>Ae,MeshBasicMaterial:()=>gn,MeshDepthMaterial:()=>za,MeshDistanceMaterial:()=>ka,MeshLambertMaterial:()=>El,MeshMatcapMaterial:()=>Rl,MeshNormalMaterial:()=>Al,MeshPhongMaterial:()=>wl,MeshPhysicalMaterial:()=>Fs,MeshStandardMaterial:()=>Yn,MeshToonMaterial:()=>Tl,MinEquation:()=>hp,MirroredRepeatWrapping:()=>xa,MixOperation:()=>wp,MultiplyBlending:()=>of,MultiplyOperation:()=>Ja,NearestFilter:()=>Xe,NearestMipMapLinearFilter:()=>ag,NearestMipMapNearestFilter:()=>rg,NearestMipmapLinearFilter:()=>Kl,NearestMipmapNearestFilter:()=>Ka,NeutralToneMapping:()=>pf,NeverCompare:()=>Fp,NeverDepth:()=>Go,NeverStencilFunc:()=>bg,NoBlending:()=>Wi,NoColorSpace:()=>Zi,NoNormalPacking:()=>dg,NoToneMapping:()=>Ai,NormalAnimationBlendMode:()=>Nc,NormalBlending:()=>Ur,NormalGAPacking:()=>mg,NormalRGPacking:()=>pg,NotEqualCompare:()=>kp,NotEqualDepth:()=>Yo,NotEqualStencilFunc:()=>Rg,NumberKeyframeTrack:()=>Er,Object3D:()=>Me,ObjectLoader:()=>Su,ObjectSpaceNormalMap:()=>Np,OctahedronGeometry:()=>Oa,OneFactor:()=>Jl,OneMinusConstantAlphaFactor:()=>bp,OneMinusConstantColorFactor:()=>Mp,OneMinusDstAlphaFactor:()=>gp,OneMinusDstColorFactor:()=>_p,OneMinusSrcAlphaFactor:()=>Za,OneMinusSrcColorFactor:()=>pp,OrthographicCamera:()=>us,PCFShadowMap:()=>zs,PCFSoftShadowMap:()=>op,PMREMGenerator:()=>kr,Path:()=>ki,PerspectiveCamera:()=>rn,Plane:()=>ii,PlaneGeometry:()=>Si,PlaneHelper:()=>Ku,PointLight:()=>Fl,PointLightHelper:()=>Hu,Points:()=>sl,PointsMaterial:()=>Ra,PolarGridHelper:()=>qu,PolyhedronGeometry:()=>cs,PositionalAudio:()=>Eu,PropertyBinding:()=>ke,PropertyMixer:()=>Xl,QuadraticBezierCurve:()=>Da,QuadraticBezierCurve3:()=>Na,Quaternion:()=>Ge,QuaternionKeyframeTrack:()=>Rr,QuaternionLinearInterpolant:()=>Dl,R11_EAC_Format:()=>uc,RED_GREEN_RGTC2_Format:()=>so,RED_RGTC1_Format:()=>Pc,REVISION:()=>sp,RG11_EAC_Format:()=>io,RGBADepthPacking:()=>hg,RGBAFormat:()=>Bn,RGBAIntegerFormat:()=>ic,RGBA_ASTC_10x10_Format:()=>Tc,RGBA_ASTC_10x5_Format:()=>Sc,RGBA_ASTC_10x6_Format:()=>bc,RGBA_ASTC_10x8_Format:()=>wc,RGBA_ASTC_12x10_Format:()=>Ac,RGBA_ASTC_12x12_Format:()=>Ec,RGBA_ASTC_4x4_Format:()=>pc,RGBA_ASTC_5x4_Format:()=>mc,RGBA_ASTC_5x5_Format:()=>gc,RGBA_ASTC_6x5_Format:()=>xc,RGBA_ASTC_6x6_Format:()=>_c,RGBA_ASTC_8x5_Format:()=>vc,RGBA_ASTC_8x6_Format:()=>yc,RGBA_ASTC_8x8_Format:()=>Mc,RGBA_BPTC_Format:()=>Rc,RGBA_ETC2_EAC_Format:()=>hc,RGBA_PVRTC_2BPPV1_Format:()=>oc,RGBA_PVRTC_4BPPV1_Format:()=>ac,RGBA_S3TC_DXT1_Format:()=>to,RGBA_S3TC_DXT3_Format:()=>eo,RGBA_S3TC_DXT5_Format:()=>no,RGBDepthPacking:()=>ug,RGBFormat:()=>Mf,RGBIntegerFormat:()=>cg,RGB_BPTC_SIGNED_Format:()=>Cc,RGB_BPTC_UNSIGNED_Format:()=>Ic,RGB_ETC1_Format:()=>lc,RGB_ETC2_Format:()=>cc,RGB_PVRTC_2BPPV1_Format:()=>rc,RGB_PVRTC_4BPPV1_Format:()=>sc,RGB_S3TC_DXT1_Format:()=>ja,RGDepthPacking:()=>fg,RGFormat:()=>ds,RGIntegerFormat:()=>nc,RawShaderMaterial:()=>Ba,Ray:()=>ls,Raycaster:()=>Uu,RectAreaLight:()=>Bl,RedFormat:()=>ec,RedIntegerFormat:()=>Qa,ReinhardToneMapping:()=>hf,RenderObjectRefreshType:()=>Vg,RenderTarget:()=>wa,RenderTarget3D:()=>Pu,RepeatWrapping:()=>As,ReplaceStencilOp:()=>xg,ReverseSubtractEquation:()=>cp,RingGeometry:()=>Us,RoundedBoxGeometry:()=>co,SIGNED_R11_EAC_Format:()=>fc,SIGNED_RED_GREEN_RGTC2_Format:()=>Dc,SIGNED_RED_RGTC1_Format:()=>Lc,SIGNED_RG11_EAC_Format:()=>dc,SRGBColorSpace:()=>wn,SRGBTransfer:()=>Be,Scene:()=>Cs,ShaderChunk:()=>ve,ShaderLib:()=>Ri,ShaderMaterial:()=>Ye,ShadowMaterial:()=>bl,Shape:()=>jn,ShapeGeometry:()=>_l,ShapePath:()=>tf,ShapeUtils:()=>si,ShortType:()=>xf,Skeleton:()=>el,SkeletonHelper:()=>Vu,SkinnedMesh:()=>tl,Source:()=>jh,Sphere:()=>cn,SphereGeometry:()=>Gi,Spherical:()=>Ou,SphericalHarmonics3:()=>Xa,SplineCurve:()=>Ua,SpotLight:()=>Ul,SpotLightHelper:()=>Gu,Sprite:()=>Qo,SpriteMaterial:()=>Ta,SrcAlphaFactor:()=>lf,SrcAlphaSaturateFactor:()=>vp,SrcColorFactor:()=>dp,StaticCopyUsage:()=>Ng,StaticDrawUsage:()=>Uc,StaticReadUsage:()=>Pg,StereoCamera:()=>Tu,StreamCopyUsage:()=>Fg,StreamDrawUsage:()=>Ig,StreamReadUsage:()=>Dg,StringKeyframeTrack:()=>Hi,SubtractEquation:()=>lp,SubtractiveBlending:()=>af,TOUCH:()=>eg,TangentSpaceNormalMap:()=>Yi,TetrahedronGeometry:()=>vl,Texture:()=>nn,TextureLoader:()=>Mu,TextureSource:()=>Kn,TextureUtils:()=>sf,Timer:()=>Dr,TimestampQuery:()=>Bg,TorusGeometry:()=>Ar,TorusKnotGeometry:()=>yl,Triangle:()=>Is,TriangleFanDrawMode:()=>Lp,TriangleStripDrawMode:()=>Pp,TrianglesDrawMode:()=>Ip,TubeGeometry:()=>Ml,UVMapping:()=>$l,Uint16BufferAttribute:()=>_r,Uint32BufferAttribute:()=>vr,Uint8BufferAttribute:()=>iu,Uint8ClampedBufferAttribute:()=>su,Uniform:()=>Lu,UniformsGroup:()=>Du,UniformsLib:()=>zt,UniformsUtils:()=>Hs,UnsignedByteType:()=>kn,UnsignedInt101111Type:()=>vf,UnsignedInt248Type:()=>Vs,UnsignedInt5999Type:()=>_f,UnsignedIntType:()=>ti,UnsignedShort4444Type:()=>jl,UnsignedShort5551Type:()=>tc,UnsignedShortType:()=>Br,VSMShadowMap:()=>Nr,Vector2:()=>tt,Vector3:()=>C,Vector4:()=>Le,VectorKeyframeTrack:()=>Ha,VideoFrameTexture:()=>hu,VideoTexture:()=>rl,WebGL3DRenderTarget:()=>eu,WebGLArrayRenderTarget:()=>tu,WebGLCoordinateSystem:()=>Wn,WebGLCubeRenderTarget:()=>ao,WebGLRenderTarget:()=>Ke,WebGLRenderer:()=>zc,WebGLUtils:()=>O1,WebGPUCoordinateSystem:()=>Es,WebXRController:()=>xr,WireframeGeometry:()=>Sl,WrapAroundEnding:()=>va,ZeroCurvatureEnding:()=>ws,ZeroFactor:()=>fp,ZeroSlopeEnding:()=>Ts,ZeroStencilOp:()=>gg,createCanvasElement:()=>Gp,error:()=>jt,getConsoleFunction:()=>qg,log:()=>ba,mergeGeometries:()=>Ff,setConsoleFunction:()=>Xg,warn:()=>Ft,warnOnce:()=>Tn});var sp="188",tg={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},eg={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},rp=0,rf=1,ap=2,ng=3,ig=0,zs=1,op=2,Nr=3,wi=0,bn=1,Ti=2,Wi=0,Ur=1,ks=2,af=3,of=4,Zl=5,sg=6,Gs=100,lp=101,cp=102,hp=103,up=104,fp=200,Jl=201,dp=202,pp=203,lf=204,Za=205,mp=206,gp=207,xp=208,_p=209,vp=210,yp=211,Mp=212,Sp=213,bp=214,Go=0,Vo=1,Ho=2,fr=3,Wo=4,Xo=5,qo=6,Yo=7,Ja=0,wp=1,Tp=2,Ai=0,cf=1,hf=2,uf=3,$a=4,ff=5,df=6,pf=7,Kh="attached",Ap="detached",$l=300,li=301,Xi=302,Fr=303,Or=304,As=1e3,Fn=1001,xa=1002,Xe=1003,Ka=1004,rg=1004,Kl=1005,ag=1005,$e=1006,mf=1007,og=1007,qi=1008,lg=1008,kn=1009,gf=1010,xf=1011,Br=1012,Ql=1013,ti=1014,mn=1015,fn=1016,jl=1017,tc=1018,Vs=1020,_f=35902,vf=35899,yf=1021,Mf=1022,Bn=1023,vi=1026,Ei=1027,ec=1028,Qa=1029,ds=1030,nc=1031,cg=1032,ic=1033,ja=33776,to=33777,eo=33778,no=33779,sc=35840,rc=35841,ac=35842,oc=35843,lc=36196,cc=37492,hc=37496,uc=37488,fc=37489,io=37490,dc=37491,pc=37808,mc=37809,gc=37810,xc=37811,_c=37812,vc=37813,yc=37814,Mc=37815,Sc=37816,bc=37817,wc=37818,Tc=37819,Ac=37820,Ec=37821,Rc=36492,Cc=36494,Ic=36495,Pc=36283,Lc=36284,so=36285,Dc=36286,Ep=2200,Rp=2201,Cp=2202,_a=2300,Zo=2301,Fo=2302,Qh=2303,ws=2400,Ts=2401,va=2402,Nc=2500,Sf=2501,Ip=0,Pp=1,Lp=2,Dp=3200,hg=3201,ug=3202,fg=3203,Yi=0,Np=1,Zi="",wn="srgb",ya="srgb-linear",Ma="linear",Be="srgb",dg="",pg="rg",mg="ga",gg=0,Oo=7680,xg=7681,_g=7682,vg=7683,yg=34055,Mg=34056,Sg=5386,bg=512,wg=513,Tg=514,Ag=515,Eg=516,Rg=517,Cg=518,Up=519,Fp=512,Op=513,Bp=514,bf=515,zp=516,kp=517,wf=518,Tf=519,Uc=35044,Af=35048,Ig=35040,Pg=35045,Lg=35049,Dg=35041,Ng=35046,Ug=35050,Fg=35042,Og="100",Ef="300 es",Wn=2e3,Es=2001,Bg={COMPUTE:"compute",RENDER:"render"},zg={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},kg={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},Gg={TEXTURE_COMPARE:"depthTextureCompare"},Vg={NONE:0,SHARED:1,FULL:2};function Ox(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Um(i,t){let e=i.length;for(i.push(t);e>0;){let n=e-1>>1;if(i[n]<=t)break;i[e]=i[n],e=n}i[e]=t}function Fm(i){let t=i[0],e=i.pop(),n=i.length;if(n===0)return t;let s=0,r;for(;(r=2*s+1)<n&&(r+1<n&&i[r+1]<i[r]&&r++,!(i[r]>=e));)i[s]=i[r],s=r;return i[s]=e,t}var Hg={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Hg.Float16Array=Float16Array);function pa(i,t){return new Hg[i](t)}function Wg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Sa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Gp(){let i=Sa("canvas");return i.style.display="block",i}var Om={},Rs=null;function Xg(i){Rs=i}function qg(){return Rs}function ba(...i){let t="THREE."+i.shift();Rs?Rs("log",t,...i):console.log(t,...i)}function Yg(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ft(...i){i=Yg(i);let t="THREE."+i.shift();if(Rs)Rs("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function jt(...i){i=Yg(i);let t="THREE."+i.shift();if(Rs)Rs("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Tn(...i){let t=i.join(" ");t in Om||(Om[t]=!0,Ft(...i))}function Zg(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Jg={[Go]:Go,[Ho]:qo,[Wo]:Wo,[fr]:Xo,[Vo]:Vo,[qo]:Ho,[Yo]:Yo,[Xo]:fr},Xn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},In=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Bm=1234567,ur=Math.PI/180,dr=180/Math.PI;function ci(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(In[i&255]+In[i>>8&255]+In[i>>16&255]+In[i>>24&255]+"-"+In[t&255]+In[t>>8&255]+"-"+In[t>>16&15|64]+In[t>>24&255]+"-"+In[e&63|128]+In[e>>8&255]+"-"+In[e>>16&255]+In[e>>24&255]+In[n&255]+In[n>>8&255]+In[n>>16&255]+In[n>>24&255]).toLowerCase()}function oe(i,t,e){return Math.max(t,Math.min(e,i))}function Vp(i,t){return(i%t+t)%t}function Bx(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function zx(i,t,e){return i!==t?(e-i)/(t-i):0}function Bo(i,t,e){return(1-e)*i+e*t}function kx(i,t,e,n){return Bo(i,t,1-Math.exp(-e*n))}function Gx(i,t=1){return t-Math.abs(Vp(i,t*2)-t)}function Vx(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Hx(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Wx(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Xx(i,t){return i+Math.random()*(t-i)}function qx(i){return i*(.5-Math.random())}function Yx(i){i!==void 0&&(Bm=i);let t=Bm+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Zx(i){return i*ur}function Jx(i){return i*dr}function $x(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Kx(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function Fc(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Qx(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),f=a((t-n)/2),d=r((n-t)/2),p=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*u,l*f,o*c);break;case"YZY":i.set(l*f,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*f,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*d,o*c);break;case"YXY":i.set(l*d,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*d,o*h,o*c);break;default:Ft("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Rf(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Rf(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Wp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Rf(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Xp={DEG2RAD:ur,RAD2DEG:dr,generateUUID:ci,clamp:oe,euclideanModulo:Vp,mapLinear:Bx,inverseLerp:zx,lerp:Bo,damp:kx,pingpong:Gx,smoothstep:Vx,smootherstep:Hx,randInt:Wx,randFloat:Xx,randFloatSpread:qx,seededRandom:Yx,degToRad:Zx,radToDeg:Jx,isPowerOfTwo:$x,ceilPowerOfTwo:Kx,floorPowerOfTwo:Fc,setQuaternionFromProperEuler:Qx,normalize:Wp,denormalize:Hp},tt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ge=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],d=r[a+1],p=r[a+2],v=r[a+3];if(u!==v||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*v;m<0&&(f=-f,d=-d,p=-p,v=-v,m=-m);let g=1-o;if(m<.9995){let y=Math.acos(m),T=Math.sin(y);g=Math.sin(g*y)/T,o=Math.sin(o*y)/T,l=l*g+f*o,c=c*g+d*o,h=h*g+p*o,u=u*g+v*o}else{l=l*g+f*o,c=c*g+d*o,h=h*g+p*o,u=u*g+v*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-o*d,t[e+2]=c*p+h*d+o*f-l*u,t[e+3]=h*p-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),f=l(n/2),d=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Ft("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zm.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zm.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ld.copy(this).projectOnVector(t),this.sub(ld)}reflect(t){return this.sub(ld.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ld=new C,zm=new Ge,ce=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],v=s[0],m=s[3],g=s[6],y=s[1],T=s[4],b=s[7],S=s[2],M=s[5],x=s[8];return r[0]=a*v+o*y+l*S,r[3]=a*m+o*T+l*M,r[6]=a*g+o*b+l*x,r[1]=c*v+h*y+u*S,r[4]=c*m+h*T+u*M,r[7]=c*g+h*b+u*x,r[2]=f*v+d*y+p*S,r[5]=f*m+d*T+p*M,r[8]=f*g+d*b+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,p=e*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=u*v,t[1]=(s*c-h*n)*v,t[2]=(o*n-s*a)*v,t[3]=f*v,t[4]=(h*e-s*l)*v,t[5]=(s*r-o*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Tn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(cd.makeScale(t,e)),this}rotate(t){return Tn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(cd.makeRotation(-t)),this}translate(t,e){return Tn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(cd.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},cd=new ce,km=new ce().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Gm=new ce().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function jx(){let i={enabled:!0,workingColorSpace:ya,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Be&&(s.r=as(s.r),s.g=as(s.g),s.b=as(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Be&&(s.r=ga(s.r),s.g=ga(s.g),s.b=ga(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Zi?Ma:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ya]:{primaries:t,whitePoint:n,transfer:Ma,toXYZ:km,fromXYZ:Gm,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:wn},outputColorSpaceConfig:{drawingBufferColorSpace:wn}},[wn]:{primaries:t,whitePoint:n,transfer:Be,toXYZ:km,fromXYZ:Gm,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:wn}}}),i}var Te=jx();function as(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ga(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zr,Jo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Zr===void 0&&(Zr=Sa("canvas")),Zr.width=t.width,Zr.height=t.height;let s=Zr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Zr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Sa("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=as(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(as(e[n]/255)*255):e[n]=as(e[n]);return{data:e,width:t.width,height:t.height}}else return Ft("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},t_=0,Kn=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:t_++}),this.uuid=ci(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(hd(s[a].image)):r.push(hd(s[a]))}else r=hd(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function hd(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Jo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ft("Texture: Unable to serialize Texture."),{})}var jh=class extends Kn{constructor(t=null){Tn('Source: "Source" has been renamed to "TextureSource". Please update your code to use "THREE.TextureSource" instead.'),super(t),this.isSource=!0}},e_=0,ud=new C,nn=class i extends Xn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Fn,s=Fn,r=$e,a=qi,o=Bn,l=kn,c=i.DEFAULT_ANISOTROPY,h=Zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:e_++}),this.uuid=ci(),this.name="",this.source=new Kn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new tt(0,0),this.repeat=new tt(1,1),this.center=new tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ce,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ud).x}get height(){return this.source.getSize(ud).y}get depth(){return this.source.getSize(ud).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ft(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ft(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==$l)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case As:t.x=t.x-Math.floor(t.x);break;case Fn:t.x=t.x<0?0:1;break;case xa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case As:t.y=t.y-Math.floor(t.y);break;case Fn:t.y=t.y<0?0:1;break;case xa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=$l;nn.DEFAULT_ANISOTROPY=1;var Le=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=oe(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],v=l[2],m=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let T=(c+1)/2,b=(d+1)/2,S=(g+1)/2,M=(h+f)/4,x=(u+v)/4,w=(p+m)/4;return T>b&&T>S?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=M/n,r=x/n):b>S?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=M/s,r=w/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=x/r,s=w/r),this.set(n,s,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-v)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wa=class extends Xn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$e,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Le(0,0,t,e),this.scissorTest=!1,this.viewport=new Le(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new nn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:$e,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Kn(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ke=class extends wa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},pr=class extends nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},tu=class extends Ke{constructor(t=1,e=1,n=1,s={}){super(t,e,s),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new pr(null,t,e,n),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},mr=class extends nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},eu=class extends Ke{constructor(t=1,e=1,n=1,s={}){super(t,e,s),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new mr(null,t,e,n),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},te=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,l,c,h,u,f,d,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,f,d,p,v,m)}set(t,e,n,s,r,a,o,l,c,h,u,f,d,p,v,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Jr.setFromMatrixColumn(t,0).length(),r=1/Jr.setFromMatrixColumn(t,1).length(),a=1/Jr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*h,d=a*u,p=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-v*c,e[9]=-o*l,e[2]=v-f*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,p=c*h,v=c*u;e[0]=f+v*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=v+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,p=c*h,v=c*u;e[0]=f-v*o,e[4]=-a*u,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=v-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,d=a*u,p=o*h,v=o*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+v,e[1]=l*u,e[5]=v*c+f,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,d=a*c,p=o*l,v=o*c;e[0]=l*h,e[4]=v-f*u,e[8]=p*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-v*u}else if(t.order==="XZY"){let f=a*l,d=a*c,p=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+v,e[5]=a*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=o*h,e[10]=v*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(n_,t,i_)}lookAt(t,e,n){let s=this.elements;return Jn.subVectors(t,e),Jn.lengthSq()===0&&(Jn.z=1),Jn.normalize(),vs.crossVectors(n,Jn),vs.lengthSq()===0&&(Math.abs(n.z)===1?Jn.x+=1e-4:Jn.z+=1e-4,Jn.normalize(),vs.crossVectors(n,Jn)),vs.normalize(),ih.crossVectors(Jn,vs),s[0]=vs.x,s[4]=ih.x,s[8]=Jn.x,s[1]=vs.y,s[5]=ih.y,s[9]=Jn.y,s[2]=vs.z,s[6]=ih.z,s[10]=Jn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],v=n[6],m=n[10],g=n[14],y=n[3],T=n[7],b=n[11],S=n[15],M=s[0],x=s[4],w=s[8],I=s[12],R=s[1],N=s[5],B=s[9],U=s[13],z=s[2],q=s[6],nt=s[10],V=s[14],ct=s[3],K=s[7],ht=s[11],Rt=s[15];return r[0]=a*M+o*R+l*z+c*ct,r[4]=a*x+o*N+l*q+c*K,r[8]=a*w+o*B+l*nt+c*ht,r[12]=a*I+o*U+l*V+c*Rt,r[1]=h*M+u*R+f*z+d*ct,r[5]=h*x+u*N+f*q+d*K,r[9]=h*w+u*B+f*nt+d*ht,r[13]=h*I+u*U+f*V+d*Rt,r[2]=p*M+v*R+m*z+g*ct,r[6]=p*x+v*N+m*q+g*K,r[10]=p*w+v*B+m*nt+g*ht,r[14]=p*I+v*U+m*V+g*Rt,r[3]=y*M+T*R+b*z+S*ct,r[7]=y*x+T*N+b*q+S*K,r[11]=y*w+T*B+b*nt+S*ht,r[15]=y*I+T*U+b*V+S*Rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],v=t[7],m=t[11],g=t[15],y=l*d-c*f,T=o*d-c*u,b=o*f-l*u,S=a*d-c*h,M=a*f-l*h,x=a*u-o*h;return e*(v*y-m*T+g*b)-n*(p*y-m*S+g*M)+s*(p*T-v*S+g*x)-r*(p*b-v*M+m*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],v=t[13],m=t[14],g=t[15],y=e*o-n*a,T=e*l-s*a,b=e*c-r*a,S=n*l-s*o,M=n*c-r*o,x=s*c-r*l,w=h*v-u*p,I=h*m-f*p,R=h*g-d*p,N=u*m-f*v,B=u*g-d*v,U=f*g-d*m,z=y*U-T*B+b*N+S*R-M*I+x*w;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let q=1/z;return t[0]=(o*U-l*B+c*N)*q,t[1]=(s*B-n*U-r*N)*q,t[2]=(v*x-m*M+g*S)*q,t[3]=(f*M-u*x-d*S)*q,t[4]=(l*R-a*U-c*I)*q,t[5]=(e*U-s*R+r*I)*q,t[6]=(m*b-p*x-g*T)*q,t[7]=(h*x-f*b+d*T)*q,t[8]=(a*B-o*R+c*w)*q,t[9]=(n*R-e*B-r*w)*q,t[10]=(p*M-v*b+g*y)*q,t[11]=(u*b-h*M-d*y)*q,t[12]=(o*I-a*N-l*w)*q,t[13]=(e*N-n*I+s*w)*q,t[14]=(v*T-p*S-m*y)*q,t[15]=(h*S-u*T+f*y)*q,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,p=r*u,v=a*h,m=a*u,g=o*u,y=l*c,T=l*h,b=l*u,S=n.x,M=n.y,x=n.z;return s[0]=(1-(v+g))*S,s[1]=(d+b)*S,s[2]=(p-T)*S,s[3]=0,s[4]=(d-b)*M,s[5]=(1-(f+g))*M,s[6]=(m+y)*M,s[7]=0,s[8]=(p+T)*x,s[9]=(m-y)*x,s[10]=(1-(f+v))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Jr.set(s[0],s[1],s[2]).length(),o=Jr.set(s[4],s[5],s[6]).length(),l=Jr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),di.copy(this);let c=1/a,h=1/o,u=1/l;return di.elements[0]*=c,di.elements[1]*=c,di.elements[2]*=c,di.elements[4]*=h,di.elements[5]*=h,di.elements[6]*=h,di.elements[8]*=u,di.elements[9]*=u,di.elements[10]*=u,e.setFromRotationMatrix(di),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=Wn,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s),p,v;if(l)p=r/(a-r),v=a*r/(a-r);else if(o===Wn)p=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Es)p=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Wn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-s),f=-(e+t)/(e-t),d=-(n+s)/(n-s),p,v;if(l)p=1/(a-r),v=a/(a-r);else if(o===Wn)p=-2/(a-r),v=-(a+r)/(a-r);else if(o===Es)p=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Jr=new C,di=new te,n_=new C(0,0,0),i_=new C(1,1,1),vs=new C,ih=new C,Jn=new C,Vm=new te,Hm=new Ge,hn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ft("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Vm.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Vm,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hm.setFromEuler(this),this.setFromQuaternion(Hm,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hn.DEFAULT_ORDER="XYZ";var gr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},s_=0,Wm=new C,$r=new Ge,ji=new te,sh=new C,bo=new C,r_=new C,a_=new Ge,Xm=new C(1,0,0),qm=new C(0,1,0),Ym=new C(0,0,1),Zm={type:"added"},o_={type:"removed"},Kr={type:"childadded",child:null},fd={type:"childremoved",child:null},dd=!0,pd=!0,Me=class i extends Xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:s_++}),this.uuid=ci(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new hn,n=new Ge,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new te},normalMatrix:{value:new ce}}),this.matrix=new te,this.matrixWorld=new te,this.matrixAutoUpdate=dd,this.matrixWorldAutoUpdate=pd,this.matrixWorldNeedsUpdate=!1,this.layers=new gr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return $r.setFromAxisAngle(t,e),this.quaternion.multiply($r),this}rotateOnWorldAxis(t,e){return $r.setFromAxisAngle(t,e),this.quaternion.premultiply($r),this}rotateX(t){return this.rotateOnAxis(Xm,t)}rotateY(t){return this.rotateOnAxis(qm,t)}rotateZ(t){return this.rotateOnAxis(Ym,t)}translateOnAxis(t,e){return Wm.copy(t).applyQuaternion(this.quaternion),this.position.add(Wm.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Xm,t)}translateY(t){return this.translateOnAxis(qm,t)}translateZ(t){return this.translateOnAxis(Ym,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ji.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?sh.copy(t):sh.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),bo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ji.lookAt(bo,sh,this.up):ji.lookAt(sh,bo,this.up),this.quaternion.setFromRotationMatrix(ji),s&&(ji.extractRotation(s.matrixWorld),$r.setFromRotationMatrix(ji),this.quaternion.premultiply($r.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(jt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Zm),Kr.child=t,this.dispatchEvent(Kr),Kr.child=null):jt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(o_),fd.child=t,this.dispatchEvent(fd),fd.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ji.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ji.multiply(t.parent.matrixWorld)),t.applyMatrix4(ji),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Zm),Kr.child=t,this.dispatchEvent(Kr),Kr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(bo,t,r_),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(bo,a_,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Tn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),dd}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Tn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),dd=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Tn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),pd}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Tn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),pd=t}};Me.DEFAULT_UP=new C(0,1,0);var Mn=class extends Me{constructor(){super(),this.isGroup=!0,this.type="Group"}},l_={type:"move"},xr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,n),g=this._getHandJoint(c,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(l_)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Mn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},$g={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pi={h:0,s:0,l:0},tr={h:0,s:0,l:0};function md(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var St=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=wn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Te.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Te.workingColorSpace){return this.r=t,this.g=e,this.b=n,Te.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Te.workingColorSpace){if(t=Vp(t,1),e=oe(e,0,1),n=oe(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=md(a,r,t+1/3),this.g=md(a,r,t),this.b=md(a,r,t-1/3)}return Te.colorSpaceToWorking(this,s),this}setStyle(t,e=wn){function n(r){r!==void 0&&parseFloat(r)<1&&Ft("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ft("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ft("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=wn){let n=$g[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ft("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=as(t.r),this.g=as(t.g),this.b=as(t.b),this}copyLinearToSRGB(t){return this.r=ga(t.r),this.g=ga(t.g),this.b=ga(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=wn){return Te.workingToColorSpace(Pn.copy(this),t),Math.round(oe(Pn.r*255,0,255))*65536+Math.round(oe(Pn.g*255,0,255))*256+Math.round(oe(Pn.b*255,0,255))}getHexString(t=wn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Te.workingColorSpace){Te.workingToColorSpace(Pn.copy(this),e);let n=Pn.r,s=Pn.g,r=Pn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Te.workingColorSpace){return Te.workingToColorSpace(Pn.copy(this),e),t.r=Pn.r,t.g=Pn.g,t.b=Pn.b,t}getStyle(t=wn){Te.workingToColorSpace(Pn.copy(this),t);let e=Pn.r,n=Pn.g,s=Pn.b;return t!==wn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(pi),this.setHSL(pi.h+t,pi.s+e,pi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(pi),t.getHSL(tr),pi.s===0&&(pi.h=tr.h),tr.s===0&&(tr.h=pi.h);let n=Bo(pi.h,tr.h,e),s=Bo(pi.s,tr.s,e),r=Bo(pi.l,tr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Pn=new St;St.NAMES=$g;var $o=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new St(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},Ko=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new St(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Cs=class extends Me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hn,this.environmentIntensity=1,this.environmentRotation=new hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},mi=new C,ts=new C,gd=new C,es=new C,Qr=new C,jr=new C,Jm=new C,xd=new C,_d=new C,vd=new C,yd=new Le,Md=new Le,Sd=new Le,Is=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),mi.subVectors(t,e),s.cross(mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){mi.subVectors(s,e),ts.subVectors(n,e),gd.subVectors(t,e);let a=mi.dot(mi),o=mi.dot(ts),l=mi.dot(gd),c=ts.dot(ts),h=ts.dot(gd),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,es)===null?!1:es.x>=0&&es.y>=0&&es.x+es.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,es)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,es.x),l.addScaledVector(a,es.y),l.addScaledVector(o,es.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return yd.setScalar(0),Md.setScalar(0),Sd.setScalar(0),yd.fromBufferAttribute(t,e),Md.fromBufferAttribute(t,n),Sd.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(yd,r.x),a.addScaledVector(Md,r.y),a.addScaledVector(Sd,r.z),a}static isFrontFacing(t,e,n,s){return mi.subVectors(n,e),ts.subVectors(t,e),mi.cross(ts).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return mi.subVectors(this.c,this.b),ts.subVectors(this.a,this.b),mi.cross(ts).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Qr.subVectors(s,n),jr.subVectors(r,n),xd.subVectors(t,n);let l=Qr.dot(xd),c=jr.dot(xd);if(l<=0&&c<=0)return e.copy(n);_d.subVectors(t,s);let h=Qr.dot(_d),u=jr.dot(_d);if(h>=0&&u<=h)return e.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Qr,a);vd.subVectors(t,r);let d=Qr.dot(vd),p=jr.dot(vd);if(p>=0&&d<=p)return e.copy(r);let v=d*c-l*p;if(v<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(jr,o);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return Jm.subVectors(r,s),o=(u-h)/(u-h+(d-p)),e.copy(s).addScaledVector(Jm,o);let g=1/(m+v+f);return a=v*g,o=f*g,e.copy(n).addScaledVector(Qr,a).addScaledVector(jr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},pn=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(gi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(gi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=gi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,gi):gi.fromBufferAttribute(r,a),gi.applyMatrix4(t.matrixWorld),this.expandByPoint(gi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),rh.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),rh.copy(n.boundingBox)),rh.applyMatrix4(t.matrixWorld),this.union(rh)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,gi),gi.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(wo),ah.subVectors(this.max,wo),ta.subVectors(t.a,wo),ea.subVectors(t.b,wo),na.subVectors(t.c,wo),!bd(c_,ta,ea,na,ah)))return!1;ys.subVectors(ea,ta),Ms.subVectors(na,ea),er.subVectors(ta,na);let e=[0,-ys.z,ys.y,0,-Ms.z,Ms.y,0,-er.z,er.y,ys.z,0,-ys.x,Ms.z,0,-Ms.x,er.z,0,-er.x,-ys.y,ys.x,0,-Ms.y,Ms.x,0,-er.y,er.x,0];return bd(e,ta,ea,na,ah)?(oh.crossVectors(ys,Ms),e=[oh.x,oh.y,oh.z],bd(e,ta,ea,na,ah)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,gi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(gi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ns[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ns[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ns[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ns[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ns[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ns[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ns[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ns[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ns),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ns=[new C,new C,new C,new C,new C,new C,new C,new C],gi=new C,rh=new pn,ta=new C,ea=new C,na=new C,ys=new C,Ms=new C,er=new C,wo=new C,ah=new C,oh=new C,nr=new C,c_=[1,0,0,0,1,0,0,0,1];function bd(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){nr.fromArray(i,r);let o=s.x*Math.abs(nr.x)+s.y*Math.abs(nr.y)+s.z*Math.abs(nr.z),l=t.dot(nr),c=e.dot(nr),h=n.dot(nr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ln=new C,lh=new tt,h_=0,Pe=class extends Xn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:h_++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Uc,this.updateRanges=[],this.gpuType=mn,this.version=0,this._normalizationScale=t!==void 0?Rf(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)lh.fromBufferAttribute(this,e),lh.applyMatrix3(t),this.setXY(e,lh.x,lh.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ln.fromBufferAttribute(this,e),ln.applyMatrix3(t),this.setXYZ(e,ln.x,ln.y,ln.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ln.fromBufferAttribute(this,e),ln.applyMatrix4(t),this.setXYZ(e,ln.x,ln.y,ln.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ln.fromBufferAttribute(this,e),ln.applyNormalMatrix(t),this.setXYZ(e,ln.x,ln.y,ln.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ln.fromBufferAttribute(this,e),ln.transformDirection(t),this.setXYZ(e,ln.x,ln.y,ln.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Wp(t,this.array)}},nu=class extends Pe{constructor(t,e,n){super(new Int8Array(t),e,n)}},iu=class extends Pe{constructor(t,e,n){super(new Uint8Array(t),e,n)}},su=class extends Pe{constructor(t,e,n){super(new Uint8ClampedArray(t),e,n)}},ru=class extends Pe{constructor(t,e,n){super(new Int16Array(t),e,n)}},_r=class extends Pe{constructor(t,e,n){super(new Uint16Array(t),e,n)}},au=class extends Pe{constructor(t,e,n){super(new Int32Array(t),e,n)}},vr=class extends Pe{constructor(t,e,n){super(new Uint32Array(t),e,n)}},ou=class extends Pe{constructor(t,e,n){typeof Float16Array<"u"?super(new Float16Array(t),e,n):(Tn("Float16BufferAttribute: Float16Array is not supported. Falling back to Float32Array."),super(new Float32Array(t),e,n)),this.isFloat16BufferAttribute=!0}},Dt=class extends Pe{constructor(t,e,n){super(new Float32Array(t),e,n)}},u_=new pn,To=new C,wd=new C,cn=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):u_.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;To.subVectors(t,this.center);let e=To.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(To,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wd.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(To.copy(t.center).add(wd)),this.expandByPoint(To.copy(t.center).sub(wd))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},f_=0,ni=new te,Td=new Me,ia=new C,$n=new pn,Ao=new pn,Di=new C,ch=new C,hh=new C,he=class i extends Xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:f_++}),this.uuid=ci(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ox(t)?vr:_r)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ce().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return ni.makeRotationFromQuaternion(t),this.applyMatrix4(ni),this}rotateX(t){return ni.makeRotationX(t),this.applyMatrix4(ni),this}rotateY(t){return ni.makeRotationY(t),this.applyMatrix4(ni),this}rotateZ(t){return ni.makeRotationZ(t),this.applyMatrix4(ni),this}translate(t,e,n){return ni.makeTranslation(t,e,n),this.applyMatrix4(ni),this}scale(t,e,n){return ni.makeScale(t,e,n),this.applyMatrix4(ni),this}lookAt(t){return Td.lookAt(t),Td.updateMatrix(),this.applyMatrix4(Td.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ia).negate(),this.translate(ia.x,ia.y,ia.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Dt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ft("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];$n.setFromBufferAttribute(r),this.morphTargetsRelative?(ch.addVectors(this.boundingBox.min,$n.min),hh.addVectors(this.boundingBox.max,$n.max),this.boundingBox.expandByPoint(ch),this.boundingBox.expandByPoint(hh)):(this.boundingBox.expandByPoint($n.min),this.boundingBox.expandByPoint($n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&jt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if($n.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ao.setFromBufferAttribute(o),this.morphTargetsRelative?(ch.addVectors($n.min,Ao.min),hh.addVectors($n.max,Ao.max),$n.expandByPoint(ch),$n.expandByPoint(hh)):($n.expandByPoint(Ao.min),$n.expandByPoint(Ao.max))}$n.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Di.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Di));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Di.fromBufferAttribute(o,c),l&&(ia.fromBufferAttribute(t,c),Di.add(ia)),s=Math.max(s,n.distanceToSquared(Di))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&jt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){jt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Pe(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new C,l[I]=new C;let h=new C,u=new C,f=new C,d=new tt,p=new tt,v=new tt,m=new C,g=new C;function y(I,R,N){c[I]=c[R]=c[N]=1,h.fromBufferAttribute(n,I),u.fromBufferAttribute(n,R),f.fromBufferAttribute(n,N),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,R),v.fromBufferAttribute(r,N),u.sub(h),f.sub(h),p.sub(d),v.sub(d);let B=1/(p.x*v.y-v.x*p.y);isFinite(B)&&(m.copy(u).multiplyScalar(v.y).addScaledVector(f,-p.y).multiplyScalar(B),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-v.x).multiplyScalar(B),o[I].add(m),o[R].add(m),o[N].add(m),l[I].add(g),l[R].add(g),l[N].add(g))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let I=0,R=T.length;I<R;++I){let N=T[I],B=N.start,U=N.count;for(let z=B,q=Math.min(t.count,B+U);z<q;z+=3)y(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let b=new C,S=new C,M=new C,x=new C;function w(I){M.fromBufferAttribute(s,I),x.copy(M);let R=o[I];b.copy(R),b.sub(M.multiplyScalar(M.dot(R))).normalize(),b.lengthSq()===0&&(Math.abs(x.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(x,b).normalize()),S.crossVectors(x,R);let B=S.dot(l[I])<0?-1:1;a.setXYZW(I,b.x,b.y,b.z,B)}for(let I=0,R=n.count;I<R;++I)c[I]&&w(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Pe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),v=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Di.fromBufferAttribute(t,e),Di.normalize(),t.setXYZ(e,Di.x,Di.y,Di.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new Pe(f,h,u)}if(this.index===null)return Ft("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ps=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Uc,this.updateRanges=[],this.version=0,this.uuid=ci()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=$m(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=$m(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function $m(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=ci()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Un=new C,os=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?Rf(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.applyMatrix4(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.applyNormalMatrix(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.transformDirection(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){ba("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Pe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){ba("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hp(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Wp(t,this.data.array)}},Ad=new C,d_=new C,p_=new ce,ii=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Ad.subVectors(n,e).cross(d_.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Ad),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||p_.getNormalMatrix(t),s=this.coplanarPoint(Ad).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},m_=0,un=class extends Xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:m_++}),this.uuid=ci(),this.name="",this.type="Material",this.blending=Ur,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lf,this.blendDst=Za,this.blendEquation=Gs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new St(0,0,0),this.blendAlpha=0,this.depthFunc=fr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Up,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Oo,this.stencilZFail=Oo,this.stencilZPass=Oo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ft(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ft(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new St().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ii().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new tt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new tt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ta=class extends un{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new St(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},sa,Eo=new C,ra=new C,aa=new C,oa=new tt,Ro=new tt,Kg=new te,uh=new C,Co=new C,fh=new C,Km=new tt,Ed=new tt,Qm=new tt,Qo=class extends Me{constructor(t=new Ta){if(super(),this.isSprite=!0,this.type="Sprite",sa===void 0){sa=new he;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ps(e,5);sa.setIndex([0,1,2,0,2,3]),sa.setAttribute("position",new os(n,3,0,!1)),sa.setAttribute("uv",new os(n,2,3,!1))}this.geometry=sa,this.material=t,this.center=new tt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&jt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ra.setFromMatrixScale(this.matrixWorld),Kg.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),aa.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ra.multiplyScalar(-aa.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;dh(uh.set(-.5,-.5,0),aa,a,ra,s,r),dh(Co.set(.5,-.5,0),aa,a,ra,s,r),dh(fh.set(.5,.5,0),aa,a,ra,s,r),Km.set(0,0),Ed.set(1,0),Qm.set(1,1);let o=t.ray.intersectTriangle(uh,Co,fh,!1,Eo);if(o===null&&(dh(Co.set(-.5,.5,0),aa,a,ra,s,r),Ed.set(0,1),o=t.ray.intersectTriangle(uh,fh,Co,!1,Eo),o===null))return;let l=t.ray.origin.distanceTo(Eo);l<t.near||l>t.far||e.push({distance:l,point:Eo.clone(),uv:Is.getInterpolation(Eo,uh,Co,fh,Km,Ed,Qm,new tt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function dh(i,t,e,n,s,r){oa.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Ro.x=r*oa.x-s*oa.y,Ro.y=s*oa.x+r*oa.y):Ro.copy(oa),i.copy(t),i.x+=Ro.x,i.y+=Ro.y,i.applyMatrix4(Kg)}var ph=new C,jm=new C,jo=class extends Me{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(t){super.copy(t,!1);let e=t.levels;for(let n=0,s=e.length;n<s;n++){let r=e[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=t.autoUpdate,this.transition=t.transition,this}addLevel(t,e=0,n=0){e=Math.abs(e);let s=this.levels,r;for(r=0;r<s.length&&!(e<s[r].distance);r++);return s.splice(r,0,{distance:e,hysteresis:n,object:t}),this.add(t),this}removeLevel(t){let e=this.levels;for(let n=0;n<e.length;n++)if(e[n].distance===t){let s=e.splice(n,1);return this.remove(s[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(t){let e=this.levels;if(e.length>0){let n,s;for(n=1,s=e.length;n<s;n++){let r=e[n].distance;if(e[n].object.visible&&this.transition===!1&&(r-=r*e[n].hysteresis),t<r)break}return e[n-1].object}return null}raycast(t,e){if(this.levels.length>0){ph.setFromMatrixPosition(this.matrixWorld);let s=t.ray.origin.distanceTo(ph);this.getObjectForDistance(s).raycast(t,e)}}update(t){let e=this.levels;if(e.length>1){ph.setFromMatrixPosition(t.matrixWorld),jm.setFromMatrixPosition(this.matrixWorld);let n=ph.distanceTo(jm)/t.zoom;e[0].object.visible=!0;let s,r;for(s=1,r=e.length;s<r;s++){let a=e[s].distance;if(e[s].object.visible&&this.transition===!1&&(a-=a*e[s].hysteresis),n>=a)e[s-1].object.visible=!1,e[s].object.visible=!0;else break}if(this._currentLevel=s-1,this._transitionProgress=0,this.transition===!0&&s<r&&e[s].hysteresis>0){let a=e[s].distance,o=a*(1-Math.min(e[s].hysteresis,1));n>o&&(e[s].object.visible=!0,this._transitionProgress=(n-o)/(a-o),s++)}for(;s<r;s++)e[s].object.visible=!1}}toJSON(t){let e=super.toJSON(t);e.object.autoUpdate=this.autoUpdate,e.object.transition=this.transition,e.object.levels=[];let n=this.levels;for(let s=0,r=n.length;s<r;s++){let a=n[s];e.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return e}},is=new C,Rd=new C,mh=new C,gh=new C,ls=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,is)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=is.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(is.copy(this.origin).addScaledVector(this.direction,e),is.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Rd.copy(t).add(e).multiplyScalar(.5),mh.copy(e).sub(t).normalize(),gh.copy(this.origin).sub(Rd);let r=t.distanceTo(e)*.5,a=-this.direction.dot(mh),o=gh.dot(this.direction),l=-gh.dot(mh),c=gh.lengthSq(),h=Math.abs(1-a*a),u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let v=1/h;u*=v,f*=v,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Rd).addScaledVector(mh,f),d}intersectSphere(t,e){if(t.radius<0)return null;is.subVectors(t.center,this.origin);let n=is.dot(this.direction),s=is.dot(is)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,is)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,f=t.y-a.y,d=t.z-a.z,p=e.x-a.x,v=e.y-a.y,m=e.z-a.z,g=n.x-a.x,y=n.y-a.y,T=n.z-a.z,b=Math.abs(l),S=Math.abs(c),M=Math.abs(h),x,w,I,R,N,B,U,z,q,nt,V,ct;if(b>=S&&b>=M?(I=l,B=u,q=p,ct=g,l>=0?(x=c,w=h,R=f,N=d,U=v,z=m,nt=y,V=T):(x=h,w=c,R=d,N=f,U=m,z=v,nt=T,V=y)):S>=M?(I=c,B=f,q=v,ct=y,c>=0?(x=h,w=l,R=d,N=u,U=m,z=p,nt=T,V=g):(x=l,w=h,R=u,N=d,U=p,z=m,nt=g,V=T)):(I=h,B=d,q=m,ct=T,h>=0?(x=l,w=c,R=u,N=f,U=p,z=v,nt=g,V=y):(x=c,w=l,R=f,N=u,U=v,z=p,nt=y,V=g)),I===0)return null;let K=x/I,ht=w/I,Rt=1/I,kt=R-K*B,fe=N-ht*B,it=U-K*q,Nt=z-ht*q,Xt=nt-K*ct,J=V-ht*ct,j=Xt*Nt-J*it,ut=kt*J-fe*Xt,G=it*fe-Nt*kt;if(s){if(j<0||ut<0||G<0)return null}else if((j<0||ut<0||G<0)&&(j>0||ut>0||G>0))return null;let st=j+ut+G;if(st===0)return null;let bt=Rt*(j*B+ut*q+G*ct);return(st>0?bt<0:bt>0)?null:this.at(bt/st,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},gn=class extends un{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=Ja,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},t0=new te,ir=new ls,xh=new cn,e0=new C,_h=new C,vh=new C,yh=new C,n0=new C,i0=new C,s0=new C,Mh=new tt,Sh=new tt,bh=new tt,Cd=new Le,wh=new Le,r0=new C,Th=new C,Ae=class extends Me{constructor(t=new he,e=new gn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){wh.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Cd.fromBufferAttribute(a[c],e),o?wh.addScaledVector(Cd,u):wh.addScaledVector(Cd.sub(n),u))}n.add(wh)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),xh.copy(n.boundingSphere),xh.applyMatrix4(r),ir.copy(t.ray).recast(t.near),!(xh.containsPoint(ir.origin)===!1&&(ir.intersectSphere(xh,e0)===null||ir.origin.distanceToSquared(e0)>(t.far-t.near)**2))&&(t0.copy(r).invert(),ir.copy(t.ray).applyMatrix4(t0),!(n.boundingBox!==null&&ir.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ir)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,v=f.length;p<v;p++){let m=f[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),T=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let b=y,S=T;b<S;b+=3){let M=o.getX(b),x=o.getX(b+1),w=o.getX(b+2);s=Ah(this,g,t,n,c,h,u,M,x,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let y=o.getX(m),T=o.getX(m+1),b=o.getX(m+2);s=Ah(this,a,t,n,c,h,u,y,T,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,v=f.length;p<v;p++){let m=f[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),T=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let b=y,S=T;b<S;b+=3){let M=b,x=b+1,w=b+2;s=Ah(this,g,t,n,c,h,u,M,x,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let y=m,T=m+1,b=m+2;s=Ah(this,a,t,n,c,h,u,y,T,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function g_(i,t,e,n,s,r,a,o){let l;if(t.side===bn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===wi,o),l===null)return null;Th.copy(o),Th.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Th);return c<e.near||c>e.far?null:{distance:c,point:Th.clone(),object:i}}function Ah(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,_h),i.getVertexAttribute("position",l,vh),i.getVertexAttribute("position",c,yh);let h=g_(i,t,e,n,_h,vh,yh,r0);if(h){let u=new C;Is.getBarycoord(r0,_h,vh,yh,u),s&&(i.getVertexAttribute("uv",o,Mh),i.getVertexAttribute("uv",l,Sh),i.getVertexAttribute("uv",c,bh),h.uv=new tt().addScaledVector(Mh,u.x).addScaledVector(Sh,u.y).addScaledVector(bh,u.z)),r&&(i.getVertexAttribute("uv1",o,Mh),i.getVertexAttribute("uv1",l,Sh),i.getVertexAttribute("uv1",c,bh),h.uv1=new tt().addScaledVector(Mh,u.x).addScaledVector(Sh,u.y).addScaledVector(bh,u.z)),a&&(i.getVertexAttribute("normal",o,n0),i.getVertexAttribute("normal",l,i0),i.getVertexAttribute("normal",c,s0),h.normal=new C().addScaledVector(n0,u.x).addScaledVector(i0,u.y).addScaledVector(s0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new C,materialIndex:0};Is.getNormal(_h,vh,yh,f.normal),h.face=f,h.barycoord=u}return h}var Io=new Le,a0=new Le,o0=new Le,l0=new Le,Po=new Le,Eh=new C,Id=new cn,c0=new te,Pd=new ls,tl=class extends Ae{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Kh,this.bindMatrix=new te,this.bindMatrixInverse=new te,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new pn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Eh),this.boundingBox.expandByPoint(Eh)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new cn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Eh),this.boundingSphere.expandByPoint(Eh)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Id.copy(this.boundingSphere),Id.applyMatrix4(s),t.ray.intersectsSphere(Id)!==!1&&(c0.copy(s).invert(),Pd.copy(t.ray).applyMatrix4(c0),!(this.boundingBox!==null&&Pd.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Pd)))}getVertexAttribute(t,e,n){return super.getVertexAttribute(t,e,n),t==="position"?this.applyBoneTransform(e,n):(t==="normal"||t==="tangent")&&(Po.set(n.x,n.y,n.z,0),this.applyBoneTransform(e,Po),n.x=Po.x,n.y=Po.y,n.z=Po.z),n}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Le,e=this.geometry.attributes.skinWeight;for(let n=0,s=e.count;n<s;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Kh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Ap?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ft("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,s=this.geometry;a0.fromBufferAttribute(s.attributes.skinIndex,t),o0.fromBufferAttribute(s.attributes.skinWeight,t),e.isVector4?(Io.copy(e),e.set(0,0,0,0)):(Io.set(e.x,e.y,e.z,1),e.set(0,0,0)),Io.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=o0.getComponent(r);if(a!==0){let o=a0.getComponent(r);l0.copy(Io).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),e.addScaledVector(l0,a)}}return e.isVector4&&(e.w=Io.w),e.applyMatrix4(this.bindMatrixInverse)}},Aa=class extends Me{constructor(){super(),this.isBone=!0,this.type="Bone"}},On=class extends nn{constructor(t=null,e=1,n=1,s,r,a,o,l,c=Xe,h=Xe,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},h0=new te,x_=new te,el=class i{constructor(t=[],e=[]){this.uuid=ci(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ft("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new te)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new te;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:x_;h0.multiplyMatrices(o,e[r]),h0.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new On(e,t,t,Bn,mn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,s=t.bones.length;n<s;n++){let r=t.bones[n],a=e[r];a===void 0&&(Ft("Skeleton: No bone found with UUID:",r),a=new Aa),this.bones.push(a),this.boneInverses.push(new te().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let a=e[s];t.bones.push(a.uuid);let o=n[s];t.boneInverses.push(o.toArray())}return t}},ri=class extends Pe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},la=new te,u0=new te,Rh=[],f0=new pn,__=new te,Lo=new Ae,Do=new cn,yr=class extends Ae{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ri(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,__)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new pn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,la),f0.copy(t.boundingBox).applyMatrix4(la),this.boundingBox.union(f0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new cn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,la),Do.copy(t.boundingSphere).applyMatrix4(la),this.boundingSphere.union(Do)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Lo.geometry=this.geometry,Lo.material=this.material,Lo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Do.copy(this.boundingSphere),Do.applyMatrix4(n),t.ray.intersectsSphere(Do)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,la),u0.multiplyMatrices(n,la),Lo.matrixWorld=u0,Lo.raycast(t,Rh);for(let a=0,o=Rh.length;a<o;a++){let l=Rh[a];l.instanceId=r,l.object=this,e.push(l)}Rh.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new ri(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new On(new Float32Array(s*this.count),s,this.count,ec,mn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},sr=new cn,v_=new tt(.5,.5),Ch=new C,Oi=class{constructor(t=new ii,e=new ii,n=new ii,s=new ii,r=new ii,a=new ii){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Wn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],v=r[9],m=r[10],g=r[11],y=r[12],T=r[13],b=r[14],S=r[15];if(s[0].setComponents(c-a,d-h,g-p,S-y).normalize(),s[1].setComponents(c+a,d+h,g+p,S+y).normalize(),s[2].setComponents(c+o,d+u,g+v,S+T).normalize(),s[3].setComponents(c-o,d-u,g-v,S-T).normalize(),n)s[4].setComponents(l,f,m,b).normalize(),s[5].setComponents(c-l,d-f,g-m,S-b).normalize();else if(s[4].setComponents(c-l,d-f,g-m,S-b).normalize(),e===Wn)s[5].setComponents(c+l,d+f,g+m,S+b).normalize();else if(e===Es)s[5].setComponents(l,f,m,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),sr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),sr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(sr)}intersectsSprite(t){sr.center.set(0,0,0);let e=v_.distanceTo(t.center);return sr.radius=.7071067811865476+e,sr.applyMatrix4(t.matrixWorld),this.intersectsSphere(sr)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Ch.x=s.normal.x>0?t.max.x:t.min.x,Ch.y=s.normal.y>0?t.max.y:t.min.y,Ch.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ch)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},d0=new te,Ea=class i{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];d0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Oi),n[s].setFromProjectionMatrix(d0,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Oi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};function y_(i,t){return i-t}function M_(i,t){return i.z-t.z}function S_(i,t){return t.z-i.z}var qd=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n,s){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=n,o.index=s}reset(){this.list.length=0,this.index=0}},Hn=new te,b_=new St(1,1,1),w_=new Oi,T_=new Ea,Ih=new pn,Ni=new cn,Ld=new C,p0=new C,m0=new C,A_=new C,Dd=new qd,Ln=new Ae,Ph=[];function E_(i,t,e=0){let n=t.itemSize;if(i.isInterleavedBufferAttribute||i.array.constructor!==t.array.constructor){let s=i.count;for(let r=0;r<s;r++)for(let a=0;a<n;a++)t.setComponent(r+e,a,i.getComponent(r,a))}else t.array.set(i.array,e*n);t.needsUpdate=!0}function Ui(i,t){if(i.constructor!==t.constructor){let e=Math.min(i.length,t.length);for(let n=0;n<e;n++)t[n]=i[n]}else{let e=Math.min(i.length,t.length);t.set(new i.constructor(i.buffer,0,e))}}var nl=class extends Ae{constructor(t,e,n=e*2,s){super(new he,s),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(t),this._mergedDrawStarts=new Int32Array(t),this._mergedDrawInstanceCounts=new Int32Array(t),this._mergedDrawCount=0,this._matricesTexture=null,this._colorsTexture=null,this._indirectTexture=this._createIndirectTexture(),this._indirectTextures=[],this._previousMatricesTexture=null,this._initMatricesTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_getIndirectTexture(t){if(t===0)return this._indirectTexture;let e=this._indirectTextures,n=e[t-1];return n===void 0&&(n=this._createIndirectTexture(),e[t-1]=n),n}_createIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t);return new On(e,t,t,Qa,ti)}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new On(e,t,t,Bn,mn);this._matricesTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new On(e,t,t,Bn,mn);n.colorSpace=Te.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,s=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let a=t.getAttribute(r),{array:o,itemSize:l,normalized:c}=a,h=new o.constructor(n*l),u=new Pe(h,l,c);e.setAttribute(r,u)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(s):new Uint16Array(s);e.setIndex(new Pe(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let s=t.getAttribute(n),r=e.getAttribute(n);if(s.itemSize!==r.itemSize||s.normalized!==r.normalized)throw new Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(t){let e=this._instanceInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${t}. Instance is either out of range or has been deleted.`)}validateGeometryId(t){let e=this._geometryInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${t}. Geometry is either out of range or has been deleted.`)}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pn);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let n=0,s=e.length;n<s;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,Hn),this.getBoundingBoxAt(r,Ih).applyMatrix4(Hn),t.union(Ih)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cn);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let n=0,s=e.length;n<s;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,Hn),this.getBoundingSphereAt(r,Ni).applyMatrix4(Hn),t.union(Ni)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},s=null;this._availableInstanceIds.length>0?(s=Fm(this._availableInstanceIds),this._instanceInfo[s]=n):(s=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;Hn.identity().toArray(r.image.data,s*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(b_.toArray(a.image.data,s*4),a.needsUpdate=!0),this._visibilityChanged=!0,s}addGeometry(t,e=-1,n=-1){this._initializeGeometry(t),this._validateGeometry(t);let s={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;s.vertexStart=this._nextVertexStart,s.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let a=t.getIndex();if(a!==null&&(s.indexStart=this._nextIndexStart,s.reservedIndexCount=n===-1?a.count:n),s.indexStart!==-1&&s.indexStart+s.reservedIndexCount>this._maxIndexCount||s.vertexStart+s.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(l=Fm(this._availableGeometryIds),r[l]=s):(l=this._geometryCount,this._geometryCount++,r.push(s)),this.setGeometryAt(l,t),this._nextIndexStart=s.indexStart+s.reservedIndexCount,this._nextVertexStart=s.vertexStart+s.reservedVertexCount,l}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,s=n.getIndex()!==null,r=n.getIndex(),a=e.getIndex(),o=this._geometryInfo[t];if(s&&a.count>o.reservedIndexCount||e.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=e.getAttribute("position").count;for(let h in n.attributes){let u=e.getAttribute(h),f=n.getAttribute(h);E_(u,f,l);let d=u.itemSize;for(let p=u.count,v=c;p<v;p++){let m=l+p;for(let g=0;g<d;g++)f.setComponent(m,g,0)}f.needsUpdate=!0,f.addUpdateRange(l*d,c*d)}if(s){let h=o.indexStart,u=o.reservedIndexCount;o.indexCount=e.getIndex().count;for(let f=0;f<a.count;f++)r.setX(h+f,l+a.getX(f));for(let f=a.count,d=u;f<d;f++)r.setX(h+f,l);r.needsUpdate=!0,r.addUpdateRange(h,o.reservedIndexCount)}return o.start=s?o.indexStart:o.vertexStart,o.count=s?o.indexCount:o.vertexCount,o.boundingBox=null,e.boundingBox!==null&&(o.boundingBox=e.boundingBox.clone()),o.boundingSphere=null,e.boundingSphere!==null&&(o.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let n=this._instanceInfo;for(let s=0,r=n.length;s<r;s++)n[s].active&&n[s].geometryIndex===t&&this.deleteInstance(s);return e[t].active=!1,Um(this._availableGeometryIds,t),this._visibilityChanged=!0,this}deleteInstance(t){return this.validateInstanceId(t),this._instanceInfo[t].active=!1,Um(this._availableInstanceIds,t),this._visibilityChanged=!0,this}optimize(){let t=0,e=0,n=this._geometryInfo,s=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let l=s[a],c=n[l];if(c.active!==!1){if(r.index!==null){if(c.indexStart!==e){let{indexStart:h,vertexStart:u,reservedIndexCount:f}=c,d=r.index,p=d.array,v=t-u;for(let m=h;m<h+f;m++)p[m]=p[m]+v;d.array.copyWithin(e,h,h+f),d.addUpdateRange(e,f),d.needsUpdate=!0,c.indexStart=e}e+=c.reservedIndexCount}if(c.vertexStart!==t){let{vertexStart:h,reservedVertexCount:u}=c,f=r.attributes;for(let d in f){let p=f[d],{array:v,itemSize:m}=p;v.copyWithin(t*m,h*m,(h+u)*m),p.addUpdateRange(t*m,u*m),p.needsUpdate=!0}c.vertexStart=t}t+=c.reservedVertexCount,c.start=r.index?c.indexStart:c.vertexStart}}return this._nextIndexStart=e,this._nextVertexStart=t,this._visibilityChanged=!0,this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[t];if(s.boundingBox===null){let r=new pn,a=n.index,o=n.attributes.position;for(let l=s.start,c=s.start+s.count;l<c;l++){let h=l;a&&(h=a.getX(h)),r.expandByPoint(Ld.fromBufferAttribute(o,h))}s.boundingBox=r}return e.copy(s.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[t];if(s.boundingSphere===null){let r=new cn;this.getBoundingBoxAt(t,Ih),Ih.getCenter(r.center);let a=n.index,o=n.attributes.position,l=0;for(let c=s.start,h=s.start+s.count;c<h;c++){let u=c;a&&(u=a.getX(u)),Ld.fromBufferAttribute(o,u),l=Math.max(l,r.center.distanceToSquared(Ld))}r.radius=Math.sqrt(l),s.boundingSphere=r}return e.copy(s.boundingSphere),e}setMatrixAt(t,e){this.validateInstanceId(t);let n=this._matricesTexture,s=this._matricesTexture.image.data;return e.toArray(s,t*16),n.needsUpdate=!0,this}getMatrixAt(t,e){return this.validateInstanceId(t),e.fromArray(this._matricesTexture.image.data,t*16)}setColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null&&this._initColorsTexture(),e.toArray(this._colorsTexture.image.data,t*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null?e.isVector4?e.set(1,1,1,1):e.setRGB(1,1,1):e.fromArray(this._colorsTexture.image.data,t*4)}setVisibleAt(t,e){return this.validateInstanceId(t),this._instanceInfo[t].visible===e?this:(this._instanceInfo[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){return this.validateInstanceId(t),this._instanceInfo[t].visible}setGeometryIdAt(t,e){return this.validateInstanceId(t),this.validateGeometryId(e),this._instanceInfo[t].geometryIndex=e,this._visibilityChanged=!0,this}getGeometryIdAt(t){return this.validateInstanceId(t),this._instanceInfo[t].geometryIndex}getGeometryRangeAt(t,e={}){this.validateGeometryId(t);let n=this._geometryInfo[t];return e.vertexStart=n.vertexStart,e.vertexCount=n.vertexCount,e.reservedVertexCount=n.reservedVertexCount,e.indexStart=n.indexStart,e.indexCount=n.indexCount,e.reservedIndexCount=n.reservedIndexCount,e.start=n.start,e.count=n.count,e}setInstanceCount(t){let e=this._availableInstanceIds,n=this._instanceInfo;for(e.sort(y_);e[e.length-1]===n.length-1;)n.pop(),e.pop();if(t<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let s=new Int32Array(t),r=new Int32Array(t);Ui(this._multiDrawCounts,s),Ui(this._multiDrawStarts,r),this._multiDrawCounts=s,this._multiDrawStarts=r;let a=new Int32Array(t),o=new Int32Array(t),l=new Int32Array(t);Ui(this._mergedDrawCounts,a),Ui(this._mergedDrawStarts,o),Ui(this._mergedDrawInstanceCounts,l),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=l,this._maxInstanceCount=t;let c=this._indirectTexture,h=this._matricesTexture,u=this._colorsTexture;c.dispose(),this._indirectTexture=this._createIndirectTexture(),Ui(c.image.data,this._indirectTexture.image.data),this._disposeIndirectTextures(),h.dispose(),this._initMatricesTexture(),Ui(h.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),Ui(u.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(t,e){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(l=>l.indexStart+l.reservedIndexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new he,this._initializeGeometry(r));let a=this.geometry;r.index&&Ui(r.index.array,a.index.array);for(let o in r.attributes)Ui(r.attributes[o].array,a.attributes[o].array);this._visibilityChanged=!0}raycast(t,e){let n=this._instanceInfo,s=this._geometryInfo,r=this.matrixWorld,a=this.geometry;if(this.boundingSphere===null&&this.computeBoundingSphere(),Ni.copy(this.boundingSphere),Ni.applyMatrix4(r),t.ray.intersectsSphere(Ni)!==!1){Ln.material=this.material,Ln.geometry.index=a.index,Ln.geometry.attributes=a.attributes,Ln.geometry.boundingBox===null&&(Ln.geometry.boundingBox=new pn),Ln.geometry.boundingSphere===null&&(Ln.geometry.boundingSphere=new cn);for(let o=0,l=n.length;o<l;o++){if(!n[o].visible||!n[o].active)continue;let c=n[o].geometryIndex,h=s[c];Ln.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,Ln.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,Ln.geometry.boundingBox),this.getBoundingSphereAt(c,Ln.geometry.boundingSphere),Ln.raycast(t,Ph);for(let u=0,f=Ph.length;u<f;u++){let d=Ph[u];d.object=this,d.batchId=o,e.push(d)}Ph.length=0}Ln.material=null,Ln.geometry.index=null,Ln.geometry.attributes={},Ln.geometry.setDrawRange(0,1/0)}}copy(t,e){return super.copy(t,e),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this.customSort=t.customSort,this._geometryInfo=t._geometryInfo.map(n=>({...n,boundingBox:n.boundingBox!==null?n.boundingBox.clone():null,boundingSphere:n.boundingSphere!==null?n.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(n=>({...n})),this._availableInstanceIds=t._availableInstanceIds.slice(),this._availableGeometryIds=t._availableGeometryIds.slice(),this._nextIndexStart=t._nextIndexStart,this._nextVertexStart=t._nextVertexStart,this._geometryCount=t._geometryCount,this._visibilityChanged=!0,this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._multiDrawBytesPerElement=t._multiDrawBytesPerElement,this._mergedDrawCounts=t._mergedDrawCounts.slice(),this._mergedDrawStarts=t._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=t._mergedDrawInstanceCounts.slice(),this._multiDrawCount=t._multiDrawCount,this._mergedDrawCount=t._mergedDrawCount,this._indirectTexture=t._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),t._colorsTexture!==null?(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()):this._colorsTexture=null,this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null),this._disposeIndirectTextures()}_disposeIndirectTextures(){for(let t of this._indirectTextures)t!==void 0&&t.dispose();this._indirectTextures=[]}_updateDrawParameters(t,e,n,s="multiDraw",r=this._indirectTexture){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=e.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,l=1;n.wireframe&&(l=2,o=e.attributes.position.count>65535?4:2);let c=this._instanceInfo,h=this._multiDrawStarts,u=this._multiDrawCounts,f=this._mergedDrawStarts,d=this._mergedDrawCounts,p=this._mergedDrawInstanceCounts,v=this._geometryInfo,m=this.perObjectFrustumCulled,g=r.image.data,y=t.isArrayCamera?T_:w_;m&&(t.isArrayCamera?y.setFromArrayCamera(t):(Hn.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).multiply(this.matrixWorld),y.setFromProjectionMatrix(Hn,t.coordinateSystem,t.reversedDepth)));let T=0,b=0;if(this.sortObjects){Hn.copy(this.matrixWorld).invert(),p0.setFromMatrixPosition(t.matrixWorld).applyMatrix4(Hn),m0.set(0,0,-1).transformDirection(t.matrixWorld).transformDirection(Hn);for(let x=0,w=c.length;x<w;x++)if(c[x].visible&&c[x].active){let I=c[x].geometryIndex;this.getMatrixAt(x,Hn),this.getBoundingSphereAt(I,Ni).applyMatrix4(Hn);let R=!1;if(m&&(R=!y.intersectsSphere(Ni)),!R){let N=v[I],B=A_.subVectors(Ni.center,p0).dot(m0);Dd.push(N.start,N.count,B,x)}}let S=Dd.list,M=this.customSort;M===null?S.sort(n.transparent?S_:M_):M.call(this,S,t);for(let x=0,w=S.length;x<w;x++){let I=S[x],R=I.start*o*l,N=I.count*l;s==="merged"?b>0&&f[b-1]===R&&d[b-1]===N?p[b-1]++:(f[b]=R,d[b]=N,p[b]=1,b++):(h[T]=R,u[T]=N),g[T]=I.index,T++}Dd.reset()}else for(let S=0,M=c.length;S<M;S++)if(c[S].visible&&c[S].active){let x=c[S].geometryIndex,w=!1;if(m&&(this.getMatrixAt(S,Hn),this.getBoundingSphereAt(x,Ni).applyMatrix4(Hn),w=!y.intersectsSphere(Ni)),!w){let I=v[x],R=I.start*o*l,N=I.count*l;s==="merged"?b>0&&f[b-1]===R&&d[b-1]===N?p[b-1]++:(f[b]=R,d[b]=N,p[b]=1,b++):(h[T]=R,u[T]=N),g[T]=S,T++}}r.needsUpdate=!0,this._multiDrawCount=T,this._mergedDrawCount=b,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(t,e,n,s,r){t.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,s,r)}onBeforeShadow(t,e,n,s,r,a){t.isWebGPURenderer!==!0&&this._updateDrawParameters(s,r,a)}},Sn=class extends un{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new St(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},lu=new C,cu=new C,g0=new te,No=new ls,Lh=new cn,Nd=new C,x0=new C,yi=class extends Me{constructor(t=new he,e=new Sn){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)lu.fromBufferAttribute(e,s-1),cu.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=lu.distanceTo(cu);t.setAttribute("lineDistance",new Dt(n,1))}else Ft("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Lh.copy(n.boundingSphere),Lh.applyMatrix4(s),Lh.radius+=r,t.ray.intersectsSphere(Lh)===!1)return;g0.copy(s).invert(),No.copy(t.ray).applyMatrix4(g0);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let v=d,m=p-1;v<m;v+=c){let g=h.getX(v),y=h.getX(v+1),T=Dh(this,t,No,l,g,y,v);T&&e.push(T)}if(this.isLineLoop){let v=h.getX(p-1),m=h.getX(d),g=Dh(this,t,No,l,v,m,p-1);g&&e.push(g)}}else{let d=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let v=d,m=p-1;v<m;v+=c){let g=Dh(this,t,No,l,v,v+1,v);g&&e.push(g)}if(this.isLineLoop){let v=Dh(this,t,No,l,p-1,d,p-1);v&&e.push(v)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Dh(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(lu.fromBufferAttribute(o,s),cu.fromBufferAttribute(o,r),e.distanceSqToSegment(lu,cu,Nd,x0)>n)return;Nd.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Nd);if(!(c<t.near||c>t.far))return{distance:c,point:x0.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var _0=new C,v0=new C,Qn=class extends yi{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)_0.fromBufferAttribute(e,s),v0.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+_0.distanceTo(v0);t.setAttribute("lineDistance",new Dt(n,1))}else Ft("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},il=class extends yi{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Ra=class extends un{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new St(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},y0=new te,Yd=new ls,Nh=new cn,Uh=new C,sl=class extends Me{constructor(t=new he,e=new Ra){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Nh.copy(n.boundingSphere),Nh.applyMatrix4(s),Nh.radius+=r,t.ray.intersectsSphere(Nh)===!1)return;y0.copy(s).invert(),Yd.copy(t.ray).applyMatrix4(y0);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=f,v=d;p<v;p++){let m=c.getX(p);Uh.fromBufferAttribute(u,m),M0(Uh,m,l,s,t,e,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let p=f,v=d;p<v;p++)Uh.fromBufferAttribute(u,p),M0(Uh,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function M0(i,t,e,n,s,r,a){let o=Yd.distanceSqToPoint(i);if(o<e){let l=new C;Yd.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var rl=class extends nn{constructor(t,e,n,s,r=$e,a=$e,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function u(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u))}clone(){return new this.constructor(this.image).copy(this)}update(){let t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}},hu=class extends rl{constructor(t,e,n,s,r,a,o,l){super({},t,e,n,s,r,a,o,l),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(t){this.image=t,this.needsUpdate=!0}},uu=class extends nn{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Xe,this.minFilter=Xe,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new Kn(Object.assign({},t.image)),this}},Mr=class extends nn{constructor(t=[],e,n,s,r,a,o,l,c,h,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},fu=class extends Mr{constructor(t,e,n,s,r,a){super(t,e,n,r,a),this.isCompressedArrayTexture=!0,this.image.depth=s,this.wrapR=Fn,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},du=class extends Mr{constructor(t,e,n){super(void 0,t[0].width,t[0].height,e,n,li),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=t}},Ls=class extends nn{constructor(t=[],e=li,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ds=class extends nn{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},pu=class extends nn{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isHTMLTexture=!0,this.generateMipmaps=!1,this.needsUpdate=!0;let h=t?t.parentNode:null;h!==null&&"requestPaint"in h&&(h.onpaint=()=>{this.needsUpdate=!0},h.requestPaint())}dispose(){let t=this.image?this.image.parentNode:null;t!==null&&"onpaint"in t&&(t.onpaint=null),super.dispose()}},Bi=class extends nn{constructor(t,e,n=ti,s,r,a,o=Xe,l=Xe,c,h=vi,u=1){if(h!==vi&&h!==Ei)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Kn(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ca=class extends Bi{constructor(t,e=ti,n=li,s,r,a=Xe,o=Xe,l,c=vi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ia=class extends nn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},zi=class i extends he{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,s,a,2),p("x","z","y",1,-1,t,n,-e,s,a,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Dt(c,3)),this.setAttribute("normal",new Dt(h,3)),this.setAttribute("uv",new Dt(u,2));function p(v,m,g,y,T,b,S,M,x,w,I){let R=b/x,N=S/w,B=b/2,U=S/2,z=M/2,q=x+1,nt=w+1,V=0,ct=0,K=new C;for(let ht=0;ht<nt;ht++){let Rt=ht*N-U;for(let kt=0;kt<q;kt++){let fe=kt*R-B;K[v]=fe*y,K[m]=Rt*T,K[g]=z,c.push(K.x,K.y,K.z),K[v]=0,K[m]=0,K[g]=M>0?1:-1,h.push(K.x,K.y,K.z),u.push(kt/x),u.push(1-ht/w),V+=1}}for(let ht=0;ht<w;ht++)for(let Rt=0;Rt<x;Rt++){let kt=f+Rt+q*ht,fe=f+Rt+q*(ht+1),it=f+(Rt+1)+q*(ht+1),Nt=f+(Rt+1)+q*ht;l.push(kt,fe,Nt),l.push(fe,it,Nt),ct+=6}o.addGroup(d,ct,I),d+=ct,f+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},al=class i extends he{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,f=e,d=2*u+f,p=n*2+r,v=s+1,m=new C,g=new C;for(let y=0;y<=p;y++){let T=0,b=0,S=0,M=0;if(y<=n){let I=y/n,R=I*Math.PI/2;b=-h-t*Math.cos(R),S=t*Math.sin(R),M=-t*Math.cos(R),T=I*u}else if(y<=n+r){let I=(y-n)/r;b=-h+I*e,S=t,M=0,T=u+I*f}else{let I=(y-n-r)/n,R=I*Math.PI/2;b=h+t*Math.sin(R),S=t*Math.cos(R),M=t*Math.sin(R),T=u+f+I*u}let x=Math.max(0,Math.min(1,T/d)),w=0;y===0?w=-.5/s:y===p&&(w=.5/s);for(let I=0;I<=s;I++){let R=I/s,N=R*Math.PI*2,B=Math.sin(N),U=Math.cos(N);g.x=-S*U,g.y=b,g.z=S*B,o.push(g.x,g.y,g.z),m.set(-S*U,M,S*B),m.normalize(),l.push(m.x,m.y,m.z),c.push(R+w,x)}if(y>0){let I=(y-1)*v;for(let R=0;R<s;R++){let N=I+R,B=I+R+1,U=y*v+R,z=y*v+R+1;a.push(N,B,U),a.push(B,z,U)}}}this.setIndex(a),this.setAttribute("position",new Dt(o,3)),this.setAttribute("normal",new Dt(l,3)),this.setAttribute("uv",new Dt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ol=class i extends he{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new C,h=new tt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Dt(a,3)),this.setAttribute("normal",new Dt(o,3)),this.setAttribute("uv",new Dt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ai=class i extends he{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,v=[],m=n/2,g=0;y(),a===!1&&(t>0&&T(!0),e>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new Dt(u,3)),this.setAttribute("normal",new Dt(f,3)),this.setAttribute("uv",new Dt(d,2));function y(){let b=new C,S=new C,M=0,x=(e-t)/n;for(let w=0;w<=r;w++){let I=[],R=w/r,N=R*(e-t)+t;for(let B=0;B<=s;B++){let U=B/s,z=U*l+o,q=Math.sin(z),nt=Math.cos(z);S.x=N*q,S.y=-R*n+m,S.z=N*nt,u.push(S.x,S.y,S.z),b.set(q,x,nt).normalize(),f.push(b.x,b.y,b.z),d.push(U,1-R),I.push(p++)}v.push(I)}for(let w=0;w<s;w++)for(let I=0;I<r;I++){let R=v[I][w],N=v[I+1][w],B=v[I+1][w+1],U=v[I][w+1];(t>0||I!==0)&&(h.push(R,N,U),M+=3),(e>0||I!==r-1)&&(h.push(N,B,U),M+=3)}c.addGroup(g,M,0),g+=M}function T(b){let S=p,M=new tt,x=new C,w=0,I=b===!0?t:e,R=b===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,m*R,0),f.push(0,R,0),d.push(.5,.5),p++;let N=p;for(let B=0;B<=s;B++){let z=B/s*l+o,q=Math.cos(z),nt=Math.sin(z);x.x=I*nt,x.y=m*R,x.z=I*q,u.push(x.x,x.y,x.z),f.push(0,R,0),M.x=q*.5+.5,M.y=nt*.5*R+.5,d.push(M.x,M.y),p++}for(let B=0;B<s;B++){let U=S+B,z=N+B;b===!0?h.push(z,z+1,U):h.push(z+1,z,U),w+=3}c.addGroup(g,w,b===!0?1:2),g+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ns=class i extends ai{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},cs=class i extends he{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new Dt(r,3)),this.setAttribute("normal",new Dt(r.slice(),3)),this.setAttribute("uv",new Dt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let T=new C,b=new C,S=new C;for(let M=0;M<e.length;M+=3)d(e[M+0],T),d(e[M+1],b),d(e[M+2],S),l(T,b,S,y)}function l(y,T,b,S){let M=S+1,x=[];for(let w=0;w<=M;w++){x[w]=[];let I=y.clone().lerp(b,w/M),R=T.clone().lerp(b,w/M),N=M-w;for(let B=0;B<=N;B++)B===0&&w===M?x[w][B]=I:x[w][B]=I.clone().lerp(R,B/N)}for(let w=0;w<M;w++)for(let I=0;I<2*(M-w)-1;I++){let R=Math.floor(I/2);I%2===0?(f(x[w][R+1]),f(x[w+1][R]),f(x[w][R])):(f(x[w][R+1]),f(x[w+1][R+1]),f(x[w+1][R]))}}function c(y){let T=new C;for(let b=0;b<r.length;b+=3)T.x=r[b+0],T.y=r[b+1],T.z=r[b+2],T.normalize().multiplyScalar(y),r[b+0]=T.x,r[b+1]=T.y,r[b+2]=T.z}function h(){let y=new C;for(let T=0;T<r.length;T+=3){y.x=r[T+0],y.y=r[T+1],y.z=r[T+2];let b=m(y)/2/Math.PI+.5,S=g(y)/Math.PI+.5;a.push(b,1-S)}p(),u()}function u(){for(let y=0;y<a.length;y+=6){let T=a[y+0],b=a[y+2],S=a[y+4],M=Math.max(T,b,S),x=Math.min(T,b,S);M>.9&&x<.1&&(T<.2&&(a[y+0]+=1),b<.2&&(a[y+2]+=1),S<.2&&(a[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,T){let b=y*3;T.x=t[b+0],T.y=t[b+1],T.z=t[b+2]}function p(){let y=new C,T=new C,b=new C,S=new C,M=new tt,x=new tt,w=new tt;for(let I=0,R=0;I<r.length;I+=9,R+=6){y.set(r[I+0],r[I+1],r[I+2]),T.set(r[I+3],r[I+4],r[I+5]),b.set(r[I+6],r[I+7],r[I+8]),M.set(a[R+0],a[R+1]),x.set(a[R+2],a[R+3]),w.set(a[R+4],a[R+5]),S.copy(y).add(T).add(b).divideScalar(3);let N=m(S);v(M,R+0,y,N),v(x,R+2,T,N),v(w,R+4,b,N)}}function v(y,T,b,S){S<0&&y.x===1&&(a[T]=y.x-1),b.x===0&&b.z===0&&(a[T]=S/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}},Sr=class i extends cs{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Fh=new C,Oh=new C,Ud=new C,Bh=new Is,ll=class extends he{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let s=Math.pow(10,4),r=Math.cos(ur*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),f=new Map,d=[];for(let p=0;p<l;p+=3){a?(c[0]=a.getX(p),c[1]=a.getX(p+1),c[2]=a.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:v,b:m,c:g}=Bh;if(v.fromBufferAttribute(o,c[0]),m.fromBufferAttribute(o,c[1]),g.fromBufferAttribute(o,c[2]),Bh.getNormal(Ud),u[0]=`${Math.round(v.x*s)},${Math.round(v.y*s)},${Math.round(v.z*s)}`,u[1]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,u[2]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let y=0;y<3;y++){let T=(y+1)%3,b=u[y],S=u[T],M=Bh[h[y]],x=Bh[h[T]],w=`${b}_${S}`,I=`${S}_${b}`,R=f.get(I);R?(Ud.dot(R.normal)<=r&&(d.push(M.x,M.y,M.z),d.push(x.x,x.y,x.z)),f.set(I,null)):f.has(w)||f.set(w,{index0:c[y],index1:c[T],normal:Ud.clone()})}}for(let p of f.values())if(p){let{index0:v,index1:m}=p;Fh.fromBufferAttribute(o,v),Oh.fromBufferAttribute(o,m),d.push(Fh.x,Fh.y,Fh.z),d.push(Oh.x,Oh.y,Oh.z)}this.setAttribute("position",new Dt(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},qn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ft("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new tt:new C);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new C,s=[],r=[],a=[],o=new C,l=new te;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new C)}r[0]=new C,a[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(oe(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(oe(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},br=class extends qn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new tt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},cl=class extends br{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function qp(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var S0=new C,b0=new C,Fd=new qp,Od=new qp,Bd=new qp,hl=class extends qn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new C){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(b0.subVectors(s[0],s[1]).add(s[0]),c=b0);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(S0.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=S0),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),v=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);v<1e-4&&(v=1),p<1e-4&&(p=v),m<1e-4&&(m=v),Fd.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,v,m),Od.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,v,m),Bd.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,v,m)}else this.curveType==="catmullrom"&&(Fd.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Od.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Bd.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Fd.calc(l),Od.calc(l),Bd.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new C().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function w0(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function R_(i,t){let e=1-i;return e*e*t}function C_(i,t){return 2*(1-i)*i*t}function I_(i,t){return i*i*t}function zo(i,t,e,n){return R_(i,t)+C_(i,e)+I_(i,n)}function P_(i,t){let e=1-i;return e*e*e*t}function L_(i,t){let e=1-i;return 3*e*e*i*t}function D_(i,t){return 3*(1-i)*i*i*t}function N_(i,t){return i*i*i*t}function ko(i,t,e,n,s){return P_(i,t)+L_(i,e)+D_(i,n)+N_(i,s)}var Pa=class extends qn{constructor(t=new tt,e=new tt,n=new tt,s=new tt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new tt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ko(t,s.x,r.x,a.x,o.x),ko(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ul=class extends qn{constructor(t=new C,e=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ko(t,s.x,r.x,a.x,o.x),ko(t,s.y,r.y,a.y,o.y),ko(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},La=class extends qn{constructor(t=new tt,e=new tt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new tt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new tt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},fl=class extends qn{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Da=class extends qn{constructor(t=new tt,e=new tt,n=new tt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new tt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(zo(t,s.x,r.x,a.x),zo(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Na=class extends qn{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(zo(t,s.x,r.x,a.x),zo(t,s.y,r.y,a.y),zo(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ua=class extends qn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new tt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(w0(o,l.x,c.x,h.x,u.x),w0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new tt().fromArray(s))}return this}},mu=Object.freeze({__proto__:null,ArcCurve:cl,CatmullRomCurve3:hl,CubicBezierCurve:Pa,CubicBezierCurve3:ul,EllipseCurve:br,LineCurve:La,LineCurve3:fl,QuadraticBezierCurve:Da,QuadraticBezierCurve3:Na,SplineCurve:Ua}),dl=class extends qn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new mu[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new mu[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},ki=class extends dl{constructor(t){super(),this.type="Path",this.currentPoint=new tt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new La(this.currentPoint.clone(),new tt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Da(this.currentPoint.clone(),new tt(t,e),new tt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new Pa(this.currentPoint.clone(),new tt(t,e),new tt(n,s),new tt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Ua(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new br(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},jn=class extends ki{constructor(t){super(t),this.uuid=ci(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new ki().fromJSON(s))}return this}};function U_(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Qg(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=k_(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let h=o,u=l;for(let f=e;f<s;f+=e){let d=i[f],p=i[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return pl(r,a,e,o,l,c,0),a}function Qg(i,t,e,n,s){let r;if(s===K_(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=T0(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=T0(a/n|0,i[a],i[a+1],r);return r&&Fa(r,r.next)&&(gl(r),r=r.next),r}function wr(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Fa(e,e.next)||Qe(e.prev,e,e.next)===0)){if(gl(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function pl(i,t,e,n,s,r,a){if(!i)return;!a&&r&&X_(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?O_(i,n,s,r):F_(i)){t.push(l.i,i.i,c.i),gl(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=B_(wr(i),t),pl(i,t,e,n,s,r,2)):a===2&&z_(i,t,e,n,s,r):pl(wr(i),t,e,n,s,r,1);break}}}function F_(i){let t=i.prev,e=i,n=i.next;if(Qe(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(s,r,a),u=Math.min(o,l,c),f=Math.max(s,r,a),d=Math.max(o,l,c),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&Uo(s,o,r,l,a,c,p.x,p.y)&&Qe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function O_(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Qe(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),v=Math.max(o,l,c),m=Math.max(h,u,f),g=Zd(d,p,t,e,n),y=Zd(v,m,t,e,n),T=i.prevZ,b=i.nextZ;for(;T&&T.z>=g&&b&&b.z<=y;){if(T.x>=d&&T.x<=v&&T.y>=p&&T.y<=m&&T!==s&&T!==a&&Uo(o,h,l,u,c,f,T.x,T.y)&&Qe(T.prev,T,T.next)>=0||(T=T.prevZ,b.x>=d&&b.x<=v&&b.y>=p&&b.y<=m&&b!==s&&b!==a&&Uo(o,h,l,u,c,f,b.x,b.y)&&Qe(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;T&&T.z>=g;){if(T.x>=d&&T.x<=v&&T.y>=p&&T.y<=m&&T!==s&&T!==a&&Uo(o,h,l,u,c,f,T.x,T.y)&&Qe(T.prev,T,T.next)>=0)return!1;T=T.prevZ}for(;b&&b.z<=y;){if(b.x>=d&&b.x<=v&&b.y>=p&&b.y<=m&&b!==s&&b!==a&&Uo(o,h,l,u,c,f,b.x,b.y)&&Qe(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function B_(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Fa(n,s)&&t1(n,e,e.next,s)&&ml(n,s)&&ml(s,n)&&(t.push(n.i,e.i,s.i),gl(e),gl(e.next),e=i=s),e=e.next}while(e!==i);return wr(e)}function z_(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Z_(a,o)){let l=e1(a,o);a=wr(a,a.next),l=wr(l,l.next),pl(a,t,e,n,s,r,0),pl(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function k_(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=Qg(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Y_(c))}s.sort(G_);for(let r=0;r<s.length;r++)e=V_(s[r],e);return e}function G_(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function V_(i,t){let e=H_(i,t);if(!e)return t;let n=e1(e,i);return wr(n,n.next),wr(e,e.next)}function H_(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(Fa(i,e))return e;do{if(Fa(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&jg(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);ml(e,i)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&W_(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function W_(i,t){return Qe(i.prev,i,t.prev)<0&&Qe(t.next,i,i.next)<0}function X_(i,t,e,n){let s=i;do s.z===0&&(s.z=Zd(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,q_(s)}function q_(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Zd(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Y_(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function jg(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Uo(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&jg(i,t,e,n,s,r,a,o)}function Z_(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!J_(i,t)&&(ml(i,t)&&ml(t,i)&&$_(i,t)&&(Qe(i.prev,i,t.prev)||Qe(i,t.prev,t))||Fa(i,t)&&Qe(i.prev,i,i.next)>0&&Qe(t.prev,t,t.next)>0)}function Qe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Fa(i,t){return i.x===t.x&&i.y===t.y}function t1(i,t,e,n){let s=kh(Qe(i,t,e)),r=kh(Qe(i,t,n)),a=kh(Qe(e,n,i)),o=kh(Qe(e,n,t));return!!(s!==r&&a!==o||s===0&&zh(i,e,t)||r===0&&zh(i,n,t)||a===0&&zh(e,i,n)||o===0&&zh(e,t,n))}function zh(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function kh(i){return i>0?1:i<0?-1:0}function J_(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&t1(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function ml(i,t){return Qe(i.prev,i,i.next)<0?Qe(i,t,i.next)>=0&&Qe(i,i.prev,t)>=0:Qe(i,t,i.prev)<0||Qe(i,i.next,t)<0}function $_(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function e1(i,t){let e=Jd(i.i,i.x,i.y),n=Jd(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function T0(i,t,e,n){let s=Jd(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function gl(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Jd(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function K_(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var $d=class{static triangulate(t,e,n=2){return U_(t,e,n)}},si=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];A0(t),E0(n,t);let a=t.length;e.forEach(A0);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,E0(n,e[l]);let o=$d.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function A0(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function E0(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Tr=class i extends he{constructor(t=new jn([new tt(.5,.5),new tt(-.5,.5),new tt(-.5,-.5),new tt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new Dt(s,3)),this.setAttribute("uv",new Dt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Q_,T,b=!1,S,M,x,w;if(g){T=g.getSpacedPoints(h),b=!0,f=!1;let Q=g.isCatmullRomCurve3?g.closed:!1;S=g.computeFrenetFrames(h,Q),M=new C,x=new C,w=new C}f||(m=0,d=0,p=0,v=0);let I=o.extractPoints(c),R=I.shape,N=I.holes;!si.isClockWise(R)&&(R=R.reverse());for(let Q=0,xt=N.length;Q<xt;Q++){let _t=N[Q];si.isClockWise(_t)&&(N[Q]=_t.reverse())}function U(Q){let _t=10000000000000001e-36,Ht=Q[0];for(let Tt=1;Tt<=Q.length;Tt++){let de=Tt%Q.length,Qt=Q[de],xe=Qt.x-Ht.x,Se=Qt.y-Ht.y,Ce=xe*xe+Se*Se,O=Math.max(Math.abs(Qt.x),Math.abs(Qt.y),Math.abs(Ht.x),Math.abs(Ht.y)),an=_t*O*O;if(Ce<=an){Q.splice(de,1),Tt--;continue}Ht=Qt}}U(R),N.forEach(U);let z=N.length,q=R;for(let Q=0;Q<z;Q++){let xt=N[Q];R=R.concat(xt)}function nt(Q,xt,_t){return xt||jt("ExtrudeGeometry: vec does not exist"),Q.clone().addScaledVector(xt,_t)}let V=R.length;function ct(Q,xt,_t){let Ht,Tt,de,Qt=Q.x-xt.x,xe=Q.y-xt.y,Se=_t.x-Q.x,Ce=_t.y-Q.y,O=Qt*Qt+xe*xe,an=Qt*Ce-xe*Se;if(Math.abs(an)>Number.EPSILON){let be=Math.sqrt(O),He=Math.sqrt(Se*Se+Ce*Ce),At=xt.x-xe/be,je=xt.y+Qt/be,re=_t.x-Ce/He,pe=_t.y+Se/He,P=((re-At)*Ce-(pe-je)*Se)/(Qt*Ce-xe*Se);Ht=At+Qt*P-Q.x,Tt=je+xe*P-Q.y;let A=Ht*Ht+Tt*Tt;if(A<=2)return new tt(Ht,Tt);de=Math.sqrt(A/2)}else{let be=!1;Qt>Number.EPSILON?Se>Number.EPSILON&&(be=!0):Qt<-Number.EPSILON?Se<-Number.EPSILON&&(be=!0):Math.sign(xe)===Math.sign(Ce)&&(be=!0),be?(Ht=-xe,Tt=Qt,de=Math.sqrt(O)):(Ht=Qt,Tt=xe,de=Math.sqrt(O/2))}return new tt(Ht/de,Tt/de)}let K=[];for(let Q=0,xt=q.length,_t=xt-1,Ht=Q+1;Q<xt;Q++,_t++,Ht++)_t===xt&&(_t=0),Ht===xt&&(Ht=0),K[Q]=ct(q[Q],q[_t],q[Ht]);let ht=[],Rt,kt=K.concat();for(let Q=0,xt=z;Q<xt;Q++){let _t=N[Q];Rt=[];for(let Ht=0,Tt=_t.length,de=Tt-1,Qt=Ht+1;Ht<Tt;Ht++,de++,Qt++)de===Tt&&(de=0),Qt===Tt&&(Qt=0),Rt[Ht]=ct(_t[Ht],_t[de],_t[Qt]);ht.push(Rt),kt=kt.concat(Rt)}let fe;if(m===0)fe=si.triangulateShape(q,N);else{let Q=[],xt=[];for(let _t=0;_t<m;_t++){let Ht=_t/m,Tt=d*Math.cos(Ht*Math.PI/2),de=p*Math.sin(Ht*Math.PI/2)+v;for(let Qt=0,xe=q.length;Qt<xe;Qt++){let Se=nt(q[Qt],K[Qt],de);ut(Se.x,Se.y,-Tt),Ht===0&&Q.push(Se)}for(let Qt=0,xe=z;Qt<xe;Qt++){let Se=N[Qt];Rt=ht[Qt];let Ce=[];for(let O=0,an=Se.length;O<an;O++){let be=nt(Se[O],Rt[O],de);ut(be.x,be.y,-Tt),Ht===0&&Ce.push(be)}Ht===0&&xt.push(Ce)}}fe=si.triangulateShape(Q,xt)}let it=fe.length,Nt=p+v;for(let Q=0;Q<V;Q++){let xt=f?nt(R[Q],kt[Q],Nt):R[Q];b?(x.copy(S.normals[0]).multiplyScalar(xt.x),M.copy(S.binormals[0]).multiplyScalar(xt.y),w.copy(T[0]).add(x).add(M),ut(w.x,w.y,w.z)):ut(xt.x,xt.y,0)}for(let Q=1;Q<=h;Q++)for(let xt=0;xt<V;xt++){let _t=f?nt(R[xt],kt[xt],Nt):R[xt];b?(x.copy(S.normals[Q]).multiplyScalar(_t.x),M.copy(S.binormals[Q]).multiplyScalar(_t.y),w.copy(T[Q]).add(x).add(M),ut(w.x,w.y,w.z)):ut(_t.x,_t.y,u/h*Q)}for(let Q=m-1;Q>=0;Q--){let xt=Q/m,_t=d*Math.cos(xt*Math.PI/2),Ht=p*Math.sin(xt*Math.PI/2)+v;for(let Tt=0,de=q.length;Tt<de;Tt++){let Qt=nt(q[Tt],K[Tt],Ht);ut(Qt.x,Qt.y,u+_t)}for(let Tt=0,de=N.length;Tt<de;Tt++){let Qt=N[Tt];Rt=ht[Tt];for(let xe=0,Se=Qt.length;xe<Se;xe++){let Ce=nt(Qt[xe],Rt[xe],Ht);b?ut(Ce.x,Ce.y+T[h-1].y,T[h-1].x+_t):ut(Ce.x,Ce.y,u+_t)}}}Xt(),J();function Xt(){let Q=s.length/3;if(f){let xt=0,_t=V*xt;for(let Ht=0;Ht<it;Ht++){let Tt=fe[Ht];G(Tt[2]+_t,Tt[1]+_t,Tt[0]+_t)}xt=h+m*2,_t=V*xt;for(let Ht=0;Ht<it;Ht++){let Tt=fe[Ht];G(Tt[0]+_t,Tt[1]+_t,Tt[2]+_t)}}else{for(let xt=0;xt<it;xt++){let _t=fe[xt];G(_t[2],_t[1],_t[0])}for(let xt=0;xt<it;xt++){let _t=fe[xt];G(_t[0]+V*h,_t[1]+V*h,_t[2]+V*h)}}n.addGroup(Q,s.length/3-Q,0)}function J(){let Q=s.length/3,xt=0;j(q,xt),xt+=q.length;for(let _t=0,Ht=N.length;_t<Ht;_t++){let Tt=N[_t];j(Tt,xt),xt+=Tt.length}n.addGroup(Q,s.length/3-Q,1)}function j(Q,xt){let _t=Q.length;for(;--_t>=0;){let Ht=_t,Tt=_t-1;Tt<0&&(Tt=Q.length-1);for(let de=0,Qt=h+m*2;de<Qt;de++){let xe=V*de,Se=V*(de+1),Ce=xt+Ht+xe,O=xt+Tt+xe,an=xt+Tt+Se,be=xt+Ht+Se;st(Ce,O,an,be)}}}function ut(Q,xt,_t){l.push(Q),l.push(xt),l.push(_t)}function G(Q,xt,_t){bt(Q),bt(xt),bt(_t);let Ht=s.length/3,Tt=y.generateTopUV(n,s,Ht-3,Ht-2,Ht-1);Yt(Tt[0]),Yt(Tt[1]),Yt(Tt[2])}function st(Q,xt,_t,Ht){bt(Q),bt(xt),bt(Ht),bt(xt),bt(_t),bt(Ht);let Tt=s.length/3,de=y.generateSideWallUV(n,s,Tt-6,Tt-3,Tt-2,Tt-1);Yt(de[0]),Yt(de[1]),Yt(de[3]),Yt(de[1]),Yt(de[2]),Yt(de[3])}function bt(Q){s.push(l[Q*3+0]),s.push(l[Q*3+1]),s.push(l[Q*3+2])}function Yt(Q){r.push(Q.x),r.push(Q.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return j_(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new mu[s.type]().fromJSON(s)),new i(n,t.options)}},Q_={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new tt(r,a),new tt(o,l),new tt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[s*3],d=t[s*3+1],p=t[s*3+2],v=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new tt(a,1-l),new tt(c,1-u),new tt(f,1-p),new tt(v,1-g)]:[new tt(o,1-l),new tt(h,1-u),new tt(d,1-p),new tt(m,1-g)]}};function j_(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var xl=class i extends cs{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Mi=class i extends he{constructor(t=[new tt(0,-.5),new tt(.5,0),new tt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=oe(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new C,f=new tt,d=new C,p=new C,v=new C,m=0,g=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,v.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:v.normalize(),l.push(v.x,v.y,v.z);break;default:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,p.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),l.push(d.x,d.y,d.z),v.copy(p)}for(let y=0;y<=e;y++){let T=n+y*h*s,b=Math.sin(T),S=Math.cos(T);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*b,u.y=t[M].y,u.z=t[M].x*S,a.push(u.x,u.y,u.z),f.x=y/e,f.y=M/(t.length-1),o.push(f.x,f.y);let x=l[3*M+0]*b,w=l[3*M+1],I=l[3*M+0]*S;c.push(x,w,I)}}for(let y=0;y<e;y++)for(let T=0;T<t.length-1;T++){let b=T+y*t.length,S=b,M=b+t.length,x=b+t.length+1,w=b+1;r.push(S,M,w),r.push(x,w,M)}this.setIndex(r),this.setAttribute("position",new Dt(a,3)),this.setAttribute("uv",new Dt(o,2)),this.setAttribute("normal",new Dt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}},Oa=class i extends cs{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Si=class i extends he{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,f=e/l,d=[],p=[],v=[],m=[];for(let g=0;g<h;g++){let y=g*f-a;for(let T=0;T<c;T++){let b=T*u-r;p.push(b,-y,0),v.push(0,0,1),m.push(T/o),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){let T=y+c*g,b=y+c*(g+1),S=y+1+c*(g+1),M=y+1+c*g;d.push(T,b,M),d.push(b,S,M)}this.setIndex(d),this.setAttribute("position",new Dt(p,3)),this.setAttribute("normal",new Dt(v,3)),this.setAttribute("uv",new Dt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Us=class i extends he{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=t,f=(e-t)/s,d=new C,p=new tt;for(let v=0;v<=s;v++){for(let m=0;m<=n;m++){let g=r+m/n*a;d.x=u*Math.cos(g),d.y=u*Math.sin(g),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}u+=f}for(let v=0;v<s;v++){let m=v*(n+1);for(let g=0;g<n;g++){let y=g+m,T=y,b=y+n+1,S=y+n+2,M=y+1;o.push(T,b,M),o.push(b,S,M)}}this.setIndex(o),this.setAttribute("position",new Dt(l,3)),this.setAttribute("normal",new Dt(c,3)),this.setAttribute("uv",new Dt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},_l=class i extends he{constructor(t=new jn([new tt(0,.5),new tt(-.5,-.5),new tt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Dt(s,3)),this.setAttribute("normal",new Dt(r,3)),this.setAttribute("uv",new Dt(a,2));function c(h){let u=s.length/3,f=h.extractPoints(e),d=f.shape,p=f.holes;si.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=p.length;m<g;m++){let y=p[m];si.isClockWise(y)===!0&&(p[m]=y.reverse())}let v=si.triangulateShape(d,p);for(let m=0,g=p.length;m<g;m++){let y=p[m];d=d.concat(y)}for(let m=0,g=d.length;m<g;m++){let y=d[m];s.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let m=0,g=v.length;m<g;m++){let y=v[m],T=y[0]+u,b=y[1]+u,S=y[2]+u;n.push(T,b,S),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return tv(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];n.push(a)}return new i(n,t.curveSegments)}};function tv(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}var Gi=class i extends he{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new C,f=new C,d=[],p=[],v=[],m=[];for(let g=0;g<=n;g++){let y=[],T=g/n,b=a+T*o,S=t*Math.cos(b),M=Math.sqrt(t*t-S*S),x=0;g===0&&a===0?x=.5/e:g===n&&l===Math.PI&&(x=-.5/e);for(let w=0;w<=e;w++){let I=w/e,R=s+I*r;u.x=-M*Math.cos(R),u.y=S,u.z=M*Math.sin(R),p.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),m.push(I+x,1-T),y.push(c++)}h.push(y)}for(let g=0;g<n;g++)for(let y=0;y<e;y++){let T=h[g][y+1],b=h[g][y],S=h[g+1][y],M=h[g+1][y+1];(g!==0||a>0)&&d.push(T,b,M),(g!==n-1||l<Math.PI)&&d.push(b,S,M)}this.setIndex(d),this.setAttribute("position",new Dt(p,3)),this.setAttribute("normal",new Dt(v,3)),this.setAttribute("uv",new Dt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},vl=class i extends cs{constructor(t=1,e=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Ar=class i extends he{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],u=[],f=new C,d=new C,p=new C;for(let v=0;v<=n;v++){let m=a+v/n*o;for(let g=0;g<=s;g++){let y=g/s*r;d.x=(t+e*Math.cos(m))*Math.cos(y),d.y=(t+e*Math.cos(m))*Math.sin(y),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),f.x=t*Math.cos(y),f.y=t*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(v/n)}}for(let v=1;v<=n;v++)for(let m=1;m<=s;m++){let g=(s+1)*v+m-1,y=(s+1)*(v-1)+m-1,T=(s+1)*(v-1)+m,b=(s+1)*v+m;l.push(g,y,b),l.push(y,T,b)}this.setIndex(l),this.setAttribute("position",new Dt(c,3)),this.setAttribute("normal",new Dt(h,3)),this.setAttribute("uv",new Dt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},yl=class i extends he{constructor(t=1,e=.4,n=64,s=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:n,radialSegments:s,p:r,q:a},n=Math.floor(n),s=Math.floor(s);let o=[],l=[],c=[],h=[],u=new C,f=new C,d=new C,p=new C,v=new C,m=new C,g=new C;for(let T=0;T<=n;++T){let b=T/n*r*Math.PI*2;y(b,r,a,t,d),y(b+.01,r,a,t,p),m.subVectors(p,d),g.addVectors(p,d),v.crossVectors(m,g),g.crossVectors(v,m),v.normalize(),g.normalize();for(let S=0;S<=s;++S){let M=S/s*Math.PI*2,x=-e*Math.cos(M),w=e*Math.sin(M);u.x=d.x+(x*g.x+w*v.x),u.y=d.y+(x*g.y+w*v.y),u.z=d.z+(x*g.z+w*v.z),l.push(u.x,u.y,u.z),f.subVectors(u,d).normalize(),c.push(f.x,f.y,f.z),h.push(T/n),h.push(S/s)}}for(let T=1;T<=n;T++)for(let b=1;b<=s;b++){let S=(s+1)*(T-1)+(b-1),M=(s+1)*T+(b-1),x=(s+1)*T+b,w=(s+1)*(T-1)+b;o.push(S,M,w),o.push(M,x,w)}this.setIndex(o),this.setAttribute("position",new Dt(l,3)),this.setAttribute("normal",new Dt(c,3)),this.setAttribute("uv",new Dt(h,2));function y(T,b,S,M,x){let w=Math.cos(T),I=Math.sin(T),R=S/b*T,N=Math.cos(R);x.x=M*(2+N)*.5*w,x.y=M*(2+N)*I*.5,x.z=M*Math.sin(R)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},Ml=class i extends he{constructor(t=new Na(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new C,l=new C,c=new tt,h=new C,u=[],f=[],d=[],p=[];v(),this.setIndex(p),this.setAttribute("position",new Dt(u,3)),this.setAttribute("normal",new Dt(f,3)),this.setAttribute("uv",new Dt(d,2));function v(){for(let T=0;T<e;T++)m(T);m(r===!1?e:0),y(),g()}function m(T){h=t.getPointAt(T/e,h);let b=a.normals[T],S=a.binormals[T];for(let M=0;M<=s;M++){let x=M/s*Math.PI*2,w=Math.sin(x),I=-Math.cos(x);l.x=I*b.x+w*S.x,l.y=I*b.y+w*S.y,l.z=I*b.z+w*S.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function g(){for(let T=1;T<=e;T++)for(let b=1;b<=s;b++){let S=(s+1)*(T-1)+(b-1),M=(s+1)*T+(b-1),x=(s+1)*T+b,w=(s+1)*(T-1)+b;p.push(S,M,w),p.push(M,x,w)}}function y(){for(let T=0;T<=e;T++)for(let b=0;b<=s;b++)c.x=T/e,c.y=b/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new mu[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Sl=class extends he{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],n=new Set,s=new C,r=new C;if(t.index!==null){let a=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let u=l[c],f=u.start,d=u.count;for(let p=f,v=Math.min(o.count,f+d);p<v;p+=3)for(let m=0;m<3;m++){let g=o.getX(p+m),y=o.getX(p+(m+1)%3);s.fromBufferAttribute(a,g),r.fromBufferAttribute(a,y),R0(s,r,n)===!0&&(e.push(s.x,s.y,s.z),e.push(r.x,r.y,r.z))}}}else{let a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,u=3*o+(c+1)%3;s.fromBufferAttribute(a,h),r.fromBufferAttribute(a,u),R0(s,r,n)===!0&&(e.push(s.x,s.y,s.z),e.push(r.x,r.y,r.z))}}this.setAttribute("position",new Dt(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function R0(i,t,e){let n=`${i.x},${i.y},${i.z}-${t.x},${t.y},${t.z}`,s=`${t.x},${t.y},${t.z}-${i.x},${i.y},${i.z}`;return e.has(n)===!0||e.has(s)===!0?!1:(e.add(n),e.add(s),!0)}var C0=Object.freeze({__proto__:null,BoxGeometry:zi,CapsuleGeometry:al,CircleGeometry:ol,ConeGeometry:Ns,CylinderGeometry:ai,DodecahedronGeometry:Sr,EdgesGeometry:ll,ExtrudeGeometry:Tr,IcosahedronGeometry:xl,LatheGeometry:Mi,OctahedronGeometry:Oa,PlaneGeometry:Si,PolyhedronGeometry:cs,RingGeometry:Us,ShapeGeometry:_l,SphereGeometry:Gi,TetrahedronGeometry:vl,TorusGeometry:Ar,TorusKnotGeometry:yl,TubeGeometry:Ml,WireframeGeometry:Sl}),bl=class extends un{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new St(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};function zr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(I0(s))s.isRenderTargetTexture?(Ft("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(I0(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Dn(i){let t={};for(let e=0;e<i.length;e++){let n=zr(i[e]);for(let s in n)t[s]=n[s]}return t}function I0(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function ev(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Yp(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Te.workingColorSpace}var Hs={clone:zr,merge:Dn},nv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,iv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ye=class extends un{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=nv,this.fragmentShader=iv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=zr(t.uniforms),this.uniformsGroups=ev(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new St().setHex(s.value);break;case"v2":this.uniforms[n].value=new tt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new C().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Le().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ce().fromArray(s.value);break;case"m4":this.uniforms[n].value=new te().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ba=class extends Ye{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Yn=class extends un{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new St(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yi,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Fs=class extends Yn{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new tt(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new St(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new St(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new St(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return oe(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return Tn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){Tn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},wl=class extends un{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new St(16777215),this.specular=new St(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yi,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=Ja,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Tl=class extends un{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new St(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yi,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Al=class extends un{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yi,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}},El=class extends un{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yi,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=Ja,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},za=class extends un{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Dp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ka=class extends un{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Rl=class extends un{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new St(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yi,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this.fog=t.fog,this}},Cl=class extends Sn{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function xi(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ma(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function n1(i){function t(s,r){return i[s]-i[r]}let e=i.length,n=new Array(e);for(let s=0;s!==e;++s)n[s]=s;return n.sort(t),n}function Kd(i,t,e){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=e[r]*t;for(let l=0;l!==t;++l)s[a++]=i[o+l]}return s}function i1(i,t,e,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(t.push(r.time),e.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(t.push(r.time),a.toArray(e,e.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(t.push(r.time),e.push(a)),r=i[s++];while(r!==void 0)}function sv(i,t,e,n,s=30){let r=i.clone();r.name=t;let a=[];for(let l=0;l<r.tracks.length;++l){let c=r.tracks[l],h=c.getValueSize(),u=[],f=[];for(let d=0;d<c.times.length;++d){let p=c.times[d]*s;if(!(p<e||p>=n)){u.push(c.times[d]);for(let v=0;v<h;++v)f.push(c.values[d*h+v])}}u.length!==0&&(c.times=xi(u,c.times.constructor),c.values=xi(f,c.values.constructor),a.push(c))}r.tracks=a;let o=1/0;for(let l=0;l<r.tracks.length;++l)o>r.tracks[l].times[0]&&(o=r.tracks[l].times[0]);for(let l=0;l<r.tracks.length;++l)r.tracks[l].shift(-1*o);return r.resetDuration(),r}function rv(i,t=0,e=i,n=30){n<=0&&(n=30);let s=e.tracks.length,r=t/n;for(let a=0;a<s;++a){let o=e.tracks[a],l=o.ValueTypeName;if(l==="bool"||l==="string")continue;let c=i.tracks.find(function(g){return g.name===o.name&&g.ValueTypeName===l});if(c===void 0)continue;let h=0,u=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=u/3);let f=0,d=c.getValueSize();c.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(f=d/3);let p=o.times.length-1,v;if(r<=o.times[0]){let g=h,y=u-h;v=o.values.slice(g,y)}else if(r>=o.times[p]){let g=p*u+h,y=g+u-h;v=o.values.slice(g,y)}else{let g=o.createInterpolant();g.evaluate(r),v=g.resultBuffer.slice()}l==="quaternion"&&new Ge().fromArray(v).normalize().conjugate().toArray(v);let m=c.times.length;for(let g=0;g<m;++g)if(l==="quaternion")for(let y=0;y<d;y+=4){let T=g*d+y;Ge.multiplyQuaternionsFlat(c.values,T,v,0,c.values,T)}else{let y=g*d+f,T=d-f*2;for(let b=0;b<T;++b)c.values[y+b]-=v[b]}}return i.blendMode=Sf,i}var gu=class{static convertArray(t,e){return xi(t,e)}static isTypedArray(t){return Wg(t)}static hasTangents(t){return ma(t)}static getKeyframeOrder(t){return n1(t)}static sortedArray(t,e,n){return Kd(t,e,n)}static flattenJSON(t,e,n,s){i1(t,e,n,s)}static subclip(t,e,n,s,r=30){return sv(t,e,n,s,r)}static makeClipAdditive(t,e=0,n=t,s=30){return rv(t,e,n,s)}},hs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Il=class extends hs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ws,endingEnd:ws}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ts:r=t,o=2*e-n;break;case va:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ts:a=t,l=2*n-e;break;case va:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),v=p*p,m=v*p,g=-f*m+2*f*v-f*p,y=(1+f)*m+(-1.5-2*f)*v+(-.5+f)*p+1,T=(-1-d)*m+(1.5+d)*v+.5*p,b=d*m-d*v;for(let S=0;S!==o;++S)r[S]=g*a[h+S]+y*a[c+S]+T*a[l+S]+b*a[u+S];return r}},Ga=class extends hs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Pl=class extends hs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Ll=class extends hs{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-e)/(s-e),v=1-p;for(let m=0;m!==o;++m)r[m]=a[c+m]*v+a[l+m]*p;return r}let f=o*2,d=t-1;for(let p=0;p!==o;++p){let v=a[c+p],m=a[l+p],g=d*f+p*2,y=u[g],T=u[g+1],b=t*f+p*2,S=h[b],M=h[b+1],x=ov(n,e,y,S,s);r[p]=s1(x,v,T,M,m)}return r}};function s1(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function av(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function ov(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=s1(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=av(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var zn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=xi(e,this.TimeBufferType),this.values=xi(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:xi(t.times,Array),values:xi(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),ma(t.settings)&&(n.settings={inTangents:xi(t.settings.inTangents,Array),outTangents:xi(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Pl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ga(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Il(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Ll(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case _a:e=this.InterpolantFactoryMethodDiscrete;break;case Zo:e=this.InterpolantFactoryMethodLinear;break;case Fo:e=this.InterpolantFactoryMethodSmooth;break;case Qh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ft("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _a;case this.InterpolantFactoryMethodLinear:return Zo;case this.InterpolantFactoryMethodSmooth:return Fo;case this.InterpolantFactoryMethodBezier:return Qh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;ma(this.settings)&&(P0(this.settings.inTangents,t),P0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;ma(this.settings)&&(L0(this.settings.inTangents,t),L0(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(jt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(jt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){jt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){jt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&Wg(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){jt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Fo,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let v=e[u+p];if(v!==e[f+p]||v!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,ma(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function P0(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function L0(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}zn.prototype.ValueTypeName="";zn.prototype.TimeBufferType=Float32Array;zn.prototype.ValueBufferType=Float32Array;zn.prototype.DefaultInterpolation=Zo;var Vi=class extends zn{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=_a;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}};Va.prototype.ValueTypeName="color";var Er=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}};Er.prototype.ValueTypeName="number";var Dl=class extends hs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Ge.slerpFlat(r,0,a,c-o,a,c,l);return r}},Rr=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Dl(this.times,this.values,this.getValueSize(),t)}};Rr.prototype.ValueTypeName="quaternion";Rr.prototype.InterpolantFactoryMethodSmooth=void 0;var Hi=class extends zn{constructor(t,e,n){super(t,e,n)}};Hi.prototype.ValueTypeName="string";Hi.prototype.ValueBufferType=Array;Hi.prototype.DefaultInterpolation=_a;Hi.prototype.InterpolantFactoryMethodLinear=void 0;Hi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ha=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}};Ha.prototype.ValueTypeName="vector";var Os=class{constructor(t="",e=-1,n=[],s=Nc){this.name=t,this.tracks=n,this.duration=e,this.blendMode=s,this.uuid=ci(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,s=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(cv(n[a]).scale(s));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],n=t.tracks,s={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,a=n.length;r!==a;++r)e.push(zn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(t,e,n,s){let r=e.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=n1(l);l=Kd(l,1,h),c=Kd(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Er(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let s=t;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===e)return n[s];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],e,n));return a}resetDuration(){let t=this.tracks,e=0;for(let n=0,s=t.length;n!==s;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function lv(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Er;case"vector":case"vector2":case"vector3":case"vector4":return Ha;case"color":return Va;case"quaternion":return Rr;case"bool":case"boolean":return Vi;case"string":return Hi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function cv(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=lv(i.type);if(i.times===void 0){let n=[],s=[];i1(i.keys,n,s,"value"),i.times=n,i.values=s}let e;return t.parse!==void 0?e=t.parse(i):e=new t(i.name,i.times,i.values,i.interpolation),ma(i.settings)&&(e.settings={inTangents:xi(i.settings.inTangents,Float32Array),outTangents:xi(i.settings.outTangents,Float32Array)}),e}var _i={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(D0(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!D0(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function D0(i){try{let t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Wa=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Zp=new Wa,An=class{constructor(t){this.manager=t!==void 0?t:Zp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};An.DEFAULT_MATERIAL_NAME="__DEFAULT";var ss={},Qd=class extends Error{constructor(t,e){super(t),this.response=e}},oi=class extends An{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=_i.get(`file:${t}`);if(r!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0);return}if(ss[t]!==void 0){ss[t].push({onLoad:e,onProgress:n,onError:s});return}ss[t]=[],ss[t].push({onLoad:e,onProgress:n,onError:s});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ft("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=ss[t],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,v=0,m=new ReadableStream({start(g){y();function y(){u.read().then(({done:T,value:b})=>{if(T)g.close();else{v+=b.byteLength;let S=new ProgressEvent("progress",{lengthComputable:p,loaded:v,total:d});for(let M=0,x=h.length;M<x;M++){let w=h[M];w.onProgress&&w.onProgress(S)}g.enqueue(b),y()}},T=>{g.error(T)})}}});return new Response(m)}else throw new Qd(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(p=>d.decode(p))}}}).then(c=>{_i.add(`file:${t}`,c);let h=ss[t];delete ss[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=ss[t];if(h===void 0)throw this.manager.itemError(t),c;delete ss[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},xu=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=this,a=new oi(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){s?s(l):jt(l),r.manager.itemError(t)}},n,s)}parse(t){let e=[];for(let n=0;n<t.length;n++){let s=Os.parse(t[n]);e.push(s)}return e}},_u=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=this,a=[],o=new Mr,l=new oi(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(r.withCredentials);let c=0;function h(u){l.load(t[u],function(f){let d=r.parse(f,!0);a[u]={width:d.width,height:d.height,format:d.format,mipmaps:d.mipmaps},c+=1,c===6&&(d.mipmapCount===1&&(o.minFilter=$e),o.image=a,o.format=d.format,o.needsUpdate=!0,e&&e(o))},n,s)}if(Array.isArray(t))for(let u=0,f=t.length;u<f;++u)h(u);else l.load(t,function(u){let f=r.parse(u,!0);if(f.isCubemap){let d=f.mipmaps.length/f.mipmapCount;for(let p=0;p<d;p++){a[p]={mipmaps:[]};for(let v=0;v<f.mipmapCount;v++)a[p].mipmaps.push(f.mipmaps[p*f.mipmapCount+v]),a[p].format=f.format,a[p].width=f.width,a[p].height=f.height}o.image=a}else o.image.width=f.width,o.image.height=f.height,o.mipmaps=f.mipmaps;f.mipmapCount===1&&(o.minFilter=$e),o.format=f.format,o.needsUpdate=!0,e&&e(o)},n,s);return o}},ca=new WeakMap,Bs=class extends An{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=_i.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=ca.get(a);u===void 0&&(u=[],ca.set(a,u)),u.push({onLoad:e,onError:s})}return a}let o=Sa("img");function l(){h(),e&&e(this);let u=ca.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}ca.delete(this),r.manager.itemEnd(t)}function c(u){h(),s&&s(u),_i.remove(`image:${t}`);let f=ca.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}ca.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),_i.add(`image:${t}`,o),r.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}},vu=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=new Ls;r.colorSpace=wn;let a=new Bs(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function l(c){a.load(t[c],function(h){r.images[c]=h,o++,o===6&&(r.needsUpdate=!0,e&&e(r))},void 0,s)}for(let c=0;c<t.length;++c)l(c);return r}},yu=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=this,a=new On,o=new oi(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(t,function(l){let c;try{c=r.parse(l)}catch(h){s!==void 0?s(h):jt(h);return}r._applyTexData(a,c),e&&e(a,c)},n,s),a}createDataTexture(t){let e=new On;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:Fn,t.wrapT=e.wrapT!==void 0?e.wrapT:Fn,t.magFilter=e.magFilter!==void 0?e.magFilter:$e,t.minFilter=e.minFilter!==void 0?e.minFilter:$e,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=qi),e.mipmapCount===1&&(t.minFilter=$e),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},Mu=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=new nn,a=new Bs(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},bi=class extends Me{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new St(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Nl=class extends bi{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new St(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},zd=new te,N0=new C,U0=new C,Cr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new tt(512,512),this.mapType=kn,this.map=null,this.mapPass=null,this.matrix=new te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Oi,this._frameExtents=new tt(1,1),this._viewportCount=1,this._viewports=[new Le(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;N0.setFromMatrixPosition(t.matrixWorld),e.position.copy(N0),U0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(U0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){zd.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(zd,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Es||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(zd)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Gh=new C,Vh=new Ge,Fi=new C,Ir=class extends Me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new te,this.projectionMatrix=new te,this.projectionMatrixInverse=new te,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Gh,Vh,Fi),Fi.x===1&&Fi.y===1&&Fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Gh,Vh,Fi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Gh,Vh,Fi),Fi.x===1&&Fi.y===1&&Fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Gh,Vh,Fi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Ss=new C,F0=new tt,O0=new tt,rn=class extends Ir{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=dr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ur*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return dr*2*Math.atan(Math.tan(ur*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ss.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ss.x,Ss.y).multiplyScalar(-t/Ss.z),Ss.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ss.x,Ss.y).multiplyScalar(-t/Ss.z)}getViewSize(t,e){return this.getViewBounds(t,F0,O0),e.subVectors(O0,F0)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ur*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},jd=class extends Cr{constructor(){super(new rn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=dr*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Ul=class extends bi{constructor(t,e,n=0,s=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.target=new Me,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new jd}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},tp=class extends Cr{constructor(){super(new rn(90,1,.5,500)),this.isPointLightShadow=!0}},Fl=class extends bi{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new tp}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},us=class extends Ir{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ep=class extends Cr{constructor(){super(new us(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},fs=class extends bi{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.target=new Me,this.shadow=new ep}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},Ol=class extends bi{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}},Bl=class extends bi{constructor(t,e,n=10,s=10){super(t,e),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=s}get power(){return this.intensity*this.width*this.height*Math.PI}set power(t){this.intensity=t/(this.width*this.height*Math.PI)}copy(t,e){return super.copy(t,e),this.width=t.width,this.height=t.height,this}toJSON(t){let e=super.toJSON(t);return e.object.width=this.width,e.object.height=this.height,e}},Xa=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let t=0;t<9;t++)this.coefficients.push(new C)}set(t){for(let e=0;e<9;e++)this.coefficients[e].copy(t[e]);return this}zero(){for(let t=0;t<9;t++)this.coefficients[t].set(0,0,0);return this}getAt(t,e){let n=t.x,s=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.282095),e.addScaledVector(a[1],.488603*s),e.addScaledVector(a[2],.488603*r),e.addScaledVector(a[3],.488603*n),e.addScaledVector(a[4],1.092548*(n*s)),e.addScaledVector(a[5],1.092548*(s*r)),e.addScaledVector(a[6],.315392*(3*r*r-1)),e.addScaledVector(a[7],1.092548*(n*r)),e.addScaledVector(a[8],.546274*(n*n-s*s)),e}getIrradianceAt(t,e){let n=t.x,s=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.886227),e.addScaledVector(a[1],2*.511664*s),e.addScaledVector(a[2],2*.511664*r),e.addScaledVector(a[3],2*.511664*n),e.addScaledVector(a[4],2*.429043*n*s),e.addScaledVector(a[5],2*.429043*s*r),e.addScaledVector(a[6],.743125*r*r-.247708),e.addScaledVector(a[7],2*.429043*n*r),e.addScaledVector(a[8],.429043*(n*n-s*s)),e}add(t){for(let e=0;e<9;e++)this.coefficients[e].add(t.coefficients[e]);return this}addScaledSH(t,e){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(t.coefficients[n],e);return this}scale(t){for(let e=0;e<9;e++)this.coefficients[e].multiplyScalar(t);return this}lerp(t,e){for(let n=0;n<9;n++)this.coefficients[n].lerp(t.coefficients[n],e);return this}equals(t){for(let e=0;e<9;e++)if(!this.coefficients[e].equals(t.coefficients[e]))return!1;return!0}copy(t){return this.set(t.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(t,e=0){let n=this.coefficients;for(let s=0;s<9;s++)n[s].fromArray(t,e+s*3);return this}toArray(t=[],e=0){let n=this.coefficients;for(let s=0;s<9;s++)n[s].toArray(t,e+s*3);return t}static getBasisAt(t,e){let n=t.x,s=t.y,r=t.z;e[0]=.282095,e[1]=.488603*s,e[2]=.488603*r,e[3]=.488603*n,e[4]=1.092548*n*s,e[5]=1.092548*s*r,e[6]=.315392*(3*r*r-1),e[7]=1.092548*n*r,e[8]=.546274*(n*n-s*s)}},zl=class extends bi{constructor(t=new Xa,e=1){super(void 0,e),Tn('LightProbe: "LightProbe" has been removed. Use "LightProbeGrid" or "Scene.environment" instead.'),this.isLightProbe=!0,this.type="LightProbe",this.sh=t}copy(t,e){return super.copy(t,e),this.sh.copy(t.sh),this}toJSON(t){let e=super.toJSON(t);return e.object.sh=this.sh.toArray(),e}},B0={},kl=class i extends An{constructor(t){super(t),this.textures={}}load(t,e,n,s){let r=this,a=new oi(r.manager);a.setPriority(r.priority),a.setCache(r.cache),a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){s?s(l):jt(l),r.manager.itemError(t)}},n,s)}parse(t){let e=this.createMaterialFromType(t.type);return e.fromJSON(t,this.textures),e}setTextures(t){return this.textures=t,this}createMaterialFromType(t){return i.createMaterialFromType(t)}static createMaterialFromType(t){let n={ShadowMaterial:bl,SpriteMaterial:Ta,RawShaderMaterial:Ba,ShaderMaterial:Ye,PointsMaterial:Ra,MeshPhysicalMaterial:Fs,MeshStandardMaterial:Yn,MeshPhongMaterial:wl,MeshToonMaterial:Tl,MeshNormalMaterial:Al,MeshLambertMaterial:El,MeshDepthMaterial:za,MeshDistanceMaterial:ka,MeshBasicMaterial:gn,MeshMatcapMaterial:Rl,LineDashedMaterial:Cl,LineBasicMaterial:Sn,Material:un,...B0}[t],s;return n===void 0?(Tn(`MaterialLoader: Unknown material type "${t}". Use .registerMaterial() before starting the deserialization process.`),s=new un):s=new n,s}static registerMaterial(t,e){B0[t]=e}},qa=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},Pr=class extends he{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},Gl=class extends Ps{constructor(t,e,n=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){let e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){let e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}},Vl=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=this,a=new oi(r.manager);a.setPriority(r.priority),a.setCache(r.cache),a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){s?s(l):jt(l),r.manager.itemError(t)}},n,s)}parse(t){let e={},n={};function s(d,p){if(e[p]!==void 0)return e[p];let m=d.interleavedBuffers[p],g=r(d,m.buffer),y=pa(m.type,g),T;return m.isInstancedInterleavedBuffer?T=new Gl(y,m.stride,m.meshPerAttribute):T=new Ps(y,m.stride),T.uuid=m.uuid,m.usage!==void 0&&T.setUsage(m.usage),e[p]=T,T}function r(d,p){if(n[p]!==void 0)return n[p];let m=d.arrayBuffers[p],g=new Uint32Array(m).buffer;return n[p]=g,g}let a=t.isInstancedBufferGeometry?new Pr:new he;t.isInstancedBufferGeometry&&typeof t.instanceCount=="number"&&(a.instanceCount=t.instanceCount);let o=t.data.index;if(o!==void 0){let d=pa(o.type,o.array);a.setIndex(new Pe(d,1))}let l=t.data.attributes;for(let d in l){let p=l[d],v;if(p.isInterleavedBufferAttribute){let m=s(t.data,p.data);v=new os(m,p.itemSize,p.offset,p.normalized)}else{let m=pa(p.type,p.array);p.isInstancedBufferAttribute?v=new ri(m,p.itemSize,p.normalized,p.meshPerAttribute):v=new Pe(m,p.itemSize,p.normalized)}p.name!==void 0&&(v.name=p.name),p.usage!==void 0&&v.setUsage(p.usage),p.gpuType!==void 0&&(v.gpuType=p.gpuType),a.setAttribute(d,v)}let c=t.data.morphAttributes;if(c)for(let d in c){let p=c[d],v=[];for(let m=0,g=p.length;m<g;m++){let y=p[m],T;if(y.isInterleavedBufferAttribute){let b=s(t.data,y.data);T=new os(b,y.itemSize,y.offset,y.normalized)}else{let b=pa(y.type,y.array);T=new Pe(b,y.itemSize,y.normalized)}y.name!==void 0&&(T.name=y.name),y.usage!==void 0&&T.setUsage(y.usage),y.gpuType!==void 0&&(T.gpuType=y.gpuType),v.push(T)}a.morphAttributes[d]=v}t.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let u=t.data.groups||t.data.drawcalls||t.data.offsets;if(u!==void 0)for(let d=0,p=u.length;d!==p;++d){let v=u[d],m=v.count===null?1/0:v.count;a.addGroup(v.start,m,v.materialIndex)}let f=t.data.boundingSphere;return f!==void 0&&(a.boundingSphere=new cn().fromJSON(f)),t.name&&(a.name=t.name),t.userData&&(a.userData=t.userData),a}},kd={},Su=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=this,a=this.path===""?qa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||a;let o=new oi(this.manager);o.setPriority(this.priority),o.setCache(this.cache),o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(t,function(l){let c=null;try{c=JSON.parse(l)}catch(u){s!==void 0&&s(u),jt("ObjectLoader: Can't parse "+t+".",u.message);return}let h=c.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){s!==void 0&&s(new Error("THREE.ObjectLoader: Can't load "+t)),jt("ObjectLoader: Can't load "+t);return}r.parse(c,e)},n,s)}async loadAsync(t,e){let n=this,s=this.path===""?qa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||s;let r=new oi(this.manager);r.setPriority(this.priority),r.setCache(this.cache),r.setPath(this.path),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials);let a=await r.loadAsync(t,e),o;try{o=JSON.parse(a)}catch(c){throw new Error("THREE.ObjectLoader: Can't parse "+t+". "+c.message)}let l=o.metadata;if(l===void 0||l.type===void 0||l.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+t);return await n.parseAsync(o)}parse(t,e){let n=this.parseAnimations(t.animations),s=this.parseShapes(t.shapes),r=this.parseGeometries(t.geometries,s),a=this.parseImages(t.images,function(){e!==void 0&&e(c)}),o=this.parseTextures(t.textures,a),l=this.parseMaterials(t.materials,o),c=this.parseObject(t.object,r,l,o,n),h=this.parseSkeletons(t.skeletons,c);if(this.bindSkeletons(c,h),this.bindLightTargets(c),e!==void 0){let u=!1;for(let f in a)if(a[f].data instanceof HTMLImageElement){u=!0;break}u===!1&&e(c)}return c}async parseAsync(t){let e=this.parseAnimations(t.animations),n=this.parseShapes(t.shapes),s=this.parseGeometries(t.geometries,n),r=await this.parseImagesAsync(t.images),a=this.parseTextures(t.textures,r),o=this.parseMaterials(t.materials,a),l=this.parseObject(t.object,s,o,a,e),c=this.parseSkeletons(t.skeletons,l);return this.bindSkeletons(l,c),this.bindLightTargets(l),l}static registerGeometry(t,e){kd[t]=e}parseShapes(t){let e={};if(t!==void 0)for(let n=0,s=t.length;n<s;n++){let r=new jn().fromJSON(t[n]);e[r.uuid]=r}return e}parseSkeletons(t,e){let n={},s={};if(e.traverse(function(r){r.isBone&&(s[r.uuid]=r)}),t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=new el().fromJSON(t[r],s);n[o.uuid]=o}return n}parseGeometries(t,e){let n={};if(t!==void 0){let s=new Vl;for(let r=0,a=t.length;r<a;r++){let o,l=t[r];switch(l.type){case"BufferGeometry":case"InstancedBufferGeometry":o=s.parse(l);break;default:l.type in C0?o=C0[l.type].fromJSON(l,e):l.type in kd?o=kd[l.type].fromJSON(l,e):Ft(`ObjectLoader: Unknown geometry type "${l.type}". Use .registerGeometry() before starting the deserialization process.`)}o.uuid=l.uuid,l.name!==void 0&&(o.name=l.name),l.userData!==void 0&&(o.userData=l.userData),n[l.uuid]=o}}return n}parseMaterials(t,e){let n={},s={};if(t!==void 0){let r=new kl;r.setTextures(e);for(let a=0,o=t.length;a<o;a++){let l=t[a];n[l.uuid]===void 0&&(n[l.uuid]=r.parse(l)),s[l.uuid]=n[l.uuid]}}return s}parseAnimations(t){let e={};if(t!==void 0)for(let n=0;n<t.length;n++){let s=t[n],r=Os.parse(s);e[r.uuid]=r}return e}parseImages(t,e){let n=this,s={},r;function a(l){return l=n.manager.resolveURL(l),n.manager.itemStart(l),r.load(l,function(){n.manager.itemEnd(l)},void 0,function(){n.manager.itemError(l),n.manager.itemEnd(l)})}function o(l){if(typeof l=="string"){let c=l,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(c)?c:n.resourcePath+c;return a(h)}else return l.data?{data:pa(l.type,l.data),width:l.width,height:l.height}:null}if(t!==void 0&&t.length>0){let l=new Wa(e);r=new Bs(l),r.setPriority(this.priority),r.setCache(this.cache),r.setCrossOrigin(this.crossOrigin);for(let c=0,h=t.length;c<h;c++){let u=t[c],f=u.url;if(Array.isArray(f)){let d=[];for(let p=0,v=f.length;p<v;p++){let m=f[p],g=o(m);g!==null&&(g instanceof HTMLImageElement?d.push(g):d.push(new On(g.data,g.width,g.height)))}s[u.uuid]=new Kn(d)}else{let d=o(u.url);s[u.uuid]=new Kn(d)}}}return s}async parseImagesAsync(t){let e=this,n={},s;async function r(a){if(typeof a=="string"){let o=a,l=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:e.resourcePath+o;return await s.loadAsync(l)}else return a.data?{data:pa(a.type,a.data),width:a.width,height:a.height}:null}if(t!==void 0&&t.length>0){s=new Bs(this.manager),s.setPriority(this.priority),s.setCache(this.cache),s.setCrossOrigin(this.crossOrigin);for(let a=0,o=t.length;a<o;a++){let l=t[a],c=l.url;if(Array.isArray(c)){let h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u],p=await r(d);p!==null&&(p instanceof HTMLImageElement?h.push(p):h.push(new On(p.data,p.width,p.height)))}n[l.uuid]=new Kn(h)}else{let h=await r(l.url);n[l.uuid]=new Kn(h)}}}return n}parseTextures(t,e){function n(r,a){return typeof r=="number"?r:(Ft("ObjectLoader.parseTexture: Constant should be in numeric form.",r),a[r])}let s={};if(t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=t[r];o.image===void 0&&Ft('ObjectLoader: No "image" specified for',o.uuid),e[o.image]===void 0&&Ft("ObjectLoader: Undefined image",o.image);let l=e[o.image],c=l.data,h;Array.isArray(c)?(h=new Ls,c.length===6&&(h.needsUpdate=!0)):(c&&c.data?h=new On:h=new nn,c&&(h.needsUpdate=!0)),h.source=l,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=n(o.mapping,hv)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=n(o.wrap[0],z0),h.wrapT=n(o.wrap[1],z0)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=n(o.minFilter,k0)),o.magFilter!==void 0&&(h.magFilter=n(o.magFilter,k0)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.mipmapsAutoUpdate!==void 0&&(h.mipmapsAutoUpdate=o.mipmapsAutoUpdate),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.normalized!==void 0&&(h.normalized=o.normalized),o.userData!==void 0&&(h.userData=o.userData),s[o.uuid]=h}return s}parseObject(t,e,n,s,r){let a;function o(f){return e[f]===void 0&&Ft("ObjectLoader: Undefined geometry",f),e[f]}function l(f){if(f!==void 0){if(Array.isArray(f)){let d=[];for(let p=0,v=f.length;p<v;p++){let m=f[p];n[m]===void 0&&Ft("ObjectLoader: Undefined material",m),d.push(n[m])}return d}return n[f]===void 0&&Ft("ObjectLoader: Undefined material",f),n[f]}}function c(f){return s[f]===void 0&&Ft("ObjectLoader: Undefined texture",f),s[f]}let h,u;switch(t.type){case"Scene":a=new Cs,t.background!==void 0&&(Number.isInteger(t.background)?a.background=new St(t.background):a.background=c(t.background)),t.environment!==void 0&&(a.environment=c(t.environment)),t.fog!==void 0&&(t.fog.type==="Fog"?a.fog=new Ko(t.fog.color,t.fog.near,t.fog.far):t.fog.type==="FogExp2"&&(a.fog=new $o(t.fog.color,t.fog.density)),t.fog.name!==""&&(a.fog.name=t.fog.name)),t.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=t.backgroundBlurriness),t.backgroundIntensity!==void 0&&(a.backgroundIntensity=t.backgroundIntensity),t.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(t.backgroundRotation),t.environmentIntensity!==void 0&&(a.environmentIntensity=t.environmentIntensity),t.environmentRotation!==void 0&&a.environmentRotation.fromArray(t.environmentRotation);break;case"PerspectiveCamera":a=new rn(t.fov,t.aspect,t.near,t.far),t.focus!==void 0&&(a.focus=t.focus),t.zoom!==void 0&&(a.zoom=t.zoom),t.filmGauge!==void 0&&(a.filmGauge=t.filmGauge),t.filmOffset!==void 0&&(a.filmOffset=t.filmOffset),t.view!==void 0&&(a.view=Object.assign({},t.view)),a.updateProjectionMatrix();break;case"OrthographicCamera":a=new us(t.left,t.right,t.top,t.bottom,t.near,t.far),t.zoom!==void 0&&(a.zoom=t.zoom),t.view!==void 0&&(a.view=Object.assign({},t.view)),a.updateProjectionMatrix();break;case"AmbientLight":a=new Ol(t.color,t.intensity);break;case"DirectionalLight":a=new fs(t.color,t.intensity),a.target=t.target||"";break;case"PointLight":a=new Fl(t.color,t.intensity,t.distance,t.decay);break;case"RectAreaLight":a=new Bl(t.color,t.intensity,t.width,t.height);break;case"SpotLight":a=new Ul(t.color,t.intensity,t.distance,t.angle,t.penumbra,t.decay),a.target=t.target||"",t.map!==void 0&&(a.map=c(t.map));break;case"HemisphereLight":a=new Nl(t.color,t.groundColor,t.intensity);break;case"LightProbe":let f=new Xa().fromArray(t.sh);a=new zl(f,t.intensity);break;case"SkinnedMesh":h=o(t.geometry),u=l(t.material),a=new tl(h,u),t.bindMode!==void 0&&(a.bindMode=t.bindMode),t.bindMatrix!==void 0&&a.bindMatrix.fromArray(t.bindMatrix),t.skeleton!==void 0&&(a.skeleton=t.skeleton);break;case"Mesh":h=o(t.geometry),u=l(t.material),a=new Ae(h,u);break;case"InstancedMesh":h=o(t.geometry),u=l(t.material);let d=t.count,p=t.instanceMatrix,v=t.instanceColor;a=new yr(h,u,d),a.instanceMatrix=new ri(new Float32Array(p.array),16),v!==void 0&&(a.instanceColor=new ri(new Float32Array(v.array),v.itemSize)),t.morphTexture!==void 0&&(a.morphTexture=c(t.morphTexture.uuid));break;case"BatchedMesh":h=o(t.geometry),u=l(t.material),a=new nl(t.maxInstanceCount,t.maxVertexCount,t.maxIndexCount,u),a.geometry=h,a.perObjectFrustumCulled=t.perObjectFrustumCulled,a.sortObjects=t.sortObjects,a._drawRanges=t.drawRanges,a._reservedRanges=t.reservedRanges,a._geometryInfo=t.geometryInfo.map(m=>{let g=null,y=null;return m.boundingBox!==void 0&&(g=new pn().fromJSON(m.boundingBox)),m.boundingSphere!==void 0&&(y=new cn().fromJSON(m.boundingSphere)),{...m,boundingBox:g,boundingSphere:y}}),a._instanceInfo=t.instanceInfo,a._availableInstanceIds=t.availableInstanceIds.slice().sort((m,g)=>m-g),a._availableGeometryIds=t.availableGeometryIds.slice().sort((m,g)=>m-g),a._nextIndexStart=t.nextIndexStart,a._nextVertexStart=t.nextVertexStart,a._geometryCount=t.geometryCount,a._maxInstanceCount=t.maxInstanceCount,a._maxVertexCount=t.maxVertexCount,a._maxIndexCount=t.maxIndexCount,a._geometryInitialized=t.geometryInitialized,a._matricesTexture=c(t.matricesTexture.uuid),a._indirectTexture=c(t.indirectTexture.uuid),t.colorsTexture!==void 0&&(a._colorsTexture=c(t.colorsTexture.uuid)),t.boundingSphere!==void 0&&(a.boundingSphere=new cn().fromJSON(t.boundingSphere)),t.boundingBox!==void 0&&(a.boundingBox=new pn().fromJSON(t.boundingBox));break;case"LOD":a=new jo;break;case"Line":a=new yi(o(t.geometry),l(t.material));break;case"LineLoop":a=new il(o(t.geometry),l(t.material));break;case"LineSegments":a=new Qn(o(t.geometry),l(t.material));break;case"PointCloud":case"Points":a=new sl(o(t.geometry),l(t.material));break;case"Sprite":a=new Qo(l(t.material)),t.center!==void 0&&a.center.fromArray(t.center);break;case"Group":a=new Mn;break;case"Bone":a=new Aa;break;default:a=new Me}if(a.uuid=t.uuid,t.name!==void 0&&(a.name=t.name),t.pivot!==void 0&&(a.pivot=new C().fromArray(t.pivot)),t.matrix!==void 0?(a.matrix.fromArray(t.matrix),t.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=t.matrixAutoUpdate),a.matrixAutoUpdate&&(a.matrix.decompose(a.position,a.quaternion,a.scale),a.pivot!==null&&a.position.copy(a.pivot).applyMatrix4(a.matrix).sub(a.pivot))):(t.position!==void 0&&a.position.fromArray(t.position),t.rotation!==void 0&&a.rotation.fromArray(t.rotation),t.quaternion!==void 0&&a.quaternion.fromArray(t.quaternion),t.scale!==void 0&&a.scale.fromArray(t.scale)),t.matrixWorldAutoUpdate!==void 0&&(a.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate),t.up!==void 0&&a.up.fromArray(t.up),t.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),t.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=t.morphTargetInfluences.slice()),t.castShadow!==void 0&&(a.castShadow=t.castShadow),t.receiveShadow!==void 0&&(a.receiveShadow=t.receiveShadow),t.shadow&&(t.shadow.intensity!==void 0&&(a.shadow.intensity=t.shadow.intensity),t.shadow.bias!==void 0&&(a.shadow.bias=t.shadow.bias),t.shadow.normalBias!==void 0&&(a.shadow.normalBias=t.shadow.normalBias),t.shadow.radius!==void 0&&(a.shadow.radius=t.shadow.radius),t.shadow.autoUpdate!==void 0&&(a.shadow.autoUpdate=t.shadow.autoUpdate),t.shadow.blurSamples!==void 0&&(a.shadow.blurSamples=t.shadow.blurSamples),t.shadow.focus!==void 0&&(a.shadow.focus=t.shadow.focus),t.shadow.aspect!==void 0&&(a.shadow.aspect=t.shadow.aspect),t.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(t.shadow.mapSize),t.shadow.mapType!==void 0&&(a.shadow.mapType=t.shadow.mapType),t.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(t.shadow.camera))),t.visible!==void 0&&(a.visible=t.visible),t.frustumCulled!==void 0&&(a.frustumCulled=t.frustumCulled),t.renderOrder!==void 0&&(a.renderOrder=t.renderOrder),t.static!==void 0&&(a.static=t.static),t.count!==void 0&&(a.count=t.count),t.userData!==void 0&&(a.userData=t.userData),t.layers!==void 0&&(a.layers.mask=t.layers),t.children!==void 0){let f=t.children;for(let d=0;d<f.length;d++)a.add(this.parseObject(f[d],e,n,s,r))}if(t.animations!==void 0){let f=t.animations;for(let d=0;d<f.length;d++){let p=f[d];a.animations.push(r[p])}}if(t.type==="LOD"){t.autoUpdate!==void 0&&(a.autoUpdate=t.autoUpdate),t.transition!==void 0&&(a.transition=t.transition);let f=t.levels;for(let d=0;d<f.length;d++){let p=f[d],v=a.getObjectByProperty("uuid",p.object);v!==void 0&&a.addLevel(v,p.distance,p.hysteresis)}}return a}bindSkeletons(t,e){Object.keys(e).length!==0&&t.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){let s=e[n.skeleton];s===void 0?Ft("ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(s,n.bindMatrix)}})}bindLightTargets(t){t.traverse(function(e){if(e.isDirectionalLight||e.isSpotLight){let n=e.target,s=t.getObjectByProperty("uuid",n);s!==void 0?e.target=s:e.target=new Me}})}},hv={UVMapping:$l,CubeReflectionMapping:li,CubeRefractionMapping:Xi,EquirectangularReflectionMapping:Fr,EquirectangularRefractionMapping:Or},z0={RepeatWrapping:As,ClampToEdgeWrapping:Fn,MirroredRepeatWrapping:xa},k0={NearestFilter:Xe,NearestMipmapNearestFilter:Ka,NearestMipmapLinearFilter:Kl,LinearFilter:$e,LinearMipmapNearestFilter:mf,LinearMipmapLinearFilter:qi},Gd=new WeakMap,bu=class extends An{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ft("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ft("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=_i.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(c=>{Gd.has(a)===!0?(s&&s(Gd.get(a)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(c),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return _i.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){s&&s(c),Gd.set(l,c),_i.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});_i.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Hh,Ya=class{static getContext(){return Hh===void 0&&(Hh=new(window.AudioContext||window.webkitAudioContext)),Hh}static setContext(t){Hh=t}},wu=class extends An{constructor(t){super(t)}load(t,e,n,s){let r=this,a=new oi(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(l){try{let c=l.slice(0),h=Ya.getContext(),u=t+"#decode";r.manager.itemStart(u),h.decodeAudioData(c,function(f){e(f),r.manager.itemEnd(u)}).catch(function(f){o(f),r.manager.itemEnd(u)})}catch(c){o(c)}},n,s);function o(l){s?s(l):jt(l),r.manager.itemError(t)}}},G0=new te,V0=new te,rr=new te,Tu=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new rn,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new rn,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(t){let e=this._cache;if(e.focus!==t.focus||e.fov!==t.fov||e.aspect!==t.aspect*this.aspect||e.near!==t.near||e.far!==t.far||e.zoom!==t.zoom||e.eyeSep!==this.eyeSep){e.focus=t.focus,e.fov=t.fov,e.aspect=t.aspect*this.aspect,e.near=t.near,e.far=t.far,e.zoom=t.zoom,e.eyeSep=this.eyeSep,rr.copy(t.projectionMatrix);let s=e.eyeSep/2,r=s*e.near/e.focus,a=e.near*Math.tan(ur*e.fov*.5)/e.zoom,o,l;V0.elements[12]=-s,G0.elements[12]=s,o=-a*e.aspect+r,l=a*e.aspect+r,rr.elements[0]=2*e.near/(l-o),rr.elements[8]=(l+o)/(l-o),this.cameraL.projectionMatrix.copy(rr),o=-a*e.aspect-r,l=a*e.aspect-r,rr.elements[0]=2*e.near/(l-o),rr.elements[8]=(l+o)/(l-o),this.cameraR.projectionMatrix.copy(rr)}this.cameraL.matrix.copy(t.matrixWorld).multiply(V0),this.cameraL.matrixWorldNeedsUpdate=!0,this.cameraR.matrix.copy(t.matrixWorld).multiply(G0),this.cameraR.matrixWorldNeedsUpdate=!0}},ha=-90,ua=1,Lr=class extends Me{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new rn(ha,ua,t,e);s.layers=this.layers,this.add(s);let r=new rn(ha,ua,t,e);r.layers=this.layers,this.add(r);let a=new rn(ha,ua,t,e);a.layers=this.layers,this.add(a);let o=new rn(ha,ua,t,e);o.layers=this.layers,this.add(o);let l=new rn(ha,ua,t,e);l.layers=this.layers,this.add(l);let c=new rn(ha,ua,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Es)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Hl=class extends rn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},Dr=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=uv.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function uv(){this._document.hidden===!1&&this.reset()}var ar=new C,Vd=new Ge,fv=new C,or=new C,lr=new C,Au=class extends Me{constructor(){super(),this.type="AudioListener",this.context=Ya.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._timer=new Dr}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(t){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=t,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}updateMatrixWorld(t){super.updateMatrixWorld(t),this._timer.update();let e=this.context.listener;if(this.timeDelta=this._timer.getDelta(),this.matrixWorld.decompose(ar,Vd,fv),or.set(0,0,-1).applyQuaternion(Vd),lr.set(0,1,0).applyQuaternion(Vd),e.positionX){let n=this.context.currentTime+this.timeDelta;e.positionX.linearRampToValueAtTime(ar.x,n),e.positionY.linearRampToValueAtTime(ar.y,n),e.positionZ.linearRampToValueAtTime(ar.z,n),e.forwardX.linearRampToValueAtTime(or.x,n),e.forwardY.linearRampToValueAtTime(or.y,n),e.forwardZ.linearRampToValueAtTime(or.z,n),e.upX.linearRampToValueAtTime(lr.x,n),e.upY.linearRampToValueAtTime(lr.y,n),e.upZ.linearRampToValueAtTime(lr.z,n)}else e.setPosition(ar.x,ar.y,ar.z),e.setOrientation(or.x,or.y,or.z,lr.x,lr.y,lr.z)}},Wl=class extends Me{constructor(t){super(),this.type="Audio",this.listener=t,this.context=t.context,this.gain=this.context.createGain(),this.gain.connect(t.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(t){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=t,this.connect(),this}setMediaElementSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(t),this.connect(),this}setMediaStreamSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(t),this.connect(),this}setBuffer(t){return this.buffer=t,this.sourceType="buffer",this.autoplay&&this.play(),this}play(t=0){if(this.isPlaying===!0){Ft("Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){Ft("Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+t;let e=this.context.createBufferSource();return e.buffer=this.buffer,e.loop=this.loop,e.loopStart=this.loopStart,e.loopEnd=this.loopEnd,e.onended=this.onEnded.bind(this),e.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=e,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){Ft("Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(t=0){if(this.hasPlaybackControl===!1){Ft("Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+t),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].connect(this.filters[t]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].disconnect(this.filters[t]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(t){return t||(t=[]),this._connected===!0?(this.disconnect(),this.filters=t.slice(),this.connect()):this.filters=t.slice(),this}setDetune(t){return this.detune=t,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(t){return this.setFilters(t?[t]:[])}setPlaybackRate(t){if(this.hasPlaybackControl===!1){Ft("Audio: this Audio has no playback control.");return}return this.playbackRate=t,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(Ft("Audio: this Audio has no playback control."),!1):this.loop}setLoop(t){if(this.hasPlaybackControl===!1){Ft("Audio: this Audio has no playback control.");return}return this.loop=t,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(t){return this.loopStart=t,this}setLoopEnd(t){return this.loopEnd=t,this}getVolume(){return this.gain.gain.value}setVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}copy(t,e){return super.copy(t,e),t.sourceType!=="buffer"?(Ft("Audio: Audio source type cannot be copied."),this):(this.autoplay=t.autoplay,this.buffer=t.buffer,this.detune=t.detune,this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this.offset=t.offset,this.duration=t.duration,this.playbackRate=t.playbackRate,this.hasPlaybackControl=t.hasPlaybackControl,this.sourceType=t.sourceType,this.filters=t.filters.slice(),this)}clone(t){return new this.constructor(this.listener).copy(this,t)}},cr=new C,H0=new Ge,dv=new C,hr=new C,Eu=class extends Wl{constructor(t){super(t),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(t){return this.panner.refDistance=t,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(t){return this.panner.rolloffFactor=t,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(t){return this.panner.distanceModel=t,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(t){return this.panner.maxDistance=t,this}setDirectionalCone(t,e,n){return this.panner.coneInnerAngle=t,this.panner.coneOuterAngle=e,this.panner.coneOuterGain=n,this}updateMatrixWorld(t){if(super.updateMatrixWorld(t),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(cr,H0,dv),hr.set(0,0,1).applyQuaternion(H0);let e=this.panner;if(e.positionX){let n=this.context.currentTime+this.listener.timeDelta;e.positionX.linearRampToValueAtTime(cr.x,n),e.positionY.linearRampToValueAtTime(cr.y,n),e.positionZ.linearRampToValueAtTime(cr.z,n),e.orientationX.linearRampToValueAtTime(hr.x,n),e.orientationY.linearRampToValueAtTime(hr.y,n),e.orientationZ.linearRampToValueAtTime(hr.z,n)}else e.setPosition(cr.x,cr.y,cr.z),e.setOrientation(hr.x,hr.y,hr.z)}},Ru=class{constructor(t,e=2048){this.analyser=t.context.createAnalyser(),this.analyser.fftSize=e,this.data=new Uint8Array(this.analyser.frequencyBinCount),t.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let t=0,e=this.getFrequencyData();for(let n=0;n<e.length;n++)t+=e[n];return t/e.length}},Xl=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let s,r,a;switch(e){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,s=this.valueSize,r=t*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,s,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,s=t*e+e,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=e*this._origIndex;this._mixBufferRegion(n,s,l,1-r,e)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,s);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,s=n*this._origIndex;t.getValue(e,s);for(let r=n,a=s;r!==a;++r)e[r]=e[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)t[e+a]=t[n+a]}_slerp(t,e,n,s){Ge.slerpFlat(t,e,t,e,t,n,s)}_slerpAdditive(t,e,n,s,r){let a=this._workIndex*r;Ge.multiplyQuaternionsFlat(t,a,t,e,t,n),Ge.slerpFlat(t,e,t,e,t,a,s)}_lerp(t,e,n,s,r){let a=1-s;for(let o=0;o!==r;++o){let l=e+o;t[l]=t[l]*a+t[n+o]*s}}_lerpAdditive(t,e,n,s,r){for(let a=0;a!==r;++a){let o=e+a;t[o]=t[o]+t[n+a]*s}}},Jp="\\[\\]\\.:\\/",pv=new RegExp("["+Jp+"]","g"),$p="[^"+Jp+"]",mv="[^"+Jp.replace("\\.","")+"]",gv=/((?:WC+[\/:])*)/.source.replace("WC",$p),xv=/(WCOD+)?/.source.replace("WCOD",mv),_v=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$p),vv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$p),yv=new RegExp("^"+gv+xv+_v+vv+"$"),Mv=["material","materials","bones","map"],Wh=["__proto__","constructor","prototype"],np=class{constructor(t,e,n){let s=n||ke.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ke=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(pv,"")}static parseTrackName(t){let e=yv.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Mv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ft("PropertyBinding: No target node found for track: "+this.path+".");return}if(Wh.includes(n)||Wh.includes(e.objectIndex)||Wh.includes(s)||Wh.includes(r)){jt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){jt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){jt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){jt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){jt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){jt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;jt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){jt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ke.Composite=np;ke.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ke.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ke.prototype.GetterByBindingType=[ke.prototype._getValue_direct,ke.prototype._getValue_array,ke.prototype._getValue_arrayElement,ke.prototype._getValue_toArray];ke.prototype.SetterByBindingTypeAndVersioning=[[ke.prototype._setValue_direct,ke.prototype._setValue_direct_setNeedsUpdate,ke.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ke.prototype._setValue_array,ke.prototype._setValue_array_setNeedsUpdate,ke.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ke.prototype._setValue_arrayElement,ke.prototype._setValue_arrayElement_setNeedsUpdate,ke.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ke.prototype._setValue_fromArray,ke.prototype._setValue_fromArray_setNeedsUpdate,ke.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cu=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=ci(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let t={};this._indicesByUUID=t;for(let n=0,s=arguments.length;n!==s;++n)t[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let e=this;this.stats={objects:{get total(){return e._objects.length},get inUse(){return this.total-e.nCachedObjects_}},get bindingsPerObject(){return e._bindings.length}}}add(){let t=this._objects,e=this._indicesByUUID,n=this._paths,s=this._parsedPaths,r=this._bindings,a=r.length,o,l=t.length,c=this.nCachedObjects_;for(let h=0,u=arguments.length;h!==u;++h){let f=arguments[h],d=f.uuid,p=e[d];if(p===void 0){p=l++,e[d]=p,t.push(f);for(let v=0,m=a;v!==m;++v)r[v].push(new ke(f,n[v],s[v]))}else if(p<c){o=t[p];let v=--c,m=t[v];e[m.uuid]=p,t[p]=m,e[d]=v,t[v]=f;for(let g=0,y=a;g!==y;++g){let T=r[g],b=T[v],S=T[p];T[p]=b,S===void 0&&(S=new ke(f,n[g],s[g])),T[v]=S}}else t[p]!==o&&jt("AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=c}remove(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,s=n.length,r=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let l=arguments[a],c=l.uuid,h=e[c];if(h!==void 0&&h>=r){let u=r++,f=t[u];e[f.uuid]=h,t[h]=f,e[c]=u,t[u]=l;for(let d=0,p=s;d!==p;++d){let v=n[d],m=v[u],g=v[h];v[h]=m,v[u]=g}}}this.nCachedObjects_=r}uncache(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,s=n.length,r=this.nCachedObjects_,a=t.length;for(let o=0,l=arguments.length;o!==l;++o){let c=arguments[o],h=c.uuid,u=e[h];if(u!==void 0)if(delete e[h],u<r){let f=--r,d=t[f],p=--a,v=t[p];u!==f&&(e[d.uuid]=u),t[u]=d,f!==p&&(e[v.uuid]=f),t[f]=v,t.pop();for(let m=0,g=s;m!==g;++m){let y=n[m],T=y[f],b=y[p];y[u]=T,y[f]=b,y.pop()}}else{let f=--a,d=t[f];u!==f&&(e[d.uuid]=u),t[u]=d,t.pop();for(let p=0,v=s;p!==v;++p){let m=n[p];m[u]=m[f],m.pop()}}}this.nCachedObjects_=r}subscribe_(t,e){let n=this._bindingsIndicesByPath,s=n[t],r=this._bindings;if(s!==void 0)return r[s];let a=this._paths,o=this._parsedPaths,l=this._objects,c=l.length,h=this.nCachedObjects_,u=new Array(c);s=r.length,n[t]=s,a.push(t),o.push(e),r.push(u);for(let f=h,d=l.length;f!==d;++f){let p=l[f];u[f]=new ke(p,t,e)}return u}unsubscribe_(t){let e=this._bindingsIndicesByPath,n=e[t];if(n!==void 0){let s=this._paths,r=this._parsedPaths,a=this._bindings,o=a.length-1,l=a[o],c=s[o];e[c]=n,a[n]=l,a.pop(),r[n]=r[o],r.pop(),s[n]=s[o],s.pop()}}},ql=class{constructor(t,e,n=null,s=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=s;let r=e.tracks,a=r.length,o=new Array(a),l={endingStart:ws,endingEnd:ws};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Rp,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let s=this._clip.duration,r=t._clip.duration,a=r/s,o=s/r;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,s){if(!this.enabled){this._updateWeight(t);return}let r=this._startTime;if(r!==null){let l=(t-r)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Sf:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case Nc:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(s,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(t)[0];e*=s,t>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(t)[0];e*=s,t>n.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,s=this.time+t,r=this._loopCount,a=n===Cp;if(t===0)return r===-1?s:a&&(r&1)===1?e-s:s;if(n===Ep){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(s>=e)s=e;else if(s<0)s=0;else{this.time=s;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(r===-1&&(t>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=e||s<0){let o=Math.floor(s/e);s-=e*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=t>0?e:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=s;if(a&&(r&1)===1)return e-s}return s}_setEndings(t,e,n){let s=this._interpolantSettings,r=s.endingStart,a=s.endingEnd;if(n?(s.endingStart=Ts,s.endingEnd=Ts):(t?s.endingStart=this.zeroSlopeAtStart?Ts:ws:s.endingStart=va,e?s.endingEnd=this.zeroSlopeAtEnd?Ts:ws:s.endingEnd=va),s.endingStart!==r||s.endingEnd!==a){let o=this._interpolants;for(let l=0,c=o.length;l!==c;++l)o[l]._cachedIndex=0}}_scheduleFading(t,e,n){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=e,o[1]=r+t,l[1]=n,this}},Sv=new Float32Array(1),Iu=class extends Xn{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let n=t._localRoot||this._root,s=t._clip.tracks,r=s.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c.get(l);h===void 0&&(h=new Map,c.set(l,h));for(let u=0;u!==r;++u){let f=s[u],d=f.name,p=h.get(d);if(p!==void 0)++p.referenceCount,a[u]=p;else{if(p=a[u],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,d));continue}let v=e&&e._propertyBindings[u].binding.parsedPath;p=new Xl(ke.create(n,d,v),f.ValueTypeName,f.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,d),a[u]=p}o[u].resultBuffer=p.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,s=t._clip.uuid,r=this._actionsByClip.get(s);this._bindAction(t,r&&r.knownActions[0]),this._addInactiveAction(t,s,n)}let e=t._propertyBindings;for(let n=0,s=e.length;n!==s;++n){let r=e[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,s=e.length;n!==s;++n){let r=e[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let s=this._actions,r=this._actionsByClip,a=r.get(e);if(a===void 0)a={knownActions:[t],actionByRoot:new Map},t._byClipCacheIndex=0,r.set(e,a);else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=s.length,s.push(t),a.actionByRoot.set(n,t)}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],s=t._cacheIndex;n._cacheIndex=s,e[s]=n,e.pop(),t._cacheIndex=null;let r=t._clip.uuid,a=this._actionsByClip,o=a.get(r),l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,f=(t._localRoot||this._root).uuid;u.delete(f),l.length===0&&a.delete(r),this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,s=e.length;n!==s;++n){let r=e[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,s=this._nActiveActions++,r=e[s];t._cacheIndex=s,e[s]=t,r._cacheIndex=n,e[n]=r}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,s=--this._nActiveActions,r=e[s];t._cacheIndex=s,e[s]=t,r._cacheIndex=n,e[n]=r}_addInactiveBinding(t,e,n){let s=this._bindingsByRootAndName,r=this._bindings,a=s.get(e);a===void 0&&(a=new Map,s.set(e,a)),a.set(n,t),t._cacheIndex=r.length,r.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a.get(s),l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),o.delete(r),o.size===0&&a.delete(s)}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,s=this._nActiveBindings++,r=e[s];t._cacheIndex=s,e[s]=t,r._cacheIndex=n,e[n]=r}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,s=--this._nActiveBindings,r=e[s];t._cacheIndex=s,e[s]=t,r._cacheIndex=n,e[n]=r}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new Ga(new Float32Array(2),new Float32Array(2),1,Sv),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,s=--this._nActiveControlInterpolants,r=e[s];t.__cacheIndex=s,e[s]=t,r.__cacheIndex=n,e[n]=r}clipAction(t,e,n){let s=e||this._root,r=s.uuid,a=typeof t=="string"?Os.findByName(s,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip.get(o),c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=Nc),l!==void 0){let u=l.actionByRoot.get(r);if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new ql(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(t,e){let n=e||this._root,s=n.uuid,r=typeof t=="string"?Os.findByName(n,t):t,a=r?r.uuid:t,o=this._actionsByClip.get(a);return o!==void 0&&o.actionByRoot.get(s)||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,s=this.time+=t,r=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(s,t,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0,this._actions[e]._loopCount=-1;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,s=this._actionsByClip,r=s.get(n);if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}s.delete(n)}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a of n.values()){let o=a.actionByRoot.get(e);o!==void 0&&(this._deactivateAction(o),this._removeInactiveAction(o))}let s=this._bindingsByRootAndName,r=s.get(e);if(r!==void 0)for(let a of r.values())a.restoreOriginalState(),this._removeInactiveBinding(a)}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},Pu=class extends wa{constructor(t=1,e=1,n=1,s={}){super(t,e,s),this.isRenderTarget3D=!0,this.depth=n;for(let r=0;r<this.textures.length;r++){let a=new mr(null,t,e,n);a.isRenderTargetTexture=!0,a.renderTarget=this,this.textures[r]=a}this._setTextureOptions(s)}},Lu=class i{constructor(t){this.value=t}clone(){return new i(this.value.clone===void 0?this.value:this.value.clone())}},bv=0,Du=class extends Xn{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:bv++}),this.name="",this.usage=Uc,this.uniforms=[]}add(t){return this.uniforms.push(t),this}remove(t){let e=this.uniforms.indexOf(t);return e!==-1&&this.uniforms.splice(e,1),this}setName(t){return this.name=t,this}setUsage(t){return this.usage=t,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(t){this.name=t.name,this.usage=t.usage;let e=t.uniforms;this.uniforms.length=0;for(let n=0,s=e.length;n<s;n++){let r=e[n];Array.isArray(r)?this.uniforms.push(r.map(a=>a.clone())):this.uniforms.push(r.clone())}return this}clone(){return new this.constructor().copy(this)}},Nu=class{constructor(t,e,n,s,r,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=t,this.type=e,this.itemSize=n,this.elementSize=s,this.count=r,this.normalized=a,this.version=0}set needsUpdate(t){t===!0&&this.version++}setBuffer(t){return this.buffer=t,this}setType(t,e){return this.type=t,this.elementSize=e,this}setItemSize(t){return this.itemSize=t,this}setCount(t){return this.count=t,this}},W0=new te,Uu=class{constructor(t,e,n=0,s=1/0){this.ray=new ls(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new gr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):jt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return W0.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(W0),this}intersectObject(t,e=!0,n=[]){return ip(t,this,n,e),n.sort(X0),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)ip(t[s],this,n,e);return n.sort(X0),n}};function X0(i,t){return i.distance-t.distance}function ip(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)ip(r[a],t,e,!0)}}var Fu=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Ft("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=performance.now();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}},Ou=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=oe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(oe(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},Bu=class{constructor(t=1,e=0,n=0){this.radius=t,this.theta=e,this.y=n}set(t,e,n){return this.radius=t,this.theta=e,this.y=n,this}copy(t){return this.radius=t.radius,this.theta=t.theta,this.y=t.y,this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+n*n),this.theta=Math.atan2(t,n),this.y=e,this}clone(){return new this.constructor().copy(this)}},zu=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}},q0=new tt,Yl=class{constructor(t=new tt(1/0,1/0),e=new tt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=q0.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,q0).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Y0=new C,Xh=new C,fa=new C,da=new C,Hd=new C,wv=new C,Tv=new C,ku=class{constructor(t=new C,e=new C){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Y0.subVectors(t,this.start),Xh.subVectors(this.end,this.start);let n=Xh.dot(Xh);if(n===0)return 0;let r=Xh.dot(Y0)/n;return e&&(r=oe(r,0,1)),r}closestPointToPoint(t,e,n){let s=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(s).add(this.start)}distanceSqToLine3(t,e=wv,n=Tv){let s=10000000000000001e-32,r,a,o=this.start,l=t.start,c=this.end,h=t.end;fa.subVectors(c,o),da.subVectors(h,l),Hd.subVectors(o,l);let u=fa.dot(fa),f=da.dot(da),d=da.dot(Hd);if(u<=s&&f<=s)return e.copy(o),n.copy(l),e.distanceToSquared(n);if(u<=s)r=0,a=d/f,a=oe(a,0,1);else{let p=fa.dot(Hd);if(f<=s)a=0,r=oe(-p/u,0,1);else{let v=fa.dot(da),m=u*f-v*v;m!==0?r=oe((v*d-p*f)/m,0,1):r=0,a=(v*r+d)/f,a<0?(a=0,r=oe(-p/u,0,1)):a>1&&(a=1,r=oe((v-p)/u,0,1))}}return e.copy(o).addScaledVector(fa,r),n.copy(l).addScaledVector(da,a),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},Z0=new C,Gu=class extends Me{constructor(t,e){super(),this.light=t,this.matrixAutoUpdate=!1,this.color=e,this.type="SpotLightHelper";let n=new he,s=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,l=32;a<l;a++,o++){let c=a/l*Math.PI*2,h=o/l*Math.PI*2;s.push(Math.cos(c),Math.sin(c),1,Math.cos(h),Math.sin(h),1)}n.setAttribute("position",new Dt(s,3));let r=new Sn({fog:!1,toneMapped:!1});this.cone=new Qn(n,r),this.add(this.cone),this.update()}dispose(){super.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorldNeedsUpdate=!0;let t=this.light.distance?this.light.distance:1e3,e=t*Math.tan(this.light.angle);this.cone.scale.set(e,e,t),Z0.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(Z0),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},bs=new C,qh=new te,Wd=new te,Vu=class extends Qn{constructor(t){let e=r1(t),n=new he,s=[],r=[];for(let c=0;c<e.length;c++){let h=e[c];h.parent&&h.parent.isBone&&(s.push(0,0,0),s.push(0,0,0),r.push(0,0,0),r.push(0,0,0))}n.setAttribute("position",new Dt(s,3)),n.setAttribute("color",new Dt(r,3));let a=new Sn({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=t,this.bones=e,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1;let o=new St(255),l=new St(65280);this.setColors(o,l)}updateMatrixWorld(t){let e=this.bones,n=this.geometry,s=n.getAttribute("position");Wd.copy(this.root.matrixWorld).invert();for(let r=0,a=0;r<e.length;r++){let o=e[r];o.parent&&o.parent.isBone&&(qh.multiplyMatrices(Wd,o.matrixWorld),bs.setFromMatrixPosition(qh),s.setXYZ(a,bs.x,bs.y,bs.z),qh.multiplyMatrices(Wd,o.parent.matrixWorld),bs.setFromMatrixPosition(qh),s.setXYZ(a+1,bs.x,bs.y,bs.z),a+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(t)}setColors(t,e){let s=this.geometry.getAttribute("color");for(let r=0;r<s.count;r+=2)s.setXYZ(r,t.r,t.g,t.b),s.setXYZ(r+1,e.r,e.g,e.b);return s.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function r1(i){let t=[];i.isBone===!0&&t.push(i);for(let e=0;e<i.children.length;e++)t.push(...r1(i.children[e]));return t}var Hu=class extends Ae{constructor(t,e,n){let s=new Gi(e,4,2),r=new gn({wireframe:!0,fog:!1,toneMapped:!1});super(s,r),this.light=t,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},Av=new C,J0=new St,$0=new St,Wu=class extends Me{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";let s=new Oa(e);s.rotateY(Math.PI*.5),this.material=new gn({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let r=s.getAttribute("position"),a=new Float32Array(r.count*3);s.setAttribute("color",new Pe(a,3)),this.add(new Ae(s,this.material)),this.update()}dispose(){super.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let t=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let e=t.geometry.getAttribute("color");J0.copy(this.light.color),$0.copy(this.light.groundColor);for(let n=0,s=e.count;n<s;n++){let r=n<s/2?J0:$0;e.setXYZ(n,r.r,r.g,r.b)}e.needsUpdate=!0}this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),t.lookAt(Av.setFromMatrixPosition(this.light.matrixWorld).negate())}},Xu=class extends Qn{constructor(t=10,e=10,n=4473924,s=8947848){n=new St(n),s=new St(s);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let f=0,d=0,p=-o;f<=e;f++,p+=a){l.push(-o,0,p,o,0,p),l.push(p,0,-o,p,0,o);let v=f===r?n:s;v.toArray(c,d),d+=3,v.toArray(c,d),d+=3,v.toArray(c,d),d+=3,v.toArray(c,d),d+=3}let h=new he;h.setAttribute("position",new Dt(l,3)),h.setAttribute("color",new Dt(c,3));let u=new Sn({vertexColors:!0,toneMapped:!1});super(h,u),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},qu=class extends Qn{constructor(t=10,e=16,n=8,s=64,r=4473924,a=8947848){r=new St(r),a=new St(a);let o=[],l=[];if(e>1)for(let u=0;u<e;u++){let f=u/e*(Math.PI*2),d=Math.sin(f)*t,p=Math.cos(f)*t;o.push(0,0,0),o.push(d,0,p);let v=u&1?r:a;l.push(v.r,v.g,v.b),l.push(v.r,v.g,v.b)}for(let u=0;u<n;u++){let f=u&1?r:a,d=t-t/n*u;for(let p=0;p<s;p++){let v=p/s*(Math.PI*2),m=Math.sin(v)*d,g=Math.cos(v)*d;o.push(m,0,g),l.push(f.r,f.g,f.b),v=(p+1)/s*(Math.PI*2),m=Math.sin(v)*d,g=Math.cos(v)*d,o.push(m,0,g),l.push(f.r,f.g,f.b)}}let c=new he;c.setAttribute("position",new Dt(o,3)),c.setAttribute("color",new Dt(l,3));let h=new Sn({vertexColors:!0,toneMapped:!1});super(c,h),this.type="PolarGridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},K0=new C,Yh=new C,Q0=new C,Yu=class extends Me{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",e===void 0&&(e=1);let s=new he;s.setAttribute("position",new Dt([-e,e,0,e,e,0,e,-e,0,-e,-e,0,-e,e,0],3));let r=new Sn({fog:!1,toneMapped:!1});this.lightPlane=new yi(s,r),this.add(this.lightPlane),s=new he,s.setAttribute("position",new Dt([0,0,0,0,0,1],3)),this.targetLine=new yi(s,r),this.add(this.targetLine),this.update()}dispose(){super.dispose(),this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),K0.setFromMatrixPosition(this.light.matrixWorld),Yh.setFromMatrixPosition(this.light.target.matrixWorld),Q0.subVectors(Yh,K0),this.lightPlane.lookAt(Yh),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(Yh),this.targetLine.scale.z=Q0.length()}},Zh=new C,en=new Ir,Zu=class extends Qn{constructor(t){let e=new he,n=new Sn({color:16777215,vertexColors:!0,toneMapped:!1}),s=[],r=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(p,v){l(p),l(v)}function l(p){s.push(0,0,0),r.push(0,0,0),a[p]===void 0&&(a[p]=[]),a[p].push(s.length/3-1)}e.setAttribute("position",new Dt(s,3)),e.setAttribute("color",new Dt(r,3)),super(e,n),this.type="CameraHelper",this.camera=t,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let c=new St(16755200),h=new St(16711680),u=new St(43775),f=new St(16777215),d=new St(3355443);this.setColors(c,h,u,f,d)}setColors(t,e,n,s,r){let o=this.geometry.getAttribute("color");return o.setXYZ(0,t.r,t.g,t.b),o.setXYZ(1,t.r,t.g,t.b),o.setXYZ(2,t.r,t.g,t.b),o.setXYZ(3,t.r,t.g,t.b),o.setXYZ(4,t.r,t.g,t.b),o.setXYZ(5,t.r,t.g,t.b),o.setXYZ(6,t.r,t.g,t.b),o.setXYZ(7,t.r,t.g,t.b),o.setXYZ(8,t.r,t.g,t.b),o.setXYZ(9,t.r,t.g,t.b),o.setXYZ(10,t.r,t.g,t.b),o.setXYZ(11,t.r,t.g,t.b),o.setXYZ(12,t.r,t.g,t.b),o.setXYZ(13,t.r,t.g,t.b),o.setXYZ(14,t.r,t.g,t.b),o.setXYZ(15,t.r,t.g,t.b),o.setXYZ(16,t.r,t.g,t.b),o.setXYZ(17,t.r,t.g,t.b),o.setXYZ(18,t.r,t.g,t.b),o.setXYZ(19,t.r,t.g,t.b),o.setXYZ(20,t.r,t.g,t.b),o.setXYZ(21,t.r,t.g,t.b),o.setXYZ(22,t.r,t.g,t.b),o.setXYZ(23,t.r,t.g,t.b),o.setXYZ(24,e.r,e.g,e.b),o.setXYZ(25,e.r,e.g,e.b),o.setXYZ(26,e.r,e.g,e.b),o.setXYZ(27,e.r,e.g,e.b),o.setXYZ(28,e.r,e.g,e.b),o.setXYZ(29,e.r,e.g,e.b),o.setXYZ(30,e.r,e.g,e.b),o.setXYZ(31,e.r,e.g,e.b),o.setXYZ(32,n.r,n.g,n.b),o.setXYZ(33,n.r,n.g,n.b),o.setXYZ(34,n.r,n.g,n.b),o.setXYZ(35,n.r,n.g,n.b),o.setXYZ(36,n.r,n.g,n.b),o.setXYZ(37,n.r,n.g,n.b),o.setXYZ(38,s.r,s.g,s.b),o.setXYZ(39,s.r,s.g,s.b),o.setXYZ(40,r.r,r.g,r.b),o.setXYZ(41,r.r,r.g,r.b),o.setXYZ(42,r.r,r.g,r.b),o.setXYZ(43,r.r,r.g,r.b),o.setXYZ(44,r.r,r.g,r.b),o.setXYZ(45,r.r,r.g,r.b),o.setXYZ(46,r.r,r.g,r.b),o.setXYZ(47,r.r,r.g,r.b),o.setXYZ(48,r.r,r.g,r.b),o.setXYZ(49,r.r,r.g,r.b),o.needsUpdate=!0,this}update(){let t=this.geometry,e=this.pointMap,n=1,s=1,r,a;if(en.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)r=1,a=0;else if(this.camera.coordinateSystem===Wn)r=-1,a=1;else if(this.camera.coordinateSystem===Es)r=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);sn("c",e,t,en,0,0,r),sn("t",e,t,en,0,0,a),sn("n1",e,t,en,-n,-s,r),sn("n2",e,t,en,n,-s,r),sn("n3",e,t,en,-n,s,r),sn("n4",e,t,en,n,s,r),sn("f1",e,t,en,-n,-s,a),sn("f2",e,t,en,n,-s,a),sn("f3",e,t,en,-n,s,a),sn("f4",e,t,en,n,s,a),sn("u1",e,t,en,n*.7,s*1.1,r),sn("u2",e,t,en,-n*.7,s*1.1,r),sn("u3",e,t,en,0,s*2,r),sn("cf1",e,t,en,-n,0,a),sn("cf2",e,t,en,n,0,a),sn("cf3",e,t,en,0,-s,a),sn("cf4",e,t,en,0,s,a),sn("cn1",e,t,en,-n,0,r),sn("cn2",e,t,en,n,0,r),sn("cn3",e,t,en,0,-s,r),sn("cn4",e,t,en,0,s,r),t.getAttribute("position").needsUpdate=!0}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function sn(i,t,e,n,s,r,a){Zh.set(s,r,a).unproject(n);let o=t[i];if(o!==void 0){let l=e.getAttribute("position");for(let c=0,h=o.length;c<h;c++)l.setXYZ(o[c],Zh.x,Zh.y,Zh.z)}}var Jh=new pn,Ju=class extends Qn{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),s=new Float32Array(24),r=new he;r.setIndex(new Pe(n,1)),r.setAttribute("position",new Pe(s,3)),super(r,new Sn({color:e,toneMapped:!1})),this.object=t,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&Jh.setFromObject(this.object),Jh.isEmpty())return;let t=Jh.min,e=Jh.max,n=this.geometry.attributes.position,s=n.array;s[0]=e.x,s[1]=e.y,s[2]=e.z,s[3]=t.x,s[4]=e.y,s[5]=e.z,s[6]=t.x,s[7]=t.y,s[8]=e.z,s[9]=e.x,s[10]=t.y,s[11]=e.z,s[12]=e.x,s[13]=e.y,s[14]=t.z,s[15]=t.x,s[16]=e.y,s[17]=t.z,s[18]=t.x,s[19]=t.y,s[20]=t.z,s[21]=e.x,s[22]=t.y,s[23]=t.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(t){return this.object=t,this.update(),this}copy(t,e){return super.copy(t,e),this.object=t.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},$u=class extends Qn{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),s=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],r=new he;r.setIndex(new Pe(n,1)),r.setAttribute("position",new Dt(s,3)),super(r,new Sn({color:e,toneMapped:!1})),this.box=t,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(t){let e=this.box;e.isEmpty()||(e.getCenter(this.position),e.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(t))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Ku=class extends yi{constructor(t,e=1,n=16776960){let s=n,r=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new he;a.setAttribute("position",new Dt(r,3)),a.computeBoundingSphere(),super(a,new Sn({color:s,toneMapped:!1})),this.type="PlaneHelper",this.plane=t,this.size=e;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],l=new he;l.setAttribute("position",new Dt(o,3)),l.computeBoundingSphere(),this.add(new Ae(l,new gn({color:s,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(t){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(t)}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},j0=new C,$h,Xd,Qu=class extends Me{constructor(t=new C(0,0,1),e=new C(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",$h===void 0&&($h=new he,$h.setAttribute("position",new Dt([0,0,0,0,1,0],3)),Xd=new Ns(.5,1,5,1),Xd.translate(0,-.5,0)),this.position.copy(e),this.line=new yi($h,new Sn({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Ae(Xd,new gn({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{j0.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(j0,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},ju=class extends Qn{constructor(t=1){let e=[0,0,0,t,0,0,0,0,0,0,t,0,0,0,0,0,0,t],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],s=new he;s.setAttribute("position",new Dt(e,3)),s.setAttribute("color",new Dt(n,3));let r=new Sn({vertexColors:!0,toneMapped:!1});super(s,r),this.type="AxesHelper"}setColors(t,e,n){let s=new St,r=this.geometry.attributes.color.array;return s.set(t),s.toArray(r,0),s.toArray(r,3),s.set(e),s.toArray(r,6),s.toArray(r,9),s.set(n),s.toArray(r,12),s.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},tf=class{constructor(){this.type="ShapePath",this.color=new St,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new ki,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,s){return this.currentPath.quadraticCurveTo(t,e,n,s),this}bezierCurveTo(t,e,n,s,r,a){return this.currentPath.bezierCurveTo(t,e,n,s,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(l,c){let h=!1,u=c.length;for(let f=0,d=u-1;f<u;d=f++){let p=c[f],v=c[d];p.y>l.y!=v.y>l.y&&l.x<(v.x-p.x)*(l.y-p.y)/(v.y-p.y)+p.x&&(h=!h)}return h}function e(l,c){let h=c.getCenter(new tt);if(t(h,l))return h;let u=h.y,f=[],d=l.length;for(let p=0;p<d;p++){let v=l[p],m=l[(p+1)%d];if(v.y>u!=m.y>u){let g=v.x+(u-v.y)*(m.x-v.x)/(m.y-v.y);f.push(g)}}return f.length>1&&(f.sort((p,v)=>p-v),h.x=(f[0]+f[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(Ft('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let s=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=si.area(c);if(h===0)continue;let u=new Yl;for(let f=0;f<c.length;f++)u.expandByPoint(c[f]);r.push({subPath:l,points:c,boundingBox:u,interiorPoint:e(c,u),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let u=l-1;u>=0;u--){let f=r[u];if(f.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,f.points)){c.container=f.exclude?f.container:f,h=f.winding,c.winding+=h;break}}s(c.winding)===s(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new jn;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new ki;h.curves=l.subPath.curves,c.holes.push(h)}return a}},ef=class extends Xn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}},rs=Ev();function Ev(){let i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function Rv(i){Math.abs(i)>65504&&Ft("DataUtils.toHalfFloat(): Value out of range."),i=oe(i,-65504,65504),rs.floatView[0]=i;let t=rs.uint32View[0],e=t>>23&511;return rs.baseTable[e]+((t&8388607)>>rs.shiftTable[e])}function Cv(i){let t=i>>10;return rs.uint32View[0]=rs.mantissaTable[rs.offsetTable[t]+(i&1023)]+rs.exponentTable[t],rs.floatView[0]}var nf=class{static toHalfFloat(t){return Rv(t)}static fromHalfFloat(t){return Cv(t)}};function Iv(i,t){let e=i.image&&i.image.width?i.image.width/i.image.height:1;return e>t?(i.repeat.x=1,i.repeat.y=e/t,i.offset.x=0,i.offset.y=(1-i.repeat.y)/2):(i.repeat.x=t/e,i.repeat.y=1,i.offset.x=(1-i.repeat.x)/2,i.offset.y=0),i}function Pv(i,t){let e=i.image&&i.image.width?i.image.width/i.image.height:1;return e>t?(i.repeat.x=t/e,i.repeat.y=1,i.offset.x=(1-i.repeat.x)/2,i.offset.y=0):(i.repeat.x=1,i.repeat.y=e/t,i.offset.x=0,i.offset.y=(1-i.repeat.y)/2),i}function Lv(i){return i.repeat.x=1,i.repeat.y=1,i.offset.x=0,i.offset.y=0,i}function Cf(i,t,e,n){let s=Dv(n);switch(e){case yf:return i*t;case ec:return i*t/s.components*s.byteLength;case Qa:return i*t/s.components*s.byteLength;case ds:return i*t*2/s.components*s.byteLength;case nc:return i*t*2/s.components*s.byteLength;case Mf:return i*t*3/s.components*s.byteLength;case Bn:return i*t*4/s.components*s.byteLength;case ic:return i*t*4/s.components*s.byteLength;case ja:case to:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case eo:case no:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case rc:case oc:return Math.max(i,16)*Math.max(t,8)/4;case sc:case ac:return Math.max(i,8)*Math.max(t,8)/2;case lc:case cc:case uc:case fc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case hc:case io:case dc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case mc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case gc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case xc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case _c:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case vc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case yc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Mc:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Sc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case bc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case wc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Tc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ac:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ec:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Rc:case Cc:case Ic:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Pc:case Lc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case so:case Dc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Dv(i){switch(i){case kn:case gf:return{byteLength:1,components:1};case Br:case xf:case fn:return{byteLength:2,components:1};case jl:case tc:return{byteLength:2,components:4};case ti:case Ql:case mn:return{byteLength:4,components:1};case _f:case vf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}var sf=class{static contain(t,e){return Iv(t,e)}static cover(t,e){return Pv(t,e)}static fill(t){return Lv(t)}static getByteLength(t,e,n,s){return Cf(t,e,n,s)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ft("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function E1(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Nv(i){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,f=h.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function n(l,c,h){let u=c.array,f=c.updateRanges;if(i.bindBuffer(h,l),f.length===0)i.bufferSubData(h,0,u);else{f.sort(s);let d=0;for(let p=1;p<f.length;p++){let v=f[d],m=f[p];m.start<=v.start+v.count+1?v.count=Math.max(v.count,m.start+m.count-v.start):(++d,f[d]=m)}f.length=d+1;for(let p=0,v=f.length;p<v;p++){let m=f[p];i.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Uv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ov=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Bv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,kv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Vv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Wv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Xv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,qv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Yv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Zv=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Jv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,$v=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Kv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Qv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,jv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ty=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ey=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ny=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,iy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,sy=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ry=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,ay=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,oy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ly=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,cy=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,hy="gl_FragColor = linearToOutputTexel( gl_FragColor );",uy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,dy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,py=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,my=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,gy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_y=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,vy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,My=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Sy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,by=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,wy=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ty=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Ay=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Ey=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ry=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Cy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Iy=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Py=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ly=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Dy=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ny=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Uy=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fy=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Oy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,By=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ky=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Gy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Hy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Wy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Yy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Zy=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Jy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$y=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ky=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,jy=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,tM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,eM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,iM=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,sM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,aM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,oM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cM=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,hM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,uM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gM=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,xM=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,_M=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,vM=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,MM=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,SM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bM=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,wM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,TM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,AM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,EM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,RM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,CM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,IM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,PM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,LM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,DM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,NM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,UM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,FM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,OM=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,BM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,GM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,VM=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,HM=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,WM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,XM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qM=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,YM=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ZM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,JM=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$M=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,KM=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,QM=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,jM=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t2=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,e2=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,n2=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i2=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s2=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,r2=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,a2=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o2=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l2=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,c2=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,h2=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,u2=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,f2=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,d2=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ve={alphahash_fragment:Uv,alphahash_pars_fragment:Fv,alphamap_fragment:Ov,alphamap_pars_fragment:Bv,alphatest_fragment:zv,alphatest_pars_fragment:kv,aomap_fragment:Gv,aomap_pars_fragment:Vv,batching_pars_vertex:Hv,batching_vertex:Wv,begin_vertex:Xv,beginnormal_vertex:qv,bsdfs:Yv,iridescence_fragment:Zv,bumpmap_pars_fragment:Jv,clipping_planes_fragment:$v,clipping_planes_pars_fragment:Kv,clipping_planes_pars_vertex:Qv,clipping_planes_vertex:jv,color_fragment:ty,color_pars_fragment:ey,color_pars_vertex:ny,color_vertex:iy,common:sy,defaultnormal_vertex:ry,displacementmap_pars_vertex:ay,displacementmap_vertex:oy,emissivemap_fragment:ly,emissivemap_pars_fragment:cy,colorspace_fragment:hy,colorspace_pars_fragment:uy,envmap_fragment:fy,envmap_common_pars_fragment:dy,envmap_pars_fragment:py,envmap_pars_vertex:my,envmap_physical_pars_fragment:Ay,envmap_vertex:gy,fog_vertex:xy,fog_pars_vertex:_y,fog_fragment:vy,fog_pars_fragment:yy,gradientmap_pars_fragment:My,lightmap_pars_fragment:Sy,lights_lambert_fragment:by,lights_lambert_pars_fragment:wy,lights_pars_begin:Ty,lights_toon_fragment:Ey,lights_toon_pars_fragment:Ry,lights_phong_fragment:Cy,lights_phong_pars_fragment:Iy,lights_physical_fragment:Py,lights_physical_pars_fragment:Ly,lights_fragment_begin:Dy,lights_fragment_maps:Ny,lights_fragment_end:Uy,lightprobes_pars_fragment:Fy,logdepthbuf_fragment:Oy,logdepthbuf_pars_fragment:By,logdepthbuf_pars_vertex:zy,logdepthbuf_vertex:ky,map_fragment:Gy,map_pars_fragment:Vy,map_particle_fragment:Hy,map_particle_pars_fragment:Wy,metalnessmap_fragment:Xy,metalnessmap_pars_fragment:qy,morphinstance_vertex:Yy,morphcolor_vertex:Zy,morphnormal_vertex:Jy,morphtarget_pars_vertex:$y,morphtarget_vertex:Ky,normal_fragment_begin:Qy,normal_fragment_maps:jy,normal_pars_fragment:tM,normal_pars_vertex:eM,normal_vertex:nM,normalmap_pars_fragment:iM,clearcoat_normal_fragment_begin:sM,clearcoat_normal_fragment_maps:rM,clearcoat_pars_fragment:aM,iridescence_pars_fragment:oM,opaque_fragment:lM,packing:cM,premultiplied_alpha_fragment:hM,project_vertex:uM,dithering_fragment:fM,dithering_pars_fragment:dM,roughnessmap_fragment:pM,roughnessmap_pars_fragment:mM,shadowmap_pars_fragment:gM,shadowmap_pars_vertex:xM,shadowmap_vertex:_M,shadowmask_pars_fragment:vM,skinbase_vertex:yM,skinning_pars_vertex:MM,skinning_vertex:SM,skinnormal_vertex:bM,specularmap_fragment:wM,specularmap_pars_fragment:TM,tonemapping_fragment:AM,tonemapping_pars_fragment:EM,transmission_fragment:RM,transmission_pars_fragment:CM,uv_pars_fragment:IM,uv_pars_vertex:PM,uv_vertex:LM,worldpos_vertex:DM,background_vert:NM,background_frag:UM,backgroundCube_vert:FM,backgroundCube_frag:OM,cube_vert:BM,cube_frag:zM,depth_vert:kM,depth_frag:GM,distance_vert:VM,distance_frag:HM,equirect_vert:WM,equirect_frag:XM,linedashed_vert:qM,linedashed_frag:YM,meshbasic_vert:ZM,meshbasic_frag:JM,meshlambert_vert:$M,meshlambert_frag:KM,meshmatcap_vert:QM,meshmatcap_frag:jM,meshnormal_vert:t2,meshnormal_frag:e2,meshphong_vert:n2,meshphong_frag:i2,meshphysical_vert:s2,meshphysical_frag:r2,meshtoon_vert:a2,meshtoon_frag:o2,points_vert:l2,points_frag:c2,shadow_vert:h2,shadow_frag:u2,sprite_vert:f2,sprite_frag:d2},ao=class extends Ke{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ls(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new zi(5,5,5),r=new Ye({name:"CubemapFromEquirect",uniforms:zr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:bn,blending:Wi});r.uniforms.tEquirect.value=e;let a=new Ae(s,r),o=e.minFilter;return e.minFilter===qi&&(e.minFilter=$e),new Lr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Lf=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Lr(1,10,null),this._boxMesh=new Ae(new zi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===li||t.mapping===Xi?(this._cubemapMaterial===null&&(this._cubemapMaterial=o1(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=a1(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=o1(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=a1(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Df(i,t,e){return new ao(i,{minFilter:qi,generateMipmaps:t,type:fn,colorSpace:ya,depthBuffer:e})}function oo(i,t,e){return new Ye({name:i,uniforms:t,vertexShader:ve.cube_vert,fragmentShader:e,side:bn,blending:Wi,depthTest:!1,depthWrite:!1})}function a1(i){return oo(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function o1(i){return oo(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var p2=256,l1=256,m2=512,jp=class{constructor(t){this._cubeMapGenerator=new Lf(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Fc(6/r),16),p2),o=Math.min(2*a,l1),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Df(a,!1,!1),n.texture.minFilter=$e);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=g2());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===li||t.mapping===Xi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Fc(s),l1),m2);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Df(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function g2(){return oo("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var zt={common:{diffuse:{value:new St(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ce},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ce}},envmap:{envMap:{value:null},envMapRotation:{value:new ce},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ce}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ce}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ce},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ce},normalScale:{value:new tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ce},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ce}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ce}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ce}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new St(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new St(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0},uvTransform:{value:new ce}},sprite:{diffuse:{value:new St(16777215)},opacity:{value:1},center:{value:new tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ce},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0}}},Ri={basic:{uniforms:Dn([zt.common,zt.specularmap,zt.envmap,zt.aomap,zt.lightmap,zt.fog]),vertexShader:ve.meshbasic_vert,fragmentShader:ve.meshbasic_frag},lambert:{uniforms:Dn([zt.common,zt.specularmap,zt.envmap,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.fog,zt.lights,{emissive:{value:new St(0)},envMapIntensity:{value:1}}]),vertexShader:ve.meshlambert_vert,fragmentShader:ve.meshlambert_frag},phong:{uniforms:Dn([zt.common,zt.specularmap,zt.envmap,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.fog,zt.lights,{emissive:{value:new St(0)},specular:{value:new St(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ve.meshphong_vert,fragmentShader:ve.meshphong_frag},standard:{uniforms:Dn([zt.common,zt.envmap,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.roughnessmap,zt.metalnessmap,zt.fog,zt.lights,{emissive:{value:new St(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag},toon:{uniforms:Dn([zt.common,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.gradientmap,zt.fog,zt.lights,{emissive:{value:new St(0)}}]),vertexShader:ve.meshtoon_vert,fragmentShader:ve.meshtoon_frag},matcap:{uniforms:Dn([zt.common,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.fog,{matcap:{value:null}}]),vertexShader:ve.meshmatcap_vert,fragmentShader:ve.meshmatcap_frag},points:{uniforms:Dn([zt.points,zt.fog]),vertexShader:ve.points_vert,fragmentShader:ve.points_frag},dashed:{uniforms:Dn([zt.common,zt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ve.linedashed_vert,fragmentShader:ve.linedashed_frag},depth:{uniforms:Dn([zt.common,zt.displacementmap]),vertexShader:ve.depth_vert,fragmentShader:ve.depth_frag},normal:{uniforms:Dn([zt.common,zt.bumpmap,zt.normalmap,zt.displacementmap,{opacity:{value:1}}]),vertexShader:ve.meshnormal_vert,fragmentShader:ve.meshnormal_frag},sprite:{uniforms:Dn([zt.sprite,zt.fog]),vertexShader:ve.sprite_vert,fragmentShader:ve.sprite_frag},background:{uniforms:{uvTransform:{value:new ce},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ve.background_vert,fragmentShader:ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ce}},vertexShader:ve.backgroundCube_vert,fragmentShader:ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ve.cube_vert,fragmentShader:ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ve.equirect_vert,fragmentShader:ve.equirect_frag},distance:{uniforms:Dn([zt.common,zt.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ve.distance_vert,fragmentShader:ve.distance_frag},shadow:{uniforms:Dn([zt.lights,zt.fog,{color:{value:new St(0)},opacity:{value:1}}]),vertexShader:ve.shadow_vert,fragmentShader:ve.shadow_frag}};Ri.physical={uniforms:Dn([Ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ce},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ce},clearcoatNormalScale:{value:new tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ce},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ce},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ce},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ce},sheen:{value:0},sheenColor:{value:new St(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ce},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ce},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ce},transmissionSamplerSize:{value:new tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ce},attenuationDistance:{value:0},attenuationColor:{value:new St(0)},specularColor:{value:new St(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ce},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ce},anisotropyVector:{value:new tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ce}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag};var If={r:0,b:0,g:0},x2=new te,R1=new ce;R1.set(-1,0,0,0,1,0,0,0,1);function _2(i,t,e,n,s,r){let a=new St(0),o=s===!0?0:1,l,c,h=null,u=0,f=null,d=new WeakMap,p=null;function v(S){let M=S.isScene===!0?S.background:null;if(M&&M.isTexture){let x=M.mapping;(x===li||x===Xi||x===Fr||x===Or)&&S.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(S):M=t.get(M)}return M}function m(S){let M=S.background,x=d.get(S);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},d.set(S,x));let w=S.backgroundBlurriness;if(x.texture!==M||x.version!==M.pmremVersion||x.blurriness!==w){let I=M.image;if(!(I&&(M.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new jp(i)),x.renderTarget=p.fromTexture(M,w,x.renderTarget),x.texture!==M&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),M.addEventListener("dispose",x.onTextureDispose),x.texture=M),x.version=M.pmremVersion,x.blurriness=w}return x.renderTarget.texture}function g(S){let M=!1,x=v(S);x===null?T(a,o):x&&x.isColor&&(T(x,1),M=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(S,M){let x=v(M);x&&x.isCubeTexture?(c===void 0&&(c=new Ae(new zi(1,1,1),new Ye({name:"BackgroundCubeMaterial",uniforms:zr(Ri.backgroundCube.uniforms),vertexShader:Ri.backgroundCube.vertexShader,fragmentShader:Ri.backgroundCube.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(x2.makeRotationFromEuler(M.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(R1),c.material.toneMapped=Te.getTransfer(x.colorSpace)!==Be,(h!==x||u!==x.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,f=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Ae(new Si(2,2),new Ye({name:"BackgroundMaterial",uniforms:zr(Ri.background.uniforms),vertexShader:Ri.background.vertexShader,fragmentShader:Ri.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Te.getTransfer(x.colorSpace)!==Be,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,f=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function T(S,M){S.getRGB(If,Yp(i)),e.buffers.color.setClear(If.r,If.g,If.b,M,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(S,M=1){a.set(S),o=M,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,T(a,o)},render:g,addToRenderList:y,dispose:b}}function v2(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(N,B,U,z,q){let nt=!1,V=u(N,z,U,B);r!==V&&(r=V,c(r.object)),nt=d(N,z,U,q),nt&&p(N,z,U,q),q!==null&&t.update(q,i.ELEMENT_ARRAY_BUFFER),(nt||a)&&(a=!1,b(N,B,U,z),q!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(q).buffer))}function l(){return i.createVertexArray()}function c(N){return i.bindVertexArray(N)}function h(N){return i.deleteVertexArray(N)}function u(N,B,U,z){let q=z.wireframe===!0,nt=n[B.id];nt===void 0&&(nt={},n[B.id]=nt);let V=N.isInstancedMesh===!0?N.id:0,ct=nt[V];ct===void 0&&(ct={},nt[V]=ct);let K=ct[U.id];K===void 0&&(K={},ct[U.id]=K);let ht=K[q];return ht===void 0&&(ht=f(l()),K[q]=ht),ht}function f(N){let B=[],U=[],z=[];for(let q=0;q<e;q++)B[q]=0,U[q]=0,z[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:U,attributeDivisors:z,object:N,attributes:{},index:null}}function d(N,B,U,z){let q=r.attributes,nt=B.attributes,V=0,ct=U.getAttributes();for(let K in ct)if(ct[K].location>=0){let Rt=q[K],kt=nt[K];if(kt===void 0&&(K==="instanceMatrix"&&N.instanceMatrix&&(kt=N.instanceMatrix),K==="instanceColor"&&N.instanceColor&&(kt=N.instanceColor)),Rt===void 0||Rt.attribute!==kt||kt&&Rt.data!==kt.data)return!0;V++}return r.attributesNum!==V||r.index!==z}function p(N,B,U,z){let q={},nt=B.attributes,V=0,ct=U.getAttributes();for(let K in ct)if(ct[K].location>=0){let Rt=nt[K];Rt===void 0&&(K==="instanceMatrix"&&N.instanceMatrix&&(Rt=N.instanceMatrix),K==="instanceColor"&&N.instanceColor&&(Rt=N.instanceColor));let kt={};kt.attribute=Rt,Rt&&Rt.data&&(kt.data=Rt.data),q[K]=kt,V++}r.attributes=q,r.attributesNum=V,r.index=z}function v(){let N=r.newAttributes;for(let B=0,U=N.length;B<U;B++)N[B]=0}function m(N){g(N,0)}function g(N,B){let U=r.newAttributes,z=r.enabledAttributes,q=r.attributeDivisors;U[N]=1,z[N]===0&&(i.enableVertexAttribArray(N),z[N]=1),q[N]!==B&&(i.vertexAttribDivisor(N,B),q[N]=B)}function y(){let N=r.newAttributes,B=r.enabledAttributes;for(let U=0,z=B.length;U<z;U++)B[U]!==N[U]&&(i.disableVertexAttribArray(U),B[U]=0)}function T(N,B,U,z,q,nt,V){V===!0?i.vertexAttribIPointer(N,B,U,q,nt):i.vertexAttribPointer(N,B,U,z,q,nt)}function b(N,B,U,z){v();let q=z.attributes,nt=U.getAttributes(),V=B.defaultAttributeValues;for(let ct in nt){let K=nt[ct];if(K.location>=0){let ht=q[ct];if(ht===void 0&&(ct==="instanceMatrix"&&N.instanceMatrix&&(ht=N.instanceMatrix),ct==="instanceColor"&&N.instanceColor&&(ht=N.instanceColor)),ht!==void 0){let Rt=ht.normalized,kt=ht.itemSize,fe=t.get(ht);if(fe===void 0)continue;let it=fe.buffer,Nt=fe.type,Xt=fe.bytesPerElement,J=Nt===i.INT||Nt===i.UNSIGNED_INT||ht.gpuType===Ql;if(ht.isInterleavedBufferAttribute){let j=ht.data,ut=j.isInterleavedBuffer===!0?j.stride:j.itemSize,G=ht.offset;if(j.isInstancedInterleavedBuffer||j.isInstancedBufferAttribute){for(let st=0;st<K.locationSize;st++)g(K.location+st,j.meshPerAttribute);N.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let st=0;st<K.locationSize;st++)m(K.location+st);i.bindBuffer(i.ARRAY_BUFFER,it);for(let st=0;st<K.locationSize;st++)T(K.location+st,kt/K.locationSize,Nt,Rt,ut*Xt,(G+kt/K.locationSize*st)*Xt,J)}else{if(ht.isInstancedBufferAttribute){for(let j=0;j<K.locationSize;j++)g(K.location+j,ht.meshPerAttribute);N.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let j=0;j<K.locationSize;j++)m(K.location+j);i.bindBuffer(i.ARRAY_BUFFER,it);for(let j=0;j<K.locationSize;j++)T(K.location+j,kt/K.locationSize,Nt,Rt,kt*Xt,kt/K.locationSize*j*Xt,J)}}else if(V!==void 0){let Rt=V[ct];if(Rt!==void 0)switch(Rt.length){case 2:i.vertexAttrib2fv(K.location,Rt);break;case 3:i.vertexAttrib3fv(K.location,Rt);break;case 4:i.vertexAttrib4fv(K.location,Rt);break;default:i.vertexAttrib1fv(K.location,Rt)}}}}y()}function S(){I();for(let N in n){let B=n[N];for(let U in B){let z=B[U];for(let q in z){let nt=z[q];for(let V in nt)h(nt[V].object),delete nt[V];delete z[q]}}delete n[N]}}function M(N){if(n[N.id]===void 0)return;let B=n[N.id];for(let U in B){let z=B[U];for(let q in z){let nt=z[q];for(let V in nt)h(nt[V].object),delete nt[V];delete z[q]}}delete n[N.id]}function x(N){for(let B in n){let U=n[B];for(let z in U){let q=U[z];if(q[N.id]===void 0)continue;let nt=q[N.id];for(let V in nt)h(nt[V].object),delete nt[V];delete q[N.id]}}}function w(N){for(let B in n){let U=n[B],z=N.isInstancedMesh===!0?N.id:0,q=U[z];if(q!==void 0){for(let nt in q){let V=q[nt];for(let ct in V)h(V[ct].object),delete V[ct];delete q[nt]}delete U[z],Object.keys(U).length===0&&delete n[B]}}}function I(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfObject:w,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function y2(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function M2(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==Bn&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let w=x===fn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==kn&&x!==mn&&!w&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ft("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ft("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ft("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:T,maxFragmentUniforms:b,maxSamples:S,samples:M}}function S2(i){let t=this,e=null,n=0,s=!1,r=!1,a=new ii,o=new ce,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let y=r?0:n,T=y*4,b=g.clippingState||null;l.value=b,b=h(p,f,T,d);for(let S=0;S!==T;++S)b[S]=e[S];g.clippingState=b,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,p){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=l.value,p!==!0||m===null){let g=d+v*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let T=0,b=d;T!==v;++T,b+=4)a.copy(u[T]).applyMatrix4(y,o),a.normal.toArray(m,b),m[b+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}var c1=256,b2=3,w2=20,C1=256,I1=16,T2=3,A2=new C,E2=new St,kr=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Lf(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=A2}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(E2));let m=new Lr(n,s,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(c1,Fc(t))}_fromTexture(t,e){t.mapping===li||t.mapping===Xi?this._setSize(t.image.length===0?c1:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Df(t,!1,!1),n=Math.log2(t)-b2;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Df(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=R2(),this._integrationMaterial=C2());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/I1);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-T2)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(C1*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=I2());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function R2(){return oo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${C1}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function C2(){return oo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:I1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function I2(){return oo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${w2}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function P2(i){let t=new WeakMap,e=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Fr||d===Or)if(t.has(f)){let p=t.get(f).texture;return o(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let v=new ao(p.height);return v.fromEquirectangularTexture(i,f),t.set(f,v),f.addEventListener("dispose",c),o(v.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Fr||d===Or,v=d===li||d===Xi;if(p||v){let m=e.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new kr(i)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{let y=f.image;return p&&y&&y.height>0||v&&y&&l(y)?(n===null&&(n=new kr(i)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function o(f,d){return d===Fr?f.mapping=li:d===Or&&(f.mapping=Xi),f}function l(f){let d=0,p=6;for(let v=0;v<p;v++)f[v]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function L2(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Tn("WebGLRenderer: "+n+" extension not supported."),s}}}function D2(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),e.memory.geometries++),v}function h(p){let v=p.attributes;for(let m in v)t.update(v[m],i.ARRAY_BUFFER)}function u(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=v!==null?v.count:m.count-1,T=m.count>=65535?vr:_r,b=new T(Math.ceil(y/3)*6,1),S=b.array;if(v!==null){let x=v.array;g=v.version;for(let w=0,I=0;w<y;w+=3){let R=x[w+0],N=x[w+1],B=x[w+2];S[I++]=R,S[I++]=N,S[I++]=N,S[I++]=B,S[I++]=B,S[I++]=R}}else{g=m.version;for(let x=0,w=0;x<y;x+=3){let I=x+0,R=x+1,N=x+2;S[w++]=I,S[w++]=R,S[w++]=R,S[w++]=N,S[w++]=N,S[w++]=I}}b.version=g;let M=r.get(p);M&&t.remove(M),r.set(p,b)}function f(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in s){let v=s[p].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function N2(i,t,e){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){i.drawElements(n,f,r,u*a),e.update(f,n,1)}function c(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*a,d),e.update(f,n,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let v=0;for(let m=0;m<d;m++)v+=f[m];e.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function U2(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:jt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function F2(i,t,e){let n=new WeakMap,s=new Le;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==u){let I=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",I)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],T=0;d===!0&&(T=1),p===!0&&(T=2),v===!0&&(T=3);let b=o.attributes.position.count*T,S=1;b>t.maxTextureSize&&(S=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let M=new Float32Array(b*S*4*u),x=new pr(M,b,S,u);x.type=mn,x.needsUpdate=!0;let w=T*4;for(let R=0;R<u;R++){let N=m[R],B=g[R],U=y[R],z=b*S*4*R;for(let q=0;q<N.count;q++){let nt=q*w;d===!0&&(s.fromBufferAttribute(N,q),M[z+nt+0]=s.x,M[z+nt+1]=s.y,M[z+nt+2]=s.z,M[z+nt+3]=0),p===!0&&(s.fromBufferAttribute(B,q),M[z+nt+4]=s.x,M[z+nt+5]=s.y,M[z+nt+6]=s.z,M[z+nt+7]=0),v===!0&&(s.fromBufferAttribute(U,q),M[z+nt+8]=s.x,M[z+nt+9]=s.y,M[z+nt+10]=s.z,M[z+nt+11]=U.itemSize===4?s.w:1)}}f={count:u,texture:x,size:new tt(b,S)},n.set(o,f),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function O2(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var B2={[cf]:"LINEAR_TONE_MAPPING",[hf]:"REINHARD_TONE_MAPPING",[uf]:"CINEON_TONE_MAPPING",[$a]:"ACES_FILMIC_TONE_MAPPING",[df]:"AGX_TONE_MAPPING",[pf]:"NEUTRAL_TONE_MAPPING",[ff]:"CUSTOM_TONE_MAPPING"};function z2(i,t,e,n,s,r){let a=new Ke(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new he;h.setAttribute("position",new Dt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Dt([0,2,0,0,2,0],2));let u=new Ba({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ae(h,u),d=new us(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,y=null,T=[],b=!1,S=performance.now();this.setSize=function(M,x){a.setSize(M,x),o!==null&&o.setSize(M,x),l!==null&&l.setSize(M,x);for(let w=0;w<T.length;w++){let I=T[w];I.setSize&&I.setSize(M,x)}},this.setEffects=function(M){T=M,b=T.length>0&&T[0].isRenderPass===!0;let x=a.width,w=a.height;T.length>0&&o===null&&(o=new Ke(x,w,{type:fn,depthBuffer:!1,stencilBuffer:!1}),l=new Ke(x,w,{type:fn,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&T.some(R=>R.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new Bi(x,w),r===!0&&(c.format=Ei,c.type=Vs)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let R=0;R<T.length;R++){let N=T[R];N.setSize&&N.setSize(x,w),I&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(M,x){if(m||M.toneMapping===Ai&&T.length===0)return!1;if(y=x,x!==null){let w=x.width,I=x.height;(a.width!==w||a.height!==I)&&this.setSize(w,I)}return b===!1&&M.setRenderTarget(a),g=M.toneMapping,M.toneMapping=Ai,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=g,m=!0;let x=performance.now(),w=(x-S)/1e3;S=x;let I=a,R=o;for(let N=0;N<T.length;N++){let B=T[N];B.enabled!==!1&&(B.render(M,R,I,w),B.needsSwap!==!1&&(I=R,R=R===o?l:o))}if(p!==M.outputColorSpace||v!==M.toneMapping){p=M.outputColorSpace,v=M.toneMapping,u.defines={},Te.getTransfer(p)===Be&&(u.defines.SRGB_TRANSFER="");let N=B2[v];N&&(u.defines[N]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=I.texture,M.setRenderTarget(y),M.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var P1=new nn,L1=new Bi(1,1),D1=new Ca(1),N1=new pr,U1=new mr,F1=new Ls,h1=[],u1=[],f1=new Float32Array(16),d1=new Float32Array(9),p1=new Float32Array(4);function lo(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=h1[s];if(r===void 0&&(r=new Float32Array(s),h1[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function xn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function _n(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Nf(i,t){let e=u1[t];e===void 0&&(e=new Int32Array(t),u1[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function k2(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function G2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xn(e,t))return;i.uniform2fv(this.addr,t),_n(e,t)}}function V2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(xn(e,t))return;i.uniform3fv(this.addr,t),_n(e,t)}}function H2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xn(e,t))return;i.uniform4fv(this.addr,t),_n(e,t)}}function W2(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(xn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),_n(e,t)}else{if(xn(e,n))return;p1.set(n),i.uniformMatrix2fv(this.addr,!1,p1),_n(e,n)}}function X2(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(xn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),_n(e,t)}else{if(xn(e,n))return;d1.set(n),i.uniformMatrix3fv(this.addr,!1,d1),_n(e,n)}}function q2(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(xn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),_n(e,t)}else{if(xn(e,n))return;f1.set(n),i.uniformMatrix4fv(this.addr,!1,f1),_n(e,n)}}function Y2(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Z2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xn(e,t))return;i.uniform2iv(this.addr,t),_n(e,t)}}function J2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(xn(e,t))return;i.uniform3iv(this.addr,t),_n(e,t)}}function $2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xn(e,t))return;i.uniform4iv(this.addr,t),_n(e,t)}}function K2(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Q2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xn(e,t))return;i.uniform2uiv(this.addr,t),_n(e,t)}}function j2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(xn(e,t))return;i.uniform3uiv(this.addr,t),_n(e,t)}}function tS(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xn(e,t))return;i.uniform4uiv(this.addr,t),_n(e,t)}}function Uf(i){return i.version===0&&(i.compareFunction=Tf,i.needsUpdate=!0),i}function eS(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Uf(L1):r=P1,e.setTexture2D(t||r,s)}function nS(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||U1,s)}function iS(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Uf(D1):r=F1,e.setTextureCube(t||r,s)}function sS(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||N1,s)}function rS(i){switch(i){case 5126:return k2;case 35664:return G2;case 35665:return V2;case 35666:return H2;case 35674:return W2;case 35675:return X2;case 35676:return q2;case 5124:case 35670:return Y2;case 35667:case 35671:return Z2;case 35668:case 35672:return J2;case 35669:case 35673:return $2;case 5125:return K2;case 36294:return Q2;case 36295:return j2;case 36296:return tS;case 35678:case 36198:case 36298:case 36306:case 35682:return eS;case 35679:case 36299:case 36307:return nS;case 35680:case 36300:case 36308:case 36293:return iS;case 36289:case 36303:case 36311:case 36292:return sS}}function aS(i,t){i.uniform1fv(this.addr,t)}function oS(i,t){let e=lo(t,this.size,2);i.uniform2fv(this.addr,e)}function lS(i,t){let e=lo(t,this.size,3);i.uniform3fv(this.addr,e)}function cS(i,t){let e=lo(t,this.size,4);i.uniform4fv(this.addr,e)}function hS(i,t){let e=lo(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function uS(i,t){let e=lo(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function fS(i,t){let e=lo(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function dS(i,t){i.uniform1iv(this.addr,t)}function pS(i,t){i.uniform2iv(this.addr,t)}function mS(i,t){i.uniform3iv(this.addr,t)}function gS(i,t){i.uniform4iv(this.addr,t)}function xS(i,t){i.uniform1uiv(this.addr,t)}function _S(i,t){i.uniform2uiv(this.addr,t)}function vS(i,t){i.uniform3uiv(this.addr,t)}function yS(i,t){i.uniform4uiv(this.addr,t)}function MS(i,t,e){let n=this.cache,s=t.length,r=Nf(e,s);xn(n,r)||(i.uniform1iv(this.addr,r),_n(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Uf(L1):a=P1;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function SS(i,t,e){let n=this.cache,s=t.length,r=Nf(e,s);xn(n,r)||(i.uniform1iv(this.addr,r),_n(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||U1,r[a])}function bS(i,t,e){let n=this.cache,s=t.length,r=Nf(e,s);xn(n,r)||(i.uniform1iv(this.addr,r),_n(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Uf(D1):a=F1;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function wS(i,t,e){let n=this.cache,s=t.length,r=Nf(e,s);xn(n,r)||(i.uniform1iv(this.addr,r),_n(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||N1,r[a])}function TS(i){switch(i){case 5126:return aS;case 35664:return oS;case 35665:return lS;case 35666:return cS;case 35674:return hS;case 35675:return uS;case 35676:return fS;case 5124:case 35670:return dS;case 35667:case 35671:return pS;case 35668:case 35672:return mS;case 35669:case 35673:return gS;case 5125:return xS;case 36294:return _S;case 36295:return vS;case 36296:return yS;case 35678:case 36198:case 36298:case 36306:case 35682:return MS;case 35679:case 36299:case 36307:return SS;case 35680:case 36300:case 36308:case 36293:return bS;case 36289:case 36303:case 36311:case 36292:return wS}}var tm=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=rS(e.type)}},em=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=TS(e.type)}},nm=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Kp=/(\w+)(\])?(\[|\.)?/g;function m1(i,t){i.seq.push(t),i.map[t.id]=t}function AS(i,t,e){let n=i.name,s=n.length;for(Kp.lastIndex=0;;){let r=Kp.exec(n),a=Kp.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){m1(e,c===void 0?new tm(o,i,t):new em(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new nm(o),m1(e,u)),e=u}}}var ro=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);AS(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function g1(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var ES=37297,RS=0;function CS(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var x1=new ce;function IS(i){Te._getMatrix(x1,Te.workingColorSpace,i);let t=`mat3( ${x1.elements.map(e=>e.toFixed(4))} )`;switch(Te.getTransfer(i)){case Ma:return[t,"LinearTransferOETF"];case Be:return[t,"sRGBTransferOETF"];default:return Ft("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function _1(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+CS(i.getShaderSource(t),o)}else return r}function PS(i,t){let e=IS(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var LS={[cf]:"Linear",[hf]:"Reinhard",[uf]:"Cineon",[$a]:"ACESFilmic",[df]:"AgX",[pf]:"Neutral",[ff]:"Custom"};function DS(i,t){let e=LS[t];return e===void 0?(Ft("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Pf=new C;function NS(){Te.getLuminanceCoefficients(Pf);let i=Pf.x.toFixed(4),t=Pf.y.toFixed(4),e=Pf.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function US(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Bc).join(`
`)}function FS(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function OS(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Bc(i){return i!==""}function v1(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function y1(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var BS=/^[ \t]*#include +<([\w\d./]+)>/gm;function im(i){return i.replace(BS,zS)}function zS(i,t){let e=ve[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return im(e)}var kS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function M1(i){return i.replace(kS,GS)}function GS(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function S1(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var VS={[zs]:"SHADOWMAP_TYPE_PCF",[Nr]:"SHADOWMAP_TYPE_VSM"};function HS(i){return VS[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var WS={[Xi]:"ENVMAP_MODE_REFRACTION"};function XS(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":WS[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var qS={[Ja]:"ENVMAP_BLENDING_MULTIPLY",[wp]:"ENVMAP_BLENDING_MIX",[Tp]:"ENVMAP_BLENDING_ADD"};function YS(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":qS[i.combine]||"ENVMAP_BLENDING_NONE"}function ZS(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=HS(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=XS(e),u=YS(e),f=US(e),d=FS(r),p=s.createProgram(),v,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Bc).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Bc).join(`
`),m.length>0&&(m+=`
`)):(v=[S1(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Bc).join(`
`),m=[S1(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ai?"#define TONE_MAPPING":"",e.toneMapping!==Ai?ve.tonemapping_pars_fragment:"",e.toneMapping!==Ai?DS("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ve.colorspace_pars_fragment,PS("linearToOutputTexel",e.outputColorSpace),NS(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Bc).join(`
`)),a=im(a),a=v1(a,e),a=y1(a,e),o=im(o),o=v1(o,e),o=y1(o,e),a=M1(a),o=M1(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",e.glslVersion===Ef?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ef?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+v+a,T=g+m+o,b=g1(s,s.VERTEX_SHADER,y),S=g1(s,s.FRAGMENT_SHADER,T);s.attachShader(p,b),s.attachShader(p,S),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function M(R){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(p)||"",B=s.getShaderInfoLog(b)||"",U=s.getShaderInfoLog(S)||"",z=N.trim(),q=B.trim(),nt=U.trim(),V=!0,ct=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,b,S);else{let K=_1(s,b,"vertex"),ht=_1(s,S,"fragment");jt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+z+`
`+K+`
`+ht)}else z!==""?Ft("WebGLProgram: Program Info Log:",z):(q===""||nt==="")&&(ct=!1);ct&&(R.diagnostics={runnable:V,programLog:z,vertexShader:{log:q,prefix:v},fragmentShader:{log:nt,prefix:m}})}s.deleteShader(b),s.deleteShader(S),x=new ro(s,p),w=OS(s,p)}let x;this.getUniforms=function(){return x===void 0&&M(this),x};let w;this.getAttributes=function(){return w===void 0&&M(this),w};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,ES)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=RS++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=b,this.fragmentShader=S,this}var JS=0,sm=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new rm(t),e.set(t,n)),n}},rm=class{constructor(t){this.id=JS++,this.code=t,this.usedTimes=0}};function $S(i){return i===ds||i===io||i===so}function KS(i,t,e,n,s,r){let a=new gr,o=new sm,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,w,I,R,N,B){let U=R.fog,z=N.geometry,q=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?R.environment:null,nt=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,V=t.get(x.envMap||q,nt),ct=f[x.type],K=n.precision;x.precision!==null&&(K=n.getMaxPrecision(x.precision),K!==x.precision&&Ft("WebGLProgram.getParameters:",x.precision,"not supported, using",K,"instead."));let ht=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Rt=ht!==void 0?ht.length:0,kt=0;z.morphAttributes.position!==void 0&&(kt=1),z.morphAttributes.normal!==void 0&&(kt=2),z.morphAttributes.color!==void 0&&(kt=3);let fe,it,Nt,Xt;if(ct){let Bt=Ri[ct];fe=Bt.vertexShader,it=Bt.fragmentShader}else{fe=x.vertexShader,it=x.fragmentShader;let Bt=o.getVertexShaderStage(x),ye=o.getFragmentShaderStage(x);o.update(x,Bt,ye),Nt=Bt.id,Xt=ye.id}let J=i.getRenderTarget(),j=i.state.buffers.depth.getReversed(),ut=N.isInstancedMesh===!0,G=N.isBatchedMesh===!0,st=!!x.map,bt=!!x.matcap,Yt=!!V,Q=Yt&&V.isPMREMTexture===!0,xt=!!x.aoMap,_t=!!x.lightMap,Ht=!!x.bumpMap&&x.wireframe===!1,Tt=!!x.normalMap,de=!!x.displacementMap,Qt=!!x.emissiveMap,xe=!!x.metalnessMap,Se=!!x.roughnessMap,Ce=x.anisotropy>0,O=x.clearcoat>0,an=x.diffuseRoughness>0,be=x.dispersion>0,He=x.retroreflectivity>0,At=x.iridescence>0,je=x.sheen>0,re=x.transmission>0,pe=Ce&&!!x.anisotropyMap,P=O&&!!x.clearcoatMap,A=O&&!!x.clearcoatNormalMap,H=O&&!!x.clearcoatRoughnessMap,pt=an&&!!x.diffuseRoughnessMap,lt=At&&!!x.iridescenceMap,Et=At&&!!x.iridescenceThicknessMap,It=je&&!!x.sheenColorMap,rt=je&&!!x.sheenRoughnessMap,ot=!!x.specularMap,Ct=!!x.specularColorMap,Zt=!!x.specularIntensityMap,D=re&&!!x.transmissionMap,et=re&&!!x.thicknessMap,mt=!!x.gradientMap,Mt=!!x.alphaMap,Ut=x.alphaTest>0,Ot=!!x.alphaHash,le=!!x.extensions,gt=Ai;x.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(gt=i.toneMapping);let _e=Q?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,ne={shaderID:ct,shaderType:x.type,shaderName:x.name,vertexShader:fe,fragmentShader:it,defines:x.defines,customVertexShaderID:Nt,customFragmentShaderID:Xt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:K,batching:G,batchingColor:G&&N._colorsTexture!==null,instancing:ut,instancingColor:ut&&N.instanceColor!==null,instancingMorph:ut&&N.morphTexture!==null,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Te.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:st,matcap:bt,envMap:Yt,envMapMode:Yt&&V.mapping,envMapPMREM:Q,envMapMaxLod:Q?_e.length-1:null,envMapSize:Q?_e[0].width:null,aoMap:xt,lightMap:_t,bumpMap:Ht,normalMap:Tt,displacementMap:de,emissiveMap:Qt,normalMapObjectSpace:Tt&&x.normalMapType===Np,normalMapTangentSpace:Tt&&x.normalMapType===Yi,packedNormalMap:Tt&&x.normalMapType===Yi&&$S(x.normalMap.format),metalnessMap:xe,roughnessMap:Se,anisotropy:Ce,anisotropyMap:pe,clearcoat:O,clearcoatMap:P,clearcoatNormalMap:A,clearcoatRoughnessMap:H,diffuseRoughness:an,diffuseRoughnessMap:pt,dispersion:be,retroreflection:He,iridescence:At,iridescenceMap:lt,iridescenceThicknessMap:Et,sheen:je,sheenColorMap:It,sheenRoughnessMap:rt,specularMap:ot,specularColorMap:Ct,specularIntensityMap:Zt,transmission:re,transmissionMap:D,thicknessMap:et,gradientMap:mt,opaque:x.transparent===!1&&x.blending===Ur&&x.alphaToCoverage===!1,alphaMap:Mt,alphaTest:Ut,alphaHash:Ot,combine:x.combine,mapUv:st&&d(x.map.channel),aoMapUv:xt&&d(x.aoMap.channel),lightMapUv:_t&&d(x.lightMap.channel),bumpMapUv:Ht&&d(x.bumpMap.channel),normalMapUv:Tt&&d(x.normalMap.channel),displacementMapUv:de&&d(x.displacementMap.channel),emissiveMapUv:Qt&&d(x.emissiveMap.channel),metalnessMapUv:xe&&d(x.metalnessMap.channel),roughnessMapUv:Se&&d(x.roughnessMap.channel),anisotropyMapUv:pe&&d(x.anisotropyMap.channel),clearcoatMapUv:P&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:pt&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:lt&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:Et&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:It&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:rt&&d(x.sheenRoughnessMap.channel),specularMapUv:ot&&d(x.specularMap.channel),specularColorMapUv:Ct&&d(x.specularColorMap.channel),specularIntensityMapUv:Zt&&d(x.specularIntensityMap.channel),transmissionMapUv:D&&d(x.transmissionMap.channel),thicknessMapUv:et&&d(x.thicknessMap.channel),alphaMapUv:Mt&&d(x.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(Tt||Ce),vertexNormals:!!z.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!z.attributes.uv&&(st||Mt),fog:!!U,useFog:x.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||z.attributes.normal===void 0&&Tt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:j,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:Rt,morphTextureStride:kt,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(Bt=>Bt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:gt,decodeVideoTexture:st&&x.map.isVideoTexture===!0&&Te.getTransfer(x.map.colorSpace)===Be,decodeVideoTextureEmissive:Qt&&x.emissiveMap.isVideoTexture===!0&&Te.getTransfer(x.emissiveMap.colorSpace)===Be,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Ti,flipSided:x.side===bn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:le&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(le&&x.extensions.multiDraw===!0||G)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return ne.vertexUv1s=l.has(1),ne.vertexUv2s=l.has(2),ne.vertexUv3s=l.has(3),l.clear(),ne}function v(x){let w=[];if(x.shaderID?w.push(x.shaderID):(w.push(x.customVertexShaderID),w.push(x.customFragmentShaderID)),x.defines!==void 0)for(let I in x.defines)w.push(I),w.push(x.defines[I]);return x.isRawShaderMaterial===!1&&(m(w,x),g(w,x)),w.push(x.customProgramCacheKey),w.join()}function m(x,w){x.push(w.precision),x.push(w.outputColorSpace),x.push(w.envMapMode),x.push(w.envMapPMREM),x.push(w.envMapMaxLod),x.push(w.envMapSize),x.push(w.mapUv),x.push(w.alphaMapUv),x.push(w.lightMapUv),x.push(w.aoMapUv),x.push(w.bumpMapUv),x.push(w.normalMapUv),x.push(w.displacementMapUv),x.push(w.emissiveMapUv),x.push(w.metalnessMapUv),x.push(w.roughnessMapUv),x.push(w.anisotropyMapUv),x.push(w.clearcoatMapUv),x.push(w.clearcoatNormalMapUv),x.push(w.clearcoatRoughnessMapUv),x.push(w.diffuseRoughnessMapUv),x.push(w.iridescenceMapUv),x.push(w.iridescenceThicknessMapUv),x.push(w.sheenColorMapUv),x.push(w.sheenRoughnessMapUv),x.push(w.specularMapUv),x.push(w.specularColorMapUv),x.push(w.specularIntensityMapUv),x.push(w.transmissionMapUv),x.push(w.thicknessMapUv),x.push(w.combine),x.push(w.fogExp2),x.push(w.sizeAttenuation),x.push(w.morphTargetsCount),x.push(w.numSunLights),x.push(w.numDirLights),x.push(w.numPointLights),x.push(w.numSpotLights),x.push(w.numSpotLightMaps),x.push(w.numHemiLights),x.push(w.numRectAreaLights),x.push(w.numSunLightShadows),x.push(w.numDirLightShadows),x.push(w.numPointLightShadows),x.push(w.numSpotLightShadows),x.push(w.numSpotLightShadowsWithMaps),x.push(w.numLightProbeGrids),x.push(w.shadowMapType),x.push(w.toneMapping),x.push(w.numClippingPlanes),x.push(w.numClipIntersection),x.push(w.depthPacking)}function g(x,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let w=f[x.type],I;if(w){let R=Ri[w];I=Hs.clone(R.uniforms)}else I=x.uniforms;return I}function T(x,w){let I=h.get(w);return I!==void 0?++I.usedTimes:(I=new ZS(i,w,x,s),c.push(I),h.set(w,I)),I}function b(x){if(--x.usedTimes===0){let w=c.indexOf(x);c[w]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function S(x){o.remove(x)}function M(){o.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:y,acquireProgram:T,releaseProgram:b,releaseShaderCache:S,programs:c,dispose:M}}function QS(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function jS(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function b1(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function w1(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,p,v,m,g){let y=i[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:a(f),groupOrder:v,renderOrder:f.renderOrder,z:m,group:g},i[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=a(f),y.groupOrder=v,y.renderOrder=f.renderOrder,y.z=m,y.group=g),t++,y}function l(f,d,p,v,m,g,y){y.reversedDepth===!0&&(m=-m);let T=o(f,d,p,v,m,g);p.transmission>0?n.push(T):p.transparent===!0?s.push(T):e.push(T)}function c(f,d,p,v,m,g){let y=o(f,d,p,v,m,g);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||jS),n.length>1&&n.sort(d||b1),s.length>1&&s.sort(d||b1)}function u(){for(let f=t,d=i.length;f<d;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function tb(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new w1,i.set(n,[a])):s>=r.length?(a=new w1,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function eb(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new C,color:new St};break;case"SpotLight":e={position:new C,direction:new C,color:new St,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new St,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new St,groundColor:new St};break;case"RectAreaLight":e={color:new St,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function nb(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var ib=0;function sb(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function rb(i){let t=new eb,e=nb(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new C,r=new te,a=new te;function o(c){let h=0,u=0,f=0,d=0,p=0,v=0,m=0,g=0,y=0,T=0,b=0,S=0,M=0,x=0,w=0,I=0;c.sort(sb);for(let N=0,B=c.length;N<B;N++){let U=c[N],z=U.color,q=U.intensity,nt=U.distance,V=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===ds?V=U.shadow.map.texture:V=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=z.r*q,u+=z.g*q,f+=z.b*q;else if(U.isSunLight){let ct=t.get(U);if(ct.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let K=U.shadow,ht=e.get(U);ht.shadowIntensity=K.intensity,ht.shadowBias=K.bias,ht.shadowNormalBias=K.normalBias,ht.shadowRadius=K.radius,ht.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),n.sunShadow[p]=ht,n.sunShadowMap[p]=V;let Rt=K.getViewportCount();for(let kt=0;kt<Rt;kt++)n.sunShadowMatrix[v+kt]=K.getMatrix(kt),n.sunShadowCascade[v+kt]=K._cascadeData[kt];v+=Rt,p++}n.sun[d]=ct,d++}else if(U.isDirectionalLight){let ct=t.get(U);if(ct.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let K=U.shadow,ht=e.get(U);ht.shadowIntensity=K.intensity,ht.shadowBias=K.bias,ht.shadowNormalBias=K.normalBias,ht.shadowRadius=K.radius,ht.shadowMapSize=K.mapSize,n.directionalShadow[m]=ht,n.directionalShadowMap[m]=V,n.directionalShadowMatrix[m]=U.shadow.matrix,S++}n.directional[m]=ct,m++}else if(U.isSpotLight){let ct=t.get(U);ct.position.setFromMatrixPosition(U.matrixWorld),ct.color.copy(z).multiplyScalar(q),ct.distance=nt,ct.coneCos=Math.cos(U.angle),ct.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),ct.decay=U.decay,n.spot[y]=ct;let K=U.shadow;if(U.map&&(n.spotLightMap[w]=U.map,w++,K.updateMatrices(U),U.castShadow&&I++),n.spotLightMatrix[y]=K.matrix,U.castShadow){let ht=e.get(U);ht.shadowIntensity=K.intensity,ht.shadowBias=K.bias,ht.shadowNormalBias=K.normalBias,ht.shadowRadius=K.radius,ht.shadowMapSize=K.mapSize,n.spotShadow[y]=ht,n.spotShadowMap[y]=V,x++}y++}else if(U.isRectAreaLight){let ct=t.get(U);ct.color.copy(z).multiplyScalar(q),ct.halfWidth.set(U.width*.5,0,0),ct.halfHeight.set(0,U.height*.5,0),n.rectArea[T]=ct,T++}else if(U.isPointLight){let ct=t.get(U);if(ct.color.copy(U.color).multiplyScalar(U.intensity),ct.distance=U.distance,ct.decay=U.decay,U.castShadow){let K=U.shadow,ht=e.get(U);ht.shadowIntensity=K.intensity,ht.shadowBias=K.bias,ht.shadowNormalBias=K.normalBias,ht.shadowRadius=K.radius,ht.shadowMapSize=K.mapSize,ht.shadowCameraNear=K.camera.near,ht.shadowCameraFar=K.camera.far,n.pointShadow[g]=ht,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=U.shadow.matrix,M++}n.point[g]=ct,g++}else if(U.isHemisphereLight){let ct=t.get(U);ct.skyColor.copy(U.color).multiplyScalar(q),ct.groundColor.copy(U.groundColor).multiplyScalar(q),n.hemi[b]=ct,b++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=zt.LTC_FLOAT_1,n.rectAreaLTC2=zt.LTC_FLOAT_2):(n.rectAreaLTC1=zt.LTC_HALF_1,n.rectAreaLTC2=zt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let R=n.hash;(R.sunLength!==d||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==y||R.rectAreaLength!==T||R.hemiLength!==b||R.numSunShadows!==p||R.numDirectionalShadows!==S||R.numPointShadows!==M||R.numSpotShadows!==x||R.numSpotMaps!==w)&&(n.sun.length=d,n.directional.length=m,n.spot.length=y,n.rectArea.length=T,n.point.length=g,n.hemi.length=b,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+w-I,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=I,R.sunLength=d,R.directionalLength=m,R.pointLength=g,R.spotLength=y,R.rectAreaLength=T,R.hemiLength=b,R.numSunShadows=p,R.numDirectionalShadows=S,R.numPointShadows=M,R.numSpotShadows=x,R.numSpotMaps=w,n.version=ib++)}function l(c,h){let u=0,f=0,d=0,p=0,v=0,m=0,g=h.matrixWorldInverse;for(let y=0,T=c.length;y<T;y++){let b=c[y];if(b.isSunLight){let S=n.sun[u];S.direction.setFromMatrixPosition(b.matrixWorld),S.direction.transformDirection(g),u++}else if(b.isDirectionalLight){let S=n.directional[f];S.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),f++}else if(b.isSpotLight){let S=n.spot[p];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),p++}else if(b.isRectAreaLight){let S=n.rectArea[v];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),S.halfWidth.set(b.width*.5,0,0),S.halfHeight.set(0,b.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),v++}else if(b.isPointLight){let S=n.point[d];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(g),d++}else if(b.isHemisphereLight){let S=n.hemi[m];S.direction.setFromMatrixPosition(b.matrixWorld),S.direction.transformDirection(g),m++}}}return{setup:o,setupView:l,state:n}}function T1(i){let t=new rb(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function ab(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new T1(i),t.set(s,[o])):r>=a.length?(o=new T1(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var ob=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,cb=[new C(1,0,0),new C(-1,0,0),new C(0,1,0),new C(0,-1,0),new C(0,0,1),new C(0,0,-1)],hb=[new C(0,-1,0),new C(0,-1,0),new C(0,0,1),new C(0,0,-1),new C(0,-1,0),new C(0,-1,0)],A1=new te,Oc=new C,Qp=new C;function ub(i,t,e){let n=new Oi,s=new tt,r=new tt,a=new Le,o=new za,l=new ka,c={},h=e.maxTextureSize,u={[wi]:bn,[bn]:wi,[Ti]:Ti},f=new Ye({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new tt},radius:{value:4}},vertexShader:ob,fragmentShader:lb}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new he;p.setAttribute("position",new Pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Ae(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zs;let g=this.type;this.render=function(M,x,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===op&&(Ft("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=zs);let I=i.getRenderTarget(),R=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),B=i.state;B.setBlending(Wi),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let U=g!==this.type;U&&x.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(q=>q.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,q=M.length;z<q;z++){let nt=M[z],V=nt.shadow;if(V===void 0){Ft("WebGLShadowMap:",nt,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let ct=V.getFrameExtents();s.multiply(ct),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ct.x),s.x=r.x*ct.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ct.y),s.y=r.y*ct.y,V.mapSize.y=r.y));let K=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=K,V.map===null||U===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Nr){if(nt.isPointLight){Ft("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Ke(s.x,s.y,{format:ds,type:fn,minFilter:$e,magFilter:$e,generateMipmaps:!1}),V.map.texture.name=nt.name+".shadowMap",V.map.depthTexture=new Bi(s.x,s.y,mn),V.map.depthTexture.name=nt.name+".shadowMapDepth",V.map.depthTexture.format=vi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Xe,V.map.depthTexture.magFilter=Xe}else nt.isPointLight?(V.map=new ao(s.x),V.map.depthTexture=new Ca(s.x,ti)):(V.map=new Ke(s.x,s.y),V.map.depthTexture=new Bi(s.x,s.y,ti)),V.map.depthTexture.name=nt.name+".shadowMap",V.map.depthTexture.format=vi,this.type===zs?(V.map.depthTexture.compareFunction=K?wf:bf,V.map.depthTexture.minFilter=$e,V.map.depthTexture.magFilter=$e):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Xe,V.map.depthTexture.magFilter=Xe);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let ht=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();nt.isPointLight!==!0&&V.updateMatrices(nt,w);let Rt=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:w.layers;for(let kt=0;kt<ht;kt++){let fe=V.getCamera(kt);if(nt.isPointLight){let it=V.camera,Nt=V.matrix,Xt=nt.distance||it.far;Xt!==it.far&&(it.far=Xt,it.updateProjectionMatrix()),Oc.setFromMatrixPosition(nt.matrixWorld),it.position.copy(Oc),Qp.copy(it.position),Qp.add(cb[kt]),it.up.copy(hb[kt]),it.lookAt(Qp),it.updateMatrixWorld(),Nt.makeTranslation(-Oc.x,-Oc.y,-Oc.z),A1.multiplyMatrices(it.projectionMatrix,it.matrixWorldInverse),V._frustum.setFromProjectionMatrix(A1,it.coordinateSystem,it.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,kt),i.clear();else{kt===0&&(i.setRenderTarget(V.map),i.clear());let it=V.getViewport(kt);a.set(r.x*it.x,r.y*it.y,r.x*it.z,r.y*it.w),B.viewport(a)}n=V.getFrustum(kt),b(x,w,fe,nt,Rt,this.type)}V.isPointLightShadow!==!0&&this.type===Nr&&y(V,w),V.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(I,R,N)};function y(M,x){let w=t.update(v);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null?M.mapPass=new Ke(s.x,s.y,{format:ds,type:fn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(x,null,w,f,v,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(x,null,w,d,v,null)}function T(M,x,w,I){let R=null,N=w.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(N!==void 0)R=N;else if(R=w.isPointLight===!0?l:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let B=R.uuid,U=x.uuid,z=c[B];z===void 0&&(z={},c[B]=z);let q=z[U];q===void 0&&(q=R.clone(),z[U]=q,x.addEventListener("dispose",S)),R=q}if(R.visible=x.visible,R.wireframe=x.wireframe,I===Nr?R.side=x.shadowSide!==null?x.shadowSide:x.side:R.side=x.shadowSide!==null?x.shadowSide:u[x.side],R.alphaMap=x.alphaMap,R.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,R.map=x.map,R.clipShadows=x.clipShadows,R.clippingPlanes=x.clippingPlanes,R.clipIntersection=x.clipIntersection,R.displacementMap=x.displacementMap,R.displacementScale=x.displacementScale,R.displacementBias=x.displacementBias,R.wireframeLinewidth=x.wireframeLinewidth,R.linewidth=x.linewidth,w.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let B=i.properties.get(R);B.light=w}return R}function b(M,x,w,I,R,N){if(M.visible===!1)return;if(M.layers.test(R)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&N===Nr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,M.matrixWorld);let z=t.update(M),q=M.material;if(Array.isArray(q)){let nt=z.groups;for(let V=0,ct=nt.length;V<ct;V++){let K=nt[V],ht=q[K.materialIndex];if(ht&&ht.visible){let Rt=T(M,ht,I,N);M.onBeforeShadow(i,M,x,w,z,Rt,K),i.renderBufferDirect(w,null,z,Rt,M,K),M.onAfterShadow(i,M,x,w,z,Rt,K)}}}else if(q.visible){let nt=T(M,q,I,N);M.onBeforeShadow(i,M,x,w,z,nt,null),i.renderBufferDirect(w,null,z,nt,M,null),M.onAfterShadow(i,M,x,w,z,nt,null)}}let U=M.children;for(let z=0,q=U.length;z<q;z++)b(U[z],x,w,I,R,N)}function S(M){M.target.removeEventListener("dispose",S);for(let w in c){let I=c[w],R=M.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function fb(i,t){function e(){let D=!1,et=new Le,mt=null,Mt=new Le(0,0,0,0);return{setMask:function(Ut){mt!==Ut&&!D&&(i.colorMask(Ut,Ut,Ut,Ut),mt=Ut)},setLocked:function(Ut){D=Ut},setClear:function(Ut,Ot,le,gt,_e){_e===!0&&(Ut*=gt,Ot*=gt,le*=gt),et.set(Ut,Ot,le,gt),Mt.equals(et)===!1&&(i.clearColor(Ut,Ot,le,gt),Mt.copy(et))},reset:function(){D=!1,mt=null,Mt.set(-1,0,0,0)}}}function n(){let D=!1,et=!1,mt=null,Mt=null,Ut=null;return{setReversed:function(Ot){if(et!==Ot){let le=t.get("EXT_clip_control");Ot?le.clipControlEXT(le.LOWER_LEFT_EXT,le.ZERO_TO_ONE_EXT):le.clipControlEXT(le.LOWER_LEFT_EXT,le.NEGATIVE_ONE_TO_ONE_EXT),et=Ot;let gt=Ut;Ut=null,this.setClear(gt)}},getReversed:function(){return et},setTest:function(Ot){Ot?j(i.DEPTH_TEST):ut(i.DEPTH_TEST)},setMask:function(Ot){mt!==Ot&&!D&&(i.depthMask(Ot),mt=Ot)},setFunc:function(Ot){if(et&&(Ot=Jg[Ot]),Mt!==Ot){switch(Ot){case Go:i.depthFunc(i.NEVER);break;case Vo:i.depthFunc(i.ALWAYS);break;case Ho:i.depthFunc(i.LESS);break;case fr:i.depthFunc(i.LEQUAL);break;case Wo:i.depthFunc(i.EQUAL);break;case Xo:i.depthFunc(i.GEQUAL);break;case qo:i.depthFunc(i.GREATER);break;case Yo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Mt=Ot}},setLocked:function(Ot){D=Ot},setClear:function(Ot){Ut!==Ot&&(Ut=Ot,et&&(Ot=1-Ot),i.clearDepth(Ot))},reset:function(){D=!1,mt=null,Mt=null,Ut=null,et=!1}}}function s(){let D=!1,et=null,mt=null,Mt=null,Ut=null,Ot=null,le=null,gt=null,_e=null;return{setTest:function(ne){D||(ne?j(i.STENCIL_TEST):ut(i.STENCIL_TEST))},setMask:function(ne){et!==ne&&!D&&(i.stencilMask(ne),et=ne)},setFunc:function(ne,Bt,ye){(mt!==ne||Mt!==Bt||Ut!==ye)&&(i.stencilFunc(ne,Bt,ye),mt=ne,Mt=Bt,Ut=ye)},setOp:function(ne,Bt,ye){(Ot!==ne||le!==Bt||gt!==ye)&&(i.stencilOp(ne,Bt,ye),Ot=ne,le=Bt,gt=ye)},setLocked:function(ne){D=ne},setClear:function(ne){_e!==ne&&(i.clearStencil(ne),_e=ne)},reset:function(){D=!1,et=null,mt=null,Mt=null,Ut=null,Ot=null,le=null,gt=null,_e=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],v=null,m=!1,g=null,y=null,T=null,b=null,S=null,M=null,x=null,w=new St(0,0,0),I=0,R=!1,N=null,B=null,U=null,z=null,q=null,nt=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ct=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(K)[1]),V=ct>=1):K.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),V=ct>=2);let ht=null,Rt={},kt=i.getParameter(i.SCISSOR_BOX),fe=i.getParameter(i.VIEWPORT),it=new Le().fromArray(kt),Nt=new Le().fromArray(fe);function Xt(D,et,mt,Mt){let Ut=new Uint8Array(4),Ot=i.createTexture();i.bindTexture(D,Ot),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let le=0;le<mt;le++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(et,0,i.RGBA,1,1,Mt,0,i.RGBA,i.UNSIGNED_BYTE,Ut):i.texImage2D(et+le,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ut);return Ot}let J={};J[i.TEXTURE_2D]=Xt(i.TEXTURE_2D,i.TEXTURE_2D,1),J[i.TEXTURE_CUBE_MAP]=Xt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[i.TEXTURE_2D_ARRAY]=Xt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),J[i.TEXTURE_3D]=Xt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),j(i.DEPTH_TEST),a.setFunc(fr),Tt(!1),de(rf),j(i.CULL_FACE),_t(Wi);function j(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function ut(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function G(D,et){return D===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===et&&f[i.READ_FRAMEBUFFER]===et?!1:(i.bindFramebuffer(i.FRAMEBUFFER,et),f[i.DRAW_FRAMEBUFFER]=et,f[i.READ_FRAMEBUFFER]=et,!0):f[D]===et?!1:(i.bindFramebuffer(D,et),f[D]=et,!0)}function st(D){return D===i.FRAMEBUFFER&&(D=i.DRAW_FRAMEBUFFER),f[D]||null}function bt(D,et){let mt=p,Mt=!1;if(D){mt=d.get(et),mt===void 0&&(mt=[],d.set(et,mt));let Ut=D.textures;if(mt.length!==Ut.length||mt[0]!==i.COLOR_ATTACHMENT0){for(let Ot=0,le=Ut.length;Ot<le;Ot++)mt[Ot]=i.COLOR_ATTACHMENT0+Ot;mt.length=Ut.length,Mt=!0}}else mt[0]!==i.BACK&&(mt[0]=i.BACK,Mt=!0);Mt&&i.drawBuffers(mt)}function Yt(D){return v!==D?(i.useProgram(D),v=D,!0):!1}let Q={[Gs]:i.FUNC_ADD,[lp]:i.FUNC_SUBTRACT,[cp]:i.FUNC_REVERSE_SUBTRACT};Q[hp]=i.MIN,Q[up]=i.MAX;let xt={[fp]:i.ZERO,[Jl]:i.ONE,[dp]:i.SRC_COLOR,[lf]:i.SRC_ALPHA,[vp]:i.SRC_ALPHA_SATURATE,[xp]:i.DST_COLOR,[mp]:i.DST_ALPHA,[pp]:i.ONE_MINUS_SRC_COLOR,[Za]:i.ONE_MINUS_SRC_ALPHA,[_p]:i.ONE_MINUS_DST_COLOR,[gp]:i.ONE_MINUS_DST_ALPHA,[yp]:i.CONSTANT_COLOR,[Mp]:i.ONE_MINUS_CONSTANT_COLOR,[Sp]:i.CONSTANT_ALPHA,[bp]:i.ONE_MINUS_CONSTANT_ALPHA};function _t(D,et,mt,Mt,Ut,Ot,le,gt,_e,ne){if(D===Wi){m===!0&&(ut(i.BLEND),m=!1);return}if(m===!1&&(j(i.BLEND),m=!0),D!==Zl){if(D!==g||ne!==R){if((y!==Gs||S!==Gs)&&(i.blendEquation(i.FUNC_ADD),y=Gs,S=Gs),ne)switch(D){case Ur:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ks:i.blendFunc(i.ONE,i.ONE);break;case af:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case of:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:jt("WebGLState: Invalid blending: ",D);break}else switch(D){case Ur:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ks:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case af:jt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case of:jt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:jt("WebGLState: Invalid blending: ",D);break}T=null,b=null,M=null,x=null,w.set(0,0,0),I=0,g=D,R=ne}return}Ut=Ut||et,Ot=Ot||mt,le=le||Mt,(et!==y||Ut!==S)&&(i.blendEquationSeparate(Q[et],Q[Ut]),y=et,S=Ut),(mt!==T||Mt!==b||Ot!==M||le!==x)&&(i.blendFuncSeparate(xt[mt],xt[Mt],xt[Ot],xt[le]),T=mt,b=Mt,M=Ot,x=le),(gt.equals(w)===!1||_e!==I)&&(i.blendColor(gt.r,gt.g,gt.b,_e),w.copy(gt),I=_e),g=D,R=!1}function Ht(D,et){D.side===Ti?ut(i.CULL_FACE):j(i.CULL_FACE);let mt=D.side===bn;et&&(mt=!mt),Tt(mt),D.blending===Ur&&D.transparent===!1?_t(Wi):_t(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let Mt=D.stencilWrite;o.setTest(Mt),Mt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),xe(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?j(i.SAMPLE_ALPHA_TO_COVERAGE):ut(i.SAMPLE_ALPHA_TO_COVERAGE)}function Tt(D){N!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),N=D)}function de(D){D!==rp?(j(i.CULL_FACE),D!==B&&(D===rf?i.cullFace(i.BACK):D===ap?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ut(i.CULL_FACE),B=D}function Qt(D){D!==U&&(V&&i.lineWidth(D),U=D)}function xe(D,et,mt){D?(j(i.POLYGON_OFFSET_FILL),(z!==et||q!==mt)&&(z=et,q=mt,a.getReversed()&&(et=-et,mt=-mt),i.polygonOffset(et,mt))):ut(i.POLYGON_OFFSET_FILL)}function Se(D){D?j(i.SCISSOR_TEST):ut(i.SCISSOR_TEST)}function Ce(D){D===void 0&&(D=i.TEXTURE0+nt-1),ht!==D&&(i.activeTexture(D),ht=D)}function O(D,et,mt){mt===void 0&&(ht===null?mt=i.TEXTURE0+nt-1:mt=ht);let Mt=Rt[mt];Mt===void 0&&(Mt={type:void 0,texture:void 0},Rt[mt]=Mt),(Mt.type!==D||Mt.texture!==et)&&(ht!==mt&&(i.activeTexture(mt),ht=mt),i.bindTexture(D,et||J[D]),Mt.type=D,Mt.texture=et)}function an(){let D=Rt[ht];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function be(){try{i.compressedTexImage2D(...arguments)}catch(D){jt("WebGLState:",D)}}function He(){try{i.compressedTexImage3D(...arguments)}catch(D){jt("WebGLState:",D)}}function At(){try{i.texSubImage2D(...arguments)}catch(D){jt("WebGLState:",D)}}function je(){try{i.texSubImage3D(...arguments)}catch(D){jt("WebGLState:",D)}}function re(){try{i.compressedTexSubImage2D(...arguments)}catch(D){jt("WebGLState:",D)}}function pe(){try{i.compressedTexSubImage3D(...arguments)}catch(D){jt("WebGLState:",D)}}function P(){try{i.texStorage2D(...arguments)}catch(D){jt("WebGLState:",D)}}function A(){try{i.texStorage3D(...arguments)}catch(D){jt("WebGLState:",D)}}function H(){try{i.texImage2D(...arguments)}catch(D){jt("WebGLState:",D)}}function pt(){try{i.texImage3D(...arguments)}catch(D){jt("WebGLState:",D)}}function lt(D){return u[D]!==void 0?u[D]:i.getParameter(D)}function Et(D,et){u[D]!==et&&(i.pixelStorei(D,et),u[D]=et)}function It(D){it.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),it.copy(D))}function rt(D){Nt.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),Nt.copy(D))}function ot(D,et){let mt=c.get(et);mt===void 0&&(mt=new WeakMap,c.set(et,mt));let Mt=mt.get(D);Mt===void 0&&(Mt=i.getUniformBlockIndex(et,D.name),i.uniformBlockBinding(et,Mt,Mt),mt.set(D,Mt))}function Ct(D,et,mt){let Ut=c.get(et).get(D);l[Ut]!==mt&&(i.bindBufferBase(i.UNIFORM_BUFFER,Ut,mt),l[Ut]=mt)}function Zt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},ht=null,Rt={},f={},l={},d=new WeakMap,p=[],v=null,m=!1,g=null,y=null,T=null,b=null,S=null,M=null,x=null,w=new St(0,0,0),I=0,R=!1,N=null,B=null,U=null,z=null,q=null,it.set(0,0,i.canvas.width,i.canvas.height),Nt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:j,disable:ut,bindFramebuffer:G,getBoundFramebuffer:st,drawBuffers:bt,useProgram:Yt,setBlending:_t,setMaterial:Ht,setFlipSided:Tt,setCullFace:de,setLineWidth:Qt,setPolygonOffset:xe,setScissorTest:Se,activeTexture:Ce,bindTexture:O,unbindTexture:an,compressedTexImage2D:be,compressedTexImage3D:He,texImage2D:H,texImage3D:pt,pixelStorei:Et,getParameter:lt,updateUBOMapping:ot,uniformBlockBinding:Ct,texStorage2D:P,texStorage3D:A,texSubImage2D:At,texSubImage3D:je,compressedTexSubImage2D:re,compressedTexSubImage3D:pe,scissor:It,viewport:rt,reset:Zt}}function db(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new tt,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,v=new FinalizationRegistry(P=>p.delete(P)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,A){return m?new OffscreenCanvas(P,A):Sa("canvas")}function y(P,A,H){let pt=1,lt=pe(P);if((lt.width>H||lt.height>H)&&(pt=H/Math.max(lt.width,lt.height)),pt<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let Et=Math.floor(pt*lt.width),It=Math.floor(pt*lt.height);f===void 0&&(f=g(Et,It));let rt=A?g(Et,It):f;return rt.width=Et,rt.height=It,rt.getContext("2d").drawImage(P,0,0,Et,It),Ft("WebGLRenderer: Texture has been resized from ("+lt.width+"x"+lt.height+") to ("+Et+"x"+It+")."),rt}else return"data"in P&&Ft("WebGLRenderer: Image in DataTexture is too big ("+lt.width+"x"+lt.height+")."),P;return P}function T(P){return P.type===mn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:P.generateMipmaps}function b(P){i.generateMipmap(P)}function S(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(P,A,H,pt,lt,Et=!1){if(P!==null){if(i[P]!==void 0)return i[P];Ft("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let It;pt&&(It=t.get("EXT_texture_norm16"),It||Ft("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let rt=A;if(A===i.RED&&(H===i.FLOAT&&(rt=i.R32F),H===i.HALF_FLOAT&&(rt=i.R16F),H===i.UNSIGNED_BYTE&&(rt=i.R8),H===i.UNSIGNED_SHORT&&It&&(rt=It.R16_EXT),H===i.SHORT&&It&&(rt=It.R16_SNORM_EXT)),A===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(rt=i.R8UI),H===i.UNSIGNED_SHORT&&(rt=i.R16UI),H===i.UNSIGNED_INT&&(rt=i.R32UI),H===i.BYTE&&(rt=i.R8I),H===i.SHORT&&(rt=i.R16I),H===i.INT&&(rt=i.R32I)),A===i.RG&&(H===i.FLOAT&&(rt=i.RG32F),H===i.HALF_FLOAT&&(rt=i.RG16F),H===i.UNSIGNED_BYTE&&(rt=i.RG8),H===i.UNSIGNED_SHORT&&It&&(rt=It.RG16_EXT),H===i.SHORT&&It&&(rt=It.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(rt=i.RG8UI),H===i.UNSIGNED_SHORT&&(rt=i.RG16UI),H===i.UNSIGNED_INT&&(rt=i.RG32UI),H===i.BYTE&&(rt=i.RG8I),H===i.SHORT&&(rt=i.RG16I),H===i.INT&&(rt=i.RG32I)),A===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(rt=i.RGB8UI),H===i.UNSIGNED_SHORT&&(rt=i.RGB16UI),H===i.UNSIGNED_INT&&(rt=i.RGB32UI),H===i.BYTE&&(rt=i.RGB8I),H===i.SHORT&&(rt=i.RGB16I),H===i.INT&&(rt=i.RGB32I)),A===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(rt=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(rt=i.RGBA16UI),H===i.UNSIGNED_INT&&(rt=i.RGBA32UI),H===i.BYTE&&(rt=i.RGBA8I),H===i.SHORT&&(rt=i.RGBA16I),H===i.INT&&(rt=i.RGBA32I)),A===i.RGB&&(H===i.UNSIGNED_SHORT&&It&&(rt=It.RGB16_EXT),H===i.SHORT&&It&&(rt=It.RGB16_SNORM_EXT),H===i.UNSIGNED_INT_5_9_9_9_REV&&(rt=i.RGB9_E5),H===i.UNSIGNED_INT_10F_11F_11F_REV&&(rt=i.R11F_G11F_B10F)),A===i.RGBA){let ot=Et?Ma:Te.getTransfer(lt);H===i.FLOAT&&(rt=i.RGBA32F),H===i.HALF_FLOAT&&(rt=i.RGBA16F),H===i.UNSIGNED_BYTE&&(rt=ot===Be?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT&&It&&(rt=It.RGBA16_EXT),H===i.SHORT&&It&&(rt=It.RGBA16_SNORM_EXT),H===i.UNSIGNED_SHORT_4_4_4_4&&(rt=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(rt=i.RGB5_A1)}return(rt===i.R16F||rt===i.R32F||rt===i.RG16F||rt===i.RG32F||rt===i.RGBA16F||rt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),rt}function x(P,A){let H;return P?A===null||A===ti||A===Vs?H=i.DEPTH24_STENCIL8:A===mn?H=i.DEPTH32F_STENCIL8:A===Br&&(H=i.DEPTH24_STENCIL8,Ft("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ti||A===Vs?H=i.DEPTH_COMPONENT24:A===mn?H=i.DEPTH_COMPONENT32F:A===Br&&(H=i.DEPTH_COMPONENT16),H}function w(P,A){return T(P)===!0||P.isFramebufferTexture&&P.minFilter!==Xe&&P.minFilter!==$e?Math.log2(Math.max(A.width,A.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?A.mipmaps.length:1}function I(P){let A=new WeakRef(P);n.get(P).__ref=A,p.add(A),v.register(P,A,A)}function R(P){let A=n.get(P).__ref;A!==void 0&&(p.delete(A),v.unregister(A))}function N(P){U(P.target)}function B(P){z(P.target)}function U(P){P.removeEventListener("dispose",N),R(P),nt(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function z(P){P.removeEventListener("dispose",B),R(P),ct(P)}function q(){for(let P of p){let A=P.deref();A!==void 0&&(A.isRenderTarget===!0?z(A):U(A))}p.clear(),u.clear()}function nt(P){let A=n.get(P);if(A.__webglInit===void 0)return;let H=P.source,pt=d.get(H);if(pt){let lt=pt[A.__cacheKey];lt.usedTimes--,lt.usedTimes===0&&V(P),Object.keys(pt).length===0&&d.delete(H)}n.remove(P)}function V(P){let A=n.get(P);i.deleteTexture(A.__webglTexture);let H=P.source,pt=d.get(H);delete pt[A.__cacheKey],a.memory.textures--}function ct(P){let A=n.get(P);A.__depthDisposeCallback&&A.__depthDisposeCallback();let H=P.depthTexture;if(H&&H.renderTarget===P&&U(H),P.isWebGLCubeRenderTarget)for(let lt=0;lt<6;lt++){if(Array.isArray(A.__webglFramebuffer[lt]))for(let Et=0;Et<A.__webglFramebuffer[lt].length;Et++)i.deleteFramebuffer(A.__webglFramebuffer[lt][Et]);else i.deleteFramebuffer(A.__webglFramebuffer[lt]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[lt])}else{if(Array.isArray(A.__webglFramebuffer))for(let lt=0;lt<A.__webglFramebuffer.length;lt++)i.deleteFramebuffer(A.__webglFramebuffer[lt]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let lt=0;lt<A.__webglColorRenderbuffer.length;lt++)A.__webglColorRenderbuffer[lt]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[lt]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let pt=P.textures;for(let lt=0,Et=pt.length;lt<Et;lt++){let It=n.get(pt[lt]);It.__webglTexture&&(i.deleteTexture(It.__webglTexture),a.memory.textures--),n.remove(pt[lt])}n.remove(P)}let K=0;function ht(){K=0}function Rt(){return K}function kt(P){K=P}function fe(){let P=K;return P>=s.maxTextures&&Ft("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),K+=1,P}function it(P){let A=[];return A.push(P.wrapS),A.push(P.wrapT),A.push(P.wrapR||0),A.push(P.magFilter),A.push(P.minFilter),A.push(P.anisotropy),A.push(P.internalFormat),A.push(P.format),A.push(P.type),A.push(P.generateMipmaps),A.push(P.mipmapsAutoUpdate),A.push(P.premultiplyAlpha),A.push(P.flipY),A.push(P.unpackAlignment),A.push(P.colorSpace),A.join()}function Nt(P,A){let H=n.get(P);if(P.isVideoTexture&&je(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&H.__version!==P.version){let pt=P.image;if(pt===null)Ft("WebGLRenderer: Texture marked for update but no image data found.");else if(pt.complete===!1)Ft("WebGLRenderer: Texture marked for update but image is incomplete");else{_t(H,P,A);return}}else P.isExternalTexture&&(H.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+A)}function Xt(P,A){let H=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){_t(H,P,A);return}else P.isExternalTexture&&(H.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+A)}function J(P,A){let H=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){_t(H,P,A);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+A)}function j(P,A){let H=n.get(P);if(P.version>0&&H.__version!==P.version){Ht(H,P,A);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+A)}let ut={[As]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[xa]:i.MIRRORED_REPEAT},G={[Xe]:i.NEAREST,[Ka]:i.NEAREST_MIPMAP_NEAREST,[Kl]:i.NEAREST_MIPMAP_LINEAR,[$e]:i.LINEAR,[mf]:i.LINEAR_MIPMAP_NEAREST,[qi]:i.LINEAR_MIPMAP_LINEAR},st={[Fp]:i.NEVER,[Tf]:i.ALWAYS,[Op]:i.LESS,[bf]:i.LEQUAL,[Bp]:i.EQUAL,[wf]:i.GEQUAL,[zp]:i.GREATER,[kp]:i.NOTEQUAL};function bt(P,A){let H=A.magFilter,pt=A.minFilter;if(A.type===mn&&A.format!==vi&&A.format!==Ei&&t.has("OES_texture_float_linear")===!1&&((H!==Xe||pt!==Xe&&pt!==Ka)&&Tn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),H=Xe,pt=pt!==Xe&&pt!==$e&&A.mipmaps.length>0?Ka:Xe),i.texParameteri(P,i.TEXTURE_WRAP_S,ut[A.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,ut[A.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,ut[A.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,G[H]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,G[pt]),A.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,st[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Xe||A.minFilter!==Kl&&A.minFilter!==qi||A.type===mn&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let lt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,lt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function Yt(P,A){let H=!1;P.__webglInit===void 0&&(P.__webglInit=!0,A.addEventListener("dispose",N),I(A));let pt=A.source,lt=d.get(pt);lt===void 0&&(lt={},d.set(pt,lt));let Et=it(A);if(Et!==P.__cacheKey){lt[Et]===void 0&&(lt[Et]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,H=!0),lt[Et].usedTimes++;let It=lt[P.__cacheKey];It!==void 0&&(lt[P.__cacheKey].usedTimes--,It.usedTimes===0&&V(A)),P.__cacheKey=Et,P.__webglTexture=lt[Et].texture}return H}function Q(P,A,H){return Math.floor(Math.floor(P/H)/A)}function xt(P,A,H,pt){let Et=P.updateRanges;if(Et.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,H,pt,A.data);else{Et.sort((Zt,D)=>Zt.start-D.start);let It=0;for(let Zt=1;Zt<Et.length;Zt++){let D=Et[It],et=Et[Zt],mt=D.start+D.count,Mt=Q(et.start,A.width,4),Ut=Q(D.start,A.width,4);et.start<=mt+1&&Mt===Ut&&Q(et.start+et.count-1,A.width,4)===Mt?D.count=Math.max(D.count,et.start+et.count-D.start):(++It,Et[It]=et)}Et.length=It+1;let rt=e.getParameter(i.UNPACK_ROW_LENGTH),ot=e.getParameter(i.UNPACK_SKIP_PIXELS),Ct=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let Zt=0,D=Et.length;Zt<D;Zt++){let et=Et[Zt],mt=Math.floor(et.start/4),Mt=Math.ceil(et.count/4),Ut=mt%A.width,Ot=Math.floor(mt/A.width),le=Mt,gt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Ut),e.pixelStorei(i.UNPACK_SKIP_ROWS,Ot),e.texSubImage2D(i.TEXTURE_2D,0,Ut,Ot,le,gt,H,pt,A.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,rt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(i.UNPACK_SKIP_ROWS,Ct)}}function _t(P,A,H){let pt=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(pt=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(pt=i.TEXTURE_3D);let lt=Yt(P,A),Et=A.source;e.bindTexture(pt,P.__webglTexture,i.TEXTURE0+H);let It=n.get(Et);if(Et.version!==It.__version||lt===!0){if(e.activeTexture(i.TEXTURE0+H),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let gt=Te.getPrimaries(Te.workingColorSpace),_e=A.colorSpace===Zi?null:Te.getPrimaries(A.colorSpace),ne=A.colorSpace===Zi||gt===_e?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne)}e.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let ot=y(A.image,!1,s.maxTextureSize);ot=re(A,ot);let Ct=r.convert(A.format,A.colorSpace),Zt=r.convert(A.type),D=M(A.internalFormat,Ct,Zt,A.normalized,A.colorSpace,A.isVideoTexture);bt(pt,A);let et,mt=A.mipmaps,Mt=A.isVideoTexture!==!0,Ut=It.__version===void 0||lt===!0,Ot=Et.dataReady,le=w(A,ot);if(A.isDepthTexture)D=x(A.format===Ei,A.type),Ut&&(Mt?e.texStorage2D(i.TEXTURE_2D,1,D,ot.width,ot.height):e.texImage2D(i.TEXTURE_2D,0,D,ot.width,ot.height,0,Ct,Zt,null));else if(A.isDataTexture)if(mt.length>0){Mt&&Ut&&e.texStorage2D(i.TEXTURE_2D,le,D,mt[0].width,mt[0].height);for(let gt=0,_e=mt.length;gt<_e;gt++)et=mt[gt],Mt?Ot&&e.texSubImage2D(i.TEXTURE_2D,gt,0,0,et.width,et.height,Ct,Zt,et.data):e.texImage2D(i.TEXTURE_2D,gt,D,et.width,et.height,0,Ct,Zt,et.data);A.generateMipmaps=!1}else Mt?(Ut&&e.texStorage2D(i.TEXTURE_2D,le,D,ot.width,ot.height),Ot&&xt(A,ot,Ct,Zt)):e.texImage2D(i.TEXTURE_2D,0,D,ot.width,ot.height,0,Ct,Zt,ot.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Mt&&Ut&&e.texStorage3D(i.TEXTURE_2D_ARRAY,le,D,mt[0].width,mt[0].height,ot.depth);for(let gt=0,_e=mt.length;gt<_e;gt++)if(et=mt[gt],A.format!==Bn)if(Ct!==null)if(Mt){if(Ot)if(A.layerUpdates.size>0){let ne=Cf(et.width,et.height,A.format,A.type);for(let Bt of A.layerUpdates){let ye=et.data.subarray(Bt*ne/et.data.BYTES_PER_ELEMENT,(Bt+1)*ne/et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,gt,0,0,Bt,et.width,et.height,1,Ct,ye)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,gt,0,0,0,et.width,et.height,ot.depth,Ct,et.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,gt,D,et.width,et.height,ot.depth,0,et.data,0,0);else Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Mt?Ot&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,gt,0,0,0,et.width,et.height,ot.depth,Ct,Zt,et.data):e.texImage3D(i.TEXTURE_2D_ARRAY,gt,D,et.width,et.height,ot.depth,0,Ct,Zt,et.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{Mt&&Ut&&e.texStorage2D(i.TEXTURE_2D,le,D,mt[0].width,mt[0].height);for(let gt=0,_e=mt.length;gt<_e;gt++)et=mt[gt],A.format!==Bn?Ct!==null?Mt?Ot&&e.compressedTexSubImage2D(i.TEXTURE_2D,gt,0,0,et.width,et.height,Ct,et.data):e.compressedTexImage2D(i.TEXTURE_2D,gt,D,et.width,et.height,0,et.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Mt?Ot&&e.texSubImage2D(i.TEXTURE_2D,gt,0,0,et.width,et.height,Ct,Zt,et.data):e.texImage2D(i.TEXTURE_2D,gt,D,et.width,et.height,0,Ct,Zt,et.data)}else if(A.isDataArrayTexture)if(Mt){if(Ut&&e.texStorage3D(i.TEXTURE_2D_ARRAY,le,D,ot.width,ot.height,ot.depth),Ot)if(A.layerUpdates.size>0){let gt=Cf(ot.width,ot.height,A.format,A.type);for(let _e of A.layerUpdates){let ne=ot.data.subarray(_e*gt/ot.data.BYTES_PER_ELEMENT,(_e+1)*gt/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,_e,ot.width,ot.height,1,Ct,Zt,ne)}A.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,Ct,Zt,ot.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,D,ot.width,ot.height,ot.depth,0,Ct,Zt,ot.data);else if(A.isData3DTexture)Mt?(Ut&&e.texStorage3D(i.TEXTURE_3D,le,D,ot.width,ot.height,ot.depth),Ot&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,Ct,Zt,ot.data)):e.texImage3D(i.TEXTURE_3D,0,D,ot.width,ot.height,ot.depth,0,Ct,Zt,ot.data);else if(A.isFramebufferTexture){if(Ut)if(Mt)e.texStorage2D(i.TEXTURE_2D,le,D,ot.width,ot.height);else{let gt=ot.width,_e=ot.height;for(let ne=0;ne<le;ne++)e.texImage2D(i.TEXTURE_2D,ne,D,gt,_e,0,Ct,Zt,null),gt>>=1,_e>>=1}}else if(A.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let gt=i.canvas;if(gt.getAttribute("content")!=="drawable"&&gt.setAttribute("content","drawable"),ot.hasAttribute("drawable")||ot.setAttribute("drawable",""),ot.parentNode!==gt){gt.appendChild(ot),u.add(A),gt.onpaint=ye=>{let on=ye.changedElements;for(let ui of u)on.includes(ui.image)&&(ui.needsUpdate=!0)},gt.requestPaint();return}let _e;try{_e=gt.getElementImageDefaultSize(ot)}catch(ye){if(ye.name!=="InvalidStateError")throw ye;gt.requestPaint();return}let ne=Math.ceil(_e.width),Bt=Math.ceil(_e.height);if(ne===0||Bt===0)return;(Ut||P.__width!==ne||P.__height!==Bt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,ne,Bt,0,i.RGBA,i.UNSIGNED_BYTE,null),P.__width=ne,P.__height=Bt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,ot,{width:ne,height:Bt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(mt.length>0){if(Mt&&Ut){let gt=pe(mt[0]);e.texStorage2D(i.TEXTURE_2D,le,D,gt.width,gt.height)}for(let gt=0,_e=mt.length;gt<_e;gt++)et=mt[gt],Mt?Ot&&e.texSubImage2D(i.TEXTURE_2D,gt,0,0,Ct,Zt,et):e.texImage2D(i.TEXTURE_2D,gt,D,Ct,Zt,et);A.generateMipmaps=!1}else if(Mt){if(Ut){let gt=pe(ot);e.texStorage2D(i.TEXTURE_2D,le,D,gt.width,gt.height)}Ot&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Ct,Zt,ot)}else e.texImage2D(i.TEXTURE_2D,0,D,Ct,Zt,ot);T(A)&&A.mipmapsAutoUpdate===!0&&b(pt),It.__version=Et.version,A.onUpdate&&A.onUpdate(A)}P.__version=A.version}function Ht(P,A,H){if(A.image.length!==6)return;let pt=Yt(P,A),lt=A.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+H);let Et=n.get(lt);if(lt.version!==Et.__version||pt===!0){e.activeTexture(i.TEXTURE0+H);let It=Te.getPrimaries(Te.workingColorSpace),rt=A.colorSpace===Zi?null:Te.getPrimaries(A.colorSpace),ot=A.colorSpace===Zi||It===rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ot);let Ct=A.isCompressedTexture||A.image[0].isCompressedTexture,Zt=A.image[0]&&A.image[0].isDataTexture,D=[];for(let Bt=0;Bt<6;Bt++)!Ct&&!Zt?D[Bt]=y(A.image[Bt],!0,s.maxCubemapSize):D[Bt]=Zt?A.image[Bt].image:A.image[Bt],D[Bt]=re(A,D[Bt]);let et=D[0],mt=r.convert(A.format,A.colorSpace),Mt=r.convert(A.type),Ut=M(A.internalFormat,mt,Mt,A.normalized,A.colorSpace),Ot=A.isVideoTexture!==!0,le=Et.__version===void 0||pt===!0,gt=lt.dataReady,_e=w(A,et);bt(i.TEXTURE_CUBE_MAP,A);let ne;if(A.isDepthTexture){if(Ut=x(A.format===Ei,A.type),le)if(Ot)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Ut,et.width,et.height);else for(let Bt=0;Bt<6;Bt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,0,Ut,et.width,et.height,0,mt,Mt,null)}else if(Ct){Ot&&le&&e.texStorage2D(i.TEXTURE_CUBE_MAP,_e,Ut,et.width,et.height);for(let Bt=0;Bt<6;Bt++){ne=D[Bt].mipmaps;for(let ye=0;ye<ne.length;ye++){let on=ne[ye];A.format!==Bn?mt!==null?Ot?gt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye,0,0,on.width,on.height,mt,on.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye,Ut,on.width,on.height,0,on.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ot?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye,0,0,on.width,on.height,mt,Mt,on.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye,Ut,on.width,on.height,0,mt,Mt,on.data)}}}else{if(ne=A.mipmaps,Ot&&le){ne.length>0&&_e++;let Bt=pe(D[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,_e,Ut,Bt.width,Bt.height)}for(let Bt=0;Bt<6;Bt++)if(Zt){Ot?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,0,0,0,D[Bt].width,D[Bt].height,mt,Mt,D[Bt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,0,Ut,D[Bt].width,D[Bt].height,0,mt,Mt,D[Bt].data);for(let ye=0;ye<ne.length;ye++){let ui=ne[ye].image[Bt].image;Ot?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye+1,0,0,ui.width,ui.height,mt,Mt,ui.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye+1,Ut,ui.width,ui.height,0,mt,Mt,ui.data)}}else{Ot?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,0,0,0,mt,Mt,D[Bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,0,Ut,mt,Mt,D[Bt]);for(let ye=0;ye<ne.length;ye++){let on=ne[ye];Ot?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye+1,0,0,mt,Mt,on.image[Bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Bt,ye+1,Ut,mt,Mt,on.image[Bt])}}}T(A)&&A.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),Et.__version=lt.version,A.onUpdate&&A.onUpdate(A)}P.__version=A.version}function Tt(P,A,H,pt,lt,Et){let It=r.convert(H.format,H.colorSpace),rt=r.convert(H.type),ot=M(H.internalFormat,It,rt,H.normalized,H.colorSpace),Ct=n.get(A),Zt=n.get(H);if(Zt.__renderTarget=A,!Ct.__hasExternalTextures){let D=Math.max(1,A.width>>Et),et=Math.max(1,A.height>>Et);lt===i.TEXTURE_3D||lt===i.TEXTURE_2D_ARRAY?e.texImage3D(lt,Et,ot,D,et,A.depth,0,It,rt,null):e.texImage2D(lt,Et,ot,D,et,0,It,rt,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),At(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,lt,Zt.__webglTexture,0,He(A)):(lt===i.TEXTURE_2D||lt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&lt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,pt,lt,Zt.__webglTexture,Et),e.bindFramebuffer(i.FRAMEBUFFER,null)}function de(P,A,H){if(i.bindRenderbuffer(i.RENDERBUFFER,P),A.depthBuffer){let pt=A.depthTexture,lt=pt&&pt.isDepthTexture?pt.type:null,Et=x(A.stencilBuffer,lt),It=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;At(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,He(A),Et,A.width,A.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,He(A),Et,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,Et,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,It,i.RENDERBUFFER,P)}else{let pt=A.textures;for(let lt=0;lt<pt.length;lt++){let Et=pt[lt],It=r.convert(Et.format,Et.colorSpace),rt=r.convert(Et.type),ot=M(Et.internalFormat,It,rt,Et.normalized,Et.colorSpace);At(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,He(A),ot,A.width,A.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,He(A),ot,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,ot,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Qt(P,A,H){let pt=A.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let lt=n.get(A.depthTexture);lt.__renderTarget=A;let Et=pt?A.depthTexture.image[0]:A.depthTexture.image;(!lt.__webglTexture||Et.width!==A.width||Et.height!==A.height)&&(Et.width=A.width,Et.height=A.height,A.depthTexture.needsUpdate=!0),pt?j(A.depthTexture,0):Nt(A.depthTexture,0);let It=lt.__webglTexture,rt=He(A),ot=pt?i.TEXTURE_CUBE_MAP_POSITIVE_X+H:i.TEXTURE_2D,Ct=A.depthTexture.format===Ei?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===vi)At(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ct,ot,It,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,Ct,ot,It,0);else if(A.depthTexture.format===Ei)At(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ct,ot,It,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,Ct,ot,It,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function xe(P){let A=n.get(P),H=P.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==P.depthTexture){let pt=P.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),pt){let lt=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,pt.removeEventListener("dispose",lt)};pt.addEventListener("dispose",lt),A.__depthDisposeCallback=lt}A.__boundDepthTexture=pt}if(P.depthTexture&&!A.__autoAllocateDepthBuffer)if(H)for(let pt=0;pt<6;pt++)Qt(A.__webglFramebuffer[pt],P,pt);else P.texture.mipmaps.length>0?Qt(A.__webglFramebuffer[0],P,0):Qt(A.__webglFramebuffer,P,0);else if(H){A.__webglDepthbuffer=[];for(let pt=0;pt<6;pt++)if(e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[pt]),A.__webglDepthbuffer[pt]===void 0)A.__webglDepthbuffer[pt]=i.createRenderbuffer(),de(A.__webglDepthbuffer[pt],P,!1);else{let lt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=A.__webglDepthbuffer[pt];i.bindRenderbuffer(i.RENDERBUFFER,Et),i.framebufferRenderbuffer(i.FRAMEBUFFER,lt,i.RENDERBUFFER,Et)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),de(A.__webglDepthbuffer,P,!1);else{let lt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Et),i.framebufferRenderbuffer(i.FRAMEBUFFER,lt,i.RENDERBUFFER,Et)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Se(P,A,H){let pt=n.get(P);A!==void 0&&Tt(pt.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&xe(P)}function Ce(P){let A=P.texture,H=n.get(P),pt=n.get(A);P.addEventListener("dispose",B),I(P);let lt=P.textures,Et=P.isWebGLCubeRenderTarget===!0,It=lt.length>1;if(It||(pt.__webglTexture===void 0&&(pt.__webglTexture=i.createTexture()),pt.__version=A.version,a.memory.textures++),Et){H.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(A.mipmaps.length>0){H.__webglFramebuffer[rt]=[];for(let ot=0;ot<A.mipmaps.length;ot++)H.__webglFramebuffer[rt][ot]=i.createFramebuffer()}else H.__webglFramebuffer[rt]=i.createFramebuffer()}else{if(A.mipmaps.length>0){H.__webglFramebuffer=[];for(let rt=0;rt<A.mipmaps.length;rt++)H.__webglFramebuffer[rt]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(It)for(let rt=0,ot=lt.length;rt<ot;rt++){let Ct=n.get(lt[rt]);Ct.__webglTexture===void 0&&(Ct.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&At(P)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let rt=0;rt<lt.length;rt++){let ot=lt[rt];H.__webglColorRenderbuffer[rt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[rt]);let Ct=r.convert(ot.format,ot.colorSpace),Zt=r.convert(ot.type),D=M(ot.internalFormat,Ct,Zt,ot.normalized,ot.colorSpace,P.isXRRenderTarget===!0),et=He(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,et,D,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+rt,i.RENDERBUFFER,H.__webglColorRenderbuffer[rt])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),de(H.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Et){e.bindTexture(i.TEXTURE_CUBE_MAP,pt.__webglTexture),bt(i.TEXTURE_CUBE_MAP,A);for(let rt=0;rt<6;rt++)if(A.mipmaps.length>0)for(let ot=0;ot<A.mipmaps.length;ot++)Tt(H.__webglFramebuffer[rt][ot],P,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,ot);else Tt(H.__webglFramebuffer[rt],P,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);T(A)?b(i.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),e.unbindTexture()}else if(It){for(let rt=0,ot=lt.length;rt<ot;rt++){let Ct=lt[rt],Zt=n.get(Ct),D=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(D=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(D,Zt.__webglTexture),bt(D,Ct),Tt(H.__webglFramebuffer,P,Ct,i.COLOR_ATTACHMENT0+rt,D,0),T(Ct)&&b(D)}e.unbindTexture()}else{let rt=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(rt=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,pt.__webglTexture),bt(rt,A),A.mipmaps.length>0)for(let ot=0;ot<A.mipmaps.length;ot++)Tt(H.__webglFramebuffer[ot],P,A,i.COLOR_ATTACHMENT0,rt,ot);else Tt(H.__webglFramebuffer,P,A,i.COLOR_ATTACHMENT0,rt,0);T(A)?b(rt):A.mipmaps.length>0&&i.texParameteri(rt,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&xe(P)}function O(P){let A=P.textures;for(let H=0,pt=A.length;H<pt;H++){let lt=A[H];if(T(lt)&&lt.mipmapsAutoUpdate===!0){let Et=S(P),It=n.get(lt).__webglTexture;e.bindTexture(Et,It),b(Et),e.unbindTexture()}}}let an=[];function be(P){if(P.samples>0){if(At(P)===!1){let A=P.textures,H=P.width,pt=P.height,lt=i.COLOR_BUFFER_BIT,Et=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,It=n.get(P),rt=A.length>1;if(rt)for(let Ct=0;Ct<A.length;Ct++)e.bindFramebuffer(i.FRAMEBUFFER,It.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,It.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let Ct=0;Ct<A.length;Ct++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(lt|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(lt|=i.STENCIL_BUFFER_BIT)),rt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,It.__webglColorRenderbuffer[Ct]);let Zt=n.get(A[Ct]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Zt,0)}i.blitFramebuffer(0,0,H,pt,0,0,H,pt,lt,i.NEAREST),l===!0&&(an.length=0,an.push(i.COLOR_ATTACHMENT0+Ct),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&an.push(Et),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,an))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),rt)for(let Ct=0;Ct<A.length;Ct++){e.bindFramebuffer(i.FRAMEBUFFER,It.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.RENDERBUFFER,It.__webglColorRenderbuffer[Ct]);let Zt=n.get(A[Ct]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,It.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.TEXTURE_2D,Zt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let A=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function He(P){return Math.min(s.maxSamples,P.samples)}function At(P){let A=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function je(P){let A=a.render.frame;h.get(P)!==A&&(h.set(P,A),P.update())}function re(P,A){let H=P.colorSpace,pt=P.format,lt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||H!==ya&&H!==Zi&&(Te.getTransfer(H)===Be?(pt!==Bn||lt!==kn)&&Ft("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):jt("WebGLTextures: Unsupported texture color space:",H)),A}function pe(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=fe,this.resetTextureUnits=ht,this.getTextureUnits=Rt,this.setTextureUnits=kt,this.setTexture2D=Nt,this.setTexture2DArray=Xt,this.setTexture3D=J,this.setTextureCube=j,this.rebindTextures=Se,this.setupRenderTarget=Ce,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=xe,this.setupFrameBufferTexture=Tt,this.useMultisampledRTT=At,this.dispose=q}function O1(i,t){function e(n,s=Zi){let r,a=Te.getTransfer(s);if(n===kn)return i.UNSIGNED_BYTE;if(n===jl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===tc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===_f)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===vf)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===gf)return i.BYTE;if(n===xf)return i.SHORT;if(n===Br)return i.UNSIGNED_SHORT;if(n===Ql)return i.INT;if(n===ti)return i.UNSIGNED_INT;if(n===mn)return i.FLOAT;if(n===fn)return i.HALF_FLOAT;if(n===yf)return i.ALPHA;if(n===Mf)return i.RGB;if(n===Bn)return i.RGBA;if(n===vi)return i.DEPTH_COMPONENT;if(n===Ei)return i.DEPTH_STENCIL;if(n===ec)return i.RED;if(n===Qa)return i.RED_INTEGER;if(n===ds)return i.RG;if(n===nc)return i.RG_INTEGER;if(n===ic)return i.RGBA_INTEGER;if(n===ja||n===to||n===eo||n===no)if(a===Be)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ja)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===to)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===no)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ja)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===to)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===eo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===no)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===sc||n===rc||n===ac||n===oc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===sc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===rc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ac)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===oc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===lc||n===cc||n===hc||n===uc||n===fc||n===io||n===dc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===lc||n===cc)return a===Be?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===hc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===uc)return r.COMPRESSED_R11_EAC;if(n===fc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===io)return r.COMPRESSED_RG11_EAC;if(n===dc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===pc||n===mc||n===gc||n===xc||n===_c||n===vc||n===yc||n===Mc||n===Sc||n===bc||n===wc||n===Tc||n===Ac||n===Ec)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===mc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===gc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===xc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_c)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===vc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===yc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Mc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Sc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===bc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===wc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Tc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ac)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ec)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Rc||n===Cc||n===Ic)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Rc)return a===Be?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Cc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ic)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pc||n===Lc||n===so||n===Dc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Pc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Lc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===so)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Dc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Vs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var pb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,mb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,am=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ia(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ye({vertexShader:pb,fragmentShader:mb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ae(new Si(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},om=class extends Xn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,v=typeof XRWebGLBinding<"u",m=new am,g={},y=e.getContextAttributes(),T=null,b=null,S=[],M=[],x=new tt,w=null,I=null,R=new rn;R.viewport=new Le;let N=new rn;N.viewport=new Le;let B=[R,N],U=new Hl,z=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(it){let Nt=S[it];return Nt===void 0&&(Nt=new xr,S[it]=Nt),Nt.getTargetRaySpace()},this.getControllerGrip=function(it){let Nt=S[it];return Nt===void 0&&(Nt=new xr,S[it]=Nt),Nt.getGripSpace()},this.getHand=function(it){let Nt=S[it];return Nt===void 0&&(Nt=new xr,S[it]=Nt),Nt.getHandSpace()};function nt(it){let Nt=M.indexOf(it.inputSource);if(Nt===-1)return;let Xt=S[Nt];Xt!==void 0&&(Xt.update(it.inputSource,it.frame,c||a),Xt.dispatchEvent({type:it.type,data:it.inputSource}))}function V(){s.removeEventListener("select",nt),s.removeEventListener("selectstart",nt),s.removeEventListener("selectend",nt),s.removeEventListener("squeeze",nt),s.removeEventListener("squeezestart",nt),s.removeEventListener("squeezeend",nt),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",ct);for(let it=0;it<S.length;it++){let Nt=M[it];Nt!==null&&(M[it]=null,S[it].disconnect(Nt))}z=null,q=null,m.reset();for(let it in g)delete g[it];if(t.setRenderTarget(T),d=null,f=null,u=null,s=null,b=null,fe.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(x.width,x.height,!1),I!==null){let it=I.camera;it.fov=I.fov,it.zoom=I.zoom,it.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(it){r=it,n.isPresenting===!0&&Ft("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(it){o=it,n.isPresenting===!0&&Ft("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(it){c=it},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(it){if(s=it,s!==null){if(T=t.getRenderTarget(),s.addEventListener("select",nt),s.addEventListener("selectstart",nt),s.addEventListener("selectend",nt),s.addEventListener("squeeze",nt),s.addEventListener("squeezestart",nt),s.addEventListener("squeezeend",nt),s.addEventListener("end",V),s.addEventListener("inputsourceschange",ct),y.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Xt=null,J=null,j=null;y.depth&&(j=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Xt=y.stencil?Ei:vi,J=y.stencil?Vs:ti);let ut={colorFormat:e.RGBA8,depthFormat:j,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ut),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),b=new Ke(f.textureWidth,f.textureHeight,{format:Bn,type:kn,depthTexture:new Bi(f.textureWidth,f.textureHeight,J,void 0,void 0,void 0,void 0,void 0,void 0,Xt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Xt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Xt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Ke(d.framebufferWidth,d.framebufferHeight,{format:Bn,type:kn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),fe.setContext(s),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ct(it){for(let Nt=0;Nt<it.removed.length;Nt++){let Xt=it.removed[Nt],J=M.indexOf(Xt);J>=0&&(M[J]=null,S[J].disconnect(Xt))}for(let Nt=0;Nt<it.added.length;Nt++){let Xt=it.added[Nt],J=M.indexOf(Xt);if(J===-1){for(let ut=0;ut<S.length;ut++)if(ut>=M.length){M.push(Xt),J=ut;break}else if(M[ut]===null){M[ut]=Xt,J=ut;break}if(J===-1)break}let j=S[J];j&&j.connect(Xt)}}function K(it,Nt){Nt===null?it.matrixWorld.copy(it.matrix):it.matrixWorld.multiplyMatrices(Nt.matrixWorld,it.matrix),it.matrixWorldInverse.copy(it.matrixWorld).invert()}this.updateCamera=function(it){if(s===null)return;let Nt=it.near,Xt=it.far;m.texture!==null&&(m.depthNear>0&&(Nt=m.depthNear),m.depthFar>0&&(Xt=m.depthFar)),U.near=N.near=R.near=Nt,U.far=N.far=R.far=Xt,(z!==U.near||q!==U.far)&&(s.updateRenderState({depthNear:U.near,depthFar:U.far}),z=U.near,q=U.far),U.layers.mask=it.layers.mask|6,R.layers.mask=U.layers.mask&-5,N.layers.mask=U.layers.mask&-3;let J=it.parent,j=U.cameras;K(U,J);for(let ut=0;ut<j.length;ut++)K(j[ut],J);U.projectionMatrix.copy(R.projectionMatrix),U.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&it.isPerspectiveCamera&&(I={camera:it,fov:it.fov,zoom:it.zoom}),ht(it,U,J)};function ht(it,Nt,Xt){Xt===null?it.matrix.copy(Nt.matrixWorld):(it.matrix.copy(Xt.matrixWorld),it.matrix.invert(),it.matrix.multiply(Nt.matrixWorld)),it.matrix.decompose(it.position,it.quaternion,it.scale),it.updateMatrixWorld(!0),it.projectionMatrix.copy(Nt.projectionMatrix),it.projectionMatrixInverse.copy(Nt.projectionMatrixInverse),it.isPerspectiveCamera&&(it.fov=dr*2*Math.atan(1/it.projectionMatrix.elements[5]),it.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(it){l=it,f!==null&&(f.fixedFoveation=it),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=it)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(it){return g[it]};let Rt=null;function kt(it,Nt){if(h=Nt.getViewerPose(c||a),p=Nt,h!==null){let Xt=h.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let J=!1;Xt.length!==U.cameras.length&&(U.cameras.length=0,J=!0);for(let st=0;st<Xt.length;st++){let bt=Xt[st],Yt=null;if(d!==null)Yt=d.getViewport(bt);else{let xt=u.getViewSubImage(f,bt);Yt=xt.viewport,st===0&&(t.setRenderTargetTextures(b,xt.colorTexture,xt.depthStencilTexture),t.setRenderTarget(b))}let Q=B[st];Q===void 0&&(Q=new rn,Q.layers.enable(st),Q.viewport=new Le,B[st]=Q),Q.matrix.fromArray(bt.transform.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.projectionMatrix.fromArray(bt.projectionMatrix),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert(),Q.viewport.set(Yt.x,Yt.y,Yt.width,Yt.height),st===0&&(U.matrix.copy(Q.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),J===!0&&U.cameras.push(Q)}let j=s.enabledFeatures;if(j&&j.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=n.getBinding();let st=u.getDepthInformation(Xt[0]);st&&st.isValid&&st.texture&&m.init(st,s.renderState)}if(j&&j.includes("camera-access")&&v){t.state.unbindTexture(),u=n.getBinding();for(let st=0;st<Xt.length;st++){let bt=Xt[st].camera;if(bt){let Yt=g[bt];Yt||(Yt=new Ia,g[bt]=Yt);let Q=u.getCameraImage(bt);Yt.sourceTexture=Q}}}}for(let Xt=0;Xt<S.length;Xt++){let J=M[Xt],j=S[Xt];J!==null&&j!==void 0&&j.update(J,Nt,c||a)}Rt&&Rt(it,Nt),Nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Nt}),p=null}let fe=new E1;fe.setAnimationLoop(kt),this.setAnimationLoop=function(it){Rt=it},this.dispose=function(){}}},gb=new te,B1=new ce;B1.set(-1,0,0,0,1,0,0,0,1);function xb(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Yp(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,y,T,b){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,b)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?l(m,g,y,T):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===bn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===bn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=t.get(g),T=y.envMap,b=y.envMapRotation;T&&(m.envMap.value=T,m.envMapRotation.value.setFromMatrix4(gb.makeRotationFromEuler(b)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(B1),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,T){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=T*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===bn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function _b(i,t,e,n){let s={},r={};function a(y,T){let b=T.program;n.uniformBlockBinding(y,b,s[y.id])}function o(y,T){let b=s[y.id];b===void 0&&(p(y),b=l(y),s[y.id]=b,y.addEventListener("dispose",m));let S=T.program;n.updateUBOMapping(y,S);let M=t.render.frame;r[y.id]!==M&&(c(y),r[y.id]=M)}function l(y){let T=i.createBuffer(),b=y.__size,S=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,b,S),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(y){let T=s[y.id],b=y.uniforms,S=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let M=0,x=b.length;M<x;M++){let w=b[M];if(Array.isArray(w))for(let I=0,R=w.length;I<R;I++)h(w[I],M,I,S);else h(w,M,0,S)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,T,b,S){if(f(y,T,b,S)===!0){let M=y.__offset,x=y.value;if(Array.isArray(x)){let w=0;for(let I=0;I<x.length;I++){let R=x[I],N=v(R,!0);u(R,y.__data,w),w+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,y.__data)}}function u(y,T,b){typeof y=="number"||typeof y=="boolean"?T[b]=y:y.isMatrix3?(T[b]=y.elements[0],T[b+1]=y.elements[1],T[b+2]=y.elements[2],T[b+3]=0,T[b+4]=y.elements[3],T[b+5]=y.elements[4],T[b+6]=y.elements[5],T[b+7]=0,T[b+8]=y.elements[6],T[b+9]=y.elements[7],T[b+10]=y.elements[8],T[b+11]=0):ArrayBuffer.isView(y)?T.set(y.subarray(0,T.length-b),b):y.toArray(T,b)}function f(y,T,b,S){let M=y.value,x=T+"_"+b;if(Array.isArray(M)){S[x]===void 0&&(S[x]=[]);let w=S[x],I=!1;for(let R=0;R<M.length;R++)d(M[R],w,R)===!0&&(I=!0);return I}return d(M,S,x)}function d(y,T,b){if(T[b]===void 0)return typeof y=="number"||typeof y=="boolean"?T[b]=y:ArrayBuffer.isView(y)?T[b]=y.slice():T[b]=y.clone(),!0;{let S=T[b];if(typeof y=="number"||typeof y=="boolean"){if(S!==y)return T[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(S.equals(y)===!1)return S.copy(y),!0}}return!1}function p(y){let T=y.uniforms,b=0,S=16;for(let x=0,w=T.length;x<w;x++){let I=Array.isArray(T[x])?T[x]:[T[x]];for(let R=0,N=I.length;R<N;R++){let B=I[R],U=Array.isArray(B.value)?B.value:[B.value],z=Array.isArray(T[x])||Array.isArray(B.value),q=b;for(let V=0,ct=U.length;V<ct;V++){let K=U[V],ht=v(K,z),Rt=b%S,kt=Rt%ht.boundary,fe=Rt+kt;b+=kt,fe!==0&&S-fe<ht.storage&&(b+=S-fe),V===0&&(q=b),b+=ht.storage}let nt=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new nt((b-q)/Float32Array.BYTES_PER_ELEMENT),B.__offset=q}}let M=b%S;return M>0&&(b+=S-M),y.__size=b,y.__cache={},this}function v(y,T){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?Ft("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):Ft("WebGLRenderer: Unsupported uniform value type.",y),T===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function m(y){let T=y.target;T.removeEventListener("dispose",m),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function g(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:g}}var vb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ji=null;function yb(){return Ji===null&&(Ji=new On(vb,16,16,ds,fn),Ji.name="DFG_LUT",Ji.minFilter=$e,Ji.magFilter=$e,Ji.wrapS=Fn,Ji.wrapT=Fn,Ji.generateMipmaps=!1,Ji.needsUpdate=!0),Ji}var zc=class{constructor(t={}){let{canvas:e=Gp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=kn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let v=d,m=new Set([ic,nc,Qa]),g=new Set([kn,ti,Br,Vs,jl,tc]),y=new Uint32Array(4),T=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},S=null,M=null,x=[],w=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ai,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,N=!1,B=null,U=null,z=null,q=null;this._outputColorSpace=wn;let nt=0,V=0,ct=null,K=-1,ht=null,Rt=new Le,kt=new Le,fe=null,it=new St(0),Nt=0,Xt=e.width,J=e.height,j=1,ut=null,G=null,st=new Le(0,0,Xt,J),bt=new Le(0,0,Xt,J),Yt=!1,Q=new Oi,xt=new Ea,_t=!1,Ht=!1,Tt=new te,de=new C,Qt=new Le,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Se=!1;function Ce(){return ct===null?j:1}let O=n;function an(E,F){return e.getContext(E,F)}let be,He,At,je,re,pe,P,A,H,pt,lt,Et,It,rt,ot,Ct,Zt,D,et,mt,Mt,Ut,Ot;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",_e,!1),e.addEventListener("webglcontextrestored",ne,!1),e.addEventListener("webglcontextcreationerror",Bt,!1),O===null){let F="webgl2";if(O=an(F,E),O===null)throw an(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}le()}catch(E){throw e.removeEventListener("webglcontextlost",_e,!1),e.removeEventListener("webglcontextrestored",ne,!1),e.removeEventListener("webglcontextcreationerror",Bt,!1),jt("WebGLRenderer: "+E.message),E}function le(){be=new L2(O),be.init(),Mt=new O1(O,be),He=new M2(O,be,t,Mt),At=new fb(O,be),He.reversedDepthBuffer&&f&&At.buffers.depth.setReversed(!0),U=O.createFramebuffer(),z=O.createFramebuffer(),q=O.createFramebuffer(),je=new U2(O),re=new QS,pe=new db(O,be,At,re,He,Mt,je),P=new P2(R),A=new Nv(O),Ut=new v2(O,A),H=new D2(O,A,je,Ut),pt=new O2(O,H,A,Ut,je),D=new F2(O,He,pe),ot=new S2(re),lt=new KS(R,P,be,He,Ut,ot),Et=new xb(R,re),It=new tb,rt=new ab(be),Zt=new _2(R,P,At,pt,p,l),Ct=new ub(R,pt,He),Ot=new _b(O,je,He,At),et=new y2(O,be,je),mt=new N2(O,be,je),je.programs=lt.programs,R.capabilities=He,R.extensions=be,R.properties=re,R.renderLists=It,R.shadowMap=Ct,R.state=At,R.info=je}v!==kn&&(I=new z2(v,e.width,e.height,o,s,r));let gt=new om(R,O);this.xr=gt,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let E=be.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=be.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(E){E===void 0||E===j||(j=E,this.setSize(Xt,J,!1))},this.getSize=function(E){return E.set(Xt,J)},this.setSize=function(E,F,$=!0){if(gt.isPresenting){Ft("WebGLRenderer: Can't change size while VR device is presenting.");return}Xt=E,J=F,e.width=Math.floor(E*j),e.height=Math.floor(F*j),$===!0&&(e.style.width=E+"px",e.style.height=F+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(Xt*j,J*j).floor()},this.setDrawingBufferSize=function(E,F,$){Xt=E,J=F,j=$,e.width=Math.floor(E*$),e.height=Math.floor(F*$),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.setEffects=function(E){if(v===kn){jt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let F=0;F<E.length;F++)if(E[F].isOutputPass===!0){Ft("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(Rt)},this.getViewport=function(E){return E.copy(st)},this.setViewport=function(E,F,$,W){E.isVector4?st.set(E.x,E.y,E.z,E.w):st.set(E,F,$,W),At.viewport(Rt.copy(st).multiplyScalar(Ce()).round())},this.getScissor=function(E){return E.copy(bt)},this.setScissor=function(E,F,$,W){E.isVector4?bt.set(E.x,E.y,E.z,E.w):bt.set(E,F,$,W),At.scissor(kt.copy(bt).multiplyScalar(Ce()).round())},this.getScissorTest=function(){return Yt},this.setScissorTest=function(E){At.setScissorTest(Yt=E)},this.setOpaqueSort=function(E){ut=E},this.setTransparentSort=function(E){G=E},this.getClearColor=function(E){return E.copy(Zt.getClearColor())},this.setClearColor=function(){Zt.setClearColor(...arguments)},this.getClearAlpha=function(){return Zt.getClearAlpha()},this.setClearAlpha=function(){Zt.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,$=!0){let W=0;if(E){let Z=!1;if(ct!==null){let Pt=ct.texture.format;Z=m.has(Pt)}if(Z){let Pt=ct.texture.type,Jt=g.has(Pt),Lt=Zt.getClearColor(),Gt=Zt.getClearAlpha(),se=Lt.r,ue=Lt.g,Ee=Lt.b;Jt?(y[0]=se,y[1]=ue,y[2]=Ee,y[3]=Gt,O.clearBufferuiv(O.COLOR,0,y)):(T[0]=se,T[1]=ue,T[2]=Ee,T[3]=Gt,O.clearBufferiv(O.COLOR,0,T))}else W|=O.COLOR_BUFFER_BIT}F&&(W|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(W|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&O.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),B=E},this.dispose=function(){e.removeEventListener("webglcontextlost",_e,!1),e.removeEventListener("webglcontextrestored",ne,!1),e.removeEventListener("webglcontextcreationerror",Bt,!1),I!==null&&I.dispose(),Zt.dispose(),It.dispose(),rt.dispose(),pe.dispose(),re.dispose(),P.dispose(),pt.dispose(),H.dispose(),Ut.dispose(),Ot.dispose(),lt.dispose(),gt.dispose(),gt.removeEventListener("sessionstart",Tm),gt.removeEventListener("sessionend",Am),Ks.stop()};function _e(E){E.preventDefault(),ba("WebGLRenderer: Context Lost."),N=!0}function ne(){ba("WebGLRenderer: Context Restored."),N=!1;let E=je.autoReset,F=Ct.enabled,$=Ct.autoUpdate,W=Ct.needsUpdate,Z=Ct.type;le(),je.autoReset=E,Ct.enabled=F,Ct.autoUpdate=$,Ct.needsUpdate=W,Ct.type=Z}function Bt(E){jt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function ye(E){let F=E.target;F.removeEventListener("dispose",ye),on(F)}function on(E){ui(E),re.remove(E)}function ui(E){let F=re.get(E).programs;F!==void 0&&(F.forEach(function($){lt.releaseProgram($)}),(E.isShaderMaterial||E.isNodeMaterial)&&lt.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,$,W,Z,Pt){F===null&&(F=xe);let Jt=Z.isMesh&&Z.matrixWorld.determinantAffine()<0,Lt=Lx(E,F,$,W,Z);At.setMaterial(W,Jt);let Gt=$.index,se=1;if(W.wireframe===!0){if(Gt=H.getWireframeAttribute($),Gt===void 0)return;se=2}let ue=$.drawRange,Ee=$.attributes.position,ee=ue.start*se,we=(ue.start+ue.count)*se;Pt!==null&&(ee=Math.max(ee,Pt.start*se),we=Math.min(we,(Pt.start+Pt.count)*se)),Gt!==null?(ee=Math.max(ee,0),we=Math.min(we,Gt.count)):Ee!=null&&(ee=Math.max(ee,0),we=Math.min(we,Ee.count));let tn=we-ee;if(tn<0||tn===1/0)return;Ut.setup(Z,W,Lt,$,Gt);let qe,We=et;if(Gt!==null&&(qe=A.get(Gt),We=mt,We.setIndex(qe)),Z.isMesh)W.wireframe===!0?(At.setLineWidth(W.wireframeLinewidth*Ce()),We.setMode(O.LINES)):We.setMode(O.TRIANGLES);else if(Z.isLine){let Rn=W.linewidth;Rn===void 0&&(Rn=1),At.setLineWidth(Rn*Ce()),Z.isLineSegments?We.setMode(O.LINES):Z.isLineLoop?We.setMode(O.LINE_LOOP):We.setMode(O.LINE_STRIP)}else Z.isPoints?We.setMode(O.POINTS):Z.isSprite&&We.setMode(O.TRIANGLES);if(Z.isBatchedMesh)if(be.get("WEBGL_multi_draw"))We.renderMultiDraw(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount);else{let Rn=Z._multiDrawStarts,$t=Z._multiDrawCounts,Nn=Z._multiDrawCount,Oe=Gt?A.get(Gt).bytesPerElement:1,Qs=re.get(W).currentProgram.getUniforms();for(let Cn=0;Cn<Nn;Cn++)Qs.setValue(O,"_gl_DrawID",Cn),We.render(Rn[Cn]/Oe,$t[Cn])}else if(Z.isInstancedMesh)We.renderInstances(ee,tn,Z.count);else if($.isInstancedBufferGeometry){let Rn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,$t=Math.min($.instanceCount,Rn);We.renderInstances(ee,tn,$t)}else We.render(ee,tn)};function wm(E,F,$,W){B!==null&&E.isNodeMaterial&&B.setObject(W,E),_t===!0&&ot.setState(E,$,!1),E.transparent===!0&&E.side===Ti&&E.forceSinglePass===!1?(E.side=bn,E.needsUpdate=!0,So(E,F,W),E.side=wi,E.needsUpdate=!0,So(E,F,W),E.side=Ti):So(E,F,W)}this.compile=function(E,F,$=null){$===null&&($=E),B!==null&&B.renderStart(E,F,$),M=rt.get($),M.init(F),w.push(M),$.traverseVisible(function(Z){Z.isLight&&Z.layers.test(F.layers)&&(M.pushLight(Z),Z.castShadow&&M.pushShadow(Z))}),E!==$&&E.traverseVisible(function(Z){Z.isLight&&Z.layers.test(F.layers)&&(M.pushLight(Z),Z.castShadow&&M.pushShadow(Z))}),M.setupLights(),B!==null&&B.updateLights(M.state.lightsArray),Ht=this.localClippingEnabled,_t=ot.init(this.clippingPlanes,Ht),_t===!0&&ot.setGlobalState(this.clippingPlanes,F),B!==null&&Ct.render(M.state.shadowsArray,$,F);let W=new Set;return E.traverse(function(Z){if(!(Z.isMesh||Z.isPoints||Z.isLine||Z.isSprite))return;let Pt=Z.material;if(Pt)if(Array.isArray(Pt))for(let Jt=0;Jt<Pt.length;Jt++){let Lt=Pt[Jt];wm(Lt,$,F,Z),W.add(Lt)}else wm(Pt,$,F,Z),W.add(Pt)}),M=w.pop(),B!==null&&B.renderEnd(),W},this.compileAsync=function(E,F,$=null){let W=this.compile(E,F,$);return new Promise(Z=>{function Pt(){if(W.forEach(function(Jt){let Gt=re.get(Jt).currentProgram;(Gt===void 0||Gt.isReady())&&W.delete(Jt)}),W.size===0){Z(E);return}setTimeout(Pt,10)}be.get("KHR_parallel_shader_compile")!==null?Pt():setTimeout(Pt,10)})};let ad=null;function Ix(E){ad&&ad(E)}function Tm(){Ks.stop()}function Am(){Ks.start()}let Ks=new E1;Ks.setAnimationLoop(Ix),typeof self<"u"&&Ks.setContext(self),this.setAnimationLoop=function(E){ad=E,gt.setAnimationLoop(E),E===null?Ks.stop():Ks.start()},gt.addEventListener("sessionstart",Tm),gt.addEventListener("sessionend",Am),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){jt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;B!==null&&B.renderStart(E,F);let $=gt.enabled===!0&&gt.isPresenting===!0,W=I!==null&&(ct===null||$)&&I.begin(R,ct);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),gt.enabled===!0&&gt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(gt.cameraAutoUpdate===!0&&gt.updateCamera(F),F=gt.getCamera()),E.isScene===!0&&E.onBeforeRender(R,E,F,ct),M=rt.get(E,w.length),M.init(F),M.state.textureUnits=pe.getTextureUnits(),w.push(M),Tt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?xt.setFromArrayCamera(F):Q.setFromProjectionMatrix(Tt,Wn,F.reversedDepth),Ht=this.localClippingEnabled,_t=ot.init(this.clippingPlanes,Ht),S=It.get(E,x.length),S.init(),x.push(S),this.info.render.frame++,gt.enabled===!0&&gt.isPresenting===!0){let Jt=R.xr.getDepthSensingMesh();Jt!==null&&od(Jt,F,-1/0,R.sortObjects)}od(E,F,0,R.sortObjects),S.finish(),B!==null&&B.updateLights(M.state.lightsArray),R.sortObjects===!0&&S.sort(ut,G),Se=gt.enabled===!1||gt.isPresenting===!1||gt.hasDepthSensing()===!1,Se&&Zt.addToRenderList(S,E),this.info.autoReset===!0&&this.info.reset(),_t===!0&&ot.beginShadows();let Z=M.state.shadowsArray;if(Ct.render(Z,E,F),_t===!0&&ot.endShadows(),(W&&I.hasRenderPass())===!1){let Jt=S.opaque,Lt=S.transmissive;if(M.setupLights(),F.isArrayCamera){let Gt=F.cameras;if(Lt.length>0)for(let se=0,ue=Gt.length;se<ue;se++){let Ee=Gt[se];Rm(Jt,Lt,E,Ee)}Se&&Zt.render(E);for(let se=0,ue=Gt.length;se<ue;se++){let Ee=Gt[se];Em(S,E,Ee,Ee.viewport)}}else Lt.length>0&&Rm(Jt,Lt,E,F),Se&&Zt.render(E),Em(S,E,F)}ct!==null&&V===0&&(pe.updateMultisampleRenderTarget(ct),pe.updateRenderTargetMipmap(ct)),W&&I.end(R),E.isScene===!0&&E.onAfterRender(R,E,F),Ut.resetDefaultState(),K=-1,ht=null,w.pop(),w.length>0?(M=w[w.length-1],pe.setTextureUnits(M.state.textureUnits),_t===!0&&ot.setGlobalState(R.clippingPlanes,M.state.camera)):M=null,x.pop(),x.length>0?S=x[x.length-1]:S=null,B!==null&&B.renderEnd()};function od(E,F,$,W){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)$=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)M.pushLight(E),E.castShadow&&M.pushShadow(E);else if(E.isSprite){let Jt=F.isArrayCamera?xt:Q;if(!E.frustumCulled||E.intersectsFrustum(Jt)){W&&Qt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Tt);let Lt=pt.update(E),Gt=E.material;Gt.visible&&S.push(E,Lt,Gt,$,Qt.z,null,F)}}else if(E.isMesh||E.isLine||E.isPoints){let Jt=F.isArrayCamera?xt:Q;if(!E.frustumCulled||E.intersectsFrustum(Jt)){let Lt=pt.update(E),Gt=E.material;if(W&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Qt.copy(E.boundingSphere.center)):(Lt.boundingSphere===null&&Lt.computeBoundingSphere(),Qt.copy(Lt.boundingSphere.center)),Qt.applyMatrix4(E.matrixWorld).applyMatrix4(Tt)),Array.isArray(Gt)){let se=Lt.groups;for(let ue=0,Ee=se.length;ue<Ee;ue++){let ee=se[ue],we=Gt[ee.materialIndex];we&&we.visible&&S.push(E,Lt,we,$,Qt.z,ee,F)}}else Gt.visible&&S.push(E,Lt,Gt,$,Qt.z,null,F)}}}let Pt=E.children;for(let Jt=0,Lt=Pt.length;Jt<Lt;Jt++)od(Pt[Jt],F,$,W)}function Em(E,F,$,W){let{opaque:Z,transmissive:Pt,transparent:Jt}=E;M.setupLightsView($),_t===!0&&ot.setGlobalState(R.clippingPlanes,$),W&&At.viewport(Rt.copy(W)),Z.length>0&&eh(Z,F,$),Pt.length>0&&eh(Pt,F,$),Jt.length>0&&eh(Jt,F,$),At.buffers.depth.setTest(!0),At.buffers.depth.setMask(!0),At.buffers.color.setMask(!0),At.setPolygonOffset(!1)}function Rm(E,F,$,W){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[W.id]===void 0){let ee=be.has("EXT_color_buffer_half_float")||be.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[W.id]=new Ke(1,1,{generateMipmaps:!0,type:ee?fn:kn,minFilter:qi,samples:Math.max(4,He.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Te.workingColorSpace})}let Pt=M.state.transmissionRenderTarget[W.id],Jt=W.viewport||Rt;Pt.setSize(Jt.z*R.transmissionResolutionScale,Jt.w*R.transmissionResolutionScale);let Lt=R.getRenderTarget(),Gt=R.getActiveCubeFace(),se=R.getActiveMipmapLevel();R.setRenderTarget(Pt),R.getClearColor(it),Nt=R.getClearAlpha(),Nt<1&&R.setClearColor(16777215,.5),R.clear(),Se&&Zt.render($);let ue=R.toneMapping;R.toneMapping=Ai;let Ee=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),M.setupLightsView(W),_t===!0&&ot.setGlobalState(R.clippingPlanes,W),eh(E,$,W),pe.updateMultisampleRenderTarget(Pt),pe.updateRenderTargetMipmap(Pt),be.has("WEBGL_multisampled_render_to_texture")===!1){let ee=!1;for(let we=0,tn=F.length;we<tn;we++){let qe=F[we],{object:We,geometry:Rn,material:$t,group:Nn}=qe;if($t.side===Ti&&We.layers.test(W.layers)){let Oe=$t.side;$t.side=bn,$t.needsUpdate=!0,Cm(We,$,W,Rn,$t,Nn),$t.side=Oe,$t.needsUpdate=!0,ee=!0}}ee===!0&&(pe.updateMultisampleRenderTarget(Pt),pe.updateRenderTargetMipmap(Pt))}R.setRenderTarget(Lt,Gt,se),R.setClearColor(it,Nt),Ee!==void 0&&(W.viewport=Ee),R.toneMapping=ue}function eh(E,F,$){let W=F.isScene===!0?F.overrideMaterial:null;for(let Z=0,Pt=E.length;Z<Pt;Z++){let Jt=E[Z],{object:Lt,geometry:Gt,group:se}=Jt,ue=Jt.material;ue.allowOverride===!0&&W!==null&&(ue=W),Lt.layers.test($.layers)&&Cm(Lt,F,$,Gt,ue,se)}}function Cm(E,F,$,W,Z,Pt){B!==null&&Z.isNodeMaterial&&B.setObject(E,Z),E.onBeforeRender(R,F,$,W,Z,Pt),E.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),Z.onBeforeRender(R,F,$,W,E,Pt),Z.transparent===!0&&Z.side===Ti&&Z.forceSinglePass===!1?(Z.side=bn,Z.needsUpdate=!0,R.renderBufferDirect($,F,W,Z,E,Pt),Z.side=wi,Z.needsUpdate=!0,R.renderBufferDirect($,F,W,Z,E,Pt),Z.side=Ti):R.renderBufferDirect($,F,W,Z,E,Pt),E.onAfterRender(R,F,$,W,Z,Pt)}function Im(E){let F=0;for(let $ of E)$.texture!==null&&F++;return F}function So(E,F,$){F.isScene!==!0&&(F=xe);let W=re.get(E),Z=M.state.lights,Pt=M.state.shadowsArray,Jt=Z.state.version,Lt=lt.getParameters(E,Z.state,Pt,F,$,M.state.lightProbeGridArray),Gt=lt.getProgramCacheKey(Lt),se=W.programs;W.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,W.fog=F.fog;let ue=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;W.envMap=P.get(E.envMap||W.environment,ue),W.envMapRotation=W.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,se===void 0&&(E.addEventListener("dispose",ye),se=new Map,W.programs=se,W.programVariants=new Map);let Ee=se.get(Gt);if(Ee!==void 0){if(W.currentProgram===Ee&&W.lightsStateVersion===Jt)return Lm(E,Lt),Ee}else Lt.uniforms=lt.getUniforms(E),B!==null&&E.isNodeMaterial&&B.build(E,$,Lt),E.onBeforeCompile(Lt,R),Ee=lt.acquireProgram(Lt,Gt),se.set(Gt,Ee),W.uniforms=Lt.uniforms;let ee=W.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(ee.clippingPlanes=ot.uniform),Lm(E,Lt),W.needsLights=Nx(E),W.lightsStateVersion=Jt,W.needsLights&&(ee.ambientLightColor.value=Z.state.ambient,ee.sunLights.value=Z.state.sun,ee.sunLightShadows.value=Z.state.sunShadow,ee.directionalLights.value=Z.state.directional,ee.directionalLightShadows.value=Z.state.directionalShadow,ee.spotLights.value=Z.state.spot,ee.spotLightShadows.value=Z.state.spotShadow,ee.rectAreaLights.value=Z.state.rectArea,ee.ltc_1.value=Z.state.rectAreaLTC1,ee.ltc_2.value=Z.state.rectAreaLTC2,ee.pointLights.value=Z.state.point,ee.pointLightShadows.value=Z.state.pointShadow,ee.hemisphereLights.value=Z.state.hemi,ee.sunShadowMatrix.value=Z.state.sunShadowMatrix,ee.sunShadowCascade.value=Z.state.sunShadowCascade,ee.directionalShadowMatrix.value=Z.state.directionalShadowMatrix,ee.spotLightMatrix.value=Z.state.spotLightMatrix,ee.spotLightMap.value=Z.state.spotLightMap,ee.pointShadowMatrix.value=Z.state.pointShadowMatrix),W.numLightProbeGrids=Im(M.state.lightProbeGridArray),W.currentProgram=Ee,W.uniformsList=null,Ee}function Px(E,F,$,W,Z){let Pt=re.get(E),Jt=Pt.currentProgram.id+","+W+","+Z,Lt=Pt.programVariants.get(Jt);return Lt===void 0?(Lt=So(E,F,$),Pt.programVariants.set(Jt,Lt)):(Pt.currentProgram=Lt,Pt.uniformsList=null,Pt.outputColorSpace=W,Pt.toneMapping=Z),Lt}function Pm(E){if(E.uniformsList===null){let F=E.currentProgram.getUniforms();E.uniformsList=ro.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function Lm(E,F){let $=re.get(E);$.outputColorSpace=F.outputColorSpace,$.batching=F.batching,$.batchingColor=F.batchingColor,$.instancing=F.instancing,$.instancingColor=F.instancingColor,$.instancingMorph=F.instancingMorph,$.skinning=F.skinning,$.morphTargets=F.morphTargets,$.morphNormals=F.morphNormals,$.morphColors=F.morphColors,$.morphTargetsCount=F.morphTargetsCount,$.numClippingPlanes=F.numClippingPlanes,$.numIntersection=F.numClipIntersection,$.vertexAlphas=F.vertexAlphas,$.vertexTangents=F.vertexTangents,$.toneMapping=F.toneMapping}function Lx(E,F,$,W,Z){F.isScene!==!0&&(F=xe),pe.resetTextureUnits();let Pt=F.fog,Jt=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?F.environment:null,Lt=ct===null?R.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:Te.workingColorSpace,Gt=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,se=P.get(W.envMap||Jt,Gt),ue=W.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ee=!!$.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),ee=!!$.morphAttributes.position,we=!!$.morphAttributes.normal,tn=!!$.morphAttributes.color,qe=Ai;W.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(qe=R.toneMapping);let We=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Rn=We!==void 0?We.length:0,$t=re.get(W),Nn=M.state.lights;if(_t===!0&&(Ht===!0||E!==ht)){let Ze=E===ht&&W.id===K;ot.setState(W,E,Ze)}let Oe=!1,Qs=!1;W.version===$t.__version?$t.needsLights&&$t.lightsStateVersion!==Nn.state.version||Z.isBatchedMesh&&$t.batching===!1||!Z.isBatchedMesh&&$t.batching===!0||Z.isBatchedMesh&&$t.batchingColor===!0&&Z._colorsTexture===null||Z.isBatchedMesh&&$t.batchingColor===!1&&Z._colorsTexture!==null||Z.isInstancedMesh&&$t.instancing===!1||!Z.isInstancedMesh&&$t.instancing===!0||Z.isSkinnedMesh&&$t.skinning===!1||!Z.isSkinnedMesh&&$t.skinning===!0||Z.isInstancedMesh&&$t.instancingColor===!0&&Z.instanceColor===null||Z.isInstancedMesh&&$t.instancingColor===!1&&Z.instanceColor!==null||Z.isInstancedMesh&&$t.instancingMorph===!0&&Z.morphTexture===null||Z.isInstancedMesh&&$t.instancingMorph===!1&&Z.morphTexture!==null||$t.envMap!==se||W.fog===!0&&$t.fog!==Pt||$t.numClippingPlanes!==void 0&&($t.numClippingPlanes!==ot.numPlanes||$t.numIntersection!==ot.numIntersection)||$t.vertexAlphas!==ue||$t.vertexTangents!==Ee||$t.morphTargets!==ee||$t.morphNormals!==we||$t.morphColors!==tn||$t.morphTargetsCount!==Rn||$t.numLightProbeGrids!==Im(M.state.lightProbeGridArray)?Oe=!0:($t.outputColorSpace!==Lt||$t.toneMapping!==qe)&&(Qs=!0):(Oe=!0,$t.__version=W.version);let Cn=$t.currentProgram;(Oe===!0||Qs===!0)&&(Cn=Qs===!0?Px(W,F,Z,Lt,qe):So(W,F,Z),B&&W.isNodeMaterial&&B.onUpdateProgram(W,Cn,$t));let nh=!1,_s=!1,js=!1,Ne=Cn.getUniforms(),yn=$t.uniforms;if(At.useProgram(Cn.program)&&(nh=!0,_s=!0,js=!0),W.id!==K&&(K=W.id,_s=!0),nh||ht!==E){At.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Ne.setValue(O,"projectionMatrix",E.projectionMatrix),Ne.setValue(O,"viewMatrix",E.matrixWorldInverse);let dn=Ne.map.cameraPosition;dn!==void 0&&dn.setValue(O,de.setFromMatrixPosition(E.matrixWorld)),He.logarithmicDepthBuffer&&Ne.setValue(O,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Ne.setValue(O,"isOrthographic",E.isOrthographicCamera===!0),ht!==E&&(ht=E,_s=!0,js=!0)}if($t.needsLights&&(Nn.state.sunShadowMap.length>0&&Ne.setValue(O,"sunShadowMap",Nn.state.sunShadowMap,pe),Nn.state.directionalShadowMap.length>0&&Ne.setValue(O,"directionalShadowMap",Nn.state.directionalShadowMap,pe),Nn.state.spotShadowMap.length>0&&Ne.setValue(O,"spotShadowMap",Nn.state.spotShadowMap,pe),Nn.state.pointShadowMap.length>0&&Ne.setValue(O,"pointShadowMap",Nn.state.pointShadowMap,pe)),Z.isSkinnedMesh){Ne.setOptional(O,Z,"bindMatrix"),Ne.setOptional(O,Z,"bindMatrixInverse");let Ze=Z.skeleton;Ze&&(Ze.boneTexture===null&&Ze.computeBoneTexture(),Ne.setValue(O,"boneTexture",Ze.boneTexture,pe))}Z.isBatchedMesh&&(Ne.setOptional(O,Z,"batchingTexture"),Ne.setValue(O,"batchingTexture",Z._matricesTexture,pe),Ne.setOptional(O,Z,"batchingIdTexture"),Ne.setValue(O,"batchingIdTexture",Z._indirectTexture,pe),Ne.setOptional(O,Z,"batchingColorTexture"),Z._colorsTexture!==null&&Ne.setValue(O,"batchingColorTexture",Z._colorsTexture,pe));let fi=$.morphAttributes;if((fi.position!==void 0||fi.normal!==void 0||fi.color!==void 0)&&D.update(Z,$,Cn),(_s||$t.receiveShadow!==Z.receiveShadow)&&($t.receiveShadow=Z.receiveShadow,Ne.setValue(O,"receiveShadow",Z.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&F.environment!==null&&(yn.envMapIntensity.value=F.environmentIntensity),yn.dfgLUT!==void 0&&(yn.dfgLUT.value=yb()),_s){if(Ne.setValue(O,"toneMappingExposure",R.toneMappingExposure),$t.needsLights&&Dx(yn,js),Pt&&W.fog===!0&&Et.refreshFogUniforms(yn,Pt),Et.refreshMaterialUniforms(yn,W,j,J,M.state.transmissionRenderTarget[E.id]),$t.needsLights&&$t.numLightProbeGrids>0){let Ze=b,dn=0;for(let Li of M.state.lightProbeGridArray)Li.texture!==null&&(Ze.textures[dn]=Li.texture,Ze.min[dn]=Li.boundingBox.min,Ze.max[dn]=Li.boundingBox.max,Ze.resolution[dn]=Li.resolution,Ze.intensity[dn]=Li.intensity,dn++);for(let Li in Ze)Ze[Li].length=dn;yn.probesSH.value=Ze.textures,yn.probesMin.value=Ze.min,yn.probesMax.value=Ze.max,yn.probesResolution.value=Ze.resolution,yn.probesIntensity.value=Ze.intensity}ro.upload(O,Pm($t),yn,pe)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(ro.upload(O,Pm($t),yn,pe),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Ne.setValue(O,"center",Z.center),Ne.setValue(O,"modelViewMatrix",Z.modelViewMatrix),Ne.setValue(O,"normalMatrix",Z.normalMatrix),Ne.setValue(O,"modelMatrix",Z.matrixWorld),W.uniformsGroups!==void 0){let Ze=W.uniformsGroups;for(let dn=0,Li=Ze.length;dn<Li;dn++){let Nm=Ze[dn];Ot.update(Nm,Cn),Ot.bind(Nm,Cn)}}return Cn}function Dx(E,F){E.ambientLightColor.needsUpdate=F,E.sunLights.needsUpdate=F,E.sunLightShadows.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function Nx(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return nt},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(E,F,$){let W=re.get(E);W.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),re.get(E.texture).__webglTexture=F,re.get(E.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:$,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,F){let $=re.get(E);$.__webglFramebuffer=F,$.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(E,F=0,$=0){ct=E,nt=F,V=$;let W=null,Z=!1,Pt=!1;if(E){let Lt=re.get(E);if(Lt.__useDefaultFramebuffer!==void 0){At.bindFramebuffer(O.FRAMEBUFFER,Lt.__webglFramebuffer),Rt.copy(E.viewport),kt.copy(E.scissor),fe=E.scissorTest,At.viewport(Rt),At.scissor(kt),At.setScissorTest(fe),K=-1;return}else if(Lt.__webglFramebuffer===void 0)pe.setupRenderTarget(E);else if(Lt.__hasExternalTextures)pe.rebindTextures(E,re.get(E.texture).__webglTexture,re.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let ue=E.depthTexture;if(Lt.__boundDepthTexture!==ue){if(ue!==null&&re.has(ue)&&(E.width!==ue.image.width||E.height!==ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");pe.setupDepthRenderbuffer(E)}}let Gt=E.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(Pt=!0);let se=re.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(se[F])?W=se[F][$]:W=se[F],Z=!0):E.samples>0&&pe.useMultisampledRTT(E)===!1?W=re.get(E).__webglMultisampledFramebuffer:Array.isArray(se)?W=se[$]:W=se,Rt.copy(E.viewport),kt.copy(E.scissor),fe=E.scissorTest}else Rt.copy(st).multiplyScalar(j).round(),kt.copy(bt).multiplyScalar(j).round(),fe=Yt;if($!==0&&(W=U),At.bindFramebuffer(O.FRAMEBUFFER,W)&&At.drawBuffers(E,W),At.viewport(Rt),At.scissor(kt),At.setScissorTest(fe),Z){let Lt=re.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+F,Lt.__webglTexture,$)}else if(Pt){let Lt=F;for(let Gt=0;Gt<E.textures.length;Gt++){let se=re.get(E.textures[Gt]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Gt,se.__webglTexture,$,Lt)}}else if(E!==null&&$!==0){let Lt=re.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Lt.__webglTexture,$)}K=-1};function Dm(E){let F=re.get(E);return(F.__readFormat!==E.format||F.__readType!==E.type)&&(F.__readFormat=E.format,F.__readType=E.type,F.__formatReadable=He.textureFormatReadable(E.format),F.__typeReadable=He.textureTypeReadable(E.type)),F}this.readRenderTargetPixels=function(E,F,$,W,Z,Pt,Jt,Lt=0){if(!(E&&E.isWebGLRenderTarget)){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Gt=re.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Jt!==void 0&&(Gt=Gt[Jt]),Array.isArray(Gt)&&(Gt=Gt[0]),Gt){let se=At.getBoundFramebuffer(O.READ_FRAMEBUFFER);At.bindFramebuffer(O.READ_FRAMEBUFFER,Gt);try{let ue=E.textures[Lt],Ee=ue.format,ee=ue.type;E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Lt);let we=Dm(ue);if(we.__formatReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(we.__typeReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-W&&$>=0&&$<=E.height-Z&&O.readPixels(F,$,W,Z,Mt.convert(Ee),Mt.convert(ee),Pt)}finally{At.bindFramebuffer(O.READ_FRAMEBUFFER,se)}}},this.readRenderTargetPixelsAsync=async function(E,F,$,W,Z,Pt,Jt,Lt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Gt=re.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Jt!==void 0&&(Gt=Gt[Jt]),Array.isArray(Gt)&&(Gt=Gt[0]),Gt)if(F>=0&&F<=E.width-W&&$>=0&&$<=E.height-Z){let se=At.getBoundFramebuffer(O.READ_FRAMEBUFFER);At.bindFramebuffer(O.READ_FRAMEBUFFER,Gt);let ue=E.textures[Lt],Ee=ue.format,ee=ue.type;E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Lt);let we=Dm(ue);if(we.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(we.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let tn=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,tn),O.bufferData(O.PIXEL_PACK_BUFFER,Pt.byteLength,O.STREAM_READ),O.readPixels(F,$,W,Z,Mt.convert(Ee),Mt.convert(ee),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),At.bindFramebuffer(O.READ_FRAMEBUFFER,se);let qe=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Zg(O,qe,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,tn),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,Pt),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(tn),O.deleteSync(qe),Pt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,F=null,$=0){let W=Math.pow(2,-$),Z=Math.floor(E.image.width*W),Pt=Math.floor(E.image.height*W),Jt=F!==null?F.x:0,Lt=F!==null?F.y:0;pe.setTexture2D(E,0),At.activeTexture(O.TEXTURE0),O.copyTexSubImage2D(O.TEXTURE_2D,$,0,0,Jt,Lt,Z,Pt),At.unbindTexture()},this.copyTextureToTexture=function(E,F,$=null,W=null,Z=0,Pt=0){let Jt,Lt,Gt,se,ue,Ee,ee,we,tn,qe=E.isCompressedTexture?E.mipmaps[Pt]:E.image;if($!==null)Jt=$.max.x-$.min.x,Lt=$.max.y-$.min.y,Gt=$.isBox3?$.max.z-$.min.z:1,se=$.min.x,ue=$.min.y,Ee=$.isBox3?$.min.z:0;else{let Ne=Math.pow(2,-Z);Jt=Math.floor(E.width*Ne),Lt=Math.floor(E.height*Ne),E.isDataArrayTexture?Gt=qe.depth:E.isData3DTexture?Gt=Math.floor(qe.depth*Ne):Gt=1,se=0,ue=0,Ee=0}W!==null?(ee=W.x,we=W.y,tn=W.z):(ee=0,we=0,tn=0);let We=Mt.convert(F.format),Rn=Mt.convert(F.type),$t;F.isData3DTexture?(pe.setTexture3D(F,0),$t=O.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(pe.setTexture2DArray(F,0),$t=O.TEXTURE_2D_ARRAY):(pe.setTexture2D(F,0),$t=O.TEXTURE_2D),At.activeTexture(O.TEXTURE0),At.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,F.flipY),At.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),At.pixelStorei(O.UNPACK_ALIGNMENT,F.unpackAlignment);let Nn=At.getParameter(O.UNPACK_ROW_LENGTH),Oe=At.getParameter(O.UNPACK_IMAGE_HEIGHT),Qs=At.getParameter(O.UNPACK_SKIP_PIXELS),Cn=At.getParameter(O.UNPACK_SKIP_ROWS),nh=At.getParameter(O.UNPACK_SKIP_IMAGES);At.pixelStorei(O.UNPACK_ROW_LENGTH,qe.width),At.pixelStorei(O.UNPACK_IMAGE_HEIGHT,qe.height),At.pixelStorei(O.UNPACK_SKIP_PIXELS,se),At.pixelStorei(O.UNPACK_SKIP_ROWS,ue),At.pixelStorei(O.UNPACK_SKIP_IMAGES,Ee);let _s=E.isDataArrayTexture||E.isData3DTexture,js=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){let Ne=re.get(E),yn=re.get(F),fi=re.get(Ne.__renderTarget),Ze=re.get(yn.__renderTarget);At.bindFramebuffer(O.READ_FRAMEBUFFER,fi.__webglFramebuffer),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,Ze.__webglFramebuffer);for(let dn=0;dn<Gt;dn++)_s&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,re.get(E).__webglTexture,Z,Ee+dn),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,re.get(F).__webglTexture,Pt,tn+dn)),O.blitFramebuffer(se,ue,se+Jt,ue+Lt,ee,we,ee+Jt,we+Lt,O.DEPTH_BUFFER_BIT,O.NEAREST);At.bindFramebuffer(O.READ_FRAMEBUFFER,null),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(Z!==0||E.isRenderTargetTexture||re.has(E)){let Ne=re.get(E),yn=re.get(F);At.bindFramebuffer(O.READ_FRAMEBUFFER,z),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,q);for(let fi=0;fi<Gt;fi++)_s?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ne.__webglTexture,Z,Ee+fi):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ne.__webglTexture,Z),js?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,yn.__webglTexture,Pt,tn+fi):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,yn.__webglTexture,Pt),Z!==0?O.blitFramebuffer(se,ue,se+Jt,ue+Lt,ee,we,ee+Jt,we+Lt,O.COLOR_BUFFER_BIT,O.NEAREST):js?O.copyTexSubImage3D($t,Pt,ee,we,tn+fi,se,ue,Jt,Lt):O.copyTexSubImage2D($t,Pt,ee,we,se,ue,Jt,Lt);At.bindFramebuffer(O.READ_FRAMEBUFFER,null),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else js?E.isDataTexture||E.isData3DTexture?O.texSubImage3D($t,Pt,ee,we,tn,Jt,Lt,Gt,We,Rn,qe.data):F.isCompressedArrayTexture?O.compressedTexSubImage3D($t,Pt,ee,we,tn,qe.width,qe.height,Gt,We,qe.data):O.texSubImage3D($t,Pt,ee,we,tn,Jt,Lt,Gt,We,Rn,qe):E.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,Pt,ee,we,Jt,Lt,We,Rn,qe.data):E.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,Pt,ee,we,qe.width,qe.height,We,qe.data):O.texSubImage2D(O.TEXTURE_2D,Pt,ee,we,Jt,Lt,We,Rn,qe);At.pixelStorei(O.UNPACK_ROW_LENGTH,Nn),At.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Oe),At.pixelStorei(O.UNPACK_SKIP_PIXELS,Qs),At.pixelStorei(O.UNPACK_SKIP_ROWS,Cn),At.pixelStorei(O.UNPACK_SKIP_IMAGES,nh),Pt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&O.generateMipmap($t),At.unbindTexture()},this.initRenderTarget=function(E){re.get(E).__webglFramebuffer===void 0&&pe.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?pe.setTextureCube(E,0):E.isData3DTexture?pe.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?pe.setTexture2DArray(E,0):pe.setTexture2D(E,0),At.unbindTexture()},this.resetState=function(){nt=0,V=0,ct=null,At.reset(),Ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Te._getDrawingBufferColorSpace(t),e.unpackColorSpace=Te._getUnpackColorSpace()}};var kc=new C;function hi(i,t,e,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;kc.copy(t),kc[n]=0,kc.normalize();let c=.5*a/(a+o),h=1-kc.angleTo(i)/l;return Math.sign(kc[e])===1?h*c:o/(a+o)+c+c*(1-h)}var co=class i extends zi{constructor(t=1,e=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new C,c=new C,h=new C(t,e,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,v=new C,m=.5/a;for(let g=0,y=0;g<u.length;g+=3,y+=2)switch(l.fromArray(u,g),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[g+0]=h.x*Math.sign(l.x)+c.x*r,u[g+1]=h.y*Math.sign(l.y)+c.y*r,u[g+2]=h.z*Math.sign(l.z)+c.z*r,f[g+0]=c.x,f[g+1]=c.y,f[g+2]=c.z,Math.floor(g/p)){case 0:v.set(1,0,0),d[y+0]=hi(v,c,"z","y",r,n),d[y+1]=1-hi(v,c,"y","z",r,e);break;case 1:v.set(-1,0,0),d[y+0]=1-hi(v,c,"z","y",r,n),d[y+1]=1-hi(v,c,"y","z",r,e);break;case 2:v.set(0,1,0),d[y+0]=1-hi(v,c,"x","z",r,t),d[y+1]=hi(v,c,"z","x",r,n);break;case 3:v.set(0,-1,0),d[y+0]=1-hi(v,c,"x","z",r,t),d[y+1]=1-hi(v,c,"z","x",r,n);break;case 4:v.set(0,0,1),d[y+0]=1-hi(v,c,"x","y",r,t),d[y+1]=1-hi(v,c,"y","x",r,e);break;case 5:v.set(0,0,-1),d[y+0]=hi(v,c,"x","y",r,t),d[y+1]=1-hi(v,c,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};function Ff(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new he;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){let u=i[h],f=0,d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0,u=[];for(let f=0;f<i.length;++f){let d=i[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=i[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=z1(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let v=0;v<a[h].length;++v)d.push(a[h][v][f]);let p=z1(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function z1(i){let t,e,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?mn:h.gpuType;if(s===-1&&(s=u),s!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let a=new t(r),o=new Pe(a,e,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<e;p++){let v=h.getComponent(f,p);o.setComponent(f+u,p,v)}}else a.set(h.array,l);l+=h.count*e}return s!==void 0&&(o.gpuType=s),o}var Sb=new Float64Array(1),sw=new Int32Array(Sb.buffer);var ie=Math.PI/180,Ws;function lm(){if(Ws)return Ws;let i=1024,t=document.createElement("canvas");t.width=t.height=i;let e=t.getContext("2d"),n=7,s=()=>(n=n*16807%2147483647)/2147483647;e.fillStyle="#fff",e.fillRect(0,0,i,i);for(let l=0;l<60;l++)e.fillStyle=`rgba(${s()>.5?"20,30,60":"255,255,255"},${.03+s()*.05})`,e.fillRect(s()*i,s()*i,60+s()*220,40+s()*160);let r=[0],a=[0];for(;r.at(-1)<i-190;)r.push(r.at(-1)+150+s()*120);for(;a.at(-1)<i-190;)a.push(a.at(-1)+140+s()*130);let o=(l,c,h,u)=>{e.lineWidth=5,e.strokeStyle="rgba(8,10,24,.62)",e.beginPath(),e.moveTo(l,c),e.lineTo(h,u),e.stroke(),e.lineWidth=2,e.strokeStyle="rgba(255,255,255,.75)",e.beginPath(),e.moveTo(l+3.5,c+3.5),e.lineTo(h+3.5,u+3.5),e.stroke()};return r.forEach((l,c)=>a.forEach((h,u)=>{let f=(r[c+1]??i)-l,d=(a[u+1]??i)-h,p=s();if(p<.62&&o(l,h,l+f,h),p>.3&&o(l,h,l,h+d),p>.82&&(o(l+f*.3,h,l+f*.55,h+d*.35),o(l+f*.55,h+d*.35,l+f,h+d*.35)),p>.45)for(let[v,m]of[[16,16],[f-16,16],[16,d-16]])e.fillStyle="rgba(8,10,24,.6)",e.beginPath(),e.arc(l+v,h+m,5.5,0,7),e.fill(),e.fillStyle="rgba(255,255,255,.7)",e.beginPath(),e.arc(l+v-1.5,h+m-1.5,2.2,0,7),e.fill();if(p<.16)for(let v=0;v<4;v++)e.fillStyle="rgba(8,10,24,.65)",e.fillRect(l+f*.3,h+d*.3+v*15,f*.36,7)})),Ws=new Ds(t),Ws.wrapS=Ws.wrapT=As,Ws.colorSpace=wn,Ws.anisotropy=4,Ws}var ho=(i,t={})=>new Fs({color:i,metalness:.42,roughness:.3,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.25,map:lm(),...t}),Of=(i,t,e={})=>new Yn({color:i,metalness:1,roughness:t,envMapIntensity:1.5,...e}),Gc=i=>i.map(([t,e,n,s,r="#ffb924"])=>({main:t,sub:e,trim:n,glow:s,gold:r})),Vc={car:Gc([["#e00d1c","#0f45cc","#f4f7ff","#0a8cff"],["#0b57e6","#12204f","#ffd21a","#ffb300"],["#6a1fd8","#1c1440","#3fe8b0","#10e0a0"],["#1b2029","#4a0c10","#ff3d1a","#ff2a10","#c9d3e2"],["#e8a200","#7a1010","#fff3d0","#ff3010","#ffd860"],["#f4f7ff","#c01020","#0b57e6","#12c8ff"],["#0aa890","#10253a","#ff8a14","#ffd21a"],["#ff5a10","#2a1450","#ffe04a","#20f0ff","#ffd860"]]),dino:Gc([["#0ea043","#28304a","#ff7a12","#ffb300","#ffc22e"],["#d93414","#3a1512","#ffc81a","#ffc400"],["#0a9cc6","#0c3350","#ff5aa8","#ff3a9a","#d8ecff"],["#4a1f96","#1a1236","#8dff2a","#70ff10","#c9b6ff"],["#e8a200","#12502c","#f4f7ff","#10ff70","#ffd860"],["#f07a10","#1c2f66","#e8fff0","#20e0ff"],["#e6eefa","#1a5a48","#ff3a5a","#30ffa0","#b8d4f0"],["#1a2030","#0c4a30","#30ff70","#20ff60","#c9d3e2"]]),tiger:Gc([["#ff8412","#1e2a4c","#fff4e2","#12b8ff"],["#e6eefa","#2a4a80","#cfe0ff","#1a90ff","#b8d4f0"],["#f04a90","#3a1040","#ffe0ee","#ffd21a"],["#10a898","#0c2c38","#e0fff4","#50ffb0"],["#e8a200","#2a1a08","#fff3d0","#ff5a10","#ffd860"],["#1b57e0","#101c44","#ffd21a","#ff8a10"],["#d01828","#24101c","#ffe0a0","#ffb300"],["#1a1c28","#4a2090","#c060ff","#d040ff","#c9d3e2"]]),truck:Gc([["#1460e0","#14285c","#ffd21a","#12c8ff"],["#e01420","#40100f","#fff","#ffb300"],["#0e9a4a","#0c3a24","#ffe04a","#a0ff20"],["#ff7a10","#22293a","#fff","#12b8ff"],["#6420c8","#1c1440","#3fe8b0","#10e0a0"],["#ee4a90","#4a1238","#fff0a0","#ffd21a"],["#1c222c","#0c4a5a","#20d8ff","#10d0ff","#c9d3e2"],["#e8a200","#7a1010","#fff3d0","#ff3010","#ffd860"],["#f4f7ff","#1460e0","#ff5a10","#12a8ff"],["#0aa890","#10253a","#ffd21a","#ff8a10"],["#8a1020","#1a1420","#ffb924","#ff6a10"],["#5aa0f0","#1c2f66","#ffffff","#20f0ff","#d8ecff"],["#7ab010","#24300c","#1a1c20","#e0ff20"],["#16183a","#5a10a0","#ff4ac0","#40e0ff","#ffd860"]]),rocket:Gc([["#f2f5fb","#1c2f66","#e8202a","#12a8ff"],["#0a94c4","#0c3350","#ffd21a","#ffc400"],["#e01420","#3a1020","#ffffff","#ffb300"],["#5a24b4","#1a1236","#8dff2a","#70ff10","#c9b6ff"],["#0e9a4a","#0c3a24","#ff8a14","#ffd21a"],["#ff7a10","#12306a","#fff","#12b8ff"],["#1c222c","#3a1040","#ff3ac0","#ff2ab8","#c9d3e2"],["#e8a200","#123a80","#fff3d0","#1a90ff","#ffd860"],["#1460e0","#101c44","#ff8a14","#ffb300"],["#ee4a90","#3a1450","#fff0a0","#40e0ff"],["#10a898","#14284a","#ffd21a","#ff5a20","#ffd860"]])},uo=i=>({main:ho(i.main),sub:ho(i.sub),trim:ho(i.trim,{metalness:.12}),gold:Of(i.gold,.2),chrome:Of("#eef3fb",.17),steel:Of("#8290a8",.36,{map:lm()}),dark:Of("#2a3040",.42,{map:lm()}),tyre:new Yn({color:"#101115",roughness:.8}),glass:new Fs({color:"#0b3a78",metalness:.7,roughness:.05,clearcoat:1,envMapIntensity:2.2}),glow:new Yn({color:"#000",emissive:i.glow,emissiveIntensity:1.9}),lamp:new Yn({color:"#889",emissive:"#fff0c0",emissiveIntensity:1.15}),tail:new Yn({color:"#300",emissive:"#ff1420",emissiveIntensity:1.5}),bone:ho("#fff3d6",{metalness:0,roughness:.25,map:null}),stripe:ho("#12141c",{metalness:.3,map:null}),mouth:ho("#a01030",{map:null})}),k1={},fo=i=>{k1=i},_=(i,t=[])=>{let[e=0,n=0,s=0,r=0,a=0,o=0,l=1]=t;i=i.index?i.toNonIndexed():i;let c=new Ge().setFromEuler(new hn(r*ie,a*ie,o*ie)),h=Array.isArray(l)?new C(...l):new C(l,l,l);return i.applyMatrix4(new te().compose(new C(e,n,s),c,h)),i.index===null&&h.x*h.y*h.z<0&&bb(i),i},bb=i=>{for(let t in i.attributes){let e=i.attributes[t],n=e.itemSize,s=e.array;for(let r=0;r<e.count;r+=3)for(let a=0;a<n;a++){let o=(r+1)*n+a,l=(r+2)*n+a,c=s[o];s[o]=s[l],s[l]=c}}},k=(i,t,e,n={})=>{let s=new co(i,t,e,2,Math.min(n.r??.07,i/2.1,t/2.1,e/2.1)),r=s.attributes.position,a=n.tx??1,o=n.tz??1,l=n.sz??0,c=n.sx??0;if(a!==1||o!==1||l||c){for(let u=0;u<r.count;u++){let f=r.getY(u)/t+.5;r.setX(u,r.getX(u)*(1+(a-1)*f)+c*f),r.setZ(u,r.getZ(u)*(1+(o-1)*f)+l*f)}s.computeVertexNormals();let h=s.toNonIndexed();return h.computeVertexNormals(),h}return s},Y=(i,t,e=.06,n)=>{let s=i instanceof jn?i:new jn(i.map(a=>new tt(...a)));n&&s.holes.push(new ki(n.map(a=>new tt(...a))));let r=new Tr(s,{depth:Math.max(t-2*e,.01),bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:2,curveSegments:14});return r.translate(0,0,-Math.max(t-2*e,.01)/2),r},ge=(i,t,e=.07)=>Y(i,t,e).rotateY(-Math.PI/2),at=(i,t,e={})=>new ai(e.t??i,i,t,e.n??24,1).rotateX((e.x??0)*ie).rotateZ((e.z??0)*ie),Kt=(i,t,e=6)=>new Ns(i,t,e),Vt=(i,t=20)=>new Gi(i,t,Math.ceil(t*.7)),Re=(i,t,e={})=>new Ar(i,t,10,28).rotateY((e.y??0)*ie);function wb(i){i.computeBoundingBox();let t=i.boundingBox.getCenter(new C),e=i.boundingBox.getSize(new C),n=i.attributes.position,s=i.attributes.normal,r=new Float32Array(n.count*2),a=new C;for(let o=0;o<n.count;o++){let l=o-o%3,c=[s.getX(l),s.getY(l),s.getZ(l)].map(Math.abs),h=c[0]>c[1]&&c[0]>c[2]?0:c[1]>c[2]?1:2,u=[n.getX(o),n.getY(o),n.getZ(o)];r[o*2]=(h===0?u[2]:u[0])/3.4+.13,r[o*2+1]=(h===1?u[2]:u[1])/3.4+.37,a.set(s.getX(o)+.34*(u[0]-t.x)/(e.x+.3),s.getY(o)+.34*(u[1]-t.y)/(e.y+.3),s.getZ(o)+.34*(u[2]-t.z)/(e.z+.3)).normalize(),s.setXYZ(o,a.x,a.y,a.z)}i.setAttribute("uv",new Pe(r,2))}function ft(i){let t=new Mn;for(let[e,n]of Object.entries(i)){let s=n.flat(9).filter(Boolean).map(a=>{a=a.index?a.toNonIndexed():a,wb(a);for(let o of Object.keys(a.attributes))["position","normal","uv"].includes(o)||a.deleteAttribute(o);return a.clearGroups?.(),a});if(!s.length)continue;let r=new Ae(Ff(s),k1[e]);r.castShadow=e!=="glow"&&e!=="lamp",r.receiveShadow=!0,t.add(r)}return t}var X=i=>[i(1),i(-1)];function Bf(i=.8,t=.62){let e=[],n=[];for(let r=0;r<5;r++)e.push(_(k(.17,i*.62,.16,{tx:.7}),[0,0,0]).translate(0,i*.33,0).rotateZ(r*72*ie).translate(0,0,t*.42));for(let r=0;r<22;r++)n.push(_(k(.13,.09,t*.96,{r:.02}),[0,i,0]).rotateZ(r*360/22*ie));return ft({tyre:[at(i,t,{x:90,n:36}),Re(i*.9,.1).translate(0,0,t*.42),n],chrome:[Re(i*.66,.07).translate(0,0,t*.5),e,at(.15,.2,{x:90}).translate(0,0,t*.5)],dark:[at(i*.64,.06,{x:90}).translate(0,0,t*.46)],main:[Re(i*.74,.03).translate(0,0,t*.52)]})}var Je=(i,t)=>{let e=i.attributes.position;for(let n=0;n<e.count;n++){let[s,r,a]=t(e.getX(n),e.getY(n),e.getZ(n));e.setXYZ(n,s,r,a)}return i.computeVertexNormals(),i},zf=()=>{let i={root:new Me};return[i,(t,e,n,s,r)=>{let a=new Me;a.position.set(n,s,r),i[e].add(a),i[t]=a}]},po=(i,t=1)=>{let e=ft({main:[_(Y([[-1,-.15],[-.75,.5],[.1,.72],[.85,.42],[1.05,-.2]],1.7,.13),[0,.15,0,0,0,0,[i,1,1]])],sub:[_(Y([[-.7,.45],[.1,.68],[.85,.4],[1.3,1.05],[.2,1.12]],1.1,.08),[0,.12,0,0,0,0,[i,1,1]])],gold:[_(Y([[-.72,.5],[.1,.74],[.9,.42],[1,.6],[.1,.94],[-.78,.68]],1.84,.05),[0,.1,0,0,0,0,[i,1,1]])],glow:[X(n=>_(k(.5,.12,.1),[i*.1,.32,n*.86,0,0,i*8]))]});if(t!==1)for(let n of e.children)n.geometry.scale(t,t,t);return e},G1=(i,t,e)=>{for(let n of["main","sub","trim","gold"])i[n].color.set(t[n]||"#ffb924");for(let n of["main","sub","trim"]){let s=i[n];s.metalness=e?.72:n==="trim"?.12:.42,s.roughness=e?.2:.3,s.envMapIntensity=e?2.3:1.25}i.glow.emissive.set(t.glow)};function kf(){let i={},t=(e,n,s,r,a)=>{let o=new Me;o.position.set(s,r,a),o.userData.home=o.position.clone(),(n?i[n]:i.root).add(o),i[e]=o};i.root=new Me,t("hip","root",0,5.15,0),t("waist","hip",0,.6,0),t("chest","waist",0,1.6,0),t("head","chest",0,1.62,.05);for(let[e,n]of[[1,"L"],[-1,"R"]])t("sh"+n,"chest",e*2.45,.72,-.05),t("el"+n,"sh"+n,e*.12,-1.75,0),t("ha"+n,"el"+n,0,-1.95,.05),t("th"+n,"hip",e*.98,-.42,0),t("kn"+n,"th"+n,e*.08,-1.9,.02),t("an"+n,"kn"+n,0,-2.3,0);return t("back","chest",0,.3,-1.05),i}var Tb={tiger:()=>({main:[_(k(1.2,1.1,1.25,{r:.25,tx:.84}),[0,.14,-.1]),X(i=>_(Y([[-.3,-.15],[-.22,.4],[.1,.85],[.34,.2],[.26,-.15]],.26,.07),[i*.5,.68,-.1,-8,0,i*-14,[i,1,1]]))],trim:[X(i=>_(Y([[-.13,-.1],[-.1,.25],[.07,.5],[.17,.08]],.12,.02),[i*.5,.7,.06,-8,0,i*-14,[i,1,1]])),X(i=>_(Y([[-.28,-.65],[-.3,.2],[.12,.3],[.3,-.1],[.14,-.74]],.18),[i*.62,-.14,.1,0,90,0]))],stripe:[X(i=>[_(Y([[-.08,.2],[.1,.22],[.02,-.22]],.1,.02),[i*.24,.62,.46,-34]),_(Y([[-.07,.24],[.09,.2],[0,-.24]],.12,.02),[i*.62,.38,0,0,90,0])]),_(Y([[-.07,.2],[.07,.2],[0,-.24]],.1,.02),[0,.62,.48,-34])],gold:[_(Y([[-.62,.12],[-.2,.02],[0,-.14],[.2,.02],[.62,.12],[.5,.3],[0,.22],[-.5,.3]],.2,.05),[0,.24,.58])],bone:[X(i=>_(Kt(.09,.42,6),[i*.36,-.42,.66,170]))]}),truck:()=>({main:[_(k(1.2,1,1.25,{r:.16,tx:.9}),[0,.12,-.12]),_(k(1.28,.26,.5,{r:.08}),[0,.38,.5])],sub:[X(i=>_(Y([[-.3,-.62],[-.3,.45],[.2,.45],[.34,.05],[.2,-.7]],.2),[i*.64,-.12,.06,0,90,0])),_(ge([[-.7,.5],[-.6,.95],[.2,.9],[.55,.5]],.34,.08),[0,.05,0])],chrome:[X(i=>_(at(.1,.95),[i*.78,.5,-.2])),X(i=>_(at(.1,.2,{t:.14}),[i*.78,1.02,-.2]))],glow:[[-1,0,1].map(i=>_(k(.22,.1,.1),[i*.36,.4,.76]))],gold:[_(Y([[-.2,-.1],[-.3,.3],[0,.5],[.3,.3],[.2,-.1]],.14,.04),[0,.62,.52,-14])]}),rocket:()=>({main:[_(new Mi([[.7,-.35],[.74,0],[.68,.4],[.5,.85],[.24,1.25],[.01,1.5]].map(i=>new tt(...i)),30),[0,.18,-.12])],trim:[_(new Mi([[.42,1],[.45,.98],[.24,1.3],[.01,1.56]].map(i=>new tt(...i)),30),[0,.2,-.12]),X(i=>_(Y([[-.35,-.5],[-.3,.35],[.28,.1],[.3,-.55]],.16),[i*.68,-.1,.02,0,90,0])),X(i=>_(Y([[0,-.3],[0,.3],[.65,.75],[.5,-.1]],.14,.04),[i*.7,.2,-.2,0,0,0,[i,1,1]]))],gold:[_(Re(.71,.06).rotateX(Math.PI/2),[0,.36,-.12])],glow:[_(Vt(.1),[0,.72,.42])]}),car:()=>({sub:[_(k(1.12,1.05,1.2,{r:.2,tx:.82,tz:.85}),[0,.1,-.12]),X(i=>_(Y([[-.3,-.6],[-.22,.42],[.2,.5],[.34,.1],[.2,-.72]],.16),[i*.6,-.12,.08,0,90,0]))],main:[_(ge([[-.7,.35],[-.5,.78],[.35,.82],[.66,.42],[.6,.3],[-.6,.2]],.3),[0,.05,-.05]),X(i=>_(at(.27,.2,{z:90,n:8}),[i*.72,.02,-.1]))],gold:[X(i=>_(Y([[0,-.08],[.14,.24],[1.25,1.12],[1.05,.62],[.42,.02]],.13,.03),[i*.06,.42,.6,-8,0,0,[i*.84,.84,1]])),_(Y([[-.13,0],[-.2,.34],[0,.62],[.2,.34],[.13,0]],.18,.03),[0,.36,.64,-10]),X(i=>_(at(.12,.26,{z:90,n:6}),[i*.76,.02,-.1]))],chrome:[X(i=>_(k(.07,.95,.12,{tx:.5}),[i*.76,.6,-.22,-16,0,i*-6]))],glow:[_(Vt(.1),[0,.66,.75])]}),dino:()=>({main:[_(ge([[-.75,-.35],[-.7,.75],[.1,.98],[1.12,.52],[1.2,.3],[.5,.16],[.2,-.5]],1.1,.12),[0,.05,-.1])],sub:[X(i=>_(Y([[-.32,-.65],[-.3,.3],[.14,.36],[.3,-.05],[.16,-.74]],.16),[i*.6,-.12,.06,0,90,0]))],gold:[[0,1,2].map(i=>_(Kt(.15,.62,4),[0,1.05-i*.3,-.1-i*.38,-22-i*28])),X(i=>_(Kt(.12,.7,5),[i*.55,.72,-.25,-30,0,i*-32]))],bone:[X(i=>[0,1,2,3].map(t=>_(Kt(.06,.2,4),[i*(.42-t*.03),.17,.35+t*.2,180])))],glow:[X(i=>_(k(.07,.13,.3),[i*.5,.72,.42,0,i*-12,0]))]})};function Ab(i){let t=Tb[i](),e={chrome:[_(k(.74,.78,.5,{r:.1,tx:1.12}),[0,-.22,.32]),_(Y([[-.3,.1],[.3,.1],[.24,-.3],[0,-.46],[-.24,-.3]],.2),[0,-.3,.6]),_(k(.11,.26,.12,{tz:.4}),[0,-.1,.62])],dark:[_(k(.92,.27,.34),[0,.08,.5]),_(at(.3,.6),[0,-.8,-.05]),[0,1,2].map(n=>_(k(.34-n*.06,.035,.05,{r:.01}),[0,-.38-n*.1,.71]))],glow:[X(n=>_(Y([[.04,-.05],[.42,.05],[.4,.17],[.06,.06]],.12,.02),[0,.03,.64,0,0,0,[n,1,1]]))]};for(let n in e)t[n]=[t[n]||[],e[n]];return ft(t)}function Gf(i){let t=[],e=(r,a,o=[],l=[.35,.8])=>t.push({o:r,j:a,p:o,t:[l[0]*.62,l[0]*.62+.32]}),n=i==="dino"||i==="tiger";n&&!(i==="tiger")&&e(ft({main:[X(r=>_(Y([[-.1,-1],[-.25,.75],[.35,1.15],[1,.8],[1.05,-.1],[.5,-1.05]],.6,.12),[r*.92,.1,.42,0,r*14,0,[r,1,1]]))],trim:[X(r=>_(Y([[0,-.55],[-.06,.4],[.3,.62],[.6,.4],[.55,-.2],[.3,-.6]],.2,.05),[r*1.06,.1,.72,0,r*14,0,[r,1,1]]))],gold:[X(r=>_(Y([[-.2,1],[1.1,.92],[1,.7],[-.1,.76]],.72,.05),[r*.92,.2,.42,0,r*14,0,[r,1,1]]))],glow:[X(r=>[0,1,2].map(a=>_(k(.4,.07,.1),[r*1.32,-.1-a*.2,.86,0,r*14,0])))]}),"chest",[],[.5,.8]),e(Ab(i),"head",[0,.55,0,0,0,0,1.12],[.72,.95]),e(ft({dark:[_(k(2.9,2.3,1.35,{tx:1.1,r:.15}),[0,.05,-.25])],steel:[X(r=>_(at(.42,.7,{z:90}),[r*1.75,.7,-.05])),X(r=>_(k(.5,.9,.3),[r*.95,1.12,.1,12]))],chrome:[X(r=>_(at(.1,.9),[r*.42,1.2,.35,30]))],sub:[X(r=>_(Y([[0,-.25],[.1,.35],[1.15,.5],[1.35,.05],[.9,-.3]],.7),[r*.45,1.12,.12,0,0,0,[r,1,1]]))]}),"chest",[],[.3,.6]),e(ft({dark:[_(at(.72,1.9,{t:.85}),[0,.1,-.05]),[0,1,2,3].map(r=>_(k(1.95-r*.13,.27,1.35,{r:.1}),[0,.75-r*.36,0]))],chrome:[X(r=>_(at(.11,1.3),[r*.82,.05,.28,0,0,r*8])),X(r=>_(at(.09,1.2),[r*.7,.05,-.55]))],main:[_(Y([[-.42,.42],[.42,.42],[.32,-.3],[0,-.5],[-.32,-.3]],.3),[0,.1,.62])],glow:[_(k(.3,.1,.1),[0,.22,.79]),_(k(.2,.08,.1),[0,.02,.79])]}),"waist",[0,.15,0],[.3,.6]),e(ft({main:[_(Y([[-.62,.38],[.62,.38],[.5,-.35],[.2,-.95],[-.2,-.95],[-.5,-.35]],1.3,.1),[0,-.1,.1])],dark:[_(k(2.2,.7,1.1,{r:.12}),[0,-.1,0]),X(r=>_(Vt(.46),[r*1,-.4,0]))],gold:[_(Y([[-.95,.2],[.95,.2],[.7,-.16],[-.7,-.16]],.22),[0,.3,.72]),X(r=>_(k(.34,.14,.12),[r*.32,-.32,.78,0,0,r*28]))],glow:[_(at(.2,.2,{x:90,n:6}),[0,.32,.84])],sub:[X(r=>_(Y([[-.48,.5],[.42,.55],[.56,-.62],[.1,-.95],[-.42,-.7]],.2),[r*1.05,-.42,.78,-10,r*8,0,[r,1,1]])),X(r=>_(Y([[-.55,.5],[.55,.5],[.45,-.75],[-.35,-.75]],.2),[r*1.68,-.45,0,0,90,r*0]))],trim:[X(r=>_(Y([[-.26,.28],[.24,.3],[.32,-.4],[.05,-.6],[-.24,-.45]],.12,.03),[r*1.06,-.42,.9,-10,r*8,0,[r,1,1]]))]}),"hip",[],[.35,.65]);for(let[r,a]of[[1,"L"],[-1,"R"]]){e(ft({trim:[_(k(.92,1.45,.95,{tx:1.18,tz:1.1,r:.12}),[0,-.85,0])],main:[_(Y([[-.3,.5],[.3,.5],[.34,-.3],[0,-.55],[-.34,-.3]],.14),[0,-.75,.52,-3])],steel:[_(at(.4,1.1,{z:90}),[0,-1.72,0])],dark:[_(k(.12,.9,.5),[r*.52,-.85,0]),[0,1,2].map(l=>_(k(.7,.05,.06,{r:.01}),[0,-1.18-l*.12,.5]))]}),"th"+a,[],[.3,.62]),e(ft({main:[_(Y([[-.52,.35],[-.3,.72],[.3,.72],[.52,.35],[.36,-.5],[0,-.78],[-.36,-.5]],.42,.12),[0,.05,.82,-6])],gold:[_(Y([[-.24,.2],[0,.42],[.24,.2],[.18,-.2],[0,-.36],[-.18,-.2]],.2,.05),[0,.08,1.02,-6]),n&&_(Kt(.2,.9,5),[0,.25,1.25,62])],glow:[!n&&_(k(.14,.2,.1),[0,.08,1.13])],dark:[_(at(.36,1.35,{z:90}),[0,0,.08])]}),"kn"+a,[],[.5,.75]),n||e(ft({sub:[_(Y([[-.5,1],[.5,1],[.62,-.55],[.3,-1.05],[-.3,-1.05],[-.62,-.55]],.26,.1),[0,-1.35,.86,-3])],trim:[_(Y([[-.26,.62],[.26,.62],[.34,-.4],[0,-.72],[-.34,-.4]],.14,.04),[0,-1.35,1.02,-3])],glow:[_(Y([[-.1,.4],[.1,.4],[.13,-.3],[0,-.45],[-.13,-.3]],.1,.02),[0,-1.35,1.1,-3])]}),"kn"+a,[],[.6,.85]);let o=n?[-1,0,1].map(l=>_(Kt(.23,.95,5),[l*.45,.05,1.72,98,0,0])):null;e(ft({sub:[_(ge([[-.95,-.42],[-.8,.2],[-.1,.62],[.55,.45],[1.45,-.05],[1.55,-.42]],1.5,.12),[0,0,.1])],trim:[!n&&_(ge([[.55,-.42],[.7,.32],[1.62,-.08],[1.72,-.42]],1.22,.09),[0,-.02,.12])],bone:[o],main:[X(l=>_(Y([[-.6,-.3],[-.45,.45],[.35,.35],[.6,-.3]],.16),[l*.78,.12,-.05,0,90,0])),_(Y([[-.42,-.25],[-.36,.4],[.36,.4],[.42,-.25]],.2),[0,.48,.55,-38])],dark:[_(k(1.7,.18,2.6,{r:.05}),[0,-.48,.35]),_(at(.42,1,{z:90}),[0,.35,-.1])],glow:[!n&&X(l=>_(k(.22,.08,.1),[l*.4,-.02,1.72]))]}),"an"+a,[0,0,0,0,r*6,0],[.45,.75]),e(ft({dark:[_(Vt(.62),[0,0,0]),_(k(.72,1.1,.75,{r:.1}),[r*.1,-.95,0])],steel:[_(at(.42,.95,{z:90}),[r*.12,-1.72,0]),_(at(.13,1.1),[r*.1,-.95,.42])],trim:[_(Y([[-.3,.4],[.3,.4],[.3,-.4],[-.3,-.4]],.14),[r*.52,-.95,0,0,90,0])]}),"sh"+a,[],[.35,.65]),e(ft({main:[_(k(1.22,1.6,1.3,{tx:.86,tz:.86,r:.14}),[0,-.95,.02])],sub:[_(Y([[-.5,.85],[.42,.7],[.6,-.75],[.1,-1.05],[-.55,-.8]],.24,.08),[r*.68,-.92,.05,0,90*r,0,[r,1,1]]),_(Y([[-.44,.7],[.44,.7],[.5,-.55],[0,-.85],[-.5,-.55]],.2,.07),[0,-.92,.72,-4])],gold:[_(Y([[-.16,1.05],[.2,.7],[.24,-.75],[-.12,-1]],.14,.04),[r*.92,-.75,-.35,0,90,0]),n&&[0,1,2].map(l=>_(Kt(.16,.7,4),[r*.95,-.45-l*.42,-.1,0,0,r*-70]))],trim:[_(Y([[-.22,.4],[.22,.4],[.24,-.3],[0,-.48],[-.24,-.3]],.12,.03),[0,-.85,.85,-4])],glow:[_(k(.3,.1,.1),[0,-1.42,.83]),_(k(.1,.6,.12),[r*.82,-.9,.2])],dark:[_(at(.42,.4),[0,-1.8,.02]),[0,1,2].map(l=>_(k(.06,.05,.62,{r:.01}),[r*.83,-1.35-l*.12,.05]))]}),"el"+a,[],[.4,.72]),e(ft({dark:[_(k(.62,.62,.78,{r:.1}),[0,-.28,.02])],chrome:[[0,1,2,3].map(l=>[_(k(.24,.36,.2,{r:.05}),[r*.34,-.32,.32-l*.215]),_(k(.42,.2,.2,{r:.05}),[r*.12,-.6,.32-l*.215]),_(k(.18,.32,.19,{r:.05}),[-r*.18,-.52,.32-l*.215])]),_(k(.24,.46,.22,{r:.06}),[-r*.22,-.3,.46,30,0,r*20])],main:[_(Y([[-.36,.2],[.36,.2],[.3,-.24],[-.3,-.24]],.12,.04),[r*.48,-.12,.02,0,90,0])],bone:[n&&[0,1,2].map(l=>_(Kt(.1,.62,5),[r*.3,-.95,.28-l*.28,180,0,r*6]))]}),"ha"+a,[],[.55,.8])}return t}var V1=(i,t,e,n)=>{let s=new jn;s.moveTo(...i[0]);for(let r of i.slice(1))s.lineTo(...r);return s.lineTo(t+n,e),s.absarc(t,e,n,0,Math.PI,!1),s.closePath(),s};function H1(){let i=[],t=(r,a,o,l,c=[.1,.6],h={})=>i.push({o:r,a,j:o,p:l,t:c,...h}),n=ft({main:[(r=>Je(r,(a,o,l)=>[a*(1-.17*Math.max(0,(l+.6)/2)),o,l]))(ge([[-1.35,-.55],[-1.35,.42],[.45,.5],[1.35,-.32],[1.35,-.6]],3.5,.12)),X(r=>_(Y([[-.1,-1.1],[-.18,.9],[.5,.55],[.62,-1.1]],.2,.06),[r*.78,.5,-.2,-88,0,0,[r,1,1]]))],trim:[_(k(.36,.07,1.75,{r:.03}),[0,.55,-.42,-2.6]),X(r=>_(k(.12,.07,1.75,{r:.03}),[r*.34,.55,-.42,-2.6])),_(k(.36,.07,.34,{r:.03}),[0,.36,.66,42])],dark:[_(k(1.35,.12,.82,{r:.04}),[0,.03,1,42]),X(r=>_(k(.95,.1,.7,{r:.05}),[r*1.13,.06,.96,42])),X(r=>_(k(.34,.06,.7),[r*1.05,.62,-.45,-2]))],chrome:[[0,1,2,3].map(r=>_(k(1.3,.08,.07,{r:.02}),[0,.32-r*.17,.78+r*.185,42])),X(r=>_(k(.06,.1,.8),[r*.68,.08,1.02,42]))],lamp:[X(r=>_(Y([[-.4,-.2],[.4,-.02],[.4,.26],[-.4,.12]],.14,.03),[r*1.14,.1,1,-48,0,0,[r,1,1]]))],glow:[_(at(.24,.14,{n:6}),[0,.16,.98,42])],gold:[_(Y([[-1.7,.16],[1.7,.16],[1.4,-.22],[-1.4,-.22]],.32,.07),[0,-.46,1.42]),_(Re(.3,.05,{y:0}).rotateX(-48*ie),[0,.18,.98])]});t(n,[0,1.32,2.3],"chest",[0,-.02,.72,90,0,0],[.12,.55]);let s=ft({glass:[ge([[-2,-.05],[-1.15,.86],[.45,.92],[1.7,-.05]],2.75,.1)],main:[_(ge([[-1.25,.8],[-1.1,.98],[.4,1.04],[.62,.84]],2.55,.06)),X(r=>_(ge([[-2.15,-.1],[-1.9,.12],[1.6,.12],[1.85,-.1]],.22),[r*1.4,0,0])),X(r=>_(ge([[-.42,0],[-.32,.95],[-.1,.95],[-.05,0]],.12,.03),[r*1.36,0,0]))],trim:[_(k(.36,.05,1.5,{r:.02}),[0,1.03,-.35,-2]),X(r=>_(k(.12,.05,1.5,{r:.02}),[r*.34,1.03,-.35,-2]))],glow:[_(k(1.3,.12,.2),[0,1.08,.1])],dark:[_(k(1.5,.1,.32),[0,1.05,.1])]});t(s,[0,1.72,-.15],"back",[0,-.2,-.05,-90,0,0,.8],[.05,.5]);for(let[r,a]of[[1,"L"],[-1,"R"]]){let o=()=>{let d=Bf();return d.rotation.y=r*90*ie,d},l=ft({main:[ge(V1([[-.92,-.42],[-1.22,-.42],[-1.22,.55],[-.6,.78],[.55,.66],[1.4,.02],[1.4,-.42]],0,-.42,.92),.82,.08)],dark:[_(at(.88,.5,{z:90}),[-r*.12,-.42,0])],gold:[_(k(.1,.12,.9),[r*.42,.42,-.75,-8])],trim:[_(ge([[-1,.62],[-.6,.84],[.5,.72],[.9,.44],[.5,.6],[-.6,.72]],.4,.04),[0,.03,0])],glow:[_(k(.09,.1,.36),[r*.42,.12,1.12,-40])]}),c=o();c.position.set(r*.16,-.42,0),l.add(c),t(l,[r*1.98,1.24,2.42],"sh"+a,[r*.48,.42,0,0,0,r*-8,1],[.2,.62],{wheel:c}),t(po(r),null,"sh"+a,[r*.3,.72,0],[.6,.85]);let h=ft({main:[ge([[-1.28,-.62],[-1.36,.5],[1.3,.5],[1.22,-.62]],.34,.08)],trim:[_(ge([[-1.3,.1],[-1.3,.3],[1.22,.16],[1.22,.02]],.1,.03),[r*.17,0,0])],chrome:[_(k(.1,.09,.34),[r*.2,.32,-.7])],gold:[_(k(.4,.16,2.5),[r*.03,-.62,0])],sub:[_(ge([[-1.2,-.5],[-1.24,-.05],[1.15,-.2],[1.12,-.5]],.12,.03),[r*.16,0,0])]});t(h,[r*1.98,1.2,-.02],"back",[r*1.75,1.35,.05,-68,r*24,r*-4,1],[.02,.5]);let u=ft({main:[_(ge(V1([[-.92,-.42],[-1.5,-.42],[-1.6,.35],[-1.3,.8],[.4,.82],[1.25,.55],[1.25,-.42]],0,-.42,.92),.78,.08),[r*.55,0,0]),_(ge([[-1.55,-.42],[-1.55,.5],[-1.25,.66],[1.15,.52],[1.15,-.42]],1.15,.08),[-r*.38,0,0])],dark:[_(at(.88,.5,{z:90}),[r*.42,-.42,0]),_(k(.7,.08,1.2),[-r*.38,.62,.1,3])],trim:[_(k(.34,.07,1.3),[-r*.38,.68,.05,3])],chrome:[[0,1,2].map(d=>_(k(.5,.06,.1),[-r*.38,.71,-.35-d*.18,3])),_(at(.15,.4,{x:90}),[-r*.3,-.4,-1.6])],tail:[_(Y([[-.75,-.12],[.8,-.12],[.8,.16],[-.75,.1]],.12,.03),[r*.05,.24,-1.6,0,0,0,[r,1,1]])],gold:[_(k(1.7,.16,.2),[r*.02,-.36,-1.55]),_(ge([[-1.2,.74],[.4,.86],[1.05,.62],[1.05,.74],[.4,.98],[-1.25,.86]],.16,.03),[r*.8,0,0])],glow:[_(k(.16,.1,.5),[-r*.38,.7,.62,6])]}),f=o();f.position.set(r*.74,-.42,0),u.add(f),t(u,[r*1.2,1.24,-2.42],"kn"+a,[-r*.02,-1.25,.02,90,0,0,.94],[.08,.55],{wheel:f})}return t(ft({sub:[_(ge([[-.35,-.04],[-.3,.1],[.3,.05],[.35,-.05]],3.7,.03),[0,.5,0])],gold:[X(r=>_(ge([[-.42,-.2],[-.42,.32],[.35,.2],[.35,-.05]],.1,.03),[r*1.88,.5,0]))],dark:[X(r=>_(k(.12,.55,.25),[r*1.1,.2,.05,-14]))]}),[0,2.02,-3.5],"back",[0,.95,-.55,-70,0,0,.8],[.02,.45]),t(ft({dark:[k(3.3,.6,7.2,{r:.1}),_(k(2.9,1,3.4),[0,.6,-.2])]}),[0,1,0],"hip",[0,-1.5,0,0,0,0,.05],[0,.2],{flat:1,gone:1}),i}function W1(){let[i,t]=zf();t("body","root",0,4.35,0),t("neck","body",0,.75,1.7),t("head","neck",0,1.25,1),t("jaw","head",0,-.42,.1),t("t1","body",0,.15,-1.9),t("t2","t1",0,0,-1.55),t("t3","t2",0,0,-1.4),t("t4","t3",0,0,-1.25);for(let[e,n]of[[1,"L"],[-1,"R"]])t("th"+n,"body",e*1.35,-.1,-.35),t("kn"+n,"th"+n,e*.1,-1.6,.75),t("an"+n,"kn"+n,0,-1.75,-.75),t("ar"+n,"body",e*1,-.15,1.85);return i}function X1(){let i=[],t=(r,a,o,l,c,h,u={})=>i.push({o:r,aj:a,a:o,j:l,p:c,t:h,...u}),e=r=>Je(r,(a,o,l)=>[a*(1-.34*Math.min(1,Math.max(0,(l-.2)/2.6))),o,l]),n=ft({main:[e(ge([[-.95,-.35],[-1.05,.55],[-.5,1],[.55,.98],[1.1,.55],[2.35,.42],[2.75,.12],[2.72,-.28],[.4,-.3]],1.85,.13))],sub:[e(_(ge([[-.7,.8],[-.4,1.14],[.45,1.12],[1.1,.68],[2.2,.52],[2.1,.4],[1,.5],[.4,.9]],.8,.06),[0,.02,0])),X(r=>_(Y([[-.9,-.42],[-.95,.4],[-.2,.55],[.3,-.05],[.1,-.42]].map(([a,o])=>[a,o]),.18,.05),[r*.92,-.05,-.1,0,-90,0]))],gold:[X(r=>_(ge([[-.75,.78],[-.35,1.05],[.6,1],[1.12,.6],[1,.5],[.4,.78]],.34,.07),[r*.72,.02,0])),X(r=>_(Kt(.17,.8,5),[r*.72,1.25,-.5,-42,0,r*-16])),X(r=>_(Kt(.13,.6,5),[r*.86,.72,-.98,-75,0,r*-20]))],glow:[X(r=>_(Y([[-.3,-.06],[.34,-.12],[.26,.14],[-.2,.2]],.16,.03),[r*.88,.5,.52,0,r*90-r*8,0,[r*-1,1,1]]))],dark:[X(r=>_(Y([[-.42,-.14],[.44,-.2],[.36,.22],[-.3,.3]],.12,.03),[r*.86,.5,.52,0,r*90-r*8,0,[r*-1,1,1]])),X(r=>_(k(.12,.1,.2),[r*.36,.42,2.42,20])),X(r=>_(at(.32,.3,{z:90}),[r*.86,-.3,-.1]))],bone:[X(r=>[0,1,2,3,4,5].map(a=>_(Kt(.105,a%2?.36:.5,5),[r*(.82-a*.062-(a>4?.08:0)),-.42-(a%2?0:.05),.55+a*.4,180]))),X(r=>_(Kt(.09,.34,5),[r*.2,-.42,2.62,180]))],mouth:[e(_(k(1.4,.08,2.5),[0,-.3,1.3]))]});t(n,"head",[0,0,0],"chest",[0,.62,.75,38,0,0,.92],[.1,.55]);let s=ft({main:[e(ge([[-.3,.05],[-.35,-.28],[.5,-.52],[2.1,-.42],[2.45,-.12],[2.4,.02]],1.62,.1))],sub:[e(_(ge([[.3,-.38],[.5,-.62],[1.9,-.52],[2.1,-.34]],.8,.05),[0,0,0]))],bone:[X(r=>[0,1,2,3,4].map(a=>_(Kt(.095,a%2?.42:.3,5),[r*(.68-a*.055),.16,.6+a*.38]))),X(r=>_(Kt(.08,.28,5),[r*.16,.14,2.32]))],mouth:[e(_(k(1.25,.1,2.2),[0,.03,1.15])),_(ge([[.2,.05],[.4,.2],[1.6,.22],[1.9,.08]],.6,.06))]});t(s,"jaw",[0,0,0],"chest",[0,.05,.55,62,0,0,.92],[.1,.55]),t(ft({dark:[_(k(1.3,2.1,1.5,{r:.2}),[0,.45,.3,42])],main:[X(r=>_(Y([[-.75,-1],[-.65,.9],[.55,1.15],[.8,-.8]],.22,.07),[r*.74,.5,.35,0,-90,0]))],sub:[[0,1,2].map(r=>_(k(1.1,.34,.3),[0,-.1+r*.55,1+r*.42,-45]))],gold:[[0,1].map(r=>_(Kt(.2,.75,4),[0,1.35-r*.62,-.35-r*.42,-48]))]}),"neck",[],"chest",[0,0,-.2,0,0,0,.25],[.05,.4],{gone:1});for(let[r,a]of[[1,"L"],[-1,"R"]]){let o=[[-2.05,-.45],[-2.1,.65],[-1,1.3],[1,1.35],[2.1,.8],[2,-.6],[.8,-1.15],[-1,-1.1]];t(ft({main:[Je(ge(o,1.35,.2),(l,c,h)=>[l*(l*r>0?1-.22*Math.abs(c)/1.3:1),c,h])],sub:[_(ge(o.map(([l,c])=>[l*.66,c*.62]),.26,.08),[r*.66,.05,0])],trim:[_(ge([[-.85,.1],[-.6,.5],[.8,.52],[1,.1],[.5,-.36],[-.5,-.36]],.18,.05),[r*.8,.1,0])],glow:[[0,1,2].map(l=>_(k(.12,.42,.16),[r*.9,.18,-.4+l*.42,18]))],gold:[_(ge([[-1.9,.6],[-.95,1.18],[.95,1.24],[1.9,.75],[1.9,.95],[1,1.46],[-1,1.42],[-1.95,.82]],.3,.06),[r*.12,0,0])]}),"body",[r*.66,0,0],"sh"+a,[r*.42,.45,0,0,r*90,r*-6,.56],[.15,.6]),t(ft({gold:[[0,1,2].map(l=>_(Kt(.24,1.15-l*.12,5),[r*(-.35+l*.62),.75-l*.18,0,0,0,r*(-6-l*26)]))],sub:[_(Y([[-.75,-.1],[-.55,.5],[.35,.42],[1.05,-.1]],1.5,.12),[0,.1,0,0,0,0,[r,1,1]])]}),null,null,"sh"+a,[r*.45,.75,0],[.6,.88]),t(ft({main:[_(Je(Vt(1,26),(l,c,h)=>[l*.62,c*1.25,h*1]),[0,-.5,.2,-24])],sub:[_(Y([[-.5,.8],[.45,.75],[.7,-.3],[.1,-.95],[-.6,-.4]],.2,.07),[r*.58,-.35,.2,0,-90,24])],trim:[_(Y([[-.26,.44],[.24,.4],[.36,-.16],[.04,-.5],[-.3,-.2]],.14,.04),[r*.7,-.32,.2,0,-90,24])],dark:[_(at(.4,1.1,{z:90}),[0,-1.6,.75])]}),"th"+a,[],"kn"+a,[0,-1.05,.18,0,0,0,.98],[.12,.58]),t(ft({steel:[_(k(.55,2,.6,{tx:1.25}),[0,-.9,-.36,24])],main:[_(Y([[-.42,.85],[.42,.85],[.34,-.8],[-.34,-.8]],.24,.08),[0,-.78,.06,24])],gold:[_(Kt(.16,.7,5),[0,-.1,.55,60])],dark:[_(at(.33,.9,{z:90}),[0,-1.75,-.75])]}),"kn"+a,[],"kn"+a,[0,-.7,-.62,-24],[.12,.55]),t(ft({sub:[_(ge([[-.55,-.55],[-.5,0],[.1,.3],[.9,-.05],[1.05,-.55]],1.15,.1),[0,-.25,.1])],main:[_(Y([[-.4,-.2],[-.32,.4],[.32,.4],[.4,-.2]],.18),[0,.05,.5,-50])],bone:[[-1,0,1].map(l=>_(Kt(.2,.95,5),[l*.38,-.6,1.45,98,0,l*-12])),_(Kt(.15,.6,5),[0,-.55,-.7,-100])]}),"an"+a,[],"an"+a,[0,.5,-.45,0,0,0,.6],[.1,.5],{gone:1}),t(ft({steel:[_(k(.3,.95,.3),[0,-.4,.1,-25])],main:[_(k(.4,.55,.45,{tx:.8}),[0,-.15,.05,-25])],bone:[X(l=>_(Kt(.1,.5,5),[l*.13,-1,.45,155]))]}),"ar"+a,[],"el"+a,[r*.85,-.7,.2,0,0,0,.6],[.1,.5],{gone:1})}for(let r=0;r<5;r++){let a=[.9,1.3,1.5,1.3,.9][r];for(let o of[1,-1])t(ft({gold:[Y([[-.42,-.1],[-.5,.3],[.02,a],[.46,.3],[.4,-.1]],.16,.05)],glow:[_(Y([[-.16,.1],[.02,a*.62],[.17,.1]],.2,.02))]}),"body",[o*.42,1.15+[-.1,.12,.18,.1,-.15][r],1.5-r*.78,0,90,0].map((l,c)=>l),"back",[o*(.55+Math.abs(r-1.2)*.42),1.35-r*.62,-.1-r*.02,-8,0,o*(-28-r*21),1.35],[.05+r*.03,.6+r*.03])}return[0,1,2,3].forEach(r=>{let a=[.78,.6,.43,.27][r],o=[1.75,1.6,1.45,1.7][r],l=r===3;t(ft({main:[l?_(Kt(a*1.15,o,8),[0,0,-.75,-90]):Je(_(k(a*2,a*1.8,o,{r:.14}),[0,0,-o*.42]),(c,h,u)=>[c*(1+.16*u/o),h*(1+.16*u/o),u])],sub:[!l&&X(c=>_(Y([[-.55,-.3],[-.45,.34],[.5,.28],[.6,-.24]],.14,.05),[c*a*.98,0,-o*.42,0,90,0,a*1.35]))],dark:[!l&&_(at(a*.62,.5,{x:90}),[0,0,-o*.98])],gold:[!l&&[0,1].map(c=>_(Kt(.17,.62-r*.1,4),[0,a*.98,-.25-c*.72,-28])),l&&_(Re(a*1.05,.07),[0,0,-.02])],trim:[!l&&_(k(a*1.1,.1,o*.5),[0,-a*.9,-o*.42])]}),"t"+(r+1),[],"elR",[-.98,.35-[0,1.3,2.5,3.55][r]*.92,-.1,-90,0,0,.86],[.05+r*.05,.55+r*.07])}),i}function q1(){let[i,t]=zf();t("body","root",0,3.75,0),t("neck","body",0,.55,2),t("head","neck",0,.95,1),t("jaw","head",0,-.45,.35),t("t1","body",0,.45,-2.6),t("t2","t1",0,0,-1.3),t("t3","t2",0,0,-1.2);for(let[e,n]of[[1,"L"],[-1,"R"]])t("f"+n,"body",e*1.05,-.25,1.65),t("fk"+n,"f"+n,e*.05,-1.35,-.25),t("fp"+n,"fk"+n,0,-1.35,.2),t("th"+n,"body",e*1.05,-.1,-1.8),t("kn"+n,"th"+n,e*.05,-1.35,.45),t("an"+n,"kn"+n,0,-1.5,-.5);return i}function Y1(){let i=[],t=(s,r,a,o,l,c,h={})=>i.push({o:s,aj:r,a,j:o,p:l,t:c,...h}),e=(s,r,a,o,l=.5,c=0,h=0)=>_(Y([[-l,.1],[0,.13],[l*.95,0],[0,-.13]],.1,.02),[s,r,a,h,c,o]),n=ft({main:[_(k(2.5,2.05,1.9,{r:.35,tx:.86,tz:.8}),[0,.25,-.05]),X(s=>_(Y([[-.42,-.3],[-.34,.4],[.08,.85],[.42,.25],[.36,-.3]],.34,.1),[s*.92,1.35,-.15,-6,0,s*-16,[s,1,1]])),_(k(.72,.75,.9,{tx:.8,tz:.7,r:.14}),[0,.35,1,-8])],trim:[X(s=>_(Y([[-.65,.2],[-.3,.48],[.55,.3],[.72,-.25],[.2,-.62],[-.55,-.4]],.6,.14),[s*.5,-.32,1.18,0,s*14,0,[s,1,1]])),X(s=>_(Y([[-.2,-.2],[-.16,.22],[.05,.5],[.22,.1],[.18,-.2]],.14,.03),[s*.92,1.36,.06,-6,0,s*-16,[s,1,1]])),X(s=>_(Y([[-.2,-.75],[-.3,.3],[.25,.65],[.42,-.4]],.3,.08),[s*1.24,-.2,.3,0,s*62,0,[s,1,1]]))],stripe:[_(Y([[-.13,.34],[0,.2],[.13,.34],[.07,-.4],[-.07,-.4]],.1,.02),[0,1.02,.72,-22]),X(s=>[_(Y([[-.1,.3],[.12,.34],[.03,-.34]],.1,.02),[s*.36,1.06,.68,-22,0,s*-12]),e(s*1.2,.5,.35,s*-18,.36,s*76),e(s*1.24,.12,.3,s*-8,.4,s*80),e(s*1.05,1,.1,s*-40,.34,s*70)])],dark:[_(Y([[-.3,.16],[.3,.16],[.16,-.12],[0,-.22],[-.16,-.12]],.24,.06),[0,.1,1.52]),X(s=>_(Y([[-.44,-.02],[-.2,.26],[.46,.36],[.36,-.06],[0,-.2]],.14,.03),[s*.66,.5,.86,-8,s*16,0,[s,1,1]]))],glow:[X(s=>_(Y([[-.3,0],[-.12,.15],[.34,.25],[.24,-.02],[0,-.1]],.16,.03),[s*.67,.5,.9,-8,s*16,0,[s,1,1]]))],gold:[_(Y([[-.26,.2],[0,.5],[.26,.2],[0,-.4]],.18,.05),[0,1.2,.55,-28]),X(s=>_(Y([[-.55,0],[.1,.22],[.62,.42],[.2,.02]],.2,.05),[s*.62,.86,.86,-12,s*16,0,[s,1,1]]))],bone:[X(s=>_(Kt(.15,.82,6),[s*.44,-.98,1.36,184])),X(s=>[0,1].map(r=>_(Kt(.07,.24,5),[s*(.14+r*.13),-.76,1.42,180])))],chrome:[X(s=>[0,1,2].map(r=>_(at(.02,.85,{n:6}),[s*1.25,-.22-r*.14,1.2,0,s*-20,90+s*(12-r*12)])))]});t(n,"head",[],"chest",[0,.12,.85,4,0,0,1.04],[.1,.55]),t(ft({trim:[_(k(1.25,.36,1.15,{r:.13,tx:1.15}),[0,-.38,.5])],mouth:[_(k(.95,.1,.95,{r:.04}),[0,-.18,.55])],bone:[X(s=>_(Kt(.1,.42,6),[s*.42,0,.92])),[-1,0,1].map(s=>_(Kt(.05,.18,5),[s*.17,-.08,.98]))]}),"jaw",[],"chest",[0,-.72,1.05,22,0,0,1.04],[.1,.55]),t(ft({main:[_(k(1.7,1.75,1.7,{r:.3}),[0,.4,.2,35])],stripe:[X(s=>[0,1].map(r=>e(s*.88,.35+r*.5,0+r*.35,60,.5,90)))],gold:[_(Re(1.02,.11),[0,.5,.4,-55])]}),"neck",[],"chest",[0,0,-.3,0,0,0,.2],[.05,.4],{gone:1});for(let[s,r]of[[1,"L"],[-1,"R"]]){let a=s;t(ft({main:[Je(ge([[-2.7,-.35],[-2.75,.55],[-1.6,1],[1.3,1.15],[2.3,.75],[2.3,-.5],[1.2,-1],[-1.6,-.75]],1.3,.2),(c,h,u)=>[c*(c*s>0?1-.24*Math.abs(h):1),h,u])],stripe:[[-1.9,-1.15,-.4,.35,1.1].map((c,h)=>_(Y([[-.14,.62],[.2,.7],[.06,.1],[.02,-.5],[-.12,.1]],.14,.03),[s*.6,.18,c,0,90,0]))],trim:[_(ge([[-2.2,-.32],[1.9,-.42],[1.1,-.98],[-1.5,-.74]],1.1,.08),[0,-.06,0])],sub:[_(ge([[-2.4,.6],[-1.5,1.02],[1.2,1.17],[2,.85],[1.2,1.32],[-1.6,1.18]],.5,.06),[-s*.38,0,0])],glow:[_(k(.12,.12,1.3),[s*.72,.02,-.3])]}),"body",[s*.65,0,0],"sh"+r,[s*.45,.5,0,0,s*90,s*-6,.5],[.15,.6]),t(ft({sub:[_(Y([[-1,-.2],[-.8,.45],[.1,.62],[.95,.35],[1.15,-.25]],1.75,.13),[0,.15,0,0,0,0,[s,1,1]])],gold:[_(Y([[-.8,.5],[.1,.66],[1,.4],[1.35,.95],[.1,.86],[-.86,.66]],1.2,.06),[0,.14,0,0,0,0,[s,1,1]])],bone:[X(c=>_(Kt(.17,.85,6),[s*1.25,.5,c*.5,0,0,s*-58]))],glow:[X(c=>_(k(.55,.12,.1),[s*.1,.2,c*.9]))]}),null,null,"sh"+r,[s*.35,.72,0],[.6,.86]),t(ft({main:[_(Je(k(.95,1.9,1.15,{r:.3}),(c,h,u)=>[c,h,u*(1+h*.12)]),[s*.08,-.55,-.05,10])],stripe:[[0,1].map(c=>e(s*.6,-.2-c*.42,0,10,.4,90))]}),"f"+r,[],"el"+r,[s*.42,-.75,-.25,0,0,0,.62],[.1,.55]),t(ft({sub:[_(k(.6,1.5,.65,{tx:1.2,r:.12}),[0,-.62,.02,-8])],main:[_(Y([[-.32,.6],[.32,.6],[.28,-.6],[-.28,-.6]],.2,.07),[0,-.62,.36,-8])],dark:[_(at(.33,.85,{z:90}),[0,0,0])]}),"fk"+r,[],"el"+r,[s*.4,-1,-.4,0,0,0,.5],[.1,.5],{gone:1});let l=()=>ft({main:[_(k(1,.6,1.35,{r:.22,tz:.7,sz:-.12}),[0,-.32,.28])],trim:[[-1,0,1].map(c=>_(k(.32,.36,.4,{r:.12}),[c*.32,-.42,.85]))],bone:[[-1,0,1].map(c=>_(Kt(.09,.5,6),[c*.32,-.46,1.2,104]))]});t(l(),"fp"+r,[],"ha"+r,[s*.42,-.2,0,82,0,0,.62],[.1,.55]),t(ft({main:[_(Je(Vt(1,24),(c,h,u)=>[c*.6,h*1.15,u*.98]),[s*.02,-.45,.1,-20])],stripe:[[0,1,2].map(c=>_(Y([[-.1,.55],[.16,.5],[.05,-.5]],.12,.03),[s*.58,-.35-c*.06,-.4+c*.42,0,90,0]))],dark:[_(at(.35,.95,{z:90}),[0,-1.35,.45])]}),"th"+r,[],"kn"+r,[0,-1.1,.1,0,0,0,1.05],[.12,.58]),t(ft({sub:[_(k(.55,1.75,.62,{tx:1.25,r:.12}),[0,-.75,-.25,19])],main:[_(Y([[-.3,.7],[.3,.7],[.26,-.7],[-.26,-.7]],.2,.07),[0,-.68,.12,19])]}),"kn"+r,[],"kn"+r,[0,-.9,-.55,-18],[.12,.55]),t(l(),"an"+r,[],"an"+r,[0,.4,-.3,0,0,0,.6],[.1,.5],{gone:1})}[0,1,2].forEach(s=>{let r=[.3,.27,.24][s];t(ft({main:[_(at(r,1.35,{x:90,t:r*.94}),[0,0,-.62])],stripe:[_(at(r*1.08,.3,{x:90}),[0,0,-.5]),s===2&&_(Vt(.36),[0,0,-1.35])],gold:[s===2&&_(Re(.3,.06),[0,0,-1.05])]}),"t"+(s+1),[],"back",[(s-1)*.1,.95+s*0,-.5-s*0,0,0,0,.6],[.08+s*.05,.55],s<3?{gone:1}:{})});for(let s of[1,-1])[0,1,2].forEach(r=>t(ft({gold:[Y([[-.5,-.2],[-.35,.35],[.7,1.25-r*.2],[.35,-.2]],.16,.05)],stripe:[_(Y([[-.2,-.1],[-.1,.22],[.42,.75-r*.12],[.2,-.1]],.22,.03),[0,0,0])]}),"body",[s*.36,1.15,1.1-r*.95,0,90,0],"back",[s*(.7+r*.28),1.1-r*.75,-.15,0,s>0?0:180,-18-r*26,1.5],[.05+r*.04,.6]));return i}function Z1(){let i=[],t=(n,s,r,a,o,l={})=>i.push({o:n,a:s,j:r,p:a,t:o,...l}),e=ft({main:[k(3.5,2.7,1.9,{r:.18,tx:.94,tz:.9}),_(k(3.3,.42,1.7,{r:.14,tx:.9}),[0,1.5,-.12]),X(n=>_(Y([[-.35,-.6],[-.3,.35],[.35,.3],[.4,-.6]],.22,.06),[n*1.28,-.55,.96]))],glass:[X(n=>_(Y([[.06,-.42],[.06,.46],[1.38,.42],[1.5,-.3],[1.2,-.46]],.16,.05),[0,.62,.9,-3,0,0,[n,1,1]])),X(n=>_(Y([[-.6,-.4],[-.5,.4],[.45,.4],[.55,-.4]],.1,.03),[n*1.74,.55,.1,0,90,0]))],dark:[_(k(1.7,1.05,.2,{r:.06}),[0,-.62,.95]),_(k(3.2,.1,.24),[0,.12,.95])],chrome:[[0,1,2,3,4].map(n=>_(k(1.6,.09,.12,{r:.03}),[0,-.22-n*.2,1.06])),X(n=>_(k(.1,1.1,.16,{r:.03}),[n*.86,-.62,1.05])),X(n=>_(k(.12,.62,.35),[n*1.95,.6,.75])),X(n=>_(at(.09,.5,{x:90}),[n*.55,1.86,.2])),X(n=>_(at(.16,.3,{x:90,t:.09}),[n*.55,1.86,.55]))],lamp:[X(n=>_(Y([[-.3,-.16],[-.26,.18],[.34,.24],[.34,-.16]],.16,.04),[n*1.3,-.55,1.08,0,0,0,[n,1,1]]))],gold:[_(Y([[-1.85,.18],[1.85,.18],[1.6,-.3],[-1.6,-.3]],.42,.1),[0,-1.22,.98]),_(Y([[-.35,.2],[0,.42],[.35,.2],[.2,-.2],[0,-.36],[-.2,-.2]],.2,.06),[0,-.55,1.14])],trim:[_(k(3.52,.22,1.92,{r:.05}),[0,-.1,0]),X(n=>_(Y([[-.1,0],[.55,.28],[.7,.1],[.1,-.2]],.12,.03),[n*.7,1.55,.72,0,0,0,[n,1,1]]))],glow:[[-1,0,1].map(n=>_(k(.36,.13,.12),[n*.62,1.52,.76])),_(at(.13,.1,{x:90,n:6}),[0,-.52,1.26])]});t(e,[0,2.4,3],"chest",[0,-.02,.42,0,0,0,.96],[.12,.55]),t(ft({dark:[_(k(2.6,.55,8.2,{r:.1}),[0,0,-.6]),_(k(2.9,2.3,.7),[0,1.4,1.9])]}),[0,.95,0],"hip",[0,-1.5,0,0,0,0,.05],[0,.2],{flat:1,gone:1});for(let[n,s]of[[1,"L"],[-1,"R"]]){let r=(u,f)=>{let d=Bf(u,f);return d.rotation.y=n*90*ie,d},a=ft({main:[ge([[-1.15,.05],[-.95,.75],[-.4,1],[.5,1],[1,.7],[1.15,.05],[.85,.05],[.65,.55],[0,.72],[-.65,.55],[-.85,.05]],.62,.07)],gold:[_(k(.12,.12,1.2),[n*.3,.92,.02])],dark:[_(at(.7,.3,{z:90}),[-n*.2,-.05,0])]}),o=r(.8,.55);o.position.set(n*.05,-.1,0),a.add(o),t(a,[n*1.75,.9,2.95],"sh"+s,[n*.55,.12,0,0,0,n*-8,.9],[.2,.62],{wheel:o}),t(po(n,1.12),null,"sh"+s,[n*.32,.75,0],[.6,.85]),t(ft({chrome:[_(at(.2,3),[0,0,0]),_(at(.2,.5,{t:.24}),[0,1.6,-.08,-18]),_(Re(.24,.05).rotateX(Math.PI/2),[0,1.1,0])],dark:[_(at(.26,1.5),[0,-.35,0]),[0,1,2,3].map(u=>_(k(.56,.06,.56),[0,-.85+u*.32,0]))]}),[n*1.55,3.1,1.75],"back",[n*1.35,1,-.35,-10,0,n*-9,.95],[.05,.5]);let l=u=>ft({main:[k(1.68,2.9,2.62,{r:.12})],trim:[_(k(1.72,.34,2.64,{r:.05}),[0,.55,0]),_(k(1.72,.14,2.64,{r:.04}),[0,.18,0])],steel:[[-1,0,1].map(f=>_(k(.12,2.6,.14),[n*.85,0,f*1])),_(k(1.5,.12,2.4),[0,1.44,0])],gold:[_(k(1.74,.18,2.66,{r:.05}),[0,1.4,0]),_(k(1.74,.18,2.66,{r:.05}),[0,-1.38,0])],glow:[[-1,0,1].map(f=>_(k(.1,.1,.3),[n*.86,-1.2,f*.8])),u&&_(k(.9,.12,.1),[0,-1.1,-1.34])],sub:[_(Y([[-.75,-.55],[-.5,.1],[.75,.1],[.5,-.55]],.12,.03),[n*.86,-.42,0,0,90,0]),_(k(1.2,.1,1.8),[0,1.5,0])],tail:[u&&X(f=>_(k(.24,.5,.1),[f*.6,-.5,-1.34]))],chrome:[u&&[_(at(.04,2.5),[-n*.55,0,-1.38]),_(at(.04,2.5),[n*.1,0,-1.38])]]});t(l(0),[n*.87,2.78,.55],"el"+s,[n*.1,-.92,-.05,90,0,0,[.78,.5,.62]],[.12,.55]);let c=l(1),h=[-.72,.72].map(u=>{let f=r(.62,.5);return f.position.set(n*.72,-1.9,u),c.add(f),f});t(c,[n*.87,2.78,-2.1],"kn"+s,[n*0,-1.22,-.12,90,0,0,[.98,.62,.94]],[.08,.55],{wheels:h}),t(ft({main:[k(1.7,.14,4.4,{r:.05})],trim:[_(k(.4,.08,4.2,{r:.03}),[0,.1,0]),X(u=>_(k(.12,.08,4.2,{r:.03}),[u*.4,.1,0]))],gold:[X(u=>_(k(1.74,.2,.2),[0,.02,u*2.15]))],glow:[X(u=>_(k(.9,.08,.14),[0,.12,u*1.7]))]}),[n*.87,4.36,-.8],"back",[n*1.45,.55,-.55,78,n*22,n*26,.72],[.02,.5])}return t(ft({chrome:[X(n=>_(k(.14,.16,4.6,{r:.04}),[n*.42,0,0])),[...Array(9)].map((n,s)=>_(at(.05,.84,{z:90,n:10}),[0,0,-2.05+s*.51]))],gold:[_(at(.5,.24,{n:8}),[0,-.15,1.7]),_(k(1,.3,.4),[0,0,-2.3])]}),[0,4.62,-.7],"back",[0,.2,-.75,90,0,0,.7],[.04,.5]),i}var Gr=(i,t)=>new Mi(i.map(e=>new tt(...e)),22,t>0?0:Math.PI,Math.PI),$i=i=>new Mi(i.map(t=>new tt(...t)),44),J1=i=>_(Y([...i.map(([t,e])=>[t,e]),...[...i].reverse().map(([t,e])=>[-t,e])].map(([t,e])=>[t*.96,e]),.1,.02),[0,0,0,0,90,0]);function $1(){let i=[],t=(r,a,o,l,c,h={})=>i.push({o:r,a,j:o,p:l,t:c,...h}),e=[_(at(.92,.35,{x:90,n:36}),[0,.05,1.5])];t(ft({main:[$i([[1.62,-1.2],[1.72,-1.05],[1.74,1],[1.62,1.2]])],trim:[$i([[1.77,-1.12],[1.8,-1.02],[1.8,-.78],[1.76,-.72]]),$i([[1.76,.78],[1.8,.84],[1.8,1.04],[1.75,1.1]])],gold:[_(Re(.9,.13),[0,.05,1.66]),[...Array(8)].map((r,a)=>_(Vt(.085,10),[Math.cos(a*45*ie)*.9,.05+Math.sin(a*45*ie)*.9,1.78]))],sub:[e,X(r=>_(k(.5,1.3,.4,{r:.1}),[r*1.3,.05,1.02,0,r*50,0]))],glass:[_(Je(Vt(.78,28),(r,a,o)=>[r,a,o*.4]),[0,.05,1.66])],glow:[_(Y([...Array(10)].map((r,a)=>{let o=a%2?.17:.4,l=(a*36+90)*ie;return[o*Math.cos(l),o*Math.sin(l)]}),.1,.02),[0,.05,1.95]),X(r=>[0,1,2].map(a=>_(k(.3,.1,.1),[r*1.45,.4-a*.34,1.16,0,r*50,0])))],dark:[_(at(1.5,2.3),[0,0,0])]}),[0,5.75,0],"chest",[0,.05,.12,0,0,0,[1.12,1.02,.78]],[.1,.5]);let n=[[1.7,0],[1.62,.7],[1.36,1.5],[.92,2.35],[.45,3.05],[.02,3.55]],s=[[1.35,0],[1.62,.5],[1.72,1.4],[1.7,2.9]];for(let[r,a]of[[1,"L"],[-1,"R"]])t(ft({trim:[Gr(n,r)],main:[Gr([[1.72,-.02],[1.75,.02],[1.72,.42],[1.68,.46]],r)],gold:[Gr([[1.3,1.72],[1.31,1.74],[1.2,1.98],[1.17,1.98]],r),Gr([[.17,3.38],[.2,3.4],[.1,3.6],[0,3.72]],r)],steel:[J1(n)],glow:[_(k(.12,.9,.1),[-r*.06,.8,.9])]}),[0,6.98,0],"sh"+a,[r*.35,.35,0,0,0,r*-68,.62],[.15,.6]),t(po(r,.9),null,"sh"+a,[r*.05,.95,0],[.6,.85]),t(ft({main:[Gr(s,r)],trim:[Gr([[1.74,1.15],[1.76,1.2],[1.76,1.6],[1.74,1.65]],r)],sub:[Gr([[1.38,-.06],[1.42,0],[1.66,.45],[1.64,.5]],r),_(Y([[-.4,.7],[.4,.7],[.5,-.7],[0,-1],[-.5,-.7]],.2,.06),[r*1,1.75,1.38,0,r*36,0])],steel:[J1(s)],glow:[_(Y([[-.13,.4],[.13,.4],[.16,-.4],[0,-.55],[-.16,-.4]],.24,.03),[r*1.02,1.75,1.4,0,r*36,0])],gold:[_(Vt(.1,10),[r*1.6,2.4,.55]),_(Vt(.1,10),[r*1.6,2.4,-.55])]}),[0,1.62,0],"kn"+a,[-r*.62,-2.3,-.05,0,0,0,[.78,.78,.72]],[.1,.55]),t(ft({main:[$i([[.6,-1.5],[.66,-1.3],[.66,1],[.6,1.2]])],trim:[$i([[.62,1.15],[.55,1.6],[.36,2.05],[.02,2.4]]),$i([[.68,-.5],[.7,-.45],[.7,-.05],[.68,0]])],gold:[$i([[.68,.7],[.71,.74],[.71,.9],[.68,.94]])],steel:[$i([[.34,-1.5],[.5,-1.95],[.46,-1.95],[.3,-1.5]])],glow:[_(at(.32,.06),[0,-1.82,0]),_(k(.1,.9,.2),[r*.66,.2,0])],dark:[_(k(.7,.3,.4),[-r*.6,.5,0]),_(at(.5,.2),[0,-1.52,0])]}),[r*2.35,3.2,0],"el"+a,[r*.52,-1,-.15,0,0,0,.72],[.12,.55]),t(ft({sub:[Y([[0,1.7],[.5,1.5],[2.2,-.6],[2.3,-1.9],[1.7,-1.5],[0,-.7]],.3,.09)],trim:[_(Y([[.35,1.05],[1.75,-.65],[1.7,-1.15],[.35,-.45]],.38,.05),[0,0,0])],gold:[_(Y([[2.1,-.5],[2.42,-.6],[2.45,-2.2],[2.2,-1.95]],.4,.06),[0,0,0])],glow:[_(k(1.3,.09,.42),[1,.05,0,0,0,-50])]}),[r*1.55,2.4,-.5,0,r>0?0:180,0],"back",[r*.75,.9,-.35,0,r>0?-22:202,34,1.02],[.05,.52]),t(ft({steel:[$i([[.42,0],[.5,-.2],[.78,-.95],[.72,-.95],[.4,-.1]])],dark:[_(at(.55,.35),[0,.1,0])],glow:[_(at(.55,.05),[0,-.72,0])],gold:[$i([[.77,-.88],[.81,-.86],[.81,-.98],[.77,-1]])]}),[r*.72,1.5,0],"back",[r*.72,-.35,-.75,16,0,0,.95],[.05,.5]);return t(ft({sub:[_(Y([[0,1.6],[.5,1.4],[1.7,-.6],[1.75,-1.7],[0,-.7]],.26,.08),[0,0,0,0,-90,0])],trim:[_(Y([[.3,.9],[1.35,-.65],[1.35,-1.1],[.3,-.45]],.34,.05),[0,0,0,0,-90,0])]}),[0,2.4,1.55],"waist",[0,-.3,.4,0,0,0,.05],[.05,.35],{gone:1}),i}var K1={car:[H1],dino:[X1,W1],tiger:[Y1,q1],truck:[Z1],rocket:[$1]},Eb={car:1.3,dino:4,tiger:3.5,truck:2.2,rocket:5};var Q1=i=>{let[t=0,e=0,n=0,s=0,r=0,a=0,o=1]=i;return new te().compose(new C(t,e,n),new Ge().setFromEuler(new hn(s*ie,r*ie,a*ie)),Array.isArray(o)?new C(...o):new C(o,o,o))};function nx(i){let t=new Mn,e=kf(),n=uo(Vc[i][0]);fo(n),t.add(e.root);let s=K1[i][1]?.()||{root:new Me};t.add(s.root);let r=[...K1[i][0](),...Gf(i)];for(let a of r)a.lb=Q1(a.p),a.aj=a.aj||"root",a.la=Q1(a.a||[0,Eb[i],0,90,0,0,.02]),a.hide=!a.a,a.o.matrixAutoUpdate=!1,t.add(a.o);return{g:t,J:e,A:s,L:r,mt:n,kind:i}}var Hc=new C,j1=new C,cm=new Ge,tx=new Ge,hm=new C,ex=new C,um=new te,Rb=new te,fm=new te,dm=i=>i<0?0:i>1?1:i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2;function ix(i,t){i.g.updateMatrixWorld(!0),fm.copy(i.g.matrixWorld).invert();for(let e of i.L){let n=dm((t-e.t[0])/(e.t[1]-e.t[0]));um.multiplyMatrices(fm,i.J[e.j].matrixWorld).multiply(e.lb),um.decompose(j1,tx,ex),n>=1?e.o.matrix.copy(um):(Rb.multiplyMatrices(fm,i.A[e.aj].matrixWorld).multiply(e.la).decompose(Hc,cm,hm),Hc.lerp(j1,n),e.flat||(Hc.y+=Math.sin(n*Math.PI)*.9),Hc.z+=Math.sin(n*Math.PI)*(e.hide?.3:0),cm.slerp(tx,n),hm.lerp(ex,n),e.o.matrix.compose(Hc,cm,hm)),e.o.visible=!(e.hide&&n<=0)&&!(e.gone&&n>=1),e.o.matrixWorldNeedsUpdate=!0}}var sx={stand:{shL:[0,0,14],shR:[0,0,-14],elL:[-16,0,-6],elR:[-16,0,6],thL:[-3,0,9],thR:[-3,0,-9],knL:[5,0,-3],knR:[5,0,3],anL:[-2,0,-6],anR:[-2,0,6],head:[2,0,0]},hero:{hip:[0,-8,0],chest:[0,14,0],head:[0,-10,0],shL:[-28,0,30],shR:[14,0,-26],elL:[-62,0,-10],elR:[-34,0,8],thL:[-12,0,13],thR:[6,-10,-14],knL:[14,0,-4],knR:[10,0,4],anL:[-2,0,-9],anR:[-14,0,10]}};function Vf(i,t,e=1){for(let n in i.J){if(n==="root")continue;let s=t[n]||[0,0,0];i.J[n].rotation.set(s[0]*ie*e,s[1]*ie*e,s[2]*ie*e)}}function rx(i,t,e,n){let s=new zc({canvas:i,antialias:!0,alpha:!0});s.setPixelRatio(n),s.setSize(t,e,!1),s.toneMapping=$a,s.toneMappingExposure=1.2,s.shadowMap.enabled=!0,s.shadowMap.type=zs;let r=new Cs,a=new Cs;a.background=new St("#0b1230");let o=(d,p,v,m,g,y,T)=>{let b=new Si(v,m,1,4),S=[];for(let x=0;x<5;x++)for(let w=0;w<2;w++){let I=[1,.8,.5,.22,.06][x];S.push(I,I,I)}b.setAttribute("color",new Dt(S,3));let M=new Ae(b,new gn({color:new St(d).multiplyScalar(p*1.5),side:2,vertexColors:!0}));M.position.set(g,y,T),M.lookAt(0,0,0),a.add(M)};o("#ffffff",7,9,5,0,12,3),o("#ffffff",5,3,12,-11,3,6),o("#bcd4ff",4,2.5,12,11,3,5),o("#5b8cff",4,8,6,8,2,-11),o("#ff7ad0",2.5,6,5,-9,1,-10),o("#8fa4d8",.7,26,26,0,-9,0),o("#ffffff",2,10,1,0,2,13);let l=()=>{r.environment=new kr(s).fromScene(a,.02).texture};l();let c=new fs("#fff4e2",2.6);c.position.set(-5,13,9),c.castShadow=!0,c.shadow.mapSize.set(2048,2048),Object.assign(c.shadow.camera,{left:-9,right:9,top:12,bottom:-5,near:1,far:40}),c.shadow.bias=-6e-4,c.shadow.normalBias=.03,r.add(c);let h=new fs("#6aa0ff",3);h.position.set(7,7,-9),r.add(h);let u=new fs("#ff6ac8",1.6);u.position.set(-9,4,-7),r.add(u);let f=new rn(30,t/e,.1,200);return{R:s,S:r,C:f,L:c,env:l}}var Wc=[0,-.42,.05,90],Xc=[-1.25,-.95,.25,0,-68,0],pm=[1,-1],Xs=(i,t,e)=>[...Array(i*2)].map((n,s)=>{let r=s%2?e:t,a=(s*180/i+90)*ie;return[r*Math.cos(a),r*Math.sin(a)]}),mm=(i,t,e=0)=>[...Array(i)].map((n,s)=>[t*Math.cos((s*360/i+e)*ie),t*Math.sin((s*360/i+e)*ie)]);var Hf=(i,t)=>_(i,[0,0,0,0,0,0,[t,1,1]]),qc=(i,t,e=.2,n=.12)=>X(s=>_(Vt(n,12),[s*e,i,t,0,0,0,[1,1.25,.6]])),Cb={car:1.38,dino:1.62,tiger:1.3,truck:1.5,rocket:1.72},Vr=(i,t)=>[["head","hat",ft(i),t]],ax=i=>[0,Cb[i],i==="rocket"?-.1:-.08],ox={jet:{slot:"wing",make:()=>[1,-1].map(i=>["back",[i*.55,.55,-.35,0,i*26,i*8],ft({sub:[_(Y([[0,-.6],[0,.75],[1.3,1.35],[4.6,2.9],[4.9,2.5],[3,.2],[1.5,-.7]],.24,.07),[0,0,0,0,0,0,[i,1,1]])],trim:[_(Y([[.5,.1],[.9,.75],[4,2.25],[2.9,.7],[1.4,-.2]],.34,.05),[0,0,0,0,0,0,[i,1,1]])],main:[_(Y([[3.7,2.2],[4.5,3.3],[5,3.3],[4.7,2.1]],.4,.06),[0,0,0,0,0,0,[i,1,1]])],gold:[_(Y([[0,.7],[1.3,1.38],[4.6,2.95],[4.6,2.75],[1.35,1.15],[0,.5]],.36,.05),[0,0,0,0,0,0,[i,1,1]])],steel:[_(at(.42,1.7,{t:.34}),[i*1.2,-.35,-.45,14,0,i*-20])],dark:[_(at(.46,.5,{t:.4}),[i*1,-1.2,-.66,14,0,i*-20])],glow:[_(at(.32,.2),[i*.93,-1.48,-.72,14,0,i*-20]),_(k(1.5,.08,.4),[i*2.6,.95,.02,0,0,i*28])]})])},fire:{slot:"wing",own:{main:"#ff3b0a",sub:"#7a0a10",trim:"#ffb000",gold:"#ffd35a",glow:"#ff8a00"},make:()=>[1,-1].map(i=>["back",[i*.5,.5,-.4,0,i*24,0],ft({main:[[0,1,2,3,4].map(t=>_(Y([[0,-.24],[.6,.34],[2.4,.5],[4.5-t*.42,.05],[2.4,-.4],[.7,-.38]],.18,.05),[0,0,-t*.09,0,0,i*(62-t*27),[i,1,1]]))],trim:[[0,1,2,3,4].map(t=>_(Y([[.7,-.1],[1,.18],[2.4,.26],[3.7-t*.38,.04],[2.4,-.2]],.28,.04),[0,0,-t*.09,0,0,i*(62-t*27),[i,1,1]]))],gold:[_(Y([[-.2,-.8],[-.2,.8],[.5,1],[1,.2],[.6,-.9]],.5,.1),[0,0,.05,0,0,0,[i,1,1]])],glow:[_(at(.28,.2,{x:90,n:6}),[i*.35,.05,.32]),[0,1,2,3,4].map(t=>_(k(1.5,.07,.34),[0,0,0]).translate(2.2,.02,0).rotateZ((62-t*27)*ie).scale(i,1,1).translate(0,0,-t*.09)).map(t=>i<0?_(t,[0,0,0]):t)]})])},drag:{slot:"wing",own:{main:"#6a1fd0",sub:"#1a1030",trim:"#d93cff",gold:"#c9b6ff",glow:"#e23cff"},make:()=>[1,-1].map(i=>["back",[i*.5,.6,-.4,0,i*28,0],ft({main:[_(Y([[0,-.4],[.9,1.6],[2.3,3.4],[4.9,3.1],[4,2.1],[4.4,.7],[3.1,.6],[2.9,-.9],[1.8,-.2],[1,-1.5]],.12,.04),[0,0,-.1,0,0,0,[i,1,1]])],sub:[[[0,0,2.3,3.5],[2.3,3.5,5,3.1],[2.3,3.4,4.5,.65],[2.3,3.4,2.95,-1],[0,0,1,-1.6]].map(([t,e,n,s])=>{let r=Math.hypot(n-t,s-e);return _(k(.26,r,.3,{tx:.5,tz:.6}).translate(0,r/2,0),[i*t,e,0,0,0,-i*Math.atan2(n-t,s-e)/ie])})],gold:[_(Kt(.2,.95,5),[i*2.25,4,0,0,0,i*-6]),_(Kt(.16,.7,5),[i*5.2,3.05,0,0,0,i*-96])],glow:[_(Vt(.2),[i*2.3,3.4,.12]),_(Vt(.22),[i*.1,.1,.2])],trim:[_(Y([[.5,.1],[1.1,1.4],[2.2,2.7],[2,.6],[1.2,-.4]],.18,.04),[0,0,-.08,0,0,0,[i,1,1]])]})])},sword:{slot:"arm",own:{glow:"#19a8ff"},make:()=>[["haL",[0,-.42,.05,90],ft({chrome:[_(Y([[-.36,0],[-.44,4.6],[0,5.7],[.44,4.6],[.36,0]],.2,.08),[0,.85,0,0,90,0])],glow:[_(Y([[-.13,0],[-.16,4.3],[0,4.9],[.16,4.3],[.13,0]],.28,.03),[0,1,0,0,90,0])],gold:[_(Y([[-1.15,.45],[-.4,.05],[.4,.05],[1.15,.45],[.85,-.2],[.3,-.4],[-.3,-.4],[-.85,-.2]],.42,.09),[0,.85,0,0,90,0]),_(Kt(.24,.5,6),[0,-1.2,0,180])],dark:[_(at(.17,1.7),[0,-.1,0])],main:[_(at(.24,.5,{z:90,n:6}),[0,.85,0])]})]]},axe:{slot:"arm",own:{main:"#ff7a00",sub:"#2a2f3f",glow:"#ff5a00"},make:()=>[["haL",[0,-.42,.05,90],ft({chrome:[X(i=>_(Y([[.25,.7],[1.3,1.5],[1.85,.6],[1.85,-.6],[1.3,-1.5],[.25,-.7]],.22,.1),[0,3.7,0,0,90,0,[i,1,1]]))],main:[X(i=>_(Y([[.1,.55],[1,.95],[1.25,.4],[1.25,-.4],[1,-.95],[.1,-.55]],.4,.08),[0,3.7,0,0,90,0,[i,1,1]]))],steel:[_(at(.17,6),[0,1.4,0])],gold:[_(at(.4,1.5,{n:8}),[0,3.7,0]),_(Kt(.3,1.1,6),[0,5,0]),_(Vt(.28),[0,-1.6,0])],glow:[X(i=>_(k(.46,.9,.14),[0,3.7,i*.75])),_(at(.42,.12,{n:8}),[0,3.7,0])],dark:[_(at(.22,1.3),[0,0,0])]})]]},gun:{slot:"arm",own:{main:"#2f3a55",glow:"#19ffb0"},make:()=>[1,-1].map(i=>["back",[i*1.35,1.95,.35,-4,i*-3,0],ft({main:[_(k(.95,1,2,{r:.12,tx:.8}),[0,0,-.3])],steel:[_(at(.32,2.9,{x:90}),[0,.08,1.7]),_(at(.22,1.2),[0,-.9,-.5])],dark:[_(at(.44,.7,{x:90,n:8}),[0,.08,3.1]),_(at(.4,.3,{x:90}),[0,.08,.9])],gold:[_(Re(.44,.07),[0,.08,3.46]),_(Re(.44,.06),[0,.08,2.75])],glow:[_(at(.27,.1,{x:90}),[0,.08,3.46]),X(t=>_(k(.08,.14,1.3),[t*.46,.05,-.3]))]})])},angel:{slot:"wing",own:{main:"#ffffff",sub:"#dfe9ff",trim:"#f4f7ff",glow:"#ffd64a"},make:()=>pm.map(i=>["back",[i*.45,.5,-.4,0,i*24,0],ft({main:[[0,1,2,3,4,5].map(t=>_(Y([[0,-.2],[.5,.32],[2.2,.42],[4.4-t*.42,.12],[4.5-t*.42,-.08],[2.2,-.36],[.5,-.34]],.16,.07),[0,.35-t*.2,-t*.07,0,0,i*(58-t*19),[i,1,1]]))],sub:[[0,1,2,3,4].map(t=>_(Y([[0,-.2],[.4,.3],[1.5,.34],[2.5-t*.25,0],[1.5,-.3],[.4,-.3]],.2,.07),[0,.3-t*.2,.12,0,0,i*(52-t*20),[i,1,1]]))],gold:[_(Vt(.42),[i*.1,.1,.1]),_(Re(.5,.08),[i*.1,.1,.2])],glow:[_(Vt(.2),[i*.1,.1,.48])]})])},fly:{slot:"wing",own:{main:"#ff4fb0",sub:"#5a20c0",trim:"#48e0ff",gold:"#ffe27a",glow:"#ffe14a"},make:()=>pm.map(i=>["back",[i*.4,.3,-.4,0,i*24,0],ft({sub:[Hf(Y([[0,0],[.5,1.9],[2,3.3],[3.9,3.1],[4.3,1.7],[3.2,.4],[0,-.1]],.14,.05),i),Hf(Y([[0,0],[2.7,-.1],[3.3,-1.2],[2.5,-2.6],[1.2,-2.3],[.3,-1]],.14,.05),i)],main:[Hf(Y([[.4,.35],[.8,1.75],[2.1,2.95],[3.6,2.75],[3.9,1.75],[3,.7]],.2,.05),i),Hf(Y([[.4,-.3],[2.5,-.35],[2.9,-1.2],[2.3,-2.2],[1.3,-1.95],[.55,-1]],.2,.05),i)],trim:[_(at(.62,.26,{x:90}),[i*2.5,1.9,0]),_(at(.42,.26,{x:90}),[i*1.75,-1.2,0]),_(at(.26,.26,{x:90}),[i*3.4,2.4,0])],glow:[_(at(.32,.3,{x:90}),[i*2.5,1.9,0]),_(at(.2,.3,{x:90}),[i*1.75,-1.2,0])]})])},ice:{slot:"wing",own:{main:"#9be8ff",sub:"#2a86d8",trim:"#f0fcff",glow:"#1ab8ff"},make:()=>pm.map(i=>["back",[i*.5,.5,-.4,0,i*24,0],ft({main:[[[70,4.2],[45,3.2],[22,4.4],[-4,3],[-28,3.3]].map(([t,e],n)=>_(Kt(.38,e,5).translate(0,e/2,0),[0,0,-n*.05,0,0,i*(t-90),[1,1,.55]]))],trim:[[[58,2.6],[34,2.2],[9,2.5],[-16,1.9]].map(([t,e])=>_(Kt(.26,e,4).translate(0,e/2,0),[0,0,.16,0,0,i*(t-90)]))],sub:[_(Vt(.6,8),[0,0,.05])],glow:[_(Vt(.32,8),[0,0,.5])]})])},pack:{slot:"wing",own:{main:"#ffc21a",sub:"#22293a",trim:"#ff4a1a",glow:"#ff7a10"},make:()=>[["back",[0,.3,-.75],ft({sub:[k(1.6,2.2,.8,{r:.2})],main:[X(i=>[_(at(.62,2.6),[i*1.25,.2,-.1]),_(Vt(.62),[i*1.25,1.5,-.1])])],trim:[X(i=>[_(Kt(.45,1,20),[i*1.25,2.35,-.1]),_(Y([[0,.8],[1.1,-.5],[1.1,-1.3],[0,-.7]],.16,.05),[i*1.8,-.3,-.1,0,0,0,[i,1,1]])])],steel:[X(i=>_(at(.62,.6,{t:.4}),[i*1.25,-1.4,-.1]))],glow:[X(i=>_(Kt(.42,1.5,16),[i*1.25,-2.4,-.1,180])),_(at(.3,.2,{x:90}),[0,.3,-.42])]})]]},heli:{slot:"wing",own:{main:"#20c060",sub:"#1c2433",trim:"#ffe04a",glow:"#ffb300"},make:()=>[["back",[0,.6,-.8],ft({sub:[k(1.4,1.7,.8,{r:.2})],steel:[_(at(.17,4.2),[0,2.4,-.1])],main:[X(i=>_(k(.5,1.5,.6,{r:.15}),[i*.9,0,0]))],glow:[_(at(.28,.2,{x:90}),[0,.1,-.42])]})],["back",[0,5.1,-.9],ft({main:[[0,1,2,3].map(i=>_(k(4.6,.1,.55,{r:.04}).translate(2.5,0,0),[0,0,0,0,i*90,0]))],trim:[[0,1,2,3].map(i=>_(k(.7,.13,.58,{r:.04}).translate(4.5,0,0),[0,0,0,0,i*90,0]))],gold:[_(Vt(.38),[0,.05,0])]}),[0,9,0]]]},hammer:{slot:"arm",own:{main:"#3a4358",glow:"#18b0ff"},make:()=>[["haL",Wc,ft({main:[_(k(2.9,1.6,1.6,{r:.18}),[0,3.9,0,0,90,0])],gold:[X(i=>_(k(.3,1.75,1.75,{r:.1}),[0,3.9,i*1.15,0,90,0])),_(Vt(.3),[0,-1.4,0])],glow:[X(i=>_(Y([[-.1,.55],[.35,.55],[.08,.08],[.35,.08],[-.25,-.6],[-.03,-.1],[-.3,-.1]],.1,.02),[i*.82,3.9,0,0,90,0])),_(at(.24,.2),[0,2.9,0])],steel:[_(at(.18,4.6),[0,.9,0])],dark:[_(at(.24,1.4),[0,0,0])]})]]},trident:{slot:"arm",own:{main:"#0aa0b8",gold:"#ffd35a",glow:"#20ffd0"},make:()=>[["haL",Wc,ft({gold:[_(at(.15,7),[0,1.4,0]),_(Y([[-1.2,1],[-1,-.2],[-.4,-.7],[.4,-.7],[1,-.2],[1.2,1],[.85,.9],[.7,.1],[.25,-.25],[-.25,-.25],[-.7,.1],[-.85,.9]],.26,.07),[0,5.2,0,0,90,0])],chrome:[[-1.02,0,1.02].map(i=>_(Kt(.26,1.5,4),[0,i?6.6:6.9,i])),_(at(.12,1.6),[0,5.8,0])],glow:[_(Vt(.3),[0,4.75,0])],main:[_(at(.26,.5,{n:8}),[0,4.2,0]),_(at(.22,1.3),[0,0,0])]})]]},drill:{slot:"arm",own:{main:"#ff8a10",glow:"#ffd21a"},make:()=>[["haL",[0,-.45,.75,90],ft({main:[_(at(.95,1.2,{n:8}),[0,.1,0])],dark:[_(at(.7,.5),[0,-.6,0])],glow:[X(i=>_(k(.16,.7,.3),[i*.88,.1,0]))]})],["haL",[0,-.45,1.5,90],ft({chrome:[_(Kt(1.1,3.4,24),[0,1.7,0])],gold:[[...Array(26)].map((i,t)=>{let e=1.14*(1-t/27);return _(Vt(.16*(1-t/34),8),[Math.cos(t*.9)*e,t*.125,Math.sin(t*.9)*e])})]}),[0,0,14]]]},pencil:{slot:"arm",own:{main:"#ffc81a",sub:"#ff6f9a",trim:"#ffe2b8",glow:"#0a8cff"},make:()=>[["haL",Wc,ft({main:[_(at(.52,5.4,{n:6}),[0,1.6,0])],trim:[_(Kt(.5,1.3,6),[0,4.95,0])],stripe:[_(Kt(.2,.52,6),[0,5.4,0])],chrome:[_(at(.56,.5),[0,-1.3,0])],sub:[_(at(.52,.7),[0,-1.85,0])]})]]},pop:{slot:"arm",own:{main:"#ff3f8f",trim:"#ffffff",glow:"#ffd21a"},make:()=>[["haL",Wc,ft({trim:[_(at(.17,5),[0,1.1,0]),[0,1,2,3,4,5].map(i=>_(Y([[0,0],[1.5*Math.cos(16*ie),1.5*Math.sin(16*ie)],[1.55,0],[1.5*Math.cos(-16*ie),-1.5*Math.sin(16*ie)]],.72,.05),[0,4.6,0,0,90,0]).translate(0,-4.6,0).rotateX(i*60*ie).translate(0,4.6,0))],main:[_(at(1.6,.6,{z:90,n:40}),[0,4.6,0])]})]]},fish:{slot:"arm",own:{main:"#1f7fd8",trim:"#e6f4ff",gold:"#ffc21a",glow:"#ffd21a"},make:()=>[["haL",Wc,ft({main:[_(Je(Vt(1,26),(i,t,e)=>[i*.42,t*2.3,e*.85]),[0,3.2,0]),_(Y([[0,0],[1,-1.1],[.3,-.8],[0,-.95],[-.3,-.8],[-1,-1.1]],.2,.06),[0,1.2,0,0,90,0])],trim:[_(Je(Vt(1,20),(i,t,e)=>[i*.44,t*2.05,e*.55]),[0,3.2,.26])],gold:[_(Y([[-.5,-.6],[0,.7],[.3,-.5]],.12,.04),[0,3.3,-.95,0,90,0]),_(at(.17,1.7),[0,.1,0])],stripe:[X(i=>_(Vt(.14,10),[i*.32,4.55,.12]))]})]]},minigun:{slot:"arm",own:{main:"#ff4a1a",sub:"#1a6fe0",trim:"#ffe04a",glow:"#19c8ff"},make:()=>[["haL",[0,-.45,.6],ft({main:[k(1.2,1.2,1.9,{r:.2})],sub:[_(at(.6,1.5,{x:90}),[0,1,-.2])],glow:[_(at(.42,1.52,{x:90}),[0,1.02,-.2])],trim:[X(i=>_(Y([[-.7,-.3],[-.5,.3],[.8,.3],[.6,-.3]],.1,.03),[i*.62,0,0,0,90,0]))]})],["haL",[0,-.45,2.6],ft({steel:[[0,1,2,3,4,5].map(i=>_(at(.15,2.4,{x:90}),[Math.cos(i*60*ie)*.42,Math.sin(i*60*ie)*.42,0]))],gold:[_(at(.66,.24,{x:90}),[0,0,.7]),_(at(.66,.24,{x:90}),[0,0,-.6])]}),[0,0,10]]]},hex:{slot:"off",own:{glow:"#19a8ff"},make:()=>[["elR",Xc,ft({gold:[Y(mm(6,2,90),.3,.1)],main:[_(Y(mm(6,1.72,90),.42,.08),[0,0,.04])],sub:[_(Y(mm(6,1.25,90),.5,.08),[0,0,.08])],glow:[_(Y([[-.15,.9],[.5,.9],[.12,.15],[.55,.15],[-.4,-1],[-.06,-.15],[-.5,-.15]],.2,.04),[0,0,.34])]})]]},starsh:{slot:"off",own:{main:"#6a1fd8",trim:"#ffc81a",sub:"#141a4a",glow:"#5ae6ff"},make:()=>[["elR",Xc,ft({main:[Y(Xs(10,2.15,1.75),.26,.08)],trim:[_(at(1.62,.36,{x:90,n:48}),[0,0,0])],sub:[_(at(1.18,.46,{x:90,n:48}),[0,0,0])],glow:[_(Y(Xs(5,.95,.4),.14,.03),[0,0,.26])]})]]},lionsh:{slot:"off",own:{main:"#ffb01a",sub:"#a8480a",trim:"#fff0d0",glow:"#ff3a10"},make:()=>[["elR",Xc,ft({sub:[Y(Xs(12,2.1,1.65),.3,.08)],main:[_(Je(Vt(1.35,26),(i,t,e)=>[i,t,e*.42]),[0,0,.12]),X(i=>_(Vt(.36),[i*.98,1.02,.2]))],trim:[X(i=>_(Vt(.42),[i*.34,-.42,.62])),_(Vt(.3),[0,-.82,.5])],stripe:[_(Y([[-.26,.14],[.26,.14],[0,-.2]],.16,.05),[0,-.05,.95])],glow:[X(i=>_(Y([[-.26,-.02],[.24,.16],[.2,-.12]],.14,.03),[i*.52,.36,.62,0,i*18,0,[i,1,1]]))],bone:[X(i=>_(Kt(.1,.42,6),[i*.3,-.92,.66,180]))]})]]},bubble:{slot:"off",own:{main:"#ff3040",sub:"#2a7bff",trim:"#ffe04a",glow:"#30ff90"},make:()=>[["elR",Xc,ft({main:[_(Re(1.95,.17),[0,0,0])],trim:[_(Re(1.62,.17),[0,0,.08])],glow:[_(Re(1.29,.15),[0,0,.16])],sub:[_(Re(.97,.17),[0,0,.24])],chrome:[_(at(1.9,.1,{x:90,n:40}),[0,0,-.08]),_(Je(Vt(.8,22),(i,t,e)=>[i,t,e*.4]),[0,0,.18])]})]]},saw:{slot:"off",own:{main:"#ff5a10",glow:"#ffb000"},make:()=>[["elR",Xc,ft({main:[_(k(.8,2.3,.5,{r:.15}),[0,0,-.1])],dark:[_(at(.5,.7,{x:90}),[0,0,.1])]})],["elR",[-1.68,-.95,.43,0,-68,0],ft({chrome:[Y(Xs(16,1.95,1.5),.16,.04)],main:[_(Re(1.1,.12),[0,0,.04])],gold:[_(at(.4,.4,{x:90,n:6}),[0,0,.06])]}),[0,0,-11]]]},crown:{slot:"head",own:{gold:"#ffc21a",main:"#e01428",glow:"#19d0ff"},make:()=>Vr({gold:[_(at(.8,.3,{n:36}),[0,0,0]),[...Array(8)].map((i,t)=>_(Kt(.26,.85,4),[Math.sin(t*45*ie)*.72,.5,Math.cos(t*45*ie)*.72,0,t*45,0,[1,1,.5]])),[...Array(8)].map((i,t)=>_(Vt(.1,10),[Math.sin(t*45*ie)*.72,.95,Math.cos(t*45*ie)*.72]))],main:[_(Je(Vt(.7),(i,t,e)=>[i,t*.7,e]),[0,.12,0])],glow:[_(Vt(.16,8),[0,.02,.8]),X(i=>_(Vt(.12,8),[i*.6,.02,.54]))]})},wizard:{slot:"head",own:{main:"#4a1fc0",gold:"#ffd35a",glow:"#ffe14a"},make:()=>Vr({main:[_(at(1.35,.14,{n:36}),[0,-.05,0]),_(Je(Kt(.85,2.4,30),(i,t,e)=>[i+Math.max(0,t)*.35,t,e-Math.max(0,t)*.2]),[0,1.1,0])],gold:[_(at(.88,.28,{t:.82}),[0,.14,0])],glow:[_(Y(Xs(5,.32,.14),.1,.02),[0,.95,.62,-20]),_(Y(Xs(5,.2,.09),.1,.02),[.38,.55,.68,-15,28,0]),_(Y(Xs(5,.18,.08),.1,.02),[-.4,.6,.66,-15,-30,0])]})},horns:{slot:"head",own:{gold:"#ffb01a"},make:()=>Vr({bone:[X(i=>[0,1,2,3,4,5].map(t=>_(at(.3-t*.045,.5,{t:.27-t*.045}),[i*(.75+[0,.4,.74,.95,1,.92][t]),-.15+[0,.06,.26,.6,1,1.38][t],0,0,0,i*[-84,-70,-48,-22,2,16][t]])))],gold:[X(i=>_(at(.36,.24,{z:90}),[i*.68,-.15,0]))]})},uni:{slot:"head",own:{main:"#ff8ad0",trim:"#ffffff",sub:"#8a5aff",gold:"#ffe08a",glow:"#ff5ad0"},make:()=>Vr({gold:[_(Kt(.32,2.1,20),[0,.85,.45,18]),[...Array(9)].map((i,t)=>_(Re(.3-t*.03,.045).rotateX(Math.PI/2),[0,.1+t*.2,.21+t*.065,18]))],main:[_(Vt(.4),[0,.1,-.4]),_(Vt(.36),[0,-.1,-.8])],sub:[_(Vt(.38),[.28,0,-.6]),_(Vt(.34),[-.1,-.4,-1])],trim:[_(Vt(.36),[-.3,.02,-.55])]})},phone:{slot:"head",own:{main:"#ff2f6a",sub:"#1c2433",glow:"#19e0ff"},make:()=>Vr({sub:[[...Array(15)].map((i,t)=>{let e=t*180/14*ie;return _(k(.26,.16,.3),[Math.cos(e)*1.02,-.7+Math.sin(e)*1.05,0,0,0,t*180/14+90])})],main:[X(i=>_(at(.5,.42,{z:90,n:28}),[i*1.05,-.8,.02]))],glow:[X(i=>_(Re(.33,.07,{y:90}),[i*1.28,-.8,.02]))],chrome:[X(i=>_(at(.2,.46,{z:90}),[i*1.06,-.8,.02]))]})},pirate:{slot:"head",own:{main:"#1a1d28",gold:"#ffc21a",trim:"#ffffff"},make:()=>Vr({main:[_(Y([[-1.6,.1],[-1,.9],[0,1.35],[1,.9],[1.6,.1],[.8,-.1],[-.8,-.1]],.3,.1),[0,0,.42,-8]),_(Y([[-1.4,.1],[-.9,.7],[0,1],[.9,.7],[1.4,.1],[.8,-.1],[-.8,-.1]],.3,.1),[0,0,-.45,10]),_(k(1.7,.6,1,{r:.2}),[0,.15,0])],gold:[_(Y([[-1.6,.1],[-1,.9],[0,1.35],[1,.9],[1.6,.1],[1.5,-.02],[.95,.74],[0,1.18],[-.95,.74],[-1.5,-.02]],.36,.04),[0,0,.42,-8])],trim:[_(Vt(.3),[0,.62,.56,0,0,0,[1,.95,.5]]),_(k(.3,.2,.16),[0,.32,.62]),X(i=>_(at(.06,1,{n:10}),[0,.3,.6,-8,0,i*62]))],stripe:[X(i=>_(Vt(.08,8),[i*.11,.62,.72]))]})},prop:{slot:"head",own:{main:"#e01428",sub:"#1a6fe0",trim:"#ffd21a"},make:()=>[...Vr({main:[_(Je(Vt(.85,28),(i,t,e)=>[i,Math.max(0,t)*.95,e]),[0,-.08,0])],sub:[X(i=>_(Je(Vt(.87,28),(t,e,n)=>[t*.42,Math.max(0,e)*.95,n]),[i*0,-.08,0])),_(k(1,.1,.9,{r:.04}),[0,-.04,.95,8])],chrome:[_(at(.06,.5),[0,.92,0])]}),["head","hat",ft({trim:[X(i=>_(Y([[0,-.05],[.5,.18],[1.15,.14],[1.15,-.14],[.5,-.18]],.08,.02),[0,1.18,0,-90,0,0,[i,1,1]]))],gold:[_(Vt(.14),[0,1.2,0])]}),[0,12,0]]]},halo:{slot:"head",own:{gold:"#ffe27a",glow:"#ffd020"},make:()=>[["head","hat",ft({glow:[_(Re(.95,.13).rotateX(Math.PI/2),[0,1,0,8])]}),[0,1.5,0]]]},shades:{slot:"head",own:{main:"#12141c",glow:"#ff2fa8"},make:()=>[["head",[0,.68,1.08],ft({glass:[X(i=>_(Y([[.06,-.28],[.04,.2],[.72,.26],[.8,-.05],[.6,-.32]],.14,.05),[0,0,.12,0,i*8,0,[i,1,1]]))],gold:[_(k(1.65,.11,.2),[0,.24,.12]),X(i=>_(k(.09,.12,1.1),[i*.84,.2,-.4]))],trim:[X(i=>_(Y([[-.05,-.18],[.08,-.18],[.22,.14],[.09,.14]],.04,.01),[i*.4,0,.28]))]})]]},drone:{slot:"pet",own:{main:"#ffc21a",sub:"#22293a",glow:"#19d0ff"},make:()=>[["pet",[0,0,0],ft({main:[_(Je(Vt(.7,24),(i,t,e)=>[i,t*.75,e]),[0,0,0])],sub:[X(i=>X(t=>_(k(.14,.12,1.1),[i*.6,.12,t*.6,0,i*t*45,0]))),_(at(.4,.3,{x:90}),[0,0,.55])],glow:[_(Vt(.28),[0,0,.66])],steel:[X(i=>X(t=>_(at(.12,.3),[i*.95,.25,t*.95])))]})],...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,t])=>["pet",[i*.95,.44,t*.95],ft({chrome:[k(1.1,.05,.14,{r:.02})]}),[0,20,0]])]},ufo:{slot:"pet",own:{main:"#b04aff",sub:"#46e06a",trim:"#e6ecff",glow:"#8dff2a"},make:()=>[["pet",[0,0,0],ft({trim:[_(Je(Vt(1.25,30),(i,t,e)=>[i,t*.32,e]),[0,-.3,0])],main:[_(Re(1.2,.13).rotateX(Math.PI/2),[0,-.3,0])],glow:[[...Array(8)].map((i,t)=>_(Vt(.11,8),[Math.cos(t*45*ie)*1,-.12,Math.sin(t*45*ie)*1])),_(at(.5,.1),[0,-.72,0])],sub:[_(Je(Vt(.55,24),(i,t,e)=>[i,t*1.1,e]),[0,.32,0]),X(i=>_(at(.04,.5),[i*.25,1,0,0,0,i*-20])),X(i=>_(Vt(.12,10),[i*.34,1.26,0]))],stripe:[qc(.42,.46,.2,.15)]})]]},chick:{slot:"pet",own:{main:"#ffd21a",sub:"#ff8a10",glow:"#ff5a10"},make:()=>[["pet",[0,0,0],ft({main:[Vt(.85,26),_(Vt(.58,24),[0,.95,.12]),X(i=>_(Y([[0,.3],[.7,.25],[.95,-.1],[.6,-.4],[0,-.3]],.2,.08),[i*.72,.05,0,0,i*30,i*-14,[i,1,1]])),_(Kt(.14,.4,5),[0,1.62,.05,-14])],sub:[_(Kt(.2,.42,4),[0,.92,.78,90]),X(i=>_(k(.36,.14,.55),[i*.32,-.95,.16])),X(i=>_(at(.07,.3),[i*.32,-.8,.05]))],stripe:[qc(1.08,.6,.24,.1)]})]]},kitty:{slot:"pet",own:{main:"#8fb4ff",sub:"#ffffff",trim:"#ff8ac0",glow:"#ffd21a"},make:()=>[["pet",[0,0,0],ft({main:[_(k(1.35,1.1,1,{r:.35}),[0,.7,.1]),X(i=>_(Kt(.32,.6,4),[i*.45,1.4,.1,0,45,i*-10])),_(k(.85,.9,.8,{r:.3}),[0,-.35,0]),X(i=>_(at(.13,.5),[i*.55,-.25,.2,0,0,i*30])),[0,1,2,3].map(i=>_(Vt(.14,10),[.3+i*.16,-.5+i*i*.12,-.5-i*.12]))],sub:[_(Vt(.32),[0,.5,.52,0,0,0,[1.3,.8,.6]]),_(Vt(.3),[0,-.35,.32]),X(i=>_(Vt(.2),[i*.25,-.85,.15]))],trim:[_(Vt(.09,8),[0,.62,.74])],glow:[qc(.88,.6,.32,.14),_(Vt(.12),[0,.04,.45])]})]]},fairy:{slot:"pet",own:{main:"#ffd21a",trim:"#ff9ad0",sub:"#bfeaff",glow:"#fff04a"},make:()=>[["pet",[0,0,0],ft({main:[Y(Xs(5,1.25,.68),.7,.24)],sub:[X(i=>_(Y([[0,0],[.9,.9],[1.7,.7],[1.5,0],[.8,-.3]],.08,.03),[i*.4,.2,-.42,0,i*18,0,[i,1,1]]))],stripe:[qc(.12,.38,.27,.13)],trim:[X(i=>_(Vt(.13,10),[i*.52,-.14,.34,0,0,0,[1,.7,.4]])),_(Re(.13,.045),[0,-.16,.38])]})]]},dog:{slot:"pet",own:{main:"#f4f7ff",sub:"#a8602a",trim:"#e01428",glow:"#19a8ff"},make:()=>[["pet",[0,0,0],ft({main:[_(k(.95,.8,1.4,{r:.28}),[0,-.1,-.2]),_(k(1.05,.95,.9,{r:.3}),[0,.75,.6]),X(i=>X(t=>_(k(.3,.6,.32,{r:.1}),[i*.32,-.65,-.2+t*.45]))),_(Kt(.12,.6,8),[0,.45,-1,-40])],sub:[X(i=>_(k(.22,.75,.45,{r:.1}),[i*.62,.72,.55,0,0,i*12])),_(Vt(.3),[.2,.2,-.4])],stripe:[_(Vt(.14,10),[0,.72,1.2])],trim:[_(Re(.42,.08).rotateX(Math.PI/2),[0,.28,.42])],chrome:[_(k(.5,.35,.4,{r:.14}),[0,.6,1.02])],glow:[qc(.92,1.05,.24,.12),_(Vt(.11),[0,.12,.85])]})]]}},Wf={blackgold:{c:{main:"#15171f",sub:"#8a6a1c",trim:"#e8b43a",glow:"#ff2a1a",gold:"#ffc83a"}},gold:{metal:1,c:{main:"#ffb81a",sub:"#c98200",trim:"#fff0b0",glow:"#ff5a00",gold:"#fff0b0"}},silver:{metal:1,c:{main:"#e6edf8",sub:"#7f90ac",trim:"#ffffff",glow:"#19a8ff",gold:"#b8c8e0"}},neon:{c:{main:"#5a14c8",sub:"#141226",trim:"#ff2fa8",glow:"#ff1fb4",gold:"#c9b6ff"}},candy:{c:{main:"#ff8ac8",sub:"#7ad0ff",trim:"#fff4b8",glow:"#ff5ac0",gold:"#ffe08a"}},lava:{c:{main:"#2a0c08",sub:"#d8280a",trim:"#ff8a10",glow:"#ff4a00",gold:"#ff9a2a"}},army:{c:{main:"#4a6a2a",sub:"#2a3a1c",trim:"#b8a868",glow:"#a0ff20",gold:"#c0a860"}},ocean:{c:{main:"#0a78a8",sub:"#0a2a4a",trim:"#5af0d8",glow:"#20ffe0",gold:"#ffe08a"}},rainbow:{rainbow:1,c:{main:"#ff3040",sub:"#2a7bff",trim:"#ffffff",glow:"#ffffff",gold:"#ffe08a"}}};var lx={main:"#4a1c78",sub:"#14121f",trim:"#c41626",gold:"#a9b4cc",glow:"#ff0d06"},cx=i=>{let[t=0,e=0,n=0,s=0,r=0,a=0,o=1]=i;return new te().compose(new C(t,e,n),new Ge().setFromEuler(new hn(s*ie,r*ie,a*ie)),new C(o,o,o))};function hx(){let i=new Mn,t=kf(),e=uo(lx);fo(e),e.glow.emissiveIntensity=1.7,i.add(t.root);let n={root:new Me};i.add(n.root);let s=Gf("truck").filter(a=>a.j!=="head"),r=(a,o,l=[])=>s.push({o:a,j:o,p:l,t:[0,1]});r(ft({sub:[_(k(1.5,1.25,1.5,{r:.2,tx:.8}),[0,.2,-.1]),_(ge([[-.2,-.3],[.9,-.25],[1.05,-.62],[.3,-.95],[-.3,-.8]],1.25,.1),[0,0,0])],main:[_(ge([[-.95,.3],[-.7,1],[.3,1.1],[1,.55],[.9,.36],[-.8,.2]],.62,.1),[0,.08,0]),X(a=>_(Y([[-.5,-.8],[-.55,.5],[.1,.7],[.55,.2],[.4,-.6]],.24,.08),[a*.82,-.05,.05,0,90,0]))],gold:[X(a=>[[0,0,0,.4,1],[.55,.42,.06,.3,1],[.86,1.05,.16,.2,1.05]].map(([o,l,c,h,u],f)=>_(new ai(f===2?0:h*.74,h,u,7),[a*(.95+o),.75+l,c,10,0,a*[-62,-32,-8][f]]))),_(Kt(.2,1.1,5),[0,1.35,.35,30])],glow:[_(Y([[-.62,.12],[-.2,0],[0,-.1],[.2,0],[.62,.12],[.55,.3],[0,.14],[-.55,.3]],.3,.04),[0,.16,.78])],bone:[[-2,-1,0,1,2].map(a=>[_(Kt(.12,.34,4),[a*.22,-.36,.92,180]),_(Kt(.11,.3,4),[a*.22+.1,-.66,.9])])]}),"head",[0,.55,0,0,0,0,1.12]),r(ft({main:[X(a=>_(Y([[.05,.95],[1.7,1.2],[1.95,.3],[1.3,-.9],[.55,-1.15],[.75,-.1]],.7,.14),[0,.1,.75,0,a*10,0,[a,1,1]]))],trim:[X(a=>_(Y([[.75,.75],[1.55,.92],[1.65,.4],[1,.3]],.2,.05),[0,.12,1.18,0,a*10,0,[a,1,1]]))],gold:[_(Re(.72,.15),[0,-.05,1.2]),X(a=>[0,1,2].map(o=>_(Kt(.13,.8,5),[a*(1-o*.16),-.45-o*.32,1.2,0,0,a*(70+o*12)])))],glow:[_(Vt(.6),[0,-.05,1]),X(a=>_(k(.55,.1,.12),[a*1.4,-.35,1.12,0,a*10,a*24]))],dark:[_(at(.8,.5,{x:90}),[0,-.05,.85])]}),"chest");for(let[a,o]of[[1,"L"],[-1,"R"]])r(ft({main:[_(new Gi(1.45,22,12,0,Math.PI*2,0,Math.PI*.56),[a*.35,0,0,0,0,a*-22,[1.05,1,1.12]])],trim:[_(Re(1.4,.16),[a*.33,-.05,0,90,0,0]).rotateZ(a*-.38)],sub:[_(Y([[-1.1,-.2],[-.9,.5],[.9,.5],[1.1,-.2]],.3,.08),[a*1.55,.1,0,0,90,a*-14])],gold:[[[0,1.5,0,-14,1.7,.36],[.8,1.2,.55,-42,1.3,.27],[.8,1.2,-.55,-42,1.3,.27],[1.45,.55,0,-76,1.5,.3]].map(([l,c,h,u,f,d])=>_(Kt(d,f,6),[a*(l+.35),c,h,h*26,0,a*u]))],glow:[X(l=>_(k(.12,.5,.16),[a*1.72,.16,l*.5,0,0,a*-14]))]}),"sh"+o),r(ft({gold:[[0,1,2].map(l=>_(Kt(.2,1,5),[a*1.05,-.4-l*.5,-.15,0,0,a*-68]))]}),"el"+o),r(ft({gold:[_(Kt(.26,1.3,5),[0,.3,1.35,58])]}),"kn"+o);r(ft({sub:[_(Vt(1.35,22),[0,-.95,.1])],trim:[_(Re(1.36,.2),[0,-.95,.1,90]),_(Re(1.36,.14,{y:90}),[0,-.95,.1])],gold:[[[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[.7,-.7,0],[-.7,-.7,0],[0,-.7,.7],[0,-.7,-.7]].map(([a,o,l])=>{let c=Kt(.32,1,6).translate(0,1.6,0);return c.applyQuaternion(new Ge().setFromUnitVectors(new C(0,1,0),new C(a,o,l).normalize())),c.translate(0,-.95,.1)})]}),"haR"),r(ft({sub:[_(k(2.6,2,1.1,{r:.15}),[0,.2,-.4])],steel:[X(a=>_(at(.42,2.6,{t:.5}),[a*1,1.7,-.6,-16,0,a*-10]))],gold:[X(a=>_(at(.56,.3),[a*1.22,2.95,-.95,-16,0,a*-10])),[0,1,2].map(a=>_(Kt(.26,1.2,5),[0,1-a*.8,-1.2,-66]))],glow:[X(a=>_(at(.4,.1),[a*1.24,3.1,-1,-16,0,a*-10]))]}),"back");for(let a of s)a.lb=cx(a.p),a.aj="root",a.la=cx([0,1,0,0,0,0,.02]),a.hide=!0,a.o.matrixAutoUpdate=!1,i.add(a.o);return{g:i,J:t,A:n,L:s,mt:e,kind:"boss",pal:lx}}var mo={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Ci=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Ib=new us(-1,1,1,-1,0,1),gm=class extends he{constructor(){super(),this.setAttribute("position",new Dt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Dt([0,2,0,0,2,0],2))}},Pb=new gm,go=class{constructor(t){this._mesh=new Ae(Pb,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Ib)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var xo=class extends Ci{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof Ye?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Hs.clone(t.uniforms),this.material=new Ye({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new go(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Yc=class extends Ci{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Xf=class extends Ci{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var qf=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new tt);this._width=n.width,this._height=n.height,e=new Ke(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:fn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new xo(mo),this.copyPass.material.blending=Wi,this.timer=new Dr}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Yc!==void 0&&(a instanceof Yc?n=!0:a instanceof Xf&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new tt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Yf=class extends Ci{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new St}render(t,e,n){let s=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=s}};var ux={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new St(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var _o=class i extends Ci{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new tt(t.x,t.y):new tt(256,256),this.clearColor=new St(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Ke(r,a,{type:fn,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new Ke(r,a,{type:fn,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let f=new Ke(r,a,{type:fn,depthBuffer:!1});f.texture.name="UnrealBloomPass.v"+h,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),a=Math.round(a/2)}let o=ux;this.highPassUniforms=Hs.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ye({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new tt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new C(1,1,1),new C(1,1,1),new C(1,1,1),new C(1,1,1),new C(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Hs.clone(mo.uniforms),this.blendMaterial=new Ye({uniforms:this.copyUniforms,vertexShader:mo.vertexShader,fragmentShader:mo.fragmentShader,premultipliedAlpha:!0,blending:ks,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new St,this._oldClearAlpha=1,this._basic=new gn,this._fsQuad=new go(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new tt(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let a=0;a<t;a++)e.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let s=[],r=[];for(let a=1;a<t;a+=2){let o=e[a],l=a+1<t?e[a+1]:0,c=o+l;s.push((a*o+(a+1)*l)/c),r.push(c)}return new Ye({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new tt(.5,.5)},direction:{value:new tt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new Ye({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};_o.BlurDirectionX=new tt(1,0);_o.BlurDirectionY=new tt(0,1);var Ie=Math.random,Ki=(i=0,t=0,e=0)=>new C(i,t,e),Zf=new St,Hr=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`,Zc={transparent:!0,depthWrite:!1,blending:ks,toneMapped:!1},Wr=0,Jc=1,fx=2,Jf=3,Lb=4,Db=5;function dx(i){let e=new Pr;e.setAttribute("position",new Pe(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]);let n={};for(let[J,j]of[["iP",3],["iV",3],["iC",4],["iD",4]])n[J]=new ri(new Float32Array(1500*j),j).setUsage(Af),e.setAttribute(J,n[J]);let s=new Ye({transparent:!0,depthWrite:!1,blending:Zl,blendSrc:Jl,blendDst:Za,toneMapped:!1,vertexShader:`attribute vec3 iP,iV;attribute vec4 iC,iD;varying vec2 q;varying vec4 c;varying vec2 d;void main(){q=position.xy;c=iC;d=iD.zw;vec4 v=viewMatrix*vec4(iP,1.);float s=iD.x;
      if(iD.y>0.){vec2 e=(viewMatrix*vec4(iV,0.)).xy;float l=length(e)+1e-4;e/=l;v.xy+=e*q.y*(s+l*iD.y)+vec2(-e.y,e.x)*q.x*s;}else{float a=iD.w,k=cos(a),n=sin(a);v.xy+=mat2(k,n,-n,k)*q*s;}
      gl_Position=projectionMatrix*v;if(iC.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:`varying vec2 q;varying vec4 c;varying vec2 d;${Hr}void main(){float r=length(q),a=0.,o=0.;int t=int(d.x+.5);vec3 k=c.rgb;
      if(t==0){a=exp(-r*r*5.)-.0067;}
      else if(t==1){a=(1.-abs(q.x))*(1.-abs(q.x))*smoothstep(-1.,.55,q.y)*smoothstep(1.,.8,q.y);k=mix(k,vec3(1.6),a*a*.6);}
      else if(t==2){float n=ns(q*2.1+d.y*7.)*.65+ns(q*5.+d.y*3.)*.35;a=smoothstep(1.,.25,r+n*.55)*.75;k*=.45+n*.8;o=1.;}
      else if(t==3){float n=ns(q*2.4+d.y*9.)*.6+ns(q*6.-d.y*5.)*.4;a=smoothstep(1.,.2,r+n*.6);k=mix(k*vec3(1.,.55,.35),k*1.5+.25,a);o=.35;}
      else if(t==4){float w=atan(q.y,q.x),p=pow(abs(cos(w*4.+d.y)),14.)*.95+pow(abs(cos(w*7.+d.y*3.)),22.)*.6+.16;a=smoothstep(p,p*.35,r)*1.4;k=mix(k,vec3(2.2),smoothstep(.5,.0,r));}
      else{a=smoothstep(.16,.0,abs(r-.82))*.9+smoothstep(1.,.5,r)*smoothstep(.2,.85,r)*.25;}
      a*=c.a;if(a<.003)discard;gl_FragColor=vec4(k*a,clamp(a*o,0.,1.));}`}),r=new Ae(e,s);r.frustumCulled=!1,r.renderOrder=20,i.add(r);let a=Array.from({length:1500},()=>({l:0})),o=0,l=(J,j,ut={})=>{let G=a[o],st=o;o=(o+1)%1500;let bt=ut.v||Ki();Object.assign(G,{x:J.x,y:J.y,z:J.z,vx:bt.x,vy:bt.y,vz:bt.z,g:0,drag:0,s:.4,grow:0,st:0,t:0,a:1,floor:0,rot:Ie()*6.28,spin:0,fix:0,late:0},ut),G.l=G.L=ut.l||.6,Zf.set(j);let Yt=ut.b||1;n.iC.array.set([Zf.r*Yt,Zf.g*Yt,Zf.b*Yt,0],st*4)},c=(J,j=0,ut=1)=>{let G=Ie()*6.28,st=(Ie()*2-1)*ut+j,bt=Math.sqrt(Math.max(0,1-Math.min(1,st*st)));return Ki(Math.cos(G)*bt,st,Math.sin(G)*bt).multiplyScalar(J)},h=(J,j,ut,G=30,st={})=>{for(let bt=0;bt<j;bt++){let Yt=c(G*(.25+Ie()*.9),st.up??.15);st.dir&&Yt.addScaledVector(st.dir,G*.7*Ie()),l(J,Ie()<.35?"#fff":ut,{v:Yt,g:38,drag:1.4,s:.1+Ie()*.13,st:.035,t:Jc,l:.3+Ie()*.65,b:2.6,floor:1,...st.p})}},u=(J,j,ut="#6a6474",G=2,st=5,bt={})=>{for(let Yt=0;Yt<j;Yt++)l(Ki(J.x+(Ie()-.5)*G,J.y+Ie()*G*.4,J.z+(Ie()-.5)*G),ut,{v:c(st*(.4+Ie()),.35,.6),drag:2.2,g:-1.5,s:G*(.35+Ie()*.4),grow:G*(.9+Ie()*.8),t:fx,l:.7+Ie()*.9,a:.62,...bt})},f=(J,j,ut=2,G=9,st={})=>{for(let bt=0;bt<j;bt++)l(J,Ie()<.5?"#ff8a1e":"#ff4a12",{v:c(G*(.2+Ie()),.25),drag:3,g:-5,s:ut*(.4+Ie()*.5),grow:ut*(1+Ie()*.7),t:Jf,l:.3+Ie()*.5,b:1,a:.8,...st})},d=(J,j,ut="#ffd76a",G=.16)=>{l(J,ut,{s:j*.4,grow:j*.72,t:Lb,l:G,b:1.25}),l(J,ut,{s:j*.5,t:Wr,l:G*1.3,b:.5})},p=(J,j,ut="#fff",G=.35)=>l(J,ut,{s:j*.15,grow:j,t:Db,l:G,b:.8,a:.7,rot:0}),v=(J,j,ut="#8fe6ff",G=.07,st=9,bt=1)=>{let Yt=J.clone();for(let Q=1;Q<=st;Q++){let xt=J.clone().lerp(j,Q/st);Q<st&&xt.add(Ki((Ie()-.5)*bt,(Ie()-.5)*bt,(Ie()-.5)*bt));let _t=xt.clone().sub(Yt);l(Yt.clone().lerp(xt,.5),ut,{v:_t,st:.5,s:G,t:1,l:.09,b:4,fix:1}),Yt=xt}},m=(J,j=1)=>{d(J,8*j,"#ffb040",.16),p(J,12*j,"#ffb870",.4),f(J,Math.round(20*j+6),3*j,15*j),u(J,Math.round(12*j+4),"#4a4450",3.6*j,10*j,{l:1.6}),h(J,Math.round(50*j),"#ffa53a",38*j)},g=[...Array(7)].map(()=>{let J=new Ae(new Us(.72,1,72,1).rotateX(-Math.PI/2),new gn({...Zc,color:"#fff",side:2}));return J.visible=!1,J.position.y=.08,J.l=0,i.add(J),J}),y=0,T=(J,j,ut="#fff",G=.5,st=.08)=>{let bt=g[y++%g.length];bt.position.set(J.x,st,J.z),bt.r=j,bt.l=bt.L=G,bt.material.color.set(ut).multiplyScalar(2),bt.visible=!0},b=[0,1].map(J=>{let j=document.createElement("canvas");j.width=j.height=512;let ut=j.getContext("2d");ut.translate(256,256);let G=ut.createRadialGradient(0,0,0,0,0,120);G.addColorStop(0,"#fff"),G.addColorStop(1,"#fff0"),J&&(ut.fillStyle=G,ut.beginPath(),ut.arc(0,0,120,0,7),ut.fill());let st=5,bt=()=>(st=st*16807%2147483647)/2147483647;ut.strokeStyle="#fff",ut.lineCap="round";let Yt=(Q,xt,_t,Ht,Tt)=>{let de=Math.ceil(Ht/22);for(let Qt=0;Qt<de;Qt++){let xe=Q+(bt()-.5)*1.1,Se=xt+Math.cos(xe)*24,Ce=_t+Math.sin(xe)*24;ut.lineWidth=Tt*(1-Qt/de)+.8,ut.beginPath(),ut.moveTo(xt,_t),ut.lineTo(Se,Ce),ut.stroke(),xt=Se,_t=Ce,bt()<.33&&Tt>3&&Yt(xe+(bt()<.5?.8:-.8),xt,_t,Ht*.4,Tt*.5)}};J&&(ut.filter="blur(3px)");for(let Q=0;Q<13;Q++)Yt(Q/13*6.283+bt()*.3,0,0,130+bt()*100,J?7:11);return new Ds(j)}),S=[...Array(5)].map(()=>{let J=new Mn,j=new Si(2,2).rotateX(-Math.PI/2),ut=new Ae(j,new gn({map:b[0],color:"#05060c",transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})),G=new Ae(j,new gn({...Zc,map:b[1],color:"#ff6a1a"}));return G.position.y=.02,J.add(ut,G),J.visible=!1,J.position.y=.04,J.a=ut,J.b=G,J.l=0,i.add(J),J}),M=0,x=(J,j,ut="#ff6a1a")=>{let G=S[M++%S.length];G.position.x=J.x,G.position.z=J.z,G.rotation.y=Ie()*6,G.scale.setScalar(j),G.l=7,G.visible=!0,G.b.material.color.set(ut).multiplyScalar(1.6)},w=110,I=new yr(new Sr(.5,0),new Yn({color:"#59607a",roughness:.85,metalness:.15,flatShading:!0}),w);I.frustumCulled=!1,I.castShadow=!0,i.add(I);let R=[...Array(w)].map(()=>({l:0,p:Ki(),v:Ki(),r:new hn,w:Ki(),s:Ki(1,1,1)})),N=0,B=new te,U=new Ge,z=(J,j,ut=15,G=1)=>{for(let st=0;st<j;st++){let bt=R[N++%w];bt.p.set(J.x+(Ie()-.5)*2,Math.max(.3,J.y),J.z+(Ie()-.5)*2),bt.v.copy(c(ut*(.3+Ie()),.7,.4)),bt.w.set(Ie()*14-7,Ie()*14-7,Ie()*14-7);let Yt=G*(.25+Ie()*Ie()*1.5);bt.s.set(Yt,Yt*(.5+Ie()*.6),Yt*(.6+Ie()*.6)),bt.l=2.2+Ie()}},q=J=>new Ye({...Zc,side:2,uniforms:{t:{value:0},c:{value:new St},a:{value:1},k:{value:J}},vertexShader:"varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}",fragmentShader:`varying vec2 u;varying float f;uniform float t,a,k;uniform vec3 c;${Hr}void main(){float n=ns(vec2(u.x*14.,u.y*9.-t*22.))*.6+ns(vec2(u.x*30.,u.y*22.-t*46.))*.4;float e=pow(f,k);gl_FragColor=vec4(mix(c,vec3(1.3),pow(e,2.5)*.75)*(e*(.25+n*1.0)),a);}`}),nt=new ai(1,1,1,28,1,!0).translate(0,.5,0).rotateX(Math.PI/2),V=new Mn,ct=new Ae(nt,q(1.1)),K=new Ae(nt,q(2.6));K.material.uniforms.a.value=.45,K.scale.set(1.7,1.7,1),V.add(ct,K),V.visible=!1,V.traverse(J=>J.frustumCulled=!1),i.add(V);let ht=(J,j,ut,G)=>{if(!ut){V.visible=!1;return}V.visible=!0,V.position.copy(J),V.lookAt(j),V.scale.set(ut,ut,J.distanceTo(j));for(let st of[ct,K])st.material.uniforms.c.value.set(G).multiplyScalar(1.6)},Rt=(()=>{let J=new Us(4,9.5,64,10,0,3),j=J.attributes.position,ut=[];for(let G=0;G<j.count;G++){let st=j.getX(G),bt=j.getY(G),Yt=(Math.hypot(st,bt)-4)/5.5,Q=Math.atan2(bt,st)/3,xt=Math.pow(Yt,3)*Math.pow(Math.max(0,Q),1.3)*Math.min(1,(1-Q)*7)*Math.min(1,(1-Yt)*9)*2.2;ut.push(xt,xt,xt)}return J.setAttribute("color",new Dt(ut,3)),J})(),kt=[...Array(4)].map(()=>{let J=new Ae(Rt,new gn({...Zc,vertexColors:!0,side:2}));return J.visible=!1,J.l=0,i.add(J),J}),fe=0,it=(J,j,ut,G,st,bt,Yt=.28)=>{let Q=kt[fe++%kt.length];Q.position.copy(J),Q.rotation.set(j,ut,G,"YXZ"),Q.rz=G,Q.s=st,Q.l=Q.L=Yt,Q.material.color.set(bt).multiplyScalar(1.1),Q.visible=!0};function Nt(J,j){let ut=0;for(let G of a){if(G.l>0){if(G.l-=J,!G.fix){let Yt=Math.exp(-G.drag*J);G.vx*=Yt,G.vy=G.vy*Yt-G.g*J,G.vz*=Yt,G.x+=G.vx*J,G.y+=G.vy*J,G.z+=G.vz*J,G.floor&&G.y<.06&&G.vy<0&&(G.y=.06,G.vy*=-.45,G.vx*=.7,G.vz*=.7)}let st=Math.max(0,G.l/G.L),bt=1-st*st*st;n.iP.setXYZ(ut,G.x,G.y,G.z),n.iV.setXYZ(ut,G.vx,G.vy,G.vz),n.iD.setXYZW(ut,G.grow?G.s+(G.grow-G.s)*bt:G.s,G.st,G.t,G.st?0:G.rot+bt*.7),n.iC.setW(ut,G.l<=0?0:G.a*(G.t===fx?st*Math.min(1,(1-st)*6):G.t===Wr?st*st:Math.min(1,st*1.8)))}ut++}for(let G in n)n[G].needsUpdate=!0;for(let G of g)if(G.visible){G.l-=J;let st=1-G.l/G.L;G.scale.set(1+G.r*(1-(1-st)**3),1,1+G.r*(1-(1-st)**3)),G.material.opacity=Math.max(0,1-st),G.l<=0&&(G.visible=!1)}for(let G of S)G.visible&&(G.l-=J,G.a.material.opacity=Math.min(1,G.l)*.9,G.b.material.opacity=Math.max(0,(G.l-5.2)/1.8),G.l<=0&&(G.visible=!1));for(let G of kt)if(G.visible){G.l-=J;let st=1-G.l/G.L;G.rotation.z=G.rz-st*.9,G.scale.setScalar(G.s*(.9+st*.35)),G.material.opacity=Math.max(0,1-st*st),G.l<=0&&(G.visible=!1)}for(let G=0;G<w;G++){let st=R[G];if(st.l>0){st.l-=J,st.v.y-=34*J,st.p.addScaledVector(st.v,J),st.p.y<st.s.y*.4&&(st.p.y=st.s.y*.4,st.v.y<-3?st.v.y*=-.38:st.v.y=0,st.v.x*=.72,st.v.z*=.72,st.w.multiplyScalar(.6)),st.r.x+=st.w.x*J,st.r.y+=st.w.y*J,st.r.z+=st.w.z*J;let bt=Math.min(1,Math.max(0,st.l)*2.5);B.compose(st.p,U.setFromEuler(st.r),Xt.copy(st.s).multiplyScalar(bt||1e-4))}else B.makeScale(0,0,0);I.setMatrixAt(G,B)}I.instanceMatrix.needsUpdate=!0;for(let G of[ct,K])G.material.uniforms.t.value=j}let Xt=Ki();return{add:l,sparks:h,smoke:u,fire:f,star:d,ring:p,zap:v,boom:m,wave:T,crack:x,rubble:z,beam:ht,arc:it,step:Nt}}function px(i,t,e=6){let n=[],s=[],r=[],a=i.L.length;i.g.updateMatrixWorld(!0);let o=new te,l=new ce,c=Ki();i.L.forEach((b,S)=>{let M=b.o.matrixWorld.clone().invert();b.o.traverse(x=>{if(!x.isMesh)return;o.multiplyMatrices(M,x.matrixWorld),l.getNormalMatrix(o);let w=x.geometry.attributes.position,I=x.geometry.attributes.normal;for(let R=0;R<w.count;R++)c.fromBufferAttribute(w,R).applyMatrix4(o),n.push(c.x,c.y,c.z),c.fromBufferAttribute(I,R).applyMatrix3(l).normalize(),s.push(c.x,c.y,c.z),r.push(S)})});let h=new he;h.setAttribute("position",new Dt(n,3)),h.setAttribute("normal",new Dt(s,3)),h.setAttribute("id",new Dt(r,1));let u=b=>{let S={M:{value:i.L.map(()=>new te)},c:{value:new St},a:{value:0},w:{value:0},t:{value:0}},M=new Ae(h,new Ye({...Zc,side:b?bn:wi,uniforms:S,vertexShader:`attribute float id;uniform mat4 M[${a}];uniform float w,t;varying float f;varying vec3 p;${Hr}void main(){mat4 m=M[int(id+.5)];vec4 q=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);float k=ns(q.xy*1.1+vec2(q.z,-t*7.));q.xyz+=n*w*(.35+k)+vec3(0.,w*k*k*1.8*max(0.,n.y+.4),0.);p=q.xyz;vec4 v=viewMatrix*q;vec3 e=normalize(mat3(viewMatrix)*n);f=1.-abs(dot(e,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}`,fragmentShader:b?`uniform vec3 c;uniform float a,t;varying float f;varying vec3 p;${Hr}void main(){float n=ns(p.xy*1.7+vec2(0.,-t*9.));gl_FragColor=vec4(c*(.35+n*1.3)*(1.-f*.65)*a,1.);}`:"uniform vec3 c;uniform float a;varying float f;void main(){gl_FragColor=vec4(c*(.1+pow(f,1.6)*1.3)*a,1.);}"}));return M.frustumCulled=!1,M.visible=!1,M.renderOrder=b?8:9,t.add(M),M},f=b=>i.L.forEach((S,M)=>{S.o.visible?b.material.uniforms.M.value[M].copy(S.o.matrixWorld):b.material.uniforms.M.value[M].makeScale(0,0,0)}),d={M:{value:i.L.map(()=>new te)}},p=new Ae(h,new Ye({colorWrite:!1,depthWrite:!1,vertexShader:"void main(){gl_Position=vec4(2.,2.,2.,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.);}"}));p.customDepthMaterial=new Ye({uniforms:d,vertexShader:`attribute float id;uniform mat4 M[${a}];void main(){gl_Position=projectionMatrix*viewMatrix*M[int(id+.5)]*vec4(position,1.);}`,fragmentShader:"void main(){gl_FragColor=vec4(1.);}"}),p.material.uniforms=d,p.castShadow=!0,p.frustumCulled=!1,t.add(p);for(let b of i.L)b.o.traverse(S=>{S.castShadow=!1});let v=[...Array(e)].map(()=>u(0)),m=u(1),g=0,y=0,T={on:!1,aura:0,color:"#4ac8ff",ghost(b=.32){let S=v[g++%e];i.g.updateMatrixWorld(!0),f(S),S.l=S.L=b,S.visible=!0,S.material.uniforms.c.value.set(T.color)},shade(){i.g.updateMatrixWorld(!0),f(p)},step(b,S){T.on?(y-=b,y<=0&&(T.ghost(),y=.05)):y=0;for(let M of v)M.visible&&(M.l-=b,M.material.uniforms.a.value=Math.max(0,M.l/M.L)*.26,M.l<=0&&(M.visible=!1));if(m.visible=T.aura>.02,m.visible){f(m);let M=m.material.uniforms;M.c.value.set(T.color),M.a.value=Math.min(.5,T.aura*.3),M.w.value=.06+T.aura*.3,M.t.value=S}},dispose(){h.dispose(),p.customDepthMaterial.dispose();for(let b of[...v,m,p])b.removeFromParent(),b.material.dispose()}};return T}function mx(i,t,e){let n=new Ke(4,4,{type:fn,samples:4}),s=new qf(i,n);s.addPass(new Yf(t,e));let r=new _o(new tt(4,4),.26,.45,1);s.addPass(r);let a=new xo({uniforms:{tDiffuse:{value:null},blur:{value:0},lines:{value:0},flash:{value:0},dark:{value:0},fc:{value:new St("#fff")},lc:{value:new St("#fff")},ctr:{value:new tt(.5,.5)},t:{value:0},asp:{value:1}},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D tDiffuse;uniform float blur,lines,flash,dark,t,asp;uniform vec3 fc,lc;uniform vec2 ctr;varying vec2 u;${Hr}
      vec3 aces(vec3 v){v*=1.05/.6;v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      void main(){vec2 d=u-ctr;float r=length(d*vec2(asp,1.));vec3 c;if(blur>.004){c=vec3(0.);float j=h21(u*913.+t);for(int i=0;i<9;i++){float k=(float(i)+j)/9.;vec2 p=u-d*blur*k;c+=vec3(texture2D(tDiffuse,p-d*blur*.22).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p+d*blur*.22).b);}c/=9.;}else c=texture2D(tDiffuse,u).rgb;
      c*=1.-dark;c=aces(c);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.16);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
      if(lines>.01){float a=atan(d.y*1.,d.x*asp)/6.2832,f=floor(t*22.);float n=ns(vec2(a*170.+f*17.,f))*ns(vec2(a*60.-f*9.,f*3.));float w=smoothstep(.34,.62,n+ (r-.55)*.35)*smoothstep(.24,.75,r);c=mix(c,lc,w*lines);}
      c*=1.-smoothstep(.55,1.25,r)*.45;c=mix(c,fc,flash);gl_FragColor=vec4(c,1.);}`});return s.addPass(a),{cp:s,bloom:r,u:a.uniforms,size(o,l,c){s.setPixelRatio(c),s.setSize(o,l),r.setSize(o*c/2,l*c/2),a.uniforms.asp.value=o/l},render(o){s.render(o)}}}var vn=()=>Math.random()*2-1,Ii=i=>Math.tanh(i),gx=()=>{let i=0;return(t,e)=>i+=(t-i)*e};function xx(i){let t,e=!1,n,s,r={},a=null,o,l=1,c={hit:[.42,(S,M)=>{let x=46+170*Math.exp(-S*34);return M.p+=x/44100,Ii(3.2*Math.sin(M.p*6.283)*Math.exp(-S*11)+M.a(vn(),.5)*3.4*Math.exp(-S*32)+(Math.sin(S*6.283*1130)+Math.sin(S*6.283*1733)*.7+Math.sin(S*6.283*2611)*.5)*.28*Math.exp(-S*17))*.95}],heavy:[1.15,(S,M)=>{let x=30+150*Math.exp(-S*20);return M.p+=x/44100,Ii(4.4*Math.sin(M.p*6.283)*Math.exp(-S*4.2)+M.a(vn(),.32)*5*Math.exp(-S*13)+M.b(vn(),.05)*9*Math.exp(-S*4)+(Math.sin(S*6.283*523)+Math.sin(S*6.283*811)*.8+Math.sin(S*6.283*1487)*.5)*.3*Math.exp(-S*7))}],boom:[2.6,(S,M)=>{let x=24+90*Math.exp(-S*9);return M.p+=x/44100,Ii(3.6*Math.sin(M.p*6.283)*Math.exp(-S*2.1)+M.a(vn(),.03+.5*Math.exp(-S*7))*6*Math.exp(-S*2.3)+M.b(vn(),.012)*26*Math.exp(-S*1.5))}],whoosh:[.5,(S,M)=>{let x=S/.5,w=Math.sin(Math.PI*x)**2;return(M.a(vn(),.05+.4*w)-M.b(vn(),.02))*w*1.4}],slash:[.55,(S,M)=>{let x=vn(),w=Math.min(1,S*60)*Math.exp(-S*9);return Ii((x-M.a(x,.35))*1.5*w+Math.sin(6.283*(3100*S-1900*S*S))*.35*Math.exp(-S*8)+Math.sin(6.283*(4300*S-1500*S*S))*.22*Math.exp(-S*7))}],clank:[.3,S=>(Math.sin(S*6.283*743)+Math.sin(S*6.283*1187)+Math.sin(S*6.283*2093)*.7+vn()*.8*Math.exp(-S*90))*.3*Math.exp(-S*19)],step:[.5,(S,M)=>(M.p+=(38+70*Math.exp(-S*30))/44100,Ii(3*Math.sin(M.p*6.283)*Math.exp(-S*9)+M.a(vn(),.12)*2.4*Math.exp(-S*18)))],roar:[1.7,(S,M)=>{let x=62+46*Math.sin(Math.min(1,S/1.5)*Math.PI)+7*Math.sin(S*150);M.p+=x/44100;let w=Math.min(1,S*7)*Math.min(1,(1.7-S)*2.4),I=M.p%1*2-1;return Ii((M.a(I,.16)*3+M.b(vn(),.11)*3.4*(.6+.4*Math.sin(S*190)))*w)*.85}],morph:[.8,(S,M)=>{M.p+=(90+900*(S/.8)**2)/44100;let x=S*13%1;return Ii((M.a(M.p%1*2-1,.2)*.9+(Math.sin(S*6.283*(700+160*Math.floor(S*13)))+vn())*.7*Math.exp(-x*9))*Math.min(1,(.8-S)*8))}],engine:[1.1,(S,M)=>{M.p+=(55+190*S)/44100;let x=M.p%1*2-1;return Ii((M.a(x,.22)*2.4+M.b(vn(),.07)*2)*Math.min(1,S*9)*Math.min(1,(1.1-S)*5))}],beam:[2.4,(S,M)=>{M.p+=(110+14*Math.sin(S*60))/44100;let x=M.p%1*2-1,w=M.p*2.01%1*2-1;return Ii((x+w*.7+M.a(vn(),.4)*2.2+Math.sin(M.p*3.14)*1.6)*1.2*Math.min(1,S*26)*Math.min(1,(2.4-S)*3))*.85}],charge:[1.6,(S,M)=>{let x=S/1.6;return M.p+=(150+1100*x*x)/44100,(Math.sin(M.p*6.283)*.4+(M.p*1.5%1-.5)*.4+M.a(vn(),.1+.5*x)*.5)*x*Math.min(1,(1.6-S)*14)*(.75+.25*Math.sin(S*90))}],ting:[1.2,S=>(Math.sin(S*6.283*2637)+Math.sin(S*6.283*3951)*.6+Math.sin(S*6.283*5274)*.3)*.34*Math.exp(-S*5)],laser:[.6,(S,M)=>(M.p+=(220+1900*Math.exp(-S*9))/44100,Ii(((M.p%1*2-1)*1.3+vn()*.25)*Math.exp(-S*6)))],up:[.7,S=>[523,659,784,1047].reduce((M,x,w)=>M+(S>w*.09?Math.sin(6.283*x*S)*Math.exp(-(S-w*.09)*7):0),0)*.35],win:[2.6,S=>[[392,0],[523,.16],[659,.32],[784,.48],[659,.74],[1047,.9],[784,.9],[1319,.9]].reduce((M,[x,w])=>M+(S>w?(Math.sin(6.283*x*S)+(x*S%1-.5)*.7)*Math.exp(-(S-w)*2.6):0),0)*.3],kick:[.24,(S,M)=>(M.p+=(44+130*Math.exp(-S*36))/44100,Ii(2.4*Math.sin(M.p*6.283)*Math.exp(-S*15)))],snare:[.2,(S,M)=>{let x=vn();return(x-M.a(x,.2))*.75*Math.exp(-S*22)+Math.sin(S*1200)*.3*Math.exp(-S*30)}],hat:[.05,(S,M)=>{let x=vn();return(x-M.a(x,.6))*.5*Math.exp(-S*90)}]};function h(){let S=i();if(!S)return!1;if(t===S)return e;t=S,e=!1;try{u(),e=!0}catch(M){console.error(M)}return e}function u(){r={},n=t.createDynamicsCompressor(),n.threshold.value=-14,n.ratio.value=5,n.attack.value=.002,n.release.value=.16;let S=t.createGain();S.gain.value=.9,n.connect(S).connect(t.destination);for(let I in c){let[R,N]=c[I],B=t.createBuffer(1,R*44100|0,44100),U=B.getChannelData(0),z={p:0,a:gx(),b:gx()};for(let q=0;q<U.length;q++)U[q]=N(q/44100,z)*Math.min(1,(U.length-q)/300);r[I]=B}let M=t.createConvolver(),x=t.sampleRate,w=t.createBuffer(2,x*1.6|0,x);for(let I=0;I<2;I++){let R=w.getChannelData(I);for(let N=0;N<R.length;N++)R[N]=vn()*Math.exp(-N/x*4.2)}M.buffer=w,s=t.createGain(),s.gain.value=.16,s.connect(M).connect(n),o=t.createGain(),o.gain.value=0,o.connect(n)}let f=(S,M=1,x=1,w=0)=>{if(!h()||t.state!=="running")return;let I=t.createBufferSource(),R=t.createGain();return I.buffer=r[S],I.playbackRate.value=x*(.96+Math.random()*.08),R.gain.value=M,I.connect(R),R.connect(n),R.connect(s),I.start(t.currentTime+w),I},d=(S,M=1.1)=>{if(!S||!h()||t.state!=="running")return;let x=t.createBufferSource(),w=t.createGain(),I=t.createDelay(.5),R=t.createGain(),N=t.createGain();x.buffer=S,x.playbackRate.value=.9,w.gain.value=M,I.delayTime.value=.13,R.gain.value=.32,N.gain.value=.6,x.connect(w),w.connect(n),w.connect(I),I.connect(R).connect(I),I.connect(n),w.connect(N).connect(s),x.start(),x.onended=()=>setTimeout(()=>{try{I.disconnect(),R.disconnect()}catch{}},900)},p=[40,40,52,40,40,50,40,43,36,36,48,36,38,38,50,47],v=[64,0,67,71,0,69,67,0,64,0,72,71,0,67,66,0],m=S=>440*2**((S-69)/12),g=(S,M,x,w,I,R)=>{let N=t.createOscillator(),B=t.createGain(),U=t.createBiquadFilter();N.type=I,N.frequency.value=S,U.type="lowpass",U.frequency.setValueAtTime(R,M),U.frequency.exponentialRampToValueAtTime(R*.3,M+x),B.gain.setValueAtTime(w,M),B.gain.exponentialRampToValueAtTime(.001,M+x),N.connect(U).connect(B).connect(o),N.start(M),N.stop(M+x)},y=(S,M,x)=>{let w=t.createBufferSource(),I=t.createGain();w.buffer=r[S],I.gain.value=x,w.connect(I).connect(o),w.start(M)};function T(S){if(!S){clearInterval(a),a=null,e&&o.gain.setTargetAtTime(0,t.currentTime,.15);return}if(!h()||a)return;let M=0,x=t.currentTime+.1,w=60/150/4;b(l),a=setInterval(()=>{if(t.state==="running")for(x<t.currentTime&&(x=t.currentTime+.05);x<t.currentTime+.3;){let I=M%16,R=Math.floor(M/16)%8;I%4===0&&y("kick",x,.9),I%8===4&&y("snare",x,.7),I%2&&y("hat",x,.5),R===7&&I>11&&y("snare",x,.5),g(m(p[(R%2*8+(I>>1))%16]),x,w*1.7,.34,"sawtooth",I%4?700:1300);let N=v[(I+R*3)%16];N&&R>1&&g(m(N+(R>5?12:0)),x,w*2.4,.09,"square",2600),M++,x+=w}},90)}let b=S=>{l=S,e&&o.gain.setTargetAtTime(S*.5,t.currentTime,.06)};return{play:f,shout:d,music:T,level:b,ready:h,get names(){return Object.keys(c)}}}var yt=(i=0,t=0,e=0)=>new De.Vector3(i,t,e),wt=Math.random,Ve=(i,t,e)=>i+(t-i)*e,Mm=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),Wt={lin:i=>i,out:i=>1-(1-i)**3,in:i=>i*i*i,io:dm,back:i=>1+2.7*(i-1)**3+1.7*(i-1)**2,snap:i=>1-2**(-9*i)},Sm=matchMedia("(prefers-reduced-motion:reduce)").matches?.25:1,bm=document.createElement("canvas");bm.style.cssText="display:block;width:100%;height:100%;touch-action:none";var ms=rx(bm,64,64,1),{S:ei,C:Zn,R:jc}=ms,Vn={},qt=xx(()=>Vn.ac?.());ei.fog=new De.FogExp2("#130e34",.0065);Object.assign(ms.L.shadow.camera,{left:-26,right:26,top:26,bottom:-16,far:70});ms.L.shadow.camera.updateProjectionMatrix();ms.L.position.set(-14,26,17);ms.L.intensity=2.3;var jf=new De.PointLight("#ffa040",0,60,1.6);ei.add(jf);var Kf=0,qs=(i,t,e)=>{jf.position.copy(i),jf.color.set(t),Kf=e},vt=dx(ei),th=mx(jc,ei,Zn),Qf=new De.Mesh(new De.SphereGeometry(170,32,20),new De.ShaderMaterial({side:1,depthWrite:!1,fog:!1,uniforms:{t:{value:0},w:{value:0}},vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 p;uniform float t,w;${Hr}void main(){float h=max(0.,p.y);vec2 q=p.xz/(h+.22);float n=ns(q*1.3+t*.05)*.6+ns(q*3.1-t*.08)*.4;vec3 c=mix(vec3(.55,.14,.24),vec3(.09,.06,.26),smoothstep(0.,.28,h));c=mix(c,vec3(.012,.015,.07),smoothstep(.2,.8,h));c+=vec3(.34,.12,.42)*smoothstep(.45,.85,n)*(1.-h)*.6;vec3 m=normalize(vec3(-.35,.36,-1.));float d=dot(p,m);c+=vec3(1.,.72,.5)*(smoothstep(.9915,.9925,d)*(.75+ns(p.xy*24.)*.35)+pow(max(0.,d),50.)*.4);float s=h21(floor(p.xy*190.+p.z*70.));c+=step(.9975,s)*h*1.1;c=mix(c,vec3(.03,.01,.05),w);c+=vec3(.5,.2,1.)*w*smoothstep(.55,.75,n)*.5;gl_FragColor=vec4(c,1.);}`}));ei.add(Qf);var td=(i,t,e=1,n=e)=>{let s=document.createElement("canvas");s.width=s.height=i,t(s.getContext("2d"),i);let r=new De.CanvasTexture(s);return r.wrapS=r.wrapT=1e3,r.repeat.set(e,n),r.colorSpace=De.SRGBColorSpace,r.anisotropy=4,r},_x=(i,t,e)=>{let n=t/8,s=n*.866;for(let r=-1;r<11;r++)for(let a=-1;a<10;a++){let o=a*n+(r%2?n/2:0),l=r*s*t/(s*10)/1;i.beginPath();for(let c=0;c<6;c++){let h=(c*60+30)*ie;i.lineTo(o+n*.55*Math.cos(h),l+n*.55*Math.sin(h))}i.closePath(),e(a,r)}},Sx=new De.MeshStandardMaterial({roughness:.5,metalness:.3,envMapIntensity:.4,map:td(512,(i,t)=>{i.fillStyle="#39415e",i.fillRect(0,0,t,t),i.lineWidth=3,i.strokeStyle="#1a1f36",_x(i,t,()=>{i.fillStyle=`rgba(${wt()>.5?"10,12,30":"140,155,200"},${wt()*.16})`,i.fill(),i.stroke()})},14),emissive:"#ffffff",emissiveMap:td(512,(i,t)=>{i.fillStyle="#000",i.fillRect(0,0,t,t),i.lineWidth=2,_x(i,t,(e,n)=>{wt()<.11&&(i.strokeStyle="rgba(60,170,255,.8)",i.stroke())})},14),emissiveIntensity:.55}),Nb=td(128,(i,t)=>{let e=i.createRadialGradient(64,64,4,64,64,62);e.addColorStop(0,"rgba(2,3,14,.85)"),e.addColorStop(.5,"rgba(2,3,14,.5)"),e.addColorStop(1,"rgba(2,3,14,0)"),i.fillStyle=e,i.fillRect(0,0,t,t)}),bx=new De.Mesh(new De.CircleGeometry(120,48).rotateX(-Math.PI/2),Sx);bx.receiveShadow=!0;ei.add(bx);for(let[i,t,e]of[[25,"#ff3a5a",.22],[24.2,"#3aa8ff",.1]]){let n=new De.Mesh(new De.RingGeometry(i,i+e,96).rotateX(-Math.PI/2),new De.MeshBasicMaterial({color:new De.Color(t).multiplyScalar(2.4),toneMapped:!1}));n.position.y=.03,ei.add(n)}var Ub=td(256,(i,t)=>{i.fillStyle="#000",i.fillRect(0,0,t,t);for(let e=6;e<t;e+=16)for(let n=6;n<t;n+=14)wt()<.3&&(i.fillStyle=wt()<.75?"#ffc46a":"#7ad0ff",i.globalAlpha=.3+wt()*.7,i.fillRect(n,e,7,9))}),Fb=new De.MeshStandardMaterial({color:"#262a48",roughness:.7,metalness:.25,envMapIntensity:.35,emissive:"#fff",emissiveMap:Ub,emissiveIntensity:.9}),sd=[];{let i=0;for(let t=0;t<64;t++){let e=t/64*6.283+wt()*.06,n=t%2,s=n?36+wt()*9:58+wt()*26,r=n?7+wt()*13:18+wt()*34,a=5+wt()*6,o=Math.cos(e)*s,l=Math.sin(e)*s;if(l>24&&n)continue;let c=new De.BoxGeometry(a,r,a*(.7+wt()*.6)).translate(0,r/2,0),h=c.attributes.uv,u=wt(),f=wt();for(let p=0;p<h.count;p++)h.setXY(p,h.getX(p)*a/14+u,h.getY(p)*r/14+f);let d=new De.Mesh(c,Fb);d.position.set(o,-.1,l),d.rotation.y=wt()*.5-e,ei.add(d),sd.push({m:d,x:o,z:l,h:r,near:n,fall:0,a:e}),i++}}var xm=i=>{let t=null,e=1e9;for(let n of sd)if(n.near&&!n.fall){let s=Math.hypot(n.x-i.x,n.z-i.z);s<e&&(e=s,t=n)}if(t){t.fall=.001;let n=yt(t.x,t.h*.4,t.z);vt.smoke(n,16,"#6b6078",6,9,{l:2}),vt.rubble(n,22,17,2.4),vt.fire(n,9,4,10),qt.play("boom",.7,1.15)}},Ob=(i,t,e)=>{let n={};for(let s of new Set([...Object.keys(i),...Object.keys(t)])){let r=i[s]||[0,0,0],a=t[s]||[0,0,0];n[s]=[0,1,2].map(o=>r[o]+(a[o]-r[o])*e)}return n},wx=i=>{let t={};for(let e in i){let n=e.length===3&&e.endsWith("L")?e.slice(0,2)+"R":e.length===3&&e.endsWith("R")?e.slice(0,2)+"L":e;t[n]=[i[e][0],-i[e][1],-i[e][2]]}return t},ps={hero:sx.hero,guard:{hip:[6,-26,0],waist:[6,8,0],chest:[8,14,0],head:[-10,8,0],shL:[-58,0,16],elL:[-88,0,-14],shR:[-34,0,-22],elR:[-104,0,18],thL:[-32,0,14],knL:[36,0,-4],anL:[-8,0,-8],thR:[14,-14,-18],knR:[26,0,4],anR:[-30,0,10]},dash:{hip:[34,0,0],waist:[12,0,0],chest:[10,0,0],head:[-44,0,0],shL:[48,0,26],elL:[-24,0,0],shR:[48,0,-26],elR:[-24,0,0],thL:[-74,0,6],knL:[52,0,0],anL:[0,0,0],thR:[22,0,-6],knR:[34,0,0],anR:[20,0,0]},windL:{hip:[6,34,0],waist:[4,18,0],chest:[4,30,0],head:[-8,-44,0],shL:[42,0,34],elL:[-118,0,0],shR:[-62,0,-14],elR:[-70,0,0],thL:[-18,0,16],knL:[34,0,0],anL:[-14,0,-8],thR:[-6,0,-18],knR:[30,0,0],anR:[-22,0,8]},punchL:{hip:[14,-34,0],waist:[8,-18,0],chest:[10,-30,0],head:[-14,48,0],shL:[-96,0,4],elL:[-2,0,0],shR:[26,0,-26],elR:[-112,0,0],thL:[-52,0,12],knL:[50,0,0],anL:[-6,0,-6],thR:[30,0,-16],knR:[14,0,0],anR:[-24,0,8]},upWind:{hip:[26,30,0],waist:[16,16,0],chest:[18,22,0],head:[-30,-30,0],shL:[24,0,24],elL:[-84,0,0],shR:[-50,0,-20],elR:[-80,0,0],thL:[-62,0,18],knL:[84,0,0],anL:[-26,0,-8],thR:[-28,0,-18],knR:[78,0,0],anR:[-40,0,8]},upper:{hip:[-8,-36,0],waist:[-12,-16,0],chest:[-22,-24,0],head:[-14,40,0],shL:[-172,0,0],elL:[-22,0,0],shR:[34,0,-22],elR:[-60,0,0],thL:[-64,0,8],knL:[92,0,0],anL:[20,0,0],thR:[12,0,-6],knR:[10,0,0],anR:[34,0,0]},kick:{hip:[-24,56,0],waist:[-6,10,0],chest:[-6,14,0],head:[16,-60,0],shL:[-20,0,46],elL:[-70,0,0],shR:[-56,0,-30],elR:[-84,0,0],thL:[-104,0,34],knL:[4,0,0],anL:[20,0,0],thR:[22,0,-14],knR:[8,0,0],anR:[-6,0,8]},tuck:{hip:[24,0,0],waist:[26,0,0],chest:[26,0,0],head:[22,0,0],shL:[-68,0,14],elL:[-96,0,0],shR:[-68,0,-14],elR:[-96,0,0],thL:[-112,0,10],knL:[118,0,0],thR:[-112,0,-10],knR:[118,0,0],anL:[20,0,0],anR:[20,0,0]},air:{hip:[-6,14,0],waist:[-6,0,0],chest:[-14,0,0],head:[6,0,0],shL:[-34,0,78],elL:[-30,0,0],shR:[-20,0,-78],elR:[-30,0,0],thL:[-66,0,12],knL:[88,0,0],anL:[26,0,0],thR:[18,0,-14],knR:[44,0,0],anR:[36,0,0]},up:{hip:[-10,0,0],waist:[-14,0,0],chest:[-20,0,0],head:[16,0,0],shL:[-196,0,-8],elL:[-34,0,0],shR:[-196,0,8],elR:[-34,0,0],thL:[-30,0,10],knL:[72,0,0],thR:[24,0,-12],knR:[60,0,0],anL:[30,0,0],anR:[30,0,0]},down:{hip:[30,10,0],waist:[22,6,0],chest:[26,10,0],head:[-34,0,0],shL:[-40,0,-12],elL:[-8,0,0],shR:[-34,0,12],elR:[-14,0,0],thL:[-84,0,16],knL:[78,0,0],anL:[-20,0,-8],thR:[16,0,-18],knR:[62,0,0],anR:[-30,0,8]},crouch:{hip:[18,0,0],waist:[12,0,0],chest:[10,0,0],head:[-28,0,0],shL:[22,0,34],elL:[-92,0,-10],shR:[22,0,-34],elR:[-92,0,10],thL:[-62,0,26],knL:[86,0,0],anL:[-42,0,-20],thR:[-62,0,-26],knR:[86,0,0],anR:[-42,0,20]},gather:{hip:[8,40,0],waist:[4,14,0],chest:[4,24,0],head:[-6,-66,0],shL:[-8,0,-14],elL:[-96,0,-20],shR:[22,0,-14],elR:[-86,0,24],thL:[-44,0,24],knL:[58,0,0],anL:[-20,0,-18],thR:[-26,0,-26],knR:[58,0,0],anR:[-34,0,18]},beam:{hip:[14,0,0],waist:[6,0,0],chest:[4,0,0],head:[-18,0,0],shL:[-104,0,-20],elL:[-8,0,0],shR:[-104,0,20],elR:[-8,0,0],thL:[-58,0,18],knL:[56,0,0],anL:[-10,0,-10],thR:[30,0,-18],knR:[18,0,0],anR:[-30,0,10]},hurt:{hip:[-18,14,0],waist:[-18,10,0],chest:[-24,16,0],head:[-34,10,0],shL:[-58,0,58],elL:[-30,0,0],shR:[-44,0,-66],elR:[-40,0,0],thL:[-34,0,16],knL:[26,0,0],anL:[18,0,-8],thR:[10,0,-20],knR:[30,0,0],anR:[-8,0,8]},gut:{hip:[30,0,0],waist:[26,0,0],chest:[28,0,0],head:[20,0,0],shL:[-72,0,12],elL:[-34,0,0],shR:[-72,0,-12],elR:[-34,0,0],thL:[-60,0,12],knL:[40,0,0],thR:[-46,0,-14],knR:[44,0,0],anL:[0,0,0],anR:[0,0,0]},win:{hip:[0,-12,0],waist:[-4,0,0],chest:[-10,6,0],head:[-14,8,0],shL:[-176,0,16],elL:[-8,0,0],shR:[16,0,-38],elR:[-88,0,30],thL:[-8,0,15],knL:[8,0,0],anL:[0,0,-12],thR:[2,-8,-17],knR:[6,0,0],anR:[-6,0,12]},boss:{hip:[8,14,0],waist:[8,6,0],chest:[12,6,0],head:[-18,-18,0],shL:[-24,0,34],elL:[-58,0,-10],shR:[-6,0,-38],elR:[-46,0,8],thL:[-26,0,22],knL:[36,0,0],anL:[-14,0,-16],thR:[2,-10,-24],knR:[30,0,0],anR:[-26,0,16]},roar:{hip:[4,0,0],waist:[2,0,0],chest:[-6,0,0],head:[2,0,0],shL:[-34,0,74],elL:[-72,0,0],shR:[-34,0,-74],elR:[-72,0,0],thL:[-26,0,26],knL:[40,0,0],anL:[-10,0,-20],thR:[-18,0,-28],knR:[40,0,0],anR:[-18,0,20]},point:{hip:[8,10,0],waist:[6,10,0],chest:[6,20,0],head:[-10,-28,0],shL:[18,0,30],elL:[-80,0,0],shR:[-92,0,-4],elR:[-6,0,0],thL:[-24,0,22],knL:[32,0,0],anL:[-12,0,-16],thR:[4,0,-24],knR:[26,0,0],anR:[-24,0,16]}};ps.windR=wx(ps.windL);ps.punchR=wx(ps.punchL);var Bb=(i,t,e)=>{let n=Math.sin(t),s=Math.cos(t),r=i.A;if(i.kind==="dino")Vf({J:r},{neck:[-8+n*2-e*14,0,0],head:[14+s*2-e*16,0,0],jaw:[10+e*34,0,0],body:[-e*10,n*2,n*1.5],t1:[6,n*9,0],t2:[3,Math.sin(t-.6)*11,0],t3:[-5,Math.sin(t-1.2)*13,0],t4:[-8,Math.sin(t-1.8)*15,0],thL:[n*34-4,0,0],thR:[-n*34-4,0,0],knL:[Math.max(0,s)*40,0,0],knR:[Math.max(0,-s)*40,0,0],anL:[-n*24-Math.max(0,s)*24,0,0],anR:[n*24-Math.max(0,-s)*24,0,0],arL:[n*14,0,0],arR:[-n*14,0,0]}),r.body.position.y=4.1+Math.abs(s)*.3;else if(i.kind==="tiger"){let a=Math.max(0,s)*36,o=Math.max(0,-s)*36;Vf({J:r},{body:[-e*8,n*1.5,0],neck:[-4-e*10,0,0],head:[6-e*14,0,0],jaw:[e*36,0,0],t1:[26+s*4,n*12,0],t2:[-14,Math.sin(t-.7)*16,0],t3:[-22,Math.sin(t-1.4)*18,0],fL:[n*32,0,0],fR:[-n*32,0,0],fkL:[-a,0,0],fkR:[-o,0,0],fpL:[-n*32+a,0,0],fpR:[n*32+o,0,0],thL:[-n*32,0,0],thR:[n*32,0,0],knL:[o,0,0],knR:[a,0,0],anL:[n*32-o,0,0],anR:[-n*32-a,0,0]}),r.body.position.y=3.75+Math.abs(s)*.3}},Kc=5,vx=yt(),zb=new De.Quaternion,NT=yt(0,1,0),ed=class{constructor(t,e,n,s,r){this.b=t,this.s=e,this.home=s,this.base=r,this.root=new De.Group,this.piv=new De.Group,this.piv.position.y=Kc,this.root.add(this.piv),this.piv.add(t.g),t.g.position.y=-Kc,this.root.scale.setScalar(e),this.root.rotation.y=n,this.p=this.root.position,this.p.set(s,0,0),ei.add(this.root),this.blob=new De.Mesh(new De.PlaneGeometry(12,9).rotateX(-Math.PI/2),new De.MeshBasicMaterial({map:Nb,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1})),ei.add(this.blob),this.cur=r,this.from=r,this.to=r,this.pt=1,this.pd=1,this.pe=Wt.out,this.k=1,this.flash=0,this.shiver=0,this.breath=1,this.w=0,this.speed=0,this.roarK=0,this.vx=0,this.sh=px(t,ei),this.sh.color=t.pal.glow,this.id=wt()*9,this.gear=[],this.spin=[],this.gs=1,this.fc=new De.Color("#fff")}pose(t,e=.15,n=Wt.out){return this.from=this.cur,this.to=ps[t]||t,this.pt=0,this.pd=e,this.pe=n,this}step(t,e){let n=this.b;if(this.dead)return this.scatter(t);this.pt=Math.min(1,this.pt+t/this.pd),this.cur=Ob(this.from,this.to,this.pe(this.pt));let s={...this.cur},r=Math.sin(e*2.6+this.id)*this.breath;for(let[h,u]of[["chest",2.2],["shL",-1.8],["shR",-1.8],["thL",-1.4],["thR",-1.4],["knL",2.6],["knR",2.6]])s[h]=[(s[h]?.[0]||0)+r*u,s[h]?.[1]||0,s[h]?.[2]||0];Vf(n,s),this.vx&&(this.p.x+=this.vx*t,this.vx*=Math.exp(-5*t),this.p.y<.3&&Math.abs(this.vx)>4&&wt()<.6&&(vt.smoke(yt(this.p.x,.2,this.p.z),1,"#7a7088",2,4),vt.sparks(yt(this.p.x,.15,this.p.z+(wt()-.5)*3),3,"#ffb040",14)),Math.abs(this.vx)<.3&&(this.vx=0)),n.J.root.position.y=-.09,n.g.updateMatrixWorld(!0);let a=Math.min(n.g.worldToLocal(n.J.anL.getWorldPosition(vx)).y,n.g.worldToLocal(n.J.anR.getWorldPosition(vx)).y);if(n.J.root.position.y+=.56-a,this.k<1)if(this.w+=t*(4+this.speed*13),n.kind==="dino"||n.kind==="tiger")Bb(n,this.w,this.roarK);else{for(let h of n.L)for(let u of h.wheels||(h.wheel?[h.wheel]:[]))u.rotation.z-=t*(4+this.speed*40)*Math.sign(u.rotation.y);n.A.root.position.y=(n.kind==="rocket"?.8:0)+Math.sin(e*40)*.02,n.A.root.rotation.x=-this.speed*.05}let o=this.shiver*.16;n.g.position.set((wt()-.5)*o,-Kc,(wt()-.5)*o),this.shiver=Math.max(0,this.shiver-t*2.4),ix(n,this.k),this.sh.shade(),this.flash=Math.max(0,this.flash-t*6.5);for(let h of["main","sub","trim","gold","dark","chrome","steel"]){let u=n.mt[h];u?.emissive&&u.emissive.copy(this.fc).multiplyScalar(this.flash*1.1)}let l=this.k>.85?this.gs:0;for(let h of this.gear)h.v=Ve(h.v,h.on?l:0,1-Math.exp(-14*t)),h.o.visible=h.v>.02,h.o.scale.setScalar(Math.max(.001,h.v*(h.big||1)));for(let h of this.spin)h.o.rotation.x+=h.v[0]*t,h.o.rotation.y+=h.v[1]*t,h.o.rotation.z+=h.v[2]*t;this.sh.step(t,e);let c=Math.max(0,1-this.p.y/26);this.blob.position.set(this.p.x,.05,this.p.z),this.blob.scale.setScalar(this.s*(1.5-c*.5)),this.blob.material.opacity=c}at(t,e=0,n=0,s=0){return this.b.J[t].localToWorld(yt(e,n,s))}get mid(){return yt(this.p.x,this.p.y+Kc*this.s*1.15,this.p.z)}wear(t,e,n,s=!0,r=1){let a=ox[e];if(!a)return[];fo(uo({...n,...a.own}));let o=[];for(let[l,c,h,u]of a.make()){if(l==="pet")continue;let f=new De.Group,[d,p,v,m=0,g=0,y=0]=c==="hat"?ax(this.b.kind):c;f.position.set(d,p,v),f.rotation.set(m*ie,g*ie,y*ie),f.add(h),this.b.J[l].add(f);let T={slot:t,o:f,v:0,on:s,big:r};this.gear.push(T),o.push(T),u&&this.spin.push({o:h,v:u})}return o}shatter(t=26){this.dead=1,this.sh.aura=0,this.blob.visible=!1,this.b.g.updateMatrixWorld(!0);let e=this.mid;this.bits=this.b.L.map(n=>{let s=n.o.matrixWorld.clone();ei.attach(n.o),n.o.matrixAutoUpdate=!0,s.decompose(n.o.position,n.o.quaternion,n.o.scale);let r=n.o.position.clone().sub(e).add(yt(wt()-.5,wt()*.8,wt()-.5).multiplyScalar(3)).normalize();return{o:n.o,v:r.multiplyScalar(t*(.5+wt()*.9)).add(yt(0,11,0)),w:yt(wt()-.5,wt()-.5,wt()-.5).normalize(),r:4+wt()*12,l:4}})}scatter(t){this.sh.shade();for(let e of this.bits)e.v.y-=30*t,e.o.position.addScaledVector(e.v,t),e.o.quaternion.premultiply(zb.setFromAxisAngle(e.w,e.r*t)),e.o.position.y<.7&&e.v.y<0?(e.o.position.y=.7,e.v.y<-6&&(vt.sparks(e.o.position,5,"#ffb040",12),qt.play("clank",.16,.6+wt()*.6)),e.v.y*=-.35,e.v.x*=.6,e.v.z*=.6,e.r*=.5):wt()<t*9&&e.v.length()>9&&vt.smoke(e.o.position,1,"#3a3644",1.2,1)}drop(){for(let t of this.bits||[])t.o.removeFromParent();this.root.removeFromParent(),this.blob.removeFromParent(),this.sh.dispose(),this.root.traverse(t=>t.geometry?.dispose())}},Qc=0,gs=0,Js=1;var yo=0,L,dt,Gn={on:!1},Yr=[],_m=0,ze=i=>new Promise(t=>Yr.push({t:0,d:i,r:t})),Ue=(i,t,e=Wt.io)=>new Promise(n=>{t(0),Yr.push({t:0,d:i,f:t,e,r:n})}),Tx=(i,t,e)=>{Ue(t,i,e)},En=i=>{yo=Math.min(1.25,Math.max(yo,i))},me={blur:0,lines:0,flash:0,dark:0,night:0},nd=(i="#fff",t=.5)=>{th.u.fc.value.set(i),me.flash=Math.max(me.flash,t*Sm)},ae={p:yt(-20,8,16),l:yt(3,6,0),f:40,roll:0,fk:0,lift:0,drift:1,cp:yt(),cl:yt()};ae.cp.copy(ae.p);ae.cl.copy(ae.l);var vm=0,Fe=(i,t,e=40,n=0,s=Wt.io,r=0)=>{let a=++vm,o=ae.p.clone(),l=ae.l.clone(),c=ae.f,h=ae.roll;return ae.follow=null,i=yt(...i),t=yt(...t),n?Ue(n,u=>{a===vm&&(ae.p.lerpVectors(o,i,u),ae.l.lerpVectors(l,t,u),ae.f=Ve(c,e,u),ae.roll=Ve(h,r,u))},s):(ae.p.copy(i),ae.l.copy(t),ae.f=e,ae.roll=r,Promise.resolve())},xs=(i,t,e=0)=>{vm++,ae.follow=i,ae.f=t,ae.roll=e;let[n,s]=i();ae.p.copy(n),ae.l.copy(s)},Mo=(i=.8)=>Fe([-21,9.4,19.5],[1.2,6.6,-1],42,i),Ax=i=>{let t=i.clone().project(Zn);return[(t.x+1)/2,(1-t.y)/2]};function Zs(i,t,e={}){let n=e.c||L.b.pal.glow,s=[0,.085,.15,.24][t],r=dt;gs=Math.max(gs,s*(Sm<1?.5:1)),En([0,.5,.85,1.2][t]),me.blur=Math.max(me.blur,[0,.03,.07,.13][t]),Zn.updateMatrixWorld();let[a,o]=Ax(i);th.u.ctr.value.set(a,1-o),ae.fk=[0,2,5,8][t],t>1&&nd(e.fl||"#fff",[0,0,.08,.18][t]),vt.star(i,[0,5.5,8,12][t],"#ffe08a",[0,.12,.17,.24][t]),vt.ring(i,[0,6,11,18][t],n,.3),vt.sparks(i,[0,34,70,130][t],"#ffb648",[0,30,42,56][t],{dir:yt(e.dx??1,.25,0)}),vt.sparks(i,[0,12,24,44][t],n,[0,22,32,44][t]),t>1&&(vt.fire(i,t*7,2.2*t*.7,13),vt.smoke(i,t*4,"#57506a",2.2,8),vt.rubble(i,t*4,15,.55)),qs(i,"#ffc070",[0,90,180,330][t]),r&&!r.dead&&(r.flash=[0,.35,.5,.65][t],r.shiver=[0,1,1.7,2.4][t],r.fc.set(t>2?"#ffd8b0":"#ffffff"),e.pose!==0&&r.pose(e.pose||"hurt",.05),r.vx=e.vx??[0,6,17,30][t]),qt.play(t>1?"heavy":"hit",[0,.95,1.1,1.25][t],e.r||1),t>1&&qt.play("hit",.8,.8),t>2&&qt.play("boom",.8),Vn.onhit?.({power:t,last:!!e.last,share:e.share||0,x:a,y:o,word:e.word})}var $s=(i,t=8,e=0)=>vt.smoke(yt(i,.3,e),t,"#8b8299",2.4,9),Qi=(i,t=9,e=1)=>{let n=yt(i.p.x,.1,i.p.z);vt.wave(n,t,i===dt?"#ff6a4a":i.b.pal.glow,.5),$s(i.p.x,7*e,i.p.z),En(.28*e),qt.play("step",.9,i===dt?.75:1)},Ex=(i,t,e,n,s=0,r=Wt.lin)=>{let a=i.p.x,o=i.p.y;return Ue(n,l=>{i.p.x=Ve(a,t,l),i.p.y=o*(1-l)+4*e*l*(1-l),i.piv.rotation.x=s*6.2832*l},r).then(()=>{i.p.y=0,i.piv.rotation.x=0})},kb=i=>Ue(.5,(t=>e=>{i.p.x=Ve(t,i.home,e)})(i.p.x)),rd=async()=>{if(L.pose("guard",.25),dt&&!dt.dead&&(dt.pose("boss",.4),Math.abs(dt.p.x-dt.home)>.4)){let i=dt.p.x,t=0;await Ue(.55,e=>{dt.p.x=Ve(i,dt.home,e),dt.p.y=Math.abs(Math.sin(e*6.28))*.4,e>.5*t+.24&&(t++,qt.play("step",.6,.8),En(.18),$s(dt.p.x,3))}),dt.p.y=0}},yx=i=>{for(let t of L.gear)t.slot==="blade"&&(t.on=i)};async function Gb(){let i=L.b.pal.glow;L.pose("crouch",.14),Fe([-17,3.4,9],[-6,5,0],46,.18,Wt.out),qt.play("charge",.4,3),L.sh.aura=.9,await ze(.2),qt.play("whoosh",1.2,.9),L.pose("dash",.07),L.sh.on=!0,me.lines=.8,$s(L.p.x,12),vt.wave(L.p,10,i,.4),vt.crack(L.p,3.4,i),En(.4),xs(()=>[yt(L.p.x-6,4.6,11.5),yt(L.p.x+6,6.4,0)],50,.1),await Ue(.2,(s=>r=>{L.p.x=Ve(s,.4,r)})(L.p.x),Wt.in),me.lines=0,L.sh.on=!1,Fe([.5,5.6,22],[5.6,7.2,0],40,.3,Wt.out);let t=async(s,r,a,o)=>{L.pose(s,.07),await ze(.075),qt.play("whoosh",.5,1.8),L.pose(r,.045,Wt.snap),await ze(.045),L.p.x+=.5,Zs(yt(dt.p.x-2.6,a,2.2),1,o),L.p.x=Math.min(L.p.x,dt.p.x-7)};await t("windL","punchL",8,{share:.16,vx:2.5,pose:"hurt",r:1.05}),await ze(.07),await t("windR","punchR",7,{share:.16,vx:2.5,pose:"gut",r:1.12}),await ze(.06),Fe([9,3.6,21],[6.5,7.6,0],44,.12,Wt.out,-.07),await t("windL","punchL",8.6,{share:.16,vx:2.5,r:1.2}),await ze(.05),await t("windR","kick",6.8,{share:.2,vx:5,pose:"gut",r:.9}),await ze(.1),L.pose("upWind",.13),Fe([-1,1.8,18],[6.6,9,0],50,.2,Wt.out,.1),await ze(.16),qt.play("whoosh",1,1.1),L.pose("upper",.05,Wt.snap),L.sh.on=!0;let e=L.p.x;Tx(s=>{L.p.y=Math.sin(s*Math.PI)*6,L.p.x=e+s*1.2},.62,Wt.lin),await ze(.05),vt.arc(yt(L.p.x+2.5,7,1),0,0,-.6,1,i,.3),Zs(yt(dt.p.x-2,9.5,2.4),2,{share:.32,vx:9,last:!0});let n=dt.p.x;qt.play("roar",.4,1.4),await Ue(.62,s=>{dt.p.y=Math.sin(s*Math.PI)*5,dt.piv.rotation.x=-Math.sin(s*Math.PI)*.7},Wt.lin),dt.p.y=0,dt.piv.rotation.x=0,L.p.y=0,L.sh.on=!1,Qi(dt,14,1.6),vt.crack(dt.p,4.4,"#ff5a2a"),L.pose("tuck",.1),Mo(.6),await Ex(L,L.home,5.5,.5,-1),L.sh.aura=0,Qi(L,7),await rd()}async function Vb(){let i=L.b.pal.glow;L.pose("crouch",.18),yx(!0),L.sh.aura=1.1,qt.play("charge",.6,2),Fe([-15,2,9.5],[-8,6.5,0],44,.3,Wt.out);for(let n=0;n<5;n++)vt.zap(L.at("haL"),L.at("haL",0,0,6),i,.09,7,1.3),await ze(.07);qt.play("whoosh",1.2,.8),vt.wave(L.p,12,i,.45),vt.crack(L.p,4,i),$s(L.p.x,14),En(.5),L.sh.on=!0,me.lines=.6,L.pose("up",.16);let t=15,e=L.p.x;xs(()=>[yt(-13,2.4,13),yt(L.p.x+2,L.p.y+6,0)],56,-.08),await Ue(.42,n=>{L.p.x=Ve(e,1,n),L.p.y=t*Wt.out(n),L.piv.rotation.x=6.2832*Wt.out(n)},Wt.lin),L.piv.rotation.x=0,me.lines=0,Js=.16,Fe([-9,23,14],[4,18.5,0],42,.12,Wt.out,.12),qt.play("ting",.9),vt.star(L.at("haL",0,0,5.4),6,"#fff",.3),await ze(.11),Js=1,me.lines=1,L.pose("down",.1,Wt.in),qt.play("slash",1.2),xs(()=>[yt(-5,4.5,17),yt(L.p.x+4,L.p.y*.6+6,0)],50,-.05),await Ue(.13,n=>{L.p.y=t*(1-n),L.p.x=Ve(1,3.6,n)},Wt.in),L.p.y=0,me.lines=0,vt.arc(yt(5.4,7.6,1.5),0,.2,-1.35,1.15,i,.34),vt.arc(yt(5.4,7.6,1.2),0,.3,-1.25,1.35,"#ffffff",.22),vt.crack(yt(7,0,0),7,i),vt.wave(yt(6,0,0),24,i,.6),vt.rubble(yt(6.5,.4,0),26,22,1),Zs(yt(dt.p.x-1.8,8,2.6),3,{share:.6,vx:24}),await ze(.34),L.pose("windL",.1),await ze(.12),Fe([3,3,18],[12,7,0],42,.18,Wt.out,.08),qt.play("slash",1,1.25),L.pose("dash",.05),await Ue(.11,(n=>s=>{L.p.x=Ve(n,dt.p.x-6,s)})(L.p.x)),L.pose("punchL",.05,Wt.snap),vt.arc(yt(dt.p.x-1.5,7,2),0,0,1,1.1,"#fff",.3),vt.arc(yt(dt.p.x-1.5,7,2.3),0,0,-.9,1.1,i,.34),Zs(yt(dt.p.x-1.6,7.6,2.6),2,{share:.4,vx:15,last:!0,pose:"gut"}),L.sh.on=!1,await ze(.45),qt.play("roar",.4,1.3),L.pose("tuck",.1),Mo(.7),await Ex(L,L.home,8,.6,-2),Qi(L,8),yx(!1),L.sh.aura=0,await rd()}async function Hb(){let i=L.b.pal.glow;L.pose("crouch",.2),L.sh.aura=1.3,qt.play("charge",.8,1.3);let[t]=[L.p.x];Fe([t+15,5,9],[t,7,0],38,0,Wt.out,.1),Fe([t+12,6.6,7],[t,8,0],36,1.1,Wt.out,.03),me.night=1,me.lines=.7,Vn.oncut?.(!0);for(let d=0;d<9;d++){for(let p=0;p<5;p++){let v=wt()*6.28,m=yt(t+Math.cos(v)*7,1+wt()*12,Math.sin(v)*7);vt.add(m,i,{v:L.mid.sub(m).multiplyScalar(2.6),t:Jc,s:.1,st:.08,l:.36,b:3})}vt.zap(L.at("haL"),L.at("haR"),i,.08,8,1.6),await ze(.12)}Vn.oncut?.(!1),me.lines=0;let e=t;qt.play("morph",.9,1.2),Fe([t-11,3.2,8.5],[t+4,4,0],52,.3,Wt.out),L.sh.aura=.5,await Ue(.42,d=>{L.k=1-d},Wt.lin),L.k=0,L.speed=1,L.roarK=1,qt.play("engine",1),Qi(L,10),await Ue(.34,d=>{L.p.x=t-2.5*d,L.b.g.position.y=-Kc,wt()<.8&&($s(L.p.x-3,2),vt.sparks(yt(L.p.x-3,.3,0),4,"#ffb040",20,{dir:yt(-1,.2,0)}))},Wt.out),qt.play("whoosh",1.5,.7),L.sh.on=!0,me.lines=1,me.blur=.12,En(.6),vt.wave(L.p,15,i,.5),xs(()=>[yt(L.p.x-9,3,7),yt(L.p.x+9,5,0)],64,-.12),await Ue(.42,d=>{L.p.x=Ve(t-2.5,4.2,d);for(let p of[1,-1])vt.add(yt(L.p.x-3,.8,p*1.8),wt()<.5?"#ff8a20":i,{v:yt(-20,3+wt()*4,p*3),t:Jf,s:1.1,grow:2.4,l:.4,b:2,drag:2})},Wt.in),me.lines=0,Fe([2,2,17],[8,9,0],52,0,Wt.out,.1),Zs(yt(7,5.4,2),3,{share:.4,vx:7,word:"CRASH!"}),vt.boom(yt(7.5,5,0),.9),qt.play("roar",.5,1.5);let s=dt.p.x,r=Ue(1.5,d=>{dt.p.y=17*Math.sin(Math.min(1,d*1.25)*Math.PI/2),dt.piv.rotation.x=-d*7.5},Wt.lin),a=L.p.x;L.speed=.4,await Ue(.2,d=>{L.p.x=Ve(a,s+1,d)},Wt.out),await ze(.06),qt.play("morph",1,1.6),qt.play("whoosh",1,1),xs(()=>[yt(-5,7+L.p.y*.55,21),yt(8,5+L.p.y*.8,0)],52,.06),L.pose("air",.1);let o=L.p.x;await Ue(.62,d=>{L.k=Mm(d*1.6),L.p.y=25*Wt.out(d),L.p.x=Ve(o,s-1.5,d),L.piv.rotation.x=-6.2832*d},Wt.lin),L.k=1,L.piv.rotation.x=0,L.roarK=0,L.speed=0,Js=.2,L.pose("up",.05),qt.play("ting",1),Fe([L.p.x-9,L.p.y+11,17],[L.p.x+1,L.p.y+3,0],46,.1,Wt.out,-.14),vt.star(L.at("haL"),7,"#fff",.35),await ze(.12),Js=1,await r,L.pose("down",.06,Wt.snap),Zs(yt(dt.p.x-.5,dt.p.y+9,1),3,{share:.3,vx:0,word:"BAM!",pose:"gut"}),me.lines=1;let l=dt.p.y,c=L.p.y;Fe([-7,3.4,20],[8,8,0],50,.1,Wt.out),await ze(.06),qt.play("whoosh",1.4,.8),await Ue(.17,d=>{dt.p.y=l*(1-d),L.p.y=Ve(c,5,d)},Wt.in),dt.p.y=0,dt.piv.rotation.x=0,me.lines=0;let h=yt(dt.p.x,.3,0);vt.crack(h,11,"#ff6a20"),vt.wave(h,34,"#ffb060",.8),vt.wave(h,22,i,.55),vt.rubble(h,44,27,1.5),vt.boom(h,1.35),Zs(yt(dt.p.x,3,1),3,{share:.3,vx:6,last:!0,word:"KABOOM!",pose:"gut"}),xm(yt(30,0,-8)),L.pose("air",.1),await ze(.5),L.pose("tuck",.1),Mo(.9);let u=L.p.y,f=L.p.x;await Ue(.7,d=>{L.p.x=Ve(f,L.home,d),L.p.y=u*(1-d)+30*d*(1-d),L.piv.rotation.x=-12.566*d},Wt.lin),L.p.y=0,L.piv.rotation.x=0,L.sh.on=!1,Qi(L,11,1.4),L.sh.aura=0,me.night=0,await rd()}async function Wb(){let i=L.b.pal.glow;me.night=1;let t=L.p.x;L.pose("gather",.3),L.sh.aura=1.5,Fe([t-6,4,10],[t+2,6.4,0],40,.5),Vn.oncut?.(!0),qt.play("charge",1,.8);let e=0,n=()=>L.at("haL").lerp(L.at("haR"),.5);await Ue(1.7,l=>{e=l;let c=n();vt.add(c,i,{s:1+l*3.4,t:Wr,l:.08,b:3,fix:1}),vt.add(c,"#fff",{s:.5+l*1.4,t:Wr,l:.08,b:4,fix:1});for(let h=0;h<3;h++){let u=yt(wt()-.5,wt()-.3,wt()-.5).normalize().multiplyScalar(8+wt()*5),f=c.clone().add(u);vt.add(f,wt()<.3?"#fff":i,{v:u.multiplyScalar(-2.7),t:Jc,s:.09,st:.07,l:.36,b:3})}wt()<.5&&vt.zap(c,c.clone().add(yt((wt()-.5)*9,(wt()-.5)*7,(wt()-.5)*9)),i,.08,7,1.4),En(.2+l*.4),qs(c,i,60+l*150),wt()<.25&&vt.rubble(yt(t+(wt()-.5)*8,.3,(wt()-.5)*8),1,9,.5)},Wt.in),Vn.oncut?.(!1),L.pose("beam",.07,Wt.snap),qt.play("boom",1),qt.play("beam",1.2),nd(i,.3),En(1.2),vt.crack(L.p,7,i),vt.wave(L.p,24,i,.6),dt.pose("hurt",.08),dt.vx=0,Fe([.5,3.4,27],[1.5,7.6,0],47,.1,Wt.out,.05);let s=0,r=dt.p.x;setTimeout(()=>{},0);let a=Ue(2.2,l=>{let c=n(),h=yt(dt.p.x+.5,7.6,0),u=Math.min(1,l*14),f=l>.9?(1-l)/.1:1,d=(1.35+Math.sin(Qc*60)*.16)*f;c.x+=1.2,vt.beam(c,c.clone().lerp(yt(48,8.2,0),u),Math.max(.01,d),i),vt.add(c,"#fff",{s:4.4*f,t:Wr,l:.07,b:3,fix:1}),vt.star(h,5+wt()*5,"#fff",.07),vt.sparks(h,5,wt()<.5?i:"#ffd080",44,{dir:yt(1.4,.2,0)}),wt()<.4&&vt.fire(h,2,3,14),dt.shiver=2,dt.flash=.06+wt()*.16,dt.p.x=r+l*5,$s(dt.p.x-2,1),En(.65),me.blur=Math.max(me.blur,.035),qs(h,i,220),l*9>s&&(s++,qt.play("hit",.4,.8+wt()*.4),Vn.onhit?.({power:1,share:.06,...(([p,v])=>({x:p,y:v}))(Ax(h.clone().add(yt(0,wt()*4,0))))}))},Wt.lin);await ze(1),Fe([-3,3,17],[11,9,0],48,0,Wt.out,-.08),Fe([0,5,16],[13,9,0],48,1.1,Wt.out,0),await a,vt.beam(yt(),yt(),0),qt.play("roar",.8,1.2),dt.pose("roar",.4),L.pose("hero",.5);for(let l=0;l<9;l++){let c=dt.mid.add(yt((wt()-.5)*6,(wt()-.5)*9,2.5));vt.boom(c,.35),dt.flash=.3,dt.shiver=2,qs(c,"#ffa050",150),qt.play("hit",.8,.7+wt()*.5),En(.4),await ze(.2-l*.012)}Js=.25,me.flash=0,nd("#fff",.7);let o=dt.mid;dt.shatter(30),vt.boom(o,2.4),vt.boom(o.clone().add(yt(0,-4,2)),1.5),vt.crack(yt(dt.p.x,0,0),14,"#ff7a20"),vt.wave(yt(dt.p.x,0,0),46,"#ffd090",1),vt.rubble(o,60,34,1.4),En(1.25),gs=.16,me.blur=.24,qs(o,"#ffb060",700),qt.play("boom",1.5,.8),qt.play("heavy",1.2,.7),qt.play("boom",1,.55,.25),xm(yt(34,0,4)),xm(yt(26,0,-26)),Vn.onhit?.({power:3,share:.5,last:!0,word:"K.O.!",x:.5,y:.4}),Fe([-6,6,30],[6,9,0],48,.5,Wt.out),await ze(.16),Js=1,await ze(1.3),me.night=0,L.sh.aura=.5,dt.bits?.forEach(l=>{l.o.position.z>1||l.o.position.x<3?(l.o.scale.setScalar(1e-4),l.v.set(0,0,0)):l.v.z>0&&(l.v.z*=-.5)}),L.root.rotation.y=-.35,L.pose("win",.35,Wt.back),Fe([t-3,2.6,17],[t+1.5,7,0],42,0),Fe([t+2,4.2,20],[t+.6,6.6,0],42,3,Wt.out),vt.star(L.at("haL"),7,i,.4),qt.play("win",.8),qt.play("ting",.8),vt.wave(L.p,13,i,.6),ym=3}var ym=0;async function Xb(i){if(i%2===0){dt.pose("roar",.25),Fe([-20,6,11],[2,8,0],46,.4,Wt.out),qt.play("roar",.6,1.2),await ze(.42),dt.pose("up",.3),qt.play("whoosh",1,.7);let t=dt.p.x;xs(()=>[yt(-19,4,13),yt(-2,6+dt.p.y*.5,0)],54,.05);let e=0;await Ue(.72,o=>{if(dt.p.x=Ve(t,-3.8,o),dt.p.y=52*o*(1-o),o>.72&&!e){e=1,dt.pose("down",.12,Wt.in),L.pose("dash",.06),L.sh.on=!0,qt.play("whoosh",1.2,1.7),me.lines=.5;let l=L.p.z;Ue(.2,c=>{L.p.z=Ve(0,8.5,c),L.p.x=Ve(L.home,-3,c),L.piv.rotation.z=-.35*Math.sin(c*Math.PI)},Wt.out)}},Wt.lin),dt.p.y=0,me.lines=0,gs=.1,En(1),qt.play("heavy",1.1,.8),qt.play("boom",.6,1.2);let n=yt(-8.4,.3,0);vt.crack(n,7.5),vt.wave(n,24,"#ff7040",.6),vt.rubble(n,26,22,1.1),vt.boom(n,.7),qs(n,"#ff7030",230),Vn.onmiss?.(),await ze(.28),L.sh.on=!1,L.pose("air",.1),Fe([-15,8,19],[-2,5,0],46,.5);let s=L.p.z,r=L.p.x;await Ue(.42,o=>{L.p.z=Ve(s,0,o),L.p.x=Ve(r,-13,o),L.p.y=22*o*(1-o),L.piv.rotation.x=-6.2832*o},Wt.lin),L.p.y=0,L.piv.rotation.x=0,Qi(L,6),L.pose("guard",.2),dt.pose("air",.15),qt.play("whoosh",.8,.8);let a=dt.p.x;await Ue(.55,o=>{dt.p.x=Ve(a,dt.home,o),dt.p.y=18*o*(1-o)},Wt.lin),dt.p.y=0,Qi(dt,11,1.4),kb(L)}else{dt.pose("roar",.25),Fe([-21,7,13],[0,9,0],48,.4,Wt.out),qt.play("roar",.7);for(let s=0;s<6;s++){let r=s%2?1:-1;vt.add(dt.at("back",r*1.24,3.2,-1),"#ff7a20",{v:yt(-4,38,r*3),t:Jf,s:1.6,grow:2.4,l:.5,b:2.4}),qt.play("laser",.5,.8+s*.05),En(.2),await ze(.07)}qt.play("morph",.8,1.4),await Ue(.3,s=>{L.k=1-s},Wt.lin),L.k=0,L.speed=1,qt.play("engine",1,1.1),L.sh.on=!0,xs(()=>[yt(L.p.x-7,5.4,L.p.z+13),yt(L.p.x+3,3,L.p.z*.6)],58,.06);let t=L.p.x,e=L.root.rotation.y,n=0;await Ue(1.5,s=>{let r=s*6.2832,a=t+5*(1-Math.cos(r))*.5+0,o=Math.sin(r)*9,l=a-L.p.x,c=o-L.p.z;if(Math.hypot(l,c)>.01&&(L.root.rotation.y=Math.atan2(l,c)),L.p.x=a,L.p.z=o,s*9>n){n++;let h=yt(a-l*9+(wt()-.5)*7,.3,o-c*9+(wt()-.5)*5);vt.boom(h,.6),vt.crack(h,3.6),vt.rubble(h,8,17,.8),vt.wave(h,9,"#ff7a30",.4),qs(h,"#ff7030",150),En(.6),qt.play("boom",.55,1.4+wt()*.3)}$s(L.p.x,1,L.p.z)},Wt.lin),Vn.onmiss?.(),L.sh.on=!1,L.speed=0,L.p.set(L.home,0,0),L.root.rotation.y=e,qt.play("morph",.8,1.6),Mo(.6),await Ue(.36,s=>{L.k=s,L.p.y=10*s*(1-s)},Wt.lin),L.k=1,Qi(L,7),L.pose("guard",.2)}await Mo(.4),await rd()}async function qb(){dt.p.set(dt.home,62,0),dt.pose("air",.01),L.k=0,L.speed=1,L.p.set(-46,0,0),L.root.visible=!0,Fe([-24,3,15],[-10,5,0],52),qt.play("engine",1,.9),xs(()=>[yt(-20,2.2,13),yt(L.p.x+3,3.4,0)],50,.05),L.sh.on=!0,await Ue(.75,t=>{L.p.x=Ve(-46,-15,t),$s(L.p.x-3,1),vt.sparks(yt(L.p.x-2,.2,(wt()-.5)*4),2,"#ffb040",16)},Wt.lin),L.pose("air",.1),qt.play("morph",1,1),qt.play("whoosh",1,.9),xs(()=>[yt(-17,2.6,21),yt(L.p.x+2,L.p.y*.75+5,0)],48,-.04),await Ue(.8,t=>{L.k=Mm((t-.1)*1.5),L.p.x=Ve(-15,L.home,t),L.p.y=34*t*(1-t),L.piv.rotation.x=6.2832*t},Wt.lin),L.k=1,L.speed=0,L.p.y=0,L.piv.rotation.x=0,L.sh.on=!1,L.pose("hero",.2,Wt.back),Qi(L,12,1.6),vt.crack(L.p,4.5,L.b.pal.glow),gs=.06,Fe([-.5,3,12.5],[L.home,7,0],42,.5,Wt.out,.06),await ze(.95),Fe([-14,2,13],[8,9,0],56,.3,Wt.out),me.night=1,qt.play("whoosh",1,.5),await Ue(.55,t=>{dt.p.y=62*(1-t),vt.fire(yt(dt.p.x,dt.p.y+9,0),2,4,4)},Wt.in),dt.p.y=0,gs=.14;let i=yt(dt.p.x,.3,0);vt.crack(i,11),vt.wave(i,36,"#ff6a40",.8),vt.rubble(i,46,27,1.5),vt.boom(i,1.2),En(1.25),nd("#ffb080",.15),qs(i,"#ff6030",420),qt.play("boom",1.3),qt.play("heavy",1.2,.7),dt.pose("crouch",.05),L.pose("guard",.2),await ze(.6),Fe([1,3.4,9],[8.6,10.6,0],46,.5,Wt.out,.06),dt.pose("roar",.3,Wt.back),qt.play("roar",1.1),En(.5),me.lines=.5,await ze(1.1),me.lines=0,me.night=0,dt.pose("boss",.4)}var Xr=1,Ys=1,qr=Math.min(devicePixelRatio||1,1.6),$f=2,$c=[];function id(){let i=Gn.el.getBoundingClientRect();Xr=Math.max(1,Math.round(i.width)),Ys=Math.max(1,Math.round(i.height)),jc.setPixelRatio(qr),jc.setSize(Xr,Ys,!1),th.size(Xr,Ys,qr),Zn.aspect=Xr/Ys}var Yb=new ResizeObserver(()=>Gn.on&&id());function Rx(i){if(i=Math.min(i,.05),gs>0){gs-=i,Mx(i,0);return}let t=i*Js;Qc+=t;let e=Yr;Yr=[];for(let n of e){n.t+=t;let s=n.d?Math.min(1,n.t/n.d):1;try{n.f?.(n.e(s))}catch(r){console.error(r)}s>=1?n.r():Yr.push(n)}L&&(L.step(t,Qc),Gn.charge!==void 0&&Zb(t)),dt&&dt.step(t,Qc),ym>0&&(ym-=t,wt()<.4&&vt.smoke(yt(12+wt()*8,1,-6+wt()*6),1,"#3b3544",6,6,{l:2.4}),wt()<.3&&vt.fire(yt(10+wt()*12,.6,-5+wt()*5),1,3,4)),wt()<t*9&&vt.add(yt((wt()-.5)*50,wt()*2,(wt()-.5)*34-4),"#ff7a30",{v:yt(1+wt()*2,2+wt()*3,0),s:.16,t:Wr,l:2.6,b:3});for(let n of sd)if(n.fall&&n.fall<1){n.fall=Math.min(1,n.fall+t/1.8);let s=n.fall*n.fall;n.m.position.y=-.1-n.h*.72*s,n.m.rotation.z=Math.sin(n.a*9)*.3*s,n.m.rotation.x=Math.cos(n.a*7)*.25*s,wt()<.5&&vt.smoke(yt(n.x,1,n.z),1,"#6b6078",7,6,{l:1.6})}vt.step(t,Qc),Mx(i,t)}function Zb(i){let t=Gn.charge;if(L.sh.aura=Ve(L.sh.aura,.35+t*1.1,1-Math.exp(-9*i)),wt()<.25+t){let e=wt()*6.28,n=yt(L.p.x+Math.cos(e)*6,wt()*11,Math.sin(e)*6);vt.add(n,L.b.pal.glow,{v:L.mid.sub(n).multiplyScalar(2.2),t:Jc,s:.09,st:.08,l:.42,b:3})}t>.35&&wt()<t*.35&&(vt.zap(L.at("sh"+(wt()<.5?"L":"R")),L.at("an"+(wt()<.5?"L":"R")),L.b.pal.glow,.07,7,1.4),En(.16*t)),t>.6&&wt()<.12&&vt.rubble(yt(L.p.x+(wt()-.5)*7,.2,(wt()-.5)*7),1,7,.35)}var vo=(i,t)=>Math.sin(t*41+i)*.6+Math.sin(t*67+i*3.1)*.4,Pi=0;function Mx(i,t){Pi+=i,yo=Math.max(0,yo-i*1.9);let e=yo*yo*Sm;if(Kf=Math.max(0,Kf*Math.exp(-i*9)-.5),jf.intensity=Kf,me.blur=Math.max(0,me.blur-i*.55),me.flash=Math.max(0,me.flash-i*2.6),ae.fk=Math.max(0,ae.fk-i*34),me.dark=Ve(me.dark,me.night,1-Math.exp(-i*7)),ae.follow){let[o,l]=ae.follow(),c=1-Math.exp(-i*16);ae.p.lerp(o,c),ae.l.lerp(l,c)}let n=Xr/Ys,s=ae.drift;Zn.position.set(ae.p.x+Math.sin(Pi*.5)*.5*s+vo(1,Pi)*e*1.1,Math.max(.6,ae.p.y+Math.sin(Pi*.37)*.3*s+vo(5,Pi)*e*1.1),ae.p.z+vo(9,Pi)*e*.5),Zn.lookAt(ae.l.x+vo(3,Pi)*e*.5,ae.l.y+vo(7,Pi)*e*.5,ae.l.z),Zn.rotateZ(ae.roll+vo(11,Pi)*e*.045);let r=ae.f-ae.fk;n<1.45&&(r=Math.min(88,2*Math.atan(Math.tan(r*ie/2)*Math.min(2.4,1.45/n))/ie)),Zn.fov=r,Zn.aspect=n,ae.lift>.002?Zn.setViewOffset(Xr,Ys,0,Ys*ae.lift,Xr,Ys):Zn.clearViewOffset(),Zn.updateProjectionMatrix();let a=th.u;a.blur.value=me.blur,a.lines.value=Ve(a.lines.value,me.lines,1-Math.exp(-i*20)),a.flash.value=Math.min(.92,me.flash),a.t.value=Pi%100,a.dark.value=0,Qf.material.uniforms.t.value=Pi,Qf.material.uniforms.w.value=me.dark,Qf.position.copy(Zn.position),Sx.emissiveIntensity=.55+me.dark*.7,ms.L.intensity=2.3-me.dark*1.2,Vn.skip||th.render(i)}function Cx(i){if(!Gn.on||Vn.manual)return;let t=(i-_m)/1e3;if(_m=i,!document.hidden&&t>0&&(Rx(t),t<.2&&$c.push(t),$c.length>45)){let e=$c.reduce((n,s)=>n+s)/$c.length;$c.length=0,e>.024&&(qr>1?(qr=Math.max(1,qr-.3),id()):$f===2?($f=1,ms.L.shadow.mapSize.set(1024,1024),ms.L.shadow.map?.dispose(),ms.L.shadow.map=null):$f===1&&e>.032&&($f=0,qr=.8,id()))}requestAnimationFrame(Cx)}var Jb=(i,t,e)=>Wf[e]?{gold:"#ffb924",...Wf[e].c,_:Wf[e]}:Vc[i][((/^lv(\d+)$/.exec(e||"")?.[1]||t||1)-1)%Vc[i].length],$b=["gun","minigun","drill"];Object.assign(Vn,{snd:qt,mount(i){Gn.el=i,i.append(bm),Yb.observe(i),Gn.on=!0,id(),_m=performance.now(),requestAnimationFrame(Cx)},pick(i,t=1,e={}){L?.drop(),dt?.drop(),dt=null,Yr=[],Js=1,gs=0,Object.assign(me,{lines:0,night:0}),vt.beam(yt(),yt(),0);let n=nx(i),s=Jb(i,t,e.color);n.pal=s,G1(n.mt,s,s._?.metal),L=new ed(n,1,.5,-8.6,ps.hero),L.p.set(0,0,0);for(let a of["wing","off","head"])e[a]&&L.wear(a,e[a],s);let r=e.arm&&!$b.includes(e.arm);e.arm&&!r&&L.wear("arm",e.arm,s),L.wear("blade",r?e.arm:"sword",s,!1,1.25),Gn.charge=void 0,ae.lift=.1,Fe([-5,4.4,26],[0,5.6,0],36),L.k=0,L.speed=.1,Tx(a=>{L.k=a},.9,Wt.lin),qt.play("morph",.7),L.pose("hero",.3),ze(.9).then(()=>{Qi(L,9),qt.play("clank",.8,.7)})},async start(){let i=L;i.root.rotation.y=Math.PI/2,i.p.set(i.home,0,0),i.base=ps.guard,dt?.drop(),dt=new ed(hx(),1.32,-Math.PI/2,8.8,ps.boss),dt.sh.color="#ff3018",ae.lift=0;for(let t of sd)t.fall=0,t.m.position.y=-.1,t.m.rotation.x=t.m.rotation.z=0;await qb()},async ask(){Gn.charge=void 0,L.pose("guard",.3),dt.pose("point",.3,Wt.back),Ue(.4,(i=>t=>{ae.lift=Ve(i,0,t)})(ae.lift)),qt.play("step",.5,.8),await Fe([.2,5.4,10.5],[8.4,9.8,0],42,.55,Wt.out,.04)},listen(i=.17){return dt.pose("boss",.5),Ue(.6,(t=>e=>{ae.lift=Ve(t,i,e)})(ae.lift)),Fe([-24,9.4,19],[.6,8.8,-1],43,.7)},hint(){dt.pose("roar",.3),qt.play("roar",.35,1.7),setTimeout(()=>dt?.pose("boss",.4),700)},charge(i){if(i===void 0){Gn.charge=void 0,L&&(L.sh.aura=0);return}Gn.charge===void 0&&(L.pose("crouch",.3),Gn.charge=0),Gn.charge=Mm(i)},talk(i){dt&&!dt.dead&&(dt.b.mt.glow.emissiveIntensity=i?1.7+wt()*3:1.7),i&&(dt.shiver=Math.max(dt.shiver,.16))},async attack(i,t){Gn.charge=void 0,Ue(.25,(e=>n=>{ae.lift=Ve(e,0,n)})(ae.lift)),qt.shout(t),await[Gb,Vb,Hb][i-1]()},async finale(i){Gn.charge=void 0,ae.lift=0,qt.shout(i,1.3),await Wb()},dodge:Xb,async weak(){dt.pose("crouch",.5),dt.shiver=1;for(let i=0;i<4;i++){let t=dt.mid.add(yt((wt()-.5)*5,(wt()-.5)*6,2.5));vt.boom(t,.25),qt.play("hit",.4,1.2),await ze(.14)}Vn.smoky=1,await Fe([-24,9.4,19],[.6,8.8,-1],43,.5)},frames(i,t=1/30){for(let e=0;e<i;e++)Rx(t)},dbg:{get hero(){return L},get boss(){return dt},go:Fe,cam:ae,S:ei,C:Zn,G:jc,fx:vt,smack:Zs,P:ps,wide:Mo,get jobs(){return Yr.length},info:()=>jc.info.render,get dpr(){return qr}}});window.B3=Vn;})();
