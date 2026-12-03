import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {act,cardInfo,HEROES,HERO_STATS,ROLE_STATS,PARTNER_PASSIVES,RECRUIT_HEROES,CARDS,serialize,hydrate,heroStats,STAR_MAX,STAR_HEAL,BLOOM_PCT,COUNTER_PCT,AMBER_CRACK,crackRate,isHealCard,pickDrawChoices} from '../dist/engine.js';
import {V2_STARTERS,V2_NO_AWAKEN,V2_BRANCHES,awakenable,SPECIAL_CARDS} from '../dist/cards-v2.js';
import {POT_HERO,GEAR} from '../dist/growth.js';
import {qaFixture} from '../dist/qa-fixtures.js';
import {cardArtwork,castArt,CAST_IDS} from '../dist/cast-art.js';
import {SKILL_COPY} from '../dist/presentation-ui.js';
import {GUIDE} from '../dist/guide.js';
import {EMBER_TERMS} from '../dist/keywords.js';
import {CARE_SCRIPT} from '../dist/story-scripts.js';
import {vfxPlan} from '../dist/battle-vfx.js';
import {CUTSCENE_LATER,cutscenePlan} from '../dist/ult-cutscene.js';

const NEW=['citlali','ganyu','collei'];
const go=(s,a)=>{const r=act(s,a);assert.ok(r.ok,r.error);return r;};
const exists=p=>fs.existsSync(new URL('../dist/'+p,import.meta.url));
// 새 전투원이 든 전투: 치명 없이, 적은 단단하게, 행동력 넉넉히
// 적이 모두 이 동료를 노리게(이번 턴 조준 고정)
const aimAt=(s,id)=>{s.battle.aimTurn=s.battle.turn;for(const e of s.battle.enemies)e.tgt=id;};
function fight(hero,pair=['durin','illuga']){const s=qaFixture('battle',{hero,pair});s.battle.noCrit=true;s.battle.ap=6;s.support=6;for(const e of s.battle.enemies){e.hp=e.maxHp=5000;e.ward=0;e.hitWard=0;e.crack=0;e.wither=0;}return s;}
let seq=0;const give=(s,owner,key)=>{const c={owner,key,uid:'t55-'+key+'-'+(++seq)};s.battle.hand.push(c);return c;};
const foe=s=>s.battle.enemies.find(e=>e.hp>0);
const def=(s,id)=>heroStats(id,s).def;
const lv=(s,id)=>1+((s.heroes[id].level||1)-1)*.1;

test('v0.55 §1 · §9: three new fighters with role stats, partners, weakness and summary — not in the tutorial recruit list',()=>{
 const want={citlali:['pureSupport','관측','#c79bf2','ororon'],ganyu:['shielder','의태','#8fc4f2','keqing'],collei:['utility','추적','#9ccc5a','amber']};
 for(const [id,[role,weak,color,partner]] of Object.entries(want)){const h=HEROES[id];assert.equal(h.statRole,role);assert.equal(h.weakness,weak);assert.equal(h.color,color);assert.equal(h.partner,partner);assert.ok(h.summary.length>20);assert.deepEqual(HERO_STATS[id],ROLE_STATS[role]);assert.equal(PARTNER_PASSIVES[partner].hero,id);}
 assert.deepEqual(HERO_STATS.citlali,{hp:520,atk:75,def:60,cr:.25,cd:1.5});assert.deepEqual(HERO_STATS.ganyu,{hp:500,atk:65,def:80,cr:.25,cd:1.5});assert.deepEqual(HERO_STATS.collei,{hp:460,atk:85,def:50,cr:.25,cd:1.5});
 for(const id of NEW){assert.ok(!RECRUIT_HEROES.includes(id),'§14 튜토리얼 영입 후보 아님');assert.ok(CARE_SCRIPT[id].length>=3,'거점 대화가 있어야 「돌보기」가 멈추지 않는다');}
 const counts=Object.fromEntries(['의태','관측','침식','추적'].map(w=>[w,Object.values(HEROES).filter(h=>h.weakness===w).length]));assert.deepEqual(counts,{'의태':3,'관측':3,'침식':2,'추적':2});
});

