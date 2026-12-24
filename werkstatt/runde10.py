"Runde 10: Leben in der Stadt, Türen der drei Häuser, Briefkasten, Brief. blender -b -P runde10.py -- [klein] <szene>"
import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
import lib,json,runde5 as r5
from runde5 import rechteck,kam5
q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; S=24 if klein else 96
koll('m'); os.makedirs('out/r10',exist_ok=True)
def richt(phi,el): d=Vector((math.sin(phi)*math.cos(el),-math.cos(phi)*math.cos(el),math.sin(el))); return d.to_track_quat('Z','Y').to_euler()
def tagsonne():
    for phi,el,e in((-1.0,.6,2.3),(1.0,.6,2.3),(0,1.2,1.7),(0,.25,1.2)): o=sonne(richt(phi,el),e,'#ffdfb0',.3); o.data.use_shadow=False
TAG=('#93b6e6',.62)
def rand(R,crop=False):
    r=bpy.context.scene.render; r.use_border=True; r.use_crop_to_border=crop; r.border_min_x,r.border_max_x=R[0]/100,(R[0]+R[2])/100; r.border_max_y,r.border_min_y=1-R[1]/100,1-(R[1]+R[3])/100
# ---- Figuren im Kopfbild: gleiche Kamera, nur der veränderte Ausschnitt
if q[:3]=='fig': # fig-<quer|hoch>-<abend|tag0|tag1>
    _,a,li=q.split('-'); p=a=='hoch'; tag=li!='abend'
    if not tag: w=abend(); ex=.55
    else: w=TAG; ex=.35
    fi,ka=r5.figur,r5.katze; ZU={}
    def fig(*x,**k):
        n=None; s=k.get('s',1)
        if k.get('pose')=='wink' and s>1.4: n='f'
        elif s>=1.5 and k.get('pose')=='halt': n='b'
        elif s>=1.5 and k.get('pose')=='steh': n='c'
        elif s==.8 : n='j'
        elif k.get('pose')=='wink' and k.get('schuerze'): n='v'; 
        if n: ZU[n]=(x,k,lib.P)
        else: fi(*x,**k)
    def kat(*x,**k): ZU['k']=(x,k,None)
    r5.figur,r5.katze=fig,kat
    if tag:
        r5.hero5(p); aus(.4)
        if li=='tag1': tagsonne()
    else: r5.hero5(p)
    W,Hh=kam5(p); einst(int(W*f),int(Hh*f),S,True,w,ex); lib.ZIEL=lib.RAUM='x'; z={}; L={}
    def bau(n):
        def b(): x,k,_=ZU[n]; (ka if n=='k' else fi)(*x,**{**k,**z.get(n,{})})
        return b
    for n in ZU: alt=lib.P; lib.P=ZU[n][2]; lib.beweg(bau(n)); lib.P=alt
    def licht0():
        if tag:
            for l,e in LICHT: l.energy=e*.4
    KA={'f':(-.62,.8,.98,2.05),'b':(-.36,.36,1.25,2.02),'c':(-.42,.5,.7,2.05),'j':(-.42,.42,-.05,2.2),'v':(-.62,.8,.98,2.05),'k':(-.36,.42,-.1,.74)}
    BI={'f':[dict(th=v) for v in(.125,-.22,-.5,.45,.72)],
        'b':[dict(kopf=v) for v in((.28,0,0),(.55,0,0),(-.2,.0,.06),(0,.16,0),(0,.3,0))],
        'c':[dict(kopf=v) for v in((-.3,0,0),(-.62,0,0),(.25,0,0),(.0,-.12,.12))],
        'j':[dict(kopf=(-.3,-.15,0)),dict(kopf=(-.6,-.25,0)),dict(hoch=.13,meld=.5),dict(hoch=.24,meld=1.)],
        'v':[dict(th=v) for v in(-.22,-.5,.45,.72)],
        'k':[dict(kopf=(-.75,-.12,0)),dict(kopf=(.75,-.12,0)),dict(kopf=(.15,-.42,.12),schw=.5),dict(kopf=(0,-.12,.18),pfote=1.,schw=1.),dict(kopf=(0,-.05,-.12),pfote=.55,schw=.7),dict(zu=True)]}
    fi0=fi
    def fi(*x,**k):
        h=k.pop('hoch',0)
        if h: x=(x[0],x[1],x[2]+h)+tuple(x[3:])
        fi0(*x,**k)
    for n in ZU:
        x,k,pa=ZU[n]; s=k.get('s',1); g=KA[n]; X,Y,Z=x[0],x[1],(x[2] if len(x)>2 else 0)
        if pa: bpy.context.view_layer.update(); m=pa.matrix_world; u=lambda a,c:tuple(m@Vector((X+a*s,Y,Z+c*s)))
        else: u=lambda a,c:(X+a*s,Y,Z+c*s)
        R=rechteck(u(g[0],g[2]),u(g[1],g[3])); L[n]=R; rand(R)
        for i,v in enumerate([{}]+BI[n]): z.clear(); z[n]=v; lib.stelle(1.); licht0(); render(f'out/r10/{q}-{n}{i}.png')
        print('ZEIT',n,R,flush=True)
    json.dump(L,open(f'out/r10/{q}.json','w'))
