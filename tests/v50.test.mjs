import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {HEROES} from '../dist/engine.js';
import {CAMERA_ANCHORS,CAMERA_FOCI,CAMERA_EASES,ZOOM_MIN,ZOOM_MAX,LOWRES_ZOOM_CAP,FRAME_MS,LOWRES_BACKGROUNDS,DEFAULT_TRACK,copyTrack,roundTrack,trackProblems,trackChangeLine,HERO_GAPS,anchorSchedule,resolveKeys,monotoneSlopes,prepareTrack,cameraTransform} from '../dist/ult-camera.js';
import {CAMERA_TRACKS,FX_TUNE,FX_KEYS,FX_AT,TUNABLES,TUNABLE_KINDS,tunable,getTunable,setTunable,cameraTrack,fxTune,fxKeyOf,fxDefaultAt,formatFeedback,parseFeedback,applyFeedback} from '../dist/layout-tuning.js';
import {BLOOM,FLARE,bloomStrength,flareLevel,flareColor,FRAG} from '../dist/post-fx.js';
import {bloomFactor} from '../dist/battle-vfx.js';
import {installTimeWarp} from '../dist/time-warp.js';
import {settingsMarkup} from '../dist/menu-ui.js';
import {VERSION} from '../dist/version.js';
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const VIEW={w:1280,h:720},PTS={caster:{x:300,y:430},target:{x:960,y:420},enemies:{x:1000,y:400},allies:{x:400,y:440},center:{x:640,y:360}};
const focusAt=k=>PTS[k.focus];
const info=(hero,o={})=>({hero,cutin:true,hits:['illuga','jahoda','kinich'].includes(hero)?0:1,...o});
/** 트랙을 1ms마다 풀어 본다 */
function sweep(track,S,cap=ZOOM_MAX){const p=prepareTrack(track,S,focusAt,cap),out=[];for(let t=p.first-50;t<=p.last+50;t+=1)out.push({t,...p.at(t)});return {p,out};}

test('v0.50 §1 기본 트랙 · 기준 순간 · 1프레임 밀기 · 넘치지 않는 곡선',()=>{
 assert.deepEqual(CAMERA_ANCHORS,['start','cutinIn','cutinOut','hit1','hitLast','end']);assert.deepEqual(CAMERA_FOCI,['caster','target','enemies','allies','center']);assert.deepEqual(CAMERA_EASES,['smooth','easeOut','easeIn','linear','hold']);
 assert.equal(ZOOM_MIN,1);assert.equal(ZOOM_MAX,1.6);assert.equal(LOWRES_ZOOM_CAP,1.15);
 assert.deepEqual(DEFAULT_TRACK.keys.map(k=>[k.at,k.ms,k.zoom,k.focus,k.ease]),[['start',0,1,'center','smooth'],['start',350,1.25,'caster','hold'],['cutinOut',0,1.25,'target','smooth'],['hit1',-80,1.25,'target','linear'],['hit1',0,1.32,'target','smooth'],['hit1',140,1.25,'target','smooth'],['hitLast',250,1.25,'target','smooth'],['hitLast',750,1,'center','smooth']]);
 assert.ok(DEFAULT_TRACK.curve);assert.ok(DEFAULT_TRACK.keys.every(k=>k.follow===false));
 for(const h of Object.keys(HEROES))assert.deepEqual(trackProblems(cameraTrack(h)),[],h+' 트랙은 범위 · 이름이 맞다(12-01부터 나모 님이 다듬은 값)');
 // 예정 시각: 컷인은 시작 키들이 지난 뒤(350ms), 타격이 없는 필살기는 컷인 닫힘+400
 const S=anchorSchedule(DEFAULT_TRACK,info('lohen'));assert.equal(S.cutinIn,350);assert.equal(S.hit1,S.cutinOut+HERO_GAPS.lohen);
 const I=anchorSchedule(DEFAULT_TRACK,info('illuga'));assert.equal(I.hit1,I.cutinOut+400);assert.equal(I.hitLast,I.hit1);
 // 같은 시각 · 순서가 뒤집힌 키는 목록 순서대로 앞 키보다 1프레임 뒤
 const r=resolveKeys({keys:[{at:'hit1',ms:0},{at:'hit1',ms:0},{at:'cutinOut',ms:0}]},S);assert.ok(Math.abs(r[1].t-r[0].t-FRAME_MS)<1e-9);assert.ok(Math.abs(r[2].t-r[1].t-FRAME_MS)<1e-9);
 // 단조 기울기: 양쪽 부호가 다르면 0, hold 구간 0
 assert.deepEqual(monotoneSlopes([0,1,2],[0,1,0],['smooth','smooth']),[0,0,0]);assert.equal(monotoneSlopes([0,1,2],[0,1,2],['hold','smooth'])[1],0);
 // 일곱 명 모두: 곡선 켬에서 키 값을 넘지 않는다(줌 · 초점 x · y), hold 구간은 값이 그대로, 끝나면 1 · 화면 중앙
 for(const h of Object.keys(HEROES)){const S=anchorSchedule(DEFAULT_TRACK,info(h)),{p,out}=sweep(DEFAULT_TRACK,S);
  for(let i=0;i<p.ts.length-1;i++){const seg=out.filter(o=>o.t>=p.ts[i]&&o.t<=p.ts[i+1]);if(!seg.length)continue;const lo=Math.min(p.lz[i],p.lz[i+1]),hi=Math.max(p.lz[i],p.lz[i+1]);
   for(const o of seg){const z=Math.log(o.zoom);assert.ok(z>=lo-1e-9&&z<=hi+1e-9,`${h} 구간 ${i}: 줌 ${o.zoom} 넘침`);assert.ok(o.x>=Math.min(p.xs[i],p.xs[i+1])-1e-6&&o.x<=Math.max(p.xs[i],p.xs[i+1])+1e-6,`${h} 구간 ${i}: 초점 x 넘침`);}
   if(p.eases[i]==='hold')assert.ok(seg.slice(0,-1).every(o=>Math.abs(o.zoom-Math.exp(p.lz[i]))<1e-9),`${h} hold`);}
  const end=out.at(-1),t=cameraTransform(end,VIEW);assert.equal(t.s,1);assert.equal(t.ax,0);assert.equal(t.ay,0);}
});

