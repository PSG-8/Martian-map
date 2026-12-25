"""iLab@home v2 illustration system - hand-written vector, flat inks, one light source (the open door)."""
import math, random
INK={'night':'#0E1C40','navy':'#16295C','royal':'#2563EB','blue2':'#1E4FBF','dusk':'#3C5FB4','mist':'#7F9BD6','teal':'#12A594','teal2':'#0B7F74',
 'plaster':'#F0D9B2','plaster2':'#D9B988','plaster3':'#B98F5F','lamp':'#FFD27A','lamp2':'#FFE7B0','wood':'#7B4327','wood2':'#532A18','wood3':'#A3643B',
 'sand':'#D8B07E','sand2':'#C2965F','white':'#FFFFFF','cool':'#E3EBFA','cool2':'#C3D0EC','orange':'#F08A35','skin':'#D39A6C','skin2':'#A96C43','skinL':'#DBA377','red':'#A9304A','red2':'#7E1F38','gold':'#EFB24A'}
def P(d,f,**k):
    a=''.join(f' {x.replace("_","-")}="{y}"' for x,y in k.items()); return f'<path d="{d}" fill="{f}"{a}/>'
def L(d,s,w,**k):
    a=''.join(f' {x.replace("_","-")}="{y}"' for x,y in k.items()); return f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{a}/>'
def C(x,y,r,f,**k):
    a=''.join(f' {n.replace("_","-")}="{y2}"' for n,y2 in k.items()); return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"{a}/>'
def E(x,y,rx,ry,f,rot=0,**k):
    a=''.join(f' {n.replace("_","-")}="{y2}"' for n,y2 in k.items()); t=f' transform="rotate({rot} {x} {y})"' if rot else ''; return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"{t}{a}/>'
def R(x,y,w,h,f,r=0,**k):
    a=''.join(f' {n.replace("_","-")}="{y2}"' for n,y2 in k.items()); return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"{a}/>'
def G(s,x=0,y=0,sc=1,extra=''): return f'<g transform="translate({x} {y}) scale({sc}){extra}">{s}</g>'

def hexmark(col='#2563EB',liq='#12A594'):
    # the approved hexagon + flask logo, same paths as js/art.js, 64x64
    return (f'<g fill="none" stroke="{col}" stroke-linecap="round" stroke-linejoin="round"><path d="M51.5 15.2 32 4 7.5 18.1v27.8L32 60l19.5-11.2" stroke-width="3.6"/>'
     f'<path d="M47.6 18.6 32 9.6 12.2 21v22L32 54.4l15.6-9" stroke-width="1.8"/><g transform="rotate(-32 32 34)" stroke-width="2.6"><path d="M28.6 20.5v8.1a9.6 9.6 0 1 0 6.8 0v-8.1"/><path d="M27 20.5h10"/>'
     f'<path d="M23.4 36.5c3-1.6 5.6 1.4 8.6 0s5.6-1.3 8.6.2" stroke-width="2"/></g><circle cx="20.6" cy="20.2" r="1.3" stroke-width="1.5"/><path d="M41.5 13.2v3.4M39.8 14.9h3.4" stroke-width="1.6"/></g>')
class Ctx:
    def __init__(s,flip=False): s.flip=flip
    def keep(s,body,cx):  # keeps logos and words readable when the whole scene is mirrored
        return f'<g transform="translate({2*cx} 0) scale(-1 1)">{body}</g>' if s.flip else body
    def logo(s,x,y,w,col,liq='#12A594'): return s.keep(G(hexmark(col,liq),x,y,w/64),x+w/2)

# ---------- people ----------
def face(x,y,look=-1,skin='skin',old=False,brow='#3A2417',lip='#8E4A38',s=1):
    o=[]; k=INK
    ex=[x-8.4*s+look*3.2*s, x+6.2*s+look*3.2*s]; ey=y-1*s
    for i,e in enumerate(ex):
        if old: o.append(L(f'M{e-3.4*s} {ey+.4*s}q{3.4*s} {-3.4*s} {6.8*s} 0','#2B1A12',1.9*s))
        else: o.append(E(e,ey,2.1*s,2.9*s,'#2B1A12'))
        o.append(L(f'M{e-4.4*s} {ey-6.4*s}q{4.2*s} {-2.8*s} {8.6*s} {(-.4 if (i==0)==(look<0) else .2)*s}',brow if not old else '#8B7A6C',1.7*s))
    nx=x+look*4.2*s
    o.append(L(f'M{nx-look*.6*s} {y+.5*s}q{look*3.6*s} {5.6*s} {look*-.4*s} {6.6*s}',k['skin2'],1.6*s))
    o.append(P(f'M{x-7.4*s+look*2.4*s} {y+11*s}q{7.2*s} {9.4*s} {14*s} {-.4*s}q{-7*s} {2.6*s} {-14*s} {.4*s}z',lip))
    if old: o.append(L(f'M{x-13.5*s} {y+5*s}q{2*s} {3.6*s} {.8*s} {7*s}M{x+11*s} {y+5*s}q{-1.4*s} {3.4*s} {.2*s} {6.8*s}',k['skin2'],1.1*s,opacity='.55'))
    return ''.join(o)

