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
function calli(c,pts,{w,alpha=1,cols,peak=.74,split=.34,bristles=7,seed=1,glow=1.9,core=.5,ink=false,inkCol='#0b0610',solid=false,teeth=null}){if(!pts||pts.length<2||alpha<=0||w<=.3)return;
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
