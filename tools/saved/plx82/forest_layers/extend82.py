"""숲 풍경 넷(원시림 · 깊은 숲 · 세계수 밑동 · 뿌리굴)의 땅 겹(gr)에서 길 가운데 줄 INS에 N줄을 끼워 픽셀랩으로 그린다 (11-29 대표님 3/6 「A」 — 협곡처럼 땅을 아래로 늘리기)
   src/<id>_gr.png(data-hd70.js에서 꺼낸 것) → ext_<id>.png.  협곡(../canyon_layers)에서 배운 것:
   · 빈 자리는 땅 가운데 색 한 빛깔로(위 줄을 베끼면 줄무늬로 되풀이) · 176칸 조각을 36칸 겹쳐 차례로 → 조각 사이 이음을 48칸 띠로 한 번 더 · 넓이 · 높이 4의 배수 · 맥락은 조각의 세 배 너비까지
   python extend82.py [forest deep wtbase rootcave]"""
import os, sys, io, json, time, base64, threading, urllib.request, re
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
N = 52
V = {
 'forest':   (140, 'Pixel art side-view forest floor: a wide brown dirt path with thin tree roots and small leaf litter, continuing seamlessly in the same palette, shading and pixel texture as the surrounding path. No new plants, no rocks, no mushrooms, no people.'),
 'deep':     (136, 'Pixel art side-view dark enchanted forest floor: a wide dim muddy path with thin roots, continuing seamlessly in the same teal-tinted palette, shading and pixel texture as the surrounding path. No new plants, no mushrooms, no people.'),
 'wtbase':   (132, 'Pixel art side-view forest floor at the base of a world tree: a wide path of pale cracked flagstones and packed earth with thin roots, continuing seamlessly in the same palette, shading and pixel texture. No new plants, no people.'),
 'rootcave': (128, 'Pixel art side-view underground root cave floor: wide flat packed brown earth with faint dark patches, continuing seamlessly in the same palette, shading and pixel texture. No new roots, no mushrooms, no people.'),
}
PAD = 40, 5
cfg = json.load(open(os.path.join(os.path.expanduser('~'), '.claude.json'), encoding='utf-8'))['mcpServers']['pixellab']
URL, AUTH = cfg['url'], cfg['headers']['Authorization']
LK = threading.Lock()
def log(s):
    l = time.strftime('[%H:%M:%S] ') + s; print(l, flush=True)
    with LK: open(os.path.join(H, 'log.txt'), 'a', encoding='utf-8').write(l + '\n')
