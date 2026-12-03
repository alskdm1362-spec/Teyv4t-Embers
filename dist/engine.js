import {expeditionSeed,isSeed} from './seed.js';
import {localDate} from './version.js';
import {STARTERS,DISCOVERIES,NEW_CARDS,REWARD_POOL} from './awakening.js';
import {ensureMap,depthScale,runAscension} from './map.js';
export {runAscension} from './map.js';
import {ENEMY_LOOKS,KIND_LOOKS,RAID_LOOK,pickLook,lookName} from './enemy-looks.js';
import {SAVE_SLOTS,makeSaveEntry,applySaveEntry,saveSlotProblem,storeSaveEntry,normalizeOutcome,saveDeleteProblem,dedupeSaveIds,initSaveSerial} from './savedata.js';
export {SAVE_SLOTS,SAVE_OUTCOMES,saveValue} from './savedata.js';
/* Teyvat: Oath of Embers — fan-game rules, independent of rendering. */
import {INSIGHTS,INSIGHT_BRANCHES,insightSpec,compatibleSparkIds,effectDescription,awakenable,branchesOf,INSIGHT_OFFERED} from './card-insights.js';
export {INSIGHTS,INSIGHT_BRANCHES} from './card-insights.js';
import {stageChoices} from './journey.js';
import {cycleMove,STRESS_PIP,HIT_STRESS,HIT_STRESS_CAP,ELITE_MENTAL,BOSS_MENTAL} from './enemy-patterns.js';
import {V2_CARDS,V2_BRANCHES,V2_PARTNERS,V2_PASSIVES,SPECIAL_CARDS,v2Pool} from './cards-v2.js';
export {V2_PASSIVES,V2_PARTNERS,SPECIAL_CARDS} from './cards-v2.js';
import {cardKeywords,keywordLine,CRACK_MAX,CRACK_PER_STACK,WITHER_RATE,HAND_LIMIT} from './keywords.js';
import {JOIN_LINES,CARE_SCRIPT,PROLOGUE} from './story-scripts.js';
import {EXTRA_ROUTE,EVENTS,LOOT_RULES} from './expedition-content.js';
import {GEAR,GEAR_SLOTS,gearFx,gearUsable,rollGearOffer,migrateEquipment,finalStats,normalizeGrowth,newGrowth,growthRoll,potLevel,potOpen,POT_NODES,POT_RULES,POT_HERO,partnerBoost,specBonus,starterBonus,ART_RULES,ART_SETS,rollArtifact,dismantleValue,artScore,artOwner,equippedArts,DOMAINS,DOMAIN_RULES,idleStatus,IDLE_RULES,ascMods,ascMatBonus,ASC_MAX} from './growth.js';
export {GEAR} from './growth.js';
export {LOOT_RULES} from './expedition-content.js';
export const HEROES = {
 lohen:{id:'lohen',name:'로엔',role:'단일 딜 · 버리기 추가공격',statRole:'dealer',partner:'varka',partnerName:'바르카',color:'#70d5ce',weakness:'의태',summary:'서리 파편을 만들고 버려서 추가공격을 잇는 단일 대상 전투원.'},
 durin:{id:'durin',name:'두린',role:'서브딜 · 광역',statRole:'subDealer',partner:'albedo',partnerName:'알베도',color:'#bb91ef',weakness:'관측',summary:'광역 공격과 협공. 동료의 공격에 맞춰 적 전체를 태운다.'},
 illuga:{id:'illuga',name:'일루가',role:'파티 보호막',statRole:'shielder',partner:'flins',partnerName:'플린스',color:'#f0ce65',weakness:'침식',summary:'등불로 공용 보호막을 가장 두껍게 쌓고, 남은 보호막을 다음 턴의 공격력으로 바꾼다.'},
 jahoda:{id:'jahoda',name:'야호다',role:'행동력 보충',statRole:'pureSupport',partner:'nefer',partnerName:'네페르',color:'#ee99bf',weakness:'추적',summary:'0코스트 태엽 카드로 행동력을 채워 동료의 큰 카드를 돕는다.'},
 kinich:{id:'kinich',name:'키니치',role:'모드 전환 연타',statRole:'dealer',partner:'mualani',partnerName:'말라니',partners:['mualani','kachina'],partnerNames:{mualani:'말라니',kachina:'카치나'},color:'#58c98a',weakness:'침식',summary:'「추적」 모드의 연타로 추적흔을 쌓고 「분쇄」 모드에서 터뜨린다. 필살기 버튼이 「전환」이다.'},
 lyney:{id:'lyney',name:'리니',role:'드로우 보충',statRole:'utility',partner:'lynette',partnerName:'리넷',color:'#e2607c',weakness:'관측',summary:'카드를 빠르게 뽑는다. 손패 10장에 막히기 전에 버리는 마술로 푼다.'},
 cyno:{id:'cyno',name:'사이노',role:'명암 결합 한방',statRole:'dealer',partner:'tighnari',partnerName:'타이나리',color:'#9d86f5',weakness:'의태',summary:'「심판」이 턴마다 죄·명계·의식으로 나뉘고, 손을 비우면 다시 하나로 합쳐 판정만큼 커진 한 방을 낸다.'},
 // v0.55: 신규 전투원 3인(작업지시서 §9). 능력치는 역할표(statRole), 개성은 카드 계수로.
 citlali:{id:'citlali',name:'시틀라리',role:'회복 · 행동력',statRole:'pureSupport',partner:'ororon',partnerName:'올로룬',color:'#c79bf2',weakness:'관측',summary:'치유 카드로 별가루를 모아, 차면 행동력과 추가 회복을 돌려준다.'},
 ganyu:{id:'ganyu',name:'감우',role:'대신 맞기 · 반격',statRole:'shielder',partner:'keqing',partnerName:'각청',color:'#8fc4f2',weakness:'의태',summary:'동료 대신 맞고 반격하며, 서리꽃 3개가 차면 적 전체에 되갚는다.'},
 collei:{id:'collei',name:'콜레이',role:'약화 · 디버프',statRole:'utility',partner:'amber',partnerName:'엠버',color:'#9ccc5a',weakness:'추적',summary:'균열과 위축을 깔아 딜러의 결정타를 키운다. 부메랑은 버려져도 돌아온다.'},
};
// v0.55 §14: 튜토리얼 지원 요청(합류 대화가 있는 전투원)에는 신규 3인을 넣지 않는다. 밸런스 측정 뒤 다시 정한다.
export const RECRUIT_HEROES=Object.freeze(['durin','illuga','jahoda','kinich','lyney','cyno']);
export const PARTNER_PASSIVES = {
 varka:{id:'varka',hero:'lohen',name:'서풍의 전술 감각',desc:V2_PARTNERS.varka+' · 전투당 되돌리기 +1회 · 붕괴 극복 시 보호막'},
 albedo:{id:'albedo',hero:'durin',name:'백악의 변성',desc:V2_PARTNERS.albedo+' · 희귀 잔불 각성(✦) 확률 상승 · 붕괴 극복 시 행동력 +1'},
 flins:{id:'flins',hero:'illuga',name:'불빛의 엄호',desc:V2_PARTNERS.flins+' · 붕괴 극복 시 다음 공격 피해 +25%'},
 nefer:{id:'nefer',hero:'jahoda',name:'사막의 통찰',desc:V2_PARTNERS.nefer+' · 붕괴 극복 시 카드 1장 드로우 · 원정 보급품 탐색 보조'},
 mualani:{id:'mualani',hero:'kinich',name:'파도 타는 길잡이',desc:V2_PARTNERS.mualani},
 kachina:{id:'kachina',hero:'kinich',name:'바위를 뚫는 용기',desc:V2_PARTNERS.kachina},
 lynette:{id:'lynette',hero:'lyney',name:'말 없는 조수',desc:V2_PARTNERS.lynette},
 tighnari:{id:'tighnari',hero:'cyno',name:'숲의 순찰관',desc:V2_PARTNERS.tighnari},
 ororon:{id:'ororon',hero:'citlali',name:'밤바람의 감각',desc:V2_PARTNERS.ororon},
 keqing:{id:'keqing',hero:'ganyu',name:'옥형의 결단',desc:V2_PARTNERS.keqing},
 amber:{id:'amber',hero:'collei',name:'정찰 기사의 눈',desc:V2_PARTNERS.amber},
};
export const SPARK_EFFECTS = {
 ember_cost:{id:'ember_cost',name:'잔불 각성 · 경량화',badge:'✦ 각성',desc:'비용 -1 (최소 0)'},
 ember_support:{id:'ember_support',name:'잔불 각성 · 호응',badge:'✦ 각성',desc:'사용 시 지원 게이지 +1'},
 ember_calm:{id:'ember_calm',name:'잔불 각성 · 진정',badge:'✦ 각성',desc:'사용 시 사용자의 정신 부담 -4'},
 ember_draw:{id:'ember_draw',name:'잔불 각성 · 순환',badge:'✦ 각성',desc:'사용 시 카드 1장 드로우 (전투원당 턴당 1회)'},
 ember_force:{id:'ember_force',name:'잔불 각성 · 맹공',badge:'✦ 각성',desc:'공격 피해 +30%'},
 ember_bastion:{id:'ember_bastion',name:'잔불 각성 · 성채',badge:'✦ 각성',desc:'보호막 +50%'},
 ember_mercy:{id:'ember_mercy',name:'잔불 각성 · 온기',badge:'✦ 각성',desc:'사용 시 공용 체력 3% 회복 (전투원당 턴당 1회)'},
};
export const BRANCH_A_SPECS=Object.fromEntries(Object.entries(INSIGHTS).map(([key,v])=>[key,{title:v.A.title,bonusText:v.A.text}]));
export const RAID_AVAILABLE=true;
// v0.47 §3: 케루빔 레이드. 3페이즈, 파티가 바뀌어도 남은 체력과 페이즈가 이어진다. 수치는 봇 측정(§4)으로 확정한다.
export const RAID_RULES=Object.freeze({
 bossKind:'cherubim',bossName:'천공의 사도·케루빔',
 phaseHp:[4200,3300,5100], // 난이도 1의 페이즈 체력 = 잘 짠 덱이 레이드에서 실제로 내는 턴당 피해 D(봇 측정 ≈930) × 목표 턴의 가운데 값(4.5 · 3.5 · 5.5)
 phaseNames:['장막의 사도','금서의 부름','광폭'],
 maxTier:3,                // 최대 난이도 단계. 이 상수 하나로 바꾼다.
 tierHp:2,tierAtk:1.3,     // 단계마다 체력 ×2, 공격력 ×1.3 (누적)
 atk:.85,                  // 케루빔 공격력 기준 배율
 rage:.1,                  // 3페이즈 광폭: 케루빔이 행동할 때마다 공격력 +10% (파티가 바뀌어도 유지)
 ward:22,                  // 1페이즈 장막(포인트). 깨면 1턴 행동 중단, 「장막 재전개」로 다시 두른다
});
export const raidPhaseHp=(tier,phase)=>Math.round(RAID_RULES.phaseHp[phase-1]*RAID_RULES.tierHp**(tier-1));
export const raidWard=(tier,phase)=>phase===1?Math.round(RAID_RULES.ward*ENEMY_HP_SCALE*RAID_RULES.tierHp**(tier-1)):0;
export const raidTotal=tier=>[1,2,3].reduce((n,p)=>n+raidPhaseHp(tier,p),0);
export const raidRemaining=raid=>raid.cleared?0:raid.hp+[1,2,3].filter(p=>p>raid.phase).reduce((n,p)=>n+raidPhaseHp(raid.tier,p),0);
export function newRaid(tier=1,keep={}){return {v:2,bossKind:RAID_RULES.bossKind,bossName:RAID_RULES.bossName,tier,phase:1,hp:raidPhaseHp(tier,1),rage:0,used:[],parties:0,turns:0,cleared:false,unlocked:Math.max(1,keep.unlocked||1),clears:keep.clears||0,best:keep.best||{}};}
// 옛 이름을 읽는 코드와 저장 파일을 위해 남긴다.
export const RAID_BOSS_DEFAULT=Object.freeze({bossKind:RAID_RULES.bossKind,bossName:RAID_RULES.bossName});
// v0.47 §2-1: 적은 대상을 무작위로 고른다. 같은 턴에 이미 대상이 된 전투원은 가중치가 절반이 된다.
export const AIM_REPEAT_WEIGHT=.5;
// v0.47 §2-2: 원정 보스 고유 기믹.
export const BOSS_GIMMICK=Object.freeze({mimicCut:.4,starBase:7,starPer:7,stars:2});
// v0.48 §7 심층 6단계: 고유 기믹 강화판 — 의태 감쇄 55%, 「관측된 결말」 피해 +30%, 별 3개.
export const BOSS_GIMMICK_PLUS=Object.freeze({mimicCut:.55,observe:1.3,stars:3});
const gimmick=s=>runAscension(s).bossPlus?{...BOSS_GIMMICK,...BOSS_GIMMICK_PLUS}:{...BOSS_GIMMICK,observe:1};
export const BREAKDOWNS={
 despair:{name:'절망',desc:'아군 전체의 사기를 낮춘다.'},
 distrust:{name:'불신',desc:'다른 동료를 공격해 공용 체력에 피해를 준다.'},
 panic:{name:'공황',desc:'동료 한 명의 정신력을 낮춘다.'},
 frenzy:{name:'폭주',desc:'적을 멋대로 공격하고 확률적으로 자신의 신체를 손상한다.'},
};
const card=(owner,name,cost,target,type,amount,desc,extra={})=>({owner,name,cost,target,type,amount,desc,...extra});
const firstPct=c=>{const o=c.ops.find(x=>x.op==='dmg')||c.ops.find(x=>x.op==='shield');return o?Math.round((o.op==='dmg'?(o.pct||0)*(o.hits||1)*9/100:o.pct*7/200)):1;};
export const CARDS=Object.fromEntries(Object.values(V2_CARDS).map(c=>[c.key,{...c,desc:c.text,amount:firstPct(c),exhaust:c.keywords.includes('exhaust'),effects:{}}]));
CARDS.curse_echo=card('lohen','악몽의 찌꺼기',1,'none','curse',0,'아무 효과도 없다. 사용하면 소멸.',{exhaust:true,debuff:true});
// v0.48 §2: 원정 장비는 growth.js의 GEAR(무기 · 방어구 · 장신구 36종). 옛 이름 EQUIPMENT는 같은 표를 가리킨다.
export const EQUIPMENT=GEAR;
export const ENEMIES={
 trainingSlime:{name:'떠도는 점액',faction:'야생',hp:40,attack:3,tag:'훈련',desc:'움직임이 느린 작은 점액. 특별한 기술이 없어 기본 조작을 익히기 좋다.'},
 hound:{name:'심연 진드기',faction:'심연',hp:30,attack:6,tag:'침식',desc:'두 가지 물기를 번갈아 쓴다. 두 번째 도약이 더 아프다.'},
 wanderer:{name:'되살아나는 마디벌레',faction:'심연',hp:27,attack:5,tag:'추적',desc:'느리지만 끈질기게 휘감는다. 쓰러뜨리면 그대로 끝난다.'},
 hunter:{name:'갈래낫 추적자',faction:'심연',hp:37,attack:8,tag:'추적',desc:'표식을 남긴 다음 강한 추격을 이어 간다.'},
 angler:{name:'응시하는 부유체',faction:'심연',hp:31,attack:6,tag:'의태',ward:12,desc:'촉수로 공격한다. 정예로 나오면 정신을 꿰뚫는 응시를 쓴다.'},
 mimic:{name:'가시심장 포식자',faction:'심연',hp:64,attack:10,tag:'의태',hits:3,desc:'변형 뒤 강습을 노린다. 정예로 나오면 공허의 속삭임으로 정신을 공격한다.'},
 breacher:{name:'맥동하는 균열 고치',faction:'심연',hp:58,attack:9,tag:'침식',ward:16,desc:'수축과 분출을 번갈아 쓴다. 정예로 나오면 맥동하는 공포로 정신을 공격한다.'},
 nightmare:{name:'천의 눈 · 모태',faction:'심연',hp:145,attack:14,tag:'의태',boss:true,desc:'세 동작을 정해진 순서로 반복한다. 세 번째 파도는 정신까지 덮친다. 의태: 지난 턴에 자신에게 가장 큰 피해를 준 전투원을 흉내 내, 그 전투원에게 받는 피해가 40% 줄어든다.'},
 cherubim:{name:'천공의 사도·케루빔',faction:'천공',hp:250,attack:14,tag:'관측',ward:22,boss:true,raid:true,desc:'보스 레이드에서만 만나는 천공의 사도. 세 국면으로 싸운다: 장막을 두르고, 금서를 부르고, 마지막엔 광폭한다.'},
 keeper:{name:'초승달의 관측자',faction:'천공',hp:160,attack:12,tag:'관측',boss:true,desc:'검출 → 시선(정신 공격) → 결말 순서로 반복한다. 관측: 이번 전투에서 자신을 가장 많이 공격한 전투원에게 「관측된 결말」을 내린다.'},
 sentinel:{name:'좌천사 · 별의 파수',faction:'천공',hp:165,attack:15,tag:'관측',boss:true,desc:'검출 → 타락한 별빛(정신 공격) → 별의 심판 순서로 반복한다. 검출 때 「관측의 결정」 둘을 펼치고, 남은 결정 하나마다 「별의 심판」이 강해진다.'},
 star:{name:'관측의 결정',faction:'천공',hp:12,attack:0,tag:'관측',desc:'파수가 준비하는 기술의 매개. 파괴하면 큰 공격이 약해진다.'},
};
export const ROUTE=[
 {type:'battle',name:'부서진 순찰로',description:'낯선 발자국이 바람의 흔적을 지운다.',enemies:['wanderer']},
 {type:'recruit',name:'첫 번째 서풍 매',description:'바르카의 제안으로 로엔이 지원 요청을 띄운다.'},
 {type:'battle',name:'침식된 갈림길',description:'서로 다른 위협에 새 동료의 힘을 시험한다.',enemies:['hound','wanderer']},
 {type:'recruit',name:'다시 띄우는 날개',description:'다음 전선을 함께 지탱할 동료에게 연락한다.'},
 {type:'event',name:'뒤집힌 성상',description:'균열 너머의 보급품. 손을 뻗을지, 안전한 길을 택할지.'},
 {type:'camp',name:'바람이 머무는 밤',description:'불빛 곁에서 숨을 고른다. 정신 상태는 저절로 사라지지 않는다.'},
 {type:'elite',name:'서로를 비추는 어둠',description:'어둠의 장막이 두 개체를 연결하고 있다.',enemies:['angler','angler']},
 {type:'base',name:'첫 번째 생명의 거점',description:'따스한 생명의 불꽃이 손상된 몸을 감싼다.'},
];
ROUTE.push(...EXTRA_ROUTE);
/* v0.51 #1: 첫 원정(튜토리얼 원정)은 약 2.5배 짧게 — 앞 여덟 지점 + 지도 한 칸 + 마지막 거점, 보스는 하나(10+1 대 24+3). */
export const SHORT_ROUTE=Object.freeze([...ROUTE.slice(0,8),ROUTE[8],ROUTE.at(-1)]);
export const routeOf=s=>s?.shortRun?SHORT_ROUTE:ROUTE;
export const bossCount=s=>s?.shortRun?1:3;
const LEGACY_STARTERS=STARTERS;
export const PARTS=['eyes','leftArm','rightArm','leftLeg','rightLeg'];
// v0.26: damage that gets past the shared shield also weighs on the targeted hero's mind.
export const STRESS_PER_DAMAGE=.75;
// v0.36 stage 1: hero stats and the damage formula (planning doc §6).
// Card amounts stay in "points": 1 point = 1/9 of ATK for attacks and 2/7 of DEF for shields,
// so a 9-point strike reads 피해 100% and a 7-point guard reads 보호막 200%.
// v0.47: 전투원의 치명 확률은 모두 25%로 통일한다(나모 님 지시 11-29).
export const HERO_CRIT=.25;
/* v0.54 §7: 능력치는 역할(statRole, 내부용 — 화면에 쓰지 않는다)로 고정한다. 전투원의 개성과 균형은 카드 계수로 맞춘다.
   순서(테스트로 고정): 공격력 딜러 > 서브딜러 > 유틸 > 퓨어 > 쉴더 · 방어력 쉴더 > 퓨어 > 유틸 > 서브딜러 > 딜러 · 체력 퓨어 > 쉴더 > 유틸 > 서브딜러 > 딜러 · 치명 확률 · 치명 피해는 전원 같음. */
export const ROLE_STATS=Object.freeze({dealer:{hp:400,atk:115,def:40,cr:HERO_CRIT,cd:1.5},subDealer:{hp:430,atk:100,def:45,cr:HERO_CRIT,cd:1.5},utility:{hp:460,atk:85,def:50,cr:HERO_CRIT,cd:1.5},pureSupport:{hp:520,atk:75,def:60,cr:HERO_CRIT,cd:1.5},shielder:{hp:500,atk:65,def:80,cr:HERO_CRIT,cd:1.5}});
export const ROLE_NAMES=Object.freeze({dealer:'딜러',subDealer:'서브딜러',utility:'유틸 서포터',pureSupport:'퓨어 서포터',shielder:'쉴더'});
export const HERO_STATS=Object.freeze(Object.fromEntries(Object.values(HEROES).map(h=>[h.id,{...ROLE_STATS[h.statRole]}])));
// v0.48 §1: 파티 전원 보호막이던 것의 공용 환산값 — 알베도 124%×3명 → 160%, 일루가 필살기 238%×3명 → 300%.
export const ALBEDO_SHIELD=160,ILLUGA_ULT_SHIELD=300,ILLUGA_CARRY=.3;
export const ATK_PER_POINT=1/9,SHIELD_PER_POINT=2/7,PARTY_SHIELD_SHARE=1/3,ENEMY_HP_SCALE=9,ENEMY_DAMAGE_SCALE=17;
// v0.44: 카드·파트너 계수가 오른 만큼 적 체력을 올린다(훈련용 점액은 제외). 봇 원정의 클리어 실패 수를 v0.42에 맞춘 값.
export const ENEMY_HP_TUNE=11/9;
export function baseStats(id){return HERO_STATS[id]||{hp:400,atk:100,def:45,cr:.1,cd:1.4};}
/* v0.48: 최종 능력치 = 기본 + 성유물 · 잠재력(지금 값) + 원정 장비 + 심층 각인(레이드에서 그 세이브의 값).
   s 없이 부르면 기본 능력치. 튜토리얼 원정은 성장 없이 정해진 대로 흐른다. */
export function heroStats(id,s){const base=baseStats(id);if(!s||!HERO_STATS[id]||!s.heroes?.[id])return base;const h=s.heroes[id],plain=!!s.tutorial?.active;
 return finalStats(base,{growth:plain?null:s.collection?.growth,hero:id,equipment:h.equipment,gearWins:h.gearWins||0,imprint:s.mode==='raid'?(h.imprint||0):0});}
// 장비 하나만 바꿨을 때의 최종 능력치(비교 창).
export function heroStatsWith(s,id,over={}){const h=s.heroes[id];return finalStats(baseStats(id),{growth:s.tutorial?.active?null:s.collection?.growth,hero:id,equipment:{...h.equipment,...(over.equipment||{})},gearWins:h.gearWins||0,imprint:s.mode==='raid'?(h.imprint||0):0});}
const NOFX=Object.freeze({});
function gfx(s,id){const h=s.heroes?.[id];return h&&HERO_STATS[id]?gearFx(h.equipment,id):NOFX;}
function growthOf(s){return s.tutorial?.active?null:s.collection?.growth||null;}
function pot(s,id,node){return potLevel(growthOf(s),id,node);}
export function handLimit(s){let n=HAND_LIMIT;for(const id of s?.party||[])if(!s.heroes[id]?.retired)n+=gfx(s,id).handCap||0;return Math.max(5,n);}
export function defMitigation(def){return 100/(100+Math.max(0,def||0));}
export function attackPercent(points){return Math.round(points*100*ATK_PER_POINT);}
export function shieldPercent(points){return Math.round(points*100*SHIELD_PER_POINT);}
function reflectOwner(s){return s.party.filter(id=>!s.heroes[id].retired&&s.heroes[id].buffs?.reflect).sort((a,b)=>s.heroes[b].buffs.reflect-s.heroes[a].buffs.reflect)[0]||null;}
export function partyMaxHp(s){return s.party.filter(id=>!s.heroes[id]?.retired).reduce((n,id)=>n+heroStats(id,s).hp,0)||1;}
function hpPts(s,n){return Math.round(n*s.maxHp/100);}
// v0.48 §1: 보호막은 파티 공용 하나(s.shield). 누가 맞든 먼저 깎이고, 누구의 방어 카드든 여기에 더한다.
function clearShields(s){s.shield=0;}
/* v0.51 #5 클리어 화면 MVP: 전투원별 누적 피해 · 막아낸 피해 · 카드 효과 발동(사용한 카드) 수. 원정마다 새로, 비경 · 레이드는 따로. */
export const runStat=(s,hero)=>{if(!HEROES[hero])return null;s.runStats??={};return s.runStats[hero]??={dmg:0,block:0,cards:0};};
export function mvpOf(stats,party){const list=(party||Object.keys(stats||{})).map(id=>({id,...{dmg:0,block:0,cards:0},...(stats?.[id]||{})}));if(!list.length)return null;
 const top={dmg:Math.max(1,...list.map(x=>x.dmg)),block:Math.max(1,...list.map(x=>x.block)),cards:Math.max(1,...list.map(x=>x.cards))};
 for(const x of list)x.score=x.dmg/top.dmg*.5+x.block/top.block*.3+x.cards/top.cards*.2;return list.sort((a,b)=>b.score-a.score)[0];}
