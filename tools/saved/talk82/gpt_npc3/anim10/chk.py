# 전사 대기 자동 검사: python chk.py <키,키,…>
# 투구(은빛, y < 35) · 방패(x 112 ~ 152, y 85 ~ 160의 불투명 칸) · 검(은빛 폼멜 · 코등이 · 마구리, x 45 ~ 70, y 112 ~ 195)
# · 칼집(갈색, x 46 ~ 62, y 138 ~ 188) · 스카프(진한 빨강) · 몸 평균 색 · 처음/끝 차이
import sys
import numpy as np
from PIL import Image
def load(k, i):
    return np.array(Image.open(f'c_{k}/{i:02d}.png').convert('RGBA')).astype(int)
def feats(a):
    R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; op = A > 0
    mx = np.maximum(np.maximum(R, G), B); mn = np.minimum(np.minimum(R, G), B)
    sil = op & (mx > 140) & (mx - mn < 45)
    helm = int(sil[:35].sum())
    shield = int(op[85:160, 112:152].sum())
    sword = int(sil[112:195, 45:70].sum())
    s = a[138:188, 46:62]; sR, sG, sB, sA = s[..., 0], s[..., 1], s[..., 2], s[..., 3]
    scab = int(((sA > 0) & (sR > 90) & (sR > sG + 25) & (sG > sB)).sum())
    scarf = int((op & (R > 170) & (G < 80) & (B < 80) & (R - G > 100)).sum())
    mc = a[op][:, :3].mean(0)
    return helm, shield, sword, scab, scarf, mc
for k in sys.argv[1].split(','):
    F = [feats(load(k, i)) for i in range(41)]
    c0 = F[0][5]
    cs = [float(np.abs(f[5] - c0).max()) for f in F]
    def rng(j): v = [f[j] for f in F]; return f'{v[0]}→{min(v)}~{max(v)} 끝 {v[-1]}'
    end = int((np.abs(load(k, 40) - load(k, 0)).sum(-1) > 60).sum())
    end1 = int((np.abs(load(k, 40) - load(k, 1)).sum(-1) > 60).sum())
    steps = [int((np.abs(load(k, i) - load(k, i - 1)).sum(-1) > 60).sum()) for i in range(2, 41)]
    print(f'{k}: 투구 {rng(0)} | 방패 {rng(1)} | 검 은빛 {rng(2)} | 칼집 {rng(3)} | 스카프 {rng(4)} | 색 최대 {max(cs):.1f}(장 {cs.index(max(cs))}) | 처음·끝 {end} · 1장·끝 {end1} | 장 사이 최대 {max(steps)}(장 {steps.index(max(steps)) + 2}) · 0인 장 {steps.count(0)}')