def nurse(c):
    k=INK;o=[]; hij,hij2='#1B3260','#132448'
    # back leg, front leg
    o+=[P('M4 -140 L15 -16 L37 -16 L35 -140Z','#142550'),P('M-26 -140 L-43 -16 L-21 -16 L6 -140Z','#1B3260')]
    o+=[P('M11 -17h27c4 5 5 11 4 16H9c-1-5 0-11 2-16Z',k['white']),R(8,-4,35,4,k['cool2'],2),P('M-46 -17h27c1 6 0 11-1 16h-42c0-7 8-11 16-16Z',k['white']),R(-63,-4,44,4,k['cool2'],2)]
    # long tunic
    o.append(P('M-31 -256 C-46 -246 -44 -200 -47 -168 C-50 -142 -57 -112 -61 -80 Q-6 -66 52 -80 C48 -118 41 -160 40 -186 C39 -214 44 -246 30 -256Z',k['teal']))
    o.append(P('M8 -258 C14 -210 10 -150 19 -72 Q37 -75 52 -80 C48 -118 41 -160 40 -186 C39 -214 44 -246 30 -256Z',k['teal2']))
    o.append(L('M-57 -96 Q-4 -82 49 -95','#0A6F66',1.6,opacity='.55'))
    o.append(P('M-34 -170 h22 v17 q-11 6 -22 0Z',k['teal2'],opacity='.75')); o.append(R(-31,-181,3,15,k['white'],1.5)); o.append(R(-26,-178,3,12,k['orange'],1.5))
    # carrying arm (behind box handle)
    o.append(L('M29 -240 C44 -220 52 -196 56 -168','#0B7F74',25)); o.append(L('M29 -240 C42 -220 49 -196 53 -168',k['teal'],15,opacity='.9'))
    o.append(R(44,-168,25,9,'#096A61',3))
    # cold box
    b=[P('M30 -130 v-10 q0 -8 8 -8 h38 q8 0 8 8 v10 h-6 v-9 q0 -4 -4 -4 h-34 q-4 0 -4 4 v9Z','#0E1C40'),
       R(12,-130,92,16,k['royal'],5),R(12,-130,92,7,'#4B82F5',4),R(16,-114,84,56,k['white'],5),P('M76 -114h19q5 0 5 5v46q0 5-5 5h-19Z',k['cool']),
       c.logo(26,-104,36,k['royal']),R(70,-100,24,13,'#0E1C40',3),c.keep('<text x="82" y="-90.2" font-size="9.2" font-weight="700" text-anchor="middle" fill="#6EF0D8" font-family="Inter">4°C</text>',82),
       R(16,-70,84,5,k['royal'],0)]
    o+=b
    o.append(P('M46 -160 h22 q3 6 1 13 q-2 6 -7 6 h-11 q-5 0 -6 -6 q-1 -7 1 -13Z',k['skin'])); o.append(L('M51.500 -149v6.500M57 -149v7M62.500 -149v6.500',k['skin2'],1.2,opacity='.8'))
    # greeting arm
    o.append(L('M-28 -238 C-46 -226 -60 -212 -70 -198',k['teal'],25)); o.append(L('M-70 -198 C-80 -212 -84 -224 -87 -238',k['teal'],21)); o.append(L('M-23 -226 C-40 -212 -54 -198 -66 -186',k['teal2'],5,opacity='.7'))
    o.append(P('M-98 -240 l21 -5 l2 8 l-20 6Z','#096A61'))
    o.append(P('M-97 -246 C-101 -256 -100 -264 -95 -267 C-88 -270 -80 -266 -78 -258 C-77 -252 -78 -248 -79 -243Z',k['skin']))
    o.append(L('M-97.5 -262 L-101 -277 M-92 -266 L-93 -283 M-86 -266 L-84.5 -282 M-80.500 -262 L-76.500 -275',k['skin'],5.4)); o.append(L('M-79 -251 L-70.500 -259',k['skin'],5.4))
    o.append(L('M-94 -255 q6 3 11 -1',k['skin2'],1.2,opacity='.8'))
    # hijab + face
    o.append(P('M-34 -306 C-36 -348 24 -350 26 -308 C27 -290 32 -274 45 -252 C34 -228 6 -216 -10 -218 C-28 -220 -42 -232 -44 -248 C-35 -262 -33 -284 -34 -306Z',hij))
    o.append(P('M14 -331 C23 -326 26 -318 26 -308 C27 -290 32 -274 45 -252 C38 -238 24 -226 8 -220 C22 -246 24 -296 14 -331Z',hij2))
    o.append(P('M-27 -303 C-28 -326 -18 -334 -5 -334 C9 -334 16 -324 15 -304 C14 -286 6 -274 -8 -274 C-20 -274 -26 -286 -27 -303Z',k['skin']))
    o.append(P('M3 -333 C13 -330 16 -320 15 -304 C14 -286 6 -274 -8 -274 C2 -284 8 -306 3 -333Z',k['skin2'],opacity='.24')); o.append(E(-19,-293,4,2.800,'#D9775A',opacity='.38')); o.append(E(4,-293,4,2.800,'#D9775A',opacity='.38'))
    o.append(P('M-28 -306 C-29 -330 -18 -337 -5 -337 C10 -337 18 -326 17 -306 C13 -324 6 -328 -6 -328 C-18 -328 -25 -322 -28 -306Z','#24407A'))
    o.append(face(-5,-303,-1,s=1.06))
    o.append(L('M-30 -262 C-14 -250 8 -250 26 -262','#2C4A86',2)); o.append(L('M-36 -246 C-18 -232 10 -232 32 -246','#2C4A86',2)); o.append(L('M20 -300 C22 -286 26 -276 34 -262','#0E1B38',2,opacity='.7'))
    # badge
    o.append(L('M-17 -219 V-206','#E3EBFA',1.6)); o.append(R(-28,-206,22,27,k['white'],3)); o.append(c.logo(-24.500,-203,15,k['royal'])); o.append(L('M-23 -184h12',k['cool2'],2))
    return ''.join(o)

