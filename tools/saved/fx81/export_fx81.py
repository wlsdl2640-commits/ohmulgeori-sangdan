"""빌드 81: 고른 픽셀랩 스킬 효과(마법사 · 사제 · 도적 · 전사 · 짐꾼 1차) → src/data-fx81.js (손으로 고치지 말 것 — 이 스크립트로 다시 뽑는다)
   python export_fx81.py <src/data-fx81.js> [미리보기 폴더]
   효과 장 = 각 직업 fx 폴더의 smooth.py(생김 거꾸로 + 사라짐 · 사이 장 섞기 · 처음/끝 옅어짐) — 시안 판(mk_magfx_gif · mk_prifx_gif · mk_rogfx)과 같은 손질.
   마법사 · 사제: 생기는 장은 가장 밝은 장을 제자리에서 키운 9장(grow — 11-28 대표님 「엉뚱한 점에서 커짐」), 사라지며 어두워지는 장은 버리고 옅어지게.
   도적: 생기는 장을 tin장으로 줄여 쓴다(mk_rogfx.py build).
   한 줄 = 효과 하나(가로 띠) · 장 크기를 모든 장이 들어가는 칸으로 자르고 절반(모험가 그림과 같은 굵기 — hd80 export와 같음).
   mode: fly(지팡이 끝 → 적, 날아가는 동안 pk장) · tgt(적 몸 가운데 c / 발밑 b) · self(쓴 사람 발 기준 dx · dy, 보는 쪽으로 뒤집음).
   pk = 맞히는(가장 밝은) 장 — 게임이 맞는 때에 맞춘다."""
import os, sys, io, base64, json, importlib.util
import numpy as np
from PIL import Image

