/* v0.48 성장 시스템 (작업 지시서 §2·§4·§5·§6·§7).
   원정이 끝나도 남는 세 축 — 성유물 · 잠재력 · 심층 각인 — 과 원정 장비의 표, 그리고 그 계산.
   이 파일은 순수한 데이터와 계산만 둔다. 상태를 바꾸는 일은 engine.js가 한다.
   수치는 §9 봇 측정 전의 잠정값이다. */

/* ---------------- §2 원정 장비 ---------------- */
export const GEAR_SLOTS=Object.freeze(['weapon','armor','accessory']);
export const GEAR_SLOT_NAME=Object.freeze({weapon:'무기',armor:'방어구',accessory:'장신구'});
export const GEAR_SLOT_STAT=Object.freeze({weapon:'atk',armor:'def',accessory:'hp'});
// 주 능력치는 등급이 정한다. 값은 고정 수치(공격력 · 방어력 · 체력).
export const GEAR_GRADES=Object.freeze({
 common:{name:'일반',atk:8,def:5,hp:30,cost:30},
 rare:{name:'희귀',atk:14,def:9,hp:55,cost:55},
 elite:{name:'정예',atk:22,def:14,hp:85,cost:0},
});
const g=(name,slot,grade,icon,desc,fx,hero=null)=>({name,slot,grade,rarity:grade,icon:`${slot}/${icon}`,desc,fx,hero,cost:GEAR_GRADES[grade].cost,main:GEAR_GRADES[grade][GEAR_SLOT_STAT[slot]]});
/* fx: 착용자 기준. 기본 카드에 걸린 효과는 두지 않는다(§0-3).
   옛 6종(emberLance · dawnSeal · plainSpear · frostEdge · wardCharm · calmRibbon)은 같은 키로 새 체계에 옮겼다. */
