"""Innenräume der drei Tonhäuser und der Leitstand der Mittelstandsseite.
blender -b -P innen.py -- [klein] <laden|buero|betrieb|leitstand>     SCHNEE=0/1 Jahreszeit, FILM=1 alle Bilder oder FILM=0,20,71 einzelne, KARTE=2 zweite Grafikkarte"""
import sys,os; sys.path.insert(0,os.getcwd())
from runde9 import *
import lib
SCHNEE=os.environ.get('SCHNEE','1')=='1'; N=72
def pop(a,b): f=ph(a,b); return f+.28*math.sin(pi*f)
def bogen(a,b,u,h=.5): return tuple(p+(q-p)*u for p,q in zip(a,b))[:2]+(a[2]+(b[2]-a[2])*u+h*math.sin(pi*u),)
def aussicht(x,z,w,h,seed=1): # Fenster ins Tal: verschneit oder grün, passend zur Straße draußen
    T=RT; box(x,T-.02,z,w,.03,h,mat('#6f86b4' if SCHNEE else '#7fa0b8',.5,.65),0)
    poly([(x-w/2,z),(x+w/2,z),(x+w/2,z+h*.44),(x+w*.18,z+h*.58),(x-w*.12,z+h*.42),(x-w*.34,z+h*.54),(x-w/2,z+h*.38)],T-.04,.01,mat('#9fb0cf' if SCHNEE else '#3f6f58',.8,.12))
    poly([(x-w/2,z),(x+w/2,z),(x+w/2,z+h*.2),(x,z+h*.3),(x-w/2,z+h*.16)],T-.055,.01,mat('#e8edf6' if SCHNEE else '#5c8f5a',.8,.18))
    for i,(k,s) in enumerate(((-.32,.3),(-.1,.24),(.3,.34))):
        for j in range(3): r=s*w*.26*(1-.24*j); poly([(x+k*w-r,z+h*(.16+.1*j)),(x+k*w+r,z+h*(.16+.1*j)),(x+k*w,z+h*(.16+.1*j)+r*1.25)],T-.065-.004*j,.008,mat('#2f5c4c',.8)); SCHNEE and poly([(x+k*w-r*.5,z+h*(.16+.1*j)+r*.62),(x+k*w+r*.5,z+h*(.16+.1*j)+r*.62),(x+k*w,z+h*(.16+.1*j)+r*1.25)],T-.074-.004*j,.006,mat('#f3f6fb',.8,.1))
    def b1():
        R=random.Random(seed)
        for i in range(15 if SCHNEE else 6):
            a,b,v=R.random(),R.random(),R.choice((1,2)); q=(b-lib.T_*v)%1 if SCHNEE else b*.45+.1+.04*math.sin(2*pi*(lib.T_*v+a)); xx=x-w*.46+w*.92*a+.03*math.sin(2*pi*(lib.T_+b)); g=1 if SCHNEE else max(.02,math.sin(2*pi*(lib.T_*v+b)))
            ball(xx,T-.10,z+h*(.03+.94*q),.017*g,mat('#ffffff' if SCHNEE else '#ffe79a',.4,1.4 if SCHNEE else 9),seg=8)
    beweg(b1)
    f=mat(WH,.5); [box(x+k*w/2,T-.13,z-.05,.075,.09,h+.1,f) for k in(-1,0,1)]; [box(x,T-.13,q,w+.075,.09,.075,f) for q in(z-.05,z+h)]; box(x,T-.22,z-.1,w+.25,.3,.06,f,.01)
    if not SCHNEE: [cyl(x+k*w,T-.26,z-.04,.065,.12,mat(BR,.6),.08) for k in(-.25,.22)]; [ball(x+k*w+d,T-.26,z+.14+abs(d)*.4,.055,mat(c,.7),seg=12) for k,c in((-.25,'#e8788a'),(.22,'#f0c04a')) for d in(-.06,0,.06)]
    else: # Kerze
        cyl(x-.25*w,T-.26,z-.04,.045,.15,mat('#f3e6c8',.5)); ball(x-.25*w,T-.26,z+.145,.022,mat('#ffc873',.4,14),(1,1,1.8),10)
