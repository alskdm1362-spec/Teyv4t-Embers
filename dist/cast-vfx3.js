// v0.55 신규 전투원 이펙트 — 시틀라리 · 감우 · 콜레이와 파트너(올로룬 · 각청 · 엠버).
// cast-vfx.js · cast-vfx2.js와 같은 붓 규칙(docs/VFX-STYLE.md): 끝은 날카롭거나 흐릿하게, 픽셀 금지, 가장 밝은 순간도 화면의 일부만.
// 필살기 세 개는 QA 「이펙트 시험장」과 연출 타임라인에서 따로 재생된다(작업지시서 §14 — 컷신은 이 이펙트를 보고 정한다).
import {brushStroke,brushRing,spikeStar,crescent,arcPoints,quadPoints,fleck} from './fx-brush.js';
import {crystal,rgba,hash,TAU,clamp,out3,out5,in2,bell,sm,dim} from './cast-vfx.js';

export const CAST55_COLORS=Object.freeze({
 obsidian:{core:'#fbf4ff',main:'#c79bf2',deep:'#3a1f78',spark:'#ffe6a6'},
 night:{core:'#fff6dc',main:'#ffd98a',deep:'#7a4fc9',spark:'#ffffff'},
 cryo:{core:'#ffffff',main:'#a8dcff',deep:'#2f6fd0',spark:'#e6f6ff'},
 dendro:{core:'#f6ffe0',main:'#a6d95a',deep:'#2f6e1a',spark:'#f0ffb0'},
 soul:{core:'#f6eaff',main:'#9a7cff',deep:'#3b1d8a',spark:'#d8c8ff'},
 electro:{core:'#fbf0ff',main:'#c08cff',deep:'#5a24b8',spark:'#f0d8ff'},
 bunny:{core:'#fff1d8',main:'#ff7a4a',deep:'#c8162a',spark:'#ffd06a'},
});

/** 네 갈래 별(시틀라리의 별가루) */
function star4(c,x,y,r,cols,a,rot=0,seed=3){if(a<=0||r<=0)return;spikeStar(c,x,y,r,{alpha:a,cols,rot,seed,thick:.17,glow:2.2});}
/** 여섯 갈래 서리꽃: 굵은 가지 여섯과 짧은 곁가지 */
function snowflake(c,x,y,r,cols,a,rot=0){if(a<=0||r<=0)return;for(let i=0;i<6;i++){const g=rot+i/6*TAU,ex=x+Math.cos(g)*r,ey=y+Math.sin(g)*r;
 brushStroke(c,[[x,y],[ex,ey]],{w:r*.13,alpha:a,cols,tail:'soft',head:'sharp',belly:.3,glow:1.8});
 for(const sgn of [-1,1]){const bx=x+Math.cos(g)*r*.55,by=y+Math.sin(g)*r*.55,h=g+sgn*.75;brushStroke(c,[[bx,by],[bx+Math.cos(h)*r*.32,by+Math.sin(h)*r*.32]],{w:r*.08,alpha:a*.9,cols,tail:'soft',head:'sharp',belly:.3,glow:1.4});}}}
/** 서리 연꽃잎: 초승달 꽃잎 n장이 피어난다 */
function lotus(c,x,y,r,cols,a,open=1,n=6,rot=0){if(a<=0||r<=0)return;for(let i=0;i<n;i++){const g=rot+i/n*TAU-Math.PI/2,px=x+Math.cos(g)*r*.18*open,py=y+Math.sin(g)*r*.18*open;
 brushStroke(c,quadPoints(px,py,px+Math.cos(g-.5)*r*.7,py+Math.sin(g-.5)*r*.7,x+Math.cos(g)*r*open,y+Math.sin(g)*r*open,14),{w:r*.2,alpha:a,cols,tail:'soft',head:'sharp',belly:.55,glow:2});
 brushStroke(c,quadPoints(px,py,px+Math.cos(g+.5)*r*.7,py+Math.sin(g+.5)*r*.7,x+Math.cos(g)*r*open,y+Math.sin(g)*r*open,14),{w:r*.12,alpha:a*.8,cols,tail:'soft',head:'sharp',belly:.55,glow:1.4});}}