def grandma(c):
    k=INK;o=[]
    o.append(P('M-20 -12 q-14 2 -16 12 h26 v-12Z',k['wood2'])); o.append(P('M12 -12 v12 h28 q-2 -10 -16 -12Z',k['wood2']))
    o.append(P('M-24 -30 h22 v20 h-24Z',k['gold'])); o.append(P('M8 -30 h22 l3 20 h-24Z',k['gold'])); o.append(L('M-25 -16h22M9 -16h23',k['red'],3))
    o.append(P('M-40 -190 C-52 -130 -54 -70 -52 -26 Q0 -14 54 -26 C54 -80 50 -130 38 -190Z',k['red']))
    o.append(P('M10 -190 C18 -130 18 -70 20 -20 Q40 -22 54 -26 C54 -80 50 -130 38 -190Z',k['red2'],opacity='.8'))
    o.append(L('M-52 -34 Q0 -22 54 -34',k['gold'],3.4)); o.append(L('M-52.500 -43 Q0 -31 54 -43',k['gold'],1.4))
    # lihaf (shawl)
    sh='M-29 -226 C-31 -262 27 -264 30 -226 C34 -204 52 -186 58 -146 C62 -116 60 -92 56 -72 C42 -66 30 -74 24 -84 C10 -104 -8 -110 -20 -92 C-28 -78 -44 -70 -58 -78 C-64 -112 -58 -156 -44 -184 C-34 -200 -29 -208 -29 -226Z'
    o.append(P(sh,k['orange'])); o.append(P(sh,'url(#lihaf)'))
    o.append(L('M56 -72 C42 -66 30 -74 24 -84 C10 -104 -8 -110 -20 -92 C-28 -78 -44 -70 -58 -78',k['gold'],5)); o.append(L('M56 -72 C42 -66 30 -74 24 -84 C10 -104 -8 -110 -20 -92 C-28 -78 -44 -70 -58 -78',k['red2'],1.6))
    o.append(P('M30 -226 C34 -204 52 -186 58 -146 C62 -116 60 -92 56 -72 C50 -69 44 -69 38 -72 C46 -120 34 -170 18 -200Z','#C4611B',opacity='.45'))
    # hand on heart
    o.append(P('M57 -150 C54 -132 34 -124 12 -130 L8 -150 C22 -150 32 -160 38 -176Z',k['orange'])); o.append(P('M57 -150 C54 -132 34 -124 12 -130 L8 -150 C22 -150 32 -160 38 -176Z','url(#lihaf)')); o.append(L('M57 -150 C54 -132 34 -124 12 -130 M38 -176 C32 -160 22 -150 8 -150','#B9561A',2)); o.append(L('M11.500 -149 L14 -131',k['gold'],3.4))
    o.append(P('M10 -150 C2 -157 -10 -158 -15 -153 C-19 -149 -17 -144 -12 -141 C-6 -136 4 -133 13 -133Z','#E3A877')); o.append(L('M-16 -149.500 q8 -1.500 13 1M-14 -144.500 q7 -.5 12 2','#B9784A',1.2))
    # face
    o.append(P('M-19 -222 C-20 -240 -10 -246 2 -246 C15 -246 23 -238 22 -221 C21 -205 13 -194 2 -194 C-9 -194 -18 -206 -19 -222Z','#E3A877'))
    o.append(P('M-19 -222 C-20 -240 -10 -246 2 -246 C-6 -236 -10 -216 2 -194 C-9 -194 -18 -206 -19 -222Z','#C07F50',opacity='.35'))
    o.append(P('M-21 -220 C-23 -242 -10 -250 2 -250 C16 -250 25 -240 24 -219 C21 -236 14 -241 2 -241 C-9 -241 -18 -236 -21 -220Z',k['red2']))
    o.append(face(2,-220,1,old=True,s=.95))
    o.append(L('M-27 -206 C-14 -186 18 -186 30 -206','#C4611B',2.2)); o.append(L('M-38 -186 C-18 -168 22 -168 42 -186','#C4611B',2.2,opacity='.8'))
    return ''.join(o)

def boy(c):
    k=INK;o=[]
    o+=[P('M-17 -8 h15 v8 h-19 q0 -6 4 -8Z',k['wood2']),P('M4 -8 h15 q5 3 5 8 h-20Z',k['wood2'])]
    o.append(P('M-19 -112 C-27 -80 -28 -40 -28 -9 Q0 -2 30 -9 C30 -40 28 -80 20 -112 C10 -120 -9 -120 -19 -112Z','#FFF8EA')); o.append(P('M4 -117 C10 -80 8 -40 12 -5 Q22 -6 30 -9 C30 -40 28 -80 20 -112 C14 -116 9 -117 4 -117Z','#E9D6B4'))
    o.append(L('M-20 -104 C-30 -88 -32 -74 -30 -60','#FFF8EA',13)); o.append(C(-30,-52,5.6,'#E3A877'))
    o.append(L('M18 -104 C30 -100 38 -108 43 -122','#E9D6B4',13)); o.append(L('M18 -106 C29 -102 37 -110 42 -123','#FFF8EA',9))
    o.append(E(46,-131,6,6.5,'#E3A877')); o.append(L('M42.500 -135l-2 -8M46 -137v-9M50 -135l2.500 -8M51 -129l5.500 -3','#E3A877',3.4))
    o.append(L('M3 -116 v18','#D9C49C',1.6)); o.append(L('M8 -114 c1 6 0 12 1 17','#E0A93F',2.2)); o.append(P('M6.500 -98 h5 l1.500 9 h-8Z','#E0A93F'))
    o.append(R(-6,-124,13,12,'#B9784A',4)); o.append(E(0,-139,19,20,'#E3A877')); o.append(E(-19,-137,3.6,5,'#B9784A')); 
    o.append(P('M-6 -158 C-20 -154 -20 -134 -12 -124 C-4 -118 2 -119 4 -119 C-12 -128 -12 -146 -6 -158Z','#C07F50',opacity='.45'))
    o.append(face(1,-138,1,s=.82))
    # kumma
    o.append(P('M-20 -145 C-21 -158 -19 -166 -16 -170 C-6 -175 9 -175 17 -170 C20 -165 21 -157 20 -145 C8 -151 -8 -151 -20 -145Z',k['white'])); o.append(P('M-20 -145 C-21 -158 -19 -166 -16 -170 C-6 -175 9 -175 17 -170 C20 -165 21 -157 20 -145 C8 -151 -8 -151 -20 -145Z','url(#kumma)'))
    o.append(L('M-20 -145 C-8 -151 8 -151 20 -145',k['royal'],2)); o.append(L('M-17 -168 C-6 -172 9 -172 17.500 -168',k['royal'],1.3))
    return ''.join(o)

