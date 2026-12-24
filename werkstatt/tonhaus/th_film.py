"""Filme der Tonhäuser: läuft innerhalb von tonhaus.py (FILM=<name>). Rechnet nur den bewegten Ausschnitt, Bild für Bild, im echten Licht.
FILM= VON= BIS= GR=1 SP=40 ./los.sh c_<haus> "" tonhaus.py     danach th_atlas.py: übrig bleibt nur, was sich vom Standbild unterscheidet"""
e_=T.e_; feder=T.feder; aus_=T.aus_; mx=lambda x:max(0,min(1,x)); wo=lambda t,a,b:math.sin(pi*mx((t-a)/(b-a))) # hin und zurück
def f_laden(t): # Fenster: winkt der Kundschaft
    w=e_(t,.1,.5)*(1-e_(t,2.2,2.8)); return dict(wink=.55+.38*w*math.sin(t*9.5),nick=.35*w,gast=-.8+.5*e_(t,.5,1.0)*(1-e_(t,2.0,2.7)))
def s_laden(t): # Straße: Schild geht an, Figur bemerkt es, geht hinein
    P=[(0,-2.1,-1.5),(1.35,-2.1,-1.5),(2.5,-.75,-1.75),(3.15,-.02,-1.35),(3.7,0,-.4),(4.1,-.14,.24),(4.9,-1.55,.62)]; o,g,d=T.weg(t,P); v=min(1,g.length/1.0)
    R_=[(0,1.5),(1.3,1.5),(1.7,1.35),(2.5,1.55),(3.1,2.75),(3.5,pi),(3.95,3.2),(4.4,4.6),(9,4.6)]; rs=R_[-1][1]
    for (a,ra),(b,rb) in zip(R_,R_[1:]):
        if a<=t<=b: rs=ra+(rb-ra)*e_(t,a,b); break
    z=.06+.16*e_(o.y,-1.45,-1.2)+.16*e_(o.y,-1.0,-.75)-.16*e_(o.y,-.25,.1); k=e_(t,.45,.85)*(1-e_(t,1.5,2.1))
    return dict(p1=(o.x,o.y,z,rs,d,v,(.25+.5*k,-.22-.14*k,0),False) if t<4.95 else None,tuer=feder(t,2.75,3.4,.5)*.92*(1-e_(t,4.6,5.2)))
def s_laden2(t): # kommt mit einer Pflanze heraus
    P=[(0,-1.5,.7),(.3,-1.5,.7),(.95,-.12,.3),(1.4,0,-.4),(1.95,-.35,-1.4),(3.3,-2.1,-1.55)]; o,g,d=T.weg(t,P); v=min(1,g.length/1.0)
    R_=[(0,1.45),(.7,1.4),(1.15,.0),(1.4,0),(2.0,-1.1),(2.9,-1.45),(3.6,.75),(9,.75)]; rs=.75
    for (a,ra),(b,rb) in zip(R_,R_[1:]):
        if a<=t<=b: rs=ra+(rb-ra)*e_(t,a,b); break
    z=.06+.16*e_(o.y,-1.45,-1.2)+.16*e_(o.y,-1.0,-.75)-.16*e_(o.y,-.25,.1); return dict(p1=(o.x,o.y,z,rs,d,v,(.1*e_(t,3.2,3.7),-.08,0),True) if t>.2 else None,tuer=feder(t,0,.55,.5)*.92*(1-e_(t,2.1,2.7)))
def s_laden0(t): return dict(p1=(-2.1,-1.5,.06,1.5,0,0,(.25,-.22,0),False))
def s_frage(t): # tippt, die Frage steigt auf, die Antwort kommt an
    b=feder(t,.7,1.15,1.6)*(1-e_(t,2.0,2.3)); return dict(frage=max(0,b),p2k=(-.35*e_(t,1.0,1.5)*(1-e_(t,2.9,3.4)),.16-.42*e_(t,1.0,1.5)*(1-e_(t,2.9,3.4))+.16*wo(t,3.5,3.8)+.12*wo(t,3.85,4.1),0))
