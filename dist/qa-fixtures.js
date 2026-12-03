/* Explicit test scenarios. This module is loaded only by qa.html. */
import {EVENTS} from './expedition-content.js';
import {RECRUIT_HEROES,createGame,act,serialize,hydrate,ownedDeck,makeUpgradeOffer,rollLoot,ROUTE,scarLimit,partyMaxHp,raidPhaseHp} from './engine.js';
export const QA_SCENARIOS={title:'타이틀',prologue:'프롤로그 · 통신',prologueCity:'프롤로그 · 앨리스',tutorialBase:'튜토리얼 · 거점에서 로비로',tutorialLobby:'튜토리얼 · 로비에서 원정으로',lobby:'메인 로비',formation:'출전 편성 · 첫 클리어 전',formationFree:'출전 편성 · 자유 편성',tutorial:'튜토리얼 1 · 카드',partner:'튜토리얼 2 · 파트너',recruitTalk1:'첫 지원 요청 대화',recruitTalk2:'두 번째 지원 요청 대화',arrival:'합류 연출',joinDialogue:'합류 대화',care:'정신 안정 · 붕괴',refine:'전술 각성 · 네 방향',event:'랜덤 사건',loot:'정예 전리품 · 각성',equipment:'획득 장비 장착',eventRemove:'사건 · 카드 제거',elite:'정예전',lateBase:'확장 구간 거점',recruit1:'첫 동료 선택',recruit2:'두 번째 동료 선택',base:'거점',camp:'야영',awakening:'전투 중 전술 각성 · 첫 카드 사용',battle:'일반 전투',special:'특수 카드 생성',eventPremium:'고급 장비 · 디버프 사건',eyesSerious:'눈 중상 · 카드 블러',eyesLoss:'눈 결손 · 실명',collapse:'정신 붕괴',collapseStep:'붕괴 1→2단계 전환 직전',injury:'부상 상태 창',reward:'전투 보상',travel:'경로 선택',boss:'후반 보스',defeat:'전멸 · 시간 역행',ending:'개발판 엔딩',raid:'레이드 · 편성',raidMid:'레이드 · 2페이즈에서 교대',raidBattle:'레이드 · 전투',raidResult:'레이드 · 파티 교대 정산',gearOffer:'장비 · 3개 중 1개',growth:'성장 · 로비(성유물 · 잠재력 · 심층)',domainBattle:'비경 · 전투',domainResult:'비경 · 돌파 결과'};
const go=(s,a)=>{const r=act(s,a);if(!r.ok)throw Error(r.error);};
// v0.47: QA 장면의 첫 손패는 난수에 기대지 않는다. 대표 전투원의 각성 가능한 시작 카드, 둘째의 시작 카드 세 종, 셋째의 기본 공격.
// (난수를 쓰는 규칙이 바뀌어도 장면과 가이드 스크린샷이 그대로 남는다.)
import {V2_STARTERS,awakenable} from './cards-v2.js';
function stableHand(s){const b=s.battle;if(!b||s.phase!=='battle'||s.tutorial?.active||b.hand.some(c=>c.parts))return s;
 const pool=[...b.hand,...b.draw],take=[],grab=(owner,key)=>{const i=pool.findIndex(c=>c.owner===owner&&c.key===key);if(i>=0)take.push(pool.splice(i,1)[0]);};
 const [a,b2,c]=s.party,uniq=id=>[...new Set(V2_STARTERS[id]||[])];
 if(a)grab(a,uniq(a).find(awakenable)||uniq(a)[0]);if(b2)for(const k of uniq(b2))grab(b2,k);if(c)grab(c,uniq(c).find(k=>!awakenable(k))||uniq(c)[0]);
 const n=b.hand.length;while(take.length<n&&pool.length)take.push(pool.shift());b.hand=take.slice(0,n);b.draw=[...take.slice(n),...pool];for(const x of b.hand)delete x.initiative;return s;}