# ---------- place ----------
def palm(h,lean=0,seed=1,dark=False):
    rnd=random.Random(seed);o=[]
    t1,t2=('#6B4A30','#4E3421') if not dark else ('#2A3F77','#22356A'); g1,g2,g3=('#2F7A5B','#1F5F4A','#4B9A6C') if not dark else ('#2C4A8C','#243E7A','#35559B')
    o.append(P(f'M-9 0 C-6 {-h*.4} {lean-6} {-h*.7} {lean-5} {-h} L{lean+5} {-h} C{lean+6} {-h*.7} 7 {-h*.4} 10 0Z',t1)); 
    for i in range(int(h/11)):
        f=i/(h/11);y=-h*f;x=lean*f*f;w=9-3.6*f
        o.append(L(f'M{x-w:.1f} {y:.1f} q{w:.1f} 5 {2*w:.1f} 0',t2,2))
    fr=[]
    for a,ln in [(-172,.92),(-150,1.06),(-128,1.05),(-108,.9),(-88,.82),(-66,.92),(-46,1.06),(-24,1.05),(-6,.9),(12,.72),(168,.72)]:
        fr.append((a+rnd.uniform(-4,4),ln*(1+rnd.uniform(-.05,.05))))
    for j,(a,ln) in enumerate(fr):
        R0=h*.42*ln if h<260 else 108*ln; ra=math.radians(a);ex=math.cos(ra)*R0;ey=math.sin(ra)*R0*.72+R0*.36
        cx=math.cos(ra)*R0*.55;cy=math.sin(ra)*R0*.95-R0*.12
        col=[g1,g2,g3][j%3];top=[];bot=[]
        N=17
        for i in range(N+1):
            t=i/N;bx=2*(1-t)*t*cx+t*t*ex;by=2*(1-t)*t*cy+t*t*ey;dx=2*(1-t)*cx+2*t*(ex-cx);dy=2*(1-t)*cy+2*t*(ey-cy);m=math.hypot(dx,dy) or 1
            nx,ny=-dy/m,dx/m;w=R0*.15*math.sin(math.pi*min(1,.16+t*.86))**.8
            s=1 if ny>0 else -1; fwd=R0*.055
            for arr,sg,wm in ((top,-s,.62),(bot,s,1.12)):
                arr.append((bx,by)); arr.append((bx+nx*sg*w*wm+dx/m*fwd,by+ny*sg*w*wm+dy/m*fwd))
        pts=top+[(ex,ey)]+bot[::-1]
        o.append(G(P('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z',col)+L(f'M0 0 Q{cx:.1f} {cy:.1f} {ex:.1f} {ey:.1f}',g3 if j%3!=2 else g2,1.4),lean,-h))
    if not dark:
        for dx in(-9,8): o.append(G(''.join(E(rnd.uniform(-6,6),rnd.uniform(4,26),2.6,3.6,'#E08A2E' if i%2 else '#C46A1C') for i in range(16)),lean+dx,-h+6))
    return ''.join(o)

def van(c):
    k=INK;o=[]
    o.append(E(150,2,150,7,'#0A1430',opacity='.35'))
    o.append(P('M6 -22 C4 -52 10 -66 26 -72 L58 -112 C64 -121 72 -126 84 -126 H282 C292 -126 298 -120 298 -110 V-22 Z',k['white']))
    o.append(P('M236 -126 H282 C292 -126 298 -120 298 -110 V-22 H236Z',k['cool'])); 
    o.append(P('M5 -44 C5 -36 5 -28 6 -22 H298 V-44Z',k['royal'])); o.append(P('M236 -44 H298 V-22 H236Z',k['blue2'])); o.append(R(4,-51,294,4,k['teal']))
    o.append(P('M36 -74 L64 -108 C67 -112 70 -114 76 -114 H104 V-74Z','#1B2F63')); o.append(P('M52 -74 L78 -114 H92 L64 -74Z','#4C69AE',opacity='.8'))
    o.append(L('M112 -120 V-24M236 -122 V-24',k['cool2'],1.6)); o.append(R(98,-66,10,3.4,k['cool2'],1.7)); o.append(R(222,-66,10,3.4,k['cool2'],1.7))
    o.append(R(150,-137,74,11,k['cool2'],4)); o.append(R(150,-137,74,5,k['white'],3))
    o.append(P('M7 -60 q10 -1 13 5 q-6 6 -14 5Z',k['lamp2'])); o.append(R(290,-66,8,16,'#E2553D',2)); o.append(P('M40 -80 h-9 q-3 -9 2 -13 h7Z','#0E1C40'))
    o.append(R(0,-26,302,8,'#0E1C40',4))
    lg=G(hexmark(k['royal']),124,-116,.74)+f'<text x="172" y="-81" font-family="Outfit" font-weight="700" font-size="0" fill="{k["navy"]}"></text>'
    o.append(c.keep(lg+f'<text x="173" y="-84" font-family="Outfit" font-weight="700" font-size="17.500" fill="{k["navy"]}"><tspan fill="{k["royal"]}">i</tspan>Lab<tspan fill="{k["royal"]}">@</tspan></text><text x="173" y="-67" font-family="Outfit" font-weight="700" font-size="17.500" fill="{k["navy"]}">home</text>',174))
    for x in(62,244): o+=[P(f'M{x-29} -20 A29 29 0 0 1 {x+29} -20Z','#0E1C40'),C(x,-18,22,'#111B36'),C(x,-18,12.500,k['cool2']),C(x,-18,4.500,'#111B36')]+[L(f'M{x} -18 L{x+10*math.cos(a):.1f} {-18+10*math.sin(a):.1f}','#8FA2CC',2.4) for a in [i*math.pi*2/5-.3 for i in range(5)]]
    return ''.join(o)

