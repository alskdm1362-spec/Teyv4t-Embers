// v0.50 §3 편집 모드의 「연출」 분류 — 필살기 카메라 키(§3-2)와 이펙트 시작 위치(§3-4).
// layout-edit.js가 부른다(?qa=1&edit=1에서만). 값은 등록부(camera.<전투원>.ult · fx.<키>.at/dx/dy)로만 읽고 쓴다.
// 화면 아래 가로 타임라인: 기준 순간 세로선 · 컷인이 가리는 회색 띠 · 키 ◆ · 재생 머리 · 줌 값 그래프.
import {cutscenePlan,cutsceneMs} from './ult-cutscene.js';
import {HEROES} from './engine.js';
import {CAMERA_ANCHORS,ANCHOR_NAMES,CAMERA_FOCI,FOCUS_NAMES,CAMERA_EASES,EASE_NAMES,ZOOM_MIN,ZOOM_MAX,FRAME_MS,DEFAULT_TRACK,copyTrack,prepareTrack,cameraTransform,applyCameraDom,gameBox,roundTrack} from './ult-camera.js';
import {cameraTrack,FX_KEYS,FX_AT,fxDefaultAt,fxTune,tunable} from './layout-tuning.js';
import {installTimeWarp} from './time-warp.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const PARTNER={lohen:'varka',durin:'albedo',illuga:'flins',jahoda:'nefer',kinich:'mualani',lyney:'lynette',cyno:'tighnari',citlali:'ororon',ganyu:'keqing',collei:'amber'};
const CARD_KIND={lohen:'spear',durin:'arcane-wave',illuga:'counter',jahoda:'feint'};
const ULT_KIND={lohen:'frost-finisher',durin:'arcane-wave',illuga:'counter',jahoda:'feint',kinich:'spear',lyney:'arcane-wave',cyno:'frost-finisher',citlali:'citlali-ult',ganyu:'ganyu-ult',collei:'collei-ult'};
const SUPPORT_KIND={lohen:'wind-cleave',durin:'veil',illuga:'night-thrust',jahoda:'venom-mark',kinich:'wind-cleave',lyney:'veil',cyno:'venom-mark',citlali:'partner',ganyu:'partner',collei:'partner'};
const fxLabel=key=>key.endsWith('_ult')?'필살기':key.endsWith('_support')?'지원':key;

