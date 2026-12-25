import onnxruntime as ort,numpy as np,sys
from PIL import Image,ImageFilter
R='/home/user/Martian-map/';s=ort.InferenceSession('v5/depth.onnx');nm=s.get_inputs()[0].name
def d(src,dst,w):
    i=Image.open(src).convert('RGB');W=14*(round(700/14) if i.width>i.height else 30);H=14*round(W*i.height/i.width/14)
    x=(np.asarray(i.resize((W,H),Image.BICUBIC)).astype('f4')/255-[.485,.456,.406])/[.229,.224,.225]
    o=s.run(None,{nm:x.transpose(2,0,1)[None].astype('f4')})[0].squeeze();o=(o-o.min())/(o.max()-o.min())
    m=Image.fromarray((o*255).astype('uint8')).resize((w,round(w*i.height/i.width)),Image.BICUBIC).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2));m.save(dst,quality=80);return m

d(R+'img/home/village.webp',R+'img/home/village-z.webp',480)
for n in('waiting','elder','lab','workers','arrival','online'): d(R+f'company-site/assets/img/{n}.webp',R+f'company-site/assets/img/{n}-z.webp',480)
