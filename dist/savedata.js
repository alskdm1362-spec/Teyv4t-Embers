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
// 이미 있는 ID와 겹치면 번호를 붙인다. tag를 주면(QA) 겹치지 않아도 「-tag1」부터 붙인다.
export function uniqueSaveId(id,taken,tag=''){const has=new Set(taken||[]);if(!tag&&!has.has(id))return id;for(let n=1;;n++){const c=`${id}-${tag}${n}`;if(!has.has(c))return c;}}
export const allSaveIds=collection=>Object.values(collection?.saveData||{}).flat().map(e=>e.id);
// 목록 맨 앞에 넣는다. 칸이 다 찼으면 replace를 빼고 넣는다(saveSlotProblem을 먼저 통과해야 한다).
export function storeSaveEntry(collection,hero,entry,{replace=null,tag=''}={}){const list=collection.saveData[hero]??=[];const problem=saveSlotProblem(list,replace);if(problem)throw new Error(problem);
 if(list.length>=SAVE_SLOTS){const i=list.findIndex(e=>e.id===replace);list.splice(i,1);}entry.id=uniqueSaveId(entry.id,allSaveIds(collection),tag);list.unshift(entry);return entry;}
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
