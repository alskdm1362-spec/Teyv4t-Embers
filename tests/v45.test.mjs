import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {createGame,act,cardInfo,HEROES,CARDS,makeUpgradeOffer,makeEpiphanyOffer,isVeteran} from '../dist/engine.js';
import {V2_STARTERS,V2_BRANCHES,V2_NO_AWAKEN,awakenable} from '../dist/cards-v2.js';
import {branchesOf,INSIGHT_BRANCHES,INSIGHT_OFFERED} from '../dist/card-insights.js';
import {depthScale,VETERAN_SCALE,MAP_START} from '../dist/map.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {resourceCue,FOCUS_CUE,cardLeaveCue,EVENT_CUES} from '../dist/sound-cues.js';
import {ATTACK_SOUNDS,OWNER_SOUNDS,CARD_SOUNDS,PARTNER_SOUNDS} from '../dist/sound.js';
import {TINTS,FRAG,lighting} from '../dist/post-fx.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;};
function lobby({clears=0,seed=5}={}){const s=createGame(seed,{tutorial:false});s.collection.tutorialDone=true;s.collection.clears=clears;s.collection.endings=clears?['first-front']:[];go(s,{type:'newGame',seed});return s;}

test('v0.45 awakening: five branches, three offered, and only one starter card per fighter can awaken',()=>{
 assert.deepEqual(INSIGHT_BRANCHES,['A','B','C','D','E']);assert.equal(INSIGHT_OFFERED,3);
 const open={lohen:'l_pierce',durin:'d_wave',illuga:'i_counter',jahoda:'j_wind',kinich:'k_loop',lyney:'y_trick',cyno:'c_judgment',citlali:'ct_bless',ganyu:'g_qilin',collei:'co_boomerang'},names={lohen:'서릿발 관통',durin:'흑염의 날개',illuga:'되비추는 빛',jahoda:'태엽 감기',kinich:'고리 선회',lyney:'카드 마술',cyno:'심판',citlali:'별빛 축원',ganyu:'기린의 수호',collei:'쿠일레인 안바르'},fresh=['citlali','ganyu','collei'];
 for(const [hero,keys] of Object.entries(V2_STARTERS)){const can=[...new Set(keys)].filter(awakenable);assert.deepEqual(can.map(k=>CARDS[k].name),[names[hero]],hero);assert.equal(can[0],open[hero]);
  for(const k of new Set(keys))if(k!==open[hero]){assert.ok(V2_NO_AWAKEN.includes(k),k);assert.deepEqual(branchesOf(k),fresh.includes(hero)?[]:['A','B','C','D'],'v0.55 신규 3인의 기본 카드는 옛 각성도 없다');}}
 for(const k of Object.keys(V2_BRANCHES))if(!V2_NO_AWAKEN.includes(k)){assert.deepEqual(branchesOf(k),['A','B','C','D','E'],k);assert.match(V2_BRANCHES[k].E.title,/특화$/);}
 // 제시는 다섯 갈래 가운데 셋. 여러 번 굴리면 다섯 갈래가 모두 나온다.
 const seen=new Set();for(let seed=1;seed<=40;seed++){const s=qaFixture('battle');s.rng=seed*7919;const o=makeEpiphanyOffer(s,'lohen','l_pierce');assert.equal(o.branches.length,3);assert.equal(new Set(o.branches).size,3);o.branches.forEach(b=>seen.add(b));}
 assert.deepEqual([...seen].sort(),['A','B','C','D','E']);
 for(let seed=1;seed<=12;seed++){const s=qaFixture('base');s.rng=seed*104729;const o=makeUpgradeOffer(s,'event','base');for(const c of o.candidates){assert.ok(awakenable(c.key),c.key);assert.equal(c.branches.length,3);assert.ok(c.branches.every(b=>branchesOf(c.key).includes(b)));}}
});

test('v0.45 awakening: an effect granted to a now-locked card before the patch keeps working',()=>{
 const s=qaFixture('battle'),plain=cardInfo(s,{uid:'x',key:'l_strike',owner:'lohen'});s.heroes.lohen.upgrades={...(s.heroes.lohen.upgrades||{}),l_strike:'A'};
 const kept=cardInfo(s,{uid:'x',key:'l_strike',owner:'lohen'});assert.notEqual(kept.text,plain.text);assert.equal(awakenable('l_strike'),false);
 const app=src('app.js');assert.match(app,/sort\(\(a,b\)=>awakenable\(a\)-awakenable\(b\)\)/);assert.match(app,/다섯 갈래 가운데/);assert.match(src('guide.js'),/기본 공격과 방어 카드는 각성하지 않습니다/);
});

