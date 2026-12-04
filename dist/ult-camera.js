// v0.50 §1 필살기 카메라 — 키프레임 트랙.
// 트랙 = 키(지정한 순간의 값) 몇 개의 목록. 키와 키 사이는 여기서 자동으로 잇는다. 프레임마다 값을 적지 않는다.
// 키의 시간은 절대 시간이 아니라 「기준 순간(at) + ms」다. 기준 순간은 연출이 실제로 그 순간에 닿을 때 정해진다.
// 전장(.battle-field)과 배경(#game::before), 이펙트 캔버스(battle-vfx.js)에 같은 값을 건다. 손패 · HUD · 화면 후처리 · 컷인에는 걸지 않는다.

export const CAMERA_ANCHORS=Object.freeze(['start','cutinIn','cutinOut','hit1','hitLast','end']);
export const ANCHOR_NAMES=Object.freeze({start:'시작',cutinIn:'컷인 뜸',cutinOut:'컷인 닫힘',hit1:'첫 타격',hitLast:'마지막 타격',end:'끝'});
export const CAMERA_FOCI=Object.freeze(['caster','target','enemies','allies','center']);
export const FOCUS_NAMES=Object.freeze({caster:'쓰는 전투원',target:'대상',enemies:'적 전체',allies:'아군 전체',center:'화면 중앙'});
export const CAMERA_EASES=Object.freeze(['smooth','easeOut','easeIn','linear','hold']);
export const EASE_NAMES=Object.freeze({smooth:'부드럽게',easeOut:'빠르게 출발',easeIn:'빠르게 도착',linear:'일정하게',hold:'그대로(컷)'});
export const ZOOM_MIN=1,ZOOM_MAX=1.6,LOWRES_ZOOM_CAP=1.15,FRAME_MS=1000/60;
// §1-7 가로 1920px 미만 배경(구현 기록에 목록). 이 배경의 전투에서는 줌 상한을 1.15로 누른다.
export const LOWRES_BACKGROUNDS=Object.freeze({'assets/backgrounds/stormterror.png':[640,360],'assets/prologue/battle-1.webp':[1600,907],'assets/prologue/battle-2.webp':[1600,907]});
/** §1-5 기본 트랙(일곱 명 공통 처음 값) */
export const DEFAULT_TRACK=Object.freeze({curve:true,keys:Object.freeze([
 {at:'start',ms:0,zoom:1,focus:'center',dx:0,dy:0,ease:'smooth',follow:false},
 {at:'start',ms:350,zoom:1.25,focus:'caster',dx:0,dy:0,ease:'hold',follow:false},
 {at:'cutinOut',ms:0,zoom:1.25,focus:'target',dx:0,dy:0,ease:'smooth',follow:false},
 {at:'hit1',ms:-80,zoom:1.25,focus:'target',dx:0,dy:0,ease:'linear',follow:false},
 {at:'hit1',ms:0,zoom:1.32,focus:'target',dx:0,dy:0,ease:'smooth',follow:false},
 {at:'hit1',ms:140,zoom:1.25,focus:'target',dx:0,dy:0,ease:'smooth',follow:false},
 {at:'hitLast',ms:250,zoom:1.25,focus:'target',dx:0,dy:0,ease:'smooth',follow:false},
 {at:'hitLast',ms:750,zoom:1,focus:'center',dx:0,dy:0,ease:'smooth',follow:false},
].map(Object.freeze))});
export const copyTrack=t=>({curve:t?.curve!==false,keys:(t?.keys||[]).map(k=>({...k}))});