export const GEAR=Object.freeze({
 // 무기 — 공격력
 plainSpear:g('정찰용 검','weapon','common',9,'턴의 첫 카드가 공격 카드면 피해 +10%.',{firstCardPct:10}),
 oathBlade:g('빛바랜 서약검','weapon','common',11,'치명 확률 +4%.',{cr:.04}),
 patrolRifle:g('순찰 소총','weapon','common',3,'카드를 버릴 때 무작위 적에게 피해 20% (턴당 2회).',{discardHit:20,discardCap:2}),
 ringFocus:g('고리 촉매','weapon','common',18,'비용 0 카드의 피해 +15%.',{zeroPct:15}),
 handCannon:g('휴대 포신','weapon','common',4,'비용 2 이상 카드의 피해 +8%.',{bigCardPct:8}),
 frostEdge:g('얼음빛 날','weapon','rare',17,'서리 파편 추가공격 피해 +40%.',{frostPct:40},'lohen'),
 drakeCleaver:g('용사냥꾼의 대검','weapon','rare',13,'추적흔 상한 +3.',{trackCap:3},'kinich'),
 judgeSpear:g('심판자의 창','weapon','rare',16,'전투를 의식의 판정 +1로 시작한다.',{verdictStart:1},'cyno'),
 nightBow:g('밤그림자 활','weapon','rare',22,'턴의 첫 카드가 공격 카드면 피해 +30%.',{firstCardPct:30}),
 emberLance:g('잔불의 창','weapon','elite',5,'적을 처치하면 행동력 +1 (턴당 1회). 전투의 첫 공격은 반드시 치명.',{killAp:1,firstCrit:true}),
 overheatBlade:g('과열 기관검','weapon','elite',14,'공격력 +30%. 대신 매 턴 정신부담 +3.',{atkPct:30,stressTurn:3}),
 goldenBow:g('황금 사냥활','weapon','elite',24,'치명 확률 +8%. 치명이 터지면 1장 드로우 (턴당 1회).',{cr:.08,critDraw:1}),
 // 방어구 — 방어력
 travelPoncho:g('여행자의 판초','armor','common',7,'전투에서 이기면 공용 체력 2% 회복.',{winHeal:2}),
 marchBoots:g('행군 장화','armor','common',14,'비용 0 카드를 쓰면 보호막 (방어력 기반 20%).',{zeroShield:20}),
 windCloak:g('바람막이 망토','armor','common',13,'받는 정신부담 10% 감소.',{stressCut:.1}),
 snowBoots:g('설원 장화','armor','common',10,'상흔 한계 +10%.',{scarLimit:10}),
 tealCoat:g('청록 겉옷','armor','common',1,'이 전투원이 만드는 보호막 +8%.',{shieldPct:8}),
 magicianSuit:g('마술사의 정장','armor','rare',4,'「마술 모자」를 만들 때마다 보호막 (방어력 기반 40%).',{hatShield:40},'lyney'),
 fangMantle:g('송곳니 망토','armor','rare',11,'보호막이 깨질 때 공격한 적에게 반격 (방어력 기반 피해 120%, 턴당 1회).',{breakCounter:120}),
 sunVest:g('태양 문장 조끼','armor','rare',9,'협공 피해 +40%.',{assistPct:40},'durin'),
 starCape:g('별무늬 케이프','armor','rare',2,'턴 시작 시 보호막 (방어력 기반 40%).',{turnShield:40}),
 silverPlate:g('은빛 판금 갑옷','armor','elite',12,'이 전투원이 만드는 보호막 +20%. 보호막으로 공격을 전부 막으면 1장 드로우 (턴당 1회).',{shieldPct:20,blockDraw:1}),
 northCoat:g('북방의 털외투','armor','elite',6,'되비춤 피해 +50%. 이 전투원이 만드는 보호막 +10%.',{reflectPct:50,shieldPct:10},'illuga'),
 goldVestment:g('황금 제의','armor','elite',3,'손패 상한 -2. 대신 이 전투원의 카드를 뽑는 스킬 카드는 비용 0.',{handCap:-2,freeDraw:true}),
 // 장신구 — 체력
 wardCharm:g('수호 부적','accessory','common',15,'전투 시작 시 보호막 (방어력 기반 100%).',{startShield:100}),
 calmRibbon:g('안정의 매듭','accessory','common',9,'받는 정신부담 20% 감소.',{stressCut:.2}),
 leatherGloves:g('가죽 장갑','accessory','common',14,'치명 피해 +10%.',{cd:.1}),
 duckBag:g('오리 가방','accessory','common',7,'전투 보상 모라 +15%.',{goldPct:15}),
 rubyRing:g('홍옥 반지','accessory','common',13,'치명 확률 +4%.',{cr:.04}),
 cardFan:g('트럼프 부채','accessory','rare',2,'카드를 버릴 때 무작위 적에게 피해 40% (턴당 3회).',{discardHit:40,discardCap:3}),
 clockRose:g('태엽 장미','accessory','rare',6,'「여분의 태엽」을 쓰면 1장 드로우.',{springDraw:1},'jahoda'),
 boxingGloves:g('권투 글러브','accessory','rare',12,'전투를 이길 때마다 공격력 +1% (이번 원정, 최대 15%).',{growAtk:15}),
 mechGloves:g('기계 장갑','accessory','rare',1,'전투 시작 시 1장 더 뽑는다.',{startDraw:1}),
 dawnSeal:g('여명의 인장','accessory','elite',10,'전투 시작 시 보호막 (방어력 기반 200%). 받는 정신부담 15% 감소.',{startShield:200,stressCut:.15}),
 starWatch:g('별시계','accessory','elite',5,'전투 첫 턴 행동력 +1. 전투 시작 시 파트너 지원 게이지 +1.',{firstAp:1,supportStart:1}),
 maskBall:g('가면무도회의 가면','accessory','elite',8,'치명 확률 +8%, 치명 피해 +15%.',{cr:.08,cd:.15}),
 // v0.55 §12: 신규 전투원 전용 장비(각 1개, 희귀). 아이콘은 기존 것에서 임시로 골랐다.
 itzpapaDoll:g('이츠파파 인형','accessory','rare',6,'별가루가 발동할 때 보호막 (방어력 기반 60%).',{starShield:60},'citlali'),
 frostCoat:g('상서로운 서리 외투','armor','rare',13,'반격 피해 +40%.',{counterPct:40},'ganyu'),
 thicketBow:g('덤불숲 사냥 활','weapon','rare',24,'「쿠일레인 안바르」가 회수될 때 대상에게 균열 1.',{boomerangCrack:1},'collei'),
});
export const GEAR_KEYS=Object.freeze(Object.keys(GEAR));
export const gearIcon=key=>GEAR[key]?`./assets/gear/${GEAR[key].icon}.webp`:'';
export function gearMainText(key){const e=GEAR[key];if(!e)return '';return `${{atk:'공격력',def:'방어력',hp:'체력'}[GEAR_SLOT_STAT[e.slot]]} +${e.main}`;}
export function gearUsable(key,hero){const e=GEAR[key];return !!e&&(!e.hero||e.hero===hero);}
/* 3택 1 제시. roll() ∈ [0,1). 정예 전리품은 희귀 60 · 정예 40, 그 밖(사건 · 상점)은 일반 60 · 희귀 40.
   편성에 없는 전투원의 전용 장비와 이미 가진 장비는 빼고, 모자라면 가진 것도 다시 낸다. */
