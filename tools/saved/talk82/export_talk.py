"""대화 · 인물 일러스트(픽셀랩 전신 224×300) → src/data-talk82.js TALK82_ARTDATA — python export_talk.py <출력>  (손으로 고치지 말 것)
   PICK = 인물마다 쓸 장(폴더 이름). 빈 테두리를 자르고 255색 아래로 PNG data URL."""
import sys, io, base64, json
from PIL import Image
PICK = {'warrior': 'warrior_0', 'archer': 'archer_1', 'mage': 'mage_0', 'cleric': 'cleric_0', 'rogue': 'rogue_0', 'porter': 'porter_0',
        'arnold': 'arnold_0', 'elarien': 'elarien_0', 'tom': 'tom_1', 'hermina': 'hermina_0'}
out = {}
for k, d in PICK.items():
    im = Image.open(f'{d}/00.png').convert('RGBA'); b = im.getbbox(); im = im.crop((max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2)))
    q = im.quantize(colors=255, method=Image.Quantize.FASTOCTREE).convert('RGBA')
    import numpy as np
    a = np.array(im); qa = np.array(q); qa[..., 3] = np.where(a[..., 3] > 40, 255, 0); q = Image.fromarray(qa)
    buf = io.BytesIO(); q.save(buf, 'PNG', optimize=True); out[k] = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    print(k, im.size, len(out[k]) // 1024, 'KB')
open(sys.argv[1], 'w', encoding='utf-8', newline='\n').write('/* 빌드 82 대화 · 인물 일러스트 (픽셀랩 — tools/saved/talk82/export_talk.py, 손으로 고치지 말 것) — talk82.js가 쓴다 */\nconst TALK82_ARTDATA = ' + json.dumps(out) + ';\n')