def f_buero(t): # Der Bildschirm antwortet, die Figur im Sessel liest weiter
    z=3*(1-e_(t,0,.25)) if t<.4 else 3*mx((t-.75)/1.1); a=feder(t,1.75,2.2,1.5)*(1-e_(t,3.4,3.75)); return dict(zeilen=z,antw=max(0,a),lies=e_(t,1.8,2.2)*(1-e_(t,2.7,3.1)),buch=e_(t,3.0,3.6) if .0<t<3.62 and t>2.98 else 0)
def f_betrieb(t): # Neue Post fällt auf den Stapel, läuft Blatt für Blatt über das Band, die Figur lehnt sich zurück
    def lauf(t): # sanft an, gleichmäßig, sanft aus
        u=mx((t-1.0)/2.8); return 3.3*(3.125*u*u if u<.2 else 1.25*(u-.1) if u<.8 else 1-3.125*(1-u)**2)
    def wann(z,a=1.0,b=3.8):
        for _ in range(30): m=(a+b)/2; a,b=(m,b) if lauf(m)<z else (a,m)
        return a
    LA=[wann(.55*(i+1)-1e-4) for i in range(6)]; ZW=(.2,-.15,.05,-.1,0,.12); s_=lauf(t); fa=mx((t-.12)/.42)
    post=[(-1.4+i*.55+s_,ZW[i]) for i in range(6)]+[(-1.4+s_-.55*(i+1),ZW[-1-i]) for i in range(6) if t>=LA[i]]
    bl=[]
    for i,l in enumerate(LA):
        u=(t-l+.44)/.44
        if 0<u<1: bl.append((-1.15+.80*u,1.27-.02*i-.24*u+.40*math.sin(pi*u)*(1-.25*u),.5*math.sin(pi*u)))
    weg=sum(t>l-.44 for l in LA); return dict(plus=(0,0) if t<.12 or t>=LA[5]-.44 else (max(0,7-weg),1.9*(1-fa*fa)),blatt=bl,post=post,lehn=1-e_(t,.25,.8)+(feder(t,4.0,4.7,1.2) if t>4.0 else 0),tipp=t*3)
def f_start(t): return dict(bild=.10*wo(t,.15,1.6)*math.cos(t*4.2),arm=.07*math.sin(t*4.2)*wo(t,.1,1.9),nick=.25*wo(t,.8,2.0))
def f_pflege(t):
    g=e_(t,.15,.6)*(1-e_(t,1.7,2.2)); tr=[(.0+.02*((i*7)%3-1),1.5-.62*(((t-.5)*1.9+i/5)%1)**1.4) for i in range(5)] if .55<t<1.75 else []
    return dict(giess=g,tropf=tr,wuchs=wo(t,1.0,2.4))
def f_wachs(t): return dict(wuchs=mx(t/2.4),winkt=.4+.35*math.sin(t*9)*wo(t,.6,2.4))
def f_poten(t):
    u=mx((t-.4)/.9); return dict(blatt=[(-1.45+.75*e_(u,0,1),1.35+.5*math.sin(pi*u)-.1*u,.5*math.sin(pi*u))] if 0<u<1 else [],arm=.1*wo(t,1.0,2.2),nick=.28*wo(t,.3,2.0))
def f_umset(t): u=t/2.4; return dict(rad=u,arm=.05*math.sin(2*pi*u))
def f_nacht(t): return dict(zeilen=3*(1-e_(t,0,.25)) if t<.35 else mx((t-.4)/.35)+mx((t-1.0)/.35)+mx((t-1.6)/.35),schl=.0+.8*wo(t,.6,2.3)) 
def f_betreu(t): return dict(schl=.45*math.sin(t*5)*wo(t,.1,2.1),nick=-.3*wo(t,1.2,2.3))
def f_schul(t): return dict(meld=.0+.9*e_(t,.1,.6)*(1-e_(t,1.7,2.3)),arm=.08*wo(t,.6,1.9),nick=.22*wo(t,.4,2.2))
def s_tuer(t): return dict(tuer=.42*feder(t,0,.42,.8))
FW_=(-3.0,3.0,10.02,12.24)
#      Funktion Sekunden  Bild/s Ausschnitt (x0,x1,z0,z1)
FILME=dict(f_laden=(f_laden,2.9,12,FW_),s_laden=(s_laden,5.3,12,(-3.6,1.6,-.45,3.4)),s_laden2=(s_laden2,3.8,12,(-3.6,1.6,-.45,3.4)),s_laden0=(s_laden0,.05,12,(-3.6,1.6,-.45,3.4)),s_frage=(s_frage,4.3,12,(.4,3.9,-.45,4.0)),f_buero=(f_buero,3.9,12,FW_),f_betrieb=(f_betrieb,5.0,12,FW_),
 f_start=(f_start,2.2,12,FW_),f_pflege=(f_pflege,2.5,12,FW_),f_wachs=(f_wachs,2.6,12,FW_),f_poten=(f_poten,2.4,12,FW_),f_umset=(f_umset,2.4,12,(3.7,8.3,10.02,12.24)),f_nacht=(f_nacht,2.6,12,(-7.9,-1.9,10.02,12.24)),f_betreu=(f_betreu,2.4,12,FW_),f_schul=(f_schul,2.5,12,(-7.9,-1.9,10.02,12.24)),s_tuer=(s_tuer,.45,14,(-1.5,1.7,-.45,3.0)))
