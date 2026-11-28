// v0.40 이펙트 2차 피드백 (나모 님 2026-11-28 밤 「이펙트 및 전투스프라이트 출력 관련」)
// cast-vfx.js와 같은 붓 규칙. 같은 이름이면 이 파일 것이 덮어쓴다(battle-vfx.js에서 나중에 더함).
import {brushStroke,brushRing,spikeStar,crescent,inkStroke,quadPoints,arcPoints} from './fx-brush.js';
import {crystal,bird,celPuff,px,rgba,hash,TAU,clamp,out3,out5,in2,bell,sm,pixelPaint,dim} from './cast-vfx.js';

/** 화면 위쪽에서 은은히 내려오는 빛 (일루가 필살기) */
function skyLight(c,a,col){if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';const W=c.canvas.width,H=c.canvas.height,g=c.createLinearGradient(0,0,0,H*.75);g.addColorStop(0,rgba(col,.7*a));g.addColorStop(.4,rgba(col,.26*a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(0,0,W,H*.75);c.restore();}
/** 화면 좌표(장치 화소)에서 이 이펙트의 지역 원점 위치 */
function origin(c){const m=c.getTransform();return {x:m.e,y:m.f,k:m.a};}
/** 바위 가시 한 자루: 각진 면 세 개(어두운 면·밝은 면·윗면) + 금빛 갈라진 틈 */
function rockSpike(c,x,y,ang,len,wid,cols,a,seed){if(a<=0||len<=1)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=clamp(a);c.globalCompositeOperation='source-over';
 const tipX=len,tipY=(hash(seed,1)-.5)*wid*.5,mid=len*(.45+hash(seed,2)*.2);
 c.fillStyle='#2b2016';c.beginPath();c.moveTo(0,-wid);c.lineTo(mid,-wid*.8);c.lineTo(tipX,tipY);c.lineTo(mid*.9,wid*.15);c.lineTo(0,wid*.2);c.closePath();c.fill();
 c.fillStyle='#4a3620';c.beginPath();c.moveTo(0,wid*.2);c.lineTo(mid*.9,wid*.15);c.lineTo(tipX,tipY);c.lineTo(mid*1.05,wid*.85);c.lineTo(0,wid);c.closePath();c.fill();
 c.fillStyle='#6d5230';c.beginPath();c.moveTo(mid,-wid*.8);c.lineTo(tipX,tipY);c.lineTo(mid*.9,wid*.15);c.closePath();c.fill();
 c.strokeStyle='#120c06';c.lineWidth=Math.max(1,wid*.08);c.beginPath();c.moveTo(0,-wid);c.lineTo(mid,-wid*.8);c.lineTo(tipX,tipY);c.lineTo(mid*1.05,wid*.85);c.lineTo(0,wid);c.stroke();
 c.globalCompositeOperation='lighter';c.strokeStyle=cols.main;c.lineWidth=Math.max(1,wid*.12);c.globalAlpha=clamp(a*.9);c.beginPath();c.moveTo(len*.08,wid*.1);c.lineTo(len*.3,-wid*.25);c.lineTo(len*.52,wid*.05);c.lineTo(len*.7,-wid*.1);c.stroke();c.restore();}
/** 귀여운 상어 풍선 (말라니): 파란 등, 하얀 배, 지느러미, 꼬리 */
function shark(c,x,y,ang,L,a){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=clamp(a);c.globalCompositeOperation='source-over';
 c.fillStyle='#2f7fd8';c.beginPath();c.moveTo(L*.55,0);c.quadraticCurveTo(L*.3,-L*.32,-L*.3,-L*.12);c.lineTo(-L*.55,-L*.32);c.lineTo(-L*.48,0);c.lineTo(-L*.55,L*.3);c.lineTo(-L*.3,L*.12);c.quadraticCurveTo(L*.3,L*.3,L*.55,0);c.fill();
 c.fillStyle='#e8f6ff';c.beginPath();c.moveTo(L*.5,L*.04);c.quadraticCurveTo(L*.2,L*.24,-L*.25,L*.1);c.quadraticCurveTo(L*.1,L*.06,L*.5,L*.04);c.fill();
 c.fillStyle='#2468b8';c.beginPath();c.moveTo(L*.05,-L*.2);c.lineTo(-L*.12,-L*.48);c.lineTo(-L*.2,-L*.16);c.fill();
 c.fillStyle='#ffd34a';c.beginPath();c.arc(L*.32,-L*.06,L*.05,0,TAU);c.fill();c.fillStyle='#0a1830';c.beginPath();c.arc(L*.33,-L*.06,L*.025,0,TAU);c.fill();
 c.strokeStyle='#0d3a78';c.lineWidth=Math.max(1,L*.03);c.beginPath();c.moveTo(L*.55,0);c.quadraticCurveTo(L*.3,-L*.32,-L*.3,-L*.12);c.stroke();c.restore();}
/** 네잎클로버 (타이나리) */
function clover(c,x,y,r,cols,a,rot){if(a<=0)return;c.save();c.translate(x,y);c.rotate(rot);for(let i=0;i<4;i++){c.rotate(Math.PI/2);brushStroke(c,quadPoints(0,0,r*.9,-r*.55,r*.15,-r*1.05,10),{w:r*.32,alpha:a,cols,head:'soft',tail:'sharp',belly:.4,glow:2});brushStroke(c,quadPoints(0,0,-r*.9,-r*.55,-r*.15,-r*1.05,10),{w:r*.32,alpha:a,cols,head:'soft',tail:'sharp',belly:.4,glow:2});}c.restore();}

export function castFX2(H){const {Particle,burst,motes,flash,ring,streak,rays,drawGlint}=H;const P=o=>new Particle(o);
 return {
 // ===== 일루가 =====
 // 빛의 응수: 되비추는 빛(거울 막)을 거꾸로 감는다 → 그다음 달려든다
 goldDomeRev(cols){const d=this.goldDome(cols,{mirror:true});return {dur:.55,draw(c,t,s){d.draw(c,Math.max(0,.62-t*1.1),s);}};},
 // 필살기: 어두워짐 → 금빛 새가 빙글 돌며 하늘로 오름 → 위쪽부터 은은히 밝아지며 어둠이 걷힘
 illugaUlt(cols){const UP=.25,TOP=1.0;return {dur:2.2,spawn(sys,t,R,s){if(t>UP&&t<TOP&&R()<.95){const k=(t-UP)/(TOP-UP),x=Math.sin(k*TAU*1.25)*60*s*(1-k),y=-k*k*620*s;sys.add(P({x,y,vx:(R()-.5)*40*s,vy:60*s,drag:2,life:.6+R()*.4,size:(3+R()*4)*s,color:R()<.5?cols.core:cols.main,kind:R()<.35?'glint':'glow',rot:R()}));}},
  draw(c,t,s){dim(c,.58*sm(0,.25,t)*(1-sm(.75,1.35,t)));skyLight(c,sm(.7,1.15,t)*(1-sm(1.6,2.2,t)),cols.main);
   if(t<.45){const o=out5(t/.15),f=1-sm(.25,.45,t);flash(c,0,-14*s,110*s,cols.main,.7*o*f);spikeStar(c,0,-14*s,90*s*o*f,{alpha:f,cols,rot:.05,seed:2,thick:.11,extra:4});}
   if(t>UP-.05&&t<TOP+.1){const k=clamp((t-UP)/(TOP-UP)),x=Math.sin(k*TAU*1.25)*60*s*(1-k),y=-k*k*620*s,dir=Math.cos(k*TAU*1.25)>0?1:-1,a=sm(UP-.05,UP+.05,t)*(1-sm(TOP-.1,TOP+.1,t));
    const tail=[];for(let i=8;i>=0;i--){const kk=Math.max(0,k-i*.03);tail.push([Math.sin(kk*TAU*1.25)*60*s*(1-kk),-kk*kk*620*s]);}brushStroke(c,tail,{w:10*s,alpha:a*.7,cols,tail:'soft',head:'sharp',belly:.85,glow:2});
    flash(c,x,y,70*s,cols.main,.5*a);c.save();c.translate(x,y);c.rotate(-Math.PI/2*.6*dir);bird(c,0,0,dir,66*s,cols,a,t*18);c.restore();}
   if(t>TOP-.05&&t<TOP+.4){const u=t-TOP+.05;rays(c,0,-640*s,500*s*out3(u/.3),18,cols.main,.4*(1-u/.45),u*.3,.05);}}}},
 // 꺼지지 않는 등대: 금빛 새가 아군 구역을 감싸듯 두 바퀴 돈 뒤 사라진다 (그다음 보호막)
 birdOrbit(cols,{span=300}){const D=1.25;return {dur:D+.5,spawn(sys,t,R,s){if(t<D&&R()<.9){const p=this.pos(t,s);sys.add(P({x:p[0],y:p[1],vx:(R()-.5)*30*s,vy:20*s,drag:2,life:.5+R()*.3,size:(3+R()*3)*s,color:R()<.5?cols.core:cols.main,kind:R()<.3?'glint':'glow',rot:R()}));}
   if(!this.b&&t>=D){this.b=1;const p=this.pos(D,s);burst(sys,p[0],p[1],cols,R,{n:18,speed:380*s,size:5*s});}},
  pos(t,s){const k=clamp(t/D),a=-Math.PI*.9+k*TAU*2,rx=span/2+50*s,ry=46*s;return [Math.cos(a)*rx,-30*s+Math.sin(a)*ry-Math.sin(k*Math.PI)*20*s];},
  draw(c,t,s){if(t>D+.05)return;const k=clamp(t/D),a=sm(0,.08,t)*(1-sm(D-.08,D+.05,t));const tail=[];for(let i=10;i>=0;i--)tail.push(this.pos(Math.max(0,t-i*.03),s));brushStroke(c,tail,{w:10*s,alpha:a*.7,cols,tail:'soft',head:'sharp',belly:.85,glow:2});
   const p=this.pos(t,s),q=this.pos(t+.01,s),dir=q[0]>=p[0]?1:-1,depth=.6+.4*Math.sin(-Math.PI*.9+k*TAU*2);flash(c,p[0],p[1],60*s,cols.main,.45*a);bird(c,p[0],p[1],dir,(46+16*depth)*s,cols,a,t*20);
   if(t>D-.05){const u=t-D+.05;spikeStar(c,p[0],p[1],80*s*(1-u/.2),{alpha:1-u/.2,cols,rot:.3,seed:4,thick:.12});}}}},
 // ===== 로엔 · 파트너 =====
 // 바르카: 0.3초 동안 바람이 모여드는 충전
 // v0.41: 충전은 로엔 쪽에서(from), 그다음 바람 칼날이 앞으로 빠르게 전진해 적을 벤다
 chargeUp(cols,{from}){const f=from||{x:0,y:0};return {dur:.38,spawn(sys,t,R,s){if(t<.28&&R()<.9){const a=R()*TAU,d=(80+R()*50)*s;sys.add(P({x:f.x+Math.cos(a)*d,y:f.y+Math.sin(a)*d*.7,vx:-Math.cos(a)*d*3.2,vy:-Math.sin(a)*d*2.2,drag:.5,life:.28,size:(3+R()*3)*s,color:R()<.5?cols.core:cols.main,kind:'spark',stretch:.05}));}},
  draw(c,t,s){const k=clamp(t/.3);flash(c,f.x,f.y,(30+60*k)*s,cols.main,.55*k);brushRing(c,f.x,f.y,(130-95*out3(k))*s,.6,{w:6*s,alpha:.8*(1-sm(.28,.38,t)),cols,pieces:3,front:Math.PI/2,seed:3,gap:.3,rot:t*5});if(t>.26)spikeStar(c,f.x,f.y,80*s*bell((t-.26)/.12),{alpha:1,cols,rot:.2,seed:2,thick:.13});}}},
 varkaRush(cols,{from}){const f=from||{x:-380,y:0},T=.13,gs=this.greatsword(cols,{});return {dur:T+gs.dur,spawn(sys,t,R,s){if(t<T&&R()<.9){const k=t/T;sys.add(P({x:f.x*(1-k),y:f.y*(1-k)+(R()-.5)*60*s,vx:-200*s,vy:(R()-.5)*30*s,drag:3,life:.3,size:(3+R()*3)*s,color:cols.main,kind:'spark',stretch:.06}));}if(t>=T)gs.spawn?.(sys,t-T,R,s);},
  draw(c,t,s){if(t<T+.04){const k=out3(t/T),x=f.x*(1-k),y=f.y*(1-k),fade=1-sm(T,T+.04,t);crescent(c,x-20*s,y,90*s,110*s,-1.2,1.2,{w:20*s*fade,alpha:fade,cols,glow:2.4});brushStroke(c,[[f.x,f.y],[x-60*s,y]],{w:30*s*fade,alpha:.35*fade,cols,tail:'soft',head:'soft',belly:.7,glow:2});}
   if(t>=T)gs.draw(c,t-T,s);}};},
 // ===== 일루가 파트너 플린스 =====
 // 화면이 어두워지고, 번개 창 다섯 자루 둘레에 가는 잔번개가 튀고, 또렷한 원형 파동
 flinsSpears(cols){const sp=[[0,-60,-.5],[.05,46,.45],[.1,-8,-.12],[.15,84,.7],[.2,-96,-.78]];let n=0;return {dur:1.5,spawn(sys,t,R,s){while(n<sp.length&&t>=sp[n][0]+.08){const [,x]=sp[n];burst(sys,x*s,40*s,cols,R,{n:10,speed:420*s,size:4*s,up:120*s});n++;}if(t>.35&&t<.5&&R()<.6)sys.add(P({x:(R()-.5)*180*s,y:30*s,vx:(R()-.5)*40*s,vy:-(20+R()*30)*s,drag:1,life:.9+R()*.4,size:(16+R()*14)*s,size1:30*s,color:cols.smoke,kind:'smoke',alpha:.55}));},
  draw(c,t,s){dim(c,.5*sm(0,.12,t)*(1-sm(.6,1.1,t)));
   for(const [t0,x,tilt] of sp){const u=t-t0;if(u<0)continue;const k=out5(u/.08),f=1-sm(.25,.6,u),L=(190+hash(x,2)*90)*s*k,x0=x*s,y0=55*s,a=-Math.PI/2+tilt;const R=H.rnd(Math.floor(u*24)+x);
    H.bolt(c,H.boltPath(x0,y0,x0+Math.cos(a)*L,y0+Math.sin(a)*L,R,10,12*s),4.4*s*f,cols,f);crystal(c,x0+Math.cos(a)*L*.7,y0+Math.sin(a)*L*.7,a,L*.32,8*s*f,cols,f);
    // 둘레의 가는 잔번개
    for(let j=0;j<4;j++){const q=.25+j*.18,bx=x0+Math.cos(a)*L*q,by=y0+Math.sin(a)*L*q,b=a+(j%2?1:-1)*(.9+R()*.6),bl=(26+R()*30)*s*k;if(bl>2)H.bolt(c,H.boltPath(bx,by,bx+Math.cos(b)*bl,by+Math.sin(b)*bl,R,5,6*s),1.1*s*f,cols,f*.85);}}
   if(t>=.08){const u=t-.08;flash(c,0,20*s,160*s,cols.main,.55*(1-u/.4));brushRing(c,0,52*s,24*s+170*s*out3(u/.45),.3,{w:9*s*(1-sm(.1,.5,u)),alpha:1-sm(.2,.55,u),cols,pieces:3,front:Math.PI/2,seed:6,gap:.2,glow:2.4});ring(c,0,52*s,20*s+140*s*out3(u/.4),4*s,cols.core,1-u/.4,.3);}}}},
 // ===== 야호다 파트너 네페르 =====
 // 더 크게 · 획 안쪽은 검정(가장자리 초록을 넓게) · 손톱 궤적이 적 한가운데서 엇갈림 · 반대로 도는 고리 하나 더 · 연기는 뺌
 neferRune(cols){const dark={...cols,core:'#04140a'};const ink=(pts,w,a)=>{brushStroke(c0,pts,{w,alpha:a,cols,tail:'soft',head:'sharp',belly:.4,glow:2.2,core:.01});inkStroke(c0,pts,{w:w*.42,alpha:a,color:'#020a05',head:'sharp',tail:'soft',belly:.4});};let c0=null;
  const claws=[[-1,0],[1,.04],[-1,.09],[1,.13]];
  return {dur:1.4,spawn(sys,t,R,s){if(!this.s&&t>=.42){this.s=1;burst(sys,0,0,cols,R,{n:16,speed:460*s,size:5*s});}},
  draw(c,t,s){c0=c;const o=out3(t/.2),f=1-sm(.85,1.4,t),y=56*s;
   for(let i=0;i<3;i++){const r=(56+i*30)*s*o,rot=t*(i%2?-1.2:1.4)+i;const pts=[0,1,2,3].map(k=>{const a=rot+k/3*TAU-Math.PI/2;return [Math.cos(a)*r,y+Math.sin(a)*r*.3];});ink(pts,6*s,.9*f);}
   brushRing(c,0,y,126*s*o,.3,{w:6*s,alpha:.85*f,cols,pieces:3,front:Math.PI/2,seed:3,gap:.3,rot:t*1.1});
   brushRing(c,0,y,150*s*o,.3,{w:4.5*s,alpha:.75*f,cols,pieces:4,front:Math.PI/2,seed:9,gap:.25,rot:-t*1.6});
   // 손톱: 아래 양옆에서 올라와 적 한가운데(0,0)에서 X로 엇갈린다
   for(const [i,[side,t0]] of claws.entries()){const u=(t-.12-t0)/.2;if(u<0)continue;const k=out3(u)*(1-sm(1,1.7,u)),x0=side*(110+i*8)*s,y0=y+10*s,x1=-side*(100-i*6)*s,y1=-(110+i*10)*s;
    const pts=quadPoints(x0,y0,side*30*s,10*s,x0+(x1-x0)*k,y0+(y1-y0)*k,14);ink(pts,(15-i)*s,.95*Math.min(1,k*1.5));}
   if(t>=.42){const u=t-.42;spikeStar(c,0,0,110*s*(1-u/.25),{alpha:1-u/.25,cols:dark,rot:.3,seed:4,thick:.13});flash(c,0,0,90*s,cols.main,.5*(1-u/.3));}}}},
 // ===== 키니치 =====
 // 고리 선회 근접: 붙어서 픽셀이 두 번 터진다 (타격마다 하나)
 pixelBurst(cols){return {dur:.6,spawn(sys,t,R,s){if(!this.s){this.s=1;for(let i=0;i<20;i++){const a=Math.floor(R()*8)/8*TAU,v=(160+R()*300)*s;sys.add(P({x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:4,life:.3+R()*.3,size:(5+R()*7)*s,size1:4*s,color:R()<.4?cols.core:R()<.7?cols.main:cols.spark,paint:pixelPaint}));}}},
  draw(c,t,s){c.save();c.globalCompositeOperation='lighter';const g=1-sm(.12,.35,t),r=out3(t/.15)*56*s;for(let i=-5;i<=5;i++){px(c,i*r/5,0,(i===0?16:9)*s,i===0?cols.core:cols.main,g,4);px(c,0,i*r/5,(i===0?16:9)*s,i===0?cols.core:cols.main,g,4);}
   const d=out3(t/.25)*70*s;for(let i=0;i<8;i++){const a=i/8*TAU;px(c,Math.cos(a)*d,Math.sin(a)*d,8*s,cols.spark,1-t/.3,4);}H.flash(c,0,0,70*s,cols.main,.6*(1-t/.2));c.restore();}}},
 // 정글 질주: 픽셀로 된 베기 (계단처럼 끊긴 초승달 두 줄)
 pixelSlash(cols){return {dur:.6,spawn(sys,t,R,s){if(!this.s&&t>.06){this.s=1;for(let i=0;i<14;i++){const a=-.6+R()*1.2,v=(200+R()*260)*s;sys.add(P({x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:4,life:.3+R()*.25,size:(5+R()*6)*s,size1:4*s,color:R()<.5?cols.main:cols.spark,paint:pixelPaint}));}}},
  draw(c,t,s){c.save();c.globalCompositeOperation='lighter';for(const [i,d] of [[0,1],[1,-1]]){const u=(t-i*.07)/.1;if(u<0)continue;const k=out5(u),f=1-sm(.15,.45,t-i*.07),pts=arcPoints(0,0,80*s,60*s,d>0?-2.4:.7,(d>0?-2.4:.7)+d*2.4*k,18,d*.3);
    pts.forEach(([x,y],j)=>{const w=Math.sin(Math.PI*j/(pts.length-1));px(c,x,y,(6+12*w)*s,j%3?cols.main:cols.core,f,8);px(c,x*.92,y*.92,(4+6*w)*s,cols.spark,f*.8,4);});}
   c.restore();if(t>.08)H.flash(c,0,0,70*s,cols.main,.5*(1-(t-.08)/.2));}}},
 // 말라니: 상어 풍선이 포물선으로 날아가 물풍선처럼 펑
 mualaniShark(cols,{from}){const f=from||{x:-380,y:-40},T=.5;let hit=false;return {dur:1.3,spawn(sys,t,R,s){if(!hit&&t>=T){hit=true;for(let i=0;i<30;i++){const a=R()*TAU,v=(220+R()*420)*s;sys.add(P({x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*s,ay:900*s,drag:1,life:.5+R()*.4,size:(4+R()*6)*s,size1:2*s,color:R()<.5?cols.main:cols.core,kind:'glow'}));}
    for(let i=0;i<8;i++){const a=R()*TAU,v=(160+R()*200)*s;sys.add(P({x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80*s,ay:700*s,drag:1.5,life:.5+R()*.3,size:(6+R()*5)*s,color:'#2f7fd8',rot:R()*TAU,vr:(R()-.5)*14,kind:'shard',blend:'source-over'}));}
    burst(sys,0,0,{...cols,spark:cols.pink},R,{n:12,speed:420*s,size:5*s});}},
  draw(c,t,s){if(t<T){const k=t/T,x=f.x*(1-k),y=f.y*(1-k)-Math.sin(Math.PI*k)*170*s,k2=Math.min(1,k+.02),x2=f.x*(1-k2),y2=f.y*(1-k2)-Math.sin(Math.PI*k2)*170*s,ang=Math.atan2(y2-y,x2-x),wob=1+.06*Math.sin(t*50);
    const tail=[];for(let i=6;i>=0;i--){const kk=Math.max(0,k-i*.035);tail.push([f.x*(1-kk),f.y*(1-kk)-Math.sin(Math.PI*kk)*170*s]);}brushStroke(c,tail,{w:8*s,alpha:.7,cols,tail:'soft',head:'soft',belly:.8,glow:1.8});shark(c,x,y,ang,46*s*wob,1);}
   if(t>=T){const u=t-T;// 물풍선: 둥근 물 덩어리가 잠깐 부풀었다가 찢어지며 퍼진다
    if(u<.07){const r=(36+30*out3(u/.07))*s;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,rgba('#ffffff',.9));g.addColorStop(.6,rgba(cols.main,.5));g.addColorStop(1,rgba(cols.deep,.8));c.fillStyle=g;c.beginPath();c.ellipse(0,0,r,r*.9,0,0,TAU);c.fill();c.restore();}
    ring(c,0,0,30*s+150*s*out3(u/.35),12*s,cols.main,1-u/.35,.6);ring(c,0,0,20*s+110*s*out3(u/.3),5*s,'#ffffff',1-u/.3,.6);flash(c,0,0,120*s,cols.main,.6*(1-u/.3));
    for(let i=0;i<8;i++){const a=i/8*TAU+.2,k=out3(u/.14)*(1-sm(.14,.45,u));brushStroke(c,[[Math.cos(a)*20*s,Math.sin(a)*18*s],[Math.cos(a)*110*s*k,Math.sin(a)*90*s*k]],{w:10*s,alpha:k,cols,tail:'soft',head:'soft',belly:.5,glow:1.8});}
    for(let i=0;i<5;i++){const v=u-.05*i;if(v>0&&v<.3)spikeStar(c,Math.cos(i*1.7)*70*s,-20*s+Math.sin(i*1.7)*50*s,26*s*(1-v/.3),{alpha:1-v/.3,cols:{core:'#fff',main:cols.pink,deep:'#c04aa0'},rot:i,seed:i,thick:.18});}}}};},
 // 카치나: 금빛 회오리 드릴 → 땅이 갈라지며 각진 바위 가시가 둥글게 차례로 솟음(금빛 틈) → 버티다 부서져 내림
 kachinaDrill(cols){const T=.34,N=9;let hit=false,crumble=false;const sp=Array.from({length:N},(_,i)=>{const a=-Math.PI+i/(N-1)*Math.PI;return {a,t0:Math.abs(i-(N-1)/2)*.025,r:(30+hash(i,3)*30),len:(60+hash(i,4)*55)*(1-Math.abs(i-(N-1)/2)*.06),w:(13+hash(i,5)*8),tilt:(hash(i,6)-.5)*.35};});
  return {dur:1.6,spawn(sys,t,R,s){if(!hit&&t>=T){hit=true;burst(sys,0,40*s,cols,R,{n:20,speed:560*s,size:6*s,up:140*s});for(let i=0;i<8;i++)sys.add(P({x:(R()-.5)*120*s,y:50*s,vx:(R()-.5)*60*s,vy:-(20+R()*40)*s,drag:1,life:.8+R()*.4,size:(16+R()*12)*s,size1:30*s,color:'#8a6a3a',kind:'smoke',alpha:.5}));}
   if(!crumble&&t>=T+.75){crumble=true;for(const p of sp){const x=Math.cos(p.a)*p.r*1.6*s,y=50*s+Math.sin(p.a)*p.r*.35*s;for(let k=0;k<3;k++)sys.add(P({x:x+(R()-.5)*20*s,y:y-R()*p.len*s*.6,vx:(R()-.5)*120*s,vy:-(40+R()*80)*s,ay:1200*s,drag:.6,life:.5+R()*.3,size:(5+R()*6)*s,color:R()<.5?'#4a3620':'#2b2016',kind:'shard',blend:'source-over',rot:R()*TAU,vr:(R()-.5)*14}));}}},
  draw(c,t,s){const o=out3(t/.15),f=1-sm(.5,.7,t);for(let i=0;i<3;i++){const r=(74-i*18)*s*o,spin=t*(13+i*3);crescent(c,0,44*s-i*8*s,r,r*.32,spin,spin+2.4,{w:(9-i*2)*s,alpha:f,cols,glow:2});crescent(c,0,44*s-i*8*s,r,r*.32,spin+Math.PI,spin+Math.PI+2.4,{w:(9-i*2)*s,alpha:f,cols,glow:2});}
   if(t>=T){const u=t-T;flash(c,0,30*s,150*s,cols.main,.6*(1-u/.3));
    // 갈라진 땅: 금빛 금
    for(let i=0;i<7;i++){const a=-Math.PI+i/6*Math.PI+hash(i,8)*.2,L=(60+hash(i,9)*70)*s*out3(u/.12);brushStroke(c,[[0,52*s],[Math.cos(a)*L,52*s+Math.sin(a)*L*.25]],{w:4*s,alpha:1-sm(.6,1.1,u),cols,head:'sharp',tail:'soft',belly:.5,glow:1.8});}
    const items=[...sp].sort((p,q)=>Math.sin(p.a)-Math.sin(q.a));for(const p of items){const v=u-p.t0;if(v<0)continue;const g=out5(v/.08)*(1-sm(.75,.85,u)),x=Math.cos(p.a)*p.r*1.6*s,y=52*s+Math.sin(p.a)*p.r*.35*s;rockSpike(c,x,y,-Math.PI/2+Math.cos(p.a)*.55+p.tilt,p.len*s*g,p.w*s,cols,1,hash(p.a,1)*99);}
    spikeStar(c,0,10*s,120*s*(1-u/.2),{alpha:1-u/.2,cols,rot:.1,seed:2,thick:.12,extra:3});}}}},
 // ===== 리니 =====
 // 필살기: 어두워짐 → 위에서 리니에게 스포트라이트 → (0.7초쯤) 어둠이 걷힌다
 lyneySpot(cols){return {dur:1.3,spawn(sys,t,R,s){if(t>.2&&t<1&&R()<.5){sys.add(P({x:(R()-.5)*100*s,y:-120*s+R()*160*s,vx:(R()-.5)*10*s,vy:20*s,drag:.5,life:.8,size:(2+R()*2.5)*s,color:'#ffffff',kind:'glint',rot:R()}));}},
  // v0.41: 어둠에 스포트라이트 모양 구멍을 뚫어 리니는 원래 밝기 그대로 또렷하게. 빛기둥은 가장자리만 옅게.
  draw(c,t,s){const D=.72*sm(0,.15,t)*(1-sm(.7,1,t)),o=sm(.15,.3,t)*(1-sm(.75,1.15,t));const top=origin(c),k=top.k||1,topY=-(top.y/k)-10*s;
   const cone=()=>{c.beginPath();c.moveTo(-34*s,topY);c.lineTo(34*s,topY);c.lineTo(100*s,62*s);c.quadraticCurveTo(0,92*s,-100*s,62*s);c.closePath();};
   if(D>0){c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(4,2,10,${D})`;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
    if(o>0){c.save();c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(-100*s,0,100*s,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.18,`rgba(0,0,0,${o})`);g.addColorStop(.82,`rgba(0,0,0,${o})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;cone();c.fill();c.restore();}}
   if(o<=0)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.5*o;c.strokeStyle='#dfefff';c.lineWidth=1.5*s;c.beginPath();c.moveTo(-34*s,topY);c.lineTo(-100*s,62*s);c.moveTo(34*s,topY);c.lineTo(100*s,62*s);c.stroke();
   c.globalAlpha=1;const fl=c.createRadialGradient(0,66*s,4*s,0,66*s,110*s);fl.addColorStop(0,rgba('#ffffff',.32*o));fl.addColorStop(1,rgba('#9cc4ff',0));c.fillStyle=fl;c.beginPath();c.ellipse(0,66*s,110*s,24*s,0,0,TAU);c.fill();c.restore();}}},
 // 리넷(뽑기 지원): 리니 둘레를 카드 여러 장이 돌고, 발밑에 바람이 감돈다
 lynetteCards(cols){return {dur:1.4,spawn(){},draw(c,t,s){const o=sm(0,.2,t),f=1-sm(1,1.4,t);
   for(let i=0;i<2;i++){const a0=t*6+i*Math.PI;crescent(c,0,56*s,(78+i*16)*s,(20+i*4)*s,a0,a0+2.2,{w:7*s*f,alpha:.85*f*o,cols,glow:2});}
   const cards=[];for(let i=0;i<7;i++){const a=t*4.4+i/7*TAU,x=Math.cos(a)*70*s,y=-20*s+Math.sin(a)*24*s+Math.sin(t*3+i)*8*s;cards.push([Math.sin(a),x,y,a,i]);}
   cards.sort((p,q)=>p[0]-q[0]);for(const [d,x,y,a,i] of cards){const sz=(16+5*d)*s;c.save();c.translate(x,y);c.rotate(a*.3+i);c.scale(Math.cos(t*7+i),1);c.globalAlpha=o*f*(.55+.45*d);c.globalCompositeOperation='source-over';c.fillStyle='#fff6ee';c.fillRect(-sz*.36,-sz*.5,sz*.72,sz);c.fillStyle=i%2?'#d4245a':'#3a6fd0';c.fillRect(-sz*.26,-sz*.4,sz*.52,sz*.8);c.restore();}
   flash(c,0,-10*s,60*s,cols.main,.25*o*f);}}},
 // ===== 사이노 =====
 // 필살기에 더해지는 낙뢰: 하늘에서 곧게 내리꽂는 번개 한 줄기
 skyBolt(cols,{dx=0}){return {dur:.6,draw(c,t,s){const k=out5(t/.06),f=1-sm(.1,.45,t),x=dx*s,R=H.rnd(Math.floor(t*30)+Math.round(dx));if(f<=0)return;H.bolt(c,H.boltPath(x+(hash(dx,1)-.5)*40*s,-420*s,x,30*s*k-0,R,14,22*s),5*s*f,cols,f);flash(c,x,30*s,90*s,cols.main,.6*f);if(t<.12)spikeStar(c,x,30*s,80*s*(1-t/.12),{alpha:1,cols,rot:.2,seed:4,thick:.13});ring(c,x,40*s,10*s+80*s*out3(t/.3),5*s,cols.core,f,.3);}}},
 // 타이나리: 충전(0.15초) → 네잎클로버가 팟 → 화살 여러 줄기가 포물선(획도 함께 휜다), 둘레를 덩굴이 감아 돎 → 좁고 불규칙한 꽃 별빛
 tighnariBloom(cols,{from}){const f=from||{x:-380,y:-60},CH=.15,FLY=.32,blooms=[[0,0,0],[.05,-34,-18],[.08,28,-30],[.11,-12,26],[.15,40,14],[.18,-40,10],[.21,10,-44]],arrows=[[0,0],[.03,-22],[.06,20],[.09,-8]];let n=0;
  const arc=(k,off)=>[f.x*(1-k),f.y*(1-k)-Math.sin(Math.PI*k)*(120+off)*1-0];
  return {dur:1.4,spawn(sys,t,R,s){const T=CH+FLY;while(n<blooms.length&&t>=T+blooms[n][0]){const [,x,y]=blooms[n];burst(sys,x*s,y*s,cols,R,{n:8,speed:300*s,size:4*s});n++;}if(t<CH&&R()<.9){const a=R()*TAU,d=50*s;sys.add(P({x:f.x+Math.cos(a)*d,y:f.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,drag:.5,life:.15,size:3*s,color:cols.main,kind:'spark',stretch:.05}));}},
  draw(c,t,s){if(t<CH+.1){const k=clamp(t/CH);flash(c,f.x,f.y,(20+40*k)*s,cols.main,.6*k);if(t>=CH-.02){const u=t-CH+.02;clover(c,f.x,f.y,40*s*out5(u/.06),cols,1-u/.12,u*3);}}
   const T=CH;for(const [t0,off] of arrows){const k=clamp((t-T-t0)/FLY);if(k<=0||t-T-t0>=FLY)continue;/* v0.41: 꽃이 터지면 화살 줄기는 사라진다 */const pts=[];for(let i=10;i>=0;i--){const kk=Math.max(0,k-i*.04);pts.push([f.x*(1-kk),f.y*(1-kk)-Math.sin(Math.PI*kk)*(120+off)*s+off*s*.3*Math.sin(Math.PI*kk)]);}
    brushStroke(c,pts,{w:4*s,alpha:1,cols,tail:'soft',head:'sharp',belly:.85,glow:2});
    // 덩굴: 화살 줄기를 감아 도는 가는 선
    const vine=pts.map(([x,y],i)=>{const q=i/pts.length,a=t*30+i*1.1+off;return [x+Math.cos(a)*7*s*q,y+Math.sin(a)*7*s*q];});brushStroke(c,vine,{w:2*s,alpha:.8,cols:{core:'#f6ffd0',main:'#7fd23a',deep:'#2c6a10'},tail:'soft',head:'soft',belly:.9,glow:1.4});}
   for(const [t1,bx,by] of blooms){const u=t-T-FLY-t1;if(u<0||u>.45)continue;const g=out5(u/.07)*(1-sm(.12,.45,u));for(let p=0;p<5;p++){const a=p/5*TAU+u*2+bx;brushStroke(c,[[bx*s,by*s],[bx*s+Math.cos(a)*30*s*g,by*s+Math.sin(a)*30*s*g]],{w:10*s*g,alpha:g,cols,belly:.6,glow:2});}spikeStar(c,bx*s,by*s,38*s*g,{alpha:g,cols,rot:.4,seed:5,thick:.12});}
   if(t>=T+FLY){const u=t-T-FLY;flash(c,0,0,110*s,cols.main,.5*(1-u/.4));}}}},
 };}
