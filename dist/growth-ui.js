/* v0.48 성장 화면 조각: 원정 장비(3택 1 · 비교 창 · 상점), 성유물, 잠재력, 비경, 심층.
   글자와 구조만 만든다. 누르는 일은 app.js가 data-action으로 받는다. */
import {HEROES,EQUIPMENT,heroStats,heroStatsWith,baseStats,gearPrice,saveEntries,scarLimit} from './engine.js';
import {GEAR_SLOTS,GEAR_SLOT_NAME,GEAR_GRADES,gearIcon,gearMainText,gearUsable} from './growth.js';
import {faceArt} from './condition-ui.js';
import {standingArt} from './cast36.js';
import {ENEMY_LOOKS,pickLook,enemyArtPath} from './enemy-looks.js';
import {icon} from './presentation-ui.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(text,action,extra='',cls='')=>`<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
const pct=v=>Math.round(v*100)+'%';

/* ---------------- 원정 장비 ---------------- */
export const STAT_ROWS=[['hp','체력',v=>v],['atk','공격력',v=>v],['def','방어력',v=>v],['cr','치명 확률',pct],['cd','치명 피해',pct]];
export function gearCard(key,{tag='',cls=''}={}){
 const e=EQUIPMENT[key];if(!e)return `<div class="gear-card empty ${cls}"><span class="gear-empty">비어 있음</span></div>`;
 return `<div class="gear-card grade-${e.grade} ${cls}" data-gear="${key}"><span class="gear-art"><img src="${gearIcon(key)}" alt="" draggable="false"></span><div class="gear-text"><small><b class="gear-grade">${GEAR_GRADES[e.grade].name}</b> · ${GEAR_SLOT_NAME[e.slot]}${e.hero?` · <i class="gear-only">${HEROES[e.hero].name} 전용</i>`:''}${tag?` · ${tag}`:''}</small><strong>${esc(e.name)}</strong><em class="gear-main">${gearMainText(key)}</em><p>${esc(e.desc)}</p></div></div>`;
}
export function gearSlots(state,id,{action='',compact=false}={}){
 const h=state.heroes[id];return `<div class="gear-slots ${compact?'compact':''}">${GEAR_SLOTS.map(slot=>{const key=h.equipment[slot],e=EQUIPMENT[key];
  const inner=`<span class="gear-slot-art">${e?`<img src="${gearIcon(key)}" alt="">`:''}</span><span class="gear-slot-text"><small>${GEAR_SLOT_NAME[slot]}</small><strong>${e?esc(e.name):'미장착'}</strong></span>`;
  return action?`<button class="gear-slot ${e?'grade-'+e.grade:'empty'}" data-action="${action}" data-hero="${id}" data-slot="${slot}" ${e?`data-item="${key}"`:'disabled'}>${inner}</button>`:`<div class="gear-slot ${e?'grade-'+e.grade:'empty'}">${inner}</div>`;}).join('')}</div>`;
}
// 3개 중 1개 고르기.
export function gearOfferView(state){
 const offer=state.gearOffer,opts=offer?.options||[];
 return `<section class="gear-offer" data-n="${opts.length}"><header><small>${offer?.source==='event'?'사건의 대가로 얻은 장비':'정예의 전리품'}</small><h2>${opts.length>1?`장비 ${opts.length}개 중 하나를 고르세요`:'장비를 얻었습니다'}</h2></header><div class="gear-offer-row">${opts.map(key=>`<button class="gear-pick" data-action="gear-pick" data-item="${key}">${gearCard(key)}<span class="gear-pick-go">고르기</span></button>`).join('')}</div><footer>${button('두고 간다','gear-skip','','flat')}</footer></section>`;
}
/* 비교 창: 지금 장비와 새 장비를 나란히, 전투원 탭으로 오가며. 수치는 그 장비 하나만 바꿨을 때의 최종 능력치. */
export function gearCompareView(state,{item,hero,pending=false,shop=false}={}){
 const e=EQUIPMENT[item];if(!e)return '';const party=state.party,id=party.includes(hero)?hero:party.find(x=>gearUsable(item,x))||party[0],h=state.heroes[id],cur=h.equipment[e.slot],ok=gearUsable(item,id),same=cur===item;
 const now=heroStats(id,state),next=ok?heroStatsWith(state,id,{equipment:{[e.slot]:item}}):now;
 const tabs=party.map(x=>{const usable=gearUsable(item,x),on=state.heroes[x].equipment[e.slot]===item;return `<button class="gc-tab ${x===id?'current':''}" data-action="gear-cmp-hero" data-hero="${x}" aria-pressed="${x===id}" style="--accent:${HEROES[x].color}"><img src="${faceArt(x,!!state.heroes[x].breakdown)}" alt=""><span><strong>${HEROES[x].name}</strong><small>${!usable?'전용 아님':on?'장착 중':EQUIPMENT[state.heroes[x].equipment[e.slot]]?.name||'미장착'}</small></span></button>`;}).join('');
 const rows=STAT_ROWS.map(([k,label,fmt])=>{const a=now[k],b=next[k],d=Math.round((b-a)*1000)/1000,cls=d>0?'up':d<0?'down':'same',diff=['cr','cd'].includes(k)?Math.round(Math.abs(d)*100)+'%p':Math.abs(d);
  return `<div class="gc-row ${cls}"><dt>${label}</dt><dd class="gc-now">${fmt(a)}</dd><dd class="gc-arrow">→</dd><dd class="gc-next">${fmt(b)}</dd><dd class="gc-diff">${d>0?'▲ '+diff:d<0?'▼ '+diff:'—'}</dd></div>`;}).join('');
 // 가방에 있는 같은 칸 장비도 비교 대상.
 const bag=[...new Set(state.inventory||[])].filter(k=>EQUIPMENT[k]?.slot===e.slot);
 const bagRow=bag.length>1?`<nav class="gc-bag" aria-label="가방의 ${GEAR_SLOT_NAME[e.slot]}"><small>가방</small>${bag.map(k=>`<button class="gc-bag-item grade-${EQUIPMENT[k].grade} ${k===item?'current':''}" data-action="gear-cmp-item" data-item="${k}" aria-pressed="${k===item}" title="${esc(EQUIPMENT[k].name)}"><img src="${gearIcon(k)}" alt="${esc(EQUIPMENT[k].name)}"></button>`).join('')}</nav>`:'';
 return `<section class="gear-compare" data-slot="${e.slot}" style="--accent:${HEROES[id].color}"><nav class="gc-tabs" aria-label="누구에게 끼울지">${tabs}</nav>
 <div class="gc-cols"><section class="gc-side now"><h3>지금 장비</h3>${gearCard(cur)}</section><span class="gc-vs" aria-hidden="true">›</span><section class="gc-side new"><h3>${pending?'새 장비':'바꿀 장비'}</h3>${gearCard(item)}</section></div>
 <dl class="gc-stats"><div class="gc-row head"><dt>${HEROES[id].name}</dt><dd class="gc-now">지금</dd><dd class="gc-arrow"></dd><dd class="gc-next">바꾸면</dd><dd class="gc-diff">증감</dd></div>${rows}</dl>
 ${bagRow}<footer class="gc-actions">${ok?button(same?'장착 중':cur?`${HEROES[id].name}에게 교체 장착`:`${HEROES[id].name}에게 장착`,'gear-equip',`data-hero="${id}" data-item="${item}" ${same?'disabled':''}`,'primary'):`<span class="gc-note">${HEROES[e.hero].name}만 낄 수 있습니다.</span>`}${pending?button('가방에 보관','gear-store','','flat'):button('닫기','gear-cmp-close','','flat')}</footer></section>`;
}
// 상점: 거점마다 세 개가 진열되고 그중 하나만 살 수 있다.
export function shopGearView(state,picked){
 const shop=state.shop||{stock:[],bought:false},item=EQUIPMENT[picked];
 const capsule=key=>{const e=EQUIPMENT[key],sold=shop.bought===key;return `<button class="shop-capsule gear-capsule grade-${e.grade} ${key===picked?'selected':''} ${sold?'sold':''}" data-action="shop-item" data-item="${key}" aria-pressed="${key===picked}"><span class="capsule-glass"><span class="capsule-icon"><img src="${gearIcon(key)}" alt=""></span><b>${esc(e.name)}</b><small>${GEAR_GRADES[e.grade].name} · ${GEAR_SLOT_NAME[e.slot]}</small><em class="capsule-effect">${gearMainText(key)} · ${esc(e.desc)}</em></span><span class="capsule-price">${sold?'구입함':gearPrice(state,key)+' 모라'}</span></button>`;};
 const price=item?gearPrice(state,picked):0,can=item&&!shop.bought&&state.gold>=price;
 const detail=item?`<section class="shop-gear-detail">${gearCard(picked)}<div class="shop-gear-buy">${shop.bought?`<span class="gc-note">이 거점에서는 이미 하나를 골랐습니다.</span>`:button(`구입 · ${price} 모라`,'shop-buy',`data-item="${picked}" ${can?'':'disabled'}`,'primary')}<small class="shop-hint">거점마다 진열된 세 개 중 하나만 살 수 있습니다. 사면 바로 비교 창이 열립니다.</small></div></section>`:'';
 const bag=[...new Set(state.inventory||[])];
 const owned=bag.length?`<section class="shop-bag"><h4>가방 · 보유 장비 ${bag.length}</h4><div class="shop-bag-row">${bag.map(k=>{const e=EQUIPMENT[k],on=Object.keys(state.heroes).find(x=>state.party.includes(x)&&state.heroes[x].equipment[e.slot]===k);return `<button class="bag-item grade-${e.grade}" data-action="gear-compare" data-item="${k}" title="${esc(e.name)}"><img src="${gearIcon(k)}" alt=""><span><strong>${esc(e.name)}</strong><small>${on?HEROES[on].name+' 장착 중':'가방'}</small></span></button>`;}).join('')}</div></section>`:'';
 return {shelf:`<div class="shop-shelf gear-shelf" style="--n:${shop.stock.length||1}">${shop.stock.length?shop.stock.map(capsule).join(''):'<p class="empty">진열된 장비가 없습니다.</p>'}</div>`,detail,owned};
}

