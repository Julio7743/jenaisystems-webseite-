"Zimmerfilme als AVIF-Folge: filme.py <zimmer …>. Teile fürs Kopfbild: filme.py heldl heldlp"
import sys,os,json,subprocess,shutil
from post import *
from post_mehr import eins
O=json.load(open('ziel.json')) if os.path.exists('ziel.json') else '../site/img/welt/'
def film(r):
    d=f'out/film/_{r}'; os.makedirs(d,exist_ok=True); L=[]
    for i in range(36):
        a=lade(f'out/film/{r}_{i:02d}.png'); h,w=a.shape[:2]; o=a[...,:3]*a[...,3:]+H('#13233f')*(1-a[...,3:]); g=np.clip(o-.66,0,1)*np.array([1,.8,.5]); o=1-(1-np.clip(o,0,1))*(1-unscharf(g*1.4,w/80)*.45)
        im=Image.fromarray((o.clip(0,1)*255).round().astype('uint8'))
        if r!='projekt': im=im.crop((round(w*.0225),0,round(w*.9775),round(h*.955)))
        im=im.resize((960,round(im.height*960/im.width)//2*2),Image.LANCZOS); p=f'{d}/{i:02d}.png'; im.save(p); L.append(p)
    subprocess.run(['avifenc','-q','46','-s','5','-j','4','-y','420','--fps','15','--repetition-count','0','-k','36',*L,O+f'film-{r}.avif'],check=True,stdout=subprocess.DEVNULL); shutil.rmtree(d); print(r,os.path.getsize(O+f'film-{r}.avif'))
def teile(q):
    n='herop' if q[-1]=='p' else 'hero'; L=json.load(open(f'out/{q}.json')); g=Image.open(f'out/{n}_lit.png'); W,Hh=g.size; st=[]; M=[]
    f=.8 if q=='heldl' else 900/1080
    for t,z in(('f',5),('k',7)):
        l,o,b,h=L[t]; x0,y0,x1,y1=(round(v) for v in(l*W/100,o*Hh/100,(l+b)*W/100,(o+h)*Hh/100)); w,h=round((x1-x0)*f),round((y1-y0)*f); M+=[w,h]
        for i in range(z):
            v=g.copy(); v.paste(Image.open(f'out/film/{q}_{t}{i}.png').convert('RGBA').crop((x0,y0,x1,y1)),(x0,y0)); v.save(f'out/_{q}_lit.png')
            if not os.path.exists(f'out/_{q}_tiefe.png'): shutil.copy(f'out/{n}_tiefe.png',f'out/_{q}_tiefe.png')
            p=n=='herop'; np.random.seed(1); e=zusammen('_'+q,'lit',ABEND,.60 if p else .58,sterne=150 if p else 260,kz=(.33,.0),wolken=.42,glut=(.3,.35) if p else (.8,.45))[y0:y1,x0:x1]
            hh,ww=e.shape[:2]; X,Y=np.meshgrid(np.arange(ww),np.arange(hh)); r=np.minimum(np.minimum(X,ww-1-X),np.minimum(Y,hh-1-Y))/max(3,ww*.07); a=S(r)[...,None]
            st.append(Image.fromarray((np.concatenate([e,a],-1).clip(0,1)*255).round().astype('uint8'),'RGBA').resize((w,h),Image.LANCZOS))
    B=Image.new('RGBA',(sum(i.width for i in st),max(i.height for i in st))); x=0
    for i in st: B.paste(i,(x,0)); x+=i.width
    B.save(f'out/{q}_bogen.png'); subprocess.run(['avifenc','-q','62','--qalpha','70','-s','4','-j','4','-y','444',f'out/{q}_bogen.png',O+q+'.avif'],check=True,stdout=subprocess.DEVNULL)
    # Fenster: helle Flecken, die im dunklen Bild dunkel sind, außerhalb des Firmenhauses
    a=np.asarray(Image.open(f'out/{n}_lit.png').convert('RGB').resize((W//2,Hh//2),Image.BOX),float); d=np.asarray(Image.open(f'out/{n}_dark.png').convert('RGB').resize((W//2,Hh//2),Image.BOX),float); m=(a.sum(-1)-d.sum(-1))>330
    lab=np.zeros(m.shape,int); F=[]; k=0
    for y,x in zip(*np.nonzero(m)):
        if lab[y,x]: continue
        k+=1; q_=[(y,x)]; lab[y,x]=k; P=[]
        while q_:
            u=q_.pop(); P.append(u)
            for v in((u[0]+1,u[1]),(u[0]-1,u[1]),(u[0],u[1]+1),(u[0],u[1]-1),(u[0]+3,u[1]),(u[0]-3,u[1]),(u[0],u[1]+3),(u[0],u[1]-3)):
                if 0<=v[0]<m.shape[0] and 0<=v[1]<m.shape[1] and m[v] and not lab[v]: lab[v]=k; q_.append(v)
        P=np.array(P); y0,x0=P.min(0); y1,x1=P.max(0); bw,bh=(x1-x0+1)*2,(y1-y0+1)*2
        if not(22<=bw<=75 and 26<=bh<=80 and len(P)*4>bw*bh*.5): continue
        cx,cy=(x0+x1+1)/W,(y0+y1+1)/Hh
        haus=(.505,.745) if n=='hero' else (.37,.92)
        if haus[0]<cx<haus[1] and cy>.3 or cy>.87 or(n=='hero' and cx<.27): continue
        F.append([round(cx,4),round(cy,4),round(bw/2/W+.0015,4),round(bh/2/Hh+.0015,4)])
    J=dict(s=f'img/welt/{q}.avif',f=L['f'],k=L['k'],m=M,nf=5,fen=F); print(q,B.size,os.path.getsize(O+q+'.avif'),len(F),'Fenster'); json.dump(J,open(f'out/{q}_teile.json','w'))
if __name__=='__main__':
    for r in sys.argv[1:]: (teile if r[:5]=='heldl' else film)(r)
