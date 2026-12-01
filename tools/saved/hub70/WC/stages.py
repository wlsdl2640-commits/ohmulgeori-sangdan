# 화물 엘리베이터 건설 3단계 — 확정 EK(ring.py)와 같은 조각 · 같은 자리로 짜고, 단계마다 덜 붙인다.
# 비계 · 기중기 · 자재 · 작은 김은 jobs_in23(KS · KT · KC · KM · KP). 출력: ES4/00.png(1단계) · ES5/00.png(2단계) · ES6/00.png(3단계)
import sys, os
from PIL import Image
import numpy as np, math
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
er = Image.open('ER3/00.png').convert('RGBA')
cage0 = Image.open('CS3/00.png').convert('RGBA'); cage0 = cage0.crop(cage0.getbbox())
W, H = 520, 600; C = W // 2; R = 158; FLOOR = 500
def dark(im, f):
    a = np.array(im).astype(float); a[:, :, :3] *= f; return Image.fromarray(a.clip(0, 255).astype('uint8'))
def piece(path, i=0, flip=False):
    im = Image.open(path).convert('RGBA'); im = im.crop(im.getbbox())
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
tile = er.crop((78, 30, 111, 130))
xs = lambda th: C + R * math.sin(math.radians(th))
pil = er.crop((148, 24, 302, 470))
wagon = er.crop((186, 440, 262, 492))
base = er.crop((0, 492, 448, 530))
crates = er.crop((55, 160, 122, 207)); crates2 = er.crop((330, 228, 400, 268))
OUTL = (11, 3, 18, 255)

def lattice(out, x, f=1.0, top=0, y1=FLOOR):
    # 마디(가로대)는 y ≡ 24 · 49 · 74 (mod 100) — 위를 자를 때 그 줄에 맞춘다
    t = dark(tile, f) if f < 1 else tile
    for y in range(0, y1, t.height):
        a, b = max(0, top - y), min(t.height, y1 - y)
        if a < b: out.alpha_composite(t.crop((0, a, t.width, b)), (int(x - t.width / 2), y + a))