export const GEAR_ODDS=Object.freeze({elite:[['rare',.6],['elite',.4]],normal:[['common',.6],['rare',.4]]});
export function rollGearOffer(roll,{party=[],owned=[],elite=false,n=3}={}){
 const odds=GEAR_ODDS[elite?'elite':'normal'],out=[];
 const pool=(grade,strict)=>GEAR_KEYS.filter(k=>GEAR[k].grade===grade&&(!GEAR[k].hero||party.includes(GEAR[k].hero))&&!out.includes(k)&&(!strict||!owned.includes(k)));
 for(let i=0;i<n;i++){
  let r=roll(),grade=odds[odds.length-1][0];for(const [k,w] of odds){if(r<w){grade=k;break;}r-=w;}
  let list=pool(grade,true);if(!list.length)list=odds.flatMap(([k])=>pool(k,true));if(!list.length)list=odds.flatMap(([k])=>pool(k,false));if(!list.length)break;
  out.push(list[Math.floor(roll()*list.length)]);
 }
 return out;
}
// 옛 저장(무기 · 장신구 두 칸)을 세 칸으로. 전용 장비를 다른 전투원이 끼고 있으면 가장 가까운 장비로 바꾼다.
export const GEAR_FALLBACK=Object.freeze({frostEdge:'nightBow',drakeCleaver:'handCannon',judgeSpear:'nightBow',magicianSuit:'marchBoots',sunVest:'tealCoat',northCoat:'silverPlate',clockRose:'mechGloves'});
export function migrateEquipment(eq,hero){
 const out={weapon:null,armor:null,accessory:null};
 for(const slot of GEAR_SLOTS){let key=eq?.[slot]||null;if(key&&!GEAR[key])key=null;if(key&&GEAR[key].slot!==slot)key=null;if(key&&hero&&!gearUsable(key,hero))key=GEAR_FALLBACK[key]||null;out[slot]=key;}
 return out;
}

/* ---------------- §5 성유물 ---------------- */
export const ART_SETS=Object.freeze({
 A:{name:'길을 잃어버린 유산',two:'치명 확률 +10%',four:'비용 2 이상 카드의 치명 확률 +20%'},
 B:{name:'황금 변주',two:'치명 피해 +20%',four:'비용 1 이하 카드의 치명 피해 +35%'},
 C:{name:'바람의 연회',two:'공격력 +12%',four:'카드가 소멸하면 이번 턴 공격 카드 피해 +20% (최대 2중첩)'},
 D:{name:'주조자의 심장',two:'피해 · 보호막 · 치유량 +12%',four:'한 공격 카드로 2번 이상 때리면 이번 턴 공격 피해 +10% (턴당 2회)'},
 E:{name:'메아리숲의 자애',two:'방어력 +12%',four:'보호막이 남아 있으면 주는 피해 +20%'},
 F:{name:'향락의 기원',two:'최대 체력 +12%',four:'손패가 4장 이상이면 공격 카드 피해 +20%'},
});
export const ART_SET_KEYS=Object.freeze(Object.keys(ART_SETS));
export const ART_SLOTS=Object.freeze([1,2,3,4]);
export const ART_SLOT_NAME=Object.freeze({1:'꽃',2:'깃털',3:'시계',4:'장식'});
export const ART_RULES=Object.freeze({flatAtk:20,flatDef:15,mainPct:15,mainCr:20,mainCd:40,storage:300,craftCost:100,dismantleBase:20,
 set2:{A:{cr:10},B:{cd:20},C:{atk:12},D:{all:12},E:{def:12},F:{hp:12}},
 set4:{A:{bigCr:20},B:{smallCd:35},C:{exhaustPct:20,exhaustMax:2},D:{multiPct:10,multiMax:2},E:{shieldPct:20},F:{handPct:20,handMin:4}}});
