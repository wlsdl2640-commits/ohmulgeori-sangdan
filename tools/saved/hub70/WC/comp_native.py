from PIL import Image
# 모든 조각을 원래 픽셀 크기(1:1)로 — 줄이지 않는다. 배경만 정수 2배.
bg=Image.open('BG1/00.png').convert('RGBA'); bg=bg.resize((bg.width*2,bg.height*2),Image.NEAREST)
GY=404  # 바닥 줄(BG1 202 × 2)
def piece(k):
    im=Image.open(f'{k}/00.png').convert('RGBA'); return im.crop(im.getbbox())
gate=piece('GG1'); wh=piece('WH3'); el=piece('EY3')
wl=Image.open('WC/wl_clean.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); wl=wl.crop(wl.getbbox())
x=10
bg.alpha_composite(gate,(x,GY-gate.height+8)); x+=gate.width+16
bg.alpha_composite(wh,(x,GY-wh.height+4)); x+=wh.width+20
bg.alpha_composite(el,(x,GY-el.height+12)); x+=el.width
bg.alpha_composite(wl,(bg.width-wl.width+30,GY-wl.height+12))
print('gate',gate.size,'wh',wh.size,'el',el.size,'wl',wl.size,'el end',x,'wall start',bg.width-wl.width+30)
bg.save('WC/native.png')
