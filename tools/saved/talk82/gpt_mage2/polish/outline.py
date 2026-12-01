# 4단계: 외곽선 — 테두리의 마젠타 번짐은 지우고, 바깥 외곽선(투명에서 2칸 안의 어두운 칸)과
# 안쪽의 거의 검정(L<30) 칸을 우리 외곽선 색 #000000으로.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGBA')).astype(int)
R, G, B, A = (a[..., i] for i in range(4))
L = 0.299 * R + 0.587 * G + 0.114 * B
op = A > 0
for _ in range(2):                                     # 번짐: 투명과 맞닿은 자홍 · 보라 칸
    edge = op & ndimage.binary_dilation(~op, np.ones((3, 3), bool))
    mag = edge & (R - G > 40) & (B - G > 40) & (np.abs(R - B) < 90) & (L < 140)
    op &= ~mag
dist = ndimage.distance_transform_cdt(op, metric='chessboard')   # 투명에서 몇 칸 안쪽인지(1 = 맨 바깥)
outer = op & (dist <= 2) & (L < 60)
inner = op & (L < 30)
blk = outer | inner
out = a.copy()
out[~op] = 0
out[blk, :3] = 0
out[op, 3] = 255
Image.fromarray(out.astype('uint8')).save(dst)
m = out[..., 3] > 0
print(dst, 'removed fringe', int((A > 0).sum() - m.sum()), 'black px', int(blk.sum()), 'colors', len(np.unique(out[..., :3][m], axis=0)))
