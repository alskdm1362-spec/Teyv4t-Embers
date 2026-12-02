// v0.52 #8: 첫 화면 로딩이 미리 받을 그림 · 글꼴 목록(dist/assets/preload.json)을 만든다.
// 그림을 더하거나 지우면 `node tools/make-preload.mjs`를 다시 돌린다(테스트가 실제 파일과 맞는지 본다).
import {readdirSync,statSync,writeFileSync} from 'node:fs';
import {join,relative,extname} from 'node:path';
const root=new URL('../dist/',import.meta.url).pathname,assets=join(root,'assets');
export const PRELOAD_EXT=['.webp','.png','.jpg','.jpeg','.woff2','.woff'];
// 먼저 보이는 화면부터: 타이틀 · 프롤로그 · 배경 · 전투원 그림 → 나머지 → 가이드 그림.
export const PRELOAD_ORDER=['fonts','prologue','backgrounds','illustrations3','cast36','cast','update25','illustrations','enemies','actors','generated','gear','artifacts','camp','inventory','fx','pixelfx','collapse-stages','guide'];
export function preloadList(){const out=[];const walk=d=>{for(const n of readdirSync(d).sort()){const f=join(d,n),st=statSync(f);if(st.isDirectory())walk(f);else if(PRELOAD_EXT.includes(extname(n).toLowerCase()))out.push({path:relative(root,f).split('\\').join('/'),size:st.size});}};walk(assets);
 const rank=p=>{const i=PRELOAD_ORDER.indexOf(p.split('/')[1]);return i<0?PRELOAD_ORDER.length-1:i;};return out.sort((a,b)=>rank(a.path)-rank(b.path)||a.path.localeCompare(b.path));}
if(import.meta.url===`file://${process.argv[1]}`){const list=preloadList();writeFileSync(join(assets,'preload.json'),JSON.stringify({files:list.map(f=>f.path),bytes:list.reduce((n,f)=>n+f.size,0)})+'\n');console.log(`preload.json: ${list.length} files, ${(list.reduce((n,f)=>n+f.size,0)/1048576).toFixed(1)} MB`);}
