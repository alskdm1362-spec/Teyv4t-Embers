import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {act,hydrate,serialize,findSave,ownedDeck,teamEntries,teamLost,takeSaveIdFixes,FARM_STEP_IDS,farmTutorialInDomain} from '../dist/engine.js';
import {SAVE_SLOTS,storeSaveEntry,dedupeSaveIds} from '../dist/savedata.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {qaTune} from '../dist/qa-tune.js';
import {FARM_STEPS,farmAdvance} from '../dist/farm-tutorial.js';
import {domainBar,domainNextPage} from '../dist/growth-ui.js';
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,a.type+': '+r.error);return r;};
const src=f=>fs.readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

// ── §1-1 세이브 ID는 다시 쓰지 않는다 ──
test('v0.54 §1-1: add → delete → add never brings back a used save ID',()=>{
 let s=hydrate(serialize(qaFixture('battle')));s.collection.saveData.lohen=[];
 s=qaTune(s,{type:'saveAdd',hero:'lohen'});const first=s.collection.saveData.lohen[0].id;
 s=qaTune(s,{type:'saveDelete',hero:'lohen',id:first});assert.equal(s.collection.saveData.lohen.length,0);
 s=qaTune(s,{type:'saveAdd',hero:'lohen'});assert.notEqual(s.collection.saveData.lohen[0].id,first,'deleted ID is not reused');
 const before=s.collection.saveSerial;s=qaTune(s,{type:'saveAdd',hero:'lohen'});assert.equal(s.collection.saveSerial,before+1,'the serial only grows');
});
test('v0.54 §1-1: after a full-list replace, a preset that pointed at the replaced record shows a lost slot, not the new record',()=>{
 let s=hydrate(serialize(qaFixture('battle')));s.collection.saveData.lohen=[];
 for(let i=0;i<SAVE_SLOTS;i++)s=qaTune(s,{type:'saveAdd',hero:'lohen'});
 const victim=s.collection.saveData.lohen[4].id;s.collection.presets[0]={saves:[victim,null,null]};s.collection.domainTeam=[victim,null,null];
 s=qaTune(s,{type:'saveAdd',hero:'lohen',replace:victim});const fresh=s.collection.saveData.lohen[0].id;
 assert.notEqual(fresh,victim);assert.equal(s.collection.presets[0].saves[0],victim,'the preset keeps its old ID');
 assert.equal(teamEntries(s,s.collection.presets[0].saves)[0],null);assert.deepEqual(teamLost(s,s.collection.presets[0].saves),[true,false,false]);
 assert.match(src('app.js'),/teamSlot\(e,i,'preset',\{lost:teamLost\(state,p\?\.saves\)\[i\]\}\)/);assert.match(src('app.js'),/teamSlot\(e,i,'domain',\{lost:teamLost/);
});
test('v0.54 §1-1: the savedata header states the no-reuse rule',()=>{assert.match(src('savedata.js'),/세이브 ID는 한 번 쓰면 다시 쓰지 않는다/);});

// ── §1-2 다시하기: 판단은 엔진 ──
test('v0.54 §1-2: retryDomain with a missing team record does not start; it sends you to the team screen with the gap empty',()=>{
 const s=qaFixture('domainResult');const [a,b,c]=s.lastDomainResult.saves;
 s.collection.saveData.durin=s.collection.saveData.durin.filter(e=>e.id!==b);
 const r=go(s,{type:'retryDomain',now:1});assert.notEqual(s.mode,'domain','no battle');assert.equal(s.lastDomainResult,null,'result closed');
 const ev=r.events.find(e=>e.type==='domainRetryBlocked');assert.ok(ev);assert.equal(ev.to,'team');assert.equal(ev.id,1);assert.match(ev.text,/두린의 기록이 없어 팀을 다시 채워야 합니다/);
 assert.deepEqual(s.collection.domainTeam,[a,null,c]);
});
test('v0.54 §1-2: retryDomain with every record present re-enters at once; the screen sends no save list',()=>{
 const s=qaFixture('domainResult');const saves=[...s.lastDomainResult.saves];go(s,{type:'retryDomain',now:1});
 assert.equal(s.mode,'domain');assert.deepEqual(s.domainRun.saves,saves);
 const app=src('app.js'),h=app.slice(app.indexOf("case'domain-again':"),app.indexOf("break;}",app.indexOf("case'domain-again':")));
 assert.match(h,/run\(\{type:'retryDomain',now:Date\.now\(\)\}\)/);assert.doesNotMatch(h,/teamEntries|filter\(Boolean\)/,'no filtering on screen');
 assert.match(app,/화면에서 데이터를 걸러 넘기지 않는다/);
});
test('v0.54 §1-2: startDomain with a lost slot is refused by the engine (the screen passes the team as is)',()=>{
 const s=qaFixture('domainResult');go(s,{type:'ackDomain'});const r=act(s,{type:'startDomain',id:1,saves:[s.collection.domainTeam[0],'save-gone-s999',null]});
 assert.equal(r.ok,false);assert.match(r.error,/사라진 기록/);
 assert.match(src('app.js'),/case'domain-start':run\(\{type:'startDomain',id:Number\(el\.dataset\.id\),saves:\[\.\.\.\(state\.collection\.domainTeam\|\|\[\]\)\]/);
});

// ── §1-3 첫 클리어 튜토리얼 ──
const tutorialDomain=()=>{const s=qaFixture('domainBattle');s.collection.farmTutorial={step:FARM_STEP_IDS.indexOf('battle'),art:null};return s;};
test('v0.54 §1-3 (가): no retreat button in the tutorial domain and the engine refuses finishDomain; outside the tutorial retreat still works',()=>{
 assert.deepEqual(FARM_STEPS.map(x=>x.id),FARM_STEP_IDS,'engine and coach share the step order');
 const s=tutorialDomain();assert.ok(farmTutorialInDomain(s));assert.doesNotMatch(domainBar(s),/domain-retreat/);assert.doesNotMatch(domainNextPage(s),/domain-retreat/);
 const r=act(s,{type:'finishDomain'});assert.equal(r.ok,false);assert.match(r.error,/튜토리얼 중에는 철수할 수 없습니다/);
 const free=qaFixture('domainBattle');assert.ok(!farmTutorialInDomain(free));assert.match(domainBar(free),/domain-retreat/);go(free,{type:'finishDomain'});assert.equal(free.lastDomainResult.reason,'retreat');
});
test('v0.54 §1-3 (나)(다): a clear goes on to the loot step; a wipe goes back to 「pick」 once, and a later clear goes to the end',()=>{
 const s=tutorialDomain(),ui={modal:'domain-result'};
 // 전멸
 s.lastDomainResult={id:1,cleared:false,reason:'defeat',drops:[],saves:[],party:[]};
 let r=farmAdvance(s,ui);assert.ok(r.moved);assert.equal(FARM_STEP_IDS[s.collection.farmTutorial.step],'pick');assert.equal(s.collection.farmTutorial.retry,true);
 const pick=FARM_STEPS.find(x=>x.id==='pick');assert.match(pick.target(s),/domain-ack/,'first the result 「확인」');assert.deepEqual(pick.copy(s),['다시 도전','이번에는 돌파하지 못했습니다. 다시 도전해 보세요.']);
 // 결과를 닫고 다시 돌파
 s.lastDomainResult=null;assert.match(pick.target(s),/domain-pick/);
 s.collection.farmTutorial.step=FARM_STEP_IDS.indexOf('battle');delete s.collection.farmTutorial.retry;
 const art=s.collection.growth.artifacts[0]?.id??null;s.lastDomainResult={id:1,cleared:true,reason:'victory',drops:art?[art]:[],saves:[],party:[]};
 r=farmAdvance(s,ui);assert.equal(FARM_STEP_IDS[s.collection.farmTutorial.step],'loot');
});
test('v0.54 §1-3 (라): reaching the equip steps with no artifact ID ends the tutorial instead of trapping the player',()=>{
 const s=tutorialDomain();s.collection.farmTutorial={step:FARM_STEP_IDS.indexOf('people'),art:null};assert.deepEqual(farmAdvance(s,{}),{moved:true,finished:true});
 s.collection.farmTutorial={step:FARM_STEP_IDS.indexOf('slot'),art:'art-that-was-melted'};assert.equal(farmAdvance(s,{}).finished,true);
});
test('v0.54 §1-3: the first-run tutorial has no expedition exit either (lobby and defeat screens hide 「원정 종료」, engine refuses)',()=>{
 const app=src('app.js');assert.match(app,/state\.tutorial\?\.active\?'':button\('원정 종료','finish-confirm'/);assert.match(app,/state\.tutorial\?\.active\?'':button\('원정 종료 · 세이브 데이터 기록','finish-expedition'\)/);
 assert.match(src('engine.js'),/튜토리얼을 마친 뒤 원정을 끝낼 수 있습니다/);
});

// ── §2 이미 겹친 ID 정리 ──
const v52Save=()=>{const s=qaFixture('domainResult');const top=s.collection.saveData.lohen[0];const dup={...JSON.parse(JSON.stringify(top)),value:(top.value||0)+77,savedAt:'LOWER'};
 s.collection.saveData.lohen=[top,dup];s.collection.saveData.cyno=[{...JSON.parse(JSON.stringify(top)),hero:'cyno',savedAt:'OTHER-HERO'}];delete s.collection.saveSerial;s.collection.presets[0]={saves:[top.id,null,null]};return {json:serialize(s),id:top.id};};
test('v0.54 §2: a v0.52-shaped save with duplicate IDs loads with distinct IDs; the top record keeps the ID and the preset still points at it',()=>{
 const {json,id}=v52Save();takeSaveIdFixes();const s=hydrate(json);assert.equal(takeSaveIdFixes(),2,'two duplicates renamed (same hero and across heroes)');
 const all=Object.values(s.collection.saveData).flat().map(e=>e.id);assert.equal(new Set(all).size,all.length);
 assert.equal(s.collection.saveData.lohen[0].id,id,'top keeps the original ID');assert.notEqual(s.collection.saveData.lohen[1].id,id);
 assert.equal(findSave(s,s.collection.presets[0].saves[0]).savedAt,s.collection.saveData.lohen[0].savedAt,'preset → top record');
 const lower=s.collection.saveData.lohen[1].id;go(s,{type:'deleteSaveData',hero:'lohen',id:lower});assert.deepEqual(s.collection.saveData.lohen.map(e=>e.id),[id],'deleting the lower one removes only it');
 assert.ok(Number.isFinite(s.collection.saveSerial));
 assert.equal(dedupeSaveIds(s.collection),0,'second pass changes nothing');
});

// ── §3 QA 도구: 모든 갈래에 테스트 하나씩 ──
import {mountQaTune,TUNE_TABS,span} from '../dist/qa-tune.js';
const tuneBase=()=>hydrate(serialize(qaFixture('battle')));
const QA_BRANCH_TESTS={
 run:()=>{const s=qaTune(tuneBase(),{type:'run',gold:1234,ap:5});assert.equal(s.gold,1234);assert.equal(s.battle.ap,5);},
 hero:()=>{const s=tuneBase();s.heroes.lohen.level=3;s.heroes.lohen.xp=29;const t=qaTune(s,{type:'hero',hero:'lohen',level:3,xp:29,stress:40,scar:0,lost:0});
  assert.equal(t.heroes.lohen.xp,29,'xp kept above the per-level cap');assert.equal(t.heroes.lohen.stress,40,'only stress changed');},
 addCard:()=>{const s=qaTune(tuneBase(),{type:'addCard',hero:'lohen',key:'l_javelin'});assert.ok(s.heroes.lohen.acquired.includes('l_javelin'));},
 removeCard:()=>{const t=qaTune(tuneBase(),{type:'addCard',hero:'lohen',key:'l_javelin'}),n=ownedDeck(t,'lohen').length,card=ownedDeck(t,'lohen').find(c=>c.key==='l_strike');
  const u=qaTune(t,{type:'removeCard',hero:'lohen',uid:card.uid});assert.equal(ownedDeck(u,'lohen').length,n-1);assert.throws(()=>qaTune(t,{type:'removeCard',hero:'lohen',uid:'nope'}),/덱에 없는 카드/);},
 restoreDeck:()=>{const s=qaTune(qaTune(tuneBase(),{type:'addCard',hero:'lohen',key:'l_javelin'}),{type:'restoreDeck',hero:'lohen'});assert.deepEqual(s.heroes.lohen.acquired,[]);},
 awaken:()=>{const s=qaTune(tuneBase(),{type:'awaken',hero:'lohen',key:'l_pierce',branch:''});assert.equal(s.heroes.lohen.upgrades.l_pierce,undefined);assert.throws(()=>qaTune(tuneBase(),{type:'awaken',hero:'lohen',key:'l_pierce',branch:'Z'}),/없는 각성/);},
 saveAdd:()=>{const s=qaTune(tuneBase(),{type:'saveAdd',hero:'lohen',outcome:'defeat'});assert.equal(s.collection.saveData.lohen[0].outcome,'defeat');},
 saveEdit:()=>{let s=qaTune(tuneBase(),{type:'saveAdd',hero:'lohen',outcome:'retreat'});const e=s.collection.saveData.lohen[0];e.level=3;s=qaTune(s,{type:'saveEdit',hero:'lohen',id:e.id,value:321,level:3});
  assert.equal(s.collection.saveData.lohen[0].value,321);assert.equal(s.collection.saveData.lohen[0].outcome,'retreat');},
 saveDelete:()=>{let s=qaTune(tuneBase(),{type:'saveAdd',hero:'lohen'});const id=s.collection.saveData.lohen[0].id;s.collection.saveData.lohen[0].locked=true;
  assert.throws(()=>qaTune(s,{type:'saveDelete',hero:'lohen',id}),/잠긴/);s.collection.saveData.lohen[0].locked=false;s=qaTune(s,{type:'saveDelete',hero:'lohen',id});assert.ok(!findSave(s,id));},
 saveClear:()=>{let s=qaTune(qaTune(tuneBase(),{type:'saveAdd',hero:'lohen'}),{type:'saveAdd',hero:'lohen'});s.collection.saveData.lohen[0].locked=true;s=qaTune(s,{type:'saveClear',hero:'lohen'});assert.equal(s.collection.saveData.lohen.length,1);},
 progress:()=>{const s=qaTune(tuneBase(),{type:'progress',clears:4,runs:6,tutorialDone:true});assert.equal(s.collection.clears,4);assert.equal(s.collection.runs,6);},
 'progress.farmTutorial=reset':()=>{const s=qaTune(tuneBase(),{type:'progress',farmTutorial:'reset'});assert.deepEqual(s.collection.farmTutorial,{force:true});},
 'progress.farmTutorial=done':()=>{const s=tuneBase();s.collection.farmTutorial={force:true};const t=qaTune(s,{type:'progress',farmTutorial:'done'});
  assert.deepEqual(t.collection.farmTutorial,{step:99,art:null,done:true},'「끝낸 것으로」 takes effect and leaves no force');},
 'progress.unlock':()=>{const s=qaTune(tuneBase(),{type:'progress',unlock:'cyno',on:true});assert.ok(s.collection.unlocked.includes('cyno'));},
 'progress.mats':()=>{const s=qaTune(tuneBase(),{type:'progress',matsHero:'lohen',mats:7});assert.equal(s.collection.growth.mats.lohen,7);},
 'progress.dust':()=>{const s=qaTune(tuneBase(),{type:'progress',dust:55});assert.equal(s.collection.growth.dust,55);},
 'progress.guide':()=>{const s=tuneBase();s.collection.guideSeen=['x'];assert.deepEqual(qaTune(s,{type:'progress',guide:'reset'}).collection.guideSeen,[]);},
};
test('v0.54 §3-1: every qaTune op branch has a test (a new branch without one fails here)',()=>{
 const code=src('qa-tune.js'),body=code.slice(code.indexOf('export function qaTune'),code.indexOf('/* ---------------- 패널'));
 const cases=[...body.matchAll(/case '([a-zA-Z]+)'/g)].map(m=>m[1]),progress=[...body.matchAll(/op\.(farmTutorial)==='([a-z]+)'|if\(op\.(unlock|matsHero|guide)\b|op\.(dust)!=null/g)].map(m=>m[1]?`progress.${m[1]}=${m[2]}`:`progress.${(m[3]||m[4]).replace('matsHero','mats')}`);
 const need=[...cases,...progress],missing=need.filter(k=>!QA_BRANCH_TESTS[k]);assert.deepEqual(missing,[],'branches without a test');assert.ok(need.length>=17,need.join(','));
 for(const [k,fn] of Object.entries(QA_BRANCH_TESTS)){try{fn();}catch(e){e.message=`[${k}] `+e.message;throw e;}}
});
test('v0.54 §3-2: every number field in the QA panel holds its value inside min..max (level 3 · xp 29 included)',()=>{
 let s=tuneBase();s.heroes.lohen.level=3;s.heroes.lohen.xp=29;s=qaTune(s,{type:'saveAdd',hero:'lohen'});s.collection.saveData.lohen[0].ascension=99;
 let click=null;const root={innerHTML:'',addEventListener(t,f){if(t==='click')click=f;}};const ui=mountQaTune({root,getState:()=>s,send(){},status(){}});const bad=[];
 for(const [tab] of TUNE_TABS){click({target:{closest:()=>({dataset:{qtTab:tab},hasAttribute:()=>false})}});
  for(const m of root.innerHTML.matchAll(/<input name="([^"]+)" type="number" min="([^"]*)" max="([^"]*)" value="([^"]*)"/g)){const [,name,min,max,v]=m;if(v!==''&&(+v<+min||+v>+max))bad.push(`${tab}:${name} ${v} ∉ ${min}..${max}`);}}
 assert.deepEqual(bad,[]);assert.deepEqual(span(0,19,29),[0,29]);
});

// ── §5 한 줄 코드 안의 // 주석 금지 ──
// 압축된 줄에서 // 주석 뒤에 코드(else if · case · break; · } · if( …)가 이어지면, 그 코드는 주석이 되어 사라진다(v0.53 qa-tune.js L48).
// 문자열 · 정규식 · URL(://) 속 //는 뺀다. 고치기 전 qa-tune.js(tests/fixtures/qa-tune-v053.js.txt)에서 실패하는지도 같이 본다.
const COMMENT_CODE=/(?:\belse\s*(?:if\b|\{)|\bcase\s+['"`\w]|\bbreak;|\breturn\b[^가-힣]*;|\}\s*(?:else|case|break|;)|;\s*(?:const|let|if|for|break|return)\b|\bif\(|=>\{)/;
function commentEatsCode(text){const out=[];text.split('\n').forEach((line,i)=>{
 // 문자열 · 템플릿 · 정규식 비슷한 것은 지우고 본다
 let s='',q=null;for(let k=0;k<line.length;k++){const c=line[k];if(q){if(c==='\\'){k++;continue;}if(c===q)q=null;continue;}if(c==='"'||c==="'"||c==='`'){q=c;s+='""';continue;}
  if(c==='/'&&line[k+1]==='/'&&line[k-1]!==':'&&line[k-1]!=='\\'){const rest=line.slice(k+2);if(COMMENT_CODE.test(rest))out.push({line:i+1,text:line.trim().slice(0,160)});break;}
  if(c==='/'&&line[k+1]!=='/'&&line[k+1]!=='*'&&/[=(,:!&|?;{}\[]\s*$/.test(s)){let j=k+1,cls=false;for(;j<line.length;j++){const d=line[j];if(d==='\\'){j++;continue;}if(d==='[')cls=true;else if(d===']')cls=false;else if(d==='/'&&!cls)break;}k=j;s+='R';continue;}
  s+=c;}
});return out;}
test('v0.54 §5: no line in dist/*.js has code swallowed by a // comment (and the check catches the v0.53 qa-tune.js line 48)',()=>{
 const dir=new URL('../dist/',import.meta.url),bad=[];for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')))for(const r of commentEatsCode(fs.readFileSync(new URL(f,dir),'utf8')))bad.push(`${f}:${r.line} ${r.text.slice(0,90)}`);
 assert.deepEqual(bad,[],'// 주석 뒤 같은 줄에 코드가 있습니다 — /* */로 바꾸거나 줄을 나누세요');
 const old=commentEatsCode(fs.readFileSync(new URL('./fixtures/qa-tune-v053.js.txt',import.meta.url),'utf8'));assert.deepEqual(old.map(r=>r.line),[48],'the old swallowed else-if is caught');
});

// ── §7 역할별 능력치 ──
import {HEROES,HERO_STATS,ROLE_STATS,heroStats,partyMaxHp} from '../dist/engine.js';
import {POT_HERO} from '../dist/growth.js';
test('v0.54 §7-1 · 7-2: every fighter has a stat role and its stats come from the role table (role names stay off the screen)',()=>{
 const want={lohen:'dealer',cyno:'dealer',kinich:'dealer',durin:'subDealer',lyney:'utility',jahoda:'pureSupport',illuga:'shielder',citlali:'pureSupport',ganyu:'shielder',collei:'utility'};
 for(const [id,h] of Object.entries(HEROES)){assert.equal(h.statRole,want[id],id);assert.deepEqual(HERO_STATS[id],ROLE_STATS[h.statRole],id);}
 assert.deepEqual(ROLE_STATS.dealer,{hp:400,atk:115,def:40,cr:.25,cd:1.5});assert.deepEqual(ROLE_STATS.subDealer,{hp:430,atk:100,def:45,cr:.25,cd:1.5});
 assert.deepEqual(ROLE_STATS.utility,{hp:460,atk:85,def:50,cr:.25,cd:1.5});assert.deepEqual(ROLE_STATS.pureSupport,{hp:520,atk:75,def:60,cr:.25,cd:1.5});assert.deepEqual(ROLE_STATS.shielder,{hp:500,atk:65,def:80,cr:.25,cd:1.5});
 for(const f of ['app.js','guide.js','growth-ui.js','record-ui.js','menu-ui.js'])assert.doesNotMatch(src(f),/statRole|ROLE_NAMES/,f+' must not show the internal role');
});
test('v0.54 §7-2: the role order holds for every fighter (adding a fighter keeps it)',()=>{
 const order={atk:['dealer','subDealer','utility','pureSupport','shielder'],def:['shielder','pureSupport','utility','subDealer','dealer'],hp:['pureSupport','shielder','utility','subDealer','dealer']};
 for(const [k,roles] of Object.entries(order))for(let i=1;i<roles.length;i++)assert.ok(ROLE_STATS[roles[i-1]][k]>ROLE_STATS[roles[i]][k],`${k}: ${roles[i-1]} > ${roles[i]}`);
 const rank=(k,id)=>order[k].indexOf(HEROES[id].statRole);
 for(const k of Object.keys(order))for(const a of Object.keys(HEROES))for(const b of Object.keys(HEROES))if(rank(k,a)<rank(k,b))assert.ok(HERO_STATS[a][k]>HERO_STATS[b][k],`${k} ${a} > ${b}`);
 const cr=new Set(Object.values(HERO_STATS).map(s=>s.cr)),cd=new Set(Object.values(HERO_STATS).map(s=>s.cd));assert.equal(cr.size,1);assert.equal(cd.size,1);assert.equal([...cd][0],1.5);
});
test('v0.54 §7-4: potential thresholds are base × 1.3 rounded up to tens (n5a and n7, every fighter)',()=>{
 const rule=(id,stat)=>Math.ceil(HERO_STATS[id][stat]*1.3/10)*10;
 for(const id of Object.keys(HEROES))for(const k of ['n5a','n7']){const n=POT_HERO[id][k];if(!n?.th)continue;assert.equal(n.th,rule(id,n.stat),`${id} ${k}`);if(n.text)assert.ok(n.text.includes(String(n.th)),`${id} ${k} text shows ${n.th}`);}
 assert.deepEqual(Object.fromEntries(Object.keys(HEROES).map(id=>[id,POT_HERO[id].n7.th])),{lohen:150,durin:130,illuga:110,jahoda:80,kinich:150,lyney:120,cyno:150,citlali:80,ganyu:110,collei:120});
});
test('v0.54 §7-6: party HP follows the new table (로엔 · 사이노 · 야호다 1,200 → 1,320)',()=>{
 const s=qaFixture('base');s.party=['lohen','cyno','jahoda'];assert.equal(partyMaxHp(s),400+400+520);
});
// 튜토리얼 대본대로 정직하게 싸운다(치트 없음). 첫 원정 튜토리얼 전투 두 판을 새 능력치로 이긴다.
function tutorialBattle(scene){const s=qaFixture(scene),card=k=>s.battle.hand.find(c=>c.key===k);let turns=0;
 for(let n=0;n<400&&s.phase==='battle';n++){const t=s.tutorial,b=s.battle,foe=b.enemies.find(e=>e.hp>0);turns=b.turn;let r;
  switch(t.active?t.step:'free'){case 'cost':case 'refill':r=act(s,{type:'tutorialNext'});break;case 'attack-select':r=act(s,{type:'tutorialSelect',uid:card('l_strike').uid});break;case 'attack-use':r=act(s,{type:'play',uid:card('l_strike').uid,target:foe.id});break;
   case 'defense-select':r=act(s,{type:'tutorialSelect',uid:card('l_guard').uid});break;case 'defense-use':r=act(s,{type:'play',uid:card('l_guard').uid});break;case 'end-turn':r=act(s,{type:'endTurn'});break;
   case 'partner-select':r=act(s,{type:'tutorialSelect',hero:'lohen',kind:'support'});break;case 'partner-use':r=act(s,{type:'support',hero:'lohen',target:foe.id});break;
   default:{r=null;for(const c of [...b.hand]){const x=act(s,{type:'play',uid:c.uid,target:foe.id});if(x.ok){r=x;break;}}r??=act(s,{type:'endTurn'});}}
  assert.ok(r.ok,`${scene}: ${r.error}`);}
 return {won:s.phase!=='battle'&&s.phase!=='defeat',turns};}
test('v0.54 §7-6: the first-run tutorial battles are still won with the new stats (heroStats plain path, no cheats)',()=>{
 for(const scene of ['tutorial','partner']){const r=tutorialBattle(scene);assert.ok(r.won,scene);assert.ok(r.turns<=6,`${scene} took ${r.turns} turns`);}
});

// ── §8 문구 ──
import {KEYWORDS,EMBER_TERMS} from '../dist/keywords.js';
import {SKILL_COPY,skillKeywords} from '../dist/presentation-ui.js';
import {cardTextHTML,partnerLines} from '../dist/card-text.js';
import {PARTNER_PASSIVES,CARDS} from '../dist/engine.js';
import {V2_PARTNERS,V2_PASSIVES} from '../dist/cards-v2.js';
const allDist=()=>fs.readdirSync(new URL('../dist/',import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>[f,src(f)]);
test('v0.54 §8-1: 「전환」 is a keyword; the Kinich ultimate and passive say 전환 and the mode cards are explained only in its tooltip',()=>{
 assert.deepEqual(KEYWORDS.switch,{name:'전환',desc:'「추적」↔「분쇄」 모드를 바꾼다. 「추적」에서는 「추적 사격」, 「분쇄」에서는 「비늘 포격」이 생성된다. 지원 게이지를 쓰지 않으며 턴당 1회'});
 assert.equal(SKILL_COPY.ultimate.kinich[1],'전환. 전환할 때 「아쥬의 참견」 1장 생성. 모드에 따라 생성되는 특수 카드가 달라진다.');assert.deepEqual(skillKeywords('kinich','ultimate'),['switch']);
 const html=cardTextHTML(SKILL_COPY.ultimate.kinich[1],{keywords:skillKeywords('kinich','ultimate')});assert.match(html,/^<span class="ct-kw">\[ 전환 \]<\/span><span class="ct-body">전환할 때/);
 assert.equal(V2_PASSIVES.kinich,'필살기 카드로 전환한다. 전환할 때 「아쥬의 참견」 생성. 모드에 따라 생성되는 특수 카드가 달라진다. 연타 1타마다 추적흔 1(최대 10).');
 assert.equal(CARDS.k_loop.text,'피해 40% × 2회. 지금 모드의 특수 카드 1장 생성.');
 for(const [f,t] of allDist())assert.ok(!t.includes('(추적: 「추적 사격」 / 분쇄: 「비늘 포격」)'),f+' still has the mode bracket');
 assert.match(src('app.js'),/skillKeywords\(hero,kind\)/);assert.match(src('app.js'),/skillKeywords\(id,kind\)/);
 assert.match(src('guide.js'),/필살기 카드가 \*\*전환\*\*이고/);
});
test('v0.54 §8-2: 되비춤 reads 「되비춤 N%」 everywhere (numbers kept) and the term explains the basis',()=>{
 for(const [f,t] of allDist())assert.ok(!t.includes('되비춤('),f+' still has 「되비춤(」');
 assert.equal(CARDS.i_counter.text,'방어력 기반 보호막 200%. 되비춤 100%.');assert.match(SKILL_COPY.ultimate.illuga[1],/되비춤 133% 준비/);
 assert.equal(EMBER_TERMS.reflect.desc,'보호막으로 공격을 전부 막아내면 공격자에게 반격. 「되비춤 N%」는 방어력 기반 피해 N%');
 assert.match(src('card-insights.js'),/되비춤 \$\{Math\.round\(\(e\.reflect\|\|e\.counter\)\*100\/9\)\}% 준비\./);
});
test('v0.54 §8-3: partner descriptions break at every sentence, add-ons go on the last line, and every partner view uses the one function',()=>{
 assert.deepEqual(partnerLines(PARTNER_PASSIVES.varka.desc),['뽑을 카드 더미에 생성된 서리 파편은 첫 추가공격 피해 +40%.','한 번에 서리 파편이 3장 이상 버려지면 추가공격이 적 전체로 퍼진다.','전투당 되돌리기 +1회 · 붕괴 극복 시 보호막']);
 assert.deepEqual(partnerLines('피해 1.5배가 된다. 끝.'),['피해 1.5배가 된다.','끝.'],'no cut inside a number');
 for(const p of Object.values(PARTNER_PASSIVES))assert.equal(partnerLines(p.desc).join(' ').replace(/\s+/g,' '),p.desc.replace('. · ','. ').replace(/\s+/g,' '));
 const app=src('app.js');assert.equal((app.match(/partnerDescHTML\(/g)||[]).length,2);assert.doesNotMatch(app,/PARTNER_PASSIVES\[p\]\.desc\}<|partner\.desc:d\.summary/);
});

// ── v0.54 후속(나모 님 12-03): 계수 조정 2 · 3, 긴 파트너 설명 글자 축소 ──
import {partnerDescLen} from '../dist/card-text.js';
test('v0.54 후속 2: 야호다 「은닉 보급품」 · 리니 「모자 인사」 방어력 125% (안정 175%) — 일루가 1코(80)보다 작다',()=>{
 for(const k of ['j_cache','y_hat'])assert.match(CARDS[k].text,/^방어력 기반 보호막 125%/,k);
 assert.ok(Math.round(HERO_STATS.jahoda.def*1.25)<80&&Math.round(HERO_STATS.lyney.def*1.25)<80);
 assert.doesNotMatch(src('cards-v2.js').split('\n').filter(l=>/은닉 보급품|모자 인사/.test(l)).join('\n'),/보호막 150%|SH\(150/);
});
test('v0.54 후속 3: 일루가 지원 피해 222 → 250% (글과 엔진이 같다)',()=>{
 assert.match(SKILL_COPY.support.illuga[1],/^적 하나에게 피해 250%/);assert.match(src('engine.js'),/if\(id==='illuga'\)\{damageEnemy\(s,e,22\.5\*k,/);assert.equal(Math.round(22.5*100/9),250);
});
test('v0.54 후속: long partner descriptions get a smaller font tier on both partner views (no scroll on 844×390)',()=>{
 assert.equal(partnerDescLen(PARTNER_PASSIVES.tighnari.desc),'xlong');assert.equal(partnerDescLen(PARTNER_PASSIVES.albedo.desc),'xlong');assert.equal(partnerDescLen(PARTNER_PASSIVES.flins.desc),'long');assert.equal(partnerDescLen(PARTNER_PASSIVES.mualani.desc),'');
 const app=src('app.js');assert.equal((app.match(/data-len=\\?"\$\{partnerDescLen\(/g)||[]).length,2);
 const css=src('feedback-v28.css');for(const k of ['.file-profile>p.partner-desc[data-len="xlong"]{font-size:9.5px','.file-profile>p.partner-desc[data-len="long"]{font-size:10px'])assert.ok(css.includes(k),k);
});

// ── §12 방치 보상: 기기 시계가 거꾸로 가면 0 ──
import {idleStatus,IDLE_RULES} from '../dist/growth.js';
test('v0.54 §12: idle reward — 30분 40개, 시계를 1시간 뒤로 돌리면 0이고 기준 시각이 지금으로, 그 뒤 30분 40개, 20시간은 17시간분 1,360개',()=>{
 const T0=1_800_000_000_000,H=3600e3,s=qaFixture('growth'),gr=s.collection.growth;gr.domain.idleAt=T0;
 assert.equal(idleStatus(T0,T0+H/2).amount,40,'(가) 30분');
 const back=T0-H,st=idleStatus(T0,back);assert.equal(st.amount,0);assert.equal(st.rewind,true);
 go(s,{type:'idleSync',now:back});assert.equal(s.collection.growth.domain.idleAt,back,'(나) 기준 시각이 지금으로');
 assert.equal(idleStatus(s.collection.growth.domain.idleAt,back+H/2).amount,40,'(나) 그 뒤 30분 40개');
 const t=qaFixture('growth');t.collection.growth.domain.idleAt=T0;const dust=t.collection.growth.dust;go(t,{type:'claimIdle',now:T0-H});assert.equal(t.collection.growth.dust,dust,'거꾸로 간 시계로 받기: 0개');assert.equal(t.collection.growth.domain.idleAt,T0-H);
 assert.equal(idleStatus(T0,T0+20*H).amount,1360,'(다) 20시간 → 17시간분');assert.equal(IDLE_RULES.capMs,17*H);
 const u=qaFixture('growth');u.collection.growth.domain.idleAt=T0;const r=act(u,{type:'idleSync',now:T0+H});assert.ok(r.ok);assert.equal(u.collection.growth.domain.idleAt,T0,'정상 시계면 idleSync는 아무것도 바꾸지 않는다');
 assert.match(src('growth.js'),/시계가 거꾸로 갔으면\(now < last\) 쌓인 양 0/);assert.doesNotMatch(src('growth.js'),/시계가 거꾸로 갔거나 17시간을 넘겼으면 17시간으로 자른다/);
});

// ── §11 심층 적 체력 ──
import {ascMods,ASC_RULES,ASCENSION,ascMulLine} from '../dist/growth.js';
import {ascensionPicker} from '../dist/growth-ui.js';
test('v0.54 §11: enemy HP grows (1 + r)^level, level 9 adds attack (total +20%), the table and the picker say so',()=>{
 const r=ASC_RULES.hpGrowth;assert.ok([.08,.1,.12].includes(r),'r is one of the measured candidates');
 for(let lv=0;lv<=10;lv++)assert.ok(Math.abs(ascMods(lv).hp-Math.pow(1+r,lv))<1e-12,`level ${lv}`);
 assert.deepEqual([3,4,8,9,10].map(l=>ascMods(l).damage),[1,1.1,1.1,1.2,1.2]);
 assert.equal(ASCENSION[1].text,`적 체력이 단계마다 ${Math.round(r*100)}% 늘어난다(누적)`);assert.equal(ASCENSION[9].text,'적 공격력 +10% (누적 +20%)');
 assert.equal(ascMulLine(10),`적 체력 ×${(Math.round(Math.pow(1+r,10)*100)/100).toFixed(2)} · 공격력 ×1.2`);
 const s=qaFixture('growth');s.collection.growth.ascension.unlocked=10;assert.match(ascensionPicker(s,10),new RegExp(`<p class="asc-mul">적 체력 ×[0-9.]+ · 공격력 ×1\\.2</p>`));
 assert.equal(ASC_RULES.imprint,.04,'imprint unchanged');assert.ok(!('hpStep' in ASC_RULES));
});
