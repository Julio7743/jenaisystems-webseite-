"Runde 10: Bildbögen fürs Leben auf der Seite. post10.py tueren post brief geher  |  figuren (nach allen fig-*)"
import sys,os,json,subprocess
import numpy as np
from PIL import Image,ImageFilter
O=__import__('export_teile').O; R='out/r10/'
def avif(im,n,q=58,qa=62):
    im.save('out/_b10'+n+'.png'); subprocess.run(['avifenc','-q',str(q),'--qalpha',str(qa),'-s','3','-j','6','-y','444','out/_b10'+n+'.png',O+n+'.avif'],check=True,stdout=subprocess.DEVNULL); print(n,im.size,os.path.getsize(O+n+'.avif'))
def webp(im,n,q=78): im.save(O+n+'.webp',quality=q,method=6); print(n,'webp',os.path.getsize(O+n+'.webp'))
def klar(im): # Farbe unter durchsichtigen Stellen glätten, sonst säumt das Bildformat
    a=np.asarray(im.convert('RGBA'),float); al=a[...,3:]/255; p=a[...,:3]*al; b=lambda x:np.asarray(Image.fromarray(x.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(6)),float)
    f=b(p)/np.maximum(b(np.repeat(al*255,3,2))/255,.02); a[...,:3]=np.where(al>.02,a[...,:3],f); return Image.fromarray(a.clip(0,255).round().astype('uint8'),'RGBA')
