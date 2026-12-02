# 에셋 대장 양식 (2026-12-02)

> 조달 담당(GPT)이 관리하는 조달 기록이다. 게임 쪽 매니페스트(sha256 · 음량 · source)는 공방이 적으며, 이 대장이 그것을 대신하지 않는다.

## 1. ID 규칙
`<종류>-<버전>-<번호>`
- 종류: `IMG` 그림 · `CUT` 영상 · `SFX` 효과음 · `BGM` 음악(음악 신호 포함)
- 버전: 그 에셋을 요청한 작업지시서 차수(v0.52 → `052`)
- 예: `SFX-052-03`
- 판: 수정할 때마다 +1 (v1, v2 …). ID는 그대로.

## 2. 파일 이름 규칙
`<종류>_<대상>_<설명>_v<판>.<확장자>`
- 종류: img · cut · sfx · bgm
- 대상: 전투원 id(lohen · durin · illuga · jahoda · kinich · lyney · cyno), 파트너 id, enemy, ui, prologue, 배경은 `bg-a`(심연) · `bg-b`(천공)
- 설명: 영어 소문자와 하이픈만. 한글 · 공백 금지.
- 예: `sfx_cyno_judgment-hit_v2.wav` · `cut_lohen_ult_v1.mp4`(+ `cut_lohen_ult_v1.m4a`) · `img_bg-a_frozen-gate_v1.png` · `bgm_battle-4_v1.mp3`
- 게임에 들어갈 때 공방이 기존 이름 체계로 바꿀 수 있다. 바뀐 이름은 「게임 경로」 칸에 적는다.

## 3. 상태
요청 → 제안 → **승인** / 수정 / 보류 → 생성 → 검수 통과 → 전달 → 반영
- 「반영」은 공방 구현 기록에서 확인한 뒤에만 적는다.

## 4. 대장 표
| ID | 판 | 상태 | 종류 | 도구 | 대상 · 용도 | 지시서 § | 파일 이름 | 설정 요약 | 시드 | 날짜 | 고른 후보 | 게임 경로 | 비고 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | |

## 5. 프롬프트 기록
최종 프롬프트 전문은 표에 넣지 않고 아래에 ID별로 둔다.
```
### SFX-052-03 v2
프롬프트:
설정:
고른 후보:
나모 메모:
```

## 6. 게임 쪽 자리 (구현 기록 v0.51 기준 — 공방이 바꾸면 이 절을 고친다)
- BGM: `dist/assets/audio/bgm/` (main · base · battle · battle-2 · battle-3 · sky-1 · sky-2 · tutorial-battle, 정예 · 보스 곡). 장면 매핑 `dist/music.js`.
- 음악 신호: `dist/assets/audio/music-cues/` (예: collapse.mp3, 5.6초 — 재생 중 BGM 10%)
- 필살기 컷신: `dist/assets/cutscenes/*.mp4`(소리 없음) + 같은 이름 m4a(AAC 128k). 컷신 동안 BGM 35%. 길이 표는 `dist/ult-cutscene.js`의 CLIPS.
- 필살기 컷신 길이(ms, v0.51): lohen 3980 · durin 1760 · illuga 1040 · jahoda 2220 · kinich-crush 1620 · kinich-chase 2180 · lyney 2880 · cyno-1 1620 · cyno-2 800
- 효과음: 게임 키 단위(`dist/sound.js`의 ATTACK · OWNER · CARD · PARTNER 표). 모든 소리에 출처(source)가 있어야 한다.
- 그림 용도: `docs/ILLUSTRATIONS-3.md`, `dist/assets/update25/manifest.json`, 신규 전투원 그림 경로 `dist/cast36.js`.