def kaktus(x,y,z,s=1,art=0,topf=BR):
    g=mat('#3f7f56',.8,bump=.4,scale=40); cyl(x,y,z,.075*s,.12*s,mat(topf,.7),.095*s)
    if art==0: ball(x,y,z+.21*s,.105*s,g,(1,1,1.05),16)
    elif art==1: cyl(x,y,z+.1*s,.055*s,.24*s,g,bev=.05*s); tube([(x+.04*s,y,z+.2*s),(x+.12*s,y,z+.21*s),(x+.12*s,y,z+.31*s)],.026*s,g)
    else: [ball(x+d*s,y,z+(.17+.08*abs(d)*8*.4)*s,.06*s,g,(1,1,1.3),12) for d in(-.055,.055,0)]
    ball(x,y,z+(.315 if art==0 else .37 if art==1 else .27)*s,.026*s,mat('#e8788a',.6),seg=8)
def seite(Y,cx,z0,B,H,teile): # Website auf der Tafel. teile: (Name, von, bis, Ankunftsort des Fluges)
    out={}
    def weg(n,ziel,a,b,quelle,dreh=1.4):
        u=ph(a,b); return bogen(quelle,ziel,u,.55),dreh*(1-u),u
    return weg
def z_laden():
    raumhuelle('l','#c0603f','#8f5a30'); T=RT; Y=T-.14
    # Wandtafel mit Browserrahmen
    box(.02,T-.08,.92,2.35,.07,1.82,mat('#24314a',.4,coat=.4),.07); box(.02,T-.125,.98,2.21,.012,1.56,mat('#fbf4e4',.6,.42),.02)
    [ball(-.98+i*.11,T-.125,2.645,.031,mat(c,.4,.5),(1,.4,1),12) for i,c in enumerate((BR,AM,TE))]; box(.35,T-.12,2.6,1.35,.012,.09,mat('#3b4a68',.6),.04)
    Q=(-1.02,1.42,.98) # Kiste auf dem Tresen
    def teil(ziel,a,b,bau,dreh=1.5):
        u=ph(a,b)
        if u<=0: return
        p=bogen(Q,ziel,u,.5); k=.35+.65*u+.12*math.sin(pi*max(0,min(1,(lib.T_-b)/.05)))
        with grp(*p,0,k) as g: g.rotation_euler=(0,dreh*(1-u),0); bau()
    def b1():
        teil((.02,Y,2.37),.04,.14,lambda:(box(0,0,0,2.06,.03,.15,mat(TE,.55,.2),.03),[box(.45+i*.24,-.02,.05,.17,.012,.045,mat(WH,.6),.02) for i in range(3)],ball(-.92,-.02,.075,.045,mat(AL,.5,.4),(1,.4,1),12)))
        teil((-.5,Y,1.52),.14,.26,lambda:(box(0,0,0,1.0,.03,.76,mat('#a9d3c8',.7),.04),poly([(-.46,.03),(.46,.03),(.46,.2),(.12,.42),(-.1,.24),(-.28,.36),(-.46,.18)],-.02,.02,mat('#3f7f56',.7)),ball(.28,-.02,.58,.085,mat(AL,.5,.8),(1,.3,1),16)),-1.6)
        for i,(l,c) in enumerate(((.86,N3),(.7,N3),(.8,'#a79c85'),(.52,'#a79c85'))): teil((.12+l/2,Y,2.12-i*.135),.26+i*.05,.34+i*.05,lambda l=l,c=c:box(0,0,0,l,.024,.07 if c==N3 else .045,mat(c,.7),.02),.8)
        g=.5+.5*math.sin(pi*ph(.78,.9)); teil((.4,Y,1.5),.46,.56,lambda:(box(0,-.01,0,.6,.045,.17,mat(AM,.45,.35+1.1*g*ph(.74,.8)),.07),box(0,-.045,.06,.34,.01,.045,mat('#3a2208',.6),.02)),1.2)
        for i,c in enumerate((BR,TL,AM)): teil((-.71+i*.73,Y,1.06),.54+i*.05,.64+i*.05,lambda c=c,i=i:(box(0,0,0,.6,.03,.36,mat('#efe5d2',.7),.03),box(0,-.02,.14,.5,.015,.18,mat(c,.65),.02),box(-.06,-.02,.06,.34,.012,.04,mat('#a79c85',.7),.015)),(-1,1,1.4)[i])
        # Zeigerpfeil: Kundschaft tippt an
        u=ph(.72,.8); u and poly([(0,0),(.0,-.19),(.045,-.15),(.08,-.21),(.115,-.19),(.08,-.135),(.14,-.13)],0,.02,mat(N1,.5),loc=(.55+.5*(1-u),Y-.09,1.52-.35*(1-u)-.03*math.sin(pi*ph(.8,.86))))
        # Gestalterin setzt die Teile, Kundschaft kommt dazu
        w=sum(math.sin(pi*max(0,min(1,(lib.T_-a)/.1))) for a in(.03,.15,.28,.45,.56)); figur(-1.62,T-1.25,.05,.5,pose='zeig',s=1.1,hand=(.02-.1*w,-.16+.14*w),schuerze=TD,**PD)
        k=ph(.6,.84); gg=None if k in(0,1) else k*1.5; x=2.75-1.0*k
        if k>0: figur(x,1.55,.05,-pi/2+.2+.95*ph(.82,.9) if k<1 else -.42,s=1.08,gang=gg,pose='steh' if k<1 else 'wink',th=.25+.32*math.sin((lib.T_-.84)*60)*(1-ph(.94,1)),muetze=TE if SCHNEE else None,**PE)
    beweg(b1)
    # Tresen mit Kiste und Kakteen
    box(-1.05,1.42,.05,1.7,.62,.78,mat('#d9a565',.55,bump=.1),.03); box(-1.05,1.42,.83,1.82,.72,.06,mat(HO,.5),.02); [box(-1.55+i*.5,1.1,.14,.42,.02,.58,mat('#c98f4f',.6),.02) for i in range(3)]
    with grp(-1.0,1.42,.89,.06): h=mat('#a86a38',.7); box(0,0,0,.62,.36,.03,h,.01); [box(0,k*.17,0,.62,.03,.2,h,.01) for k in(-1,1)]; [box(k*.3,0,0,.03,.36,.2,h,.01) for k in(-1,1)]
    def b2(): # Der Vorrat in der Kiste wird kleiner
        for i,(x,c,a) in enumerate(((-.2,TE,.04),(-.05,'#a9d3c8',.14),(.1,N3,.3),(.2,AM,.46),(.0,BR,.54))):
            if lib.T_<a: box(-1.0+x,1.42+.03*(i%2),.93,.13,.2,.24,mat(c,.6),.02,.1*i,ry=.12*(i-2))
    beweg(b2); kaktus(-1.72,1.35,.89,1.15,1,TE)
    # Regal rechts mit Pflanzen, Fenster links
    h=mat(HD,.6)
    for i in range(3): box(1.86,T-.2,1.2+i*.5,.82,.3,.045,h,.01); [kaktus(1.6+j*.26,T-.22,1.245+i*.5,1.05,(i+j)%3,(BR,TE,AM)[(i*2+j)%3]) for j in range(3)]
    aussicht(-1.78,1.25,.82,1.25,3); pflanze(2.02,T-.6,.05,1.35); haengelampe(-1.3,1.55,RH-.05,.2,AM); haengelampe(1.42,1.55,RH-.05,.2,AM); box(.6,1.05,.055,2.0,1.2,.015,mat('#d9a04a',.95,bump=.4,scale=50),.005)
