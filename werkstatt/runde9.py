"Runde 9: Sechs Zimmer für „So arbeiten wir“. blender -b -P runde9.py -- [klein] <beratung|gestaltung|entwicklung|agenten|automatik|pruefung>"
import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
import lib
def roboter(x,y,z=0,rot=0,s=1,c=WH,licht_='#ffd27a',arme=((.3,-.2,.42),(-.3,-.2,.42)),nick=0.):
    "Kleiner Helfer für die KI-Agenten: deutlich eine Maschine, keine Person"
    with grp(x,y,z,rot,s):
        m=mat(c,.45,coat=.5); d=mat(N1,.4); g=mat('#9aa6b8',.35,metal=.7)
        for k in(-1,1): cyl(k*.13,0,0,.085,.09,d,rx=0,bev=.02)
        box(0,0,.08,.42,.32,.36,m,.09); box(0,-.165,.17,.2,.02,.14,mat(TD,.4),.02); cyl(0,0,.42,.05,.08,g)
        with grp(0,0,.48) as k_:
            k_.rotation_euler=(nick,0,0); box(0,0,0,.54,.4,.36,m,.12); box(0,-.195,.06,.42,.03,.23,mat('#0f1c2e',.2,coat=1),.05)
            for k in(-1,1): ball(k*.09,-.215,.18,.036,mat(licht_,.3,2.4),(1,.4,1.2),12)
            tube([(-.05,-.215,.105),(0,-.218,.09),(.05,-.215,.105)],.009,mat(licht_,.3,2.2)); cyl(0,0,.35,.014,.12,g); ball(0,0,.5,.045,mat(licht_,.3,5),seg=12)
            for k in(-1,1): cyl(k*.28,0,.12,.07,.06,g,rx=0,ry=pi/2)
        for i,a in enumerate(arme): k=1 if i==0 else -1; tube([(k*.2,0,.34),(k*.32,-.08,.3),a],.032,g); ball(*a,.05,m,seg=12)
def umschlag(x,y,z,rot=0,c=WH,s=1,rx=0):
    with grp(x,y,z,rot,s) as g: g.rotation_euler=(rx,0,rot); box(0,0,0,.4,.05,.27,mat(c,.7),.01); tube([(-.18,-.032,.26),(0,-.034,.12),(.18,-.032,.26)],.011,mat('#8b8069',.8),res=1)
def fenster_abend(x,z,w,h):
    T=RT; box(x,T-.02,z,w,.03,h,mat('#5a78a8',.5,.7),0); poly([(x-w/2,z),(x+w/2,z),(x+w/2,z+h*.35),(x+w*.2,z+h*.5),(x-w*.1,z+h*.34),(x-w*.3,z+h*.45),(x-w/2,z+h*.3)],T-.05,.01,mat('#26466a',.8))
    f=mat(WH,.5); [box(x+k*w/2,T-.08,z-.05,.07,.09,h+.1,f) for k in(-1,0,1)]; [box(x,T-.08,q,w+.07,.09,.07,f) for q in(z-.05,z+h)]; box(x,T-.18,z-.1,w+.25,.3,.06,f,.01)
def z_beratung():
    raumhuelle('b','#6f9c8c','#a8632f'); T=RT; fenster_abend(-1.05,1.15,1.7,1.35)
    box(.1,1.45,.055,3.0,1.9,.015,mat('#c4552f',.95,bump=.4,scale=50),.005)
    cyl(.1,1.35,.05,.32,.04,mat(N1,.5)); cyl(.1,1.35,.05,.05,.66,mat(N1,.5)); cyl(.1,1.35,.7,.62,.06,mat(HO,.5),bev=.02,seg=48)
    stuhl(-.95,1.5,.05,-.9,TE); figur(-.95,1.5,.05,.95,pose='sitz',s=1.04,**PA); stuhl(1.15,1.5,.05,.9,AM); 
    def b1(): figur(1.15,1.5,.05,-.95,pose='sitz',s=1.04,meld=.42*ph(.1,.35)*(1-.5*ph(.6,.9)),**PE)
    beweg(b1)
    figur(.2,T-.85,.05,.0,pose='halt',s=1.12,**PD)
    for a,c in((-.28,BR),(.42,TE)): cyl(.1+a,1.2,.76,.055,.11,mat(c,.4))
    papier(.12,1.2,.765,.2); papier(.02,1.35,.765,-.3)
    bild(1.45,T-.05,1.5,.85,.95,AL); pflanze(-2.0,T-.5,.05,1.8); haengelampe(.1,1.5,RH-.05,.55,BR); pflanze(2.02,T-.55,.05,1.5,'#3c8a5c',WH)
