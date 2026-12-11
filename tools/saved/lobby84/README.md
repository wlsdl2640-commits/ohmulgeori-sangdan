# 로비 작은 창 앞모습 숨쉬기 (12-11)
- 대표님 「일러 말고 전투 때 캐릭터들을 앞모습으로 그려서 넣어줘」 — 로비에서 쉬는 동안 작은 창의 모험가가 전투 캐릭터의 앞모습으로 숨 쉰다(원정 중 · 초상 · 영웅 창은 그대로)
- fr_<직업>.png = 앞모습 한 장(64×64): 전사 · 궁수 · 사제 · 도적 = 전투 대기 첫 장을 픽셀랩 rotate_image(south-east → south), 궁수 모자 연두 → 원본 진초록 / 법사 · 짐꾼 = 돌리기가 지팡이 · 눈을 뭉개서 create_image_pro(전투 캐릭터 참고 · 16장 중 1번 = 대표님 「둘다 A로」), 법사는 키를 다른 직업에 맞춰 줄임
- strip_<직업>.png = 68×68 24장(pixminimax · 시드 13 · 처음 = 끝 · 숨쉬기 두 번 + 깜빡) · six.gif = 확인용
- export_lobby84.py → src/data-lobby84.js(줄 이름 lobby) · hd80.js가 HD80_ADV[직업].rows.lobby로 끼움 · hd70.js hdWarSpr가 o.lobby일 때만 씀 · view.js 로비가 lobby: 1을 넘김
