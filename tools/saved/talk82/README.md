# 대화 · 인물 전신 일러스트 (빌드 82 — talk82)

- 게임에 든 장: `export_talk.py`의 PICK(→ src/data-talk82.js, 손으로 고치지 말 것). 픽셀랩 224 × 300, 레퍼런스 = ref/*_x4.png(게임 속 도트 — 그래서 사제 · 마법사가 머리 큰 비율).
- 12-01 대표님: 마법사를 **밝은 파랑 디자인(mage_0) 그대로 · 비율을 좋게(전사처럼 머리 약 1/7)** 8장, 그림체는 우리 것에 맞추되 **장마다 조금씩 다르게**, 「일러는 좀 더 크게 뽑아도 돼 — 대화창에서는 상체 · 얼굴이 가장 크게 보인다」.
  - 픽셀랩 첫 판 mageB_1 ~ 8(jobs_in4 — 같은 글이라 거의 똑같음, 2번만 시안 1로 씀) · 그림체를 달리한 mageC_B ~ H(jobs_in5: 뭉툭 · 가는 선 · 색 외곽선 · 등불 · 달빛 마력 · 선명 · 빈티지). 디자인 = mage_0, 비율 = warrior_0, 화풍 = archer_1(뭉툭만 ref/mage_x4). 고르기 판 https://claude.ai/artifact/LZgMFyMmFLxuwvZpd2UfhK
  - GPT(Codex) 시안 8장 `gpt_mage/g1 ~ g8.png`(1024 × 1536 원본을 마젠타 배경을 오려 반으로 줄인 것 — 원본은 저장소 밖 D:\work\ai-test\codex_mage\raw · cut). 같은 조건 + 게임 픽셀 약 440 × 600 · 얼굴 · 상체 공들이기. 고르기 판 https://claude.ai/artifact/8pnTEqijcV2vbDuCddcA6P
  - Codex 부르기: `codex exec --skip-git-repo-check -s read-only -C <폴더> "<글>" -i a.png -i b.png < /dev/null` — 글을 -i 앞에 둘 것(-i는 값을 여러 개 받아 뒤의 글까지 그림으로 먹는다), stdin을 닫을 것(안 닫으면 「Reading additional input from stdin」에서 멈춤).
- 12-02 대표님: **대화창 방식을 바꾼다** — 인물 정면 전신이 맨 앞, 대사 창이 아래에서 하반신을 가림, 등장인물 창이 우리 창보다 살짝 위, 말하는 쪽 창이 앞으로 튀어나옴(디자인 시안은 일러스트 다음). 일러스트는 대표님이 보여 준 그림 수준(남의 게임 그림 — 수준만 참고, 저장 · 전송 안 함)을 **2D 도트 · 우리 그림체 · 더 디테일 · 더 크게 · 전신 정면**으로 다시 — 마법사부터 GPT 먼저.
  - GPT 정면 시안 8장 `gpt_mage2/f1 ~ f8.png`(반으로 줄인 것 — 원본 · 지시문 · 오리기 스크립트는 저장소 밖 D:\work\ai-test\codex_mage2: raw · cut · prompt.txt · cut.py). 지시는 12-01과 같되 정면 전신 · 그림을 꽉 채움 · 디자인 색 값(로브 #76A2C7 · 모자 망토 #32537D · 밝은 면 #CEE2F2)을 적어 짙은 남색으로 새지 않게. 2번만 그림체 「뭉툭」 대신 「애니풍 얼굴」. 고르기 판 https://claude.ai/artifact/VZnZqyABAxnZoq97d9SQs3
  - 결과: 8장 모두 정면 · 디자인 색대로(인물 키 게임 픽셀 약 760). 8장끼리 차이는 작다. 픽셀 칸이 고르지 않아(얼굴은 가늘고 옷은 굵음) 게임에는 2화소 칸으로 맞춰 넣는다 — 시험해 보니 얼굴 디테일은 남고, 색 수를 줄일 때 눈의 보라가 바래지 않게 할 것.
  - 12-02 대표님 「8번 좋음 근데 지팡이 왜저래」 — 자루가 손 위로는 곧다가 손 아래부터 왼쪽으로 꺾여 내려가고(가운데 x 661 → 622) 테두리가 들쭉날쭉했다. `gpt_mage2/fix_staff8.py`(원본 크기 cut/gpt_8.png에 돌림 — 저장소 밖 codex_mage2): 옛 자루를 지우고(외곽선은 자루 · 옷 가운데 가까운 쪽으로 가름) 손 위 곧은 자루(GPT 픽셀 그대로)를 위아래 번갈아 뒤집어 이어 붙임 · 끝 촉을 +36 옮김. 바뀐 칸은 지팡이 자리(x 601 ~ 680)뿐. → `gpt_mage2/f8_fix.png`. 고친 판 https://claude.ai/artifact/VZnZqyABAxnZoq97d9SQs3 (2판)