def blase(x,z,w,h,c,seite_,Y,zeilen,cz,k=1,rx=0):
    with grp(x,Y,z,0,k): box(0,0,-h/2,w,.05,h,mat(c,.5,.4),.085); poly([(seite_*(w/2-.17),-h/2+.02),(seite_*(w/2-.02),-h/2+.02),(seite_*(w/2+.02),-h/2-.075)],-.02,.04,mat(c,.5,.4)); [box((-w/2+.11)+l/2,-.032,h/2-.12-i*.105,l,.012,.042,mat(cz,.7),.018) for i,l in enumerate(zeilen)]
def z_buero():
    raumhuelle('n','#3f6cb8','#7f4a2a'); T=RT; Y=T-.17
    box(.42,T-.08,.98,2.7,.09,1.75,mat('#0d1626',.35,coat=.5),.08); box(.42,T-.135,1.05,2.54,.012,1.6,mat('#dfe9ea',.5,.42),.03); box(.42,T-.145,2.47,2.54,.012,.18,mat(TE,.5,.4),.02); ball(-.68,T-.15,2.56,.05,mat(AL,.4,2),(1,.4,1),12); box(-.3,T-.152,2.535,.5,.01,.05,mat(WH,.6,.3),.02)
    F_=((.04,2.24,.95,(.68,.42)),(.04,1.82,.95,(.72,.5)),(.04,1.40,.95,(.6,.66))); A_=((1.06,2.07,.98,(.7,.6)),(1.06,1.65,.98,(.72,.5)),(1.06,1.25,.98,(.66,.54)))
    H_=(-1.86,1.35,1.4)
    def b1():
        for i in range(3):
            a=.04+i*.29; u=ph(a,a+.1); x,z,w,l=F_[i]
            if u>0:
                p=bogen((-1.75,T-.5,1.75),(x-.1,Y,z),u,.25); blase(p[0],p[2],w,.33,'#f4c987',-1,p[1],l,N3,.25+.75*u+.1*math.sin(pi*ph(a+.09,a+.14)))
            if a+.12<lib.T_<a+.2: [ball(.72+k*.12,Y,A_[i][1]+.035*math.sin(lib.T_*70-k*1.1),.035,mat(TE,.5,.7),seg=10) for k in range(3)]
            v=ph(a+.2,a+.26); x,z,w,l=A_[i]
            if v>0: blase(x,z,w,.33 if len(l)>1 else .24,'#2f8a80' if i<2 else '#2f8a80',1,Y,l if len(l)>1 else (.7,),WH,v+.16*math.sin(pi*v)); w_=ph(a+.25,a+.29); w_>.05 and haken(x+w/2-.06,Y-.05,z-.1,.055*w_,AL)
        # Sessel: Feierabend, die Seite im Buch wird umgeblättert, der Kopf nickt
        s_=math.sin(2*pi*lib.T_*2); figur(-1.38,1.28,.10,.55,pose='sitz',s=1.08,kopf=(-.05,.18+.05*s_,0),**PA)
        with grp(-1.17,.80,.83,.55) as g: g.rotation_euler=(-.7,0,.55); [box(k*.13,0,0,.25,.02,.32,mat(BR,.7),.01) for k in(-1,1)]; [box(k*.125,-.015,.015,.23,.012,.29,mat(WH,.8),.005) for k in(-1,1)]; b=ph(.42,.56); 0<b<1 and box(.125-.25*b,-.03-.09*math.sin(pi*b),.015,.22*abs(math.cos(pi*b))+.02,.008,.29,mat(CR,.8),0)
        katze(.75,1.05,.07,-.25,'#e8952b',1.35,sitz=False,schw=.8*math.sin(2*pi*lib.T_*1.0)*math.sin(pi*lib.T_)); 
        # Uhr
        with grp(-1.35,T-.05,2.52): cyl(0,0,0,.2,.05,mat(WH,.5),rx=pi/2); w=-(.5+1.4*lib.T_)*2*pi; tube([(0,-.07,0),(.135*math.sin(-w),-.07,.135*math.cos(w))],.011,mat(N1)); q=-(10.2+1.4*lib.T_)/12*2*pi; tube([(0,-.07,0),(.09*math.sin(-q),-.07,.09*math.cos(q))],.016,mat(N1))
    beweg(b1)
    with grp(-1.42,1.4,.05,.55): c=mat('#c8683f',.9,bump=.3,scale=30); box(0,.05,.12,.98,.8,.34,c,.12); box(0,.42,.3,.98,.24,.86,c,.12); [box(k*.47,.02,.2,.2,.78,.48,c,.09) for k in(-1,1)]; [cyl(k*.36,-.24,0,.035,.13,mat(HD,.6)) for k in(-1,1)]
    aussicht(-1.72,1.18,.9,1.02,5)
    box(.75,1.1,.055,1.7,1.1,.02,mat('#c4552f',.95,bump=.5,scale=50),.01)
    # Stehlampe, Beistelltisch mit Tasse
    cyl(-2.06,1.55,.05,.15,.03,mat(N1,.4)); tube([(-2.06,1.55,.06),(-2.06,1.55,1.5)],.016,mat(AM,.3,metal=.8)); kappe(-2.06,1.55,1.45,.22,mat('#f3dfb4',.6,1.6),0,(1,1,.9)); licht(-2.0,1.4,1.42,16,'#ffcf8a',r=.12)
    cyl(1.8,1.55,.05,.05,.55,mat(HD,.6)); cyl(1.8,1.55,.6,.34,.05,mat(HO,.5),bev=.015); cyl(1.72,1.5,.65,.065,.12,mat(WH,.4)); box(1.95,1.6,.65,.2,.28,.03,mat(TE,.6),.01,.3); pflanze(2.02,T-.45,.05,1.55,'#3c8a5c',WH)
