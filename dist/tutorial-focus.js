import {TUTORIAL_COPY} from './condition-ui.js';
export function guidePosition(rect,width,height,viewWidth,viewHeight,other=[],avoid=[]){
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),gap=14,candidates=[{x:rect.x+rect.width+gap,y:rect.y},{x:rect.x-width-gap,y:rect.y},{x:rect.x+(rect.width-width)/2,y:rect.y-height-gap},{x:rect.x+(rect.width-width)/2,y:rect.y+rect.height+gap}];
 const all=[rect,...other],minY=Math.min(...all.map(r=>r.y)),maxY=Math.max(...all.map(r=>r.y+r.height));candidates.push({x:rect.x+(rect.width-width)/2,y:minY-height-gap},{x:rect.x+(rect.width-width)/2,y:maxY+gap},{x:(viewWidth-width)/2,y:64},{x:16,y:64},{x:viewWidth-width-16,y:64},{x:(viewWidth-width)/2,y:(viewHeight-height)/2});
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+height,b.y+b.height)-Math.max(a.y,b.y));
 // v0.26: highlighted targets must stay clear; other live information (enemy stats, end turn, hand) should stay clear when possible.
 const cost=p=>[rect,...other].reduce((n,r)=>n+overlap(p,r)*3,0)+avoid.reduce((n,r)=>n+overlap(p,r),0);
 return candidates.map(p=>({x:clamp(p.x,8,viewWidth-width-8),y:clamp(p.y,8,viewHeight-height-8)})).map((p,i)=>({p,c:cost(p)+i*.01})).sort((a,b)=>a.c-b.c)[0].p;
}
/* v0.53 §4-1: 첫 원정 튜토리얼이 짚는 대상은 여기 한 표에. 「hand:카드키」는 손패에서 그 카드.
   tests/tutorial-targets.test.mjs가 단계마다 QA 장면에서 이 선택자가 잡히는지 본다(화면을 고치다 깨지면 실패). */
