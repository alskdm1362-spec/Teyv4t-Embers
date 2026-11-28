import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {act,cardInfo,CARDS,HEROES,ENEMIES} from '../dist/engine.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {VERSION,VERSION_LABEL,localDate} from '../dist/version.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;};
const tough=s=>{for(const e of s.battle.enemies){e.hp=e.maxHp=9999999;}};

test('v0.47 §1-1 「다음 카드 비용 -1」 never carries over a turn and identical persistent effects do not stack',()=>{
 const s=qaFixture('battle');s.heroes.durin.upgrades={...(s.heroes.durin.upgrades||{}),d_furnace:'C'};tough(s);
 s.battle.hand.unshift({uid:'zf1',key:'d_furnace',owner:'durin'},{uid:'zf2',key:'d_furnace',owner:'durin'});s.battle.ap=6;
 go(s,{type:'play',uid:'zf1'});go(s,{type:'play',uid:'zf2'});assert.equal(s.battle.persist.filter(p=>p.key==='d_furnace').length,1,'same persistent effect counted once');
 // 0코 카드만 쓰며 턴을 세 번 넘겨도 다음 턴의 할인은 1
 for(let i=0;i<3;i++){tough(s);const free=s.battle.hand.find(c=>cardInfo({...s,battle:{...s.battle,costNext:0}},c).cost===0&&cardInfo(s,c).type!=='attack');if(free&&act(s,{type:'play',uid:free.uid}).ok)assert.ok(true);go(s,{type:'endTurn'});if(s.phase!=='battle')break;assert.equal(s.battle.costNext,1,'turn '+s.battle.turn);}
 // 턴 안에서 받은 할인을 쓰지 않고 턴을 넘기면 사라진다
 const t=qaFixture('battle');tough(t);t.battle.costNext=3;go(t,{type:'endTurn'});assert.equal(t.battle.costNext||0,0);
 assert.match(src('engine.js'),/b\.costNext=0; \/\/ v0\.47 §1-1/);
});

test('v0.47 §1 display fixes: buff percent, banner title, shield total, enemy info, local date, one version constant',()=>{
 const app=src('app.js');
 assert.doesNotMatch(app,/nextPct\*100/);assert.match(app,/Math\.round\(f\.nextPct\)\+'%'/);
 assert.doesNotMatch(app,/esc\(CARDS\[cardKey\]\?\.name\|\|'카드 강화'\)\}\$\{specA\?' · '\+specA\.title/);
 assert.doesNotMatch(app,/data-shield-number>◇/);assert.doesNotMatch(app,/class="shared-shield"/);assert.match(app,/data-hero-shield/);assert.doesNotMatch(src('motion.js'),/sh\.textContent='◇ '/);
 assert.match(app,/current\.hp\} \/ \$\{current\.maxHp\}/);assert.match(app,/baseEnemyHp\(kind\)/);
 assert.match(VERSION,/^0\.\d+$/);assert.equal(VERSION_LABEL,'개발판 '+VERSION);assert.match(app,/\$\{VERSION_LABEL\}/);assert.match(src('title-screen.js'),/\$\{VERSION_LABEL\}/);
 for(const f of ['app.js','title-screen.js'])assert.doesNotMatch(src(f),/개발판 0\.\d+/,f);
 assert.equal(localDate(new Date(2026,10,29,3,0)),'2026-11-29');assert.equal(localDate(new Date(2026,0,5,23,59)),'2026-01-05');
 for(const f of ['engine.js','savedata.js'])assert.doesNotMatch(src(f),/toISOString\(\)\.slice\(0,10\)/,f);
});

test('v0.47 §1-9·1-10 art is preloaded for the party and symbols missing from the game fonts have a fallback face',()=>{
 const app=src('app.js');assert.match(app,/function preloadScene\(\)/);assert.match(app,/function updateScene\(\)\{preloadScene\(\);/);
 for(const k of ['cardArtwork(id,{},key)','ultimateCardArtwork(id)','supportCutinArt(p)','enemyArt(lookOf(e))'])assert.ok(app.includes(k),k);
 const css=src('feedback-v28.css');for(const fam of ['Paperlogy','SUIT','LevelUp'])assert.match(css,new RegExp(`@font-face\\{font-family:${fam};src:url\\('assets/fonts/embers-symbols-regular\\.woff'\\)[^}]*unicode-range:[^}]*U\\+2726`));
 for(const f of ['embers-symbols-regular.woff','embers-symbols-bold.woff','EMBERS-SYMBOLS-LICENSE.txt'])assert.ok(fs.existsSync(new URL('../dist/assets/fonts/'+f,import.meta.url)),f);
 for(const f of ['app.js','combat-ui.css'])assert.doesNotMatch(src(f),/⌖/,f);
});