/* ---------------- §3 거점 탈출 · 원정 결과 ---------------- */
import {runMaterials,canEscape,runAscension,ROUTE} from './engine.js';
import {ASCENSION,ASC_MAX,POT_RULES,ascMatBonus,ASC_RULES} from './growth.js';
export const saveMarks=e=>`${e?.outcome==='escape'?'<i class="save-mark escape" title="거점에서 탈출한 기록">탈출</i>':''}${e?.ascension?`<i class="save-mark imprint" title="심층 각인 ${e.ascension} · 레이드에서 공격력 · 방어력 · 체력 +${Math.round(e.ascension*ASC_RULES.imprint*100)}%">각인 ${e.ascension}</i>`:''}`;
export function escapeConfirmView(state){
 const base=ROUTE[state.node]?.name||'거점',mats=runMaterials(state,'escape'),full=runMaterials(state,'clear'),asc=state.veteran?state.ascension||0:0;
 return `<section class="escape-confirm"><p class="escape-lead">원정을 여기서 끝내고 기록을 남깁니다. <b>되돌릴 수 없습니다.</b></p>
 <div class="escape-cols"><section><h3>받는 것</h3><ul><li>세이브 기록 <b>「탈출 · ${esc(base)}」</b></li><li>잠재력 전용 재료 <b>${mats}개</b> <small>편성한 전투원 각자</small></li><li>심층 각인 <b>${asc}</b> <small>이 원정의 심층 단계 그대로</small></li><li>첫 클리어 해금 <small>로엔 고정 해제 · 심화 원정</small></li></ul></section>
 <section class="escape-miss"><h3>완주와 다른 점</h3><ul><li>잠재력 재료 ${full}개 → <b>${mats}개</b></li><li><b>다음 심층 단계가 열리지 않습니다</b></li><li>엔딩 · 도감의 엔딩 기록이 남지 않습니다</li></ul></section></div>
 <footer>${button('탈출하고 기록 남기기','escape-go','','primary')}${button('원정을 계속한다','close','','flat')}</footer></section>`;
}
// 원정을 닫은 뒤 로비에서 한 번 보여 주는 결과.
export function runGainView(state){
 const g=state.collection.growth?.lastGain;if(!g)return '';const ids=Object.keys(g.mats||{}),label=g.outcome==='clear'?'원정 완주':g.outcome==='escape'?`탈출 · ${esc(g.escape?.name||'거점')}`:g.outcome==='defeat'?'원정 실패':'원정 귀환';
 return `<section class="run-gain"><header><small>${g.date||''}${g.ascension?` · 심층 ${g.ascension}단계`:''}</small><h2>${label}</h2></header>
 ${ids.length?`<div class="run-gain-mats">${ids.map(id=>`<div style="--accent:${HEROES[id].color}"><img src="${faceArt(id,false)}" alt=""><span><strong>${HEROES[id].name}</strong><small>잠재력 재료</small></span><b>+${g.mats[id]}</b></div>`).join('')}</div>`:'<p class="empty">이번에는 잠재력 재료를 얻지 못했습니다. 완주 · 탈출 · 전멸로 끝난 원정만 재료를 남깁니다.</p>'}
 ${g.unlocked!=null?`<p class="run-gain-asc">심층 <b>${g.unlocked}단계</b>가 열렸습니다 — ${esc(ASCENSION[g.unlocked]?.text||'')}</p>`:g.outcome==='escape'?'<p class="run-gain-note">탈출은 다음 심층 단계를 열지 않습니다.</p>':''}
 <footer>${button('인물 · 잠재력으로','gain-potential',ids[0]?`data-hero="${ids[0]}"`:'','primary')}${button('확인','gain-close','','flat')}</footer></section>`;
}

