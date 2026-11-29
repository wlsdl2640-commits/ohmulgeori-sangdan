"""inpaint82.py 조각 사이 이음(x = 176 · 316 · 456)을 픽셀랩으로 한 번 더 그린다 — 양쪽 조각을 다 보고 이음 둘레 띠만 새로 (색만 맞춰서는 결이 달라 줄이 남았다).
   raw_X.png(첫 그림) → raw2_X.png.  그다음 tone82.py가 raw2를 본다.  python seam82.py [A B C]"""
import os, sys, threading
from PIL import Image
sys.argv = sys.argv[:1] + ['_'] ; import importlib.util
spec = importlib.util.spec_from_file_location('ip', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'inpaint82.py'))
H = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(H, 'inpaint82.py'), encoding='utf-8').read().split('ths = [')[0]
ip = {'__file__': os.path.join(H, 'inpaint82.py')}; exec(compile(src, 'inpaint82', 'exec'), ip)
STRIP = {'A': [(120, 200), (292, 340), (432, 480)], 'B': [(152, 200), (292, 340), (432, 480)], 'C': [(152, 200), (292, 340), (432, 480)]}
def run(v):
    ins, n, desc = ip['V'][v]; cv = Image.open(os.path.join(H, f'raw_{v}.png')).convert('RGBA'); W = cv.width; mc = ip['Mcp']()
    sy0 = ins - ip['PAD'][0]; h = n + 2 * ip['PAD'][0]
    for k, (m0, m1) in enumerate(STRIP[v]):
        x0 = max(0, (m0 + m1) // 2 - 64); x1 = min(W, x0 + 128); x0 = x1 - 128
        cx0 = min(max(0, x0 - 128), W - 384)   # 맥락은 조각의 세 배 너비까지
        src = cv.crop((x0, sy0, x1, sy0 + h)); mask = Image.new('RGB', src.size, 0)
        mask.paste((255, 255, 255), (m0 - x0, ip['PAD'][0] - ip['PAD'][1], m1 - x0, ip['PAD'][0] + n + ip['PAD'][1]))
        args = {'description': desc, 'image_base64': ip['b64'](src), 'mask_image_base64': ip['b64'](mask), 'no_background': False, 'seed': 31 + k,
                'context_image': {'base64': ip['b64'](cv.crop((cx0, 0, cx0 + 384, cv.height))), 'usage_description': 'the surrounding background scene this ground strip belongs to'}, 'bounding_box': {'x': x0 - cx0, 'y': sy0, 'width': 128, 'height': h}}
        import re
        for tr in range(3):
            try:
                res = mc.rpc('tools/call', {'name': 'inpaint_image_pro_flash', 'arguments': args}); txt = '\n'.join(c.get('text', '') for c in res.get('content', []))
                m = re.search(r'([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})', txt)
                if not m: raise RuntimeError(txt[:300])
                ip['log'](f'{v} 이음 {k} 보냄 {m.group(1)}'); got = ip['fetch'](m.group(1)); break
            except Exception as e: ip['log'](f'!! {v} 이음 {k} 실패 {tr + 1}: {str(e)[:200]}')
        else: raise SystemExit(v)
        cv.paste(got.crop((m0 - x0, 0, m1 - x0, h)), (m0, sy0)); ip['log'](f'{v} 이음 {k} 받음')
    cv.save(os.path.join(H, f'raw2_{v}.png')); ip['log'](f'{v} 이음 끝')
vs = [a for a in os.environ.get('VS', 'ABC')]
ths = [threading.Thread(target=run, args=(v,)) for v in vs]; [t.start() for t in ths]; [t.join() for t in ths]
