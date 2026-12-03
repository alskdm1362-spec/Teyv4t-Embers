import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {domainUnlocked,createGame,act,hydrate,serialize,cardInfo,CARDS,HEROES,HERO_STATS,ROUTE,heroStats,heroStatsWith,baseStats,handLimit,trackCap,scarLimit,gearOffer,gearPrice,canEscape,runMaterials,isVeteran,lohenFixed,expeditionCleared,baseHeal,removalCost,runAscension,idleNow,STATE_VERSION,LOHEN_ULT_PCT,ALBEDO_SHIELD,ILLUGA_ULT_SHIELD,FLINS_GLOW,BOSS_GIMMICK,BOSS_GIMMICK_PLUS,RAID_RULES,EQUIPMENT} from '../dist/engine.js';
import {GEAR,GEAR_KEYS,GEAR_SLOTS,GEAR_GRADES,gearUsable,rollGearOffer,migrateEquipment,gearFx,ART_SETS,ART_RULES,ART_SUB_RANGE,ART_MAIN_POOL,rollArtifact,validArtifact,subGrade,artScore,dismantleValue,POT_NODES,POT_TOTAL,ASC_RULES,POT_HERO,POT_RULES,potOpen,partnerBoost,specBonus,starterBonus,ASCENSION,ASC_MAX,ascMods,imprintMul,ascMatBonus,IDLE_RULES,idleStatus,DOMAINS,finalStats,normalizeGrowth,newGrowth} from '../dist/growth.js';
import {V2_CARDS,V2_BRANCHES,V2_NO_AWAKEN,V2_PASSIVES,V2_PARTNERS} from '../dist/cards-v2.js';
import {depthScale,generateMap,VETERAN_SCALE} from '../dist/map.js';
import {SAVE_FORMAT} from '../dist/save-seed.js';
import {SAVE_OUTCOMES,saveOutcomeLabel} from '../dist/savedata.js';
import {GUIDE,GUIDE_SHOTS} from '../dist/guide.js';
import {qaFixture,QA_SCENARIOS} from '../dist/qa-fixtures.js';
import {VERSION} from '../dist/version.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;},no=(s,a)=>{const r=act(s,a);assert.equal(r.ok,false,a.type+' should be rejected');return r;};
function arena(party,hand,{enemies=1}={}){
 const s=createGame(77,{tutorial:false});s.party=party;s.phase='base';s.node=7;go(s,{type:'farm'});const b=s.battle;b.noCrit=true;b.ap=6;s.shield=0;
 b.enemies=b.enemies.slice(0,1);while(b.enemies.length<enemies)b.enemies.push({...b.enemies[0],id:'extra-'+b.enemies.length});
 for(const e of b.enemies){e.hp=e.maxHp=99999;e.def=0;e.ward=0;e.hitWard=0;e.crack=0;e.stun=99;e.intent={name:'시험',damage:0,stress:0,target:party[0],tag:'시험'};}
 b.hand=hand.map((key,i)=>({uid:'h'+i,owner:CARDS[key].owner,key}));b.draw=[];b.discard=[];b.exhaust=[];b.assists=99;s.support=6;for(const id of party)s.heroes[id].level=1;return s;} // assists=99: 두린의 협공(무작위)을 끈다
const dmg=r=>r.events.filter(e=>e.type==='damage').map(e=>e.amount),foe=s=>s.battle.enemies[0];
const hit=(s,target,damage)=>{const e=foe(s);e.stun=0;e.intent={name:'시험',damage,stress:0,target,tag:'시험'};return go(s,{type:'endTurn'});};
const lobby=(seed=5)=>{const s=createGame(seed,{tutorial:false});s.collection.tutorialDone=true;s.collection.unlocked=Object.keys(HEROES);s.phase='lobby';s.runActive=false;return s;};
const vet=(seed=5)=>{const s=lobby(seed);s.collection.endings=['first-front'];s.collection.clears=1;return s;};
const art=(set,slot,main,v={cr:7,cd:14,atk:6,def:6,hp:6})=>({set,slot,main,subs:['atk','def','hp','cd','cr'].filter(k=>k!==main.replace('Flat','')).map(k=>({k,v:v[k]}))});
// act()는 상태 안쪽 객체를 새로 갈아 끼운다. 성장 상태는 늘 지금 것을 읽는다.
const live=s=>new Proxy({},{get:(_,k)=>s.collection.growth[k],set:(_,k,v)=>{s.collection.growth[k]=v;return true;}});
const wear=(s,hero,list)=>{const gr=live(s);for(const a of list){a.id=++gr.artSeq;gr.artifacts.push(a);gr.equipped[hero][a.slot-1]=a.id;}};

