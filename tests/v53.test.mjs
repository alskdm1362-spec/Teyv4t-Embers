import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {act,hydrate,serialize,levelCap,XP_PER_LEVEL,findSave} from '../dist/engine.js';
import {SAVE_SLOTS,SAVE_OUTCOMES,saveSlotProblem,uniqueSaveId,storeSaveEntry,normalizeOutcome} from '../dist/savedata.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {qaTune} from '../dist/qa-tune.js';
import {FARM_STEPS,farmTutorialStart,farmTutorialActive} from '../dist/farm-tutorial.js';
import {clearScreenView} from '../dist/clear-screen.js';
import {preloadDiff} from '../tools/make-preload.mjs';
const file=p=>fileURLToPath(new URL('../'+p,import.meta.url)),src=n=>fs.readFileSync(file('dist/'+n),'utf8');
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;};

test('v0.53 §1-1: the preload list tool resolves paths with fileURLToPath, writes with a report and checks with --check',()=>{
 const tool=fs.readFileSync(file('tools/make-preload.mjs'),'utf8');assert.match(tool,/fileURLToPath\(new URL\('\.\.\/dist\/',import\.meta\.url\)\)/);assert.match(tool,/import\.meta\.url===pathToFileURL\(process\.argv\[1\]\)\.href/);assert.doesNotMatch(tool.replace(/\/\/.*$/gm,''),/\.pathname/);
 const d=preloadDiff();assert.deepEqual([d.missing.length,d.extra.length,d.order],[0,0,false]);
 const r=spawnSync(process.execPath,[file('tools/make-preload.mjs'),'--check'],{encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);assert.match(r.stdout,/최신/);
 const wf=fs.readFileSync(file('.github/workflows/test.yml'),'utf8');assert.match(wf,/windows-latest/);assert.match(wf,/ubuntu-latest/);assert.match(wf,/make-preload\.mjs --check/);
});

test('v0.53 §1-2: 「다시하기」 is one engine command — the result closes and the same domain starts with the same team',()=>{
 const s=hydrate(serialize(qaFixture('domainResult'))),r=s.lastDomainResult;assert.ok(r?.cleared);
 go(s,{type:'retryDomain',id:r.id,saves:r.saves,now:1});assert.equal(s.lastDomainResult,null);assert.equal(s.mode,'domain');assert.equal(s.phase,'battle');assert.equal(s.domainRun.id,r.id);assert.deepEqual([...s.party].sort(),[...r.party].sort());
 const t=hydrate(serialize(qaFixture('domainResult')));for(const h of Object.keys(t.collection.saveData))t.collection.saveData[h]=t.collection.saveData[h].filter(e=>!t.lastDomainResult.saves.includes(e.id));
 const res=go(t,{type:'retryDomain',now:1});assert.equal(t.lastDomainResult,null);assert.notEqual(t.mode,'domain');assert.ok(res.events.some(e=>e.type==='domainRetryBlocked'&&e.text),'the reason is reported');
 assert.match(src('app.js'),/case'domain-again'.*run\(\{type:'retryDomain'/s);
});

test('v0.53 §1-3: the first-clear tutorial points at the clear-screen artifact cells and does not trap a player who confirms without tapping',()=>{
 const loot=FARM_STEPS.find(x=>x.id==='loot'),ack=FARM_STEPS.find(x=>x.id==='ack');assert.equal(loot.target(),'#overlay [data-action="clear-art"]');assert.match(ack.text,/「확인」/);
 const after={lastDomainResult:null};assert.ok(loot.done(after,{clearArtSel:null}),'confirming without the icon finishes the loot step');assert.ok(ack.done(after,{modal:'domain'}),'…and the confirm step at once');
 assert.ok(!loot.done({lastDomainResult:{}},{clearArtSel:null}));assert.ok(loot.done({lastDomainResult:{}},{clearArtSel:3}));
});

test('v0.53 §2-1: one level cap — a route clear at level 3 with 25 xp shows MAX and a full bar',()=>{
 assert.equal(levelCap({mode:'route'}),3);assert.equal(levelCap({mode:'challenge'}),5);assert.equal(XP_PER_LEVEL,20);
 const app=src('app.js');assert.match(app,/max:\(h\.level\|\|1\)>=levelCap\(state\)/);assert.doesNotMatch(app,/phase==='ending'\?5:3/);assert.match(src('engine.js'),/const cap=levelCap\(s\);while\(h\.xp>=XP_PER_LEVEL/);
 const html=clearScreenView({party:['lohen'],mvp:{id:'lohen',dmg:1,block:0,cards:0},level:{lv:3,xp:25,need:20,max:3>=levelCap({mode:'route',phase:'ending'})}});assert.match(html,/MAX/);assert.match(html,/width:100%/);
 const over=clearScreenView({party:['lohen'],mvp:{id:'lohen'},level:{lv:1,xp:25,need:20,max:false}});assert.match(over,/width:100%/,'the bar never passes 100%');
});

test('v0.53 §2-2: the gear guide page states the five-piece shop',()=>{
 assert.match(src('guide.js'),/거점 \*\*상점에는 다섯 개\*\*가 진열되어 \*\*여러 개를 살 수 있습니다\*\*\(같은 물건은 한 번\)/);
});

test('v0.53 §3-1: save IDs never collide and a full list needs an unlocked record to replace (game and QA share the rule)',()=>{
 let s=hydrate(serialize(qaFixture('battle')));s.collection.saveData.lohen=[];const ids=[];
 for(let i=0;i<SAVE_SLOTS;i++){s=qaTune(s,{type:'saveAdd',hero:'lohen'});ids.push(s.collection.saveData.lohen[0].id);}
 assert.equal(new Set(ids).size,SAVE_SLOTS);assert.ok(ids.every(id=>/-qa\d+$/.test(id)));
 assert.throws(()=>qaTune(s,{type:'saveAdd',hero:'lohen'}),/교체할 기록/);
 const victim=s.collection.saveData.lohen[3];victim.savedAt='VICTIM';s.collection.saveData.lohen[5].locked=true;assert.throws(()=>qaTune(s,{type:'saveAdd',hero:'lohen',replace:s.collection.saveData.lohen[5].id}),/잠긴/);
 s=qaTune(s,{type:'saveAdd',hero:'lohen',replace:victim.id});assert.equal(s.collection.saveData.lohen.length,SAVE_SLOTS);assert.ok(!s.collection.saveData.lohen.some(e=>e.savedAt==='VICTIM'),'the chosen record was replaced');
 s=qaTune(s,{type:'saveAdd',hero:'lohen',replace:s.collection.saveData.lohen[9].id});assert.equal(new Set(s.collection.saveData.lohen.map(e=>e.id)).size,SAVE_SLOTS,'12 adds, all different');
 assert.equal(uniqueSaveId('a',['b']),'a');assert.equal(uniqueSaveId('a',['a','a-1']),'a-2');assert.equal(uniqueSaveId('a',[],'qa'),'a-qa1');
 const c={saveData:{lohen:[{id:'x'}]}};storeSaveEntry(c,'lohen',{id:'x'});assert.deepEqual(c.saveData.lohen.map(e=>e.id),['x-1','x'],'the game also numbers a repeated save');
 assert.match(src('engine.js'),/problem=saveSlotProblem\(slots,a\.replace\)/);assert.match(src('engine.js'),/storeSaveEntry\(s\.collection,x\.hero,x\.entry,\{replace:x\.replace\}\)/);assert.equal(saveSlotProblem([],null),null);
});

test('v0.53 §3-2: QA edits keep the outcome, 「전멸」 is defeat, and old wipe records read as defeat',()=>{
 let s=hydrate(serialize(qaFixture('battle')));s.collection.saveData.lohen=[{id:'r1',hero:'lohen',outcome:'retreat',level:2,value:10,deck:[],savedAt:'x'}];
 s=qaTune(s,{type:'saveEdit',hero:'lohen',id:'r1',value:99,outcome:'retreat'});assert.equal(findSave(s,'r1').outcome,'retreat');assert.equal(findSave(s,'r1').value,99);
 s=qaTune(s,{type:'saveEdit',hero:'lohen',id:'r1',outcome:'defeat'});assert.equal(findSave(s,'r1').outcome,'defeat');assert.equal(SAVE_OUTCOMES.defeat,'전멸');
 assert.throws(()=>qaTune(s,{type:'saveEdit',hero:'lohen',id:'r1',outcome:'nope'}));
 const old=hydrate(serialize(qaFixture('battle')));old.collection.saveData.lohen=[{id:'w',hero:'lohen',outcome:'wipe',deck:[]}];assert.equal(hydrate(serialize(old)).collection.saveData.lohen[0].outcome,'defeat');assert.equal(normalizeOutcome('wipe'),'defeat');
 assert.match(src('qa-tune.js'),/Object\.entries\(SAVE_OUTCOMES\)/);assert.doesNotMatch(src('qa-tune.js'),/'wipe'/);
});

test('v0.53 §3-3: 「다시 하게」 leaves a QA mark that starts the first-clear tutorial even after domain clears, without touching them',()=>{
 let s=hydrate(serialize(qaFixture('growth')));s.collection.growth.domain.clears={1:3};const clears=JSON.stringify(s.collection.growth.domain.clears);
 s=qaTune(s,{type:'progress',farmTutorial:'reset'});assert.deepEqual(s.collection.farmTutorial,{force:true});assert.equal(farmTutorialActive(s),false);assert.equal(JSON.stringify(s.collection.growth.domain.clears),clears);
 s.phase='saveData';s.pendingSave={outcome:'clear'};s.collection.clears=Math.max(1,s.collection.clears||0);assert.equal(farmTutorialStart(s),true);assert.equal(s.collection.farmTutorial.force,undefined,'the mark is spent');
});

test('v0.53 §4-3 · §4-4: QA tuning states its rule, and one click handler never calls run twice',()=>{
 assert.match(src('qa-tune.js'),/QA 표식/);assert.match(src('app.js'),/처리기\(click의 case\) 하나에서 run\(엔진 명령\)은 한 번만/);
 const segs=src('app.js').split(/(?=case'[^']+':)/),bad=[];for(const seg of segs){const m=/^case'([^']+)'/.exec(seg);if(!m)continue;const body=seg.split(/\n\s*(?:default:|function |const |let )/)[0];if((body.match(/(?<![\w.])run\(/g)||[]).length>1)bad.push(m[1]);}
 assert.deepEqual(bad,[],'run이 두 번 나오는 처리기: '+bad.join(', '));
});
test('v0.53 후속: 원정 출발 버튼은 아래 전투원 줄과 같은 격자 줄에 놓인다',()=>{
 const css=fs.readFileSync(new URL('../dist/feedback-v28.css',import.meta.url),'utf8');
 assert.ok(css.includes('grid-template-areas:"title ." "slots depth" "roster start"'));
 for(const k of ['.deploy-v51 .dv-left,.deploy-v51 .dv-right{display:contents}','.deploy-v51 .deploy-roster{grid-area:roster}','.deploy-v51 .dv-start{grid-area:start;align-self:center'])assert.ok(css.includes(k),k);
});
