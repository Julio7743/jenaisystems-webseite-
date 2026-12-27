"""Damenviertel: Obergeschosse, Giebel, Erker, Loggien, Balkone und Türme für die Tonhäuser. Läuft im Namensraum von tonhaus.py.
Vorbild ist der Jenaer Straßenzug um 1900, frei modelliert: Klinker mit roten Bändern, Schiefergiebel, Holzloggia, Erker, Stuck, geschwungene Giebel, Ecktürme.
Alle Häuser teilen Gesims (Z_G) und Traufe (Z_E), dadurch stehen sie als eine Straße."""
Z_G=14.2; Z_E=17.85; HOLZ_='#7a4a2c'; SCHIEFER='#4c5870'; EISEN='#2c3444'; STUCK='#f4e8cf'
def rgbx(c): return [int(c[i:i+2],16) for i in(1,3,5)]
def drin(p,P): # Punkt im Vieleck
    x,z=p; c=False
    for (a,b),(d,e) in zip(P,P[1:]+P[:1]):
        if (b>z)!=(e>z) and x<(d-a)*(z-b)/(e-b)+a: c=not c
    return c
def bogenform(x,z,w,h,s=0,n=10): # Rechteck, oben mit Stichbogen s
    if s<=0: return re(x,z,w,h)
    r=(w*w/4+s*s)/(2*s); a=math.asin(min(1,w/2/r)); cz=z+h-r
    return [(x-w/2,z),(x+w/2,z)]+[(x+r*math.sin(a-2*a*i/n),cz+r*math.cos(a-2*a*i/n)) for i in range(n+1)]
