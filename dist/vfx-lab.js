// 이펙트 시험장 (vfx-lab.html). 게임과 같은 SuppliedVFX·심판 연출을 가짜 전장 위에서 골라 재생한다.
import {SuppliedVFX} from './supplied-vfx.js';
import {judgmentScene,verdictSpark,combineFlash,BEATS} from './judgment-vfx.js';
import {castArt,castPose,spriteFrame,CAST_SPRITES} from './cast-art.js';
import {HEROES} from './engine.js';
import {V2_CARDS} from './cards-v2.js';
import {AJAW_CRUSH_ART,AJAW_ART} from './cast36.js';
import {choreoFor,poseOr} from './choreo.js';
import {demoTabs,DEMO_LOOP} from './vfx-demo.js';

const $=s=>document.querySelector(s),game=$('#game'),ally=$('#ally img'),enemy=$('#enemy img'),hud=$('#hud');
const opt={short:false,calm:false,loop:false};
const vfx=new SuppliedVFX({short:()=>opt.short,glow:()=>.85});
const CAST=['lohen','illuga','jahoda','durin','kinich','lyney','cyno','citlali','ganyu','collei'];
const name=id=>HEROES[id]?.name||id;

// 이펙트 목록: [제목, 설명, 실행 함수(→ 끝나면 풀리는 Promise), 이 이펙트에서 왼쪽에 세울 전투원]
const hit=(kind,o={},on='enemy')=>()=>vfx.play(kind,on==='enemy'?enemy:on==='ally'?ally:game,{from:ally,...o});
// v0.40: 포즈와 순서는 게임과 같은 표(choreo.js)를 따른다
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const act=(hero,key,run)=>async()=>{const sp=choreoFor(hero,key,key==='shield'?{shield:true}:{damage:true});const P=CAST_SPRITES[allyId]?.poses||{};const set=p=>placeAlly(allyId,poseOr(P,p));set(sp.start);
 for(const [at,p,mv] of sp.steps||[])if(typeof at==='number')setTimeout(()=>{if(p)set(p);if(mv)moveAlly(mv);},at);
 try{return await run(sp,set);}finally{for(const [at,p,mv] of sp.steps||[])if(at==='hit'){if(p)set(p);if(mv)moveAlly(mv);}setTimeout(()=>{set('idle');moveAlly('home');},420);}};