test('v0.48 §1 통합 보호막: one shared pool, anyone\'s guard feeds it, any hit drains it, scars stay with the hero who was hit',()=>{
 const s=arena(['lohen','durin','illuga'],['l_guard','d_guard','i_guard']);
 go(s,{type:'play',uid:'h0'});assert.equal(s.shield,69);go(s,{type:'play',uid:'h1'});assert.equal(s.shield,69+60);go(s,{type:'play',uid:'h2'});assert.equal(s.shield,69+60+Math.round(80*1.12));
 for(const id of s.party)assert.equal(s.heroes[id].shield,undefined,'no personal shields');
 const pool=s.shield,hp=s.hp,r=hit(s,'durin',pool+40);assert.equal(s.hp,hp-40);assert.equal(s.heroes.durin.scar,40);assert.equal(s.heroes.lohen.scar||0,0);assert.equal(r.events.find(e=>e.type==='enemyAttack').blocked,pool);
 assert.equal(s.shield,0,'the shield is gone when the next turn starts');
 for(const c of Object.values(V2_CARDS))assert.doesNotMatch(c.text,/본인 보호막|파티 전원 보호막/,c.key);for(const [k,b] of Object.entries(V2_BRANCHES))for(const x of Object.values(b))assert.doesNotMatch(x.text,/본인 보호막|파티 전원 보호막/,k);
 const app=src('app.js');assert.match(app,/data-shield-number/);assert.doesNotMatch(app,/data-hero-shield/);assert.doesNotMatch(app,/이 전투원이 맞을 때 먼저 깎인다/);
});
test('v0.48 §1-2 shield-based effects read the shared pool: 일루가 패시브 · 빛의 응수 · 되비춤 · 플린스 · 길잡이 불빛',()=>{
 assert.match(V2_PASSIVES.illuga,/남은 보호막의 30%/);assert.match(V2_PARTNERS.flins,/남아 있으면 적 전체에게 일루가 방어력 기반 피해 30%\(턴당 1회\)/);assert.equal(FLINS_GLOW,30);
 // 빛의 응수: 로엔이 쌓은 보호막도 소모한다
 let s=arena(['illuga','lohen','durin'],['l_guard','i_riposte']);go(s,{type:'play',uid:'h0'});const pool=s.shield;let r=go(s,{type:'play',uid:'h1',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(pool*.8)]);assert.equal(s.shield,0);
 // 되비춤: 맞은 것이 로엔이어도 보호막으로 다 막으면 일루가가 반격한다
 s=arena(['illuga','lohen','durin'],['i_counter']);go(s,{type:'play',uid:'h0'});r=hit(s,'lohen',10);assert.ok(r.events.some(e=>e.type==='reflect'&&e.hero==='illuga'));
 // 플린스: 공용 보호막이 남으면 30% 한 번. 일루가 패시브: 남은 공용 보호막의 30%
 assert.ok(dmg(r).includes(Math.round(80*.3*1.15)),'플린스 30% (되비춤을 준비한 턴 +15%)');assert.equal(s.heroes.illuga.buffs.atkBonus,Math.round((Math.round(160*1.12)-10)*.3));
 // 길잡이 불빛: 보호막은 공용으로, 정신부담 감소는 고른 동료에게
 s=arena(['illuga','lohen','durin'],['i_cover']);go(s,{type:'play',uid:'h0',target:'durin'});assert.equal(s.shield,Math.round(40*1.12));assert.equal(s.heroes.durin.buffs.cover,10);assert.equal(s.heroes.lohen.buffs.cover,undefined);
 // 파티 전원 보호막이던 지원 · 필살기의 환산값
 assert.equal(ALBEDO_SHIELD,160);assert.equal(ILLUGA_ULT_SHIELD,300);
});
test('v0.48 §1-3 · §1-4 일루가 follows the 100% DEF per AP baseline; ATK-based guards drop to 60%',()=>{
 assert.equal(CARDS.i_guard.text,'방어력 기반 보호막 100%.');assert.match(CARDS.i_counter.text,/^방어력 기반 보호막 200%\. 되비춤/);assert.equal(CARDS.i_watch.text,'방어력 기반 보호막 200%. 보존: 보호막 250%.');
 assert.deepEqual(CARDS.i_watch.keywords,['unique','retain']);assert.ok(!CARDS.i_watch.keywords.includes('finale'));assert.match(CARDS.i_cover.text,/방어력 기반 보호막 50%/);
 for(const k of ['l_guard','d_guard','k_dodge','c_stance'])assert.equal(CARDS[k].text,'공격력 기반 보호막 60%.',k);for(const k of ['j_cache','y_hat'])assert.match(CARDS[k].text,/^방어력 기반 보호막 125%/,k); // v0.54 후속: 150 → 125%
 // 등대: 쥐고 있다가 쓰면 250%, 턴은 끝나지 않는다
 const s=arena(['illuga','lohen','durin'],['i_watch']);go(s,{type:'endTurn'});const c=s.battle.hand.find(x=>x.key==='i_watch');assert.ok(c.retained>=1);s.battle.ap=6;const turn=s.battle.turn;go(s,{type:'play',uid:c.uid});assert.equal(s.shield,Math.round(80*2.5*1.12));assert.equal(s.battle.turn,turn);
 // 일루가 1코(80)가 다른 1코 방어 카드(51~72)보다 크다
 // v0.54 후속(나모 님 12-03): 야호다 · 리니 방어 카드 150 → 125% — 야호다 75 · 리니 63으로 다시 일루가 1코(80)보다 작다.
 const one=id=>Math.round((id==='jahoda'||id==='lyney'?HERO_STATS[id].def*1.25:HERO_STATS[id].atk*.6));for(const id of ['lohen','durin','kinich','cyno','jahoda','lyney'])assert.ok(one(id)<80&&one(id)>=51,id+' '+one(id));
});

