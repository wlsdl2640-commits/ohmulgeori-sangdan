# 로렌츠 8 장갑 다시 붙이기 — 엄지 끝 잘림 고침(옮길 자리 넓힘 · 큰 조각 모두)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A=np.asarray(Image.open('lorenz/cut/gpt_8.png').convert('RGBA')).astype(float)
B=np.asarray(Image.open('lorenz8/cut/gpt_1.png').convert('RGBA')).astype(float)
x0,x1,y0,y1=320,602,400,790
d=np.abs(A-B)[...,:3].sum(2)
m=np.zeros(d.shape,bool); m[y0:y1,x0:x1]=d[y0:y1,x0:x1]>40
m=nd.binary_closing(m,iterations=4)
m=nd.binary_fill_holes(m)
lab,n=nd.label(m); sz=nd.sum(m,lab,range(1,n+1))
keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>300])
keep=nd.binary_dilation(keep,iterations=3)
keep[:y0]=0; keep[y1:]=0; keep[:,:x0]=0
# 색은 원본(장갑 자리 평균 · 퍼짐)에 맞춤 — 코덱스 장갑이 더 밝다
g=keep&(B[...,3]>200)&(A[...,3]>200)
C=B.copy()
for c in range(3):
    ma,sa=A[...,c][g].mean(),A[...,c][g].std(); mb,sb=B[...,c][g].mean(),B[...,c][g].std()
    C[...,c]=np.clip((B[...,c]-mb)*(sa/sb)+ma,0,255)
O=A.copy(); O[keep]=C[keep]
Image.fromarray(O.astype(np.uint8)).save('lorenz8/fixed8.png')
print(n, sorted(sz)[-5:], keep.sum())
