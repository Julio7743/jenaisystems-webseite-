import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
import szene
q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; S=36 if klein else 110
koll('m')
def F(a): return int(a*f)
def platz(portrait=False):
    "Gasse führt auf den Platz mit Firmenhaus, JenTower und Planetarium"
    boden(); berge(); strasse(-24,42,-104,0,1.4); firmenhaus(0,0)
    with grp(12.5,17,0,0,.98): jentower(0,0,19.5,3.0)
    planetarium(17.8,3.6,.86); kirche(-13.5,15,s=.8); 
    for i,(x,y) in enumerate(((-9.4,1.2),(-14.4,1.6),(-19.5,1.2),(9.0,9),(24.5,7),(29.5,5),(34.6,3),(39.8,2),(-22,14),(6,16))): haus(x,y,4.4,4.6+i%3*.7,2.6,FAR[i%6],DA[i%4],rnd=60+i,fach=i==1)
    b=8.6 if not portrait else 7.0
    for s in(-1,1):
        y=-39.0 if s<0 else -37.5; R=random.Random(5+s); i=0
        while y>-104:
            if (s,i)==(1,2): # die Bäckerei liegt am Weg
                with grp(s*(b+.2),y-3.9,0,-s*pi/2): laden(0,0)
                y-=8.9; i+=1; continue
            wb=5.0+R.random()*1.7
            with grp(s*(b+R.random()*.5),y-wb/2,0,-s*pi/2): haus(0,0,wb,5+R.random()*2.1,2.8,FAR[(i*2+(s>0)+1)%6],DA[(i+(s>0))%4],d=6,rnd=i*3+s+40,fach=(i+s)%4==0)
            y-=wb+.35; i+=1
        for k in range(6):
            y=-41-k*10.4-(4 if s>0 else 0); laterne(s*(b-1.7),y,e=150)
            if (k+(s>0))%2: baum(s*(b-1.6),y-4.6,s=.85,rnd=20+k)
            else: pflanze(s*(b-.6),y-4.2,0,1.5,topf=BR if k%2 else TD)
    figur(4.3,-47,0,2.5,'#c4552f',N2,'#b06a2a',0,'geh',frisur='dutt',s=1.1); figur(3.5,-46.6,0,2.4,'#d9c49a',N2,'#3a2519',1,'steh',s=.8); figur(-4.6,-59,0,.5,N3,N1,'#17100c',2,'geh',frisur='locken',s=1.1); rad(b-1.1,-53.4,0,1.4)
    for x,y in((-6.4,-3),(7.2,-3),(12.5,-6),(-10,-9)): laterne(x,y,e=130)
    baum(8.2,-1.2,s=1.2,rnd=3); baum(-7.9,-1.4,s=1.05,rnd=9); baum(13.4,-2.2,s=1.1,rnd=12); rad(-3.9,-.75,.1); 
    jx,jy=(-1.0,-8.6) if portrait else (-.5,-4.9); figur(jx,jy,0,.05,pose='wink',s=1.15,**PD); figur(jx-1.1,jy+.3,0,.4,pose='halt',s=1.18,**PB); figur(jx+1.1,jy+.3,0,-.4,pose='steh',s=1.15,**PC); licht(jx+.6,jy-4.1,3.2,110,'#ffc48a',r=.6); katze(jx+2.1,jy+.4,0,-.4,s=1.25); figur(9.6,-4.6,0,-.9,TE,N2,'#6b3a1e',3,'halt',frisur='lang',s=1.15)
