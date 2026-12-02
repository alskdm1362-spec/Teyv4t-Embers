/* v0.52 #10 QA 「세부 조정」 탭: 지금 게임 상태를 그대로 받아 고친 뒤 다시 싣는다.
   qaTune(state, op)는 화면 없이 상태만 바꾸는 순수 함수(테스트용), mountQaTune은 QA 화면의 패널.
   하위 탭: 상태(원정 · 전투원) · 카드 구성 · 세이브 데이터 · 진행 · JSON.
   v0.53 §4-3 원칙:
   - 세이브 추가 · 편집 · 삭제는 게임과 같은 규칙 함수(savedata.js의 saveSlotProblem · storeSaveEntry · nextSaveId · saveDeleteProblem · SAVE_OUTCOMES)를 거친다.
     게임에서 막히는 상태(ID 중복, 잠긴 기록 삭제 · 교체, 없는 결과 이름)를 QA 도구가 만들지 않는다.
   - 규칙을 일부러 비켜 가는 기능(첫 클리어 튜토리얼 강제 시작 등)은 QA 표식(예: farmTutorial.force)으로만 하고,
     실제 진행 기록(비경 돌파 횟수 등)은 건드리지 않는다.
   - 결과 이름 · 칸 수 · 레벨 상한 같은 목록과 숫자를 여기 따로 적지 않는다(가져다 쓴다). */
import {HEROES,CARDS,PARTS,PART_NAMES,ownedDeck,hydrate,serialize,levelCap,XP_PER_LEVEL} from './engine.js';
const LV_MAX=levelCap({mode:'challenge'}); // 레벨 상한은 엔진 한 곳에서(QA는 도전 전선 상한까지 허용)
import {branchesOf,INSIGHTS} from './card-insights.js';
import {GEAR,GEAR_SLOTS,GEAR_SLOT_NAME,gearUsable,ASC_MAX} from './growth.js';
import {makeSaveEntry,SAVE_SLOTS,SAVE_OUTCOMES,saveSlotProblem,storeSaveEntry,saveDeleteProblem,normalizeOutcome} from './savedata.js';
import {EQUIPMENT} from './engine.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(Number(v)||0)));
export const TUNE_TABS=[['state','상태'],['cards','카드 구성'],['saves','세이브 데이터'],['progress','진행'],['json','JSON']];

/* v0.54 §3-2: 숫자 칸의 범위는 「규칙 범위」와 「지금 값」을 둘 다 포함한다(엔진은 상한 레벨에서도 경험치를 쌓는다 — 29도 가능).
   그래서 규칙 밖의 지금 값이 있어도 다른 칸만 고쳐 적용할 수 있다. 폼(min · max)과 적용(int)이 같은 함수를 쓴다. */
