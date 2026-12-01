# GS1 돌 받침 걷어 내기(고침): 가운데 길은 양쪽 쇠 난간의 바깥 테두리까지 남긴다
import sys
from PIL import Image, ImageDraw
from collections import deque
SRC, OUT = sys.argv[1], sys.argv[2]
im = Image.open(SRC).convert('RGBA'); W, H = im.size; px = im.load()
CUT = 284
lum = lambda c: 0.299*c[0] + 0.587*c[1] + 0.114*c[2]
dark = lambda x, y: px[x, y][3] and lum(px[x, y]) < 25
# 난간 바깥 테두리를 줄마다 찾는다(어림 줄 ±4칸 안의 진한 칸 덩어리)
def edge(y, est, side):
    xs = [x for x in range(int(est) - 4, int(est) + 5) if dark(x, y)]
    if not xs: return None
    if side == 'L':  # 어림에 가장 가까운 덩어리의 왼쪽 끝
        x = min(xs, key=lambda v: abs(v - est))
        while x - 1 >= 0 and dark(x - 1, y): x -= 1
        return x
    x = min(xs, key=lambda v: abs(v - est))
    while x + 1 < W and dark(x + 1, y): x += 1
    return x
L = {}; R = {}
for y in range(236, CUT):
    L[y] = edge(y, 151 - 0.886 * (y - 240), 'L'); R[y] = edge(y, 251 + 0.86 * (y - 240), 'R')
def fill(d):  # 못 찾은 줄은 위아래로 이어 채움
    ys = sorted(d); known = [y for y in ys if d[y] is not None]
    for y in ys:
        if d[y] is None:
            a = max([k for k in known if k < y], default=None); b = min([k for k in known if k > y], default=None)
            if a is None: d[y] = d[b]
            elif b is None: d[y] = d[a]
            else: d[y] = round(d[a] + (d[b] - d[a]) * (y - a) / (b - a))
fill(L); fill(R)
walk = Image.new('L', (W, H), 0); dw = ImageDraw.Draw(walk)
dw.polygon([(156, 214), (243, 214), (R[236], 236), (L[236], 236)], fill=255)
for y in range(236, CUT): dw.line([(L[y], y), (R[y], y)], fill=255)
wk = walk.load()
zone = Image.new('L', (W, H), 0); ImageDraw.Draw(zone).polygon([(40, 196), (360, 196), (400, 270), (400, 284), (0, 284), (0, 270)], fill=255); zn = zone.load()
FLOOR = {(154,128,106),(131,107,93),(140,127,121),(163,140,121),(117,103,102),(174,152,128),(111,88,83),(102,91,98),(91,79,89),(79,64,77),(116,126,126)}
seeds = [(20, 275), (380, 275), (60, 262), (340, 262), (290, 280)]
for y in range(266, CUT):  # 기어 더미와 왼쪽 난간 사이 바닥
    for x in range(L[y] - 1, L[y] - 14, -1):
        if px[x, y][:3] in FLOOR and not wk[x, y]: seeds.append((x, y)); break
rm = set(); q = deque()
for s in seeds:
    if px[s][3] and lum(px[s]) >= 25 and zn[s] and not wk[s]: q.append(s); rm.add(s)
while q:
    x, y = q.popleft()
    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
        nx, ny = x+dx, y+dy
        if not (0 <= nx < W and 0 <= ny < CUT) or (nx, ny) in rm: continue
        if not zn[nx, ny] or wk[nx, ny]: continue
        c = px[nx, ny]
        if c[3] == 0 or lum(c) < 25: continue
        rm.add((nx, ny)); q.append((nx, ny))
for p in rm: px[p] = (0, 0, 0, 0)
for y in range(CUT, H):
    for x in range(W): px[x, y] = (0, 0, 0, 0)
# 판 테두리 줄 · 진한 점 지우기(물건 색에 닿지 않은 진한 칸, 길 밖에서만)
for it in range(3):
    kill = []
    for y in range(196, H):
        for x in range(W):
            c = px[x, y]
            if c[3] == 0 or lum(c) >= 25 or not zn[x, y] or wk[x, y]: continue
            if not any(px[x+dx, y+dy][3] and lum(px[x+dx, y+dy]) >= 25 for dx in (-1,0,1) for dy in (-1,0,1) if 0 <= x+dx < W and 0 <= y+dy < H): kill.append((x, y))
    for p in kill: px[p] = (0, 0, 0, 0)
# 작은 떨어진 조각(12칸 이하) 지우기
seen = set()
for y in range(H):
    for x in range(W):
        if px[x, y][3] and (x, y) not in seen:
            comp = []; qq = deque([(x, y)]); seen.add((x, y))
            while qq:
                a, b = qq.popleft(); comp.append((a, b))
                for dx in (-1,0,1):
                    for dy in (-1,0,1):
                        n = (a+dx, b+dy)
                        if 0 <= n[0] < W and 0 <= n[1] < H and n not in seen and px[n][3]: seen.add(n); qq.append(n)
            if len(comp) <= 12:
                for p in comp: px[p] = (0, 0, 0, 0)
bb = im.getbbox(); sh = (H - 1) - (bb[3] - 1)
out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(im, (0, sh)); out.save(OUT)
print('L', [L[y] for y in range(236, CUT, 6)], 'R', [R[y] for y in range(236, CUT, 6)], 'removed', len(rm), 'shift', sh, out.getbbox())