test('v0.48 §2 원정 장비: 39 pieces (v0.55) in three slots and three grades, none tied to basic cards, old saves move to three slots',()=>{
 assert.equal(GEAR_KEYS.length,39);assert.equal(EQUIPMENT,GEAR);
 for(const slot of GEAR_SLOTS){const list=GEAR_KEYS.filter(k=>GEAR[k].slot===slot);assert.equal(list.length,13,slot);assert.deepEqual(['common','rare','elite'].map(g=>list.filter(k=>GEAR[k].grade===g).length),[5,5,3],slot);}
 for(const k of GEAR_KEYS){const e=GEAR[k];assert.ok(e.main>0&&e.desc&&Object.keys(e.fx).length,k);assert.doesNotMatch(e.desc,/기본 카드|기본 공격/,k);assert.ok(fs.existsSync(new URL(`../dist/assets/gear/${e.icon}.webp`,import.meta.url)),k+' icon');assert.equal(e.main,GEAR_GRADES[e.grade][{weapon:'atk',armor:'def',accessory:'hp'}[e.slot]]);}
 assert.deepEqual(new Set(GEAR_KEYS.filter(k=>GEAR[k].hero).map(k=>GEAR[k].hero)),new Set(Object.keys(HEROES)),'every fighter has one exclusive piece');
 for(const k of ['emberLance','dawnSeal','plainSpear','frostEdge','wardCharm','calmRibbon'])assert.ok(GEAR[k],'old key '+k);
 assert.deepEqual(migrateEquipment({weapon:'plainSpear',accessory:'wardCharm'},'durin'),{weapon:'plainSpear',armor:null,accessory:'wardCharm'});
 assert.equal(migrateEquipment({weapon:'frostEdge'},'durin').weapon,'nightBow','an exclusive piece on someone else becomes the nearest piece');assert.equal(migrateEquipment({weapon:'frostEdge'},'lohen').weapon,'frostEdge');
 // 옛 저장(상태 3)을 읽으면 세 칸 · 성유물 · 잠재력 · 소재 0
 const old=JSON.parse(serialize(qaFixture('base')));old.version=3;delete old.collection.growth;for(const h of Object.values(old.heroes)){delete h.equipment.armor;delete h.gearWins;}old.heroes.lohen.equipment={weapon:'plainSpear',accessory:'calmRibbon'};old.inventory=['plainSpear','calmRibbon'];if(old.checkpoint){old.checkpoint.version=3;}
 const s=hydrate(old);assert.equal(s.version,STATE_VERSION);assert.equal(STATE_VERSION,4);assert.equal(SAVE_FORMAT,2);assert.deepEqual(s.heroes.lohen.equipment,{weapon:'plainSpear',armor:null,accessory:'calmRibbon'});
 const gr=live(s);assert.equal(gr.artifacts.length,0);assert.equal(gr.dust,0);assert.equal(gr.common,0);assert.ok(Object.values(gr.mats).every(n=>n===0));assert.ok(Object.values(gr.potential.lohen).every(n=>n===0));assert.equal(s.shop.stock.length,5,'v0.52: five on the shelf');
});
test('v0.48 §2 gear changes final stats and fires in battle; the compare value swaps exactly one piece',()=>{
 const s=arena(['lohen','kinich','cyno'],['l_strike','l_strike','l_guard']);const st0=heroStats('lohen',s);assert.deepEqual([st0.hp,st0.atk,st0.def],[400,115,40]);
 s.heroes.lohen.equipment={weapon:'nightBow',armor:'tealCoat',accessory:'maskBall'};const st=heroStats('lohen',s);assert.deepEqual([st.hp,st.atk,st.def],[400+85,115+14,40+5]);assert.ok(Math.abs(st.cr-.33)<1e-9&&Math.abs(st.cd-1.65)<1e-9);
 const cmp=heroStatsWith(s,'lohen',{equipment:{weapon:'emberLance'}});assert.equal(cmp.atk,115+22);assert.equal(cmp.def,45);assert.equal(heroStats('lohen',s).atk,129,'comparing does not change the state');
 // 턴 첫 카드 +30%, 둘째 카드는 그대로. 이 전투원이 만드는 보호막 +8%
 let r=go(s,{type:'play',uid:'h0',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(129*1.3)]);r=go(s,{type:'play',uid:'h1',target:foe(s).id});assert.deepEqual(dmg(r),[129]);
 go(s,{type:'play',uid:'h2'});assert.equal(s.shield,Math.round(129*.6*1.08));
 // 전용 장비: 추적흔 상한, 판정 +1 시작, 전용이 아니면 효과 없음. 손패 상한 -2
 assert.equal(trackCap(s),10);s.heroes.kinich.equipment.weapon='drakeCleaver';assert.equal(trackCap(s),13);s.heroes.lohen.equipment.weapon='drakeCleaver';assert.equal(gearFx(s.heroes.lohen.equipment,'lohen').trackCap,undefined);assert.equal(heroStats('lohen',s).atk,129,'the main stat still counts');
 assert.equal(handLimit(s),10);s.heroes.cyno.equipment.armor='goldVestment';assert.equal(handLimit(s),8);assert.equal(scarLimit('lohen',s),Math.round(485*.5));s.heroes.lohen.equipment.armor='snowBoots';assert.equal(scarLimit('lohen',s),Math.round(485*.5*1.1));
 assert.ok(!gearUsable('frostEdge','durin')&&gearUsable('frostEdge','lohen')&&gearUsable('nightBow','durin'));
 // 처치 시 행동력 +1 (턴당 1회) · 전투의 첫 공격은 반드시 치명
 const k=arena(['lohen','durin','illuga'],['l_strike','l_strike'],{enemies:2});k.battle.noCrit=false;k.heroes.lohen.equipment.weapon='emberLance';for(const e of k.battle.enemies)e.hp=e.maxHp=1;k.battle.ap=3;
 r=go(k,{type:'play',uid:'h0',target:k.battle.enemies[0].id});assert.equal(r.events.find(e=>e.type==='damage').crit,true);assert.equal(k.battle.ap,3,'cost 1, kill +1');
 // 전투 시작 보호막 · 받는 정신부담 감소
 const b=qaFixture('base');b.heroes.lohen.equipment.accessory='dawnSeal';go(b,{type:'farm'});assert.equal(b.shield,Math.round(40*2));
});
test('v0.48 §2 three to pick from: elite loot and events offer three, the shop shelves three and sells one per base',()=>{
 const s=qaFixture('base');let n=0;const roll=()=>{n=(n*9301+49297)%233280;return n/233280;};
 for(let i=0;i<200;i++){const o=rollGearOffer(roll,{party:['lohen','durin','illuga'],owned:[],elite:i%2===0});assert.equal(new Set(o).size,3);for(const k of o){assert.ok(!GEAR[k].hero||['lohen','durin','illuga'].includes(GEAR[k].hero));assert.notEqual(GEAR[k].grade,i%2===0?'common':'elite');}}
 assert.equal(gearOffer(s,true).length,3);assert.equal(s.shop.stock.length,5);const fresh=qaFixture('lateBase');fresh.baseInitialized=false;fresh.phase='reward';fresh.node=10;fresh.lastReward=null;go(fresh,{type:'advance'});
 if(fresh.phase==='base'){assert.equal(fresh.shop.stock.length,5);assert.ok(fresh.shop.stock.every(k=>GEAR[k].grade!=='elite'));}
 s.shop={stock:['oathBlade','starCape','cardFan'],bought:[]};s.gold=200;no(s,{type:'buyGear',item:'emberLance'});go(s,{type:'buyGear',item:'starCape'});assert.equal(s.gold,200-55);assert.deepEqual(s.pendingEquip,['starCape']);no(s,{type:'buyGear',item:'starCape'});
 go(s,{type:'equipPending',hero:'durin',item:'starCape'});assert.equal(s.heroes.durin.equipment.armor,'starCape');assert.equal(s.pendingEquip.length,0);go(s,{type:'unequip',hero:'durin',slot:'armor'});assert.equal(s.heroes.durin.equipment.armor,null);
 s.inventory.push('frostEdge');no(s,{type:'equipOwned',hero:'durin',item:'frostEdge'});go(s,{type:'equipOwned',hero:'lohen',item:'frostEdge'});
 const ui=src('growth-ui.js');for(const k of ['gear-pick','gear-skip','gc-tab','gear-cmp-hero','gc-row','▲','▼','gc-bag','gear-equip','gear-store'])assert.ok(ui.includes(k),k);assert.match(ui,/heroStatsWith\(state,id,\{equipment:\{\[e\.slot\]:item\}\}\)/);
});