/** 잎사귀 한 장(덩굴 · 화살 깃) */
function leaf(c,x,y,ang,L,cols,a){if(a<=0||L<=0)return;const ex=x+Math.cos(ang)*L,ey=y+Math.sin(ang)*L,nx=-Math.sin(ang)*L*.32,ny=Math.cos(ang)*L*.32,mx=(x+ex)/2,my=(y+ey)/2;
 brushStroke(c,quadPoints(x,y,mx+nx,my+ny,ex,ey,12),{w:L*.12,alpha:a,cols,tail:'soft',head:'sharp',belly:.5,glow:1.6});brushStroke(c,quadPoints(x,y,mx-nx,my-ny,ex,ey,12),{w:L*.12,alpha:a,cols,tail:'soft',head:'sharp',belly:.5,glow:1.6});}
/** 덩굴 한 줄기: 대상 둘레를 감아 오르는 나선 */
function vineCoil(c,r,h,turn,k,cols,a,seed){if(a<=0||k<=0)return;const pts=[],n=Math.max(2,Math.round(40*k));for(let i=0;i<=n;i++){const u=i/40,g=seed+u*turn*TAU;pts.push([Math.cos(g)*r*(1-.25*u),h*(.5-u)+Math.sin(g)*r*.28]);}
 brushStroke(c,pts,{w:r*.09,alpha:a,cols,tail:'soft',head:'sharp',belly:.5,glow:1.6});const last=pts[pts.length-1];if(k>.5)leaf(c,last[0],last[1],seed+turn*TAU*k,r*.36,cols,a*sm(.5,.8,k));}
/** 부메랑: 둥근 날 두 개가 붙은 V자 — 돌면서 날아간다 */
function boomerangShape(c,x,y,L,rot,cols,a){if(a<=0)return;for(const sgn of [-1,1]){const g=rot+sgn*.95;brushStroke(c,quadPoints(x,y,x+Math.cos(g-sgn*.35)*L*.6,y+Math.sin(g-sgn*.35)*L*.6,x+Math.cos(g)*L,y+Math.sin(g)*L,10),{w:L*.2,alpha:a,cols,tail:'soft',head:'sharp',belly:.6,glow:1.8});}}
/** 흑요석 조각: 어두운 면 위에 보랏빛 날 — 빛을 더하지 않는 면을 먼저 */
function obsidian(c,x,y,ang,len,wid,cols,a){if(a<=0||len<=1)return;c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(a*.85);c.fillStyle='#1a0f2e';c.beginPath();c.moveTo(len,0);c.lineTo(len*.15,-wid);c.lineTo(-len*.25,0);c.lineTo(len*.15,wid*.7);c.closePath();c.fill();c.restore();crystal(c,x,y,ang,len*.9,wid*.55,cols,a*.9);}

