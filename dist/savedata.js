import {localDate} from './version.js';
/* v0.27 per-combatant Save Data. An expedition is a run; when it ends (clear, defeat or
   retreat) each combatant who took part may keep a snapshot of the build they made.
   Snapshots live in collection.saveData, outside the run, and are used by the raid. */
export const SAVE_SLOTS=10;
export const SAVE_OUTCOMES={clear:'클리어',defeat:'전멸',retreat:'귀환',escape:'탈출'};
// v0.48 §3: 탈출 기록은 「탈출 · 거점 이름」으로 적는다.
export const saveOutcomeLabel=e=>e?.outcome==='escape'&&e.escape?.name?`탈출 · ${e.escape.name}`:SAVE_OUTCOMES[e?.outcome]||'';
const clone=x=>JSON.parse(JSON.stringify(x));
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
