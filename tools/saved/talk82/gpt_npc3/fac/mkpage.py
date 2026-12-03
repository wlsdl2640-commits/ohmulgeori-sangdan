# 시설 인물 고르기 판 그림: python mkpage.py <key> <out_dir>  -> p1..6.png(반 크기), t1..6.png(1/3, 176x256)
import sys, os, subprocess
from PIL import Image
k, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
src = f'D:/work/ai-test/codex_npc3/fac/{k}/half'
for i in range(1, 7):
    p = f'{src}/gpt_{i}.png'
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGBA'); im.save(f'{out}/p{i}.png')
    W = -(-im.width // 3) * 3; H = -(-im.height // 3) * 3
    c = Image.new('RGBA', (W, H)); c.alpha_composite(im, ((W - im.width) // 2, H - im.height))
    tmp = f'{out}/_pad{i}.png'; c.save(tmp)
    subprocess.run([sys.executable, 'D:/work/ai-test/codex_npc3/anim14/down3b.py', tmp, f'{out}/t{i}.png', str(W), str(H), '176', '256'], check=True, capture_output=True)
    os.remove(tmp); os.remove(f'{out}/t{i}_x3.png')
    print(i, im.size, (W // 3, H // 3))