const atk=(hero,card,label,desc='')=>[label,cardName(card)+desc,act(hero,card,async sp=>{if(sp.wing)void vfx.play('durin-wing',ally,{hero});return hit('spear',{hero,card})();}),null,'attack'];
const cardName=k=>{const c=Object.values(V2_CARDS).find(c=>c.key===k);return c?`카드 「${c.name}」`:'';};
const groups=[];
const CARDS={
 lohen:[['창 찌르기 (근)','l_strike'],['얼음 화살 (원)','l_pierce'],['단검 베기 (근)','l_breach']],
 illuga:[['등불 휘두르기 (근)','i_strike']],
 jahoda:[['기습 (근)','j_strike'],['독 묻은 다트 (원)','j_dart']],
 durin:[['용의 발톱 (근)','d_strike'],['흑염의 날개 (원)','d_wave'],['잿빛 소나기 (원)','d_cinder'],['낙성의 불길 (원)','d_comet'],['타다 남은 불티 (원)','d_resonance']],
 kinich:[['추적 사격 (원)','k_shot'],['정글 질주 (근)','k_dash'],['비늘 포격 (원·분쇄)','k_cannon'],['맹렬한 주먹 (원·분쇄)','k_fist']],
 lyney:[['소품 화살 (원)','y_arrow'],['지팡이 묘기 (근)','y_cane'],['대마술 · 불꽃 쇼 (원)','y_show'],['커튼콜 (원)','y_curtain']],
 cyno:[['창 찌르기 (근)','c_thrust'],['검은 발톱 (근)','c_claw']],
 citlali:[['흑요석 파편 (원)','ct_shard'],['흑요석 비 (원 · 전체)','ct_rain']],
 ganyu:[['서리 화살 (원)','g_arrow'],['되갚는 화살 (원)','g_repay'],['서리꽃 개화 (원 · 전체)','g_bloom']],
 collei:[['덤불 사격 (원)','co_shot'],['가시 화살 (원)','co_thorn'],['쿠일레인 안바르 (원)','co_boomerang'],['숲의 일제사격 (원 · 전체)','co_volley']],
};
const PARTNERS={lohen:[['바르카','varka']],illuga:[['플린스','flins']],jahoda:[['네페르','nefer']],durin:[],kinich:[['말라니','mualani'],['카치나','kachina']],lyney:[['리넷','lynette']],cyno:[['타이나리','tighnari']],citlali:[['올로룬','ororon']],ganyu:[['각청','keqing']],collei:[['엠버','amber']]};
const partnerRun=(id,pid)=>pid==='varka'?hit('wind-cleave',{hero:id}):pid==='lynette'?hit('partner-self',{hero:id,partner:'lynette'},'ally'):hit('partner',{hero:id,partner:pid});
// 일루가 보호막: 게임과 같은 순서
const illugaShield=card=>act('illuga',card,async()=>{if(card==='i_watch'){void vfx.play('illuga-light',ally,{hero:'illuga'});await vfx.play('illuga-bird-orbit',ally,{hero:'illuga',span:260});}else{void vfx.play('illuga-light',ally,{hero:'illuga'});await wait(240);}return vfx.play('guard',ally,{hero:'illuga',shield:true,card});});
const ULT={
 lohen:['필살기 (근)','어둠 → 결정이 꽂힘 → 두 창 교차 → 폭발',act('lohen','ult',()=>hit('spear',{hero:'lohen',ultimate:true})())],
 illuga:['필살기 (보호막)','어둠 → 금빛 새가 하늘로 → 밝아짐 → 금빛 보호막',act('illuga','ult',async()=>{void vfx.play('illuga-ult',ally,{hero:'illuga'});await wait(1050);return vfx.play('guard',ally,{hero:'illuga',shield:true});})],
 jahoda:['필살기','몸에 두르는 분홍-청록 기운 (중간에 draw)',act('jahoda','ult',()=>hit('jahoda-aura',{hero:'jahoda'},'ally')())],
 durin:['필살기 (원)','어둠 → 날개 펼침·펄럭 → 곧게 떨어지는 불 → 발 앞 폭발',act('durin','ult',()=>{void vfx.play('durin-wing',ally,{hero:'durin',big:true});return hit('spear',{hero:'durin',ultimate:true})();})],
 kinich:['필살기 = 모드 전환','분쇄 아쥬 켜기·끄기',act('kinich','ult',()=>kinichMode())],
 lyney:['필살기 (원)','어둠 → 스포트라이트 → 0.2초 뒤 draw → 어둠이 걷히며 펑',act('lyney','ult',async(sp,set)=>{void vfx.play('lyney-spot',ally,{hero:'lyney'});setTimeout(()=>set('draw'),450);await wait(720);return hit('spear',{hero:'lyney',ultimate:true})();})],
 cyno:['필살기 (원)','번개 + 시간차 낙뢰 셋',act('cyno','ult',()=>hit('spear',{hero:'cyno',ultimate:true})())],
 // v0.55 §14: 컷신 전에 이펙트부터 따로 본다
 citlali:['필살기 「밤의 수호 주문」','밤하늘 원호에 별이 하나씩 → 별이 내려앉으며 따뜻한 고리 → 별빛 회복',act('citlali','ult',async()=>{await vfx.play('citlali-ult',ally,{hero:'citlali'});return vfx.play('star-heal',ally,{hero:'citlali',big:true});})],
 ganyu:['필살기 「강림한 기린」','발치 서리 문양 고리 → 큰 얼음 연꽃 → 보호막 → 서리꽃 폭발',act('ganyu','ult',async()=>{await vfx.play('ganyu-ult',ally,{hero:'ganyu'});void vfx.play('guard',ally,{hero:'ganyu',shield:true});return hit('frost-bloom',{hero:'ganyu',big:true})();})],
 collei:['필살기 「쿠일레인 안바르 · 귀환」','큰 부메랑이 적 쪽을 한 바퀴 → 덩굴 표식 → 퍼지는 고리',act('collei','ult',async()=>{await hit('collei-ult',{hero:'collei'})();return hit('vine-snare',{hero:'collei'})();})],
};
for(const id of CAST){const items=[];
 for(const [label,card] of CARDS[id])items.push(atk(id,card,label));
 if(id==='illuga')items.push(['빛의 응수 (근)','되비추는 빛을 거꾸로 감고(buff) → 달려들어 attack1',act('illuga','i_riposte',async(sp,set)=>{set('buff');await vfx.play('illuga-mirror-rev',ally,{hero:'illuga'});set('attack1');return hit('spear',{hero:'illuga',card:'i_riposte'})();})]);
 if(id==='kinich')items.push(['고리 선회 (원→근)','멀리서 쏘고 → 다가가 guard → attack2로 두 번 터짐',act('kinich','k_loop',async(sp,set)=>{await hit('spear',{hero:'kinich',card:'k_loop',stage:'far'})();set('guard');await wait(170);set('attack2');await hit('spear',{hero:'kinich',card:'k_loop',stage:'close'})();await wait(110);return hit('spear',{hero:'kinich',card:'k_loop',stage:'close'})();})]);
 items.push([ULT[id][0],ULT[id][1],ULT[id][2]]);
 if(id==='illuga'){items.push(['보호막 · 등불 밝히기','빛(본인) + 보호막 (새 없음)',illugaShield('i_guard')],['보호막 · 꺼지지 않는 등대','금빛 새가 아군 구역을 두 바퀴 → 보호막',illugaShield('i_watch')],['보호막 · 되비추는 빛','막 위를 도는 거울 조각',illugaShield('i_counter')],['필살기 · 되비춤','적이 칠 때 되받아치는 필살기 공격 (일루가 포즈 없음)',hit('spear',{hero:'illuga',ultimate:true,reflect:true})]);}
 else items.push(['보호막',`${name(id)} 보호막`,act(id,'shield',()=>hit('guard',{hero:id,shield:true},'ally')())]);
 if(id==='citlali')items.push(['회복 · 별빛','회복 카드: 발치에서 별이 떠오름',act(id,'ct_bless',()=>hit('star-heal',{hero:id},'ally')())],['별가루 발동','별가루 3: 더 큰 별 + 고리',act(id,'ct_fest',()=>hit('star-heal',{hero:id,big:true},'ally')())]);
 if(id==='ganyu')items.push(['반격','감우가 맞을 때 되쏘는 작은 얼음 화살',hit('ganyu-counter',{hero:id})],['서리꽃 폭발','서리꽃 3: 적마다 얼음 연꽃',hit('frost-bloom',{hero:id,big:true})],['대신 맞기','동료 둘레 보호막(감우 색)',act(id,'g_qilin',()=>hit('guard',{hero:id,shield:true},'ally')())]);
 if(id==='collei')items.push(['위축 · 덩굴 올가미','대상 둘레를 덩굴이 감아 오름',act(id,'co_vine',()=>hit('vine-snare',{hero:id})())],['바론 버니','엠버 지원 · 적의 공격을 대신 받는 토끼 인형',hit('baron-bunny',{hero:id})]);
 if(id==='jahoda')items.push(['버프 · 태엽 감기','행동력 +1: 발밑 톱니',act(id,'j_wind',()=>hit('rally',{hero:id,card:'j_wind'},'ally')())],['버프 · 행동 지원','행동력 +2: 두 겹 톱니 + 물결',act(id,'j_energy',()=>hit('rally',{hero:id,card:'j_energy'},'ally')())],['버프 · 예비 동력','다음 턴 행동력 (draw)',act(id,'j_reserve',()=>hit('focus',{hero:id,card:'j_reserve'},'ally')())],['버프 · 재정비','뽑고 버리기 (draw)',act(id,'j_draw',()=>hit('focus',{hero:id,card:'j_draw'},'ally')())]);
 for(const [pn,pid] of PARTNERS[id])items.push([`파트너 · ${pn}`,`${pn}의 지원`,partnerRun(id,pid)]);
 if(id==='cyno')items.push(
  ['심판 (근)',`어둠 → 눈 → 검은 원 → 금빛 눈 팟 + 낙뢰 (${BEATS.end}초)`,act('cyno','c_judgment',async(sp,set)=>{const sc=judgmentScene({target:enemy,short:opt.short,calm:opt.calm});setTimeout(()=>set('attack1'),BEATS.strike*1000-170);setTimeout(()=>set('guard'),BEATS.strike*1000-50);return sc.done;}),'judgment'],
  ['죄 발동','손에 있는 「죄」가 저절로 발동 (attack1)',act('cyno','sin',()=>verdictSpark(enemy,{part:'sin',short:opt.short}))],
  ['명계 발동','손에 있는 「명계」가 저절로 발동 (guard)',act('cyno','dark',()=>verdictSpark(enemy,{part:'dark',short:opt.short}))],
  ['결합 별빛','작은 빛 0.3초 → 큰 빛',()=>{const r=game.querySelector('.cards').getBoundingClientRect();return combineFlash(r.left+r.width/2,r.top+r.height*.4,{short:opt.short});}]);
 groups.push({title:name(id),icon:castArt(id,'portrait'),hero:id,items});}
