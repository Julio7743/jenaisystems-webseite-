"""Die Stadt hinter den Tonhäusern, nach unten verlängert: Das Tal läuft zwischen den Häusern bis an die Straße.
GR= SP= KARTE= SCHNEE= blender -b -P tal.py -- c_<jena|huegel|saale|daecher|wiese>"""
import sys,os; sys.path.insert(0,os.getcwd())
from tonstrasse import *
import tonstrasse as T, lib, rend
name=q[2:]; AUS=os.environ.get('AUS')=='1'; os.environ['LN']=os.environ.get('LN','1.6'); f=float(os.environ.get('GR','.5')); S=int(os.environ.get('SP','24')); TIEF_=-38.5
LO=T.Land.__init__
def init(L,*a,**k): k['y0']=TIEF_; LO(L,*a,**k)
T.Land.__init__=init
LUE=((-7.9,-5.3),(4.5,7.0),(-24,-16.5),(15.8,23.5)) # wo man zwischen den Häusern hindurchsieht (Bildort)
def glatt(P,n=6):
    Q=[]
    for i in range(len(P)-1):
        p=[Vector(P[max(0,min(len(P)-1,i+k))]) for k in(-1,0,1,2)]
        for k in range(n): t=k/n; Q.append(tuple(.5*((2*p[1])+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)))
    return Q+[tuple(P[-1])]
T.Land.weg=lambda L,P,b=1.0: L.wege.append(([(bei(X,y),y) for X,y in glatt(P)],b))
BAEUME=[]; WEGE_=[]; kk=lambda y:(46+y)/42.3 # Weltgröße je Bildeinheit in der Tiefe y
def tief(Z): return 8.2*42.3/(8.2-Z)-46 # Bildhöhe -> Tiefe auf dem ebenen Talboden
def pfad(L,P,br,seed,zaun_=None,haufen=()):
    "Weg aus Ton: gewölbtes Band mit Platten, Rand aus Steinen und Schnee. P: Weltpunkte, br(y): halbe Breite"
    R=random.Random(seed); Q=[Vector(p) for p in P]; W=[0]
    for a_,b_ in zip(Q,Q[1:]): W.append(W[-1]+(b_-a_).length)
    def an(s):
        i=max(0,min(len(Q)-2,next((i for i in range(len(W)-1) if W[i+1]>=s),len(Q)-2))); t=(s-W[i])/max(1e-6,W[i+1]-W[i]); d=(Q[min(len(Q)-1,i+2)]-Q[max(0,i-1)]).normalized(); p=Q[i].lerp(Q[i+1],t); return p,Vector((-d.y,d.x))
    def schritt(s,u): # Weglänge, die im Bild u Einheiten ergibt
        p,nr=an(s); q=kk(p.y); return u/max(.12,math.hypot(nr.y/q,nr.x*8.2/(q*q*42.3)))
    S_=[]; s=0
    while s<W[-1]: S_.append(s); s+=.16*kk(an(s)[0].y)*1.6
    hoch=lambda x,y,q:L.H(x,y)+.10*q
    n=9
    def netz(bm):
        rows=[]
        for s in S_:
            p,nr=an(s); q=kk(p.y); h=br(p.y); z=max(hoch(*(p+nr*h*e),q) for e in(-1,0,1)); r=[]
            for i in range(n): e=-1+2*i/(n-1); o=p+nr*h*e; r.append(bm.verts.new((o.x,o.y,z+(.05*(1-e*e)-(.22 if abs(e)==1 else 0))*q)))
            rows.append(r)
        for r0,r1 in zip(rows,rows[1:]): [bm.faces.new((r0[i],r0[i+1],r1[i+1],r1[i])) for i in range(n-1)]
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=meshf(netz); obj(me,mat('#a98a70' if SCHNEE else '#c4a780',.9,var=.12),0,smooth=True)
    stein,schn,busch=[],[],[]; s=0
    while s<W[-1]:
        p,nr=an(s); q=kk(p.y); h=br(p.y)
        for e in(-1,1):
            o=p+nr*e*(h+.05*q)+Vector((R.uniform(-.02,.02),R.uniform(-.02,.02)))*q; r=q*R.uniform(.085,.125); z=L.H(o.x,o.y)+.05*q
            (stein if R.random()<.62 or not SCHNEE else schn).append(((o.x,o.y,z),r*(1 if R.random()<.8 else 1.35)))
        s+=min(schritt(s,.17),.5*q)
    kugeln(stein,mat('#8f8a86',.9,var=.18)); SCHNEE and schn and kugeln(schn,sm_())
    if zaun_: # Zaun außen an der Kurve: Pfosten und zwei Latten, folgt dem Weg
        for t0,t1,e in zaun_:
            s,Pf=t0*W[-1],[]
            while s<t1*W[-1]: p,nr=an(s); q=kk(p.y); o=p+nr*e*(br(p.y)+.30*q); Pf.append((o.x,o.y,L.H(o.x,o.y),q)); s+=schritt(s,.52)
            m=mat('#d9c7a4',.8,var=.08)
            for x,y,z,q in Pf: cyl(x,y,z-.1*q,.06*q,.66*q,m,.05*q,12,.015*q); SCHNEE and ball(x,y,z+.53*q,.075*q,sm_(),(1,1,.65),14)
            for hz in(.2,.42): tube([(x,y,z+hz*q) for x,y,z,q in Pf],.032*(Pf[0][3]+Pf[-1][3])/2,m,res=2)
    for t0 in((.10,.27,.45,.63,.80) if zaun_ else ()): # Laternen am Weg: warmer Schein auf Schnee und Weg
        e=1 if int(t0*100)%2 else -1; p,nr=an(t0*W[-1]); q=kk(p.y); o=p+nr*e*(br(p.y)+.20*q); laterne(o.x,o.y,L.H(o.x,o.y)-.05*q,0 if AUS else 1500*(.6*q)**2,.6*q); L.steht.append((o.x,o.y,.5*q))
    for t,e in haufen: # Schneehaufen neben dem Weg
        p,nr=an(t*W[-1]); q=kk(p.y); o=p+nr*e*(br(p.y)+.42*q); g=R.uniform(.85,1.25)
        for i in range(4): x,y=o.x+R.uniform(-.28,.28)*q,o.y+R.uniform(-.22,.22)*q; SCHNEE and klump(x,y,L.H(x,y)-.04*q,.30*q*g*R.uniform(.7,1),.26*q*g,.34*q*g*R.uniform(.7,1.1))
