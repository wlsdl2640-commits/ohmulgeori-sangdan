# 대화 인물 움직임 (12-02) — 픽셀랩 animate_image_pixminimax

대표님 12-02: 「기본 일러스트를 프레임 움직임 행동 넣는 것처럼 … 너 자꾸 어디 잘라먹어」 → 「기본 자세에서 내가 말했던 자세들 우리 모험가 행동처럼 다 구현해서 대화 때도 실제로 행동하는 정면 모습으로」 · 「권왕은 손가락부터 손까지 붕대 감은 거 빠졌네」 · 「권왕 옷 소매가 조금씩 다른데?」 · 「소매 단추도, 고쳐 매는 움직임에만 있고 다른 행동 소매에는 별모양 단추가 없어」 · 「두 인물 다 프레임 더 늘려, 행동 속도가 너무 빠른 거 같은데」.

## 지금 쓰는 판 — 동작마다 40장

- 첫 장 = 기본 그림 1/3(`down3b.py` — 3 × 3 medoid + 금색 가는 선 · 짙은 선 살림): 권왕 `m0.png` 192 × 256(기본 3번 · 뒷짐), 헤르미나 `h0.png` 160 × 256(기본 4번 · 두 손 모아 맞이). 픽셀랩 움직임은 한 장 256칸까지라 1/3로 줄였다.
- 동작마다 40장(+ 첫 장 = 41장), direction south · view side. `strip_<키>.png` = 41장을 가로로 이은 띠(0번 = 첫 장). **권왕 대기만 24장**(25장 띠).
- **끝 장 고정(last_frame)**: 끝 자세 그림을 먼저 만들어 고정해야 정면을 지키고 움직임이 클립에 퍼진다. 고정 없이 40장으로 뽑은 권왕 1 · 2 · 4 · 6 · 대기는 몸이 3/4 · 옆모습으로 돌았다.
  - 권왕 1 · 2 · 4 · 6 = `endst_<키>.png`: 24장 판의 끝 장에 별 소매 단추를 edit_image_pro_flash(팔레트 고정)로 그린 뒤, 소매 끝 상자 안의 새 금색 칸(+ 둘레 1칸)만 옮김.
  - 권왕 5 = `end_m5.png`(24장 판 22번 — 웃는 얼굴), 헤르미나 2 · 3 · 6 = `end_h<키>.png`(24장 판 끝 장), 헤르미나 대기 = 처음 그림.
- `finish40.py <키> <폴더> [idle] [seq=…]`: 몸에서 떨어진 점(4칸 이하) · 몸에서 2칸 넘게 떨어진 조각(가끔 생기는 세로 줄) 지우기 → 움직임이 끝나는 장(바뀐 칸 누적 98%) → 미리보기 GIF · 띠.

| 키 | 동작 | 끝 장 고정 | 한 장 | 재생 차례 | 멈출 장 |
|---|---|---|---|---|---|
| m0 | 대기(뒷짐 · 숨쉬기) | 없음 · 24장 | 0.12초 | 0 ~ 24 되풀이 | — |
| m1 | 팔짱 | endst_m1 | 0.08초 | 0 ~ 26 → 40 | 40 |
| m2 | 주먹 · 허리에 손 | endst_m2 | 0.08초 | 0 ~ 37 → 40 | 40 |
| m4 | 소매 별 단추 고쳐 매기 | endst_m4 | 0.08초 | 0 ~ 36 → 40 | 40 |
| m5 | 코트를 벗어 어깨에 | end_m5 | 0.08초 | 0 ~ 30 → 40 | 40 |
| m6 | 회중시계(손안에 쥐고 봄) | 없음(기본 그림 + 지시만, seed 47) | 0.08초 | 0 ~ 36 → 40 | 40 |
| h0 | 대기(숨쉬기 · 깜빡) | 처음 = 끝 | 0.10초 | 0 ~ 40 되풀이 | — |
| h2 | 안경 밀어 올리기 | end_h2 | 0.08초 | 0 ~ 13 → 40 | 40 |
| h3 | 깃펜 | end_h3 | 0.08초 | 0 ~ 13 → 40 | 40 |
| h6 | 안내(세 단계) | end_h6 | 0.08초 | 0 ~ 15 · 24 ~ 40(가운데 멈춘 장 줄임) | 40 |

## 지시

- 권왕 subject_description: `a very broad-shouldered muscular old gentleman, slicked-back white hair, scarred closed left eye, gold monocle, dark plum long coat whose cuffs bear three gold buttons and a gold star cufflink (no white shirt cuffs), wine-red waistcoat, hands wrapped in white bandages from fingers to wrists` · initial_pose `standing upright facing the viewer with both hands clasped behind his back`. 움직임 지시는 `Facing the viewer the whole time, he slowly …` + `Calm, unhurried, continuous movement. Both cuffs keep three gold buttons and a gold star cufflink; no white shirt cuffs.`
- 권왕 대기(24장)는 처음 지시: `a very broad-shouldered muscular old gentleman with slicked-back white hair, a scarred closed left eye, a gold monocle, a dark plum long coat over a wine-red waistcoat, a gold watch chain, and both hands wrapped in white bandages from fingers to wrists`.
- 헤르미나 subject_description: `an elf receptionist with long pointed ears, auburn hair in a bun, round gold glasses, a wine-red uniform jacket with gold buttons, a brass star medal, dark brown leather gloves, a dark pencil skirt, carrying a wooden clipboard` · initial_pose `standing upright facing the viewer, gloved hands clasped together in front of her waist, the clipboard resting in the crook of her left arm`. 움직임은 `Slowly and gracefully, over the whole clip, …`. 6번은 「가슴께로 천천히 → 잠깐 멈춤 → 넓게 펼침」 세 단계로 나눠야(seed 23) 팔이 2장 만에 뻗지 않았다.

