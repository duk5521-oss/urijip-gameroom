// 마이크 답이 늦거나, 거절되거나, 화면이 새로 열려도 출동이 되는지 본다. 사용: node mic.mjs
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire('/opt/node-tools/')('playwright'),P=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),TY={js:'text/javascript',mjs:'text/javascript',html:'text/html',json:'application/json'};
const s=http.createServer((q,r)=>{try{const b=fs.readFileSync(P+q.url);r.setHeader('content-type',TY[q.url.split('.').pop()]||'application/octet-stream');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const one=async kind=>{const c=await b.newContext({viewport:{width:640,height:400}}),p=await c.newPage();p.on('pageerror',e=>console.log(kind,'ERR',e.message));
 await p.addInitScript(hz=>{const A=window.AudioContext;window.AudioContext=class extends A{constructor(o){super({sampleRate:hz,...o})}}},+(process.env.HZ||48000)); // 실제 PC와 아이패드는 대개 48000
await p.addInitScript(k=>{let ok;const st=()=>{const a=new AudioContext(),d=a.createMediaStreamDestination(),o=a.createOscillator(),g=a.createGain();g.gain.value=.001;o.connect(g).connect(d);o.start();return d.stream};window.grant=()=>ok(st());
  Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>k==='deny'?Promise.reject(new DOMException('','NotAllowedError')):k==='reload'&&!sessionStorage.r?(sessionStorage.r=1,setTimeout(()=>location.reload(),900),Promise.reject(new DOMException('','NotAllowedError'))):k==='reload'?Promise.resolve(st()):new Promise(r=>ok=r)}})},kind);
 await p.goto(`http://localhost:${s.address().port}/robot-battle/index.html`);const go=()=>p.evaluate(()=>{B3.skip=1;$('start').click()}),home=()=>p.evaluate(()=>[$('home').hidden,$('note').textContent,$('nomic').hidden]);
 const fighting=async()=>{const t=Date.now();while(Date.now()-t<40000){if(await p.evaluate(()=>$('home').hidden))return ((Date.now()-t)/1000).toFixed(1)+'s';await p.waitForTimeout(100)}return 'STUCK'};
 await go();let out='';
 if(kind==='skip'){await p.waitForTimeout(1500);out=JSON.stringify(await home());await p.screenshot({path:'/tmp/mic-skip.png'});await p.evaluate(()=>$('nomic').click())}
 if(kind==='reload'){await p.waitForTimeout(3000);out=JSON.stringify(await home());await go()}
 out+=' 출동 '+await fighting();
 if(kind==='late'){await p.waitForFunction(()=>!$('dock').hidden&&choose,null,{timeout:40000});out+=' mic숨김 '+await p.evaluate(()=>$('mic').hidden);await p.evaluate(()=>grant());await p.waitForTimeout(1500);out+=' 늦은 허용 뒤 '+await p.evaluate(()=>[$('mic').hidden,$('mic').disabled,micOk])}
 if(kind==='reload')out+=' mic '+await p.evaluate(()=>micOk);console.log(kind,out);await c.close()};
await Promise.all(['deny','skip','late','reload'].map(k=>one(k).catch(e=>console.log(k,'FAIL',e.message))));process.exit();
