/* v0.51 #2-1 첫 클리어 뒤 튜토리얼: 세이브 데이터 기록 → 비경 → 성유물 장착.
   가이드 창은 띄우지 않고(가이드 항목은 조용히 「본 것」으로 기록), 마지막에 「성유물」 가이드 창 하나만 연다.
   진행은 state.collection.farmTutorial = {step, art}에 남는다(새로 고침해도 이어진다).
   단계마다 짚을 요소(target)와 다음 단계로 넘어가는 조건(done)을 둔다. 짚은 요소 밖은 누를 수 없다. */
import {guidePosition} from './tutorial-focus.js';
import {FARM_STEP_IDS} from './engine.js';

const $=sel=>sel&&typeof document!=='undefined'?document.querySelector(sel):null;
const team=s=>s.collection.domainTeam||[];
const teamFull=s=>{const ids=team(s).filter(Boolean),heroes=new Set(Object.entries(s.collection.saveData||{}).filter(([,l])=>l.length).map(([h])=>h));return ids.length>=Math.min(3,heroes.size)&&ids.length>0;};
const farmArt=s=>{const id=s.collection.farmTutorial?.art;return id?s.collection.growth.artifacts.find(a=>a.id===id):null;};

// ui: {modal, cznHero, cznTab, artEq, clearArtSel}
export const FARM_STEPS=[
 {id:'save',title:'세이브 데이터 기록',text:'원정에서 만든 빌드를 남깁니다. 세 전투원 모두 「기록하기」를 누르세요.',
  target:()=>'.save-decision:not(.keep) [data-action="save-keep"]',done:s=>s.phase==='saveData'&&s.pendingSave?.entries.every(x=>x.decision==='keep')},
 {id:'lobby',title:'로비로',text:'기록을 마쳤습니다. 로비로 돌아갑니다.',target:()=>'[data-action="close-expedition"]',done:s=>s.phase==='lobby'},
 {id:'domain',title:'비경',text:'이제 성유물 비경이 열렸습니다. 「비경」을 누르세요.',
  target:(s,ui)=>ui.modal==='run-gain'?'#overlay [data-action="gain-close"]':'[data-action="open-domain"]',
  copy:(s,ui)=>ui.modal==='run-gain'?['원정 보상','받은 잠재력 재료를 확인하고 닫으세요.']:null,done:(s,ui)=>ui.modal==='domain'},
 // v0.54 §1-3: 전멸로 돌아왔으면(retry) 결과 「확인」부터 짚고 「다시 도전」 문구를 한 번 띄운다.
 {id:'pick',title:'잃어버린 유산의 회랑',text:'첫 비경을 고르세요.',target:s=>s.lastDomainResult?'#overlay [data-action="domain-ack"]':'#overlay [data-action="domain-pick"][data-id="1"]',
  copy:s=>s.collection.farmTutorial?.retry?['다시 도전','이번에는 돌파하지 못했습니다. 다시 도전해 보세요.']:null,done:()=>!!$('#overlay .domain-team')},
 {id:'fill',title:'팀 편성',text:'빈 자리를 누르면 기록 화면이 열립니다.',
  target:(s,ui)=>ui.modal==='record-pick'?'#overlay .record-row[data-action="record-place"]:not([disabled])':'#overlay .team-slot.empty',
  copy:(s,ui)=>ui.modal==='record-pick'?['기록','세이브 데이터를 누르면 그 자리에 들어갑니다.']:team(s).some(Boolean)?['팀 편성','남은 빈 자리도 같은 방법으로 채우세요.']:null,
  done:(s,ui)=>ui.modal==='domain'&&teamFull(s)},
 {id:'enter',title:'진입',text:'세 명이 모였습니다. 「진입」을 누르세요.',target:()=>'#overlay [data-action="domain-start"]',done:s=>s.mode==='domain'},
 // v0.54 §1-3: 돌파(cleared)했을 때만 넘긴다. 전멸(또는 옛 저장의 철수)로 끝나면 farmAdvance가 「pick」으로 되돌린다.
 {id:'battle',quiet:true,done:(s,ui)=>!!s.lastDomainResult?.cleared&&ui.modal==='domain-result'},
 // v0.53 §1-3: 클리어 화면의 성유물 칸은 [data-action="clear-art"]. 아이콘을 누르지 않고 「확인」을 눌러도(결과가 닫히면) 이 단계와 다음 단계를 함께 넘긴다.
 {id:'loot',title:'얻은 성유물',text:'비경을 돌파하면 성유물을 얻습니다. 아이콘을 눌러 보세요.',target:()=>'#overlay [data-action="clear-art"]',done:(s,ui)=>ui.clearArtSel!=null||!s.lastDomainResult},
 {id:'ack',title:'확인',text:'성유물 정보는 이렇게 짧게 볼 수 있습니다. 「확인」을 누르세요.',target:()=>'#overlay [data-action="domain-ack"]',done:(s,ui)=>!s.lastDomainResult&&ui.modal!=='domain-result'},
 {id:'leave',title:'로비로',text:'오른쪽 위 ×로 로비에 돌아갑니다.',target:()=>'#overlay .surface-close',done:(s,ui)=>!ui.modal&&s.phase==='lobby'},
 {id:'people',title:'인물',text:'얻은 성유물을 끼워 봅시다. 「인물」을 누르세요.',target:()=>'[data-action="lobby-personnel"]',done:(s,ui)=>ui.modal==='lobby-personnel'},
 {id:'lohen',title:'로엔',text:'로엔을 고르세요.',target:()=>'#overlay [data-action="czn-hero"][data-hero="lohen"]',done:(s,ui)=>ui.modal==='lobby-personnel'&&ui.cznHero==='lohen'&&ui.touched==='czn-hero'},
 {id:'tab',title:'성유물',text:'「성유물」 탭을 누르세요.',target:()=>'#overlay [data-action="czn-tab"][data-tab="artifacts"]',done:(s,ui)=>ui.modal==='lobby-personnel'&&ui.cznTab==='artifacts'},
 {id:'slot',title:'성유물 칸',text:'방금 얻은 성유물의 부위 칸을 누르세요.',target:s=>`#overlay [data-action="art-slot"][data-slot="${farmArt(s)?.slot||1}"]`,done:(s,ui)=>ui.modal==='art-equip'},
 {id:'item',title:'얻은 성유물',text:'방금 얻은 성유물을 고르세요.',target:s=>farmArt(s)?`#overlay [data-action="eq-pick"][data-id="${farmArt(s).id}"]`:'#overlay [data-action="eq-pick"]',done:(s,ui)=>ui.modal==='art-equip'&&(!farmArt(s)||ui.artEq?.sel===farmArt(s).id)},
 {id:'subs',title:'부옵션',text:'아래 줄은 부옵션입니다. 등급(S · A · B)이 높을수록 수치가 큽니다. 확인했으면 「다음」.',target:()=>'#overlay .as-right .ad-subs',next:true},
 {id:'equip',title:'장착',text:'「장착」을 누르면 로엔이 이 성유물을 낍니다.',target:()=>'#overlay [data-action="art-equip"]',done:s=>{const a=farmArt(s);return !!a&&Object.values(s.collection.growth.equipped||{}).flat().includes(a.id);}},
];
export const FARM_END_GUIDE=['lobby','artifacts'];
const stepAt=id=>FARM_STEPS.findIndex(x=>x.id===id),EQUIP_FROM=stepAt('people');
/* v0.54 §1-3: 다음 단계로 넘기는 판단(화면 없이도 돈다 — 테스트가 직접 부른다). 돌려주는 값: {moved, finished}.
   - 「battle」에서 돌파하지 못한 결과가 나오면 「pick」으로 되돌린다(retry 표식, 얻은 성유물 기록은 비움).
   - 장착 단계(「people」부터)에 왔는데 이번에 얻은 성유물이 없으면(ID가 비었거나 분해됨) 장착 단계를 건너뛰고 끝낸다. */