const STABLE_HANDS=new Set(['battle','awakening','boss','elite','special']);
// v0.47: 레이드 장면. 거점 상태에서 원정을 끝내 세이브 데이터를 남기고 로비로 온 다음 만든다.
function raidFixture(kind,options){const s=buildFixture('base',options);for(const id of s.party){const h=s.heroes[id];h.level=5;}s.heroes[s.party[0]].upgrades={...(s.heroes[s.party[0]].upgrades||{}),[V2_STARTERS[s.party[0]].find(awakenable)]:'A'};
 go(s,{type:'finishExpedition'});for(const e of s.pendingSave.entries)go(s,{type:'keepSaveData',hero:e.hero});go(s,{type:'closeExpedition'});
 const ids=s.party?Object.values(s.collection.saveData).flat().map(e=>e.id):[];if(kind==='raid')return s;
 const raid=s.collection.raid;if(kind==='raidMid'||kind==='raidResult'){raid.phase=2;raid.hp=Math.round(raidPhaseHp(raid.tier,2)*.62);raid.parties=1;raid.turns=7;raid.used=[ids[2]];}
 if(kind==='raidMid')return s;
 go(s,{type:'startRaid',saves:ids.slice(0,2)});if(kind==='raidResult'){const boss=s.battle.enemies[0];boss.hp=Math.round(boss.hp*.4);go(s,{type:'finishRaid'});return s;}
 return stableHand(s);}
const RAID_SCENES=new Set(['raid','raidMid','raidBattle','raidResult']);
// v0.48: 성장 장면. 원정을 한 번 끝낸 로비에 성유물 · 재료 · 잠재력 · 심층을 채운다(성유물 수치는 고정 난수).
import {rollArtifact} from './growth.js';
function growthFixture(kind,options){const s=raidFixture('raid',options),gr=s.collection.growth;const party=Object.keys(s.collection.saveData).filter(id=>s.collection.saveData[id].length).slice(0,3);s.collection.endings=['first-front'];s.collection.clears=3;
 let seed=20261129;const roll=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},add=o=>{const a=rollArtifact(roll,o);a.id=++gr.artSeq;gr.artifacts.push(a);return a;};
 for(let i=0;i<22;i++)add({});for(const [id,set] of [[party[0],'A'],[party[1],'E']])for(const slot of [1,2,3,4])gr.equipped[id][slot-1]=add({set,slot}).id;
 gr.dust=345;gr.common=4;gr.mats[party[0]]=9;gr.mats[party[1]]=3;Object.assign(gr.potential[party[0]],{n1:1,n2:6,n3:3,n4:1,n5:2});gr.domain.clears={1:3,2:1};gr.domain.idleAt=Date.now()-5.5*3600e3;gr.ascension.unlocked=4;gr.ascension.picked=2;gr.lastGain=null;
 if(kind==='growth')return s;
 go(s,{type:'startDomain',id:1,saves:party.map(id=>s.collection.saveData[id][0].id),now:Date.now()});if(kind==='domainBattle')return stableHand(s);
 for(let n=0;n<2&&s.mode==='domain';n++){for(const e of s.battle.enemies)e.hp=1;const c=s.battle.hand.find(c=>c.owner&&s.battle.ap>=0),atk={uid:'qa-win',owner:party[0],key:V2_STARTERS[party[0]][0]};s.battle.hand.push(atk);s.battle.ap=6;s.battle.noCrit=true;
  for(const e of [...s.battle.enemies]){if(s.phase!=='battle')break;const live=s.battle.enemies.find(x=>x.hp>0);if(!live)break;const card={uid:'qa-win-'+n+'-'+live.id,owner:party[0],key:V2_STARTERS[party[0]][0]};s.battle.hand.push(card);s.battle.ap=6;go(s,{type:'play',uid:card.uid,target:live.id});}
  if(s.phase==='domainNext')go(s,{type:'domainAdvance'});}
 return s;}
