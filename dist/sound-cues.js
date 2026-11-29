/* v0.38 sound cue map: engine events and prologue lines -> sound keys in assets/audio/sfx/manifest.json.
   Combat hits, deaths, ward breaks, roulette and collapse are cued inside motion.js at their visual moments;
   this file covers events that have no animation of their own. Pure functions so tests can check the map. */
export const EVENT_CUES={
 travel:{key:'map_step',gain:.7,ui:true},
 rewardClaimed:{key:'reward_claim',gain:.8},
 rewardSkipped:{key:'reward_skip',gain:.6,ui:true},
 epiphany:{key:'spark',gain:.75},
 spark:{key:'spark',gain:.8},
 upgrade:{key:'spark',gain:1},
 awakening:{key:'spark',gain:1},
 level:{key:'spark',gain:.7,delay:220},
 recruit:{key:'recover',gain:.6},
 gold:{key:'gold',gain:.7},
 createCard:{key:'card_flip',gain:.5},
 recordSaved:{key:'save',gain:.7,ui:true},
 saveDataStored:{key:'save',gain:.7,ui:true},
 defeat:{key:'defeat',gain:.85,delay:420},
 ending:{key:'expedition_clear',gain:.9,delay:300},
 // v0.48 성장: 새 소리를 만들지 않고 이미 있는 녹음을 쓴다(장비 · 성유물은 보상 수령음, 잠재력은 빛, 비경 돌파는 원정 완료음).
 gearPicked:{key:'reward_claim',gain:.7},
 artCraft:{key:'reward_claim',gain:.7},
 artDismantle:{key:'gold',gain:.6},
 idleClaim:{key:'gold',gain:.7},
 potUp:{key:'spark',gain:.9},
 potExchange:{key:'gold',gain:.5},
 domainClear:{key:'expedition_clear',gain:.8,delay:200},
};
// One cue per kind per action, so a reward screen that grants three levels does not stack three chimes.
export function eventCues(events=[]){const seen=new Set(),out=[];for(const e of events){const cue=EVENT_CUES[e.type];if(!cue||seen.has(cue.key))continue;seen.add(cue.key);out.push({delay:0,ui:false,...cue});}return out;}
// 도도통신기(나모 님 제공 녹음): 잡음 구간에 들어설 때 초반 잡음, 잡음 줄마다 그 잡음의 짧은 조각, 통신 장면을 떠날 때 끝음.
// v0.38 수정: 합성 비프·주파수 훑기('삐융' 계열)는 쓰지 않는다.
export function prologueCue(lines,index){const line=lines[index],prev=lines[index-1];if(!line)return null;
 if(line.scene==='radio'&&line.noise)return prev?.scene==='radio'?{key:'radio_noise',gain:.8,ui:true}:{key:'radio_glitch',gain:.85,ui:true};
 if(prev?.scene==='radio'&&line.scene!=='radio')return {key:'radio_release',gain:.8,ui:true};
 return null;}
// v0.45: 합성음이던 resource(행동력·버프)와 card_discard(카드가 손을 떠날 때)를 뺐다. 그 자리는 녹음에서 잘라 낸 소리가 맡는다.
// 야호다의 행동력은 태엽 감는 소리(windup), 다른 전투원의 행동력 회복은 빛(recover), 공격 준비는 빛(spark).
export function resourceCue(owner){return owner==='jahoda'?{key:'windup',gain:.9}:{key:'recover',gain:.4};}
export const FOCUS_CUE=Object.freeze({key:'spark',gain:.4});
export function cardLeaveCue(played){return {key:'card_slide',gain:played?.5:.75,ui:true};}