// ── 값 맞추기 · 검사 (등록부 · apply-layout이 같이 쓴다) ─────────────────────
const num=(v,d)=>Number.isFinite(+v)?+(+v).toFixed(d):NaN;
/** 키 하나를 자릿수에 맞춘다. 범위 밖이면 그대로 두지 않고 범위 안으로(편집 모드에서 쓰는 쪽). */
export function roundKey(k){return {at:CAMERA_ANCHORS.includes(k?.at)?k.at:'start',ms:Math.round(+k?.ms||0),zoom:Math.min(ZOOM_MAX,Math.max(ZOOM_MIN,num(k?.zoom??1,2)||1)),focus:CAMERA_FOCI.includes(k?.focus)?k.focus:'center',dx:Math.round(+k?.dx||0),dy:Math.round(+k?.dy||0),ease:CAMERA_EASES.includes(k?.ease)?k.ease:'smooth',follow:!!k?.follow};}
export const roundTrack=t=>({curve:t?.curve!==false,keys:(Array.isArray(t?.keys)?t.keys:[]).map(roundKey)});
/** 받은 트랙을 반영하기 전에 본다(§3-3). 범위 밖 · 모르는 이름이면 문제 목록을 돌려준다(빈 목록이면 통과). */
export function trackProblems(t){const out=[];if(!t||typeof t!=='object'||!Array.isArray(t.keys))return ['키 목록(keys)이 없습니다'];if(t.keys.length<1)out.push('키가 하나도 없습니다');if(t.keys.length>40)out.push('키가 40개를 넘습니다');if('curve' in t&&typeof t.curve!=='boolean')out.push('curve는 true/false');
 t.keys.forEach((k,i)=>{const n=`키 ${i+1}`;if(!CAMERA_ANCHORS.includes(k?.at))out.push(`${n}: 기준 순간 「${k?.at}」를 모릅니다`);if(!Number.isFinite(k?.ms)||Math.abs(k.ms)>10000)out.push(`${n}: ms`);if(!Number.isFinite(k?.zoom)||k.zoom<ZOOM_MIN||k.zoom>ZOOM_MAX)out.push(`${n}: 줌 ${k?.zoom} (1.0~1.6)`);if(!CAMERA_FOCI.includes(k?.focus))out.push(`${n}: 초점 「${k?.focus}」를 모릅니다`);if(!Number.isFinite(k?.dx??0)||!Number.isFinite(k?.dy??0)||Math.abs(k?.dx??0)>1000||Math.abs(k?.dy??0)>1000)out.push(`${n}: dx · dy`);if(!CAMERA_EASES.includes(k?.ease??'smooth'))out.push(`${n}: 잇는 방식 「${k?.ease}」를 모릅니다`);});return out;}
export const keyLabel=k=>`${k.at}${k.ms>=0?'+':''}${k.ms} ${(+k.zoom).toFixed(2)} ${k.focus}${k.dx||k.dy?` (${k.dx},${k.dy})`:''}`;
/** 내보내기 한 줄(§3-3): 키 8→9 (hit1+60 1.40 target 추가) · 곡선 켬 */
export function trackChangeLine(from,to){const a=(from?.keys||[]).map(keyLabel),b=(to?.keys||[]).map(keyLabel),parts=[];const left=[...a];const added=[];for(const k of b){const i=left.indexOf(k);if(i>=0)left.splice(i,1);else added.push(k);}
 const ease=(to?.keys||[]).filter((k,i)=>from?.keys?.[i]&&keyLabel(from.keys[i])===keyLabel(k)&&from.keys[i].ease!==k.ease).length;
 let head=`키 ${a.length}→${b.length}`;const what=[...added.map(k=>k+' 추가'),...left.map(k=>k+' 삭제')];if(what.length)head+=` (${what.slice(0,4).join(' · ')}${what.length>4?` 외 ${what.length-4}`:''})`;parts.push(head);if(ease)parts.push(`잇는 방식 ${ease}곳`);parts.push(`곡선 ${to?.curve!==false?'켬':'끔'}${(from?.curve!==false)!==(to?.curve!==false)?'(바뀜)':''}`);return parts.join(' · ');}