const GROWTH_SCENES=new Set(['growth','domainBattle','domainResult']);
export function qaFixture(kind,options={}){if(RAID_SCENES.has(kind))return raidFixture(kind,options);if(GROWTH_SCENES.has(kind))return growthFixture(kind,options);const s=buildFixture(kind,options);return STABLE_HANDS.has(kind)?stableHand(s):s;}
function buildFixture(kind,{seed=20261122,hero='lohen',pair=['durin','illuga'],breakdown='despair',failures=0,part='eyes',stage=2}={}){
 if(kind==='special')pair=['durin','jahoda'];
 const s=createGame(seed);if(kind==='title')return s;if(kind==='prologue'||kind==='prologueCity'){go(s,{type:'start',prologue:true});if(kind==='prologueCity')for(let i=0;i<6;i++)go(s,{type:'prologueNext'});return s;}go(s,{type:'start'});if(kind==='tutorial')return s;go(s,{type:'skipTutorial'});if(kind==='recruitTalk1')return s;go(s,{type:'skipRecruitDialogue'});if(kind==='recruit1')return s;
 const choices=[...new Set(pair.filter(id=>['durin','illuga','jahoda'].includes(id)))];for(const id of ['durin','illuga','jahoda'])if(choices.length<2&&!choices.includes(id))choices.push(id);
 if(hero!=='lohen'&&!choices.includes(hero)&&RECRUIT_HEROES.includes(hero))choices[1]=hero;
 if(['arrival','joinDialogue'].includes(kind)&&RECRUIT_HEROES.includes(hero)){choices[0]=hero;}go(s,{type:'recruit',hero:choices[0]});if(kind==='arrival')return s;go(s,{type:'ackRecruit'});if(kind==='joinDialogue')return s;while(s.phase==='joinDialogue')go(s,{type:'joinNext'});if(kind==='partner')return s;go(s,{type:'skipTutorial'});if(kind==='recruitTalk2')return s;go(s,{type:'skipRecruitDialogue'});if(kind==='recruit2')return s;go(s,{type:'recruit',hero:choices[1]});go(s,{type:'ackRecruit'});while(s.phase==='joinDialogue')go(s,{type:'joinNext'});
 if(kind==='tutorialBase')return s;if(kind==='tutorialLobby'){go(s,{type:'returnToLobby'});return s;}
 // 나머지 장면은 튜토리얼을 마친 뒤의 상태다(거점 → 로비 → 원정으로 돌아오기).
 go(s,{type:'returnToLobby'});go(s,{type:'resumeExpedition'});
 // v0.39 QA: 고른 전투원 셋으로 바로 편성한다 (예전에는 모집 순서 때문에 로엔·두린·일루가·야호다만 됐다)
 {const want=[...new Set([hero,...pair])].filter(id=>s.heroes[id]);if(want.length===3&&kind!=='special'){s.party=want;s.maxHp=partyMaxHp(s);}}
 s.gold=250;s.hp=Math.round(s.maxHp*.76);s.support=6;for(const h of Object.values(s.heroes)){h.level=2;h.xp=8;h.stress=35;}
 if(kind==='equipment'){s.inventory=['plainSpear','wardCharm','nightBow'];s.heroes[s.party[0]].equipment.weapon='plainSpear';s.pendingEquip=['nightBow'];return s;}
 if(kind==='gearOffer'){s.phase='reward';s.battle=null;s.lastReward={gold:24,xp:10,pending:false};s.gearOffer={options:['emberLance','starCape','cardFan'],source:'elite'};return s;}
 if(kind==='loot'){s.phase='reward';s.lastReward={gold:24,xp:10,pending:true,...rollLoot(s,true),upgradeOffer:makeUpgradeOffer(s,'loot','travel')};return s;}if(kind==='eventRemove'){s.phase='event';s.eventOffer=JSON.parse(JSON.stringify(EVENTS[1]));go(s,{type:'event',choice:'remove'});return s;}
 if(kind==='refine'){s.upgradeOffer=makeUpgradeOffer(s,'qa','travel');s.phase='refine';return s;}if(kind==='care'){s.heroes[hero].breakdown={type:breakdown,failures:Math.max(0,Math.min(10,Number(failures)||0))};s.heroes[hero].stress=100;}if(kind==='lateBase'){s.node=11;s.selectedStage=null;s.baseId='route-11';s.careUsed=false;}
 if(kind==='eventPremium'){s.phase='event';s.node=20;s.eventOffer=JSON.parse(JSON.stringify(EVENTS[2]));s.eventOffer.choices[1].benefit.options=['emberLance','silverPlate','maskBall'];return s;}
 if(kind==='event'||kind==='elite'){s.phase='reward';s.node=kind==='event'?8:9;s.lastReward=null;go(s,{type:'advance'});return s;}
 if(kind==='injury'){s.heroes[hero].body={eyes:2,leftArm:3,rightArm:0,leftLeg:2,rightLeg:0};}
 // QA checkpoint is the precise base state; the production save is never read.
 s.checkpoint=null;const cp=hydrate(serialize(s));delete cp.checkpoint;s.checkpoint=cp;
 if(kind==='lobby'){go(s,{type:'returnToLobby'});return s;}if(kind==='formation'||kind==='formationFree'){s.collection.tutorialDone=true;s.collection.endings=kind==='formationFree'?['first-front']:[];go(s,{type:'newGame',seed});return s;}if(['base','injury','care','lateBase'].includes(kind))return s;
 if(kind==='camp'){s.phase='camp';s.node=5;s.campActions=[];s.heroes[hero].body.eyes=2;return s;}
 if(kind==='special'){s.heroes.durin.acquired=['d_charge'];s.heroes.jahoda.acquired=['j_draw'];}
 if(kind==='boss')s.node=ROUTE.length-1;go(s,{type:kind==='boss'?'challenge':'farm'});
 if(kind==='boss')return s;
 if(kind==='awakening'){s.rng=2102;for(const e of s.battle.enemies)e.hp=e.maxHp=900;}
 if(kind==='special'){s.heroes.durin.upgrades.d_charge='C';s.heroes.jahoda.upgrades.j_draw='A';const all=[...s.battle.hand,...s.battle.draw];const keep=all.filter(c=>['d_charge','j_draw'].includes(c.key));s.battle.hand=[...keep,...all.filter(c=>!keep.includes(c)).slice(0,3)];const uids=new Set(s.battle.hand.map(c=>c.uid));s.battle.draw=all.filter(c=>!uids.has(c.uid));}
 if(['eyesSerious','eyesLoss'].includes(kind)){s.heroes[hero].body.eyes=kind==='eyesLoss'?3:2;const b=s.battle,mine=[...b.hand,...b.draw].filter(c=>c.owner===hero);if(mine.length){mine[0].blindMark=true;if(!b.hand.includes(mine[0])){b.draw=b.draw.filter(c=>c!==mine[0]);b.hand.push(mine[0]);}}}
 if(['collapse','collapseStep'].includes(kind)){s.heroes[hero].stress=100;s.heroes[hero].breakdown={type:breakdown,failures:kind==='collapseStep'?3:Math.max(0,Math.min(10,Number(failures)||0))};if(kind==='collapseStep')s.rng=1;/* 다음 카드가 실패하는 난수로 고정(앞 단계의 난수 소비가 바뀌어도 장면이 같도록) */}
 if(['eyesSerious','eyesLoss','collapse','collapseStep'].includes(kind)){
  // Guarantee the chosen owner's cards are in hand without duplicating a physical UID.
  const all=['hand','draw','discard','exhaust'].flatMap(z=>s.battle[z]);s.battle.hand=[...all.filter(c=>c.owner===hero).slice(0,3),...all.filter(c=>c.owner!==hero).slice(0,3)];const uids=new Set(s.battle.hand.map(c=>c.uid));s.battle.draw=all.filter(c=>!uids.has(c.uid));s.battle.discard=[];s.battle.exhaust=[];
 }
 if(kind==='reward'||kind==='travel'){s.battle=null;s.phase='reward';s.lastReward={gold:16,xp:10,pending:true};if(kind==='travel'){s.mode='route';s.node=8;s.selectedStage=null;go(s,{type:'claimReward'});}}
 if(kind==='defeat'){s.hp=0;s.phase='defeat';s.retries=1;}
 if(kind==='ending'){s.phase='ending';s.battle=null;s.claimedEnding=true;s.collection.endings=['first-front'];s.collection.clears=1;}
 return hydrate(serialize(s));
}
export function qaApplyCondition(state,{hero='lohen',part='eyes',stage=0,breakdown='',failures=0,stress=35,ap=3,support=6,scar=0}={}){
 const s=hydrate(serialize(state));if(!s.heroes[hero])throw Error('전투원을 확인하세요.');const h=s.heroes[hero];if(!['eyes','leftArm','rightArm','leftLeg','rightLeg'].includes(part))throw Error('부위를 확인하세요.');h.body[part]=Math.max(0,Math.min(3,Number(stage)||0));h.retired=Object.values(h.body).filter(n=>n===3).length>=2;h.stress=Math.max(0,Math.min(100,Number(stress)||0));h.breakdown=['despair','distrust','panic','frenzy'].includes(breakdown)?{type:breakdown,failures:Math.max(0,Math.min(10,Number(failures)||0))}:null;if(h.breakdown)h.stress=100;s.support=Math.max(0,Math.min(6,Number(support)||0));if(s.battle){h.scar=Math.round(scarLimit(hero,s)*Math.max(0,Math.min(99,Number(scar)||0))/100);s.battle.ap=Math.max(0,Math.min(6,Number(ap)||0));if(h.retired)for(const z of ['hand','draw','discard','exhaust'])s.battle[z]=s.battle[z].filter(c=>c.owner!==hero);}
 return hydrate(serialize(s));
}