/* ---------------- §5 성유물 ---------------- */
import {ART_SETS,ART_SET_KEYS,ART_SLOTS,ART_SLOT_NAME,ART_RULES,ART_STAT_NAME,subGrade,artScore,dismantleValue,artMainText,artIcon,artName,equippedArts,artOwner,setCounts,
 POT_NODES,POT_HERO,POT_TOTAL,potLevel,potOpen,potNodeText,partnerBoost,DOMAINS,IDLE_RULES,idleStatus,imprintMul,artMainValue} from './growth.js';
export function setEffects(arts){
 const n=setCounts(arts),keys=Object.keys(n).sort((a,b)=>n[b]-n[a]);if(!keys.length)return '<p class="set-none">낀 성유물이 없습니다. 같은 세트를 2개 · 4개 모으면 세트 효과가 켜집니다.</p>';
 return keys.map(k=>`<div class="set-line set-${k}"><strong>${esc(ART_SETS[k].name)} <small>${n[k]}/4</small></strong><p class="${n[k]>=2?'on':''}"><b>2</b>${esc(ART_SETS[k].two)}</p><p class="${n[k]>=4?'on':''}"><b>4</b>${esc(ART_SETS[k].four)}</p></div>`).join('');
}
/* 성유물 화면 (구조: 나모 님 참고 화면 11-29)
   · 인물 「성유물」 탭 — 가운데 스탠딩 둘레에 네 칸, 오른쪽에 능력치 · 세트 효과 · 「관리」.
   · 장착 — 왼쪽 아이콘 격자, 가운데 스탠딩과 칸, 오른쪽 고른 성유물의 상세와 「장착 / 해제」. 왼쪽 아래 「제작」「분해」.
   · 제작 — 왼쪽 세트 격자, 가운데 부위 원형, 오른쪽 세트 효과 · 비용 · 「제작」.
   · 분해 — 왼쪽 부위 필터, 가운데 격자(여럿 고르기), 오른쪽 상세, 아래 선택 수량 → 획득 · 「자동 등록」 · 「분해」. */
