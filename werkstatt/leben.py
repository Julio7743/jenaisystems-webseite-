"Runde 4: Zimmer in Bewegung, winkende Figur, Bus, Ladenzeile, Demo-Zimmer, Bank, Wiesenkante. blender -b -P leben.py -- [klein] <szene>"
import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
import lib,json
from bpy_extras.object_utils import world_to_camera_view as wv
q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; S=24 if klein else 96
koll('m')
def F(a): return int(a*f)
def rechteck(a,b): # Bildlage in Prozent (links, oben, breit, hoch)
    bpy.context.view_layer.update(); c=bpy.context.scene.camera; u,v=wv(bpy.context.scene,c,Vector(a)),wv(bpy.context.scene,c,Vector(b)); return [round(100*x,2) for x in(min(u.x,v.x),1-max(u.y,v.y),abs(u.x-v.x),abs(u.y-v.y))]
RA=dict(check=(-1,2),schulung=(1,2),auto=(-1,1),wissen=(1,1),chat=(-1,0),eingang=(1,0),projekt=(0,3))
if q[:2]=='z-': # Zimmerfilm: 36 Bilder, das letzte ist das Standbild
    r=q[2:]; lib.ZIEL=r; w=abend(.4,2500,.34); boden(); firmenhaus(0,0); s,g=RA[r]; cx=s*(RW+.22)/2; cz=.45+g*(RH+.22)+1.5-(.06 if g<3 else .28); dx={'check':.9,'schulung':-1.0,'auto':1.0,'wissen':-.8,'chat':1.1,'projekt':.6,'eingang':-1}[r]
    d=8.2; mm=36*d/4.72; e=.73 if r=='projekt' else 1; kamera((cx+dx,-d,cz+.25),(cx+dx,0,cz+.25),mm/e,((-dx/4.72+(.037 if e<1 else 0))/e,(-.25/4.72-(.0096 if e<1 else 0))/e),dof=d+1.9,blende=.9)
    N=36; nr=[int(i) for i in os.environ['NUR'].split(',')] if os.environ.get('NUR') else range(N); einst(F(1006),F(646),20 if klein else 72,True,w,.42); os.makedirs('out/film',exist_ok=True)
    for i in nr: t=time.time(); lib.stelle(i/(N-1)); render(f'out/film/{r}_{i:02d}.png'); print('ZEIT',i,round(time.time()-t,1),flush=True)
    if not os.environ.get('NUR'): lib.stelle(1.); paket(r,F(1680),F(1080),int(S*1.6),w,.42,was='lit')
if q in('heldl','heldlp'): # Ausschnitte: Winken und Katze. Gleiche Kamera wie das Kopfbild
    p=q[-1]=='p'; w=abend(); import szene; 
    a=dict(n=0); fi,ka=szene.figur,szene.katze
    ZU=[]
    def fig(*x,**k): 
        if k.get('pose')=='wink' and k.get('bart'): ZU.append(('f',x,k)); return
        fi(*x,**k)
    def kat(*x,**k): ZU.append(('k',x,k))
    szene.figur,szene.katze=fig,kat; hero(p); szene.figur,szene.katze=fi,ka
    if p: gerade(-.9,-52,4.0,46,.172); W,Hh=1080,2200
    else: gerade(0,-62,4.2,47,.115); W,Hh=2560,1500
    einst(F(W),F(Hh),S,True,w,.55); sc=bpy.context.scene; r=sc.render; r.use_border=True; r.use_crop_to_border=False
    lib.ZIEL=lib.RAUM='x'; z={}
    def figb(): _,x,k=[u for u in ZU if u[0]=='f'][0]; fi(*x,**{**k,**z.get('f',{})})
    def katb(): _,x,k=[u for u in ZU if u[0]=='k'][0]; ka(*x,**{**k,**z.get('k',{})})
    lib.beweg(figb); lib.beweg(katb); L={}
    fx,kx=ZU[[u[0] for u in ZU].index('f')][1],ZU[[u[0] for u in ZU].index('k')][1]; fs,ks=1.62 if not p else 1.7,1.6
    kasten={'f':((fx[0]-.62*fs,fx[1],1.0*fs),(fx[0]+.72*fs,fx[1],2.0*fs)),'k':((kx[0]-.36*ks,kx[1],-.1),(kx[0]+.42*ks,kx[1],.74*ks))}
    BI={'f':[dict(th=v) for v in(.125,-.22,-.5,.45,.72)],'k':[{},dict(kopf=(-.75,-.12,0)),dict(kopf=(.75,-.12,0)),dict(kopf=(.15,-.42,.12),schw=.5),dict(kopf=(0,-.12,.18),pfote=1.,schw=1.),dict(kopf=(0,-.05,-.12),pfote=.55,schw=.7),dict(zu=True)]}
    for t in 'fk':
        a_,b_=kasten[t]; R=rechteck(a_,b_); L[t]=R; r.border_min_x,r.border_max_x=R[0]/100,(R[0]+R[2])/100; r.border_max_y,r.border_min_y=1-R[1]/100,1-(R[1]+R[3])/100
        for i,v in enumerate(BI[t]): z.clear(); z[t]=v; lib.stelle(1.); render(f"out/film/{q}_{t}{i}.png")
    json.dump(L,open(f'out/{q}.json','w')); print('LAGE',L)
