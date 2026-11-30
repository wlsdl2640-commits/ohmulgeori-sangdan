# EB3 왼쪽 승강로가 칸 아래에서 비스듬히 기운 것을 곧게: 기운 철골을 지우고 칸 위의 곧은 철골을 아래로 이어 붙인다.
from PIL import Image
import numpy as np
im=np.array(Image.open('EB3/00.png').convert('RGBA'))
out=im.copy()
tile=im[60:130,72:115].copy()          # 칸 위 곧은 철골(70줄 한 마디)
bright=im[:,:,:3].min(axis=2)>165       # 흰 증기
# 기운 철골 지우기
for y in range(206,505):
    x0,x1=(58,136) if y<425 else (86,136)
    for x in range(x0,x1):
        if not bright[y,x]: out[y,x,3]=0
# 곧은 철골을 칸 밑부터 받침까지 깔기(뒤에)
lay=np.zeros_like(im)
y=206
while y<505:
    h=min(70,505-y); lay[y:y+h,72:115]=tile[:h]; y+=h
L=Image.fromarray(lay); O=Image.fromarray(out)
L.alpha_composite(O); L.save('EB4/00.png')
b=Image.new('RGBA',L.size,(255,0,255,255)); b.alpha_composite(L); b.crop((0,100,240,560)).resize((480,920),Image.NEAREST).save('WC/eb4_left.png')
