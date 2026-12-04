# 40장 움직임 마무리: ① 몸에서 떨어진 작은 점(4칸 이하) · 몸에서 2칸 넘게 떨어진 조각(가끔 생기는 세로 줄) 지우기 ② 움직임이 끝나는 장(바뀐 칸 누적 98%) 찾기
# ③ 미리보기 GIF(움직이는 장마다 MS ms, 끝 장 1.5초 멈춤 / 대기는 모든 장 IDLE_MS ms 되풀이) ④ 저장소 띠(strip) 저장
# 쓰기: python finish40.py <키> <폴더> [idle] [seq=a-b,c-d] [keep]  (keep = 흙먼지 같은 작은 알갱이는 남기고 가늘고 긴 세로 줄만 지움)
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage
k, src = sys.argv[1], sys.argv[2]
idle = len(sys.argv) > 3 and sys.argv[3] == 'idle'
KEEP = 'keep' in sys.argv[3:]
SEQ = None  # 'seq=0-15,24-40' — 가운데 멈춘 장을 줄일 때
for x in sys.argv[3:]:
    if x.startswith('seq='):
        SEQ = [i for part in x[4:].split(',') for i in range(int(part.split('-')[0]), int(part.split('-')[-1]) + 1)]
MS, IDLE_MS = 80, 100
P = os.environ.get('OUT_GIF', '.') + '/'
D = os.environ.get('OUT_STRIP', '.') + '/'
fr = []
removed = 0
N = len([f for f in os.listdir(src) if f.endswith('.png')])
for i in range(N):
    a = np.array(Image.open(f'{src}/{i:02d}.png').convert('RGBA'))
    op = a[..., 3] > 0
    lab, n = ndimage.label(op, np.ones((3, 3), bool))
    if n > 1:
        sz = ndimage.sum(op, lab, range(1, n + 1))
        big = lab == (int(np.argmax(sz)) + 1)
        near = ndimage.binary_dilation(big, np.ones((5, 5), bool))  # 몸에서 2칸 안
        for j, v in enumerate(sz):
            m = lab == j + 1
            if m is big or (m & big).any():
                continue
            if KEEP:
                ys, xs = np.nonzero(m)
                if ys.max() - ys.min() + 1 >= 8 and xs.max() - xs.min() + 1 <= 2:   # 가늘고 긴 세로 줄만
                    a[m] = 0; removed += int(v)
                continue
            if v <= 4 or not (m & near).any():   # 아주 작은 점이거나 몸에서 떨어진 조각(세로 줄 같은 것)
                a[m] = 0; removed += int(v)
    fr.append(a)
os.makedirs(f'fin_{k}', exist_ok=True)
for i, a in enumerate(fr):
    Image.fromarray(a).save(f'fin_{k}/{i:02d}.png')
d = [int((np.abs(fr[i].astype(int) - fr[i - 1].astype(int)).sum(-1) > 60).sum()) for i in range(1, 41)]
tot = sum(d) or 1; acc = 0; E = 40
for i, v in enumerate(d, 1):
    acc += v
    if acc >= tot * 0.98: E = i; break
stage = (46, 40, 36, 255)
def rgb(a):
    im = Image.fromarray(a); bg = Image.new('RGBA', im.size, stage); bg.alpha_composite(im)
    return bg.resize((im.width * 2, im.height * 2), Image.NEAREST).convert('RGB')
if idle:
    seq = list(range(41)); dur = [IDLE_MS] * 41
else:
    seq = SEQ or (list(range(E + 1)) + ([40] if E < 40 else [])); dur = [MS] * len(seq); dur[-1] = 1500
ims = [rgb(fr[i]) for i in seq]
ims[0].save(P + f'a{k}.gif', save_all=True, append_images=ims[1:], duration=dur, loop=0, optimize=False, disposal=1)
w, h = fr[0].shape[1], fr[0].shape[0]
S = Image.new('RGBA', (w * 41, h), (0, 0, 0, 0))
for i, a in enumerate(fr): S.alpha_composite(Image.fromarray(a), (i * w, 0))
S.save(D + f'strip_{k}.png', optimize=True)
info = {'key': k, 'end': E, 'ms': IDLE_MS if idle else MS, 'idle': idle, 'removed_px': removed, 'motion_s': round((E + 1) * MS / 1000, 2), 'seq': (f'{SEQ[0]}..{SEQ[-1]} ({len(SEQ)}장)' if SEQ else None)}
print(json.dumps(info, ensure_ascii=False))