BODEN0=T.Land.boden
def boden(L): # Das Gelände bleibt Schnee, die Wege liegen als eigene Form darauf
    w,L.wege=L.wege,[]; o=BODEN0(L); L.wege=w
    for i,(P,b) in enumerate(w): pfad(L,P,(L.br[i] if i in getattr(L,'br',{}) else lambda y,b=b:b*.55),i+3,*getattr(L,'deko',{}).get(i,()))
    return o
T.Land.boden=boden
def vorn(L,seed=1,weg=True,lue=LUE,vorne=99):
    "Vordergrund in den Lücken: Weg, Hecken, Bäume. Je Ausschnitt anders gesetzt"
    R=random.Random(seed*77)
    if weg:
        L.br=getattr(L,'br',{}); L.deko=getattr(L,'deko',{})
        for n_,(a,b) in enumerate(lue[:2]): # Schlangenweg: gleichmäßig über die Bildhöhe, nach hinten schmaler
            m=(a+b)/2; g=(-1)**(seed+n_); ZZ=(-29,-26,-23.2,-20.3,-17.5,-14.6,-11.6,-8.8,-6.2,-3.9,-1.9,-.2,1.2,2.2) if vorne>20 else (-29,-26,-23.2,-20.3,-17.5,-14.6,-11.6,-8.8,-6.2,-3.9)
            P=[(m+g*(-1)**k*R.uniform(.72,1.0)*(1 if Z<-1 else .7),tief(Z)) for k,Z in enumerate(ZZ)]; L.wege.append((None,1)); i=len(L.wege)-1
            WEGE_.append([(round(X,3),round(8.2-8.2*42.3/(y+46),3),round(1/kk(y),3)) for X,y in glatt(P,10)]); L.wege[i]=([(X*kk(y),y) for X,y in glatt(P,10)],1); L.br[i]=lambda y:.40*kk(y)*(1 if y<-20 else max(.62,1-(y+20)*.016))
            L.deko[i]=([(.06+.03*n_,.22,g),(.36,.5,-g),(.62,.74,g)],[(.04,-g),(.27,g),(.33,-g),(.55,g),(.60,-g),(.80,-g)])
    for i,(a,b) in enumerate(lue):
        for j,(y,hh) in enumerate(((-19.5,.55),(-10,.8),(2,.9),(11,.9))):
            y+=R.uniform(-3,3)
            if y>vorne or R.random()<.18: continue
            x0,x1=bei(a+.1,y),bei(b-.1,y); m=(x0+x1)/2; o=.5 if i<2 else 0; h=R.random()
            if i<2: K=[(x0,m-o)] if h<.4 else [(m+o,x1)] if h<.8 else [(x0,m-o),(m+o,x1)]
            else: k0=x0+(x1-x0)*R.uniform(0,.45); K=[(k0,k0+(x1-x0)*R.uniform(.35,.55))]
            for u,v in K:
                if v-u>.7 and all(L.naht(u+(v-u)*c_/8,y)>.62*kk(y) for c_ in range(9)): T.hecke(u,v,y,hh,seed*10+i*4+j,('#3f8060','#467f63')[j%2]); L.steht.append(((u+v)/2,y,(v-u)/2))
        for n_,(y,s) in enumerate(((-34.6,.27),(-31.6,.35),(-28.6,.43),(-24.5,.50),(-15,.72),(-6,.9),(6,.95),(14,.95))):
            y+=R.uniform(-2.5,2.5)*min(1,kk(y)**1.5*2); s*=R.uniform(.82,1.12)
            if y>vorne or R.random()<.12: continue
            e=R.uniform(.25,.8) if i<2 else R.uniform(.3,(b-a)*.85); x=bei((a+e) if R.random()<.5 else (b-e),y)
            if L.wege and L.naht(x,y)<.75*kk(y): x=max((bei(a+.05+c_*(b-a-.1)/12,y) for c_ in range(13)),key=lambda u:L.naht(u,y)); s*=.8
            vor_=set(D.objects)
            with grp(x,y,L.H(x,y)-.1*s,0,s): (baum_ton(0,0,1,seed+i*5+n_) if R.random()<.5 and not(i<2 and y<-9) else tanne2(4.3,1.05,seed+i+n_))
            L.steht.append((x,y,1.4*s)); i<2 and BAEUME.append((i,y,[o.name for o in D.objects if o not in vor_]))
