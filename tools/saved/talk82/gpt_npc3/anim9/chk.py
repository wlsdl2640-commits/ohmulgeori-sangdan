# 마법사 움직임 자동 검사: python chk.py <키,키,…>
# 보석(보라 칸) · 지팡이 자루(x 124 ~ 145의 금빛 · 나무 칸) · 물약(빨강 칸, 가방 자리) · 모자(짙은 파랑, y < 70) · 몸 평균 색 · 처음/끝 차이
import sys
import numpy as np
from PIL import Image
def load(k, i):
    return np.array(Image.open(f'c_{k}/{i:02d}.png').convert('RGBA')).astype(int)
def feats(a):
    R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; op = A > 0
    purple = int((op & (R > 90) & (B > 140) & (G < 90) & (B > R)).sum())
    s = a[60:252, 124:146]; sR, sG, sB, sA = s[..., 0], s[..., 1], s[..., 2], s[..., 3]
    staff = int(((sA > 0) & (sR > 150) & (sG > 110) & (sB < 150) & (sR > sB + 30)).sum())
    p = a[120:170, 36:80]; pR, pG, pB, pA = p[..., 0], p[..., 1], p[..., 2], p[..., 3]
    red = int(((pA > 0) & (pR > 150) & (pG < 90) & (pB < 110)).sum())
    h = a[:70]; hR, hG, hB, hA = h[..., 0], h[..., 1], h[..., 2], h[..., 3]
    hat = int(((hA > 0) & (hB > hR + 20) & (hB > 60) & (hR < 110)).sum())
    mc = a[op][:, :3].mean(0)
    return purple, staff, red, hat, mc
for k in sys.argv[1].split(','):
    F = [feats(load(k, i)) for i in range(41)]
    c0 = F[0][4]
    cs = [float(np.abs(f[4] - c0).max()) for f in F]
    def rng(j): v = [f[j] for f in F]; return f'{v[0]}→{min(v)}~{max(v)} 끝 {v[-1]}'
    end = int((np.abs(load(k, 40) - load(k, 0)).sum(-1) > 60).sum())
    print(f'{k}: 보석 {rng(0)} | 자루 {rng(1)} | 물약 {rng(2)} | 모자 {rng(3)} | 색 최대 {max(cs):.1f}(장 {cs.index(max(cs))}) | 처음·끝 {end}')
