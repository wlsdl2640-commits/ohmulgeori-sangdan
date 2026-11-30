# 둥근 기둥 둘레 8승강로 — 칸은 모두 같은 그림(CS3) · 크기 같음. 조각은 ER3에서, 줄이지 않고 붙인다.
from PIL import Image, ImageEnhance
import numpy as np, math
er=Image.open('ER3/00.png').convert('RGBA')
cage=Image.open('CS3/00.png').convert('RGBA'); cage=cage.crop(cage.getbbox())
W,H=520,600; C=W//2; R=158; FLOOR=500
out=Image.new('RGBA',(W,H),(0,0,0,0))
def dark(im,f):
    a=np.array(im).astype(float); a[:,:,:3]*=f; return Image.fromarray(a.clip(0,255).astype('uint8'))
tile=er.crop((78,30,111,130))
def lattice(x,f=1.0,y1=FLOOR):
    t=dark(tile,f) if f<1 else tile
    y=0
    while y<y1:
        h=min(t.height,y1-y); out.alpha_composite(t.crop((0,0,t.width,h)),(int(x-t.width/2),y)); y+=h
crates=er.crop((55,160,122,207)); crates2=er.crop((330,228,400,268))
def cagep(x,ytop,f=1.0,stuff=None):
    c=cage.copy()
    if stuff is not None:
        c.alpha_composite(stuff,((c.width-stuff.width)//2, c.height-stuff.height-12))
    if f<1: c=dark(c,f)
    out.alpha_composite(c,(int(x-c.width/2),ytop))
xs=lambda th: C+R*math.sin(math.radians(th))
# 1) 뒤 승강로(±135) — 기둥 뒤, 어둡게
for th,y in ((135,40),(-135,190)):
    lattice(xs(th),0.55); cagep(xs(th),y,0.55,crates)
# 2) 옆 승강로(±90)
for th,y in ((90,250),(-90,70)):
    lattice(xs(th),0.75); cagep(xs(th),y,0.75,crates2 if th>0 else crates)
# 3) 기둥
pil=er.crop((148,24,302,470)); out.alpha_composite(pil,(C-pil.width//2,0))
# 4) 앞 사선 승강로(±45)
for th,y in ((45,120),(-45,300)):
    lattice(xs(th)); cagep(xs(th),y,1.0,crates if th>0 else crates2)
# 5) 앞 가운데 승강로 — 바닥에 도착, 빈 마차
lattice(C)
wagon=er.crop((186,440,262,492))
cagep(C,FLOOR-cage.height+4,1.0,wagon)
# 6) 받침 · 엔진 · 증기(앞)
base=er.crop((0,492,448,530)); out.alpha_composite(base,(C-224,FLOOR-8))
def eng(box,clear,body_y):
    # ER3 엔진 조각 — 우리 승강로와 겹치지 않는 ER3 철골(clear 열)만 몸통 위에서 지운다
    im=er.crop(box); a=np.array(im)
    br=a[:,:,:3].min(axis=2)>165
    for yy in range(a.shape[0]):
        if yy+box[1]<body_y:
            for x0,x1 in clear: a[yy,x0:x1][~br[yy,x0:x1],3]=0
    return Image.fromarray(a)
engL=eng((0,320,140,500),[(20,62)],455); engR=eng((318,320,448,500),[(66,108)],455)
out.alpha_composite(engL,(C-224-30,FLOOR-180+8)); out.alpha_composite(engR,(C+224-130+30,FLOOR-180+8))
out.save('EK/00.png')
b=Image.new('RGBA',out.size,(60,60,70,255)); b.alpha_composite(out); b.resize((W*2,H*2),Image.NEAREST).save('WC/ek_x2.png')