def z_betrieb():
    raumhuelle('t','#2f7a68','#6b4a38'); T=RT; m=mat(N1,.5); YB=T-1.25
    box(-.15,YB,.70,3.5,.6,.12,m,.05); [box(x,YB,.05,.1,.48,.67,mat('#4d5a70',.4,metal=.6)) for x in(-1.7,1.4)]; [cyl(-1.75+i*.29,YB-.315,.72,.045,.03,mat('#9aa6b8',.3,metal=.8),rx=pi/2,seg=14) for i in range(12)]
    FC=(AM,'#86bdb3','#e2735a')
    with grp(-.35,YB,.82):
        t=mat('#e2a24a',.35,coat=.8); box(0,0,0,1.15,.9,.98,t,.1); box(0,0,.95,1.22,.97,.15,mat('#b87428',.35,coat=.8),.06); box(-.12,-.46,.38,.66,.05,.42,mat('#0b141d',.2,coat=1),.03); [box(s*.59,0,-.02,.06,.66,.4,m,.02) for s in(-1,1)]
        tube([(.3,.1,1.05),(.3,.1,1.3),(.5,.1,1.42),(.5,.1,1.9)],.085,mat('#b87333',.3,metal=.9))
    # Regal mit drei Ablagen
    h_=mat(HD,.6); RX=1.62; [box(RX+k*.46,T-.26,1.02,.05,.42,1.5,h_,.01) for k in(-1,1)]; [box(RX,T-.26,1.02+i*.48,.95,.42,.045,h_,.01) for i in range(4)]
    for i,c in enumerate(FC): box(RX,T-.47,1.02+i*.48,.88,.03,.12,mat(c,.7),.01)
    n=6; A0=.03; TA=.115
    def b1():
        T_=lib.T_; akt=-1
        for i in range(n):
            a=A0+i*TA; k=(0,1,2,1,0,2)[i]; u=(T_-a)/.36
            if u<=0: # wartet im Eingang
                box(-2.02,YB+.05,.62+.035*(n-i),.42,.32,.024,mat((WH,CR)[i%2],.8),.004,rot=.12*((i%3)-1)); continue
            if u<.18: q=ph(0,1,u/.18); p=bogen((-2.02,YB+.05,.62+.035*(n-i)),(-1.45,YB,.835),q,.38); g,c=(0,WH)
            elif u<.62: q=(u-.18)/.44; p=(-1.45+2.05*q,YB,.835); g,c=(0,WH if q<.55 else FC[k]); akt=k if .15<q<.9 else akt
            else: q=ph(0,1,min(1,(u-.62)/.38)); j=(0,0,0,1,1,1)[i]; p=bogen((.60,YB,.835),(RX-.2+.38*j,T-.30,1.07+k*.48),q,.42); g,c=(q,FC[k])
            if -.95<p[0]<.25 and u<.62: continue
            with grp(*p) as gr: gr.rotation_euler=(1.42*g,0,.0); box(0,0,0,.36,.27,.026,mat(c,.7),.006); [box(-.03*l,.05-l*.07,.027,.24-.06*l,.022,.006,mat('#8b8069' if c==WH else WH,.8),0) for l in range(3)]
        # Anzeige und Lämpchen der Maschine
        pts=[(-.38+j*.075,-.495,.59+(.13*math.sin(j*1.9+T_*40)*(1 if akt>=0 else .12)*math.sin(pi*j/7))) for j in range(8)]
        with grp(-.35,YB,.82): tube(pts,.013,mat('#ffd27a',.3,7),res=2); [ball(.36,-.46,.72-j*.17,.055,mat(FC[j],.3,6 if j==akt else .3),seg=14) for j in range(3)]
        # Roboter winkt mit, Person hakt ab und trinkt Kaffee
        w=math.sin(T_*4*2*pi); roboter(1.16,1.0,.05,-.2,1.12,WH,'#9fe3d2',((.32,-.18,.34+.2*max(0,w)),(-.32,-.18,.34+.2*max(0,-w))),.05*w)
        s_=ph(.78,.86)*(1-ph(.93,1)); figur(-1.3,2.72,.05,.12,pose='arbeit',s=1.12,kopf=(.35*math.sin(pi*ph(.2,.7)),.1*s_,0),**PF)
        with grp(-1.27,2.2,1.24,.08) as g: g.rotation_euler=(-.35,0,.08); box(0,0,0,.36,.03,.46,mat(N1,.4),.03); box(0,-.02,.03,.31,.01,.40,mat('#fbf4e4',.6,.35),.01); [(box(.03,-.03,.35-j*.12,.18,.008,.03,mat('#a79c85',.7),.01), ph(.3+j*.18,.38+j*.18)>.05 and haken(-.1,-.035,.365-j*.12,.035*ph(.3+j*.18,.38+j*.18),TE)) for j in range(3)]
    beweg(b1)
    box(-2.02,YB+.05,.05,.55,.46,.55,mat('#a86a38',.7),.02); aussicht(-1.62,1.45,1.0,1.02,7); tafel(.52,T-.08,1.98,.72,.62)
    def b2(): [box(.31+j*.21,T-.14,2.08,.13,.02,.05+(.1+.13*j)*ph(.35+j*.2,.55+j*.2),mat(FC[j],.6,.2),.01) for j in range(3)]
    beweg(b2)
    pflanze(2.05,1.35,.05,1.35); haengelampe(-1.0,1.35,RH-.05,.25,WH); haengelampe(1.0,1.35,RH-.05,.25,WH)