export function farmAdvance(s,ui){const ft=s.collection.farmTutorial;let moved=false;
 for(let guard=0;guard<FARM_STEPS.length*2;guard++){const st=FARM_STEPS[ft.step];if(!st)return {moved,finished:true};
  if(st.id==='battle'&&s.lastDomainResult&&!s.lastDomainResult.cleared){ft.step=stepAt('pick');ft.retry=true;ft.art=null;moved=true;continue;}
  if(ft.step>=EQUIP_FROM&&!farmArt(s))return {moved:true,finished:true};
  if(st.done&&st.done(s,ui)){if(st.id==='loot'&&ui.clearArtSel!=null)ft.art=ui.clearArtSel;if(st.id==='battle'&&!ft.art)ft.art=s.lastDomainResult?.drops?.[0]??null;if(st.id==='pick')delete ft.retry;ft.step++;moved=true;continue;}
  break;}
 return {moved,finished:false};}

// 첫 클리어로 세이브 기록 화면에 왔을 때 시작한다. 이미 끝냈으면 다시 시작하지 않는다.
// QA 「다시 하게」는 {force:true} 표식만 남긴다: 비경 돌파 기록 검사를 건너뛰고, 시작하면 표식을 지운다(실제 비경 기록은 그대로).
export function farmTutorialStart(s){const c=s.collection,force=!!c.farmTutorial?.force;if(c.farmTutorial&&!force)return false;if(s.phase!=='saveData'||s.pendingSave?.outcome!=='clear'||(c.clears||0)<1)return false;if(!force&&Object.values(c.growth?.domain?.clears||{}).some(n=>n>0))return false; // 비경을 이미 돌아 본 사람에게는 열지 않는다
c.farmTutorial={step:0,art:null};return true;}
export const farmTutorialActive=s=>!!s.collection?.farmTutorial&&!s.collection.farmTutorial.done&&!s.collection.farmTutorial.force;

