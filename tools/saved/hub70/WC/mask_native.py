# 화물 구역(native.png) 건물 테두리 — 조각을 붙인 자리 그대로, 조각의 투명도로 모양을 딴다(GrabCut 대신 정확)
# 뒤에 붙인 조각에 가린 부분은 빼고, 구멍은 메워 바깥 윤곽만. 띠 두께 2px(배경 2배와 맞춤).
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as nd
OUT=sys.argv[1]
bg=Image.open('BG1/00.png').convert('RGBA'); W,H=bg.width*2,bg.height*2
GY=450
def piece(k):
    im=Image.open(f'{k}/00.png').convert('RGBA'); return im.crop(im.getbbox())
gate=piece('GG1'); wh=piece('WH3'); el=piece('EK'); wl=piece('WN2')
pos=[]; x=10
pos.append((gate,(x,GY-gate.height+8))); x+=gate.width+10
pos.append((wh,(x,GY-wh.height+4))); x+=wh.width+6
pos.append((el,(x,GY-el.height+10)))
pos.append((wl,(W-wl.width+120,GY-wl.height+10)))
full=[]
for im,(px,py) in pos:
    a=np.zeros((H,W),bool); al=np.array(im)[...,3]>40
    ys,xs=np.nonzero(al); ys=ys+py; xs=xs+px; k=(xs>=0)&(xs<W)&(ys>=0)&(ys<H)
    a[ys[k],xs[k]]=True; full.append(a)
NM=['워프게이트','협회 창고','화물 엘리베이터','성문']
src=Image.open('WC/native.png').convert('RGBA'); S=np.array(src)
info=[]; sq=np.ones((3,3),bool)
for i,a in enumerate(full):
    m=a.copy()
    for b in full[i+1:]: m&=~b          # 뒤 조각에 가린 곳 빼기
    lab,n=nd.label(m,sq); sz=nd.sum(m,lab,range(1,n+1))
    m=np.isin(lab,1+np.nonzero(sz>=sz.max()*0.02)[0])   # 부스러기 빼기
    m=nd.binary_closing(m,sq,iterations=2); m=nd.binary_fill_holes(m)
    d1=nd.binary_dilation(m,sq,2); d2=nd.binary_dilation(m,sq,4); e1=m&~nd.binary_erosion(m,sq,2)
    ra=np.zeros((H,W,4),np.uint8); ra[d2&~d1]=(58,36,18,255); ra[d1&~m]=(232,182,74,255); ra[e1]=(255,241,176,255)
    rc=np.zeros((H,W,4),np.uint8); rc[d2&~m|e1]=(20,14,10,255)
    cut=S.copy(); cut[...,3]=np.where(m,255,0)
    Image.fromarray(ra).save(f'{OUT}/ra_cargo{i}.png'); Image.fromarray(rc).save(f'{OUT}/rc_cargo{i}.png'); Image.fromarray(cut).save(f'{OUT}/cut_cargo{i}.png')
    ys,xs=np.nonzero(m); info.append({'n':NM[i],'r':[int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1]})
src.save(f'{OUT}/cargo.png')
print(json.dumps(info,ensure_ascii=False))
