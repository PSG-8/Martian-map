from PIL import Image,ImageDraw,ImageFilter
import numpy as np
i=Image.open('n1.png');a=np.asarray(i).astype('f4').copy();H,W=a.shape[:2]
B=[(110,349),(150,349),(158,345),(170,340),(178,337),(188,333),(196,327),(204,324),(212,325),(250,325),(262,327),(290,330),(301,328),(318,300)]
ys=[b[0] for b in B];xs=[b[1] for b in B]
poly=[(240,110)]+[(x*1,y) for y,x in B]+[(240,318)]
S=4;m=Image.new('L',(W*S,H*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in poly],fill=255);m=np.asarray(m.resize((W,H),Image.LANCZOS)).astype('f4')/255
arm=a.copy();arm[...,3]*=m;Image.fromarray(arm.astype('uint8'),'RGBA').save('n4.png')
b=a.copy()
for y in range(110,300):
    e=np.interp(y,ys,xs);x0=int(e)+3
    top=y<186
    for x in range(230,x0):
        if y>=276 : continue
        if top or x<x0-17: b[y,x,3]=0
        else: b[y,x,:3]=a[y,x0+(x0-x)%6,:3]*.93; b[y,x,3]=a[y,x0,3]
bi=Image.fromarray(b.astype('uint8'),'RGBA');bi.save('n1b.png')