test('v0.50 §1 변환: 그림 밖이 보이지 않게 초점을 붙잡고, 줌 상한(1920px 미만 배경)을 지킨다',()=>{
 for(const z of [1,1.15,1.32,1.6])for(const [x,y] of [[0,0],[1280,720],[200,600],[640,360]]){const t=cameraTransform({zoom:z,x,y},VIEW);
  assert.ok(t.ax<=1e-9&&t.ay<=1e-9,'왼쪽 · 위가 비지 않음');assert.ok(t.s*VIEW.w+t.ax>=VIEW.w-1e-9&&t.s*VIEW.h+t.ay>=VIEW.h-1e-9,'오른쪽 · 아래가 비지 않음');}
 const t=cameraTransform({zoom:1.32,x:700,y:400},VIEW);assert.ok(Math.abs(t.s*700+t.ax-640)<1e-9&&Math.abs(t.s*400+t.ay-360)<1e-9,'대상이 화면 가운데');const e=cameraTransform({zoom:1.32,x:1200,y:420},VIEW);assert.ok(Math.abs(e.s*VIEW.w+e.ax-VIEW.w)<1e-9,'가장자리 대상은 붙잡힘');
 assert.deepEqual(Object.keys(LOWRES_BACKGROUNDS).sort(),['assets/backgrounds/stormterror.png','assets/prologue/battle-1.webp','assets/prologue/battle-2.webp']);assert.ok(Object.values(LOWRES_BACKGROUNDS).every(([w])=>w<1920));
 const S=anchorSchedule(DEFAULT_TRACK,info('lohen')),{out}=sweep(DEFAULT_TRACK,S,LOWRES_ZOOM_CAP);assert.ok(Math.max(...out.map(o=>o.zoom))<=LOWRES_ZOOM_CAP+1e-9);
 const ult=src('ult-camera.js'),css=src('feedback-v28.css');assert.match(ult,/transform=`translate\(\$\{t\.ax\}px,\$\{t\.ay\}px\) scale\(\$\{t\.s\}\)`/);assert.match(ult,/willChange='transform'[\s\S]*willChange=''/,'will-change는 도는 동안만');
 assert.match(css,/#game\.ult-cam::before\{[^}]*transform:translate\(var\(--cam-x,0px\),var\(--cam-y,0px\)\) scale\(var\(--cam-s,1\)\)/);
 assert.match(src('feedback.js'),/field\.style\.translate=/,'흔들림은 translate 속성(카메라 transform 위에 더해짐)');
});

test('v0.50 §1 연출 쪽: 필살기 · 키니치 모드 전환에만, 「카메라 연출」 · 짧은 연출 · 움직임 줄이기',()=>{
 const motion=src('motion.js'),app=src('app.js');
 assert.match(motion,/enabled:\(\)=>!!this\.cameraOn\?\.\(\)&&!this\.short\(\)/,'짧은 연출이면 끔');assert.match(app,/cameraOn:\(\)=>prefs\.camera!==false&&!matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/,'설정 · 움직임 줄이기');
 assert.match(motion,/cam\.mark\('end'\);await cam\.finish\(\)/);assert.match(motion,/this\.ultCam\.stop\(\)/,'끝나면 배율 1 · 이동 0');
 assert.match(app,/camera:true/,'기본 켬');
 const html=settingsMarkup({volume:1,music:1,sfx:1,glow:.85,camera:true},'visual');assert.ok(html.includes('카메라 연출'));assert.ok(html.includes('data-pref="camera"')||html.includes("'camera'")||html.includes('"camera"'));assert.ok(html.includes('빛 번짐(블룸)'));
});

test('v0.50 §2 블룸 · 빛무리: 계열별 세기, 키니치 제외, 두린 절반, 빛무리 최대 2',()=>{
 assert.deepEqual({...BLOOM},{abyss:.45,celestial:.25});assert.equal(bloomStrength(0,'abyss'),0,'발광 0%면 블룸 꺼짐');assert.equal(bloomStrength(.85,'abyss'),.45);assert.equal(bloomStrength(.85,'celestial'),.25);assert.ok(bloomStrength(1.02,'abyss')<=.45*1.2+1e-9);
 assert.equal(bloomFactor('pixelBolt'),0);assert.equal(bloomFactor('pixelBurst'),0);for(const n of ['celBurst','fireClaw','fireComet','fireRain','durinUlt','durinWing'])assert.equal(bloomFactor(n),.5,n);assert.equal(bloomFactor('spear'),1);
 assert.equal(FLARE.max,2);assert.equal(FLARE.rise,60);assert.equal(FLARE.fall,400);assert.equal(FLARE.radius,.35);assert.deepEqual([FLARE.abyss,FLARE.celestial],[.5,.25]);
 assert.equal(flareLevel(0),0);assert.equal(flareLevel(60),1);assert.ok(flareLevel(260)<1&&flareLevel(260)>0);assert.equal(flareLevel(460),0);
 const c=flareColor('#ff0000');assert.ok(Math.abs(c[0]-1)<1e-9&&Math.abs(c[1]-.5)<1e-9&&Math.abs(c[2]-.5)<1e-9,'전투원 색과 흰색 반반');
 assert.match(FRAG,/uniform vec4 uF0;uniform vec4 uF1;/);
 const vfx=src('battle-vfx.js');assert.match(vfx,/\/4|\*\.25/);assert.doesNotMatch(src('post-fx.js')+vfx,/backdrop-filter/);
});

test('v0.50 §3 등록부: camera.<전투원>.ult 한 값 · fx.<카드>.at/dx/dy, 범위 밖은 되묻기',()=>{
 assert.ok(TUNABLE_KINDS.track&&TUNABLE_KINDS.choice);const keys=[...TUNABLES.keys()];
 assert.deepEqual(keys.filter(k=>k.startsWith('camera.')).sort(),Object.keys(HEROES).map(h=>`camera.${h}.ult`).sort());
 const fxCount=Object.values(FX_KEYS).flat().length;assert.equal(keys.filter(k=>k.startsWith('fx.')).length,fxCount*3);for(const h of Object.keys(HEROES))assert.ok(FX_KEYS[h].includes(h+'_ult')&&FX_KEYS[h].includes(h+'_support'),h);
 assert.equal(tunable('fx.l_strike.at').kind,'choice');assert.deepEqual(tunable('fx.l_strike.at').fields[''].enum,FX_AT);assert.equal(fxDefaultAt('durin_ult'),'feet');assert.equal(fxDefaultAt('illuga_ult'),'body');
 assert.equal(fxKeyOf({hero:'lohen',ultimate:true}),'lohen_ult');assert.equal(fxKeyOf({hero:'lohen',partner:'varka'}),'lohen_support');assert.equal(fxKeyOf({card:'l_strike'}),'l_strike');
 // 왕복: 키 하나 더한 트랙과 이펙트 위치를 글로 내보내고 다시 반영하면 같은 값
 const orig=getTunable('camera.lohen.ult');setTunable('camera.lohen.ult',copyTrack(DEFAULT_TRACK));const t0=getTunable('camera.lohen.ult'),t1=copyTrack(t0);t1.keys.splice(5,0,{at:'hit1',ms:60,zoom:1.4,focus:'target',dx:0,dy:0,ease:'smooth',follow:false});
 const line=trackChangeLine(t0,t1);assert.equal(line,'키 8→9 (hit1+60 1.40 target 추가) · 곡선 켬');
 const text=formatFeedback({version:VERSION,date:'2026-12-01T12:00',changes:[{scene:'battle',key:'camera.lohen.ult',from:t0,to:t1},{scene:'battle',key:'fx.l_strike.dx',from:0,to:24},{scene:'battle',key:'fx.l_strike.at',from:'center',to:'feet'}]});
 assert.match(text,/camera\.lohen\.ult +키 8→9 \(hit1\+60 1\.40 target 추가\) · 곡선 켬/);assert.match(text,/fx\.l_strike\.at +center→feet/);
 const r=applyFeedback(parseFeedback(text));assert.deepEqual(r.applied,['camera.lohen.ult','fx.l_strike.dx','fx.l_strike.at']);assert.deepEqual(r.problems,{});
 assert.deepEqual(getTunable('camera.lohen.ult'),roundTrack(t1));assert.deepEqual(fxTune('l_strike'),{at:'feet',dx:24,dy:0});assert.deepEqual(CAMERA_TRACKS.lohen.keys.length,9);
 // 범위 밖 · 모르는 이름은 반영하지 않고 되묻는다
 const bad=copyTrack(t1);bad.keys[2].zoom=2;bad.keys[3].focus='boss';bad.keys[4].at='hit9';
 const probs=trackProblems(bad);assert.ok(probs.some(p=>/줌 2/.test(p))&&probs.some(p=>/boss/.test(p))&&probs.some(p=>/hit9/.test(p)));
 const rb=applyFeedback({changes:[{key:'camera.lohen.ult',to:bad},{key:'fx.l_strike.at',to:'head'},{key:'fx.l_strike.dy',to:999}]});assert.deepEqual(rb.applied,[]);assert.deepEqual(Object.keys(rb.problems).sort(),['camera.lohen.ult','fx.l_strike.at','fx.l_strike.dy']);
 assert.deepEqual(getTunable('camera.lohen.ult'),roundTrack(t1),'되물은 값은 그대로');
 setTunable('camera.lohen.ult',orig);setTunable('fx.l_strike.dx',0);setTunable('fx.l_strike.at',fxDefaultAt('l_strike'));assert.deepEqual(FX_TUNE,{},'기본값으로 돌아오면 표에서 지운다');
});

test('v0.50 §3 연출 타임라인: 편집 모드에서만, 시계 묶기(느리게 · 멈춤 · 한 프레임)',()=>{
 const le=src('layout-edit.js'),se=src('show-edit.js'),app=src('app.js');assert.match(le,/show:'연출'/);assert.match(le,/import \{createShowEditor\} from '\.\/show-edit\.js'/);
 assert.doesNotMatch(app,/time-warp|show-edit/,'본편은 불러오지 않는다');for(const w of ['화면 가려짐','필살기 재생','카드 연출 재생','트랙 가져오기','기본 트랙으로 되돌리기','카메라 적용','틀만 보기','이펙트는 재생 · 느리게로 확인'])assert.ok(se.includes(w),w);
 for(const k of ["' '","','","'.'","'Home'","'k'","'Delete'"])assert.ok(se.includes(k),k);
 const css=src('layout-edit.css'),block=css.slice(css.indexOf('v0.50 §3'));assert.ok(block.length>100);assert.doesNotMatch(block,/backdrop-filter|\d(vw|vh)\b/);
 // 가상 시계
 let rt=1000;const rafs=[],timers=[];const win={performance:{now:()=>rt},requestAnimationFrame:f=>{rafs.push(f);return rafs.length;},setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length;},clearTimeout:()=>{},Element:{prototype:{animate(){return {playbackRate:1};}}},document:{getAnimations:()=>[]}};
 const W=installTimeWarp(win);let fired=0;W.begin(.25);win.setTimeout(()=>fired++,100);rt+=200;rafs.splice(0).forEach(f=>f(rt));assert.equal(fired,0,'0.25배: 진짜 200ms = 가상 50ms');rt+=250;rafs.splice(0).forEach(f=>f(rt));assert.equal(fired,1);
 W.pause();const v=win.performance.now();rt+=1000;assert.equal(win.performance.now(),v,'멈춤');W.step(16);assert.equal(win.performance.now(),v+16,'한 프레임');W.end();assert.equal(win.performance.now(),rt);
});

