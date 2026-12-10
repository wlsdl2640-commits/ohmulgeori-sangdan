# 빌드 84 구역 그림 · 방 그림 → src/data-zone84.js (손으로 고치지 말 것)
#   python export_zone84.py <출력 js>
# 미궁도시 구역(pl_t1 + poly_t1 경계선) · 길드 본부 구역(pl_gz3 + idx_gz3) · 미궁탑 방 열하나 · 길드 방 여덟 · 이름표 리본(hub70/stay/np_NH)
import base64, io, json, os, sys
import numpy as np, cv2
from PIL import Image
from poly_t1 import P

H = os.path.dirname(os.path.abspath(__file__))
def webp(path_or_im, q=90, lossless=False):
    im = Image.open(path_or_im) if isinstance(path_or_im, str) else path_or_im
    b = io.BytesIO(); im.convert('RGB' if not lossless else 'RGBA').save(b, 'WEBP', quality=q, lossless=lossless, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def png(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

# 미궁도시 구역 번호판: 구역 차례대로 (k+1)*20 — 겹치면 앞 구역이 이긴다
CITY = ['mid_w', 'mid_e', 'out_w', 'out_e', 'bank_w', 'bank_e', 'plaza', 'tower', ('bridge', 'gate')]
im = cv2.imread(os.path.join(H, 'pl_t1.png')); h, w = im.shape[:2]; ix = np.zeros((h, w), np.uint8)
for k, key in enumerate(CITY):
    m = np.zeros((h, w), np.uint8)
    for q in (key if isinstance(key, tuple) else (key,)): cv2.fillPoly(m, [np.array(P[q], np.int32)], 255)
    ix[(m > 0) & (ix == 0)] = (k + 1) * 20
city_idx = Image.fromarray(ix).convert('RGB')
guild_idx = Image.open(os.path.join(H, 'idx_gz3.png')).convert('RGB')

ROOMS = {
    't_lobby': 'tower/pl_lobby.png', 't_smithy': 'tower/pl_r_smithy.png', 't_library': 'tower/pl_r_library.png', 't_temple': 'tower/pl_r_temple.png',
    't_tower': 'tower/pl_r_magetower.png', 't_office': 'tower/pl_r_office.png', 't_air': 'tower/pl_r_airfield.png', 't_store': 'tower/pl_r_store.png',
    't_dock': 'tower/pl_r_dock.png', 't_lift': 'tower/pl_r_liftroom.png', 't_depart': 'tower/pl_dep.png',
    'g_store': 'guild/pl_g_store.png', 'g_hall': 'guild/pl_g_hall.png', 'g_kitchen': 'guild/pl_g_kitchen.png', 'g_alch': 'guild/pl_g_alch.png',
    'g_train': 'guild/pl_g_train.png', 'g_pen': 'guild/pl_g_pen.png', 'g_farm': 'guild/pl_g_farm.png', 'g_stable': 'guild/pl_g_stable.png',
    'k_branch': 'gul/pl_k_branch.png', 'k_store': 'gul/pl_k_store.png', 'k_warp': 'gul/pl_k_warp.png', 'k_gate': 'gul/pl_k_gate.png',
    'k_smithy': 'gul/pl_k_smithy.png', 'k_inn': 'gul/pl_k_inn.png', 'k_market': 'gul/pl_k_market.png', 'k_lift': 'gul/pl_k_lift.png',
    'c_map': 'city/pl_c_map.png', 'c_hall': 'city/pl_c_hall.png', 'c_garage': 'city/pl_c_garage.png', 'c_notice': 'city/pl_c_notice.png', 'c_gate': 'city/pl_c_gate.png'}
out = {
    'city': webp(os.path.join(H, 'pl_t1.png')), 'guild': webp(os.path.join(H, 'pl_gz3.png')),
    'cityIdx': png(city_idx), 'guildIdx': png(guild_idx),
    'gul': webp(os.path.join(H, '..', 'hub70', 'stay', 'city.png')), 'gulc': webp(os.path.join(H, '..', 'hub70', 'stay', 'cargo.png')),
    'gulIdx': png(Image.open(os.path.join(H, 'gul', 'idx_city.png')).convert('RGB')), 'gulcIdx': png(Image.open(os.path.join(H, 'gul', 'idx_cargo.png')).convert('RGB')),
    'rib': png(Image.open(os.path.join(H, '..', 'hub70', 'stay', 'np_NH.png')))}
rooms = {k: webp(os.path.join(H, v)) for k, v in ROOMS.items()}
js = ('/* 빌드 84 구역 그림 · 방 그림 — tools/saved/zone83/export_zone84.py로 뽑는다 (손으로 고치지 말 것) */\n'
      'const ZONE84_IMG = ' + json.dumps(out) + ';\n'
      'const ROOM84 = ' + json.dumps(rooms) + ';\n')
open(sys.argv[1], 'w', encoding='utf-8').write(js)
print(len(js) // 1024, 'KB')
