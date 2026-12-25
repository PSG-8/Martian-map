import sys; sys.path.insert(0,'v2')
import re
src=open('v2/art.py').read(); m=re.search(r"def hexmark.*?(?=\nclass Ctx)",src,re.S); exec(m.group(0))
def one(flip):
    X=lambda x,w: (1536-x-w) if flip else x
    r=3 if flip else -3
    bx=X(530,44); vx=X(588,222)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="864" viewBox="0 0 1536 864">
<g opacity=".93"><g transform="translate({vx} 424) scale(1)">{hexmark('#1F57D6')}</g>
<text x="{vx+68}" y="466" font-family="Outfit" font-weight="700" font-size="31" fill="#142A5C"><tspan fill="#1F57D6">i</tspan>Lab<tspan fill="#1F57D6">@</tspan>home</text></g>
<g opacity=".93" transform="rotate({r} {bx+22} 606) translate({bx} 585) scale(.68)">{hexmark('#1F57D6')}</g></svg>'''
for f,n in((0,'l'),(1,'lf')): open(f'v3/{n}.svg','w').write(one(f))
