# 전사(남, 우리 모험가 1차) 대화 대기 (12-03) — 픽셀랩 animate_image_pixminimax

대표님 12-03 「우리 모험가들 정면은 숨쉬는 대기 장면만 있어도 돼」 · 「3-6으로 ㄱㄱ」 → 기본 그림 = `../warrior_sw3/s6.png`(3-6: 오른손을 폼멜에 얹고 검은 오른쪽 엉덩이에, 방패는 왼팔에 — 칼집 고치기 경위는 `../warrior_sw2` · `../warrior_sw3`의 README).

## 지금 쓰는 판

- 첫 장 = `w0.png` 176 × 256(`down3b.py ../warrior_sw3/half/gpt_6.png w0.png 378 756 176 256` — 반 크기 그림 376 × 754를 양옆 · 위아래 1칸 빈칸으로 잘라 1/3). upload `6752e829-77d0-4c55-973b-417081078189`.
- **기본 그림 + 지시만** 40장, direction south · view side. `jobs.txt` · `getall.sh` · `prompts.py` · `chk.py`(투구 · 방패 · 검 은빛 · 칼집 · 스카프 · 몸 평균 색 · 장 사이 변화) · `drift.py`.

| 키 | 동작 | seed | 한 장 | 재생 차례 |
|---|---|---|---|---|
| w0b | 대기(숨쉬기 두 번 · 깜빡 한 번, 오른손은 폼멜에) | 13 | 0.10초 | 0 ~ 40 되풀이 |

## 지시

- subject_description(286자) · initial_pose(184자)는 `prompts.py`. 움직임 지시는 `Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn.` → **`The steel helmet stays on his head, the sheathed sword stays at his right hip under his right hand and the shield stays on his left arm the whole time.`** → 대기 → `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.`
- subject_description에 손 밑에 가려진 폼멜도 적음(`a short sword with a round steel pommel in a brown leather scabbard at his right hip`).

## 확인한 것 · 뺀 것

- **w0a(47) · w0c(61)은 처음 몇 장 안에 몸이 옆으로 돌아(3/4 옆모습) 끝까지 감** → 뺌(`sheet_w0_half.png` 1 · 3줄). 발 가운데도 47은 67 ~ 88, 61은 79 ~ 88로 흔들림.
- **w0b(13)**: 발 · 머리 가운데 41장 내내 88 그대로 · 방패 칸 2,279 ~ 2,389 · 칼집 칸 369 ~ 431 · 몸 평균 색 변화 최대 3.7 · 처음 · 끝 차이 1,673칸(장 사이 변화 안 — 되풀이가 안 튐) · 숨 두 번(0 → 10 → 20 → 31 → 40에서 첫 장과의 차이가 0 → 9,971 → 1,397 → 10,042 → 1,673) · 25장 즈음 깜빡.
- 픽셀랩 12장(3벌 × 4).
