# 대화 · 인물 전신 일러스트 (빌드 82 — talk82)

- 게임에 든 장: `export_talk.py`의 PICK(→ src/data-talk82.js, 손으로 고치지 말 것). 픽셀랩 224 × 300, 레퍼런스 = ref/*_x4.png(게임 속 도트 — 그래서 사제 · 마법사가 머리 큰 비율).
- 12-01 대표님: 마법사를 **밝은 파랑 디자인(mage_0) 그대로 · 비율을 좋게(전사처럼 머리 약 1/7)** 8장, 그림체는 우리 것에 맞추되 **장마다 조금씩 다르게**, 「일러는 좀 더 크게 뽑아도 돼 — 대화창에서는 상체 · 얼굴이 가장 크게 보인다」.
  - 픽셀랩 첫 판 mageB_1 ~ 8(jobs_in4 — 같은 글이라 거의 똑같음, 2번만 시안 1로 씀) · 그림체를 달리한 mageC_B ~ H(jobs_in5: 뭉툭 · 가는 선 · 색 외곽선 · 등불 · 달빛 마력 · 선명 · 빈티지). 디자인 = mage_0, 비율 = warrior_0, 화풍 = archer_1(뭉툭만 ref/mage_x4). 고르기 판 https://claude.ai/artifact/LZgMFyMmFLxuwvZpd2UfhK
  - GPT(Codex) 시안 8장 `gpt_mage/g1 ~ g8.png`(1024 × 1536 원본을 마젠타 배경을 오려 반으로 줄인 것 — 원본은 저장소 밖 D:\work\ai-test\codex_mage\raw · cut). 같은 조건 + 게임 픽셀 약 440 × 600 · 얼굴 · 상체 공들이기. 고르기 판 https://claude.ai/artifact/8pnTEqijcV2vbDuCddcA6P
  - Codex 부르기: `codex exec --skip-git-repo-check -s read-only -C <폴더> "<글>" -i a.png -i b.png < /dev/null` — 글을 -i 앞에 둘 것(-i는 값을 여러 개 받아 뒤의 글까지 그림으로 먹는다), stdin을 닫을 것(안 닫으면 「Reading additional input from stdin」에서 멈춤).