def carve(x,y,w,h,n,vert=True):
    """carved door-frame band: diamonds and dots, the pattern on old Sharqiyah doors"""
    o=[R(x,y,w,h,INK['wood'])];st=(h if vert else w)/n
    for i in range(n):
        cx=x+w/2 if vert else x+st*(i+.5);cy=y+st*(i+.5) if vert else y+h/2;r=min(w,h)*.36 if True else 0
        o.append(P(f'M{cx:.1f} {cy-r:.1f}L{cx+r:.1f} {cy:.1f}L{cx:.1f} {cy+r:.1f}L{cx-r:.1f} {cy:.1f}Z',INK['wood3']));o.append(C(round(cx,1),round(cy,1),round(r*.36,1),INK['wood2']))
    o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{INK["wood2"]}" stroke-width="1.6"/>');return ''.join(o)

def lattice(x,y,w,h,arch=True,glow='#FFD27A'):
    k=INK;d=f'M{x} {y+h}V{y+w/2}C{x} {y+w*.18} {x+w*.3} {y+w*.08} {x+w/2} {y}C{x+w*.7} {y+w*.08} {x+w} {y+w*.18} {x+w} {y+w/2}V{y+h}Z' if arch else f'M{x} {y}h{w}v{h}h{-w}Z'
    i=f'l{int(x)}{int(y)}';o=[f'<clipPath id="{i}"><path d="{d}"/></clipPath>',P(d,glow)]
    s=[]
    st=w/4
    for a in range(-1,int(h/st)+2):
        for b in range(0,5):
            cx=x+b*st;cy=y+h-a*st
            s.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{st*.5:.1f}"/><path d="M{cx:.1f} {cy-st*.5:.1f}L{cx+st*.5:.1f} {cy:.1f}L{cx:.1f} {cy+st*.5:.1f}L{cx-st*.5:.1f} {cy:.1f}Z"/>')
    o.append(f'<g clip-path="url(#{i})" fill="none" stroke="{k["plaster2"]}" stroke-width="{max(2,w*.045):.1f}">{"".join(s)}</g>'); o.append(f'<path d="{d}" fill="none" stroke="{k["plaster3"]}" stroke-width="3"/>');return ''.join(o)

def house(c):
    """ground = 0, door centre x = 330"""
    k=INK;o=[]
    top=-452
    # parapet with Omani stepped merlons
    m=[]
    for x in range(-260,510,58): m.append(f'M{x} {top+4}v-20q0 -5 5 -5h5q2 -13 11 -19q9 6 11 19h5q5 0 5 5v20Z')
    o.append(P(''.join(m),k['plaster'])); o.append(P(''.join(f'M{x+21} {top-40}q9 6 11 19h5q5 0 5 5v20h-15Z' for x in range(-260,510,58)),k['plaster2'],opacity='.8'))
    o.append(R(-260,top,822,-top,k['plaster'])); o.append(R(-260,top,822,13,k['plaster2'])); o.append(P(f'M508 {top}h54v{-top}h-54Z',k['plaster2']))
    for x in range(-244,556,33): o.append(C(x,top+34,5.6,k['wood'])); o.append(C(x-1.5,top+32.500,2.4,k['wood3']))
    # hand-troweled plaster marks
    rnd=random.Random(5)
    for _ in range(26):
        x,y=rnd.uniform(-250,490),rnd.uniform(top+60,-30)
        if 205<x<455 and y>-380: continue
        w=rnd.uniform(18,54);o.append(L(f'M{x:.0f} {y:.0f}q{w/2:.0f} {rnd.uniform(-4,4):.0f} {w:.0f} 0',k['plaster2'],2.4,opacity='.55'))
    o.append(P('M-260 -34 C-100 -44 60 -30 238 -38 V0 H-260Z',k['plaster2'],opacity='.7'))
    # windows
    for x,y,w,h in((58,-322,76,118),(-92,-322,76,118)): o.append(R(x-11,y+h,w+22,10,k['plaster2'],2)); o.append(lattice(x,y,w,h))
    # arch over the door
    o.append(P('M226 -300 V-336 C226 -378 288 -396 330 -416 C372 -396 434 -378 434 -336 V-300Z',k['plaster2'])); o.append(lattice(246,-396,168,84))
    # door opening
    o.append(R(240,-296,180,296,k['lamp'])); o.append(P('M240 -296h180v296h-180Z','url(#room)'))
    # room: niche, hanging lamp, rug line
    o.append(P('M350 -214 v-34 q0 -16 15 -22 q15 6 15 22 v34Z','#E9A94F')); o.append(P('M358 -214 q-3 -14 7 -22 q10 8 7 22Z',k['white'],opacity='.9')); o.append(L('M330 -296 V-268','#8A4B25',2)); o.append(P('M316 -254 q14 -22 28 0 l-5 12 h-18Z','#8A4B25')); o.append(E(330,-243,10,4,'#FFF6D8'))
    o.append(P('M240 -52 H420 V0 H240Z','#E3A050')); 
    # open door leaf (left), foreshortened
    o.append(P('M240 -296 L196 -286 V6 L240 0Z',k['wood'])); 
    for y in(-270,-200,-130,-60): o.append(P(f'M205 {y+3} L232 {y-2} V{y+50} L205 {y+54}Z',k['wood2'])); o.append(P(f'M218.500 {y+6} L228 {y+24} L218.500 {y+47} L209 {y+28}Z',k['wood3']))
    o.append(C(235,-150,3.6,k['gold']))
    # carved frame + lintel + step
    o.append(carve(420,-300,20,300,15)); o.append(carve(226,-300,16,300,18)); o.append(carve(222,-322,222,24,12,False))
    o.append(P('M214 0 H452 L462 14 H204Z',k['plaster2'])); o.append(P('M204 14 H462 V26 H204Z',k['plaster3']))
    # wall lantern
    o.append(L('M470 -262 h18 v10','#3A2417',4)); o.append(P('M478 -250 h20 l5 34 h-30Z','#3A2417')); o.append(P('M481 -245 h14 l3 24 h-20Z',k['lamp2'])); 
    return ''.join(o)