export function createShowEditor(x){
 // x = {app, ui, put, current, orig, toast, redraw, gameScale}
 const warp=installTimeWarp(window),cam=()=>x.app.motion.ultCam;
 const st={sub:'camera',speed:1,view:'frame',tau:0,playing:false,live:null,rec:{},sel:-1,clip:null,fxKey:null,fxPlaying:false,scrubbing:false,drag:null};
 const key=()=>`camera.${x.ui.hero}.ult`,track=()=>x.current(key())||copyTrack(cameraTrack(x.ui.hero));
 // ── 연출 정보(기준 순간 · 기준점) ─────────────────────────────────────
 /** 지금 장면에서 이 전투원의 필살기를 쓰면: 타격 수 · 첫 대상 · 컷인 유무 (게임 규칙은 복제본에서만 돈다) */
 function predict(hero){const prep=prepareFor(hero);let r=null;try{r=x.app.previewAction({type:'ultimate',hero,target:firstEnemy()},prep);}catch{}const ev=r?.events||[];
  const effects=ev,hits=[];{let part=null;for(const e of effects){if(e.type==='verdictProc')part=1;else if(e.type==='damage'){if(part){part=null;continue;}hits.push(e);}}}
  const repeat=hits.some((e,i)=>hits.slice(0,i).some(h=>h.enemy===e.enemy)),mode=ev.find(e=>e.type==='mode');
  return {hits:hits.length,target:hits[0]?.enemy,repeat,cutin:hero!=='kinich'||!!mode?.first};}
 const firstEnemy=()=>x.app.getState()?.battle?.enemies?.find(e=>e.hp>0)?.id;
 const unitOf=el=>el?.querySelector?.('.sprite')||el;
 function refsFor(hero){const p=predict(hero),M=x.app.motion;const cs=cutscenePlan(hero,hero==='kinich'?((x.app.getState?.()||window.__embersQa?.getState?.()||{}).battle?.kmode==='crush'?'chase':'crush'):undefined);return {hero,cutin:p.cutin,cutinMs:cs?cutsceneMs(cs):undefined,hits:p.hits,spread:p.repeat?100:0,caster:unitOf($(`[data-ally="${hero}"]`)),target:p.target?unitOf($(`[data-enemy="${p.target}"]`)):null,enemies:$$('.enemy').map(unitOf),allies:$$('.fighter[data-ally]').filter(n=>!n.classList.contains('retired')).map(unitOf),_M:M};}
 /** 미리보기 정보: 예정 시각표 S, 기준점, 줌 상한. 재생한 적이 있으면 그때의 표와 타격 순간. */
 let pv=null;
 const sceneBg=()=>getComputedStyle($('#game')).getPropertyValue('--scene-bg').match(/url\(['"]?([^'")]+)/)?.[1]||'';
 function preview(force=false){const hero=x.ui.hero;if(!hero||!$('.battle-field'))return pv=null;if(!force&&pv?.hero===hero&&pv.trackJson===JSON.stringify(track())&&pv.refs.caster?.isConnected&&pv.m.bg===sceneBg())return pv;
  const refs=refsFor(hero),m=cam().measure(refs);if(!m)return pv=null;const tr=track(),S=st.rec[hero]?.S||cam().schedule(tr,refs),hitTaus=st.rec[hero]?.hitTaus||[];
  pv={hero,refs,m,S,hitTaus,trackJson:JSON.stringify(tr),plan:prepareTrack(tr,S,m.focusAt,m.cap)};return pv;}
 const range=()=>{const p=preview();if(!p)return 3000;return Math.max(p.S.end,p.plan.last,...(p.hitTaus||[]))+400;};
 // ── 카메라를 화면에 ────────────────────────────────────────────────────
 function valueAt(tau){const p=preview();if(!p)return null;const v=p.plan.at(tau),t=cameraTransform(v,p.m.view);return {...v,...t};}
 function showAt(tau){st.tau=Math.max(0,tau);const live=cam().run;
  if(live){cam().manual=st.tau;cam().hold=st.view!=='apply';cam()._apply();if(st.view!=='apply')applyCameraDom(null);}
  else{const v=valueAt(st.tau);applyCameraDom(st.view==='apply'?v:null);}
  draw();}
 function leave(){cam().manual=null;cam().hold=false;if(!cam().run)applyCameraDom(null);hideTimeline();}
 // ── 필살기 재생 ───────────────────────────────────────────────────────
 function prepareFor(hero){return s=>{if(!s.battle)return;s.support=Math.max(3,s.support||0);s.battle.ultimates={};if(!s.party.includes(hero))s.party[0]=hero;const h=s.heroes[hero];if(h){h.breakdown=null;h.retired=false;}if(hero==='kinich'){s.battle.modeSwitched=false;s.battle.modeLeft=1;}s.battle.chooseDiscard=null;s.battle.pickDraw=null;};}
 async function playUlt(){const hero=x.ui.hero;if(!hero)return;if(st.playing||x.app.busy())return x.toast('연출이 끝난 뒤 다시 누르세요.');
  st.playing=true;st.live=null;cam().manual=null;cam().hold=st.view!=='apply';warp.begin(st.speed);x.app.motion.onCamera=onCamera;draw();
  try{await x.app.playAction({type:'ultimate',hero,target:firstEnemy()},prepareFor(hero));}catch(e){x.toast(e.message||String(e));}
  finally{warp.end();st.playing=false;cam().hold=false;cam().manual=null;x.app.motion.onCamera=null;pv=null;x.redraw();showAt(st.tau);}}
 function onCamera(kind,r,a){if(kind==='begin'){st.live=r;st.rec[r.hero]={S:{...r.S},hitTaus:[]};pv=null;}
  if(kind==='contact'&&st.rec[r.hero])st.rec[r.hero].hitTaus=[...r.hitTaus];
  if(kind==='frame'&&cam().manual==null){st.tau=r.now.tau;drawLive();}
  if(kind==='end'||kind==='stop'){if(st.rec[r.hero])st.rec[r.hero].hitTaus=[...r.hitTaus];st.live=null;}}
 function togglePlay(){if(!st.playing){if(st.sub==='fx')return playFx();return playUlt();}if(warp.paused){cam().manual=null;warp.resume();}else warp.pause();draw();}
 function setSpeed(s){st.speed=s;if(warp.on)warp.setSpeed(s);draw();}
 function stepFrame(dir){if(dir>0&&st.playing&&warp.paused&&cam().manual==null){warp.step(FRAME_MS);setTimeout(draw,0);return;}showAt(st.tau+dir*FRAME_MS);}
 // ── 이펙트 위치(§3-4): 이펙트만 재생(상태 변화 없음) ─────────────────────
 function fxSetup(fk=st.fxKey){const hero=x.ui.hero,M=x.app.motion,caster=unitOf($(`[data-ally="${hero}"]`)),enemyEl=$$('.enemy').find(n=>n.style.opacity!=='0'),enemy=unitOf(enemyEl);
  const ult=fk.endsWith('_ult'),sup=fk.endsWith('_support'),card=ult||sup?null:fk;
  if(fk==='illuga_ult')return {kind:'illuga-ult',anchor:caster,opts:{hero,fxKey:fk}};
  if(fk==='kinich_ult')return {kind:'kinich-mode',anchor:caster,opts:{hero,mode:'chase',fxKey:fk}};
  // v0.55 §14: 신규 3인 필살기 이펙트(컷신 전) — 시틀라리 · 감우는 몸 쪽, 콜레이는 적 쪽
  if(fk==='citlali_ult'||fk==='ganyu_ult')return {kind:hero+'-ult',anchor:caster,opts:{hero,fxKey:fk}};
  if(fk==='collei_ult')return {kind:'collei-ult',anchor:enemy,opts:{hero,fxKey:fk}};
  const partner=sup?PARTNER[hero]:null,kind=ult?ULT_KIND[hero]:sup?(['flins','nefer','mualani','kachina','lynette','tighnari','ororon','keqing','amber'].includes(partner)?'partner':SUPPORT_KIND[hero]):(CARD_KIND[hero]||'spear');
  return {kind,anchor:enemy,opts:{from:caster,hero,card,partner,ultimate:ult,index:0,scale:ult?1.3:1,strength:ult?2:1,fxKey:fk}};}
 /** ✛ 이펙트 시작점(화면 좌표): 계획의 기준점 + dx · dy */
 function fxPoint(fk=st.fxKey){if(!fk)return null;const s=fxSetup(fk);if(!s.anchor)return null;const cel=x.app.motion.vfx.cel,t=fxTune(fk),box=gameBox();let p;
  if(cel.has(s.kind,{...s.opts,sprite:s.anchor.classList?.contains('sprite')})){const at=t.at||x.current(`fx.${fk}.at`)||fxDefaultAt(fk);p=cel.point(s.anchor,at);}else{const r=s.anchor.getBoundingClientRect();p={x:r.left+r.width/2,y:r.top+r.height*.53};}
  return {x:p.x+t.dx*box.k,y:p.y+t.dy*box.k};}
 async function playFx(){const fk=st.fxKey;if(!fk||st.fxPlaying)return;const s=fxSetup(fk);if(!s.anchor)return x.toast('적이 있는 전투 장면에서 재생하세요.');st.fxPlaying=true;st.playing=true;warp.begin(st.speed);draw();
  try{await x.app.motion.effect(s.kind,s.anchor,s.opts);const cel=x.app.motion.vfx.cel;await new Promise(res=>{const poll=()=>{if(!Object.values(cel.layers).some(L=>L.running)&&!x.app.motion.vfx.effects.size)return res();setTimeout(poll,50);};poll();});}
  catch(e){x.toast(String(e.message||e));}finally{warp.end();st.fxPlaying=false;st.playing=false;draw();}}
 // ── 키 고치기 ──────────────────────────────────────────────────────────
 const sortKeys=(tr,S)=>{tr.keys=tr.keys.map((k,i)=>({k,i,t:(S[k.at]??0)+k.ms})).sort((a,b)=>a.t-b.t||a.i-b.i).map(o=>o.k);return tr;};
 function putTrack(tr,push=true){const p=preview(),S=p?.S;if(S){const sel=st.sel>=0?tr.keys[st.sel]:null;sortKeys(tr,S);st.sel=sel?tr.keys.indexOf(sel):-1;}x.put(key(),roundTrack(tr),push);pv=null;cam().refresh();if(!push)return;x.redraw();}
 const before=(S,tau)=>{let best='start';for(const a of CAMERA_ANCHORS)if((S[a]??Infinity)<=tau+.5&&S[a]>=(S[best]??0))best=a;return best;};
 function addKey(){const p=preview();if(!p)return;const tr=track(),v=p.plan.at(st.tau),prev=[...p.plan.keys].reverse().find(k=>k.t<=st.tau)||p.plan.keys[0],focus=prev?.focus||'center',f=p.m.fixed[focus]||p.m.fixed.center,at=before(p.S,st.tau);
  const k={at,ms:Math.round(st.tau-p.S[at]),zoom:+Math.min(ZOOM_MAX,Math.max(ZOOM_MIN,v.zoom)).toFixed(2),focus,dx:Math.round(v.x-f.x),dy:Math.round(v.y-f.y),ease:prev?.ease||'smooth',follow:false};tr.keys.push(k);st.sel=tr.keys.length-1;putTrack(tr);x.toast(`키 추가: ${ANCHOR_NAMES[at]} ${k.ms>=0?'+':''}${k.ms}ms`);}
 function delKey(){const tr=track();if(st.sel<0||!tr.keys[st.sel])return;if(tr.keys.length<=1)return x.toast('키가 하나는 있어야 합니다.');tr.keys.splice(st.sel,1);st.sel=Math.min(st.sel,tr.keys.length-1);putTrack(tr);}
 function copyKey(){const tr=track();if(st.sel<0)return;st.clip={...tr.keys[st.sel]};x.toast('키를 복사했습니다.');}
 function pasteKey(){if(!st.clip)return;const p=preview();if(!p)return;const tr=track(),at=before(p.S,st.tau);tr.keys.push({...st.clip,at,ms:Math.round(st.tau-p.S[at])});st.sel=tr.keys.length-1;putTrack(tr);}
 function patchKey(i,patch,push=true){const tr=track();if(!tr.keys[i])return;tr.keys[i]={...tr.keys[i],...patch};st.sel=i;putTrack(tr,push);}
 function selectKey(i){st.sel=i;const p=preview();if(p&&p.plan.keys[i])showAt(p.plan.keys[i].t);x.panel();}
 // ── 패널 ──────────────────────────────────────────────────────────────
 function panelHTML(){const hero=x.ui.hero;if(!hero)return '<p class="le-empty">전투 장면을 고르세요.</p>';
  const tabs=`<div class="le-tabs sh-sub">${[['camera','필살기 카메라'],['fx','이펙트 위치']].map(([k,n])=>`<button type="button" data-sh="sub" data-v="${k}" class="${st.sub===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(st.sub==='fx')return tabs+fxPanel();
  const tr=track(),k=tr.keys[st.sel],p=preview();
  const sel=(name,list,names,v)=>`<select data-sh="key" data-f="${name}">${list.map(o=>`<option value="${o}" ${o===v?'selected':''}>${esc(names[o]||o)}</option>`).join('')}</select>`;
  const num=(name,v,step,min,max)=>`<input type="number" data-sh="key" data-f="${name}" step="${step}" ${min!=null?`min="${min}"`:''} ${max!=null?`max="${max}"`:''} value="${v}">`;
  const keyBox=k?`<div class="sh-key"><h5>키 ${st.sel+1} / ${tr.keys.length}${p?` <em>${Math.round(p.plan.keys[st.sel]?.t??0)}ms</em>`:''}</h5>
   <label class="le-line"><span>언제</span><div class="sh-pair">${sel('at',CAMERA_ANCHORS,ANCHOR_NAMES,k.at)}${num('ms',k.ms,10)}<small>ms</small></div></label>
   <label class="le-line"><span>줌</span><div class="sh-pair">${num('zoom',(+k.zoom).toFixed(2),.01,ZOOM_MIN,ZOOM_MAX)}<small>1.0~1.6${p&&p.m.cap<ZOOM_MAX?` · 이 배경은 ${p.m.cap}까지`:''}</small></div></label>
   <label class="le-line"><span>초점</span>${sel('focus',CAMERA_FOCI,FOCUS_NAMES,k.focus)}</label>
   <label class="le-line"><span>옮기기</span><div class="sh-pair">${num('dx',k.dx,1)}${num('dy',k.dy,1)}<small>게임 px</small></div></label>
   <label class="le-line"><span>다음 키까지</span>${sel('ease',CAMERA_EASES,EASE_NAMES,k.ease)}</label>
   <label class="le-check"><input type="checkbox" data-sh="key" data-f="follow" ${k.follow?'checked':''}> 움직임 따라가기 (이 키만 실시간 위치)</label>
   <div class="le-row"><button type="button" data-sh="del">키 삭제 (Del)</button><button type="button" data-sh="copy">복사</button><button type="button" data-sh="paste" ${st.clip?'':'disabled'}>붙여넣기</button></div></div>`:'<p class="le-hint">타임라인의 ◆를 누르면 그 키를 고칩니다. K = 재생 머리 위치에 키 추가.</p>';
  return tabs+`<p class="le-hint">「필살기 재생」으로 실제 연출을 돌립니다(상태는 그대로). 재생 머리를 끌면 그 순간의 카메라를 봅니다.</p>
   <div class="le-row"><button type="button" class="le-primary" data-sh="play-ult" ${st.playing?'disabled':''}>필살기 재생</button><button type="button" data-sh="add">키 추가 (K)</button></div>
   <div class="le-row sh-view"><button type="button" data-sh="view" data-v="apply" class="${st.view==='apply'?'on':''}">카메라 적용</button><button type="button" data-sh="view" data-v="frame" class="${st.view==='frame'?'on':''}">틀만 보기</button></div>
   ${keyBox}
   <div class="sh-track"><label class="le-check"><input type="checkbox" data-sh="curve" ${tr.curve!==false?'checked':''}> 곡선으로 잇기 (넘치지 않는 곡선)</label>
   <div class="le-row"><button type="button" data-sh="reset-track">기본 트랙으로 되돌리기</button></div>
   <div class="le-row sh-import"><select data-sh="import-from">${Object.keys(HEROES).filter(h=>h!==hero).map(h=>`<option value="${h}">${HEROES[h].name}</option>`).join('')}</select><button type="button" data-sh="import">트랙 가져오기</button></div></div>`;}
 function fxPanel(){const hero=x.ui.hero,keys=FX_KEYS[hero]||[];if(!st.fxKey||!keys.includes(st.fxKey))st.fxKey=keys[0];const fk=st.fxKey,at=x.current(`fx.${fk}.at`),dx=x.current(`fx.${fk}.dx`),dy=x.current(`fx.${fk}.dy`);
  return `<p class="le-hint">카드를 고르고 「카드 연출 재생」(상태 변화 없음) → 느리게 · 멈춤으로 보며 시작점 ✛를 끌어 옮깁니다. 크기 · 색 · 모양 · 시간은 고치지 않습니다.</p>
   <label class="le-line"><span>카드</span><select data-sh="fx-key">${keys.map(k=>`<option value="${k}" ${k===fk?'selected':''}>${esc(fxLabel(k))}${k.includes('_')&&!k.match(/^[a-z]_/)?'':''}</option>`).join('')}</select></label>
   <div class="le-row"><button type="button" class="le-primary" data-sh="play-fx" ${st.playing?'disabled':''}>카드 연출 재생</button></div>
   <label class="le-line"><span>기준점</span><select data-sh="fx-at">${FX_AT.map(a=>`<option value="${a}" ${a===at?'selected':''}>${{body:'몸 (body)',center:'가운데 (center)',feet:'발 (feet)'}[a]}${a===fxDefaultAt(fk)?' · 원래':''}</option>`).join('')}</select></label>
   <label class="le-line"><span>옮기기</span><div class="sh-pair"><input type="number" data-sh="fx-d" data-f="dx" step="1" value="${dx}"><input type="number" data-sh="fx-d" data-f="dy" step="1" value="${dy}"><small>게임 px</small></div></label>
   <p class="le-hint">값은 카메라 이전(배율 1) 기준입니다.</p>`;}
 // ── 타임라인 ──────────────────────────────────────────────────────────
 let tl=null;
 function ensureTimeline(){if(tl?.isConnected)return tl;tl=document.createElement('section');tl.id='le-timeline';tl.setAttribute('aria-label','연출 타임라인');document.body.append(tl);
  tl.addEventListener('pointerdown',onTimelineDown);tl.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(b)act(b.dataset.sh,b);});return tl;}
 function hideTimeline(){tl?.remove();tl=null;$('#le-show-overlay')?.remove();}
 const PAD=56;
 const xOf=(tau,w,T)=>PAD+(tau/T)*(w-PAD*2),tauOf=(px,w,T)=>Math.max(0,(px-PAD)/(w-PAD*2)*T);
 function draw(){if(x.ui.mode!=='show'){hideTimeline();return;}const el=ensureTimeline();el.className=`side-${x.ui.side} ${x.ui.folded?'folded':''}`;
  const p=preview(),w=el.clientWidth||900,T=range(),live=!!cam().run;
  const marks=[];if(p){for(const a of CAMERA_ANCHORS){if(a==='hit1'||a==='hitLast')continue;marks.push([a,p.S[a],ANCHOR_NAMES[a]]);}const hits=p.hitTaus?.length?p.hitTaus:[p.S.hit1,...(p.S.hitLast!==p.S.hit1?[p.S.hitLast]:[])];hits.forEach((t,i)=>marks.push(['hit',t,`타격 ${i+1}`]));}
  const keys=st.sub==='camera'&&p?p.plan.keys:[];
  // 줌 그래프(1.0~1.6): 왔다 갔다 하는 구간이 있으면 눈에 보인다
  let graph='';if(p&&st.sub==='camera'){const pts=[];for(let t=0;t<=T;t+=T/240){const z=p.plan.at(t).zoom;pts.push(`${xOf(t,w,T).toFixed(1)},${(42-(z-1)/(ZOOM_MAX-1)*38).toFixed(1)}`);}graph=`<svg class="sh-graph" viewBox="0 0 ${w} 46" preserveAspectRatio="none"><text x="6" y="10">줌</text><text x="6" y="42">1.0</text><line x1="${PAD}" x2="${w-PAD}" y1="42" y2="42"/><line class="g16" x1="${PAD}" x2="${w-PAD}" y1="4" y2="4"/><polyline points="${pts.join(' ')}"/></svg>`;}
  el.innerHTML=`<div class="sh-bar">
   <button type="button" data-sh="toggle" title="재생 / 멈춤 (Space)">${st.playing&&!warp.paused?'❚❚ 멈춤':'▶ 재생'}</button>
   <span class="sh-speed">${[.25,.5,1].map(s=>`<button type="button" data-sh="speed" data-v="${s}" class="${st.speed===s?'on':''}">${s}×</button>`).join('')}</span>
   <button type="button" data-sh="prev" title="한 프레임 뒤 (,)">◀|</button><button type="button" data-sh="next" title="한 프레임 앞 (.)">|▶</button><button type="button" data-sh="home" title="처음으로 (Home)">⏮</button>
   <span class="sh-now">${Math.round(st.tau)}ms${p&&st.sub==='camera'?` · 줌 ${(valueAt(st.tau)?.zoom||1).toFixed(3)}`:''}${live?' · 재생 중':''}</span>
   <span class="sh-note">${st.scrubbing||(!live&&st.sub==='camera'&&st.tau>0)?'이펙트는 재생 · 느리게로 확인':''}</span>
   <span class="sh-name">${esc(HEROES[x.ui.hero]?.name||'')} · ${st.sub==='camera'?'필살기 카메라':'이펙트 '+esc(fxLabel(st.fxKey||''))}</span></div>
   <div class="sh-lane" data-sh-lane>
    ${p&&p.S.cutinOut>p.S.cutinIn?`<div class="sh-covered" style="left:${xOf(p.S.cutinIn,w,T)}px;width:${xOf(p.S.cutinOut,w,T)-xOf(p.S.cutinIn,w,T)}px"><span>화면 가려짐</span></div>`:''}
    ${marks.map(([a,t,n])=>`<div class="sh-mark ${a}" style="left:${xOf(t,w,T)}px"><span>${n}</span></div>`).join('')}
    ${keys.map((k,i)=>`<i class="sh-key-dot ${i===st.sel?'on':''} ease-${k.ease}" data-sh-key="${i}" style="left:${xOf(k.t,w,T)}px" title="키 ${i+1} · ${ANCHOR_NAMES[k.at]} ${k.ms>=0?'+':''}${k.ms} · 줌 ${(+k.zoom).toFixed(2)} · ${FOCUS_NAMES[k.focus]}"></i>`).join('')}
    <div class="sh-head" data-sh-head style="left:${xOf(st.tau,w,T)}px"></div>
   </div>${graph}`;
  el.dataset.T=T;drawOverlay();}
 function drawLive(){if(!tl?.isConnected){draw();return;}const w=tl.clientWidth||900,T=+tl.dataset.T||range();if(st.tau>T-200){draw();return;}const h=tl.querySelector('[data-sh-head]');if(h)h.style.left=xOf(st.tau,w,T)+'px';const n=tl.querySelector('.sh-now');if(n)n.textContent=`${Math.round(st.tau)}ms · 줌 ${(cam().run?.now?.zoom||1).toFixed(3)} · 재생 중`;drawOverlay();}
 // ── 화면 위: 카메라 틀 · 초점 길 · 이펙트 시작점 ─────────────────────────
 function drawOverlay(){let ov=$('#le-show-overlay');if(!ov){ov=document.createElement('div');ov.id='le-show-overlay';document.body.append(ov);ov.addEventListener('pointerdown',onOverlayDown);}
  const box=gameBox(),G=$('#game')?.getBoundingClientRect();if(!G){ov.innerHTML='';return;}const toScreen=(gx,gy)=>({x:box.left+gx*box.k,y:box.top+gy*box.k});let html='';
  if(st.sub==='camera'){const p=preview();if(p&&st.view==='frame'){const live=cam().run,v=live&&cam().manual==null?live.now:valueAt(st.tau);if(v){const s=v.s,x0=-v.ax/s,y0=-v.ay/s,a=toScreen(x0,y0),W=p.m.view.w/s*box.k,H=p.m.view.h/s*box.k;
    // 초점이 지나가는 길(점선)
    const T=range(),pts=[];for(let t=0;t<=T;t+=40){const q=cameraTransform(p.plan.at(t),p.m.view),c=toScreen(q.fx,q.fy);pts.push(`${c.x.toFixed(1)},${c.y.toFixed(1)}`);}
    html+=`<svg class="sh-path" width="${innerWidth}" height="${innerHeight}"><polyline points="${pts.join(' ')}"/></svg>`;
    html+=`<div class="sh-frame${st.sel>=0?' editable':''}" style="left:${a.x}px;top:${a.y}px;width:${W}px;height:${H}px" ${st.sel>=0?'data-sh-drag="frame"':''}><b>×${s.toFixed(2)}</b>${st.sel>=0?['nw','ne','se','sw'].map(c=>`<i class="sh-corner ${c}" data-sh-drag="zoom" data-c="${c}"></i>`).join(''):''}</div>`;}}}
  if(st.sub==='fx'&&st.fxKey){const pt=fxPoint();if(pt)html+=`<div class="sh-fxpoint" data-sh-drag="fx" style="left:${pt.x}px;top:${pt.y}px" title="이펙트 시작점: 끌어서 옮기기"></div>`;}
  ov.innerHTML=html;}
 // ── 끌기 ──────────────────────────────────────────────────────────────
 function onTimelineDown(e){const lane=e.target.closest('[data-sh-lane]');if(!lane)return;e.preventDefault();const w=tl.clientWidth,T=+tl.dataset.T||range(),r=lane.getBoundingClientRect(),dot=e.target.closest('[data-sh-key]');
  if(dot){const i=+dot.dataset.shKey;selectKey(i);const p=preview(),k0=track().keys[i];st.drag={kind:'key',i,k0,start:track()};
   let moved=false;const t0=(p.S[k0.at]??0)+(+k0.ms||0),px0=xOf(t0,w,T);
   const move=ev=>{const d=ev.clientX-e.clientX;if(!moved&&Math.abs(d)<3)return;moved=true;const tau=tauOf(px0+d,w,T),S=p.S;let at=k0.at,ms=Math.round(tau-S[at]);if(!ev.altKey){for(const a of CAMERA_ANCHORS){const px=Math.abs(xOf(S[a],w,T)-xOf(tau,w,T));if(px<7){at=a;ms=0;break;}}}const tr=track();const k=tr.keys.indexOf(tr.keys[st.sel]);patchKey(k>=0?k:i,{at,ms},false);st.tau=S[at]+ms;draw();};
   const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);if(moved){const now=track();x.commit(key(),st.drag.start,now);}st.drag=null;x.redraw();};addEventListener('pointermove',move);addEventListener('pointerup',up);return;}
  st.scrubbing=true;if(st.playing&&!warp.paused)warp.pause();const move=ev=>showAt(tauOf(ev.clientX-r.left,w,T));move(e);const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);st.scrubbing=false;draw();};addEventListener('pointermove',move);addEventListener('pointerup',up);}
 function onOverlayDown(e){const h=e.target.closest('[data-sh-drag]');if(!h)return;e.preventDefault();const kind=h.dataset.shDrag,box=gameBox(),x0=e.clientX,y0=e.clientY;
  if(kind==='fx'){const fk=st.fxKey,dx0=x.current(`fx.${fk}.dx`),dy0=x.current(`fx.${fk}.dy`),start={dx:dx0,dy:dy0};
   const move=ev=>{x.put(`fx.${fk}.dx`,Math.round(dx0+(ev.clientX-x0)/box.k),false);x.put(`fx.${fk}.dy`,Math.round(dy0+(ev.clientY-y0)/box.k),false);drawOverlay();x.syncFields?.();};
   const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);x.commit(`fx.${fk}.dx`,start.dx,x.current(`fx.${fk}.dx`));x.commit(`fx.${fk}.dy`,start.dy,x.current(`fx.${fk}.dy`));x.redraw();};addEventListener('pointermove',move);addEventListener('pointerup',up);return;}
  const i=st.sel,tr0=track(),k0=tr0.keys[i];if(!k0)return;const p=preview();
  if(kind==='frame'){const move=ev=>{patchKey(i,{dx:Math.round(k0.dx+(ev.clientX-x0)/box.k),dy:Math.round(k0.dy+(ev.clientY-y0)/box.k)},false);showAt(st.tau);x.syncFields?.();};const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);x.commit(key(),tr0,track());x.redraw();};addEventListener('pointermove',move);addEventListener('pointerup',up);return;}
  if(kind==='zoom'){const v=valueAt(st.tau),c={x:box.left+v.fx*box.k,y:box.top+v.fy*box.k},W=p.m.view.w*box.k,H=p.m.view.h*box.k;
   const move=ev=>{const z=Math.min(p.m.cap,ZOOM_MAX,Math.max(ZOOM_MIN,Math.min(W/(2*Math.max(1,Math.abs(ev.clientX-c.x))),H/(2*Math.max(1,Math.abs(ev.clientY-c.y))))));patchKey(i,{zoom:+z.toFixed(2)},false);showAt(st.tau);x.syncFields?.();};
   const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);x.commit(key(),tr0,track());x.redraw();};addEventListener('pointermove',move);addEventListener('pointerup',up);}}
 // ── 조작 ──────────────────────────────────────────────────────────────
 function act(name,el){
  if(name==='sub'){st.sub=el.dataset.v;applyCameraDom(null);x.redraw();}
  else if(name==='toggle')togglePlay();
  else if(name==='speed')setSpeed(+el.dataset.v);
  else if(name==='prev')stepFrame(-1);else if(name==='next')stepFrame(1);else if(name==='home')showAt(0);
  else if(name==='play-ult')playUlt();else if(name==='play-fx')playFx();
  else if(name==='add')addKey();else if(name==='del')delKey();else if(name==='copy')copyKey();else if(name==='paste')pasteKey();
  else if(name==='view'){st.view=el.dataset.v;showAt(st.tau);x.panel();}
  else if(name==='reset-track'){putTrack(copyTrack(DEFAULT_TRACK));x.toast('기본 트랙으로 되돌렸습니다.');}
  else if(name==='import'){const from=$('[data-sh="import-from"]')?.value;if(!from)return;putTrack(copyTrack(x.current(`camera.${from}.ult`)));x.toast(`${HEROES[from].name}의 트랙을 가져왔습니다.`);}
 }
 function onChange(el){const name=el.dataset.sh;
  if(name==='key'){const f=el.dataset.f;let v=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;if(el.type==='number'&&!Number.isFinite(v))return x.panel();
   if(f==='at'){const p=preview(),k=track().keys[st.sel];if(p&&k){const t=p.S[k.at]+k.ms;patchKey(st.sel,{at:v,ms:Math.round(t-p.S[v])});return;}}
   patchKey(st.sel,{[f]:v});}
  else if(name==='curve'){const tr=track();tr.curve=el.checked;putTrack(tr);}
  else if(name==='fx-key'){st.fxKey=el.value;x.redraw();}
  else if(name==='fx-at'){x.put(`fx.${st.fxKey}.at`,el.value);x.redraw();}
  else if(name==='fx-d'){const v=Number(el.value);if(Number.isFinite(v))x.put(`fx.${st.fxKey}.${el.dataset.f}`,v);x.redraw();}
  else return false;return true;}
 function onKey(e){const k=e.key;if(e.target.closest?.('input,select,textarea'))return false;
  if(k===' '){togglePlay();return true;}if(k===','){stepFrame(-1);return true;}if(k==='.'){stepFrame(1);return true;}if(k==='Home'){showAt(0);return true;}
  if(st.sub==='camera'){if(k==='k'||k==='K'){addKey();return true;}if(k==='Delete'||k==='Backspace'){delKey();return true;}
   if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='c'){copyKey();return true;}if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='v'){pasteKey();return true;}
   if(k.startsWith('Arrow')&&st.sel>=0){const n=e.shiftKey?10:1,tr=track(),kk=tr.keys[st.sel];patchKey(st.sel,{dx:kk.dx+(k==='ArrowLeft'?-n:k==='ArrowRight'?n:0),dy:kk.dy+(k==='ArrowUp'?-n:k==='ArrowDown'?n:0)});return true;}}
  if(st.sub==='fx'&&k.startsWith('Arrow')&&st.fxKey){const n=e.shiftKey?10:1,fk=st.fxKey;if(k==='ArrowLeft'||k==='ArrowRight')x.put(`fx.${fk}.dx`,x.current(`fx.${fk}.dx`)+(k==='ArrowLeft'?-n:n));else x.put(`fx.${fk}.dy`,x.current(`fx.${fk}.dy`)+(k==='ArrowUp'?-n:n));x.redraw();return true;}
  return false;}
 /** 바뀐 목록에서 이 값으로 이동 */
 function jump(d){if(d.group==='camera'){st.sub='camera';}else if(d.group==='fx'){st.sub='fx';st.fxKey=d.part;}}
 const selectedKeys=()=>!x.ui.hero?[]:st.sub==='camera'?[key()]:st.fxKey?[`fx.${st.fxKey}.at`,`fx.${st.fxKey}.dx`,`fx.${st.fxKey}.dy`]:[];
 /** 다른 값이 바뀌었거나(되돌리기 등) 장면이 바뀐 뒤 */
 function refresh(){pv=null;cam().refresh();if(!st.playing)showAt(st.tau);else draw();}
 return {st,panelHTML,draw,act,onChange,onKey,jump,refresh,leave,selectedKeys,showAt,playUlt,playFx,addKey,preview:()=>preview(true),warp};
}
