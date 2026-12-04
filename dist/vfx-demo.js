// v0.56 이펙트 전면 교체 — 이펙트 데모(28판) 함수를 게임 이펙트로 잇는다. 그리는 코드는 dist/vfx-kit.js(데모 그대로).
// 데모 함수 (c,t,s,cols): 원점 = 과녁, 땅 = GY(s) = 70·s, 공격자 = 왼쪽(아군) · 오른쪽(적). 게임 전장도 아군 왼쪽 · 적 오른쪽이라 뒤집지 않는다.
// 게임에서는 과녁의 발밑(at:'feet')에 데모의 땅을 맞춘다: 원점 = 발 − GY(s). 데모 단위 s = 게임 단위(battle-vfx unit()) × DEMO_S.
// 키니치 본인 카드 · 필살기는 이 표에 없다(픽셀 연출 그대로, 지시서 §1).
import * as K from './vfx-kit.js';
import {DEMO_PIVOT} from './vfx-pivots.js';
K.KIT.noWing=true; // 두린 필살기 날개는 게임 원본 durinWing(choreo wing:'big')이 그린다
// §2-12: 하늘빛 층(일루가 · 시틀라리 필살기)은 전장(.battle-field) 사각형에 — 위 HUD · 아래 손패는 덮지 않는다. 윗변은 투명에서 차오른다(vfx-kit skyGrad). 시험장은 그 무대(#game).
K.KIT.sky=(c)=>{if(typeof document==='undefined'||!document.querySelector||typeof innerWidth==='undefined')return null;const el=document.querySelector('.battle-field')||document.querySelector('#stageWrap #game');if(!el||!c.getTransform)return null;const r=el.getBoundingClientRect(),cv=c.canvas,k=cv&&innerWidth?cv.width/innerWidth:1,m=c.getTransform().inverse(),a=m.transformPoint({x:r.left*k,y:r.top*k}),b=m.transformPoint({x:r.right*k,y:r.bottom*k});return [Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(b.x-a.x),Math.abs(b.y-a.y)];};
// v0.57 §2 낙뢰: 화면 맨 위(전투 이펙트 캔버스의 윗변)를 이펙트 좌표의 높이로. 시험장은 무대(#game)의 윗변.
// v0.57 §3 시틀라리 필살기: 아군 무리가 선 가로 범위(그림 상자 양 끝, 이펙트 좌표). 「아군 공간 전체」를 별빛이 덮는다.
K.KIT.allies=(c)=>{if(typeof document==='undefined'||!document.querySelectorAll||typeof innerWidth==='undefined'||!c.getTransform)return null;const els=[...document.querySelectorAll('.fighter[data-ally]:not(.retired) .sprite')];if(!els.length)return null;const cv=c.canvas,k=cv&&innerWidth?cv.width/innerWidth:1,m=c.getTransform().inverse();let l=Infinity,r=-Infinity;for(const el of els){const b=el.getBoundingClientRect();if(!b.width)continue;const a=m.transformPoint({x:b.left*k,y:b.bottom*k}).x,z=m.transformPoint({x:b.right*k,y:b.bottom*k}).x;l=Math.min(l,a,z);r=Math.max(r,a,z);}return r>l?[l,r]:null;};
K.KIT.top=(c)=>{if(typeof document==='undefined'||!document.querySelector||typeof innerWidth==='undefined'||!c.getTransform)return null;const stage=document.querySelector('.battle-field')?null:document.querySelector('#stageWrap #game'),cv=c.canvas,k=cv&&innerWidth?cv.width/innerWidth:1,y=stage?stage.getBoundingClientRect().top*k:0;return c.getTransform().inverse().transformPoint({x:0,y}).y;};
export const DEMO_S=.72;      // 데모 과녁(키 145·s)이 전장의 보통 전투원 키(약 160px, 배율 1)와 같아지는 값
export const DEMO_LOOP=1.6;   // 데모 한 바퀴(초)
export const FIRE_MAX=8;      // §10 한 화면에 동시에 도는 불(toonFire) 상한
const C=K.COLORS;
export const HOLY_COLS=Object.freeze({...C.holy,tf:K.TF_HOLY});
// 데모 함수 이름 → 데모 탭의 기본 색(COLORS 키). 데모 b1.js · fx6.js · fx7.js의 B1 표와 같다.
export const DEMO_COLS=Object.freeze({
 vBlade:'lantern',iMoon:'lantern',iUlt:'lantern',
 cThrust2:'judge',cClaw:'judge',cBolt:'judge',vBlunt:'judge',
 vArrow:'ice',gRepay:'ice',gCounter:'ice',gBloom2:'ice',gUlt:'ice',
 lStab2:'frost',lPierce:'frost',vDagger:'frost',lUlt:'frost',
 yProp:'card',yCane:'card',yShow:'card',vCard:'card',yBoom:'card',
 dClaw:'fire',dWing:'fire',dCinder:'fire',dComet:'fire',dEmber:'fire',dFurnace:'fire',dHand:'fire',dUlt:'fire',
 jKick:'jah',jDart:'jah',jUlt:'jah',
 ctShard:'obs',ctRain:'obs',ctUlt:'obs',
 coThorn:'dendro',coShot:'dendro',coBoom:'dendro',coWeak:'dendro',coVolley:'dendro',coUlt:'dendro',
 pVarka:'gale',pAlbedo:'geo',pFlins:'storm',pNefer:'venom',pMualani:'water',pKachina:'geo',pLynette:'wind',pLynetteAoe:'wind',pTighnari:'bloom',pOroron:'soul',pKeqing:'electro',pAmber:'bunny',
 eBite:'abyss',eLeap:'abyss',eTrail:'abyss',eCoil:'abyss',eMark:'abyss',eScythe:'abyss',eTentacle:'abyss',eGaze:'abyss',eMorph:'abyss',eLunge:'abyss',eWhisper:'abyss',eContract:'abyss',eErupt:'abyss',eDread:'abyss',eCall:'abyss',eShadowSpikes:'abyss',eNightWave:'abyss',
 eScan:'holy',eCrescentGaze:'holy',eVerdict:'holy',eDetect:'holy',eFallenStar:'holy',eJudgment:'holy',eTomes:'holy',eRadiant:'holy',eSkyWave:'holy',
 cShield:'party',cBlock:'party',cBreak:'party',cHeal:'party',cCrack:'party',cWard:'holy',cAim:'bloom',cAp:'jah',cBuff:'lantern',cWither:'party',cCard:'lantern',cMind:'abyss'}); // 데모 B1 표의 (c,t,s)=>cMind(c,t,s,COLORS.abyss)
