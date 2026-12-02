import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {act,ownedDeck,shopSold,SHOP_SIZE} from '../dist/engine.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {qaTune,TUNE_TABS} from '../dist/qa-tune.js';
import {preloadList} from '../tools/make-preload.mjs';
const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('v0.52 #7: the base shop shelves five pieces and sells as many as the mora allows, each once',()=>{
 assert.equal(SHOP_SIZE,5);const s=qaFixture('base');s.shop={stock:['oathBlade','starCape','cardFan'],bought:[]};s.gold=999;
 for(const item of ['oathBlade','starCape'])assert.ok(act(s,{type:'buyGear',item}).ok);assert.deepEqual(shopSold(s.shop),['oathBlade','starCape']);assert.equal(act(s,{type:'buyGear',item:'starCape'}).ok,false);
 assert.deepEqual(shopSold({bought:'x'}),['x'],'old saves with one string still read');assert.deepEqual(shopSold({bought:false}),[]);
 assert.doesNotMatch(src('growth-ui.js'),/세 개 중 하나만/);assert.match(src('feedback-v28.css'),/\.shop-v28 \.gear-shelf\{grid-column:1\/-1/);
});

test('v0.52 #8: the first screen preloads every picture and font listed in assets/preload.json, skipped in QA',()=>{
 const man=JSON.parse(src('assets/preload.json')),now=preloadList().map(f=>f.path);
 assert.deepEqual(man.files,now,'run node tools/make-preload.mjs after adding or removing pictures');assert.ok(now.length>400);assert.ok(now.indexOf(now.find(p=>p.includes('/guide/')))>now.indexOf(now.find(p=>p.includes('/illustrations3/'))),'guide pictures last');
 const html=src('index.html');assert.ok(html.indexOf('boot-loader.js')<html.indexOf('src="app.js"'));assert.match(html,/id="boot-loader"/);
 const boot=src('boot-loader.js');assert.match(boot,/get\('qa'\)==='1'/);assert.match(boot,/SKIP_AFTER_MS/);
 assert.match(fs.readFileSync(new URL('../start.mjs',import.meta.url),'utf8'),/if-none-match/,'unchanged files come back as 304');
});

test('v0.52 #10: QA fine tuning edits state, decks, awakenings, save data and progress without touching the original',()=>{
 assert.deepEqual(TUNE_TABS.map(t=>t[0]),['state','cards','saves','progress','json']);
 const s=qaFixture('battle'),gold=s.gold;let t=qaTune(s,{type:'run',gold:777,ap:5});assert.equal(t.gold,777);assert.equal(t.battle.ap,5);assert.equal(s.gold,gold);
 t=qaTune(t,{type:'hero',hero:'lohen',level:4,stress:60,body_eyes:2,breakdown:'panic',failures:2,gear_weapon:''});assert.equal(t.heroes.lohen.level,4);assert.equal(t.heroes.lohen.body.eyes,2);assert.deepEqual(t.heroes.lohen.breakdown,{type:'panic',failures:2});
 const n=ownedDeck(t,'lohen').length;t=qaTune(t,{type:'addCard',hero:'lohen',key:'l_strike',toHand:true});assert.equal(ownedDeck(t,'lohen').length,n+1);assert.ok(t.battle.hand.some(c=>c.uid.startsWith('qa-l_strike')));
 assert.throws(()=>qaTune(t,{type:'addCard',hero:'lohen',key:'c_judgment'}));
 const first=ownedDeck(t,'lohen')[0];t=qaTune(t,{type:'removeCard',hero:'lohen',uid:first.uid});assert.equal(ownedDeck(t,'lohen').length,n);
 t=qaTune(t,{type:'awaken',hero:'lohen',key:'l_strike',branch:'A'});assert.equal(t.heroes.lohen.upgrades.l_strike,'A');t=qaTune(t,{type:'awaken',hero:'lohen',key:'l_strike',branch:''});assert.equal(t.heroes.lohen.upgrades.l_strike,undefined);
 t=qaTune(t,{type:'saveAdd',hero:'lohen'});const e=t.collection.saveData.lohen[0];assert.ok(e.deck.length);t=qaTune(t,{type:'saveEdit',hero:'lohen',id:e.id,level:5,value:321,fav:true,locked:false});assert.equal(t.collection.saveData.lohen[0].value,321);assert.equal(t.collection.saveData.lohen[0].fav,true);
 t=qaTune(t,{type:'saveDelete',hero:'lohen',id:e.id});assert.ok(!t.collection.saveData.lohen.some(x=>x.id===e.id));
 t=qaTune(t,{type:'progress',clears:3,farmTutorial:'reset',unlock:'cyno',on:true,matsHero:'durin',mats:42});assert.equal(t.collection.clears,3);assert.ok(t.collection.unlocked.includes('cyno'));assert.equal(t.collection.growth.mats.durin,42);
 assert.match(src('qa.html'),/id="qa-tune"/);assert.match(src('qa.js'),/mountQaTune\(/);
});

test('v0.52 small fixes: save card viewer returns, judgment family related, raid box low, tabs at settings size',()=>{
 const app=src('app.js');assert.match(app,/c_judgment','c_sin','c_dark','c_rite'/);assert.match(app,/case'record-card'.*previous=\{kind:modal,markup/);
 const css=src('feedback-v28.css');for(const k of ['.raid-v28.raid-v47 .raid-score{align-self:end','.domain-ui .domain-nav{justify-content:center}','.personnel-file .file-tabs.side-nav{font-size:15px!important}','.deploy-v51 .deploy-slots{flex:none'])assert.ok(css.includes(k),k);
 assert.match(src('clear-screen.js'),/cs-badge/);assert.match(src('clear-screen.js'),/cs-retry/);
});
