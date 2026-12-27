"Innenräume für die Website: innen_export.py <laden|laden-s|…>  Standbild (720/1440) und Film (72 Bilder, 6 Sekunden)"
import sys,os,subprocess,shutil
from post import *
O='../site/img/welt/'
def licht(a):
    h,w=a.shape[:2]; o=a[...,:3]*a[...,3:]+H('#13233f')*(1-a[...,3:]); g=np.clip(o-.66,0,1)*np.array([1,.8,.5]); o=1-(1-np.clip(o,0,1))*(1-unscharf(g*1.4,w/80)*.45)
    im=Image.fromarray((o.clip(0,1)*255).round().astype('uint8')); return im.crop((round(w*.0225),0,round(w*.9775),round(h*.955)))
def avif(q,ziel,*L,mehr=()): subprocess.run(['avifenc','-q',str(q),'-s','4','-j','4','-y','420',*mehr,*L,ziel],check=True,stdout=subprocess.DEVNULL)
for r in sys.argv[1:]:
    b=licht(lade(f'out/i-{r}.png')); V=b.width/b.height
    for w in(1440,720):
        i=b.resize((w,round(w/V)//2*2),Image.LANCZOS); i.save(f'out/_{r}{w}.png'); avif(56,f'{O}i-{r}-{w}.avif',f'out/_{r}{w}.png'); w==720 and i.save(f'{O}i-{r}-720.webp',quality=78,method=6)
    d=f'out/film/_{r}'; os.makedirs(d,exist_ok=True); L=[]
    for i in range(72): im=licht(lade(f'out/film/i-{r}_{i:02d}.png')).resize((960,round(960/V)//2*2),Image.LANCZOS); L.append(f'{d}/{i:02d}.png'); im.save(L[-1])
    avif(44,f'{O}film-i-{r}.avif',*L,mehr=('--fps','12','--repetition-count','0','-k','72')); shutil.rmtree(d); print(r,V,[os.path.getsize(f'{O}{n}')//1024 for n in(f'i-{r}-1440.avif',f'i-{r}-720.avif',f'i-{r}-720.webp',f'film-i-{r}.avif')])