test('v0.55 §3 · §4 · §5: starter decks (basic attack 2 · guard 1 · ★ 1), card counts, branches A–E on non-basic cards, art for every card',()=>{
 assert.deepEqual(V2_STARTERS.citlali,['ct_shard','ct_shard','ct_ward','ct_bless']);assert.deepEqual(V2_STARTERS.ganyu,['g_arrow','g_arrow','g_veil','g_qilin']);assert.deepEqual(V2_STARTERS.collei,['co_shot','co_shot','co_hide','co_boomerang']);
 for(const id of NEW){const own=Object.values(CARDS).filter(c=>c.owner===id&&c.v2);assert.equal(own.length,id==='collei'?10:9);
  for(const c of own){assert.ok(exists(cardArtwork(id,{},c.key)),c.key);if(V2_NO_AWAKEN.includes(c.key)||c.generated)assert.ok(!awakenable(c.key),c.key);else assert.deepEqual(Object.keys(V2_BRANCHES[c.key]),['A','B','C','D','E'],c.key);}
  for(const role of ['battle','portrait','ultimate','partner','support','battleCollapsed','breakdownPortrait'])assert.ok(exists(castArt(id,role)),id+' '+role);}
 assert.ok(SPECIAL_CARDS.includes('co_thorn')&&CARDS.co_thorn.generated);
 assert.equal(V2_STARTERS.citlali.filter(awakenable).length,1);assert.equal(V2_STARTERS.ganyu.filter(awakenable).length,1);assert.equal(V2_STARTERS.collei.filter(awakenable).length,1);
});

test('v0.55 §2-1: card heals are DEF-based — Illuga 「등불의 온기」 100% of DEF, Citlali 「별빛 축원」 140% and scars of the most-scarred ally',()=>{
 {const s=fight('illuga',['lohen','durin']);s.hp=100;s.heroes.illuga.scar=40;const c=give(s,'illuga','i_lantern');go(s,{type:'play',uid:c.uid});const want=Math.round(def(s,'illuga')*1*lv(s,'illuga'));assert.equal(s.hp,100+want);assert.equal(s.heroes.illuga.scar,Math.max(0,40-want));
  assert.match(cardInfo(s,give(s,'illuga','i_lantern')).desc,/방어력 기반 회복 100%/);assert.doesNotMatch(JSON.stringify(V2_BRANCHES.i_lantern),/최대 체력 기반/);assert.match(V2_BRANCHES.i_lantern.A.text,/150%/);}
 {const s=fight('citlali');s.hp=100;s.heroes.durin.scar=10;s.heroes.illuga.scar=500;const c=give(s,'citlali','ct_bless');const r=go(s,{type:'play',uid:c.uid});const want=Math.round(def(s,'citlali')*1.4*lv(s,'citlali'));
  assert.equal(s.hp,100+want);assert.equal(s.heroes.illuga.scar,500-want,'상흔이 가장 많은 동료');assert.equal(s.heroes.durin.scar,10);assert.equal(s.battle.stardust,1);assert.ok(r.events.some(e=>e.type==='cardHeal'&&e.hero==='citlali'));}
});

