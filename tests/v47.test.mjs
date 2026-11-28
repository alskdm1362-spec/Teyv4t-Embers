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

// ---------- §2 적 대상 무작위 · 원정 보스 고유 기믹 ----------
import {AIM_REPEAT_WEIGHT,BOSS_GIMMICK,RAID_RULES,raidPhaseHp,raidWard,raidTotal,raidRemaining,newRaid,serialize,hydrate,saveEntries} from '../dist/engine.js';
import {ENEMY_LOOKS,RAID_LOOK} from '../dist/enemy-looks.js';

test('v0.47 §2-1 enemies pick targets at random, spread out, fixed for the turn and reproducible from the seed',()=>{
 assert.equal(AIM_REPEAT_WEIGHT,.5);
 const first={},same={n:0,all:0};
 for(let seed=1;seed<=300;seed++){const s=qaFixture('battle');s.rng=seed*7919;for(const e of s.battle.enemies){delete e.tgt;}s.battle.aimTurn=-1;tough(s);go(s,{type:'endTurn'});if(s.phase!=='battle')continue;
  const t=s.battle.enemies.filter(e=>e.hp>0).map(e=>e.intent.target);first[t[0]]=(first[t[0]]||0)+1;same.all++;if(t[0]===t[1])same.n++;}
 // 세 명 모두 첫 대상이 된다(예전에는 늘 두 번째 칸)
 assert.equal(Object.keys(first).length,3);for(const n of Object.values(first))assert.ok(n>same.all*.2,JSON.stringify(first));
 // 두 적이 같은 전투원을 고르는 비율: 가중치 절반이면 1/5 (균등이면 1/3)
 assert.ok(same.n/same.all>.12&&same.n/same.all<.28,String(same.n/same.all));
 // 턴 안에서는 바뀌지 않는다: 카드를 써도 대상은 그대로
 const s=qaFixture('battle');tough(s);const before=s.battle.enemies.map(e=>e.intent.target);const c=s.battle.hand.find(c=>cardInfo(s,c).type==='attack');go(s,{type:'play',uid:c.uid,target:s.battle.enemies[0].id});assert.deepEqual(s.battle.enemies.map(e=>e.intent.target),before);
 // 같은 시드는 같은 결과
 const a=qaFixture('battle'),b=qaFixture('battle');tough(a);tough(b);go(a,{type:'endTurn'});go(b,{type:'endTurn'});assert.deepEqual(a.battle.enemies.map(e=>e.intent.target),b.battle.enemies.map(e=>e.intent.target));
});

