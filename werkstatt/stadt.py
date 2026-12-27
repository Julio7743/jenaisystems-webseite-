import sys,os
from lib import *
import lib
putz=lambda c: mat(c,.9,bump=.35,scale=14)
AUSLAGE=None
def laden(x=0,y=0,s=1,stock=0):
    "Laden, 6 breit, Front bei y; stock = zusätzliche Etagen"
    with grp(x,y,0,0,s):
        W=putz('#efe2c6'); d=4.6; h=2.85*stock
        wand(-3,3,.35,3.1,0,.28,[(-1.0,.95,3.0,1.75),(1.85,.35,1.3,2.45)],W)
        wand(-3,3,3.1,6.2,0,.28,[(k,3.85,1.05,1.55) for k in(-1.9,0,1.9)],W)
        for e in range(1,stock+1): # weitere Etagen
            z=2.85*e; wand(-3,3,3.35+z,6.2+z,0,.28,[(k,3.85+z,1.05,1.55) for k in(-1.9,0,1.9)],W); box(0,-.05,3.23+z,6.2,.18,.18,mat(MI,.7),.03); box(0,2.3,3.2+z,5.6,4.4,.12,mat(HO,.7),0)
            for i,k in enumerate((-1.9,0,1.9)): fenster(k,.08,3.95+z,.92,1.36,an=1.0 if i!=2 else 1.5,blumen=True,vorhang=i!=2)
        for k in(-1,1): box(k*2.88,2.4,.35,.24,4.4,5.85+h,W,0)
        box(0,4.7,.35,6,.2,5.85+h,W,0); box(0,2.3,0,6.1,4.7,.36,mat('#8d8574',.9,bump=.4),.02); box(0,2.3,3.05,5.6,4.4,.12,mat(HO,.7),0)
        poly([(-3,6.2+h),(3,6.2+h),(0,8.9+h)],0,.25,W); ziegel(0,2.35,6.15+h,6.3,4.8,2.85,mat('#2b7f78',.55,var=.22,coat=.3))
        for k in(-1,1): tube([(k*3.3,-.2,5.98+h),(k*.02,-.2,8.93+h)],.055,mat(TD,.5))
        schornstein(1.9,2.6,7.0+h,1.75)
        box(0,-.04,3.16,6.16,.16,.16,mat(MI,.7),.03); box(0,-.05,6.08+h,6.2,.18,.18,mat(MI,.7),.03)
        for i,k in enumerate((-1.9,0,1.9)): fenster(k,.08,3.95,.92,1.36,an=1.0 if i!=1 else 1.5,blumen=True,vorhang=i!=1)
        # Giebelfenster rund
        cyl(0,-.03,7.05+h,.5,.1,mat(WH,.5),rx=pi/2,bev=.02); cyl(0,-.09,7.05+h,.41,.06,mat('#ffb04f',.4,1.5),rx=pi/2); box(0,-.13,6.66+h,.05,.05,.86,mat(WH,.5)); box(0,-.13,7.07+h,.84,.05,.05,mat(WH,.5))
        # Schaufenster
        f=mat(TD,.4,coat=.6)
        for k in(-2.5,.5): box(k,-.03,.9,.12,.2,1.85,f)
        for z in(.88,2.66): box(-1,-.03,z,3.12,.2,.12,f)
        box(-1,-.03,.95,.07,.1,1.75,f); box(-1,-.12,.8,3.3,.4,.1,mat(MI,.7),.02)
        if AUSLAGE: AUSLAGE() # andere Branche: Schaufenster aus runde5.py, ohne Brezel
        else:
            box(-1,2.6,.36,3.6,.1,2.6,mat('#d99a4e',.9),0); box(-1,1.4,.36,3.6,2.4,.05,mat(HO,.6),0)
            for z in(1.25,1.75,2.25):
                box(-1,2.35,z,3.3,.4,.06,mat(HD,.6)); R=random.Random(int(z*7))
                for i in range(9): ball(-2.45+i*.36,2.25,z+.13,.13,mat(R.choice(['#c9772c','#e0a04c','#a8571f']),.7),(1.15,.9,.75),12)
            box(-1,.75,.4,2.9,.55,.68,mat(HO,.6),.02); box(-1,.6,1.08,3.0,.75,.06,mat(WH,.4),.02)
            for i,(c,s) in enumerate((('#d98d3d',(1.5,.8,.7)),('#e8b765',(1,1,.7)),('#a8571f',(1.6,.7,.7)),('#f3d9b1',(1,1,.55)),('#d98d3d',(1,1,.8)))): ball(-2.1+i*.42,.5,1.24,.14,mat(c,.7),s,14)
            figur(.0,1.35,.36,.12,WH,N2,'#5a3420',0,'wink',frisur='dutt',schuerze=BR)
            licht(-1,1.0,2.75,130,r=.4)
            for k in(-1.9,-.2): cyl(k,.7,2.5,.2,.18,mat(AM,.4,2),.07); tube([(k,.7,2.7),(k,.7,3.05)],.012,mat(N1))
        licht(1.8,1.2,2.6,45,r=.3)
        # Tür
        with grp(1.85,.12): 
            box(0,.0,.35,1.26,.08,2.4,mat(TE,.4,coat=.5),.02); box(0,-.05,1.15,.82,.05,1.35,mat('#ffb04f',.3,1.3),0); box(0,-.09,1.78,.86,.04,.05,f); ball(.5,-.1,1.35,.05,mat(AM,.25,metal=1)); box(0,-.09,.55,.8,.04,.38,mat(TD,.4),.02)
            box(.0,-.13,2.0,.4,.02,.24,mat(BR,.6),.01)
        box(1.85,-.35,0,1.8,.9,.18,mat('#8d8574',.9,bump=.4),.03); box(1.85,-.18,.17,1.6,.5,.18,mat('#a1977f',.9,bump=.4),.03)
        # Markise
        S=11; bw=5.9/S
        for i in range(S):
            c=mat(BR if i%2==0 else WH,.85,bump=.1,scale=60); X=-2.95+(i+.5)*bw
            o=box(X,-.62,2.93,bw,1.42,.035,c,0,rx=.42)
            cyl(X,-1.265,2.55,bw/2,.03,c,rx=pi/2,seg=24)
        tube([(-2.95,-1.27,2.66),(2.95,-1.27,2.66)],.03,mat(WH,.5))
        # Schild mit Brezel
        if not AUSLAGE: tube([(-2.95,0,3.42),(-2.95,-.95,3.42)],.025,mat(N1))
        if not AUSLAGE:
            with grp(-2.95,-.72,2.98): cyl(0,0,-.06,.36,.07,mat(TD,.5),rx=pi/2,bev=.02); tube([(0,-.07,-.17),(.2,-.07,.02),(.12,-.07,.18),(-.02,-.07,.05),(-.17,-.07,-.13)],.035,mat('#d98d3d',.5)); tube([(0,-.08,-.17),(-.2,-.08,.02),(-.12,-.08,.18),(.02,-.08,.05),(.17,-.08,-.13)],.035,mat('#d98d3d',.5))
        pflanze(2.72,-.45,0,1.5); pflanze(-2.7,-.5,0,1.25,'#3c8a5c'); 
        with grp(-.2,-1.55,0,.25): # Aufsteller
            for k in(-1,1): box(0,k*.14,.05,.6,.04,.95,mat(HD,.7),.01,rx=k*.16)
            box(0,-.175,.2,.48,.02,.66,mat('#24312f',.9),0,rx=-.16); tube([(-.14,-.21,.62),(.12,-.21,.62)],.012,mat(WH)); tube([(-.14,-.235,.48),(.06,-.235,.48)],.012,mat(AL)); tube([(-.14,-.255,.36),(.14,-.255,.36)],.012,mat(WH))
