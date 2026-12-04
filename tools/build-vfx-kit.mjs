#!/usr/bin/env node
// v0.56 §4: 이펙트 데모 소스(tools/vfx-demo-src, 나모 님이 통과시킨 28판)를 게임 모듈 dist/vfx-kit.js 하나로 묶는다.
// 데모의 그리기 코드는 손대지 않고 그대로 붙인다. 바꾸는 곳은 아래 PATCHES 표의 몇 줄뿐이고, 모두 이유를 적어 둔다.
//   node tools/build-vfx-kit.mjs          → dist/vfx-kit.js를 다시 쓴다
//   node tools/build-vfx-kit.mjs --check  → 다시 만든 결과가 지금 파일과 다르면 실패(테스트 · CI)
import fs from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
// 데모 b1-shell.html이 붙이는 순서 그대로(build1.sh)
const ORDER=['base','new','var','fx2','fx3','fx4','fx5','b1','fx6','fx7'];
const PATCHES=[
 // §4 · §10: 붓털 수는 3~5로 고정(성능). 데모는 2~7을 쓰는 곳이 있다.
 {file:'new',from:"if(!pts||pts.length<2||alpha<=0||w<=.3)return;\n const P=resampleN(pts,72),K=Math.max(3,bristles+2)",to:"if(!pts||pts.length<2||alpha<=0||w<=.3)return;bristles=Math.max(3,Math.min(5,bristles));\n const P=resampleN(pts,72),K=Math.max(3,bristles+2)"},
 // §10: 한 화면에 동시에 도는 불(toonFire)은 8개까지. 게임이 이펙트마다 허용 개수를 정해 준다(새 이펙트부터, 오래된 것이 줄어든다).
 {file:'fx6',from:"blend='source-over'}={}){if(a<=0||W<1||H<3)return;",to:"blend='source-over'}={}){if(a<=0||W<1||H<3)return;if(FIRE_BUDGET.used++>=FIRE_BUDGET.allow)return;"},
 // 두린 필살기의 날개는 게임 원본 durinWing(toon-fire.js)이 두린 자리에서 그린다(choreo wing:'big'). 데모의 옮겨 그린 날개는 게임에서 끈다.
 {file:'fx6',from:"function gameWing(c,ox,oy,t,s,{big=false,hold=.25}={}){",to:"function gameWing(c,ox,oy,t,s,{big=false,hold=.25}={}){if(KIT.noWing)return;"},
 // §2-12: 일루가 · 시틀라리 필살기의 하늘빛 층은 전장 범위 전체(게임이 KIT.sky로 그 사각형을 준다). 데모는 칸 전체라 사각형 가장자리가 안 보였다.
 {file:'fx5',from:"const g=c.createLinearGradient(0,-170*s,0,90*s);g.addColorStop(0,rgba(cols.main,.22*sky));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;c.fillRect(-230*s,-170*s,460*s,260*s)",to:"const g=skyGrad(c,s);g.addColorStop(0,rgba(cols.main,.22*sky));g.addColorStop(1,rgba(cols.main,0));c.fillStyle=g;skyRect(c,s)"},
 {file:'fx6',from:"const g=c.createLinearGradient(0,-170*s,0,90*s);",to:"const g=skyGrad(c,s);"},
 {file:'fx6',from:"c.fillStyle=g;c.fillRect(-230*s,-170*s,460*s,260*s);",to:"c.fillStyle=g;skyRect(c,s);"},
 // §8: 같은 kind의 천공판은 불 띠에도 천공 팔레트(TF_HOLY)를 쓴다 — cols.tf가 있으면 그것을.
 {file:'fx7',all:true,from:"pal:TF_ABYSS",to:"pal:(cols&&cols.tf)||TF_ABYSS"},
 // 성능(v0.57): 별도 캔버스(off)는 그리는 범위(이펙트 좌표의 사각형)만 지우고 그 범위만 옮긴다. 데모는 화면 전체를 매번 지우고 옮겼다(리니 폭발은 화면 전체에 번짐까지).
 {file:'fx2',from:"let _off=null;function off(c){const cv=c.canvas;if(!_off)_off=document.createElement('canvas');if(_off.width!==cv.width||_off.height!==cv.height){_off.width=cv.width;_off.height=cv.height;}const o=_off.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,_off.width,_off.height);o.setTransform(c.getTransform());return o;}",to:"let _off=null,_offR=[0,0,0,0];function off(c,x0,y0,x1,y1){const cv=c.canvas;if(!_off)_off=document.createElement('canvas');if(_off.width!==cv.width||_off.height!==cv.height){_off.width=cv.width;_off.height=cv.height;}const o=_off.getContext('2d'),m=c.getTransform();_offR=offRect(m,cv,x0,y0,x1,y1);o.setTransform(1,0,0,1,0,0);o.clearRect(..._offR);o.setTransform(m);return o;}"},
 {file:'fx2',from:"if(hasDOM){const o=off(c);",to:"if(hasDOM){const o=off(c,x-250*k*s,y-280*k*s,x+250*k*s,y+230*k*s);"},
 {file:'fx2',from:"c.shadowBlur=10;c.drawImage(_off,0,0);",to:"c.shadowBlur=10;offBlit(c);"},
 {file:'fx2',from:"function groundCloud(c,x,s,v,k=1,cl=null){const y=GY(s);if(v>1.05)return;const o=off(c);",to:"function groundCloud(c,x,s,v,k=1,cl=null){const y=GY(s);if(v>1.05)return;const o=off(c,x-130*k*s,y-190*k*s-60*s,x+130*k*s,y+50*k*s);"},
 {file:'fx2',from:"c.globalAlpha=1;c.drawImage(_off,0,0);c.restore();\n const ga=",to:"c.globalAlpha=1;offBlit(c);c.restore();\n const ga="},
 {file:'fx6',from:"const tq=Math.floor(t*step)/step,o=off(c),N=36;",to:"const tq=Math.floor(t*step)/step,o=off(c,Math.min(A[0],B[0],C[0])-th1,Math.min(A[1],B[1],C[1])-th1,Math.max(A[0],B[0],C[0])+th1,Math.max(A[1],B[1],C[1])+th1),N=36;"},
 {file:'fx6',from:"const tq=Math.floor(t*step)/step,o=off(c),N=30;",to:"const tq=Math.floor(t*step)/step,FR=1.3*(hl+th*(1+bow)),o=off(c,cx-FR,cy-FR,cx+FR,cy+FR),N=30;"},
 {file:'fx6',from:"const tq=Math.floor(t*step)/step,o=off(c);\n o.save();o.translate(cx,cy);o.scale(1,sq);",to:"const tq=Math.floor(t*step)/step,o=off(c,cx-R*1.3,cy-R*1.3,cx+R*1.3,cy+R*1.3);\n o.save();o.translate(cx,cy);o.scale(1,sq);"},
 {file:'fx6',all:true,from:"c.globalAlpha=a;c.drawImage(_off,0,0);",to:"c.globalAlpha=a;offBlit(c);"},
 // §2(v0.57): 낙뢰(사이노 필살기 cBolt · 플린스 pFlins · 각청 pKeqing)는 화면 맨 위(KIT.top)에서 시작해 과녁의 실제 발밑(KIT.floor — 이펙트를 키워도 땅은 그대로)에 꽂힌다.
 // 성능: 번개 리본의 번짐(shadowBlur)은 키운 배율을 따라 커지지 않게 상한(24 · 10px).
 {file:'fx3',from:"function cBolt(c,t,s,cols){const top=-150*s;",to:"function cBolt(c,t,s,cols){const top0=-150*s,top=TOP(c,top0);"},
 {file:'fx3',from:"const P=boltPts(-30*s,top,10*s,top+30*s,fr+40,5,14*s);",to:"const P=boltPts(-30*s,top0,10*s,top0+30*s,fr+40,5,14*s);"},
 {file:'fx3',from:"bolt(c,x0*s,top-10*s,x1*s,GY(s),s,cols,",to:"bolt(c,x0*s,top-10*s,x1*s,FLOOR(s),s,cols,"},
 {file:'fx3',from:"boltGround(c,x1*s,s,cols,v,k);sparkLines(c,x1*s,GY(s)-4*s,",to:"boltGround(c,x1*s,s,cols,v,k);sparkLines(c,x1*s,FLOOR(s)-4*s,"},
 {file:'fx3',from:"function boltGround(c,x,s,cols,v,k=1){if(v<0)return;const y=GY(s),",to:"function boltGround(c,x,s,cols,v,k=1){if(v<0)return;const y=FLOOR(s),"},
 {file:'fx7',from:"const ca=Math.sin(an),cb=Math.cos(an),y1=GY(s)+4*s,",to:"const ca=Math.sin(an),cb=Math.cos(an),y1=FLOOR(s)+4*s,"},
 {file:'fx7',from:"hy=lerp(-230*s,y1,u)",to:"hy=lerp(TOP(c,-230*s),y1,u)"},
 {file:'fx7',from:"top=[x1+(hash(i,85)-.5)*50*s,-240*s];",to:"top=[x1+(hash(i,85)-.5)*50*s,TOP(c,-240*s)];"},
 {file:'fx7',from:"const y1=lerp(-200,CHEST,u)*s;calli(c,[[2*s,-200*s],[0,y1]],",to:"const y0=TOP(c,-200*s),y1=lerp(y0,CHEST*s,u);calli(c,[[2*s,y0],[0,y1]],"},
 {file:'fx7',from:"brushStroke(c,[[2*s,-200*s],[0,y1]],{w:9*s*fade,",to:"brushStroke(c,[[2*s,y0],[0,y1]],{w:9*s*fade,"},
 {file:'fx7',from:"if(te>=0)bolt(c,0,-200*s,0,GY(s),s,cols,",to:"if(te>=0)bolt(c,0,y0,0,FLOOR(s),s,cols,"},
 {file:'fx3',from:"c.shadowBlur=18*s;",to:"c.shadowBlur=Math.min(18*s,24);"},
 {file:'fx3',from:"c.shadowBlur=6*s;",to:"c.shadowBlur=Math.min(6*s,10);"},
 // §3(v0.57): 시틀라리 필살기의 내려오는 별빛은 아군 전체 폭(KIT.allies)에 고르게, 별 30개. 바닥 웅덩이도 그 폭으로. 땅은 실제 발밑(FLOOR).
 {file:'fx6',from:"const ax=-140*s;for(let i=0;i<12;i++){const t0=.3+.07*i+.05*hash(i,311),v=t-t0;if(v<0)continue;const x=ax+(hash(i,312)-.5)*95*s,y0=(-150+40*hash(i,313))*s,y=y0+v*(150+50*hash(i,315))*s,yG=GY(s)-8*s,",to:"const AL=allySpan(c),ax=AL?(AL[0]+AL[1])/2:-140*s,aw=AL?AL[1]-AL[0]:95*s,NS=AL?30:12;for(let i=0;i<NS;i++){const t0=.3+(AL?.028:.07)*i+.05*hash(i,311),v=t-t0;if(v<0)continue;const x=ax+(hash(i,312)-.5)*aw,y0=(-150+40*hash(i,313))*s,y=y0+v*(150+50*hash(i,315))*s,yG=FLOOR(s)-8*s,"},
 {file:'fx6',from:"c.translate(ax,GY(s));c.scale(1,.24);const pg=c.createRadialGradient(0,0,0,0,0,110*s);pg.addColorStop(0,`rgba(200,220,255,${.35*pa})`);pg.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=pg;c.beginPath();c.arc(0,0,110*s,0,TAU)",to:"const PR=AL?aw*.62:110*s;c.translate(ax,FLOOR(s));c.scale(1,.24);const pg=c.createRadialGradient(0,0,0,0,0,PR);pg.addColorStop(0,`rgba(200,220,255,${.35*pa})`);pg.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=pg;c.beginPath();c.arc(0,0,PR,0,TAU)"},
 // §1(v0.57): 일루가 · 감우 필살기 안의 보호막 돔은 키우지 않는다(보호막 이펙트 제외 지시). 그 부분만 KIT.ungrow로 원래 크기 · 자리로 되돌려 그린다.
 {file:'fx5',from:"\n const sh=clamp((t-.98)/.2)*(1-clamp((t-1.45)/.15));if(sh>0){const C2=[0,-10*s],R=78*s",to:"\n c.save();unGrow(c);const sh=clamp((t-.98)/.2)*(1-clamp((t-1.45)/.15));if(sh>0){const C2=[0,-10*s],R=78*s"},
 {file:'fx5',from:"twinkles(c,C2[0],C2[1],s,t-.98,{n:12,R:90,seed:1300,span:.4});}\n return {};}",to:"twinkles(c,C2[0],C2[1],s,t-.98,{n:12,R:90,seed:1300,span:.4});}\n c.restore();return {};}"},
 {file:'fx5',from:"\n const sv=t-(UPT+.12),sh=",to:"\n c.save();unGrow(c);const sv=t-(UPT+.12),sh="},
 {file:'fx5',from:"twinkles(c,C2[0],C2[1],s,sv,{n:12,R:90,seed:1400,span:.5});}\n return {};}",to:"twinkles(c,C2[0],C2[1],s,sv,{n:12,R:90,seed:1400,span:.5});}\n c.restore();return {};}"},
];
export function buildKit(){
 const src={};for(const k of ORDER)src[k]=read(`tools/vfx-demo-src/${k}.js`);
 for(const p of PATCHES){const n=src[p.file].split(p.from).length-1;if(!n||(!p.all&&n!==1))throw new Error(`patch ${p.file}: ${n} matches for ${p.from.slice(0,60)}`);src[p.file]=src[p.file].split(p.from).join(p.to);}
 const body=ORDER.map(k=>`// ===== ${k}.js =====\n${src[k]}`).join('\n');
 // 맨 앞 칸에서 시작하는 선언을 모두 내보낸다(데모는 한 블록 안이라 이름이 겹치지 않는다).
 const names=new Set();for(const m of body.matchAll(/^(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm))names.add(m[1]);
 const head=`// v0.56 이펙트 도구 — tools/build-vfx-kit.mjs가 tools/vfx-demo-src(이펙트 데모 28판)에서 만든다. 손으로 고치지 말 것.\n// 데모 함수는 (c,t,s,cols) → {sq,shake,push}. 원점 = 과녁, 머리 HEAD(-62) · 가슴 CHEST(-22) · 땅 GY(70)·s. 게임 연결은 dist/vfx-demo.js.\n/* eslint-disable */\nexport const KIT={noWing:false,sky:null,top:null,floor:null,allies:null,ungrow:null};\nexport const FIRE_BUDGET={allow:Infinity,used:0};\nexport function skyRect(c,s){const r=KIT.sky&&KIT.sky(c,s);if(r)c.fillRect(r[0],r[1],r[2],r[3]);else c.fillRect(-230*s,-170*s,460*s,260*s);}\n// 하늘빛 층의 세로 그라데이션: 데모는 -170·s → 90·s. 게임은 전장 위쪽(KIT.sky의 윗변)에서 시작하고, 맨 위 20%는 투명에서 차오른다(위 가장자리가 선으로 보이지 않게).\nexport function skyGrad(c,s){const r=KIT.sky&&KIT.sky(c,s);if(!r)return c.createLinearGradient(0,-170*s,0,90*s);const g=c.createLinearGradient(0,r[1],0,90*s),add=g.addColorStop.bind(g),f0=.2;g.addColorStop=(o,col)=>{if(o===0)add(0,String(col).replace(/,[^,]*\\)$/,',0)'));add(f0+o*(1-f0),col);};return g;}\n// v0.57 낙뢰: 화면 맨 위의 이펙트 좌표 높이(게임이 KIT.top으로 준다, 없으면 데모 값)와 과녁의 실제 땅 높이(KIT.floor, 없으면 GY).\nexport function TOP(c,fallback){const y=KIT.top&&KIT.top(c);return y==null?fallback:Math.min(y,fallback);}\n// 아군 무리가 선 가로 범위 [왼쪽, 오른쪽](이펙트 좌표, 게임이 KIT.allies로 준다). 없으면 null(데모 값).\nexport function allySpan(c){const r=KIT.allies&&KIT.allies(c);return r&&r[1]>r[0]?r:null;}\n// 키운 이펙트 안에서 키우지 않을 부분(보호막 돔): 게임이 KIT.ungrow={dy,k}로 원래 원점까지의 거리와 1/배율을 준다.\nexport function unGrow(c){const u=KIT.ungrow;if(u&&u.k!==1){c.translate(0,u.dy);c.scale(u.k,u.k);}}\nexport function FLOOR(s){return KIT.floor==null?GY(s):KIT.floor;}\n// 성능(v0.57): 별도 캔버스에서 쓰는 범위. 이펙트 좌표의 사각형(x0,y0)~(x1,y1)을 지금 변환으로 화면 픽셀 사각형으로 바꿔 캔버스 안으로 자른다. 범위를 안 주면 전체.\nexport function offRect(m,cv,x0,y0,x1,y1){if(x1===undefined)return [0,0,cv.width,cv.height];const X=[],Y=[];for(const [px,py] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){X.push(m.a*px+m.c*py+m.e);Y.push(m.b*px+m.d*py+m.f);}const l=Math.max(0,Math.floor(Math.min(...X))-2),t=Math.max(0,Math.floor(Math.min(...Y))-2),r=Math.min(cv.width,Math.ceil(Math.max(...X))+2),b=Math.min(cv.height,Math.ceil(Math.max(...Y))+2);return [l,t,Math.max(0,r-l),Math.max(0,b-t)];}\n// 별도 캔버스의 그 범위만 원래 캔버스로(변환 없는 상태에서 부른다)\nexport function offBlit(c){const R=_offR;if(R[2]>=1&&R[3]>=1)c.drawImage(_off,R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]);}\n`;
 return head+body+`\nexport {${[...names].sort().join(',')}};\n`;
}
if(import.meta.url===`file://${process.argv[1]}`){
 const out=buildKit(),path=new URL('dist/vfx-kit.js',root);
 if(process.argv.includes('--check')){const now=fs.existsSync(path)?fs.readFileSync(path,'utf8'):'';if(now!==out){console.error('dist/vfx-kit.js가 tools/vfx-demo-src와 다릅니다. node tools/build-vfx-kit.mjs로 다시 만드세요.');process.exit(1);}console.log('vfx-kit.js: 최신');}
 else{fs.writeFileSync(path,out);console.log(`vfx-kit.js: ${(out.length/1024).toFixed(0)} KB 썼음`);}
}