test('v0.48 §3 거점 탈출: three bases only, a clear-judged save record, fewer materials, no ascension unlock and no ending record',()=>{
 const tut=qaFixture('base');assert.equal(tut.node,7);assert.equal(canEscape(tut),false);no(tut,{type:'escapeExpedition'});
 const s=qaFixture('lateBase');assert.equal(ROUTE[s.node].name,'바람막이 거점');assert.equal(canEscape(s),true);assert.equal(lohenFixed(s),true);assert.equal(isVeteran(s.collection),false);
 assert.deepEqual([11,18,23].map(n=>runMaterials(s,'escape',n)),[1,2,2]);assert.equal(runMaterials(s,'clear'),3);assert.equal(runMaterials(s,'defeat'),1);assert.equal(runMaterials(s,'retreat'),0);
 const party=[...s.party];go(s,{type:'escapeExpedition'});assert.equal(s.phase,'saveData');assert.equal(s.pendingSave.outcome,'escape');assert.equal(s.pendingSave.mats,1);
 for(const e of s.pendingSave.entries){assert.equal(saveOutcomeLabel(e.entry),'탈출 · 바람막이 거점');go(s,{type:'keepSaveData',hero:e.hero});}go(s,{type:'closeExpedition'});
 assert.equal(s.phase,'lobby');const c=s.collection,gr=live(s);for(const id of party){assert.equal(gr.mats[id],1,id);assert.equal(c.saveData[id][0].outcome,'escape');assert.equal(c.saveData[id][0].escape.name,'바람막이 거점');}
 assert.equal(c.escapes,1);assert.equal(c.endings.length,0,'no ending record');assert.equal(c.clears||0,0);assert.equal(expeditionCleared(s),true);assert.equal(lohenFixed(s),false);assert.equal(isVeteran(c),true);assert.equal(gr.ascension.unlocked,0);assert.equal(gr.lastGain.outcome,'escape');
 assert.equal(SAVE_OUTCOMES.escape,'탈출');const app=src('app.js'),ui=src('growth-ui.js');assert.match(app,/hub-escape/);assert.match(ui,/되돌릴 수 없습니다/);assert.match(ui,/다음 심층 단계가 열리지 않습니다/);assert.match(ui,/save-mark escape/);
 const css=src('feedback-v28.css');assert.match(css,/\.hub-escape\{position:absolute;right:[^}]*top:/,'탈출은 오른쪽 위 — 오른쪽 아래의 「임시 저장 후 로비로」와 떨어져 있다');
});

