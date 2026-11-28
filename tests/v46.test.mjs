import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {ATTACK_SOUNDS,OWNER_SOUNDS,CARD_SOUNDS,PARTNER_SOUNDS,ENEMY_ATTACK_SOUNDS,ENEMY_CHARGE_SOUNDS} from '../dist/sound.js';
import {EVENT_CUES,resourceCue,FOCUS_CUE,cardLeaveCue} from '../dist/sound-cues.js';
import {sceneBackground,sceneLight} from '../dist/scene-background.js';
import {FRAG} from '../dist/post-fx.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const sfx=JSON.parse(src('assets/audio/sfx/manifest.json')).assets;
const SYNTH=['spear_whoosh','spear_hit','heavy_whoosh','arcane_cast','arcane_hit','abyss_cast','abyss_hit','counter','dagger','card_deal','heal','victory','ui_click','resource','card_discard'];

test('v0.46 no synthesized sound is left: every asset is a recording with its source written down',()=>{
 for(const [key,list] of Object.entries(sfx))for(const a of list){assert.ok(a.source,key+' has a source');assert.match(a.source,/^(사용자 제공 효과음|Lumina SFX v1\.5 \/ )/,key);}
 for(const k of SYNTH){assert.equal(sfx[k],undefined,k);assert.equal(fs.readdirSync(new URL('../dist/assets/audio/sfx/',import.meta.url)).some(f=>f===k+'.wav'||f.startsWith(k+'-')),false,k+' file');}
 // 이름을 물려받은 세 소리도 이제 녹음에서 만든 것이다.
 for(const k of ['heavy_hit','shield_hit','card_morph','stab','fire_hit','ice_chip','thunder_crack'])for(const a of sfx[k])assert.ok(a.processing,k);
});

test('v0.46 every cue the game can ask for resolves to a recording, and none asks for a removed key',()=>{
 const keys=new Set();
 for(const table of [ATTACK_SOUNDS,OWNER_SOUNDS,CARD_SOUNDS,PARTNER_SOUNDS])for(const list of Object.values(table))for(const k of list)keys.add(k);
 for(const k of [...Object.values(ENEMY_ATTACK_SOUNDS),...Object.values(ENEMY_CHARGE_SOUNDS)])keys.add(k);
 for(const c of Object.values(EVENT_CUES))keys.add(c.key);
 for(const c of [resourceCue('jahoda'),resourceCue('lohen'),FOCUS_CUE,cardLeaveCue(true)])keys.add(c.key);
 for(const f of ['motion.js','app.js','judgment-vfx.js','dice.js'])for(const m of src(f).matchAll(/(?:this\.sound|sounds\.play|\bsound)\('([a-z_]+)'/g))keys.add(m[1]);
 for(const m of src('motion.js').matchAll(/'((?:hero_hit|shield_hit|injury_[a-z]|enemy_kill)[a-z_]*)'/g))keys.add(m[1]);
 assert.ok(keys.size>30);for(const k of keys){assert.ok(sfx[k]?.length,k);assert.ok(!SYNTH.includes(k),k);}
 // v0.44가 창 합성음을 넣었던 카드들
 assert.deepEqual(CARD_SOUNDS.l_strike,['swing_light','strike']);assert.deepEqual(CARD_SOUNDS.c_thrust,['polearm_swing','stab']);assert.deepEqual(CARD_SOUNDS.l_frost,['swing_light','ice_chip']);
});

test('v0.46 lighting follows the background picture: 배경A is dark, 배경B is bright, others follow the battle',()=>{
 const at=(node,extra={})=>({phase:'battle',mode:'route',node,...extra});
 for(const node of [6,9,12,15]){assert.match(sceneBackground(at(node)).src,/background-a-\d/);assert.equal(sceneLight(at(node)),'abyss');}
 for(const node of [16,19,22]){assert.match(sceneBackground(at(node)).src,/background-b-\d/);assert.equal(sceneLight(at(node)),'celestial');}
 assert.equal(sceneLight(at(3)),null);assert.equal(sceneLight({phase:'battle',mode:'farm',node:9}),null);
 assert.equal(sceneLight({phase:'battle',mode:'challenge',challengeStage:0,node:7}),'abyss');assert.equal(sceneLight({phase:'battle',mode:'challenge',challengeStage:2,node:7}),'celestial');
 assert.match(src('app.js'),/realm:sceneLight\(state\)\|\|state\.battle\?\.realm/);
 // 천공 조명은 고르게 밝기만 하다. 빛줄기는 없다.
 assert.doesNotMatch(FRAG,/shafts|atan\(/);assert.match(FRAG,/glowC/);
});