const ROMAN=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const tier=a=>{const n=artScore(a);return n>=10?'S':n>=7?'A':'B';};
// 정사각 아이콘 칸: 왼쪽 위 부위 번호, 왼쪽 아래 끼고 있는 전투원, 오른쪽 아래 세트 색 · 등급 합계.
export function artCell(a,{owner=null,action='',selected=false,marked=false,extra=''}={}){
 return `<button class="art-cell t-${tier(a)} set-${a.set} ${selected?'selected':''} ${marked?'marked':''}" data-action="${action}" data-id="${a.id}" aria-pressed="${selected||marked}" aria-label="${esc(artName(a))} ${artMainText(a)} 등급 합계 ${artScore(a)}" ${extra}><b class="ac-slot">${ROMAN[a.slot]}</b><img class="ac-icon" src="${artIcon(a)}" alt="" draggable="false">${owner?`<img class="ac-owner" src="${faceArt(owner,false)}" alt="${HEROES[owner].name}">`:''}<i class="ac-score">${artScore(a)}</i>${marked?'<i class="ac-check">✓</i>':''}</button>`;
}
export function artDetail(a,{owner=null,worn=null}={}){
 if(!a)return `<div class="art-detail empty"><i class="ad-warn" aria-hidden="true">△</i><p>성유물을 고르세요</p></div>`;
 const n=worn?setCounts(worn)[a.set]||0:0;
 return `<div class="art-detail set-${a.set}"><header><span class="ad-tag t-${tier(a)}">등급 합계 ${artScore(a)}</span><span class="ad-tag slot">${ROMAN[a.slot]} ${ART_SLOT_NAME[a.slot]}</span>${owner?`<span class="ad-owner" style="--accent:${HEROES[owner].color}"><img src="${faceArt(owner,false)}" alt="">${HEROES[owner].name}</span>`:''}</header><h3>${esc(artName(a))}</h3><div class="ad-main"><span>${ART_STAT_NAME[a.main]}</span><b>+${artMainValue(a.main)}${a.main.endsWith('Flat')?'':'%'}</b></div><ul class="ad-subs">${a.subs.map(x=>{const gd=subGrade(x.k,x.v);return `<li class="g-${gd}"><b>${gd}</b><span>${ART_STAT_NAME[x.k]}</span><em>+${x.v}%</em></li>`;}).join('')}</ul><h4>세트 효과</h4><div class="set-line set-${a.set}"><strong>${esc(ART_SETS[a.set].name)}${worn?` <small>${n}/4</small>`:''}</strong><p class="${!worn||n>=2?'on':''}"><b>2</b>${esc(ART_SETS[a.set].two)}</p><p class="${!worn||n>=4?'on':''}"><b>4</b>${esc(ART_SETS[a.set].four)}</p></div></div>`;
}
function artStage(state,hero,slot,art,action){
 const worn=equippedArts(state.collection.growth,hero);
 const nodes=ART_SLOTS.map(s=>{const a=worn[s-1];return `<button class="art-node n${s} ${a?'filled set-'+a.set:'empty'} ${s===slot?'current':''}" data-action="${action}" data-slot="${s}" aria-pressed="${s===slot}" aria-label="${ART_SLOT_NAME[s]} 칸 ${a?artName(a):'비어 있음'}"><span class="art-orb">${a?`<img src="${artIcon(a)}" alt="" draggable="false">`:'<i>+</i>'}<b class="art-roman">${ROMAN[s]}</b></span><span class="art-label">${ART_SLOT_NAME[s]}</span><small>${a?artMainText(a):'비어 있음'}</small></button>`;}).join('');
 return `<div class="art-stage" data-portrait="${hero}"><i class="art-ring" aria-hidden="true"></i>${art?`<img class="art-standing" src="${art}" alt="" draggable="false">`:''}${nodes}</div>`;
}
export function artifactTabView(state,hero,slot=0,{art=''}={}){
 const gr=state.collection.growth,worn=equippedArts(gr,hero),base=baseStats(hero),now=heroStats(hero,state);
 const stats=STAT_ROWS.map(([k,label,fmt])=>`<div class="${now[k]!==base[k]?'up':''}"><dt>${label}</dt><dd>${fmt(now[k])}<small>기본 ${fmt(base[k])}</small></dd></div>`).join('');
 return `<div class="art-tab">${artStage(state,hero,0,art,'art-slot')}<aside class="art-side"><h3>능력치</h3><dl class="art-statlist">${stats}</dl><h3>세트 효과</h3><div class="set-box">${setEffects(worn)}</div><footer class="art-side-actions">${button('등급 높은 순으로 장착','art-auto',`data-hero="${hero}"`,'small')}${button('관리','art-manage',`data-hero="${hero}"`,'small primary')}</footer><p class="art-note">칸을 누르면 장착 화면이 열립니다. 원정과 레이드 모두에 적용되고, 레이드는 <b>지금 끼고 있는 것</b>을 씁니다.</p></aside></div>`;
}
// 장착 화면.
export function artEquipView(state,hero,{slot=1,sel=null,sort='score',art=''}={}){
 const gr=state.collection.growth,worn=equippedArts(gr,hero),cur=worn[slot-1];
 const list=gr.artifacts.filter(a=>a.slot===slot).sort((a,b)=>(artOwner(gr,b.id)===hero)-(artOwner(gr,a.id)===hero)||(sort==='low'?artScore(a)-artScore(b):artScore(b)-artScore(a))||a.id-b.id);
 const pick=list.find(a=>a.id===sel)||cur||list[0]||null,owner=pick?artOwner(gr,pick.id):null,mine=owner===hero;
 const cells=list.length?list.map(a=>artCell(a,{owner:artOwner(gr,a.id),action:'eq-pick',selected:a.id===pick?.id})).join(''):`<p class="empty">${ART_SLOT_NAME[slot]} 칸의 성유물이 없습니다.</p>`;
 return `<section class="art-screen art-equip" style="--accent:${HEROES[hero].color}"><header class="as-head">${button('◀','eq-back','aria-label="인물 상세로"','as-back')}<h2>성유물 <small>${HEROES[hero].name} · ${ROMAN[slot]} ${ART_SLOT_NAME[slot]}</small></h2></header>
 <aside class="as-left"><div class="art-grid">${cells}</div><div class="as-tools">${button(`${sort==='low'?'낮은 등급순':'높은 등급순'} ⇅`,'eq-sort','','small')}<span class="as-count">${list.length}개</span></div><div class="as-tools two">${button('제작','eq-craft','','small')}${button('분해','eq-melt','','small danger')}</div></aside>
 ${artStage(state,hero,slot,art,'eq-slot')}
 <aside class="as-right">${artDetail(pick,{owner,worn})}<footer class="as-actions">${!pick?'':mine?button('해제','art-unequip',`data-hero="${hero}" data-slot="${slot}"`,'danger'):button(owner?`${HEROES[owner].name}에게서 옮겨 끼기`:'장착','art-equip',`data-hero="${hero}" data-id="${pick.id}"`,'primary')}</footer></aside></section>`;
}
// 제작 화면.
export function artCraftView(state,{set='A',slot=1,last=null}={}){
 const gr=state.collection.growth,can=gr.dust>=ART_RULES.craftCost,made=gr.artifacts.find(a=>a.id===last);
 const sets=ART_SET_KEYS.map(k=>`<button class="art-cell craft-cell t-A set-${k} ${k===set?'selected':''}" data-action="craft-set" data-set="${k}" aria-pressed="${k===set}" aria-label="${esc(ART_SETS[k].name)}"><img class="ac-icon" src="./assets/artifacts/${k}-1.webp" alt="" draggable="false"><span class="ac-name">${esc(ART_SETS[k].name)}</span></button>`).join('');
 const nodes=ART_SLOTS.map(s=>`<button class="art-node n${s} filled set-${set} ${s===slot?'current':''}" data-action="craft-slot" data-slot="${s}" aria-pressed="${s===slot}"><span class="art-orb"><img src="./assets/artifacts/${set}-${s}.webp" alt="" draggable="false"><b class="art-roman">${ROMAN[s]}</b></span><span class="art-label">${ART_SLOT_NAME[s]}</span><small>${s===1?'공격력 +20':s===2?'방어력 +15':s===3?'공 · 방 · 체 % 중 하나':'공 · 방 · 체 % · 치명 중 하나'}</small></button>`).join('');
 return `<section class="art-screen art-craft set-${set}"><header class="as-head">${button('◀','craft-back','aria-label="뒤로"','as-back')}<h2>성유물 제작</h2><span class="dust"><small>생성 소재</small><b>${gr.dust}</b></span></header>
 <aside class="as-left"><div class="art-grid craft-grid">${sets}</div><div class="as-tools"><span class="as-total">전체 수량</span><span class="as-count">${gr.artifacts.length} / ${ART_RULES.storage}</span></div></aside>
 <div class="art-stage craft-stage"><i class="art-ring" aria-hidden="true"></i><i class="craft-core" aria-hidden="true"></i>${nodes}<div class="craft-name"><strong>${esc(ART_SETS[set].name)}</strong><p>만들 부위를 고릅니다. 3 · 4번 칸의 주 옵션과 보조 옵션 수치는 무작위입니다.</p></div></div>
 <aside class="as-right"><h4>세트 효과</h4><div class="set-line set-${set}"><strong>${esc(ART_SETS[set].name)}</strong><p class="on"><b>2</b>${esc(ART_SETS[set].two)}</p><p class="on"><b>4</b>${esc(ART_SETS[set].four)}</p></div>${made?`<h4>방금 만든 성유물</h4>${artDetail(made).replace(/<h4>세트 효과<\/h4>[\s\S]*$/,'</div>')}`:''}<footer class="as-actions"><div class="craft-cost ${can?'':'short'}"><span>${ROMAN[slot]} ${ART_SLOT_NAME[slot]}</span><b>${gr.dust} / ${ART_RULES.craftCost}</b></div>${button('제작','craft-go',can?'':'disabled','primary')}</footer></aside></section>`;
}
// 분해 화면.
export function artMeltView(state,{filter=0,marked=[],focus=null,cut=6,sort='low'}={}){
 const gr=state.collection.growth,worn=new Set(Object.values(gr.equipped).flat().filter(x=>x!=null));
 const list=gr.artifacts.filter(a=>!filter||a.slot===filter).sort((a,b)=>(sort==='low'?artScore(a)-artScore(b):artScore(b)-artScore(a))||a.id-b.id);
 const sel=marked.filter(id=>gr.artifacts.some(a=>a.id===id&&!worn.has(id))),gain=sel.reduce((n,id)=>n+dismantleValue(gr.artifacts.find(a=>a.id===id)),0),shown=gr.artifacts.find(a=>a.id===focus)||null;
 const nav=[[0,'모두'],...ART_SLOTS.map(s=>[s,`${ROMAN[s]} ${ART_SLOT_NAME[s]}`])].map(([k,name])=>`<button class="domain-nav-item ${filter===k?'current':''}" data-action="melt-filter" data-slot="${k}" aria-pressed="${filter===k}"><span class="dn-text"><strong>${name}</strong><small>${gr.artifacts.filter(a=>!k||a.slot===k).length}개</small></span></button>`).join('');
 const cells=list.length?list.map(a=>{const owner=artOwner(gr,a.id);return artCell(a,{owner,action:'melt-mark',marked:sel.includes(a.id),selected:a.id===focus,extra:owner?'data-worn="1"':''});}).join(''):'<p class="empty">보관함이 비어 있습니다.</p>';
 return `<section class="art-screen art-melt"><header class="as-head">${button('◀','melt-back','aria-label="뒤로"','as-back')}<h2>성유물 분해</h2><span class="dust"><small>생성 소재</small><b>${gr.dust}</b></span></header>
 <nav class="domain-nav melt-nav" aria-label="부위">${nav}</nav>
 <div class="as-mid"><div class="art-grid melt-grid">${cells}</div><div class="melt-count"><span>전체 수량 <b>${gr.artifacts.length} / ${ART_RULES.storage}</b></span><span>선택 수량 <b>${sel.length}</b></span><i aria-hidden="true">›</i><span class="melt-gain">획득 <b>생성 소재 +${gain}</b></span></div>
 <div class="as-tools melt-tools">${button(`${sort==='low'?'낮은 등급순':'높은 등급순'} ⇅`,'melt-sort','','small')}<span class="melt-cut">${button('−','melt-cut','data-d="-1" aria-label="기준 낮추기"','small')}<em>등급 합계 <b>${cut}</b> 이하</em>${button('+','melt-cut','data-d="1" aria-label="기준 높이기"','small')}</span>${button('자동 등록','melt-auto','','small dark')}${button('⟲','melt-reset',`aria-label="선택 해제" ${sel.length?'':'disabled'}`,'small')}</div></div>
 <aside class="as-right">${artDetail(shown,{owner:shown?artOwner(gr,shown.id):null})}<p class="storage-note">분해: 20 + 보조 옵션 등급(S 3 · A 2 · B 1) = 24~32개. 끼고 있는 성유물은 고를 수 없습니다.</p><footer class="as-actions">${button(`분해 · ${sel.length}개`,'storage-melt',sel.length?'':'disabled','danger')}</footer></aside></section>`;
}