def glas(e): # gestaffeltes Abendlicht: hell und golden, bernstein, letzte Glut, dunkel
    if e<=0: return mat('#33456e',.16,coat=.8)
    st=0 if e>=.9 else 1 if e>=.55 else 2; k=f'glas{st}'
    if k in D.materials: return D.materials[k]
    u,o,kraft=(((1,.29,.02),(1,.52,.10),.98),((.95,.2,.012),(1,.36,.05),.72),((.6,.09,.008),(.8,.17,.02),.36))[st]
    m=D.materials.new(k); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; L=n.links.new; tc=n.nodes.new('ShaderNodeTexCoord'); sp=n.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'],sp.inputs[0]); w=n.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=1.7; L(tc.outputs['Generated'],w.inputs['Vector'])
    a=n.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.6; L(w.outputs[0],a.inputs[0]); L(sp.outputs[2],a.inputs[2]); q_=n.nodes.new('ShaderNodeValToRGB'); c=q_.color_ramp; c.elements[0].position=.3; c.elements[0].color=(*u,1); c.elements[1].position=1.2; c.elements[1].color=(*o,1); L(a.outputs[0],q_.inputs[0]); L(q_.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=kraft; b.inputs['Base Color'].default_value=(.12,.04,.01,1); b.inputs['Roughness'].default_value=.4; lib.EMIT.append((b,kraft)); return m
def sprossen_(x,z,w,h,s=0,e=1.,y=0,cr=None,b=.13,ge=True,vor=True,t=.3): # hohes Sprossenfenster in einer Nische
    cr=cr or mat(STUCK,.6); P=bogenform(x,z,w,h,s); I=bogenform(x,z+b*.6,w-2*b*.6,h-b*1.2,s*.9)
    poly(P,y+t,.05,glas(e)); tonform([(bogenform(x,z-b*.4,w+b*.8,h+b*.8,s),y-.05,.3)],[(I,y-.6,1.4)],cr,.035,3,.006)
    k=z+h*.66; box(x,y+t-.13,z+b*.5,.085,.1,h-b,cr,.025); box(x,y+t-.15,k,w-b,.12,.1,cr,.03)
    if w>.8:
        for q_ in(-1,1): box(x+q_*w*.25,y+t-.1,k+.05,.045,.06,h*.34-b*.6,cr,.012); 
        box(x,y+t-.1,z+h*.33,w-b,.06,.045,cr,.012)
    if vor and e>0: # Vorhang, unten gerafft
        for q_ in(-1,1): poly([(x+q_*(w/2-b*.5),z+b*.5),(x+q_*w*.3,z+b*.5),(x+q_*w*.24,z+h*.36),(x+q_*w*.08,z+h*.62),(x+q_*(w/2-b*.5),z+h*.62)][::q_],y+t-.05,.03,mat('#eab765',.8,.34 if e>=.9 else .12),.01)
    if ge: box(x,y-.13,z-b*1.3,w+.42,.42,.15,mat('#e6d8b8',.75),.05); SCHNEE and klump(x,y-.2,z-b*1.3+.17,w*.52+.1,.15,.065)
def sturz(x,z,w,h,s,m,y=0,n=7,stein=STUCK): # gemauerter Bogen über dem Fenster
    r=(w*w/4+s*s)/(2*s) if s>0 else 99; Q=[]
    for i in range(n):
        t=(i+.5)/n*2-1
        if s>0: a=math.asin(min(1,(w/2+.08)/r))*t; Q.append(Matrix.Translation((x+(r+.2)*math.sin(a),y-.05,z+h-r+(r+.2)*math.cos(a)))@Matrix.Rotation(a,4,'Y')@Matrix.Diagonal(((w+.2)/n*.93,.22,.32,1)))
        else: Q.append(Matrix.Translation((x+t*(w/2+.05),y-.05,z+h+.24))@Matrix.Rotation(t*.24,4,'Y')@Matrix.Diagonal(((w+.2)/n*.93,.22,.32,1)))
    viele(Q,m,.03); box(x,y-.12,z+h+.06,.24,.28,.42,mat(stein,.7),.06)
def klinker(x0,x1,z0,z1,farbe,rot,loch=(),y=0,h=.2131,w=.56,baender=(),var=.06): # Läuferverband, Fugen als Relief
    R=random.Random(int(abs(x0*7)+z0*3)); A,B=[],[]
    for i in range(int(round((z1-z0)/h))):
        zz=z0+(i+.5)*h; x=x0-(w/2 if i%2 else 0)
        while x<x1-.02:
            a,b=max(x,x0),min(x+w,x1); x+=w
            if b-a<.1: continue
            stuecke=[(a,b)]
            for (lx,lz,lw,lh) in loch: # um Öffnungen herum
                if lz-h*.3<zz<lz+lh+h*.3: stuecke=[t for p,q_ in stuecke for t in((p,min(q_,lx-lw/2)),(max(p,lx+lw/2),q_)) if t[1]-t[0]>.08]
            for p,q_ in stuecke: (B if i in baender else A).append(Matrix.Translation(((p+q_)/2,y-.02,zz))@Matrix.Diagonal((q_-p-.028,.12+R.uniform(-.012,.02),h-.03,1)))
    if A: viele(A,mat(farbe,.85,var=var),.02)
    if B: viele(B,mat(rot,.85,var=var),.02)
def schuppen(P,y,m,b=.4,h=.27,aus=()): # Schieferdeckung an einer senkrechten Fläche
    xs=[p[0] for p in P]; zs=[p[1] for p in P]; R=random.Random(len(P)); Q=[]; z=min(zs); i=0
    while z<max(zs):
        x=min(xs)-(b/2 if i%2 else 0)
        while x<max(xs):
            c=(x+b/2,z+h*.5); x+=b
            if drin(c,P) and not any(abs(c[0]-a)<w/2+.02 and lz-.1<c[1]<lz+lh+.1 for a,lz,w,lh in aus): Q.append(Matrix.Translation((c[0],y-.05,c[1]))@Matrix.Rotation(-.13+R.uniform(-.03,.03),4,'X')@Matrix.Rotation(R.uniform(-.05,.05),4,'Y')@Matrix.Diagonal((b*.95,.07,h*1.32,1)))
        z+=h; i+=1
    o=viele(Q,m,.045); o.modifiers['b'].segments=3
def gesims(x0,x1,z,d=.42,h=.26,f=STUCK,zahn=False,schnee=True): # Gesims, auf Wunsch mit Zahnfries
    box((x0+x1)/2,-.08,z,x1-x0+.24,d,h,mat(f,.65),.08)
    if zahn: n=round((x1-x0)/.42); viele([Matrix.Translation((x0+(i+.5)*(x1-x0)/n,-.1,z-.12))@Matrix.Diagonal((.2,.26,.22,1)) for i in range(n)],mat(f,.7),.035)
    if SCHNEE and schnee: haube(teile_([(x0-.08,z+h-.01),(x1+.08,z+h-.01)],int((x1-x0)*1.2)),-.28,-.02,.09,int(abs(z))); zapfen(x0,x1,z+.02,-.27,int(z*3),.32)
def konsole(x,z,s=1.,f=STUCK): m=mat(f,.7); ball(x,-.2,z-.12*s,.17*s,m,(.8,1,1),16); ball(x,-.12,z-.36*s,.11*s,m,(.8,1,1.2),14)
# ---- Stuck
def bluete(x,z,r,y=-.1,f=STUCK,mitte='#e6b566'): m=mat(f,.7); [ball(x+r*.62*math.cos(a),y,z+r*.62*math.sin(a),r*.46,m,(1,.5,1),14) for a in [i*2*pi/5+.3 for i in range(5)]]; ball(x,y-.05,z,r*.32,mat(mitte,.6),seg=12)
def ranke(x,z,s,d=1,y=-.07,f=STUCK): # geschwungener Zweig mit Blättern, d = Richtung
    m=mat(f,.7); P=[(x+d*s*a,y,z+s*b) for a,b in((0,0),(.35,.12),(.72,.02),(1.05,-.22),(1.2,-.55),(1.02,-.78),(.82,-.62))]; tube(P,.052*max(.8,s),m)
    for a,b,r in((.3,.3,.6),(.62,-.2,-.7),(.95,.02,.5),(1.33,-.32,1.2),(.55,.26,.4)): ball(x+d*s*a,y-.02,z+s*b,.15*s,m,(1.25,.4,.55),14,(0,-d*r,0))
def girlande(x,z,w,y=-.07,f=STUCK): # Festons mit Schleifen
    m=mat(f,.7); n=11; [ball(x-w/2+w*i/(n-1),y,z-.34*w*(1-((2*i/(n-1)-1)**2)),.085+.035*math.sin(pi*i/(n-1)),m,(1,.6,1),12) for i in range(n)]
    for k in(-1,1): ball(x+k*w/2,y-.02,z+.03,.11,m,(1,.6,1),12); [ball(x+k*w/2+q_*.1,y,z+.1,.08,m,(1.3,.5,.8),12,(0,q_*.5,0)) for q_ in(-1,1)]; ball(x+k*w/2,y,z-.2,.06,m,(.7,.5,2.2),12)
# ---- Bauteile
def koerper(x0,x1,z0,z1,farbe,loch,seed=2,tief=TIEF): return tonform([(re((x0+x1)/2,z0,x1-x0,z1-z0),0,tief)],[(bogenform(*l),-.5,.95) for l in loch],putz(farbe),.05,5,.02,seed)
def seitlich(b,k,z,h,e): # Fenster in der sichtbaren Seitenwand
    if not k: return
    s=1 if k>0 else -1; X=s*b/2
    for y in(1.25,2.95): box(X+s*.03,y,z-.08,.1,1.05,h+.16,mat(STUCK,.6),.03); box(X+s*.07,y,z,.06,.86,h,glas(e if y<2 else 0),0); box(X+s*.1,y,z,.05,.07,h,mat(STUCK,.6),.01); box(X+s*.1,y,z+h*.62,.05,.86,.07,mat(STUCK,.6),.01)
def prisma(P,z,h,m,bev=.04,skal=1.,ver=(0,0)): # Grundriss x/y nach oben gezogen
    n=len(P); cx=sum(p[0] for p in P)/n; cy=sum(p[1] for p in P)/n
    def fn(bm):
        u=[bm.verts.new((p[0],p[1],z)) for p in P]; o=[bm.verts.new((cx+(p[0]-cx)*skal+ver[0],cy+(p[1]-cy)*skal+ver[1],z+h)) for p in P]; bm.faces.new(u); bm.faces.new(o); [bm.faces.new((u[i],u[(i+1)%n],o[(i+1)%n],o[i])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return obj(meshf(fn),m,bev,3)
def erkerplan(x,w,t,s=.62): return [(x-w/2,.3),(x-w/2,0),(x-w/2+s,-t),(x+w/2-s,-t),(x+w/2,0),(x+w/2,.3)]
def facette(p,q_,z,h,e,cr,rand_=.16,quer=.64): # Fenster auf einer schrägen Fläche von p nach q
    mx,my=(p[0]+q_[0])/2,(p[1]+q_[1])/2; L=math.hypot(q_[0]-p[0],q_[1]-p[1]); a=math.atan2(q_[1]-p[1],q_[0]-p[0]); w=L-2*rand_
    with grp(mx,my,0,a):
        box(0,-.02,z,w,.05,h,glas(e),0); 
        for k in(-1,1): box(k*w/2,-.05,z-.06,.11,.14,h+.12,cr,.03)
        for zz in(z-.07,z+h-.05): box(0,-.05,zz,w+.12,.15,.12,cr,.03)
        if w>.5: box(0,-.06,z,.07,.09,h,cr,.015)
        if w>1.3: [box(k*w/4,-.05,z+h*quer,.045,.06,h*(1-quer),cr,.01) for k in(-1,1)]
        box(0,-.06,z+h*quer,w,.09,.08,cr,.015); box(0,-.1,z-.17,w+.22,.24,.12,cr,.03); SCHNEE and klump(0,-.16,z-.04,w*.5,.12,.055)
def erker(x,w,t,z0,z1,farbe,e=(1.,.6,.8),dach_=None,s=.62): # plastischer Erker mit Konsole
    W=putz(farbe); cr=mat(STUCK,.6); P=erkerplan(x,w,t,s); prisma(P,z0+.1,z1-z0-.1,W,.05)
    prisma([(x+(p[0]-x)*.5,p[1]*.5 if p[1]<0 else p[1]) for p in P],z0-.42,.5,cr,.09,1.75,(0,-t*.3)); g=lambda d:[(x+(p[0]-x)*(1+d/w*2),p[1]-d if p[1]<=0 else p[1]) for p in P]
    prisma(g(.1),z0+.02,.2,cr,.06); prisma(g(.05),z0+1.0-.32,.1,cr,.03); prisma(g(.14),z1-.12,.24,cr,.07)
    for (a,b),ee in zip(zip(P[1:4],P[2:5]),e): facette(a,b,z0+.98,z1-z0-1.36,ee,cr)
    bluete(x,z0+.45,.17,-t-.06); [ranke(x+k*.2,z0+.5,.42,k,-t-.05) for k in(-1,1)]
    if SCHNEE and dach_!='altan': haube(teile_([(x-w/2+.1,z1+.12),(x+w/2-.1,z1+.12)],6),-t-.1,0,.14,3)
    zapfen(x-w/2+s,x+w/2-s,z1-.1,-t-.13,int(w*9),.25)
def balkon(x,z,w,t=.85,seed=1,blumen=True): # filigranes Eisengitter auf Steinplatte
    m=mat(EISEN,.45,metal=.3); box(x,-t/2,z-.2,w+.12,t+.1,.2,mat('#d9cbb0',.7),.06); [konsole(x+k*(w/2-.3),z-.2,1.25) for k in(-1,1)]; h=.8; y=-t+.06
    for zz,r in((z+.08,.034),(z+h,.05),(z+h-.17,.026)): tube([(x-w/2,0,zz),(x-w/2,y,zz),(x-w/2,y,zz),(x+w/2,y,zz),(x+w/2,y,zz),(x+w/2,0,zz)],r,m,res=2)
    n=max(3,round(w/.46)); d=w/n
    for i in range(n+1): X=x-w/2+i*d; cyl(X,y,z,.027,h+.03,m,seg=10); ball(X,y,z+h+.06,.05,m,seg=10)
    for i in range(n): # Schnecken und Ringe
        X=x-w/2+(i+.5)*d; tube([(X+.13*math.cos(a),y,z+.35+.15*math.sin(a)) for a in [j*pi/4 for j in range(8)]],.021,m,True,3); ball(X,y,z+.35,.045,mat('#c9a060',.4,metal=.6),seg=10)
        for k in(-1,1): tube([(X+k*.17,y,z+.1),(X+k*.05,y,z+.15),(X+k*.03,y,z+.2)],.017,m,res=3)
    for k in(-1,1): [cyl(x+k*w/2,y+t*.45,z,.025,h,m,seg=8)]
    if blumen: blumenkasten(x,y-.16,z+h*.52,w*.72,seed,BR)
    SCHNEE and haube(teile_([(x-w/2+.05,z+h+.05),(x+w/2-.05,z+h+.05)],int(w*3)),y-.07,y+.07,.075,seed)
def altan(P,z,h=.62): # Brüstung auf dem Erker
    cr=mat(STUCK,.65)
    for a,b in zip(P[1:4],P[2:5]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]); n=max(2,round(L/.24)); [cyl(a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n,z,.07,h-.08,cr,.045,12) for i in range(n)]
        with grp((a[0]+b[0])/2,(a[1]+b[1])/2,0,math.atan2(b[1]-a[1],b[0]-a[0])): box(0,0,z+h-.1,L+.12,.22,.13,cr,.04); SCHNEE and klump(0,0,z+h+.04,L*.5,.13,.07)
    for p in P[1:5]: box(p[0],p[1],z,.2,.2,h+.1,cr,.05); ball(p[0],p[1],z+h+.2,.12,cr if not SCHNEE else sm_(),seg=14)
def loggia(x,w,z0,hs,t=1.0,licht_=(1.,.5),dachm=None): # Holzloggia über mehrere Geschosse
    m=mat(HOLZ_,.7); hd=mat('#5c3620',.7); y=-t; H=sum(hs); X=(x-w/2+.09,x+w/2-.09); tube([(X[0],0,z0-.75),(X[0],y+.1,z0-.06)],.075,hd); tube([(X[1],0,z0-.75),(X[1],y+.1,z0-.06)],.075,hd)
    for q_ in X: box(q_,y+.09,z0,.19,.19,H,m,.04); box(q_,-.05,z0,.16,.16,H,hd,.03)
    z=z0
    for i,h in enumerate(hs):
        box(x,y/2,z-.12,w+.16,t+.2,.17,hd,.04); k=.78; box(x,y+.08,z+k,w,.18,.11,m,.035); box(x,y+.08,z+.1,w,.12,.08,m,.02); n=round(w/.27)
        for j in range(1,n): u=x-w/2+w*j/n; box(u,y+.08,z+.14,.1,.07,k-.1,m,.03); 
        for s_,q_ in zip((1,-1),X): box(q_,y/2,z+k,.09,t-.1,.09,m,.02); [box(q_,y*(j/4),z+.1,.06,.08,k-.05,m,.02) for j in(1,2,3)]; tube([(q_,y+.09,z+h-.82),(q_+s_*.2,y+.09,z+h-.38),(q_+s_*.62,y+.09,z+h-.15)],.07,m,res=8)
        box(x,y+.08,z+h-.2,w,.2,.17,m,.04); tube([(x,y+.05,z+h-.2),(x,y+.05,z+h-.45)],.05,m)
        SCHNEE and haube(teile_([(x-w/2+.1,z+k+.11),(x+w/2-.1,z+k+.11)],7),y-.02,y+.17,.085,i+2); zapfen(x-w/2,x+w/2,z-.1,y-.02,i+31,.24)
        if licht_[i]>0: licht(x,-.42,z+h-.55,26*licht_[i],'#ffb85e',r=.15); ball(x,-.42,z+h-.5,.1,mat('#ffd79a',.4,5*licht_[i]),seg=14)
        i==0 and [topf(x+q_,y+.3,z+.03,.95,(BR,TE)[q_>0],'#3c8a5c',3+int(q_>0),('#f4c8b4',AM)[q_>0]) for q_ in(-w*.3,w*.27)]
        z+=h
    return z
def dachgaube(x,z,W,m,w=1.5,h=1.55,e=.9,rund_=True,y=-.78): # Gaube mit Sprossenfenster und rundem oder spitzem Giebel
    with grp(x,y,z):
        K=[(-w/2,0),(w/2,0),(w/2,h*.72)]+([(w/2*math.cos(a),h*.72+w*.42*math.sin(a)) for a in [pi*i/10 for i in range(1,10)]] if rund_ else [(0,h*.72+w*.6)])+[(-w/2,h*.72)]
        tonform([(K,0,2.)],[(re(0,.2,w*.5,h*.72),-.4,.7)],W,.04,4,.01); sprossen_(0,.2,w*.5,h*.72,0,e,0,b=.09,ge=True,vor=False,t=.13)
        R=[(p[0]*1.13,p[1]+.05) for p in K[2:]]; tube([(p[0],-.06,p[1]) for p in R],.1,mat(STUCK,.6),res=2); haube([(p[0],p[1]+.08) for p in teile_(R,2)][::-1] if R[0][0]>0 else R,-.18,1.7,.16,2)
def mansarde(x0,x1,z,H1,H2,m,seed=4,ein=.75,flach=1.25,rand_=.5): # steil, dann flach
    xm=(x0+x1)/2; t=(x1-x0)/2+rand_; dachrand(x0-rand_+.05,x1+rand_-.05,z-.12); rinne(x0-rand_+.1,x1+rand_-.1,z,-.78); zapfen(x0-.4,x1+.4,z-.12,-.72,seed+3)
    alt=globals()['SCHNEE']; flaeche(xm,z+.1,t,t-ein*.55,-.5,-.5+ein,H1,m,seed); return flaeche_oben(xm,z+.1+H1,t-ein*.55+.12,H2,-.5+ein-.12,flach,m,seed) if H2 else None
def flaeche_oben(x,z,t,H,y0,y1,m,seed): box(x,y0+.05,z-.1,2*t,.2,.16,mat(STUCK,.6),.05); flaeche(x,z,t,t-1.2,y0,y0+y1,H,m,seed+1)
def giebelschiefer(x,z,w,h,m,wf,fen=(),seed=3,ue=.4,vor=.62,**k):
    with grp(0,-vor,0): giebelschiefer_(x,z,w,h,m,wf,fen,seed,ue,**k)
    [konsole(x+q_*w*.42,z-.2,1.3,HOLZ_) for q_ in(-1,1)]; box(x,-vor/2-.05,z-.36,w+.1,vor+.12,.18,mat(HOLZ_,.7),.05)
def giebelschiefer_(x,z,w,h,m,wf,fen=(),seed=3,ue=.4,tief=3.2,holz=True): # steiler Giebel, Schieferschuppen, Windbretter aus Holz
    P=[(x-w/2,z-.25),(x+w/2,z-.25),(x+w/2,z),(x,z+h),(x-w/2,z)]; tonform([(P,-.06,tief)],[(bogenform(*f[:5]),-.6,.95) for f in fen],putz(wf),.05,4,.015,seed)
    schuppen([(p[0]*1,p[1]) for p in P],-.08,m,aus=[(f[0],f[1]-.1,f[2]+.3,f[3]+.25) for f in fen]); [sprossen_(*f[:5],f[5],-.12,b=.11,t=.2) for f in fen]
    dach(x,z,w,h,-.62,tief,m,ue,seed); a=math.atan2(h,w/2); hd=mat(HOLZ_,.7)
    if holz:
        for s in(-1,1): tube([(x+s*(w/2+ue*math.cos(a)),-.66,z-ue*math.sin(a)+.03),(x+s*w*.25,-.66,z+h*.5+.03),(x,-.66,z+h+.06)],.115,hd,res=1)
        zz=z+h*.68; ww=w*(1-.68)*1.0; box(x,-.6,zz,ww+.35,.14,.13,hd,.03); box(x,-.6,zz,.13,.14,h*.36,hd,.03); [tube([(x+s*ww*.42,-.6,zz+.05),(x+s*.1,-.6,zz+.42)],.05,hd,res=1) for s in(-1,1)]
def schwung(x,z,w,h,n=9): # Umriss eines geschwungenen Giebels: Schulter, Kehle, runder Kopf
    k=[(.5,0),(.5,.10),(.485,.17),(.44,.235),(.385,.30),(.345,.38),(.325,.47),(.33,.52),(.345,.555),(.33,.60),(.285,.63),(.255,.69),(.235,.77),(.19,.88),(.115,.965),(0,1)]
    return [(x-w*a,z+h*b) for a,b in k]+[(x+w*a,z+h*b) for a,b in k[-2::-1]]
def giebelschwung(x,z,w,h,farbe,fen=(),oval=True,seed=3,tief=2.6,stuck=True): # geschwungener Jugendstilgiebel
    S=schwung(x,z,w,h); loch=[(bogenform(*f[:5]),-.6,.95) for f in fen]; oz=z+h*.735; ow=w*.085
    if oval: loch.append(([(x+ow*math.cos(i*pi/12),oz+ow*1.35*math.sin(i*pi/12)) for i in range(24)],-.6,.95))
    tonform([([(x+w/2,z-.35),(x-w/2,z-.35)]+S,-.06,tief)][:1],loch,putz(farbe),.05,5,.015,seed); cr=mat(STUCK,.62)
    tube([(p[0],-.12,p[1]+.03) for p in S],.135,cr,res=3); tube([(x+(p[0]-x)*.9,-.09,z+(p[1]-z)*.93) for p in S[2:-2]],.045,cr,res=3)
    for k in(-1,1): ball(x+k*w*.5,-.12,z+h*.02,.26,cr,(1,.8,1),18); ball(x+k*w*.345,-.14,z+h*.565,.19,cr,(1,.8,1),16)
    ball(x,-.1,z+h+.2,.2,cr,(1,.8,1.15),16)
    [sprossen_(*f[:5],f[5],-.1,t=.15) for f in fen]
    if oval:
        poly([(x+ow*math.cos(i*pi/12),oz+ow*1.35*math.sin(i*pi/12)) for i in range(24)],.2,.05,glas(.8)); tube([(x+ow*1.08*math.cos(i*pi/8),-.1,oz+ow*1.46*math.sin(i*pi/8)) for i in range(16)],.1,cr,True,3); box(x,.1,oz-ow*1.3,.07,.08,ow*2.6,cr,.02); box(x,.1,oz-.03,ow*1.9,.08,.07,cr,.02)
    if stuck:
        for k in(-1,1): ranke(x+k*ow*1.35,oz-.1,w*.1,k,-.1); bluete(x+k*ow*1.6,oz-.42*w*.12,.17,-.13)
        bluete(x,oz+ow*1.35+.32,.2,-.13)
    if SCHNEE:
        haube([(p[0],p[1]+.1) for p in S[1:-1]],-.26,1.6,.17,seed)
def spindel(x,y,P,m,seg=28): # gedrehter Körper aus (Radius, Höhe)
    def fn(bm):
        R=[[bm.verts.new((x+r*math.cos(j*2*pi/seg),y+r*math.sin(j*2*pi/seg),z)) for j in range(seg)] for r,z in P]
        [bm.faces.new((a[j],a[(j+1)%seg],b[(j+1)%seg],b[j])) for a,b in zip(R,R[1:]) for j in range(seg)]; bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return obj(meshf(fn),m,smooth=True)
def rundfeld(P,n=8): # Profil weich nachgezogen (Catmull-Rom)
    O=[]; Q=[P[0]]+P+[P[-1]]
    for a,b,c,d in zip(Q,Q[1:],Q[2:],Q[3:]):
        for i in range(n): t=i/n; O.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in(0,1)))
    return O+[P[-1]]
