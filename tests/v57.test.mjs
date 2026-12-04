import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as KIT from '../dist/vfx-kit.js';
import {DEMO_NAMES,DEMO_S,DEMO_GROW,DEMO_NO_GROW,growOf,demoEffect} from '../dist/vfx-demo.js';
import {DEMO_PIVOT} from '../dist/vfx-pivots.js';
import {FX_MAX_PIXELS,FX_QUALITY,FX_FRAME_MS,fxResolution,qualityTick} from '../dist/battle-vfx.js';
import {UI_KEEP,fadeBelowHand} from '../dist/vfx-mask.js';
import * as CUT from '../dist/ult-cutscene.js';
const withDom=fn=>{const old=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext(){return mockCtx();}})};try{return fn();}finally{globalThis.document=old;}};
const src=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

// 변환 · 호출을 기록하는 2D 컨텍스트(그리기 코드를 노드에서 돌리기 위해)
function mockCtx(log=[]){const grad={addColorStop(){}};const canvas={width:1280,height:720};
 const ctx=new Proxy({canvas},{get(o,k){if(k in o)return o[k];if(k==='getTransform')return ()=>({a:1,b:0,c:0,d:1,e:0,f:0,inverse(){return this;},transformPoint:p=>p});
  if(/^create(Linear|Radial|Conic)Gradient$|createPattern/.test(k))return ()=>grad;if(k==='measureText')return ()=>({width:10});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(4)});
  return (...a)=>{log.push([k,...a]);};},set(o,k,v){o[k]=v;return true;}});return ctx;}

test('v0.57 §1 이펙트 크기: 데모의 1.25배(2.5배 지시 → 절반), 보호막은 그대로, 키우는 중심은 이펙트마다 잰 높이',()=>{
 assert.equal(DEMO_GROW,1.25,'12-05 나모 님: 2.5배에서 절반으로');
 for(const n of ['cShield','cBlock','cBreak','pAlbedo','pLynette'])assert.ok(DEMO_NO_GROW.includes(n)&&growOf(n)===1,n+' 보호막은 키우지 않는다');
 for(const n of DEMO_NAMES){assert.ok(Number.isFinite(DEMO_PIVOT[n]),n+' 중심 높이(tools/vfx-pivots.py)');assert.ok(DEMO_PIVOT[n]>=-62&&DEMO_PIVOT[n]<=70,n+' 머리~땅 사이');if(!DEMO_NO_GROW.includes(n))assert.equal(growOf(n),DEMO_GROW,n);}
 assert.ok(fs.existsSync(new URL('../tools/vfx-pivots.py',import.meta.url)));
 // 그릴 때: 원점을 (발 − GY(s0)) + 중심·(s0−S)로 옮기고 S = s0·배율로 그린다 → 중심 높이는 그대로, 둘레만 커진다. 그린 뒤 KIT.floor · ungrow는 비운다.
 const log=[],c=mockCtx(log),e=demoEffect('vBlade',null,{}),s=1,s0=s*DEMO_S,S=s0*DEMO_GROW,py=DEMO_PIVOT.vBlade;withDom(()=>e.draw(c,.3,s));
 const tr=log.find(x=>x[0]==='translate');assert.ok(Math.abs(tr[2]-(-KIT.GY(s0)+py*(s0-S)))<1e-9);assert.equal(KIT.KIT.floor,null);assert.equal(KIT.KIT.ungrow,null);
 // 일루가 · 감우 필살기 안의 보호막 돔만 원래 크기로(unGrow)
 const kit=src('vfx-kit.js');assert.equal((kit.match(/c\.save\(\);unGrow\(c\);/g)||[]).length,2,'iUlt · gUlt 보호막');
});