def bogen(L,w,h,nx=99):
    n=len(L); nx=min(nx,n); B=Image.new('RGBA',(w*nx,h*-(-n//nx)))
    for i,im in enumerate(L): B.paste(klar(im.resize((w,h),Image.LANCZOS)),(i%nx*w,i//nx*h))
    return B
def lies(n,k=None): im=Image.open(R+n+'.png').convert('RGBA'); return im.crop(k) if k else im
def ton(im,g=1.0,s=1.06):
    a=np.asarray(im,float)/255; c=a[...,:3]; l=c.mean(-1,keepdims=True); a[...,:3]=np.clip(l+(c-l)*s,0,1)**(1/g); return Image.fromarray((a*255).round().astype('uint8'),'RGBA')
def tueren():
    for n in('web','chat','ki'):
        B=bogen([ton(lies(f'tuer-{n}-{i:02d}')) for i in range(10)],320,336); webp(B,'tuer-'+n,74)
def postbild(i):
    a=np.asarray(lies(f'post-{i}'),float).copy(); a[352:372,205:392,:3]=a[340:345,205:392,:3].mean(0)[None] # Lichtspalt über dem Fenster
    f=a[440:632,213:386,:3]/255; l=f.mean(-1,keepdims=True)
    if i>=6: f=np.clip(f,0,1)**1.55*np.array([1.0,.9,.7]); a[440:632,213:386,:3]=np.where(np.asarray(lies('post-0'),float)[440:632,213:386,:3].mean(-1,keepdims=True)<70,f*255,a[440:632,213:386,:3])
    else: a[440:632,213:386,:3]=np.maximum(a[440:632,213:386,:3],np.array([26,36,60]))
    Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]; r=34; dx=np.maximum(np.maximum(r+4-X,X-(a.shape[1]-5-r)),0); dy=np.maximum(739+r-Y,0); g=np.clip(r+.5-np.hypot(dx,dy),0,1); a[...,3]*=np.where(Y>=742,g,1)
    return Image.fromarray(a.clip(0,255).round().astype('uint8'),'RGBA')
def post(): B=bogen([ton(postbild(i)) for i in range(10)],560,493); webp(B,'postkasten',74)
def brief():
    L=[lies(f'brief-{i}') for i in range(7)]; avif(bogen(L,160,120),'brief',66)
def geher():
    r=json.load(open(R+'geher.json')); print(r)
    for wer in('hund','tasche'):
        for li in('abend','tag'):
            L=[lies(f'geher-{wer}-{li}-{i:02d}') for i in range(16)]
            print(wer,li,L[0].size); w=216; h=round(w*L[0].height/L[0].width)
            if li=='abend': # etwas wärmer und dunkler, wie die Straße
                L=[Image.merge('RGBA',[c.point(lambda v,k=k:int(v*k)) for c,k in zip(i.split()[:3],(.97,.9,.86))]+[i.split()[3]]) for i in L]
            avif(bogen(L,w,h,8),f'geher-{wer}-{li}',56)
def vorne():
    for q in('quer','hoch'):
        im=Image.open(R+f'vorne-{q}.png').convert('RGBA'); a=im.getchannel('A'); print(q,im.size,a.getbbox())
        x0,y0,x1,y1=a.getbbox(); W,H=im.size; b=(x0-4,y0-4,x1+4,y1+4); m=a.crop(b); w=round(m.width*(1600 if q=='quer' else 900)/W); m=m.resize((w,round(m.height*w/m.width)),Image.LANCZOS)
        out=Image.merge('RGBA',(m.point(lambda v:0),)*3+(m,)); avif(out,'vorne-'+q,30,60); print(json.dumps([round(b[0]/W*100,3),round(b[1]/H*100,3),round((b[2]-b[0])/W*100,3),round((b[3]-b[1])/H*100,3)]))
def figuren(*welche):
    "Kleine Gesten im Kopfbild: Nur die Bildpunkte, die sich gegen die Grundhaltung ändern, mit weichem Rand"
    import glob; from post import lade,bild,H,S; import ex5
    fi=lambda a,f:np.asarray(Image.fromarray(a.clip(0,255).astype('uint8')).filter(f),float); gaussian_filter=lambda a,r:fi(a,ImageFilter.GaussianBlur(r)); maximum_filter=lambda a,n:fi(a,ImageFilter.MaxFilter(n))
    for q in('quer','hoch'):
        p=q=='hoch'; n0='h5p' if p else 'h5'; f=900/1080 if p else .8
        for li in('abend','tag0','tag1'):
            J=f'{R}fig-{q}-{li}.json'
            if not os.path.exists(J) or(WAS and f'{q}-{li}' not in WAS): continue
            L=json.load(open(J)); basis=Image.open(f'out/{n0}_lit.png' if li=='abend' else f'out/tag{li[3]}{"p" if p else ""}.png').convert('RGBA'); W,Hh=basis.size; e=f
            K={}; N={}; V={}
            for n,r in L.items():
                k=(max(0,int(r[0]*W/100)+4),max(0,int(r[1]*Hh/100)+4),min(W,int((r[0]+r[2])*W/100)-4),min(Hh,int((r[1]+r[3])*Hh/100)-4)); K[n]=k; N[n]=len(glob.glob(f'{R}fig-{q}-{li}-{n}[0-9].png'))-1
                g0=np.asarray(Image.open(f'{R}fig-{q}-{li}-{n}0.png').convert('RGB').crop(k),float); V[n]=[]
                for i in range(1,N[n]+1):
                    im=Image.open(f'{R}fig-{q}-{li}-{n}{i}.png').convert('RGBA').crop(k); d=np.abs(np.asarray(im.convert('RGB'),float)-g0).max(-1); m=maximum_filter((gaussian_filter(d,1.2)>9).astype(float)*255,7); V[n].append((im,gaussian_filter(m,1.6)/255))
            hor=.60 if p else .58; z=np.asarray(Image.open(f'out/{n0}_tiefe.png').convert('L').resize((W,Hh),Image.BICUBIC),float)/255; aus={n:[] for n in L}
            for i in range(max(N.values())):
                v=basis.copy()
                for n in L:
                    if i<N[n]: v.paste(V[n][i][0].convert('RGB'),K[n][:2],Image.fromarray((V[n][i][1]*255).astype('uint8')))
                nm=f'_f10{q}{li}'; v.save(f'out/{nm}_lit.png')
                if li=='abend':
                    if not os.path.exists(f'out/{nm}_tiefe.png'): os.symlink(f'{n0}_tiefe.png',f'out/{nm}_tiefe.png')
                    st,ho,kw=ex5.KW(p); np.random.seed(1); a=ex5.zusammen(nm,'lit',st,ho,**kw); e_=Image.fromarray((np.clip(a[...,:3],0,1)*255).round().astype('uint8'))
                else:
                    a=lade(f'out/{nm}_lit.png'); Y=np.linspace(0,1,Hh)[:,None]; fd=(np.clip((.33-z)/.33,0,1)**1.35*.6*(.55+.45*S((Y-hor+.28)/.28)))[...,None]; a[...,:3]=a[...,:3]*(1-fd)+H('#c4d4dc')*(.9+.1*int(li[3]))*fd; e_=bild(a).convert('RGB')
                os.remove(f'out/{nm}_lit.png')
                for n in L:
                    if i<N[n]:
                        c=e_.crop(K[n]).convert('RGBA'); c.putalpha(Image.fromarray((V[n][i][1]*255).round().astype('uint8'))); aus[n].append(c.resize((round(c.width*e),round(c.height*e)),Image.LANCZOS))
            # Bogen: jede Figur eine Zeile
            B=Image.new('RGBA',(max(sum(i.width for i in v) for v in aus.values()),sum(v[0].height for v in aus.values()))); y=0; M={}
            for n,v in aus.items():
                for i,im in enumerate(v): B.paste(im,(i*im.width,y))
                k=K[n]; M[n]=[round(k[0]/W*100,3),round(k[1]/Hh*100,3),round((k[2]-k[0])/W*100,3),round((k[3]-k[1])/Hh*100,3),y,v[0].width,v[0].height,len(v)]; y+=v[0].height
            avif(B,f'gesten-{q}-{li}',60,60); json.dump(M,open(f'out/r10/gesten-{q}-{li}.json','w')); print(q,li,json.dumps(M))
if __name__=='__main__':
    WAS=[a for a in sys.argv[1:] if '-' in a]
    for a in sys.argv[1:]:
        if '-' not in a: globals()[a]()
