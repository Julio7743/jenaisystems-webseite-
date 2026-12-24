"Branchenseiten: Fertigung, Anfrage mit Zeichnung, Ladenzeile, Salon. blender -b -P branchen.py -- [klein] <halle|zeichnung|zeile|zeile-laden|zeile-cafe|zeile-salon|salon>, mit FILM=1 je 36 Einzelbilder"
import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
from runde9 import umschlag,fenster_abend
import lib
ST='#b9c2ca'; SD='#7d8a97'
def stahl(c=ST,r=.28): return mat(c,r,metal=.85)
def huelle(W,Hh,T,wandf,bodenf,fliesen=.6):
    w=putz(wandf); box(0,T,0,W,.06,Hh,w,0); [box(s*W/2,T/2,0,.05,T,Hh,w,0) for s in(-1,1)]; box(0,T/2,Hh-.03,W,T,.04,mat('#e9dcc0',.9),0)
    q=[Matrix.Translation((-W/2+(i+.5)*fliesen,(j+.5)*fliesen,.02))@Matrix.Diagonal((fliesen*.985,fliesen*.985,.06,1)) for i in range(int(W/fliesen+.99)) for j in range(int(T/fliesen+.99))]
    viele(q,mat(bodenf,.5,var=.08,coat=.15),.006); box(0,T-.05,.05,W,.04,.16,mat(WH,.6),.01)
def rahmenhaus(W,Hh,T):
    m=putz('#efe4cc'); box(0,T/2,-.22,W+.5,T+.4,.22,m,.02); box(0,T/2,Hh-.02,W+.5,T+.4,.22,m,.02); [box(s*(W/2+.14),T/2,-.22,.22,T+.4,Hh+.4,m,.02) for s in(-1,1)]
def zahnrad(x,y,z,r,m,d=.08,n=14,rx=pi/2,dreh=0):
    with grp(x,y,z) as g:
        g.rotation_euler=(rx,0,0) if rx else (0,0,dreh); cyl(0,0,-d/2,r*.86,d,m,seg=40,bev=.006); viele([Matrix.Rotation(i*2*pi/n+dreh,4,'Z')@Matrix.Translation((r*.92,0,0))@Matrix.Diagonal((r*.26,r*.2,d,1)) for i in range(n)],m,.005); cyl(0,0,-d/2-.012,r*.34,d+.024,mat(SD,.35,metal=.8),seg=28); cyl(0,0,-d/2-.02,r*.16,d+.04,mat(N1,.6),seg=20)
def flansch(x,y,z,r,m):
    cyl(x,y,z,r,.05,m,seg=48,bev=.008); cyl(x,y,z+.05,r*.5,.13,m,seg=40,bev=.008); cyl(x,y,z+.172,r*.32,.012,mat(N1,.6),seg=28); [cyl(x+r*.75*math.cos(a),y+r*.75*math.sin(a),z+.046,r*.09,.008,mat(N1,.6),seg=12) for a in[i*pi/3 for i in range(6)]]
def zeichnung(x,y,z,w,h,grund='#f7f1e2',tinte='#27496d',e=.18):
    "Technische Zeichnung eines erfundenen Flanschs, Blatt steht senkrecht"
    box(x,y,z,w,.02,h,mat(grund,.7,e),.004); t=mat(tinte,.6); Y=y-.016; r=h*.27; cx,cz=x-w*.2,z+h*.55; l=.0055*h/.9+.002
    ring=lambda a,b,q,d=l: tube([(a+q*math.cos(i*pi/12),Y,b+q*math.sin(i*pi/12)) for i in range(24)],d,t,True,3)
    ring(cx,cz,r,l*1.5); ring(cx,cz,r*.5); ring(cx,cz,r*.3); [ring(cx+r*.76*math.cos(a),cz+r*.76*math.sin(a),r*.1) for a in[i*pi/3 for i in range(6)]]
    g=lambda *p,d=l: tube([(a,Y,b) for a,b in p],d,t,res=1); g((cx-r*1.25,cz),(cx+r*1.25,cz),d=l*.6); g((cx,cz-r*1.25),(cx,cz+r*1.25),d=l*.6)
    sx=x+w*.27; g((sx-r*.2,cz-r),(sx-r*.2,cz+r),(sx+.0,cz+r),(sx,cz+r*.5),(sx+r*.55,cz+r*.5),(sx+r*.55,cz-r*.5),(sx,cz-r*.5),(sx,cz-r),(sx-r*.2,cz-r),d=l*1.3)
    u=cz-r*1.45; g((cx-r,u),(cx+r,u),d=l*.7); [g((cx+k*r,u-r*.12),(cx+k*r,cz),d=l*.45) for k in(-1,1)]; ro=mat(BR,.6); tube([(sx+r*.8,Y,cz-r*.5),(sx+r*.8,Y,cz+r*.5)],l,ro); [tube([(sx+r*.7,Y,cz+k*r*.5),(sx+r*.9,Y,cz+k*r*.5)],l,ro) for k in(-1,1)]
    k=h*.035; g((x-w/2+k,z+k),(x+w/2-k,z+k),(x+w/2-k,z+h-k),(x-w/2+k,z+h-k),(x-w/2+k,z+k),d=l*.6); g((x+w*.12,z+k),(x+w*.12,z+h*.14),(x+w/2-k,z+h*.14),d=l*.6); [g((x+w*.15,z+h*(.065+i*.04)),(x+w*(.4-.09*i),z+h*(.065+i*.04)),d=l*.8) for i in range(2)]
