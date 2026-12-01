# 8번 지팡이 고치기: 손 아래에서 왼쪽으로 꺾여 내려간 자루를 지우고,
# 손 위의 곧은 자루(그대로 쓴 GPT 픽셀)를 이어 붙여 바닥까지 곧게 세운다. 끝 촉도 그 아래로 옮김.
# 인물 · 옷 · 손 · 지팡이 머리는 한 점도 안 바꾼다.  쓰기: python fix_staff8.py → cut/gpt_8_fix.png
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
a = np.array(Image.open(os.path.join(HERE, 'cut', 'gpt_8.png')).convert('RGBA')).astype(int)
H, W = a.shape[:2]
R, G, B, A = (a[..., i] for i in range(4))
L = 0.299 * R + 0.587 * G + 0.114 * B
gold = (A > 0) & (R > 170) & (G > 120) & (B < 110) & (R - B > 90)
wood = (A > 0) & (R > 140) & (R - B > 40) & (G > 90) & ~gold

TPL = a[418:507, 640:683].copy()          # 손 위 곧은 자루(외곽선 포함, 가운데 x 661)
SHIFT = -3                                 # 손 아래 금고리(x 642 ~ 674)에 맞춤 → 가운데 x 658
Y0, YB = 659, 1250                         # 금고리 바로 아래부터 · 이 줄부터 아래는 지팡이뿐
FER = a[1436:H, 595:651].copy()            # 끝 촉(금 띠 두 개 + 뾰족한 끝)
FDX = 36                                   # 촉 가운데 622.5 → 658.5

out = a.copy()
# 1) 옛 자루 지우기 — 나무 · 금 · 번짐 칸은 지우고, 외곽선(거의 검정)은 자루와 옷 가운데 더 가까운 쪽으로 가른다
from scipy import ndimage
zone = np.zeros((H, W), bool); zone[Y0:YB, 595:701] = True
brown = (A > 0) & (R > B + 5) & (L >= 45) & (L < 150)              # 외곽선과 나무 사이 갈색 칸
fringe = (A > 0) & (G < 25) & (R > 40) & (B > 40)                 # 마젠타 번짐
ink = (A > 0) & (L < 55) & (B - R < 25)                           # 거의 검정 외곽선
robe = (A > 0) & (B - R >= 25) & (L >= 25)                        # 옷(파랑 · 짙은 남색)
core = zone & (wood | gold | brown)
d_core = ndimage.distance_transform_edt(~core)
d_robe = ndimage.distance_transform_edt(~robe)
kill = core | (zone & (ink | fringe) & (d_core <= 10) & (d_core < d_robe))
out = a.copy()
out[kill, 3] = 0
out[YB:H, 590:701, 3] = 0                                         # 이 줄부터 아래는 지팡이뿐
# 양옆이 비어 있는 가는 검정 줄기(폭 5칸 이하 — 옛 자루 외곽선이 옷 끝에 매달려 남은 것)
for y in range(Y0, YB):
    x = 595
    while x < 701:
        if out[y, x, 3] > 0:
            s0 = x
            while x < 701 and out[y, x, 3] > 0: x += 1
            if x - s0 <= 5 and out[y, s0 - 1, 3] == 0 and out[y, x, 3] == 0 and (ink[y, s0:x] | fringe[y, s0:x]).all():
                out[y, s0:x, 3] = 0
        else:
            x += 1
# 남은 부스러기: 구역 안의 작은 섬(옷과 안 이어진 40칸 이하)
op = out[..., 3] > 0
lab, n = ndimage.label(op, structure=np.ones((3, 3), int))
sizes = ndimage.sum(op, lab, range(1, n + 1))
for i, sz in enumerate(sizes, 1):
    if sz <= 40:
        m = lab == i
        if (m & zone).any():
            out[m, 3] = 0
out[out[..., 3] == 0, :3] = 0

# 2) 곧은 자루 이어 붙이기(한 칸 걸러 위아래 뒤집어 이음매를 숨김)
th = TPL.shape[0]
y, k = Y0, 0
while y < 1446:
    t = TPL if k % 2 == 0 else TPL[::-1]
    n = min(th, 1446 - y)
    seg = t[:n]
    m = seg[..., 3] > 0
    reg = out[y:y + n, 640 + SHIFT:683 + SHIFT]
    reg[m] = seg[m]
    y += n; k += 1

# 3) 끝 촉 옮겨 붙이기
fm = FER[..., 3] > 0
reg = out[1436:H, 595 + FDX:651 + FDX]
reg[fm] = FER[fm]

Image.fromarray(out.astype('uint8')).save(os.path.join(HERE, 'cut', 'gpt_8_fix.png'))
print('ok', W, H)
