import re,sys,subprocess
from PIL import Image,ImageOps,ImageFilter,ImageChops
import numpy as np
exec(re.search(r"def hexmark.*?(?=\nclass Ctx)",open('../v2/art.py').read(),re.S).group(0))
# scene: list of (cx, cy, mark size, rotate, skewY, light?)
L={0:[(702,458,80,0,0,0),(552,607,33,-3,0,0)],1:[(395,690,66,0,0,0)],3:[(630,730,68,1.5,0,0)],9:[(364,581,46,5,0,0)],5:[(596,624,96,0,0,0)],8:[(767,565,36,1,0,0)],10:[(507,692,80,0,11,0)],6:[(604,436,104,-.3,0,1)]}
def lock(cx,cy,m,r,sk,light,flip):
    if flip: cx=1536-cx; r=-r; sk=-sk
    c1,c2=('#FFFFFF','#FFFFFF') if light else ('#1F57D6','#142A5C'); f=m*.30; H=m+f*1.12
    a='#BFD3FF' if light else '#1F57D6'
    return f'<g opacity=".94" transform="translate({cx} {cy}) rotate({r}) skewY({sk})"><g transform="translate({-m/2} {-H/2}) scale({m/64})">{hexmark(c1)}</g><text text-anchor="middle" x="0" y="{H/2-f*.12}" font-family="Outfit" font-weight="700" font-size="{f}" fill="{c2}"><tspan fill="{a}">i</tspan>Lab<tspan fill="{a}">@</tspan>home</text></g>'
def stamps(flip):
    o=''
    for k in range(5):
        x=490+k*62; x=1536-x if flip else x; full=k<4
        o+=f'<circle cx="{x}" cy="556" r="21" fill="{"#fff" if full else "none"}" fill-opacity=".95" stroke="#fff" stroke-opacity=".75" stroke-width="2.5"/>'
        if full:o+=f'<g transform="translate({x-13} 543) scale(.41)">{hexmark("#1F57D6")}</g>'
    return o
svgs={}
for n,ls in L.items():
    for fl in(0,1):
        svgs[f'{n}{"f" if fl else ""}']='<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="864">'+''.join(lock(*l,fl) for l in ls)+(stamps(fl) if n==6 else '')+'</svg>'
import json; json.dump(svgs,open('logos.json','w'))
