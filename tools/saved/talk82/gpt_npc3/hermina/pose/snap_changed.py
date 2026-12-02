# 자세 그림에서 기본 그림과 달라진 칸만 기본 그림 팔레트(가장 가까운 색)에 맞춘다 — 안 바뀐 칸은 그대로.
# 쓰기: python snap_changed.py base_pad.png pose_in.png pose_out.png
import sys
import numpy as np
from PIL import Image
bp, src, dst = sys.argv[1:4]
b = np.array(Image.open(bp).convert('RGBA')).astype(int)
v = np.array(Image.open(src).convert('RGBA')).astype(int)
pal = np.unique(b[b[..., 3] > 0][:, :3], axis=0)
ch = np.any(b != v, axis=2) & (v[..., 3] > 0)
cc = v[ch][:, :3]
idx = ((cc[:, None, :] - pal[None]) ** 2).sum(-1).argmin(1)
out = v.copy(); out[ch, :3] = pal[idx]; out[..., 3] = np.where(v[..., 3] > 0, 255, 0); out[out[..., 3] == 0] = 0
Image.fromarray(out.astype('uint8')).save(dst)
op = out[..., 3] > 0
print(dst, 'snapped', int(ch.sum()), 'colors', len(np.unique(out[op][:, :3], axis=0)))
