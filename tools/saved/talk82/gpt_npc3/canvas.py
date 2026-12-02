# 자세 공통 캔버스: 기본 그림을 넓은 캔버스(머리 가운데 = cx)에 놓고, 그림 테두리에 닿아 외곽선이 없던 칸 바깥에 검정 1칸,
# 맨 윗줄의 번짐(검정 외곽선 위에 남은 색 칸)은 지운다.  쓰기: python canvas.py <기본.png> <출력.png> <폭> <머리가운데x>
import sys
import numpy as np
from PIL import Image
src, dst, W, CX = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a = np.array(Image.open(src).convert('RGBA')).astype(int)
h, w = a.shape[:2]
op = a[..., 3] > 0
# 맨 윗줄 번짐: 바로 아래가 검정인 윗줄 칸은 지움
for x in range(w):
    if op[0, x] and op[1, x] and a[1, x, :3].sum() == 0: a[0, x] = 0
op = a[..., 3] > 0
ys = np.where(op.any(1))[0]; top = ys.min()
xs = np.where(op[top:top + 40].any(0))[0]; hc = int(round((xs.min() + xs.max()) / 2))
OX = CX - hc; OY = 1
H = h + 2
out = np.zeros((H, W, 4), int)
out[OY:OY + h, OX:OX + w] = a
# 테두리에 닿은 불투명 · 검정 아닌 칸 → 바깥 이웃에 검정
o = out[..., 3] > 0
nb = o & (out[..., :3].sum(-1) > 0)
for (dy, dx) in ((-1, 0), (1, 0), (0, -1), (0, 1)):
    sh = np.zeros_like(nb)
    ys2, xs2 = np.where(nb)
    ty, tx = ys2 + dy, xs2 + dx
    ok = (ty >= 0) & (ty < H) & (tx >= 0) & (tx < W)
    ty, tx, ys3, xs3 = ty[ok], tx[ok], ys2[ok], xs2[ok]
    # 원래 그림 테두리 칸만(바깥 이웃이 원래 그림 밖)
    outside = (ty < OY) | (ty >= OY + h) | (tx < OX) | (tx >= OX + w)
    for yy, xx in zip(ty[outside], tx[outside]):
        if out[yy, xx, 3] == 0: out[yy, xx] = (0, 0, 0, 255)
Image.fromarray(out.astype('uint8')).save(dst)
print(dst, W, H, 'head c', hc, '-> offset', OX, OY)