# ---------- Firmenhaus ----------
RW,RH,RT=4.7,3.0,3.3
RAEUME={'check':(0,2),'schulung':(1,2),'auto':(0,1),'wissen':(1,1),'chat':(0,0),'eingang':(1,0)}
def papier(x,y,z,rot=0): box(x,y,z,.22,.3,.012,mat(WH,.8),0,rot)
def laptop(x,y,z,rot=0,c='#cfeee6'):
    with grp(x,y,z,rot): box(0,0,0,.46,.32,.02,mat('#6d7787',.4,metal=.6),.008); box(0,.17,.02,.46,.02,.3,mat('#6d7787',.4,metal=.6),.008,rx=-.2); box(0,.155,.04,.42,.005,.25,mat(c,.4,1.6),0,rx=-.2)
def tisch(x,y,z,w,d,h,c=HO,rot=0):
    with grp(x,y,z,rot):
        m=mat(c,.55,bump=.12,scale=5); box(0,0,h-.06,w,d,.06,m,.015)
        for a in(-1,1):
            for b in(-1,1): box(a*(w/2-.07),b*(d/2-.07),0,.06,.06,h-.05,m,.01)
def stuhl(x,y,z,rot=0,c=AM):
    with grp(x,y,z,rot):
        m=mat(c,.5); 
        for a in(-1,1):
            for b in(-1,1): tube([(a*.18,b*.17,0),(a*.16,b*.15,.46)],.02,mat(HD,.6))
        box(0,0,.45,.44,.42,.06,m,.025); box(0,.2,.62,.42,.05,.34,m,.025); 
        for a in(-1,1): tube([(a*.15,.17,.48),(a*.15,.2,.8)],.018,mat(HD,.6))
def haengelampe(x,y,z1,l,c=AM,e=0):
    tube([(x,y,z1),(x,y,z1-l)],.012,mat(N1)); kappe(x,y,z1-l-.16,.22,mat(c,.4,coat=.5),0,(1,1,.85)); ball(x,y,z1-l-.14,.085,mat('#ffc873',.4,5),seg=12)
    if e: licht(x,y,z1-l-.28,e,r=.1)
def tafel(x,y,z,w,h,rahmen=N1): box(x,y,z,w+.12,.06,h+.12,mat(rahmen,.5),.02); box(x,y-.035,z+.06,w,.02,h,mat('#fdf8ec',.6,.25),0)
def haken(x,y,z,s=.1,c=TE,ja=True):
    m=mat(c,.5)
    if ja: tube([(x-s,y,z),(x-s*.3,y,z-s*.7),(x+s,y,z+s*.8)],s*.22,m,res=1)
    else: tube([(x-s*.8,y,z-s*.8),(x+s*.8,y,z+s*.8)],s*.22,m); tube([(x-s*.8,y,z+s*.8),(x+s*.8,y,z-s*.8)],s*.22,m)
def strich(x,y,z,l,c='#a79c85',r=.02): tube([(x,y,z),(x+l,y,z)],r,mat(c,.7))
def bild(x,y,z,w,h,c): box(x,y,z,w,.05,h,mat(HD,.5),.01); box(x,y-.03,z+.05,w-.1,.01,h-.1,mat(c,.7),0)
def raumhuelle(k,wandf,bodenf,sockel=None):
    W,Hh,T=RW,RH,RT; w=putz(wandf)
    box(0,T,0,W,.06,Hh,w,0)
    for s in(-1,1): box(s*(W/2+.0),T/2,0,.05,T,Hh,w,0)
    box(0,T/2,Hh-.03,W,T,.04,mat('#e9dcc0',.9),0)
    q=[]
    for i in range(int(W/.24)+1):
        for j in range(3): q.append(Matrix.Translation((-W/2+.12+i*.24,T*(j+.5)/3+(.3 if i%2 else 0)-.15,.03))@Matrix.Diagonal((.232,T/3*.99,.05,1)))
    viele(q,mat(bodenf,.42,var=.16,coat=.2),.006); box(0,T-.05,.05,W,.04,.16,mat(sockel or WH,.6),.01)
def r_check():
    raumhuelle('check','#2f8078','#a8632f'); T=RT
    tafel(-.85,T-.08,1.0,2.3,1.45); Y=T-.14
    for i,(c,j) in enumerate(((AL,1),('#a9d3c8',1),('#f0b9a4',0))): box(-1.62+i*.76,Y+.02,1.85,.5,.03,.42,mat(c,.7),.02)
    def b1():
        for i,j in enumerate((1,1,0)):
            f=ph(.12+i*.22,.22+i*.22); f+=.35*math.sin(pi*f)
            if f>.05: haken(-1.62+i*.76,Y-.02,2.06,.12*f,TD if j else BD,j)
        for i,h in enumerate((.2,.34,.5)): box(-.32+i*.2,Y+.01,1.2,.14,.03,.03+(h-.03)*ph(.74+i*.05,.9+i*.05),mat((AM,TE,BR)[i],.7),.01)
        w=ph(.0,.12)*.16-ph(.26,.36)*.09-ph(.48,.58)*.07+.05*math.sin(pi*ph(.7,.9))
        figur(.5,T-1.25,.05,.2,'#e8952b',N1,'#6b3a1e',3,'zeigl',1.14,frisur='kurz',hand=(-w,-w*.2))
    beweg(b1)
    for i in(0,1): strich(-1.3+i*.76,Y,2.06,.2,N1,.018)
    for i,l in enumerate((1.0,.75,.9)): strich(-1.8,Y,1.62-i*.17,l)
    tisch(1.35,T-1.45,.05,1.5,.8,.78,HD,.0); laptop(1.6,T-1.45,.83,-.15); papier(1.05,T-1.5,.83,.2); cyl(2.0,T-1.55,.83,.05,.11,mat(WH,.4))
    figur(1.5,T-.75,.05,0,BR,N2,'#1d130e',1,'tippsitz',1.05,frisur='lang'); 
    pflanze(-2.0,T-.5,.05,1.7); haengelampe(-.6,1.6,RH-.05,.5); haengelampe(1.4,1.7,RH-.05,.5); bild(1.75,T-.05,1.7,.6,.75,AL)
    box(-.4,1.5,.055,2.8,1.8,.015,mat('#c4552f',.95,bump=.4,scale=50),.005)
def r_schulung():
    raumhuelle('schulung','#e2ad54','#8f5a30'); T=RT
    tafel(.1,T-.08,1.05,2.4,1.45); Y=T-.14
    box(-.55,Y+.01,1.95,.95,.03,.38,mat('#a9d3c8',.7),.06)
    def b1():
        for x,z,l,c,a in((-.88,2.2,.62,TD,.04),(-.88,2.08,.4,TD,.12),(.45,2.25,.7,'#a79c85',.2),(.45,2.08,.5,'#a79c85',.28),(-.58,1.55,.55,'#a79c85',.4),(.66,1.55,.5,'#a79c85',.56)):
            f=ph(a,a+.12)
            if f>.03: strich(x,Y-(.02 if c==TD else 0),z,l*f,c)
        for x,c,j,a in((-.8,TE,True,.48),(.45,BR,False,.64)):
            f=ph(a,a+.09); f+=.35*math.sin(pi*f)
            if f>.05: haken(x,Y-.01,1.55,.1*f,c,j)
        w=.1*math.sin(pi*ph(.0,.3))+.1*math.sin(pi*ph(.38,.7)); figur(1.72,T-1.0,.05,-.3,TE,N1,'#3a2519',0,'zeigl',1.14,frisur='dutt',hand=(-w,.03-w*.6))
        m=ph(.66,.84); figur(.65,.98,.05,pi,'#efe4cc',N1,'#17100c',2,'sitz',1.0,frisur='locken',meld=m)
    beweg(b1)
    for i,(x,c,h,f,s) in enumerate(((-1.55,BR,'#241711','kurz',1),(-.45,N3,'#b06a2a','lang',0),(.65,'#efe4cc','#17100c','locken',2))):
        stuhl(x,.95,.05,pi,TE if i%2 else AM); i<2 and figur(x,.98,.05+.0,pi,c,N1,h,s,'sitz',1.0,frisur=f)
    bild(-1.8,T-.05,1.55,.6,.8,TE); haengelampe(-.9,1.7,RH-.05,.4,TE); haengelampe(.9,1.7,RH-.05,.4,TE); pflanze(-2.05,T-.45,.05,1.5,'#3c8a5c',WH)
