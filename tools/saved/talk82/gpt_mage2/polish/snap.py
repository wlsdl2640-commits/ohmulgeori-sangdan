# 1단계: 칸 맞추기 — 2×2 칸마다 그 안의 실제 색 하나(칸 평균에 가장 가까운 화소)를 골라 반으로 줄임.
# 새 색을 만들지 않아 가장자리가 흐려지지 않는다. 투명은 칸 안 불투명이 2화소 이상이면 불투명.
import sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGBA')).astype(int)
H, W = a.shape[:2]
a = np.pad(a, ((0, H % 2), (0, W % 2), (0, 0)))
H, W = a.shape[:2]
b = a.reshape(H // 2, 2, W // 2, 2, 4).transpose(0, 2, 1, 3, 4).reshape(H // 2, W // 2, 4, 4)
op = b[..., 3] > 0                                   # (h, w, 4)
cnt = op.sum(-1)
rgb = b[..., :3].astype(float)
w = op[..., None]
mean = (rgb * w).sum(2) / np.maximum(cnt, 1)[..., None]
d = ((rgb - mean[:, :, None, :]) ** 2).sum(-1)
d[~op] = 1e18
k = d.argmin(-1)
out = np.take_along_axis(b, k[..., None, None].repeat(4, -1), axis=2)[:, :, 0, :]
out[..., 3] = np.where(cnt >= 2, 255, 0)
out[cnt < 2] = 0
Image.fromarray(out.astype('uint8')).save(dst)
print(dst, out.shape[1], out.shape[0], 'colors', len(np.unique(out[cnt >= 2][:, :3], axis=0)))
