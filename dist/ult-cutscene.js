// v0.50 후속(12-02): 필살기 컷신 — 나모 님이 그린 GIF 컷신을 H.264 영상(50fps 격자, 길이 그대로)으로 바꿔 틀고,
// 끝나자마자 필살기 연출을 이어 간다. 지원 · 붕괴 · 결손 컷인은 예전 그림 컷인 그대로.
// 영상: dist/assets/cutscenes/<이름>.mp4(소리 없음) + <이름>.m4a(12-02 나모 님이 넣은 컷신 소리). 소리는 효과음 버스로 틀어 효과음 음량을 따른다.
export const CLIPS=Object.freeze({
 lohen:{src:'assets/cutscenes/lohen.mp4',ms:3980,audio:'assets/cutscenes/lohen.m4a'},
 durin:{src:'assets/cutscenes/durin.mp4',ms:1760,audio:'assets/cutscenes/durin.m4a'},
 illuga:{src:'assets/cutscenes/illuga.mp4',ms:1040,audio:'assets/cutscenes/illuga.m4a'},
 jahoda:{src:'assets/cutscenes/jahoda.mp4',ms:2220,audio:'assets/cutscenes/jahoda.m4a'},
 'kinich-crush':{src:'assets/cutscenes/kinich-crush.mp4',ms:1620,audio:'assets/cutscenes/kinich-crush.m4a'},
 'kinich-chase':{src:'assets/cutscenes/kinich-chase.mp4',ms:2180,audio:'assets/cutscenes/kinich-chase.m4a'},
 lyney:{src:'assets/cutscenes/lyney.mp4',ms:2880,audio:'assets/cutscenes/lyney.m4a'},
 'cyno-1':{src:'assets/cutscenes/cyno-1.mp4',ms:1620,audio:'assets/cutscenes/cyno-1.m4a'},
 'cyno-2':{src:'assets/cutscenes/cyno-2.mp4',ms:800,audio:'assets/cutscenes/cyno-2.m4a'},
 // v0.57(12-05): 시틀라리 · 감우 · 콜레이 — 받은 GIF(소리 없음)를 같은 방법으로. 소리(m4a)가 오면 audio 칸만 더한다.
 citlali:{src:'assets/cutscenes/citlali.mp4',ms:2880},
 ganyu:{src:'assets/cutscenes/ganyu.mp4',ms:1960},
 collei:{src:'assets/cutscenes/collei.mp4',ms:1820},
});
// 소리(m4a)를 아직 받지 않은 컷신 — 소리 없이 튼다. 받으면 CLIPS에 audio를 넣고 여기서 뺀다.
export const CUTSCENE_AUDIO_PENDING=Object.freeze(['citlali','ganyu','collei']);
/** 전투원별 컷신과 이어 붙이는 법.
 *  parts  틀 순서(영상 이름 또는 {black:ms} 암전)
 *  modes  키니치: 모드(crush 분쇄 · chase 추적)마다 다른 컷신
 *  after  컷신 뒤 이어 가는 곳 — skipDash: 달려드는 몸짓 없이 바로 그 자리에, skip: 필살기 이펙트의 앞부분을 이만큼(ms) 건너뜀
 *  spot   리니: 컷신을 필살기 처음이 아니라 스포트라이트 안에서 튼다(at: 스포트라이트 시작부터 ms, resume: 컷신 뒤 스포트라이트를 이어 가는 지점)
 *  「현재 버전 기준 n ms」(12-02 나모 님 지시)는 컷인 닫힘(시작 키 + 1900ms)에서 잰 것과 맞춘 값 — §10 표. */