test('v0.48 §4 잠재력: ten nodes, 38 levels for 76 materials, opened in order, common currency fills the gap',()=>{
 assert.deepEqual(POT_NODES.map(n=>[n.no,n.max,n.cost]),[['1',1,2],['2',10,1],['3',10,1],['4',1,5],['5',5,2],['5-1',1,5],['5-2',1,4],['6',5,2],['7',1,8],['8',3,4]]);assert.deepEqual(POT_TOTAL,{levels:38,mats:76});
 assert.deepEqual(POT_NODES.filter(n=>n.big).map(n=>n.no),['1','4','5-1','5-2','7','8']);for(const id of Object.keys(HEROES))for(const k of ['n4','n5','n5a','n6','n7'])assert.ok(POT_HERO[id][k],id+k);
 for(const [id,th] of Object.entries({lohen:150,durin:130,illuga:110,jahoda:80,kinich:150,lyney:120,cyno:150})){const n=POT_HERO[id].n7;assert.equal(n.th,th);assert.ok(n.th>HERO_STATS[id][n.stat]*1.2&&n.th<HERO_STATS[id][n.stat]*1.5,id+' threshold ≈ 1.35×');}
 const s=lobby(),gr=live(s);no(s,{type:'potUp',hero:'lohen',node:'n1'});gr.mats.lohen=3;no(s,{type:'potUp',hero:'lohen',node:'n2'});go(s,{type:'potUp',hero:'lohen',node:'n1'});assert.equal(gr.mats.lohen,1);assert.equal(potOpen(gr,'lohen','n2'),true);assert.equal(potOpen(gr,'lohen','n3'),false);
 go(s,{type:'potUp',hero:'lohen',node:'n2'});no(s,{type:'potUp',hero:'lohen',node:'n3'});gr.common=1;no(s,{type:'potUp',hero:'lohen',node:'n3'});go(s,{type:'potUp',hero:'lohen',node:'n3',common:true});assert.equal(gr.common,0);assert.equal(gr.potential.lohen.n3,1);
 gr.mats.durin=7;go(s,{type:'potExchange',hero:'durin',n:2});assert.equal(gr.mats.durin,1);assert.equal(gr.common,2);no(s,{type:'potExchange',hero:'durin'});no(s,{type:'potUp',hero:'lohen',node:'n1'});
 const ui=src('growth-ui.js');for(const k of ['pot-node','pot-up','data-common="1"','pot-exchange','공용 재화로 채우기','partner-boost'])assert.ok(ui.includes(k),k);
});
test('v0.48 §4 node effects: stats, card bonuses, the featured unique card, the starter card and the partner',()=>{
 const s=arena(['lohen','kinich','lyney'],['l_strike','l_breach']),gr=live(s);Object.assign(gr.potential.lohen,{n1:1,n2:10,n3:10,n4:1,n5:5,n5a:1,n5b:1,n6:5});
 const st=heroStats('lohen',s);assert.equal(st.atk,Math.round(115*1.08));assert.ok(Math.abs(st.cr-.35)<1e-9);
 let r=go(s,{type:'play',uid:'h0',target:foe(s).id});assert.deepEqual(dmg(r),[st.atk],'a basic card gets no potential bonus');
 r=go(s,{type:'play',uid:'h1',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(3*st.atk*1.2)],'a unique card: +2% × 10');
 s.heroes.lohen.upgrades.l_breach='A';s.battle.hand=[{uid:'u',owner:'lohen',key:'l_breach'}];s.battle.ap=6;r=go(s,{type:'play',uid:'u',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(3.8*st.atk*1.4)],'awakened unique: +20% +20%');
 // 5-1: 시작 특기 카드 +5%, 기준을 넘으면 +5% 더
 assert.deepEqual(starterBonus(gr,'lohen',{atk:150}),{pct:5,over:false,card:'l_pierce'});assert.equal(starterBonus(gr,'lohen',{atk:151}).pct,10);assert.equal(starterBonus(gr,'durin',{atk:999}).pct,0);
 // 7: 기준 초과 +5%, 넘는 10마다 +2%, 최대 +10% 추가
 gr.potential.lohen.n7=1;assert.deepEqual([150,151,160,171,200,400].map(a=>specBonus(gr,'lohen',{atk:a})),[0,5,7,9,15,15]);
 // 8: Lv1 지원 +10%, Lv2 패시브 +25%, Lv3 둘 다 한 번 더
 assert.deepEqual([0,1,2,3].map(lv=>{gr.potential.lohen.n8=lv;const b=partnerBoost(gr,'lohen');return [Math.round(b.support*100),Math.round(b.passive*100)];}),[[100,100],[110,100],[110,125],[120,150]]);
 // 4: 지팡이 묘기 모자 2장, 맹렬한 주먹 추적흔 5 이상 2회
 const t=arena(['lohen','kinich','lyney'],['y_cane','k_fist']);t.collection.growth.potential.lyney.n4=1;t.collection.growth.potential.kinich.n4=1;go(t,{type:'play',uid:'h0',target:foe(t).id});assert.equal(t.battle.hand.filter(c=>c.key==='y_tophat').length,2);
 t.battle.tracks=5;r=go(t,{type:'play',uid:'h1',target:foe(t).id});assert.equal(dmg(r).length,2);
 // 4: 빛의 응수는 소모한 보호막의 30%를 돌려받는다
 const i=arena(['illuga','lohen','durin'],['i_riposte']);i.collection.growth.potential.illuga.n4=1;i.shield=200;go(i,{type:'play',uid:'h0',target:foe(i).id});assert.equal(i.shield,60);
 // 1: 원정 시작 시 각성이 붙은 고유 카드 1장
 const v=lobby(9);v.collection.growth.potential.lohen.n1=1;go(v,{type:'newExpedition',party:['lohen','durin','illuga'],seed:9});const key=v.flashGift.lohen;assert.ok(v.heroes.lohen.acquired.includes(key));assert.ok(v.heroes.lohen.upgrades[key]);assert.ok(!V2_NO_AWAKEN.includes(key));assert.equal(v.flashGift.durin,undefined);
});

