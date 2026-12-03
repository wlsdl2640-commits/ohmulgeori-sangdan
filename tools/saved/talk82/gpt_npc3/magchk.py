# 오린 그림에 남은 마젠타 칸 찾기: python magchk.py <폴더>  (cut/gpt_N.png 마다 마젠타 같은 칸 수 · 덩어리 자리)
import sys, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage
for p in sorted(glob.glob(os.path.join(sys.argv[1], 'cut', 'gpt_*.png'))):
    a = np.array(Image.open(p).convert('RGBA')).astype(int)
    R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = (A > 0) & (R > 170) & (B > 150) & (G < 110) & (R - G > 90) & (B - G > 70)
    lab, n = ndimage.label(m, np.ones((3, 3), bool))
    big = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        k = int((lab[sl] == i + 1).sum())
        if k >= 20: big.append((k, sl[1].start, sl[0].start, sl[1].stop, sl[0].stop))
    big.sort(reverse=True)
    print(os.path.basename(p), '마젠타 칸', int(m.sum()), '덩어리(20칸+)', big[:5])