WEG=[(-86,4.2),(-79,4.3),(-72,4.45),(-65,4.65),(-58,4.9),(-52,5.2),(-46,5.6),(-40.5,6.0),(-36,6.35),(-32,6.65),(-28,6.9)]
if q[:4]=='gang':  # gang0..gang6, gangp0..gangp6
    p=q[4]=='p'; w=abend(.5,3600,.30); platz(p)
    y,z=WEG[int(q.lstrip('gangp'))]
    # Weg: letzte Kamera = Haus vollständig im Bild
    if p: kamera((0,y,z),(0,0,z),40,(0,.03)); paket(q,F(900),F(1700),S,w,.62,near=7,far=130,was='lit tiefe')
    else: kamera((0,y,z),(0,0,z),34,(.19,.012)); paket(q,F(1920),F(1200),S,w,.62,near=7,far=130,was='lit tiefe')
if q in('gang10','gangp10'):
    import json; from bpy_extras.object_utils import world_to_camera_view as wv
    L={}
    for k,(sp,ge) in list(RAEUME.items())+[('projekt',(None,3))]:
        cx=0 if sp is None else (-.5 if sp==0 else .5)*(RW+.22); wb=2.4 if sp is None else RW/2; z0=.45+ge*3.22; hh=2.3 if sp is None else RH
        a=wv(bpy.context.scene,bpy.context.scene.camera,Vector((cx-wb,0,z0+hh))); b=wv(bpy.context.scene,bpy.context.scene.camera,Vector((cx+wb,0,z0)))
        L[k]=[round(100*v,2) for v in(a.x,1-a.y,b.x-a.x,a.y-b.y)]
    json.dump(L,open('out/lage'+('p' if q=='gangp10' else '')+'.json','w'))
if q in('fahrt','fahrtp'):  # alle Standorte in einem Lauf, damit die Szene nur einmal aufgebaut wird
    p=q[-1]=='p'; w=abend(.5,3600,.36); platz(p); nur=os.environ.get('NUR'); nr=[int(i) for i in nur.split(',')] if nur else range(len(WEG)); br,ho=(F(900),F(1700)) if p else (F(1920),F(1200))
    ks={i:(kamera((0,WEG[i][0],WEG[i][1]),(0,0,WEG[i][1]),40,(0,.03)) if p else kamera((0,WEG[i][0],WEG[i][1]),(0,0,WEG[i][1]),34,(.19,.012))) for i in nr}
    sc=bpy.context.scene; vl=bpy.context.view_layer; einst(br,ho,S,True,w,.66)
    for i in nr: t=time.time(); sc.camera=ks[i]; render(f"out/gang{'p' if p else ''}{i}_lit.png"); print('ZEIT',i,round(time.time()-t,1),flush=True)
    if not nur:
        vl.material_override=ueber('tiefe',7,130,(-24,24)); sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.cycles.samples=4; sc.cycles.use_denoising=False; sc.render.resolution_percentage=50
        for i in nr: t=time.time(); sc.camera=ks[i]; render(f"out/gang{'p' if p else ''}{i}_tiefe.png"); print('ZEIT t',i,round(time.time()-t,1),flush=True)
RA=dict(check=(-1,2),schulung=(1,2),auto=(-1,1),wissen=(1,1),chat=(-1,0),eingang=(1,0),projekt=(0,3))
if q in RA:
    w=abend(.4,2500,.34); boden(); firmenhaus(0,0); s,g=RA[q]; cx=s*(RW+.22)/2; cz=.45+g*(RH+.22)+1.5-(.06 if g<3 else .28); dx={'check':.9,'schulung':-1.0,'auto':1.0,'wissen':-.8,'chat':1.1,'projekt':.6,'eingang':-1}[q]
    d=8.2; mm=36*d/4.72; e=.73 if q=='projekt' else 1; k=kamera((cx+dx,-d,cz+.25),(cx+dx,0,cz+.25),mm/e,((-dx/4.72+(.037 if e<1 else 0))/e,(-.25/4.72-(.0096 if e<1 else 0))/e),dof=d+1.9,blende=.9); paket(q,F(1680),F(1080),int(S*1.4),w,.42,was='lit')