export const ART_STATS=Object.freeze(['atk','def','hp','cd','cr']);
export const ART_STAT_NAME=Object.freeze({atkFlat:'공격력',defFlat:'방어력',atk:'공격력',def:'방어력',hp:'체력',cr:'치명 확률',cd:'치명 피해'});
// 보조 옵션 수치 구간 = 등급.
export const ART_SUB_RANGE=Object.freeze({cr:{B:[2,6],A:[7,10],S:[11,12]},cd:{B:[4,12],A:[13,20],S:[21,24]},atk:{B:[2,5],A:[6,8],S:[9,10]},def:{B:[2,5],A:[6,8],S:[9,10]},hp:{B:[2,5],A:[6,8],S:[9,10]}});
export const ART_GRADE_SCORE=Object.freeze({S:3,A:2,B:1});
export function subGrade(k,v){const r=ART_SUB_RANGE[k];return v>=r.S[0]?'S':v>=r.A[0]?'A':'B';}
export const artScore=a=>(a?.subs||[]).reduce((n,x)=>n+ART_GRADE_SCORE[subGrade(x.k,x.v)],0);
export const dismantleValue=a=>ART_RULES.dismantleBase+artScore(a);
export const ART_MAIN_POOL=Object.freeze({1:['atkFlat'],2:['defFlat'],3:['atk','def','hp'],4:['atk','def','hp','cr','cd']});
export const artMainValue=k=>k==='atkFlat'?ART_RULES.flatAtk:k==='defFlat'?ART_RULES.flatDef:k==='cr'?ART_RULES.mainCr:k==='cd'?ART_RULES.mainCd:ART_RULES.mainPct;
export const artMainText=a=>`${ART_STAT_NAME[a.main]} +${artMainValue(a.main)}${a.main.endsWith('Flat')?'':'%'}`;
export const artIcon=a=>`./assets/artifacts/${a.set}-${a.slot}.webp`;
export const artName=a=>`${ART_SETS[a.set].name} · ${ART_SLOT_NAME[a.slot]}`;
/* 성유물 하나를 굴린다. 보조는 늘 '주 옵션을 뺀 나머지 네 종'이고 수치만 구간 전체에서 고르게 뽑는다. */
export function rollArtifact(roll,{set,slot,id}={}){
 set??=ART_SET_KEYS[Math.floor(roll()*ART_SET_KEYS.length)];slot??=1+Math.floor(roll()*4);
 const pool=ART_MAIN_POOL[slot],main=pool[Math.floor(roll()*pool.length)],same=main.replace('Flat','');
 const subs=ART_STATS.filter(k=>k!==same).map(k=>{const r=ART_SUB_RANGE[k],lo=r.B[0],hi=r.S[1];return {k,v:lo+Math.floor(roll()*(hi-lo+1))};});
 return {id,set,slot,main,subs};
}
export function validArtifact(a){return !!a&&!!ART_SETS[a.set]&&ART_SLOTS.includes(a.slot)&&ART_MAIN_POOL[a.slot].includes(a.main)&&Array.isArray(a.subs)&&a.subs.length===4&&a.subs.every(x=>ART_SUB_RANGE[x.k]&&x.k!==a.main.replace('Flat','')&&x.v>=ART_SUB_RANGE[x.k].B[0]&&x.v<=ART_SUB_RANGE[x.k].S[1])&&new Set(a.subs.map(x=>x.k)).size===4;}
export function setCounts(arts){const n={};for(const a of arts||[])if(a)n[a.set]=(n[a.set]||0)+1;return n;}

/* ---------------- §5-5 비경 · §6 방치 ---------------- */
export const DOMAINS=Object.freeze({
 1:{id:1,name:'잃어버린 유산의 회랑',sets:['A','B'],realm:'abyss',fights:[['hunter','breacher']],desc:'치명에 기대는 이들의 유물이 잠든 회랑.'},
 2:{id:2,name:'바람이 머무는 숲',sets:['C','E'],realm:'abyss',fights:[['mimic','hunter']],desc:'연회의 잔과 메아리가 남은 숲.'},
 3:{id:3,name:'주조자의 화덕',sets:['D','F'],realm:'celestial',fights:[['breacher','mimic']],desc:'식지 않는 화덕과 향락의 흔적.'},
});
export const DOMAIN_RULES=Object.freeze({dropMin:2,dropMax:3,hp:1.15,damage:1.1});
export const IDLE_RULES=Object.freeze({per:40,everyMs:30*60*1000,capMs:17*60*60*1000});
/* 방치 보상. last: 마지막 수령 시각(ms), now: 지금. 17시간을 넘겼으면 17시간에서 멈춘다.
   v0.54 §12: 기기 시계가 거꾸로 갔으면(now < last) 쌓인 양 0 — rewind:true를 돌려주고, 엔진(idleSync · claimIdle)이 수령 기준 시각을 지금으로 다시 잡는다. */
export function idleStatus(last,now){
 if(!Number.isFinite(last)||last<=0)return {active:false,elapsed:0,amount:0,full:false,nextMs:IDLE_RULES.everyMs,leftMs:IDLE_RULES.capMs};
 let elapsed=now-last;const rewind=Number.isFinite(elapsed)&&elapsed<0;if(rewind)elapsed=0;else if(!Number.isFinite(elapsed)||elapsed>IDLE_RULES.capMs)elapsed=IDLE_RULES.capMs;
 const ticks=Math.floor(elapsed/IDLE_RULES.everyMs),full=elapsed>=IDLE_RULES.capMs;
 return {active:true,rewind,elapsed,amount:ticks*IDLE_RULES.per,full,nextMs:full?0:IDLE_RULES.everyMs-elapsed%IDLE_RULES.everyMs,leftMs:IDLE_RULES.capMs-elapsed,max:Math.floor(IDLE_RULES.capMs/IDLE_RULES.everyMs)*IDLE_RULES.per};
}

