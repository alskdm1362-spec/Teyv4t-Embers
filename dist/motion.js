import {impactMs} from './impact-times.js';
import {cutscenePlan,cutsceneMs,playCutscene,warmCutscenes} from './ult-cutscene.js';
import {sortSceneDepth} from './scene-interactions.js';
import {HEROES,CARDS,cardInfo,PART_NAMES,BODY_STAGES} from './engine.js';
import {bodySilhouette} from './condition-ui.js';
import {CAST_SPRITES,spriteFrame,castPose} from './cast-art.js';
import {setLossPose,lossTwin} from './loss-glitch.js';
import {isMeleeCard} from './cast-vfx.js';
import {choreoFor,poseOr} from './choreo.js';
// v0.41 포즈 그림 미리 풀어 두기: url → true(준비됨) | Promise
const POSE_READY=new Map();
function warmOne(url){if(POSE_READY.has(url)){const v=POSE_READY.get(url);return v===true?Promise.resolve():v;}const im=new Image();im.src=url;const p=(im.decode?im.decode():new Promise(r=>{im.onload=r;})).catch(()=>{}).then(()=>{POSE_READY.set(url,true);});POSE_READY.set(url,p);return p;}
function warmPoses(ids){for(const id of ids){const P=CAST_SPRITES[id]?.poses;if(!P)continue;for(const pose of Object.keys(P))if(pose!=='collapse')void warmOne(castPose(id,pose));}}
import {presentationPlan} from './motion-plan.js';
import {SuppliedVFX,blindnessTransitions,cardTexture} from './supplied-vfx.js';
import {CameraFeedback} from './feedback.js';
import {UltCamera} from './ult-camera.js';
import {ATTACK_SOUNDS,OWNER_SOUNDS,enemyActionSound,attackCue} from './sound.js';
import {resourceCue,FOCUS_CUE,cardLeaveCue} from './sound-cues.js';
import {judgmentScene,combineFlash,verdictSpark,BEATS as JUDGE_BEATS} from './judgment-vfx.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const center=(el,y=.5)=>{const r=el.getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*y};};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// v0.49: 스프라이트에 거는 움직임은 결손 글리치 덮개(.loss-glitch)에도 똑같이 건다 — 덮개가 스프라이트를 그대로 따라 움직이게. 원본을 취소하면 짝도 취소된다.
function twinAnimate(el,frames,timing){const a=el.animate(frames,timing),twin=lossTwin(el);if(twin?.childElementCount){const b=twin.animate(frames,timing);a.addEventListener('cancel',()=>b.cancel());}return a;}
export class BattleMotion{
 constructor(options){Object.assign(this,options);this.vfx=new SuppliedVFX({short:()=>this.short(),glow:()=>this.glow?.()??.85,bloom:()=>this.bloom?.()??0});this.camera=new CameraFeedback({enabled:()=>!!this.shake?.()&&!this.short()});
  // v0.50 §1 필살기 카메라: 「카메라 연출」이 켜져 있고 짧은 연출 · 움직임 줄이기가 아닐 때만. 트랙은 layout-tuning.js의 CAMERA_TRACKS(편집 모드가 고친다).
  this.ultCam=new UltCamera({enabled:()=>!!this.cameraOn?.()&&!this.short(),track:hero=>this.cameraTrack?.(hero),onFrame:(v,r)=>this.onCamera?.('frame',r,v),onEvent:(kind,r,a)=>this.onCamera?.(kind,r,a)});this.pending=new Set();this.rouletteSlots={};}
 effect(kind,anchor,options={}){const p=this.vfx.play(kind,anchor,options);this.pending.add(p);p.finally(()=>this.pending.delete(p));return p;}
 unit(el){return el?.querySelector('.sprite')||el;}
 /** v0.50 필살기 카메라 시작: 쓰는 전투원 · 첫 타격 대상 · 적 · 아군 요소와 타격 수를 넘긴다. */
 startCamera(hero,effects,cutin,cutinMs){const hits=(effects||[]).filter(e=>e.type==='damage'&&!e._proc),proc=new Set();{let part=null;for(const e of effects||[]){if(e.type==='verdictProc')part=1;else if(e.type==='damage'&&part){proc.add(e);part=null;}}}
  const real=hits.filter(e=>!proc.has(e)),first=real[0]&&$(`[data-enemy="${real[0].enemy}"]`),repeat=real.some((e,i)=>real.slice(0,i).some(x=>x.enemy===e.enemy));
  return this.ultCam.begin({hero,cutin,cutinMs,hits:real.length,spread:repeat?this.ms(100):0,caster:this.unit($(`[data-ally="${hero}"]`)),target:first?this.unit(first):null,enemies:$$('.enemy').filter(n=>n.style.opacity!=='0').map(n=>this.unit(n)),allies:$$('.fighter[data-ally]').filter(n=>!n.classList.contains('retired')).map(n=>this.unit(n))});}
 // Swap the acting hero to the pose that matches the card, then back to idle.
 // v0.40 전투원 움직임 조종: 포즈를 바꾸고(set), 움직이고(move: recoil·lift·liftHigh·home·homeSlow), 끝나면 대기 그림·제자리로(done).
 // 돌려주는 값은 함수(=done)이고, set·move를 덧붙여 쓴다. 정신 붕괴 중이거나 포즈 그림이 없으면 null.
 pose(owner,source,start='idle'){const sp=CAST_SPRITES[owner];if(!sp||!source?.classList?.contains('sprite')||this.getState().heroes?.[owner]?.breakdown)return null;
  const img=source.querySelector?.(':scope>img')||source,old=img.getAttribute('src'),t0=performance.now(),P=sp.poses;let moved=null,offset=[0,0];
  let want=null;const set=pose=>{if(!source.isConnected)return;const p=poseOr(P,pose);want=p;
   // v0.41: 포즈 그림이 아직 풀리지(decode) 않았으면 다 풀린 뒤에 바꾼다 — 바꾸는 순간 예전 그림이 새 배율로 한 프레임 보이던 문제(대기 그림이 커져 번쩍)
   if(p!=='idle'){const url=castPose(owner,p),ready=POSE_READY.get(url);if(ready!==true){(ready||warmOne(url)).then(()=>{if(want===p)set(p);});return;}}
   if(p==='idle'){img.src=old;source.style.scale='';source.style.removeProperty('--sprite-scale');source.style.removeProperty('--foot-x');source.style.removeProperty('--sprite-y');source.classList.remove('posed');delete source.dataset.pose;setLossPose(source.parentElement,null);return;}
   img.src=castPose(owner,p);const f=spriteFrame(owner,p);source.style.scale=String(f.scale);source.style.setProperty('--sprite-scale',f.scale);source.style.setProperty('--foot-x',f.foot);source.style.setProperty('--sprite-y',f.y||0);source.classList.add('posed');source.dataset.pose=p;setLossPose(source.parentElement,p);};
  const go=(to,ms,easing)=>{const from=offset;offset=to;const a=twinAnimate(source,[{translate:`${from[0]}px ${from[1]}px`},{translate:`${to[0]}px ${to[1]}px`}],{duration:this.ms(ms),easing,fill:'both'});moved?.cancel?.();moved=a;return a.finished.catch(()=>{});};
  const move=kind=>{if(!kind||!source.isConnected)return;if(kind==='recoil'){const a=twinAnimate(source,[{translate:'0 0'},{translate:'-16px 0',offset:.3},{translate:'0 0'}],{duration:this.ms(240),easing:'cubic-bezier(.2,.8,.3,1)',composite:'add'});return a.finished.catch(()=>{});}
   if(kind==='lift')return go([-20,-14],220,'cubic-bezier(.2,.8,.3,1)');if(kind==='liftHigh')return go([-30,-26],320,'cubic-bezier(.2,.8,.3,1)');if(kind==='home')return go([0,0],200,'cubic-bezier(.4,0,.3,1)');if(kind==='homeSlow')return go([0,0],520,'ease-in-out');};
  set(start);
  const done=async()=>{const left=this.ms(420)-(performance.now()-t0);if(left>0)await wait(left);if(offset[0]||offset[1])await move('home');moved?.cancel?.();set('idle');};
  return Object.assign(done,{set,move});}
 /** 맞았을 때 잠깐 막는 포즈 */
 flinch(hero){const el=$(`[data-ally="${hero}"]`),src=this.unit(el);if(!src||src.dataset.pose)return;const c=this.pose(hero,src,'guard');if(c)setTimeout(()=>void c(),this.ms(460));}
 ms(n){return this.short()?Math.min(65,n*.2):n;}
 async animate(el,frames,duration=300,options={}){if(!el?.isConnected)return;const {retain=false,...timing}=options,a=twinAnimate(el,frames,{duration:this.ms(duration),easing:'cubic-bezier(.2,.7,.25,1)',fill:'both',...timing});try{await a.finished;}catch{}if(!retain)a.cancel();return a;}
 callout(text,enemy=false){const el=$('.battle-callout');if(!el)return;el.textContent=text;el.classList.add('visible');el.classList.toggle('enemy-call',enemy);}
 async float(el,text,kind=''){if(!el)return;const p=center(el,.42),n=document.createElement('span');n.className='floating-number '+kind;n.textContent=text;n.style.left=p.x+'px';n.style.top=p.y+'px';document.body.append(n);await this.animate(n,[{opacity:0,transform:'translate(-50%,-20%) scale(.7)'},{opacity:1,transform:'translate(-50%,-65%) scale(1.12)',offset:.22},{opacity:1,transform:'translate(-50%,-95%) scale(1)',offset:.6},{opacity:0,transform:'translate(-50%,-160%) scale(.95)'}],650);n.remove();}
 cloneCard(el){const r=el.getBoundingClientRect(),sc=parseFloat($('#game').style.getPropertyValue('--scale'))||1,n=el.cloneNode(true);n.removeAttribute('data-card');n.removeAttribute('aria-label');n.setAttribute('aria-hidden','true');n.classList.remove('inspected','unaffordable');n.classList.add('motion-card');Object.assign(n.style,{position:'fixed',left:(r.left+r.width/2-el.offsetWidth*sc/2)+'px',top:(r.top+r.height/2-el.offsetHeight*sc/2)+'px',width:el.offsetWidth*sc+'px',height:el.offsetHeight*sc+'px',transform:'none',zIndex:'65',margin:'0',pointerEvents:'none'});document.body.append(n);return n;}
 async leave(uid,destination='discard',played=false){const el=$(`[data-card="${uid}"]`),pile=$(`[data-pile="${destination==='exhaust'?'discard':destination}"]`);if(!el||!pile)return;{const cue=cardLeaveCue(played);void this.sound(cue.key,cue);}const clone=this.cloneCard(el),a=center(clone),b=center(pile);el.style.visibility='hidden';if(played){await this.animate(clone,[{transform:'translate(0,0) scale(1)'},{transform:'translate(0,-85px) scale(1.1)',filter:'brightness(1.35)'}],190);clone.style.top=(parseFloat(clone.style.top)-85)+'px';}
 const dx=b.x-a.x,dy=b.y-a.y+(played?85:0);
 if(destination==='exhaust'){void this.effect('dissolve',clone,{scale:1});await this.animate(clone,[{opacity:1,transform:'scale(1)'},{opacity:.7,transform:'translateY(-35px) scale(.96)',filter:'brightness(2)',offset:.3},{opacity:0,transform:'translateY(-65px) scale(.15) rotate(13deg)',filter:'brightness(2)'}],350);}
 else await this.animate(clone,[{opacity:1,transform:'translate(0,0) scale(1)'},{opacity:1,transform:`translate(${dx*.55}px,${dy*.4-45}px) scale(.65) rotate(12deg)`,offset:.5},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.12) rotate(28deg)`}],320);
 clone.remove();pile.classList.add('fx-pulse');setTimeout(()=>pile.classList.remove('fx-pulse'),this.ms(250));}
 async deal(uids,shuffle=false){const nodes=uids.map(uid=>$(`[data-card="${uid}"]`)).filter(Boolean),pile=$('[data-pile="draw"]');if(!nodes.length||!pile)return;nodes.forEach(n=>n.style.visibility='hidden');if(shuffle){this.callout('버린 카드를 다시 섞습니다');await this.animate(pile,[{transform:'translateX(0) rotate(0)'},{transform:'translateX(7px) rotate(8deg)',offset:.3},{transform:'translateX(-7px) rotate(-8deg)',offset:.6},{transform:'translateX(0) rotate(0)'}],250);}
 await Promise.all(nodes.map(async(el,i)=>{await wait(this.ms(i*55));const n=this.cloneCard(el),a=center(pile),b=center(n),dx=a.x-b.x,dy=a.y-b.y;n.style.visibility='visible';n.classList.add('card-back');await this.animate(n,[{transform:`translate(${dx}px,${dy}px) scale(.16) rotate(-25deg)`,opacity:0},{transform:`translate(${dx*.3}px,${dy*.5-45}px) scale(.8) rotate(-8deg)`,opacity:1}],220);n.classList.remove('card-back');await this.animate(n,[{transform:`translate(${dx*.3}px,${dy*.5-45}px) scale(.8) rotate(-8deg)`,opacity:1},{transform:'translate(0,0) scale(1.03) rotate(0)',opacity:1,offset:.8},{transform:'translate(0,0) scale(1) rotate(0)',opacity:1}],180);n.remove();el.style.visibility='';void this.sound('card_flip',{gain:.8,ui:true});}));}
 async morph(before,heroes){if(!heroes.length)return;void this.sound('card_morph',{gain:.65});const after=this.getState(),nodes=$$('.hand [data-card]').filter(el=>heroes.includes(el.dataset.owner));for(const id of heroes){const broken=after.heroes[id].breakdown;this.callout(broken?before.heroes[id]?.breakdown?`${HEROES[id].name} · 극복 실패 ${broken.failures}/10 · 위험 상승`:`${HEROES[id].name} · 모든 고유 카드 변질`:`${HEROES[id].name} · 고유 카드 복원`);const actor=$(`[data-ally="${id}"]`);if(actor){actor.classList.toggle('collapsed',!!broken);void this.effect(broken?'collapse':'recover',this.unit(actor),{scale:1});if(!broken)void this.sound('recover',{gain:.7});}void this.float($(`[data-hud="${id}"]`),broken?'정신 붕괴':'붕괴 극복',broken?'stress':'heal');}
 await Promise.all(nodes.map(async(el,i)=>{const c=after.battle?.hand.find(c=>c.uid===el.dataset.card)||before.battle?.hand.find(c=>c.uid===el.dataset.card);if(!c)return;await wait(this.ms(i*35));el.classList.add('card-morph');const t=getComputedStyle(el).transform;await this.animate(el,[{transform:t,filter:'brightness(1)'},{transform:'translateY(-15px) rotateY(90deg)',filter:'brightness(2)'}],150);const temp=document.createElement('div');temp.innerHTML=this.cardHTML(c,i,nodes.length);const face=temp.firstElementChild;el.innerHTML=face.innerHTML;el.classList.toggle('broken',!!after.heroes[c.owner].breakdown);await this.animate(el,[{transform:'translateY(-15px) rotateY(-90deg)',filter:'brightness(2)'},{transform:t,filter:'brightness(1)'}],200);el.classList.remove('card-morph');}));await wait(this.ms(130));}
 async burnCard(el,face,hold){const old=await cardTexture(el),next=await cardTexture(face);await this.vfx.raw('cardBurnTransition',el,{card:true,cardImgA:old,cardImgB:next,hold});el.innerHTML=face.innerHTML;el.classList.toggle('blind-card',face.classList.contains('blind-card'));}
 async blindMorph(before){const after=this.getState(),uids=blindnessTransitions(before,after);await Promise.all(uids.map(async uid=>{const el=$(`[data-card="${uid}"]`),c=after.battle.hand.find(c=>c.uid===uid);if(!el||!c)return;const div=document.createElement('div');div.innerHTML=this.cardHTML(c,0,1);await this.burnCard(el,div.firstElementChild);}));}
 async previewBlind(hero,hold=false){const el=$(`.hand [data-card][data-owner="${hero}"]`);if(!el)return;const c=this.getState().battle.hand.find(c=>c.uid===el.dataset.card);if(!c)return;const next=structuredClone(this.getState());next.heroes[hero].body.eyes=3;next.heroes[hero].breakdown=null;const div=document.createElement('div');div.innerHTML=this.cardHTML(c,0,1,{viewState:next});const old=el.cloneNode(true);el.classList.add('inspected');await wait(this.ms(220));await this.burnCard(el,div.firstElementChild,hold ? .55 : undefined);await wait(this.ms(500));el.innerHTML=old.innerHTML;el.className=old.className;}
 // 상흔 게이지를 연출 도중에 바로 움직인다. 최종 값은 연출 뒤 다시 그릴 때 맞춰진다.
 scar(hero,amount){const bar=$(`[data-scar="${hero}"]`);if(!bar)return;const limit=+bar.dataset.limit||1,value=Math.max(0,(+bar.dataset.value||0)+amount);bar.dataset.value=value;const pct=Math.min(100,value/limit*100);bar.firstElementChild.style.width=pct+'%';bar.classList.toggle('near',pct>=75);}
 // 부상 룰렛: 맞은 전투원 곁에서 남은 부위만 훑다가 걸린 부위에 멈춘다. 전투를 멈추지 않는다.
 async roulette(el,e){if(!el)return;const r=el.getBoundingClientRect(),slot=(this.rouletteSlots[e.hero]=(this.rouletteSlots[e.hero]||0)+1)-1,n=document.createElement('div'),open=e.open?.length?e.open:[e.part],fast=this.short();
  n.className='scar-roulette';n.style.left=(r.left+r.width*.5+slot*46)+'px';n.style.top=(r.top+r.height*.2)+'px';n.dataset.stage=e.stage;
  n.innerHTML=`${bodySilhouette({},{cls:'roulette-body',label:'부상 룰렛'})}<b></b>`;document.body.append(n);
  for(const node of n.querySelectorAll('[data-part]'))if(!open.includes(node.dataset.part))node.dataset.off='1';
  const lit=p=>{for(const node of n.querySelectorAll('[data-part]'))node.classList.toggle('lit',node.dataset.part===p);},steps=fast?[40,60,90]:[55,55,60,65,75,90,110,140,150];
  let i=(Math.max(0,open.indexOf(e.part))-steps.length%open.length+open.length)%open.length;
  try{for(const ms of steps){lit(open[i++%open.length]);void this.sound('roulette_tick',{gain:.55,ui:true});await wait(ms);}lit(e.part);n.classList.add('landed');n.querySelector('b').textContent=`${PART_NAMES[e.part]} ${BODY_STAGES[e.stage]}`;n.querySelector(`[data-part="${e.part}"]`)?.setAttribute('data-stage',e.stage);void this.sound('hero_hit',{gain:.3});void this.sound(e.stage>=3?'injury_loss':e.stage===2?'injury_snap':'injury_crack',{gain:e.stage>=3?.9:.75});await wait(fast?260:720);n.classList.add('leaving');await wait(180);}finally{n.remove();this.rouletteSlots[e.hero]=Math.max(0,(this.rouletteSlots[e.hero]||1)-1);}}
 hudDamage(hp,shield){const label=$('[data-hp-number]'),bar=$('.team-health .party-hp>i'),sh=$('[data-shield-number]');if(label)label.innerHTML=`${hp}<small> / ${this.getState().maxHp}</small>`;if(bar)bar.style.width=(hp/this.getState().maxHp*100)+'%';if(sh){sh.textContent='◇ '+shield;sh.classList.toggle('empty',!(shield>0));}}
 async enemyStep(group,live){
  const actor=$(`[data-enemy="${group.enemy}"]`),target=group.hostile?$(`[data-ally="${group.hero}"]`):null;if(!actor)return;
  const celestial=actor.dataset.realm==='celestial'||['keeper','sentinel','star'].includes(actor.dataset.kind),heroName=HEROES[group.hero]?.name||'파티',line=$(`[data-threat="${group.enemy}"]`);
  actor.classList.add('enemy-attacking');target?.classList.add('target-locked');line?.classList.add('focused');
  void this.sound(enemyActionSound(actor.dataset?.look,celestial?'celestial':'abyss',group.hostile),{gain:group.hostile?.85:.5});this.callout(`${actor.querySelector('h3')?.textContent||'적'} · ${group.name}${group.hostile?' → '+heroName:''}`,true);await wait(this.ms(230));
  const sprite=this.unit(actor);let visual=Promise.resolve();
  if(group.hostile){void this.animate(sprite,[{transform:'translateX(0)'},{transform:'translateX(10px) scale(.97)',offset:.25},{transform:'translateX(-23px)',offset:.6},{transform:'translateX(0)'}],310);}
  else{const ward=this.getState().battle?.enemies.find(e=>e.id===group.enemy);visual=ward&&(ward.ward||ward.hitWard)?this.effect('guard',sprite,{enemy:true,celestial,shield:true}):this.effect(celestial?'celestial-charge':'abyss-charge',sprite);void this.float(actor,group.name,'label');}
  const hit=group.effects.find(e=>e.type==='enemyAttack');
  // v0.56 §8: 적 동작마다 데모 이펙트(이름으로). 보호막이 막으면 cBlock, 막다가 깨지면 cBreak, 정신 공격이면 cMind. 표에 없는 동작(연습용 · 별)은 예전 이펙트.
  const demo=hit&&target&&this.vfx.cel.has('demo-enemy',{action:group.name});
  if(hit&&target&&demo){visual=this.effect('demo-enemy',this.unit(target),{action:group.name,celestial,from:sprite,hero:group.hero});if(hit.blocked)void this.effect('demo-common',this.unit(target),{what:live.shield-hit.blocked<=0?'break':'block',hero:group.hero});if(group.effects.some(x=>x.type==='stress'))void this.effect('demo-common',this.unit(target),{what:'mind',hero:group.hero});await wait(this.ms(impactMs('enemy:'+group.name)));}
  else if(hit&&target){visual=this.effect(hit.blocked?'guard-hit':celestial?'celestial-hit':'abyss-hit',this.unit(target),{from:sprite,scale:1,hero:group.hero,shield:!!hit.blocked});await wait(this.ms(95));}
  if(hit&&target){
   live.hp=Math.max(0,live.hp-hit.amount);live.shield=Math.max(0,live.shield-hit.blocked);this.hudDamage(live.hp,live.shield);target.classList.add(hit.amount?'ally-hit':'shielded');this.flinch(group.hero);
   if(hit.blocked)void this.float(target,'◇ '+hit.blocked,'shield');if(hit.amount){this.scar(group.hero,hit.amount);void this.float(target,'−'+hit.amount);if(hit.blocked&&!demo)void this.effect(celestial?'celestial-hit':'abyss-hit',this.unit(target),{scale:.7});}else if(hit.blocked)void this.float($('[data-shield-number]'),'방어','shield');void this.sound(hit.blocked?'shield_hit':hit.amount&&(actor.dataset?.rank||'normal')!=='normal'?'hero_hit_heavy':'hero_hit',{gain:hit.blocked ? .8 : .9});this.camera.hit(hit.amount?Math.min(2,hit.amount/12):.3);
  }else if(target)visual=this.effect(celestial?'celestial-charge':'abyss-charge',this.unit(target),{from:sprite,scale:.85});
  // v0.40 일루가 필살기 「되비춤」: 일루가는 그대로, 되받아친 적에게만 필살기 공격 이펙트
  // v0.55 감우 반격 · 서리꽃 폭발 · 각청 추가공격, 엠버 바론 버니
  {let mode=null;for(const e of group.effects){if(e.type==='counter')mode='ganyu-counter';else if(e.type==='bloomBurst'||(e.type==='assist'&&e.hero==='ganyu'))mode='frost-bloom';else if(e.type==='decoy'){void this.effect('baron-bunny',sprite,{hero:'collei'});void this.float(actor,'바론 버니','label');}
   else if(e.type==='damage'&&mode){const en=$(`[data-enemy="${e.enemy}"]`);if(en){void this.effect(mode,this.unit(en),{from:this.unit($('[data-ally="ganyu"]')),hero:'ganyu',big:mode==='frost-bloom'});void this.float(en,e.amount);void this.sound(mode==='ganyu-counter'?'ice_chip':'heavy_hit',{gain:.7});}if(mode==='ganyu-counter')mode=null;}}}
  {let refl=false;for(const e of group.effects){if(e.type==='reflect')refl=true;else if(refl&&e.type==='damage'){const en=$(`[data-enemy="${e.enemy}"]`);if(en){void this.effect('spear',this.unit(en),{hero:'illuga',ultimate:true,reflect:true});void this.float(en,e.amount);}}}}
  for(const e of group.effects){
   if(e.type==='stress'){const hud=$(`[data-hud="${e.hero}"]`);void this.float(hud,'정신 +'+e.amount,'stress');const bar=hud?.querySelector('.hud-stress i');live.stress[e.hero]=Math.min(100,(live.stress[e.hero]||0)+e.amount);if(bar)bar.style.width=live.stress[e.hero]+'%';}
   if(e.type==='injury'){const who=$(`[data-ally="${e.hero}"]`);if(e.roulette){this.scar(e.hero,-(+$(`[data-scar="${e.hero}"]`)?.dataset.limit||0));void this.roulette(who,e);}else void this.float(who,`${PART_NAMES[e.part]} ${BODY_STAGES[e.stage]}`,'stress');}if(e.type==='retire')void this.float($(`[data-ally="${e.hero}"]`),'회복 전까지 이탈','label');
  }
  await visual;await wait(this.ms(110));actor.classList.remove('enemy-attacking');target?.classList.remove('target-locked','ally-hit','shielded');line?.classList.remove('focused');
 }
 async playerEffects(before,action,effects,cam=null,cut=null,lyneyCut=null){
  this._lit=false;const state=this.getState(),owner=action._owner||action.hero,actor=$(`[data-ally="${owner}"]`),source=this.unit(actor);
  // v0.37: 죄·명계가 저절로 발동해 낸 피해는 카드의 타격과 따로, 작은 번개로 보여 준다.
  const procHits=[];{let part=null;for(const e of effects){if(e.type==='verdictProc')part=e.part;else if(e.type==='damage'&&part){procHits.push({...e,part});e._proc=true;part=null;}}}
  // v0.55: 반격 · 서리꽃 폭발 · 올로룬 별가루 화살 · 흑요석 비 여운처럼 카드와 따로 나는 타격은 그 모양으로
  // v0.56: 파트너 패시브 추가타(플린스 등불의 여운 · 올로룬 밤바람의 화살 · 각청 옥형의 결단 · 두린 협공)와 리넷 깜짝 조수 · 흑요석 비 여운은 그 이펙트를 작게(vfx-demo.js ECHO_FX)
  {let mode=null,echo=null;for(const e of effects){if(e.type==='bloomBurst'){mode='frost-bloom';echo=null;}else if(e.type==='counter'){mode='ganyu-counter';echo=null;}else if(e.type==='assist'){mode=null;echo={key:/리넷/.test(e.text||'')?'lynette':/여운/.test(e.text||'')&&e.hero==='citlali'?'rain':e.hero,first:true};}
   else if(e.type==='damage'&&echo){e._kind='echo';e._echo=echo.key;e._echoFirst=echo.first;echo.first=false;}else if(e.type==='damage'&&mode){e._kind=mode;if(mode!=='frost-bloom')mode=null;}else if(!['kill','crack','bloom','damage'].includes(e.type)){mode=null;echo=null;}}}
  const hits=effects.filter(e=>e.type==='damage'&&!e._proc),own=hits.filter(e=>!e._echo),aoe=new Set(own.map(e=>e.enemy)).size>1;
  actor?.classList?.add('acting');const playedKey=before.battle?.hand?.find(c=>c.uid===action.uid)?.key,supportEv=effects.find(e=>e.type==='support'),posing=['play','ultimate'].includes(action.type),played0=before.battle?.hand?.find(c=>c.uid===action.uid),info=played0?cardInfo(before,played0):{},
   spec=choreoFor(owner,action.type==='ultimate'?'ult':playedKey,{damage:hits.length>0,draw:info.type==='draw'||effects.some(e=>e.type==='draw'),shield:effects.some(e=>e.type==='shield'||e.type==='cover')||info.type==='guard'}),
   isMelee=posing&&hits.length>0&&(spec.fallback?['lohen','illuga','jahoda','cyno'].includes(owner)&&action.type==='play'&&isMeleeCard(owner,playedKey):spec.melee===true),
   unpose=posing?this.pose(owner,source,spec.start):null,
   // v0.40 표의 시간 단계: 숫자(ms)는 이펙트가 시작될 때부터, 'hit'은 타격이 끝난 뒤
   runSteps=(filter)=>{for(const [at,p,mv] of spec.steps||[]){if(!filter(at))continue;const go=()=>{if(p)unpose?.set(p);if(mv)void unpose?.move(mv);};if(typeof at==='number')setTimeout(go,this.ms(at));else go();}};
  // 다가가기 전에 제자리에서 먼저 (빛의 응수: 되비추는 빛을 거꾸로 감고 나서 달려든다)
  if(spec.prelude&&source){unpose?.set(spec.prelude.pose);void this.effect(spec.prelude.fx,source,{hero:owner});await wait(this.ms(spec.prelude.ms));unpose?.set(spec.start);}
  if(spec.wing&&source)void this.effect('durin-wing',source,{hero:'durin',big:spec.wing==='big'});
  // 리니 필살기: 어둠 → 스포트라이트 → 0.2초 뒤 카드 뽑는 포즈 → 어둠이 걷히며 타격
  if(spec.spotlight&&source){const spot=this.effect('lyney-spot',source,{hero:owner});setTimeout(()=>unpose?.set('draw'),this.ms(450));
   // 12-02: 어둠 → 스포트라이트가 다 켜지면(at) 컷신 → 스포트라이트가 걷히는 지점(resume)부터 이어서 바로 타격
   if(lyneyCut){await wait(lyneyCut.spot.at);cam?.mark('cutinIn');const ok=await playCutscene(lyneyCut,{sound:this.clip});if(!ok)await this.cutin(owner,'ultimate');cam?.mark('cutinOut');unpose?.set('draw');
    if(ok)void this.effect('lyney-spot',source,{hero:owner,skip:lyneyCut.spot.resume});else await wait(Math.max(0,720-lyneyCut.spot.at));}
   else await wait(this.ms(720));void spot;}
  // v0.55 신규 3인 필살기 이펙트(컷신 전 단계, §14): 시틀라리는 파티 쪽, 감우는 몸 둘레, 콜레이는 적 쪽
  // v0.56: 자신 · 파티 쪽 필살기(시틀라리 밤빛 층 · 감우 빙령주 · 야호다 기운)는 타격 전에 쓰는 전투원(시틀라리는 파티 가운데)에서. 콜레이는 공격 필살기라 타격에서 그린다.
  if(action.type==='ultimate'&&['citlali','ganyu'].includes(owner)&&source){const at=owner==='citlali'?this.unit($(`[data-ally="${state.party[Math.min(1,state.party.length-1)]}"]`)||actor):source;if(at){const p=this.effect('demo-ult',at,{hero:owner,fxKey:owner+'_ult',skip:cut?.skip||0});await (owner==='ganyu'?p:wait(this.ms(420)));}}
  // v0.56: 피해 없는 공격 필살기(콜레이 귀환 — 균열 · 위축 · 생성)도 데모 필살기를 적 무리 가운데에 그린다
  if(action.type==='ultimate'&&owner==='collei'&&!effects.some(e=>e.type==='damage')&&source){const foes=$$('[data-enemy]').filter(x=>x.style.opacity!=='0'),mid=foes[Math.floor(foes.length/2)];if(mid)await this.effect('demo-ult',this.unit(mid),{hero:owner,fxKey:owner+'_ult',aoe:foes.length>1,skip:cut?.skip||0});}
  // 고리 선회: 먼저 멀리서 쏘고(attack1) → 다가가며 막는 자세(guard) → attack2로 두 번 터뜨린다
  if(spec.melee==='late'&&hits.length&&source){const first=$(`[data-enemy="${hits[0].enemy}"]`);if(first)await this.effect('spear',this.unit(first),{from:source,hero:owner,card:playedKey,stage:'far'});}
  let dashDist=null,dashHold=null;
  // v0.37 칠흑의 심판: 문양이 써지고 세상이 어두워진 뒤, 번개가 닿는 순간에 맞춰 사이노가 뛰어든다.
  const judging=action.type==='play'&&owner==='cyno'&&hits.length>0&&before.battle?.hand?.find(c=>c.uid===action.uid)?.key==='c_judgment';let scene=null;
  if(judging){const first=$(`[data-enemy="${hits[0].enemy}"]`);scene=judgmentScene({target:first&&this.unit(first),short:this.short(),calm:matchMedia('(prefers-reduced-motion: reduce)').matches,sound:(k,o)=>void this.sound(k,o)});
   await wait(Math.max(0,JUDGE_BEATS.strike*1000/(this.short()?1.8:1)-340));}
  const late=spec.melee==='late'&&hits.length>0;
  if(hits.length){
   if((isMelee||late)&&actor&&source){if(late)runSteps(a=>a==='dash');
    const firstEnemy=$(`[data-enemy="${hits[0].enemy}"]`),sc=parseFloat($('#game')?.style.getPropertyValue('--scale'))||1;
    if(firstEnemy){
     // feet to feet: stop just short of the target's near edge, standing on the same ground line
     const sr=source.getBoundingClientRect(),er=this.unit(firstEnemy).getBoundingClientRect(),a={x:sr.left+sr.width*(+source.style?.getPropertyValue?.('--foot-x')||spriteFrame(owner).foot),y:sr.bottom},b={x:er.left+er.width*.18,y:er.bottom};
     // the sprite carries a CSS scale (pose canvases); transform translate is applied inside it, so divide it out
     const k=(()=>{try{return parseFloat(getComputedStyle(source).scale)||1;}catch{return 1;}})(),dx=Math.max(36,(b.x-a.x)/sc-46)/k,dy=Math.max(-40,Math.min(40,(b.y-a.y)/sc))/k;
     dashDist={dx,dy};
     actor.classList.add('melee-dashing');
     dashHold=await this.animate(source,[{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx}px,${dy}px) scale(1.06)`}],cut?.skipDash?1:165,{easing:'cubic-bezier(.15,.85,.25,1)',retain:true});sortSceneDepth();if(late)runSteps(a=>a==='strike');if(judging){runSteps(a=>a==='pre');setTimeout(()=>runSteps(a=>a==='pre+120'),this.ms(120));}
    }else void this.animate(source,[{transform:'translateX(0)'},{transform:'translateX(26px)',offset:.5},{transform:'translateX(0)'}],260);
   }else if(spec.fallback)void this.animate(source,[{transform:'translateX(0)'},{transform:'translateX(20px)',offset:.5},{transform:'translateX(0)'}],260);
   runSteps(a=>typeof a==='number');
   // v0.50 필살기 카메라: 첫 타격이 카메라의 「첫 타격」 키에 맞게.
   // 타격 전 몸짓(전투원마다 HERO_GAPS)은 이미 예정표에 들어 있으므로, 컷인 닫힘까지만 기다린다(이중으로 늦추지 않음).
   if(cam)await cam.reach('hit1',cam.run?cam.run.S.hit1-cam.run.S.cutinOut:0);
   await Promise.all(hits.map(async(e,index)=>{
    const enemy=$(`[data-enemy="${e.enemy}"]`);if(!enemy){cam?.contact();return;}
    const repeat=hits.slice(0,index).some(hit=>hit.enemy===e.enemy),partner=e._partner||(action.type==='support'?(supportEv?.partner||{lohen:'varka',durin:'albedo',illuga:'flins',jahoda:'nefer',kinich:'mualani',lyney:'lynette',cyno:'tighnari',citlali:'ororon',ganyu:'keqing',collei:'amber'}[owner]):null),kind=e._kind?e._kind:action.type==='support'&&['flins','nefer','mualani','kachina','lynette','tighnari','ororon','keqing','amber'].includes(partner)?'partner':repeat?'counter':action.type==='support'?({lohen:'wind-cleave',durin:'veil',illuga:'night-thrust',jahoda:'venom-mark',kinich:'wind-cleave',lyney:'veil',cyno:'venom-mark'})[owner]:action.type==='ultimate'?({lohen:'frost-finisher',durin:'arcane-wave',illuga:'counter',jahoda:'feint',kinich:'spear',lyney:'arcane-wave',cyno:'frost-finisher',citlali:'spear',ganyu:'spear',collei:'spear'})[owner]:({lohen:'spear',durin:'arcane-wave',illuga:'counter',jahoda:'feint'})[owner]||'spear';
    if(repeat)await wait(this.ms(100));const cue=attackCue({owner,type:action.type,card:playedKey,partner,kind,repeat});if(index===0)void this.sound(cue[0],{gain:.7});const fromEl=owner==='kinich'&&['k_cannon','k_fist'].includes(playedKey)&&actor?.querySelector('.ajaw-crush')||source,visual=scene&&index===0?scene.done:this.effect(kind,this.unit(enemy),{from:fromEl,hero:owner,card:action.type==='play'?playedKey:null,stage:late?'close':null,partner,index:e._echo?(e._echoFirst?0:1):Math.max(0,own.indexOf(e)),repeat,aoe:e._echo?true:aoe,support:action.type==='support'&&!e._echo,echo:e._echo,echoFirst:!!e._echoFirst,ultimate:action.type==='ultimate'&&!e._echo,scale:action.type==='ultimate'?1.3:1,strength:action.type==='ultimate'?2:1,skip:action.type==='ultimate'&&index===0&&cut?.skip||0});if(scene&&index===0){await scene.strike;void this.sound('heavy_hit',{gain:1});void this.sound('thunder',{gain:.9});setTimeout(()=>void this.sound('thunder_crack',{gain:.55}),this.ms(140));}else await wait(this.ms(Math.max(0,(e._echo?impactMs('echo:'+e._echo):impactMs(action.type==='ultimate'?owner+'_ult':action.type==='support'?owner+'_support':playedKey,{index,repeat}))-(action.type==='ultimate'&&index===0&&cut?.skip||0))));if(!(scene&&index===0)&&(index===0||repeat)){void this.sound(cue[1],{gain:repeat ? .6 : 1});if(cue[2])void this.sound(cue[2],{gain:.8});if(enemy.dataset?.realm==='celestial')void this.sound('celestial_hit',{gain:.7});}this.camera.hit(action.type==='ultimate'||(scene&&index===0)?2.2:repeat ? .5 : .8);if(cam)cam.contact();if(action.type==='ultimate')this.flare?.(this.unit(enemy),owner);enemy.classList.add('enemy-hit');const damageText=this.float(enemy,e.amount);
    const next=state.battle?.enemies.find(n=>n.id===e.enemy);if(next){const bar=enemy.querySelector('.hpbar i');if(bar)bar.style.width=(next.hp/next.maxHp*100)+'%';const label=enemy.querySelector('.enemy-name>b');if(label)label.innerHTML=`${next.hp}<small> / ${next.maxHp}</small>`;}
    await wait(this.ms(120));enemy.classList.remove('enemy-hit');await Promise.all([visual,damageText]);
    if(effects.some(x=>x.type==='kill'&&x.enemy===e.enemy)){void this.sound(enemy.dataset?.rank==='normal'?'enemy_kill':'enemy_kill_heavy',{gain:.9});await this.effect('dissolve',this.unit(enemy),{scale:.8});await this.animate(enemy,[{opacity:1},{opacity:0,transform:'translateY(7px)'}],200);enemy.style.opacity='0';}
   }));
   runSteps(a=>a==='hit');
   if(dashDist&&actor&&source){
    const back=await this.animate(source,[{transform:`translate(${dashDist.dx}px,${dashDist.dy}px) scale(1.06)`},{transform:'translate(0,0) scale(1)'}],210,{easing:'cubic-bezier(.35,0,.2,1)',retain:true});dashHold?.cancel();back?.cancel();
    actor.classList.remove('melee-dashing');sortSceneDepth();
   }
  }
  if(action.type==='support'&&!hits.length&&supportEv?.partner==='lynette'&&source)await this.effect('partner-self',source,{hero:owner,partner:'lynette'});
  for(const e of procHits){const enemy=$(`[data-enemy="${e.enemy}"]`);if(!enemy)continue;
   // v0.40: 죄가 발동하면 사이노 attack1, 명계는 guard
   {const cp=e.part==='sin'?'attack1':'guard';if(owner==='cyno'&&unpose)unpose.set(cp);else{const cs=this.unit($('[data-ally="cyno"]')),c=this.pose('cyno',cs,cp);if(c)setTimeout(()=>void c(),this.ms(420));}}
   const spark=verdictSpark(this.unit(enemy),{part:e.part,short:this.short()});await wait(this.ms(70));void this.sound('thunder_crack',{gain:.6});this.camera.hit(.6);enemy.classList.add('enemy-hit');const text=this.float(enemy,e.amount);
   const next=state.battle?.enemies.find(n=>n.id===e.enemy);if(next){const bar=enemy.querySelector('.hpbar i');if(bar)bar.style.width=(next.hp/next.maxHp*100)+'%';const label=enemy.querySelector('.enemy-name>b');if(label)label.innerHTML=`${next.hp}<small> / ${next.maxHp}</small>`;}
   await wait(this.ms(110));enemy.classList.remove('enemy-hit');await Promise.all([spark,text]);
   if(effects.some(x=>x.type==='kill'&&x.enemy===e.enemy)&&enemy.style.opacity!=='0'){await this.effect('dissolve',this.unit(enemy),{scale:.8});await this.animate(enemy,[{opacity:1},{opacity:0,transform:'translateY(7px)'}],200);enemy.style.opacity='0';}}
  for(const e of effects){
   if(e.type==='shield'){void this.sound('shield_cast',{gain:.75});void this.float($('[data-shield-number]'),'◇ +'+e.amount,'shield');const team=state.party.filter(id=>!state.heroes[id].retired&&(!e.targets||e.targets.includes(id))),illuga=owner==='illuga'&&action.type!=='support';
    // v0.39 일루가: 빛은 일루가 몸에서만 → 이어서 금빛 보호막이 각자에게 둘러지고, 금빛 새가 파티 위를 난다
    // v0.40: 필살기 = 어둠 → 새가 하늘로 → 밝아짐, 꺼지지 않는 등대 = 새가 아군 구역을 두 바퀴, 그 밖의 보호막 카드는 빛 + 보호막만 (새 없음)
    if(illuga&&!this._lit){this._lit=true;void this.sound('illuga_light',{gain:.6});
     if(action.type==='ultimate'){const sk=cut?.skip||0;void this.effect('demo-ult',source,{hero:owner,fxKey:'illuga_ult',skip:sk});await wait(this.ms(Math.max(0,1050-sk)));}
     else if(playedKey==='i_watch'){const nodes=team.map(id=>this.unit($(`[data-ally="${id}"]`))).filter(Boolean),rs=nodes.map(n=>n.getBoundingClientRect()),span=rs.length?Math.max(...rs.map(r=>r.right))-Math.min(...rs.map(r=>r.left)):300,mid=nodes[Math.floor(nodes.length/2)]||source;void this.effect('illuga-light',source,{hero:owner});void this.effect('illuga-bird-orbit',mid,{hero:owner,span:span*.75});await wait(this.ms(1250));}
     else{void this.effect('illuga-light',source,{hero:owner});await wait(this.ms(240));}}
    for(const id of team){const node=this.unit($(`[data-ally="${id}"]`));void this.effect(action.type==='support'&&owner==='durin'?'veil':'guard',node,{hero:owner,card:playedKey,shield:true,scale:1,strength:action.type==='ultimate'?2:1});}}
   if(e.type==='cover'){const to=this.unit($(`[data-ally="${e.hero}"]`));void this.effect('guard',to,{hero:owner||'illuga',card:playedKey,shield:true,scale:.85});}
   if(e.type==='friendlyFire'){this.callout('불신이 아군을 겨눕니다',true);void this.float($('[data-hp-number]'),'아군 피해 −'+e.amount,'stress');}
   if(e.type==='injury'&&e.roulette)void this.roulette($(`[data-ally="${e.hero}"]`),e);
   if(e.type==='collapseFail')void this.float(actor,'극복 실패','stress');
   if(e.type==='raidPhase'){void this.sound('collapse',{gain:.8});this.callout(`PHASE ${e.phase}`,true);const boss=$(`[data-enemy="${e.enemy}"]`);if(boss){void this.effect('guard-hit',this.unit(boss),{enemy:true,celestial:true,shield:true,scale:1.2});void this.float(boss,`${e.phase}페이즈`,'label');}this.camera.hit(1.2);}
   if(e.type==='break'){void this.sound('ward_break',{gain:.85});void this.effect('demo-common',this.unit($(`[data-enemy="${e.enemy}"]`)),{what:'ward',celestial:$(`[data-enemy="${e.enemy}"]`)?.dataset.realm==='celestial'});void this.float($(`[data-enemy="${e.enemy}"]`),'장막 파괴','label');}
   if(e.type==='cardHeal'){void this.sound('recover',{gain:.65});const healer=e.hero||owner;void this.effect('demo-common',healer==='citlali'?this.unit($(`[data-ally="citlali"]`))||source:source,{hero:healer,what:'heal'});}
   if(e.type==='wither'){const en=$(`[data-enemy="${e.enemy}"]`);if(en){void this.effect('demo-common',this.unit(en),{hero:'collei',what:'wither'});void this.float(en,'위축','label');}}
   if(e.type==='guard'){const to=this.unit($(`[data-ally="${e.ally}"]`));if(to){void this.effect('guard',to,{hero:'ganyu',shield:true,scale:.85});void this.float($(`[data-ally="${e.ally}"]`),'대신 맞기','label');}}
   if(e.type==='starburst'){void this.callout('별가루 3 · 발동',false);}
   // v0.56 §9 공용: 균열(개수만큼) · 조준점 · 카드 생성 · 공격력 증가
   if(e.type==='crack'){const en=$(`[data-enemy="${e.enemy}"]`);if(en)void this.effect('demo-common',this.unit(en),{what:'crack',n:e.amount});}
   if(e.type==='aim'){const en=$(`[data-enemy="${e.enemy}"]`);if(en)void this.effect('demo-common',this.unit(en),{what:'aim'});}
   if(e.type==='createCard'&&!/타다 남은 불티/.test(e.text||'')){const who=this.unit($(`[data-ally="${e.hero||owner}"]`))||source;if(who)void this.effect('demo-common',who,{hero:e.hero||owner,what:'card'});}
   if(e.type==='partnerBuff'){const who=this.unit($(`[data-ally="${e.hero||owner}"]`));if(who)void this.effect('demo-common',who,{hero:e.hero||owner,what:'buff'});}
   if(e.type==='cardHeal')void this.float($('[data-hp-number]'),'+'+e.amount,'heal');
   if(e.type==='resource'){const cue=resourceCue(e.hero||owner);void this.sound(cue.key,cue);void this.effect(owner==='jahoda'&&action.type==='ultimate'?'demo-ult':'demo-common',source,{hero:owner,card:playedKey,what:'ap'});void this.float($('.ap-meter'),'+'+(e.amount||2)+' AP','heal');}
  }
  const played=before.battle?.hand.find(c=>c.uid===action.uid);if(played){const info=cardInfo(before,played);if(info.type!=='focus'&&(CARDS[played.key]?.ops||[]).some(o=>['buffNext','apNext','counterUp','healBoost','bonusHits'].includes(o.op)))void this.effect('demo-common',source,{hero:owner,card:played.key,what:'buff'}); // v0.56 §9: 다음 공격 · 다음 턴 강화 카드는 공격력 증가(cBuff)
  if(info.type==='focus'){void this.sound(FOCUS_CUE.key,FOCUS_CUE);void this.effect('demo-common',source,{hero:owner,card:played.key,what:'buff'});void this.float(actor,'공격 준비','label');}if(info.type==='energy'&&!effects.some(x=>x.type==='resource')){const cue=resourceCue(owner);void this.sound(cue.key,cue);void this.effect('demo-common',source,{hero:owner,card:played.key,what:'ap'});void this.float($('.ap-meter'),'행동력 회복','heal');}}
  if(state.hp!==before.hp||state.shield!==before.shield)this.hudDamage(state.hp,state.shield);
  void unpose?.();setTimeout(()=>actor?.classList?.remove('acting'),this.ms(420));
 }
 // 결합: the fragments left in hand slide together and flash before the merged card is dealt in.
 async combine(){const cards=$$('.hand [data-card]').filter(el=>el.isConnected&&!el.classList.contains('leaving'));if(cards.length<2)return;const rects=cards.map(el=>el.getBoundingClientRect()),cx=rects.reduce((n,r)=>n+r.left+r.width/2,0)/rects.length,dur=this.ms(380);
  void this.sound('card_flip',{gain:.8,ui:true});const runs=cards.map((el,i)=>{el.classList.add('combine-out');return el.animate?.([{translate:'0 0',scale:'1',filter:'brightness(1)',opacity:1},{translate:`${(cx-(rects[i].left+rects[i].width/2))*.92}px -26px`,scale:'1.04',filter:'brightness(1.9)',opacity:1,offset:.7},{translate:`${cx-(rects[i].left+rects[i].width/2)}px -30px`,scale:'.92',filter:'brightness(3)',opacity:0}],{duration:dur,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'})?.finished?.catch(()=>{});});
  // (v0.39: 작은 빛이 카드가 모이는 동안 0.3초 머물다가, 카드가 사라진 직후 큰 빛으로 터진다)
  const y=rects.reduce((n,r)=>n+r.top+r.height*.4,0)/rects.length-30,flash=wait(dur*.45).then(()=>{void this.sound('strike',{gain:.5});return combineFlash(cx,y,{short:this.short(),scale:Math.max(.7,Math.min(1.3,rects[0].height/150))});});
  await Promise.all([...runs,wait(dur),flash]);}
 async present(before,action,events){const after=this.getState(),plan=presentationPlan(before,after,action,events);warmPoses(after.party||[]);warmCutscenes(after.party);this.onBusy(true);try{
 const wasBattle=before.phase==='battle'&&!!$('.battle');if(wasBattle){
  const departure=plan.played?this.leave(plan.played.uid,plan.played.destination,true):Promise.resolve();
  // v0.37: the turn ended inside this play (last AP spent) — show the play's own hits before the enemy turn.
  const early=action.type==='play'&&plan.attacks.length&&plan.effects.length;if(early){await this.playerEffects(before,action,plan.effects);await departure;}
  if(plan.attacks.length){$$('.threat-path').forEach(n=>n.style.opacity='0');this.callout('ENEMY TURN',true);const live={hp:before.hp,shield:before.shield,stress:Object.fromEntries(before.party.map(id=>[id,before.heroes[id].stress]))};for(const group of plan.attacks){const line=$(`[data-threat="${group.enemy}"]`);if(line)line.style.opacity='1';await this.enemyStep(group,live);if(line)line.style.opacity='0';}}
  const special=events.find(e=>e.type==='ultimate'||e.type==='support');
  // v0.50 §1 필살기 카메라: 필살기(키니치 모드 전환 포함)에만. 시작 → (시작 키들이 지난 뒤) 컷인 뜸 → 컷인 닫힘 → 첫 타격 → 마지막 타격 → 끝.
  const modeEv=events.find(e=>e.type==='mode'),camHero=action.type==='ultimate'?(special?.type==='ultimate'?special.hero:modeEv?'kinich':null):null,modeCut=!!modeEv&&!events.some(e=>e.type==='card')&&(modeEv.first||action.type==='ultimate'),camCutin=!!(special?.type==='ultimate'||modeCut);
  // 12-02 필살기 컷신: 필살기 그림 컷인 대신 영상. 짧은 연출이면 예전 컷인. 리니는 스포트라이트 안에서(playerEffects).
  const cs=!this.short()&&camCutin&&camHero?cutscenePlan(camHero,modeEv?.mode):null,lyneyCut=cs?.spot?cs:null;
  const cam=camHero?this.startCamera(camHero,plan.effects,camCutin,cs?cutsceneMs(cs):undefined):null;if(cam)await cam.reach('cutinIn');
  let cut=null;const ultCut=async(hero)=>{if(cs&&!lyneyCut&&await playCutscene(cs,{sound:this.clip})){cut=cs.after;return;}await this.cutin(hero,'ultimate');};
  if(special&&!lyneyCut){cam?.mark('cutinIn');if(special.type==='ultimate')await ultCut(special.hero);else await this.cutin(special.hero,special.type);cam?.mark('cutinOut');}
  {const mode=modeEv;if(mode){if(modeCut){cam?.mark('cutinIn');await ultCut('kinich');cam?.mark('cutinOut');}const k=$('[data-ally="kinich"]');if(k){k.classList.remove('mode-flash');void k.offsetWidth;k.dataset.modeFlash=mode.mode;k.classList.add('mode-flash');setTimeout(()=>k.classList.remove('mode-flash'),this.ms(320));const sp=k.querySelector('.sprite');if(sp)void this.effect('kinich-mode',this.unit(k),{hero:'kinich',mode:mode.mode,fxKey:'kinich_ult'});}void this.sound('card_flip',{gain:.7,ui:true});}}
  if(cam&&!lyneyCut){cam.mark('cutinIn');cam.mark('cutinOut');}
  if(!early){await this.playerEffects(before,action,plan.effects,cam,cut,lyneyCut);await departure;}
  if(cam){cam.mark('end');await cam.finish();}
  if(plan.combine)await this.combine();
  for(const e of events.filter(e=>e.type==='injury'&&e.stage===3&&(before.heroes[e.hero]?.body[e.part]||0)<3))await this.cutin(e.hero,'injury-'+e.part);
  for(const hero of plan.collapseCutins){// 12-02: 정신 붕괴 곡 — 도는 동안 배경음악 90% 줄임, 끝나면 되돌림(효과음 버스, 받기 전이면 예전 효과음)
   const cue=this.clip?.('assets/audio/music-cues/collapse.mp3',{duck:.1});void Promise.resolve(cue).then(h=>{if(!h)void this.sound('collapse',{gain:.9});});await this.cutin(hero,'breakdown');}
  await this.blindMorph(before);await this.morph(before,plan.changed);await Promise.all([...this.pending]);
  if(plan.discarded.length)await Promise.all(plan.discarded.map((uid,i)=>wait(this.ms(i*22)).then(()=>this.leave(uid))));
 }
 if(events.some(e=>e.type==='victory')){void this.sound('stage_clear',{gain:.8});await this.effect('victory',$('.battle-field')||$('#screen'),{scale:.65});}this.render();
 if(after.phase==='battle'){
  if(plan.newBattle){this.callout('BATTLE START');for(const e of after.battle.enemies.filter(e=>e.hp>0&&(e.ward||e.hitWard)))void this.effect('guard',this.unit($(`[data-enemy="${e.id}"]`)),{enemy:true,celestial:['keeper','sentinel','star'].includes(e.kind),shield:true});}else if(action.type==='endTurn'){void this.sound('turn_start',{gain:.7,ui:true});this.callout(`YOUR TURN · ${String(after.battle.turn).padStart(2,'0')}`);}
  await this.deal(plan.drawn,plan.shuffled);
  if(!plan.drawn.length&&plan.newBattle)await this.deal(after.battle.hand.map(c=>c.uid));
  const call=$('.battle-callout');if(call){await wait(this.ms(100));call.classList.remove('visible');}
 }
 await Promise.all([...this.pending]);
 }finally{this.ultCam.stop();this.camera.clear();this.vfx.clear();$$('.motion-card,.floating-number').forEach(n=>n.remove());this.onBusy(false);this.onDone();}}
}
