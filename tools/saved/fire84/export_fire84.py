# 12-11 야영 모닥불(픽셀랩 B · 일렁임 8장) → src/data-fire84.js (손으로 고치지 말 것)
#   python export_fire84.py
import base64, io, json, pathlib
import numpy as np
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; R = H.parents[2]
im = Image.open(H / 'strip_fire.png').convert('RGBA')
a = np.array(im.crop((0, 0, 68, 68)))[..., 3] > 0
ys = np.nonzero(a.any(1))[0]; ay = int(ys.max())
xs = np.nonzero(a[ay - 4:ay + 1].any(0))[0]; ax = int(round((xs.min() + xs.max()) / 2))
b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
d = {'w': 68, 'h': 68, 'n': 8, 'ax': ax, 'ay': ay, 'url': 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()}
(R / 'src' / 'data-fire84.js').write_text('/* 12-11 야영 모닥불 — tools/saved/fire84/export_fire84.py로 뽑는다 (손으로 고치지 말 것) */\nconst FIRE84_DATA = ' + json.dumps(d) + ';\n', encoding='utf-8')
print(ax, ay, len(b.getvalue()))