def turm(x,y,r,z0,z1,farbe,e=(1.,.8),haubenf='#4f7f80',s=1.): # Eckturm mit Welscher Haube
    W=putz(farbe); cr=mat(STUCK,.6); n=8; ecke=lambda q_,o=pi/8:[(x+q_*math.cos(o+i*pi/4),y+q_*math.sin(o+i*pi/4)) for i in range(n)]
    spindel(x,y,rundfeld([(.2,z0-.5),(.5,z0-.42),(r*.72,z0-.26),(r*.86,z0-.12),(r*1.02,z0)],5),cr,24); ball(x,y-.1,z0-.5,.2,cr,(1,1,.6),seg=16); prisma(ecke(r),z0,z1-z0,W,.05)
    zw=[z0+(z1-z0)*i/len(e) for i in range(len(e)+1)]
    for z in zw[1:-1]: prisma(ecke(r+.1),z-.1,.2,cr,.06)
    prisma(ecke(r+.09),z0-.04,.22,cr,.06); prisma(ecke(r+.2),z1-.08,.26,cr,.08); P=ecke(r)
    for z,z2,ee in zip(zw,zw[1:],e):
        for i in(4,5,6): facette(P[i],P[i+1],z+.72,z2-z-1.15,ee*(1,.75,.45)[(i+int(z))%3],cr,.17)
    hm=mat(haubenf,.55,var=.05); zt=z1+.18; H=[(r+.36,0),(r+.3,.14),(r*.98,.42),(r*.62,.86),(r*.55,1.12),(r*.68,1.42),(r*.66,1.68),(r*.4,2.05),(r*.2,2.32)]
    P2=[(a*s if i else a,zt+b*s) for i,(a,b) in enumerate(H)]; spindel(x,y,rundfeld(P2,6),hm,32)
    for i in range(16): # Grate auf der Haube
        a=i*pi/8; tube([(x+(q_+.02)*math.cos(a),y+(q_+.02)*math.sin(a),z) for q_,z in P2],.028,hm,res=4)
    zz=zt+2.32*s; cyl(x,y,zz-.05,.2*s,.42*s,cr,seg=16,bev=.03); [cyl(x+.17*s*math.cos(a),y+.17*s*math.sin(a),zz+.05*s,.045,.3*s,glas(1.),seg=8) for a in(-2.3,-1.57,-.8)]
    spindel(x,y,rundfeld([(.32*s,zz+.36*s),(.34*s,zz+.46*s),(.2*s,zz+.66*s),(.07*s,zz+.95*s),(.035,zz+1.5*s)],5),hm,20); ball(x,y,zz+1.1*s,.1,mat('#d9b266',.35,metal=.8),seg=16); ball(x,y,zz+1.55*s,.06,mat('#d9b266',.35,metal=.8),seg=12)
    if SCHNEE:
        for i in range(11): # Schnee auf der Krempe und der Schulter
            a=pi+(i+.5)*pi/11; ball(x+(r+.12)*math.cos(a),y+(r+.12)*math.sin(a),zt+.27,1,sm_(),(.34,.24,.13),18,(0,0,a+pi/2))
        for i in range(7): a=pi+(i+.5)*pi/7; ball(x+r*.6*math.cos(a),y+r*.6*math.sin(a),zt+1.72*s,1,sm_(),(.27,.18,.12),16,(0,0,a+pi/2))
        ball(x,y-.05,zz+.6*s,1,sm_(),(.24,.24,.1),16); zapfen(x-r*.8,x+r*.8,z1-.06,y-r-.13,int(x*5)+77,.24)
