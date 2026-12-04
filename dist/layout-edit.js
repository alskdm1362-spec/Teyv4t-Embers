// v0.49 §2 배치 편집 모드 — ?qa=1&edit=1 일 때만 app.js가 불러온다. QA 전용이며 플레이어 메뉴에는 나오지 않는다.
// 나모 님이 스프라이트 · 결손 표현(눈 패치 · 팔다리 마스크와 절단면 띠) · 컷인 그림을 끌어 옮기고, 결과를 「복사」(글) · 「파일로 저장」(JSON)으로 보낸다.
// 값은 dist/layout-tuning.js의 등록부(TUNABLES)만 읽고 쓴다. 저장 파일(진행 상태)은 건드리지 않는다 — 결손 강제 켜기 · 자세 고정은 화면 표시만.
import {VERSION} from './version.js';
import {HEROES,PART_NAMES} from './engine.js';
import {QA_SCENARIOS,qaFixture} from './qa-fixtures.js';
import {SPRITE_TUNE,LOSS_PARTS,CUTIN_KINDS,TUNABLES,tunable,isSingle,isLimb,roundTunable,getTunable,setTunable,sameTunable,changeLine,changedFields,formatFeedback,cutinTune} from './layout-tuning.js';
import {setLossPose,syncLossGlitch} from './loss-glitch.js';
import {createShowEditor} from './show-edit.js';