def z_gestaltung():
    raumhuelle('g','#dfa94f','#8f5a30'); T=RT; Y=T-.14
    tafel(-.35,T-.08,.95,3.1,1.6)
    box(-1.3,Y,1.15,.95,.03,1.25,mat('#f3ead6',.7),.02); box(-1.3,Y-.02,2.2,.95,.03,.14,mat(TE,.6),.02); [box(-1.3,Y-.02,1.32+i*.15,.7-.12*i,.02,.05,mat('#b5a88c',.7),.01) for i in range(2)]
    def b1():
        u=ph(.1,.5); box(-1.3,Y-.03-.35*(1-u),1.68+.25*(1-u),.8,.03,.44,mat(AM,.6),.03,ry=.12*(1-u))
        v=.12*(1-u); figur(-.38,T-1.15,.05,-.25,pose='zeigl',s=1.12,hand=(-.05-v,.0+v*1.2),**PC)
        for i,c in enumerate((BR,TE,AL,N3)):
            f=ph(.5+i*.08,.62+i*.08); f+=.3*math.sin(pi*f)
            if f>.05: cyl(.25+i*.27,Y,2.2,.1*f,.03,mat(c,.6),rx=pi/2)
    beweg(b1)
    box(.42,Y,1.2,.62,.03,.72,mat('#a9d3c8',.7),.02); box(.95,Y,1.2,.3,.03,.72,mat('#f0b9a4',.7),.02)
    # Zeichentisch
    with grp(1.35,1.3,.05,-.12):
        [box(k*.62,.05,0,.07,.5,.78,mat(HD,.6),.01) for k in(-1,1)]; box(0,0,.8,1.6,.85,.05,mat('#e2b877',.5),.02,rx=.2); box(-.1,-.05,.86,.8,.5,.01,mat(WH,.7),0,rx=.2); box(-.3,-.02,.88,.28,.2,.01,mat(TE,.7),0,rx=.2); box(.1,-.02,.88,.35,.2,.01,mat(AL,.7),0,rx=.2)
        [tube([(.52+i*.05,.1,.95),(.54+i*.05,-.12,.91)],.014,mat((BR,TE,AM)[i],.5)) for i in range(3)]
    figur(1.42,1.98,.05,-.1,pose='arbeit',s=1.1,schuerze=TD,**PD); haengelampe(-.8,1.6,RH-.05,.4,TE); haengelampe(1.3,1.5,RH-.05,.4,TE); pflanze(-2.05,T-.45,.05,1.6)
    with grp(-1.75,1.35,.05,.35): cyl(0,0,0,.2,.45,mat(BR,.6),.24); [cyl(-.08+i*.055,(-1)**i*.05,.1,.035,.75+.08*(i%3),mat((WH,AL,'#a9d3c8',CR)[i%4],.7)) for i in range(4)]
