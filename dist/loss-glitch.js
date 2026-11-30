// v0.49 §1 결손 표현: 결손(3단계) 부위를 전투 스프라이트에서 — 눈은 노이즈 줄무늬 패치로 덮고, 팔다리는 마스크로 비운 뒤 절단면에만 얇은 띠를 둔다(2판 §1-6).
// 덮개 방식(A안): .fighter 안, 스프라이트 바로 뒤에 .loss-glitch 상자를 두고 "실제로 그려진 그림"에 맞춘다.
// 좌표는 dist/layout-tuning.js의 LOSS_BOXES(그려진 그림 기준 %). 움직임은 전부 CSS — 여기서는 놓을 때와 자세가 바뀔 때만 계산한다.
import {LOSS_PARTS,lossBox,isLimb} from './layout-tuning.js';
// 패치마다 시작 칸과 속도(0.9~1.1배)를 다르게: 전투원 · 부위 이름으로 정해지는 값이라 다시 그려도 같다.
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const BASE_MS=1067; // 한 칸 4프레임(약 133ms) × 8칸
/** 지금 결손으로 보여야 하는 부위. forced(편집 모드의 결손 강제 켜기)는 화면 표시만 바꾼다. */
export function lossParts(hero,forced=null){return LOSS_PARTS.filter(part=>forced?.includes?.(part)||hero?.body?.[part]===3);}
// ── 2판 §1-6 팔다리: 통째로 덮지 않는다. 그림(img)을 마스크로 비우고, 몸과 이어지는 절단면에만 얇은 띠를 둔다. ──
const FRAG_SIZE=[.7,.5,.35],FRAG_ALPHA=[.8,.55,.3];
/** 팔다리 한 칸 → 절단면 위치 · 팔다리 쪽 방향 · 띠 · 파편(모두 "그려진 그림" 기준 %).
 *  joint a = 회전 전 위쪽 변, b = 아래쪽 변. 띠 두께 = 길이(h)의 band%, 폭 = w의 110%, 간격(gap) · 흐림(feather)은 그림 한 변 대비 %. */
export function limbPieces(b){
 const rad=(b.r||0)*Math.PI/180,s=b.joint==='b'?-1:1,dx=-Math.sin(rad)*s,dy=Math.cos(rad)*s,jx=b.x-dx*b.h/2,jy=b.y-dy*b.h/2;
 const t=b.h*b.band/100,w=b.w*1.1,cx=jx+dx*(b.gap+t/2),cy=jy+dy*(b.gap+t/2),r=b.r||0;
 return {joint:{x:jx,y:jy},dir:{x:dx,y:dy},band:{x:cx,y:cy,w,h:t,r},
  frags:FRAG_SIZE.slice(0,Math.max(0,Math.min(3,b.frags|0))).map((k,i)=>({x:cx+dx*1.5*t*(i+1),y:cy+dy*1.5*t*(i+1),w:w*k,h:t*k,r,a:FRAG_ALPHA[i]}))};
}
const n2=v=>+(+v).toFixed(3);
/** 결손 팔다리 사각형들로 만든 SVG 마스크(100×100 = 그려진 그림). 흰 곳은 보이고, 사각형 안은 alpha만큼만 남는다.
 *  바깥 세 변은 feGaussianBlur로 흐리고(사각형 바깥으로 feather%만큼 번진다), 절단면 변은 사각형을 그 너머로 늘린 뒤 잘라(clip) 칼같이 둔다. */