# Streifen: ganze Figuren auf durchsichtigem Grund, je Bild ein Zustand
KZ=[dict(ksch=a) for a in(0,.35,.75,1.,.6,.2)]+[dict(zu=True),dict(hdreh=.5),dict(hdreh=-.45)]
HZ=[dict(wedel=a) for a in(.4,1.,.2,-.8,-.2)]+[dict(hkopf=-.35),dict(hkopf=.25)]
VZ=[dict(),dict(vk=(0,.8)),dict(vk=(0,-.7)),dict(vk=(.7,.1)),dict(fl=.9),dict(fl=.25),dict(fl=-.6)]
GZ=[dict(gang=i/12) for i in range(12)]; FZ=[dict(fl=a) for a in(.1,.45,.85,.45)]
for k_,(l_,a_) in dict(x_p5=(KZ,(-.75,.75,-.55,1.15)),x_p3=(HZ,(-1.3,1.45,-.6,3.0)),x_vogel=(VZ,(-.65,.65,-.55,.95)),x_gang1=(GZ,(-1.1,1.7,-.55,2.6)),x_gang2=(GZ,(-1.55,1.05,-.55,2.1)),x_gang3=(GZ,(-.8,1.1,-.55,2.6)),x_falter=(FZ,(-.45,.45,.35,1.15)),x_falter2=(FZ,(-.45,.45,.35,1.15))).items(): FILME[k_]=(lambda t,l_=l_:l_[min(len(l_)-1,round(t))],len(l_)-1,1,a_)
fn_,DAU,FPS_,(X0,X1,Z0,Z1)=FILME[FILM.split('=')[0]]; N_=round(DAU*FPS_)+1; ziel=f"out/tfilm/{'w' if SCHNEE else 's'}/{FILM}-{n}"; os.makedirs(ziel,exist_ok=True); C_=math.cos(NEIG)
r=sc.render; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=(X0+B/2)/B; r.border_max_x=(X1+B/2)/B; r.border_min_y=(Z0*C_-UN)/HH; r.border_max_y=(Z1*C_-UN)/HH
def eltern():
    for o in D.collections['bew'].objects:
        if o.parent is None: o.parent=root; o.matrix_parent_inverse=SH
def fest(): # Feststehendes einmal ausrechnen
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); bw=set(D.collections['bew'].objects); neu=[(o,D.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)) for o in D.objects if o.type=='MESH' and o not in bw and o.modifiers and o.users_collection]
    for o,me in neu: o.modifiers.clear(); o.data=me
fest(); VON_=int(os.environ.get('VON',0)); SCH_=int(os.environ.get('SCHRITT',1))
json.dump(dict(n=N_,fps=FPS_,x0=X0,x1=X1,z0=Z0,z1=Z1,haus=n),open(ziel+'/film.json','w')) if VON_==0 else None
def bild(st,name):
    F.clear(); F.update(RUHE_); F.update(st); lib.stelle(1); D.batch_remove([m for q in(D.meshes,D.curves,D.lights) for m in q if not m.users]); eltern(); bpy.context.view_layer.update(); render(f'{ziel}/{name}.png')
if VON_==0: bild(dict(frage=None),'leer')
for i in range(VON_,N_,SCH_): bild(fn_(i/FPS_),f'{i:03d}')