## 배운 것

- **첫 장에 가려진 부분은 동작마다 AI가 따로 지어낸다** — 소매 끝 · 별 소매 단추 · 붕대는 지시에 똑같이 적는다.
- **픽셀랩 움직임은 앞 몇 장에서 동작을 끝내고 멈춰 있는 버릇**(24장 판: 동작이 2 ~ 7장 안) → 40장 + 끝 장 고정 + 단계로 나눈 지시 + 한 장 0.08초 재생.
- 권왕 대기를 40장으로 세 번 뽑았는데(끝 장 고정 · 「돌지 않음」 지시 · 처음 지시) 모두 옆모습으로 돌았다 → 24장 대기를 느리게.
- 고정 없이 40장이면 권왕이 3/4으로 돈다(1 · 2 · 4 · 6) — 큰 사람 · 긴 코트 + view side의 버릇으로 보임.

## 작업 기록

- 1차 24장(12-02 오후): m1 31f6804f · m2 e01899c1 · m4 00cae802 · m5 e6fb606c · m6 84a8f7f1 · m0 4fc10966(지금 대기) · h2 ef601c8b · h3 729f1d8d · h6 095d567b · h0 84088110.
- 2차 소매 끝(24장): m1 13ee6fab · m2 b6acb21f · m4 e46dd240 · m6 9df0ad63.
- 3차 40장: 헤르미나 h2 62fb1b7d · h3 755501ff · h0 ffd6657d · h6 fea24e19(세 단계 · seed 23), 권왕 m5 83396b9a, 별 단추 끝 장 그리기 e351e332 · 66837861 · c2d4d22a · 0bc53b14, 끝 장 고정 m1 ec770617 · m2 e28e49ca · m4 262240b6 · m6 88884d81. 버린 것: 고정 없는 m1 5fe02c06 · m2 dc09a7ad · m4 15a0a358 · m6 ed75b0f1(3/4으로 돎), 대기 be44728c · d07fca5a · 5251d2b9(옆모습으로 돎), 헤르미나 6 첫 40장 7faa777c(팔이 2장 만에 뻗음).
- 픽셀랩: 1차 28장(시험 2 포함) · 소매 끝 12장 · 40장 다시 116장 = 156장.
- 4차 회중시계(12-02 대표님 「회중시계가 손 안으로 오고, 정면에서는 손등이랑 살짝 튀어나온 회중시계 뒷면만 보이는 형태」): 끝 장 `end6_back.png` = endst_m6에서 시계를 돌린 edit_image_pro_flash 시안 둘(177e0039 · c29ff066 — 얼굴 · 넥타이까지 바뀜) 가운데 c29ff066의 손 · 시계 뒷면 · 손목(x 64 ~ 100, y 54 ~ 92)만 옮기고, 옛 시계 판 자리(x 84 ~ 110, y 40 ~ 76)는 기본 그림(뒷짐이라 앞이 깨끗함)의 넥타이 · 조끼로 메움. 그 끝 장을 고정해 40장 두 벌(1b0fd203 seed 11 · 7ddf2eee seed 29) → seed 11을 씀(seed 29는 가운데 장에서 넥타이가 흰 셔츠로 바뀜). 픽셀랩 28장.
  - **대표님 「처음부터 기본 자세에 프롬프트 넣어서 뽑아, 니가 직접 수정한 거에서 하지 말고」 → 위 판은 버림(end6_back.png 지움).** 기본 그림 + 지시만, 끝 장 고정 없이 40장 세 벌(be620016 seed 11 — 3/4으로 돎 · 281ca68c seed 29 · b22e5092 seed 47) → **seed 47**(처음부터 끝까지 정면, 손안에 쥔 시계 금빛 윗부분만 손가락 위로, 흰 판 안 보임). 지시: `Facing the viewer the whole time, without turning his body: with his right white-bandaged hand he slowly takes the gold pocket watch out of his waistcoat pocket, flips the lid open and raises it in front of his chest, holding it inside his hand with the watch face turned toward himself, so the viewer sees only the back of his bandaged hand and the small rounded gold back of the watch peeking out above his fingers, never the white watch face. He looks down at the watch, then raises his eyes to the viewer. …` 픽셀랩 15장.

## 12-04 m5 다시(코트 안에 팔이 또 있던 것 고침)
- 처음/끝 = 예전 fin_m5/00 · 40, 지시: 팔을 내린 채 어깨를 젖혀 코트가 등 뒤로 흘러내림(코트를 벌리지 않음)
- 시드 11·47·61(예전 지시 다시) 모두 코트를 벌릴 때 손이 또 생김 → 새 지시 61·23·89 중 **23**(2cb024da-954b-4613-97e0-69d08d96cb02) 채택, 89는 색이 바뀜
- strip_m5.png 교체

## 12-04 5번을 목 · 어깨 풀기로 바꿈(대표님)
- 코트 벗기는 strip_m5_coat.png로 보관만. 처음=끝=기본 뒷짐(fin_m5/00)
- 시드 13 eff9fe6c · **47 6fca4506(채택)** · 61 eaf5f663 — 셋 다 정면 · 제자리, 47이 양쪽 기울임이 가장 또렷

## 12-04 5번 다시 — 「장난스러워 보여, 우드득 느낌으로」
- 1차(고개 크게 흔듦 · 시드 47) 버림. 2차 「짧게 딱 · 멈춤」은 고개를 돌려(yaw) 두리번 느낌 → 버림
- 3차 「얼굴 정면 · 귀를 어깨로 짧게 꺾고 멈춤 · 어깨 들었다 떨굼」 13 c58e7c90(**채택**) · 47 81150f05 · 61 81632fb6