test('v0.55 §3 별가루: 3 fills → all consumed, AP +1, heal 90% (once per turn); a second fill waits at 3 until next turn; 「별무리 축제」 빌드 makes it AP +2',()=>{
 const s=fight('citlali');s.hp=100;s.battle.stardust=2;const ap=s.battle.ap,c=give(s,'citlali','ct_bless');const r=go(s,{type:'play',uid:c.uid});
 assert.equal(s.battle.stardust,0);assert.equal(s.battle.starFired,true);assert.equal(s.battle.ap,ap-1+1);assert.ok(r.events.some(e=>e.type==='starburst'));
 const heals=r.events.filter(e=>e.type==='cardHeal').map(e=>e.want);assert.deepEqual(heals,[Math.round(def(s,'citlali')*1.4*lv(s,'citlali')),Math.round(def(s,'citlali')*STAR_HEAL/100*lv(s,'citlali'))]);
 assert.ok(r.events.some(e=>e.type==='assist'&&e.text.includes('올로룬')),'올로룬: 별가루가 소모될 때 무작위 적 피해');
 const f=give(s,'citlali','ct_fest');go(s,{type:'play',uid:f.uid});assert.equal(s.battle.stardust,STAR_MAX,'이번 턴에 이미 발동 → 3으로 남는다');
 const t=go(s,{type:'endTurn'});assert.ok(t.events.some(e=>e.type==='starburst'),'다음 턴 시작에 발동');assert.equal(s.battle.stardust,0);
 const d=fight('citlali');d.heroes.citlali.upgrades.ct_fest='D';const ap2=d.battle.ap,x=give(d,'citlali','ct_fest');go(d,{type:'play',uid:x.uid});assert.equal(d.battle.ap,ap2-2+2);
 const g=fight('citlali');g.heroes.citlali.equipment={...g.heroes.citlali.equipment,accessory:'itzpapaDoll'};const sh=g.shield||0;g.battle.stardust=2;go(g,{type:'play',uid:give(g,'citlali','ct_bless').uid});assert.ok(g.shield>sh,'이츠파파 인형: 별가루 발동 시 보호막');
});

test('v0.55 §3: 「이츠파파의 노래」 grows with AP already spent, 「흑요석 비」 heals per enemy hit (잠재력 4: 25 → 50%), overflow heal becomes shield (Ororon 50%, Itzpapa 특화 100%, larger only)',()=>{
 {const s=fight('citlali');s.hp=10;s.battle.ap=6;go(s,{type:'play',uid:give(s,'citlali','ct_shard').uid,target:foe(s).id});const r=go(s,{type:'play',uid:give(s,'citlali','ct_song').uid});assert.equal(r.events.find(e=>e.type==='cardHeal').want,Math.round(def(s,'citlali')*(180+45)/100*lv(s,'citlali')));}
 {const s=fight('citlali');s.hp=10;const n=s.battle.enemies.filter(e=>e.hp>0).length,r=go(s,{type:'play',uid:give(s,'citlali','ct_rain').uid});assert.equal(r.events.find(e=>e.type==='cardHeal').want,Math.round(def(s,'citlali')*25*n/100*lv(s,'citlali')));
  const p=fight('citlali');p.hp=10;p.collection.growth.potential.citlali.n4=1;const r2=go(p,{type:'play',uid:give(p,'citlali','ct_rain').uid});assert.equal(r2.events.find(e=>e.type==='cardHeal').want,Math.round(def(p,'citlali')*50*n/100*lv(p,'citlali')));}
 {const s=fight('citlali');s.hp=s.maxHp;s.shield=0;go(s,{type:'play',uid:give(s,'citlali','ct_bless').uid});const want=Math.round(def(s,'citlali')*1.4*lv(s,'citlali'));assert.equal(s.shield,Math.round(want*.5),'올로룬: 넘친 회복의 50%');
  const e=fight('citlali');e.hp=e.maxHp;e.shield=0;e.heroes.citlali.upgrades.ct_song='E';go(e,{type:'play',uid:give(e,'citlali','ct_song').uid});assert.equal(e.shield,Math.round(def(e,'citlali')*1.8*lv(e,'citlali')),'특화 100%와 올로룬 50% 중 큰 쪽만');}
 assert.ok(isHealCard(CARDS.ct_lamp)&&isHealCard(CARDS.i_lantern)&&!isHealCard(CARDS.ct_shard));
});