// ── 기준 순간 ───────────────────────────────────────────────────────────────
// 기준 순간은 연출이 실제로 닿을 때 정해진다. 아직 닿지 않은 순간은 아래 「예정 시각」으로 잡아 두고,
// 연출 쪽이 그 시각에 맞춰 기다리게 한다(reach). 그래서 「타격 −80ms」 같은 키도 타격과 어긋나지 않는다.
// HERO_GAPS: 컷인이 닫힌 뒤 첫 타격까지(전투원마다 연출 길이가 다름, v0.50 측정값). spread: 마지막 타격 − 첫 타격.
export const HERO_GAPS=Object.freeze({lohen:594,durin:787,illuga:0,jahoda:0,kinich:0,lyney:262,cyno:637,citlali:1700,ganyu:926,collei:0}); // v0.57: 이펙트 1.25배 · 낙뢰를 화면 위에서로 바꾼 뒤 다시 잼(사이노는 낙뢰가 가장 밝아 그 착탄이 타격). 컷인 닫힘 → 이펙트가 닿는 순간(v0.50 후속: 타격 = 착탄). 이펙트를 바꾸면 다시 잰다. v0.56: 데모 이펙트로 바꾼 뒤 = 타격 전 몸짓(로엔 돌진 27 · 두린 122 · 리니 55 · 사이노 32 · 감우 빙령주 600) + impact-times.js의 <전투원>_ult 첫 값. v0.55: 시틀라리 = 필살기 이펙트(1500) 뒤 올로룬 화살, 감우 = 이펙트(1000) 뒤 서리꽃 폭발, 콜레이 = 피해 없음. // 일루가·야호다·키니치는 피해 타격이 없어 쓰지 않는다(컷인 닫힘+400).
export const CUTIN_MS=1900;
/** 예정 시각표. info = {hero, cutin:true/false, hits:타격 수, spread:ms, cutinMs} */
export function anchorSchedule(track,info={}){const keys=track?.keys||[];const lead=Math.max(0,Math.min(800,Math.max(0,...keys.filter(k=>k.at==='start').map(k=>+k.ms||0)))); // 컷인은 「시작」 키들이 다 지난 뒤에 뜬다(기본 350ms)
 const S={start:0,cutinIn:lead};S.cutinOut=S.cutinIn+(info.cutin===false?0:(info.cutinMs??CUTIN_MS));const hits=info.hits??1;
 S.hit1=S.cutinOut+(hits?(info.gap??HERO_GAPS[info.hero]??200):400);S.hitLast=S.hit1+(hits>1?(info.spread??0):0);S.end=S.hitLast+(info.endMs??300);return S;}
/** 키의 실제 시각. 목록 순서대로, 앞 키보다 1프레임 이상 뒤가 되게 민다(§1-3). */
export function resolveKeys(track,anchors){let prev=-Infinity;return (track?.keys||[]).map((k,i)=>{let t=(anchors[k.at]??0)+(+k.ms||0);if(t<prev+FRAME_MS&&i>0)t=prev+FRAME_MS;prev=t;return {...k,i,t};});}

// ── 잇기 ────────────────────────────────────────────────────────────────────
const EASE={smooth:u=>u*u*(3-2*u),easeOut:u=>1-(1-u)**3,easeIn:u=>u**3,linear:u=>u,hold:()=>0};
/** Fritsch–Carlson 단조 3차 보간의 기울기. 넘치지 않는다(키 값을 지나쳤다 돌아오지 않음).
 *  hold 구간은 기울기 0으로 보고(거기서 멈춘다), 처음 · 끝 키도 0(천천히 출발 · 도착). */
export function monotoneSlopes(ts,vs,eases){const n=ts.length,d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++){const h=ts[i+1]-ts[i];d.push(eases[i]==='hold'||h<=0?0:(vs[i+1]-vs[i])/h);}
 // 안쪽 키: 양쪽 기울기 부호가 다르거나 한쪽이 0이면 0(거기서 멈춤), 같으면 가중 조화 평균(Fritsch–Butland) — 이 값은 늘 α, β ≤ 3이라 넘치지 않는다.
 for(let i=1;i<n-1;i++){const a=d[i-1],b=d[i];if(a*b<=0)continue;const h0=ts[i]-ts[i-1],h1=ts[i+1]-ts[i],w1=2*h1+h0,w2=h1+2*h0;m[i]=(w1+w2)/(w1/a+w2/b);}
 return m;} // 처음 · 끝 키는 0(천천히 출발 · 천천히 도착)