def defs(): 
    k=INK
    return f'''<defs><linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3B25A"/><stop offset=".45" stop-color="#FFD27A"/><stop offset="1" stop-color="#F6BE68"/></linearGradient>
<pattern id="lihaf" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="4" cy="4" r="2.200" fill="{k['red2']}"/><circle cx="12" cy="12" r="2.200" fill="{k['gold']}"/><circle cx="12" cy="4" r=".9" fill="#FFF1D2"/><circle cx="4" cy="12" r=".9" fill="#FFF1D2"/></pattern>
<pattern id="kumma" width="8" height="9" patternUnits="userSpaceOnUse" y="-172"><path d="M4 1.500 6.500 4.500 4 7.500 1.500 4.500Z" fill="none" stroke="{k['royal']}" stroke-width="1.100"/><circle cx="0" cy="0" r=".9" fill="{k['orange']}"/></pattern>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 0 0 0 -.34"/></filter></defs>'''

RIDGE_FAR=[(0,470),(60,430),(118,452),(190,392),(236,410),(300,356),(352,398),(420,372),(490,430),(560,398),(622,344),(668,372),(730,316),(782,352),(836,330),(900,392),(966,362),(1040,410),(1110,372),(1180,424),(1260,388),(1330,430),(1420,396),(1500,440),(1590,404),(1680,446),(1770,410),(1860,452),(1920,430)]
RIDGE_MID=[(0,540),(90,500),(170,524),(260,478),(340,520),(430,492),(540,530),(640,470),(700,492),(770,440),(830,476),(880,462),(960,506),(1050,470),(1130,512),(1230,480),(1340,526),(1450,488),(1560,530),(1680,496),(1800,536),(1920,506)]
def ridge(pts,c1,c2,base,seed,line=None):
    rnd=random.Random(seed);d='M'+' L'.join(f'{x} {y}' for x,y in pts)+f' L{pts[-1][0]} {base} L{pts[0][0]} {base}Z';i0=f'r{seed}{int(pts[3][1])}'
    o=[f'<clipPath id="{i0}"><path d="{d}"/></clipPath>',P(d,c1)];sh=[]
    for i in range(1,len(pts)-1):  # slopes facing away from the sunrise
        (x0,y0),(x,y),(x1,y1)=pts[i-1:i+2]
        if y<y0 and y<=y1:
            q=[(x,y),(x1+4,y1),(x1+rnd.uniform(18,34),y1+70),(x1+rnd.uniform(-6,10),y1+96),(x1+30,base),(x+rnd.uniform(26,44),base),(x+rnd.uniform(8,16),y+150),(x+rnd.uniform(20,32),y+104),(x-rnd.uniform(0,8),y+62),(x+rnd.uniform(6,12),y+30)]
            sh.append('M'+' L'.join(f'{a:.0f} {b:.0f}' for a,b in q)+'Z')
    o.append(f'<g clip-path="url(#{i0})">'+P(''.join(sh),c2))
    if line:
        for j in range(5):
            yy=min(p[1] for p in pts)+52+j*34; o.append(L('M'+' L'.join(f'{x} {yy+(i%3-1)*9+x*.02+rnd.uniform(-5,5):.0f}' for i,x in enumerate(range(int(pts[0][0]),int(pts[-1][0])+80,80))),line,1.6,opacity='.5',stroke_dasharray='70 26 120 40'))
    return ''.join(o)+'</g>'
def tower(x,y,s=1):  # Ibra's round watch-towers
    return G(P('M-17 0 L-13 -46 H13 L17 0Z','#243E7E')+P('M3 0 L2 -46 H13 L17 0Z','#1B3069')+P('M-16 -46 h6v-7h5v7h5v-7h5v7h5v-7h5v7h1v6h-32Z','#243E7E')+R(-3,-34,5,9,INK['lamp'],2),x,y,s)

def sky(W,H,sx,sy,hor):
    k=INK;o=[R(0,0,W,H,'#0F1F49')]
    o.append(P(f'M0 {hor-330} C{W*.3} {hor-372} {W*.7} {hor-300} {W} {hor-346} V{H} H0Z','#152A62')); o.append(P(f'M0 {hor-232} C{W*.25} {hor-262} {W*.6} {hor-214} {W} {hor-244} V{H} H0Z','#1D3A80')); o.append(P(f'M0 {hor-150} C{W*.3} {hor-176} {W*.7} {hor-128} {W} {hor-158} V{H} H0Z','#2C519F'))
    for r,cl in((250,'#4666AE'),(196,'#7C83B8'),(148,'#C08F9A'),(104,'#EBA77A'),(66,'#F9C985')): o.append(C(sx,sy,r,cl))
    rnd=random.Random(11)
    for _ in range(int(W*H/22000)):
        x,y=rnd.uniform(0,W),rnd.uniform(0,max(40,hor-250));o.append(C(round(x),round(y),round(rnd.uniform(.9,2),1),'#CFDDFB',opacity=round(rnd.uniform(.35,.9),2)))
    return ''.join(o)

