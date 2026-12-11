# 야영 모닥불 (12-11)
- 대표님 「야영 모닥불도 픽셀랩에서 뽑아오자」 → create_image_pro 64×64(그림체 본 = 전사 전투 대기 첫 장) 16장 중 9번 = 시안 B(fire_B.png) — 대표님 「B로하고 움직임 넣어」
- strip_fire.png = 68×68 8장(pixminimax · 시드 13 · 처음 = 끝 · 돌 · 장작은 그대로, 불꽃 · 불티만 일렁임) · 0.1초씩 되풀이
- export_fire84.py → src/data-fire84.js · view.js fire84()가 그림 한 칸 = 논리 0.47칸(전투 캐릭터 도트의 70%)으로 그림 · camp65.js 야영 모닥불이 부름(비 오는 노숙 · 본부 drawFire는 그대로)
