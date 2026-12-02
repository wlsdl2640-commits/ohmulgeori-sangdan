# GPT가 기본 그림(뒷짐)에 팔만 새 자세로 그린 그림 → 바뀐 곳(팔 · 손 · 지운 옛 팔 자리)만 기본 그림 위에 옮긴다.
# 마젠타 오리기 → 2 × 2 칸마다 실제 색 하나(medoid) → 테두리 번짐 지우기 · 순검정 외곽선 → 얼굴로 자리 맞추기(12-02 네 장 모두 dx 15 · dy -1)
# → 가림판: 칸 차이를 9 × 9로 흐려 T(기본 40) 넘는 곳 → 300칸 미만 버림 → 닫기 · 구멍 메우기 → 5칸 넓힘
#   (소매는 코트와 색이 비슷해 칸 차이만으로는 조각나므로, 흐려서 팔 바깥선 차이로 둘러싸이게 함)
# → 그 안만 GPT 칸(팔레트에 맞춤), 얼굴 · 머리(0 ~ 127줄 × 170 ~ 309)와 나머지는 기본 칸 그대로.
# 쓰기: python armmerge.py <gpt.png> <base.png> <pal.png> <out.png> [T=40] [keep 사각형 JSON: 바꾸지 않을 곳] [add 사각형 JSON: 꼭 바꿀 곳]
# 다음: armpost.py(픽셀랩 correct_pixelart 0.1 결과를 가림판 안에만 · 팔레트 다시 맞춤 · 코트 자락의 작은 조각은 기본으로 되돌림)
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage

gp, basep, palp, outp = sys.argv[1:5]
T = int(sys.argv[5]) if len(sys.argv) > 5 else 40
keep = json.loads(sys.argv[6]) if len(sys.argv) > 6 else []
add = json.loads(sys.argv[7]) if len(sys.argv) > 7 else []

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
R_, G_, B_ = s[..., 0], s[..., 1], s[..., 2]
L_ = 0.299 * R_ + 0.587 * G_ + 0.114 * B_
sop = s[..., 3] > 0
for _ in range(2):
    edge = sop & ndimage.binary_dilation(~sop, np.ones((3, 3), bool))
    sop &= ~(edge & (R_ - G_ > 40) & (B_ - G_ > 40) & (np.abs(R_ - B_) < 90) & (L_ < 170))
s[~sop] = 0
dist = ndimage.distance_transform_cdt(sop, metric='chessboard')
s[sop & (((dist <= 2) & (L_ < 60)) | (L_ < 30)), :3] = 0

base = np.array(Image.open(basep).convert('RGBA')).astype(int)
BH, BW = base.shape[:2]
pal = np.array(Image.open(palp).convert('RGBA')).reshape(-1, 4)
pal = np.unique(pal[pal[:, 3] > 0][:, :3], axis=0)

# 얼굴로 자리 맞추기(기본 캔버스 좌표 → GPT 반 크기 좌표: x + dx, y + dy)
fx0, fy0, fx1, fy1 = 190, 30, 290, 130
F = base[fy0:fy1, fx0:fx1]
best = None
for dy in range(-14, 13):
    for dx in range(0, 31):
        Gc = s[fy0 + dy:fy1 + dy, fx0 + dx:fx1 + dx]
        if Gc.shape != F.shape: continue
        m = (F[..., 3] > 0) & (Gc[..., 3] > 0)
        e = np.abs(F[..., :3] - Gc[..., :3]).sum(-1)[m].mean() + 200 * (1 - m.mean())
        if best is None or e < best[0]: best = (e, dx, dy)
e, DX, DY = best
print('align dx', DX, 'dy', DY, 'err %.1f' % e)
Gal = np.zeros_like(base)
ys0, ys1 = max(0, -DY), min(BH, s.shape[0] - DY)
xs0, xs1 = max(0, -DX), min(BW, s.shape[1] - DX)
Gal[ys0:ys1, xs0:xs1] = s[ys0 + DY:ys1 + DY, xs0 + DX:xs1 + DX]

# 바뀐 곳 가림판: 칸 차이를 넓게 흐려서(팔 소매처럼 코트와 색이 비슷한 곳도 바깥선 차이로 둘러싸이게) → 닫기 · 구멍 메우기 → 넉넉히 넓힘
ba, ga = base[..., 3] > 0, Gal[..., 3] > 0
diff = np.abs(base[..., :3] - Gal[..., :3]).sum(-1).astype(float)
diff[ba != ga] = 400
diff[~ba & ~ga] = 0
ds = ndimage.uniform_filter(diff, 9)
ch = ds > T
lab, n = ndimage.label(ch)
sz = ndimage.sum(ch, lab, range(1, n + 1))
ch = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v >= 300])
ch = ndimage.binary_closing(ch, np.ones((9, 9), bool), iterations=2)
ch = ndimage.binary_fill_holes(ch)
ch = ndimage.binary_dilation(ch, np.ones((3, 3), bool), iterations=5)
for (x0, y0, x1, y1) in add:
    ch[y0:y1 + 1, x0:x1 + 1] = True
for (x0, y0, x1, y1) in keep:
    ch[y0:y1 + 1, x0:x1 + 1] = False
ch[0:128, 170:310] = False  # 얼굴 · 머리는 언제나 기본 그대로

out = base.copy()
out[ch] = Gal[ch]
m = ch & (out[..., 3] > 0)
cc = out[m][:, :3]
idx = ((cc[:, None, :] - pal[None]) ** 2).sum(-1).argmin(1)
out[m, :3] = pal[idx]
out[ch & (out[..., 3] == 0)] = 0
# 남은 2칸 이하 떨어진 조각 지우기
opq = out[..., 3] > 0
lab, n = ndimage.label(opq, np.ones((3, 3), bool))
sz = ndimage.sum(opq, lab, range(1, n + 1))
for i, v in enumerate(sz):
    if v <= 6: out[lab == i + 1] = 0
Image.fromarray(out.astype('uint8')).save(outp)
Image.fromarray(Gal.astype('uint8')).save(outp.replace('.png', '_gal.png'))
Image.fromarray((ch * 255).astype('uint8')).save(outp.replace('.png', '_mask.png'))
print(outp, 'mask px', int(ch.sum()), 'colors', len(np.unique(out[out[..., 3] > 0][:, :3], axis=0)))
