# Schneidet die Aufnahmen aus backen.mjs zu und schreibt site/img/welt/held-*.avif. Aufruf aus werkstatt/
from PIL import Image;import subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
Z='../site/img/welt/';N=['nacht','abend','morgen','vormittag','mittag','nachmittag','gold'];J=[]
farben={}
for n in N:
  for s in('','-s'):
    q=Image.open(f'out/kopf/q-{n}{s}.png').convert('RGB').crop((0,0,2560,1380))
    h=Image.open(f'out/kopf/h-{n}{s}.png').convert('RGB').crop((0,600,900,1500))
    a=n+('-schnee' if s else '')
    J+=[(q.resize((1600,862),3),f'held-{a}-1600',58),(q,f'held-{a}-2560',50),(h,f'held-{a}-hoch',56)]
    if not s:
      w=lambda i,y:'#%02x%02x%02x'%i.crop((0,y,i.width//3,y+20)).resize((1,1),4).getpixel((0,0))
      farben[n]=[w(q,0),w(q,300),w(q,600),w(h,0),w(h,90)]
def f(j):
  i,n,q=j;p=f'out/kopf/{n}.png';i.save(p);subprocess.run(['avifenc','-q',str(q),'-s','4','-j','4','--yuv','420',p,Z+n+'.avif'],check=True,capture_output=True);os.remove(p)
with ThreadPoolExecutor(4) as e:list(e.map(f,J))
for n in('1600','hoch'):
  i=[j for j in J if j[1]==f'held-abend-{n}'][0];i[0].save(Z+f'held-abend-{n}.webp',quality=80)
print(farben);print(sum(os.path.getsize(Z+j[1]+'.avif') for j in J)//1024,'KB',[(j[1],os.path.getsize(Z+j[1]+'.avif')//1024) for j in J[:6]])