test('v0.57 §2 낙뢰는 화면 맨 위에서 실제 발밑으로, §3 시틀라리 별빛은 아군 폭 전체',()=>{
 const kit=src('vfx-kit.js'),fn=n=>String(KIT[n]);
 assert.match(fn('cBolt'),/top=TOP\(c,top0\)/);assert.match(fn('cBolt'),/FLOOR\(s\),s,cols/);assert.match(fn('boltGround'),/const y=FLOOR\(s\)/);
 assert.match(fn('pFlins'),/TOP\(c,-240\*s\)/);assert.match(fn('pFlins'),/y1=FLOOR\(s\)\+4\*s/);assert.match(fn('pKeqing'),/bolt\(c,0,y0,0,FLOOR\(s\)/);
 assert.match(fn('ctUlt'),/allySpan\(c\)/);assert.match(fn('ctUlt'),/yG=FLOOR\(s\)-8\*s/);
 for(const k of ['top','allies'])assert.equal(typeof KIT.KIT[k],'function','vfx-demo.js가 KIT.'+k+'를 준다');
 // 시험장 · 노드처럼 훅이 없거나 null이면 데모 값
 const old=KIT.KIT.top;KIT.KIT.top=null;try{assert.equal(KIT.TOP(mockCtx(),-150),-150);}finally{KIT.KIT.top=old;}
 assert.equal(KIT.FLOOR(2),KIT.GY(2));assert.equal(KIT.allySpan(mockCtx()),null);
 assert.match(kit,/c\.shadowBlur=Math\.min\(18\*s,24\)/,'번개 번짐 상한');
});

test('v0.57 §4 성능: 별도 캔버스는 그리는 범위만, 이펙트 캔버스 해상도 상한 · 자동 품질 · 60장 상한',()=>{
 const kit=src('vfx-kit.js');assert.doesNotMatch(kit,/drawImage\(_off,0,0\)/,'화면 전체를 옮기지 않는다');assert.equal((kit.match(/offBlit\(c\);/g)||[]).length,5);
 for(const f of ['lyneyBoom','groundCloud','fireGustPath','fireFront','fireWave'])assert.match(String(KIT[f]),/off\(c,[^)]/,f+'는 범위를 준다');
 const m={a:2,b:0,c:0,d:2,e:100,f:50},cv={width:1000,height:600};assert.deepEqual(KIT.offRect(m,cv,0,0,10,10),[98,48,24,24]);assert.deepEqual(KIT.offRect(m,cv),[0,0,1000,600]);assert.deepEqual(KIT.offRect(m,cv,-1e4,-1e4,1e4,1e4),[0,0,1000,600]);
 const save={...FX_QUALITY};try{
  FX_QUALITY.level=0;for(const [w,h,d] of [[1280,720,1],[1920,1080,1],[2560,1440,1.5],[3840,2160,2]]){const r=fxResolution(w,h,d);assert.ok(r<=1.25&&w*h*r*r<=FX_MAX_PIXELS*1.0001,w+'x'+h);}
  assert.equal(fxResolution(1280,720,1),1);
  Object.assign(FX_QUALITY,{level:0,ema:16,slow:0,fast:0});for(let i=0;i<40;i++)qualityTick(40);assert.ok(FX_QUALITY.level>=1,'느리면 내린다');
  const lv=FX_QUALITY.level;for(let i=0;i<300;i++)qualityTick(8);assert.ok(FX_QUALITY.level<lv,'빨라지면 올린다');
  Object.assign(FX_QUALITY,{level:0,ema:16,slow:0,fast:0});for(let i=0;i<400;i++)qualityTick(17);assert.equal(FX_QUALITY.level,0,'60Hz에서는 그대로');
  assert.equal(FX_QUALITY.steps.length-1,FX_QUALITY.noBloom,'가장 낮은 단계에서만 블룸을 끈다');
 }finally{Object.assign(FX_QUALITY,save);}
 assert.ok(FX_FRAME_MS>10&&FX_FRAME_MS<16.6,'60Hz는 매 프레임, 120Hz 이상은 건너뜀');
 const bv=src('battle-vfx.js');assert.match(bv,/if\(now-last<FX_FRAME_MS\*sp\)continue;/);assert.match(bv,/qualityTick\(\(now-last\)\/sp\)/,'가상 시계로 느리게 틀 때는 진짜 시간으로');
 assert.ok(UI_KEEP>0&&UI_KEEP<1&&typeof fadeBelowHand==='function');assert.match(bv,/if\(!L\.top\)\{fadeBelowHand\(c\);maskCards\(c\);\}/,'손패 줄 아래로 넘친 이펙트는 옅게');
});

test('v0.57 §5 시틀라리 · 감우 · 콜레이 필살기 컷신',()=>{
 assert.equal(CUT.CUTSCENE_LATER,undefined,'보류 표는 없앴다');
 for(const [h,ms] of [['citlali',2880],['ganyu',1960],['collei',1820]]){const p=CUT.cutscenePlan(h);assert.deepEqual(p.parts,[h]);assert.deepEqual(p.after,{},h+' 은 컷신 뒤 바로');assert.equal(CUT.CLIPS[h].ms,ms);assert.equal(CUT.cutsceneMs(p),ms);
  const b=fs.readFileSync(new URL('../dist/'+CUT.CLIPS[h].src,import.meta.url));assert.equal(b.subarray(4,8).toString(),'ftyp');assert.ok(b.length<5e6);assert.ok(CUT.CUTSCENE_AUDIO_PENDING.includes(h),h+' 소리는 아직(GIF만 받음)');}
 assert.match(src('ult-cutscene.js'),/if\(CLIPS\[p\]\.audio\)try\{preloadAudio/,'소리 없는 컷신은 미리 받지 않는다');
});