if q=='bus':
    w=abend(); tram(6-2.5,-7.8); licht(1,-14,3.5,330,'#ffc48a',r=1); licht(9,-14,3.5,260,'#ffc48a',r=1); kamera((0,-62,4.2),(0,0,4.2),47,(.0,.115)); einst(F(2560),F(1500),S,True,w,.55); R=rechteck((3.5-2.7,-8.8,0),(3.5+7.6,-8.8,2.95)); print('LAGE',R); r=bpy.context.scene.render; r.use_border=True; r.use_crop_to_border=True
    r.border_min_x,r.border_max_x=R[0]/100,(R[0]+R[2])/100; r.border_max_y,r.border_min_y=1-R[1]/100,1-(R[1]+R[3])/100; json.dump(R,open('out/bus.json','w')); render('out/bus.png')
def platte(b,t=6): box(0,t/2-2.2,-.34,b,t,.34,mat('#4a5470',.8,bump=.5),.05); [box(-b/2+.45+i*.9,-2.22,-.2,.84,.1,.16,mat('#5d6886' if i%2 else '#525d7a',.8,bump=.3),.03) for i in range(int(b/.9))]
def wimpel(a,b,n=9):
    pts=[]; 
    for i in range(n+1): u=i/n; pts.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u-.55*math.sin(pi*u)))
    tube(pts,.014,mat(N1)); 
    for i in range(1,n): x,y,z=pts[i]; poly([(-.15,0),(.15,0),(0,-.34)],0,.02,mat((AM,BR,TE,WH)[i%4],.7,.12),loc=(x,y,z))
def lichterkette(a,b,n=10,tief=.5):
    pts=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,a[2]+(b[2]-a[2])*i/n-tief*math.sin(pi*i/n)) for i in range(n+1)]; tube(pts,.014,mat(N1)); [ball(*p[:2],p[2]-.08,.075,mat('#ffd27a',.3,9),seg=12) for p in pts[1:-1]]
