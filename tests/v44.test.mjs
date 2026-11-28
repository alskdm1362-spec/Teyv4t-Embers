import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame,act,cardInfo,CARDS,HERO_STATS,ENEMY_HP_TUNE,ENEMY_HP_SCALE,ENEMIES,partnerMods,SOLAR_MAX,FLINS_SHIELD,FLINS_GLOW,FROST_DECK_BOOST,PARTNER_PASSIVES} from '../dist/engine.js';
import {V2_PARTNERS} from '../dist/cards-v2.js';
import {SKILL_COPY} from '../dist/presentation-ui.js';
import {uiScale,hudScale,sceneLayout} from '../dist/viewport-layout.js';
import {POST_FX,FRAG,TINTS,shouldRun,backingSize} from '../dist/post-fx.js';
import {CARD_SOUNDS,PARTNER_SOUNDS,OWNER_SOUNDS,ATTACK_SOUNDS,attackCue} from '../dist/sound.js';
const src=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;};
function arena(party,hand,{enemies=1}={}){
 const s=createGame(77,{tutorial:false});s.party=party;s.phase='base';s.node=7;go(s,{type:'farm'});const b=s.battle;b.noCrit=true;b.forecast=true;b.ap=6;
 b.enemies=b.enemies.slice(0,1);while(b.enemies.length<enemies)b.enemies.push({...b.enemies[0],id:'extra-'+b.enemies.length});
 for(const e of b.enemies){e.hp=e.maxHp=99999;e.def=0;e.ward=0;e.hitWard=0;e.crack=0;e.stun=99;e.intent={name:'시험',damage:0,stress:0,target:party[0],tag:'시험'};}
 b.hand=hand.map((key,i)=>({uid:'h'+i,owner:CARDS[key].owner,key}));b.draw=[];b.discard=[];b.exhaust=[];s.support=6;return s;}
const dmg=r=>r.events.filter(e=>e.type==='damage').map(e=>e.amount),foe=s=>s.battle.enemies[0];

test('v0.44 attackers share one guard card: ATK-based personal shield 100%',()=>{
 for(const [id,key] of [['lohen','l_guard'],['durin','d_guard'],['cyno','c_stance'],['kinich','k_dodge']]){
  assert.equal(CARDS[key].text,'공격력 기반 본인 보호막 100%.',key);const s=arena([id,...['lohen','durin','illuga'].filter(x=>x!==id).slice(0,2)],[key]);go(s,{type:'play',uid:'h0'});assert.equal(s.heroes[id].shield,HERO_STATS[id].atk,key);}
});

test('v0.44 enemy HP is tuned up for everything but the training slime',()=>{
 assert.ok(Math.abs(ENEMY_HP_TUNE-11/9)<1e-9);const s=createGame(5,{tutorial:false});s.party=['lohen','durin','illuga'];s.phase='base';s.node=7;go(s,{type:'farm'});
 for(const e of s.battle.enemies)assert.ok(e.maxHp>=Math.round(ENEMIES[e.kind].hp*ENEMY_HP_SCALE*ENEMY_HP_TUNE)-1,e.kind);
 const t=createGame(5);go(t,{type:'start'});assert.equal(t.battle.enemies[0].kind,'trainingSlime');assert.equal(t.battle.enemies[0].maxHp,ENEMIES.trainingSlime.hp*ENEMY_HP_SCALE);
});

