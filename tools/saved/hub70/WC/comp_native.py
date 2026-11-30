from PIL import Image
# 모든 조각을 원래 픽셀 크기(1:1)로 — 줄이지 않는다. 배경만 정수 2배.
bg=Image.open('BG1/00.png').convert('RGBA'); bg=bg.resize((bg.width*2,bg.height*2),Image.NEAREST)
GY=450  # 둘째 줄무늬에 세워 위로 공간을 더(승강기 칸이 잘리지 않게)
def piece(k):
    im=Image.open(f'{k}/00.png').convert('RGBA'); return im.crop(im.getbbox())
gate=piece('GG1'); wh=piece('WH3'); el=piece('EK')  # ring.py — 둥근 기둥 둘레 8승강로, 같은 칸(CS3)
wl=piece('WN2')  # 다시 그린 큰 성벽(망루 왼쪽, 성벽이 오른쪽 끝으로)
x=10
bg.alpha_composite(gate,(x,GY-gate.height+8)); x+=gate.width+10
bg.alpha_composite(wh,(x,GY-wh.height+4)); x+=wh.width+6
bg.alpha_composite(el,(x,GY-el.height+10)); x+=el.width
WX=bg.width-wl.width+120  # 오른쪽으로 밀어 끝이 화면 밖으로
bg.alpha_composite(wl,(WX,GY-wl.height+10))
print('gate',gate.size,'wh',wh.size,'el',el.size,'wl',wl.size,'el end',x,'wall start',WX)
bg.save('WC/native.png')
