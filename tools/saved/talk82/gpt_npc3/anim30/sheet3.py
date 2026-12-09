# 한 동작의 시드 셋을 줄마다: 0 · 5 · 10 · … · 40장, 2배
import sys
from PIL import Image
keys = sys.argv[1].split(','); out = sys.argv[2]
FR = [0, 5, 10, 15, 20, 25, 30, 35, 40]
W, H, S = 176, 256, 2
sh = Image.new('RGBA', (W * S * len(FR), H * S * len(keys)), (46, 40, 36, 255))
for r, k in enumerate(keys):
    for c, i in enumerate(FR):
        im = Image.open(f'c_{k}/{i:02d}.png').convert('RGBA').resize((W * S, H * S), Image.NEAREST)
        sh.alpha_composite(im, (c * W * S, r * H * S))
sh.convert('RGB').save(out)
