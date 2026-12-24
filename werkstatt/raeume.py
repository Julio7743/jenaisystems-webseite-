from PIL import Image
import subprocess,os,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
from post_mehr import eins
import json
W=json.load(open('ziel.json')) if os.path.exists('ziel.json') else '../site/img/welt/'
N=sys.argv[1:] or 'beratung gestaltung entwicklung agenten automatik pruefung'.split()
def av(im,z,q): t=f'out/_{z}.png'; im.save(t); subprocess.run(['avifenc','-q',str(q),'-s','4','-j','2','-y','420',t,W+z+'.avif'],check=True,stdout=subprocess.DEVNULL); os.remove(t); return os.path.getsize(W+z+'.avif')//1024
def f(n):
    r=[]
    for art in('lit','dark'):
        eins('w-'+n,art); im=Image.open(f'out/w-{n}_f.png' if art=='lit' else f'out/w-{n}_dark_f.png').convert('RGB'); w,h=im.size; im=im.crop((round(w*.0225),0,round(w*.9775),round(h*.955)))
        g=lambda b:im.resize((b,round(im.height*b/im.width)),Image.LANCZOS)
        if art=='lit': r+=[av(g(720),f'w-{n}-720',50),av(g(1440),f'w-{n}-1440',48)]; g(720).save(W+f'w-{n}-720.webp',quality=78,method=6)
        else: r+=[av(g(720),f'w-{n}-aus',44)]
    return n,r
with ThreadPoolExecutor(3) as e: [print(*x) for x in e.map(f,N)]