def gehoerschutz(x,y,z,rot,s,c=BR):
    with grp(x,y,z,rot,s): K=1.6; tube([(-.225,0,K+.02),(-.2,0,K+.19),(0,0,K+.275),(.2,0,K+.19),(.225,0,K+.02)],.016,mat(N1,.5)); [ball(k*.226,0,K-.01,.075,mat(c,.4,coat=.5),(.55,.95,1.15),16) for k in(-1,1)]
def ordner(x0,x1,y,z,rnd=1,tief=.28,hoch=.36):
    R=random.Random(rnd); x=x0
    while x<x1-.08:
        b=R.uniform(.075,.115); c=R.choice([TE,BR,CR,N3,'#86bdb3',AM]); h=hoch*R.uniform(.9,1); box(x+b/2,y,z,b*.93,tief,h,mat(c,.7),.008); box(x+b/2,y-tief/2-.004,z+h*.52,b*.55,.008,h*.3,mat(WH,.7),0); cyl(x+b/2,y-tief/2-.006,z+h*.2,.016,.008,mat(N1,.5),seg=12,rx=pi/2); x+=b+(.05 if R.random()<.12 else 0)
def tasse(x,y,z,c=WH,s=1): cyl(x,y,z,.1*s,.012*s,mat(c,.4),seg=24); cyl(x,y,z+.012*s,.045*s,.085*s,mat(c,.35,coat=.4),.062*s,seg=24); cyl(x,y,z+.086*s,.05*s,.006*s,mat('#5a3420',.4),seg=20); tube([(x+.055*s,y,z+.075*s),(x+.1*s,y,z+.055*s),(x+.052*s,y,z+.03*s)],.009*s,mat(c,.35))
def handy(x,y,z,rot=0,rx=0,c='#bfe6dc',e=2.4,s=1):
    with grp(x,y,z,rot,s) as g: g.rotation_euler=(rx,0,rot); box(0,0,0,.15,.018,.28,mat(N1,.3,coat=.5),.012); box(0,-.011,.015,.128,.004,.25,mat(c,.4,e),0)
def maschine(x,y,z):
    "Bearbeitungszentrum, frei erfunden: Front bei y"
    with grp(x,y,z):
        k=mat('#ebe4d3',.4,coat=.5); d=mat('#1f5a58',.4,coat=.5); n=mat(N1,.5)
        box(0,.75,0,2.5,1.5,.24,n,.03); box(0,.75,.2,2.5,1.5,.62,d,.05); box(0,1.32,.8,2.5,.36,1.45,k,.04); [box(a,.66,.8,b,1.3,1.45,k,.04) for a,b in((-1.13,.24),(.98,.54))]; box(0,.75,2.2,2.5,1.5,.26,k,.05); box(0,-.005,2.27,2.42,.02,.09,mat(AM,.5),.005)
        box(-.14,1.12,.82,1.74,.03,1.4,mat('#c9bfa6',.6,.12),0); box(-.14,.6,.8,1.74,1.1,.05,stahl(SD,.4),0); licht(-.14,.45,2.1,20,'#ffe2b0',r=.12)
        def b1():
            t=lib.T_; u=.5-.5*math.cos(t*2*pi); X=-.14+.3*math.sin(t*4*pi)*(1-ph(.85,1)); Z=.13*u
            box(-.14,.62,.86,1.0,.5,.1,stahl('#8d99a5'),.01); box(-.14,.62,.96,.5,.34,.05,stahl(SD),.01); flansch(-.14,.6,1.01,.2,stahl('#d3dade',.22))
            box(X,.8,1.78-Z,.42,.42,.5,k,.04); cyl(X,.62,1.6-Z,.11,.28,stahl(SD),seg=28); cyl(X,.62,1.46-Z,.065,.16,stahl(),.085,seg=24); cyl(X,.62,1.26-Z,.026,.22,mat(AM,.3,metal=.8),seg=16)
            [ball(X+.1*math.cos(i*2.4+t*20),.55+.08*math.sin(i*1.7),1.24-Z+.05*(i%4)*.6,.011,mat('#ffcf7a',.3,7),seg=6) for i in range(9) if .06<t<.84]
            gr=.06<t<.9; [cyl(1.0,.9,2.46+i*.13,.06,.12,mat(c,.35,e),seg=20) for i,(c,e) in enumerate((('#58b08c',3.5 if gr or t>=.9 else .3),('#e6a23c',.35),('#b8452f',.3)))]
        beweg(b1)
        cyl(1.0,.9,2.44,.075,.03,n); [box(-.14+s*.9,-.02,.84,.07,.06,1.38,d,.01) for s in(-1,1)]; [box(-.14,-.02,q,1.87,.06,.07,d,.01) for q in(.82,2.17)]; tube([(.62,-.07,1.2),(.62,-.13,1.25),(.62,-.13,1.75),(.62,-.07,1.8)],.02,stahl())
        # Bedienfeld
        box(1.0,-.05,1.2,.42,.09,.82,n,.03); box(1.0,-.1,1.6,.34,.01,.34,mat('#173a4a',.4,.8),0); tube([(.9,-.108,1.68),(.95,-.108,1.8),(1.02,-.108,1.7),(1.1,-.108,1.86)],.008,mat('#9fe3d2',.4,4),res=2); [ball(.88+i*.08,-.1,1.5-j*.08,.024,mat((BR,AM,WH,TL)[(i+j)%4],.4),(1,.5,1),10) for i in range(4) for j in range(3)]; cyl(1.13,-.13,1.25,.035,.05,mat('#c23b2a',.4),rx=pi/2,seg=16)
