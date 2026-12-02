# 한 번의 부분 다시 그리기 준비: 지금 그림(state)에서 원본 칸(src) · 마스크(mask) · 주변 참고(ctx)를 만들고 bbox를 찍는다.
# 쓰기: python mpass.py <state.png> <tag> <x0> <y0> <w> <h> '<[[x0,y0,x1,y1],...]>'   (좌표는 캔버스 기준, 사각형은 양끝 포함)
import sys, json
import numpy as np
from PIL import Image, ImageDraw
state, tag = sys.argv[1], sys.argv[2]
x0, y0, w, h = map(int, sys.argv[3:7]); rects = json.loads(sys.argv[7])
im = Image.open(state).convert('RGBA'); CW, CH = im.size
im.crop((x0, y0, x0 + w, y0 + h)).save(f'{tag}_src.png')
m = Image.new('RGB', (w, h), (0, 0, 0)); d = ImageDraw.Draw(m)
for (a, b, c, e) in rects: d.rectangle([a - x0, b - y0, c - x0, e - y0], fill=(255, 255, 255))
m.save(f'{tag}_mask.png')
# 주변 참고: 원본 칸을 가운데 두고 3배 안, 캔버스 안으로
cw, ch = min(CW, 3 * w), min(CH, 3 * h)
cx0 = max(0, min(CW - cw, x0 + w // 2 - cw // 2)); cy0 = max(0, min(CH - ch, y0 + h // 2 - ch // 2))
im.crop((cx0, cy0, cx0 + cw, cy0 + ch)).save(f'{tag}_ctx.png')
a = np.array(m)[..., 0] == 255
pv = im.crop((x0, y0, x0 + w, y0 + h)); od = np.zeros((h, w, 4), np.uint8); od[a] = (0, 255, 255, 90); pv.alpha_composite(Image.fromarray(od))
bg = Image.new('RGBA', pv.size, (46, 40, 36, 255)); bg.alpha_composite(pv)
bg.resize((w * 2, h * 2), Image.NEAREST).save(f'C:/Users/wlsdl/AppData/Local/Temp/claude/bf0cecbd3cd9607d/7c79a6ea-5ef1-47ef-8d7e-b2f3accec304/scratchpad/grip/{tag}_view.png')
print(json.dumps({'tag': tag, 'mask_px': int(a.sum()), 'bbox': {'x': x0 - cx0, 'y': y0 - cy0, 'width': w, 'height': h}, 'ctx': [cw, ch]}))