def r_auto():
    raumhuelle('auto','#c9684a','#5d4a44'); T=RT
    # Förderband
    m=mat(N1,.5); box(-.35,T-1.25,.78,3.7,.62,.12,m,.05)
    for x in(-1.9,1.2): box(x,T-1.25,.05,.1,.5,.75,mat('#4d5a70',.4,metal=.6))
    for i in range(13): cyl(-2.1+i*.29,T-1.575,.80,.045,.03,mat('#9aa6b8',.3,metal=.8),rx=pi/2,seg=14)
    # Maschine
    with grp(-.25,T-1.25,.9):
        t=mat(TE,.35,coat=.8); box(0,0,0,1.35,.95,1.05,t,.09); box(0,0,1.02,1.42,1.02,.16,mat(TD,.35,coat=.8),.06); box(-.16,-.49,.42,.72,.05,.42,mat('#0b141d',.2,coat=1),.03)
        tube([(-.46,-.53,.62),(-.32,-.53,.62),(-.24,-.53,.76),(-.14,-.53,.5),(-.05,-.53,.68),(.12,-.53,.62)],.014,mat('#ffd27a',.3,7),res=2)
        for i,c in enumerate(('#ffb03a','#7fe0c8',BR)): ball(.42,-.49,.8-i*.17,.055,mat(c,.3,3 if i<2 else .6),seg=14)
        for s in(-1,1): box(s*.69,0,-.02,.06,.7,.42,m,.02)
        tube([(.3,.1,1.1),(.3,.1,1.4),(.55,.1,1.5),(.62,.1,1.75),(.62,.1,2.12)],.09,mat('#b87333',.3,metal=.9)); cyl(.62,.1,1.98,.17,.05,mat('#b87333',.3,metal=.9))
    FC=(CR,AM,'#a9d3c8')
    def b1():
        lauf=3.4*(lib.T_*.8+.2*ph(0,1))
        for i,zi in enumerate((-1.75,-1.1,-.45,.2,1.5,2.15,2.8)):
            x=zi-3.4+lauf; k=i%3; fc=FC[k]; fz=1.2+k*.42; y,z,ro=T-1.3,.905,.06*(k-1); sc=ph(-2.4,-2.15,x)
            if sc<.35: continue
            u=ph(.52,1.35,x)
            if x>.52: x,y,z=.52+.63*u,T-1.3+.62*u,.905+(fz-.905)*u+.55*math.sin(pi*u)*(1-.5*u)
            with grp(x,y,z,ro,sc): box(0,0,0,.4,.05,.27,mat(fc if x>-.2 else WH,.7),.01,rx=-.25); tube([(-.18,-.075,.26),(0,-.06,.12),(.18,-.075,.26)],.011,mat('#8b8069',.8),res=1)
            if -.6<zi-3.4+lauf<.35: ball(.17,T-1.75,1.7-k*.17,.075,mat(fc,.3,5),seg=14)
    beweg(b1)
    figur(1.98,T-1.3,.05,-.62,'#efe4cc',N2,'#17100c',2,'arbeit',1.12,schuerze=TD)
    # Fächer
    with grp(1.15,T-.26,1.12):
        h_=mat(HD,.6); [box(k*.33,0,0,.05,.44,1.3,h_,.01) for k in(-1,1)]; [box(0,0,i*.42-.02,.7,.44,.045,h_,.01) for i in range(4)]
        for i,c in enumerate((CR,AM,'#a9d3c8')): box(0,.17,.03+i*.42,.6,.03,.36,mat(c,.7),0); box(0,-.235,.0+i*.42,.6,.03,.1,mat(c,.7),.01)
    box(-1.7,T-.03,1.6,.95,.04,.9,mat('#22384f',.3),0); fenster(-1.7,T-.04,1.62,.85,.8,0,HD,False,vorhang=False)
    haengelampe(-1.2,1.4,RH-.05,.35,AM); haengelampe(1.1,1.4,RH-.05,.35,AM)
def r_wissen():
    raumhuelle('wissen','#1f4c60','#8a4f2a'); T=RT; h=mat('#8a4a26',.5,bump=.1); X=-.75; w=2.95
    box(X,T-.06,.05,w,.05,2.7,mat('#5b2f18',.7),0)
    for x in(X-w/2,X-w/6,X+w/6,X+w/2): box(x,T-.28,.05,.07,.46,2.75,h,.01)
    R=random.Random(5); F=[BR,AM,'#86bdb3',CR,TE,'#e09a78','#c9a36a',N3,AD]
    for r in range(5):
        z=.1+r*.54; box(X,T-.28,z-.02,w,.46,.05,h,.01)
        x=X-w/2+.07
        while x<X+w/2-.12:
            b=R.uniform(.055,.12); ho=R.uniform(.3,.44)
            if any(abs(x-(X-w/2+w*k/3))<.09 for k in(0,1,2)): x+=.05; continue
            if r==3 and -.2<x+b/2<.1: x+=.05; continue
            if R.random()<.07: x+=.12; continue
            box(x+b/2,T-.27,z+.03,b*.93,.3,ho,mat(R.choice(F),.7),.008,ry=R.choice((0,0,0,.05))); x+=b
    m=mat(HO,.5)
    for s in(-1,1): tube([(-1.35+s*.23,T-1.15,.05),(-1.35+s*.2,T-.55,2.65)],.032,m)
    for i in range(7): t=(i+.7)/7.3; tube([(-1.56,T-1.15+.6*t,.05+2.6*t),(-1.14,T-1.15+.6*t,.05+2.6*t)],.024,m)
    tisch(1.5,1.35,.05,1.35,.75,.78,HO); figur(1.6,2.0,.05,0,TE,N1,'#8a4422',0,'tippsitz',1.05,frisur='lang')
    def b1():
        a=ph(.06,.26); u=ph(.24,.62); o=ph(.6,.84); x=-.05+1.55*u; y=T-.33-.52*a+(1.3-T+.85)*u; z=1.78+(.85-1.78)*u+.42*math.sin(pi*u); w=1.5*(1-o)
        with grp(x,y,z,.35*math.sin(pi*u)):
            for k in(-1,1):
                c,s=math.cos(w),math.sin(w); box(k*(.17*c+.022*s),0,.17*s-.0+.0*k,.34,.43,.022,mat(BR,.6),.008,ry=-k*(w+.0)*1 if w>.02 else k*-.12)
                box(k*(.17*c+.0),0,.17*s+.022*c,.32,.41,.03,mat(WH,.8),.01,ry=-k*(w) if w>.02 else k*-.12)
            g=math.sin(pi*ph(.02,.98)); 
            if g>.05: licht(0,-.35,.3,7*g,'#ffd27a',r=.12)
    beweg(b1)
    with grp(1.98,1.45,.83): cyl(0,0,0,.09,.03,mat(AM,.3,metal=.8)); tube([(0,0,0),(.05,0,.3),(-.1,-.03,.45)],.014,mat(AM,.3,metal=.8)); kappe(-.13,-.04,.38,.12,mat(TE,.4),0,(1,1,.9)); licht(-.14,-.05,.36,9,r=.05)
    for i,c in enumerate((BR,CR,TE)): box(1.05,1.42,.83+i*.07,.34,.25,.065,mat(c,.7),.01,rot=.15*i)
    haengelampe(1.4,1.6,RH-.05,.65,AD); bild(1.6,T-.05,1.6,.85,.65,'#86bdb3')
