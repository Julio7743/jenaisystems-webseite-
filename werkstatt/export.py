import os,sys,subprocess
from post import *
from post_mehr import eins
O='../site/img/welt/'; os.makedirs(O,exist_ok=True)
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
def post(n,art='lit'):
    f=f'out/{n}_{art}.png'; z=f'out/{n}_{art}_f.png' if art!='lit' else f'out/{n}_f.png'
    if os.path.exists(f) and (not os.path.exists(z) or os.path.getmtime(z)<os.path.getmtime(f)): eins(n,art)
R7=['holz','check','schulung','auto','wissen','chat','projekt','eingang']
G=[f'gang{i}' for i in range(11)]+[f'gangp{i}' for i in range(11)]
for n in R7+G+['laden','ladenp','stern','sternp','morgen','morgenp','tisch','s1','s2','s3','s4','jwink','jzeig','werk']: post(n)
satz('hero_lit_f','hero',(1600,2560),60); satz('hero_dark_f','hero-dunkel',(1600,2560),42); satz('herop_lit_f','herop',(900,),58); satz('herop_dark_f','herop-dunkel',(900,),36)
karte('hero','hero-karte',800,True); karte('herop','herop-karte',480,True)
# Zimmer: Geschossdecke unten und Wandkanten abschneiden (das Projektbild ist schon passend gerahmt)
zi=lambda im:(round(im.width*.0225),0,round(im.width*.9775),round(im.height*.955))
for n in R7: satz(n+'_f','z-'+n,(720,1440),50,zu=None if n=='projekt' else zi)
satz('laden_f','laden',(1100,2200),48); satz('stern_f','stern',(1200,2400),48); satz('morgen_f','morgen',(1200,2400),50)
for n in('s1','s2','s3','s4'): satz(n+'_f',n,(480,960),52)
satz('ladenp_f','ladenp',(900,),50); satz('sternp_f','sternp',(900,),50); satz('morgenp_f','morgenp',(900,),50)
satz('tisch_f','tisch',(550,1100),52); satz('jwink_f','jwink',(320,640),55); satz('jzeig_f','jzeig',(320,640),55)
for g in G:
    if da(g+'_f') and neu(g+'.avif',g+'_f'):
        im=Image.open(f'out/{g}_f.png'); avif(gr(im,1680 if 'p' not in g else 820),g+'.avif',42 if '10' not in g else 52); print('ok',g)
        if g=='gang10': gr(im,1200).save(O+'gang10.webp',quality=78,method=6)
    karte(g,g+'-t',420 if 'p' not in g else 260)
if da('laden_f') and neu('laden-klein.webp','laden_f'):
    im=Image.open('out/laden_f.png'); w,h=im.size; im.crop((int(w*.36),int(h*.48),int(w*.86),int(h*.48+w*.5*400/560))).resize((560,400),Image.LANCZOS).save(O+'laden-klein.webp',quality=80,method=6)
if da('werk_f'):
    satz('werk_f','werk-fertig',(750,1500),50)
    if neu('werk-ton-1500.avif','werk_ton'):
        from post import zusammen
        o=zusammen('werk','ton',NACHT,.8,sterne=0,wolken=0,kz=(.05,0),dunst='#2d4068',glut=(.7,.1)); a=lade('out/werk_ton.png'); t=a[...,:3]*a[...,3:]+H('#c9bfae')*(1-a[...,3:]); bild(t).save('out/werk_ton_f.png')
        a=lade('out/werk_draht.png'); bild(a[...,:3]*a[...,3:]+H('#0f2436')*(1-a[...,3:])).save('out/werk_draht_f.png')
        satz('werk_ton_f','werk-ton',(750,1500),48); satz('werk_draht_f','werk-draht',(750,1500),44)
# ---- Runde 4
for n in('p1','p2','p3','frage','erde','demo','demop','jtag'):
    f=f'out/{n}_lit.png'; z=f'out/{n}_f.png'
    if os.path.exists(f) and (not os.path.exists(z) or os.path.getmtime(z)<os.path.getmtime(f)):
        if n[:4]=='demo': eins(n)
        else: bild(lade(f)).save(z)
for n in('p1','p2','p3'): satz(n+'_f',n,(560,1120),50,80)
satz('frage_f','frage',(480,960),52); satz('jtag_f','jtag',(320,640),55); satz('erde_f','erde',(1200,2400),46,76)
satz('demo_f','demo',(960,1920),58,82); satz('demop_f','demop',(1100,),56,80)
if da('bus') and neu('bahn-640.avif','bus'):
    im=Image.open('out/bus.png'); im=im.resize((640,round(im.height*640/im.width)),Image.LANCZOS); avif(im,'bahn-640.avif',58); im.save(O+'bahn-640.webp',quality=82,method=6); print('ok bahn',im.size)