if q in('p1','p2','p3'):
    w=abend(1.2,6500,.6); B=10.4; H=10.3 if q=='p3' else 9.3; platte(B)
    if q=='p1': # ein kleiner Laden bekommt sein Schild
        x0=-.7; W=putz('#efe2c6'); wand(-2.6+x0,2.6+x0,0,3.3,0,.28,[(-.75+x0,.75,2.5,1.7),(1.55+x0,.05,1.2,2.45)],W); [box(k*2.48+x0,1.9,0,.24,3.6,3.3,W,0) for k in(-1,1)]; box(x0,3.7,0,5.2,.2,3.3,W,0); box(x0,1.9,3.2,5.4,3.9,.12,W,0)
        poly([(-2.6+x0,3.3),(2.6+x0,3.3),(x0,5.7)],0,.25,W); ziegel(x0,1.9,3.25,5.5,4.0,2.5,mat('#8a4636',.6,var=.2)); fl=mat(TD,.4,coat=.6)
        cyl(x0,-.05,4.3,.42,.1,mat(WH,.5),rx=pi/2,bev=.02); cyl(x0,-.1,4.3,.34,.06,mat('#ffb04f',.4,1.6),rx=pi/2)
        for k in(-2.05,.55): box(k+x0,-.03,.72,.12,.2,1.8,fl)
        for z in(.68,2.42): box(-.75+x0,-.03,z,2.7,.2,.12,fl)
        box(-.75+x0,1.7,.2,2.7,.1,2.3,mat('#d99a4e',.9),0); licht(-.75+x0,.8,2.3,95,r=.4); figur(-1.2+x0,.9,.12,.1,TE,N2,'#6b3a1e',3,'halt',frisur='lang'); box(-.1+x0,1.1,.1,.9,.5,.95,mat(HO,.6),.02); pflanze(-.1+x0,1.05,1.05,.6)
        box(1.55+x0,.05,.05,1.16,.08,2.4,mat(TE,.4,coat=.5),.02); box(1.55+x0,0,.95,.76,.05,1.2,mat('#ffb04f',.3,1.3),0); box(1.55+x0,-.35,-.0,1.6,.8,.14,mat('#8d8574',.9),.03)
        S_=9; bw=2.9/S_
        for i in range(S_): c=mat(TE if i%2==0 else WH,.85,bump=.1,scale=60); X=-.75+x0-1.45+(i+.5)*bw; box(X,-.5,2.62,bw,1.1,.035,c,0,rx=.42); cyl(X,-1.0,2.33,bw/2,.03,c,rx=pi/2,seg=20)
        for k in(-1,1): tube([(1.3+x0+k*.27,-1.5,0),(1.3+x0+k*.23,-.25,3.55)],.04,mat(HO,.5)) # Leiter und neues Schild
        for i in range(9): u=(i+.6)/9.4; tube([(1.3+x0-.26,-1.5+1.25*u,3.55*u),(1.3+x0+.26,-1.5+1.25*u,3.55*u)],.03,mat(HO,.5))
        with grp(-.35+x0,-.2,3.02) as g: g.rotation_euler=(0,-.07,0); box(0,0,0,2.9,.1,.5,mat(AM,.45,.35,coat=.4),.05); [strich(-1.1+i*.75,-.07,.25,.5,N1,.035) for i in range(3)]
        figur(1.3+x0,-1.25,1.45,-.35,pose='zeigl',s=1.05,hand=(-.05,.05),**JU); laterne(3.6,-1.2,e=85); katze(2.75,-1.75,0,-.5,s=1.4); licht(1,-6,3.4,120,'#ffc48a',r=.7)
    if q=='p2':
        laden(-.6,0,.84); laterne(3.55,-1.2,e=85); figur(3.0,-1.75,0,-.55,pose='arbeit',s=1.16,**JU); cyl(2.62,-2.02,.95,.13,.24,mat(TE,.4,coat=.5)); tube([(2.5,-2.08,1.0),(2.28,-2.15,1.14)],.03,mat(TE,.4)); pflanze(2.1,-1.95,0,1.7); katze(-3.9,-1.5,0,.5,s=1.5); figur(-2.4,-1.6,0,.6,TE,N2,'#6b3a1e',3,'halt',frisur='lang',s=1.05); licht(.6,-7,3.2,150,'#ffc48a',r=.7)
        rad(-4.1,-.7,0,.1)
    if q=='p3':
        laden(-1.1,0,.84,1); lichterkette((-4.2,-1.4,5.0),(4.2,-1.2,5.0),14,.7); wimpel((-4.1,-1.55,4.0),(3.0,-1.55,4.2),12)
        for x in(-4.35,): laterne(x,-1.5,e=80)
        cyl(3.55,-.7,0,.78,.3,mat('#6b7590',.8),bev=.03); cyl(3.55,-.7,.3,.68,2.9,mat('#efe2c6',.8),seg=48); cyl(3.55,-.7,3.2,.86,.16,mat(TD,.5,coat=.4),bev=.03); kappe(3.55,-.7,3.35,.78,mat(TE,.45,coat=.4),0,(1,1,.55)); ball(3.55,-.7,3.85,.1,mat(AM,.3,metal=.9))
        for a,z,h,c in((-.42,.5,1.05,BR),(-.42,1.75,1.2,TE),(.3,.6,1.3,AM),(.3,2.05,.95,'#f0b9a4'),(-1.12,.7,1.5,N3)): # Litfaßsäule
            x,y=3.55+.7*math.sin(a),-.7-.7*math.cos(a); box(x,y,z,.44,.03,h,mat(c,.7,.12),.005,rot=a); box(x+.02*math.sin(a),y-.02*math.cos(a),z+h*.62,.28,.02,.05,mat(WH,.7,.3),0,rot=a); box(x+.02*math.sin(a),y-.02*math.cos(a),z+h*.45,.2,.02,.05,mat(WH,.7,.3),0,rot=a)
        figur(2.0,-1.85,0,.5,pose='zeig',s=1.16,hand=(.0,.05),**JU); licht(.6,-7,3.2,170,'#ffc48a',r=.7)
        for x,c,h,fr,s_,po in((-.4,N3,'#b06a2a','lang',0,'steh'),(-1.45,'#3c8a5c','#17100c','locken',2,'halt'),(-2.6,BR,'#3a2519','kurz',1,'steh'),(-3.55,'#d9c49a','#6b3a1e','dutt',3,'geh')): figur(x,-1.7+.1*abs(x+1.5),0,.9,c,N1,h,s_,po,frisur=fr,s=1.04 if x>-3 else .85)
    kamera((0,-34,2.6),(0,0,2.6),36*31.8/B,(0,(H/2-.17-2.6)/B)); paket(q,F(1144),F(1144*H/B),S,w,.55,was='lit')