/* ---------------- §4 잠재력 ---------------- */
/* 노드 판 (구조: 나모 님 참고 화면 11-29) — 가운데에 노드를 그물처럼 놓고 굽은 선으로 잇는다.
   해금 순서는 지시서 그대로 한 줄(앞 노드 Lv1)이라, 선도 그 순서대로만 긋는다. 위치는 판 크기에 대한 %. */
const POT_POS={n1:[14,80],n2:[36,87],n3:[56,76],n4:[80,81],n5:[89,48],n5a:[67,44],n5b:[43,51],n6:[19,46],n7:[31,15],n8:[68,14]};
const POT_GLYPH={
 spark:'<path d="M12 2.5l2.2 6.6 6.8 2.4-6.8 2.4L12 20.5l-2.2-6.6-6.8-2.4 6.8-2.4z"/>',
 card:'<rect x="6.5" y="3.5" width="11" height="17" rx="1.6"/><path d="M12 8.5l2.6 3.5-2.6 3.5-2.6-3.5z"/>',
 cardUp:'<rect x="6.5" y="3.5" width="11" height="17" rx="1.6"/><path d="M9 13l3-3 3 3M9 16.5l3-3 3 3"/>',
 stat:'<path d="M12 3l2 3.4 3.9-.5-.5 3.9L21 12l-3.6 2.2.5 3.9-3.9-.5L12 21l-2-3.4-3.9.5.5-3.9L3 12l3.6-2.2-.5-3.9 3.9.5z"/><path d="M9.8 14.2l4.4-4.4"/>',
 star:'<circle cx="12" cy="12" r="8.5"/><path d="M12 5l1.7 5.3L19 12l-5.3 1.7L12 19l-1.7-5.3L5 12l5.3-1.7z"/>',
 pair:'<circle cx="8.5" cy="9" r="2.8"/><circle cx="15.5" cy="9" r="2.8"/><path d="M3.5 19c.6-3.2 2.5-5 5-5s4.4 1.8 5 5M12.5 15.2c.8-.8 1.8-1.2 3-1.2 2.5 0 4.4 1.8 5 5"/>',
};
const POT_ICON={n1:'spark',n2:'cardUp',n3:'cardUp',n4:'card',n5:'stat',n5a:'card',n5b:'spark',n6:'stat',n7:'star',n8:'pair'};
const potGlyph=id=>`<svg viewBox="0 0 24 24" aria-hidden="true">${POT_GLYPH[POT_ICON[id]]||''}</svg>`;
const potNo=no=>no.split('-').map((x,i)=>i?x:x.padStart(2,'0')).join('-');
export function potentialTabView(state,hero,sel='n1',{art=''}={}){
 const gr=state.collection.growth,own=gr.mats[hero]||0,cur=POT_NODES.find(n=>n.id===sel)||POT_NODES[0],lv=potLevel(gr,hero,cur.id),open=potOpen(gr,hero,cur.id),maxed=lv>=cur.max,short=Math.max(0,cur.cost-own),total=POT_NODES.reduce((n,x)=>n+potLevel(gr,hero,x.id),0);
 const links=POT_NODES.slice(1).map((n,i)=>{const a=POT_POS[POT_NODES[i].id],b=POT_POS[n.id],dx=b[0]-a[0],dy=b[1]-a[1],k=(i%2?-1:1)*.16,cx=(a[0]+b[0])/2-dy*k,cy=(a[1]+b[1])/2+dx*k;return `<path class="${potLevel(gr,hero,n.id)>0?'done':potOpen(gr,hero,n.id)?'on':''}" d="M${a[0]} ${a[1]}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0]} ${b[1]}"/>`;}).join('');
 const nodes=POT_NODES.map(n=>{const l=potLevel(gr,hero,n.id),op=potOpen(gr,hero,n.id),[x,y]=POT_POS[n.id];return `<button class="pot-node ${n.big?'big':''} ${l>=n.max?'max':l>0?'on':op?'open':'locked'} ${n.id===cur.id?'current':''}" style="left:${x}%;top:${y}%" data-action="pot-node" data-node="${n.id}" aria-pressed="${n.id===cur.id}" aria-label="${n.no}번 ${esc(n.name)} ${l}/${n.max}"><span class="pn-disc">${potGlyph(n.id)}</span>${n.max>1?`<em class="pn-lv">${l}/${n.max}</em>`:''}<small class="pn-no">${potNo(n.no)}</small><span class="pn-name">${esc(n.name)}</span></button>`;}).join('');
 const stat=potNodeText(hero,cur.id),bar=`<div class="pot-bar"><span class="pot-mat" style="--accent:${HEROES[hero].color}"><img src="${faceArt(hero,false)}" alt=""><small>${HEROES[hero].name} 전용 재료</small><b>${own}</b></span><span class="pot-mat common"><small>공용 재화</small><b>${gr.common}</b></span>${button('전용 3 → 공용 1','pot-exchange',`data-hero="${hero}" ${own>=3?'':'disabled'}`,'small')}</div>`;
 const act=maxed?'<p class="pot-done">최대 레벨입니다.</p>':!open?'<p class="pot-lock">앞 노드를 Lv1까지 열면 열립니다.</p>':`${button(`강화 · 재료 ${cur.cost}`,'pot-up',`data-hero="${hero}" data-node="${cur.id}" ${short?'disabled':''}`,'primary')}${short?button(`공용 재화로 채우기 · ${short}개`,'pot-up',`data-hero="${hero}" data-node="${cur.id}" data-common="1" ${gr.common>=short?'':'disabled'}`,'small'):''}`;
 return `<div class="pot-tab"><div class="pot-web" role="list"><svg class="pot-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links}</svg>${nodes}<span class="pot-total">잠재력 <b>${total}</b> / ${POT_TOTAL.levels}</span></div><aside class="pot-side">${art?`<img class="pot-standing" src="${art}" alt="">`:''}${bar}<section class="pot-detail"><header><small>노드 ${potNo(cur.no)}${cur.big?' · 큰 노드':''}</small><h3>${esc(cur.name)} <em>Lv.${lv} / ${cur.max}</em></h3></header><p>${esc(stat)}</p><footer>${act}</footer><small class="pot-note">재료: 원정 완주 3 · 탈출 1~2 · 전멸 1, 심층 3단계마다 +1. 원정과 레이드 모두에 적용됩니다.</small></section></aside></div>`;
}
// 파트너 탭에 붙는 8번 노드 요약.
export function partnerBoostLine(state,hero){const b=partnerBoost(state.collection.growth,hero);return `<div class="partner-boost ${b.lv?'on':''}"><strong>파트너 강화 Lv.${b.lv}/3</strong><span>지원 스킬 ×${b.support.toFixed(2)} · 패시브 수치 ×${b.passive.toFixed(2)}</span><small>인물 「잠재력」 탭의 8번 노드에서 올립니다.</small></div>`;}