def kopfband(): pass
# ---------- 1. Fertigungshalle ----------
HW,HH,HT=6.3,3.95,4.4
def z_halle():
    W,Hh,T=HW,HH,HT; huelle(W,Hh,T,'#6f8f98','#a39c90',.7)
    # Fensterband, dahinter der Abendhimmel
    f=mat('#24414a',.5); X0,X1,Z0,Z1=-2.75,2.6,2.92,3.68; box((X0+X1)/2,T-.02,Z0,X1-X0,.03,Z1-Z0,mat('#8a93b8',.5,.8),0); poly([(X0,Z0),(X1,Z0),(X1,Z0+.22),(1.6,Z0+.3),(.6,Z0+.14),(-.6,Z0+.34),(-1.7,Z0+.18),(X0,Z0+.28)],T-.05,.01,mat('#3d5878',.8)); [box(X0+(X1-X0)*i/8,T-.07,Z0-.03,.05,.07,Z1-Z0+.06,f,.006) for i in range(9)]; [box((X0+X1)/2,T-.07,q,X1-X0+.05,.07,.05,f,.006) for q in(Z0-.03,(Z0+Z1)/2,Z1)]
    # Kran mit Zahnrad am Haken
    ga=mat('#e2a13a',.4,coat=.5); box(0,2.15,Hh-.42,W,.2,.1,ga,.01); box(0,2.15,Hh-.22,W,.2,.08,ga,.01); box(0,2.15,Hh-.36,W,.06,.18,ga,0); box(.02,2.15,Hh-.62,.5,.34,.22,mat(N2,.5),.03)
    def k1():
        w=.05*math.sin(lib.T_*2*pi*2)*(1-lib.T_)
        with grp(.02,2.15,Hh-.22) as g: g.rotation_euler=(0,w,0); [tube([(k*.05,0,-.4),(k*.03,0,-.52)],.01,mat(N1)) for k in(-1,1)]; box(0,0,-.66,.14,.1,.16,ga,.03); tube([(0,0,-.66),(0,0,-.74),(.07,0,-.82),(0,0,-.88),(-.06,0,-.82)],.018,stahl()); zahnrad(0,0,-1.12,.27,stahl('#c7ced4',.25),.1,16)
    beweg(k1)
    maschine(1.55,T-1.62,.05)
    # Ordnerregal
    h=mat(HD,.6); sx=-2.2; [box(sx,T-.24,.1+i*.56,1.55,.4,.05,h,.01) for i in range(5)]; [box(sx+k*.775,T-.24,.05,.05,.4,2.34,h,.01) for k in(-1,1)]
    for i in range(4): ordner(sx-.73,sx+(.72 if i!=1 else .2),T-.24,.15+i*.56,rnd=i+3,hoch=.42)
    zahnrad(sx+.5,T-.3,.93,.17,stahl(),.07,12); [cyl(sx-.5+i*.3,T-.24,2.39,.09,.2+.06*i,mat((AM,TE,BR)[i],.5),seg=24,bev=.01) for i in range(3)]
    # Zeichnung an der Wand
    box(-.5,T-.06,1.22,1.42,.04,1.08,mat(HO,.6),.015); zeichnung(-.5,T-.1,1.27,1.32,.98,e=.3); [ball(-.5+a*.6,T-.125,2.2,.022,mat(BR,.4),seg=10) for a in(-1,1)]
    def k2(): figur(-1.42,T-1.3,.05,.1,pose='zeig',s=1.14,hand=(-.03+.04*math.sin(lib.T_*6*pi)*(1-lib.T_),-.12+.05*math.sin(lib.T_*4*pi)*(1-lib.T_)),**{**PA,'hemd':'#d08f34'})
    beweg(k2)
    # Werkbank vorn mit Schraubstock und Teilen
    bx,by=.18,1.35; box(bx,by,.82,2.5,.85,.09,mat(HO,.55,bump=.15,scale=5),.02); [box(bx+k*1.12,by,.05,.1,.7,.78,mat('#24414a',.5),.01) for k in(-1,1)]; box(bx,by+.1,.3,2.16,.55,.05,mat('#24414a',.5),.01); [cyl(bx-.75+i*.13,by+.02,.42+.0*(i%2),.052,.9,stahl(('#c7ced4','#9aa6b0')[i%2]),seg=20,ry=pi/2) for i in range(1)]
    for i in range(3): box(bx+.1+i*.36,by+.05,.35,.3,.4,.2,mat((TE,BR,AM)[i],.6),.02)
    with grp(bx-.98,by-.08,.91): b=mat('#1f5a58',.4,coat=.4); box(0,0,0,.3,.3,.07,b,.02); box(-.07,0,.07,.14,.26,.2,b,.02); box(.13,0,.09,.1,.26,.18,b,.02); [box(q,0,.21,.025,.26,.08,stahl(),.004) for q in(.012,.07)]; tube([(.18,0,.16),(.34,0,.16)],.02,stahl()); tube([(.33,0,.05),(.33,0,.27)],.012,stahl()); cyl(.041,0,.2,.03,.34,stahl('#d3dade',.2),seg=20)
    flansch(bx+.1,by-.18,.91,.17,stahl('#d3dade',.22)); flansch(bx+.5,by-.05,.91,.13,stahl('#c7ced4',.25)); zahnrad(bx+.92,by-.2,.95,.17,stahl('#c7ced4',.25),.08,14,rx=0); cyl(bx+.98,by+.14,.91,.05,.3,stahl('#d9b36a',.25),seg=24,bev=.006); cyl(bx+.82,by+.18,.91,.05,.2,stahl('#d9b36a',.25),seg=24,bev=.006); box(bx-.42,by-.12,.912,.5,.36,.008,mat('#f7f1e2',.8),0,rot=.18); [tube([(bx-.58,by-.2+i*.07,.925),(bx-.3,by-.15+i*.07,.925)],.005,mat('#27496d')) for i in range(3)]
    P2={**PE,'hemd':'#2f6f6a','schuerze':'#24414a'}
    def k3(): u=.05*math.sin(lib.T_*8*pi)*(1-lib.T_); figur(bx+.38,by+.62,.05,-.12,pose='arbeit',s=1.16,kopf=(-.05+u,.16,0),bart=True,**P2)
    beweg(k3); gehoerschutz(bx+.38,by+.62,.05,-.12,1.16)
    # Material und Katze
    for i,(q,z_) in enumerate(((0,0),(.2,0),(.4,0),(.1,.17),(.3,.17))): cyl(-2.55+q,.35,.15+z_-.55+.0,.095,1.5,stahl(('#c7ced4','#b8a077','#9aa6b0')[i%3],.3),seg=24,rx=pi/2).location=(-2.6+q,1.25,.17+z_)
    katze(2.35,1.0,.05,-.45,s=1.12); pflanze(2.85,1.9,.05,1.5); 
    haengelampe(-1.5,2.7,Hh-.05,.5,BR); haengelampe(1.55,1.9,Hh-.05,.55,BR); licht(-1.4,1.9,Hh-.9,26,r=.2); licht(.2,-.6,2.9,30,'#ffd8a2',r=.6)