/* ---------------- §4 잠재력 ---------------- */
export const POT_NODES=Object.freeze([
 {id:'n1',no:'1',name:'번뜩임 보너스',max:1,cost:2,big:true},
 {id:'n2',no:'2',name:'각성 카드 강화',max:10,cost:1},
 {id:'n3',no:'3',name:'고유 카드 강화',max:10,cost:1},
 {id:'n4',no:'4',name:'고유 카드 숙련',max:1,cost:5,big:true},
 {id:'n5',no:'5',name:'능력치 숙련 Ⅰ',max:5,cost:2},
 {id:'n5a',no:'5-1',name:'시작 특기 카드 숙련',max:1,cost:5,big:true},
 {id:'n5b',no:'5-2',name:'잔불 각성 적응',max:1,cost:4,big:true},
 {id:'n6',no:'6',name:'능력치 숙련 Ⅱ',max:5,cost:2},
 {id:'n7',no:'7',name:'고유 능력치 강화',max:1,cost:8,big:true},
 {id:'n8',no:'8',name:'파트너 강화',max:3,cost:4,big:true},
]);
export const POT_IDS=Object.freeze(POT_NODES.map(n=>n.id));
export const POT_RULES=Object.freeze({cardPer:2,statPer:1.6,crPer:2,cdPer:4,starterPct:5,starterOver:5,sparkChance:.25,specBase:5,specPer:2,specStep:10,specMax:10,exchange:3,
 supportPer:10,passivePer:25,rewardClear:3,rewardFail:1,rewardEscape:{11:1,18:2,23:2},ascPer:3});
const pct=n=>`${n}%`;
/* 전투원별 (§4-3). n4: 대표 고유 카드, n5·n6: 능력치, n5a: 시작 특기 카드, n7: 기준을 넘으면 붙는 특기 피해.
   v0.54 §7-4: 기준(th)은 그 능력치의 기본값 × 1.3을 10 단위로 올린 값(engine.js ROLE_STATS 기준). 기본값을 바꾸면 같이 바꾼다 — tests/v54가 맞춰 본다. */
