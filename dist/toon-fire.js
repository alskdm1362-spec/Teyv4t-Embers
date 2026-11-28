// v0.39 두린의 불 — 「그린 듯한」 셀 불꽃 (나모 님 2차 피드백: 이전 불꽃 혀 찍기 방식은 버렸다).
// 방법: 작은 열기 덩어리(blob) 수백 개를 띄워 올리며 저해상도 버퍼에 밀도로 더한 뒤,
// 밀도를 몇 단계 문턱으로 잘라 평평한 색 띠(검붉은 윤곽 → 진홍 → 주황 → 노란 심지)로 칠한다.
// 덩어리끼리 녹아 붙고 갈라지면서, 위로 늘어난 덩어리 끝이 뾰족한 불꽃 혀가 된다 — 손으로 그린 애니메이션 불의 모양.
// 버퍼는 화면의 절반 해상도라 휴대전화에서도 가볍다(효과 하나에 많아야 240×200 화소 정도).

import {spikeStar,brushStroke,quadPoints,inkStroke} from './fx-brush.js';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),out3=t=>1-Math.pow(1-clamp(t),3),out5=t=>1-Math.pow(1-clamp(t),5),sm=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);},in2=t=>clamp(t)*clamp(t),bell=t=>Math.sin(Math.PI*clamp(t));
const hash=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};

// 색 띠: [밀도 문턱, 색]. 마지막 줄(가장 진한 곳)이 심지.
// v0.39 나모 님 참고 그림 6장(2차): 검은 윤곽 없음 · 노랑→주황→붉은 주황의 평평한 띠 · 바깥은 옅은 빛무리 띠 · 심지는 아래쪽.
// [문턱, 색, 불투명도]. 첫 줄은 빛무리(옅게), 마지막 줄이 가장 뜨거운 심지.
// v0.40 나모 님: 두린 불은 와인색·보라색·검정색. [문턱, 색, 불투명도] — 바깥 보랏빛 빛무리 → 검정 가장자리 → 와인 → 붉은 와인 → 보라 → 연보라 심지
export const DURIN_FIRE=Object.freeze({bands:[[.06,[150,50,190],.24],[.12,[16,3,12],.9],[.2,[92,10,40],1],[.4,[148,22,68],1],[.66,[150,58,196],1],[.9,[232,186,255],1]],glow:'#8a2a8a',hot:'#b060c8'});

export const DURIN_WING=DURIN_FIRE;

let dot=null;
function dotSprite(){if(dot)return dot;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const dx=(x+.5-32)/32,dy=(y+.5-32)/32,r2=dx*dx+dy*dy,v=r2>=1?0:Math.pow(1-r2,2);const i=(y*64+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.round(v*255);}
 g.putImageData(im,0,0);dot=c;return c;}