test('v0.47 §2-2 the three expedition bosses each have one gimmick, and the raid boss is its own kind',()=>{
 assert.equal(ENEMY_LOOKS[RAID_LOOK].kind,'cherubim');assert.ok(ENEMIES.cherubim.raid);assert.equal(ENEMY_LOOKS['abyss-womb'].kind,'nightmare');
 // 모태: 지난 턴에 가장 큰 피해를 준 전투원에게 받는 피해 -40%
 const m=qaFixture('boss');const boss=m.battle.enemies[0];assert.equal(boss.kind,'nightmare');boss.hp=boss.maxHp=9999999;assert.equal(boss.intent.gimmick.tag,'의태');assert.equal(boss.intent.gimmick.hero,null);
 m.battle.noCrit=true;const strike=()=>{const c={uid:'t'+Math.random(),key:'l_strike',owner:'lohen'};m.battle.hand.push(c);m.battle.ap=6;const ev=go(m,{type:'play',uid:c.uid,target:m.battle.enemies[0].id}).events;return ev.find(e=>e.type==='damage'&&e.hero==='lohen').amount;};
 const full=strike();go(m,{type:'endTurn'});assert.equal(m.battle.enemies[0].mimic,'lohen');assert.equal(m.battle.enemies[0].intent.gimmick.hero,'lohen');m.battle.noCrit=true;
 const cut=strike();assert.ok(Math.abs(cut/full-(1-BOSS_GIMMICK.mimicCut))<.03,cut+' / '+full);
 // 관측자: 가장 많이 공격한 전투원에게 「관측된 결말」
 const k=qaFixture('boss');k.battle.enemies[0].kind='keeper';const kb=k.battle.enemies[0];kb.hp=kb.maxHp=9999999;kb.hitBy={};kb.turn=2;k.battle.noCrit=true;
 for(let i=0;i<2;i++){const c={uid:'k'+i,key:'d_strike',owner:'durin'};k.battle.hand.push(c);k.battle.ap=6;go(k,{type:'play',uid:c.uid,target:kb.id});}
 const ki=k.battle.enemies[0].intent;assert.equal(ki.name,'관측된 결말');assert.equal(ki.target,'durin');assert.equal(ki.gimmick.hero,'durin');assert.equal(ki.gimmick.value,2);
 // 파수: 검출 때 결정 둘을 펼치고, 남은 결정 수만큼 「별의 심판」이 강해진다. 깨면 약해진다.
 const p=qaFixture('boss');p.battle.enemies[0].kind='sentinel';const pb=p.battle.enemies[0];pb.hp=pb.maxHp=9999999;pb.turn=0;p.battle.hand.push({uid:'p0',key:'l_strike',owner:'lohen'});p.battle.ap=6;go(p,{type:'play',uid:'p0',target:pb.id});assert.equal(p.battle.enemies[0].intent.stars,true);for(const h of Object.values(p.heroes))h.shield=99999;go(p,{type:'endTurn'});
 const stars=()=>p.battle.enemies.filter(e=>e.kind==='star'&&e.hp>0);assert.equal(stars().length,BOSS_GIMMICK.stars);
 p.battle.enemies[0].turn=2;const hit=(uid,target)=>{p.battle.hand.push({uid,key:'l_strike',owner:'lohen'});p.battle.ap=6;go(p,{type:'play',uid,target});};
 hit('p1',p.battle.enemies[0].id);const strong=p.battle.enemies[0].intent.raw;assert.equal(p.battle.enemies[0].intent.name,'별의 심판');assert.equal(p.battle.enemies[0].intent.gimmick.value,BOSS_GIMMICK.stars);
 stars()[0].hp=1;hit('p2',stars()[0].id);assert.equal(stars().length,BOSS_GIMMICK.stars-1);const weak=p.battle.enemies[0].intent.raw;assert.ok(weak<strong,weak+' < '+strong);assert.equal(p.battle.enemies[0].intent.gimmick.value,BOSS_GIMMICK.stars-1);
});