test('v0.55 §3: 「꿈길의 등불」 heals at turn end (보존 160%), 「밤하늘의 자장가」 calms the chosen ally, 「별 점치기」 변형 picks a heal card',()=>{
 {const s=fight('citlali');s.hp=10;go(s,{type:'play',uid:give(s,'citlali','ct_lamp').uid});const r=go(s,{type:'endTurn'});assert.equal(r.events.find(e=>e.type==='cardHeal').want,Math.round(def(s,'citlali')*.9*lv(s,'citlali')));
  const t=fight('citlali');t.hp=10;const lamp=give(t,'citlali','ct_lamp');lamp.retained=1;go(t,{type:'play',uid:lamp.uid});const r2=go(t,{type:'endTurn'});assert.equal(r2.events.find(e=>e.type==='cardHeal').want,Math.round(def(t,'citlali')*1.6*lv(t,'citlali')));}
 {const s=fight('citlali');s.heroes.durin.stress=50;go(s,{type:'play',uid:give(s,'citlali','ct_lullaby').uid,target:'durin'});assert.equal(s.heroes.durin.stress,38);assert.equal(s.battle.stardust,1);}
 {const s=fight('citlali');s.heroes.citlali.upgrades.ct_divine='C';s.battle.draw=[{owner:'durin',key:'d_strike',uid:'x1'},{owner:'illuga',key:'i_lantern',uid:'x2'},{owner:'durin',key:'d_guard',uid:'x3'}];go(s,{type:'play',uid:give(s,'citlali','ct_divine').uid});
  assert.deepEqual(pickDrawChoices(s).map(c=>c.uid),['x2']);go(s,{type:'pickDraw',uid:'x2'});assert.ok(s.battle.hand.some(c=>c.uid==='x2'));assert.equal(s.battle.pickDraw,undefined);}
 {const s=fight('citlali');s.heroes.citlali.upgrades.ct_divine='E';s.battle.draw=['a','b','c','d'].map(k=>({owner:'durin',key:'d_strike',uid:'y'+k}));go(s,{type:'play',uid:give(s,'citlali','ct_divine').uid});
  assert.deepEqual(pickDrawChoices(s).map(c=>c.uid),['yd','yc','yb'],'맨 위 3장(맨 위부터)');go(s,{type:'pickDraw',uid:'yc'});assert.equal(s.battle.pickDraw.stage,'order');go(s,{type:'pickDraw',uid:'yb'});assert.deepEqual(s.battle.draw.map(c=>c.uid),['ya','yd','yb'],'고른 카드가 맨 위');}
});

test('v0.55 §4 감우: 대신 맞기 redirects the intent, every hit on Ganyu counters (30% + 10%/서리꽃) and grows 서리꽃, 3 bursts 300% on all and resets to 0',()=>{
 const s=fight('ganyu');aimAt(s,'durin');assert.equal(act(s,{type:'play',uid:give(s,'ganyu','g_qilin').uid,target:'ganyu'}).ok,false,'감우 자신은 대신 맞기 대상이 아니다');s.battle.hand=s.battle.hand.filter(c=>c.key!=='g_qilin');go(s,{type:'play',uid:give(s,'ganyu','g_qilin').uid,target:'durin'});
 for(const e of s.battle.enemies.filter(e=>e.hp>0)){assert.equal(e.intent.target,'ganyu');assert.equal(e.intent.coverFrom,'durin','대신 맞기: 두린을 노리던 공격을 감우가 받는다');}
 s.battle.bloom=1;const r=go(s,{type:'endTurn'});const hits=r.events.filter(e=>e.type==='enemyAttack'&&e.hero==='ganyu').length,counters=r.events.filter(e=>e.type==='counter').length;
 assert.equal(counters,hits);assert.ok(hits>=1);assert.equal(s.battle.ganyuHitsLast,hits);
 const after=1+hits;assert.equal(s.battle.bloom,after>=3?0:after);if(after>=3)assert.ok(r.events.some(e=>e.type==='bloomBurst'));
 const t=fight('ganyu');t.battle.bloom=2;const before=t.battle.enemies.map(e=>e.hp);const r2=go(t,{type:'play',uid:give(t,'ganyu','g_omen').uid});assert.ok(r2.events.some(e=>e.type==='bloomBurst'));assert.equal(t.battle.bloom,0);
 const dmg=r2.events.filter(e=>e.type==='damage').map(e=>e.amount);assert.ok(dmg.length>=t.battle.enemies.length+1,'모든 적 + 각청 추가공격');
 assert.equal(BLOOM_PCT,300);assert.equal(COUNTER_PCT,30);
});

