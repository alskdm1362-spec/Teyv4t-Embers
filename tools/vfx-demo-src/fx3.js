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
 parts.forEach(Q=>{c.shadowColor=rgba('#3a2bd6',.9*a);c.shadowBlur=18*s;c.fillStyle=rgba(cols.main,.95*a);ribbonPoly(c,Q,w*s*1.5,seed);c.fill();c.shadowBlur=0;c.fillStyle=`rgba(255,255,255,${a})`;ribbonPoly(c,Q,w*s*.7,seed);c.fill();});
 c.restore();}
// 잔류 전기: 땅 · 몸에 꿈틀거리는 작은 지그재그, 모양이 계속 바뀌며 점선으로 끊겨 사라짐 (E9)
function zapCrawl(c,x,y,s,cols,v,{n=4,R=50,life=.7}={}){if(v<0||v>life)return;const a=1-clamp(v/life),fr=Math.floor(v*24);
 for(let i=0;i<n;i++){if(hash(i,fr)<.25)continue;const cx=x+(hash(i,90)-.5)*2*R*s,cy=y+(hash(i,91)-.5)*R*s,len=(12+12*hash(i,92))*s,an=hash(i,fr+5)*TAU;
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(i%2?'#ffffff':mixW(cols.main,.4),a);c.lineWidth=1.4*s;c.shadowColor=rgba(cols.main,a);c.shadowBlur=6*s;c.beginPath();
  for(let q=0;q<=5;q++){const px=cx+Math.cos(an)*len*q/5+(hash(q,fr+i)-.5)*7*s,py=cy+Math.sin(an)*len*q/5+(hash(q+9,fr+i)-.5)*7*s;q?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();c.restore();}}
// 땅에 닿는 점: 얇은 가로 빛 선 + 반대 온도(청록) 땅 원판 (E5) · 흰 가시 왕관 (E6)
function boltGround(c,x,s,cols,v,k=1){if(v<0)return;const y=GY(s),a=1-clamp(v/.5);
 if(a>0){const g=c.createRadialGradient(x,y,0,x,y,70*k*s);g.addColorStop(0,`rgba(140,255,240,${.7*a})`);g.addColorStop(.5,`rgba(80,200,230,${.3*a})`);g.addColorStop(1,'rgba(80,200,230,0)');c.save();c.translate(0,y);c.scale(1,.25);c.translate(0,-y);c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(x,y,70*k*s,0,TAU);c.fill();c.restore();
  c.save();c.globalCompositeOperation='lighter';const gl=c.createLinearGradient(x-90*k*s,0,x+90*k*s,0);gl.addColorStop(0,'rgba(255,255,255,0)');gl.addColorStop(.5,`rgba(255,255,255,${a})`);gl.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gl;c.fillRect(x-90*k*s,y-1.2*s,180*k*s,2.4*s);c.restore();}
 if(v<.22){const g=out3(clamp(v/.04)),b=clamp((v-.08)/.14);[[-2.6,46],[-2.1,30],[-1.75,38],[-1.35,34],[-1.0,30],[-.55,44]].forEach(([an,L],i)=>{const LL=L*k*s*g,d=b*30*k*s;const bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d;
  brushStroke(c,[[bx,by-2*s],[bx+Math.cos(an)*LL,by+Math.sin(an)*LL]],{w:(9-5*b)*k*s,alpha:1-b,cols:{core:'#fff',main:'#ffffff',deep:cols.main},head:'soft',tail:'sharp',belly:.25,glow:1.5,pow:.6});});}}
// 사이노 필살기 낙뢰 (시안): 하늘 예고 → 쉼 → 낙뢰 세 번(각도 · 굵기 변화, 1~2프레임씩 깜빡이며 매번 다른 모양) → 점선 소멸 · 잔류 전기. 화면 전체 번쩍임 없음 (E3~E11)
function cBolt(c,t,s,cols){const top=-150*s;let sq=0,sh=0;
 // 예고 (E4)
 if(t>.04&&t<.2){const fr=Math.floor(t*25);if(fr%3!==2){const P=boltPts(-30*s,top,10*s,top+30*s,fr+40,5,14*s);brushStroke(c,P.map(([x,y])=>[x,y]),{w:3.5*s,alpha:.95,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'sharp',belly:.4,glow:1.5});}}
 // [시각, 위 x, 아래 x, 굵기, 지속, 크기] — 첫 낙뢰는 크고 묵직하게(히트스톱), 후속은 짧고 가늘고 빠르게
 const STR=[[.3,-36,-4,20,.3,1.5],[.6,58,14,7,.12,.75],[.69,-64,-16,6,.12,.7]];
 STR.forEach(([t0,x0,x1,w,life,k],n)=>{let v=t-t0;if(v<0)return;if(n===0)v=stopT(t,t0,.14);const fr=Math.floor(v*30);
  const hold=life*.55,on=v<hold?(n===0?fr%4!==3:true):false;
  if(on||(v>=hold&&v<life))bolt(c,x0*s,top-10*s,x1*s,GY(s),s,cols,{w,seed:n*20+Math.floor(fr/(n?1:3)),a:v<hold?1:1-clamp((v-hold)/(life-hold)),dash:v<hold?0:.3+.6*clamp((v-hold)/(life-hold))});
  // 첫 낙뢰만: 곁가지 번개 둘
  if(n===0&&v<hold&&fr%4<2){bolt(c,(x0+6)*s,top+40*s,(x1-56)*s,-10*s,s,cols,{w:5,seed:70+fr,a:.9});bolt(c,(x0+20)*s,top+70*s,(x1+62)*s,10*s,s,cols,{w:4,seed:80+fr,a:.8});}
  boltGround(c,x1*s,s,cols,v,k);sparkLines(c,x1*s,GY(s)-4*s,s,cols,v,{n:n?7:14,R:n?70:130,life:n?.2:.4,seed:300+n*17});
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
