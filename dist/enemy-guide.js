// Describes the implemented attack cycles, not hypothetical monster skills.
import {ENEMY_CYCLES,STRESS_PIP,ELITE_MENTAL,BOSS_MENTAL} from './enemy-patterns.js';
const BOSSES=new Set(['nightmare','keeper','sentinel','cherubim']);
// v0.36: generated from the same cycle table the engine uses. Damage is before the target's DEF.
export const ENEMY_MOVES=Object.fromEntries(Object.entries(ENEMY_CYCLES).map(([kind,cycle])=>[kind,cycle.map((m,i)=>[m.name,[
 `${i+1}번째 순서.`,m.damage?`피해 ${m.damage*17}(방어력 적용 전).`:'직접 공격하지 않습니다.',
 m.mental?(BOSSES.has(kind)?`정신 공격: 정신 부담 +${BOSS_MENTAL*STRESS_PIP}, 보호막과 무관.`:`정예로 나오면 정신 공격: 정신 부담 +${ELITE_MENTAL*STRESS_PIP}, 보호막과 무관.`):'',
 BOSSES.has(kind)&&i===0?'다음 행동이 미리 표시됩니다.':''].filter(Boolean).join(' ')])]));

// Look-specific move names (same rules as the kind, different creature).
export const LOOK_MOVES={
 cherubim:[['1페이즈 · 장막의 사도','장막을 두른다. 장막을 깨면 1턴 행동을 멈추고, 「장막 재전개」로 다시 두른다. 사도의 부름 → 내리꽂는 광휘 → 천공의 파도(정신 부담 +20).'],['2페이즈 · 금서의 부름','「금서의 부름」마다 날개 달린 금서를 불러낸다(최대 2). 짧고 몰아치는 구간.'],['3페이즈 · 광폭','행동할 때마다 공격력이 오른다. 파티가 바뀌어도 유지된다. 버티며 끝내는 경주.'],['파티 교대','전멸하거나 철수하면 다음 파티가 남은 체력과 페이즈를 이어받는다. 한 번 출격한 세이브 데이터는 「재도전」 전까지 다시 쓸 수 없다.']]
};
