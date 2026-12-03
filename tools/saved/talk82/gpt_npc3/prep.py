# GPT 시안 정리: <폴더>/run.log의 번호 붙은 그림 경로 → raw/gpt_N.png 복사 → cut/gpt_N.png(마젠타 오리기, 원본 크기)
# → half/gpt_N.png(반 크기) → sheet.png(번호 붙은 한 장 미리 보기).  쓰기: python prep.py <폴더>
import os, re, sys, shutil
from PIL import Image, ImageDraw
sys.path.insert(0, 'D:/work/ai-test/codex_mage2')
from cut import cut, half

D = sys.argv[1]
log = open(os.path.join(D, 'run.log'), encoding='utf-8', errors='replace').read()
paths = {}
for m in re.finditer(r'^\s*(\d)\.\s*\[[^\]]*\]\(<?/?(D:/Tools/codex-home/generated_images/[^)>]+\.png)>?\)', log, re.M):
    paths[int(m.group(1))] = m.group(2)
for sub in ('raw', 'cut', 'half'):
    os.makedirs(os.path.join(D, sub), exist_ok=True)
tiles = []
for k in sorted(paths):
    raw = os.path.join(D, 'raw', f'gpt_{k}.png')
    shutil.copyfile(paths[k], raw)
    im = cut(raw); im.save(os.path.join(D, 'cut', f'gpt_{k}.png'))
    hf = half(im); hf.save(os.path.join(D, 'half', f'gpt_{k}.png'))
    print(k, Image.open(raw).size, '->', im.size, 'half', hf.size)
    tiles.append((k, hf))
H = max(t.height for _, t in tiles) + 24
W = sum(t.width for _, t in tiles) + 12 * len(tiles)
sheet = Image.new('RGBA', (W, H), (46, 40, 36, 255)); d = ImageDraw.Draw(sheet); x = 0
for k, t in tiles:
    sheet.alpha_composite(t, (x, 24)); d.text((x + 4, 4), str(k), fill=(255, 255, 255, 255)); x += t.width + 12
sheet.save(os.path.join(D, 'sheet.png')); print('sheet', sheet.size)
