// v0.56 이펙트 도구 — tools/build-vfx-kit.mjs가 tools/vfx-demo-src(이펙트 데모 28판)에서 만든다. 손으로 고치지 말 것.
// 데모 함수는 (c,t,s,cols) → {sq,shake,push}. 원점 = 과녁, 머리 HEAD(-62) · 가슴 CHEST(-22) · 땅 GY(70)·s. 게임 연결은 dist/vfx-demo.js.
/* eslint-disable */
export const KIT={noWing:false,sky:null,top:null,floor:null,allies:null,ungrow:null};
export const FIRE_BUDGET={allow:Infinity,used:0};
export function skyRect(c,s){const r=KIT.sky&&KIT.sky(c,s);if(r)c.fillRect(r[0],r[1],r[2],r[3]);else c.fillRect(-230*s,-170*s,460*s,260*s);}
// 하늘빛 층의 세로 그라데이션: 데모는 -170·s → 90·s. 게임은 전장 위쪽(KIT.sky의 윗변)에서 시작하고, 맨 위 20%는 투명에서 차오른다(위 가장자리가 선으로 보이지 않게).
export function skyGrad(c,s){const r=KIT.sky&&KIT.sky(c,s);if(!r)return c.createLinearGradient(0,-170*s,0,90*s);const g=c.createLinearGradient(0,r[1],0,90*s),add=g.addColorStop.bind(g),f0=.2;g.addColorStop=(o,col)=>{if(o===0)add(0,String(col).replace(/,[^,]*\)$/,',0)'));add(f0+o*(1-f0),col);};return g;}
// v0.57 낙뢰: 화면 맨 위의 이펙트 좌표 높이(게임이 KIT.top으로 준다, 없으면 데모 값)와 과녁의 실제 땅 높이(KIT.floor, 없으면 GY).
export function TOP(c,fallback){const y=KIT.top&&KIT.top(c);return y==null?fallback:Math.min(y,fallback);}
// 아군 무리가 선 가로 범위 [왼쪽, 오른쪽](이펙트 좌표, 게임이 KIT.allies로 준다). 없으면 null(데모 값).
export function allySpan(c){const r=KIT.allies&&KIT.allies(c);return r&&r[1]>r[0]?r:null;}
// 키운 이펙트 안에서 키우지 않을 부분(보호막 돔): 게임이 KIT.ungrow={dy,k}로 원래 원점까지의 거리와 1/배율을 준다.
export function unGrow(c){const u=KIT.ungrow;if(u&&u.k!==1){c.translate(0,u.dy);c.scale(u.k,u.k);}}
export function FLOOR(s){return KIT.floor==null?GY(s):KIT.floor;}
// 성능(v0.57): 별도 캔버스에서 쓰는 범위. 이펙트 좌표의 사각형(x0,y0)~(x1,y1)을 지금 변환으로 화면 픽셀 사각형으로 바꿔 캔버스 안으로 자른다. 범위를 안 주면 전체.
export function offRect(m,cv,x0,y0,x1,y1){if(x1===undefined)return [0,0,cv.width,cv.height];const X=[],Y=[];for(const [px,py] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){X.push(m.a*px+m.c*py+m.e);Y.push(m.b*px+m.d*py+m.f);}const l=Math.max(0,Math.floor(Math.min(...X))-2),t=Math.max(0,Math.floor(Math.min(...Y))-2),r=Math.min(cv.width,Math.ceil(Math.max(...X))+2),b=Math.min(cv.height,Math.ceil(Math.max(...Y))+2);return [l,t,Math.max(0,r-l),Math.max(0,b-t)];}
// 별도 캔버스의 그 범위만 원래 캔버스로(변환 없는 상태에서 부른다)
export function offBlit(c){const R=_offR;if(R[2]>=1&&R[3]>=1)c.drawImage(_off,R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]);}
// ===== base.js =====
// ===== fx-brush.js (게임 코드 그대로) =====
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];};
const rgba=(h,a)=>{const [r,g,b]=hexRgb(h);return `rgba(${r},${g},${b},${clamp(a)})`;};
const hash=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
function taperWidth(t,{belly=.5,head='sharp',tail='sharp',pow=.65}={}){const u=t<belly?.5*t/Math.max(belly,1e-3):.5+.5*(t-belly)/Math.max(1-belly,1e-3),base=Math.pow(Math.sin(Math.PI*clamp(u)),pow);const soft=(t<belly?tail:head)==='soft';return soft?Math.max(base,.28*Math.sin(Math.PI*clamp(u))+.12):base;}
function resample(pts,min=14){if(pts.length>=min)return pts;const out=[];const seg=pts.length-1,per=Math.ceil((min-1)/seg);for(let i=0;i<seg;i++)for(let k=0;k<per;k++){const t=k/per;out.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t]);}out.push(pts[pts.length-1]);return out;}
function outline(pts,w,opt,k){pts=resample(pts);const n=pts.length,len=[0];for(let i=1;i<n;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=len[n-1]||1,left=[],right=[];
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const t=len[i]/L;let hw=w*k*.5*taperWidth(t,opt);if(opt.jag)hw*=1+(hash(i,opt.seed||1)-.5)*opt.jag*2;left.push([pts[i][0]-dy*hw,pts[i][1]+dx*hw]);right.push([pts[i][0]+dy*hw,pts[i][1]-dx*hw]);}
 return {left,right,L};}
function fillOutline(c,{left,right},fill){c.beginPath();left.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));for(let i=right.length-1;i>=0;i--)c.lineTo(right[i][0],right[i][1]);c.closePath();c.fillStyle=fill;c.fill();}
function endFade(c,pts,color,a,{head='sharp',tail='sharp',fade=.32}){const p0=pts[0],p1=pts[pts.length-1];if(head!=='soft'&&tail!=='soft')return rgba(color,a);const g=c.createLinearGradient(p0[0],p0[1],p1[0],p1[1]);g.addColorStop(0,rgba(color,tail==='soft'?0:a));g.addColorStop(tail==='soft'?fade:0,rgba(color,a));g.addColorStop(head==='soft'?1-fade:1,rgba(color,a));g.addColorStop(1,rgba(color,head==='soft'?0:a));return g;}
function brushStroke(c,pts,opt){if(!pts||pts.length<2||opt.alpha<=0||opt.w<=0)return;const a=clamp(opt.alpha),cols=opt.cols,o={head:'sharp',tail:'sharp',belly:.55,core:.52,glow:2.4,...opt};
 c.save();c.lineJoin='round';if(o.ink){c.globalCompositeOperation='source-over';fillOutline(c,outline(pts,o.w,{...o,jag:0},o.ink),endFade(c,pts,cols.ink||'#0a0414',a*.35,o));}
 c.globalCompositeOperation='lighter';if(o.glow){fillOutline(c,outline(pts,o.w,o,o.glow),endFade(c,pts,cols.deep||cols.main,a*.16,o));fillOutline(c,outline(pts,o.w,o,1+(o.glow-1)*.45),endFade(c,pts,cols.main,a*.22,o));}
 fillOutline(c,outline(pts,o.w,o,1),endFade(c,pts,cols.main,a*.95,o));if(o.core>0)fillOutline(c,outline(pts,o.w,{...o,jag:o.jag*.5},o.core),endFade(c,pts,cols.core||'#ffffff',a,o));c.restore();}
function arcPoints(cx,cy,rx,ry,a0,a1,n=28,rot=0){const pts=[],cr=Math.cos(rot),sr=Math.sin(rot);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,x=Math.cos(a)*rx,y=Math.sin(a)*ry;pts.push([cx+x*cr-y*sr,cy+x*sr+y*cr]);}return pts;}
function brushRing(c,cx,cy,r,squash,opt){const n=opt.pieces||3,front=opt.front??Math.PI/2,seed=opt.seed||1,gap=opt.gap??.22;for(let i=0;i<n;i++){const a0=front+Math.PI+i/n*TAU+gap*.5+(hash(i,seed)-.5)*.2,a1=a0+TAU/n-gap,mid=(a0+a1)/2,thick=.35+.65*(.5+.5*Math.cos(mid-front));brushStroke(c,arcPoints(cx,cy,r,r*squash,a0,a1,22,opt.rot||0),{...opt,w:opt.w*thick,head:'sharp',tail:'sharp',belly:.5});}}
function spikeStar(c,x,y,r,opt){const rot=opt.rot||0,seed=opt.seed||1,n=opt.spikes||4;for(let i=0;i<n;i++){const a=rot+i/n*TAU,L=r*(i%2?.55+.25*hash(i,seed):1-.15*hash(i,seed));brushStroke(c,[[x,y],[x+Math.cos(a)*L,y+Math.sin(a)*L]],{...opt,w:r*(opt.thick||.16),tail:'sharp',head:'sharp',belly:.12,glow:opt.glow??2});}}
function fleck(c,x,y,vx,vy,size,col,a,stretch=.05){if(a<=0||size<=0)return;const sp=Math.hypot(vx,vy),L=Math.max(size*1.6,sp*stretch),ang=Math.atan2(vy,vx);c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(a);c.fillStyle=col;c.beginPath();c.moveTo(-L,0);c.lineTo(0,-size*.42);c.lineTo(L*.35,0);c.lineTo(0,size*.42);c.closePath();c.fill();c.restore();}
function inkStroke(c,pts,{w,alpha=1,color='#12061f',head='sharp',tail='soft',belly=.6,jag=0,seed=1}={}){if(!pts||pts.length<2||alpha<=0||w<=0)return;const o={head,tail,belly,jag,seed};c.save();c.globalCompositeOperation='source-over';fillOutline(c,outline(pts,w,o,1),endFade(c,pts,color,alpha,o));c.restore();}

// ===== battle-vfx.js 일부 (게임 코드 그대로) =====
const out3=t=>1-Math.pow(1-clamp(t),3),in2=t=>clamp(t)*clamp(t),bell=t=>Math.sin(Math.PI*clamp(t));
function rnd(seed){let a=seed>>>0||1;return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
const COLORS={lantern:{core:'#fffbe8',main:'#ffd36b',deep:'#d98a1c',spark:'#fff0b0'},judge:{core:'#f6eaff',main:'#b06bff',deep:'#4a1a9e',spark:'#e0c4ff'},gale:{core:'#effffb',main:'#4fe0c4',deep:'#0f8a7a',spark:'#bafff0'},ice:{core:'#f4fdff',main:'#7fd8ff',deep:'#2a6fd6',spark:'#c8f4ff'},hellfire:{core:'#ffd9b0',main:'#ff3b1f',deep:'#7a0a0a',spark:'#ff8a3a'}};
// 네 겹 베기의 밝은 반점(노랑기 도는 뜨거운 색). 원소색을 흰색 쪽으로 끌어올린 값
const HOT={lantern:'#fff4c2',judge:'#ffe3ff',gale:'#f4ffc8',ice:'#e8fff4',hellfire:'#fff0a0'};
const glowCache=new Map();
function glow(color,soft=.55){const k=color+soft;if(glowCache.has(k))return glowCache.get(k);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,rgba(color,1));gr.addColorStop(soft*.35,rgba(color,.55));gr.addColorStop(soft,rgba(color,.16));gr.addColorStop(1,rgba(color,0));g.fillStyle=gr;g.fillRect(0,0,128,128);glowCache.set(k,c);return c;}
class Particle{constructor(o){Object.assign(this,{x:0,y:0,vx:0,vy:0,ay:0,drag:2,life:.6,age:0,size:6,size1:null,color:'#fff',alpha:1,kind:'glow',rot:0,vr:0,stretch:0,blend:'lighter'},o);if(this.size1==null)this.size1=this.size*.2;}
 step(dt){this.age+=dt;const d=Math.exp(-this.drag*dt);this.vx*=d;this.vy=this.vy*d+this.ay*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.rot+=this.vr*dt;return this.age<this.life;}
 draw(c){const u=this.age/this.life,a=this.alpha*(1-in2(u)),sz=lerp(this.size,this.size1,out3(u)),col=this.color;if(a<=.01||sz<=.2)return;c.globalCompositeOperation=this.blend;c.globalAlpha=a;
  if(this.paint){this.paint(c,this,u);return;}if(this.kind==='spark'){fleck(c,this.x,this.y,this.vx,this.vy,sz,col,a,this.stretch);return;}c.drawImage(glow(col),this.x-sz,this.y-sz,sz*2,sz*2);}}
class System{constructor(){this.list=[];}add(p){this.list.push(p);}step(dt){this.list=this.list.filter(p=>p.step(dt));}draw(c){for(const p of this.list){c.save();p.draw(c);c.restore();}}}
function flash(c,x,y,r,col,a){if(a<=0)return;c.globalCompositeOperation='lighter';c.globalAlpha=clamp(a);c.drawImage(glow(col,.7),x-r,y-r,r*2,r*2);}
function ring(c,x,y,r,w,col,a,squash=1){if(a<=0||r<=0||w<=0)return;brushRing(c,x,y,r,squash,{w:w*1.5,alpha:clamp(a),cols:{core:'#ffffff',main:col,deep:col},pieces:3,front:Math.PI/2,seed:Math.round(r),gap:.3,glow:2});}
function arcTrail(c,x,y,r,a0,a1,head,w,cols,a,squash=1){if(a<=0)return;const n=40,span=a1-a0;c.save();c.translate(x,y);c.scale(1,squash);c.globalCompositeOperation='lighter';
 for(let pass=0;pass<3;pass++){const ww=w*[1.9,1,.56][pass],col=[cols.deep,cols.main,cols.core][pass],al=a*[.35,.8,1][pass];c.beginPath();
  for(let i=0;i<=n;i++){const u=i/n;if(u>head)break;const ang=a0+span*u,rel=u/Math.max(.001,head),thick=ww*Math.pow(Math.sin(Math.PI*Math.min(1,rel*.55+.45*Math.pow(rel,3))),.7)*(.25+.75*rel);c.lineTo(Math.cos(ang)*(r+thick*.5),Math.sin(ang)*(r+thick*.5));}
  for(let i=n;i>=0;i--){const u=i/n;if(u>head)continue;const ang=a0+span*u,rel=u/Math.max(.001,head),thick=ww*Math.pow(Math.sin(Math.PI*Math.min(1,rel*.55+.45*Math.pow(rel,3))),.7)*(.25+.75*rel);c.lineTo(Math.cos(ang)*(r-thick*.5),Math.sin(ang)*(r-thick*.5));}
  c.closePath();const g=c.createLinearGradient(Math.cos(a0)*r,Math.sin(a0)*r,Math.cos(a0+span*head)*r,Math.sin(a0+span*head)*r);g.addColorStop(0,rgba(col,0));g.addColorStop(.6,rgba(col,al*.6));g.addColorStop(1,rgba(col,al));c.fillStyle=g;c.fill();}
 c.restore();}
function burst(sys,x,y,cols,R,{n=14,speed=420,size=5,life=.45,spread=TAU,dir=0}={}){for(let i=0;i<n;i++){const a=dir+(R()-.5)*spread,v=speed*(.35+R()*.8);sys.add(new Particle({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ay:260,drag:4.5,life:life*(.6+R()*.7),size:size*(.6+R()*.8),color:R()<.4?cols.core:R()<.7?cols.spark:cols.main,kind:'spark',stretch:.045}));}}

// 지금 베기: battle-vfx.js FX.slash 그대로
function nowSlash(cols,{r=70,a0=-2.5,a1=.75,w=26,squash=.8}={}){let shed=0;return {dur:.75,spawn(sys,t,R,s){const S=s;while(shed<Math.min(t,.16)){shed+=1/120;const u=shed/.16,ang=a0+(a1-a0)*out3(u),mid=(a0+a1)/2;sys.add(new Particle({x:Math.cos(ang)*r*S-Math.cos(mid)*r*S*.45,y:(Math.sin(ang)-Math.sin(mid)*.45)*r*S*squash,vx:-Math.sin(ang)*200*S*Math.sign(a1-a0),vy:Math.cos(ang)*200*S*squash*Math.sign(a1-a0),drag:5,life:.35+R()*.25,size:4*S,color:R()<.5?cols.spark:cols.core,kind:'spark',stretch:.05}));}
  if(t>=.12&&!this.hit){this.hit=true;burst(sys,0,0,cols,R,{n:12,speed:420*S,size:5*S});}},
 draw(c,t,s){const S=s,head=out3(t/.16),fade=1-in2((t-.1)/.4),mid=(a0+a1)/2;arcTrail(c,-Math.cos(mid)*r*S*.45,-Math.sin(mid)*r*S*squash*.45,r*S,a0,a1,head,w*S,cols,fade,squash);if(t>.12){const v=t-.12;flash(c,0,0,60*S,cols.main,1-v/.25);ring(c,0,0,10*S+80*S*out3(v/.35),7*S,cols.core,1-v/.35,.5);}}};}


// ===== new.js =====
// ===== 새 베기 · 새 결정타 v3 (필압 붓획) =====
const HSK=.08;
const ON2={stop:true,cam:true,main:true,sub:true,gray:true,hook:true,teeth:false,crack:true,star:true,ember:true,lens:true,ground:true,needle:true,scar:true,charge:true};
// 무게 3단계: 하나의 붓 체계에서 값만 바꾼다
const WT={
 light:{name:'가벼움',hit:.12,hsl:.08,cam:1,vig:0,subs:2,gray:0,star:.6,lens:4,ember:5,ground:false,needle:false,scar:false,charge:false,scale:.85,mainW:24},
 mid:{name:'보통',hit:.12,hsl:.27,cam:1.12,vig:.45,subs:5,gray:1,star:1,lens:10,ember:11,ground:true,needle:false,scar:false,charge:false,scale:1,mainW:30},
 heavy:{name:'무거움',hit:.42,hsl:.32,cam:1.16,vig:.55,subs:5,gray:2,star:1.15,lens:12,ember:11,ground:true,needle:true,scar:true,charge:true,scale:1.08,mainW:34}};
const OPP={judge:'#ffd36b',lantern:'#7fd8ff',gale:'#ffb060',ice:'#ffd36b',hellfire:'#7fd8ff'}; // 차지 색: 베기 색의 반대 온도
const teOf=(t,W)=>{const HIT=W.hit,HS0=HIT+2/60,HSL=W.hsl;if(t<HIT)return t-HIT;if(!ON2.stop||t<HS0)return t-HIT;if(t<HS0+HSL)return HS0-HIT+(t-HS0)*HSK;return HS0-HIT+HSL*HSK+(t-HS0-HSL);};
const nz=th=>.5+.25*Math.sin(7*th+1.3)+.15*Math.sin(13*th+.7)+.1*Math.sin(23*th+2.1);
const mixW=(h,k)=>{const [r,g,b]=hexRgb(h);const m=x=>Math.round(x+(255-x)*k);return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('');};
const dark=(h,k)=>{const [r,g,b]=hexRgb(h);const m=x=>Math.round(x*k);return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('');};
const EMB=['#ff5a2a','#ff8a3a','#ffb060','#e0281e'];
function ellPt(G,th,k){const x=Math.cos(th)*G.rx*k,y=Math.sin(th)*G.ry*k,c=Math.cos(G.tilt),s=Math.sin(G.tilt);return [G.cx+x*c-y*s,G.cy+x*s+y*c];}

// ---------- 필압 붓획 ----------
// 붓이 들어오는 머리(t=1)는 짧고 뭉툭하게 눌리고, 가장 굵은 곳(peak)을 지나 꼬리(t=0)로 길게 빠지며 붓털이 갈라진다.
function pressure(t,peak,seed){const p=t<peak?Math.pow(t/peak,1.7):Math.pow(Math.max(0,(1-t)/(1-peak)),.38);return p*(1+.16*Math.sin(t*8.3+seed)+.07*Math.sin(t*21+seed*2));}
function resampleN(pts,N){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=L[L.length-1]||1,out=[];let j=0;
 for(let i=0;i<N;i++){const d=T*i/(N-1);while(j<pts.length-2&&L[j+1]<d)j++;const k=(d-L[j])/((L[j+1]-L[j])||1);out.push([pts[j][0]+(pts[j+1][0]-pts[j][0])*k,pts[j][1]+(pts[j+1][1]-pts[j][1])*k]);}return out;}
// wf(t) 폭, of(t) 중심선에서 옆으로 밀기(붓털 갈라짐용)
function profilePoly(c,P,wf,of,t0=0,t1=1){const N=P.length,L=[],R=[];for(let i=0;i<N;i++){const t=i/(N-1);if(t<t0||t>t1)continue;const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
 const hw=Math.max(0,wf(t))/2,o=of?of(t):0;L.push([P[i][0]-dy*(o+hw),P[i][1]+dx*(o+hw)]);R.push([P[i][0]-dy*(o-hw),P[i][1]+dx*(o-hw)]);}
 if(L.length<2)return false;c.beginPath();L.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));for(let i=R.length-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();return true;}
/** calli: pts는 꼬리 → 머리. 획 전체를 붓털 가닥 여러 개로 그린다. 배(가장 굵은 곳)에서는 가닥이 겹쳐 한 덩어리가 되고,
 *  꼬리로 갈수록 벌어지며 가닥마다 다른 곳에서 끊겨 마른 붓 자국이 남는다. ink면 어두운 먹(빛을 더하지 않음). */
function calli(c,pts,{w,alpha=1,cols,peak=.74,split=.34,bristles=7,seed=1,glow=1.9,core=.5,ink=false,inkCol='#0b0610',solid=false,teeth=null}){if(!pts||pts.length<2||alpha<=0||w<=.3)return;bristles=Math.max(3,Math.min(5,bristles));
 const P=resampleN(pts,72),K=Math.max(3,bristles+2),base=t=>w*pressure(t,peak,seed);
 const spread=t=>t<split?1+.55*(1-t/split):1,merge=t=>t<split?.5+.4*(t/split)+(solid?.35*(t/split):0):(solid?1.12:.92); // 꼬리는 벌어지고 가늘게, 배는 겹쳐 한 덩어리
 const B=[];for(let j=0;j<K;j++){const off=(j/(K-1)-.5)*.92,edge=Math.abs(off)*2;B.push({off,ws:(.6+.6*hash(j+9,seed))/K*1.15,tone:hash(j+21,seed),
  t0:split*(edge*.6+.4*hash(j,seed))*(.3+.9*hash(j+3,seed)),t1:1-.05*hash(j+5,seed)*edge,rough:j*7+seed,g0:!solid&&hash(j+31,seed)>.55?split+.1+.5*hash(j+33,seed):9,gl:.04+.08*hash(j+35,seed),ph:hash(j+37,seed)*6});}
 // 가닥 굵기는 길이 따라 출렁이고, 일부 가닥은 중간에 끊겼다 이어진다(마른 붓)
 const bw=(q)=>t=>{if(t<q.t0||t>q.t1)return 0;const f=Math.min(1,(t-q.t0)/.06)*Math.min(1,(q.t1-t)/.03),gap=t>q.g0&&t<q.g0+q.gl?Math.max(0,Math.abs(t-q.g0-q.gl/2)/(q.gl/2)*1.6-.6):1;
  return base(t)*q.ws*merge(t)*f*gap*(1+.28*Math.sin(t*5.5+q.ph)+.1*(hash(Math.floor(t*40),q.rough)-.5));};
 const bo=q=>t=>base(t)*(q.off+.07*Math.sin(t*4.2+q.ph*1.7))*spread(t);
 c.save();
 if(ink){c.globalCompositeOperation='source-over';c.fillStyle=rgba(inkCol,alpha);B.forEach(q=>{if(profilePoly(c,P,bw(q),bo(q),q.t0,q.t1))c.fill();});c.restore();return;}
 c.globalCompositeOperation='lighter';
 if(glow){c.fillStyle=rgba(cols.deep||cols.main,.13*alpha);if(profilePoly(c,P,t=>t<split*.6?0:base(t)*glow))c.fill();}
 // 가닥마다 색이 조금씩 다르고(밝은 가닥 · 원소색 · 짙은 가닥) 서로 더하지 않아 틈이 남는다
 c.globalCompositeOperation='source-over';B.forEach(q=>{const col=q.tone<.33?mixW(cols.main,.5):q.tone<.75?cols.main:(cols.deep||cols.main);c.fillStyle=rgba(col,.92*alpha);if(profilePoly(c,P,bw(q),bo(q),q.t0,q.t1))c.fill();});
 // 안쪽 가장자리 톱니: 바깥은 매끈하게 두고, 원 중심 쪽으로만 불꽃 혀처럼 뒤로 끌리는 톱니
 if(teeth){c.globalCompositeOperation='source-over';const N=P.length;for(let k=0;k<teeth.n;k++){const t=split+(1-split-.08)*(k+hash(k,seed+40))/teeth.n,i=Math.round(t*(N-1)),a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  let nx=-dy,ny=dx;if(nx*(teeth.cx-P[i][0])+ny*(teeth.cy-P[i][1])<0){nx=-nx;ny=-ny;}const bw0=base(t),hw=bw0*.5,ex=P[i][0]+nx*hw*.85,ey=P[i][1]+ny*hw*.85,L=bw0*teeth.len*(.3+1.1*hash(k,seed+41)*hash(k,seed+44)),bk=bw0*(.5+.7*hash(k,seed+42));
  c.fillStyle=rgba(hash(k,seed+43)<.6?cols.main:cols.deep,.9*alpha);c.beginPath();c.moveTo(ex+dx*bw0*.28,ey+dy*bw0*.28);c.lineTo(ex-dx*bw0*.22,ey-dy*bw0*.22);c.lineTo(ex+nx*L-dx*bk,ey+ny*L-dy*bk);c.closePath();c.fill();}}
 if(solid&&core>0){c.globalCompositeOperation='lighter';c.fillStyle=rgba(cols.core||'#ffffff',alpha);if(profilePoly(c,P,t=>{const b=base(t);return t<split*.85?0:b*core*Math.min(1,(t-split*.85)/.12);},t=>base(t)*.04*Math.sin(t*4+seed)))c.fill();c.restore();return;}
 if(core>0){c.globalCompositeOperation='lighter';c.fillStyle=rgba(cols.core||'#ffffff',alpha*.9);B.forEach((q,j)=>{if(Math.abs(q.off)>.18)return;const f=bw(q);if(profilePoly(c,P,t=>base(t)>w*.3?f(t)*core*1.3:0,bo(q),q.t0,q.t1))c.fill();});}
 c.restore();}

const SEED=(()=>{const R=rnd(4242);
 const subs=[];for(let i=0;i<5;i++)subs.push({rk:[1.13,.83,1.26,.72,1.05][i],u0:[.30,.10,.52,.18,.62][i],len:[.55,.6,.38,.45,.3][i],w:[.36,.42,.2,.24,.16][i],ink:i===1||i===3,end:[.14,.2,.11,.16,.1][i],peak:.6+.25*R()});
 const spikes=[];for(let i=0;i<12;i++)spikes.push({a:i/12*TAU+(R()-.5)*.45,L:.35+.9*R(),w:.08+.12*R()});
 const embers=[];for(let i=0;i<11;i++){const a=(R()-.5)*2.6+(R()<.5?0:Math.PI);embers.push({a,v:260+380*R(),L:7+10*R(),c:EMB[i%4],y0:(R()-.5)*30});}
 const lens=[];for(let i=0;i<10;i++)lens.push({th:-1.2+R()*2.4,k:.9+.35*R(),v:60+120*R(),sz:4+7*R(),rot:R()*TAU,vr:(R()-.5)*8});
 const puffs=[];for(let i=0;i<6;i++)puffs.push({x:-40-R()*170,r:14+R()*16,d:R()*.15});
 const chips=[];for(let i=0;i<40;i++)chips.push({x:(R()-.5)*50,y:-60+R()*120,vx:40+R()*160,vy:-60-R()*140,s:2+R()*5,c:R()<.5?'#3a3546':'#8b8796',r:R()*TAU});
 return {subs,spikes,embers,lens,puffs,chips};})();

// 가시 섬광: 가시마다 뿌리가 굵고 끝이 바늘처럼 (필압 획)
function starburst(c,s,cols,k,a){if(a<=0||k<=0)return;const R0=80*s*k;flash(c,0,0,R0*.9,'#ffffff',.55*a);
 SEED.spikes.forEach((p,i)=>brushStroke(c,[[Math.cos(p.a)*R0*p.L,Math.sin(p.a)*R0*p.L],[0,0]],{w:R0*p.w*.7,alpha:a,cols:{core:'#ffffff',main:mixW(cols.main,.55),deep:cols.main},head:'sharp',tail:'sharp',belly:.9,core:.5,glow:1.4,pow:.9}));}

function newSlash(c,t,s0,cols,hot,opp,W){const s=s0*W.scale,te=teOf(t,W),G={cx:-15*s,cy:5*s,rx:140*s,ry:52*s,tilt:-.2};
 // 차지: 반대 온도 색의 빛점 → 네 갈래 별이 박힌 고리 (무거움)
 if(W.charge&&ON2.charge&&te<0&&t>W.hit-.34){const u=(t-(W.hit-.34))/.34,cx=-92*s,cy=-34*s,r=lerp(4,46,out3(u/.7))*s*(u>.75?1-(u-.75)/.25*.6:1),a=u<.85?1:1-(u-.85)/.15;
  flash(c,cx,cy,r*1.6,opp,.55*a);c.globalAlpha=1;brushRing(c,cx,cy,r,1,{w:3.2*s,alpha:a*clamp(u*3),cols:{core:'#ffffff',main:opp,deep:opp},pieces:3,front:Math.PI/2,seed:7,gap:.18,glow:2});
  spikeStar(c,cx,cy,r*.9,{alpha:a,cols:{core:'#ffffff',main:opp,deep:opp},rot:.785,seed:3,thick:.1,glow:1.6});}
 if(te<0)return;
 // 바닥 회색 고리 · 먼지
 if(W.ground&&ON2.ground){for(let i=0;i<2;i++){const r=(70+90*out3(te/.5))*s*(1+i*.25),a=.4*(1-in2(te/.9))*(i?.6:1);if(a>0){c.save();c.strokeStyle=`rgba(190,188,200,${a})`;c.lineWidth=(2.2-i)*s;c.beginPath();c.ellipse(0,72*s,r,r*.18,0,0,TAU);c.stroke();c.restore();}}
  SEED.puffs.forEach(p=>{const v=te-p.d;if(v<0)return;const a=.3*(1-in2(v/1));if(a<=0)return;c.save();const g=c.createRadialGradient(p.x*s,64*s,0,p.x*s,64*s,p.r*s*(1+v));g.addColorStop(0,`rgba(150,146,158,${a})`);g.addColorStop(1,'rgba(150,146,158,0)');c.fillStyle=g;c.beginPath();c.arc(p.x*s,64*s,p.r*s*(1+v),0,TAU);c.fill();c.restore();});}
 const rot=.15+.9*out3(te/.35),eat=in2(clamp((te-.06)/.26)),cool=clamp((te-.07)/.12),SP=4.6,th1=-.5+rot,th0=th1-SP,hook=ON2.hook?1:0;
 // 호: 머리 끝은 안으로 갈고리처럼 말리고, 꼬리 끝은 바깥으로 살짝 휜다(S자)
 const arc=(Gx,k,u0,u1,n=40,sp=0,hk=1)=>{const p=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,sm=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q);};
  const kk=k+sp*(u-.5)-hook*hk*.42*Math.pow(sm(.84,1,u),1.6)+hook*hk*.12*sm(.12,0,u),th=th0+(th1-th0)*u+hook*hk*.35*Math.pow(sm(.84,1,u),2);p.push(ellPt(Gx,th,kk));}return p;};
 // 큰 회색 반투명 띠: 원소색보다 크고 오래 남으며, 꼬리에서 찢긴 조각이 떨어져 나감 (보완 1)
 if(ON2.gray)for(let g=0;g<W.gray;g++){const life=.62+.12*g;if(te>life)break;const a=.5*(1-in2(te/life)),G2={cx:G.cx+(g?30:-10)*s,cy:G.cy+(22+g*16)*s,rx:G.rx*(1.38+.22*g),ry:G.ry*(1.2+.25*g),tilt:G.tilt+.08*g},ge=in2(clamp((te-.1)/(life-.1)))*.9;
  const pts=arc(G2,1,Math.max(.05,ge),.97,44,0,.5);calli(c,pts,{w:(40-10*g)*s*(1-.4*clamp(te/life)),alpha:a,cols:{main:'#a7a5b1',deep:'#6d6b78',core:'#c9c7d1'},peak:.7,split:.45,bristles:6,seed:60+g,core:0,glow:0});
  for(let k=0;k<7;k++){const v=te-.04*k;if(v<0)continue;const u=ge+.02+.05*k,[x,y]=ellPt(G2,th0+(th1-th0)*u,1+.08*hash(k,g)),fa=a*(1-clamp(v/.5)),sz=(3+5*hash(k,g+3))*s;if(fa<=0)continue;
   c.save();c.translate(x-40*s*v*hash(k,g+5),y+30*s*v);c.rotate(hash(k,g+7)*6+v*4);c.fillStyle=`rgba(175,173,185,${fa})`;c.beginPath();c.moveTo(-sz,-sz*.3);c.lineTo(sz*.8,-sz*.5);c.lineTo(sz,sz*.4);c.lineTo(-sz*.6,sz*.5);c.closePath();c.fill();c.restore();}}
 // 보조 붓획
 if(ON2.sub)SEED.subs.slice(0,W.subs).forEach((q,i)=>{if(te>q.end)return;const wf=1-in2(te/q.end),u0=Math.max(q.u0,eat),u1=Math.min(1,q.u0+q.len);if(u1-u0<.05)return;const pts=arc(G,q.rk,u0,u1,30,.05,u1>.9?.6:0);
  if(q.ink)calli(c,pts,{w:q.w*30*s*wf,alpha:.85,ink:true,inkCol:dark(cols.deep,.4),peak:q.peak,split:.4,bristles:4,seed:i+11});
  else calli(c,pts,{w:q.w*30*s*wf,alpha:1,cols:{main:cols.main,deep:cols.deep,core:mixW(hot,.3)},peak:q.peak,split:.4,bristles:4,seed:i+11,core:.45,glow:1.6});});
 // 주 붓획: 흰 심지가 굵고 빈틈 없는 궤적, 안쪽 가장자리만 톱니 (보완 2 · 3)
 const Ra=1-in2(clamp((te-.18)/.14)),Wm=W.mainW*s*(1-.65*cool),cen=ellPt(G,0,0),tooth=null;
 if(ON2.main&&Ra>0){const pts=arc(G,1,eat,1,56);
  calli(c,arc(G,.95,eat,1,56),{w:Wm*1.15,alpha:.55*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.74,split:.36,bristles:6,seed:5});
  if(cool<1)calli(c,pts,{w:Wm,alpha:Ra*(1-cool),cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.74,split:.36,bristles:6,seed:5,core:.72,glow:2.1,solid:true,teeth:tooth});
  if(cool>0)calli(c,pts,{w:Wm,alpha:Ra*cool*.8,cols:{main:'#a9a7b4',deep:'#5c5a66',core:'#d6d4de'},peak:.74,split:.36,bristles:6,seed:5,core:.35,glow:1.2,teeth:tooth});}
 // 번개처럼 꺾인 가는 선으로 부서짐 (보완 4)
 if(ON2.crack&&ON2.main){const v=(te-.2)/.2;if(v>0&&v<1){const n=22,a=1-v;c.save();c.globalCompositeOperation='lighter';c.lineJoin='miter';
  for(let pass=0;pass<2;pass++){c.strokeStyle=pass?rgba('#ffffff',a*.9):rgba(mixW(cols.main,.3),a*.6);c.lineWidth=(pass?1.1:2.6)*s;c.beginPath();let on=false;
   for(let i=0;i<=n;i++){const u=Math.max(eat,.15)+(1-Math.max(eat,.15))*i/n,[x,y]=ellPt(G,th0+(th1-th0)*u,1+(hash(i,Math.floor(te*30))-.5)*.07);if(hash(i,9)<.18+.5*v){on=false;continue;}on?c.lineTo(x,y):c.moveTo(x,y);on=true;}c.stroke();}c.restore();}}
 // 상처 잔흔: 안쪽이 어둡고 테두리만 원소색인 초승달이 남았다가 조각남 (무거움)
 if(W.scar&&ON2.scar){const v=(te-.22)/.6;if(v>0&&v<1){const a=v<.15?v/.15:1-in2((v-.15)/.85),pts=arc(G,.97,.45,.95,30,0,0),brk=v>.55?(v-.55)/.45:0;
  const segs=8;for(let k=0;k<segs;k++){if(hash(k,77)<brk)continue;const sl=pts.slice(Math.floor(k*30/segs),Math.floor((k+1)*30/segs)+1),dy=brk*hash(k,78)*18*s;if(sl.length<2)continue;
   c.save();c.translate(0,dy);calli(c,sl,{w:12*s*(.6+.4*Math.sin(Math.PI*(k+.5)/segs)),alpha:.8*a,ink:true,inkCol:dark(cols.deep,.22),peak:.5,split:0,bristles:3,seed:k});
   c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.75*a);c.lineWidth=1.4*s;c.beginPath();sl.forEach(([x,y],i)=>i?c.lineTo(x,y-4*s):c.moveTo(x,y-4*s));c.stroke();c.restore();}}}
 // 렌즈 조각
 if(ON2.lens)SEED.lens.slice(0,W.lens).forEach(p=>{const a=1-in2(te/.55);if(a<=0)return;const [x,y]=ellPt(G,p.th-.5+rot,p.k),d=(1-Math.exp(-4*te))/4,ang=p.th+rot;const px=x+Math.cos(ang)*p.v*s*d,py=y+Math.sin(ang)*p.v*s*d*.6;
  c.save();c.translate(px,py);c.rotate(p.rot+p.vr*te);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=mixW(cols.main,.3);c.beginPath();c.ellipse(0,0,p.sz*s,p.sz*s*.32,0,0,TAU);c.fill();c.restore();});
 // 화면을 가로지르는 빛 바늘 (무거움, 타격 2프레임) (보완 6)
 if(W.needle&&ON2.needle&&t-W.hit<3/60){c.save();c.rotate(-.33);const a=1-(t-W.hit)/(3/60);[[-14,1],[10,.6]].forEach(([y,k])=>{const g=c.createLinearGradient(-700*s,0,700*s,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.5,rgba('#ffffff',a*k));g.addColorStop(1,rgba(cols.main,0));c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(-700*s,y*s-1.6*s,1400*s,3.2*s);});c.restore();}
 // 가시 섬광
 if(ON2.star){const k=(te<.03?lerp(.7,1,te/.03):1-.3*clamp((te-.05)/.06))*W.star,a=te<.05?1:1-clamp((te-.05)/.06);starburst(c,s,cols,k,a);}
 // 주황 가로 베기선 + 짧은 불티
 if(ON2.ember){const ca=1-(t-W.hit)/.11;if(ca>0){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(-130*s,0,130*s,0);g.addColorStop(0,'rgba(255,90,30,0)');g.addColorStop(.5,`rgba(255,170,80,${ca})`);g.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=g;c.fillRect(-130*s,-2.5*s*ca-1,260*s,5*s*ca+2);c.restore();}
  SEED.embers.slice(0,W.ember).forEach(e=>{const a=1-te/.45;if(a<=0)return;const d=(1-Math.exp(-6*te))/6,x=Math.cos(e.a)*e.v*s*d,y=e.y0*s+Math.sin(e.a)*e.v*s*d*.5;c.save();c.translate(x,y);c.rotate(e.a);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=e.c;c.fillRect(-e.L*s/2,-1.1*s,e.L*s,2.2*s);c.restore();});}
}
function camOf(t,W){if(!ON2.cam||W.cam<=1||t<W.hit)return {z:1,v:0};const end=W.hit+(ON2.stop?2/60+W.hsl:.12);if(t<end)return {z:W.cam,v:W.vig};const u=clamp((t-end)/.25);return {z:W.cam-(W.cam-1)*out3(u),v:W.vig*(1-u)};}
function vignette(c,W,H,a){if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);const cw=c.canvas.width,ch=c.canvas.height,g=c.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.25,cw/2,ch/2,Math.max(cw,ch)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);c.fillStyle=g;c.fillRect(0,0,cw,ch);c.restore();}

// ===== 결정타 (깜빡임 없음): 큰 붓 베기 팝 → 히트스톱 → 화면이 천천히 가라앉고 원소색 잔상 → 부서짐 =====
const FIN={cut:.10,hold:.40,dim:.40,back:.80,end:1.4};
function silTarget(c,s,ox=0){c.beginPath();c.ellipse(ox,-58*s,15*s,17*s,0,0,TAU);c.moveTo(ox-30*s,-36*s);c.quadraticCurveTo(ox,-46*s,ox+30*s,-36*s);c.lineTo(ox+24*s,30*s);c.lineTo(ox+30*s,70*s);c.lineTo(ox-30*s,70*s);c.lineTo(ox-24*s,30*s);c.closePath();}
function silHero(c,s){const x=-190*s;c.beginPath();c.ellipse(x,-52*s,13*s,15*s,0,0,TAU);c.moveTo(x-24*s,-32*s);c.lineTo(x+22*s,-34*s);c.lineTo(x+30*s,20*s);c.lineTo(x+40*s,70*s);c.lineTo(x-34*s,70*s);c.lineTo(x-20*s,20*s);c.closePath();}
// 결정타 궤적: 위 베기와 같은 매끈한 타원 호를 대각선으로 크게. 꺾임 · 갈고리 없음
const FIN_CUT=(s,j=0,n=96)=>{const p=[],rx=200*(1-.03*j),ry=36*(1+.15*j),ti=.6,co=Math.cos(ti),si=Math.sin(ti);
 for(let i=0;i<=n;i++){const th=.1+(-2.9-.1)*i/n,x=rx*Math.cos(th),y=ry*Math.sin(th);p.push([(x*co-y*si-8)*s,(x*si+y*co+14)*s]);}return p;};
function finisher(c,W,H,t,s,cols,bg){const fill=bg==='sky'?'#3a3150':'#2b2236';
 const dim=t<FIN.dim?0:Math.min(1,(t-FIN.dim)/.25)*(t<FIN.back?1:Math.max(0,1-(t-FIN.back)/.4));
 c.save();c.globalCompositeOperation='source-over';c.fillStyle=fill;silHero(c,s);c.fill();
 if(t<FIN.back){silTarget(c,s);c.fill();if(t>=FIN.cut&&t<FIN.cut+2/60){silTarget(c,s);c.fillStyle='rgba(255,255,255,.9)';c.fill();}}
 else{const u=(t-FIN.back)/(FIN.end-FIN.back);c.globalAlpha=Math.max(0,1-u*2.2);silTarget(c,s);c.fill();c.globalAlpha=1;
  SEED.chips.forEach(p=>{const v=t-FIN.back,a=1-in2(v/.55);if(a<=0)return;c.globalAlpha=a;c.fillStyle=p.c;c.save();c.translate(p.x*s+p.vx*s*v,p.y*s+p.vy*s*v+120*s*v*v);c.rotate(p.r+v*6);c.fillRect(-p.s*s,-p.s*s*.5,p.s*s*2,p.s*s);c.restore();});}
 c.restore();
 // 화면이 가라앉는다 (깜빡이지 않고 0.25초에 걸쳐)
 if(dim>0){c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(4,3,6,${.72*dim})`;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
  // 원소색 잔상: 과녁 윤곽만 은은하게
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(mixW(cols.main,.3),.7*dim);c.lineWidth=1.8*s;silTarget(c,s);c.stroke();c.fillStyle=rgba(cols.main,.12*dim);silTarget(c,s);c.fill();c.restore();}
 // 큰 붓 베기: 팝 → 히트스톱 동안 유지 → 회색으로 식으며 꼬리부터 사라짐
 if(t>=FIN.cut){const v=t-FIN.cut,te=v<2/60?v:v<FIN.hold-FIN.cut?2/60+(v-2/60)*.08:2/60+(FIN.hold-FIN.cut-2/60)*.08+(t-FIN.hold),cool=clamp((te-.06)/.2),eat=in2(clamp((te-.05)/.4));
  const P=FIN_CUT(s),n=P.length,cut=P.slice(Math.floor(eat*(n-2)));const W=46*s*(1-.5*cool),a=1-in2(clamp((te-.3)/.25));
  // 회색 띠: 더 크고 낮게, 더 오래
  const ga=.34*(1-in2(clamp(te/.75)));if(ga>0){const G=FIN_CUT(s,2.2).map(([x,y])=>[x*1.08+6*s,y+26*s]),ge=in2(clamp((te-.12)/.6));
   calli(c,G.slice(Math.floor(ge*.9*(n-2))),{w:W*1.25,alpha:ga,cols:{main:'#a7a5b1',deep:'#6d6b78',core:'#c9c7d1'},peak:.5,split:.45,bristles:6,seed:33,core:0,glow:0});}
  if(a>0){calli(c,cut.map(([x,y])=>[x+3*s,y+5*s]),{w:W*.9,alpha:.5*a,ink:true,inkCol:dark(cols.deep,.3),peak:.6,split:.42,bristles:6,seed:21});
   // 보조 획: 주 획보다 짧고 가늘며 서로 다른 곳에서 시작·끝
   [[-1.4,.14,.7,.34,4,25],[1.3,.36,.88,.22,3,27]].forEach(([j,u0,u1,wk,br,sd])=>{const Q=FIN_CUT(s,j).map(([x,y])=>[x,y+j*9*s]),q=Q.slice(Math.floor(Math.max(u0,eat)*(n-2)),Math.floor(u1*(n-1)));if(q.length<4)return;
    calli(c,q,{w:W*wk,alpha:a*(1-cool*.6),cols:{main:cols.main,deep:cols.deep,core:mixW(cols.main,.5)},peak:.6,split:.35,bristles:br,seed:sd,core:.4,glow:1.6});});
   calli(c,cut,{w:W,alpha:a*(1-cool),cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.6,split:.42,bristles:8,seed:21,core:.72,glow:1.4,solid:true});
   if(cool>0)calli(c,cut,{w:W,alpha:a*cool*.75,cols:{main:'#a9a7b4',deep:'#5c5a66',core:'#d6d4de'},peak:.6,split:.42,bristles:8,seed:21,core:.35,glow:1});}
  // 번개처럼 꺾인 가는 선으로 흩어짐
  {const v=(te-.3)/.25;if(v>0&&v<1){c.save();c.globalCompositeOperation='lighter';for(let pass=0;pass<2;pass++){c.strokeStyle=pass?rgba('#ffffff',(1-v)*.9):rgba(mixW(cols.main,.3),(1-v)*.6);c.lineWidth=(pass?1.1:2.6)*s;c.beginPath();let on=false;
   for(let i=Math.floor(n*.15);i<n;i+=4){const [x,y]=P[i],o=(hash(i,Math.floor(te*30))-.5)*9*s;if(hash(i,9)<.18+.5*v){on=false;continue;}on?c.lineTo(x+o*.3,y+o):c.moveTo(x,y+o);on=true;}c.stroke();}c.restore();}}
  if(te<.12)starburst(c,s,cols,te<.03?lerp(.8,1.15,te/.03):1.15-.3*clamp((te-.06)/.06),te<.06?1:1-(te-.06)/.06);
  SEED.embers.forEach(e=>{const a2=1-te/.5;if(a2<=0)return;const d=(1-Math.exp(-6*te))/6;c.save();c.translate(Math.cos(e.a)*e.v*s*d,e.y0*s+Math.sin(e.a)*e.v*s*d*.5);c.rotate(e.a);c.globalCompositeOperation='lighter';c.globalAlpha=a2;c.fillStyle=e.c;c.fillRect(-e.L*s/2,-1.1*s,e.L*s,2.2*s);c.restore();});}
}

// ===== var.js =====
// ===== 캐릭터별 무기 바리에이션 =====
// 공통: 과녁은 원점, 공격자는 왼쪽(-170). 각 함수는 (c,t,s,cols) → {sq, shake} (과녁 찌그러짐 · 화면 흔들림)
const qb=(a,b,c2,u)=>{const m=1-u;return [m*m*a[0]+2*m*u*b[0]+u*u*c2[0],m*m*a[1]+2*m*u*b[1]+u*u*c2[1]];};
const cb=(a,b,c2,d,u)=>{const m=1-u;return [m*m*m*a[0]+3*m*m*u*b[0]+3*m*u*u*c2[0]+u*u*u*d[0],m*m*m*a[1]+3*m*m*u*b[1]+3*m*u*u*c2[1]+u*u*u*d[1]];};
const stopT=(t,hit,hsl,k=.08)=>t<hit?t-hit:t<hit+2/60?t-hit:t<hit+2/60+hsl?2/60+(t-hit-2/60)*k:2/60+hsl*k+(t-hit-2/60-hsl);
// 경로를 따라가는 꼬리: 지금부터 len초 전까지의 위치를 이어 붓획으로
const tailPts=(pos,t0,t,len,n=18)=>{const p=[];for(let i=0;i<=n;i++){const tt=Math.max(t0,t-len+len*i/n);p.push(pos(tt));}return p;};

// A. 일루가 · 날 있는 창 — 「베기」: 길고 납작한 호, 머리가 칼끝처럼 뾰족, 바깥 가장자리에 날빛, 과녁에 가는 베인 자국
function vBlade(c,t,s,cols){const te=stopT(t,.14,.14);if(te<0){return {};}
 const G={cx:-40*s,cy:-6*s,rx:160*s,ry:30*s,tilt:-.1},rot=out3(clamp(te/.12)),SP=3.3,th1=-.9+1.3*rot,th0=th1-SP,eat=in2(clamp((te-.05)/.22));
 const arc=(k,u0,u1,n=48)=>{const p=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;p.push(ellPt(G,th0+(th1-th0)*u,k));}return p;};
 const Ra=1-in2(clamp((te-.16)/.12));
 if(Ra>0){calli(c,arc(.9,eat,1),{w:22*s,alpha:.4*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.86,split:.55,bristles:5,seed:3});
  calli(c,arc(1,eat,1),{w:20*s,alpha:Ra,cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.86,split:.55,bristles:5,seed:3,core:.75,glow:1.6,solid:true});
  // 날빛: 바깥 가장자리를 따라 칼날처럼 가는 흰 선 (뭉툭한 타격에는 없는 요소)
  const E=arc(1.1,Math.max(eat,.35),1,30);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let i=1;i<E.length;i++){const u=i/E.length;c.strokeStyle=rgba('#ffffff',Ra*u*u);c.lineWidth=(.6+1.6*u)*s;c.beginPath();c.moveTo(...E[i-1]);c.lineTo(...E[i]);c.stroke();}c.restore();}
 // 과녁 위 베인 자국: 가는 흰 선이 그어졌다가 어두운 틈으로 남음
 const v=te;if(v<.7){const L=clamp(v/.04),a=v<.12?1:1-in2((v-.12)/.58);c.save();c.rotate(-.12);
  c.globalCompositeOperation='source-over';c.fillStyle=rgba(dark(cols.deep,.2),.9*a);c.beginPath();c.moveTo(-50*s*L,0);c.quadraticCurveTo(0,-2.2*s,50*s*L,0);c.quadraticCurveTo(0,2.2*s,-50*s*L,0);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=rgba(v<.1?'#ffffff':cols.main,a);c.lineWidth=(v<.1?2.4:1.1)*s;c.beginPath();c.moveTo(-54*s*L,0);c.lineTo(54*s*L,0);c.stroke();c.restore();}
 if(te<.1)starburst(c,s*.7,cols,.8,1-te/.1);
 SEED.lens.slice(0,6).forEach(p=>{const a=1-in2(te/.45);if(a<=0)return;const d=(1-Math.exp(-5*te))/5;c.save();c.translate(Math.cos(p.th)*p.v*s*d*1.3,Math.sin(p.th)*p.v*s*d*.4);c.rotate(p.th);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=mixW(cols.main,.3);c.beginPath();c.ellipse(0,0,p.sz*s*1.2,p.sz*s*.22,0,0,TAU);c.fill();c.restore();});
 return {};}

// B. 사이노 · 날 없는 창 — 「때리기」: 왼쪽 위에서 머리를 향해 크게 휘둘러 내리치는 굵고 뭉툭한 획.
// 머리 쪽이 가장 굵고 둥글게 뭉개지며(날이 없으니 뾰족하지 않음), 타격점에서 진행 방향으로 충격이 쏟아짐
function vBlunt(c,t,s,cols){const HIT=.2,te=stopT(t,HIT,.2),IMP=[-26*s,66*s],G={cx:-121*s,cy:82*s,rx:96*s,ry:158*s,tilt:0},TH0=-2.4,TH1=-.1;
 const arc=(k,u0,u1,thE,n=48)=>{const p=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;p.push(ellPt(G,TH0+(thE-TH0)*u,k));}return p;};
 // 휘두르기: 타격 전 0.1초 동안 획이 자라며 내려옴 (예비 동작은 어둡게)
 if(te<0){const u=clamp((t-(HIT-.1))/.1);if(u<=0)return {};const thE=TH0+(TH1-TH0)*out3(u);
  calli(c,arc(1,.25,1,thE,30),{w:30*s,alpha:.55*u,cols:{main:cols.main,deep:cols.deep,core:mixW(cols.main,.5)},peak:.8,split:.2,bristles:6,seed:8,core:.35,glow:1.2});return {};}
 const eat=in2(clamp((te-.05)/.22)),Ra=1-in2(clamp((te-.14)/.16)),Wb=38*s*(1-.35*clamp((te-.05)/.2));
 if(Ra>0){calli(c,arc(.95,eat,1,TH1),{w:Wb*1.1,alpha:.55*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.68,split:.2,bristles:6,seed:8});
  calli(c,arc(1,eat,1,TH1),{w:Wb,alpha:Ra,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.68,split:.2,bristles:6,seed:8,core:.66,glow:1.5,solid:true});
  const hr=Wb*.42*(te<.04?1:1-clamp((te-.04)/.12));if(hr>0){c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',Ra);c.beginPath();c.ellipse(IMP[0],IMP[1],hr*1.1,hr*.8,.3,0,TAU);c.fill();c.restore();}}
 // 충격: 타격점 중심의 납작한 고리 두 겹
 [0,.05].forEach((d,i)=>{const v=te-d;if(v<0||v>.42)return;ring(c,IMP[0],70*s,(30+130*out3(v/.42))*s,(5-4*clamp(v/.42))*s,i?mixW(cols.main,.4):cols.main,1-in2(v/.42),.2);});
 // 눌려 퍼짐: 타격점에서 좌우로 납작하게 터지는 굵은 쐐기 네 개 (날처럼 사방으로 찌르지 않음)
 if(te<.18){const a=te<.1?1:1-(te-.1)/.08;[[-.1,1.15],[-.42,.8],[Math.PI+.1,1],[Math.PI+.4,.7],[-1.2,.55]].forEach(([an,k],i)=>{const L=(46+20*hash(i,5))*k*s*out3(clamp(te/.04));
  brushStroke(c,[[IMP[0],IMP[1]+4*s],[IMP[0]+Math.cos(an)*L,IMP[1]+4*s+Math.sin(an)*L]],{w:10*s,alpha:a,cols:{core:'#ffffff',main:mixW(cols.main,.4),deep:cols.main},head:'soft',tail:'sharp',belly:.2,core:.5,glow:1.3,pow:.55});});}
 if(te<.06)flash(c,IMP[0],IMP[1],46*s,'#ffffff',1-te/.06);c.globalAlpha=1;
 // 흙먼지 · 무겁게 떨어지는 파편
 SEED.puffs.forEach(p=>{const v=te-p.d*.3;if(v<0)return;const a=.35*(1-in2(v/.9));if(a<=0)return;const x=IMP[0]+p.x*s*1.1*(1+v),g=c.createRadialGradient(x,64*s,0,x,64*s,p.r*s*(1+v*1.5));g.addColorStop(0,`rgba(150,146,158,${a})`);g.addColorStop(1,'rgba(150,146,158,0)');c.fillStyle=g;c.beginPath();c.arc(x,64*s,p.r*s*(1+v*1.5),0,TAU);c.fill();});
 SEED.chips.slice(0,12).forEach(p=>{const v=te,a=1-in2(v/.7);if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#8f8a9c';c.translate(IMP[0]+Math.abs(p.vx)*s*v*.7,IMP[1]+p.vy*s*v*.4-40*s*v+300*s*v*v);c.rotate(p.r+v*8);c.fillRect(-p.s*s*.7,-p.s*s*.35,p.s*s*1.4,p.s*s*.7);c.restore();});
 const sq=te<.04?te/.04:te<.32?1-out3((te-.04)/.28):0,sh=Math.exp(-9*te)*Math.sin(te*90);
 return {sq:.16*sq,shake:[sh*5*s,sh*9*s]};}

// C. 감우 · 화살 — 짧게 모았다가 일직선, 아주 빠름. 꼬리는 곧은 실선, 맞으면 꽂힌 채 앞쪽으로 바늘이 튐
function vArrow(c,t,s,cols){const R=.26,HIT=.34,from=[-175*s,-20*s],to=[0,-22*s];
 if(t<R){iceCharge(c,from[0]+6*s,from[1],s,cols,t/R,.7);return {};}
 const pos=tt=>{const u=clamp((tt-R)/(HIT-R));return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];},tc=Math.min(t,HIT),fade=t<HIT?1:1-clamp((t-HIT)/.22);
 iceTrail(c,pos,R,tc,s,cols,{len:.05,k:.8,fade,muzzle:from});
 if(t<HIT)iceArrowBody(c,...pos(t),s,cols,{L:44,k:1.25});
 if(t>=HIT)iceSplash(c,to[0]+8*s,to[1],s,cols,t-HIT,{k:1,n:5,dir:0,spread:.85,hold:.22});
 return {sq:t>=HIT&&t<HIT+.1?.05:0};}
// D. 로엔 · 단검 — 힘껏 던진 세 자루가 칼끝을 앞으로 한 채 일직선으로 꽂힘. 화살보다 짧고 빠른 쐐기꼴 꼬리, 맞으면 짧은 X
function vDagger(c,t,s,cols){const L=[[.08,-16],[.12,0],[.16,14]],F=.09,from=[-165*s,-14*s];
 L.forEach(([t0,dy],k)=>{const to=[(2-k*3)*s,(dy*1.2-26)*s],an=Math.atan2(to[1]-from[1],to[0]-from[0]),pos=tt=>{const u=clamp((tt-t0)/F);return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];},hit=t0+F;
  if(t<t0)return;const tc=Math.min(t,hit),fade=t<hit?1:1-clamp((t-hit)/.18);
  // 꼬리: 칼 뒤에 짧고 곧은 쐐기 (뒤로 갈수록 가늘고 흐림)
  if(fade>0){const [x,y]=pos(tc),Lt=Math.min(70*s,Math.hypot(x-from[0],y-from[1]));c.save();c.translate(x,y);c.rotate(an);c.globalCompositeOperation='lighter';
   const g=c.createLinearGradient(-Lt,0,0,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.7,rgba(cols.main,.7*fade));g.addColorStop(1,rgba('#ffffff',fade));c.fillStyle=g;c.beginPath();c.moveTo(-Lt,0);c.lineTo(0,-2.4*s);c.lineTo(0,2.4*s);c.closePath();c.fill();c.restore();}
  // 칼: 날 끝을 진행 방향으로 고정 (회전 없음)
  if(t<hit+.12){const [x,y]=pos(tc),a=t<hit?1:1-(t-hit)/.12;c.save();c.translate(x,y);c.rotate(an);c.globalAlpha=a;c.globalCompositeOperation='lighter';c.fillStyle='#ffffff';c.beginPath();c.moveTo(22*s,0);c.lineTo(2*s,-2.6*s);c.lineTo(-4*s,0);c.lineTo(2*s,2.6*s);c.closePath();c.fill();c.fillStyle=cols.main;c.fillRect(-14*s,-1.3*s,10*s,2.6*s);c.fillRect(-5*s,-4*s,1.6*s,8*s);c.restore();}
  if(t>=hit&&typeof iceHit==='function'&&k===1)iceHit(c,to[0],to[1],s,cols,t-hit,.7,.4);
  if(t>=hit){const v=t-hit,a=1-clamp((v-.05)/.12);if(a>0){const sz=17*s*out3(clamp(v/.04));[an+.8,an-.8].forEach(r=>brushStroke(c,[[to[0]-Math.cos(r)*sz,to[1]-Math.sin(r)*sz],[to[0]+Math.cos(r)*sz,to[1]+Math.sin(r)*sz]],{w:4.5*s,alpha:a,cols:{core:'#fff',main:mixW(cols.main,.4),deep:cols.main},head:'sharp',tail:'sharp',glow:1.4}));}
   // 얼음 조각: 진행 방향 앞쪽으로
   for(let i=0;i<5;i++){const b=an+(hash(i,k+9)-.5)*1.4,d=(1-Math.exp(-6*v))/6*120*s,aa=1-v/.4;if(aa<=0)continue;c.save();c.translate(to[0]+Math.cos(b)*d,to[1]+Math.sin(b)*d);c.rotate(b);c.globalCompositeOperation='lighter';c.globalAlpha=aa;c.fillStyle=mixW(cols.main,.3);c.beginPath();c.moveTo(4*s,0);c.lineTo(0,-1.2*s);c.lineTo(-4*s,0);c.lineTo(0,1.2*s);c.fill();c.restore();}}});
 const last=t-(.16+F);return {sq:last>=0&&last<.08?.05:0};}

// E. 리니 · 카드 — 세 장이 팔랑이며 S자로 흔들리는 궤적, 뒤집히며(앞뒷면 번쩍) 날아가고, 꽂힌 뒤 마름모 불티로 터짐
function vCard(c,t,s,cols){const L=[[.04,-40],[.12,-5],[.2,26]],F=.3;
 L.forEach(([t0,dy],k)=>{const from=[-165*s,0],to=[(6-k*6)*s,(dy*.45-24)*s],pos=tt=>cb(from,[-120*s,(dy-70)*s],[-50*s,(dy+60)*s],to,out3(clamp((tt-t0)/F))),hit=t0+F;
  if(t<t0)return;const tc=Math.min(t,hit),fade=t<hit?1:1-clamp((t-hit)/.35);
  // 꼬리: 가는 리본, 꼬리 쪽이 살짝 물결
  if(fade>0){const P=tailPts(pos,t0,tc,.14,16);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=1;i<P.length;i++){const u=i/(P.length-1);c.strokeStyle=rgba(cols.main,fade*u*.8);c.lineWidth=(.4+2.4*u)*s;c.beginPath();c.moveTo(P[i-1][0],P[i-1][1]+Math.sin(i*1.3+t*30)*(1-u)*3*s);c.lineTo(P[i][0],P[i][1]+Math.sin((i+1)*1.3+t*30)*(1-u)*3*s);c.stroke();}c.restore();
   // 지나간 자리에 떨어지는 작은 마름모
   for(let i=0;i<5;i++){const tt=t0+(i+.5)*F/5;if(tt>tc)break;const v=t-tt,a=fade*(1-v/.45);if(a<=0)continue;const [x,y]=pos(tt);c.save();c.translate(x,y+30*s*v*v);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=mixW(cols.main,.4);c.beginPath();c.moveTo(0,-3*s);c.lineTo(2*s,0);c.lineTo(0,3*s);c.lineTo(-2*s,0);c.fill();c.restore();}}
  // 카드: 뒤집힘(가로 폭이 접혔다 펴짐) + 기울기 흔들림
  const ca=t<hit?1:1-clamp((t-hit-.08)/.1);if(ca>0){const [x,y]=pos(tc),fl=t<hit?Math.cos((t-t0)*TAU*3):.25,front=fl>0;c.save();c.translate(x,y);c.rotate(t<hit?.5*Math.sin((t-t0)*14+k):.9);c.scale(Math.max(.08,Math.abs(fl)),1);c.globalAlpha=ca;
   c.fillStyle=front?'#fff7ee':dark(cols.deep,.5);c.strokeStyle=cols.main;c.lineWidth=1.4*s;c.beginPath();c.rect(-7*s,-10*s,14*s,20*s);c.fill();c.stroke();if(front){c.fillStyle=cols.main;c.beginPath();c.moveTo(0,-4*s);c.lineTo(3*s,0);c.lineTo(0,4*s);c.lineTo(-3*s,0);c.fill();}c.restore();}
  if(t>=hit&&typeof magicHit==='function'){if(k===2&&typeof lyneyBoom==='function')lyneyBoom(c,to[0],to[1],s,cols,t-hit,.75);else magicHit(c,to[0],to[1],s,cols,t-hit,.6);}
  else if(t>=hit){const v=t-hit;if(v<.08)flash(c,to[0],to[1],18*s,cols.main,1-v/.08);c.globalAlpha=1;
   for(let i=0;i<9;i++){const an=i/9*TAU+k,d=(1-Math.exp(-5*(v-.06)))/5*110*s,a=1-(v-.06)/.45;if(v<.06||a<=0)continue;c.save();c.translate(to[0]+Math.cos(an)*d,to[1]+Math.sin(an)*d+40*s*(v-.06)**2);c.rotate(v*6+i);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=i%3?mixW(cols.main,.3):'#ffffff';c.beginPath();c.moveTo(0,-4*s);c.lineTo(2.6*s,0);c.lineTo(0,4*s);c.lineTo(-2.6*s,0);c.fill();c.restore();}}});
 return {};}
const VARS=[['일루가 · 날 있는 창','베기: 길고 납작, 칼끝처럼 뾰족, 날빛 · 베인 자국','lantern',vBlade],['사이노 · 날 없는 창','때리기: 크게 휘둘러 내리치는 굵고 뭉툭한 획, 맞은 쪽으로 쏟아지는 충격','judge',vBlunt],['감우 · 화살','모았다가 일직선, 곧은 실선 꼬리, 앞쪽으로만 튀는 바늘','ice',vArrow],['로엔 · 단검','힘껏 던진 세 자루, 칼끝 앞세운 일직선, 짧은 쐐기 꼬리, 짧은 X','ice',vDagger],['리니 · 카드','팔랑이는 S자, 뒤집히며 번쩍, 마름모 불티','card',vCard]];

COLORS.card={core:'#fff6e6',main:'#ffa44f',deep:'#b4521c',spark:'#ffe0b0'};

// ===== fx2.js =====
// ===== 레퍼런스 3차: 얼음 퍼짐 · 리니 착탄 =====
const GY=s=>70*s; // 바닥 높이
const WARM='#ffb08a';
function sparkle4(c,x,y,r,a,col='#ffffff'){if(a<=0||r<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.22,y-r*.22);c.lineTo(x+r,y);c.lineTo(x+r*.22,y+r*.22);c.lineTo(x,y+r);c.lineTo(x-r*.22,y+r*.22);c.lineTo(x-r,y);c.lineTo(x-r*.22,y-r*.22);c.closePath();c.fill();c.restore();}
function star5(c,x,y,r,rot,col,a){if(a<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,an=-Math.PI/2+i*Math.PI/5;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);}c.closePath();c.fill();c.restore();}
// 각진 결정: 밑동(x,y)에서 ang 방향으로 가늘고 긴 삼각, 한쪽 면이 밝고 가장자리에 흰 선, 가끔 밑동에 따뜻한 빛점
function shard(c,x,y,ang,L,w,a,cols,warm){if(a<=0||L<=0)return;c.save();c.translate(x,y);c.rotate(ang);
 // 몸통: 밑동은 거의 투명 → 끝으로 갈수록 불투명하고 흼 (4차 B-4 · B-5)
 const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.35,rgba(cols.main,.42*a));g.addColorStop(.8,rgba(mixW(cols.main,.55),.75*a));g.addColorStop(1,`rgba(255,255,255,${.95*a})`);
 c.fillStyle=g;c.beginPath();c.moveTo(0,-w*.5);c.lineTo(L,0);c.lineTo(0,w*.5);c.closePath();c.fill();
 // 그림자 면 하나: 진한 파랑, 반투명
 const g2=c.createLinearGradient(0,0,L,0);g2.addColorStop(0,rgba(cols.deep,0));g2.addColorStop(.5,rgba(cols.deep,.5*a));g2.addColorStop(1,rgba(cols.deep,.15*a));
 c.fillStyle=g2;c.beginPath();c.moveTo(0,0);c.lineTo(L*.96,0);c.lineTo(0,w*.5);c.closePath();c.fill();
 // 테두리: 양쪽 흰 선, 끝으로 갈수록 밝게 (B-1)
 c.globalCompositeOperation='lighter';const g3=c.createLinearGradient(0,0,L,0);g3.addColorStop(0,'rgba(255,255,255,0)');g3.addColorStop(.6,`rgba(255,255,255,${.6*a})`);g3.addColorStop(1,`rgba(255,255,255,${a})`);
 c.strokeStyle=g3;c.lineWidth=Math.max(.7,w*.1);c.beginPath();c.moveTo(0,-w*.5);c.lineTo(L,0);c.lineTo(0,w*.5);c.stroke();
 // 금: 큰 결정에만 흰 지그재그 (B-2)
 if(L>16){c.strokeStyle=`rgba(255,255,255,${.75*a})`;c.lineWidth=Math.max(.5,w*.05);c.beginPath();const n=4;for(let i=0;i<=n;i++){const u=.3+.55*i/n,yy=(i%2?.12:-.08)*w*(1-u);i?c.lineTo(L*u,yy):c.moveTo(L*u,yy);}c.stroke();}
 if(warm){const g4=c.createRadialGradient(w*.4,0,0,w*.4,0,w*1.2);g4.addColorStop(0,rgba(WARM,.85*a));g4.addColorStop(1,rgba(WARM,0));c.fillStyle=g4;c.beginPath();c.arc(w*.4,0,w*1.2,0,TAU);c.fill();}
 c.restore();}
// 냉기 안개: 낮게 깔렸다가 천천히 위로
function coldMist(c,x,y,s,v,n=3,spread=40,life=1.3){for(let i=0;i<n;i++){const vv=v-i*.06;if(vv<0)continue;const a=.22*Math.sin(Math.PI*clamp(vv/life));if(a<=0)continue;const px=x+(hash(i,71)-.5)*spread*s,py=y-vv*26*s-hash(i,72)*8*s,r=(18+22*vv+10*hash(i,73))*s;
 const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(200,225,245,${a})`);g.addColorStop(1,'rgba(200,225,245,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();}}
// 바닥 서리 자국: 납작한 가시 별
function frostDecal(c,x,s,cols,v,k=1){const a=.55*(v<.08?v/.08:1-in2(clamp((v-.3)/1.1)));if(a<=0)return;const R=(30+16*out3(clamp(v/.12)))*k*s,y=GY(s);
 c.save();c.translate(x,y);c.scale(1,.24);c.fillStyle=rgba(cols.deep,a*.7);c.beginPath();for(let i=0;i<20;i++){const an=i/20*TAU,rr=i%2?R*.38:R*(.7+.3*hash(i,81));c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);}c.closePath();c.fill();
 c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#e8f8ff',a);c.lineWidth=1.2*s/.24*.25;for(let i=0;i<10;i++){const an=i/10*TAU+hash(i,82)*.3,rr=R*(.6+.4*hash(i,83));c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);c.stroke();}c.restore();}
// 얼음 착탄: 짧은 흰 섬광 → 각진 파편이 위로 튀었다 떨어짐 → 바닥 서리 자국 · 냉기
function iceHit(c,x,y,s,cols,v,k=1,dir=0){if(v<0)return;
 // 흰 구름: 부드럽게 부풀었다 흩어짐, 아래쪽은 평평
 const ca=v<.04?v/.04:1-in2(clamp((v-.04)/.3));if(ca>0){c.save();c.beginPath();c.rect(x-200*s,y-200*s,400*s,200*s+10*k*s);c.clip();c.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){const ox=(hash(i,51)-.5)*36*k*s+dir*v*40*s,oy=-hash(i,52)*16*k*s-10*s*v,r=(12+10*hash(i,53))*k*s*(1+v*1.6);const g=c.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);g.addColorStop(0,`rgba(255,255,255,${.85*ca})`);g.addColorStop(.6,rgba(mixW(cols.main,.7),.4*ca));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(x+ox,y+oy,r,0,TAU);c.fill();}c.restore();}
 // 진한 파랑 가는 바늘: 위 · 뒤로 뿌려짐
 const n=Math.round(12*k);for(let i=0;i<n;i++){const an=-Math.PI/2+dir*.7+(hash(i,91)-.5)*1.9,sp=(150+170*hash(i,92))*k*s,d=(1-Math.exp(-5*v))/5,px=x+Math.cos(an)*sp*d,py=y+Math.sin(an)*sp*d+90*s*v*v,a=1-clamp((v-.15)/.25);if(a<=0)continue;
  c.save();c.translate(px,py);c.rotate(an);c.globalAlpha=a;c.fillStyle=i%4?cols.deep:mixW(cols.deep,.35);const L=(8+8*hash(i,94))*k*s;c.beginPath();c.moveTo(L,0);c.lineTo(-L*.4,-1.1*s);c.lineTo(-L*.4,1.1*s);c.closePath();c.fill();c.restore();}
 for(let i=0;i<5;i++){const vv=v-.03-i*.05;if(vv<0)continue;sparkle4(c,x+(hash(i,96)-.5)*60*k*s,y+(hash(i,97)-.5)*40*k*s,6*s*(1-clamp(vv/.25)),1-clamp(vv/.25));}}
// 결정 돋음 한 자리: 2~3 조각 묶음이 자라서 굳었다가 부서져 납작 조각 · 반짝이로
function crystalCluster(c,x,s,cols,v,brk,h,lean,seed,pillar){if(v<0)return;const y=GY(s),grow=out3(clamp(v/.09));
 if(pillar&&v<.3){const a=1-v/.3,g=c.createLinearGradient(0,y-110*s,0,y);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(1,rgba('#ffffff',.7*a));c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-1.5*s,y-110*s,3*s,110*s);c.restore();}
 const b=v-brk;
 if(b<0){for(let j=0;j<3;j++){const an=-Math.PI/2+lean+(j-1)*.42+(hash(j,seed)-.5)*.2,L=h*(j===1?1:.55+.25*hash(j,seed+1))*grow;shard(c,x+(j-1)*4*s,y,an,L,L*.26,1,cols,j===0&&hash(seed,5)<.5);}
  if(v<.12)sparkle4(c,x,y-h*grow,7*s,1-v/.12);return;}
 // 부서짐: 납작한 조각이 떨어져 바닥에 눕고 사라짐 + 사각별 반짝이
 for(let j=0;j<5;j++){const an=-Math.PI/2+(hash(j,seed+7)-.5)*2,sp=(40+60*hash(j,seed+8))*s,px=x+Math.cos(an)*sp*b,py=Math.min(y+(hash(j,seed+9)-.5)*6*s,y-h*.5+Math.sin(an)*sp*b+300*s*b*b),a=1-clamp((b-.15)/.35),land=py>=y-1;
  c.save();c.translate(px,py);c.scale(1,land?.35:1);shard(c,0,0,land?0:an+b*8,(5+5*hash(j,seed+10))*s,3*s,a,cols,false);c.restore();}
 sparkle4(c,x,y-h*.5,9*s*(1-clamp(b/.2)),1-clamp(b/.2));}
// 바닥을 따라 퍼지는 얼음: 서리 띠가 번지고, 결정이 앞에서부터 차례로 돋고, 오래 굳었다가 먼 쪽부터 부서짐
function iceSpread(c,x0,x1,s,cols,v,{n=8,hMin=18,hMax=36,spreadT=.24,hold=.75,lean=0,seed=100}={}){if(v<0)return;const y=GY(s),front=lerp(x0,x1,out3(clamp(v/spreadT))),bandA=.5*(1-in2(clamp((v-hold-.2)/.8)));
 if(bandA>0){c.save();const g=c.createLinearGradient(x0,0,front,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.2,rgba(cols.main,bandA*.6));g.addColorStop(1,rgba('#ffffff',bandA));c.fillStyle=g;c.beginPath();c.ellipse((x0+front)/2,y,Math.abs(front-x0)/2+6*s,7*s,0,0,TAU);c.fill();c.restore();}
 coldMist(c,(x0+x1)/2,y-6*s,s,v-.1,4,Math.abs(x1-x0)/s*.8,1.6);
 for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(x0,x1,u)+(hash(i,seed)-.5)*8*s,t0=u*spreadT,h=lerp(hMin,hMax,hash(i,seed+1))*s,brk=hold+(n-1-i)*.035;crystalCluster(c,x,s,cols,v-t0,brk-t0,h,lean+(hash(i,seed+2)-.5)*.3,seed+i*13,i%2===0);}}
// 고리처럼 둘러 돋는 얼음 (서리꽃 개화)
function iceRing(c,cx,s,cols,v,{rx=70,ry=16,n=12,hMin=16,hMax=34,spreadT=.3,hold=.7,seed=300}={}){if(v<0)return;const y=GY(s);
 const da=.45*(1-in2(clamp((v-hold-.2)/.8)));if(da>0){c.save();c.fillStyle=rgba(cols.main,da*.5);c.beginPath();c.ellipse(cx,y,rx*s*out3(clamp(v/spreadT)),ry*s*out3(clamp(v/spreadT)),0,0,TAU);c.fill();c.restore();}
 const items=[];for(let i=0;i<n;i++){const th=Math.PI+i/n*TAU,x=cx+Math.cos(th)*rx*s,yy=Math.sin(th)*ry*s;items.push({i,th,x,yy});}
 items.sort((a,b)=>a.yy-b.yy).forEach(({i,th,x,yy})=>{const t0=i/n*spreadT,front=yy>0?1.25:.8,h=lerp(hMin,hMax,hash(i,seed))*s*front;c.save();c.translate(0,yy);crystalCluster(c,x,s,cols,v-t0,hold+(n-1-i)*.03-t0,h,Math.cos(th)*.6,seed+i*7,i%3===0);c.restore();});
 coldMist(c,cx,y-6*s,s,v-.08,4,rx*1.6,1.5);}
// 얼어붙은 물결 곡선: 투사체가 지나간 길을 따라 용수철처럼 감긴 고리(늘어진 사이클로이드)가 앞에서부터 감겨 나가 굳음
function frostCurls(c,x0,x1,y,s,cols,v,{n=4,r=13,grow=.18,hold=.9}={}){if(v<0)return;const L=x1-x0,a=1-in2(clamp((v-hold)/.45));if(a<=0)return;
 const R=r*s,step=L/n,N=n*28,head=out3(clamp(v/grow));const P=[];
 for(let i=0;i<=N;i++){const u=i/N;if(u>head)break;const ph=u*n*TAU,amp=R*(.75+.35*Math.sin(u*5.3+1));P.push([x0+u*L-amp*.9*Math.sin(ph),y-amp*(1-Math.cos(ph))*.55-u*2*s]);}
 if(P.length<2)return;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 for(let i=1;i<P.length;i++){const u=i/N,fresh=1-clamp((head-u)/.25);c.strokeStyle=rgba(fresh>.6?'#ffffff':cols.main,a*(.35+.65*Math.max(fresh,.5)));c.lineWidth=(.5+1.8*(1-u*.5)+1.2*fresh)*s;c.beginPath();c.moveTo(...P[i-1]);c.lineTo(...P[i]);c.stroke();}
 c.restore();const e=P[P.length-1];if(head<1)sparkle4(c,e[0],e[1],5*s,a);
 for(let k=0;k<n;k++){const q=P[Math.min(P.length-1,Math.floor((k+.75)/n*N))];if(q&&v>.1)sparkle4(c,q[0],q[1],3*s*(1-clamp((v-.1-k*.05)/.4)),a);}}
// 리니 착탄: 돈키호테 「사랑과 증오의 이름으로」 1스킬 — 분홍 빛무리 + 흰 중심 + 안쪽 노랑 튐 → 비대칭 긴 가시 빛줄 X → 가는 조각으로 부서짐 → 분홍 반짝이가 떠 있다 사라짐 + 색색 작은 별
const MAG={pink:'#ff6fc8',yel:'#ffe36b',cyan:'#7ff0ff',lime:'#c8ff6b'};
function magicHit(c,x,y,s,cols,v,k=1){if(v<0)return;
 if(v<.16){const a=1-v/.16,R=70*k*s*(1+v*2);const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.25,rgba(MAG.pink,.75*a));g.addColorStop(.6,rgba(cols.main,.3*a));g.addColorStop(1,rgba(MAG.pink,0));c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();c.restore();}
 if(v<.09){const a=1-v/.09;for(let i=0;i<12;i++){const an=hash(i,41)*TAU,L=(14+18*hash(i,42))*k*s;brushStroke(c,[[x+Math.cos(an)*4*s,y+Math.sin(an)*4*s],[x+Math.cos(an)*L,y+Math.sin(an)*L]],{w:4*k*s,alpha:a,cols:{core:'#fff',main:i%2?MAG.yel:cols.main,deep:cols.main},head:'soft',tail:'sharp',glow:1.2});}}
 const RAYS=[[-.78,115],[2.35,82],[.62,70],[-2.55,58]];
 RAYS.forEach(([an,L0],i)=>{const L=L0*k*s;if(v<.11){const g=out3(clamp(v/.03)),a=1;brushStroke(c,[[x-Math.cos(an)*L*.25*g,y-Math.sin(an)*L*.25*g],[x+Math.cos(an)*L*g,y+Math.sin(an)*L*g]],{w:6*k*s,alpha:a,cols:{core:'#fff',main:MAG.pink,deep:MAG.pink},head:'sharp',tail:'sharp',belly:.4,glow:1.6});}
  else if(v<.24){const b=(v-.11)/.13;for(let j=0;j<3;j++){const d0=L*(.2+.3*j)+L*.6*b,len=L*.22*(1-b);brushStroke(c,[[x+Math.cos(an)*d0,y+Math.sin(an)*d0],[x+Math.cos(an)*(d0+len),y+Math.sin(an)*(d0+len)]],{w:3*k*s*(1-b*.6),alpha:1-b,cols:{core:'#fff',main:MAG.pink,deep:MAG.pink},head:'sharp',tail:'sharp',glow:1.3});}}});
 for(let i=0;i<18;i++){const an=hash(i,43)*TAU,d=(1-Math.exp(-7*v))/7*(140+80*hash(i,44))*k*s,px=x+Math.cos(an)*d,py=y+Math.sin(an)*d-12*s*v,a=1-in2(clamp((v-.15)/.55));if(a<=0)continue;const st=Math.max(0,1-v*6)*10*k*s;
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(i%4?MAG.pink:'#ffffff',a);c.lineWidth=2*k*s;c.lineCap='round';c.beginPath();c.moveTo(px,py);c.lineTo(px-Math.cos(an)*(st+1.5*s),py-Math.sin(an)*(st+1.5*s));c.stroke();c.restore();}
 for(let i=0;i<7;i++){const an=-Math.PI/2+(hash(i,45)-.5)*2.4,sp=(80+70*hash(i,46))*k*s,px=x+Math.cos(an)*sp*v,py=y+Math.sin(an)*sp*v+300*s*v*v,a=1-clamp(v/.45);if(a<=0)continue;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,a);c.lineWidth=1.6*s;c.beginPath();c.moveTo(px,py);c.lineTo(px-Math.cos(an)*5*s,py-Math.sin(an)*5*s);c.stroke();c.restore();}
 confetti(c,x,y,s,v-.03,{n:Math.round(18*k),sp:300*k,seed:Math.round(k*97),life:.45});twinkles(c,x,y,s,v,{n:Math.round(14*k),R:170*k,seed:Math.round(k*131),span:.6});
 [MAG.pink,MAG.yel,MAG.cyan,'#ffffff',MAG.lime,MAG.yel].forEach((col,i)=>{const vv=v-.04,an=hash(i,47)*TAU,d=(1-Math.exp(-4*Math.max(0,vv)))/4*110*k*s;star5(c,x+Math.cos(an)*d,y+Math.sin(an)*d-8*s*vv,(3+2*hash(i,48))*k*s,vv*3+i,col,vv<0?0:1-clamp(vv/.6));});}
// 셀 셰이딩 가시 폭발 덩어리 (EGO 「사랑과 증오의 이름으로」 착탄): 노랑 몸통 · 주황 테 · 흰 중심, 터진 뒤 흰 조각으로
function spikyPuff(c,x,y,r,v,seed){if(v<0)return;const g=out3(clamp(v/.06)),a=v<.18?1:1-clamp((v-.18)/.06);if(a<=0)return;const R=r*g*(1+.15*clamp((v-.06)/.2));
 const poly=(k)=>{c.beginPath();for(let i=0;i<22;i++){const an=i/22*TAU,rr=(i%2?R*.62:R*(.85+.3*hash(i,seed)))*k;c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.closePath();};
 c.save();c.globalAlpha=a;c.fillStyle='#ff9a1f';poly(1.08);c.fill();c.fillStyle='#ffe23a';poly(.9);c.fill();c.fillStyle='#fffbe0';poly(.42);c.fill();c.restore();
 if(v>.16){const b=v-.16;for(let i=0;i<10;i++){const an=hash(i,seed+3)*TAU,d=R*(.6+b*4),px=x+Math.cos(an)*d,py=y+Math.sin(an)*d;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-clamp(b/.25);c.fillStyle='#fffbe0';c.fillRect(px-1.5,py-1.5,3,3);c.restore();}}}

// ===== 리니 폭발 (레퍼런스 6차: FXM 셀 폭발 · 연기구름) =====
const CONF=['#ff6fc8','#ffe36b','#7ff0ff','#c8ff6b','#ffffff','#ffa44f'];
// 색종이: 넓게 튀었다가 팔랑이며(뒤집힘) 떨어짐
function confetti(c,x,y,s,v,{n=30,sp=320,seed=500,life=.55,up=.6}={}){if(v<0)return;
 for(let i=0;i<n;i++){const h1=hash(i,seed),h2=hash(i,seed+1),h3=hash(i,seed+2),an=-Math.PI/2+(h1-.5)*TAU*(.5+.5*up+.0),spd=(.45+.55*h2)*sp*s,dr=3,
  d=(1-Math.exp(-dr*v))/dr,lf=life*(.7+.5*h3),px=x+Math.cos(an)*spd*d+Math.sin(v*6+i)*10*s*v,py=y+Math.sin(an)*spd*d+40*s*v*v,a=1-clamp((v-lf*.45)/(lf*.55));if(a<=0)continue;
  const w=(4+4*h3)*s,hh=(2+1.5*h1)*s,flip=Math.cos(v*(10+8*h2)+i);
  c.save();c.translate(px,py);c.rotate(v*(4+6*h3)+i);c.scale(1,Math.max(.12,Math.abs(flip)));c.globalAlpha=a;c.fillStyle=CONF[i%CONF.length];
  if(i%4===0){c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(0,-hh*2,w,0);c.lineWidth=hh*.8;c.strokeStyle=CONF[i%CONF.length];c.stroke();}else c.fillRect(-w/2,-hh/2,w,hh);
  c.restore();}}
// 불규칙 반짝이: 넓은 범위에 제각각 다른 때 · 크기로 반짝였다 꺼짐
function twinkles(c,x,y,s,v,{n=20,R=200,seed=600,span=.7}={}){if(v<0)return;
 for(let i=0;i<n;i++){const t0=hash(i,seed)*span,lf=.1+.2*hash(i,seed+1),u=(v-t0)/lf;if(u<0||u>1)continue;
  const rr=R*s*Math.sqrt(hash(i,seed+2)),an=hash(i,seed+3)*TAU,px=x+Math.cos(an)*rr,py=y+Math.sin(an)*rr*.8-20*s*v,sz=(3+8*hash(i,seed+4)**2)*s,a=Math.sin(Math.PI*u);
  sparkle4(c,px,py,sz*a,a,i%3?'#ffffff':CONF[i%CONF.length]);if(sz>7*s)star5(c,px,py,sz*.35,0,'#ffffff',a);}}
// 셀 폭발 덩어리: 밝은 윗면 + 어두운 아랫면 두 톤, 가운데부터 비어 고리가 되고 덩이들이 갈라져 날아감, 사라질 땐 안쪽부터 갉아먹혀 가장자리 초승달만 남음
let _off=null,_offR=[0,0,0,0];function off(c,x0,y0,x1,y1){const cv=c.canvas;if(!_off)_off=document.createElement('canvas');if(_off.width!==cv.width||_off.height!==cv.height){_off.width=cv.width;_off.height=cv.height;}const o=_off.getContext('2d'),m=c.getTransform();_offR=offRect(m,cv,x0,y0,x1,y1);o.setTransform(1,0,0,1,0,0);o.clearRect(..._offR);o.setTransform(m);return o;}
function lyneyBoom(c,x,y,s,cols,v,k=1,ground=false){if(v<0)return;const hasDOM=typeof document!=='undefined'&&c.canvas&&c.canvas.width>1;
 const PIN='#ffffff',PIN2='#9aa0ad',GRY='#e6e8ee';if(ground){groundCloud(c,x,s,v,k);}else{
 const blobs=7,B=[];for(let i=0;i<blobs;i++){const an=i/blobs*TAU+hash(i,701)*.5,r0=(12+8*hash(i,702))*k*s,dist=v<.08?r0*.6:r0+150*k*s*(1-Math.exp(-4*(v-.08)))*(.7+.5*hash(i,703)),sc=(v<.08?out3(v/.08):1)*(1-clamp((v-.25)/.5))*(1+.5*hash(i,704));B.push([x+Math.cos(an)*dist,y+Math.sin(an)*dist*.85-20*s*v,sc*22*k*s,an]);}
 if(hasDOM){const o=off(c,x-250*k*s,y-280*k*s,x+250*k*s,y+230*k*s);B.forEach(([bx,by,r],i)=>{if(r<=0)return;const n=3+Math.floor(hash(i,720)*3);
   for(let q=0;q<n;q++){const an=hash(i,721+q)*TAU,d=r*.55*hash(i,730+q),rr=r*(.45+.5*hash(i,740+q)),sq=.75+.4*hash(i,750+q);o.fillStyle='#b9bfcc';o.beginPath();o.ellipse(bx+Math.cos(an)*d+rr*.1,by+Math.sin(an)*d+rr*.15,rr,rr*sq,an,0,TAU);o.fill();}
   for(let q=0;q<n;q++){const an=hash(i,721+q)*TAU,d=r*.55*hash(i,730+q),rr=r*(.45+.5*hash(i,740+q)),sq=.75+.4*hash(i,750+q);o.fillStyle=q%2?'#ffffff':GRY;o.beginPath();o.ellipse(bx+Math.cos(an)*d-rr*.05,by+Math.sin(an)*d-rr*.07,rr*.85,rr*sq*.85,an,0,TAU);o.fill();}});
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowColor='rgba(255,255,255,.5)';c.shadowBlur=10;offBlit(c);c.restore();}}
 // 가운데: 흰 가시 섬광 → 비어서 어두운 구멍
 if(v<.14){const g=out3(clamp(v/.05)),R=48*k*s*g;c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',1-clamp((v-.08)/.06));c.beginPath();for(let i=0;i<16;i++){const an=i/16*TAU,rr=i%2?R*.35:R*(.8+.5*hash(i,705));c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.closePath();c.fill();c.restore();}
 // 흰 톱니 조각 · 별: 바깥으로
 for(let i=0;i<12;i++){const vv=v-.05;if(vv<0)break;const an=hash(i,706)*TAU,d=(1-Math.exp(-6*vv))/6*(260+120*hash(i,707))*k*s,a=1-clamp(vv/.35);if(a<=0)continue;const L=(16+14*hash(i,708))*k*s*(1-vv*1.5);
  if(L>0)brushStroke(c,[[x+Math.cos(an)*d,y+Math.sin(an)*d],[x+Math.cos(an)*(d+L),y+Math.sin(an)*(d+L)+(hash(i,709)-.5)*8*s]],{w:4*k*s,alpha:a,cols:{core:'#fff',main:'#ffffff',deep:'#ff6fc8'},head:'sharp',tail:'sharp',glow:1.2});}
 for(let i=0;i<9;i++){const vv=v-.07;if(vv<0)break;const an=hash(i,710)*TAU,d=(1-Math.exp(-4*vv))/4*(230+90*hash(i,711))*k*s;star5(c,x+Math.cos(an)*d,y+Math.sin(an)*d,(3+3*hash(i,712))*k*s,vv*5+i,'#ffffff',1-clamp(vv/.6));}
 confetti(c,x,ground?GY(s)-10*s:y,s,v-.04,{n:Math.round(44*k),sp:420*k,seed:720,life:.6,up:ground?.2:.6});
 twinkles(c,x,y,s,v,{n:Math.round(26*k),R:240*k,seed:740,span:.9});}

// ===== 4차 A: 얼음 투사체 =====
// 몸통: 뾰족한 코 + 뒤가 가는 지느러미로 갈라짐, 테두리가 가장 밝고 속의 한 면은 어둡게 (P3 · ⑥)
function iceBolt(c,x,y,ang,L,s,cols,a=1){if(a<=0)return;const W=L*.32;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;
 const g=c.createRadialGradient(L*.2,0,0,L*.2,0,L*.8);g.addColorStop(0,rgba(mixW(cols.main,.6),.28));g.addColorStop(1,rgba(cols.main,0));c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(L*.2,0,L*.8,0,TAU);c.fill();c.globalCompositeOperation='source-over';
 const P=[[L*.55,0],[L*.15,-W*.5],[-L*.3,-W*.42],[-L*.55,-W*.75],[-L*.42,-W*.12],[-L*.7,0],[-L*.42,W*.12],[-L*.55,W*.7],[-L*.3,W*.42],[L*.15,W*.5]];
 c.fillStyle=rgba(mixW(cols.main,.45),.55);c.beginPath();P.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.fill();
 c.fillStyle=rgba(cols.deep,.6);c.beginPath();c.moveTo(L*.35,0);c.lineTo(L*.05,W*.32);c.lineTo(-L*.3,W*.22);c.lineTo(-L*.1,0);c.closePath();c.fill();
 c.fillStyle=rgba(mixW(cols.main,.75),.7);c.beginPath();c.moveTo(L*.35,0);c.lineTo(L*.05,-W*.32);c.lineTo(-L*.3,-W*.22);c.lineTo(-L*.1,0);c.closePath();c.fill();
 c.globalCompositeOperation='lighter';c.strokeStyle='#ffffff';c.lineWidth=Math.max(1.2,L*.07);c.lineJoin='round';c.beginPath();P.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.stroke();
 sparkle4(c,L*.55,0,L*.35,a);c.restore();}
// 꼬리: 선이 아니라 몸통 뒤에 붙어 가는 반짝이 무리 + 뒤로 처지며 작아지는 조각 · 안개, 발사 지점에 안개 뭉치 (P1 · P2 · P4 · P5)
function iceTrail(c,pos,t0,t,s,cols,{len=.1,k=1,fade=1,muzzle=null}={}){if(fade<=0)return;const [hx,hy]=pos(t),b=pos(Math.max(t0,t-.012)),ang=Math.atan2(hy-b[1],hx-b[0]);
 if(muzzle){const ma=fade*(1-clamp((t-t0)/.6));if(ma>0){const g=c.createRadialGradient(muzzle[0],muzzle[1],0,muzzle[0],muzzle[1],26*k*s);g.addColorStop(0,`rgba(215,230,245,${.35*ma})`);g.addColorStop(1,'rgba(215,230,245,0)');c.fillStyle=g;c.beginPath();c.arc(muzzle[0],muzzle[1],26*k*s,0,TAU);c.fill();}}
 for(let i=0;i<8;i++){const tt=t-len*(i+1)/8;if(tt<t0)break;const [px,py]=pos(tt),u=(i+1)/8,r=(9-6*u)*k*s,a=.22*(1-u)*fade;const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(215,230,245,${a})`);g.addColorStop(1,'rgba(215,230,245,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();
  if(i%2===0)shard(c,px+(hash(i,31)-.5)*6*s,py+(hash(i,32)-.5)*6*s,ang+Math.PI+(hash(i,33)-.5),(5-3*u)*k*s,2.2*k*s,fade*(1-u),cols,false);}
 const fr=Math.floor(t*30);for(let i=0;i<9;i++){const back=(4+30*hash(i,fr%3+40))*k*s,side=(hash(i,fr%3+50)-.5)*16*k*s,px=hx-Math.cos(ang)*back-Math.sin(ang)*side,py=hy-Math.sin(ang)*back+Math.cos(ang)*side,sz=(2+5*hash(i,60+fr%2))*k*s;sparkle4(c,px,py,sz,fade*(1-back/(40*k*s)),i%3?'#ffffff':mixW(cols.main,.5));}}
// 차지 완성 섬광 (P6): 눈가루가 모여드는 빛 구슬 → 완성 순간 큰 흰 빛무리 한 번
function iceCharge(c,x,y,s,cols,u,k=1){if(u<=0)return;
 for(let i=0;i<14;i++){const an=hash(i,81)*TAU+u*2,r=(70*(1-u)+6)*k*s*(.6+.4*hash(i,82));c.save();c.globalCompositeOperation='lighter';c.globalAlpha=u;c.fillStyle=i%3?'#ffffff':cols.main;c.beginPath();c.arc(x+Math.cos(an)*r,y+Math.sin(an)*r*.7,1.6*s,0,TAU);c.fill();c.restore();}
 flash(c,x,y,(6+14*u)*k*s,cols.main,.8*u);c.globalAlpha=1;if(u>.55)shard(c,x-8*k*s,y,0,20*k*s*out3((u-.55)/.45),7*k*s,1,cols,false);
 if(u>.9){const b=(u-.9)/.1;flash(c,x,y,60*k*s*b,'#ffffff',1-b*.3);c.globalAlpha=1;}}

// 땅에서 터지는 무채색 셀 구름 (6차 X1 · X2 · X3): 바닥 혀 → 아래부터 쌓이며 솟음 → 안쪽부터 갉아먹힘
function groundCloud(c,x,s,v,k=1,cl=null){const y=GY(s);if(v>1.05)return;const o=off(c,x-130*k*s,y-190*k*s-60*s,x+130*k*s,y+50*k*s);
 const P=[];for(let i=0;i<30;i++){const h=hash(i,811),row=h<.38?0:h<.66?1:h<.86?2:3,lift=row*.06,g=clamp((v-lift)/.2);if(g<=0)continue;
  const wid=(1-row*.24)*52*k*s,gx=x+(hash(i,812)-.5)*2*wid*(.4+.6*hash(i,817)),gy=y-(6+row*(26+8*hash(i,813)))*k*s*out3(g)-v*10*s*row,r0=(16+16*hash(i,814)**1.5)*k*s*(1-row*.12);
  const d=clamp((v-.42-row*.08-hash(i,815)*.08)/.32),r=r0*(.4+.6*out3(g))*(1-in2(d)),sq=.8+.35*hash(i,816);if(r<=.5)continue;P.push([gx,gy-d*24*s,r,sq,row]);}
 P.sort((a,b)=>a[4]-b[4]);
 P.forEach(([gx,gy,r,sq])=>{o.fillStyle=(cl?cl[0]:'#b9bfcc');o.beginPath();o.ellipse(gx+r*.12,gy+r*.16,r,r*sq,0,0,TAU);o.fill();});
 P.forEach(([gx,gy,r,sq],i)=>{o.fillStyle=(cl?cl[1]:'#f4f5f8');o.beginPath();o.ellipse(gx-r*.06,gy-r*.08,r*.86,r*sq*.86,0,0,TAU);o.fill();if(i%3===0){o.beginPath();o.ellipse(gx+r*.4,gy-r*.35,r*.45,r*sq*.42,0,0,TAU);o.fill();}});
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;offBlit(c);c.restore();
 const ga=.35*(1-clamp((v-.4)/.5))*out3(clamp(v/.2));const g=c.createRadialGradient(x,y,0,x,y,110*k*s);g.addColorStop(0,`rgba(255,255,255,${ga})`);g.addColorStop(1,'rgba(255,255,255,0)');c.save();c.translate(0,y);c.scale(1,.22);c.translate(0,-y);c.fillStyle=g;c.beginPath();c.arc(x,y,110*k*s,0,TAU);c.fill();c.restore();}
function lump(o,x,y,r,seed){for(let i=0;i<4;i++){const an=i/4*TAU+hash(seed,i)*1.5,d=r*.45;o.beginPath();o.arc(x+Math.cos(an)*d*(i?1:0),y+Math.sin(an)*d*(i?1:0),r*(i?.62:.75)*(.8+.4*hash(seed,i+9)),0,TAU);o.fill();}}

// 방향 있는 얼음 착탄: 착탄점에 뿌리를 둔 결정이 dir 쪽 부채꼴로 솟았다가(hold) 조각나 그쪽으로 흩어짐. 진한 파랑 바늘 · 사각별 · 옅은 냉기도 같은 방향
function iceSplash(c,x,y,s,cols,v,{k=1,dir=Math.PI,spread=1.0,n=7,hold=.22,flashK=1}={}){if(v<0||v>hold+.5)return;
 if(flashK>0&&v<.04)flash(c,x,y,22*k*s*flashK,'#ffffff',1-v/.04);c.globalAlpha=1;
 for(let i=0;i<4;i++){const vv=v-i*.03;if(vv<0)continue;const aa=.16*Math.sin(Math.PI*clamp(vv/.7));if(aa<=0)continue;const px=x+Math.cos(dir)*(20+50*vv)*k*s+(hash(i,71)-.5)*30*k*s,py=y+Math.sin(dir)*(20+50*vv)*k*s+(hash(i,72)-.5)*30*k*s,r=(16+24*vv)*k*s;const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(205,228,248,${aa})`);g.addColorStop(1,'rgba(205,228,248,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();}
 const grow=out3(clamp(v/.07));
 for(let i=0;i<n;i++){const u=n>1?i/(n-1):.5,an=dir+(u-.5)*2*spread+(hash(i,511)-.5)*.18,long=i%2===0,L=(long?58:32)*(.8+.4*hash(i,512))*(1-.35*Math.abs(u-.5)*2)*k*s*grow,w=(long?12:8)*k*s,bb=clamp((v-hold-hash(i,513)*.08)/.3);
  if(bb<=0)shard(c,x,y,an,L,w,1,cols,i===Math.floor(n/2)+1);
  else for(let j=0;j<3;j++){const d=L*(.3+.3*j)+bb*46*k*s,px=x+Math.cos(an)*d,py=y+Math.sin(an)*d+bb*bb*40*s;shard(c,px,py,an+bb*5*(j-1),L*.28,w*.6,1-bb,cols,false);if(j===2)sparkle4(c,px,py,6*s*(1-bb),1-bb);}}
 const m=Math.round(8*k);for(let i=0;i<m;i++){const an=dir+(hash(i,521)-.5)*2*spread*1.1,sp=(150+150*hash(i,522))*k*s,d=(1-Math.exp(-5*v))/5,px=x+Math.cos(an)*sp*d,py=y+Math.sin(an)*sp*d+70*s*v*v,a=1-clamp((v-.12)/.25);if(a<=0)continue;
  c.save();c.translate(px,py);c.rotate(an);c.globalAlpha=a;c.fillStyle=i%4?cols.deep:mixW(cols.deep,.35);const L=(7+7*hash(i,523))*k*s;c.beginPath();c.moveTo(L,0);c.lineTo(-L*.4,-1.1*s);c.lineTo(-L*.4,1.1*s);c.closePath();c.fill();c.restore();}
 for(let i=0;i<5;i++){const vv=v-.03-i*.045;if(vv<0)continue;const d=(26+50*hash(i,531))*k*s;sparkle4(c,x+Math.cos(dir+(hash(i,532)-.5)*2*spread)*d,y+Math.sin(dir+(hash(i,533)-.5)*2*spread)*d,6*s*(1-clamp(vv/.25)),1-clamp(vv/.25));}}

// ===== fx3.js =====
// ===== 레퍼런스 5차: 발톱 · 번개 =====
// 발톱 한 번: 세 갈래가 밑동에서 붙어 한 프레임에 나타남 → 1장 늘어남 → 가는 곡선 조각 + 끝마다 사각별 (C1~C5)
function clawSwipe(c,s,cols,v,{from=[-60,-90],to=[60,40],flip=1,k=1,seed=1}={}){if(v<0||v>.5)return;
 // 베기와 같은 규칙: 필압 붓(눌린 머리 → 굵은 배 → 갈라지는 꼬리), 흰 심지는 빈틈 없이, 먹 받침, 회색으로 식음 → 번개처럼 꺾인 가는 선으로 갈라짐, 끝은 살짝 말림
 const dx=(to[0]-from[0])*s,dy=(to[1]-from[1])*s,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*flip,ny=ux*flip;
 const draw=out3(clamp(v/.05)),eat=in2(clamp((v-.05)/.22)),cool=clamp((v-.06)/.12),Ra=1-in2(clamp((v-.2)/.14));
 [[-1,.82],[0,1],[1,.78]].forEach(([i,len],j)=>{const sx=from[0]*s+nx*i*7*s-ux*Math.abs(i)*8*s,sy=from[1]*s+ny*i*7*s-uy*Math.abs(i)*8*s,ll=L*len*k,spread=i*30*s*k,bend=20*s*k;
  const pt=u=>{const cu=Math.sin(Math.PI*u)*bend+(u>.8?-Math.pow((u-.8)/.2,2)*bend*.45:0);return [sx+ux*ll*u+nx*(spread*u+cu),sy+uy*ll*u+ny*(spread*u+cu)];};
  const P=[];for(let q=0;q<=30;q++){const u=eat+(draw-eat)*q/30;P.push(pt(u));}if(draw-eat<.04)return;
  const W=(i===0?22:16)*k*s*(1-.5*cool);
  if(Ra>0){calli(c,P.map(([x,y])=>[x-nx*3*s,y-ny*3*s]),{w:W*1.1,alpha:.55*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.7,split:.4,bristles:5,seed:seed*10+j});
   if(cool<1)calli(c,P,{w:W,alpha:Ra*(1-cool),cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.7,split:.4,bristles:5,seed:seed*10+j,core:.72,glow:1.8,solid:true});
   if(cool>0)calli(c,P,{w:W,alpha:Ra*cool*.8,cols:{main:'#a9a7b4',deep:'#5c5a66',core:'#d6d4de'},peak:.7,split:.4,bristles:5,seed:seed*10+j,core:.35,glow:1});}
  // 번개처럼 꺾인 가는 선으로 갈라짐
  const cv=(v-.2)/.2;if(cv>0&&cv<1){c.save();c.globalCompositeOperation='lighter';for(let pass=0;pass<2;pass++){c.strokeStyle=pass?rgba('#ffffff',(1-cv)*.9):rgba(mixW(cols.main,.3),(1-cv)*.6);c.lineWidth=(pass?1:2.2)*s;c.beginPath();let on=false;
   for(let q=0;q<=16;q++){const u=Math.max(eat,.1)+(1-Math.max(eat,.1))*q/16,[x,y]=pt(u),o=(hash(q,Math.floor(v*30)+j)-.5)*6*s;if(hash(q,9+j)<.2+.5*cv){on=false;continue;}on?c.lineTo(x+nx*o,y+ny*o):c.moveTo(x+nx*o,y+ny*o);on=true;}c.stroke();}c.restore();}});}
// 할퀸 자국: 어두운 홈 + 원소색 테두리가 오래 남음 (C7)
function clawScar(c,s,cols,v,{from=[-60,-90],to=[60,40],flip=1,k=1}={}){if(v<.03||v>1.4)return;const a=v<.1?(v-.03)/.07:1-in2(clamp((v-.4)/1));
 const dx=(to[0]-from[0])*s,dy=(to[1]-from[1])*s,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*flip,ny=ux*flip;
 [-1,0,1].forEach(i=>{const x0=from[0]*s+ux*L*.3+nx*i*12*s,y0=from[1]*s+uy*L*.3+ny*i*12*s,x1=x0+ux*L*(i?.35:.45),y1=y0+uy*L*(i?.35:.45);
  calli(c,[[x0,y0],[(x0+x1)/2+nx*6*s,(y0+y1)/2+ny*6*s],[x1,y1]],{w:7*s,alpha:.85*a,ink:true,inkCol:dark(cols.deep,.25),peak:.5,split:0,bristles:3,seed:i+5});
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.8*a);c.lineWidth=1.3*s;c.beginPath();c.moveTo(x0-nx*3*s,y0-ny*3*s);c.quadraticCurveTo((x0+x1)/2+nx*3*s,(y0+y1)/2+ny*3*s,x1-nx*3*s,y1-ny*3*s);c.stroke();c.restore();});}
// 사이노 「검은 발톱」: 아누비스의 세 갈래 발톱 — 아무것도 없다가 한 번에(C8) 할퀴고, 반대 방향으로 한 번 더 교차(C6)
function cClaw(c,t,s,cols){const H1=.14,H2=.34,A={from:[-62,-92],to:[58,34],flip:1},B={from:[62,-88],to:[-56,36],flip:-1,seed:2};
 const v1=stopT(t,H1,.08),v2=stopT(t,H2,.14);
 clawScar(c,s,cols,v1,A);clawScar(c,s,cols,v2,B);
 clawSwipe(c,s,cols,v1,A);clawSwipe(c,s,cols,v2,{...B,k:1.08});
 if(v1>=0&&v1<.05)flash(c,0,-26*s,30*s,cols.main,1-v1/.05);if(v2>=0&&v2<.06)flash(c,0,-26*s,40*s,cols.main,1-v2/.06);c.globalAlpha=1;
 if(v2>=0)zapCrawl(c,0,-20*s,s,cols,v2-.05,{n:3,R:40});
 return {sq:(v1>=0&&v1<.06)||(v2>=0&&v2<.08)?.05:0,shake:v2>=0?[Math.exp(-10*v2)*Math.sin(v2*80)*4*s,0]:0};}

// 번개 리본: 꺾이는 마디에서 굵고 마디 사이 가늘며 끝은 갈고리, 흰 심 + 보라 테 + 남색 빛무리 (E1 · E2)
function boltPts(x0,y0,x1,y1,seed,n=9,amp=26){const P=[],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;for(let i=0;i<=n;i++){const u=i/n,j=(i===0||i===n)?0:(hash(i,seed)-.5)*2*amp*(1-.4*u);P.push([x0+dx*u+nx*j,y0+dy*u+ny*j,i]);}
 const e=P[n],p=P[n-1];P.push([e[0]+(e[0]-p[0])*.18+nx*amp*.5,e[1]+(e[1]-p[1])*.1-amp*.2,n+1]);return P;}
function ribbonPoly(c,P,w,seed){const L=[],R=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;const ww=w*(i===0?.3:i>=P.length-1?.15:(.45+.9*hash(i,seed+7)))*.5;L.push([P[i][0]-dy/d*ww,P[i][1]+dx/d*ww]);R.push([P[i][0]+dy/d*ww,P[i][1]-dx/d*ww]);}
 c.beginPath();L.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));for(let i=R.length-1;i>=0;i--)c.lineTo(...R[i]);c.closePath();}
function bolt(c,x0,y0,x1,y1,s,cols,{w=10,seed=1,a=1,dash=0}={}){if(a<=0)return;const P=boltPts(x0,y0,x1,y1,seed,9,26*s);
 const parts=[];if(dash>0){for(let i=0;i<P.length-1;i++)if(hash(i,seed+3)>dash)parts.push([P[i],P[i+1]]);}else parts.push(P);
 c.save();c.globalCompositeOperation='lighter';
 parts.forEach(Q=>{c.shadowColor=rgba('#3a2bd6',.9*a);c.shadowBlur=Math.min(18*s,24);c.fillStyle=rgba(cols.main,.95*a);ribbonPoly(c,Q,w*s*1.5,seed);c.fill();c.shadowBlur=0;c.fillStyle=`rgba(255,255,255,${a})`;ribbonPoly(c,Q,w*s*.7,seed);c.fill();});
 c.restore();}
// 잔류 전기: 땅 · 몸에 꿈틀거리는 작은 지그재그, 모양이 계속 바뀌며 점선으로 끊겨 사라짐 (E9)
function zapCrawl(c,x,y,s,cols,v,{n=4,R=50,life=.7}={}){if(v<0||v>life)return;const a=1-clamp(v/life),fr=Math.floor(v*24);
 for(let i=0;i<n;i++){if(hash(i,fr)<.25)continue;const cx=x+(hash(i,90)-.5)*2*R*s,cy=y+(hash(i,91)-.5)*R*s,len=(12+12*hash(i,92))*s,an=hash(i,fr+5)*TAU;
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(i%2?'#ffffff':mixW(cols.main,.4),a);c.lineWidth=1.4*s;c.shadowColor=rgba(cols.main,a);c.shadowBlur=Math.min(6*s,10);c.beginPath();
  for(let q=0;q<=5;q++){const px=cx+Math.cos(an)*len*q/5+(hash(q,fr+i)-.5)*7*s,py=cy+Math.sin(an)*len*q/5+(hash(q+9,fr+i)-.5)*7*s;q?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();c.restore();}}
// 땅에 닿는 점: 얇은 가로 빛 선 + 반대 온도(청록) 땅 원판 (E5) · 흰 가시 왕관 (E6)
function boltGround(c,x,s,cols,v,k=1){if(v<0)return;const y=FLOOR(s),a=1-clamp(v/.5);
 if(a>0){const g=c.createRadialGradient(x,y,0,x,y,70*k*s);g.addColorStop(0,`rgba(140,255,240,${.7*a})`);g.addColorStop(.5,`rgba(80,200,230,${.3*a})`);g.addColorStop(1,'rgba(80,200,230,0)');c.save();c.translate(0,y);c.scale(1,.25);c.translate(0,-y);c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(x,y,70*k*s,0,TAU);c.fill();c.restore();
  c.save();c.globalCompositeOperation='lighter';const gl=c.createLinearGradient(x-90*k*s,0,x+90*k*s,0);gl.addColorStop(0,'rgba(255,255,255,0)');gl.addColorStop(.5,`rgba(255,255,255,${a})`);gl.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gl;c.fillRect(x-90*k*s,y-1.2*s,180*k*s,2.4*s);c.restore();}
 if(v<.22){const g=out3(clamp(v/.04)),b=clamp((v-.08)/.14);[[-2.6,46],[-2.1,30],[-1.75,38],[-1.35,34],[-1.0,30],[-.55,44]].forEach(([an,L],i)=>{const LL=L*k*s*g,d=b*30*k*s;const bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d;
  brushStroke(c,[[bx,by-2*s],[bx+Math.cos(an)*LL,by+Math.sin(an)*LL]],{w:(9-5*b)*k*s,alpha:1-b,cols:{core:'#fff',main:'#ffffff',deep:cols.main},head:'soft',tail:'sharp',belly:.25,glow:1.5,pow:.6});});}}
// 사이노 필살기 낙뢰 (시안): 하늘 예고 → 쉼 → 낙뢰 세 번(각도 · 굵기 변화, 1~2프레임씩 깜빡이며 매번 다른 모양) → 점선 소멸 · 잔류 전기. 화면 전체 번쩍임 없음 (E3~E11)
function cBolt(c,t,s,cols){const top0=-150*s,top=TOP(c,top0);let sq=0,sh=0;
 // 예고 (E4)
 if(t>.04&&t<.2){const fr=Math.floor(t*25);if(fr%3!==2){const P=boltPts(-30*s,top0,10*s,top0+30*s,fr+40,5,14*s);brushStroke(c,P.map(([x,y])=>[x,y]),{w:3.5*s,alpha:.95,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'sharp',belly:.4,glow:1.5});}}
 // [시각, 위 x, 아래 x, 굵기, 지속, 크기] — 첫 낙뢰는 크고 묵직하게(히트스톱), 후속은 짧고 가늘고 빠르게
 const STR=[[.3,-36,-4,20,.3,1.5],[.6,58,14,7,.12,.75],[.69,-64,-16,6,.12,.7]];
 STR.forEach(([t0,x0,x1,w,life,k],n)=>{let v=t-t0;if(v<0)return;if(n===0)v=stopT(t,t0,.14);const fr=Math.floor(v*30);
  const hold=life*.55,on=v<hold?(n===0?fr%4!==3:true):false;
  if(on||(v>=hold&&v<life))bolt(c,x0*s,top-10*s,x1*s,FLOOR(s),s,cols,{w,seed:n*20+Math.floor(fr/(n?1:3)),a:v<hold?1:1-clamp((v-hold)/(life-hold)),dash:v<hold?0:.3+.6*clamp((v-hold)/(life-hold))});
  // 첫 낙뢰만: 곁가지 번개 둘
  if(n===0&&v<hold&&fr%4<2){bolt(c,(x0+6)*s,top+40*s,(x1-56)*s,-10*s,s,cols,{w:5,seed:70+fr,a:.9});bolt(c,(x0+20)*s,top+70*s,(x1+62)*s,10*s,s,cols,{w:4,seed:80+fr,a:.8});}
  boltGround(c,x1*s,s,cols,v,k);sparkLines(c,x1*s,FLOOR(s)-4*s,s,cols,v,{n:n?7:14,R:n?70:130,life:n?.2:.4,seed:300+n*17});
  sparkLines(c,(x0+x1)/2*s,-50*s,s,cols,v,{n:n?4:8,R:n?50:90,life:n?.14:.28,seed:340+n*17,around:true});
  if(v<.1)sq=Math.max(sq,n?.03:.1);sh+=Math.exp(-(n?16:9)*v)*Math.sin(v*90)*(n?2.5:8)*s;
  zapCrawl(c,x1*s,GY(s)-10*s,s,cols,v-.08,{n:n?2:4,R:n?24:40,life:n?.35:.7});});
 zapCrawl(c,0,-20*s,s,cols,t-.36,{n:4,R:30,life:.9});
 return {sq,shake:[sh*.4,sh]};}
// 스파크: 가늘고 필압 있는 짧은 선(가운데 굵고 양끝 뾰족, 한 번 꺾임)이 타격점에서 바깥으로 튐
function sparkLines(c,x,y,s,cols,v,{n=10,R=100,life=.3,seed=300,around=false}={}){if(v<0||v>life)return;const u=v/life,a=1-in2(u);
 for(let i=0;i<n;i++){const an=around?hash(i,seed)*TAU:-Math.PI*(.04+.92*hash(i,seed)),d0=R*s*(.15+.5*hash(i,seed+1))*out3(clamp(u*2.2)),L=(14+26*hash(i,seed+2))*s*(1-.5*u),kink=(hash(i,seed+3)-.5)*.9;
  const x0=x+Math.cos(an)*d0,y0=y+Math.sin(an)*d0*(around?1:.75),xm=x0+Math.cos(an)*L*.5,ym=y0+Math.sin(an)*L*.5,x1=xm+Math.cos(an+kink)*L*.5,y1=ym+Math.sin(an+kink)*L*.5;
  brushStroke(c,[[x0,y0],[xm,ym],[x1,y1]],{w:(1.6+2.2*hash(i,seed+4))*s,alpha:a,cols:{core:'#ffffff',main:i%3?'#ffffff':mixW(cols.main,.4),deep:cols.main},head:'sharp',tail:'sharp',belly:.4,core:.8,glow:1.4});}}

// ===== fx4.js =====
// ===== 7차: 찌르기 (림버스 오티스 · 싱클레어 · 그레고르 · 뫼르소) =====
// 속도선 다발: 공격자 뒤에서 과녁까지 나란한 가는 쐐기 여럿, 순간 뻗었다가 꼬리부터 앞으로 먹힘 (오티스 · 뫼르소)
function speedLines(c,x0,x1,y,s,cols,v,{n=9,spread=26,life=.22,w=3,seed=900,white=true,point=0}={}){if(v<0||v>life)return;const grow=out3(clamp(v/.04)),eat=in2(clamp((v-.05)/(life-.05)));
 for(let i=0;i<n;i++){const off=(hash(i,seed)-.5)*2*spread*s,len=.45+.55*hash(i,seed+1),back=point?Math.abs(off)/(spread*s)*point*s:0,xs=lerp(x1-(x1-x0)*len,x1-back,eat),xe=point?lerp(xs,x1-back,grow):lerp(xs,x1+(10+30*hash(i,seed+2))*s,grow);if(xe-xs<4*s)continue;
  brushStroke(c,[[xs,y+off],[xe,y+off*(point?.35:.92)]],{w:(w*(.5+hash(i,seed+3)))*s,alpha:1-eat*.6,cols:{core:'#ffffff',main:white&&i%3?'#ffffff':mixW(cols.main,.4),deep:cols.main},head:'sharp',tail:'sharp',belly:.85,glow:1.2,pow:.9});}}
// 소닉 고리: 창대를 감싸는 세로 타원, 들쭉날쭉한 흰 짧은 획으로 — 앞으로 밀리며 퍼지고 사라짐 (오티스)
function boomRing(c,x,y,s,cols,v,{ry=30,rx=9,life=.2,drift=40,seed=910}={}){if(v<0||v>life)return;const u=v/life,a=1-in2(u),R=ry*s*(.7+.6*out3(u)),X=x+drift*s*out3(u);
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const th=i/14*TAU+hash(i,seed)*.3,th2=th+.28+.15*hash(i,seed+1);const p1=[X+Math.cos(th)*rx*s*(1+u),y+Math.sin(th)*R],p2=[X+Math.cos(th2)*rx*s*(1+u)*1.15,y+Math.sin(th2)*R*1.08];
  c.strokeStyle=rgba(i%4?'#ffffff':cols.main,a);c.lineWidth=(2.6-1.6*u)*s*(.6+.8*hash(i,seed+2));c.lineCap='round';c.beginPath();c.moveTo(...p1);c.lineTo(...p2);c.stroke();}c.restore();}
// 끝 반짝: 가로로 긴 사각별 (뫼르소 · 오티스)
function tipGlint(c,x,y,s,v,{k=1,life=.14,glow=true}={}){if(v<0||v>life)return;const a=1-v/life,L=60*k*s*(1-.4*v/life);c.save();c.globalCompositeOperation='lighter';
 const g=c.createLinearGradient(x-L,0,x+L,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-L,y-1.4*s,L*2,2.8*s);c.restore();sparkle4(c,x,y,18*k*s*a,a);if(glow){flash(c,x,y,22*k*s,'#ffffff',.7*a);c.globalAlpha=1;}}
// 관통 바늘: 과녁 너머로 길게 이어지는 가는 선, 끝에 빛점 (뫼르소 11f · 오티스 14f)
function pierceNeedle(c,x0,y,s,cols,v,{len=160,life=.3}={}){if(v<0||v>life)return;const g=out3(clamp(v/.05)),a=1-in2(clamp((v-.08)/(life-.08))),x1=x0+len*s*g;
 c.save();c.globalCompositeOperation='lighter';const gr=c.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,rgba(cols.main,.2*a));gr.addColorStop(1,`rgba(255,255,255,${a})`);c.strokeStyle=gr;c.lineWidth=1.4*s;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();c.restore();
 flash(c,x1,y,8*s,'#ffffff',a);c.globalAlpha=1;}
// 나선 리본: 찌르는 축을 휘감는 띠 2~3줄, 앞쪽은 굵고 뒤쪽은 가늘고 어둡게 (그레고르 「틈새 찌르기」)
function helixRibbons(c,x0,x1,y,s,cols,v,{n=3,R=18,turns=2.2,life=.4,seed=920,shards=false}={}){if(v<0||v>life)return;const head=out3(clamp(v/.08)),eat=in2(clamp((v-.08)/(life-.08))),a=1-eat*.5;
 for(let r=0;r<n;r++){const ph=r/n*TAU+hash(r,seed)*.5,N=40;let prev=null;
  for(let i=0;i<=N;i++){const u=i/N;if(u<eat||u>head)continue;const xx=lerp(x0,x1,u),ang=u*turns*TAU+ph-v*18,rr=R*s*(.6+.6*u),yy=y+Math.sin(ang)*rr,front=Math.cos(ang)>0;
   if(prev){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(front?'#ffffff':cols.main,a*(front?.9:.35));c.lineWidth=(front?2.6:1.2)*s*(.4+.6*u);c.lineCap='round';c.beginPath();c.moveTo(...prev);c.lineTo(xx,yy);c.stroke();c.restore();
    if(shards&&front&&i%7===3)shard(c,xx,yy,Math.sin(ang)>0?Math.PI/2:-Math.PI/2,7*s*(.6+.6*u),3*s,a,cols,false);}
   prev=[xx,yy];}}}
// 세로 얼음 고리: 과녁에 닿는 자리에 축과 수직인 고리, 바깥으로 각진 조각이 돋음 (그레고르의 수직 고리 + 얼음)
function iceCollar(c,x,y,s,cols,v,{ry=28,life=.45}={}){if(v<0||v>life)return;const u=v/life,g=out3(clamp(v/.06)),a=1-in2(clamp((v-.15)/(life-.15)));
 c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',a);c.lineWidth=2*s;c.beginPath();c.ellipse(x,y,7*s,ry*s*g,0,0,TAU);c.stroke();c.restore();
 for(let i=0;i<10;i++){const th=i/10*TAU,px=x+Math.cos(th)*7*s*g,py=y+Math.sin(th)*ry*s*g;shard(c,px,py,Math.atan2(Math.sin(th)*ry,Math.cos(th)*7*.4),(8+6*hash(i,931))*s*g,3.4*s,a,cols,i===2);}}

// 로엔 「서릿발 관통」: 근접 찌르기 — 속도선 다발 + 축을 휘감는 얼음 나선 + 닿는 자리의 세로 얼음 고리 + 과녁 너머 관통 바늘. 바닥 흔적 없음
function lPierce(c,t,s,cols){const HIT=.14,te=stopT(t,HIT,.27),Y=-26*s,X0=-170*s,TIP=26*s;
 if(te<0){const u=clamp((t-.03)/.11);if(u<=0)return {};helixRibbons(c,X0,lerp(X0,TIP,u),Y,s,cols,.06*u,{n:2,R:10,turns:1.4,life:1});return {};}
 speedLines(c,X0,TIP,Y,s,cols,te,{n:5,spread:22,life:.22,w:2.6});
 helixRibbons(c,X0+20*s,TIP+10*s,Y,s,cols,te+.08,{n:3,R:20,turns:2.4,life:.5,shards:true});
 const Ra=1-in2(clamp((te-.08)/.16));if(Ra>0){brushStroke(c,[[X0+30*s,Y+1*s],[TIP+14*s,Y]],{w:15*s,alpha:Ra,cols:{core:'#ffffff',main:mixW(cols.main,.35),deep:cols.main},head:'sharp',tail:'sharp',belly:.82,core:.62,glow:1.6,pow:.8});iceBolt(c,TIP+6*s,Y,0,26*s,s,cols,Ra);}
 boomRing(c,-70*s,Y,s,cols,te,{ry:22,drift:50});boomRing(c,-120*s,Y,s,cols,te-.03,{ry:16,drift:40,seed:913});
 iceCollar(c,6*s,Y,s,cols,te,{ry:30});tipGlint(c,TIP+14*s,Y,s,te,{k:.9});pierceNeedle(c,TIP+20*s,Y,s,cols,te,{len:170});
 iceHit(c,10*s,Y,s,cols,te,.8,1.4);
 return {push:te<.04?8*s*te/.04:8*s*(1-clamp((te-.04)/.3)),sq:te<.06?.04:0};}

// 로엔 「정확한 일격」: 뫼르소식 — 가는 속도선 다발 + 바늘 찌르기 + 끝 반짝 + 관통 바늘
function lStab2(c,t,s,cols){const HIT=.1,te=stopT(t,HIT,.08),Y=-28*s;
 if(te<0){const u=clamp((t-.02)/.08);if(u<=0)return {};speedLines(c,-170*s,lerp(-140,0,u)*s,Y,s,cols,.02,{n:4,spread:8,life:1,w:2,point:60});return {};}
 // 실루엣: 뒤는 넓고 앞은 한 점으로 모이는 긴 바늘 — 속도선이 창끝으로 수렴, 주 획은 배가 뒤쪽에 있고 앞으로 길게 빠짐, 끝에 둥근 빛 없음
 const tip=lerp(46,64,clamp(te/.04))*s;
 speedLines(c,-165*s,tip-6*s,Y,s,cols,te,{n:10,spread:15,life:.2,w:2,seed:940,point:150});
 const Ra=1-in2(clamp((te-.05)/.12));
 if(Ra>0){brushStroke(c,[[-155*s,Y+1*s],[tip,Y]],{w:12*s,alpha:Ra,cols:{core:'#ffffff',main:mixW(cols.main,.35),deep:cols.main},head:'sharp',tail:'sharp',belly:.3,core:.66,glow:1.5,pow:1.25});
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',Ra);c.beginPath();c.moveTo(tip+26*s,Y);c.lineTo(tip-30*s,Y-2.2*s);c.lineTo(tip-30*s,Y+2.2*s);c.closePath();c.fill();c.restore();}
 boomRing(c,-80*s,Y,s,cols,te,{ry:13,rx:5,drift:36});tipGlint(c,tip+10*s,Y,s,te,{k:.7,glow:false});pierceNeedle(c,tip+20*s,Y,s,cols,te,{len:130,life:.26});
 iceSplash(c,20*s,Y,s,cols,te,{k:.45,n:3,dir:0,spread:.45,hold:.1,flashK:0});return {};}
// 사이노 「창 찌르기」: 싱클레어식 — 굵은 혀 모양 획이 부채처럼 겹쳐 뻗음(날 없음 → 끝이 둥글게 뭉개짐), 뒤에 어두운 조각 다발, 넓은 소닉 고리, 밀어냄. 관통 바늘 없음
function cThrust2(c,t,s,cols){const HIT=.14,te=stopT(t,HIT,.1),Y=-26*s,X0=-160*s,TIP=-10*s;
 if(te<0){const u=clamp((t-.04)/.1);if(u<=0)return {};calli(c,[[X0-30*s,Y],[lerp(X0,TIP,out3(u)),Y]],{w:16*s*u,alpha:.5,cols:{main:cols.main,deep:cols.deep,core:mixW(cols.main,.5)},peak:.85,split:.3,bristles:4,seed:3,core:.3,glow:1});return {};}
 const Ra=1-in2(clamp((te-.08)/.16));
 // 어두운 조각 다발(창의 움직임 잔상)
 if(Ra>0)for(let i=0;i<7;i++){const off=(hash(i,950)-.5)*36*s,x1=lerp(-140,-40,hash(i,951))*s;c.save();c.globalAlpha=.7*Ra;c.fillStyle=dark(cols.deep,.35);c.beginPath();c.moveTo(X0-20*s,Y+off*.4);c.lineTo(x1,Y+off-3*s);c.lineTo(x1+18*s,Y+off);c.lineTo(x1,Y+off+3*s);c.closePath();c.fill();c.restore();}
 // 혀 모양 굵은 획 셋이 살짝 벌어지며 겹침
 if(Ra>0)[[-.05,.8,30],[0,1,40],[.06,.75,28]].forEach(([an,len,w],i)=>{const L=(TIP-X0+30*s)*len,ex=X0+Math.cos(an)*L,ey=Y+Math.sin(an)*L;calli(c,[[X0,Y],[(X0+ex)/2,(Y+ey)/2],[ex,ey]],{w:w*s,alpha:Ra*(i===1?1:.8),cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.92,split:.25,bristles:6,seed:4+i,core:i===1?.7:.45,glow:1.4,solid:i===1});});
 if(Ra>0){c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',Ra);c.beginPath();c.ellipse(TIP-2*s,Y,11*s,15*s,0,-Math.PI/2,Math.PI/2);c.fill();c.restore();}
 boomRing(c,-50*s,Y,s,cols,te,{ry:34,rx:11,drift:44,life:.24});boomRing(c,4*s,Y,s,cols,te+.02,{ry:40,rx:12,drift:30,life:.24,seed:915});
 speedLines(c,X0,TIP,Y,s,cols,te,{n:6,spread:30,life:.18,w:3.5,white:false,seed:955});
 if(te<.05)flash(c,TIP,Y,40*s,'#ffffff',1-te/.05);c.globalAlpha=1;
 zapCrawl(c,10*s,Y,s,cols,te-.04,{n:3,R:26,life:.5});
 const push=te<.05?26*out3(te/.05):26*(1-out3(clamp((te-.05)/.35)));return {push:push*s,shake:[Math.exp(-10*te)*Math.sin(te*80)*5*s,0]};}

// ===== 얼음 · 감우 =====
// 화살 모양: 가는 대 + 깃 + 결정 촉
function iceArrowBody(c,x,y,s,cols,{L=40,k=1,a=1}={}){c.save();c.translate(x,y);c.globalAlpha=a;
 c.globalCompositeOperation='lighter';c.strokeStyle=rgba(mixW(cols.main,.5),.9);c.lineWidth=1.8*k*s;c.beginPath();c.moveTo(-L*k*s,0);c.lineTo(0,0);c.stroke();
 [[-1],[1]].forEach(([d])=>{c.fillStyle=rgba(cols.main,.75);c.beginPath();c.moveTo(-L*k*s+2*s,0);c.lineTo(-L*k*s-6*k*s,d*6*k*s);c.lineTo(-L*k*s+10*k*s,d*1.2*s);c.closePath();c.fill();});
 c.restore();iceBolt(c,x+4*k*s,y,0,15*k*s,s,cols,a);}
// 감우 「서리꽃 개화」: 바닥에 응축(빛 고리로 모여듦) → 과녁 가운데서 사방으로 뻗는 결정 꽃(긴 · 짧은 조각 번갈아) → 조각나며 반짝 · 안개
function gBloom2(c,t,s,cols){const HIT=.3,te=stopT(t,HIT,.27),C=[0,-26*s],y=GY(s);
 if(te<0){const u=clamp((t-.02)/(HIT-.02));
  // 바닥 응축: 납작한 원판이 좁아지며 밝아지고, 가루가 안쪽으로 빨려 듦
  const R=(90-60*out3(u))*s;c.save();c.translate(0,y);c.scale(1,.24);c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,rgba('#ffffff',.6*u));g.addColorStop(.6,rgba(cols.main,.35*u));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();
  c.strokeStyle=rgba('#ffffff',.8*u);c.lineWidth=2*s/.24*.3;c.beginPath();c.arc(0,0,R*.9,0,TAU);c.stroke();c.restore();
  for(let i=0;i<18;i++){const an=hash(i,960)*TAU,r=(110*(1-u)*(.5+.5*hash(i,961))+8)*s;sparkle4(c,Math.cos(an)*r,y+Math.sin(an)*r*.24-u*30*s*hash(i,962),2.5*s,u);}
  if(u>.6){const k=(u-.6)/.4;c.save();c.globalCompositeOperation='lighter';const g2=c.createLinearGradient(0,y,0,C[1]);g2.addColorStop(0,rgba('#ffffff',.6*k));g2.addColorStop(1,rgba(cols.main,0));c.fillStyle=g2;c.fillRect(-3*s,C[1],6*s,y-C[1]);c.restore();}
  return {};}
 if(te<.04)flash(c,0,y-6*s,40*s,'#ffffff',1-te/.04);c.globalAlpha=1;
 const grow=out3(clamp(te/.05)),brk=clamp((te-.66)/.22),a=1-in2(brk);
 // 바닥 서리 원판 + 밑동 얼음 덩이
 frostDecal(c,0,s,cols,te,1.5);
 // 결정 꽃: 바닥 한 점에서 위쪽 반원으로 뻗음 — 가운데가 가장 길고 양옆으로 낮아짐, 긴 · 짧은 번갈아, 뒤(짧은 것)부터 그림
 const N=13,idx=[...Array(N).keys()].sort((p,q)=>(p%2===0)-(q%2===0));
 idx.forEach(i=>{const u=i/(N-1),an=-Math.PI+u*Math.PI+(hash(i,963)-.5)*.12,long=i%2===0,up=Math.sin(u*Math.PI),L=(long?64+50*up:34+22*up)*(.85+.3*hash(i,964))*s*grow,w=(long?16:11)*s,rx=(u-.5)*46*s;const bb=clamp((te-.64-(long?0:.05)-hash(i,965)*.06)/.15);
  // 사라짐(참고 GIF): 날아가지 않고 제자리에서 낮아지며 가라앉음. 긴 결정이 먼저, 끝이 살짝 기울며 줄어듦
  const sink=in2(bb);if(sink<1)shard(c,rx,y,an+(u-.5)*.25*sink,L*(1-.82*sink),w*(1-.3*sink),1-.5*sink*sink,cols,(i===4||i===9)&&bb<=0);});
 // 바닥에 남는 낮은 얼음 부스러기: 결정이 가라앉을 때 드러났다가 천천히 사라짐
 {const rv=clamp((te-.68)/.12),ra=rv*(1-in2(clamp((te-.88)/.3)));if(ra>0)for(let i=0;i<9;i++){const bx=(hash(i,981)-.5)*90*s,an=-Math.PI/2+(hash(i,982)-.5)*2.2;shard(c,bx,y,an,(8+10*hash(i,983))*s,(4+3*hash(i,984))*s,ra,cols,false);}}
 // 냉기가 부풀고, 부드러운 빛점이 천천히 위로 떠오름
 {const mv=te-.6;if(mv>0){for(let i=0;i<6;i++){const vv=mv-i*.04;if(vv<0)continue;const aa=.26*Math.sin(Math.PI*clamp(vv/.9)),px=(hash(i,985)-.5)*120*s,py=y-(14+50*hash(i,986))*s-vv*22*s,r=(26+34*vv)*s;if(aa<=0)continue;const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(205,228,248,${aa})`);g.addColorStop(1,'rgba(205,228,248,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();}
  for(let i=0;i<16;i++){const vv=mv-hash(i,987)*.35;if(vv<0)continue;const lf=.6+.5*hash(i,988),aa=Math.sin(Math.PI*clamp(vv/lf));if(aa<=0)continue;const px=(hash(i,989)-.5)*150*s+Math.sin(vv*3+i)*5*s,py=y-(10+70*hash(i,990))*s-vv*(40+40*hash(i,991))*s,r=(1.2+1.8*hash(i,992))*s;
   c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(px,py,0,px,py,r*2.6);g.addColorStop(0,`rgba(255,255,255,${aa})`);g.addColorStop(.45,rgba(mixW(cols.main,.6),.45*aa));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(px,py,r*2.6,0,TAU);c.fill();c.restore();}}}
 if(a>0){for(let i=0;i<6;i++){const bx=(i-2.5)*13*s+(hash(i,970)-.5)*6*s,br=(7+5*hash(i,971))*s*grow;c.save();c.globalAlpha=a;c.fillStyle=rgba(mixW(cols.main,.5),.8);c.beginPath();c.ellipse(bx,y-br*.5,br,br*.7,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(bx-br*.1,y-br*.75,br*.7,br*.35,0,0,TAU);c.fill();c.restore();}
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,y-8*s,0,0,y-8*s,26*s);g.addColorStop(0,`rgba(255,255,255,${.7*a})`);g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(0,y-8*s,26*s,0,TAU);c.fill();c.restore();}
 coldMist(c,0,y-8*s,s,te-.05,5,110,1.3);
 return {sq:te<.1?.05:0};}

// ===== fx5.js =====
// ===== 필살기 시안: 로엔 · 일루가 · 감우 (결정타 연출은 이 뒤에 이어짐) =====
// 바닥에서 솟는 결정 왕관 (서리꽃 개화와 같은 문법, 크기 · 개수 · 유지 시간 조절)
function bloomCrown(c,x,s,cols,te,{k=1,N=13,hold=.64,seed=0}={}){if(te<0)return;const y=GY(s),grow=out3(clamp(te/.05)),a=1-in2(clamp((te-hold-.02)/.22));
 frostDecal(c,x,s,cols,te,1.5*k);
 const idx=[...Array(N).keys()].sort((p,q)=>(p%2===0)-(q%2===0));
 idx.forEach(i=>{const u=i/(N-1),an=-Math.PI+u*Math.PI+(hash(i,963+seed)-.5)*.12,long=i%2===0,up=Math.sin(u*Math.PI),L=(long?64+50*up:34+22*up)*(.85+.3*hash(i,964+seed))*k*s*grow,w=(long?16:11)*k*s,rx=x+(u-.5)*46*k*s,bb=clamp((te-hold-(long?0:.05)-hash(i,965+seed)*.06)/.15),sink=in2(bb);
  if(sink<1)shard(c,rx,y,an+(u-.5)*.25*sink,L*(1-.82*sink),w*(1-.3*sink),1-.5*sink*sink,cols,(i===4||i===9)&&bb<=0);});
 if(a>0){for(let i=0;i<6;i++){const bx=x+((i-2.5)*13+(hash(i,970)-.5)*6)*k*s,br=(7+5*hash(i,971))*k*s*grow;c.save();c.globalAlpha=a;c.fillStyle=rgba(mixW(cols.main,.5),.8);c.beginPath();c.ellipse(bx,y-br*.5,br,br*.7,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(bx-br*.1,y-br*.75,br*.7,br*.35,0,0,TAU);c.fill();c.restore();}
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y-8*s,0,x,y-8*s,26*k*s);g.addColorStop(0,`rgba(255,255,255,${.7*a})`);g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(x,y-8*s,26*k*s,0,TAU);c.fill();c.restore();}
 riseDots(c,x,y,s,cols,te-hold+.04,{n:Math.round(12*k),R:75*k,seed:987+seed});}
// 냉기 + 천천히 떠오르는 부드러운 빛점
function riseDots(c,x,y,s,cols,mv,{n=14,R=75,seed=987,mist=true}={}){if(mv<=0)return;
 if(mist)for(let i=0;i<5;i++){const vv=mv-i*.04;if(vv<0)continue;const aa=.24*Math.sin(Math.PI*clamp(vv/.9)),px=x+(hash(i,seed+1)-.5)*R*1.6*s,py=y-(14+50*hash(i,seed+2))*s-vv*22*s,r=(26+34*vv)*s;if(aa<=0)continue;const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(205,228,248,${aa})`);g.addColorStop(1,'rgba(205,228,248,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();}
 for(let i=0;i<n;i++){const vv=mv-hash(i,seed+3)*.35;if(vv<0)continue;const lf=.6+.5*hash(i,seed+4),aa=Math.sin(Math.PI*clamp(vv/lf));if(aa<=0)continue;const px=x+(hash(i,seed+5)-.5)*R*2*s+Math.sin(vv*3+i)*5*s,py=y-(10+70*hash(i,seed+6))*s-vv*(40+40*hash(i,seed+7))*s,r=(1.2+1.8*hash(i,seed+8))*s*2.6;
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(255,255,255,${aa})`);g.addColorStop(.45,rgba(mixW(cols.main,.6),.45*aa));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();c.restore();}}
function snowMark(c,x,y,r,a,rot){if(a<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=Math.max(.8,r*.12);c.lineCap='round';for(let i=0;i<6;i++){const an=i/6*TAU,ex=Math.cos(an)*r,ey=Math.sin(an)*r;c.beginPath();c.moveTo(0,0);c.lineTo(ex,ey);const bx=Math.cos(an)*r*.6,by=Math.sin(an)*r*.6;c.moveTo(bx,by);c.lineTo(bx+Math.cos(an+.9)*r*.3,by+Math.sin(an+.9)*r*.3);c.moveTo(bx,by);c.lineTo(bx+Math.cos(an-.9)*r*.3,by+Math.sin(an-.9)*r*.3);c.stroke();}c.restore();}

// 로엔 필살기 (방향 유지): ① 결정 여덟이 바깥에서 날아와 과녁 둘레에 꽂힘 → ② 얼음을 휘감은 창 두 번이 대각선으로 교차 → ③ 별 모양 얼음 칼날 폭발
function lUlt(c,t,s,cols){const N=8,LAND=.4,CROSS=.48,BOOM=.66,C=[0,-24*s],ang=i=>-Math.PI/2+i/N*TAU+(hash(i,3)-.5)*.3,tb=stopT(t,BOOM,.3);
 // ① 꽂히는 결정: 밑동(바깥)은 투명, 끝(안쪽)이 흼. 날아올 땐 반짝이 꼬리, 꽂히면 사각별 + 작은 조각
 for(let i=0;i<N;i++){const t0=.06+i*(LAND-.06)/N,u=(t-t0)/.1;if(u<0)continue;const a=ang(i),r=(84+hash(i,5)*22)*s,len=(40+hash(i,6)*22)*s,k=out3(clamp(u)),rr=r+(1-k)*230*s,x=C[0]+Math.cos(a)*rr,y=C[1]+Math.sin(a)*rr*.66,gone=tb<0?1:1-clamp(tb/.05);if(gone<=0)continue;
  if(u<1){for(let j=0;j<5;j++){const d=(8+16*j)*s;sparkle4(c,x+Math.cos(a)*d+(hash(j,i)-.5)*8*s,y+Math.sin(a)*d*.66+(hash(j,i+9)-.5)*8*s,(5-j*.8)*s,1-j/5);}
   brushStroke(c,[[x+Math.cos(a)*90*s,y+Math.sin(a)*90*s*.66],[x,y]],{w:3*s,alpha:.8,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'sharp',belly:.8,glow:1.4});}
  icicle(c,x,y,Math.atan2(-Math.sin(a)*.66,-Math.cos(a)),len*1.25,9*s,gone,cols);
  if(u>=1){const v=(u-1)*.1;sparkle4(c,x-Math.cos(a)*len,y-Math.sin(a)*len*.66,12*s*(1-clamp(v/.12)),1-clamp(v/.12));if(v<.2)for(let j=0;j<3;j++){const b=a+Math.PI+(hash(j,i+20)-.5)*1.6,d=120*s*v;shard(c,x-Math.cos(a)*len*.8+Math.cos(b)*d,y-Math.sin(a)*len*.5+Math.sin(b)*d,b,5*s,2.4*s,1-v/.2,cols,false);}}}
 // ② 창 두 번: 찌르기 문법(속도선 + 얼음 나선 + 끝 반짝)을 대각선으로
 [[1,CROSS],[-1,CROSS+.06]].forEach(([d,t0],n)=>{const v=t-t0;if(v<0||v>.42)return;c.save();c.translate(C[0],C[1]);c.scale(d,1);c.rotate(.42);const X0=-235*s,X1=235*s,fade=1-in2(clamp((v-.1)/.26));
  speedLines(c,X0,X1,0,s,cols,v,{n:7,spread:16,life:.26,w:2.4,seed:990+n*7,point:120});
  helixRibbons(c,X0+30*s,X1-30*s,0,s,cols,v+.05,{n:2,R:15,turns:3,life:.42,shards:true,seed:925+n});
  const head=lerp(X0,X1,out3(clamp(v/.08)));if(fade>0){brushStroke(c,[[Math.max(X0,head-330*s),1*s],[head,0]],{w:13*s,alpha:fade,cols:{core:'#ffffff',main:mixW(cols.main,.35),deep:cols.main},head:'sharp',tail:'sharp',belly:.35,core:.66,glow:1.6,pow:1.2});if(v<.1)iceBolt(c,head,0,0,24*s,s,cols,1);}
  tipGlint(c,0,0,s,v-.03,{k:1.1});c.restore();});
 // ③ 폭발: 과녁 가운데서 사방으로 뻗는 얼음 칼날(긴 · 짧은 번갈아) → 짧게 굳었다가 빠르게 줄어듦, 분홍빛 고리 한 겹(반대 온도), 진한 파랑 바늘, 떠오르는 빛점
 if(tb>=0){if(tb<.05)flash(c,C[0],C[1],70*s,'#ffffff',1-tb/.05);c.globalAlpha=1;
  {const v=tb;if(v<.4)ring(c,C[0],C[1],(30+150*out3(v/.4))*s,(5-4*v/.4)*s,'#ffb8dc',1-in2(v/.4),.62);}
  // 얼음 칼날(고드름): 순간 뻗은 뒤 줄어들지 않고 바깥으로 퍼져 나가며 가늘어지고 사라짐 (폭발처럼)
  const grow=out3(clamp(tb/.05)),M=16;for(let i=0;i<M;i++){const a=i/M*TAU+hash(i,21)*.25,long=i%2===0,L=(long?120+50*hash(i,22):62+26*hash(i,22))*s*grow,bb=clamp((tb-.07-hash(i,23)*.03)/.15),d=(8+out3(bb)*(long?190:140))*s,al=1-in2(bb);
   if(al>0)icicle(c,C[0]+Math.cos(a)*d,C[1]+Math.sin(a)*d*.85,a,L*(1+.25*bb),(long?15:11)*s*(1-.55*bb),al,cols);}
  const ca=1-in2(clamp((tb-.08)/.2));if(ca>0){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(C[0],C[1],0,C[0],C[1],30*s);g.addColorStop(0,`rgba(255,255,255,${.9*ca})`);g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(C[0],C[1],30*s,0,TAU);c.fill();c.restore();}
  for(let i=0;i<18;i++){const an=hash(i,31)*TAU,sp=(260+220*hash(i,32))*s,d=(1-Math.exp(-5*tb))/5,a=1-clamp((tb-.14)/.26);if(a<=0)continue;c.save();c.translate(C[0]+Math.cos(an)*sp*d,C[1]+Math.sin(an)*sp*d);c.rotate(an);c.globalAlpha=a;c.fillStyle=i%4?cols.deep:mixW(cols.deep,.35);const L=(9+9*hash(i,33))*s;c.beginPath();c.moveTo(L,0);c.lineTo(-L*.4,-1.2*s);c.lineTo(-L*.4,1.2*s);c.closePath();c.fill();c.restore();}
  riseDots(c,C[0],C[1]+40*s,s,cols,tb-.2,{n:18,R:110,seed:1200});}
 return {sq:tb>=0&&tb<.1?.09:0,shake:tb>=0?[Math.exp(-9*tb)*Math.sin(tb*85)*6*s,Math.exp(-9*tb)*Math.sin(tb*70)*4*s]:0};}

// 붓으로 그린 금빛 새: 흰 심지 몸통, 필압 있는 날개 두 획(날갯짓), 길게 갈라지는 꼬리 붓털
function brushBird(c,x,y,head,size,cols,a,flap){if(a<=0)return;c.save();c.translate(x,y);c.rotate(head);const S=size,lift=.25+.75*(.5+.5*Math.sin(flap)),G={core:'#ffffff',main:cols.main,deep:cols.deep};
 for(let j=-1;j<=1;j++)brushStroke(c,[[-S*.2,0],[-S*.75,j*S*.1],[-S*(1.25+.2*Math.abs(j)),j*S*(.22+.06*Math.sin(flap+j))]],{w:S*.1,alpha:a*.9,cols:G,head:'sharp',tail:'sharp',belly:.2,core:.5,glow:1.6});
 // 날개: 어깨(몸통 안쪽)에서 굵게 시작해 끝으로 갈라짐 — 몸통과 한 덩어리
 [-1,1].forEach(d=>{const P=[[S*.12,d*S*.02],[S*.02,d*S*.2*lift],[-S*.2,d*S*.52*lift],[-S*.55,d*S*.8*lift],[-S*.9,d*S*.66*lift]];
  calli(c,P,{w:S*.34,alpha:a,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.12,split:.5,bristles:5,seed:d+3,core:.65,glow:1.6,solid:true});
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.moveTo(S*.22,0);c.quadraticCurveTo(S*.1,d*S*.16,-S*.12,d*S*.34*lift);c.lineTo(-S*.22,0);c.closePath();c.fill();c.restore();});
 brushStroke(c,[[-S*.38,0],[S*.46,0]],{w:S*.28,alpha:a,cols:G,head:'sharp',tail:'soft',belly:.5,core:.85,glow:1.8});
 sparkle4(c,S*.46,0,S*.18,a);c.restore();}
// 일루가 필살기 (방향 유지): 몸에서 금빛 섬광 → 금빛 새가 나선을 그리며 하늘로 → 하늘에서 빛살이 내려옴 → 금빛 보호막. (과녁 = 일루가 자신)
function iUlt(c,t,s,cols){const UP=.18,TOP=.9,B=[0,-14*s];
 const pos=k=>[Math.sin(k*TAU*1.25)*74*s*(1-.55*k),B[1]-k*k*300*s-k*40*s];
 // 하늘빛: 위에서 내려오는 따뜻한 빛 (깜빡임 없이 천천히)
 const sky=clamp((t-.62)/.35)*(1-clamp((t-1.25)/.35));if(sky>0){c.save();c.globalCompositeOperation='lighter';const g=skyGrad(c,s);g.addColorStop(0,rgba(cols.main,.22*sky));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;skyRect(c,s);
c.restore();}
 // 시작 섬광
 if(t<.36){const o=out3(clamp(t/.1)),f=1-clamp((t-.16)/.2);flash(c,B[0],B[1],80*s,cols.main,.7*o*f);c.globalAlpha=1;spikeStar(c,B[0],B[1],70*s*o*f,{alpha:f,cols:{core:'#fff',main:cols.main,deep:cols.deep},rot:.05,seed:2,thick:.1});
  [0,.05].forEach((d,i)=>{const v=t-.04-d;if(v<0||v>.3)return;ring(c,B[0],GY(s),(20+90*out3(v/.3))*s,(4-3*v/.3)*s,cols.main,1-in2(v/.3),.22);});}
 // 새 + 나선 궤적(흰 심지 굵은 붓획, 뒤부터 식어 사라짐) + 뒤따르는 금빛 반짝이
 if(t>UP-.02&&t<TOP+.3){const k=clamp((t-UP)/(TOP-UP)),a=clamp((t-UP+.02)/.06);
  const k0=clamp((t-UP-.34)/(TOP-UP)),P=[];for(let i=0;i<=30;i++)P.push(pos(lerp(k0,k,i/30)));
  if(k-k0>.02){calli(c,P,{w:12*s,alpha:.5*a,ink:true,inkCol:dark(cols.deep,.35),peak:.8,split:.4,bristles:6,seed:51});calli(c,P,{w:10*s,alpha:a,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.8,split:.4,bristles:6,seed:51,core:.7,glow:1.8,solid:true});}
  for(let i=0;i<12;i++){const kk=k-(.04+.03*i);if(kk<0||kk<k0-.1)continue;const [px,py]=pos(kk);sparkle4(c,px+(hash(i,52)-.5)*22*s,py+(hash(i,53)-.5)*22*s+i*1.5*s,(3+4*hash(i,54))*s,a*(1-i/12),i%3?'#ffffff':cols.main);}
  if(k<1){const p=pos(k),q=pos(Math.max(0,k-.02));brushBird(c,p[0],p[1],Math.atan2(p[1]-q[1],p[0]-q[0]),50*s,cols,a,t*26);}}
 // 보호막: 붓 고리 돔 + 은은한 속빛
 c.save();unGrow(c);const sh=clamp((t-.98)/.2)*(1-clamp((t-1.45)/.15));if(sh>0){const C2=[0,-10*s],R=78*s*(.9+.1*out3(clamp((t-.98)/.25)));c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(C2[0],C2[1],R*.4,C2[0],C2[1],R);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.85,rgba(cols.main,.16*sh));g.addColorStop(1,rgba('#ffffff',.3*sh));c.fillStyle=g;c.beginPath();c.arc(C2[0],C2[1],R,0,TAU);c.fill();c.restore();
  brushRing(c,C2[0],C2[1],R,1,{w:5*s,alpha:sh,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:3,front:t*1.4,seed:6,gap:.14,glow:1.8});
  brushRing(c,C2[0],GY(s),R*.95,.24,{w:3*s,alpha:sh*.8,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:4,front:-t*1.1,seed:9,gap:.2,glow:1.4});
  twinkles(c,C2[0],C2[1],s,t-.98,{n:12,R:90,seed:1300,span:.4});}
 c.restore();return {};}

// 감우 필살기: 눈이 내리고 바닥에 큰 응축 고리(회전하는 붓 고리 · 눈꽃 표식) → 큰 결정 왕관이 솟고 양옆으로 작은 왕관이 차례로 → 빠르게 가라앉음
function gUlt(c,t,s,cols){const y=GY(s),B=[0,-14*s],RISE=.22,UPT=.6,ORB=[0,-112*s];
 // 원작 필살기의 「빙령주」를 따름: 몸에서 구슬이 떠올라 머리 위에 머물고, 구슬에서 냉기 · 눈이 내려와 얼음 방어막이 됨 (공격 아님)
 // 바닥 응축 고리
 const g=clamp(t/.2)*(1-clamp((t-.55)/.2));if(g>0){const R=(120-50*out3(clamp(t/.5)))*s;brushRing(c,0,y,R,.26,{w:5*s,alpha:g,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:5,front:t*2.2,seed:3,gap:.16,glow:1.8});
  for(let i=0;i<6;i++){const an=i/6*TAU+t*2.2;snowMark(c,Math.cos(an)*R,y+Math.sin(an)*R*.26,8*s,g*.9,t*2);}
  for(let i=0;i<14;i++){const u=clamp(t/.5),an=hash(i,65)*TAU,r=(140*(1-u)*(.5+.5*hash(i,66))+10)*s;sparkle4(c,Math.cos(an)*r,y+Math.sin(an)*r*.26-u*50*s*hash(i,67),2.5*s,g*u);}}
 if(t<RISE)return {};
 // 구슬 위치: 몸 → 머리 위로 떠오름, 그 뒤 살짝 둥실
 const k=out3(clamp((t-RISE)/(UPT-RISE))),ox=lerp(B[0],ORB[0],k),oy=lerp(B[1],ORB[1],k)+Math.sin(t*5)*2.5*s*k,oa=clamp((t-RISE)/.08)*(1-clamp((t-1.45)/.15)),Rr=(8+10*k)*s;
 // 올라온 길: 가는 빛줄 + 반짝이
 if(k<1){c.save();c.globalCompositeOperation='lighter';const gl=c.createLinearGradient(0,B[1],0,oy);gl.addColorStop(0,rgba(cols.main,0));gl.addColorStop(1,`rgba(255,255,255,${.8*oa})`);c.fillStyle=gl;c.fillRect(ox-1.5*s,oy,3*s,B[1]-oy);c.restore();}
 // 구슬에서 내려오는 냉기 원뿔 + 눈
 const cone=clamp((t-UPT+.05)/.2)*(1-clamp((t-1.4)/.2));if(cone>0){c.save();c.globalCompositeOperation='lighter';const gc=c.createLinearGradient(0,oy,0,y);gc.addColorStop(0,rgba('#ffffff',.3*cone));gc.addColorStop(1,rgba(cols.main,0));c.fillStyle=gc;c.beginPath();c.moveTo(ox-8*s,oy);c.lineTo(ox+8*s,oy);c.lineTo(86*s,y);c.lineTo(-86*s,y);c.closePath();c.fill();c.restore();
  for(let i=0;i<20;i++){const ph=(t*.9+hash(i,61))%1,px=ox+(hash(i,62)-.5)*2*(10+76*ph)*s+Math.sin(t*3+i)*4*s,py=lerp(oy+10*s,y,ph);sparkle4(c,px,py,(1.8+2.2*hash(i,64))*s,cone*Math.sin(Math.PI*ph));}}
 // 구슬: 흰 심 + 얼음빛 테 + 안쪽 초승달 하이라이트 + 도는 붓 고리 + 둘레의 작은 결정 넷
 if(oa>0){flash(c,ox,oy,Rr*3.2,cols.main,.55*oa);c.globalAlpha=1;
  c.save();c.globalAlpha=oa;const go=c.createRadialGradient(ox-Rr*.25,oy-Rr*.3,0,ox,oy,Rr);go.addColorStop(0,'#ffffff');go.addColorStop(.55,mixW(cols.main,.6));go.addColorStop(1,cols.main);c.fillStyle=go;c.beginPath();c.arc(ox,oy,Rr,0,TAU);c.fill();
  c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.4*s;c.beginPath();c.arc(ox,oy,Rr,0,TAU);c.stroke();c.strokeStyle=rgba(cols.deep,.5);c.lineWidth=1.6*s;c.beginPath();c.arc(ox,oy,Rr*.62,.5,2.2);c.stroke();c.restore();
  brushRing(c,ox,oy,Rr*1.9,.32,{w:2.6*s,alpha:oa*k,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:3,front:t*4,seed:5,gap:.2,glow:1.6});
  for(let i=0;i<4;i++){const an=i/4*TAU-t*2.4,px=ox+Math.cos(an)*Rr*2.4,py=oy+Math.sin(an)*Rr*.9;shard(c,px,py+5*s,-Math.PI/2,11*s*k,4*s,oa*k,cols,false);shard(c,px,py+5*s,Math.PI/2,5*s*k,4*s,oa*k,cols,false);}
  if(t>UPT-.02&&t<UPT+.16){const v=t-UPT+.02;sparkle4(c,ox,oy,34*s*(1-v/.18),1-v/.18);ring(c,ox,oy,(14+60*out3(v/.18))*s,(3-2*v/.18)*s,'#ffffff',1-v/.18,1);}}
 // 얼음 방어막: 위(구슬 쪽)에서 아래로 덮이는 돔 — 붓 고리 테, 은은한 속빛, 테를 따라 돋는 작은 결정, 바닥 고리
 c.save();unGrow(c);const sv=t-(UPT+.12),sh=clamp(sv/.25)*(1-clamp((t-1.45)/.15));if(sh>0){const C2=[0,-10*s],R=80*s,cov=out3(clamp(sv/.3));
  c.save();c.beginPath();c.rect(-200*s,C2[1]-R-10*s,400*s,(2*R+20*s)*cov);c.clip();
  c.globalCompositeOperation='lighter';const gd=c.createRadialGradient(C2[0],C2[1],R*.45,C2[0],C2[1],R);gd.addColorStop(0,rgba(cols.main,0));gd.addColorStop(.85,rgba(cols.main,.18*sh));gd.addColorStop(1,rgba('#ffffff',.38*sh));c.fillStyle=gd;c.beginPath();c.arc(C2[0],C2[1],R,0,TAU);c.fill();
  c.restore();
  c.save();c.beginPath();c.rect(-200*s,C2[1]-R-14*s,400*s,(2*R+28*s)*cov);c.clip();
  brushRing(c,C2[0],C2[1],R,1,{w:5*s,alpha:sh,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:3,front:t*1.2,seed:6,gap:.12,glow:1.8});
  // 방어막을 감싸 도는 냉기: 돔 둘레를 따라 천천히 도는 부드러운 연기 덩이 (뒤쪽은 옅게)
  for(let i=0;i<14;i++){const an=i/14*TAU+t*.9+hash(i,75)*.4,band=(hash(i,76)-.5)*1.5,px=C2[0]+Math.cos(an)*R*Math.cos(band*.6)*1.02,py=C2[1]+band*R*.62+Math.sin(an)*R*.16,front=Math.sin(an)>0,r=(20+16*hash(i,77))*s,aa=sh*(front?.3:.13);const gm=c.createRadialGradient(px,py,0,px,py,r);gm.addColorStop(0,`rgba(215,232,250,${aa})`);gm.addColorStop(1,'rgba(215,232,250,0)');c.fillStyle=gm;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();}
  c.restore();
  if(cov>=1)brushRing(c,C2[0],y,R*.95,.24,{w:3*s,alpha:sh*.9,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:4,front:-t*1.1,seed:9,gap:.2,glow:1.4});
  twinkles(c,C2[0],C2[1],s,sv,{n:12,R:90,seed:1400,span:.5});}
 c.restore();return {};}
// 고드름: 밑동 가까이가 가장 굵고 끝이 길고 뾰족하게 빠짐. 끝 · 테두리가 희고 아랫면 하나가 어두움
function icicle(c,x,y,ang,L,w,a,cols){if(a<=0||L<=0)return;c.save();c.translate(x,y);c.rotate(ang);const bx=L*.18;
 const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,rgba(cols.main,.15*a));g.addColorStop(.25,rgba(mixW(cols.main,.3),.6*a));g.addColorStop(.75,rgba(mixW(cols.main,.6),.85*a));g.addColorStop(1,`rgba(255,255,255,${a})`);
 c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(bx,-w*.5);c.lineTo(L,0);c.lineTo(bx,w*.5);c.closePath();c.fill();
 c.fillStyle=rgba(cols.deep,.45*a);c.beginPath();c.moveTo(0,0);c.lineTo(L*.97,0);c.lineTo(bx,w*.5);c.closePath();c.fill();
 c.globalCompositeOperation='lighter';const g3=c.createLinearGradient(0,0,L,0);g3.addColorStop(0,`rgba(255,255,255,${.25*a})`);g3.addColorStop(1,`rgba(255,255,255,${a})`);c.strokeStyle=g3;c.lineWidth=Math.max(.7,w*.09);c.lineJoin='miter';c.beginPath();c.moveTo(0,0);c.lineTo(bx,-w*.5);c.lineTo(L,0);c.lineTo(bx,w*.5);c.closePath();c.stroke();
 c.strokeStyle=`rgba(255,255,255,${.6*a})`;c.lineWidth=Math.max(.5,w*.05);c.beginPath();c.moveTo(bx,0);c.lineTo(L*.5,-w*.08);c.lineTo(L*.7,w*.05);c.lineTo(L,0);c.stroke();c.restore();}

// ===== b1.js =====
// ===== 묶음 1 신규 이펙트 =====
// 반환값: {sq:과녁 세로 찌그러짐, shake:[x,y], push:과녁 밀림 x}

// 일루가 「빛의 응수」: 등불로 막고(금빛 고리가 앞에서 튕김) → 반대 방향 반달 베기
function iMoon(c,t,s,cols){const BLK=.06,HIT=.26,te=stopT(t,HIT,.27);
 // 막기: 과녁 앞에 반쯤 열린 금빛 고리가 튕기며 번쩍
 if(t>=BLK&&t<HIT+.05){const v=t-BLK,a=v<.03?1:1-clamp((v-.03)/.17);if(a>0){c.save();c.translate(-60*s,-30*s);brushRing(c,0,0,(16+10*out3(v/.1))*s,.9,{w:4*s,alpha:a,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:2,front:0,seed:5,gap:.5,glow:1.8});c.restore();if(v<.05)flash(c,-60*s,-30*s,30*s,cols.main,1-v/.05);c.globalAlpha=1;}}
 if(te<0)return {};
 // 반달: 오른쪽 아래에서 왼쪽 위로 거슬러 올리는 넓은 호 (휘두르기의 반대 방향)
 const G={cx:-30*s,cy:6*s,rx:130*s,ry:62*s,tilt:.25},rot=out3(clamp(te/.1)),th0=.9-.25*rot,th1=th0-3.0*Math.min(1,.4+.6*rot),eat=in2(clamp((te-.06)/.24));
 const arc=(k,u0,u1,n=50)=>{const p=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;p.push(ellPt(G,th0+(th1-th0)*u,k));}return p;};
 const Ra=1-in2(clamp((te-.16)/.14)),W=28*s,cool=clamp((te-.07)/.12);
 // 회색 띠 한 겹 (보통)
 const ga=.4*(1-in2(clamp(te/.6)));if(ga>0){const G2={...G,cx:G.cx+10*s,cy:G.cy+18*s,rx:G.rx*1.3,ry:G.ry*1.2},p=[];const ge=in2(clamp((te-.1)/.5));for(let i=0;i<=40;i++){const u=ge*.9+(1-ge*.9)*i/40;p.push(ellPt(G2,th0+(th1-th0)*u,1));}calli(c,p,{w:34*s,alpha:ga,cols:{main:'#a7a5b1',deep:'#6d6b78',core:'#c9c7d1'},peak:.6,split:.45,bristles:6,seed:61,core:0,glow:0});}
 if(Ra>0){calli(c,arc(.94,eat,1),{w:W*1.1,alpha:.5*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.72,split:.4,bristles:6,seed:12});
  if(cool<1)calli(c,arc(1,eat,1),{w:W,alpha:Ra*(1-cool),cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.72,split:.4,bristles:6,seed:12,core:.72,glow:1.8,solid:true});
  if(cool>0)calli(c,arc(1,eat,1),{w:W,alpha:Ra*cool*.8,cols:{main:'#a9a7b4',deep:'#5c5a66',core:'#d6d4de'},peak:.72,split:.4,bristles:6,seed:12,core:.35,glow:1});
  // 날빛 (날 있는 창)
  const E=arc(1.09,Math.max(eat,.4),1,26);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=1;i<E.length;i++){const u=i/E.length;c.strokeStyle=rgba('#ffffff',Ra*u*u);c.lineWidth=(.6+1.5*u)*s;c.beginPath();c.moveTo(...E[i-1]);c.lineTo(...E[i]);c.stroke();}c.restore();}
 // 베인 자국 (반대 기울기)
 if(te<.7){const L=clamp(te/.04),a=te<.12?1:1-in2((te-.12)/.58);c.save();c.rotate(.35);c.fillStyle=rgba(dark(cols.deep,.2),.9*a);c.beginPath();c.moveTo(-46*s*L,0);c.quadraticCurveTo(0,-2.2*s,46*s*L,0);c.quadraticCurveTo(0,2.2*s,-46*s*L,0);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(te<.1?'#ffffff':cols.main,a);c.lineWidth=(te<.1?2.4:1.1)*s;c.beginPath();c.moveTo(-50*s*L,0);c.lineTo(50*s*L,0);c.stroke();c.restore();}
 if(te<.1)starburst(c,s*.8,cols,.9,1-te/.1);
 return {};}

// 사이노 「창 찌르기」: 날 없는 창 — 굵고 짧은 직선, 머리가 둥글게 뭉개짐, 과녁을 뒤로 밀어냄
function cThrust(c,t,s,cols){const HIT=.14,te=stopT(t,HIT,.08),Y=-26*s,X0=-150*s,TIP=-14*s;
 if(te<0){const u=clamp((t-.04)/.1);if(u<=0)return {};const x=lerp(X0,TIP,out3(u));calli(c,[[X0-30*s,Y],[x,Y]],{w:18*s*u,alpha:.5,cols:{main:cols.main,deep:cols.deep,core:mixW(cols.main,.5)},peak:.85,split:.3,bristles:4,seed:3,core:.3,glow:1});return {};}
 const Ra=1-in2(clamp((te-.08)/.14)),pts=[];const tail=lerp(X0,X0+60*s,clamp(te/.2));for(let i=0;i<=24;i++)pts.push([lerp(tail,TIP,i/24),Y+Math.sin(i*.6)*.6*s]);
 if(Ra>0){calli(c,pts.map(([x,y])=>[x,y+4*s]),{w:46*s,alpha:.5*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.97,split:.18,bristles:7,seed:4});
  calli(c,pts,{w:42*s,alpha:Ra,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.97,split:.18,bristles:7,seed:4,core:.7,glow:1.4,solid:true});
  // 뭉툭한 머리: 둥근 끝 (날이 없으니 뾰족하지 않음)
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',Ra);c.beginPath();c.ellipse(TIP-2*s,Y,12*s,15*s,0,-Math.PI/2,Math.PI/2);c.fill();c.restore();}
 // 밀어냄: 과녁 뒤쪽(오른쪽)으로 세로로 납작한 충격 고리 두 겹 + 좁은 부채꼴 쐐기
 [0,.05].forEach((d,i)=>{const v=te-d;if(v<0||v>.35)return;c.save();c.translate(6*s,Y);c.rotate(Math.PI/2);ring(c,0,0,(22+60*out3(v/.35))*s,(5-4*clamp(v/.35))*s,i?mixW(cols.main,.4):cols.main,1-in2(v/.35),.35);c.restore();});
 if(te<.16){const a=te<.1?1:1-(te-.1)/.06;for(let i=0;i<3;i++){const an=(i-1)*.5,L=(44+14*hash(i,2))*s*out3(clamp(te/.04));brushStroke(c,[[16*s,Y+(i-1)*6*s],[16*s+Math.cos(an)*L,Y+(i-1)*6*s+Math.sin(an)*L]],{w:7*s,alpha:a*.85,cols:{core:mixW(cols.main,.6),main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.2,core:.5,glow:1.2,pow:.55});}}
 if(te<.05)flash(c,TIP,Y,36*s,'#ffffff',1-te/.05);c.globalAlpha=1;
 zapCrawl(c,10*s,-26*s,s,cols,te-.04,{n:3,R:26,life:.5});
 const push=te<.05?26*out3(te/.05):26*(1-out3(clamp((te-.05)/.35)));return {push:push*s,shake:[Math.exp(-10*te)*Math.sin(te*80)*5*s,0]};}

// 감우 「되갚는 화살」: 무거움 — 차지 길게, 반대 온도(금빛) 고리, 굵은 꼬리, 관통 후 서리꽃
function gRepay(c,t,s,cols){const R=.46,HIT=.53,from=[-175*s,-20*s],to=[0,-22*s];
 if(t<R){iceCharge(c,from[0]+8*s,from[1],s,cols,t/R,1.15);return {};}
 const pos=tt=>{const u=clamp((tt-R)/(HIT-R));return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];},tc=Math.min(t,HIT),fade=t<HIT?1:1-clamp((t-HIT)/.3);
 iceTrail(c,pos,R,tc,s,cols,{len:.07,k:1.25,fade,muzzle:from});
 if(t<HIT)iceArrowBody(c,...pos(t),s,cols,{L:46,k:1.4});
 if(t>=HIT){const v=stopT(t,HIT,.32);iceSplash(c,to[0]+8*s,to[1],s,cols,v,{k:1.45,n:11,dir:0,spread:1.15,hold:.62,flashK:1.4});}
 return {sq:t>=HIT&&t<HIT+.12?.07:0,shake:t>=HIT?[0,Math.exp(-10*(t-HIT))*Math.sin((t-HIT)*80)*4*s]:0};}
// 서리꽃: 각진 얼음 꽃잎 여섯이 피었다가 조각남
function frostFlower(c,x,y,s,cols,v,k){if(v<0)return;const grow=out3(clamp(v/.12)),a=v<.35?1:1-clamp((v-.35)/.3),brk=clamp((v-.35)/.3);if(a<=0)return;
 c.save();c.translate(x,y);for(let i=0;i<6;i++){const an=i/6*TAU+.26,L=(30+8*(i%2))*s*k*grow,w=9*s*k*grow,dx=Math.cos(an)*brk*30*s,dy=Math.sin(an)*brk*30*s+brk*brk*40*s;
  c.save();c.translate(dx,dy);c.rotate(an);c.globalCompositeOperation='lighter';c.globalAlpha=a;const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,rgba('#ffffff',.95));g.addColorStop(1,rgba(cols.main,.7));c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(L*.45,-w*.5);c.lineTo(L,0);c.lineTo(L*.45,w*.5);c.closePath();c.fill();
  c.strokeStyle=rgba('#ffffff',.9*a);c.lineWidth=1*s;c.beginPath();c.moveTo(0,0);c.lineTo(L,0);c.stroke();c.restore();}
 c.restore();}

// 감우 「반격 사격」: 가벼움 — 차지 없이 짧고 빠른 직선
function gCounter(c,t,s,cols){const R=.04,HIT=.11,from=[-150*s,-20*s],to=[0,-22*s];if(t<R)return {};
 const pos=tt=>{const u=clamp((tt-R)/(HIT-R));return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];},tc=Math.min(t,HIT),fade=t<HIT?1:1-clamp((t-HIT)/.15);
 iceTrail(c,pos,R,tc,s,cols,{len:.035,k:.55,fade});if(t<HIT)iceArrowBody(c,...pos(t),s,cols,{L:26,k:.7});else iceSplash(c,to[0]+6*s,to[1],s,cols,t-HIT,{k:.5,n:3,dir:0,spread:.6,hold:.12});return {};}
// 감우 「서리꽃 개화」: 과녁 위에 서리 씨앗 → 각진 꽃잎 개화 → 조각
function gBloom(c,t,s,cols){const HIT=.22,te=stopT(t,HIT,.27),C=[0,-24*s];
 if(te<0){const u=clamp((t-.04)/.18);for(let i=0;i<6;i++){const an=i/6*TAU+t*3,r=(40*(1-u)+4)*s;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=u;c.fillStyle=mixW(cols.main,.4);c.beginPath();c.arc(C[0]+Math.cos(an)*r,C[1]+Math.sin(an)*r,2*s,0,TAU);c.fill();c.restore();}flash(c,C[0],C[1],14*s*u,cols.main,u);c.globalAlpha=1;return {};}
 if(te<.05)flash(c,-78*s,GY(s),30*s,'#ffffff',1-te/.05);c.globalAlpha=1;
 iceRing(c,0,s,cols,te,{rx:78,ry:18,n:14,hMin:18,hMax:44,spreadT:.32});
 return {sq:te<.1?.05:0};}

// 로엔 「정확한 일격」: 가벼움 — 바늘처럼 뾰족한 곧은 쐐기 한 획이 과녁을 꿰뚫음
function lStab(c,t,s,cols){const HIT=.1,te=stopT(t,HIT,.08),Y=-28*s;
 if(te<0){const u=clamp((t-.02)/.08);if(u<=0)return {};const x=lerp(-140*s,0,out3(u));brushStroke(c,[[-170*s,Y],[x,Y]],{w:6*s,alpha:.6,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'sharp',belly:.85,glow:1.2});return {};}
 const Ra=1-in2(clamp((te-.06)/.12)),tip=lerp(30,46,clamp(te/.04))*s;
 if(Ra>0){brushStroke(c,[[-150*s,Y+2*s],[tip,Y]],{w:16*s,alpha:Ra,cols:{core:'#ffffff',main:mixW(cols.main,.35),deep:cols.main},head:'sharp',tail:'sharp',belly:.82,core:.62,glow:1.6,pow:.8});
  // 날빛: 곧은 실선
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',Ra);c.lineWidth=1.2*s;c.beginPath();c.moveTo(-90*s,Y-3*s);c.lineTo(tip,Y-.5*s);c.stroke();c.restore();}
 // 관통: 과녁 뒤로 좁은 바늘 부채 + 서리 조각
 if(te<.2){const a=(te<.1?1:1-(te-.1)/.1)*.75;for(let i=0;i<3;i++){const an=(i-1)*.45+(hash(i,5)-.5)*.2,L=(26+30*hash(i,6))*s*out3(clamp(te/.03));brushStroke(c,[[28*s,Y],[28*s+Math.cos(an)*L,Y+Math.sin(an)*L]],{w:3*s,alpha:a,cols:{core:'#fff',main:mixW(cols.main,.4),deep:cols.main},head:'sharp',tail:'sharp',belly:.2,glow:1.3});}}
 for(let i=0;i<6;i++){const an=(hash(i,15)-.5)*.9,d=(1-Math.exp(-6*te))/6*130*s,a=1-te/.4;if(a<=0)continue;c.save();c.translate(18*s+Math.cos(an)*d,Y+Math.sin(an)*d);c.rotate(an);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=mixW(cols.main,.3);c.beginPath();c.moveTo(4*s,0);c.lineTo(0,-1.2*s);c.lineTo(-4*s,0);c.lineTo(0,1.2*s);c.fill();c.restore();}
 iceHit(c,18*s,Y,s,cols,te,.6,1);return {};}

// 로엔 「서릿발 관통」: 보통 — 서리 창이 일직선으로 날아와 과녁을 꿰뚫고 오른쪽으로 빠져나감
function lJavelin(c,t,s,cols){const T0=.08,HIT=.2,OUT=.34,Y=-26*s,X0=-190*s,X1=230*s;
 if(t<T0)return {};const xOf=tt=>tt<HIT?lerp(X0,0,(tt-T0)/(HIT-T0)):tt<OUT?lerp(0,X1,out3((tt-HIT)/(OUT-HIT))):X1;
 const stop=t>=HIT&&t<HIT+.27?HIT+(t-HIT)*.08:t>=HIT+.27?t-.27*.92:t;const x=xOf(stop);
 // 꼬리: 창 뒤로 곧은 서리 줄 (과녁을 지난 뒤엔 과녁 양쪽에 남음)
 {const fade=t<OUT+.1?1:1-clamp((t-OUT-.1)/.3);iceTrail(c,tt=>[xOf(Math.min(stop,tt)),Y],T0,stop,s,cols,{len:.1,k:1.1,fade,muzzle:[X0+20*s,Y]});
  // 지나간 자리: 출발점 쪽으로 갈수록 작아지는 얼음 조각 줄 (P4)
  for(let i=0;i<10;i++){const px=lerp(X0+30*s,Math.min(x,170*s)-30*s,i/9),a=fade*(.35+.65*i/9)*(px<x-20*s?1:0);if(a>0)shard(c,px,Y+(hash(i,77)-.5)*8*s,Math.PI+(hash(i,78)-.5)*.6,(4+7*i/9)*s,(2+2.5*i/9)*s,a,cols,false);}}
 if(x<X1){iceBolt(c,x,Y,0,38*s,s,cols);c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba(cols.main,.7);c.fillRect(x-70*s,Y-1.2*s,48*s,2.4*s);c.restore();}
 if(t>=HIT){const te=stopT(t,HIT,.27);
  if(te<.05)flash(c,0,Y,40*s,'#ffffff',1-te/.05);c.globalAlpha=1;
  ring(c,0,Y,(14+46*out3(clamp(te/.3)))*s,3*s,cols.main,1-clamp(te/.3),.9);iceSpread(c,-150*s,150*s,s,cols,te-.02,{n:9,lean:.35,spreadT:.22});
  // 뒤쪽(오른쪽)으로 서리 조각 · 바늘
  for(let i=0;i<9;i++){const an=(hash(i,25)-.5)*.8,d=(1-Math.exp(-5*te))/5*200*s,a=1-te/.5;if(a<=0)continue;c.save();c.translate(Math.cos(an)*d,Y+Math.sin(an)*d+30*s*te*te);c.rotate(an);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=i%3?mixW(cols.main,.3):'#ffffff';c.beginPath();c.moveTo(6*s,0);c.lineTo(0,-1.6*s);c.lineTo(-6*s,0);c.lineTo(0,1.6*s);c.fill();c.restore();}}
 return {};}

// 리니 「소품 화살」: 살짝 휘는 길 + 물결 리본 꼬리 → 꽂혀 펑
function yProp(c,t,s,cols){const T0=.04,HIT=.26,from=[-170*s,-10*s],to=[0,-24*s],ctl=[-80*s,-70*s],pos=tt=>qb(from,ctl,to,out3(clamp((tt-T0)/(HIT-T0))));if(t<T0)return {};
 const tc=Math.min(t,HIT),fade=t<HIT?1:1-clamp((t-HIT)/.35);
 if(fade>0){const P=tailPts(pos,T0,tc,.16,22);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(const off of [-1,1])for(let i=1;i<P.length;i++){const u=i/(P.length-1),w=Math.sin(i*.8+t*24)*(1-u)*6*s*off;c.strokeStyle=rgba(off>0?cols.main:mixW(cols.main,.4),fade*u*.85);c.lineWidth=(.6+2*u)*s;c.beginPath();c.moveTo(P[i-1][0],P[i-1][1]+Math.sin((i-1)*.8+t*24)*(1-u)*6*s*off);c.lineTo(P[i][0],P[i][1]+w);c.stroke();}c.restore();}
 if(fade>0){const P=tailPts(pos,T0,tc,.16,6);[MAG.pink,MAG.yel,MAG.cyan,'#ffffff',MAG.lime].forEach((col,i)=>{const q=P[i];if(q)star5(c,q[0],q[1]+Math.sin(i*2+t*20)*3*s,3.2*s,t*4+i,col,fade*(.4+.12*i));});}
 const [x,y]=pos(tc),a2=atan2pos(pos,tc,T0);if(t<HIT+.2){c.save();c.translate(x,y);c.rotate(a2);c.globalAlpha=t<HIT?1:1-(t-HIT)/.2;c.globalCompositeOperation='lighter';c.fillStyle='#fff7ee';c.beginPath();c.moveTo(9*s,0);c.lineTo(0,-3.5*s);c.lineTo(-2*s,0);c.lineTo(0,3.5*s);c.fill();c.fillStyle=cols.main;c.fillRect(-18*s,-1*s,18*s,2*s);c.beginPath();c.arc(-18*s,0,3*s,0,TAU);c.fill();c.restore();}
 if(t>=HIT)magicHit(c,to[0],to[1],s,cols,t-HIT-.03,.85);
 return {};}
const atan2pos=(pos,t,t0)=>{const a=pos(Math.max(t0,t-.01)),b=pos(t);return Math.atan2(b[1]-a[1],b[0]-a[0]);};

// 리니 「지팡이 묘기」: 지팡이가 짧게 한 바퀴 도는 뭉툭한 고리 획 → 펑
function yCane(c,t,s,cols){const HIT=.24,te=stopT(t,HIT,.2),C=[-30*s,-30*s],R=46*s;
 // 한 바퀴: 0.04~0.24 동안 도는 굵은 고리 획 (머리 둥글게)
 const u=clamp((t-.04)/.2),fadeR=t<HIT?1:1-in2(clamp((te)/.25));
 if(u>0&&fadeR>0){const a1=-Math.PI/2+TAU*out3(u)*.95,a0=Math.max(-Math.PI/2,a1-4.2),p=[];for(let i=0;i<=40;i++){const a=a0+(a1-a0)*i/40;p.push([C[0]+Math.cos(a)*R,C[1]+Math.sin(a)*R*.8]);}
  calli(c,p,{w:24*s,alpha:fadeR,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.8,split:.4,bristles:5,seed:31,core:.6,glow:1.5,solid:true});
  const h=p[p.length-1];c.save();c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',fadeR);c.beginPath();c.arc(h[0],h[1],6*s,0,TAU);c.fill();c.restore();}
 if(te<0)return {};
 magicHit(c,8*s,-34*s,s,cols,te,1);
 return {sq:te<.08?.06:0};}

// 리니 「대마술 · 불꽃 쇼」: 바닥에서 불꽃 세 줄기가 솟아 과녁 위에서 차례로 터짐
function yShow(c,t,s,cols){const R=[[.06,-6,-40,34],[.14,22,-6,26],[.21,-24,8,22]];let sq=0;
 R.forEach(([t0,x,y,r],k)=>{const v=t-t0;if(v<0)return;if(v<.08)sq=Math.max(sq,.05);spikyPuff(c,x*s,y*s,r*s,v,k*11+5);if(v>.03)magicHit(c,x*s,y*s,s,cols,v-.03,.6);});
 return {sq};}
const B1=[
 {who:'일루가',col:'lantern',items:[['등불 휘두르기','베기 · 가벼움',vBlade],['빛의 응수','막고 → 반대 방향 반달 베기 · 보통',iMoon],['필살기 (시안)','금빛 새가 나선으로 솟음 → 은은한 하늘빛 → 보호막 (과녁 = 일루가 자신)',iUlt]]},
 {who:'사이노',col:'judge',items:[['창 찌르기','싱클레어식 굵은 혀 획 · 넓은 소닉 고리 · 밀어냄 · 가벼움',cThrust2],['검은 발톱','세 갈래 발톱 → 반대로 한 번 더 교차 · 보통',cClaw],['필살기 낙뢰 (시안)','예고 → 큰 첫 낙뢰 → 빠른 후속 둘 · 필압 스파크',cBolt],['필살기 첫 타 (내리치기)','날 없는 창으로 바닥을 내리침',vBlunt]]},
 {who:'감우',col:'ice',items:[['서리 화살','모았다가 일직선 · 보통',vArrow],['되갚는 화살','긴 차지 → 착탄점에서 오른쪽으로 솟는 서리꽃 · 무거움',gRepay],['반격 사격','차지 없이 짧고 빠르게 · 가벼움',gCounter],['서리꽃 개화','바닥 응축 → 바닥에서 솟는 결정 꽃 · 보통',gBloom2],['필살기 (시안)','구슬(빙령주)이 떠오름 → 냉기 · 눈이 내림 → 얼음 방어막 (과녁 = 감우 자신)',gUlt]]},
 {who:'로엔',col:'frost',items:[['정확한 일격 · 추격의 창끝','창끝 한 점으로 모이는 바늘 실루엣 · 관통 바늘 · 가벼움',lStab2],['서릿발 관통','근접 찌르기에 얼음 나선이 휘감김 · 세로 얼음 고리 · 보통',lPierce],['빙열 돌파','힘껏 던진 긴 단검 세 자루 · 보통',vDagger],['필살기 (시안)','고드름 여덟이 꽂힘 → 창 두 번 대각선 교차 → 고드름이 퍼져 나가는 폭발',lUlt]]},
 {who:'리니',col:'card',items:[['소품 화살','휘는 길 · 리본 꼬리 · 꽂혀 펑 · 가벼움',yProp],['지팡이 묘기','한 바퀴 도는 뭉툭한 고리 → 펑 · 보통',yCane],['대마술 · 불꽃 쇼','과녁에서 바로 터지는 폭발 셋 · 보통',yShow],['커튼콜','팔랑이는 카드 → 마지막 장에서 큰 폭발 · 무거움',vCard],['필살기 폭발 (시안)','땅에서 터지는 무채색 구름 · 색종이 · 불규칙 반짝이',yBoom]]}];
COLORS.frost={core:'#ffffff',main:'#8fdcff',deep:'#2f63e0',spark:'#d6f4ff'};

function yBoom(c,t,s,cols){const HIT=.12;if(t<HIT){const u=t/HIT;sparkle4(c,0,GY(s)-6*s,20*s*u,u);return {};}
 const v=t-HIT;lyneyBoom(c,0,GY(s)-30*s,s,cols,v,1.2,true);if(v<.12)magicHit(c,0,GY(s)-20*s,s,cols,v,.9);
 return {sq:v<.1?.08:0,shake:[0,Math.exp(-9*v)*Math.sin(v*80)*5*s]};}

// ===== fx6.js =====
// ===== 묶음 2 · 3: 두린 · 야호다 · 시틀라리 · 콜레이 (카드 효과 반영) =====
COLORS.jah={core:'#fff3fb',main:'#ff7ab8',deep:'#c7266f',spark:'#8ff4ff'};
COLORS.obs={core:'#fbf4ff',main:'#c79bf2',deep:'#3a1f78',spark:'#ffe6a6'};
COLORS.dendro={core:'#f6ffe0',main:'#a6d95a',deep:'#2f6e1a',spark:'#f0ffb0'};
const TEAL='#3fe3d4',INKF='#2a0a14',GOLDN='#ffe6a6',OBSD='#1c0f3a',ASH=['#4f4a56','#8d8894'];
const arcP=(G,a0,a1,n=40,k=1)=>{const p=[];for(let i=0;i<=n;i++)p.push(ellPt(G,a0+(a1-a0)*i/n,k));return p;};
// 균열(디버프) 표식: 어두운 금 + 흰 테, 생길 때 사각별
function crackMark(c,x,y,s,v,{n=1,life=.9,seed=1}={}){if(v<0||v>life)return;const a=v<.05?v/.05:1-in2(clamp((v-life*.6)/(life*.4)));
 for(let j=0;j<n;j++){const ox=x+(j-(n-1)/2)*18*s,ang=-1.2+hash(j,seed)*.7;c.save();c.translate(ox,y);c.rotate(ang);
  const P=[[-16,0],[-8,-4],[-2,3],[5,-3],[11,2],[17,-1]].map(([px,py],i)=>[px*s,(py+(hash(i,seed+j)-.5)*3)*s]);
  c.lineJoin='miter';c.strokeStyle=`rgba(10,6,14,${.9*a})`;c.lineWidth=3.4*s;c.beginPath();P.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.stroke();
  c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,255,255,${a*(v<.12?1:.55)})`;c.lineWidth=1*s;c.beginPath();P.forEach(([px,py],i)=>i?c.lineTo(px,py-1.7*s):c.moveTo(px,py-1.7*s));c.stroke();c.restore();
  if(v<.1)sparkle4(c,ox,y,11*s*(1-v/.1),1-v/.1);}}
function leaf(c,x,y,rot,sz,col,a){if(a<=0||sz<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(-sz,0);c.quadraticCurveTo(0,-sz*.6,sz,0);c.quadraticCurveTo(0,sz*.6,-sz,0);c.fill();c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=Math.max(.5,sz*.09);c.beginPath();c.moveTo(-sz,0);c.lineTo(sz,0);c.stroke();c.restore();}
function leafPop(c,x,y,s,cols,v,{n=6,k=1,dir=null}={}){if(v<0)return;for(let i=0;i<n;i++){const an=dir==null?hash(i,61)*TAU:dir+(hash(i,61)-.5)*1.6,d=(1-Math.exp(-5*v))/5*(110+90*hash(i,62))*k*s,a=1-clamp((v-.15)/.3);leaf(c,x+Math.cos(an)*d,y+Math.sin(an)*d+50*s*v*v,an+v*8*(hash(i,63)-.5),(4+3*hash(i,64))*k*s,i%2?cols.main:cols.deep,a);}}
// ===== 불 (레퍼런스 8~10차): 불꽃 하나 = 등뼈 하나 + 위로 올라가는 부피 하나 (flame2). 끝에서 나오는 회색 연기 없음 =====
// 겹쳐 그리지 않음: 외곽선 1개를 세 톤으로 세 번 채우고, 구멍은 자르기(clip) 한 번. 별도 캔버스 · 번짐(shadowBlur) 없음
// 두린 흑염 팔레트(두린만 예외): 겉 = 선홍, 속 = 검붉음, 심 = 검정
const DF={out:'#ff3a26',mid:'#b3141f',core:'#16030a'};
COLORS.fire={core:'#ffd6c8',main:'#ff3a26',deep:'#8a0f1c',spark:'#ff8a70'};
const DCOL={main:'#ff5a40',deep:'#c4162a',core:'#ffd6c8'};
const upAng=th=>th+Math.PI/2; // 화면 방향각 → fire의 ang
// 불티: 진행 방향으로 길쭉한 선홍 · 분홍 점선이 떠오름
function cinders(c,x,y,s,v,{n=10,k=1,up=true,seed=70}={}){if(v<0)return;for(let i=0;i<n;i++){const an=up?-Math.PI/2+(hash(i,seed)-.5)*2.2:hash(i,seed)*TAU,sp=(110+170*hash(i,seed+1))*k*s,d=(1-Math.exp(-4*v))/4,px=x+Math.cos(an)*sp*d+Math.sin(v*7+i)*4*s,py=y+Math.sin(an)*sp*d-46*s*v,a=1-clamp((v-.2-.15*hash(i,seed+2))/.3);if(a<=0)continue;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=i%3?'#ff5a40':'#ffd6c8';c.translate(px,py);c.rotate(Math.atan2(Math.sin(an)*sp*Math.exp(-4*v)-46*s,Math.cos(an)*sp*Math.exp(-4*v)));c.beginPath();c.ellipse(0,0,(3+3*hash(i,seed+3))*k*s*a,1.1*s,0,0,TAU);c.fill();c.restore();}}
// 잿빛 연기 덩이 (불 뒤 · 꼬리 끝)
function ashPuff(c,x,y,s,v,k=1){if(v<0)return;const a=.55*Math.sin(Math.PI*clamp(v/.6));if(a<=0)return;for(let i=0;i<3;i++){const px=x+(i-1)*10*k*s,py=y-(8+34*v)*k*s-i%2*6*s,r=(8+11*v)*k*s;c.save();c.globalAlpha=a;c.fillStyle=ASH[0];c.beginPath();c.arc(px+r*.1,py+r*.15,r,0,TAU);c.fill();c.fillStyle=ASH[1];c.beginPath();c.arc(px-r*.08,py-r*.1,r*.78,0,TAU);c.fill();c.restore();}}
// 바닥 불 소용돌이: 불 가닥 몇 줄이 타원을 따라 돎 + (큰 타격만) 바깥에 먹 붓자국
function fireSwirl(c,x,y,R,s,a,rot,{seed=1,sq=.24,w=7,ink=true,n=3}={}){if(a<=0||R<=0)return;const G={cx:x,cy:y,rx:R,ry:R*sq,tilt:0};
 if(ink)for(let i=0;i<2;i++){const a0=i*Math.PI+rot*.6+hash(i,seed+20)*1.2,Gi={...G,rx:R*(1.2+.2*hash(i,seed+21)),ry:R*sq*(1.2+.2*hash(i,seed+21))};calli(c,arcP(Gi,a0,a0+.9+.6*hash(i,seed+22),18),{w:w*1.5*s,alpha:.85*a,ink:true,inkCol:'#070205',peak:.35,split:.5,bristles:3,seed:seed+i});}
 for(let i=0;i<n;i++){const a0=i/n*TAU+rot+hash(i,seed)*.8,k=.82+.3*hash(i,seed+1),Gi={...G,rx:R*k,ry:R*sq*k};calli(c,arcP(Gi,a0,a0+.9+.7*hash(i,seed+2),18),{w:w*s*(.7+.6*hash(i,seed+3)),alpha:a,cols:DCOL,peak:.3,split:.45,bristles:2,seed:seed+i+7,core:.45,glow:1.6,solid:true});}}
// 검은 불의 심: 검은 구 + 선홍 혀 다섯이 테를 따라 돎 (색 레퍼런스)
function voidOrb(c,x,y,R,t,a,seed=1){if(a<=0||R<=1)return;flash(c,x,y,R*2.4,'#ff2a1c',.45*a);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(let i=0;i<5;i++){const th=i/5*TAU+t*2.6+hash(i,seed);fire(c,x+Math.cos(th)*R*.78,y+Math.sin(th)*R*.78,t+i*.37,{W:R*.4,H:R*(1+.4*hash(i,seed+2)),ang:th+.75,n:1,seed:seed+i,rate:2,a,glow:0,holes:false,pal:{out:DF.out,mid:DF.mid,core:DF.mid}});}
 c.save();c.globalAlpha=a;c.fillStyle='#070205';c.beginPath();c.arc(x,y,R*.97,0,TAU);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ff3a26',.9);c.lineWidth=Math.max(1,R*.06);c.beginPath();c.arc(x,y,R*.97,t*3,t*3+4.2);c.stroke();
 for(let i=0;i<4;i++){c.fillStyle=rgba('#ff5a40',.5+.5*Math.sin(t*9+i*2));c.beginPath();c.arc(x+(hash(i,seed+7)-.5)*R*1.1,y+(hash(i,seed+8)-.5)*R*1.1,R*.045,0,TAU);c.fill();}c.restore();}
// 불 폭발: 연기(뒤) → 불꽃 하나가 확 솟았다 줄어듦 → 불티. 땅이면 소용돌이, 크면 검은 심
function dBurst(c,x,y,s,v,k=1,ground=true,seed=1,flat=1){if(v<0||v>.9)return;if(v<.06)flash(c,x,y,60*k*s,'#ff3a26',1-v/.06);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(ground&&v<.45)fireSwirl(c,x,GY(s),(22+95*k*out3(v/.45))*s,s,1-in2(v/.45),v*5,{seed:seed+3,w:4+3*k,ink:k>.7});
 toonFire(c,x,y+(ground?6:12)*s,v,{W:(15+16*k)*s*(flat<1?1.12:1),H:(48+62*k)*s*flat,seed,pal:TF_DURIN,once:.36+.14*k,glow:.45});
 cinders(c,x,y-8*s,s,v,{n:Math.round(8*k),k,seed:seed+70});
 if(k>1.2&&v<.26)voidOrb(c,x,y-12*k*s,17*k*s*out3(v/.05)*(1-in2((v-.1)/.16)),v,1,seed);}
// 생성된 「타다 남은 불티」 카드: 작은 불꽃 한 점이 왼쪽 위(덱 · 손패 쪽)로 떠감
function emberCard(c,s,v,from=[0,-20]){if(v<0||v>.6)return;const A=[from[0]*s,from[1]*s],pos=u=>qb(A,[-60*s,-130*s],[-205*s,-150*s],out3(clamp(u/.6))),p=pos(v),q=pos(v-.03);
 fire(c,p[0],p[1],v*2,{W:5*s,H:(10+16*Math.min(1,Math.hypot(p[0]-q[0],p[1]-q[1])/(8*s)))*s,ang:upAng(Math.atan2(q[1]-p[1],q[0]-p[0]))-.3,n:1,seed:44,holes:false,glow:.7});c.globalAlpha=1;sparkle4(c,p[0],p[1],6*s,1,'#ffd6c8');}

// ===== 불꽃 2 (레퍼런스 10차: 프레임 그림 분석) — 등뼈 하나 + 위로 올라가는 부피 하나 =====
// 한 주기: 밑동에서 부풀어 오름 → 부피가 등뼈를 타고 위로 → 꼭대기에서 갈고리로 말리며 끊김 → 조각은 초승달로 줄다 연기로 바뀜 → 아래는 가는 띠만 남았다가 다시 부풂
// 그림은 2장씩 붙잡음(step=초당 그림 수). 외곽선 1개 + 안쪽 2겹 + 구멍 1개.
const PAL_FIRE={top:'#ff6a12',base:'#ffd21f',mid:'#ffe86a',core:'#fff7c4',glow:'#ff5a10',hole:null,smoke:['#3b3438','#544c50']};
const PAL_DURIN={top:'#d81f25',base:'#ff4a30',mid:'#8f1020',core:'#16030a',glow:'#ff2a1c',hole:null,smoke:['#2c2630','#474050']};
const _sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
function flame2Path(c,W,H,ph,sd,k,u0,u1,N){ // k=굵기 배율, u0..u1=등뼈 구간
 const L=[],R=[],dir=sd%2?1:-1,bc=ph*1.35-.12; // 부피 중심이 밑동 아래 → 꼭대기 위로
 for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,sx=dir*W*(.55*Math.sin(Math.PI*2*(u*.85-ph))*u+.9*Math.pow(Math.max(0,u-.78)/.22,2)*Math.cos(Math.PI*2*ph)),sy=-H*u,
   du=.01,sx2=dir*W*(.55*Math.sin(Math.PI*2*((u+du)*.85-ph))*(u+du)+.9*Math.pow(Math.max(0,u+du-.78)/.22,2)*Math.cos(Math.PI*2*ph)),tx=sx2-sx,ty=-H*du,tl=Math.hypot(tx,ty)||1,nx=-ty/tl,ny=tx/tl,
   bulge=Math.exp(-Math.pow((u-bc)/.24,2)),nb=Math.exp(-Math.pow((u-(bc-1.35))/.24,2)),taper=Math.sqrt(_sm(0,.1,u))*Math.pow(1-u,.55)*(u1<1?Math.pow(1-i/N,.7):1),w=W*k*taper*(.26+.9*Math.max(bulge,nb));
  L.push([sx+nx*w,sy+ny*w]);R.push([sx-nx*w,sy-ny*w]);}
 const P=L.concat(R.reverse());c.moveTo((P[0][0]+P[P.length-1][0])/2,(P[0][1]+P[P.length-1][1])/2+W*.05*k);
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(i===N){c.lineTo(a[0],a[1]);continue;}c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}c.closePath();return bc;}
function flame2(c,x,y,t,{W=30,H=110,ang=0,seed=1,pal=PAL_FIRE,step=12,rate=1.5,a=1,glow=.5,once=null}={}){if(a<=0||W<1||H<2)return;
 // once=수명(초): 되풀이하지 않고 한 번만 — 부풂 → 부피가 위로 → 끊김 → 가는 띠로 꺼짐 (폭발 · 착탄용)
 const one=once!=null,tq=Math.floor(t*step)/step,ph=one?Math.min(.999,Math.max(0,tq/once)):((tq*rate+seed*.37)%1+1)%1,kk=one?1-_sm(.42,.8,ph):1;if(kk<=.02)return;if(one){H*=1-.5*_sm(.45,1,ph);W*=.55+.45*kk;}const dir=seed%2?1:-1;c.save();c.translate(x,y);c.rotate(ang);
 if(glow){c.globalCompositeOperation='lighter';c.globalAlpha=glow*a;const g=c.createRadialGradient(0,-H*.35,0,0,-H*.35,H*.75);g.addColorStop(0,pal.glow);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-H,-H*1.2,H*2,H*1.6);}
 c.globalCompositeOperation='source-over';c.globalAlpha=a;
 // 끊겨 나간 조각: 초승달로 줄다가 연기 덩이로 바뀜
 const sp=(ph+.42)%1; // 조각의 나이(부피가 꼭대기를 지난 뒤)
 if(sp<.62&&!(one&&ph<.58)){const q=sp/.62,sx=dir*W*(.9-.5*q),sy=-H*(1.02+.34*q);
  if(q<.75){const r=W*.48*(1-q/.75);c.fillStyle=pal.top;c.beginPath();c.moveTo(sx-dir*r*1.1,sy+r*.5);c.quadraticCurveTo(sx-dir*r*.2,sy-r*1.3,sx+dir*r*1.2,sy-r*.5);c.quadraticCurveTo(sx+dir*r*.5,sy-r*.1,sx+dir*r*.7,sy+r*1.3);c.quadraticCurveTo(sx+dir*r*.1,sy-r*.3,sx-dir*r*1.1,sy+r*.5);c.fill();}}
 // 구멍: 부푼 곳 안에서 태어나 위쪽 옆으로 밀려나 가장자리를 뚫음(갈고리가 됨)
 const bc=ph*1.35-.12,hq=_sm(.2,.95,bc);if(hq>0&&hq<1){const u=Math.min(.92,bc+.06),hx=dir*W*(.55*Math.sin(Math.PI*2*(u*.85-ph))*u)-dir*W*(.1+.5*hq),hy=-H*u,r=W*.5*Math.sin(Math.PI*Math.min(1,hq*1.15));
  if(r>1){c.beginPath();c.rect(-H*2,-H*2.4,H*4,H*3.2);c.moveTo(hx+r,hy);c.ellipse(hx,hy,r*.8,r*1.35,dir*.5,0,Math.PI*2);c.clip('evenodd');}}
 const g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,pal.base);g.addColorStop(.75,pal.top);c.fillStyle=g;c.beginPath();flame2Path(c,W,H,ph,seed,kk,0,1,22);c.fill();
 c.fillStyle=pal.mid;c.beginPath();flame2Path(c,W,H,ph,seed,.58*kk,.02,.66,14);c.fill();
 c.fillStyle=pal.core;c.beginPath();flame2Path(c,W,H,ph,seed,.3*kk,.03,.36,10);c.fill();
 c.restore();}
// ===== 불꽃 3 (blaze): 한 덩어리 — 몸통 하나에서 혀 여럿이 **서로 다른 방향**으로 갈라져 나옴 =====
// 따로 그린 불을 겹치지 않음: 몸통과 혀를 한 경로에 담아 겹(겉 → 속 → 심)마다 한 번에 채움 → 이음매 없는 한 실루엣
// 혀마다 박자가 어긋남: 뿌리에서 부피가 흘러나와 늘어남 → 끝이 말림 → 끊겨 초승달로 → 짧게 되돌아옴
function _rib(c,x,y,ang,L,W,{curl=0,s2=0,b=-1,N=11,blunt=0}={}){let px=x,py=y,tipH=ang;const Lp=[],Rp=[];
 for(let i=0;i<=N;i++){const u=i/N,h=ang+curl*u*u+s2*Math.sin(Math.PI*2*u);tipH=h;if(i){px+=L/N*Math.sin(h);py-=L/N*Math.cos(h);}
  const w=W*Math.sqrt(_sm(0,.14,u)+blunt*(1-_sm(0,.14,u)))*Math.pow(1-u,.62)*(b<0?1:.42+.8*Math.exp(-Math.pow((u-b)/.32,2))),nx=Math.cos(h),ny=Math.sin(h);Lp.push([px-nx*w,py-ny*w]);Rp.push([px+nx*w,py+ny*w]);}
 if(c){const P=Lp.concat(Rp.reverse()),M=P.length;c.moveTo((P[0][0]+P[M-1][0])/2,(P[0][1]+P[M-1][1])/2);for(let i=0;i<M;i++){const a=P[i],q=P[(i+1)%M];if(i===N){c.lineTo(a[0],a[1]);continue;}c.quadraticCurveTo(a[0],a[1],(a[0]+q[0])/2,(a[1]+q[1])/2);}c.closePath();}
 return [px,py,tipH];}
function blaze(c,x,y,t,{W=26,H=100,ang=0,n=4,seed=1,pal=PAL_FIRE,step=12,rate=1.3,a=1,glow=.45,once=null,long=false,spread=1}={}){if(a<=0||W<1||H<3)return;
 const one=once!=null,tq=Math.floor(t*step)/step,life=one?Math.min(1,Math.max(0,tq/once)):0,kk=one?1-_sm(.55,1,life):1;if(one&&(tq<0||kk<=.03))return;
 const grow=one?out3(Math.min(1,life/.14)):1,Wb=W*grow*(.5+.5*kk),Lb=(long?H:H*.5)*grow*(.55+.45*kk),sway=.16*Math.sin(Math.PI*2*(tq*rate*.5+seed*.13));
 // 혀의 상태
 const T=[];for(let i=0;i<n;i++){const f=n===1?0:(i+.5)/n-.5,h1=hash(i,seed),h2=hash(i,seed+1),h3=hash(i,seed+2),sgn=f===0?(h1<.5?-1:1):Math.sign(f),
   p=one?Math.min(.999,life*(.8+.5*h1)+.12*h2):((tq*rate*(.8+.45*h1)+h2)%1+1)%1,q=p>.7?(p-.7)/.3:0,g=p<=.7?Math.pow(p/.7,.75):.5-.3*q,
   ur=long?.12+.66*((i+.3+.4*h3)/n):.22+.3*h3,off=long?sgn*(i%2?1:-1):f*2,
   a0=long?(i%2?1:-1)*(.55+.4*h3)*spread:f*2*.95*spread+(h3-.5)*.3,Lt=(long?W*(2.6+1.6*h1):H*(.5+.42*(1-Math.abs(f)*2)+.14*h1))*grow*(.4+.6*kk),
   curl=long?-(i%2?1:-1)*(.2+.5*h2):-Math.sign(a0||sgn)*(.7+.7*h2)*(Math.abs(f)*2)+(h2-.5)*.9,s2=.3*Math.sin(Math.PI*2*(p+h3))*(h1<.5?-1:1);
  T.push({f,p,q,g,ur,off:long?(i%2?1:-1):f*2,a0,Lt,curl,s2,Wt:Wb*(long?.5+.25*h1:.42+.24*h1),b:Math.min(1.1,p/.7*1.1)});}
 c.save();c.translate(x,y);c.rotate(ang);
 if(glow){c.globalCompositeOperation='lighter';c.globalAlpha=glow*a*kk;const R=Math.max(H*.8,W*2.5),g=c.createRadialGradient(0,-Lb*.5,0,0,-Lb*.5,R);g.addColorStop(0,pal.glow);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-R,-Lb*.5-R,R*2,R*2);}
 c.globalCompositeOperation='source-over';c.globalAlpha=a;
 // 몸통 등뼈 위의 뿌리 자리
 const root=(ur,off)=>{const [bx,by,bh]=_rib(null,0,0,sway*.3,Lb*ur,Wb,{curl:sway*ur*ur,N:6}),w=Wb*Math.pow(1-ur,.62)*.55;return [bx+Math.cos(bh)*off*w,by+Math.sin(bh)*off*w,bh];};
 const layer=(kb,lb,kt,lt,pick)=>{c.beginPath();_rib(c,0,Wb*.08*kb,sway*.3,Lb*lb,Wb*kb,{curl:sway,blunt:.5,N:12});T.forEach(g=>{if(pick&&!pick(g))return;const r=root(g.ur*lb,g.off*kb);_rib(c,r[0],r[1],r[2]+g.a0,g.Lt*g.g*lt,g.Wt*kt,{curl:g.curl,s2:g.s2,b:g.b});});};
 // 구멍 하나(몸통 안, 혀 뿌리 쪽으로 밀려 올라감)
 if(!long){const hp=((tq*rate*.6+seed*.21)%1+1)%1,hr=Wb*.2*Math.sin(Math.PI*hp)*kk;if(hr>1.2){const r=root(.25+.4*hp,(hash(3,seed)<.5?-1:1)*.5);c.beginPath();c.rect(-H*3,-H*3,H*6,H*4);c.moveTo(r[0]+hr,r[1]);c.ellipse(r[0],r[1],hr*.75,hr*1.3,sway,0,Math.PI*2);c.clip('evenodd');}}
 const gr=c.createLinearGradient(0,0,0,-(long?H:H*.9));gr.addColorStop(0,pal.base);gr.addColorStop(.8,pal.top);c.fillStyle=gr;layer(1,1,1,1);
 // 끊긴 조각(같은 경로에 담아 한 번에 채움)
 T.forEach(g=>{if(g.q<=0||g.q>=.85)return;const r=root(g.ur,g.off),tip=_rib(null,r[0],r[1],r[2]+g.a0,g.Lt,g.Wt,{curl:g.curl,s2:g.s2,N:6}),d=g.Lt*.3*g.q,sx=tip[0]+Math.sin(tip[2])*d,sy=tip[1]-Math.cos(tip[2])*d-H*.06*g.q,rr=g.Wt*.55*(1-g.q/.85);if(rr<.8)return;
  c.save();c.translate(sx,sy);c.rotate(tip[2]);c.moveTo(-rr,rr*.9);c.quadraticCurveTo(-rr*.9,-rr*.8,rr*.3,-rr*1.5);c.quadraticCurveTo(0,-rr*.2,rr*.9,rr*.6);c.quadraticCurveTo(0,rr*.2,-rr,rr*.9);c.restore();});
 c.fill();
 c.fillStyle=pal.mid;layer(.62,.8,.5,.6);c.fill();
 c.fillStyle=pal.core;layer(.32,.55,.26,.34,g=>Math.abs(g.f)<.26);c.fill();
 c.restore();}
// 두린 불꽃: 전부 toonFire(구멍이 파먹는 덩어리). 길쭉하면(H/W>4.5) 캡슐형
function fire(c,x,y,t,{W=20,H=60,ang=0,n=3,seed=1,rate=2.4,a=1,glow=.4,bend=0,fade=0,blend='source-over',longF=null,holes=1}={}){if(a<=0||W<=.5||H<=2)return;const long=longF!=null?longF:H/W>4.5;
 toonFire(c,x,y,t,{W:W*(long?1.3:1.15),H,ang,seed:Math.abs(Math.round(seed)),rate:rate*.45,a,glow,pal:TF_DURIN,long,bend,fade,blend,holes});}// ===== 불꽃 4 (toonFire, 레퍼런스 11차: 나모 님 리터칭) =====
// 불은 삼각형이 아니라 「둥근 부피 하나」. 모양은 그 부피를 **구멍이 파먹어서** 생긴다.
// 1) 둥근 덩어리(알 · 캡슐)를 칠함 → 2) 위로 흘러가며 커지는 구멍들이 파먹음(가장자리를 뚫으면 혀 · 조각이 남음)
// 3) 안쪽 노랑 · 흰빛은 밑동에 앉은 별도의 불꽃 모양(위로 혀가 갈라짐) — 남은 부피 안에만 칠해짐(source-atop)
const TF_FIRE={out0:'#ffb833',out1:'#ff6f1c',in1:'#ffd04d',in2:'#fff0bd',glow:'#ff6a10'};
const TF_DURIN={out0:'#ff5a3a',out1:'#c4162a',in1:'#ff7a5a',in2:'#16030a',glow:'#ff2a1c'};
const _fr=x=>x-Math.floor(x),_s3=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},_h=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
let _tfo=null;
// 눈물방울(둥근 쪽 = flow 쪽, 뾰족한 쪽 = 밑동 쪽). up=true면 반대로(혀: 둥근 밑동, 뾰족한 끝)
function _drop(o,x,y,r,len,lean,up){const d=up?-1:1;o.moveTo(x+r,y);o.arc(x,y,r,0,Math.PI,!up);o.quadraticCurveTo(x-r*.9+lean*.4,y+d*len*.55,x+lean,y+d*len);o.quadraticCurveTo(x+r*.9+lean*.4,y+d*len*.55,x+r,y);o.closePath();}
function toonFire(c,x,y,t,{W=26,H=100,ang=0,seed=1,pal=TF_FIRE,step=12,rate=1,a=1,glow=.45,once=null,long=false,holes=1,bend=0,fade=0,blend='source-over'}={}){if(a<=0||W<1||H<3)return;if(FIRE_BUDGET.used++>=FIRE_BUDGET.allow)return;
 const tq=Math.floor(t*step)/step,one=once!=null,life=one?tq/once:0;if(one&&(life<0||life>=1))return;
 const grow=one?1-Math.pow(1-Math.min(1,life/.16),3):1,eat=one?1+2.6*_s3(.28,1,life):1,Wg=W*grow,Hg=H*(one?.55+.45*grow:1);
 const m=c.getTransform(),k0=Math.hypot(m.a,m.b),bx=W*1.9+Math.abs(bend)*H*.8,top=H*1.5,bot=W*1.1,k=Math.min(k0,700/(bx*2),700/(top+bot)),pw=Math.ceil(bx*2*k),ph=Math.ceil((top+bot)*k);
 if(!_tfo)_tfo=document.createElement('canvas');if(_tfo.width<pw||_tfo.height<ph){_tfo.width=Math.max(_tfo.width,pw);_tfo.height=Math.max(_tfo.height,ph);}
 const o=_tfo.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.clearRect(0,0,_tfo.width,_tfo.height);o.setTransform(k,0,0,k,bx*k,top*k);
 const ph0=tq*rate,sway=Math.sin(Math.PI*2*(ph0*.45+seed*.17))*.5,bd=u=>bend*Hg*u*u;
 // 1) 부피: 등뼈 위 원 여럿의 합집합(둥근 알 / 길면 캡슐) + 위로 떨어져 나가는 덩이
 o.beginPath();const N=12;for(let i=0;i<=N;i++){const u=i/N,w=long?Wg*(1-.62*u):Wg*Math.sqrt(Math.max(0,1-Math.pow((u-.3)/.7,2)))*(.96+.08*Math.sin(Math.PI*2*(ph0*1.3+u*1.7+seed))),
   cx=bd(u)+sway*Wg*.55*u*u+Wg*.06*Math.sin(Math.PI*2*(ph0*.9+u+seed*.3)),cy=-Hg*.78*u-(long?0:Wg*.05);if(w>.5){o.moveTo(cx+w,cy);o.arc(cx,cy,w,0,Math.PI*2);}}
 for(let i=0;i<(long?0:2);i++){const p=_fr(ph0*(.7+.3*_h(i,seed))+_h(i,seed+1)),u=.78+.32*p,r=Wg*(long?.3:.42)*(1-.5*p),cx=(_h(i,seed+2)-.5)*Wg*1.1+sway*Wg*.6;if(r>.5){o.moveTo(cx+r,-Hg*u);o.arc(cx,-Hg*u,r,0,Math.PI*2);}}
 const g=o.createLinearGradient(0,0,0,-Hg);g.addColorStop(0,pal.out0);g.addColorStop(.55,pal.out1);o.fillStyle=g;o.fill();
 // 2) 구멍: 밑동 근처에서 작게 태어나 위로 흘러가며 커짐, 둥근 쪽이 위 · 뾰족한 쪽이 아래. 가장자리를 뚫으면 혀가 남음
 o.globalCompositeOperation='destination-out';if(!long)o.fillRect(-bx,Wg*.42,bx*2,bot);o.beginPath();const NH=Math.round((long?9:9)*holes);
 for(let i=0;i<NH;i++){const h1=_h(i,seed+5),h2=_h(i,seed+6),h3=_h(i,seed+7),p=_fr(ph0*(.55+.35*h1)+h2),u=(long?.2:.3)+1.05*p,side=i%4===3&&p>.35?(h3-.5)*.4:(i%2?1:-1)*(.62+.55*h3),
   r=Wg*(.02+.8*Math.pow(p,1.25))*(.75+.45*h1)*eat,cx=bd(u*.78)+side*Wg*(long?.8:.95)*(1-.2*u)+sway*Wg*.5*u,cy=-Hg*.78*u;if(r>.4)_drop(o,cx,cy,r,r*(long?2.4:1.7),-side*r*.9,false);}
 o.fill();
 // 3) 안쪽: 밑동에 앉은 불꽃 모양 둘(노랑 · 흰빛), 남은 부피 위에만
 o.globalCompositeOperation='source-atop';
 const tongues=(col,sw,sh,n,sd,ell=true)=>{o.fillStyle=col;o.beginPath();for(let i=0;i<n;i++){const f=n===1?0:i/(n-1)-.5,h1=_h(i,sd),p=_fr(ph0*(1.1+.5*h1)+_h(i,sd+1)),len=Hg*sh*(.55+.45*Math.sin(Math.PI*p))*(1-Math.abs(f)*.7)*(.8+.3*h1)*(one?1-.6*_s3(.4,1,life):1),
   r=Wg*sw*(.42+.18*h1)*(1-Math.abs(f)*.3),cx=f*Wg*sw*1.35+sway*Wg*.3,cy=long?-Wg*.1:-Wg*.18;_drop(o,cx,cy,r,len,(f*1.6+sway*.8+.6*Math.sin(Math.PI*2*(p+h1)))*r*1.6,true);}
  if(ell){o.moveTo(Wg*sw*1.05,long?-Wg*.1:-Wg*.18);o.ellipse(0,long?-Wg*.1:-Wg*.18,Wg*sw*1.05,Wg*sw*(long?1.05:.62),0,0,Math.PI*2);}o.fill();};
 tongues(pal.in1,.8,long?.5:.5,long?2:3,seed+20);tongues(pal.in2,long?.34:.42,long?.55:.34,1,seed+30,!long);
 // 꼬리 쪽 투명화(그라데이션): 머리는 그대로, 꼬리로 갈수록 비침
 if(fade>0){o.globalCompositeOperation='destination-in';const fg=o.createLinearGradient(0,0,0,-Hg);fg.addColorStop(0,'rgba(0,0,0,1)');fg.addColorStop(.35,`rgba(0,0,0,${1-fade*.35})`);fg.addColorStop(1,`rgba(0,0,0,${Math.max(0,1-fade)})`);o.fillStyle=fg;o.fillRect(-bx,-top,bx*2,top+bot);}
 // 합성
 c.save();c.translate(x,y);c.rotate(ang);
 if(glow){c.globalCompositeOperation='lighter';c.globalAlpha=glow*a*(one?1-life:1);const R=Math.max(Hg*.85,Wg*2.6),gg=c.createRadialGradient(0,-Hg*.35,0,0,-Hg*.35,R);gg.addColorStop(0,pal.glow);gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(-R,-Hg*.35-R,R*2,R*2);}
 c.globalCompositeOperation=blend;c.globalAlpha=a;c.drawImage(_tfo,0,0,pw,ph,-bx,-top,bx*2,top+bot);c.restore();}

function fStudy(pal){return (c,t,s)=>{toonFire(c,-95*s,GY(s),t,{W:30*s,H:120*s,seed:1,pal});toonFire(c,-10*s,GY(s),t,{W:16*s,H:62*s,seed:4,pal,rate:1.3});toonFire(c,150*s,-95*s,t,{W:20*s,H:130*s,seed:7,pal,ang:-1.75,long:true,rate:1.3});toonFire(c,110*s,GY(s),(t%.8)-.1,{W:30*s,H:120*s,seed:9,pal,once:.55});return {};};}
// ── 두린 ──
function dClaw(c,t,s,cols){const v=stopT(t,.12,.08),A={from:[-58,-88],to:[54,30],flip:1,seed:3};clawScar(c,s,cols,v,A);
 // 할퀸 자국 셋에서 불꽃이 하나씩 피어올랐다 꺼짐
 if(v>=.03)[-1,0,1].forEach((o,i)=>{const w=v-.03-i*.02,env=out3(clamp(w/.08))*(1-in2(clamp((w-.2)/.22))),u=.42+.12*i;fire(c,lerp(-58,54,u)*s+o*13*s,lerp(-88,30,u)*s-o*12*s,t*1.4+i,{W:9*s,H:34*s*env,ang:.35,n:2,seed:31+i,rate:3,a:clamp(env*3),glow:.3});});
 clawSwipe(c,s,cols,v,A);if(v>=0){if(v<.05)flash(c,0,-26*s,30*s,cols.main,1-v/.05);c.globalAlpha=1;cinders(c,10*s,-20*s,s,v,{n:7,k:.7,up:false});}return {sq:v>=0&&v<.06?.05:0};}
// 곡선 길을 따라가는 불 파동(바람 띠): 머리는 얇고 진함 → 꼬리는 넓게 퍼지며 비침. 구멍은 머리 쪽에서 생겨 꼬리 쪽으로 흘러가며 커짐
function fireGustPath(c,A,B,C,ut,uh,t,{th0=20,th1=80,a=1,seed=1,pal=TF_DURIN,step=12}={}){if(a<=0||uh-ut<.02)return;const tq=Math.floor(t*step)/step,o=off(c,Math.min(A[0],B[0],C[0])-th1,Math.min(A[1],B[1],C[1])-th1,Math.max(A[0],B[0],C[0])+th1,Math.max(A[1],B[1],C[1])+th1),N=36;
 const P=u=>{const v=1-u;return [v*v*A[0]+2*v*u*B[0]+u*u*C[0],v*v*A[1]+2*v*u*B[1]+u*u*C[1]];},T=u=>{const d=[2*(1-u)*(B[0]-A[0])+2*u*(C[0]-B[0]),2*(1-u)*(B[1]-A[1])+2*u*(C[1]-B[1])],l=Math.hypot(...d)||1;return [d[0]/l,d[1]/l];};
 const at=k=>ut+(uh-ut)*k,th=k=>(th1+(th0-th1)*k)*(k>.84?.3+.7*Math.sqrt((1-k)/.16):1);
 const L=[],Rr=[];for(let i=0;i<=N;i++){const k=i/N,p=P(at(k)),d=T(at(k)),n=[-d[1],d[0]],w=th(k),wob=1+.16*Math.sin(k*19+tq*7+seed);L.push([p[0]+n[0]*w*.5*wob,p[1]+n[1]*w*.5*wob]);Rr.push([p[0]-n[0]*w*.5,p[1]-n[1]*w*.5]);}
 o.beginPath();L.concat(Rr.reverse()).forEach(([x,y],i)=>i?o.lineTo(x,y):o.moveTo(x,y));o.closePath();
 const pt=P(ut),ph=P(uh),g=o.createLinearGradient(pt[0],pt[1],ph[0],ph[1]);g.addColorStop(0,rgba(pal.out1,0));g.addColorStop(.45,rgba(pal.out1,.75));g.addColorStop(.85,rgba(pal.out0,1));g.addColorStop(1,rgba(pal.out0,1));o.fillStyle=g;o.fill();
 o.globalCompositeOperation='destination-out';o.fillStyle='#000';o.beginPath();
 for(let i=0;i<11;i++){const h1=_h(i,seed),h2=_h(i,seed+1),h3=_h(i,seed+2),q=_fr(tq*1.2*(.7+.5*h1)+h2),k=1-(.06+.94*q),p=P(at(k)),d=T(at(k)),n=[-d[1],d[0]],w=th(k),off2=(h3-.5)*w*.75,r=w*(.06+.3*Math.pow(q,1.1))*(.6+.8*h1);if(r<.6)continue;
  o.save();o.translate(p[0]+n[0]*off2,p[1]+n[1]*off2);o.rotate(Math.atan2(d[1],d[0]));o.moveTo(r*(2.6+1.4*h2),0);o.ellipse(0,0,r*(2.6+1.4*h2),r*.7,0,0,Math.PI*2);o.restore();}
 o.fill();
 o.globalCompositeOperation='source-atop';o.fillStyle=rgba(pal.in2,.8);o.beginPath();for(let i=0;i<5;i++){const q=_fr(tq*1.5+_h(i,seed+6)),k=.15+.75*_h(i,seed+7),p=P(at(k)),d=T(at(k)),n=[-d[1],d[0]],w=th(k),r=w*.11*(.5+.8*Math.sin(Math.PI*q));if(r<.6)continue;o.save();o.translate(p[0]-n[0]*w*.12,p[1]-n[1]*w*.12);o.rotate(Math.atan2(d[1],d[0]));o.moveTo(r*4.5,0);o.ellipse(0,0,r*4.5,r,0,0,Math.PI*2);o.restore();}o.fill();
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=a;offBlit(c);c.restore();}
// 검은 스피드라인: 곧은 선, 가운데가 굵고 양 끝은 그라데이션으로 투명
function inkSpeed(c,x,y,ang,L,w,a){if(a<=0||L<=1)return;c.save();c.translate(x,y);c.rotate(ang);const g=c.createLinearGradient(-L/2,0,L/2,0);g.addColorStop(0,'rgba(7,2,5,0)');g.addColorStop(.35,`rgba(7,2,5,${.9*a})`);g.addColorStop(.7,`rgba(7,2,5,${.9*a})`);g.addColorStop(1,'rgba(7,2,5,0)');
 c.fillStyle=g;c.beginPath();c.moveTo(-L/2,0);c.quadraticCurveTo(0,-w,L/2,0);c.quadraticCurveTo(0,w*.6,-L/2,0);c.fill();c.restore();}
// 앞으로 밀려가는 불의 벽(띠): 띠는 거의 세로로 서 있고 오른쪽으로 쓸고 감. 앞 가장자리(오른쪽)가 밝고, 뒤(왼쪽)로 갈수록 비치며 구멍이 뒤로 흘러가며 커짐
function fireFront(c,cx,cy,rot,hl,th,t,{a=1,seed=1,pal=TF_DURIN,step=12,bow=.18}={}){if(a<=0||hl<2||th<2)return;const tq=Math.floor(t*step)/step,FR=1.3*(hl+th*(1+bow)),o=off(c,cx-FR,cy-FR,cx+FR,cy+FR),N=30;
 const fx=y=>{const k=y/hl;return th*bow*(1-k*k)+th*.06*Math.sin(k*7+tq*9+seed);},tw=y=>th*Math.sqrt(Math.max(0,1-Math.pow(y/hl,2)))*(1+.18*Math.sin(y/hl*11-tq*8+seed));
 o.save();o.translate(cx,cy);o.rotate(rot);
 o.beginPath();for(let i=0;i<=N;i++){const y=-hl+2*hl*i/N;o.lineTo(fx(y),y);}for(let i=N;i>=0;i--){const y=-hl+2*hl*i/N;o.lineTo(fx(y)-tw(y),y);}o.closePath();
 const g=o.createLinearGradient(-th,0,th*bow,0);g.addColorStop(0,rgba(pal.out1,0));g.addColorStop(.45,rgba(pal.out1,.75));g.addColorStop(.82,rgba(pal.out0,1));g.addColorStop(1,rgba(pal.out0,1));o.fillStyle=g;o.fill();
 o.globalCompositeOperation='destination-out';o.fillStyle='#000';o.beginPath();
 for(let i=0;i<8;i++){const h1=_h(i,seed),h2=_h(i,seed+1),h3=_h(i,seed+2),q=_fr(tq*1.3*(.7+.5*h1)+h2),y=(h3*2-1)*hl*.85,w=tw(y),x=fx(y)-w*(.3+.85*q),r=th*(.08+.3*Math.pow(q,1.1))*(.6+.8*h1);if(r<.6||w<2)continue;
  o.moveTo(x+r*(1.4+.6*h2),y);o.ellipse(x,y,r*(1.4+.6*h2),r*(.8+.4*h3),0,0,Math.PI*2);}
 o.fill();
 o.globalCompositeOperation='source-atop';o.fillStyle=rgba(pal.in2,.8);o.beginPath();for(let i=0;i<6;i++){const q=_fr(tq*1.6+_h(i,seed+6)),y=(_h(i,seed+7)*2-1)*hl*.7,w=tw(y),x=fx(y)-w*.38,r=th*.05*(.5+.8*Math.sin(Math.PI*q));if(r<.5)continue;o.moveTo(x+r*5,y);o.ellipse(x,y,r*5,r,0,0,Math.PI*2);}o.fill();
 o.restore();c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=a;offBlit(c);c.restore();}
function dWing(c,t,s,cols){const HIT=.2,te=stopT(t,HIT,.27),sw=out3(clamp((t-.04)/.22)),Ra=te<0?1:1-in2(clamp((te-.12)/.32)),sp=te<0?0:out3(clamp(te/.5));
 // 검은 불꽃의 날개(전체): 거의 세로로 선 불의 벽이 왼쪽에서 오른쪽으로 쓸고 감 + 뒤에 가로 검은 스피드라인. 쓸고 난 뒤엔 두꺼워지며 옅어짐
 const ROT=.31,HL=102*s,X1=103*s,Y=-31*s,X0=-170*s,x=lerp(X0,X1,sw)+18*s*sp;
 if(Ra>0)for(let i=0;i<8;i++){const h1=hash(i,221),h2=hash(i,222),y=(-125+i*25+(h1-.5)*12)*s,ex=x+Math.tan(ROT)*(Y-y)-(20+30*h2)*s,L=(120+160*hash(i,223))*s*(.35+.65*sw);
   inkSpeed(c,ex-L/2,y,0,L,(3+5*hash(i,224))*s,Ra*clamp(sw*3)*(1-.6*sp));}
 if(Ra>0&&sw>.02)fireFront(c,x,Y,ROT,HL*(.7+.3*sw),(58+24*(1-sw)+40*sp)*s,t,{a:.92*Ra,seed:210});
 if(te<0)return {};
 [-68,0,68].forEach((x,i)=>dBurst(c,x*s,GY(s)-8*s,s,te-.03*i,i===1?.85:.6,true,i*5+1,.6));
 emberCard(c,s,te-.28);
 return {sq:te<.08?.06:0,shake:[Math.exp(-10*te)*Math.sin(te*80)*4*s,0]};}
function dCinder(c,t,s,cols){let sq=0;const ca=Math.cos(1.2),sa=Math.sin(1.2);
 // 잿빛 소나기(전체): 불티가 떨어지며 가는 불꽃으로 늘어남 → 닿으면 작은 불꽃이 솟았다 꺼짐 · 뒤에 잿빛 연기
 const ORD=[3,7,0,5,8,1,6,2,4];let acc=.04;const T0=ORD.map((_,i)=>{const g=acc;acc+=.012+.085*Math.pow(hash(i,91),1.6);return g;});
 // 떨어지는 간격 · 순서 불규칙: 몰렸다가 비었다가
 for(let i=0;i<9;i++){const t0=T0[i],x1=(-120+ORD[i]*30+(hash(i,82)-.5)*18)*s,onT=Math.abs(x1)<22*s,y1=onT?(-36+hash(i,83)*40)*s:GY(s),v=t-t0;if(v<0)continue;
  if(v<.1){const u=v/.1,d=190*s*(1-u),x=x1-ca*d,y=y1-sa*d;brushStroke(c,[[x-ca*60*s,y-sa*60*s],[x,y]],{w:9*s,alpha:.55,cols:{core:ASH[1],main:ASH[1],deep:ASH[0]},head:'sharp',tail:'sharp',belly:.8,core:.3,glow:1});
   fire(c,x,y,t*2+i,{W:4.6*s,H:(26+48*u)*s,ang:upAng(1.2+Math.PI),n:1,seed:300+i,holes:false,glow:.5});}
  else{const w=v-.1;if(w>.36)continue;const env=out3(clamp(w/.06))*(1-in2(clamp((w-.14)/.2)));
   if(w<.05)flash(c,x1,y1,18*s,'#ff5a40',1-w/.05);c.globalAlpha=1;fire(c,x1,y1+3*s,t*1.5+i,{W:9*s,H:36*s*env,n:2,seed:310+i,rate:3.2,a:clamp(env*3),bot:.3,glow:.3});cinders(c,x1,y1,s,w,{n:3,k:.5,seed:70+i});if(onT&&w<.06)sq=.04;}}
 c.globalCompositeOperation='source-over';return {sq};}
function dComet(c,t,s,cols){const HIT=.44,te=stopT(t,HIT,.32),from=[-195*s,-180*s],to=[-6*s,GY(s)-6*s],F=.13,an=Math.atan2(to[1]-from[1],to[0]-from[0]);
 // 낙성의 불길(전체 180%, 무거움): 하늘에 반대 온도 빛점 → 불덩이 하나가 사선 낙하(머리가 밑동, 혀가 뒤로 늘어지고 먹 꼬리가 검게 끊김) → 검은 심 폭발 · 먹 붓자국 · 연기
 if(t<HIT-F){const u=clamp(t/(HIT-F-.02));sparkle4(c,from[0]+34*s,from[1]+30*s,(6+22*u)*s,u,'#7fd8ff');flash(c,from[0]+34*s,from[1]+30*s,34*s*u,'#7fd8ff',.5*u);c.globalAlpha=1;return {};}
 const pos=tt=>{const u=clamp((tt-(HIT-F))/F);return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];};
 if(te<.12){const tc=Math.min(t,HIT),fade=te<0?1:1-te/.12,Q=[];for(let i=0;i<=14;i++)Q.push(pos(tc-.1*(1-i/14)));
  calli(c,Q,{w:50*s,alpha:.9*fade,ink:true,inkCol:'#070205',peak:.85,split:.5,bristles:3,seed:41});
  const p=pos(tc),u=clamp((tc-(HIT-F))/F);fire(c,p[0],p[1],t*1.4,{W:23*s,H:(60+120*u)*s*fade,ang:upAng(an+Math.PI),n:3,seed:410,rate:3,a:clamp(fade*2),bot:.9,glow:.5});
  if(te<0){c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,214,200,.9)';c.lineWidth=2*s;c.beginPath();c.arc(p[0],p[1],22*s,an-1.1,an+1.1);c.stroke();c.restore();}}
 if(te<0)return {};
 const sa=te<.1?te/.1:1-in2(clamp((te-.6)/.5));c.save();c.globalAlpha=.7*sa;c.fillStyle='#070205';c.beginPath();c.ellipse(to[0],GY(s),78*s,14*s,0,0,TAU);c.fill();c.restore();
 groundCloud(c,to[0],s,te-.1,.95,ASH);
 if(te<.55)fireSwirl(c,to[0],GY(s),(50+170*out3(te/.55))*s,s,1-in2(te/.55),-te*4,{seed:9,w:9,n:4});
 [-55,55].forEach((x,i)=>dBurst(c,to[0]+x*s,to[1],s,te-.05-.03*i,.7,true,i*9+2));dBurst(c,to[0],to[1],s,te,1.9,true,5);
 SEED.chips.slice(0,12).forEach(p=>{const a=1-in2(te/.7);if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#2a1c22';c.translate(to[0]+p.vx*s*te*.9,to[1]+p.vy*s*te*.5-70*s*te+300*s*te*te);c.rotate(p.r+te*8);c.fillRect(-p.s*s*.7,-p.s*s*.35,p.s*s*1.4,p.s*s*.7);c.restore();});
 emberCard(c,s,te-.34,[-6,40]);
 return {sq:te<.12?.1:0,shake:[Math.exp(-8*te)*Math.sin(te*80)*5*s,Math.exp(-8*te)*Math.sin(te*90)*9*s]};}
function dEmber(c,t,s,cols){const T0=.06,v=t-T0;if(v<0)return {};
 // 타다 남은 불티(전체 30% · 균열 1): 투사체 없이 발밑에서 불이 일어나 잠깐 타고 꺼짐 → 균열 표식
 fire(c,0,GY(s)+2*s,v,{W:24*s,H:78*s*out3(clamp(v/.1))*(1-.35*in2(clamp((v-.4)/.3))),seed:52,rate:2.8,a:1-in2(clamp((v-.5)/.22)),glow:.4});
 cinders(c,0,GY(s)-20*s,s,v-.08,{n:5,k:.6,seed:55});crackMark(c,0,-52*s,s,v-.12,{n:1,seed:4});return {sq:v<.06?.03:0};}
// 원형 파동에 불 레이어를 덧씌움: 띠(앞 가장자리 밝음 → 안쪽으로 비침)를 칠하고, 안쪽으로 흘러가며 커지는 구멍이 뒤쪽을 파먹어 불결로 만듦
function fireWave(c,cx,cy,R,th,a0,a1,t,{pal=TF_DURIN,a=1,seed=1,sq=.8,step=12}={}){if(a<=0||R<=th*.3)return;const tq=Math.floor(t*step)/step,o=off(c,cx-R*1.3,cy-R*1.3,cx+R*1.3,cy+R*1.3);
 o.save();o.translate(cx,cy);o.scale(1,sq);const r0=Math.max(1,R-th);
 o.beginPath();o.arc(0,0,R,a0,a1);o.arc(0,0,r0,a1,a0,true);o.closePath();
 const g=o.createRadialGradient(0,0,r0,0,0,R);g.addColorStop(0,rgba(pal.out1,0));g.addColorStop(.5,rgba(pal.out1,.7));g.addColorStop(.85,rgba(pal.out0,1));g.addColorStop(1,rgba(pal.out0,1));o.fillStyle=g;o.fill();
 o.globalCompositeOperation='destination-out';o.fillStyle='#000';o.beginPath();const n=Math.round(9*(a1-a0));
 for(let i=0;i<n;i++){const h1=_h(i,seed),h2=_h(i,seed+1),h3=_h(i,seed+2),p=_fr(tq*1.3*(.7+.5*h1)+h2),th0=a0+(a1-a0)*(i+.8*h3)/n,rr=R-th*(.3+.9*p)+th*.25*(h3-.5),r=th*(.12+.55*Math.pow(p,1.1))*(.6+.8*h2);if(r<.6)continue;
  o.save();o.translate(Math.cos(th0)*rr,Math.sin(th0)*rr);o.rotate(th0-Math.PI/2+(h1-.5)*.6);o.moveTo(r,-r*.2);o.ellipse(0,-r*.2,r,r*(1.3+.9*h3),0,0,Math.PI*2);o.restore();}
 o.fill();
 o.globalCompositeOperation='source-atop';const m=Math.round(6*(a1-a0));o.fillStyle=rgba(pal.in2,.85);o.beginPath();for(let i=0;i<m;i++){const th0=a0+(a1-a0)*(i+_h(i,seed+4))/m,p=_fr(tq*1.8+_h(i,seed+5)),r=th*.16*(.5+.8*Math.sin(Math.PI*p));o.save();o.translate(Math.cos(th0)*(R-th*.42),Math.sin(th0)*(R-th*.42));o.rotate(th0-Math.PI/2);_drop(o,0,0,r,r*2.4,0,false);o.restore();}o.fill();
 o.restore();c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=a;offBlit(c);c.restore();}
function dFurnace(c,t,s,cols){let sq=0;const cx=-178*s,cy=-8*s,beat=[.08,.3],pul=beat.reduce((m,b)=>Math.max(m,t>b-.05&&t<b+.2?Math.sin(Math.PI*clamp((t-b+.05)/.25)):0),0);
 // 용광로의 맥동(전체 45% · 다음 카드 비용 -1): 검은 불의 심이 두 번 뛰고, 뛸 때마다 먹 호 위로 불 레이어가 덧씌워진 파동이 전장을 훑음
 const oa=clamp(t/.06)*(1-clamp((t-.62)/.15));
 beat.forEach((t0,i)=>{const v=t-t0;if(v<0||v>.5)return;const u=v/.5,R=(34+330*out3(u))*s,a=1-in2(u),Q=[];for(let k=0;k<=24;k++){const an=-.85+1.7*k/24;Q.push([cx+Math.cos(an)*R,cy+Math.sin(an)*R*.8]);}
  calli(c,Q,{w:(30-20*u)*s,alpha:.8*a,ink:true,inkCol:'#070205',peak:.5,split:.4,bristles:3,seed:30+i});
  fireWave(c,cx,cy,R+6*s,(46-18*u)*s,-.85,.85,t,{a:a*.95,seed:60+i*9});
  dBurst(c,0,-16*s,s,v-.1,.45,false,i*7+3);if(v>.1&&v<.17)sq=.04;});
 voidOrb(c,cx,cy,(15+9*pul)*s*oa,t,oa,3);
 {const v=t-.62;if(v>0&&v<.5){const u=out3(v/.5),p=qb([0,-16*s],[-80*s,40*s],[-200*s,70*s],u);flash(c,p[0],p[1],12*s,'#ff8a70',.9*(1-u*.3));c.globalAlpha=1;sparkle4(c,p[0],p[1],8*s,1,'#ffd6c8');}}
 return {sq};}
function dHand(c,t,s,cols){const HIT=.22,te=stopT(t,HIT,.2),dn=out3(clamp((t-.06)/.16)),Ra=te<0?1:1-in2(clamp((te-.12)/.2));
 // 공명하는 손(전체 45% · 연계): 보이지 않는 손이 덮어 누름 → 바닥 소용돌이가 같은 간격으로 울리고, 한 번 더 울림
 const fin=i=>{const tip=lerp(-170,58,dn)*s,x0=(-78+i*50)*s,x1=(-48+i*32)*s,yt=tip-Math.abs(i-1.5)*14*s;return [[x0,-190*s],[lerp(x0,x1,.5)+(i-1.5)*10*s,lerp(-190*s,yt,.55)],[x1,yt]];};
 if(te<0)return {};
 [0,.07,.14,.34,.41].forEach((d,i)=>{const v=te-d;if(v<0||v>.42)return;fireSwirl(c,-8*s,GY(s),(26+150*out3(v/.42))*s,s,(1-in2(v/.42))*(i<3?1:.8),v*4+i,{seed:40+i,w:i<3?5:3.6,ink:i===0||i===3});});
 dBurst(c,-8*s,GY(s)-8*s,s,te,.8,false,3);dBurst(c,-8*s,GY(s)-8*s,s,te-.34,.5,false,8);
 return {sq:te<.08?.07:te>.34&&te<.4?.03:0,shake:[0,Math.exp(-9*te)*Math.sin(te*80)*6*s]};}
// 게임 빌드의 두린 날개(dist/toon-fire.js · durinWing) 그대로 옮김: 등 뒤에서 돋는 각진 M자 · 검은 팔뼈 · 와인-보라 막 · 아래 물결 가장자리만 빛
function _qp(x0,y0,cx,cy,x1,y1,n){const P=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;P.push([v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1]);}return P;}
function gameWing(c,ox,oy,t,s,{big=false,hold=.25}={}){if(KIT.noWing)return;const sm=_s3,OPEN=.24,DOWN=OPEN+.16,UP=DOWN+.18,END=UP+hold,FADE=END+.2;if(t>FADE||t<0)return;
 const K={fold:{w:[.12,-.34],t:[.2,-.52],f1:[.18,-.22],f2:[.13,-.06],f3:[.08,.08],b:[.04,.2]},open:{w:[.4,-.44],t:[1.32,.1],f1:[1.04,.4],f2:[.74,.48],f3:[.44,.44],b:[.07,.3]},down:{w:[.44,-.26],t:[1.18,.46],f1:[.88,.64],f2:[.6,.62],f3:[.34,.5],b:[.07,.32]}};
 const mix=(A,B,k)=>Object.fromEntries(Object.keys(A).map(n=>[n,[A[n][0]+(B[n][0]-A[n][0])*k,A[n][1]+(B[n][1]-A[n][1])*k]]));
 const sh=t<OPEN?mix(K.fold,K.open,out3(t/OPEN)):t<DOWN?mix(K.open,K.down,sm(OPEN,DOWN,t)):t<UP?mix(K.down,K.open,sm(DOWN,UP,t)):K.open;
 const rim={core:'#e6b8ff',main:'#a040e0',deep:'#3a0c58'},a=sm(0,.06,t)*(1-sm(END,FADE,t)),L=(big?104:80)*s;
 c.save();c.translate(ox,oy);
 for(const side of [-1,1]){const S=([x,y])=>[side*(x*L+4*s),-34*s+y*L],root=S([0,0]),w=S(sh.w),tp=S(sh.t),f1=S(sh.f1),f2=S(sh.f2),f3=S(sh.f3),base=S(sh.b);
  const c1=[root[0]+side*.04*L,w[1]-.06*L],c2=[(w[0]+tp[0])/2+side*.04*L,(w[1]+tp[1])/2-.1*L];
  const cave=(p,q,k=.3)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;return [mx+(w[0]-mx)*k,my+(w[1]-my)*k];};
  const trail=()=>{c.moveTo(...tp);c.quadraticCurveTo(...cave(tp,f1),...f1);c.quadraticCurveTo(...cave(f1,f2),...f2);c.quadraticCurveTo(...cave(f2,f3),...f3);c.quadraticCurveTo(...cave(f3,base,.2),...base);};
  const path=()=>{c.beginPath();c.moveTo(...root);c.quadraticCurveTo(...c1,...w);c.quadraticCurveTo(...c2,...tp);trail();c.closePath();};
  c.save();const g=c.createRadialGradient(root[0],root[1],0,root[0],root[1],L*1.25);g.addColorStop(0,'rgba(40,6,36,0)');g.addColorStop(.2,'rgba(46,8,42,.08)');g.addColorStop(.45,'rgba(58,12,62,.5)');g.addColorStop(1,'rgba(84,24,116,.74)');
  c.globalAlpha=a;c.fillStyle=g;path();c.fill();
  const lg=c.createLinearGradient(base[0],base[1],tp[0],tp[1]);lg.addColorStop(0,'rgba(170,80,240,0)');lg.addColorStop(.35,'rgba(170,80,240,1)');lg.addColorStop(1,'rgba(170,80,240,1)');
  const lg2=c.createLinearGradient(base[0],base[1],tp[0],tp[1]);lg2.addColorStop(0,'rgba(214,150,255,0)');lg2.addColorStop(.35,'rgba(214,150,255,1)');lg2.addColorStop(1,'rgba(214,150,255,1)');
  c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
  c.globalAlpha=.2*a;c.lineWidth=9*s;c.strokeStyle=lg;c.beginPath();trail();c.stroke();c.globalAlpha=.38*a;c.lineWidth=3.4*s;c.beginPath();trail();c.stroke();c.globalAlpha=.6*a;c.lineWidth=1.3*s;c.strokeStyle=lg2;c.beginPath();trail();c.stroke();c.restore();
  for(const p of [f1,f2,f3])inkStroke(c,[w,[(w[0]+p[0])/2,(w[1]+p[1])/2+.02*L],p],{w:2.6*s,alpha:a*.9,color:'#0c0310',head:'sharp',tail:'soft',belly:.2});
  const arm=[..._qp(root[0],root[1],c1[0],c1[1],w[0],w[1],8),..._qp(w[0],w[1],c2[0],c2[1],tp[0],tp[1],12).slice(1)];
  inkStroke(c,arm,{w:9*s*(big?1.15:1),alpha:a,color:'#0a020c',head:'sharp',tail:'soft',belly:.35});
  brushStroke(c,arm.map(([x,y])=>[x,y-1.6*s]),{w:1.8*s,alpha:a*.45,cols:rim,tail:'soft',head:'sharp',belly:.3,glow:0,core:0});
  inkStroke(c,[w,[w[0]+side*.02*L,w[1]-.09*L],[w[0]-side*.03*L,w[1]-.13*L]],{w:4*s,alpha:a,color:'#0a020c',head:'sharp',tail:'soft',belly:.3});}
 c.restore();}
function dUlt(c,t,s,cols){const HIT=.66,te=stopT(t,HIT,.32),F=.12,O=[-190*s,-14*s],x1=-4*s;
 // 방향 유지: 게임에 빌드된 두린 날개(toon-fire.js durinWing, big) → 불기둥 → 불기둥 하나 → 검은 심 폭발 · 먹 붓자국 (전체)
 const sp=out3(clamp((t-.04)/.24)),fl=1+.14*Math.sin(clamp((t-.28)/.3)*TAU),wa=te<0?1:1-clamp((te-.05)/.3);
 gameWing(c,O[0],O[1],t,s,{big:true,hold:.85});
 if(t>HIT-F&&te<.34){const u=clamp((t-(HIT-F))/F),y=lerp(-200*s,GY(s),u),fade=te<0?1:1-in2(clamp((te-.12)/.22));
  calli(c,[[x1+2*s,y-210*s],[x1-1*s,y-90*s],[x1,y]],{w:54*s*fade,alpha:.9*fade,ink:true,inkCol:'#070205',peak:.9,split:.3,bristles:3,seed:71});
  fire(c,x1,y,t*1.6,{W:(26+8*(te<0?0:1))*s*(.4+.6*fade),H:(120+150*u)*s*(.3+.7*fade),n:3,seed:700,rate:3.2,a:clamp(fade*3),bot:.3,glow:.5});}
 if(te<0)return {};
 const sa=te<.1?te/.1:1-in2(clamp((te-.6)/.5));c.save();c.globalAlpha=.7*sa;c.fillStyle='#070205';c.beginPath();c.ellipse(x1,GY(s),96*s,16*s,0,0,TAU);c.fill();c.restore();
 groundCloud(c,x1,s,te-.1,1.25,ASH);
 [0,.08].forEach((d,i)=>{const v=te-d;if(v<0||v>.55)return;fireSwirl(c,x1,GY(s),(56+200*out3(v/.55))*s,s,1-in2(v/.55),(i?1:-1)*v*4,{seed:12+i,w:10-3*i,ink:!i,n:4});});
 cinders(c,x1,GY(s)-30*s,s,te,{n:22,k:1.5,seed:75});
 [-120,120,-60,60].forEach((x,i)=>dBurst(c,x1+x*s,GY(s)-8*s,s,te-.04-.03*i,.8,true,i*5+2));dBurst(c,x1,GY(s)-8*s,s,te,2.1,true,9);
 return {sq:te<.12?.11:0,shake:[Math.exp(-7*te)*Math.sin(te*80)*6*s,Math.exp(-7*te)*Math.sin(te*90)*10*s]};}

// ── 야호다 ──
function jKick(c,t,s,cols){const K=[[.08,-.55,-34,1],[.2,.5,-8,1],[.34,-.08,-24,1.5]];let sq=0,push=0;
 // 기습(단일 100%): 짧고 굵은 발차기 호 셋 — 각도가 제각각, 마지막 한 발이 크고 히트스톱
 K.forEach(([t0,ang,y,k],i)=>{const v=i===2?stopT(t,t0,.1):t-t0;if(v<-.06||v>.36)return;const G={cx:-50*s,cy:y*s,rx:58*k*s,ry:34*k*s,tilt:ang},sw=out3(clamp((v+.06)/.07)),eat=v<0?0:in2(clamp((v-.02)/.16)),a0=-2.3,a1=a0+2.4*sw,b0=a0+(a1-a0)*eat,Ra=v<0?1:1-in2(clamp((v-.1)/.12));
  if(Ra>0&&a1-b0>.15){calli(c,arcP(G,b0,a1,26,.95),{w:26*k*s,alpha:.55*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.78,split:.3,bristles:6,seed:80+i});calli(c,arcP(G,b0,a1,26),{w:20*k*s,alpha:Ra,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.78,split:.3,bristles:6,seed:80+i,core:.7,glow:1.6,solid:true});}
  if(v>=0){const p=ellPt(G,a0+2.4,1);if(v<.05)flash(c,p[0],p[1],26*k*s,'#ffffff',1-v/.05);c.globalAlpha=1;
   if(v<.14){const a=1-v/.14;for(let j=0;j<3;j++){const an=ang+.1+(j-1)*.55,L=(22+12*hash(j,i))*k*s*out3(clamp(v/.03));brushStroke(c,[[p[0],p[1]],[p[0]+Math.cos(an)*L,p[1]+Math.sin(an)*L]],{w:6*k*s,alpha:a,cols:{core:'#fff',main:TEAL,deep:TEAL},head:'soft',tail:'sharp',belly:.2,glow:1.3,pow:.6});}}
   for(let j=0;j<3;j++){const vv=v-j*.02;if(vv>0)sparkle4(c,p[0]+(hash(j,i+3)-.5)*40*s,p[1]+(hash(j,i+6)-.5)*30*s,6*s*(1-clamp(vv/.2)),1-clamp(vv/.2),j%2?TEAL:'#ffffff');}
   if(v<.06){sq=Math.max(sq,.035*k);push=Math.max(push,5*k*s*(1-v/.06));}}});
 return {sq,push};}
function jDart(c,t,s,cols){const T0=.06,HIT=.13,from=[-175*s,-44*s],to=[2*s,-32*s],an=Math.atan2(to[1]-from[1],to[0]-from[0]);if(t<T0)return {};
 // 독 묻은 다트(단일 110% · 균열 2): 아주 작은 곧은 바늘 → 꽂혀 떨림 → 독 얼룩이 흘러내리고 균열 표식 둘
 const u=clamp((t-T0)/(HIT-T0)),x=lerp(from[0],to[0],u),y=lerp(from[1],to[1],u),v=t-HIT,stuck=v>=0,wob=stuck?Math.sin(v*70)*Math.exp(-9*v)*.25:0,na=stuck?1-clamp((v-.5)/.15):1;
 if(!stuck){c.save();c.translate(x,y);c.rotate(an);c.globalCompositeOperation='lighter';const g=c.createLinearGradient(-60*s,0,0,0);g.addColorStop(0,rgba(TEAL,0));g.addColorStop(1,rgba(TEAL,.9));c.fillStyle=g;c.beginPath();c.moveTo(-60*s,0);c.lineTo(0,-1.6*s);c.lineTo(0,1.6*s);c.fill();c.restore();}
 if(na>0){c.save();c.translate(x,y);c.rotate(an+wob);c.globalAlpha=na;c.strokeStyle='#ffffff';c.lineWidth=1.6*s;c.beginPath();c.moveTo(-20*s,0);c.lineTo(6*s,0);c.stroke();c.fillStyle=cols.main;c.beginPath();c.moveTo(-20*s,0);c.lineTo(-27*s,-4*s);c.lineTo(-24*s,0);c.lineTo(-27*s,4*s);c.fill();c.restore();}
 if(stuck){if(v<.05)flash(c,to[0],to[1],16*s,'#ffffff',1-v/.05);c.globalAlpha=1;
  if(v<.14){const a=1-v/.14,sz=11*s*out3(clamp(v/.03));[an+.8,an-.8].forEach(r=>brushStroke(c,[[to[0]-Math.cos(r)*sz,to[1]-Math.sin(r)*sz],[to[0]+Math.cos(r)*sz,to[1]+Math.sin(r)*sz]],{w:3.4*s,alpha:a,cols:{core:'#fff',main:TEAL,deep:TEAL},head:'sharp',tail:'sharp',glow:1.3}));}
  // 독 얼룩: 셀 두 톤 덩이가 번지고 방울이 흘러내림
  const pa=clamp(v/.08)*(1-clamp((v-.7)/.3)),pr=(6+8*out3(clamp(v/.2)))*s;if(pa>0){c.save();c.globalAlpha=.9*pa;[[0,0,1],[-.7,.3,.6],[.6,.4,.7],[.1,-.5,.5]].forEach(([dx,dy,k])=>{c.fillStyle='#0f6f66';c.beginPath();c.arc(to[0]+8*s+dx*pr,to[1]+4*s+dy*pr,pr*k,0,TAU);c.fill();});[[0,0,.7],[.5,.35,.45]].forEach(([dx,dy,k])=>{c.fillStyle=TEAL;c.beginPath();c.arc(to[0]+7*s+dx*pr,to[1]+2*s+dy*pr,pr*k,0,TAU);c.fill();});
   for(let i=0;i<3;i++){const dv=v-.12-i*.09;if(dv<0)continue;const dy=Math.min(60*s,160*s*dv*dv+10*s*dv);c.fillStyle=i%2?TEAL:'#0f6f66';c.beginPath();c.ellipse(to[0]+(4+i*6)*s,to[1]+10*s+dy,1.8*s,3.4*s,0,0,TAU);c.fill();}c.restore();}
  crackMark(c,-2*s,-58*s,s,v-.1,{n:2,seed:7});}
 return {sq:stuck&&v<.05?.03:0};}
function gear(c,x,y,R,sq,rot,a,col,n){if(a<=0)return;c.save();c.translate(x,y);c.scale(1,sq);c.rotate(rot);c.globalCompositeOperation='lighter';c.strokeStyle=rgba(col,a);c.lineWidth=3;c.lineJoin='round';c.beginPath();for(let i=0;i<n*4;i++){const an=i/(n*4)*TAU,rr=(i%4<2)?R:R*.84;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);}c.closePath();c.stroke();c.beginPath();c.arc(0,0,R*.6,0,TAU);c.stroke();c.restore();}
function jUlt(c,t,s,cols){const a=clamp(t/.2)*(1-clamp((t-1.3)/.25));if(a<=0)return {};const y=GY(s),up=out3(clamp(t/.5));
 // 필살기(지원, 방향 유지): 발밑에 톱니 두 겹이 맞물려 돌고, 분홍 · 청록 기운이 몸을 감아 오름
 gear(c,0,y,74*s,.26,t*1.6,a,cols.main,10);gear(c,0,y,48*s,.26,-t*2.4-.2,a*.9,TEAL,8);
 c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,-10*s,0,0,-10*s,70*s);g.addColorStop(0,rgba(cols.main,.22*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(0,-10*s,70*s,0,TAU);c.fill();c.restore();
 for(let r=0;r<2;r++){const col=r?TEAL:cols.main;let prev=null;for(let i=0;i<=60;i++){const u=i/60;if(u>up)break;const ang=u*TAU*2.2+r*Math.PI+t*4,x=Math.cos(ang)*(48-12*u)*s,yy=y-u*150*s,front=Math.sin(ang)>0;
   if(prev){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(front?mixW(col,.3):col,a*(front?.95:.3)*(1-.5*u));c.lineWidth=(front?4:1.6)*s*(1-.4*u);c.lineCap='round';c.beginPath();c.moveTo(...prev);c.lineTo(x,yy);c.stroke();c.restore();}prev=[x,yy];}}
 twinkles(c,0,-30*s,s,t-.2,{n:14,R:80,seed:1500,span:.9});return {};}

// ── 시틀라리 ──
function obsShard(c,x,y,ang,L,w,a,cols){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;c.fillStyle=OBSD;c.beginPath();c.moveTo(-L*.45,0);c.lineTo(-L*.1,-w*.5);c.lineTo(L*.55,0);c.lineTo(-L*.05,w*.5);c.closePath();c.fill();
 c.fillStyle=rgba(cols.main,.6);c.beginPath();c.moveTo(-L*.45,0);c.lineTo(-L*.1,-w*.5);c.lineTo(L*.55,0);c.lineTo(-L*.02,-w*.06);c.closePath();c.fill();
 c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=Math.max(.7,w*.09);c.beginPath();c.moveTo(-L*.1,-w*.5);c.lineTo(L*.55,0);c.stroke();c.restore();}
function obsHit(c,x,y,s,cols,v,k=1,dir=0){if(v<0)return;if(v<.05)flash(c,x,y,22*k*s,cols.main,1-v/.05);c.globalAlpha=1;
 for(let i=0;i<Math.round(6*k);i++){const an=dir+(hash(i,101)-.5)*2.6,sp=(110+120*hash(i,102))*k*s,px=x+Math.cos(an)*sp*v,py=y+Math.sin(an)*sp*v+320*s*v*v,a=1-clamp((v-.2)/.25);obsShard(c,px,py,an+v*9*(hash(i,103)-.5),(7+6*hash(i,104))*k*s,(3+2*hash(i,105))*k*s,a,cols);}
 for(let i=0;i<4;i++){const vv=v-i*.04;if(vv>0)sparkle4(c,x+(hash(i,106)-.5)*50*k*s,y+(hash(i,107)-.5)*40*k*s,6*s*(1-clamp(vv/.25)),1-clamp(vv/.25),GOLDN);}}
function ctShard(c,t,s,cols){const T0=.1,HIT=.3,from=[-175*s,-36*s],to=[0,-26*s],pos=tt=>{const u=clamp((tt-T0)/(HIT-T0));return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];},an=Math.atan2(to[1]-from[1],to[0]-from[0]);
 // 흑요석 파편(단일 100%): 법구에서 떠오른 각진 조각이 곧게 날아감 → 어두운 먹 꼬리에 금빛 별 가루 → 꽂혀 각진 조각으로
 if(t<T0){const u=t/T0;obsShard(c,from[0],from[1]-6*s*u,-.6+.6*u,22*s*u,8*s*u,u,cols);sparkle4(c,from[0]+8*s,from[1]-12*s,8*s*u,u,GOLDN);return {};}
 const tc=Math.min(t,HIT),fade=t<HIT?1:1-clamp((t-HIT)/.2);
 if(fade>0){const P=tailPts(pos,T0,tc,.12,12);if(P.length>2&&Math.hypot(P[0][0]-P[12][0],P[0][1]-P[12][1])>8*s){calli(c,P,{w:13*s,alpha:.8*fade,ink:true,inkCol:OBSD,peak:.85,split:.4,bristles:3,seed:111});
   c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=1;i<P.length;i++){const u=i/12;c.strokeStyle=rgba(cols.main,fade*u);c.lineWidth=(.4+1.8*u)*s;c.beginPath();c.moveTo(...P[i-1]);c.lineTo(...P[i]);c.stroke();}c.restore();}
  for(let i=0;i<7;i++){const q=pos(tc-.02-i*.02);sparkle4(c,q[0]+(hash(i,112)-.5)*10*s,q[1]+(hash(i,113)-.5)*10*s,(4-.4*i)*s,fade*(1-i/7),GOLDN);}}
 if(t<HIT){const p=pos(t);obsShard(c,p[0],p[1],an,44*s,15*s,1,cols);}
 else{const v=t-HIT;obsHit(c,to[0],to[1],s,cols,v,1,0);if(v<.3)ring(c,to[0],to[1],(8+40*out3(v/.3))*s,2*s,cols.main,1-v/.3,.9);}
 return {sq:t>=HIT&&t<HIT+.06?.05:0};}
function ctRain(c,t,s,cols){let sq=0;
 // 흑요석 비(전체 60% · 맞힌 적마다 회복): 각진 조각이 불규칙한 순서 · 간격 · 각도 · 크기로 쏟아져 박힘 → 맞힌 자리에서 금빛 별이 떠올라 왼쪽(아군)으로
 const ORD=[4,1,6,0,3,5,2];let acc=.05;const T0=ORD.map((_,i)=>{const g=acc;acc+=.015+.09*Math.pow(hash(i,95),1.5);return g;});
 for(let i=0;i<7;i++){const t0=T0[i],an=1.15+(hash(i,96)-.5)*.5,ca=Math.cos(an),sa=Math.sin(an),k=.7+.6*hash(i,97),x1=(-120+ORD[i]*40+(hash(i,91)-.5)*22)*s,onT=Math.abs(x1)<24*s,y1=onT?(-40+hash(i,98)*30)*s:GY(s),v=t-t0;if(v<0)continue;
  if(v<.11){const u=v/.11,d=230*s*(1-u),x=x1-ca*d,y=y1-sa*d;brushStroke(c,[[x-ca*60*s*k,y-sa*60*s*k],[x,y]],{w:8*s*k,alpha:.7,cols:{core:cols.main,main:OBSD,deep:OBSD},head:'sharp',tail:'sharp',belly:.8,core:.2,glow:.8});obsShard(c,x,y,an,30*s*k,9*s*k,1,cols);sparkle4(c,x-ca*30*s,y-sa*30*s,4*s,1,GOLDN);}
  else{const w=v-.11;obsShard(c,x1-ca*9*s,y1-sa*9*s,an,30*s*k,9*s*k,1-clamp((w-.4)/.2),cols);obsHit(c,x1,y1,s,cols,w,.6*k,-Math.PI/2);if(!onT&&w<.3)ring(c,x1,y1,(6+30*k*out3(w/.3))*s,1.6*s,cols.main,1-w/.3,.25);if(onT&&w<.06)sq=.05;
   if(i%3===0||onT){const hv=w-.16;if(hv>0&&hv<.55){const u=out3(hv/.55),A=[x1,y1-10*s],p=qb(A,[x1-50*s,-130*s],[-215*s,-70*s],u),q=qb(A,[x1-50*s,-130*s],[-215*s,-70*s],Math.max(0,u-.1));brushStroke(c,[q,p],{w:3*s,alpha:.9,cols:{core:'#fff',main:GOLDN,deep:'#ffd98a'},head:'sharp',tail:'sharp',belly:.8,glow:1.5});flash(c,p[0],p[1],10*s,GOLDN,.8);c.globalAlpha=1;sparkle4(c,p[0],p[1],7*s,1,'#ffffff');}}}}
 return {sq};}
function ctUlt(c,t,s,cols){
 // 「밤의 수호 주문」(지원 · 화면 전체): 화면 위쪽에 은은한 푸른 밤하늘이 천천히 번짐(번쩍임 없음) → 별이 하나둘 반짝 → 아군 쪽(왼쪽)에 별빛이 빛나며 천천히 내려앉음
 // 일루가 필살기와 같은 방식: 전장 범위(가로 460 · 위 170)에 위에서 내려오는 빛 층을 「더하기」로 얹음. 깜빡임 없이 천천히
 const a=_s3(0,.45,t)*(1-_s3(1.3,1.6,t));if(a<=0)return {};
 c.save();c.globalCompositeOperation='lighter';const g=skyGrad(c,s);g.addColorStop(0,`rgba(70,120,230,${.34*a})`);g.addColorStop(.45,`rgba(60,105,210,${.14*a})`);g.addColorStop(1,'rgba(60,105,210,0)');c.fillStyle=g;skyRect(c,s);c.restore();
 for(let i=0;i<26;i++){const on=.15+.5*hash(i,301),v=t-on;if(v<0)continue;const sx=(-220+440*hash(i,302))*s,sy=(-165+125*Math.pow(hash(i,303),1.3))*s,tw=.55+.45*Math.sin(t*(3+3*hash(i,304))+i*2),r=(1.2+2.6*Math.pow(hash(i,305),2))*s;
  sparkle4(c,sx,sy,r*2.2*_s3(0,.15,v),a*tw*(hash(i,306)<.3?1:.75),hash(i,307)<.25?'#ffe9b0':'#cfe2ff');}
 // 아군 쪽 별빛: 반짝이며 천천히 내려옴, 바닥에 닿으면 부드럽게 퍼짐
 const AL=allySpan(c),ax=AL?(AL[0]+AL[1])/2:-140*s,aw=AL?AL[1]-AL[0]:95*s,NS=AL?30:12;for(let i=0;i<NS;i++){const t0=.3+(AL?.028:.07)*i+.05*hash(i,311),v=t-t0;if(v<0)continue;const x=ax+(hash(i,312)-.5)*aw,y0=(-150+40*hash(i,313))*s,y=y0+v*(150+50*hash(i,315))*s,yG=FLOOR(s)-8*s,land=y>=yG;const yy=Math.min(y,yG),la=land?1-clamp((y-yG)/(40*s)):1,al=a*la*_s3(0,.12,v);if(al<=0)continue;
  const r=(3+3*hash(i,314))*s,tw=.75+.25*Math.sin(t*7+i);flash(c,x,yy,r*4,i%3?'#bcd4ff':GOLDN,.5*al);c.globalAlpha=1;sparkle4(c,x,yy,r*2.2*tw,al,i%3?'#ffffff':'#fff1c4');
  if(!land){c.save();c.globalCompositeOperation='lighter';const tg=c.createLinearGradient(x,yy-34*s,x,yy);tg.addColorStop(0,'rgba(190,215,255,0)');tg.addColorStop(1,`rgba(220,232,255,${.55*al})`);c.strokeStyle=tg;c.lineWidth=1.2*s;c.beginPath();c.moveTo(x,yy-34*s);c.lineTo(x,yy);c.stroke();c.restore();}}
 // 아군 발밑: 별빛이 쌓이는 은은한 빛 웅덩이
 const pa=a*_s3(.55,1,t);if(pa>0){c.save();c.globalCompositeOperation='lighter';const PR=AL?aw*.62:110*s;c.translate(ax,FLOOR(s));c.scale(1,.24);const pg=c.createRadialGradient(0,0,0,0,0,PR);pg.addColorStop(0,`rgba(200,220,255,${.35*pa})`);pg.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=pg;c.beginPath();c.arc(0,0,PR,0,TAU);c.fill();c.restore();}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';return {};}

// ── 콜레이 ──
function leafArrow(c,x,y,ang,L,s,cols,a=1,k=1){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;c.strokeStyle='#eef8cf';c.lineWidth=1.7*k*s;c.beginPath();c.moveTo(-L,0);c.lineTo(0,0);c.stroke();c.fillStyle='#ffffff';c.beginPath();c.moveTo(8*k*s,0);c.lineTo(-1*s,-3.2*k*s);c.lineTo(-1*s,3.2*k*s);c.fill();c.restore();
 leaf(c,x-Math.cos(ang)*L,y-Math.sin(ang)*L,ang+.55,5.5*k*s,cols.main,a);leaf(c,x-Math.cos(ang)*L,y-Math.sin(ang)*L,ang-.55,5.5*k*s,cols.deep,a);}
function coArrow(c,t,s,cols,{T0=.05,F=.09,k=1,y=-26,crack=0,leaves=5,through=false}={}){const from=[-178*s,y*s],to=[0,y*s],HIT=T0+F;if(t<T0)return {};const u=clamp((t-T0)/F),x=lerp(from[0],to[0],u),v=t-HIT,stuck=v>=0,wob=stuck?Math.sin(v*60)*Math.exp(-9*v)*.2:0,na=stuck?1-clamp((v-.35)/.15):1;
 // 꼬리: 감우(반짝이 무리)와 달리 짧고 가는 풀빛 선 + 뒤로 흩날리는 잎
 if(!stuck){c.save();c.globalCompositeOperation='lighter';const L=(40+30*k)*s,g=c.createLinearGradient(x-L,0,x,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(1,rgba(cols.main,.85));c.fillStyle=g;c.beginPath();c.moveTo(x-L,to[1]);c.lineTo(x-20*s,to[1]-1.5*k*s);c.lineTo(x-20*s,to[1]+1.5*k*s);c.fill();c.restore();}
 for(let i=0;i<Math.min(3,leaves);i++){const lt=T0+F*(.2+.3*i),lv=t-lt;if(lv<0||lv>.4)continue;const lx=lerp(from[0],to[0],.2+.3*i)-20*s*lv;leaf(c,lx,to[1]+(i-1)*6*s+50*s*lv*lv+Math.sin(lv*14+i)*5*s,lv*7+i,4*k*s,i%2?cols.main:cols.deep,1-lv/.4);}
 leafArrow(c,stuck?to[0]+4*s:x,to[1],wob,(22+12*k)*s,s,cols,na,k);
 if(stuck){if(v<.05)flash(c,to[0],to[1],18*k*s,'#ffffff',1-v/.05);c.globalAlpha=1;
  if(v<.14){const a=1-v/.14,sz=12*k*s*out3(clamp(v/.03));[.8,-.8].forEach(r=>brushStroke(c,[[to[0]-Math.cos(r)*sz,to[1]-Math.sin(r)*sz],[to[0]+Math.cos(r)*sz,to[1]+Math.sin(r)*sz]],{w:3.6*k*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'sharp',glow:1.3}));}
  leafPop(c,to[0],to[1],s,cols,v,{n:leaves,k:.8*k});if(crack)crackMark(c,0,-56*s,s,v-.08,{n:crack,seed:9});}
 return {sq:stuck&&v<.05?.03*k:0};}
const coThorn=(c,t,s,cols)=>coArrow(c,t,s,cols,{F:.07,k:.7,leaves:3,crack:1});
const coShot=(c,t,s,cols)=>coArrow(c,t,s,cols,{F:.09,k:1.1,leaves:8});
function coWeak(c,t,s,cols){const AIM=.34,F=.07,HIT=AIM+F,Y=-30*s,te=stopT(t,HIT,.2);
 // 약점 간파(단일 120% · 균열마다 +15%): 이미 있는 균열 위로 표식이 조여듦 → 굵은 화살이 균열 한가운데를 꿰뚫음 → 균열이 터져 갈라짐
 const ca=te<0?1:1-clamp(te/.06);if(ca>0){[[-12,-8,.3,3],[12,8,-.5,5]].forEach(([dx,dy,r,sd])=>{c.save();c.translate(dx*s,Y+dy*s);c.rotate(r);c.translate(0,-Y);c.globalAlpha=ca;crackMark(c,0,Y,s,.3,{n:1,seed:sd});c.restore();});
  const u=clamp(t/AIM),R=(70-52*out3(u))*s;brushRing(c,0,Y,R,1,{w:2.6*s,alpha:u*ca,cols:{core:'#fff',main:cols.main,deep:cols.deep},pieces:4,front:t*5,seed:4,gap:.3,glow:1.5});for(let i=0;i<4;i++){const an=i/4*TAU+t*5;leaf(c,Math.cos(an)*(R+8*s),Y+Math.sin(an)*(R+8*s),an,6*s,cols.main,u*ca);}
  if(u>.8)sparkle4(c,0,Y,12*s*(u-.8)/.2,1,'#ffffff');}
 if(t>=AIM&&te<.25){const u=clamp((t-AIM)/F),x=te<0?lerp(-180*s,0,u):lerp(0,230*s,out3(clamp(te/.14))),fade=1-clamp((te-.1)/.15);
  c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(x-110*s,0,x,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(1,rgba('#ffffff',.9*fade));c.fillStyle=g;c.beginPath();c.moveTo(x-110*s,Y);c.lineTo(x-16*s,Y-3*s);c.lineTo(x-16*s,Y+3*s);c.fill();c.restore();leafArrow(c,x,Y,0,40*s,s,cols,fade,1.6);}
 if(te>=0){if(te<.06)flash(c,0,Y,40*s,'#ffffff',1-te/.06);c.globalAlpha=1;ring(c,0,Y,(14+70*out3(clamp(te/.3)))*s,3*s,cols.main,1-clamp(te/.3),.9);
  // 균열이 터짐: 꺾인 흰 금이 사방으로 뻗었다 사라짐
  if(te<.3){const a=1-in2(te/.3);for(let i=0;i<7;i++){const an=i/7*TAU+hash(i,131)*.5,L=(30+34*hash(i,132))*s*out3(clamp(te/.06)),k1=an+(hash(i,133)-.5)*.9,m=[Math.cos(an)*L*.5,Y+Math.sin(an)*L*.5],e=[m[0]+Math.cos(k1)*L*.5,m[1]+Math.sin(k1)*L*.5];c.save();c.strokeStyle=`rgba(10,6,14,${.8*a})`;c.lineWidth=3.2*s;c.lineJoin='miter';c.beginPath();c.moveTo(0,Y);c.lineTo(...m);c.lineTo(...e);c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.1*s;c.beginPath();c.moveTo(0,Y-1.5*s);c.lineTo(m[0],m[1]-1.5*s);c.lineTo(e[0],e[1]-1.5*s);c.stroke();c.restore();}}
  leafPop(c,0,Y,s,cols,te,{n:9,k:1.1,dir:0});}
 return {sq:te>=0&&te<.08?.07:0,push:te>=0?8*s*(1-clamp(te/.3)):0};}
function boomShape(c,x,y,sz,rot,cols,a){if(a<=0)return;c.save();c.translate(x,y);c.rotate(rot);[[-.75,1],[.75,-1]].forEach(([an])=>{brushStroke(c,[[0,0],[Math.cos(an)*sz,Math.sin(an)*sz]],{w:sz*.34,alpha:a,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.3,core:.6,glow:1.5});});c.restore();}
function cutMark(c,x,y,rot,L,s,cols,v){if(v<0||v>.6)return;const k=clamp(v/.04),a=v<.12?1:1-in2((v-.12)/.48);c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=rgba(dark(cols.deep,.2),.9*a);c.beginPath();c.moveTo(-L*k,0);c.quadraticCurveTo(0,-2.2*s,L*k,0);c.quadraticCurveTo(0,2.2*s,-L*k,0);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(v<.1?'#ffffff':cols.main,a);c.lineWidth=(v<.1?2.4:1.1)*s;c.beginPath();c.moveTo(-L*k*1.1,0);c.lineTo(L*k*1.1,0);c.stroke();c.restore();}
function coBoom(c,t,s,cols){const T0=.06,D=.6,C=[-10*s,-24*s],rx=150*s,ry=36*s;if(t<T0)return {};
 // 쿠일레인 안바르(단일 80% · 균열 1): 부메랑이 위로 돌아 나가며 한 번, 아래로 돌아오며 한 번 벰 → 균열 표식
 const pos=tt=>{const g=Math.PI-clamp((tt-T0)/D)*TAU;return [C[0]+Math.cos(g)*rx,C[1]-Math.sin(g)*ry];},u=(t-T0)/D,fade=u<1?1:1-clamp((t-T0-D)/.15),h1=T0+D*.26,h2=T0+D*.74;
 if(fade>0){const P=tailPts(pos,T0,Math.min(t,T0+D),.11,18);if(Math.hypot(P[0][0]-P[18][0],P[0][1]-P[18][1])>10*s){calli(c,P,{w:13*s,alpha:.5*fade,ink:true,inkCol:dark(cols.deep,.35),peak:.85,split:.45,bristles:5,seed:141});calli(c,P,{w:11*s,alpha:fade,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.85,split:.45,bristles:5,seed:141,core:.65,glow:1.6,solid:true});}
  const p=pos(Math.min(t,T0+D));boomShape(c,p[0],p[1],22*s,t*30,cols,fade);}
 cutMark(c,0,-58*s,-.1,34*s,s,cols,t-h1);cutMark(c,0,10*s,.12,34*s,s,cols,t-h2);
 leafPop(c,0,-58*s,s,cols,t-h1,{n:4,k:.7,dir:0});leafPop(c,0,10*s,s,cols,t-h2,{n:4,k:.7,dir:Math.PI});crackMark(c,0,-24*s,s,t-h2-.06,{n:1,seed:11});
 return {sq:(t>h1&&t<h1+.05)||(t>h2&&t<h2+.05)?.04:0};}
function coVolley(c,t,s,cols){let sq=0;const an=1.05,ca=Math.cos(an),sa=Math.sin(an);
 // 숲의 일제사격(전체 100%): 화살 다섯이 위에서 비스듬히 전장에 꽂힘
 const VX=[-34,-128,62,-82,118],VT=[.06,.09,.17,.2,.29];
 // 배치 · 박자 불규칙
 for(let i=0;i<5;i++){const t0=VT[i]+.02*hash(i,152),x1=(VX[i]+(hash(i,151)-.5)*14)*s,onT=Math.abs(x1)<24*s,y1=onT?-28*s:GY(s),v=t-t0;if(v<0)continue;
  if(v<.1){const u=v/.1,d=240*s*(1-u),x=x1-ca*d,y=y1-sa*d;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.8);c.lineWidth=2*s;c.beginPath();c.moveTo(x-ca*70*s,y-sa*70*s);c.lineTo(x,y);c.stroke();c.restore();leafArrow(c,x,y,an,34*s,s,cols,1,1.1);}
  else{const w=v-.1,wob=Math.sin(w*60)*Math.exp(-9*w)*.2;leafArrow(c,x1-ca*4*s,y1-sa*4*s,an+wob,34*s,s,cols,1-clamp((w-.4)/.15),1.1);if(w<.05)flash(c,x1,y1,18*s,'#ffffff',1-w/.05);c.globalAlpha=1;leafPop(c,x1,y1,s,cols,w,{n:5,k:.8,dir:-Math.PI/2});if(!onT&&w<.3)ring(c,x1,y1,(6+34*out3(w/.3))*s,1.8*s,cols.main,1-w/.3,.25);if(onT&&w<.06)sq=.06;}}
 return {sq};}
function vine(c,x,s,cols,k,a,seed){if(k<=0||a<=0)return;const y=GY(s),P=[];for(let i=0;i<=30;i++){const u=i/30*k;P.push([x+Math.sin(u*TAU*1.5+seed)*16*s*(1-.3*u),y-u*96*s]);}
 calli(c,P,{w:9*s,alpha:.5*a,ink:true,inkCol:dark(cols.deep,.4),peak:.2,split:.6,bristles:4,seed:seed+160});calli(c,P,{w:6.5*s,alpha:a,cols:{main:cols.main,deep:cols.deep,core:mixW(cols.main,.6)},peak:.2,split:.6,bristles:4,seed:seed+160,core:.5,glow:1.3,solid:true});
 for(let j=1;j<=4;j++){const uu=j/5;if(uu>k)break;const q=P[Math.min(30,Math.round(uu/k*30))];leaf(c,q[0]+(j%2?9:-9)*s,q[1],j%2?-.5:Math.PI+.5,7*s,j%2?cols.main:cols.deep,a);}}
function coUlt(c,t,s,cols){const T0=.08,D=.72,C=[0,-14*s],rx=188*s,ry=62*s;
 // 「쿠일레인 안바르 · 귀환」(방향 유지): 큰 부메랑이 적 쪽을 한 바퀴 → 덩굴이 차례로 솟음 → 퍼지는 고리
 const pos=tt=>{const g=Math.PI-clamp((tt-T0)/D)*TAU;return [C[0]+Math.cos(g)*rx,C[1]-Math.sin(g)*ry];},fade=t<T0+D?1:1-clamp((t-T0-D)/.2);
 const va=1-clamp((t-1.25)/.25);const VN=[[-88,.44],[-52,.58],[-20,.4],[14,.51],[38,.63],[70,.47]];VN.forEach(([x,at],i)=>vine(c,(x+(hash(i,171)-.5)*10)*s,s,cols,out3(clamp((t-at)/(.26+.1*hash(i,172))))*(.7+.55*hash(i,174)),va,i*2.1+hash(i,173)*3));
 if(t>T0&&fade>0){const P=tailPts(pos,T0,Math.min(t,T0+D),.14,22);if(Math.hypot(P[0][0]-P[22][0],P[0][1]-P[22][1])>10*s){calli(c,P,{w:21*s,alpha:.5*fade,ink:true,inkCol:dark(cols.deep,.35),peak:.85,split:.45,bristles:6,seed:171});calli(c,P,{w:17*s,alpha:fade,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.85,split:.45,bristles:6,seed:171,core:.7,glow:1.7,solid:true});}
  const p=pos(Math.min(t,T0+D));boomShape(c,p[0],p[1],30*s,t*26,cols,fade);}
 const h1=T0+D*.25,h2=T0+D*.75;cutMark(c,0,-74*s,-.05,46*s,s,cols,t-h1);cutMark(c,0,46*s,.05,46*s,s,cols,t-h2);
 const rv=t-.98;if(rv>0){[0,.07].forEach((d,i)=>{const v=rv-d;if(v<0||v>.5)return;ring(c,0,GY(s),(60+220*out3(v/.5))*s,(6-5*v/.5)*s,i?cols.main:'#ffffff',1-in2(v/.5),.26);});if(rv<.08)flash(c,0,0,90*s,cols.main,.5*(1-rv/.08));c.globalAlpha=1;leafPop(c,0,-10*s,s,cols,rv,{n:16,k:1.6});}
 return {sq:(t>h1&&t<h1+.06)||(t>h2&&t<h2+.06)?.06:rv>0&&rv<.08?.08:0};}

B1.push(
 {who:'두린',col:'fire',items:[['불꽃 습작 A','구멍이 파먹는 덩어리 방식 · 일반 불(주황 · 노랑) — 큰 것 · 작은 것 · 날아가는 것 · 한 번 터지는 것',fStudy(TF_FIRE)],['불꽃 습작 B','같은 방식 · 두린 흑염 색',fStudy(TF_DURIN)],['용의 발톱','단일 100% — 세 갈래 발톱 · 할퀸 자국에서 불꽃이 피어오름',dClaw],['흑염의 날개','전체 60% · 덱에 불티 — 세로로 선 불의 벽이 옆으로 쓸고 감 + 가로 스피드라인, 불티 한 점이 덱으로',dWing],['잿빛 소나기','전체 60% — 불규칙한 간격으로 불티가 떨어져 작게 솟음',dCinder],['낙성의 불길','전체 180% · 불티 생성 — 검은 심을 품은 불덩이 낙하 · 무거움',dComet],['타다 남은 불티','전체 30% · 균열 1 — 발밑에서 불이 일어나 잠깐 탐',dEmber],['용광로의 맥동','전체 45% · 다음 카드 비용 -1 — 검은 심이 두 번 뛰고 불 파동이 훑음',dFurnace],['공명하는 손','전체 45% · 연계 — 검은 불 손가락이 덮어 누르고 한 번 더 울림',dHand],['필살기 (시안)','게임 빌드 날개 → 불기둥 → 검은 심 폭발',dUlt]]},
 {who:'야호다',col:'jah',items:[['기습','단일 100% — 짧고 굵은 발차기 셋 · 가벼움',jKick],['독 묻은 다트','단일 110% · 균열 2 — 작은 바늘 → 독 얼룩 · 균열',jDart],['필살기 (시안)','지원 — 맞물려 도는 톱니 + 분홍 · 청록 기운 (과녁 = 야호다 자신)',jUlt]]},
 {who:'시틀라리',col:'obs',items:[['흑요석 파편','단일 100% — 곧게 날아가는 각진 조각 · 별 가루 꼬리',ctShard],['흑요석 비','전체 60% · 맞힌 적마다 회복 — 불규칙한 조각 비 → 금빛 별이 아군 쪽으로',ctRain],['필살기 (시안)','지원 · 전장 전체(일루가와 같은 빛 층) — 위에서 푸른 밤빛 → 아군 쪽에 별빛이 천천히 내려앉음',ctUlt]]},
 {who:'콜레이',col:'dendro',items:[['가시 화살','단일 40% · 균열 1 — 작고 빠른 화살 · 가벼움',coThorn],['덤불 사격','단일 100% — 짧은 풀빛 꼬리 · 흩날리는 잎',coShot],['쿠일레인 안바르','단일 80% · 균열 1 — 부메랑이 나가며 한 번, 돌아오며 한 번',coBoom],['약점 간파','단일 120% · 균열마다 +15% — 균열을 꿰뚫어 터뜨림',coWeak],['숲의 일제사격','전체 100% — 화살 다섯이 비스듬히 꽂힘',coVolley],['필살기 (시안)','큰 부메랑 한 바퀴 → 덩굴 → 퍼지는 고리',coUlt]]});

// ===== fx7.js =====
// ===== 묶음 4 · 5: 파트너 · 적(심연 · 천공) · 공용 =====
// 지켜 온 규칙: 화면 전체 번쩍임 없음 · 베기는 굵은 흰 심지 + 필압 · 안쪽 톱니 없음 · 투사체는 곧게(던지기 · 도약 · 유도만 곡선)
// 내려찍기의 원형 파동은 땅에서 · 여럿은 불규칙하게 · 불은 「구멍이 파먹는 덩어리」 · 꼬리는 그라데이션으로 비침 · 카드 효과(단일 / 전체 · 균열 · 보호막 · 회복 · 뽑기)를 보이게
Object.assign(COLORS,{
 storm:{core:'#f2f0ff',main:'#8c7cff',deep:'#3a2ab0',spark:'#d8d0ff'},venom:{core:'#f0ffe0',main:'#4ff08a',deep:'#0c8a3e',spark:'#d6ff6a'},
 water:{core:'#ffffff',main:'#5fc8ff',deep:'#1a5fd0',spark:'#ffd36a'},geo:{core:'#fff8da',main:'#ffcf4a',deep:'#c07a10',spark:'#fff0a0'},
 bloom:{core:'#fbffe6',main:'#c8f54a',deep:'#4fa818',spark:'#ffffff'},soul:{core:'#f6eaff',main:'#9a7cff',deep:'#3b1d8a',spark:'#d8c8ff'},
 electro:{core:'#fbf0ff',main:'#c08cff',deep:'#5a24b8',spark:'#f0d8ff'},bunny:{core:'#fff1d8',main:'#ff9a3a',deep:'#d0561a',spark:'#ffd06a'},
 wind:{core:'#f0fffd',main:'#5ff0d6',deep:'#14907e',spark:'#c8fff4'},abyss:{core:'#ffe6fb',main:'#d24ad0',deep:'#4a0e66',spark:'#ff9bf0'},
 holy:{core:'#fffdf0',main:'#ffe08a',deep:'#c58a25',spark:'#fff4c4'},party:{core:'#ffffff',main:'#9fe3ff',deep:'#3a7fd0',spark:'#e6f8ff'}});
// 주황 · 노랑 불티(두린이 아닌 불)
function embers(c,x,y,s,v,{n=10,k=1,up=true,seed=70}={}){if(v<0)return;for(let i=0;i<n;i++){const an=up?-Math.PI/2+(hash(i,seed)-.5)*2.4:hash(i,seed)*TAU,sp=(120+160*hash(i,seed+1))*k*s,d=(1-Math.exp(-4*v))/4,px=x+Math.cos(an)*sp*d+Math.sin(v*7+i)*4*s,py=y+Math.sin(an)*sp*d-40*s*v,a=1-clamp((v-.2-.15*hash(i,seed+2))/.3);if(a<=0)continue;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=i%3?'#ffb04a':'#fff1a8';c.translate(px,py);c.rotate(an);c.beginPath();c.ellipse(0,0,(3+3*hash(i,seed+3))*k*s*a,1.1*s,0,0,TAU);c.fill();c.restore();}}
const TF_WATER={out0:'#9fe2ff',out1:'#2a78e0',in1:'#d8f4ff',in2:'#ffffff',glow:'#3fa0ff'};
const TF_SOUL={out0:'#c4a8ff',out1:'#5a34c8',in1:'#e6dcff',in2:'#ffffff',glow:'#8a5cff'};
const TF_ABYSS={out0:'#e05ae0',out1:'#5a1478',in1:'#ff9bf0',in2:'#14051e',glow:'#b030c0'};
const TF_HOLY={out0:'#fff0b0',out1:'#e0a030',in1:'#fffbe6',in2:'#ffffff',glow:'#ffd060'};
const HEAD=-62,CHEST=-22; // 과녁(허수아비)의 머리 · 가슴 높이
// ── 공용 도구 ──
// 베기 호(굵은 흰 심지 + 먹 받침 + 필압). G 타원 위 th0 → th1 로 그어지고 꼬리부터 먹혀 사라짐
function slashArc(c,te,s,cols,G,th0,th1,{w=20,life=.32,seed=1,ink=true,core=.75}={}){if(te<0||te>life)return;const rot=out3(clamp(te/.09)),th=th0+(th1-th0)*rot,eat=in2(clamp((te-.05)/(life*.62))),Ra=1-in2(clamp((te-life*.55)/(life*.45)));
 const a0=th0+(th-th0)*eat;if(Math.abs(th-a0)<.08||Ra<=0)return;const P=arcP(G,a0,th,40);
 if(ink)calli(c,arcP(G,a0,th,40,.94),{w:w*1.15*s,alpha:.5*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.82,split:.45,bristles:3,seed});
 calli(c,P,{w:w*s,alpha:Ra,cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.82,split:.45,bristles:5,seed,core,glow:1.6,solid:true});}
// 땅에서 퍼지는 파동(내려찍기 전용)
function groundShock(c,x,s,cols,v,{k=1,life=.45}={}){if(v<0||v>life)return;const u=v/life;ring(c,x,GY(s),(24+150*k*out3(u))*s,(5-4*u)*k*s,cols.main,1-in2(u),.22);}
// 아군 쪽으로 돌아가는 빛점(회복 · 보호막 · 뽑기 표시): to 는 아군(왼쪽) 또는 손패(왼쪽 아래)
function moteBack(c,s,v,from,{to=[-215,-60],col='#ffe6a6',life=.5,k=1}={}){if(v<0||v>life)return;const u=out3(v/life),A=[from[0]*s,from[1]*s],B=[to[0]*s,to[1]*s],M=[(A[0]+B[0])/2,Math.min(A[1],B[1])-70*s],p=qb(A,M,B,u),q=qb(A,M,B,Math.max(0,u-.1));
 brushStroke(c,[q,p],{w:3*k*s,alpha:.9,cols:{core:'#fff',main:col,deep:col},head:'sharp',tail:'sharp',belly:.8,glow:1.5});flash(c,p[0],p[1],10*k*s,col,.8);c.globalAlpha=1;sparkle4(c,p[0],p[1],7*k*s,1,'#ffffff');}
// 퍼지며 사라지는 빛무리: 떠오르면서 바깥으로 계속 번져 나가고, 되돌아오지 않음(v 는 늘 증가하는 시간)
function spreadMotes(c,x,y,s,col,v,{n=16,R=60,seed=1,life=1,rise=130}={}){if(v<0)return;for(let i=0;i<n;i++){const b=hash(i,seed)*.35,w=v-b,lf=life*(.6+.5*hash(i,seed+1));if(w<0||w>lf)continue;const u=w/lf,dir=(hash(i,seed+2)-.5)*2,px=x+dir*R*.5*s+dir*R*1.1*s*out3(u)+Math.sin(w*4+i)*4*s,py=y-(6+20*hash(i,seed+3))*s-rise*s*out3(u)*(.6+.6*hash(i,seed+4)),aa=Math.min(1,u/.12)*(1-in2(u)),r=(2.6+3*hash(i,seed+5))*s*(1+.5*u);
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(px,py,0,px,py,r*2.2);g.addColorStop(0,`rgba(255,255,255,${aa})`);g.addColorStop(.4,rgba(mixW(col,.5),.5*aa));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(px,py,r*2.2,0,TAU);c.fill();c.restore();}}
// 아군 보호막(반구): 붓 테두리 몇 조각 + 가운데가 비치는 막
const DOME_Y=1.95; // 보호막 높이 = 폭 × 1.95 → 머리까지 감쌈
// 보호막 외곽: 옆면은 살짝 불룩한 세로선, 윗부분은 반지름 r 의 반원(둥근 지붕). u=0 왼쪽 밑동 → .5 꼭대기 → 1 오른쪽 밑동
function domePt(cy,r,u){const h=r*DOME_Y,side=h-r,L=side*2+Math.PI*r,d=u*L;if(d<side){const k=d/side;return [-r*(1+.04*Math.sin(Math.PI*k)),cy-side*k];}if(d<side+Math.PI*r){const an=Math.PI+(d-side)/r;return [Math.cos(an)*r,cy-side+Math.sin(an)*r];}const k=(d-side-Math.PI*r)/side;return [r*(1+.04*Math.sin(Math.PI*k)),cy-side*(1-k)];}
function domePath(c,cy,r){c.beginPath();for(let i=0;i<=48;i++){const p=domePt(cy,r,i/48);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.closePath();}
const domeArc=(cy,r,u0,u1,n=18)=>{const P=[];for(let i=0;i<=n;i++)P.push(domePt(cy,r,u0+(u1-u0)*i/n));return P;};
function shieldDome(c,s,cols,v,{life=.9,R=88,y0=null,crack=0}={}){if(v<0||v>life)return;const g=out3(clamp(v/.12)),a=1-in2(clamp((v-life*.6)/(life*.4))),cy=y0==null?GY(s)-4*s:y0,r=R*s*(.85+.15*g);
 c.save();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(0,cy-r*.5,r*.3,0,cy-r*.5,r*DOME_Y);rg.addColorStop(0,rgba(cols.main,0));rg.addColorStop(.55,rgba(cols.main,.12*a));rg.addColorStop(1,rgba(cols.core,.32*a));c.fillStyle=rg;domePath(c,cy,r);c.fill();c.restore();
 for(let i=0;i<3;i++){const u0=.03+i*.33+hash(i,4)*.04;calli(c,domeArc(cy,r,u0,u0+.24+.04*hash(i,5)),{w:5*s,alpha:a*g,cols:{main:cols.main,deep:cols.deep,core:'#ffffff'},peak:.5,split:.3,bristles:3,seed:i+40,core:.55,glow:1.4,solid:true});}
 ring(c,0,cy,r*.98,2.4*s,cols.main,.7*a*g,.2);}
// 장막(적의 껍질) 깨짐: 각진 유리 조각이 아래로 떨어지며 사라짐(빙글빙글 날리지 않음) + 기절 별
function wardBreak(c,s,cols,v,{R=70,cy=CHEST}={}){if(v<0||v>.9)return;const a=1-clamp(v/.6);if(v<.06){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',1-v/.06);c.lineWidth=3*s;c.beginPath();c.ellipse(0,cy*s,R*s,R*1.15*s,0,0,TAU);c.stroke();c.restore();}
 for(let i=0;i<14;i++){const an=i/14*TAU+hash(i,7)*.3,d=R*s*(1+.25*v),x=Math.cos(an)*d,y=cy*s+Math.sin(an)*d*1.15+260*s*v*v*(.6+.6*hash(i,8)),L=(10+8*hash(i,9))*s;if(a<=0)break;
  c.save();c.translate(x,y);c.rotate(an+Math.PI/2+.3*(hash(i,10)-.5));c.globalAlpha=a;c.fillStyle=rgba(cols.main,.55);c.beginPath();c.moveTo(-L*.5,0);c.lineTo(0,-L*.35);c.lineTo(L*.5,0);c.lineTo(0,L*.4);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1*s;c.stroke();c.restore();}
 const sv=v-.18;if(sv>0&&sv<.7){const sa=1-clamp((sv-.5)/.2);for(let i=0;i<3;i++){const an=sv*5+i*TAU/3;sparkle4(c,Math.cos(an)*26*s,(HEAD-34)*s+Math.sin(an)*7*s,6*s,sa,'#fff4c4');}}}
// 조준점: 고리가 조여들고 네 눈금이 박힘
function aimMark(c,x,y,s,cols,v,{life=1.2}={}){if(v<0||v>life)return;const g=out3(clamp(v/.2)),a=1-in2(clamp((v-life*.75)/(life*.25))),R=(52-24*g)*s;
 brushRing(c,x,y,R,1,{w:2.6*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},pieces:4,front:v*1.5,seed:5,gap:.35,glow:1.4});
 for(let i=0;i<4;i++){const an=i*Math.PI/2+.785;brushStroke(c,[[x+Math.cos(an)*(R+10*s),y+Math.sin(an)*(R+10*s)],[x+Math.cos(an)*(R-3*s),y+Math.sin(an)*(R-3*s)]],{w:3*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.main},head:'soft',tail:'sharp',belly:.3,glow:1.2});}
 if(g>.95&&v<.3)sparkle4(c,x,y,9*s*(1-(v-.2)/.1),1,'#ffffff');}
// 정신 공격 표시(심연 · 천공 공용): 머리로 스며드는 일그러진 물결 + 짧은 글리치 줄
function mindHit(c,s,cols,v,{k=1}={}){if(v<0||v>.7)return;const a=1-in2(clamp(v/.7));for(let i=0;i<3;i++){const u=clamp((v-i*.07)/.4);if(u<=0||u>=1)continue;const r=(70-56*u)*k*s;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,(1-u)*.9*a);c.lineWidth=(2.6-1.4*u)*s;c.beginPath();
  for(let q=0;q<=40;q++){const an=q/40*TAU,rr=r*(1+.08*Math.sin(an*6+v*20+i));q?c.lineTo(Math.cos(an)*rr,HEAD*s+Math.sin(an)*rr*.7):c.moveTo(Math.cos(an)*rr,HEAD*s+Math.sin(an)*rr*.7);}c.closePath();c.stroke();c.restore();}
 const fr=Math.floor(v*20);for(let i=0;i<5;i++){if(hash(i,fr)<.45)continue;const y=(HEAD-18+hash(i,fr+3)*60)*s,w=(14+30*hash(i,fr+4))*s,x=(hash(i,fr+5)-.5)*60*s;c.save();c.globalAlpha=.75*a;c.fillStyle=i%2?cols.main:'#14051e';c.fillRect(x-w/2,y,w,(1.5+2*hash(i,fr+6))*s);c.restore();}}
// 곧게 날아가는 투사체 공용(위치 함수 · 각도)
const lineFly=(A,B,T0,F)=>tt=>{const u=clamp((tt-T0)/F);return [lerp(A[0],B[0],u),lerp(A[1],B[1],u)];};

// ══════════ 파트너 ══════════
// 바르카(로엔 지원): 적 하나면 단일 24% 강타, 여럿이면 전체 16% · 뽑기 1 — 대검을 휘둘러 **초승달 검격이 앞으로 빠르게 날아감** → 관통하며 바람 결
function pVarka(c,t,s,cols){const T0=.1,F=.2,HIT=T0+F*.55,te=stopT(t,HIT,.12);
 if(t<T0+.04){const u=clamp(t/T0);slashArc(c,t-.0,s,cols,{cx:-170*s,cy:-30*s,rx:44*s,ry:80*s,tilt:0},-1.9,1.3,{w:16,life:.22,seed:62});}
 const tt=te<0?t:HIT+te;if(tt>=T0&&tt<T0+F+.12){const u=clamp((tt-T0)/F),x=lerp(-160,240,u)*s,a=1-in2(clamp((tt-T0-F)/.12)),G={cx:x-62*s,cy:-20*s,rx:78*s,ry:104*s,tilt:0};
  // 꼬리: 지나온 길에 바람 결(그라데이션으로 사라짐)
  for(let i=0;i<5;i++){const y=(-110+i*48+(hash(i,63)-.5)*14)*s,L=(80+60*hash(i,64))*s;inkSpeed(c,x-30*s-L/2,y,0,L,(3+3*hash(i,65))*s,a*.6);}
  calli(c,arcP(G,-1.45,1.45,40,.92),{w:30*s,alpha:.5*a,ink:true,inkCol:'#0b2a26',peak:.5,split:.3,bristles:3,seed:66});
  calli(c,arcP(G,-1.45,1.45,40),{w:26*s,alpha:a,cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.5,split:.3,bristles:5,seed:66,core:.78,glow:1.8,solid:true});}
 if(te<0)return {};
 if(te<.05)flash(c,0,CHEST*s,40*s,cols.main,1-te/.05);c.globalAlpha=1;
 if(te<.5){const a=1-in2(te/.5);c.save();c.rotate(-.05);c.fillStyle=rgba('#0b2a26',.85*a);c.beginPath();c.moveTo(-4*s,-100*s);c.quadraticCurveTo(4*s,CHEST*s,-2*s,60*s);c.quadraticCurveTo(-8*s,CHEST*s,-4*s,-100*s);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',a*(te<.1?1:.5));c.lineWidth=1.4*s;c.beginPath();c.moveTo(-3*s,-100*s);c.quadraticCurveTo(2*s,CHEST*s,-2*s,60*s);c.stroke();c.restore();}
 leafPop(c,0,CHEST*s,s,{main:cols.main,deep:cols.deep},te,{n:6,k:.8,dir:0});
 return {sq:te<.08?.07:0,push:te<.16?10*s*(1-te/.16):0,shake:[Math.exp(-9*te)*Math.sin(te*80)*4*s,0]};}
// 알베도(두린 지원): 보호막 · 두린 공격 카드 뽑기 — 순서: 발밑 태양화 → 보호막 → 빛무리가 올라옴(과녁 = 아군)
function pAlbedo(c,t,s,cols){const y=GY(s),bl=out3(clamp((t-.03)/.28)),fa=1-in2(clamp((t-1.2)/.3));if(fa<=0)return {};
 c.save();c.translate(0,y);c.scale(1,.3);for(let j=0;j<2;j++)for(let i=0;i<6;i++){const an=i/6*TAU+t*.6+j*.52,L=(70-j*26)*s*bl;brushStroke(c,[[Math.cos(an)*10*s,Math.sin(an)*10*s],[Math.cos(an)*L*.55+Math.cos(an+1.57)*L*.18,Math.sin(an)*L*.55+Math.sin(an+1.57)*L*.18],[Math.cos(an)*L,Math.sin(an)*L]],{w:(16-j*5)*s,alpha:.85*fa,cols:{core:'#fff',main:j?'#fff0a0':cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.6,glow:1.4});}
 c.restore();flash(c,0,y-6*s,40*s*bl,cols.main,.45*fa);c.globalAlpha=1;
 shieldDome(c,s,cols,t-.36,{life:1.05});
 spreadMotes(c,0,y,s,cols.main,t-.62,{n:18,R:60,seed:1700,life:.85});return {};}
// 플린스(일루가 지원): 단일 250% · 일루가 보호막 — 굵은 번개 창 셋이 하나씩 꽂히고, 꽂힐 때마다 위에서 번개가 그 창에 내리침. 가운데 창이 과녁
function lance(c,x,y,ang,L,W,a,cols){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;
 // 실루엣: 긴 자루 + 나뭇잎꼴 날 + 날밑. 먹색 몸통에 보랏빛 테 · 흰 날등
 c.fillStyle=cols.deep;c.beginPath();c.moveTo(0,0);c.lineTo(-W*.9,-L*.2);c.lineTo(-W*.17,-L*.24);c.lineTo(-W*.17,-L);c.lineTo(W*.17,-L);c.lineTo(W*.17,-L*.24);c.lineTo(W*.9,-L*.2);c.closePath();c.fill();
 c.strokeStyle=cols.main;c.lineWidth=Math.max(1,W*.12);c.lineJoin='miter';c.stroke();
 c.globalCompositeOperation='lighter';c.strokeStyle='#ffffff';c.lineWidth=Math.max(.8,W*.12);c.beginPath();c.moveTo(0,-L*.03);c.lineTo(0,-L*.2);c.stroke();c.strokeStyle=rgba(cols.main,.9);c.lineWidth=W*.2;c.beginPath();c.moveTo(-W*1.3,-L*.26);c.lineTo(W*1.3,-L*.26);c.stroke();c.restore();}
function pFlins(c,t,s,cols){let sq=0,sh=0;const SP=[[.05,-82,.38],[.2,6,.3,1],[.33,90,.45]];
 SP.forEach(([t0,x,an,main],i)=>{const ca=Math.sin(an),cb=Math.cos(an),y1=FLOOR(s)+4*s,x1=x*s,v=t-t0,F=.06,L=(main?175:145)*s,W=(main?17:13)*s;if(v<0)return;
  if(v<F){const u=v/F,hy=lerp(TOP(c,-230*s),y1,u),hx=x1-ca*(y1-hy)/cb;lance(c,hx,hy,an,L,W,1,cols);return;}
  const w=v-F,a=1-clamp((w-.55)/.25);if(a<=0)return;lance(c,x1,y1,an,L,W,a,cols);
  // 꽂히면 위에서 번개가 그 창으로
  // 낙뢰(강하게): 굵은 본줄기 + 갈래 둘, 1~2프레임마다 모양이 바뀌며 깜빡임 → 점선으로 끊겨 사라짐. 가는 필압 스파크 선이 둘레로
  if(w<.24){const ba=w<.12?1:1-(w-.12)/.12,fr=Math.floor(w*30),tip=[x1,y1-2*s],top=[x1+(hash(i,85)-.5)*50*s,TOP(c,-240*s)];
   if(fr%3!==2||w<.06){bolt(c,top[0],top[1],tip[0],tip[1],s,cols,{w:(main?15:11)*ba,seed:86+i*7+fr,a:ba,dash:w>.12?.35:0});
    [[.45,-1],[.65,1]].forEach(([u,d],j)=>{const p=[lerp(top[0],tip[0],u),lerp(top[1],tip[1],u)];bolt(c,p[0],p[1],p[0]+d*(40+20*hash(j,fr))*s,p[1]+(50+30*hash(j+3,fr))*s,s,cols,{w:(main?5:4)*ba,seed:90+j+fr,a:ba*.85});});}
   if(w<.07)flash(c,tip[0],tip[1],(main?70:50)*s,'#d8d0ff',.9*(1-w/.07));c.globalAlpha=1;sparkLines(c,tip[0],tip[1],s,cols,w,{n:main?12:8,R:main?110:80,life:.3,seed:350+i});}
  if(w<.05)flash(c,x1,y1,(main?42:26)*s,cols.main,1-w/.05);c.globalAlpha=1;zapCrawl(c,x1,y1-10*s,s,cols,w,{n:main?5:3,R:main?40:26,life:.55});boltGround(c,x1,s,cols,w,main?.9:.6);
  if(w<.1){sq=Math.max(sq,main?.1:.05);sh=Math.max(sh,main?1:.6);}});
 return {sq,shake:sh?[Math.sin(t*90)*5*sh*s,Math.sin(t*110)*7*sh*s]:0};}
// 네페르(야호다 지원): 단일 17% · 균열 2 · 뽑기 2 — 크게 돌려차기 한 방(사막의 독 기운) → 균열 둘
function pNefer(c,t,s,cols){const HIT=.2,te=stopT(t,HIT,.27),G={cx:-24*s,cy:-10*s,rx:118*s,ry:62*s,tilt:-.35};
 slashArc(c,te+.12,s,cols,G,-2.7,.35,{w:34,life:.4,seed:96});
 if(te<0)return {};if(te<.06)flash(c,10*s,CHEST*s,52*s,cols.main,1-te/.06);c.globalAlpha=1;
 if(te<.16){const a=1-te/.16;for(let j=0;j<4;j++){const an=-.3+(j-1.5)*.5,L=(34+18*hash(j,97))*s*out3(clamp(te/.03));brushStroke(c,[[20*s,CHEST*s],[20*s+Math.cos(an)*L,CHEST*s+Math.sin(an)*L]],{w:8*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.2,glow:1.3,pow:.6});}}
 crackMark(c,0,(HEAD+6)*s,s,te-.1,{n:2,seed:13});
 return {sq:te<.1?.09:0,push:te<.2?12*s*(1-te/.2):0,shake:[Math.exp(-9*te)*Math.sin(te*80)*5*s,0]};}
// 말라니(키니치 · 추적): 전체 120% · 추적흔 3 · 카드 생성 — 상어가 곧장 튀어나가 도약 → 내리꽂혀 큰 물기둥 하나
function pMualani(c,t,s,cols){const y=GY(s),HIT=.3,te=stopT(t,HIT,.27);
 if(t<HIT){const u=clamp(t/HIT),A=[-190*s,y-20*s],B=[0,y-6*s],x=lerp(A[0],B[0],u),yy=lerp(A[1],B[1],u)-Math.sin(u*Math.PI)*140*s,an=Math.atan2(-Math.cos(u*Math.PI)*140*s*Math.PI+(B[1]-A[1]),(B[0]-A[0]));
  toonFire(c,x,yy,t,{W:9*s,H:70*s,ang:upAng(an+Math.PI),seed:31,pal:TF_WATER,long:true,glow:.25});
  c.save();c.translate(x,yy);c.rotate(an);c.fillStyle='#163c74';c.beginPath();c.ellipse(0,0,36*s,12*s,0,0,TAU);c.fill();c.fillStyle='#e8f6ff';c.beginPath();c.ellipse(4*s,4*s,25*s,5*s,0,0,TAU);c.fill();c.fillStyle='#163c74';c.beginPath();c.moveTo(-32*s,0);c.lineTo(-50*s,-13*s);c.lineTo(-46*s,0);c.lineTo(-50*s,13*s);c.closePath();c.fill();c.beginPath();c.moveTo(-4*s,-10*s);c.lineTo(6*s,-26*s);c.lineTo(12*s,-10*s);c.fill();c.restore();
  if(t<.06){toonFire(c,-190*s,y+4*s,t,{W:24*s,H:60*s,seed:32,pal:TF_WATER,once:.3,glow:0});}return {};}
 toonFire(c,0,y+4*s,te,{W:62*s,H:240*s,seed:33,pal:TF_WATER,once:.7,glow:.45});groundShock(c,0,s,cols,te,{k:1.4,life:.55});
 for(let i=0;i<18;i++){const an=-Math.PI/2+(hash(i,51)-.5)*2.4,sp=(170+220*hash(i,52))*s,v=te,x=Math.cos(an)*sp*v,yy=y-50*s+Math.sin(an)*sp*v+420*s*v*v,a=1-clamp((v-.25)/.25);if(a<=0)continue;c.save();c.globalAlpha=a;c.fillStyle=i%3?'#bfe9ff':'#ffffff';c.beginPath();c.ellipse(x,yy,(2+2*hash(i,53))*s,(3+3*hash(i,53))*s,an,0,TAU);c.fill();c.restore();}
 return {sq:te<.12?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}
// 카치나(키니치 · 분쇄): 단일 · 장막 파괴 · 균열 2 — 연한 빛깔의 넓적한 돌 드릴이 과녁 앞 땅에 쾅 · 쾅 · 쾅 박힐 때마다 흙 파편이 튐 → 장막이 깨지고 기절 별 · 균열 둘
function drillDown(c,x,tipY,s,a,spin){if(a<=0)return;const W=46*s,L=62*s;c.save();c.translate(x,tipY);c.globalAlpha=a;
 c.fillStyle='#e8c87a';c.beginPath();c.moveTo(0,0);c.lineTo(-W,-L);c.lineTo(W,-L);c.closePath();c.fill();
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(-W,-L);c.lineTo(W,-L);c.closePath();c.clip();c.strokeStyle='#fff3cc';c.lineWidth=7*s;for(let i=-2;i<10;i++){const yy=-(i+spin)*14*s;c.beginPath();c.moveTo(-W,yy-10*s);c.lineTo(W,yy+10*s);c.stroke();}c.restore();
 c.strokeStyle='#b88a3a';c.lineWidth=2*s;c.beginPath();c.moveTo(0,0);c.lineTo(-W,-L);c.lineTo(W,-L);c.closePath();c.stroke();
 c.fillStyle='#c9a35a';c.fillRect(-W*.55,-L-18*s,W*1.1,18*s);c.fillStyle='#f4e2b0';c.fillRect(-W*.55,-L-18*s,W*1.1,4*s);c.restore();}
function pKachina(c,t,s,cols){const y=GY(s),X=-16*s,HITS=[.2,.56,.92],LAST=HITS[2],te=stopT(t,LAST,.27),tt=te<0?t:LAST+te;let sq=0,sh=0;
 // 드릴 높이: 떨어져 박히고 → 살짝 튀었다가 → 다시 박힘
 // 박힌 채 잠깐 버팀 → 천천히 들어 올림 → 잠깐 멈춤 → 빠르게 내리꽂음(무겁게)
 let tip;if(tt<HITS[0])tip=lerp(-230,y/s,in2(tt/HITS[0]));else{let k=0;while(k<2&&tt>=HITS[k+1])k++;const d=tt-HITS[k];if(k<2){const gap=HITS[k+1]-HITS[k],hold=.09,up=gap-.18,slam=.06,H=70;tip=d<hold?y/s:d<hold+up?y/s-H*out3((d-hold)/up):d<gap-slam?y/s-H:y/s-H*(1-in2((d-(gap-slam))/slam));}else tip=y/s;}
 const fa=1-in2(clamp((te-.18)/.2));drillDown(c,X,tip*s+6*s,s,fa,tt*14);
 HITS.forEach((h,i)=>{const v=(i===2?te:t-h);if(v<0||v>.6)return;const k=i===2?1.35:1.05;groundShock(c,X,s,cols,v,{k:.7*k,life:.4});if(v<.05){flash(c,X,y,40*k*s,'#fff0c0',1-v/.05);c.globalAlpha=1;sq=Math.max(sq,.05*k);sh=1;}
  for(let j=0;j<10;j++){const an=-Math.PI/2+(hash(j,610+i)-.5)*2.6,sp=(140+180*hash(j,611+i))*k*s,px=X+Math.cos(an)*sp*v,py=y+Math.sin(an)*sp*v+520*s*v*v,a=1-clamp((v-.3)/.25);if(a<=0||py>y+4*s)continue;const r=(3+4*hash(j,612+i))*k*s;c.save();c.globalAlpha=a;c.translate(px,py);c.rotate(hash(j,613)*3);c.fillStyle=j%3?'#7a5a30':'#c49a50';c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r*.8);c.lineTo(r,0);c.lineTo(0,r*.7);c.closePath();c.fill();c.restore();}});
 if(te>=0){wardBreak(c,s,cols,te);crackMark(c,0,(HEAD+4)*s,s,te-.14,{n:2,seed:17});}else{const w=clamp(t/LAST);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.4+.4*w);c.lineWidth=2.4*s;c.beginPath();c.ellipse(0,CHEST*s,70*s,80*s,0,0,TAU);c.stroke();c.restore();}
 return {sq,shake:sh?[0,Math.sin(t*90)*9*s]:0};}
// 리넷(리니 지원): 보호막 · 버리고 다시 뽑기 — 넓은 바람 띠가 보호막 한가운데 높이를 맴돎(과녁 = 아군)
function pLynette(c,t,s,cols){const fa=1-in2(clamp((t-1.05)/.35));if(fa<=0)return {};shieldDome(c,s,cols,t-.1,{life:1.15,R:86});
 for(let i=0;i<3;i++){const on=out3(clamp((t-.08-i*.08)/.25)),G={cx:0,cy:(GY(s)/s-50+(i-1)*12)*s,rx:(108-i*8)*s,ry:(22-i*3)*s,tilt:(i-1)*.06},a0=t*4.2+i*2.1;
  calli(c,arcP(G,a0,a0+2.8*on,32),{w:(9-i*1.5)*s,alpha:.9*fa*on,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.6,split:.4,bristles:3,seed:120+i,core:.5,glow:1.4,solid:true});}
 return {};}
// 리넷 「깜짝 조수」(리니 능력 연계): 전체 20% — 큰 회오리 하나가 전장 가운데서 한 바퀴
function pLynetteAoe(c,t,s,cols){const v=t-.06;if(v<0||v>.75)return {};const u=v/.75,a=1-in2(clamp((u-.6)/.4)),g=out3(clamp(v/.15));
 for(let j=0;j<4;j++){const G={cx:(j-1.5)*4*s,cy:GY(s)-(12+j*34)*s*g,rx:(46+j*24)*s*g,ry:(10+j*4)*s*g,tilt:-.05+j*.03},a0=v*11+j*1.7;calli(c,arcP(G,a0,a0+3.2,26),{w:(9-j*1.2)*s,alpha:a,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.7,split:.4,bristles:3,seed:130+j,core:.5,glow:1.4,solid:true});}
 if(v<.05)flash(c,0,CHEST*s,36*s,cols.main,1-v/.05);c.globalAlpha=1;return {sq:v>.04&&v<.1?.05:0};}
// 타이나리(사이노 지원): 조준점 · 80% 2연타 — 큰 조준 고리가 조여든 뒤, 게임 빌드의 꽃 화살(포물선 궤적 + 줄기를 감는 덩굴) 두 발 → 꽃이 터짐
function pTighnari(c,t,s,cols){let sq=0;aimMark(c,0,CHEST*s,s*1.7,cols,t,{life:1.3});const f=[-185*s,-60*s],to=[0,CHEST*s],FLY=.3;
 [[.22,0,.8],[.32,-22,1.15]].forEach(([T0,off,k],i)=>{const kk0=clamp((t-T0)/FLY),v=t-T0-FLY,P=kk=>[lerp(f[0],to[0],kk),lerp(f[1],to[1],kk)-Math.sin(Math.PI*kk)*(120+off)*s+off*s*.3*Math.sin(Math.PI*kk)];
  if(t<T0)return;if(v<0){const pts=[];for(let q=12;q>=0;q--)pts.push(P(Math.max(0,kk0-q*.05)));brushStroke(c,pts,{w:8*s,alpha:1,cols,tail:'soft',head:'sharp',belly:.85,glow:2});
   brushStroke(c,pts.map(([x,y],q)=>{const qq=q/pts.length,a=t*30+q*1.1+off;return [x+Math.cos(a)*12*s*qq,y+Math.sin(a)*12*s*qq];}),{w:3.4*s,alpha:.8,cols:{core:'#f6ffd0',main:'#7fd23a',deep:'#2c6a10'},tail:'soft',head:'soft',belly:.9,glow:1.4});return;}
  if(v>.5)return;const g=out3(clamp(v/.07))*(1-in2(clamp((v-.12)/.38)));for(let p=0;p<5;p++){const an=p/5*TAU+v*2+i;brushStroke(c,[[0,to[1]],[Math.cos(an)*60*k*s*g,to[1]+Math.sin(an)*60*k*s*g]],{w:20*k*s*g,alpha:g,cols,belly:.6,glow:2});}
  if(v<.05)flash(c,0,to[1],60*k*s,'#ffffff',1-v/.05);c.globalAlpha=1;if(v<.06)sq=Math.max(sq,.05*k);});return {sq};}
// 올로룬(시틀라리 지원): 단일 120% · 뽑은 카드 비용만큼 회복 — 보랏빛 영혼 화살이 곧게, 옆으로 혼불 두 가닥이 따라붙음 → 맞으면 혼불이 피어오름 → 회복 빛점이 아군 쪽으로
function pOroron(c,t,s,cols){const T0=.14,F=.12,HIT=T0+F,from=[-185*s,(CHEST-6)*s],to=[0,CHEST*s];if(t<T0){const u=t/T0;flash(c,from[0],from[1],20*s*u,cols.main,.6*u);c.globalAlpha=1;return {};}
 const v=t-HIT;if(v<0){const p=lineFly(from,to,T0,F)(t);for(let j=0;j<2;j++){const P=[];for(let q=0;q<=14;q++){const f=q/14,x=p[0]-110*s*(1-f);P.push([x,p[1]+(j?1:-1)*Math.sin(f*Math.PI*2+t*30)*7*s*(1-f)]);}brushStroke(c,P,{w:3*s,alpha:.7,cols:{core:'#f6eaff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.4,glow:1.6});}
  brushStroke(c,[[p[0]-40*s,p[1]],[p[0]+6*s,p[1]]],{w:5*s,alpha:1,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.9,glow:1.8});return {};}
 toonFire(c,0,(CHEST+18)*s,v,{W:20*s,H:70*s,seed:150,pal:TF_SOUL,once:.5,glow:.4});if(v<.05)flash(c,0,CHEST*s,30*s,cols.main,1-v/.05);c.globalAlpha=1;
 return {sq:v<.06?.05:0};}
// 각청(감우 지원): 단일 220%(방어력 기반) — 작은 뇌전 표식이 곧게 꽂힘 → 순간이동 베기 셋(가늘고 날카롭게, 각도 제각각) → 위에서 성검 낙뢰 한 번(무거움)
function pKeqing(c,t,s,cols){const STK=.1,HIT=.62,te=stopT(t,HIT,.3);if(t<STK){const p=lineFly([-185*s,CHEST*s],[-18*s,CHEST*s],0,STK)(t);brushStroke(c,[[p[0]-40*s,p[1]],[p[0],p[1]]],{w:3*s,alpha:1,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.6});return {};}
 if(t<HIT+.4){const a=1-clamp((t-HIT)/.2);c.save();c.globalAlpha=a;c.translate(-18*s,CHEST*s);c.fillStyle=cols.main;c.beginPath();c.moveTo(6*s,0);c.lineTo(-10*s,-3*s);c.lineTo(-10*s,3*s);c.fill();c.restore();}
 let sq=0;[[.18,-2.5,-.4,.75],[.29,2.7,.5,-.55],[.4,-2.9,-.2,.12]].forEach(([d,th0,th1,tl],i)=>{const v=t-d;if(v<0)return;slashArc(c,v,s,cols,{cx:0,cy:CHEST*s,rx:150*s,ry:30*s,tilt:tl},th0,th1,{w:15,life:.24,seed:160+i,core:.8});if(v<.04){flash(c,0,CHEST*s,22*s,'#ffffff',1-v/.04);sq=.04;}});c.globalAlpha=1;
 if(t>HIT-.08&&te<.24){const u=clamp((t-(HIT-.08))/.08),fade=te<0?1:1-te/.24;const y0=TOP(c,-200*s),y1=lerp(y0,CHEST*s,u);calli(c,[[2*s,y0],[0,y1]],{w:20*s*fade,alpha:.7*fade,ink:true,inkCol:'#0a0618',peak:.9,split:.3,bristles:3,seed:170});
  brushStroke(c,[[2*s,y0],[0,y1]],{w:9*s*fade,alpha:fade,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.9,glow:2});if(te>=0)bolt(c,0,y0,0,FLOOR(s),s,cols,{w:6*fade,seed:171,a:fade});}
 if(te<0)return {sq};
 if(te<.06)flash(c,0,CHEST*s,54*s,cols.main,1-te/.06);c.globalAlpha=1;boltGround(c,0,s,cols,te,.9);zapCrawl(c,0,CHEST*s,s,cols,te,{n:5,R:44,life:.6});sparkLines(c,0,CHEST*s,s,cols,te,{n:10,R:90,life:.3,seed:350});
 return {sq:te<.1?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*7*s]};}
// 엠버(콜레이 지원): 단일 200% · 위축 · 미끼 — 바론 버니가 포물선으로 던져짐(던지기라 곡선) → 과녁 앞에 떨어져 통통 → 째깍 → 불 폭발(구멍이 파먹는 덩어리, 주황 · 노랑) → 위축 · 바론 버니 잔해가 미끼로 남음
function pAmber(c,t,s,cols){const y=GY(s),FLY=.34,LAND=[-24*s,y-12*s],BOOM=.72,te=stopT(t,BOOM,.27);
 const bunny=(x,yy,rot,a,sc=1)=>{if(a<=0)return;c.save();c.translate(x,yy);c.rotate(rot);c.globalAlpha=a;c.fillStyle='#d8341e';c.beginPath();c.ellipse(0,0,10*s*sc,12*s*sc,0,0,TAU);c.fill();c.beginPath();c.ellipse(-5*s*sc,-16*s*sc,3*s*sc,9*s*sc,-.2,0,TAU);c.ellipse(5*s*sc,-16*s*sc,3*s*sc,9*s*sc,.2,0,TAU);c.fill();c.fillStyle='#fff1d8';c.beginPath();c.arc(-3*s*sc,-2*s*sc,2*s*sc,0,TAU);c.arc(3*s*sc,-2*s*sc,2*s*sc,0,TAU);c.fill();c.restore();};
 if(t<FLY){const u=t/FLY,x=lerp(-190*s,LAND[0],u),yy=lerp(-40*s,LAND[1],u)-Math.sin(u*Math.PI)*110*s;bunny(x,yy,u*7,1);return {};}
 if(te<0){const w=t-FLY,b=Math.abs(Math.sin(w*18))*Math.exp(-6*w)*14*s,tick=Math.floor(w*12)%2;bunny(LAND[0],LAND[1]-b,0,1);if(tick)flash(c,LAND[0],LAND[1],18*s,'#ffb04a',.7);c.globalAlpha=1;return {};}
 toonFire(c,LAND[0],y+4*s,te,{W:44*s,H:150*s,seed:181,pal:TF_FIRE,once:.62,glow:.5});[[-56,.05,.5],[30,.08,.6]].forEach(([dx,d,k],i)=>toonFire(c,LAND[0]+dx*s,y+4*s,te-d,{W:(16+16*k)*s,H:(46+60*k)*s,seed:184+i,pal:TF_FIRE,once:.45,glow:.15}));
 groundShock(c,LAND[0],s,cols,te,{k:1});embers(c,LAND[0],y-30*s,s,te,{n:14,k:1.1,seed:186});
 // 위축: 아래로 처지는 어두운 방울(과녁 머리 위)
 for(let i=0;i<4;i++){const v=te-.25-i*.06;if(v<0||v>.6)continue;const a=1-clamp((v-.4)/.2);c.save();c.globalAlpha=.8*a;c.fillStyle=i%2?'#3a2030':'#5a3a4a';c.beginPath();c.ellipse((-18+i*12)*s,(HEAD-30)*s+50*s*v*v,2.6*s,4*s,0,0,TAU);c.fill();c.restore();}
 return {sq:te<.12?.1:0,shake:[Math.exp(-8*te)*Math.sin(te*80)*5*s,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}

// ══════════ 적 · 심연 / 천공 (공격자는 오른쪽, 과녁 = 아군) ══════════
const RX=180; // 적 위치(오른쪽)
// 진드기 「침식의 이빨」: 위아래 송곳니 획이 오른쪽에서 맞물림 → 분홍 독 방울 · 침식 얼룩
function eBite(c,t,s,cols){const HIT=.16,te=stopT(t,HIT,.08);const k=te<0?out3(clamp(t/HIT)):1,gap=(1-k)*34*s,Ra=te<0?1:1-in2(clamp((te-.06)/.16));
 if(Ra>0)[-1,1].forEach(d=>{const y0=CHEST*s+d*(10*s+gap),P=[[60*s,y0+d*20*s],[20*s,y0+d*4*s],[-24*s,y0-d*6*s]];calli(c,P,{w:16*s,alpha:.6*Ra,ink:true,inkCol:'#14051e',peak:.7,split:.3,bristles:3,seed:200+d});calli(c,P,{w:11*s,alpha:Ra,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffe6fb'},peak:.7,split:.3,bristles:3,seed:200+d,core:.6,glow:1.4,solid:true});});
 if(te<0)return {};if(te<.05)flash(c,0,CHEST*s,26*s,cols.main,1-te/.05);c.globalAlpha=1;
 for(let i=0;i<5;i++){const v=te-.04-i*.04;if(v<0||v>.6)continue;const a=1-clamp((v-.4)/.2);c.save();c.globalAlpha=a;c.fillStyle=i%2?cols.main:'#ff9bf0';c.beginPath();c.ellipse((-14+i*8)*s,(CHEST+6)*s+90*s*v*v,2.4*s,3.6*s,0,0,TAU);c.fill();c.restore();}
 const sa=1-in2(clamp((te-.35)/.4));c.save();c.globalAlpha=.6*sa;c.fillStyle='#4a0e66';c.beginPath();c.ellipse(-4*s,(CHEST+4)*s,14*s,9*s,.3,0,TAU);c.fill();c.restore();return {sq:te<.06?.05:0,push:te<.12?-6*s*(1-te/.12):0};}
// 진드기 「균열의 도약」: 오른쪽에서 포물선으로 뛰어들어(도약이라 곡선) 내리찍음 → 어두운 금이 사방으로 · 땅 파동
function eLeap(c,t,s,cols){const HIT=.32,te=stopT(t,HIT,.27);if(te<0){const u=t/HIT,x=lerp(RX,10,u)*s,y=lerp(0,CHEST,u)*s-Math.sin(u*Math.PI)*110*s;flash(c,x,y,16*s,cols.main,.8);c.globalAlpha=1;
  const p0=[lerp(RX,10,Math.max(0,u-.12))*s,lerp(0,CHEST,Math.max(0,u-.12))*s-Math.sin(Math.max(0,u-.12)*Math.PI)*110*s];calli(c,[p0,[x,y]],{w:14*s,alpha:.7,ink:true,inkCol:'#14051e',peak:.9,split:.3,bristles:3,seed:210});brushStroke(c,[p0,[x,y]],{w:5*s,alpha:1,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.5});return {};}
 if(te<.06)flash(c,0,CHEST*s,40*s,cols.main,1-te/.06);c.globalAlpha=1;groundShock(c,0,s,cols,te,{k:.9});
 if(te<.4){const a=1-in2(te/.4);for(let i=0;i<7;i++){const an=i/7*TAU+hash(i,211)*.6,L=(30+30*hash(i,212))*s*out3(clamp(te/.05)),k1=an+(hash(i,213)-.5)*.9,m=[Math.cos(an)*L*.5,CHEST*s+Math.sin(an)*L*.5],e=[m[0]+Math.cos(k1)*L*.5,m[1]+Math.sin(k1)*L*.5];
  c.save();c.strokeStyle=`rgba(20,5,30,${.9*a})`;c.lineWidth=3.4*s;c.beginPath();c.moveTo(0,CHEST*s);c.lineTo(...m);c.lineTo(...e);c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,a);c.lineWidth=1.2*s;c.beginPath();c.moveTo(0,CHEST*s-1.5*s);c.lineTo(m[0],m[1]-1.5*s);c.lineTo(e[0],e[1]-1.5*s);c.stroke();c.restore();}}
 return {sq:te<.1?.09:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*6*s]};}
// 마디벌레 「흔적 추적」: 땅을 따라 점선 흔적이 기어 와 → 발밑에서 짧은 촉수가 튀어 오름
function eTrail(c,t,s,cols){const y=GY(s),HIT=.36,te=stopT(t,HIT,.08),u=clamp(t/HIT);for(let i=0;i<10;i++){const f=i/10;if(f>u)break;const x=lerp(RX,0,f)*s+(hash(i,220)-.5)*6*s,a=1-clamp((t-f*HIT-.4)/.3);if(a<=0)continue;c.save();c.globalAlpha=.8*a;c.fillStyle=i%2?'#4a0e66':cols.main;c.beginPath();c.ellipse(x,y-1*s,(5+2*hash(i,221))*s,2*s,0,0,TAU);c.fill();c.restore();}
 if(te<0)return {};const g=out3(clamp(te/.07)),a=1-in2(clamp((te-.15)/.2)),P=[[4*s,y],[14*s,y-40*s*g],[-6*s,y-80*s*g]];calli(c,P,{w:13*s,alpha:.6*a,ink:true,inkCol:'#14051e',peak:.3,split:.3,bristles:3,seed:222});calli(c,P,{w:8*s,alpha:a,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffe6fb'},peak:.3,split:.3,bristles:3,seed:222,core:.5,glow:1.4,solid:true});
 return {sq:te<.06?.04:0};}
// 마디벌레 「마디 휘감기」: 땅에서 마디진 덩굴이 솟아 몸을 앞뒤로 감고 조였다 풀림
function eCoil(c,t,s,cols){const y=GY(s),g=out3(clamp((t-.04)/.3)),sq=t>.34&&t<.6?.06*Math.sin((t-.34)/.26*Math.PI):0,a=1-in2(clamp((t-.75)/.3));if(a<=0)return {};
 for(let pass=0;pass<2;pass++){const P=[];for(let i=0;i<=40;i++){const u=i/40*g,an=u*TAU*2.2,front=Math.sin(an)>0;if((pass===0)===front)continue;P.push([Math.cos(an)*(36-6*u)*s,y-u*130*s]);}
  for(let i=0;i<P.length-1;i++){if(hash(i,230)<.15)continue;calli(c,[P[i],P[i+1]],{w:(pass?11:7)*s,alpha:(pass?1:.45)*a,cols:{main:pass?mixW(cols.main,.2):cols.deep,deep:cols.deep,core:'#ffe6fb'},peak:.5,split:0,bristles:2,seed:231+i,core:pass?.35:0,glow:1.1,solid:true});}}
 return {sq};}
// 추적자 「추적 표식」: 아군 가슴에 날카로운 획으로 표식(원 + X)이 새겨지고 남음
function eMark(c,t,s,cols){const a=1-in2(clamp((t-1.1)/.3));[[.06,-1,1],[.14,1,1]].forEach(([d,dd],i)=>{const v=t-d;if(v<0)return;const g=out3(clamp(v/.06));brushStroke(c,[[-16*dd*s,(CHEST-16)*s],[lerp(-16*dd,16*dd,g)*s,lerp(CHEST-16,CHEST+16,g)*s]],{w:5*s,alpha:a,cols:{core:'#fff',main:'#ff5a8a',deep:'#a01848'},head:'sharp',tail:'sharp',belly:.6,glow:1.5});});
 const v=t-.22;if(v>0){const g=out3(clamp(v/.14));brushRing(c,0,CHEST*s,26*s,1,{w:2.6*s*g,alpha:a,cols:{core:'#fff',main:'#ff5a8a',deep:'#a01848'},pieces:3,front:-1,seed:240,gap:.25,glow:1.4});if(v<.08)flash(c,0,CHEST*s,30*s,'#ff5a8a',.6*(1-v/.08));c.globalAlpha=1;}return {};}
// 추적자 「갈라진 추격」: 갈래낫 두 획이 엇갈려 X(오른쪽 위 · 오른쪽 아래에서) — 끝이 두 갈래로 갈라짐, 무거움
function eScythe(c,t,s,cols){const H1=.14,H2=.28,t1=stopT(t,H1,.1),t2=stopT(t,H2,.27);slashArc(c,t1,s,cols,{cx:30*s,cy:CHEST*s,rx:110*s,ry:38*s,tilt:.55},-.6,2.2,{w:18,life:.3,seed:250});slashArc(c,t2,s,cols,{cx:30*s,cy:CHEST*s,rx:110*s,ry:38*s,tilt:-.55},.6,-2.2,{w:22,life:.34,seed:251});
 [[t1,.55],[t2,-.55]].forEach(([v,tl])=>{if(v<0||v>.25)return;const a=1-v/.25;for(let j=-1;j<=1;j+=2){const an=Math.PI+tl+j*.35;brushStroke(c,[[-70*s,(CHEST-tl*40)*s],[-70*s+Math.cos(an)*30*s,(CHEST-tl*40)*s+Math.sin(an)*30*s]],{w:5*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.3,glow:1.3});}});
 if(t2>=0&&t2<.06)flash(c,0,CHEST*s,40*s,cols.main,1-t2/.06);c.globalAlpha=1;return {sq:(t1>=0&&t1<.06)||(t2>=0&&t2<.1)?.07:0,shake:t2>=0?[Math.exp(-8*t2)*Math.sin(t2*80)*5*s,0]:0};}
// 부유체 「이끌림의 촉수」: 오른쪽에서 물결치는 촉수가 뻗어 채찍처럼 휘감아 침(빨판 점)
function eTentacle(c,t,s,cols){const HIT=.24,te=stopT(t,HIT,.08),g=te<0?out3(clamp(t/HIT)):1,Ra=te<0?1:1-in2(clamp((te-.1)/.2)),P=[];for(let i=0;i<=24;i++){const u=i/24*g;P.push([lerp(RX,0,u)*s,(CHEST-30)*s+Math.sin(u*TAU*1.3+t*8)*22*s*(1-u*.5)+u*30*s]);}
 if(Ra>0){calli(c,P,{w:20*s,alpha:.7*Ra,ink:true,inkCol:'#14051e',peak:.15,split:.4,bristles:3,seed:260});calli(c,P,{w:13*s,alpha:Ra,cols:{main:mixW(cols.main,.15),deep:cols.deep,core:'#ff9bf0'},peak:.15,split:.4,bristles:3,seed:260,core:.35,glow:1.2,solid:true});
  for(let i=4;i<P.length-2;i+=3){c.save();c.globalAlpha=Ra;c.fillStyle='#ffd6f6';c.beginPath();c.arc(P[i][0],P[i][1]+5*s,1.8*s,0,TAU);c.fill();c.restore();}}
 if(te<0)return {};if(te<.05)flash(c,0,CHEST*s,24*s,cols.main,1-te/.05);c.globalAlpha=1;return {sq:te<.06?.05:0,push:te<.14?-8*s*(1-te/.14):0};}
// 부유체 「응시하는 눈」(정신): 머리 위에 눈이 뜨이고 시선이 내리꽂힘 → 머리로 일그러진 물결
function eGaze(c,t,s,cols){const op=out3(clamp((t-.04)/.18)),cl=1-out3(clamp((t-.85)/.15)),o=op*cl,ex=0,ey=(HEAD-56)*s;if(o>0){c.save();c.translate(ex,ey);c.fillStyle='#14051e';c.beginPath();c.moveTo(-34*s,0);c.quadraticCurveTo(0,-22*s*o,34*s,0);c.quadraticCurveTo(0,22*s*o,-34*s,0);c.fill();
  c.save();c.clip();c.fillStyle=cols.main;c.beginPath();c.arc(0,0,11*s,0,TAU);c.fill();c.fillStyle='#ffe6fb';c.beginPath();c.ellipse(0,0,2.4*s,8*s,0,0,TAU);c.fill();c.restore();c.strokeStyle=cols.main;c.lineWidth=1.6*s;c.beginPath();c.moveTo(-34*s,0);c.quadraticCurveTo(0,-22*s*o,34*s,0);c.quadraticCurveTo(0,22*s*o,-34*s,0);c.stroke();c.restore();}
 const v=t-.3;if(v>0&&v<.18){const a=1-v/.18;c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,ey,0,HEAD*s);g.addColorStop(0,rgba(cols.main,.7*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.moveTo(-6*s,ey);c.lineTo(6*s,ey);c.lineTo(22*s,HEAD*s);c.lineTo(-22*s,HEAD*s);c.closePath();c.fill();c.restore();}
 mindHit(c,s,cols,t-.34);return {sq:t>.34&&t<.4?.03:0};}
// 포식자 「공허한 변형」(자기 강화): 오른쪽 적 둘레로 가시가 돋았다 들어가며 껍질을 바꿈
function eMorph(c,t,s,cols){const x0=RX*s*.82,y0=(CHEST+6)*s;for(let i=0;i<9;i++){const an=-Math.PI/2+(i/8-.5)*2.6+(hash(i,270)-.5)*.2,on=t-.05-hash(i,271)*.2,g=on<0?0:out3(clamp(on/.1))*(1-in2(clamp((on-.45)/.25)));if(g<=0)continue;const L=(34+30*hash(i,272))*s*g,P=[[x0+Math.cos(an)*24*s,y0+Math.sin(an)*24*s],[x0+Math.cos(an)*(24*s+L),y0+Math.sin(an)*(24*s+L)]];
  calli(c,P,{w:11*s,alpha:.8,ink:true,inkCol:'#14051e',peak:.15,split:0,bristles:2,seed:273+i});brushStroke(c,P,{w:4*s,alpha:g,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',glow:1.3});}
 const pa=Math.sin(Math.PI*clamp((t-.05)/.7));c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x0,y0,0,x0,y0,60*s);g.addColorStop(0,rgba(cols.main,.35*pa));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(x0,y0,60*s,0,TAU);c.fill();c.restore();return {};}
// 포식자 「의태 · 강습」(3타): 가시 셋이 높이 · 박자 제각각으로 곧게 찔러 들어옴
function eLunge(c,t,s,cols){let sq=0,push=0;[[.08,-6,.06],[.19,-40,.05],[.27,10,.08]].forEach(([d,y,F],i)=>{const v=t-d;if(v<-F||v>.3)return;const tipX=v<0?lerp(RX,0,1+v/F):0,a=v<0?1:1-clamp(v/.22),yy=(CHEST+y)*s,P=[[(tipX+130)*s,yy],[tipX*s,yy]];
  calli(c,P,{w:16*s,alpha:.7*a,ink:true,inkCol:'#14051e',peak:.95,split:.2,bristles:3,seed:280+i});brushStroke(c,P,{w:6*s,alpha:a,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.9,glow:1.6});
  if(v>=0&&v<.05){flash(c,0,yy,22*s,cols.main,1-v/.05);c.globalAlpha=1;sq=.05;push=-7*s;}});return {sq,push};}
// 포식자 「공허의 속삭임」(정신): 어두운 혼 세 가닥이 소용돌이치며 머리로 스며듦
function eWhisper(c,t,s,cols){for(let i=0;i<3;i++){const v=t-.04-i*.06,u=clamp(v/.45);if(v<0||u>=1)continue;const P=[];for(let q=0;q<=14;q++){const f=Math.max(0,u-.25)+.25*q/14,r=(110*(1-f))*s,an=f*TAU*1.2+i*2.1;P.push([Math.cos(an)*r,HEAD*s+Math.sin(an)*r*.55]);}
  brushStroke(c,P,{w:5*s,alpha:.9*(1-in2(u)),cols:{core:'#ffe6fb',main:cols.main,deep:'#14051e'},head:'sharp',tail:'soft',belly:.4,glow:1.4});}mindHit(c,s,cols,t-.44);return {};}
// 고치 「코어의 수축」: 오른쪽 적의 코어로 고리가 빨려 들어감 → 맥박 한 번이 왼쪽으로 밀려와 부딪힘
function eContract(c,t,s,cols){const x0=RX*s*.82,y0=CHEST*s;for(let i=0;i<3;i++){const u=clamp((t-.02-i*.06)/.26);if(u<=0||u>=1)continue;ring(c,x0,y0,(60-50*u)*s,2.4*s,cols.main,u,1);}
 const v=t-.34;if(v>0&&v<.3){const u=v/.3,x=lerp(x0,0,out3(u));c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,1-u*.6);c.lineWidth=(7-3*u)*s;c.beginPath();c.ellipse(x,y0,(14+10*u)*s,(50+20*u)*s,0,Math.PI*.5,Math.PI*1.5);c.stroke();c.restore();}
 const te=t-.56;if(te<0)return {};if(te<.05)flash(c,0,y0,30*s,cols.main,1-te/.05);c.globalAlpha=1;return {sq:te<.06?.05:0,push:te<.12?-8*s*(1-te/.12):0};}
// 고치 「균열 분출」: 아군 발밑 땅이 갈라짐 → 심연 덩어리가 솟구침(구멍이 파먹는 방식, 심연색) · 무거움
function eErupt(c,t,s,cols){const y=GY(s),HIT=.3,te=stopT(t,HIT,.27),g=out3(clamp(t/.2));c.save();c.strokeStyle='#14051e';c.lineWidth=4*s;c.beginPath();c.moveTo(-70*s*g,y);for(let i=1;i<=8;i++)c.lineTo(lerp(-70,70,i/8)*s*g,y+(hash(i,290)-.5)*6*s);c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.9);c.lineWidth=1.4*s;c.stroke();c.restore();
 if(te<0)return {sq:.02*Math.sin(t*90)};toonFire(c,0,y+4*s,te,{W:40*s,H:170*s,seed:291,pal:(cols&&cols.tf)||TF_ABYSS,once:.55,glow:.35});[[-50,.05,.5],[44,.07,.45]].forEach(([x,d,k],i)=>toonFire(c,x*s,y+4*s,te-d,{W:(16+16*k)*s,H:(50+60*k)*s,seed:293+i,pal:(cols&&cols.tf)||TF_ABYSS,once:.42,glow:0}));
 groundShock(c,0,s,cols,te,{k:1.1});return {sq:te<.1?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}
// 고치 「맥동하는 공포」(정신): 심장 박동처럼 두 번 — 아군 둘레로 검붉은 고리가 조여듦
function eDread(c,t,s,cols){let sq=0;[.1,.38].forEach((d,i)=>{const v=t-d;if(v<0||v>.35)return;const u=v/.35;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ff3a7a',(1-u)*.8);c.lineWidth=(6-4*u)*s;c.beginPath();c.ellipse(0,CHEST*s,(120-70*u)*s,(140-80*u)*s,0,0,TAU);c.stroke();c.restore();if(v<.05)sq=.04;});mindHit(c,s,{...cols,main:'#ff3a7a'},t-.5);return {sq,shake:[Math.sin(t*60)*(t>.1&&t<.5?2:0)*s,0]};}
// 모태 「어둠의 부름」: 오른쪽 위에 눈 박힌 구멍이 열리고 촉수가 늘어짐(부유체를 부름)
function eCall(c,t,s,cols){const x0=RX*s*.7,y0=-110*s,o=out3(clamp((t-.04)/.3))*(1-in2(clamp((t-1.1)/.3)));if(o<=0)return {};
 c.save();c.fillStyle='#0a0210';c.beginPath();c.ellipse(x0,y0,50*s*o,20*s*o,0,0,TAU);c.fill();c.strokeStyle=cols.main;c.lineWidth=2*s;c.stroke();c.restore();
 for(let i=0;i<5;i++){const ex=x0+(hash(i,300)-.5)*70*s*o,ey=y0+(hash(i,301)-.5)*20*s*o,bl=Math.sin(t*4+i*2)>-.6?1:.1;c.save();c.fillStyle=rgba(cols.main,o*bl);c.beginPath();c.ellipse(ex,ey,3*s,1.6*s*bl,0,0,TAU);c.fill();c.restore();}
 for(let i=0;i<4;i++){const P=[];const L=(60+50*hash(i,302))*o;for(let q=0;q<=12;q++){const f=q/12;P.push([x0+(i-1.5)*22*s+Math.sin(f*6+t*5+i)*8*s*f,y0+10*s+f*L*s]);}calli(c,P,{w:7*s,alpha:.85*o,ink:true,inkCol:'#14051e',peak:.15,split:.4,bristles:2,seed:303+i});brushStroke(c,P,{w:2.6*s,alpha:o,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.3,glow:1.2});}
 return {};}
// 모태 「내리꽂는 그림자」: 그림자 가시가 위에서 불규칙하게 꽂힘, 하나가 아군을 꿰뚫음
function eShadowSpikes(c,t,s,cols){let sq=0;[[.06,70,.2],[.12,-80,-.15],[.19,0,0,1],[.24,128,.25],[.3,-140,-.2]].forEach(([d,x,an,main],i)=>{const v=t-d,F=.07,y1=main?CHEST*s:GY(s),x1=x*s,L=(main?150:110)*s;if(v<0)return;const ca=Math.sin(an),cb=Math.cos(an);
  if(v<F){const u=v/F,hy=lerp(-220*s,y1,u),hx=x1-ca*(y1-hy);calli(c,[[hx+ca*L,hy-cb*L],[hx,hy]],{w:(main?18:12)*s,alpha:.9,ink:true,inkCol:'#0a0210',peak:.95,split:.2,bristles:3,seed:310+i});brushStroke(c,[[hx+ca*L*.6,hy-cb*L*.6],[hx,hy]],{w:2.4*s,alpha:1,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.2});return;}
  const w=v-F,a=1-clamp((w-.45)/.25);if(a<=0)return;calli(c,[[x1+ca*L*.7,y1-cb*L*.7],[x1,y1]],{w:(main?14:10)*s,alpha:.9*a,ink:true,inkCol:'#0a0210',peak:.95,split:.2,bristles:3,seed:310+i});if(w<.05)flash(c,x1,y1,(main?36:18)*s,cols.main,1-w/.05);c.globalAlpha=1;if(!main)groundShock(c,x1,s,cols,w,{k:.35,life:.3});if(main&&w<.08)sq=.08;});return {sq};}
// 모태 「악몽의 파도」(정신 · 큰 공격): 오른쪽에서 심연 불결의 벽이 전장을 덮치며 지나감(뒤쪽 투명) · 눈이 박힘
function eNightWave(c,t,s,cols){const sw=out3(clamp((t-.04)/.5)),x=lerp(230,-200,sw)*s,a=1-in2(clamp((t-.75)/.3));if(a>0){fireFront(c,x,-20*s,Math.PI+.15,130*s,(70+30*sw)*s,t,{a:.9*a,seed:320,pal:(cols&&cols.tf)||TF_ABYSS});
  for(let i=0;i<4;i++){const ex=x+(18+hash(i,321)*40)*s,ey=(-120+i*60+hash(i,322)*20)*s;c.save();c.globalAlpha=a;c.fillStyle='#ffe6fb';c.beginPath();c.ellipse(ex,ey,4*s,2*s,0,0,TAU);c.fill();c.fillStyle='#14051e';c.beginPath();c.arc(ex,ey,1.4*s,0,TAU);c.fill();c.restore();}}
 const hv=t-.3;if(hv>0)mindHit(c,s,cols,hv,{k:1.2});return {sq:hv>0&&hv<.08?.06:0,shake:hv>0&&hv<.4?[Math.sin(t*70)*3*s,0]:0};}
// ── 천공 ──
// 관측자 「영역 검출」: 가는 초승달 빛이 오른쪽에서 전장을 훑고 지나가며 아군에게 옅은 빛 자국
function eScan(c,t,s,cols){const u=out3(clamp((t-.04)/.5)),x=lerp(220,-220,u)*s,a=1-in2(clamp((t-.6)/.25));if(a>0){const G={cx:x+40*s,cy:-30*s,rx:46*s,ry:150*s,tilt:0};calli(c,arcP(G,Math.PI*.55,Math.PI*1.45,30),{w:8*s,alpha:a,cols:{main:mixW(cols.main,.4),deep:cols.main,core:'#ffffff'},peak:.5,split:.3,bristles:3,seed:330,core:.7,glow:1.8,solid:true});}
 const v=t-.3;if(v>0&&v<.7){const ma=1-clamp(v/.7);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.7*ma);c.lineWidth=1.4*s;c.beginPath();c.arc(0,CHEST*s,22*s,0,TAU);c.stroke();c.restore();}return {};}
// 관측자 「관측의 시선」(정신): 머리 위에 초승달 눈이 뜨이고 가는 빛살이 모여듦
function eCrescentGaze(c,t,s,cols){const o=out3(clamp((t-.04)/.2))*(1-in2(clamp((t-.9)/.2))),ey=(HEAD-58)*s;if(o>0){const G={cx:0,cy:ey,rx:30*s,ry:30*s,tilt:0};calli(c,arcP(G,.4,Math.PI-.4,24),{w:7*s*o,alpha:o,cols:{main:cols.main,deep:cols.deep,core:'#ffffff'},peak:.5,split:.3,bristles:3,seed:340,core:.7,glow:1.8,solid:true});flash(c,0,ey+20*s,14*s,'#ffffff',.6*o);c.globalAlpha=1;}
 for(let i=0;i<6;i++){const v=t-.22-i*.03;if(v<0||v>.25)continue;const an=-Math.PI/2+(i/5-.5)*1.4,r=90*s*(1-v/.25);brushStroke(c,[[Math.cos(an)*(r+30*s),HEAD*s+Math.sin(an)*(r+30*s)],[Math.cos(an)*r,HEAD*s+Math.sin(an)*r]],{w:2*s,alpha:1-v/.25,cols:{core:'#fff',main:cols.main,deep:cols.main},head:'sharp',tail:'sharp',glow:1.2});}
 mindHit(c,s,cols,t-.45);return {};}
// 관측자 「관측된 결말」: 커다란 초승달 칼날이 위에서 세로로 내려 벰 → 땅 파동 · 무거움
function eVerdict(c,t,s,cols){const HIT=.3,te=stopT(t,HIT,.3);if(t<HIT){const p=clamp(t/HIT);flash(c,0,-190*s,30*s*p,cols.main,.5*p);c.globalAlpha=1;}
 slashArc(c,te+.07,s,cols,{cx:70*s,cy:-40*s,rx:80*s,ry:150*s,tilt:0},-2.2,-4.0,{w:30,life:.4,seed:350});if(te<0)return {};
 if(te<.06)flash(c,0,CHEST*s,50*s,'#ffffff',1-te/.06);c.globalAlpha=1;groundShock(c,0,s,cols,te,{k:1.2});return {sq:te<.12?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}
// 파수 「침묵의 검출」: 오른쪽에 관측의 결정 둘이 펼쳐지고, 가는 고리가 전장을 훑음
function eDetect(c,t,s,cols){for(let i=0;i<2;i++){const g=out3(clamp((t-.1-i*.08)/.2)),fa=1-in2(clamp((t-1.1)/.3)),x=(RX-20-i*44)*s*.85,y=(-90+i*34)*s+Math.sin(t*3+i)*4*s;if(g<=0||fa<=0)continue;c.save();c.translate(x,y);c.scale(g,g);c.globalAlpha=fa;c.fillStyle='rgba(255,240,190,.35)';c.strokeStyle='#ffffff';c.lineWidth=1.4*s;c.beginPath();c.moveTo(0,-18*s);c.lineTo(9*s,0);c.lineTo(0,18*s);c.lineTo(-9*s,0);c.closePath();c.fill();c.stroke();c.restore();flash(c,x,y,20*s*g,cols.main,.4*fa);c.globalAlpha=1;}
 const u=clamp((t-.3)/.5);if(u>0&&u<1)ring(c,RX*s*.6,CHEST*s,(30+260*out3(u))*s,2*s,cols.main,1-u,.6);return {};}
// 파수 「타락한 별빛」(정신): 검보랏빛 심을 품은 별이 아군 둘레에 불규칙하게 떨어짐
function eFallenStar(c,t,s,cols){[[.05,-40,.8],[.12,22,1],[.17,-8,.7],[.24,48,.6],[.3,-62,.6]].forEach(([d,x,k],i)=>{const v=t-d,F=.16;if(v<0)return;const y1=(i===1?HEAD:CHEST+10)*s;if(v<F){const u=v/F,y=lerp(-200*s,y1,u*u),xx=x*s+(1-u)*30*s;brushStroke(c,[[xx+12*s,y-40*s],[xx,y]],{w:3*k*s,alpha:.9,cols:{core:'#fff',main:cols.main,deep:'#5a24b8'},head:'sharp',tail:'soft',glow:1.3});sparkle4(c,xx,y,9*k*s,1,'#fff4c4');c.save();c.fillStyle='#3a1050';c.beginPath();c.arc(xx,y,2.4*k*s,0,TAU);c.fill();c.restore();return;}
  const w=v-F;if(w>.3)return;flash(c,x*s,y1,22*k*s,'#8a3ac0',.6*(1-w/.3));c.globalAlpha=1;sparkle4(c,x*s,y1,12*k*s*(1-w/.3),1-w/.3,'#fff4c4');});mindHit(c,s,{...cols,main:'#b070e0'},t-.45);return {};}
// 파수 「별의 심판」: 위에서 넓은 빛기둥이 내려앉음(가장자리 투명 · 화면 번쩍임 없음) → 땅에 별 문양 · 파동 · 무거움
function eJudgment(c,t,s,cols){const HIT=.4,te=stopT(t,HIT,.3),y=GY(s);const pre=clamp(t/HIT);if(te<0){ring(c,0,y,(90-40*pre)*s,2*s,cols.main,pre,.22);return {};}
 const a=1-in2(clamp((te-.15)/.4)),w=(70+20*out3(clamp(te/.1)))*s;c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.3,rgba(cols.main,.5*a));g.addColorStop(.5,rgba('#ffffff',.85*a));g.addColorStop(.7,rgba(cols.main,.5*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.fillRect(-w,-230*s,w*2,y+230*s);c.restore();
 c.save();c.translate(0,y);c.scale(1,.26);for(let i=0;i<8;i++){const an=i/8*TAU,L=(i%2?60:100)*s*out3(clamp(te/.12));brushStroke(c,[[0,0],[Math.cos(an)*L,Math.sin(an)*L]],{w:6*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',glow:1.4});}c.restore();
 groundShock(c,0,s,cols,te,{k:1.3,life:.5});return {sq:te<.12?.11:0,shake:[0,Math.exp(-7*te)*Math.sin(te*90)*9*s]};}
// 케루빔 「사도의 부름」: 오른쪽에 광륜 두른 날개 금서 셋이 펼쳐짐(높이 · 박자 불규칙)
function eTomes(c,t,s,cols){[[.06,150,-120],[.15,104,-70],[.22,176,-36]].forEach(([d,x,y],i)=>{const g=out3(clamp((t-d)/.22)),fa=1-in2(clamp((t-1.1)/.3));if(g<=0||fa<=0)return;const X=x*s,Y=y*s+Math.sin(t*3+i)*4*s,fl=Math.sin(t*10+i)*.3;
  c.save();c.translate(X,Y);c.globalAlpha=fa;c.scale(g,g);[-1,1].forEach(d2=>{c.fillStyle='rgba(255,245,210,.85)';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d2*22*s,(-16+fl*10)*s,d2*34*s,(-4+fl*8)*s);c.quadraticCurveTo(d2*20*s,4*s,0,6*s);c.fill();});c.fillStyle='#7a3a1a';c.fillRect(-9*s,-6*s,18*s,13*s);c.fillStyle='#fff4c4';c.fillRect(-7*s,-5*s,6*s,11*s);c.fillRect(1*s,-5*s,6*s,11*s);c.restore();
  ring(c,X,Y-22*s,10*s*g,1.6*s,cols.main,fa*g,.35);});return {};}
// 케루빔 「내리꽂는 광휘」: 빛의 창이 위에서 불규칙하게 비스듬히 꽂힘(플린스와 구분: 금빛 · 굵고 곧은 날)
function eRadiant(c,t,s,cols){let sq=0;[[.04,90,-.3],[.1,-60,.25],[.17,0,-.1,1],[.22,140,-.35],[.29,-120,.3]].forEach(([d,x,an,main],i)=>{const v=t-d,F=.07,y1=main?CHEST*s:GY(s),x1=x*s,L=(main?140:100)*s,ca=Math.sin(an),cb=Math.cos(an);if(v<0)return;
  if(v<F){const u=v/F,hy=lerp(-220*s,y1,u),hx=x1-ca*(y1-hy);brushStroke(c,[[hx+ca*L,hy-cb*L],[hx,hy]],{w:(main?10:7)*s,alpha:1,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.95,glow:1.8});return;}
  const w=v-F,a=1-clamp((w-.4)/.25);if(a<=0)return;brushStroke(c,[[x1+ca*L*.6,y1-cb*L*.6],[x1,y1]],{w:(main?8:5)*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.95,glow:1.4});if(w<.05)flash(c,x1,y1,(main?40:20)*s,cols.main,1-w/.05);c.globalAlpha=1;if(!main)groundShock(c,x1,s,cols,w,{k:.35,life:.3});if(main&&w<.08)sq=.08;});return {sq};}
// 케루빔 「천공의 파도」(정신 · 큰 공격): 금빛 빛결의 벽이 오른쪽에서 덮치며 깃털이 흩날림
function eSkyWave(c,t,s,cols){const sw=out3(clamp((t-.04)/.5)),x=lerp(230,-200,sw)*s,a=1-in2(clamp((t-.75)/.3));if(a>0){fireFront(c,x,-20*s,Math.PI+.15,130*s,(70+30*sw)*s,t,{a:.85*a,seed:360,pal:TF_HOLY});
  for(let i=0;i<6;i++){const v=(t*1.3+hash(i,361))%1,fx=x+(10+hash(i,362)*80)*s,fy=(-130+i*45)*s+v*30*s;leaf(c,fx,fy,v*4+i,6*s,'#fff4c4',a*(1-v));}}
 const hv=t-.3;if(hv>0)mindHit(c,s,{...cols,main:'#ffe08a'},hv,{k:1.2});return {sq:hv>0&&hv<.08?.06:0};}

// ══════════ 공용 ══════════
function cShield(c,t,s,cols){shieldDome(c,s,cols,t-.04,{life:1.2});spreadMotes(c,0,GY(s),s,cols.main,t-.2,{n:14,R:60,seed:1800,life:.9});return {};}
function cBlock(c,t,s,cols){shieldDome(c,s,cols,.3,{life:1.4});const HIT=.2,v=t-HIT;const P=[220*s,CHEST*s];if(v<0){const u=t/HIT;brushStroke(c,[[lerp(P[0],70*s,u)+40*s,CHEST*s],[lerp(P[0],70*s,u),CHEST*s]],{w:6*s,alpha:1,cols:{core:'#fff',main:'#d24ad0',deep:'#4a0e66'},head:'sharp',tail:'soft',glow:1.4});return {};}
 if(v<.5){const a=1-v/.5;for(let i=0;i<3;i++){const u=clamp((v-i*.05)/.3);if(u<=0||u>=1)continue;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,(1-u)*a);c.lineWidth=2.4*s;c.beginPath();c.ellipse(76*s,CHEST*s,(6+16*u)*s,(14+40*u)*s,0,0,TAU);c.stroke();c.restore();}
  for(let i=0;i<5;i++){const an=Math.PI+(i/4-.5)*1.6,L=(14+12*hash(i,380))*s;brushStroke(c,[[76*s,CHEST*s],[76*s+Math.cos(an)*L,CHEST*s+Math.sin(an)*L]],{w:2*s,alpha:a,cols:{core:'#fff',main:'#ffffff',deep:cols.main},head:'soft',tail:'sharp',glow:1.2});}if(v<.05)flash(c,76*s,CHEST*s,26*s,'#ffffff',1-v/.05);c.globalAlpha=1;}return {};}
// 보호막 깨짐: 맞은 자리에서 필압 있는 금이 갈래치며 번짐(굵게 시작 → 가늘게 끝) → 막이 가라앉으며 옅어짐(조각이 흩날리지 않음)
function cBreak(c,t,s,cols){const HIT=.3;if(t<HIT){shieldDome(c,s,cols,.3,{life:1.4});return {};}const v=t-HIT,a=1-clamp((v-.15)/.4),r=86*s,cy=GY(s)-4*s,ry=r*DOME_Y,O=[r*.62,cy-ry*.62];
 c.save();c.translate(0,22*s*in2(clamp((v-.12)/.45)));c.globalAlpha=1;shieldDome(c,s,cols,.3+v*1.4,{life:1.4});
 const g=out3(clamp(v/.08));if(a>0){c.save();domePath(c,cy,r*1.02);c.clip();
  for(let i=0;i<9;i++){const an=Math.PI*.55+i/8*Math.PI*1.25+(hash(i,390)-.5)*.3,L=(70+90*hash(i,391))*s*g,P=[[O[0],O[1]]];let px=O[0],py=O[1],h=an;for(let q=1;q<=5;q++){h+=(hash(q,392+i)-.5)*.9;px+=Math.cos(h)*L/5;py+=Math.sin(h)*L/5;P.push([px,py]);}
   brushStroke(c,P,{w:(4.4-1.6*hash(i,393))*s,alpha:a,cols:{core:'#ffffff',main:'#ffffff',deep:cols.main},head:'sharp',tail:'sharp',belly:.12,core:.7,glow:1.6,pow:.55});
   if(hash(i,394)<.7){const m=P[2+Math.floor(hash(i,395)*2)],bh=h+(hash(i,396)<.5?-1:1)*(.7+.4*hash(i,397)),bl=L*.35;brushStroke(c,[m,[m[0]+Math.cos(bh)*bl*.5,m[1]+Math.sin(bh)*bl*.5],[m[0]+Math.cos(bh+.2)*bl,m[1]+Math.sin(bh+.2)*bl]],{w:2.4*s,alpha:a,cols:{core:'#ffffff',main:'#ffffff',deep:cols.main},head:'sharp',tail:'sharp',belly:.1,glow:1.3,pow:.6});}}
  c.restore();}
 c.restore();if(v<.06)flash(c,O[0],O[1],40*s,cols.main,.7*(1-v/.06));c.globalAlpha=1;return {sq:v<.06?.04:0};}
function cHeal(c,t,s,cols){const y=GY(s),a=Math.sin(Math.PI*clamp(t/1.3));c.save();c.globalCompositeOperation='lighter';c.translate(0,y);c.scale(1,.26);const g=c.createRadialGradient(0,0,0,0,0,90*s);g.addColorStop(0,rgba('#c8ffb0',.4*a));g.addColorStop(1,'rgba(200,255,176,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,90*s,0,TAU);c.fill();c.restore();
 spreadMotes(c,0,y,s,'#c8ffb0',t-.05,{n:18,R:55,seed:1900,life:1});for(let i=0;i<5;i++){const v=t-.1-i*.1;if(v<0||v>.7)continue;const x=(-40+i*20+(hash(i,400)-.5)*14)*s,yy=y-20*s-v*120*s;leaf(c,x,yy,v*3+i,5*s,'#d8ffc8',(1-v/.7)*.9);}return {};}
function cCrack(c,t,s,cols){[[.05,-50,1],[.25,0,2],[.45,50,3]].forEach(([d,x,n],i)=>{const v=t-d;if(v<0)return;c.save();c.translate(x*s,0);crackMark(c,0,(HEAD+4)*s,s,v,{n,life:1.1,seed:20+i});c.restore();});return {};}
function cWard(c,t,s,cols){const HIT=.36;if(t<HIT){const a=out3(clamp(t/.15));c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.8*a);c.lineWidth=2.4*s;c.beginPath();c.ellipse(0,CHEST*s,70*s,80*s,0,0,TAU);c.stroke();c.fillStyle=rgba(cols.main,.08*a);c.fill();c.restore();
  if(t>.2){const v=t-.2;brushStroke(c,[[-150*s+v*700*s,CHEST*s],[-100*s+v*700*s,CHEST*s]],{w:5*s,alpha:1,cols:{core:'#fff',main:'#ffcf4a',deep:'#c07a10'},head:'sharp',tail:'soft',glow:1.4});}return {};}
 wardBreak(c,s,cols,t-HIT);return {sq:t-HIT<.08?.07:0};}
function cAim(c,t,s,cols){aimMark(c,0,CHEST*s,s,cols,t-.04,{life:1.4});return {};}
function cAp(c,t,s,cols){const v=t-.08;if(v<0)return {};const g=out3(clamp(v/.12));if(v<.3){flash(c,0,CHEST*s,30*s*g,cols.main,.7*(1-v/.3));c.globalAlpha=1;sparkle4(c,0,CHEST*s,14*s*g,1-clamp((v-.2)/.1),'#ffffff');}
 moteBack(c,s,v-.25,[0,CHEST],{to:[-120,-150],col:cols.main,life:.5,k:1.2});return {};}
function cBuff(c,t,s,cols){const a=Math.sin(Math.PI*clamp(t/1.2));for(let i=0;i<9;i++){const v=(t*1.4+hash(i,410))%1,x=(hash(i,411)-.5)*80*s,y=GY(s)-v*160*s;brushStroke(c,[[x,y+22*s],[x,y]],{w:3*s,alpha:a*(1-v),cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.3});}
 c.save();c.globalCompositeOperation='lighter';c.translate(0,CHEST*s);c.scale(1,1.6);const g=c.createRadialGradient(0,0,20*s,0,0,60*s);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.8,rgba(cols.main,.18*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(0,0,60*s,0,TAU);c.fill();c.restore();return {};}
function cWither(c,t,s,cols){const a=Math.sin(Math.PI*clamp(t/1.3));for(let i=0;i<7;i++){const v=(t*1.1+hash(i,420))%1,x=(hash(i,421)-.5)*70*s,y=(HEAD-30)*s+v*120*s;c.save();c.globalAlpha=.75*a*(1-v);c.fillStyle=i%2?'#3a2030':'#5a3a4a';c.beginPath();c.ellipse(x,y,2.6*s,4.2*s,0,0,TAU);c.fill();c.restore();}
 c.save();c.translate(0,CHEST*s);c.scale(1,1.6);const g=c.createRadialGradient(0,0,20*s,0,0,60*s);g.addColorStop(0,'rgba(20,10,20,0)');g.addColorStop(.8,`rgba(20,10,20,${.35*a})`);g.addColorStop(1,'rgba(20,10,20,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,60*s,0,TAU);c.fill();c.restore();return {};}
function cCard(c,t,s,cols){const g=out3(clamp((t-.05)/.2)),fly=clamp((t-.5)/.35);if(fly>=1)return {};const u=out3(fly),x=lerp(0,-200,u)*s,y=lerp(-30,-140,u)*s,sc=g*(1-.5*u);c.save();c.translate(x,y);c.rotate(-.2*u);c.scale(sc,sc);c.globalCompositeOperation='lighter';
 const gg=c.createRadialGradient(0,0,0,0,0,40*s);gg.addColorStop(0,rgba(cols.main,.5));gg.addColorStop(1,rgba(cols.main,0));c.fillStyle=gg;c.fillRect(-40*s,-40*s,80*s,80*s);c.globalCompositeOperation='source-over';c.fillStyle='#1c1428';c.fillRect(-14*s,-20*s,28*s,40*s);c.strokeStyle=cols.main;c.lineWidth=1.6*s;c.strokeRect(-14*s,-20*s,28*s,40*s);c.restore();
 if(t<.3)twinkles(c,0,-30*s,s,t,{n:8,R:40,seed:1950,span:.3});return {};}
function cMind(c,t,s,cols){const HIT=.15;if(t<HIT)return {};mindHit(c,s,cols,t-HIT);return {sq:t-HIT<.06?.03:0};}

B1.push(
 {who:'파트너',col:'gale',items:[
  ['바르카 · 서풍의 돌격','로엔 지원 — 적 하나면 24% · 여럿이면 전체 16% · 뽑기 1 → 초승달 검격이 앞으로 날아감',(c,t,s)=>pVarka(c,t,s,COLORS.gale)],
  ['알베도 · 태양화','두린 지원 — 보호막 · 공격 카드 뽑기 (과녁 = 아군)',(c,t,s)=>pAlbedo(c,t,s,COLORS.geo)],
  ['플린스 · 등불의 창','일루가 지원 — 단일 250% · 일루가 보호막 → 굵은 창 셋, 꽂힐 때마다 번개',(c,t,s)=>pFlins(c,t,s,COLORS.storm)],
  ['네페르 · 사막의 돌려차기','야호다 지원 — 단일 · 균열 2 · 뽑기 2 → 큰 발차기',(c,t,s)=>pNefer(c,t,s,COLORS.venom)],
  ['말라니 · 상어 사냥','키니치(추적) — 전체 120% · 추적흔 3 · 카드 생성 → 곧장 도약 · 큰 물기둥 하나',(c,t,s)=>pMualani(c,t,s,COLORS.water)],
  ['카치나 · 드릴 돌파','키니치(분쇄) — 단일 · 장막 파괴 · 균열 2',(c,t,s)=>pKachina(c,t,s,COLORS.geo)],
  ['리넷 · 엄호','리니 지원 — 보호막 · 버리고 다시 뽑기 (과녁 = 아군)',(c,t,s)=>pLynette(c,t,s,COLORS.wind)],
  ['리넷 · 깜짝 조수','리니 능력 연계 — 전체 20% → 큰 회오리 하나',(c,t,s)=>pLynetteAoe(c,t,s,COLORS.wind)],
  ['타이나리 · 조준 꽃 화살','사이노 지원 — 조준점 · 80% 2연타',(c,t,s)=>pTighnari(c,t,s,COLORS.bloom)],
  ['올로룬 · 영혼의 화살','시틀라리 지원 — 단일 120% · 뽑은 카드 비용만큼 회복',(c,t,s)=>pOroron(c,t,s,COLORS.soul)],
  ['각청 · 성검 낙뢰','감우 지원 — 단일 220%(방어력) → 순간이동 베기 셋 · 낙뢰',(c,t,s)=>pKeqing(c,t,s,COLORS.electro)],
  ['엠버 · 바론 버니','콜레이 지원 — 단일 200% · 위축 · 미끼 → 던짐 · 째깍 · 불 폭발',(c,t,s)=>pAmber(c,t,s,COLORS.bunny)]]},
 {who:'적 · 심연',col:'abyss',items:[
  ['진드기 · 침식의 이빨','5 — 송곳니가 맞물림 · 독 방울',eBite],['진드기 · 균열의 도약','8 — 뛰어들어 내리찍음 · 금',eLeap],
  ['마디벌레 · 흔적 추적','5 — 흔적이 기어 와 발밑에서 촉수',eTrail],['마디벌레 · 마디 휘감기','7 — 마디 덩굴이 감아 조임',eCoil],
  ['추적자 · 추적 표식','5 — 가슴에 표식이 새겨짐',eMark],['추적자 · 갈라진 추격','12 — 갈래낫 X · 무거움',eScythe],
  ['부유체 · 이끌림의 촉수','6 — 물결치는 촉수 채찍',eTentacle],['부유체 · 응시하는 눈','4 · 정신 — 머리 위 눈 → 시선',eGaze],
  ['포식자 · 공허한 변형','6 · 자기 강화 — 가시 껍질이 바뀜',eMorph],['포식자 · 의태 · 강습','16 · 3타 — 가시 셋 불규칙',eLunge],['포식자 · 공허의 속삭임','3 · 정신 — 혼이 머리로 스며듦',eWhisper],
  ['고치 · 코어의 수축','7 — 고리가 빨려 들었다 맥박이 밀려옴',eContract],['고치 · 균열 분출','13 — 발밑이 갈라져 심연이 솟구침 · 무거움',eErupt],['고치 · 맥동하는 공포','4 · 정신 — 심장 박동 두 번',eDread],
  ['모태 · 어둠의 부름','9 — 눈 박힌 구멍 · 촉수',eCall],['모태 · 내리꽂는 그림자','10 — 그림자 가시 불규칙',eShadowSpikes],['모태 · 악몽의 파도','15 · 정신 — 심연의 벽이 덮침',eNightWave]]},
 {who:'적 · 천공',col:'holy',items:[
  ['관측자 · 영역 검출','9 — 초승달 빛이 전장을 훑음',eScan],['관측자 · 관측의 시선','5 · 정신 — 초승달 눈 · 빛살',eCrescentGaze],['관측자 · 관측된 결말','16 — 초승달 칼날 세로 베기 · 무거움',eVerdict],
  ['파수 · 침묵의 검출','9 — 관측의 결정 둘 · 고리',eDetect],['파수 · 타락한 별빛','5 · 정신 — 검보랏빛 별이 떨어짐',eFallenStar],['파수 · 별의 심판','21 — 빛기둥 · 별 문양 · 무거움',eJudgment],
  ['케루빔 · 사도의 부름','10 — 날개 금서 셋',eTomes],['케루빔 · 내리꽂는 광휘','12 — 빛의 창 불규칙',eRadiant],['케루빔 · 천공의 파도','18 · 정신 — 금빛 빛결의 벽',eSkyWave]]},
 {who:'공용',col:'party',items:[
  ['보호막 얻음','공용 보호막 — 반구 막 (과녁 = 아군)',cShield],['보호막이 막음','적 공격이 막에 부딪힘',cBlock],['보호막 깨짐','금이 퍼지고 가라앉으며 옅어짐',cBreak],
  ['회복','발밑 빛 웅덩이 · 떠오르는 빛',cHeal],['균열 1 · 2 · 3','공용 균열 표식',cCrack],['장막 파괴 · 기절','적 장막이 깨져 떨어짐 · 별',(c,t,s)=>cWard(c,t,s,COLORS.holy)],
  ['조준점','타이나리 · 공용',(c,t,s)=>cAim(c,t,s,COLORS.bloom)],['행동력 +1','빛점이 행동력 표시로',(c,t,s)=>cAp(c,t,s,COLORS.jah)],
  ['공격력 증가','위로 솟는 빛 줄기',(c,t,s)=>cBuff(c,t,s,COLORS.lantern)],['위축','처지는 어두운 방울',cWither],['카드 생성','카드가 나타나 덱으로',(c,t,s)=>cCard(c,t,s,COLORS.lantern)],['정신 공격 받음','공용 정신 피격',(c,t,s)=>cMind(c,t,s,COLORS.abyss)]]});

export {B1,COLORS,CONF,DCOL,DF,DOME_Y,EMB,FIN,FIN_CUT,GY,HEAD,HOT,HSK,MAG,ON2,OPP,PAL_DURIN,PAL_FIRE,Particle,RX,SEED,System,TAU,TEAL,TF_ABYSS,TF_DURIN,TF_FIRE,TF_HOLY,TF_SOUL,TF_WATER,VARS,WARM,WT,_drop,_fr,_off,_qp,_rib,_sm,_tfo,aimMark,arcP,arcPoints,arcTrail,ashPuff,atan2pos,blaze,bloomCrown,bolt,boltGround,boltPts,boomRing,boomShape,brushBird,brushRing,brushStroke,burst,cAim,cAp,cBlock,cBolt,cBreak,cBuff,cCard,cClaw,cCrack,cHeal,cMind,cShield,cThrust,cThrust2,cWard,cWither,calli,camOf,cb,cinders,clawScar,clawSwipe,coArrow,coBoom,coShot,coThorn,coUlt,coVolley,coWeak,coldMist,confetti,crackMark,crystalCluster,ctRain,ctShard,ctUlt,cutMark,dBurst,dCinder,dClaw,dComet,dEmber,dFurnace,dHand,dUlt,dWing,dark,domeArc,domePath,domePt,drillDown,eBite,eCall,eCoil,eContract,eCrescentGaze,eDetect,eDread,eErupt,eFallenStar,eGaze,eJudgment,eLeap,eLunge,eMark,eMorph,eNightWave,eRadiant,eScan,eScythe,eShadowSpikes,eSkyWave,eTentacle,eTomes,eTrail,eVerdict,eWhisper,ellPt,emberCard,embers,endFade,fStudy,fillOutline,finisher,fire,fireFront,fireGustPath,fireSwirl,fireWave,flame2,flame2Path,flash,fleck,frostCurls,frostDecal,frostFlower,gBloom,gBloom2,gCounter,gRepay,gUlt,gameWing,gear,glow,glowCache,groundCloud,groundShock,hash,helixRibbons,hexRgb,iMoon,iUlt,iceArrowBody,iceBolt,iceCharge,iceCollar,iceHit,iceRing,iceSplash,iceSpread,iceTrail,icicle,inkSpeed,inkStroke,jDart,jKick,jUlt,lJavelin,lPierce,lStab,lStab2,lUlt,lance,leaf,leafArrow,leafPop,lineFly,lump,lyneyBoom,magicHit,mindHit,mixW,moteBack,newSlash,nowSlash,nz,obsHit,obsShard,out3,outline,pAlbedo,pAmber,pFlins,pKachina,pKeqing,pLynette,pLynetteAoe,pMualani,pNefer,pOroron,pTighnari,pVarka,pierceNeedle,pressure,profilePoly,qb,resample,resampleN,rgba,ribbonPoly,ring,riseDots,rnd,shard,shieldDome,silHero,silTarget,slashArc,snowMark,sparkLines,sparkle4,speedLines,spikeStar,spikyPuff,spreadMotes,star5,starburst,stopT,tailPts,taperWidth,teOf,tipGlint,toonFire,twinkles,upAng,vArrow,vBlade,vBlunt,vCard,vDagger,vignette,vine,voidOrb,wardBreak,yBoom,yCane,yProp,yShow,zapCrawl};
