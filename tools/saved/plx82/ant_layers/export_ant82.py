"""3층 개미굴 넓은 풍경 A · B → src/data-ant82.js (손으로 고치지 말 것 — 이 스크립트로 다시 뽑는다)
   python export_ant82.py <src/data-ant82.js>
   ext_X.png(ant_ext.py) → 겹 둘: mid = 0 ~ CUT+8줄(굴 벽 · 버섯 밭 · 굴 구멍, 빠르기 0.5) · gr = CUT줄 ~ 끝(바닥, 빠르기 1 — 맨 위 8줄 바둑 무늬로 옅어짐).
   땅속이라 하늘 대신 sky 색으로 채운다(그림 위는 굴 천장 어둠) · dim = 낮에도 조금 어둑. WALK = 걸을 땅 띠."""
import os, sys, io, base64, json
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]
CUT = {'A': 172, 'B': 150}
WALK = {'A': [134, 188], 'B': [132, 186]}
SKY = {'A': '#140a05', 'B': '#160805'}
BAY = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4)
def url(im):
    b = io.BytesIO(); im.quantize(colors=255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
D, WK = {}, {}
for v in 'AB':
    ext = np.array(Image.open(os.path.join(H, f'ext_{v}.png')).convert('RGBA')); Hx = ext.shape[0]; c = CUT[v]
    mid = ext[:c + 8].copy(); gr = ext[c:].copy()
    for y in range(8):
        for x in range(gr.shape[1]):
            if (y + 0.5) / 8 <= (BAY[(y // 2) % 4, (x // 2) % 4] + 0.5) / 16: gr[y, x, 3] = 0
    G = 200 - (Hx - c) // 2
    D['ant' + v] = {'hs': 2, 'ld': 0, 'sky': SKY[v], 'dim': 0.12, 'amb': 'none', 'back': {'url': url(Image.new('RGBA', (2, 2))), 'y': 0}, 'mid': {'url': url(Image.fromarray(mid)), 'y': G - c / 2}, 'gr': {'url': url(Image.fromarray(gr)), 'y': G}, 'skyOy': -58, 'gateY': 150}
    WK['ant' + v] = WALK[v]; print(v, 'gr.y', G, 'mid.y', G - c / 2)
js = ('/* 빌드 82: 3층 개미굴 넓은 풍경 A · B — tools/saved/plx82/ant_layers/export_ant82.py로 뽑는다, 손으로 고치지 말 것. ant82.js가 쓴다 */\n'
      'Object.assign(HD70_DATA.bg, ' + json.dumps(D, separators=(',', ':')) + ');\nconst ANT82_WALK = ' + json.dumps(WK) + ';\n')
open(OUT, 'w', encoding='utf-8', newline='\n').write(js); print('size', len(js) // 1024, 'KB')