export function lossMaskSVG(boxes){
 const defs=[],shapes=[];
 boxes.forEach((b,i)=>{const f=Math.max(0,+b.feather||0),m=f*4+1,a=Math.round(Math.max(0,Math.min(.5,+b.alpha||0))*255),top=b.joint!=='b';
  // 로컬 좌표: 중심 (0,0), 길이 방향이 y. 절단면 쪽으로 m만큼 늘려 그리고, 절단면에서 자른다.
  // 바깥 세 변은 흐림만큼(f) 넓혀 그린다 — 사각형 안은 끝까지 비워지고, 흐려지는 구간은 사각형 바깥에 놓인다.
  const y0=top?-b.h/2-m:-b.h/2-f,cy0=top?-b.h/2:-b.h/2-m;
  defs.push(`<clipPath id="c${i}"><rect x="${n2(-b.w/2-m)}" y="${n2(cy0)}" width="${n2(b.w+m*2)}" height="${n2(b.h+m)}"/></clipPath>`);
  if(f>0)defs.push(`<filter id="f${i}" filterUnits="userSpaceOnUse" x="-150" y="-150" width="300" height="300"><feGaussianBlur stdDeviation="${n2(f/2)}"/></filter>`);
  shapes.push(`<g transform="translate(${n2(b.x)} ${n2(b.y)}) rotate(${n2(b.r||0)})"><g clip-path="url(#c${i})"><rect x="${n2(-b.w/2-f)}" y="${n2(y0)}" width="${n2(b.w+f*2)}" height="${n2(b.h+m+f)}" fill="rgb(${a},${a},${a})"${f>0?` filter="url(#f${i})"`:''}/></g></g>`);});
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs>${defs.join('')}<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/>${shapes.join('')}</mask></defs><rect width="100" height="100" fill="#fff" mask="url(#m)"/></svg>`;
}
const MASKS=new Map();
/** img에 거는 mask-image 값. (전투원 · 자세 · 결손 부위 · 그 값)마다 한 번 만들어 캐시한다. 결손 팔다리가 없으면 ''.
 *  어느 부위에 maskImage(그림 경로)가 있으면 그 부위는 사각형 대신 그 그림을 한 겹 더 건다 — 지울 곳이 투명한, 자세 그림과 같은 크기의 그림. */
export function lossMaskValue(id,pose,parts){
 const limbs=parts.filter(isLimb).map(part=>lossBox(id,pose,part)).filter(Boolean);if(!limbs.length)return '';
 const key=id+'|'+pose+'|'+JSON.stringify(limbs);let v=MASKS.get(key);if(v)return v;
 const rects=limbs.filter(b=>!b.maskImage),layers=limbs.filter(b=>b.maskImage).map(b=>`url("${String(b.maskImage).replace(/["'\\\s()]/g,'')}")`);
 if(rects.length)layers.unshift(`url("data:image/svg+xml,${encodeURIComponent(lossMaskSVG(rects))}")`);
 v=layers.join(',');if(MASKS.size>400)MASKS.clear();MASKS.set(key,v);return v;
}
/** heroFighter가 img의 style에 넣는 문자열(없으면 ''). 크기 · 위치(--mx --my --mw --mh)는 placeLossLayer가 그려진 그림에 맞춰 넣는다. */
export function lossMaskStyle(id,hero,{pose='idle',forced=null}={}){const v=lossMaskValue(id,pose,lossParts(hero,forced));return v?`--loss-mask:${v.replace(/"/g,"'")}`:'';}
function pieceHTML(id,part,piece,b,extra=''){const h=hash(id+':'+part+(piece?':'+piece:'')),speed=.9+(h%201)/1000,ms=Math.round(BASE_MS/speed),cell=(h>>>8)%8;
 return `<i class="loss-patch${piece?(piece==='band'?' loss-band':' loss-frag'):''}${b?'':' off'}" data-part="${part}"${piece?` data-piece="${piece}"`:''} style="${b?boxVars(b):''}--t:${ms}ms;--d:${-Math.round(ms*cell/8)}ms;--o:${((h>>>12)%100)/100};--j:${-((h>>>20)%19)*100}ms${extra}"></i>`;}
/** heroFighter가 스프라이트 바로 뒤에 넣는 덮개. 결손 부위가 없으면 빈 문자열.
 *  눈 = 패치 하나. 팔다리 = 절단면 띠 하나 + 파편 자리 셋(개수만큼만 보임). 팔다리를 비우는 마스크는 lossMaskStyle. */
export function lossLayerHTML(id,hero,{pose='idle',forced=null,still=false}={}){
 const parts=lossParts(hero,forced);if(!parts.length)return '';
 return `<span class="loss-glitch${still?' still':''}" data-loss="${id}" aria-hidden="true">${parts.map(part=>{const b=lossBox(id,pose,part);
  if(!isLimb(part)||!b)return pieceHTML(id,part,'',b);
  const g=limbPieces(b);return pieceHTML(id,part,'band',g.band)+[0,1,2].map(i=>pieceHTML(id,part,'f'+i,g.frags[i]||null,g.frags[i]?`;--a:${g.frags[i].a}`:'')).join('');}).join('')}</span>`;
}
const boxVars=b=>`--x:${n2(b.x)};--y:${n2(b.y)};--w:${n2(b.w)};--h:${n2(b.h)};--r:${b.r||0};`;
function applyBox(patch,b){if(!b){patch.classList.add('off');return;}patch.classList.remove('off');for(const k of ['x','y','w','h'])patch.style.setProperty('--'+k,n2(b[k]));patch.style.setProperty('--r',b.r||0);if(b.a!=null)patch.style.setProperty('--a',b.a);}
/** 덮개 안의 조각들과 그림의 마스크를 그 자세 값으로. (자세가 바뀔 때 · 편집 모드에서 값을 끌 때) */
export function applyLoss(fighter,layer,pose){
 const id=layer.dataset.loss,parts=[...new Set([...layer.children].map(el=>el.dataset.part))],geo={};
 for(const patch of layer.children){const part=patch.dataset.part,piece=patch.dataset.piece,b=lossBox(id,pose,part);
  if(!piece){applyBox(patch,b);continue;}
  const g=geo[part]??=(b?limbPieces(b):null);applyBox(patch,!g?null:piece==='band'?g.band:g.frags[+piece.slice(1)]||null);}
 const img=spriteImg(fighter.querySelector(':scope>.sprite'));if(img?.style){const v=lossMaskValue(id,pose,parts);if(v)img.style.setProperty('--loss-mask',v);else img.style.removeProperty('--loss-mask');}
}
/** 스프라이트 상자(.sprite) 안의 그림 */
export const spriteImg=sprite=>sprite?.querySelector?.(':scope>img')||sprite;
/** 덮개를 스프라이트의 "그려진 그림"에 맞춘다(object-fit:contain의 빈 여백을 뺀 사각형). 변환 기준점도 스프라이트와 같은 점으로. */
export function placeLossLayer(layer){
 const sprite=layer.parentElement?.querySelector(':scope>.sprite');if(!sprite)return;
 const w=sprite.offsetWidth,h=sprite.offsetHeight;if(!w||!h)return;
 // v0.49 2판: .sprite는 스프라이트 상자(그림자 · 배율 · 움직임), 그 안의 img가 그림(마스크).
 const img=spriteImg(sprite);
 if(!img.naturalWidth&&!img.dataset.lossWait){img.dataset.lossWait='1';img.addEventListener('load',()=>{delete img.dataset.lossWait;if(layer.isConnected)placeLossLayer(layer);},{once:true});}
 const nw=img.naturalWidth||1,nh=img.naturalHeight||1,k=Math.min(w/nw,h/nh),dw=nw*k,dh=nh*k,cs=getComputedStyle(sprite);
 const [px,py]=(getComputedStyle(img).objectPosition||'50% 50%').split(' ').map(v=>parseFloat(v)/100),[tx,ty]=(cs.transformOrigin||'').split(' ').map(parseFloat);
 const ox=(w-dw)*(Number.isFinite(px)?px:.5),oy=(h-dh)*(Number.isFinite(py)?py:.5),left=parseFloat(cs.left)||0,top=parseFloat(cs.top)||0;
 // offsetLeft는 정수로 반올림되므로, 자리 잡힌 정적 위치(정수)에 소수점까지 있는 left · top을 다시 더한다.
 const baseX=sprite.offsetLeft-Math.round(left),baseY=sprite.offsetTop-Math.round(top),s=layer.style;
 s.left=(baseX+left+ox)+'px';s.top=(baseY+top+oy)+'px';s.width=dw+'px';s.height=dh+'px';s.setProperty('--side',dh+'px');
 s.transformOrigin=`${(Number.isFinite(tx)?tx:w/2)-ox}px ${(Number.isFinite(ty)?ty:h)-oy}px`;
 const own=sprite.style.scale;if(own)s.scale=own;else s.removeProperty('scale');
 // 2판: 띠의 최소 두께(화면 3px)를 계산할 스프라이트 배율과, 마스크를 "그려진 그림"에 맞출 자리 · 크기
 s.setProperty('--ls',parseFloat(own||cs.scale)||1);
 const is=img.style;is.setProperty('--mx',ox+'px');is.setProperty('--my',oy+'px');is.setProperty('--mw',dw+'px');is.setProperty('--mh',dh+'px');
}
/** 자세가 바뀌었을 때: .fighter의 data-pose를 갱신하고 패치 좌표를 그 자세 값으로. 좌표가 없는 부위는 80ms 페이드로 숨는다(CSS). */
export function setLossPose(fighter,pose){
 if(!fighter)return;if(pose&&pose!=='idle')fighter.dataset.pose=pose;else delete fighter.dataset.pose;
 const layer=fighter.querySelector(':scope>.loss-glitch');if(!layer)return;const p=fighter.dataset.pose||(fighter.classList.contains('collapsed')?'collapse':'idle');
 applyLoss(fighter,layer,p);
 placeLossLayer(layer);
}
/** 그린 직후 한 번: 화면에 있는 덮개를 모두 제자리에. 덮개가 없으면 아무 계산도 하지 않는다. */
export function syncLossGlitch(root=document){const layers=root.querySelectorAll('.loss-glitch');for(const layer of layers)placeLossLayer(layer);return layers.length;}
/** 스프라이트에 거는 웹 애니메이션을 덮개에도 똑같이 걸기 위한 짝 찾기(motion.js). */
export const lossTwin=el=>el?.classList?.contains('sprite')?el.parentElement?.querySelector(':scope>.loss-glitch'):null;