if q=='frage': # Bank am Morgen: jemand fragt, Julian antwortet
    w=klein_=morgen(); cyl(0,0,-.16,2.5,.16,mat('#efe4cc',.8,bump=.1),seg=72,bev=.04); cyl(0,0,-.02,2.42,.05,mat('#7fae66',.95,bump=.8,scale=9),seg=72)
    h=mat(HO,.6); [box(0,.05+i*.17,.5,2.5,.14,.06,h,.02) for i in(-1,0,1)]; [box(0,.36,.78+i*.2,2.5,.05,.14,h,.02) for i in(0,1)]; [box(k*1.05,.08,.03,.09,.5,.48,mat(N1,.5),.02) for k in(-1,1)]; [box(k*1.05,.38,.4,.09,.07,.72,mat(N1,.5),.02) for k in(-1,1)]
    figur(-.62,.02,.03,.42,pose='sitz',s=1.08,meld=.62,**JU); figur(.72,.02,.03,-.45,TE,N2,'#6b3a1e',3,'sitz',s=1.06,frisur='lang'); katze(.08,-.02,.56,.15,s=1.0); laterne(1.75,.75,e=0,tag=True); baum(-1.65,1.0,s=.95,rnd=9,f='#c9973c')
    R=random.Random(3)
    for i in range(46):
        a,b=R.uniform(0,2*pi),R.uniform(1.3,2.3); x,y=b*math.cos(a),b*math.sin(a)-.1
        if abs(y)<.7 and abs(x)<1.5: continue
        ball(x,y,.16,.045,mat(R.choice(['#f6f1e4',AM,'#f4c8b4',BR]),.6),seg=8); tube([(x,y,0),(x,y,.15)],.008,mat('#3f7a44',.8))
    kamera((-2.4,-11,4.6),(0,.1,1.0),72); paket('frage',F(1100),F(1040),S,w,.1,was='lit')