def r_chat():
    raumhuelle('chat','#33507a','#7f4a2a'); T=RT
    # Nachtfenster mit Jena
    box(-1.45,T-.02,1.1,1.5,.03,1.45,mat('#1b3558',.5,.5),0)
    poly([(-2.2,1.12),(-.7,1.12),(-.7,1.5),(-1.0,1.75),(-1.3,1.5),(-1.7,1.85),(-2.2,1.45)],T-.045,.01,mat('#0f1f33',.8)); kappe(-1.0,T-.05,2.2,.13,mat('#fff0c4',.4,6),-1,(1,.15,1))
    for a,b in((-1.9,2.3),(-1.6,2.1),(-1.35,2.4)): ball(a,T-.05,b,.014,mat('#ffffff',.4,8),seg=6)
    f=mat(WH,.5)
    for k in(-2.2,-1.45,-.7): box(k,T-.08,1.05,.07,.09,1.55,f)
    for z in(1.05,1.85,2.53): box(-1.45,T-.08,z,1.55,.09,.07,f)
    box(-1.45,T-.18,1.0,1.7,.3,.06,f,.01)
    tisch(1.05,T-.85,.05,2.2,.9,.8,HO)
    with grp(1.0,T-.65,.85):
        cyl(0,0,0,.22,.025,mat(N1,.4)); box(0,.02,.02,.06,.05,.25,mat(N1,.4)); box(0,0,.22,1.5,.07,.95,mat('#0b131c',.35),.03); box(0,-.04,.27,1.4,.01,.84,mat('#fdf6e6',.4,.45),0); box(0,-.045,1.0,1.4,.01,.11,mat(TE,.4,.6),0)
        for z,x,w,c in((.78,.32,.62,'#d8c9ab'),(.55,-.2,.86,TE),(.36,.36,.5,'#d8c9ab')):
            def b1(x=x,z=z,w=w,c=c,a={.78:.08,.55:.4,.36:.74}[z]):
                f=ph(a,a+.1)
                if f>.05: box(x+(w/2*(1-f) if c!=TE else -w/2*(1-f)),-.055,z,w*f,.015,.15*(.6+.4*f),mat(c,.5,.55),.05); f>.5 and strich(x-w/2+.08,-.07,z+.075,w*.62*ph(a+.06,a+.2),WH if c==TE else '#7d745f',.012)
                if z==.55 and .2<lib.T_<.4: # drei Punkte: Antwort entsteht
                    for k in range(3): ball(-.5+k*.1,-.07,.62+.025*math.sin(lib.T_*60-k),.024,mat(TE,.5,.6),seg=10)
            beweg(b1)
    box(.95,T-1.12,.86,.62,.2,.025,mat('#e7dfcd',.5),.01); cyl(1.85,T-1.0,.85,.055,.12,mat(BR,.4)); licht(1.0,T-1.1,1.6,14,'#fff0cf',r=.4)
    stuhl(.85,T-1.75,.05,pi-.5,AM); beweg(lambda: katze(-1.2,1.35,.06,.1,'#e8952b',1.35,sitz=False,schw=math.sin(pi*ph(.3,.55))+.6*math.sin(pi*ph(.6,.85)))); box(-1.15,1.35,.05,1.5,1.1,.02,mat('#c4552f',.95,bump=.5,scale=50),.01)
    pflanze(-2.05,T-.75,.05,1.2); 
def r_projekt(b=RW,h=2.2):
    T=RT
    m=putz('#7fb3ad'); box(0,T,0,b,.06,h,m,0); 
    q=[Matrix.Translation((-b/2+.12+i*.24,T/2,.03))@Matrix.Diagonal((.232,T,.05,1)) for i in range(int(b/.24)+1)]; viele(q,mat('#a8733f',.45,var=.15),.006)
    tafel(-1.2,T-.08,.95,1.35,.85); 
    for i,(x,w) in enumerate(((-1.7,.4),(-1.2,.35),(-.75,.3))): box(x,T-.13,1.15+.1*i,w,.02,.3,mat((AL,'#a9d3c8','#f0b9a4')[i],.7),.02)
    strich(-1.5,T-.14,1.34,.14,N1,.012); strich(-1.02,T-.14,1.44,.12,N1,.012)
    # Kran und Bausteine
    k=mat(AM,.4,coat=.4); box(.95,T-.6,.05,.12,.12,1.95,k); box(.62,T-.6,1.85,1.5,.09,.09,k); 0
    def b1():
        x=.62-.59*ph(.05,.45); z=1.3+.12*ph(0,.2)-(1.42-.745)*ph(.5,.86); s=.05*math.sin(lib.T_*22)*(1-ph(.4,.6))*ph(0,.15)
        tube([(x-s*.3,T-.6,1.85),(x+s,T-.6,z+.34)],.012,mat(N1)); box(x,T-.6,1.8,.2,.2,.07,mat(N1,.5),.02); box(x+s,T-.6,z,.42,.36,.3,mat(AM,.5),.03); cyl(x+s,T-.79,z+.15,.075,.03,mat(WH,.5),rx=pi/2)
    beweg(b1)
    for x,z,c in((-.2,.05,TE),(.27,.05,BR),(.03,.4,CR)): box(x,T-.6,z,.45,.4,.34,mat(c,.5),.035); cyl(x,T-.81,z+.17,.075,.03,mat(WH if c!=CR else TE,.5),rx=pi/2)
    e='projekt' in sys.argv; figur(-.93 if e else -1.15,T-1.35,.05,.5,BR,N1,'#1d130e',1,'zeig',1.0); figur(1.4 if e else 1.55,T-1.15,.05,-.4,N3,N1,'#b06a2a',3,'halt',1.0,frisur='lang')