test('v0.55 §4: 「서리꽃 개화」 spends all bloom (+50% each, 잠재력 4 leaves 1, 빌드 keeps them), 「되갚는 화살」 +80% after being hit, 「눈꽃 장막」 blooms when covered hits are fully blocked',()=>{
 const base=(branch,bloom,pot)=>{const s=fight('ganyu');if(branch)s.heroes.ganyu.upgrades.g_bloom=branch;if(pot)s.collection.growth.potential.ganyu.n4=1;s.battle.bloom=bloom;const r=go(s,{type:'play',uid:give(s,'ganyu','g_bloom').uid});return [s,r.events.filter(e=>e.type==='damage')[0].amount];};
 const [a0,d0]=base(null,0),[a2,d2]=base(null,2);assert.equal(a2.battle.bloom,0);assert.ok(Math.abs(d2/d0-250/150)<.02,'서리꽃 2 → 150 + 100%');
 const [p,]=base(null,2,true);assert.equal(p.battle.bloom,1,'잠재력 4: 하나 남긴다');const [k,]=base('D',2);assert.equal(k.battle.bloom,2,'빌드: 소모하지 않는다');
 {const s=fight('ganyu');const one=go(s,{type:'play',uid:give(s,'ganyu','g_repay').uid,target:foe(s).id}).events.find(e=>e.type==='damage').amount;const t=fight('ganyu');t.battle.ganyuHitsLast=1;const two=go(t,{type:'play',uid:give(t,'ganyu','g_repay').uid,target:foe(t).id}).events.find(e=>e.type==='damage').amount;assert.ok(Math.abs(two/one-2)<.02);}
 {const s=fight('ganyu');aimAt(s,'durin');go(s,{type:'play',uid:give(s,'ganyu','g_guardian').uid});s.shield=99999;s.battle.bloom=0;const r=go(s,{type:'endTurn'});const covered=r.events.filter(e=>e.type==='enemyAttack'&&e.hero==='ganyu').length;assert.ok(covered>=1);
  // 천지의 수호자가 서리꽃 1을 줬고, 맞을 때마다 1 — 눈꽃 장막 없이는 보너스 없음
  const t=fight('ganyu');aimAt(t,'durin');go(t,{type:'play',uid:give(t,'ganyu','g_guardian').uid});go(t,{type:'play',uid:give(t,'ganyu','g_snow').uid});t.shield=99999;t.battle.bloom=0;const r2=go(t,{type:'endTurn'});assert.ok(r2.events.filter(e=>e.type==='bloom').length>r.events.filter(e=>e.type==='bloom').length,'모두 막으면 서리꽃 +1');}
});

