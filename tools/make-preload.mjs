// v0.52 #8 · v0.53 §1-1: 첫 화면 로딩이 미리 받을 그림 · 글꼴 목록(dist/assets/preload.json)을 만든다.
//   node tools/make-preload.mjs          목록을 다시 쓴다(끝에 「n개 · m MB 썼음」을 반드시 출력).
//   node tools/make-preload.mjs --check  쓰지 않고 실제 파일과 비교만 한다. 다르면 차이를 출력하고 종료 코드 1.
// 경로 규칙(tools/ · tests/ 공통): 파일 경로는 fileURLToPath · pathToFileURL로만 만든다.
//   URL.pathname은 Windows에서 /C:/… 가 되고 한글 · 공백 폴더를 %EA… 로 바꾸므로 쓰지 않는다.
import {readdirSync,statSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {join,relative,extname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url)),assets=join(root,'assets'),out=join(assets,'preload.json');
export const PRELOAD_EXT=['.webp','.png','.jpg','.jpeg','.woff2','.woff'];
// 먼저 보이는 화면부터: 타이틀 · 프롤로그 · 배경 · 전투원 그림 → 나머지 → 가이드 그림.
export const PRELOAD_ORDER=['fonts','prologue','backgrounds','illustrations3','cast36','cast','update25','illustrations','enemies','actors','generated','gear','artifacts','camp','inventory','fx','pixelfx','collapse-stages','guide'];
export function preloadList(){const list=[];const walk=d=>{for(const n of readdirSync(d).sort()){const f=join(d,n),st=statSync(f);if(st.isDirectory())walk(f);else if(PRELOAD_EXT.includes(extname(n).toLowerCase()))list.push({path:relative(root,f).split('\\').join('/'),size:st.size});}};walk(assets);
 const rank=p=>{const i=PRELOAD_ORDER.indexOf(p.split('/')[1]);return i<0?PRELOAD_ORDER.length-1:i;};return list.sort((a,b)=>rank(a.path)-rank(b.path)||(a.path<b.path?-1:a.path>b.path?1:0));}
export const preloadDoc=list=>({files:list.map(f=>f.path),bytes:list.reduce((n,f)=>n+f.size,0)});
export function preloadDiff(){const want=preloadList().map(f=>f.path),have=existsSync(out)?JSON.parse(readFileSync(out,'utf8')).files||[]:[];const a=new Set(have),b=new Set(want);
 return {missing:want.filter(p=>!a.has(p)),extra:have.filter(p=>!b.has(p)),order:want.length===have.length&&want.some((p,i)=>p!==have[i])};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.includes('--check')){const d=preloadDiff(),bad=d.missing.length||d.extra.length||d.order;
  if(bad){if(d.missing.length)console.log(`목록에 없는 파일 ${d.missing.length}개:\n  `+d.missing.join('\n  '));if(d.extra.length)console.log(`목록에만 있는 파일 ${d.extra.length}개:\n  `+d.extra.join('\n  '));if(d.order)console.log('순서가 다릅니다.');console.log('preload.json이 실제 파일과 다릅니다. node tools/make-preload.mjs 로 다시 쓰세요.');process.exit(1);}
  console.log(`preload.json 최신: ${preloadList().length}개`);}
 else{const list=preloadList(),doc=preloadDoc(list);writeFileSync(out,JSON.stringify(doc)+'\n');console.log(`preload.json: ${list.length}개 · ${(doc.bytes/1048576).toFixed(1)} MB 썼음`);}
}