# ---------- 2. Anfrage mit Zeichnung ----------
def z_zeichnung():
    raumhuelle('zb','#4f7391','#7f4a2a'); T=RT; Y=T-.13
    tafel(-.42,T-.08,.98,3.35,1.62,HD); zeichnung(-1.22,Y,1.2,1.42,1.28,'#f7f0e0',e=.4)
    P_=[(2.36,1),(2.03,1),(1.7,1),(1.37,0)]
    def b1():
        for i,(z,ja) in enumerate(P_):
            a=ph(.08+i*.2,.2+i*.2); b=ph(.17+i*.2,.28+i*.2); b+=.35*math.sin(pi*b)
            if a>.05: tube([(-.5,Y-.03,2.12-.17*i),(-.5+.42*a*.5,Y-.03,2.12-.17*i+(z-2.12+.17*i)*a*.5),(-.5+.42*a,Y-.03,2.12-.17*i+(z-2.12+.17*i)*a)],.011,mat(TE if ja else AM,.5)); ball(-.5,Y-.03,2.12-.17*i,.028,mat(TE if ja else AM,.5),seg=10)
            if a>.3: box(.5,Y,z-.11,1.0,.03,.24,mat(('#dbe9e2','#dbe9e2','#dbe9e2','#fbdfae')[i],.7),.03); box(.42,Y-.02,z-.015,(.42,.5,.36,.46)[i]*a,.02,.05,mat('#6d7a80',.7),.01)
            if b>.05:
                if ja: haken(.84,Y-.045,z+.01,.062*b,TE)
                else: q=mat('#b8650f',.5); s=b; tube([(.79,Y-.045,z+.05*s),(.81,Y-.045,z+.085*s),(.85,Y-.045,z+.085*s),(.865,Y-.045,z+.04*s),(.83,Y-.045,z+.01*s),(.828,Y-.045,z-.025*s)],.014*s,q); ball(.828,Y-.045,z-.07*s,.018*s,q,seg=10)
        w=ph(.7,.95); figur(1.7,T-1.2,.05,-.35,pose='zeigl',s=1.12,hand=(-.02-.05*w,-.2+.1*w),**PD)
    beweg(b1)
    tisch(-.75,1.3,.05,2.3,.85,.8,HO); laptop(-.72,1.16,.85,pi-.08); stuhl(-.72,2.0,.05,0,TE); figur(-.72,1.92,.05,.05,pose='tippsitz',s=1.1,**{**PE,'hemd':'#2f6f6a'}); flansch(-1.42,1.12,.85,.16,stahl('#d3dade',.22)); zahnrad(-.12,1.1,.89,.14,stahl(),.07,12,rx=0); tasse(-1.12,1.0,.85,AM); [box(.2,1.35,.85+i*.045,.34,.44,.04,mat((TE,CR,BR)[i],.7),.008,rot=.08*i) for i in range(3)]
    katze(1.15,.75,.05,.35,'#8d8f96',1.05); pflanze(-2.05,T-.5,.05,1.7); haengelampe(-.75,1.5,RH-.05,.3,AM); haengelampe(1.3,1.5,RH-.05,.3,AM)
