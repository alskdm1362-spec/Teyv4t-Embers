/* v0.48 성장 화면 조각: 원정 장비(3택 1 · 비교 창 · 상점), 성유물, 잠재력, 비경, 승천.
   글자와 구조만 만든다. 누르는 일은 app.js가 data-action으로 받는다. */
import {HEROES,EQUIPMENT,heroStats,heroStatsWith,baseStats,gearPrice,saveEntries,scarLimit} from './engine.js';
import {GEAR_SLOTS,GEAR_SLOT_NAME,GEAR_GRADES,gearIcon,gearMainText,gearUsable} from './growth.js';
import {faceArt} from './condition-ui.js';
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
export const saveMarks=e=>`${e?.outcome==='escape'?'<i class="save-mark escape" title="거점에서 탈출한 기록">탈출</i>':''}${e?.ascension?`<i class="save-mark imprint" title="승천 각인 ${e.ascension} · 레이드에서 공격력 · 방어력 · 체력 +${Math.round(e.ascension*ASC_RULES.imprint*100)}%">각인 ${e.ascension}</i>`:''}`;
export function escapeConfirmView(state){
 const base=ROUTE[state.node]?.name||'거점',mats=runMaterials(state,'escape'),full=runMaterials(state,'clear'),asc=state.veteran?state.ascension||0:0;
 return `<section class="escape-confirm"><p class="escape-lead">원정을 여기서 끝내고 기록을 남깁니다. <b>되돌릴 수 없습니다.</b></p>
 <div class="escape-cols"><section><h3>받는 것</h3><ul><li>세이브 기록 <b>「탈출 · ${esc(base)}」</b></li><li>잠재력 전용 재료 <b>${mats}개</b> <small>편성한 전투원 각자</small></li><li>승천 각인 <b>${asc}</b> <small>이 원정의 승천 단계 그대로</small></li><li>첫 클리어 해금 <small>로엔 고정 해제 · 심화 원정</small></li></ul></section>
 <section class="escape-miss"><h3>완주와 다른 점</h3><ul><li>잠재력 재료 ${full}개 → <b>${mats}개</b></li><li><b>다음 승천 단계가 열리지 않습니다</b></li><li>엔딩 · 도감의 엔딩 기록이 남지 않습니다</li></ul></section></div>
 <footer>${button('탈출하고 기록 남기기','escape-go','','primary')}${button('원정을 계속한다','close','','flat')}</footer></section>`;
}
// 원정을 닫은 뒤 로비에서 한 번 보여 주는 결과.
export function runGainView(state){
 const g=state.collection.growth?.lastGain;if(!g)return '';const ids=Object.keys(g.mats||{}),label=g.outcome==='clear'?'원정 완주':g.outcome==='escape'?`탈출 · ${esc(g.escape?.name||'거점')}`:g.outcome==='defeat'?'원정 실패':'원정 귀환';
 return `<section class="run-gain"><header><small>${g.date||''}${g.ascension?` · 승천 ${g.ascension}단계`:''}</small><h2>${label}</h2></header>
 ${ids.length?`<div class="run-gain-mats">${ids.map(id=>`<div style="--accent:${HEROES[id].color}"><img src="${faceArt(id,false)}" alt=""><span><strong>${HEROES[id].name}</strong><small>잠재력 재료</small></span><b>+${g.mats[id]}</b></div>`).join('')}</div>`:'<p class="empty">이번에는 잠재력 재료를 얻지 못했습니다. 완주 · 탈출 · 전멸로 끝난 원정만 재료를 남깁니다.</p>'}
 ${g.unlocked!=null?`<p class="run-gain-asc">승천 <b>${g.unlocked}단계</b>가 열렸습니다 — ${esc(ASCENSION[g.unlocked]?.text||'')}</p>`:g.outcome==='escape'?'<p class="run-gain-note">탈출은 다음 승천 단계를 열지 않습니다.</p>':''}
 <footer>${button('인물 · 잠재력으로','gain-potential',ids[0]?`data-hero="${ids[0]}"`:'','primary')}${button('확인','gain-close','','flat')}</footer></section>`;
}

/* ---------------- §5 성유물 ---------------- */
import {ART_SETS,ART_SET_KEYS,ART_SLOTS,ART_SLOT_NAME,ART_RULES,ART_STAT_NAME,subGrade,artScore,dismantleValue,artMainText,artIcon,artName,equippedArts,artOwner,setCounts,
 POT_NODES,POT_HERO,POT_TOTAL,potLevel,potOpen,potNodeText,partnerBoost,DOMAINS,IDLE_RULES,idleStatus,imprintMul} from './growth.js';
