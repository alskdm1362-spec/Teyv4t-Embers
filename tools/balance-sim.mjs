// v0.47 §4 밸런스 측정 봇.  node tools/balance-sim.mjs expedition <seeds...>   |   node tools/balance-sim.mjs raid <seeds...>
// 원정: 편성별 클리어·재시작·보스전 턴 수.  레이드: 원정을 깬 세이브로 케루빔을 치며 턴당 피해(D)·버틴 턴·사용 파티 수.
import {createGame,act,ENEMIES,HEROES,travelOptions,healingNeeds,legLocked,RAID_RULES,raidTotal,raidPhaseHp,heroStats} from '../dist/engine.js';
import {botTurn,finishCare,botGear,botShop} from '../tests/flow-helpers.mjs';
const go=(s,a)=>{const r=act(s,a);if(!r.ok)throw Error(a.type+': '+r.error);return r;};
export const PARTIES=[['lohen','durin','illuga'],['lohen','durin','jahoda'],['lohen','illuga','jahoda'],['lohen','kinich','cyno'],['lohen','lyney','cyno'],['lohen','kinich','lyney'],['lohen','illuga','kinich'],['lohen','jahoda','cyno'],['kinich','lyney','cyno'],['durin','illuga','jahoda'],['illuga','cyno','jahoda'],['durin','kinich','lyney'],['cyno','jahoda','lyney'],['kinich','illuga','durin']];
export const SYNERGY=new Set(['lohen+lyney+cyno','lohen+jahoda+cyno','illuga+cyno+jahoda','cyno+jahoda+lyney','lohen+kinich+lyney']);
const tag=p=>p.join('+');
export function lobbyState(seed,{veteran=true}={}){const s=createGame(seed,{tutorial:false});s.collection.tutorialDone=true;if(veteran){s.collection.endings=['first-front'];s.collection.clears=1;}s.phase='lobby';s.runActive=false;return s;}
export function expedition(s,party,seed,{maxRestarts=20,ascension=0}={}){
 go(s,{type:'newExpedition',party,seed,ascension});const bosses=[];let restarts=0,lastFarm=-1,cur=null,collapses=0;const was={};
 for(let n=0;n<20000&&s.phase!=='ending'&&restarts<maxRestarts;n++){
  for(const id of s.party){const on=!!s.heroes[id].breakdown;if(on&&!was[id])collapses++;was[id]=on;}
  if(s.phase!=='battle'&&(s.gearOffer||s.pendingEquip?.length))botGear(s);
  if(s.phase==='battle'){const boss=s.battle.enemies.find(e=>ENEMIES[e.kind]?.boss);cur=boss?{kind:boss.kind,node:s.node,turn:s.battle.turn,hp:boss.maxHp}:null;botTurn(s);if(cur&&s.phase!=='battle'&&s.phase!=='defeat')bosses.push({...cur,won:true});continue;}
  if(s.phase==='base'){if(healingNeeds(s).needed&&!s.healUsed)go(s,{type:'heal'});else if(lastFarm!==restarts&&restarts>0&&s.healUsed&&healingNeeds(s).needed){lastFarm=restarts;go(s,{type:'farm'});continue;}
   const broken=s.party.find(id=>s.heroes[id].breakdown);if(broken&&!s.careUsed)finishCare(s,broken);
   if(s.upgradeOffer){const c=s.upgradeOffer.candidates[0];go(s,{type:'upgrade',hero:c.owner,card:c.key,branch:c.branches?.[0]||'A'});}
   botShop(s);go(s,{type:'challenge'});}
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
/* v0.48 §9: 성장 상태. none = 성장 없음, mid = 중간(성유물 2개 · 잠재력 절반), target = 목표치(성유물 4개 · 잠재력 전부).
   성유물 보조 옵션은 구간의 가운데 값(치명 확률 7 · 치명 피해 14 · 공방체 6)으로 고정한다 — 운이 아니라 기대값을 잰다. */
import {POT_NODES} from '../dist/growth.js';
const MID={cr:7,cd:14,atk:6,def:6,hp:6},LOW={cr:4,cd:8,atk:3,def:3,hp:3};
const ROLE={lohen:'crit',cyno:'crit',kinich:'crit',durin:'deal',lyney:'deal',illuga:'guard',jahoda:'support'};
// 역할별 목표 장착: crit = 치명에 몰아준 딜러(4번 칸 치명 확률), deal = 보통 딜러(4번 칸 공격력%), guard = 방어력, support = 체력
const LOADOUT={crit:{sets:['C','C','B','B'],m3:'atk',m4:'cr'},deal:{sets:['C','C','B','B'],m3:'atk',m4:'atk'},guard:{sets:['E','E','E','E'],m3:'def',m4:'def'},support:{sets:['F','F','D','D'],m3:'hp',m4:'atk'}};
export function applyGrowth(s,preset){
 const gr=s.collection.growth;if(preset==='none')return;const full=preset==='target',vals=full?MID:LOW;
 for(const id of Object.keys(HEROES)){const L=LOADOUT[ROLE[id]],slots=full?[1,2,3,4]:[1,2];
  for(const slot of slots){const main=slot===1?'atkFlat':slot===2?'defFlat':slot===3?L.m3:L.m4,same=main.replace('Flat',''),a={id:++gr.artSeq,set:L.sets[slot-1],slot,main,subs:['atk','def','hp','cd','cr'].filter(k=>k!==same).map(k=>({k,v:vals[k]}))};gr.artifacts.push(a);gr.equipped[id][slot-1]=a.id;}
  for(const n of POT_NODES)gr.potential[id][n.id]=full?n.max:['n1','n4'].includes(n.id)?1:['n2','n3'].includes(n.id)?5:n.id==='n5'?3:0;}
}
export function statLine(s,id){const st=heroStats(id,s);return `${id} hp${st.hp} atk${st.atk} def${st.def} cr${Math.round(st.cr*100)} cd${Math.round(st.cd*100)}`;}
// 같은 빌드의 세이브를 n벌로 늘려, 토벌할 때까지 파티를 교대시킨다. 난이도는 상한(maxTier)과 무관하게 직접 건다.
export function raidSeries(s0,party,tier,{cap=40}={}){
 const s=JSON.parse(JSON.stringify(s0));for(const id of party){const base=s.collection.saveData[id][0];s.collection.saveData[id]=Array.from({length:cap},(_,i)=>({...JSON.parse(JSON.stringify(base)),id:base.id+'#'+i}));}
 const raid=s.collection.raid;Object.assign(raid,{tier,phase:1,hp:raidPhaseHp(tier,1),rage:0,used:[],parties:0,turns:0,cleared:false});
 let res=null,first=null;for(let n=0;n<cap;n++){res=raidParty(s,party.map(id=>s.collection.saveData[id][n].id));first??=res;if(res.cleared)break;}
 return {tier,cleared:res.cleared,parties:res.cleared?res.parties:cap+1,turns:res.turns,firstDealt:first.damageDealt,firstTurns:first.partyTurns,total:raidTotal(tier)};
}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,f1=n=>Math.round(n*10)/10;
if(process.argv[1]?.endsWith('balance-sim.mjs')){
 // v0.48: node tools/balance-sim.mjs growth <seeds...>  — 성장 상태(none · mid · target) × 원정(승천 0) × 레이드 난이도 1~4. ASC=5,10 을 주면 그 승천 단계의 원정만 잰다.
 if(process.argv[2]==='growth'){
  const seeds=process.argv.slice(3).map(Number),only=process.env.PARTIES?process.env.PARTIES.split(',').map(Number):null,presets=(process.env.GROWTH||'none,mid,target').split(','),ascs=process.env.ASC?process.env.ASC.split(',').map(Number):[0],tiers=(process.env.TIERS||'1,2,3,4').split(',').map(Number),rows=[];
  for(const seed of seeds)for(const [pi,party] of PARTIES.entries()){if(only&&!only.includes(pi))continue;for(const preset of presets)for(const asc of ascs){
   const s=lobbyState(seed,{veteran:true});applyGrowth(s,preset);s.collection.growth.ascension.unlocked=10;let r;
   try{r=expedition(s,party,seed,{ascension:asc});}catch(e){rows.push({seed,party:tag(party),growth:preset,asc,err:e.message.slice(0,80)});continue;}
   const row={seed,party:tag(party),growth:preset,asc,synergy:SYNERGY.has(tag(party)),lohen:party.includes('lohen'),cyno:party.includes('cyno'),cleared:r.cleared,restarts:r.restarts,collapses:r.collapses,bosses:r.bosses.map(b=>({k:b.kind,t:b.turn})),stats:party.map(id=>statLine(s,id)).join(' | ')};
   if(r.cleared&&asc===0&&tiers.length){keepSaves(s);row.raid=tiers.map(tier=>{try{return raidSeries(s,party,tier);}catch(e){return {tier,err:e.message.slice(0,60)};}});}
   rows.push(row);}}
  console.log(JSON.stringify(rows));process.exit(0);
 }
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