def ground(W,H,gy,door):
    k=INK;o=[P(f'M0 {gy-34} C{W*.3} {gy-46} {W*.6} {gy-26} {W} {gy-40} V{H} H0Z','#8E7466'),P(f'M0 {gy-6} C{W*.3} {gy-14} {W*.7} {gy} {W} {gy-10} V{H} H0Z','#A98667')]
    return ''.join(o)
def falaj(W,y):
    """falaj: the stone water channel that runs past every old Sharqiyah village"""
    o=[R(0,y,W,11,'#C9A47A'),R(0,y+11,W,26,'#2F5CB4'),R(0,y+11,W,6,'#1E3F87'),R(0,y+37,W,13,'#B98F64'),R(0,y+50,W,400,'#8A6A55')]
    rnd=random.Random(3);x=0
    while x<W:
        w=rnd.randint(44,86);o.append(R(x+w-1.5,y,2.500,11,'#9A7650'));o.append(R(x+w*.6,y+37,2.500,13,'#93704B'));x+=w
    x=10
    while x<W: w=rnd.randint(16,60);o.append(L(f'M{x} {y+rnd.randint(21,32)}h{w}','#7FA6EA' if rnd.random()<.7 else '#FFD27A',2.200,opacity='.85'));x+=w+rnd.randint(20,90)
    return ''.join(o)

def people(c,box=True):
    """ground = 0, same x-axis as house"""
    sh=E(300,3,52,6,'#6B4326',opacity='.45')
    return sh+G(grandma(c),296,0)+G(boy(c),381,2,1.02)+E(618,22,74,8,'#4E3A35',opacity='.45')+G(nurse(c),610,22)

def desktop(c):
    W,H=1920,760;gy=622;k=INK;dx=-66
    far=[(x,y+34) for x,y in RIDGE_FAR];mid=[(x,y+26) for x,y in RIDGE_MID]
    s=[sky(W,H,700,404,520),ridge(far,'#34549A','#2A4888',760,2,'#4A6BB2'),tower(731,356,1.1),ridge(mid,'#213A78','#1A2F66',760,4),G(palm(150,8,3,True),1210,592),G(palm(120,-6,8,True),1286,596),G(palm(170,10,5,True),1640,598),G(palm(128,-8,9,True),1708,600),
       ground(W,H,gy,330),G(palm(346,-22,2),925,gy-16),G(van(c),640,gy-20,1.2),G(house(c),dx,gy-18),
       P(f'M{240+dx} {gy+8} H{420+dx} L{700+dx} {gy+74} H{110+dx}Z','#FFD27A',opacity='.5'),G(people(c),dx,gy-18),falaj(W,696)]
    return wrap(W,H,''.join(s),c.flip)
def phone(c):
    W,H=780,1200;k=INK;sc=1.2;tx=-206*sc;gy=1062
    s=[sky(W,H,560,800,900),G(ridge(RIDGE_FAR,'#34549A','#2A4888',760,2,'#4A6BB2'),-560,360,1.05),G(ridge(RIDGE_MID,'#213A78','#1A2F66',760,4),-560,380,1.05),ground(W,H,gy,330),
       G(van(c),(672-206)*sc,gy-24,1.62),G(house(c),tx,gy-20,sc),P(f'M{240*sc+tx} {gy+10} H{420*sc+tx} L{690*sc+tx} {gy+66} H{120*sc+tx}Z','#FFD27A',opacity='.5'),G(people(c),tx,gy-20,sc),G(falaj(700,0),0,1128,1.15)]
    return wrap(W,H,''.join(s),c.flip)
def wrap(W,H,b,flip):
    b=f'<g transform="translate({W} 0) scale(-1 1)">{b}</g>' if flip else b
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs()}{b}<rect width="{W}" height="{H}" filter="url(#grain)" opacity=".13" style="mix-blend-mode:overlay"/></svg>'