export const span=(lo,hi,cur)=>{const n=Number(cur);return Number.isFinite(n)?[Math.min(lo,n),Math.max(hi,n)]:[lo,hi];};
/* 상태 편집. 바꾼 사본을 돌려준다(원본은 건드리지 않는다). */
export function qaTune(state,op){
 const s=hydrate(serialize(state)),h=op.hero?s.heroes[op.hero]:null,c=s.collection;
 switch(op.type){
  case 'run':{for(const k of ['gold','hp','maxHp','shield','support'])if(op[k]!=null&&op[k]!=='')s[k]=int(op[k],0,999999);s.hp=Math.min(s.hp,s.maxHp);
   if(s.battle&&op.ap!=null&&op.ap!=='')s.battle.ap=int(op.ap,...span(0,20,s.battle.ap));break;}
  case 'hero':{if(!h)throw Error('전투원을 고르세요.');for(const [k,lo,hi] of [['level',1,LV_MAX],['xp',0,XP_PER_LEVEL-1],['stress',0,100],['scar',0,999],['lost',0,99]])if(op[k]!=null&&op[k]!=='')h[k]=int(op[k],...span(lo,hi,h[k]));
   for(const p of PARTS)if(op['body_'+p]!=null&&op['body_'+p]!=='')h.body[p]=int(op['body_'+p],0,3);
   if(op.breakdown!=null){h.breakdown=op.breakdown?{type:op.breakdown,failures:int(op.failures,0,10)}:null;}
   for(const slot of GEAR_SLOTS)if(op['gear_'+slot]!==undefined){const k=op['gear_'+slot]||null;if(k&&(!GEAR[k]||GEAR[k].slot!==slot))throw Error('그 칸의 장비가 아닙니다.');h.equipment[slot]=k;}
   break;}
  case 'addCard':{if(!h)throw Error('전투원을 고르세요.');const info=CARDS[op.key];if(!info||info.owner!==op.hero)throw Error('그 전투원의 카드가 아닙니다.');(h.acquired??=[]).push(op.key);
   if(op.toHand&&s.battle){s.battle.hand.push({owner:op.hero,key:op.key,uid:`qa-${op.key}-${Date.now()%1e6}-${s.battle.hand.length}`});}break;}
  case 'removeCard':{if(!h)throw Error('전투원을 고르세요.');const card=ownedDeck(s,op.hero).find(x=>x.uid===op.uid);if(!card)throw Error('덱에 없는 카드입니다.');
   const ai=(h.acquired||[]).lastIndexOf(card.key);if(card.uid.includes('-awaken-')&&ai>=0)h.acquired.splice(ai,1);else (h.removedCards??=[]).push(card.uid);break;}
  case 'restoreDeck':{if(!h)throw Error('전투원을 고르세요.');h.acquired=[];h.removedCards=[];h.upgrades={};break;}
  case 'awaken':{if(!h)throw Error('전투원을 고르세요.');if(!op.branch){delete h.upgrades[op.key];break;}if(!INSIGHTS[op.key]?.[op.branch])throw Error('그 카드에 없는 각성입니다.');h.upgrades[op.key]=op.branch;break;}
  case 'saveAdd':{if(!h)throw Error('전투원을 고르세요.');const outcome=op.outcome||'clear';if(!SAVE_OUTCOMES[outcome])throw Error('게임에 없는 결과입니다.');
   // 칸이 다 찼으면 게임과 같이 교체할 기록(잠기지 않은)을 골라야 한다. ID는 게임과 같은 늘기만 하는 번호(-s<번호>).
   storeSaveEntry(c,op.hero,makeSaveEntry(s,op.hero,outcome,{cards:CARDS,equipment:EQUIPMENT,ownedDeck}),{replace:op.replace||null});break;}
  case 'saveEdit':{const list=c.saveData[op.hero]||[],e=list.find(x=>x.id===op.id);if(!e)throw Error('세이브 데이터를 찾을 수 없습니다.');
   for(const [k,lo,hi] of [['level',1,LV_MAX],['value',0,99999],['ascension',0,ASC_MAX]])if(op[k]!=null&&op[k]!=='')e[k]=int(op[k],...span(lo,hi,e[k]));if(op.outcome){const o=normalizeOutcome(op.outcome);if(SAVE_OUTCOMES[o])e.outcome=o;else if(o!==e.outcome)throw Error('게임에 없는 결과입니다.');}if(op.savedAt)e.savedAt=String(op.savedAt).slice(0,20);
   for(const f of ['fav','locked'])if(op[f]!=null){if(op[f])e[f]=true;else delete e[f];}break;}
  case 'saveDelete':{const list=c.saveData[op.hero]||[],i=list.findIndex(x=>x.id===op.id);if(i<0)throw Error('세이브 데이터를 찾을 수 없습니다.');const problem=saveDeleteProblem(list[i]);if(problem)throw Error(problem);list.splice(i,1);break;}
  case 'saveClear':{c.saveData[op.hero]=(c.saveData[op.hero]||[]).filter(e=>saveDeleteProblem(e));break;} // 잠긴 기록은 남긴다
  case 'progress':{for(const [k,lo,hi] of [['clears',0,999],['runs',0,999]])if(op[k]!=null&&op[k]!=='')c[k]=int(op[k],lo,hi);
   if(op.tutorialDone!=null)c.tutorialDone=!!op.tutorialDone;
   /* reset = QA 표식(force)만: 비경 기록은 그대로 두고 다음 클리어 기록 화면에서 강제로 시작. done = 끝낸 것으로(force가 남지 않으니 재시작 예약도 취소). */
   if(op.farmTutorial==='reset')c.farmTutorial={force:true};
   else if(op.farmTutorial==='done')c.farmTutorial={step:99,art:null,done:true};
   if(op.unlock){const set=new Set(c.unlocked||[]);op.on?set.add(op.unlock):set.delete(op.unlock);set.add('lohen');c.unlocked=[...set];}
   if(op.matsHero)c.growth.mats[op.matsHero]=int(op.mats,0,9999);
   if(op.dust!=null&&op.dust!=='')c.growth.dust=int(op.dust,0,99999);
   if(op.guide==='reset')c.guideSeen=[];break;}
  default:throw Error('알 수 없는 조정입니다.');
 }
 return s;
}

