# 마르타 펜로크 대화 움직임 (12-03) — 픽셀랩 animate_image_pixminimax

대표님 12-03 「화물 관리인 너 추천으로 가자」 → 화물 담당 시안 8번(`../cargo`의 8번 — 단정한 단발 · 머리에 꽂은 연필 · 와인빛 조끼 · 화물 목록 두루마리 · 어깨 가방 · 마나 등불 · 짐 꼬리표)이 기본 그림.

## 지금 쓰는 판

- 첫 장 = `m0.png` 176 × 256(`down3b.py ../cargo/half/gpt_8.png m0.png 276 756 176 256` — 반 크기 그림 274 × 754를 양옆 1칸 · 위 2칸 빈칸으로 잘라 1/3). upload `c14c8ccf-528a-44be-a223-d4a39236df98`.
- **기본 그림 + 지시만** 40장(끝 장 고정 없음 · 고친 그림 없음), direction south · view side. 작업 번호 `jobs.txt`, 받기 `getall.sh`, 지시 원문 `prompts.py`, 검사 `chk.py` · `drift.py`(발 · 머리 가운데 x — 미끄러짐).
- `strip_<키>.png` = 41장 띠(0번 = 첫 장). `finish40.py`는 anim3 ~ anim6과 같음.

| 키 | 동작 | seed | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| m0b | 대기(숨쉬기 두 번 · 깜빡 두 번) | 13 | 0.10초 | 0 ~ 40 되풀이 | — |
| m1c | 1 두루마리를 내려 펼쳐 목록 확인 → 다시 말아 어깨에 | 29 | 0.08초 | 0 ~ 38 → 40 | 40 |
| m4d | 2 손을 오므려 가슴 앞에서 위아래로 들썩이며 짐 무게 가늠 | 61 | 0.08초 | 0 ~ 35 → 40 | 40 |
| m3b | 3 엄지로 옆(승강기 쪽)을 가리킴 | 13 | 0.08초 | 0 ~ 38 → 40 | 40 |

## 지시

- subject_description(291자) · initial_pose(273자)는 `prompts.py`. 움직임 지시는 `Front-facing portrait: her chest, shoulders, hips, feet and face stay square to the viewer and never turn.` → **`The leather satchel stays hanging at her left hip, the small blue mana lantern stays on the front of her belt, the cargo tags stay hanging at her right hip and the pencil stays tucked in her hair the whole time.`** → 동작 → `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.`
- 엄지 가리키기는 톰에서 배운 대로 손을 어깨 너머 뒤가 아니라 `beside her left shoulder in front of her body … jerks her thumb out to her left side`(옆으로)로 — 몸이 돌지 않았다.

## 확인한 것

- **미끄러짐(새로 찾음)**: 발 줄(y 230 ~ 255)과 머리 줄의 가운데 x를 41장마다 셈. **seed 47 동작 셋(m1a · m2a · m3a)은 4 ~ 36장 동안 인물 전체가 21칸 왼쪽으로 옮겨졌다가 40장에서 제자리로 튀어 돌아옴** → 모두 뺌. 고른 넷은 발이 제자리(엄지 m3b만 오른발을 5칸 옆으로 내디뎠다 돌아옴 — 몸짓에 따른 자세 바꿈). 톰(anim6) · 레나르트(anim5) · 오스윈(anim3) 고른 움직임도 같은 셈으로 다시 봄 — 발 가운데가 41장 내내 그대로(오스윈 장갑 털기는 발치로 떨어지는 흙먼지 때문에 값이 흔들릴 뿐 — 장화 두 짝 자리는 41장 모두 같음).
- 장마다 바뀐 칸 수로 매끄러움을 봄 — 무게 가늠 m2c(seed 29)는 1.3초 멈췄다가 손이 한 장에 튀어 오르고 내려와서 뺌.
- 가방 · 마나 등불 · 꼬리표 · 연필은 고른 넷 모두 제자리(등불 파란빛은 생성 장에서 조금 어두워짐). 몸 평균 색 변화 최대 6.3(두루마리는 펼친 양피지가 넓어 평균이 커 보일 뿐).

## 뺀 것 · 배운 것

- 두루마리: m1a(47)는 목록 줄글까지 보였지만 미끄러짐 · m1b(13)는 픽셀랩 과부하로 실패 → 다시(m1b2) 뽑았으나 머리가 8칸 기울고 빈 양피지 · m1c(29)는 빈 양피지지만 제자리라 m1c.
- 무게 가늠 1차: m2a(47) 미끄러짐 · m2b(13) 팔을 옆으로 내미는 「설명」 몸짓 · m2c(29) 튀는 움직임 → 2차 지시 `cups her left hand palm up in front of her chest and slowly moves it up and down twice as if feeling the weight of an invisible heavy parcel` → m4b(13)는 손을 가슴에 얹는 몸짓 · **m4d(61)** 손을 오므려 들썩임.
- 엄지: m3a(47) 미끄러짐 · m3c(29) 가슴 앞에서 엄지 — 자기를 가리키는 것처럼 보임 → m3b(13).
- 대기: m0a(47) 끝 장이 첫 장과 많이 달라 되풀이가 튐 · m0c(29)도 괜찮음 → m0b(13).
- **이 인물은 seed 47이 미끄러짐을 만든다**(톰 · 레나르트 · 오스윈에서는 47이 가장 안정이었음 — 인물마다 다르다). 다음 인물부터는 `drift.py`를 늘 돌린다.
- 픽셀랩 56장(14벌 × 4 — 과부하로 실패한 m1b는 값이 안 나감).
