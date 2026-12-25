import onnxruntime as ort,numpy as np
from PIL import Image,ImageFilter
s=ort.InferenceSession('../v5/matte.onnx')
def cut(im):
    x=(np.asarray(im.resize((1024,1024),Image.BICUBIC)).astype('f4')/255-[.485,.456,.406])/[.229,.224,.225]
    o=s.run(None,{'input_image':x.transpose(2,0,1)[None].astype('f4')})[0].squeeze()
    if o.min()<0 or o.max()>1.01:o=1/(1+np.exp(-o))
    a=np.asarray(Image.fromarray((o*255).astype('uint8')).resize(im.size,Image.BICUBIC)).astype('f4')/255
    a=np.clip((a-.12)/.8,0,1);px=np.asarray(im).astype('f4');bg=np.median(px[:20].reshape(-1,3),0)
    al=a[...,None];f=np.where(al>.05,(px-bg*(1-al))/np.maximum(al,.05),px);return Image.fromarray(np.dstack([np.clip(f,0,255),a*255]).astype('uint8'),'RGBA')
n=Image.open('noor.png').convert('RGB');W=n.width
xs=[0,int(W*.255),int(W*.495),int(W*.735),W]
for k in range(4):
    c=n.crop((xs[k],0,xs[k+1],n.height));sq=Image.new('RGB',(864,864),c.getpixel((3,3)));sq.paste(c,((864-c.width)//2,0));r=cut(sq);r.save(f'n{k}.png');print(k,r.getbbox(),Image.fromarray(np.asarray(r)[...,3]).point(lambda v:255*(v>40)).getbbox())
b=Image.open('bot.png').convert('RGB');r=cut(b);r.save('b.png');print(r.getchannel('A').point(lambda v:255*(v>40)).getbbox())
s2=Image.new('RGB',(1900,1180),'#dfe9fb')
for k in range(4):
    i=Image.open(f'n{k}.png');s2.paste(i.resize((560,560)),(k*330-110,0),i.resize((560,560)))
    h=i.crop((330,30,534,234)).resize((330,330));s2.paste(h,(k*335,570),h)
i=Image.open('b.png').resize((600,600));s2.paste(i,(1320,0),i)
i=Image.open('n1.png').crop((230,60,430,260)).resize((270,270));s2.paste(i,(1350,620),i);i=Image.open('n2.png').crop((330,120,530,320)).resize((270,270));s2.paste(i,(1625,620),i)
s2.save('S.png')
