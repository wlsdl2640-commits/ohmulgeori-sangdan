# 손 바로 아래 이음매 고치기(s8 → s9): 주먹 밑 외곽선(292 ~ 293줄) 아래 294 ~ 303줄에 남아 있던
# 옛 자루(폭 10칸 · 자주 · 회분홍 띠)를 아래 자루와 같은 자리 · 같은 굵기 · 같은 색(x 322 ~ 337)으로 다시 그린다.
# 손바닥 아래쪽(왼쪽)은 오른쪽 끝 1칸만 외곽선이 되고, 새끼손가락 끝(오른쪽)은 그대로 둔다.
# 새끼손가락 끝 아래 검정 덩어리(5 ~ 6줄 두께)는 2줄 외곽선만 남긴다.  쓰기: python grip_fix.py s8_straight.png s9_grip.png
import sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGBA')).astype(int)
hexc = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
LT, HI, PK, SH = hexc('#F6CD9C'), hexc('#F6CBAE'), hexc('#D89D87'), hexc('#B5806F')
PROF = [LT, HI, HI, LT, LT, LT, LT, LT, PK, PK, SH, SH]   # x 324 ~ 335 (staff_straight.py와 같음)
K = [0, 0, 0]
out = a.copy()

def put(y, x, c):
    out[y, x, :3] = c; out[y, x, 3] = 255

for y in range(294, 304):
    put(y, 322, K); put(y, 323, K)                 # 왼쪽 외곽선 2칸
    for i, c in enumerate(PROF): put(y, 324 + i, c)
    put(y, 336, K)                                 # 오른쪽 외곽선(새끼손가락 끝 왼쪽 테두리와 겹침)
    if y >= 298: put(y, 337, K)                    # 손가락 끝 아래부터는 2칸
# 나뭇결 한 줄(아래 자루와 같은 분홍 · 가운데)
for y in range(296, 300): put(y, 330, PK)
# 새끼손가락 끝 아래 검정 덩어리: 298 ~ 299줄(2줄)만 외곽선으로 남기고 그 아래 오른쪽은 비움
for y in range(300, 304):
    for x in range(338, 343):
        if out[y, x, :3].sum() == 0: out[y, x] = 0
# 주먹 오른쪽 아래 모서리에 매달린 검정 2칸(294줄 x 345 ~ 346, 사이 344는 빈칸)
for x in (345, 346):
    if out[294, x, 3] > 0 and out[294, x, :3].sum() == 0 and out[295, x, 3] == 0: out[294, x] = 0

Image.fromarray(out.astype('uint8')).save(dst)
ch = np.any(out != a, axis=2); ys, xs = np.where(ch)
op = out[..., 3] > 0
print(dst, 'changed', int(ch.sum()), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max(),
      'colors', len({tuple(p) for p in out[op][:, :3]}))
