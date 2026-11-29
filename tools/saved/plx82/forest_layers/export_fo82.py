"""숲 풍경 넷의 늘린 땅 겹 → src/data-fo82.js (손으로 고치지 말 것 — 이 스크립트로 다시 뽑는다)
   python export_fo82.py <src/data-fo82.js>
   data-hd70.js의 gr 그림을 ext_<id>.png(extend82.py — 길 가운데에 52줄)로 바꾸고, 땅이 52줄(논리 26칸) 길어진 만큼 back · mid · gr를 모두 26칸 올린다(맨 아래는 그대로 200).
   WALK = 걸을 수 있는 땅 띠 [위, 아래] (넓어진 흙길 위 끝 ~ 앞 풀 — 게임 창에서 보고 정함)"""
import os, sys, io, base64, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); UP = 26
WALK = {'forest': [126, 182], 'deep': [126, 182], 'wtbase': [130, 180], 'rootcave': [126, 182]}
def url(im):
    b = io.BytesIO(); im.quantize(colors=255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()   # 255색 팔레트 (원래 그림처럼 — RGBA 그대로면 네 배 크다)
D = {id: url(Image.open(os.path.join(H, f'ext_{id}.png')).convert('RGBA')) for id in WALK}
js = ('/* 빌드 82: 숲 풍경 넷(원시림 · 깊은 숲 · 세계수 밑동 · 뿌리굴)의 흙길을 넓힌 땅 겹 — tools/saved/plx82/forest_layers/export_fo82.py로 뽑는다, 손으로 고치지 말 것.\n'
      '   data-hd70.js 다음 · hd80.js(hdLoad) 앞. 걸을 땅 띠는 canyon82.js가 HD_BG_WALK에 넣는다 */\n'
      'const FO82_GR = ' + json.dumps(D, separators=(',', ':')) + ', FO82_UP = ' + str(UP) + ', FO82_WALK = ' + json.dumps(WALK) + ';\n'
      'for (const id in FO82_GR) { const B = HD70_DATA.bg[id]; if (!B) continue; B.gr.url = FO82_GR[id]; for (const k of [\'back\', \'mid\', \'gr\']) if (B[k]) B[k].y -= FO82_UP; }\n')
open(sys.argv[1], 'w', encoding='utf-8', newline='\n').write(js); print('size', len(js) // 1024, 'KB')
