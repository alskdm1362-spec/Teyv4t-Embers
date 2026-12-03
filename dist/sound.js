/* Recorded sound assets only (v0.46: the synthesized base set is gone), mixed independently from music and gameplay RNG. */
export const gainFromSlider=value=>Math.max(0,Math.min(1,Number(value)||0))**2;
// [cue at swing start, cue at impact (+90 ms)]. v0.35 uses the supplied recordings, trimmed so their
// attack sits at the start of the file and levelled to each other.
export const ATTACK_SOUNDS={
 spear:['swing_light','strike'],'frost-finisher':['swing_heavy','strike'],
 'arcane-wave':['fire_weak','fire_hit'],'arcane-wave:ult':['fire_strong','heavy_hit'],counter:['swing_light','slash'],feint:['kick','strike'],
 'wind-cleave':['swing_heavy','slash'],'night-thrust':['polearm_swing','heavy_hit'],'venom-mark':['kick','stab'],
 'abyss-hit':['enemy_wet','hero_hit'],'celestial-hit':['spark','celestial_hit'],
};
// v0.38: per-character recordings from the user's second sound pack. [swing/cast, impact, optional extra layer].
export const OWNER_SOUNDS={
 'lyney:play':['lyney_throw','strike'],'lyney:ultimate':['lyney_throw','burn_impact'],
 'kinich:play':['kinich_attack','strike'],'kinich:ultimate':['kinich_attack','heavy_hit'],
 'cyno:play':['polearm_swing','slash'],
 'illuga:ultimate':['swing_light','slash','illuga_light'],
 'lohen:support':['varka_skill','slash'],'cyno:support':['tighnari_skill','stab'],
 'lohen:ultimate':['swing_heavy','heavy_hit','ice_chip'],'cyno:ultimate':['polearm_swing','heavy_hit','thunder'],'jahoda:play':['kick','stab'],'illuga:play':['swing_light','slash','illuga_light'],
};
// v0.44: 기본 효과음(창 휘두르기)으로 떨어지던 공격에 제 소리를 준다. 카드 → [휘두름/시전, 타격, 덧소리].
// 표에 없는 카드는 OWNER_SOUNDS → ATTACK_SOUNDS 순으로 찾는다.
// v0.46: v0.44에서 여기에 넣었던 spear_whoosh·spear_hit·heavy_whoosh·arcane_*·dagger는 초기 합성음이었다. 모두 녹음으로 바꿨다.
export const CARD_SOUNDS={
 l_strike:['swing_light','strike'],l_pierce:['swing_light','stab'],l_chase:['swing_light','stab'],l_shatter:['swing_light','slash'],l_breach:['swing_heavy','heavy_hit','ice_chip'],l_frost:['swing_light','ice_chip'],
 d_strike:['swing_heavy','slash'],d_wave:['fire_weak','burn_impact'],d_cinder:['fire_weak','fire_hit'],d_furnace:['fire_weak','fire_hit'],d_comet:['fire_strong','burn_impact'],d_hand:['fire_weak','heavy_hit'],d_resonance:['fire_weak','burn_impact'],
 i_strike:['swing_light','strike','illuga_light'],i_riposte:['swing_heavy','heavy_hit','illuga_light'],
 j_strike:['kick','stab'],j_dart:['swing_light','stab'],
 k_dash:['kinich_attack','strike'],k_loop:['kinich_attack','slash'],k_shot:['kinich_attack','stab'],k_cannon:['swing_heavy','heavy_hit'],k_fist:['kinich_attack','heavy_hit'],
 y_arrow:['lyney_throw','strike'],y_cane:['lyney_throw','slash'],y_show:['lyney_throw','burn_impact'],y_curtain:['lyney_throw','burn_impact'],
 c_thrust:['polearm_swing','stab'],c_claw:['polearm_swing','slash'],
 // v0.55 신규 3인: 주문한 효과음(SFX-055-02 · 03 · 06)이 오기 전까지 있는 녹음으로 임시(활 · 투척은 lyney_throw, 반격은 ice_chip, 광역은 heavy_hit)
 ct_shard:['lyney_throw','stab'],ct_rain:['lyney_throw','heavy_hit'],
 g_arrow:['lyney_throw','ice_chip'],g_repay:['lyney_throw','stab','ice_chip'],g_bloom:['swing_heavy','heavy_hit','ice_chip'],
 co_shot:['lyney_throw','stab'],co_thorn:['lyney_throw','stab'],co_weak:['lyney_throw','strike'],co_boomerang:['lyney_throw','slash'],co_volley:['lyney_throw','heavy_hit'],
};
// 파트너 지원 · 필살기 가운데 표가 비어 기본음이 나던 것들. 키: 파트너 id 또는 '전투원:ultimate'.
export const PARTNER_SOUNDS={ororon:['lyney_throw','stab'],keqing:['swing_heavy','thunder'],amber:['lyney_throw','burn_impact'],'ganyu:ultimate':['shield_cast','heavy_hit','ice_chip'],'collei:ultimate':['lyney_throw','slash'],'citlali:ultimate':['recover','recover'],flins:['swing_heavy','slash'],nefer:['swing_light','slash','spark'],mualani:['swing_heavy','heavy_hit'],kachina:['swing_heavy','ward_break'],albedo:['shield_cast','shield_cast'],lynette:['card_flip','slash']};
export function attackCue({owner,type,card,partner,kind,repeat}){
 if(!repeat){if(type==='play'&&CARD_SOUNDS[card])return CARD_SOUNDS[card];if(type==='support'&&PARTNER_SOUNDS[partner])return PARTNER_SOUNDS[partner];if(OWNER_SOUNDS[owner+':'+type])return OWNER_SOUNDS[owner+':'+type];}
 return (type==='ultimate'&&ATTACK_SOUNDS[kind+':ult'])||ATTACK_SOUNDS[kind]||ATTACK_SOUNDS.spear;}