test('v0.45 Kinich shows both partners in the personnel file',()=>{
 assert.deepEqual(HEROES.kinich.partners,['mualani','kachina']);const app=src('app.js');
 assert.match(app,/case'czn-partner':cznPartnerPick\[cznHero\]=el\.dataset\.partner/);assert.match(app,/file-partner-tabs/);assert.match(src('feedback-v28.css'),/\.file-partner-tabs/);
});

test('v0.45 battle lighting follows the realm: dark in the abyss, bright under the sky, behind the HUD',()=>{
 assert.equal(lighting('abyss'),'dark');assert.equal(lighting('celestial'),'bright');assert.equal(lighting(undefined),'dark');
 assert.match(FRAG,/uniform float uSky/);assert.match(FRAG,/mix\(/);assert.equal(TINTS.celestial.length,3);
 const app=src('app.js');assert.ok(app.indexOf('class="postfx-slot"')<app.indexOf('class="combat-bottom'));
});

test('v0.45 expeditions started after the first clear are harder; the first one and raids are not',()=>{
 assert.deepEqual(VETERAN_SCALE,{hp:1.2,damage:1.15});assert.equal(isVeteran({clears:0,endings:[]}),false);assert.equal(isVeteran({clears:1}),true);assert.equal(isVeteran({endings:['first-front']}),true);
 const first=lobby();go(first,{type:'newExpedition',party:['lohen','durin','illuga'],seed:5});assert.equal(first.veteran,false);
 const later=lobby({clears:1});go(later,{type:'newExpedition',party:['lohen','durin','illuga'],seed:5});assert.equal(later.veteran,true);assert.equal(later.checkpoint.veteran,true);
 const at=(s,node)=>depthScale({...s,mode:'route',node});
 for(const node of [MAP_START,MAP_START+6,MAP_START+15]){const a=at(first,node),b=at(later,node);assert.ok(Math.abs(b.hp/a.hp-1.2)<1e-9);assert.ok(Math.abs(b.damage/a.damage-1.15)<1e-9);}
 assert.deepEqual(at(later,MAP_START-1),{hp:1,damage:1});assert.deepEqual(depthScale({...later,mode:'raid'}),{hp:1,damage:1});
 assert.ok(depthScale({...later,mode:'challenge',challengeStage:0}).hp>depthScale({...first,mode:'challenge',challengeStage:0}).hp);
 const app=src('app.js');assert.match(app,/심화 원정/);assert.match(app,/isVeteran\(c\)/);
});

test('v0.45 the synthesized resource and card-discard cues are gone; recordings stand in for them',()=>{
 const sfx=JSON.parse(src('assets/audio/sfx/manifest.json')).assets;assert.equal(sfx.resource,undefined);assert.equal(sfx.card_discard,undefined);
 for(const f of ['resource.wav','card_discard-1.wav','card_discard-2.wav'])assert.equal(fs.existsSync(new URL('../dist/assets/audio/sfx/'+f,import.meta.url)),false,f);
 for(const file of ['motion.js','sound.js','sound-cues.js','app.js'])assert.doesNotMatch(src(file),/sound\('resource'|sound\('card_discard'|key:'resource'|key:'card_discard'|\['resource'/,file);
 for(const table of [ATTACK_SOUNDS,OWNER_SOUNDS,CARD_SOUNDS,PARTNER_SOUNDS])for(const list of Object.values(table))for(const key of list){assert.ok(sfx[key],key);assert.notEqual(key,'resource');assert.notEqual(key,'card_discard');}
 for(const cue of Object.values(EVENT_CUES))assert.ok(sfx[cue.key],cue.key);
 assert.deepEqual(resourceCue('jahoda'),{key:'windup',gain:.9});assert.equal(resourceCue('durin').key,'recover');assert.equal(FOCUS_CUE.key,'spark');assert.equal(cardLeaveCue(true).key,'card_slide');assert.ok(cardLeaveCue(false).gain>cardLeaveCue(true).gain);
 for(const key of ['windup','card_slide','recover','spark'])for(const a of sfx[key])assert.ok(a.source,key+' is a recording');
 assert.equal(sfx.card_slide.length,2);
});