export class FarmCoach{
 constructor({getState,getUi,save,finish}){this.getState=getState;this.getUi=getUi;this.save=save;this.finish=finish;this.root=null;this.raf=0;this.touched=null;
  document.addEventListener('click',e=>{const el=e.target.closest?.('[data-action]');if(el)this.touched=el.dataset.action;this.later();},true);
  new MutationObserver(()=>this.later()).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',()=>this.later());document.addEventListener('animationend',()=>this.later(),true);}
 later(){cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(()=>requestAnimationFrame(()=>this.update()));}
 hide(){this.root?.remove();this.root=null;}
 update(){
  const s=this.getState();if(!farmTutorialActive(s)){this.hide();return;}const ft=s.collection.farmTutorial,ui={...this.getUi(),touched:this.touched};
  // 지난 단계들이 이미 끝났으면 건너뛴다(새로 고침 · 빠른 조작).
  const {moved,finished}=farmAdvance(s,ui);if(moved){this.touched=null;this.save();}if(finished){this.done();return;}
  const st=FARM_STEPS[ft.step];if(!st){this.done();return;}
  if(st.quiet||s.phase==='battle'){this.hide();return;}
  // 등장 연출 중(투명)인 대상은 다 나타난 뒤 짚는다.
  const el=[...document.querySelectorAll(st.target(s,ui))].find(n=>n.getBoundingClientRect().width>0&&+getComputedStyle(n).opacity>.2&&!n.closest('.cs-anim')?.getAnimations?.({subtree:true}).some(a=>a.playState==='running'));if(!el){this.hide();return;}
  const [title,text]=st.copy?.(s,ui)||[st.title,st.text],b=el.getBoundingClientRect(),pad=6,r={x:Math.max(0,b.x-pad),y:Math.max(0,b.y-pad),width:b.width+pad*2,height:b.height+pad*2},w=innerWidth,h=innerHeight;
  if(!this.root){this.root=document.createElement('div');this.root.id='farm-coach';document.body.append(this.root);}
  const key=st.id+'|'+title;if(this.root.dataset.key!==key){this.root.dataset.key=key;this.root.innerHTML=`<svg class="fc-mask" aria-hidden="true"><path fill-rule="evenodd"/><rect class="fc-ring" rx="10"/></svg><div class="fc-callout" role="status"><small>${ft.step+1} / ${FARM_STEPS.length}</small><strong>${title}</strong><p>${text}</p>${st.next?'<button type="button" class="fc-next">다음</button>':''}</div>`;
   const path=this.root.querySelector('path');for(const ev of ['pointerdown','click'])path.addEventListener(ev,e=>{e.stopPropagation();e.preventDefault();});
   this.root.querySelector('.fc-next')?.addEventListener('click',()=>{ft.step++;this.save();this.later();});}
  const svg=this.root.querySelector('svg');svg.setAttribute('width',w);svg.setAttribute('height',h);svg.querySelector('path').setAttribute('d',`M0 0H${w}V${h}H0Z M${r.x} ${r.y}h${r.width}v${r.height}h-${r.width}Z`);
  const ring=svg.querySelector('.fc-ring');ring.setAttribute('x',r.x);ring.setAttribute('y',r.y);ring.setAttribute('width',r.width);ring.setAttribute('height',r.height);
  const box=this.root.querySelector('.fc-callout'),size=box.getBoundingClientRect(),p=guidePosition(r,size.width,size.height,w,h);box.style.left=p.x+'px';box.style.top=p.y+'px';
 }
 done(){const s=this.getState();if(s.collection.farmTutorial&&!s.collection.farmTutorial.done){s.collection.farmTutorial.done=true;this.save();this.hide();this.finish?.();}else this.hide();}
}