const subText=x=>`${ART_STAT_NAME[x.k]} +${x.v}%`;
export function artSubs(a){return `<ul class="art-subs">${a.subs.map(x=>{const gd=subGrade(x.k,x.v);return `<li class="g-${gd}"><b>${gd}</b><span>${ART_STAT_NAME[x.k]}</span><em>+${x.v}%</em></li>`;}).join('')}</ul>`;}
export function artTile(a,{owner=null,action='',extra='',selected=false,cls=''}={}){
 const inner=`<span class="art-icon"><img src="${artIcon(a)}" alt="" draggable="false"></span><span class="art-body"><small>${ART_SLOT_NAME[a.slot]} · 합계 ${artScore(a)}${owner?` · <i class="art-owner" style="--accent:${HEROES[owner].color}">${HEROES[owner].name}</i>`:''}</small><strong>${esc(ART_SETS[a.set].name)}</strong><em class="art-main">${artMainText(a)}</em>${artSubs(a)}</span>`;
 return action?`<button class="art-tile set-${a.set} ${selected?'selected':''} ${cls}" data-action="${action}" data-id="${a.id}" aria-pressed="${selected}" ${extra}>${inner}</button>`:`<div class="art-tile set-${a.set} ${cls}">${inner}</div>`;
}
export function setEffects(arts){
 const n=setCounts(arts),keys=Object.keys(n).sort((a,b)=>n[b]-n[a]);if(!keys.length)return '<p class="set-none">낀 성유물이 없습니다. 같은 세트를 2개 · 4개 모으면 세트 효과가 켜집니다.</p>';
 return keys.map(k=>`<div class="set-line set-${k}"><strong>${esc(ART_SETS[k].name)} <small>${n[k]}/4</small></strong><p class="${n[k]>=2?'on':''}"><b>2</b>${esc(ART_SETS[k].two)}</p><p class="${n[k]>=4?'on':''}"><b>4</b>${esc(ART_SETS[k].four)}</p></div>`).join('');
}
// 인물 상세 「성유물」 탭: 4칸 · 세트 효과 · 최종 능력치 · 그 칸에 낄 수 있는 성유물.
export function artifactTabView(state,hero,slot=1){
 const gr=state.collection.growth,worn=equippedArts(gr,hero),base=baseStats(hero),h=state.heroes[hero],now=heroStats(hero,state);
 const slots=ART_SLOTS.map(s=>{const a=worn[s-1];return `<button class="art-slot ${a?'filled set-'+a.set:'empty'} ${s===slot?'current':''}" data-action="art-slot" data-slot="${s}" aria-pressed="${s===slot}"><span class="art-icon">${a?`<img src="${artIcon(a)}" alt="">`:`<i>${s}</i>`}</span><span><small>${ART_SLOT_NAME[s]}</small><strong>${a?artMainText(a):'비어 있음'}</strong></span></button>`;}).join('');
 const stats=STAT_ROWS.map(([k,label,fmt])=>`<div class="${now[k]!==base[k]?'up':''}"><dt>${label}</dt><dd>${fmt(now[k])}</dd><small>기본 ${fmt(base[k])}</small></div>`).join('');
 const cur=worn[slot-1],list=gr.artifacts.filter(a=>a.slot===slot).sort((a,b)=>artScore(b)-artScore(a)||a.id-b.id);
 const rows=list.length?list.map(a=>{const owner=artOwner(gr,a.id),mine=owner===hero;return `<div class="art-row ${mine?'mine':''}">${artTile(a,{owner})}${mine?button('해제','art-unequip',`data-hero="${hero}" data-slot="${slot}"`,'small'):button(owner?'옮겨 끼기':'끼기','art-equip',`data-hero="${hero}" data-id="${a.id}"`,'small primary')}</div>`;}).join(''):`<p class="empty">${ART_SLOT_NAME[slot]} 칸에 낄 성유물이 없습니다. 로비의 「비경」에서 얻거나 생성 소재로 만듭니다.</p>`;
 return `<div class="art-tab"><section class="art-left"><div class="art-slots">${slots}</div><dl class="art-stats">${stats}</dl><div class="set-box"><h3>세트 효과</h3>${setEffects(worn)}</div><p class="art-note">성유물은 원정과 레이드 모두에 적용됩니다. 레이드는 <b>지금 끼고 있는 것</b>을 씁니다.</p></section><section class="art-right"><h3>${ART_SLOT_NAME[slot]} · 보관함 ${list.length}개 <small>전체 ${gr.artifacts.length}/${ART_RULES.storage}</small></h3><div class="art-list">${rows}</div></section></div>`;
}

