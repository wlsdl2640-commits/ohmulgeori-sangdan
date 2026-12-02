# 오스윈 던릭 대화 움직임 (12-02 ~ 12-03) — 픽셀랩 animate_image_pixminimax

대표님 12-02 「오스윈 던릭은 3번 아저씨로 ㄱㄱ」 → 시안 3번(`../oswin/f3.png`)이 기본 그림.

## 지금 쓰는 판

- 첫 장 = `o0.png` 176 × 256(`down3b.py` — 시안 3번 반 크기 그림을 1/3로). upload `a32f8146-0c99-450f-abb4-263cc95add09`.
- **기본 그림 + 지시만** 40장(끝 장 고정 없음 · 고친 그림 없음), direction south · view side. 동작마다 시드 두세 개를 뽑아 끝까지 정면인 것만 고름. 작업 번호는 `jobs.txt`.
- `strip_<키>.png` = 41장 띠(0번 = 첫 장). `finish40.py <키> <폴더> [idle] [seq=…] [keep]` — `keep`은 흙먼지 알갱이를 남기고 가늘고 긴 세로 줄만 지움(장갑 털기에 씀).

| 키 | 동작 | seed | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| o0c | 대기(숨쉬기 · 깜빡 · 콧수염 씰룩) | 47 | 0.10초 | 0 ~ 40 되풀이 | — |
| o6b | 장갑을 털어 붉은 흙먼지를 떨굼(`keep`) | 47 | 0.08초 | 0 ~ 39 → 40 | 40 |
| o7c | 허리띠 가죽 고리의 채석 끌을 뽑아 들어 보임 → 다시 꽂고 손은 몸 옆으로 | 71 | 0.08초 | 0 ~ 39 → 40 | 40 |
| o4c | 콧수염 쓰다듬고 끄덕 | 47 | 0.08초 | 0 ~ 39 → 40 | 40 |
| o5c | 모자챙 밀어 올리며 끄덕 | 47 | 0.08초 | 0 ~ 38 → 40 | 40 |

## 지시

- subject_description: `a stocky middle-aged quarry miner with a leather work cap, a big ginger handlebar mustache, a quilted wine-purple vest over a dusty cream shirt with rolled sleeves, a guild patch on the chest, chisels and wooden wedges on his belt, faded brown work trousers, worn boots, a heavy sledgehammer`
- initial_pose: `standing facing the viewer, a heavy sledgehammer resting across his shoulders behind his neck held by his right hand, his left hand in a torn leather glove hanging at his side`
- 움직임 지시는 `Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn.`로 시작해 `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.`로 끝냄. 망치를 쓰지 않는 동작은 `Keeping the sledgehammer on his shoulders, …`.

## 뺀 것 · 배운 것

- 처음 넷(seed 11): 대기 o0은 옷 색이 붉게 번짐, 망치 내려 짚기 o1 · 소매 흙먼지 털기 o2는 몸이 3/4으로 돎.
- **망치 내려 짚기(o1 · o1b · o1c) · 소매 흙먼지 털기(o2 · o2b · o2c)는 시드 셋 모두 3/4으로 돎 → 뺌.** 팔이 몸 앞을 가로지르거나 큰 소품(망치)을 옮기는 동작은 돌기 쉽다.
- 회의 g2가 정한 첫 동작 「장갑 점토 털기」는 손을 몸 옆에 둔 채 장갑만 털게(o6b) 다시 뽑아 정면을 지킴. 그래서 오스윈은 동작이 넷.
- **12-03 대표님 「채석 끌 꺼내는 거 이상하잖아, 채석 끌 모양도 바뀌고, 채석 끌 꽂는 자리도 사라지고」** — o3c는 끌을 뽑으면 허리띠의 가죽 고리째 사라지고 손의 끌이 짧고 검은 덩어리로 바뀌었다(끝에 손도 몸 옆으로 안 돌아감). → subject에 `a long flat grey steel chisel in a leather loop on the right of his belt, wooden wedges on the left of his belt`(300자 안으로 줄임), 지시에 `draws it out while the empty leather loop stays on the belt, lifts the same long flat grey chisel upright … slides it back into the same leather loop and lets his left hand hang at his side again` → 시드 47 · 11 · 71 · 5 중 넷 다 빈 고리가 남고 같은 끌, 끌이 가장 잘 보이는 o7c(seed 71). **가려져 있던 소품(끌 고리)은 지시에 「빼도 남는다」를 적어야 한다.**
- 이 인물에서 seed 23은 자주 돎(o0b · o1b · o2b · o4b · o6c), seed 47이 가장 안정.
- 픽셀랩 88장(22벌 × 4).
