import assert from 'node:assert/strict';
import {act,cardInfo,CARDS,healingNeeds,travelOptions,legLocked,gearPrice,isHealCard,pickDrawChoices} from '../dist/engine.js';
import {GEAR,gearUsable} from '../dist/growth.js';
export function completeJoin(s){const go=a=>{const r=act(s,a);assert.ok(r.ok,r.error);};if(s.phase==='arrival')go({type:'ackRecruit'});while(s.phase==='joinDialogue')go({type:'joinNext'});}
export function finishCare(s,hero){const go=a=>{const r=act(s,a);assert.ok(r.ok,r.error);};go({type:'careStart',hero});for(let i=0;i<20;i++)go({type:'careNext'});go({type:'calm',hero});}

function action(s,a){const r=act(s,a);assert.equal(r.ok,true,r.error);return r;}
// v0.48 §2: 3택 1에서 등급이 높은 것을 고르고, 빈 칸이 있거나 지금 것보다 등급이 높으면 끼운다. 아니면 가방에 둔다.
const GRADE_RANK={common:1,rare:2,elite:3};
export function botGear(s){
 if(s.gearOffer?.options?.length){const pick=[...s.gearOffer.options].sort((a,b)=>GRADE_RANK[GEAR[b].grade]-GRADE_RANK[GEAR[a].grade])[0];action(s,{type:'pickGear',item:pick});}
 for(let n=0;n<9&&s.pendingEquip?.length;n++){const key=s.pendingEquip[0],e=GEAR[key],rank=id=>GRADE_RANK[GEAR[s.heroes[id].equipment[e.slot]]?.grade]||0,cand=s.party.filter(id=>gearUsable(key,id)&&!s.heroes[id].retired).sort((a,b)=>rank(a)-rank(b));
  if(cand.length&&rank(cand[0])<GRADE_RANK[e.grade])action(s,{type:'equipPending',hero:cand[0],item:key});else action(s,{type:'skipPendingEquip'});}
}
export function botShop(s){const shop=s.shop;if(s.phase!=='base'||!shop||(Array.isArray(shop.bought)?shop.bought.length:shop.bought))return;const best=shop.stock.filter(k=>gearPrice(s,k)<=s.gold&&s.party.some(id=>gearUsable(k,id)&&(GRADE_RANK[GEAR[s.heroes[id].equipment[GEAR[k].slot]]?.grade]||0)<GRADE_RANK[GEAR[k].grade])).sort((a,b)=>GRADE_RANK[GEAR[b].grade]-GRADE_RANK[GEAR[a].grade])[0];if(best){action(s,{type:'buyGear',item:best});botGear(s);}}
// v0.55: 가장 큰 공격을 받는 동료(감우 자신 제외) — 「기린의 수호」 대상
function threatened(s){const by={};for(const e of s.battle.enemies.filter(e=>e.hp>0&&!e.stun)){const t=e.intent?.coverFrom||e.intent?.target;if(t&&t!=='ganyu'&&!s.heroes[t]?.retired)by[t]=Math.max(by[t]||0,e.intent?.damage||0);}return Object.entries(by).filter(([id])=>!(s.battle.guard?.[id]>0)).sort((a,b)=>b[1]-a[1])[0]?.[0]||null;}
// A plain greedy player: best value card first, guards only when a hit is coming.
export function botTurn(s){
 const b=s.battle;
 if(b.pickDraw){const c=pickDrawChoices(s)[0];action(s,c?{type:'pickDraw',uid:c.uid}:{type:'pickDraw',skip:true});return;}
 if(b.chooseDiscard){const d=b.discardCtx;if(d?.optional){action(s,{type:'discardDone'});return;}const sorted=b.hand.map(c=>({c,i:cardInfo(s,c)})).filter(x=>!(d?.filter==='nonShard'&&x.i.shard)).sort((a,b)=>a.i.amount-b.i.amount);action(s,{type:'discard',uid:sorted[0].c.uid});return;}
 const enemies=b.enemies.filter(e=>e.hp>0);
 const target=[...enemies].sort((a,b)=>(a.kind==='star'?-1:b.kind==='star'?1:0)||(a.hp+a.ward)-(b.hp+b.ward))[0];
 if(s.support>=2&&!b.supportUsed){const hero=s.party.includes('durin')&&s.hp<s.maxHp*.45?'durin':s.party.includes('lohen')?'lohen':s.party[0];action(s,{type:'support',hero,target:target.id});return;}
 const incoming=enemies.reduce((n,e)=>n+(e.intent?.damage||0),0);
 const cards=b.hand.map(c=>({c,i:cardInfo(s,c)})).filter(x=>x.i.cost<=b.ap&&!(x.i.perTurnUse&&(b.turnUses?.[x.c.key]||0)>=x.i.perTurnUse)).map(x=>{
  const i=x.i;let value=-100;
  if(i.type==='attack')value=(i.amount+(i.target==='all'?(enemies.length-1)*i.amount:0))/(i.cost||.5)+3;
  if(i.type==='focus'&&b.hand.some(c=>CARDS[c.key].type==='attack'&&c.owner===x.c.owner))value=40;
  if(i.type==='energy')value=45;
  if(i.type==='draw'&&b.hand.length<6)value=35;
  if(i.type==='guard'||i.type==='counter'){const mine=enemies.reduce((n,e)=>n+(e.stun?0:e.intent?.damage||0),0),have=s.shield||0;value=have<mine?i.amount/(i.cost||.5)+(s.hp<s.maxHp*.4?10:0):0;}
  if(i.type==='cover')value=1;
  if(i.type==='breakdown')value=20;
  if(i.type==='skill')value=(i.keywords||[]).includes('unplayable')?-100:i.cost===0?30:4;
  if(i.xCost)value=b.ap>=2?60:-100;
  // v0.55 §13 신규 3인의 봇 행동
  const k=x.c.key,ops=JSON.stringify(i.ops||[]);
  if(x.c.owner==='citlali'){if(isHealCard(i))value=s.hp<=s.maxHp*.6||s.party.some(id=>(s.heroes[id].scar||0)>0)?50:6;if((b.stardust||0)===2&&ops.includes('"star"'))value+=20;if(k==='ct_lullaby')value=s.party.some(id=>!s.heroes[id].retired&&s.heroes[id].stress>=60)?30:-100;}
  if(x.c.owner==='ganyu'){if(k==='g_qilin')value=threatened(s)?35:-100;if(k==='g_bloom'&&(b.bloom||0)>=2)value=-100;if(k==='g_repay')value+=(b.ganyuHitsLast||0)>0?15:-10;}
  if(x.c.owner==='collei'){const w=enemies.some(e=>!(e.wither>0));if(k==='co_vine'||k==='co_snare')value=w?45:-100;if(k==='co_weak')value=(target.crack||0)>=3?55:-100;if(k==='co_mark')value=b.turn===1?50:8;}
  return {...x,value};
 }).sort((a,b)=>b.value-a.value);
 if(cards[0]?.value>0){const {c,i}=cards[0];const ally=c.key==='ct_lullaby'?[...s.party].filter(id=>!s.heroes[id].retired).sort((x,y)=>s.heroes[y].stress-s.heroes[x].stress)[0]:c.key==='g_qilin'?threatened(s):s.party.find(id=>!s.heroes[id].retired);
  const foe=c.key==='co_vine'?enemies.find(e=>!(e.wither>0))||target:target;action(s,{type:'play',uid:c.uid,target:i.target==='ally'?ally:foe.id});return;}
 action(s,{type:'endTurn'});
}
// Walks a whole expedition with legal actions only. Returns what it saw.
export function botExpedition(s,{maxRestarts=12}={}){
  const visited=new Set(),turn=botTurn;
  let restarts=0,lastFarm=-1;for(let n=0;n<12000&&s.phase!=='ending'&&restarts<maxRestarts;n++){
   visited.add(s.node);if(s.phase!=='battle'&&(s.gearOffer||s.pendingEquip?.length))botGear(s);
   if(s.phase==='base'){
    if(healingNeeds(s).needed&&!s.healUsed)action(s,{type:"heal"});
    else if(lastFarm!==restarts&&restarts>0&&s.healUsed&&healingNeeds(s).needed){lastFarm=restarts;action(s,{type:'farm'});continue;}
    const broken=s.party.find(id=>s.heroes[id].breakdown);if(broken&&!s.careUsed)finishCare(s,broken);
    if(s.upgradeOffer){const c=s.upgradeOffer.candidates[0];action(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
    botShop(s);
    action(s,{type:'challenge'});
   }else if(s.phase==='battle')turn(s);
   else if(s.phase==='reward')action(s,{type:'claimReward'});
   else if(s.phase==='travel')action(s,{type:'travel',id:travelOptions(s)[0].id});
   else if(s.phase==='refine'){const c=s.upgradeOffer.candidates[0];action(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
   else if(s.phase==='event'){const choices=s.eventOffer.choices.filter(c=>!legLocked(s,c)&&(c.cost.gold||0)<=s.gold),c=[...choices].sort((a,b)=>(a.cost.hp||0)+(a.cost.curse||0)*100+(a.cost.stress||0)-(b.cost.hp||0)-(b.cost.curse||0)*100-(b.cost.stress||0))[0];action(s,{type:'event',choice:c.id});}
   else if(s.phase==='eventRemove')action(s,{type:'eventRemoveCard',skip:true});
   else if(s.phase==='camp'){action(s,{type:'camp',choice:'rest'});action(s,{type:'leaveCamp'});}
   else if(s.phase==='cardReward'){const c=s.cardOffer.candidates[0];action(s,{type:'pickCard',hero:c.owner,card:c.key});}
   else if(s.phase==='defeat'){restarts++;action(s,{type:'restart'});}
   else throw Error('Unexpected expedition phase '+s.phase);
  }
  return {visited,restarts,cleared:s.phase==='ending'};
}