test('v0.48 §5 성유물: four slots, fixed and rolled mains, the other four kinds as subs, grades by value, dismantle 24~32, craft 100',()=>{
 assert.deepEqual(Object.fromEntries(Object.entries(ART_SETS).map(([k,v])=>[k,v.name])),{A:'길을 잃어버린 유산',B:'황금 변주',C:'바람의 연회',D:'주조자의 심장',E:'메아리숲의 자애',F:'향락의 기원'});
 assert.deepEqual(ART_MAIN_POOL,{1:['atkFlat'],2:['defFlat'],3:['atk','def','hp'],4:['atk','def','hp','cr','cd']});assert.deepEqual([ART_RULES.flatAtk,ART_RULES.flatDef,ART_RULES.mainPct,ART_RULES.mainCr,ART_RULES.mainCd,ART_RULES.storage,ART_RULES.craftCost],[20,15,15,20,40,300,100]);
 assert.deepEqual(ART_SUB_RANGE.cr,{B:[2,6],A:[7,10],S:[11,12]});assert.deepEqual(ART_SUB_RANGE.cd,{B:[4,12],A:[13,20],S:[21,24]});assert.deepEqual(ART_SUB_RANGE.atk,{B:[2,5],A:[6,8],S:[9,10]});
 assert.deepEqual([subGrade('cr',6),subGrade('cr',7),subGrade('cr',11),subGrade('cd',12),subGrade('cd',21),subGrade('hp',9)],['B','A','S','B','S','S']);
 let n=7;const roll=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;},seen=new Set();
 for(let i=0;i<600;i++){const a=rollArtifact(roll,{});a.id=i+1;assert.ok(validArtifact(a));const same=a.main.replace('Flat','');assert.deepEqual(a.subs.map(x=>x.k).sort(),['atk','def','hp','cd','cr'].filter(k=>k!==same).sort());seen.add(a.set+a.slot+a.main);assert.ok(dismantleValue(a)>=24&&dismantleValue(a)<=32);assert.equal(dismantleValue(a),20+artScore(a));}
 assert.ok(seen.size>40);for(const set of 'ABCDEF')for(const slot of [1,2,3,4])assert.ok(fs.existsSync(new URL(`../dist/assets/artifacts/${set}-${slot}.webp`,import.meta.url)));
 const s=lobby(),gr=live(s);no(s,{type:'artCraft',set:'A',slot:1});gr.dust=250;go(s,{type:'artCraft',set:'A',slot:1});go(s,{type:'artCraft',set:'E',slot:4});assert.equal(gr.dust,50);assert.equal(gr.artifacts.length,2);assert.deepEqual(gr.artifacts.map(a=>[a.set,a.slot]),[['A',1],['E',4]]);
 const [a,b]=s.collection.growth.artifacts;go(s,{type:'artEquip',hero:'lohen',id:a.id});assert.equal(heroStats('lohen',s).atk,Math.round(115*(1+0)+20));go(s,{type:'artEquip',hero:'durin',id:a.id});assert.equal(gr.equipped.lohen[0],null);assert.equal(gr.equipped.durin[0],a.id);
 no(s,{type:'artDismantle',ids:[a.id]});const worth=dismantleValue(b);go(s,{type:'artDismantle',ids:[b.id]});assert.equal(gr.dust,50+worth);go(s,{type:'artUnequip',hero:'durin',slot:1});go(s,{type:'artDismantle',ids:[a.id]});assert.equal(gr.artifacts.length,0);
 // 보관함 300개를 넘으면 등급 합계가 가장 낮은 것부터 저절로 분해
 for(let i=0;i<300;i++){const x=art('C',1,'atkFlat',{cr:12,cd:24,atk:10,def:10,hp:10});x.id=++gr.artSeq;gr.artifacts.push(x);}const low=art('C',2,'defFlat',{cr:2,cd:4,atk:2,def:2,hp:2});low.id=++gr.artSeq;gr.artifacts[5]=low;gr.dust=100;go(s,{type:'artCraft',set:'B',slot:3});
 assert.equal(gr.artifacts.length,300);assert.ok(!gr.artifacts.includes(low));assert.equal(gr.dust,24);
});
test('v0.48 §5 set effects: two-piece stats, four-piece conditions that only add damage or crit',()=>{
 const base={hp:400,atk:100,def:50,cr:.25,cd:1.5};const g=()=>normalizeGrowth(newGrowth(Object.keys(HEROES)),Object.keys(HEROES));
 const withSets=list=>{const gr=g();let id=0;for(const a of list){a.id=++id;gr.artifacts.push(a);gr.equipped.lohen[a.slot-1]=a.id;}return finalStats(base,{growth:gr,hero:'lohen'});};
 const z={cr:0,cd:0,atk:0,def:0,hp:0},plain=k=>({...art(k,1,'atkFlat'),subs:[{k:'def',v:2},{k:'hp',v:2},{k:'cd',v:4},{k:'cr',v:2}]});void z;void plain;
 let st=withSets([art('A',1,'atkFlat'),art('A',2,'defFlat')]);assert.ok(Math.abs(st.cr-(.25+.1+.14))<1e-9,'A 2: 치명 확률 +10% + 보조 7×2');assert.equal(st.atk,Math.round(100*1.06+20));assert.equal(st.def,Math.round(50*1.06+15));
 st=withSets([art('C',1,'atkFlat'),art('C',2,'defFlat'),art('F',3,'hp'),art('F',4,'cd')]);assert.equal(st.atk,Math.round(100*(1+.12+.06*3)+20));assert.equal(st.hp,Math.round(400*(1+.12+.15+.06*3)));assert.ok(Math.abs(st.cd-(1.5+.4+.14*3))<1e-9);assert.deepEqual(st.sets,{C:2,F:2});
 st=withSets([art('D',1,'atkFlat'),art('D',2,'defFlat')]);assert.equal(st.all,12);
 // 목표치: 치명에 몰아준 딜러 ≈ 65%, 보통 50~60% (보조 옵션 평균 7)
 st=withSets([art('C',1,'atkFlat'),art('C',2,'defFlat'),art('B',3,'atk'),art('B',4,'cr')]);assert.ok(Math.abs(st.cr-.66)<1e-9);st=withSets([art('C',1,'atkFlat'),art('C',2,'defFlat'),art('B',3,'atk'),art('B',4,'atk')]);assert.ok(Math.abs(st.cr-.53)<1e-9);
 // 4세트: E 보호막이 남아 있으면 +20%, F 손패 4장 이상이면 공격 카드 +20%, C 소멸 +20%(2중첩), D 연타 +10%(턴당 2회)
 const flat=k=>['atk','def','hp','cd','cr'].filter(x=>x!==k);void flat;
 const four=(set)=>[1,2,3,4].map(slot=>({set,slot,main:slot===1?'atkFlat':slot===2?'defFlat':'hp',subs:(slot===1?['def','hp','cd','cr']:slot===2?['atk','hp','cd','cr']:['atk','def','cd','cr']).map(k=>({k,v:k==='cd'?4:2}))}));
 const hitWith=(set,prep)=>{const s=arena(['lohen','durin','illuga'],['l_strike','l_strike','l_strike','l_strike','l_strike']);wear(s,'lohen',four(set));prep?.(s);const atk=heroStats('lohen',s).atk,r=go(s,{type:'play',uid:'h0',target:foe(s).id});return dmg(r)[0]/atk;};
 assert.ok(Math.abs(hitWith('E')-1)<.02);assert.ok(Math.abs(hitWith('E',s=>{s.shield=50;})-1.2)<.02);
 assert.ok(Math.abs(hitWith('F')-1.2)<.02,'four cards left in hand');assert.ok(Math.abs(hitWith('F',s=>{s.battle.hand.length=3;})-1)<.02);
 assert.ok(Math.abs(hitWith('C',s=>{s.battle.exhaustedThisTurn=1;})-1.2)<.02);assert.ok(Math.abs(hitWith('C',s=>{s.battle.exhaustedThisTurn=5;})-1.4)<.02);
 assert.ok(Math.abs(hitWith('D',s=>{s.battle.multiStacks={lohen:2};})-(1.12+.2))<.02,'D: 2세트 +12% · 4세트 +10% × 2');
 for(const k of 'ABCDEF'){assert.ok(ART_RULES.set2[k]&&ART_RULES.set4[k]);assert.doesNotMatch(ART_SETS[k].four,/기본 카드/);}
});
test('v0.48 §5-5 비경 · §6 방치: one wave (v0.51), two or three drops from the two sets, then the idle expedition starts',()=>{
 assert.deepEqual(Object.values(DOMAINS).map(d=>d.sets.join('')),['AB','CE','DF']);const s=vet(),gr=live(s);no(s,{type:'claimIdle',now:1e6});
 no(s,{type:'startDomain',id:1,saves:['x']});
 // v0.51 #2: 비경은 세이브 데이터로. 세이브가 없으면 잠겨 있다.
 const mk=h=>({id:'dom-'+h,hero:h,deck:[],level:3,equipment:{weapon:null,armor:null,accessory:null},value:0,ascension:0});
 for(const h of Object.keys(s.collection.saveData))s.collection.saveData[h]=[];assert.equal(domainUnlocked(s),false);no(s,{type:'startDomain',id:1,saves:[]});for(const h of ['lohen','durin','illuga'])s.collection.saveData[h]=[mk(h)];assert.equal(domainUnlocked(s),true);
 s.collection.saveData.lohen.push({...mk('lohen'),id:'dom-lohen2'});no(s,{type:'startDomain',id:1,saves:['dom-lohen','dom-lohen2']});
 const t0=1_700_000_000_000;go(s,{type:'startDomain',id:2,saves:['dom-lohen','dom-durin','dom-illuga'],now:t0});assert.equal(s.mode,'domain');assert.equal(s.phase,'battle');no(s,{type:'returnToLobby'});
 assert.deepEqual(runAscension(s),ascMods(0));for(const id of s.party)assert.equal(s.heroes[id].level,3,'the save data level');assert.deepEqual(s.collection.domainTeam,['dom-lohen','dom-durin','dom-illuga']);
 let wn=0;const win=()=>{for(let i=0;i<9&&s.phase==='battle';i++){const e=s.battle.enemies.find(x=>x.hp>0);if(!e)break;const c={uid:'w'+(wn++),owner:'lohen',key:'l_strike'};e.hp=1;e.ward=0;e.hitWard=0;e.echo=false;s.battle.hand.push(c);s.battle.ap=6;s.battle.noCrit=true;go(s,{type:'play',uid:c.uid,target:e.id});}};
 // v0.51 #11: 비경은 한 웨이브
 assert.ok(Object.values(DOMAINS).every(d=>d.fights.length===1));win();
 assert.equal(s.phase,'lobby');assert.equal(s.mode,'route');const r=s.lastDomainResult;assert.equal(r.cleared,true);assert.ok(r.drops.length>=2&&r.drops.length<=3);for(const id of r.drops)assert.ok(['C','E'].includes(gr.artifacts.find(a=>a.id===id).set));
 assert.equal(gr.domain.clears[2],1);assert.equal(gr.domain.idleAt,t0,'the idle clock starts at the first manual clear');assert.deepEqual(s.party,['lohen'],'the lobby state is back');
 // 30분에 40개, 최대 17시간(1,360개). 시계가 거꾸로 가거나 17시간을 넘기면 17시간으로 자른다
 const H=3600e3;assert.equal(IDLE_RULES.per,40);assert.equal(idleStatus(t0,t0+29*60e3).amount,0);assert.equal(idleStatus(t0,t0+30*60e3).amount,40);assert.equal(idleStatus(t0,t0+5.6*H).amount,440);assert.equal(idleStatus(t0,t0+17*H).amount,1360);assert.equal(idleStatus(t0,t0+90*H).amount,1360);assert.equal(idleStatus(t0,t0-5*H).amount,0); /* v0.54 §12: 시계가 거꾸로 가면 0(전에는 17시간분) */assert.equal(idleStatus(0,t0).active,false);
 assert.equal(idleNow(s,t0+2.25*H).amount,160);go(s,{type:'claimIdle',now:t0+2.25*H});assert.equal(gr.dust,160);assert.equal(gr.domain.idleAt,t0+2*H,'the unfinished half hour is kept');no(s,{type:'claimIdle',now:t0+2.3*H});
 go(s,{type:'claimIdle',now:t0+40*H});assert.equal(gr.dust,160+1360);assert.equal(gr.domain.idleAt,t0+40*H);
 // 저장 파일에 실려 간다
 const back=hydrate(serialize(s));assert.equal(back.collection.growth.domain.idleAt,t0+40*H);assert.equal(back.collection.growth.dust,1520);
 // 철수 · 전멸은 아무것도 주지 않는다
 const before=gr.artifacts.length;go(s,{type:'ackDomain'});go(s,{type:'startDomain',id:1,saves:['dom-lohen','dom-durin','dom-illuga'],now:t0});go(s,{type:'finishDomain'});assert.equal(s.lastDomainResult.cleared,false);assert.equal(gr.artifacts.length,before);
 const app=src('app.js');assert.match(app,/row\('event','비경',idleLine\(state,Date\.now\(\)\),'open-domain'/);assert.match(src('growth-ui.js'),/잔불 탐사대/);
});

test('v0.48 §7 심층: cumulative conditions, picked at the start, unlocked by a full clear, kept on the save as an imprint',()=>{
 assert.equal(ASC_MAX,10);assert.equal(ASCENSION.length,11);assert.match(ASCENSION[0].text,/심화 원정/);
 const m=lv=>ascMods(lv);/* v0.54 §11: 체력은 (1+r)^단계 — tests/v54가 본다 */assert.equal(m(0).hp,1);assert.ok(m(9).hp>m(8).hp&&m(8).hp>m(1).hp);assert.deepEqual([m(1).extraElite,m(2).extraElite],[0,1]);assert.deepEqual([m(2).shop,m(3).shop],[1,1.2]);assert.deepEqual([m(3).damage,m(4).damage],[1,1.1]);
 assert.deepEqual([m(4).healCut,m(5).healCut],[0,10]);assert.deepEqual([m(5).bossPlus,m(6).bossPlus],[false,true]);assert.deepEqual([m(6).hitStress,m(7).hitStress],[1,1.25]);assert.deepEqual([m(7).startInjury,m(8).startInjury],[false,true]);assert.deepEqual([m(9).doubleBoss,m(10).doubleBoss],[false,true]);
 assert.deepEqual([0,2,3,6,9,10].map(ascMatBonus),[0,0,1,2,3,3]);assert.equal(imprintMul(5),1.2);assert.ok(BOSS_GIMMICK_PLUS.mimicCut>BOSS_GIMMICK.mimicCut&&BOSS_GIMMICK_PLUS.stars>BOSS_GIMMICK.stars);assert.equal(RAID_RULES.maxTier,3);
 // 열린 단계 안에서만 고른다. 첫 원정(심화 전)에는 걸리지 않는다
 const first=lobby(3);first.collection.growth.ascension.unlocked=5;go(first,{type:'newExpedition',party:['lohen','durin','illuga'],seed:3,ascension:5});assert.equal(first.veteran,false);assert.equal(first.ascension,0);assert.equal(runAscension(first).lv,0);
 const s=vet(3),gr=live(s);gr.ascension.unlocked=9;go(s,{type:'newExpedition',party:['lohen','durin','illuga'],seed:3,ascension:10});assert.equal(s.ascension,9);assert.equal(gr.ascension.picked,9);
 const a=runAscension(s);assert.equal(a.lv,9);s.node=12;s.mode='route';const d=depthScale(s),b=depthScale({...s,ascension:0});/* v0.54 §11: 체력 (1+r)^9, 공격력 9단계 누적 +20% */assert.ok(Math.abs(d.hp/b.hp-Math.pow(1+ASC_RULES.hpGrowth,9))<1e-9);assert.ok(Math.abs(d.damage/b.damage-1.2)<1e-9);
 assert.equal(baseHeal(s),20);assert.equal(removalCost(s),Math.round(25*1.2));assert.equal(gearPrice(s,'plainSpear'),36);assert.equal(runMaterials(s,'clear'),6);assert.equal(runMaterials(s,'escape',18),5);
 assert.ok(s.ascInjury&&s.heroes[s.ascInjury.hero].body[s.ascInjury.part]===1,'stage 8: one light injury at the start');
 const count=map=>Object.values(map.columns).flat().filter(n=>n.type==='elite').length;assert.equal(count(generateMap(3,ROUTE,{extraElite:1})),count(generateMap(3,ROUTE))+1);assert.equal(s.map.x,1);
 // 완주하면 다음 단계가 열리고, 세이브 기록에 각인이 남는다
 s.phase='ending';s.claimedEnding=true;go(s,{type:'finishExpedition'});assert.equal(s.pendingSave.mats,6);for(const e of s.pendingSave.entries){assert.equal(e.entry.ascension,9);go(s,{type:'keepSaveData',hero:e.hero});}go(s,{type:'closeExpedition'});
 assert.equal(gr.ascension.unlocked,10);assert.equal(gr.lastGain.unlocked,10);assert.equal(gr.mats.lohen,6);
 // 레이드: 각인 1당 그 세이브 전투원의 공격력 · 방어력 · 체력 +4%. 성유물 · 잠재력은 지금 값
 const ids=['lohen','durin','illuga'].map(id=>s.collection.saveData[id][0].id);go(s,{type:'startRaid',saves:ids});assert.equal(s.heroes.lohen.imprint,9);const eq=s.heroes.lohen.equipment,plain=finalStats(baseStats('lohen'),{growth:gr,hero:'lohen',equipment:eq,gearWins:s.heroes.lohen.gearWins}),st=heroStats('lohen',s);
 assert.equal(st.atk,Math.round(plain.atk*1.36)===st.atk?st.atk:Math.round((110+(plain.atk-110))*1.36));assert.ok(st.hp>plain.hp*1.35&&st.hp<plain.hp*1.37);assert.ok(st.def>=Math.floor(plain.def*1.36));
 assert.match(src('growth-ui.js'),/asc-step/);assert.match(src('app.js'),/ascension:isVeteran\(state\.collection\)\?ascPick\|\|0:0/);
});
test('v0.48 §7 an escape never unlocks the next stage, and stage 10 ends with two bosses in a row',()=>{
 const s=vet(11),gr=live(s);gr.ascension.unlocked=3;go(s,{type:'newExpedition',party:['lohen','durin','illuga'],seed:11,ascension:3});s.phase='base';s.node=18;s.mode='route';s.baseId='route-18';s.baseInitialized=true;
 assert.equal(canEscape(s),true);go(s,{type:'escapeExpedition'});assert.equal(s.pendingSave.mats,2+1);for(const e of s.pendingSave.entries){assert.equal(e.entry.ascension,3,'the imprint is the same as a full clear');go(s,{type:'dropSaveData',hero:e.hero});}go(s,{type:'closeExpedition'});assert.equal(gr.ascension.unlocked,3);
 assert.match(src('engine.js'),/s\.challengeStage===bossCount\(s\)&&!s\.shortRun&&runAscension\(s\)\.doubleBoss\)\{beginBattle\(s,\['nightmare'\],events\)/);
});

test('v0.48 §8 · §10: version, guide items with screenshots, QA scenes, and the 로엔 ultimate on basic-card numbers',()=>{
 assert.match(VERSION,/^0\.(4[89]|[5-9]\d)$/);assert.equal(LOHEN_ULT_PCT,460);
 const titles=id=>GUIDE.find(c=>c.id===id).items.map(i=>i.title);assert.ok(titles('battle').includes('통합 보호막'));for(const t of ['원정 장비','거점 탈출'])assert.ok(titles('expedition').includes(t),t);for(const t of ['성유물','비경과 탐사대','잠재력','심층'])assert.ok(titles('lobby').includes(t),t);
 for(const id of ['gear','escape','artifacts','domain','potential','ascension'])for(const shot of GUIDE_SHOTS[id])assert.ok(fs.existsSync(new URL(`../dist/assets/guide/${shot}.webp`,import.meta.url)),shot);
 const shield=GUIDE.flatMap(c=>c.items).find(i=>i.id==='shield').pages.map(p=>p.text).join(' ');assert.match(shield,/파티 공용 하나/);assert.doesNotMatch(shield,/전투원 개인/);
 for(const k of ['gearOffer','growth','domainBattle','domainResult'])assert.ok(QA_SCENARIOS[k],k);const g=qaFixture('growth');assert.equal(g.phase,'lobby');assert.ok(g.collection.growth.artifacts.length>=30);assert.equal(qaFixture('domainBattle').mode,'domain');assert.equal(qaFixture('domainResult').lastDomainResult.cleared,true);
 const app=src('app.js');for(const k of ["['artifacts','성유물'","['potential','잠재력'",'open-domain','domainNext'])assert.ok(app.includes(k),k);
 const css=src('feedback-v28.css'),added=css.slice(css.indexOf('v0.48 §1'));assert.doesNotMatch(added,/backdrop-filter/);assert.doesNotMatch(added.replace(/var\(--v[wh],1v[wh]\)/g,''),/[\d.]v[wh]\b/,'new CSS uses --vw / --vh');
});
