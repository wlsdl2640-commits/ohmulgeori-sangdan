# armmerge.py 결과 다듬기: 픽셀랩 correct_pixelart(세기 0.1) 결과를 가림판 안에만 붙이고 팔레트에 다시 맞춤
# → 가장자리 어두운 칸은 순검정 · 6칸 이하 떨어진 조각 지움 → 가림판에서 팔과 떨어진 작은 조각(GPT가 코트 자락을 살짝 바꾼 곳)은 기본으로 되돌림.
# 쓰기: python armpost.py <base.png> <pal.png> <merged.png> <mask.png> <corrected.png> <out.png> [되돌릴 가림판 조각 번호 JSON]
#   12-02: 2번 [3,4,5](조끼 가운데 · 코트 자락 둘) · 6번 [2](다리 사이) — 조각 번호는 scipy ndimage.label(가림판) 순서.
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
basep, palp, mergedp, maskp, corrp, outp = sys.argv[1:7]
revert = json.loads(sys.argv[7]) if len(sys.argv) > 7 else []
pal = np.array(Image.open(palp).convert('RGBA')).reshape(-1, 4); pal = np.unique(pal[pal[:, 3] > 0][:, :3], axis=0)
base = np.array(Image.open(basep).convert('RGBA')).astype(int)
mk = np.array(Image.open(maskp)) > 0
c = np.array(Image.open(corrp).convert('RGBA')).astype(int)
out = base.copy()
out[mk] = 0
sel = mk & (c[..., 3] >= 128)
cc = c[sel][:, :3]
idx = ((cc[:, None, :] - pal[None]) ** 2).sum(-1).argmin(1)
out[sel, :3] = pal[idx]; out[sel, 3] = 255
op = out[..., 3] > 0
edge = op & ndimage.binary_dilation(~op, np.ones((3, 3), bool))
L = 0.299 * out[..., 0] + 0.587 * out[..., 1] + 0.114 * out[..., 2]
out[edge & mk & (L < 70), :3] = 0
lab, n = ndimage.label(op, np.ones((3, 3), bool)); sz = ndimage.sum(op, lab, range(1, n + 1))
for j, v in enumerate(sz):
    if v <= 6: out[lab == j + 1] = 0
if revert:
    mlab, _ = ndimage.label(mk)
    sel = np.isin(mlab, revert); out[sel] = base[sel]
Image.fromarray(out.astype('uint8')).save(outp)
ch = np.any(out != base, axis=2); print(outp, 'changed', int(ch.sum()))