function hermite(t0,t1,v0,v1,m0,m1,t){const h=t1-t0,u=(t-t0)/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*v0+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*v1+(u3-u2)*h*m1;}
/** 키(시각 t와 값 v)들에서 t의 값. curve면 곡선으로 잇기, 아니면 키마다 ease. hold · linear 구간은 늘 그 지정대로. */
export function sampleChannel(ts,vs,eases,t,curve,slopes){const n=ts.length;if(!n)return 0;if(t<=ts[0])return vs[0];if(t>=ts[n-1])return vs[n-1];let i=0;while(i<n-2&&t>=ts[i+1])i++;const e=eases[i]||'smooth',h=ts[i+1]-ts[i];if(h<=0)return vs[i+1];const u=(t-ts[i])/h;
 if(e==='hold')return vs[i];if(e==='linear')return vs[i]+(vs[i+1]-vs[i])*u;if(curve&&n>=3)return hermite(ts[i],ts[i+1],vs[i],vs[i+1],slopes[i],slopes[i+1],t);return vs[i]+(vs[i+1]-vs[i])*EASE[e](u);}
/** 트랙 한 장을 미리 풀어 둔다: 키 시각 · 초점 위치(게임 좌표) · 기울기. focusAt(key)는 키의 초점 기준점 {x,y}. */
export function prepareTrack(track,anchors,focusAt,cap=ZOOM_MAX){const keys=resolveKeys(track,anchors),curve=track?.curve!==false&&keys.length>=3,ts=keys.map(k=>k.t),eases=keys.map(k=>k.ease||'smooth');
 const pts=keys.map(k=>{const p=focusAt(k);return {x:p.x+(+k.dx||0),y:p.y+(+k.dy||0)};}),lz=keys.map(k=>Math.log(Math.min(cap,Math.max(ZOOM_MIN,+k.zoom||1)))),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
 const sl=curve?{z:monotoneSlopes(ts,lz,eases),x:monotoneSlopes(ts,xs,eases),y:monotoneSlopes(ts,ys,eases)}:{z:[],x:[],y:[]};
 return {keys,curve,ts,eases,lz,xs,ys,sl,first:ts[0]??0,last:ts[ts.length-1]??0,
  at(t){return {zoom:Math.exp(sampleChannel(ts,lz,eases,t,curve,sl.z)),x:sampleChannel(ts,xs,eases,t,curve,sl.x),y:sampleChannel(ts,ys,eases,t,curve,sl.y)};}};}
/** 줌 · 초점 → 변환. 보이는 창(W/s × H/s)이 그림 밖으로 나가지 않게 초점을 붙잡는다. p' = s·p + (ax, ay) (게임 좌표) */
export function cameraTransform(v,view){const W=view.w,H=view.h,s=Math.max(1,v.zoom),hw=W/(2*s),hh=H/(2*s);const fx=Math.min(W-hw,Math.max(hw,v.x)),fy=Math.min(H-hh,Math.max(hh,v.y));return {s,fx,fy,ax:W/2-s*fx,ay:H/2-s*fy};}
export const IDENTITY=Object.freeze({s:1,fx:0,fy:0,ax:0,ay:0});

// ── 지금 걸린 카메라 (이펙트 캔버스가 읽는다) ────────────────────────────────
export const CAM={s:1,ax:0,ay:0,active:false};
/** 화면 좌표 P → 카메라 이전 화면 좌표 / 그 반대. game = #game의 화면 사각형과 배율. */
export function gameBox(){const g=typeof document!=='undefined'&&document.querySelector('#game');if(!g)return {left:0,top:0,k:1};const r=g.getBoundingClientRect();return {left:r.left,top:r.top,k:r.width/(g.offsetWidth||1)};}
/** 화면에서의 변환: P' = s·P + B */
export function screenAffine(box=gameBox()){const s=CAM.active?CAM.s:1;return {s,bx:CAM.active?box.left*(1-s)+box.k*CAM.ax:0,by:CAM.active?box.top*(1-s)+box.k*CAM.ay:0};}
export function unproject(x,y,box){const a=screenAffine(box);return {x:(x-a.bx)/a.s,y:(y-a.by)/a.s};}