export const DEMO_NAMES=Object.freeze(Object.keys(DEMO_COLS));
// v0.57 §1: 이펙트는 데모 크기의 DEMO_GROW배(12-05 나모 님 지시 2.5배 → 보고 나서 그 절반 1.25배). 보호막 이펙트(DEMO_NO_GROW)는 그대로.
// 키울 중심 높이는 이펙트마다 DEMO_PIVOT(tools/vfx-pivots.py가 잰 그림의 평균 높이) — 몸에 맞는 것은 가슴 높이를, 땅을 훑는 것은 땅 높이를 그대로 두고 둘레가 커진다.
export const DEMO_GROW=1.25;
export const DEMO_NO_GROW=Object.freeze(['cShield','cBlock','cBreak','pAlbedo','pLynette']);
export const DEMO_GROW_OF=Object.freeze({});
export const growOf=name=>DEMO_NO_GROW.includes(name)?1:DEMO_GROW_OF[name]??DEMO_GROW;

// §6 카드 → 데모 함수. 표에 없던 카드는 같은 전투원의 가장 가까운 동작(★, 구현 기록 표).
export const CARD_FX=Object.freeze({
 i_strike:'vBlade',i_riposte:'iMoon',
 c_thrust:'cThrust2',c_claw:'cClaw',
 g_arrow:'vArrow',g_repay:'gRepay',g_bloom:'gBloom2',
 l_strike:'lStab2',l_chase:'lStab2',l_pierce:'lPierce',l_breach:'vDagger',l_frost:'lStab2',l_shatter:'lPierce', // ★ 서리 파편 · 쇄빙 연격
 y_arrow:'yProp',y_cane:'yCane',y_show:'yShow',y_curtain:'vCard',
 d_strike:'dClaw',d_wave:'dWing',d_cinder:'dCinder',d_comet:'dComet',d_resonance:'dEmber',d_furnace:'dFurnace',d_hand:'dHand',
 j_strike:'jKick',j_dart:'jDart',
 ct_shard:'ctShard',ct_rain:'ctRain',
 co_thorn:'coThorn',co_shot:'coShot',co_boomerang:'coBoom',co_weak:'coWeak',co_volley:'coVolley'});