function gainShield(s,source,amount,events,label='',wide=source==='illuga'){
 if(!s.party.includes(source)||!(amount>0))return 0;amount=Math.max(1,Math.round(amount));s.shield=(s.shield||0)+amount;if(s.battle){s.battle.shieldBy??={};s.battle.shieldBy[source]=(s.battle.shieldBy[source]||0)+amount;}
 emit(events,'shield',`${label||(HEROES[source]?.name||'')+' 보호막'} +${amount}`,{hero:source,amount,each:amount,targets:wide?s.party.filter(id=>!s.heroes[id].retired):[source]});
 if(s.battle&&s.party.includes('cyno')&&!s.heroes.cyno.retired)verdictHook(s,'cynoShield',events);return amount;
}
function addShield(s,source,pts,events,{label=''}={}){return pts>0?gainShield(s,source,pts*SHIELD_PER_POINT*heroStats(source,s).def,events,label):0;}
function refreshMaxHp(s){const next=partyMaxHp(s);if(next===s.maxHp)return;const d=next-s.maxHp;s.maxHp=next;s.hp=Math.max(0,Math.min(next,s.hp+Math.max(0,d)));}
function spreadHeal(s,gain){const ids=s.party.filter(id=>(s.heroes[id]?.lost||0)>0),total=ids.reduce((n,id)=>n+s.heroes[id].lost,0);if(gain<=0||!total)return;for(const id of ids){const h=s.heroes[id];h.lost=Math.max(0,h.lost-Math.round(gain*h.lost/total));}}
export const PART_NAMES={eyes:'눈',leftArm:'왼팔',rightArm:'오른팔',leftLeg:'왼다리',rightLeg:'오른다리'};
export const BODY_STAGES=['평소','경상','중상','결손'];
const clone=x=>JSON.parse(JSON.stringify(x));
const active=s=>s.party.filter(id=>!s.heroes[id].retired);
const emit=(events,type,text,data={})=>events.push({type,text,...data});
const livingEnemies=s=>s.battle?.enemies.filter(e=>e.hp>0)||[];
function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
function choose(s,items){return items[Math.floor(random(s)*items.length)];}
function shuffle(s,items){for(let i=items.length-1;i>0;i--){let j=Math.floor(random(s)*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
function reject(message){throw new Error(message);}
function heroState(){return {level:1,xp:0,stress:0,lost:0,scar:0,breakdown:null,body:Object.fromEntries(PARTS.map(p=>[p,0])),retired:false,acquired:[],removedCards:[],upgrades:{},sparks:{},equipment:{weapon:null,armor:null,accessory:null},gearWins:0,buffs:{}};}
// v0.48: 상태 형식 4 — 장비 세 칸(무기 · 방어구 · 장신구), collection.growth(성유물 · 잠재력 · 소재 · 심층). 3 이하는 normalizeSave가 옮긴다.
export const STATE_VERSION=4;
export function createGame(seed=20261115,{tutorial=true,short=false}={}){
 const s={version:STATE_VERSION,shortRun:!!(tutorial&&short),tutorial:{active:!!tutorial,completed:!tutorial,chapter:1,step:'cost'},removalCount:0,phase:'title',seed:Number(seed)>>>0,rng:Number(seed)>>>0,party:['lohen'],heroes:Object.fromEntries(Object.keys(HEROES).map(id=>[id,heroState()])),hp:100,maxHp:100,hpScaled:false,shield:0,gold:30,support:2,retries:0,temporal:0,node:0,mode:'route',challengeStage:0,checkpoint:null,collection:{unlocked:['lohen'],codex:[],cutins:[],endings:[],records:[],raid:newRaid()},battle:null,history:[],eventResult:null,battlesWon:0,claimedEnding:false,farmCount:0};
 normalizeSave(s);s.checkpoint=snapshot(s);return s;
}
export function currentNode(s){
 if(s.selectedStage&&s.selectedStage.mode===s.mode&&s.selectedStage.node===s.node)return s.selectedStage;
 if(s.mode==='farm')return {type:'battle',name:'재탐사 · 지난 순찰로',description:'이전 지역에서 보급품을 확보한다.'};
 if(s.mode==='domain')return {type:(s.domainRun?.stage||0)>=(DOMAINS[s.domainRun?.id]?.fights.length||1)-1?'elite':'battle',name:DOMAINS[s.domainRun?.id]?.name||'비경',description:DOMAINS[s.domainRun?.id]?.desc||''};
 if(s.mode==='challenge')return {type:'boss',name:['그윽한 균열','영역의 관측자','타락한 별의 파수'][s.challengeStage]||'깨어난 전선',description:'심연과 광계가 겹친 전선. 개발판 도전 구간.'};
 return routeOf(s)[s.node]||routeOf(s).at(-1);
}
export function readiness(s){
 const warnings=[];
 if(s.party.length<3)warnings.push('아직 3인 파티가 완성되지 않았습니다.');
 if(active(s).length<s.party.length)warnings.push('전투에서 이탈한 동료가 있습니다. 거점에서 몸을 회복하세요.');
 if(s.party.some(id=>s.heroes[id].breakdown))warnings.push('붕괴 상태인 동료가 있습니다. 파트너 지원은 계속 사용할 수 있습니다.');
 if(s.hp<s.maxHp*.5)warnings.push('공용 체력이 부족합니다. 치료를 권합니다.');
 if(!s.party.includes('illuga'))warnings.push('지속 방어가 약한 편성입니다. 기본 방어와 파트너 보호막을 활용하세요.');
 if((s.mode==='challenge'||s.phase==='base')&&s.party.some(id=>s.heroes[id].level<2))warnings.push('일부 동료의 성장이 낮습니다. 거점의 전술 각성과 장비 보급으로 준비할 수 있습니다.');
 return warnings;
}
export function serialize(s){return JSON.stringify(s);}
/* v0.54 §1-3: 첫 클리어 튜토리얼 단계 이름(farm-tutorial.js의 FARM_STEPS와 같은 순서 — 테스트가 맞춰 본다).
   엔진은 지금 단계만 읽는다: 비경에 들어가 「battle」 단계(진입 직후 「enter」 포함)이면 철수를 거부한다. */
export const FARM_STEP_IDS=['save','lobby','domain','pick','fill','enter','battle','loot','ack','leave','people','lohen','tab','slot','item','subs','equip'];
export function farmTutorialStep(s){const ft=s.collection?.farmTutorial;return ft&&!ft.done&&!ft.force?FARM_STEP_IDS[ft.step]||null:null;}
export const farmTutorialInDomain=s=>s.mode==='domain'&&['enter','battle'].includes(farmTutorialStep(s));
// v0.54 §2: 읽을 때 겹친 세이브 ID를 고친 수. QA 불러오기가 읽고 토스트로 알린다(읽으면 0으로).
let saveIdFixes=0;export const takeSaveIdFixes=()=>{const n=saveIdFixes;saveIdFixes=0;return n;};
export function hydrate(json){
 let s=typeof json==='string'?JSON.parse(json):clone(json);
 if(!s||![1,2,3,STATE_VERSION].includes(s.version)||!Array.isArray(s.party)||!s.heroes||!s.collection)throw new Error('이 버전의 저장 데이터가 아닙니다.');
 if(s.version===1)s=migrateLegacy(s);
 normalizeSave(s);
 for(const id of s.party)if(!HEROES[id]||!s.heroes[id])throw new Error('잘못된 편성 데이터입니다.');
 return s;
}
function normalizeSave(s){
 for(const e of s.battle?.enemies||[])if(!ENEMY_LOOKS[e.look]){e.look=pickLook(e.kind,s.mode==='raid'?'celestial':'abyss',0);if(!(s.mode==='raid'&&ENEMIES[e.kind]?.boss))e.name=ENEMY_LOOKS[e.look].name;}if(s.battle&&!s.battle.realm)s.battle.realm=s.mode==='raid'?'celestial':'abyss';

 s.version=STATE_VERSION;ensureMap(s,routeOf(s));
 // v0.36: party HP is the sum of the deployed heroes' HP; older saves used a flat 100 pool and 1/12-scale enemies.
 for(const id of Object.keys(HEROES))if(s.heroes&&!s.heroes[id])s.heroes[id]=heroState();
 // v0.36 stage 4: the card lists were rebuilt. Unknown keys from older saves are dropped.
 for(const [id,h] of Object.entries(s.heroes||{})){delete h.shield;h.equipment=migrateEquipment(h.equipment,id);h.gearWins??=0;h.lost??=0;h.scar??=0;h.legacyLoadout=false;if(Array.isArray(h.acquired))h.acquired=h.acquired.filter(k=>CARDS[k]&&!CARDS[k].generated&&!CARDS[k].combined);for(const f of ['upgrades','sparks'])for(const k of Object.keys(h[f]||{}))if(!V2_BRANCHES[k])delete h[f][k];}
 if(s.battle){for(const zone of ['hand','draw','discard','exhaust'])s.battle[zone]=(s.battle[zone]||[]).filter(c=>CARDS[c.key]);for(const id of s.party||[]){const h=s.heroes[id],all=['hand','draw','discard'].flatMap(z=>s.battle[z]).filter(c=>c.owner===id&&!c.gen&&!c.parts);if((h?.body?.eyes||0)>=2&&all.length&&!all.some(c=>c.blindMark))all.sort((x,y)=>uidHash(x.uid)-uidHash(y.uid))[0].blindMark=true;}s.battle.kmode??='chase';s.battle.tracks??=0;s.battle.modeLeft??=1;s.battle.persist??=[];}
 if(s.upgradeOffer?.candidates)s.upgradeOffer.candidates=s.upgradeOffer.candidates.filter(c=>V2_BRANCHES[c.key]);if(s.cardOffer?.candidates)s.cardOffer.candidates=s.cardOffer.candidates.filter(c=>CARDS[c.key]);
 for(const e of s.battle?.enemies||[]){if(e.crack==null){e.crack=Math.min(5,(e.vulnerable||0)*2);e.wither=0;}delete e.vulnerable;}
 if(!s.hpScaled&&Array.isArray(s.party)&&s.heroes){const max=partyMaxHp(s),ratio=s.hp/(s.maxHp||100);s.maxHp=max;s.hp=Math.max(s.hp>0?1:0,Math.round(ratio*max));s.shield=0;
  for(const e of s.battle?.enemies||[]){e.hp=Math.round(e.hp*ENEMY_HP_SCALE);e.maxHp=Math.round(e.maxHp*ENEMY_HP_SCALE);e.ward=Math.round((e.ward||0)*ENEMY_HP_SCALE);e.def??=ENEMIES[e.kind]?.def??(ENEMIES[e.kind]?.boss?25:10);if(e.intent?.damage>0&&!e.intent.raw){e.intent.raw=e.intent.damage;e.intent.damage=Math.round(e.intent.damage*ENEMY_DAMAGE_SCALE*defMitigation(heroStats(e.intent.target,s).def));}}
  s.hpScaled=true;}
 s.runActive??=true;if(s.collection){s.collection.runs??=s.phase==='title'?0:1;s.collection.clears??=(s.collection.endings||[]).length?1:0;if(!isSeed(s.collection.seed))s.collection.seed=null;}s.inventory??=[];s.baseId??='route-7';s.careUsed??=false;s.upgradeOffer??=null;s.careDialogue??=null;
 const equipped=Object.values(s.heroes).flatMap(h=>Object.values(h.equipment||{})).filter(Boolean);for(const key of new Set(equipped)){while(s.inventory.filter(x=>x===key).length<equipped.filter(x=>x===key).length)s.inventory.push(key);}
 s.mainFrontStarted??=s.node>7||s.battlesWon>2;
 s.removalCount=Math.max(0,s.removalCount||0);s.tutorial??={active:false,completed:true,chapter:2,step:'complete'};if(s.tutorial.step==='partner-intro')s.tutorial.step='partner-select';
 for(const h of Object.values(s.heroes)){h.body={...Object.fromEntries(PARTS.map(p=>[p,0])),...h.body};if(!h.acquired)h.acquired=[];h.legacyLoadout=false;h.removedCards??=[];h.curses??=[];}
 if(s.battle)for(const zone of ['hand','draw','discard','exhaust'])for(const c of s.battle[zone]||[])bindBlind(s,c,false);
 if(s.checkpoint)normalizeSave(s.checkpoint);
 s.collection??={unlocked:['lohen'],codex:[],cutins:[],endings:[],records:[],raid:newRaid()};s.collection.records??=[];/* v0.47: 옛 레이드 기록(편성당 3회·최고 기록 합산)은 새 구조로 옮기지 않고 초기화한다. 토벌 횟수만 잇는다. */if(!s.collection.raid||s.collection.raid.v!==2)s.collection.raid=newRaid(1,{clears:s.collection.raid?.clears||0});s.collection.raid.bossName=RAID_RULES.bossName;s.collection.raid.bossKind=RAID_RULES.bossKind;s.collection.saveData??={};for(const id of Object.keys(HEROES)){s.collection.saveData[id]??=[];for(const e of s.collection.saveData[id])if(e)e.outcome=normalizeOutcome(e.outcome);}/* v0.54 §2: 이미 겹친 세이브 ID를 정리하고(맨 위가 원래 ID를 지킨다) 번호를 잇는다. */{const n=dedupeSaveIds(s.collection);if(n){saveIdFixes+=n;try{console.info(`세이브 ID ${n}개를 겹치지 않게 고쳤습니다.`);}catch{}}initSaveSerial(s.collection);}s.collection.growth=normalizeGrowth(s.collection.growth,Object.keys(HEROES));if(s.phase==='base'&&s.baseInitialized&&!s.shop&&Array.isArray(s.party)&&s.party.every(id=>HEROES[id]))s.shop={stock:gearOffer(s,false,SHOP_SIZE),bought:[]};if(!s.collection.growth.seeded){const gr=s.collection.growth;gr.rng=((gr.rng^(Number(s.seed)>>>0))>>>0)||gr.rng;gr.seeded=true;}for(const [id,list] of Object.entries(s.collection.saveData))for(const e of list){e.equipment=migrateEquipment(e.equipment,id);e.ascension??=0;}for(const h of Object.values(s.heroes||{}))h.sparks??={};
 /* v0.51 #3: 세이브 데이터 프리셋 다섯 칸(칸마다 세 자리). 비경 · 레이드 팀 편성에서 불러온다. */
 s.collection.presets=Array.from({length:PRESET_COUNT},(_,i)=>{const p=s.collection.presets?.[i];return {saves:[0,1,2].map(j=>typeof p?.saves?.[j]==='string'?p.saves[j]:null)};});
}
export function ownedDeck(s,owner){return [...(s.heroes[owner].legacyLoadout?LEGACY_STARTERS:STARTERS)[owner].map((key,index)=>({owner,key,uid:`${owner}-${key}-${index}`})),...(s.heroes[owner].acquired||[]).map((key,i,all)=>{const n=all.slice(0,i).filter(k=>k===key).length;return {owner,key,uid:owner+"-awaken-"+key+(n?'-'+(n+1):'')};}),...(s.heroes[owner].curses||[]).map(c=>({...c,owner}))].filter(c=>!(s.heroes[owner].removedCards||[]).includes(c.uid));}
export function removalCost(s){return Math.round((25+15*(s.removalCount||0))*runAscension(s).shop);}
// v0.36 stage 5 (planning doc §7): scars, the injury roulette and per-part effects.
export const SCAR_RATE=.5;
export function scarLimit(id,s){return Math.max(1,Math.round(heroStats(id,s).hp*SCAR_RATE*(1+(s?gfx(s,id).scarLimit||0:0)/100)));}
// Arms: right = attack cards, left = guard and skill cards. Stage 1 taxes the first such card of a turn, stage 2 every one, stage 3 also cuts the effect.
export function armOf(h,type){return type==='attack'?(h.body.rightArm||0):(h.body.leftArm||0);}
export function effectRate(h,type){return armOf(h,type)>=3?.7:1;}
// Legs add up across the party: a light wound costs 1 AP every other turn, a serious or lost leg 1 AP every turn.
export function legPenalty(s){return active(s).reduce((n,id)=>n+[s.heroes[id].body.leftLeg,s.heroes[id].body.rightLeg].reduce((m,v)=>m+(v>=2?1:v===1?.5:0),0),0);}
export function legLocked(s,choice,offer=s.eventOffer){return !!choice?.move&&s.party.some(id=>!s.heroes[id].retired&&[s.heroes[id].body.leftLeg,s.heroes[id].body.rightLeg].includes(3))&&(offer?.choices||[]).some(c=>!c.move);}
function uidHash(uid){let h=2166136261;for(const ch of String(uid))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;}
// Eyes: stage 1 blurs one card in hand, stage 2 mixes one 실명 card into the deck, stage 3 blurs half the hand as well.
export function isBlurred(s,c){const h=s.heroes[c?.owner],eyes=h?.body.eyes||0,b=s.battle;if(!eyes||!b||s.phase!=='battle')return false;const mine=b.hand.filter(x=>x.owner===c.owner&&!x.blindMark).sort((x,y)=>uidHash(x.uid)-uidHash(y.uid)),n=eyes>=3?Math.ceil(mine.length/2):1;return mine.slice(0,n).some(x=>x.uid===c.uid);}
function markBlind(s,id){const b=s.battle,h=s.heroes[id];if(!b||(h.body.eyes||0)<2)return;const all=['draw','hand','discard'].flatMap(z=>b[z]).filter(c=>c.owner===id&&!c.gen&&!c.parts&&!VERDICT_KEYS.includes(c.key));if(!all.length||all.some(c=>c.blindMark))return;const c=choose(s,all);c.blindMark=true;bindBlind(s,c,true);}
function turnAp(s){const b=s.battle;b.legDebt=(b.legDebt||0)+legPenalty(s);const cut=Math.floor(b.legDebt);b.legDebt-=cut;const ap=3+(b.apNext||0)-cut;b.apNext=0;b.legCut=cut;return Math.max(cut?1:0,ap);}
function scarCheck(s,id,events){const h=s.heroes[id],limit=scarLimit(id,s);for(let i=0;i<5&&h&&!h.retired&&(h.scar||0)>=limit;i++){const open=PARTS.filter(p=>h.body[p]<3);if(!open.length){h.scar=limit-1;break;}h.scar-=limit;injury(s,id,choose(s,open),events,{roulette:true,open});}}
export function armEffectRate(h){return Math.max(.6,1-.2*[h.body.leftArm,h.body.rightArm].filter(n=>n>=2).length);}
export function injuryChance(h,special=false){return Math.min(.8,(special ? .35 : 0)+.15*[h.body.leftLeg,h.body.rightLeg].filter(n=>n>=2).length);}
function blindPool(s,owner){return [...new Set(ownedDeck(s,owner).map(c=>c.key))];}
function bindBlind(s,c,reroll=false){if(CARDS[c.key]?.debuff)return;
 if(!c.blindMark||(s.heroes[c.owner]?.body.eyes||0)<2)return;
 const pool=blindPool(s,c.owner);if(!pool.length)return;
 if(!reroll&&pool.includes(c.blindKey))return;
 if(reroll)c.blindKey=choose(s,pool);else{let hash=s.seed>>>0;for(const char of c.uid||c.key)hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;c.blindKey=pool[hash%pool.length];}
}
export function tutorialBlocked(s,a){
 const t=s.tutorial;if(!t?.active)return '';
 if(['skipTutorial','tutorialNext','tutorialSelect'].includes(a.type))return '';
 if(s.phase==='battle'){
  if(a.type==='ultimate')return '필살기는 튜토리얼을 마친 뒤 사용할 수 있습니다.';
  if(a.type==='support'&&!(t.step==='partner-use'&&a.hero==='lohen'||t.step==='free'&&t.chapter===2))return '파트너 안내 순서에서 바르카의 카드를 선택하세요.';
  if(a.type==='play'&&!['attack-use','defense-use','free'].includes(t.step))return '강조된 안내부터 확인하세요.';
  if(a.type==='play'&&t.step!=='free'){const c=s.battle.hand.find(c=>c.uid===a.uid),key=t.step==='attack-use'?'l_strike':'l_guard';if(c?.key!==key)return '안내 중인 카드를 사용하세요.';}
  if(a.type==='endTurn'&&!['end-turn','free'].includes(t.step))return '공격 카드와 방어 카드를 먼저 사용하세요.';
 }
 return '';
}
// Rename the retired cast in both the live state and checkpoint, without rerolling
// cards, RNG, enemy targets, growth, injuries, or collection records.
function migrateLegacy(value){
 const rename=text=>text.replace(/\bmitya\b/g,'durin').replace(/\bvaleri\b/g,'albedo').replace(/\bm_(strike|guard|wave|charge)\b/g,'d_$1').replace(/미탸/g,'두린').replace(/발레리/g,'알베도');
 const walk=x=>typeof x==='string'?rename(x):Array.isArray(x)?x.map(walk):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([key,item])=>[rename(key),walk(item)])):x;
 const s=walk(value);s.version=2;if(s.checkpoint)s.checkpoint.version=2;return s;
}
export function newCampaign(previous,seed=Date.now()){
 const s=createGame(seed,{tutorial:!previous?.collection?.tutorialDone});if(previous?.collection)s.collection=clone(previous.collection);s.checkpoint=snapshot(s);return s;
}
function snapshot(s){const copy=clone(s);delete copy.checkpoint;delete copy.history;return copy;}
function saveCheckpoint(s,isNew=false){if(s.phase!=='base')return;if(isNew){s.retries=0;s.temporal=0;}s.checkpoint=snapshot(s);}
function makeCard(s,owner,key,index){return {uid:`${owner}-${key}-${index}`,owner,key};}
function addCrack(e,n,events){const before=e.crack||0;e.crack=Math.min(CRACK_MAX,before+n);if(e.crack>before)emit(events,'crack',`${e.name} · 균열 ${e.crack}`,{enemy:e.id,amount:e.crack});}
function hasKeyword(s,c,k){return (cardInfo(s,c)?.keywords||[]).includes(k);}
// 회수: a card bound for the discard pile returns to hand once.
function toDiscard(s,c,events){const b=s.battle;delete c.retained;delete c.initiative;if(!c.recallUsed&&hasKeyword(s,c,'recall')&&b.hand.length<handLimit(s)){c.recallUsed=true;c.recalledNow=true;b.hand.push(c);emit(events,'recall',`${CARDS[c.key]?.name||'카드'} · 회수`,{uid:c.uid,hero:c.owner});return 'hand';}b.discard.push(c);return 'discard';}
function senseEffect(s,c,events){const info=cardInfo(s,c),fx=info?.sense;if(!fx||!info.keywords.includes('sense'))return;const b=s.battle;emit(events,'sense',`${info.name} · 감응`,{uid:c.uid,hero:c.owner});
 if(fx.ap)b.ap=Math.min(6,b.ap+fx.ap);if(fx.shield)addShield(s,c.owner,fx.shield,events);if(fx.crack)for(const e of livingEnemies(s))addCrack(e,fx.crack,events);if(fx.draw)b.pendingSenseDraw=(b.pendingSenseDraw||0)+fx.draw;}
function rollInitiative(s){for(const c of s.battle.hand)if(hasKeyword(s,c,'initiative'))c.initiative=random(s)<.5;else delete c.initiative;}
function draw(s,n,events=[]){const b=s.battle;for(let i=0;i<n&&b.hand.length<handLimit(s);i++){
 if(!b.draw.length&&b.discard.length){const count=b.discard.length;b.draw=shuffle(s,b.discard.splice(0));emit(events,'shuffle','버린 카드를 다시 섞습니다.',{count});}
 if(!b.draw.length)break;const c=b.draw.pop();bindBlind(s,c,true);b.hand.push(c);rollEpiphany(s,c);emit(events,'draw',`${HEROES[c.owner].name}의 카드를 뽑았습니다.`,{uid:c.uid,hero:c.owner});senseEffect(s,c,events);
}
 if(b.pendingSenseDraw&&!b.senseDrawing){const extra=b.pendingSenseDraw;b.pendingSenseDraw=0;b.senseDrawing=true;draw(s,extra,events);b.senseDrawing=false;}}
// v0.27 Epiphany: a drawn card may glow. Played while glowing it costs 0 AP and then offers
// three of its four tactical awakenings to choose from (previewed), sometimes with an ember spark.
export const EPIPHANY_CHANCE=.03,EPIPHANY_PER_BATTLE=1;
function rollEpiphany(s,c){const b=s.battle;if(!b||s.tutorial?.active||s.mode==='raid'||c.epiphany)return;if((b.epiphanies||0)>=EPIPHANY_PER_BATTLE)return;const h=s.heroes[c.owner],d=CARDS[c.key];
 if(!h||!awakenable(c.key)||h.upgrades[c.key]||d?.generated||d?.debuff||h.breakdown||c.blindMark)return;if(b.hand.some(x=>x!==c&&x.epiphany&&x.owner===c.owner&&x.key===c.key))return;
 if(random(s)<EPIPHANY_CHANCE){c.epiphany=true;b.epiphanies=(b.epiphanies||0)+1;}}
export function makeEpiphanyOffer(s,owner,key){const branches=shuffle(s,branchesOf(key)).slice(0,INSIGHT_OFFERED).sort();let spark=null,sparkBranch=null;
 if(random(s)<(s.party.includes('durin')?.25:.1)){sparkBranch=choose(s,branches);const form={...CARDS[key],...insightSpec(key,sparkBranch)},pool=compatibleSparkIds(form);spark=choose(s,pool);}
 return {owner,key,branches,spark,sparkBranch};}
function danger(h){const f=h.breakdown?.failures||0;return f>=7?3:f>=4?2:1;}
function recoveryChance(h){return h.breakdown.failures>=10?1:.15+Math.min(.15,h.breakdown.failures*.015);}
export function cardInfo(s,c){
 const original=CARDS[c?.key];if(!original)return null;if(original.debuff)return {...original,owner:c.owner,upgraded:false};const h=s.heroes[c.owner],blind=!!c.blindMark&&(h.body.eyes||0)>=2&&!h.breakdown;let effectiveKey=c.key;if(blind){const copy={...c};bindBlind(s,copy,false);effectiveKey=copy.blindKey||c.key;}const base=CARDS[effectiveKey];
 if(h.breakdown){const d=BREAKDOWNS[h.breakdown.type];return {...base,name:`붕괴 · ${d.name}`,cost:1,target:'none',type:'breakdown',exhaust:false,keywords:[],ops:[],v2:false,desc:`${d.desc} 극복 확률 ${Math.round(recoveryChance(h)*100)}%. 실패 ${h.breakdown.failures}/10. 위험 강도 ${danger(h)}.`,blurred:isBlurred(s,c),breakdown:true,breakdownType:h.breakdown.type,failures:h.breakdown.failures,upgraded:false};}
 if(base.v2)return cardInfoV2(s,c,h,effectiveKey,blind);
 const branch=h.upgrades[effectiveKey],spec=insightSpec(effectiveKey,branch),form={...base,...(spec||{})},rate=armEffectRate(h);
 let amount=Math.max(0,Math.floor(form.amount*rate)),cost=form.cost;const keywords=cardKeywords(form);
 if(c.retained&&form.retainBonus)amount+=Math.floor(form.retainBonus*rate);if(c.initiative&&keywords.includes('initiative'))cost=Math.max(0,cost-1);
 if(form.type==='draw')amount=Math.max(0,amount-[h.body.leftArm,h.body.rightArm].filter(n=>n===3).length);
 const effects={...(base.effects||{}),...(spec?.effects||{})};
 if(effects.counter&&!effects.reflect){effects.reflect=effects.counter;}delete effects.counter;if(effects.vuln&&!effects.crack)effects.crack=Math.min(CRACK_MAX,effects.vuln*2);delete effects.vuln;
 for(const field of ['shield','focus','nextPierce','extraPierce','reflect','heal'])if(effects[field])effects[field]=Math.floor(effects[field]*rate);
 if(form.type==='counter'&&!effects.reflect)effects.reflect=Math.floor(6*rate);
 if(c.owner==='durin'&&h.level>=3&&form.target==='all'&&h.buffs.discount)cost=Math.max(0,cost-1);
 if(form.type==='attack'&&s.battle?.nextAttackDiscount)cost=Math.max(0,cost-1);
 const sparkId=h.sparks?.[effectiveKey]||null,sparkInfo=sparkId?SPARK_EFFECTS[sparkId]:null;
 if(sparkId==='ember_cost')cost=Math.max(0,cost-1);
 if(sparkId==='ember_force'&&form.type==='attack')amount+=Math.floor(3*rate);
 if(sparkId==='ember_bastion'&&['guard','counter'].includes(form.type))amount+=Math.floor(4*rate);
 const partyGuard=c.owner==='illuga'&&form.type==='guard',text={tactic:'특수 지원.',attack:`${form.target==='all'?'전체 ':''}피해 ${attackPercent(amount)}%.`,guard:`방어력 기반 보호막 ${shieldPercent(amount)}%.`,counter:`방어력 기반 보호막 ${shieldPercent(amount)}%.`,focus:`이번 턴 다음 ${HEROES[c.owner].name} 공격 피해 +${attackPercent(amount)}%.`,cover:`${effects.coverAll?'아군 전체':'선택한 동료'}가 다음에 받을 정신력 피해 ${amount} 감소.`,draw:`${amount}장 뽑${form.discard===0?'는다.':'고 1장을 골라 버린다.'}`,energy:`행동력 ${amount} 회복.`};
 const described={...effects};delete described.extraPierce;const pressure=Math.floor((form.pierce||0)*rate)+(effects.extraPierce||0);let desc=(keywords.length?keywordLine(keywords)+'. ':'')+(text[form.type]||form.desc)+(pressure?` 장막 추가 압박 ${attackPercent(pressure)}%.`:'')+' '+effectDescription(described);
 if(sparkInfo)desc+=` ${sparkInfo.desc}`;desc=desc.replace(/\s{2,}/g,' ');
 const st=heroStats(c.owner,s),numbers=form.type==='attack'?{damage:Math.round(amount*st.atk*ATK_PER_POINT),crit:st.cr,critDamage:Math.round(amount*st.atk*ATK_PER_POINT*st.cd)}:['guard','counter'].includes(form.type)?{shield:Math.round(amount*SHIELD_PER_POINT*st.def)}:null;
 const actual={...form,amount,numbers,keywords,cost:c.epiphany&&!blind?0:cost,baseCost:cost,epiphany:!!c.epiphany&&!blind,desc:desc.trim(),effects,upgraded:!!branch,branch,spark:sparkId,sparkName:sparkInfo?.name||null,effectiveKey,injuryRate:rate,blurred:isBlurred(s,c)};return blind?{...actual,name:'실명',desc:'??',displayCost:'?',upgraded:false,blind:true,target:'none',type:'blind',actual}:actual;
}
function makeEnemy(s,kind,index){const d=ENEMIES[kind],hp=Math.round(d.hp*depthScale(s).hp*ENEMY_HP_SCALE*(kind==='trainingSlime'?1:ENEMY_HP_TUNE))+Math.max(0,s.temporal)*3*ENEMY_HP_SCALE,realm=s.battle?.realm||s.pendingRealm||'abyss',look=kind==='cherubim'?RAID_LOOK:pickLook(kind,realm,index+(s.node||0));return {id:`${kind}-${index}`,kind,look,name:ENEMY_LOOKS[look]?.name||d.name,hp,maxHp:hp,def:d.def??(d.boss?25:10),ward:s.mode==='raid'?(d.ward||0)*ENEMY_HP_SCALE:0,hitWard:s.mode==='raid'?d.hits||0:0,turn:0,stun:0,crack:0,wither:0,observed:null,observedCount:0,echo:false,intent:null,hitBy:{},dmgBy:{},mimic:null};}
// v0.47 §2-2: 원정 보스의 고유 기믹 하나씩. 의도 줄에 이름표 + 숫자 + 한 줄 설명(intent.gimmick)으로 보인다.
function topKey(o,ok=()=>true){let best=null;for(const [k,v] of Object.entries(o||{}))if(v>0&&ok(k)&&(best===null||v>o[best]))best=k;return best;}
function bossGimmick(s,e,intent,move){
 if(s.mode==='raid')return;const targets=active(s);
 if(e.kind==='nightmare'){const who=e.mimic&&targets.includes(e.mimic)?e.mimic:null,pct=Math.round(gimmick(s).mimicCut*100);
  intent.gimmick=who?{tag:'의태',hero:who,value:'-'+pct+'%',text:`${HEROES[who].name}을(를) 흉내 냈다. ${HEROES[who].name}에게 받는 피해 -${pct}%.`}:{tag:'의태',hero:null,value:'—',text:`이번 턴에 가장 큰 피해를 준 전투원을 흉내 내, 다음 턴에 그 전투원에게 받는 피해 -${pct}%.`};}
 if(e.kind==='keeper'){const who=topKey(e.hitBy,k=>targets.includes(k)),n=who?e.hitBy[who]:0;if(who&&move.name==='관측된 결말'){intent.target=who;if(intent.damage)intent.damage=Math.round(intent.damage*gimmick(s).observe);}
  intent.gimmick={tag:'관측',hero:who,value:n,text:who?`가장 많이 공격한 ${HEROES[who].name}(${n}회)에게 「관측된 결말」을 내린다.`:'자신을 가장 많이 공격한 전투원에게 「관측된 결말」을 내린다.'};}
 if(e.kind==='sentinel'){const stars=livingEnemies(s).filter(x=>x.kind==='star').length;if(move.name==='별의 심판')intent.damage=BOSS_GIMMICK.starBase+BOSS_GIMMICK.starPer*stars+(s.temporal||0);if(move.name==='침묵의 검출'&&!stars)intent.stars=true;
  intent.gimmick={tag:'별',hero:null,value:stars,text:`남은 「관측의 결정」 ${stars}개. 하나마다 「별의 심판」 피해가 커진다. 깨면 약해진다.`};}
}
function pickTarget(s,e,targets){const b=s.battle;if(b.aimTurn!==b.turn){b.aimTurn=b.turn;for(const x of b.enemies)delete x.tgt;}
 if(e.tgt&&targets.includes(e.tgt))return e.tgt;
 const taken={};for(const x of livingEnemies(s))if(x!==e&&x.tgt)taken[x.tgt]=(taken[x.tgt]||0)+1;
 const w=targets.map(id=>AIM_REPEAT_WEIGHT**(taken[id]||0));let r=random(s)*w.reduce((a,c)=>a+c,0);
 for(let i=0;i<targets.length;i++){r-=w[i];if(r<0)return e.tgt=targets[i];}return e.tgt=targets[targets.length-1];}
// v0.47 §3: 케루빔의 행동. 1페이즈 장막 → 2페이즈 금서 소환 → 3페이즈 광폭.
function cherubimIntent(s,e,intent){
 const ph=e.phase||1,k=e.turn%3,tier=s.raidRun?.tier||1;let it;
 if(ph===1)it=k===0?{name:e.ward>0?'사도의 부름':'장막 재전개',damage:10,stress:8,reward:e.ward<=0}:k===1?{name:'내리꽂는 광휘',damage:12,stress:0}:{name:'천공의 파도',damage:18,stress:20};
 else if(ph===2)it=k===0?{name:'금서의 부름',damage:10,stress:8,summon:true}:k===1?{name:'내리꽂는 광휘',damage:13,stress:0}:{name:'천공의 파도',damage:16,stress:16};
 else it=k===2?{name:'천공의 파도',damage:18,stress:20}:{name:'광폭한 광휘',damage:13,stress:k?0:8};
 const mul=RAID_RULES.atk*RAID_RULES.tierAtk**(tier-1)*(1+RAID_RULES.rage*(e.rage||0));
 intent={...intent,...it,damage:Math.round(it.damage*mul),summon:!!it.summon};
 intent.gimmick=ph===1?{tag:'장막',hero:null,value:e.ward||0,text:'장막을 깨면 케루빔이 1턴 행동을 멈춘다. 「장막 재전개」로 다시 두른다.'}:ph===2?{tag:'금서',hero:null,value:livingEnemies(s).filter(x=>x.kind==='angler').length,text:'「금서의 부름」마다 날개 달린 금서를 불러낸다(최대 2).'}:{tag:'광폭',hero:null,value:'+'+Math.round(RAID_RULES.rage*(e.rage||0)*100)+'%',text:`행동할 때마다 공격력 +${Math.round(RAID_RULES.rage*100)}%. 파티가 바뀌어도 유지된다.`};
 return intent;}
function isEliteFight(s){return s.encounterType==='elite'||s.mode==='challenge';}
function routeIntent(s,e,target,d,preview=false){
 const move=cycleMove(e.kind,e.turn,e.look),boss=!!d.boss,mental=move.mental&&(boss||isEliteFight(s))?(boss?BOSS_MENTAL:ELITE_MENTAL)*STRESS_PIP:0;
 let damage=move.damage>0?move.damage+(s.temporal||0):0;if(!mental&&move.mental)damage=Math.max(damage,Math.round((d.attack||5)*.8));
 const intent={name:move.name,damage,stress:mental,mental:!!mental,target,tag:d.tag,boss};
 bossGimmick(s,e,intent,move);
 if(preview){const scale=depthScale(s);intent.damage=intent.damage>0?Math.max(1,Math.round(intent.damage*scale.damage*ENEMY_DAMAGE_SCALE*defMitigation(heroStats(target,s).def))):0;}
 return intent;
}
function plans(s){
 const b=s.battle,targets=active(s);if(!targets.length)return;
 for(const e of livingEnemies(s)){
  const d=ENEMIES[e.kind];let target=pickTarget(s,e,targets);let intent={name:'공격',damage:d.attack+s.temporal,stress:0,target,tag:d.tag};
  if(s.mode!=='raid'){intent=routeIntent(s,e,target,d);e.next=d.boss?routeIntent(s,{...e,turn:e.turn+1},target,d,true):null;}
  else if(e.kind==='hound')intent={...intent,name:e.turn%2?'균열의 도약':'침식의 이빨',damage:e.turn%2?8:5,corrosion:e.turn%2?0:2};
  if(s.mode==='raid'&&e.kind==='wanderer')intent={...intent,name:e.echo?'잔향 복원':'흔적 추적',damage:e.echo?0:5,restore:e.echo};
  if(s.mode==='raid'&&e.kind==='hunter')intent={...intent,name:e.turn%2?'갈라진 추격':'추적 표식',damage:e.turn%2?12:5,stress:e.turn%2?8:5,injury:e.turn%2===1};
  if(s.mode==='raid'&&e.kind==='angler')intent={...intent,name:e.ward?'연결된 장막':'이끌림의 속삭임',stress:e.ward?8:4};
  if(s.mode==='raid'&&e.kind==='mimic')intent={...intent,name:e.turn%2?'의태 · 강습':'공허한 변형',damage:e.turn%2?16:6,stress:e.turn%2?12:5,injury:e.turn%2===1};
  if(s.mode==='raid'&&e.kind==='breacher')intent={...intent,name:e.ward?'코어의 수축':'균열 분출',damage:e.ward?7:13,stress:7};
  if(s.mode==='raid'&&e.kind==='cherubim')intent=cherubimIntent(s,e,intent);
  if(s.mode==='raid'&&e.kind!=='cherubim'&&intent.damage>0)intent.damage=Math.round(intent.damage*RAID_RULES.atk*RAID_RULES.tierAtk**((s.raidRun?.tier||1)-1));
  if(s.mode==='raid'&&e.kind==='keeper')intent={...intent,name:e.observedCount>=2?'관측된 결말':'영역 검출',damage:e.observedCount>=2?19:10,stress:10,target:e.observedCount>=2&&targets.includes(e.observed)?e.observed:target};
  if(s.mode==='raid'&&e.kind==='sentinel'){
   const stars=livingEnemies(s).filter(x=>x.kind==='star').length;
   intent={...intent,name:e.turn%3===0?'타락한 별의 전개':e.turn%3===2?'별의 심판':'침묵의 검출',damage:e.turn%3===2?(stars?24:6):10,stress:e.turn%3===2?(stars?20:3):8,stars:e.turn%3===0,injury:e.turn%3===2&&stars>0};
  }
  if(s.mode==='raid'&&e.kind==='star')intent={...intent,name:'심판에 힘을 보냄',damage:0};
  {const scale=depthScale(s);if(intent.damage>0)intent.damage=Math.round(intent.damage*scale.damage);if(intent.stress>0)intent.stress=Math.round(intent.stress*(1+(scale.damage-1)*.5));if(s.mode==='raid'&&s.encounterType==='elite'&&intent.damage>=10)intent.injury=true;}
  {const g=coverFor(s,intent.target);if(g&&(intent.damage>0||intent.stress>0)){intent.coverFrom=intent.target;intent.target=g;}} // v0.55 감우 대신 맞기
  if(intent.damage>0&&e.wither)intent.damage=Math.max(1,Math.round(intent.damage*(1-WITHER_RATE-(e.witherCut||0)/100)));
  if(e.decoy)intent.decoy=true;
  if(intent.damage>0){intent.raw=intent.damage;intent.damage=Math.max(1,Math.round(intent.damage*ENEMY_DAMAGE_SCALE*defMitigation(heroStats(intent.target,s).def)));}
  if(e.stun)intent={...intent,name:'균형 붕괴 · 행동 중단',damage:0,stress:0,stunned:true,summon:false,stars:false,injury:false,corrosion:0,reward:false};
  e.intent=intent;
 }
}
// v0.30: from the second third of the map some battles move to the celestial realm.
export function battleRealm(s,teaching=false){
 if(s.mode==='raid')return 'celestial';if(s.mode==='domain')return DOMAINS[s.domainRun?.id]?.realm||'abyss';if(teaching||s.mode!=='route')return s.mode==='challenge'?'celestial':'abyss';
 const span=Math.max(1,routeOf(s).length-8),progress=(s.node-8)/span;if(progress<1/3)return 'abyss';
 return ((Math.imul((s.seed>>>0)^(s.node*2654435761),2246822519)>>>16)%3)<(progress<2/3?1:2)?'celestial':'abyss';
}
function beginBattle(s,kinds,events){
 kinds=[...kinds];const teaching=s.tutorial?.active&&s.mode==='route'&&[0,2].includes(s.node);if(teaching)kinds=s.node===0?['trainingSlime']:['trainingSlime','trainingSlime'];
 if(!teaching&&s.temporal>0&&s.mode==='route'&&s.node<7){
  if(s.node===0)kinds=[s.temporal===1?'hound':'hunter'];
  if(s.node===2)kinds=s.temporal===1?['hound','hunter']:['wanderer','breacher'];
  emit(events,'temporal','시간의 잔흔으로 다음 전선의 적 구성이 달라졌습니다. 적의 행동을 확인하세요.',{temporal:s.temporal});
 }
 const cards=active(s).flatMap(owner=>ownedDeck(s,owner));s.battle=null;s.pendingRealm=battleRealm(s,teaching);
 for(const id of s.party)s.heroes[id].buffs={...(s.heroes[id].buffs?.flins?{flins:s.heroes[id].buffs.flins}:{}),firstAttack:true};
 s.encounterType=currentNode(s).type;s.battle={turn:1,ap:3,hand:[],draw:shuffle(s,cards),discard:[],exhaust:[],enemies:kinds.map((k,i)=>makeEnemy(s,k,i)),supportUsed:false,ultimates:{},spent:0,recovered:false,corrosion:0,morale:0,chooseDiscard:0,undoStack:[],undoLeft:s.party.includes('lohen')?2:1,realm:s.pendingRealm,kmode:'chase',tracks:0,modeLeft:1,persist:[]};delete s.pendingRealm;
 {const b=s.battle,open=b.draw.filter(c=>hasKeyword(s,c,'opening'));if(open.length)b.draw=[...b.draw.filter(c=>!open.includes(c)),...open];}
 s.phase='battle';clearShields(s);for(const id of s.party){s.heroes[id].scar=0;markBlind(s,id);}s.battle.ap=turnAp(s);
 for(const id of active(s)){const fx=gfx(s,id);if(fx.startShield)giveShield(s,id,fx.startShield,events,'장비 · 보호막');if(fx.firstAp)s.battle.ap=Math.min(6,s.battle.ap+fx.firstAp);if(fx.supportStart)s.support=Math.min(6,s.support+fx.supportStart);}
 if(teaching){s.tutorial.chapter=s.node===0?1:2;s.tutorial.step=s.node===0?'cost':'partner-select';if(s.node===2){s.support=Math.max(2,s.support);for(const e of s.battle.enemies)e.hp=e.maxHp=22*ENEMY_HP_SCALE;}}
 if(teaching&&s.node===0){
  for(const [index,key] of ['l_strike','l_strike','l_guard','l_pierce'].entries()){
   const at=s.battle.draw.findIndex(c=>c.key===key);
   const c=at<0?makeCard(s,'lohen',key,'lesson-'+index):s.battle.draw.splice(at,1)[0];
   s.battle.hand.push(c);emit(events,'draw','훈련 카드를 받았습니다.',{uid:c.uid,hero:c.owner});
  }
 }else{splitVerdict(s,events);{const vs=gfx(s,'cyno').verdictStart;if(vs&&verdictLive(s))addVerdict(s,vs,events);}draw(s,5+active(s).reduce((n,id)=>n+(gfx(s,id).startDraw||0),0),events);rollInitiative(s);gearTurnStart(s,events);}plans(s);emit(events,'battle','전투가 시작되었습니다.');
 for(const k of kinds)if(!s.collection.codex.includes(k))s.collection.codex.push(k);for(const e of s.battle?.enemies||[])if(e.look&&!s.collection.codex.includes(e.look))s.collection.codex.push(e.look);
}
export function healingNeeds(s){
 const mental=s.party.some(id=>s.heroes[id].stress>0),hp=Math.max(0,s.maxHp-s.hp),injured=Object.keys(s.heroes).filter(id=>Object.values(s.heroes[id].body).some(stage=>stage>0)),retired=Object.keys(s.heroes).filter(id=>s.heroes[id].retired);
 return {hp,injured,retired,mental,needed:hp>0||injured.length>0||retired.length>0||mental};
}
export const BASE_HEAL=30;
export function baseHeal(s){return BASE_HEAL-runAscension(s).healCut;}
function restoreBodies(s){s.hp=Math.min(s.maxHp,s.hp+hpPts(s,baseHeal(s)));for(const h of Object.values(s.heroes)){h.body=Object.fromEntries(PARTS.map(p=>[p,0]));if(h.retired)h.lost=0;h.retired=false;}refreshMaxHp(s);}
// v0.47 POL-04: 지도에 적힌 장소 이름이 사건을 가리키면 그 사건이 나온다(「이름 없는 상인」에서 보급함이 나오지 않게). 그 밖의 장소는 무작위.
export const EVENT_BY_PLACE=Object.freeze({'버려진 보급함':'supply','금빛 잔해의 제단':'altar','뒤집힌 성상':'altar','이름 없는 상인':'trade','메아리의 거래':'trade'});
export function rollEventOffer(s){const seen=s.seenEvents||[],fresh=EVENTS.filter(e=>!seen.includes(e.id)),bound=EVENTS.find(e=>e.id===EVENT_BY_PLACE[currentNode(s)?.name]),offer=clone(bound||choose(s,fresh.length?fresh:EVENTS));s.seenEvents=fresh.length||bound?[...new Set([...seen,offer.id])]:[offer.id];for(const c of offer.choices){const premium=c.benefit?.elite||c.benefit?.kind==='gold'&&c.benefit.amount>=40;if(!premium&&!c.dice&&!c.mystery&&!Object.keys(c.cost||{}).length)c.cost=clone(choose(s,[{},{},{hp:6},{stress:7}]));if(c.benefit?.kind==='equipment'&&!c.benefit.options)c.benefit.options=gearOffer(s,!!c.benefit.elite);}return offer;}
function enterNode(s,events){
 const n=currentNode(s);s.eventResult=null;s.lastReward=null;s.eventOffer=null;if(n.type==='event')s.eventOffer=rollEventOffer(s);if(n.type==='camp'){s.campActions=[];s.upgradeOffer=random(s)<LOOT_RULES.baseRefinement?makeUpgradeOffer(s,'camp','camp'):null;}if(n.type==='recruit')s.recruitLine=0;
 if(n.type==='recruit'&&s.party.length>=PARTY_SIZE&&s.node<routeOf(s).length-1){s.node++;s.selectedStage=null;return enterNode(s,events);}
 if(n.type==='battle'||n.type==='elite')return beginBattle(s,!s.tutorial?.active&&s.mode==='route'&&!s.selectedStage&&s.party.length>=PARTY_SIZE&&FULL_OPENING[s.node]||n.enemies,events);
 s.phase=n.type;
 if(n.type==='base'){
  const baseId='route-'+s.node;if(s.baseId!==baseId||!s.baseInitialized){s.baseId=baseId;s.baseInitialized=true;s.careUsed=false;s.healUsed=false;s.upgradeOffer=random(s)<LOOT_RULES.baseRefinement?makeUpgradeOffer(s,'base','base'):null;s.shop={stock:gearOffer(s,false,SHOP_SIZE),bought:[]};}s.collection.unlocked=[...new Set([...s.collection.unlocked,...Object.keys(HEROES)])];saveCheckpoint(s,true);
  emit(events,'base','거점에 도착했습니다. 생명의 불꽃에서 회복 행동을 선택할 수 있습니다.');
 }
}
function stress(s,id,amount,events,tag=''){
 const h=s.heroes[id];if(!h||h.retired||h.breakdown)return;if(s.battle?.stressImmune&&s.phase==='battle')return;
 let value=Math.ceil(amount*(1-Math.min(.6,gfx(s,id).stressCut||0)));
 if(HEROES[id].weakness===tag)value=Math.ceil(value*1.35);
 if(h.buffs.cover){value=Math.max(0,value-h.buffs.cover);delete h.buffs.cover;}
 h.stress=Math.min(100,h.stress+value);if(value)emit(events,'stress',`${HEROES[id].name}의 정신 부담 +${value}`,{hero:id,amount:value});
 if(h.stress>=100){h.breakdown={type:choose(s,Object.keys(BREAKDOWNS)),failures:0};emit(events,'breakdown',`${HEROES[id].name} · ${BREAKDOWNS[h.breakdown.type].name}`,{hero:id});const key=`breakdown-${id}`;if(!s.collection.cutins.includes(key))s.collection.cutins.push(key);}
}
function injury(s,id,part,events,extra={}){
 const h=s.heroes[id];if(!h||h.retired)return;if(!PARTS.includes(part)){const open=PARTS.filter(p=>h.body[p]<3);if(!open.length)return;part=choose(s,open);}
 if(h.body[part]>=3)return;h.body[part]=Math.min(3,h.body[part]+1);emit(events,'injury',`${HEROES[id].name} · ${PART_NAMES[part]} ${BODY_STAGES[h.body[part]]}`,{hero:id,part,stage:h.body[part],...extra});
 if(part==='eyes'&&h.body.eyes>=2&&s.battle&&s.phase==='battle')markBlind(s,id);
 if(h.body[part]>=2)for(const ally of active(s))if(ally!==id)stress(s,ally,4,events);
 if(Object.values(h.body).filter(x=>x>=3).length>=2){h.retired=true;{const full=heroStats(id,s).hp;s.hp=Math.max(0,s.hp-Math.max(0,full-(h.lost||0)));s.maxHp=Math.max(1,s.maxHp-full);}emit(events,'retire',`${HEROES[id].name} · 전투 이탈. 거점에서 회복하면 복귀합니다. 파트너 지원은 유지됩니다.`,{hero:id});if(s.battle)for(const zone of ['hand','draw','discard','exhaust'])s.battle[zone]=s.battle[zone].filter(c=>c.owner!==id);for(const ally of active(s))stress(s,ally,10,events);}
 if(!active(s).length)defeat(s,events);
}
function raidSavesLeft(s){const used=new Set(s.collection.raid.used||[]);return Object.values(s.collection.saveData||{}).flat().filter(e=>!used.has(e.id)).length;}
function settleRaid(s,events,reason='retreat'){
 const run=s.raidRun,raid=s.collection.raid;if(!run||!raid)return;
 const boss=s.battle?.enemies.find(e=>e.kind==='cherubim'),before=run.startRemaining,cleared=reason==='victory'||(!!boss&&boss.hp<=0&&(boss.phase||1)>=3);
 if(boss&&!cleared){raid.phase=boss.phase||raid.phase;raid.hp=Math.max(1,boss.hp);raid.rage=boss.rage||0;}
 if(cleared){raid.phase=3;raid.hp=0;raid.cleared=true;}
 raid.used=[...new Set([...(raid.used||[]),...run.saves])];raid.parties=(raid.parties||0)+1;raid.turns=(raid.turns||0)+(s.battle?.turn||1);
 const dealt=Math.max(0,before-raidRemaining(raid));let best=null,nextTier=null;
 if(cleared){raid.clears=(raid.clears||0)+1;const old=raid.best?.[raid.tier],now={parties:raid.parties,turns:raid.turns,date:localDate()};
  if(!old||now.parties<old.parties||(now.parties===old.parties&&now.turns<old.turns))(raid.best??={})[raid.tier]=now;best=raid.best[raid.tier];
  if(raid.tier<RAID_RULES.maxTier){nextTier=raid.tier+1;raid.unlocked=Math.max(raid.unlocked||1,nextTier);}}
 s.lastRaidResult={label:run.label,reason:cleared?'victory':reason,damageDealt:dealt,tier:raid.tier,phaseBefore:run.startPhase,phase:raid.phase,hp:raid.hp,phaseMax:raidPhaseHp(raid.tier,raid.phase),parties:raid.parties,turns:raid.turns,partyTurns:s.battle?.turn||1,cleared,best,nextTier,savesLeft:raidSavesLeft(s)};
 s.raidRun=null;s.battle=null;s.mode='route';s.phase='lobby';restoreRaidStash(s);
 emit(events,cleared?'raidClear':'raidEnd',cleared?`케루빔 토벌 완료! 난이도 ${raid.tier} · 파티 ${raid.parties} · ${raid.turns}턴`:`파티 교대 · 이번 파티가 깎은 피해 ${dealt} · ${raid.phase}페이즈 남은 체력 ${raid.hp}`,s.lastRaidResult);
}
// The raid borrows the run's hero slots; everything outside the collection is stashed and restored.
function stashRun(s){const keep=new Set(['collection','raidStash']);s.raidStash=clone(Object.fromEntries(Object.entries(s).filter(([k])=>!keep.has(k))));}
function restoreRaidStash(s){const stash=s.raidStash;if(!stash)return;const collection=s.collection,result=s.lastRaidResult,domain=s.lastDomainResult;for(const k of Object.keys(s))delete s[k];Object.assign(s,stash,{collection,lastRaidResult:result,lastDomainResult:domain,phase:'lobby'});}
/* v0.48 §5-5 비경: 로비에서 세 명을 골라 짧은 전투 두 번. 시작 덱 · Lv.1에 성유물 · 잠재력만 얹는다.
   이기면 그 비경의 두 세트 중에서 성유물 2~3개. 원정의 자리를 빌려 쓰고 끝나면 돌려놓는다(레이드와 같은 방식). */
function addArtifact(gr,art){art.id=++gr.artSeq;gr.artifacts.push(art);const melted=[];
 while(gr.artifacts.length>ART_RULES.storage){const worn=new Set(Object.values(gr.equipped).flat().filter(x=>x!=null)),pool=gr.artifacts.filter(a=>!worn.has(a.id));if(!pool.length)break;const low=pool.sort((a,b)=>artScore(a)-artScore(b)||a.id-b.id)[0];gr.artifacts.splice(gr.artifacts.indexOf(low),1);gr.dust+=dismantleValue(low);melted.push(low);}
 return melted;}
function settleDomain(s,events,reason='retreat'){
 const run=s.domainRun,gr=s.collection.growth;if(!run)return;const d=DOMAINS[run.id],cleared=reason==='victory',drops=[],melted=[];
 if(cleared){const roll=growthRoll(gr),n=DOMAIN_RULES.dropMin+Math.floor(roll()*(DOMAIN_RULES.dropMax-DOMAIN_RULES.dropMin+1));
  for(let i=0;i<n;i++){const art=rollArtifact(roll,{set:d.sets[Math.floor(roll()*d.sets.length)]});melted.push(...addArtifact(gr,art));drops.push(art.id);}
  gr.domain.clears[run.id]=(gr.domain.clears[run.id]||0)+1;if(!gr.domain.idleAt&&Number.isFinite(run.now))gr.domain.idleAt=run.now;}
 s.lastDomainResult={id:run.id,cleared,reason,drops,melted:melted.length,dust:melted.reduce((n,a)=>n+dismantleValue(a),0),turns:(run.turns||0)+(cleared?0:s.battle?.turn||0),party:[...s.party],saves:[...(run.saves||[])],stats:clone(s.runStats||{})};
 s.domainRun=null;s.battle=null;s.mode='route';s.phase='lobby';restoreRaidStash(s);
 emit(events,cleared?'domainClear':'domainEnd',cleared?`${d.name} 돌파 · 성유물 ${drops.length}개`:`${d.name} · 철수`,s.lastDomainResult);
}
export function idleNow(s,now){return idleStatus(s.collection?.growth?.domain?.idleAt||0,now);}
// 첫 원정을 클리어한 뒤 시작하는 원정은 심화 원정이다(map.js VETERAN_SCALE).
export function isVeteran(collection){return (collection?.clears||0)>=1||(collection?.escapes||0)>=1||!!collection?.endings?.includes('first-front');}
function freshRun(s,{tutorial=false,seed}={}){const collection=s.collection,next=createGame(seed??(Date.now()^s.rng),{tutorial,short:tutorial});for(const k of Object.keys(s))delete s[k];Object.assign(s,next,{collection});s.checkpoint=snapshot(s);}
// v0.36 stage 6: the roster is open. A normal expedition fields three picked heroes from the start;
// until the first clear Lohen has to be one of them.
export const PARTY_SIZE=3;
// v0.48 §3: 거점 탈출도 첫 클리어 해금(로엔 고정 해제 · 심화)을 연다. 엔딩 기록은 완주만 남긴다.
export function expeditionCleared(s){return (s.collection?.endings||[]).length>0||(s.collection?.escapes||0)>=1;}
export const ESCAPE_BASES=Object.freeze(Object.keys(POT_RULES.rewardEscape).map(Number));
export function canEscape(s){return !s.shortRun&&s.phase==='base'&&s.mode==='route'&&!!s.runActive&&!s.tutorial?.active&&ESCAPE_BASES.includes(s.node)&&!s.claimedEnding;}
// 원정이 끝날 때 편성 전투원 각자가 받는 잠재력 전용 재료.
export function runMaterials(s,outcome,node=s.node){const asc=s.veteran?s.ascension||0:0;if(outcome==='clear')return POT_RULES.rewardClear+ascMatBonus(asc);if(outcome==='escape')return (POT_RULES.rewardEscape[node]||1)+ascMatBonus(asc);if(outcome==='defeat')return POT_RULES.rewardFail;return 0;}
export function lohenFixed(s){return !expeditionCleared(s);}
export function formationError(s,party){
 if(!Array.isArray(party)||party.length!==PARTY_SIZE||new Set(party).size!==PARTY_SIZE||party.some(id=>!HEROES[id]))return `출전할 전투원 ${PARTY_SIZE}명을 고르세요.`;
 if(lohenFixed(s)&&!party.includes('lohen'))return '첫 클리어 전에는 로엔이 함께 출전합니다.';
 return '';
}
export function defaultFormation(s){
 const last=(s.collection?.lastParty||[]).filter(id=>HEROES[id]),pick=[...new Set([...(lohenFixed(s)?['lohen']:[]),...last,'lohen','durin','illuga',...Object.keys(HEROES)])].slice(0,PARTY_SIZE);
 return formationError(s,pick)?['lohen','durin','illuga']:pick;
}
function deploy(s,party){
 s.party=[...party].sort((a,b)=>(b==='lohen')-(a==='lohen'));for(const id of Object.keys(s.heroes)){s.heroes[id].lost=0;s.heroes[id].scar=0;}
 s.maxHp=partyMaxHp(s);s.hp=s.maxHp;s.hpScaled=true;s.shield=0;s.collection.unlocked=Object.keys(HEROES);s.collection.lastParty=[...s.party];
 // v0.48 §4 잠재력 1번: 전술 각성이 붙은 그 전투원의 고유 카드 1장을 얻고 시작한다.
 for(const id of s.party){if(!pot(s,id,'n1'))continue;const pool=v2Pool(id).filter(k=>awakenable(k)&&!CARDS[k].debuff);if(!pool.length)continue;const key=choose(s,pool),h=s.heroes[id];h.acquired.push(key);if(!h.upgrades[key])h.upgrades[key]=choose(s,branchesOf(key));s.flashGift={...(s.flashGift||{}),[id]:key};}
 // §7 심층 8단계: 무작위 전투원 1명이 경상 1곳을 안고 시작한다.
 if(runAscension(s).startInjury){const id=choose(s,s.party),part=choose(s,PARTS);s.heroes[id].body[part]=1;s.ascInjury={hero:id,part};}
 s.checkpoint=snapshot(s);
}
// The two opening fights were sized for one and two heroes; a full party meets a first-tier patrol instead.
const FULL_OPENING={0:['hound','wanderer'],2:['wanderer','wanderer','hound']};
export function saveEntries(s,hero){return s.collection.saveData?.[hero]||[];}
export const PRESET_COUNT=5;
// v0.53 §2-1: 레벨 상한 · 레벨당 경험치는 여기 한 곳. 화면(클리어 화면 등)은 이것만 부른다.
export const XP_PER_LEVEL=20;
export const ULT_COST=3; // 필살기 지원 게이지(화면도 이 값을 쓴다)
export function levelCap(s){return s?.mode==='challenge'?5:3;}
function teamList(s,team){const c=s.collection;if(team==='domain')return c.domainTeam=Array.isArray(c.domainTeam)?c.domainTeam:[null,null,null];if(team==='raid')return c.raidTeam=Array.isArray(c.raidTeam)?c.raidTeam:[null,null,null];return Number.isInteger(team)?c.presets?.[team]?.saves||null:null;}
export const findSave=(s,id)=>id?Object.values(s.collection.saveData||{}).flat().find(e=>e.id===id)||null:null;
// v0.51 #2: 성유물 비경은 세이브 데이터가 하나라도 생긴 뒤(= 첫 원정을 마친 뒤) 열린다.
export const domainUnlocked=s=>Object.values(s.collection?.saveData||{}).some(l=>l?.length);
// 팀 자리에서 쓸 수 있는 세이브: 있는 기록, 전투원 중복 없이. 빈 자리는 null.
// v0.54 §1-1: 자리에 ID는 있는데 그 기록이 없으면(삭제 · 교체) 「사라진 기록」. 자동으로 다른 기록을 채우지 않는다.
export const teamLost=(s,ids)=>[0,1,2].map(i=>!!ids?.[i]&&!findSave(s,ids[i]));
export function teamEntries(s,ids){const seen=new Set();return [0,1,2].map(i=>{const e=findSave(s,ids?.[i]);if(!e||seen.has(e.hero))return null;seen.add(e.hero);return e;});}
function defeat(s,events){if(s.mode==='raid'&&s.raidRun){settleRaid(s,events,'defeat');return;}if(s.mode==='domain'&&s.domainRun){settleDomain(s,events,'defeat');return;}s.phase='defeat';emit(events,'defeat','더는 전선을 유지할 수 없습니다. 시간의 흐름이 흔들립니다.');}
// v0.44 파트너 패시브가 얹는 피해 · 치명 확률 · 치명 피해. 전투원이 편성돼 있으면 파트너도 함께 있다.
const PM0={inc:0,cr:0,cd:0};
export const SOLAR_MAX=5;
export function partnerMods(s,owner,opts={}){const b=s.battle;if(!b)return PM0;const m={inc:0,cr:0,cd:0},on=id=>s.party.includes(id)&&!s.heroes[id].retired;
 // v0.48 §4-4: 파트너 강화 Lv2·3은 패시브의 수치만 키운다(횟수 · 상한은 그대로).
 const k=pp(s,owner);
 if(on('jahoda'))m.cr+=.06*pp(s,'jahoda')*Math.min(3,b.neferCr||0);        // 네페르: 행동력 회복 → 아군 치명 확률
 if(on('lyney'))m.inc+=.05*pp(s,'lyney')*Math.min(3,b.nyx||0);             // 리넷: 능력 드로우 → 아군 피해
 if(on('collei')&&b.amberCr)m.cr+=AMBER_CR*pp(s,'collei');                   // 엠버: 콜레이 균열 → 이번 턴 아군 치명 확률
 if(owner==='durin'){const n=Math.min(SOLAR_MAX,b.solar||0);m.inc+=.05*k*n;if(n>=SOLAR_MAX)m.cd+=.2*k;} // 알베도: 태양화
 if(owner==='illuga'&&b.flinsEdge)m.inc+=.15*k;                            // 플린스: 되비춤을 준비한 턴
 if(owner==='cyno'){if(b.splitTurn===b.turn)m.cr+=.1*k;if(b.verdictUpTurn===b.turn)m.cd+=(opts.verdict?.3:.15)*k;} // 타이나리
 if(owner==='kinich'&&kinichMode(b,'crush'))m.cd+=.05*k*Math.min(4,b.melody||0); // 카치나: 차오르는 선율
 return m;}
function damageEnemy(s,e,amount,owner,events,extraWard=0,opts={}){
 if(!e||e.hp<=0)return;if(e.wither>0&&!opts.withered)opts={...opts,withered:true};const st=heroStats(owner,s),atk=opts.base??(HEROES[owner]?(opts.stat==='def'?st.def:st.atk)+(opts.atkAdd||0):100),pm=HEROES[owner]?partnerMods(s,owner,opts):PM0,gm=HEROES[owner]&&s.battle?growthMods(s,owner,st,opts):PM0,crit=!!HEROES[owner]&&!s.battle?.forecast&&!s.battle?.noCrit&&!s.tutorial?.active&&(!!gm.sure||!!opts.sure||random(s)<st.cr+(opts.crBonus||0)+pm.cr+gm.cr); // 튜토리얼 전투는 치명 없이 정해진 대로 흐른다
 let value=Math.max(0,Math.round(amount*atk*ATK_PER_POINT*(1+(opts.inc||0)+pm.inc+gm.inc)*(crit?st.cd+pm.cd+gm.cd:1)*defMitigation((e.def||0)*(opts.defMul??1))*(1+crackRate(s)*Math.min(CRACK_MAX,e.crack||0))));extraWard=Math.round(extraWard*atk*ATK_PER_POINT);
 if(s.mode!=='raid'&&HEROES[owner]&&!s.battle?.forecast){if(e.kind==='keeper')(e.hitBy??={})[owner]=(e.hitBy[owner]||0)+1;}
 if(s.mode!=='raid'&&e.kind==='nightmare'&&e.mimic&&e.mimic===owner)value=Math.round(value*(1-gimmick(s).mimicCut));
 if(e.hitWard>0&&!opts.pierceWard){e.hitWard--;value=Math.max(1,Math.floor(value*.35));if(!e.hitWard){e.stun=1;emit(events,'break',`${e.name}의 장막이 벗겨집니다.`,{enemy:e.id});}}
 if(e.ward>0&&!opts.pierceWard){
  const wm=opts.wardMul||1,removed=Math.min(e.ward,value*wm+extraWard);e.ward-=removed;value=Math.max(0,Math.round(value-Math.max(0,removed-extraWard)/wm));
  if(e.ward===0){e.stun=1;if(e.kind==='angler'){for(const other of livingEnemies(s))if(other.kind==='angler'){other.ward=0;other.stun=1;}emit(events,'break','연결된 장막이 함께 무너집니다.',{enemy:e.id});}else emit(events,'break','장막을 파괴해 행동을 중단시켰습니다.',{enemy:e.id});s.support=Math.min(6,s.support+1);}
 }
 e.hp=Math.max(0,e.hp-value);if(HEROES[owner]&&s.battle&&!s.battle.forecast)runStat(s,owner).dmg+=value;emit(events,'damage',`${e.name}에게 피해 ${value}${crit?' (치명)':''}`,{hero:owner,enemy:e.id,amount:value,crit});
 if(s.mode!=='raid'&&e.kind==='nightmare'&&HEROES[owner]&&!s.battle?.forecast)(e.dmgBy??={})[owner]=(e.dmgBy[owner]||0)+value;
 if(HEROES[owner]&&s.battle&&!s.battle.forecast)gearAfterHit(s,owner,e,crit,gm,opts,events);
 // 레이드: 페이즈 체력이 바닥나면 다음 페이즈로. 새 체력 바, 1턴 행동 중단. 넘친 피해는 이월하지 않는다.
 if(s.mode==='raid'&&e.kind==='cherubim'&&e.hp===0&&(e.phase||1)<3){const tier=s.raidRun?.tier||1;e.phase=(e.phase||1)+1;e.hp=e.maxHp=raidPhaseHp(tier,e.phase);e.ward=raidWard(tier,e.phase);e.stun=1;e.turn=0;e.crack=0;emit(events,'raidPhase',`${e.name} · ${e.phase}페이즈 「${RAID_RULES.phaseNames[e.phase-1]}」`,{enemy:e.id,phase:e.phase});plans(s);return;}
 if(e.hp===0){
  {emit(events,'kill',`${e.name} 제압`,{enemy:e.id});if(e.kind==='sentinel')for(const x of livingEnemies(s))if(x.kind==='star'){x.hp=0;emit(events,'kill',`${x.name} 소멸`,{enemy:x.id});}
   if(e.kind==='cherubim')for(const x of livingEnemies(s))if(x.kind==='angler'){x.hp=0;emit(events,'kill',`${x.name} 소멸`,{enemy:x.id});}
  }
 }
 plans(s);
}
const isUniqueCard=(owner,key)=>{const c=CARDS[key];return !!c&&c.owner===owner&&!c.generated&&!c.combined&&!c.debuff&&!(STARTERS[owner]||[]).includes(key);};
// 잠재력 2·3·5-1번: 카드에 붙는 피해 · 보호막 · 치유 증가(%).
function cardBonus(s,owner,info){
 if(!info||!HERO_STATS[owner])return 0;const key=info.effectiveKey||info.key,gr=growthOf(s);if(!gr)return 0;let n=0;
 if(info.upgraded)n+=POT_RULES.cardPer*potLevel(gr,owner,'n2');if(isUniqueCard(owner,key))n+=POT_RULES.cardPer*potLevel(gr,owner,'n3');
 if(['lohen','durin','illuga','kinich','cyno','citlali','ganyu','collei'].includes(owner)&&POT_HERO[owner].n5a.card===key)n+=starterBonus(gr,owner,heroStats(owner,s)).pct;
 return n;
}
const pp=(s,id)=>partnerBoost(growthOf(s),id).passive,ps=(s,id)=>partnerBoost(growthOf(s),id).support;
/* v0.48: 성유물 4세트 · 잠재력 · 장비가 주는 피해 · 치명 보정. opts.card = 그 피해를 낸 카드(없으면 추가공격 · 협공 같은 후속 피해),
   opts.kind = frost(서리 파편 추가공격) · assist(협공) · reflect(되비춤) · gear(장비 발동). */
function growthMods(s,owner,st,opts){
 const b=s.battle,m={inc:0,cr:0,cd:0,sure:false},info=opts.card||null,gr=growthOf(s),fx=st.fx||NOFX,sets=st.sets||NOFX,attack=info?.type==='attack',key=info?.effectiveKey||info?.key;
 if(opts.kind==='gear')return m;
 if(st.all)m.inc+=st.all/100;                                                  // D 2세트
 if(info){m.inc+=cardBonus(s,owner,info)/100;
  if((sets.A||0)>=4&&(info.cost||0)>=2)m.cr+=ART_RULES.set4.A.bigCr/100;
  if((sets.B||0)>=4&&(info.cost||0)<=1)m.cd+=ART_RULES.set4.B.smallCd/100;
  if(fx.bigCardPct&&(info.cost||0)>=2)m.inc+=fx.bigCardPct/100;if(fx.zeroPct&&(info.cost||0)===0)m.inc+=fx.zeroPct/100;}
 if(attack){
  if((sets.C||0)>=4)m.inc+=ART_RULES.set4.C.exhaustPct/100*Math.min(ART_RULES.set4.C.exhaustMax,b.exhaustedThisTurn||0);
  if((sets.D||0)>=4)m.inc+=ART_RULES.set4.D.multiPct/100*Math.min(ART_RULES.set4.D.multiMax,b.multiStacks?.[owner]||0);
  if((sets.F||0)>=4&&b.hand.length>=ART_RULES.set4.F.handMin)m.inc+=ART_RULES.set4.F.handPct/100;
  if(fx.firstCardPct&&(b.playedThisTurn||0)<=1&&!opts.followUp)m.inc+=fx.firstCardPct/100;
  if(fx.firstCrit&&!b.firstCritUsed?.[owner])m.sure=true;
  // 야호다 7번: 행동력을 회복한 턴의 아군 공격 피해
  if(b.apRestored&&active(s).includes('jahoda'))m.inc+=specBonus(gr,'jahoda',heroStats('jahoda',s))/100;
 }
 if((sets.E||0)>=4&&(s.shield||0)>0)m.inc+=ART_RULES.set4.E.shieldPct/100;
 if(opts.kind==='frost'&&fx.frostPct)m.inc+=fx.frostPct/100;if(opts.kind==='assist'&&fx.assistPct)m.inc+=fx.assistPct/100;if(opts.kind==='reflect'&&fx.reflectPct)m.inc+=fx.reflectPct/100;
 // 잠재력 7번: 전투원마다 다른 특기 피해
 const spec=owner==='jahoda'?0:specBonus(gr,owner,st);
 if(spec){const hit=owner==='lohen'?opts.kind==='frost'||!!opts.fromDiscard:owner==='durin'?!!opts.aoe||opts.kind==='assist':owner==='illuga'?opts.kind==='reflect':owner==='kinich'?!!opts.multi:owner==='lyney'?!!opts.cardRef?.gen||!!CARDS[key]?.generated:owner==='cyno'?!!opts.verdict||key==='c_judgment':owner==='ganyu'?opts.kind==='counter':owner==='collei'?!!opts.withered:false;if(hit)m.inc+=spec/100;}
 return m;
}
function gearAfterHit(s,owner,e,crit,gm,opts,events){
 const b=s.battle,fx=gfx(s,owner);b.gearTurn??={};
 if(gm.sure&&opts.card?.type==='attack')(b.firstCritUsed??={})[owner]=true;
 if(crit&&fx.critDraw&&!b.gearTurn['cd:'+owner]&&s.phase==='battle'){b.gearTurn['cd:'+owner]=true;emit(events,'gear','장비 · 치명 드로우',{hero:owner});drawN(s,fx.critDraw,events);}
 if(e.hp===0&&fx.killAp&&!b.gearTurn['ka:'+owner]){b.gearTurn['ka:'+owner]=true;emit(events,'gear','장비 · 처치 행동력',{hero:owner});gainAp(s,owner,fx.killAp,events);}
}
// 턴이 시작될 때 장비가 하는 일: 턴 시작 보호막, 대가형 정신부담.
function gearTurnStart(s,events){for(const id of active(s)){const fx=gfx(s,id);if(fx.turnShield)giveShield(s,id,fx.turnShield,events,'장비 · 보호막');if(fx.stressTurn)stress(s,id,fx.stressTurn,events,'장비');}}
function gearDiscard(s,events){const b=s.battle;if(b.forecast||s.phase!=='battle')return;b.gearTurn??={};
 for(const id of active(s)){const fx=gfx(s,id);if(!fx.discardHit)continue;const k='dh:'+id;if((b.gearTurn[k]||0)>=(fx.discardCap||1))continue;const live=livingEnemies(s);if(!live.length)return;b.gearTurn[k]=(b.gearTurn[k]||0)+1;damageEnemy(s,choose(s,live),fx.discardHit*PT,id,events,0,{inc:levelInc(s.heroes[id]),kind:'gear'});}}
export function trackCap(s){return 10+(s?gfx(s,'kinich').trackCap||0:0);}
function checkVictory(s,events){
 if(s.phase!=='battle'||livingEnemies(s).length)return;for(const h of Object.values(s.heroes))h.scar=0;
 if(s.mode==='raid'&&s.raidRun){settleRaid(s,events,'victory');return;}
 if(s.mode==='domain'&&s.domainRun){const run=s.domainRun,d=DOMAINS[run.id];run.stage++;run.turns=(run.turns||0)+(s.battle?.turn||1);if(run.stage<d.fights.length){s.phase='domainNext';emit(events,'domainNext',`${d.name} · ${run.stage}/${d.fights.length} 돌파`,{stage:run.stage});}else settleDomain(s,events,'victory');return;}
 const reward=12+(s.party.includes('jahoda')?4:0)+(s.mode==='challenge'?8:0);s.battlesWon++;s.support=Math.min(6,s.support+1);
 let goldUp=0;for(const id of s.party){const fx=gfx(s,id),h=s.heroes[id];if(h.retired)continue;if(fx.growAtk)h.gearWins=Math.min(fx.growAtk,(h.gearWins||0)+1);if(fx.winHeal){const n=Math.min(hpPts(s,fx.winHeal),s.maxHp-s.hp);if(n>0){s.hp+=n;emit(events,'cardHeal',`장비 · 공용 체력 +${n}`,{hero:id,amount:n});}}goldUp+=fx.goldPct||0;}
 const elite=currentNode(s).type==='elite'||s.mode==='challenge',loot=s.tutorial?.active?{}:rollLoot(s,elite);s.phase='reward';s.lastReward={gold:Math.round((reward+(elite?12:0))*(1+goldUp/100)),xp:10,pending:true,...loot};emit(events,'victory',`전투 승리 · 보급품을 수령하거나 넘어갈 수 있습니다.`);if(s.tutorial?.active){settleReward(s,false,events);s.node=s.tutorial.chapter===1?1:3;s.selectedStage=null;s.battle=null;s.tutorial.step='recruit';enterNode(s,events);}
}
function attackBonus(s,id){const h=s.heroes[id];let value=(h.level-1)*2;value=Math.floor(value*armEffectRate(h));return value;}
function pushUndo(s){
 if(s.phase!=='battle'||!s.battle||s.tutorial?.active)return;
 const bCopy={...s.battle};delete bCopy.undoStack;
 const snap=clone({hp:s.hp,shield:s.shield,support:s.support,rng:s.rng,heroes:s.heroes,battle:bCopy});
 (s.battle.undoStack??=[]).push(snap);
 if(s.battle.undoStack.length>6)s.battle.undoStack.shift();
}
export function predictCardEffect(state,cardUid,enemyId=null){
 if(state.phase!=='battle'||!state.battle)return null;
 const c=state.battle.hand.find(x=>x.uid===cardUid),view=c&&cardInfo(state,c);if(!view||view.blind||view.breakdown)return null;
 const res={type:view.type,target:view.target,cost:view.cost,injured:view.injuryRate<1,injuryPct:Math.round(view.injuryRate*100),enemies:{}};
 const targets=view.target==='enemy'?(enemyId?livingEnemies(state).filter(e=>e.id===enemyId):livingEnemies(state)):[null];
 for(const target of targets){
  // The real interpreter runs on an isolated probe. Forecasts cannot consume live RNG,
  // create cards in the live deck, or drift from pierce / counter / shield scaling rules.
  const probe=clone(state);probe.tutorial.active=false;probe.battle.undoStack=[];probe.battle.forecast=true;probe.battle.ap=Math.max(probe.battle.ap,view.cost);
  const outcome=act(probe,{type:'play',uid:cardUid,target:view.target==='ally'?c.owner:target?.id});if(!outcome.ok)continue;
  if(['guard','counter'].includes(view.type))res.shieldGain=probe.shield-state.shield;
  if(probe.hp>state.hp)res.healGain=probe.hp-state.hp;
  if(view.type!=='attack')continue;
  for(const enemy of view.target==='all'||!target?livingEnemies(state):[target]){ // v0.40: 대상이 없는 공격 카드(죄·명계 등)도 미리보기가 멈추지 않게
   const events=outcome.events.filter(e=>e.enemy===enemy.id),kill=events.some(e=>e.type==='kill'),next=probe.battle?.enemies.find(e=>e.id===enemy.id);
   res.enemies[enemy.id]={damage:events.filter(e=>e.type==='damage').reduce((n,e)=>n+e.amount,0),wardBroken:events.some(e=>e.type==='break'),willEcho:!kill&&events.some(e=>e.type==='echo'),willKill:kill,predictedHp:next?.hp??0};
  }
 }
 return res;
}

function play(s,a,events){
 const b=s.battle;if(s.phase!=='battle')reject('지금은 카드를 사용할 수 없습니다.');if(b.chooseDiscard)reject('먼저 버릴 카드를 선택하세요.');
 const index=b.hand.findIndex(c=>c.uid===a.uid);if(index<0)reject('손패에 없는 카드입니다.');const c=b.hand[index],h=s.heroes[c.owner],view=cardInfo(s,c),info=view.blind?view.actual:view,key=info.effectiveKey||c.key;
 if(h.retired)reject('이탈한 동료의 카드는 사용할 수 없습니다.');if(b.ap<info.cost)reject('행동력이 부족합니다.');let target;
 if(info.target==='enemy'){target=livingEnemies(s).find(e=>e.id===a.target);if(!target&&view.blind)target=choose(s,livingEnemies(s));if(!target)reject('공격할 적을 선택하세요.');}
 if(info.target==='ally'&&view.blind&&!s.party.includes(a.target))a={...a,target:choose(s,active(s))};
 if(info.target==='ally'&&(!s.party.includes(a.target)||s.heroes[a.target].retired))reject('엄호할 동료를 선택하세요.');
 if(info.target==='ally'&&!view.blind&&a.target==='ganyu'&&(info.ops||[]).some(o=>o.op==='guardAlly'))reject('감우가 대신 맞을 다른 동료를 고르세요.'); // v0.55
 if(b.pickDraw)reject('먼저 가져올 카드를 고르세요.');
 if(!info.breakdown&&(info.keywords||[]).includes('unplayable'))reject('직접 사용할 수 없는 카드입니다.');
 if(!info.breakdown&&info.perTurnUse&&(b.turnUses?.[key]||0)>=info.perTurnUse)reject('이 카드는 이번 턴에 더 쓸 수 없습니다.');
 if(!info.breakdown&&c.owner==='durin'&&info.type==='attack'&&(b.persist||[]).some(p=>p.lock==='durinAttack'))reject('낙성의 불길이 타는 동안 두린은 공격 카드를 쓸 수 없습니다.');
 // v0.48: 「보존: …」 효과는 카드가 더미로 간 뒤에 계산되므로, 보존 표시를 효과가 끝날 때까지 들고 있는다(전에는 먼저 지워져 보존 보너스가 붙지 않았다).
 const held=!info.breakdown&&!c.parts?c.retained:0;
 pushUndo(s);b.ap-=info.cost;b.spent+=info.cost;b.playedThisTurn=(b.playedThisTurn||0)+1;b.hand.splice(index,1);for(const x of b.hand)delete x.initiative;let dest=!info.breakdown&&info.exhaust?'exhaust':'discard';if(dest==='exhaust'||(c.parts&&!info.breakdown&&info.shardsExhaust))b.exhaustedThisTurn=(b.exhaustedThisTurn||0)+1;if(c.parts&&!info.breakdown){dest=info.shardsExhaust?'exhaust':'discard';for(const part of c.parts){delete part.retained;b[dest].push(part);}}else if(dest==='exhaust'){delete c.retained;b.exhaust.push(c);}else dest=toDiscard(s,c,events);
 if(held)c.retained=held;
 emit(events,'card',`${HEROES[c.owner].name} · ${info.name}`,{hero:c.owner,card:key,uid:c.uid,destination:dest,blind:!!view.blind,actualCost:info.cost});
 if(info.type==='breakdown'){
  const bd=h.breakdown,success=bd.failures>=10||random(s)<recoveryChance(h);
  if(success){
   h.breakdown=null;h.stress=40;h.buffs.awaken=6;
   emit(events,'recover',`${HEROES[c.owner].name} · 붕괴 극복`,{hero:c.owner});
   emit(events,'awaken',`${HEROES[c.owner].name} · 극복의 잔불 (+6)`,{hero:c.owner});
   if(s.party.includes('lohen'))addShield(s,c.owner,4,events,{label:'바르카 패시브 · 보호막'});
   if(s.party.includes('durin')){b.ap=Math.min(6,b.ap+1);emit(events,'resource','알베도 패시브 · 행동력 +1',{hero:'durin'});}
   if(s.party.includes('illuga')){h.buffs.flins=(h.buffs.flins||0)+5;}
   if(s.party.includes('jahoda')){draw(s,1,events);}
  }
  else{
   bd.failures++;const power=danger(h);emit(events,'collapseFail',`극복 실패 ${bd.failures}/10 · 위험 강도 ${power}`,{hero:c.owner});
   if(random(s)<.65){
    if(bd.type==='despair'){b.morale=Math.min(3,(b.morale||0)+power);emit(events,'morale','아군의 사기가 흔들립니다.');}
    if(bd.type==='distrust'){const ff=hpPts(s,2+power*2);s.hp=Math.max(0,s.hp-ff);h.lost=Math.min(heroStats(c.owner,s).hp,(h.lost||0)+ff);h.scar=(h.scar||0)+ff;emit(events,'friendlyFire','불신이 아군을 겨눕니다.',{amount:ff,hero:c.owner});scarCheck(s,c.owner,events);}
    if(bd.type==='panic'){const allies=active(s).filter(id=>id!==c.owner);if(allies.length)stress(s,choose(s,allies),3+power*3,events);}
    if(bd.type==='frenzy'){const e=choose(s,livingEnemies(s));if(e)damageEnemy(s,e,7+power*3,c.owner,events);if(random(s)<.15*power)injury(s,c.owner,null,events);}
   }
  }
 }else if(info.v2){playV2(s,c,info,target,a,events);
 }else{
  if(info.type==='attack'){
   const targets=info.target==='all'?[...livingEnemies(s)]:[target];let amount=info.amount+Math.floor(Math.min(info.effects?.shieldDamageCap||0,Math.floor((s.shield||0)*(info.effects?.shieldDamage||0)/(heroStats(c.owner,s).atk*ATK_PER_POINT)))*info.injuryRate)+attackBonus(s,c.owner)+(h.buffs.focus||0)+(h.buffs.flins||0)+(h.buffs.awaken||0)-Math.min(3,b.morale||0);delete h.buffs.awaken;
   const totalPierce=Math.floor((info.pierce||0)*(info.injuryRate||1))+(info.effects?.extraPierce||0)+(h.buffs.nextPierce||0);
   for(const e of targets){damageEnemy(s,e,Math.max(1,amount),c.owner,events,totalPierce);if(info.effects?.crack&&e.hp>0)addCrack(e,info.effects.crack,events);}
   delete h.buffs.nextPierce;delete b.nextAttackDiscount;
   if(h.buffs.counter){const e=livingEnemies(s).find(x=>x.id===target?.id)||livingEnemies(s)[0];if(e)damageEnemy(s,e,h.buffs.counter,c.owner,events);delete h.buffs.counter;}
   delete h.buffs.focus;delete h.buffs.flins;h.buffs.firstAttack=false;
   if(c.owner==='durin'&&h.level>=3&&info.cost>=2)h.buffs.discount=true;else if(c.owner==='durin'&&h.buffs.discount)delete h.buffs.discount;
  }
  if(info.type==='guard'||info.type==='counter'){let amount=info.amount+Math.floor((h.level-1)*info.injuryRate)+(h.buffs.awaken||0);delete h.buffs.awaken;addShield(s,c.owner,amount,events);}
  if(info.type==='focus')h.buffs.focus=(h.buffs.focus||0)+info.amount;
  if(info.type==='cover'){for(const id of info.effects?.coverAll?active(s):[a.target]){s.heroes[id].buffs.cover=info.amount;if(s.party.includes('illuga'))s.heroes[id].stress=Math.max(0,s.heroes[id].stress-2);emit(events,'cover',`${HEROES[id].name}을 엄호합니다.`,{hero:id});}}
  if(info.type==='energy')b.ap=Math.min(6,b.ap+info.amount);
  if(info.type==='draw'){draw(s,info.amount,events);b.chooseDiscard=info.discard===0?0:Math.min(1,b.hand.length);}
  applyCardExtras(s,c,info,events);

 }
 if(held)delete c.retained;
 // The UI opens the choice at once; engine callers may resolve it later. One offer is pending at a time.
 if(c.epiphany&&!info.breakdown&&!view.blind&&!s.epiphanyOffer){delete c.epiphany;if(!s.heroes[c.owner].upgrades[key]){s.epiphanyOffer=makeEpiphanyOffer(s,c.owner,key);emit(events,'epiphany',`${HEROES[c.owner].name} · ${CARDS[key].name} 번뜩임`,{hero:c.owner,card:key});}}
 if(s.tutorial?.active){if(s.tutorial.step==='attack-use'){s.tutorial.attacks=(s.tutorial.attacks||0)+1;s.tutorial.step=s.tutorial.attacks<2&&s.battle.hand.some(c=>c.key==='l_strike')&&livingEnemies(s).length?'attack-select':'defense-select';}else if(s.tutorial.step==='defense-use')s.tutorial.step='end-turn';}
 if(b.spent>=3&&!b.supportCharged){s.support=Math.min(6,s.support+1);b.supportCharged=true;}
 if(!info.breakdown&&s.phase==='battle')chainTriggers(s,c,info,events);
 if(s.hp<=0)defeat(s,events);else{plans(s);checkVictory(s,events);}
 if(!info.breakdown&&s.phase==='battle'&&(info.keywords||[]).includes('finale')&&!b.chooseDiscard&&!b.pickDraw){emit(events,'finale',`${info.name} · 종극 — 턴 종료`,{hero:c.owner});endTurn(s,events);}
}
// 연계: chain cards in hand answer another hero's card once per turn each.
function chainTriggers(s,played,info,events){const b=s.battle;b.chainUsed??={};
 for(const c of [...b.hand]){if(c.owner===played.owner||b.chainUsed[c.uid])continue;const view=cardInfo(s,c),fx=view?.chain;if(!fx||!view.keywords.includes('chain'))continue;if(fx.on==='attack'&&info.type!=='attack')continue;
  b.chainUsed[c.uid]=true;emit(events,'chain',`${view.name} · 연계`,{uid:c.uid,hero:c.owner});
  const lim=(fx.perTurn||1)+(c.key==='d_hand'&&pot(s,'durin','n4')?1:0);b.chainCount??={};if(fx.ops){b.chainUsed[c.uid]=(b.chainCount[c.uid]=(b.chainCount[c.uid]||0)+1)>=lim;runOps(s,{c,info:view,owner:c.owner,h:s.heroes[c.owner],target:null,rate:view.injuryRate||1,mark:events.length,followUp:true,apSpent:0},fx.ops,events);}
  if(fx.allDamage)for(const e of [...livingEnemies(s)])damageEnemy(s,e,fx.allDamage,c.owner,events);if(fx.shield)addShield(s,c.owner,fx.shield,events);if(fx.crack)for(const e of livingEnemies(s))addCrack(e,fx.crack,events);if(fx.ap)b.ap=Math.min(6,b.ap+fx.ap);}
}
function applyCardExtras(s,c,info,events){
 const b=s.battle,h=s.heroes[c.owner],e=info.effects||{},key=info.effectiveKey||c.key,turnKey=c.owner+':'+key;
 b.effectUsed??={};b.generatedUsed??={};b.rewardUsed??={};
 const proc=!b.effectUsed[turnKey],killed=events.some(x=>x.type==='kill');
 if(e.shield)addShield(s,c.owner,e.shield,events);
 if(e.focus)h.buffs.focus=(h.buffs.focus||0)+e.focus;if(e.nextPierce)h.buffs.nextPierce=e.nextPierce;
 if(e.reflect){h.buffs.reflect=Math.max(h.buffs.reflect||0,e.reflect);h.buffs.reflectBy=c.owner;emit(events,'reflectReady',`${HEROES[c.owner].name} · 되비춤 준비`,{hero:c.owner});}
 if(e.heal&&proc){b.effectUsed[turnKey]=true;const n=Math.min(hpPts(s,e.heal),s.maxHp-s.hp);s.hp+=n;emit(events,'cardHeal',`공용 체력 +${n}`,{hero:c.owner,amount:n});}
 if(e.calm)h.stress=Math.max(0,h.stress-e.calm);if(e.support)s.support=Math.min(6,s.support+e.support);
 if(proc){
  if(e.draw)draw(s,e.draw,events);
  const refund=(e.refund||0)+(killed?(e.killRefund||0):0);if(refund){b.ap=Math.min(6,b.ap+refund);emit(events,'resource',`행동력 +${refund}`,{hero:c.owner,amount:refund});}
  // An unsuccessful kill condition remains available for a later copy this turn.
  if(e.draw||e.refund||e.killRefund&&killed)b.effectUsed[turnKey]=true;
 }
 if(e.discountNext)b.nextAttackDiscount=1;
 if(e.killGold&&killed&&!b.rewardUsed[turnKey]){s.gold+=e.killGold;b.rewardUsed[turnKey]=true;emit(events,'gold',`숨겨 둔 보수 · 모라 +${e.killGold}`,{amount:e.killGold});}
 if(e.create&&!b.generatedUsed[turnKey]){if(b.hand.length<handLimit(s)){b.generatedUsed[turnKey]=true;const generated={owner:c.owner,key:e.create,uid:'generated-'+c.owner+'-'+e.create+'-'+b.turn};bindBlind(s,generated,true);b.hand.push(generated);emit(events,'createCard',`${CARDS[e.create].name} 생성`,{hero:c.owner,uid:generated.uid});}}
 if(info.spark==='ember_support')s.support=Math.min(6,s.support+1);
 if(info.spark==='ember_calm')h.stress=Math.max(0,h.stress-4);
 const sparkGate='spark:'+c.owner;
 if(info.spark==='ember_draw'&&!b.effectUsed[sparkGate+':draw']){b.effectUsed[sparkGate+':draw']=true;draw(s,1,events);}
 if(info.spark==='ember_mercy'&&!b.effectUsed[sparkGate+':heal']){b.effectUsed[sparkGate+':heal']=true;const n=Math.min(hpPts(s,3),s.maxHp-s.hp);s.hp+=n;emit(events,'cardHeal',`잔불의 온기 · 체력 +${n}`,{hero:c.owner,amount:n});}
}
/* ===== v0.36 stage 4: data-driven cards (cards-v2.js) ===== */
const PT=9/100; // percent of the base stat -> legacy points used by damageEnemy
function levelInc(h){return ((h?.level||1)-1)*.1;}
function dmgInc(s,id,info){const h=s.heroes[id],b=s.battle,pk=pp(s,id);
 let inc=levelInc(h)+(h.buffs.nextPct||0)/100+(h.buffs.awaken?.3:0)+(h.buffs.flins||0)*.05-Math.min(3,b.morale||0)*.05;
 if(info?.spark==='ember_force')inc+=.3;if(b.bigNext&&(info?.cost||0)>=3)inc+=b.bigNext/100;
 if(info?.type==='attack'){if(b.neferEdge)inc+=.2*pp(s,'jahoda');if(b.neferFog)inc+=b.neferFog/100;if(b.tiana)inc+=.15*pp(s,'lyney')*Math.min(2,b.tiana);if(id==='cyno'&&b.tighnariTurns>0)inc+=.3;}
 if(id==='kinich'){if(info?.hunt&&kinichMode(b,'chase'))inc+=.15*pk;if(info?.basic&&kinichMode(b,'crush'))inc+=.24*pk;}
 if(id==='kinich'&&b.kinichTurnDmg)inc+=b.kinichTurnDmg/100;if(id==='kinich'&&info?.mode==='crush'&&b.crushNext)inc+=b.crushNext/100;return inc;}
function kinichMode(b,m){return !!b&&(b.bothModes||(b.kmode||'chase')===m);}
function addTracks(s,n,events){const b=s.battle,before=b.tracks||0;b.tracks=Math.max(0,Math.min(trackCap(s),before+n));if(b.tracks!==before)emit(events,'track',`추적흔 ${b.tracks}`,{hero:'kinich',amount:b.tracks});}
function lastTarget(s){const live=livingEnemies(s);return live.find(e=>e.id===s.battle.lastTarget)||live[0]||null;}
export const FLINS_SHIELD=1.12,FLINS_GLOW=30; // v0.48: 공용 보호막이 남아 있으면 적 전체 30% (턴당 1회)
function giveShield(s,owner,pct,events,label='',basis='def',wide,card=null){if(pct<=0)return 0;const st=heroStats(owner,s),up=(1+((st.fx?.shieldPct||0)+(st.all||0)+cardBonus(s,owner,card))/100)*(1+(s.battle?.shieldBoost||0)/100);return gainShield(s,owner,(basis==='atk'?st.atk:st.def)*pct/100*(owner==='illuga'?1+(FLINS_SHIELD-1)*pp(s,'illuga'):1)*up,events,label,wide);}
function gainAp(s,owner,n,events){const b=s.battle;if(n>0){b.ap=Math.min(6,b.ap+n);b.apRestored=true;emit(events,'resource',`행동력 +${n}`,{hero:owner,amount:n});verdictHook(s,'apGain',events);if(owner==='jahoda'&&active(s).includes('jahoda')){const e=[...livingEnemies(s)].sort((x,y)=>y.hp-x.hp)[0];if(e)addCrack(e,1,events);b.neferCr=Math.min(3,(b.neferCr||0)+1);b.apGained=(b.apGained||0)+n;if(b.apGained>=2&&!b.neferEdge){b.neferEdge=true;emit(events,'partnerBuff','네페르 · 이번 턴 아군 공격 카드 피해 +20%',{hero:'jahoda'});}}}else b.ap=Math.max(0,b.ap+n);}
function drawN(s,n,events,owner=null){const b=s.battle,before=new Set(b.hand.map(c=>c.uid));if(n>0)draw(s,n,events);const drawn=b.hand.filter(c=>!before.has(c.uid));b.drawnThisTurn=(b.drawnThisTurn||0)+drawn.length;if(owner==='lyney'&&drawn.length&&active(s).includes('lyney'))b.nyx=Math.min(3,(b.nyx||0)+1);if(drawn.length)verdictHook(s,'abilityDraw',events);return drawn;}
function createCard(s,owner,key,events,o={}){const b=s.battle;if(!CARDS[key])return null;if(o.to!=='draw'&&!o.force&&b.hand.length>=handLimit(s))return null;
 b.genSeq=(b.genSeq||0)+1;const c={owner,key,uid:`gen-${key}-${b.turn}-${b.genSeq}`,gen:true};if(o.retain)c.keepRetain=true;
 // v0.43: 'draw' shuffles the new card into the draw pile instead of the hand.
 if(o.to==='draw'){if(key==='l_frost')c.boost=Math.round(FROST_DECK_BOOST*pp(s,'lohen'));if(key==='d_resonance')addSolar(s,1,events);b.draw.splice(Math.floor(random(s)*(b.draw.length+1)),0,c);emit(events,'createCard',`${CARDS[key].name} · 뽑을 카드 더미에 추가`,{hero:owner,uid:c.uid,pile:'draw'});return c;}
 bindBlind(s,c,true);b.hand.push(c);emit(events,'createCard',`${CARDS[key].name} 생성`,{hero:owner,uid:c.uid});return c;}
// A card leaves the hand without being played. Returns 'frost' for 서리 파편 so callers can batch the follow-up.
function discardCard(s,c,events,o={}){const b=s.battle;b.discardedThisTurn=(b.discardedThisTurn||0)+1;delete c.retained;delete c.initiative;const view=cardInfo(s,c),info=view?.actual||view;
 emit(events,'discard',`${CARDS[c.key]?.name||'카드'} 버림`,{uid:c.uid,hero:c.owner});
 if(!VERDICT_KEYS.includes(c.key))verdictHook(s,'abilityDiscard',events);
 gearDiscard(s,events);
 if(c.key==='l_frost'){frostOut(b,c);b.discard.push(c);return 'frost';}
 if(c.parts){b.discard.push(...c.parts);return 'ok';}
 if(o.toTop)b.draw.push(c);else if(o.toBottom)b.draw.unshift(c);else if(o.returnShards&&info?.shard&&b.hand.length<handLimit(s))b.hand.push(c);else toDiscard(s,c,events);
 if(c.recalledNow){delete c.recalledNow;boomerangRecall(s,c,null,events);}
 if(info?.onDiscard&&!info.breakdown&&livingEnemies(s).length)runOps(s,{c,info,owner:c.owner,h:s.heroes[c.owner],target:null,rate:info.injuryRate||1,mark:events.length,followUp:true,discarded:true,apSpent:0},info.onDiscard,events);
 return 'ok';}
export const FROST_PCT=120,FROST_DECK_BOOST=40;
/* v0.48 §10: 로엔 필살기 600%는 각성 뒤(안정 갈래) 계수를 기준으로 잡은 값이었다. 안정 갈래는 기본의 약 1.3배
   (100→130 · 140→180 · 300→380)이므로 기본 카드 계수 기준으로 600 ÷ 1.3 ≈ 460%. */
export const LOHEN_ULT_PCT=460;
function frostOut(b,c){(b.frostQueue??=[]).push(c.boost||0);delete c.boost;}
function frostBurst(s,n,events,o={}){const b=s.battle;if(!n||!livingEnemies(s).length)return;const aoe=!!o.aoe||n>=3,pct=FROST_PCT+(o.pct||0)+(b.frostBoost||0),h=s.heroes.lohen;
 emit(events,'frost',`서리 파편 ${n}장 · 추가공격${aoe?' (전체)':''}`,{hero:'lohen',amount:n});
 const boosts=(b.frostQueue||[]).splice(0);for(let i=0;i<n;i++){const targets=aoe?[...livingEnemies(s)]:[lastTarget(s)].filter(Boolean);for(const e of targets)damageEnemy(s,e,(pct+(boosts[i]||0))*PT,'lohen',events,0,{inc:levelInc(h),kind:'frost',aoe});}}
function lynetteStrike(s,events){const b=s.battle;if(b.lynetteUsed||!active(s).includes('lyney')||!livingEnemies(s).length)return;b.lynetteUsed=true;emit(events,'assist','리넷 · 깜짝 조수',{hero:'lyney'});for(const e of [...livingEnemies(s)])damageEnemy(s,e,20*pp(s,'lyney')*PT,'lyney',events,0,{inc:levelInc(s.heroes.lyney)});}
/* ---- v0.55 신규 전투원 장치 (작업지시서 §2 · §3 · §4 · §5) ----
   시틀라리 별가루 · 감우 대신 맞기 / 반격 / 서리꽃 · 콜레이 겹쳐 걸기와 위축. 회복은 방어력 기반(§2-1). */
export const STAR_MAX=3,STAR_HEAL=90,ORORON_OVER=.5,ORORON_HIT=80;
export const COUNTER_PCT=30,COUNTER_PER_BLOOM=10,BLOOM_MAX=3,BLOOM_PCT=300,KEQING_COUNTER=.2,KEQING_HIT=80;
export const AMBER_CR=.08,AMBER_CRACK=.02;
const on55=(s,id)=>!!s.battle&&active(s).includes(id);
// 회복 카드: 회복 효과(턴 종료 · 지속 포함)가 있는 카드. 「별 점치기」 · 「흑요석 비」 특화가 본다.
export function isHealCard(info){const walk=ops=>(ops||[]).some(o=>o.op==='heal'||o.op==='endHeal'||walk(o.ops));return !!info&&walk(info.ops);}
export function mostScarred(s){const list=active(s);return list.slice().sort((a,b)=>(s.heroes[b].scar||0)-(s.heroes[a].scar||0))[0]||null;}
// 방어력 기반 회복: 회복량 = 쓴 전투원의 방어력 × N% (보호막과 같은 증가 효과). 넘친 회복은 o.over 비율만큼 보호막.
function healDef(s,owner,pct,events,o={}){
 if(!(pct>0)||!HEROES[owner])return 0;const b=s.battle,st=heroStats(owner,s),h=s.heroes[owner];
 const up=(1+levelInc(h))*(1+((st.all||0)+cardBonus(s,owner,o.card)+(o.spec||0))/100)*(1+(b?.healBoost||0)/100);
 const want=Math.max(1,Math.round(st.def*pct/100*(o.rate||1)*up)),n=Math.min(want,Math.max(0,s.maxHp-s.hp));s.hp+=n;
 const ids=o.scar==='all'?active(s):o.scar==='most'?[mostScarred(s)].filter(Boolean):o.scar==='self'?[owner]:[];
 for(const id of ids)s.heroes[id].scar=Math.max(0,(s.heroes[id].scar||0)-want);
 emit(events,'cardHeal',`${o.label?o.label+' · ':''}공용 체력 +${n}`,{hero:owner,amount:n,want});
 let ratio=o.over||0;if(owner==='citlali'&&on55(s,'citlali'))ratio=Math.max(ratio,Math.min(1,ORORON_OVER*pp(s,'citlali'))); // 올로룬과 「이츠파파의 노래」 특화는 큰 쪽만
 if(want>n&&ratio>0)gainShield(s,owner,(want-n)*ratio,events,'넘친 회복 · 보호막');
 if(b&&!b.forecast){const st2=runStat(s,owner);if(st2)st2.heal=(st2.heal||0)+n;}
 return want;}
function addStar(s,n,events){const b=s.battle;if(!on55(s,'citlali')||!(n>0))return;const before=b.stardust||0;b.stardust=Math.min(STAR_MAX,before+n);if(b.stardust!==before)emit(events,'stardust',`별가루 ${b.stardust}`,{hero:'citlali',amount:b.stardust});starFire(s,events);}
// 별가루 3: 모두 소모 → 행동력 +1(「별무리 축제」 빌드면 +2) · 회복 90%. 턴당 1회. 이미 발동한 턴이면 3으로 남아 다음 턴 시작에 발동한다.
function starFire(s,events){const b=s.battle;if(!b||s.phase!=='battle'||(b.stardust||0)<STAR_MAX||b.starFired||!on55(s,'citlali'))return;
 b.starFired=true;b.stardust=0;b.starFires=(b.starFires||0)+1;emit(events,'starburst','별가루 3 · 발동',{hero:'citlali'});
 gainAp(s,'citlali',b.starAp||1,events);healDef(s,'citlali',STAR_HEAL,events,{label:'별가루',spec:specBonus(growthOf(s),'citlali',heroStats('citlali',s))});
 const ss=gfx(s,'citlali').starShield;if(ss)giveShield(s,'citlali',ss,events,'장비 · 보호막');
 const live=livingEnemies(s);if(live.length){emit(events,'assist','올로룬 · 밤바람의 화살',{hero:'citlali'});damageEnemy(s,choose(s,live),ORORON_HIT*pp(s,'citlali')*PT,'citlali',events,0,{inc:levelInc(s.heroes.citlali),kind:'partner'});}}
// 대신 맞기: b.guard[동료] = 남은 적 행동 단계 수. 감우가 있어야 한다.
function coverFor(s,target){const b=s.battle;if(!b||target==='ganyu'||!on55(s,'ganyu'))return null;return (b.guard?.[target]||0)>0?'ganyu':null;}
function guarding(s){const b=s.battle;return on55(s,'ganyu')&&Object.entries(b.guard||{}).some(([id,n])=>n>0&&id!=='ganyu');}
function addBloom(s,n,events){const b=s.battle;if(!on55(s,'ganyu')||!(n>0)||s.phase!=='battle')return;b.bloom=Math.min(BLOOM_MAX,(b.bloom||0)+n);emit(events,'bloom',`서리꽃 ${b.bloom}`,{hero:'ganyu',amount:b.bloom});if(b.bloom>=BLOOM_MAX)bloomBurst(s,events);}
// 서리꽃 폭발: 모든 적에게 방어력 기반 300%. 각청은 체력이 가장 높은 적에게 80% 추가. 터진 뒤 늘 0(§11 주의할 조합).
function bloomBurst(s,events,o={}){const b=s.battle;b.bloom=0;if(!livingEnemies(s).length)return;const h=s.heroes.ganyu,pct=(o.pct||BLOOM_PCT);
 emit(events,'bloomBurst',`서리꽃 폭발${o.echo?' · 한 번 더':''}`,{hero:'ganyu'});
 for(const e of [...livingEnemies(s)])damageEnemy(s,e,pct*PT,'ganyu',events,0,{stat:'def',aoe:true,kind:'bloom',inc:levelInc(h)+(b.burstInc||0)/100});
 const top=[...livingEnemies(s)].sort((x,y)=>y.hp-x.hp)[0];if(top&&!o.echo){emit(events,'assist','각청 · 옥형의 결단',{hero:'ganyu'});damageEnemy(s,top,KEQING_HIT*pp(s,'ganyu')*PT,'ganyu',events,0,{stat:'def',kind:'partner',inc:levelInc(h)});}
 if(b.burstEcho&&!o.echo&&livingEnemies(s).length){const pct2=b.burstEcho;b.burstEcho=0;bloomBurst(s,events,{echo:true,pct:BLOOM_PCT*pct2/100});}}
// 반격: 감우가 공격을 받을 때마다 그 적에게 방어력 기반 30% + 서리꽃 1당 10%p.
function counterHit(s,e,events){const b=s.battle;if(!e||e.hp<=0||!on55(s,'ganyu'))return;const h=s.heroes.ganyu;
 let inc=levelInc(h)+((b.counterInc||0)+((b.persist||[]).some(p=>p.watch==='ganyuCounter')?30:0)+(gfx(s,'ganyu').counterPct||0))/100+KEQING_COUNTER*pp(s,'ganyu');
 let pct=COUNTER_PCT+COUNTER_PER_BLOOM*(b.bloom||0);if(b.counterDouble){pct*=2;b.counterDouble=false;}
 emit(events,'counter','감우 · 반격',{hero:'ganyu',enemy:e.id});damageEnemy(s,e,pct*PT,'ganyu',events,0,{stat:'def',kind:'counter',inc});}
// 균열: 콜레이가 위축 상태인 적에게 걸면 1 추가(겹쳐 걸기). 엠버: 콜레이 균열 → 이번 턴 아군 치명 확률 +8% (턴당 1회).
function crackOn(s,e,n,owner,events){if(!e||e.hp<=0||!(n>0))return;const b=s.battle;if(owner==='collei'&&(e.wither||0)>0)n++;addCrack(e,n,events);
 if(owner==='collei'&&b&&on55(s,'collei')&&!b.amberCr){b.amberCr=true;emit(events,'partnerBuff',`엠버 · 이번 턴 아군 치명 확률 +${Math.round(AMBER_CR*pp(s,'collei')*100)}%`,{hero:'collei'});}}
function witherOn(e,n,events,cut=0){if(!e||e.hp<=0)return;e.wither=Math.max(e.wither||0,n);if(cut)e.witherCut=Math.max(e.witherCut||0,cut);emit(events,'wither',`${e.name} · 위축 ${e.wither}턴`,{enemy:e.id,amount:e.wither});}
export function crackRate(s){return CRACK_PER_STACK+(s?.battle&&s.party.includes('collei')&&!s.heroes.collei?.retired?AMBER_CRACK*pp(s,'collei'):0);}
// 「쿠일레인 안바르」가 회수될 때: 장비(덤불숲 사냥 활) 균열, 특화 갈래 「가시 화살」.
// 「골라서 가져오기」 후보: 회복 카드만(별 점치기 변형) · 맨 위 N장(특화) · 순서 정하기 단계.
export function pickDrawChoices(s){const b=s.battle,p=b?.pickDraw;if(!p)return [];if(p.stage==='order')return b.draw.filter(c=>p.cards.includes(c.uid));let list=p.top?b.draw.slice(-p.top).reverse():[...b.draw];if(p.filter==='heal')list=list.filter(c=>isHealCard(shardInfo(s,c)));return list;}
function boomerangRecall(s,c,target,events){if(c.key!=='co_boomerang'||s.phase!=='battle')return;const info=cardInfo(s,c),e=target?.hp>0?target:lastTarget(s);
 const bc=gfx(s,'collei').boomerangCrack;if(bc&&e){emit(events,'gear','장비 · 부메랑 균열',{hero:'collei',enemy:e.id});crackOn(s,e,bc,'collei',events);}
 if(info?.recallThorn)createCard(s,'collei','co_thorn',events);}
function addSolar(s,n,events){const b=s.battle;if(!active(s).includes('durin'))return;const before=b.solar||0;b.solar=Math.min(SOLAR_MAX,before+n);if(b.solar!==before)emit(events,b.solar>=SOLAR_MAX&&before<SOLAR_MAX?'solar':'solarStack',b.solar>=SOLAR_MAX?'알베도 · 태양화 5 — 두린 치명 피해 +20%, 협공 상한 +1':`알베도 · 태양화 ${b.solar}`,{hero:'durin',amount:b.solar});}
function durinAssist(s,c,events){const b=s.battle;if(c.owner==='durin'||b.forecast||!active(s).includes('durin')||s.heroes.durin.breakdown||!livingEnemies(s).length)return;
 if((b.assists||0)>=3+(b.assistCap||0)+((b.solar||0)>=SOLAR_MAX?1:0)||random(s)>=.5+(b.assistChance||0))return;b.assists=(b.assists||0)+1;emit(events,'assist','두린 · 협공',{hero:'durin'});
 for(const e of [...livingEnemies(s)])damageEnemy(s,e,25*PT,'durin',events,0,{inc:levelInc(s.heroes.durin),kind:'assist',aoe:true});
 addSolar(s,1,events);}
function switchMode(s,events,{free=false}={}){const b=s.battle;b.kmode=(b.kmode||'chase')==='chase'?'crush':'chase';const first=!b.modeSwitched;b.modeSwitched=true;if(!free)b.modeLeft=Math.max(0,(b.modeLeft??1)-1);
 emit(events,'mode',`키니치 · 「${b.kmode==='chase'?'추적':'분쇄'}」 모드`,{hero:'kinich',mode:b.kmode,first,partner:b.kmode==='chase'?'mualani':'kachina'});createCard(s,'kinich','k_ajaw',events);}
function shardInfo(s,c){const v=cardInfo(s,c);return v?.actual||v;}
// ---- v0.37 사이노 「심판」 명암 (로스바이세 명멸검 구조) ----
export const VERDICT_KEYS=['c_judgment','c_sin','c_dark','c_rite'];
export const VERDICT_MAX=20,VERDICT_PCT=80;
// 심판의 분기에 따라 죄·명계가 저절로 발동하는 조건: [죄, 명계, 턴당 횟수]
export const VERDICT_RULES={base:['cynoCard','allyCards',2],swift:['cynoCard','allyCards',3],cycle:['abilityDiscard','abilityDraw',2],aegis:['cynoHit','cynoShield',1],unbound:['apGain','costCard',2]};
const VERDICT_TEXT={cynoCard:'사이노 카드를 쓸 때마다',allyCards:'동료 카드를 2장 쓸 때마다',abilityDiscard:'능력으로 카드를 버릴 때마다',abilityDraw:'능력으로 카드를 뽑을 때마다',cynoHit:'사이노가 피격될 때',cynoShield:'사이노가 보호막을 얻을 때',apGain:'능력으로 행동력을 얻을 때마다',costCard:'비용 1 이상 카드를 쓸 때마다'};
function verdictForm(s){const br=s.heroes.cyno?.upgrades?.c_judgment,spec=br?V2_BRANCHES.c_judgment?.[br]:null;return {rule:VERDICT_RULES[spec?.verdictRule||'base'],pct:spec?.verdictPct||VERDICT_PCT};}
function verdictLive(s){const h=s.heroes.cyno;return s.phase==='battle'&&!!s.battle&&active(s).includes('cyno')&&!h.retired&&!h.breakdown;}
const verdictZones=b=>['hand','draw','discard','exhaust'];
function takeVerdict(b,keys){const out=[];for(const z of verdictZones(b))b[z]=b[z].filter(c=>{if(keys.includes(c.key)){out.push(c);return false;}return true;});return out;}
// 턴 시작(전투 시작 포함): 죄·명계가 손에 없으면 「심판」을 손으로 가져와 죄(맨 왼쪽)·명계(맨 오른쪽)·의식으로 나눈다. 턴당 1회.
function splitVerdict(s,events){const b=s.battle;if(!verdictLive(s)||b.splitTurn===b.turn)return;if(b.hand.some(c=>c.key==='c_sin'||c.key==='c_dark'))return;
 const owned=[...b.hand,...b.draw,...b.discard].some(c=>c.key==='c_judgment')||b.verdictWhole;if(!owned)return;
 b.splitTurn=b.turn;const whole=takeVerdict(b,['c_judgment'])[0]||b.verdictWhole;const strays=takeVerdict(b,['c_sin','c_dark','c_rite']);const keep=strays.find(c=>c.key==='c_rite');
 b.verdictWhole={owner:'cyno',key:'c_judgment',uid:whole.uid};b.genSeq=(b.genSeq||0)+1;const n=b.genSeq,mk=key=>({owner:'cyno',key,uid:`verdict-${key}-${b.turn}-${n}`,gen:true});
 const sin=mk('c_sin'),dark=mk('c_dark'),rite=keep||mk('c_rite');rite.verdict=Math.min(VERDICT_MAX,Math.max(rite.verdict||1,1+(b.verdictStart||0)+(b.combineGrow||0))+(b.verdictCarry||0));b.verdictCarry=0;delete rite.retained;
 b.hand.unshift(sin);b.hand.push(rite,dark);
 emit(events,'split','심판 · 죄와 명계, 의식으로 나뉩니다.',{hero:'cyno',uids:[sin.uid,dark.uid,rite.uid]});for(const c of [sin,dark,rite])emit(events,'createCard',`${CARDS[c.key].name} 생성`,{hero:'cyno',uid:c.uid});}
function riteCard(s){return s.battle?.hand.find(c=>c.key==='c_rite');}
function addVerdict(s,n,events){const b=s.battle;if(!b)return;let r=riteCard(s);if(!r){r=createCard(s,'cyno','c_rite',events,{force:true});if(!r){b.verdictCarry=(b.verdictCarry||0)+n;return;}r.verdict=0;}
 const before=r.verdict||0;r.verdict=Math.min(VERDICT_MAX,before+n);if(r.verdict>before)b.verdictUpTurn=b.turn;if(r.verdict>before)emit(events,'verdict',`의식 · 판정 ${r.verdict}`,{hero:'cyno',uid:r.uid,amount:r.verdict});}
// 손에 있는 죄·명계가 조건에 맞으면 저절로 발동한다(무작위 적 피해, 판정 +1).
function verdictHook(s,kind,events){if(!verdictLive(s)||b0(s).verdictBusy)return;const b=s.battle,{rule}=verdictForm(s);
 for(const [i,key] of [[0,'c_sin'],[1,'c_dark']]){if(rule[i]!==kind)continue;const c=b.hand.find(x=>x.key===key);if(!c)continue;b.verdictProcs??={};if((b.verdictProcs[key]||0)>=rule[2])continue;if(!livingEnemies(s).length)return;
  b.verdictProcs[key]=(b.verdictProcs[key]||0)+1;const info=cardInfo(s,c),h=s.heroes.cyno;b.verdictBusy=true;
  try{emit(events,'verdictProc',`${CARDS[key].name} · 발동`,{hero:'cyno',uid:c.uid,part:key==='c_sin'?'sin':'dark'});runOps(s,{c,info,owner:'cyno',h,target:null,rate:info.injuryRate||1,mark:events.length,followUp:true,apSpent:0},info.ops,events);}finally{b.verdictBusy=false;}if(s.phase!=='battle')return;}}
const b0=s=>s.battle||{};
// 손에 죄·명계와 사용 불가 카드만 남으면 전부 「심판」 하나로 합친다. 의식의 판정 1당 이번 턴 심판 피해 +80%.
function tryCombine(s,events){const b=s.battle;if(!verdictLive(s)||b.chooseDiscard||b.pickDraw)return;
 const parts=b.hand.filter(c=>c.key==='c_sin'||c.key==='c_dark');if(!parts.length)return;
 if(!b.hand.every(c=>VERDICT_KEYS.includes(c.key)||(cardInfo(s,c)?.keywords||[]).includes('unplayable')&&!cardInfo(s,c)?.breakdown))return;
 const rite=riteCard(s),stacks=rite?.verdict||0;takeVerdict(b,['c_sin','c_dark','c_rite']);
 const whole={owner:'cyno',key:'c_judgment',uid:b.verdictWhole?.uid||`cyno-c_judgment-${b.turn}`,verdictBonus:VERDICT_PCT*stacks,bonusTurn:b.turn,verdictStacks:stacks};delete b.verdictWhole;
 if((b.persist||[]).some(p=>p.watch==='combineGrow'))b.combineGrow=(b.combineGrow||0)+2;b.combined=(b.combined||0)+1;b.hand.push(whole);
 emit(events,'combine',`명암 결합 · 심판 (판정 ${stacks}, 피해 +${VERDICT_PCT*stacks}%)`,{hero:'cyno',uid:whole.uid,stacks});}
function fixedDamage(s,e,n,owner,events){if(!e||e.hp<=0||n<=0)return;e.hp=Math.max(0,e.hp-n);if(HEROES[owner]&&s.battle&&!s.battle.forecast)runStat(s,owner).dmg+=n;emit(events,'damage',`${e.name}에게 고정 피해 ${n}`,{hero:owner,enemy:e.id,amount:n,crit:false,fixed:true});if(e.hp===0)emit(events,'kill',`${e.name} 제압`,{enemy:e.id});plans(s);}
export {VERDICT_TEXT};
function startDiscard(s,ctx,o,events){const b=s.battle,eligible=b.hand.filter(c=>o.filter!=='nonShard'||!shardInfo(s,c)?.shard),n=Math.min(o.n||1,eligible.length);
 b.discardCtx={owner:ctx.owner,filter:o.filter||null,optional:!!o.optional,allyAp:o.allyAp||0,toTop:!!o.toTop,toBottom:!!o.toBottom,returnShards:!!o.returnShards,thenDrawEqual:!!o.thenDrawEqual,drawAlways:!!o.drawAlways,createEqual:o.createEqual||null,createTimes:o.createTimes||1,extraDraw:o.extraDraw||0,apAt:o.apAt||0,then:o.then||null,count:0};
 b.chooseDiscard=n;if(!n)finishDiscard(s,events);}
function finishDiscard(s,events){const b=s.battle,d=b.discardCtx;b.chooseDiscard=0;delete b.discardCtx;if(!d)return;
 if(d.count>0&&d.owner==='lyney')lynetteStrike(s,events);
 if(d.thenDrawEqual&&(d.count>0||d.drawAlways))drawN(s,d.count+d.extraDraw,events,d.owner);if(d.createEqual&&d.count>0)for(let i=0;i<d.count*d.createTimes;i++)createCard(s,CARDS[d.createEqual].owner,d.createEqual,events);if(d.apAt&&d.count>=d.apAt)gainAp(s,d.owner,1,events);
 if(d.then)runOps(s,{c:{owner:d.owner,key:'',uid:'after-discard'},info:{},owner:d.owner,h:s.heroes[d.owner],target:null,rate:1,mark:events.length,apSpent:0},d.then,events);
 tryCombine(s,events);}
function opCond(s,ctx,cond){const b=s.battle;if(cond==='frostInHand2')return b.hand.filter(c=>c.key==='l_frost').length>=2;if(cond==='frostInHand1')return b.hand.some(c=>c.key==='l_frost');if(cond==='track5')return (b.tracks||0)>=5;if(cond==='aimTarget')return !!ctx.target?.aim;if(cond==='starFired')return !!b.starFired;if(cond==='guarding')return guarding(s);if(cond==='targetWither')return (ctx.target?.wither||0)>0;return false;}
function runOps(s,ctx,ops,events){
 const b=s.battle,{c,info,h}=ctx,key=info?.effectiveKey||c?.key;
 for(const o of ops||[]){
  if(s.phase!=='battle')return;
  switch(o.op){
   case 'dmg':{
    const tracks=b.tracks||0;let pct=(info?.verdictPct&&['sin','dark'].includes(info.verdictPart)?info.verdictPct:o.pct)||0,used=0;
    if(o.retainPct&&c.retained)pct+=o.retainPct;if(o.perRetain)pct+=o.perRetain*Math.min(o.perMax||9,c.retained||0);
    if(o.perUse)pct+=o.perUse*Math.min(o.perMax||9,b.useCount?.[key]||0);
    if(o.perGraveAttack)pct+=o.perGraveAttack*Math.min(o.perMax||9,b.discard.filter(x=>x.owner===ctx.owner&&x.uid!==c.uid&&CARDS[x.key]?.type==='attack').length);
    if(o.perHand)pct+=o.perHand*b.hand.length;if(o.perFrost)pct+=o.perFrost*b.hand.filter(x=>x.key==='l_frost').length;if(o.perDrawn)pct+=o.perDrawn*(b.drawnThisTurn||0);
    if(o.chainGrow){b.chainGrow??={};pct+=o.chainGrow*Math.min(o.perMax||9,b.chainGrow[c.uid]||0);b.chainGrow[c.uid]=(b.chainGrow[c.uid]||0)+1;}
    if(o.perTrack){pct+=o.perTrack*tracks;used=o.trackUse==='half'?Math.ceil(tracks/2):o.trackUse==='none'?0:tracks;}
    if(o.perTrackBonus)pct+=o.perTrackBonus*tracks;
    if(o.judgment)pct+=o.perAp*(ctx.apSpent||0)+o.perShard*(c.shards||0)+(c.coef||0);
    if(o.verdictWhole&&c.bonusTurn===b.turn)pct+=c.verdictBonus||0;
    let hits=o.hits||1;
    if(o.multi){hits+=(b.bonusHits||0)+(b.multiPlus||0);b.bonusHits=0;if(ctx.owner==='kinich'&&kinichMode(b,'chase')&&(b.mualaniUsed||0)<2){hits++;b.mualaniUsed=(b.mualaniUsed||0)+1;}}
    if(key==='k_fist'&&tracks>=5&&pot(s,'kinich','n4'))hits=Math.max(hits,2); // 잠재력 4번
    const opts={inc:ctx.followUp?levelInc(h):dmgInc(s,ctx.owner,info),card:info,cardRef:c,aoe:!!o.aoe,multi:!!o.multi||hits>1,followUp:!!ctx.followUp,fromDiscard:!!ctx.discarded};let landed=0;
    const blooms=b.bloom||0,hitsLast=b.ganyuHitsLast||0,thornCrack=o.thorn&&b.thornCrack?b.thornCrack:o.crack; // v0.55
    if(o.perBloom)pct+=o.perBloom*blooms;if(o.ifHit&&hitsLast>0)pct+=o.ifHit;if(o.perHitTaken)pct+=Math.min(o.perHitMax||999,o.perHitTaken*hitsLast);if(o.thorn&&b.thornBoost)opts.inc+=b.thornBoost/100;
    if(o.ifShield&&(s.shield||0)>0)opts.inc+=o.ifShield/100;
    if(o.basis==='def')opts.stat='def';
    if(o.basis==='shield'){const sh=s.shield||0;opts.base=sh;s.shield=Math.round(sh*(o.keepShield||0));if(key==='i_riposte'&&pot(s,'illuga','n4')&&sh>s.shield)gainShield(s,'illuga',(sh-s.shield)*.3,events,'빛의 응수 · 환급');}
    else if(h.buffs?.atkBonus)opts.atkAdd=h.buffs.atkBonus;
    if(ctx.owner==='kinich'&&kinichMode(b,'crush')){opts.defMul=Math.max(0,1-.3*pp(s,'kinich'));opts.wardMul=2;}
    if(o.pierceWard)opts.pierceWard=true;if(o.verdictWhole)opts.verdict=true;
    for(let i=0;i<hits&&s.phase==='battle';i++){
     const live=livingEnemies(s);if(!live.length)break;
     const targets=o.aoe?[...live]:o.random?[o.preferAim&&live.find(e=>e.aim)||choose(s,live)]:[ctx.target&&ctx.target.hp>0?ctx.target:lastTarget(s)].filter(Boolean);
     for(const e of targets){const x={...opts};let p=pct;if(o.ifCrack&&e.crack>0)x.inc+=o.ifCrack/100;if(o.perCrack)p+=o.perCrack*Math.min(CRACK_MAX,e.crack||0);if(o.ifWither&&e.wither>0)p+=o.ifWither;if(o.witherCrit&&e.wither>0)x.sure=true;if(o.ifAim&&e.aim)p+=o.ifAim;if(o.crackMaxDouble&&(e.crack||0)>=CRACK_MAX)p*=2;if(ctx.owner==='cyno'&&e.aim)x.crBonus=.3*pp(s,'cyno');
      damageEnemy(s,e,p*(ctx.rate||1)*PT,ctx.owner,events,0,x);landed++;if(thornCrack&&e.hp>0)crackOn(s,e,thornCrack,ctx.owner,events);b.lastTarget=e.id;
      if(o.useCrack)e.crack=0;if(o.extendWither&&e.hp>0&&e.wither>0)e.wither+=o.extendWither;
      if(o.moveCrack&&e.hp===0&&(e.crack||0)>0){const other=[...livingEnemies(s)].sort((x2,y2)=>y2.hp-x2.hp)[0];if(other){emit(events,'crackMove',`균열 ${e.crack} · ${other.name}에게 옮김`,{enemy:other.id,hero:ctx.owner});addCrack(other,e.crack,events);}}}
     if(o.multi&&ctx.owner==='kinich')addTracks(s,o.trackPer||1,events);
    }
    if(landed>=2&&info?.type==='attack'&&!ctx.followUp&&!ctx.multiDone&&(heroStats(ctx.owner,s).sets?.D||0)>=4){ctx.multiDone=true;(b.multiStacks??={})[ctx.owner]=Math.min(ART_RULES.set4.D.multiMax,(b.multiStacks[ctx.owner]||0)+1);}
    if(used)addTracks(s,-used,events);
    ctx.hitCount=landed;
    if(o.useBloom&&s.phase==='battle'){b.bloom=0;if(o.bloomBurst&&blooms>=o.bloomBurst)bloomBurst(s,events);if(key==='g_bloom'&&pot(s,'ganyu','n4'))b.bloom=1;emit(events,'bloom',`서리꽃 ${b.bloom}`,{hero:'ganyu',amount:b.bloom});}
    if(o.verdictWhole&&b.verdictEcho&&s.phase==='battle'){const e=ctx.target?.hp>0?ctx.target:lastTarget(s);if(e)fixedDamage(s,e,b.verdictEcho,'cyno',events);b.verdictEcho=0;}
    if(o.judgment&&o.refund)gainAp(s,ctx.owner,o.refund,events);
    break;}
   case 'shield':{
    let pct=o.pct+(o.retainPct&&c.retained?o.retainPct:0)+(o.perHand?o.perHand*b.hand.length:0);pct*=(ctx.rate||1)*(1+levelInc(h)+(h.buffs.awaken?.3:0)+(info?.spark==='ember_bastion'?.5:0));
    if(o.scarPct&&active(s).some(id=>(s.heroes[id].scar||0)>0))pct*=1+o.scarPct/100;
    giveShield(s,ctx.owner,pct,events,'',o.basis,undefined,info);
    break;}
   case 'create':{
    if(o.battleCap){b.createCount??={};if((b.createCount[key]||0)>=o.battleCap)break;b.createCount[key]=(b.createCount[key]||0)+1;}
    const n=(o.n||1)+(key==='y_cane'&&o.card==='y_tophat'&&pot(s,'lyney','n4')?1:0); // 잠재력 4번
    for(let i=0;i<n;i++){const made=createCard(s,CARDS[o.card].owner,o.card,events,{force:o.force,retain:o.retain,to:o.to});if(made&&o.card==='y_tophat'&&active(s).includes('lyney')){const hs=gfx(s,'lyney').hatShield;if(hs)giveShield(s,'lyney',hs,events,'장비 · 보호막');b.hatsMade=(b.hatsMade||0)+1;if(b.hatsMade%3===0){b.tiana=Math.min(2,(b.tiana||0)+1);emit(events,'partnerBuff',`리넷 · 다음 아군 공격 카드 피해 +${Math.round(15*pp(s,'lyney')*b.tiana)}%`,{hero:'lyney'});}}}break;}
   case 'draw':{const drawn=drawN(s,(o.n||1)+(key==='y_trick'&&starterBonus(growthOf(s),'lyney',heroStats('lyney',s)).over?1:0),events,ctx.owner);
    if(o.bonusIfGenerated&&drawn.some(x=>x.gen||CARDS[x.key]?.generated))drawN(s,o.bonusIfGenerated,events,ctx.owner);
    if(o.starPerHeal){const k=drawn.filter(x=>isHealCard(shardInfo(s,x))).length;if(k)addStar(s,k*o.starPerHeal,events);}
    if(o.discardNonShard){let frost=0;for(const x of drawn)if(!shardInfo(s,x)?.shard){const at=b.hand.indexOf(x);if(at>=0){b.hand.splice(at,1);if(discardCard(s,x,events)==='frost')frost++;}}if(frost)frostBurst(s,frost,events);}
    break;}
   case 'discard':startDiscard(s,ctx,o,events);break;
   case 'discardHand':{
    const pick=b.hand.filter(x=>o.filter!=='nonShard'||!shardInfo(s,x)?.shard),n=pick.length;
    if(!o.keep&&n){b.hand=b.hand.filter(x=>!pick.includes(x));let frost=0;for(const x of pick)if(discardCard(s,x,events)==='frost')frost++;if(frost)frostBurst(s,frost,events);if(ctx.owner==='lyney')lynetteStrike(s,events);}
    if(o.perPct&&n)for(const e of [...livingEnemies(s)])damageEnemy(s,e,o.perPct*n*(ctx.rate||1)*PT,ctx.owner,events,0,{inc:dmgInc(s,ctx.owner,info)});
    if(o.thenDraw)drawN(s,o.thenDraw,events);break;}
   case 'shuffleHand':{let frost=0;const keep=[];for(const x of b.hand.splice(0)){if((shardInfo(s,x)?.keywords||[]).includes('unplayable')){if(discardCard(s,x,events)==='frost')frost++;}else keep.push(x);}
    if(frost)frostBurst(s,frost,events);for(const x of keep){delete x.retained;delete x.initiative;}b.draw=shuffle(s,[...b.draw,...keep]);drawN(s,keep.length,events);break;}
   case 'pickDraw':{if(!b.draw.length&&b.discard.length)b.draw=shuffle(s,b.discard.splice(0));if(b.draw.length&&b.hand.length<handLimit(s)){b.pickDraw={n:o.n||1,owner:ctx.owner,filter:o.filter||null,top:o.top||0,order:!!o.order,key};if(!pickDrawChoices(s).length)delete b.pickDraw;}break;}
   case 'ap':gainAp(s,ctx.owner,o.n,events);break;
   case 'apNext':b.apNext=(b.apNext||0)+o.n+(o.retainN&&c.retained?o.retainN:0);emit(events,'resource',`다음 턴 행동력 ${b.apNext>0?'+':''}${b.apNext}`,{hero:ctx.owner});if(key==='j_reserve'&&c.retained&&pot(s,'jahoda','n4'))drawN(s,1,events,'jahoda');break;
   case 'drawNext':b.drawNext=(b.drawNext||0)+o.n;break;
   case 'buffNext':h.buffs.nextPct=(h.buffs.nextPct||0)+o.pct+(o.retainPct&&c.retained?o.retainPct:0);break;
   case 'frostBoost':b.frostBoost=(b.frostBoost||0)+o.pct;break;
   case 'ifKill':runOps(s,ctx,events.slice(ctx.mark).some(x=>x.type==='kill')?o.ops:o.else,events);break;
   case 'if':if(opCond(s,ctx,o.cond))runOps(s,ctx,o.ops,events);break;
   case 'shatter':{const fr=b.hand.filter(x=>x.key==='l_frost');if(!fr.length)break;b.hand=b.hand.filter(x=>x.key!=='l_frost');for(const x of fr){delete x.retained;frostOut(b,x);b.discard.push(x);emit(events,'discard','서리 파편 버림',{uid:x.uid,hero:x.owner});}b.discardedThisTurn=(b.discardedThisTurn||0)+fr.length;frostBurst(s,fr.length,events,{pct:o.pct,aoe:o.aoe});if(o.drawEach)drawN(s,fr.length,events);if(key==='l_breach'&&fr.length>=3&&pot(s,'lohen','n4')&&s.phase==='battle')drawN(s,1,events,'lohen');break;}
   case 'frostSpend':{const fr=b.hand.filter(x=>x.key==='l_frost').slice(0,o.n||1);if(!fr.length)break;b.hand=b.hand.filter(x=>!fr.includes(x));let n=0;for(const x of fr)if(discardCard(s,x,events)==='frost')n++;frostBurst(s,n,events);for(let i=0;i<(o.each?fr.length:1)&&s.phase==='battle';i++)runOps(s,ctx,o.ops,events);break;}
   case 'hunt':{const keys=o.both||b.bothModes?['k_shot','k_cannon']:[(b.kmode||'chase')==='chase'?'k_shot':'k_cannon'];for(let i=0;i<(o.n||1);i++)for(const k of keys)createCard(s,'kinich',k,events,{to:o.to});break;}
   case 'javelin':{const n=Math.min(o.max,b.discardedThisTurn||0);let made=0;for(let i=0;i<n;i++)if(createCard(s,'lohen','l_frost',events))made++;if(o.drawHalf)drawN(s,Math.floor(n/2),events);break;}
   case 'costNext':b.costNext=(b.costNext||0)+(o.count||1);break;
   case 'assistBoost':b.assistChance=(b.assistChance||0)+(o.chance||0);b.assistCap=(b.assistCap||0)+(o.cap||0);break;
   case 'bigNext':b.bigNext=o.pct;break;
   case 'persist':{if(!(b.persist??=[]).some(p=>p.owner===ctx.owner&&p.key===key))b.persist.push({owner:ctx.owner,key,name:CARDS[key]?.name||'',ops:o.ops||null,lock:o.lock||null,watch:o.watch||null,when:o.when||null});const at=b.discard.indexOf(c);if(at>=0){b.discard.splice(at,1);b.exhaust.push(c);}emit(events,'persist',`${CARDS[key]?.name||'카드'} · 지속 효과`,{hero:ctx.owner});break;}
   case 'reflect':h.buffs.reflect=Math.max(h.buffs.reflect||0,Math.round(o.pct*(ctx.rate||1)*PT*100)/100);h.buffs.reflectBy=ctx.owner;if(o.aoe)h.buffs.reflectAoe=true;if(o.ap)h.buffs.reflectAp=o.ap;if(ctx.owner==='illuga')b.flinsEdge=true;emit(events,'reflectReady',`${HEROES[ctx.owner].name} · 되비춤 준비`,{hero:ctx.owner});break;
   case 'cover':{if(o.shieldPct)giveShield(s,ctx.owner,o.shieldPct*(ctx.rate||1),events);for(const id of o.all?active(s):[ctx.ally].filter(x=>s.party.includes(x))){const t=s.heroes[id];t.buffs.cover=o.stress;if(o.buff)t.buffs.nextPct=(t.buffs.nextPct||0)+o.buff;emit(events,'cover',`${HEROES[id].name}에게 길잡이 불빛`,{hero:id});}break;}
   case 'heal':{ // v0.55 §2-1: 방어력 기반 회복. scar = self(쓴 전투원) · most(상흔이 가장 많은 동료) · all(파티 전원)
    const perHit=(o.perHit||0)*(key==='ct_rain'&&pot(s,'citlali','n4')?2:1);
    const pct=(o.pct||0)+perHit*(ctx.hitCount||0)+(o.perAp||0)*Math.max(0,(b.spent||0)-(ctx.apSpent||0));
    healDef(s,ctx.owner,pct,events,{rate:ctx.rate,card:info,scar:o.scarAll?'all':o.scar||null,over:o.over||(o.overShield?1:0)});break;}
   case 'star':addStar(s,o.n||1,events);break;
   case 'calm':{const n=(o.n||0)+(o.retainN&&c.retained?o.retainN:0),ids=o.top?active(s).slice().sort((x,y)=>s.heroes[y].stress-s.heroes[x].stress).slice(0,o.top):[ctx.ally].filter(id=>active(s).includes(id));
    for(const id of ids){const t=s.heroes[id],before=t.stress;t.stress=Math.max(0,t.stress-n);if(before>t.stress)emit(events,'calm',`${HEROES[id].name} · 정신부담 -${before-t.stress}`,{hero:id,amount:before-t.stress});}break;}
   case 'endHeal':(b.endHeals??=[]).push({owner:ctx.owner,key,upgraded:!!info?.upgraded,pct:(o.pct||0)+(o.retainPct&&c.retained?o.retainPct:0),scar:o.scar||null,rate:ctx.rate||1});emit(events,'endHealReady',`${CARDS[key]?.name||'카드'} · 턴 종료 시 회복`,{hero:ctx.owner});break;
   case 'healBoost':b.healBoost=(b.healBoost||0)+(o.pct||0);if(o.shield)b.shieldBoost=(b.shieldBoost||0)+o.shield;emit(events,'partnerBuff',`이번 턴 회복량 +${b.healBoost}%${o.shield?` · 보호막 +${b.shieldBoost}%`:''}`,{hero:ctx.owner});break;
   case 'starAp':b.starAp=Math.max(b.starAp||1,o.n||2);break;
   case 'rainEcho':b.rainEcho={pct:o.pct,uid:c.uid};break;
   case 'guardAlly':{const ids=o.all||o.others?active(s):[ctx.ally];b.guard??={};for(const id of ids){if(!id||id==='ganyu'||!active(s).includes(id))continue;b.guard[id]=Math.max(b.guard[id]||0,o.turns||1);emit(events,'guard',`감우 · ${HEROES[id].name} 대신 맞기`,{hero:'ganyu',ally:id});}plans(s);break;}
   case 'bloom':addBloom(s,o.n||1,events);break;
   case 'counterUp':b.counterInc=(b.counterInc||0)+(o.pct||0);emit(events,'partnerBuff',`이번 적 턴 반격 피해 +${b.counterInc}%`,{hero:'ganyu'});break;
   case 'burstUp':b.burstInc=(b.burstInc||0)+(o.pct||0);break;
   case 'burstEcho':b.burstEcho=Math.max(b.burstEcho||0,o.pct||50);break;
   case 'snowVeil':b.snowVeil={n:Math.max(b.snowVeil?.n||0,o.n||1),double:!!o.double||!!b.snowVeil?.double};break;
   case 'nextShield':b.nextShield=(b.nextShield||0)+(o.pct||0)*(ctx.rate||1);break;
   case 'ganyuCut':b.ganyuCut=Math.max(b.ganyuCut||0,o.pct||0);break;
   case 'crack':{const n=(o.n||1)+(o.retainN&&c.retained?o.retainN:0)+(o.mark&&key==='co_mark'&&pot(s,'collei','n4')?1:0),live=livingEnemies(s),top=()=>[...live].sort((x,y)=>y.hp-x.hp)[0];
    const targets=o.all?[...live]:o.pick==='highest'?[top()]:o.pick==='random2'?shuffle(s,[...live]).slice(0,2):o.pick==='wither'?[live.find(e=>e.wither>0)||top()]:[ctx.target];
    for(const e of targets.filter(Boolean))crackOn(s,e,n,ctx.owner,events);break;}
   case 'wither':{for(const e of (o.all?[...livingEnemies(s)]:[ctx.target]).filter(Boolean))witherOn(e,o.n||1,events,o.cut||0);plans(s);break;}
   case 'thornUp':if(o.pct)b.thornBoost=(b.thornBoost||0)+o.pct;if(o.crack)b.thornCrack=Math.max(b.thornCrack||0,o.crack);break;
   case 'stressImmune':b.stressImmune=true;break;
   case 'track':addTracks(s,o.n,events);break;
   case 'modeExtra':b.modeLeft=(b.modeLeft??1)+(o.n||1);break;
   case 'autoSwitch':if(active(s).includes('kinich'))switchMode(s,events,{free:true});break;
   case 'bonusHits':b.bonusHits=(b.bonusHits||0)+o.n+(o.retainN&&c.retained?o.retainN:0);break;
   case 'multiPlus':b.multiPlus=(b.multiPlus||0)+o.n;break;
   case 'crushNext':b.crushNext=o.pct;break;
   case 'bothModes':b.bothModes=true;break;
   case 'turnDmg':b.kinichTurnDmg=(b.kinichTurnDmg||0)+o.pct;break;
   case 'hatProc':b.hatProc=o.pct;break;
   case 'hatUsed':if(b.hatProc&&livingEnemies(s).length)damageEnemy(s,choose(s,livingEnemies(s)),b.hatProc*PT,'lyney',events,0,{inc:levelInc(s.heroes.lyney)});break;
   case 'combineCoef':b.combineCoef=(b.combineCoef||0)+o.pct;break;
   case 'verdict':addVerdict(s,o.n||1,events);break;
   case 'verdictCarry':b.verdictCarry=(b.verdictCarry||0)+(o.n||1);break;
   case 'verdictStart':b.verdictStart=Math.max(b.verdictStart||0,o.n||1);break;
   case 'combinePlus':if(o.first){if(!b.combined)b.combineFirstPlus=Math.max(b.combineFirstPlus||0,o.n);}else b.combinePlus=(b.combinePlus||0)+o.n;break;
   case 'aim':if(ctx.target&&ctx.target.hp>0){ctx.target.aim=true;emit(events,'aim',`${ctx.target.name} · 조준점`,{enemy:ctx.target.id,hero:'cyno'});}break;
   case 'recoverShard':{const at=b.discard.findIndex(x=>x.owner==='cyno'&&CARDS[x.key]?.shard);if(at>=0&&b.hand.length<handLimit(s)){const [x]=b.discard.splice(at,1);b.hand.push(x);emit(events,'draw','무덤의 편린을 되찾았습니다.',{uid:x.uid,hero:'cyno'});}break;}
  }
 }
}
function cardInfoV2(s,c,h,key,blind){
 const base=CARDS[key],branch=h.upgrades[key]||null,spec=branch?V2_BRANCHES[key]?.[branch]:null,form={...base,...(spec||{})},b=s.battle,rate=effectRate(h,form.type),tracks=b?.tracks||0,arm=armOf(h,form.type),side=c.owner+(form.type==='attack'?':R':':L');
 let keywords=cardKeywords(form);if(c.keepRetain)keywords=cardKeywords({keywords:[...keywords.filter(k=>k!=='evaporate'),'retain']});
 let cost=form.xCost?(b?.ap||0):form.cost,discounted=false;const armTax=!form.xCost&&!keywords.includes('unplayable')&&(arm>=2||arm===1&&!b?.armTax?.[side]);if(armTax)cost+=1;
 if(form.type==='skill'&&!form.xCost&&(form.ops||[]).some(o=>o.op==='draw')&&gfx(s,c.owner).freeDraw)cost=0;
 if(form.costRule==='retained0'&&c.retained)cost=0;if(form.costRule==='apRestored0'&&b?.apRestored)cost=0;if(form.costRule==='track5'&&tracks>=5)cost=0;if(form.costRule==='track3'&&tracks>=3)cost=0;if(form.basic&&c.owner==='kinich'&&b?.basicFree)cost=0;
 const sparkId=h.sparks?.[key]||null,sparkInfo=sparkId?SPARK_EFFECTS[sparkId]:null;
 if(!form.xCost){if(c.initiative&&keywords.includes('initiative'))cost=Math.max(0,cost-1);if(sparkId==='ember_cost')cost=Math.max(0,cost-1);if(b?.costNext>0&&cost>0){cost--;discounted=true;}}
 const first=form.ops.find(o=>o.op==='dmg')||form.ops.find(o=>o.op==='shield'),st=heroStats(c.owner,s),dp=first?.op==='dmg'?((first.pct||0)+(first.perTrack||0)*tracks+(first.judgment?first.perAp*(b?.ap||0)+first.perShard*(c.shards||0)+(c.coef||0):0))*(first.hits||1):0;
 const amount=first?Math.round((first.op==='dmg'?dp*9/100:first.pct*7/200)*rate):1;
 const numbers=first?.op==='dmg'&&!first.basis?{damage:Math.round(dp*st.atk/100*rate),crit:st.cr,critDamage:Math.round(dp*st.atk/100*rate*st.cd)}:first?.op==='shield'?{shield:Math.round(first.pct*(first.basis==='atk'?st.atk:st.def)/100*rate),party:first.who==='party'}:null;
 let desc=(keywords.length?keywordLine(keywords)+'. ':'')+form.text;if(c.parts)desc+=` 지금 쓰면 피해 ${Math.round(dp)}% (편린 ${c.shards}${c.coef?`, 계수 +${c.coef}%`:''}).`;if(rate<1)desc+=` (팔 결손: 효과 ${Math.round(rate*100)}%)`;if(armTax)desc+=' (팔 부상: 비용 +1)';if(sparkInfo)desc+=' '+sparkInfo.desc;
 const actual={...form,name:base.name,title:spec?.title||null,amount,numbers,keywords,cost:c.epiphany&&!blind?0:cost,baseCost:cost,discounted,epiphany:!!c.epiphany&&!blind,desc,effects:{},exhaust:keywords.includes('exhaust'),upgraded:!!branch,branch,spark:sparkId,sparkName:sparkInfo?.name||null,effectiveKey:key,injuryRate:rate,blurred:isBlurred(s,c),armTax,v2:true};
 if(form.xCost)actual.displayCost='X';
 if(form.verdictPart){const vf=verdictForm(s),side=form.verdictPart;
  if(side==='sin'||side==='dark'){const i=side==='sin'?0:1;actual.verdictPct=vf.pct;actual.text=`무작위 적에게 피해 ${vf.pct}%, 의식의 판정 +1. ${VERDICT_TEXT[vf.rule[i]]} 이 효과가 저절로 발동한다(턴당 ${vf.rule[2]}회). 손패 맨 ${i?'오른쪽':'왼쪽'}에 놓인다.`;actual.desc=(keywords.length?keywordLine(keywords)+'. ':'')+actual.text+(b?` (이번 턴 ${b.verdictProcs?.[key]||0}/${vf.rule[2]})`:'');
   if(actual.numbers?.damage!=null){const r=vf.pct/(form.ops[0]?.pct||80);actual.numbers={...actual.numbers,damage:Math.round(actual.numbers.damage*r),critDamage:Math.round(actual.numbers.critDamage*r)};}}
  if(side==='rite'){const v=c.verdict||1;actual.displayCost='-';actual.verdict=v;actual.desc+=` 지금 판정 ${v}/${VERDICT_MAX} · 결합하면 심판 피해 +${VERDICT_PCT*v}%.`;}
  if(side==='whole'&&b){const bonus=c.bonusTurn===b.turn?c.verdictBonus||0:0;if(bonus){actual.desc+=` 이번 턴 판정 ${c.verdictStacks} · 피해 +${bonus}%.`;if(actual.numbers?.damage!=null){const r=(dp+bonus)/Math.max(1,dp);actual.numbers={...actual.numbers,damage:Math.round(actual.numbers.damage*r),critDamage:Math.round(actual.numbers.critDamage*r)};}}if(b.verdictEcho)actual.desc+=` 추가 고정 피해 ${b.verdictEcho}.`;}}
 return blind?{...actual,name:'실명',desc:'??',displayCost:'?',upgraded:false,blind:true,target:'none',type:'blind',actual}:actual;
}
function playV2(s,c,info,target,a,events){
 const b=s.battle,h=s.heroes[c.owner],key=info.effectiveKey;(b.useCount??={});(b.turnUses??={});
 if(info.discounted)b.costNext=Math.max(0,(b.costNext||0)-1);
 (b.armTax??={})[c.owner+(info.type==='attack'?':R':':L')]=true;
 if(c.owner==='cyno'&&info.type==='attack'&&!b.aimGiven&&target){target.aim=true;b.aimGiven=true;emit(events,'aim',`타이나리 · ${target.name}에게 조준점`,{enemy:target.id,hero:'cyno'});}
 const ctx={c,info,owner:c.owner,h,target,ally:a.target,rate:info.injuryRate||1,mark:events.length,apSpent:info.cost},tianaHeld=b.tiana||0;
 runOps(s,ctx,info.ops||[],events);
 if(c.recalledNow){delete c.recalledNow;boomerangRecall(s,c,target,events);} // v0.55 콜레이 부메랑
 if(b.rainEcho&&b.rainEcho.uid!==c.uid&&isHealCard(info)&&s.phase==='battle'){const pct=b.rainEcho.pct,live=livingEnemies(s);b.rainEcho=null;if(live.length){emit(events,'assist','흑요석 비 · 여운',{hero:'citlali'});damageEnemy(s,choose(s,live),pct*PT,'citlali',events,0,{inc:levelInc(s.heroes.citlali),card:info});}}
 b.lastCardOwner=c.owner;
 b.useCount[key]=(b.useCount[key]||0)+1;b.turnUses[key]=(b.turnUses[key]||0)+1;
 if(s.phase==='battle'){ // v0.48: 잠재력 4번 · 5-1번, 장비 발동
  if(key==='c_claw'&&pot(s,'cyno','n4'))addVerdict(s,1,events);
  if(key==='j_wind'&&!b.windBonus&&starterBonus(growthOf(s),'jahoda',heroStats('jahoda',s)).over){b.windBonus=true;gainAp(s,'jahoda',1,events);drawN(s,1,events,'jahoda');}
  if(key==='j_spring'){const sd=gfx(s,'jahoda').springDraw;if(sd)drawN(s,sd,events,'jahoda');}
  if(info.cost===0){const z=gfx(s,c.owner).zeroShield;if(z)giveShield(s,c.owner,z,events,'장비 · 보호막');}
 }
 if(info.type==='attack'){delete h.buffs.nextPct;delete h.buffs.awaken;delete h.buffs.flins;if(tianaHeld){b.tiana=(b.tiana||0)-tianaHeld;if(b.tiana<=0)delete b.tiana;}if(c.owner==='kinich'&&info.basic&&kinichMode(b,'crush'))b.melody=Math.min(4,(b.melody||0)+1);h.buffs.firstAttack=false;if(info.cost>=3)delete b.bigNext;if(c.owner==='kinich'&&info.mode==='crush')delete b.crushNext;if(s.phase==='battle')durinAssist(s,c,events);}
 if(info.type==='guard')delete h.buffs.awaken;
 if(s.phase!=='battle')return;
 if(info.spark==='ember_support')s.support=Math.min(6,s.support+1);if(info.spark==='ember_calm')h.stress=Math.max(0,h.stress-4);
 b.effectUsed??={};const gate='spark:'+c.owner;
 if(info.spark==='ember_draw'&&!b.effectUsed[gate+':draw']){b.effectUsed[gate+':draw']=true;drawN(s,1,events);}
 if(info.spark==='ember_mercy'&&!b.effectUsed[gate+':heal']){b.effectUsed[gate+':heal']=true;const n=Math.min(hpPts(s,3),s.maxHp-s.hp);s.hp+=n;h.scar=Math.max(0,(h.scar||0)-hpPts(s,3));emit(events,'cardHeal',`잔불의 온기 · 체력 +${n}`,{hero:c.owner,amount:n});}
 if(info.cost===0&&!b.zeroUsed){b.zeroUsed=true;if((b.persist||[]).some(p=>p.watch==='firstZero'))gainAp(s,'jahoda',1,events);}
 if(info.cost>=1&&!VERDICT_KEYS.includes(c.key))verdictHook(s,'costCard',events);
 if(c.owner==='cyno'&&!VERDICT_KEYS.includes(c.key))verdictHook(s,'cynoCard',events);
 if(c.owner!=='cyno'&&!info.breakdown){b.verdictAllies=(b.verdictAllies||0)+1;if(b.verdictAllies%2===0)verdictHook(s,'allyCards',events);}
 tryCombine(s,events);
}
// 조건에 맞는 카드 한 장을 뽑을 더미(없으면 버린 더미를 섞어)에서 손으로 가져온다.
function drawWhere(s,pred,events){const b=s.battle;if(b.hand.length>=handLimit(s))return null;if(!b.draw.some(pred)&&b.discard.some(pred)){b.draw=shuffle(s,[...b.draw,...b.discard.splice(0)]);emit(events,'shuffle','버린 카드를 다시 섞습니다.',{count:b.draw.length});}
 let at=-1;for(let i=b.draw.length-1;i>=0;i--)if(pred(b.draw[i])){at=i;break;}if(at<0)return null;const c=b.draw.splice(at,1)[0];bindBlind(s,c,true);b.hand.push(c);emit(events,'draw',`${HEROES[c.owner].name}의 카드를 뽑았습니다.`,{uid:c.uid,hero:c.owner});senseEffect(s,c,events);return c;}
function support(s,a,events){
 if(s.phase!=='battle')reject('전투 중에 지원을 요청할 수 있습니다.');const b=s.battle;let id=a.hero;
 if(!HEROES[id])id=Object.keys(HEROES).find(x=>HEROES[x].partner===a.hero);
 if(!s.party.includes(id))reject('편성된 동료의 파트너만 지원할 수 있습니다.');if(s.support<2)reject('지원 게이지가 부족합니다.');if(b.supportUsed)reject('파트너 지원은 턴마다 한 번 사용할 수 있습니다.');
 const e=livingEnemies(s).find(x=>x.id===a.target),partner=id==='kinich'?(b.kmode==='crush'?'kachina':'mualani'):HEROES[id].partner;if((['illuga','jahoda','cyno','citlali','ganyu','collei'].includes(id)||partner==='kachina')&&!e)reject('지원 공격의 대상을 선택하세요.');
 pushUndo(s);s.support-=2;b.supportUsed=true;if(s.tutorial?.active&&s.tutorial.step==='partner-use')s.tutorial.step='free';emit(events,'support',`${HEROES[id].partnerNames?.[partner]||HEROES[id].partnerName}의 지원`,{hero:id,partner});const cutin=`support-${partner}`;if(!s.collection.cutins.includes(cutin))s.collection.cutins.push(cutin);
 const k=ps(s,id); // v0.48 §4-4: 파트너 강화 Lv1·3 — 지원 스킬의 피해 · 보호막 · 치유
 if(id==='lohen'){const enemies=[...livingEnemies(s)];for(const x of enemies)damageEnemy(s,x,(enemies.length===1?24:16)*k,id,events,enemies.length===1?6:0);if(livingEnemies(s).length){drawN(s,1,events);b.frostBoost=(b.frostBoost||0)+30;}}
 if(id==='durin'){giveShield(s,id,ALBEDO_SHIELD*k,events,'알베도의 보호막','def',true);const mine=c=>c.owner==='durin'&&cardInfo(s,c)?.type==='attack',got=drawWhere(s,mine,events);if(got&&cardInfo(s,got).cost===0)drawWhere(s,mine,events);}
 if(id==='illuga'){damageEnemy(s,e,22.5*k,id,events); /* v0.54 후속: 일루가 공격력 75 → 65를 지원으로 메움 222 → 250% */s.heroes.illuga.buffs.flins=7;giveShield(s,id,100*k/(1+(FLINS_SHIELD-1)*pp(s,'illuga')),events,'플린스 · 보호막');}
 if(id==='jahoda'){damageEnemy(s,e,17*k,id,events);if(e.hp>0)addCrack(e,2,events);if(livingEnemies(s).length){drawN(s,2,events);b.neferFog=10*Math.min(5,b.hand.filter(c=>c.owner==='jahoda').length);if(b.neferFog)emit(events,'partnerBuff',`네페르 · 이번 턴 아군 공격 카드 피해 +${b.neferFog}%`,{hero:'jahoda'});}}
 if(partner==='mualani'){for(const x of [...livingEnemies(s)])damageEnemy(s,x,120*k*PT,id,events,0,{inc:levelInc(s.heroes[id])});addTracks(s,3,events);if(livingEnemies(s).length)createCard(s,'kinich','k_shot',events);}
 if(partner==='kachina'){if(e.ward||e.hitWard){e.ward=0;e.hitWard=0;e.stun=1;emit(events,'break',`${e.name}의 장막이 부서집니다.`,{enemy:e.id});}addCrack(e,2,events);b.basicFree=true;emit(events,'partnerBuff','카치나 · 이번 턴 기본 공격 카드 비용 0',{hero:'kinich'});}
 if(id==='lyney'){giveShield(s,id,150*k,events,'리넷의 엄호 · 보호막');startDiscard(s,{owner:id},{n:3,optional:true,thenDrawEqual:true,extraDraw:1,drawAlways:true},events);}
 if(id==='cyno'){e.aim=true;b.aimGiven=true;emit(events,'aim',`타이나리 · ${e.name}에게 조준점`,{enemy:e.id,hero:id});for(let i=0;i<2&&e.hp>0;i++)damageEnemy(s,e,80*k*PT,id,events,0,{inc:levelInc(s.heroes[id]),crBonus:.3});b.tighnariTurns=2;}
 // v0.55 올로룬 「영혼의 화살」 · 각청 「성검 낙뢰」 · 엠버 「바론 버니」
 if(id==='citlali'){damageEnemy(s,e,120*k*PT,id,events,0,{inc:levelInc(s.heroes[id])});if(s.phase==='battle'&&livingEnemies(s).length){const got=drawN(s,1,events,id);const cost=got.reduce((n,c)=>n+Math.max(0,cardInfo(s,c)?.cost||0),0);if(cost)healDef(s,id,70*k*cost,events,{label:'영혼의 화살'});}}
 if(id==='ganyu'){const after=b.lastCardOwner==='ganyu';damageEnemy(s,e,220*k*PT,id,events,0,{stat:'def',inc:levelInc(s.heroes[id])+(after?.3:0)});}
 if(id==='collei'){damageEnemy(s,e,200*k*PT,id,events,0,{inc:levelInc(s.heroes[id])});if(e.hp>0){witherOn(e,1,events);e.decoy=true;emit(events,'partnerBuff',`바론 버니 · ${e.name}의 다음 공격을 받아 낸다`,{hero:id,enemy:e.id});}}
 plans(s);checkVictory(s,events);
}
function ultimate(s,a,events){
 if(s.phase!=='battle')reject('전투 중에 필살기를 사용할 수 있습니다.');const id=a.hero,b=s.battle,h=s.heroes[id];
 if(id==='kinich'){ // 확정 기록: 키니치의 필살기 버튼 = 모드 전환 (게이지 0, 턴당 1회)
  if(!s.party.includes(id))reject('출전한 전투원을 선택하세요.');if(h.retired)reject('이탈한 전투원은 필살기를 사용할 수 없습니다.');if(h.breakdown)reject('붕괴 상태에서는 모드를 바꿀 수 없습니다.');if(b.chooseDiscard||b.pickDraw)reject('먼저 카드를 선택하세요.');if((b.modeLeft??1)<=0)reject('이번 턴에는 이미 모드를 바꿨습니다.');
  pushUndo(s);const first=!b.modeSwitched;switchMode(s,events);if(first&&!s.collection.cutins.includes('ultimate-kinich'))s.collection.cutins.push('ultimate-kinich');plans(s);return;
 }
 if(!HEROES[id]||!s.party.includes(id))reject('출전한 전투원을 선택하세요.');if(h.retired)reject('이탈한 전투원은 필살기를 사용할 수 없습니다.');if(h.breakdown)reject('붕괴 상태에서는 필살기를 사용할 수 없습니다.');if(b.chooseDiscard)reject('먼저 버릴 카드를 선택하세요.');if(b.ultimates?.[id])reject('이 전투에서 이미 필살기를 사용했습니다.');if(s.support<ULT_COST)reject(`필살기는 지원 게이지 ${ULT_COST}이 필요합니다.`);
 const target=livingEnemies(s).find(e=>e.id===a.target);if(['lohen','cyno'].includes(id)&&!target)reject('필살기로 공격할 적을 선택하세요.');
 pushUndo(s);s.support-=ULT_COST;(b.ultimates??={})[id]=true;emit(events,'ultimate',`${HEROES[id].name} · 필살기`,{hero:id});const cutin=`ultimate-${id}`;if(!s.collection.cutins.includes(cutin))s.collection.cutins.push(cutin);
 if(id==='lohen'){ // v0.43: 뽑을 더미와 버린 더미의 서리 파편을 모두 손으로 모은 뒤 큰 한 방(v0.48: 460%).
  let got=0;for(const pile of ['draw','discard']){const keep=[];for(const c of b[pile]){if(c.key==='l_frost'&&b.hand.length<handLimit(s)){bindBlind(s,c,true);b.hand.push(c);got++;emit(events,'createCard','서리 파편 · 손으로',{hero:'lohen',uid:c.uid});}else keep.push(c);}b[pile]=keep;}
  if(got)emit(events,'frostGather',`서리 파편 ${got}장을 손으로 모았습니다.`,{hero:'lohen',amount:got});damageEnemy(s,target,LOHEN_ULT_PCT*PT,id,events,10);}
 if(id==='durin')for(const e of [...livingEnemies(s)])damageEnemy(s,e,22,id,events);
 if(id==='illuga'){giveShield(s,id,ILLUGA_ULT_SHIELD/(1+(FLINS_SHIELD-1)*pp(s,'illuga')),events,'일루가 필살기 · 보호막');for(const ally of active(s)){const ah=s.heroes[ally];ah.buffs.reflect=Math.max(ah.buffs.reflect||0,12);ah.buffs.reflectBy='illuga';}emit(events,'reflectReady','파티 전원 · 되비춤 준비',{hero:id});}
 if(id==='jahoda'){b.ap=Math.min(6,b.ap+2);draw(s,Math.max(0,2-[h.body.leftArm,h.body.rightArm].filter(n=>n===3).length),events);emit(events,'resource','행동력 +2 · 카드 드로우',{hero:id});}
 if(id==='lyney'){for(const e of [...livingEnemies(s)])damageEnemy(s,e,200*PT,id,events,0,{inc:levelInc(h)});if(s.phase==='battle')drawN(s,3,events);}
 // v0.55 시틀라리 「밤의 수호 주문」 · 감우 「강림한 기린」 · 콜레이 「쿠일레인 안바르 · 귀환」
 if(id==='citlali'){healDef(s,id,280,events,{scar:'most',label:'밤의 수호 주문'});addStar(s,STAR_MAX,events);}
 if(id==='ganyu'){giveShield(s,id,200,events,'강림한 기린 · 보호막');addBloom(s,BLOOM_MAX,events);}
 if(id==='collei'){for(const e of [...livingEnemies(s)]){crackOn(s,e,3,id,events);witherOn(e,1,events);}if(s.phase==='battle')createCard(s,'collei','co_boomerang',events,{force:true});}
 if(id==='cyno'){const hp0=target.hp;damageEnemy(s,target,350*PT,id,events,0,{inc:levelInc(h),crBonus:target.aim?.3:0});if(s.phase==='battle'){b.verdictEcho=Math.round((hp0-target.hp)*.3);if(b.verdictEcho)emit(events,'verdictEcho',`다음 「심판」 · 추가 고정 피해 ${b.verdictEcho}`,{hero:'cyno',amount:b.verdictEcho});}}
 plans(s);checkVictory(s,events);
}
function endTurn(s,events){
 if(s.phase!=='battle')reject('전투 중이 아닙니다.');const b=s.battle;if(b.chooseDiscard)reject('먼저 버릴 카드를 선택하세요.');if(b.pickDraw)reject('먼저 가져올 카드를 고르세요.');
 b.costNext=0; // v0.47 §1-1: 「다음 카드 비용 -1」은 그 턴 안에서만 유효하다
 {const early=b.hand.filter(c=>{const i=shardInfo(s,c);return c.key==='l_frost'||(i?.onDiscard&&!(i.keywords||[]).includes('retain')&&!i.breakdown);});
  if(early.length){b.hand=b.hand.filter(c=>!early.includes(c));let frost=0;for(const c of early)if(discardCard(s,c,events)==='frost')frost++;if(frost)frostBurst(s,frost,events);checkVictory(s,events);if(s.phase!=='battle')return;}}
 // v0.55: 턴 종료 시 회복(「꿈길의 등불」)과 「지속: 턴 종료 시」 효과
 for(const q of (b.endHeals||[]).splice(0))if(active(s).includes(q.owner))healDef(s,q.owner,q.pct,events,{rate:q.rate,card:{key:q.key,effectiveKey:q.key,upgraded:q.upgraded},scar:q.scar,label:CARDS[q.key]?.name});
 for(const p of b.persist||[])if(p.ops&&p.when==='end'&&s.phase==='battle'&&active(s).includes(p.owner))runOps(s,{c:{owner:p.owner,key:p.key,uid:'persist-'+p.key},info:{effectiveKey:p.key,key:p.key,cost:0},owner:p.owner,h:s.heroes[p.owner],target:null,rate:1,mark:events.length,followUp:true,apSpent:0},p.ops,events);
 for(const e of [...livingEnemies(s)]){
  if(s.phase!=='battle')break;const it={...e.intent};if(e.hp<=0)continue;if(e.stun){e.stun--;e.turn++;continue;}
  // v0.55 엠버 「바론 버니」: 그 적의 다음 공격을 바론 버니가 받는다(1회). 빙련 변형: 감우가 받는 피해 -30%.
  if(it.target==='ganyu'&&b.ganyuCut&&it.damage>0)it.damage=Math.max(1,Math.round(it.damage*(1-b.ganyuCut/100)));
  if(it.restore&&e.echo){e.echo=false;e.hp=Math.ceil(e.maxHp*.35);emit(events,'echoRestore','잔향이 육체를 복원합니다.',{enemy:e.id});}
  emit(events,'enemyAction',`${e.name} · ${it.name}`,{enemy:e.id,hero:it.target,name:it.name,damage:it.damage||0,stress:it.stress||0});
  if(e.decoy&&(it.damage||0)>0){delete e.decoy;emit(events,'decoy',`바론 버니 · ${e.name}의 「${it.name}」을 대신 받습니다.`,{enemy:e.id,hero:'collei'});e.turn++;if(e.wither)e.wither--;continue;}
  const th=s.heroes[it.target],blocked=Math.min(s.shield||0,it.damage||0);s.shield=(s.shield||0)-blocked;if(blocked>0&&!b.forecast){const by=b.shieldBy||{},sum=Object.values(by).reduce((n,v)=>n+v,0);if(sum>0)for(const [id,v] of Object.entries(by)){const st=runStat(s,id);if(st)st.block+=Math.round(blocked*v/sum);}}const taken=Math.max(0,(it.damage||0)-blocked);s.hp=Math.max(0,s.hp-taken);if(th&&taken){th.lost=Math.min(heroStats(it.target,s).hp,(th.lost||0)+taken);th.scar=(th.scar||0)+taken;}
  if(it.damage)emit(events,'enemyAttack',`${e.name} · ${it.name}: 피해 ${taken}`,{enemy:e.id,hero:it.target,amount:taken,blocked});
  if(blocked>0){b.gearTurn??={};for(const id of active(s)){const fx=gfx(s,id);if(fx.blockDraw&&taken===0&&!b.gearTurn['bd:'+id]){b.gearTurn['bd:'+id]=true;b.drawNext=(b.drawNext||0)+fx.blockDraw;emit(events,'gear','장비 · 다음 턴 1장 더 뽑는다',{hero:id});}if(fx.breakCounter&&(s.shield||0)===0&&e.hp>0&&!b.gearTurn['bc:'+id]){b.gearTurn['bc:'+id]=true;emit(events,'gear','장비 · 보호막 반격',{hero:id,enemy:e.id});damageEnemy(s,e,fx.breakCounter*PT,id,events,0,{stat:'def',kind:'gear'});}}if(e.hp<=0)continue;}
  // v0.48 §1-2: 되비춤은 누가 맞든 보호막으로 다 막으면 발동한다(준비한 전투원이 반격).
  if(blocked>0&&taken===0&&e.hp>0){const rid=reflectOwner(s);if(rid){const rb=s.heroes[rid].buffs,by=rb.reflectBy||rid;emit(events,'reflect',`${HEROES[by].name} · 되비춤`,{hero:by,enemy:e.id});for(const x of rb.reflectAoe?[...livingEnemies(s)]:[e])damageEnemy(s,x,rb.reflect,by,events,0,{stat:'def',kind:'reflect'});if(rb.reflectAp&&!b.reflectApUsed){b.reflectApUsed=true;b.apNext=(b.apNext||0)+rb.reflectAp;}if(e.hp<=0)continue;}}
  if(it.target==='ganyu'&&(it.damage||0)>0&&on55(s,'ganyu')){b.ganyuHits=(b.ganyuHits||0)+1;if(it.coverFrom){b.coverHits=(b.coverHits||0)+1;if(taken>0)b.coverLeak=true;}counterHit(s,e,events);if(s.phase==='battle')addBloom(s,1,events);if(e.hp<=0)continue;} // v0.55 반격 · 서리꽃
  b.hitStress??={};let mental=it.stress||0;if(taken>0&&(b.hitStress[it.target]||0)<HIT_STRESS_CAP){b.hitStress[it.target]=(b.hitStress[it.target]||0)+1;mental+=Math.round((ENEMIES[e.kind]?.boss?HIT_STRESS.boss:isEliteFight(s)?HIT_STRESS.elite:HIT_STRESS.normal)*runAscension(s).hitStress);}if(mental)stress(s,it.target,mental,events,it.mental?'정신공격':it.tag);
  if(it.corrosion)b.corrosion=Math.max(b.corrosion,it.corrosion);
  if(taken>0)scarCheck(s,it.target,events);
  if(taken>0&&it.target==='cyno')verdictHook(s,'cynoHit',events);
  if(it.reward&&e.kind==='cherubim'){e.ward=raidWard(s.raidRun?.tier||1,1);emit(events,'ward',`${e.name} · 장막 재전개`,{enemy:e.id});}
  if(e.kind==='nightmare'&&s.mode!=='raid'){e.mimic=topKey(e.dmgBy,k=>active(s).includes(k));e.dmgBy={};}
  if(e.kind==='cherubim'&&(e.phase||1)===3)e.rage=(e.rage||0)+1;
  if(it.summon&&livingEnemies(s).filter(x=>x.kind==='angler').length<2){const angler=makeEnemy(s,'angler',b.turn*10);if(s.mode==='raid'){const k=RAID_RULES.tierHp**((s.raidRun?.tier||1)-1);angler.hp=angler.maxHp=Math.round(angler.hp*k);angler.ward=Math.round(angler.ward*k);}b.enemies.push(angler);if(!s.collection.codex.includes('angler'))s.collection.codex.push('angler');if(!s.collection.codex.includes(angler.look))s.collection.codex.push(angler.look);emit(events,'summon',`${angler.name} 하나가 나타납니다.`);}
  if(it.stars&&!livingEnemies(s).some(x=>x.kind==='star')){const pair=Array.from({length:gimmick(s).stars},(_,i)=>makeEnemy(s,'star',b.turn*10+i));b.enemies.push(...pair);for(const k of ['star',pair[0].look])if(!s.collection.codex.includes(k))s.collection.codex.push(k);emit(events,'summon',`${pair[0].name} ${pair.length}개가 펼쳐집니다.`);}
  e.turn++;if(e.wither)e.wither--;if(s.hp<=0)defeat(s,events);
 }
 if(s.phase!=='battle')return;if(s.tutorial?.active&&s.tutorial.step==='end-turn')s.tutorial.step='refill';
 // v0.55 감우: 대신 맞은 공격을 보호막으로 모두 막았으면 서리꽃(「눈꽃 장막」). 대신 맞기는 적 행동 단계마다 1씩 줄어든다.
 if(b.snowVeil&&b.coverHits>0&&!b.coverLeak){if(b.snowVeil.double)b.counterDouble=true;addBloom(s,b.snowVeil.n,events);}
 b.ganyuHitsLast=b.ganyuHits||0;b.ganyuHits=0;b.coverHits=0;b.coverLeak=false;b.snowVeil=null;for(const id of Object.keys(b.guard||{})){b.guard[id]--;if(b.guard[id]<=0)delete b.guard[id];}for(const e of b.enemies){delete e.decoy;delete e.witherCut;}
 if(b.corrosion){const cor=hpPts(s,2);s.hp=Math.max(0,s.hp-cor);b.corrosion--;emit(events,'corrosion',`침식 · 공용 체력 -${cor}`,{amount:cor});if(s.hp<=0){defeat(s,events);return;}}
 {const il=s.heroes.illuga,lit=active(s).includes('illuga')&&!il.breakdown&&(s.shield||0)>0;
  if(lit&&livingEnemies(s).length){emit(events,'assist','플린스 · 등불의 여운',{hero:'illuga'});for(const e of [...livingEnemies(s)])damageEnemy(s,e,FLINS_GLOW*pp(s,'illuga')*PT,'illuga',events,0,{stat:'def',inc:levelInc(il)});checkVictory(s,events);if(s.phase!=='battle')return;}}
 {const il=s.heroes.illuga;if(il){const carry=active(s).includes('illuga')?Math.round((s.shield||0)*ILLUGA_CARRY):0;if(carry)il.buffs.atkBonus=carry;else delete il.buffs.atkBonus;}}
 clearShields(s);for(const id of s.party){const h=s.heroes[id];if(h.buffs.focus)delete h.buffs.focus;delete h.buffs.counterReady;delete h.buffs.reflect;delete h.buffs.reflectBy;delete h.buffs.reflectAoe;delete h.buffs.reflectAp;delete h.buffs.nextPierce;delete h.buffs.nextPct;}
 for(const e of livingEnemies(s))if(e.crack)e.crack--;
 const onRetain=[];{const keep=[];for(const c of b.hand.splice(0)){const kw=cardInfo(s,c)?.keywords||[];
  if(c.parts){keep.push(c);continue;}
  if(kw.includes('evaporate')){b.exhaust.push(c);emit(events,'evaporate',`${CARDS[c.key]?.name||'카드'} · 증발`,{uid:c.uid,hero:c.owner});continue;}
  if(kw.includes('retain')){c.retained=(c.retained||0)+1;keep.push(c);emit(events,'retain',`${CARDS[c.key]?.name||'카드'} · 보존`,{uid:c.uid,hero:c.owner});const ri=cardInfo(s,c);if(ri?.onRetain&&!ri.breakdown&&!ri.blind)onRetain.push([c,ri]);continue;}
  emit(events,'discard',`${HEROES[c.owner].name}의 카드를 버립니다.`,{uid:c.uid,hero:c.owner});b.discard.push(c);delete c.initiative;}
  b.hand.push(...keep);}
 for(const [c,ri] of onRetain)if(active(s).includes(c.owner))runOps(s,{c,info:ri,owner:c.owner,h:s.heroes[c.owner],target:null,rate:ri.injuryRate||1,mark:events.length,followUp:true,apSpent:0},ri.onRetain,events); // v0.55 「보존되면」
 b.chainUsed={};b.chainCount={};b.hitStress={};b.turn++;b.ap=turnAp(s);if(b.legCut)emit(events,'legs',`다리 부상 · 행동력 -${b.legCut}`,{amount:b.legCut});b.supportUsed=false;b.spent=0;b.supportCharged=false;b.recovered=false;b.effectUsed={};delete b.nextAttackDiscount;b.undoStack=[];
 Object.assign(b,{assists:0,assistCap:0,assistChance:0,frostBoost:0,discardedThisTurn:0,apRestored:false,turnUses:{},zeroUsed:false,costNext:0,bigNext:0,playedThisTurn:0,exhaustedThisTurn:0,multiStacks:{},gearTurn:{},mualaniUsed:0,modeLeft:1,bothModes:false,multiPlus:0,kinichTurnDmg:0,hatProc:0,lynetteUsed:false,stressImmune:false,reflectApUsed:false,armTax:{},verdictProcs:{},verdictAllies:0,neferCr:0,apGained:0,neferEdge:false,neferFog:0,nyx:0,flinsEdge:false,basicFree:false,starFired:false,starAp:1,healBoost:0,shieldBoost:0,rainEcho:null,counterInc:0,burstInc:0,burstEcho:0,ganyuCut:0,thornBoost:0,thornCrack:0,amberCr:false});if(b.tighnariTurns>0)b.tighnariTurns--;
 if(b.morale)b.morale--;splitVerdict(s,events);draw(s,5+(b.drawNext||0),events);b.drawNext=0;b.drawnThisTurn=0;rollInitiative(s);gearTurnStart(s,events);
 if(b.nextShield&&active(s).includes('ganyu'))giveShield(s,'ganyu',b.nextShield,events,'눈꽃 장막 · 보호막');b.nextShield=0;starFire(s,events); // v0.55
 for(const p of b.persist||[])if(p.ops&&p.when!=='end'&&s.phase==='battle'&&active(s).includes(p.owner))runOps(s,{c:{owner:p.owner,key:p.key,uid:'persist-'+p.key},info:{effectiveKey:p.key,cost:0},owner:p.owner,h:s.heroes[p.owner],target:null,rate:1,mark:events.length,followUp:true,apSpent:0},p.ops,events);
 if(s.phase!=='battle')return;checkVictory(s,events);if(s.phase!=='battle')return;plans(s);emit(events,'turn',`${b.turn}번째 턴`);
}
function settleReward(s,skip,events){
 const r=s.lastReward;if(!r?.pending)return;
 r.pending=false;r.skipped=!!skip;
 if(skip){emit(events,'rewardSkipped','보급품을 남겨 두고 다음 길을 살핍니다.');return;}
 s.gold+=r.gold;if(r.gearOffer?.length)s.gearOffer={options:[...r.gearOffer],source:'elite'};
 for(const id of s.party){const h=s.heroes[id];h.xp+=r.xp;const cap=levelCap(s);while(h.xp>=XP_PER_LEVEL&&h.level<cap){h.xp-=XP_PER_LEVEL;h.level++;emit(events,'level',`${HEROES[id].name} 레벨 ${h.level}`,{hero:id});}}
 emit(events,'rewardClaimed',`보급품 수령 · 모라 ${r.gold} · 경험치 ${r.xp}`);
}
export function travelOptions(s){return s.phase==='travel'?stageChoices(s,routeOf(s)):[];}
function selectStage(s,id,events){
 if(s.phase!=='travel')reject('이동할 지점을 선택하는 중이 아닙니다.');const choice=travelOptions(s).find(n=>n.id===id);if(!choice)reject('연결된 다음 지점을 선택하세요.');
 (s.journey??=[]).push({id:choice.id,name:choice.name,node:choice.node??s.node,mode:choice.mode,stage:choice.stage});s.journey=s.journey.slice(-30);s.battle=null;
 if(choice.type==='ending'){s.phase='ending';if(!s.collection.endings.includes('first-front'))s.collection.endings.push('first-front');if(!s.claimedEnding)s.collection.clears=(s.collection.clears||0)+1;s.claimedEnding=true;emit(events,'ending','첫 전선에 다시 바람이 흐릅니다.');return;}
 if(choice.mode==='challenge'){s.challengeStage=choice.stage;s.selectedStage=null;s.hp=Math.min(s.maxHp,s.hp+hpPts(s,25));beginBattle(s,choice.enemies,events);return;}
 if(choice.id==='return-base'){returnFromFarm(s);saveCheckpoint(s,false);}else{s.mode=choice.mode;s.node=choice.node;if(choice.lane!==undefined)s.lane=choice.lane;s.selectedStage={...choice};enterNode(s,events);}
 emit(events,'travel',`${choice.name}에 도착했습니다.`);
}
function rewardAdvance(s,events){
 if(s.phase!=='reward')reject('다음 경로로 이동할 수 없습니다.');settleReward(s,false,events);s.selectedStage=null;
 if(s.mode==='farm'){returnFromFarm(s);saveCheckpoint(s,false);emit(events,'base','보급을 정산하고 거점으로 돌아왔습니다. 회복하려면 생명의 불꽃을 선택하세요.');return;}
 if(s.mode==='challenge'){
  s.challengeStage++;if(s.challengeStage===bossCount(s)&&!s.shortRun&&runAscension(s).doubleBoss){beginBattle(s,['nightmare'],events);emit(events,'doubleBoss','심층 10 · 숨 돌릴 틈 없이 다음 보스가 깨어납니다.');return;}
  if(s.challengeStage>=bossCount(s)){s.phase='ending';s.battle=null;if(!s.collection.endings.includes('first-front'))s.collection.endings.push('first-front');if(!s.claimedEnding)s.collection.clears=(s.collection.clears||0)+1;s.claimedEnding=true;emit(events,'ending','첫 전선에 다시 바람이 흐릅니다. 개발판 도전 완료.');return;}
  s.hp=Math.min(s.maxHp,s.hp+hpPts(s,25));beginBattle(s,s.challengeStage===1?['keeper']:['sentinel'],events);return;
 }
 s.node=Math.min(routeOf(s).length-1,s.node+1);s.battle=null;enterNode(s,events);
}
export function canCare(s,id){return s.phase==='base'&&!s.careUsed&&s.party.includes(id)&&!!s.heroes[id]?.breakdown;}
function availableDiscoveries(s,owner){
 const h=s.heroes[owner],known=new Set([...(h.legacyLoadout?LEGACY_STARTERS:STARTERS)[owner],...h.acquired]);
 return DISCOVERIES[owner].filter(key=>!known.has(key));
}
function learnCard(s,owner,key){
 const n=s.heroes[owner].acquired.filter(k=>k===key).length;s.heroes[owner].acquired.push(key);
 return {owner,key,uid:owner+'-awaken-'+key+(n?'-'+(n+1):'')};
}
// v0.26: after a won battle the party is offered three cards (or may skip).
export function makeCardOffer(s,source='battle',returnPhase='travel'){
 const copies=(owner,key)=>ownedDeck(s,owner).filter(c=>c.key===key).length;
 const pool=active(s).flatMap(owner=>(REWARD_POOL[owner]||[]).filter(key=>CARDS[key]&&copies(owner,key)<((CARDS[key].keywords||[]).includes('unique')?1:2)).map(key=>({owner,key})));
 const shuffled=shuffle(s,pool),picked=[],same=(a,b)=>a.owner===b.owner&&a.key===b.key;
 for(const c of shuffled)if(picked.length<3&&!picked.some(x=>x.owner===c.owner))picked.push(c);
 for(const c of shuffled)if(picked.length<3&&!picked.some(x=>same(x,c)))picked.push(c);
 return picked.length?{id:`${source}-${s.node}-${s.rng}`,source,returnPhase,candidates:picked}:null;
}
function battleAwakening(s,owner,events){
 if(s.phase!=='battle'||s.tutorial?.active||s.battle.awakened||s.heroes[owner].breakdown)return;
 const pool=availableDiscoveries(s,owner);
 if(!pool.length||random(s)>=.15)return;
 const key=choose(s,pool),c=learnCard(s,owner,key),b=s.battle;
 b.awakened=true;bindBlind(s,c,true);
 if(b.hand.length<handLimit(s)){b.hand.push(c);emit(events,'draw','각성 카드를 받았습니다.',{uid:c.uid,hero:owner});}
 else b.draw.push(c);
 emit(events,'awakening',HEROES[owner].name+' · 전술 각성 — '+CARDS[key].name+' 획득',{hero:owner,card:key});
}
export function makeUpgradeOffer(s,source='event',returnPhase='reward'){
 const pool=s.party.flatMap(owner=>[...new Set([...ownedDeck(s,owner).map(c=>c.key),...availableDiscoveries(s,owner),...(owner==='cyno'?['c_judgment']:[])])].filter(key=>awakenable(key)&&!CARDS[key].debuff&&!CARDS[key].generated&&!s.heroes[owner].upgrades[key]).map(key=>({owner,key})));
 const sparkChance=source==='elite'?100:(s.party.includes('durin')?30:15);
 const candidates=shuffle(s,pool).slice(0,3).map((c,idx)=>{
  // v0.45: 다섯 갈래 가운데 세 갈래만 제시한다(카드마다 따로, 제시된 뒤에는 바뀌지 않는다).
  c={...c,branches:shuffle(s,branchesOf(c.key)).slice(0,INSIGHT_OFFERED).sort()};
  const roll=Math.abs((s.rng+idx*37+s.node*13))%100;
  if(idx===0&&roll<sparkChance+(pot(s,c.owner,'n5b')?POT_RULES.sparkChance*100:0)){
   const sparkBranch=c.branches[Math.abs(s.rng+idx)%c.branches.length],base=CARDS[c.key],form={...base,...insightSpec(c.key,sparkBranch)},pool=compatibleSparkIds(form),spark=pool[Math.abs(s.rng+idx)%pool.length];
   return {...c,spark,sparkBranch};
  }
  return c;
 });
 return candidates.length?{id:`${source}-${s.node}-${s.rng}`,source,returnPhase,candidates}:null;
}
// v0.48 §2: 장비는 정예 · 사건 · 상점에서 3개 중 1개를 고른다. 평범한 전투는 장비를 주지 않는다.
/* v0.52 #7: 거점 상점은 장비 다섯 개, 구입 제한 없음(모라가 닿는 만큼, 같은 물건은 한 번). */
export const SHOP_SIZE=5;
export const shopSold=shop=>Array.isArray(shop?.bought)?shop.bought:shop?.bought?[shop.bought]:[];
export function gearOffer(s,elite=false,n=3){return rollGearOffer(()=>random(s),{party:s.party,owned:s.inventory||[],elite,n});}
export function gearPrice(s,key){return Math.round((GEAR[key]?.cost||0)*runAscension(s).shop);}
export function rollLoot(s,elite=false){return {elite,equipment:[],gearOffer:random(s)<(elite?LOOT_RULES.eliteEquipment:LOOT_RULES.normalEquipment)?gearOffer(s,elite):null,upgradeOffer:random(s)<(elite?LOOT_RULES.eliteUpgrade:LOOT_RULES.normalUpgrade)?makeUpgradeOffer(s,elite?'elite':'loot','travel'):null,
  // v0.43: a new card is loot too — rolled last so the older rolls keep their order.
  cardOffer:random(s)<(elite?LOOT_RULES.eliteCard:LOOT_RULES.normalCard)?makeCardOffer(s,elite?'elite':'battle','travel'):null};}
function returnFromFarm(s){const loc=s.farmReturn||{node:7,mode:'route',selectedStage:null};s.mode=loc.mode;s.node=loc.node;if(loc.lane!==undefined)s.lane=loc.lane;s.selectedStage=loc.selectedStage;s.farmReturn=null;s.phase='base';s.healUsed=false;s.battle=null;s.upgradeOffer=null;}
function finishRecruit(s,events){s.recruitNotice=null;s.battle=null;if(s.tutorial?.active){s.selectedStage=null;if(s.party.length<3){s.node=2;beginBattle(s,['trainingSlime','trainingSlime'],events);}else{s.tutorial={...s.tutorial,step:'lobby-guide'};s.node=7;enterNode(s,events);}}else{s.phase='reward';s.lastReward=null;}}
// 튜토리얼의 끝: 거점에서 로비로 갔다가 돌아오면 마친다. 안내를 따르지 않고 길을 떠나도 거기서 마친다.
function completeTutorial(s,events){if(!s.tutorial?.active)return;s.tutorial={...s.tutorial,active:false,completed:true,step:'complete'};s.collection.tutorialDone=true;if(s.checkpoint?.tutorial)s.checkpoint.tutorial={...s.tutorial};emit(events,'tutorialDone','튜토리얼을 마쳤습니다. 로비와 원정은 언제든 오갈 수 있습니다.');}
function applyEventCost(s,cost,events){
 s.hp=Math.max(0,s.hp-hpPts(s,cost.hp||0));if(cost.gold)s.gold=Math.max(0,s.gold-cost.gold);if(cost.stress)for(const id of s.party)stress(s,id,cost.stress,events);
 if(cost.curse){const hero=choose(s,s.party);for(let i=0;i<cost.curse;i++)s.heroes[hero].curses.push({key:'curse_echo',uid:`curse-${s.rng}-${s.node}-${s.heroes[hero].curses.length}`});}
 for(let i=0;i<(cost.injury||0);i++){const targets=active(s);if(targets.length)injury(s,choose(s,targets),null,events);}
}
function resolveEvent(s,id,events){const choice=s.eventOffer?.choices.find(c=>c.id===id);if(!choice)reject('사건의 선택지를 확인하세요.');if(legLocked(s,choice))reject('다리를 잃은 동료가 있어 이 길은 갈 수 없습니다.');if(!choice.dice&&!choice.mystery&&(choice.cost?.gold||0)>s.gold)reject('모라가 부족합니다.');
 let b=choice.benefit,cost=choice.cost||{};const result={title:s.eventOffer.name,choice:choice.label,benefit:clone(b||{}),cost:clone(cost)};
 if(choice.dice){const die=1+Math.floor(random(s)*20),bonus=(s.party.includes('jahoda')?2:0)+(choice.dice.hero&&s.party.includes(choice.dice.hero)?2:0),total=die+bonus,success=total>=choice.dice.dc;Object.assign(result,{die,roll:die,bonus,total,dc:choice.dice.dc,target:choice.dice.dc,success});if(!success){b={kind:'none'};cost={...cost,...(choice.fail||{})};result.benefit=clone(b);result.cost=clone(cost);}}
 if(choice.mystery){const outcome=choose(s,choice.mystery);b=outcome.benefit;cost=outcome.cost||{};result.benefit=clone(b);result.cost=clone(cost);result.revealed=true;}
 s.eventResult=result;s.lastReward=null;s.phase='reward';s.eventOffer=null;
 applyEventCost(s,cost,events);
 if(b.kind==='gold')s.gold+=b.amount;if(b.kind==='equipment'){s.gearOffer={options:b.options?.length?[...b.options]:gearOffer(s,!!b.elite),source:'event'};s.eventResult.gear=true;}if(b.kind==='upgrade'){s.upgradeOffer=makeUpgradeOffer(s,'event','reward');if(s.upgradeOffer)s.phase='refine';else{s.gold+=15;s.eventResult.fallback='각성 가능한 카드가 없어 15모라를 받았습니다.';}}if(b.kind==='remove'){s.removalOffer={source:'event'};s.phase='eventRemove';}
 if(b.kind==='heal'){const n=Math.min(hpPts(s,b.amount),s.maxHp-s.hp);s.hp+=n;s.eventResult.healed=n;}
 if(b.kind==='calm')for(const id of s.party){const h=s.heroes[id];if(!h.breakdown)h.stress=Math.max(0,h.stress-b.amount);}
 if(b.kind==='support')s.support=Math.min(6,s.support+b.amount);
 if(b.kind==='card'){s.cardOffer=makeCardOffer(s,'event','reward');if(s.cardOffer)s.phase='cardReward';else{s.gold+=15;s.eventResult.fallback='고를 수 있는 카드가 없어 15모라를 받았습니다.';}}
 emit(events,choice.dice?'dice':'event',choice.label,{benefit:b,cost,...(choice.dice?result:{})});if(s.hp<=0)defeat(s,events);
}
function perform(s,a,events){
 if(['arrival','joinDialogue'].includes(s.phase)&&!['ackRecruit','joinNext','skipJoinDialogue','newGame'].includes(a.type))reject('합류 대화를 마친 뒤 진행하세요.');if(s.careDialogue&&!['careNext','calm','cancelCare','newGame'].includes(a.type))reject('정신 안정 대화를 마치거나 닫아 주세요.');
 const blocked=tutorialBlocked(s,a);if(blocked)reject(blocked);
 switch(a.type){
  case 'tutorialNext':if(!s.tutorial?.active||!['cost','partner-intro','refill'].includes(s.tutorial.step))reject('진행할 안내가 없습니다.');s.tutorial.step=s.tutorial.step==='cost'?'attack-select':s.tutorial.step==='refill'?'free':'partner-select';break;
  case 'tutorialSelect':{const t=s.tutorial;if(!t?.active)break;if(t.step==='attack-select'&&s.battle?.hand.some(c=>c.uid===a.uid&&c.key==='l_strike'))t.step='attack-use';else if(t.step==='defense-select'&&s.battle?.hand.some(c=>c.uid===a.uid&&c.key==='l_guard'))t.step='defense-use';else if(t.step==='partner-select'&&a.hero==='lohen'&&a.kind==='support')t.step='partner-use';else reject('안내에 표시된 카드나 바르카를 선택하세요.');break;}
  case 'skipTutorial':if(!s.tutorial?.active||s.phase!=='battle')reject('진행 중인 조작 튜토리얼이 아닙니다.');s.node=s.party.length===1?1:3;s.selectedStage=null;s.lastReward=null;s.phase='recruit';s.battle=null;s.recruitLine=0;s.tutorial.step='recruit';break;
  case 'skipRecruitDialogue':if(s.phase!=='recruit')reject('지금은 지원 요청 대화가 아닙니다.');s.recruitLine=4;break;
  case 'ackRecruit':if(s.phase==='arrival'&&s.recruitNotice?.flow==='story'){s.phase='joinDialogue';s.recruitNotice.line=0;break;}if(!s.recruitNotice)reject('확인할 지원 응답이 없습니다.');const hero=s.recruitNotice.hero;s.recruitNotice=null;if(s.checkpoint?.recruitNotice?.hero===hero)s.checkpoint.recruitNotice=null;break;
  case 'start':{
   if(s.phase!=='title')reject('이미 시작한 원정입니다.');
   if(a.party){const error=formationError(s,a.party);if(error)reject(error);if(s.tutorial?.active)reject('튜토리얼에서는 동료를 길 위에서 만납니다.');deploy(s,a.party);s.runActive=true;enterNode(s,events);break;}
   // v0.36 stage 8: the first run opens with the prologue. Screens ask for it; fixtures and tests skip it.
   if(a.prologue&&s.tutorial?.active){s.phase='prologue';s.prologueLine=0;emit(events,'prologue','……');break;}
   enterNode(s,events);break;
  }
  case 'prologueNext':case 'skipPrologue':{
   if(s.phase!=='prologue')reject('진행할 프롤로그가 없습니다.');s.prologueLine=a.type==='skipPrologue'?PROLOGUE.length:(s.prologueLine||0)+1;
   if(s.prologueLine>=PROLOGUE.length){delete s.prologueLine;s.collection.prologueSeen=true;enterNode(s,events);}break;
  }
  case 'guideSeen':{
   // The guide remembers which pages were opened; it lives with the collection so it follows the save.
   const ids=(Array.isArray(a.ids)?a.ids:[a.id]).filter(id=>typeof id==='string'&&id.length<60);if(!ids.length)reject('가이드 항목을 확인하세요.');
   s.collection.guideSeen=[...new Set([...(s.collection.guideSeen||[]),...ids])].slice(-200);break;
  }
  case 'advance':rewardAdvance(s,events);break;
  case 'claimReward':if(s.phase!=='reward')reject('받을 보상이 없습니다.');settleReward(s,!!a.skip,events);s.phase='travel';if(!a.skip&&s.lastReward?.cardOffer){s.cardOffer={...clone(s.lastReward.cardOffer),then:s.lastReward.upgradeOffer?'refine':'travel'};s.phase='cardReward';break;}if(!a.skip&&s.lastReward?.upgradeOffer){s.upgradeOffer=clone(s.lastReward.upgradeOffer);s.upgradeOffer.returnPhase='travel';s.phase='refine';}break;
  case 'travel':selectStage(s,a.id,events);break;
  case 'recruitDialogue':if(s.phase!=='recruit')reject('지금은 지원 요청 대화가 아닙니다.');s.recruitLine=Math.min(4,(s.recruitLine||0)+1);break;
  case 'recruit':{
   if(s.tutorial?.active&&(s.recruitLine||0)<4)reject('대화를 마친 뒤 지원을 선택하세요.');if(s.phase!=='recruit'||!RECRUIT_HEROES.includes(a.hero)||s.party.includes(a.hero)||s.party.length>=3)reject('지원 요청 대상을 선택하세요.');s.party.push(a.hero);s.recruitNotice={hero:a.hero,flow:'story',line:0};s.collection.unlocked=[...new Set([...s.collection.unlocked,a.hero])];s.phase='arrival';s.lastReward=null;s.battle=null;emit(events,'recruit',`지원 합류 · ${HEROES[a.hero].name}`,{hero:a.hero});break;
  }
  case 'joinNext':case 'skipJoinDialogue':{
   if(s.phase!=='joinDialogue'||!s.recruitNotice)reject('진행할 합류 대화가 없습니다.');const notice=s.recruitNotice,lines=JOIN_LINES[notice.hero];if(a.type==='skipJoinDialogue')notice.line=lines.length;else notice.line++;if(notice.line>=lines.length)finishRecruit(s,events);break;
  }
  case 'event':{
   if(s.phase==='event'&&s.eventOffer){resolveEvent(s,a.choice,events);break;}if(s.phase!=='event'||!['safe','risk'].includes(a.choice))reject('사건의 선택지를 확인하세요.');s.lastReward=null;
   if(a.choice==='safe'){s.gold+=8;s.eventResult={choice:'safe',gold:8};for(const id of s.party)s.heroes[id].stress=Math.max(0,s.heroes[id].stress-5);emit(events,'event','안전한 길에서 보급품을 수습했습니다.');}
   else{const die=1+Math.floor(random(s)*20),bonus=s.party.includes('jahoda')?3:1,success=die+bonus>=12;s.eventResult={choice:'risk',die,roll:die,bonus,total:die+bonus,dc:12,target:12,success,gold:success?25:8};s.gold+=success?25:8;if(!success){for(const id of s.party)stress(s,id,12,events,'의태');injury(s,choose(s,active(s)),null,events);}else s.hp=Math.min(s.maxHp,s.hp+hpPts(s,10));emit(events,'dice',success?'균열 너머의 보급품을 확보했습니다.':'기괴한 잔향이 남았습니다.',s.eventResult);}
   s.phase='reward';break;
  }
  case 'camp':{
   if(s.phase!=='camp'||!['rest','prepare','calm'].includes(a.choice))reject('야영의 선택지를 확인하세요.');if((s.campActions||[]).length)reject('야영에서는 한 가지 행동만 고를 수 있습니다.');if(a.choice==='calm'&&(!s.party.includes(a.hero)||s.heroes[a.hero].retired))reject('함께 이야기할 동료를 고르세요.');(s.campActions??=[]).push(a.choice);s.lastReward=null;
   if(a.choice==='rest'){s.hp=Math.min(s.maxHp,s.hp+hpPts(s,20));for(const id of s.party){const h=s.heroes[id];h.stress=Math.max(0,h.stress-8);}emit(events,'camp','불빛 곁에서 몸을 쉬었습니다. 체력 +20% · 정신 부담 -8.');}
   else if(a.choice==='calm'){const h=s.heroes[a.hero];h.stress=Math.max(0,h.stress-30);emit(events,'camp',`${HEROES[a.hero].name}와 밤새 이야기를 나눴습니다. 정신 부담 -30.`,{hero:a.hero});}
   else{s.support=Math.min(6,s.support+2);s.gold+=10;for(const id of s.party)s.heroes[id].stress=Math.max(0,s.heroes[id].stress-4);emit(events,'camp','장비를 점검하고 다음 전투의 지원을 준비했습니다.');}break;
  }
  case 'play':{const owner=s.battle?.hand.find(c=>c.uid===a.uid)?.owner;if(owner&&runStat(s,owner))runStat(s,owner).cards++;/* 전투를 끝내는 카드도 세도록 먼저 센다(실패하면 act가 통째로 되돌린다) */play(s,a,events);if(owner)battleAwakening(s,owner,events);break;}
  case 'discard':{
   if(s.phase!=='battle'||!s.battle.chooseDiscard)reject('버릴 카드를 선택하는 중이 아닙니다.');const b=s.battle,d=b.discardCtx,i=b.hand.findIndex(c=>c.uid===a.uid);if(i<0)reject('손패에서 버릴 카드를 선택하세요.');if(d?.filter==='nonShard'&&shardInfo(s,b.hand[i])?.shard)reject('「심판」 카드가 아닌 카드를 고르세요.');const [c]=b.hand.splice(i,1);
   if(d){d.count++;if(d.allyAp&&c.owner!==d.owner)gainAp(s,d.owner,d.allyAp,events);}if(discardCard(s,c,events,d||{})==='frost')frostBurst(s,1,events);b.chooseDiscard--;
   if(d&&(b.chooseDiscard<=0||!b.hand.some(x=>d.filter!=='nonShard'||!shardInfo(s,x)?.shard)))finishDiscard(s,events);
   if(s.phase==='battle'){plans(s);checkVictory(s,events);}break;
  }
  case 'discardDone':{
   if(s.phase!=='battle'||!s.battle.chooseDiscard||!s.battle.discardCtx?.optional)reject('지금은 버리기를 멈출 수 없습니다.');finishDiscard(s,events);plans(s);checkVictory(s,events);break;
  }
  case 'pickDraw':{
   const b=s.battle;if(s.phase!=='battle'||!b?.pickDraw)reject('가져올 카드를 고르는 중이 아닙니다.');const p=b.pickDraw,choices=pickDrawChoices(s);
   if(p.stage==='order'){ // v0.55 별 점치기 특화: 남은 카드 중 맨 위에 둘 카드
    if(!a.skip){const i=b.draw.findIndex(c=>c.uid===a.uid);if(i<0||!choices.includes(b.draw[i]))reject('맨 위에 둘 카드를 고르세요.');const [c]=b.draw.splice(i,1);b.draw.push(c);emit(events,'order',`${CARDS[c.key]?.name||'카드'} · 뽑을 카드 맨 위`,{uid:c.uid,hero:c.owner});}
    delete b.pickDraw;plans(s);break;}
   if(!a.skip){const i=b.draw.findIndex(c=>c.uid===a.uid);if(i<0||!choices.includes(b.draw[i]))reject('뽑을 카드 더미에서 고르세요.');const [c]=b.draw.splice(i,1);bindBlind(s,c,true);b.hand.push(c);b.drawnThisTurn=(b.drawnThisTurn||0)+1;emit(events,'draw',`${HEROES[c.owner].name}의 카드를 골라 가져왔습니다.`,{uid:c.uid,hero:c.owner});
    const rest=choices.filter(x=>x!==c&&b.draw.includes(x));if(p.order&&rest.length>=2){b.pickDraw={owner:p.owner,stage:'order',cards:rest.map(x=>x.uid),key:p.key};plans(s);break;}}
   delete b.pickDraw;plans(s);break;
  }
  case 'endTurn':endTurn(s,events);break;
  case 'support':support(s,a,events);break;
  case 'ultimate':ultimate(s,a,events);break;
  case 'leaveCamp':if(s.phase!=='camp')reject('야영 중이 아닙니다.');s.phase='reward';s.lastReward=null;rewardAdvance(s,events);break; // v0.47 UI-04: 전투가 없던 야영은 빈 전리품 화면을 건너뛴다
  case 'removeCard':{if(!['base','camp'].includes(s.phase))reject('상점에서 카드를 제거할 수 있습니다.');if(!s.party.includes(a.hero))reject('편성된 전투원을 선택하세요.');const deck=ownedDeck(s,a.hero),c=deck.find(c=>c.uid===a.uid);if(!c)reject('보유한 카드를 선택하세요.');if(deck.length<=3)reject('전투원마다 최소 3장의 카드를 유지해야 합니다.');const cost=removalCost(s);if(s.gold<cost)reject('모라가 부족합니다.');s.gold-=cost;(s.heroes[a.hero].removedCards??=[]).push(c.uid);s.removalCount=(s.removalCount||0)+1;saveCheckpoint(s);emit(events,'removeCard',`${CARDS[c.key].name} 한 장을 제거했습니다.`,{hero:a.hero,uid:c.uid,cost});break;}
  case 'upgrade':{
   const o=s.upgradeOffer;if(!o||!['base','camp','refine'].includes(s.phase)||!o.candidates.some(c=>c.owner===a.hero&&c.key===a.card)||!s.party.includes(a.hero)||!insightSpec(a.card,a.branch))reject('제시된 세 카드 중 하나를 선택하세요.');{const offered=o.candidates.find(c=>c.owner===a.hero&&c.key===a.card)?.branches;if(offered&&!offered.includes(a.branch))reject('제시된 세 갈래 중 하나를 고르세요.');}if(s.heroes[a.hero].upgrades[a.card])reject('이미 강화한 카드입니다.');if(availableDiscoveries(s,a.hero).includes(a.card))learnCard(s,a.hero,a.card);s.heroes[a.hero].upgrades[a.card]=a.branch;const picked=o.candidates.find(c=>c.owner===a.hero&&c.key===a.card);if(picked?.spark&&picked.sparkBranch===a.branch){(s.heroes[a.hero].sparks??={})[a.card]=picked.spark;emit(events,'spark',`${HEROES[a.hero].name} · ${CARDS[a.card].name} ${SPARK_EFFECTS[picked.spark].name}`,{hero:a.hero,card:a.card,spark:picked.spark});}s.upgradeOffer=null;if(s.phase==='refine')s.phase=o.returnPhase;saveCheckpoint(s);emit(events,'upgrade',`${CARDS[a.card].name} · 강화 ${a.branch}`,{hero:a.hero,card:a.card});break;
  }
  case 'epiphany':case 'skipEpiphany':{
   const o=s.epiphanyOffer;if(!o)reject('정할 번뜩임이 없습니다.');
   if(a.type==='epiphany'){if(!o.branches.includes(a.branch))reject('제시된 방향 중 하나를 고르세요.');const h=s.heroes[o.owner];h.upgrades[o.key]=a.branch;if(o.spark&&o.sparkBranch===a.branch){(h.sparks??={})[o.key]=o.spark;emit(events,'spark',`${HEROES[o.owner].name} · ${CARDS[o.key].name} ${SPARK_EFFECTS[o.spark].name}`,{hero:o.owner,card:o.key,spark:o.spark});}emit(events,'upgrade',`${CARDS[o.key].name} · 번뜩임 ${INSIGHTS[o.key][a.branch].title}`,{hero:o.owner,card:o.key});}
   else emit(events,'epiphanySkipped','번뜩임을 흘려보냈습니다.');
   s.epiphanyOffer=null;break;
  }
  case 'pickCard':case 'skipCard':{
   const o=s.cardOffer;if(s.phase!=='cardReward'||!o)reject('고를 카드 보상이 없습니다.');
   if(a.type==='pickCard'){const c=o.candidates.find(c=>c.owner===a.hero&&c.key===a.card);if(!c||!s.party.includes(c.owner))reject('제시된 세 장 중 하나를 고르세요.');learnCard(s,c.owner,c.key);emit(events,'cardReward',`${HEROES[c.owner].name} · ${CARDS[c.key].name} 획득`,{hero:c.owner,card:c.key});}
   else emit(events,'cardRewardSkipped','카드를 더하지 않고 덱을 유지합니다.');
   s.cardOffer=null;
   if(o.source==='event'){s.phase='reward';break;}
   if(o.then==='refine'&&s.lastReward?.upgradeOffer){s.upgradeOffer=clone(s.lastReward.upgradeOffer);s.upgradeOffer.returnPhase='travel';s.phase='refine';}else s.phase='travel';
   break;
  }
  case 'skipUpgrade':{if(!s.upgradeOffer)reject('남은 각성 기회가 없습니다.');const phase=s.upgradeOffer.returnPhase;s.upgradeOffer=null;if(s.phase==='refine')s.phase=phase;saveCheckpoint(s);break;}
  case 'eventRemoveCard':{if(s.phase!=='eventRemove'||!s.removalOffer)reject('제거할 기회가 없습니다.');if(!a.skip){const deck=s.party.includes(a.hero)&&ownedDeck(s,a.hero),c=deck&&deck.find(c=>c.uid===a.uid);if(!c||deck.length<=3)reject('최소 세 장을 남기고 제거하세요.');s.heroes[a.hero].removedCards.push(c.uid);emit(events,'removeCard',`${CARDS[c.key].name} 한 장을 제거했습니다.`,{hero:a.hero,uid:c.uid});}s.removalOffer=null;s.phase='reward';break;}
  case 'equipOwned':{const item=EQUIPMENT[a.item];if(s.phase==='battle'||!s.party.includes(a.hero)||!item)reject('장비를 확인하세요.');if(!(s.inventory||[]).includes(a.item))reject('가방에 없는 장비입니다.');if(!gearUsable(a.item,a.hero))reject(`${HEROES[item.hero].name} 전용 장비입니다.`);
   if(s.heroes[a.hero].equipment[item.slot]===a.item)reject('이미 장비 중입니다.');
   // 남는 것이 없으면 끼고 있던 전투원에게서 옮겨 온다.
   const wearers=Object.keys(s.heroes).filter(id=>s.heroes[id].equipment[item.slot]===a.item);if(s.inventory.filter(x=>x===a.item).length<=wearers.length)s.heroes[wearers[0]].equipment[item.slot]=null;
   s.heroes[a.hero].equipment[item.slot]=a.item;s.pendingEquip=(s.pendingEquip||[]).filter(x=>x!==a.item);refreshMaxHp(s);if(['base','camp'].includes(s.phase))saveCheckpoint(s);emit(events,'equip',`${HEROES[a.hero].name} · ${item.name}`,{hero:a.hero,item:a.item});break;}
  case 'unequip':{if(s.phase==='battle'||!s.party.includes(a.hero)||!GEAR_SLOTS.includes(a.slot))reject('장비를 확인하세요.');const key=s.heroes[a.hero].equipment[a.slot];if(!key)reject('비어 있는 칸입니다.');s.heroes[a.hero].equipment[a.slot]=null;refreshMaxHp(s);if(['base','camp'].includes(s.phase))saveCheckpoint(s);emit(events,'unequip',`${HEROES[a.hero].name} · ${EQUIPMENT[key].name} 해제`,{hero:a.hero});break;}
  case 'pickGear':{const offer=s.gearOffer;if(!offer?.options?.includes(a.item))reject('고를 수 있는 장비가 아닙니다.');(s.inventory??=[]).push(a.item);s.pendingEquip=[...(s.pendingEquip||[]),a.item];s.gearOffer=null;emit(events,'gearPicked',`${EQUIPMENT[a.item].name} 획득`,{item:a.item});break;}
  case 'skipGear':{if(!s.gearOffer)reject('고를 장비가 없습니다.');s.gearOffer=null;emit(events,'equipSkip','장비를 두고 갑니다.');break;}
  case 'buyGear':{if(s.phase!=='base')reject('거점 상점에서 살 수 있습니다.');const shop=s.shop,item=EQUIPMENT[a.item];if(!shop?.stock?.includes(a.item)||!item)reject('진열된 장비가 아닙니다.');if(shopSold(shop).includes(a.item))reject('이미 산 장비입니다.');const price=gearPrice(s,a.item);if(s.gold<price)reject('모라가 부족합니다.');
   s.gold-=price;shop.bought=[...shopSold(shop),a.item];(s.inventory??=[]).push(a.item);s.pendingEquip=[...(s.pendingEquip||[]),a.item];saveCheckpoint(s);emit(events,'gearPicked',`${item.name} 구입`,{item:a.item});break;}
  case 'swap':{
   if(!['base','camp'].includes(s.phase)||!s.party.includes(a.out)||s.party.includes(a.in)||!HEROES[a.in])reject('교체할 동료를 확인하세요.');if(a.out==='lohen'&&lohenFixed(s))reject('첫 클리어 전에는 로엔이 함께 출전합니다.');s.party[s.party.indexOf(a.out)]=a.in;s.collection.lastParty=[...s.party];refreshMaxHp(s);if(s.upgradeOffer){s.upgradeOffer.candidates=s.upgradeOffer.candidates.filter(c=>s.party.includes(c.owner));if(!s.upgradeOffer.candidates.length)s.upgradeOffer=null;}saveCheckpoint(s);emit(events,'swap',`${HEROES[a.in].name}에게 서풍 매로 지원을 요청했습니다.`,{hero:a.in});break;
  }
  case 'heal':{
   if(s.phase!=='base')reject('거점에서 치료할 수 있습니다.');if(s.healUsed)reject('생명의 불꽃은 거점마다 한 번만 받을 수 있습니다.');const needs=healingNeeds(s);s.healUsed=true;const heroes=[...new Set([...needs.injured,...needs.retired,...(needs.hp>0?s.party:[])])];restoreBodies(s);for(const id of s.party)s.heroes[id].stress=Math.max(0,s.heroes[id].stress-5);saveCheckpoint(s);emit(events,'heal',`생명의 불꽃이 따스하게 몸을 감쌉니다. 부상 회복 · 체력 +${baseHeal(s)}% · 출전원 정신 부담 -5. 거점마다 한 번 받을 수 있습니다.`,{heroes:[...new Set([...heroes,...s.party])],hp:Math.min(hpPts(s,baseHeal(s)),needs.hp)});break;
  }
  case 'careStart':{if(!canCare(s,a.hero))reject('붕괴한 동료만 거점에서 한 번 안정을 취할 수 있습니다.');s.careDialogue={hero:a.hero,line:0};break;}
  case 'careNext':{const d=s.careDialogue;if(!d)reject('진행할 대화가 없습니다.');d.line=Math.min(CARE_SCRIPT[d.hero].length-1,d.line+1);break;}
  case 'cancelCare':s.careDialogue=null;break;
  case 'calm':{
   const d=s.careDialogue;if(!canCare(s,a.hero)||d?.hero!==a.hero||d.line<CARE_SCRIPT[a.hero].length-1)reject('선택한 파트너와 대화를 마쳐 주세요.');s.heroes[a.hero].stress=0;s.heroes[a.hero].breakdown=null;s.careUsed=true;s.careDialogue=null;saveCheckpoint(s);emit(events,'calm',`${HEROES[a.hero].partnerName}와 대화를 마쳤습니다. 붕괴 극복 · 정신 부담 0.`,{hero:a.hero});break;
  }
  case 'farm':{
   if(s.phase!=='base')reject('거점에서 이전 지역으로 출발할 수 있습니다.');completeTutorial(s,events);saveCheckpoint(s);s.farmReturn={node:s.node,mode:s.mode,lane:s.lane??1,selectedStage:clone(s.selectedStage||null)};s.upgradeOffer=null;s.mode='farm';s.selectedStage=null;s.lastReward=null;s.farmCount++;beginBattle(s,s.farmCount%2?['hound','wanderer']:['hunter','breacher'],events);break;
  }
  case 'challenge':{
   if(s.phase!=='base')reject('거점에서 도전 구간으로 출발할 수 있습니다.');completeTutorial(s,events);if(s.node===7)s.mainFrontStarted=true;saveCheckpoint(s);s.upgradeOffer=null;if(s.node<routeOf(s).length-1){s.mode='route';s.selectedStage=null;s.lastReward=null;s.eventResult=null;s.phase='travel';emit(events,'travel','다음 지점을 지도에서 고르세요.');break;}s.mode='challenge';s.selectedStage=null;s.lastReward=null;s.challengeStage=0;beginBattle(s,['nightmare'],events);break;
  }
  case 'restart':{
   if(!['defeat','ending'].includes(s.phase))reject('전멸 또는 클리어 후 거점으로 돌아갈 수 있습니다.');const clearedThisCampaign=!!s.claimedEnding||s.phase==='ending',collection=clone(s.collection),retries=s.retries+(s.phase==='defeat'?1:0),checkpoint=clone(s.checkpoint);if(!checkpoint)reject('복원할 거점이 없습니다.');const restored=clone(checkpoint);for(const k of Object.keys(s))delete s[k];Object.assign(s,restored,{checkpoint,claimedEnding:clearedThisCampaign||!!restored.claimedEnding,retries,temporal:Math.min(2,Math.max(0,retries-1)),collection,history:[]});
   emit(events,'rewind','시간의 힘이 느껴집니다. 시계바늘이 거꾸로 움직입니다.',{retries,temporal:s.temporal});if(s.phase==='title')enterNode(s,events);else if(s.node===7){s.phase='base';s.healUsed=false;s.mode='route';s.battle=null;}break;
  }
  case 'newGame':{
   const next=newCampaign(s,a.seed??Date.now());for(const k of Object.keys(s))delete s[k];Object.assign(s,next);
   // After the tutorial a run always leaves from the lobby, where the party is picked.
   if(s.collection.tutorialDone){s.phase='lobby';s.runActive=false;}
   emit(events,'newGame','새로운 캠페인을 시작합니다. 동료 해금과 기록은 남아 있습니다.');break;
  }
  case 'undo':{
   if(s.phase!=='battle'||!s.battle)reject('전투 중에만 되돌릴 수 있습니다.');
   if(s.tutorial?.active)reject('튜토리얼 중에는 되돌리기를 사용할 수 없습니다.');
   if((s.battle.undoLeft||0)<=0)reject('이번 전투의 되돌리기 횟수를 모두 사용했습니다.');
   if(!s.battle.undoStack?.length)reject('되돌릴 직전 행동이 없습니다.');
   const nextLeft=s.battle.undoLeft-1,restStack=s.battle.undoStack.slice(0,-1),snap=s.battle.undoStack.at(-1);
   s.hp=snap.hp;s.shield=snap.shield;s.support=snap.support;s.rng=snap.rng;s.heroes=clone(snap.heroes);
   s.battle={...clone(snap.battle),undoStack:restStack,undoLeft:nextLeft};
   plans(s);emit(events,'undo',`직전 행동을 되돌렸습니다. (남은 횟수 ${nextLeft})`,{undoLeft:nextLeft});break;
  }
  case 'saveRecord':{
   if(!['base','ending'].includes(s.phase))reject('거점이나 원정 완료 화면에서 기록을 남길 수 있습니다.');
   s.collection.records??=[];
   const rec={
    id:`rec-${Date.now()}-${s.rng}`,
    label:a.label||`${s.party.map(id=>HEROES[id].name).join(' · ')} (${s.phase==='ending'?'클리어':'거점'})`,
    savedAt:localDate(),
    party:[...s.party],
    battlesWon:s.battlesWon||0,
    heroes:Object.fromEntries(s.party.map(id=>{
     const h=s.heroes[id];
     return [id,{level:h.level,upgrades:clone(h.upgrades||{}),sparks:clone(h.sparks||{}),equipment:clone(h.equipment||{}),deck:ownedDeck(s,id).map(c=>c.key)}];
    })),
   };
   s.collection.records=[rec,...s.collection.records].slice(0,5);
   emit(events,'recordSaved',`원정 기록을 저장했습니다: ${rec.label}`,{id:rec.id});break;
  }
  case 'deleteRecord':{
   s.collection.records=(s.collection.records||[]).filter(r=>r.id!==a.id);
   emit(events,'recordDeleted','원정 기록을 삭제했습니다.',{id:a.id});break;
  }
  case 'challengeRecord':{
   const rec=(s.collection.records||[]).find(r=>r.id===a.id);
   if(!rec)reject('불러올 원정 기록을 찾을 수 없습니다.');
   s.party=[...rec.party];
   for(const id of rec.party){
    const savedH=rec.heroes[id],h=s.heroes[id];if(!savedH||!h)continue;
    h.level=savedH.level||1;h.upgrades=clone(savedH.upgrades||{});h.sparks=clone(savedH.sparks||{});h.equipment=clone(savedH.equipment||{});
    h.stress=0;h.breakdown=null;h.retired=false;h.body=Object.fromEntries(PARTS.map(p=>[p,0]));
    if(Array.isArray(savedH.deck)&&savedH.deck.length)h.deck=savedH.deck.map((key,i)=>makeCard(s,id,key,i));
   }
   refreshMaxHp(s);s.hp=s.maxHp;clearShields(s);s.support=2;s.mode='challenge';s.challengeStage=0;s.selectedStage=null;s.lastReward=null;
   beginBattle(s,['nightmare'],events);
   emit(events,'recordChallenge',`원정 기록으로 보스 방어전에 돌입합니다: ${rec.label}`,{id:rec.id});break;
  }
  case 'returnToLobby':{
   if(['lobby','saveData'].includes(s.phase))reject('이미 로비입니다.');if(s.mode==='raid')reject('레이드 중에는 로비로 돌아갈 수 없습니다.');if(s.mode==='domain')reject('비경 중에는 「철수」로 나갑니다.');
   if(s.phase==='base'){saveCheckpoint(s);s.savedExpedition=true;}
   // v0.27: the lobby sits outside the run; leaving mid-stage keeps the exact screen to resume.
   if(s.tutorial?.active&&s.tutorial.step==='lobby-guide')s.tutorial={...s.tutorial,step:'return-guide'};
   s.resumePhase=['base','title'].includes(s.phase)?null:s.phase;s.phase='lobby';
   emit(events,'lobby','메인 로비로 귀환했습니다.');break;
  }
  case 'finishExpedition':{
   if(!s.runActive||!['ending','defeat','base','lobby'].includes(s.phase))reject('거점, 원정 완료 또는 전멸 화면에서 원정을 끝낼 수 있습니다.');if(s.tutorial?.active)reject('튜토리얼을 마친 뒤 원정을 끝낼 수 있습니다.');
   const outcome=s.phase==='ending'||s.claimedEnding?'clear':s.phase==='defeat'?'defeat':'retreat';
   s.pendingSave={outcome,mats:runMaterials(s,outcome),entries:s.party.map(hero=>({hero,entry:makeSaveEntry(s,hero,outcome,{cards:CARDS,equipment:EQUIPMENT,ownedDeck}),decision:null,replace:null}))};
   s.phase='saveData';emit(events,'saveData','원정을 마칩니다. 전투원별 세이브 데이터를 기록하세요.');break;
  }
  // v0.48 §3 거점 탈출: 클리어 판정 + 세이브 기록을 남기고 로비로. 심층 해금과 엔딩 기록은 없다.
  case 'escapeExpedition':{
   if(s.phase!=='base'||!s.runActive)reject('거점에서 탈출할 수 있습니다.');if(s.tutorial?.active||s.node===7)reject('첫 번째 생명의 거점에서는 탈출할 수 없습니다.');if(!canEscape(s))reject('이 거점에서는 탈출할 수 없습니다.');
   const base=routeOf(s)[s.node].name,esc={node:s.node,name:base};
   s.pendingSave={outcome:'escape',escape:esc,mats:runMaterials(s,'escape'),entries:s.party.map(hero=>({hero,entry:{...makeSaveEntry(s,hero,'escape',{cards:CARDS,equipment:EQUIPMENT,ownedDeck}),escape:esc},decision:null,replace:null}))};
   s.phase='saveData';emit(events,'saveData',`${base}에서 탈출합니다. 전투원별 세이브 데이터를 기록하세요.`,{escape:esc});break;
  }
  case 'keepSaveData':case 'dropSaveData':{
   const p=s.pendingSave;if(s.phase!=='saveData'||!p)reject('기록할 세이브 데이터가 없습니다.');const item=p.entries.find(x=>x.hero===a.hero);if(!item)reject('원정에 참여한 전투원을 고르세요.');
   if(a.type==='dropSaveData'){item.decision='drop';item.replace=null;break;}
   const slots=saveEntries(s,a.hero),problem=saveSlotProblem(slots,a.replace);if(problem)reject(problem);
   item.decision='keep';item.replace=slots.length>=SAVE_SLOTS?a.replace:null;break;
  }
  case 'closeExpedition':{
   const p=s.pendingSave;if(s.phase!=='saveData'||!p)reject('끝낼 원정이 없습니다.');if(p.entries.some(x=>!x.decision))reject('모든 전투원의 세이브 데이터를 기록하거나 버려 주세요.');
   for(const x of p.entries){if(x.decision!=='keep')continue;storeSaveEntry(s.collection,x.hero,x.entry,{replace:x.replace});}
   const kept=p.entries.filter(x=>x.decision==='keep').length;s.collection.tutorialDone=true;
   // v0.48: 원정이 끝나면 남는 것 — 잠재력 재료, 탈출의 클리어 판정, 완주의 심층 해금.
   {const gr=s.collection.growth,asc=s.veteran?s.ascension||0:0,gain={outcome:p.outcome,escape:p.escape||null,ascension:asc,mats:{},unlocked:null,date:localDate()};
    for(const x of p.entries){const n=p.mats??runMaterials(s,p.outcome);if(n>0){gr.mats[x.hero]=(gr.mats[x.hero]||0)+n;gain.mats[x.hero]=n;}}
    if(p.outcome==='escape')s.collection.escapes=(s.collection.escapes||0)+1;
    if(p.outcome==='clear'&&s.veteran&&asc>=gr.ascension.unlocked&&gr.ascension.unlocked<ASC_MAX){gr.ascension.unlocked=asc+1;gain.unlocked=gr.ascension.unlocked;}
    gr.lastGain=gain;}
   freshRun(s,{tutorial:false});s.runActive=false;s.phase='lobby';s.checkpoint=null;
   emit(events,'saveDataStored',kept?`세이브 데이터 ${kept}개를 기록했습니다.`:'세이브 데이터를 남기지 않고 원정을 마쳤습니다.',{kept});break;
  }
  case 'deleteSaveData':{
   if(s.phase!=='lobby')reject('로비에서 세이브 데이터를 정리할 수 있습니다.');const list=saveEntries(s,a.hero),i=list.findIndex(e=>e.id===a.id);if(i<0)reject('세이브 데이터를 찾을 수 없습니다.');{const problem=saveDeleteProblem(list[i]);if(problem)reject(problem);}list.splice(i,1);
   // v0.51 #7-1: 버리면 그 전투원의 잠재력 재료 1개.
   const gr=s.collection.growth;gr.mats[a.hero]=(gr.mats[a.hero]||0)+1;emit(events,'saveDataDeleted',`세이브 데이터를 버렸습니다 · ${HEROES[a.hero]?.name||''} 잠재력 재료 +1`,{hero:a.hero,mats:1});break;
  }
  case 'setTeamSlot':{ // v0.51 #2 · #3 · #12-1: 비경 팀 · 레이드 팀 · 프리셋(번호)의 자리 slot에 세이브 id(없으면 비우기).
   const list=teamList(s,a.team);if(!list)reject('편성할 팀을 고르세요.');const j=a.slot|0;if(j<0||j>2)reject('자리를 고르세요.');
   if(a.id){const e=findSave(s,a.id);if(!e)reject('세이브 데이터를 찾을 수 없습니다.');if(a.team==='raid'&&(s.collection.raid.used||[]).includes(e.id))reject('이미 출격한 세이브 데이터입니다. 「재도전」 전까지 다시 쓸 수 없습니다.');for(let k=0;k<3;k++)if(k!==j&&findSave(s,list[k])?.hero===e.hero)list[k]=null;}
   list[j]=a.id||null;emit(events,'teamSlot','',{team:a.team,slot:j});break;
  }
  case 'loadPreset':{
   const p=s.collection.presets?.[a.index],list=teamList(s,a.team);if(!p||!list||typeof a.team==='number')reject('불러올 프리셋을 고르세요.');
   const used=new Set(a.team==='raid'?s.collection.raid.used||[]:[]),next=teamEntries(s,p.saves).map(e=>e&&!used.has(e.id)?e.id:null);if(!next.some(Boolean))reject('쓸 수 있는 세이브 데이터가 없는 프리셋입니다.');
   list.splice(0,3,...next);emit(events,'presetLoaded',`프리셋 ${a.index+1}을 불러왔습니다.`,{index:a.index});break;
  }
  case 'saveFlag':{ // v0.51 #7-1: 즐겨찾기(fav) · 잠금(locked) 켜고 끄기. 원정 밖 어디서든.
   const e=saveEntries(s,a.hero).find(x=>x.id===a.id);if(!e)reject('세이브 데이터를 찾을 수 없습니다.');const key=a.flag==='lock'?'locked':a.flag==='fav'?'fav':null;if(!key)reject('바꿀 표시를 고르세요.');
   e[key]=!e[key];if(!e[key])delete e[key];emit(events,'saveFlag',key==='locked'?(e.locked?'잠갔습니다.':'잠금을 풀었습니다.'):(e.fav?'즐겨찾기에 넣었습니다.':'즐겨찾기에서 뺐습니다.'),{hero:a.hero,id:a.id,flag:key});break;
  }
  case 'newExpedition':{
   if(s.phase!=='lobby')reject('로비에서 새 원정을 시작할 수 있습니다.');if(s.runActive)reject('진행 중인 원정이 있습니다. 이어하거나 먼저 끝내 주세요.');
   const tutorial=!s.collection.tutorialDone,runs=(s.collection.runs||0)+1;
   if(!tutorial){const error=formationError(s,a.party);if(error)reject(error);}
   // 원정 난수 = 시드 + 원정 회차. 같은 시드의 같은 회차는 같은 지도와 같은 난수로 시작한다.
   freshRun(s,{tutorial,seed:Number.isFinite(a.seed)?a.seed:isSeed(s.collection.seed)?expeditionSeed(s.collection.seed,runs):undefined});s.collection.runs=runs;s.veteran=!tutorial&&isVeteran(s.collection);{const gr=s.collection.growth,want=Number.isInteger(a.ascension)?a.ascension:gr.ascension.picked||0;s.ascension=s.veteran?Math.max(0,Math.min(gr.ascension.unlocked,want)):0;if(s.veteran)gr.ascension.picked=s.ascension;s.map=null;ensureMap(s,routeOf(s));}if(!tutorial)deploy(s,a.party);s.runActive=true;if(tutorial&&a.prologue){s.phase='prologue';s.prologueLine=0;}else enterNode(s,events);emit(events,'newExpedition',tutorial?'새 원정을 시작합니다.':`${s.party.map(id=>HEROES[id].name).join(' · ')} 출전. ${s.veteran?(s.ascension?`심층 ${s.ascension}단계 원정을 시작합니다.`:'심화 원정을 시작합니다. 적이 더 단단하고 매섭습니다.'):'새 원정을 시작합니다.'}`,{ascension:s.ascension});break;
  }
  case 'resumeExpedition':{
   if(s.phase!=='lobby')reject('로비에서 원정으로 출발할 수 있습니다.');if(!s.runActive)reject('진행 중인 원정이 없습니다. 새 원정을 시작하세요.');
   if(s.tutorial?.active&&['lobby-guide','return-guide'].includes(s.tutorial.step))completeTutorial(s,events);
   if(s.resumePhase){s.phase=s.resumePhase;s.resumePhase=null;emit(events,'resume','원정으로 돌아왔습니다.');break;}
   if(s.savedExpedition||s.checkpoint){
    s.savedExpedition=false;s.mode='route';s.phase='base';s.battle=null;
    emit(events,'base','임시저장된 거점으로 복귀했습니다.');
   }else{
    s.mode='route';enterNode(s,events);
   }
   break;
  }
  case 'startRaid':{
   if(!RAID_AVAILABLE)reject('보스 레이드는 구현 중입니다.');if(s.phase!=='lobby')reject('로비에서 레이드에 출격할 수 있습니다.');
   // v0.27: a raid team is one to three combatants' Save Data, each from a different combatant.
   const ids=[...new Set(a.saves||[])],picked=ids.map(id=>Object.values(s.collection.saveData||{}).flat().find(e=>e.id===id)).filter(Boolean);
   if(!picked.length||picked.length!==ids.length||picked.length>3)reject('출격할 세이브 데이터를 1~3개 고르세요.');if(new Set(picked.map(e=>e.hero)).size!==picked.length)reject('한 전투원의 세이브 데이터는 하나만 고를 수 있습니다.');
   const label=picked.map(e=>HEROES[e.hero].name).join(' · '),raid=s.collection.raid;
   if(raid.cleared)reject('이미 토벌했습니다. 「재도전」으로 새 토벌을 시작하세요.');
   if(picked.some(e=>(raid.used||[]).includes(e.id)))reject('이미 출격한 세이브 데이터입니다. 「재도전」 전까지 다시 쓸 수 없습니다.');
   stashRun(s);
   s.party=picked.map(e=>e.hero);for(const e of picked)s.heroes[e.hero]=applySaveEntry({...heroState(),body:Object.fromEntries(PARTS.map(p=>[p,0]))},e);
   s.tutorial={...(s.tutorial||{}),active:false};refreshMaxHp(s);s.hp=s.maxHp;clearShields(s);s.support=2;s.mode='raid';s.lastRaidResult=null;s.temporal=0;s.selectedStage=null;
   s.raidRun={label,saves:picked.map(e=>e.id),tier:raid.tier,startPhase:raid.phase,startRemaining:raidRemaining(raid)};
   beginBattle(s,['cherubim'],events);
   {const boss=s.battle?.enemies?.[0];if(boss){boss.name=raid.bossName;boss.phase=raid.phase;boss.hp=raid.hp;boss.maxHp=raidPhaseHp(raid.tier,raid.phase);boss.ward=raidWard(raid.tier,raid.phase);boss.rage=raid.rage||0;plans(s);}}
   emit(events,'raidStart',`케루빔 레이드 · 난이도 ${raid.tier} · ${raid.phase}페이즈 · ${raid.parties+1}번째 파티 (${label})`,{tier:raid.tier,phase:raid.phase});break;
  }
  // ---- v0.48 §4 잠재력 ----
  case 'potUp':{
   if(s.phase==='battle')reject('전투 중에는 강화할 수 없습니다.');const gr=s.collection.growth,node=POT_NODES.find(n=>n.id===a.node);if(!HEROES[a.hero]||!node)reject('강화할 노드를 확인하세요.');
   const lv=potLevel(gr,a.hero,node.id);if(lv>=node.max)reject('이미 최대 레벨입니다.');if(!potOpen(gr,a.hero,node.id))reject('앞 노드를 먼저 여세요.');
   const own=gr.mats[a.hero]||0,short=Math.max(0,node.cost-own);if(short>0&&!a.common)reject(`전용 재료가 ${short}개 모자랍니다.`);if(short>gr.common)reject('공용 재화가 모자랍니다.');
   gr.mats[a.hero]=own-(node.cost-short);gr.common-=short;gr.potential[a.hero][node.id]=lv+1;refreshMaxHp(s);
   emit(events,'potUp',`${HEROES[a.hero].name} · ${node.name} Lv.${lv+1}`,{hero:a.hero,node:node.id,level:lv+1,common:short});break;
  }
  case 'potExchange':{
   const gr=s.collection.growth,n=Math.max(1,a.n|0||1),need=n*POT_RULES.exchange;if(!HEROES[a.hero])reject('전투원을 확인하세요.');if((gr.mats[a.hero]||0)<need)reject(`전용 재료 ${POT_RULES.exchange}개가 필요합니다.`);
   gr.mats[a.hero]-=need;gr.common+=n;emit(events,'potExchange',`${HEROES[a.hero].name}의 전용 재료 ${need}개 → 공용 재화 ${n}개`,{hero:a.hero,n});break;
  }
  // ---- v0.48 §5 성유물 ----
  case 'artEquip':{
   if(s.phase==='battle')reject('전투 중에는 성유물을 바꿀 수 없습니다.');const gr=s.collection.growth,art=gr.artifacts.find(x=>x.id===a.id);if(!HEROES[a.hero]||!art)reject('성유물을 확인하세요.');
   const prev=artOwner(gr,art.id);if(prev===a.hero)reject('이미 끼고 있습니다.');if(prev)gr.equipped[prev][art.slot-1]=null;gr.equipped[a.hero][art.slot-1]=art.id;
   refreshMaxHp(s);emit(events,'artEquip',`${HEROES[a.hero].name} · ${ART_SETS[art.set].name} 장착`,{hero:a.hero,id:art.id});break;
  }
  case 'artAuto':{ // 칸마다 등급 합계가 가장 높은 성유물을 끼운다(다른 전투원이 끼고 있는 것은 건드리지 않는다)
   if(s.phase==='battle')reject('전투 중에는 성유물을 바꿀 수 없습니다.');const gr=s.collection.growth;if(!HEROES[a.hero])reject('전투원을 확인하세요.');let changed=0;
   for(const slot of [1,2,3,4]){const cur=gr.equipped[a.hero][slot-1],pool=gr.artifacts.filter(x=>x.slot===slot&&[null,a.hero].includes(artOwner(gr,x.id))).sort((x,y)=>artScore(y)-artScore(x)||(y.id===cur)-(x.id===cur)||x.id-y.id);if(pool[0]&&pool[0].id!==cur&&(cur==null||artScore(pool[0])>artScore(gr.artifacts.find(x=>x.id===cur)))){gr.equipped[a.hero][slot-1]=pool[0].id;changed++;}}
   if(!changed)reject('더 나은 성유물이 없습니다.');refreshMaxHp(s);emit(events,'artEquip',`${HEROES[a.hero].name} · 성유물 ${changed}칸 장착`,{hero:a.hero,changed});break;
  }
  case 'artUnequip':{
   if(s.phase==='battle')reject('전투 중에는 성유물을 바꿀 수 없습니다.');const gr=s.collection.growth;if(!HEROES[a.hero]||!(a.slot>=1&&a.slot<=4)||gr.equipped[a.hero][a.slot-1]==null)reject('비어 있는 칸입니다.');
   gr.equipped[a.hero][a.slot-1]=null;refreshMaxHp(s);emit(events,'artUnequip',`${HEROES[a.hero].name} · 성유물 해제`,{hero:a.hero,slot:a.slot});break;
  }
  case 'artDismantle':{
   const gr=s.collection.growth,ids=[...new Set(a.ids||[])],worn=new Set(Object.values(gr.equipped).flat().filter(x=>x!=null));if(!ids.length)reject('분해할 성유물을 고르세요.');
   const list=ids.map(id=>gr.artifacts.find(x=>x.id===id));if(list.some(x=>!x))reject('성유물을 확인하세요.');if(list.some(x=>worn.has(x.id)))reject('끼고 있는 성유물은 분해할 수 없습니다.');
   const gain=list.reduce((n,x)=>n+dismantleValue(x),0);gr.artifacts=gr.artifacts.filter(x=>!ids.includes(x.id));gr.dust+=gain;emit(events,'artDismantle',`성유물 ${list.length}개 분해 · 생성 소재 +${gain}`,{count:list.length,dust:gain});break;
  }
  case 'artCraft':{
   const gr=s.collection.growth;if(!ART_SETS[a.set]||!(a.slot>=1&&a.slot<=4))reject('세트와 칸을 고르세요.');if(gr.dust<ART_RULES.craftCost)reject(`생성 소재 ${ART_RULES.craftCost}개가 필요합니다.`);
   gr.dust-=ART_RULES.craftCost;const art=rollArtifact(growthRoll(gr),{set:a.set,slot:Number(a.slot)}),melted=addArtifact(gr,art);emit(events,'artCraft',`${ART_SETS[art.set].name} 생성`,{id:art.id,melted:melted.length});break;
  }
  // ---- v0.48 §5-5 비경 · §6 방치 ----
  case 'startDomain':{startDomainRun(s,a,events);break;}
  case 'retryDomain':{ /* v0.53 §1-2 · v0.54 §1-2: 결과 닫기 + 같은 비경 · 원래 팀으로 다시 들어가기를 한 명령으로. 무엇이 유효한지는 엔진이 본다(화면은 거르지 않는다).
   원래 팀(결과에 남은 자리 그대로) 중 기록이 하나라도 없으면 출발하지 않는다. 결과를 닫고, 없는 자리를 비운 팀으로 그 비경의 팀 편성 화면에 보낸다(to:'team'). */
   const res=s.lastDomainResult;if(!res)reject('다시 할 비경 결과가 없습니다.');const id=res.id,saves=res.saves||[],party=res.party||[];
   const lost=saves.map((sid,i)=>findSave(s,sid)?null:(HEROES[party[i]]?.name||'전투원')).filter(Boolean);s.lastDomainResult=null;
   if(lost.length){s.collection.domainTeam=[0,1,2].map(i=>saves[i]&&findSave(s,saves[i])?saves[i]:null);emit(events,'domainRetryBlocked',`${lost.join(', ')}의 기록이 없어 팀을 다시 채워야 합니다.`,{id,to:'team',lost});break;}
   try{startDomainRun(s,{id,saves,now:a.now},events);}catch(err){s.collection.domainTeam=[0,1,2].map(i=>saves[i]||null);emit(events,'domainRetryBlocked',err.message,{id,to:'team'});}break;}
  case 'finishDomain':{if(s.mode!=='domain'||!s.domainRun)reject('진행 중인 비경이 없습니다.');if(farmTutorialInDomain(s))reject('튜토리얼 중에는 철수할 수 없습니다.');settleDomain(s,events,'retreat');break;}
  case 'ackDomain':{s.lastDomainResult=null;break;}
  // v0.54 §12: 기기 시계가 거꾸로 갔으면 수령 기준 시각을 지금으로 다시 잡는다(화면에 이유를 띄우지 않는다). 그대로면 아무것도 바꾸지 않는다.
  case 'idleSync':{const gr=s.collection.growth,now=Number(a.now);if(Number.isFinite(now)&&idleStatus(gr.domain.idleAt,now).rewind){gr.domain.idleAt=now;emit(events,'idleSync','',{});}break;}
  case 'claimIdle':{
   const gr=s.collection.growth,now=Number(a.now);if(!Number.isFinite(now))reject('시각을 확인하세요.');const st=idleStatus(gr.domain.idleAt,now);if(!st.active)reject('비경을 한 번 직접 돌파하면 잔불 탐사대가 출발합니다.');if(st.rewind){gr.domain.idleAt=now;emit(events,'idleSync','',{});break;} /* v0.54 §12: 시계가 거꾸로 — 받을 것 없이 기준 시각만 지금으로 */if(st.amount<=0)reject('아직 모인 소재가 없습니다.');
   gr.dust+=st.amount;gr.domain.claimed=(gr.domain.claimed||0)+st.amount;gr.domain.idleAt=st.full?now:now-st.elapsed%IDLE_RULES.everyMs;emit(events,'idleClaim',`잔불 탐사대 · 생성 소재 +${st.amount}`,{dust:st.amount});break;
  }
  case 'finishRaid':{
   if(s.mode!=='raid'||!s.raidRun)reject('진행 중인 레이드가 없습니다.');
   settleRaid(s,events,'retreat');break;
  }
  case 'resetRaidBoss':{
   // 「재도전」: 케루빔을 1페이즈 처음으로 되돌리고 모든 세이브 잠금을 푼다. 난이도는 열린 범위에서 고른다.
   if(s.mode==='raid')reject('레이드 전투 중에는 재도전할 수 없습니다.');const old=s.collection.raid,tier=Math.max(1,Math.min(old.unlocked||1,RAID_RULES.maxTier,Number(a.tier)||old.tier||1));
   s.collection.raid=newRaid(tier,{unlocked:old.unlocked,clears:old.clears,best:old.best});
   s.lastRaidResult=null;emit(events,'raidReset',`케루빔 레이드 재도전 · 난이도 ${tier}. 모든 세이브 데이터를 다시 쓸 수 있습니다.`);break;
  }
  case 'equipPending':{
   const itemKey=a.item||s.pendingEquip?.[0],item=EQUIPMENT[itemKey];
   if(!item||!s.party.includes(a.hero))reject('장착할 전리품과 대상을 확인하세요.');if(!gearUsable(itemKey,a.hero))reject(`${HEROES[item.hero].name} 전용 장비입니다.`);
   s.heroes[a.hero].equipment[item.slot]=itemKey;refreshMaxHp(s);
   const idx=(s.pendingEquip||[]).indexOf(itemKey);
   if(idx>=0)s.pendingEquip.splice(idx,1);
   emit(events,'equip',`${HEROES[a.hero].name}에게 ${item.name} 장착`,{hero:a.hero,item:itemKey});break;
  }
  case 'skipPendingEquip':{
   s.pendingEquip=[];emit(events,'equipSkip','전리품 장비를 가방에 보관했습니다.');break;
  }
  default:reject('알 수 없는 행동입니다.');
 }
}
/* v0.51 #2: 세이브 데이터 1~3개로 비경에 들어간다. 거절은 모두 상태를 바꾸기 전에 한다(retryDomain이 거절을 안내로 바꿔 쓴다). */
function startDomainRun(s,a,events){
   if(s.phase!=='lobby')reject('로비에서 비경에 들어갈 수 있습니다.');const d=DOMAINS[a.id];if(!d)reject('비경을 고르세요.');if(!domainUnlocked(s))reject('첫 원정을 마치고 세이브 데이터를 남기면 비경이 열립니다.');
   // v0.51 #2: 비경 팀도 세이브 데이터 1~3개(전투원당 하나).
   const ids=[...new Set((a.saves||[]).filter(Boolean))],picked=ids.map(id=>findSave(s,id)).filter(Boolean);
   if(picked.length!==ids.length)reject('사라진 기록이 있는 자리가 있습니다. 그 자리를 비우거나 다시 채우세요.');
   if(!picked.length||picked.length!==ids.length||picked.length>PARTY_SIZE)reject('비경에 들어갈 세이브 데이터를 1~3개 고르세요.');if(new Set(picked.map(e=>e.hero)).size!==picked.length)reject('한 전투원의 세이브 데이터는 하나만 고를 수 있습니다.');
   const party=picked.map(e=>e.hero);
   stashRun(s);s.party=party;for(const e of picked)s.heroes[e.hero]=applySaveEntry({...heroState(),body:Object.fromEntries(PARTS.map(p=>[p,0]))},e);
   s.tutorial={...(s.tutorial||{}),active:false};s.mode='domain';s.domainRun={id:d.id,stage:0,turns:0,now:Number.isFinite(a.now)?a.now:null};if(Number.isFinite(a.now)){const gr=s.collection.growth;gr.rng=((gr.rng^(Math.floor(a.now)>>>0))>>>0)||gr.rng;}s.lastDomainResult=null;s.runStats={};s.temporal=0;s.selectedStage=null;s.shield=0;s.maxHp=partyMaxHp(s);s.hp=s.maxHp;s.support=2;s.collection.domainTeam=[0,1,2].map(i=>picked[i]?.id||null);s.domainRun.saves=picked.map(e=>e.id);
   beginBattle(s,d.fights[0],events);emit(events,'domainStart',`${d.name} 진입 · ${party.map(id=>HEROES[id].name).join(' · ')}`,{id:d.id});}
export function act(state,action){
 const draft=clone(state),events=[];try{const hp0=draft.hp,max0=draft.maxHp;perform(draft,action,events);refreshMaxHp(draft);if(!['restart','undo','retry'].includes(action.type))spreadHeal(draft,draft.hp-hp0-Math.max(0,draft.maxHp-max0));}catch(e){return {ok:false,error:e.message,events:[]};}
 draft.history=[...(draft.history||[]),...events.filter(e=>!['draw','shuffle','enemyAction'].includes(e.type)&&!(e.type==='discard'&&action.type==='endTurn')).map(e=>e.text)].slice(-60);for(const k of Object.keys(state))delete state[k];Object.assign(state,draft);return {ok:true,error:null,events};
}
export function applyStress(state,hero,amount,tag=''){const events=[];stress(state,hero,amount,events,tag);return events;}
export function applyInjury(state,hero,part){const events=[];injury(state,hero,part,events);return events;}