def r_holz():
    raumhuelle('holz','#d9a35a','#8f8a80'); T=RT
    tisch(.35,T-1.5,.05,2.3,.85,.86,HO); box(.2,T-1.55,.91,1.7,.3,.06,mat('#e2b877',.6,bump=.3,scale=6),.01); box(.55,T-1.55,.97,.36,.14,.13,mat(HD,.5),.03); box(.47,T-1.55,1.1,.07,.06,.1,mat(TE,.4),.02)
    for i in range(7): tube([(-.45+i*.13,T-1.75+.05*(i%2),.93),(-.4+i*.13,T-1.72,1.0),(-.36+i*.13,T-1.76,.95)],.014,mat('#efcf98',.7))
    figur(.62,T-1.0,.05,.05,TE,N2,'#6b3a1e',0,'tippsitz',1.18,frisur='kurz',schuerze='#8f3a1f')
    # Lochwand mit Werkzeug
    box(.55,T-.07,1.35,2.5,.05,1.15,mat('#2a7a74',.8),.02)
    for i,(l,c) in enumerate(((.62,BR),(.5,AM),(.7,BR),(.46,AM),(.58,N3))): tube([(-.4+i*.3,T-.13,2.32),(-.4+i*.3,T-.13,2.32-l*.5)],.028,mat(HD,.6)); box(-.4+i*.3,T-.14,2.32-l*.5-.28,.13 if i%2 else .2,.04,.26 if i%2 else .12,mat('#aeb6c2',.3,metal=.8) if i<3 else mat(c,.5),.012)
    poly([(1.15,2.25),(1.75,2.25),(1.75,2.1),(1.15,1.98)],T-.14,.03,mat('#c4ccd6',.3,metal=.8)); box(1.12,T-.15,1.98,.18,.06,.32,mat(HO,.5),.03)
    # Bretter an der Wand, halbfertiger Stuhl
    for i,(h,c) in enumerate(((2.3,'#d8a765'),(2.05,'#b9793f'),(2.45,'#e2bd83'),(1.8,'#a8632f'))): box(-2.12+i*.21,T-.22-.03*i,.05,.18,.05,h,mat(c,.6,bump=.3,scale=6),.008,rx=.06)
    stuhl(-1.15,T-1.75,.05,.5,'#d8a765'); pflanze(2.0,T-.45,.05,1.6); haengelampe(-.4,1.55,RH-.05,.5,BR); haengelampe(1.1,1.55,RH-.05,.5,BR); katze(1.75,T-2.2,.05,-.5,s=1.0)
def r_eingang():
    raumhuelle('eingang','#d9c49a','#6b6a68'); T=RT
    box(-1.1,T-.06,.05,1.35,.1,2.35,mat(WH,.5),.02); box(-1.1,T-.1,.05,1.1,.08,2.2,mat(TE,.4,coat=.6),.02)
    for i in range(2):
        for j in range(2): box(-1.35+i*.5,T-.15,1.2+j*.48,.4,.02,.4,mat('#ffb04f',.3,1.2),0)
    ball(-.68,T-.17,1.1,.05,mat(AM,.2,metal=1)); box(-1.1,T-.7,.055,1.2,.7,.03,mat('#5a4a3a',.95,bump=.6,scale=50),.01)
    rad(1.2,T-.45,.05,0,BR,1.2); 
    box(1.2,T-.1,1.75,1.6,.12,.06,mat(HO,.6),.01)
    for i,c in enumerate((TE,AM,BR)): tube([(.65+i*.5,T-.12,1.7),(.65+i*.5,T-.25,1.62)],.018,mat(N1)); box(.65+i*.5,T-.22,1.05,.32,.12,.6,mat(c,.9,bump=.3,scale=40),.05)
    def b1():
        w=.125+.55*math.sin(lib.T_*4*2*pi)*(ph(.1,.2)-ph(.85,1)); figur(-.15,1.35,.05,-.5,'#3c8a5c',N2,'#c98a4a',0,'wink',1.1,frisur='locken',th=w)
        with grp(1.75,T-.2,2.5) as g:
            g.rotation_euler=(0,.6*math.sin(lib.T_*5*2*pi)*(1-ph(.2,.7)),0); kappe(0,0,-.2,.12,mat(AM,.2,metal=1),0,(1,1,1.25)); cyl(0,0,-.225,.145,.03,mat(AM,.2,metal=1),bev=.01); ball(0,0,-.25,.035,mat(N1,.4),seg=10); tube([(0,0,-.05),(0,0,.0)],.014,mat(N1))
        tube([(1.75,T-.03,2.53),(1.75,T-.2,2.53)],.016,mat(N1,.4))
    beweg(b1); pflanze(-2.05,T-.4,.05,2.0); haengelampe(.2,1.6,RH-.05,.4,BR)
def firmenhaus(x=0,y=0):
    "Breite 2*RW, Front bei y, Boden bei .4"
    st=.22; B=2*RW+3*st; Hz=.45
    with grp(x,y):
        W=putz('#efe4cc'); box(0,RT/2,0,B+.3,RT+.5,Hz,mat('#7c7567',.9,bump=.5),.03)
        for i in range(4): box(0,RT/2-.1,Hz+i*(RH+st)-st if i else Hz-.06,B,RT+.28,st+(.08 if i<3 else .06) if i else .14,W,.02)
        for i in(-1,0,1): box(i*(RW+st),RT/2,Hz-.05,st,RT,3*(RH+st)+.05,W,.015)
        box(0,RT+.12,Hz,B,.2,3*(RH+st),W,0)
        for k,(sp,ge) in RAEUME.items():
            with grp((-.5 if sp==0 else .5)*(RW+st),0,Hz+ge*(RH+st)):
                lib.RAUM=k
                globals()['r_'+k](); e={'chat':80,'wissen':112,'schulung':118,'eingang':118}.get(k,138)
                licht(0,1.25,RH-.25,e,'#ffd8a2' if k!='chat' else '#ffbf80',typ='AREA',size=3.4,sy=1.8)
        z=Hz+3*(RH+st); hD=4.5
        # Dach: Giebel offen, Rahmen aus Balken
        a=math.atan2(hD,B/2+.3)
        ty=mat('#2b7f78',.55,var=.22,coat=.3)
        ziegel(0,RT/2,z-.02,B+.5,RT+.1,hD,ty,.25)
        poly([(-B/2,z),(B/2,z),(0,z+hD-.12)],RT-.0,.15,W)
        for s in(-1,1): poly([(s*(B/2+.45),z-.15),(s*(B/2+.02),z-.15),(0,z+hD-.3),(0,z+hD+.18)],-.32,.22,mat(TD,.5,coat=.4),.02)
        # Giebelwand mit Öffnung
        ob=2.45; oh=2.35
        for s in(-1,1): poly([(s*ob,z),(s*(B/2-.05),z),(s*ob,z+hD*(1-ob/(B/2))-.05)],0,.2,mat('#1d5d59',.8,bump=.3),0)
        yk=z+oh; bk=(B/2)*(1-oh/hD); poly([(-ob,yk),(ob,yk),(ob,z+hD*(1-ob/(B/2))-.05),(0,z+hD-.2),(-ob,z+hD*(1-ob/(B/2))-.05)],0,.2,mat('#1d5d59',.8,bump=.3),0) if yk<z+hD*(1-ob/(B/2)) else poly([(-bk,yk),(bk,yk),(0,z+hD-.2)],0,.2,mat('#1d5d59',.8,bump=.3),0)
        box(0,RT/2,yk-.02,2*bk+.3,RT,.08,mat('#e9dcc0',.9),0)
        for s in(-1,1): box(s*(ob-.02),RT/2,z,.06,RT,1.95,putz('#7fb3ad'),0)
        lib.RAUM='projekt'
        with grp(0,0,z): r_projekt(2*ob,oh+.1); licht(0,1.2,oh-.35,92,'#ffd8a2',typ='AREA',size=2.6,sy=1.4)
        for s in(-1,1): box(s*(ob+.06),.02,z,.16,.3,min(oh,1.98),W,.02)
        schornstein(3.1,RT*.62,z+1.2,1.9); 
        laterne_w(-B/2-.1,-.12,3.0); laterne_w(B/2+.1,-.12,3.0)
def laterne_w(x,y,z):
    m=mat(N1,.4,metal=.5); box(x,y-.2,z,.05,.4,.05,m); box(x,y-.4,z-.42,.2,.2,.32,mat('#ffc46a',.3,4),.02); box(x,y-.4,z-.1,.28,.28,.06,m); box(x,y-.4,z-.47,.26,.26,.05,m); licht(x,y-.45,z-.35,28,r=.1)