def uhr_(x,z,r): # Uhr im Giebel
    cyl(x,-.12,z-.08,r*1.15,.16,mat('#c9a060',.45),rx=pi/2,bev=.04); cyl(x,-.2,z-.05,r,.1,mat('#fff1d2',.6,.5),rx=pi/2,bev=.02)
    for i in range(12): a=i*pi/6; box(x+r*.8*math.sin(a),-.27,z+r*.8*math.cos(a)-.04,.04,.03,.09,mat(N1,.5),.01,ry=a)
    tube([(x,-.29,z),(x,-.29,z+r*.62)],.03,mat(N1,.4)); tube([(x,-.29,z),(x+r*.4,-.29,z+r*.2)],.036,mat(N1,.4))
# ---- Erdgeschoss
def eg_fenster(x,w=1.15,e=.8,z=1.12,h=1.32): sprossen_(x,z,w,h,.2,e,0,b=.12)
def schaufenster(x,w=1.95): # warmes Ladenfenster mit Markise
    cr=mat('#2a4a40',.6); z,h=.92,1.42; box(x,.5,z,w,.05,h,mat('#ffb95e',.6,1.1),0); [box(x+k*w/2,-.09,z-.1,.16,.26,h+.2,cr,.04) for k in(-1,1)]; [box(x,-.09,zz,w+.3,.28,.15,cr,.04) for zz in(z-.14,z+h-.03)]; [box(x+k*w/6,-.05,z,.06,.12,h,cr,.02) for k in(-1,1)]; box(x,-.05,z+h*.72,w,.1,.06,cr,.02); box(x,-.02,z+h*.36,w-.1,.2,.05,mat(HO,.6),.01)
    for i in range(5): X=x-w*.38+i*w*.19; (T.tonvase if i%2 else topf)(X,-.02,z+(.04 if i%2 else .0),.42 if i%2 else .5,(BR,TE,AM)[i%3],*(() if i%2 else ('#3c8a5c',i,'#f4c8b4')))
    n=7; zt=z+h+.3
    for i in range(n): X=x-w/2-.14+(i+.5)*(w+.28)/n; c=mat(('#f4e8cf','#c4552f')[i%2],.8); box(X,-.42,zt-.33,(w+.28)/n*.99,.86,.06,c,.02,rx=.42); ball(X,-.8,zt-.55,(w+.28)/n*.5,c,(1,.3,.75),14)
    SCHNEE and haube(teile_([(x-w/2-.1,zt-.02),(x+w/2+.1,zt-.02)],6),-.5,-.05,.1,4); licht(x,-.9,1.7,34,'#ffbe6e',r=.3)
