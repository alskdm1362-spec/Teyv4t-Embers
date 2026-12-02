// v0.43: 카드 설명 꾸미기.
//  · 키워드(유일 · 보존 …)는 맨 위 한 줄, 금색
//  · 숫자는 하늘색
//  · 전술 각성 · 잔불 각성으로 달라진 글은 녹색
//  · 그 밖에 짚어 줄 말(「카드 이름」, 잔불 고유 용어)은 굵게
import {keywordLine,EMBER_TERMS} from './keywords.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TERMS=Object.values(EMBER_TERMS).map(t=>t.name).filter(n=>n&&n.length>1).sort((a,b)=>b.length-a.length);
const NUMBER=/[+\-−]?\d+(?:\.\d+)?(?:~\d+)?%?(?:\s?[×x]\s?\d+)?/g;
export function splitKeywords(desc,keywords=[]){const line=keywordLine(keywords||[]),text=String(desc||'');return line&&text.startsWith(line+'. ')?[line,text.slice(line.length+2)]:['',text];}
// 낱말 단위로 견줘, 기준 글에 없던 낱말을 찾는다(최장 공통 부분열).
export function addedWords(base,now){
 const a=String(base||'').match(/\S+/g)||[],b=String(now||'').match(/\S+/g)||[],n=a.length,m=b.length,t=Array.from({length:n+1},()=>new Uint16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
 const added=new Array(m).fill(true);for(let i=0,j=0;i<n&&j<m;){if(a[i]===b[j]){added[j]=false;i++;j++;}else if(t[i+1][j]>=t[i][j+1])i++;else j++;}
 return b.map((word,k)=>({word,added:added[k]}));
}
function mark(text){
 let html=esc(text).replace(/「[^」]+」/g,m=>`<b>${m}</b>`);
 // 태그 밖의 글자만 손댄다.
 html=html.split(/(<[^>]+>)/).map((part,i,all)=>{if(part.startsWith('<'))return part;const inBold=all.slice(0,i).filter(p=>p==='<b>').length>all.slice(0,i).filter(p=>p==='</b>').length;
  let out=part;if(!inBold)for(const term of TERMS)out=out.split(term).join(`\u0001${term}\u0002`);
  out=out.replace(NUMBER,n=>`<span class="ct-num">${n}</span>`);return out.replace(/\u0001/g,'<b>').replace(/\u0002/g,'</b>');}).join('');
 return html;
}
// desc: 엔진이 만든 설명(키워드 줄 포함). base: 각성 전 설명(있으면 달라진 부분을 녹색으로).
export function cardTextHTML(desc,{keywords=[],base=null}={}){
 const [kw,body]=splitKeywords(desc,keywords);let html;
 if(base!=null&&String(base).trim()&&!body.startsWith(String(base).trim())){
  const words=addedWords(base,body),runs=[];for(const w of words){const last=runs.at(-1);if(last&&last.added===w.added)last.words.push(w.word);else runs.push({added:w.added,words:[w.word]});}
  html=runs.map(r=>r.added?`<span class="ct-new">${mark(r.words.join(' '))}</span>`:mark(r.words.join(' '))).join(' ');
 }else html=mark(body);
 return (kw?`<span class="ct-kw">[ ${esc(kw)} ]</span>`:'')+`<span class="ct-body">${html}</span>`;
}

/* v0.54 §8-3: 파트너 패시브 설명은 문장(마침표 + 공백)마다 한 줄, 「 · 」로 덧붙인 항목들은 마지막 한 줄.
   숫자 속 마침표(1.5배)에서는 자르지 않는다. 파트너 설명이 나오는 모든 곳이 이 함수를 쓴다(인물 상세 파트너 탭 · 상태 화면). */
export function partnerLines(desc){const text=String(desc||'').trim(),cut=text.indexOf('. · '),[body,extra]=cut>=0?[text.slice(0,cut+1),text.slice(cut+4)]:[text,''];
 return [...body.split(/(?<=\.)\s+/).map(s=>s.trim()).filter(Boolean),...(extra?[extra]:[])];}
export const partnerDescHTML=desc=>partnerLines(desc).map(l=>`<span class="pd-line">${esc(l)}</span>`).join('');
// 설명이 길면 글자를 한 단계(long) · 두 단계(xlong) 줄인다 — 스크롤 없이 한 화면에 들어가게(나모 님 12-03). 최소 크기는 CSS에서 정한다.
export const PARTNER_LONG=120,PARTNER_XLONG=145;
export const partnerDescLen=desc=>{const n=String(desc||'').length;return n>=PARTNER_XLONG?'xlong':n>=PARTNER_LONG?'long':'';};
