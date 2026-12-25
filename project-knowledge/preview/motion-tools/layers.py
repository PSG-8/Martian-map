import onnxruntime as ort,numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter,ImageOps
o=ort.SessionOptions();o.intra_op_num_threads=4
S0=Image.open('s0.png').convert('RGB');OY=96;C=S0.crop((0,OY,768,864));A=np.asarray(C).astype('f4')
def poly(pts,b=1.0):
    m=Image.new('L',(3072,3072),0);ImageDraw.Draw(m).polygon([(x*4,(y-OY)*4) for x,y in pts],fill=255);return np.asarray(m.resize((768,768),Image.LANCZOS).filter(ImageFilter.GaussianBlur(b*.5))).astype('f4')/255
# matte
s=ort.InferenceSession('../v5/matte.onnx',o)
def matte(im):
    x=(np.asarray(im.resize((1024,1024),Image.BICUBIC)).astype('f4')/255-[.485,.456,.406])/[.229,.224,.225]
    r=s.run(None,{'input_image':x.transpose(2,0,1)[None].astype('f4')})[0].squeeze()
    if r.min()<0 or r.max()>1.01:r=1/(1+np.exp(-r))
    return np.asarray(Image.fromarray((r*255).astype('uint8')).resize(im.size,Image.BICUBIC)).astype('f4')/255
bx=(330,130,650,710);M=np.zeros((768,768),'f4');M[bx[1]:bx[3],bx[0]:bx[2]]=matte(C.crop(bx));M=np.clip((M-.1)/.8,0,1)
Image.fromarray((M*255).astype('uint8')).save('M.png')
box=poly([(494,574),(497,560),(519,553),(519,540),(532,533),(560,530),(580,534),(582,555),(605,561),(606,625),(545,637),(503,634)])
nur=np.clip(np.maximum(M*poly([(385,240),(600,240),(600,810),(410,810),(410,660),(385,640)]),box),0,1)
np.save('nur.npy',nur)
fore=poly([(181,487),(194,484),(206,487),(209,520),(210,533),(215,546),(212,566),(198,566),(190,556),(185,542)])
la=ort.InferenceSession('lama.onnx',o)
def inpaint(img,mask,b):
    im=Image.fromarray(img.clip(0,255).astype('uint8')).crop(b).resize((512,512),Image.LANCZOS);mk=Image.fromarray(((mask>.02)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).crop(b).resize((512,512),Image.NEAREST)
    m=(np.asarray(mk)>127).astype('f4');r=la.run(None,{'image':(np.asarray(im).astype('f4')/255).transpose(2,0,1)[None],'mask':m[None,None]})[0][0].transpose(1,2,0)
    if r.max()<=1.5:r=r*255
    w=(b[2]-b[0],b[3]-b[1]);r=np.asarray(Image.fromarray(r.clip(0,255).astype('uint8')).resize(w,Image.LANCZOS)).astype('f4')
    k=np.asarray(Image.fromarray(((mask>.02)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.5)).crop(b)).astype('f4')[...,None]/255
    out=img.copy();q=out[b[1]:b[3],b[0]:b[2]];out[b[1]:b[3],b[0]:b[2]]=q*(1-k)+r*k;return out
P=inpaint(A,nur,(300,110,768,768) if 0 else (256,130,768,730))
P=inpaint(P,fore,(100,330,300,530))
# gown side behind the forearm: keep the body white right of a soft line
g=poly([(200,484),(214,484),(217,566),(191,566),(194,520)]);col=A[int(440):int(441),225:226].mean((0,1));sh=np.linspace(-14,2,768)
gown=np.ones_like(A)*np.array([214,208,214],'f4');xs=np.arange(768)[None,:,None];gown=gown-np.clip((204-xs)*1.6,0,26)
k=(g*np.clip(np.maximum(fore,0)*1.0,0,1))[...,None];
k=np.asarray(Image.fromarray(((fore>.02)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1))).astype('f4')[...,None]/255*g[...,None]
P=P*(1-k)+gown*k
Image.fromarray(P.clip(0,255).astype('uint8')).save('plate.png')
