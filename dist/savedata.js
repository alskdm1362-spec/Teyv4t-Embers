import {localDate} from './version.js';
/* v0.27 per-combatant Save Data. An expedition is a run; when it ends (clear, defeat or
   retreat) each combatant who took part may keep a snapshot of the build they made.
   Snapshots live in collection.saveData, outside the run, and are used by the raid. */
export const SAVE_SLOTS=10;
export const SAVE_OUTCOMES={clear:'클리어',defeat:'전멸',retreat:'귀환',escape:'탈출'};
// v0.48 §3: 탈출 기록은 「탈출 · 거점 이름」으로 적는다.
export const saveOutcomeLabel=e=>e?.outcome==='escape'&&e.escape?.name?`탈출 · ${e.escape.name}`:SAVE_OUTCOMES[e?.outcome]||'';
const clone=x=>JSON.parse(JSON.stringify(x));
/* v0.53 §3 · §4-2: 세이브 칸 수 · 잠금 · ID · 결과 이름 규칙은 여기 한 곳. 엔진과 QA 도구가 같이 쓴다. */
// 칸이 다 찼으면 교체할 기록이 있어야 하고, 잠긴 기록은 교체할 수 없다. 문제가 없으면 null.
export function saveSlotProblem(list,replace){if((list||[]).length<SAVE_SLOTS)return null;const r=list.find(x=>x.id===replace);if(!r)return `세이브 데이터는 전투원당 ${SAVE_SLOTS}개까지입니다. 교체할 기록을 고르세요.`;if(r.locked)return '잠긴 세이브 데이터는 교체할 수 없습니다.';return null;}
/* v0.54 §1-1: 세이브 ID는 한 번 쓰면 다시 쓰지 않는다. 가리키는 곳(프리셋 · 비경 팀 · 레이드 편성)이 있기 때문이다.
   새로 저장할 때마다 collection.saveSerial(늘기만 한다)을 1 올려 ID 끝에 「-s<번호>」를 붙인다. 지운 기록의 ID는 비어 있어도 다시 나오지 않는다. */
export const allSaveIds=collection=>Object.values(collection?.saveData||{}).flat().filter(Boolean).map(e=>e.id);
// 옛 저장에 번호가 없으면 지금 있는 세이브 수에서 시작한다(다음 번호 = 수 + 1).
export function initSaveSerial(collection){if(!Number.isFinite(collection.saveSerial))collection.saveSerial=allSaveIds(collection).length;return collection.saveSerial;}
// 다음 번호로 새 ID를 만든다. 옛 기록이 우연히 같은 꼬리를 갖고 있으면 번호를 더 올린다.
export function nextSaveId(collection,base){initSaveSerial(collection);const has=new Set(allSaveIds(collection));let id;do{collection.saveSerial++;id=`${base}-s${collection.saveSerial}`;}while(has.has(id));return id;}
// 목록 맨 앞에 넣는다. 칸이 다 찼으면 replace를 빼고 넣는다(saveSlotProblem을 먼저 통과해야 한다). ID는 지우기 전에 정한다.
export function storeSaveEntry(collection,hero,entry,{replace=null}={}){const list=collection.saveData[hero]??=[];const problem=saveSlotProblem(list,replace);if(problem)throw new Error(problem);
 entry.id=nextSaveId(collection,entry.id);if(list.length>=SAVE_SLOTS){const i=list.findIndex(e=>e.id===replace);list.splice(i,1);}list.unshift(entry);return entry;}
/* v0.54 §2: 읽을 때 이미 겹친 ID를 정리한다(v0.52 QA 도구가 같은 ID를 여럿 만들었다). 전투원 사이에 겹친 것도 본다.
   전투원 순서대로 각 목록의 위에서부터 훑어, 처음 나온 것(목록 맨 위 = 최신)이 원래 ID를 지키고 나머지는 새 번호를 받는다.
   기록은 지우지 않는다. 그 ID를 가리키던 프리셋 · 팀은 원래 ID 그대로라 맨 위 기록을 계속 가리킨다. 고친 수를 돌려준다. */
export function dedupeSaveIds(collection){initSaveSerial(collection);const seen=new Set(),dup=[];
 for(const list of Object.values(collection.saveData||{}))for(const e of list||[]){if(!e)continue;if(seen.has(e.id))dup.push(e);else seen.add(e.id);}
 for(const e of dup)e.id=nextSaveId(collection,String(e.id).replace(/-s\d+$/,''));return dup.length;}
// 게임에 없는 결과 이름은 읽을 때 고친다(v0.52 QA 도구가 「전멸」을 wipe로 적었다).
export const normalizeOutcome=o=>o==='wipe'?'defeat':o;
// 잠긴 기록은 버릴 수 없다. 문제가 없으면 null.
export const saveDeleteProblem=e=>e?.locked?'잠긴 세이브 데이터는 버릴 수 없습니다. 먼저 잠금을 푸세요.':null;
// Value is a readable measure of how far a build was pushed, in the spirit of CZN's data points.
export function saveValue(entry,cards,equipment){
 let v=0;for(const key of entry.acquired||[])v+=10;v+=Object.keys(entry.upgrades||{}).length*10;v+=Object.keys(entry.sparks||{}).length*20;v+=(entry.removedCards||[]).length*10;
 for(const key of Object.values(entry.equipment||{}).filter(Boolean))v+=equipment[key]?.rarity==='elite'?20:10;v-=(entry.curses||[]).length*5;return Math.max(0,v);
}
export function makeSaveEntry(s,hero,outcome,{cards,equipment,ownedDeck}){
 const h=s.heroes[hero];
 const entry={id:`save-${hero}-${s.seed}-${s.rng}-${s.battlesWon||0}`,hero,outcome,savedAt:localDate(),level:h.level,battlesWon:s.battlesWon||0,node:s.node,
  legacyLoadout:!!h.legacyLoadout,acquired:clone(h.acquired||[]),removedCards:clone(h.removedCards||[]),curses:clone(h.curses||[]),upgrades:clone(h.upgrades||{}),sparks:clone(h.sparks||{}),equipment:clone(h.equipment||{weapon:null,armor:null,accessory:null}),gearWins:h.gearWins||0,
  // v0.48 §7: 그 원정의 심층 단계 = 심층 각인. 레이드에서 각인 1당 공격력 · 방어력 · 체력 +4%.
  ascension:s.veteran?s.ascension||0:0};
 entry.deck=ownedDeck(s,hero).map(c=>c.key);entry.value=saveValue(entry,cards,equipment);return entry;
}
// Overlay a snapshot on a fresh hero state, so the deck rules (ownedDeck) rebuild the same deck.
export function applySaveEntry(hero,entry){
 return {...hero,level:entry.level||1,legacyLoadout:!!entry.legacyLoadout,acquired:clone(entry.acquired||[]),removedCards:clone(entry.removedCards||[]),curses:clone(entry.curses||[]),upgrades:clone(entry.upgrades||{}),sparks:clone(entry.sparks||{}),equipment:clone(entry.equipment||{weapon:null,armor:null,accessory:null}),gearWins:entry.gearWins||0,imprint:entry.ascension||0,stress:0,breakdown:null,retired:false};
}
