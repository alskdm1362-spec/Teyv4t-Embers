// v0.49 §2-0: 나모 님이 배치 편집 모드(?qa=1&edit=1)로 끌어 고치는 값을 한곳에 모았다.
// 기존 파일(cast-art.js · app.js · motion.js)은 여기서 읽어 간다. 편집 모드와 내보내기는 아래 등록부(TUNABLES)만 본다.
// 받은 수정은 node tools/apply-layout.mjs <붙여 넣은 글 또는 json> 으로 같은 키에 그대로 반영한다(docs/V049-GLITCH-EDIT.md).
/* <layout-data> — tools/apply-layout.mjs가 이 블록을 다시 씁니다. 손으로 고쳐도 됩니다. */
// 전투 스프라이트: foot = 발 x(그림 너비 대비 0~1) · scale = 그림 배율(446px 캔버스 대비) · y = 세로 보정(게임 px, 아래가 +)
export const SPRITE_TUNE={
 lohen:{
  idle:{"foot":0.477,"scale":0.9843,"y":0},
  attack1:{"foot":0.494,"scale":1.9014,"y":0},
  attack2:{"foot":0.506,"scale":2.4709,"y":0},
  guard:{"foot":0.343,"scale":1.2511,"y":0},
  collapse:{"foot":0.497,"scale":0.6995,"y":0}},
 durin:{
  idle:{"foot":0.508,"scale":1.2332,"y":0},
  attack1:{"foot":0.513,"scale":1.5067,"y":0},
  attack2:{"foot":0.506,"scale":1.4798,"y":0},
  guard:{"foot":0.504,"scale":1.2511,"y":0},
  collapse:{"foot":0.478,"scale":1.1839,"y":0}},
 illuga:{
  idle:{"foot":0.457,"scale":1.296,"y":0},
  attack1:{"foot":0.501,"scale":1.2422,"y":0},
  buff:{"foot":0.487,"scale":1.2018,"y":0},
  guard:{"foot":0.509,"scale":1.1121,"y":0},
  collapse:{"foot":0.575,"scale":0.8252,"y":0}},
 jahoda:{
  idle:{"foot":0.446,"scale":1.3812,"y":0},
  attack1:{"foot":0.51,"scale":1.0359,"y":0},
  attack2:{"foot":0.515,"scale":1.1255,"y":0},
  buff:{"foot":0.507,"scale":0.9305,"y":0},
  draw:{"foot":0.501,"scale":0.9754,"y":0},
  guard:{"foot":0.362,"scale":1.1794,"y":0},
  collapse:{"foot":0.665,"scale":0.8565,"y":0}},
 kinich:{
  idle:{"foot":0.505,"scale":0.991,"y":0},
  attack1:{"foot":0.666,"scale":0.991,"y":0},
  attack2:{"foot":0.584,"scale":1.3363,"y":0},
  guard:{"foot":0.627,"scale":0.8745,"y":0},
  collapse:{"foot":0.729,"scale":1.0358,"y":0}},
 lyney:{
  idle:{"foot":0.664,"scale":1.3363,"y":0},
  attack1:{"foot":0.665,"scale":1.3094,"y":0},
  attack2:{"foot":0.726,"scale":1.2691,"y":0},
  buff:{"foot":0.632,"scale":1.4528,"y":0},
  draw:{"foot":0.663,"scale":1.3005,"y":0},
  guard:{"foot":0.733,"scale":1.3005,"y":0},
  collapse:{"foot":0.608,"scale":1.0673,"y":0}},
 cyno:{
  idle:{"foot":0.69,"scale":1.2646,"y":0},
  attack1:{"foot":0.566,"scale":1.713,"y":0},
  attack2:{"foot":0.561,"scale":1.8072,"y":0},
  guard:{"foot":0.735,"scale":1.3902,"y":0},
  collapse:{"foot":0.525,"scale":1.1077,"y":0}}
};
// 자리 좌우 보정(전투원 칸 너비 대비). 나모 님 지시(2026-11-28): 야호다 오른쪽, 리니 · 사이노 왼쪽.
export const SPRITE_NUDGE={"lohen":0,"durin":0,"illuga":0,"jahoda":0.07,"kinich":0,"lyney":-0.07,"cyno":-0.07};
// 결손 글리치 패치: [전투원][자세][부위] = {x,y,w,h,r}. x · y는 사각형 중심, 모두 "그려진 그림" 기준 %, r은 회전(도).
export const LOSS_BOXES={
 lohen:{
  idle:{eyes:{"x":52,"y":12.5,"w":9,"h":3,"r":0},leftArm:{"x":60,"y":26,"w":8,"h":12,"r":-20},rightArm:{"x":34.5,"y":40,"w":7,"h":24,"r":5},leftLeg:{"x":53,"y":74,"w":8,"h":40,"r":-3},rightLeg:{"x":40,"y":74,"w":8,"h":40,"r":5}},
  attack1:{eyes:{"x":80,"y":61.5,"w":5,"h":2,"r":10}},
  attack2:{eyes:{"x":68,"y":70,"w":4,"h":1.8,"r":0}},
  guard:{eyes:{"x":41,"y":45.5,"w":7,"h":2.5,"r":0},leftArm:{"x":48,"y":56,"w":6,"h":12,"r":-30},rightArm:{"x":23,"y":48.5,"w":16,"h":5,"r":5},leftLeg:{"x":47,"y":83,"w":8,"h":30,"r":-18},rightLeg:{"x":23,"y":82,"w":8,"h":32,"r":30}},
  collapse:{eyes:{"x":61.5,"y":38.5,"w":13,"h":4.5,"r":8},leftArm:{"x":65,"y":72,"w":8,"h":34,"r":-4},rightArm:{"x":38,"y":72,"w":9,"h":34,"r":3},leftLeg:{"x":62,"y":90,"w":18,"h":10,"r":0},rightLeg:{"x":32,"y":88,"w":16,"h":10,"r":0}}},
 durin:{
  idle:{eyes:{"x":51.5,"y":30.5,"w":7,"h":2.5,"r":0},leftArm:{"x":57.5,"y":42.5,"w":7,"h":10,"r":20},rightArm:{"x":47,"y":43,"w":9,"h":9,"r":-30},leftLeg:{"x":55,"y":68,"w":6,"h":22,"r":8},rightLeg:{"x":49,"y":77,"w":6,"h":36,"r":0}},
  attack1:{eyes:{"x":49.5,"y":43.5,"w":6,"h":2.2,"r":0}},
  attack2:{eyes:{"x":53.5,"y":47.5,"w":6,"h":2.2,"r":0}},
  guard:{eyes:{"x":54.5,"y":33,"w":7,"h":2.5,"r":0},leftArm:{"x":62,"y":40,"w":6,"h":10,"r":15},rightArm:{"x":41,"y":47,"w":14,"h":5,"r":-45},leftLeg:{"x":59,"y":72,"w":7,"h":18,"r":-15},rightLeg:{"x":50,"y":80,"w":6,"h":34,"r":0}},
  collapse:{eyes:{"x":64,"y":30.5,"w":7,"h":2.5,"r":0},leftArm:{"x":67.5,"y":51,"w":5,"h":24,"r":0},rightArm:{"x":51.5,"y":50,"w":6,"h":26,"r":3},leftLeg:{"x":62.5,"y":80,"w":7,"h":30,"r":-6},rightLeg:{"x":51,"y":80,"w":7,"h":30,"r":8}}},
 illuga:{
  idle:{eyes:{"x":52,"y":30.5,"w":8,"h":2.8,"r":0},leftArm:{"x":63,"y":48,"w":10,"h":9,"r":0},rightArm:{"x":39,"y":42,"w":10,"h":10,"r":0},leftLeg:{"x":54,"y":77,"w":8,"h":38,"r":-5},rightLeg:{"x":40,"y":77,"w":8,"h":38,"r":12}},
  attack1:{eyes:{"x":74.5,"y":53.5,"w":6,"h":2.2,"r":15}},
  buff:{eyes:{"x":62,"y":24.5,"w":8,"h":2.8,"r":0}},
  guard:{eyes:{"x":51.5,"y":24.5,"w":8,"h":2.8,"r":0},leftArm:{"x":64,"y":43,"w":10,"h":7,"r":-5},rightArm:{"x":37,"y":41,"w":12,"h":14,"r":0},leftLeg:{"x":61,"y":66,"w":12,"h":12,"r":30},rightLeg:{"x":49.5,"y":80,"w":7,"h":36,"r":0}},
  collapse:{eyes:{"x":76,"y":52,"w":9,"h":3.5,"r":15},leftArm:{"x":54,"y":85,"w":10,"h":10,"r":0},rightArm:{"x":80,"y":57,"w":7,"h":14,"r":-5},leftLeg:{"x":58,"y":93,"w":18,"h":8,"r":0},rightLeg:{"x":68,"y":82,"w":18,"h":10,"r":15}}},
 jahoda:{
  idle:{eyes:{"x":44.5,"y":42,"w":7,"h":2.5,"r":0},leftArm:{"x":53,"y":54,"w":8,"h":7,"r":0},rightArm:{"x":40,"y":56,"w":7,"h":16,"r":-8},leftLeg:{"x":50.5,"y":82,"w":7,"h":30,"r":-8},rightLeg:{"x":39,"y":80,"w":8,"h":30,"r":15}},
  attack1:{eyes:{"x":44,"y":23,"w":7,"h":2.5,"r":5}},
  attack2:{eyes:{"x":46,"y":33.5,"w":7,"h":2.5,"r":0}},
  buff:{eyes:{"x":46,"y":15.5,"w":8,"h":2.8,"r":0}},
  draw:{eyes:{"x":49.5,"y":17.5,"w":8,"h":2.8,"r":0}},
  guard:{eyes:{"x":39.5,"y":37.5,"w":7,"h":2.5,"r":0},leftArm:{"x":46,"y":54,"w":7,"h":8,"r":0},rightArm:{"x":41,"y":45,"w":16,"h":6,"r":8},leftLeg:{"x":48,"y":80,"w":8,"h":36,"r":-18},rightLeg:{"x":28,"y":80,"w":8,"h":36,"r":22}},
  collapse:{eyes:{"x":77,"y":19.5,"w":10,"h":3.5,"r":0},leftArm:{"x":87,"y":28,"w":7,"h":16,"r":-10},rightArm:{"x":65,"y":22,"w":9,"h":18,"r":10},leftLeg:{"x":78,"y":78,"w":9,"h":40,"r":-20},rightLeg:{"x":54,"y":77,"w":9,"h":40,"r":20}}},
 kinich:{
  idle:{eyes:{"x":55.5,"y":14,"w":8,"h":3,"r":0},leftArm:{"x":62,"y":38,"w":7,"h":16,"r":-25},rightArm:{"x":41,"y":35,"w":7,"h":26,"r":5},leftLeg:{"x":59,"y":78,"w":10,"h":36,"r":-8},rightLeg:{"x":39,"y":78,"w":10,"h":36,"r":8}},
  attack1:{eyes:{"x":71,"y":12,"w":8,"h":3,"r":0}},
  attack2:{eyes:{"x":56,"y":35.5,"w":5,"h":2.2,"r":0}},
  guard:{eyes:{"x":68,"y":18.5,"w":8,"h":3,"r":8},leftArm:{"x":69,"y":38,"w":9,"h":8,"r":0},rightArm:{"x":42,"y":32,"w":21,"h":6,"r":-45},leftLeg:{"x":77,"y":78,"w":11,"h":44,"r":-35},rightLeg:{"x":38,"y":78,"w":11,"h":38,"r":15}},
  collapse:{eyes:{"x":89.5,"y":37,"w":7,"h":3,"r":20},leftArm:{"x":81,"y":56,"w":5,"h":12,"r":0},rightArm:{"x":71.5,"y":50,"w":6,"h":22,"r":0},leftLeg:{"x":79,"y":74,"w":8,"h":20,"r":-5},rightLeg:{"x":70,"y":82,"w":9,"h":30,"r":0}}},
 lyney:{
  idle:{eyes:{"x":66.5,"y":32.5,"w":7,"h":2.5,"r":0},leftArm:{"x":76,"y":55,"w":5,"h":14,"r":0},rightArm:{"x":75,"y":41.5,"w":16,"h":6,"r":5},leftLeg:{"x":69.5,"y":79,"w":7,"h":36,"r":-5},rightLeg:{"x":60,"y":79,"w":7,"h":36,"r":3}},
  attack1:{eyes:{"x":68.5,"y":35,"w":6,"h":2.3,"r":0}},
  attack2:{eyes:{"x":60,"y":35,"w":7,"h":2.5,"r":0}},
  buff:{eyes:{"x":67,"y":38,"w":6.5,"h":2.3,"r":0}},
  draw:{eyes:{"x":61.5,"y":31.5,"w":7,"h":2.5,"r":0}},
  guard:{eyes:{"x":68.5,"y":36,"w":7,"h":2.5,"r":-8},leftArm:{"x":79,"y":42,"w":15,"h":5,"r":-8},rightArm:{"x":48,"y":38,"w":22,"h":6,"r":22},leftLeg:{"x":67,"y":80,"w":8,"h":38,"r":-18},rightLeg:{"x":60,"y":76,"w":8,"h":28,"r":25}},
  collapse:{eyes:{"x":80.5,"y":26.5,"w":8,"h":3,"r":10},leftArm:{"x":81,"y":50,"w":6,"h":22,"r":0},rightArm:{"x":70,"y":43,"w":9,"h":18,"r":-25},leftLeg:{"x":72,"y":79,"w":8,"h":36,"r":-6},rightLeg:{"x":60,"y":79,"w":8,"h":36,"r":0}}},
 cyno:{
  idle:{eyes:{"x":73,"y":33,"w":7,"h":2.5,"r":0},leftArm:{"x":79,"y":54,"w":6,"h":22,"r":-18},rightArm:{"x":59.5,"y":51,"w":6,"h":22,"r":15},leftLeg:{"x":77.5,"y":84,"w":7,"h":26,"r":-8},rightLeg:{"x":59.5,"y":85,"w":7,"h":26,"r":18}},
  attack1:{eyes:{"x":74.5,"y":51.5,"w":5,"h":2,"r":10}},
  attack2:{eyes:{"x":81.5,"y":54.5,"w":5,"h":2,"r":5}},
  guard:{eyes:{"x":73,"y":41.5,"w":7,"h":2.5,"r":0},leftArm:{"x":80,"y":57,"w":6,"h":16,"r":-30},rightArm:{"x":58,"y":56,"w":6,"h":14,"r":35},leftLeg:{"x":76,"y":82,"w":7,"h":14,"r":10},rightLeg:{"x":68,"y":85,"w":7,"h":24,"r":-5}},
  collapse:{eyes:{"x":44.5,"y":56,"w":8,"h":3,"r":10},leftArm:{"x":47.5,"y":59,"w":6,"h":12,"r":0},rightArm:{"x":26.5,"y":70,"w":6,"h":28,"r":0},leftLeg:{"x":47,"y":84,"w":18,"h":10,"r":15},rightLeg:{"x":28,"y":84,"w":16,"h":10,"r":0}}}
};
// 컷인 그림: [전투원][컷인 종류] = {x,y,zoom}. x · y는 그림 상자 대비 %, 없으면 CSS 기본 위치(0 · 0 · 1).
export const CUTIN_ART={
 lohen:{},
 durin:{},
 illuga:{},
 jahoda:{},
 kinich:{},
 lyney:{},
 cyno:{}
};
/* </layout-data> */

