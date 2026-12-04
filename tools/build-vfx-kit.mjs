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
];
export function buildKit(){
 const src={};for(const k of ORDER)src[k]=read(`tools/vfx-demo-src/${k}.js`);
 for(const p of PATCHES){const n=src[p.file].split(p.from).length-1;if(!n||(!p.all&&n!==1))throw new Error(`patch ${p.file}: ${n} matches for ${p.from.slice(0,60)}`);src[p.file]=src[p.file].split(p.from).join(p.to);}
 const body=ORDER.map(k=>`// ===== ${k}.js =====\n${src[k]}`).join('\n');
 // 맨 앞 칸에서 시작하는 선언을 모두 내보낸다(데모는 한 블록 안이라 이름이 겹치지 않는다).
 const names=new Set();for(const m of body.matchAll(/^(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm))names.add(m[1]);
 const head=`// v0.56 이펙트 도구 — tools/build-vfx-kit.mjs가 tools/vfx-demo-src(이펙트 데모 28판)에서 만든다. 손으로 고치지 말 것.\n// 데모 함수는 (c,t,s,cols) → {sq,shake,push}. 원점 = 과녁, 머리 HEAD(-62) · 가슴 CHEST(-22) · 땅 GY(70)·s. 게임 연결은 dist/vfx-demo.js.\n/* eslint-disable */\nexport const KIT={noWing:false,sky:null};\nexport const FIRE_BUDGET={allow:Infinity,used:0};\nexport function skyRect(c,s){const r=KIT.sky&&KIT.sky(c,s);if(r)c.fillRect(r[0],r[1],r[2],r[3]);else c.fillRect(-230*s,-170*s,460*s,260*s);}\n// 하늘빛 층의 세로 그라데이션: 데모는 -170·s → 90·s. 게임은 전장 위쪽(KIT.sky의 윗변)에서 시작하고, 맨 위 20%는 투명에서 차오른다(위 가장자리가 선으로 보이지 않게).\nexport function skyGrad(c,s){const r=KIT.sky&&KIT.sky(c,s);if(!r)return c.createLinearGradient(0,-170*s,0,90*s);const g=c.createLinearGradient(0,r[1],0,90*s),add=g.addColorStop.bind(g),f0=.2;g.addColorStop=(o,col)=>{if(o===0)add(0,String(col).replace(/,[^,]*\\)$/,',0)'));add(f0+o*(1-f0),col);};return g;}\n`;
 return head+body+`\nexport {${[...names].sort().join(',')}};\n`;
}
if(import.meta.url===`file://${process.argv[1]}`){
 const out=buildKit(),path=new URL('dist/vfx-kit.js',root);
 if(process.argv.includes('--check')){const now=fs.existsSync(path)?fs.readFileSync(path,'utf8'):'';if(now!==out){console.error('dist/vfx-kit.js가 tools/vfx-demo-src와 다릅니다. node tools/build-vfx-kit.mjs로 다시 만드세요.');process.exit(1);}console.log('vfx-kit.js: 최신');}
 else{fs.writeFileSync(path,out);console.log(`vfx-kit.js: ${(out.length/1024).toFixed(0)} KB 썼음`);}
}
