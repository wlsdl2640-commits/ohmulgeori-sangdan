# 칼집 고친 2번 비교: 원본 2번 · 새 시안 1~N (반 크기) + 칼집 확대 + 얼굴 확대
# 쓰기: python cmp.py  (warrior_sw/half/gpt_N.png 와 ../warrior/half/gpt_2.png, gpt_1.png 를 읽음)
import glob, os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
BG = (46, 40, 36, 255)
orig = Image.open(os.path.join(HERE, '..', 'warrior', 'half', 'gpt_2.png')).convert('RGBA')
drawn = Image.open(os.path.join(HERE, '..', 'warrior', 'half', 'gpt_1.png')).convert('RGBA')
new = [(os.path.basename(p)[4:-4], Image.open(p).convert('RGBA')) for p in sorted(glob.glob(os.path.join(HERE, 'half', 'gpt_*.png')))]
items = [('2', orig)] + [('2-' + chr(64 + int(k)), im) for k, im in new]


def strip(tiles, out, gap=12):
    H = max(t.height for _, t in tiles) + 24
    W = sum(t.width for _, t in tiles) + gap * (len(tiles) - 1)
    s = Image.new('RGBA', (W, H), BG); d = ImageDraw.Draw(s); x = 0
    for name, t in tiles:
        s.alpha_composite(t, (x, 24 + H - 24 - t.height)); d.text((x + 4, 4), name, fill=(255, 255, 255, 255)); x += t.width + gap
    s.save(os.path.join(HERE, out)); print(out, s.size)


def on_bg(im):
    b = Image.new('RGBA', im.size, BG); b.alpha_composite(im); return b


strip(items, 'cmp_full.png')
# 칼집 자리(그림 왼쪽 아래) 2배 확대 — 뽑아 든 검(1번)도 같이
z = lambda im, box: on_bg(im.crop(box)).resize(((box[2] - box[0]) * 2, (box[3] - box[1]) * 2), Image.NEAREST)
strip([(n, z(im, (0, 280, 190, 640))) for n, im in items] + [('1 drawn', z(drawn, (0, 400, 190, 760)))], 'cmp_sword.png')
strip([(n, z(im, (60, 0, 300, 200))) for n, im in items], 'cmp_face.png')