// ── 카메라 장치 ──────────────────────────────────────────────────────────────
const now=()=>performance.now();
const raf=f=>requestAnimationFrame(f);
/** 전장 · 배경에 카메라를 건다(값이 1 · 0이면 깨끗이 지운다). */
export function applyCameraDom(t){const game=document.querySelector('#game'),field=document.querySelector('.battle-field');const on=t&&(Math.abs(t.s-1)>1e-4||Math.abs(t.ax)>.01||Math.abs(t.ay)>.01);
 CAM.active=!!on;CAM.s=on?t.s:1;CAM.ax=on?t.ax:0;CAM.ay=on?t.ay:0;
 if(game){game.classList.toggle('ult-cam',!!on);if(on){game.style.setProperty('--cam-s',t.s);game.style.setProperty('--cam-x',t.ax+'px');game.style.setProperty('--cam-y',t.ay+'px');}else for(const p of ['--cam-s','--cam-x','--cam-y'])game.style.removeProperty(p);}
 if(field){if(on){const o=fieldOrigin(field,game);field.style.transformOrigin=`${-o.x}px ${-o.y}px`;field.style.transform=`translate(${t.ax}px,${t.ay}px) scale(${t.s})`;field.style.willChange='transform';}else{field.style.transform='';field.style.transformOrigin='';field.style.willChange='';}}}
// 전장의 #game 안 위치(게임 단위). 카메라가 걸리기 전에 잰 값을 기억한다.
let originCache=null;
function fieldOrigin(field,game){if(originCache?.field===field)return originCache;let x=0,y=0,n=field;while(n&&n!==game){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;}if(n!==game){const g=game.getBoundingClientRect(),k=g.width/(game.offsetWidth||1),r=field.getBoundingClientRect();x=(r.left-g.left)/k;y=(r.top-g.top)/k;}originCache={field,x,y};return originCache;}

/** 화면 요소의 기준점(게임 좌표, 카메라 이전). 아군은 몸통, 적은 그림 가운데. */
export function elementPoint(el,box=gameBox()){if(!el)return null;const r=el.getBoundingClientRect();const a=screenAffine(box);const cx=((r.left+r.width/2)-a.bx)/a.s,cy=((r.top+r.height*.5)-a.by)/a.s;return {x:(cx-box.left)/box.k,y:(cy-box.top)/box.k};}
const mean=ps=>{const q=ps.filter(Boolean);return q.length?{x:q.reduce((n,p)=>n+p.x,0)/q.length,y:q.reduce((n,p)=>n+p.y,0)/q.length}:null;};