export const POT_HERO=Object.freeze({
 lohen:{n4:{card:'l_breach',text:'「빙열 돌파」: 서리 파편을 3장 이상 버리면 1장 드로우.'},n5:'cr',n6:'atk',n5a:{card:'l_pierce',stat:'atk',th:150,text:'「서릿발 관통」 피해 +5%. 공격력이 150을 넘으면 +5% 더.'},n7:{stat:'atk',th:150,what:'버려진 카드의 추가공격 피해'}},
 durin:{n4:{card:'d_hand',text:'「공명하는 손」: 연계 발동이 턴당 1회 → 2회.'},n5:'cr',n6:'atk',n5a:{card:'d_wave',stat:'atk',th:130,text:'「흑염의 날개」 피해 +5%. 공격력이 130을 넘으면 +5% 더.'},n7:{stat:'atk',th:130,what:'전체 공격 피해'}},
 illuga:{n4:{card:'i_riposte',text:'「빛의 응수」: 소모한 보호막의 30%를 돌려받는다.'},n5:'def',n6:'hp',n5a:{card:'i_counter',stat:'def',th:110,text:'「되비추는 빛」 보호막 +5%. 방어력이 110을 넘으면 +5% 더.'},n7:{stat:'def',th:110,what:'되비춤 피해'}},
 jahoda:{n4:{card:'j_reserve',text:'「예비 동력」: 보존되면 1장 드로우 추가.'},n5:'atk',n6:'hp',n5a:{card:'j_wind',stat:'atk',th:100,text:'「태엽 감기」: 공격력이 100을 넘으면 전투마다 첫 사용에 행동력 +1 · 1장 드로우.'},n7:{stat:'def',th:80,what:'행동력을 회복한 턴의 아군 공격 피해'}},
 kinich:{n4:{card:'k_fist',text:'「맹렬한 주먹」: 추적흔 5 이상이면 2회 타격.'},n5:'cd',n6:'atk',n5a:{card:'k_loop',stat:'atk',th:150,text:'「고리 선회」 피해 +5%. 공격력이 150을 넘으면 +5% 더.'},n7:{stat:'atk',th:150,what:'연타 카드 피해'}},
 lyney:{n4:{card:'y_cane',text:'「지팡이 묘기」: 「마술 모자」를 1장 → 2장 생성.'},n5:'atk',n6:'hp',n5a:{card:'y_trick',stat:'atk',th:120,text:'「카드 마술」: 공격력이 120을 넘으면 1장 더 드로우.'},n7:{stat:'atk',th:120,what:'생성 카드 피해'}},
 cyno:{n4:{card:'c_claw',text:'「검은 발톱」: 의식의 판정 +1.'},n5:'atk',n6:'hp',n5a:{card:'c_judgment',stat:'atk',th:150,text:'「심판」 피해 +5%. 공격력이 150을 넘으면 +5% 더.'},n7:{stat:'atk',th:150,what:'「심판」 피해'}},
 // v0.55 §10: 기준값은 v0.54 규칙(기본값 × 1.3을 10 단위로 올림) — 같은 역할의 야호다 · 일루가 · 리니와 같은 값.
 citlali:{n4:{card:'ct_rain',text:'「흑요석 비」: 맞힌 적 1명당 회복 25% → 50%.'},n5:'def',n6:'hp',n5a:{card:'ct_bless',stat:'def',th:80,text:'「별빛 축원」 회복 +5%. 방어력이 80을 넘으면 +5% 더.'},n7:{stat:'def',th:80,what:'별가루가 발동할 때의 회복량'}},
 ganyu:{n4:{card:'g_bloom',text:'「서리꽃 개화」: 쓴 뒤 서리꽃 1을 남긴다.'},n5:'def',n6:'hp',n5a:{card:'g_qilin',stat:'def',th:110,text:'「기린의 수호」 보호막 +5%. 방어력이 110을 넘으면 +5% 더.'},n7:{stat:'def',th:110,what:'반격 피해'}},
 collei:{n4:{card:'co_mark',text:'「숲의 표식」: 턴 시작 균열 2 → 3.'},n5:'atk',n6:'hp',n5a:{card:'co_boomerang',stat:'atk',th:120,text:'「쿠일레인 안바르」 피해 +5%. 공격력이 120을 넘으면 +5% 더.'},n7:{stat:'atk',th:120,what:'위축 상태인 적에게 주는 피해'}},
});
const STAT_WORD={atk:'공격력',def:'방어력',hp:'체력',cr:'치명 확률',cd:'치명 피해'};
export function potStatPer(k){return k==='cr'?POT_RULES.crPer:k==='cd'?POT_RULES.cdPer:POT_RULES.statPer;}
export function potNodeText(hero,id){
 const h=POT_HERO[hero];if(!h)return '';
 switch(id){
  case 'n1':return '원정을 시작할 때, 전술 각성이 붙은 이 전투원의 고유 카드 1장을 무작위로 얻는다.';
  case 'n2':return `전술 각성이 붙은 카드의 피해 · 보호막 · 치유 +${POT_RULES.cardPer}% / Lv.`;
  case 'n3':return `고유 카드의 피해 · 보호막 · 치유 +${POT_RULES.cardPer}% / Lv.`;
  case 'n4':return h.n4.text+' 어떤 전술 각성 갈래에도 붙는다.';
  case 'n5':return `${STAT_WORD[h.n5]} +${potStatPer(h.n5)}% / Lv.`;
  case 'n5a':return h.n5a.text;
  case 'n5b':return `전술 각성에서 잔불 각성(✦)이 붙어 나올 확률 +${Math.round(POT_RULES.sparkChance*100)}%.`;
  case 'n6':return `${STAT_WORD[h.n6]} +${potStatPer(h.n6)}% / Lv.`;
  case 'n7':return `${STAT_WORD[h.n7.stat]}이 ${h.n7.th}을 넘으면 ${h.n7.what} +${POT_RULES.specBase}%. 넘는 ${POT_RULES.specStep}마다 +${POT_RULES.specPer}% (최대 +${POT_RULES.specMax}% 추가).`;
  case 'n8':return `Lv1 파트너 지원 스킬의 피해 · 보호막 · 치유 +${POT_RULES.supportPer}%. Lv2 파트너 패시브의 수치 효과 +${POT_RULES.passivePer}%. Lv3 두 효과가 한 번 더 붙는다. 횟수 · 턴 제한은 늘지 않는다.`;
 }
 return '';
}
export const emptyPotential=()=>Object.fromEntries(POT_IDS.map(id=>[id,0]));
export function potLevel(growth,hero,id){return growth?.potential?.[hero]?.[id]||0;}
// 앞 노드를 Lv1만 열면 다음 노드가 열린다.
export function potOpen(growth,hero,id){const i=POT_IDS.indexOf(id);return i===0||(i>0&&potLevel(growth,hero,POT_IDS[i-1])>=1);}
export const POT_TOTAL=Object.freeze({levels:POT_NODES.reduce((n,x)=>n+x.max,0),mats:POT_NODES.reduce((n,x)=>n+x.max*x.cost,0)});
// 파트너 강화 Lv → 지원 스킬 배율, 패시브 수치 배율.
export function partnerBoost(growth,hero){const lv=potLevel(growth,hero,'n8');return {lv,support:1+(lv>=1?POT_RULES.supportPer:0)/100+(lv>=3?POT_RULES.supportPer:0)/100,passive:1+(lv>=2?POT_RULES.passivePer:0)/100+(lv>=3?POT_RULES.passivePer:0)/100};}
// 고유 능력치 강화(7번): 기준을 넘으면 +5%, 넘는 10마다 +2% (최대 +10% 추가). 반환은 %.
export function specBonus(growth,hero,stats){
 if(potLevel(growth,hero,'n7')<1)return 0;const n=POT_HERO[hero]?.n7;if(!n)return 0;const over=(stats?.[n.stat]||0)-n.th;if(!(over>0))return 0;
 return POT_RULES.specBase+Math.min(POT_RULES.specMax,Math.floor(over/POT_RULES.specStep)*POT_RULES.specPer);
}
export function starterBonus(growth,hero,stats){
 if(potLevel(growth,hero,'n5a')<1)return {pct:0,over:false};const n=POT_HERO[hero]?.n5a;if(!n)return {pct:0,over:false};const over=(stats?.[n.stat]||0)>n.th;
 return {pct:POT_RULES.starterPct+(over?POT_RULES.starterOver:0),over,card:n.card};
}

