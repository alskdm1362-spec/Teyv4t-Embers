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