export const CUTSCENES=Object.freeze({
 lohen:{parts:['lohen'],after:{skipDash:true,skip:100}},
 durin:{parts:['durin']},
 illuga:{parts:['illuga'],after:{skip:240}},
 jahoda:{parts:['jahoda']},
 kinich:{modes:{crush:['kinich-crush'],chase:['kinich-chase']}},
 lyney:{parts:['lyney'],spot:{at:300,resume:850}},
 cyno:{parts:['cyno-1',{black:300},'cyno-2']},
 citlali:{parts:['citlali']},
 ganyu:{parts:['ganyu']},
 collei:{parts:['collei']},
});
export function cutscenePlan(hero,mode){const c=CUTSCENES[hero];if(!c)return null;const parts=c.modes?c.modes[mode]:c.parts;return parts?.length?{hero,parts,after:c.after||{},spot:c.spot||null}:null;}
export function cutsceneMs(plan){return plan?plan.parts.reduce((t,p)=>t+(typeof p==='string'?CLIPS[p].ms:p.black||0),0):0;}

// 미리 받아 두기: 전투에 나온 전투원의 영상만, 한 번씩
const cache=new Map();
function clip(name){let v=cache.get(name);if(v)return v;v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.className='ult-cutscene-video';v.src=CLIPS[name].src;try{v.load();}catch{}cache.set(name,v);return v;}
export function warmCutscenes(heroes,preloadAudio){if(typeof document==='undefined')return;for(const h of heroes||[]){const c=CUTSCENES[h];if(!c)continue;for(const p of c.modes?Object.values(c.modes).flat():c.parts)if(typeof p==='string'){clip(p);if(CLIPS[p].audio)try{preloadAudio?.(CLIPS[p].audio);}catch{}}}}
const ready=(v,ms)=>v.readyState>=3?Promise.resolve(true):new Promise(r=>{const done=ok=>{clearTimeout(t);v.removeEventListener('canplaythrough',on);v.removeEventListener('canplay',on);r(ok);},on=()=>done(true),t=setTimeout(()=>done(v.readyState>=2),ms);v.addEventListener('canplaythrough',on);v.addEventListener('canplay',on);});

/** 컷신을 화면 전체에 튼다. 눌러서 넘길 수 있다. 영상을 못 틀면 false(부른 쪽이 예전 그림 컷인으로). */
// 컷신 소리 동안 배경음악은 이 배율로 낮춘다(끝나면 되돌림)
export const CUTSCENE_MUSIC_DUCK=.35;
export async function playCutscene(plan,{wait:waitMs=1500,sound=null}={}){
 if(!plan||typeof document==='undefined')return false;
 const vids=plan.parts.filter(p=>typeof p==='string').map(clip);
 const okAll=await Promise.all(vids.map(v=>ready(v,waitMs)));if(okAll.some(ok=>!ok))return false;
 const shade=document.createElement('div');shade.className='ult-cutscene';shade.dataset.hero=plan.hero;shade.setAttribute('role','presentation');document.body.append(shade);
 let skipped=false,cancel=()=>{},voice=null;shade.addEventListener('pointerdown',e=>{e.stopPropagation();skipped=true;cancel();});
 try{for(const p of plan.parts){if(skipped)break;
   if(typeof p!=='string'){shade.replaceChildren();await new Promise(r=>{const t=setTimeout(r,p.black);cancel=()=>{clearTimeout(t);r();};});continue;}
   const v=clip(p);v.currentTime=0;shade.replaceChildren(v);
   const played=await v.play().then(()=>true,()=>false);if(!played){if(p===plan.parts[0]){shade.remove();return false;}continue;}
   if(sound&&CLIPS[p].audio)Promise.resolve(sound(CLIPS[p].audio,{duck:CUTSCENE_MUSIC_DUCK})).then(h=>{voice=h;if(skipped)h?.stop();}).catch(()=>{});
   await new Promise(r=>{const end=()=>{clearTimeout(t);v.removeEventListener('ended',end);r();},t=setTimeout(end,CLIPS[p].ms+1200);v.addEventListener('ended',end);cancel=()=>{v.pause();voice?.stop();end();};});}
 }finally{shade.remove();for(const v of vids){try{v.pause();}catch{}}}
 return true;
}