/* ---------------- §4 잠재력 ---------------- */
export function potentialTabView(state,hero,sel='n1'){
 const gr=state.collection.growth,own=gr.mats[hero]||0,cur=POT_NODES.find(n=>n.id===sel)||POT_NODES[0],lv=potLevel(gr,hero,cur.id),open=potOpen(gr,hero,cur.id),maxed=lv>=cur.max,short=Math.max(0,cur.cost-own),total=POT_NODES.reduce((n,x)=>n+potLevel(gr,hero,x.id),0);
 const nodes=POT_NODES.map((n,i)=>{const l=potLevel(gr,hero,n.id),op=potOpen(gr,hero,n.id);return `${i?`<i class="pot-link ${op?'on':''}"></i>`:''}<button class="pot-node ${n.big?'big':''} ${l>=n.max?'max':l>0?'on':op?'open':'locked'} ${n.id===cur.id?'current':''}" data-action="pot-node" data-node="${n.id}" aria-pressed="${n.id===cur.id}" aria-label="${n.no}번 ${esc(n.name)} ${l}/${n.max}"><b data-lv="${l}/${n.max}">${n.no}</b><span>${esc(n.name)}</span><small>${l}/${n.max}</small></button>`;}).join('');
 const stat=potNodeText(hero,cur.id),bar=`<div class="pot-bar"><span class="pot-mat" style="--accent:${HEROES[hero].color}"><img src="${faceArt(hero,false)}" alt=""><small>${HEROES[hero].name} 전용 재료</small><b>${own}</b></span><span class="pot-mat common"><small>공용 재화</small><b>${gr.common}</b></span>${button('전용 3 → 공용 1','pot-exchange',`data-hero="${hero}" ${own>=3?'':'disabled'}`,'small')}<span class="pot-total">잠재력 ${total}/${POT_TOTAL.levels}</span></div>`;
 const act=maxed?'<p class="pot-done">최대 레벨입니다.</p>':!open?'<p class="pot-lock">앞 노드를 Lv1까지 열면 열립니다.</p>':`${button(`강화 · 재료 ${cur.cost}`,'pot-up',`data-hero="${hero}" data-node="${cur.id}" ${short?'disabled':''}`,'primary')}${short?button(`공용 재화로 채우기 · ${short}개`,'pot-up',`data-hero="${hero}" data-node="${cur.id}" data-common="1" ${gr.common>=short?'':'disabled'}`,'small'):''}`;
 return `<div class="pot-tab">${bar}<div class="pot-path" role="list">${nodes}</div><section class="pot-detail"><header><small>노드 ${cur.no}${cur.big?' · 큰 노드':''}</small><h3>${esc(cur.name)} <em>Lv.${lv} / ${cur.max}</em></h3></header><p>${esc(stat)}</p><footer>${act}</footer><small class="pot-note">재료: 원정 완주 3 · 탈출 1~2 · 전멸 1, 승천 3단계마다 +1. 잠재력은 원정과 레이드 모두에 적용됩니다.</small></section></div>`;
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
export function domainView(state,{tab='domains',pick=1,party=[],now=0,craft={set:'A',slot:1},cut=6,marked=[]}={}){
 const gr=state.collection.growth,nav=[['domains','비경'],['storage',`보관함 ${gr.artifacts.length}/${ART_RULES.storage}`],['craft','생성']].map(([k,name])=>button(name,'domain-tab',`data-tab="${k}" aria-pressed="${tab===k}"`,tab===k?'current':'')).join('');
 let body='';
 if(tab==='domains'){
  const d=DOMAINS[pick]||DOMAINS[1],full=party.length===3;
  const cards=Object.values(DOMAINS).map(x=>`<button class="domain-card ${x.id===d.id?'current':''}" data-action="domain-pick" data-id="${x.id}" aria-pressed="${x.id===d.id}"><small>비경 ${x.id} · 돌파 ${gr.domain.clears[x.id]||0}회</small><strong>${esc(x.name)}</strong><span class="domain-sets">${x.sets.map(k=>`<span class="set-${k}"><img src="./assets/artifacts/${k}-1.webp" alt=""><em>${esc(ART_SETS[k].name)}</em></span>`).join('')}</span><p>${esc(x.desc)}</p></button>`).join('');
  const roster=Object.keys(HEROES).filter(id=>state.collection.unlocked.includes(id)).map(id=>{const on=party.includes(id);return `<button class="domain-hero ${on?'on':''}" data-action="domain-hero" data-hero="${id}" aria-pressed="${on}" ${!on&&full?'disabled':''} style="--accent:${HEROES[id].color}"><img src="${faceArt(id,false)}" alt=""><span>${HEROES[id].name}</span></button>`;}).join('');
  body=`${idleBox(state,now)}<div class="domain-cards">${cards}</div><section class="domain-go"><div><h3>${esc(d.name)}</h3><p>짧은 전투 ${d.fights.length}번. 이기면 <b>${d.sets.map(k=>ART_SETS[k].name).join(' · ')}</b> 중에서 성유물 2~3개. 시작 덱 · Lv.1로 싸우고, 성유물과 잠재력이 그대로 붙습니다.</p><div class="domain-sets-fx">${d.sets.map(k=>`<div class="set-line set-${k}"><strong>${esc(ART_SETS[k].name)}</strong><p class="on"><b>2</b>${esc(ART_SETS[k].two)}</p><p class="on"><b>4</b>${esc(ART_SETS[k].four)}</p></div>`).join('')}</div></div><div class="domain-party"><small>출전 ${party.length}/3</small><div class="domain-roster">${roster}</div>${button('비경 진입','domain-start',`data-id="${d.id}" ${full?'':'disabled'}`,'primary')}</div></section>`;
 }else if(tab==='storage'){
  const worn=new Set(Object.values(gr.equipped).flat().filter(x=>x!=null)),list=[...gr.artifacts].sort((a,b)=>artScore(a)-artScore(b)||a.id-b.id),loose=list.filter(a=>!worn.has(a.id)),under=loose.filter(a=>artScore(a)<=cut),sel=marked.filter(id=>loose.some(a=>a.id===id)),gain=ids=>ids.reduce((n,id)=>n+dismantleValue(gr.artifacts.find(a=>a.id===id)),0);
  body=`<div class="storage-bar"><span class="dust"><small>생성 소재</small><b>${gr.dust}</b></span><label class="cut">등급 합계 <b>${cut}</b> 이하 <input type="range" min="4" max="12" value="${cut}" data-action="storage-cut" aria-label="한꺼번에 분해할 등급 합계 기준"></label>${button(`기준 이하 ${under.length}개 한꺼번에 분해 · +${gain(under.map(a=>a.id))}`,'storage-bulk',under.length?'':'disabled','small')}${button(`고른 ${sel.length}개 분해 · +${gain(sel)}`,'storage-melt',sel.length?'':'disabled','small primary')}</div><p class="storage-note">분해: 20 + 보조 옵션 등급(S 3 · A 2 · B 1) = 24~32개. 끼고 있는 성유물은 분해되지 않습니다. 보관함이 ${ART_RULES.storage}개를 넘으면 등급 합계가 낮은 것부터 저절로 분해됩니다.</p><div class="storage-grid">${list.length?list.map(a=>{const owner=artOwner(gr,a.id);return owner?artTile(a,{owner,cls:'worn'}):artTile(a,{action:'storage-mark',selected:sel.includes(a.id)});}).join(''):'<p class="empty">보관함이 비어 있습니다.</p>'}</div>`;
 }else{
  const can=gr.dust>=ART_RULES.craftCost,last=gr.artifacts.find(a=>a.id===craft.last);
  body=`<div class="craft"><div class="craft-pick"><h3>세트</h3><div class="craft-sets">${ART_SET_KEYS.map(k=>`<button class="craft-set set-${k} ${craft.set===k?'current':''}" data-action="craft-set" data-set="${k}" aria-pressed="${craft.set===k}"><img src="./assets/artifacts/${k}-${craft.slot}.webp" alt=""><strong>${esc(ART_SETS[k].name)}</strong><small>2 ${esc(ART_SETS[k].two)}</small></button>`).join('')}</div><h3>칸</h3><div class="craft-slots">${ART_SLOTS.map(s=>button(`${ART_SLOT_NAME[s]}<small>${s===1?'공격력 +20':s===2?'방어력 +15':s===3?'공 · 방 · 체 % 중 하나':'공 · 방 · 체 % · 치명 중 하나'}</small>`,'craft-slot',`data-slot="${s}" aria-pressed="${craft.slot===s}"`,craft.slot===s?'current':'')).join('')}</div></div><aside class="craft-go"><span class="dust"><small>생성 소재</small><b>${gr.dust}</b></span>${button(`생성 · ${ART_RULES.craftCost} 소재`,'craft-go',can?'':'disabled','primary')}<p>세트와 칸을 고릅니다. 3 · 4번 칸의 주 옵션과 보조 옵션 수치는 무작위입니다.</p>${last?`<div class="craft-last"><small>방금 만든 성유물</small>${artTile(last)}</div>`:''}</aside></div>`;
 }
 return `<section class="domain-ui" data-tab="${tab}"><nav class="domain-tabs">${nav}</nav><div class="domain-body">${body}</div></section>`;
}
export function domainResultView(state){
 const r=state.lastDomainResult;if(!r)return '';const d=DOMAINS[r.id],gr=state.collection.growth,arts=r.drops.map(id=>gr.artifacts.find(a=>a.id===id)).filter(Boolean);
 return `<section class="domain-result ${r.cleared?'win':'lose'}"><header><small>${esc(d.name)} · ${r.turns}턴</small><h2>${r.cleared?'비경 돌파':r.reason==='defeat'?'전멸 — 얻은 것이 없습니다':'철수 — 얻은 것이 없습니다'}</h2></header>${r.cleared?`<div class="domain-drops">${arts.map(a=>artTile(a)).join('')}</div>${r.melted?`<p class="storage-note">보관함이 가득 차 등급 합계가 낮은 ${r.melted}개가 분해됐습니다 · 생성 소재 +${r.dust}</p>`:''}`:''}<footer>${button(r.cleared?'한 번 더':'다시 도전','domain-again',`data-id="${r.id}"`,'primary')}${button('확인','domain-ack','','flat')}</footer></section>`;
}
export function domainBar(state){const run=state.domainRun,d=DOMAINS[run?.id];if(!d)return '';return `<div class="raid-bar domain-bar" role="status"><b class="raid-tier">비경 ${d.id}</b><span class="raid-bar-text"><strong>${esc(d.name)}</strong><small>전투 ${Math.min(d.fights.length,run.stage+1)} / ${d.fights.length} · ${state.battle?.turn||1}턴</small></span>${button('철수','domain-retreat','aria-label="비경에서 철수"','small raid-retreat')}</div>`;}
export function domainNextPage(state){const run=state.domainRun,d=DOMAINS[run?.id];return `<section class="center-page domain-next"><div class="content-card"><div class="eyebrow">DOMAIN · ${run.stage} / ${d.fights.length}</div><h2>${esc(d.name)}</h2><p>첫 무리를 넘었습니다. 체력과 정신부담은 그대로 이어집니다.<br>공용 체력 ${state.hp} / ${state.maxHp}</p><div class="action-stack">${button('다음 전투','domain-advance','','primary')}${button('철수','domain-retreat','','flat')}</div></div></section>`;}

/* ---------------- §7 승천 ---------------- */
export function ascensionPicker(state,picked){
 const gr=state.collection.growth,max=gr.ascension.unlocked,lv=Math.max(0,Math.min(max,picked));
 const lines=ASCENSION.filter(x=>x.lv<=lv).map(x=>`<li class="${x.lv===lv?'new':''}"><b>${x.lv}</b>${esc(x.text)}</li>`).join('');
 return `<section class="asc-picker"><header><small>승천 · 열린 단계 ${max} / ${ASC_MAX}</small><div class="asc-step">${button('−','asc-step','data-d="-1" aria-label="승천 단계 낮추기" '+(lv<=0?'disabled':''),'small')}<strong>${lv}<small>단계</small></strong>${button('+','asc-step','data-d="1" aria-label="승천 단계 높이기" '+(lv>=max?'disabled':''),'small')}</div></header><ul class="asc-list">${lines}</ul><p class="asc-note">세이브 기록에 <b>승천 각인 ${lv}</b>이 남습니다${lv?` · 레이드에서 공격력 · 방어력 · 체력 +${Math.round((imprintMul(lv)-1)*100)}%`:''}. 완주하면 다음 단계가 열리고, 3단계마다 잠재력 재료 +1.</p></section>`;
}
