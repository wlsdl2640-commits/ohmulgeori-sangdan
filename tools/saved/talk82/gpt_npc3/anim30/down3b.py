# 기본 그림 1/3 줄이기(가는 선 살림): 3 × 3 medoid 위에 ① 금색 가는 선(외알 안경 테 · 시곗줄) ② 짙은 선(눈썹 · 입 · 외곽선)을 덧칠
# 쓰기: python down3b.py <src> <out> <cropW> <cropH> <padW> <padH>   (발끝 기준 자르고 → 1/3 → padW × padH 캔버스 가운데 · 아래 맞춤)
import sys
import numpy as np
from PIL import Image
src, out, W, H, PW, PH = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
im = Image.open(src).convert('RGBA'); w, h = im.size
x0 = (w - W) // 2; y0 = h - H
a = np.array(im.crop((x0, y0, x0 + W, y0 + H))).astype(float)
pal = np.unique(a[a[..., 3] > 127][:, :3].astype(int), axis=0)
blk = a.reshape(H // 3, 3, W // 3, 3, 4).transpose(0, 2, 1, 3, 4).reshape(H // 3, W // 3, 9, 4)
op = blk[..., 3] > 127; cnt = op.sum(-1)
rgb = blk[..., :3]; mean = (rgb * op[..., None]).sum(2) / np.maximum(cnt, 1)[..., None]
d = ((rgb - mean[:, :, None, :]) ** 2).sum(-1); d[~op] = 1e18
s = np.take_along_axis(blk, d.argmin(-1)[..., None, None].repeat(4, -1), axis=2)[:, :, 0, :].copy()
s[..., 3] = np.where(cnt >= 5, 255, 0); s[cnt < 5] = 0
R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
L = 0.299 * R + 0.587 * G + 0.114 * B
gold = op & (R > 170) & (G > 120) & (B < 120) & (R - B > 80)
dark = op & (L < 45)
gc = gold.sum(-1); dc = dark.sum(-1)
# 금색: 블록 안 금색 칸이 2칸 이상이고 지금 칸이 금색이 아니면 금색 칸 중 가장 밝은 것
gi = np.where(gold, L, -1).argmax(-1)
gcol = np.take_along_axis(blk, gi[..., None, None].repeat(4, -1), axis=2)[:, :, 0, :]
sR, sG, sB = s[..., 0], s[..., 1], s[..., 2]
sgold = (sR > 170) & (sG > 120) & (sB < 120) & (sR - sB > 80)
m = (gc >= 2) & ~sgold & (cnt >= 3)
s[m, :3] = gcol[m, :3]; s[m, 3] = 255
# 짙은 선: 블록 안 짙은 칸이 3칸 이상이면 가장 어두운 칸
di = np.where(dark, -L, -1e9).argmax(-1)
dcol = np.take_along_axis(blk, di[..., None, None].repeat(4, -1), axis=2)[:, :, 0, :]
m2 = (dc >= 3) & (cnt >= 3) & ~m
s[m2, :3] = dcol[m2, :3]; s[m2, 3] = 255
o = np.zeros((PH, PW, 4), np.uint8)
hh, ww = s.shape[:2]; ox = (PW - ww) // 2; oy = PH - hh
o[oy:oy + hh, ox:ox + ww] = s.astype(np.uint8)
Image.fromarray(o).save(out)
Image.fromarray(o).resize((PW * 3, PH * 3), Image.NEAREST).save(out.replace('.png', '_x3.png'))
print(out, o.shape, 'offset', ox, oy)
