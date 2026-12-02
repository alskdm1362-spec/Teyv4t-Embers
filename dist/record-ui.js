/* v0.51 세이브 데이터 기록 화면 조각 (#7 · #7-1 · #2 · #3 · #12-1).
   - recordRow: 목록 한 줄(얼굴 아이콘 · 이름 · 세이브 날짜 · 레벨 · 전투력 · 카드 줄)
   - teamSlot: 팀 편성 자리. 빈 자리를 누르면 기록 화면(recordPickerView)이 열리고, 세이브를 누르면 그 자리에 들어간다.
   - recordPickerView: 팀에 넣을 세이브를 고르는 기록 화면.
   상세(카드 그림)는 app.js의 recordDetail이 그린다. */
import {HEROES,CARDS,PARTY_SIZE} from './engine.js';
import {faceArt} from './condition-ui.js';
import {standingArt} from './cast36.js';
import {cardArtwork} from './cast-art.js';
import {saveMarks} from './growth-ui.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=d=>`<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const RECORD_ICONS={
 star:'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z',
 lock:'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z',
 trash:'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13'
};
export const recordIcon=n=>svg(RECORD_ICONS[n]);
const awakened=e=>Object.keys(e.upgrades||{}).length;
// 카드 줄: 작은 그림 최대 7장 + 나머지 수.
function cardStrip(e,max=7){
 const keys=e.deck||[],shown=keys.slice(0,max).map(k=>{let src='';try{src=cardArtwork(e.hero,CARDS[k]||{},k);}catch{src='';}return `<i class="rr-card ${e.upgrades?.[k]?'awakened':''}" title="${esc(CARDS[k]?.name||k)}">${src?`<img src="${src}" alt="" loading="lazy">`:''}</i>`;}).join('');
 return `<span class="rr-cards" aria-label="카드 ${keys.length}장">${shown}${keys.length>max?`<b>+${keys.length-max}</b>`:''}</span>`;
}
export const recordFace=hero=>`<img class="rr-face" src="${faceArt(hero,false)}" alt="" draggable="false">`;
export function recordRow(e,{action='record-open',selected=false,disabled=false,note='',extra=''}={}){
 const h=HEROES[e.hero];
 return `<button class="record-row ${selected?'selected':''} ${disabled?'is-off':''}" data-action="${action}" data-hero="${e.hero}" data-id="${esc(e.id)}" style="--accent:${h.color}" aria-pressed="${selected}" ${disabled?'disabled':''} ${extra}>
 ${recordFace(e.hero)}<span class="rr-name"><strong>${h.name}${e.fav?`<i class="rr-flag fav" title="즐겨찾기">${recordIcon('star')}</i>`:''}${e.locked?`<i class="rr-flag lock" title="잠금">${recordIcon('lock')}</i>`:''}</strong><small>${esc(e.savedAt||'')}</small></span>
 <span class="rr-num"><small>레벨</small><b>${e.level||1}</b></span><span class="rr-num power"><small>전투력</small><b>${e.value||0}</b></span>${cardStrip(e)}${note?`<em class="rr-note">${esc(note)}</em>`:''}</button>`;
}
// 즐겨찾기 먼저, 그다음 최근 기록 순.
export const sortRecords=list=>[...list].sort((a,b)=>(b.fav?1:0)-(a.fav?1:0));

// 팀 자리. ctx = domain | raid | preset, 자리 번호 i.
// lost = 그 자리가 가리키던 기록이 지워졌거나 교체됨(v0.54 §1-1). 빈 자리처럼 눌러서 다시 채운다.
export function teamSlot(e,i,ctx,{locked=false,lost=false}={}){
 if(!e)return `<button class="team-slot empty ${lost?'lost':''}" data-action="team-slot" data-ctx="${ctx}" data-slot="${i}" aria-label="${lost?'사라진 기록':'빈 자리'} ${i+1} · 기록 화면 열기"><span class="ts-plus" aria-hidden="true">＋</span><small>${lost?'사라진 기록':'빈 자리'}</small><em>${lost?'지워졌거나 교체된 기록입니다 · 눌러서 다시 고르기':'눌러서 세이브 데이터 고르기'}</em></button>`;
 const h=HEROES[e.hero];
 return `<button class="team-slot filled" data-action="team-slot" data-ctx="${ctx}" data-slot="${i}" style="--accent:${h.color}" aria-label="${h.name} 자리 · 바꾸기" ${locked?'disabled':''}><img class="ts-art" src="${standingArt(e.hero)}" alt="" draggable="false"><span class="ts-copy"><strong>${h.name}${saveMarks(e)}</strong><small>${esc(e.savedAt||'')}</small><em>Lv.${e.level||1} · 전투력 ${e.value||0} · 덱 ${e.deck?.length||0} · 각성 ${awakened(e)}</em></span><span class="ts-clear" data-action="team-clear" data-ctx="${ctx}" data-slot="${i}" role="button" aria-label="${h.name} 빼기">×</span></button>`;
}
export function presetChips(presets,ctx,current=-1){
 return `<div class="preset-chips" role="group" aria-label="프리셋 불러오기"><small>프리셋</small>${presets.map((p,i)=>{const n=p.saves.filter(Boolean).length;return `<button class="preset-chip ${i===current?'current':''}" data-action="preset-load" data-ctx="${ctx}" data-index="${i}" ${n?'':'disabled'} aria-label="프리셋 ${i+1} 불러오기 · ${n}명">${i+1}<small>${n}/${PARTY_SIZE}</small></button>`;}).join('')}</div>`;
}

/* 기록 화면(팀에 넣기). all = 모든 세이브, team = 지금 팀의 세이브 id 셋, used = 쓸 수 없는 id(레이드에서 이미 출격). */
export function recordPickerView({all,team,slot,ctx,used=new Set(),filter='all'}){
 const taken=new Set(team.map((id,i)=>i===slot?null:all.find(e=>e.id===id)?.hero).filter(Boolean));
 const heroes=[...new Set(all.map(e=>e.hero))];
 const tabs=[`<button class="rp-tab ${filter==='all'?'current':''}" data-action="record-filter" data-hero="all" aria-pressed="${filter==='all'}">전체<small>${all.length}</small></button>`,...heroes.map(id=>`<button class="rp-tab ${filter===id?'current':''}" data-action="record-filter" data-hero="${id}" style="--accent:${HEROES[id].color}" aria-pressed="${filter===id}">${recordFace(id)}<small>${all.filter(e=>e.hero===id).length}</small></button>`)].join('');
 const list=sortRecords(all.filter(e=>filter==='all'||e.hero===filter));
 const rows=list.map(e=>{const off=used.has(e.id)?'출격함':taken.has(e.hero)?'다른 자리에 있음':'';return recordRow(e,{action:'record-place',disabled:!!off,note:off,selected:team[slot]===e.id});}).join('');
 return `<section class="record-picker" data-ctx="${ctx}"><header>${`<button class="rp-back" data-action="record-back" aria-label="팀 편성으로">◀</button>`}<div><small>${slot+1}번 자리</small><h2>기록</h2></div><p>세이브 데이터를 누르면 그 자리에 들어갑니다. 전투원마다 하나씩.</p></header><nav class="rp-tabs" aria-label="전투원">${tabs}</nav><div class="rp-list">${rows||'<p class="empty">아직 세이브 데이터가 없습니다. 원정을 마치면 참여한 전투원의 빌드를 남길 수 있습니다.</p>'}</div></section>`;
}
