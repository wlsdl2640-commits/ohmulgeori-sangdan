# 워프게이트 건설 2 · 3단계 — 확정 GG1 조각으로 짠다(승강기 stages.py와 같은 길). 출력 GS5/00.png(2단계) · GS6/00.png(3단계), 1단계는 GS1/cut.png → GS4/00.png
import os
from PIL import Image, ImageDraw
import numpy as np
from collections import deque
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
gg = Image.open('GG1/00.png').convert('RGBA'); A0 = np.array(gg); H, W = A0.shape[:2]
RGB = A0[:, :, :3].astype(int); AL = A0[:, :, 3] > 0
OUTL = (4, 2, 19, 255)
def colmask(cols):
    m = np.zeros((H, W), bool)
    for c in cols: m |= (RGB[:, :, 0] == c[0]) & (RGB[:, :, 1] == c[1]) & (RGB[:, :, 2] == c[2])
    return m
# ── 김(푸른 증기): 김에만 쓰는 색 + 거기 닿은 밝은 하늘색, 남은 부스러기는 작은 덩어리 지우기로
STEAM = colmask([(22, 84, 243), (10, 44, 194), (72, 132, 253), (77, 140, 253), (34, 100, 251), (57, 121, 252), (9, 34, 161)])
LT = colmask([(105, 209, 252)])
g = STEAM.copy()
for _ in range(3):
    g2 = g.copy(); g2[1:] |= g[:-1]; g2[:-1] |= g[1:]; g2[:, 1:] |= g[:, :-1]; g2[:, :-1] |= g[:, 1:]; g |= LT & g2
STEAM = g & AL
# ── 문 안(포털): 문 가운데에서 파랑 · 짙은 남색을 따라 퍼뜨림 — 다리 안쪽 · 문 윗선(타원) 안에서만
BLUE = (RGB[:, :, 2] > RGB[:, :, 0] + 15) | ((RGB.sum(axis=2) < 90) & (RGB[:, :, 2] >= RGB[:, :, 0]))
def in_door(x, y):
    if y >= 150: return 136 <= x <= 264 and y <= 266
    return ((x - 200) / 63) ** 2 + ((y - 150) / 44) ** 2 <= 1
PORTAL = np.zeros((H, W), bool); q = deque([(200, 200)]); PORTAL[200, 200] = True
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not PORTAL[ny, nx] and AL[ny, nx] and BLUE[ny, nx] and in_door(nx, ny):
            PORTAL[ny, nx] = True; q.append((ny, nx))
