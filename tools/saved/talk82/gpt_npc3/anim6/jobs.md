# 톰 하빅 대화 움직임 (12-03) — 픽셀랩 animate_image_pixminimax

대표님 12-03 「톰 하빅 8번 ㄱㄱ」 → 시안 8번(`../tom/f8.png`, 두 손을 앞에 모은 기본 자세 · 입 다문 미소)이 기본 그림.

## 지금 쓰는 판

- 첫 장 = `t0.png` 176 × 256(`down3b.py ../tom/half/gpt_8.png t0.png 378 753 176 256` — 반 크기 그림 378 × 753을 1/3로, 캔버스 가운데 · 아래 맞춤, 옆 25칸 · 위 5칸 빈칸). upload `95130dac-d410-4c59-849c-4f3f2a57f4fe`.
- **기본 그림 + 지시만** 40장(끝 장 고정 없음 · 고친 그림 없음), direction south · view side. 작업 번호는 `jobs.txt`, 받기는 `getall.sh`(41장 안 된 것만 다시 받음), 지시 원문은 `prompts.py`, 자동 검사는 `chk.py`.
- `strip_<키>.png` = 41장 띠(0번 = 첫 장). `finish40.py`는 anim3 · anim5와 같음.

| 키 | 동작 | seed | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| t0a | 대기(숨쉬기 두 번 · 깜빡) | 47 | 0.10초 | 0 ~ 40 되풀이 | — |
| t5a | 1 조끼 아래 주머니에서 작은 빨간 버섯을 꺼내 두 손으로 보이고 다시 넣음 | 47 | 0.08초 | 0 ~ 39 → 40 | 40 |
| t2a | 2 큰 장갑 손(오른손)을 머리 옆으로 들어 반갑게 흔듦 | 47 | 0.08초 | 0 ~ 35 → 40 | 40 |
| t3a | 3 껄껄 웃으며 두 손으로 배를 두드림 | 47 | 0.08초 | 0 ~ 26 → 40 | 40 |
| t6a | 4 바구니 끈에 엄지를 걸고 추슬러 올리며 씩 웃음 | 47 | 0.08초 | `seq=0-22,32-40`(32장, 엄지를 건 채 멈춘 23 ~ 31장 뺌) | 40 |

## 지시

- subject_description(296자): `a stocky bearded mushroom forager in a frayed straw hat with a brown band, a bushy brown beard, an olive shirt under a patched brown vest, leather gloves, a big wicker basket on his back heaped with red, orange and blue spotted mushrooms, a sickle in his belt, patched olive trousers, brown boots`
- initial_pose: `standing facing the viewer with a warm closed-mouth smile, both gloved hands folded together in front of his belly, the wicker basket on his back sticking out past both shoulders, the sickle tucked in his belt at his left hip with its blade curving down`
- 움직임 지시는 `Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn.` → **`The straw hat stays on his head, the big wicker basket stays on his back heaped with mushrooms, and the sickle stays tucked in his belt at his left hip the whole time.`** → 동작 → `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.`
- 주머니 버섯(t5): `pulls a small red mushroom with white spots out of the flap pocket on the lower front of his vest below his belt on his right side … tucks the same mushroom back into the same vest pocket … His hands stay in front of his body and the flap pocket stays on his vest the whole time.`

## 확인한 것

- **낫**: 날 자리(x 100 ~ 135 · y 140 ~ 176)의 밝은 칸이 다섯 움직임 41장 모두 남음(첫 장 83칸 → 최소 50칸, 손이 앞을 지나는 장). 생성 장에서는 날 색이 살짝 크림색으로 바뀌어, 회색만 세면 0으로 나오니 주의(`chk.py`의 낫 칸은 회색만 셈).
- **바구니 버섯**: 왼쪽 · 오른쪽 버섯 더미(빨강 · 주황 · 파랑 칸)는 손이 앞을 지나는 장만 줄고 끝 장에서 그대로.
- 색: 몸 평균 색이 첫 장에서 5 넘게 바뀐 장 없음(최대 4.3). 몸 윤곽 좌우 끝은 손을 드는 장 말고는 몇 칸 안(돌지 않음).

## 뺀 것 · 배운 것

- **버섯 꺼내 보이기를 등 바구니에서 하게 하면 여섯 벌 모두 몸이 3/4으로 돎**: 1차 `reaches his right hand up over his right shoulder into the basket`(t1a · t1b · t1c, seed 47 · 71 · 5), 2차 `raises his right hand straight up beside his right ear, where the heap of mushrooms pokes up … Without turning his body`(t4a · t4b · t4c, seed 47 · 13 · 29). 버섯을 가슴 앞에 들어 보이는 장(15 ~ 25)은 모두 정면이었지만, 손을 바구니로 뻗고 되돌릴 때 돎. → **손이 몸 앞에만 머무는 조끼 주머니**로 바꾸자 47 · 13 둘 다 정면(t5a · t5b). 레나르트의 「어깨 너머 화살깃 만지기」(anim5 n2a)는 정면을 지켰으니, 손끝만 대는 것과 무엇을 집어 꺼내는 것은 다르다.
- 바구니 끈 추슬러 올리기(t6a · t6b)는 정면을 지키는 동작을 시험하다 나온 것 — 회의의 「버섯 바구니 들어 보이기」에 가까워 넷째 동작으로 넣음(대표님이 빼셔도 됨).
- 이 인물 시드: 47이 다섯 동작 모두 안정. 71은 대기 t0b · 손 흔들기 t2b에서 옷 · 수염이 붉게 번지고 배 두드리기 t3b에서 돎, 5는 동작 t1c · t2c · t3c가 25장쯤부터 붉게 번짐(대기 t0c는 괜찮았으나 끝 장이 첫 장과 많이 달라 되풀이가 튐), 13은 주머니 · 끈에서 정면 · 색 그대로.
- 픽셀랩 76장(19벌 × 4).
