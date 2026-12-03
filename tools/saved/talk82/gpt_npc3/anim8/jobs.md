# 파비안 윈더벡(모험가 협회 우편배달부) 대화 움직임 (12-03) — 픽셀랩 animate_image_pixminimax

대표님 12-03 「4번 남자는 모험가협회우편배달부 ㄱㄱ」 → 화물 담당 시안 4번(`../cargo`의 4번 — 10대 후반 견습생 소년 · 헌팅캡 · 와인빛 코트 · 큰 배달 가방 · 꼬리표 단 작은 나무 상자)이 기본 그림. 이름 · 하는 일은 회의 g4(`docs/meeting/g4_postman.md` — 대표님 확인 전), 동작 셋도 회의가 낸 것.

## 지금 쓰는 판

- 첫 장 = `p0.png` 176 × 256(`down3b.py ../cargo/half/gpt_4.png p0.png 306 759 176 256`). upload `f5d59240-7e90-4954-822a-3aa90abcbf2c`.
- **기본 그림 + 지시만** 40장, direction south · view side. `jobs.txt` · `getall.sh` · `prompts.py` · `drift.py`는 anim7과 같은 꼴.

| 키 | 동작 | seed | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| p0b | 대기(숨쉬기 두 번 · 깜빡) | 13 | 0.10초 | 0 ~ 40 되풀이 | — |
| p1b | 1 상자를 한 손으로 받치고 꼬리표를 들어 읽음 → 끄덕 | 13 | 0.08초 | 0 ~ 38 → 40 | 40 |
| p2b | 2 상자를 두 손으로 앞으로 내밂 → 다시 가슴 앞 | 13 | 0.08초 | `seq=0-2,5-40`(39장 — 똑같은 3 · 4장 뺌) | 40 |
| p3b | 3 상자를 옆으로 받치고 가슴 앞 가방 끈을 고쳐 쥠 → 끄덕 | 13 | 0.08초 | 0 ~ 33 → 40 | 40 |

## 지시

- 움직임 지시는 `Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn.` → **`The flat cap stays on his head, the big messenger bag stays hanging at his right hip with its strap across his chest, and the parcel crate stays in his hands the whole time.`** → 동작 → `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.` (원문 `prompts.py`)

## 확인한 것 · 뺀 것

- 미끄러짐(`drift.py`): **seed 47이 또 문제** — 대기 p0a는 몸 오른쪽에 무지개빛 곡선 잔상이 생기고 발이 26칸 밀림, 상자 내밀기 p2a · 끈 고쳐 쥐기 p3a는 몸이 옆으로 완전히 돌고 밀림(꼬리표 p1a는 괜찮았음). seed 13 · 29 여덟 벌은 발 · 머리 가운데가 41장 내내 그대로.
- 고른 넷은 모두 seed 13 — 정면 · 색 변화 최대 5.3 · 끝 장이 첫 장과 가까움(되풀이 · 대기로 이어질 때 튀지 않음).
- 상자 내밀기: p2c(29)는 입을 크게 벌려 웃는 얼굴이 좋았으나 시작 0.7초를 멈춰 있고 3장에 튀어 나감 → 수줍은 성격에 맞는 입 다문 미소의 p2b(2장에 나감 — 앞쪽 멈춘 장을 줄임).
- 픽셀랩 48장(12벌 × 4).
