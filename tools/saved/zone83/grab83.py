# 구역 그림 건물 가림(GrabCut) + 테두리(금빛 ra · 흰 rw) + 잘라낸 건물(cut) + spots.json — hub70/mask/grab.py · rings.py와 같은 길
import cv2, numpy as np, json, sys, os
SRC=sys.argv[1]; OUT=sys.argv[2]
Z={
 'tower':('zone_T1.png',[('대장간',(18,138,140,352)),('도서관',(136,150,268,342)),('모험가 협회',(266,136,456,344)),('대성당',(456,48,604,358)),('마탑',(606,68,688,326))]),
 'tower2':('zone_T2.png',[('대장간',(0,196,180,370)),('도서관',(104,64,272,200)),('모험가 협회',(318,180,516,320)),('대성당',(500,30,664,186)),('마탑',(612,130,688,384))]),
 'guild':('zone_G2.png',[('비행장',(38,162,192,330)),('창고',(194,150,330,244)),('길드 본부',(318,92,462,244)),('주방',(452,104,546,214)),('연금술 연구실',(552,128,642,214)),('훈련소',(130,252,312,342)),('사육장',(330,278,442,350)),('재배소',(414,252,552,368)),('마구간',(540,200,682,302))]),
}
info={}
POLY={'비행장':[(46,214),(86,172),(132,172),(150,194),(172,204),(190,222),(190,262),(152,268),(142,322),(56,322),(52,270),(46,250)],'대성당':[(510,46),(518,96),(530,140),(546,156),(566,180),(600,214),(611,232),(611,328),(594,332),(594,356),(462,356),(459,322),(458,226),(470,220),(480,152),(494,140),(502,96)],'대장간':[(22,148),(72,146),(76,176),(108,174),(130,160),(136,172),(136,350),(22,350)],'연금술 연구실':[(560,138),(578,128),(604,126),(630,140),(640,160),(640,208),(556,208)],'창고':[(196,186),(222,152),(300,152),(328,178),(328,242),(196,242)],'주방':[(455,142),(470,116),(498,116),(503,102),(516,102),(520,128),(545,148),(545,212),(455,212)]}
for z,(f,rs) in Z.items():
  im=cv2.imread(os.path.join(SRC,f)); H,W=im.shape[:2]; info[z]={'src':f,'spots':[]}
  prev=(im//3).copy()
  for i,(nm,(x0,y0,x1,y1)) in enumerate(rs):
    if nm in POLY:
      mm=np.zeros((H,W),np.uint8); cv2.fillPoly(mm,[np.array(POLY[nm],np.int32)],255)
    else:
     m=np.zeros((H,W),np.uint8); bg=np.zeros((1,65)); fg=np.zeros((1,65))
     cv2.grabCut(im,m,(max(1,x0+2),max(1,y0+2),min(W-2,x1-2)-max(1,x0+2),min(H-2,y1-2)-max(1,y0+2)),bg,fg,6,cv2.GC_INIT_WITH_RECT)
     mm=np.where((m==1)|(m==3),255,0).astype(np.uint8)
     mm=cv2.morphologyEx(mm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
     n,lab,st,_=cv2.connectedComponentsWithStats(mm)
     if n>1:
       big=1+np.argmax(st[1:,4]); keep=np.zeros_like(mm)
       for j in range(1,n):
         if st[j,4]>st[big,4]*0.08: keep[lab==j]=255
       mm=keep
     mm=cv2.morphologyEx(mm,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
     if mm.sum()==0: print('EMPTY',z,nm); mm[y0:y1,x0:x1]=255
    # 테두리가 그림 밖으로 안 나가게 가장자리 한 칸 비움
    k3=np.ones((3,3),np.uint8)
    in1=mm-cv2.erode(mm,k3); out1=cv2.dilate(mm,k3)-mm; out2=cv2.dilate(mm,k3,iterations=2)-cv2.dilate(mm,k3)
    ra=np.zeros((H,W,4),np.uint8); ra[out2>0]=(18,36,58,255); ra[out1>0]=(74,182,232,255); ra[in1>0]=(176,241,255,255)
    rw=np.zeros((H,W,4),np.uint8); rw[out2>0]=(46,40,40,255); rw[out1>0]=(200,194,192,255); rw[in1>0]=(238,235,234,255)
    cut=np.zeros((H,W,4),np.uint8); cut[...,:3]=im; cut[...,3]=mm
    for k,a in (('ra',ra),('rw',rw),('cut',cut)): cv2.imwrite(f'{OUT}/{k}_{z}{i}.png',a)
    ys,xs=np.where(mm>0); info[z]['spots'].append({'n':nm,'r':[int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1]})
    prev[mm>0]=im[mm>0]
    for c,a in ((out1>0,(232,182,74)),(in1>0,(255,241,176))): prev[c]=a[::-1]
  cv2.imwrite(f'{OUT}/prev_{z}.png',cv2.resize(prev,(W*2,H*2),interpolation=cv2.INTER_NEAREST))
json.dump(info,open(f'{OUT}/spots.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
