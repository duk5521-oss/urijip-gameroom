import { robots, robotArt, enemyArt } from './robots.js?v=2';
import { unlockAudio, muteAudio, sound, stopMusic, pumpMusic } from './audio.js?v=3';

const $ = id => document.getElementById(id);
const key = 'robot-guardians-progress-v1';
const fresh = () => ({ selected:0, muted:false, wins:[0,0,0] });
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved) return fresh();
    return {
      selected: robots[saved.selected] ? Number(saved.selected) : 0,
      muted: saved.muted === true,
      wins: robots.map((_,i) => Math.max(0,Math.min(999, Math.floor(Number(saved.wins?.[i])) || 0))),
    };
  } catch { return fresh(); }
}

const progress = loadProgress();
const unit = () => robots[progress.selected];
const level = () => 1 + progress.wins[progress.selected];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const svgIcon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const roster = $('roster');
const hero = $('hero');
const station = $('station');
const stationPanel = $('station-panel');
const moveMarker = $('move-marker');
const targets = $('targets');
const hazards = $('hazards');
const enemyShots = $('enemy-shots');
const effects = $('effects');
const dialog = $('modal');
const warning = $('warning');
const countdown = $('countdown');
const guardBtn = $('guard');
const dashBtn = $('dash-btn');
const powerBtn = $('power');
const attackBtn = $('attack');
const arena = $('arena');
const soundButtons = [...document.querySelectorAll('.sound')];

const waves = [
  { name:'마을 입구', enemies:['scout','scout'] },
  { name:'골목 정찰대', enemies:['scout','scout','scout'] },
  { name:'빠른 습격', enemies:['runner','scout','runner'] },
  { name:'광장 돌파', enemies:['heavy','scout','heavy'] },
  { name:'발전소 습격', enemies:['heavy','runner','scout','heavy'] },
  { name:'협공 경보', enemies:['runner','heavy','runner','scout'] },
  { name:'장갑 부대', enemies:['heavy','heavy','runner','heavy'] },
  { name:'마지막 방어선', enemies:['runner','heavy','runner','heavy','scout'] },
  { name:'왕관 로봇', enemies:['boss','runner','heavy'] },
];
const enemyStats = {
  scout:{hp:22,name:'정찰 로봇',speed:.155,radius:.041,ram:8,windup:.67,shotSpeed:.49,shotDamage:8,spread:[0],reload:3.35},
  runner:{hp:20,name:'질주 로봇',speed:.245,radius:.042,ram:11,windup:.57,shotSpeed:.63,shotDamage:8,spread:[0],reload:3.2},
  heavy:{hp:39,name:'장갑 로봇',speed:.12,radius:.051,ram:14,windup:.86,shotSpeed:.46,shotDamage:11,spread:[0,-.18,.18],reload:3.7},
  boss:{hp:265,name:'왕관 로봇',speed:.15,radius:.073,ram:22,windup:1,shotSpeed:.57,shotDamage:15,spread:[0,-.22,.22],reload:2.85},
};
const entrances = [[.92,.51],[.81,.35],[.91,.73],[.64,.39],[.83,.64]];
const base = {x:.19,y:.51};
const heroRadius = .046;
const baseRadius = .078;
const baseShieldRadius = baseRadius+heroRadius+.024;
const upgrades = ['별빛 배지 장착!','빛나는 배지 장착!','은빛 날개 장착!','별빛 램프 장착!'];
const powerDuration = 12;
const zero = {x:0,y:0};
const keys = new Set();
const directions = {
  ArrowLeft:[-1,0], KeyA:[-1,0], ArrowRight:[1,0], KeyD:[1,0],
  ArrowUp:[0,-1], KeyW:[0,-1], ArrowDown:[0,1], KeyS:[0,1],
};
let state;
let frame = 0;
let mode = 'menu';
let field = {width:1,height:1,scale:1,left:.09,right:.92,top:.32,bottom:.77};

function save() {
  try { localStorage.setItem(key, JSON.stringify(progress)); }
  catch { /* Keep playing when browser storage is disabled. */ }
}
function setText(node, value) {
  if (node.textContent!==value) node.textContent=value;
}
function updateSound() {
  soundButtons.forEach(button => {
    button.innerHTML = svgIcon(progress.muted?'mute':'sound');
    button.setAttribute('aria-label',progress.muted?'소리 켜기':'소리 끄기');
    button.setAttribute('aria-pressed',String(!progress.muted));
  });
  muteAudio(progress.muted);
}
soundButtons.forEach(button => button.addEventListener('click', () => {
  progress.muted = !progress.muted;
  save();
  updateSound();
  unlockAudio();
  sound('select');
}));
updateSound();

