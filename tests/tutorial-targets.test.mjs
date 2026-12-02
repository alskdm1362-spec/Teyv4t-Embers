// v0.53 §4-1 튜토리얼 대상 검사: 튜토리얼 단계마다 그 단계를 재현한 QA 장면에서 `target` 선택자가 하나 이상 잡히는지 본다.
// 화면을 고치다 선택자가 깨지면 이 테스트가 실패한다.
// - 「그림」: 그 화면을 만드는 실제 함수(clear-screen.js · growth-ui.js · record-ui.js · menu-ui.js)로 HTML을 만들고, 아래 작은 선택자 판정기로 찾는다.
// - 「app」: dist/app.js만 그리는 화면(로비 · 세이브 기록 · 인물 · 전투)은 Node에서 그릴 수 없어, 선택자의 class · data 값이 app.js에서
//   그 모양으로 만들어지는지 본다(문자열 검사).
// v0.54 §4-2: 이 파일은 빠른 1차 검사다. **최종 확인은 브라우저 검사** tools/tutorial-targets.py — Actions의 browser 작업이
//   첫 원정 · 첫 클리어의 모든 단계(전멸 → 다시 도전, 튜토리얼 비경의 철수 버튼 없음 포함)를 실제 화면에서 진행한다.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {qaFixture} from '../dist/qa-fixtures.js';
import {FARM_STEPS} from '../dist/farm-tutorial.js';
import {TUTORIAL_TARGETS} from '../dist/tutorial-focus.js';
import {clearScreenView,domainClearRewards,DOMAIN_CLEAR_ACTIONS} from '../dist/clear-screen.js';
import {domainView,artifactTabView,artEquipView} from '../dist/growth-ui.js';
import {teamSlot,recordPickerView,presetChips} from '../dist/record-ui.js';
import {surfaceMarkup} from '../dist/menu-ui.js';
import {HEROES,teamEntries,act} from '../dist/engine.js';
const appSrc=fs.readFileSync(fileURLToPath(new URL('../dist/app.js',import.meta.url)),'utf8');

/* ---------- 작은 HTML 트리 + 선택자 판정기(태그 · #id · .class · [attr] · [attr="v"] · :not(…) · 자손 공백) ---------- */
const VOID=new Set(['img','input','br','hr','meta','link','source','area','col','embed','param','track','wbr']);
export function parseHtml(html){const root={tag:'#root',attrs:{},parent:null,kids:[]};let cur=root;const re=/<!--[\s\S]*?-->|<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;let m;
 while((m=re.exec(html))){if(m[0].startsWith('<!--'))continue;if(m[1]){let n=cur;while(n&&n.tag!==m[1].toLowerCase())n=n.parent;if(n)cur=n.parent||root;continue;}
  const attrs={};for(const a of m[3].matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))attrs[a[1].toLowerCase()]=a[2]??a[3]??a[4]??'';
  const node={tag:m[2].toLowerCase(),attrs,parent:cur,kids:[]};cur.kids.push(node);if(!m[4]&&!VOID.has(node.tag))cur=node;}
 return root;}