/** 한 덩어리의 불. 좌표는 이펙트의 지역 좌표(px). */
export class ToonFire{
 constructor({x0,y0,w,h,res=.6,pal=DURIN_FIRE,rise=520,drag=1.6}){this.x0=x0;this.y0=y0;this.w=w;this.h=h;this.res=res;this.pal=pal;this.rise=rise;this.drag=drag;this.blobs=[];
  const bw=Math.max(8,Math.round(w*res)),bh=Math.max(8,Math.round(h*res));this.buf=document.createElement('canvas');this.buf.width=bw;this.buf.height=bh;this.bc=this.buf.getContext('2d',{willReadFrequently:true});
  this.out=document.createElement('canvas');this.out.width=bw;this.out.height=bh;this.oc=this.out.getContext('2d');this.img=this.oc.createImageData(bw,bh);}
 /** r 반지름, life 수명, str 밀도(0~1.4), up 부력 배율, shrink 끝 반지름 비율 */
 add(o){this.blobs.push({x:0,y:0,vx:0,vy:0,r:10,life:.6,age:0,str:1,up:1,shrink:.15,wob:.6,ph:Math.random()*TAU,...o});}
 step(dt){if(dt<=0)return;const d=Math.exp(-this.drag*dt);this.blobs=this.blobs.filter(b=>{b.age+=dt;if(b.age>=b.life)return false;b.vx*=d;b.vy=b.vy*d-this.rise*b.up*dt;b.x+=b.vx*dt+Math.sin(b.age*9+b.ph)*b.wob*b.r*dt*3;b.y+=b.vy*dt;return true;});}
 get alive(){return this.blobs.length>0;}
 draw(c,alpha=1){const B=this.bc,bw=this.buf.width,bh=this.buf.height,k=this.res,sp=dotSprite();B.setTransform(1,0,0,1,0,0);B.clearRect(0,0,bw,bh);if(!this.blobs.length)return;B.globalCompositeOperation='lighter';
  for(const b of this.blobs){const q=b.age/b.life,r=b.r*(1-(1-b.shrink)*q)*k,a=b.str*(q<.12?q/.12:1)*(1-sm(.7,1,q));if(r<.5||a<=0)continue;const sp2=Math.hypot(b.vx,b.vy),e=Math.min(2.2,sp2/260);
   B.globalAlpha=Math.min(1,a);B.setTransform(1,0,0,1,(b.x-this.x0)*k,(b.y-this.y0)*k);if(e>.05)B.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);B.drawImage(sp,-r,-r*(1+e)*1.25,r*2,r*2*(1+e));}
  const src=B.getImageData(0,0,bw,bh).data,dst=this.img.data,bands=this.pal.bands,n=bands.length;
  // 띠 경계는 밀도 0.035 폭 안에서만 섞는다 → 칠한 듯 또렷하지만 계단 모양은 생기지 않는다
  const E=.035;for(let i=0;i<src.length;i+=4){const v=src[i+3]/255;if(v<bands[0][0]){dst[i+3]=0;continue;}let j=n-1;while(j>0&&v<bands[j][0])j--;const col=bands[j][1],f=Math.min(1,(v-bands[j][0])/E);
   const a1=bands[j][2]??1;if(j===0){dst[i]=col[0];dst[i+1]=col[1];dst[i+2]=col[2];dst[i+3]=f*a1*255;}else{const p=bands[j-1][1],a0=bands[j-1][2]??1;dst[i]=p[0]+(col[0]-p[0])*f;dst[i+1]=p[1]+(col[1]-p[1])*f;dst[i+2]=p[2]+(col[2]-p[2])*f;dst[i+3]=(a0+(a1-a0)*f)*255;}}
  this.oc.putImageData(this.img,0,0);c.save();c.globalCompositeOperation='source-over';c.globalAlpha=clamp(alpha);c.imageSmoothingEnabled=true;c.drawImage(this.out,this.x0,this.y0,this.w,this.h);c.restore();}
}

function vignette(c,a){if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);const W=c.canvas.width,H=c.canvas.height,g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(20,3,10,0)');g.addColorStop(1,`rgba(20,3,10,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();}
// 시간 진행: spawn(sys,t)에서 부르면 still()의 빠른 감기에서도 같은 장면이 나온다.
function ticker(){let last=0;return t=>{const dt=clamp(t-last,0,.05);last=t;return dt;};}