/* ---------------- §7 심층 ---------------- */
export const ASC_MAX=10;
/* v0.54 §11: 적 체력은 심층 단계마다 곱으로 늘어난다 — 배율 (1 + hpGrowth)^단계. 심화 원정 기본(체력 +20% · 공격력 +15%)은 그대로 두고 그 위에 곱한다.
   옛 1단계 · 9단계 「적 체력 +10%」는 이 규칙으로 흡수, 9단계 자리는 「적 공격력 +10%(누적 +20%)」. hpGrowth는 §7 뒤 봇 측정으로 정함(8 · 10 · 12% 후보). */
export const ASC_RULES=Object.freeze({imprint:.04,hpGrowth:.12,atkStep:.1,shop:.2,heal:10,stress:.25});
const ascPct=x=>Math.round(x*100);
export const ASCENSION=Object.freeze([
 {lv:0,text:'심화 원정: 적 체력 +20% · 공격력 +15%'},
 {lv:1,text:`적 체력이 단계마다 ${ascPct(ASC_RULES.hpGrowth)}% 늘어난다(누적)`},
 {lv:2,text:'정예 출현 +1'},
 {lv:3,text:'상점 가격 +20%'},
 {lv:4,text:'적 공격력 +10%'},
 {lv:5,text:'거점 회복 -10%p'},
 {lv:6,text:'원정 보스가 고유 기믹을 강화판으로 사용'},
 {lv:7,text:'막지 못한 피격의 정신부담 +25%'},
 {lv:8,text:'시작 시 무작위 전투원 1명 경상 1곳'},
 {lv:9,text:'적 공격력 +10% (누적 +20%)'},
 {lv:10,text:'마지막에 보스 2연전'},
]);
// 누적 조건. lv는 고른 심층 단계(0 = 심화 원정 그대로). hp는 (1 + hpGrowth)^lv 그대로(반올림하지 않음 — 적 체력에서 반올림).
export function ascMods(lv=0){lv=Math.max(0,Math.min(ASC_MAX,lv|0));const r2=x=>Math.round(x*100)/100;return {lv,hp:Math.pow(1+ASC_RULES.hpGrowth,lv),damage:r2(1+(lv>=4?ASC_RULES.atkStep:0)+(lv>=9?ASC_RULES.atkStep:0)),extraElite:lv>=2?1:0,shop:1+(lv>=3?ASC_RULES.shop:0),healCut:lv>=5?ASC_RULES.heal:0,bossPlus:lv>=6,hitStress:1+(lv>=7?ASC_RULES.stress:0),startInjury:lv>=8,doubleBoss:lv>=10};}
// 심층 선택 화면의 누적 배율 한 줄(예: 「적 체력 ×2.59 · 공격력 ×1.2」).
export const ascMulLine=lv=>{const m=ascMods(lv);return `적 체력 ×${(Math.round(m.hp*100)/100).toFixed(2)} · 공격력 ×${m.damage}`;};
export const imprintMul=lv=>1+ASC_RULES.imprint*Math.max(0,lv|0);
export const ascMatBonus=lv=>Math.floor(Math.max(0,lv|0)/POT_RULES.ascPer);

