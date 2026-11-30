// v0.49 §1 결손 글리치: 결손(3단계) 부위를 전투 스프라이트 위에서 노이즈 줄무늬 패치로 덮는다.
// 덮개 방식(A안): .fighter 안, 스프라이트 바로 뒤에 .loss-glitch 상자를 두고 "실제로 그려진 그림"에 맞춘다.
// 좌표는 dist/layout-tuning.js의 LOSS_BOXES(그려진 그림 기준 %). 움직임은 전부 CSS — 여기서는 놓을 때와 자세가 바뀔 때만 계산한다.
import {LOSS_PARTS,lossBox} from './layout-tuning.js';
// 패치마다 시작 칸과 속도(0.9~1.1배)를 다르게: 전투원 · 부위 이름으로 정해지는 값이라 다시 그려도 같다.
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const BASE_MS=1067; // 한 칸 4프레임(약 133ms) × 8칸
/** 지금 결손으로 보여야 하는 부위. forced(편집 모드의 결손 강제 켜기)는 화면 표시만 바꾼다. */
export function lossParts(hero,forced=null){return LOSS_PARTS.filter(part=>forced?.includes?.(part)||hero?.body?.[part]===3);}
/** heroFighter가 스프라이트 바로 뒤에 넣는 덮개. 결손 부위가 없으면 빈 문자열. */
export function lossLayerHTML(id,hero,{pose='idle',forced=null,still=false}={}){
 const parts=lossParts(hero,forced);if(!parts.length)return '';
 return `<span class="loss-glitch${still?' still':''}" data-loss="${id}" aria-hidden="true">${parts.map(part=>{const h=hash(id+':'+part),speed=.9+(h%201)/1000,ms=Math.round(BASE_MS/speed),cell=(h>>>8)%8,b=lossBox(id,pose,part);
  return `<i class="loss-patch${b?'':' off'}" data-part="${part}" style="${b?boxVars(b):''}--t:${ms}ms;--d:${-Math.round(ms*cell/8)}ms;--o:${((h>>>12)%100)/100};--j:${-((h>>>20)%19)*100}ms"></i>`;}).join('')}</span>`;
}
const boxVars=b=>`--x:${b.x};--y:${b.y};--w:${b.w};--h:${b.h};--r:${b.r||0};`;
function applyBox(patch,b){if(!b){patch.classList.add('off');return;}patch.classList.remove('off');for(const k of ['x','y','w','h'])patch.style.setProperty('--'+k,b[k]);patch.style.setProperty('--r',b.r||0);}
/** 덮개를 스프라이트의 "그려진 그림"에 맞춘다(object-fit:contain의 빈 여백을 뺀 사각형). 변환 기준점도 스프라이트와 같은 점으로. */
export function placeLossLayer(layer){
 const sprite=layer.parentElement?.querySelector(':scope>.sprite');if(!sprite)return;
 const w=sprite.offsetWidth,h=sprite.offsetHeight;if(!w||!h)return;
 if(!sprite.naturalWidth&&!sprite.dataset.lossWait){sprite.dataset.lossWait='1';sprite.addEventListener('load',()=>{delete sprite.dataset.lossWait;if(layer.isConnected)placeLossLayer(layer);},{once:true});}
 const nw=sprite.naturalWidth||1,nh=sprite.naturalHeight||1,k=Math.min(w/nw,h/nh),dw=nw*k,dh=nh*k,cs=getComputedStyle(sprite);
 const [px,py]=(cs.objectPosition||'50% 50%').split(' ').map(v=>parseFloat(v)/100),[tx,ty]=(cs.transformOrigin||'').split(' ').map(parseFloat);
 const ox=(w-dw)*(Number.isFinite(px)?px:.5),oy=(h-dh)*(Number.isFinite(py)?py:.5),left=parseFloat(cs.left)||0,top=parseFloat(cs.top)||0;
 // offsetLeft는 정수로 반올림되므로, 자리 잡힌 정적 위치(정수)에 소수점까지 있는 left · top을 다시 더한다.
 const baseX=sprite.offsetLeft-Math.round(left),baseY=sprite.offsetTop-Math.round(top),s=layer.style;
 s.left=(baseX+left+ox)+'px';s.top=(baseY+top+oy)+'px';s.width=dw+'px';s.height=dh+'px';s.setProperty('--side',dh+'px');
 s.transformOrigin=`${(Number.isFinite(tx)?tx:w/2)-ox}px ${(Number.isFinite(ty)?ty:h)-oy}px`;
 const own=sprite.style.scale;if(own)s.scale=own;else s.removeProperty('scale');
}
/** 자세가 바뀌었을 때: .fighter의 data-pose를 갱신하고 패치 좌표를 그 자세 값으로. 좌표가 없는 부위는 80ms 페이드로 숨는다(CSS). */
export function setLossPose(fighter,pose){
 if(!fighter)return;if(pose&&pose!=='idle')fighter.dataset.pose=pose;else delete fighter.dataset.pose;
 const layer=fighter.querySelector(':scope>.loss-glitch');if(!layer)return;const id=layer.dataset.loss,p=fighter.dataset.pose||(fighter.classList.contains('collapsed')?'collapse':'idle');
 for(const patch of layer.children)applyBox(patch,lossBox(id,p,patch.dataset.part));
 placeLossLayer(layer);
}
/** 그린 직후 한 번: 화면에 있는 덮개를 모두 제자리에. 덮개가 없으면 아무 계산도 하지 않는다. */
export function syncLossGlitch(root=document){const layers=root.querySelectorAll('.loss-glitch');for(const layer of layers)placeLossLayer(layer);return layers.length;}
/** 스프라이트에 거는 웹 애니메이션을 덮개에도 똑같이 걸기 위한 짝 찾기(motion.js). */
export const lossTwin=el=>el?.classList?.contains('sprite')?el.parentElement?.querySelector(':scope>.loss-glitch'):null;
