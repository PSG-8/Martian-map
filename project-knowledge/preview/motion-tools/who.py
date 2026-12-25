import json,re
P={0:(1065,60,56,780,215),1:(900,115,0,910,130),2:(1060,85,60,900,115),3:(1000,140,10,890,190),4:(960,20,100,880,50),5:(950,110,200,780,225),6:(1010,70,180,820,130),7:(960,110,90,860,150),8:(1000,168,75,860,200)}
# c, r, pivot, amount, kind (source pixels 1536x864)
WHO={0:[(122,265,74,122,350,.035,0),(238,372,50,238,408,.05,0)],1:[(205,225,118,190,325,.030,0),(332,310,92,325,400,.045,0),(625,235,125,655,335,.028,0),(455,465,62,545,480,.03,2)],
2:[(325,225,128,310,335,.032,0),(512,270,118,535,385,.034,0),(370,440,100,265,480,.018,2)],
3:[(222,262,92,205,328,.045,0),(485,258,90,508,332,.045,0),(415,430,62,500,450,.02,2)],
7:[(480,275,165,450,410,.024,0),(362,655,80,290,690,0,1)],
8:[(110,245,64,115,312,.045,0),(226,282,64,226,338,.04,0),(325,290,54,325,342,.045,0),(412,385,80,400,455,.04,0),(686,380,76,702,445,.045,0),(585,535,48,650,540,.03,2)]}
EYE={1:[(334,318,10),(367,312,8)],2:[(336,240,11),(377,249,9),(467,291,9),(505,282,11)],3:[(246,267,6),(457,264,7)],7:[(482,284,13),(538,291,12)]}
q=lambda v:round(v,3)
def gen():
    O={}
    for n,(x0,y,px,pw,top) in P.items():
        W=3990 if n==0 else 3500;h=round(W*760/1920);yy=min(2*y,1728-h);z=780/pw;t=round(606-top*z)
        f=lambda a,b:(a*2/W,(b*2-yy)/h);m=lambda a,b:((a-px)*z/780,(t+b*z)/1200)
        def mk(g,s,fl):
            X=lambda v:q(1-v if fl else v);o={}
            if n in WHO:o['who']=[[X(g(c[0],0)[0]),q(g(0,c[1])[1]),q(c[2]*s),X(g(c[3],0)[0]),q(g(0,c[4])[1]),c[5],c[6]]+([-1] if fl else []) for c in WHO[n]]
            if n in EYE:o['eyes']=[[X(g(e[0],0)[0]),q(g(0,e[1])[1]),q(e[2]*s)] for e in EYE[n]]
            if n==0:
                a=g(0,96);b=g(768,864);o['box']=[a[0],a[1],b[0],b[1]]
                if fl:o['box']=[1-b[0],a[1],1-a[0],b[1]]
                o['box']=[round(v,4) for v in o['box']]
            return o
        O[n]={'r':mk(f,2/h,0),'d':mk(f,2/h,1),'m':mk(m,z/1200,0)}
    return O
if __name__=='__main__':
    p='/home/user/Martian-map/js/app.js';s=open(p,encoding='utf8').read();i=s.index('const LV_DATA = ');j=s.index('\n',i);D=json.loads(s[i+16:j].rstrip(';'));O=gen()
    for n in O:
        for k in 'rdm':
            d=D[str(n)][k];d.pop('tips',None)
            for x in('who','eyes','box'):d.pop(x,None)
            d.update(O[n][k])
    s=s[:i]+'const LV_DATA = '+json.dumps(D,separators=(',',':'))+';'+s[j:]
    if 'const LV_TIP' in s:
        a=s.index('const LV_TIP');b=s.index('function livingHero');s=s[:a]+s[b:]
    s=s.replace("fx:d.fx, tips:lvTips(d.tips) }); };","fx:d.fx, who:d.who, eyes:d.eyes, clip: d.box ? { plate:`img/hero/wave-${k === 'd' ? 'd' : 'r'}.webp?v=${APP_V}`, sheet:`img/hero/wave-${k === 'd' ? 'd' : 'r'}-s.webp?v=${APP_V}`, flip:k === 'd', box:d.box } : null }); };")
    s=s.replace(", tips:lvTips([[.17,.63,'road']])","")
    open(p,'w',encoding='utf8').write(s)