groups.push({title:'적',hero:'lohen',items:[
 ['심연 타격','심연 적이 아군을 침',hit('abyss-hit',{},'ally')],['천공 타격','천공 적이 아군을 침',hit('celestial-hit',{},'ally')],
 ['심연 충전','심연 적의 큰 공격 준비',hit('abyss-charge')],['천공 충전','천공 적의 큰 공격 준비',hit('celestial-charge')],
 ['적 보호막','심연 적 보호막',hit('guard',{shield:true,enemy:true})],['막기','보호막이 공격을 막음',hit('guard-hit',{},'ally')],
 ['소멸','적이 쓰러져 재가 됨',hit('dissolve')]]});
groups.push({title:'공용',hero:'illuga',items:[
 ['격려·집중','버프 반짝임',hit('focus',{},'ally')],['회복','회복 반짝임',hit('recover',{},'ally')],['생명의 불꽃','거점 회복: 몸 둘레를 맴도는 불빛',hit('flame-heal',{},'ally')],
 ['바람 가르기','바르카 지원',hit('wind-cleave')],
 ['클리어','전투 승리 (게임처럼 0.65배)',()=>vfx.play('victory',game,{scale:.65})],
 ['시간 되감기','원본 묶음 이펙트 (손대지 않음)',hit('time-rewind',{},'ally')]]});
