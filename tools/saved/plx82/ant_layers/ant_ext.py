"""3층 개미굴 배경 A · B(../../plx73/bg_antnest · bg_antnest2 — 11-25 대표님 「A · B 모두 쓴다」 · 11-29 「그대로 진행하고 둘 다 사용」)의 바닥을 아래로 늘린다.
   ../forest_layers/extend82.py의 그리기(조각 + 이음)를 그대로 빌려 쓴다.  python ant_ext.py [A B]  →  ext_X.png"""
import os, sys, threading
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(H, '..', 'forest_layers', 'extend82.py')
src = open(F, encoding='utf-8').read().split('def run(v):')[0]; G = {'__file__': os.path.join(H, 'ant_ext.py')}; exec(compile(src, 'extend82', 'exec'), G)
V = {   # 받은 그림 · 끼울 줄 · 끼울 줄 수 · 부탁 글
 'A': ('../../plx73/bg_antnest/00.png', 184, 104, 'Pixel art side-view underground ant nest cave floor: wide flat packed brown earth tunnel floor with small pebbles and tiny pale fungus specks, continuing seamlessly in the same warm brown palette, shading and pixel texture. No new mushrooms clusters, no roots, no holes, no creatures.'),
 'B': ('../../plx73/bg_antnest2/00.png', 178, 84, 'Pixel art side-view underground ant nest cave floor: wide flat packed reddish-brown earth floor with small pebbles, continuing seamlessly in the same dark red-brown palette, shading and pixel texture. No new mushrooms, no roots, no holes, no creatures.'),
}
def run(v):
    path, ins, n, desc = V[v]; im = Image.open(os.path.join(H, path)).convert('RGBA'); W, Hh = im.size
    cv = Image.new('RGBA', (W, Hh + n)); cv.paste(im.crop((0, 0, W, ins)), (0, 0)); cv.paste(im.crop((0, ins, W, Hh)), (0, ins + n))
    g = np.array(im)[ins - 10:ins + 10, :, :3].reshape(-1, 3); cv.paste(tuple(int(c) for c in np.median(g, 0)) + (255,), (0, ins, W, ins + n))
    mc = G['Mcp'](); sy0 = ins - G['PAD'][0]; h = n + 2 * G['PAD'][0]
    chunks, m0 = [], 0
    while m0 < W:
        x0 = min(max(0, m0 - 36) if m0 else 0, W - 176); m1 = min(W, x0 + 176); chunks.append((x0, m0, m1)); m0 = m1
    for k, (x0, a, b) in enumerate(chunks): G['paint'](mc, cv, v, f'조각 {k}', desc, x0, 176, a, b, sy0, h, n, 7 + k)
    cv.save(os.path.join(H, f'raw_{v}.png'))
    for k, (_, a, _) in enumerate(chunks[1:]): G['paint'](mc, cv, v, f'이음 {k}', desc, min(max(0, a - 64), W - 128), 128, a - 24, a + 24, sy0, h, n, 31 + k)
    a = np.array(cv); a[:, 0] = a[:, 1]; a[:, -1] = a[:, -2]
    Image.fromarray(a).save(os.path.join(H, f'ext_{v}.png')); G['log'](f'{v} 끝 {cv.size} 조각 {len(chunks)}')
G['H'] = H
ths = [threading.Thread(target=run, args=(v,)) for v in (sys.argv[1:] or list(V))]; [t.start() for t in ths]; [t.join() for t in ths]
