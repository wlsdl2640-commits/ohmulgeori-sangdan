# 새 대화 창(12-05) 정면 대기 띠 → src/data-front82.js (손으로 고치지 말 것)
# 띠 = 41장 가로(0번 = 첫 장 = 40번). 게임은 0 ~ 39번을 0.1초씩 되풀이한다.
import base64, json, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[3]
G = R / 'tools/saved/talk82/gpt_npc3'
SRC = {   # CHAR82 키 → 띠 (대표님이 고른 대기)
    'hermina': 'anim/strip_h0.png',    # 헤르미나 블랙우드 h0
    'tom': 'anim6/strip_t0a.png',      # 톰 하빅 t0a
    'lennart': 'anim5/strip_n0a.png',  # 레나르트 그레이 n0a
    'oswin': 'anim3/strip_o0c.png',    # 오스윈 던릭 o0c
    'bruno': 'anim15/strip_b0a.png',   # 시설: 브루노 케셀른 b0a
    'isabel': 'anim16/strip_i0b.png',  # 시설: 이사벨 로더넬 i0b
    'sophia': 'anim17/strip_s0c.png',  # 시설: 소피아 웰도른 s0c
    'judith': 'anim18/strip_j0a.png',  # 시설: 유디트 렌바르트 j0a
    'gren': 'anim26/strip_g0a.png',    # 미궁도시: 그렌 타우벨 g0a (12-09)
    'nina': 'anim27/strip_n0a.png',    # 미궁도시: 니나 슈펠트 n0a (12-09)
    'edwin': 'anim28/strip_e0c.png',   # 미궁도시: 에드윈 마로크 e0c (12-09)
    'viola': 'anim29/strip_v0a.png',   # 미궁도시: 비올라 벤트리 v0a (12-09)
    'lorenz': 'anim30/strip_l0a.png',  # 미궁도시: 로렌츠 브레넬 l0a (12-09)
    'claire': 'anim31/strip_k0c.png',  # 미궁도시: 클레어 렌브룩 k0c (12-09)
    'gerard': 'anim32/strip_r0a.png',  # 미궁도시: 제라드 페릭 r0a (12-09)
    'walter': 'anim33/strip_w0a.png',  # 미궁도시: 발터 베인록 w0a (12-10)
    'conrad': 'anim34/strip_d0aq.png',  # 미궁도시: 콘래드 모웰 d0a 색 되돌림 (12-10)
    'adela': 'anim35/strip_a0aq.png',  # 미궁도시: 아델라 크레븐트 a0a 색 되돌림 (12-10)
    'niklas': 'anim19/strip_n0a.png',    # 굴턱: 니클라스 볼렌 (12-04)
    'chester': 'anim20/strip_c0a.png',   # 굴턱: 체스터 핀델
    'frida': 'anim21/strip_f0c.png',     # 굴턱: 프리다 놀턴
    'gaspard': 'anim22/strip_g0a.png',   # 굴턱: 가스파르 애시던
    'dietrich': 'anim23/strip_d0c.png',  # 굴턱: 디트리히 숄른
    'rosalind': 'anim24/strip_r0c.png',  # 굴턱: 로잘린 베이크로프트
    'juliette': 'anim25/strip_u0c.png',  # 굴턱: 쥘리에트 트레산
    'marta': 'anim7/strip_m0b.png',      # 굴턱: 마르타 펜로크 대기 m0b (12-03 · 화물 엘리베이터 12-10)
    # 우리 모험가 (12-04 「모험가 창에만」 — hero.js가 기본 직업으로 고른다)
    'adv_mage': 'anim9/strip_z0b.png',     # 마법사 z0b
    'adv_warrior': 'anim10/strip_w0b.png', # 전사 w0b
    'adv_archer': 'anim11/strip_a0b.png',  # 궁수 a0b
    'adv_rogue': 'anim12/strip_r0b.png',   # 도적 r0b
    'adv_cleric': 'anim13/strip_p0b.png',  # 성직자 p0b
    'adv_porter': 'anim14/strip_q0a.png',  # 짐꾼 q0a
}
out = {}
for k, f in SRC.items():
    p = G / f; im = Image.open(p); n = 41; w = im.width // n
    out[k] = {'w': w, 'h': im.height, 'n': n - 1, 'src': 'data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode()}
js = '/* 빌드 82 새 대화 창 정면 대기 띠 (tools/saved/talk82/export_front.py, 손으로 고치지 말 것) — talk82.js · hero.js(adv_*)가 쓴다 */\nconst FRONT82_DATA = ' + json.dumps(out, ensure_ascii=False) + ';\n'
(R / 'src/data-front82.js').write_text(js, encoding='utf-8')
print({k: (v['w'], v['h'], v['n'], len(v['src'])) for k, v in out.items()})