test('v0.50 판 번호 · 손대지 않은 것',()=>{
 assert.match(VERSION,/^0\.(5\d|[6-9]\d)$/);const doc=fs.readFileSync(new URL('../docs/V050-CAMERA-BLOOM.md',import.meta.url),'utf8');for(const w of ['1920px 미만','stormterror','HERO_GAPS','왕복'])assert.ok(doc.includes(w),w);
 assert.match(fs.readFileSync(new URL('../CLAUDE.md',import.meta.url),'utf8'),/v0\.5\d/);
});

test('v0.50 후속: 타격(데미지 숫자 · 타격음 · 흔들림 · 빛무리 · 카메라 「타격」)은 이펙트가 적에게 닿는 순간',async()=>{
 const {IMPACT_MS,IMPACT_FALLBACK,impactMs}=await import('../dist/impact-times.js');const {FX_KEYS}=await import('../dist/layout-tuning.js');
 const all=new Set(Object.values(FX_KEYS).flat());for(const k of Object.keys(IMPACT_MS))assert.ok(all.has(k)||/^(enemy|echo):/.test(k),k+' 는 FX_KEYS에 있는 키(v0.56: 적 동작 enemy: · 추가타 echo: 칸은 따로)');
 for(const k of ['l_strike','l_pierce','lohen_ult','lohen_support','d_comet','durin_ult','i_strike','j_strike','k_shot','kinich_support','y_arrow','lyney_ult','c_thrust','cyno_ult'])assert.ok(IMPACT_MS[k]?.i?.length,k+' 잰 값 있음');
 for(const [k,e] of Object.entries(IMPACT_MS))for(const v of [...(e.i||[]),...(e.r||[])])assert.ok(Number.isInteger(v)&&v>=0&&v<2000,k);
 assert.equal(impactMs('lohen_ult'),IMPACT_MS.lohen_ult.i[0]);assert.equal(impactMs('d_comet',{index:1}),IMPACT_MS.d_comet.i[1]);assert.equal(impactMs('d_comet',{index:7}),IMPACT_MS.d_comet.i.at(-1),'모자라면 마지막 값');
 assert.equal(impactMs('k_shot',{index:2,repeat:true}),IMPACT_MS.k_shot.r[2]);assert.equal(impactMs('no_such'),IMPACT_FALLBACK);
 const motion=src('motion.js');assert.ok(motion.includes("else await wait(this.ms(Math.max(0,(e._echo?impactMs('echo:'+e._echo):impactMs(action.type==='ultimate'?owner+'_ult':action.type==='support'?owner+'_support':playedKey,{index,repeat}))-(action.type==='ultimate'&&index===0&&cut?.skip||0))));"),'착탄까지 기다림(컷신 뒤 이펙트 앞부분을 건너뛰면 그만큼 덜)');assert.doesNotMatch(motion,/else await wait\(this\.ms\(90\)\);/);
 // 데미지 숫자 · 카메라 접촉 · 빛무리는 그 기다림 뒤
 const i=motion.indexOf('impactMs(action.type'),j=motion.indexOf("cam.contact();if(action.type==='ultimate')this.flare",i),k=motion.indexOf('const damageText=this.float(enemy,e.amount)',i);assert.ok(i>0&&j>i&&k>j);
 assert.ok(fs.existsSync(new URL('../tools/impact-times.py',import.meta.url))&&fs.existsSync(new URL('../tools/impact-probe.js',import.meta.url)));
});

