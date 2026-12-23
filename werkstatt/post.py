import sys,numpy as np
from PIL import Image,ImageFilter
rng=np.random.default_rng(7)
H=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)/255
S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def lade(p,alpha=True): a=np.asarray(Image.open(p).convert('RGBA'),float)/255; return a
def bild(a): return Image.fromarray(np.clip(a*255+rng.uniform(-.5,.5,a.shape),0,255).round().astype('uint8'))
def unscharf(a,r):
    return np.stack([np.asarray(Image.fromarray((a[...,i]*255).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255 for i in range(a.shape[2])],-1)
ABEND=[(0,'#101f3d'),(.22,'#1a3560'),(.42,'#35608f'),(.56,'#7d93ab'),(.655,'#e2a583'),(.72,'#f6b57e'),(1,'#f3a76c')]
NACHT=[(0,'#0a1429'),(.35,'#122447'),(.6,'#22406d'),(.72,'#4d6a90'),(.8,'#a38a8a'),(1,'#c4917a')]
MORGEN=[(0,'#7fb3d8'),(.3,'#a9cfe4'),(.52,'#dfe6dc'),(.66,'#fbe3bd'),(.78,'#fdd19a'),(1,'#fbc78a')]
def verlauf(w,h,st,hor=.62):
    y=np.linspace(0,1,h)*(.72/hor); xs=[a for a,_ in st]; c=np.stack([np.interp(y,xs,[H(b)[i] for _,b in st]) for i in range(3)],-1); return np.repeat(c[:,None],w,1)
def rauschen(w,h,fx,fy,okt=4,seed=1):
    r=np.random.default_rng(seed); o=np.zeros((h,w)); amp=1
    for k in range(okt):
        g=r.random((max(2,int(fy*2**k)),max(2,int(fx*2**k)))); o+=amp*np.asarray(Image.fromarray((g*255).astype('uint8')).resize((w,h),Image.BICUBIC),float)/255; amp*=.5
    return o/1.9
def himmel(w,h,st,hor,sterne=0,glut=(.72,.4),wolken=.3,wf='#ffc49a',stern_y=.42,seed=3):
    s=verlauf(w,h,st,hor); X,Y=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
    if glut[1]: g=np.exp(-(((X-glut[0])/.42)**2+((Y-hor)/.2)**2))[...,None]*glut[1]; s=s*(1-g)+H('#ffcf96')*g
    if wolken:
        n=rauschen(w,h,3.2,9,4,seed); b=S((n-.52)/.22)*np.exp(-((Y-hor*.74)/(.17))**2); s=s*(1-(b*wolken)[...,None])+H(wf)*(b*wolken)[...,None]
    if sterne:
        r=np.random.default_rng(seed); im=np.zeros((h,w))
        for i in range(sterne):
            x=r.random()*w; y=r.random()**1.4*stern_y*h; q=r.random()**5; rad=(.7+1.3*q)*w/2560; a=(.35+.65*q)*(1-y/(stern_y*h))**.6
            x0,x1,y0,y1=int(max(0,x-5)),int(x+6),int(max(0,y-5)),int(y+6); yy,xx=np.mgrid[y0:min(h,y1),x0:min(w,x1)]; im[y0:min(h,y1),x0:min(w,x1)]=np.maximum(im[y0:min(h,y1),x0:min(w,x1)],a*np.exp(-((xx-x)**2+(yy-y)**2)/(2*rad**2)))
        s=s+im[...,None]*(H('#fff3dc')-s)
    return s
def zusammen(name,art,st,hor,dunst='#c9a08f',kz=(.30,.0),glanz=.5,quelle=None,**k):
    "art lit/dark: Himmel dahinter, Dunst nach Tiefe, Lichtschein"
    a=lade(f'out/{name}_{art}.png'); h,w=a.shape[:2]; z=np.asarray(Image.open(f'out/{name}_tiefe.png').convert('L').resize((w,h),Image.BICUBIC),float)/255
    # Raw-Darstellung: linear gespeichert
    m=himmel(w,h,st,hor,**k); al=a[...,3:4]; c=a[...,:3]
    Y=np.linspace(0,1,h)[:,None]; f=np.clip((kz[0]-z)/max(1e-6,kz[0]-kz[1]),0,1)**1.35*.74; f=f*(.55+.45*S((Y-hor+.28)/.28)); f=f[...,None]
    c=c*(1-f)+H(dunst)*f*(1 if art!='dark' else .86); o=c*al+m*(1-al)
    if glanz and art!='dark':
        hell=np.clip(c*al-.62,0,1)*np.array([1,.8,.5])*1.6; hell[...,0:1]*=1
        g=unscharf(hell,w/2560*9)*.5+unscharf(hell,w/2560*34)*.65; o=1-(1-np.clip(o,0,1))*(1-np.clip(g*glanz,0,1))
    X=np.linspace(-1,1,w)[None,:]; v=1-.10*(X**2)*np.linspace(.6,1,h)[:,None]; return np.clip(o*v[...,None],0,1)
