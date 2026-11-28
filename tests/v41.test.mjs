import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
test('v0.41 cards stay above effects: battle, supplied and judgment canvases clear the hand area',()=>{
 assert.match(src('vfx-mask.js'),/export function maskCards/);
 for(const f of ['battle-vfx.js','supplied-vfx.js','judgment-vfx.js'])assert.match(src(f),/maskCards\(/,f);});
test('v0.41 effect anchor subtracts the battle nudge so shields line up with the ring',()=>{assert.match(src('battle-vfx.js'),/nudge\*cp\*sc/);});
test('v0.41 Durin wing follows Durin and Varka rush starts from the caster',async()=>{
 const {vfxPlan}=await import('../dist/battle-vfx.js');
 const w=vfxPlan('durin-wing',{hero:'durin',big:true});assert.equal(w[0].fx,'durinWing');assert.equal(w[0].follow,true);assert.equal(w[0].opts.big,true);
 const v=vfxPlan('wind-cleave',{hero:'varka'});assert.equal(v[0].fx,'chargeUp');assert.equal(v[0].from,true);assert.equal(v[1].fx,'varkaRush');});
test('v0.41 Kinich crush is dark-cored and Cinder rain falls upright',()=>{assert.match(src('cast-vfx.js'),/crush:\{core:'#050b08'/);assert.match(src('toon-fire.js'),/\[\[x,y-90\*s\],\[x,y\]\]/);});
test('v0.41 pose swaps wait for decoding so the standing image never flashes',()=>{const m=src('motion.js');assert.match(m,/POSE_READY/);assert.match(m,/warmPoses/);});