export const TUTORIAL_TARGETS=Object.freeze({cost:['.hand'],'attack-select':['hand:l_strike'],'attack-use':['[data-enemy]','hand:l_strike'],'defense-select':['hand:l_guard'],'defense-use':['hand:l_guard'],'end-turn':['[data-action="end-turn"]','.ap-meter'],refill:['.ap-meter'],'partner-intro':['[data-action="support"][data-hero="lohen"]'],'partner-select':['[data-action="support"][data-hero="lohen"]'],'partner-use':['[data-enemy]','[data-skill-card]'],free:[],'lobby-guide':['[data-action="return-lobby"]'],'return-guide':['.lobby-run [data-action="lobby-expedition"]']});
export class TutorialFocus{
 constructor(getState,blocked){this.getState=getState;this.blocked=blocked;this.root=null;this.pending=0;window.addEventListener('resize',()=>this.update());}
 hide(){this.root?.remove();this.root=null;}
 update(){this.until=performance.now()+550;cancelAnimationFrame(this.pending);const tick=()=>{this.paint();if(performance.now()<this.until)this.pending=requestAnimationFrame(tick);};this.pending=requestAnimationFrame(tick);}
 paint(){const s=this.getState(),step=s.tutorial?.step,round=step==='lobby-guide'&&s.phase==='base'||step==='return-guide'&&s.phase==='lobby';if(!s.tutorial?.active||(s.phase!=='battle'&&!round)||this.blocked()){this.hide();return;}
 if(round)return this.paintRound(step);
 const find=sel=>{if(sel.startsWith('hand:')){const key=sel.slice(5);return [...document.querySelectorAll('.hand [data-card]')].find(el=>s.battle.hand.find(c=>c.uid===el.dataset.card)?.key===key);}return document.querySelector(sel);};
 const targets=(TUTORIAL_TARGETS[step]||[]).map(find);
 let rects=targets.filter(Boolean).map(el=>{const r=el.getBoundingClientRect(),pad=7;return {x:Math.max(0,r.x-pad),y:Math.max(0,r.y-pad),width:r.width+pad*2,height:r.height+pad*2};});
 if(step==='cost'){
  const cards=[...document.querySelectorAll('.hand [data-card]')].map(el=>el.getBoundingClientRect());
  if(cards.length){
   const x=Math.max(0,Math.min(...cards.map(r=>r.left))-5),y=Math.max(0,Math.min(...cards.map(r=>r.top))-5);
   rects=[{x,y,width:Math.min(innerWidth,Math.max(...cards.map(r=>r.right))+5)-x,height:Math.min(innerHeight,Math.max(...cards.map(r=>r.bottom))+5)-y}];
  }
 }
 if(!this.root){this.root=document.createElement('div');this.root.id='tutorial-focus';document.body.append(this.root);}
 const [title,text]=TUTORIAL_COPY[step]||TUTORIAL_COPY.free,w=innerWidth,h=innerHeight,path=`M0 0H${w}V${h}H0Z`+rects.map(r=>`M${r.x} ${r.y}v${r.height}h${r.width}v-${r.height}Z`).join('');
 if(this.root.dataset.step!==step)this.root.innerHTML=`${rects.length?`<svg class="tutorial-mask" width="${w}" height="${h}" aria-hidden="true"><defs><mask id="tutorial-cutout"><rect width="100%" height="100%" fill="white"/><g class="tutorial-holes">${rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="black"/>`).join('')}</g></mask></defs><rect class="tutorial-dimmer" width="100%" height="100%" mask="url(#tutorial-cutout)"/><path class="tutorial-blocker" d="${path}" fill-rule="evenodd"/><g class="tutorial-rings">${rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="5"/>`).join('')}</g></svg>`:''}<div class="tutorial-callout"><aside class="tutorial-note" aria-label="튜토리얼 안내" aria-live="polite"><strong>${title}</strong><p>${text}</p><div class="tutorial-note-actions">${['cost','refill'].includes(step)?'<button data-action="tutorial-next"><span aria-hidden="true">◆</span> 다음</button>':''}<button class="tutorial-skip-near" data-action="tutorial-skip">튜토리얼 건너뛰기</button></div></aside></div>`;
 const svg=this.root.querySelector('.tutorial-mask');if(svg){svg.setAttribute('width',w);svg.setAttribute('height',h);svg.querySelector('path').setAttribute('d',path);svg.querySelector('.tutorial-holes').innerHTML=rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="black"/>`).join('');svg.querySelector('.tutorial-rings').innerHTML=rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="5"/>`).join('');}
 const mask=this.root.querySelector('.tutorial-mask path');if(mask&&!mask.dataset.bound){mask.dataset.bound='true';for(const event of ['pointerdown','click'])mask?.addEventListener(event,e=>{e.stopPropagation();e.preventDefault();});}
 const box=this.root.querySelector('.tutorial-callout'),r=box.getBoundingClientRect(),avoid=[...document.querySelectorAll('[data-enemy],[data-action="end-turn"],.hand,.ap-meter,.hud-profile')].filter(el=>!targets.includes(el)).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height),p=rects.length?guidePosition(rects[0],r.width,r.height,w,h,rects.slice(1),avoid):guidePosition({x:w/2,y:h/2,width:1,height:1},r.width,r.height,w,h,[],avoid);box.style.left=p.x+'px';box.style.top=p.y+'px';this.root.dataset.step=step;
 }
 // v0.36 8단계: 튜토리얼의 끝. 거점의 「로비」 버튼과 로비의 「원정으로 돌아가기」 버튼을 짚어 준다.
 paintRound(step){const target=document.querySelector(TUTORIAL_TARGETS[step][0]);if(!target){this.hide();return;}
  const b=target.getBoundingClientRect(),pad=7,r={x:Math.max(0,b.x-pad),y:Math.max(0,b.y-pad),width:b.width+pad*2,height:b.height+pad*2},w=innerWidth,h=innerHeight,[title,text]=TUTORIAL_COPY[step],path=`M0 0H${w}V${h}H0ZM${r.x} ${r.y}v${r.height}h${r.width}v-${r.height}Z`;
  if(!this.root){this.root=document.createElement('div');this.root.id='tutorial-focus';document.body.append(this.root);}
  if(this.root.dataset.step!==step)this.root.innerHTML=`<svg class="tutorial-mask" width="${w}" height="${h}" aria-hidden="true"><defs><mask id="tutorial-cutout"><rect width="100%" height="100%" fill="white"/><g class="tutorial-holes"></g></mask></defs><rect class="tutorial-dimmer" width="100%" height="100%" mask="url(#tutorial-cutout)"/><path class="tutorial-blocker" fill-rule="evenodd"/><g class="tutorial-rings"></g></svg><div class="tutorial-callout"><aside class="tutorial-note" aria-label="튜토리얼 안내" aria-live="polite"><strong>${title}</strong><p>${text}</p></aside></div>`;
  const svg=this.root.querySelector('.tutorial-mask'),rect=`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}"`;svg.setAttribute('width',w);svg.setAttribute('height',h);svg.querySelector('path').setAttribute('d',path);svg.querySelector('.tutorial-holes').innerHTML=rect+' fill="black"/>';svg.querySelector('.tutorial-rings').innerHTML=rect+' rx="5"/>';
  const mask=svg.querySelector('path');if(!mask.dataset.bound){mask.dataset.bound='true';for(const event of ['pointerdown','click'])mask.addEventListener(event,e=>{e.stopPropagation();e.preventDefault();});}
  const box=this.root.querySelector('.tutorial-callout'),size=box.getBoundingClientRect(),p=guidePosition(r,size.width,size.height,w,h);box.style.left=p.x+'px';box.style.top=p.y+'px';this.root.dataset.step=step;
 }
}