test('v0.44 바르카 · 알베도: deck-made shards hit harder; embers and assists build 태양화',()=>{
 assert.match(V2_PARTNERS.varka,/\+40%/);assert.equal(FROST_DECK_BOOST,40);
 let s=arena(['lohen','durin','illuga'],['l_javelin','l_aim']);go(s,{type:'play',uid:'h0'});const shard=s.battle.hand.find(c=>c.key==='l_frost');assert.equal(shard.boost,40);
 go(s,{type:'play',uid:'h1'});const r=go(s,{type:'discard',uid:shard.uid});assert.deepEqual(dmg(r),[Math.round(110*1.6)]);assert.equal(s.battle.discard.find(c=>c.uid===shard.uid).boost,undefined); // 120% + 40%, once
 s=arena(['lohen','durin','illuga'],['l_strike']);s.battle.draw=[{uid:'x',owner:'lohen',key:'l_guard'}];const sup=go(s,{type:'support',hero:'lohen',target:foe(s).id});assert.ok(s.battle.hand.some(c=>c.uid==='x'));assert.equal(s.battle.frostBoost,30);assert.equal(dmg(sup).length,1);
 // 알베도
 s=arena(['durin','lohen','illuga'],['d_wave','d_wave','d_strike']);go(s,{type:'play',uid:'h0'});go(s,{type:'play',uid:'h1'});assert.equal(s.battle.solar,2);
 const hit=go(s,{type:'play',uid:'h2',target:foe(s).id});assert.deepEqual(dmg(hit),[Math.round(95*1.1)]);s.battle.solar=SOLAR_MAX;assert.deepEqual(partnerMods(s,'durin'),{inc:.25,cr:0,cd:.2});
 s=arena(['durin','lohen','illuga'],[]);s.battle.draw=[{uid:'a',owner:'lohen',key:'l_strike'},{uid:'b',owner:'durin',key:'d_strike'},{uid:'c',owner:'durin',key:'d_resonance'}];go(s,{type:'support',hero:'durin'});
 assert.deepEqual(s.battle.hand.filter(c=>c.owner==='durin').map(c=>c.uid).sort(),['b','c']);assert.ok(s.party.every(id=>s.heroes[id].shield>0)); // 0코스트면 1장 더
});

test('v0.44 플린스 · 네페르: shields that survive the enemy turn burn; AP recovery sharpens the party',()=>{
 assert.equal(FLINS_SHIELD,1.12);assert.equal(FLINS_GLOW,15);
 let s=arena(['illuga','lohen','durin'],['i_guard','i_strike']);go(s,{type:'play',uid:'h0'});assert.ok(s.party.every(id=>s.heroes[id].shield===Math.round(80*.7*1.12)));
 let r=go(s,{type:'support',hero:'illuga',target:foe(s).id});assert.equal(s.heroes.illuga.shield,Math.round(80*.7*1.12)+80);
 r=go(s,{type:'endTurn'});assert.ok(r.events.some(e=>e.text.includes('등불의 여운')));assert.ok(dmg(r).includes(Math.round(80*.15*3)));
 s=arena(['jahoda','lohen','durin'],['j_wind','j_energy','l_strike']);go(s,{type:'play',uid:'h0'});assert.equal(s.battle.neferCr,1);assert.ok(!s.battle.neferEdge);
 go(s,{type:'play',uid:'h1'});assert.equal(s.battle.neferEdge,true);assert.ok(Math.abs(partnerMods(s,'lohen').cr-.12)<1e-9);
 r=go(s,{type:'play',uid:'h2',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(110*1.2*(1+.08*foe(s).crack))]); // +20%, 그리고 네페르가 낸 균열
 go(s,{type:'endTurn'});assert.equal(s.battle.neferCr,0);assert.equal(s.battle.neferEdge,false);
 s=arena(['jahoda','lohen','durin'],['j_strike','j_strike']);s.battle.draw=[{uid:'a',owner:'jahoda',key:'j_dart'},{uid:'b',owner:'lohen',key:'l_strike'}];go(s,{type:'support',hero:'jahoda',target:foe(s).id});assert.equal(s.battle.hand.length,4);assert.equal(s.battle.neferFog,30);
});

