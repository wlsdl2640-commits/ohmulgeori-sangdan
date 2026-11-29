"""빌드 82: 2층 점토 협곡 넓은 풍경 셋 → src/data-cy82.js (손으로 고치지 말 것 — 이 스크립트로 다시 뽑는다)
   python export_cy82.py <src/data-cy82.js> [미리보기 폴더]
   ext_X.png(inpaint82.py — 땅을 늘린 그림) → 겹 둘:
     mid = 0 ~ CUT+8줄(벼랑 · 수로 · 수문 — 하늘은 ../../plx81/canyon_bg/X_nosky.png 알파로 비움, 중경 빠르기 0.5)
     gr  = CUT줄 ~ 끝(땅, 빠르기 1) — 맨 위 8줄은 바둑 무늬로 옅어져 중경 땅과 줄 없이 겹친다
   자리(논리 칸, 화면 아래 = 200): 땅이 화면 맨 아래까지 오게 gr.y = 200 − 땅 높이, mid.y = gr.y − CUT/2.
   WALK = 걸을 수 있는 땅 띠 [위, 아래] (view.js V.wb — 수로 · 수문 밑동과 앞 돌 · 덤불을 밟지 않게, 게임 창에서 보고 정함)"""
import os, sys, io, base64, json
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(H, '..', '..', 'plx81', 'canyon_bg')
OUT = sys.argv[1]; PRE = sys.argv[2] if len(sys.argv) > 2 else None
INS = {'A': 175, 'B': 170, 'C': 165}        # inpaint82.py와 같게
CUT = {'A': 166, 'B': 130, 'C': 138}        # 땅 겹이 시작하는 줄 (수로 · 수문 밑동 아래)
WALK = {'A': [134, 186], 'B': [130, 186], 'C': [132, 186]}
BAY = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4)
def url(im):
    b = io.BytesIO(); im.quantize(colors=255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()   # 255색 팔레트 (원래 그림처럼 — RGBA 그대로면 네 배 크다)
D, WK = {}, {}
for v in 'ABC':
    ext = np.array(Image.open(os.path.join(H, f'ext_{v}.png')).convert('RGBA')); Hx = ext.shape[0]
    ns = np.array(Image.open(os.path.join(SRC, v + '_nosky.png')).convert('RGBA'))
    ext[:INS[v], :, 3] = ns[:INS[v], :, 3]   # 하늘 비우기 (끼운 줄 위만 — 하늘은 맨 위에만 있다)
    c = CUT[v]; mid = ext[:c + 8].copy(); gr = ext[c:].copy()
    for y in range(8):   # 땅 겹 맨 위: 두 칸 바둑 무늬로 옅어짐
        for x in range(gr.shape[1]):
            if (y + 0.5) / 8 <= (BAY[(y // 2) % 4, (x // 2) % 4] + 0.5) / 16: gr[y, x, 3] = 0
    gh = (Hx - c) // 2; G = 200 - gh
    mi, gi = Image.fromarray(mid), Image.fromarray(gr)
    D['cy' + v] = {'hs': 2, 'ld': 0, 'amb': 'dust', 'back': {'url': url(Image.new('RGBA', (2, 2))), 'y': 0}, 'mid': {'url': url(mi), 'y': G - c / 2}, 'gr': {'url': url(gi), 'y': G}, 'skyOy': -58, 'gateY': 150}
    WK['cy' + v] = WALK[v]
    print(v, 'ext', ext.shape[:2], 'gr.y', G, 'mid.y', G - c / 2, 'walk', WALK[v])
    if PRE:
        os.makedirs(PRE, exist_ok=True); mi.save(os.path.join(PRE, f'mid_{v}.png')); gi.save(os.path.join(PRE, f'gr_{v}.png'))
js = ('/* 빌드 82: 2층 점토 협곡 넓은 풍경 셋 — tools/saved/plx82/canyon_layers/export_cy82.py로 뽑는다, 손으로 고치지 말 것. canyon82.js가 쓴다 */\n'
      'Object.assign(HD70_DATA.bg, ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ');\n'
      'const CY82_WALK = ' + json.dumps(WK) + ';\n')
open(OUT, 'w', encoding='utf-8', newline='\n').write(js); print('size', len(js) // 1024, 'KB')