# ---------- 3. Ladenzeile ----------
def geschaeft(x,wf,mk,dach,innen,auslage,zeichen,tuer=1,rahmen=TD,ax=1.6,an=(1,1),bl=(1,1)):
    "3,7 breit, Front bei y=0. tuer=1 rechts, -1 links"
    with grp(x,0,0):
        W=putz(wf); b=1.85; tx=tuer*1.2; fx=-tuer*.55; fl=mat(rahmen,.4,coat=.6)
        wand(-b,b,.2,3.15,0,.28,[(fx,.78,2.15,1.85),(tx,.2,1.02,2.4)],W); wand(-b,b,3.15,6.2,0,.28,[(k,3.95,.95,1.5) for k in(-.85,.85)],W); [box(k*(b-.1),2.0,.2,.2,3.6,6,W,0) for k in(-1,1)]; box(0,3.7,.2,3.6,.2,6,W,0); box(0,2,0,3.72,4,.21,mat('#8d8574',.9,bump=.4),.02); box(0,2,3.05,3.4,3.6,.12,mat(HO,.7),0)
        ziegel(0,2,6.2,4.0,4.1,2.3,mat(dach,.6,var=.22)); poly([(-b,6.2),(b,6.2),(0,8.4)],0,.25,W); box(0,-.05,3.2,3.74,.17,.15,mat(MI,.7),.03)
        for i,k in enumerate((-.85,.85)): fenster(k+.004*x,.08,4.0,.84,1.38,an=an[i],blumen=bool(bl[i]))
        for q in(fx-1.08,fx+1.08): box(q,-.03,.75,.1,.18,1.9,fl)
        for q in(.72,2.58): box(fx,-.03,q,2.26,.18,.11,fl)
        box(fx,-.12,.66,2.4,.36,.09,mat(MI,.7),.02); box(0,2.7,.21,3.4,.08,2.8,mat(innen,.9),0); box(0,1.5,.21,3.4,2.5,.05,mat(HO,.6),0); licht(fx,.9,2.72,82,r=.35)
        with grp(tx,.12): box(0,0,.2,1.0,.08,2.36,mat(rahmen,.4,coat=.5),.02); box(0,-.05,.95,.66,.05,1.35,mat('#ffb04f',.3,1.2),0); ball(-tuer*.4,-.1,1.15,.045,mat(AM,.25,metal=1)); box(0,-.09,.4,.64,.04,.36,mat(TD if rahmen!=TD else TE,.4),.02); box(0,-.1,1.62,.34,.02,.2,mat(WH,.6),.01); box(0,-.115,1.7,.2,.01,.03,mat(BR,.6),0)
        box(tx,-.32,0,1.4,.7,.16,mat('#8d8574',.9,bump=.4),.03)
        S_=9; bw=3.6/S_
        for i in range(S_): c=mat(mk if i%2==0 else WH,.85,bump=.1,scale=60); X=-1.8+(i+.5)*bw; box(X,-.55,2.85,bw,1.2,.035,c,0,rx=.42); cyl(X,-1.1,2.5,bw/2,.03,c,rx=pi/2,seg=22)
        tube([(-1.8,-1.1,2.6),(1.8,-1.1,2.6)],.025,mat(WH,.5))
        # Ausleger mit Zeichen statt Namen
        tube([(ax,0,3.92),(ax,-.85,3.92)],.022,mat(N1)); [tube([(ax,q,3.92),(ax,q,3.8)],.01,mat(N1)) for q in(-.3,-.75)]
        with grp(ax+.0,-.55,3.45,0) as g: cyl(0,0,-.06,.38,.07,mat(rahmen,.5),rx=pi/2,bev=.02,seg=40).location=(0,0,0); tube([(.375*math.cos(i*pi/12),-.03,.375*math.sin(i*pi/12)) for i in range(24)],.016,mat('#d9ab5e',.4,metal=.7),True,3); zeichen()
        auslage(fx)
def zeichen_vase(): m=mat('#ffd9a0',.5,.5); cyl(0,-.06,-.2,.07,.16,m,.12,24); cyl(0,-.06,-.04,.12,.1,m,.05,24); cyl(0,-.06,.05,.05,.06,m,.065,24); [tube([(0,-.06,.1),(k*.07,-.07,.2),(k*.1,-.07,.24)],.01,mat('#86bdb3',.6)) for k in(-1,0,1)]; [ball(k*.1,-.08,.25,.035,mat((BR,AM,BR)[k+1],.5),seg=10) for k in(-1,0,1)]
def zeichen_tasse(): m=mat('#fff3dc',.5,.4); cyl(-.03,-.06,-.12,.09,.2,m,.14,28); tube([(.1,-.06,.05),(.22,-.06,.02),(.09,-.06,-.08)],.022,m); cyl(-.03,-.06,-.16,.2,.025,m,seg=28); [tube([(-.09+i*.07,-.08,.12),(-.07+i*.07,-.08,.18),(-.1+i*.07,-.08,.24)],.011,m) for i in range(3)]
def zeichen_schere():
    m=mat('#ffd9a0',.35,.5)
    for k in(-1,1): tube([(k*.13,-.08,.24),(0,-.08,.0),(-k*.06,-.08,-.1)],.02,m,res=1); tube([(-k*.1+.07*math.cos(i*pi/6),-.08,-.17+.075*math.sin(i*pi/6)) for i in range(12)],.016,m,True,3)
    ball(0,-.1,0,.022,mat(BR,.4),seg=10)