// ---------- §3 레이드 ----------
function raidReady(){const s=qaFixture('raid');const ids=Object.values(s.collection.saveData).flat().map(e=>e.id);return {s,ids};}
test('v0.47 §3 raid: three phases, health carries between parties, used saves stay locked until a retry',()=>{
 assert.deepEqual(RAID_RULES.phaseHp.length,3);assert.equal(RAID_RULES.maxTier,3);assert.equal(raidPhaseHp(2,1),RAID_RULES.phaseHp[0]*2);assert.equal(raidTotal(1),RAID_RULES.phaseHp.reduce((a,b)=>a+b,0));assert.equal(raidWard(1,2),0);assert.ok(raidWard(1,1)>0);
 const {s,ids}=raidReady();const raid=()=>s.collection.raid;assert.equal(raid().v,2);assert.equal(raidRemaining(raid()),raidTotal(1));
 go(s,{type:'startRaid',saves:[ids[0]]});const boss=()=>s.battle.enemies.find(e=>e.kind==='cherubim');assert.equal(boss().maxHp,raidPhaseHp(1,1));assert.equal(boss().ward,raidWard(1,1));assert.equal(boss().name,'천공의 사도·케루빔');
 // 턴 제한 없음: 6턴을 넘겨도 전투가 이어진다
 for(let i=0;i<8&&s.mode==='raid';i++){for(const h of Object.values(s.heroes))h.shield=99999;s.hp=s.maxHp;go(s,{type:'endTurn'});}assert.equal(s.mode,'raid');assert.ok(s.battle.turn>6);
 // 페이즈 전환: 체력이 바닥나면 새 체력 바, 1턴 행동 중단
 boss().ward=0;boss().hp=1;s.battle.hand.push({uid:'r1',key:'l_strike',owner:s.party[0]==='lohen'?'lohen':s.party[0]});const key={lohen:'l_strike',durin:'d_strike',illuga:'i_strike'}[s.party[0]];s.battle.hand.at(-1).key=key;s.battle.ap=6;
 const ev=go(s,{type:'play',uid:'r1',target:boss().id}).events;assert.ok(ev.some(e=>e.type==='raidPhase'&&e.phase===2));assert.equal(boss().phase,2);assert.equal(boss().hp,raidPhaseHp(1,2));assert.equal(boss().stun,1);assert.equal(boss().intent.stunned,true);
 boss().hp=700;go(s,{type:'finishRaid'});assert.equal(s.phase,'lobby');assert.equal(raid().phase,2);assert.equal(raid().hp,700);assert.equal(raid().parties,1);assert.deepEqual(raid().used,[ids[0]]);
 const r=s.lastRaidResult;assert.equal(r.reason,'retreat');assert.equal(r.damageDealt,raidPhaseHp(1,1)+raidPhaseHp(1,2)-700);assert.equal(r.phaseBefore,1);assert.equal(r.phase,2);assert.equal(r.savesLeft,ids.length-1);
 // 쓴 세이브는 잠긴다. 다음 파티는 남은 체력과 페이즈를 이어받는다.
 assert.equal(act(s,{type:'startRaid',saves:[ids[0]]}).ok,false);go(s,{type:'startRaid',saves:[ids[1]]});assert.equal(boss().phase,2);assert.equal(boss().hp,700);assert.equal(boss().maxHp,raidPhaseHp(1,2));
 // 3페이즈 광폭: 행동할 때마다 공격력이 오르고, 파티가 바뀌어도 남는다
 boss().hp=1;s.battle.hand.push({uid:'r2',key:{lohen:'l_strike',durin:'d_strike',illuga:'i_strike'}[s.party[0]],owner:s.party[0]});s.battle.ap=6;go(s,{type:'play',uid:'r2',target:boss().id});assert.equal(boss().phase,3);
 for(const h of Object.values(s.heroes))h.shield=99999;go(s,{type:'endTurn'});for(const h of Object.values(s.heroes))h.shield=99999;go(s,{type:'endTurn'});assert.ok(boss().rage>=1);assert.equal(boss().intent.gimmick.tag,'광폭');
 const rage=boss().rage;go(s,{type:'finishRaid'});assert.equal(raid().rage,rage);assert.equal(raid().phase,3);
 // 토벌: 기록이 남고 다음 난이도가 열린다
 go(s,{type:'startRaid',saves:[ids[2]]});assert.equal(boss().rage,rage);boss().hp=1;s.battle.hand.push({uid:'r3',key:{lohen:'l_strike',durin:'d_strike',illuga:'i_strike'}[s.party[0]],owner:s.party[0]});s.battle.ap=6;go(s,{type:'play',uid:'r3',target:boss().id});
 assert.equal(s.phase,'lobby');assert.equal(raid().cleared,true);assert.equal(raid().clears,1);assert.equal(raid().unlocked,2);assert.equal(raid().best[1].parties,3);assert.equal(s.lastRaidResult.cleared,true);assert.equal(s.lastRaidResult.nextTier,2);
 assert.equal(act(s,{type:'startRaid',saves:[ids[0]]}).ok,false);
 // 재도전: 1페이즈 처음으로, 잠금 해제. 난이도는 열린 범위에서.
 go(s,{type:'resetRaidBoss',tier:2});assert.equal(raid().tier,2);assert.equal(raid().phase,1);assert.equal(raid().hp,raidPhaseHp(2,1));assert.deepEqual(raid().used,[]);assert.equal(raid().best[1].parties,3);
 go(s,{type:'resetRaidBoss',tier:3});assert.equal(raid().tier,2,'locked tiers cannot be chosen');
 go(s,{type:'startRaid',saves:[ids[0]]});assert.equal(boss().maxHp,raidPhaseHp(2,1));const t1=qaFixture('raidBattle');assert.ok(boss().intent.raw>t1.battle.enemies[0].intent.raw);
});
test('v0.47 §3 old raid data is reset to the new structure and the run is restored after a raid',()=>{
 const s=qaFixture('lobby');s.collection.raid={bossKind:'nightmare',bossName:'천공의 사도·케루빔',bossMaxHp:2400,totalDamage:900,clears:4,recordStats:{x:{triesUsed:3,bestDamage:900}}};
 const back=hydrate(serialize(s));assert.equal(back.collection.raid.v,2);assert.equal(back.collection.raid.clears,4);assert.equal(back.collection.raid.bossKind,'cherubim');assert.equal(back.collection.raid.phase,1);assert.equal(back.collection.raid.recordStats,undefined);
 const app=src('app.js');for(const k of ['raidBattleBar','raidPhaseBars','raid-reset-ask','raid-retreat','출격함','이번 파티가 깎은 피해','남은 세이브 데이터'])assert.ok(app.includes(k),k);assert.doesNotMatch(app,/maxTurns|recordStats|bossMaxHp/);
});

