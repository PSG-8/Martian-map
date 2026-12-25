import os,sys
from PIL import Image,ImageOps,ImageFilter
import numpy as np
from concurrent.futures import ProcessPoolExecutor
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
# n: (stretch from x, desktop crop top, phone x0, phone width, phone focus top, phone top colour)
P={0:(1065,60,56,780,215,(13,26,64)),1:(900,115,0,910,130,(238,226,205)),2:(1060,85,60,900,115,(44,56,96)),3:(1000,140,10,890,190,(222,190,146)),4:(960,20,100,880,50,(120,128,180)),
   5:(950,110,200,780,225,(158,178,196)),6:(1010,70,180,820,130,(84,54,28)),7:(960,110,90,860,150,(78,108,104)),8:(1000,168,75,860,200,(172,200,224))}
def src(n,flip):
    i=Image.open(f's{n}.png').convert('RGB').resize((3072,1728),Image.LANCZOS)
    if flip:i=ImageOps.mirror(i)
    f=f'L{n}{"f" if flip else ""}.png'
    if os.path.exists(f):
        i=i.convert('RGBA');i.alpha_composite(Image.open(f).convert('RGBA'));i=i.convert('RGB')
    return i
def widen(im,x0,N):
    a=np.asarray(im).astype(np.float32);x0*=2;n=a.shape[1]-x0;u=np.arange(N);s=np.minimum(u-(N-n)/(N*N)*u*u,n-1);i=s.astype(int);f=(s-i)[None,:,None];j=np.minimum(i+1,n-1)
    return Image.fromarray(np.concatenate([a[:,:x0],a[:,x0:][:,i]*(1-f)+a[:,x0:][:,j]*f],1).clip(0,255).astype('uint8'))
def save(i,n,q=84):
    i.save(f'{OUT}/{n}.webp',quality=q,method=6);i.save(f'{OUT}/{n}.jpg',quality=80,optimize=True,progressive=True)
def job(n):
    x0,y,px,pw,top,col=P[n]; W=3990 if n==0 else 3500
    for k,fl in(('r',0),('d',1)):
        i=src(n,fl)
        if fl:i=ImageOps.mirror(i)
        i=widen(i,x0,W-2*x0); 
        if fl:i=ImageOps.mirror(i)
        h=round(W*760/1920);yy=min(2*y,1728-h);save(i.crop((0,yy,W,yy+h)).resize((1920,760),Image.LANCZOS),f'h{n}{k}')
    z=780/pw;i=src(n,0).crop((2*px,0,2*(px+pw),1728)).resize((780,round(864*z)),Image.LANCZOS);t=round(606-top*z);a=np.asarray(i).astype(np.float32)
    out=np.zeros((1200,780,3),np.float32);m0=max(t,0);seg=a[m0-t:][:1200-m0];out[m0:m0+len(seg)]=seg
    if t>0:
        r=Image.fromarray(a[:6].mean(0,keepdims=True).astype('uint8').repeat(9,0)).filter(ImageFilter.GaussianBlur(4));out[:t]=np.asarray(r)[4]
    yv=np.arange(1200)[:,None,None];m=np.clip(1-(yv-250)/370,0,1);m=m*m*(3-2*m);out=out*(1-m)+np.array(col,np.float32)*m
    save(Image.fromarray(out.clip(0,255).astype('uint8')),f'h{n}m');return n,m0+len(seg)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e: print(list(e.map(job,P)))