def z_leitstand():
    raumhuelle('s','#3c5fa0','#5a3d30'); T=RT; Y=T-.15
    box(0,T-.08,1.0,4.1,.08,1.72,mat('#0d1626',.35,coat=.5),.07); box(0,T-.13,1.06,3.95,.012,1.58,mat('#172a48',.5,.5),.03)
    K_=((-1.12,2.42,'#ffd27a'),(-1.12,1.8,'#f0b9a4'),(-.3,2.11,AM),(.5,2.42,TL),(.5,1.8,TL),(1.26,2.11,'#fbf4e4')); L_=((0,2),(1,2),(2,3),(2,4),(3,5),(4,5))
    def b1():
        for i,(a,b) in enumerate(L_):
            g=ph(.08+i*.07,.18+i*.07); p,q=K_[a],K_[b]
            if g>.03:
                tube([(p[0],Y,p[1]),(p[0]+(q[0]-p[0])*g,Y,p[1]+(q[1]-p[1])*g)],.017,mat('#7d93bd',.5,.8))
                for k in range(2):
                    u=(lib.T_*3+k*.5+i*.13)%1
                    if u<g and lib.T_>.2: ball(p[0]+(q[0]-p[0])*u,Y-.03,p[1]+(q[1]-p[1])*u,.036,mat('#ffe3a0',.4,6),seg=10)
        for i,(x,z,c) in enumerate(K_):
            f=pop(.03+i*.07,.12+i*.07); k=(.62 if i in(0,1) else .72 if i==2 else .66)
            if f>.05:
                with grp(x,Y-.05,z,0,f): 
                    box(0,0,-.2,k*.9,.06,.4,mat(c,.5,.45),.07)
                    if i==0: tube([(-.17,-.05,.1),(0,-.05,-.03),(.17,-.05,.1)],.016,mat(N1)); box(0,-.035,-.12,.38,.01,.24,mat('#fff4d8',.6),.02)
                    elif i==1: [box(0,-.04,.07-j*.09,.34-.07*j,.012,.035,mat(N1,.6),.01) for j in range(3)]
                    elif i==2: ball(0,-.03,0,.11,mat(WH,.4,.8),(1,.3,1),20); ball(0,-.06,0,.05,mat(TE,.4,1),(1,.3,1),16)
                    elif i==3: [box(-.13+j*.13,-.04,-.1,.08,.012,.08+.06*j,mat(N1,.6),.01) for j in range(3)]
                    elif i==4: box(0,-.04,-.1,.3,.012,.2,mat(N1,.6),.02); box(0,-.055,.02,.3,.01,.045,mat(WH,.6),0)
                    else: ph(.62,.74)>.05 and haken(0,-.06,0,.12*ph(.62,.74),TE)
        w=.08*math.sin(pi*ph(.1,.4))+.08*math.sin(pi*ph(.5,.8)); figur(-1.95,T-1.2,.05,.42,pose='zeig',s=1.1,hand=(-w,.02+w),**PC); figur(-.55,1.02,.05,pi-.22,pose='sitz',s=1.0,meld=.7*ph(.55,.68)*(1-ph(.84,.95)),**PD); figur(.62,1.02,.05,pi+.2,pose='sitz',s=1.0,kopf=(.25*math.sin(2*pi*lib.T_),0,0),**PB); figur(1.78,T-1.2,.05,-.4,pose='halt',s=1.12,**PA)
    beweg(b1)
    stuhl(-.55,1.0,.05,pi-.22,TE); stuhl(.62,1.0,.05,pi+.2,AM); roboter(1.75,.8,.05,-.6,.95,WH,'#ffd27a'); pflanze(-1.2,T-.35,.05,.9); haengelampe(-1.75,1.5,RH-.05,.2,AM); haengelampe(1.75,1.5,RH-.05,.2,AM); box(0,1.0,.055,2.6,1.3,.015,mat('#c4552f',.95,bump=.4,scale=50),.005)