/* ---------------- 패널 ---------------- */
// 숫자 칸의 min · max는 지금 값을 늘 포함한다(span) — 브라우저 입력 검사에 걸려 다른 칸까지 못 고치는 일이 없게.
const field=(label,name,value,{type='number',min=0,max=999999,attrs=''}={})=>{[min,max]=type==='number'?span(min,max,value):[min,max];return `<label class="qt-field"><span>${label}</span><input name="${name}" type="${type}" ${type==='number'?`min="${min}" max="${max}"`:''} value="${esc(value??'')}" ${attrs}></label>`;};
const select=(label,name,opts,value)=>`<label class="qt-field"><span>${label}</span><select name="${name}">${opts.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(value??'')?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;

export function mountQaTune({root,getState,send,status}){
 let tab='state',hero=null;
 const apply=op=>{const s=getState();if(!s){status('게임이 연결된 뒤 사용하세요.');return;}try{const next=qaTune(s,op);send('load',{state:JSON.parse(serialize(next))});status('조정을 적용했습니다.');setTimeout(draw,250);}catch(e){status(e.message);}};
 const formOp=(form,base)=>{const op={...base};for(const el of form.elements){if(!el.name)continue;op[el.name]=el.type==='checkbox'?el.checked:el.value;}return op;};
 function draw(){
  const s=getState();if(!s){root.innerHTML='<p class="qt-empty">게임이 연결되면 지금 상태를 불러옵니다.</p>';return;}
  const heroes=Object.keys(HEROES),inParty=s.party||[];if(!hero||!heroes.includes(hero))hero=inParty[0]||'lohen';const h=s.heroes[hero];
  const tabs=`<nav class="qt-tabs">${TUNE_TABS.map(([k,t])=>`<button type="button" data-qt-tab="${k}" class="${k===tab?'on':''}">${t}</button>`).join('')}</nav>`;
  const heroPick=`<div class="qt-heroes">${heroes.map(id=>`<button type="button" data-qt-hero="${id}" class="${id===hero?'on':''} ${inParty.includes(id)?'party':''}" style="--c:${HEROES[id].color}">${HEROES[id].name}</button>`).join('')}</div>`;
  let body='';
  if(tab==='state'){
   body=`<form data-qt-form="run"><h4>원정 · 전투</h4><div class="qt-grid">${field('모라','gold',s.gold)}${field('파티 체력','hp',s.hp)}${field('최대 체력','maxHp',s.maxHp)}${field('보호막','shield',s.shield)}${field('지원 게이지','support',s.support,{max:6})}${s.battle?field('행동력(AP)','ap',s.battle.ap,{max:20}):''}</div><button class="primary">원정 값 적용</button></form>`;
   body+=h?`${heroPick}<form data-qt-form="hero"><h4>${HEROES[hero].name}${inParty.includes(hero)?'':' <small>(파티 밖)</small>'}</h4><div class="qt-grid">${field('레벨','level',h.level,{min:1,max:LV_MAX})}${field('경험치','xp',h.xp,{max:XP_PER_LEVEL-1})}${field('스트레스','stress',h.stress,{max:100})}${field('상흔','scar',h.scar,{max:999})}${field('결손','lost',h.lost,{max:99})}
    ${PARTS.map(p=>select(PART_NAMES[p]||p,'body_'+p,[[0,'정상'],[1,'1단계'],[2,'2단계'],[3,'3단계']],h.body?.[p]||0)).join('')}
    ${select('붕괴','breakdown',[['','없음'],['despair','절망'],['distrust','불신'],['panic','공황'],['frenzy','폭주']],h.breakdown?.type||'')}${field('붕괴 실패','failures',h.breakdown?.failures||0,{max:10})}
    ${GEAR_SLOTS.map(slot=>select(GEAR_SLOT_NAME[slot],'gear_'+slot,[['','없음'],...Object.keys(GEAR).filter(k=>GEAR[k].slot===slot&&gearUsable(k,hero)).map(k=>[k,GEAR[k].name])],h.equipment?.[slot]||'')).join('')}</div><button class="primary">전투원 값 적용</button></form>`:'';
  }else if(tab==='cards'){
   const deck=h?ownedDeck(s,hero):[],pool=Object.keys(CARDS).filter(k=>CARDS[k].owner===hero&&!CARDS[k].generated);
   body=`${heroPick}<h4>${HEROES[hero].name} 덱 · ${deck.length}장${s.battle?' <small>(전투 중이면 다음 전투부터 덱에 반영, 「손패에도」를 켜면 지금 손에 넣음)</small>':''}</h4>
    <ul class="qt-deck">${deck.map(card=>{const br=branchesOf(card.key),cur=h.upgrades?.[card.key]||'';return `<li><b>${esc(CARDS[card.key]?.name||card.key)}</b><small>${card.key}</small>${br.length?`<select data-qt-awaken="${card.key}"><option value="">각성 없음</option>${br.map(b=>`<option value="${b}" ${b===cur?'selected':''}>${b} · ${esc(INSIGHTS[card.key][b].title||'')}</option>`).join('')}</select>`:'<em>각성 불가</em>'}<button type="button" data-qt-remove="${esc(card.uid)}">빼기</button></li>`;}).join('')}</ul>
    <form data-qt-form="addCard" class="qt-row">${select('카드 더하기','key',pool.map(k=>[k,`${CARDS[k].name} (${CARDS[k].cost??''})`]),pool[0])}<label class="qt-check"><input type="checkbox" name="toHand" ${s.battle?'':'disabled'}> 손패에도</label><button class="primary">더하기</button></form>
    <button type="button" data-qt-op="restoreDeck">시작 덱으로 되돌리기</button>`;
  }else if(tab==='saves'){
   const list=s.collection.saveData?.[hero]||[];
   const full=!!saveSlotProblem(list,null),swap=list.filter(e=>!e.locked);
   body=`${heroPick}<h4>${HEROES[hero].name} 세이브 데이터 · ${list.length}/${SAVE_SLOTS}</h4><form data-qt-form="saveAdd" class="qt-row">${select('결과','outcome',Object.entries(SAVE_OUTCOMES),'clear')}${full?select('교체할 기록(칸이 다 참)','replace',[['','— 고르세요 —'],...swap.map(e=>[e.id,`${e.savedAt||''} · ${SAVE_OUTCOMES[e.outcome]||e.outcome} · 전투력 ${e.value}`])],''):''}<button class="primary">지금 빌드로 세이브 추가</button></form><div class="qt-row"><button type="button" data-qt-op="saveClear">잠기지 않은 기록 지우기</button></div>
    ${list.map(e=>`<form data-qt-form="saveEdit" data-id="${esc(e.id)}" class="qt-save"><strong>${esc(e.savedAt||'')} · 덱 ${(e.deck||[]).length}장</strong><div class="qt-grid">${field('레벨','level',e.level,{min:1,max:LV_MAX})}${field('전투력','value',e.value,{max:99999})}${field('심층 각인','ascension',e.ascension||0,{max:ASC_MAX})}${select('결과','outcome',[...Object.entries(SAVE_OUTCOMES),...(SAVE_OUTCOMES[e.outcome]?[]:[[e.outcome,`알 수 없는 값 (${e.outcome})`]])],e.outcome)}${field('날짜','savedAt',e.savedAt,{type:'text'})}<label class="qt-check"><input type="checkbox" name="fav" ${e.fav?'checked':''}> 즐겨찾기</label><label class="qt-check"><input type="checkbox" name="locked" ${e.locked?'checked':''}> 잠금</label></div><div class="qt-row"><button class="primary">적용</button><button type="button" data-qt-del="${esc(e.id)}" ${e.locked?'disabled title="잠긴 기록은 지울 수 없습니다"':''}>삭제</button></div></form>`).join('')||'<p class="qt-empty">세이브 데이터가 없습니다.</p>'}`;
  }else if(tab==='progress'){
   const c=s.collection,gr=c.growth||{mats:{}};
   body=`<form data-qt-form="progress"><h4>진행</h4><div class="qt-grid">${field('클리어 횟수','clears',c.clears||0)}${field('원정 회차','runs',c.runs||0)}${field('생성 소재','dust',gr.dust||0)}<label class="qt-check"><input type="checkbox" name="tutorialDone" ${c.tutorialDone?'checked':''}> 튜토리얼 끝냄</label>${select('첫 클리어 튜토리얼','farmTutorial',[['','그대로'],['reset','다시 하게(다음 클리어 기록 화면에서)'],['done','끝낸 것으로']],'')}${select('가이드 읽음','guide',[['','그대로'],['reset','모두 안 읽음']],'')}</div><button class="primary">진행 값 적용</button></form>
    <h4>합류 · 잠재력 재료</h4><ul class="qt-deck">${Object.keys(HEROES).map(id=>`<li><b>${HEROES[id].name}</b><label class="qt-check"><input type="checkbox" data-qt-unlock="${id}" ${(c.unlocked||[]).includes(id)?'checked':''} ${id==='lohen'?'disabled':''}> 합류</label><label class="qt-field small"><span>재료</span><input type="number" min="0" max="9999" value="${gr.mats?.[id]||0}" data-qt-mats="${id}"></label></li>`).join('')}</ul>`;
  }else{
   body=`<h4>상태 JSON <small>(고친 뒤 「불러오기」 — 잘못된 값은 게임이 거절합니다)</small></h4><textarea class="qt-json" spellcheck="false">${esc(JSON.stringify(JSON.parse(serialize(s)),null,1))}</textarea><div class="qt-row"><button type="button" class="primary" data-qt-json>불러오기</button><button type="button" data-qt-copy>복사</button></div>`;
  }
  root.innerHTML=tabs+`<div class="qt-body">${body}</div>`;
 }
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.qtTab){tab=b.dataset.qtTab;draw();return;}
  if(b.dataset.qtHero){hero=b.dataset.qtHero;draw();return;}
  if(b.dataset.qtRemove){apply({type:'removeCard',hero,uid:b.dataset.qtRemove});return;}
  if(b.dataset.qtDel){apply({type:'saveDelete',hero,id:b.dataset.qtDel});return;}
  if(b.dataset.qtOp){apply({type:b.dataset.qtOp,hero});return;}
  if(b.hasAttribute('data-qt-json')){try{const next=JSON.parse(root.querySelector('.qt-json').value);send('load',{state:next});status('JSON 상태를 불러왔습니다.');}catch(err){status('JSON을 읽지 못했습니다: '+err.message);}return;}
  if(b.hasAttribute('data-qt-copy')){navigator.clipboard?.writeText(root.querySelector('.qt-json').value).then(()=>status('복사했습니다.'),()=>status('복사하지 못했습니다.'));}
 });
 root.addEventListener('submit',e=>{e.preventDefault();const f=e.target,kind=f.dataset.qtForm;const base={type:kind==='saveEdit'?'saveEdit':kind,hero,id:f.dataset.id};const op=formOp(f,base);if(kind==='hero'&&!op.breakdown)op.breakdown='';apply(op);});
 root.addEventListener('change',e=>{const el=e.target;if(el.dataset.qtAwaken!=null)apply({type:'awaken',hero,key:el.dataset.qtAwaken,branch:el.value});else if(el.dataset.qtUnlock)apply({type:'progress',unlock:el.dataset.qtUnlock,on:el.checked});else if(el.dataset.qtMats)apply({type:'progress',matsHero:el.dataset.qtMats,mats:el.value});});
 return {draw};
}