if q=='holz':
    w=abend(.4,2500,.34); boden(); box(0,RT/2,.23,RW+.5,RT+.4,.22,putz('#efe4cc'),.02); box(0,RT/2,.45+RH-.02,RW+.5,RT+.4,.22,putz('#efe4cc'),.02); [box(s*(RW/2+.14),RT/2,.23,.22,RT+.4,RH+.4,putz('#efe4cc'),.02) for s in(-1,1)]
    with grp(0,0,.45): r_holz(); licht(0,1.25,RH-.25,128,'#ffd8a2',typ='AREA',size=3.4,sy=1.8)
    cz=.45+1.5-.06; d=8.2; kamera((-.7,-d,cz+.25),(-.7,0,cz+.25),36*d/4.72,(.7/4.72,-.25/4.72),dof=d+1.9,blende=.9); paket(q,F(1680),F(1080),int(S*1.4),w,.42,was='lit')
if q in('laden','ladenp'):
    w=abend(1.3,7000,.6); boden(); berge(); strasse(-26,26,-22,0); laden(0,0); haus(-6.2,.6,5,5.4,2.6,FAR[1],DA[2],rnd=7); haus(5.6,.8,4.2,4.9,2.5,FAR[0],DA[0],rnd=3,fach=True); haus(10.6,.6,4.8,5.6,2.8,FAR[4],DA[1],rnd=9); haus(-11.8,1,5,5,2.8,FAR[3],DA[3],rnd=10); haus(15.8,.8,4.8,5,2.8,FAR[5],DA[2],rnd=15)
    planetarium(-15.5,12,.8); kirche(8.5,20,s=.8)
    for i,x in enumerate((-9,-3,3,14,20)): haus(x,15,4.8,6,3.2,FAR[(i+3)%6],DA[i%4],rnd=70+i)
    laterne(-3.5,-1.4,e=120); laterne(7.9,-1.4,e=110); rad(4.4,-.75,.1,.05); figur(1.15,-4.6,0,-.18,pose='wink',s=1.08,**PB); figur(2.42,-4.2,0,-.45,pose='halt',s=1.06,**PD); licht(.2,-8,2.9,110,'#ffc48a',r=.6); katze(-.1,-4.2,0,.35,s=1.15); figur(-2.6,-1.5,.1,.9,TE,N2,'#6b3a1e',3,'halt',frisur='lang',s=1.02); baum(-4.9,-1.0,s=1.0,rnd=2); baum(9.4,-.9,s=1.15,rnd=5)
    if q=='laden': kamera((-3.4,-16.5,2.5),(-3.4,0,2.5),46,(.17,.095),dof=14.2,blende=1.0); paket(q,F(2200),F(1500),S,w,.5,near=6,far=130,was='lit tiefe')
    else: kamera((-1.2,-15,2.4),(-1.2,0,2.4),50,(.1,.14),dof=12.6,blende=1.0); paket(q,F(1080),F(1240),S,w,.5,near=6,far=130,was='lit tiefe')
