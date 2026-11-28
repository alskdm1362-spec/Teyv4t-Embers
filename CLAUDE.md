# 티바트 방어전 · 잔불 | Claude 협업 시작
기준 버전 v0.47 · 2026-11-29 · v0.25(원본 Git 커밋 b9b1c077dd28c8e9dbfd41605cbacb86b85b272f) 위에 Claude가 작업

## 실행 및 검증
- Windows에서 압축을 완전히 해제하고 Node.js 22 이상에서 START-WINDOWS.cmd를 실행하세요. 터미널에서는 프로젝트 루트에서 node start.mjs를 실행하세요.
- 본편 http://127.0.0.1:8080/ · QA http://127.0.0.1:8080/qa
- 이펙트만 볼 때는 QA 화면의 「이펙트 시험장」 탭 (qa.html#lab, docs/V037-VFX-LAB.md).
- npm test로 검사합니다. 별도의 npm install 없이 실행됩니다. 인계 시점에 306개 모두 통과했습니다. 판 번호는 dist/version.js 한 곳에서 올립니다.
- dist/가 직접 편집하는 게임 소스와 리소스입니다. tests/에는 자동 테스트가 있습니다.

## 먼저 읽을 문서
1. docs/V047-WORKORDER.md(작업 지시서 구현 기록 — 적 대상 무작위 · 원정 보스 고유 기믹 bossGimmick · 케루빔 레이드 3페이즈 RAID_RULES · 치명 25% 통일 · 카드 글자 겹침 · 가이드 스크린샷 GUIDE_SHOTS와 tools/guide-shots.py: 화면을 바꾸면 그 화면의 가이드 스크린샷을 같은 PR에서 다시 찍는다 · 밸런스 측정 tools/balance-sim.mjs), docs/V046-SFX-RECORDINGS.md(초기 합성 효과음 전부 제거 — 매니페스트의 모든 소리에 source 필수, 새 소리는 녹음에서만 · 조명은 배경 그림을 따름 sceneLight: 배경A 심연·배경B 천공 · 천공 조명은 빛줄기 없이 밝기만), docs/V045-AWAKENING5.md(전술 각성 다섯 갈래 중 셋 제시 · 각성 불가 카드 V2_NO_AWAKEN · 키니치 파트너 탭 · 전장 계열별 조명 uSky · 심화 원정 VETERAN_SCALE·s.veteran · 합성 효과음 resource·card_discard 제거), docs/V044-PARTNERS-HUD.md(파트너 리밸런싱 partnerMods · 적 체력 ENEMY_HP_TUNE · UI 배율과 HUD 축소 --hud · 로비 · 카드 열람 화면 cardViewer · backdrop-filter 금지 · 화면 후처리 dist/post-fx.js · 카드별 효과음 CARD_SOUNDS), docs/V043-UI-CARDS.md(화면 비율 — 생 vw/vh 금지, --vw/--vh 사용 · 전투 HUD 버프 줄 · 카드 표기 dist/card-text.js · 전리품 카드 · 로엔/키니치 카드 개편과 전체 리밸런싱), docs/V041-FX-FIX.md(위치·카드 가림·두린 날개·스탠딩 깜빡임 수정, dist/vfx-mask.js), docs/V040-FX-CHOREO.md(카드별 전투원 움직임 표 dist/choreo.js · 이펙트 2차 피드백 dist/cast-vfx2.js), docs/V039-CAST-VFX.md(카드별 전투 이펙트, dist/cast-vfx.js · 두린 셀 불꽃 dist/toon-fire.js), docs/V039-BATTLE-LAYOUT.md(발 기준 정렬·그림 크기, cast-art.js의 CAST_FEET·CAST_NUDGE), docs/V039-QA.md(QA 화면 리디자인), docs/V038-LUMINA-SFX.md(효과음 보강. 합성 비프·'삐융' 계열 금지, 제공 녹음 우선. dist/sound-cues.js, sound.js의 OWNER_SOUNDS·ENEMY_ATTACK_SOUNDS), docs/V037-FX-STYLE.md(이펙트 붓 규칙, dist/fx-brush.js — 새 이펙트는 이 붓으로), docs/V037-CYNO-VERDICT.md(사이노 「심판」 명암 구조와 연출, dist/judgment-vfx.js), docs/V037-JUDGMENT-VFX.md(이전 연출 기록), docs/V036-STAGE8-PROLOGUE-GUIDE.md, docs/V036-STAGE7-SEED.md, docs/V036-STAGE6-FORMATION.md, docs/V036-STAGE5-SCARS.md, docs/V036-STAGE4-CAST.md, docs/V036-STAGE3-MONSTERS.md, docs/V036-STAGE2-TERMS.md, docs/V036-STAGE1-STATS.md에서 최신 변경을 확인하세요. 기획 반영 순서는 프로젝트의 기획 문서 §0을 따릅니다(이전 변경은 docs/UI-REPAIR-35.md, 33.md, 30.md, 29.md, 28.md, 27.md, 26.md, 25.md). START-HERE.md와 GEMINI.md는 이전 시점의 인계 기록입니다.
2. docs/ILLUSTRATIONS-3.md와 dist/assets/update25/manifest.json에서 그림별 용도를 확인하세요. 몬스터 외형은 dist/enemy-looks.js, 카드 정의와 분기는 dist/cards-v2.js, 신규 전투원 그림 경로는 dist/cast36.js, 전투원 포즈는 cast-art.js의 CAST_SPRITES, 전투 이펙트는 dist/battle-vfx.js, 정신 붕괴 컷인 배경은 dist/collapse-scene.js에 있습니다. 상흔 한계는 dist/engine.js의 SCAR_RATE, 판정 주사위는 라이브러리 없는 dist/dice.js입니다. 프롤로그 대본은 dist/story-scripts.js의 PROLOGUE, 가이드 항목과 문구는 dist/guide.js입니다. 전투 스탠딩, HUD 초상, 카드, 필살기 및 붕괴 컷인은 별도 역할입니다.
3. UI를 바꿀 때는 docs/UI-STYLE-GUIDE.md, 기존 화면 구조, docs/implementation-lessons.md를 함께 확인하세요.

## 함께 작업할 때
작업 시작 전에 공유 Git 커밋과 담당 기능을 기록하세요. 각 작업자는 자신의 브랜치에서 수정하고, 변경 파일·테스트 결과·남은 확인 사항을 커밋과 함께 인계하세요. 동일한 화면이나 dist/app.js의 같은 부분을 동시에 수정할 때는 먼저 담당 범위를 합의하세요.
UI 작업은 모바일 가로 본편과 QA에서 해당 조작 흐름까지 확인하세요. v0.26에서도 실제 휴대전화의 터치·프레임 성능 및 사람의 전체 원정 플레이는 미검수입니다. 지도(dist/map.js)는 노드 번호를 열 번호로 그대로 쓰므로 ROUTE 길이를 바꾸면 지도도 다시 생성됩니다. 로비·세이브 데이터·레이드처럼 원정 밖에 남아야 하는 값은 반드시 s.collection에 두세요. 저장은 시드별 칸(dist/save-seed.js의 saveStore)에 쓰며, 시드·원정 회차·클리어 횟수도 s.collection에 있습니다. 원정 종료와 새 원정은 collection만 이어받습니다.
