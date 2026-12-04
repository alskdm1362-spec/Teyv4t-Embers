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