export function castFX3(H){const {Particle,burst,motes,flash,ring,streak,rays}=H;const P=o=>new Particle(o);
 const sparkle=(sys,x,y,cols,R,n,sp,s,up=0)=>{for(let i=0;i<n;i++){const g=R()*TAU,v=sp*(.3+R()*.8)*s;sys.add(P({x,y,vx:Math.cos(g)*v,vy:Math.sin(g)*v-up*s,drag:2.2,life:.5+R()*.5,size:(2+R()*3)*s,color:R()<.5?cols.core:cols.spark||cols.main,kind:'glint',rot:R()}));}};
 return {
 // ===== 시틀라리 =====
 // 흑요석 파편: 어두운 조각 셋이 시간차로 날아가 꽂히고, 맞은 자리에 작은 별이 핀다
 obsidianShard(cols,{from}){const f=from||{x:-380,y:-40},T=[.12,.17,.22];let n=0;return {dur:.85,spawn(sys,t,R,s){while(n<3&&t>=T[n]){burst(sys,(n-1)*10*s,(n-1)*8*s,cols,R,{n:6,speed:320*s,size:4*s,spread:1.4,dir:Math.atan2(-f.y,-f.x)});n++;}},
  draw(c,t,s){const ang=Math.atan2(-f.y,-f.x);for(let i=0;i<3;i++){const k=out3(t/T[i]),ox=(i-1)*10*s,oy=(i-1)*8*s;if(t<T[i]+.02){const x=f.x*(1-k)+ox,y=f.y*(1-k)+oy;streak(c,x-Math.cos(ang)*90*s,y-Math.sin(ang)*90*s,x,y,3*s,cols,.8);obsidian(c,x,y,ang,26*s,6*s,cols,1);}
    else{const u=t-T[i];star4(c,ox,oy,(26-10*out3(u/.35))*s,cols,1-u/.4,.3+i,i+2);}}
   flash(c,0,0,60*s,cols.main,.5*bell(sm(.12,.4,t)));}};},
 // 흑요석 비: 위에서 비스듬히 쏟아지는 조각들, 땅에 닿은 자리마다 별빛
 obsidianRain(cols){const D=[];for(let i=0;i<9;i++)D.push({x:(hash(i,5)-.5)*150,at:.04*i+hash(i,7)*.05,len:18+hash(i,9)*12});return {dur:1,spawn(sys,t,R,s){for(const d of D)if(!d.hit&&t>=d.at+.16){d.hit=true;sparkle(sys,d.x*s,10*s,cols,R,3,120,s,40);}},
  draw(c,t,s){for(const d of D){const u=(t-d.at)/.16;if(u<0)continue;if(u<1){const x=(d.x-60+60*u)*s,y=(-260+270*out3(u))*s;obsidian(c,x,y,Math.atan2(270,60),d.len*s,4.5*s,cols,1);}else{const v=t-d.at-.16;star4(c,d.x*s,10*s,(16-6*out3(v/.3))*s,cols,1-v/.35,d.x);}}
   ring(c,0,14*s,30*s+90*s*out3((t-.2)/.5),5*s,cols.main,(1-sm(.2,.7,t))*.7,.3);}};},
 // 별빛 회복: 발치에서 작은 별들이 떠오르고, 얇은 고리가 한 번 퍼진다(카드 회복 · 별가루 발동)
 starHeal(cols,{big}={}){let n=0;const N=big?22:12;return {dur:1.1,spawn(sys,t,R,s){while(n<Math.min(N,t*40)){n++;const x=(R()-.5)*(big?120:70)*s;sys.add(P({x,y:30*s,vx:(R()-.5)*20*s,vy:-(70+R()*80)*s,drag:.9,life:.8+R()*.5,size:(3+R()*3)*s,color:R()<.5?cols.core:cols.main,kind:'glint',rot:R()}));}},
  draw(c,t,s){flash(c,0,10*s,(big?110:70)*s,cols.main,.35*bell(t/1));ring(c,0,34*s,16*s+(big?120:70)*s*out3(t/.7),5*s,cols.main,(1-t/.7)*.7,.3);if(big)star4(c,0,-20*s,(40*bell(t/.6))*s,cols,bell(t/.6),t*1.4);}};},
 // 필살기 「밤의 수호 주문」: 어두워짐 → 파티 위 밤하늘 원호에 별이 하나씩 켜짐 → 별이 동료에게 내려앉고 따뜻한 고리
 citlaliUlt(cols){const S=[];for(let i=0;i<11;i++){const g=Math.PI*(1.12+.76*i/10);S.push({x:Math.cos(g)*260,y:Math.sin(g)*150-40,on:.25+i*.045,r:10+hash(i,3)*10});}
  return {dur:2.3,spawn(sys,t,R,s){for(const st of S)if(!st.fell&&t>=1.05+st.on*.4){st.fell=true;for(let k=0;k<3;k++)sys.add(P({x:st.x*s,y:st.y*s,vx:(R()-.5)*40*s,vy:(90+R()*80)*s,ay:60*s,drag:.5,life:.9+R()*.4,size:(3+R()*3)*s,color:R()<.5?cols.core:cols.main,kind:'glint',rot:R()}));}},
   draw(c,t,s){dim(c,.55*sm(0,.25,t)*(1-sm(1.6,2.3,t)),'#0a0620');
    const arc=sm(.15,.6,t)*(1-sm(1.5,2.1,t));if(arc>0)crescent(c,0,-40*s,270*s,160*s,Math.PI*1.08,Math.PI*1.08+Math.PI*.84*sm(.15,.7,t),{w:7*s,alpha:arc*.7,cols:{...cols,main:cols.deep}});
    for(const st of S){const a=sm(st.on,st.on+.12,t)*(1-sm(1.05+st.on*.4,1.25+st.on*.4,t));star4(c,st.x*s,st.y*s,st.r*s*(1+.15*Math.sin(t*9+st.x)),cols,a,t*.6+st.x,st.on*20);}
    const land=sm(1.15,1.5,t)*(1-sm(1.8,2.3,t));if(land>0){flash(c,0,20*s,180*s,cols.main,.3*land);ring(c,0,60*s,40*s+220*s*out3((t-1.15)/.8),7*s,cols.main,land*.8,.28);ring(c,0,60*s,30*s+150*s*out3((t-1.25)/.8),5*s,cols.core,land*.6,.28);}}};},
 // 올로룬 「영혼의 화살」: 보랏빛 긴 화살 한 대 → 꽂힌 자리에 날개 모양 두 획
 soulArrow(cols,{from}){const T=.2,f=from||{x:-460,y:-60};return {dur:.9,spawn(sys,t,R,s){if(!this.h&&t>=T){this.h=1;burst(sys,0,0,cols,R,{n:14,speed:420*s,size:5*s,spread:1.4,dir:Math.atan2(-f.y,-f.x)});}},
  draw(c,t,s){const ang=Math.atan2(-f.y,-f.x),k=out3(t/T);if(t<T+.02){const x=f.x*(1-k),y=f.y*(1-k);brushStroke(c,[[x-Math.cos(ang)*170*s,y-Math.sin(ang)*170*s],[x,y]],{w:6*s,alpha:1,cols,tail:'soft',head:'sharp',belly:.25,glow:2.4});}
   if(t>=T){const u=t-T;flash(c,0,0,70*s,cols.main,1-u/.25);for(const sgn of [-1,1])crescent(c,0,0,60*s*out3(u/.2),34*s,ang+Math.PI+sgn*.2,ang+Math.PI+sgn*1.3,{w:8*s,alpha:1-u/.5,cols});spikeStar(c,0,0,46*s*(1-u/.5),{alpha:1-u/.45,cols,rot:ang,seed:4,thick:.12});}}};},

 // ===== 감우 =====
 // 서리 화살: 가늘고 긴 얼음 화살 → 꽂힌 자리에 서리꽃 하나가 피었다 진다
 frostArrow(cols,{from,big}={}){const T=.16,f=from||{x:-440,y:-30},R0=big?46:30;return {dur:.85,spawn(sys,t,R,s){if(!this.h&&t>=T){this.h=1;burst(sys,0,0,cols,R,{n:10,speed:380*s,size:4*s,spread:1.2,dir:Math.atan2(-f.y,-f.x)});burst(sys,0,0,cols,R,{n:6,speed:240*s,size:6*s,shard:true});}},
  draw(c,t,s){const ang=Math.atan2(-f.y,-f.x),k=out3(t/T);if(t<T+.02){const x=f.x*(1-k),y=f.y*(1-k);streak(c,x-Math.cos(ang)*150*s,y-Math.sin(ang)*150*s,x,y,3*s,cols,1);crystal(c,x-Math.cos(ang)*14*s,y-Math.sin(ang)*14*s,ang,34*s,4*s,cols,1);}
   if(t>=T){const u=t-T;flash(c,0,0,(big?80:56)*s,cols.main,.8*(1-u/.25));snowflake(c,0,0,R0*s*out5(u/.12)*(1-.2*u),cols,1-sm(.25,.6,u),ang+u*.8);ring(c,0,0,10*s+50*s*out3(u/.3),4*s,cols.core,1-u/.3,.5);}}};},
 // 반격: 맞는 순간 감우 쪽에서 짧게 되쏘는 얼음 화살(작게)
 counterShot(cols,o){return this.frostArrow(cols,{...o});},
 // 서리꽃 개화 · 서리꽃 폭발: 적 하나하나에 얼음 연꽃이 피고 결정이 사방으로 튄다
 frostBloom(cols,{big}={}){const R0=big?78:58;return {dur:1,spawn(sys,t,R,s){if(!this.h&&t>=.08){this.h=1;burst(sys,0,0,cols,R,{n:16,speed:420*s,size:5*s});burst(sys,0,0,cols,R,{n:10,speed:300*s,size:7*s,shard:true,up:80*s});sparkle(sys,0,-10*s,cols,R,8,160,s,30);}},
  draw(c,t,s){const o=out3(t/.22),fade=1-sm(.35,.9,t);flash(c,0,0,R0*1.6*s,cols.main,.55*bell(t/.5));lotus(c,0,0,R0*s,cols,fade,o,6,t*.3);snowflake(c,0,0,R0*.45*s*o,{...cols,main:cols.core},fade*.9,-t*.5);ring(c,0,0,R0*.6*s+R0*1.4*s*out3(t/.5),5*s,cols.main,(1-t/.5)*.8,.45);}};},
 // 필살기 「강림한 기린」: 어두워짐 → 발치에 서리 문양 고리 둘이 엇갈려 돎 → 큰 연꽃이 파티 위에 피고 눈송이가 내림
 ganyuUlt(cols){return {dur:2.1,spawn(sys,t,R,s){if(t>.5&&t<1.8&&R()<.6)sys.add(P({x:(R()-.5)*420*s,y:-240*s,vx:(R()-.5)*20*s,vy:(60+R()*60)*s,drag:.2,life:1.4,size:(2+R()*3)*s,color:R()<.5?cols.core:cols.main,kind:'glint',rot:R()}));},
  draw(c,t,s){dim(c,.5*sm(0,.25,t)*(1-sm(1.5,2.1,t)),'#04101e');const g=sm(.1,.45,t)*(1-sm(1.4,2,t));
   if(g>0){brushRing(c,0,70*s,200*s*out3(sm(.1,.5,t)),.28,{w:8*s,alpha:g,cols,pieces:6,seed:3,rot:t*.9,glow:2});brushRing(c,0,70*s,140*s*out3(sm(.15,.55,t)),.28,{w:6*s,alpha:g*.8,cols,pieces:4,seed:7,rot:-t*1.2,glow:2});for(let i=0;i<6;i++){const a=i/6*TAU+t*.9;snowflake(c,Math.cos(a)*200*s,70*s+Math.sin(a)*56*s,10*s,cols,g*.7,t);}}
   const bl=sm(.55,.95,t)*(1-sm(1.5,2.1,t));if(bl>0){flash(c,0,-30*s,200*s,cols.main,.3*bl);lotus(c,0,-30*s,150*s,cols,bl,out3(sm(.55,1,t)),8,.2);snowflake(c,0,-30*s,60*s*out3(sm(.6,1,t)),cols,bl,t*.4);}}};},
 // 각청 「성검 낙뢰」: 하늘에서 보랏빛 검 한 자루가 내리꽂히고 번개 가지가 퍼진다
 keqingBlade(cols){const T=.22;return {dur:.95,spawn(sys,t,R,s){if(!this.h&&t>=T){this.h=1;burst(sys,0,0,cols,R,{n:18,speed:460*s,size:5*s});sparkle(sys,0,0,cols,R,8,220,s);}},
  draw(c,t,s){const k=out5(t/T),y=-420*s*(1-k);if(t<T+.04){brushStroke(c,[[0,y-200*s],[0,y]],{w:12*s,alpha:1,cols,tail:'soft',head:'sharp',belly:.3,glow:2.4});spikeStar(c,0,y,18*s,{alpha:1,cols,seed:2,thick:.2});}
   if(t>=T){const u=t-T;flash(c,0,0,110*s,cols.main,1-u/.3);for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.75+hash(i,3)*.3,L=(70+40*hash(i,5))*s*out3(u/.1);brushStroke(c,[[0,0],[Math.cos(a)*L*.5+8*s,Math.sin(a)*L*.5],[Math.cos(a)*L,Math.sin(a)*L]],{w:5*s,alpha:1-u/.4,cols,jag:.35,tail:'sharp',head:'sharp',belly:.3,glow:2});}
    ring(c,0,0,20*s+90*s*out3(u/.35),6*s,cols.core,1-u/.35,.4);}}};},

 // ===== 콜레이 =====
 // 덤불 화살 · 가시 화살: 초록 화살 한 대, 깃에서 잎 두 장이 떨어진다
 leafArrow(cols,{from,small}={}){const T=small?.13:.16,f=from||{x:-420,y:-40},z=small?.75:1;return {dur:.75,spawn(sys,t,R,s){if(!this.h&&t>=T){this.h=1;burst(sys,0,0,cols,R,{n:small?7:11,speed:360*s,size:4*s,spread:1.3,dir:Math.atan2(-f.y,-f.x)});}},
  draw(c,t,s){const ang=Math.atan2(-f.y,-f.x),k=out3(t/T);if(t<T+.02){const x=f.x*(1-k),y=f.y*(1-k);brushStroke(c,[[x-Math.cos(ang)*120*s*z,y-Math.sin(ang)*120*s*z],[x,y]],{w:4*s*z,alpha:1,cols,tail:'soft',head:'sharp',belly:.25,glow:2});leaf(c,x-Math.cos(ang)*110*s*z,y-Math.sin(ang)*110*s*z,ang+Math.PI*.85,22*s*z,cols,.9);}
   if(t>=T){const u=t-T;flash(c,0,0,50*s*z,cols.main,.8*(1-u/.22));spikeStar(c,0,0,32*s*z*(1-u/.4),{alpha:1-u/.4,cols,rot:ang,seed:5,thick:.14});for(let i=0;i<3;i++)leaf(c,Math.cos(ang+2+i)*22*s*u*4,Math.sin(ang+2+i)*22*s*u*4+20*s*u,ang+i*2,14*s*z,cols,(1-u/.5)*.8);}}};},
 // 쿠일레인 안바르: 부메랑이 휘어 들어와 맞히고 다시 되돌아 나간다
 boomerang(cols,{from}){const T=.24,f=from||{x:-380,y:-60};return {dur:.95,spawn(sys,t,R,s){if(!this.h&&t>=T){this.h=1;burst(sys,0,0,cols,R,{n:12,speed:360*s,size:5*s});}},
  draw(c,t,s){const bend={x:f.x*.5,y:f.y*.5-120*s},pos=u=>{const v=1-u;return [v*v*f.x+2*v*u*bend.x,v*v*f.y+2*v*u*bend.y];};
   if(t<T){const u=out3(t/T),trail=[];for(let i=0;i<=10;i++)trail.push(pos(Math.max(0,u-.25+i*.025)));brushStroke(c,trail,{w:7*s,alpha:.7,cols,tail:'soft',head:'sharp',belly:.4,glow:1.8});const [x,y]=pos(u);boomerangShape(c,x,y,26*s,t*28,cols,1);}
   else{const u=t-T,back=out3(u/.45),x=f.x*back*.9,y=f.y*back*.9+60*s*Math.sin(back*Math.PI);flash(c,0,0,60*s,cols.main,.8*(1-u/.2));spikeStar(c,0,0,40*s*(1-u/.35),{alpha:1-u/.35,cols,rot:.4,seed:6,thick:.14});if(back<1)boomerangShape(c,x,y,26*s,t*28,cols,1-sm(.3,.5,u));}}};},
 // 위축 · 덩굴 올가미: 대상 둘레를 덩굴 셋이 감아 오르고 가시가 돋는다
 vineSnare(cols){return {dur:1,draw(c,t,s){const k=out3(t/.45),a=1-sm(.55,1,t);for(let i=0;i<3;i++)vineCoil(c,46*s,120*s,1.2,k,cols,a,i*2.1);ring(c,0,40*s,48*s*(.8+.2*k),5*s,cols.deep,a*.6,.3);}};},
 // 숲의 일제사격 · 다발: 위에서 비스듬히 쏟아지는 화살 다섯
 arrowVolley(cols){const D=[];for(let i=0;i<5;i++)D.push({x:(i-2)*26+(hash(i,4)-.5)*14,at:i*.035});return {dur:.8,spawn(sys,t,R,s){for(const d of D)if(!d.hit&&t>=d.at+.15){d.hit=true;burst(sys,d.x*s,0,cols,R,{n:5,speed:220*s,size:4*s,spread:1.6,dir:-Math.PI/2});}},
  draw(c,t,s){for(const d of D){const u=(t-d.at)/.15;if(u<0)continue;if(u<1){const x=(d.x-90*(1-u))*s,y=-240*(1-out3(u))*s,ang=Math.atan2(240,90);brushStroke(c,[[x-Math.cos(ang)*80*s,y-Math.sin(ang)*80*s],[x,y]],{w:3.5*s,alpha:1,cols,tail:'soft',head:'sharp',belly:.25,glow:1.8});}else{const v=t-d.at-.15;spikeStar(c,d.x*s,0,22*s*(1-v/.35),{alpha:1-v/.35,cols,rot:.3+d.x,seed:7,thick:.14});}}}};},
 // 필살기 「쿠일레인 안바르 · 귀환」: 큰 부메랑이 적 쪽을 크게 한 바퀴 돌고, 지나간 자리마다 덩굴 표식이 핀다
 colleiUlt(cols){return {dur:2,spawn(sys,t,R,s){if(t>.3&&t<1.3&&R()<.7){const u=sm(.3,1.3,t),g=Math.PI*(1-2*u);sys.add(P({x:Math.cos(g)*240*s,y:Math.sin(g)*70*s,vx:(R()-.5)*30*s,vy:-(20+R()*40)*s,drag:1,life:.7,size:(3+R()*3)*s,color:R()<.5?cols.core:cols.main,kind:'glint',rot:R()}));}},
  draw(c,t,s){dim(c,.42*sm(0,.25,t)*(1-sm(1.4,2,t)),'#06140a');const u=sm(.3,1.3,t),fade=1-sm(1.35,1.8,t);
   if(t>.25&&u<1){const trail=[];for(let i=0;i<=16;i++){const v=Math.max(0,u-.3+i*.019),g=Math.PI*(1-2*v);trail.push([Math.cos(g)*240*s,Math.sin(g)*70*s]);}brushStroke(c,trail,{w:12*s,alpha:.8,cols,tail:'soft',head:'sharp',belly:.4,glow:2.2});const g=Math.PI*(1-2*u);boomerangShape(c,Math.cos(g)*240*s,Math.sin(g)*70*s,46*s,t*24,cols,1);}
   for(let i=0;i<5;i++){const at=.45+i*.17,k=out3(sm(at,at+.35,t));if(k<=0)continue;const x=(i-2)*110*s;c.save();c.translate(x,20*s);for(let j=0;j<2;j++)vineCoil(c,30*s,80*s,1.1,k,cols,fade,j*3+i);c.restore();}
   if(t>1.1){const w=t-1.1;flash(c,0,0,220*s,cols.main,.25*bell(w/.6));ring(c,0,30*s,60*s+260*s*out3(w/.6),6*s,cols.main,(1-w/.6)*.7,.3);}}};},
 // 엠버 「바론 버니」: 토끼 인형이 튀어 올랐다 떨어지며 펑
 baronBunny(cols){const T=.42;return {dur:1.1,spawn(sys,t,R,s){if(!this.h&&t>=T){this.h=1;burst(sys,0,0,cols,R,{n:22,speed:480*s,size:6*s,up:60*s});for(let i=0;i<6;i++)sys.add(P({x:(R()-.5)*30*s,y:0,vx:(R()-.5)*120*s,vy:-(60+R()*80)*s,drag:1.2,life:.8,size:(16+R()*10)*s,color:'#2a1a18',kind:'smoke',blend:'source-over',alpha:.5,rot:R()}));}},
  draw(c,t,s){if(t<T){const u=t/T,x=-120*s*(1-u),y=-160*s*Math.sin(Math.PI*u)*1.1;c.save();c.translate(x,y);c.rotate(u*4);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#d8342a';c.beginPath();c.ellipse(0,0,16*s,14*s,0,0,TAU);c.fill();
    for(const sgn of [-1,1]){c.beginPath();c.ellipse(sgn*7*s,-20*s,4.5*s,12*s,sgn*.2,0,TAU);c.fill();}c.fillStyle='#fff3e0';c.beginPath();c.arc(-5*s,-2*s,2.4*s,0,TAU);c.arc(5*s,-2*s,2.4*s,0,TAU);c.fill();c.restore();}
   else{const u=t-T;flash(c,0,0,130*s,cols.main,1-u/.35);spikeStar(c,0,0,90*s*out5(u/.1)*(1-u/.6),{alpha:1-u/.55,cols,rot:.2,seed:9,thick:.16,extra:4});ring(c,0,0,30*s+120*s*out3(u/.4),8*s,cols.core,1-u/.4,.5);}}};},
 };}