if q in('stern','sternp'):
    w=abend(.25,1800,.24); boden(); berge(); p=q=='sternp'
    planetarium(0,0,1.0); 
    for i,x in enumerate((-34,-28,-22,-16.5,16.5,22,28,34)): haus(x,9+abs(x)*.12,4.8,4.6+i%3*.6,2.8,FAR[i%6],DA[i%4],rnd=80+i)
    for i,(x,y) in enumerate(((-10,-1),(-13.5,2),(-17,-1),(-21,1),(10,-1),(13.2,2),(17,-1),(21.5,1),(-26,-2),(26,-2),(-8.2,6),(8.4,6))): baum(x,y,s=1.25+.25*(i%3),rnd=30+i)
    with grp(24.5,20,0,0,.8): jentower(0,0,19,3.0)
    box(0,-9,-.12,90,13,.13,mat('#33573f',.95,bump=.7),0); box(0,-8,-.02,5.6,11,.06,mat('#a39a86',.85,bump=.4),.02)
    figur(1.5,-5.2,.05,.5,pose='zeig',s=1.25,**PB); figur(-.6,-5.0,.05,2.6,BR,N2,'#241711',1,'steh',s=1.2); figur(-1.7,-5.1,.05,2.9,'#d9c49a',N2,'#6b3a1e',3,'steh',s=.85,frisur='dutt'); katze(2.7,-5.3,0,2.6,s=1.4); box(6.2,-4.2,.42,2.2,.5,.08,mat(HD,.7),.02); [box(6.2+a*.8,-4.2,0,.1,.4,.42,mat(N1,.5),.01) for a in(-1,1)]
    if p: gerade(0,-40,3.6,66,.36); paket(q,F(900),F(1500),S,w,.62,near=12,far=140,was='lit tiefe')
    else: gerade(0,-46,3.6,42,.19); paket(q,F(2400),F(1400),S,w,.62,near=12,far=140,was='lit tiefe')
