# v0.53 — v0.52 QA 수정 · 재발 방지 구현 기록

- 기준: main 437b66d (v0.52 후속 포함). 작업지시서 `공방전달/2026-12-02_v0.53_작업지시서.md`.
- 브랜치: `claude/v0.53-qa-fixes`. 게임 규칙 · 수치 변경 없음. v0.52에서 바뀐 것은 되돌리지 않았다.
- 같은 차수에 받은 추가 요청(12-02 20:44): 클리어 화면 2560×1440 여백 채움 · 스탠딩 축소 · 등장 연출, 가이드 스크린샷 보류 해제(전체 다시 찍음).

## 1. 항목표

| # | 대상 | 고친 것 | 파일 | 가이드 |
|---|---|---|---|---|
| 2 | Windows 미리 받기 목록 | 경로를 `fileURLToPath`로 만들고, 직접 실행 판정은 `pathToFileURL(argv[1])`와 비교. 쓰면 「n개 · m MB 썼음」 보고, `--check`는 다른 파일 목록을 찍고 종료 코드 1. 정렬은 바이트 순(환경마다 같은 결과) | tools/make-preload.mjs, .github/workflows/test.yml, .gitattributes | 해당 없음 |
| 1 | 비경 「다시하기」 | 엔진 명령 `retryDomain` 하나로 결과 기록 비우기 + 같은 비경 · 같은 팀 전투 시작. 시작 검사(`startDomainRun`)는 바꾸기 전에 전부 끝냄. 시작할 수 없으면 `domainRetryBlocked` 알림 후 비경 목록으로 | dist/engine.js, dist/app.js | 확인함(비경 쪽 문구에 다시하기 언급 없음, 해당 없음) |
| 4 | 첫 클리어 튜토리얼 성유물 단계 | 대상 `#overlay [data-action="clear-art"]`. 아이콘을 누르거나(선택) 누르지 않고 「확인」해도(결과 닫힘) 단계 완료. 마지막 단계 문구 「확인」. 등장 연출 중 · 보이지 않는 대상은 기다렸다가 다시 잡음 | dist/farm-tutorial.js | 고침(가이드 「클리어 화면」 항목 추가) |
| 7 | 원정 완주 경험치 상한 | 상한은 엔진 `levelCap(s)` · `XP_PER_LEVEL` 하나. 클리어 화면도 이것을 씀(`phase==='ending'` 조건 삭제). 막대 0~100% 고정 | dist/engine.js, dist/app.js, dist/clear-screen.js | 확인함(해당 문구 없음) |
| 8 | 가이드 「원정 장비」 문구 | 1쪽을 지시서 문구(상점 진열 5개 · 구입 제한 없음)로. 1쪽 스크린샷 다시 찍음 | dist/guide.js, dist/assets/guide/gear-1.webp | 고침 |
| 3 | QA 세이브 추가 | 저장은 `storeSaveEntry(...,{replace,tag:'qa'})`. ID는 `uniqueSaveId`로 늘 고유. 10칸이 차면 교체할 기록을 골라야 하고(잠긴 기록은 목록에 없음), 고르지 않으면 「…교체할 기록을 고르세요」로 거부 | dist/savedata.js, dist/qa-tune.js | 해당 없음(QA 도구) |
| 5 | QA 세이브 편집 결과 값 | 선택지는 `SAVE_OUTCOMES`(clear · defeat · retreat · escape)에서 만듦. 옛 `wipe`는 `normalizeOutcome`으로 `defeat`(불러올 때도 변환). 모르는 값은 「알 수 없는 값」으로 그대로 둠. 잠긴 기록은 삭제 불가, 「전부 지우기」도 잠긴 기록은 남김 | dist/savedata.js, dist/qa-tune.js, dist/engine.js | 해당 없음(QA 도구) |
| 6 | QA 첫 클리어 튜토리얼 다시 켜기 | 「다시 하게」는 QA 표식 `{force:true}`만 세움. 시작 조건(비경 돌파 여부)을 이 표식일 때만 건너뛰고, 시작하면 표식을 지움. 실제 진행 기록은 건드리지 않음 | dist/qa-tune.js, dist/farm-tutorial.js | 해당 없음(QA 도구) |
| 추가 | 클리어 화면 2560×1440 · 스탠딩 · 등장 연출 | 비경 결과도 여백 없이 꽉 채움, 스탠딩 약 8% 축소. 등장 순서: 「탐사 완료」 큰 글자 → 캐릭터 → 배지 · 패널 → 보상 칸 하나씩(0.22초 간격) → 버튼. 같은 결과에는 한 번만, 움직임 줄이기 설정이면 끔 | dist/clear-screen.js, dist/feedback-v28.css, dist/app.js | 고침(가이드 「클리어 화면」 2쪽) |
| 추가 | 원정 출발 버튼 위치(12-02 21:17) | 출전 편성을 한 격자(제목 / 세 자리 · 심층 단계 / 전투원 줄 · 원정 출발)로 놓아 「원정 출발」 버튼 세로 가운데를 아래 전투원 줄과 맞춤(1280×720 · 844×390 · 2560×1440 모두 차이 0px). 안내 문구는 버튼 위에 띄움 | dist/feedback-v28.css | 확인함(「오른쪽 아래 원정 출발」 문구 그대로 맞음) · 편성 1 · 2쪽, 심층 1쪽 다시 찍음 |
| 추가 | 가이드 스크린샷 | 보류 해제. 가이드 82쪽 전부 다시 찍음. 새 쪽: 편성 3(프리셋) · 기록 2(즐겨찾기 · 잠금 · 버리기) · 비경 2 · 3 · 클리어 화면 1 · 2. 레이드 1쪽 문구를 「빈 자리 → 기록 화면」 흐름으로. 옛 위치를 가리키던 표시 고리 옮김(편성 1쪽 → 편성 칸, 레이드 1쪽 → 빈 자리). 촬영 도구는 `?boot=0`으로 로딩을 건너뛰고 연출을 끈 상태로 찍음 | dist/guide.js, tools/guide-shots.py, dist/boot-loader.js, dist/assets/guide/*.webp | 고침 |

## 2. 재발 방지 (§4)

- **§4-1 튜토리얼 대상 검사** `tests/tutorial-targets.test.mjs`: 첫 원정 튜토리얼(`TUTORIAL_TARGETS`)과 첫 클리어 튜토리얼(`farm-tutorial.js`)의 모든 단계를 표(단계 → QA 장면)로 두고, 그 장면을 실제로 그린 HTML에서 대상 선택자가 하나 이상 잡히는지 본다. 선택자 표는 `dist/tutorial-focus.js`의 `TUTORIAL_TARGETS` 한 곳. 브라우저 확인은 `python3 tools/tutorial-targets.py`(두 경로 끝까지 진행).
- **§4-2 규칙은 한 곳에**: 아래 표.
- **§4-3** `qa-tune.js` 머리 주석에 원칙(엔진 · savedata 함수를 거친다, 규칙을 비켜 가는 기능은 QA 표식으로만)을 적음.
- **§4-4** `app.js` 머리 주석 + 테스트: `case` 처리기 하나에 `run(`이 두 번 이상이면 실패.
- **§4-5** GitHub Actions `test.yml`: windows-latest · ubuntu-latest에서 `npm test`와 `node tools/make-preload.mjs --check`. 경로 규칙(`fileURLToPath` · `pathToFileURL`만)은 `tools/make-preload.mjs` 머리 주석에. `.gitattributes`로 줄바꿈 고정(LF, `*.cmd` · `*.bat`만 CRLF).
- **§4-6** 이 문서부터 항목표에 「가이드」 칸.

### §4-2 중복 목록표

| 값 | 따로 적혀 있던 곳 | 처리 |
|---|---|---|
| 레벨 상한 · 레벨당 경험치 | app.js 클리어 화면, qa-tune.js 입력 범위 | 고침 → `levelCap` · `XP_PER_LEVEL` |
| 필살기 비용 3 | app.js 지원 표시(`>=3`) | 고침 → `ULT_COST` |
| 심화 원정 배율 문구 | app.js | 고침 → map.js `VETERAN_SCALE` |
| 잠재력 교환 3개 | growth-ui.js(`own>=3`) | 고침 → `POT_RULES.exchange` |
| 파티 인원 3 | record-ui.js(`n/3`) | 고침 → `PARTY_SIZE` |
| 심층 단계 상한 | qa-tune.js 입력 범위 | 고침 → `ASC_MAX` |
| 세이브 결과 이름 | qa-tune.js(clear · escape · wipe) | 고침 → `SAVE_OUTCOMES` |
| 세이브 칸 수 · 잠금 · ID | qa-tune.js 자체 처리 | 고침 → savedata.js 함수 |
| 「파트너 강화 Lv.x/3」 | growth-ui.js | 그대로 — 파트너 강화 상한 표시 문구. 규칙 쪽에 상수가 따로 없고 값 변경 계획도 없음. 바뀌면 상수로 뺄 것 |
| 「분해: 20 + S3·A2·B1」 | growth-ui.js | 그대로 — `ART_RULES`를 사람이 읽게 풀어 쓴 설명 문구. 수치가 바뀌면 함께 고칠 것(테스트 없음) |
| 「20면 주사위」 | 여러 화면 문구 | 그대로 — d20 판정 자체의 이름이라 규칙 상수가 아님 |
| 야영 「휴식(체력 +20% · 전원 정신 -8)」 | 야영 화면 문구 | 그대로 — 이번 차수 범위 밖. 다음 수치 조정 때 상수에서 만들도록 |
| 스트레스 100 · 상흔 999 입력 범위 | qa-tune.js | 그대로 — QA 입력 칸의 넉넉한 상한일 뿐 게임 규칙이 아님 |

## 3. 확인 (§6)

시드 20261122 · 1280×720, 본편(QA 장면 불러오기)에서 다시 해 본 결과.

| # | 절차 | 결과 |
|---|---|---|
| 1 | 비경 결과 화면 → 「다시하기」 | 같은 비경 · 같은 팀으로 전투 시작(phase battle, mode domain), `lastDomainResult` 비워짐 |
| 2 | Actions windows-latest · ubuntu-latest | 둘 다 성공(run 46876398301, 74af4a8). 로컬에서 한글 · 띄어쓰기 경로로 옮겨 실행해도 정상 기록, 파일을 하나 지우면 `--check`가 그 파일을 찍고 종료 코드 1 |
| 3 | QA 세이브 추가 11번 | 10개 ID 모두 다름. 11번째는 교체 대상 없이 「…교체할 기록을 고르세요」로 거부, 교체 목록에는 잠기지 않은 기록만 |
| 4 | 첫 클리어 튜토리얼 (가) 아이콘 누르고 확인 (나) 누르지 않고 확인 | `tools/tutorial-targets.py` 두 경로 모두 마지막 단계까지 완료 |
| 5 | 귀환 기록 전투력만 바꿔 적용 / 「전멸」 저장 | 결과는 귀환 그대로 / `defeat`로 저장되고 「전멸」로 표시 (tests/v53) |
| 6 | 이미 비경을 돌파한 장면에서 「다시 하게」 | 튜토리얼이 처음 단계부터 열림, 진행 기록은 그대로 (tests/v53) |
| 7 | route · Lv3 · 경험치 25 · 완주 | 「MAX」, 막대 100% |
| 8 | 가이드 「원정 장비」 1쪽 | 새 문구, 상점 진열 5개 화면으로 다시 찍음(`dist/assets/guide/gear-1.webp`) |

**§4-1 테스트가 잡는다는 증거**: 고치기 전 `farm-tutorial.js`(옛 선택자 `.cs-arts .art-cell`)로 되돌려 돌리면 「단계 loot: 「domainResult」에서 #overlay .cs-arts .art-cell가 잡히지 않습니다」로 실패. `run` 두 번 검사는 origin/main의 app.js에서 `domain-again:2`를 찾아 실패.

**npm test**: 362개 모두 통과. Actions 두 환경 성공(최종 커밋 결과는 PR 확인란).

**가이드 대조표**: `docs/V053-GUIDE-SHEET.webp`(전체 82쪽, 표시 고리 포함 — 게임 안에서는 고리를 그리지 않음). 다시 찍기: `python3 tools/guide-shots.py <이름…>` 후 `--sheet docs/V053-GUIDE-SHEET.webp`.

## 4. 문서 바로잡기 (§5)

나모 님 결정(12-02)대로 구현은 그대로 두고 PR #45 설명 · `docs/V052-FEEDBACK.md` · 프로젝트 v0.52 구현 기록의 문구만 고쳤다.
- 클리어 화면: 공용 배치와 보상 칸은 같고, 레벨 · 경험치 막대와 잠재력 띠는 원정 완주에서만 보인다.
- 버튼: 각진 버튼, 금색 「확인」이 최종. 원정 완주는 「확인」 하나.
- 상점: 예전 거점 저장은 그 거점에서 진열 3개 그대로, 다음 거점부터 5개. 일부러 채우지 않는다(난수 보존).

## 5. 남은 것

- 실제 휴대전화 터치 · 사람의 전체 원정 플레이는 여전히 미검수.
- §7 결정 대기(사이노 조정 · 레이드 4단계 · 심층 적 체력 · 방치 시계)와 잠재력 재료 아이콘 에셋은 이번 차수 밖.
