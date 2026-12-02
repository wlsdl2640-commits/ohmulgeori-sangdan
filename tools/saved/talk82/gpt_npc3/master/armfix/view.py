# 보기판: 기본 | GPT(맞춘 것) | 가림판 | 결과 — 상체(0 ~ 470줄) 1배
import sys
from PIL import Image, ImageDraw
import numpy as np
base, gal, mask, out, sheet = sys.argv[1:6]
ims = [Image.open(p).convert('RGBA') for p in (base, gal, out)]
mk = np.array(Image.open(mask))
ov = np.array(ims[2]).copy(); sel = mk > 0
ov[sel, :3] = (ov[sel, :3] * 0.5 + np.array([0, 200, 255]) * 0.5).astype('uint8'); ov[sel, 3] = 255
tiles = [ims[0], ims[1], Image.fromarray(ov), ims[2]]
W, H = 482, 470
sh = Image.new('RGBA', (W * 4 + 30, H), (46, 40, 36, 255))
for i, t in enumerate(tiles):
    sh.alpha_composite(t.crop((0, 0, W, H)), (i * (W + 10), 0))
sh.save(sheet)
