from PIL import Image, ImageOps, ImageFilter
import numpy as np
src=Image.open('v3/ban.png').convert('RGB').resize((3072,1728),Image.LANCZOS)
def lg(im,n):
    l=Image.open(f'v3/{n}.png'); im=im.convert('RGBA'); im.alpha_composite(l); return im.convert('RGB')
def widen(im):  # im in Arabic layout: ease-in stretch of the empty right side only
    a=np.asarray(im).astype(np.float32); W=a.shape[1]; x0=2130; n=W-x0; N=1860
    t=np.arange(N)/N; k=n/N; xs=x0+n*(t+(k**-1-1)*k*0+0) if False else None
    # smooth map: slope 1 at the seam, slower further right
    p=1.0*N/n; f=p*t+(1-p)*t**1.0 if False else None
    u=np.arange(N); c=(N-n)/(N*N); s=u-c*u*u; s=np.minimum(s,n-1)
    i=s.astype(int); fr=(s-i)[None,:,None]; j=np.minimum(i+1,n-1)
    R=a[:,x0:][:,i]*(1-fr)+a[:,x0:][:,j]*fr
    return Image.fromarray(np.concatenate([a[:,:x0],R],1).clip(0,255).astype('uint8'))
def desk(im):
    h=int(im.width*760/1920); y=min(130,im.height-h); print(im.size,h,y); return im.crop((0,y,im.width,y+h)).resize((3840,1520),Image.LANCZOS)
desk(widen(lg(src,'l'))).save('v3/h0r.png')
f=lg(ImageOps.mirror(src),'lf'); desk(ImageOps.mirror(widen(ImageOps.mirror(f)))).transpose(0).transpose(0).save('v3/h0d.png')
# phone
s=lg(src,'l'); cw,ch=1560,2400; x=112; top=ch-1728
a=np.asarray(s.crop((x,0,x+cw,1728))).astype(np.float32)
sky=np.asarray(s)[4:60,1500:2000].mean((0,1)); navy=np.array([13,26,64.])
out=np.zeros((ch,cw,3),np.float32); out[top:]=a
r=np.asarray(Image.fromarray(a[:8].mean(0,keepdims=True).astype('uint8')).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)
out[:top]=r
y=np.arange(ch)[:,None,None]; m=np.clip(1-(y-420)/760,0,1); m=m*m*(3-2*m)
out=out*(1-m)+navy*m
Image.fromarray(out.clip(0,255).astype('uint8')).save('v3/h0m.png')
