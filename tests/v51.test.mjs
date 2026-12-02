import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {createGame,act,hydrate,serialize,SHORT_ROUTE,ROUTE,routeOf,bossCount,domainUnlocked,teamEntries,findSave,PRESET_COUNT,mvpOf,runStat,canEscape} from '../dist/engine.js';
import {SAVE_SLOTS} from '../dist/savedata.js';
import {DOMAINS} from '../dist/growth.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {completeJoin,botExpedition} from './flow-helpers.mjs';
const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;},no=(s,a)=>{const r=act(s,a);assert.equal(r.ok,false,a.type+' should be rejected');return r;};
const mk=(h,id='s-'+h,extra={})=>({id,hero:h,deck:[],level:2,equipment:{weapon:null,armor:null,accessory:null},value:5,ascension:0,savedAt:'2026-12-02',...extra});

test('v0.51 #1: the first expedition is about 2.5x shorter — eight opening nodes, one map column, the last base, one boss',()=>{
 assert.equal(SHORT_ROUTE.length,10);assert.equal(SHORT_ROUTE.at(-1).type,'base');assert.deepEqual(SHORT_ROUTE.slice(0,8),ROUTE.slice(0,8));
 assert.ok((ROUTE.length+3)/(SHORT_ROUTE.length+1)>=2.2);
 const s=createGame(20261123,{tutorial:true,short:true});assert.equal(s.shortRun,true);assert.equal(routeOf(s),SHORT_ROUTE);assert.equal(bossCount(s),1);
 assert.equal(createGame(1).shortRun,false,'old callers and tests keep the full route');
 go(s,{type:'start'});for(const hero of ['durin','illuga']){go(s,{type:'skipTutorial'});go(s,{type:'skipRecruitDialogue'});go(s,{type:'recruit',hero});completeJoin(s);}
 botExpedition(s);assert.equal(s.phase,'ending');assert.equal(s.node,SHORT_ROUTE.length-1);assert.ok(s.collection.endings.includes('first-front'));
 assert.equal(canEscape({...s,phase:'base',mode:'route',runActive:true,node:9}),false,'no escape on the short run');
 const back=hydrate(serialize(s));assert.equal(back.shortRun,true);
 assert.ok(src('app.js').includes("createGame(expeditionSeed(seed,1),{tutorial:true,short:true})"));
});

test('v0.51 #2 · #3 · #12-1: domains need save data, teams are save slots, presets fill domain and raid teams',()=>{
 const s=qaFixture('lobby');for(const h of Object.keys(s.collection.saveData))s.collection.saveData[h]=[];
 assert.equal(domainUnlocked(s),false);no(s,{type:'startDomain',id:1,saves:[]});
 for(const h of ['lohen','durin','illuga'])s.collection.saveData[h]=[mk(h)];s.collection.saveData.lohen.push(mk('lohen','s-lohen-2'));
 assert.equal(domainUnlocked(s),true);
 const t=hydrate(serialize(s));assert.equal(t.collection.presets.length,PRESET_COUNT);assert.deepEqual(t.collection.presets[0].saves,[null,null,null]);
 go(t,{type:'setTeamSlot',team:'domain',slot:0,id:'s-lohen'});go(t,{type:'setTeamSlot',team:'domain',slot:1,id:'s-durin'});
 go(t,{type:'setTeamSlot',team:'domain',slot:2,id:'s-lohen-2'});assert.deepEqual(t.collection.domainTeam,[null,'s-durin','s-lohen-2'],'one save per combatant: the other lohen leaves');
 no(t,{type:'setTeamSlot',team:'domain',slot:0,id:'nope'});no(t,{type:'setTeamSlot',team:'domain',slot:3,id:'s-durin'});
 go(t,{type:'setTeamSlot',team:2,slot:0,id:'s-illuga'});go(t,{type:'setTeamSlot',team:2,slot:1,id:'s-lohen'});
 go(t,{type:'loadPreset',team:'domain',index:2});assert.deepEqual(t.collection.domainTeam,['s-illuga','s-lohen',null]);no(t,{type:'loadPreset',team:'domain',index:4});
 t.collection.raid.used=['s-lohen'];go(t,{type:'loadPreset',team:'raid',index:2});assert.deepEqual(t.collection.raidTeam,['s-illuga',null,null],'used raid saves are left out');no(t,{type:'setTeamSlot',team:'raid',slot:1,id:'s-lohen'});
 assert.deepEqual(teamEntries(t,['s-lohen','s-lohen-2','x']).map(e=>e?.id||null),['s-lohen',null,null]);
 go(t,{type:'startDomain',id:1,saves:['s-illuga','s-lohen'],now:1});assert.deepEqual(t.party,['illuga','lohen']);assert.equal(t.heroes.lohen.level,2);
 assert.ok(Object.values(DOMAINS).every(d=>d.fights.length===1),'#11 one wave');
});