// 필살기. 배열이면 [첫 함수, 뒤 함수, 뒤 함수 지연 ms]. self = 쓰는 전투원 자신이 과녁(데모 「과녁 = 자신」), party = 파티 가운데.
// hit = 자신 · 파티 쪽 필살기가 적을 때릴 때 적에게 붙이는 것(데모에는 과녁이 자신이라 없음 — 같은 전투원의 가까운 동작, 구현 기록)
export const ULT_FX=Object.freeze({illuga:{fx:'iUlt',at:'self',hit:'iMoon'},cyno:{fx:'vBlunt',then:'cBolt',after:300},ganyu:{fx:'gUlt',at:'self',hit:'gBloom2'},lohen:{fx:'lUlt'},lyney:{fx:'yBoom'},durin:{fx:'dUlt'},jahoda:{fx:'jUlt',at:'self'},citlali:{fx:'ctUlt',at:'party',hit:'ctRain'},collei:{fx:'coUlt'}});
// §7 파트너 지원
export const PARTNER_FX=Object.freeze({varka:'pVarka',albedo:'pAlbedo',flins:'pFlins',nefer:'pNefer',mualani:'pMualani',kachina:'pKachina',lynette:'pLynette',tighnari:'pTighnari',ororon:'pOroron',keqing:'pKeqing',amber:'pAmber'});
// §7 파트너 패시브 추가타 — 같은 파트너 이펙트를 0.6배 · 짧게. 두린 「협공」은 파트너(알베도)가 공격 이펙트가 없어 두린의 「타다 남은 불티」를 쓴다(구현 기록).
export const ECHO_FX=Object.freeze({illuga:{fx:'pFlins',group:true},citlali:{fx:'pOroron'},ganyu:{fx:'pKeqing'},durin:{fx:'dEmber',group:true},
 lynette:{fx:'pLynetteAoe',group:true,k:1,speed:1}, // 리넷 깜짝 조수(능력 연계) — §7 표의 큰 회오리, 크기 그대로
 rain:{fx:'ctRain',group:true}});                    // 흑요석 비 · 여운 — 같은 비를 작게
export const ECHO_K=.6,ECHO_SPEED=1.45;
// §8 적 동작 이름 → 데모 함수(enemy-patterns.js ENEMY_CYCLES · engine.js cherubimIntent). 케루빔 2 · 3페이즈의 다른 이름은 가장 가까운 것.
export const ENEMY_FX=Object.freeze({
 '침식의 이빨':'eBite','균열의 도약':'eLeap','흔적 추적':'eTrail','마디 휘감기':'eCoil','추적 표식':'eMark','갈라진 추격':'eScythe',
 '이끌림의 촉수':'eTentacle','응시하는 눈':'eGaze','공허한 변형':'eMorph','의태 · 강습':'eLunge','공허의 속삭임':'eWhisper',
 '코어의 수축':'eContract','균열 분출':'eErupt','맥동하는 공포':'eDread','어둠의 부름':'eCall','내리꽂는 그림자':'eShadowSpikes','악몽의 파도':'eNightWave',
 '영역 검출':'eScan','관측의 시선':'eCrescentGaze','관측된 결말':'eVerdict','침묵의 검출':'eDetect','타락한 별빛':'eFallenStar','별의 심판':'eJudgment',
 '사도의 부름':'eTomes','내리꽂는 광휘':'eRadiant','천공의 파도':'eSkyWave',
 '장막 재전개':'eTomes','금서의 부름':'eTomes','광폭한 광휘':'eRadiant'}); // 케루빔 1페이즈 장막 재전개 · 2페이즈 금서의 부름 · 3페이즈 광폭한 광휘
