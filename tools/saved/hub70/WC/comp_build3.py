# 화물 구역(native.png와 같은 겹 · 좌표)에 건설 단계 그림을 끼운 미리보기 — comp_native.py 그대로, 게이트 · 승강기만 단계 그림으로
# 단계 그림은 완공 그림(GG1 · EK)과 같은 캔버스라, 완공 그림 bbox 자리에서 캔버스 원점을 거꾸로 셈해 붙인다.
import sys
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'WC/build3_%d.png'
def piece(k):
    im = Image.open(k).convert('RGBA'); return im.crop(im.getbbox()), im.getbbox()
def scene(gate_img, el_img):
    bg = Image.open('BG1/00.png').convert('RGBA'); bg = bg.resize((bg.width * 2, bg.height * 2), Image.NEAREST)
    GY = 450
    gate, gbb = piece('GG1/00.png'); wh, _ = piece('WH3/00.png'); el, ebb = piece('EK/00.png'); wl, _ = piece('WN2/00.png')
    x = 10
    gx, gy = x, GY - gate.height + 8
    g = Image.open(gate_img).convert('RGBA'); bg.alpha_composite(g, (gx - gbb[0], gy - gbb[1])); x += gate.width + 10
    bg.alpha_composite(wh, (x, GY - wh.height + 4)); x += wh.width + 6
    ex, ey = x, GY - el.height + 10
    e = Image.open(el_img).convert('RGBA'); bg.alpha_composite(e, (ex - ebb[0], ey - ebb[1])); x += el.width
    WX = bg.width - wl.width + 120
    bg.alpha_composite(wl, (WX, GY - wl.height + 10))
    return bg
if __name__ == '__main__':
    for n, (g, e) in enumerate((('GS1/cut.png', 'ES4/00.png'), ('GS2/00.png', 'ES5/00.png'), ('GS3/00.png', 'ES6/00.png'), ('GG1/00.png', 'EK/00.png')), 1):
        scene(g, e).save(OUT % n); print(OUT % n)
