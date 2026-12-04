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
