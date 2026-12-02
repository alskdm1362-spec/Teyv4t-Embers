/* v0.51 #5 → v0.52 #1 클리어 화면 — 원정 완주와 비경 돌파가 같이 쓴다. 참고 이미지(결과 화면) 구조를 따른다:
   왼쪽: 우주빛 배경의 동심원 궤도 + MVP 전투원 큰 그림, 왼쪽 위 왕관 MVP 원형 배지(아래에 MVP 기록).
   오른쪽 위: 「탐사 완료」와 MVP의 레벨 · 경험치 막대. 그 아래 잠재력 띠.
   가운데: 전투원별 기록(누적 피해 · 막아낸 피해 · 카드 효과 발동).
   아래: 「| 보상」 7×2 칸(빈 칸은 사선), 맨 아래 「다시하기」(일반 버튼) · 「확인」(금색 primary). */
import {HEROES} from './engine.js';
import {standingArt} from './cast36.js';
import {faceArt} from './condition-ui.js';
import {artScore,artIcon,artName} from './growth.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Math.round(n||0).toLocaleString();
export const CLEAR_STATS=[['dmg','누적 피해'],['block','막아낸 피해'],['cards','카드 효과 발동']];
export const REWARD_SLOTS=14;
const CROWN='<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M4 26 8 6l10 10 6-13 6 13L40 6l4 20z" fill="currentColor" opacity=".9"/><path d="M6 29h36" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ATOM='<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="20" cy="20" rx="17" ry="6.5"/><ellipse cx="20" cy="20" rx="17" ry="6.5" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="17" ry="6.5" transform="rotate(120 20 20)"/><circle cx="20" cy="20" r="3.2" fill="currentColor"/></svg>';
// 잠재력 재료 아이콘: 전투원 색으로 물든 결정. 그림 자료가 없어 UI 벡터로 그린다(전용 아이콘이 오면 교체).
export const crystalIcon=color=>`<svg class="cs-crystal" viewBox="0 0 48 48" aria-hidden="true" style="--c:${color}"><path d="M24 3 35 15 30 44H18L13 15z" fill="var(--c)" opacity=".85"/><path d="M24 3 30 44H24z" fill="#fff" opacity=".28"/><path d="M13 15h22L24 3z" fill="#fff" opacity=".42"/><path d="M8 24 13 15 18 44 10 38z" fill="var(--c)" opacity=".55"/><path d="M40 24 35 15 30 44 38 38z" fill="var(--c)" opacity=".45"/></svg>`;

// 비경 돌파 보상 칸: 얻은 성유물(등급 테두리 · 오른쪽 아래 S/A/B), 누르면 data-action="clear-art"(첫 클리어 튜토리얼이 이 칸을 짚는다).
export function domainClearRewards(arts,{pick=null,dust=0}={}){const tone=a=>{const n=artScore(a);return n>=10?'gold':n>=7?'blue':'gray';};
 return [...arts.map(a=>({icon:`<img src="${artIcon(a)}" alt="">`,count:{gold:'S',blue:'A',gray:'B'}[tone(a)],tone:tone(a),label:artName(a),action:'clear-art',attrs:`data-id="${a.id}"`,selected:pick?.id===a.id})),...(dust?[{icon:'<span class="cs-dust" aria-hidden="true"></span>',count:dust,tone:'gray',label:'생성 소재'}]:[])];}
