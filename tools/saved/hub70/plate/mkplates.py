# 게임 UI 그림 그대로 이름표 조각 PNG: python mkplates.py <fr.json> <출력 폴더>
# rbl/rbm/rbr = 창 제목 리본(hero.js) · mbrib = 메뉴판 리본 60×10(ui.js mbArt) · parch = 양피지 틀 · wood = 나무 단추 틀 · mbtile = 메뉴판 명패 12×12
import json, sys, os
from PIL import Image
J = json.load(open(sys.argv[1], encoding='utf-8')); O = sys.argv[2]
hx = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (255,)
def rows_png(rows, pal, name):
    w, h = len(rows[0]), len(rows); im = Image.new('RGBA', (w, h))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != '.': im.putpixel((x, y), hx(pal[c]))
    im.save(os.path.join(O, name + '.png')); return im
P = J['pal']
for k in ['rbl', 'rbm', 'parch', 'wood']: rows_png(J['img'][k], P, 'g_' + k)
rows_png([r[::-1] for r in J['img']['rbl']], P, 'g_rbr')
# ui.js mbArt 리본 · 명패 (코드 그대로 옮김)
K = '#140e0a'; RB = {'l': '#ee6452', 'm': '#c4342c', 'd': '#7e1c18'}
IR = {'m': '#5c5c66', 'h': '#d2d2dc'}; PQ = {'l': '#f0d098', 'm': '#dab074', 'd': '#aa7e4a', 'g': '#c49860'}
def canvas(w, h):
    im = Image.new('RGBA', (w, h))
    def F(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): im.putpixel((x, y), hx(c))
    return im, F, lambda x, y, c: im.putpixel((x, y), hx(c))
im, F, Pp = canvas(60, 10)
for x0, x1 in [(0, 6), (53, 59)]: F(x0, 2, x1, 9, K); F(x0 + 1, 3, x1 - 1, 8, RB['d'])
Pp(1, 5, K); Pp(58, 5, K)
F(4, 0, 55, 8, K); F(5, 1, 54, 7, RB['m']); F(5, 1, 54, 1, RB['l']); F(5, 7, 54, 7, RB['d'])
im.save(os.path.join(O, 'g_mbrib.png'))
im, F, Pp = canvas(12, 12)
F(0, 0, 11, 11, K); F(1, 1, 10, 10, PQ['m']); F(1, 1, 10, 1, PQ['l']); F(1, 1, 1, 10, PQ['l']); F(1, 10, 10, 10, PQ['d']); F(10, 1, 10, 10, PQ['d'])
for x0 in (1, 9): F(x0, 1, x0 + 1, 2, IR['m']); Pp(x0, 1, IR['h'])
Pp(5, 2, PQ['g']); Pp(6, 2, PQ['g']); Pp(5, 9, PQ['g'])
im.save(os.path.join(O, 'g_mbtile.png'))
print('ok', sorted(f for f in os.listdir(O) if f.startswith('g_')))