def ausl_laden(X):
    box(X,.5,.3,2.0,.5,.5,mat(HO,.6),.02); 
    for i,(c,h,r) in enumerate(((TE,.36,.12),(AM,.24,.1),(BR,.42,.11),('#efe4cc',.28,.13),('#86bdb3',.36,.09))): x=X-.8+i*.4; cyl(x,.45,.8,r*.7,h*.6,mat(c,.35,coat=.5),r,24,.01); cyl(x,.45,.8+h*.6,r,h*.4,mat(c,.35,coat=.5),r*.4,24)
    for z in(1.45,2.0):
        box(X,2.45,z,2.1,.32,.05,mat(HD,.6),.01); R=random.Random(int(z*20))
        for i in range(8): c=R.choice([TE,BR,AM,WH,'#86bdb3']); x=X-.92+i*.26; h=R.uniform(.16,.32); (box(x,2.42,z+.05,.17,.2,h,mat(c,.6),.02) if R.random()<.5 else cyl(x,2.42,z+.05,.08,h,mat(c,.4,coat=.4),.05,20,.01))
    figur(X+.35,1.3,.26,.1,'#c4552f',N2,'#8a4a22',0,'halt',frisur='lang',s=1.0)
def ausl_cafe(X):
    box(X,.8,.26,2.1,.6,.82,mat(HD,.6),.02); box(X,.75,1.08,2.2,.7,.06,mat(WH,.4),.02); m=stahl('#d9c8a8',.25)
    with grp(X-.62,.85,1.14): box(0,0,0,.62,.36,.12,m,.02); box(0,.08,.1,.62,.2,.32,m,.02); box(0,0,.36,.62,.36,.1,mat(BR,.4,coat=.6),.03); [cyl(k*.16,-.12,.25,.035,.1,mat(N1,.4),seg=14) for k in(-1,1)]; [cyl(-.2+i*.13,.02,.46,.045,.07,mat(WH,.4),.055,16) for i in range(4)]
    kappe(X+.72,.7,1.16,.2,mat('#e8f4f2',.05,trans=.8),0,(1,1,.9)); cyl(X+.72,.7,1.14,.2,.02,mat(WH,.4)); cyl(X+.72,.7,1.16,.13,.09,mat('#a8571f',.7)); cyl(X+.72,.7,1.25,.13,.025,mat('#f6d9d0',.6))
    for z in(1.62,2.1):
        box(X,2.45,z,2.0,.3,.05,mat(HD,.6),.01); [cyl(X-.88+i*.25,2.42,z+.05,.055,.2,mat((TE,AM,WH,BR)[(i+int(z*5))%4],.45),.07,18,.01) for i in range(8)]
    figur(X+.12,1.45,.26,.05,WH,N2,'#17100c',2,'arbeit',frisur='locken',schuerze=TE,s=1.0)
def ausl_salon(X):
    for k in(-.5,.5): box(X+k*1.05,2.6,.95,.72,.06,1.3,mat('#d9ab5e',.4,metal=.6),.04); box(X+k*1.05,2.55,1.0,.62,.03,1.2,mat('#d7e6ea',.08,metal=.9),.02)
    with grp(X-.25,1.0,.24,.25): cyl(0,0,0,.24,.04,stahl(),seg=30); cyl(0,0,.04,.04,.3,stahl()); box(0,0,.34,.52,.5,.12,mat(BR,.5,coat=.4),.05); box(0,.24,.44,.5,.1,.52,mat(BR,.5,coat=.4),.05)
    with grp(X-.25,1.0,.24,.25): figur(0,-.02,.14,0,WH,N2,'#8a4a22',3,'sitz',frisur='lang',s=.98); cyl(0,-.02,.72,.36,.42,mat('#86bdb3',.8),.17,28)
    figur(X+.42,1.35,.26,.5,'#d08f34',N1,'#241711',1,'zeigl',frisur='dutt',s=1.02,hand=(.05,-.3)); [cyl(X+.75+i*.13,.45,.84,.045,.2+.05*(i%2),mat((TE,AM,WH)[i],.4,coat=.5),seg=18,bev=.01) for i in range(3)]; box(X,.45,.3,2.0,.34,.54,mat(HO,.6),.02)