if q=='erde': # Wiesenkante über dem Fuß: Muschelkalk, Wurzeln, Leitungen, eine schlafende Katze
    w=('#c4c0b4',.5); sonne((.95,0,-.6),2.6,'#ffdcae',.06); R=random.Random(8); B=34
    def kante(x): return .28*math.sin(x*.42)+.16*math.sin(x*1.1+1)
    pts=[(-B/2+i*.25,kante(-B/2+i*.25)) for i in range(int(B/.25)+1)]
    poly([(-B/2,-8)]+pts[::-1][::-1]+[(B/2,-8)],0,6,mat('#4b352b',.95,bump=1.,scale=3))
    poly([(-B/2,pts[0][1]-.3)]+[(x,z+.12) for x,z in pts]+[(x,z-.22-.1*math.sin(x*3.1)-.06*math.sin(x*7)) for x,z in pts[::-1]],-.12,6.2,mat('#5f9a4e',.95,bump=.9,scale=9))
    for k,(z,c) in enumerate(((-1.5,'#8a7355'),(-2.15,'#a08a66'),(-3.0,'#7d6a52'))): # Kalkbänke
        x=-B/2
        while x<B/2: b=R.uniform(.7,1.9); abs(x+b/2-5)>2.7 and box(x+b/2,.02,z+.1*math.sin(x*.5)+R.uniform(-.03,.03),b*.96,.22,R.uniform(.2,.3),mat(c,.9,bump=.7,scale=4),.06); x+=b
    for i in range(420):
        x=R.uniform(-B/2,B/2); z=kante(x); h=R.uniform(.18,.42); tube([(x,-.1+R.uniform(-.1,.3),z+.05),(x+R.uniform(-.1,.1),-.15,z+.1+h)],.018,mat(R.choice(['#6fae58','#4f8a44','#86bd63']),.9),res=2)
    for i in range(34): x=R.uniform(-B/2,B/2); z=kante(x); ball(x,-.25,z+.45,.07,mat(R.choice(['#f6f1e4',AM,'#f4c8b4']),.6,.15),seg=8); tube([(x,-.2,z),(x,-.25,z+.42)],.012,mat('#3f7a44',.8))
    for i in range(26): ball(R.uniform(-B/2,B/2),.0,R.uniform(-4.2,-.7),R.uniform(.08,.2),mat(R.choice(['#7a6652','#94806a','#5d4a3f']),.9,bump=.5),(1.3,.7,.85),12)
    for x0 in(-13.2,-5.5,4.4,14.2):
        for j in range(5): x=x0+R.uniform(-.3,.3); a=R.uniform(-.8,.8); tube([(x0,-.02,kante(x0)-.1),(x0+a*.6,-.06,-.8),(x0+a*1.3,-.03,-1.35-R.random()*.5)],.035,mat('#8a6a4a',.9))
    L=mat('#ffc56a',.3,5); tube([(-B/2,-.08,-1.15),(-11,-.1,-1.0),(-7.4,-.1,-1.75),(-2,-.1,-1.55),(2.9,-.1,-2.0)],.035,L,res=10); tube([(7.1,-.1,-2.0),(11,-.1,-1.2),(B/2,-.1,-1.4)],.035,L,res=10)
    box(-9.2,-.1,-1.62,.62,.3,.42,mat(TE,.4,coat=.5),.06); ball(-9.2,-.27,-1.4,.07,mat('#ffd27a',.3,9),seg=12); box(11.0,-.1,-1.42,.62,.3,.42,mat(BR,.4,coat=.5),.06); ball(11.0,-.27,-1.2,.07,mat('#ffd27a',.3,9),seg=12)
    # Ammonit
    n=46; tube([((.62*(i/n)**1.2)*math.cos(i/n*5.2*pi),0,(.62*(i/n)**1.2)*math.sin(i/n*5.2*pi)) for i in range(4,n)],.075,mat('#d8c29a',.8,bump=.4),res=4); o=COLO=lib.COL.objects[-1]; o.location=(-3.3,-.1,-2.9)
    # Bau mit Katze
    cx,cz=5.0,-2.15; ball(cx,.0,cz,1.5,mat('#7a4a2c',.95,bump=.5),(1.55,.06,.78),48); ball(cx,-.03,cz,1.36,mat('#b8743c',.9,.12),(1.58,.06,.76),48); box(cx,-.35,cz-1.0,2.9,.6,.12,mat('#5b3a28',.95,bump=.6),.05); box(cx-.2,-.45,cz-.88,1.9,.7,.08,mat(BR,.95,bump=.5,scale=50),.03)
    katze(cx-.2,-.5,cz-.82,.1,AM,1.75,sitz=False); box(cx+1.35,-.35,cz-.88,.5,.4,.34,mat(HO,.6),.03); ball(cx+1.35,-.35,cz-.36,.13,mat('#ffd98f',.3,14),seg=16); licht(cx+1.2,-.9,cz-.1,26,'#ffc070',r=.2); licht(cx-.6,-1.6,cz+.5,14,'#ffb760',r=.4)
    kamera((0,-40,-1.6),(0,0,-1.6),36*40/24,(0,0)); paket('erde',F(2400),F(620),S,w,.5,was='lit')