// 카드 → 이펙트 모양. 없는 카드(회복 · 스킬)는 공격 이펙트를 쓰지 않는다.
export const CARD_FX3=Object.freeze({citlali:{ct_shard:'shard',ct_rain:'rain'},ganyu:{g_arrow:'arrow',g_repay:'arrowBig',g_bloom:'bloom'},collei:{co_shot:'arrow',co_thorn:'thorn',co_boomerang:'boomerang',co_weak:'arrowBig',co_volley:'volley'}});
export const CAST55=Object.freeze(['citlali','ganyu','collei']);
/** 어떤 이펙트를 어디에 그릴지(신규 3인과 파트너). null이면 다른 계획으로 넘어간다. */
export function castPlan3(kind,o){const K=CAST55_COLORS,h=o.hero,ult=!!o.ultimate,st=CARD_FX3[h]?.[o.card],late=o.index>0;
 if(kind==='citlali-ult')return [{fx:'citlaliUlt',at:'body',cols:K.night,hold:1500}];
 if(kind==='ganyu-ult')return [{fx:'ganyuUlt',at:'body',cols:K.cryo,hold:1000}];
 if(kind==='collei-ult')return [{fx:'colleiUlt',at:'center',cols:K.dendro,hold:1250}];
 if(kind==='star-heal')return [{fx:'starHeal',at:'body',cols:o.big?K.night:K.obsidian,opts:{big:!!o.big},hold:280}];
 if(kind==='frost-bloom')return [{fx:'frostBloom',at:'center',cols:K.cryo,opts:{big:!!o.big},hold:200,delay:late?70*o.index:0}];
 if(kind==='ganyu-counter')return [{fx:'counterShot',at:'center',cols:K.cryo,from:true,hold:180}];
 if(kind==='vine-snare')return [{fx:'vineSnare',at:'center',cols:K.dendro,hold:260}];
 if(kind==='baron-bunny')return [{fx:'baronBunny',at:'center',cols:K.bunny,hold:520}];
 if(kind==='partner'){if(o.partner==='ororon')return [{fx:'soulArrow',at:'center',cols:K.soul,from:true,hold:240}];if(o.partner==='keqing')return [{fx:'keqingBlade',at:'center',cols:K.electro,hold:260}];if(o.partner==='amber')return [{fx:'baronBunny',at:'center',cols:K.bunny,hold:480}];return null;}
 if(!CAST55.includes(h))return null;
 if(kind==='guard'&&o.shield&&!o.enemy)return [{fx:'shield',at:'body',cols:h==='citlali'?K.obsidian:h==='ganyu'?K.cryo:K.dendro,hold:300}];
 if(!['spear','counter','feint','arcane-wave','frost-finisher'].includes(kind))return null;
 if(h==='citlali'){if(st==='rain')return [{fx:'obsidianRain',at:'center',cols:K.obsidian,hold:260,delay:late?60*o.index:0}];return [{fx:'obsidianShard',at:'center',cols:K.obsidian,from:true,hold:240}];}
 if(h==='ganyu'){if(ult||st==='bloom')return [{fx:'frostBloom',at:'center',cols:K.cryo,opts:{big:ult},hold:200,delay:late?70*o.index:0}];return [{fx:'frostArrow',at:'center',cols:K.cryo,from:true,opts:{big:st==='arrowBig'},hold:200}];}
 if(st==='volley')return [{fx:'arrowVolley',at:'center',cols:K.dendro,hold:240,delay:late?50*o.index:0}];
 if(st==='boomerang')return [{fx:'boomerang',at:'center',cols:K.dendro,from:true,hold:280}];
 return [{fx:'leafArrow',at:'center',cols:K.dendro,from:true,opts:{small:st==='thorn'},hold:200}];}