// ---------- §4 수치 · §5 화면 · §6 가이드 ----------
import {HERO_STATS,HERO_CRIT,EVENT_BY_PLACE,rollEventOffer} from '../dist/engine.js';
import {GUIDE,GUIDE_SHOTS} from '../dist/guide.js';
test('v0.47 every fighter has a 25% crit rate, and tutorial battles never crit',()=>{
 assert.equal(HERO_CRIT,.25);for(const [id,st] of Object.entries(HERO_STATS))assert.equal(st.cr,.25,id);
 assert.match(src('engine.js'),/!s\.tutorial\?\.active&&random\(s\)<st\.cr/);
});
test('v0.47 §5 screens: stacked skill card, whole-option awakening pick, no empty loot after camp, place names match their events',()=>{
 const app=src('app.js'),css=src('feedback-v28.css');
 assert.match(css,/\.ability-card>strong\{position:relative!important/);assert.match(css,/\.ability-card>p\{position:relative!important/);assert.match(app,/data-len="\$\{desc\.length>95\?'xlong':desc\.length>62\?'long':''\}"/);
 assert.match(app,/class="awaken-option [^"]*" data-action="awaken-pick" data-branch="\$\{b\}"/);
 assert.match(css,/\.enemy-preview-badge\{top:0!important/);assert.match(app,/capsule-effect/);assert.match(app,/new TutorialFocus\(\(\)=>state,\(\)=>!!modal\|\|busy\)/);
 // 야영을 떠나면 빈 전리품 화면을 거치지 않는다
 const camp=qaFixture('camp');go(camp,{type:'leaveCamp'});assert.ok(!['camp','reward'].includes(camp.phase),camp.phase);
 // 「이름 없는 상인」에서는 상인이, 「버려진 보급함」에서는 보급함이 나온다
 assert.equal(EVENT_BY_PLACE['이름 없는 상인'],'trade');assert.equal(EVENT_BY_PLACE['버려진 보급함'],'supply');
 for(const [place,id] of Object.entries(EVENT_BY_PLACE))for(let seed=1;seed<=6;seed++){const s=qaFixture('travel');s.rng=seed*977;s.selectedStage={type:'event',name:place,description:'',mode:s.mode,node:s.node};assert.equal(rollEventOffer(s).id,id,place);}
});
test('v0.47 §6 every guide page has a screenshot on disk, and the raid pages describe the new rules',()=>{
 let pages=0;const used=new Set();
 for(const c of GUIDE)for(const it of c.items){assert.equal(GUIDE_SHOTS[it.id]?.length,it.pages.length,it.id);it.pages.forEach((p,i)=>{pages++;assert.ok(p.shot,it.id+'-'+(i+1));used.add(p.shot);assert.ok(fs.existsSync(new URL(`../dist/assets/guide/${p.shot}.webp`,import.meta.url)),p.shot+'.webp');});}
 assert.ok(pages>=64);for(const f of fs.readdirSync(new URL('../dist/assets/guide/',import.meta.url)))if(f.endsWith('.webp'))assert.ok(used.has(f.replace('.webp','')),'쓰이지 않는 스크린샷 '+f);
 const raid=GUIDE.flatMap(c=>c.items).find(it=>it.id==='raid').pages.map(p=>p.text).join(' ');for(const k of ['3페이즈','철수','재도전','다음 난이도'])assert.ok(raid.includes(k),k);assert.ok(!raid.includes('누적됩니다'));
});