# ---- Die Häuser. Jedes hat höchstens drei große Merkmale.
KL='#cf9a4e'; KR='#a8482c'
def oben(n,b,h):
    k=h['k']; sch=mat(SCHIEFER,.6,var=.14); X0,X1=-b/2,b/2; f=h['f']; hell=misch(f,'#ffffff',.16)
    def stock(farbe,fen,stein=False,bogen=True,band=KR): # Obergeschoss: Wand, Fenster, Stürze
        koerper(X0,X1,Z_G-.1,Z_E+.15,farbe,[q_[:5] for q_ in fen]); 
        if stein: klinker(X0,X1,Z_G+.2,Z_E-.05,farbe,band,[(q_[0],q_[1]-.12,q_[2]+.1,q_[3]+.2) for q_ in fen],baender=(2,8,14))
        for q_ in fen: sprossen_(*q_[:5],q_[5]); bogen and sturz(q_[0],q_[1],q_[2],q_[3],q_[4],mat(band if stein else STUCK,.8,var=.05))
        seitlich(b,k,Z_G+.95,2.1,.7); gesims(X0,X1,Z_G-.06,zahn=stein)
    F_=lambda x,e,w=1.12,s=.2,z=Z_G+.85,hh=2.2:(x,z,w,hh,s,e)
    if n=='web': # Klinker, Schiefergiebel, Holzloggia
        stock(KL,[F_(-2.95,1.),F_(-1.35,.45),F_(1.6,.85,1.0,0,Z_G+.42,2.55),F_(2.95,.85,1.0,0,Z_G+.42,2.55)],True); mansarde(X0,X1,Z_E,1.75,.75,sch,4); 
        giebelschiefer(-2.05,Z_E+.05,3.75,4.0,sch,'#59647c',[(-2.65,Z_E+.55,.85,1.35,0,.9),(-1.45,Z_E+.55,.85,1.35,0,0)],seed=3); loggia(2.25,3.0,Z_G+.32,(2.7,2.35),1.0,(1.,.55)); loggiadach(2.25,3.0,Z_G+.32+5.05,sch); box(2.25,-.62,Z_E+.1,2.7,.12,1.75,mat('#8a5a38',.75),.03); [box(1.0+i*.27,-.7,Z_E+.1,.035,.03,1.75,mat('#5c3620',.8),.01) for i in range(10)]; sprossen_(2.25,Z_E+.3,1.5,1.35,0,.6,-.72,b=.1,ge=False,t=.06); kamin(.45,Z_E+1.75,KR)
    elif n in('chat','assin'): # Erker, Blütenstuck, geschwungener Giebel
        stock(hell,[F_(-2.95,.9,.98,0),F_(2.95,.35,.98,0)],bogen=False)
        for x in(-2.95,2.95): girlande(x,Z_G+3.42,1.05); bluete(x,Z_G+3.42,.13)
        giebelschwung(0,Z_E+.05,b,4.7,hell,[(-1.15,Z_E+.62,.92,1.5,.2,0),(1.15,Z_E+.62,.92,1.5,.2,1.)]); gesims(X0,X1,Z_E-.05,schnee=False)
        erker(0,3.3,.95,Z_G+.12,Z_E+.02,hell,(.75,1.,.4),'altan'); altan(erkerplan(0,3.2,.88),Z_E+.14); kamin(2.75,Z_E+2.0,KR); box(2.75,2.2,Z_E+.4,.7,.7,1.8,mat(KR,.85),.04)
    elif n=='ki': # Eckturm, Eisenbalkon, Mansarddach
        stock(hell,[F_(-2.75,1.,1.05,.2,Z_G+.42,2.62),F_(-1.2,.6,1.05,.2,Z_G+.42,2.62),F_(.45,.3,.95,.2)]); gesims(X0,X1,Z_E-.12,zahn=True,schnee=False); mansarde(X0,X1,Z_E+.1,2.0,.7,sch,5)
        dachgaube(-2.45,Z_E+.42,putz(hell),sch,1.55,1.7,.95); dachgaube(-.35,Z_E+.42,putz(hell),sch,1.55,1.7,0); balkon(-1.97,Z_G+.36,3.1,.9,5); turm(2.95,-.1,1.32,Z_G+.12,Z_E+1.85,hell,(1.,.8),s=.98); kamin(1.0,Z_E+2.0,KR)
    elif n=='start': # roter Klinker mit hellen Bändern, kleiner Schiefergiebel
        stock('#b0512f',[F_(-2.6,.6),F_(0,1.),F_(2.6,.3)],True,band='#ecd9b4'); mansarde(X0,X1,Z_E,1.75,.7,sch,6); giebelschiefer(0,Z_E+.05,3.1,3.1,sch,'#59647c',[(0,Z_E+.5,.95,1.4,0,.9)],seed=5); kamin(2.5,Z_E+1.7,KR); [dachgaube(x,Z_E+.4,putz('#b0512f'),sch,1.2,1.3,e) for x,e in((-2.75,0),(2.75,.6))]
    elif n in('pflege','schuln'): # Honigklinker, geschwungener Zwerchgiebel, Balkon
        stock(KL,[F_(-2.75,.6),F_(0,1.,1.35,.22,Z_G+.42,2.62),F_(2.75,.3)],True); mansarde(X0,X1,Z_E,1.75,.7,sch,7); balkon(0,Z_G+.36,2.9,.85,7)
        with grp(0,-.62,0): giebelschwung(0,Z_E+.1,5.2,3.9,KL,[(0,Z_E+.6,1.0,1.45,.2,.9)] if n=='pflege' else [],n=='pflege',7,2.4,False); n!='pflege' and uhr_(0,Z_E+1.75,.72)
        box(0,-.36,Z_E-.12,5.1,.75,.2,mat(STUCK,.65),.06); [konsole(x,Z_E-.1,1.3) for x in(-2.3,2.3)]; kamin(-2.9,Z_E+1.6,KR)
    elif n=='wachs': # Erker mit Altan, Mansarddach
        stock(hell,[F_(1.15,.6),F_(2.85,1.)]); mansarde(X0,X1,Z_E,1.95,.7,sch,8); erker(-1.75,3.3,.95,Z_G+.12,Z_E+.02,hell,(.6,1.,.4),'altan'); altan(erkerplan(-1.75,3.2,.88),Z_E+.14); dachgaube(-1.75,Z_E+.4,putz(hell),sch,1.9,1.9,.9); dachgaube(1.95,Z_E+.4,putz(hell),sch,1.5,1.55,.4); kamin(.35,Z_E+1.9,KR); [bluete(x,Z_G+3.5,.12) for x in(.25,2.0,3.7)]
    elif n=='betreu': # Eckturm links, Eisenbalkon
        stock(hell,[F_(-.55,.4,.95),F_(1.2,1.,1.05,.2,Z_G+.42,2.62),F_(2.8,.6,1.05,.2,Z_G+.42,2.62)]); mansarde(X0,X1,Z_E,2.0,.7,sch,9); balkon(2.0,Z_G+.36,3.1,.9,9); [dachgaube(x,Z_E+.42,putz(hell),sch,1.5,1.65,e,False) for x,e in((.45,0),(2.5,.9))]; turm(-2.95,-.1,1.3,Z_G+.12,Z_E+1.75,hell,(.6,1.),'#59647c',.9); kamin(1.5,Z_E+2.0,KR)
    elif n=='poten': # Schiefergiebel rechts, Holzloggia links
        stock(hell,[F_(-2.75,.9,1.0,0,Z_G+.42,2.55),F_(-1.5,.9,1.0,0,Z_G+.42,2.55),F_(1.0,.4),F_(2.7,1.)]); mansarde(X0,X1,Z_E,1.75,.7,sch,10); giebelschiefer(1.85,Z_E+.05,3.7,3.7,sch,'#59647c',[(1.25,Z_E+.5,.82,1.3,0,0),(2.45,Z_E+.5,.82,1.3,0,.6)],seed=8); loggia(-2.1,2.9,Z_G+.32,(2.85,),1.0,(1.,)); loggiadach(-2.1,2.9,Z_G+3.2,sch); dachgaube(-2.1,Z_E+.55,putz(hell),sch,1.4,1.4,.6); kamin(-.4,Z_E+1.7,KR)
    elif n=='umsetn': # Schiefergiebel in der Mitte, Balkon
        stock(hell,[F_(-2.7,.6),F_(0,1.,1.3,.2,Z_G+.42,2.62),F_(2.7,.3)]); mansarde(X0,X1,Z_E,1.75,.7,sch,11); balkon(0,Z_G+.36,2.8,.85,11); giebelschiefer(0,Z_E+.05,4.2,3.9,sch,'#59647c',[(-.62,Z_E+.55,.85,1.35,0,.9),(.62,Z_E+.55,.85,1.35,0,.4)],seed=9); kamin(2.7,Z_E+1.7,KR)
    elif n=='assi': # Doppelhaus mit zwei geschwungenen Giebeln
        stock(hell,[F_(x,e,.98,0) for x,e in((-8.2,.4),(-2.1,.9),(0,.6),(2.1,0),(8.2,.9))],bogen=False); mansarde(-3,3,Z_E,1.9,.7,sch,12,rand_=.3); [dachgaube(x,Z_E+.42,putz(hell),sch,1.4,1.6,e) for x,e in((-.9,.9),(.9,0))]
        for x in(-8.2,-2.1,0,2.1,8.2): girlande(x,Z_G+3.42,1.05); bluete(x,Z_G+3.42,.13)
        for x,e,ee in((-5.2,(.6,1.,.4),(.9,0)),(5.2,(.4,.6,.9),(.3,.9))): giebelschwung(x,Z_E+.05,8.1,4.6,hell,[(x-1.15,Z_E+.62,.92,1.5,.2,ee[0]),(x+1.15,Z_E+.62,.92,1.5,.2,ee[1])],seed=int(x)+9); erker(x,3.3,.95,Z_G+.12,Z_E+.02,hell,e,'altan'); altan(erkerplan(x,3.2,.88),Z_E+.14)
        gesims(X0,X1,Z_E-.05,schnee=False); kamin(0,Z_E+1.9,KR)
    elif n=='umset': # drei Giebel über drei Fenstern
        stock(hell,[F_(x+q_,e) for x,l in((-6,(.9,.4,.6)),(0,(0,1.,.6)),(6,(.6,.9,0))) for q_,e in zip((-1.9,0,1.9),l)]); mansarde(X0,X1,Z_E,1.75,.7,sch,13)
        for x,e in((-6,(.9,0)),(6,(.4,.9))): giebelschiefer(x,Z_E+.05,4.4,4.0,sch,'#59647c',[(x-.64,Z_E+.55,.88,1.4,0,e[0]),(x+.64,Z_E+.55,.88,1.4,0,e[1])],seed=int(x)+20)
        with grp(0,-.62,0): giebelschwung(0,Z_E+.1,5.6,4.2,hell,[(0,Z_E+.6,1.0,1.5,.2,.9)],True,14,2.4,False)
        box(0,-.36,Z_E-.12,5.5,.75,.2,mat(STUCK,.65),.06); [konsole(x,Z_E-.1,1.3) for x in(-2.4,2.4)]; balkon(0,Z_G+.36,2.7,.85,3); [kamin(x,Z_E+1.7,KR) for x in(-3.1,3.1)]
    elif n=='schul': # Klinkerbau mit Uhrgiebel
        stock(KL,[F_(x,e) for x,e in((-8,.4),(-6,.9),(-4,.6),(4,.9),(6,0),(8,.6))]+[F_(-1.35,.9,1.1,.2,Z_G+.42,2.62),F_(0,1.,1.1,.2,Z_G+.42,2.62),F_(1.35,.6,1.1,.2,Z_G+.42,2.62)],True); mansarde(X0,X1,Z_E,1.75,.75,sch,15); balkon(0,Z_G+.36,4.6,.85,15)
        with grp(0,-.62,0): giebelschwung(0,Z_E+.1,7.4,4.5,KL,[(-1.45,Z_E+.55,.85,1.35,.18,.6),(1.45,Z_E+.55,.85,1.35,.18,.9)],False,16,2.4,False); uhr_(0,Z_E+2.55,.82)
        box(0,-.36,Z_E-.12,7.2,.75,.2,mat(STUCK,.65),.06); [konsole(x,Z_E-.1,1.3) for x in(-3.3,3.3)]; [dachgaube(x,Z_E+.42,putz(KL),sch,1.5,1.6,e) for x,e in((-7.3,.9),(-5.2,0),(5.2,.4),(7.3,.9))]; [kamin(x,Z_E+1.75,KR) for x in(-8.3,8.3)]
    elif n=='startb':
        stock('#b0512f',[F_(x,e) for x,e in((-6.9,.6),(-5.1,1.),(-2.6,.4),(-.6,.9),(1.4,.6),(8.4,.4))]+[F_(5.0,.85,1.0,0,Z_G+.42,2.55),F_(6.35,.85,1.0,0,Z_G+.42,2.55)],True,band='#ecd9b4'); mansarde(X0,X1,Z_E,1.75,.75,sch,17); giebelschiefer(-6,Z_E+.05,4.4,4.1,sch,'#59647c',[(-6.64,Z_E+.55,.88,1.4,0,.9),(-5.36,Z_E+.55,.88,1.4,0,.4)],seed=17); loggia(5.7,3.1,Z_G+.32,(2.85,),1.0,(1.,)); loggiadach(5.7,3.1,Z_G+3.2,sch); [dachgaube(x,Z_E+.45,putz('#b0512f'),sch,1.4,1.5,e) for x,e in((-1.6,0),(1.2,.9),(5.7,.6))]; [kamin(x,Z_E+1.75,KR) for x in(-3.2,3.4)]
    elif n=='potenb':
        stock(hell,[F_(x,e) for x,e in((-8.1,.4),(-5.9,.9),(-4.1,.6),(-1.6,.9),(.3,.4),(2.2,1.),(5.0,.6))]); mansarde(X0,X1,Z_E,1.95,.75,sch,18); giebelschiefer(-5,Z_E+.05,4.4,4.0,sch,'#59647c',[(-5.64,Z_E+.55,.88,1.4,0,0),(-4.36,Z_E+.55,.88,1.4,0,.9)],seed=18); balkon(.3,Z_G+.36,3.0,.85,18); turm(8.1,-.1,1.35,Z_G+.12,Z_E+1.85,hell,(1.,.6),s=.98); [dachgaube(x,Z_E+.45,putz(hell),sch,1.5,1.65,e) for x,e in((-.9,.9),(1.6,0),(4.6,.6))]; [kamin(x,Z_E+1.95,KR) for x in(-2.4,6.1)]
