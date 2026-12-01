"""창 머리 제목 리본(12-01 — 대표님 「리본 라벨 안 바뀠네」): 픽셀랩 후보에서 왼끝 · 가운데 한 줄 · 오른끝을 오려
가운데만 늘리는 세 조각으로 만든다. python ribcut.py <후보 폴더> <출력 폴더> → r_<이름>_l/m/r.png + rib.json(CSS 값)"""
import sys, os, json
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
PICK = {'R1': 'A0', 'R2': 'A3', 'R3': 'B2', 'R4': 'C3'}
meta = {}
for name, k in PICK.items():
    im = Image.open(os.path.join(src, k + '.png')).convert('RGBA'); im = im.crop(im.getbbox()); W, H = im.size; px = im.load()
    col = lambda x: [px[x, y] for y in range(H)]
    c = W // 2; cc = col(c)
    L = c
    while L - 1 >= 0 and col(L - 1) == cc: L -= 1
    R = c
    while R + 1 < W and col(R + 1) == cc: R += 1
    im.crop((0, 0, L, H)).save(os.path.join(out, f'r_{name}_l.png'))
    im.crop((c, 0, c + 1, H)).save(os.path.join(out, f'r_{name}_m.png'))
    im.crop((R + 1, 0, W, H)).save(os.path.join(out, f'r_{name}_r.png'))
    # 글자 놓을 띠: 가운데 줄에서 붉은 칸(r이 g의 1.6배 넘고 밝기 있음)이 이어진 가장 긴 구간
    red = [p[3] > 0 and p[0] > 90 and p[0] > p[1] * 1.6 for p in cc]
    best, cur, st = (0, 0), 0, 0
    for y, r in enumerate(red + [False]):
        if r:
            if cur == 0: st = y
            cur += 1
        else:
            if cur > best[1] - best[0]: best = (st, st + cur)
            cur = 0
    # 띠 안 글자가 들어갈 만큼만 쓰도록 양 끝에서 꼬리 · 두루마리를 피할 여백: 띠가 시작되는 x(가운데 줄 붉은 칸이 처음 나오는 열)
    def red_at(x):
        return any(px[x, y][3] > 0 and px[x, y][0] > 90 and px[x, y][0] > px[x, y][1] * 1.6 for y in range(best[0], best[1]))
    pl = next(x for x in range(W) if all(red_at(xx) for xx in range(x, x + 3)))
    pr = W - 1 - next(x for x in range(W - 1, -1, -1) if all(red_at(xx) for xx in range(x - 2, x + 1)))
    meta[name] = dict(src=k, W=W, H=H, L=L, R=W - R - 1, band=best, pad=(pl, pr))
json.dump(meta, open(os.path.join(out, 'rib.json'), 'w'), indent=1); print(json.dumps(meta))
