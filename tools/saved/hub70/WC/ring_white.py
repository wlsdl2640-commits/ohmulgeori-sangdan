# ra_*.png(금빛 선택 테두리) -> rw_*.png(선택 전 · 회색빛 흰 테두리). 같은 모양, 색만 바꿈.
import glob, os, sys
from PIL import Image
d = sys.argv[1]
MAP = {(58,36,18):(40,40,46), (232,182,74):(192,194,200), (255,241,176):(234,235,238)}
for f in sorted(glob.glob(os.path.join(d, 'ra_*.png'))):
    im = Image.open(f).convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] and p[:3] in MAP: px[x, y] = MAP[p[:3]] + (p[3],)
    out = os.path.join(d, os.path.basename(f).replace('ra_', 'rw_')); im.save(out); print(out)
