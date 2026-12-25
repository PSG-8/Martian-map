import numpy as np,json
from PIL import Image,ImageOps,ImageFilter
exec(open('layers.py').read().split('# matte')[0])
nur=np.load('nur.npy')
nur=nur*(1-poly([(535,638),(546,638),(608,626),(625,626),(625,740),(572,722),(556,690)],2))
OUT='/home/user/Martian-map/img/hero/'
def spr(a,rgb=None):
    x=np.dstack([(rgb if rgb is not None else A).clip(0,255),a*255]).astype('uint8');return Image.fromarray(x,'RGBA')
def feat(a):return a
L0=Image.open('../v4/L0.png').convert('RGBA');L0f=Image.open('../v4/L0f.png').convert('RGBA')
def logo(L):return L.resize((1536,864),Image.LANCZOS).crop((0,OY,768,864)) 
lr=logo(L0);ld=ImageOps.mirror(L0f.resize((1536,864),Image.LANCZOS)).crop((0,OY,768,864))  # mirrored-space logo
hem=lambda y0,y1:np.clip((np.arange(768)[:,None]+OY-y0)/(y1-y0),0,1)
armP=poly([(434,432),(412,470),(396,496),(388,520),(388,553),(420,553),(424,517),(436,505),(437,470),(440,440)],1)
legs=nur*hem(645,647)
# the coat hem is not level: everything navy/white below it belongs to the legs
F=poly([(440,640),(500,640),(501,700),(499,775),(500,800),(415,800),(415,768),(448,760)],.6);R=poly([(500,640),(545,640),(580,715),(582,760),(530,785),(515,775),(525,742),(501,700)],.6)
def leg(P,ang):
    a=legs*P;rgb=A.copy();y=650-OY+4;rgb[y-46:y]=rgb[y:y+1];a=a.copy();a[y-46:y]=a[y+2:y+3];return spr(a,rgb)
fl,rl=leg(F,0),leg(R,0)
box=poly([(494,574),(497,560),(519,553),(519,540),(532,533),(560,530),(580,534),(582,555),(605,561),(606,625),(545,637),(503,634)]);body=np.maximum(nur*(1-hem(650,653)),box*nur)*(1-armP)
arm=nur*armP
fore=poly([(181,487),(194,484),(206,487),(209,520),(210,533),(215,546),(212,566),(198,566),(190,556),(185,542)],.8)
# cut the forearm to what is not background: sleeve is light, hand is brown, door is dark
lum=A.mean(2);fa=fore*np.clip((lum-70)/40,0,1)
sk=np.clip((A[...,0]-A[...,2]-34)/26,0,1);sk=np.asarray(Image.fromarray((sk*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))).astype('f4')/255
yy=np.arange(768)[:,None]+OY;fa=np.where(yy>535,fa*np.maximum(sk,np.clip(538-yy,0,1)),fa)
# open hand: the waving forearm of our own nurse drawing, sleeve turned white, skin toned to the boy
w=np.asarray(Image.open('../v6/n4.png')).astype('f4').copy();r,g,b=w[...,0],w[...,1],w[...,2];teal=np.clip((g-r-6)/26,0,1)[...,None];l=(w[...,:3].mean(2)/112)[...,None]
white=np.array([214,208,217])*np.clip(.62+.38*l,0,1.12);skin=w[...,:3]*np.array([.84,.73,.66]);w[...,:3]=(skin*(1-teal)+white*teal).clip(0,255)
wh=Image.fromarray(w.astype('uint8'),'RGBA');bb=wh.getchannel('A').point(lambda v:255*(v>20)).getbbox();wh=wh.crop(bb);k=.43;wh=wh.resize((round(wh.width*k),round(wh.height*k)),Image.LANCZOS);wp=((303-bb[0])*k,(292-bb[1])*k)
pl=Image.open('plate.png').convert('RGB')
# the gown where the arm hung: soft vertical folds copied from the skirt just below, so there is no flat patch
P0=np.asarray(pl).astype('f4');src=P0[570-OY:660-OY,186:222].copy();n=P0.copy();H=100;y0=478-OY
rep=np.asarray(Image.fromarray(src.mean(0,keepdims=True).repeat(H,0).clip(0,255).astype('uint8'))).astype('f4')
m=np.zeros((H,36),'f4');xx=np.arange(36);yy2=np.arange(H)[:,None];m=np.clip((26-xx)/9,0,1)[None]*np.clip(yy2/16,0,1)*np.clip((H-yy2)/14,0,1)*np.clip((xx-1)/3,0,1)[None]
q=n[y0:y0+H,186:222];n[y0:y0+H,186:222]=q*(1-m[...,None]*.85)+rep*m[...,None]*.85;pl=Image.fromarray(n.clip(0,255).astype('uint8'))
meta={}
def build(tag,lg,mir):
    p=pl.convert('RGBA');lb=lg.copy();ba=Image.fromarray((box*255).astype('uint8'))
    van=lg.copy();van.putalpha(Image.fromarray((np.asarray(lg)[...,3]*(1-box)).astype('uint8')));p.alpha_composite(van)
    b=spr(body);bl=lg.copy();bl.putalpha(Image.fromarray((np.asarray(lg)[...,3]*box).astype('uint8')));b.alpha_composite(bl)
    S={'body':b,'arm':spr(arm),'front':fl,'rear':rl,'fore':spr(fa)}
    sheet=Image.new('RGBA',(560,640));x=y=h=0;m={}
    for n,i in sorted(list(S.items())+[('hand',wh)],key=lambda q:-q[1].getbbox()[3]+q[1].getbbox()[1] if q[0]!='hand' else -wh.height):
        q=(0,0,wh.width,wh.height) if n=='hand' else i.getchannel('A').point(lambda v:255*(v>3)).getbbox();c=i.crop(q)
        if x+c.width>560:x=0;y+=h+3;h=0
        sheet.paste(c,(x,y));m[n]=[x,y,c.width,c.height,q[0],q[1]];x+=c.width+3;h=max(h,c.height)
    p=p.convert('RGB');sheet=sheet.crop((0,0,560,y+h+1))
    if mir:p=ImageOps.mirror(p);sheet=ImageOps.mirror(sheet)
    p.save(OUT+f'wave-{tag}.webp',quality=86,method=6);sheet.save(OUT+f'wave-{tag}-s.webp',quality=88,alpha_quality=90,method=6);return m,sheet.size
m,sz=build('r',lr,0);build('d',ld,1);print(json.dumps({'m':m,'w':sz[0],'hand':[round(v,1) for v in wp]}))
s=Image.new('RGB',sz,'#d4a');q=Image.open(OUT+'wave-r-s.webp');s.paste(q,(0,0),q);s.save('SH.png')
