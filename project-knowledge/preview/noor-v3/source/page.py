import base64,io,re
from PIL import Image
def u(im,q=88):
    f=io.BytesIO();im.save(f,'WEBP',quality=q,alpha_quality=90);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
N=[]
for k in range(5):
    i=Image.open('n1b.png' if k==1 else f'n{k}.png')
    if k==0: i.alpha_composite(Image.open('lg-n.png').convert('RGBA'))
    N.append(u(i.crop((216,0,648,864))))
b=Image.open('b.png');b.alpha_composite(Image.open('lg-b.png').convert('RGBA'));B=u(b.resize((768,768),Image.LANCZOS))
m=open('/home/user/Martian-map/js/mascot.js',encoding='utf8').read();old=re.search(r'const SVG = `(.*?)`;',m,re.S).group(1)
h=open('page.html',encoding='utf8').read().replace('/*ENG*/',open('puppet.js').read()).replace('__N__',str(N)).replace('__B__',B).replace('__OLD__',old)
open('noor-sample.html','w',encoding='utf8').write(h);print(len(h)//1024,'KB')
