# 미끄러짐 검사: 발 줄(y 230~255) · 머리 줄(y 5~40) 가운데 x, 장화 두 짝 자리 — python drift.py <키,키,…>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
def m(k, i):
    a = np.array(Image.open(f'c_{k}/{i:02d}.png').convert('RGBA'))[..., 3] > 0
    f = np.nonzero(a[230:256].any(0))[0]; h = np.nonzero(a[5:40].any(0))[0]
    return (int((f.min() + f.max()) / 2) if len(f) else -1, int((h.min() + h.max()) / 2) if len(h) else -1)
for k in sys.argv[1].split(','):
    v = [m(k, i) for i in range(41)]
    fx = [x[0] for x in v]; hx = [x[1] for x in v]
    print(f'{k}: 발 가운데 {min(fx)}~{max(fx)} · 머리 가운데 {min(hx)}~{max(hx)}')
