# 다듬은 8번 지팡이 자루를 곧게: x 322 ~ 337(외곽선 2 · 나무 12 · 외곽선 2)로 다시 그린다.
# 손 · 금고리 · 지팡이 머리 · 끝 촉 · 소매는 그대로. 옛 자루가 새 자리 밖으로 삐져나온 칸은
# 배경과 맞닿은 것만 지운다(소매 · 손과 맞닿은 외곽선은 그쪽 외곽선이라 남김).
import sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGBA')).astype(int)
H, W = a.shape[:2]
hexc = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
LT, HI, PK, SH, DK = hexc('#F6CD9C'), hexc('#F6CBAE'), hexc('#D89D87'), hexc('#B5806F'), hexc('#90645D')
SHAFT = {tuple(c) for c in (LT, HI, PK, SH, DK, hexc('#DCBAAF'), hexc('#BB9596'), hexc('#A76C55'), hexc('#A16761'))}
X0, X1 = 322, 337                                   # 외곽선 포함 자루 자리
PROF = [LT, HI, HI, LT, LT, LT, LT, LT, PK, PK, SH, SH]   # x 324 ~ 335: 왼쪽 위에서 빛, 오른쪽 그늘
# 손 위 · 손과 고리 사이 · 고리 아래 ~ 끝 촉 위 (손 맨 윗줄 254 ~ 256은 손가락이 시작되는 x 332부터 그대로)
SEGS = [(208, 256), (304, 317), (329, 717)]
LEFT_ONLY = {254: 331, 255: 331, 256: 331}

def is_shaft(px):
    return px[3] > 0 and (tuple(px[:3]) in SHAFT or px[:3].sum() == 0)

rng = np.random.default_rng(8)
out = a.copy()
for y0, y1 in SEGS:
    for y in range(y0, y1 + 1):
        xr = LEFT_ONLY.get(y, X1)
        # 새 자리 밖으로 삐져나온 옛 자루: 배경까지 이어진 줄만 지움
        x = X0 - 1
        run = []
        while x >= 300 and is_shaft(a[y, x]):
            run.append(x); x -= 1
        if run and a[y, x, 3] == 0:
            for xx in run: out[y, xx] = 0
        if xr == X1:
            x = X1 + 1; run = []
            while x < W and is_shaft(a[y, x]):
                run.append(x); x += 1
            if run and (x >= W or a[y, x, 3] == 0):
                for xx in run: out[y, xx] = 0
        # 새 자루
        for xx in range(X0, xr + 1):
            if xx in (X0, X0 + 1, X1 - 1, X1):
                c = [0, 0, 0]
            else:
                c = PROF[xx - (X0 + 2)]
            out[y, xx, :3] = c; out[y, xx, 3] = 255
# 나뭇결: 가운데 열(327 ~ 331)에 짧은 분홍 줄, 그늘 쪽에 짧은 갈색 줄 — 가장자리는 건드리지 않음
for y0, y1 in SEGS:
    y = y0 + int(rng.integers(2, 7))
    while y < y1 - 3:
        L = int(rng.integers(3, 7)); x = int(rng.integers(327, 332))
        lim = LEFT_ONLY.get(y, X1)
        if x < lim - 2:
            out[y:min(y + L, y1 + 1), x, :3] = PK
        if rng.random() < 0.45 and y + 2 < y1:
            out[y + 1:min(y + 1 + max(2, L - 2), y1 + 1), 334, :3] = DK
        y += int(rng.integers(8, 15))
Image.fromarray(out.astype('uint8')).save(dst)
ch = np.any(out != a, axis=2); ys, xs = np.where(ch)
print(dst, 'changed', int(ch.sum()), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
