"""Filmverzeichnis, Wege und dunkle Ausschnitte für haeuser.js"""
import json,glob,os,re,sys; import numpy as np; from PIL import Image
R=os.path.dirname(os.path.realpath(__file__))+'/../../site/'; Z=R+'img/haus/'
for jz,s in(('w',''),('s','-s')):
    A={os.path.basename(os.path.dirname(p)):json.load(open(p)) for p in sorted(glob.glob(f'out/tfilm/{jz}/*/bogen.json'))}; A={k:v for k,v in A.items() if os.path.exists(Z+k+s+'.avif')}
    alt=f'{Z}filme{s}.json'; A={**(json.load(open(alt)) if os.path.exists(alt) else {}),**A} # nur neu gerechnete Filme ersetzen
    if A: json.dump(A,open(f'{Z}filme{s}.json','w'),separators=(',',':')); print(jz,len(A),os.path.getsize(f'{Z}filme{s}.json')//1024,'KB')
    p=f'out/th/tal-jena{"_s" if s else ""}_aus.png'
    if os.path.exists(p):
        im=Image.open(p).convert('RGBA'); k=im.width/64
        for n,(x0,x1,y0,y1) in dict(turm=(3.6,6.5,0,9.2),plan=(-8.9,-2.9,5.6,10.9)).items():
            c=np.asarray(im.crop((round((x0+32)*k),round(y0*k),round((x1+32)*k),round(y1*k)))).astype(np.float32); h,w=c.shape[:2]; f=round(.45*k); r=lambda m,a,b:np.minimum(1,np.minimum((np.arange(m)+1)/f if a else 9,(m-np.arange(m))/f if b else 9)); m=r(w,1,1)[None]*r(h,y0>0,1)[:,None]; c[...,3]*=m*m*(3-2*m); Image.fromarray(c.astype(np.uint8)).save(f'{Z}fleck-{n}{s}-aus.avif',quality=52)
if not os.path.exists('out/th/baum-jena.json'): sys.exit() # ohne neues Tal bleiben Wege und Bäume, wie sie sind
W=json.load(open('out/th/weg-jena.json')); O=[]
for P in W: O.append([[round(x,2),round(z,2),round(max(.62,1-max(0,42.3/q-46+20)*.016),2)] for x,z,q in P[::3] if z>-25])
p=R+'haeuser.js'; s=open(p).read(); s=re.sub(r'/\*WEGE\*/.*?/\*ENDE\*/','/*WEGE*/'+json.dumps(O,separators=(',',':'))+'/*ENDE*/',s,flags=re.S); open(p,'w').write(s); print([len(o) for o in O],O[0][0],O[0][-1])

# Vordere Bäume: Spaziergänger verschwinden dahinter
B=json.load(open('out/th/baum-jena.json')); K=64; pad=4; BX=[]; x=0
for i,zb,x0,x1,z0,z1 in B: x0-=.08;x1+=.08;z0-=.12;z1+=.1; BX.append([i,zb,x0,z1,x1-x0,z1-z0,x]); x+=round((x1-x0)*K)+pad
Wa=x; Ha=max(round(b[5]*K) for b in BX)
for s_ in('','-s'):
    im=Image.open(f'out/th/tal-jena{s_.replace("-","_")}_baum.png').convert('RGBA'); k=im.width/64; A=Image.new('RGBA',(Wa,Ha))
    for i,zb,x0,z1,w,h,sx in BX: A.paste(im.crop((round((x0+32)*k),round((13.48-z1)*k),round((x0+w+32)*k),round((13.48-z1+h)*k))).resize((round(w*K),round(h*K)),Image.LANCZOS),(sx,0))
    A.save(f'{Z}x-baum{s_}.avif',quality=55); print('Bäume',A.size,os.path.getsize(f'{Z}x-baum{s_}.avif')//1024,'KB')
J=[[i,round(zb,2),round(x0,3),round(z1,3),round(w,3),round(h,3),round(sx/max(1,Wa-w*K)*100,3),round(Wa/K/w*100,1),round(Ha/K/h*100,1)] for i,zb,x0,z1,w,h,sx in BX]
s=open(p).read(); s=re.sub(r'/\*BAUM\*/.*?/\*ENDE\*/','/*BAUM*/'+json.dumps(J,separators=(',',':'))+'/*ENDE*/',s,flags=re.S); open(p,'w').write(s)