test('12-02 필살기 컷신: 영상으로 바꾸고, 끝나자마자 이어 간다',async()=>{
 const C=await import('../dist/ult-cutscene.js');const {HEROES}=await import('../dist/engine.js');
 for(const h of Object.keys(HEROES))assert.ok(C.CUTSCENES[h],h+' 컷신 있음 (v0.57: 시틀라리 · 감우 · 콜레이도)');
 for(const [n,c] of Object.entries(C.CLIPS)){const f=new URL('../dist/'+c.src,import.meta.url);assert.ok(fs.existsSync(f),n);const b=fs.readFileSync(f);assert.equal(b.subarray(4,8).toString(),'ftyp',n+' 는 mp4');assert.ok(b.length<5e6,n+' 5MB 미만');}
 assert.deepEqual(Object.fromEntries(Object.entries(C.CLIPS).map(([n,c])=>[n,c.ms])),{lohen:3980,durin:1760,illuga:1040,jahoda:2220,'kinich-crush':1620,'kinich-chase':2180,lyney:2880,'cyno-1':1620,'cyno-2':800,citlali:2880,ganyu:1960,collei:1820},'12-02 소리 넣은 영상의 길이 · v0.57 신규 셋');for(const [n,c] of Object.entries(C.CLIPS)){if(C.CUTSCENE_AUDIO_PENDING.includes(n)){assert.equal(c.audio,undefined,n+' 소리는 받으면 넣는다');continue;}assert.ok(fs.existsSync(new URL('../dist/'+c.audio,import.meta.url)),n+' 소리');}
 assert.deepEqual(C.cutscenePlan('kinich','crush').parts,['kinich-crush']);assert.deepEqual(C.cutscenePlan('kinich','chase').parts,['kinich-chase']);
 assert.deepEqual(C.cutscenePlan('cyno').parts,['cyno-1',{black:300},'cyno-2']);assert.equal(C.cutsceneMs(C.cutscenePlan('cyno')),1620+300+800);
 assert.deepEqual(C.cutscenePlan('lohen').after,{skipDash:true,skip:100});assert.deepEqual(C.cutscenePlan('illuga').after,{skip:240});assert.deepEqual(C.cutscenePlan('lyney').spot,{at:300,resume:850});
 for(const h of ['durin','jahoda','kinich','cyno'])assert.deepEqual(C.CUTSCENES[h].after||{},{},h+' 는 컷신 뒤 바로');
 const motion=src('motion.js');assert.match(motion,/const cs=!this\.short\(\)&&camCutin&&camHero\?cutscenePlan\(camHero,modeEv\?\.mode\):null/,'짧은 연출이면 예전 컷인');
 assert.ok(motion.includes("await playCutscene(cs,{sound:this.clip})){cut=cs.after;return;}await this.cutin(hero,'ultimate')"),'영상을 못 틀면 예전 그림 컷인');
 assert.match(motion,/cut\?\.skipDash\?1:165/);assert.match(motion,/skip:lyneyCut\.spot\.resume/);assert.match(motion,/cutinMs/);
 assert.match(src('battle-vfx.js'),/born:performance\.now\(\)\+\(\(step\.delay\|\|0\)-\(options\.skip\|\|0\)\)\/speed/,'이펙트 앞부분 건너뛰기');
 const srv=fs.readFileSync(new URL('../start.mjs',import.meta.url),'utf8');assert.match(srv,/'\.mp4':'video\/mp4'/);assert.match(srv,/206/,'범위 요청(Safari)');
 const css=src('feedback-v28.css');const blk=css.slice(css.indexOf('12-02 필살기 컷신'));assert.match(blk,/\.ult-cutscene\{position:fixed;inset:0/);assert.doesNotMatch(blk,/backdrop-filter|\d(vw|vh)\b/);
});

test('12-02 키니치 두 번째 모드 전환 멈춤: 컷인이 없으면(cutinIn = cutinOut) 카메라와 연출이 서로 기다리지 않는다',async()=>{
 const {UltCamera}=await import('../dist/ult-camera.js');const cam=new UltCamera({enabled:()=>true,track:()=>null});
 cam.run={S:{start:0,cutinIn:225,cutinOut:225,hit1:625,hitLast:625,end:925},marks:{start:0},virtual:new Set(['hit1','hitLast']),used:new Set(['start','cutinOut','hit1','hitLast']),tau:224,waiters:[]};
 const r=await Promise.race([cam.reach('cutinIn').then(()=>'go'),new Promise(res=>setTimeout(()=>res('stuck'),50))]);assert.equal(r,'go','카메라가 cutinOut 앞에서 멈춰 있으면 연출을 보낸다');
 cam.run.tau=100;const p=cam.reach('cutinIn');let done=false;p.then(()=>done=true);await new Promise(res=>setTimeout(res,10));assert.equal(done,false,'아직 그 앞이면 기다린다');cam.run.tau=224;cam._wake();await new Promise(res=>setTimeout(res,0));assert.equal(done,true);
 const m=src('motion.js');assert.match(m,/modeCut=!!modeEv&&!events\.some\(e=>e\.type==='card'\)&&\(modeEv\.first\|\|action\.type==='ultimate'\)/,'필살기로 바꿀 때마다 그 모드의 컷신');
});