function renderRoster() {
  roster.innerHTML = robots.map((robot,i) =>
    '<button type="button" class="robot-card" data-choice="'+i+'" aria-pressed="'+(i===progress.selected)+'" style="--accent:'+robot.accent+';--halo:'+robot.halo+';--shade:'+robot.shade+'">'+
    robotArt(robot,1+progress.wins[i])+'<strong>'+robot.name+'</strong><small>'+robot.move+'</small><span class="level">Lv. '+(1+progress.wins[i])+'</span></button>').join('');
}
roster.addEventListener('click', event => {
  const choice = event.target.closest('[data-choice]');
  if (!choice) return;
  progress.selected = Number(choice.dataset.choice);
  for (const button of roster.children) button.setAttribute('aria-pressed',String(button===choice));
  save();
  unlockAudio();
  sound('select');
});
renderRoster();

function setMode(next) {
  mode=next;
  $('app').dataset.mode=next;
  $('menu').hidden=next!=='menu';
  $('game').hidden=next==='menu';
}
const clamp = (value,min,max) => Math.max(min,Math.min(value,max));
function measure() {
  const width=arena.clientWidth;
  const height=arena.clientHeight;
  if (!width || !height) return;
  field={width,height,scale:Math.min(width,height),left:.09,right:.92,
    top:height<540 && width>height?.32:.34,bottom:height<540?.73:.79};
  if (state?.destination) {
    state.destination=fieldPoint(state.destination.x,state.destination.y);
    place(moveMarker,state.destination);
  }
}
new ResizeObserver(measure).observe(arena);
function unitVector(x,y) {
  const length=Math.hypot(x,y);
  return length?{x:x/length,y:y/length}:zero;
}
function vector(from,to) {
  return {x:(to.x-from.x)*field.width,y:(to.y-from.y)*field.height};
}
function distance(from,to) {
  const {x,y}=vector(from,to);
  return Math.hypot(x,y);
}
function moveBy(point,dir,speed) {
  const next=fieldPoint(point.x+dir.x*speed/field.width,point.y+dir.y*speed/field.height);
  point.x=next.x;
  point.y=next.y;
}
function fieldPoint(x,y) {
  return {x:clamp(x,field.left,field.right),y:clamp(y,field.top,field.bottom)};
}
function place(node,point) {
  node.style.setProperty('--x',point.x*100+'%');
  node.style.setProperty('--y',point.y*100+'%');
}
function pixels(point) {
  return {x:point.x*field.width,y:point.y*field.height};
}
function fill(id,value) {
  const node=$(id);
  const rounded=String(Math.round(clamp(value,0,100)));
  if (node.getAttribute('aria-valuenow')===rounded) return;
  node.style.setProperty('--value',rounded+'%');
  node.setAttribute('aria-valuenow',rounded);
}
function cue(text,duration=1.8) {
  state.cue=text;
  state.cueUntil=state.t+duration;
}
function hud() {
  fill('hp',state.hp);
  fill('core-hp',state.core);
  fill('station-hp',state.core);
  setText($('station-value'),$('station-hp').getAttribute('aria-valuenow')+'%');
  const integrity=state.core<=32?'critical':state.core<=62?'damaged':'stable';
  if (stationPanel.dataset.integrity!==integrity) stationPanel.dataset.integrity=integrity;
  const powered=state.t<state.powerUntil;
  fill('energy',powered?(state.powerUntil-state.t)/powerDuration*100:state.energy);
  const ready=state.energy>=100 && !powered && state.phase==='fight';
  powerBtn.disabled=!ready;
  powerBtn.classList.toggle('ready',ready);
  powerBtn.classList.toggle('transformed',powered);
  setText($('power-label'),powered?'강화 '+Math.ceil(state.powerUntil-state.t)+'초':'변신');

  const guarding=state.t<state.shieldUntil;
  const dashing=state.t<state.dashUntil;
  guardBtn.disabled=state.t<state.nextShield && !guarding;
  guardBtn.classList.toggle('active',guarding);
  guardBtn.setAttribute('aria-pressed',String(guarding));
  dashBtn.disabled=state.t<state.nextDash;
  attackBtn.disabled=state.phase!=='fight' || !state.enemies.length;
  hero.classList.toggle('protected',guarding);
  hero.classList.toggle('dashing',dashing);

  const n=state.phase==='count'?Math.ceil(state.phaseUntil-state.t):0;
  const go=state.phase==='fight' && state.t<state.goUntil;
  countdown.hidden=!n && !go;
  if (n && n!==state.lastCount) {
    state.lastCount=n;
    countdown.dataset.step=String(n);
    setText($('countdown-label'),waves[state.wave].name);
    setText($('countdown-number'),String(n));
    sound('count',n);
  } else if (go) {
    countdown.dataset.step='go';
    setText($('countdown-label'),'');
    setText($('countdown-number'),'출동!');
  }

  const attacks=state.enemies.filter(enemy=>enemy.attack);
  warning.hidden=!attacks.length;
  if (attacks.length) {
    const facility=attacks.some(enemy=>enemy.attack.facility);
    const player=attacks.some(enemy=>!enemy.attack.facility);
    setText(warning,facility?(player?'협공! 날아오는 탄을 조심해요':'발전소를 조준 중! 방패로 탄을 막아요'):'가디언을 조준 중! 옆으로 피해요');
  }
  setText($('cue'),state.t<state.cueUntil?state.cue:'');
}

