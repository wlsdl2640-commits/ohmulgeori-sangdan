# 건물 모양 가림 그림: 칸(rect) 안에서 GrabCut으로 건물만 → mask/<zone>_<i>.png
import cv2, numpy as np, json, sys
SP={'city':('MZ3',[(0,124,296,332),(244,84,420,232),(500,152,582,240),(596,150,688,252)]),
    'cargo':('CW1',[(40,92,262,312),(246,70,350,290),(352,20,540,306),(544,92,688,312)])}
for z,(k,rs) in SP.items():
  im=cv2.imread(f'{k}/00.png'); H,W=im.shape[:2]
  prev=np.zeros((H,W,3),np.uint8); prev[:]=im//3
  for i,(x0,y0,x1,y1) in enumerate(rs):
    m=np.zeros((H,W),np.uint8); bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    r=(x0+2,y0+2,x1-x0-4,y1-y0-4)
    cv2.grabCut(im,m,r,bg,fg,6,cv2.GC_INIT_WITH_RECT)
    mm=np.where((m==1)|(m==3),255,0).astype(np.uint8)
    mm=cv2.morphologyEx(mm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(mm)
    if n>1:
      big=1+np.argmax(st[1:,4]); keep=np.zeros_like(mm)
      for j in range(1,n):
        if st[j,4]>st[big,4]*0.08: keep[lab==j]=255
      mm=keep
    mm=cv2.morphologyEx(mm,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    cv2.imwrite(f'mask/{z}_{i}.png',mm)
    prev[mm>0]=im[mm>0]
  cv2.imwrite(f'mask/prev_{z}.png',cv2.resize(prev,(W*2,H*2),interpolation=cv2.INTER_NEAREST))