test('v0.44 리넷 · 타이나리: ability draws lift the party; the verdict sharpens Cyno',()=>{
 let s=arena(['lyney','lohen','durin'],['y_trick','l_strike']);s.battle.draw=Array.from({length:4},(_,i)=>({uid:'d'+i,owner:'lohen',key:'l_guard'}));go(s,{type:'play',uid:'h0'});assert.equal(s.battle.nyx,1);
 let r=go(s,{type:'play',uid:'h1',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(110*1.05)]);
 s=arena(['lyney','lohen','durin'],['y_cane','y_cane','y_cane','l_strike']);for(const u of ['h0','h1','h2'])go(s,{type:'play',uid:u,target:foe(s).id});assert.equal(s.battle.tiana,1);
 r=go(s,{type:'play',uid:'h3',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(110*1.15)]);assert.equal(s.battle.tiana,undefined);
 s=arena(['lyney','lohen','durin'],['l_guard','l_guard']);s.battle.draw=Array.from({length:4},(_,i)=>({uid:'d'+i,owner:'lohen',key:'l_strike'}));go(s,{type:'support',hero:'lyney'});assert.equal(s.battle.chooseDiscard,2);
 go(s,{type:'discard',uid:'h0'});go(s,{type:'discardDone'});assert.equal(s.battle.hand.length,3); // 1장 버리고 2장
 // 타이나리
 s=arena(['cyno','lohen','durin'],['c_thrust']);const b=s.battle;b.splitTurn=b.turn;assert.equal(partnerMods(s,'cyno').cr,.1);b.verdictUpTurn=b.turn;assert.equal(partnerMods(s,'cyno').cd,.15);assert.equal(partnerMods(s,'cyno',{verdict:true}).cd,.3);
 go(s,{type:'support',hero:'cyno',target:foe(s).id});assert.equal(s.battle.tighnariTurns,2);r=go(s,{type:'play',uid:'h0',target:foe(s).id});assert.deepEqual(dmg(r),[Math.round(120*1.3)]);
});

test('v0.44 말라니 · 카치나 split by mode: 추적 helps generated cards, 분쇄 helps the basic attack',()=>{
 let s=arena(['kinich','lohen','durin'],['k_dash','k_dash']);let r=go(s,{type:'play',uid:'h0',target:foe(s).id});assert.deepEqual(dmg(r),[85]);assert.ok(!s.battle.melody);
 r=go(s,{type:'support',hero:'kinich'});assert.deepEqual(dmg(r),[Math.round(85*1.2)]);assert.ok(s.battle.hand.some(c=>c.key==='k_shot'));assert.equal(s.battle.tracks,3);
 go(s,{type:'endTurn'});s.battle.ap=6;s.support=6;go(s,{type:'ultimate',hero:'kinich'});assert.equal(s.battle.kmode,'crush');
 const basic=s.battle.hand.find(c=>c.key==='k_dash')||(s.battle.hand.push({uid:'kd',owner:'kinich',key:'k_dash'}),s.battle.hand.at(-1));
 foe(s).ward=50;go(s,{type:'support',hero:'kinich',target:foe(s).id});assert.equal(foe(s).ward,0);assert.equal(cardInfo(s,basic).cost,0);
 const before=s.battle.melody||0;r=go(s,{type:'play',uid:basic.uid,target:foe(s).id});assert.equal(s.battle.melody,before+1);assert.ok(dmg(r)[0]>=Math.round(85*1.24)); // +24%, 균열 포함
 assert.ok(Math.abs(partnerMods(s,'kinich').cd-.05*s.battle.melody)<1e-9);
 assert.match(V2_PARTNERS.mualani,/생성된 특수 카드/);assert.match(V2_PARTNERS.kachina,/기본 공격 카드/);assert.match(SKILL_COPY.supportAlt.kachina[1],/비용 0/);
 for(const p of Object.values(PARTNER_PASSIVES))assert.ok(p.desc.length>10);
});

