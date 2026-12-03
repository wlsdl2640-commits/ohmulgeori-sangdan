# 칼집 검이 한 직선인지: 반 크기 그림의 칼 자리(x 0~140, y 280~620)에서 은빛 조각(폼멜 · 코등이 · 마구리) 가운데를 찾아
# 폼멜-마구리 직선에서 코등이 가운데가 몇 칸 벗어났는지, 손잡이 · 칼집 기울기(세로에서 도)를 셈.
import sys, math
import numpy as np
from PIL import Image
from scipy import ndimage
for p in sys.argv[1:]:
    a = np.array(Image.open(p).convert('RGBA')).astype(int)[280:620, 0:140]
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    sil = (al > 0) & (mx > 150) & (mx - mn < 45)
    lab, n = ndimage.label(sil, np.ones((3, 3), bool))
    parts = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        m = lab[sl] == i + 1; k = int(m.sum())
        if k < 12: continue
        ys, xs = np.nonzero(m)
        parts.append(dict(k=k, cx=xs.mean() + sl[1].start, cy=ys.mean() + sl[0].start + 280, w=sl[1].stop - sl[1].start, h=sl[0].stop - sl[0].start))
    if len(parts) < 3: print(p, 'parts', len(parts)); continue
    pom = min(parts, key=lambda d: d['cy']); chp = max(parts, key=lambda d: d['cy'])
    mids = [d for d in parts if d is not pom and d is not chp]
    cg = max(mids, key=lambda d: d['w'])
    ang = lambda p1, p2: math.degrees(math.atan2(p2['cx'] - p1['cx'], p2['cy'] - p1['cy']))
    dx, dy = chp['cx'] - pom['cx'], chp['cy'] - pom['cy']
    off = ((cg['cx'] - pom['cx']) * dy - (cg['cy'] - pom['cy']) * dx) / math.hypot(dx, dy)
    print(f"{p}: 손잡이 {ang(pom, cg):+.1f}도 · 칼집 {ang(cg, chp):+.1f}도 · 꺾임 {ang(cg, chp) - ang(pom, cg):+.1f}도 · 코등이가 직선에서 {off:+.1f}칸 · 길이(코등이~마구리) {math.hypot(chp['cx']-cg['cx'], chp['cy']-cg['cy']):.0f}칸 · 끝 y {chp['cy']:.0f}")