# ---------- Stadt ----------
def jentower(x,y,h=26,r=2.9,an=.55,rnd=4,e=.86,n=44):
    "Rundturm mit hellen Metallbändern, dunklen Fensterbändern, zurückgesetzter Krone und rot-weißer Antenne"
    with grp(x,y):
        hell=mat('#d5dde3',.28,metal=.55,coat=.4); glas=mat('#1c2f45',.12,metal=.2,coat=1); R=random.Random(rnd); k=int((h-1.2)/e); q_=e/.86
        cyl(0,0,0,r-.06,h,glas,seg=96)
        for i in range(k):
            z=1.0+i*e; cyl(0,0,z,r+.02,.40*q_,hell,seg=96,bev=.03); cyl(0,0,z+.4*q_,r-.0,.03,mat('#8b98a5',.4,metal=.6),seg=96)
            for j in range(n): a=j*2*pi/n; box((r-.045)*math.cos(a),(r-.045)*math.sin(a),z+.42*q_,.07,.035,.44*q_,mat('#93a1ae',.4,metal=.6),0,rot=a)
            j=0
            while j<n:
                l=R.randint(1,6)
                if R.random()<an:
                    for q in range(l): a=(j+q+.5)*2*pi/n; box((r-.05)*math.cos(a),(r-.05)*math.sin(a),z+.43*q_,.05,2*pi*r/n*.88,.42*q_,mat(R.choice(['#ffa63e','#ffb95e','#ff9330']),.4,R.choice((.9,1.3,1.8))),0,rot=a)
                j+=l+R.randint(1,3)
        cyl(0,0,h,r+.05,.22,hell,seg=96,bev=.04)
        for j in range(30): a=j*2*pi/30; cyl((r-.12)*math.cos(a),(r-.12)*math.sin(a),h+.2,.02,.42,mat('#aab6c1',.4,metal=.7),seg=6)
        tube([((r-.12)*math.cos(j*pi/16),(r-.12)*math.sin(j*pi/16),h+.62) for j in range(32)],.03,mat('#aab6c1',.4,metal=.7),True)
        # Krone (Restaurantgeschoss, zurückgesetzt)
        rk=r*.72; cyl(0,.1,h+.2,rk,1.9,mat('#e3e9ec',.3,metal=.35,coat=.4),seg=72,bev=.05); cyl(0,.1,h+.55,rk+.02,.62,mat('#ffab46',.4,1.2),seg=72); cyl(0,.1,h+1.35,rk+.02,.4,glas,seg=72)
        for j in range(26): a=j*2*pi/26; box((rk+.03)*math.cos(a),.1+(rk+.03)*math.sin(a),h+.5,.05,.07,1.35,mat('#c3cdd5',.4,metal=.5),0,rot=a)
        cyl(0,.1,h+2.1,rk+.06,.12,hell,seg=72)
        for s in(-1,1):  # Technikgerüste neben der Krone
            box(s*r*.86,.2,h+.2,.5,.8,1.0,mat('#56616d',.5,metal=.5),.02); [tube([(s*(r*.86+q),-.25,h+.2),(s*(r*.86-q),-.25,h+1.35)],.025,mat('#8f9ba6',.4,metal=.6)) for q in(-.28,.28)]
        ro=mat('#c2402c',.5); we=mat(WH,.5)
        for i in range(6): cyl(0,.1,h+2.2+i*.62,.13-.012*i,.62,ro if i%2==0 else we,.12-.012*i,10)
        for i in range(5): 
            for a in(.3,1.9,3.6): tube([(0,.1,h+2.6+i*.5),(.34*math.cos(a+i),.1+.34*math.sin(a+i),h+2.7+i*.5)],.018,ro if i%2 else we)
        cyl(0,.1,h+5.9,.035,2.1,we,.015,8); ball(0,.1,h+8.05,.1,mat('#ff4a2a',.4,14)); tube([(1.1,.1,h+2.2),(1.1,.1,h+3.1)],.03,we); tube([(-.9,.1,h+2.2),(-.9,.1,h+2.8)],.03,we)
def kirche(x,y,rot=0,s=1):
    "Stadtkirche St. Michael: achteckiger heller Steinturm, Schieferhaube mit vier Zwerchgiebeln, Laterne, goldene Kugel"
    st=putz('#cbb48a'); st2=mat('#dcc9a2',.9); da=mat('#3d4757',.6,var=.18); f8=dict(seg=8,rz=pi/8)
    with grp(x,y,0,rot,s):
        box(0,0,0,3.7,3.7,5.2,st,.05); cyl(0,0,5.0,2.05,.3,st2,**f8)
        cyl(0,0,5.2,1.86,7.6,st,**f8)
        for z in(8.3,12.6): cyl(0,0,z,1.98,.2,st2,bev=.02,**f8)
        for i in range(8): a=i*pi/4+pi/8; tube([(1.86*math.cos(a),1.86*math.sin(a),5.3),(1.86*math.cos(a),1.86*math.sin(a),12.6)],.05,st2)
        # Fenster und Uhren an Front und Schrägseiten
        for a in(-pi/2,-pi/4,-3*pi/4):
            with grp(0,0,0,a+pi/2):
                y0=-1.73; box(0,y0,9.1,.42,.08,1.3,mat('#ffab46',.5,1.0),0); cyl(0,y0,10.4-.04,.21,.08,mat('#ffab46',.5,1.0),rx=pi/2); box(0,y0-.05,9.1,.05,.06,1.5,st2,0)
                box(0,y0,6.6,.26,.08,.6,mat('#1c232e',.6),0); box(0,y0,3.2,.4,.4,.9,mat('#1c232e',.6),0) if a==-pi/2 else None
                cyl(0,y0-.03,11.55-.05,.6,.1,mat('#22303f',.4),rx=pi/2,bev=.02); go=mat('#ffc861',.3,.9)
                tube([(.5*math.cos(q*pi/6),y0-.09,11.55+.5*math.sin(q*pi/6)) for q in range(12)],.022,go,True)
                for q in range(12): ball(.42*math.cos(q*pi/6),y0-.1,11.55+.42*math.sin(q*pi/6),.03,go,seg=8)
                tube([(0,y0-.12,11.55),(0,y0-.12,11.95)],.02,go); tube([(0,y0-.12,11.55),(-.24,y0-.12,11.42)],.026,go)
        prof=[(2.08,12.8),(2.02,13.1),(1.86,13.9),(1.6,14.6),(1.2,15.2),(.8,15.6),(.66,15.8)]
        for (a,b),(c,d) in zip(prof,prof[1:]): cyl(0,0,b,a,d-b+.01,da,c,**f8)
        for i in range(4):
            with grp(0,0,0,i*pi/2): poly([(-.72,12.8),(.72,12.8),(.72,13.5),(.34,14.25),(0,14.5),(-.34,14.25),(-.72,13.5)],-2.0,1.1,st,.02); box(0,-2.02,13.3,.24,.06,.4,mat('#1c232e',.6),0); ball(0,-1.95,14.62,.09,st2)
        cyl(0,0,15.8,.62,.35,da,**f8)
        for i in range(8): a=i*pi/4; cyl(.48*math.cos(a),.48*math.sin(a),16.1,.055,.85,da,seg=8)
        cyl(0,0,16.1,.28,.8,mat('#ffab46',.5,1.3),seg=12); cyl(0,0,16.95,.7,.12,da,**f8); cyl(0,0,17.05,.64,1.0,da,.1,**f8); cyl(0,0,18.0,.06,1.6,da,.03,8); ball(0,0,19.0,.17,mat('#f0b23c',.2,metal=1)); tube([(0,0,19.1),(0,0,19.9)],.03,mat('#f0b23c',.2,metal=1)); tube([(-.2,0,19.6),(.2,0,19.6)],.03,mat('#f0b23c',.2,metal=1))
        with grp(6.6,.4):
            box(0,0,0,9.6,6.4,5.4,st,.04)
            with grp(0,0,0,pi/2): ziegel(0,0,5.35,6.8,9.6,4.6,da)
            poly([(-3.2,0),(3.2,0),(0,4.4)],0,.2,st,loc=(4.7,0,5.4),rot=(0,0,pi/2))
            for i in range(4):
                X=-3.5+i*2.3; box(X,-3.22,1.4,.95,.1,2.3,mat('#ffab46',.5,1.0),0); cyl(X,-3.22,3.65,.475,.1,mat('#ffab46',.5,1.0),rx=pi/2); box(X,-3.29,1.4,.06,.08,2.75,st2,0); box(X,-3.29,2.6,.95,.08,.06,st2,0); box(X+1.15,-3.5,0,.45,.7,4.3,st,.04)
