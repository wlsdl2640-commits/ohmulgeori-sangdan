from PIL import Image
import sys
GY=int(sys.argv[1]) if len(sys.argv)>1 else 202
bg=Image.open('BG1/00.png').convert('RGBA')
def piece(k,h):
    im=Image.open(f'{k}/00.png').convert('RGBA'); im=im.crop(im.getbbox())
    w=round(im.width*h/im.height); return im.resize((w,h),Image.NEAREST)
gate=piece('GG1',176); wh=piece('WH3',150); el=piece('EY3',GY+6); wl=Image.open('WC/wl_clean.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); wl=wl.crop(wl.getbbox()); wl=wl.resize((round(wl.width*196/wl.height),196),Image.NEAREST)
print('gate',gate.size,'wh',wh.size,'el',el.size,'wl',wl.size)
x=4
bg.alpha_composite(gate,(x,GY-gate.height+4)); x+=gate.width+6
bg.alpha_composite(wh,(x,GY-wh.height+2)); xw=x; x+=wh.width+8
bg.alpha_composite(el,(x,GY-el.height+6)); x+=el.width+14
bg.alpha_composite(wl,(768-wl.width+18,GY-wl.height+6))
print('end x',x)
bg.save('WC/00.png'); bg.resize((bg.width*2,bg.height*2),Image.NEAREST).save('WC/x2.png')