// 키니치 모드 전환: 픽셀 조각 + 분쇄 아쥬가 뒤에 뜬다
let crushImg=null;
async function kinichMode(){const on=!crushImg;if(crushImg){crushImg.remove();crushImg=null;}else{crushImg=document.createElement('img');crushImg.src=AJAW_CRUSH_ART;crushImg.className='lab-ajaw';$('#ally').prepend(crushImg);}companion('kinich');return vfx.play('kinich-mode',ally,{hero:'kinich',mode:on?'crush':'chase'});}
// v0.56 §11: 이펙트 데모(28판) 표의 모든 항목 — 게임과 같은 연결(vfx-demo.js)로 그리고, 시간 막대로 한 장면씩 넘긴다.
const DEMO_HERO={'일루가':'illuga','사이노':'cyno','감우':'ganyu','로엔':'lohen','리니':'lyney','두린':'durin','야호다':'jahoda','시틀라리':'citlali','콜레이':'collei'};
const demoGroups=demoTabs().map(g=>({title:'데모 · '+g.who,hero:DEMO_HERO[g.who]||'lohen',demo:true,items:g.items.map(it=>[it.title,it.desc+' · '+it.name,()=>vfx.play('demo-raw',it.self?ally:enemy,{name:it.name,from:ally}),'demo',it])}));
groups.unshift(...demoGroups);
// ---------- 목록 그리기 ----------
let current=null,token=0;
const list=$('#list');
groups.forEach((g,gi)=>{const d=document.createElement('details');if(gi===0)d.open=true;d.innerHTML=`<summary>${g.icon?`<img src="${g.icon}" alt="">`:''}${g.title}</summary>`;
 g.items.forEach(([label,desc,run,mode,demo])=>{const b=document.createElement('button');b.className='fx';b.innerHTML=`${label}<small>${desc}</small>`;b.onclick=()=>select({label,desc,run,mode,demo,hero:g.hero,group:g.title},b);d.append(b);});list.append(d);});

