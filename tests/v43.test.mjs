import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame,act,cardInfo,CARDS,LOOT_RULES,rollLoot,FROST_PCT} from '../dist/engine.js';
import {V2_STARTERS,V2_DISCOVERIES,V2_PASSIVES,V2_PARTNERS} from '../dist/cards-v2.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {splitKeywords,addedWords,cardTextHTML} from '../dist/card-text.js';
import {uiScale,sceneLayout} from '../dist/viewport-layout.js';
import {SKILL_COPY} from '../dist/presentation-ui.js';
import {TUTORIAL_COPY} from '../dist/condition-ui.js';
const src=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('v0.43 one design viewport: every screen is the 1280×720 layout enlarged',()=>{
 assert.ok(Math.abs(uiScale(2560,1440)-1.6)<1e-9);assert.ok(Math.abs(uiScale(1920,1080)-1.3)<1e-9);assert.equal(uiScale(844,390),1); // v0.44: 60% of the growth
 for(const phase of ['title','prologue','joinDialogue']){const d=sceneLayout(2560,1440,phase);assert.ok(Math.abs(d.width-1600)<1e-6&&Math.abs(d.height-900)<1e-6&&Math.abs(d.scale-1.6)<1e-9);}
 assert.match(src('style.css'),/--vw:calc\(1vw \/ var\(--uk,1\)\)/);assert.match(src('feedback-v28.css'),/#overlay,#toast[^{]*\{zoom:var\(--uk,1\)\}/);
});

test('v0.43 card text: keywords lead in gold, numbers are sky blue, awakened words are green, names are bold',()=>{
 assert.deepEqual(splitKeywords('유일 · 보존. 피해 300%.',['unique','retain']),['유일 · 보존','피해 300%.']);assert.deepEqual(splitKeywords('피해 100%.',[]),['','피해 100%.']);
 const html=cardTextHTML('보존. 피해 300%. 「서리 파편」 1장 생성.',{keywords:['retain']});
 assert.match(html,/^<span class="ct-kw">\[ 보존 \]<\/span><span class="ct-body">/);assert.match(html,/<span class="ct-num">300%<\/span>/);assert.match(html,/<b>「서리 파편」<\/b>/);
 assert.deepEqual(addedWords('피해 100%.','피해 130%. 1장 드로우.').filter(w=>w.added).map(w=>w.word),['130%.','1장','드로우.']);
 assert.match(cardTextHTML('피해 100%. 1장 드로우.',{base:'피해 100%.'}),/ct-body">피해/);assert.match(cardTextHTML('피해 130%.',{base:'피해 100%.'}),/<span class="ct-new">/);
 const app=src('app.js');assert.ok(!app.includes('FAVONIUS'));assert.match(app,/unplayable-card/);assert.match(app,/class="hand-count /);assert.ok(!app.includes('combineHint'));
});

test('v0.43 battle HUD: buffs sit under the portraits; shield numbers and the track badge left the fighters',()=>{
 const app=src('app.js');assert.match(app,/function buffStrip\(/);assert.match(app,/class="buff-chip/);assert.ok(!app.includes('fighter-track'));assert.ok(!app.includes('fighter-shield'));
 assert.match(app,/case'ultimate':selectSkill\(el\.dataset\.hero,'ultimate'\)/); // 키니치 모드 전환도 카드처럼 고른 뒤 쓴다
 const css=src('feedback-v28.css');assert.match(css,/\.in-battle \.hand \.card-frame\{width:var\(--card-w\)!important;flex:none/);assert.match(css,/\.guide-brief/);assert.match(css,/scrollbar-width:none/);
});

test('v0.43 a new card after battle is loot: elites always offer one, ordinary fights sometimes',()=>{
 assert.equal(LOOT_RULES.eliteCard,1);assert.ok(LOOT_RULES.normalCard>0&&LOOT_RULES.normalCard<1);
 const s=qaFixture('base');let normal=0;for(let i=0;i<2000;i++){if(rollLoot(s,false).cardOffer)normal++;assert.ok(rollLoot(s,true).cardOffer);}
 assert.ok(Math.abs(normal/2000-LOOT_RULES.normalCard)<.05,String(normal));
 assert.ok(!src('engine.js').includes("cardOffer:s.tutorial?.active?null:makeCardOffer"));assert.match(src('app.js'),/새 카드<\/span><strong>1장 선택/);
});

test('v0.43 로엔 follows the plan: four 1-cost starters, an ATK shield, and the four unique cards',()=>{
 assert.deepEqual(V2_STARTERS.lohen,['l_strike','l_strike','l_guard','l_pierce']);for(const k of V2_STARTERS.lohen)assert.equal(CARDS[k].cost,1,k);
 assert.equal(CARDS.l_strike.text,'피해 100%.');assert.match(CARDS.l_guard.text,/공격력 기반 보호막/);assert.equal(CARDS.l_pierce.text,'피해 140%. 서리 파편 1장 생성.');
 assert.deepEqual([...V2_DISCOVERIES.lohen].sort(),['l_aim','l_breach','l_chase','l_shatter']);
 assert.deepEqual(['l_chase','l_shatter','l_aim','l_breach'].map(k=>CARDS[k].cost),[1,1,0,1]);assert.deepEqual(CARDS.l_breach.keywords,['retain']);
 assert.match(CARDS.l_chase.text,/^피해 220%/);assert.match(CARDS.l_shatter.text,/^피해 60% × 3회.*\+20%/);assert.match(CARDS.l_aim.text,/2장까지 버리고/);assert.match(CARDS.l_breach.text,/^피해 300%.*\+50%/);
 assert.equal(CARDS.l_frost.cost,1);assert.deepEqual(CARDS.l_frost.keywords,['exhaust']);assert.match(CARDS.l_frost.text,/^피해 160%.*추가공격 피해 120%/);assert.equal(FROST_PCT,120);
 assert.match(SKILL_COPY.ultimate.lohen[1],/서리 파편을 모두 손패로.*피해 460%/);assert.match(V2_PASSIVES.lohen,/160%.*120%/);assert.ok(!V2_PARTNERS.varka.includes('+30%'));
});

test('v0.43 tutorial: two 1-cost attacks, then one shield',()=>{
 const s=createGame(3);assert.ok(act(s,{type:'start'}).ok);assert.deepEqual(s.battle.hand.map(c=>c.key),['l_strike','l_strike','l_guard','l_pierce']);
 const go=a=>{const r=act(s,a);assert.ok(r.ok,r.error);},[a,b,g]=s.battle.hand,foe=s.battle.enemies[0].id;
 go({type:'tutorialNext'});go({type:'tutorialSelect',uid:a.uid});go({type:'play',uid:a.uid,target:foe});assert.equal(s.tutorial.step,'attack-select');
 go({type:'tutorialSelect',uid:b.uid});go({type:'play',uid:b.uid,target:foe});assert.equal(s.tutorial.step,'defense-select');
 go({type:'tutorialSelect',uid:g.uid});go({type:'play',uid:g.uid});assert.equal(s.tutorial.step,'end-turn');assert.equal(s.battle.ap,0);
 assert.ok(!JSON.stringify(TUTORIAL_COPY).includes('집중 관통'));assert.match(src('tutorial-focus.js'),/'attack-select':\['hand:l_strike'\]/,'v0.53: targets live in TUTORIAL_TARGETS');
});

test('v0.43 other fighters: basics are 100%, motif numbers on the unique cards, embers return through the deck',()=>{
 for(const k of ['d_strike','j_strike','k_dash','y_arrow','c_thrust'])assert.equal(CARDS[k].text,'피해 100%.',k);assert.equal(CARDS.i_strike.text,'방어력 기반 피해 100%.');
 assert.equal(CARDS.d_wave.cost,1);assert.match(CARDS.d_wave.text,/전체 피해 60%.*타다 남은 불티/);assert.ok(CARDS.d_resonance.keywords.includes('sense'));
 const s=qaFixture('battle');for(const [owner,key] of Object.values(CARDS).filter(c=>c.v2).map(c=>[c.owner,c.key])){const i=cardInfo(s,{owner,key,uid:'x'});assert.ok(i.desc.length>3,key);}
});

test('v0.43 codex: no live backdrop blur behind a full-screen archive',()=>{
 assert.match(src('feedback-v28.css'),/:has\(\[data-surface="codex"\],\[data-surface="codex-ally"\]\)\{backdrop-filter:none!important/);
});
