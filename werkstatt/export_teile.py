import os,sys,subprocess
from post import *
from post_mehr import eins
O=os.environ.get('ZIEL','../site/img/welt/'); os.makedirs(O,exist_ok=True)
def da(p): return os.path.exists('out/'+p+'.png')
def neu(z,q): # nur, wenn die Quelle neuer ist
    return not os.path.exists(O+z) or os.path.getmtime(O+z)<os.path.getmtime('out/'+q+'.png')
def avif(im,z,q,s444=False,alpha=False):
    t=f'out/_{os.path.basename(z)}.png'; im.save(t); subprocess.run(['avifenc','-q',str(q),'--qalpha','70','-s','4','-j','4','-y','444' if s444 else '420',t,O+z],check=True,stdout=subprocess.DEVNULL); os.remove(t)
def gr(im,b): return im if im.width==b else im.resize((b,round(im.height*b/im.width)),Image.LANCZOS)
def satz(q,name,breiten,qa=50,qw=78,zu=None):
    if not da(q) : print('fehlt',q); return
    if not neu(f'{name}-{breiten[-1]}.avif',q): return
    im=Image.open('out/'+q+'.png'); im=im.crop(zu(im)) if zu else im
    for b in breiten: avif(gr(im,b),f'{name}-{b}.avif',qa)
    gr(im,breiten[0]).save(O+f'{name}-{breiten[0]}.webp',quality=qw,method=6); print('ok',name)
def karte(q,name,b,folge=False):
    if not da(q+'_tiefe') or not neu(name+'.avif',q+'_tiefe'): return
    a=Image.open(f'out/{q}_tiefe.png').convert('RGBA'); L=np.asarray(a,float); z=L[...,0]*(L[...,3]>127); z=np.where(z>0,np.maximum(z,9),0)
    z=Image.fromarray(z.astype('uint8')).filter(ImageFilter.MaxFilter(3)); z=z.resize((b,round(a.height*b/a.width)),Image.BOX if not folge else Image.BILINEAR)
    g=Image.open(f'out/{q}_folge.png').convert('L').resize(z.size,Image.BILINEAR) if folge else z
    avif(Image.merge('RGB',(z,g,z)),name+'.avif',82,True)
