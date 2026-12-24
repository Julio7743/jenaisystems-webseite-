"Bilder der Branchenseiten nach site/img/welt/: export_branchen.py [name …]"
import sys,os,subprocess
from PIL import Image
from post_mehr import eins
O='../site/img/welt/'
def avif(im,z,q): t=f'out/_{z}.png'; im.save(t); subprocess.run(['avifenc','-q',str(q),'-s','4','-j','4','-y','420',t,O+z],check=True,stdout=subprocess.DEVNULL); os.remove(t)
def gr(im,b): return im if im.width==b else im.resize((b,round(im.height*b/im.width)),Image.LANCZOS)
zi=lambda im:im.crop((round(im.width*.0225),0,round(im.width*.9775),round(im.height*.955)))
B={'halle':('b-halle',(720,1440),lambda im:zi(im).crop((0,round(im.height*.016),round(im.width*.955),round(im.height*.955)))),'zeichnung':('b-zeichnung',(720,1440),zi),'salon':('b-salon',(720,1440),zi),'zeile':('b-zeile',(720,1440),lambda im:im),
'zeile-laden':('b-tuer-laden',(480,960),lambda im:im),'zeile-cafe':('b-tuer-cafe',(480,960),lambda im:im),'zeile-salon':('b-tuer-salon',(480,960),lambda im:im)}
for q in sys.argv[1:] or B:
    n,br,f=B[q]; eins(q); im=f(Image.open(f'out/{q}_f.png').convert('RGB')); print(n,im.size)
    for b in br: avif(gr(im,b),f'{n}-{b}.avif',50)
    gr(im,br[0]).save(O+f'{n}-{br[0]}.webp',quality=78,method=6)