test('v0.55 §5 콜레이: 위축 then 균열 gets +1 (겹쳐 걸기), Amber gives +8% crit once per turn and +2%p crack effect, the boomerang recalls once and the bow cracks on recall',()=>{
 const s=fight('collei');const e=foe(s);go(s,{type:'play',uid:give(s,'collei','co_vine').uid,target:e.id});const x=s.battle.enemies.find(n=>n.id===e.id);assert.equal(x.wither,1);assert.equal(x.crack,3,'위축 뒤 균열 2 → 3');assert.equal(s.battle.amberCr,true);
 assert.equal(crackRate(s),.08+AMBER_CRACK);
 const b=give(s,'collei','co_boomerang');const r=go(s,{type:'play',uid:b.uid,target:e.id});assert.ok(r.events.some(v=>v.type==='recall'));assert.ok(s.battle.hand.some(c=>c.uid===b.uid));assert.equal(r.events.filter(v=>v.type==='partnerBuff').length,0,'엠버는 턴당 1회');
 const r2=go(s,{type:'play',uid:b.uid,target:e.id});assert.ok(!r2.events.some(v=>v.type==='recall'),'회수는 한 번');
 const g=fight('collei');g.heroes.collei.equipment={...g.heroes.collei.equipment,weapon:'thicketBow'};const ge=foe(g);go(g,{type:'play',uid:give(g,'collei','co_boomerang').uid,target:ge.id});assert.equal(g.battle.enemies.find(n=>n.id===ge.id).crack,2,'카드 균열 1 + 회수 균열 1');
 const w=fight('collei');const we=foe(w);w.battle.enemies.find(n=>n.id===we.id).crack=4;const hit=go(w,{type:'play',uid:give(w,'collei','co_weak').uid,target:we.id}).events.find(v=>v.type==='damage').amount;
 const w0=fight('collei');const hit0=go(w0,{type:'play',uid:give(w0,'collei','co_weak').uid,target:foe(w0).id}).events.find(v=>v.type==='damage').amount;assert.ok(hit>hit0*1.4,'균열 1당 +15% (계수) + 균열 피해');
});

test('v0.55 §5: 위축 lowers the intent, 「숲의 표식」 cracks the highest-HP enemy each turn (잠재력 4: 3), 「올무 덫」 hits all, Baron Bunny takes the next attack',()=>{
 const s=fight('collei');const e=foe(s),dmg0=e.intent.damage;go(s,{type:'play',uid:give(s,'collei','co_snare').uid});for(const n of s.battle.enemies.filter(n=>n.hp>0)){assert.equal(n.wither,1);assert.equal(n.crack,1);}assert.ok(s.battle.enemies.find(n=>n.id===e.id).intent.damage<dmg0||dmg0<=1);
 const m=fight('collei');m.collection.growth.potential.collei.n4=1;m.battle.enemies[0].hp=4000;go(m,{type:'play',uid:give(m,'collei','co_mark').uid});const r=go(m,{type:'endTurn'});const marks=r.events.filter(v=>v.type==='crack');assert.ok(marks.length>=1);assert.ok(m.battle.enemies.some(n=>n.crack>=3));
 const b=fight('collei');const be=foe(b);go(b,{type:'support',hero:'collei',target:be.id});const bx=b.battle.enemies.find(n=>n.id===be.id);assert.equal(bx.decoy,true);assert.equal(bx.wither,1);
 const hp=b.hp,r2=go(b,{type:'endTurn'});assert.ok(r2.events.some(v=>v.type==='decoy'&&v.enemy===be.id));assert.ok(!r2.events.some(v=>v.type==='enemyAttack'&&v.enemy===be.id),'바론 버니가 받은 공격은 피해가 없다');assert.equal(b.battle.enemies.find(n=>n.id===be.id).decoy,undefined);void hp;
});