function clearDestination() {
  if (state) state.destination=null;
  moveMarker.hidden=true;
}
function resetInput() {
  clearDestination();
  keys.clear();
}
function stop() {
  cancelAnimationFrame(frame);
  frame=0;
  stopMusic();
  resetInput();
}
function clearRound() {
  stop();
  arena.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  targets.replaceChildren();
  effects.replaceChildren();
  hazards.replaceChildren();
  enemyShots.replaceChildren();
  hero.className='hero';
  station.classList.remove('station-hit');
}
function stageWave(index) {
  state.wave=index;
  state.phase='count';
  state.phaseUntil=state.t+3;
  state.lastCount=0;
  setText($('wave'),'웨이브 '+(index+1)+' / '+waves.length);
  setText($('wave-name'),waves[index].name);
  arena.dataset.wave=String(index+1);
}
function begin() {
  clearRound();
  if (dialog.open) dialog.close();
  unlockAudio();
  setMode('play');
  measure();
  state={t:0,last:null,hp:100,core:100,energy:0,enemies:[],shots:[],drops:[],
    player:{x:.37,y:.66},destination:null,facing:1,dashDir:{x:1,y:0},dashUntil:0,nextDash:0,
    shieldUntil:0,nextShield:0,powerUntil:0,nextHit:0,nextWarning:0,nextCollision:0,goUntil:0,cue:'',cueUntil:0};
  hero.style.setProperty('--unit-accent',unit().accent);
  renderHero(false);
  place(hero,state.player);
  place(station,base);
  place(stationPanel,base);
  stageWave(0);
  hud();
  arena.focus({preventScroll:true});
  frame=requestAnimationFrame(tick);
}
function renderHero(powered) {
  hero.innerHTML=robotArt(unit(),level(),powered);
  hero.classList.toggle('powered',powered);
  face(state.facing);
}
function face(value) {
  state.facing=value<0?-1:1;
  hero.style.setProperty('--facing',state.facing);
}
function toMenu() {
  clearRound();
  if (dialog.open) dialog.close();
  setMode('menu');
  renderRoster();
  $('start').focus({preventScroll:true});
}
function setModal(title,note,primary,kind) {
  setText($('modal-title'),title);
  setText($('modal-note'),note);
  $('modal-note').hidden=!note;
  setText($('modal-main'),primary);
  $('medal').innerHTML=svgIcon(kind);
  if (!dialog.open) dialog.showModal();
}
function pause() {
  if (mode!=='play') return;
  stop();
  for (const animation of arena.getAnimations({subtree:true})) animation.pause();
  setMode('pause');
  $('reward').hidden=true;
  setModal('잠깐 쉬어요','', '계속하기','pause');
}
function resume() {
  dialog.close();
  unlockAudio();
  setMode('play');
  for (const animation of arena.getAnimations({subtree:true})) animation.play();
  state.last=null;
  arena.focus({preventScroll:true});
  frame=requestAnimationFrame(tick);
}
function finish(won) {
  if (mode!=='play') return;
  stop();
  setMode('result');
  if (won) {
    const i=progress.selected;
    progress.wins[i]=Math.min(999,progress.wins[i]+1);
    save();
    $('reward').innerHTML=robotArt(unit(),level())+'<div class="reward-copy"><strong>'+
      (upgrades[level()-2] ?? '강화 부품 획득!')+'</strong><span>'+unit().name+' · Lv. '+level()+'</span></div>';
  }
  $('reward').hidden=!won;
  const note=won?'':state.core<=0?'발전소가 멈췄어요.':'가디언의 체력이 다했어요.';
  setModal(won?'마을을 지켰다!':'한 번 더 해 볼까?',note,won?'다시 출동':'재도전',won?'gear':'heart');
  sound(won?'win':'lose');
}
$('start').addEventListener('click',begin);
$('pause-btn').addEventListener('click',pause);
$('modal-home').addEventListener('click',toMenu);
$('modal-main').addEventListener('click',()=>mode==='pause'?resume():begin());
dialog.addEventListener('cancel',event=>{
  event.preventDefault();
  if (mode==='pause') resume();
});
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });
window.addEventListener('pagehide',pause);
window.addEventListener('blur',resetInput);