def z_entwicklung():
    raumhuelle('e','#3c68a6','#7f4a2a'); T=RT; Y=T-.13
    box(0,T-.08,1.12,3.5,.06,1.62,mat('#0b131c',.35,coat=.3),.04); box(0,T-.12,1.18,3.38,.01,1.5,mat('#13263c',.5,.5),0)
    def b1():
        R=random.Random(4)
        for i in range(7):
            x=-1.5+(.0,.14,.28,.28,.14,.14,0)[i]; f=ph(.05+i*.09,.16+i*.09)
            for w,c in((R.uniform(.2,.4),AM),(R.uniform(.25,.5),'#a9d3c8'),(R.uniform(.12,.3),'#f0b9a4')):
                if f>.04: box(x+w*f/2,Y-.01,2.47-i*.18,w*f,.01,.055,mat(c,.5,1.4),.01)
                x+=w+.07
        u=ph(.3,.85); box(.95,Y,1.3,1.2,.012,1.2,mat('#f7efdd',.5,.75),.02); box(.95,Y-.01,2.36,1.2,.01,.14,mat(TE,.5,.6),0)
        if u>.05: box(.95-.52+.52*u,Y-.012,1.84,1.04*u,.01,.42,mat(AM,.5,.8),.02)
        for i,c in enumerate((BR,'#86bdb3',TE)):
            g=ph(.6+i*.09,.72+i*.09)
            if g>.05: box(.58+i*.37,Y-.012,1.4,.31*g,.01,.34*g,mat(c,.5,.7),.02)
    beweg(b1)
    tisch(0,1.25,.05,4.0,.85,.8,HO)
    for x,p_ in((-1.15,PB),(1.2,PF)): stuhl(x,1.95,.05,0,AM); figur(x,1.88,.05,.1 if x<0 else -.1,pose='tippsitz',s=1.1,**p_); laptop(x+.02,1.12,.85,pi+(.12 if x<0 else -.12))
    cyl(-.35,1.1,.85,.06,.12,mat(BR,.4)); papier(.2,1.15,.86,.3); papier(.32,1.1,.865,-.15); katze(.05,1.45,.86,.2,'#e8952b',.85,sitz=False); pflanze(2.05,T-.5,.05,1.5); haengelampe(-1.15,1.5,RH-.05,.35,AM); haengelampe(1.2,1.5,RH-.05,.35,AM)
def z_agenten():
    raumhuelle('a','#256a68','#8a4f2a'); T=RT
    box(0,1.45,.62,4.3,.75,.1,mat(HO,.5),.03); [box(k*1.9,1.45,.05,.1,.6,.58,mat(HD,.6),.01) for k in(-1,1)]; box(0,1.08,.3,4.0,.05,.3,mat('#d9a565',.6),.02)
    # Regal mit Fächern
    h=mat(HD,.6); [box(0,T-.22,1.5+i*.55,3.6,.36,.05,h,.01) for i in range(3)]; [box(-1.8+i*.9,T-.22,1.5,.05,.36,1.12,h,.01) for i in range(5)]; R=random.Random(6)
    for i in range(4):
        for j in range(2):
            x=-1.35+i*.9; [box(x-.28+k*.13,T-.22,1.55+j*.55,.1,.26,.26+.05*((k*3+i+j)%4),mat((BR,AM,CR,'#86bdb3',N3)[(i+2*j+k)%5],.7),.008) for k in range(5) if (i+j+k)%6]
    def b1():
        W_=(-1.55,-.52,.52,1.55); FL_=('#ffd27a','#9fe3d2','#ffb59a','#ffd27a')
        for i,x in enumerate(W_):
            n=.05*math.sin(lib.T_*4*2*pi+i*1.7); arme=((.3,-.3,.2+n*.6),(-.3,-.3,.2-n*.6)); roboter(x,1.6,.72,(.12,-.1,.1,-.12)[i],1.12,(WH,'#d9e6dd','#f3dcc8',WH)[i],FL_[i],arme,.10+n*.8)
        # Umschläge wandern von Platz zu Platz und liegen am Ende geordnet
        for i in range(3):
            u=ph(.1+i*.28,.36+i*.28); x=W_[i]+.5+u*.0; a=W_[i]; b=W_[i+1]; umschlag(a+(b-a)*u if i<2 else a+(b-a)*u,1.16,.73+.32*math.sin(pi*u),0,(CR,AL,'#a9d3c8')[i],.8,-1.25)
    beweg(b1)
    with grp(-1.95,1.2,.72): cyl(0,0,0,.1,.03,mat(AM,.3,metal=.8)); tube([(0,0,0),(-.02,0,.4),(.16,-.03,.55)],.014,mat(AM,.3,metal=.8)); kappe(.2,-.04,.46,.12,mat(BR,.4),0,(1,1,.9)); licht(.2,-.05,.44,8,r=.05)
    haengelampe(-1.0,1.5,RH-.05,.28,AM); haengelampe(1.0,1.5,RH-.05,.28,AM); pflanze(-2.08,T-.45,.05,1.3); pflanze(2.08,T-.45,.05,1.5,'#3c8a5c')