if __name__=='__main__':
    koll('m'); q=sys.argv[-1]; klein='klein' in sys.argv; FILM=os.environ.get('FILM')
    w=abend(.4,2500,.34); boden(); W_=putz('#efe4cc'); box(0,RT/2,.23,RW+.5,RT+.4,.22,W_,.02); box(0,RT/2,.45+RH-.02,RW+.5,RT+.4,.22,W_,.02); [box(s*(RW/2+.14),RT/2,.23,.22,RT+.4,RH+.4,W_,.02) for s in(-1,1)]
    lib.ZIEL=lib.RAUM=q
    with grp(0,0,.45): globals()['z_'+q](); licht(0,1.25,RH-.25,{'laden':135,'buero':128,'betrieb':140,'leitstand':120}[q],'#ffd8a2',typ='AREA',size=3.4,sy=1.8)
    cz=.45+1.5-.06; d=8.2; kamera((0,-d,cz+.2),(0,0,cz+.2),36*d/4.72,(0,-.2/4.72),dof=d+1.9,blende=1.1)
    J='' if SCHNEE else '-s'
    if FILM:
        einst(1006,646,16 if klein else 64,True,w,.42)
        L=range(N) if FILM=='1' else [int(x) for x in FILM.split(',')]
        for i in L:
            p=f'out/film/i-{q}{J}_{i:02d}.png'
            if klein or not os.path.exists(p): lib.stelle(i/(N-1)); render(p if not klein else f'out/film/probe-{q}_{i:02d}.png')
    else: lib.stelle(1.); einst(1680,1080,150,True,w,.42); render(f'out/i-{q}{J}.png')