def eg_loch(n,b): return [(bogenform(x,1.12,w,1.32,.2),-.5,.95) for x,w in(((-7.1,1.25),(-4.2,1.25),(4.2,1.25),(7.1,1.25)) if b>10 else ((-2.72,1.05),) if n=='ki' else ((-2.72,1.05),(2.72,1.05)))]+([(re(2.68,.92,1.75,1.42),-.5,1.1)] if n=='ki' else [])
def erdgeschoss(n,b,f): # hohe Fenster neben der Tür, beim grünen Haus ein Laden
    if b>10: [eg_fenster(x,1.25,e) for x,e in((-7.1,.9),(-4.2,.4),(4.2,.6),(7.1,.9))]
    else: eg_fenster(-2.72,1.05,.6); schaufenster(2.68,1.75) if n=='ki' else eg_fenster(2.72,1.05,.9)
def wandklinker(b,f,FX,FW): h=.2131; z0=8.35-25*h; klinker(-b/2+.02,b/2-.02,z0,z0+52*h,f,f,[(x,Z_F-.62,FW+.7,F_H+.9) for x in FX],y=.045,var=.03)
def loggiadach(x,w,z,m): # kleines Pultdach über der Loggia
    p0,p1=(x-w/2-.2,z),(x+w/2+.2,z); box(x,-.45,z-.05,w+.35,1.35,.1,mat('#5c3620',.7),.03); T.walm(x,z+.03,w/2+.22,w/2-.1,-1.2,.3,.62,m,9)
    if SCHNEE: haube(teile_([(x-w/2-.05,z+.42),(x+w/2+.05,z+.42)],8),-.95,.35,.24,5); zapfen(x-w/2,x+w/2,z-.02,-1.2,51,.22)