const STORE='teyvat-embers-qa-layout-edit',FIRST=['eyesLoss','eyesSerious','injury','collapse','battle'];
const POSE_NAMES={idle:'대기',attack1:'공격 1',attack2:'공격 2',buff:'보조',draw:'드로우',guard:'방어',collapse:'붕괴'};
const MODES={sprite:'스프라이트',loss:'결손 표현',cutin:'컷인 그림',show:'연출'}; // v0.50: 「연출」 = 필살기 카메라 · 이펙트 위치(show-edit.js)
// 2판 §2-2 팔다리 결손 전용 칸: 슬라이더 + 숫자
const LIMB_FIELDS={alpha:'투명도',feather:'가장자리 흐림',band:'띠 두께',gap:'간격',frags:'파편 개수'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=v=>typeof v==='object'&&v?{...v}:v;
const $=(s,r=document)=>r.querySelector(s);

export function startLayoutEdit(app){
 // 원래 값(파일에 적힌 값). 등록부 자릿수로 맞춰 둔다 — 내보낼 때 from으로 쓴다.
 const orig=new Map([...TUNABLES].map(([key,d])=>[key,roundTunable(d,d.get())]));
 // 임시값 자세: 팔다리 좌표가 없어 idle 값을 빌려 쓰던 칸(시작할 때 기준). 고치면 그 자세의 값이 되고, 내보낼 때 to를 통째로 적는다.
 const origTemp=new Set([...TUNABLES].filter(([,d])=>d.temp?.()).map(([key])=>key));
 const restoreOrig=key=>{setTunable(key,orig.get(key));if(origTemp.has(key))tunable(key).unset?.();};
 const ui={mode:'loss',scene:FIRST[0],hero:null,pose:{},part:'eyes',cutinKind:'injury-eye',forced:{},motion:false,side:'right',folded:false,before:false,cutinOpen:false,noMask:false,zoom:1,pan:{x:0,y:0}};
 let changes={};                 // key -> {to,scene,note}
 let undo=[],redo=[];            // [{key,from,to}]
 let drag=null,slide=null;

 // ── 저장 · 불러오기 (QA 저장소) ───────────────────────────────────────
 function persist(){try{localStorage.setItem(STORE,JSON.stringify({changes,ui:{mode:ui.mode,scene:ui.scene,side:ui.side}}));}catch{}}
 function restore(){try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(!saved)return;Object.assign(ui,saved.ui||{});
   for(const [key,c] of Object.entries(saved.changes||{})){const d=tunable(key);if(!d||sameTunable(roundTunable(d,c.to),orig.get(key)))continue;changes[key]=c;setTunable(key,c.to);}}catch{}}
 const current=key=>roundTunable(tunable(key),getTunable(key));
 function record(key){const now=current(key);if(sameTunable(now,orig.get(key))){if(origTemp.has(key))tunable(key).unset?.();const note=changes[key]?.note;delete changes[key];if(note)changes[key]={to:now,scene:ui.scene,note,same:true};}
  else changes[key]={to:now,scene:changes[key]?.scene||ui.scene,note:changes[key]?.note||''};persist();}
 /** 값 하나를 바꾼다. push=false면 되돌리기 기록을 남기지 않는다(끌기 도중). */
 function put(key,value,push=true){const d=tunable(key);if(!d||ui.before)return;const from=current(key),to=roundTunable(d,value);if(sameTunable(from,to))return;setTunable(key,to);if(push){undo.push({key,from,to});redo=[];}record(key);}
 const realChanges=()=>Object.entries(changes).filter(([,c])=>!c.same);
 /** 끌기처럼 put(…,false)로 여러 번 바꾼 뒤 한 번에 되돌리기 기록을 남긴다. */
 function commit(key,from,to){if(sameTunable(from,to))return;undo.push({key,from,to});redo=[];record(key);}
 // v0.50 §3 연출 타임라인
 const show=createShowEditor({app,ui,put,current,orig,commit,toast:(...a)=>toast(...a),redraw:()=>redraw(),panel:()=>panel(),syncFields:()=>{for(const input of root.querySelectorAll('[data-sh="key"],[data-sh="fx-d"]'))if(document.activeElement!==input){const f=input.dataset.f;if(input.dataset.sh==='fx-d')input.value=current(`fx.${show.st.fxKey}.${f}`);else{const k=current(`camera.${ui.hero}.ult`)?.keys?.[show.st.sel];if(k&&input.type!=='checkbox'&&k[f]!=null)input.value=f==='zoom'?(+k[f]).toFixed(2):k[f];}}}});

 // ── 화면 표시 전용 값 (app.js의 heroFighter가 읽는다) ─────────────────────
 function pushView(){app.setView({pose:ui.pose,forced:ui.forced,freeze:!ui.motion});document.body.classList.toggle('le-freeze',!ui.motion);document.body.classList.toggle('le-nomask',!!ui.noMask);}
 /** 그 부위가 지금 화면에 결손으로 보이는가(진짜 결손이거나 강제 켜기) */
 const shown=(id,part)=>!!(ui.forced[id]?.includes(part)||app.getState()?.heroes?.[id]?.body?.[part]===3);
 function force(id,part,on){const list=(ui.forced[id]??=[]),i=list.indexOf(part);if(on&&i<0)list.push(part);if(!on&&i>=0)list.splice(i,1);if(!list.length)delete ui.forced[id];}
 const party=()=>{const s=app.getState();return s?.party?.filter(id=>s.heroes[id])||[];};
 const hasFighters=()=>!!$('.fighter[data-ally]');
 const poseOf=id=>ui.pose[id]||(app.getState().heroes[id]?.breakdown?'collapse':'idle');
 const heroPoses=id=>Object.keys(SPRITE_TUNE[id]||{});
 function selectedKeys(){const id=ui.hero;if(!id)return [];
  if(ui.mode==='show')return show.selectedKeys();
  if(ui.mode==='sprite'){const p=poseOf(id);return [`sprite.${id}.${p}.foot`,`sprite.${id}.${p}.y`,`sprite.${id}.${p}.scale`,`sprite.${id}.nudge`];}
  if(ui.mode==='loss'){const key=`loss.${id}.${poseOf(id)}.${ui.part}`;return tunable(key)?[key]:[];}
  return [`cutin.${id}.${ui.cutinKind}`];}

 // ── 장면 · 그리기 ───────────────────────────────────────────────────
 function loadScene(key){if(show.st.playing)return toast('연출 재생이 끝난 뒤 장면을 바꾸세요.');ui.scene=key;ui.cutinOpen=false;try{app.loadState(qaFixture(key));}catch(error){toast('장면을 열지 못했습니다: '+error.message);}
  const p=party();if(!p.includes(ui.hero))ui.hero=p[0]||ui.hero||Object.keys(SPRITE_TUNE)[0];
  pushView();redraw();persist();}
 /** 값이 바뀐 뒤: 전투 화면을 다시 그리고(컷인이 떠 있으면 컷인 그림만), 패널 · 손잡이를 고친다. */
 function redraw(){applyZoom();if(!show.st.playing){app.render();applyCutin();syncLossGlitch();}panel();requestAnimationFrame(handles);if(ui.mode==='show')requestAnimationFrame(()=>show.refresh());}
 function applyCutin(){const img=$('.cutin-shade .cutin-art');if(!img||!ui.cutinOpen)return;const t=cutinTune(ui.hero,ui.cutinKind);img.style.setProperty('--cutin-x',t.x);img.style.setProperty('--cutin-y',t.y);img.style.setProperty('--cutin-zoom',t.zoom);}
 function openCutin(){app.closeCutins();const kind=ui.cutinKind,id=ui.hero;if(!id)return;const appKind=kind.startsWith('breakdown')?'breakdown':kind==='injury-eye'?'injury-eyes':kind==='injury-arm'?'injury-rightArm':kind==='injury-leg'?'injury-rightLeg':kind;
  ui.cutinOpen=true;void app.openCutin(id,appKind,kind==='breakdown-2'?2:1);const shade=$('.cutin-shade');if(shade){shade.onclick=null;shade.classList.add('le-held');}requestAnimationFrame(()=>{applyCutin();handles();});panel();}
 function closeCutin(){ui.cutinOpen=false;app.closeCutins();panel();handles();}

 // ── 패널 ────────────────────────────────────────────────────────────
 {const link=document.createElement('link');link.rel='stylesheet';link.href='layout-edit.css';document.head.append(link);}
 const root=document.createElement('aside');root.id='layout-edit';document.body.append(root);
 const overlay=document.createElement('div');overlay.id='le-overlay';document.body.append(overlay);
 // ── 화면 확대 (v0.56) — 결손 좌표처럼 작은 칸을 고칠 때 게임 화면만 키운다. 손잡이는 화면 좌표를 다시 읽으므로 확대된 그대로 끌린다. 값의 단위(그림 %)는 바뀌지 않는다.
 const ZOOM_MIN=1,ZOOM_MAX=6;
 function applyZoom(){const g=$('#game');if(!g)return;const on=ui.zoom>1.001;g.style.scale=on?String(ui.zoom):'';g.style.translate=on?`${ui.pan.x}px ${ui.pan.y}px`:'';document.body.classList.toggle('le-zoomed',on);}
 function zoomAt(z,px,py){const g=$('#game');if(!g)return;z=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,+z.toFixed(2)));const r=g.getBoundingClientRect(),cx=r.left+r.width/2-ui.pan.x,cy=r.top+r.height/2-ui.pan.y;
  if(px==null){px=innerWidth/2;py=innerHeight/2;}const vx=(px-cx-ui.pan.x)/ui.zoom,vy=(py-cy-ui.pan.y)/ui.zoom;ui.zoom=z;ui.pan=z<=1.001?{x:0,y:0}:{x:px-cx-z*vx,y:py-cy-z*vy};applyZoom();requestAnimationFrame(()=>{handles();if(ui.mode==='show')show.refresh?.();});panel();}
 function zoomToHero(z){const g=$('#game'),hit=ui.hero&&(lossGeo(ui.hero)||spriteGeo(ui.hero));if(!g||!hit){zoomAt(z);return;}const r=hit.r,key=ui.mode==='loss'&&selectedKeys()[0],b=key&&current(key);
  const px=b?r.left+b.x/100*r.width:r.left+r.width/2,py=b?r.top+b.y/100*r.height:r.top+r.height/2,gr=g.getBoundingClientRect(),cx=gr.left+gr.width/2-ui.pan.x,cy=gr.top+gr.height/2-ui.pan.y;
  z=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,z));const vx=(px-cx-ui.pan.x)/ui.zoom,vy=(py-cy-ui.pan.y)/ui.zoom;ui.zoom=z;const pr=root.getBoundingClientRect(),free=ui.folded?[0,innerWidth]:ui.side==='right'?[0,pr.left]:[pr.right,innerWidth],mx=(free[0]+free[1])/2;ui.pan={x:mx-cx-z*vx,y:innerHeight/2-cy-z*vy};applyZoom();requestAnimationFrame(handles);panel();}
 let pan=null,spaceDown=false;
 addEventListener('wheel',e=>{if(e.target.closest?.('#layout-edit'))return;if(ui.mode==='cutin'&&ui.cutinOpen&&e.target.closest?.('.le-cutin-pad'))return;e.preventDefault();zoomAt(ui.zoom*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY);},{passive:false,capture:true});
 addEventListener('pointerdown',e=>{if(e.target.closest?.('#layout-edit'))return;if(!(e.button===1||(spaceDown&&e.button===0))||ui.zoom<=1.001)return;e.preventDefault();e.stopPropagation();pan={x:e.clientX,y:e.clientY,from:{...ui.pan},id:e.pointerId};document.body.classList.add('le-panning');},true);
 addEventListener('pointermove',e=>{if(!pan)return;e.stopPropagation();ui.pan={x:pan.from.x+e.clientX-pan.x,y:pan.from.y+e.clientY-pan.y};applyZoom();handles();},true);
 const endPan=()=>{if(!pan)return;pan=null;document.body.classList.remove('le-panning');handles();};addEventListener('pointerup',endPan,true);addEventListener('pointercancel',endPan,true);
 addEventListener('keyup',e=>{if(e.code==='Space')spaceDown=false;});addEventListener('blur',()=>{spaceDown=false;});
 const note=document.createElement('div');note.id='le-toast';document.body.append(note);let noteTimer;
 function toast(text){note.textContent=text;note.classList.add('show');clearTimeout(noteTimer);noteTimer=setTimeout(()=>note.classList.remove('show'),2200);}
 const fieldRow=(key)=>{const d=tunable(key);if(!d)return '';const v=current(key),o=orig.get(key),label=key.split('.').slice(-1)[0];
  const input=(name,val,f)=>`<label><span>${name||label}</span><input type="number" step="${f.step}"${f.min!=null?` min="${f.min}"`:''}${f.max!=null?` max="${f.max}"`:''} value="${(+val).toFixed(f.digits)}" data-le-key="${key}" data-le-field="${name}"></label>`;
  if(d.kind!=='lossbox')return `<div class="le-fields ${sameTunable(v,o)?'':'changed'}" title="${esc(d.unit)} · ${esc(d.applies)}">${isSingle(d)?input('',v,d.fields['']):Object.entries(d.fields).map(([name,f])=>input(name,v[name],f)).join('')}</div>`;
  // 팔다리: 사각형(x y w h r) 칸 + 전용 칸(슬라이더와 숫자) + 절단면 뒤집기
  const boxKeys=['x','y','w','h','r'],same=ks=>ks.every(k=>v[k]===o[k]);
  const slider=(name,f)=>`<label class="le-slide ${v[name]===o[name]?'':'changed'}"><span>${LIMB_FIELDS[name]}</span><input type="range" min="${f.min}" max="${name==='gap'?20:name==='band'?30:f.max}" step="${f.step}" value="${v[name]}" data-le-key="${key}" data-le-field="${name}"><input type="number" min="${f.min}" max="${f.max}" step="${f.step}" value="${(+v[name]).toFixed(f.digits)}" data-le-key="${key}" data-le-field="${name}"></label>`;
  return `<div class="le-fields ${same(boxKeys)?'':'changed'}" title="${esc(d.unit)}">${boxKeys.map(name=>input(name,v[name],d.fields[name])).join('')}</div>
   <div class="le-limb" title="${esc(d.applies)}"><h5>팔다리 결손${d.temp()?' <em>임시값(idle)</em>':''}</h5>${Object.keys(LIMB_FIELDS).map(name=>slider(name,d.fields[name])).join('')}
   <div class="le-row"><button type="button" data-le="flip" class="${v.joint===o.joint?'':'on'}" title="몸과 이어지는 변을 반대쪽 짧은 변으로">절단면 뒤집기 (${v.joint==='a'?'a 위쪽 변':'b 아래쪽 변'})</button></div></div>`;};
 const tempKeys=()=>[...TUNABLES].filter(([,d])=>d.temp?.()).map(([key])=>key);
 /** 임시값 자세를 (전투원 · 자세)로 묶는다 → [첫 키, 표시 이름, 부위 수] */
 function tempGroups(keys){const groups=new Map();for(const key of keys){const d=tunable(key),g=d.hero+'.'+d.pose;if(!groups.has(g))groups.set(g,[key,`${HEROES[d.hero].name} · ${POSE_NAMES[d.pose]||d.pose}`,0]);groups.get(g)[2]++;}return [...groups.values()];}
 function panel(){
  const scenes=[...FIRST,...Object.keys(QA_SCENARIOS).filter(k=>!FIRST.includes(k))],p=party(),heroes=ui.mode==='cutin'||ui.mode==='show'?Object.keys(SPRITE_TUNE):p,id=ui.hero,keys=selectedKeys(),list=realChanges(),noteKey=keys.find(k=>changes[k])||keys[0],temps=tempKeys();
  const poseSelect=id?`<label class="le-line"><span>자세 고정</span><select data-le="pose">${heroPoses(id).map(k=>`<option value="${k}" ${poseOf(id)===k?'selected':''}>${POSE_NAMES[k]||k} (${k})</option>`).join('')}</select></label>`:'';
  const body=ui.mode==='show'?show.panelHTML():!heroes.length?'<p class="le-empty">이 장면에는 전투원이 없습니다. 전투 장면을 고르거나 「컷인 그림」으로 바꾸세요.</p>':ui.mode==='sprite'?`${poseSelect}<p class="le-hint">발 기준점 ✛ 을 끌면 좌우(발 x) · 위아래(y)가, 모서리 ◆ 를 끌면 크기가 바뀝니다.</p>${keys.map(fieldRow).join('')}`
   :ui.mode==='loss'?`${poseSelect}<div class="le-force"><span>결손 강제 켜기 <small>(부위별 · 화면 표시만)</small></span><div>${LOSS_PARTS.map(part=>`<label title="${PART_NAMES[part]} 결손을 화면에만 켠다"><input type="checkbox" data-le-force="${part}" ${ui.forced[id]?.includes(part)?'checked':''}>${PART_NAMES[part]}</label>`).join('')}</div></div>
    <div class="le-parts">${LOSS_PARTS.map(part=>`<button type="button" data-le-part="${part}" class="${ui.part===part?'on':''}${tunable(`loss.${id}.${poseOf(id)}.${part}`)?.temp?.()?' temp':''}" ${tunable(`loss.${id}.${poseOf(id)}.${part}`)?'':'disabled title="이 자세에는 좌표가 없습니다"'}>${PART_NAMES[part]}</button>`).join('')}</div>
    ${keys.length?`<p class="le-hint">${isLimb(ui.part)?'점선 = 비우는 영역, 굵은 변 = 절단면. 본체를 끌어 옮기고, 네 모서리로 크기, ○ 로 회전, 절단면의 ◆ 를 팔다리 쪽으로 끌면 간격이 바뀝니다. M = 마스크 잠깐 숨기기.':'본체를 끌어 옮기고, 네 모서리로 크기, 위쪽 ○ 로 회전합니다.'}</p>${keys.map(fieldRow).join('')}`:'<p class="le-empty">이 자세에는 이 부위의 좌표가 없습니다.</p>'}
    <label class="le-check"><input type="checkbox" data-le="nomask" ${ui.noMask?'checked':''}> 마스크 잠깐 숨기기 (M)</label>`
   :`<label class="le-line"><span>컷인 종류</span><select data-le="cutinKind">${Object.entries(CUTIN_KINDS).map(([k,name])=>`<option value="${k}" ${ui.cutinKind===k?'selected':''}>${name}</option>`).join('')}</select></label><div class="le-row"><button type="button" data-le="cutin-open">${ui.cutinOpen?'다시 열기':'컷인 열어 두기'}</button><button type="button" data-le="cutin-close" ${ui.cutinOpen?'':'disabled'}>닫기</button></div><p class="le-hint">창 안에서 그림을 끌어 옮기고, 휠로 확대 · 축소합니다.</p>${keys.map(fieldRow).join('')}`;
  root.className=`${ui.side} ${ui.folded?'folded':''} ${ui.before?'before':''}`;
  root.innerHTML=`<header><b>배치 편집</b><small>개발판 ${VERSION}</small><span class="le-head-buttons"><button type="button" data-le="side" title="패널을 반대쪽으로">${ui.side==='right'?'◀':'▶'}</button><button type="button" data-le="fold" title="패널 접기 · 펴기">${ui.folded?'펴기':'접기'}</button></span></header>
  <div class="le-body">
   <label class="le-line"><span>장면</span><select data-le="scene">${scenes.map(k=>`<option value="${k}" ${ui.scene===k?'selected':''}>${esc(QA_SCENARIOS[k])} (${k})</option>`).join('')}</select></label>
   <div class="le-tabs">${Object.entries(MODES).map(([k,name])=>`<button type="button" data-le-mode="${k}" class="${ui.mode===k?'on':''}">${name}</button>`).join('')}</div>
   <div class="le-heroes">${heroes.map(h=>`<button type="button" data-le-hero="${h}" class="${id===h?'on':''}" style="--accent:${HEROES[h].color}">${HEROES[h].name}</button>`).join('')}</div>
   <section class="le-target">${body}</section>
   ${keys.length?`<label class="le-line le-note"><span>메모</span><input type="text" data-le="note" data-key="${noteKey}" maxlength="80" placeholder="예: 앞머리에 가려 눈 패치를 조금 위로" value="${esc(changes[noteKey]?.note||'')}"></label>`:''}
   <div class="le-row"><button type="button" data-le="reset" title="R">원래 값으로 (R)</button><button type="button" data-le="before" class="${ui.before?'on':''}" title="B">전후 비교 (B)</button></div>
   <div class="le-row le-zoom"><span>화면 확대 <b>${Math.round(ui.zoom*100)}%</b></span><button type="button" data-le="zoom-out" title="-" ${ui.zoom<=1.001?'disabled':''}>−</button><button type="button" data-le="zoom-in" title="+" ${ui.zoom>=6?'disabled':''}>+</button><button type="button" data-le="zoom-hero" title="F" ${ui.hero?'':'disabled'}>고른 칸 확대 (F)</button><button type="button" data-le="zoom-reset" title="0" ${ui.zoom<=1.001?'disabled':''}>1:1 (0)</button></div>
   <div class="le-row"><button type="button" data-le="undo" ${undo.length?'':'disabled'} title="Ctrl+Z">되돌리기</button><button type="button" data-le="redo" ${redo.length?'':'disabled'} title="Ctrl+Shift+Z">다시 하기</button></div>
   <h4>바뀐 목록 <em>${list.length}</em></h4>
   <ul class="le-changes">${list.length?list.map(([key,c])=>`<li><button type="button" data-le-jump="${key}"><b>${key}</b><span>${esc(changeLine(tunable(key),orig.get(key),c.to))}</span>${c.note?`<i>· ${esc(c.note)}</i>`:''}</button></li>`).join(''):'<li class="le-empty">아직 고친 것이 없습니다.</li>'}</ul>
   <h4>임시값 자세 <em>${temps.length}</em></h4>
   <ul class="le-changes le-temps">${temps.length?tempGroups(temps).map(([first,label,n])=>`<li><button type="button" data-le-jump="${first}"><b>${esc(label)}</b><span>팔다리 ${n}곳 · idle 값 사용 중</span></button></li>`).join(''):'<li class="le-empty">idle 값을 빌려 쓰는 자세가 없습니다.</li>'}</ul>
   <div class="le-row"><button type="button" class="le-primary" data-le="copy" ${list.length?'':'disabled'}>복사</button><button type="button" class="le-primary" data-le="file" ${list.length?'':'disabled'}>파일로 저장</button></div>
   <div class="le-row"><button type="button" data-le="clear" ${Object.keys(changes).length?'':'disabled'}>모두 지우기</button></div>
   <label class="le-check"><input type="checkbox" data-le="motion" ${ui.motion?'checked':''}> 움직임 켜기 (숨쉬기 · 글리치 애니메이션)</label>
   <p class="le-keys">방향키 1 · Shift 10 · Alt 0.1 &nbsp;|&nbsp; Ctrl+Z · Ctrl+Shift+Z &nbsp;|&nbsp; R 원래 값 · B 전후 비교 · M 마스크 숨기기<br>휠 / + − 화면 확대 · F 고른 칸 확대 · 0 원래 크기 · 가운데 버튼이나 Space+끌기로 화면 옮기기</p>
  </div>`;
 }

 // ── 손잡이 ──────────────────────────────────────────────────────────
 const gameScale=()=>{const g=$('#game');return g?g.getBoundingClientRect().width/(g.offsetWidth||1):1;};
 const fighterOf=id=>$(`.fighter[data-ally="${id}"]`);
 function spriteGeo(id){const f=fighterOf(id),s=f?.querySelector(':scope>.sprite');if(!s)return null;const r=s.getBoundingClientRect(),S=gameScale(),p=poseOf(id),t=SPRITE_TUNE[id][p]||SPRITE_TUNE[id].idle,cast=s.offsetWidth;return {f,s,r,S,p,t,cast,footX:r.left+r.width*t.foot,footY:r.bottom};}
 function lossGeo(id){const layer=fighterOf(id)?.querySelector(':scope>.loss-glitch');if(!layer)return null;return {layer,r:layer.getBoundingClientRect()};}
 const box=(cls,r,extra='')=>`<div class="${cls}" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;${extra}"></div>`;
 function handles(){
  overlay.className=ui.before?'before':'';
  if(ui.mode==='show'){overlay.innerHTML='';show.draw();return;}show.leave();
  let html='';const id=ui.hero;
  if(ui.mode!=='cutin'&&hasFighters()){
   for(const h of party()){const g=spriteGeo(h);if(g&&h!==id)html+=`<button type="button" class="le-pick" data-le-hero="${h}" style="left:${g.r.left}px;top:${g.r.top}px;width:${g.r.width}px;height:${g.r.height}px" aria-label="${HEROES[h].name} 고르기"></button>`;}
   const g=id&&spriteGeo(id);
   if(g&&ui.mode==='sprite'){
    const o={foot:orig.get(`sprite.${id}.${g.p}.foot`),y:orig.get(`sprite.${id}.${g.p}.y`),scale:orig.get(`sprite.${id}.${g.p}.scale`),nudge:orig.get(`sprite.${id}.nudge`)},nudge=current(`sprite.${id}.nudge`);
    const w0=g.cast*g.S*o.scale,slot0=g.footX-(nudge-o.nudge)*g.cast*g.S,left0=slot0-w0*o.foot,bottom0=g.footY-((g.t.y||0)-o.y)*g.S;
    html+=box('le-ghost',{left:left0,top:bottom0-w0,width:w0,height:w0})+box('le-frame',{left:g.r.left,top:g.r.bottom-g.r.width,width:g.r.width,height:g.r.width});
    html+=`<div class="le-handle le-foot" data-le-drag="foot" style="left:${g.footX}px;top:${g.footY}px" title="발 기준점: 좌우 · 위아래로 끌기"></div><div class="le-handle le-size" data-le-drag="size" style="left:${g.r.right}px;top:${g.r.bottom-g.r.width}px" title="크기"></div>`;
   }
   const lg=id&&ui.mode==='loss'&&lossGeo(id),key=lg&&selectedKeys()[0];
   if(lg&&key){const b=current(key),o=orig.get(key),at=v=>({cx:lg.r.left+v.x/100*lg.r.width,cy:lg.r.top+v.y/100*lg.r.height,w:v.w/100*lg.r.width,h:v.h/100*lg.r.height,r:v.r||0});
    const draw=(cls,v,inner='')=>{const a=at(v);return `<div class="${cls}" style="left:${a.cx}px;top:${a.cy}px;width:${a.w}px;height:${a.h}px;rotate:${a.r}deg">${inner}</div>`;};
    const limb=isLimb(ui.part),gapAt=limb?Math.min(100,(b.gap+(b.h*b.band/100)/2)/b.h*100):0;
    html+=draw('le-ghost le-ghost-box',o)+draw(limb?`le-box le-limb-box joint-${b.joint}`:'le-box',b,`${limb?`<i class="le-handle le-gap" data-le-drag="gap" style="${b.joint==='b'?'bottom':'top'}:${gapAt}%" title="간격: 팔다리 쪽으로 끌기"></i>`:''}<i class="le-handle le-corner" data-le-drag="corner" data-cx="-1" data-cy="-1"></i><i class="le-handle le-corner" data-le-drag="corner" data-cx="1" data-cy="-1"></i><i class="le-handle le-corner" data-le-drag="corner" data-cx="1" data-cy="1"></i><i class="le-handle le-corner" data-le-drag="corner" data-cx="-1" data-cy="1"></i><i class="le-handle le-rot" data-le-drag="rotate" title="회전"></i><b class="le-move" data-le-drag="move"></b>`);}
  }
  if(ui.mode==='cutin'&&ui.cutinOpen){const img=$('.cutin-shade .cutin-art'),win=$('.cutin-shade .cutin-art-window');if(img&&win){const r=img.getBoundingClientRect(),t=cutinTune(id,ui.cutinKind),o=orig.get(`cutin.${id}.${ui.cutinKind}`),bw=r.width/t.zoom,bh=r.height/t.zoom,cx=r.left+r.width/2-(t.x-o.x)/100*bw,cy=r.top+r.height/2-(t.y-o.y)/100*bh,w0=bw*o.zoom,h0=bh*o.zoom,wr=win.getBoundingClientRect();
    html+=box('le-ghost',{left:cx-w0/2,top:cy-h0/2,width:w0,height:h0})+box('le-frame',r)+`<div class="le-cutin-pad" data-le-drag="cutin" style="left:${wr.left}px;top:${wr.top}px;width:${wr.width}px;height:${wr.height}px" title="끌어서 옮기기 · 휠로 확대"></div>`;}}
  overlay.innerHTML=html;
 }

 // ── 끌기 ────────────────────────────────────────────────────────────
 overlay.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-le-drag]');if(!h||ui.before)return;e.preventDefault();const kind=h.dataset.leDrag,id=ui.hero,keys=selectedKeys();
  drag={kind,x:e.clientX,y:e.clientY,start:Object.fromEntries(keys.map(k=>[k,clone(current(k))])),pointer:e.pointerId};
  if(kind==='foot'||kind==='size'){const g=spriteGeo(id);Object.assign(drag,{g,dist:Math.hypot(e.clientX-g.footX,e.clientY-g.footY)||1});}
  if(['move','corner','rotate','gap'].includes(kind)){const lg=lossGeo(id);Object.assign(drag,{key:keys[0],rect:lg.r,cx:+h.dataset.cx||0,cy:+h.dataset.cy||0});}
  if(kind==='cutin'){const img=$('.cutin-shade .cutin-art'),t=cutinTune(id,ui.cutinKind),r=img.getBoundingClientRect();Object.assign(drag,{key:keys[0],bw:r.width/t.zoom,bh:r.height/t.zoom});}
  overlay.setPointerCapture(e.pointerId);});
 overlay.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,id=ui.hero;
  if(drag.kind==='foot'){const {g}=drag,p=g.p,scale=current(`sprite.${id}.${p}.scale`);put(`sprite.${id}.${p}.foot`,drag.start[`sprite.${id}.${p}.foot`]-dx/(g.cast*g.S*scale),false);put(`sprite.${id}.${p}.y`,drag.start[`sprite.${id}.${p}.y`]+dy/g.S,false);}
  else if(drag.kind==='size'){const {g}=drag,p=g.p;put(`sprite.${id}.${p}.scale`,Math.max(.2,drag.start[`sprite.${id}.${p}.scale`]*Math.hypot(e.clientX-g.footX,e.clientY-g.footY)/drag.dist),false);}
  else if(drag.kind==='move'){const b=drag.start[drag.key];put(drag.key,{...b,x:b.x+dx/drag.rect.width*100,y:b.y+dy/drag.rect.height*100},false);}
  else if(drag.kind==='gap'){const b=drag.start[drag.key],rad=(b.r||0)*Math.PI/180,s=b.joint==='b'?-1:1,along=(dx*-Math.sin(rad)+dy*Math.cos(rad))*s;put(drag.key,{...b,gap:Math.max(0,b.gap+along/drag.rect.height*100)},false);}
  else if(drag.kind==='rotate'){const b=drag.start[drag.key],cx=drag.rect.left+b.x/100*drag.rect.width,cy=drag.rect.top+b.y/100*drag.rect.height;let r=Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI+90;if(r>180)r-=360;if(e.shiftKey)r=Math.round(r/15)*15;put(drag.key,{...b,r},false);}
  else if(drag.kind==='corner'){const b=drag.start[drag.key],R=drag.rect,rad=(b.r||0)*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad),w=b.w/100*R.width,h=b.h/100*R.height,cx=R.left+b.x/100*R.width,cy=R.top+b.y/100*R.height;
   // 맞은편 모서리를 고정하고, 잡은 모서리를 마우스로 — 회전된 축 위에서 계산
   const fx=cx+(-drag.cx*w/2)*cos-(-drag.cy*h/2)*sin,fy=cy+(-drag.cx*w/2)*sin+(-drag.cy*h/2)*cos,ux=e.clientX-fx,uy=e.clientY-fy,lw=Math.max(4,(ux*cos+uy*sin)*drag.cx),lh=Math.max(3,(-ux*sin+uy*cos)*drag.cy);
   const ncx=fx+(drag.cx*lw/2)*cos-(drag.cy*lh/2)*sin,ncy=fy+(drag.cx*lw/2)*sin+(drag.cy*lh/2)*cos;put(drag.key,{...b,x:(ncx-R.left)/R.width*100,y:(ncy-R.top)/R.height*100,w:lw/R.width*100,h:lh/R.height*100},false);}
  else if(drag.kind==='cutin'){const b=drag.start[drag.key];put(drag.key,{...b,x:b.x+dx/drag.bw*100,y:b.y+dy/drag.bh*100},false);}
  live();});
 const endDrag=()=>{if(!drag)return;for(const [key,from] of Object.entries(drag.start)){const to=current(key);if(!sameTunable(from,to))undo.push({key,from,to});}if(undo.length)redo=[];drag=null;redraw();};
 overlay.addEventListener('pointerup',endDrag);overlay.addEventListener('pointercancel',endDrag);
 overlay.addEventListener('wheel',e=>{if(ui.mode!=='cutin'||!ui.cutinOpen||ui.before||!e.target.closest('.le-cutin-pad'))return;e.preventDefault();const key=selectedKeys()[0],b=current(key);put(key,{...b,zoom:Math.max(.2,b.zoom+(e.deltaY<0?1:-1)*(e.shiftKey?.1:.01))});live();panel();},{passive:false});
 overlay.addEventListener('click',e=>{const pick=e.target.closest('[data-le-hero]');if(pick){ui.hero=pick.dataset.leHero;panel();handles();}});
 /** 끌기 도중: 전체를 다시 그리지 않고 고른 대상만 바로 고친다. */
 function live(){const id=ui.hero;
  if(ui.mode==='show'){show.refresh();return;}
  if(ui.mode==='sprite'){const g=spriteGeo(id);if(g){const t=SPRITE_TUNE[id][g.p],st=g.s.style;st.scale=String(t.scale);st.setProperty('--sprite-scale',t.scale);st.setProperty('--collapse-scale',t.scale);st.setProperty('--foot-x',t.foot);st.setProperty('--sprite-y',t.y||0);g.f.style.setProperty('--nudge',current(`sprite.${id}.nudge`));setLossPose(g.f,g.p==='idle'?null:g.p);}}
  else if(ui.mode==='loss'){const f=fighterOf(id);if(f)setLossPose(f,poseOf(id)==='idle'?null:poseOf(id));}
  else applyCutin();
  handles();
  const keys=selectedKeys();for(const input of root.querySelectorAll('input[data-le-key]')){if(document.activeElement===input)continue;const d=tunable(input.dataset.leKey),v=current(input.dataset.leKey),f=d.fields[input.dataset.leField];input.value=input.type==='range'?v[input.dataset.leField]:(+(isSingle(d)?v:v[input.dataset.leField])).toFixed(f.digits);if(d.kind!=='lossbox')input.closest('.le-fields')?.classList.toggle('changed',!sameTunable(v,orig.get(input.dataset.leKey)));}void keys;
 }

 // ── 패널 조작 ────────────────────────────────────────────────────────
 function act(name,el){
  if(name==='side'){ui.side=ui.side==='right'?'left':'right';persist();panel();}
  else if(name==='fold'){ui.folded=!ui.folded;panel();}
  else if(name==='cutin-open')openCutin();
  else if(name==='cutin-close')closeCutin();
  else if(name==='reset')resetSelected();
  else if(name==='zoom-in')zoomAt(ui.zoom*1.25);
  else if(name==='zoom-out')zoomAt(ui.zoom/1.25);
  else if(name==='zoom-reset')zoomAt(1);
  else if(name==='zoom-hero')zoomToHero(Math.max(3,ui.zoom));
  else if(name==='flip'){const key=selectedKeys()[0],b=key&&current(key);if(b?.joint){put(key,{...b,joint:b.joint==='a'?'b':'a'});redraw();}}
  else if(name==='before')toggleBefore();
  else if(name==='undo')step(undo,redo,'from');
  else if(name==='redo')step(redo,undo,'to');
  else if(name==='copy')copyOut();
  else if(name==='file')fileOut();
  else if(name==='clear'){if(!confirm('고친 것을 모두 지우고 원래 값으로 되돌릴까요? 되돌릴 수 없습니다.'))return;if(ui.before)toggleBefore();for(const key of Object.keys(changes))restoreOrig(key);changes={};undo=[];redo=[];persist();redraw();toast('모두 지웠습니다.');}
  void el;
 }
 function resetSelected(){if(ui.before)return;let n=0;for(const key of selectedKeys()){if(!sameTunable(current(key),orig.get(key))){put(key,orig.get(key));n++;}}if(n){redraw();toast('원래 값으로 되돌렸습니다.');}}
 function step(from,to,side){if(ui.before)return;const e=from.pop();if(!e)return;setTunable(e.key,e[side]);record(e.key);to.push(e);jump(e.key,false);redraw();}
 function toggleMask(){ui.noMask=!ui.noMask;pushView();panel();toast(ui.noMask?'마스크를 숨겼습니다 (M을 다시 누르면 돌아옵니다)':'마스크 다시 켬');}
 function toggleBefore(){ui.before=!ui.before;for(const [key,c] of realChanges()){if(ui.before)restoreOrig(key);else setTunable(key,c.to);}redraw();toast(ui.before?'전: 원래 값으로 보는 중 (B를 다시 누르면 돌아옵니다)':'후: 고친 값');}
 /** 바뀐 목록의 항목으로 이동: 그 장면 · 대상을 고른다. */
 function jump(key,withScene=true){const d=tunable(key);if(!d)return;const c=changes[key];ui.mode=d.group==='camera'||d.group==='fx'?'show':d.group;ui.hero=d.hero;
  if(ui.mode==='show'){show.jump(d);if(withScene&&!party().includes(d.hero)){try{app.loadState(qaFixture('battle',{hero:d.hero}));ui.scene='battle';}catch{}}pushView();if(withScene)redraw();return;}
  if(d.group==='cutin'){ui.cutinKind=d.part;if(withScene&&c?.scene&&c.scene!==ui.scene)loadScene(c.scene);openCutin();return;}
  if(d.pose)ui.pose[d.hero]=d.pose;if(d.group==='loss'){ui.part=d.part;if(!shown(d.hero,d.part))force(d.hero,d.part,true);}
  if(ui.cutinOpen)closeCutin();
  if(withScene&&c?.scene&&c.scene!==ui.scene)loadScene(c.scene);else if(withScene&&!party().includes(d.hero)){const s=qaFixture('battle',{hero:d.hero});app.loadState(s);ui.scene='battle';}
  pushView();if(withScene)redraw();}
 function stamp(){const n=new Date(),two=v=>String(v).padStart(2,'0');return {date:`${n.getFullYear()}-${two(n.getMonth()+1)}-${two(n.getDate())}T${two(n.getHours())}:${two(n.getMinutes())}`,file:`${n.getFullYear()}-${two(n.getMonth()+1)}-${two(n.getDate())}-${two(n.getHours())}${two(n.getMinutes())}`};}
 function payload(){const {date}=stamp();return {version:VERSION,date,changes:realChanges().map(([key,c])=>({scene:c.scene||'',key,...changedFields(tunable(key),orig.get(key),c.to,origTemp.has(key)),note:c.note||''}))};}
 async function copyOut(){const text=formatFeedback(payload());try{await navigator.clipboard.writeText(text);}catch{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:-999px';document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();}window.__layoutFeedback=text;toast(`복사했습니다 — ${realChanges().length}건. 공방 채팅에 붙여 넣으세요.`);}
 function fileOut(){const data=payload(),blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`layout-feedback-${stamp().file}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('파일로 저장했습니다: '+a.download);}

 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.sh)return show.act(b.dataset.sh,b);
  if(b.dataset.le)return act(b.dataset.le,b);
  if(b.dataset.leMode){if(show.st.playing)return toast('연출 재생이 끝난 뒤 바꾸세요.');if(ui.mode==='show'&&b.dataset.leMode!=='show')show.leave();ui.mode=b.dataset.leMode;if(ui.mode!=='cutin'&&ui.cutinOpen)closeCutin();if(ui.mode==='cutin'&&!ui.hero)ui.hero=Object.keys(SPRITE_TUNE)[0];if(ui.mode!=='cutin'&&!party().includes(ui.hero))ui.hero=party()[0]||null;persist();redraw();}
  else if(b.dataset.leHero){ui.hero=b.dataset.leHero;if(ui.mode==='show'){if(!party().includes(ui.hero)&&!show.st.playing){try{app.loadState(qaFixture('battle',{hero:ui.hero}));ui.scene='battle';}catch{}}redraw();}else if(ui.mode==='cutin'&&ui.cutinOpen)openCutin();else{panel();handles();}}
  else if(b.dataset.lePart){ui.part=b.dataset.lePart;if(ui.hero&&!shown(ui.hero,ui.part)){force(ui.hero,ui.part,true);pushView();redraw();}else{panel();handles();}}
  else if(b.dataset.leJump)jump(b.dataset.leJump);});
 root.addEventListener('change',e=>{const el=e.target,name=el.dataset.le;
  if(el.dataset.sh&&show.onChange(el))return;
  if(name==='scene')loadScene(el.value);
  else if(name==='pose'){if(ui.hero){ui.pose[ui.hero]=el.value;pushView();redraw();}}
  else if(el.dataset.leForce){if(ui.hero){force(ui.hero,el.dataset.leForce,el.checked);pushView();redraw();}}
  else if(name==='nomask'){ui.noMask=el.checked;pushView();panel();}
  else if(name==='cutinKind'){ui.cutinKind=el.value;if(ui.cutinOpen)openCutin();else{panel();handles();}}
  else if(name==='motion'){ui.motion=el.checked;pushView();redraw();}
  else if(name==='note'){const key=el.dataset.key;if(!key)return;const text=el.value.trim();if(changes[key])changes[key].note=text;else if(text)changes[key]={to:current(key),scene:ui.scene,note:text,same:true};persist();panel();}
  else if(el.dataset.leKey){const key=el.dataset.leKey,d=tunable(key),v=Number(el.value);if(!Number.isFinite(v))return panel();
   if(el.type==='range'&&slide?.key===key){const to=current(key);if(!sameTunable(slide.from,to)){undo.push({key,from:slide.from,to});redo=[];}slide=null;return redraw();}
   put(key,isSingle(d)?v:{...current(key),[el.dataset.leField]:v});redraw();}});
 // 슬라이더는 끄는 동안 바로 보인다(되돌리기 기록은 놓을 때 한 번).
 root.addEventListener('input',e=>{const el=e.target;if(el.type!=='range'||!el.dataset.leKey||ui.before)return;const key=el.dataset.leKey,v=Number(el.value);if(!Number.isFinite(v))return;
  if(slide?.key!==key)slide={key,from:clone(current(key))};put(key,{...current(key),[el.dataset.leField]:v},false);live();});

 // ── 키보드 ──────────────────────────────────────────────────────────
 document.addEventListener('keydown',e=>{const typing=e.target.closest?.('input[type=text],textarea,select');
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.stopPropagation();return e.shiftKey?step(redo,undo,'to'):step(undo,redo,'from');}
  if(ui.mode==='show'&&!ui.before&&show.onKey(e)){e.preventDefault();e.stopPropagation();return;}
  if(typing||e.ctrlKey||e.metaKey)return;
  if(e.target.matches?.('input[type=number]')&&e.key.startsWith('Arrow'))return;
  if(e.key==='r'||e.key==='R'){e.preventDefault();e.stopPropagation();return resetSelected();}
  if(e.key==='b'||e.key==='B'){e.preventDefault();e.stopPropagation();return toggleBefore();}
  if(e.key==='m'||e.key==='M'){e.preventDefault();e.stopPropagation();return toggleMask();}
  if(e.code==='Space'){e.preventDefault();spaceDown=true;return;}
  if(e.key==='+'||e.key==='='){e.preventDefault();e.stopPropagation();return zoomAt(ui.zoom*1.25);}
  if(e.key==='-'||e.key==='_'){e.preventDefault();e.stopPropagation();return zoomAt(ui.zoom/1.25);}
  if(e.key==='0'){e.preventDefault();e.stopPropagation();return zoomAt(1);}
  if(e.key==='f'||e.key==='F'){e.preventDefault();e.stopPropagation();return zoomToHero(Math.max(3,ui.zoom));}
  if(!e.key.startsWith('Arrow')||ui.before||ui.mode==='show')return;const keys=selectedKeys();if(!keys.length)return;e.preventDefault();e.stopPropagation();
  const n=e.shiftKey?10:e.altKey?.1:1,dx=e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0,dy=e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0,id=ui.hero;
  if(ui.mode==='sprite'){const p=poseOf(id),g=spriteGeo(id),scale=current(`sprite.${id}.${p}.scale`),cast=g?.cast||145;if(dx)put(`sprite.${id}.${p}.foot`,current(`sprite.${id}.${p}.foot`)-dx/(cast*scale));if(dy)put(`sprite.${id}.${p}.y`,current(`sprite.${id}.${p}.y`)+dy);}
  else{const key=keys[0],b=current(key);put(key,{...b,x:b.x+dx,y:b.y+dy});}
  live();panel();},true);
 addEventListener('resize',()=>requestAnimationFrame(()=>{syncLossGlitch();handles();}));

 // ── 시작 ────────────────────────────────────────────────────────────
 restore();pushView();loadScene(QA_SCENARIOS[ui.scene]?ui.scene:FIRST[0]);
 return {ui,changes:()=>changes,payload,jump,put,redraw,force,tempKeys,show};
}