if q in('demo','demop'): # Zimmer am Abend, Bildschirm frontal: die Schrift darauf setzt die Website
    w=abend(.4,2500,.34); boden(); T=RT; p=q=='demop'; 
    box(0,T,0,7,.06,3.4,putz('#33507a'),0); [box(s*3.4,T/2,0,.05,T,3.4,putz('#33507a'),0) for s in(-1,1)]; box(0,T/2,3.3,7,T,.04,mat('#e9dcc0',.9),0)
    viele([Matrix.Translation((-3.4+i*.24,T*(j+.5)/3+(.3 if i%2 else 0)-.15,.03))@Matrix.Diagonal((.232,T/3*.99,.05,1)) for i in range(29) for j in range(3)],mat('#7f4a2a',.42,var=.16,coat=.2),.006); box(0,T-.05,.05,7,.04,.16,mat(WH,.6),.01)
    X=-1.75; box(X,T-.02,1.3,1.35,.03,1.5,mat('#1b3558',.5,.5),0); poly([(X-.68,1.32),(X+.68,1.32),(X+.68,1.7),(X+.4,1.95),(X+.1,1.7),(X-.25,2.05),(X-.68,1.65)],T-.045,.01,mat('#0f1f33',.8)); kappe(X+.32,T-.05,2.42,.13,mat('#fff0c4',.4,6),-1,(1,.15,1))
    box(X-.38,T-.06,1.32,.2,.01,.95,mat('#223a5c',.8),0); [box(X-.38+a*.05,T-.07,1.45+b*.17,.045,.01,.07,mat('#ffc56a',.4,4),0) for a in(-1,1) for b in range(5) if (a+b)%3]; cyl(X-.38,T-.06,2.27,.008,.22,mat('#8b96ad'))
    for a,b in((-.55,2.6),(-.1,2.66),(.05,2.45),(-.5,2.4)): ball(X+a,T-.05,b,.014,mat('#ffffff',.4,8),seg=6)
    fr=mat(WH,.5); [box(X+k*.7,T-.08,1.25,.07,.09,1.6,fr) for k in(-1,0,1)]; [box(X,T-.08,z,1.47,.09,.07,fr) for z in(1.25,2.1,2.8)]; box(X,T-.18,1.2,1.6,.3,.06,fr,.01)
    tisch(.55,T-.9,.05,3.6,1.0,.8,HO); MX,MY=.95,T-.75; h_=.3 if p else 0; cyl(MX,MY,.85,.3,.03,mat(N1,.4)); box(MX,MY+.05,.87,.08,.06,.3+h_,mat(N1,.4)); box(MX,MY,1.05+h_,2.3,.08,1.52,mat('#0b131c',.35,coat=.3),.05); box(MX,MY-.045,1.12+h_,2.16,.01,1.38,mat('#fdf6e6',.5,.62),0)
    box(MX-.1+(.5 if p else 0),T-1.22,.86,.9,.24,.03,mat('#e7dfcd',.5),.01); cyl(2.2,T-1.1,.85,.07,.15,mat(BR,.4)); katze(-.72 if not p else .02,T-.98 if not p else T-1.02,.86,.1,'#e8952b',1.3 if not p else 1.05,sitz=False); licht(MX,T-1.4,1.75,20,'#fff0cf',r=.5)
    cyl(-.62,T-.05,2.5,.26,.06,mat(N1,.4),rx=pi/2,bev=.01); cyl(-.62,T-.09,2.5,.225,.02,mat('#fdf6e6',.5,.35),rx=pi/2); tube([(-.62,T-.12,2.53),(-.62+.11*math.sin(math.radians(315)),T-.12,2.53+.11*math.cos(math.radians(315)))],.013,mat(N1)); tube([(-.62,T-.12,2.53),(-.62,T-.12,2.53-.16)],.01,mat(N1))
    pflanze(-2.75,T-.7,.05,1.7); stuhl(-.55,T-2.0,.05,pi-.7,AM); box(-1.9,1.6,.055,2.0,1.4,.02,mat('#c4552f',.95,bump=.5,scale=50),.01); haengelampe(-1.0,1.9,3.3,.5,AM); licht(-1.0,1.9,2.5,60,'#ffc27a',r=.2); licht(0,1.0,3.2,150,'#ffcf94',typ='AREA',size=5,sy=2)
    d=9.; B=4.95 if not p else 2.62; cx,cz=(-.02,1.6) if not p else (.86,1.82); k=36*(d+MY)/B
    if p: kamera((cx,-d,cz),(cx,0,cz),k,(0,0),dof=d+MY,blende=1.6); W_,H_=F(1200),F(1080)
    else: kamera((cx,-d,cz),(cx,0,cz),k,(0,0),dof=d+MY,blende=1.6); W_,H_=F(1920),F(1400)
    paket(q,W_,H_,int(S*1.6),w,.42,was='lit'); json.dump(rechteck((MX-1.08,MY-.05,1.12+h_),(MX+1.08,MY-.05,2.50+h_)),open(f'out/{q}.json','w'))
if q=='jtag':
    w=morgen(); figur(0,0,0,.35,pose='zeig',s=1,**JU); kamera((0,-9,1.35),(0,0,1.02),128); paket(q,F(640),F(900),S,w,.35,was='lit')
