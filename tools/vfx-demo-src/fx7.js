// ===== 묶음 4 · 5: 파트너 · 적(심연 · 천공) · 공용 =====
// 지켜 온 규칙: 화면 전체 번쩍임 없음 · 베기는 굵은 흰 심지 + 필압 · 안쪽 톱니 없음 · 투사체는 곧게(던지기 · 도약 · 유도만 곡선)
// 내려찍기의 원형 파동은 땅에서 · 여럿은 불규칙하게 · 불은 「구멍이 파먹는 덩어리」 · 꼬리는 그라데이션으로 비침 · 카드 효과(단일 / 전체 · 균열 · 보호막 · 회복 · 뽑기)를 보이게
Object.assign(COLORS,{
 storm:{core:'#f2f0ff',main:'#8c7cff',deep:'#3a2ab0',spark:'#d8d0ff'},venom:{core:'#f0ffe0',main:'#4ff08a',deep:'#0c8a3e',spark:'#d6ff6a'},
 water:{core:'#ffffff',main:'#5fc8ff',deep:'#1a5fd0',spark:'#ffd36a'},geo:{core:'#fff8da',main:'#ffcf4a',deep:'#c07a10',spark:'#fff0a0'},
 bloom:{core:'#fbffe6',main:'#c8f54a',deep:'#4fa818',spark:'#ffffff'},soul:{core:'#f6eaff',main:'#9a7cff',deep:'#3b1d8a',spark:'#d8c8ff'},
 electro:{core:'#fbf0ff',main:'#c08cff',deep:'#5a24b8',spark:'#f0d8ff'},bunny:{core:'#fff1d8',main:'#ff9a3a',deep:'#d0561a',spark:'#ffd06a'},
 wind:{core:'#f0fffd',main:'#5ff0d6',deep:'#14907e',spark:'#c8fff4'},abyss:{core:'#ffe6fb',main:'#d24ad0',deep:'#4a0e66',spark:'#ff9bf0'},
 holy:{core:'#fffdf0',main:'#ffe08a',deep:'#c58a25',spark:'#fff4c4'},party:{core:'#ffffff',main:'#9fe3ff',deep:'#3a7fd0',spark:'#e6f8ff'}});
// 주황 · 노랑 불티(두린이 아닌 불)
function embers(c,x,y,s,v,{n=10,k=1,up=true,seed=70}={}){if(v<0)return;for(let i=0;i<n;i++){const an=up?-Math.PI/2+(hash(i,seed)-.5)*2.4:hash(i,seed)*TAU,sp=(120+160*hash(i,seed+1))*k*s,d=(1-Math.exp(-4*v))/4,px=x+Math.cos(an)*sp*d+Math.sin(v*7+i)*4*s,py=y+Math.sin(an)*sp*d-40*s*v,a=1-clamp((v-.2-.15*hash(i,seed+2))/.3);if(a<=0)continue;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=i%3?'#ffb04a':'#fff1a8';c.translate(px,py);c.rotate(an);c.beginPath();c.ellipse(0,0,(3+3*hash(i,seed+3))*k*s*a,1.1*s,0,0,TAU);c.fill();c.restore();}}
const TF_WATER={out0:'#9fe2ff',out1:'#2a78e0',in1:'#d8f4ff',in2:'#ffffff',glow:'#3fa0ff'};
const TF_SOUL={out0:'#c4a8ff',out1:'#5a34c8',in1:'#e6dcff',in2:'#ffffff',glow:'#8a5cff'};
const TF_ABYSS={out0:'#e05ae0',out1:'#5a1478',in1:'#ff9bf0',in2:'#14051e',glow:'#b030c0'};
const TF_HOLY={out0:'#fff0b0',out1:'#e0a030',in1:'#fffbe6',in2:'#ffffff',glow:'#ffd060'};
const HEAD=-62,CHEST=-22; // 과녁(허수아비)의 머리 · 가슴 높이
// ── 공용 도구 ──
// 베기 호(굵은 흰 심지 + 먹 받침 + 필압). G 타원 위 th0 → th1 로 그어지고 꼬리부터 먹혀 사라짐
function slashArc(c,te,s,cols,G,th0,th1,{w=20,life=.32,seed=1,ink=true,core=.75}={}){if(te<0||te>life)return;const rot=out3(clamp(te/.09)),th=th0+(th1-th0)*rot,eat=in2(clamp((te-.05)/(life*.62))),Ra=1-in2(clamp((te-life*.55)/(life*.45)));
 const a0=th0+(th-th0)*eat;if(Math.abs(th-a0)<.08||Ra<=0)return;const P=arcP(G,a0,th,40);
 if(ink)calli(c,arcP(G,a0,th,40,.94),{w:w*1.15*s,alpha:.5*Ra,ink:true,inkCol:dark(cols.deep,.3),peak:.82,split:.45,bristles:3,seed});
 calli(c,P,{w:w*s,alpha:Ra,cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.82,split:.45,bristles:5,seed,core,glow:1.6,solid:true});}
// 땅에서 퍼지는 파동(내려찍기 전용)
function groundShock(c,x,s,cols,v,{k=1,life=.45}={}){if(v<0||v>life)return;const u=v/life;ring(c,x,GY(s),(24+150*k*out3(u))*s,(5-4*u)*k*s,cols.main,1-in2(u),.22);}
// 아군 쪽으로 돌아가는 빛점(회복 · 보호막 · 뽑기 표시): to 는 아군(왼쪽) 또는 손패(왼쪽 아래)
function moteBack(c,s,v,from,{to=[-215,-60],col='#ffe6a6',life=.5,k=1}={}){if(v<0||v>life)return;const u=out3(v/life),A=[from[0]*s,from[1]*s],B=[to[0]*s,to[1]*s],M=[(A[0]+B[0])/2,Math.min(A[1],B[1])-70*s],p=qb(A,M,B,u),q=qb(A,M,B,Math.max(0,u-.1));
 brushStroke(c,[q,p],{w:3*k*s,alpha:.9,cols:{core:'#fff',main:col,deep:col},head:'sharp',tail:'sharp',belly:.8,glow:1.5});flash(c,p[0],p[1],10*k*s,col,.8);c.globalAlpha=1;sparkle4(c,p[0],p[1],7*k*s,1,'#ffffff');}
// 퍼지며 사라지는 빛무리: 떠오르면서 바깥으로 계속 번져 나가고, 되돌아오지 않음(v 는 늘 증가하는 시간)
function spreadMotes(c,x,y,s,col,v,{n=16,R=60,seed=1,life=1,rise=130}={}){if(v<0)return;for(let i=0;i<n;i++){const b=hash(i,seed)*.35,w=v-b,lf=life*(.6+.5*hash(i,seed+1));if(w<0||w>lf)continue;const u=w/lf,dir=(hash(i,seed+2)-.5)*2,px=x+dir*R*.5*s+dir*R*1.1*s*out3(u)+Math.sin(w*4+i)*4*s,py=y-(6+20*hash(i,seed+3))*s-rise*s*out3(u)*(.6+.6*hash(i,seed+4)),aa=Math.min(1,u/.12)*(1-in2(u)),r=(2.6+3*hash(i,seed+5))*s*(1+.5*u);
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(px,py,0,px,py,r*2.2);g.addColorStop(0,`rgba(255,255,255,${aa})`);g.addColorStop(.4,rgba(mixW(col,.5),.5*aa));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(px,py,r*2.2,0,TAU);c.fill();c.restore();}}
// 아군 보호막(반구): 붓 테두리 몇 조각 + 가운데가 비치는 막
const DOME_Y=1.95; // 보호막 높이 = 폭 × 1.95 → 머리까지 감쌈
// 보호막 외곽: 옆면은 살짝 불룩한 세로선, 윗부분은 반지름 r 의 반원(둥근 지붕). u=0 왼쪽 밑동 → .5 꼭대기 → 1 오른쪽 밑동
function domePt(cy,r,u){const h=r*DOME_Y,side=h-r,L=side*2+Math.PI*r,d=u*L;if(d<side){const k=d/side;return [-r*(1+.04*Math.sin(Math.PI*k)),cy-side*k];}if(d<side+Math.PI*r){const an=Math.PI+(d-side)/r;return [Math.cos(an)*r,cy-side+Math.sin(an)*r];}const k=(d-side-Math.PI*r)/side;return [r*(1+.04*Math.sin(Math.PI*k)),cy-side*(1-k)];}
function domePath(c,cy,r){c.beginPath();for(let i=0;i<=48;i++){const p=domePt(cy,r,i/48);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.closePath();}
const domeArc=(cy,r,u0,u1,n=18)=>{const P=[];for(let i=0;i<=n;i++)P.push(domePt(cy,r,u0+(u1-u0)*i/n));return P;};
function shieldDome(c,s,cols,v,{life=.9,R=88,y0=null,crack=0}={}){if(v<0||v>life)return;const g=out3(clamp(v/.12)),a=1-in2(clamp((v-life*.6)/(life*.4))),cy=y0==null?GY(s)-4*s:y0,r=R*s*(.85+.15*g);
 c.save();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(0,cy-r*.5,r*.3,0,cy-r*.5,r*DOME_Y);rg.addColorStop(0,rgba(cols.main,0));rg.addColorStop(.55,rgba(cols.main,.12*a));rg.addColorStop(1,rgba(cols.core,.32*a));c.fillStyle=rg;domePath(c,cy,r);c.fill();c.restore();
 for(let i=0;i<3;i++){const u0=.03+i*.33+hash(i,4)*.04;calli(c,domeArc(cy,r,u0,u0+.24+.04*hash(i,5)),{w:5*s,alpha:a*g,cols:{main:cols.main,deep:cols.deep,core:'#ffffff'},peak:.5,split:.3,bristles:3,seed:i+40,core:.55,glow:1.4,solid:true});}
 ring(c,0,cy,r*.98,2.4*s,cols.main,.7*a*g,.2);}
// 장막(적의 껍질) 깨짐: 각진 유리 조각이 아래로 떨어지며 사라짐(빙글빙글 날리지 않음) + 기절 별
function wardBreak(c,s,cols,v,{R=70,cy=CHEST}={}){if(v<0||v>.9)return;const a=1-clamp(v/.6);if(v<.06){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',1-v/.06);c.lineWidth=3*s;c.beginPath();c.ellipse(0,cy*s,R*s,R*1.15*s,0,0,TAU);c.stroke();c.restore();}
 for(let i=0;i<14;i++){const an=i/14*TAU+hash(i,7)*.3,d=R*s*(1+.25*v),x=Math.cos(an)*d,y=cy*s+Math.sin(an)*d*1.15+260*s*v*v*(.6+.6*hash(i,8)),L=(10+8*hash(i,9))*s;if(a<=0)break;
  c.save();c.translate(x,y);c.rotate(an+Math.PI/2+.3*(hash(i,10)-.5));c.globalAlpha=a;c.fillStyle=rgba(cols.main,.55);c.beginPath();c.moveTo(-L*.5,0);c.lineTo(0,-L*.35);c.lineTo(L*.5,0);c.lineTo(0,L*.4);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1*s;c.stroke();c.restore();}
 const sv=v-.18;if(sv>0&&sv<.7){const sa=1-clamp((sv-.5)/.2);for(let i=0;i<3;i++){const an=sv*5+i*TAU/3;sparkle4(c,Math.cos(an)*26*s,(HEAD-34)*s+Math.sin(an)*7*s,6*s,sa,'#fff4c4');}}}
// 조준점: 고리가 조여들고 네 눈금이 박힘
function aimMark(c,x,y,s,cols,v,{life=1.2}={}){if(v<0||v>life)return;const g=out3(clamp(v/.2)),a=1-in2(clamp((v-life*.75)/(life*.25))),R=(52-24*g)*s;
 brushRing(c,x,y,R,1,{w:2.6*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},pieces:4,front:v*1.5,seed:5,gap:.35,glow:1.4});
 for(let i=0;i<4;i++){const an=i*Math.PI/2+.785;brushStroke(c,[[x+Math.cos(an)*(R+10*s),y+Math.sin(an)*(R+10*s)],[x+Math.cos(an)*(R-3*s),y+Math.sin(an)*(R-3*s)]],{w:3*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.main},head:'soft',tail:'sharp',belly:.3,glow:1.2});}
 if(g>.95&&v<.3)sparkle4(c,x,y,9*s*(1-(v-.2)/.1),1,'#ffffff');}