def z_zeile():
    boden(); strasse(-22,22,-20,0)
    geschaeft(-3.78,'#c98d6b',TE,'#7a4438','#e9b7a0',ausl_laden,zeichen_vase,1,'#3a2a22',0,(1,0),(0,1)); geschaeft(0,'#efe2c6',BR,'#2b7f78','#d99a4e',ausl_cafe,zeichen_tasse,-1,TD,1.6,(1,1.4)); geschaeft(3.78,'#8fa9a0','#c9973c','#8a4636','#cfe0d4',ausl_salon,zeichen_schere,1,'#22324a',1.55,(0,1),(1,0))
    haus(-8.0,.4,4.4,5.4,2.6,FAR[1],DA[2],rnd=7); haus(8.1,.4,4.4,5.4,2.6,FAR[0],DA[0],rnd=3,fach=True); [haus(x,14,4.8,6,3.2,FAR[(i+3)%6],DA[i%4],rnd=70+i) for i,x in enumerate((-9,-4,1,6,11))]
    # Café draußen: zwei Tische, eine winkt
    for tx,ty in((1.02,-1.95),): cyl(tx,ty,0,.2,.03,mat(N1)); cyl(tx,ty,0,.03,.72,mat(N1)); cyl(tx,ty,.72,.38,.04,mat(HO,.5),bev=.01,seg=40); tasse(tx-.14,ty-.08,.76,WH,1.1); tasse(tx+.16,ty+.02,.76,AM,1.1)
    stuhl(.32,-1.9,0,-1.0,TE); figur(.32,-1.9,0,.75,pose='sitz',s=1.0,meld=.0,**PA); stuhl(1.75,-1.9,0,1.0,BR); figur(1.75,-1.9,0,-.7,pose='sitz',s=1.0,meld=.5,**PF)
    # Vor dem Salon schaut jemand am Handy nach den Zeiten, der Hund wartet
    figur(3.75,-2.5,0,.75,pose='arbeit',s=1.04,kopf=(0,.2,0),**{**PC,'hemd':'#c4552f'})
    with grp(3.75,-2.5,0,.75,1.04): handy(.03,-.53,1.1,pi,-.5,e=3); licht(.02,-.42,1.42,.5,'#bfe6dc',r=.12)
    hund(4.55,-2.35,0,-.5,s=1.15,sitz=True); katze(-1.55,-1.75,0,.45,s=1.1); figur(-2.75,-1.75,0,.75,pose='geh',s=1.02,**PE)
    with grp(-2.75,-1.75,0,.75,1.02): box(.25,-.17,.44,.3,.16,.32,mat(AM,.7),.015); tube([(.17,-.17,.75),(.25,-.17,.86),(.33,-.17,.75)],.01,mat(N1))
    with grp(-1.0,-1.35,0,.2): [box(0,k*.13,.05,.55,.04,.88,mat(HD,.7),.01,rx=k*.16) for k in(-1,1)]; box(0,-.165,.18,.44,.02,.62,mat('#24312f',.9),0,rx=-.16); [tube([(-.14,-.2-.018*i,.6-.11*i),((.12,.05,.14)[i],-.2-.018*i,.6-.11*i)],.012,mat((WH,AL,WH)[i])) for i in range(3)]
    laterne(-1.92,-1.55,e=95,s=.98); laterne(6.45,-1.5,e=85,s=.98); pflanze(-5.45,-.55,0,1.4); pflanze(2.12,-.5,0,1.5); pflanze(-1.75,-.5,.0,1.2,'#3c8a5c'); rad(-4.75,-.62,.0,.05,TE); licht(.8,-7,3.0,150,'#ffc48a',r=.7); licht(4.5,-7,2.8,60,'#ffc48a',r=.7)
# ---------- 4. Salon: beide Hände voll, das Tablet antwortet ----------
def z_salon():
    raumhuelle('sa','#d9a08a','#a8743f'); T=RT; Y=T-.1
    for x in(-1.55,-.35): box(x,Y,1.1,.95,.05,1.55,mat('#d9ab5e',.4,metal=.6),.06); box(x,Y-.03,1.16,.83,.02,1.43,mat('#cfe0e4',.12,metal=.85),.03); [ball(x+k*.53,Y-.03,1.35+i*.36,.045,mat('#ffd9a0',.4,5),seg=12) for k in(-1,1) for i in range(4)]
    box(-.95,T-.28,.86,2.35,.42,.06,mat(HO,.5),.015); box(-.95,T-.25,.4,2.2,.34,.46,mat(WH,.5),.03); [cyl(-1.95+i*.14,T-.28,.92,.045,.18+.06*((i*2)%3),mat((TE,AM,WH,BR,'#86bdb3')[i%5],.4,coat=.5),seg=18,bev=.012) for i in range(5)]; tube([(-.4,T-.32,.94),(-.12,T-.35,.96)],.03,mat(BR,.4)); cyl(.05,T-.3,.92,.07,.13,mat('#e8f0ee',.2,coat=.6)); [tube([(.05+k*.03,T-.3,.95),(.05+k*.07,T-.3,1.2)],.011,mat((AM,TE,BR)[k+1],.5)) for k in(-1,0,1)]
    # Kundin im Stuhl
    with grp(-.62,1.5,.05,.25):
        cyl(0,0,0,.27,.04,stahl(),seg=36); cyl(0,0,.04,.045,.3,stahl()); box(0,0,.34,.56,.54,.12,mat(TE,.45,coat=.4),.05); box(0,.27,.44,.54,.1,.52,mat(TE,.45,coat=.4),.05); [box(k*.3,-.02,.56,.07,.42,.06,mat(N1,.5),.02) for k in(-1,1)]
        figur(0,-.02,.17,0,WH,N2,'#8a4a22',3,'sitz',frisur='lang',s=1.06); cyl(0,-.03,.76,.42,.5,mat('#efe4cc',.85),.17,36,.02)
    def s1():
        t=lib.T_; u=math.sin(t*10*pi)*(1-ph(.85,1)); figur(.2,1.68,.05,.3,pose='zeigl',s=1.14,hand=(.08+.03*u,-.1+.02*u),kopf=(.12,.16,0),schuerze=N2,**{**PD,'hemd':'#c4552f'})
        with grp(.2,1.68,.05,.3,1.14): # Schere in der Hand
            S=1.27; o=.045+.03*abs(u)
            for k in(-1,1): tube([(-.46+.03*u,-.19,S+.24+.02*u-k*.03),(-.55+.03*u,-.2,S+.24),(-.74+.03*u,-.24,S+.24+k*o)],.015,stahl('#8d99a5',.25),res=1)
            ball(-.55+.03*u,-.215,S+.24,.02,mat(AM,.3,metal=.8),seg=10)
    beweg(s1)
    # Empfang: Tablet zeigt Frage und Antwort
    with grp(1.45,1.1,.05,-.1):
        box(0,0,0,1.35,.55,1.0,mat('#22524f',.5,coat=.3),.04); box(0,0,1.0,1.5,.7,.06,mat(HO,.5),.02); [box(-.45+i*.3,-.285,.12,.2,.02,.76,mat('#2f6f6a',.5),.02) for i in range(4)]
        box(.1,.1,1.06,.3,.2,.03,mat(N1,.4),.01); box(.1,.08,1.1,.94,.05,.68,mat(N1,.35,coat=.5),.04); box(.1,.05,1.14,.86,.012,.6,mat('#f3ecdd',.5,.5),.02)
        def s2():
            for i,(z,x,w,c) in enumerate(((1.57,.0,.52,'#e6a23c'),(1.37,.2,.6,'#2a7a74'),(1.19,-.06,.4,'#e6a23c'))):
                a=ph(.12+i*.26,.24+i*.26); a+=.18*math.sin(pi*a)
                if a>.05: box(x,.035,z,w*a,.02,.14*a,mat(c,.5,.5),.05); [box(x-w*.08*(1-j),.022,z+(.085-.045*j)*a,w*(.62-.2*j)*a,.008,.018,mat('#fff6e4',.5,.6),0) for j in range(2)]
        beweg(s2)
        cyl(-.55,.0,1.06,.075,.17,mat(BR,.4,coat=.5),.09,24); [tube([(-.55+k*.02,0,1.2),(-.55+k*.09,-.01,1.42)],.008,mat('#3f7a44',.7)) for k in(-1,0,1)]; [ball(-.55+k*.1,-.01,1.45+.04*(1-abs(k)),.055,mat((WH,AM,'#f0b9a4')[k+1],.6),seg=12) for k in(-1,0,1)]; kappe(.68,-.12,1.06,.06,mat('#d9ab5e',.25,metal=.9),0)
    # Uhr: kurz nach halb sieben
    cyl(.92,Y,2.2,.26,.05,mat(N1,.4),rx=pi/2,seg=40).location=(.92,Y,2.2); cyl(.92,Y-.02,2.2,.225,.04,mat(WH,.6,.25),rx=pi/2,seg=40).location=(.92,Y-.025,2.2); tube([(.92,Y-.06,2.2),(.87,Y-.06,2.08)],.013,mat(N1)); tube([(.92,Y-.06,2.2),(.89,Y-.06,2.03)],.009,mat(BR)); 
    fenster_abend(1.75,1.35,.8,1.25)
    katze(1.95,.42,.05,-.3,s=1.0,sitz=False); pflanze(-2.08,T-.6,.05,1.7); haengelampe(-1.2,1.6,RH-.05,.32,TE); haengelampe(1.4,1.2,RH-.05,.4,TE)
