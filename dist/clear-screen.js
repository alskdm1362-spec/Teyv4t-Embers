/* v0.51 #5 · #5-1 · #5-2 클리어 화면 — 원정 완주와 비경 돌파가 같이 쓴다.
   왼쪽: MVP 전투원(누적 피해 · 막아낸 피해 · 카드 효과 발동 수로 고른다, engine.mvpOf).
   오른쪽 위: 「탐사 완료」. 오른쪽 아래: 보상과 「다음」. */
import {HEROES} from './engine.js';
import {standingArt} from './cast36.js';
import {faceArt} from './condition-ui.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Math.round(n||0).toLocaleString();
export const CLEAR_STATS=[['dmg','누적 피해'],['block','막아낸 피해'],['cards','카드 효과 발동']];

export function clearScreenView({kicker='',title='탐사 완료',subtitle='',party=[],stats={},mvp=null,rewards='',rewardTitle='보상',actions=''}){
 const m=mvp&&HEROES[mvp.id]?mvp:null,h=m?HEROES[m.id]:null;
 const others=party.map(id=>{const st=stats[id]||{},on=m?.id===id;return `<li class="${on?'mvp':''}" style="--accent:${HEROES[id].color}"><img src="${faceArt(id,false)}" alt=""><strong>${HEROES[id].name}</strong>${CLEAR_STATS.map(([k])=>`<span>${num(st[k])}</span>`).join('')}</li>`;}).join('');
 return `<section class="clear-screen" ${h?`style="--accent:${h.color}"`:''}>
 <div class="cs-mvp">${h?`<img class="cs-art" src="${standingArt(m.id)}" alt="${h.name}" draggable="false"><div class="cs-mvp-copy"><span class="cs-badge">MVP</span><h3>${h.name}</h3><dl>${CLEAR_STATS.map(([k,label])=>`<div><dt>${label}</dt><dd>${num(m[k])}</dd></div>`).join('')}</dl></div>`:''}</div>
 <header class="cs-head"><small>${esc(kicker)}</small><h2>${esc(title)}</h2>${subtitle?`<p>${esc(subtitle)}</p>`:''}</header>
 <div class="cs-side"><ul class="cs-party" aria-label="전투원 기록"><li class="cs-party-head"><i></i><strong>전투원</strong>${CLEAR_STATS.map(([,l])=>`<span>${l}</span>`).join('')}</li>${others}</ul>
 <section class="cs-rewards"><h4>${esc(rewardTitle)}</h4>${rewards}</section><footer class="cs-actions">${actions}</footer></div></section>`;
}