test('v0.44 UI grows slower than the screen; the HUD shrinks on top of a full-size battlefield',()=>{
 assert.ok(Math.abs(uiScale(2560,1440)-1.6)<1e-9);assert.ok(Math.abs(hudScale(2560,1440)-.8)<1e-9);assert.equal(hudScale(1280,720),1);assert.equal(hudScale(844,390),1);
 const lobby=sceneLayout(2560,1440,'lobby');assert.ok(Math.abs(lobby.width-1600)<1e-6&&Math.abs(lobby.scale-1.6)<1e-9);assert.deepEqual(sceneLayout(1280,720,'lobby'),{width:1280,height:720,scale:1});
 assert.equal(sceneLayout(2560,1440,'battle').scale,2);
 const css=src('feedback-v28.css');assert.match(css,/\.in-battle \.combat-bottom[^{]*\{zoom:var\(--hud,1\)\}/);assert.match(src('app.js'),/setProperty\('--hud',hudScale\(/);
});

test('v0.44 no live backdrop blur behind overlays; drag and context menu are blocked',()=>{
 const css=src('feedback-v28.css');assert.match(css,/\.modal-shade\.modern-shade,[^{]*\{backdrop-filter:none!important/);assert.match(css,/\.card-frame \.card-desc,[^{]*\{backdrop-filter:none!important/);
 assert.match(css,/-webkit-touch-callout:none/);const app=src('app.js');assert.match(app,/for\(const type of \['contextmenu','dragstart'\]\)document\.addEventListener/);
});

test('v0.44 one card viewer: related stack, related window, no related cards in battle',()=>{
 const app=src('app.js');assert.match(app,/function cardViewer\(/);assert.match(app,/function relatedWindow\(/);assert.match(app,/case'related-view':/);assert.match(app,/class="cv-stack"/);
 assert.match(app,/const rel=\[\]; \/\/ v0\.44/);assert.ok(!app.includes('card-effect-reader skill-reader'));
 const lobby=app.slice(app.indexOf('function lobby(){'),app.indexOf('const HERO_TITLES'));assert.match(lobby,/class="lobby-menu"/);assert.match(lobby,/lm-row/);
 for(const [id,line,role] of [['durin','설산에서 내려온 흑염','서브 딜 · 광역'],['illuga','어두운 밤을 밝히는 등불','파티 보호'],['jahoda','뒷골목에서 불어오는 바람','AP 수급'],['kinich','사냥감을 놓치지 않는 눈','메인 딜 · 연타'],['lyney','무대를 여는 마술사','손패 수급'],['cyno','침묵 속의 심판','메인 딜 · 강력한 한방']])assert.ok(app.includes(`${id}:['${line}','${role}']`),id);
});

test('v0.44 post-processing: one half-resolution pass at 30fps, only in battle, never under a modal',()=>{
 assert.equal(POST_FX.scale,.5);assert.equal(POST_FX.fps,30);assert.deepEqual(POST_FX.phases,['battle']);
 assert.equal(shouldRun({phase:'battle',modal:false,hidden:false,enabled:true}),true);for(const c of [{phase:'lobby'},{phase:'battle',modal:true},{phase:'battle',hidden:true},{phase:'battle',enabled:false}])assert.equal(shouldRun({modal:false,hidden:false,enabled:true,...c}),false);
 assert.deepEqual(backingSize(2560,1440),{width:1280,height:720});const big=backingSize(7680,4320);assert.ok(big.width*big.height<=POST_FX.maxPixels*1.01);
 assert.match(FRAG,/uTint/);assert.equal(TINTS.abyss.length,3);assert.match(src('menu-ui.js'),/'postfx'/);assert.match(src('app.js'),/class="postfx-slot"/);
});

test('v0.44 attacks that fell back to the default swing have their own recordings',()=>{
 const sfx=JSON.parse(src('assets/audio/sfx/manifest.json')).assets;
 for(const table of [CARD_SOUNDS,PARTNER_SOUNDS,OWNER_SOUNDS,ATTACK_SOUNDS])for(const [k,list] of Object.entries(table))for(const key of list)assert.ok(sfx[key],k+' → '+key);
 for(const k of Object.keys(CARD_SOUNDS))assert.equal(CARDS[k]?.type,'attack',k);
 assert.deepEqual(attackCue({owner:'illuga',type:'support',partner:'flins',kind:'partner'}),PARTNER_SOUNDS.flins);assert.deepEqual(attackCue({owner:'lohen',type:'play',card:'l_breach',kind:'spear'}),CARD_SOUNDS.l_breach);
 assert.deepEqual(attackCue({owner:'lohen',type:'play',card:'l_breach',kind:'counter',repeat:true}),ATTACK_SOUNDS.counter);assert.notDeepEqual(attackCue({owner:'jahoda',type:'support',partner:'nefer',kind:'partner'}),ATTACK_SOUNDS.spear);
});