export const LOSS_PARTS=Object.freeze(['eyes','leftArm','rightArm','leftLeg','rightLeg']);
export const CUTIN_KINDS=Object.freeze({ultimate:'필살기',support:'지원','breakdown-1':'붕괴 1단계','breakdown-2':'붕괴 2단계','injury-eye':'결손 · 눈','injury-arm':'결손 · 팔','injury-leg':'결손 · 다리'});
const CUTIN_DEFAULT=Object.freeze({x:0,y:0,zoom:1});
/** 전투 그림 한 장의 발 위치 · 배율 · 세로 보정. 그 자세 값이 없으면 대기 자세 값을 쓴다. */
export function spriteTune(id,pose='idle'){const t=SPRITE_TUNE[id];if(!t)return {foot:.5,scale:1,y:0};const p=t[pose]||t.idle;return {foot:t[pose]?.foot??t.idle?.foot??.5,scale:p.scale,y:p.y||0};}
export const lossBox=(id,pose,part)=>LOSS_BOXES[id]?.[pose]?.[part]||null;
/** app.js의 컷인 종류(ultimate · support · breakdown · injury-eyes · injury-leftArm …)를 표의 열 이름으로. */
export const cutinKind=(kind,stage)=>kind==='breakdown'?'breakdown-'+(stage===2?2:1):kind==='injury-eyes'?'injury-eye':kind.startsWith('injury-')?(/Arm$/.test(kind)?'injury-arm':'injury-leg'):kind;
export const cutinTune=(id,kind)=>({...CUTIN_DEFAULT,...(CUTIN_ART[id]?.[kind]||{})});
/** .cutin-art에 거는 CSS 변수. 기본값(0 · 0 · 1)이면 아무것도 걸지 않아 CSS 기본 위치 그대로다. */
export function cutinVars(id,kind){const t=cutinTune(id,kind);return t.x||t.y||t.zoom!==1?`--cutin-x:${t.x};--cutin-y:${t.y};--cutin-zoom:${t.zoom}`:'';}

