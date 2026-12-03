# 대기 움직임 공통 검사(직업 상관없이): python chkg.py <폴더> <키,키,…>
# 발 줄(아래 26칸) · 머리 줄(위 5 ~ 40칸) 가운데 x(미끄러짐 · 옆으로 돎) · 몸 평균 색 최대 변화(색 번짐)
# · 처음/끝 차이 · 1장/끝 차이(되풀이가 튀는지) · 장 사이 바뀐 칸 최대 · 바뀐 칸 0인 장 수(멈춤)
import sys, os
import numpy as np
from PIL import Image
D = sys.argv[1]
def load(k, i):
    return np.array(Image.open(os.path.join(D, f'c_{k}', f'{i:02d}.png')).convert('RGBA')).astype(int)
def mid(m):
    x = np.nonzero(m.any(0))[0]
    return int((x.min() + x.max()) / 2) if len(x) else -1
for k in sys.argv[2].split(','):
    A = [load(k, i) for i in range(41)]
    H = A[0].shape[0]
    op = [a[..., 3] > 0 for a in A]
    feet = [mid(o[H - 26:]) for o in op]
    head = [mid(o[5:40]) for o in op]
    wid = [int(o.any(0).sum()) for o in op]
    mc = [a[o][:, :3].mean(0) for a, o in zip(A, op)]
    cs = [float(np.abs(c - mc[0]).max()) for c in mc]
    end = int((np.abs(A[40] - A[0]).sum(-1) > 60).sum())
    end1 = int((np.abs(A[40] - A[1]).sum(-1) > 60).sum())
    steps = [int((np.abs(A[i] - A[i - 1]).sum(-1) > 60).sum()) for i in range(2, 41)]
    print(f'{k}: 발 가운데 {min(feet)}~{max(feet)} · 머리 가운데 {min(head)}~{max(head)} · 몸 너비 {min(wid)}~{max(wid)} | '
          f'색 최대 {max(cs):.1f}(장 {cs.index(max(cs))}) | 처음·끝 {end} · 1장·끝 {end1} | '
          f'장 사이 최대 {max(steps)}(장 {steps.index(max(steps)) + 2}) · 0인 장 {steps.count(0)}')