/* ---------------- 저장되는 성장 상태 (s.collection.growth) ---------------- */
export const GROWTH_VERSION=1;
export function newGrowth(heroes=[]){
 return {v:GROWTH_VERSION,mats:Object.fromEntries(heroes.map(id=>[id,0])),common:0,potential:Object.fromEntries(heroes.map(id=>[id,emptyPotential()])),
  artifacts:[],equipped:Object.fromEntries(heroes.map(id=>[id,[null,null,null,null]])),artSeq:0,dust:0,rng:0x9e3779b9,
  domain:{clears:{},idleAt:0,claimed:0},ascension:{unlocked:0,picked:0},lastGain:null};
}
export function normalizeGrowth(gr,heroes=[]){
 const base=newGrowth(heroes);if(!gr||typeof gr!=='object')return base;
 const out={...base,...gr,v:GROWTH_VERSION};out.mats={...base.mats,...(gr.mats||{})};out.potential={...base.potential};
 for(const id of heroes){out.potential[id]={...emptyPotential(),...(gr.potential?.[id]||{})};for(const n of POT_NODES)out.potential[id][n.id]=Math.max(0,Math.min(n.max,out.potential[id][n.id]|0));out.mats[id]=Math.max(0,out.mats[id]|0);}
 out.common=Math.max(0,out.common|0);out.dust=Math.max(0,out.dust|0);out.artSeq=Math.max(0,out.artSeq|0);out.rng=(Number(out.rng)>>>0)||base.rng;
 out.artifacts=(Array.isArray(gr.artifacts)?gr.artifacts:[]).filter(a=>validArtifact(a)&&a.id!=null);
 const ids=new Set(out.artifacts.map(a=>a.id)),taken=new Set();out.equipped={...base.equipped};
 for(const id of heroes){const row=Array.isArray(gr.equipped?.[id])?gr.equipped[id]:[];out.equipped[id]=ART_SLOTS.map(slot=>{const aid=row[slot-1],a=out.artifacts.find(x=>x.id===aid);if(a&&a.slot===slot&&ids.has(aid)&&!taken.has(aid)){taken.add(aid);return aid;}return null;});}
 out.domain={clears:{...(gr.domain?.clears||{})},idleAt:Number(gr.domain?.idleAt)||0,claimed:Math.max(0,gr.domain?.claimed|0)};
 out.ascension={unlocked:Math.max(0,Math.min(ASC_MAX,gr.ascension?.unlocked|0)),picked:Math.max(0,Math.min(ASC_MAX,gr.ascension?.picked|0))};out.ascension.picked=Math.min(out.ascension.picked,out.ascension.unlocked);
 return out;
}
export function growthRoll(gr){return ()=>{gr.rng=(gr.rng+0x6d2b79f5)>>>0;let t=gr.rng;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export const equippedArts=(gr,hero)=>(gr?.equipped?.[hero]||[]).map(id=>id==null?null:(gr.artifacts||[]).find(a=>a.id===id)||null);
export function artOwner(gr,id){for(const [hero,row] of Object.entries(gr?.equipped||{}))if(row.includes(id))return hero;return null;}

/* ---------------- 최종 능력치 ----------------
   최종 = (기본 × (1 + %합) + 고정) × 심층 각인. 성유물 · 잠재력은 지금 값, 장비 · 각인은 그 원정(세이브)의 값. */
export function finalStats(base,{growth=null,hero=null,equipment=null,gearWins=0,imprint=0}={}){
 const p={atk:0,def:0,hp:0},flat={atk:0,def:0,hp:0};let cr=base.cr||0,cd=base.cd||0;const arts=hero?equippedArts(growth,hero):[],sets=setCounts(arts);
 for(const a of arts){if(!a)continue;const v=artMainValue(a.main);if(a.main==='atkFlat')flat.atk+=v;else if(a.main==='defFlat')flat.def+=v;else if(a.main==='cr')cr+=v/100;else if(a.main==='cd')cd+=v/100;else p[a.main]+=v;
  for(const x of a.subs){if(x.k==='cr')cr+=x.v/100;else if(x.k==='cd')cd+=x.v/100;else p[x.k]+=x.v;}}
 for(const [k,n] of Object.entries(sets)){if(n<2)continue;const t=ART_RULES.set2[k];if(t.cr)cr+=t.cr/100;if(t.cd)cd+=t.cd/100;for(const q of ['atk','def','hp'])if(t[q])p[q]+=t[q];}
 if(hero&&growth){const h=POT_HERO[hero];for(const node of ['n5','n6']){const k=h?.[node],lv=potLevel(growth,hero,node);if(!k||!lv)continue;const v=potStatPer(k)*lv;if(k==='cr')cr+=v/100;else if(k==='cd')cd+=v/100;else p[k]+=v;}}
 const fx=gearFx(equipment,hero);
 for(const slot of GEAR_SLOTS){const e=GEAR[equipment?.[slot]];if(e)flat[GEAR_SLOT_STAT[slot]]+=e.main;}
 if(fx.atkPct)p.atk+=fx.atkPct;if(fx.growAtk)p.atk+=Math.min(fx.growAtk,Math.max(0,gearWins|0));cr+=fx.cr||0;cd+=fx.cd||0;
 const k=imprintMul(imprint),out={hp:Math.round((base.hp*(1+p.hp/100)+flat.hp)*k),atk:Math.round((base.atk*(1+p.atk/100)+flat.atk)*k),def:Math.round((base.def*(1+p.def/100)+flat.def)*k),cr:Math.round(cr*1000)/1000,cd:Math.round(cd*1000)/1000};
 return {...out,sets,all:(sets.D||0)>=2?ART_RULES.set2.D.all:0,fx};
}
// 착용자의 장비 효과 합계. 전용 장비는 그 전투원이 낄 때만 효과가 난다(주 능력치는 누구에게나).
export function gearFx(equipment,hero=null){
 const out={};for(const slot of GEAR_SLOTS){const key=equipment?.[slot],e=GEAR[key];if(!e||(e.hero&&hero&&e.hero!==hero))continue;
  for(const [k,v] of Object.entries(e.fx)){if(typeof v==='boolean')out[k]=out[k]||v;else if(k==='discardCap')out[k]=Math.max(out[k]||0,v);else out[k]=(out[k]||0)+v;}}
 return out;
}