test('v0.55 §3 · §4 · §5 ultimates and supports',()=>{
 {const s=fight('citlali');s.hp=10;s.heroes.durin.scar=300;const r=go(s,{type:'ultimate',hero:'citlali'});assert.equal(r.events.find(e=>e.type==='cardHeal').want,Math.round(def(s,'citlali')*2.8*lv(s,'citlali')));assert.ok(r.events.some(e=>e.type==='starburst'));assert.ok(s.heroes.durin.scar<300);}
 {const s=fight('ganyu');const sh=s.shield||0,r=go(s,{type:'ultimate',hero:'ganyu'});assert.ok(s.shield>sh);assert.ok(r.events.some(e=>e.type==='bloomBurst'));assert.equal(s.battle.bloom,0);}
 {const s=fight('collei');const r=go(s,{type:'ultimate',hero:'collei'});for(const e of s.battle.enemies.filter(e=>e.hp>0)){assert.equal(e.crack,3);assert.equal(e.wither,1);}assert.ok(s.battle.hand.some(c=>c.key==='co_boomerang'&&c.gen));void r;}
 {const s=fight('citlali');s.hp=10;s.battle.draw=[{owner:'durin',key:'d_wave',uid:'z1'}];const r=go(s,{type:'support',hero:'citlali',target:foe(s).id});const cost=cardInfo(s,s.battle.hand.find(c=>c.uid==='z1')).cost;
  const heal=r.events.find(e=>e.type==='cardHeal');if(cost)assert.equal(heal.want,Math.round(def(s,'citlali')*.7*cost*lv(s,'citlali')));else assert.equal(heal,undefined);}
 {const a=fight('ganyu');const d1=go(a,{type:'support',hero:'ganyu',target:foe(a).id}).events.find(e=>e.type==='damage').amount;const b=fight('ganyu');go(b,{type:'play',uid:give(b,'ganyu','g_veil').uid});const d2=go(b,{type:'support',hero:'ganyu',target:foe(b).id}).events.find(e=>e.type==='damage').amount;assert.ok(Math.abs(d2/d1-1.4/1.1)<.03,'직전 카드가 감우 카드면 +30% (레벨 +10%에 더한다)');}
 for(const id of NEW){assert.ok(SKILL_COPY.ultimate[id]&&SKILL_COPY.support[id],id);assert.ok(CUTSCENE_LATER.includes(id)&&cutscenePlan(id)===null,'컷신은 다음 차수');assert.ok(vfxPlan(id+'-ult',{hero:id}),'필살기 이펙트');}
});

test('v0.55 §10 · §12 · §2: potential nodes, three exclusive rare gear pieces, new glossary terms, guide fighter pages',()=>{
 assert.equal(POT_HERO.citlali.n5a.th,80);assert.equal(POT_HERO.ganyu.n7.th,110);assert.equal(POT_HERO.collei.n5a.stat,'atk');assert.equal(POT_HERO.collei.n4.card,'co_mark');
 assert.deepEqual([GEAR.itzpapaDoll,GEAR.frostCoat,GEAR.thicketBow].map(g=>[g.slot,g.grade,g.hero]),[['accessory','rare','citlali'],['armor','rare','ganyu'],['weapon','rare','collei']]);
 assert.deepEqual([GEAR.itzpapaDoll.fx,GEAR.frostCoat.fx,GEAR.thicketBow.fx],[{starShield:60},{counterPct:40},{boomerangCrack:1}]);
 for(const t of ['별가루','대신 맞기','반격','서리꽃','겹쳐 걸기'])assert.ok(Object.values(EMBER_TERMS).some(x=>x.name===t),t);
 const fighters=GUIDE.flatMap(g=>g.items).filter(i=>/^hero-/.test(i.id)).map(i=>i.id);for(const id of NEW)assert.ok(fighters.includes('hero-'+id));
 assert.equal(CAST_IDS.length,10);
});

test('v0.55: an old save (seven fighters) loads with the three new fighters ready, and a battle with them survives save and load',()=>{
 const s=fight('citlali',['ganyu','collei']);go(s,{type:'play',uid:give(s,'ganyu','g_qilin').uid,target:'citlali'});s.battle.stardust=2;s.battle.bloom=1;
 const back=hydrate(serialize(s));assert.equal(back.battle.stardust,2);assert.equal(back.battle.bloom,1);assert.deepEqual(back.battle.guard,{citlali:1});go(back,{type:'endTurn'});
 const old=JSON.parse(serialize(qaFixture('base')));for(const id of NEW)delete old.heroes[id];const h=hydrate(old);for(const id of NEW)assert.ok(h.heroes[id]&&h.heroes[id].level===1,id);
});