// 정신 공격 표시(심연 · 천공 공용): 머리로 스며드는 일그러진 물결 + 짧은 글리치 줄
function mindHit(c,s,cols,v,{k=1}={}){if(v<0||v>.7)return;const a=1-in2(clamp(v/.7));for(let i=0;i<3;i++){const u=clamp((v-i*.07)/.4);if(u<=0||u>=1)continue;const r=(70-56*u)*k*s;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,(1-u)*.9*a);c.lineWidth=(2.6-1.4*u)*s;c.beginPath();
  for(let q=0;q<=40;q++){const an=q/40*TAU,rr=r*(1+.08*Math.sin(an*6+v*20+i));q?c.lineTo(Math.cos(an)*rr,HEAD*s+Math.sin(an)*rr*.7):c.moveTo(Math.cos(an)*rr,HEAD*s+Math.sin(an)*rr*.7);}c.closePath();c.stroke();c.restore();}
 const fr=Math.floor(v*20);for(let i=0;i<5;i++){if(hash(i,fr)<.45)continue;const y=(HEAD-18+hash(i,fr+3)*60)*s,w=(14+30*hash(i,fr+4))*s,x=(hash(i,fr+5)-.5)*60*s;c.save();c.globalAlpha=.75*a;c.fillStyle=i%2?cols.main:'#14051e';c.fillRect(x-w/2,y,w,(1.5+2*hash(i,fr+6))*s);c.restore();}}
// 곧게 날아가는 투사체 공용(위치 함수 · 각도)
const lineFly=(A,B,T0,F)=>tt=>{const u=clamp((tt-T0)/F);return [lerp(A[0],B[0],u),lerp(A[1],B[1],u)];};