# ---- Wer steht vorn? Umriss der Figurengruppe, damit Passanten dahinter vorbeigehen
if q[:6]=='vorne-':
    p=q[6:]=='hoch'; fi,ka=r5.figur,r5.katze
    def fig(*x,**k):
        if k.get('s',1)>=1.4: fi(*x,**k)
    r5.figur=fig; alt=dict(r5.__dict__); lib_box=lib.box
    r5.hero5(p); 
    bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o.type in('MESH','CURVE'):
            y=o.matrix_world.translation.y; 
            if not(-6.6<y<-4.2) or max(o.dimensions)>4: o.hide_render=True
    W,Hh=kam5(p); einst(W//2,Hh//2,8,True,('#ffffff',1),0); render(f'out/r10/{q}.png')
# ---- Passanten: Gang in 12 Bildern, dazu Stehen mit wedelndem Hund
if q[:6]=='geher-': # geher-<hund|tasche>-<abend|tag>
    _,wer,li=q.split('-'); tag=li=='tag'
    if tag: w=TAG; ex=.35; tagsonne(); 
    else: w=abend(); ex=.55; licht(-1.5,-4.5,3.2,95,'#ffc48a',r=.6)
    box(0,0,-.3,.01,.01,.01,mat(N1),0)
    y=-3.4; r=1.25; lib.ZIEL=lib.RAUM='x'; z=dict(g=0,wed=0,steh=False,kopf=(0,0,0),hk=(0,0,0))
    def bau():
        g=None if z['steh'] else z['g']; k=1.12
        if wer=='hund':
            figur(-.45,y,.0+(0 if g is None else .02*math.cos(g*4*pi)*k),r,'#c4552f',N2,'#2b1d14',1,'steh' ,frisur='kurz',muetze='#e9c46a',s=k,gang=g,zug=True,kopf=z['kopf'])
            hx=.62; hund(hx,y-.12,0,r+.05,s=1.15,gang=None if g is None else g*1.0,wedel=z['wed'],kopf=z['hk'])
            hd=(-.45+k*(.24*math.cos(r)+.2*math.sin(r)),y+k*(.24*math.sin(r)-.2*math.cos(r)),k*.91); tube([hd,((hd[0]+hx)/2,y-.1,.62),(hx+.1,y-.14,.5)],.014,mat(N1))
        else:
            figur(0,y,0 if g is None else .02*math.cos(g*4*pi)*k,-r,'#efe4cc',N2,'#6b3a1e',3,'steh',frisur='lang',s=k,gang=g,kopf=z['kopf'],gw=.22)
            c=k*(1 if True else 0); a=0 if g is None else .22*.95*math.cos((g+.5)*2*pi)
            lx,ly=.24*k,(a-.05)*k; co,si=math.cos(-r),math.sin(-r); bx,by=lx*co-ly*si,y+lx*si+ly*co
            box(bx,by,.36,.34,.16,.36,mat(TE,.8,bump=.3,scale=30),.03,rot=0); tube([(bx-.1,by,.7),(bx,by,.84),(bx+.1,by,.7)],.014,mat(TD,.6))
    lib.beweg(bau); lib.stelle(1.); 
    if tag: aus(.4)
    gerade(0,-62,4.2,47,.115); einst(int(2560*2.2*f),int(1500*2.2*f),S,True,w,ex); R=rechteck((-1.35,y,-.12),(1.35,y,2.5)); rand(R,True); json.dump(R,open(f'out/r10/geher.json','w')); print('LAGE',R)
    n=0
    for i in range(12): z.update(g=i/12,wed=(-1,0,1,0)[i%4]*.8); lib.stelle(1.); render(f'out/r10/{q}-{n:02d}.png'); n+=1
    z.update(steh=True)
    for wed,ko,hk in((-1,(-.35,0,0),(0,0,0)),(0,(-.6,0,0),(-.3,-.1,0)),(1,(-.6,0,0),(-.55,-.2,.1)),(0,(-.6,0,.05),(-.55,-.2,.1))): z.update(wed=wed,kopf=ko,hk=hk); lib.stelle(1.); render(f'out/r10/{q}-{n:02d}.png'); n+=1
# ---- Haustüren: Tür geht auf, jemand schaut heraus und winkt
if q[:5]=='tuer-':
    a=q[5:]; WA,TU,FI,VO=dict(web=('#7a3a24',TE,dict(hemd='#efe4cc',hose=N2,haar='#b06a2a',haut=0,frisur='dutt',schuerze=BR),'#c4552f'),chat=('#3b4a86',AM,PA,'#5d6fb5'),ki=('#235049','#c4552f',PC,'#2f7a6c'))[a]
    w=abend(1.3,3600,.62); W=putz(WA); n0=len(lib.COL.objects); wand(-2.6,2.6,-.2,4.2,0,.3,[(0,.0,1.5,2.75)],W); r=mat('#f0e2c4',.6)
    for o in list(lib.COL.objects)[n0:]: o.is_holdout=True
    for k in(-1,1): box(k*.84,-.05,0,.2,.2,2.84,r,.03)
    box(0,-.05,2.78,1.98,.22,.22,r,.03); box(0,-.35,2.98,2.3,.8,.12,mat(VO,.6,bump=.3),.03,rx=.16); box(0,-.4,-.16,1.9,.95,.18,mat('#a79c85',.9,bump=.4),.04)
    # Diele dahinter
    box(0,2.4,0,3.4,.1,3.2,mat('#e9b872',.9),0); [box(k*1.4,1.3,0,.1,2.4,3.2,mat('#d99a4e',.9),0) for k in(-1,1)]; box(0,1.3,-.06,3,2.4,.08,mat(HO,.5),0); box(0,1.3,3.1,3,2.4,.05,mat(WH,.9),0); box(.55,2.32,1.5,.6,.04,.7,mat(HD,.5),.01); box(.55,2.29,1.55,.5,.02,.6,mat(TL,.7),0)
    L0=licht(0,1.1,2.7,120,'#ffcf8a',r=.4); 
    cyl(1.32,-.2,2.05,.1,.05,mat(N1,.4),.12); cyl(1.32,-.2,1.78,.1,.28,mat('#ffc46a',.3,5),.13,12,.01); box(1.32,-.08,2.05,.05,.2,.05,mat(N1,.4)); licht(1.3,-.6,1.9,26,'#ffc070',r=.15)
    pflanze(-1.25,-.35,.0,1.5); box(0,-.62,.0,1.1,.5,.03,mat('#7a4a2c',.95,bump=.5,scale=50),.01)
    lib.ZIEL=lib.RAUM='x'; z=dict(auf=0,fi=0,th=.1)
    def bau():
        with grp(-.72,-.02,.03,-1.62*z['auf'] if False else 1.55*z['auf']):
            m=mat(TU,.4,coat=.5); box(.72,0,0,1.42,.09,2.68,m,.02)
            for zz,h in((.2,.85),): box(.72,-.055,zz,1.0,.03,h,mat(TU,.55),.02)
            box(.72,-.055,1.3,1.0,.03,1.1,mat('#ffcf85',.3,1.1 if z['auf']<.3 else .5),.02); box(.72,-.08,1.3,.05,.03,1.1,m,0); box(.72,-.08,1.83,1.0,.03,.05,m,0)
            ball(1.27,-.12,1.12,.055,mat(AL,.2,metal=1)); cyl(.72,-.1,2.2,.0,.0,m) if 0 else None
        if z['fi']>0: figur(1.35-1.42*z['fi'],.62-.3*z['fi'],.03,-.05+.25*(1-z['fi']),pose='wink',th=z['th'],s=1.24,kopf=(-.05,0,.08*z['fi']),**FI)
    lib.beweg(bau); lib.stelle(1.); kamera((0,-14,1.75),(0,0,1.75),36*14/3.5,(0,(1.53-1.75)/3.5)); einst(int(420*f),int(420*f),S+30,True,w,.35)
    kamera((0,-14,1.75),(0,0,1.75),36*14/3.7,(0,-.045))
    einst(int(400*f),int(420*f),S+30,True,w,.45)
    fr=[(0,0,.1),(.12,0,.1),(.34,0,.1),(.62,.15,.1),(.85,.45,.1),(1,.78,.1),(1,.95,-.1),(1,1,-.35),(1,1,.1),(1,1,.5)]
    for i,(u,v,th) in enumerate(fr): z.update(auf=u,fi=v,th=th); lib.stelle(1.); render(f'out/r10/{q}-{i:02d}.png')
# ---- Briefkasten vor einem kleinen Haus: offen, klappt zu, im Haus geht Licht an
if q=='post':
    w=('#bcd6ea',.8); sonne((.9,0,-.55),3.4,'#ffe2b8',.08); sonne((.7,0,.9),.7,'#a9cbea',.6); W=putz('#efe2c6'); wand(-1.9,1.9,0,2.72,.3,.3,[(-.75,.85,1.15,1.35)],W); poly([(-1.9,2.7),(1.9,2.7),(0,4.3)],.3,.3,W)
    ziegel(0,1.0,2.62,4.0,1.5,1.72,mat('#2b7f78',.55,var=.22,coat=.3)); schornstein(1.05,1.1,3.2,1.25); fr=mat(WH,.6)
    for k in(-1,1): box(-.75+k*.62,.27,.77,.12,.12,1.5,fr,.02)
    for zz in(.77,2.16): box(-.75,.27,zz,1.36,.14,.12,fr,.02)
    box(-.75,.31,.88,.05,.04,1.3,fr,0); box(-.75,.31,1.56,1.15,.04,.05,fr,0)
    box(1.0,.27,0,1.02,.1,2.1,mat(TD,.4,coat=.5),.03); box(1.0,.2,1.1,.56,.05,.7,mat('#20304c',.3),.02); ball(1.34,.18,1.0,.05,mat(AL,.2,metal=1)); box(1.0,.0,-.02,1.4,.6,.1,mat('#a79c85',.9,bump=.4),.03)
    box(.6,-.05,-.2,7.4,3.0,.2,mat('#7fb068',.95,bump=.8,scale=9),.09); pflanze(-1.7,-.1,0,1.5)
    lib.ZIEL=lib.RAUM='x'; z=dict(k=1,l=0,fl=1,th=.1)
    bogen=lambda r,h,n=18:[(-r,0),(r,0)]+[(r*math.cos(i*pi/n),h+r*math.sin(i*pi/n)) for i in range(n+1)]
    def bau():
        l=z['l']; box(-.75,1.9,.0,2.2,.05,2.7,mat('#f2c27a' if l else '#31425f',.9,.9*l),0); [box(-.75+k*1.1,1.3,0,.05,1.4,2.7,mat('#e0a35a' if l else '#2a3a55',.9,.4*l),0) for k in(-1,1)]; box(-.75,1.3,2.62,2.2,1.4,.05,mat('#2a3a55',.9),0); box(-.75,1.3,0,2.2,1.4,.05,mat('#7a4a26',.9),0)
        if l: licht(-.75,.95,2.45,85*l,'#ffc070',r=.3)
        if l>.7: figur(-.78,1.0,.02,.05,pose='wink',th=z['th'],s=1.12,**PD)
        with grp(2.62,-.75,0,-.34):
            cyl(0,0,-.02,.075,1.18,mat(HO,.7,bump=.3)); m=mat('#d2622f',.35,coat=.8); d=mat('#b84e22',.4,coat=.6); dk=mat('#2a1712',.8)
            poly(bogen(.43,.42),-.4,1.0,m,.03,loc=(0,0,1.12)); poly(bogen(.37,.42),-.42,.03,dk,0,loc=(0,0,1.16))
            with grp(0,-.45,1.13) as g:
                g.rotation_euler=(1.75*z['k'],0,0); poly(bogen(.43,.42),-.03,.05,d,.018,loc=(0,0,0)); ball(0,-.08,.72,.05,mat(AL,.2,metal=1))
            with grp(.47,.1,1.5) as g: g.rotation_euler=(1.5*(1-z['fl']),0,0); box(0,0,0,.035,.07,.62,mat(AL,.4),.01); box(0,-.13,.4,.035,.28,.22,mat(AL,.4),.02)
    lib.beweg(bau); lib.stelle(1.); kamera((.6,-20,3.2),(.6,0,2.2),36*20/6.6,(0,0)); einst(int(1000*f),int(880*f),S,True,w,.3)
    for i,(k,l,fl,th) in enumerate(((1,0,0,0),(.8,0,.0,0),(.5,0,.1,0),(.2,0,.4,0),(-.02,0,.8,0),(0,0,1,0),(0,.4,1,0),(0,1,1,.1),(0,1,1,-.35),(0,1,1,.5))): z.update(k=k,l=l,fl=fl,th=th); lib.stelle(1.); render(f'out/r10/post-{i}.png')
if q=='brief': # leuchtender Umschlag, dreht sich leicht
    w=('#c9b9a6',.9); sonne((.7,0,-.5),2.2,'#fff0d8',.2); lib.ZIEL=lib.RAUM='x'; z=dict(a=0)
    def bau():
        with grp(0,0,0) as g:
            g.rotation_euler=(-.12,.0,z['a']); pa=mat('#fff0cc',.6,.55); box(0,0,-.5,1.5,.1,1.0,pa,.045); fa=mat('#e8b765',.6,.2)
            tube([(-.7,-.06,.44),(0,-.075,-.08),(.7,-.06,.44)],.022,fa,res=1); [tube([(k*.7,-.06,-.44),(k*.2,-.066,.04)],.016,fa,res=1) for k in(-1,1)]; ball(0,-.09,-.07,.135,mat('#d2622f',.35,coat=.6),(1,.42,1)); 
    lib.beweg(bau); lib.stelle(1.); kamera((0,-12,0),(0,0,0),36*12/2.0); einst(int(320*f),int(240*f),S,True,w,.35)
    for i,a in enumerate((-.75,-.5,-.25,0,.25,.5,.75)): z['a']=a; lib.stelle(1.); render(f'out/r10/brief-{i}.png')
