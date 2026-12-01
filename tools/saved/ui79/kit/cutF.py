"""마법공학 증기기관 키트 F1(쇠 파이프 · 마나 관) · F2(놋쇠 보일러 · 마나 탱크) 부품 판(partsF1/F2.png, 픽셀랩 create_ui_asset — 12-01)을
cut.py와 같은 자리로 오린다 → kitF1/ · kitF2/ — python cutF.py"""
import os, json
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P = {'frame': (8, 8, 300, 300), 'title': (326, 8, 178, 52), 'btn1': (326, 76, 178, 46), 'btn2': (326, 136, 178, 46), 'btn3': (326, 196, 178, 46),
     'tab1': (326, 258, 84, 40), 'tab2': (420, 258, 84, 40), 'slot1': (8, 326, 84, 84), 'slot2': (104, 326, 84, 84), 'round': (206, 328, 80, 80),
     'row': (300, 326, 204, 60), 'popup': (8, 424, 496, 80)}
k = 341 / 512; meta = {}
for K in ('F1', 'F2'):
    im = Image.open(f'parts{K}.png').convert('RGBA'); os.makedirs(f'kit{K}', exist_ok=True); meta[K] = {}
    for n, (x, y, w, h) in P.items():
        box = (max(0, int(x * k) - 4), max(0, int(y * k) - 4), min(im.width, int((x + w) * k) + 5), min(im.height, int((y + h) * k) + 5))
        c = im.crop(box); b = c.getbbox(); c = c.crop(b); c.save(f'kit{K}/{n}.png'); meta[K][n] = c.size
json.dump(meta, open('kitF_sizes.json', 'w'), indent=1); print(json.dumps(meta))
