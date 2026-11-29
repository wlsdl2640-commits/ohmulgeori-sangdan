# 궁수 효과 시안 넷(① 차분 _a · ② 보통 · ③ 화려 _c · ④ 최대 _d)을 늪지 장면(궁수 동작의 쏘는 장 · 몬스터)에 멈춘 그림으로.  python mk_var_arc.py <출력 앞이름>
import os, sys, io, base64
from PIL import Image
S = '../../../../plx73/bg_swamp/00.png'; M = '../../../../plx74/pick/swampbrute_00.png'
bg = Image.open(S).convert('RGBA'); mon = Image.open(M).convert('RGBA')
GY = 206; FX = 92; MX = 360 - mon.width // 2 - 6
#  효과: (이름, 동작 줄, 장, 놓는 법, x, y)   놓는 법 c 가운데 · b 바닥
A = {
 'shoot':  ('기본 사격', 'shoot', 9, 'c', 190, GY - 62),
 'aimed':  ('조준 사격', 'power', 12, 'c', 200, GY - 62),
 'double': ('연사', 'quick', 7, 'c', 200, GY - 62),
 'poison': ('독화살', 'mana', 14, 'c', 200, GY - 62),
 'rain':   ('화살비', 'sky', 10, 'b', MX, GY + 4),
 'pierce': ('관통 사격', 'power', 12, 'c', 215, GY - 62),
 'triple': ('삼연사', 'triple', 12, 'c', 205, GY - 62),
 'storm':  ('폭풍 화살', 'sky', 10, 'b', MX - 10, GY + 4),
 'flash':  ('섬광 화살 (맞은 자리)', 'mana', 14, 'c', MX - 8, GY - 50),
 'hit':    ('화살 맞음 (모든 화살 공통)', 'shoot', 9, 'c', MX - 18, GY - 50),
}
def frame(row, f):
    sh = Image.open('../' + row + '.png').convert('RGBA'); c = 200 if row == 'power' else 156; n = sh.width // c; f = min(f, n - 1)
    return sh.crop((f * c, 0, f * c + c, sh.height)), c
def scene(k, eff):
    nm, row, f, mode, ax, ay = A[k]
    t = bg.crop((0, 0, 360, 224)).copy(); t.alpha_composite(mon, (360 - mon.width - 6, GY - mon.height + 4))
    r, c = frame(row, f); t.alpha_composite(r, (FX - c // 2, GY - 133))
    if eff is not None:
        b = eff.getbbox() or (0, 0, 1, 1)
        ox, oy = (ax - (b[0] + b[2]) // 2, ay - (b[1] + b[3]) // 2) if mode == 'c' else (ax - (b[0] + b[2]) // 2, ay - b[3])
        t.alpha_composite(eff, (ox, oy))
    return t.convert('RGB')
def b64(im):
    b = io.BytesIO(); im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
T = [('_a', '① 차분'), ('', '② 보통'), ('_c', '③ 화려'), ('_d', '④ 최대')]
if __name__ == '__main__':
    os.makedirs('prev', exist_ok=True)
    for k in A:
        ims = [scene(k, Image.open(f'{k}{s}/00.png').convert('RGBA')) for s, _ in T if os.path.exists(f'{k}{s}/00.png')]
        if not ims: continue
        o = Image.new('RGB', (360 * len(ims), 224))
        for i, im in enumerate(ims): o.paste(im, (360 * i, 0))
        o.save(f'prev/{k}.png'); print(k, len(ims))
