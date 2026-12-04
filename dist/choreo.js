// v0.40 카드별 전투원 움직임 표 (나모 님 피드백 2026-11-28 「이펙트 및 전투스프라이트 출력 관련」)
// 근(melee): 적에게 다가가서 친다. 원: 제자리에서 쏜다. 'late': 먼저 쏘고 나서 다가가 친다(고리 선회).
// start: 시작 포즈. steps: [이펙트 시작 뒤 ms 또는 'hit'(타격 판정 뒤)·'mid', 포즈(null이면 그대로), 움직임].
// 움직임: recoil(쏠 때 살짝 뒤로 밀림) · lift(왼쪽 뒤로 살짝 떠오름) · liftHigh(더 높이) · home(제자리로) · homeSlow(천천히 제자리로)
// prelude: 다가가기 전에 제자리에서 먼저 보여 줄 이펙트와 포즈. wing: 시작할 때 두린 등 뒤 날개 이펙트.
// 포즈 이름은 그림이 있는 것만 쓴다(cast-art.js CAST_SPRITES의 poses). 없는 포즈는 가장 가까운 것으로 바꿔 쓴다.

const R=(o)=>Object.freeze(o);
export const CHOREO=Object.freeze({
 // v0.56: 나모 님 PSD 자세(2026-12-04)로 전부 바꿈 — 로엔 attack1 큰 찌르기 · attack2 곧은 찌르기 · attack3/4 단검 · guard/guard2 창 자세
 lohen:{
  l_strike:R({melee:true,start:'attack2'}),l_chase:R({melee:true,start:'attack2'}),
  l_pierce:R({melee:false,start:'attack1',steps:[[0,null,'recoil']]}),
  l_breach:R({melee:true,start:'attack4'}),
  ult:R({melee:true,start:'attack1',steps:[[500,'guard2']]}),
 },
 illuga:{
  i_strike:R({melee:true,start:'attack1'}),
  i_riposte:R({melee:true,start:'attack1',prelude:{fx:'illuga-mirror-rev',pose:'buff',ms:520}}),
  i_guard:R({start:'guard'}),i_watch:R({start:'buff2'}),i_counter:R({start:'guard2'}),i_cover:R({start:'buff3'}),
  ult:R({start:'buff'}),
 },
 jahoda:{
  j_strike:R({melee:true,start:'attack1'}),
  j_dart:R({melee:false,start:'attack2',steps:[[0,null,'recoil']]}),
  ult:R({start:'buff',steps:[[750,'draw']]}),
  j_spring:R({start:'buff'}),j_wind:R({start:'buff'}),j_energy:R({start:'buff'}),j_reserve:R({start:'draw'}),j_draw:R({start:'draw'}),
 },
 durin:{
  d_strike:R({melee:true,start:'attack1',steps:[[90,'guard']]}),
  d_wave:R({melee:false,start:'attack2',wing:true,steps:[[0,null,'lift'],[160,'idle'],['hit',null,'home']]}),
  d_cinder:R({melee:false,start:'guard'}),
  d_comet:R({melee:false,start:'attack2',wing:true,steps:[[0,null,'lift'],[240,'guard'],['hit',null,'home']]}),
  d_resonance:R({melee:false,start:'attack3'}),d_furnace:R({melee:false,start:'attack5'}),d_hand:R({melee:false,start:'attack4'}),
  ult:R({melee:false,start:'attack2',wing:'big',steps:[[0,null,'liftHigh'],[560,'guard'],[900,'idle','homeSlow']]}),
 },
 kinich:{
  k_shot:R({melee:false,start:'attack2'}),
  k_loop:R({melee:'late',start:'attack1',steps:[['dash','guard'],['strike','attack2']]}),
  k_dash:R({melee:true,start:'guard'}),
  k_cannon:R({melee:false,start:'guard2'}),
  k_fist:R({melee:false,start:'attack1',steps:[[90,'attack2']]}),
  ult:R({start:'attack1'}),
 },
 lyney:{
  y_arrow:R({melee:false,start:'attack1',steps:[[60,'attack2','recoil']]}),
  y_cane:R({melee:true,start:'attack1'}),
  y_show:R({melee:false,start:'attack1',steps:[[80,'draw']]}),
  y_curtain:R({melee:false,start:'guard',steps:[[240,'attack2']]}),
  ult:R({melee:false,start:'idle',spotlight:true,steps:[['spot+200','buff2']]}),
 },
 cyno:{
  c_thrust:R({melee:true,start:'attack6',steps:[[90,'attack2']]}),c_claw:R({melee:true,start:'attack1',steps:[[120,'attack7']]}),
  c_judgment:R({melee:true,start:'attack3',steps:[['pre',  'attack4'],['pre+120','guard2']]}),
  ult:R({melee:false,start:'guard'}),
  sin:R({start:'attack5'}),dark:R({start:'guard2'}),
 },
 // v0.55: 나모 님 PSD 자세(2026-12-04) — 시틀라리 attack1(던지기) · buff(이츠파파 휘두르기) · buff2/guard(큰 이츠파파) · guard2(안기) · buff3(들어 올리기)
 citlali:{
  ct_shard:R({melee:false,start:'attack1',steps:[[0,null,'recoil']]}),ct_rain:R({melee:false,start:'buff'}),
  ct_ward:R({start:'guard2'}),ct_bless:R({start:'buff3'}),ct_lullaby:R({start:'buff3'}),ct_song:R({start:'buff2'}),ct_divine:R({start:'buff3'}),ct_lamp:R({start:'buff3'}),ct_fest:R({start:'buff2'}),
  ult:R({melee:false,start:'guard'}),
 },
 // 감우 attack1(모아 쏘기) · attack2(쏘기) · buff(서리 구슬) · buff2(구슬 화살) · guard(활 들고 서기)
 ganyu:{
  g_arrow:R({melee:false,start:'attack2',steps:[[0,null,'recoil']]}),g_repay:R({melee:false,start:'attack1',steps:[[0,null,'recoil']]}),g_bloom:R({melee:false,start:'buff2'}),
  g_veil:R({start:'guard'}),g_qilin:R({start:'guard'}),g_snow:R({start:'guard'}),g_guardian:R({start:'guard'}),g_omen:R({start:'buff'}),g_lotus:R({start:'buff'}),
  ult:R({melee:false,start:'buff'}),
 },
 // 콜레이 attack1(쏘기) · attack2(휘감아 쏘기) · buff(잎 소용돌이) · buff2(부메랑 던지기) · guard(활 들고 서기)
 collei:{
  co_shot:R({melee:false,start:'attack1',steps:[[0,null,'recoil']]}),co_thorn:R({melee:false,start:'attack1'}),co_weak:R({melee:false,start:'attack1',steps:[[0,null,'recoil']]}),
  co_boomerang:R({melee:false,start:'buff2'}),co_volley:R({melee:false,start:'attack2'}),
  co_hide:R({start:'guard'}),co_vine:R({start:'buff'}),co_snare:R({start:'buff'}),co_mark:R({start:'buff'}),co_quiver:R({start:'attack2'}),
  ult:R({melee:false,start:'buff2'}),
 },
});

/** 한 행동의 움직임. key는 카드 키, 필살기는 'ult'. 없으면 예전 규칙(피해가 있으면 공격 포즈)으로 만든다. */
export function choreoFor(hero,key,{damage=false,draw=false,shield=false}={}){
 const c=CHOREO[hero]?.[key];if(c)return c;
 return R({melee:false,start:damage?'attack1':draw?'draw':shield?'guard':'buff',fallback:true});
}
/** 그림이 없는 포즈는 가까운 것으로 */
export function poseOr(poses,pose){if(!pose||pose==='idle')return 'idle';if(poses[pose])return pose;const alt={attack2:'attack1',attack1:'attack2',buff:'guard',draw:'buff',guard:'buff'}[pose];return poses[alt]?alt:poses.guard?'guard':'idle';}