arena.addEventListener('pointerdown',event=>{
  if (mode!=='play' || event.button!==0 || event.target.closest('button, a')) return;
  const rect=arena.getBoundingClientRect();
  keys.clear();
  state.destination=fieldPoint((event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height);
  place(moveMarker,state.destination);
  moveMarker.hidden=false;
  animateClass(moveMarker,'marked');
});
const keyActions={'Space':autoAttack,'ShiftLeft':dash,'ShiftRight':dash,'KeyE':guard,'KeyQ':transformHero,'Escape':pause};
window.addEventListener('keydown',event=>{
  if (mode!=='play' || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code==='Space' && event.target.closest?.('button, a') && event.target!==attackBtn) return;
  if (directions[event.code]) {
    event.preventDefault();
    if (state.destination) clearDestination();
    keys.add(event.code);
  } else if (keyActions[event.code]) {
    event.preventDefault();
    if (!event.repeat) keyActions[event.code]();
  }
});
window.addEventListener('keyup',event=>keys.delete(event.code));
function movement() {
  if (!keys.size) {
    if (!state.destination) return zero;
    const {x,y}=vector(state.player,state.destination);
    return unitVector(x,y);
  }
  let x=0,y=0;
  for (const code of keys) {
    x+=directions[code][0];
    y+=directions[code][1];
  }
  return unitVector(x,y);
}
function updateHero(dt) {
  const dashing=state.t<state.dashUntil;
  const destination=dashing?null:state.destination;
  const speed=field.scale*(dashing?1.02:state.t<state.powerUntil?.47:.38)*dt;
  const dir=dashing?state.dashDir:movement();
  const arrived=destination && distance(state.player,destination)<=Math.max(2,speed);
  const moving=!arrived && (dir.x!==0 || dir.y!==0);
  hero.classList.toggle('moving',moving);
  if (arrived) {
    state.player=destination;
    place(hero,state.player);
    clearDestination();
  } else if (moving) {
    if (Math.abs(dir.x)>.18) face(dir.x);
    moveBy(state.player,dir,speed);
    place(hero,state.player);
  }
  if (hero.classList.contains('powered') && state.t>=state.powerUntil) {
    renderHero(false);
    cue('변신 해제');
  }
}
function dash() {
  if (mode!=='play' || state.t<state.nextDash) return;
  unlockAudio();
  const dir=movement();
  state.dashDir=dir===zero?{x:state.facing,y:0}:unitVector(dir.x,dir.y);
  clearDestination();
  state.dashUntil=state.t+.29;
  state.nextDash=state.t+1.25;
  burst(pixels(state.player),'#aef8ff',6);
  sound('dash');
}
dashBtn.addEventListener('click',dash);
function guard() {
  if (mode!=='play' || state.t<state.nextShield) return;
  unlockAudio();
  state.shieldUntil=state.t+1.45;
  state.nextShield=state.t+3.2;
  sound('shield');
  burst(pixels(state.player),'#9eefff',6);
}
guardBtn.addEventListener('click',guard);
function transformHero() {
  if (mode!=='play' || state.phase!=='fight' || state.energy<100 || state.t<state.powerUntil) return;
  unlockAudio();
  state.energy=0;
  state.powerUntil=state.t+powerDuration;
  state.shieldUntil=Math.max(state.shieldUntil,state.t+.65);
  state.nextShield=Math.max(state.nextShield,state.shieldUntil);
  renderHero(true);
  animateClass(hero,'transforming');
  cue(unit().special+'!',2);
  sound('power');
  const origin=pixels(state.player);
  const flash=fx('flash',origin,unit().accent);
  motion(flash,[{opacity:0},{opacity:.58,offset:.20},{opacity:0}],470);
  burst(origin,unit().accent,24,1.8);
}
powerBtn.addEventListener('click',transformHero);

function spawn(kind,slot) {
  const spec=enemyStats[kind];
  const button=document.createElement('button');
  button.type='button';
  button.className='enemy '+kind;
  button.setAttribute('aria-label',spec.name+' 공격');
  button.innerHTML=enemyArt(kind)+'<span class="enemy-meter" aria-hidden="true"><i></i></span>';
  const index=(slot+state.wave)%entrances.length;
  const [x,y]=kind==='boss'?[.90,.46]:entrances[index];
  const angle=slot*1.23+state.wave*.67;
  const enemy={button,kind,spec,x,y,angle,hp:spec.hp,facility:kind==='boss'?false:(slot+state.wave)%3!==1,
    nextAttack:state.t+(kind==='boss'?1.7:1.05+slot*.43),nextRam:0,attack:null,pushUntil:0,recoil:zero};
  place(button,enemy);
  button.addEventListener('pointerdown',event=>{
    if (event.button===0) hit(enemy);
  });
  button.addEventListener('click',event=>{ if (event.detail===0) hit(enemy); });
  targets.append(button);
  state.enemies.push(enemy);
}
function startFight() {
  state.phase='fight';
  state.goUntil=state.t+.58;
  state.nextWarning=state.t+1.05;
  waves[state.wave].enemies.forEach(spawn);
  sound('ready');
  if (!state.wave) cue('빈 곳을 터치해 이동 · 적을 터치해 공격',3.6);
}
function removeEnemy(enemy) {
  state.enemies.splice(state.enemies.indexOf(enemy),1);
  enemy.attack?.marker.remove();
  enemy.button.remove();
  burst(pixels(enemy),enemy.kind==='boss'?'#ffd169':'#d5ddff',enemy.kind==='boss'?26:10);
  sound('pop');
}
function damage(enemy,amount,powered) {
  enemy.hp-=amount;
  if (enemy.hp>0) {
    enemy.button.querySelector('i').style.setProperty('--value',enemy.hp/enemy.spec.hp*100+'%');
    animateClass(enemy.button,'hit');
    const dir=vector(state.player,enemy);
    enemy.recoil=unitVector(dir.x,dir.y);
    enemy.pushUntil=state.t+(enemy.kind==='boss'?.08:powered?.25:.12);
    return;
  }
  removeEnemy(enemy);
  if (state.hp<79 && !state.drops.length && enemy.kind!=='boss') spawnHeal(enemy);
  if (!state.enemies.length) {
    clearShots();
    if (state.wave===waves.length-1) finish(true);
    else {
      state.phase='clear';
      state.phaseUntil=state.t+1.15;
      cue('웨이브 격파!',1.1);
      if (state.wave===2 || state.wave===5) {
        state.hp=Math.min(100,state.hp+14);
        state.core=Math.min(100,state.core+12);
      }
    }
  }
}
function autoAttack() {
  if (mode!=='play' || !state.enemies.length) return;
  const target=state.enemies.reduce((nearest,enemy)=>
    distance(state.player,enemy)<distance(state.player,nearest)?enemy:nearest);
  hit(target);
}
attackBtn.addEventListener('click',autoAttack);
function hit(enemy) {
  if (mode!=='play' || state.t<state.nextHit || !state.enemies.includes(enemy)) return;
  unlockAudio();
  const powered=state.t<state.powerUntil;
  const range=Math.max(field.scale*.55,field.width*.38)*(powered?1.22:1);
  if (distance(state.player,enemy)>range) {
    cue('조금 더 가까이 이동해서 공격해요',1.2);
    return;
  }
  state.nextHit=state.t+(powered?.38:.31);
  face(enemy.x<state.player.x?-1:1);
  attackFX(enemy,powered);
  sound(unit().id+(powered?'-power':''));
  if (!powered) state.energy=Math.min(100,state.energy+(enemy.kind==='boss'?10:14));
  const baseDamage=12+Math.min(level()-1,4);
  damage(enemy,baseDamage+(powered?14:0),powered);
}
function spawnHeal(origin) {
  const button=document.createElement('button');
  button.type='button';
  button.className='pickup';
  button.setAttribute('aria-label','체력 회복');
  button.innerHTML=svgIcon('heart');
  const drop={button,until:state.t+9,x:clamp(origin.x,.22,.86),y:clamp(origin.y+.085,.45,field.bottom)};
  place(button,drop);
  state.drops.push(drop);
  targets.append(button);
  button.addEventListener('click',()=>{
    if (mode!=='play' || !state.drops.includes(drop)) return;
    state.hp=Math.min(100,state.hp+24);
    burst(pixels(drop),'#87ffad',9);
    sound('heal');
    cue('체력 회복!');
    removeDrop(drop);
  });
}
function removeDrop(drop) {
  state.drops.splice(state.drops.indexOf(drop),1);
  drop.button.remove();
}

function shapeAim(enemy) {
  const {x,y}=vector(enemy,enemy.attack.pos);
  enemy.attack.marker.style.setProperty('--aim-length',Math.hypot(x,y)+'px');
  enemy.attack.marker.style.setProperty('--aim-angle',Math.atan2(y,x)+'rad');
  place(enemy.attack.marker,enemy);
}
function aimAttack(enemy) {
  const facility=enemy.facility;
  const pos={...(facility?base:state.player)};
  const boss=enemy.kind==='boss';
  const marker=document.createElement('div');
  marker.className='aim-line'+(facility?' facility':'');
  const windup=enemy.spec.windup*(boss && enemy.hp<enemy.spec.hp*.48?.73:1);
  marker.style.setProperty('--warning-time',windup+'s');
  hazards.append(marker);
  enemy.attack={at:state.t+windup,facility,pos,marker};
  shapeAim(enemy);
  enemy.button.classList.add('winding');
  state.nextWarning=state.t+(state.wave<3?.96:.72);
  sound('warning');
}
function launchShots(enemy) {
  const attack=enemy.attack;
  enemy.attack=null;
  const boss=enemy.kind==='boss';
  const enraged=boss && enemy.hp<enemy.spec.hp*.48;
  enemy.nextAttack=state.t+enemy.spec.reload+(enemy.angle%1)*.5-(enraged?.52:0);
  enemy.button.classList.remove('winding');
  attack.marker.remove();
  const direction=vector(enemy,attack.pos);
  const heading=Math.atan2(direction.y,direction.x);
  const volley={hero:false,core:false};
  for (const angle of enemy.spec.spread) {
    const node=document.createElement('div');
    node.className='enemy-shot'+(attack.facility?' facility':'')+(boss?' boss-shot':'');
    const direction=heading+angle;
    const radius=boss?.024:.015;
    const speed=enemy.spec.shotSpeed*(enraged?1.13:1);
    const shot={node,volley,x:enemy.x,y:enemy.y,vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed,
      radius,damage:angle?Math.ceil(enemy.spec.shotDamage*.67):enemy.spec.shotDamage,until:state.t+4.5};
    node.style.setProperty('--shot-angle',direction+'rad');
    node.style.setProperty('--shot-size',Math.max(12,field.scale*radius*2)+'px');
    enemyShots.append(node);
    place(node,shot);
    state.shots.push(shot);
  }
  burst(pixels(enemy),attack.facility?'#ffd079':'#ff769a',boss?10:5,.8);
  sound(boss?'boss-shot':'enemy-shot');
  if (boss) enemy.facility=!attack.facility;
}
function clearShots() {
  state.shots.length=0;
  enemyShots.replaceChildren();
}
function blockImpact(pos,facility,energy) {
  if (state.t>=state.powerUntil) state.energy=Math.min(100,state.energy+energy);
  cue(facility?'발전소를 막아냈다!':'방패로 막았다!');
  sound('blocked');
  burst(pixels(pos),'#aefbff',8);
}
function takeDamage(pos,facility,amount,contact=false) {
  if (facility) {
    state.core-=amount;
    animateClass(station,'station-hit');
    cue('발전소 피해!');
  } else {
    state.hp-=amount;
    animateClass(hero,'hurt');
    if (contact) cue('충돌! 적에게서 떨어져요');
  }
  burst(pixels(pos),'#ff9d7f',9);
  sound(contact?'ram':'harm');
  if (state.hp<=0 || state.core<=0) finish(false);
}
function checkRam(enemy) {
  if (state.t<enemy.nextRam) return;
  const defending=state.t<state.shieldUntil;
  const dashing=state.t<state.dashUntil;
  const heroContact=(!dashing || defending) && state.t>=state.nextCollision
    && distance(enemy,state.player)<field.scale*(enemy.spec.radius+heroRadius);
  const stationContact=enemy.facility && distance(enemy,base)<field.scale*(enemy.spec.radius+baseRadius);
  if (!heroContact && !stationContact) return;
  const pos=heroContact?state.player:base;
  const blocked=defending && (heroContact || distance(state.player,base)<field.scale*baseShieldRadius);
  enemy.nextRam=state.t+1.15;
  if (heroContact) state.nextCollision=state.t+.73;
  const away=vector(pos,enemy);
  enemy.recoil=unitVector(away.x,away.y);
  enemy.pushUntil=state.t+.24;
  if (blocked) blockImpact(pos,stationContact && !heroContact,13);
  else takeDamage(pos,!heroContact,enemy.spec.ram,true);
}
function shotIntersection(from,step,center,radius) {
  const {x,y}=vector(center,from);
  const offset=x*x+y*y-radius*radius;
  if (offset<=0) return 0;
  const length=step.x*step.x+step.y*step.y;
  const along=x*step.x+y*step.y;
  if (!length || along>=0) return Infinity;
  const discriminant=along*along-length*offset;
  if (discriminant<0) return Infinity;
  const t=(-along-Math.sqrt(discriminant))/length;
  return t<=1?t:Infinity;
}
function updateShots(dt) {
  for (const shot of [...state.shots]) {
    const step={x:shot.vx*field.scale*dt,y:shot.vy*field.scale*dt};
    const defending=state.t<state.shieldUntil;
    const dashing=state.t<state.dashUntil;
    const playerHit=shot.volley.hero || dashing && !defending?Infinity:shotIntersection(shot,step,state.player,
      (heroRadius+(defending?.038:0)+shot.radius)*field.scale);
    const coreHit=shot.volley.core?Infinity:shotIntersection(shot,step,base,(baseRadius+shot.radius)*field.scale);
    const contact=Math.min(playerHit,coreHit);
    const advance=Math.min(1,contact);
    shot.x+=step.x*advance/field.width;
    shot.y+=step.y*advance/field.height;
    const offscreen=shot.x<-.04 || shot.x>1.04 || shot.y<-.06 || shot.y>1.06;
    if (contact===Infinity && !offscreen && state.t<shot.until) {
      place(shot.node,shot);
      continue;
    }
    state.shots.splice(state.shots.indexOf(shot),1);
    shot.node.remove();
    if (contact===Infinity) continue;
    const facility=coreHit<playerHit;
    shot.volley[facility?'core':'hero']=true;
    if (defending && (!facility || distance(state.player,base)<field.scale*baseShieldRadius)) blockImpact(shot,facility,9);
    else takeDamage(shot,facility,shot.damage);
    if (mode!=='play') return;
  }
}
function updateEnemy(enemy,dt) {
  checkRam(enemy);
  if (mode!=='play') return;
  if (enemy.attack) {
    if (state.t>=enemy.attack.at) launchShots(enemy);
    else shapeAim(enemy);
    return;
  }
  const target=enemy.facility?base:state.player;
  const {x,y}=vector(enemy,target);
  const gap=Math.hypot(x,y);
  const pushed=state.t<enemy.pushUntil;
  const ramReach=field.scale*(enemy.spec.radius+(enemy.facility?baseRadius:heroRadius));
  const shotReach=Math.max(field.scale*(enemy.kind==='boss'?.89:.69),field.width*(enemy.kind==='boss'?.66:.55));
  if (!pushed && gap>ramReach*1.32 && gap<shotReach && state.t>=enemy.nextAttack && state.t>=state.nextWarning) {
    aimAttack(enemy);
    return;
  }

  const holdDistance=ramReach*.84;
  let dir;
  if (pushed) dir=enemy.recoil;
  else if (gap>holdDistance*1.12) dir=unitVector(x-y*.30*Math.cos(enemy.angle),y+x*.30*Math.cos(enemy.angle));
  else if (gap<holdDistance*.79) dir=unitVector(-x,-y);
  else {
    const sign=Math.sin(enemy.angle)>0?1:-1;
    dir=unitVector(-y*sign,x*sign);
  }
  const speed=field.scale*(pushed?.17:enemy.spec.speed*(gap>holdDistance*1.12?1:.46));
  moveBy(enemy,dir,speed*dt);
  place(enemy.button,enemy);
  enemy.button.classList.toggle('approaching',!pushed);
  enemy.button.style.setProperty('--lean',String(-dir.x*5)+'deg');
}

function animateClass(node,cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}
function motion(el,frames,duration) {
  const animation=el.animate(frames,{duration:reduced.matches?Math.min(duration,140):duration,easing:'cubic-bezier(.18,.7,.24,1)'});
  animation.onfinish=()=>el.remove();
}
function fx(cls,p,color) {
  const node=document.createElement('div');
  node.className='fx '+cls;
  node.style.left=p.x+'px';
  node.style.top=p.y+'px';
  node.style.setProperty('--fx',color);
  effects.append(node);
  return node;
}
function burst(p,color,count=10,size=1) {
  const ring=fx('ring',p,color);
  motion(ring,[{transform:'translate(-50%,-50%) scale(.25)',opacity:1},
    {transform:'translate(-50%,-50%) scale('+(1.15*size)+')',opacity:0}],330);
  const particles=reduced.matches?Math.min(4,count):count;
  for (let i=0;i<particles;i++) {
    const chip=fx('spark',p,i%3===0?'#fff4ab':color);
    const angle=i/particles*Math.PI*2;
    const radius=(23+Math.random()*47)*size;
    chip.style.setProperty('--size',4+Math.round(Math.random()*9)+'px');
    motion(chip,[{transform:'translate(-50%,-50%)',opacity:1},
      {transform:'translate('+Math.cos(angle)*radius+'px,'+Math.sin(angle)*radius+'px) rotate('+i*33+'deg)',opacity:0}],250+i%4*55);
  }
}
function strike(from,to,color,width,duration,zigzag=false) {
  const beam=document.createElementNS('http://www.w3.org/2000/svg','svg');
  beam.setAttribute('class','beam');
  beam.setAttribute('viewBox','0 0 '+field.width+' '+field.height);
  beam.style.setProperty('--fx',color);
  const points=[from];
  const x=to.x-from.x,y=to.y-from.y,length=Math.hypot(x,y)||1;
  if (zigzag) {
    for (let i=1;i<8;i++) {
      const angle=(i%2===0?-1:1)*Math.min(22,length*.11);
      points.push({x:from.x+x*i/8-y/length*angle,y:from.y+y*i/8+x/length*angle});
    }
  }
  points.push(to);
  const path=points.map(p=>p.x+','+p.y).join(' ');
  beam.innerHTML='<polyline points="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'+
    '<polyline points="'+path+'" fill="none" stroke="#fff9e9" stroke-width="'+Math.max(2,width*.3)+'"/>';
  effects.append(beam);
  motion(beam,[{opacity:.94},{opacity:.76,offset:.22},{opacity:0}],duration);
}
function attackFX(enemy,powered) {
  const robot=unit();
  const from=pixels(state.player);
  const to=pixels(enemy);
  const angle=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI;
  const dir=unitVector(to.x-from.x,to.y-from.y);
  hero.style.setProperty('--recoil-x',(dir.x*-9)+'px');
  hero.style.setProperty('--recoil-y',(dir.y*-9)+'px');
  animateClass(hero,'firing');
  if (powered && robot.id==='blue') {
    strike(from,to,robot.accent,18,330,true);
    strike({x:from.x-dir.y*18,y:from.y+dir.x*18},to,'#b8b9ff',7,250,true);
    burst(to,robot.accent,19,1.4);
    return;
  }
  const cls=robot.id==='dino'?'slash':robot.id==='fire'?'projectile':'punch-trail';
  const projectile=fx(cls,from,robot.accent);
  const flight='translate('+(to.x-from.x)+'px,'+(to.y-from.y)+'px)';
  const rotate=' rotate('+(angle+(robot.id==='dino'?40:0))+'deg)';
  projectile.classList.toggle('boosted',powered);
  motion(projectile,[{transform:'translate(-50%,-50%)'+rotate+' scale(.65)',opacity:1},
    {transform:flight+' translate(-50%,-50%)'+rotate+' scale('+(powered?1.45:1)+')',opacity:.9,offset:.73},
    {transform:flight+' translate(-50%,-50%)'+rotate+' scale('+(powered?1.7:1.1)+')',opacity:0}],powered?340:210);
  if (powered) {
    strike(from,to,robot.accent,robot.id==='fire'?13:8,270);
    burst(from,robot.accent,7);
  }
  burst(to,robot.accent,powered?18:6,powered?1.45:.67);
}

function tick(now) {
  if (mode!=='play') return;
  const dt=state.last===null?0:clamp((now-state.last)/1000,0,.05);
  state.last=now;
  state.t+=dt;
  if (state.t>=state.phaseUntil) {
    if (state.phase==='count') startFight();
    else if (state.phase==='clear') stageWave(state.wave+1);
  }
  pumpMusic(state.wave,state.phase);
  updateHero(dt);
  for (const enemy of state.enemies) {
    updateEnemy(enemy,dt);
    if (mode!=='play') break;
  }
  if (mode==='play' && state.shots.length) updateShots(dt);
  for (const drop of [...state.drops]) if (state.t>=drop.until) removeDrop(drop);
  hud();
  if (mode==='play') frame=requestAnimationFrame(tick);
}
