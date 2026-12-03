# 마르타 움직임 자동 검사: python chk.py <키,키,…>
# 마나 등불(파란 칸) · 두루마리 · 꼬리표(양피지 색 칸) · 가방 자리(x 104 ~ 132 · y 108 ~ 156 갈색 칸) · 실루엣 좌우 끝(돌았는지) · 몸 평균 색 · 처음/끝 차이
import sys
import numpy as np
from PIL import Image
def load(k, i):
    return np.array(Image.open(f'c_{k}/{i:02d}.png').convert('RGBA')).astype(int)
def feats(a):
    R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; op = A > 0
    blue = int((op & (B > 150) & (B > R + 60) & (B > G + 20)).sum())
    parch = int((op & (R > 190) & (G > 165) & (B > 110) & (R - B < 110) & (R - B > 25)).sum())
    s = a[108:157, 104:133]; sR, sG, sB, sA = s[..., 0], s[..., 1], s[..., 2], s[..., 3]
    bag = int(((sA > 0) & (sR > 70) & (sR < 200) & (sR > sB + 25) & (sG > sB)).sum())
    xs = np.nonzero(op[60:160].any(0))[0]
    lx, rx = (int(xs.min()), int(xs.max())) if len(xs) else (-1, -1)
    mc = a[op][:, :3].mean(0)
    return blue, parch, bag, lx, rx, mc
for k in sys.argv[1].split(','):
    F = [feats(load(k, i)) for i in range(41)]
    b0, p0, g0, lx0, rx0, c0 = F[0]
    bl = [f[0] for f in F]; pa = [f[1] for f in F]; bg = [f[2] for f in F]; lx = [f[3] for f in F]; rx = [f[4] for f in F]
    cs = [float(np.abs(f[5] - c0).max()) for f in F]
    end = int((np.abs(load(k, 40) - load(k, 0)).sum(-1) > 60).sum())
    print(f'{k}: 등불 {b0}→최소 {min(bl)}(장 {bl.index(min(bl))}) 끝 {bl[-1]} | 양피지 {p0}→{min(pa)}~{max(pa)} 끝 {pa[-1]} | 가방 {g0}→최소 {min(bg)} 끝 {bg[-1]} '
          f'| 좌끝 {min(lx)}~{max(lx)} 우끝 {min(rx)}~{max(rx)} | 색 최대 {max(cs):.1f}(장 {cs.index(max(cs))}) | 처음·끝 다른 칸 {end}')
