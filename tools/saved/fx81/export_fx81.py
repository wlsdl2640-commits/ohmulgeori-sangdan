"""빌드 81: 고른 픽셀랩 스킬 효과(마법사 · 사제 · 도적 1차) → src/data-fx81.js (손으로 고치지 말 것 — 이 스크립트로 다시 뽑는다)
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
    if mode == 'fly': ax, ay = core(eff[pk])
    elif place == 'c': ax, ay = (pb[0] + pb[2]) / 2, (pb[1] + pb[3]) / 2
    else: ax, ay = (pb[0] + pb[2]) / 2, pb[3]
    strip = Image.new('RGBA', (w * len(eff), h))
    for i, e in enumerate(eff): strip.alpha_composite(e, (i * w, 0))
    if PRE: strip.save(os.path.join(PRE, name + '.png'))
    return {'w': w, 'h': h, 'n': len(eff), 'pk': pk, 'mode': mode, 'place': place, 'ax': round(ax, 1), 'ay': round(ay, 1), 'dx': dx, 'dy': dy, 'url': png_url(strip)}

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

js = '/* 빌드 81: 고른 픽셀랩 스킬 효과 (마법사 · 사제 · 도적 1차) — tools/saved/fx81/export_fx81.py로 뽑는다, 손으로 고치지 말 것. fx81.js가 그린다 */\nconst FX81_DATA = ' + json.dumps(FX, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
print('size', len(js) // 1024, 'KB')
