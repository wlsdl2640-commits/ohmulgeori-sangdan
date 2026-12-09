# 프레임마다 불투명 칸의 채널별 평균 · 표준편차를 첫 장(원본)에 맞춘다 — 픽셀랩이 코트를 붉게 바꾼 것 되돌리기
import sys, os, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
fs = sorted(f for f in os.listdir(src) if f.endswith('.png'))
b = np.array(Image.open(os.path.join(src, fs[0])).convert('RGBA')).astype(float)
bm = b[b[..., 3] > 0][:, :3]; mu, sd = bm.mean(0), bm.std(0)
for f in fs:
    a = np.array(Image.open(os.path.join(src, f)).convert('RGBA')).astype(float)
    m = a[..., 3] > 0
    c = a[m][:, :3]
    c = (c - c.mean(0)) / (c.std(0) + 1e-6) * sd + mu
    a[m, :3] = np.clip(np.round(c), 0, 255)
    Image.fromarray(a.astype(np.uint8)).save(os.path.join(dst, f))