if q in('morgen','morgenp'):
    w=morgen(); p=q=='morgenp'
    huegel(150,[(-120,14),(-80,24),(-55,20),(-30,26),(-5,22),(20,29),(50,31),(80,24),(120,16)],'#7a9a86',('#e9dcbc',33),40,-130,130); huegel(100,[(-100,12),(-60,15),(-30,10),(0,8),(30,12),(60,17),(100,12)],'#5f8a68',None,26,-110,110,rnd=4,baeume=1500)
    box(0,45,-.3,260,130,.2,mat('#6d9860',.95,bump=.4,scale=1),0)
    # Saale
    fl,BR_=([(-75,30),(-40,28),(-20,23),(-6,21),(2,17.5),(6.4,11.5),(11.5,6.5),(24,4.5),(60,6)],(6.3,11.6,0,.42)) if not p else ([(-75,30),(-40,28),(-20,24),(-9,22),(-3,17.5),(.2,11.5),(5,6.5),(18,4.5),(60,6)],(-.3,11.8,0,.36,.92))
    def fluss(b):
        from mathutils import geometry
        P1=[Vector((x,y,0)) for x,y in fl]; vs=[]
        n=90; L=[]
        for i in range(n+1):
            t=i/n*(len(P1)-1); k=min(int(t),len(P1)-2); u=t-k; p0=P1[max(k-1,0)]; p1=P1[k]; p2=P1[k+1]; p3=P1[min(k+2,len(P1)-1)]
            L.append(.5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
        for i,c in enumerate(L):
            d=(L[min(i+1,n)]-L[max(i-1,0)]).normalized(); o=Vector((-d.y,d.x,0))*3.1; vs.append((b.verts.new(c+o),b.verts.new(c-o)))
        for a,c in zip(vs,vs[1:]): b.faces.new((a[0],a[1],c[1],c[0]))
    obj(meshf(fluss),mat('#7fb6c4',.06,metal=.3,coat=1),loc=(0,0,-.03))
    R=random.Random(11); n=0
    for y in range(18,74,7):
        for x in range(-64,66,6):
            X=x+R.uniform(-1.4,1.4); Y=y+R.uniform(-1,1)
            fy=np_y=None
            for (a,b_),(c,d_) in zip(fl,fl[1:]):
                if a<=X<=c: fy=b_+(d_-b_)*(X-a)/(c-a)
            if fy is not None and abs(Y-fy)<6.5 : continue
            if abs(X+19)<10.5 and Y<46 or abs(X+.6)<6 and 40<Y<70 or abs(X+7)<9 and Y>50: continue
            haus(X,Y,4.6,4.4+R.random()*2,2.7,R.choice(FAR),R.choice(DA),rnd=n,fach=R.random()<.12); n+=1
    planetarium(-19,30,1.2); 
    with grp(-.6,60,0,0,1.05): jentower(0,0,20,3.0,an=.12)
    kirche(-10.5,66,s=1.0); johannistor(21,36,1.1)
    for i in range(46):
        X=R.uniform(-60,60); Y=R.choice((14,23,25,30))+R.uniform(-1,1)
        if abs(X-BR_[0])<9.5 and Y<21 or any(abs(X-a)<4 and abs(Y-b_)<4 for a,b_ in fl): continue
        baum(X,Y,s=R.uniform(1,1.7),rnd=i,f=R.choice(['#3f8a5e','#5a9a58','#2f7a5a','#c9973c']))
    # Brücke
    st=mat('#cdb98f',.9,bump=.3)
    # drei Steinbögen über die Saale, quer zum Fluss
    def bruecke(L=12.6,t=2.0):
        n=60; dk=lambda x:1.35+.75*(1-(2*x/L)**2); ob=[(-L/2+L*i/n,dk(-L/2+L*i/n)) for i in range(n+1)]
        un=[]; 
        for c,r_ in((3.75,1.45),(0,1.75),(-3.75,1.45)):
            un+=[(c+r_*math.cos(a*pi/24),-.35+(r_+.1)*math.sin(a*pi/24)) for a in range(25)]
        poly(ob+[(L/2,-.35)]+un+[(-L/2,-.35)],0,t,st)
        dunk=mat('#a8946c',.9,bump=.3)
        for c,r_ in((3.75,1.45),(0,1.75),(-3.75,1.45)): # Bogensteine
            for i in range(13):
                a=(i+.5)*pi/13; box(c+(r_+.1)*math.cos(a),-.03,-.35+(r_+.2)*math.sin(a)-.16,.3,.1,.32,mat('#e3d3ad',.9,bump=.3) if i%2 else dunk,.03,ry=-(a-pi/2))
        for c in(-1.95,1.95): cyl(c,.0,-.4,.34,1.5,st,.3,seg=20); cyl(c,0,1.1,.34,.3,dunk,.05,seg=20)
        for s_ in(0,1):
            y=.08+s_*(t-.16); tube([(x,y,z+.42) for x,z in ob[::4]],.09,dunk,res=2)
            for i in range(0,n+1,2): x,z=ob[i]; box(x,y,z-.05,.36,.12,.45,st,.02)
        for k in(-1,1): laterne(k*3.75,.1,dk(3.75)+.3,e=0,s=.55)
        figur(-1.2,1.0,dk(1.2),1.2,BR,N2,'#3a2519',1,'geh',s=.95); figur(1.5,1.0,dk(1.5),-1.3,TE,N2,'#b06a2a',0,'geh',frisur='lang',s=.95); rad(2.9,1.1,dk(2.9),.05)
    with grp(*BR_): bruecke()
    # Aussichtshang vorn
    def hang(b):
        n=70; g=[]
        from mathutils import noise
        for j in range(26):
            r=[]
            for i in range(n+1):
                x=-26+52*i/n; y=-16+j*.8; h=1.9-.012*(x+5)**2*.55-max(0,(y+3))**1.7*.16+noise.noise(Vector((x*.3,y*.3,0)))*.3; r.append(b.verts.new((x,y,h)))
            g.append(r)
        for j in range(25):
            for i in range(n): b.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
    obj(meshf(hang),mat('#6fa054',.95,bump=.9,scale=9),smooth=True)
    X0=-6.6 if not p else -5.2
    figur(X0,-6.2,1.75,.12,pose='wink',s=1.2,**PD); figur(X0+1.05,-5.9,1.75,-.3,pose='steh',s=1.22,**PE); figur(X0-2.3,-5.55,1.68,.3,pose='sitz',s=1.2,**PA); katze(X0+2.2,-6.0,1.7,-.35,s=1.3)
    box(X0-2.6,-5.6,2.15,2.4,.6,.1,mat(HD,.7),.03); [box(X0-2.6+a*.9,-5.6,1.5,.12,.5,.68,mat(HD,.7),.02) for a in(-1,1)]; box(X0-2.6,-5.3,2.5,2.4,.08,.4,mat(HD,.7),.03)
    for i in range(130):
        x=R.uniform(-13,13); y=R.uniform(-9,-4.0); h=1.9-.012*(x+5)**2*.55-max(0,(y+3))**1.7*.16
        if abs(x-X0)<.8: continue
        ball(x,y,h+.18,.05,mat(R.choice(['#f6f1e4',AM,'#f4c8b4',WH]),.6),seg=8); tube([(x,y,h-.1),(x,y,h+.16)],.008,mat('#3f7a44',.8))
    if p: kamera((-3,-21,6.0),(-3,0,6.0),46,(0,.06),dof=15,blende=1.4); paket(q,F(1000),F(1250),S,w,.05,near=6,far=170,was='lit tiefe')
    else: kamera((0,-21,6.0),(0,0,6.0),35,(0,.0096),dof=15,blende=1.4); paket(q,F(2400),F(1520),S,w,.05,near=6,far=170,was='lit tiefe')
def klein_szene(w_=2.6):
    cyl(0,0,-.16,w_,.16,mat('#efe4cc',.8,bump=.1),seg=72,bev=.04)
    return morgen()
if q in('tisch','s1','s2','s3','s4'):
    W=2.6 if q=='tisch' else 2.1; w=klein_szene(W)
    if q=='tisch':
        tisch(0,-.35,0,2.3,.9,.8,HO); laptop(.1,-.42,.8,pi); figur(.05,.45,0,0,pose='tippsitz',s=1.1,**PF); stuhl(.05,.5,0,0,TE); cyl(.85,-.5,.8,.07,.15,mat(BR,.4)); papier(-.75,-.4,.8,.2); papier(-.7,-.35,.812,-.1); box(-.95,-.15,.8,.34,.25,.065,mat(TE,.7),.01); box(-.93,-.15,.865,.3,.24,.06,mat(AM,.7),.01)
        with grp(1.0,-.1,.8): cyl(0,0,0,.1,.03,mat(AM,.3,metal=.8)); tube([(0,0,0),(.05,0,.35),(-.14,-.03,.52)],.016,mat(AM,.3,metal=.8)); kappe(-.18,-.04,.43,.14,mat(TE,.4),0,(1,1,.9))
        katze(-1.35,-1.1,0,.4,s=1.25); pflanze(1.75,.5,0,1.7); 
        with grp(-1.5,.95,0,.35): box(0,0,0,1.2,.35,1.35,mat(HD,.6),.02); [box(0,-.05,.08+i*.42,1.06,.3,.36,mat('#5b2f18',.7),0) for i in range(3)]; [box(-.42+i*.1,-.09,.1+j*.42,.075,.24,.22+.08*((i*7+j)%3)/2,mat((BR,AM,TE,CR,N3)[(i+j)%5],.7),.006) for i in range(8) for j in range(3) if (i+2*j)%6]
        with grp(-1.5,.95,1.35,.35): 
            jt=grp(.25,0,0,0,.05); jt.__enter__(); jentower(0,0,15,3); jt.__exit__()
    if q=='s1':
        figur(-.62,0,0,.75,pose='zeig',s=1.1,**PE); figur(.75,.1,0,-.75,TE,N2,'#6b3a1e',3,'steh',s=1.08,frisur='lang'); tisch(.08,-.55,0,.8,.6,.62,HO); [cyl(.08+k*.2,-.55,.62,.06,.12,mat(c,.4)) for k,c in((-1,BR),(1,AM))]; pflanze(-1.45,.5,0,1.4)
    if q=='s2':
        with grp(.45,.45,0,-.12):
            tafel(0,0,.75,1.7,1.15); [box(k*.7,.05,0,.06,.06,1.9,mat(HD,.7),.01) for k in(-1,1)]
            for i,c in enumerate((TE,TE,AM)): haken(-.6,-.08,1.7-i*.3,.085,c); strich(-.4,-.07,1.7-i*.3,(.9,.7,.8)[i],'#8b8069',.022)
        figur(-.95,-.1,0,.3,pose='zeig',s=1.1,**PC); figur(1.4,-.55,0,-.7,pose='halt',s=1.08,**PD)
    if q=='s3':
        with grp(.2,.35,0): # Seite entsteht aus Bausteinen
            box(0,.05,.1,2.0,.14,1.5,mat('#0f1c2e',.4),.05); box(0,-.04,.17,1.88,.03,1.36,mat('#fdf6e6',.6),.02); box(0,-.07,1.35,1.8,.04,.13,mat(TE,.5),.02); box(-.42,-.09,.72,.94,.07,.52,mat(AM,.5),.03); [box(.5,-.08,1.1-i*.17,(.62,.5,.56)[i],.05,.08,mat('#a79c85',.7),.02) for i in range(3)]; [box(-.62+i*.62,-.09,.25,.54,.07,.36,mat((BR,'#86bdb3',TE)[i],.5),.03) for i in range(2)]
            box(1.25,-.35,.62,.54,.1,.36,mat(TE,.5),.03,rot=.1); tube([(1.25,-.35,.98),(1.25,-.35,2.05)],.012,mat(N1)); k=mat(AM,.4,coat=.4); box(1.62,.1,0,.12,.12,2.2,k,.02); box(1.3,-.12,2.05,1.0,.09,.09,k,.02,rot=.6)
        figur(-1.2,-.5,0,.55,pose='arbeit',s=1.05,**PB); figur(1.0,-1.0,0,-.5,pose='halt',s=1.02,**PE)
    if q=='s4':
        haus_=grp(.55,.2,0,0,.285); haus_.__enter__(); laden(0,0); haus_.__exit__()
        figur(-1.0,-.35,0,.55,pose='arbeit',s=1.05,**PA); figur(1.55,-.95,0,-.5,pose='halt',s=1.02,**PC); cyl(-.62,-.95,.92,.13,.24,mat(TE,.4,coat=.5)); tube([(-.5,-.97,.98),(-.3,-1.0,1.12)],.03,mat(TE,.4)); pflanze(-.18,-1.05,0,1.0)
    kamera((-3.2,-10.5,4.7),(0,0,.86 if q!='tisch' else .85),80 if q!='tisch' else 70); paket(q,F(1100),F(900 if q!='tisch' else 1000),S,w,.1,was='lit')
if q in('jwink','jzeig'): # freigestelltes Paar
    w=morgen() if q=='jwink' else abend(1,3000,.7); figur(.26,0,0,.1 if q!='jzeig' else .3,pose=q[1:],s=.9,**(PD if q=='jwink' else PC)); figur(-.5,.25,0,.35,pose='halt',s=.93,**(PE if q=='jwink' else PA)); licht(2,-4,3,180,'#ffc890',r=.5); kamera((0,-9,1.35),(0,0,1.02),128); paket(q,F(640),F(900),S,w,.35,was='lit')
if q=='werk':
    w=abend(.8,5200,.5); boden(); firmenhaus(0,0); strasse(-14,14,-12,0); laterne(-6.6,-1.4,e=110); baum(7,-1,s=1.1,rnd=8); figur(-2,-2.6,0,.1,pose='wink',s=1.25,**PD); figur(-3.15,-2.3,0,.4,pose='halt',s=1.28,**PB); gerade(1.2,-44,6.4,82,.045); paket(q,F(1500),F(1300),S,w,.5,near=30,far=130,was='lit ton draht tiefe')
if q=='og':
    w=abend(); hero(); gerade(4.2,-62,4.2,59,.085); paket('og',F(1500),F(788),S,w,.55)
