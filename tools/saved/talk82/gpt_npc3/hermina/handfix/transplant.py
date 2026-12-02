# GPT가 손만 고쳐 다시 그린 그림(1024 × 1536, 마젠타 배경)에서 손 자리만 우리 자세 그림으로 옮긴다.
# 마젠타 오리기 → 2 × 2 칸마다 실제 색 하나(medoid)로 반 크기 → 얼굴로 자리 맞추기(±12칸) → 손 사각형만 붙임(우리 48색에 맞춤).
# 쓰기: python transplant.py <gpt.png> <our_pose.png> <base.png> <out.png> '<[[x0,y0,x1,y1],...]>'
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
gp, ours, basep, outp = sys.argv[1:5]; rects = json.loads(sys.argv[5])
a = np.array(Image.open(gp).convert('RGBA')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = (r >= 225) & (b >= 225) & (g <= 40)
for _ in range(2):
    near = ndimage.binary_dilation(bg, np.ones((3, 3), bool)) & ~bg
    bg |= near & (r - g > 130) & (b - g > 130) & (r > 180) & (b > 180)
a[..., 3] = np.where(bg, 0, 255)
H, W = a.shape[:2]
blk = a.reshape(H // 2, 2, W // 2, 2, 4).transpose(0, 2, 1, 3, 4).reshape(H // 2, W // 2, 4, 4)
op = blk[..., 3] > 0; cnt = op.sum(-1)
rgb = blk[..., :3].astype(float); mean = (rgb * op[..., None]).sum(2) / np.maximum(cnt, 1)[..., None]
d = ((rgb - mean[:, :, None, :]) ** 2).sum(-1); d[~op] = 1e18
k = d.argmin(-1)
s = np.take_along_axis(blk, k[..., None, None].repeat(4, -1), axis=2)[:, :, 0, :]
s[..., 3] = np.where(cnt >= 2, 255, 0); s[cnt < 2] = 0
# 테두리 마젠타 번짐(투명과 맞닿은 자홍 · 보라 칸) 두 겹 지우기 → 바깥 2칸 안의 어두운 칸 · 거의 검정은 순검정(outline.py와 같음)
R_, G_, B_ = s[..., 0], s[..., 1], s[..., 2]
L_ = 0.299 * R_ + 0.587 * G_ + 0.114 * B_
sop = s[..., 3] > 0
for _ in range(2):
    edge = sop & ndimage.binary_dilation(~sop, np.ones((3, 3), bool))
    sop &= ~(edge & (R_ - G_ > 40) & (B_ - G_ > 40) & (np.abs(R_ - B_) < 90) & (L_ < 170))
s[~sop] = 0
dist = ndimage.distance_transform_cdt(sop, metric='chessboard')
s[sop & (((dist <= 2) & (L_ < 60)) | (L_ < 30)), :3] = 0
o = np.array(Image.open(ours).convert('RGBA')).astype(int)
base = np.array(Image.open(basep).convert('RGBA')).astype(int)
pal = np.unique(base[base[..., 3] > 0][:, :3], axis=0)
# 얼굴로 자리 맞추기: 우리 그림 얼굴(140 ~ 230, 60 ~ 150)과 가장 잘 맞는 어긋남
fx0, fy0, fx1, fy1 = 140, 60, 230, 150
F = o[fy0:fy1, fx0:fx1]
best = None
for dy in range(-12, 13):
    for dx in range(98, 123):
        G = s[fy0 + dy:fy1 + dy, fx0 + dx:fx1 + dx]
        if G.shape != F.shape: continue
        m = (F[..., 3] > 0) & (G[..., 3] > 0)
        e = np.abs(F[..., :3] - G[..., :3]).sum(-1)[m].mean() + 200 * (1 - m.mean())
        if best is None or e < best[0]: best = (e, dx, dy)
e, DX, DY = best
print('align dx', DX, 'dy', DY, 'err %.1f' % e)
out = o.copy()
for (x0, y0, x1, y1) in rects:
    G = s[y0 + DY:y1 + 1 + DY, x0 + DX:x1 + 1 + DX].copy()
    m = G[..., 3] > 0
    cc = G[m][:, :3]
    idx = ((cc[:, None, :] - pal[None]) ** 2).sum(-1).argmin(1)
    G[m, :3] = pal[idx]
    out[y0:y1 + 1, x0:x1 + 1] = G
Image.fromarray(out.astype('uint8')).save(outp)
Image.fromarray(s.astype('uint8')).save(outp.replace('.png', '_gptsnap.png'))
ch = np.any(out != o, axis=2); print(outp, 'changed', int(ch.sum()))
