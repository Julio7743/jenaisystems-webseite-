"""Bildbogen für die Filme der Tonhäuser: Von jedem Bild bleibt nur, was sich vom Standbild (leer.png) unterscheidet, weich ausgeblendet.
th_atlas.py <ziel> <w|s> [film-haus …]   -> <ziel>/<name><suf>.avif und out/tfilm/<w|s>/<name>/bogen.json"""
import sys,os,json,glob; import numpy as np; from PIL import Image; from scipy import ndimage as nd
ziel,jz=sys.argv[1:3]; W=f'out/tfilm/{jz}/'; Q=int(os.environ.get('Q','54')); os.makedirs(ziel,exist_ok=True)
lade=lambda p:np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def bogen(n):
    d=W+n; J=json.load(open(d+'/film.json')); L=lade(d+'/leer.png'); H,B=L.shape[:2]; px=B/(J['x1']-J['x0']); T=[]; R=[]; alt=None
    for p in sorted(glob.glob(d+'/[0-9]*.png')):
        a=lade(p); D=nd.gaussian_filter(np.abs(a-L)[...,:3].max(-1),1.2)
        kern=D>16; weit=D>6; lab,k=nd.label(weit); ok=np.zeros(k+1,bool); z=nd.sum(kern,lab,range(k+1)); ok[z>max(12,px*px*.0025)]=True; ok[0]=False
        m=nd.binary_dilation(nd.binary_fill_holes(ok[lab]),iterations=max(2,int(px*.05))); m=np.clip(nd.gaussian_filter(m.astype(np.float32),px*.022)*1.6-.3,0,1)
        lab,k=nd.label(m>.01); bild=[] # jeder zusammenhängende Fleck einzeln, Unverändertes wird wiederverwendet
        for nr,(sy,sx) in enumerate(nd.find_objects(lab),1):
            mm=np.where(lab[sy,sx]==nr,m[sy,sx],0)
            if mm.max()<.05: continue
            y0,x0=sy.start,sx.start; t=np.dstack([a[sy,sx,:3],mm*a[sy,sx,3]]); alt_=None
            for q_ in range(len(T)-1,max(-1,len(T)-40),-1):
                u,ux,uy=T[q_]
                if ux==x0 and uy==y0 and u.shape==t.shape and np.abs(u[...,3]-t[...,3]).max()<26 and (np.abs(u[...,:3]-t[...,:3]).max(-1)*(t[...,3]>128)).max()<9: alt_=q_; break
                if abs(ux-x0)<4 and abs(uy-y0)<4 and abs(u.shape[0]-t.shape[0])<8 and abs(u.shape[1]-t.shape[1])<8: # fast gleicher Ausschnitt
                    oy,ox=max(uy,y0),max(ux,x0); ey,ex=min(uy+u.shape[0],y0+t.shape[0]),min(ux+u.shape[1],x0+t.shape[1]); A_,B_=u[oy-uy:ey-uy,ox-ux:ex-ux],t[oy-y0:ey-y0,ox-x0:ex-x0]
                    if (np.abs(A_-B_)[...,:3].max(-1)*(np.minimum(A_[...,3],B_[...,3])>128)).max()<9: alt_=q_; break
            if alt_ is None: T.append((t,x0,y0)); alt_=len(T)-1
            bild.append(alt_)
        R.append(bild)
    # Regale packen
    BR=min(4000,max([t[0].shape[1] for t in T]+[int((sum(t[0].shape[0]*t[0].shape[1] for t in T)*1.15)**.5)])); o=sorted(range(len(T)),key=lambda i:-T[i][0].shape[0]); x=y=h=0; O={}
    for i in o:
        th,tw=T[i][0].shape[:2]
        if x+tw>BR: x=0; y+=h+2; h=0
        O[i]=(x,y); x+=tw+2; h=max(h,th)
    A=np.zeros((y+h,BR,4),np.uint8)
    for i,(X,Y) in O.items():
        t=T[i][0]; A[Y:Y+t.shape[0],X:X+t.shape[1]]=np.clip(t+.5,0,255).astype(np.uint8)
    suf='' if jz=='w' else '-s'; f=f'{ziel}/{n}{suf}.avif'; Image.fromarray(A).save(f,quality=Q,speed=4)
    json.dump(dict(p=round(px,3),x=J['x0'],z=J['z1'],w=round(J['x1']-J['x0'],3),b=B,h=H,r=J['fps'],f=R,t=[[*O[i],T[i][0].shape[1],T[i][0].shape[0],int(T[i][1]),int(T[i][2])] for i in range(len(T))]),open(d+'/bogen.json','w'),separators=(',',':')); print(n,A.shape[1],'x',A.shape[0],len(T),'Teile',os.path.getsize(f)//1024,'KB')
if __name__=='__main__':
    from multiprocessing import Pool
    N=sys.argv[3:] or sorted(os.listdir(W)); Pool(5).map(bogen,N)