OUT = sys.argv[1]; PRE = sys.argv[2] if len(sys.argv) > 2 else None
if PRE: os.makedirs(PRE, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
PL = os.path.join(HERE, '..', 'gpt70', 'pixellab72')

def load_smooth(d):
    spec = importlib.util.spec_from_file_location('sm_' + os.path.basename(os.path.dirname(d)), os.path.join(d, 'smooth.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m.smooth

def fit(im, s, mx=150):
    b = im.getbbox()
    if not b: return im
    k = min(s, mx / max(1, b[2] - b[0])) if s == 1 else s
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.NEAREST)

def lum(im):
    a = np.asarray(im).astype(float); m = a[..., 3] > 40
    return a[..., :3][m].mean() if m.sum() > 20 else 0

def grow(peak, mode, n=9):
    b = peak.getbbox(); cx = (b[0] + b[2]) / 2; ay = (b[1] + b[3]) / 2 if mode == 'c' else b[3]; out = []
    for i in range(n):
        t = (i + 1) / (n + 1); sc = 0.25 + 0.75 * t
        r = peak.resize((max(1, round(peak.width * sc)), max(1, round(peak.height * sc))), Image.NEAREST)
        a = np.array(r); a[..., 3] = (a[..., 3] * (0.35 + 0.65 * t)).astype(np.uint8); r = Image.fromarray(a)
        c = Image.new('RGBA', peak.size); c.alpha_composite(r, (round(cx - cx * sc), round(ay - ay * sc))); out.append(c)
    return out

def core(im):
    a = np.asarray(im).astype(int); m = (a[..., 3] > 0) & (a[..., :3].sum(-1) > 700)
    ys, xs = np.where(m) if m.any() else np.where(a[..., 3] > 0); return xs.mean(), ys.mean()

def mp_frames(d, k, place, s):   # 마법사 · 사제 (mk_magfx_gif / mk_prifx_gif 손질)
    smooth = load_smooth(d); cwd = os.getcwd(); os.chdir(d)
    try: eff, pk = smooth(k)
    finally: os.chdir(cwd)
    eff = [fit(e, s) for e in eff]
    L0 = lum(eff[pk]); cut = next((i for i in range(pk + 1, len(eff)) if lum(eff[i]) < 0.6 * L0), len(eff))
    if cut < len(eff):
        last = eff[cut - 1]; tail = []
        for j in range(10):
            a = np.array(last); a[..., 3] = (a[..., 3] * (1 - (j + 1) / 11)).astype(np.uint8); tail.append(Image.fromarray(a))
        eff = eff[:cut] + tail
    eff = grow(eff[pk], place) + eff[pk:]
    return eff, 9

def rog_frames(d, k, tin, stretch):
    smooth = load_smooth(d); cwd = os.getcwd(); os.chdir(d)
    try: eff, pk = smooth(k + '_a', stretch_out=2 if stretch else 1)
    finally: os.chdir(cwd)
    pre = eff[:pk]; idx = [round(i * (len(pre) - 1) / max(1, tin - 1)) for i in range(tin)] if pre else []
    return [pre[i] for i in idx] + eff[pk:], len(idx)

def halve(im):   # 2×2 칸마다 가장 많은 색 (투명 포함) — 모험가 그림과 같은 굵기
    a = np.array(im); H, W = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2; a = a[:H, :W]
    b = a.reshape(H // 2, 2, W // 2, 2, 4).transpose(0, 2, 1, 3, 4).reshape(H // 2, W // 2, 4, 4)
    out = np.zeros((H // 2, W // 2, 4), np.uint8)
    for y in range(H // 2):
        for x in range(W // 2):
            px = [tuple(p) for p in b[y, x]]; op = [p for p in px if p[3] > 60]
            if len(op) < 2: continue
            out[y, x] = max(set(op), key=op.count)
    return Image.fromarray(out)

def png_url(im):
    im = im.convert('RGBA'); a = np.array(im); al = a[..., 3] > 0; a[~al] = 0
    q = Image.fromarray(a).quantize(colors=255, method=Image.Quantize.FASTOCTREE) if len(np.unique(a[al][:, :3], axis=0)) > 255 else None
    buf = io.BytesIO()
    if q is not None:   # 255색 넘으면 줄인다(투명 칸은 0번)
        rgba = q.convert('RGBA'); r = np.array(rgba); r[~al] = 0; Image.fromarray(r).save(buf, 'PNG', optimize=True)
    else: Image.fromarray(a).save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()

def pack(eff, pk, mode, place, dx=0, dy=0, name=''):
    eff = [halve(e) for e in eff]
    bb = None
    for e in eff:
        b = e.getbbox()
        if b: bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    eff = [e.crop(bb) for e in eff]; w, h = eff[0].size
    pb = eff[pk].getbbox() or (0, 0, w, h)
    if mode == 'fly' and place == 'tip':   # 궁수 화살 줄기: 화살촉(오른쪽 끝)이 닻 — 줄기가 뒤로 끌린다, lx = 줄기 왼쪽 끝
        ax, ay = pb[2] - 1, core(eff[pk])[1]
    elif mode == 'fly': ax, ay = core(eff[pk])
    elif place == 'k': ax, ay = core(eff[pk])   # 빛 덩어리 가운데 (산탄 화살 — 화살대가 왼쪽에 붙어 있어 상자 가운데가 아니다)
    elif place == 'c': ax, ay = (pb[0] + pb[2]) / 2, (pb[1] + pb[3]) / 2
    elif place == 'bl': ax, ay = pb[0], pb[3]   # 왼쪽 아래 (대지 가르기 — 쓴 사람 발 앞에서 적 쪽으로 갈라진다)
    else: ax, ay = (pb[0] + pb[2]) / 2, pb[3]
    strip = Image.new('RGBA', (w * len(eff), h))
    for i, e in enumerate(eff): strip.alpha_composite(e, (i * w, 0))
    if PRE: strip.save(os.path.join(PRE, name + '.png'))
    return {'w': w, 'h': h, 'n': len(eff), 'pk': pk, 'mode': mode, 'place': place, 'ax': round(ax, 1), 'ay': round(ay, 1), 'dx': dx, 'dy': dy, 'lx': pb[0], 'url': png_url(strip)}

FX = {}
# 마법사 (줄 이름 = hd80 동작 줄 — 게임 스킬은 HD80_CFG.mage.sk가 줄로 바꾼다)
MD = os.path.join(PL, 'mag_v1', 'fx')
MAGE = {'attack': ('attack', 'fly', 'c', 0.45), 'fireball': ('fireball_c', 'fly', 'c', 0.55), 'icelance': ('icelance', 'fly', 'c', 0.55),
        'chain': ('chain_mix', 'tgt', 'c', 1), 'weaken': ('weaken_a', 'tgt', 'c', 1), 'burst': ('burst_a', 'tgt', 'b', 1),
        'iceprison': ('iceprison_c', 'tgt', 'b', 1), 'meteor': ('meteor_c', 'tgt', 'b', 1), 'thunderclap': ('thunderclap_d', 'tgt', 'b', 1),
        'manashield': ('shield2_b', 'self', 'c', 0.6)}
FX['mage'] = {}
for row, (k, mode, place, s) in MAGE.items():
    if not (os.path.isdir(os.path.join(MD, 'anim', k + '_in')) and len(os.listdir(os.path.join(MD, 'anim', k + '_out'))) > 5): print('skip', k); continue
    eff, pk = mp_frames(MD, k, place, s)
    FX['mage'][row] = pack(eff, pk, mode, place, 0, -26 if mode == 'self' else 0, 'mage_' + row); print('mage', row, FX['mage'][row]['n'], FX['mage'][row]['w'], FX['mage'][row]['h'])
# 사제
PD = os.path.join(PL, 'pri_v1', 'fx')
PRI = {'heal': ('heal_a', 'self', 'c', 50, 1), 'firstaid': ('firstaid_a', 'self', 'c', 52, 1), 'cure': ('cure_a', 'self', 'c', 54, 1),
       'bless': ('bless_a', 'self', 'c', 92, 1), 'holy': ('holyw', 'fly', 'c', 0, 0.45), 'weaken': ('weaken_a', 'tgt', 'c', 0, 1),
       'holyhammer': ('holyhammer_a', 'tgt', 'b', 0, 1), 'sanctuary': ('sanctuary_c', 'self', 'b', -2, 1), 'massheal': ('massheal_a', 'self', 'b', 0, 1),
       'greatheal': ('greatheal_c', 'self', 'b', 0, 1)}
FX['cleric'] = {}
for row, (k, mode, place, up, s) in PRI.items():
    eff, pk = mp_frames(PD, k, place, s)
    dy = -(up + 6) // 2 if (mode == 'self' and place == 'c') else (1 if mode == 'self' else 0)   # 절반 굵기 칸
    FX['cleric'][row] = pack(eff, pk, mode, place, 0, dy, 'cleric_' + row); print('cleric', row, FX['cleric'][row]['n'])
# 도적 (mk_rogfx.py P — 쓴 사람 발 (FX, GY + 6)에서 떨어진 자리)
RD = os.path.join(PL, 'rog_v1', 'fx'); GY, FXX = 206, 120
ROG = {'stab': ('c', FXX + 62, GY - 56, 4, 1), 'footwork': ('b', FXX, GY + 4, 10, 0), 'backhand': ('c', FXX + 50, GY - 44, 4, 1), 'smoke': ('b', FXX + 36, GY + 6, 6, 0),
       'needle': ('c', 300, GY - 58, 6, 0), 'counter': ('c', FXX + 40, GY - 54, 4, 1), 'thunder': ('c', FXX + 100, GY - 54, 4, 1), 'sidestab': ('c', FXX + 40, GY - 50, 4, 1)}
STRETCH = {'stab', 'backhand', 'counter', 'thunder', 'sidestab'}
FX['rogue'] = {}
for row, (place, ax, ay, tin, lead) in ROG.items():
    eff, pk = rog_frames(RD, row, tin, row in STRETCH)
    mode = 'tgt' if row == 'needle' else 'self'
    FX['rogue'][row] = pack(eff, pk, mode, place, (ax - FXX) // 2, (ay - (GY + 6)) // 2, 'rogue_' + row); print('rogue', row, FX['rogue'][row]['n'])

# 전사 (11-25 ~ 26 대표님 고름 — war_v2/fx3/KEEP.md · 자리 · 생기는 장 · 늘이기는 미리보기 판 mk_fx3.py P 그대로, 발 (FX 120, GY 206))
#   줄 이름 = HD80_CFG.warrior.sk가 바꾸는 동작 줄. 몸을 감싸는 버프(자세 고정 B · 강철 피부 B · 도발 v4 · 돌격 함성 v5)는 효과 도구 그림에 전사 몸까지 들어 있어 여기 넣지 않는다(게임이 몸 빛 + 머리 위 아이콘으로 그린다).
WD = os.path.join(PL, 'war_v2', 'fx3'); WGY, WFX = 206, 120
WAR = {'slash': ('slash_c', 'c', 205, WGY - 48, 4, 1, 2), 'downcut': ('downcut', 'b', 212, WGY + 3, 4, 1, 2), 'sweep': ('sweep_a', 'c', 215, WGY - 30, 4, 1, 2),
       'counter': ('counter', 'c', 200, WGY - 48, 4, 1, 2), 'earth': ('earth', 'bl', 138, WGY + 3, 8, 0, 1), 'leap': ('leap', 'b', WFX, WGY + 4, 6, 0, 1),
       'resolve': ('resolve_a', 'b', WFX, WGY + 4, 12, 0, 1)}
def war_frames(k, tin, stretch):
    smooth = load_smooth(WD); cwd = os.getcwd(); os.chdir(WD)
    try: eff, pk = smooth(k, stretch_out=stretch)
    finally: os.chdir(cwd)
    pre = eff[:pk]; idx = [round(i * (len(pre) - 1) / max(1, tin - 1)) for i in range(tin)] if pre else []
    return [pre[i] for i in idx] + eff[pk:], len(idx)
FX['warrior'] = {}
for row, (k, place, ax, ay, tin, lead, st) in WAR.items():
    eff, pk = war_frames(k, tin, st)
    FX['warrior'][row] = pack(eff, pk, 'self', place, (ax - WFX) // 2, (ay - WGY) // 2, 'warrior_' + row); print('warrior', row, FX['warrior'][row]['n'])
# 충격파 (전사 · 짐꾼 같은 스킬 — 대표님 「그래 그거야」 · war_v2/vfx/gen/quake_anim 17장, 발밑)
QA = [Image.open(os.path.join(PL, 'war_v2', 'vfx', 'gen', 'quake_anim', f'{i:02d}.png')).convert('RGBA') for i in range(17)]
qpk = max(range(17), key=lambda i: (np.asarray(QA[i])[..., 3] > 0).sum() if i < 9 else -1)
FX['warrior']['quake'] = pack(QA, qpk, 'self', 'b', 0, 3, 'warrior_quake'); print('warrior quake', FX['warrior']['quake']['n'])
# 짐꾼 (11-25 · 11-27 대표님 「1, 2, 2」 — 석궁 쏘기 ① · 짐 던지기 ② · 짐 사태 ② / 충격파 ③ = 전사 것) · mk_porfx_gif.py와 같은 자르기 · 크기
PD2 = os.path.join(PL, 'por_v1', 'fx')
def pouts(k): d = os.path.join(PD2, 'anim', f'{k}_out'); return [Image.open(os.path.join(d, f)).convert('RGBA') for f in sorted(os.listdir(d))][1:]
def ptail(peak, seq):
    L0 = lum(peak); cut = next((i for i, e in enumerate(seq) if lum(e) < 0.6 * L0 or (np.asarray(e)[..., 3] > 0).sum() < 30), len(seq)); seq = seq[:cut]
    last = seq[-1] if seq else peak
    return seq + [Image.fromarray((lambda a: (a.__setitem__((..., 3), (a[..., 3] * (1 - (j + 1) / 9)).astype(np.uint8)), a)[1])(np.array(last))) for j in range(8)]
def psc(im, k): return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.NEAREST)
def pfit(im, mh, mw):
    b = im.getbbox(); s = min(1, mh / (b[3] - b[1]), mw / (b[2] - b[0])); return psc(im, s) if s < 1 else im
def center(ims):   # 가운데를 맞춰 같은 칸에
    bs = [i.getbbox() for i in ims]; W = max(b[2] - b[0] for b in bs) + 4; H = max(b[3] - b[1] for b in bs) + 4; out = []
    for im, b in zip(ims, bs): c = Image.new('RGBA', (W, H)); c.alpha_composite(im.crop(b), ((W - (b[2] - b[0])) // 2, (H - (b[3] - b[1])) // 2)); out.append(c)
    return out
FX['porter'] = {}
bpk = Image.open(os.path.join(PD2, 'bolt_1', '00.png')).convert('RGBA')
bolt = psc(bpk.crop((127, 62, 223, 84)), 22 / 96); IMP = (186, 30, 256, 110)
imp = [psc(bpk.crop(IMP), 0.55)] * 2 + [psc(e.crop(IMP), 0.55) for e in ptail(bpk, pouts('bolt_1'))]
FX['porter']['shoot'] = pack(center([bolt] + imp), 0, 'fly', 'c', 0, 0, 'porter_shoot'); print('porter shoot', FX['porter']['shoot']['n'])
jpk = pfit(Image.open(os.path.join(PD2, 'junk_2', '00.png')).convert('RGBA'), 70, 150)
jseq = [pfit(e, 70, 150) for e in ptail(jpk, pouts('junk_2'))]
FX['porter']['throw'] = pack(center([psc(jpk, 0.45)] + [jpk] * 2 + jseq), 0, 'fly', 'c', 0, 0, 'porter_throw'); print('porter throw', FX['porter']['throw']['n'])
apk = pfit(Image.open(os.path.join(PD2, 'aval_2', 'anim_src.png')).convert('RGBA'), 110, 200); aseq = [pfit(e, 110, 200) for e in ptail(apk, pouts('aval_2'))]
ab = apk.getbbox(); acx = (ab[0] + ab[2]) / 2; aby = ab[3]; agrow = []
for i in range(5):
    tt = (i + 1) / 6; s = 0.3 + 0.7 * tt; r = psc(apk, s); a2 = np.array(r); a2[..., 3] = (a2[..., 3] * (0.4 + 0.6 * tt)).astype(np.uint8)
    c = Image.new('RGBA', apk.size); c.alpha_composite(Image.fromarray(a2), (round(acx - acx * s), round(aby - aby * s))); agrow.append(c)
FX['porter']['avalanche'] = pack(agrow + [apk] * 2 + aseq, 5, 'tgt', 'b', 0, 0, 'porter_avalanche'); print('porter avalanche', FX['porter']['avalanche']['n'])
FX['porter']['quake'] = FX['warrior']['quake']

# 궁수 (11-29 대표님 「조준 사격 1 · 연사 1 · 독화살 1 · 화살비 3 · 관통 사격 2 · 삼연사 3 · 폭풍 화살 = 1의 작은 토네이도 + 3 · 섬광 화살 1 ·
#   섬광 3 = 새 스킬 산탄 화살 · 화살 맞음은 1 맨 끝 타격만 · 기본 사격은 활시위에 올라가는 그 화살 크기로」 — arc_v2/fx/KEEP.md)
#   줄 이름 = 게임 스킬 id (같은 동작 줄을 나눠 쓰는 스킬이 많아 fx81Of가 스킬 id를 먼저 본다) · 기본 사격은 def 줄 shoot.
AD = os.path.join(PL, 'arc_v2', 'fx')
def arc_frames(k, tin, stretch=1):
    smooth = load_smooth(AD); cwd = os.getcwd(); os.chdir(AD)
    try: eff, pk = smooth(k, stretch_out=stretch)
    finally: os.chdir(cwd)
    pre = eff[:pk]; idx = [round(i * (len(pre) - 1) / max(1, tin - 1)) for i in range(tin)] if pre else []
    return [pre[i] for i in idx] + eff[pk:], len(idx)
ARC = {'aimed': ('aimed_a', 'fly', 'tip', 4), 'double': ('double_a', 'fly', 'tip', 4), 'poisonarrow': ('poison_a', 'fly', 'tip', 4),
       'piercing': ('pierce', 'fly', 'tip', 4), 'tripleshot': ('triple_c', 'fly', 'tip', 4),
       'rain': ('rain_c', 'tgt', 'b', 8), 'stormarrows': ('stormmix', 'tgt', 'b', 10), 'flasharrow': ('flash_a', 'tgt', 'c', 5), 'scatterarrow': ('flash_c', 'tgt', 'k', 5)}
FX['archer'] = {}
for row, (k, mode, place, tin) in ARC.items():
    if not (os.path.isdir(os.path.join(AD, 'anim', k + '_in')) and os.path.isdir(os.path.join(AD, 'anim', k + '_out'))): print('skip', k); continue
    eff, pk = arc_frames(k, tin, 1 if mode == 'fly' else 2)
    FX['archer'][row] = pack(eff, pk, mode, place, 0, 0, 'archer_' + row); print('archer', row, FX['archer'][row]['n'], FX['archer'][row]['w'], FX['archer'][row]['h'])
# 기본 사격: 활시위 위 화살(arrow_small.png — 동작 그림 shoot 7장의 화살) 그대로 날아가 맞으면 화살 맞음(① 맨 끝 타격 hitimp) 장
if os.path.isdir(os.path.join(AD, 'anim', 'hitimp_out')):
    arw2 = Image.open(os.path.join(AD, 'arrow_small.png')).convert('RGBA')   # 동작 그림 칸(156)과 같은 크기 — pack이 동작 그림(hd80 export)처럼 절반으로 줄인다
    ieff, ipk = arc_frames('hitimp', 3, 1); ieff = [psc(e, 0.6) for e in ieff[ipk:]]
    FX['archer']['shoot'] = pack(center([arw2] + ieff), 0, 'fly', 'c', 0, 0, 'archer_shoot'); print('archer shoot', FX['archer']['shoot']['n'])

js = '/* 빌드 81: 고른 픽셀랩 스킬 효과 (마법사 · 사제 · 도적 · 전사 · 짐꾼 1차) — tools/saved/fx81/export_fx81.py로 뽑는다, 손으로 고치지 말 것. fx81.js가 그린다 */\nconst FX81_DATA = ' + json.dumps(FX, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
print('size', len(js) // 1024, 'KB')
