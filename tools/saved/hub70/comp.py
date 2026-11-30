from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
g=Image.open('WG1/00.png').convert('RGBA'); a=np.array(g).astype(int)
r,gg,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
m=(b>r+40)&(b>120)&(al>0)
m=ndimage.binary_closing(m,iterations=3); m=ndimage.binary_fill_holes(m)
lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1)); m=lab==(np.argmax(sizes)+1)
ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
print('mask bbox',x0,y0,x1,y1,m.sum())
outs=[]
for p in range(1,7):
  row=[]
  for i in range(4):
    t=Image.open(f'P{p}/0{i}.png').convert('RGBA').resize((x1-x0,y1-y0),Image.NEAREST)
    c=g.copy(); tt=np.array(c); tn=np.array(t)
    sub=m[y0:y1,x0:x1]; reg=tt[y0:y1,x0:x1]; reg[sub]=tn[sub]; reg[sub,3]=255; tt[y0:y1,x0:x1]=reg
    row.append(Image.fromarray(tt.astype('uint8')))
  outs.append(row)
W,H=g.size; S=1; pad=8; lab_h=14
sheet=Image.new('RGB',(4*(W+pad)+pad,6*(H+pad+lab_h)+pad),(70,58,48)); d=ImageDraw.Draw(sheet)
for p,row in enumerate(outs):
  for i,im in enumerate(row):
    x=pad+i*(W+pad); y=pad+p*(H+pad+lab_h)
    d.text((x,y),f'P{p+1}-{i+1}',fill=(240,220,180)); sheet.paste(im,(x,y+lab_h),im)
sheet.save('sheet_P.png'); print(sheet.size)
# EL sheet
ims=[Image.open(f'EL{k}/00.png').convert('RGBA') for k in range(1,5)]
me=Image.open('ME3/00.png').convert('RGBA').resize((128*2,128*2),Image.NEAREST)
w=sum(i.width for i in ims)+me.width+pad*6; h=max(i.height for i in ims)+lab_h+pad*2
s2=Image.new('RGB',(w,h),(70,58,48)); d=ImageDraw.Draw(s2); x=pad
for k,im in enumerate(ims):
  d.text((x,pad),f'EL{k+1}',fill=(240,220,180)); s2.paste(im,(x,pad+lab_h),im); x+=im.width+pad
d.text((x,pad),'ME3-1 (ref)',fill=(240,220,180)); s2.paste(me,(x,h-me.height-pad),me)
s2=s2.resize((s2.width*2,s2.height*2),Image.NEAREST); s2.save('sheet_EL.png'); print(s2.size)