const all=n=>n.kids.flatMap(k=>[k,...all(k)]);
function compound(src){const c={tag:null,id:null,cls:[],attr:[],not:[]};let s=src.trim();
 const tm=/^[a-zA-Z][a-zA-Z0-9-]*/.exec(s);if(tm){c.tag=tm[0].toLowerCase();s=s.slice(tm[0].length);}
 while(s){let m;if((m=/^#([\w-]+)/.exec(s))){c.id=m[1];}else if((m=/^\.([\w-]+)/.exec(s))){c.cls.push(m[1]);}else if((m=/^\[([\w-]+)(?:="([^"]*)")?\]/.exec(s))){c.attr.push([m[1],m[2]]);}
  else if((m=/^:not\(((?:[^()]|\([^()]*\))*)\)/.exec(s))){c.not.push(compound(m[1]));}else throw new Error('모르는 선택자: '+src);s=s.slice(m[0].length);}
 return c;}
function hit(n,c){if(c.tag&&n.tag!==c.tag)return false;if(c.id&&n.attrs.id!==c.id)return false;const cl=(n.attrs.class||'').split(/\s+/);if(c.cls.some(x=>!cl.includes(x)))return false;
 if(c.attr.some(([k,v])=>!(k in n.attrs)||(v!=null&&n.attrs[k]!==v)))return false;if(c.not.some(x=>hit(n,x)))return false;return true;}
function parts(sel){const out=[];let depth=0,cur='';for(const ch of sel.trim()){if(ch==='['||ch==='(')depth++;if(ch===']'||ch===')')depth--;if(/\s/.test(ch)&&!depth){if(cur)out.push(cur);cur='';}else cur+=ch;}if(cur)out.push(cur);return out.map(compound);}
export function select(root,sel){const ps=parts(sel),last=ps.pop();return all(root).filter(n=>{if(!hit(n,last))return false;let i=ps.length-1,p=n.parent;while(i>=0&&p){if(hit(p,ps[i]))i--;p=p.parent;}return i<0;});}
// QA 화면에서는 모달이 #overlay 안에 그려진다.
const inOverlay=html=>parseHtml(`<div id="overlay">${html}</div>`);

/* ---------- 장면 ---------- */
const S=(name,edit=s=>s)=>edit(qaFixture(name));
const growth=()=>S('growth');
function domainResultScene(){const s=S('domainResult'),r=s.lastDomainResult,gr=s.collection.growth,arts=r.drops.map(id=>gr.artifacts.find(a=>a.id===id)).filter(Boolean);return {s,r,arts};}
const clearHtml=()=>{const {r,arts}=domainResultScene();return surfaceMarkup('비경 돌파',clearScreenView({party:r.party,stats:r.stats,rewards:domainClearRewards(arts),...DOMAIN_CLEAR_ACTIONS(r)}),'domain-result');};
const teamHtml=(fill=0)=>{const s=growth(),ids=Object.keys(HEROES).flatMap(h=>s.collection.saveData[h]||[]).slice(0,fill).map(e=>e.id);s.collection.domainTeam=[0,1,2].map(i=>ids[i]||null);const team=teamEntries(s,s.collection.domainTeam);
 return surfaceMarkup('팀 편성',domainView(s,{tab:'team',pick:1,team:{slots:team.map((e,i)=>teamSlot(e,i,'domain')).join(''),presets:presetChips(s.collection.presets,'domain')}}),'domain');};
const pickerHtml=()=>{const s=growth(),allSaves=Object.keys(HEROES).flatMap(h=>s.collection.saveData[h]||[]);return surfaceMarkup('기록',recordPickerView({all:allSaves,team:[null,null,null],slot:0,ctx:'domain'}),'record-pick');};
const equipScene=()=>{const s=growth(),a=s.collection.growth.artifacts[0];return {s,a};};

/* 단계 → 재현 장면. kind: 'view'(실제 함수로 그림) · 'app'(app.js 소스) */
export const FARM_SCENES={
 save:{kind:'app',scene:'ending → 「확인」(세이브 데이터 기록)',tokens:{cls:['save-decision','keep'],action:['save-keep']}},
 lobby:{kind:'app',scene:'세이브 기록을 마친 화면',tokens:{action:['close-expedition']}},
 domain:{kind:'app',scene:'lobby(원정 보상 창 → 비경 단추)',tokens:{action:['gain-close','open-domain']}},
 pick:{kind:'view',scene:'growth → 비경',html:()=>surfaceMarkup('비경',domainView(growth(),{tab:'domains',pick:1}),'domain')},
 fill:{kind:'view',scene:'growth → 비경 팀 편성(빈 자리) · 기록 화면',html:[()=>teamHtml(0),pickerHtml],ui:[{modal:'domain'},{modal:'record-pick'}]},
 enter:{kind:'view',scene:'growth → 비경 팀 편성(세 자리)',html:()=>teamHtml(3)},
 battle:{kind:'quiet'},
 loot:{kind:'view',scene:'domainResult',html:clearHtml},
 ack:{kind:'view',scene:'domainResult',html:clearHtml},
 leave:{kind:'view',scene:'growth → 비경',html:()=>surfaceMarkup('비경',domainView(growth(),{tab:'domains'}),'domain')},
 people:{kind:'app',scene:'lobby',tokens:{action:['lobby-personnel']}},
 lohen:{kind:'app',scene:'lobby → 인물',tokens:{action:['czn-hero']}},
 tab:{kind:'app',scene:'lobby → 인물 → 로엔',tokens:{action:['czn-tab'],data:['artifacts']}},
 slot:{kind:'view',scene:'growth → 인물 → 성유물 탭',html:()=>{const {s}=equipScene();return surfaceMarkup('상세 정보',artifactTabView(s,'lohen',0),'lobby-personnel');},state:()=>equipScene().s},
 item:{kind:'view',scene:'growth → 성유물 칸 → 장착 화면',html:()=>{const {s,a}=equipScene();return surfaceMarkup('성유물',artEquipView(s,'lohen',{slot:a.slot,sel:null}),'art-equip');},state:()=>{const {s,a}=equipScene();s.collection.farmTutorial={step:14,art:a.id};return s;}},
 subs:{kind:'view',scene:'growth → 장착 화면(성유물 고름)',html:()=>{const {s,a}=equipScene();return surfaceMarkup('성유물',artEquipView(s,'lohen',{slot:a.slot,sel:a.id}),'art-equip');}},
 equip:{kind:'view',scene:'growth → 장착 화면(성유물 고름)',html:()=>{const {s,a}=equipScene();return surfaceMarkup('성유물',artEquipView(s,'lohen',{slot:a.slot,sel:a.id}),'art-equip');}},
};
// 첫 원정 튜토리얼: 전투 · 거점 · 로비는 app.js가 그린다. 손패 「hand:키」는 장면의 손패에 그 카드가 있는지도 본다.
export const FIRST_SCENES={cost:'tutorial','attack-select':'tutorial','attack-use':'tutorial','defense-select':'tutorial','defense-use':'tutorial','end-turn':'tutorial',refill:'tutorial','partner-intro':'partner','partner-select':'partner','partner-use':'partner',free:'tutorial','lobby-guide':'tutorialBase','return-guide':'tutorialLobby'};

function appHas(sel){for(const c of parts(sel)){for(const k of c.cls)assert.ok(new RegExp(`class="[^"]*\\b${k}\\b|'${k}'|\\b${k}\\b[^"]*"`).test(appSrc)||appSrc.includes(k),`app.js에 class ${k}가 없습니다 (${sel})`);
  for(const [k,v] of c.attr){if(k==='data-action'&&v)assert.ok(appSrc.includes(`'${v}'`)||appSrc.includes(`"${v}"`),`app.js에 data-action ${v}가 없습니다 (${sel})`);else assert.ok(appSrc.includes(k.replace(/^data-/,'data-'))||appSrc.includes(k.replace(/^data-/,'').replace(/-([a-z])/g,(_,x)=>x.toUpperCase())),`app.js에 ${k}가 없습니다 (${sel})`);}}}

test('v0.53 §4-1: every first-clear tutorial step has a QA scene and its target is found there',()=>{
 for(const st of FARM_STEPS){const row=FARM_SCENES[st.id];assert.ok(row,`단계 ${st.id}의 장면이 표에 없습니다`);if(row.kind==='quiet'){assert.ok(st.quiet);continue;}
  const htmls=[row.html].flat(),uis=row.ui||[{}];
  if(row.kind==='view')htmls.forEach((h,i)=>{const state=row.state?.()||growth(),sel=st.target(state,{modal:'',...uis[i]});const found=select(inOverlay(h()),sel);assert.ok(found.length>=1,`단계 ${st.id}: 「${row.scene}」에서 ${sel}가 잡히지 않습니다`);});
  else{const sel=st.target(growth(),{modal:''});appHas(sel);if(st.id==='domain')appHas(st.target(growth(),{modal:'run-gain'}));}
 }
});

test('v0.53 §4-1: the old clear-screen selector is caught (proof that the check bites)',()=>{
 const root=inOverlay(clearHtml());assert.equal(select(root,'#overlay .cs-arts .art-cell').length,0,'v0.52 클리어 화면에는 옛 선택자가 없다');assert.ok(select(root,'#overlay [data-action="clear-art"]').length>=1);
 assert.equal(select(inOverlay('<div class="a"><button class="b" disabled data-action="x"></button></div>'),'.a [data-action="x"]:not([disabled])').length,0,':not 판정');
});

test('v0.53 §4-1: every first-run tutorial step has a QA scene and its targets are drawn by app.js',()=>{
 for(const [step,sels] of Object.entries(TUTORIAL_TARGETS)){const scene=FIRST_SCENES[step];assert.ok(scene,`단계 ${step}의 장면이 표에 없습니다`);const s=qaFixture(scene);
  for(const sel of sels){if(sel.startsWith('hand:')){const key=sel.slice(5);assert.ok(s.battle?.hand.some(c=>c.key===key),`장면 ${scene}의 손패에 ${key}가 없습니다 (단계 ${step})`);appHas('.hand [data-card]');}else appHas(sel);}}
});