export class UltCamera{
 /** enabled(): 「카메라 연출」 켬 · 짧은 연출 아님 · 움직임 줄이기 아님. track(hero) → 트랙. onFrame(state)는 편집 모드가 쓴다. */
 constructor({enabled=()=>true,track=()=>DEFAULT_TRACK,onFrame=null,onEvent=null}={}){this.enabled=enabled;this.track=track;this.onFrame=onFrame;this.onEvent=onEvent;this.run=null;this.frame=0;this._tick=this._tick.bind(this);this.manual=null;}
 /** 기준점 · 화면 크기 · 줌 상한을 잰다(카메라를 걸지 않는다). 편집 모드의 미리보기도 이것을 쓴다. */
 measure(refs){const game=document.querySelector('#game');if(!game)return null;const box=gameBox(),view={w:game.offsetWidth||1280,h:game.offsetHeight||720};
  const pt=el=>el?.isConnected?elementPoint(el,box):null,allies=mean((refs.allies||[]).map(pt)),enemies=mean((refs.enemies||[]).map(pt)),caster=pt(refs.caster)||allies||{x:view.w*.3,y:view.h*.55};
  const target=pt(refs.target)||(refs.hits?enemies:(refs.hero==='kinich'?caster:allies))||{x:view.w/2,y:view.h/2};
  const fixed={caster,target,enemies:enemies||target,allies:allies||caster,center:{x:view.w/2,y:view.h/2}},els={caster:refs.caster,target:refs.target||(refs.hits?null:refs.hero==='kinich'?refs.caster:null)};
  const bg=getComputedStyle(game).getPropertyValue('--scene-bg').match(/url\(['"]?([^'")]+)/)?.[1]||'',cap=Object.keys(LOWRES_BACKGROUNDS).some(k=>bg.endsWith(k))?LOWRES_ZOOM_CAP:ZOOM_MAX;
  const focusAt=k=>{if(k.follow&&els[k.focus]?.isConnected)return pt(els[k.focus])||fixed[k.focus];return fixed[k.focus]||fixed.center;};
  return {view,fixed,els,cap,bg,focusAt};}
 /** 예정 시각표(편집 모드 타임라인과 실제 연출이 같은 표를 쓴다) */
 schedule(track,refs){return anchorSchedule(track,{hero:refs.hero,cutin:refs.cutin!==false,cutinMs:refs.cutinMs,hits:refs.hits??1,spread:refs.spread??0});}
 /** 필살기 시작. refs = {hero, cutin, hits, spread, caster, target, enemies:[...], allies:[...]} (요소). 꺼져 있으면 null. */
 begin(refs){this.stop();if(!this.enabled()||typeof document==='undefined')return null;const field=document.querySelector('.battle-field'),game=document.querySelector('#game');if(!field||!game)return null;
  originCache=null;applyCameraDom(null);const m=this.measure(refs);
  const track=this.track(refs.hero)||DEFAULT_TRACK,S=this.schedule(track,refs),virtual=new Set(refs.hits?[]:['hit1','hitLast']);
  const run=this.run={hero:refs.hero,refs,track,S,marks:{start:0},virtual,view:m.view,fixed:m.fixed,els:m.els,cap:m.cap,bg:m.bg,tau:0,last:now(),started:now(),plan:null,focusAt:m.focusAt,waiters:[],contacts:0,hitTaus:[],hits:refs.hits??1,follow:track.keys.some(k=>k.follow),used:new Set(track.keys.map(k=>k.at)),finished:false,released:false,anchorsSeen:{start:0}};
  run.plan=prepareTrack(track,S,m.focusAt,m.cap);this.onEvent?.('begin',run);this._apply();if(!this.frame)this.frame=raf(this._tick);return this;}
 /** 편집 모드: 트랙을 고쳤을 때 도는 중인 카메라에 바로 반영(예정 시각표는 그대로). */
 refresh(){const r=this.run;if(!r)return;r.track=this.track(r.hero)||r.track;r.used=new Set(r.track.keys.map(k=>k.at));r.follow=r.track.keys.some(k=>k.follow);r.plan=prepareTrack(r.track,r.S,r.focusAt,r.cap);this._apply();}
 get active(){return !!this.run;}
 /** 다음 아직 닿지 않은 「사건」 기준 순간(예정 시각). 그 전에서 τ가 멈춰 기다린다. */
 _next(){const r=this.run;for(const a of CAMERA_ANCHORS){if(a in r.marks||r.virtual.has(a)||!r.used.has(a))continue;return a;}return null;}
 // 키가 쓰지 않는 기준 순간(기본 트랙의 「끝」 등)은 기다리지 않는다 — 돌아오는 줌이 연출이 끝날 때까지 멈춰 있지 않게.
 _tick(){this.frame=0;const r=this.run;if(!r)return;const t=now(),dt=Math.max(0,t-r.last);r.last=t;
  if(this.manual==null){const nx=this._next();let tau=r.tau+dt;if(nx)tau=Math.min(tau,Math.max(r.tau,r.S[nx]-1));r.tau=tau;for(const a of r.virtual)if(!(a in r.marks)&&r.tau>=r.S[a])r.marks[a]=r.S[a];}
  if(r.follow&&this.manual==null)r.plan=prepareTrack(r.track,r.S,r.focusAt,r.cap);
  this._apply();this._wake();
  if(r.finishing&&r.tau>=r.plan.last){this._release();return;}
  this.frame=raf(this._tick);}
 _apply(){const r=this.run;if(!r)return;const tau=this.manual??r.tau,v=r.plan.at(tau),t=cameraTransform(v,r.view);r.now={tau,...v,...t};if(!this.hold)applyCameraDom(t);this.onFrame?.(r.now,r);}
 _wake(){const r=this.run;if(!r)return;r.waiters=r.waiters.filter(w=>{if(r.tau>=w.at||this._held(w.at)){w.resolve();return false;}return true;});}
 // 카메라가 아직 닿지 않은 기준 순간 앞에서 멈춰 기다리는 중인데, 연출이 그보다 뒤를 기다리면 서로 기다리다 멈춘다(12-02 키니치 두 번째 모드 전환: 컷인이 없어 cutinIn = cutinOut).
 // 그럴 때는 연출을 먼저 보낸다 — 그 순간을 알리는 것은 연출 쪽이다.
 _held(at){const r=this.run,nx=this._next();return !!nx&&r.tau>=r.S[nx]-1&&at>=r.S[nx]-1;}
 /** 연출이 기준 순간 a에 닿기 lead ms 전까지 기다린다(카메라가 거기까지 오도록). 카메라가 없으면 바로. */
 reach(a,lead=0){const r=this.run;if(!r||a in r.marks)return Promise.resolve();const at=r.S[a]-lead;if(r.tau>=at||this._held(at))return Promise.resolve();return new Promise(resolve=>r.waiters.push({at,resolve}));}
 /** 기준 순간에 닿았다. 예정보다 이르면 τ를 그 시각으로 당기고, 늦으면(카메라가 멈춰 기다렸으면) 거기서 다시 간다. */
 mark(a){const r=this.run;if(!r||a in r.marks)return;
  // 일찍 닿은 순간이면 카메라 시간을 그 예정 시각까지 당긴다(타격과 맞추기). 「끝」과 피해 없는 타격(가상)은 당기지 않는다 — 카메라는 제 속도로 키를 다 지난다.
  if(r.tau<r.S[a]&&a!=='end'&&!r.virtual.has(a))r.tau=r.S[a];r.marks[a]=r.tau;r.anchorsSeen[a]=r.tau;
  // 앞의 기준 순간을 건너뛰었으면(컷인 없음 등) 같이 닿은 것으로
  for(const b of CAMERA_ANCHORS){if(b===a)break;if(!(b in r.marks))r.marks[b]=Math.min(r.tau,r.S[b]);}this.onEvent?.('mark',r,a);this._wake();}
 /** 타격 하나가 닿음. 첫 번째 → hit1, hits개째 → hitLast */
 contact(){const r=this.run;if(!r)return;r.contacts++;if(r.contacts===1)this.mark('hit1');if(r.contacts>=r.hits)this.mark('hitLast');r.hitTaus.push(r.tau);this.onEvent?.('contact',r,r.contacts);}
 /** 연출 끝: 마지막 키까지 간 뒤 배율 1 · 이동 0으로 돌아온다. */
 finish(){const r=this.run;if(!r)return Promise.resolve();for(const a of ['hit1','hitLast','end'])this.mark(a);r.finishing=true;return new Promise(resolve=>{r.onDone=resolve;if(r.tau>=r.plan.last){this._release();}else if(!this.frame)this.frame=raf(this._tick);});}
 _release(){const r=this.run;if(!r)return;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;r.released=true;this.onEvent?.('end',r);this.run=null;applyCameraDom(null);originCache=null;for(const w of r.waiters)w.resolve();r.onDone?.();}
 /** 연출이 끊기면(오류 · 화면 바뀜) 바로 원래대로. */
 stop(){if(this.run){const r=this.run;this.run=null;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;for(const w of r.waiters)w.resolve();r.onDone?.();this.onEvent?.('stop',r);}applyCameraDom(null);originCache=null;}
}
