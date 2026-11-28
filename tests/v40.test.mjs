import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CHOREO,choreoFor,poseOr} from '../dist/choreo.js';
import {CAST_SPRITES} from '../dist/cast-art.js';
import {V2_CARDS} from '../dist/cards-v2.js';

const dist=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
test('v0.40 움직임 표: 카드 키는 실제 카드이고, 쓰는 포즈는 그림이 있거나 가까운 것으로 바뀐다',()=>{
 const keys=new Set(Object.values(V2_CARDS).map(c=>c.key));
 for(const [hero,map] of Object.entries(CHOREO))for(const [k,c] of Object.entries(map)){if(!['ult','sin','dark'].includes(k))assert.ok(keys.has(k),hero+'/'+k);
  const P=CAST_SPRITES[hero].poses;for(const p of [c.start,...(c.steps||[]).map(s=>s[1]).filter(Boolean)]){const q=poseOr(P,p);assert.ok(q==='idle'||P[q],hero+'/'+k+'/'+p);}}
});
test('v0.40 근·원: 나모 님 표대로 (근은 다가가고 원은 제자리)',()=>{
 const m=(h,k)=>CHOREO[h][k].melee;
 assert.equal(m('lohen','l_strike'),true);assert.equal(m('lohen','l_pierce'),false);assert.equal(m('lohen','ult'),true);
 assert.equal(m('illuga','i_riposte'),true);assert.ok(CHOREO.illuga.i_riposte.prelude);
 assert.equal(m('durin','d_strike'),true);assert.equal(m('durin','d_comet'),false);assert.ok(CHOREO.durin.d_comet.wing);
 assert.equal(m('kinich','k_loop'),'late');assert.equal(m('kinich','k_dash'),true);assert.equal(m('lyney','y_cane'),true);assert.equal(m('cyno','c_judgment'),true);
 assert.equal(choreoFor('lohen','없는카드',{damage:true}).start,'attack1');
});
test('v0.40 두린 불은 와인·보라·검정, 심판은 검은 원 뒤에 금빛 눈이 팟',async()=>{
 const {DURIN_FIRE}=await import('../dist/toon-fire.js');const [r,g,b]=DURIN_FIRE.bands[1][1];assert.ok(r<40&&g<20&&b<30,'가장자리는 검정');assert.ok(DURIN_FIRE.bands.some(([,c])=>c[2]>c[1]*2&&c[0]>120),'보라 띠');
 const {BEATS}=await import('../dist/judgment-vfx.js');assert.ok(BEATS.orb<BEATS.pop&&BEATS.pop<BEATS.strike);
});
test('v0.40 피격 guard · 생명의 불꽃은 야영 그림 위에서',()=>{
 const motion=dist('motion.js');assert.ok(motion.includes('this.flinch(group.hero)'));
 const app=dist('app.js');assert.ok(app.includes("document.querySelector('.hub-fire')")&&app.includes("motion.vfx.play('flame-heal',camp,{wide:true})"));
});