// ── 등록부 ──────────────────────────────────────────────────────────────
// 값마다: 고정 키 · 종류 · 단위 · 칸(자릿수 · 방향키 한 번의 크기) · 어디에 적용되는지. 종류는 나중에 fx · ui를 더할 수 있게 열어 둔다.
export const TUNABLE_KINDS={point:'점',box:'상자',size:'크기',frame:'그림틀'};
const F=(digits,step,extra={})=>({digits,step,...extra});
function buildRegistry(){
 const out=new Map(),add=d=>out.set(d.key,Object.freeze(d));
 for(const [id,poses] of Object.entries(SPRITE_TUNE)){
  add({key:`sprite.${id}.nudge`,group:'sprite',kind:'point',hero:id,part:'nudge',unit:'전투원 칸 너비 대비',fields:{'':F(3,.01)},applies:'.fighter의 --nudge',get:()=>SPRITE_NUDGE[id]||0,set:v=>{SPRITE_NUDGE[id]=v;}});
  for(const pose of Object.keys(poses)){
   const at=()=>SPRITE_TUNE[id][pose];
   add({key:`sprite.${id}.${pose}.foot`,group:'sprite',kind:'point',hero:id,pose,part:'foot',unit:'그림 너비 대비 0~1',fields:{'':F(3,.001)},applies:'.fighter .sprite의 --foot-x',get:()=>at().foot,set:v=>{at().foot=v;}});
   add({key:`sprite.${id}.${pose}.y`,group:'sprite',kind:'point',hero:id,pose,part:'y',unit:'게임 px (아래가 +)',fields:{'':F(1,1)},applies:'.fighter .sprite의 --sprite-y',get:()=>at().y||0,set:v=>{at().y=v;}});
   add({key:`sprite.${id}.${pose}.scale`,group:'sprite',kind:'size',hero:id,pose,part:'scale',unit:'배 (446px 캔버스 = 1)',fields:{'':F(4,.01)},applies:'.fighter .sprite의 --sprite-scale',get:()=>at().scale,set:v=>{at().scale=v;}});
  }
 }
 for(const [id,poses] of Object.entries(LOSS_BOXES))for(const [pose,parts] of Object.entries(poses))for(const part of Object.keys(parts))
  add({key:`loss.${id}.${pose}.${part}`,group:'loss',kind:'box',hero:id,pose,part,unit:'그려진 그림 대비 % · 회전은 도',fields:{x:F(1,1,{fixed:true}),y:F(1,1,{fixed:true}),w:F(1,1,{fixed:true}),h:F(1,1,{fixed:true}),r:F(1,1)},applies:'.loss-patch의 --x --y --w --h --r',
   get:()=>{const b=LOSS_BOXES[id][pose][part];return {x:b.x,y:b.y,w:b.w,h:b.h,r:b.r||0};},set:v=>{LOSS_BOXES[id][pose][part]={x:v.x,y:v.y,w:v.w,h:v.h,r:v.r||0};}});
 for(const id of Object.keys(SPRITE_TUNE))for(const kind of Object.keys(CUTIN_KINDS))
  add({key:`cutin.${id}.${kind}`,group:'cutin',kind:'frame',hero:id,part:kind,unit:'그림 상자 대비 % · 확대는 배',fields:{x:F(1,1,{suffix:'%'}),y:F(1,1,{suffix:'%'}),zoom:F(2,.01,{fixed:true})},applies:'.cutin-art의 --cutin-x --cutin-y --cutin-zoom',
   get:()=>cutinTune(id,kind),set:v=>{CUTIN_ART[id]??={};if(!v.x&&!v.y&&v.zoom===1)delete CUTIN_ART[id][kind];else CUTIN_ART[id][kind]={x:v.x,y:v.y,zoom:v.zoom};}});
 return out;
}
export const TUNABLES=buildRegistry();
export const tunable=key=>TUNABLES.get(key)||null;
export const isSingle=d=>Object.prototype.hasOwnProperty.call(d.fields,'');
const round=(v,f)=>+(+v||0).toFixed(f.digits);
/** 등록부의 자릿수로 맞춘 값. 숫자 하나짜리는 숫자, 나머지는 칸 이름이 든 객체. */
export function roundTunable(d,value){return isSingle(d)?round(value,d.fields['']):Object.fromEntries(Object.entries(d.fields).map(([k,f])=>[k,round(value?.[k],f)]));}
/** 저장된 값 그대로(자릿수가 더 많아도) 돌려준다. */
export function getTunable(key){const d=TUNABLES.get(key);return d?d.get():undefined;}
export function setTunable(key,value){const d=TUNABLES.get(key);if(!d)return false;d.set(roundTunable(d,value));return true;}
export const sameTunable=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

