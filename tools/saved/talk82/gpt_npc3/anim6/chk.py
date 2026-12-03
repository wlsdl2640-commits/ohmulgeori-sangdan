# 톰 움직임 자동 검사: python chk.py <키,키,…>
# 낫(허리 왼쪽 회색 날 칸 수) · 바구니 버섯(빨강 · 주황 · 파랑 칸 수, 왼쪽 · 오른쪽) · 모자(밀짚 칸 수) · 몸 평균 색 · 실루엣 좌우 끝(돌았는지) · 처음/끝 차이
import sys
import numpy as np
from PIL import Image
def load(k, i):
    return np.array(Image.open(f'c_{k}/{i:02d}.png').convert('RGBA')).astype(int)
def feats(a):
    R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; op = A > 0
    grey = op & (abs(R - G) < 22) & (abs(G - B) < 26) & (R > 120)
    sick = int(grey[140:177, 100:136].sum())
    red = op & (R > 150) & (G < 90) & (B < 90)
    ora = op & (R > 180) & (G > 90) & (G < 160) & (B < 80)
    blu = op & (B > R + 30) & (B > 110)
    L = slice(0, 72); Rt = slice(104, 176); Y = slice(36, 80)
    mL = int(red[Y, L].sum() + ora[Y, L].sum() + blu[Y, L].sum())
    mR = int(red[Y, Rt].sum() + ora[Y, Rt].sum() + blu[Y, Rt].sum())
    straw = op & (R > 170) & (G > 120) & (B < 110) & (R - B > 70)
    hat = int(straw[:52].sum())
    rows = op[60:130]
    xs = np.nonzero(rows.any(0))[0]
    lx, rx = (int(xs.min()), int(xs.max())) if len(xs) else (-1, -1)
    mc = a[op][:, :3].mean(0)
    return sick, mL, mR, hat, lx, rx, mc
for k in sys.argv[1].split(','):
    F = [feats(load(k, i)) for i in range(41)]
    s0, l0, r0, h0, lx0, rx0, c0 = F[0]
    sk = [f[0] for f in F]; ml = [f[1] for f in F]; mr = [f[2] for f in F]; ht = [f[3] for f in F]
    lx = [f[4] for f in F]; rx = [f[5] for f in F]
    cs = [float(np.abs(f[6] - c0).max()) for f in F]
    a0 = load(k, 0); a40 = load(k, 40)
    end = int((np.abs(a40 - a0).sum(-1) > 60).sum())
    print(f'{k}: 낫 {s0}→최소 {min(sk)}(장 {sk.index(min(sk))}) 끝 {sk[-1]} | 버섯 왼 {l0}→최소 {min(ml)} 끝 {ml[-1]} · 오른 {r0}→최소 {min(mr)} 끝 {mr[-1]} | 모자 {h0}→최소 {min(ht)} 끝 {ht[-1]} '
          f'| 좌끝 {min(lx)}~{max(lx)} 우끝 {min(rx)}~{max(rx)} | 색 최대 {max(cs):.1f}(장 {cs.index(max(cs))}) | 처음·끝 다른 칸 {end}')
