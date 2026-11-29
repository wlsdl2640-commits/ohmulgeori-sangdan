"""raw2_X.png(seam82.py가 이음을 다시 그린 것) → ext_X.png. 맨 왼쪽 한 칸은 둘째 칸을 베낀다(조각 0 끝의 푸른 줄).
   색 맞추기(넓게 흐린 밝기를 위아래 땅에 맞춰 바꾸기)는 해 봤으나 물웅덩이 · 젖은 흙에 끌려 회색 얼룩이 생겨 뺐다 — 이음을 다시 그린 것만으로 자국이 거의 없다.
   python tone82.py"""
import os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for v in 'ABC':
    a = np.array(Image.open(os.path.join(H, f'raw2_{v}.png')).convert('RGBA')); a[:, 0] = a[:, 1]
    Image.fromarray(a).save(os.path.join(H, f'ext_{v}.png')); print(v, 'ok')
