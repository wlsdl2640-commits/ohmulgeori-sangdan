# 마지막 손질: 바깥 테두리에 붙은 작은 보라 덩어리(40칸 이하 — 원본 마젠타 번짐이 팔레트에서 보라로 바뀐 것)를
# 안쪽 색과 맞닿았으면 검정(외곽선 노릇), 아니면 지운다. 수정 · 눈동자처럼 큰 덩어리나 테두리에 안 닿은 칸은 그대로.
import sys
import colorsys
import numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGBA')).astype(int)
m = a[..., 3] > 0
hsv = np.zeros(m.shape + (3,))
for y, x in zip(*np.where(m)):
    hsv[y, x] = colorsys.rgb_to_hsv(*(a[y, x, :3] / 255))
vio = m & (hsv[..., 0] > 0.72) & (hsv[..., 0] < 0.95) & (hsv[..., 1] > 0.3) & (hsv[..., 2] > 0.25)
edge = ndimage.binary_dilation(~m, np.ones((3, 3), bool))
lab, n = ndimage.label(vio, np.ones((3, 3), int))
black = m & (a[..., :3].sum(-1) == 0)
inner = m & ~black & ~vio
k4 = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)
to_black = np.zeros_like(m); to_clear = np.zeros_like(m)
for i in range(1, n + 1):
    comp = lab == i
    if comp.sum() > 40 or not (comp & edge).any():
        continue
    touch_inner = comp & ndimage.binary_dilation(inner, k4)
    to_black |= touch_inner
    to_clear |= comp & ~touch_inner
out = a.copy()
out[to_black, :3] = 0
out[to_clear] = 0
Image.fromarray(out.astype('uint8')).save(dst)
print(dst, 'to black', int(to_black.sum()), 'cleared', int(to_clear.sum()))