test('v0.51 #7-1 · #9: ten saves per combatant, favourite and lock flags, discarding gives one potential material',()=>{
 assert.equal(SAVE_SLOTS,10);const s=hydrate(serialize(qaFixture('lobby')));s.collection.saveData.lohen=[mk('lohen')];const gr=s.collection.growth,m0=gr.mats.lohen||0;
 go(s,{type:'saveFlag',hero:'lohen',id:'s-lohen',flag:'fav'});assert.equal(findSave(s,'s-lohen').fav,true);go(s,{type:'saveFlag',hero:'lohen',id:'s-lohen',flag:'fav'});assert.equal(findSave(s,'s-lohen').fav,undefined);
 go(s,{type:'saveFlag',hero:'lohen',id:'s-lohen',flag:'lock'});no(s,{type:'deleteSaveData',hero:'lohen',id:'s-lohen'});
 go(s,{type:'saveFlag',hero:'lohen',id:'s-lohen',flag:'lock'});go(s,{type:'deleteSaveData',hero:'lohen',id:'s-lohen'});assert.equal(s.collection.growth.mats.lohen,m0+1);assert.equal(s.collection.saveData.lohen.length,0);
});

test('v0.51 #5: per-combatant run stats feed the MVP on the clear screen',()=>{
 const s=createGame(5,{tutorial:false});runStat(s,'lohen').dmg=900;runStat(s,'durin').block=400;runStat(s,'durin').dmg=300;runStat(s,'illuga').cards=30;
 assert.equal(mvpOf(s.runStats,['lohen','durin','illuga']).id,'lohen');assert.equal(mvpOf({},['durin']).id,'durin');assert.equal(mvpOf({},[]),null);
 const d=qaFixture('domainResult').lastDomainResult;assert.ok(d.stats&&d.party.length,'the domain result keeps its own stats');const tot=Object.values(d.stats).reduce((n,x)=>n+x.cards,0);assert.ok(tot>=1,'the card that ends the fight counts');
 const app=src('app.js');assert.match(app,/clearScreenView\(\{kicker/);assert.match(src('clear-screen.js'),/탐사 완료/);assert.match(app,/primary:\{label:'확인',action:'finish-expedition'/);assert.match(src('clear-screen.js'),/REWARD_SLOTS=14/);
});

test('v0.51 UI: 심층 rename, popups, guide marks off, centred layouts',()=>{
 for(const f of ['app.js','growth-ui.js','guide.js','engine.js'])assert.doesNotMatch(src(f),/승천/,f);
 const menu=src('menu-ui.js');for(const k of ['raid-reset','raid-retreat','escape-confirm','raid-result','care-select','dice'])assert.ok(menu.includes(`'${k}'`),k);
 assert.match(src('guide.js'),/SHOW_GUIDE_MARKS=false/);
 const css=src('feedback-v28.css');for(const k of ['[data-surface="pause-menu"] .expedition-menu{align-items:center}','.enemy-archive-grid{flex:1 1 0','.raid-battle .enemy.boss .enemy-head','.clear-page'])assert.ok(css.includes(k),k);
 assert.doesNotMatch(src('record-ui.js')+src('clear-screen.js'),/\b\d+(\.\d+)?v[wh]\b/);
});

test('v0.51 #2-1: the first clear starts the save → domain → artifact tutorial once, with no guide windows until the end',async()=>{
 const {FARM_STEPS,FARM_END_GUIDE,farmTutorialStart,farmTutorialActive}=await import('../dist/farm-tutorial.js');
 assert.deepEqual(FARM_STEPS.map(x=>x.id),['save','lobby','domain','pick','fill','enter','battle','loot','ack','leave','people','lohen','tab','slot','item','subs','equip']);assert.deepEqual(FARM_END_GUIDE,['lobby','artifacts']);
 const s={phase:'saveData',pendingSave:{outcome:'clear'},collection:{clears:1,growth:{domain:{clears:{}}}}};assert.equal(farmTutorialStart(s),true);assert.equal(farmTutorialActive(s),true);assert.equal(farmTutorialStart(s),false,'only once');
 assert.equal(farmTutorialStart({phase:'saveData',pendingSave:{outcome:'escape'},collection:{clears:1,growth:{domain:{clears:{}}}}}),false);
 assert.equal(farmTutorialStart({phase:'saveData',pendingSave:{outcome:'clear'},collection:{clears:2,growth:{domain:{clears:{1:2}}}}}),false,'players who already used domains skip it');
 assert.ok(FARM_STEPS.find(x=>x.id==='battle').quiet,'no prompts during the domain battle');
 assert.match(src('app.js'),/if\(farmTutorialActive\(state\)\)\{markGuideSeen\(key\);return;\}guideHint\(key\);/);
});
