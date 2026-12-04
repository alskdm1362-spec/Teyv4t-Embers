import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {vfxPlan,VFX_COLORS} from '../dist/battle-vfx.js';
import {crackNetwork,COLLAPSE_THEMES} from '../dist/collapse-scene.js';
const dist=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('each combatant and partner has its own natural battle effect (v0.39 → v0.56: 이펙트 데모 28판의 함수)',()=>{
 const fx=(k,o)=>vfxPlan(k,o)[0].fx;
 assert.equal(fx('spear',{hero:'lohen',card:'l_strike'}),'demo:lStab2');assert.equal(fx('spear',{hero:'lohen',card:'l_pierce'}),'demo:lPierce');assert.equal(fx('spear',{hero:'lohen',card:'l_breach'}),'demo:vDagger');assert.equal(fx('frost-finisher',{hero:'lohen',ultimate:true}),'demo:lUlt');
 assert.equal(fx('arcane-wave',{hero:'durin',card:'d_strike'}),'demo:dClaw');assert.equal(fx('arcane-wave',{hero:'durin',card:'d_comet'}),'demo:dComet');assert.equal(fx('counter',{hero:'illuga',card:'i_strike'}),'demo:vBlade');
 assert.equal(fx('guard',{hero:'illuga',shield:true}),'demo:cShield');assert.equal(fx('illuga-bird',{}),'goldBird');assert.equal(fx('feint',{hero:'jahoda',card:'j_strike'}),'demo:jKick');assert.equal(fx('spear',{hero:'jahoda',card:'j_dart'}),'demo:jDart');assert.equal(fx('demo-ult',{hero:'jahoda'}),'demo:jUlt');
 assert.equal(fx('spear',{hero:'kinich',card:'k_cannon'}),'pixelBeam','키니치 본인은 픽셀 그대로');assert.equal(fx('spear',{hero:'lyney',card:'y_show'}),'demo:yShow');assert.equal(fx('spear',{hero:'cyno',card:'c_claw'}),'demo:cClaw');
 for(const [p,f] of [['nefer','pNefer'],['lynette','pLynette'],['mualani','pMualani'],['kachina','pKachina'],['tighnari','pTighnari'],['flins','pFlins'],['varka','pVarka']])assert.equal(fx('partner',{partner:p,support:true}),'demo:'+f);
 for(const [w,f] of [['ap','cAp'],['buff','cBuff'],['heal','cHeal']])assert.equal(fx('demo-common',{what:w}),'demo:'+f);
 assert.equal(fx('victory',{}),'victory');assert.equal(fx('flame-heal',{}),'flameOrbit');
 const router=dist('supplied-vfx.js');assert.ok(router.includes("import {BattleVFX} from './battle-vfx.js';"));
 assert.ok(!fs.existsSync(new URL('../dist/cel-vfx.js',import.meta.url)));
});

test('each breakdown has a themed backdrop; despair glass cracks into a closed set of shards',()=>{
 const n=crackNetwork(1280,720,{seed:3,radials:14,rings:4});
 assert.equal(n.radialPaths.length,14);assert.ok(n.shards.length>=14*5);
 for(const s of n.shards){assert.ok(s.poly.length>=3);assert.ok(s.d>=0&&s.d<=1.2);}
 assert.ok(dist('app.js').includes("collapseScene(shade.querySelector('.unframed-cutin')"));for(const t of ['despair','panic','frenzy','distrust'])assert.ok(COLLAPSE_THEMES[t],t);
});

test('v0.34: collapse cards glow in CSS, sprites share one scale everywhere, dash divides out the sprite scale',()=>{
 const css=dist('feedback-v28.css');assert.ok(css.includes('.card-frame.broken:after{inset:0;'));assert.ok(css.includes('.fighter .sprite{scale:var(--sprite-scale,1)'));
 const atm=dist('supplied-vfx.js');assert.ok(!atm.includes('cardOminousAura(c'));assert.ok(atm.includes('if(now-this.last<40)'));
 assert.ok(dist('motion.js').includes('dx=Math.max(36,(b.x-a.x)/sc-46)/k'));assert.ok(dist('battle-vfx.js').includes('function flameSprite('));
});