/* ---------------- §5-5 비경 · §5-6 분해 · 생성 · §6 탐사대 ---------------- */
const hm=ms=>{const m=Math.max(0,Math.ceil(ms/60000));return m>=60?`${Math.floor(m/60)}시간 ${m%60}분`:`${m}분`;};
export function idleLine(state,now){const st=idleStatus(state.collection.growth.domain.idleAt,now);return st.active?(st.full?`탐사대 소재 ${st.amount} · 가득 참`:`탐사대 소재 ${st.amount} · 가득까지 ${hm(st.leftMs)}`):'성유물 · 잔불 탐사대';}
export function idleBox(state,now){
 const st=idleStatus(state.collection.growth.domain.idleAt,now);
 return `<section class="idle-box ${st.active?'on':'off'}"><div><small>앨리스의 「잔불 탐사대」</small><strong>${st.active?`생성 소재 ${st.amount}<i> / ${st.max}</i>`:'아직 출발하지 않았습니다'}</strong><p>${st.active?(st.full?'주머니가 가득 찼습니다. 받아야 다시 모읍니다.':`다음 +${IDLE_RULES.per}까지 ${hm(st.nextMs)} · 가득 차기까지 ${hm(st.leftMs)}`):'비경을 한 번 직접 돌파하면 탐사대가 출발합니다. 30분에 40개, 최대 17시간.'}</p></div>${st.active?`<span class="idle-meter"><i style="width:${Math.round(st.amount/st.max*100)}%"></i></span>${button('받기','idle-claim',st.amount>0?'':'disabled','primary')}`:''}</section>`;
}
/* 비경 창 (구조: 나모 님 참고 화면 11-29) — 왼쪽 메뉴, 가운데 무대, 오른쪽 비경 카드 열.
   비경 카드를 누르면 팀 편성 화면으로: 전투원 세 장 + 오른쪽에 등장 몬스터 · 획득 가능 전리품 · 「진입」. */