def z_automatik():
    raumhuelle('m','#c4623f','#5d4a44'); T=RT; Y=T-.12
    # Schaubild: ein Ablauf aus vier Stationen
    tafel(.15,T-.08,1.15,3.1,1.45,HD); P_=[(-1.0,2.2,TE),(-.25,1.7,AM),(.55,2.2,BR),(1.3,1.85,TE)]
    def b1():
        for i,(x,z,c) in enumerate(P_):
            f=ph(.05+i*.2,.17+i*.2); f+=.3*math.sin(pi*f)
            if f>.05: box(x,Y-.04,z-.17*f,.5*f,.04,.34*f,mat(c,.5),.06)
            if i:
                a=P_[i-1]; g=ph(-.05+i*.2,.08+i*.2); 
                if g>.05: tube([(a[0]+.25,Y-.03,a[1]),(a[0]+.25+(x-a[0]-.5)*g*.5,Y-.03,a[1]+(z-a[1])*g*.5),(a[0]+.25+(x-a[0]-.5)*g,Y-.03,a[1]+(z-a[1])*g)],.02,mat(N1,.5))
        if ph(.8,.92)>.05: haken(1.3,Y-.08,1.85,.11*ph(.8,.92),WH)
        w=.12*math.sin(pi*ph(.0,.3))+.08*math.sin(pi*ph(.4,.8)); figur(-1.5,T-1.25,.05,.4,pose='zeig',s=1.12,hand=(-w,-.05+w*.5),**PE)
    beweg(b1)
    tisch(.75,1.3,.05,2.5,.85,.8,HO)
    with grp(.95,1.3,.85): # kleine Maschine auf dem Tisch
        t=mat(TE,.35,coat=.8); box(0,0,0,.8,.5,.46,t,.07); box(-.08,-.255,.12,.4,.03,.22,mat('#0b141d',.2,coat=1),.02); tube([(-.24,-.28,.2),(-.14,-.28,.2),(-.08,-.28,.29),(-.02,-.28,.14),(.04,-.28,.22),(.1,-.28,.22)],.01,mat('#ffd27a',.3,7),res=2); [ball(.27,-.26,.3-i*.11,.034,mat(c,.3,3),seg=12) for i,c in enumerate(('#ffb03a','#7fe0c8'))]
    figur(1.6,1.95,.05,-.2,pose='arbeit',s=1.1,schuerze='#e8c79a',**PC); umschlag(-.12,1.22,.86,0,CR,.75,-1.3); umschlag(.12,1.18,.88,.25,AL,.75,-1.3)
    roboter(-2.0,1.05,.05,.5,.95,WH,'#9fe3d2'); haengelampe(-.9,1.5,RH-.05,.32,TE); haengelampe(1.1,1.5,RH-.05,.32,TE)
