import re,json
src=open('../v4/build.py').read().replace("../v2/art.py","../v2/art.py");exec(src.split("# scene:")[0]);exec(re.search(r"def lock.*?(?=def stamps)",src,re.S).group(0))
json.dump({'n':'<svg xmlns="http://www.w3.org/2000/svg" width="864" height="864">'+lock(311,541,36,1,1,0,0)+'</svg>','b':'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">'+lock(508,600,104,0,0,0,0)+'</svg>'},open('lg.json','w'))
