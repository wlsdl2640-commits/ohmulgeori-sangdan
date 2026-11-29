"""2층 점토 협곡 넓은 배경 A · B · C — 땅을 아래로 늘린다 (11-29 대표님 「3개 다 넣고, 딱 필요한 스테이지에」)
   받은 그림(../../plx81/canyon_bg/X.png)의 땅 가운데 줄 INS에 N줄을 끼우고, 끼운 자리를 픽셀랩 inpaint_image_pro_flash로 그려 채운다.
   한 번에 176칸 너비만 그릴 수 있어(긴 쪽 208칸까지 6생성) 왼쪽부터 네 조각 — 둘째 조각부터는 앞 조각을 36칸 겹쳐 보게 한다(이음매 없게).
   맥락 그림 = 늘린 그림 전체(앞 조각을 그린 뒤 것). 토큰은 ~/.claude.json pixellab 설정에서 읽어 이 프로세스 안에서만 쓴다.
   python inpaint82.py [A B C]  →  ext_X.png (하늘 그대로 · 늘린 그림), log.txt"""
import os, sys, io, json, time, base64, threading, urllib.request
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(H, '..', '..', 'plx81', 'canyon_bg')
# 변형: 끼울 줄 INS · 끼울 줄 수 N · 부탁 글
V = {
 'A': (175, 96, 'Pixel art side-view canyon floor: flat red-orange dusty dirt ground continuing seamlessly in the same palette, shading and pixel texture as the surrounding ground, with only a few tiny scattered pebbles. No new big rocks, no water, no plants, no people.'),
 'B': (170, 60, 'Pixel art side-view canyon floor: large flat cracked red clay slab tiles continuing seamlessly in the same palette, shading, crack lines and pixel texture as the surrounding slabs. No new rocks, no plants, no people.'),
 'C': (165, 68, 'Pixel art side-view desert canyon floor: flat dusty orange sand and dirt ground continuing seamlessly in the same palette, shading and pixel texture, faint lighter dust patches and a few tiny pebbles. No new bushes, no big rocks, no people.'),
}
CH = [   # 넓이 · 높이는 4의 배수(Pro Flash)
 (0, 176, 0, 176), (140, 316, 176, 316), (280, 456, 316, 456), (352, 528, 456, 528)]   # (조각 x0, x1, 그릴 x0, x1)
PAD = 40, 5   # 조각 위아래 맥락 줄 · 그릴 칸 위아래 여유 줄
cfg = json.load(open(os.path.join(os.path.expanduser('~'), '.claude.json'), encoding='utf-8'))['mcpServers']['pixellab']
URL, AUTH = cfg['url'], cfg['headers']['Authorization']
LK = threading.Lock()
def log(s):
    l = time.strftime('[%H:%M:%S] ') + s; print(l, flush=True)
    with LK: open(os.path.join(H, 'log.txt'), 'a', encoding='utf-8').write(l + '\n')
class Mcp:
    def __init__(s): s.sid = None; s.rid = 1; s.rpc('initialize', {'protocolVersion': '2025-03-26', 'capabilities': {}, 'clientInfo': {'name': 'cy82', 'version': '1'}}); s.rpc('notifications/initialized', {}, True)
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
        try:
            r = urllib.request.urlopen(f'https://api.pixellab.ai/mcp/images/{jid}/download?index=0', timeout=120)
            return Image.open(io.BytesIO(r.read())).convert('RGBA')
        except urllib.error.HTTPError as e:
            if e.code != 423: raise
        time.sleep(8)
    raise RuntimeError('시간 초과')
def run(v):
    ins, n, desc = V[v]; im = Image.open(os.path.join(SRC, v + '.png')).convert('RGBA'); W, Hh = im.size
    cv = Image.new('RGBA', (W, Hh + n)); cv.paste(im.crop((0, 0, W, ins)), (0, 0)); cv.paste(im.crop((0, ins, W, Hh)), (0, ins + n))
    import numpy as np   # 빈 자리 = 그 위아래 땅 줄의 가운데 색 한 빛깔 (줄을 베껴 두면 픽셀랩이 그 무늬를 줄무늬로 되풀이했다)
    g = np.array(im)[ins - 12:ins + 12, :, :3].reshape(-1, 3); cv.paste(tuple(int(c) for c in np.median(g, 0)) + (255,), (0, ins, W, ins + n))
    out = os.path.join(H, f'ext_{v}.png'); mc = Mcp()
    sy0, sy1 = ins - PAD[0], ins + n + PAD[0]
    for k, (x0, x1, m0, m1) in enumerate(CH):
        src = cv.crop((x0, sy0, x1, sy1)); w, h = src.size
        mask = Image.new('RGB', (w, h), 0); mask.paste((255, 255, 255), (m0 - x0, PAD[0] - PAD[1], m1 - x0, PAD[0] + n + PAD[1]))
        args = {'description': desc, 'image_base64': b64(src), 'mask_image_base64': b64(mask), 'no_background': False, 'seed': 7 + k,
                'context_image': {'base64': b64(cv), 'usage_description': 'the full background scene this ground strip belongs to'}, 'bounding_box': {'x': x0, 'y': sy0, 'width': w, 'height': h}}
        for tr in range(3):
            try:
                res = mc.rpc('tools/call', {'name': 'inpaint_image_pro_flash', 'arguments': args})
                txt = '\n'.join(c.get('text', '') for c in res.get('content', []))
                import re; m = re.search(r'([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})', txt)
                if not m: raise RuntimeError('작업 번호 없음: ' + txt[:300])
                log(f'{v} 조각 {k} 보냄 {m.group(1)}'); got = fetch(m.group(1)); break
            except Exception as e:
                log(f'!! {v} 조각 {k} 실패 {tr + 1}: {str(e)[:200]}'); time.sleep(30)
        else: raise SystemExit(f'{v} 실패')
        if got.size != (w, h): log(f'{v} 조각 {k} 크기 {got.size}'); got = got.resize((w, h), Image.NEAREST)
        cv.paste(got.crop((m0 - x0, 0, m1 - x0, h)), (m0, sy0)); cv.save(out); log(f'{v} 조각 {k} 받음')
    log(f'{v} 끝 {cv.size}')
ths = [threading.Thread(target=run, args=(v,)) for v in (sys.argv[1:] or 'ABC')]
[t.start() for t in ths]; [t.join() for t in ths]