def cagep(out, x, ytop, f=1.0, stuff=None):
    c = cage0.copy()
    if stuff is not None: c.alpha_composite(stuff, ((c.width - stuff.width) // 2, c.height - stuff.height - 12))
    if f < 1: c = dark(c, f)
    out.alpha_composite(c, (int(x - c.width / 2), ytop))
def eng(box, clear, body_y, cloud=True, cut_top=None):
    im = er.crop(box); a = np.array(im)
    br = a[:, :, :3].min(axis=2) > 165
    for yy in range(a.shape[0]):
        if yy + box[1] < body_y:
            for x0, x1 in clear: a[yy, x0:x1][~br[yy, x0:x1], 3] = 0
    if not cloud:
        for c in ((242, 250, 253), (203, 213, 222), (172, 175, 191)):
            a[(a[:, :, 0] == c[0]) & (a[:, :, 1] == c[1]) & (a[:, :, 2] == c[2]), 3] = 0
        if cut_top: a[:cut_top - box[1], :, 3] = 0
    return Image.fromarray(a)
def outline_top(im, region):
    # 잘린 윗면 · 옆면에 테두리(투명 칸에 닿은 불투명 칸)
    a = np.array(im); x0, y0, x1, y1 = region
    al = a[:, :, 3] > 0; m = np.zeros_like(al)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if al[y, x] and ((y > 0 and not al[y - 1, x]) or (x > x0 and not al[y, x - 1]) or (x < x1 - 1 and not al[y, x + 1])): m[y, x] = True
    a[m] = OUTL; return Image.fromarray(a)
def pillar_stub(out, top_y, src0, steps):
    # src0 = 기둥 조각에서 가져올 첫 줄, 받침(492)까지 · 윗면은 칸마다 높이가 다르게(덜 붙인 판)
    h = 492 - top_y; st = pil.crop((0, src0, pil.width, src0 + h)); a = np.array(st)
    for i, d in enumerate(steps):
        x0 = i * pil.width // len(steps); x1 = (i + 1) * pil.width // len(steps)
        a[:d, x0:x1, 3] = 0
    st = Image.fromarray(a); st = outline_top(st, (0, 0, st.width, st.height))
    out.alpha_composite(st, (C - pil.width // 2, top_y))
def pillar_full(out, cut=None, band=None):
    if cut is None: out.alpha_composite(pil, (C - pil.width // 2, 0)); return
    out.alpha_composite(pil.crop((0, 0, pil.width, cut)), (C - pil.width // 2, 0))
    a, b = band; y = cut
    while y < 492:
        h = min(b - a, 492 - y); out.alpha_composite(pil.crop((0, a, pil.width, a + h)), (C - pil.width // 2, y)); y += h
def rope(out, x, y0, y1):
    a = np.array(out)
    for y in range(max(0, y0), min(H, y1)):
        a[y, x] = (137, 95, 57, 255) if (y // 2) % 2 else (98, 62, 50, 255)
        a[y, x + 1] = (52, 29, 41, 255)
    out.paste(Image.fromarray(a))
def puff(k):
    im = Image.open(f'KP/{k}.png').convert('RGBA'); a = np.array(im)
    rgb = a[:, :, :3].astype(int); keep = (rgb.min(axis=2) > 130) & (rgb[:, :, 2] >= rgb[:, :, 0] - 8)
    a[~keep, 3] = 0; im = Image.fromarray(a); return im.crop(im.getbbox())
def put_bottom(out, im, cx, bottom):
    out.alpha_composite(im, (int(cx - im.width / 2), bottom - im.height))

def deck_for(kind):
    # EK 받침 윗줄(0~12)에는 ER3 엔진 · 화로 · 칸 문살 · 마차 바퀴 끝이 남아 있다(EK에선 엔진 · 칸이 덮음)
    d = base.copy()
    if kind == 'bare':  # 1 · 2단계: 윗줄을 깨끗한 바닥 널로(받침 아래쪽 맨바닥 조각을 깔아 씀)
        patch = d.crop((176, 15, 246, 24)); a = np.array(d); p = np.array(patch)
        for y in range(0, 13):
            for x in range(d.width):
                if a[y, x, 3]: a[y, x] = p[(y + 3) % p.shape[0], (x * 1 + (y // p.shape[0]) * 17) % p.shape[1]]
        d = Image.fromarray(a)
        d = outline_top(d, (0, 0, d.width, 1))
    elif kind == 'nowagon':  # 3단계: 가운데 칸 아래쪽은 CS3 칸 바닥이 보이게(마차 바퀴 없음)
        a = np.array(d); a[0:13, 154:294, 3] = 0; d = Image.fromarray(a)
    return d
def unlit(im):
    # 마나가 아직 안 흐름: 푸른 칸(파랑이 빨강보다 25 넘게 큼)을 같은 밝기의 차가운 회색으로 — 빈 유리관 · 빈 통 · 꺼진 유리
    a = np.array(im).astype(int); rgb = a[:, :, :3]
    m = (a[:, :, 3] > 0) & (rgb[:, :, 2] > rgb[:, :, 0] + 25)
    L = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    g = np.clip(30 + 0.55 * L, 0, 255)
    for i, d in enumerate((-2, 0, 8)): a[:, :, i] = np.where(m, np.clip(g + d, 0, 255), a[:, :, i])
    return Image.fromarray(a.astype('uint8'))
def stage(n):
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    S = SPEC[n]
    for f in S.get('behind', []): f(out)
    # 뒤 승강로(±135) · 옆 승강로(±90)
    for th, f in ((135, .55), (-135, .55), (90, .75), (-90, .75)):
        top = S['top'].get(th, 0)
        if top is not None: lattice(out, xs(th), f, top)
        cg = S.get('cage', {}).get(th)
        if cg is not None: cagep(out, xs(th), cg, f)
    for f in S.get('mid', []): f(out)
    S['pillar'](out)
    for th in (45, -45):
        top = S['top'].get(th, 0)
        if top is not None: lattice(out, xs(th), 1.0, top)
        cg = S.get('cage', {}).get(th)
        if cg is not None: cagep(out, xs(th), cg, 1.0)
    top = S['top'].get(0, 0)
    if top is not None: lattice(out, C, 1.0, top)
    if S.get('center'): cagep(out, C, FLOOR - cage0.height + 4, 1.0, None)
    for f in S.get('front_back', []): f(out)
    out.alpha_composite(deck_for(S.get('deck')), (C - 224, FLOOR - 8))
    for f in S.get('front', []): f(out)
    if S.get('unlit'): out = unlit(out)
    return out

# ── 단계 정의 ─────────────────────────────────────────────
KSa = piece('KSa/00.png'); KSb = piece('KSb/00.png'); KTa = piece('KTa/00.png'); KTb = piece('KTb/00.png')
KCa = piece('KCa/00.png'); KCb = piece('KCb/00.png')
M1 = piece('KM1/01.png'); M1b = piece('KM1/03.png'); M2 = piece('KM2/01.png'); M2b = piece('KM2/03.png', flip=True)
M3 = piece('KM3/00.png'); M3b = piece('KM3/02.png', flip=True)
seg = tile.crop((0, 24, tile.width, 76))  # 매달아 올리는 철골 한 마디
engL = lambda cloud=True: eng((0, 320, 140, 500), [(20, 62)], 455, cloud, 432)
engR = lambda cloud=True: eng((318, 320, 448, 500), [(66, 108)], 455, cloud, None)
def hook_tip(crane):
    # 기중기 갈고리 끝(왼쪽 20칸 안에서 가장 아래 불투명 칸)
    a = np.array(crane)[:, :20, 3] > 0; ys, xs_ = np.nonzero(a); i = ys.argmax(); return int(xs_[i]), int(ys[i])
def hang(out, x, y_from, im, gap=4):
    rope(out, x - 1, y_from, y_from + gap); out.alpha_composite(im, (x - im.width // 2, y_from + gap))
def s1_front(out):
    put_bottom(out, M1, 78, 510); put_bottom(out, M2, 190, 512)
    CX = 374; L, T = CX - KCa.width // 2, 510 - KCa.height; put_bottom(out, KCa, CX, 510)
    hx, hy = hook_tip(KCa); hang(out, L + hx + 2, T + hy - 2, seg)
def s2_mid(out):
    put_bottom(out, KTb, 418, 500)
    x = int(xs(-90)); sg = dark(seg, .75); rope(out, x - 1, 0, 174 - sg.height - 6); out.alpha_composite(sg, (x - sg.width // 2, 174 - sg.height - 6))
def s3_front_back(out):
    rope(out, int(xs(45)) - 1, 0, 200)
def s3_front(out):
    out.alpha_composite(engL(False), (C - 224 - 30, FLOOR - 180 + 8)); out.alpha_composite(engR(False), (C + 224 - 130 + 30, FLOOR - 180 + 8))
    put_bottom(out, puff('02'), 80, 444); put_bottom(out, puff('08'), 22, 462); put_bottom(out, puff('06'), 470, 446); put_bottom(out, puff('09'), 502, 461)
    put_bottom(out, crates, 160, 512); put_bottom(out, crates2, 352, 512)
SPEC = {
  1: dict(top={135: None, -135: None, 90: 374, -90: 424, 45: 424, -45: 374, 0: None},
          pillar=lambda o: pillar_stub(o, 340, 200, [10, 0, 18, 6, 26, 12, 0, 20, 8]), deck='bare', unlit=True,
          mid=[lambda o: put_bottom(o, KSa, C, 500)],
          front=[s1_front]),
  2: dict(top={135: 0, -135: 0, 90: 249, -90: 174, 45: 0, -45: 0, 0: 0},
          pillar=lambda o: pillar_full(o, 311, (281, 311)), deck='bare', unlit=True,
          mid=[s2_mid],
          front=[lambda o: (put_bottom(o, M3, 78, 510), put_bottom(o, M3b, 450, 510), put_bottom(o, M1b, 300, 514))]),
  3: dict(top={}, cage={-135: 190, 90: 250, -45: 300, 45: 200}, center=True, deck='nowagon',
          pillar=lambda o: pillar_full(o),
          mid=[lambda o: put_bottom(o, KTa, int(xs(-90)), 500)],
          front_back=[s3_front_back],
          front=[s3_front]),
}
if __name__ == '__main__':
    for n, key in ((1, 'ES4'), (2, 'ES5'), (3, 'ES6')):
        im = stage(n); os.makedirs(key, exist_ok=True); im.save(f'{key}/00.png'); print(key, im.getbbox())
