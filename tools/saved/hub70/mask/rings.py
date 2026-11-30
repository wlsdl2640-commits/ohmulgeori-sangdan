# 건물 모양 테두리: 도시는 손으로 짚은 다각형, 화물은 GrabCut 가림 → ring/cut 그림 + 칸 정보(json)
import cv2, numpy as np, json, sys
OUT=sys.argv[1]
CITY=[[(0,132),(60,126),(75,140),(130,138),(165,128),(215,170),(255,215),(292,240),(296,332),(0,332)],
 [(240,122),(255,78),(270,96),(300,82),(318,96),(345,84),(366,96),(382,90),(406,118),(406,150),(420,166),(420,232),(250,232),(240,182)],
 [(504,192),(528,156),(545,166),(560,158),(582,186),(582,216),(576,242),(510,242),(504,216)],
 [(598,190),(616,160),(640,174),(660,148),(688,158),(688,252),(598,252)]]
NM={'city':['교역 광장','모험가 협회 지부','여관','대장간'],'cargo':['워프게이트','협회 창고','화물 엘리베이터','성문']}
info={}
for z,k in [('city','MZ3'),('cargo','CW1')]:
  im=cv2.imread(f'{k}/00.png',cv2.IMREAD_UNCHANGED); H,W=im.shape[:2]; info[z]=[]
  for i in range(4):
    m=cv2.imread(f'mask/{z}_{i}.png',0)  # 도시 = city_refine.py(손 다각형 씨앗 GrabCut), 화물 = grab.py
    k3=np.ones((3,3),np.uint8)
    in1=m-cv2.erode(m,k3); out1=cv2.dilate(m,k3)-m; out2=cv2.dilate(m,k3,iterations=2)-cv2.dilate(m,k3)
    ringA=np.zeros((H,W,4),np.uint8); ringA[out2>0]=(18,36,58,255); ringA[out1>0]=(74,182,232,255); ringA[in1>0]=(176,241,255,255)   # BGRA: 금빛
    ringC=np.zeros((H,W,4),np.uint8); ringC[(out1>0)|(out2>0)|(in1>0)]=(10,14,20,255)
    cut=np.zeros((H,W,4),np.uint8); cut[...,:3]=im[...,:3]; cut[...,3]=m
    cv2.imwrite(f'{OUT}/ra_{z}{i}.png',ringA); cv2.imwrite(f'{OUT}/rc_{z}{i}.png',ringC); cv2.imwrite(f'{OUT}/cut_{z}{i}.png',cut)
    ys,xs=np.where(m>0); info[z].append({'n':NM[z][i],'r':[int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1]})
json.dump(info,open(f'{OUT}/spots.json','w',encoding='utf-8'),ensure_ascii=False)
print(info)
