// 사용: node tools/v55-measure.mjs '[["ganyu","lohen","cyno"]]' '[1,2,3]'  (편성 목록, 시드 목록 — 결과는 편성마다 JSON 한 줄)
// v0.55 §8 봇 측정: 편성별 원정 — 보스전 턴, 붕괴, 전투원별 받은 피해 · 준 피해 · 회복 · 상흔 회복
import {act,ENEMIES,travelOptions,healingNeeds,legLocked} from '../dist/engine.js';
import {botTurn,finishCare,botGear,botShop} from '../tests/flow-helpers.mjs';
import {lobbyState} from './balance-sim.mjs';
let EV=[];const go=(s,a)=>{const r=act(s,a);if(!r.ok)throw Error(a.type+': '+r.error);EV.push(...r.events);return r;};
function run(party,seed){const s=lobbyState(seed);EV=[];go(s,{type:'newExpedition',party,seed});const bosses=[];let restarts=0,cur=null,collapses=0,scarHealed=0;const was={};let lastScar=0;const taken={};for(const id of party)taken[id]=0;
 for(let n=0;n<20000&&s.phase!=='ending'&&restarts<20;n++){
  for(const id of s.party){const on=!!s.heroes[id].breakdown;if(on&&!was[id])collapses++;was[id]=on;}
  const scarNow=s.party.reduce((t,id)=>t+(s.heroes[id].scar||0),0);
  if(s.phase!=='battle'&&(s.gearOffer||s.pendingEquip?.length))botGear(s);
  if(s.phase==='battle'){const boss=s.battle.enemies.find(e=>ENEMIES[e.kind]?.boss);cur=boss?{turn:s.battle.turn}:null;const before=s.party.map(id=>s.heroes[id].scar||0),lost0=s.party.map(id=>s.heroes[id].lost||0);const k=EV.length;
   botTurn(s);
   // botTurn은 엔진 act를 직접 부르므로, 상태 차이로 상흔 회복을 잰다
   s.party.forEach((id,i)=>{const d=before[i]-(s.heroes[id].scar||0);if(d>0&&s.phase==='battle')scarHealed+=d;const l=(s.heroes[id].lost||0)-lost0[i];if(l>0&&taken[id]!=null)taken[id]+=l;});
   if(cur&&s.phase!=='battle'&&s.phase!=='defeat')bosses.push(cur.turn);continue;}
  if(s.phase==='base'){if(healingNeeds(s).needed&&!s.healUsed)go(s,{type:'heal'});const broken=s.party.find(id=>s.heroes[id].breakdown);if(broken&&!s.careUsed)finishCare(s,broken);if(s.upgradeOffer){const c=s.upgradeOffer.candidates[0];go(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}botShop(s);go(s,{type:'challenge'});}
  else if(s.phase==='reward')go(s,{type:'claimReward'});
  else if(s.phase==='travel')go(s,{type:'travel',id:travelOptions(s)[0].id});
  else if(s.phase==='refine'){const c=s.upgradeOffer.candidates[0];go(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
  else if(s.phase==='event'){const ch=s.eventOffer.choices.filter(c=>!legLocked(s,c)&&(c.cost.gold||0)<=s.gold).sort((a,b)=>(a.cost.hp||0)+(a.cost.curse||0)*100+(a.cost.stress||0)-(b.cost.hp||0)-(b.cost.curse||0)*100-(b.cost.stress||0))[0];go(s,{type:'event',choice:ch.id});}
  else if(s.phase==='eventRemove')go(s,{type:'eventRemoveCard',skip:true});
  else if(s.phase==='camp'){go(s,{type:'camp',choice:'rest'});go(s,{type:'leaveCamp'});}
  else if(s.phase==='cardReward'){const c=s.cardOffer.candidates[0];go(s,{type:'pickCard',hero:c.owner,card:c.key});}
  else if(s.phase==='defeat'){restarts++;go(s,{type:'restart'});}
  else throw Error('phase '+s.phase);}
 const st=s.runStats||{};return {taken,cleared:s.phase==='ending',restarts,collapses,bosses,scarHealed,dmg:Object.fromEntries(party.map(id=>[id,st[id]?.dmg||0])),heal:Object.fromEntries(party.map(id=>[id,st[id]?.heal||0])),block:Object.fromEntries(party.map(id=>[id,st[id]?.block||0]))};}
const parties=JSON.parse(process.argv[2]),seeds=JSON.parse(process.argv[3]);
for(const p of parties){const rows=seeds.map(sd=>run(p,sd)),avg=f=>Math.round(rows.reduce((t,r)=>t+f(r),0)/rows.length*10)/10;
 console.log(JSON.stringify({party:p.join('+'),clear:rows.filter(r=>r.cleared).length+'/'+rows.length,restarts:avg(r=>r.restarts),collapses:avg(r=>r.collapses),bossTurns:avg(r=>r.bosses.reduce((a,b)=>a+b,0)/Math.max(1,r.bosses.length)),scarHealed:avg(r=>r.scarHealed),dmg:Object.fromEntries(p.map(id=>[id,avg(r=>r.dmg[id])])),heal:Object.fromEntries(p.map(id=>[id,avg(r=>r.heal[id])])),block:Object.fromEntries(p.map(id=>[id,avg(r=>r.block[id])])),taken:Object.fromEntries(p.map(id=>[id,avg(r=>r.taken[id])])),takenAll:avg(r=>Object.values(r.taken).reduce((a,b)=>a+b,0))}));}
