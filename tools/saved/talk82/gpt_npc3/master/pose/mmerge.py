# 결과(out)를 지금 그림(state)의 (x0, y0)에 붙여 새 그림으로.  쓰기: python mmerge.py <state.png> <out.png> <x0> <y0> <new.png>
import sys
from PIL import Image
st = Image.open(sys.argv[1]).convert('RGBA'); o = Image.open(sys.argv[2]).convert('RGBA')
st.paste(o, (int(sys.argv[3]), int(sys.argv[4]))); st.save(sys.argv[5]); print(sys.argv[5])
