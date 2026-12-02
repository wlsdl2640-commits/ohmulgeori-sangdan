# 자루를 GPT 원본 손잡이 색 · 나뭇결로(s9 → s10): 곧은 자리(x 322 ~ 337 · 외곽선 2 · 나무 12 · 외곽선 2)는 그대로 두고,
# 나무 12칸을 원본(cut/gpt_8_fix.png, 2배 크기)의 같은 높이 자루 안쪽에서 가져온다.
# 한 칸 = 원본 2줄 × 약 1.7칸 → 그 안의 실제 색 하나(평균에 가장 가까운 칸)를 골라 53색에 맞춤.
# 원본 자루 가장자리 1칸(외곽선과 섞인 어두운 칸)은 빼고 가져와 가장자리가 파먹혀 보이지 않게 한다.
# 손 · 금고리 · 지팡이 머리 · 끝 촉은 그대로.  쓰기: python grip_orig.py s9_grip.png ../cut/gpt_8_fix.png s10_orig.png
import sys
import numpy as np
from PIL import Image
src, org, dst = sys.argv[1:4]
a = np.array(Image.open(src).convert('RGBA')).astype(int)
g = np.array(Image.open(org).convert('RGBA')).astype(int)
op = a[..., 3] > 0
PAL = np.unique(a[op][:, :3], axis=0)
gL = 0.299 * g[..., 0] + 0.587 * g[..., 1] + 0.114 * g[..., 2]
WX0, WX1 = 324, 335                                  # 나무 칸(외곽선 안)
SEGS = [(208, 256), (294, 317), (329, 717)]          # 손 위 · 손 밑 ~ 금고리 · 금고리 밑 ~ 끝 촉 위
LEFT_ONLY = {254: 331, 255: 331, 256: 331}           # 손가락이 시작되는 줄은 x 331까지만
TOPFIX = (294, 297)                                  # 새끼손가락 끝 옆 줄(x 336이 외곽선)

def wood(y, x):
    return g[y, x, 3] > 0 and gL[y, x] >= 70

def span(y, cx):
    if not wood(y, cx):
        for d in range(1, 8):
            hit = [c for c in (cx - d, cx + d) if wood(y, c)]
            if hit: cx = hit[0]; break
        else:
            return None
    xl = cx
    while wood(y, xl - 1): xl -= 1
    xr = cx
    while wood(y, xr + 1): xr += 1
    return xl, xr

def snap(c):
    return PAL[np.argmin(((PAL - c) ** 2).sum(1))]

out = a.copy()
last = None
for y0, y1 in SEGS:
    for y in range(y0, y1 + 1):
        xr_out = LEFT_ONLY.get(y, WX1)
        rows = []
        for yf in (2 * y, 2 * y + 1):
            s = span(yf, 661 if yf < 560 else 658)
            if s is None or s[1] - s[0] < 12: s = last          # 손 · 고리와 맞닿아 좁아진 줄은 바로 윗줄 폭을 씀
            else: last = s
            rows.append((yf, s))
        for x in range(WX0, xr_out + 1):
            i = x - WX0
            block = []
            for yf, (xl, xr) in rows:
                xl2, xr2 = xl + 1, xr - 1                          # 가장자리 1칸 빼기
                w = (xr2 - xl2 + 1) / 12
                f0 = xl2 + i * w; f1 = xl2 + (i + 1) * w
                for xf in range(int(np.floor(f0)), int(np.ceil(f1))):
                    if g[yf, xf, 3] > 0: block.append(g[yf, xf, :3])
            block = np.array(block)
            m = block.mean(0)
            pick = block[np.argmin(((block - m) ** 2).sum(1))]
            c = snap(pick)
            if 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 45:    # 주먹 밑 그늘의 거의 검정 점 → 가장 짙은 나무 그늘색
                c = np.array([0x7E, 0x58, 0x55])
            out[y, x, :3] = c; out[y, x, 3] = 255
Image.fromarray(out.astype('uint8')).save(dst)
ch = np.any(out != a, axis=2); ys, xs = np.where(ch)
o2 = out[..., 3] > 0
print(dst, 'changed', int(ch.sum()), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max(),
      'colors', len({tuple(p) for p in out[o2][:, :3]}))