def haus(x,y,w=4,h=5,g=2.4,c='#b0573a',dach='#4a2f33',d=4,rnd=1,fach=False,y0=0):
    if os.environ.get('VIERTEL','1')=='1': # Häuser im Hintergrund: Jenaer Damenviertel (tonhaus/viertel.py)
        os.environ.setdefault('SCHNEE','1' if sys.argv[-1].startswith('schnee') else '0'); import viertel; return viertel.einzeln(x,y,w,h,g,rnd)
    R=random.Random(rnd)
    with grp(x,y):
        W=putz(c); box(0,d/2,0,w,d,h,W,.03); poly([(-w/2,h),(w/2,h),(0,h+g)],0,d,W); ziegel(0,d/2,h-.02,w+.3,d+.1,g,mat(dach,.7,var=.25))
        n=max(2,int(w/1.35)); e=int(h/1.75)
        for i in range(e):
            for j in range(n):
                X=-w/2+(j+.5)*w/n; Z=.75+i*1.75
                if i==0 and j==n//2: box(X,-.04,.0,.85,.12,1.75,mat(HD,.6),.02); continue
                fenster(X,-.03,Z,.62,.92,an=R.choice((0,1,1,.7)),bank=True,vorhang=False)
        fenster(0,-.03,h+.35,.5,.7,an=R.choice((0,1)),bank=False,vorhang=False)
        if fach:
            b=mat('#4a2a1a',.8)
            for i in range(e+1): box(0,-.03,.45+i*1.75-.1,w,.08,.14,b,.01)
            for j in range(n+1): box(-w/2+j*w/n,-.03,.4,.14,.08,h-.4,b,.01)
            for s in(-1,1): tube([(s*w/2,-.05,h),(0,-.05,h+g)],.07,b)
def johannistor(x,y,s=1):
    "quadratischer Torturm aus hellem Kalkstein, Wehrgang, steinerner Kegel"
    st=mat('#cdb98f',.92,bump=.8,scale=5); st2=mat('#dccba4',.9,bump=.3); dk=mat('#1a1613',.95)
    with grp(x,y,0,0,s):
        box(0,0,0,3.3,3.1,9.4,st,.06); poly([(-.8,0),(.8,0),(.8,1.7),(.45,2.4),(0,2.75),(-.45,2.4),(-.8,1.7)],-1.58,.2,dk); 
        tube([(-.86,-1.58,0),(-.86,-1.58,1.7),(-.48,-1.58,2.45),(0,-1.58,2.85),(.48,-1.58,2.45),(.86,-1.58,1.7),(.86,-1.58,0)],.09,st2,res=2)
        box(0,0,9.4,3.7,3.5,.22,st2,.04)
        for a in(-1,1): box(0,a*1.65,9.6,3.7,.2,.6,st,.03); box(a*1.75,0,9.6,.2,3.5,.6,st,.03)
        cyl(0,0,9.6,1.15,3.6,mat('#d9caa6',.9,bump=.4,scale=5),.04,24); ball(0,0,13.25,.1,st2); box(0,-.75,11.0,.3,.5,.5,mat('#ffab46',.5,1.2),.02)
        box(0,-1.75,7.0,1.0,.5,.75,st2,.03); [box(k*.35,-1.75,6.75,.16,.4,.3,st2,.03) for k in(-1,1)]
        for z in(4.0,5.4): box(.5*(1 if z<5 else -1),-1.56,z,.24,.06,.6,mat('#ffab46',.5,1.1),0)
def planetarium(x,y,s=1,rnd=3,park=True):
    "grüne Kuppel mit Laterne, roter Baukörper, Säulenvorhalle mit flachem Dach, breite Treppe"
    rot=putz('#b5563f'); we=mat('#efe9da',.6,bump=.08); ku=mat('#6f9d8a',.5,bump=.25,metal=.15,coat=.25,scale=3)
    with grp(x,y,0,0,s):
        Z=.5; cyl(0,4.6,0,5.6,Z,mat('#a59c8a',.9,bump=.4),seg=64,bev=.03); cyl(0,4.6,Z,5.0,2.9,rot,seg=64)
        for i in range(24): a=i*pi/12; box(5.02*math.cos(a),4.6+5.02*math.sin(a),1.6,.08,.55,1.2,mat('#ffab46',.4,1.1),0,rot=a)
        cyl(0,4.6,Z+2.85,5.25,.3,we,seg=64,bev=.04)
        kappe(0,4.6,Z+3.1,4.95,ku,0,(1,1,.86))
        for i in range(20): 
            a=i*2*pi/20; tube([(4.965*math.sin(t)*math.cos(a),4.6+4.965*math.sin(t)*math.sin(a),Z+3.1+4.27*math.cos(t)) for t in(.12,.5,.9,1.25,1.56)],.022,mat('#59816f',.5))
        for t in(.45,.8,1.15): tube([(4.965*math.sin(t)*math.cos(i*pi/12),4.6+4.965*math.sin(t)*math.sin(i*pi/12),Z+3.1+4.27*math.cos(t)) for i in range(24)],.014,mat('#59816f',.5),True)
        cyl(0,4.6,Z+7.3,.95,.42,mat('#e7efe6',.5),seg=32); cyl(0,4.6,Z+7.38,.97,.24,mat('#ffc067',.4,2.0),seg=32); cyl(0,4.6,Z+7.7,1.12,.13,ku,seg=32,bev=.02); kappe(0,4.6,Z+7.82,1.0,ku,0,(1,1,.22))
        # Vorhalle
        box(0,-.6,0,9.4,3.6,Z,mat('#bdb3a0',.9,bump=.3),.03)
        for i in range(3): box(0,-2.55-i*.32,0,6.4+i*.3,.34,Z-.13*(i+1),mat('#c9c0ad',.85,bump=.3),.02)
        box(0,.75,Z,8.4,1.4,3.0,rot,.02)
        for i in(-1,0,1):
            box(i*1.62,.02,Z,1.15,.1,2.35,mat('#8a4c22',.45,coat=.4) if i else mat('#ffa844',.4,1.5),.02)
            if i: [box(i*1.62+q*.28,-.05,Z+.15,.46,.05,2.05,mat('#7a3f1a',.45,coat=.4),.02) for q in(-1,1)]
            else: [box(q*.5,-.03,Z,.1,.08,2.35,mat('#5a3315',.5),.01) for q in(-1,1)]
        for k in(-1,1): box(k*3.45,.02,Z+.6,.8,.08,1.9,mat('#ffa844',.4,1.0),0); [box(k*3.45,-.03,Z+.6+q*.6,.86,.06,.06,we,0) for q in range(4)]; box(k*3.45,-.03,Z+.6,.05,.06,1.9,we,0)
        for i in range(6): X=-4.1+i*1.64; box(X,-1.95,Z,.36,.36,3.0,we,.03); box(X,-1.95,Z,.48,.48,.1,we,.02)
        box(0,-.6,Z+3.0,9.6,3.7,.16,we,.03); box(0,-.65,Z+3.14,9.9,4.0,.24,mat('#f6f1e4',.6),.05); box(0,-.6,Z+2.98,9.0,2.6,.03,mat('#ffd9a0',.7,.25),0)
        for X in(-2.46,0,2.46): licht(X,-1.0,Z+2.75,70,'#ffb55e',r=.2)
        for k in(-1,1): laterne(k*5.4,-3.0,e=60,s=.95)
        if park:
            R=random.Random(rnd); cyl(0,2,-.05,9.8,.08,mat('#3c6a43',.95,bump=.6),seg=48)
            for q in range(26):
                a=R.uniform(-.25,pi+.25); d=R.uniform(6.2,8.2); X=d*math.cos(a); Y=3.4+d*math.sin(a)*.9
                if Y>.0 or abs(X)>6: ball(X,Y,.35,R.uniform(.5,.9),mat(R.choice(['#2f6b52','#3a7a55','#27604f']),.9,bump=.8,scale=6),(1.1,1,.85),16)
