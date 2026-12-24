"Runde 5: neues Kopfbild, Tageszeiten, Schnee, Schaufenster. ex5.py <abend|tag|schatten|schnee|laden> <quer|hoch>"
import sys,os,json,subprocess
from post import *
import post, export_teile as X
O=X.O
KW=lambda p:(ABEND,.60 if p else .58,dict(sterne=150 if p else 260,kz=(.33,.0),wolken=.42,glut=(.3,.35) if p else (.8,.45)))
def abend(p):
    q='h5p' if p else 'h5'; st,hor,k=KW(p)
    for art in('lit','dark'): bild(zusammen(q,art,st,hor,**k)).save(f'out/{q}_{art}_f.png')
    n='herop' if p else 'hero'; br=(900,) if p else (1600,2560)
    X.satz(q+'_lit_f',n,br,58 if p else 60); X.satz(q+'_dark_f',n+'-dunkel',br,36 if p else 42); os.system(f'cp out/{q}_folge.png out/{q}s_folge.png'); X.karte(q+'s',n+'-karte',480 if p else 800,True)
def tag(p):
    s='p' if p else ''; q='h5'+s; hor=.60 if p else .58
    for i in(0,1):
        a=lade(f'out/tag{i}{s}.png'); h,w=a.shape[:2]; z=np.asarray(Image.open(f'out/{q}_tiefe.png').convert('L').resize((w,h),Image.BICUBIC),float)/255
        Y=np.linspace(0,1,h)[:,None]; f=np.clip((.33-z)/.33,0,1)**1.35*.6*(.55+.45*S((Y-hor+.28)/.28)); f=f[...,None]
        a[...,:3]=a[...,:3]*(1-f)+H('#c4d4dc')*(.9+.1*i)*f
        im=bild(a); b=900 if p else 1600; X.avif(X.gr(im,b),f'zeit-{"hoch" if p else "quer"}{i}.avif',50); print('tag',i)
def schatten(p):
    b=(600,1222) if p else (1066,625)
    for k in range(8):
        L=[]
        for j in range(3):
            im=Image.open(f'out/sonne/{"p" if p else "q"}{k*3+j:02d}.png'); a=np.asarray(im,float); a=a/(65535 if a.max()>255 else 255); a=a[...,0] if a.ndim==3 else a
            a=np.clip(a,0,1)**.55; L.append(Image.fromarray((a*255).round().astype('uint8')).resize(b,Image.LANCZOS))
        X.avif(Image.merge('RGB',L),f'zeit-{"hoch" if p else "quer"}-s{k}.avif',40,True)
    print('schatten ok')
def schnee(p):
    a=lade('out/schneep.png' if p else 'out/schnee.png'); h,w=a.shape[:2]; q='h5p' if p else 'h5'; hor=.60 if p else .58; z=np.asarray(Image.open(f'out/{q}s_tiefe.png').convert('L').resize((w,h),Image.BICUBIC),float)/255
    Y=np.linspace(0,1,h)[:,None]; f=(np.clip((.33-z)/.33,0,1)**1.35*.62*(.55+.45*S((Y-hor+.28)/.28)))[...,None]; a[...,:3]=a[...,:3]*(1-f)+H('#c9a08f')*f; a[...,3:]*=1-f*.75; im=bild(a); X.avif(X.gr(im,900 if p else 1600),f'schnee-{"hoch" if p else "quer"}.avif',46)
    e=Image.open('out/h5p_lit_f.png' if p else 'out/h5_lit_f.png').convert('RGBA'); Image.alpha_composite(e,im.convert('RGBA').resize(e.size)).convert('RGB').save(f'out/_schneeprobe{"p" if p else ""}.png')
if __name__=='__main__':
    p=sys.argv[2]=='hoch'
    for t in sys.argv[1].split(','): globals()[t](p)