export const DOMAIN_CLEAR_ACTIONS=r=>({primary:{label:'확인',action:'domain-ack'},secondary:{label:'다시하기',action:'domain-again',attrs:`data-id="${r.id}"`}});
/* rewards: [{icon(html), count, tone('gold'|'blue'|'gray'), label, action, attrs, selected}] */
/* v0.53(12-02 20:44): animate면 등장 연출 — 「탐사 완료」 글씨 → MVP 그림 → 기록 → 보상 칸에 받은 보상이 하나씩. 같은 결과를 다시 그릴 때(상세 열기 등)는 끈다. */
export function clearScreenView({kicker='',title='탐사 완료',party=[],stats={},mvp=null,level=null,potential=null,rewards=[],detail='',primary=null,secondary=null,animate=false}){
 const m=mvp&&HEROES[mvp.id]?mvp:null,h=m?HEROES[m.id]:null;
 const rows=party.map(id=>{const st=stats[id]||{};return `<li class="${m?.id===id?'mvp':''}" style="--accent:${HEROES[id].color}"><img src="${faceArt(id,false)}" alt=""><strong>${HEROES[id].name}</strong>${CLEAR_STATS.map(([k])=>`<span>${num(st[k])}</span>`).join('')}</li>`;}).join('');
 const slots=Array.from({length:Math.max(REWARD_SLOTS,rewards.length)},(_,i)=>{const r=rewards[i];if(!r)return '<i class="cs-slot empty" aria-hidden="true"></i>';
  const tag=r.action?'button':'span';return `<${tag} class="cs-slot tone-${r.tone||'gray'} ${r.selected?'selected':''}" style="--i:${i}" ${r.action?`data-action="${r.action}" ${r.attrs||''} aria-pressed="${!!r.selected}"`:''} title="${esc(r.label||'')}" aria-label="${esc(r.label||'')}${r.count!=null?' '+esc(r.count):''}">${r.icon||''}${r.count!=null?`<b>${esc(r.count)}</b>`:''}</${tag}>`;}).join('');
 const lv=level?`<div class="cs-level"><span class="cs-level-face">${h?`<img src="${faceArt(m.id,false)}" alt="">`:''}</span><strong>LV.${level.lv}</strong><small class="cs-level-xp">${level.max?'MAX':`(${level.xp}/${level.need})`}</small><div class="cs-xp" aria-hidden="true"><i style="width:${level.max?100:Math.max(0,Math.min(100,Math.round(level.xp/level.need*100)))}%"></i></div></div>`:'';
 const pot=potential?`<div class="cs-pot"><span class="cs-pot-icon">${ATOM}</span><span class="cs-pot-copy"><strong>${esc(potential.name)}</strong><small>${esc(potential.sub)}</small></span><span class="cs-pot-value">${crystalIcon(potential.color||'#cdbbff')}<b>${esc(potential.value)}</b></span></div>`:'';
 // 버튼은 잔불 공용 톤: 확인 = 금색 primary, 다시하기 = 일반 버튼.
 const pill=(p,cls)=>p?`<button class="cs-pill ${cls}${cls.includes('cs-ok')?' primary':''}" data-action="${p.action}" ${p.attrs||''}><span>${p.label}</span>${p.note?`<small>${p.note}</small>`:''}</button>`:'';
 return `<section class="clear-screen clear-v52 ${animate?'cs-anim':''}" style="${h?`--accent:${h.color};`:''}--n:${rewards.length}">
 ${animate?`<div class="cs-flash" aria-hidden="true"><span>${esc(title)}</span></div>`:''}
 <div class="cs-sky" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i><i class="o4"></i><i class="stars"></i></div>
 ${h?`<img class="cs-art" src="${standingArt(m.id)}" alt="${h.name}" draggable="false">`:''}
 <div class="cs-badge-wrap">${h?`<div class="cs-badge" aria-label="MVP">${CROWN}<span>MVP</span></div><div class="cs-mvp-copy"><h3>${h.name}</h3><dl>${CLEAR_STATS.map(([k,label])=>`<div><dt>${label}</dt><dd>${num(m[k])}</dd></div>`).join('')}</dl></div>`:''}</div>
 <div class="cs-side">
  <header class="cs-head"><small>${esc(kicker)}</small><h2>${esc(title)}</h2></header>
  ${lv}${pot}
  <ul class="cs-party" aria-label="전투원 기록"><li class="cs-party-head"><i></i><strong>전투원</strong>${CLEAR_STATS.map(([,l])=>`<span>${l}</span>`).join('')}</li>${rows}</ul>
  <section class="cs-rewards"><h4>보상</h4>${detail?`<div class="cs-detail">${detail}</div>`:''}<div class="cs-grid">${slots}</div></section>
  <footer class="cs-actions">${pill(secondary,'cs-retry')}${pill(primary,'cs-ok cs-next')}</footer>
 </div></section>`;
}
