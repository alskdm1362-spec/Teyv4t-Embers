import {V2_CARDS} from './cards-v2.js';
import {isNewCast,standingArt,supportCutinArt,injuryArt,skillArt,collapseCardArt} from './cast36.js';
import {collapseArt} from './collapse-art.js';
import {SPRITE_TUNE,SPRITE_NUDGE,spriteTune} from './layout-tuning.js';
// Every visual role resolves to the supplied archive, never a battle sprite fallback.
export const CAST_IDS=Object.freeze(['lohen','durin','illuga','jahoda','kinich','lyney','cyno','citlali','ganyu','collei']);
// v0.49 §2-0: 발 위치 · 좌우 보정 · 그림 배율은 dist/layout-tuning.js(SPRITE_TUNE · SPRITE_NUDGE)에 있다. 아래 셋은 예전 모양 그대로 읽어 주는 창이다.
// v0.39: 발 위치(그림 너비 대비 0~1) — 그림마다 몸이 캔버스 가운데에 있지 않아서, 맨 아래 몇 줄의 발 너비로 잰 값. 화면에서는 이 점이 전투원 자리(발판 고리)의 가운데에 온다(docs/V039-BATTLE-LAYOUT.md).
// 배율: base = 대기 캔버스 너비 / 446 (나모 님이 맞춘 그림 크기 그대로), poses[x] = 그 포즈 배율 / base.
const view=make=>new Proxy({},{get:(_,id)=>typeof id==='string'&&SPRITE_TUNE[id]?make(id):undefined,has:(_,id)=>id in SPRITE_TUNE,ownKeys:()=>Object.keys(SPRITE_TUNE),getOwnPropertyDescriptor:(_,id)=>SPRITE_TUNE[id]?{enumerable:true,configurable:true,value:make(id)}:undefined});
export const CAST_FEET=view(id=>Object.fromEntries(Object.entries(SPRITE_TUNE[id]).map(([pose,t])=>[pose,t.foot])));
export const CAST_FOOT_X=view(id=>SPRITE_TUNE[id].idle.foot);
// 자리 미세 조정(전투원 칸 너비 대비). 나모 님 지시(2026-11-28): 야호다 오른쪽, 리니·사이노 왼쪽.
export const CAST_NUDGE=SPRITE_NUDGE;
export const CAST_SPRITES=view(id=>{const t=SPRITE_TUNE[id],base=t.idle.scale;return {base,poses:Object.fromEntries(Object.entries(t).filter(([pose])=>pose!=='idle').map(([pose,v])=>[pose,v.scale/base]))};});
/** 전투 그림 한 장의 배율·발 위치·세로 보정. pose: idle | attack1 | … | collapse */
export function spriteFrame(id,pose='idle'){return spriteTune(id,pose);}
/** .fighter와 그 .sprite에 거는 CSS 변수 문자열 */
export function spriteVars(id,pose='idle'){const {scale,foot,y}=spriteFrame(id,pose);return `--foot-x:${foot};--sprite-scale:${scale};--nudge:${CAST_NUDGE[id]||0}${y?`;--sprite-y:${y}`:''}`;}
// v0.30 battle sprites: every pose sits on its own square canvas (feet on the bottom edge).
export const castPose=(id,pose)=>`assets/${isNewCast(id)?'cast36':'cast'}/${id}/pose-${pose}.webp`;
export function preloadPoses(){if(typeof Image==='undefined')return;for(const [id,sp] of Object.entries(CAST_SPRITES))for(const pose of Object.keys(sp.poses))if(pose!=='collapse'){const im=new Image();im.src=castPose(id,pose);}}
export const ART_ROLES=Object.freeze({battle:'전투',portrait:'초상화',ultimate:'필살기',breakdown:'붕괴 컷인',breakdownPortrait:'붕괴 초상',partner:'파트너 초상',support:'지원 컷인',portraitCutin:'첫 컷인 그림',partnerCutin:'첫 지원 그림',battleCollapsed:'붕괴 전투'});
const FILES=Object.freeze({battle:'battle',portrait:'cutin-1',ultimate:'cutin-2',breakdown:'breakdown-1',breakdownPortrait:'breakdown-2',partner:'partner-1',support:'partner-2',portraitCutin:'cutin-1',partnerCutin:'partner-1'});
const PARTNER_OF={lohen:'varka',durin:'albedo',illuga:'flins',jahoda:'nefer',kinich:'mualani',lyney:'lynette',cyno:'tighnari',citlali:'ororon',ganyu:'keqing',collei:'amber'};
export function castArt(id,role='portrait',stage=1){
 if(!CAST_IDS.includes(id)||(!FILES[role]&&role!=='battleCollapsed'))throw new Error('Unknown cast artwork: '+id+'/'+role);
 if(role==='breakdown')return collapseArt(id,stage);
 if(isNewCast(id)){const d=`assets/cast36/${id}/`,p=PARTNER_OF[id];return role==='ultimate'||role==='portraitCutin'?d+'ultimate.webp':role==='battleCollapsed'?d+'collapse-sprite.webp':role==='battle'?d+'battle.webp':role==='portrait'?standingArt(id):role==='breakdownPortrait'?standingArt(id,true):role==='partner'?standingArt(p):supportCutinArt(p);}
 if(role==='ultimate')return `assets/update25/${id}-ultimate.webp`;
 if(role==='battleCollapsed')return `assets/illustrations3/battle-collapse/${id}.webp`;
 if(role==='portrait')return `assets/illustrations3/standing/${id}.webp`;
 if(role==='breakdownPortrait')return `assets/illustrations3/standing/${id}-collapse.webp`;
 if(role==='partner')return standingArt(PARTNER_OF[id]);
 return `assets/cast/${id}/${FILES[role]}.webp`;
}
// Source numbers refer to the supplied image filenames, not new cards or levels.
export const CARD_ART_MAP=Object.freeze(Object.fromEntries(Object.values(V2_CARDS).map(c=>[c.key,{base:c.art,upgraded:c.art}])));
export const ULTIMATE_CARD_ART=Object.freeze({lohen:7,durin:7,illuga:7,jahoda:4,kinich:7,lyney:7,cyno:7,citlali:9,ganyu:9,collei:3});
export const ultimateCardArtwork=id=>castArt(id,'ultimate');
export const COLLAPSE_ART_MAP=Object.freeze({despair:1,panic:1,distrust:2,frenzy:2});
export function cardArtwork(id,info,key){
 if(!CAST_IDS.includes(id))throw new Error('Unknown card owner: '+id);
 if(info.debuff)return collapseCardArt(id,2);
 if(info.blind)return injuryArt(id,'eye-card');
 if(info.breakdown)return collapseCardArt(id,COLLAPSE_ART_MAP[info.breakdownType]||1);
 const art=CARD_ART_MAP[key];if(!art)throw new Error('Missing card art mapping: '+key);
 return skillArt(id,art.base);
}