// v0.38: enemy actions, keyed by the creature look (the sprite on screen). attack = the lunge at a hero,
// impact stays hero_hit / hero_hit_heavy / shield_hit. Recorded foley only, no synth beeps or pitch sweeps.
export const ENEMY_ATTACK_SOUNDS={
 'abyss-slime':'enemy_slime','abyss-tick':'enemy_bite','abyss-grub':'enemy_wet','abyss-worm':'enemy_drag','abyss-mantis':'enemy_blade',
 'abyss-jelly':'enemy_wet','abyss-maw':'enemy_crunch','abyss-cocoon':'enemy_burst','abyss-womb':'enemy_growl',
 'sky-seraph':'enemy_wings','sky-pilgrim':'enemy_cloth','sky-knight':'enemy_blade','sky-tome':'enemy_pages','sky-serpent':'enemy_hiss',
 'sky-bladewing':'enemy_wings','sky-crescent':'enemy_blast','sky-throne':'enemy_thunder','sky-prism':'enemy_cloth','cherubim':'cherubim_attack',
};
// Wards, buffs and other non-hostile moves draw particles inward; a quieter cue by realm.
export const ENEMY_CHARGE_SOUNDS={abyss:'enemy_slime',celestial:'enemy_cloth'};
export function enemyActionSound(look,realm,hostile){return hostile?(ENEMY_ATTACK_SOUNDS[look]||(realm==='celestial'?'enemy_cloth':'enemy_wet')):look==='cherubim'?'cherubim_attack':ENEMY_CHARGE_SOUNDS[realm]||'enemy_slime';}
export class SoundBank{
 constructor({music,getPrefs}){this.music=music;this.getPrefs=getPrefs;this.context=null;this.buffers=new Map();this.raw=new Map();this.counters=new Map();this.last=new Map();this.voices=[];this.loaded=false;this.unlocked=false;this.musicMix=1;
 this.ready=fetch('assets/audio/sfx/manifest.json').then(r=>r.json()).then(async manifest=>{this.manifest=manifest;await Promise.all(Object.entries(manifest.assets).map(async([key,list])=>{this.raw.set(key,await Promise.all(list.map(a=>fetch(a.src).then(r=>{if(!r.ok)throw new Error(a.src);return r.arrayBuffer();}))));}));this.loaded=true;document.body.dataset.sfx='loaded';}).catch(()=>{document.body.dataset.sfx='unavailable';});
 document.addEventListener('visibilitychange',()=>{if(!this.context)return;if(document.hidden){this.context.suspend().catch(()=>{});}else if(this.unlocked)this.unlock();});}
 async unlock(){this.unlocked=true;try{
 if(!this.context){const ctx=this.context=new AudioContext(),master=ctx.createGain(),limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-8;limiter.knee.value=6;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.14;master.connect(limiter).connect(ctx.destination);this.master=master;this.sfx=ctx.createGain();this.ui=ctx.createGain();this.musicGain=ctx.createGain();this.transitionGain=ctx.createGain();this.transitionGain.gain.value=this.musicMix;this.duck=ctx.createGain();this.sfx.connect(master);this.ui.connect(master);this.hold=ctx.createGain();this.musicGain.connect(this.transitionGain).connect(this.duck).connect(this.hold).connect(master);ctx.createMediaElementSource(this.music).connect(this.musicGain);this.music.volume=1;
 this.decoded=this.ready.then(async()=>{await Promise.all([...this.raw].map(async([key,list])=>{const out=await Promise.all(list.map(bytes=>ctx.decodeAudioData(bytes.slice(0))));this.buffers.set(key,out);}));document.body.dataset.sfx=this.buffers.size?'ready':'unavailable';});}
 await this.context.resume();this.update();
 }catch{document.body.dataset.sfx='unavailable';}}
 update(){if(!this.context)return;const p=this.getPrefs(),t=this.context.currentTime;this.master.gain.setTargetAtTime(gainFromSlider(p.volume),t,.025);this.musicGain.gain.setTargetAtTime(gainFromSlider(p.music),t,.03);this.sfx.gain.setTargetAtTime(gainFromSlider(p.sfx),t,.025);this.ui.gain.setTargetAtTime(gainFromSlider(p.sfx)*.3,t,.025);}
 setMusicMixGain(value,seconds=0){this.musicMix=Math.max(0,Math.min(1,Number(value)||0));if(!this.context||!this.transitionGain)return;const g=this.transitionGain.gain,t=this.context.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);if(seconds>0)g.linearRampToValueAtTime(this.musicMix,t+seconds);else g.setValueAtTime(this.musicMix,t);}
 /** 12-02: 긴 소리 하나(컷신 소리 · 정신 붕괴 곡)를 효과음 버스로 튼다. duck: 그동안 배경음악을 이 배율로(0.1 = 90% 줄임), 끝나면 되돌린다.
  *  효과음 묶음(manifest)과 따로, 처음 부를 때 받아서 풀어 둔다. 돌려주는 것: {stop, ended} */
 async playClip(src,{gain=1,duck=null}={}){if(!this.unlocked||!this.context)return null;try{
  this.clips??=new Map();let buf=this.clips.get(src);if(!buf){buf=fetch(src).then(r=>{if(!r.ok)throw new Error(src);return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b));this.clips.set(src,buf);}
  const buffer=await buf;if(this.context.state!=='running'||!this.getPrefs().volume)return null;
  const s=this.context.createBufferSource(),v=this.context.createGain(),now=this.context.currentTime;s.buffer=buffer;v.gain.value=Math.max(0,Math.min(1.2,gain));s.connect(v).connect(this.sfx);
  if(duck!=null){this.holds=(this.holds||0)+1;this.hold.gain.cancelScheduledValues(now);this.hold.gain.setTargetAtTime(Math.max(0,Math.min(1,duck)),now,.04);}
  let release=null;const ended=new Promise(r=>release=r);let done=false;
  const finish=()=>{if(done)return;done=true;try{s.disconnect();v.disconnect();}catch{}if(duck!=null){this.holds=Math.max(0,(this.holds||1)-1);if(!this.holds){const t=this.context.currentTime;this.hold.gain.cancelScheduledValues(t);this.hold.gain.setTargetAtTime(1,t,.3);}}release();};
  s.onended=finish;s.start();return {ended,stop:()=>{try{s.stop();}catch{}finish();}};
 }catch{return null;}}
 /** 미리 받아 풀어 두기(전투가 열릴 때 컷신 소리) */
 preloadClip(src){if(!this.context)return;this.clips??=new Map();if(!this.clips.has(src))this.clips.set(src,fetch(src).then(r=>{if(!r.ok)throw new Error(src);return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b)).catch(e=>{this.clips.delete(src);throw e;}));}
 async play(key,{gain=1,pan=0,rate=1,ui=false}={}){if(!this.unlocked)return;try{await this.decoded;if(!this.context||this.context.state!=='running'||!this.getPrefs().volume)return;const list=this.buffers.get(key);if(!list?.length)return;const now=this.context.currentTime,last=this.last.get(key)??-100;if(now-last<(key.startsWith('card_') ? .026 : .045))return;this.last.set(key,now);const n=this.counters.get(key)||0;this.counters.set(key,n+1);
 const src=this.context.createBufferSource(),v=this.context.createGain(),panner=this.context.createStereoPanner();src.buffer=list[n%list.length];src.playbackRate.value=rate*[1,.985,1.015][n%3];v.gain.value=Math.max(0,Math.min(1.2,gain));panner.pan.value=Math.max(-.35,Math.min(.35,pan));src.connect(v).connect(panner).connect(ui?this.ui:this.sfx);if(this.voices.length>=9)this.voices.shift().stop();this.voices.push(src);src.onended=()=>{this.voices=this.voices.filter(x=>x!==src);src.disconnect();v.disconnect();panner.disconnect();};src.start();document.body.dataset.lastSound=key;document.body.dataset.soundEvents=String((Number(document.body.dataset.soundEvents)||0)+1);
 if(!ui&&!key.startsWith('card_')){this.duck.gain.cancelScheduledValues(now);this.duck.gain.setTargetAtTime(.7,now,.01);this.duck.gain.setTargetAtTime(1,now+.12,.18);}
 }catch{document.body.dataset.sfx='unavailable';}}
}