def huegel(y,prof,c,band=None,d=14,x0=-60,x1=60,rnd=1,baeume=0):
    "Hügelkette aus Höhenprofil (Liste x,z), Muschelkalkbänder als helle Streifen"
    from bisect import bisect
    xs=[p[0] for p in prof]
    def H(x):
        i=max(1,min(len(xs)-1,bisect(xs,x))); a,b=prof[i-1],prof[i]; t=max(0,min(1,(x-a[0])/(b[0]-a[0]))); t=t*t*(3-2*t); return a[1]+(b[1]-a[1])*t
    from mathutils import noise
    nx,ny=240,26
    def f(b):
        g=[]
        for j in range(ny+1):
            v=j/ny; r=[]
            for i in range(nx+1):
                x=x0+(x1-x0)*i/nx; q=math.sin(v*pi/2)**.8; h=H(x)*q
                h+=noise.noise(Vector((x*.25,v*5,rnd)))*.55*q+noise.noise(Vector((x*.9,v*12,rnd)))*.22*q
                r.append(b.verts.new((x,y-d*(1-v)+noise.noise(Vector((x*.2,v*3,7)))*1.2,h)))
            g.append(r)
        for j in range(ny):
            for i in range(nx): b.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
    m=mat(c,.95,bump=.6,scale=2)
    o=obj(meshf(f),m,smooth=True)
    if band:
        n=m.node_tree; b=n.nodes['Principled BSDF']; geo=n.nodes.new('ShaderNodeNewGeometry'); sp=n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(geo.outputs['Position'],sp.inputs[0])
        no=n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.6; ad=n.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=2.2; n.links.new(no.outputs[0],ad.inputs[0]); n.links.new(sp.outputs[2],ad.inputs[2]); n.links.new(geo.outputs['Position'],no.inputs['Vector'])
        w=n.nodes.new('ShaderNodeValToRGB'); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=0; mr.inputs[2].default_value=band[1]; n.links.new(ad.outputs[0],mr.inputs[0]); n.links.new(mr.outputs[0],w.inputs[0])
        e=w.color_ramp.elements; e[0].color=hexc(c); e[1].color=hexc(c); e[0].position=.5; e[1].position=1
        for p,k in((.60,band[0]),(.655,c),(.72,band[0]),(.80,c)): q=e.new(p); q.color=hexc(k)
        n.links.new(w.outputs[0],b.inputs['Base Color'])
    if baeume:
        R=random.Random(rnd+5)
        l=[]
        for i in range(baeume):
            x=R.uniform(x0,x1); v=R.random()**.7*.8; q=math.sin(v*pi/2)**.8; l.append(((x,y-d*(1-v),H(x)*q+.1),R.uniform(.35,.8)))
        # kleine Nadelbäume mit klarer Form: Kugeln wurden im Schnee zu grauen Platten
        v=[];fl=[]; S=11
        for (X,Y,Z),r in l[::3]:
            r*=1.15; w=R.random()*6
            for z0,rr,hh in((-.6,r,r*2.3),(r*1.0,r*.72,r*2.0)):
                k=len(v); v+=[(X+rr*math.cos(w+j*2*pi/S),Y+rr*math.sin(w+j*2*pi/S),Z+z0) for j in range(S)]+[(X,Y,Z+z0+hh)]; fl+=[(k+j,k+(j+1)%S,k+S) for j in range(S)]
        me=D.meshes.new('wald'); me.from_pydata(v,[],fl); me.update(); obj(me,mat('#1f4a42',.95))
    return H
def strasse(x0=-22,x1=22,y0=-14,y1=0,gehweg=2.2,rnd=2):
    R=random.Random(rnd); q=[]; s=.42; y=y0; r=0
    box((x0+x1)/2,(y0+y1)/2,-.3,x1-x0,y1-y0,.28,mat('#1a222d',1),0)
    while y<y1-gehweg:
        x=x0+(r%2)*s/2
        while x<x1: b=s*R.uniform(.86,.96); q.append(Matrix.Translation((x,y,-.04+R.uniform(-.008,.008)))@Matrix.Rotation(R.uniform(-.03,.03),4,'X')@Matrix.Rotation(R.uniform(-.03,.03),4,'Y')@Matrix.Diagonal((b,s*.66,.08,1))); x+=s
        y+=s*.72; r+=1
    viele(q,mat('#5d6675',.26,var=.2,coat=.5),.03)
    q=[]; y=y1-gehweg+.25
    box((x0+x1)/2,y1-gehweg+.05,-.02,x1-x0,.22,.16,mat('#8b8779',.8,bump=.3),.03)
    while y<y1+.2:
        x=x0+R.random()
        while x<x1: b=R.uniform(.7,1.1); q.append(Matrix.Translation((x+b/2,y+.25,.06))@Matrix.Diagonal((b*.97,.52,.1,1))); x+=b
        y+=.54
    viele(q,mat('#9a917e',.6,var=.14),.015)
def tram(x,y,rot=0):
    with grp(x,y,0,rot):
        for k in(0,1):
            with grp(k*5.0):
                box(0,0,.35,4.7,1.7,1.0,mat(AM,.3,coat=.8),.12); box(0,0,1.3,4.6,1.62,1.0,mat('#132030',.1,coat=1),.08); box(0,0,2.25,4.7,1.7,.3,mat(WH,.35,coat=.6),.1)
                for i in range(4): box(-1.7+i*1.13,-.82,1.42,.95,.03,.74,mat('#ffd08a',.3,3),.02)
                for i,c in enumerate((TE,BR,N3)): 
                    if (i+k)%2==0: ball(-1.5+i*1.2,-.84,1.62,.15,mat('#3a2519',.8),(1,.1,1.1),12); box(-1.5+i*1.2,-.845,1.42,.36,.01,.12,mat(c,.8),.03)
                box(0,-.86,.75,4.5,.02,.1,mat(WH,.4),0)
                for i in(-1.3,1.3): cyl(i,-.6,.0,.32,.2,mat(N1,.4),rx=pi/2)
                box(0,0,2.55,1.4,1,.2,mat('#7c8796',.5),.05)
        cyl(2.5,0,.45,.75,1.9,mat('#222c38',.7),seg=16)
        ball(-2.36,-.45,.75,.1,mat('#fff0c0',.3,25)); ball(-2.36,.45,.75,.1,mat('#fff0c0',.3,25)); licht(-2.7,-.2,.8,60,r=.2)