if __name__=='__main__':
    koll('m'); q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; FILM=os.environ.get('FILM'); F=lambda a:int(a*f); lib.ZIEL=lib.RAUM=q
    if q[:6]=='zeile-': # je ein Geschäft für die drei Türen
        w=abend(1.3,7000,.6); z_zeile(); x=dict(laden=-3.75,cafe=.35,salon=3.95)[q[6:]]; gerade(x,-17.5,1.95,36*17.5/4.5,.02); paket(q,F(1200),F(1100),24 if klein else 110,w,.55,near=6,far=130,was='lit tiefe')
    elif q=='zeile':
        w=abend(1.3,7000,.6); z_zeile(); kamera((1.0,-17.5,2.3),(1.0,0,2.3),36*17.5/11.2,(-.02,.045),dof=15.6,blende=1.0); paket(q,F(2200),F(1414),24 if klein else 110,w,.5,near=6,far=130,was='lit tiefe')
    else:
        w=abend(.4,2500,.34); boden()
        if q=='halle':
            with grp(0,0,.45): rahmenhaus(HW,HH,HT); z_halle(); licht(0,1.8,HH-.2,215,'#ffd8a2',typ='AREA',size=4.6,sy=2.4)
            br=HW+.02; d=11; cz=.45+HH/2-.02; kamera((-.35,-d,cz+.2),(-.35,0,cz+.2),36*d/br,(.35/br,-.2/br),dof=d+2.2,blende=1.1)
        else:
            m=putz('#efe4cc'); box(0,RT/2,.23,RW+.5,RT+.4,.22,m,.02); box(0,RT/2,.45+RH-.02,RW+.5,RT+.4,.22,m,.02); [box(s*(RW/2+.14),RT/2,.23,.22,RT+.4,RH+.4,m,.02) for s in(-1,1)]
            with grp(0,0,.45): globals()['z_'+q](); licht(0,1.25,RH-.25,140,'#ffd8a2',typ='AREA',size=3.4,sy=1.8)
            cz=.45+1.5-.06; d=8.2; kamera((-.4,-d,cz+.25),(-.4,0,cz+.25),36*d/4.72,(.4/4.72,-.25/4.72),dof=d+1.9,blende=.9)
        if FILM:
            einst(1006,646,64,True,w,.42); os.makedirs('out/film',exist_ok=True)
            for i in ([int(x) for x in FILM.split(',')] if ',' in FILM else range(36)): lib.stelle(i/35); render(f'out/film/{q}_{i:02d}.png')
        else: lib.stelle(1.); paket(q,F(1680),F(1080),24 if klein else 150,w,.42,was='lit')
