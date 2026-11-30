# 도시 구역 건물 가림: rings.py의 CITY 손 다각형을 씨앗으로 GrabCut(INIT_WITH_MASK) → mask/city_<i>.png
import cv2, numpy as np
src=open('mask/rings.py',encoding='utf-8').read(); CITY=eval(src.split('CITY=')[1].split('\nNM=')[0])
im=cv2.imread('MZ3/00.png'); H,W=im.shape[:2]
for i,poly in enumerate(CITY):
  pm=np.zeros((H,W),np.uint8); cv2.fillPoly(pm,[np.array(poly,np.int32)],255)
  m=np.full((H,W),cv2.GC_BGD,np.uint8); m[cv2.dilate(pm,np.ones((15,15),np.uint8))>0]=cv2.GC_PR_BGD
  m[pm>0]=cv2.GC_PR_FGD; m[cv2.erode(pm,np.ones((21,21),np.uint8))>0]=cv2.GC_FGD
  cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
  mm=np.where((m==1)|(m==3),255,0).astype(np.uint8); mm=cv2.morphologyEx(mm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
  n,lab,st,_=cv2.connectedComponentsWithStats(mm); mm=np.where(lab==1+np.argmax(st[1:,4]),255,0).astype(np.uint8)
  cv2.imwrite(f'mask/city_{i}.png',cv2.morphologyEx(mm,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)))
