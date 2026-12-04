import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildKit} from '../tools/build-vfx-kit.mjs';
import * as KIT from '../dist/vfx-kit.js';
import {DEMO_COLS,DEMO_NAMES,CARD_FX,ULT_FX,PARTNER_FX,ECHO_FX,ENEMY_FX,COMMON_FX,demoPlan,demoEffect,shareFire,demoTabs,FIRE_MAX,DEMO_S} from '../dist/vfx-demo.js';
import {vfxPlan,FX_NAMES} from '../dist/battle-vfx.js';
import {V2_CARDS} from '../dist/cards-v2.js';
import {ENEMY_CYCLES} from '../dist/enemy-patterns.js';
import {SPRITE_TUNE,LOSS_BOXES,PSD_GAME_SCALE} from '../dist/layout-tuning.js';
import {castArt,castPose} from '../dist/cast-art.js';
import {CHOREO} from '../dist/choreo.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8'),exists=p=>fs.existsSync(new URL('../dist/'+p,import.meta.url));
const REPLACED=['lohen','durin','illuga','kinich','lyney','cyno'];

// 어떤 호출이든 받아 주는 2D 컨텍스트(좌표가 유한한지만 본다) — 데모 그리기 코드 전부를 노드에서 돌려 보기 위해
function mockCtx(w=1280,h=720){let depth=0;const grad={addColorStop(){}};const canvas={width:w,height:h,getContext:()=>ctx};
 const geo=new Set(['translate','moveTo','lineTo','quadraticCurveTo','bezierCurveTo','arc','ellipse','fillRect','rect','scale']);
 const ctx=new Proxy({canvas,get depth(){return depth;}},{get(o,k){if(k in o)return o[k];if(k==='save')return ()=>{depth++;};if(k==='restore')return ()=>{depth--;};
  if(k==='getTransform')return ()=>({a:1,b:0,c:0,d:1,e:0,f:0});if(/^create(Linear|Radial|Conic)Gradient$|createPattern/.test(k))return ()=>grad;if(k==='measureText')return ()=>({width:10});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(4)});
  if(geo.has(k))return (...a)=>{for(const v of a)if(typeof v==='number')assert.ok(Number.isFinite(v),k+' finite');};return ()=>{};},set(o,k,v){o[k]=v;return true;}});
 return ctx;}
const withDom=fn=>{const old=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext(){return mockCtx(this.width,this.height);}})};try{return fn();}finally{globalThis.document=old;}};