exec('def tanne2('+open('tonhaus.py').read().split('def tanne2(')[1].split('def luecke()')[0]) # dieselbe Tanne wie im Bausatz
def bruecke(x0,x1,y,h=2.1):
    L_=x1-x0; n=4; b=L_/n; K=[(rund(x0+(i+.5)*b,.25,b*.38),-1,4) for i in range(n)]; tonform([([(x0-3,0),(x0-3,h*.72),(x0+L_*.25,h),(x1-L_*.25,h),(x1+3,h*.72),(x1+3,0)],0,2.4)],K,mat('#b09a80',.85),.09,4,.03,3)
    [box((x0+x1)/2,yy,h-.05,L_*.56,.28,.5,mat('#c4b096',.85),.07) for yy in(0,2.4)]; [laterne(x0+L_*u,.2,h+.3,60,.75) for u in(.28,.5,.72)] if 0 else None; klump((x0+x1)/2,1.2,h+.02,L_*.27,.8,.14)
def fluss(L,P,b=2.6,hell='#2f5680'):
    "Fluss als weiche Rinne im Gelände. P: (Bildort, Tiefe). Schnee rundet das Ufer"
    P=[Vector((bei(X,y),y)) for X,y in P]; Q=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for k in range(14): t=k/14; Q.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    Q.append(P[-1]); roh=L.roh
    def ab(x,y):
        m=1e9
        for a_,b_ in zip(Q,Q[1:]):
            v=b_-a_; w_=Vector((x,y))-a_; t=max(0,min(1,w_.dot(v)/max(1e-6,v.dot(v)))); m=min(m,(w_-v*t).length)
        return m
    def neu(x,y):
        z=roh(x,y); d=ab(x,y)
        if d<b*2: t=max(0,min(1,(d-b*.8)/(b*1.0))); t=t*t*(3-2*t); z=-.75+(z+.75)*t
        return z
    L.roh=neu; N_=len(Q); V=[]
    for i,q_ in enumerate(Q): d=(Q[min(N_-1,i+1)]-Q[max(0,i-1)]).normalized(); n=Vector((-d.y,d.x)); V+=[q_-n*b*1.7,q_+n*b*1.7]
    def netz(bm): v=[bm.verts.new((p.x,p.y,-.3)) for p in V]; [bm.faces.new((v[2*i],v[2*i+2],v[2*i+3],v[2*i+1])) for i in range(N_-1)]
    obj(meshf(netz),mat(hell,.16,coat=.7)); L.steht+=[(q_.x,q_.y,b*1.7) for q_ in Q]