// 전장 전체를 쓸고 지나가는 동작(파티 가운데에서 한 번)
export const FIELD_ENEMY=new Set(['eNightWave','eSkyWave','eScan']);
// §9 공용
export const COMMON_FX=Object.freeze({shield:'cShield',block:'cBlock',break:'cBreak',heal:'cHeal',crack:'cCrack',ward:'cWard',aim:'cAim',ap:'cAp',buff:'cBuff',wither:'cWither',card:'cCard',mind:'cMind'});

const colsOf=(name,cols)=>cols||C[DEMO_COLS[name]]||C.party;
/** 데모 함수 하나를 게임 이펙트({dur, draw})로. opts: k(크기 배율) · speed(빠르게) · n(균열 개수) */
export function demoEffect(name,cols,opts={}){
 const fn=K[name];if(typeof fn!=='function')throw new Error('unknown demo effect: '+name);
 const pal=colsOf(name,cols),k=opts.k||1,sp=opts.speed||1,g=opts.grow??growOf(name),py=DEMO_PIVOT[name]??-22,fire={allow:Infinity,used:0};
 const call=name==='cCrack'&&opts.n?(c,t,S)=>K.crackMark(c,0,(K.HEAD+4)*S,S,t-.05,{n:Math.max(1,Math.min(3,opts.n||1)),life:1.1,seed:20+(opts.n||1)}):(c,t,S)=>fn(c,t,S,pal);
 return {dur:(opts.dur||DEMO_LOOP)/sp,demo:name,fire,
  draw(c,t,s){const s0=s*DEMO_S*k,S=s0*g;c.translate(0,-K.GY(s0)+py*(s0-S));K.FIRE_BUDGET.allow=fire.allow;K.FIRE_BUDGET.used=0;K.KIT.floor=K.GY(s0)-py*(s0-S);K.KIT.ungrow={dy:-py*(s0-S),k:s0/S};
   try{call(c,t*sp,S);}finally{fire.used=K.FIRE_BUDGET.used;K.FIRE_BUDGET.allow=Infinity;K.FIRE_BUDGET.used=0;K.KIT.floor=null;K.KIT.ungrow=null;}}};
}
/** §10: 새 이펙트부터 불 허용 개수를 나눠 준다(오래된 것이 줄어든다). list = 그리는 순서(오래된 것 → 새것). */
// 가장 새 이펙트 하나는 늘 다 그린다(데모에서 통과한 한 장면 — 두린 필살기는 혼자 한 순간 11개). 그 뒤 남은 몫을 다음 것부터 나눈다.
export function shareFire(list,max=FIRE_MAX){let left=max,first=true;for(let i=list.length-1;i>=0;i--){const f=list[i]?.fire;if(!f)continue;if(first){f.allow=Infinity;left-=f.used;first=false;continue;}f.allow=Math.max(0,left);left-=Math.min(f.used,f.allow);}}
export function demoRegistry(){const out={};for(const n of DEMO_NAMES)out['demo:'+n]=(cols,opts)=>demoEffect(n,cols,opts);return out;}

const step=(name,o={})=>({fx:'demo:'+name,at:'feet',...o});
const isHolyKind=o=>!!(o.celestial||o.realm==='celestial');
/**
 * 게임 이펙트 종류(kind)와 옵션 → 데모 이펙트 단계. 해당 없으면 null(예전 이펙트로).
 * o: hero · card · ultimate · partner · index · repeat · aoe(여럿을 동시에 맞힘) · echo(파트너 패시브 추가타) · action(적 동작 이름) · mental · celestial · n
 */