// ══════════ 파트너 ══════════
// 바르카(로엔 지원): 적 하나면 단일 24% 강타, 여럿이면 전체 16% · 뽑기 1 — 대검을 휘둘러 **초승달 검격이 앞으로 빠르게 날아감** → 관통하며 바람 결
function pVarka(c,t,s,cols){const T0=.1,F=.2,HIT=T0+F*.55,te=stopT(t,HIT,.12);
 if(t<T0+.04){const u=clamp(t/T0);slashArc(c,t-.0,s,cols,{cx:-170*s,cy:-30*s,rx:44*s,ry:80*s,tilt:0},-1.9,1.3,{w:16,life:.22,seed:62});}
 const tt=te<0?t:HIT+te;if(tt>=T0&&tt<T0+F+.12){const u=clamp((tt-T0)/F),x=lerp(-160,240,u)*s,a=1-in2(clamp((tt-T0-F)/.12)),G={cx:x-62*s,cy:-20*s,rx:78*s,ry:104*s,tilt:0};
  // 꼬리: 지나온 길에 바람 결(그라데이션으로 사라짐)
  for(let i=0;i<5;i++){const y=(-110+i*48+(hash(i,63)-.5)*14)*s,L=(80+60*hash(i,64))*s;inkSpeed(c,x-30*s-L/2,y,0,L,(3+3*hash(i,65))*s,a*.6);}
  calli(c,arcP(G,-1.45,1.45,40,.92),{w:30*s,alpha:.5*a,ink:true,inkCol:'#0b2a26',peak:.5,split:.3,bristles:3,seed:66});
  calli(c,arcP(G,-1.45,1.45,40),{w:26*s,alpha:a,cols:{main:mixW(cols.main,.35),deep:cols.main,core:'#ffffff'},peak:.5,split:.3,bristles:5,seed:66,core:.78,glow:1.8,solid:true});}
 if(te<0)return {};
 if(te<.05)flash(c,0,CHEST*s,40*s,cols.main,1-te/.05);c.globalAlpha=1;
 if(te<.5){const a=1-in2(te/.5);c.save();c.rotate(-.05);c.fillStyle=rgba('#0b2a26',.85*a);c.beginPath();c.moveTo(-4*s,-100*s);c.quadraticCurveTo(4*s,CHEST*s,-2*s,60*s);c.quadraticCurveTo(-8*s,CHEST*s,-4*s,-100*s);c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',a*(te<.1?1:.5));c.lineWidth=1.4*s;c.beginPath();c.moveTo(-3*s,-100*s);c.quadraticCurveTo(2*s,CHEST*s,-2*s,60*s);c.stroke();c.restore();}
 leafPop(c,0,CHEST*s,s,{main:cols.main,deep:cols.deep},te,{n:6,k:.8,dir:0});
 return {sq:te<.08?.07:0,push:te<.16?10*s*(1-te/.16):0,shake:[Math.exp(-9*te)*Math.sin(te*80)*4*s,0]};}
// 알베도(두린 지원): 보호막 · 두린 공격 카드 뽑기 — 순서: 발밑 태양화 → 보호막 → 빛무리가 올라옴(과녁 = 아군)
function pAlbedo(c,t,s,cols){const y=GY(s),bl=out3(clamp((t-.03)/.28)),fa=1-in2(clamp((t-1.2)/.3));if(fa<=0)return {};
 c.save();c.translate(0,y);c.scale(1,.3);for(let j=0;j<2;j++)for(let i=0;i<6;i++){const an=i/6*TAU+t*.6+j*.52,L=(70-j*26)*s*bl;brushStroke(c,[[Math.cos(an)*10*s,Math.sin(an)*10*s],[Math.cos(an)*L*.55+Math.cos(an+1.57)*L*.18,Math.sin(an)*L*.55+Math.sin(an+1.57)*L*.18],[Math.cos(an)*L,Math.sin(an)*L]],{w:(16-j*5)*s,alpha:.85*fa,cols:{core:'#fff',main:j?'#fff0a0':cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.6,glow:1.4});}
 c.restore();flash(c,0,y-6*s,40*s*bl,cols.main,.45*fa);c.globalAlpha=1;
 shieldDome(c,s,cols,t-.36,{life:1.05});
 spreadMotes(c,0,y,s,cols.main,t-.62,{n:18,R:60,seed:1700,life:.85});return {};}
// 플린스(일루가 지원): 단일 250% · 일루가 보호막 — 굵은 번개 창 셋이 하나씩 꽂히고, 꽂힐 때마다 위에서 번개가 그 창에 내리침. 가운데 창이 과녁
function lance(c,x,y,ang,L,W,a,cols){if(a<=0)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=a;
 // 실루엣: 긴 자루 + 나뭇잎꼴 날 + 날밑. 먹색 몸통에 보랏빛 테 · 흰 날등
 c.fillStyle=cols.deep;c.beginPath();c.moveTo(0,0);c.lineTo(-W*.9,-L*.2);c.lineTo(-W*.17,-L*.24);c.lineTo(-W*.17,-L);c.lineTo(W*.17,-L);c.lineTo(W*.17,-L*.24);c.lineTo(W*.9,-L*.2);c.closePath();c.fill();
 c.strokeStyle=cols.main;c.lineWidth=Math.max(1,W*.12);c.lineJoin='miter';c.stroke();
 c.globalCompositeOperation='lighter';c.strokeStyle='#ffffff';c.lineWidth=Math.max(.8,W*.12);c.beginPath();c.moveTo(0,-L*.03);c.lineTo(0,-L*.2);c.stroke();c.strokeStyle=rgba(cols.main,.9);c.lineWidth=W*.2;c.beginPath();c.moveTo(-W*1.3,-L*.26);c.lineTo(W*1.3,-L*.26);c.stroke();c.restore();}
function pFlins(c,t,s,cols){let sq=0,sh=0;const SP=[[.05,-82,.38],[.2,6,.3,1],[.33,90,.45]];
 SP.forEach(([t0,x,an,main],i)=>{const ca=Math.sin(an),cb=Math.cos(an),y1=GY(s)+4*s,x1=x*s,v=t-t0,F=.06,L=(main?175:145)*s,W=(main?17:13)*s;if(v<0)return;
  if(v<F){const u=v/F,hy=lerp(-230*s,y1,u),hx=x1-ca*(y1-hy)/cb;lance(c,hx,hy,an,L,W,1,cols);return;}
  const w=v-F,a=1-clamp((w-.55)/.25);if(a<=0)return;lance(c,x1,y1,an,L,W,a,cols);
  // 꽂히면 위에서 번개가 그 창으로
  // 낙뢰(강하게): 굵은 본줄기 + 갈래 둘, 1~2프레임마다 모양이 바뀌며 깜빡임 → 점선으로 끊겨 사라짐. 가는 필압 스파크 선이 둘레로
  if(w<.24){const ba=w<.12?1:1-(w-.12)/.12,fr=Math.floor(w*30),tip=[x1,y1-2*s],top=[x1+(hash(i,85)-.5)*50*s,-240*s];
   if(fr%3!==2||w<.06){bolt(c,top[0],top[1],tip[0],tip[1],s,cols,{w:(main?15:11)*ba,seed:86+i*7+fr,a:ba,dash:w>.12?.35:0});
    [[.45,-1],[.65,1]].forEach(([u,d],j)=>{const p=[lerp(top[0],tip[0],u),lerp(top[1],tip[1],u)];bolt(c,p[0],p[1],p[0]+d*(40+20*hash(j,fr))*s,p[1]+(50+30*hash(j+3,fr))*s,s,cols,{w:(main?5:4)*ba,seed:90+j+fr,a:ba*.85});});}
   if(w<.07)flash(c,tip[0],tip[1],(main?70:50)*s,'#d8d0ff',.9*(1-w/.07));c.globalAlpha=1;sparkLines(c,tip[0],tip[1],s,cols,w,{n:main?12:8,R:main?110:80,life:.3,seed:350+i});}
  if(w<.05)flash(c,x1,y1,(main?42:26)*s,cols.main,1-w/.05);c.globalAlpha=1;zapCrawl(c,x1,y1-10*s,s,cols,w,{n:main?5:3,R:main?40:26,life:.55});boltGround(c,x1,s,cols,w,main?.9:.6);
  if(w<.1){sq=Math.max(sq,main?.1:.05);sh=Math.max(sh,main?1:.6);}});
 return {sq,shake:sh?[Math.sin(t*90)*5*sh*s,Math.sin(t*110)*7*sh*s]:0};}
// 네페르(야호다 지원): 단일 17% · 균열 2 · 뽑기 2 — 크게 돌려차기 한 방(사막의 독 기운) → 균열 둘
function pNefer(c,t,s,cols){const HIT=.2,te=stopT(t,HIT,.27),G={cx:-24*s,cy:-10*s,rx:118*s,ry:62*s,tilt:-.35};
 slashArc(c,te+.12,s,cols,G,-2.7,.35,{w:34,life:.4,seed:96});
 if(te<0)return {};if(te<.06)flash(c,10*s,CHEST*s,52*s,cols.main,1-te/.06);c.globalAlpha=1;
 if(te<.16){const a=1-te/.16;for(let j=0;j<4;j++){const an=-.3+(j-1.5)*.5,L=(34+18*hash(j,97))*s*out3(clamp(te/.03));brushStroke(c,[[20*s,CHEST*s],[20*s+Math.cos(an)*L,CHEST*s+Math.sin(an)*L]],{w:8*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.2,glow:1.3,pow:.6});}}
 crackMark(c,0,(HEAD+6)*s,s,te-.1,{n:2,seed:13});
 return {sq:te<.1?.09:0,push:te<.2?12*s*(1-te/.2):0,shake:[Math.exp(-9*te)*Math.sin(te*80)*5*s,0]};}
// 말라니(키니치 · 추적): 전체 120% · 추적흔 3 · 카드 생성 — 상어가 곧장 튀어나가 도약 → 내리꽂혀 큰 물기둥 하나
function pMualani(c,t,s,cols){const y=GY(s),HIT=.3,te=stopT(t,HIT,.27);
 if(t<HIT){const u=clamp(t/HIT),A=[-190*s,y-20*s],B=[0,y-6*s],x=lerp(A[0],B[0],u),yy=lerp(A[1],B[1],u)-Math.sin(u*Math.PI)*140*s,an=Math.atan2(-Math.cos(u*Math.PI)*140*s*Math.PI+(B[1]-A[1]),(B[0]-A[0]));
  toonFire(c,x,yy,t,{W:9*s,H:70*s,ang:upAng(an+Math.PI),seed:31,pal:TF_WATER,long:true,glow:.25});
  c.save();c.translate(x,yy);c.rotate(an);c.fillStyle='#163c74';c.beginPath();c.ellipse(0,0,36*s,12*s,0,0,TAU);c.fill();c.fillStyle='#e8f6ff';c.beginPath();c.ellipse(4*s,4*s,25*s,5*s,0,0,TAU);c.fill();c.fillStyle='#163c74';c.beginPath();c.moveTo(-32*s,0);c.lineTo(-50*s,-13*s);c.lineTo(-46*s,0);c.lineTo(-50*s,13*s);c.closePath();c.fill();c.beginPath();c.moveTo(-4*s,-10*s);c.lineTo(6*s,-26*s);c.lineTo(12*s,-10*s);c.fill();c.restore();
  if(t<.06){toonFire(c,-190*s,y+4*s,t,{W:24*s,H:60*s,seed:32,pal:TF_WATER,once:.3,glow:0});}return {};}
 toonFire(c,0,y+4*s,te,{W:62*s,H:240*s,seed:33,pal:TF_WATER,once:.7,glow:.45});groundShock(c,0,s,cols,te,{k:1.4,life:.55});
 for(let i=0;i<18;i++){const an=-Math.PI/2+(hash(i,51)-.5)*2.4,sp=(170+220*hash(i,52))*s,v=te,x=Math.cos(an)*sp*v,yy=y-50*s+Math.sin(an)*sp*v+420*s*v*v,a=1-clamp((v-.25)/.25);if(a<=0)continue;c.save();c.globalAlpha=a;c.fillStyle=i%3?'#bfe9ff':'#ffffff';c.beginPath();c.ellipse(x,yy,(2+2*hash(i,53))*s,(3+3*hash(i,53))*s,an,0,TAU);c.fill();c.restore();}
 return {sq:te<.12?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}
// 카치나(키니치 · 분쇄): 단일 · 장막 파괴 · 균열 2 — 연한 빛깔의 넓적한 돌 드릴이 과녁 앞 땅에 쾅 · 쾅 · 쾅 박힐 때마다 흙 파편이 튐 → 장막이 깨지고 기절 별 · 균열 둘
function drillDown(c,x,tipY,s,a,spin){if(a<=0)return;const W=46*s,L=62*s;c.save();c.translate(x,tipY);c.globalAlpha=a;
 c.fillStyle='#e8c87a';c.beginPath();c.moveTo(0,0);c.lineTo(-W,-L);c.lineTo(W,-L);c.closePath();c.fill();
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(-W,-L);c.lineTo(W,-L);c.closePath();c.clip();c.strokeStyle='#fff3cc';c.lineWidth=7*s;for(let i=-2;i<10;i++){const yy=-(i+spin)*14*s;c.beginPath();c.moveTo(-W,yy-10*s);c.lineTo(W,yy+10*s);c.stroke();}c.restore();
 c.strokeStyle='#b88a3a';c.lineWidth=2*s;c.beginPath();c.moveTo(0,0);c.lineTo(-W,-L);c.lineTo(W,-L);c.closePath();c.stroke();
 c.fillStyle='#c9a35a';c.fillRect(-W*.55,-L-18*s,W*1.1,18*s);c.fillStyle='#f4e2b0';c.fillRect(-W*.55,-L-18*s,W*1.1,4*s);c.restore();}
function pKachina(c,t,s,cols){const y=GY(s),X=-16*s,HITS=[.2,.56,.92],LAST=HITS[2],te=stopT(t,LAST,.27),tt=te<0?t:LAST+te;let sq=0,sh=0;
 // 드릴 높이: 떨어져 박히고 → 살짝 튀었다가 → 다시 박힘
 // 박힌 채 잠깐 버팀 → 천천히 들어 올림 → 잠깐 멈춤 → 빠르게 내리꽂음(무겁게)
 let tip;if(tt<HITS[0])tip=lerp(-230,y/s,in2(tt/HITS[0]));else{let k=0;while(k<2&&tt>=HITS[k+1])k++;const d=tt-HITS[k];if(k<2){const gap=HITS[k+1]-HITS[k],hold=.09,up=gap-.18,slam=.06,H=70;tip=d<hold?y/s:d<hold+up?y/s-H*out3((d-hold)/up):d<gap-slam?y/s-H:y/s-H*(1-in2((d-(gap-slam))/slam));}else tip=y/s;}
 const fa=1-in2(clamp((te-.18)/.2));drillDown(c,X,tip*s+6*s,s,fa,tt*14);
 HITS.forEach((h,i)=>{const v=(i===2?te:t-h);if(v<0||v>.6)return;const k=i===2?1.35:1.05;groundShock(c,X,s,cols,v,{k:.7*k,life:.4});if(v<.05){flash(c,X,y,40*k*s,'#fff0c0',1-v/.05);c.globalAlpha=1;sq=Math.max(sq,.05*k);sh=1;}
  for(let j=0;j<10;j++){const an=-Math.PI/2+(hash(j,610+i)-.5)*2.6,sp=(140+180*hash(j,611+i))*k*s,px=X+Math.cos(an)*sp*v,py=y+Math.sin(an)*sp*v+520*s*v*v,a=1-clamp((v-.3)/.25);if(a<=0||py>y+4*s)continue;const r=(3+4*hash(j,612+i))*k*s;c.save();c.globalAlpha=a;c.translate(px,py);c.rotate(hash(j,613)*3);c.fillStyle=j%3?'#7a5a30':'#c49a50';c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r*.8);c.lineTo(r,0);c.lineTo(0,r*.7);c.closePath();c.fill();c.restore();}});
 if(te>=0){wardBreak(c,s,cols,te);crackMark(c,0,(HEAD+4)*s,s,te-.14,{n:2,seed:17});}else{const w=clamp(t/LAST);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.4+.4*w);c.lineWidth=2.4*s;c.beginPath();c.ellipse(0,CHEST*s,70*s,80*s,0,0,TAU);c.stroke();c.restore();}
 return {sq,shake:sh?[0,Math.sin(t*90)*9*s]:0};}
// 리넷(리니 지원): 보호막 · 버리고 다시 뽑기 — 넓은 바람 띠가 보호막 한가운데 높이를 맴돎(과녁 = 아군)
function pLynette(c,t,s,cols){const fa=1-in2(clamp((t-1.05)/.35));if(fa<=0)return {};shieldDome(c,s,cols,t-.1,{life:1.15,R:86});
 for(let i=0;i<3;i++){const on=out3(clamp((t-.08-i*.08)/.25)),G={cx:0,cy:(GY(s)/s-50+(i-1)*12)*s,rx:(108-i*8)*s,ry:(22-i*3)*s,tilt:(i-1)*.06},a0=t*4.2+i*2.1;
  calli(c,arcP(G,a0,a0+2.8*on,32),{w:(9-i*1.5)*s,alpha:.9*fa*on,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.6,split:.4,bristles:3,seed:120+i,core:.5,glow:1.4,solid:true});}
 return {};}
// 리넷 「깜짝 조수」(리니 능력 연계): 전체 20% — 큰 회오리 하나가 전장 가운데서 한 바퀴
function pLynetteAoe(c,t,s,cols){const v=t-.06;if(v<0||v>.75)return {};const u=v/.75,a=1-in2(clamp((u-.6)/.4)),g=out3(clamp(v/.15));
 for(let j=0;j<4;j++){const G={cx:(j-1.5)*4*s,cy:GY(s)-(12+j*34)*s*g,rx:(46+j*24)*s*g,ry:(10+j*4)*s*g,tilt:-.05+j*.03},a0=v*11+j*1.7;calli(c,arcP(G,a0,a0+3.2,26),{w:(9-j*1.2)*s,alpha:a,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffffff'},peak:.7,split:.4,bristles:3,seed:130+j,core:.5,glow:1.4,solid:true});}
 if(v<.05)flash(c,0,CHEST*s,36*s,cols.main,1-v/.05);c.globalAlpha=1;return {sq:v>.04&&v<.1?.05:0};}
// 타이나리(사이노 지원): 조준점 · 80% 2연타 — 큰 조준 고리가 조여든 뒤, 게임 빌드의 꽃 화살(포물선 궤적 + 줄기를 감는 덩굴) 두 발 → 꽃이 터짐
function pTighnari(c,t,s,cols){let sq=0;aimMark(c,0,CHEST*s,s*1.7,cols,t,{life:1.3});const f=[-185*s,-60*s],to=[0,CHEST*s],FLY=.3;
 [[.22,0,.8],[.32,-22,1.15]].forEach(([T0,off,k],i)=>{const kk0=clamp((t-T0)/FLY),v=t-T0-FLY,P=kk=>[lerp(f[0],to[0],kk),lerp(f[1],to[1],kk)-Math.sin(Math.PI*kk)*(120+off)*s+off*s*.3*Math.sin(Math.PI*kk)];
  if(t<T0)return;if(v<0){const pts=[];for(let q=12;q>=0;q--)pts.push(P(Math.max(0,kk0-q*.05)));brushStroke(c,pts,{w:8*s,alpha:1,cols,tail:'soft',head:'sharp',belly:.85,glow:2});
   brushStroke(c,pts.map(([x,y],q)=>{const qq=q/pts.length,a=t*30+q*1.1+off;return [x+Math.cos(a)*12*s*qq,y+Math.sin(a)*12*s*qq];}),{w:3.4*s,alpha:.8,cols:{core:'#f6ffd0',main:'#7fd23a',deep:'#2c6a10'},tail:'soft',head:'soft',belly:.9,glow:1.4});return;}
  if(v>.5)return;const g=out3(clamp(v/.07))*(1-in2(clamp((v-.12)/.38)));for(let p=0;p<5;p++){const an=p/5*TAU+v*2+i;brushStroke(c,[[0,to[1]],[Math.cos(an)*60*k*s*g,to[1]+Math.sin(an)*60*k*s*g]],{w:20*k*s*g,alpha:g,cols,belly:.6,glow:2});}
  if(v<.05)flash(c,0,to[1],60*k*s,'#ffffff',1-v/.05);c.globalAlpha=1;if(v<.06)sq=Math.max(sq,.05*k);});return {sq};}
// 올로룬(시틀라리 지원): 단일 120% · 뽑은 카드 비용만큼 회복 — 보랏빛 영혼 화살이 곧게, 옆으로 혼불 두 가닥이 따라붙음 → 맞으면 혼불이 피어오름 → 회복 빛점이 아군 쪽으로
function pOroron(c,t,s,cols){const T0=.14,F=.12,HIT=T0+F,from=[-185*s,(CHEST-6)*s],to=[0,CHEST*s];if(t<T0){const u=t/T0;flash(c,from[0],from[1],20*s*u,cols.main,.6*u);c.globalAlpha=1;return {};}
 const v=t-HIT;if(v<0){const p=lineFly(from,to,T0,F)(t);for(let j=0;j<2;j++){const P=[];for(let q=0;q<=14;q++){const f=q/14,x=p[0]-110*s*(1-f);P.push([x,p[1]+(j?1:-1)*Math.sin(f*Math.PI*2+t*30)*7*s*(1-f)]);}brushStroke(c,P,{w:3*s,alpha:.7,cols:{core:'#f6eaff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.4,glow:1.6});}
  brushStroke(c,[[p[0]-40*s,p[1]],[p[0]+6*s,p[1]]],{w:5*s,alpha:1,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.9,glow:1.8});return {};}
 toonFire(c,0,(CHEST+18)*s,v,{W:20*s,H:70*s,seed:150,pal:TF_SOUL,once:.5,glow:.4});if(v<.05)flash(c,0,CHEST*s,30*s,cols.main,1-v/.05);c.globalAlpha=1;
 return {sq:v<.06?.05:0};}
// 각청(감우 지원): 단일 220%(방어력 기반) — 작은 뇌전 표식이 곧게 꽂힘 → 순간이동 베기 셋(가늘고 날카롭게, 각도 제각각) → 위에서 성검 낙뢰 한 번(무거움)
function pKeqing(c,t,s,cols){const STK=.1,HIT=.62,te=stopT(t,HIT,.3);if(t<STK){const p=lineFly([-185*s,CHEST*s],[-18*s,CHEST*s],0,STK)(t);brushStroke(c,[[p[0]-40*s,p[1]],[p[0],p[1]]],{w:3*s,alpha:1,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.6});return {};}
 if(t<HIT+.4){const a=1-clamp((t-HIT)/.2);c.save();c.globalAlpha=a;c.translate(-18*s,CHEST*s);c.fillStyle=cols.main;c.beginPath();c.moveTo(6*s,0);c.lineTo(-10*s,-3*s);c.lineTo(-10*s,3*s);c.fill();c.restore();}
 let sq=0;[[.18,-2.5,-.4,.75],[.29,2.7,.5,-.55],[.4,-2.9,-.2,.12]].forEach(([d,th0,th1,tl],i)=>{const v=t-d;if(v<0)return;slashArc(c,v,s,cols,{cx:0,cy:CHEST*s,rx:150*s,ry:30*s,tilt:tl},th0,th1,{w:15,life:.24,seed:160+i,core:.8});if(v<.04){flash(c,0,CHEST*s,22*s,'#ffffff',1-v/.04);sq=.04;}});c.globalAlpha=1;
 if(t>HIT-.08&&te<.24){const u=clamp((t-(HIT-.08))/.08),fade=te<0?1:1-te/.24;const y1=lerp(-200,CHEST,u)*s;calli(c,[[2*s,-200*s],[0,y1]],{w:20*s*fade,alpha:.7*fade,ink:true,inkCol:'#0a0618',peak:.9,split:.3,bristles:3,seed:170});
  brushStroke(c,[[2*s,-200*s],[0,y1]],{w:9*s*fade,alpha:fade,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.9,glow:2});if(te>=0)bolt(c,0,-200*s,0,GY(s),s,cols,{w:6*fade,seed:171,a:fade});}
 if(te<0)return {sq};
 if(te<.06)flash(c,0,CHEST*s,54*s,cols.main,1-te/.06);c.globalAlpha=1;boltGround(c,0,s,cols,te,.9);zapCrawl(c,0,CHEST*s,s,cols,te,{n:5,R:44,life:.6});sparkLines(c,0,CHEST*s,s,cols,te,{n:10,R:90,life:.3,seed:350});
 return {sq:te<.1?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*7*s]};}
// 엠버(콜레이 지원): 단일 200% · 위축 · 미끼 — 바론 버니가 포물선으로 던져짐(던지기라 곡선) → 과녁 앞에 떨어져 통통 → 째깍 → 불 폭발(구멍이 파먹는 덩어리, 주황 · 노랑) → 위축 · 바론 버니 잔해가 미끼로 남음
function pAmber(c,t,s,cols){const y=GY(s),FLY=.34,LAND=[-24*s,y-12*s],BOOM=.72,te=stopT(t,BOOM,.27);
 const bunny=(x,yy,rot,a,sc=1)=>{if(a<=0)return;c.save();c.translate(x,yy);c.rotate(rot);c.globalAlpha=a;c.fillStyle='#d8341e';c.beginPath();c.ellipse(0,0,10*s*sc,12*s*sc,0,0,TAU);c.fill();c.beginPath();c.ellipse(-5*s*sc,-16*s*sc,3*s*sc,9*s*sc,-.2,0,TAU);c.ellipse(5*s*sc,-16*s*sc,3*s*sc,9*s*sc,.2,0,TAU);c.fill();c.fillStyle='#fff1d8';c.beginPath();c.arc(-3*s*sc,-2*s*sc,2*s*sc,0,TAU);c.arc(3*s*sc,-2*s*sc,2*s*sc,0,TAU);c.fill();c.restore();};
 if(t<FLY){const u=t/FLY,x=lerp(-190*s,LAND[0],u),yy=lerp(-40*s,LAND[1],u)-Math.sin(u*Math.PI)*110*s;bunny(x,yy,u*7,1);return {};}
 if(te<0){const w=t-FLY,b=Math.abs(Math.sin(w*18))*Math.exp(-6*w)*14*s,tick=Math.floor(w*12)%2;bunny(LAND[0],LAND[1]-b,0,1);if(tick)flash(c,LAND[0],LAND[1],18*s,'#ffb04a',.7);c.globalAlpha=1;return {};}
 toonFire(c,LAND[0],y+4*s,te,{W:44*s,H:150*s,seed:181,pal:TF_FIRE,once:.62,glow:.5});[[-56,.05,.5],[30,.08,.6]].forEach(([dx,d,k],i)=>toonFire(c,LAND[0]+dx*s,y+4*s,te-d,{W:(16+16*k)*s,H:(46+60*k)*s,seed:184+i,pal:TF_FIRE,once:.45,glow:.15}));
 groundShock(c,LAND[0],s,cols,te,{k:1});embers(c,LAND[0],y-30*s,s,te,{n:14,k:1.1,seed:186});
 // 위축: 아래로 처지는 어두운 방울(과녁 머리 위)
 for(let i=0;i<4;i++){const v=te-.25-i*.06;if(v<0||v>.6)continue;const a=1-clamp((v-.4)/.2);c.save();c.globalAlpha=.8*a;c.fillStyle=i%2?'#3a2030':'#5a3a4a';c.beginPath();c.ellipse((-18+i*12)*s,(HEAD-30)*s+50*s*v*v,2.6*s,4*s,0,0,TAU);c.fill();c.restore();}
 return {sq:te<.12?.1:0,shake:[Math.exp(-8*te)*Math.sin(te*80)*5*s,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}

// ══════════ 적 · 심연 / 천공 (공격자는 오른쪽, 과녁 = 아군) ══════════
const RX=180; // 적 위치(오른쪽)
// 진드기 「침식의 이빨」: 위아래 송곳니 획이 오른쪽에서 맞물림 → 분홍 독 방울 · 침식 얼룩
function eBite(c,t,s,cols){const HIT=.16,te=stopT(t,HIT,.08);const k=te<0?out3(clamp(t/HIT)):1,gap=(1-k)*34*s,Ra=te<0?1:1-in2(clamp((te-.06)/.16));
 if(Ra>0)[-1,1].forEach(d=>{const y0=CHEST*s+d*(10*s+gap),P=[[60*s,y0+d*20*s],[20*s,y0+d*4*s],[-24*s,y0-d*6*s]];calli(c,P,{w:16*s,alpha:.6*Ra,ink:true,inkCol:'#14051e',peak:.7,split:.3,bristles:3,seed:200+d});calli(c,P,{w:11*s,alpha:Ra,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffe6fb'},peak:.7,split:.3,bristles:3,seed:200+d,core:.6,glow:1.4,solid:true});});
 if(te<0)return {};if(te<.05)flash(c,0,CHEST*s,26*s,cols.main,1-te/.05);c.globalAlpha=1;
 for(let i=0;i<5;i++){const v=te-.04-i*.04;if(v<0||v>.6)continue;const a=1-clamp((v-.4)/.2);c.save();c.globalAlpha=a;c.fillStyle=i%2?cols.main:'#ff9bf0';c.beginPath();c.ellipse((-14+i*8)*s,(CHEST+6)*s+90*s*v*v,2.4*s,3.6*s,0,0,TAU);c.fill();c.restore();}
 const sa=1-in2(clamp((te-.35)/.4));c.save();c.globalAlpha=.6*sa;c.fillStyle='#4a0e66';c.beginPath();c.ellipse(-4*s,(CHEST+4)*s,14*s,9*s,.3,0,TAU);c.fill();c.restore();return {sq:te<.06?.05:0,push:te<.12?-6*s*(1-te/.12):0};}
// 진드기 「균열의 도약」: 오른쪽에서 포물선으로 뛰어들어(도약이라 곡선) 내리찍음 → 어두운 금이 사방으로 · 땅 파동
function eLeap(c,t,s,cols){const HIT=.32,te=stopT(t,HIT,.27);if(te<0){const u=t/HIT,x=lerp(RX,10,u)*s,y=lerp(0,CHEST,u)*s-Math.sin(u*Math.PI)*110*s;flash(c,x,y,16*s,cols.main,.8);c.globalAlpha=1;
  const p0=[lerp(RX,10,Math.max(0,u-.12))*s,lerp(0,CHEST,Math.max(0,u-.12))*s-Math.sin(Math.max(0,u-.12)*Math.PI)*110*s];calli(c,[p0,[x,y]],{w:14*s,alpha:.7,ink:true,inkCol:'#14051e',peak:.9,split:.3,bristles:3,seed:210});brushStroke(c,[p0,[x,y]],{w:5*s,alpha:1,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.5});return {};}
 if(te<.06)flash(c,0,CHEST*s,40*s,cols.main,1-te/.06);c.globalAlpha=1;groundShock(c,0,s,cols,te,{k:.9});
 if(te<.4){const a=1-in2(te/.4);for(let i=0;i<7;i++){const an=i/7*TAU+hash(i,211)*.6,L=(30+30*hash(i,212))*s*out3(clamp(te/.05)),k1=an+(hash(i,213)-.5)*.9,m=[Math.cos(an)*L*.5,CHEST*s+Math.sin(an)*L*.5],e=[m[0]+Math.cos(k1)*L*.5,m[1]+Math.sin(k1)*L*.5];
  c.save();c.strokeStyle=`rgba(20,5,30,${.9*a})`;c.lineWidth=3.4*s;c.beginPath();c.moveTo(0,CHEST*s);c.lineTo(...m);c.lineTo(...e);c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,a);c.lineWidth=1.2*s;c.beginPath();c.moveTo(0,CHEST*s-1.5*s);c.lineTo(m[0],m[1]-1.5*s);c.lineTo(e[0],e[1]-1.5*s);c.stroke();c.restore();}}
 return {sq:te<.1?.09:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*6*s]};}
// 마디벌레 「흔적 추적」: 땅을 따라 점선 흔적이 기어 와 → 발밑에서 짧은 촉수가 튀어 오름
function eTrail(c,t,s,cols){const y=GY(s),HIT=.36,te=stopT(t,HIT,.08),u=clamp(t/HIT);for(let i=0;i<10;i++){const f=i/10;if(f>u)break;const x=lerp(RX,0,f)*s+(hash(i,220)-.5)*6*s,a=1-clamp((t-f*HIT-.4)/.3);if(a<=0)continue;c.save();c.globalAlpha=.8*a;c.fillStyle=i%2?'#4a0e66':cols.main;c.beginPath();c.ellipse(x,y-1*s,(5+2*hash(i,221))*s,2*s,0,0,TAU);c.fill();c.restore();}
 if(te<0)return {};const g=out3(clamp(te/.07)),a=1-in2(clamp((te-.15)/.2)),P=[[4*s,y],[14*s,y-40*s*g],[-6*s,y-80*s*g]];calli(c,P,{w:13*s,alpha:.6*a,ink:true,inkCol:'#14051e',peak:.3,split:.3,bristles:3,seed:222});calli(c,P,{w:8*s,alpha:a,cols:{main:mixW(cols.main,.3),deep:cols.main,core:'#ffe6fb'},peak:.3,split:.3,bristles:3,seed:222,core:.5,glow:1.4,solid:true});
 return {sq:te<.06?.04:0};}
// 마디벌레 「마디 휘감기」: 땅에서 마디진 덩굴이 솟아 몸을 앞뒤로 감고 조였다 풀림
function eCoil(c,t,s,cols){const y=GY(s),g=out3(clamp((t-.04)/.3)),sq=t>.34&&t<.6?.06*Math.sin((t-.34)/.26*Math.PI):0,a=1-in2(clamp((t-.75)/.3));if(a<=0)return {};
 for(let pass=0;pass<2;pass++){const P=[];for(let i=0;i<=40;i++){const u=i/40*g,an=u*TAU*2.2,front=Math.sin(an)>0;if((pass===0)===front)continue;P.push([Math.cos(an)*(36-6*u)*s,y-u*130*s]);}
  for(let i=0;i<P.length-1;i++){if(hash(i,230)<.15)continue;calli(c,[P[i],P[i+1]],{w:(pass?11:7)*s,alpha:(pass?1:.45)*a,cols:{main:pass?mixW(cols.main,.2):cols.deep,deep:cols.deep,core:'#ffe6fb'},peak:.5,split:0,bristles:2,seed:231+i,core:pass?.35:0,glow:1.1,solid:true});}}
 return {sq};}
// 추적자 「추적 표식」: 아군 가슴에 날카로운 획으로 표식(원 + X)이 새겨지고 남음
function eMark(c,t,s,cols){const a=1-in2(clamp((t-1.1)/.3));[[.06,-1,1],[.14,1,1]].forEach(([d,dd],i)=>{const v=t-d;if(v<0)return;const g=out3(clamp(v/.06));brushStroke(c,[[-16*dd*s,(CHEST-16)*s],[lerp(-16*dd,16*dd,g)*s,lerp(CHEST-16,CHEST+16,g)*s]],{w:5*s,alpha:a,cols:{core:'#fff',main:'#ff5a8a',deep:'#a01848'},head:'sharp',tail:'sharp',belly:.6,glow:1.5});});
 const v=t-.22;if(v>0){const g=out3(clamp(v/.14));brushRing(c,0,CHEST*s,26*s,1,{w:2.6*s*g,alpha:a,cols:{core:'#fff',main:'#ff5a8a',deep:'#a01848'},pieces:3,front:-1,seed:240,gap:.25,glow:1.4});if(v<.08)flash(c,0,CHEST*s,30*s,'#ff5a8a',.6*(1-v/.08));c.globalAlpha=1;}return {};}
// 추적자 「갈라진 추격」: 갈래낫 두 획이 엇갈려 X(오른쪽 위 · 오른쪽 아래에서) — 끝이 두 갈래로 갈라짐, 무거움
function eScythe(c,t,s,cols){const H1=.14,H2=.28,t1=stopT(t,H1,.1),t2=stopT(t,H2,.27);slashArc(c,t1,s,cols,{cx:30*s,cy:CHEST*s,rx:110*s,ry:38*s,tilt:.55},-.6,2.2,{w:18,life:.3,seed:250});slashArc(c,t2,s,cols,{cx:30*s,cy:CHEST*s,rx:110*s,ry:38*s,tilt:-.55},.6,-2.2,{w:22,life:.34,seed:251});
 [[t1,.55],[t2,-.55]].forEach(([v,tl])=>{if(v<0||v>.25)return;const a=1-v/.25;for(let j=-1;j<=1;j+=2){const an=Math.PI+tl+j*.35;brushStroke(c,[[-70*s,(CHEST-tl*40)*s],[-70*s+Math.cos(an)*30*s,(CHEST-tl*40)*s+Math.sin(an)*30*s]],{w:5*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.3,glow:1.3});}});
 if(t2>=0&&t2<.06)flash(c,0,CHEST*s,40*s,cols.main,1-t2/.06);c.globalAlpha=1;return {sq:(t1>=0&&t1<.06)||(t2>=0&&t2<.1)?.07:0,shake:t2>=0?[Math.exp(-8*t2)*Math.sin(t2*80)*5*s,0]:0};}
// 부유체 「이끌림의 촉수」: 오른쪽에서 물결치는 촉수가 뻗어 채찍처럼 휘감아 침(빨판 점)
function eTentacle(c,t,s,cols){const HIT=.24,te=stopT(t,HIT,.08),g=te<0?out3(clamp(t/HIT)):1,Ra=te<0?1:1-in2(clamp((te-.1)/.2)),P=[];for(let i=0;i<=24;i++){const u=i/24*g;P.push([lerp(RX,0,u)*s,(CHEST-30)*s+Math.sin(u*TAU*1.3+t*8)*22*s*(1-u*.5)+u*30*s]);}
 if(Ra>0){calli(c,P,{w:20*s,alpha:.7*Ra,ink:true,inkCol:'#14051e',peak:.15,split:.4,bristles:3,seed:260});calli(c,P,{w:13*s,alpha:Ra,cols:{main:mixW(cols.main,.15),deep:cols.deep,core:'#ff9bf0'},peak:.15,split:.4,bristles:3,seed:260,core:.35,glow:1.2,solid:true});
  for(let i=4;i<P.length-2;i+=3){c.save();c.globalAlpha=Ra;c.fillStyle='#ffd6f6';c.beginPath();c.arc(P[i][0],P[i][1]+5*s,1.8*s,0,TAU);c.fill();c.restore();}}
 if(te<0)return {};if(te<.05)flash(c,0,CHEST*s,24*s,cols.main,1-te/.05);c.globalAlpha=1;return {sq:te<.06?.05:0,push:te<.14?-8*s*(1-te/.14):0};}
// 부유체 「응시하는 눈」(정신): 머리 위에 눈이 뜨이고 시선이 내리꽂힘 → 머리로 일그러진 물결
function eGaze(c,t,s,cols){const op=out3(clamp((t-.04)/.18)),cl=1-out3(clamp((t-.85)/.15)),o=op*cl,ex=0,ey=(HEAD-56)*s;if(o>0){c.save();c.translate(ex,ey);c.fillStyle='#14051e';c.beginPath();c.moveTo(-34*s,0);c.quadraticCurveTo(0,-22*s*o,34*s,0);c.quadraticCurveTo(0,22*s*o,-34*s,0);c.fill();
  c.save();c.clip();c.fillStyle=cols.main;c.beginPath();c.arc(0,0,11*s,0,TAU);c.fill();c.fillStyle='#ffe6fb';c.beginPath();c.ellipse(0,0,2.4*s,8*s,0,0,TAU);c.fill();c.restore();c.strokeStyle=cols.main;c.lineWidth=1.6*s;c.beginPath();c.moveTo(-34*s,0);c.quadraticCurveTo(0,-22*s*o,34*s,0);c.quadraticCurveTo(0,22*s*o,-34*s,0);c.stroke();c.restore();}
 const v=t-.3;if(v>0&&v<.18){const a=1-v/.18;c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,ey,0,HEAD*s);g.addColorStop(0,rgba(cols.main,.7*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.moveTo(-6*s,ey);c.lineTo(6*s,ey);c.lineTo(22*s,HEAD*s);c.lineTo(-22*s,HEAD*s);c.closePath();c.fill();c.restore();}
 mindHit(c,s,cols,t-.34);return {sq:t>.34&&t<.4?.03:0};}
// 포식자 「공허한 변형」(자기 강화): 오른쪽 적 둘레로 가시가 돋았다 들어가며 껍질을 바꿈
function eMorph(c,t,s,cols){const x0=RX*s*.82,y0=(CHEST+6)*s;for(let i=0;i<9;i++){const an=-Math.PI/2+(i/8-.5)*2.6+(hash(i,270)-.5)*.2,on=t-.05-hash(i,271)*.2,g=on<0?0:out3(clamp(on/.1))*(1-in2(clamp((on-.45)/.25)));if(g<=0)continue;const L=(34+30*hash(i,272))*s*g,P=[[x0+Math.cos(an)*24*s,y0+Math.sin(an)*24*s],[x0+Math.cos(an)*(24*s+L),y0+Math.sin(an)*(24*s+L)]];
  calli(c,P,{w:11*s,alpha:.8,ink:true,inkCol:'#14051e',peak:.15,split:0,bristles:2,seed:273+i});brushStroke(c,P,{w:4*s,alpha:g,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',glow:1.3});}
 const pa=Math.sin(Math.PI*clamp((t-.05)/.7));c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x0,y0,0,x0,y0,60*s);g.addColorStop(0,rgba(cols.main,.35*pa));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(x0,y0,60*s,0,TAU);c.fill();c.restore();return {};}
// 포식자 「의태 · 강습」(3타): 가시 셋이 높이 · 박자 제각각으로 곧게 찔러 들어옴
function eLunge(c,t,s,cols){let sq=0,push=0;[[.08,-6,.06],[.19,-40,.05],[.27,10,.08]].forEach(([d,y,F],i)=>{const v=t-d;if(v<-F||v>.3)return;const tipX=v<0?lerp(RX,0,1+v/F):0,a=v<0?1:1-clamp(v/.22),yy=(CHEST+y)*s,P=[[(tipX+130)*s,yy],[tipX*s,yy]];
  calli(c,P,{w:16*s,alpha:.7*a,ink:true,inkCol:'#14051e',peak:.95,split:.2,bristles:3,seed:280+i});brushStroke(c,P,{w:6*s,alpha:a,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.9,glow:1.6});
  if(v>=0&&v<.05){flash(c,0,yy,22*s,cols.main,1-v/.05);c.globalAlpha=1;sq=.05;push=-7*s;}});return {sq,push};}
// 포식자 「공허의 속삭임」(정신): 어두운 혼 세 가닥이 소용돌이치며 머리로 스며듦
function eWhisper(c,t,s,cols){for(let i=0;i<3;i++){const v=t-.04-i*.06,u=clamp(v/.45);if(v<0||u>=1)continue;const P=[];for(let q=0;q<=14;q++){const f=Math.max(0,u-.25)+.25*q/14,r=(110*(1-f))*s,an=f*TAU*1.2+i*2.1;P.push([Math.cos(an)*r,HEAD*s+Math.sin(an)*r*.55]);}
  brushStroke(c,P,{w:5*s,alpha:.9*(1-in2(u)),cols:{core:'#ffe6fb',main:cols.main,deep:'#14051e'},head:'sharp',tail:'soft',belly:.4,glow:1.4});}mindHit(c,s,cols,t-.44);return {};}
// 고치 「코어의 수축」: 오른쪽 적의 코어로 고리가 빨려 들어감 → 맥박 한 번이 왼쪽으로 밀려와 부딪힘
function eContract(c,t,s,cols){const x0=RX*s*.82,y0=CHEST*s;for(let i=0;i<3;i++){const u=clamp((t-.02-i*.06)/.26);if(u<=0||u>=1)continue;ring(c,x0,y0,(60-50*u)*s,2.4*s,cols.main,u,1);}
 const v=t-.34;if(v>0&&v<.3){const u=v/.3,x=lerp(x0,0,out3(u));c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,1-u*.6);c.lineWidth=(7-3*u)*s;c.beginPath();c.ellipse(x,y0,(14+10*u)*s,(50+20*u)*s,0,Math.PI*.5,Math.PI*1.5);c.stroke();c.restore();}
 const te=t-.56;if(te<0)return {};if(te<.05)flash(c,0,y0,30*s,cols.main,1-te/.05);c.globalAlpha=1;return {sq:te<.06?.05:0,push:te<.12?-8*s*(1-te/.12):0};}
// 고치 「균열 분출」: 아군 발밑 땅이 갈라짐 → 심연 덩어리가 솟구침(구멍이 파먹는 방식, 심연색) · 무거움
function eErupt(c,t,s,cols){const y=GY(s),HIT=.3,te=stopT(t,HIT,.27),g=out3(clamp(t/.2));c.save();c.strokeStyle='#14051e';c.lineWidth=4*s;c.beginPath();c.moveTo(-70*s*g,y);for(let i=1;i<=8;i++)c.lineTo(lerp(-70,70,i/8)*s*g,y+(hash(i,290)-.5)*6*s);c.stroke();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.9);c.lineWidth=1.4*s;c.stroke();c.restore();
 if(te<0)return {sq:.02*Math.sin(t*90)};toonFire(c,0,y+4*s,te,{W:40*s,H:170*s,seed:291,pal:TF_ABYSS,once:.55,glow:.35});[[-50,.05,.5],[44,.07,.45]].forEach(([x,d,k],i)=>toonFire(c,x*s,y+4*s,te-d,{W:(16+16*k)*s,H:(50+60*k)*s,seed:293+i,pal:TF_ABYSS,once:.42,glow:0}));
 groundShock(c,0,s,cols,te,{k:1.1});return {sq:te<.1?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}
// 고치 「맥동하는 공포」(정신): 심장 박동처럼 두 번 — 아군 둘레로 검붉은 고리가 조여듦
function eDread(c,t,s,cols){let sq=0;[.1,.38].forEach((d,i)=>{const v=t-d;if(v<0||v>.35)return;const u=v/.35;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ff3a7a',(1-u)*.8);c.lineWidth=(6-4*u)*s;c.beginPath();c.ellipse(0,CHEST*s,(120-70*u)*s,(140-80*u)*s,0,0,TAU);c.stroke();c.restore();if(v<.05)sq=.04;});mindHit(c,s,{...cols,main:'#ff3a7a'},t-.5);return {sq,shake:[Math.sin(t*60)*(t>.1&&t<.5?2:0)*s,0]};}
// 모태 「어둠의 부름」: 오른쪽 위에 눈 박힌 구멍이 열리고 촉수가 늘어짐(부유체를 부름)
function eCall(c,t,s,cols){const x0=RX*s*.7,y0=-110*s,o=out3(clamp((t-.04)/.3))*(1-in2(clamp((t-1.1)/.3)));if(o<=0)return {};
 c.save();c.fillStyle='#0a0210';c.beginPath();c.ellipse(x0,y0,50*s*o,20*s*o,0,0,TAU);c.fill();c.strokeStyle=cols.main;c.lineWidth=2*s;c.stroke();c.restore();
 for(let i=0;i<5;i++){const ex=x0+(hash(i,300)-.5)*70*s*o,ey=y0+(hash(i,301)-.5)*20*s*o,bl=Math.sin(t*4+i*2)>-.6?1:.1;c.save();c.fillStyle=rgba(cols.main,o*bl);c.beginPath();c.ellipse(ex,ey,3*s,1.6*s*bl,0,0,TAU);c.fill();c.restore();}
 for(let i=0;i<4;i++){const P=[];const L=(60+50*hash(i,302))*o;for(let q=0;q<=12;q++){const f=q/12;P.push([x0+(i-1.5)*22*s+Math.sin(f*6+t*5+i)*8*s*f,y0+10*s+f*L*s]);}calli(c,P,{w:7*s,alpha:.85*o,ink:true,inkCol:'#14051e',peak:.15,split:.4,bristles:2,seed:303+i});brushStroke(c,P,{w:2.6*s,alpha:o,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',belly:.3,glow:1.2});}
 return {};}
// 모태 「내리꽂는 그림자」: 그림자 가시가 위에서 불규칙하게 꽂힘, 하나가 아군을 꿰뚫음
function eShadowSpikes(c,t,s,cols){let sq=0;[[.06,70,.2],[.12,-80,-.15],[.19,0,0,1],[.24,128,.25],[.3,-140,-.2]].forEach(([d,x,an,main],i)=>{const v=t-d,F=.07,y1=main?CHEST*s:GY(s),x1=x*s,L=(main?150:110)*s;if(v<0)return;const ca=Math.sin(an),cb=Math.cos(an);
  if(v<F){const u=v/F,hy=lerp(-220*s,y1,u),hx=x1-ca*(y1-hy);calli(c,[[hx+ca*L,hy-cb*L],[hx,hy]],{w:(main?18:12)*s,alpha:.9,ink:true,inkCol:'#0a0210',peak:.95,split:.2,bristles:3,seed:310+i});brushStroke(c,[[hx+ca*L*.6,hy-cb*L*.6],[hx,hy]],{w:2.4*s,alpha:1,cols:{core:'#ffe6fb',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.2});return;}
  const w=v-F,a=1-clamp((w-.45)/.25);if(a<=0)return;calli(c,[[x1+ca*L*.7,y1-cb*L*.7],[x1,y1]],{w:(main?14:10)*s,alpha:.9*a,ink:true,inkCol:'#0a0210',peak:.95,split:.2,bristles:3,seed:310+i});if(w<.05)flash(c,x1,y1,(main?36:18)*s,cols.main,1-w/.05);c.globalAlpha=1;if(!main)groundShock(c,x1,s,cols,w,{k:.35,life:.3});if(main&&w<.08)sq=.08;});return {sq};}
// 모태 「악몽의 파도」(정신 · 큰 공격): 오른쪽에서 심연 불결의 벽이 전장을 덮치며 지나감(뒤쪽 투명) · 눈이 박힘
function eNightWave(c,t,s,cols){const sw=out3(clamp((t-.04)/.5)),x=lerp(230,-200,sw)*s,a=1-in2(clamp((t-.75)/.3));if(a>0){fireFront(c,x,-20*s,Math.PI+.15,130*s,(70+30*sw)*s,t,{a:.9*a,seed:320,pal:TF_ABYSS});
  for(let i=0;i<4;i++){const ex=x+(18+hash(i,321)*40)*s,ey=(-120+i*60+hash(i,322)*20)*s;c.save();c.globalAlpha=a;c.fillStyle='#ffe6fb';c.beginPath();c.ellipse(ex,ey,4*s,2*s,0,0,TAU);c.fill();c.fillStyle='#14051e';c.beginPath();c.arc(ex,ey,1.4*s,0,TAU);c.fill();c.restore();}}
 const hv=t-.3;if(hv>0)mindHit(c,s,cols,hv,{k:1.2});return {sq:hv>0&&hv<.08?.06:0,shake:hv>0&&hv<.4?[Math.sin(t*70)*3*s,0]:0};}
// ── 천공 ──
// 관측자 「영역 검출」: 가는 초승달 빛이 오른쪽에서 전장을 훑고 지나가며 아군에게 옅은 빛 자국
function eScan(c,t,s,cols){const u=out3(clamp((t-.04)/.5)),x=lerp(220,-220,u)*s,a=1-in2(clamp((t-.6)/.25));if(a>0){const G={cx:x+40*s,cy:-30*s,rx:46*s,ry:150*s,tilt:0};calli(c,arcP(G,Math.PI*.55,Math.PI*1.45,30),{w:8*s,alpha:a,cols:{main:mixW(cols.main,.4),deep:cols.main,core:'#ffffff'},peak:.5,split:.3,bristles:3,seed:330,core:.7,glow:1.8,solid:true});}
 const v=t-.3;if(v>0&&v<.7){const ma=1-clamp(v/.7);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.7*ma);c.lineWidth=1.4*s;c.beginPath();c.arc(0,CHEST*s,22*s,0,TAU);c.stroke();c.restore();}return {};}
// 관측자 「관측의 시선」(정신): 머리 위에 초승달 눈이 뜨이고 가는 빛살이 모여듦
function eCrescentGaze(c,t,s,cols){const o=out3(clamp((t-.04)/.2))*(1-in2(clamp((t-.9)/.2))),ey=(HEAD-58)*s;if(o>0){const G={cx:0,cy:ey,rx:30*s,ry:30*s,tilt:0};calli(c,arcP(G,.4,Math.PI-.4,24),{w:7*s*o,alpha:o,cols:{main:cols.main,deep:cols.deep,core:'#ffffff'},peak:.5,split:.3,bristles:3,seed:340,core:.7,glow:1.8,solid:true});flash(c,0,ey+20*s,14*s,'#ffffff',.6*o);c.globalAlpha=1;}
 for(let i=0;i<6;i++){const v=t-.22-i*.03;if(v<0||v>.25)continue;const an=-Math.PI/2+(i/5-.5)*1.4,r=90*s*(1-v/.25);brushStroke(c,[[Math.cos(an)*(r+30*s),HEAD*s+Math.sin(an)*(r+30*s)],[Math.cos(an)*r,HEAD*s+Math.sin(an)*r]],{w:2*s,alpha:1-v/.25,cols:{core:'#fff',main:cols.main,deep:cols.main},head:'sharp',tail:'sharp',glow:1.2});}
 mindHit(c,s,cols,t-.45);return {};}
// 관측자 「관측된 결말」: 커다란 초승달 칼날이 위에서 세로로 내려 벰 → 땅 파동 · 무거움
function eVerdict(c,t,s,cols){const HIT=.3,te=stopT(t,HIT,.3);if(t<HIT){const p=clamp(t/HIT);flash(c,0,-190*s,30*s*p,cols.main,.5*p);c.globalAlpha=1;}
 slashArc(c,te+.07,s,cols,{cx:70*s,cy:-40*s,rx:80*s,ry:150*s,tilt:0},-2.2,-4.0,{w:30,life:.4,seed:350});if(te<0)return {};
 if(te<.06)flash(c,0,CHEST*s,50*s,'#ffffff',1-te/.06);c.globalAlpha=1;groundShock(c,0,s,cols,te,{k:1.2});return {sq:te<.12?.1:0,shake:[0,Math.exp(-8*te)*Math.sin(te*90)*8*s]};}
// 파수 「침묵의 검출」: 오른쪽에 관측의 결정 둘이 펼쳐지고, 가는 고리가 전장을 훑음
function eDetect(c,t,s,cols){for(let i=0;i<2;i++){const g=out3(clamp((t-.1-i*.08)/.2)),fa=1-in2(clamp((t-1.1)/.3)),x=(RX-20-i*44)*s*.85,y=(-90+i*34)*s+Math.sin(t*3+i)*4*s;if(g<=0||fa<=0)continue;c.save();c.translate(x,y);c.scale(g,g);c.globalAlpha=fa;c.fillStyle='rgba(255,240,190,.35)';c.strokeStyle='#ffffff';c.lineWidth=1.4*s;c.beginPath();c.moveTo(0,-18*s);c.lineTo(9*s,0);c.lineTo(0,18*s);c.lineTo(-9*s,0);c.closePath();c.fill();c.stroke();c.restore();flash(c,x,y,20*s*g,cols.main,.4*fa);c.globalAlpha=1;}
 const u=clamp((t-.3)/.5);if(u>0&&u<1)ring(c,RX*s*.6,CHEST*s,(30+260*out3(u))*s,2*s,cols.main,1-u,.6);return {};}
// 파수 「타락한 별빛」(정신): 검보랏빛 심을 품은 별이 아군 둘레에 불규칙하게 떨어짐
function eFallenStar(c,t,s,cols){[[.05,-40,.8],[.12,22,1],[.17,-8,.7],[.24,48,.6],[.3,-62,.6]].forEach(([d,x,k],i)=>{const v=t-d,F=.16;if(v<0)return;const y1=(i===1?HEAD:CHEST+10)*s;if(v<F){const u=v/F,y=lerp(-200*s,y1,u*u),xx=x*s+(1-u)*30*s;brushStroke(c,[[xx+12*s,y-40*s],[xx,y]],{w:3*k*s,alpha:.9,cols:{core:'#fff',main:cols.main,deep:'#5a24b8'},head:'sharp',tail:'soft',glow:1.3});sparkle4(c,xx,y,9*k*s,1,'#fff4c4');c.save();c.fillStyle='#3a1050';c.beginPath();c.arc(xx,y,2.4*k*s,0,TAU);c.fill();c.restore();return;}
  const w=v-F;if(w>.3)return;flash(c,x*s,y1,22*k*s,'#8a3ac0',.6*(1-w/.3));c.globalAlpha=1;sparkle4(c,x*s,y1,12*k*s*(1-w/.3),1-w/.3,'#fff4c4');});mindHit(c,s,{...cols,main:'#b070e0'},t-.45);return {};}
// 파수 「별의 심판」: 위에서 넓은 빛기둥이 내려앉음(가장자리 투명 · 화면 번쩍임 없음) → 땅에 별 문양 · 파동 · 무거움
function eJudgment(c,t,s,cols){const HIT=.4,te=stopT(t,HIT,.3),y=GY(s);const pre=clamp(t/HIT);if(te<0){ring(c,0,y,(90-40*pre)*s,2*s,cols.main,pre,.22);return {};}
 const a=1-in2(clamp((te-.15)/.4)),w=(70+20*out3(clamp(te/.1)))*s;c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.3,rgba(cols.main,.5*a));g.addColorStop(.5,rgba('#ffffff',.85*a));g.addColorStop(.7,rgba(cols.main,.5*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.fillRect(-w,-230*s,w*2,y+230*s);c.restore();
 c.save();c.translate(0,y);c.scale(1,.26);for(let i=0;i<8;i++){const an=i/8*TAU,L=(i%2?60:100)*s*out3(clamp(te/.12));brushStroke(c,[[0,0],[Math.cos(an)*L,Math.sin(an)*L]],{w:6*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'soft',tail:'sharp',glow:1.4});}c.restore();
 groundShock(c,0,s,cols,te,{k:1.3,life:.5});return {sq:te<.12?.11:0,shake:[0,Math.exp(-7*te)*Math.sin(te*90)*9*s]};}
// 케루빔 「사도의 부름」: 오른쪽에 광륜 두른 날개 금서 셋이 펼쳐짐(높이 · 박자 불규칙)
function eTomes(c,t,s,cols){[[.06,150,-120],[.15,104,-70],[.22,176,-36]].forEach(([d,x,y],i)=>{const g=out3(clamp((t-d)/.22)),fa=1-in2(clamp((t-1.1)/.3));if(g<=0||fa<=0)return;const X=x*s,Y=y*s+Math.sin(t*3+i)*4*s,fl=Math.sin(t*10+i)*.3;
  c.save();c.translate(X,Y);c.globalAlpha=fa;c.scale(g,g);[-1,1].forEach(d2=>{c.fillStyle='rgba(255,245,210,.85)';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d2*22*s,(-16+fl*10)*s,d2*34*s,(-4+fl*8)*s);c.quadraticCurveTo(d2*20*s,4*s,0,6*s);c.fill();});c.fillStyle='#7a3a1a';c.fillRect(-9*s,-6*s,18*s,13*s);c.fillStyle='#fff4c4';c.fillRect(-7*s,-5*s,6*s,11*s);c.fillRect(1*s,-5*s,6*s,11*s);c.restore();
  ring(c,X,Y-22*s,10*s*g,1.6*s,cols.main,fa*g,.35);});return {};}
// 케루빔 「내리꽂는 광휘」: 빛의 창이 위에서 불규칙하게 비스듬히 꽂힘(플린스와 구분: 금빛 · 굵고 곧은 날)
function eRadiant(c,t,s,cols){let sq=0;[[.04,90,-.3],[.1,-60,.25],[.17,0,-.1,1],[.22,140,-.35],[.29,-120,.3]].forEach(([d,x,an,main],i)=>{const v=t-d,F=.07,y1=main?CHEST*s:GY(s),x1=x*s,L=(main?140:100)*s,ca=Math.sin(an),cb=Math.cos(an);if(v<0)return;
  if(v<F){const u=v/F,hy=lerp(-220*s,y1,u),hx=x1-ca*(y1-hy);brushStroke(c,[[hx+ca*L,hy-cb*L],[hx,hy]],{w:(main?10:7)*s,alpha:1,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.95,glow:1.8});return;}
  const w=v-F,a=1-clamp((w-.4)/.25);if(a<=0)return;brushStroke(c,[[x1+ca*L*.6,y1-cb*L*.6],[x1,y1]],{w:(main?8:5)*s,alpha:a,cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',belly:.95,glow:1.4});if(w<.05)flash(c,x1,y1,(main?40:20)*s,cols.main,1-w/.05);c.globalAlpha=1;if(!main)groundShock(c,x1,s,cols,w,{k:.35,life:.3});if(main&&w<.08)sq=.08;});return {sq};}
// 케루빔 「천공의 파도」(정신 · 큰 공격): 금빛 빛결의 벽이 오른쪽에서 덮치며 깃털이 흩날림
function eSkyWave(c,t,s,cols){const sw=out3(clamp((t-.04)/.5)),x=lerp(230,-200,sw)*s,a=1-in2(clamp((t-.75)/.3));if(a>0){fireFront(c,x,-20*s,Math.PI+.15,130*s,(70+30*sw)*s,t,{a:.85*a,seed:360,pal:TF_HOLY});
  for(let i=0;i<6;i++){const v=(t*1.3+hash(i,361))%1,fx=x+(10+hash(i,362)*80)*s,fy=(-130+i*45)*s+v*30*s;leaf(c,fx,fy,v*4+i,6*s,'#fff4c4',a*(1-v));}}
 const hv=t-.3;if(hv>0)mindHit(c,s,{...cols,main:'#ffe08a'},hv,{k:1.2});return {sq:hv>0&&hv<.08?.06:0};}

// ══════════ 공용 ══════════
function cShield(c,t,s,cols){shieldDome(c,s,cols,t-.04,{life:1.2});spreadMotes(c,0,GY(s),s,cols.main,t-.2,{n:14,R:60,seed:1800,life:.9});return {};}
function cBlock(c,t,s,cols){shieldDome(c,s,cols,.3,{life:1.4});const HIT=.2,v=t-HIT;const P=[220*s,CHEST*s];if(v<0){const u=t/HIT;brushStroke(c,[[lerp(P[0],70*s,u)+40*s,CHEST*s],[lerp(P[0],70*s,u),CHEST*s]],{w:6*s,alpha:1,cols:{core:'#fff',main:'#d24ad0',deep:'#4a0e66'},head:'sharp',tail:'soft',glow:1.4});return {};}
 if(v<.5){const a=1-v/.5;for(let i=0;i<3;i++){const u=clamp((v-i*.05)/.3);if(u<=0||u>=1)continue;c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,(1-u)*a);c.lineWidth=2.4*s;c.beginPath();c.ellipse(76*s,CHEST*s,(6+16*u)*s,(14+40*u)*s,0,0,TAU);c.stroke();c.restore();}
  for(let i=0;i<5;i++){const an=Math.PI+(i/4-.5)*1.6,L=(14+12*hash(i,380))*s;brushStroke(c,[[76*s,CHEST*s],[76*s+Math.cos(an)*L,CHEST*s+Math.sin(an)*L]],{w:2*s,alpha:a,cols:{core:'#fff',main:'#ffffff',deep:cols.main},head:'soft',tail:'sharp',glow:1.2});}if(v<.05)flash(c,76*s,CHEST*s,26*s,'#ffffff',1-v/.05);c.globalAlpha=1;}return {};}
// 보호막 깨짐: 맞은 자리에서 필압 있는 금이 갈래치며 번짐(굵게 시작 → 가늘게 끝) → 막이 가라앉으며 옅어짐(조각이 흩날리지 않음)
function cBreak(c,t,s,cols){const HIT=.3;if(t<HIT){shieldDome(c,s,cols,.3,{life:1.4});return {};}const v=t-HIT,a=1-clamp((v-.15)/.4),r=86*s,cy=GY(s)-4*s,ry=r*DOME_Y,O=[r*.62,cy-ry*.62];
 c.save();c.translate(0,22*s*in2(clamp((v-.12)/.45)));c.globalAlpha=1;shieldDome(c,s,cols,.3+v*1.4,{life:1.4});
 const g=out3(clamp(v/.08));if(a>0){c.save();domePath(c,cy,r*1.02);c.clip();
  for(let i=0;i<9;i++){const an=Math.PI*.55+i/8*Math.PI*1.25+(hash(i,390)-.5)*.3,L=(70+90*hash(i,391))*s*g,P=[[O[0],O[1]]];let px=O[0],py=O[1],h=an;for(let q=1;q<=5;q++){h+=(hash(q,392+i)-.5)*.9;px+=Math.cos(h)*L/5;py+=Math.sin(h)*L/5;P.push([px,py]);}
   brushStroke(c,P,{w:(4.4-1.6*hash(i,393))*s,alpha:a,cols:{core:'#ffffff',main:'#ffffff',deep:cols.main},head:'sharp',tail:'sharp',belly:.12,core:.7,glow:1.6,pow:.55});
   if(hash(i,394)<.7){const m=P[2+Math.floor(hash(i,395)*2)],bh=h+(hash(i,396)<.5?-1:1)*(.7+.4*hash(i,397)),bl=L*.35;brushStroke(c,[m,[m[0]+Math.cos(bh)*bl*.5,m[1]+Math.sin(bh)*bl*.5],[m[0]+Math.cos(bh+.2)*bl,m[1]+Math.sin(bh+.2)*bl]],{w:2.4*s,alpha:a,cols:{core:'#ffffff',main:'#ffffff',deep:cols.main},head:'sharp',tail:'sharp',belly:.1,glow:1.3,pow:.6});}}
  c.restore();}
 c.restore();if(v<.06)flash(c,O[0],O[1],40*s,cols.main,.7*(1-v/.06));c.globalAlpha=1;return {sq:v<.06?.04:0};}
function cHeal(c,t,s,cols){const y=GY(s),a=Math.sin(Math.PI*clamp(t/1.3));c.save();c.globalCompositeOperation='lighter';c.translate(0,y);c.scale(1,.26);const g=c.createRadialGradient(0,0,0,0,0,90*s);g.addColorStop(0,rgba('#c8ffb0',.4*a));g.addColorStop(1,'rgba(200,255,176,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,90*s,0,TAU);c.fill();c.restore();
 spreadMotes(c,0,y,s,'#c8ffb0',t-.05,{n:18,R:55,seed:1900,life:1});for(let i=0;i<5;i++){const v=t-.1-i*.1;if(v<0||v>.7)continue;const x=(-40+i*20+(hash(i,400)-.5)*14)*s,yy=y-20*s-v*120*s;leaf(c,x,yy,v*3+i,5*s,'#d8ffc8',(1-v/.7)*.9);}return {};}
function cCrack(c,t,s,cols){[[.05,-50,1],[.25,0,2],[.45,50,3]].forEach(([d,x,n],i)=>{const v=t-d;if(v<0)return;c.save();c.translate(x*s,0);crackMark(c,0,(HEAD+4)*s,s,v,{n,life:1.1,seed:20+i});c.restore();});return {};}
function cWard(c,t,s,cols){const HIT=.36;if(t<HIT){const a=out3(clamp(t/.15));c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(cols.main,.8*a);c.lineWidth=2.4*s;c.beginPath();c.ellipse(0,CHEST*s,70*s,80*s,0,0,TAU);c.stroke();c.fillStyle=rgba(cols.main,.08*a);c.fill();c.restore();
  if(t>.2){const v=t-.2;brushStroke(c,[[-150*s+v*700*s,CHEST*s],[-100*s+v*700*s,CHEST*s]],{w:5*s,alpha:1,cols:{core:'#fff',main:'#ffcf4a',deep:'#c07a10'},head:'sharp',tail:'soft',glow:1.4});}return {};}
 wardBreak(c,s,cols,t-HIT);return {sq:t-HIT<.08?.07:0};}
function cAim(c,t,s,cols){aimMark(c,0,CHEST*s,s,cols,t-.04,{life:1.4});return {};}
function cAp(c,t,s,cols){const v=t-.08;if(v<0)return {};const g=out3(clamp(v/.12));if(v<.3){flash(c,0,CHEST*s,30*s*g,cols.main,.7*(1-v/.3));c.globalAlpha=1;sparkle4(c,0,CHEST*s,14*s*g,1-clamp((v-.2)/.1),'#ffffff');}
 moteBack(c,s,v-.25,[0,CHEST],{to:[-120,-150],col:cols.main,life:.5,k:1.2});return {};}
function cBuff(c,t,s,cols){const a=Math.sin(Math.PI*clamp(t/1.2));for(let i=0;i<9;i++){const v=(t*1.4+hash(i,410))%1,x=(hash(i,411)-.5)*80*s,y=GY(s)-v*160*s;brushStroke(c,[[x,y+22*s],[x,y]],{w:3*s,alpha:a*(1-v),cols:{core:'#fff',main:cols.main,deep:cols.deep},head:'sharp',tail:'soft',glow:1.3});}
 c.save();c.globalCompositeOperation='lighter';c.translate(0,CHEST*s);c.scale(1,1.6);const g=c.createRadialGradient(0,0,20*s,0,0,60*s);g.addColorStop(0,rgba(cols.main,0));g.addColorStop(.8,rgba(cols.main,.18*a));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.beginPath();c.arc(0,0,60*s,0,TAU);c.fill();c.restore();return {};}
function cWither(c,t,s,cols){const a=Math.sin(Math.PI*clamp(t/1.3));for(let i=0;i<7;i++){const v=(t*1.1+hash(i,420))%1,x=(hash(i,421)-.5)*70*s,y=(HEAD-30)*s+v*120*s;c.save();c.globalAlpha=.75*a*(1-v);c.fillStyle=i%2?'#3a2030':'#5a3a4a';c.beginPath();c.ellipse(x,y,2.6*s,4.2*s,0,0,TAU);c.fill();c.restore();}
 c.save();c.translate(0,CHEST*s);c.scale(1,1.6);const g=c.createRadialGradient(0,0,20*s,0,0,60*s);g.addColorStop(0,'rgba(20,10,20,0)');g.addColorStop(.8,`rgba(20,10,20,${.35*a})`);g.addColorStop(1,'rgba(20,10,20,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,60*s,0,TAU);c.fill();c.restore();return {};}
function cCard(c,t,s,cols){const g=out3(clamp((t-.05)/.2)),fly=clamp((t-.5)/.35);if(fly>=1)return {};const u=out3(fly),x=lerp(0,-200,u)*s,y=lerp(-30,-140,u)*s,sc=g*(1-.5*u);c.save();c.translate(x,y);c.rotate(-.2*u);c.scale(sc,sc);c.globalCompositeOperation='lighter';
 const gg=c.createRadialGradient(0,0,0,0,0,40*s);gg.addColorStop(0,rgba(cols.main,.5));gg.addColorStop(1,rgba(cols.main,0));c.fillStyle=gg;c.fillRect(-40*s,-40*s,80*s,80*s);c.globalCompositeOperation='source-over';c.fillStyle='#1c1428';c.fillRect(-14*s,-20*s,28*s,40*s);c.strokeStyle=cols.main;c.lineWidth=1.6*s;c.strokeRect(-14*s,-20*s,28*s,40*s);c.restore();
 if(t<.3)twinkles(c,0,-30*s,s,t,{n:8,R:40,seed:1950,span:.3});return {};}
function cMind(c,t,s,cols){const HIT=.15;if(t<HIT)return {};mindHit(c,s,cols,t-HIT);return {sq:t-HIT<.06?.03:0};}

B1.push(
 {who:'파트너',col:'gale',items:[
  ['바르카 · 서풍의 돌격','로엔 지원 — 적 하나면 24% · 여럿이면 전체 16% · 뽑기 1 → 초승달 검격이 앞으로 날아감',(c,t,s)=>pVarka(c,t,s,COLORS.gale)],
  ['알베도 · 태양화','두린 지원 — 보호막 · 공격 카드 뽑기 (과녁 = 아군)',(c,t,s)=>pAlbedo(c,t,s,COLORS.geo)],
  ['플린스 · 등불의 창','일루가 지원 — 단일 250% · 일루가 보호막 → 굵은 창 셋, 꽂힐 때마다 번개',(c,t,s)=>pFlins(c,t,s,COLORS.storm)],
  ['네페르 · 사막의 돌려차기','야호다 지원 — 단일 · 균열 2 · 뽑기 2 → 큰 발차기',(c,t,s)=>pNefer(c,t,s,COLORS.venom)],
  ['말라니 · 상어 사냥','키니치(추적) — 전체 120% · 추적흔 3 · 카드 생성 → 곧장 도약 · 큰 물기둥 하나',(c,t,s)=>pMualani(c,t,s,COLORS.water)],
  ['카치나 · 드릴 돌파','키니치(분쇄) — 단일 · 장막 파괴 · 균열 2',(c,t,s)=>pKachina(c,t,s,COLORS.geo)],
  ['리넷 · 엄호','리니 지원 — 보호막 · 버리고 다시 뽑기 (과녁 = 아군)',(c,t,s)=>pLynette(c,t,s,COLORS.wind)],
  ['리넷 · 깜짝 조수','리니 능력 연계 — 전체 20% → 큰 회오리 하나',(c,t,s)=>pLynetteAoe(c,t,s,COLORS.wind)],
  ['타이나리 · 조준 꽃 화살','사이노 지원 — 조준점 · 80% 2연타',(c,t,s)=>pTighnari(c,t,s,COLORS.bloom)],
  ['올로룬 · 영혼의 화살','시틀라리 지원 — 단일 120% · 뽑은 카드 비용만큼 회복',(c,t,s)=>pOroron(c,t,s,COLORS.soul)],
  ['각청 · 성검 낙뢰','감우 지원 — 단일 220%(방어력) → 순간이동 베기 셋 · 낙뢰',(c,t,s)=>pKeqing(c,t,s,COLORS.electro)],
  ['엠버 · 바론 버니','콜레이 지원 — 단일 200% · 위축 · 미끼 → 던짐 · 째깍 · 불 폭발',(c,t,s)=>pAmber(c,t,s,COLORS.bunny)]]},
 {who:'적 · 심연',col:'abyss',items:[
  ['진드기 · 침식의 이빨','5 — 송곳니가 맞물림 · 독 방울',eBite],['진드기 · 균열의 도약','8 — 뛰어들어 내리찍음 · 금',eLeap],
  ['마디벌레 · 흔적 추적','5 — 흔적이 기어 와 발밑에서 촉수',eTrail],['마디벌레 · 마디 휘감기','7 — 마디 덩굴이 감아 조임',eCoil],
  ['추적자 · 추적 표식','5 — 가슴에 표식이 새겨짐',eMark],['추적자 · 갈라진 추격','12 — 갈래낫 X · 무거움',eScythe],
  ['부유체 · 이끌림의 촉수','6 — 물결치는 촉수 채찍',eTentacle],['부유체 · 응시하는 눈','4 · 정신 — 머리 위 눈 → 시선',eGaze],
  ['포식자 · 공허한 변형','6 · 자기 강화 — 가시 껍질이 바뀜',eMorph],['포식자 · 의태 · 강습','16 · 3타 — 가시 셋 불규칙',eLunge],['포식자 · 공허의 속삭임','3 · 정신 — 혼이 머리로 스며듦',eWhisper],
  ['고치 · 코어의 수축','7 — 고리가 빨려 들었다 맥박이 밀려옴',eContract],['고치 · 균열 분출','13 — 발밑이 갈라져 심연이 솟구침 · 무거움',eErupt],['고치 · 맥동하는 공포','4 · 정신 — 심장 박동 두 번',eDread],
  ['모태 · 어둠의 부름','9 — 눈 박힌 구멍 · 촉수',eCall],['모태 · 내리꽂는 그림자','10 — 그림자 가시 불규칙',eShadowSpikes],['모태 · 악몽의 파도','15 · 정신 — 심연의 벽이 덮침',eNightWave]]},
 {who:'적 · 천공',col:'holy',items:[
  ['관측자 · 영역 검출','9 — 초승달 빛이 전장을 훑음',eScan],['관측자 · 관측의 시선','5 · 정신 — 초승달 눈 · 빛살',eCrescentGaze],['관측자 · 관측된 결말','16 — 초승달 칼날 세로 베기 · 무거움',eVerdict],
  ['파수 · 침묵의 검출','9 — 관측의 결정 둘 · 고리',eDetect],['파수 · 타락한 별빛','5 · 정신 — 검보랏빛 별이 떨어짐',eFallenStar],['파수 · 별의 심판','21 — 빛기둥 · 별 문양 · 무거움',eJudgment],
  ['케루빔 · 사도의 부름','10 — 날개 금서 셋',eTomes],['케루빔 · 내리꽂는 광휘','12 — 빛의 창 불규칙',eRadiant],['케루빔 · 천공의 파도','18 · 정신 — 금빛 빛결의 벽',eSkyWave]]},
 {who:'공용',col:'party',items:[
  ['보호막 얻음','공용 보호막 — 반구 막 (과녁 = 아군)',cShield],['보호막이 막음','적 공격이 막에 부딪힘',cBlock],['보호막 깨짐','금이 퍼지고 가라앉으며 옅어짐',cBreak],
  ['회복','발밑 빛 웅덩이 · 떠오르는 빛',cHeal],['균열 1 · 2 · 3','공용 균열 표식',cCrack],['장막 파괴 · 기절','적 장막이 깨져 떨어짐 · 별',(c,t,s)=>cWard(c,t,s,COLORS.holy)],
  ['조준점','타이나리 · 공용',(c,t,s)=>cAim(c,t,s,COLORS.bloom)],['행동력 +1','빛점이 행동력 표시로',(c,t,s)=>cAp(c,t,s,COLORS.jah)],
  ['공격력 증가','위로 솟는 빛 줄기',(c,t,s)=>cBuff(c,t,s,COLORS.lantern)],['위축','처지는 어두운 방울',cWither],['카드 생성','카드가 나타나 덱으로',(c,t,s)=>cCard(c,t,s,COLORS.lantern)],['정신 공격 받음','공용 정신 피격',(c,t,s)=>cMind(c,t,s,COLORS.abyss)]]});
