# 마지막: 팔레트로 되맞추기 — 받은 그림의 모든 칸을 기준 그림 팔레트의 가장 가까운 색으로.
import sys
import numpy as np
from PIL import Image
src, ref, dst = sys.argv[1], sys.argv[2], sys.argv[3]
c = np.array(Image.open(src).convert('RGBA')).astype(int)
r = np.array(Image.open(ref).convert('RGBA')).astype(int)
pal = np.unique(r[..., :3][r[..., 3] > 0], axis=0)
m = c[..., 3] > 0
cc = c[..., :3][m]
idx = np.empty(len(cc), int)
for i in range(0, len(cc), 20000):
    d = ((cc[i:i + 20000, None, :] - pal[None, :, :]) ** 2).sum(-1)
    idx[i:i + 20000] = d.argmin(1)
out = np.zeros_like(c)
out[..., :3][m] = pal[idx]
out[..., 3] = np.where(m, 255, 0)
Image.fromarray(out.astype('uint8')).save(dst)
ch = np.any(out != np.where(r[..., 3:] > 0, r, 0), axis=2)
print(dst, 'palette', len(pal), 'changed vs ref', int(ch.sum()))
