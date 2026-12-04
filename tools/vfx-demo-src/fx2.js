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
let _off=null;function off(c){const cv=c.canvas;if(!_off)_off=document.createElement('canvas');if(_off.width!==cv.width||_off.height!==cv.height){_off.width=cv.width;_off.height=cv.height;}const o=_off.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,_off.width,_off.height);o.setTransform(c.getTransform());return o;}
function lyneyBoom(c,x,y,s,cols,v,k=1,ground=false){if(v<0)return;const hasDOM=typeof document!=='undefined'&&c.canvas&&c.canvas.width>1;
 const PIN='#ffffff',PIN2='#9aa0ad',GRY='#e6e8ee';if(ground){groundCloud(c,x,s,v,k);}else{
 const blobs=7,B=[];for(let i=0;i<blobs;i++){const an=i/blobs*TAU+hash(i,701)*.5,r0=(12+8*hash(i,702))*k*s,dist=v<.08?r0*.6:r0+150*k*s*(1-Math.exp(-4*(v-.08)))*(.7+.5*hash(i,703)),sc=(v<.08?out3(v/.08):1)*(1-clamp((v-.25)/.5))*(1+.5*hash(i,704));B.push([x+Math.cos(an)*dist,y+Math.sin(an)*dist*.85-20*s*v,sc*22*k*s,an]);}
 if(hasDOM){const o=off(c);B.forEach(([bx,by,r],i)=>{if(r<=0)return;const n=3+Math.floor(hash(i,720)*3);
   for(let q=0;q<n;q++){const an=hash(i,721+q)*TAU,d=r*.55*hash(i,730+q),rr=r*(.45+.5*hash(i,740+q)),sq=.75+.4*hash(i,750+q);o.fillStyle='#b9bfcc';o.beginPath();o.ellipse(bx+Math.cos(an)*d+rr*.1,by+Math.sin(an)*d+rr*.15,rr,rr*sq,an,0,TAU);o.fill();}
   for(let q=0;q<n;q++){const an=hash(i,721+q)*TAU,d=r*.55*hash(i,730+q),rr=r*(.45+.5*hash(i,740+q)),sq=.75+.4*hash(i,750+q);o.fillStyle=q%2?'#ffffff':GRY;o.beginPath();o.ellipse(bx+Math.cos(an)*d-rr*.05,by+Math.sin(an)*d-rr*.07,rr*.85,rr*sq*.85,an,0,TAU);o.fill();}});
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowColor='rgba(255,255,255,.5)';c.shadowBlur=10;c.drawImage(_off,0,0);c.restore();}}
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
function groundCloud(c,x,s,v,k=1,cl=null){const y=GY(s);if(v>1.05)return;const o=off(c);
 const P=[];for(let i=0;i<30;i++){const h=hash(i,811),row=h<.38?0:h<.66?1:h<.86?2:3,lift=row*.06,g=clamp((v-lift)/.2);if(g<=0)continue;
  const wid=(1-row*.24)*52*k*s,gx=x+(hash(i,812)-.5)*2*wid*(.4+.6*hash(i,817)),gy=y-(6+row*(26+8*hash(i,813)))*k*s*out3(g)-v*10*s*row,r0=(16+16*hash(i,814)**1.5)*k*s*(1-row*.12);
  const d=clamp((v-.42-row*.08-hash(i,815)*.08)/.32),r=r0*(.4+.6*out3(g))*(1-in2(d)),sq=.8+.35*hash(i,816);if(r<=.5)continue;P.push([gx,gy-d*24*s,r,sq,row]);}
 P.sort((a,b)=>a[4]-b[4]);
 P.forEach(([gx,gy,r,sq])=>{o.fillStyle=(cl?cl[0]:'#b9bfcc');o.beginPath();o.ellipse(gx+r*.12,gy+r*.16,r,r*sq,0,0,TAU);o.fill();});
 P.forEach(([gx,gy,r,sq],i)=>{o.fillStyle=(cl?cl[1]:'#f4f5f8');o.beginPath();o.ellipse(gx-r*.06,gy-r*.08,r*.86,r*sq*.86,0,0,TAU);o.fill();if(i%3===0){o.beginPath();o.ellipse(gx+r*.4,gy-r*.35,r*.45,r*sq*.42,0,0,TAU);o.fill();}});
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(_off,0,0);c.restore();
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
