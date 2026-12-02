# 레나르트 그레이 대화 움직임 (12-03) — 픽셀랩 animate_image_pixminimax

> **버림(12-03)** — 대표님 「볼트통 위치랑 시위 위치가 이상하다, 볼트통 붙여 놓은 게 어색해, 망토에 달아 뒀잖아. 활시위는 안 맞고」. 이 판의 기본 그림(lennart5 3번)은 볼트통이 망토 위에 떠 있고 시위를 팔 뒤로 숨겨 끊겨 보였다. 기본 그림을 `../lennart6`에서 다시 고른 뒤 같은 동작(손목 석궁 · 화살깃 · 늑대 두건)을 다시 뽑는다. 아래는 기록.

대표님 12-02 「난 4번이 좋아 대신, 팔을 뚫은 활시위, 통과한 볼트통은 수정해 줘야 해」 → `../lennart5`(lennart4 4번을 참고 그림으로 GPT가 통째로 다시 그린 4장) 가운데 3번(가장 깨끗)이 기본 그림.

## 지금 쓰는 판

- 첫 장 = `l0.png` 176 × 256(`down3b.py` — lennart5 3번 반 크기 그림을 1/3로). upload `876cbde2-2a2b-4f85-ac34-d6d04d14b281`. 활시위는 왼팔 뒤로 가려지고 볼트통 왼쪽으로 비켜 지나감(8배로 확인).
- **기본 그림 + 지시만** 40장(끝 장 고정 없음 · 고친 그림 없음), direction south · view side. 동작마다 시드 두 개 → 끝까지 정면이고 활시위가 기본 그림 자리를 지키는 것만. 작업 번호는 `jobs.txt`.
- `strip_<키>.png` = 41장 띠(0번 = 첫 장). `finish40.py`는 anim3과 같음.

| 키 | 동작 | seed | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| l0b | 대기(숨쉬기 · 깜빡) | 47 | 0.10초 | 0 ~ 40 되풀이 | — |
| l3b | 손목 석궁을 가슴께로 들어 확인 | 47 | 0.08초 | 0 ~ 37 → 40 | 40 |
| l4b | 어깨 너머 화살통의 화살깃 만지기 | 47 | 0.08초 | 0 ~ 37 → 40 | 40 |
| l5c | 늑대 두건 앞을 당겨 고쳐 씀 | 23 | 0.08초 | 0 ~ 37 → 40 | 40 |

## 지시

- subject_description: `a veteran archer wearing a grey wolf-head hood whose fur pelt flows down his back as a long cape over an ink-blue guild cloak, studded brown leather armor, a quiver on his back, a wrist crossbow on his right forearm, a bolt case at his hip, holding a blue-banded compound bow with pulley wheels`
- initial_pose: `standing facing the viewer, holding the compound bow diagonally in front of him with his left hand, his right forearm with the wrist crossbow relaxed at his side`
- 움직임 지시는 `Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn.`로 시작. l4 · l5는 이어서 **`His left hand keeps holding the compound bow exactly where it is for the whole animation; the bow and its strings never move.`** 끝은 `Colors stay exactly as in the first frame. Calm, unhurried, continuous movement.`

## 뺀 것 · 배운 것

- **팔보호대 조이기(l1b · l1c) · 시위 퉁기기(l2b · l2c)는 활이 움직이면서 시위가 다시 팔 앞 · 볼트통 위로 지나감**(대표님이 고치라고 한 바로 그 모양) → 뺌. 컴파운드 보우의 가는 시위는 움직이는 동안 앞뒤가 지켜지지 않는다 — **활 쥔 손은 움직이지 않는 동작만**.
- seed 71: 대기 l0c · 시위 l2c는 색이 붉게 번짐, 손목 석궁 l3c는 망토가 사라지며 돎. seed 23 화살깃 l4c는 3/4으로 돎. 두건 l5b(seed 47)는 손이 얼굴 절반을 가려서 l5c를 씀.
- 회의 g2의 첫 동작 「가죽 팔보호대 조이기」는 위 까닭으로 빠짐.
- 픽셀랩 48장(12벌 × 4).