function select(item,btn){document.querySelectorAll('.fx.on').forEach(n=>n.classList.remove('on'));btn.classList.add('on');current=item;setAlly(item.hero);$('#scrub').classList.toggle('show',item.mode==='judgment');$('#dscrub').classList.toggle('show',item.mode==='demo');play();}
// v0.39: 게임과 같은 크기·발 위치로 세운다 (정사각형 그림 한 변 = 146px × 배율, 발이 자리 가운데).
let allyId='cyno';
function placeAlly(id,pose='idle'){const f=spriteFrame(id,pose);ally.src=pose==='idle'?castArt(id,'battle'):castPose(id,pose);ally.style.height=`calc(146px*${f.scale}*var(--scale))`;ally.style.translate=`calc((.5 - ${f.foot})*146px*${f.scale}*var(--scale)) 0`;ally.style.setProperty('--foot-x',f.foot);ally.style.setProperty('--cast-px','146px');ally.style.setProperty('--nudge','0');}
let liftAnim=null;function moveAlly(kind){const box=$('#ally');if(kind==='recoil'){box.animate([{translate:'0 0'},{translate:'-16px 0',offset:.3},{translate:'0 0'}],{duration:240,composite:'add'});return;}
 const to={lift:'-20px -14px',liftHigh:'-30px -26px',home:'0 0',homeSlow:'0 0'}[kind];if(!to)return;const from=liftAnim?getComputedStyle(box).translate:'0 0';liftAnim?.cancel();liftAnim=box.animate([{translate:from==='none'?'0 0':from},{translate:to}],{duration:kind==='homeSlow'?520:220,fill:'forwards',easing:'cubic-bezier(.2,.8,.3,1)'});}
// 추적 모드 아쥬 (분쇄 모드면 분쇄 아쥬)
let compImg=null;function companion(id){compImg?.remove();compImg=null;if(id==='kinich'&&!crushImg){compImg=document.createElement('img');compImg.src=AJAW_ART;compImg.className='lab-ajaw-small';$('#ally').prepend(compImg);}}
function setAlly(id){allyId=id;placeAlly(id);$('#ally span').textContent=name(id);if(id!=='kinich'&&crushImg){crushImg.remove();crushImg=null;}companion(id);}
// 공격·필살기는 게임처럼 잠깐 공격 포즈로 바꾼다
function posed(run,pose){return async()=>{const P=CAST_SPRITES[allyId]?.poses||{};const p=P[pose]?pose:P.attack1?'attack1':null;if(p)placeAlly(allyId,p);try{return await run();}finally{setTimeout(()=>placeAlly(allyId),420);}};}
function clearAll(){vfx.clear();document.querySelectorAll('.judgment-vfx').forEach(n=>n.remove());}
async function play(){if(!current)return;const my=++token;clearAll();const t0=performance.now();hud.innerHTML=`<b>${current.group} · ${current.label}</b> — ${current.desc}`;
 try{await current.run();}catch(e){hud.textContent='오류: '+e.message;console.error(e);return;}
 if(my!==token)return;const ms=Math.round(performance.now()-t0);hud.innerHTML=`<b>${current.group} · ${current.label}</b> — ${current.desc} · 게임이 다음 동작으로 넘어가는 시점 ${ms}ms`;
 if(opt.loop&&my===token)setTimeout(()=>{if(my===token)play();},1400);}

