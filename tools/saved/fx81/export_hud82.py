"""빌드 82: 버프 스킬 머리 위 아이콘 (11-25 대표님 「버프 스킬은 전부 머리 위에 관련 아이콘이 나왔다 사라지게」) → src/data-hud82.js (손으로 고치지 말 것)
   python export_hud82.py <src/data-hud82.js>
   그림 = war_v2/fx4/buffhud.py badge(아이콘 34×40 + 모서리 깎기 + 어두운 테 + 아래 꼬리) · 도발은 키트 진홍 「!」(도발 v4). view.js가 시전할 때 머리 위에 솟아 숨 쉬다 옅어지게 그린다(fx81.js hud82Draw)."""
import os, sys, io, base64, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(H, '..', 'gpt70', 'pixellab72', 'war_v2', 'fx4')
MAP = {'ironwall': 'ironwall', 'ironskin': 'ironskin', 'resolve': 'resolve', 'warcry': 'warcry', 'berserk': 'berserk', 'guardian': 'guardian',
       'shout': 'shout', 'medkit': 'medkit', 'shieldbag': 'shieldbag', 'taunt': '!'}
cwd = os.getcwd(); os.chdir(W); sys.path.insert(0, W); import buffhud as BH
D = {}
for sid, k in MAP.items():
    im = Image.open('excl_b2big_crimson.png').convert('RGBA') if k == '!' else BH.badge(k)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); D[sid] = {'w': im.width, 'h': im.height, 'url': 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()}
os.chdir(cwd)
js = '/* 빌드 82: 버프 스킬 머리 위 아이콘 — tools/saved/fx81/export_hud82.py로 뽑는다, 손으로 고치지 말 것 */\nconst HUD82_DATA = ' + json.dumps(D, separators=(',', ':')) + ';\n'
open(sys.argv[1], 'w', encoding='utf-8', newline='\n').write(js); print(len(D), 'icons', len(js) // 1024, 'KB')
