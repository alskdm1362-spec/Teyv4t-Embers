// ===== 묶음 2 · 3: 두린 · 야호다 · 시틀라리 · 콜레이 (카드 효과 반영) =====
COLORS.jah={core:'#fff3fb',main:'#ff7ab8',deep:'#c7266f',spark:'#8ff4ff'};
COLORS.obs={core:'#fbf4ff',main:'#c79bf2',deep:'#3a1f78',spark:'#ffe6a6'};
COLORS.dendro={core:'#f6ffe0',main:'#a6d95a',deep:'#2f6e1a',spark:'#f0ffb0'};
const TEAL='#3fe3d4',INKF='#2a0a14',GOLDN='#ffe6a6',OBSD='#1c0f3a',ASH=['#4f4a56','#8d8894'];
const arcP=(G,a0,a1,n=40,k=1)=>{const p=[];for(let i=0;i<=n;i++)p.push(ellPt(G,a0+(a1-a0)*i/n,k));return p;};
// 균열(디버프) 표식: 어두운 금 + 흰 테, 생길 때 사각별
function crackMark(c,x,y,s,v,{n=1,life=.9,seed=1}={}){if(v<0||v>life)return;const a=v<.05?v/.05:1-in2(clamp((v-life*.6)/(life*.4)));
 for(let j=0;j<n;j++){const ox=x+(j-(n-1)/2)*18*s,ang=-1.2+hash(j,seed)*.7;c.save();c.translate(ox,y);c.rotate(ang);
  const P=[[-16,0],[-8,-4],[-2,3],[5,-3],[11,2],[17,-1]].map(([px,py],i)=>[px*s,(py+(hash(i,seed+j)-.5)*3)*s]);
  c.lineJoin='miter';c.strokeStyle=`rgba(10,6,14,${.9*a})`;c.lineWidth=3.4*s;c.beginPath();P.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.stroke();
  c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,255,255,${a*(v<.12?1:.55)})`;c.lineWidth=1*s;c.beginPath();P.forEach(([px,py],i)=>i?c.lineTo(px,py-1.7*s):c.moveTo(px,py-1.7*s));c.stroke();c.restore();
  if(v<.1)sparkle4(c,ox,y,11*s*(1-v/.1),1-v/.1);}}
function leaf(c,x,y,rot,sz,col,a){if(a<=0||sz<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(-sz,0);c.quadraticCurveTo(0,-sz*.6,sz,0);c.quadraticCurveTo(0,sz*.6,-sz,0);c.fill();c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=Math.max(.5,sz*.09);c.beginPath();c.moveTo(-sz,0);c.lineTo(sz,0);c.stroke();c.restore();}
function leafPop(c,x,y,s,cols,v,{n=6,k=1,dir=null}={}){if(v<0)return;for(let i=0;i<n;i++){const an=dir==null?hash(i,61)*TAU:dir+(hash(i,61)-.5)*1.6,d=(1-Math.exp(-5*v))/5*(110+90*hash(i,62))*k*s,a=1-clamp((v-.15)/.3);leaf(c,x+Math.cos(an)*d,y+Math.sin(an)*d+50*s*v*v,an+v*8*(hash(i,63)-.5),(4+3*hash(i,64))*k*s,i%2?cols.main:cols.deep,a);}}
// ===== 불 (레퍼런스 8~10차): 불꽃 하나 = 등뼈 하나 + 위로 올라가는 부피 하나 (flame2). 끝에서 나오는 회색 연기 없음 =====
// 겹쳐 그리지 않음: 외곽선 1개를 세 톤으로 세 번 채우고, 구멍은 자르기(clip) 한 번. 별도 캔버스 · 번짐(shadowBlur) 없음
// 두린 흑염 팔레트(두린만 예외): 겉 = 선홍, 속 = 검붉음, 심 = 검정
const DF={out:'#ff3a26',mid:'#b3141f',core:'#16030a'};
COLORS.fire={core:'#ffd6c8',main:'#ff3a26',deep:'#8a0f1c',spark:'#ff8a70'};
const DCOL={main:'#ff5a40',deep:'#c4162a',core:'#ffd6c8'};
const upAng=th=>th+Math.PI/2; // 화면 방향각 → fire의 ang
// 불티: 진행 방향으로 길쭉한 선홍 · 분홍 점선이 떠오름
function cinders(c,x,y,s,v,{n=10,k=1,up=true,seed=70}={}){if(v<0)return;for(let i=0;i<n;i++){const an=up?-Math.PI/2+(hash(i,seed)-.5)*2.2:hash(i,seed)*TAU,sp=(110+170*hash(i,seed+1))*k*s,d=(1-Math.exp(-4*v))/4,px=x+Math.cos(an)*sp*d+Math.sin(v*7+i)*4*s,py=y+Math.sin(an)*sp*d-46*s*v,a=1-clamp((v-.2-.15*hash(i,seed+2))/.3);if(a<=0)continue;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=i%3?'#ff5a40':'#ffd6c8';c.translate(px,py);c.rotate(Math.atan2(Math.sin(an)*sp*Math.exp(-4*v)-46*s,Math.cos(an)*sp*Math.exp(-4*v)));c.beginPath();c.ellipse(0,0,(3+3*hash(i,seed+3))*k*s*a,1.1*s,0,0,TAU);c.fill();c.restore();}}
// 잿빛 연기 덩이 (불 뒤 · 꼬리 끝)
function ashPuff(c,x,y,s,v,k=1){if(v<0)return;const a=.55*Math.sin(Math.PI*clamp(v/.6));if(a<=0)return;for(let i=0;i<3;i++){const px=x+(i-1)*10*k*s,py=y-(8+34*v)*k*s-i%2*6*s,r=(8+11*v)*k*s;c.save();c.globalAlpha=a;c.fillStyle=ASH[0];c.beginPath();c.arc(px+r*.1,py+r*.15,r,0,TAU);c.fill();c.fillStyle=ASH[1];c.beginPath();c.arc(px-r*.08,py-r*.1,r*.78,0,TAU);c.fill();c.restore();}}
// 바닥 불 소용돌이: 불 가닥 몇 줄이 타원을 따라 돎 + (큰 타격만) 바깥에 먹 붓자국
function fireSwirl(c,x,y,R,s,a,rot,{seed=1,sq=.24,w=7,ink=true,n=3}={}){if(a<=0||R<=0)return;const G={cx:x,cy:y,rx:R,ry:R*sq,tilt:0};
 if(ink)for(let i=0;i<2;i++){const a0=i*Math.PI+rot*.6+hash(i,seed+20)*1.2,Gi={...G,rx:R*(1.2+.2*hash(i,seed+21)),ry:R*sq*(1.2+.2*hash(i,seed+21))};calli(c,arcP(Gi,a0,a0+.9+.6*hash(i,seed+22),18),{w:w*1.5*s,alpha:.85*a,ink:true,inkCol:'#070205',peak:.35,split:.5,bristles:3,seed:seed+i});}
 for(let i=0;i<n;i++){const a0=i/n*TAU+rot+hash(i,seed)*.8,k=.82+.3*hash(i,seed+1),Gi={...G,rx:R*k,ry:R*sq*k};calli(c,arcP(Gi,a0,a0+.9+.7*hash(i,seed+2),18),{w:w*s*(.7+.6*hash(i,seed+3)),alpha:a,cols:DCOL,peak:.3,split:.45,bristles:2,seed:seed+i+7,core:.45,glow:1.6,solid:true});}}
// 검은 불의 심: 검은 구 + 선홍 혀 다섯이 테를 따라 돎 (색 레퍼런스)
function voidOrb(c,x,y,R,t,a,seed=1){if(a<=0||R<=1)return;flash(c,x,y,R*2.4,'#ff2a1c',.45*a);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(let i=0;i<5;i++){const th=i/5*TAU+t*2.6+hash(i,seed);fire(c,x+Math.cos(th)*R*.78,y+Math.sin(th)*R*.78,t+i*.37,{W:R*.4,H:R*(1+.4*hash(i,seed+2)),ang:th+.75,n:1,seed:seed+i,rate:2,a,glow:0,holes:false,pal:{out:DF.out,mid:DF.mid,core:DF.mid}});}
 c.save();c.globalAlpha=a;c.fillStyle='#070205';c.beginPath();c.arc(x,y,R*.97,0,TAU);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ff3a26',.9);c.lineWidth=Math.max(1,R*.06);c.beginPath();c.arc(x,y,R*.97,t*3,t*3+4.2);c.stroke();
 for(let i=0;i<4;i++){c.fillStyle=rgba('#ff5a40',.5+.5*Math.sin(t*9+i*2));c.beginPath();c.arc(x+(hash(i,seed+7)-.5)*R*1.1,y+(hash(i,seed+8)-.5)*R*1.1,R*.045,0,TAU);c.fill();}c.restore();}
// 불 폭발: 연기(뒤) → 불꽃 하나가 확 솟았다 줄어듦 → 불티. 땅이면 소용돌이, 크면 검은 심
function dBurst(c,x,y,s,v,k=1,ground=true,seed=1,flat=1){if(v<0||v>.9)return;if(v<.06)flash(c,x,y,60*k*s,'#ff3a26',1-v/.06);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(ground&&v<.45)fireSwirl(c,x,GY(s),(22+95*k*out3(v/.45))*s,s,1-in2(v/.45),v*5,{seed:seed+3,w:4+3*k,ink:k>.7});
 toonFire(c,x,y+(ground?6:12)*s,v,{W:(15+16*k)*s*(flat<1?1.12:1),H:(48+62*k)*s*flat,seed,pal:TF_DURIN,once:.36+.14*k,glow:.45});
 cinders(c,x,y-8*s,s,v,{n:Math.round(8*k),k,seed:seed+70});
 if(k>1.2&&v<.26)voidOrb(c,x,y-12*k*s,17*k*s*out3(v/.05)*(1-in2((v-.1)/.16)),v,1,seed);}
// 생성된 「타다 남은 불티」 카드: 작은 불꽃 한 점이 왼쪽 위(덱 · 손패 쪽)로 떠감
function emberCard(c,s,v,from=[0,-20]){if(v<0||v>.6)return;const A=[from[0]*s,from[1]*s],pos=u=>qb(A,[-60*s,-130*s],[-205*s,-150*s],out3(clamp(u/.6))),p=pos(v),q=pos(v-.03);
 fire(c,p[0],p[1],v*2,{W:5*s,H:(10+16*Math.min(1,Math.hypot(p[0]-q[0],p[1]-q[1])/(8*s)))*s,ang:upAng(Math.atan2(q[1]-p[1],q[0]-p[0]))-.3,n:1,seed:44,holes:false,glow:.7});c.globalAlpha=1;sparkle4(c,p[0],p[1],6*s,1,'#ffd6c8');}

// ===== 불꽃 2 (레퍼런스 10차: 프레임 그림 분석) — 등뼈 하나 + 위로 올라가는 부피 하나 =====
// 한 주기: 밑동에서 부풀어 오름 → 부피가 등뼈를 타고 위로 → 꼭대기에서 갈고리로 말리며 끊김 → 조각은 초승달로 줄다 연기로 바뀜 → 아래는 가는 띠만 남았다가 다시 부풂
// 그림은 2장씩 붙잡음(step=초당 그림 수). 외곽선 1개 + 안쪽 2겹 + 구멍 1개.
const PAL_FIRE={top:'#ff6a12',base:'#ffd21f',mid:'#ffe86a',core:'#fff7c4',glow:'#ff5a10',hole:null,smoke:['#3b3438','#544c50']};
const PAL_DURIN={top:'#d81f25',base:'#ff4a30',mid:'#8f1020',core:'#16030a',glow:'#ff2a1c',hole:null,smoke:['#2c2630','#474050']};
const _sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
function flame2Path(c,W,H,ph,sd,k,u0,u1,N){ // k=굵기 배율, u0..u1=등뼈 구간
 const L=[],R=[],dir=sd%2?1:-1,bc=ph*1.35-.12; // 부피 중심이 밑동 아래 → 꼭대기 위로
 for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,sx=dir*W*(.55*Math.sin(Math.PI*2*(u*.85-ph))*u+.9*Math.pow(Math.max(0,u-.78)/.22,2)*Math.cos(Math.PI*2*ph)),sy=-H*u,
   du=.01,sx2=dir*W*(.55*Math.sin(Math.PI*2*((u+du)*.85-ph))*(u+du)+.9*Math.pow(Math.max(0,u+du-.78)/.22,2)*Math.cos(Math.PI*2*ph)),tx=sx2-sx,ty=-H*du,tl=Math.hypot(tx,ty)||1,nx=-ty/tl,ny=tx/tl,
   bulge=Math.exp(-Math.pow((u-bc)/.24,2)),nb=Math.exp(-Math.pow((u-(bc-1.35))/.24,2)),taper=Math.sqrt(_sm(0,.1,u))*Math.pow(1-u,.55)*(u1<1?Math.pow(1-i/N,.7):1),w=W*k*taper*(.26+.9*Math.max(bulge,nb));
  L.push([sx+nx*w,sy+ny*w]);R.push([sx-nx*w,sy-ny*w]);}
 const P=L.concat(R.reverse());c.moveTo((P[0][0]+P[P.length-1][0])/2,(P[0][1]+P[P.length-1][1])/2+W*.05*k);
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(i===N){c.lineTo(a[0],a[1]);continue;}c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}c.closePath();return bc;}
function flame2(c,x,y,t,{W=30,H=110,ang=0,seed=1,pal=PAL_FIRE,step=12,rate=1.5,a=1,glow=.5,once=null}={}){if(a<=0||W<1||H<2)return;
 // once=수명(초): 되풀이하지 않고 한 번만 — 부풂 → 부피가 위로 → 끊김 → 가는 띠로 꺼짐 (폭발 · 착탄용)
 const one=once!=null,tq=Math.floor(t*step)/step,ph=one?Math.min(.999,Math.max(0,tq/once)):((tq*rate+seed*.37)%1+1)%1,kk=one?1-_sm(.42,.8,ph):1;if(kk<=.02)return;if(one){H*=1-.5*_sm(.45,1,ph);W*=.55+.45*kk;}const dir=seed%2?1:-1;c.save();c.translate(x,y);c.rotate(ang);
 if(glow){c.globalCompositeOperation='lighter';c.globalAlpha=glow*a;const g=c.createRadialGradient(0,-H*.35,0,0,-H*.35,H*.75);g.addColorStop(0,pal.glow);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-H,-H*1.2,H*2,H*1.6);}
 c.globalCompositeOperation='source-over';c.globalAlpha=a;
 // 끊겨 나간 조각: 초승달로 줄다가 연기 덩이로 바뀜
 const sp=(ph+.42)%1; // 조각의 나이(부피가 꼭대기를 지난 뒤)
 if(sp<.62&&!(one&&ph<.58)){const q=sp/.62,sx=dir*W*(.9-.5*q),sy=-H*(1.02+.34*q);
  if(q<.75){const r=W*.48*(1-q/.75);c.fillStyle=pal.top;c.beginPath();c.moveTo(sx-dir*r*1.1,sy+r*.5);c.quadraticCurveTo(sx-dir*r*.2,sy-r*1.3,sx+dir*r*1.2,sy-r*.5);c.quadraticCurveTo(sx+dir*r*.5,sy-r*.1,sx+dir*r*.7,sy+r*1.3);c.quadraticCurveTo(sx+dir*r*.1,sy-r*.3,sx-dir*r*1.1,sy+r*.5);c.fill();}}
 // 구멍: 부푼 곳 안에서 태어나 위쪽 옆으로 밀려나 가장자리를 뚫음(갈고리가 됨)
 const bc=ph*1.35-.12,hq=_sm(.2,.95,bc);if(hq>0&&hq<1){const u=Math.min(.92,bc+.06),hx=dir*W*(.55*Math.sin(Math.PI*2*(u*.85-ph))*u)-dir*W*(.1+.5*hq),hy=-H*u,r=W*.5*Math.sin(Math.PI*Math.min(1,hq*1.15));
  if(r>1){c.beginPath();c.rect(-H*2,-H*2.4,H*4,H*3.2);c.moveTo(hx+r,hy);c.ellipse(hx,hy,r*.8,r*1.35,dir*.5,0,Math.PI*2);c.clip('evenodd');}}
 const g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,pal.base);g.addColorStop(.75,pal.top);c.fillStyle=g;c.beginPath();flame2Path(c,W,H,ph,seed,kk,0,1,22);c.fill();
 c.fillStyle=pal.mid;c.beginPath();flame2Path(c,W,H,ph,seed,.58*kk,.02,.66,14);c.fill();
 c.fillStyle=pal.core;c.beginPath();flame2Path(c,W,H,ph,seed,.3*kk,.03,.36,10);c.fill();
 c.restore();}
// ===== 불꽃 3 (blaze): 한 덩어리 — 몸통 하나에서 혀 여럿이 **서로 다른 방향**으로 갈라져 나옴 =====
// 따로 그린 불을 겹치지 않음: 몸통과 혀를 한 경로에 담아 겹(겉 → 속 → 심)마다 한 번에 채움 → 이음매 없는 한 실루엣
// 혀마다 박자가 어긋남: 뿌리에서 부피가 흘러나와 늘어남 → 끝이 말림 → 끊겨 초승달로 → 짧게 되돌아옴
function _rib(c,x,y,ang,L,W,{curl=0,s2=0,b=-1,N=11,blunt=0}={}){let px=x,py=y,tipH=ang;const Lp=[],Rp=[];
 for(let i=0;i<=N;i++){const u=i/N,h=ang+curl*u*u+s2*Math.sin(Math.PI*2*u);tipH=h;if(i){px+=L/N*Math.sin(h);py-=L/N*Math.cos(h);}
  const w=W*Math.sqrt(_sm(0,.14,u)+blunt*(1-_sm(0,.14,u)))*Math.pow(1-u,.62)*(b<0?1:.42+.8*Math.exp(-Math.pow((u-b)/.32,2))),nx=Math.cos(h),ny=Math.sin(h);Lp.push([px-nx*w,py-ny*w]);Rp.push([px+nx*w,py+ny*w]);}
 if(c){const P=Lp.concat(Rp.reverse()),M=P.length;c.moveTo((P[0][0]+P[M-1][0])/2,(P[0][1]+P[M-1][1])/2);for(let i=0;i<M;i++){const a=P[i],q=P[(i+1)%M];if(i===N){c.lineTo(a[0],a[1]);continue;}c.quadraticCurveTo(a[0],a[1],(a[0]+q[0])/2,(a[1]+q[1])/2);}c.closePath();}
 return [px,py,tipH];}
function blaze(c,x,y,t,{W=26,H=100,ang=0,n=4,seed=1,pal=PAL_FIRE,step=12,rate=1.3,a=1,glow=.45,once=null,long=false,spread=1}={}){if(a<=0||W<1||H<3)return;
 const one=once!=null,tq=Math.floor(t*step)/step,life=one?Math.min(1,Math.max(0,tq/once)):0,kk=one?1-_sm(.55,1,life):1;if(one&&(tq<0||kk<=.03))return;
 const grow=one?out3(Math.min(1,life/.14)):1,Wb=W*grow*(.5+.5*kk),Lb=(long?H:H*.5)*grow*(.55+.45*kk),sway=.16*Math.sin(Math.PI*2*(tq*rate*.5+seed*.13));
 // 혀의 상태
 const T=[];for(let i=0;i<n;i++){const f=n===1?0:(i+.5)/n-.5,h1=hash(i,seed),h2=hash(i,seed+1),h3=hash(i,seed+2),sgn=f===0?(h1<.5?-1:1):Math.sign(f),
   p=one?Math.min(.999,life*(.8+.5*h1)+.12*h2):((tq*rate*(.8+.45*h1)+h2)%1+1)%1,q=p>.7?(p-.7)/.3:0,g=p<=.7?Math.pow(p/.7,.75):.5-.3*q,
   ur=long?.12+.66*((i+.3+.4*h3)/n):.22+.3*h3,off=long?sgn*(i%2?1:-1):f*2,
   a0=long?(i%2?1:-1)*(.55+.4*h3)*spread:f*2*.95*spread+(h3-.5)*.3,Lt=(long?W*(2.6+1.6*h1):H*(.5+.42*(1-Math.abs(f)*2)+.14*h1))*grow*(.4+.6*kk),
   curl=long?-(i%2?1:-1)*(.2+.5*h2):-Math.sign(a0||sgn)*(.7+.7*h2)*(Math.abs(f)*2)+(h2-.5)*.9,s2=.3*Math.sin(Math.PI*2*(p+h3))*(h1<.5?-1:1);
  T.push({f,p,q,g,ur,off:long?(i%2?1:-1):f*2,a0,Lt,curl,s2,Wt:Wb*(long?.5+.25*h1:.42+.24*h1),b:Math.min(1.1,p/.7*1.1)});}
 c.save();c.translate(x,y);c.rotate(ang);
 if(glow){c.globalCompositeOperation='lighter';c.globalAlpha=glow*a*kk;const R=Math.max(H*.8,W*2.5),g=c.createRadialGradient(0,-Lb*.5,0,0,-Lb*.5,R);g.addColorStop(0,pal.glow);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-R,-Lb*.5-R,R*2,R*2);}
 c.globalCompositeOperation='source-over';c.globalAlpha=a;
 // 몸통 등뼈 위의 뿌리 자리
 const root=(ur,off)=>{const [bx,by,bh]=_rib(null,0,0,sway*.3,Lb*ur,Wb,{curl:sway*ur*ur,N:6}),w=Wb*Math.pow(1-ur,.62)*.55;return [bx+Math.cos(bh)*off*w,by+Math.sin(bh)*off*w,bh];};
 const layer=(kb,lb,kt,lt,pick)=>{c.beginPath();_rib(c,0,Wb*.08*kb,sway*.3,Lb*lb,Wb*kb,{curl:sway,blunt:.5,N:12});T.forEach(g=>{if(pick&&!pick(g))return;const r=root(g.ur*lb,g.off*kb);_rib(c,r[0],r[1],r[2]+g.a0,g.Lt*g.g*lt,g.Wt*kt,{curl:g.curl,s2:g.s2,b:g.b});});};
 // 구멍 하나(몸통 안, 혀 뿌리 쪽으로 밀려 올라감)
 if(!long){const hp=((tq*rate*.6+seed*.21)%1+1)%1,hr=Wb*.2*Math.sin(Math.PI*hp)*kk;if(hr>1.2){const r=root(.25+.4*hp,(hash(3,seed)<.5?-1:1)*.5);c.beginPath();c.rect(-H*3,-H*3,H*6,H*4);c.moveTo(r[0]+hr,r[1]);c.ellipse(r[0],r[1],hr*.75,hr*1.3,sway,0,Math.PI*2);c.clip('evenodd');}}
 const gr=c.createLinearGradient(0,0,0,-(long?H:H*.9));gr.addColorStop(0,pal.base);gr.addColorStop(.8,pal.top);c.fillStyle=gr;layer(1,1,1,1);
 // 끊긴 조각(같은 경로에 담아 한 번에 채움)
 T.forEach(g=>{if(g.q<=0||g.q>=.85)return;const r=root(g.ur,g.off),tip=_rib(null,r[0],r[1],r[2]+g.a0,g.Lt,g.Wt,{curl:g.curl,s2:g.s2,N:6}),d=g.Lt*.3*g.q,sx=tip[0]+Math.sin(tip[2])*d,sy=tip[1]-Math.cos(tip[2])*d-H*.06*g.q,rr=g.Wt*.55*(1-g.q/.85);if(rr<.8)return;
  c.save();c.translate(sx,sy);c.rotate(tip[2]);c.moveTo(-rr,rr*.9);c.quadraticCurveTo(-rr*.9,-rr*.8,rr*.3,-rr*1.5);c.quadraticCurveTo(0,-rr*.2,rr*.9,rr*.6);c.quadraticCurveTo(0,rr*.2,-rr,rr*.9);c.restore();});
 c.fill();
 c.fillStyle=pal.mid;layer(.62,.8,.5,.6);c.fill();
 c.fillStyle=pal.core;layer(.32,.55,.26,.34,g=>Math.abs(g.f)<.26);c.fill();
 c.restore();}
// 두린 불꽃: 전부 toonFire(구멍이 파먹는 덩어리). 길쭉하면(H/W>4.5) 캡슐형
function fire(c,x,y,t,{W=20,H=60,ang=0,n=3,seed=1,rate=2.4,a=1,glow=.4,bend=0,fade=0,blend='source-over',longF=null,holes=1}={}){if(a<=0||W<=.5||H<=2)return;const long=longF!=null?longF:H/W>4.5;
 toonFire(c,x,y,t,{W:W*(long?1.3:1.15),H,ang,seed:Math.abs(Math.round(seed)),rate:rate*.45,a,glow,pal:TF_DURIN,long,bend,fade,blend,holes});}// ===== 불꽃 4 (toonFire, 레퍼런스 11차: 나모 님 리터칭) =====
// 불은 삼각형이 아니라 「둥근 부피 하나」. 모양은 그 부피를 **구멍이 파먹어서** 생긴다.
// 1) 둥근 덩어리(알 · 캡슐)를 칠함 → 2) 위로 흘러가며 커지는 구멍들이 파먹음(가장자리를 뚫으면 혀 · 조각이 남음)
// 3) 안쪽 노랑 · 흰빛은 밑동에 앉은 별도의 불꽃 모양(위로 혀가 갈라짐) — 남은 부피 안에만 칠해짐(source-atop)
const TF_FIRE={out0:'#ffb833',out1:'#ff6f1c',in1:'#ffd04d',in2:'#fff0bd',glow:'#ff6a10'};
const TF_DURIN={out0:'#ff5a3a',out1:'#c4162a',in1:'#ff7a5a',in2:'#16030a',glow:'#ff2a1c'};
const _fr=x=>x-Math.floor(x),_s3=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},_h=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
let _tfo=null;
// 눈물방울(둥근 쪽 = flow 쪽, 뾰족한 쪽 = 밑동 쪽). up=true면 반대로(혀: 둥근 밑동, 뾰족한 끝)
function _drop(o,x,y,r,len,lean,up){const d=up?-1:1;o.moveTo(x+r,y);o.arc(x,y,r,0,Math.PI,!up);o.quadraticCurveTo(x-r*.9+lean*.4,y+d*len*.55,x+lean,y+d*len);o.quadraticCurveTo(x+r*.9+lean*.4,y+d*len*.55,x+r,y);o.closePath();}
function toonFire(c,x,y,t,{W=26,H=100,ang=0,seed=1,pal=TF_FIRE,step=12,rate=1,a=1,glow=.45,once=null,long=false,holes=1,bend=0,fade=0,blend='source-over'}={}){if(a<=0||W<1||H<3)return;
 const tq=Math.floor(t*step)/step,one=once!=null,life=one?tq/once:0;if(one&&(life<0||life>=1))return;
 const grow=one?1-Math.pow(1-Math.min(1,life/.16),3):1,eat=one?1+2.6*_s3(.28,1,life):1,Wg=W*grow,Hg=H*(one?.55+.45*grow:1);
 const m=c.getTransform(),k0=Math.hypot(m.a,m.b),bx=W*1.9+Math.abs(bend)*H*.8,top=H*1.5,bot=W*1.1,k=Math.min(k0,700/(bx*2),700/(top+bot)),pw=Math.ceil(bx*2*k),ph=Math.ceil((top+bot)*k);
 if(!_tfo)_tfo=document.createElement('canvas');if(_tfo.width<pw||_tfo.height<ph){_tfo.width=Math.max(_tfo.width,pw);_tfo.height=Math.max(_tfo.height,ph);}
 const o=_tfo.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.clearRect(0,0,_tfo.width,_tfo.height);o.setTransform(k,0,0,k,bx*k,top*k);
 const ph0=tq*rate,sway=Math.sin(Math.PI*2*(ph0*.45+seed*.17))*.5,bd=u=>bend*Hg*u*u;
 // 1) 부피: 등뼈 위 원 여럿의 합집합(둥근 알 / 길면 캡슐) + 위로 떨어져 나가는 덩이
 o.beginPath();const N=12;for(let i=0;i<=N;i++){const u=i/N,w=long?Wg*(1-.62*u):Wg*Math.sqrt(Math.max(0,1-Math.pow((u-.3)/.7,2)))*(.96+.08*Math.sin(Math.PI*2*(ph0*1.3+u*1.7+seed))),
   cx=bd(u)+sway*Wg*.55*u*u+Wg*.06*Math.sin(Math.PI*2*(ph0*.9+u+seed*.3)),cy=-Hg*.78*u-(long?0:Wg*.05);if(w>.5){o.moveTo(cx+w,cy);o.arc(cx,cy,w,0,Math.PI*2);}}
 for(let i=0;i<(long?0:2);i++){const p=_fr(ph0*(.7+.3*_h(i,seed))+_h(i,seed+1)),u=.78+.32*p,r=Wg*(long?.3:.42)*(1-.5*p),cx=(_h(i,seed+2)-.5)*Wg*1.1+sway*Wg*.6;if(r>.5){o.moveTo(cx+r,-Hg*u);o.arc(cx,-Hg*u,r,0,Math.PI*2);}}
 const g=o.createLinearGradient(0,0,0,-Hg);g.addColorStop(0,pal.out0);g.addColorStop(.55,pal.out1);o.fillStyle=g;o.fill();
 // 2) 구멍: 밑동 근처에서 작게 태어나 위로 흘러가며 커짐, 둥근 쪽이 위 · 뾰족한 쪽이 아래. 가장자리를 뚫으면 혀가 남음
 o.globalCompositeOperation='destination-out';if(!long)o.fillRect(-bx,Wg*.42,bx*2,bot);o.beginPath();const NH=Math.round((long?9:9)*holes);
 for(let i=0;i<NH;i++){const h1=_h(i,seed+5),h2=_h(i,seed+6),h3=_h(i,seed+7),p=_fr(ph0*(.55+.35*h1)+h2),u=(long?.2:.3)+1.05*p,side=i%4===3&&p>.35?(h3-.5)*.4:(i%2?1:-1)*(.62+.55*h3),
   r=Wg*(.02+.8*Math.pow(p,1.25))*(.75+.45*h1)*eat,cx=bd(u*.78)+side*Wg*(long?.8:.95)*(1-.2*u)+sway*Wg*.5*u,cy=-Hg*.78*u;if(r>.4)_drop(o,cx,cy,r,r*(long?2.4:1.7),-side*r*.9,false);}
 o.fill();
 // 3) 안쪽: 밑동에 앉은 불꽃 모양 둘(노랑 · 흰빛), 남은 부피 위에만
 o.globalCompositeOperation='source-atop';
 const tongues=(col,sw,sh,n,sd,ell=true)=>{o.fillStyle=col;o.beginPath();for(let i=0;i<n;i++){const f=n===1?0:i/(n-1)-.5,h1=_h(i,sd),p=_fr(ph0*(1.1+.5*h1)+_h(i,sd+1)),len=Hg*sh*(.55+.45*Math.sin(Math.PI*p))*(1-Math.abs(f)*.7)*(.8+.3*h1)*(one?1-.6*_s3(.4,1,life):1),
   r=Wg*sw*(.42+.18*h1)*(1-Math.abs(f)*.3),cx=f*Wg*sw*1.35+sway*Wg*.3,cy=long?-Wg*.1:-Wg*.18;_drop(o,cx,cy,r,len,(f*1.6+sway*.8+.6*Math.sin(Math.PI*2*(p+h1)))*r*1.6,true);}
  if(ell){o.moveTo(Wg*sw*1.05,long?-Wg*.1:-Wg*.18);o.ellipse(0,long?-Wg*.1:-Wg*.18,Wg*sw*1.05,Wg*sw*(long?1.05:.62),0,0,Math.PI*2);}o.fill();};
 tongues(pal.in1,.8,long?.5:.5,long?2:3,seed+20);tongues(pal.in2,long?.34:.42,long?.55:.34,1,seed+30,!long);
 // 꼬리 쪽 투명화(그라데이션): 머리는 그대로, 꼬리로 갈수록 비침
 if(fade>0){o.globalCompositeOperation='destination-in';const fg=o.createLinearGradient(0,0,0,-Hg);fg.addColorStop(0,'rgba(0,0,0,1)');fg.addColorStop(.35,`rgba(0,0,0,${1-fade*.35})`);fg.addColorStop(1,`rgba(0,0,0,${Math.max(0,1-fade)})`);o.fillStyle=fg;o.fillRect(-bx,-top,bx*2,top+bot);}
 // 합성
 c.save();c.translate(x,y);c.rotate(ang);
 if(glow){c.globalCompositeOperation='lighter';c.globalAlpha=glow*a*(one?1-life:1);const R=Math.max(Hg*.85,Wg*2.6),gg=c.createRadialGradient(0,-Hg*.35,0,0,-Hg*.35,R);gg.addColorStop(0,pal.glow);gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(-R,-Hg*.35-R,R*2,R*2);}
 c.globalCompositeOperation=blend;c.globalAlpha=a;c.drawImage(_tfo,0,0,pw,ph,-bx,-top,bx*2,top+bot);c.restore();}

function fStudy(pal){return (c,t,s)=>{toonFire(c,-95*s,GY(s),t,{W:30*s,H:120*s,seed:1,pal});toonFire(c,-10*s,GY(s),t,{W:16*s,H:62*s,seed:4,pal,rate:1.3});toonFire(c,150*s,-95*s,t,{W:20*s,H:130*s,seed:7,pal,ang:-1.75,long:true,rate:1.3});toonFire(c,110*s,GY(s),(t%.8)-.1,{W:30*s,H:120*s,seed:9,pal,once:.55});return {};};}
// ── 두린 ──
function dClaw(c,t,s,cols){const v=stopT(t,.12,.08),A={from:[-58,-88],to:[54,30],flip:1,seed:3};clawScar(c,s,cols,v,A);
 // 할퀸 자국 셋에서 불꽃이 하나씩 피어올랐다 꺼짐
 if(v>=.03)[-1,0,1].forEach((o,i)=>{const w=v-.03-i*.02,env=out3(clamp(w/.08))*(1-in2(clamp((w-.2)/.22))),u=.42+.12*i;fire(c,lerp(-58,54,u)*s+o*13*s,lerp(-88,30,u)*s-o*12*s,t*1.4+i,{W:9*s,H:34*s*env,ang:.35,n:2,seed:31+i,rate:3,a:clamp(env*3),glow:.3});});
 clawSwipe(c,s,cols,v,A);if(v>=0){if(v<.05)flash(c,0,-26*s,30*s,cols.main,1-v/.05);c.globalAlpha=1;cinders(c,10*s,-20*s,s,v,{n:7,k:.7,up:false});}return {sq:v>=0&&v<.06?.05:0};}
// 곡선 길을 따라가는 불 파동(바람 띠): 머리는 얇고 진함 → 꼬리는 넓게 퍼지며 비침. 구멍은 머리 쪽에서 생겨 꼬리 쪽으로 흘러가며 커짐
function fireGustPath(c,A,B,C,ut,uh,t,{th0=20,th1=80,a=1,seed=1,pal=TF_DURIN,step=12}={}){if(a<=0||uh-ut<.02)return;const tq=Math.floor(t*step)/step,o=off(c),N=36;
 const P=u=>{const v=1-u;return [v*v*A[0]+2*v*u*B[0]+u*u*C[0],v*v*A[1]+2*v*u*B[1]+u*u*C[1]];},T=u=>{const d=[2*(1-u)*(B[0]-A[0])+2*u*(C[0]-B[0]),2*(1-u)*(B[1]-A[1])+2*u*(C[1]-B[1])],l=Math.hypot(...d)||1;return [d[0]/l,d[1]/l];};
 const at=k=>ut+(uh-ut)*k,th=k=>(th1+(th0-th1)*k)*(k>.84?.3+.7*Math.sqrt((1-k)/.16):1);
 const L=[],Rr=[];for(let i=0;i<=N;i++){const k=i/N,p=P(at(k)),d=T(at(k)),n=[-d[1],d[0]],w=th(k),wob=1+.16*Math.sin(k*19+tq*7+seed);L.push([p[0]+n[0]*w*.5*wob,p[1]+n[1]*w*.5*wob]);Rr.push([p[0]-n[0]*w*.5,p[1]-n[1]*w*.5]);}
 o.beginPath();L.concat(Rr.reverse()).forEach(([x,y],i)=>i?o.lineTo(x,y):o.moveTo(x,y));o.closePath();
 const pt=P(ut),ph=P(uh),g=o.createLinearGradient(pt[0],pt[1],ph[0],ph[1]);g.addColorStop(0,rgba(pal.out1,0));g.addColorStop(.45,rgba(pal.out1,.75));g.addColorStop(.85,rgba(pal.out0,1));g.addColorStop(1,rgba(pal.out0,1));o.fillStyle=g;o.fill();
 o.globalCompositeOperation='destination-out';o.fillStyle='#000';o.beginPath();
 for(let i=0;i<11;i++){const h1=_h(i,seed),h2=_h(i,seed+1),h3=_h(i,seed+2),q=_fr(tq*1.2*(.7+.5*h1)+h2),k=1-(.06+.94*q),p=P(at(k)),d=T(at(k)),n=[-d[1],d[0]],w=th(k),off2=(h3-.5)*w*.75,r=w*(.06+.3*Math.pow(q,1.1))*(.6+.8*h1);if(r<.6)continue;
  o.save();o.translate(p[0]+n[0]*off2,p[1]+n[1]*off2);o.rotate(Math.atan2(d[1],d[0]));o.moveTo(r*(2.6+1.4*h2),0);o.ellipse(0,0,r*(2.6+1.4*h2),r*.7,0,0,Math.PI*2);o.restore();}
 o.fill();
 o.globalCompositeOperation='source-atop';o.fillStyle=rgba(pal.in2,.8);o.beginPath();for(let i=0;i<5;i++){const q=_fr(tq*1.5+_h(i,seed+6)),k=.15+.75*_h(i,seed+7),p=P(at(k)),d=T(at(k)),n=[-d[1],d[0]],w=th(k),r=w*.11*(.5+.8*Math.sin(Math.PI*q));if(r<.6)continue;o.save();o.translate(p[0]-n[0]*w*.12,p[1]-n[1]*w*.12);o.rotate(Math.atan2(d[1],d[0]));o.moveTo(r*4.5,0);o.ellipse(0,0,r*4.5,r,0,0,Math.PI*2);o.restore();}o.fill();
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.drawImage(_off,0,0);c.restore();}
// 검은 스피드라인: 곧은 선, 가운데가 굵고 양 끝은 그라데이션으로 투명
function inkSpeed(c,x,y,ang,L,w,a){if(a<=0||L<=1)return;c.save();c.translate(x,y);c.rotate(ang);const g=c.createLinearGradient(-L/2,0,L/2,0);g.addColorStop(0,'rgba(7,2,5,0)');g.addColorStop(.35,`rgba(7,2,5,${.9*a})`);g.addColorStop(.7,`rgba(7,2,5,${.9*a})`);g.addColorStop(1,'rgba(7,2,5,0)');
 c.fillStyle=g;c.beginPath();c.moveTo(-L/2,0);c.quadraticCurveTo(0,-w,L/2,0);c.quadraticCurveTo(0,w*.6,-L/2,0);c.fill();c.restore();}
// 앞으로 밀려가는 불의 벽(띠): 띠는 거의 세로로 서 있고 오른쪽으로 쓸고 감. 앞 가장자리(오른쪽)가 밝고, 뒤(왼쪽)로 갈수록 비치며 구멍이 뒤로 흘러가며 커짐
function fireFront(c,cx,cy,rot,hl,th,t,{a=1,seed=1,pal=TF_DURIN,step=12,bow=.18}={}){if(a<=0||hl<2||th<2)return;const tq=Math.floor(t*step)/step,o=off(c),N=30;
 const fx=y=>{const k=y/hl;return th*bow*(1-k*k)+th*.06*Math.sin(k*7+tq*9+seed);},tw=y=>th*Math.sqrt(Math.max(0,1-Math.pow(y/hl,2)))*(1+.18*Math.sin(y/hl*11-tq*8+seed));
 o.save();o.translate(cx,cy);o.rotate(rot);
 o.beginPath();for(let i=0;i<=N;i++){const y=-hl+2*hl*i/N;o.lineTo(fx(y),y);}for(let i=N;i>=0;i--){const y=-hl+2*hl*i/N;o.lineTo(fx(y)-tw(y),y);}o.closePath();
 const g=o.createLinearGradient(-th,0,th*bow,0);g.addColorStop(0,rgba(pal.out1,0));g.addColorStop(.45,rgba(pal.out1,.75));g.addColorStop(.82,rgba(pal.out0,1));g.addColorStop(1,rgba(pal.out0,1));o.fillStyle=g;o.fill();
 o.globalCompositeOperation='destination-out';o.fillStyle='#000';o.beginPath();
 for(let i=0;i<8;i++){const h1=_h(i,seed),h2=_h(i,seed+1),h3=_h(i,seed+2),q=_fr(tq*1.3*(.7+.5*h1)+h2),y=(h3*2-1)*hl*.85,w=tw(y),x=fx(y)-w*(.3+.85*q),r=th*(.08+.3*Math.pow(q,1.1))*(.6+.8*h1);if(r<.6||w<2)continue;
  o.moveTo(x+r*(1.4+.6*h2),y);o.ellipse(x,y,r*(1.4+.6*h2),r*(.8+.4*h3),0,0,Math.PI*2);}
 o.fill();
 o.globalCompositeOperation='source-atop';o.fillStyle=rgba(pal.in2,.8);o.beginPath();for(let i=0;i<6;i++){const q=_fr(tq*1.6+_h(i,seed+6)),y=(_h(i,seed+7)*2-1)*hl*.7,w=tw(y),x=fx(y)-w*.38,r=th*.05*(.5+.8*Math.sin(Math.PI*q));if(r<.5)continue;o.moveTo(x+r*5,y);o.ellipse(x,y,r*5,r,0,0,Math.PI*2);}o.fill();
 o.restore();c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.drawImage(_off,0,0);c.restore();}
function dWing(c,t,s,cols){const HIT=.2,te=stopT(t,HIT,.27),sw=out3(clamp((t-.04)/.22)),Ra=te<0?1:1-in2(clamp((te-.12)/.32)),sp=te<0?0:out3(clamp(te/.5));
 // 검은 불꽃의 날개(전체): 거의 세로로 선 불의 벽이 왼쪽에서 오른쪽으로 쓸고 감 + 뒤에 가로 검은 스피드라인. 쓸고 난 뒤엔 두꺼워지며 옅어짐
 const ROT=.31,HL=102*s,X1=103*s,Y=-31*s,X0=-170*s,x=lerp(X0,X1,sw)+18*s*sp;
 if(Ra>0)for(let i=0;i<8;i++){const h1=hash(i,221),h2=hash(i,222),y=(-125+i*25+(h1-.5)*12)*s,ex=x+Math.tan(ROT)*(Y-y)-(20+30*h2)*s,L=(120+160*hash(i,223))*s*(.35+.65*sw);
   inkSpeed(c,ex-L/2,y,0,L,(3+5*hash(i,224))*s,Ra*clamp(sw*3)*(1-.6*sp));}
 if(Ra>0&&sw>.02)fireFront(c,x,Y,ROT,HL*(.7+.3*sw),(58+24*(1-sw)+40*sp)*s,t,{a:.92*Ra,seed:210});
 if(te<0)return {};
 [-68,0,68].forEach((x,i)=>dBurst(c,x*s,GY(s)-8*s,s,te-.03*i,i===1?.85:.6,true,i*5+1,.6));
 emberCard(c,s,te-.28);
 return {sq:te<.08?.06:0,shake:[Math.exp(-10*te)*Math.sin(te*80)*4*s,0]};}
function dCinder(c,t,s,cols){let sq=0;const ca=Math.cos(1.2),sa=Math.sin(1.2);
 // 잿빛 소나기(전체): 불티가 떨어지며 가는 불꽃으로 늘어남 → 닿으면 작은 불꽃이 솟았다 꺼짐 · 뒤에 잿빛 연기
 const ORD=[3,7,0,5,8,1,6,2,4];let acc=.04;const T0=ORD.map((_,i)=>{const g=acc;acc+=.012+.085*Math.pow(hash(i,91),1.6);return g;});
 // 떨어지는 간격 · 순서 불규칙: 몰렸다가 비었다가
 for(let i=0;i<9;i++){const t0=T0[i],x1=(-120+ORD[i]*30+(hash(i,82)-.5)*18)*s,onT=Math.abs(x1)<22*s,y1=onT?(-36+hash(i,83)*40)*s:GY(s),v=t-t0;if(v<0)continue;
  if(v<.1){const u=v/.1,d=190*s*(1-u),x=x1-ca*d,y=y1-sa*d;brushStroke(c,[[x-ca*60*s,y-sa*60*s],[x,y]],{w:9*s,alpha:.55,cols:{core:ASH[1],main:ASH[1],deep:ASH[0]},head:'sharp',tail:'sharp',belly:.8,core:.3,glow:1});
   fire(c,x,y,t*2+i,{W:4.6*s,H:(26+48*u)*s,ang:upAng(1.2+Math.PI),n:1,seed:300+i,holes:false,glow:.5});}
  else{const w=v-.1;if(w>.36)continue;const env=out3(clamp(w/.06))*(1-in2(clamp((w-.14)/.2)));
   if(w<.05)flash(c,x1,y1,18*s,'#ff5a40',1-w/.05);c.globalAlpha=1;fire(c,x1,y1+3*s,t*1.5+i,{W:9*s,H:36*s*env,n:2,seed:310+i,rate:3.2,a:clamp(env*3),bot:.3,glow:.3});cinders(c,x1,y1,s,w,{n:3,k:.5,seed:70+i});if(onT&&w<.06)sq=.04;}}
 c.globalCompositeOperation='source-over';return {sq};}
function dComet(c,t,s,cols){const HIT=.44,te=stopT(t,HIT,.32),from=[-195*s,-180*s],to=[-6*s,GY(s)-6*s],F=.13,an=Math.atan2(to[1]-from[1],to[0]-from[0]);
 // 낙성의 불길(전체 180%, 무거움): 하늘에 반대 온도 빛점 → 불덩이 하나가 사선 낙하(머리가 밑동, 혀가 뒤로 늘어지고 먹 꼬리가 검게 끊김) → 검은 심 폭발 · 먹 붓자국 · 연기
 if(t<HIT-F){const u=clamp(t/(HIT-F-.02));sparkle4(c,from[0]+34*s,from[1]+30*s,(6+22*u)*s,u,'#7fd8ff');flash(c,from[0]+34*s,from[1]+30*s,34*s*u,'#7fd8ff',.5*u);c.globalAlpha=1;return {};}
 const pos=tt=>{const u=clamp((tt-(HIT-F))/F);return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];};
 if(te<.12){const tc=Math.min(t,HIT),fade=te<0?1:1-te/.12,Q=[];for(let i=0;i<=14;i++)Q.push(pos(tc-.1*(1-i/14)));
  calli(c,Q,{w:50*s,alpha:.9*fade,ink:true,inkCol:'#070205',peak:.85,split:.5,bristles:3,seed:41});
  const p=pos(tc),u=clamp((tc-(HIT-F))/F);fire(c,p[0],p[1],t*1.4,{W:23*s,H:(60+120*u)*s*fade,ang:upAng(an+Math.PI),n:3,seed:410,rate:3,a:clamp(fade*2),bot:.9,glow:.5});
  if(te<0){c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,214,200,.9)';c.lineWidth=2*s;c.beginPath();c.arc(p[0],p[1],22*s,an-1.1,an+1.1);c.stroke();c.restore();}}
 if(te<0)return {};
 const sa=te<.1?te/.1:1-in2(clamp((te-.6)/.5));c.save();c.globalAlpha=.7*sa;c.fillStyle='#070205';c.beginPath();c.ellipse(to[0],GY(s),78*s,14*s,0,0,TAU);c.fill();c.restore();
 groundCloud(c,to[0],s,te-.1,.95,ASH);
 if(te<.55)fireSwirl(c,to[0],GY(s),(50+170*out3(te/.55))*s,s,1-in2(te/.55),-te*4,{seed:9,w:9,n:4});
 [-55,55].forEach((x,i)=>dBurst(c,to[0]+x*s,to[1],s,te-.05-.03*i,.7,true,i*9+2));dBurst(c,to[0],to[1],s,te,1.9,true,5);
 SEED.chips.slice(0,12).forEach(p=>{const a=1-in2(te/.7);if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#2a1c22';c.translate(to[0]+p.vx*s*te*.9,to[1]+p.vy*s*te*.5-70*s*te+300*s*te*te);c.rotate(p.r+te*8);c.fillRect(-p.s*s*.7,-p.s*s*.35,p.s*s*1.4,p.s*s*.7);c.restore();});
 emberCard(c,s,te-.34,[-6,40]);
 return {sq:te<.12?.1:0,shake:[Math.exp(-8*te)*Math.sin(te*80)*5*s,Math.exp(-8*te)*Math.sin(te*90)*9*s]};}
function dEmber(c,t,s,cols){const T0=.06,v=t-T0;if(v<0)return {};
 // 타다 남은 불티(전체 30% · 균열 1): 투사체 없이 발밑에서 불이 일어나 잠깐 타고 꺼짐 → 균열 표식
 fire(c,0,GY(s)+2*s,v,{W:24*s,H:78*s*out3(clamp(v/.1))*(1-.35*in2(clamp((v-.4)/.3))),seed:52,rate:2.8,a:1-in2(clamp((v-.5)/.22)),glow:.4});
 cinders(c,0,GY(s)-20*s,s,v-.08,{n:5,k:.6,seed:55});crackMark(c,0,-52*s,s,v-.12,{n:1,seed:4});return {sq:v<.06?.03:0};}
// 원형 파동에 불 레이어를 덧씌움: 띠(앞 가장자리 밝음 → 안쪽으로 비침)를 칠하고, 안쪽으로 흘러가며 커지는 구멍이 뒤쪽을 파먹어 불결로 만듦
function fireWave(c,cx,cy,R,th,a0,a1,t,{pal=TF_DURIN,a=1,seed=1,sq=.8,step=12}={}){if(a<=0||R<=th*.3)return;const tq=Math.floor(t*step)/step,o=off(c);
 o.save();o.translate(cx,cy);o.scale(1,sq);const r0=Math.max(1,R-th);
 o.beginPath();o.arc(0,0,R,a0,a1);o.arc(0,0,r0,a1,a0,true);o.closePath();
 const g=o.createRadialGradient(0,0,r0,0,0,R);g.addColorStop(0,rgba(pal.out1,0));g.addColorStop(.5,rgba(pal.out1,.7));g.addColorStop(.85,rgba(pal.out0,1));g.addColorStop(1,rgba(pal.out0,1));o.fillStyle=g;o.fill();
 o.globalCompositeOperation='destination-out';o.fillStyle='#000';o.beginPath();const n=Math.round(9*(a1-a0));
 for(let i=0;i<n;i++){const h1=_h(i,seed),h2=_h(i,seed+1),h3=_h(i,seed+2),p=_fr(tq*1.3*(.7+.5*h1)+h2),th0=a0+(a1-a0)*(i+.8*h3)/n,rr=R-th*(.3+.9*p)+th*.25*(h3-.5),r=th*(.12+.55*Math.pow(p,1.1))*(.6+.8*h2);if(r<.6)continue;
  o.save();o.translate(Math.cos(th0)*rr,Math.sin(th0)*rr);o.rotate(th0-Math.PI/2+(h1-.5)*.6);o.moveTo(r,-r*.2);o.ellipse(0,-r*.2,r,r*(1.3+.9*h3),0,0,Math.PI*2);o.restore();}
 o.fill();
 o.globalCompositeOperation='source-atop';const m=Math.round(6*(a1-a0));o.fillStyle=rgba(pal.in2,.85);o.beginPath();for(let i=0;i<m;i++){const th0=a0+(a1-a0)*(i+_h(i,seed+4))/m,p=_fr(tq*1.8+_h(i,seed+5)),r=th*.16*(.5+.8*Math.sin(Math.PI*p));o.save();o.translate(Math.cos(th0)*(R-th*.42),Math.sin(th0)*(R-th*.42));o.rotate(th0-Math.PI/2);_drop(o,0,0,r,r*2.4,0,false);o.restore();}o.fill();
 o.restore();c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.drawImage(_off,0,0);c.restore();}
function dFurnace(c,t,s,cols){let sq=0;const cx=-178*s,cy=-8*s,beat=[.08,.3],pul=beat.reduce((m,b)=>Math.max(m,t>b-.05&&t<b+.2?Math.sin(Math.PI*clamp((t-b+.05)/.25)):0),0);
 // 용광로의 맥동(전체 45% · 다음 카드 비용 -1): 검은 불의 심이 두 번 뛰고, 뛸 때마다 먹 호 위로 불 레이어가 덧씌워진 파동이 전장을 훑음
 const oa=clamp(t/.06)*(1-clamp((t-.62)/.15));
 beat.forEach((t0,i)=>{const v=t-t0;if(v<0||v>.5)return;const u=v/.5,R=(34+330*out3(u))*s,a=1-in2(u),Q=[];for(let k=0;k<=24;k++){const an=-.85+1.7*k/24;Q.push([cx+Math.cos(an)*R,cy+Math.sin(an)*R*.8]);}
  calli(c,Q,{w:(30-20*u)*s,alpha:.8*a,ink:true,inkCol:'#070205',peak:.5,split:.4,bristles:3,seed:30+i});
  fireWave(c,cx,cy,R+6*s,(46-18*u)*s,-.85,.85,t,{a:a*.95,seed:60+i*9});
  dBurst(c,0,-16*s,s,v-.1,.45,false,i*7+3);if(v>.1&&v<.17)sq=.04;});
 voidOrb(c,cx,cy,(15+9*pul)*s*oa,t,oa,3);
 {const v=t-.62;if(v>0&&v<.5){const u=out3(v/.5),p=qb([0,-16*s],[-80*s,40*s],[-200*s,70*s],u);flash(c,p[0],p[1],12*s,'#ff8a70',.9*(1-u*.3));c.globalAlpha=1;sparkle4(c,p[0],p[1],8*s,1,'#ffd6c8');}}
 return {sq};}
function dHand(c,t,s,cols){const HIT=.22,te=stopT(t,HIT,.2),dn=out3(clamp((t-.06)/.16)),Ra=te<0?1:1-in2(clamp((te-.12)/.2));
 // 공명하는 손(전체 45% · 연계): 보이지 않는 손이 덮어 누름 → 바닥 소용돌이가 같은 간격으로 울리고, 한 번 더 울림
 const fin=i=>{const tip=lerp(-170,58,dn)*s,x0=(-78+i*50)*s,x1=(-48+i*32)*s,yt=tip-Math.abs(i-1.5)*14*s;return [[x0,-190*s],[lerp(x0,x1,.5)+(i-1.5)*10*s,lerp(-190*s,yt,.55)],[x1,yt]];};
 if(te<0)return {};
 [0,.07,.14,.34,.41].forEach((d,i)=>{const v=te-d;if(v<0||v>.42)return;fireSwirl(c,-8*s,GY(s),(26+150*out3(v/.42))*s,s,(1-in2(v/.42))*(i<3?1:.8),v*4+i,{seed:40+i,w:i<3?5:3.6,ink:i===0||i===3});});
 dBurst(c,-8*s,GY(s)-8*s,s,te,.8,false,3);dBurst(c,-8*s,GY(s)-8*s,s,te-.34,.5,false,8);
 return {sq:te<.08?.07:te>.34&&te<.4?.03:0,shake:[0,Math.exp(-9*te)*Math.sin(te*80)*6*s]};}
// 게임 빌드의 두린 날개(dist/toon-fire.js · durinWing) 그대로 옮김: 등 뒤에서 돋는 각진 M자 · 검은 팔뼈 · 와인-보라 막 · 아래 물결 가장자리만 빛
function _qp(x0,y0,cx,cy,x1,y1,n){const P=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;P.push([v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1]);}return P;}
function gameWing(c,ox,oy,t,s,{big=false,hold=.25}={}){const sm=_s3,OPEN=.24,DOWN=OPEN+.16,UP=DOWN+.18,END=UP+hold,FADE=END+.2;if(t>FADE||t<0)return;
 const K={fold:{w:[.12,-.34],t:[.2,-.52],f1:[.18,-.22],f2:[.13,-.06],f3:[.08,.08],b:[.04,.2]},open:{w:[.4,-.44],t:[1.32,.1],f1:[1.04,.4],f2:[.74,.48],f3:[.44,.44],b:[.07,.3]},down:{w:[.44,-.26],t:[1.18,.46],f1:[.88,.64],f2:[.6,.62],f3:[.34,.5],b:[.07,.32]}};
 const mix=(A,B,k)=>Object.fromEntries(Object.keys(A).map(n=>[n,[A[n][0]+(B[n][0]-A[n][0])*k,A[n][1]+(B[n][1]-A[n][1])*k]]));
 const sh=t<OPEN?mix(K.fold,K.open,out3(t/OPEN)):t<DOWN?mix(K.open,K.down,sm(OPEN,DOWN,t)):t<UP?mix(K.down,K.open,sm(DOWN,UP,t)):K.open;
 const rim={core:'#e6b8ff',main:'#a040e0',deep:'#3a0c58'},a=sm(0,.06,t)*(1-sm(END,FADE,t)),L=(big?104:80)*s;
 c.save();c.translate(ox,oy);
 for(const side of [-1,1]){const S=([x,y])=>[side*(x*L+4*s),-34*s+y*L],root=S([0,0]),w=S(sh.w),tp=S(sh.t),f1=S(sh.f1),f2=S(sh.f2),f3=S(sh.f3),base=S(sh.b);
  const c1=[root[0]+side*.04*L,w[1]-.06*L],c2=[(w[0]+tp[0])/2+side*.04*L,(w[1]+tp[1])/2-.1*L];
  const cave=(p,q,k=.3)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;return [mx+(w[0]-mx)*k,my+(w[1]-my)*k];};
  const trail=()=>{c.moveTo(...tp);c.quadraticCurveTo(...cave(tp,f1),...f1);c.quadraticCurveTo(...cave(f1,f2),...f2);c.quadraticCurveTo(...cave(f2,f3),...f3);c.quadraticCurveTo(...cave(f3,base,.2),...base);};
  const path=()=>{c.beginPath();c.moveTo(...root);c.quadraticCurveTo(...c1,...w);c.quadraticCurveTo(...c2,...tp);trail();c.closePath();};
  c.save();const g=c.createRadialGradient(root[0],root[1],0,root[0],root[1],L*1.25);g.addColorStop(0,'rgba(40,6,36,0)');g.addColorStop(.2,'rgba(46,8,42,.08)');g.addColorStop(.45,'rgba(58,12,62,.5)');g.addColorStop(1,'rgba(84,24,116,.74)');
  c.globalAlpha=a;c.fillStyle=g;path();c.fill();
  const lg=c.createLinearGradient(base[0],base[1],tp[0],tp[1]);lg.addColorStop(0,'rgba(170,80,240,0)');lg.addColorStop(.35,'rgba(170,80,240,1)');lg.addColorStop(1,'rgba(170,80,240,1)');
  const lg2=c.createLinearGradient(base[0],base[1],tp[0],tp[1]);lg2.addColorStop(0,'rgba(214,150,255,0)');lg2.addColorStop(.35,'rgba(214,150,255,1)');lg2.addColorStop(1,'rgba(214,150,255,1)');
  c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
  c.globalAlpha=.2*a;c.lineWidth=9*s;c.strokeStyle=lg;c.beginPath();trail();c.stroke();c.globalAlpha=.38*a;c.lineWidth=3.4*s;c.beginPath();trail();c.stroke();c.globalAlpha=.6*a;c.lineWidth=1.3*s;c.strokeStyle=lg2;c.beginPath();trail();c.stroke();c.restore();
  for(const p of [f1,f2,f3])inkStroke(c,[w,[(w[0]+p[0])/2,(w[1]+p[1])/2+.02*L],p],{w:2.6*s,alpha:a*.9,color:'#0c0310',head:'sharp',tail:'soft',belly:.2});
  const arm=[..._qp(root[0],root[1],c1[0],c1[1],w[0],w[1],8),..._qp(w[0],w[1],c2[0],c2[1],tp[0],tp[1],12).slice(1)];
  inkStroke(c,arm,{w:9*s*(big?1.15:1),alpha:a,color:'#0a020c',head:'sharp',tail:'soft',belly:.35});
  brushStroke(c,arm.map(([x,y])=>[x,y-1.6*s]),{w:1.8*s,alpha:a*.45,cols:rim,tail:'soft',head:'sharp',belly:.3,glow:0,core:0});
  inkStroke(c,[w,[w[0]+side*.02*L,w[1]-.09*L],[w[0]-side*.03*L,w[1]-.13*L]],{w:4*s,alpha:a,color:'#0a020c',head:'sharp',tail:'soft',belly:.3});}
 c.restore();}
function dUlt(c,t,s,cols){const HIT=.66,te=stopT(t,HIT,.32),F=.12,O=[-190*s,-14*s],x1=-4*s;
 // 방향 유지: 게임에 빌드된 두린 날개(toon-fire.js durinWing, big) → 불기둥 → 불기둥 하나 → 검은 심 폭발 · 먹 붓자국 (전체)
 const sp=out3(clamp((t-.04)/.24)),fl=1+.14*Math.sin(clamp((t-.28)/.3)*TAU),wa=te<0?1:1-clamp((te-.05)/.3);
 gameWing(c,O[0],O[1],t,s,{big:true,hold:.85});
 if(t>HIT-F&&te<.34){const u=clamp((t-(HIT-F))/F),y=lerp(-200*s,GY(s),u),fade=te<0?1:1-in2(clamp((te-.12)/.22));
  calli(c,[[x1+2*s,y-210*s],[x1-1*s,y-90*s],[x1,y]],{w:54*s*fade,alpha:.9*fade,ink:true,inkCol:'#070205',peak:.9,split:.3,bristles:3,seed:71});
  fire(c,x1,y,t*1.6,{W:(26+8*(te<0?0:1))*s*(.4+.6*fade),H:(120+150*u)*s*(.3+.7*fade),n:3,seed:700,rate:3.2,a:clamp(fade*3),bot:.3,glow:.5});}
 if(te<0)return {};
 const sa=te<.1?te/.1:1-in2(clamp((te-.6)/.5));c.save();c.globalAlpha=.7*sa;c.fillStyle='#070205';c.beginPath();c.ellipse(x1,GY(s),96*s,16*s,0,0,TAU);c.fill();c.restore();
 groundCloud(c,x1,s,te-.1,1.25,ASH);
 [0,.08].forEach((d,i)=>{const v=te-d;if(v<0||v>.55)return;fireSwirl(c,x1,GY(s),(56+200*out3(v/.55))*s,s,1-in2(v/.55),(i?1:-1)*v*4,{seed:12+i,w:10-3*i,ink:!i,n:4});});
 cinders(c,x1,GY(s)-30*s,s,te,{n:22,k:1.5,seed:75});
 [-120,120,-60,60].forEach((x,i)=>dBurst(c,x1+x*s,GY(s)-8*s,s,te-.04-.03*i,.8,true,i*5+2));dBurst(c,x1,GY(s)-8*s,s,te,2.1,true,9);
 return {sq:te<.12?.11:0,shake:[Math.exp(-7*te)*Math.sin(te*80)*6*s,Math.exp(-7*te)*Math.sin(te*90)*10*s]};}

// ── 야호다 ──
function jKick(c,t,s,cols){const K=[[.08,-.55,-34,1],[.2,.5,-8,1],[.34,-.08,-24,1.5]];let sq=0,push=0;
 // 기습(단일 100%): 짧고 굵은 발차기 호 셋 — 각도가 제각각, 마지막 한 발이 크고 히트스톱
 K.forEach(([t0,ang,y,k],i)=>{const v=i===2?stopT(t,t0,.1):t-t0;if(v<-.06||v>.36)return;const G={cx:-50*s,cy:y*s,rx:58*k*s,ry:34*k*s,tilt:ang},sw=out3(clamp((v+.06)/.07)),eat=v<0?0:in2(clamp((v-.02)/.16)),a0=-2.3,a1=a0+2.4*sw,b0=a0+(a1-a0)*eat,Ra=v<0?1:1-in2(clamp((v-.1)/.12));
  if(Ra>0&&a1-b0>.15){calli(c,arcP(G,b0,a1,26,.95),{w:26*k*s,alpha:.55*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.78,split:.3,bristles:6,seed:80+i});calli(c,arcP(G,b0,a1,26),{w:20*k*s,alpha:Ra,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.78,split:.3,bristles:6,seed:80+i,core:.7,glow:1.6,solid:true});}
  if(v>=0){const p=ellPt(G,a0+2.4,1);if(v<.05)flash(c,p[0],p[1],26*k*s,'#ffffff',1-v/.05);c.globalAlpha=1;
   if(v<.14){const a=1-v/.14;for(let j=0;j<3;j++){const an=ang+.1+(j-1)*.55,L=(22+12*hash(j,i))*k*s*out3(clamp(v/.03));brushStroke(c,[[p[0],p[1]],[p[0]+Math.cos(an)*L,p[1]+Math.sin(an)*L]],{w:6*k*s,alpha:a,cols:{core:'#fff',main:TEAL,deep:TEAL},head:'soft',tail:'sharp',belly:.2,glow:1.3,pow:.6});}}
   for(let j=0;j<3;j++){const vv=v-j*.02;if(vv>0)sparkle4(c,p[0]+(hash(j,i+3)-.5)*40*s,p[1]+(hash(j,i+6)-.5)*30*s,6*s*(1-clamp(vv/.2)),1-clamp(vv/.2),j%2?TEAL:'#ffffff');}
   if(v<.06){sq=Math.max(sq,.035*k);push=Math.max(push,5*k*s*(1-v/.06));}}});
 return {sq,push};}
function jDart(c,t,s,cols){const T0=.06,HIT=.13,from=[-175*s,-44*s],to=[2*s,-32*s],an=Math.atan2(to[1]-from[1],to[0]-from[0]);if(t<T0)return {};
 // 독 묻은 다트(단일 110% · 균열 2): 아주 작은 곧은 바늘 → 꽂혀 떨림 → 독 얼룩이 흘러내리고 균열 표식 둘
 const u=clamp((t-T0)/(HIT-T0)),x=lerp(from[0],to[0],u),y=lerp(from[1],to[1],u),v=t-HIT,stuck=v>=0,wob=stuck?Math.sin(v*70)*Math.exp(-9*v)*.25:0,na=stuck?1-clamp((v-.5)/.15):1;
 if(!stuck){c.save();c.translate(x,y);c.rotate(an);c.globalCompositeOperation='lighter';const g=c.createLinearGradient(-60*s,0,0,0);g.addColorStop(0,rgba(TEAL,0));g.addColorStop(1,rgba(TEAL,.9));c.fillStyle=g;c.beginPath();c.moveTo(-60*s,0);c.lineTo(0,-1.6*s);c.lineTo(0,1.6*s);c.fill();c.restore();}
 if(na>0){c.save();c.translate(x,y);c.rotate(an+wob);c.globalAlpha=na;c.strokeStyle='#ffffff';c.lineWidth=1.6*s;c.beginPath();c.moveTo(-20*s,0);c.lineTo(6*s,0);c.stroke();c.fillStyle=cols.main;c.beginPath();c.moveTo(-20*s,0);c.lineTo(-27*s,-4*s);c.lineTo(-24*s,0);c.lineTo(-27*s,4*s);c.fill();c.restore();}
 if(stuck){if(v<.05)flash(c,to[0],to[1],16*s,'#ffffff',1-v/.05);c.globalAlpha=1;
  if(v<.14){const a=1-v/.14,sz=11*s*out3(clamp(v/.03));[an+.8,an-.8].forEach(r=>brushStroke(c,[[to[0]-Math.cos(r)*sz,to[1]-Math.sin(r)*sz],[to[0]+Math.cos(r)*sz,to[1]+Math.sin(r)*sz]],{w:3.4*s,alpha:a,cols:{core:'#fff',main:TEAL,deep:TEAL},head:'sharp',tail:'sharp',glow:1.3}));}
  // 독 얼룩: 셀 두 톤 덩이가 번지고 방울이 흘러내림
  const pa=clamp(v/.08)*(1-clamp((v-.7)/.3)),pr=(6+8*out3(clamp(v/.2)))*s;if(pa>0){c.save();c.globalAlpha=.9*pa;[[0,0,1],[-.7,.3,.6],[.6,.4,.7],[.1,-.5,.5]].forEach(([dx,dy,k])=>{c.fillStyle='#0f6f66';c.beginPath();c.arc(to[0]+8*s+dx*pr,to[1]+4*s+dy*pr,pr*k,0,TAU);c.fill();});[[0,0,.7],[.5,.35,.45]].forEach(([dx,dy,k])=>{c.fillStyle=TEAL;c.beginPath();c.arc(to[0]+7*s+dx*pr,to[1]+2*s+dy*pr,pr*k,0,TAU);c.fill();});
   for(let i=0;i<3;i++){const dv=v-.12-i*.09;if(dv<0)continue;const dy=Math.min(60*s,160*s*dv*dv+10*s*dv);c.fillStyle=i%2?TEAL:'#0f6f66';c.beginPath();c.ellipse(to[0]+(4+i*6)*s,to[1]+10*s+dy,1.8*s,3.4*s,0,0,TAU);c.fill();}c.restore();}
  crackMark(c,-2*s,-58*s,s,v-.1,{n:2,seed:7});}
 return {sq:stuck&&v<.05?.03:0};}
function gear(c,x,y,R,sq,rot,a,col,n){if(a<=0)return;c.save();c.translate(x,y);c.scale(1,sq);c.rotate(rot);c.globalCompositeOperation='lighter';c.strokeStyle=rgba(col,a);c.lineWidth=3;c.lineJoin='round';c.beginPath();for(let i=0;i<n*4;i++){const an=i/(n*4)*TAU,rr=(i%4<2)?R:R*.84;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);}c.closePath();c.stroke();c.beginPath();c.arc(0,0,R*.6,0,TAU);c.stroke();c.restore();}
function jUlt(c,t,s,cols){const a=clamp(t/.2)*(1-clamp((t-1.3)/.25));if(a<=0)return {};const y=GY(s),up=out3(clamp(t/.5));
 // 필살기(지원, 방향 유지): 발밑에 톱니 두 겹이 맞물려 돌고, 분홍 · 청록 기운이 몸을 감아 오름
 gear(c,0,y,74*s,.26,t*1.6,a,cols.main,10);gear(c,0,y,48*s,.26,-t*2.4-.2,a*.9,TEAL,8);
 c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,-10*s,0,0,-10*s,70*s);g.addColorStop(0,rgba(cols.main,.22*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(0,-10*s,70*s,0,TAU);c.fill();c.restore();
 for(let r=0;r<2;r++){const col=r?TEAL:cols.main;let prev=null;for(let i=0;i<=60;i++){const u=i/60;if(u>up)break;const ang=u*TAU*2.2+r*Math.PI+t*4,x=Math.cos(ang)*(48-12*u)*s,yy=y-u*150*s,front=Math.sin(ang)>0;
   if(prev){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(front?mixW(col,.3):col,a*(front?.95:.3)*(1-.5*u));c.lineWidth=(front?4:1.6)*s*(1-.4*u);c.lineCap='round';c.beginPath();c.moveTo(...prev);c.lineTo(x,yy);c.stroke();c.restore();}prev=[x,yy];}}
 twinkles(c,0,-30*s,s,t-.2,{n:14,R:80,seed:1500,span:.9});return {};}

// ── 시틀라리 ──
function obsShard(c,x,y,ang,L,w,a,cols){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;c.fillStyle=OBSD;c.beginPath();c.moveTo(-L*.45,0);c.lineTo(-L*.1,-w*.5);c.lineTo(L*.55,0);c.lineTo(-L*.05,w*.5);c.closePath();c.fill();
 c.fillStyle=rgba(cols.main,.6);c.beginPath();c.moveTo(-L*.45,0);c.lineTo(-L*.1,-w*.5);c.lineTo(L*.55,0);c.lineTo(-L*.02,-w*.06);c.closePath();c.fill();
 c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=Math.max(.7,w*.09);c.beginPath();c.moveTo(-L*.1,-w*.5);c.lineTo(L*.55,0);c.stroke();c.restore();}
function obsHit(c,x,y,s,cols,v,k=1,dir=0){if(v<0)return;if(v<.05)flash(c,x,y,22*k*s,cols.main,1-v/.05);c.globalAlpha=1;
 for(let i=0;i<Math.round(6*k);i++){const an=dir+(hash(i,101)-.5)*2.6,sp=(110+120*hash(i,102))*k*s,px=x+Math.cos(an)*sp*v,py=y+Math.sin(an)*sp*v+320*s*v*v,a=1-clamp((v-.2)/.25);obsShard(c,px,py,an+v*9*(hash(i,103)-.5),(7+6*hash(i,104))*k*s,(3+2*hash(i,105))*k*s,a,cols);}
 for(let i=0;i<4;i++){const vv=v-i*.04;if(vv>0)sparkle4(c,x+(hash(i,106)-.5)*50*k*s,y+(hash(i,107)-.5)*40*k*s,6*s*(1-clamp(vv/.25)),1-clamp(vv/.25),GOLDN);}}
function ctShard(c,t,s,cols){const T0=.1,HIT=.3,from=[-175*s,-36*s],to=[0,-26*s],pos=tt=>{const u=clamp((tt-T0)/(HIT-T0));return [lerp(from[0],to[0],u),lerp(from[1],to[1],u)];},an=Math.atan2(to[1]-from[1],to[0]-from[0]);
 // 흑요석 파편(단일 100%): 법구에서 떠오른 각진 조각이 곧게 날아감 → 어두운 먹 꼬리에 금빛 별 가루 → 꽂혀 각진 조각으로
 if(t<T0){const u=t/T0;obsShard(c,from[0],from[1]-6*s*u,-.6+.6*u,22*s*u,8*s*u,u,cols);sparkle4(c,from[0]+8*s,from[1]-12*s,8*s*u,u,GOLDN);return {};}
 const tc=Math.min(t,HIT),fade=t<HIT?1:1-clamp((t-HIT)/.2);
 if(fade>0){const P=tailPts(pos,T0,tc,.12,12);if(P.length>2&&Math.hypot(P[0][0]-P[12][0],P[0][1]-P[12][1])>8*s){calli(c,P,{w:13*s,alpha:.8*fade,ink:true,inkCol:OBSD,peak:.85,split:.4,bristles:3,seed:111});
   c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=1;i<P.length;i++){const u=i/12;c.strokeStyle=rgba(cols.main,fade*u);c.lineWidth=(.4+1.8*u)*s;c.beginPath();c.moveTo(...P[i-1]);c.lineTo(...P[i]);c.stroke();}c.restore();}
  for(let i=0;i<7;i++){const q=pos(tc-.02-i*.02);sparkle4(c,q[0]+(hash(i,112)-.5)*10*s,q[1]+(hash(i,113)-.5)*10*s,(4-.4*i)*s,fade*(1-i/7),GOLDN);}}
 if(t<HIT){const p=pos(t);obsShard(c,p[0],p[1],an,44*s,15*s,1,cols);}
 else{const v=t-HIT;obsHit(c,to[0],to[1],s,cols,v,1,0);if(v<.3)ring(c,to[0],to[1],(8+40*out3(v/.3))*s,2*s,cols.main,1-v/.3,.9);}
 return {sq:t>=HIT&&t<HIT+.06?.05:0};}
function ctRain(c,t,s,cols){let sq=0;
 // 흑요석 비(전체 60% · 맞힌 적마다 회복): 각진 조각이 불규칙한 순서 · 간격 · 각도 · 크기로 쏟아져 박힘 → 맞힌 자리에서 금빛 별이 떠올라 왼쪽(아군)으로
 const ORD=[4,1,6,0,3,5,2];let acc=.05;const T0=ORD.map((_,i)=>{const g=acc;acc+=.015+.09*Math.pow(hash(i,95),1.5);return g;});
 for(let i=0;i<7;i++){const t0=T0[i],an=1.15+(hash(i,96)-.5)*.5,ca=Math.cos(an),sa=Math.sin(an),k=.7+.6*hash(i,97),x1=(-120+ORD[i]*40+(hash(i,91)-.5)*22)*s,onT=Math.abs(x1)<24*s,y1=onT?(-40+hash(i,98)*30)*s:GY(s),v=t-t0;if(v<0)continue;
  if(v<.11){const u=v/.11,d=230*s*(1-u),x=x1-ca*d,y=y1-sa*d;brushStroke(c,[[x-ca*60*s*k,y-sa*60*s*k],[x,y]],{w:8*s*k,alpha:.7,cols:{core:cols.main,main:OBSD,deep:OBSD},head:'sharp',tail:'sharp',belly:.8,core:.2,glow:.8});obsShard(c,x,y,an,30*s*k,9*s*k,1,cols);sparkle4(c,x-ca*30*s,y-sa*30*s,4*s,1,GOLDN);}
  else{const w=v-.11;obsShard(c,x1-ca*9*s,y1-sa*9*s,an,30*s*k,9*s*k,1-clamp((w-.4)/.2),cols);obsHit(c,x1,y1,s,cols,w,.6*k,-Math.PI/2);if(!onT&&w<.3)ring(c,x1,y1,(6+30*k*out3(w/.3))*s,1.6*s,cols.main,1-w/.3,.25);if(onT&&w<.06)sq=.05;
   if(i%3===0||onT){const hv=w-.16;if(hv>0&&hv<.55){const u=out3(hv/.55),A=[x1,y1-10*s],p=qb(A,[x1-50*s,-130*s],[-215*s,-70*s],u),q=qb(A,[x1-50*s,-130*s],[-215*s,-70*s],Math.max(0,u-.1));brushStroke(c,[q,p],{w:3*s,alpha:.9,cols:{core:'#fff',main:GOLDN,deep:'#ffd98a'},head:'sharp',tail:'sharp',belly:.8,glow:1.5});flash(c,p[0],p[1],10*s,GOLDN,.8);c.globalAlpha=1;sparkle4(c,p[0],p[1],7*s,1,'#ffffff');}}}}
 return {sq};}
function ctUlt(c,t,s,cols){
 // 「밤의 수호 주문」(지원 · 화면 전체): 화면 위쪽에 은은한 푸른 밤하늘이 천천히 번짐(번쩍임 없음) → 별이 하나둘 반짝 → 아군 쪽(왼쪽)에 별빛이 빛나며 천천히 내려앉음
 // 일루가 필살기와 같은 방식: 전장 범위(가로 460 · 위 170)에 위에서 내려오는 빛 층을 「더하기」로 얹음. 깜빡임 없이 천천히
 const a=_s3(0,.45,t)*(1-_s3(1.3,1.6,t));if(a<=0)return {};
 c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,-170*s,0,90*s);g.addColorStop(0,`rgba(70,120,230,${.34*a})`);g.addColorStop(.45,`rgba(60,105,210,${.14*a})`);g.addColorStop(1,'rgba(60,105,210,0)');c.fillStyle=g;c.fillRect(-230*s,-170*s,460*s,260*s);c.restore();
 for(let i=0;i<26;i++){const on=.15+.5*hash(i,301),v=t-on;if(v<0)continue;const sx=(-220+440*hash(i,302))*s,sy=(-165+125*Math.pow(hash(i,303),1.3))*s,tw=.55+.45*Math.sin(t*(3+3*hash(i,304))+i*2),r=(1.2+2.6*Math.pow(hash(i,305),2))*s;
  sparkle4(c,sx,sy,r*2.2*_s3(0,.15,v),a*tw*(hash(i,306)<.3?1:.75),hash(i,307)<.25?'#ffe9b0':'#cfe2ff');}
 // 아군 쪽 별빛: 반짝이며 천천히 내려옴, 바닥에 닿으면 부드럽게 퍼짐
 const ax=-140*s;for(let i=0;i<12;i++){const t0=.3+.07*i+.05*hash(i,311),v=t-t0;if(v<0)continue;const x=ax+(hash(i,312)-.5)*95*s,y0=(-150+40*hash(i,313))*s,y=y0+v*(150+50*hash(i,315))*s,yG=GY(s)-8*s,land=y>=yG;const yy=Math.min(y,yG),la=land?1-clamp((y-yG)/(40*s)):1,al=a*la*_s3(0,.12,v);if(al<=0)continue;
  const r=(3+3*hash(i,314))*s,tw=.75+.25*Math.sin(t*7+i);flash(c,x,yy,r*4,i%3?'#bcd4ff':GOLDN,.5*al);c.globalAlpha=1;sparkle4(c,x,yy,r*2.2*tw,al,i%3?'#ffffff':'#fff1c4');
  if(!land){c.save();c.globalCompositeOperation='lighter';const tg=c.createLinearGradient(x,yy-34*s,x,yy);tg.addColorStop(0,'rgba(190,215,255,0)');tg.addColorStop(1,`rgba(220,232,255,${.55*al})`);c.strokeStyle=tg;c.lineWidth=1.2*s;c.beginPath();c.moveTo(x,yy-34*s);c.lineTo(x,yy);c.stroke();c.restore();}}
 // 아군 발밑: 별빛이 쌓이는 은은한 빛 웅덩이
 const pa=a*_s3(.55,1,t);if(pa>0){c.save();c.globalCompositeOperation='lighter';c.translate(ax,GY(s));c.scale(1,.24);const pg=c.createRadialGradient(0,0,0,0,0,110*s);pg.addColorStop(0,`rgba(200,220,255,${.35*pa})`);pg.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=pg;c.beginPath();c.arc(0,0,110*s,0,TAU);c.fill();c.restore();}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';return {};}

// ── 콜레이 ──
function leafArrow(c,x,y,ang,L,s,cols,a=1,k=1){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;c.strokeStyle='#eef8cf';c.lineWidth=1.7*k*s;c.beginPath();c.moveTo(-L,0);c.lineTo(0,0);c.stroke();c.fillStyle='#ffffff';c.beginPath();c.moveTo(8*k*s,0);c.lineTo(-1*s,-3.2*k*s);c.lineTo(-1*s,3.2*k*s);c.fill();c.restore();
 leaf(c,x-Math.cos(ang)*L,y-Math.sin(ang)*L,ang+.55,5.5*k*s,cols.main,a);leaf(c,x-Math.cos(ang)*L,y-Math.sin(ang)*L,ang-.55,5.5*k*s,cols.deep,a);}
function coArrow(c,t,s,cols,{T0=.05,F=.09,k=1,y=-26,crack=0,leaves=5,through=false}={}){const from=[-178*s,y*s],to=[0,y*s],HIT=T0+F;if(t<T0)return {};const u=clamp((t-T0)/F),x=lerp(from[0],to[0],u),v=t-HIT,stuck=v>=0,wob=stuck?Math.sin(v*60)*Math.exp(-9*v)*.2:0,na=stuck?1-clamp((v-.35)/.15):1;
 // 꼬리: 감우(반짝이 무리)와 달리 짧고 가는 풀빛 선 + 뒤로 흩날리는 잎
 if(!stuck){c.save();c.globalCompositeOperation='lighter';const L=(40+30*k)*s,g=c.createLinearGradient(x-L,0,x,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(1,rgba(cols.main,.85));c.fillStyle=g;c.beginPath();c.moveTo(x-L,to[1]);c.lineTo(x-20*s,to[1]-1.5*k*s);c.lineTo(x-20*s,to[1]+1.5*k*s);c.fill();c.restore();}
 for(let i=0;i<Math.min(3,leaves);i++){const lt=T0+F*(.2+.3*i),lv=t-lt;if(lv<0||lv>.4)continue;const lx=lerp(from[0],to[0],.2+.3*i)-20*s*lv;leaf(c,lx,to[1]+(i-1)*6*s+50*s*lv*lv+Math.sin(lv*14+i)*5*s,lv*7+i,4*k*s,i%2?cols.main:cols.deep,1-lv/.4);}
 leafArrow(c,stuck?to[0]+4*s:x,to[1],wob,(22+12*k)*s,s,cols,na,k);
 if(stuck){if(v<.05)flash(c,to[0],to[1],18*k*s,'#ffffff',1-v/.05);c.globalAlpha=1;
  if(v<.14){const a=1-v/.14,sz=12*k*s*out3(clamp(v/.03));[.8,-.8].forEach(r=>brushStroke(c,[[to[0]-Math.cos(r)*sz,to[1]-Math.sin(r)*sz],[to[0]+Math.cos(r)*sz,to[1]+Math.sin(r)*sz]],{w:3.6*k*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'sharp',glow:1.3}));}
  leafPop(c,to[0],to[1],s,cols,v,{n:leaves,k:.8*k});if(crack)crackMark(c,0,-56*s,s,v-.08,{n:crack,seed:9});}
 return {sq:stuck&&v<.05?.03*k:0};}
const coThorn=(c,t,s,cols)=>coArrow(c,t,s,cols,{F:.07,k:.7,leaves:3,crack:1});
const coShot=(c,t,s,cols)=>coArrow(c,t,s,cols,{F:.09,k:1.1,leaves:8});
function coWeak(c,t,s,cols){const AIM=.34,F=.07,HIT=AIM+F,Y=-30*s,te=stopT(t,HIT,.2);
 // 약점 간파(단일 120% · 균열마다 +15%): 이미 있는 균열 위로 표식이 조여듦 → 굵은 화살이 균열 한가운데를 꿰뚫음 → 균열이 터져 갈라짐
 const ca=te<0?1:1-clamp(te/.06);if(ca>0){[[-12,-8,.3,3],[12,8,-.5,5]].forEach(([dx,dy,r,sd])=>{c.save();c.translate(dx*s,Y+dy*s);c.rotate(r);c.translate(0,-Y);c.globalAlpha=ca;crackMark(c,0,Y,s,.3,{n:1,seed:sd});c.restore();});
  const u=clamp(t/AIM),R=(70-52*out3(u))*s;brushRing(c,0,Y,R,1,{w:2.6*s,alpha:u*ca,cols:{core:'#fff',main:cols.main,deep:cols.deep},pieces:4,front:t*5,seed:4,gap:.3,glow:1.5});for(let i=0;i<4;i++){const an=i/4*TAU+t*5;leaf(c,Math.cos(an)*(R+8*s),Y+Math.sin(an)*(R+8*s),an,6*s,cols.main,u*ca);}
  if(u>.8)sparkle4(c,0,Y,12*s*(u-.8)/.2,1,'#ffffff');}
 if(t>=AIM&&te<.25){const u=clamp((t-AIM)/F),x=te<0?lerp(-180*s,0,u):lerp(0,230*s,out3(clamp(te/.14))),fade=1-clamp((te-.1)/.15);
  c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(x-110*s,0,x,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(1,rgba('#ffffff',.9*fade));c.fillStyle=g;c.beginPath();c.moveTo(x-110*s,Y);c.lineTo(x-16*s,Y-3*s);c.lineTo(x-16*s,Y+3*s);c.fill();c.restore();leafArrow(c,x,Y,0,40*s,s,cols,fade,1.6);}
 if(te>=0){if(te<.06)flash(c,0,Y,40*s,'#ffffff',1-te/.06);c.globalAlpha=1;ring(c,0,Y,(14+70*out3(clamp(te/.3)))*s,3*s,cols.main,1-clamp(te/.3),.9);
  // 균열이 터짐: 꺾인 흰 금이 사방으로 뻗었다 사라짐
  if(te<.3){const a=1-in2(te/.3);for(let i=0;i<7;i++){const an=i/7*TAU+hash(i,131)*.5,L=(30+34*hash(i,132))*s*out3(clamp(te/.06)),k1=an+(hash(i,133)-.5)*.9,m=[Math.cos(an)*L*.5,Y+Math.sin(an)*L*.5],e=[m[0]+Math.cos(k1)*L*.5,m[1]+Math.sin(k1)*L*.5];c.save();c.strokeStyle=`rgba(10,6,14,${.8*a})`;c.lineWidth=3.2*s;c.lineJoin='miter';c.beginPath();c.moveTo(0,Y);c.lineTo(...m);c.lineTo(...e);c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.1*s;c.beginPath();c.moveTo(0,Y-1.5*s);c.lineTo(m[0],m[1]-1.5*s);c.lineTo(e[0],e[1]-1.5*s);c.stroke();c.restore();}}
  leafPop(c,0,Y,s,cols,te,{n:9,k:1.1,dir:0});}
 return {sq:te>=0&&te<.08?.07:0,push:te>=0?8*s*(1-clamp(te/.3)):0};}
function boomShape(c,x,y,sz,rot,cols,a){if(a<=0)return;c.save();c.translate(x,y);c.rotate(rot);[[-.75,1],[.75,-1]].forEach(([an])=>{brushStroke(c,[[0,0],[Math.cos(an)*sz,Math.sin(an)*sz]],{w:sz*.34,alpha:a,cols:{core:'#ffffff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.3,core:.6,glow:1.5});});c.restore();}
function cutMark(c,x,y,rot,L,s,cols,v){if(v<0||v>.6)return;const k=clamp(v/.04),a=v<.12?1:1-in2((v-.12)/.48);c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=rgba(dark(cols.deep,.2),.9*a);c.beginPath();c.moveTo(-L*k,0);c.quadraticCurveTo(0,-2.2*s,L*k,0);c.quadraticCurveTo(0,2.2*s,-L*k,0);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(v<.1?'#ffffff':cols.main,a);c.lineWidth=(v<.1?2.4:1.1)*s;c.beginPath();c.moveTo(-L*k*1.1,0);c.lineTo(L*k*1.1,0);c.stroke();c.restore();}
function coBoom(c,t,s,cols){const T0=.06,D=.6,C=[-10*s,-24*s],rx=150*s,ry=36*s;if(t<T0)return {};
 // 쿠일레인 안바르(단일 80% · 균열 1): 부메랑이 위로 돌아 나가며 한 번, 아래로 돌아오며 한 번 벰 → 균열 표식
 const pos=tt=>{const g=Math.PI-clamp((tt-T0)/D)*TAU;return [C[0]+Math.cos(g)*rx,C[1]-Math.sin(g)*ry];},u=(t-T0)/D,fade=u<1?1:1-clamp((t-T0-D)/.15),h1=T0+D*.26,h2=T0+D*.74;
 if(fade>0){const P=tailPts(pos,T0,Math.min(t,T0+D),.11,18);if(Math.hypot(P[0][0]-P[18][0],P[0][1]-P[18][1])>10*s){calli(c,P,{w:13*s,alpha:.5*fade,ink:true,inkCol:dark(cols.deep,.35),peak:.85,split:.45,bristles:5,seed:141});calli(c,P,{w:11*s,alpha:fade,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.85,split:.45,bristles:5,seed:141,core:.65,glow:1.6,solid:true});}
  const p=pos(Math.min(t,T0+D));boomShape(c,p[0],p[1],22*s,t*30,cols,fade);}
 cutMark(c,0,-58*s,-.1,34*s,s,cols,t-h1);cutMark(c,0,10*s,.12,34*s,s,cols,t-h2);
 leafPop(c,0,-58*s,s,cols,t-h1,{n:4,k:.7,dir:0});leafPop(c,0,10*s,s,cols,t-h2,{n:4,k:.7,dir:Math.PI});crackMark(c,0,-24*s,s,t-h2-.06,{n:1,seed:11});
 return {sq:(t>h1&&t<h1+.05)||(t>h2&&t<h2+.05)?.04:0};}
function coVolley(c,t,s,cols){let sq=0;const an=1.05,ca=Math.cos(an),sa=Math.sin(an);
 // 숲의 일제사격(전체 100%): 화살 다섯이 위에서 비스듬히 전장에 꽂힘
 const VX=[-34,-128,62,-82,118],VT=[.06,.09,.17,.2,.29];
 // 배치 · 박자 불규칙
 for(let i=0;i<5;i++){const t0=VT[i]+.02*hash(i,152),x1=(VX[i]+(hash(i,151)-.5)*14)*s,onT=Math.abs(x1)<24*s,y1=onT?-28*s:GY(s),v=t-t0;if(v<0)continue;
  if(v<.1){const u=v/.1,d=240*s*(1-u),x=x1-ca*d,y=y1-sa*d;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.8);c.lineWidth=2*s;c.beginPath();c.moveTo(x-ca*70*s,y-sa*70*s);c.lineTo(x,y);c.stroke();c.restore();leafArrow(c,x,y,an,34*s,s,cols,1,1.1);}
  else{const w=v-.1,wob=Math.sin(w*60)*Math.exp(-9*w)*.2;leafArrow(c,x1-ca*4*s,y1-sa*4*s,an+wob,34*s,s,cols,1-clamp((w-.4)/.15),1.1);if(w<.05)flash(c,x1,y1,18*s,'#ffffff',1-w/.05);c.globalAlpha=1;leafPop(c,x1,y1,s,cols,w,{n:5,k:.8,dir:-Math.PI/2});if(!onT&&w<.3)ring(c,x1,y1,(6+34*out3(w/.3))*s,1.8*s,cols.main,1-w/.3,.25);if(onT&&w<.06)sq=.06;}}
 return {sq};}
function vine(c,x,s,cols,k,a,seed){if(k<=0||a<=0)return;const y=GY(s),P=[];for(let i=0;i<=30;i++){const u=i/30*k;P.push([x+Math.sin(u*TAU*1.5+seed)*16*s*(1-.3*u),y-u*96*s]);}
 calli(c,P,{w:9*s,alpha:.5*a,ink:true,inkCol:dark(cols.deep,.4),peak:.2,split:.6,bristles:4,seed:seed+160});calli(c,P,{w:6.5*s,alpha:a,cols:{main:cols.main,deep:cols.deep,core:mixW(cols.main,.6)},peak:.2,split:.6,bristles:4,seed:seed+160,core:.5,glow:1.3,solid:true});
 for(let j=1;j<=4;j++){const uu=j/5;if(uu>k)break;const q=P[Math.min(30,Math.round(uu/k*30))];leaf(c,q[0]+(j%2?9:-9)*s,q[1],j%2?-.5:Math.PI+.5,7*s,j%2?cols.main:cols.deep,a);}}
function coUlt(c,t,s,cols){const T0=.08,D=.72,C=[0,-14*s],rx=188*s,ry=62*s;
 // 「쿠일레인 안바르 · 귀환」(방향 유지): 큰 부메랑이 적 쪽을 한 바퀴 → 덩굴이 차례로 솟음 → 퍼지는 고리
 const pos=tt=>{const g=Math.PI-clamp((tt-T0)/D)*TAU;return [C[0]+Math.cos(g)*rx,C[1]-Math.sin(g)*ry];},fade=t<T0+D?1:1-clamp((t-T0-D)/.2);
 const va=1-clamp((t-1.25)/.25);const VN=[[-88,.44],[-52,.58],[-20,.4],[14,.51],[38,.63],[70,.47]];VN.forEach(([x,at],i)=>vine(c,(x+(hash(i,171)-.5)*10)*s,s,cols,out3(clamp((t-at)/(.26+.1*hash(i,172))))*(.7+.55*hash(i,174)),va,i*2.1+hash(i,173)*3));
 if(t>T0&&fade>0){const P=tailPts(pos,T0,Math.min(t,T0+D),.14,22);if(Math.hypot(P[0][0]-P[22][0],P[0][1]-P[22][1])>10*s){calli(c,P,{w:21*s,alpha:.5*fade,ink:true,inkCol:dark(cols.deep,.35),peak:.85,split:.45,bristles:6,seed:171});calli(c,P,{w:17*s,alpha:fade,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.85,split:.45,bristles:6,seed:171,core:.7,glow:1.7,solid:true});}
  const p=pos(Math.min(t,T0+D));boomShape(c,p[0],p[1],30*s,t*26,cols,fade);}
 const h1=T0+D*.25,h2=T0+D*.75;cutMark(c,0,-74*s,-.05,46*s,s,cols,t-h1);cutMark(c,0,46*s,.05,46*s,s,cols,t-h2);
 const rv=t-.98;if(rv>0){[0,.07].forEach((d,i)=>{const v=rv-d;if(v<0||v>.5)return;ring(c,0,GY(s),(60+220*out3(v/.5))*s,(6-5*v/.5)*s,i?cols.main:'#ffffff',1-in2(v/.5),.26);});if(rv<.08)flash(c,0,0,90*s,cols.main,.5*(1-rv/.08));c.globalAlpha=1;leafPop(c,0,-10*s,s,cols,rv,{n:16,k:1.6});}
 return {sq:(t>h1&&t<h1+.06)||(t>h2&&t<h2+.06)?.06:rv>0&&rv<.08?.08:0};}

B1.push(
 {who:'두린',col:'fire',items:[['불꽃 습작 A','구멍이 파먹는 덩어리 방식 · 일반 불(주황 · 노랑) — 큰 것 · 작은 것 · 날아가는 것 · 한 번 터지는 것',fStudy(TF_FIRE)],['불꽃 습작 B','같은 방식 · 두린 흑염 색',fStudy(TF_DURIN)],['용의 발톱','단일 100% — 세 갈래 발톱 · 할퀸 자국에서 불꽃이 피어오름',dClaw],['흑염의 날개','전체 60% · 덱에 불티 — 세로로 선 불의 벽이 옆으로 쓸고 감 + 가로 스피드라인, 불티 한 점이 덱으로',dWing],['잿빛 소나기','전체 60% — 불규칙한 간격으로 불티가 떨어져 작게 솟음',dCinder],['낙성의 불길','전체 180% · 불티 생성 — 검은 심을 품은 불덩이 낙하 · 무거움',dComet],['타다 남은 불티','전체 30% · 균열 1 — 발밑에서 불이 일어나 잠깐 탐',dEmber],['용광로의 맥동','전체 45% · 다음 카드 비용 -1 — 검은 심이 두 번 뛰고 불 파동이 훑음',dFurnace],['공명하는 손','전체 45% · 연계 — 검은 불 손가락이 덮어 누르고 한 번 더 울림',dHand],['필살기 (시안)','게임 빌드 날개 → 불기둥 → 검은 심 폭발',dUlt]]},
 {who:'야호다',col:'jah',items:[['기습','단일 100% — 짧고 굵은 발차기 셋 · 가벼움',jKick],['독 묻은 다트','단일 110% · 균열 2 — 작은 바늘 → 독 얼룩 · 균열',jDart],['필살기 (시안)','지원 — 맞물려 도는 톱니 + 분홍 · 청록 기운 (과녁 = 야호다 자신)',jUlt]]},
 {who:'시틀라리',col:'obs',items:[['흑요석 파편','단일 100% — 곧게 날아가는 각진 조각 · 별 가루 꼬리',ctShard],['흑요석 비','전체 60% · 맞힌 적마다 회복 — 불규칙한 조각 비 → 금빛 별이 아군 쪽으로',ctRain],['필살기 (시안)','지원 · 전장 전체(일루가와 같은 빛 층) — 위에서 푸른 밤빛 → 아군 쪽에 별빛이 천천히 내려앉음',ctUlt]]},
 {who:'콜레이',col:'dendro',items:[['가시 화살','단일 40% · 균열 1 — 작고 빠른 화살 · 가벼움',coThorn],['덤불 사격','단일 100% — 짧은 풀빛 꼬리 · 흩날리는 잎',coShot],['쿠일레인 안바르','단일 80% · 균열 1 — 부메랑이 나가며 한 번, 돌아오며 한 번',coBoom],['약점 간파','단일 120% · 균열마다 +15% — 균열을 꿰뚫어 터뜨림',coWeak],['숲의 일제사격','전체 100% — 화살 다섯이 비스듬히 꽂힘',coVolley],['필살기 (시안)','큰 부메랑 한 바퀴 → 덩굴 → 퍼지는 고리',coUlt]]});