export function domainView(state,{tab='domains',pick=1,party=[],now=0}={}){
 const gr=state.collection.growth,d=DOMAINS[pick]||DOMAINS[1];
 if(tab==='team')return domainTeamView(state,d,party);
 // v0.51 #10: 제작 · 분해 탭은 성유물 장착 화면으로만. 비경 탭 이름은 「성유물」, 그 아래 「잔불 탐사대」를 하위 분류로.
 const idleSt=idleStatus(gr.domain.idleAt,now),idleTab=tab==='idle';
 const navItem=(name,ic,sub,on,sub2='')=>`<button class="domain-nav-item ${on?'current':''} ${sub2}" data-action="domain-tab" data-tab="${sub2?'idle':'domains'}" aria-pressed="${on}"><span class="dn-icon">${icon(ic)}</span><span class="dn-text"><strong>${name}</strong><small>${sub}</small></span></button>`;
 const nav=navItem('성유물','event',`돌파 ${Object.values(gr.domain.clears).reduce((a,n)=>a+n,0)}회`,!idleTab)+navItem('잔불 탐사대','fire',idleSt.active?`소재 ${idleSt.amount} / ${idleSt.max}`:'출발 전',idleTab,'dn-sub');
 if(idleTab)return `<section class="domain-ui domain-idle" data-tab="idle"><nav class="domain-nav" aria-label="비경 메뉴"><h2>비경</h2>${nav}</nav><div class="domain-stage"><div class="domain-gate" aria-hidden="true"><i></i><i></i><i></i></div>${idleBox(state,now)}</div></section>`;
 const cards=Object.values(DOMAINS).map(x=>`<button class="domain-card" data-action="domain-pick" data-id="${x.id}" aria-label="${esc(x.name)} 편성으로"><span class="dc-top"><i class="dc-dot" aria-hidden="true"></i><span class="dc-loot">${x.sets.map(k=>`<span class="dc-icon set-${k}"><img src="./assets/artifacts/${k}-1.webp" alt=""></span>`).join('')}<span class="dc-icon dc-dust" title="성유물 2~3개">${icon('cards')}</span></span></span><span class="dc-bottom"><strong>${esc(x.name)}</strong><small>${x.sets.map(k=>ART_SETS[k].name).join(' · ')}</small><em>돌파 ${gr.domain.clears[x.id]||0}</em></span></button>`).join('');
 return `<section class="domain-ui" data-tab="domains"><nav class="domain-nav" aria-label="비경 메뉴"><h2>비경</h2>${nav}</nav><div class="domain-stage"><div class="domain-gate" aria-hidden="true"><i></i><i></i><i></i></div><p class="domain-hint">비경을 고르면 팀 편성으로 넘어갑니다. 전투 한 번, 이기면 성유물 2~3개.</p></div><div class="domain-list">${cards}</div></section>`;
}
// 진입 전 팀 편성.
export function domainTeamView(state,d,party=[]){
 const gr=state.collection.growth,full=party.length===3,kinds=[...new Set(d.fights.flat())];
 const slot=i=>{const id=party[i];if(!id)return `<div class="dt-card empty"><span>빈 자리</span><small>아래에서 전투원을 고르세요</small></div>`;const h=HEROES[id],st=heroStats(id,{...state,mode:'domain',heroes:{...state.heroes,[id]:{equipment:{}}}}),sets=setCounts(equippedArts(gr,id));
  return `<button class="dt-card filled" data-action="domain-hero" data-hero="${id}" style="--accent:${h.color}" aria-label="${h.name} 빼기"><img src="${standingArt(id)}" alt="" draggable="false"><span class="dt-sets">${Object.keys(sets).map(k=>`<i class="set-${k}" title="${esc(ART_SETS[k].name)} ${sets[k]}개"><img src="./assets/artifacts/${k}-1.webp" alt="">${sets[k]}</i>`).join('')}</span><span class="dt-copy"><strong>${h.name}</strong><small>${h.role}</small><em>체력 ${st.hp} · 공격 ${st.atk} · 방어 ${st.def}</em></span></button>`;};
 const roster=Object.keys(HEROES).filter(id=>state.collection.unlocked.includes(id)).map(id=>{const on=party.includes(id);return `<button class="domain-hero ${on?'on':''}" data-action="domain-hero" data-hero="${id}" aria-pressed="${on}" ${!on&&full?'disabled':''} style="--accent:${HEROES[id].color}"><img src="${faceArt(id,false)}" alt=""><span>${HEROES[id].name}</span></button>`;}).join('');
 const foes=kinds.map(k=>{const look=pickLook(k,d.realm,0);return `<span class="dt-foe" title="${esc(ENEMY_LOOKS[look]?.name||k)}"><img src="${enemyArtPath(look)}" alt=""><small>${esc(ENEMY_LOOKS[look]?.name||k)}</small></span>`;}).join('');
 const loot=d.sets.map(k=>`<div class="dt-set set-${k}"><span class="dt-set-icons">${ART_SLOTS.map(s=>`<img src="./assets/artifacts/${k}-${s}.webp" alt="">`).join('')}</span><strong>${esc(ART_SETS[k].name)}</strong><p><b>2</b>${esc(ART_SETS[k].two)}</p><p><b>4</b>${esc(ART_SETS[k].four)}</p></div>`).join('');
 return `<section class="domain-team">${button('◀','domain-tab','data-tab="domains" aria-label="비경 목록으로"','dt-back')}<h2 class="dt-title">팀 편성</h2><div class="dt-cards">${[0,1,2].map(slot).join('')}</div><div class="dt-roster">${roster}</div>
 <aside class="dt-info"><small>비경 ${d.id}</small><h2>${esc(d.name)}</h2><dl><div><dt>전투</dt><dd>${d.fights.length}회 연속</dd></div><div><dt>조건</dt><dd>시작 덱 · Lv.1</dd></div><div><dt>돌파</dt><dd>${gr.domain.clears[d.id]||0}회</dd></div></dl><h4>등장 몬스터</h4><div class="dt-foes">${foes}</div><h4>획득 가능 전리품 <small>성유물 2~3개</small></h4><div class="dt-loot">${loot}</div>${button(`<span>진입</span><small>${full?'전투원 세 명':`${3-party.length}명 더 고르세요`}</small>`,'domain-start',`data-id="${d.id}" ${full?'':'disabled'}`,'primary dt-enter')}</aside></section>`;
}
export function domainResultView(state){
 const r=state.lastDomainResult;if(!r)return '';const d=DOMAINS[r.id],gr=state.collection.growth,arts=r.drops.map(id=>gr.artifacts.find(a=>a.id===id)).filter(Boolean);
 return `<section class="domain-result ${r.cleared?'win':'lose'}"><header><small>${esc(d.name)} · ${r.turns}턴</small><h2>${r.cleared?'비경 돌파':r.reason==='defeat'?'전멸 — 얻은 것이 없습니다':'철수 — 얻은 것이 없습니다'}</h2></header>${r.cleared?`<div class="domain-drops">${arts.map(a=>artDetail(a)).join('')}</div>${r.melted?`<p class="storage-note">보관함이 가득 차 등급 합계가 낮은 ${r.melted}개가 분해됐습니다 · 생성 소재 +${r.dust}</p>`:''}`:''}<footer>${button(r.cleared?'한 번 더':'다시 도전','domain-again',`data-id="${r.id}"`,'primary')}${button('확인','domain-ack','','flat')}</footer></section>`;
}
export function domainBar(state){const run=state.domainRun,d=DOMAINS[run?.id];if(!d)return '';return `<div class="raid-bar domain-bar" role="status"><b class="raid-tier">비경 ${d.id}</b><span class="raid-bar-text"><strong>${esc(d.name)}</strong><small>전투 ${Math.min(d.fights.length,run.stage+1)} / ${d.fights.length} · ${state.battle?.turn||1}턴</small></span>${button('철수','domain-retreat','aria-label="비경에서 철수"','small raid-retreat')}</div>`;}
export function domainNextPage(state){const run=state.domainRun,d=DOMAINS[run?.id];return `<section class="center-page domain-next"><div class="content-card"><div class="eyebrow">DOMAIN · ${run.stage} / ${d.fights.length}</div><h2>${esc(d.name)}</h2><p>첫 무리를 넘었습니다. 체력과 정신부담은 그대로 이어집니다.<br>공용 체력 ${state.hp} / ${state.maxHp}</p><div class="action-stack">${button('다음 전투','domain-advance','','primary')}${button('철수','domain-retreat','','flat')}</div></div></section>`;}

/* ---------------- §7 심층 ---------------- */
export function ascensionPicker(state,picked){
 const gr=state.collection.growth,max=gr.ascension.unlocked,lv=Math.max(0,Math.min(max,picked));
 const lines=ASCENSION.filter(x=>x.lv<=lv).map(x=>`<li class="${x.lv===lv?'new':''}"><b>${x.lv}</b>${esc(x.text)}</li>`).join('');
 return `<section class="asc-picker"><header><small>심층 · 열린 단계 ${max} / ${ASC_MAX}</small><div class="asc-step">${button('−','asc-step','data-d="-1" aria-label="심층 단계 낮추기" '+(lv<=0?'disabled':''),'small')}<strong>${lv}<small>단계</small></strong>${button('+','asc-step','data-d="1" aria-label="심층 단계 높이기" '+(lv>=max?'disabled':''),'small')}</div></header><ul class="asc-list">${lines}</ul><p class="asc-note">세이브 기록에 <b>심층 각인 ${lv}</b>이 남습니다${lv?` · 레이드에서 공격력 · 방어력 · 체력 +${Math.round((imprintMul(lv)-1)*100)}%`:''}. 완주하면 다음 단계가 열리고, 3단계마다 잠재력 재료 +1.</p></section>`;
}