export function demoPlan(kind,o={}){
 // QA 이펙트 시험장: 데모 함수 하나를 그대로(지시서 §11)
 if(kind==='demo-raw'&&DEMO_COLS[o.name])return [step(o.name,{cols:o.cols,opts:o.opts||{},hold:Math.round(DEMO_LOOP*1000)})];
 // 공용 (§9)
 if(kind==='demo-common'&&COMMON_FX[o.what])return [step(COMMON_FX[o.what],{cols:o.what==='ward'&&!o.celestial?C.abyss:undefined,opts:{n:o.n},fit:o.what==='crack'||o.what==='ward'||o.what==='aim'||o.what==='wither',hold:260})];
 if(kind==='demo-enemy'){const name=ENEMY_FX[o.action];if(!name)return null;const cols=isHolyKind(o)?HOLY_COLS:C.abyss;
  return [step(name,{cols,group:FIELD_ENEMY.has(name)?'allies':null,hold:300})];}
 // 파트너 패시브 추가타
 if(o.echo&&ECHO_FX[o.echo]){const E=ECHO_FX[o.echo];if(E.group&&!o.echoFirst)return [];return [step(E.fx,{group:E.group?'enemies':null,fit:!E.group,opts:{k:E.k??ECHO_K,speed:E.speed??ECHO_SPEED}})];}
 // 파트너 지원
 if(o.partner&&o.support&&PARTNER_FX[o.partner]){const n=PARTNER_FX[o.partner];if(o.aoe&&o.index>0)return [];return [step(o.partner==='lynette'&&o.aoe?'pLynetteAoe':n,{group:o.aoe?'enemies':null,fit:!o.aoe})];}
 if(kind==='partner-self'&&o.partner==='lynette')return [step('pLynette')];
 // 아군 보호막(모든 보호막 카드 · 장비 · 대신 맞기) — §9 공용 cShield. 적의 장막은 예전 이펙트(돔 모양으로 맞춤).
 if(kind==='guard'&&o.shield&&!o.enemy)return [step('cShield',{hold:300})];
 if(kind==='veil'&&o.shield)return [step('pAlbedo')];
 if(o.hero==='kinich'&&!o.partner)return null; // 키니치 본인은 픽셀 연출 그대로(§1)
 // 필살기
 if(o.ultimate&&ULT_FX[o.hero]&&kind!=='demo-ult'){const u=ULT_FX[o.hero];
  if(u.at){if(!u.hit)return [];if(o.index>0&&o.aoe)return [];return [step(u.hit,{group:o.aoe?'enemies':null,fit:!o.aoe,opts:{k:.8}})];} // 자신 · 파티 쪽 필살기 본체는 'demo-ult'(타격 전)
  if(o.index>0)return [];const g=o.aoe?'enemies':null,first=step(u.fx,{group:g,fit:!g,hold:420});return u.then?[first,step(u.then,{group:g,fit:!g,delay:u.after})]:[first];}
 if(kind==='demo-ult'&&ULT_FX[o.hero]){const u=ULT_FX[o.hero],g=u.at==='party'?'allies':!u.at&&o.aoe?'enemies':null;return [step(u.fx,{group:g,fit:!u.at&&!g,hold:600})];}
 // 카드
 const name=o.card&&CARD_FX[o.card];
 if(name&&!o.ultimate&&!o.partner){if(o.aoe&&o.index>0)return [];return [step(name,{group:o.aoe?'enemies':null,fit:!o.aoe,opts:o.repeat?{k:.85}:{}})];}
 // 감우 반격 · 서리꽃 폭발(카드 밖에서 나는 타격)
 if(kind==='ganyu-counter')return [step('gCounter',{fit:true})];
 if(kind==='frost-bloom')return [step('gBloom2',{fit:true})];
 return null;
}

// 시험장 목록: 데모 탭(B1) 순서 그대로, 함수 이름으로. 불꽃 습작(fStudy)은 게임에 쓰지 않아 뺀다.
export const SELF_FX=new Set(['iUlt','gUlt','jUlt','ctUlt','pAlbedo','pLynette','cShield','cBlock','cBreak','cHeal','cBuff','cAp','cCard','cMind']);
export function demoTabs(){return K.B1.map(g=>({who:g.who,col:g.col,items:g.items.map(([title,desc,fn])=>{const n=fn.name&&DEMO_COLS[fn.name]?fn.name:(String(fn).match(/^\(c,t,s(?:,cols)?\)=>([A-Za-z]\w*)\(/)||[])[1];return DEMO_COLS[n]?{title,desc,name:n,self:SELF_FX.has(n)||/^e[A-Z]/.test(n)}:null;}).filter(Boolean)})).filter(g=>g.items.length);}
