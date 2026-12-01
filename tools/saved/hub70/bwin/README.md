# 시안 3-3 — 마을 건물을 누르면 열리는 창 (12-01)
- index.html: 건물 8곳(도시 구역 4 · 화물 구역 4) 창 + 탭 구조. 숫자는 모두 예시.
- 화면에 쓰는 파일(저장소에 다시 넣지 않음 — 원본에서 만듦):
  - game.css = src/style.css에서 `@media (orientation: landscape)` 묶음과 html/body 규칙만 뺀 것
  - kit.css = src/data-uikit79.js의 UIKIT79_CSS
  - f_*.png = plate/fr.json(hero.js FR_IMG) 조각
  - 글꼴 = fonts/, 마을 그림 · ra_*.png = ../stay/
- 키트: 교역 광장 A · 협회 지부 B · 여관 D · 대장간 E · 워프게이트 C · 협회 창고 A · 화물 엘리베이터 E · 성문 D.

## 12-01 확정
- 대표님 「이대로 확정 — 나중에 데모 해 보고 고치자」. 키트는 위 줄을 덮는다: 워프게이트 F2 · 화물 엘리베이터 F1(나머지 그대로).
- 낱말: n층 → n계층 · 층 주인 → 계층주(index.html 글도 바꿈).
