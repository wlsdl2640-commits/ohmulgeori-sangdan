# 라비린토스 폰트 키트 v1.1 게임 적용 (빌드 83) — 글자 크기를 키트 규칙(12 · 15px과 그 정수배)으로 맞춘다.
#   12px 줄 = 갈무리11 (원래 크기 12px · 굵게 파일 있음)
#   15px 줄 = 갈무리14 (원래 크기 15px · 굵게 없음 → 합성 굵게 끔)
#   큰 글자 = 원래 크기의 정수배 (24 = 갈무리11 ×2, 30 · 45 = 갈무리14 ×2 · ×3)
# 다시 돌려도 같은 결과가 나오게(이미 바꾼 값은 그대로) 만든다.  python tools/font83_apply.py
import re, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
F15 = 'var(--font15)'

def tier(px):
    if px <= 14: return 12, None          # 9 · 10 · 10.5 · 11 · 11.5 · 12 · 13 · 14 → 12 (갈무리11)
    if px <= 20: return 15, F15           # 15 · 16 · 17 · 18 · 20 → 15 (갈무리14)
    if px <= 26: return 24, None          # 22 · 24 → 24 (갈무리11 ×2)
    if px <= 36: return 30, F15
    return 45, F15                        # 42 · 50 → 45 (갈무리14 ×3)

DECL = re.compile(r'font-size:(\s*)([0-9.]+)px(\s*!important)?(;?)')
def fix_sizes(s):
    n = 0
    def rep(m):
        nonlocal n
        px = float(m.group(2)); to, fam = tier(px)
        tail = m.group(3) or ''
        out = f'font-size:{m.group(1)}{to}px{tail}'
        if fam:
            out += f'; font-family: {fam}' if m.group(1) else f';font-family:{fam}'
        if float(to) != px or fam: n += 1
        return out + m.group(4)
    # 이미 15 줄 글꼴이 붙은 자리는 건너뛴다(다시 돌릴 때)
    parts = re.split(r'(font-size:\s*[0-9.]+px(?:\s*!important)?;?\s*font-family:\s*var\(--font15\);?)', s)
    for i in range(0, len(parts), 2): parts[i] = DECL.sub(rep, parts[i])
    return ''.join(parts), n

# 자간: em 단위는 픽셀 격자를 어긋나게 해 글자 점이 번진다 → 정수 px
LS = re.compile(r'letter-spacing:(\s*)(-?[0-9.]+)em')
def fix_ls(s):
    def rep(m):
        v = float(m.group(2)); px = round(v * 12)
        if v > 0 and px == 0: px = 1 if v >= .05 else 0
        return f'letter-spacing:{m.group(1)}{px}px' if px else f'letter-spacing:{m.group(1)}0'
    return LS.sub(rep, s)

def run(p):
    s0 = p.read_text(encoding='utf-8'); s, n = fix_sizes(s0); s = fix_ls(s)
    if s != s0: p.write_text(s, encoding='utf-8')
    return n

total = 0
for p in [SRC / 'style.css'] + sorted(SRC.glob('*.js')):
    if p.name.startswith('data-'): continue
    s = p.read_text(encoding='utf-8')
    if 'font-size' not in s and 'letter-spacing' not in s: continue
    n = run(p); total += n
    if n: print(f'{p.name}: {n}')
print('합계', total)