// ── 내보내기 · 받기 (편집 모드와 tools/apply-layout.mjs가 같이 쓴다) ──────────
const show=(v,f)=>(f.fixed?(+v).toFixed(f.digits):String(+(+v).toFixed(f.digits)));
/** 한 줄 요약: 바뀐 칸만. 예) x 41.2→43.0  y 22.5→21.8  r 0→-4 */
export function changeLine(d,from,to){if(isSingle(d)){const f=d.fields[''];return `${(+from).toFixed(f.digits)}→${(+to).toFixed(f.digits)}`;}
 return Object.entries(d.fields).filter(([k])=>from[k]!==to[k]).map(([k,f])=>`${k} ${show(from[k],f)}→${show(to[k],f)}${f.suffix||''}`).join('  ');}
/** changes: [{scene,key,from,to,note}] → 사람이 읽는 줄 + 기계가 읽는 JSON */
export function formatFeedback({version,date,resolution='1280×720',changes}){
 const scenes=[...new Set(changes.map(c=>c.scene||''))],width=Math.max(0,...changes.map(c=>c.key.length)),lines=[`[잔불 배치 수정] 개발판 ${version} · ${date.replace('T',' ')} · 기준 해상도 ${resolution}`];
 for(const s of scenes){lines.push('장면 '+(s||'(없음)'));for(const c of changes.filter(x=>(x.scene||'')===s)){const d=TUNABLES.get(c.key);lines.push(`- ${c.key.padEnd(width)}  ${d?changeLine(d,c.from,c.to):JSON.stringify(c.to)}${c.note?'  · '+c.note:''}`);}}
 return lines.join('\n')+'\n```json\n'+JSON.stringify({version,date,changes})+'\n```\n';
}
/** 붙여 넣은 글(또는 json 파일 내용)에서 JSON을 꺼낸다. */
export function parseFeedback(text){const s=String(text),block=s.match(/```json\s*([\s\S]*?)```/),raw=block?block[1]:s.slice(s.indexOf('{'),s.lastIndexOf('}')+1),data=JSON.parse(raw);if(!Array.isArray(data.changes))throw new Error('changes 목록이 없습니다.');return data;}
/** 같은 키에 그대로 반영한다. 등록부에 없는 키는 반영하지 않고 돌려준다. base가 다르면(그 사이 값이 바뀜) 알려만 준다. */
export function applyFeedback(data){const applied=[],unknown=[],moved=[];
 for(const c of data.changes){const d=TUNABLES.get(c.key);if(!d||c.to==null||(!isSingle(d)&&Object.keys(d.fields).some(k=>typeof c.to?.[k]!=='number'))||(isSingle(d)&&typeof c.to!=='number')){unknown.push(c.key);continue;}
  const now=roundTunable(d,d.get());if(c.from!=null&&!sameTunable(roundTunable(d,c.from),now))moved.push({key:c.key,expected:c.from,found:now});d.set(roundTunable(d,c.to));applied.push(c.key);}
 return {applied,unknown,moved};}