def keep_big(a, n=200):
    # 몸체와 떨어진 작은 조각(김 부스러기) 지우기
    al = a[:, :, 3] > 0; seen = np.zeros_like(al)
    for y in range(H):
        for x in range(W):
            if al[y, x] and not seen[y, x]:
                comp = []; qq = deque([(y, x)]); seen[y, x] = True
                while qq:
                    cy, cx = qq.popleft(); comp.append((cy, cx))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < H and 0 <= nx < W and al[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; qq.append((ny, nx))
                if len(comp) < n:
                    for cy, cx in comp: a[cy, cx, 3] = 0
    return a
def outline_cut(a, cut):
    # 잘라 낸 자리(cut)에 닿은 남은 칸을 테두리 색으로
    al = a[:, :, 3] > 0; m = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        sh = np.zeros_like(cut); 
        ys = slice(max(0, dy), H + min(0, dy)); yd = slice(max(0, -dy), H + min(0, -dy))
        xs = slice(max(0, dx), W + min(0, dx)); xd = slice(max(0, -dx), W + min(0, -dx))
        sh[yd, xd] = cut[ys, xs]; m |= al & sh
    a[m] = OUTL; return a
def base_gate(raw=False):
    # GGB/base.png = 김 · 문 안을 지우고(raw.png), 작은 김 두 군데에 가려 있던 자리를 픽셀랩 인페인트(GPL7 · GPR7, 구멍 밖은 그대로)로 메운 것
    if not raw and os.path.exists('GGB/base.png'): return np.array(Image.open('GGB/base.png').convert('RGBA'))
    a = A0.copy(); a[STEAM | PORTAL, 3] = 0; a = keep_big(a); return a
# ── 아치 윗부분(왕관 포함) — 가운데에서 본 각이 55° ~ 125°인 칸(문 윗선 바깥, 둘레 1.25배 안)
CX, CY, RH, RV = 200, 150, 116, 106
yy, xx = np.mgrid[0:H, 0:W]
nx_, ny_ = (xx - CX) / RH, (CY - yy) / RV
ang = np.degrees(np.arctan2(ny_, nx_)); rad = np.hypot(nx_, ny_)
TOP = (yy < CY) & (ang > 55) & (ang < 125) & (rad <= 1.35)
CROWN_BOX = (150, 8, 252, 92)
# ── 마나 통(아래 양쪽) 유리를 빈 유리로
EMPTY = {(23, 28, 95): (40, 40, 52), (33, 25, 112): (46, 44, 60), (13, 75, 139): (70, 74, 86), (23, 90, 190): (78, 84, 98), (25, 59, 156): (60, 62, 76),
         (15, 38, 132): (52, 52, 66), (14, 125, 199): (96, 104, 116), (105, 209, 252): (150, 160, 170), (39, 164, 234): (120, 128, 140),
         (11, 26, 79): (38, 38, 50), (6, 55, 113): (62, 66, 78)}
def empty_cans(a):
    for (x0, x1) in ((30, 117), (283, 380)):
        sub = a[222:312, x0:x1]
        for k, v in EMPTY.items():
            m = (sub[:, :, 0] == k[0]) & (sub[:, :, 1] == k[1]) & (sub[:, :, 2] == k[2]); sub[m, :3] = v
    return a
def piece(path, flip=False):
    im = Image.open(path).convert('RGBA'); im = im.crop(im.getbbox())
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
def rope(out, x, y0, y1):
    a = np.array(out)
    for y in range(max(0, y0), min(H, y1)):
        a[y, x] = (137, 95, 57, 255) if (y // 2) % 2 else (98, 62, 50, 255); a[y, x + 1] = (52, 29, 41, 255)
    out.paste(Image.fromarray(a))
def puff_blue(k):
    im = Image.open(f'KP/{k}.png').convert('RGBA'); a = np.array(im); rgb = a[:, :, :3].astype(int)
    keep = (rgb.min(axis=2) > 130) & (rgb[:, :, 2] >= rgb[:, :, 0] - 8); a[~keep, 3] = 0
    lum = rgb.mean(axis=2)
    for lo, col in ((0, (22, 84, 243)), (190, (72, 132, 253)), (222, (105, 209, 252))):
        m = keep & (lum >= lo); a[m, :3] = col
    im = Image.fromarray(a); return im.crop(im.getbbox())
def put_bottom(out, im, cx, bottom): out.alpha_composite(im, (int(cx - im.width / 2), bottom - im.height))
def rings(out, cx, cy, rs, col=(39, 164, 234, 255)):
    d = ImageDraw.Draw(out)
    for r in rs: d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=2)

def unlit(im):
    # 마나가 아직 안 흐름: 푸른 칸(파랑이 빨강보다 25 넘게 큼)을 같은 밝기의 차가운 회색으로 — 빈 유리관 · 빈 통 · 꺼진 유리
    a = np.array(im).astype(int); rgb = a[:, :, :3]
    m = (a[:, :, 3] > 0) & (rgb[:, :, 2] > rgb[:, :, 0] + 25)
    L = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    g = np.clip(30 + 0.55 * L, 0, 255)
    for i, d in enumerate((-2, 0, 8)): a[:, :, i] = np.where(m, np.clip(g + d, 0, 255), a[:, :, i])
    return Image.fromarray(a.astype('uint8'))
def stage2():
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    put_bottom(out, piece('KSa/00.png'), 200, 300)          # 아치 뒤 비계
    a = base_gate()
    # 올리는 머리 조각 = 아치 윗부분 가운데(68° ~ 112°) — 자른 옆면에 테두리
    KEY = TOP & (ang > 68) & (ang < 112) & (a[:, :, 3] > 0)
    k = a.copy(); k[~KEY, 3] = 0; k = outline_cut(k, (a[:, :, 3] > 0) & ~KEY)
    crown = Image.fromarray(k); crown = crown.crop(crown.getbbox())
    cut = TOP & (a[:, :, 3] > 0); a[cut, 3] = 0; a = outline_cut(a, cut); a = empty_cans(a)
    out.alpha_composite(Image.fromarray(a))
    cy = 112; rope(out, 199, 0, cy + 6); out.alpha_composite(crown, (200 - crown.width // 2, cy))   # 줄로 올리는 아치 머리(왕관)
    return unlit(out)
def stage3():
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    put_bottom(out, piece('KSb/00.png'), 318, 300)          # 오른쪽 뒤에 남은 비계
    out.alpha_composite(Image.fromarray(base_gate()))
    rings(out, 200, 196, (30, 14))                          # 처음 켜진 룬 고리
    put_bottom(out, puff_blue('08'), 44, 172); put_bottom(out, puff_blue('09'), 356, 168)
    return out
if __name__ == '__main__':
    os.makedirs('GS4', exist_ok=True); unlit(Image.open('GS1/cut.png').convert('RGBA')).save('GS4/00.png')   # 1단계도 마나 없음
    for key, f in (('GS5', stage2), ('GS6', stage3)):
        im = f(); os.makedirs(key, exist_ok=True); im.save(f'{key}/00.png'); print(key, im.getbbox())