def z_pruefung():
    raumhuelle('p','#4b86ad','#a8632f'); T=RT; Y=T-.12
    tafel(-.95,T-.08,1.1,1.9,1.5)
    def b1():
        for i in range(4):
            f=ph(.12+i*.17,.24+i*.17); f+=.35*math.sin(pi*f); z=2.35-i*.32; strich(-1.45,Y,z,(1.1,.85,1.2,.95)[i])
            if f>.05: haken(-1.68,Y-.02,z,.095*f,TE)
        s_=math.sin(pi*ph(.2,.4))+math.sin(pi*ph(.5,.7)); figur(-.75,1.95,.05,.0,pose='arbeit',s=1.12,**PA)
        with grp(-.53,1.33,1.13-.25*s_): cyl(0,0,.0,.085,.05,mat(BR,.4),bev=.01); cyl(0,0,.05,.03,.13,mat(HD,.5)); ball(0,0,.21,.055,mat(HD,.5),seg=12)
        for i in range(3):
            h_=ph(.3+i*.2,.45+i*.2); box(.98+i*.32,Y-.03,1.5,.2,.02,.12+(.22+.2*i)*h_,mat((AL,AM,TE)[i],.6,.3),.02)
    beweg(b1)
    tafel(1.3,T-.08,1.35,1.15,1.05); strich(.85,Y-.02,1.47,.9,N1,.012)
    tisch(-.65,1.3,.05,1.9,.85,.8,HO); papier(-.6,1.28,.86,.05); papier(-.2,1.2,.86,-.1); box(-1.25,1.3,.85,.42,.32,.05,mat(HD,.6),.01); [box(-1.25,1.3,.9+i*.025,.34,.26,.02,mat((WH,CR,'#a9d3c8')[i%3],.8),.004,rot=.06*i) for i in range(4)]
    with grp(.1,1.4,.85): cyl(0,0,0,.1,.03,mat(AM,.3,metal=.8)); tube([(0,0,0),(.05,0,.36),(-.14,-.03,.52)],.016,mat(AM,.3,metal=.8)); kappe(-.18,-.04,.42,.14,mat(TE,.4),0,(1,1,.9)); licht(-.18,-.05,.4,10,r=.05)
    figur(1.35,T-1.35,.05,-.3,pose='halt',s=1.14,**PB); roboter(-2.0,1.0,.05,.55,.95,WH,'#ffd27a',((.2,-.34,.34),(-.2,-.34,.34))); 
    with grp(-2.0,1.0,.05,.55): umschlag(0,-.36,.24,0,CR,.8)
    pflanze(2.02,T-.5,.05,1.7); haengelampe(-.7,1.5,RH-.05,.38,AM); haengelampe(1.3,1.5,RH-.05,.38,AM)
if __name__=='__main__':
    koll('m'); q=sys.argv[-1]; klein='klein' in sys.argv; f=.45 if klein else 1; FILM=os.environ.get('FILM'); F=lambda a:int(a*f)
    w=abend(.4,2500,.34); boden(); W_=putz('#efe4cc'); box(0,RT/2,.23,RW+.5,RT+.4,.22,W_,.02); box(0,RT/2,.45+RH-.02,RW+.5,RT+.4,.22,W_,.02); [box(s*(RW/2+.14),RT/2,.23,.22,RT+.4,RH+.4,W_,.02) for s in(-1,1)]
    lib.ZIEL=lib.RAUM=q
    with grp(0,0,.45): globals()['z_'+q](); licht(0,1.25,RH-.25,150 if q in('entwicklung','agenten','pruefung') else 128,'#ffd8a2',typ='AREA',size=3.4,sy=1.8)
    cz=.45+1.5-.06; d=8.2; dx=-.5; kamera((dx,-d,cz+.25),(dx,0,cz+.25),36*d/4.72,(-dx/4.72,-.25/4.72),dof=d+1.9,blende=.9)
    if FILM:
        einst(1006,646,72,True,w,.42); os.makedirs('out/film',exist_ok=True)
        for i in ([int(x) for x in FILM.split(',')] if ',' in FILM else range(36)): lib.stelle(i/35); render(f'out/film/w-{q}_{i:02d}.png')
    else: lib.stelle(1.); paket('w-'+q,F(1680),F(1080),24 if klein else 150,w,.42,was='lit' if klein else 'lit dark')
