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
