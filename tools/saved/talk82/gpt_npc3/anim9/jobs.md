# 마법사(여, 우리 모험가 1차) 대화 움직임 (12-03) — 픽셀랩 animate_image_pixminimax

대표님 12-03 「확정하고 다음 인물」 → 다음 차례 「우리 모험가 1차 여섯(마법사도 움직임 방식으로 맞춤)」의 첫 번째. 기본 그림 = 12-02 확정 일러스트 `../../gpt_mage2/polish/mage8_polish.png`(382 × 762).

**12-03 대표님 「우리 모험가들 정면은 숨쉬는 대기 장면만 있어도 돼」 → 게임에는 대기 z0b만 쓴다. 동작 셋(z1b · z2a · z3a)은 만들어 둔 채 보관.**

## 지금 쓰는 판

- 첫 장 = `z0.png` 176 × 256(`down3b.py …/mage8_polish.png z0.png 384 762 176 256` — 양옆 1칸 빈칸으로 잘라 1/3). upload `240b1268-f864-4da1-8e2c-ff30c3412206`.
- **기본 그림 + 지시만** 40장, direction south · view side. `jobs.txt` · `getall.sh` · `prompts.py` · `chk.py`(보석 · 지팡이 자루 · 물약 · 모자) · `drift.py`.

| 키 | 동작 | seed | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| z0b | 대기(숨쉬기 두 번 · 깜빡, 오른손은 모자챙에) | 13 | 0.10초 | 0 ~ 40 되풀이 | — |
| z1b | 1 지팡이를 살짝 들어 보라 보석에 마나 빛 · 반짝 → 꺼짐 | 13 | 0.08초 | 0 ~ 37 → 40 | 40 |
| z2a | 2 모자챙을 살짝 내리며 윙크 · 끄덕 | 47 | 0.08초 | 0 ~ 34 → 40 | 40 |
| z3a | 3 가방에서 빨간 물약을 꺼내 흔들어 보이고 다시 넣음 | 47 | 0.08초 | 0 ~ 39 → 40 | 40 |

## 지시

- 움직임 지시는 `Front-facing portrait: her chest, shoulders, hips, feet and face stay square to the viewer and never turn.` → **`The pointed hat stays on her head, the satchel with its potion bottles stays at her right hip and the staff stays in her left hand the whole time.`** → 동작 → `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.` (원문 `prompts.py`)

## 확인한 것 · 뺀 것

- **seed 29는 이 인물에서 네 동작 모두 색이 번짐**(로브가 쨍한 파랑, 가방 · 장화가 주황, 머리가 분홍 — 몸 평균 색 11 ~ 24) → 다 뺌. 마르타 · 파비안에서는 괜찮았던 시드라 인물마다 다르다.
- 미끄러짐(`drift.py`): seed 13 · 47 여덟 벌 모두 발 가운데가 제자리(지팡이 빛 z1c(29)만 20칸 밀림).
- 대기: z0a(47)는 끝 장이 첫 장과 많이 달라(5,966칸) 되풀이가 튐 → z0b(13, 2,655칸 — 한 장 사이 변화 안).
- 지팡이 빛: z1a(47)는 하얗게 터지는 빛 · z1b(13)는 보라빛 + 반짝이(지시 「soft violet light」에 더 맞음) → z1b.
- 윙크: z2b(13)는 윙크가 짧고 늦음 → z2a(47).
- 물약: z3b(13)는 처음 세 장에 손이 확 내려감 → 고르게 움직이는 z3a(47). 꺼낸 물약을 다시 넣은 뒤 가방의 물약 두 병 그대로.
- 픽셀랩 48장(12벌 × 4).
