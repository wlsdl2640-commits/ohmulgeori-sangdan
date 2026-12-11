# 12-11 로비 작은 창 앞모습 숨쉬기 → src/data-lobby84.js (손으로 고치지 말 것)
#   python export_lobby84.py
# 직업마다 strip_<직업>.png = 68×68 24장 가로 띠(0번 = 기본 그림 · 끝 장도 같은 그림이라 0 ~ 23을 되풀이)
# 닻(ax · ay) = 첫 장 발 가운데 · 발바닥 줄 · hs 1.5(전투 캐릭터와 같은 배율)
import base64, io, json, pathlib
import numpy as np
from PIL import Image
H = pathlib.Path(__file__).resolve().parent
R = H.parents[2]
out = {}
for k in ['warrior', 'mage', 'archer', 'cleric', 'rogue', 'porter']:
    im = Image.open(H / f'strip_{k}.png').convert('RGBA')
    a = np.array(im.crop((0, 0, 68, 68)))[..., 3] > 0
    ys = np.nonzero(a.any(1))[0]; ay = int(ys.max())
    xs = np.nonzero(a[ay - 2:ay + 1].any(0))[0]; ax = int(round((xs.min() + xs.max()) / 2))
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    out[k] = {'w': 68, 'h': 68, 'ax': ax, 'ay': ay, 'n': 24, 'hs': 1.5, 'hit': 0, 'url': 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()}
    print(k, ax, ay, len(b.getvalue()))
js = ('/* 12-11 로비 작은 창 앞모습 숨쉬기 — tools/saved/lobby84/export_lobby84.py로 뽑는다 (손으로 고치지 말 것) */\n'
      'const LOBBY84_DATA = ' + json.dumps(out) + ';\n')
(R / 'src' / 'data-lobby84.js').write_text(js, encoding='utf-8')