test('v0.56 §4 vfx-kit: built from the demo source as-is, with only the listed patches',()=>{
 assert.equal(src('vfx-kit.js'),buildKit(),'node tools/build-vfx-kit.mjs로 다시 만든 것과 같아야 한다');
 const kit=src('vfx-kit.js');
 assert.match(kit,/bristles=Math\.max\(3,Math\.min\(5,bristles\)\)/,'§10 붓털 3~5');
 assert.match(kit,/if\(FIRE_BUDGET\.used\+\+>=FIRE_BUDGET\.allow\)return;/,'§10 불 상한');
 assert.match(kit,/function gameWing\(c,ox,oy,t,s,\{big=false,hold=\.25\}=\{\}\)\{if\(KIT\.noWing\)return;/,'게임은 원본 durinWing');
 for(const f of ['toonFire','fireWave','fireFront','fireGustPath','fire'])assert.doesNotMatch(String(KIT[f]),/shadowBlur/,'§3 불에는 번짐 금지: '+f);assert.doesNotMatch(kit,/Math\.random/,'§2-5 불규칙은 손으로 고른 표');
 for(const f of ['calli','pressure','profilePoly','slashArc','stopT','toonFire','_drop','fireWave','fireFront','fireGustPath','voidOrb','dBurst','fireSwirl','cinders','embers','bolt','boltPts','ribbonPoly','zapCrawl','boltGround','sparkLines','iceSplash','iceHit','shard','crystalCluster','icicle','lyneyBoom','groundCloud','confetti','twinkles','magicHit','spikyPuff','speedLines','inkSpeed','crackMark','shieldDome','domePt','domePath','spreadMotes','wardBreak','aimMark','mindHit','gameWing'])assert.equal(typeof KIT[f],'function',f);
 for(const p of ['TF_FIRE','TF_DURIN','TF_WATER','TF_SOUL','TF_ABYSS','TF_HOLY'])assert.ok(KIT[p]?.out0,p);
 assert.equal(KIT.DOME_Y,1.95,'§2-16 보호막 높이');assert.equal(KIT.KIT.noWing,true,'vfx-demo.js가 켠다');
});

test('v0.56 §6~§9: every demo item is a game effect, and the lab lists all of them',()=>{
 for(const n of DEMO_NAMES){assert.equal(typeof KIT[n],'function',n);assert.ok(KIT.COLORS[DEMO_COLS[n]],n);assert.ok(FX_NAMES().includes('demo:'+n),n);}
 for(const g of KIT.B1)for(const [,,fn] of g.items){const m=String(fn).match(/^\(c,t,s\)=>([A-Za-z]\w*)\(c,t,s,COLORS\.(\w+)\)/);if(m)assert.equal(DEMO_COLS[m[1]],m[2],m[1]+' 색은 데모 표와 같게');else if(fn.name&&DEMO_COLS[fn.name])assert.equal(DEMO_COLS[fn.name],g.col,fn.name);}
 const tabs=demoTabs(),listed=tabs.flatMap(g=>g.items.map(i=>i.name));assert.equal(listed.length,91);assert.deepEqual(new Set(listed),new Set(DEMO_NAMES));
 assert.deepEqual(tabs.map(g=>g.who),['일루가','사이노','감우','로엔','리니','두린','야호다','시틀라리','콜레이','파트너','적 · 심연','적 · 천공','공용']);
 // §6 표 그대로
 const T={i_strike:'vBlade',i_riposte:'iMoon',c_thrust:'cThrust2',c_claw:'cClaw',g_arrow:'vArrow',g_repay:'gRepay',g_bloom:'gBloom2',l_strike:'lStab2',l_chase:'lStab2',l_pierce:'lPierce',l_breach:'vDagger',y_arrow:'yProp',y_cane:'yCane',y_show:'yShow',y_curtain:'vCard',d_strike:'dClaw',d_wave:'dWing',d_cinder:'dCinder',d_comet:'dComet',d_resonance:'dEmber',d_furnace:'dFurnace',d_hand:'dHand',j_strike:'jKick',j_dart:'jDart',ct_shard:'ctShard',ct_rain:'ctRain',co_thorn:'coThorn',co_shot:'coShot',co_boomerang:'coBoom',co_weak:'coWeak',co_volley:'coVolley'};
 for(const [k,n] of Object.entries(T)){assert.equal(CARD_FX[k],n,k);const owner=V2_CARDS[k]?.owner||Object.values(V2_CARDS).find(c=>c.key===k).owner;assert.equal(vfxPlan('spear',{hero:owner,card:k})[0].fx,'demo:'+n,k);}
 // 공격 카드는 모두 데모 이펙트(키니치 본인 · 사이노 심판 계열 제외)
 for(const c of Object.values(V2_CARDS))if(c.type==='attack'&&c.owner!=='kinich'&&!['c_sin','c_dark','c_judgment'].includes(c.key))assert.ok(CARD_FX[c.key],c.key+' '+c.name);
 assert.equal(vfxPlan('spear',{hero:'kinich',card:'k_shot'})[0].fx,'pixelBolt','키니치 본인은 픽셀 그대로');
 assert.deepEqual(Object.fromEntries(Object.entries(ULT_FX).map(([h,u])=>[h,u.fx])),{illuga:'iUlt',cyno:'vBlunt',ganyu:'gUlt',lohen:'lUlt',lyney:'yBoom',durin:'dUlt',jahoda:'jUlt',citlali:'ctUlt',collei:'coUlt'});
 assert.deepEqual(vfxPlan('frost-finisher',{hero:'cyno',ultimate:true,index:0}).map(s=>s.fx),['demo:vBlunt','demo:cBolt']);
 // 여럿을 동시에 맞히면 무리 가운데에서 한 번
 assert.equal(vfxPlan('arcane-wave',{hero:'durin',card:'d_wave',aoe:true,index:0})[0].group,'enemies');assert.deepEqual(vfxPlan('arcane-wave',{hero:'durin',card:'d_wave',aoe:true,index:1}),[]);
 // §7
 assert.deepEqual({...PARTNER_FX},{varka:'pVarka',albedo:'pAlbedo',flins:'pFlins',nefer:'pNefer',mualani:'pMualani',kachina:'pKachina',lynette:'pLynette',tighnari:'pTighnari',ororon:'pOroron',keqing:'pKeqing',amber:'pAmber'});
 assert.equal(vfxPlan('partner',{hero:'kinich',partner:'kachina',support:true})[0].fx,'demo:pKachina','키니치 파트너는 포함');
 for(const [k,e] of Object.entries(ECHO_FX)){const p=vfxPlan('echo',{echo:k,echoFirst:true})[0];assert.equal(p.fx,'demo:'+e.fx,k);if(k!=='lynette')assert.equal(p.opts.k,.6,k+' 0.6배');}
 // §8: 적 동작 이름 전부(연습용 · 별 제외)
 for(const [kind,cycle] of Object.entries(ENEMY_CYCLES))for(const m of cycle){if(['trainingSlime','star'].includes(kind)){assert.equal(ENEMY_FX[m.name],undefined);continue;}assert.ok(ENEMY_FX[m.name],kind+' '+m.name);}
 for(const n of ['장막 재전개','금서의 부름','광폭한 광휘'])assert.ok(ENEMY_FX[n],'케루빔 '+n);
 assert.equal(vfxPlan('demo-enemy',{action:'균열 분출',celestial:true})[0].cols.tf,KIT.TF_HOLY,'천공판은 천공 불');assert.equal(vfxPlan('demo-enemy',{action:'악몽의 파도'})[0].group,'allies');
 // §9
 assert.deepEqual({...COMMON_FX},{shield:'cShield',block:'cBlock',break:'cBreak',heal:'cHeal',crack:'cCrack',ward:'cWard',aim:'cAim',ap:'cAp',buff:'cBuff',wither:'cWither',card:'cCard',mind:'cMind'});
 for(const h of ['lohen','illuga','kinich','citlali'])assert.equal(vfxPlan('guard',{hero:h,shield:true})[0].fx,'demo:cShield',h+' 보호막 = 공용');
 const m=src('motion.js');assert.match(m,/await wait\(this\.ms\(impactMs\('enemy:'\+group\.name\)\)\)/,'적 동작은 잰 착탄 뒤 피해');assert.match(m,/e\._echo\?impactMs\('echo:'\+e\._echo\)/,'추가타는 echo 칸');for(const w of ['heal','wither','ward','crack','aim','card','buff','ap','block','break','mind'])assert.match(m,new RegExp(`what:(?:live\\.shield-hit\\.blocked<=0\\?'break':'block'|'${w}')`),w);
});

test('v0.56: every demo effect draws finite geometry over its whole loop, with balanced save/restore',()=>withDom(()=>{
 for(const n of DEMO_NAMES){const fx=demoEffect(n);for(const t of [0,.06,.15,.3,.5,.8,1.1,1.4,1.6]){const c=mockCtx();fx.draw(c,t,1.55);assert.equal(c.depth,0,n+' '+t);}}
 assert.ok(Math.abs(DEMO_S*1.55*145-160)<10,'데모 과녁 키 ≒ 전장 전투원 키');
}));

test('v0.56 §10: at most eight toonFire flames at once — the newest effects keep theirs, the oldest give way',()=>withDom(()=>{
 const a=demoEffect('dComet'),b=demoEffect('dUlt'),c=demoEffect('dFurnace');for(const f of [a,b,c])f.draw(mockCtx(),.7,1.55);
 const total=[a,b,c].reduce((n,f)=>n+f.fire.used,0);assert.ok(total>FIRE_MAX,'세 이펙트를 겹치면 8개를 넘는다: '+total);
 shareFire([a,b,c]);assert.equal(c.fire.allow,Infinity,'가장 새 이펙트는 다 그린다');for(const f of [a,b,c])f.draw(mockCtx(),.7,1.55);
 shareFire([a,b,c]);for(const f of [a,b,c])f.draw(mockCtx(),.7,1.55);const drawn=[a,b].reduce((n,f)=>n+Math.min(f.fire.used,f.fire.allow),0);assert.ok(drawn<=Math.max(0,FIRE_MAX-c.fire.used),'나머지는 남은 몫 안에서만: '+drawn);assert.ok(a.fire.allow<=b.fire.allow,'오래된 것이 먼저 줄어든다');
}));

test('v0.56 §2-1 · §2-16: no full-screen flash in the demo items, shields are full-body domes',()=>{
 const kit=src('vfx-kit.js');assert.equal((kit.match(/vignette\(/g)||[]).length,1,'vignette는 정의만 있고 쓰지 않는다');
 assert.equal((kit.match(/finisher\(/g)||[]).length,1,'화면 전체를 어둡게 하는 옛 결정타(finisher)는 정의만 있고 쓰지 않는다');
 for(const n of DEMO_NAMES)assert.doesNotMatch(String(KIT[n]),/finisher\(|vignette\(|fillRect\(0,0,c\.canvas/,n);
 for(const f of ['battle-vfx.js','cast-vfx.js']){const s=src(f);assert.match(s,/domePath\(c,cy,r{1,2}\)/,f);assert.match(s,/import \{domePath,DOME_Y\} from '\.\/vfx-kit\.js'/,f);}
 assert.equal(vfxPlan('guard',{enemy:true,shield:true})[0].at,'feet','적 장막도 발밑에서 머리까지');
});

test('v0.56 sprites: the six older fighters use the 2026-12-04 PSD layers, same size rule as the new cast',()=>{
 for(const id of REPLACED){const t=SPRITE_TUNE[id],foot=t.idle.foot;assert.equal(PSD_GAME_SCALE[id],1.2477,id);
  for(const [pose,v] of Object.entries(t)){assert.equal(v.scale,1.6786,id+'/'+pose);assert.equal(v.foot,foot,id+' 모든 자세가 같은 캔버스');const f=pose==='idle'?castArt(id,'battle'):pose==='collapse'?castArt(id,'battleCollapsed'):castPose(id,pose);assert.ok(exists(f),f);}
  // 결손 좌표: 모든 자세에 다섯 부위(임의 지정, 나모 님 검수 대기)
  assert.deepEqual(Object.keys(LOSS_BOXES[id]).sort(),Object.keys(t).sort(),id);for(const parts of Object.values(LOSS_BOXES[id]))assert.deepEqual(Object.keys(parts).sort(),['eyes','leftArm','leftLeg','rightArm','rightLeg']);}
 assert.deepEqual(Object.keys(SPRITE_TUNE.cyno),['idle','attack1','attack2','attack3','attack4','attack5','attack6','attack7','guard','guard2','collapse']);
 assert.equal(CHOREO.lohen.l_breach.start,'attack4','빙열 돌파 = 단검 자세');assert.equal(CHOREO.lyney.ult.steps[0][1],'buff2','리니 필살기 = 모자 자세');
 assert.equal(SPRITE_TUNE.jahoda.idle.scale,1.3812,'야호다는 PSD에 없어 그대로');
});

test('v0.56 배치 편집: the game screen can be zoomed (wheel · + − · F · 0 · Space+drag) without changing the stored units',()=>{
 const e=src('layout-edit.js');for(const k of ['zoom:1,pan:{x:0,y:0}','function applyZoom()','g.style.scale=','function zoomAt(','function zoomToHero(','data-le="zoom-in"','data-le="zoom-out"','data-le="zoom-hero"','data-le="zoom-reset"',"e.key==='f'||e.key==='F'","e.code==='Space'",'e.button===1'])assert.ok(e.includes(k),k);
 assert.match(src('layout-edit.css'),/\.le-zoom/);
});
