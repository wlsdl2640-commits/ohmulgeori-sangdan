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
}
out = {}
for k, f in SRC.items():
    p = G / f; im = Image.open(p); n = 41; w = im.width // n
    out[k] = {'w': w, 'h': im.height, 'n': n - 1, 'src': 'data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode()}
js = '/* 빌드 82 새 대화 창 정면 대기 띠 (tools/saved/talk82/export_front.py, 손으로 고치지 말 것) — talk82.js가 쓴다 */\nconst FRONT82_DATA = ' + json.dumps(out, ensure_ascii=False) + ';\n'
(R / 'src/data-front82.js').write_text(js, encoding='utf-8')
print({k: (v['w'], v['h'], v['n'], len(v['src'])) for k, v in out.items()})
