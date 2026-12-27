"""Gemeinsame Teile der Tonhäuser. Je Haus nur Dach mit Schild und Fenster; Wand und Erdgeschoss je Farbe, Tafel, Figuren, Laterne und Straße einmal für alle.
th_teile5.py <ziel> <teil…>   teil: d:<haus> f:<haus>=<farbname> tafel quer luecke weg brett brettn p1… tal-<name>"""
import sys,math,os; import numpy as np; from PIL import Image
C=math.cos(math.radians(11)); OB,UN=float(os.environ.get('OB','25.6')),-1.25; ziel=sys.argv[1]; os.makedirs(ziel,exist_ok=True); SUF=os.environ.get('SUF',''); AN_=SUF.replace('_','-'); Q=int(os.environ.get('Q','62'))
W2=('assi','umset','schul','quer','startb','potenb'); BB=dict(brett=27,brettm=18.6,weg=27,luecke=2.4)
def ein(p): a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; return a
def aus(a,n,q=Q):
    a=np.clip(a,0,1).copy(); al=a[...,3:]; a[...,:3]=np.where(al>0,a[...,:3]/np.maximum(al,1e-4),0); a=(a*255+.5).astype(np.uint8); im=Image.fromarray(a); im=im.convert('RGB') if a[...,3].min()>253 else im; p=f'{ziel}/{n}{AN_}.avif'; im.save(p,quality=q,speed=5); print(n,im.size,os.path.getsize(p)//1024,'KB')
def kachel(a,ue): n=a.shape[0]-ue; k=a[:n].copy(); t=np.linspace(0,1,ue)[:,None,None]; t=t*t*(3-2*t); k[:ue]=a[:ue]*t+a[n:]*(1-t); return k
def blende(a,oben=0,unten=0):
    a=a.copy()
    if oben: a[:oben]*=np.linspace(0,1,oben)[:,None,None]
    if unten: a[-unten:]*=np.linspace(1,0,unten)[:,None,None]
    return a
def rand(a,b,u,y,brett=False): # Schatten auf dem Hang läuft weich aus, Pflaster neben dem Haus blendet in die durchgehende Straße
    a=a.copy(); H,W=a.shape[:2]; X=np.abs(np.arange(W)/u-b/2-1.3); s=lambda t:(lambda v:v*v*(3-2*v))(np.clip(t,0,1)); yp=y(.03); r_=int(.02*u)
    dunkel=(a[...,:3].max(2)<.02)&(a[...,3]<.9); f=(s((np.arange(H)-y(.72))/(y(.2)-y(.72)))[:,None]*s((b/2+1.25-X)/.8)[None]); f*=(s((yp-np.arange(H))/(yp-y(.36))))[:,None]*(1 if b in(8,18.6) and not brett else .3); f[yp+r_:]=1; a*=np.where(dunkel,f,1)[...,None]
    a[y(.13):]*=s((b/2+.68-X)/.3)[None,:,None]; return a
def teil(t):
    art,_,n=t.rpartition(':'); n,_,fn=n.partition('=')
    if n[:4]=='tal-': # Hintergrund: unten weich auslaufend. Schreibtisch ganz, fürs Handy je ein Ausschnitt
        im=Image.open(f'out/th/{n}{SUF}.png').convert('RGBA'); a=ein(f'out/th/{n}{SUF}.png'); hd=a.shape[1]; k=int(a.shape[0]*.06); qt=int(os.environ.get('QT','44')); b=int(hd*14.4/64)
        for i,x in ((1,.29),(2,.5),(3,.71)) if n=='tal-jena' else ((2,.5),): x0=int(hd*x-b/2); aus(blende(a[:int(hd*12.3/64),x0:x0+b],unten=int(hd*.042)),f'{n}-m{i}',50)
        Z=min(hd,2560 if n=='tal-jena' else 2240); zh=round(a.shape[0]*Z/hd); g=np.stack([np.asarray(Image.fromarray(a[...,c]).resize((Z,zh),3)) for c in range(4)],-1).clip(0,1); k=int(zh*.11); v=np.linspace(1,0,k); g[-k:]*=(v*v*(3-2*v))[:,None,None]; return aus(g,n,qt)
    if art=='x': # Streifen: alle Haltungen nebeneinander
        d=f"out/tfilm/{'s' if '_s' in SUF else 'w'}/x_{n}-{n}"; import glob; F=[ein(p) for p in sorted(glob.glob(d+'/[0-9]*.png'))]; g=float(fn or 1); F=[blende(f,unten=max(2,int(f.shape[0]*.04))) for f in F]
        if g!=1: F=[np.asarray(Image.fromarray((np.clip(f,0,1)*255).astype(np.uint8),'RGBA').resize((round(f.shape[1]*g),round(f.shape[0]*g)),3)).astype(np.float32)/255 for f in F]
        return aus(np.concatenate(F,1),'x-'+n)
    b=BB.get(n,18.6 if n in W2 else 1.4 if n[0]=='p' and n[1:].isdigit() or n in('efeu','efeu2','leine') else 8); a=ein(f'out/th/{n}{SUF}.png'); u=a.shape[1]/(b+2.6); y=lambda z:int(round((OB-z*C)*u)); r=lambda v:int(round(v*u))
    if art=='d': aus(blende(a[y(23.8):y(8.45)],unten=r(.6)),'d-'+n)
    elif art=='f': aus(kachel(a[y(8.35):y(4.45)],r(.9)),'w-'+fn); aus(blende(rand(a,b,u,y)[y(4.2):],oben=r(.6)),'e-'+fn)
    elif n in('tafel','quer'):
        w=7.1 if n=='tafel' else 17.1; cx=(b/2+1.3)*u; hw=w/2+.3; t=a[:,int(cx-hw*u):int(cx+hw*u)]; aus(t[y(8.85):y(7.7)],n+'-o'); aus(kachel(t[y(7.7):y(5.4)],r(.7)),n+'-m'); aus(t[y(5.4):y(4.55)],n+'-u')
    elif n=='weg': k=a[y(2.2):].transpose(1,0,2); aus(kachel(k[r(2):r(2)+r(25.5)],r(1.5)).transpose(1,0,2),n)
    elif n[:4]=='efeu': z=a[y(8.4):y(1.9)]; aus(z,n)
    elif n=='leine': aus(a[y(8.35):y(6.7)],n)
    elif n=='luecke': aus(a[y(4.2):],n)
    elif n[:5]=='brett': aus(a[y(9.9):y(7.6)],n+'-o'); aus(kachel(a[y(7.6):y(3.4)],r(.9)),n+'-m'); aus(rand(a,b,u,y,True)[y(3.4):],n+'-u')
    else: aus(blende(a[y(3.4):y(-.75)],unten=r(.22)),n)
if __name__=='__main__': [teil(t) for t in sys.argv[2:]]