// ---------- 조작 ----------
const pick=(sel,fn)=>document.querySelectorAll(sel+' button').forEach(b=>b.onclick=()=>{document.querySelectorAll(sel+' button').forEach(n=>n.classList.toggle('on',n===b));fn(b);});
pick('#speeds',b=>window.__lab.setScale(+b.dataset.s));
pick('#bgs',b=>{const v=b.dataset.bg;game.style.background=v.startsWith('#')?v:`#1a1428 url(${v}) center/cover no-repeat`;game.querySelector('.shade').style.display=v.startsWith('#')?'none':'';});
pick('#sizes',b=>{const m=b.dataset.size==='mobile';game.classList.toggle('mobile',m);game.style.setProperty('--scale',m?'.66':'1');});
$('#step').onclick=()=>{if(window.__lab.scale!==0){window.__lab.setScale(0);document.querySelectorAll('#speeds button').forEach(n=>n.classList.toggle('on',n.dataset.s==='0'));}window.__lab.step(1000/24);};
$('#again').onclick=play;
$('#loop').onclick=e=>{opt.loop=!opt.loop;e.target.textContent=opt.loop?'반복 켬':'반복 끔';e.target.classList.toggle('on',opt.loop);if(opt.loop)play();};
$('#short').onchange=e=>{opt.short=e.target.checked;};
$('#calm').onchange=e=>{opt.calm=e.target.checked;};
// 심판 장면 고정
$('#T').oninput=e=>{const T=+e.target.value;$('#Tv').textContent=T.toFixed(2)+'초';token++;clearAll();judgmentScene({target:enemy,calm:opt.calm}).still(T);hud.innerHTML=`<b>심판</b> — ${T.toFixed(2)}초 장면`;};
addEventListener('resize',()=>{if(current?.mode==='judgment'&&!opt.loop)return;});
// 데모 이펙트 장면 고정: 그 시각 한 장면만 (데모 페이지의 시간 막대와 같은 ms)
function demoStill(ms){if(current?.mode!=='demo')return;const it=current.demo;token++;clearAll();$('#Dv').textContent=`${ms} ms · ${Math.round(ms*.06)}f`;const my=token;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(my===token)vfx.cel.still('demo-raw',it.self?ally:enemy,{name:it.name,from:ally},ms/1000);}));hud.innerHTML=`<b>${current.group} · ${current.label}</b> — ${it.name} · ${ms}ms`;}
$('#D').max=String(Math.round(DEMO_LOOP*1000));$('#D').oninput=e=>demoStill(+e.target.value);
$('#Dprev').onclick=()=>{const r=$('#D');r.value=String(Math.max(0,+r.value-17));demoStill(+r.value);};$('#Dnext').onclick=()=>{const r=$('#D');r.value=String(Math.min(+r.max,+r.value+17));demoStill(+r.value);};
window.__demoStill=(group,label,ms)=>{const g=groups.find(x=>x.title===group),i=g?.items.findIndex(x=>x[0]===label);if(i==null||i<0)return false;const btn=[...document.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.trim()===group).querySelectorAll('.fx')[i];btn.click();token++;clearAll();$('#D').value=String(ms);demoStill(ms);return true;};
setAlly('cyno');document.querySelector('#bgs button.on').click();
// 주소에 #이펙트이름 을 붙이면 바로 재생 (예: vfx-lab.html#사이노/심판)
const want=decodeURIComponent(location.hash.slice(1));if(want){const [g,l]=want.split('/');const btn=[...document.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.trim()===g)?.querySelectorAll('.fx');const i=groups.find(x=>x.title===g)?.items.findIndex(x=>x[0]===l);if(btn&&i>=0)btn[i].click();}
