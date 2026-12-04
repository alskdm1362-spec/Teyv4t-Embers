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