export function durinFX(H){const {flash,ring,rnd,burst}=H;const P=o=>new H.Particle(o);const F=DURIN_FIRE;
 // 불티: 사방으로 튀는 짧은 빛줄기 (참고 그림의 오렌지 불티)
 const embers=(sys,x,y,S,R,n=14,sp=520)=>burst(sys,x,y,{core:'#f6e0ff',main:'#d070e0',spark:'#ff5a9a',deep:'#7a1040'},R,{n,speed:sp*S,size:4*S,up:160*S});
 // 가로로 퍼지는 강한 빛 고리 (버섯 폭발 참고 그림)
 const flare=(c,u,S,a=1)=>{const k=out3(u/.22),f=(1-sm(.05,.5,u))*a;if(f<=0)return;H.brushStroke(c,[[-240*S*k,6*S],[240*S*k,6*S]],{w:26*S*f,alpha:f,cols:{core:'#fbeaff',main:'#d070e0',deep:'#6a1050'},tail:'soft',head:'soft',belly:.5,glow:2.4,core:.55});ring(c,0,10*S,30*S+220*S*k,10*S*f,'#d070e0',f,.22);};
 // 둥글게 터지는 불: 가운데 큰 덩어리들이 부풀고, 작은 덩어리가 사방으로 튀었다가 위로 타오른다
 const blast=(fire,x,y,S,R,{n=26,big=1}={})=>{for(let i=0;i<n;i++){const a=R()*TAU,v=(60+R()*260)*S*big;fire.add({x:x+Math.cos(a)*8*S,y:y+Math.sin(a)*6*S,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-60*S,r:(9+R()*14)*S*big,life:.4+R()*.45,str:.26+R()*.24,up:1.1+R()*.7,shrink:.03});}
  for(let i=0;i<4;i++)fire.add({x:x+(R()-.5)*20*S,y:y+(R()-.5)*14*S,vx:(R()-.5)*60*S,vy:-(40+R()*80)*S,r:(24+R()*12)*S*big,life:.5+R()*.3,str:.24,up:.85,shrink:.1});};
 // 땅불: 줄을 따라 덩어리가 계속 솟는다
 const groundLine=(fire,x,y,half,S,R,rate,dt)=>{let n=rate*dt;while(n>0){if(R()<n){const d=(R()*2-1);fire.add({x:x+d*half,y:y+(R()-.5)*6*S,vx:(R()-.5)*30*S,vy:-(80+R()*120)*S,r:(7+R()*9)*S*(1-Math.abs(d)*.4),life:.35+R()*.35,str:.55,up:1.2,shrink:.03,wob:.9});}n--;}};
 const glowAt=(c,x,y,r,a)=>{flash(c,x,y,r,F.glow,.55*a);flash(c,x,y,r*.45,F.hot,.5*a);};
 return {
  // 타다 남은 불티 · 용광로 · 공명하는 손: 작게 펑. 흑염의 날개(wing): 옆에서 불 벽이 쓸고 와서 터진다
  // 타다 남은 불티 · 용광로 · 공명하는 손: 작게 펑 (발 쪽에서). wide(흑염의 날개 첫 적): 옆에서 불 벽이 적 전체를 덮으며 쓸고 온다
  celBurst(cols,{big=false,wing=false}){const S0=big?1.4:1;let fire=null,boomed=false;const tk=ticker(),T=wing?.26:0;return {dur:1.5,spawn(sys,t,R,s){const S=s*S0;fire??=new ToonFire({x0:-(wing?320:200)*S,y0:-260*S,w:(wing?760:400)*S,h:330*S});const dt=tk(t);
    if(wing&&t<T+.05){const x=-300*S+720*S*out3(t/T);let n=110*dt*4;while(n-->0)fire.add({x:x+(R()-.5)*30*S,y:(40-R()*120)*S,vx:(300+R()*140)*S,vy:-(20+R()*60)*S,r:(11+R()*13)*S,life:.25+R()*.25,str:.55,up:1.1,shrink:.04});}
    if(!boomed&&t>=T){boomed=true;blast(fire,0,30*S,S,R,{n:big?30:20,big:big?1.15:.85});embers(sys,0,30*S,S,R,big?18:10);}
    if(boomed&&t<T+.55)groundLine(fire,0,56*S,(big?90:66)*S,S,R,big?70:50,dt);fire.step(dt);},
   draw(c,t,s){if(!fire)return;const u=t-T;if(u>=0){glowAt(c,0,20*s,(big?170:120)*s,1-sm(0,.5,u));if(u<.06)H.flash(c,0,20*s,70*s,'#ffe6ff',1-u/.06);}fire.draw(c);}};},
  // 용의 발톱(근): 불꽃 긁기 세 줄
  fireClaw(cols){let fire=null;const tk=ticker();return {dur:1.1,spawn(sys,t,R,s){fire??=new ToonFire({x0:-140*s,y0:-170*s,w:280*s,h:280*s});const dt=tk(t);
    for(let i=0;i<3;i++){const t0=i*.035,k0=clamp((t-dt-t0)/.08),k1=clamp((t-t0)/.08);if(k1<=k0)continue;const x0=-70*s+i*30*s,y0=-70*s,x1=x0+60*s,y1=70*s;for(let q=k0;q<k1;q+=.03){fire.add({x:x0+(x1-x0)*q,y:y0+(y1-y0)*q,vx:(R()-.5)*50*s,vy:-(30+R()*60)*s,r:(9+R()*7)*s,life:.3+R()*.35,str:.6,up:1.1,shrink:.04});}}
    if(t>=.1&&!this.b){this.b=1;blast(fire,0,0,s,R,{n:10,big:.6});embers(sys,0,0,s,R,10,420);}fire.step(dt);},
   draw(c,t,s){if(!fire)return;for(let i=0;i<3;i++){const t0=i*.035,k=out5((t-t0)/.08),f=1-sm(.12,.3,t);if(k<=0||f<=0)continue;const x0=-70*s+i*30*s,y0=-70*s;H.streak(c,x0,y0,x0+60*s*k,y0+140*s*k,4*s,{core:'#f6e0ff',main:'#c050c0',deep:'#5a0a30'},f);}
    glowAt(c,0,0,110*s,1-sm(.1,.5,t));fire.draw(c);}};},
  // 낙성의 불길: 아군 쪽(왼쪽 위)에서 불덩이가 꼬리를 끌며 내려와 적의 발 앞에 부딪혀 터진다. 이 이펙트는 발(feet) 기준
  fireComet(cols,{from}){const T=.34,sx=(from?.x??-420)*.7,sy=-420;let fire=null,boomed=false;const tk=ticker();return {dur:1.7,spawn(sys,t,R,s){fire??=new ToonFire({x0:Math.min(sx*s,-60*s)-80*s,y0:-460*s,w:Math.abs(sx*s)+360*s,h:540*s});const dt=tk(t);
    if(t<T){const k=in2(t/T)*.6+t/T*.4,x=sx*s*(1-k),y=sy*s*(1-k);let n=240*dt;while(n-->0)fire.add({x:x+(R()-.5)*12*s,y:y+(R()-.5)*12*s,vx:(sx<0?-1:1)*(120+R()*80)*s,vy:-(220+R()*120)*s,r:(8+R()*10)*s,life:.1+R()*.14,str:.42,up:.6,shrink:.02});fire.add({x,y,vx:0,vy:0,r:20*s,life:.05,str:.75,up:0,shrink:1});}
    if(!boomed&&t>=T){boomed=true;blast(fire,0,-6*s,s,R,{n:34,big:1.2});embers(sys,0,-6*s,s,R,20,640);}if(boomed&&t<T+.6)groundLine(fire,0,0,120*s,s,R,90,dt);fire.step(dt);},
   draw(c,t,s){if(!fire)return;if(t<T){const k=in2(t/T)*.6+t/T*.4;glowAt(c,sx*s*(1-k),sy*s*(1-k),70*s,1);}else{const u=t-T;glowAt(c,0,-20*s,200*s,1-sm(0,.55,u));if(u<.07)H.flash(c,0,-10*s,90*s,'#ffe6ff',1-u/.07);}fire.draw(c);if(t>=T)flare(c,t-T,s*.8);}};},
  // 잿빛 소나기: 날카로운 불 바늘이 여럿 떨어져(적마다 열 개, 넓게) 닿는 자리에서 톡톡 터진다
  fireRain(cols){const drops=Array.from({length:10},(_,i)=>({x:(hash(i,1)-.5)*240,t0:hash(i,2)*.28,y:44+(hash(i,3)-.5)*24,hit:false}));/* v0.41: 떨어지는 바늘은 곧게 세우고, 닿는 자리는 발 쪽으로 */let fire=null;const tk=ticker();return {dur:1.4,spawn(sys,t,R,s){fire??=new ToonFire({x0:-170*s,y0:-200*s,w:340*s,h:320*s});const dt=tk(t);
    for(const d of drops){const u=(t-d.t0)/.15;if(u>=1&&!d.hit){d.hit=true;blast(fire,d.x*s,d.y*s,s,R,{n:7,big:.5});}}fire.step(dt);},
   draw(c,t,s){glowAt(c,0,0,150*s,.5*bell(t/1));for(const d of drops){const u=(t-d.t0)/.15;if(u<0||u>=1)continue;const y=-320*s*(1-u)+d.y*s,x=d.x*s;
     brushStroke(c,[[x,y-90*s],[x,y]],{w:5*s,alpha:1,cols:{core:'#f6e0ff',main:'#c050c0',deep:'#5a0a30'},tail:'soft',head:'sharp',belly:.8,glow:2});}fire?.draw(c);}};},
  // 두린 필살기: 두린을 중심으로 어두워짐 → 날개가 펼쳐져 한 번 펄럭 → 위에서 곧게 떨어지는 불덩이 → 적의 발 앞에서 폭발 (발 기준)
  durinUlt(cols,{from}){const f=from||{x:-360,y:-60},FIRE=.7,HIT=1.02;let ball=null,boom=null,boomed=false;const tk=ticker();
   return {dur:2.3,spawn(sys,t,R,s){ball??=new ToonFire({x0:-120*s,y0:-560*s,w:240*s,h:600*s,rise:200});boom??=new ToonFire({x0:-280*s,y0:-330*s,w:560*s,h:400*s,rise:560});const dt=tk(t);
     if(t>=FIRE-.08&&t<HIT){const k=clamp((t-FIRE)/(HIT-FIRE)),y=-520*s*(1-in2(k)),grow=sm(FIRE-.08,FIRE,t);let n=260*dt;while(n-->0)ball.add({x:(R()-.5)*16*s,y:y+(R()-.5)*10*s,vx:(R()-.5)*50*s,vy:-(260+R()*160)*s,r:(8+R()*10)*s*grow,life:.1+R()*.16,str:.42,up:.6,shrink:.02});ball.add({x:0,y,vx:0,vy:0,r:22*s*grow,life:.04,str:.75,up:0,shrink:1});}
     ball.step(dt);if(!boomed&&t>=HIT){boomed=true;blast(boom,0,-8*s,s,R,{n:48,big:1.45});embers(sys,0,-8*s,s,R,30,760);}if(boomed&&t<HIT+.75)groundLine(boom,0,0,180*s,s,R,130,dt);boom.step(dt);},
    draw(c,t,s){if(!ball)return;
     // 두린 쪽을 중심으로 어두워진다 (가운데가 덜 어둡다)
     {const a=.62*sm(0,.2,t)*(1-sm(HIT+.15,HIT+.6,t));if(a>0){c.save();const m=c.getTransform();c.setTransform(1,0,0,1,0,0);const cx=m.e+f.x*m.a,cy=m.f+f.y*m.a,W=c.canvas.width,Hh=c.canvas.height,g=c.createRadialGradient(cx,cy,60*m.a,cx,cy,Math.max(W,Hh)*.7);g.addColorStop(0,`rgba(12,2,10,${a*.5})`);g.addColorStop(1,`rgba(12,2,10,${a})`);c.fillStyle=g;c.fillRect(0,0,W,Hh);c.restore();}}
     if(t>=FIRE-.08&&t<HIT){const k=clamp((t-FIRE)/(HIT-FIRE));glowAt(c,0,-520*s*(1-in2(k)),90*s,1);}ball.draw(c);
     if(t>=HIT){const u=t-HIT;glowAt(c,0,-30*s,260*s,1-sm(0,.7,u));if(u<.08){H.flash(c,0,-20*s,130*s,'#ffffff',1-u/.08);spikeStar(c,0,-20*s,200*s*(1-u/.08),{alpha:1,cols:{core:'#ffffff',main:'#e0a0ff',deep:'#9a2a7a'},rot:.2,seed:5,thick:.12,extra:4});}}
     boom.draw(c);if(t>=HIT)flare(c,t-HIT,s*1.1);}};},
  // 두린 날개 v0.41 (나모 님 참고 그림·영상 0:01): 반투명한 막(검정→와인→보라 그라데이션) + 어두운 뼈대와 손가락 + 가장자리 보랏빛 + 흰 점.
  // 접힘 → 펼침 → 한 번 아래로 펄럭 → 다시 펼침 → 사라짐. 두린을 따라 움직인다(실행 단계 follow).
  // v0.42 두린 날개 (나모 님 리터칭 기준): 어깨뼈 높이 등 뒤에서 돋아 위로 솟았다가 바깥으로 비스듬히 내려가는 각진 M자.
  // 위쪽 가장자리는 굵고 검은 팔뼈(손목 마디가 가장 높은 점), 손가락뼈는 손목에서 아래 물결 끝으로.
  // 빛은 아래 물결 가장자리에만, 흰 점 없음. 스프라이트에 이미 날개가 있어 몸 위에 그리되, 몸 쪽 막은 거의 투명하게.
  durinWing(cols,{big=false,hold=.25}={}){const OPEN=.24,DOWN=OPEN+.16,UP=DOWN+.18,END=UP+hold,FADE=END+.2;
   const K={fold:{w:[.12,-.34],t:[.2,-.52],f1:[.18,-.22],f2:[.13,-.06],f3:[.08,.08],b:[.04,.2]},
    open:{w:[.4,-.44],t:[1.32,.1],f1:[1.04,.4],f2:[.74,.48],f3:[.44,.44],b:[.07,.3]},
    down:{w:[.44,-.26],t:[1.18,.46],f1:[.88,.64],f2:[.6,.62],f3:[.34,.5],b:[.07,.32]}};
   const mix=(a,b,k)=>Object.fromEntries(Object.keys(a).map(n=>[n,[a[n][0]+(b[n][0]-a[n][0])*k,a[n][1]+(b[n][1]-a[n][1])*k]]));
   const shape=t=>t<OPEN?mix(K.fold,K.open,out3(t/OPEN)):t<DOWN?mix(K.open,K.down,sm(OPEN,DOWN,t)):t<UP?mix(K.down,K.open,sm(DOWN,UP,t)):K.open;
   const rim={core:'#e6b8ff',main:'#a040e0',deep:'#3a0c58'};
   return {dur:FADE+.05,spawn(sys,t,R,s){if(t>OPEN*.6&&t<END&&R()<.25){const side=R()<.5?-1:1,L=(big?104:80)*s,sh=shape(t),q=R();sys.add(P({x:side*((sh.f1[0]*(1-q)+sh.f3[0]*q)*L+4*s),y:-34*s+(sh.f1[1]*(1-q)+sh.f3[1]*q)*L,vx:(R()-.5)*20*s,vy:(10+R()*30)*s,drag:1.5,life:.6+R()*.4,size:(1.4+R()*1.8)*s,color:R()<.5?'#b060f0':'#7a2ab0',kind:'glow'}));}},
    draw(c,t,s){if(t>FADE)return;const a=sm(0,.06,t)*(1-sm(END,FADE,t)),L=(big?104:80)*s,sh=shape(t);
     for(const side of [-1,1]){const S=([x,y])=>[side*(x*L+4*s),-34*s+y*L],root=S([0,0]),w=S(sh.w),tp=S(sh.t),f1=S(sh.f1),f2=S(sh.f2),f3=S(sh.f3),base=S(sh.b);
      // 팔뼈 곡선: 뿌리→손목은 위로 불룩, 손목→끝은 거의 곧게
      const c1=[root[0]+side*.04*L,w[1]-.06*L],c2=[(w[0]+tp[0])/2+side*.04*L,(w[1]+tp[1])/2-.1*L];
      // 물결: 손가락 끝 사이가 손목 쪽으로 깊게 파인다
      const cave=(p,q,k=.3)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;return [mx+(w[0]-mx)*k,my+(w[1]-my)*k];};
      const trail=()=>{c.moveTo(...tp);c.quadraticCurveTo(...cave(tp,f1),...f1);c.quadraticCurveTo(...cave(f1,f2),...f2);c.quadraticCurveTo(...cave(f2,f3),...f3);c.quadraticCurveTo(...cave(f3,base,.2),...base);};
      const path=()=>{c.beginPath();c.moveTo(...root);c.quadraticCurveTo(...c1,...w);c.quadraticCurveTo(...c2,...tp);trail();c.closePath();};
      c.save();
      // 막: 뿌리(몸) 쪽은 거의 투명, 바깥으로 갈수록 짙은 와인-보라
      const g=c.createRadialGradient(root[0],root[1],0,root[0],root[1],L*1.25);g.addColorStop(0,'rgba(40,6,36,0)');g.addColorStop(.2,'rgba(46,8,42,.08)');g.addColorStop(.45,'rgba(58,12,62,.5)');g.addColorStop(1,'rgba(84,24,116,.74)');
      c.globalAlpha=a;c.fillStyle=g;path();c.fill();
      // 아래 물결 가장자리만 빛: 넓고 옅게 + 가늘고 밝게. 몸 쪽 끝으로 갈수록 옅어짐
      const lg=c.createLinearGradient(base[0],base[1],tp[0],tp[1]);lg.addColorStop(0,'rgba(170,80,240,0)');lg.addColorStop(.35,'rgba(170,80,240,1)');lg.addColorStop(1,'rgba(170,80,240,1)');
      const lg2=c.createLinearGradient(base[0],base[1],tp[0],tp[1]);lg2.addColorStop(0,'rgba(214,150,255,0)');lg2.addColorStop(.35,'rgba(214,150,255,1)');lg2.addColorStop(1,'rgba(214,150,255,1)');
      c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
      c.globalAlpha=.2*a;c.lineWidth=9*s;c.strokeStyle=lg;c.beginPath();trail();c.stroke();
      c.globalAlpha=.38*a;c.lineWidth=3.4*s;c.beginPath();trail();c.stroke();
      c.globalAlpha=.6*a;c.lineWidth=1.3*s;c.strokeStyle=lg2;c.beginPath();trail();c.stroke();
      c.restore();
      // 손가락뼈: 손목에서 물결 끝으로, 가늘고 검게
      for(const p of [f1,f2,f3])inkStroke(c,[w,[(w[0]+p[0])/2,(w[1]+p[1])/2+.02*L],p],{w:2.6*s,alpha:a*.9,color:'#0c0310',head:'sharp',tail:'soft',belly:.2});
      // 팔뼈(위쪽 가장자리): 굵고 검게, 빛 없이 어두운 보라 윗선만 살짝
      const arm=[...quadPoints(root[0],root[1],c1[0],c1[1],w[0],w[1],8),...quadPoints(w[0],w[1],c2[0],c2[1],tp[0],tp[1],12).slice(1)];
      inkStroke(c,arm,{w:9*s*(big?1.15:1),alpha:a,color:'#0a020c',head:'sharp',tail:'soft',belly:.35});
      brushStroke(c,arm.map(([x,y])=>[x,y-1.6*s]),{w:1.8*s,alpha:a*.45,cols:rim,tail:'soft',head:'sharp',belly:.3,glow:0,core:0});
      // 손목 마디의 갈고리
      inkStroke(c,[w,[w[0]+side*.02*L,w[1]-.09*L],[w[0]-side*.03*L,w[1]-.13*L]],{w:4*s,alpha:a,color:'#0a020c',head:'sharp',tail:'soft',belly:.3});}}};},
 };}
