# 대화 인물 움직임 (12-02) — 픽셀랩 animate_image_pixminimax

대표님 12-02: 「기본 일러스트를 프레임 움직임 행동 넣는 것처럼 … 너 자꾸 어디 잘라먹어」 → 「기본 자세에서 내가 말했던 자세들 우리 모험가 행동처럼 다 구현해서 대화 때도 실제로 행동하는 정면 모습으로」 · 「권왕은 손가락부터 손까지 붕대 감은 거 빠졌네, 그거 넣고서 행동 다 뽑아 봐」.

- 첫 장 = 기본 그림 1/3(`down3b.py` — 3 × 3 medoid + 금색 가는 선 · 짙은 선 살림): 권왕 `m0.png` 192 × 256(기본 3번 · 뒷짐), 헤르미나 `h0.png` 160 × 256(기본 4번 · 두 손 모아 맞이). 픽셀랩 움직임은 한 장 256칸까지라 1/3로 줄였다.
- 모두 24장(+ 첫 장 = 25장), direction south · view side · seed 11. `strip_<키>.png` = 25장을 가로로 이은 것(0번 = 첫 장).
- 멈출 장(끝 자세): 모두 24번, **m5만 22번**(23 · 24번은 웃던 얼굴이 끝 장 고정 그림의 굳은 얼굴로 돌아감).
- 비용: 권왕 192 × 256 → 24장 3장 몫, 헤르미나 160 × 256 → 2장 몫. 모두 26장 + 시험 2장.

| 키 | 동작 | 지시(움직임) |
|---|---|---|
| m0 | 대기 | 숨쉬기 · 어깨 조금 · 뜬 눈 한 번 깜빡, 처음 자세로 돌아와 되풀이 |
| m1 | 팔짱 | 붕대 감은 손을 등 뒤에서 꺼내 굵은 팔을 가슴 앞에 팔짱, 근엄하게 멈춤 |
| m2 | 주먹 · 허리 | 오른 주먹을 가슴 높이로 쥐어 보이고 왼손은 허리에, 한쪽 입꼬리로 씩 |
| m4 | 소매 단추 | 두 손을 배 앞으로, 오른손이 왼 소매의 별 단추를 고쳐 맴 |
| m5 | 코트를 어깨에 | 코트를 벗어 왼어깨에 걸치고 왼손으로 잡음, 셔츠 소매 걷음, 오른 주먹 허리, 호탕한 웃음 — **끝 장을 `m5_last.png`(지난번 5번 그림 1/3)로 고정** |
| m6 | 회중시계 | 오른손으로 조끼 주머니의 금시계를 꺼내 열어 가슴 높이에서 보고 고개를 듦, 왼손은 붕대 주먹으로 내림 |
| h0 | 대기 | 숨쉬기 · 한 번 깜빡 · 고개 살짝, 되풀이 |
| h2 | 안경 | 오른손 검지로 안경을 살짝 밀어 올림, 왼팔은 서류판 |
| h3 | 깃펜 | 오른손으로 서류판에서 흰 깃펜을 꺼내 어깨 옆으로 들어 보임 |
| h6 | 안내 | 오른팔을 옆으로 뻗어 손바닥을 펴고 안내하는 몸짓, 밝은 웃음 |

권왕 subject_description: `a very broad-shouldered muscular old gentleman with slicked-back white hair, a scarred closed left eye, a gold monocle, a dark plum long coat over a wine-red waistcoat, a gold watch chain, and both hands wrapped in white bandages from fingers to wrists` · initial_pose: `standing upright facing the viewer with both hands clasped behind his back`

**소매 끝 맞추기(12-02 대표님 「권왕 옷 소매가 조금씩 다른데?」)**: 기본 그림이 뒷짐이라 소매 끝(커프스)이 등 뒤에 가려 있어, 동작마다 AI가 소매 끝을 새로 지어냈다(흰 셔츠 소매가 보이거나 · 단추가 없거나 · 젖힌 띠가 있거나). → m1 · m2 · m4 · m6을 소매 끝을 못 박은 지시로 다시 뽑음(seed 11 그대로, m6은 시계 판이 보이게도): subject_description `a very broad-shouldered muscular old gentleman, slicked-back white hair, scarred closed left eye, gold monocle, dark plum long coat with plain cuffs bearing three gold buttons (no white shirt cuffs), wine-red waistcoat, hands wrapped in white bandages from fingers to wrists` + 움직임 끝에 `Both coat sleeves keep identical plain dark cuffs with three small gold buttons; no white shirt cuffs.` 작업 13ee6fab(m1) · b6acb21f(m2) · e46dd240(m4) · 9df0ad63(m6). m0(뒷짐 대기) · m5(코트를 벗음)는 그대로. **가려진 부분이 동작에서 드러나는 옷 · 소품은 지시에 생김새를 적어야 동작끼리 같다.**

헤르미나 subject_description: `an elf receptionist with long pointed ears, auburn hair in a bun, round gold glasses, a wine-red uniform jacket with gold buttons, a brass star medal, dark brown leather gloves, a dark pencil skirt, carrying a wooden clipboard` · initial_pose: `standing upright facing the viewer, gloved hands clasped together in front of her waist, the clipboard resting in the crook of her left arm`
