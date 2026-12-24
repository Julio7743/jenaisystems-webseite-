"""Filmverzeichnis, Wege und dunkle Ausschnitte für haeuser.js"""
import json,glob,os,re,sys; import numpy as np; from PIL import Image
R=os.path.expanduser('~/Work/jenaisystems-ki-angebote/site/'); Z=R+'img/haus/'
for jz,s in(('w',''),('s','-s')):
    A={os.path.basename(os.path.dirname(p)):json.load(open(p)) for p in sorted(glob.glob(f'out/tfilm/{jz}/*/bogen.json'))}; A={k:v for k,v in A.items() if os.path.exists(Z+k+s+'.avif')}
    if A: json.dump(A,open(f'{Z}filme{s}.json','w'),separators=(',',':')); print(jz,len(A),os.path.getsize(f'{Z}filme{s}.json')//1024,'KB')
    p=f'out/th/tal-jena{"_s" if s else ""}_aus.png'
    if os.path.exists(p):
        im=Image.open(p).convert('RGBA'); k=im.width/64
        for n,(x0,x1,y0,y1) in dict(turm=(3.6,6.5,0,9.2),plan=(-8.9,-2.9,5.6,10.9)).items():
            c=np.asarray(im.crop((round((x0+32)*k),round(y0*k),round((x1+32)*k),round(y1*k)))).astype(np.float32); h,w=c.shape[:2]; f=round(.45*k); r=lambda m,a,b:np.minimum(1,np.minimum((np.arange(m)+1)/f if a else 9,(m-np.arange(m))/f if b else 9)); m=r(w,1,1)[None]*r(h,y0>0,1)[:,None]; c[...,3]*=m*m*(3-2*m); Image.fromarray(c.astype(np.uint8)).save(f'{Z}fleck-{n}{s}-aus.avif',quality=52)
W=json.load(open('out/th/weg-jena.json')); O=[]
for P in W: O.append([[round(x,2),round(z,2),round(max(.62,1-max(0,42.3/q-46+20)*.016),2)] for x,z,q in P[::3] if z>-25])
p=R+'haeuser.js'; s=open(p).read(); s=re.sub(r'/\*WEGE\*/.*?/\*ENDE\*/','/*WEGE*/'+json.dumps(O,separators=(',',':'))+'/*ENDE*/',s,flags=re.S); open(p,'w').write(s); print([len(o) for o in O],O[0][0],O[0][-1])