from viertel import *
if __name__=='__main__':
    lib.koll('t'); w=abend(1.9,8500,.62); [prototyp(i) for i in range(len(TYP))]
    if name=='jena':
        BO=T.Land.boden; T.Land.boden=lambda L:(vorn(L),BO(L)); T.hinten(None)
    else:
        if SCHNEE: import schnee5; schnee5.an()
        if name=='huegel': # Weinberge und Wald, zwei Häuser ganz oben
            L=T.Land([(-95,9),(-60,15),(-34,12),(-12,16.5),(10,11),(30,13),(52,18),(95,9)],-100,100,seed=11)
            for a in((-9.5,58,.8,(3,8,0),.05,21),(19,60,.82,(1,7,2),-.05,22),(-20.5,50,.78,(4,5),.08,23),(4.2,63,.8,(6,0),0,24),(10.6,52,.78,(9,1,4),-.04,25)): L.zeile(*a)
            for i in range(6): # Rebzeilen
                y=36+i*3.6; T.hecke(bei(3.5,y),bei(11.5-i*.4,y),y,.6,60+i) if 0 else [baum_ton(0,0,.01) for _ in ()]
            L.baeume(-31,31,40,74,95,51,(.7,1.15),.35); L.baeume(-31,31,16,36,34,52,(.6,1.0),.6)
        if name=='saale':
            L=T.Land([(-95,8),(-55,12),(-28,9),(0,7.5),(24,11),(50,15),(95,8)],-100,100,seed=17); fluss(L,[(-7,42),(-2,33),(5,27),(9.5,20),(9,12),(6.8,4),(8.5,-6),(17,-14),(34,-18)],3.0)
            with grp(bei(9.3,17),16,0,0): bruecke(-7.5,7.5,0,2.7)
            for a in((-20.5,37,.76,(9,1,3),.1,3),(-12.8,40,.74,(0,4),.05,5),(-3.4,46,.74,(8,2,7),0,6),(15.4,38,.76,(5,10),-.05,7),(22,41,.78,(3,6,1),-.1,8),(8.6,52,.76,(4,0,5),0,9),(-17,56,.76,(6,8),.05,10)): L.zeile(*a)
            L.baeume(-31,31,44,74,62,53,(.7,1.1),.45); L.baeume(-31,31,28,34,20,54,(.6,.9),.6)
        if name=='daecher': # dicht gestaffelte Altstadt
            L=T.Land([(-95,7),(-50,10),(-20,8),(10,10),(45,12),(95,7)],-100,100,seed=23); R=random.Random(9); k=0
            for y,n,o in((17,9,0),(24,9,.5),(32,10,0),(41,10,.5)):
                for i in range(n):
                    X=-27+(i+.5+o*.6)*54/n+R.uniform(-.4,.4); k+=1; R.random(); L.zeile(X,y,.76+R.random()*.06,(k*4%11,(k*4+5)%11) if (k+n)%3==0 else (k*4%11,),R.uniform(-.07,.07),k)
            L.baeume(-31,31,48,74,60,55,(.7,1.1),.45)
        if name=='wiese':
            L=T.Land([(-95,5),(-40,7.5),(0,5.5),(35,8),(95,5)],-100,100,seed=31); L.weg([(-24,24),(-8,27),(3,22),(12,29),(26,26)],1.0); L.baeume(-31,31,34,74,60,57,(.7,1.1),.5); L.baeume(-31,31,16,32,30,58,(.55,.9),.6)
            for a in((-14,34,.76,(5,1,3),.06,31),(9.5,37,.78,(0,8,6),-.05,33),(-22.5,42,.76,(7,4),.08,34),(20,43,.78,(2,9),-.08,35),(-3.5,48,.78,(10,3),0,36)): L.zeile(*a)
        vorn(L,{'huegel':3,'saale':5,'daecher':7,'wiese':9}[name],lue=LUE if name!='saale' else ((-24,-16.5),(4.4,5.6),(17.5,23.5)),weg=name!='saale'); L.boden()
    if AUS:
        for l_ in D.lights: l_.energy*=(.0 if l_.type!='SUN' else .55)
        for m_ in D.materials:
            n_=m_.node_tree and m_.node_tree.nodes.get('Principled BSDF')
            if n_: n_.inputs['Emission Strength'].default_value*=.02
    __import__('json').dump(WEGE_,open(f'out/th/weg-{name}.json','w')); T.dunst(a1=.54); sonne((-1.15,0,2.6),1.1,'#a9c4ff',.12); rend.FIT='HORIZONTAL'
    B=64.; HH=40.; oben=14.6-1.12; un=oben-HH; W_=3200; D_=46; Z=8.2; v=-3.7
    BAUM=os.environ.get('BAUM')=='1' # nur die vorderen Bäume, damit Spaziergänger dahinter verschwinden
    kamera((0,-D_,Z),(0,0,Z),36*(D_+v)/B,(0,(un+HH/2-Z)/B))
    if BAUM:
        from bpy_extras.object_utils import world_to_camera_view as wc
        dr={n for b_ in BAEUME for n in b_[2]}; bpy.context.view_layer.update(); J=[]
        for i,y,N in BAEUME:
            P=[o_.matrix_world@Vector(c) for n in N for o_ in[D.objects[n]] if o_.type in('MESH','CURVE') for c in o_.bound_box]
            bpy.context.scene.render.resolution_x,bpy.context.scene.render.resolution_y=3200,2000; Q=[wc(bpy.context.scene,bpy.context.scene.camera,p) for p in P]; J.append([i,8.2-8.2*42.3/(y+46),(min(p.x for p in Q)-.5)*B,(max(p.x for p in Q)-.5)*B,oben-(1-min(p.y for p in Q))*HH,oben-(1-max(p.y for p in Q))*HH])
        __import__('json').dump(J,open(f'out/th/baum-{name}.json','w'))
        for o_ in D.objects:
            if o_.type in('MESH','CURVE','SURFACE','META') and o_.name not in dr: o_.is_holdout=True
    einst(int(W_*f),int(W_*f*HH/B),S,True,w,.36 if SCHNEE else .62); render(f"out/th/tal-{name}{'' if SCHNEE else '_s'}{'_aus' if AUS else ''}{'_baum' if BAUM else ''}.png")
