# 몸 안에 뚫린 투명 구멍(바깥 배경과 이어지지 않은 투명 칸)을 기본 그림 칸으로 메운다(기본도 투명이면 가장 가까운 불투명 칸 색).
# 쓰기: python fillholes.py <base.png> <in.png> <out.png>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
b = np.array(Image.open(sys.argv[1]).convert('RGBA')); v = np.array(Image.open(sys.argv[2]).convert('RGBA'))
tr = v[..., 3] == 0
lab, n = ndimage.label(tr, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
holes = np.isin(lab, [i for i in range(1, n + 1) if i not in edge])
out = v.copy()
use_b = holes & (b[..., 3] > 0)
out[use_b] = b[use_b]
rest = holes & ~use_b
if rest.any():
    idx = ndimage.distance_transform_edt(out[..., 3] == 0, return_distances=False, return_indices=True)
    ys, xs = np.where(rest); out[ys, xs] = out[idx[0][ys, xs], idx[1][ys, xs]]
Image.fromarray(out).save(sys.argv[3])
print(sys.argv[3], 'holes', int(holes.sum()), 'from base', int(use_b.sum()), 'nearest', int(rest.sum()))
