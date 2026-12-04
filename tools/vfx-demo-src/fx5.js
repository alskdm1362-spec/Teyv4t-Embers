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
 const sky=clamp((t-.62)/.35)*(1-clamp((t-1.25)/.35));if(sky>0){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,-170*s,0,90*s);g.addColorStop(0,rgba(cols.main,.22*sky));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.fillRect(-230*s,-170*s,460*s,260*s);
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
 const sh=clamp((t-.98)/.2)*(1-clamp((t-1.45)/.15));if(sh>0){const C2=[0,-10*s],R=78*s*(.9+.1*out3(clamp((t-.98)/.25)));c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(C2[0],C2[1],R*.4,C2[0],C2[1],R);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.85,rgba(cols.main,.16*sh));g.addColorStop(1,rgba('#ffffff',.3*sh));c.fillStyle=g;c.beginPath();c.arc(C2[0],C2[1],R,0,TAU);c.fill();c.restore();
  brushRing(c,C2[0],C2[1],R,1,{w:5*s,alpha:sh,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:3,front:t*1.4,seed:6,gap:.14,glow:1.8});
  brushRing(c,C2[0],GY(s),R*.95,.24,{w:3*s,alpha:sh*.8,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},pieces:4,front:-t*1.1,seed:9,gap:.2,glow:1.4});
  twinkles(c,C2[0],C2[1],s,t-.98,{n:12,R:90,seed:1300,span:.4});}
 return {};}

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
 const sv=t-(UPT+.12),sh=clamp(sv/.25)*(1-clamp((t-1.45)/.15));if(sh>0){const C2=[0,-10*s],R=80*s,cov=out3(clamp(sv/.3));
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
 return {};}
// 고드름: 밑동 가까이가 가장 굵고 끝이 길고 뾰족하게 빠짐. 끝 · 테두리가 희고 아랫면 하나가 어두움
function icicle(c,x,y,ang,L,w,a,cols){if(a<=0||L<=0)return;c.save();c.translate(x,y);c.rotate(ang);const bx=L*.18;
 const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,rgba(cols.main,.15*a));g.addColorStop(.25,rgba(mixW(cols.main,.3),.6*a));g.addColorStop(.75,rgba(mixW(cols.main,.6),.85*a));g.addColorStop(1,`rgba(255,255,255,${a})`);
 c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(bx,-w*.5);c.lineTo(L,0);c.lineTo(bx,w*.5);c.closePath();c.fill();
 c.fillStyle=rgba(cols.deep,.45*a);c.beginPath();c.moveTo(0,0);c.lineTo(L*.97,0);c.lineTo(bx,w*.5);c.closePath();c.fill();
 c.globalCompositeOperation='lighter';const g3=c.createLinearGradient(0,0,L,0);g3.addColorStop(0,`rgba(255,255,255,${.25*a})`);g3.addColorStop(1,`rgba(255,255,255,${a})`);c.strokeStyle=g3;c.lineWidth=Math.max(.7,w*.09);c.lineJoin='miter';c.beginPath();c.moveTo(0,0);c.lineTo(bx,-w*.5);c.lineTo(L,0);c.lineTo(bx,w*.5);c.closePath();c.stroke();
 c.strokeStyle=`rgba(255,255,255,${.6*a})`;c.lineWidth=Math.max(.5,w*.05);c.beginPath();c.moveTo(bx,0);c.lineTo(L*.5,-w*.08);c.lineTo(L*.7,w*.05);c.lineTo(L,0);c.stroke();c.restore();}
