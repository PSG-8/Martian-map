import sys; sys.argv=['x','out']
from comp import src
from PIL import Image
R='/home/user/Martian-map/'
import os,shutil
os.makedirs(R+'img/home',exist_ok=True)
def crop(n,box,size,path,fl=0,q=82):
    i=src(n,fl).crop([2*v for v in box]).resize(size,Image.LANCZOS);i.save(path,quality=q,method=6)
# app home cards 4:3 (640x480)
for name,n,b in (('kit',5,(240,215,920,725)),('loyalty',6,(290,230,950,725)),('doctor',7,(130,130,930,730)),('company',8,(180,190,1020,820)),('privacy',2,(150,90,950,690)),('cold',10,(330,315,970,795))): crop(n,b,(640,480),R+f'img/home/{name}.webp')
crop(9,(0,180,1536,820),(1600,667),R+'img/home/village.webp')
C=R+'company-site/assets/img/'
for k,fl in(('ar',0),('en',1)):
    for n,name in((9,'village'),(1,'visit'),(2,'result')): crop(n,(0,0,1536,864),(1920,1080),C+f'{name}-{k}.webp',fl)
for n,name,b in((11,'waiting',(0,60,1536,800)),(3,'elder',(0,110,1536,850)),(10,'lab',(0,60,1536,800)),(8,'workers',(0,124,1536,864)),(0,'arrival',(0,120,1536,860)),(7,'online',(0,100,1536,840))): crop(n,b,(1440,694),C+f'{name}.webp')
for f in os.listdir('out'): shutil.copy('out/'+f,R+'img/hero/'+f)