def doctor(c):
    """portrait 720x720 (drawn on a 360 grid): Omani family doctor, soft light from the left"""
    k=INK;hair,hair2='#2A211E','#4A3A33';sk,sk2,skl='#CF9566','#AB7046','#DFAC80';o=[]
    o.append(R(0,0,360,360,'#2B5FD0'))
    ar='M54 360 V168 C54 96 122 74 180 26 C238 74 306 96 306 168 V360Z'
    o.append(P(ar,'#3F74E2')); o.append(f'<clipPath id="ar"><path d="{ar}"/></clipPath>')
    lat=[];st=42
    for a in range(-1,10):
        for b in range(0,9):
            cx=12+b*st;cy=360-a*st;lat.append(f'<circle cx="{cx}" cy="{cy}" r="21"/><path d="M{cx} {cy-21}L{cx+21} {cy}L{cx} {cy+21}L{cx-21} {cy}Z"/>')
    o.append(f'<g clip-path="url(#ar)" fill="none" stroke="#5C8BEC" stroke-width="2.600" opacity=".75">{"".join(lat)}</g>'); o.append(f'<path d="{ar}" fill="none" stroke="#8FB0F5" stroke-width="4"/>')
    # coat
    o.append(P('M34 360 C36 304 56 278 92 266 L150 244 H212 L268 266 C304 278 324 304 326 360Z',k['white'])); o.append(P('M212 244 L268 266 C304 278 324 304 326 360 H236 C246 316 236 272 212 244Z','#DCE6FA'))
    # neck, shirt, tie-less collar
    o.append(P('M154 196 h54 v44 c-6 20 -48 20 -54 0Z',sk2)); o.append(P('M154 196 h54 v14 c-14 16 -40 16 -54 0Z','#8F5A36',opacity='.55'))
    o.append(P('M146 238 L181 276 L216 238 L236 262 L210 360 H152 L126 262Z','#BFD4FB')); o.append(P('M181 276 L216 238 L236 262 L210 360 H181Z','#A5C0F5'))
    o.append(P('M150 230 L181 272 L160 292 L136 250Z','#DCE8FF')); o.append(P('M212 230 L181 272 L202 292 L226 250Z','#C6D9FB')); o.append(L('M181 276 V360','#86A6E6',1.800)); [o.append(C(181,y,2.300,'#6B8FDC')) for y in(300,324,348)]
    # lapels
    o.append(P('M138 246 L118 262 L124 300 L112 308 L156 360 H166Z',k['white'])); o.append(P('M224 246 L244 262 L238 300 L250 308 L208 360 H196Z','#EEF3FE')); o.append(L('M138 246 L118 262 L124 300 L112 308 L156 360M224 246 L244 262 L238 300 L250 308 L208 360','#B9C8E8',2.200))
    # badge
    o.append(R(74,304,34,42,k['white'],4)); o.append(f'<rect x="74" y="304" width="34" height="42" rx="4" fill="none" stroke="#B9C8E8" stroke-width="1.600"/>'); o.append(R(86,299,10,8,k['teal'],2)); o.append(c.logo(80,309,22,k['royal'])); o.append(L('M80 337h22M84 341.500h14','#B9C8E8',2))
    # stethoscope
    o.append(L('M150 226 C116 262 112 306 128 332 M212 226 C250 262 248 300 240 322','#16295C',6)); o.append(L('M150 226 C116 262 112 306 128 332 M212 226 C250 262 248 300 240 322','#35509A',1.800)); o.append(C(240,331,12,'#8FA2CC')); o.append(C(240,331,8,'#E3EBFA')); o.append(C(240,331,3.400,'#8FA2CC'))
    o.append(P('M150 230 L181 272 L160 292 L136 250Z','#DCE8FF')); o.append(P('M212 230 L181 272 L202 292 L226 250Z','#C6D9FB')); o.append(C(128,334,4.5,'#16295C'))
    # ears + head
    o.append(E(130,146,9,14,sk2)); o.append(E(232,146,9,14,sk2)); o.append(L('M128 141 q-3 6 2 11M234 141 q3 6 -2 11','#8F5A36',1.800))
    hd='M133 132 C131 176 146 214 181 217 C216 214 231 176 229 132 C228 96 210 80 181 80 C152 80 134 96 133 132Z'
    o.append(P(hd,sk)); o.append(P('M133 132 C131 166 140 196 160 210 C146 180 144 140 152 100 C140 108 133.500 118 133 132Z',skl,opacity='.8')); o.append(P('M196 82 C216 88 228 104 229 132 C231 176 216 214 181 217 C206 196 214 140 196 82Z',sk2,opacity='.38'))
    # beard: short and tidy
    o.append(P('M132 140 C130 184 146 221 181 222 C216 221 232 184 230 140 C229 156 227 170 219 180 C211 186 202 176 193 172 C187 169.500 175 169.500 169 172 C160 176 151 186 143 180 C135 170 133 156 132 140Z','#2A211E')); o.append(P('M193 172 C202 176 211 186 219 180 C227 170 229 156 230 140 C232 184 216 221 181 222 C204 210 208 190 193 172Z','#1A1412'))
    o.append(P('M160 185 C168 181 194 181 202 185 C197 200 165 200 160 185Z','#8E4436')); o.append(P('M163.500 185.500 C171 183.500 191 183.500 198.500 185.500 C193 194 169 194 163.500 185.500Z','#FFFFFF'))
    # hair: side parting
    o.append(P('M130 140 C122 106 128 68 164 62 C196 54 232 66 235 100 C237 114 235 128 232 140 C228 130 228 120 222 112 C204 112 176 108 160 98 C150 104 140 112 138 122 C135 128 133 134 130 140Z',hair)); o.append(L('M160 97 C150 90 146 82 148 72 M176 68 C196 64 214 70 224 84 M186 82 C202 80 214 86 224 98',hair2,2.600))
    # eyes, brows, nose
    for x in(161,202):
        o.append(P(f'M{x-11} 143 C{x-6} 135.500 {x+6} 135.500 {x+11} 143 C{x+5} 149 {x-5} 149 {x-11} 143Z',k['white'])); o.append(C(x,142.600,5.200,'#3B2318')); o.append(C(x-1.600,140.800,1.500,k['white'])); o.append(L(f'M{x-11.500} 143 C{x-6} 135 {x+6} 135 {x+11.500} 143','#1C1614',2.600)); 
    o.append(P('M147 129 C152 122 164 120 173 126 L172 130 C163 126.500 154 127 147 129Z',hair)); o.append(P('M216 129 C211 122 199 120 190 126 L191 130 C200 126.500 209 127 216 129Z',hair))
    o.append(L('M184 142 C187 152 190 160 188 164 C185 168 178 168 174 165','#94603B',2.400)); o.append(E(150,160,7,4,'#D9775A',opacity='.28')); o.append(E(211,160,7,4,'#D9775A',opacity='.28'))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="36 34 290 290" width="720" height="720">{defs()}{"".join(o)}<rect width="360" height="360" filter="url(#grain)" opacity=".12" style="mix-blend-mode:overlay"/></svg>'

if __name__=='__main__':
    open('h0r.svg','w').write(desktop(Ctx(False)));open('h0d.svg','w').write(desktop(Ctx(True)));open('h0m.svg','w').write(phone(Ctx(False)))
    open('doc.svg','w').write(doctor(Ctx(False)))
