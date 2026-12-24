# Schreibt die Aufnahmen aus backen.mjs als site/img/welt/held-*.avif. ausgeben.py <quer|hoch> <zielordner> [zeiten]
from PIL import Image;import subprocess,os,sys,glob
from concurrent.futures import ThreadPoolExecutor
a,Z=sys.argv[1:3];J=[]
for p in sorted(glob.glob(f'out/kopf/{a[0]}-*.png')):
  n=os.path.basename(p)[2:-4]
  if len(sys.argv)>3 and n.split('-')[0] not in sys.argv[3].split(','): continue
  aus='-aus' in n; i=Image.open(p).convert('RGB')
  if a=='quer': J+=[(i.resize((1600,938),3),f'held-{n}-1600',50 if aus else 56),(i,f'held-{n}-2560',42 if aus else 48)]
  else: J+=[(i,f'held-{n}-hoch',46 if aus else 52)]
def f(j):
  i,n,q=j;p=f'out/kopf/_{n}.png';i.save(p);subprocess.run(['avifenc','-q',str(q),'-s','5','-j','3','--yuv','420',p,f'{Z}/{n}.avif'],check=True,capture_output=True);os.remove(p);return os.path.getsize(f'{Z}/{n}.avif')
with ThreadPoolExecutor(3) as e:g=list(e.map(f,J))
print(len(J),'Bilder',sum(g)//1024,'KB, größtes',max(g)//1024)
