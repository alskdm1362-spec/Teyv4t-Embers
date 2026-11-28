// v0.47 §4 밸런스 측정 봇.  node tools/balance-sim.mjs expedition <seeds...>   |   node tools/balance-sim.mjs raid <seeds...>
// 원정: 편성별 클리어·재시작·보스전 턴 수.  레이드: 원정을 깬 세이브로 케루빔을 치며 턴당 피해(D)·버틴 턴·사용 파티 수.
import {createGame,act,ENEMIES,HEROES,travelOptions,healingNeeds,legLocked,RAID_RULES,raidTotal} from '../dist/engine.js';
import {botTurn,finishCare} from '../tests/flow-helpers.mjs';
const go=(s,a)=>{const r=act(s,a);if(!r.ok)throw Error(a.type+': '+r.error);return r;};
export const PARTIES=[['lohen','durin','illuga'],['lohen','durin','jahoda'],['lohen','illuga','jahoda'],['lohen','kinich','cyno'],['lohen','lyney','cyno'],['lohen','kinich','lyney'],['lohen','illuga','kinich'],['lohen','jahoda','cyno'],['kinich','lyney','cyno'],['durin','illuga','jahoda'],['illuga','cyno','jahoda'],['durin','kinich','lyney'],['cyno','jahoda','lyney'],['kinich','illuga','durin']];
export const SYNERGY=new Set(['lohen+lyney+cyno','lohen+jahoda+cyno','illuga+cyno+jahoda','cyno+jahoda+lyney','lohen+kinich+lyney']);
const tag=p=>p.join('+');
export function lobbyState(seed,{veteran=true}={}){const s=createGame(seed,{tutorial:false});s.collection.tutorialDone=true;if(veteran){s.collection.endings=['first-front'];s.collection.clears=1;}s.phase='lobby';s.runActive=false;return s;}
export function expedition(s,party,seed,{maxRestarts=20}={}){
 go(s,{type:'newExpedition',party,seed});const bosses=[];let restarts=0,lastFarm=-1,cur=null,collapses=0;const was={};
 for(let n=0;n<20000&&s.phase!=='ending'&&restarts<maxRestarts;n++){
  for(const id of s.party){const on=!!s.heroes[id].breakdown;if(on&&!was[id])collapses++;was[id]=on;}
  if(s.phase==='battle'){const boss=s.battle.enemies.find(e=>ENEMIES[e.kind]?.boss);cur=boss?{kind:boss.kind,node:s.node,turn:s.battle.turn,hp:boss.maxHp}:null;botTurn(s);if(cur&&s.phase!=='battle'&&s.phase!=='defeat')bosses.push({...cur,won:true});continue;}
  if(s.phase==='base'){if(healingNeeds(s).needed&&!s.healUsed)go(s,{type:'heal'});else if(lastFarm!==restarts&&restarts>0&&s.healUsed&&healingNeeds(s).needed){lastFarm=restarts;go(s,{type:'farm'});continue;}
   const broken=s.party.find(id=>s.heroes[id].breakdown);if(broken&&!s.careUsed)finishCare(s,broken);
   if(s.upgradeOffer){const c=s.upgradeOffer.candidates[0];go(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
   for(const id of s.party)if(!s.heroes[id].equipment.weapon&&s.gold>=30)act(s,{type:'equip',hero:id,slot:'weapon',item:'plainSpear'});go(s,{type:'challenge'});}
  else if(s.phase==='reward')go(s,{type:'claimReward'});
  else if(s.phase==='travel')go(s,{type:'travel',id:travelOptions(s)[0].id});
  else if(s.phase==='refine'){const c=s.upgradeOffer.candidates[0];go(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
  else if(s.phase==='event'){const choices=s.eventOffer.choices.filter(c=>!legLocked(s,c)&&(c.cost.gold||0)<=s.gold),c=[...choices].sort((a,b)=>(a.cost.hp||0)+(a.cost.curse||0)*100+(a.cost.stress||0)-(b.cost.hp||0)-(b.cost.curse||0)*100-(b.cost.stress||0))[0];go(s,{type:'event',choice:c.id});}
  else if(s.phase==='eventRemove')go(s,{type:'eventRemoveCard',skip:true});
  else if(s.phase==='camp'){go(s,{type:'camp',choice:'rest'});go(s,{type:'leaveCamp'});}
  else if(s.phase==='cardReward'){const c=s.cardOffer.candidates[0];go(s,{type:'pickCard',hero:c.owner,card:c.key});}
  else if(s.phase==='defeat'){restarts++;go(s,{type:'restart'});}
  else throw Error('phase '+s.phase);}
 return {cleared:s.phase==='ending',restarts,collapses,bosses,node:s.node,stress:Math.max(...s.party.map(id=>s.heroes[id].stress||0)),levels:s.party.map(id=>s.heroes[id].level),upgrades:s.party.map(id=>Object.keys(s.heroes[id].upgrades||{}).length)};}
export function keepSaves(s){go(s,{type:'finishExpedition'});for(const id of s.pendingSave.entries.map(e=>e.hero))go(s,{type:'keepSaveData',hero:id});go(s,{type:'closeExpedition'});}
// 한 파티로 케루빔을 친다. 전멸하거나 토벌할 때까지.
export function raidParty(s,saveIds,{maxTurns=60}={}){go(s,{type:'startRaid',saves:saveIds});let guard=0;while(s.mode==='raid'&&guard++<4000){if(s.battle.turn>maxTurns){go(s,{type:'finishRaid'});break;}botTurn(s);}return s.lastRaidResult;}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,f1=n=>Math.round(n*10)/10;
if(process.argv[1]?.endsWith('balance-sim.mjs')){
 const mode=process.argv[2]||'expedition',seeds=process.argv.slice(3).map(Number);if(!seeds.length)seeds.push(1);
 const veteran=process.env.FIRST!=='1',only=process.env.PARTIES?process.env.PARTIES.split(',').map(Number):null,rows=[];
 for(const seed of seeds)for(const [pi,party] of PARTIES.entries()){if(only&&!only.includes(pi))continue;if(!veteran&&!party.includes('lohen'))continue; // 첫 원정은 로엔 고정
  const s=lobbyState(seed,{veteran});let r;try{r=expedition(s,party,seed);}catch(e){rows.push({seed,party:tag(party),err:e.message.slice(0,60)});continue;}
  const row={seed,party:tag(party),lohen:party.includes('lohen'),synergy:SYNERGY.has(tag(party)),cleared:r.cleared,restarts:r.restarts,collapses:r.collapses,node:r.node,bossTurns:r.bosses.map(b=>b.kind[0]+b.turn).join(' '),bosses:r.bosses,stress:r.stress,levels:r.levels.join('/'),upgrades:r.upgrades.join('/')};
  if(mode==='raid'&&r.cleared){keepSaves(s);const ids=party.map(id=>s.collection.saveData[id][0].id);
   // (가) 쓰러지지 않는 1페이즈 케루빔을 상대로: 첫 10턴의 턴당 피해 D와 버틴 턴 수
   {const t=JSON.parse(JSON.stringify(s));go(t,{type:'startRaid',saves:ids});const boss=t.battle.enemies[0];boss.hp=boss.maxHp=5e7;let d10=null,guard=0;while(t.mode==='raid'&&guard++<6000&&t.battle.turn<=40){if(d10===null&&t.battle.turn>10)d10=(5e7-t.battle.enemies[0].hp)/10;botTurn(t);}
    row.dps={D10:d10===null?null:Math.round(d10),survive:t.mode==='raid'?41:t.lastRaidResult?.partyTurns};}
   // (나) 실제 레이드를 한 파티로
   // (나) 실제 레이드: 같은 빌드의 세이브를 세 벌로 늘려 파티를 최대 세 번 교대한다
   for(const id of party){const base=s.collection.saveData[id][0];s.collection.saveData[id]=[0,1,2].map(i=>({...JSON.parse(JSON.stringify(base)),id:base.id+'#'+i}));}
   let res=null,first=null,n=0;for(;n<3;n++){res=raidParty(s,party.map(id=>s.collection.saveData[id][n].id));first??=res;if(res.cleared)break;}
   row.raid={dealt:first.damageDealt,turns:first.partyTurns,D:f1(first.damageDealt/first.partyTurns),phase:first.phase,cleared:first.cleared,parties:res.cleared?res.parties:4,allTurns:res.turns,total:raidTotal(1)};}
  rows.push(row);}
 console.log(JSON.stringify(rows));
}