class Mcp:
    def __init__(s): s.sid = None; s.rid = 1; s.rpc('initialize', {'protocolVersion': '2025-03-26', 'capabilities': {}, 'clientInfo': {'name': 'fo82', 'version': '1'}}); s.rpc('notifications/initialized', {}, True)
    def rpc(s, m, p, notify=False):
        h = {'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'Authorization': AUTH}
        if s.sid: h['Mcp-Session-Id'] = s.sid
        body = {'jsonrpc': '2.0', 'method': m, 'params': p}
        if not notify: body['id'] = s.rid; s.rid += 1
        r = urllib.request.urlopen(urllib.request.Request(URL, json.dumps(body).encode(), h), timeout=300)
        if r.headers.get('mcp-session-id'): s.sid = r.headers.get('mcp-session-id')
        t = r.read().decode('utf-8')
        if notify: return None
        line = next((x[6:] for x in t.splitlines() if x.startswith('data: ')), t); j = json.loads(line)
        if 'error' in j: raise RuntimeError(json.dumps(j['error'])[:300])
        return j['result']
def b64(im): b = io.BytesIO(); im.save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()
def fetch(jid):
    for _ in range(90):
        try: return Image.open(io.BytesIO(urllib.request.urlopen(f'https://api.pixellab.ai/mcp/images/{jid}/download?index=0', timeout=120).read())).convert('RGBA')
        except urllib.error.HTTPError as e:
            if e.code != 423: raise
        time.sleep(8)
    raise RuntimeError('시간 초과')
def paint(mc, cv, v, k, desc, x0, sw, m0, m1, sy0, h, n, seed):
    W = cv.width; cx0 = min(max(0, x0 - sw), max(0, W - 3 * sw)); cw = min(W, 3 * sw)
    src = cv.crop((x0, sy0, x0 + sw, sy0 + h)); mask = Image.new('RGB', src.size, 0)
    mask.paste((255, 255, 255), (m0 - x0, PAD[0] - PAD[1], m1 - x0, PAD[0] + n + PAD[1]))
    args = {'description': desc, 'image_base64': b64(src), 'mask_image_base64': b64(mask), 'no_background': False, 'seed': seed,
            'context_image': {'base64': b64(cv.crop((cx0, 0, cx0 + cw, cv.height))), 'usage_description': 'the surrounding background scene this ground strip belongs to'},
            'bounding_box': {'x': x0 - cx0, 'y': sy0, 'width': sw, 'height': h}}
    for tr in range(3):
        try:
            res = mc.rpc('tools/call', {'name': 'inpaint_image_pro_flash', 'arguments': args}); txt = '\n'.join(c.get('text', '') for c in res.get('content', []))
            m = re.search(r'([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})', txt)
            if not m: raise RuntimeError(txt[:300])
            log(f'{v} {k} 보냄 {m.group(1)}'); got = fetch(m.group(1)); break
        except Exception as e: log(f'!! {v} {k} 실패 {tr + 1}: {str(e)[:200]}'); time.sleep(20)
    else: raise SystemExit(v)
    cv.paste(got.crop((m0 - x0, 0, m1 - x0, h)), (m0, sy0)); log(f'{v} {k} 받음')
def run(v):
    ins, desc = V[v]; n = N
    im = Image.open(os.path.join(H, 'src', v + '_gr.png')).convert('RGBA'); W, Hh = im.size
    cv = Image.new('RGBA', (W, Hh + n)); cv.paste(im.crop((0, 0, W, ins)), (0, 0)); cv.paste(im.crop((0, ins, W, Hh)), (0, ins + n))
    g = np.array(im)[ins - 10:ins + 10, :, :3].reshape(-1, 3); cv.paste(tuple(int(c) for c in np.median(g, 0)) + (255,), (0, ins, W, ins + n))
    mc = Mcp(); sy0 = ins - PAD[0]; h = n + 2 * PAD[0]
    chunks, m0 = [], 0   # (조각 x0, 그릴 x0, x1)
    while m0 < W:
        x0 = max(0, m0 - 36) if m0 else 0; x0 = min(x0, W - 176); m1 = min(W, x0 + 176); chunks.append((x0, m0, m1)); m0 = m1
    for k, (x0, a, b) in enumerate(chunks): paint(mc, cv, v, f'조각 {k}', desc, x0, 176, a, b, sy0, h, n, 7 + k)
    cv.save(os.path.join(H, f'raw_{v}.png'))
    for k, (_, a, _) in enumerate(chunks[1:]):   # 이음 = 각 조각의 그릴 왼쪽 끝
        s = a; x0 = min(max(0, s - 64), W - 128); paint(mc, cv, v, f'이음 {k}', desc, x0, 128, s - 24, s + 24, sy0, h, n, 31 + k)
    a = np.array(cv); a[:, 0] = a[:, 1]; a[:, -1] = a[:, -2]   # 양 끝 한 칸 (게임은 뒤집어 잇는다)
    Image.fromarray(a).save(os.path.join(H, f'ext_{v}.png')); log(f'{v} 끝 {cv.size} 조각 {len(chunks)}')
ths = [threading.Thread(target=run, args=(v,)) for v in (sys.argv[1:] or list(V))]
[t.start() for t in ths]; [t.join() for t in ths]
