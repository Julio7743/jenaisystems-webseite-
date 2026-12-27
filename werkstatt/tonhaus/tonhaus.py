"""Bausatz Tonhaus: Alle Angebotshäuser aus denselben Teilen (Wandstärke, Fensterrahmen, Tür, Schild, Sockel, Lampen, Schnee, Licht).
Ein Haus unterscheidet sich nur in Farbe, Dachform und der kleinen Geschichte im Fenster.
Die Wand steht parallel zur Bildebene (Parallelprojektion, leicht von oben): Zwischen Fenster und Tür lässt sie sich beliebig verlängern.
GR= SP= KARTE= SCHNEE= blender -b -P tonhaus.py -- c_<name>     Teile zerlegt danach th_teile.py"""
import sys,os,json; sys.path.insert(0,os.getcwd())
from tonstrasse import *
import tonstrasse as T, lib
name=q[2:]; f=float(os.environ.get('GR','1')); S=int(os.environ.get('SP','48'))
NEIG=math.radians(11); CR_='#f4e8cf'
# ---- Maße des Bausatzes (1 Einheit = 1/8 Hausbreite)
Z_TUER=2.3; Z_GES=3.0; Z_F=9.7; F_H=2.55; Z_SCH=12.85; SCH_H=1.05; Z_T=14.3; TIEF=4.4
RAND=1.3 # seitlich im Bild
#            Farbe     Dach       Dachfarbe  Schräge Breite Geschichte
HAUS=dict(
 web  =dict(f='#a23c22',d='giebel',m='#8f4030',k=.16,b=8,g='laden'),
 chat =dict(f='#3560ac',d='walm',  m='#46567c',k=.0 ,b=8,g='buero'),
 ki   =dict(f='#23745a',d='shed',  m='#2f6b60',k=-.16,b=8,g='betrieb'),
 start=dict(f='#a23c22',d='traufe',m='#8f4030',k=.16,b=8,g='start'),
 pflege=dict(f='#8b5824',d='giebel',m='#6e4a34',k=.0,b=8,g='pflege'),
 wachs=dict(f='#8a4658',d='mansard',m='#5a4058',k=-.16,b=8,g='wachs'),
 assi =dict(f='#3560ac',d='walm',  m='#46567c',k=.0,b=18.6,g='nacht'),
 poten=dict(f='#23745a',d='giebel',  m='#2f6b60',k=-.16,b=8,g='poten'),
 umset=dict(f='#1f6177',d='shed',  m='#335f72',k=.0,b=18.6,g='umset'),
 betreu=dict(f='#8a4658',d='mansard',m='#5a4058',k=-.16,b=8,g='betreu'),
 schul=dict(f='#8b5824',d='walm',m='#6e4a34',k=.0,b=18.6,g='schul'),
)
HAUS['startb']={**HAUS['start'],'b':18.6,'k':.0}; HAUS['potenb']={**HAUS['poten'],'b':18.6,'k':.0}
for k_ in('assi','umset','schul'): HAUS[k_+'n']={**HAUS[k_],'b':8}
FIGHAUS=set(HAUS)
RUHE_=dict(tuer=0,wink=.55,gast=-.8,zeilen=3,blase=0,buch=0,lies=0,band=0,plus=(0,0),post=None,lehn=1,tipp=0,blatt=(),bild=0,arm=0,giess=0,tropf=(),wuchs=0,brief=0,rad=0,schw=.35,ohr=0,schl=0,puls=0,meld=0,zeig=0,wedel=.4,hkopf=0,hdreh=0,zu=False,ksch=0,gang=0,fl=0,vk=(0,0),p1=None,p2k=(0,0,0),frage=0,antw=0,nick=0,winkt=.4)
STRASSE=False; F=dict(RUHE_); dyn=lib.beweg
def tuerF(x,z,w,h,farbe):
    ST['tuer'][1]=F['tuer']; T.tuerB(1,x,z,w,h,farbe,.5)
# ---- Geschichten im Fenster. Ursprung: Fenstermitte, Fußboden. Fenster von z=.75 bis 2.9
def wandbild(x,z,w,h,fn):
    box(x,3.55,z,w+.16,.08,h+.16,mat(HD,.6),.03); box(x,3.49,z+.08,w,.03,h,mat('#fbf3e0',.8,.12),.01); fn(x,3.44,z+.08)
def lampen2(c=AM): haengelampe(-1.5,1.6,3.3,.35,c); haengelampe(1.3,1.6,3.3,.35,c); licht(-1.4,1.0,2.75,130,'#ffbe6e',r=.35); licht(1.4,1.0,2.75,130,'#ffbe6e',r=.35)
def seitenbild(x,y,z): box(x,y,z+.72,1.6,.02,.28,mat(TE,.7),.01); box(x-.45,y,z+.14,.6,.02,.45,mat(AM,.7),.01); [box(x+.38,y,z+.47-i*.15,.72-.14*i,.02,.06,mat(N3,.7),.005) for i in range(3)]
# Rückwand erscheint wegen der Neigung .66 höher: Wandbilder tief hängen
def g_laden():
    wo=mat(HO,.6)
    for z in(.62,1.32):
        box(-.2,3.55,z,5.2,.5,.08,wo,.02)
        for i in range(11): (topf if (i*7+int(z*9))%4 else T.tonvase)(*((-2.55+i*.47,3.45,z+.07,.55,(BR,TE,'#efe0c2',AM)[i%4])+((('#3c8a5c','#5b9a5a',TE)[i%3],i,(None,'#f4c8b4',AM)[i%3]) if (i*7+int(z*9))%4 else ())))
    box(-1.0,.85,.12,2.6,.5,.62,wo,.05); topf(-1.9,.8,.72,.8,BR,'#4b9560',3,AM); topf(-.25,.8,.72,.8,TE,'#4b9560',4,'#f4c8b4')
    dyn(lambda:(figur(-1.05,1.5,.12,.5+F['gast']*.0,pose='wink',th=F['wink'],kopf=(F['nick'],0,0),schuerze=BR,hemd='#fbf3e0',hose=N2,haar='#b06a2a',haut=0,frisur='dutt'),figur(.85,1.5,.12,F['gast'],s=1.12,**T.GAST))); topf(2.35,1.6,.12,1.4,TE,'#4b9560',3,'#f4c8b4')
    licht(-1,1.5,2.95,150,'#ffbe6e',r=.4); licht(1.5,1.6,2.6,90,'#ffbe6e',r=.35)
def schirm(x,y,z,w,h,zeilen):
    box(x,y+.05,z-.2,.12,.1,.25,mat(N1,.5),.02); box(x,y,z,w,.1,h,mat('#111b28',.4),.05); box(x,y-.065,z+.06,w-.14,.02,h-.12,mat('#ffe6bd',.5,1.2),0)
    for l,u,v,c in zeilen: tube([(x+l*w,y-.085,z+v*h),(x+u*w,y-.085,z+v*h)],.036,mat(c,.5))
def g_buero(): # Feierabend links, rechts antwortet der Bildschirm
    with grp(-1.85,1.7,.12): tonform([(re(.0,.0,1.2,.55),-.35,.95),(re(.0,.2,1.15,1.2),.35,.28),(re(-.6,.1,.24,.76),-.35,.9),(re(.6,.1,.24,.76),-.35,.9)],[],mat('#c4552f',.85),.04,5,.012); dyn(lambda:(figur(.0,.0,.12,.3,pose='sitz',s=1.12,kopf=(.05+.3*F['lies'],.1*(1-F['lies']),0),**PB),box(.1,-.44,.82,.52,.05,.36,mat(TE,.7),.015,rx=-.35),F['buch'] and poly([(0,0),(.24,0),(.24,.33),(0,.33)],0,.012,mat('#fbf3e0',.8),.0,loc=(.1,-.475,.84),rot=(-.35,0,-pi*F['buch']))))
    cyl(-.72,2.5,.12,.04,1.5,mat(N1,.5)); cyl(-.72,2.5,1.5,.36,.42,mat('#ffd28a',.6,1.7),.2,20); licht(-.75,1.9,1.7,85,'#ffbe6e',r=.3)
    tisch(1.3,1.9,.12,2.4,.95,.78,HO); schirm(1.4,1.95,1.08,1.45,.96,()); dyn(lambda:([tube([(1.4+l*1.45,1.865,1.08+v*.96),(1.4+(l+(u-l)*min(1,F['zeilen']-i))*1.45,1.865,1.08+v*.96)],.036,mat(c,.5)) for i,(l,u,v,c) in enumerate(((-.35,.1,.76,TE),(-.35,.3,.54,'#c9a36a'),(-.35,-.02,.32,'#c9a36a'))) if F['zeilen']>i+.05],F['antw']>.03 and sprech(.35,1.45,2.05,.62*F['antw'],'antwort'))); box(1.3,1.5,.92,.8,.24,.035,mat('#e7dfcd',.6),.012); licht(1.3,1.1,1.75,60,'#ffe0ae',r=.4); licht(0,.9,3.0,95,'#ffbe6e',r=.6)
def sprech(x,y,z,s_,art):
    with grp(x,y,z): T.blaseR(art,s_)
def g_nacht(): # Büro bei Nacht: Nur der Bildschirm und die Katze sind da
    x=.55; tisch(x,1.9,.12,3.2,1.0,.78,HO); schirm(x-.35,1.95,1.08,1.7,1.1,()); 
    dyn(lambda:[box(x-.35+u,1.87,1.08+v*1.1,w_*min(1,F['zeilen']-i),.03,.2,mat(c,.5),.04) for i,(u,v,w_,c) in enumerate(((.18,.62,.8,AM),(-.2,.36,1.0,TE),(-.3,.14,.6,TE))) if F['zeilen']>i+.05])
    dyn(lambda:katze(x+1.25,1.6,.92,.2,'#e08a3c',1.25,sitz=False,zu=True,schw=F['schl'])); stuhl(-1.75,1.6,.12,2.7,TE); cyl(-2.1,3.52,1.25,.42,.08,mat('#f4e8cf',.6),rx=pi/2,bev=.03); tube([(-2.1,3.4,1.25),(-2.1,3.4,1.52)],.025,mat(N1)); tube([(-2.1,3.4,1.25),(-1.95,3.4,1.12)],.025,mat(N1)); topf(2.6,2.6,.12,1.6,BR,'#4b9560',2)
    licht(x-.35,.9,1.7,120,'#ffe0ae',r=.4); licht(-1.5,.8,2.9,70,'#9fb6ee',r=.5); licht(2.2,1.0,2.6,50,'#ffbe6e',r=.4)
def bahn(x,L,briefe): # Förderband mit Briefen
    bz=.98; box(x,1.7,bz-.16,L,.62,.2,mat('#2b3444',.6),.08); [cyl(x-L/2+.25+i*.5,1.36,bz-.15,.085,.05,mat('#c9ccd0',.35,metal=.8),rx=pi/2,seg=14) for i in range(int(L/.5))]; [box(x+k*(L/2-.4),1.7,.12,.14,.5,.72,mat(HD,.7),.03) for k in(-1,1)]; [T.brief3(x+p,1.66,bz+.05,.95,r_) for p,r_ in briefe]
def geraet(x,c='#4d8a7d'):
    bz=.98; tonform([(re(x,bz+.02,1.3,1.0),1.3,.85)],[(re(x,bz-.1,1.8,.34),1.1,1.2)],mat(c,.45,coat=.3),.035,5,.014); box(x-.1,1.27,bz+.52,.68,.04,.36,mat('#14222b',.4),.03); tube([(x-.38,1.23,bz+.7),(x-.24,1.23,bz+.7),(x-.16,1.23,bz+.82),(x-.08,1.23,bz+.58),(x,1.23,bz+.7),(x+.18,1.23,bz+.7)],.017,mat('#a9f0d2',.4,3),res=1); [ball(x+.44,1.27,bz+.48+i*.17,.05,mat(k,.4,2.5),seg=12) for i,k in enumerate(('#ffd27a','#a9f0d2'))]
def g_betrieb(): # Die Post sortiert sich, jemand lehnt sich zurück
    box(-1.7,1.7,.12,1.6,.95,.82,mat(HO,.6),.05); dyn(lambda:(T.stapel(-1.15,1.55,.94,4,3),F['plus'][0] and T.stapel(-1.15,1.55,1.076+F['plus'][1],F['plus'][0],8),[T.brief3(a_,1.6,z_,.95,r_) for a_,z_,r_ in F['blatt']])); cyl(-2.2,1.42,.94,.075,.17,mat(BR,.5,coat=.4))
    with grp(-1.55,2.65,.12,.12): stuhl(0,.05,0,0,TE); dyn(lambda:T.lehn(0,0,.05,0,F['lehn'],F['tipp'],s=1.15,hemd='#e2b55c',hose=N1,haar='#6b3a1e',haut=3,frisur='kurz'))
    bahn(1.05,3.4,()); geraet(1.1); dyn(lambda:[T.brief3(1.05+p,1.66,1.03-(9*max(0,p-1.55)**2),.95,r_+3*max(0,p-1.55)) for p,r_ in (F['post'] or [(-1.4+i*.55,(.2,-.15,.05,-.1,0,.12)[i]) for i in range(6)]) if -1.45<p<1.85 and not -.5<p<.58]); lampen2()
def g_start(): # Das neue Bild bekommt seinen Platz
    def b_():
        with grp(.4,3.5,1.2) as g:
            g.rotation_euler=(0,F['bild'],0)
            with grp(-.4,-3.5,-1.2): wandbild(.4,.62,1.9,1.15,seitenbild)
    dyn(b_)
    with grp(-1.05,2.6,.12):
        for s_ in(-1,1): tube([(s_*.3,-.25,0),(s_*.22,.05,1.0)],.05,mat(HO,.7),res=1)
        [box(0,-.22+.1*i,.22+.27*i,.6,.26,.06,mat(HO,.7),.02) for i in range(3)]
    dyn(lambda:(figur(-1.05,2.6,.55,-.65,pose='zeig',s=1.02,hand=(0,F['arm']),**PA),figur(1.85,2.0,.12,.5,pose='halt',s=1.12,kopf=(F['nick'],0,0),**PC))); topf(-2.5,1.8,.12,1.3,BR,'#4b9560',4); lampen2(TE)
def kanne():
    with grp(-.45,1.45,1.05) as g:
        g.rotation_euler=(0,.75*F['giess'],0); cyl(0,0,-.1,.2,.3,mat(TE,.4,coat=.4),.16,20,.03); tube([(.15,-.05,0),(.45,-.1,.25)],.045,mat(TE,.4,coat=.4))
    [ball(.1+a_,1.3,z_,.035,mat('#9fd3e8',.2,.4),(1,1,1.5),8) for a_,z_ in F['tropf']]
    with grp(.1,1.2,.12) as g: g.rotation_euler=(0,.05*F['wuchs'],0); g.scale=(1,1,1+.05*F['wuchs']); topf(0,0,0,1.7,BR,'#4b9560',5,AM)
def g_pflege(): # Gießen, was schon steht
    tisch(.75,2.6,.12,2.0,.9,.78,HO); schirm(.75,2.7,1.08,1.5,.95,((-.35,.2,.78,AM),(-.35,.32,.55,TE),(-.35,.05,.32,TE)))
    figur(-1.0,2.0,.12,-.45,pose='arbeit',s=1.12,schuerze=TE,**PD); dyn(kanne)
    topf(-2.4,2.3,.12,1.6,AM,'#4b9560',7,'#f4c8b4'); topf(2.3,1.8,.12,1.45,TE,'#4b9560',9,'#fbf3e0'); lampen2(BR)
def g_wachs(): # Vom Topf zum Baum
    dyn(lambda:[topf(-2.3+i*1.0,2.0,.12,(.95+.38*i)*(1+.13*max(0,math.sin(pi*max(0,min(1,F['wuchs']*2.2-i*.35))))),(BR,AM,TE,BR)[i],'#4b9560',i+2,('#f4c8b4',AM,'#fbf3e0','#f4c8b4')[i]) for i in range(4)])
    dyn(lambda:figur(2.05,1.9,.12,-.35,pose='wink',th=F['winkt'],s=1.15,**PB)); lampen2(AM)
def liste(x,y,z):
    for i,c in enumerate((TE,TE,AM,BR)): ball(x-.6,y,z+.92-i*.22,.07,mat(c,.6),(1,.3,1),12); box(x+.13,y,z+.89-i*.22,1.05-(i%2)*.25,.02,.07,mat(N3,.7),.005)
def g_poten(): # Gemeinsam sortieren: Was zuerst, was später
    wandbild(1.2,.62,1.75,1.15,liste); tisch(-.75,1.6,.12,2.5,.9,.78,HO); [box(-1.5+i*.75,1.55,.92,.62,.5,.09,mat((TE,AM,BR)[i],.7),.03) for i in range(3)]; [T.stapel(-1.5+i*.75,1.5,1.0,(7,4,2)[i],i+1) for i in range(3)]
    dyn(lambda:(figur(-1.5,2.6,.12,.25,pose='arbeit',s=1.12,kopf=(F['nick'],.1,0),**PE),figur(-.1,2.6,.12,-.35,pose='zeig',s=1.12,hand=(0,F['arm']),**PA),[T.brief3(a_,1.45,z_,1.0,r_) for a_,z_,r_ in F['blatt']])); lampen2()
def g_vorarbeit(): # Band und Prüfung
    bahn(-.2,3.6,((-1.5,.2),(-1.05,-.12),(.75,0),(1.15,0),(1.5,0))); geraet(-.2); figur(1.6,2.6,.12,.15,pose='halt',s=1.12,**PF); lampen2()
def g_wissen(): # Ordnerregal, die Antwort liegt schon auf dem Schirm
    for z in(.62,1.3):
        box(-1.0,3.55,z,2.6,.5,.07,mat(HO,.6),.02); [box(-2.15+i*.21,3.45,z+.05,.16,.36,.5-.04*(i%3),mat((TE,BR,AM,N3,'#efe0c2')[i%5],.75),.02) for i in range(12) if i!=7]
    tisch(1.0,2.2,.12,1.7,.9,.78,HO); schirm(1.15,2.3,1.08,1.3,.9,((-.35,.3,.72,TE),(-.35,.1,.44,TE))); figur(-.35,1.8,.12,-.6,pose='tipp',s=1.12,**PC); lampen2(TE)
def rad_(x,y,z,r,c,rot=0):
    n=round(r*17); m=mat(c,.6); cyl(x,y,z,r,.22,m,rx=pi/2,bev=.04,seg=40); [box(x+(r+.05)*math.cos(rot+i*2*pi/n),y+.0,z+(r+.05)*math.sin(rot+i*2*pi/n)-.075,.17,.22,.15,m,.03,ry=-(rot+i*2*pi/n)) for i in range(n)]; cyl(x,y-.14,z,r*.3,.12,mat('#f4e8cf',.6),rx=pi/2,bev=.03)
def g_greift(): # Räder, die ineinandergreifen
    dyn(lambda:(rad_(-1.0,2.9,1.25,.66,TE,F['rad']*2*pi/11),rad_(.12,2.9,1.62,.44,AM,.2-F['rad']*2*pi/7),rad_(.62,2.9,.86,.42,BR,.1+F['rad']*2*pi/7),figur(1.75,2.2,.12,.35,pose='zeigl',s=1.12,hand=(0,F['arm']),**PD))); topf(-2.0,1.7,.12,1.1,BR,'#4b9560',6); lampen2()
def g_betreu(): # Warten und nachstellen
    bahn(.9,3.4,((-1.4,0),(-1.0,0),(1.0,0),(1.4,0))); geraet(1.0); dyn(lambda:(figur(-1.0,1.7,.12,-.7,pose='arbeit',s=1.12,muetze=BR,kopf=(F['nick'],0,0),**{**PE,'hemd':'#c4552f'}),tube([(-.62,1.25,1.05),(-.62+.41*math.cos(.67+F['schl']),1.22,1.05+.41*math.sin(.67+F['schl']))],.045,mat('#c9ccd0',.35,metal=.8)))); box(-2.15,1.6,.12,.85,.5,.42,mat(BR,.6),.05); tube([(-2.4,1.6,.54),(-2.4,1.6,.75),(-1.9,1.6,.75),(-1.9,1.6,.54)],.035,mat(N1,.5)); lampen2(AM)
def g_schul(): # Eine Gruppe, eine Tafel
    wandbild(0,.62,2.0,1.15,lambda x,y,z:(box(x-.4,y,z+.62,.85,.02,.28,mat(AM,.7),.04),box(x+.35,y,z+.2,.9,.02,.28,mat(TE,.7),.04)))
    dyn(lambda:(figur(1.5,2.9,.12,.6,pose='zeigl',s=1.12,hand=(0,F['arm']),**PD),[figur(x,1.5,.12,r_,pose=po,s=1.1,meld=F['meld'] if po=='meld' else 0,kopf=(F['nick']*(1 if x<0 else -1),0,0),**p) for x,r_,po,p in((-2.25,-.6,'halt',PF),(-1.3,-.5,'meld',PE),(2.35,.6,'steh',PA))])); lampen2(TE)
GES=dict(laden=[g_laden],buero=[g_buero],nacht=[g_nacht],betrieb=[g_betrieb],start=[g_start],pflege=[g_pflege],wachs=[g_wachs],poten=[g_poten],umset=[g_vorarbeit,g_wissen,g_greift],betreu=[g_betreu],schul=[g_schul])
RAUMF=dict(nacht=('#46598c','#7a5236'),laden=('#e9b56a','#a8693a'),buero=('#a8785c','#8a5a38'),betrieb=('#d9774c','#8c5a38'))
# ---- Dächer
def dachrand(x0,x1,z,y=-.5): box((x0+x1)/2,y,z,x1-x0,.24,.22,mat(CR_,.6),.07)
def kamin(x,z,c):
    with grp(x,2.2,z): tonform([(re(0,0,.72,1.9),-.36,.72)],[],mat(c,.85),.04,4,.02); box(0,0,1.86,.95,.92,.18,mat(BD,.8),.05); cyl(0,0,2.02,.17,.3,mat('#b5694a',.8),.14,16,.03); klump(.0,0,2.06,.44,.44,.13)
def rundfenster(x,z,r=.5,y=0):
    cr=mat(CR_,.6); cyl(x,y+.02,z-.09,r*1.12,.18,cr,rx=pi/2,bev=.05); cyl(x,y-.04,z-.06,r*.88,.12,scheibe(e=1),rx=pi/2); box(x,y-.12,z-r*.86,.06,.06,r*1.72,cr,.02); box(x,y-.12,z-.03,r*1.72,.06,.06,cr,.02)
def flaeche(x,z,t,k,y0,y1,H,m,seed): # Dachfläche zum Betrachter samt Schneedecke
    dk=mat('#3a3f55',.8); tt=t; me=meshf(lambda bm:(lambda v:[bm.faces.new([v[i] for i in q_]) for q_ in((0,1,3,2),(0,2,5,4),(1,6,7,3),(2,3,7,5),(0,4,6,1),(4,5,7,6))])([bm.verts.new(p) for p in((x-t,y0,z-.06),(x+t,y0,z-.06),(x-k,y1,z+H-.04),(x+k,y1,z+H-.04),(x-t,2*y1-y0,z-.06),(x-k,y1+.05,z+H-.04),(x+t,2*y1-y0,z-.06),(x+k,y1+.05,z+H-.04))])); obj(me,dk,.0)
    T.walm(x,z,t,k,y0,y1,H,m,seed)
    if k<t-.1:
        for s in(-1,1): tube([(x+s*t,y0-.02,z+.1),(x+s*k,y1-.03,z+H+.08)],.14,m,res=1)
    n=round(2*k/.55); [cyl(x-k+(i+.5)*2*k/n,y1,z+H-.27+.05,.18,2*k/n*1.04,m,ry=pi/2,bev=.03,seg=18) for i in range(n)]
    if not SCHNEE: return
    a=math.atan2(H,y1-y0); ny,nz=-math.sin(a),math.cos(a)
    def fl(bm):
        V=[]; N=max(8,round(t*2)); 
        for d in(.03,.3):
            for u in(.3,1.03):
                for i in range(N+1):
                    s=-1+2*i/N; uu=u+(.07*math.sin(i*1.9+seed)+.05*math.sin(i*.83) if u<1 else 0); hw=(t+(k-t)*min(1,uu))-.05; V.append(bm.verts.new((x+s*hw,y0+(y1-y0)*uu+ny*d,z+.07+H*uu+nz*d)))
        g=lambda a_,b_,i:V[(a_*2+b_)*(N+1)+i]
        for i in range(N): [bm.faces.new(p) for p in((g(1,0,i),g(1,0,i+1),g(1,1,i+1),g(1,1,i)),(g(0,0,i),g(0,1,i),g(0,1,i+1),g(0,0,i+1)),(g(0,0,i),g(0,0,i+1),g(1,0,i+1),g(1,0,i)),(g(0,1,i),g(1,1,i),g(1,1,i+1),g(0,1,i+1)))]
        for i in(0,N): bm.faces.new((g(0,0,i),g(1,0,i),g(1,1,i),g(0,1,i)))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=obj(meshf(fl),sm_()); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.06; s_=o.modifiers.new('s','SMOOTH'); s_.iterations=9; r.use_smooth_shade=True
    haube(teile_([(x-k-.1,z+H+.16),(x+k+.1,z+H+.16)],8),y1-.35,y1+.4,.22,3)
def gaube(x,z,W,m):
    cr=mat(CR_,.6)
    with grp(x,-.42,z):
        tonform([([(-.72,0),(.72,0),(.72,.85),(0,1.45),(-.72,.85)],0,1.8)],[],W,.035,4,.012); rundfenster(0,.62,.34); [poly([(k*.98,.72),(0,1.52),(0,1.72),(k*1.1,.86)],-.24,1.9,m,.05) for k in(-1,1)]; haube(teile_([(-1.0,.88),(0,1.7),(1.0,.88)],5),-.3,1.6,.17,2)
def dachteil(art,b,W,m,mc):
    h=Z_T; cr=mat(CR_,.6); dk=mat('#2b3a44',.8)
    if art in('walm','traufe','mansard'): rinne(-b/2-.42,b/2+.42,h-.02,-.78); zapfen(-b/2-.35,b/2+.35,h-.1,-.72,int(b)+len(art))
    if art=='giebel':
        g=2.5 if b<10 else 3.0; tonform([([(-b/2,h-.3),(b/2,h-.3),(b/2,h),(0,h+g),(-b/2,h)],0,TIEF)],[(rund(0,h+1.05,.5),-.5,.9)],W,.05,5,.024,4); rundfenster(0,h+1.05,.5); dach(0,h,b,g,-.5,TIEF+.2,m,.5,3)
        a=math.atan2(g,b/2); [tube([(s*(b/2+.5*math.cos(a)),-.52,h-.5*math.sin(a)+.02),(s*b*.25,-.53,h+g*.5+.02),(0,-.52,h+g+.05)],.12,cr,res=1) for s in(-1,1)]; kamin(b*.27,h+.5,mc); [zapfen(*((-b/2-.35,-b*.2) if s<0 else (b*.2,b/2+.35)),0,-.56,5+s,.2,lambda x:h+g*(1-abs(x)/(b/2))-.06) for s in(-1,1)]
    elif art in('walm','traufe','mansard'):
        t=b/2+.5; k={'walm':b/2-2.1,'traufe':t,'mansard':b/2-.55}[art]; H=2.35 if art!='mansard' else 2.05; dachrand(-t+.05,t-.05,h-.1); dachrand(-b/2-.1,b/2+.1,h-.32,-.12); box(0,TIEF/2-.2,h-.12,b+.6,TIEF+.4,.16,dk,.03)
        flaeche(0,h+.12,t,k,-.55,1.75,H,m,4)
        if b<10:
            [gaube(x,h+.75,W,m) for x in((0,) if art=='walm' else (-1.9,1.9) if art=='mansard' else (0,))]
        else: [gaube(x,h+.75,W,m) for x in(-b*.33,0,b*.33)]
        kamin(b*.3 if b<10 else b*.42,h+1.3 if art!='walm' or b>10 else h+.5,mc)
    else:
        n=round(b/2.9); zb=b/n; zh=1.95; umr=[(-b/2,h-.3),(b/2,h-.3),(b/2,h)]+[p for i in range(n-1,-1,-1) for p in((-b/2+i*zb+.02,h+zh),(-b/2+i*zb,h))]
        tonform([(umr,0,TIEF)],[(rund(-b/2+i*zb+.84,h+.62,.36),-.5,.8) for i in range(n)],W,.05,5,.024,3); [rundfenster(-b/2+i*zb+.84,h+.62,.36) for i in range(n)]
        for i in range(n):
            X=-b/2+i*zb; l=i==n-1; p0,p1=(X+zb+(.4 if l else -.02),h-(.3 if l else -.02)),(X-.02,h+zh+.03)
            poly([p0,p1,(p1[0],p1[1]+.14),(p0[0],p0[1]+.14)],-.42,5.0,mat('#2b574f',.8),.04); T.handziegel((p0[0],p0[1]+.12),(p1[0]+.04,p1[1]+.12),-.48,TIEF+.2,m,seed=30+i)
            u_=lambda t,d=.2:(p1[0]+(p0[0]-p1[0])*t,p1[1]+(p0[1]-p1[1])*t+d); haube([u_(j/8) for j in range(8)],-.56,TIEF+.3,.24,i)
            tube([(p0[0],-.47,p0[1]+.06),(p1[0],-.47,p1[1]+.08)],.11,cr,res=1); tube([(X-.02,-.45,h+.02),(X-.02,-.45,h+zh+.06)],.1,cr,res=1); box(X-.05,2.2,h+.18,.05,3.9,zh-.3,scheibe(e=.8),.01)
        kamin(b/2-1.05,h+.35,mc)
# ---- Handgemachtes: Eckquader, Regenrinne, Eiszapfen, Efeu. Gleich an jedem Haus
KACHEL=3.9-.9/math.cos(NEIG) # so hoch ist die wiederholte Wandkachel: Die Quader gehen genau darin auf
def misch(c,d,u): a,b=[[int(x[i:i+2],16) for i in(1,3,5)] for x in(c,d)]; return '#'+''.join(f'{round(p*(1-u)+q_*u):02x}' for p,q_ in zip(a,b))
def quader(b,farbe,k):
    h=KACHEL/6; m=mat(misch(farbe,'#f4dcc0',.19),.85,var=.045); R=random.Random(3); n0=math.ceil((Z_GES+.2-8.35)/h); W=[R.uniform(-.025,.025) for _ in range(6)]; Q=[]
    for i in range(n0,int((Z_T-.55-8.35)/h)+1):
        for s_ in(-1,1): w=(.52 if (i+(s_>0))%2 else .36)+W[i%6]; Q.append(Matrix.Translation((s_*(b/2-w/2+.05),-.03,8.35+(i+.5)*h))@Matrix.Diagonal((w,.2,h-.035,1)))
    o=viele(Q,m,.055); o.modifiers['b'].segments=3
def rohr(b,k): # Fallrohr an der Hauskante
    s_=1 if k<=0 else -1; x=s_*(b/2+.13); m=mat('#8a5238',.45,metal=.35); tube([(x,-.2,.3),(x,-.2,Z_T-.55),(x-.02*s_,-.35,Z_T-.3),(x,-.62,Z_T-.12)],.085,m); tube([(x,-.2,.42),(x,-.34,.2),(x,-.5,.16)],.085,m)
    for z in(3.55,Z_T-1.0): cyl(x,-.2,z,.115,.09,m,bev=.02)
def zapfen(x0,x1,z,y,seed,d=.16,f=None):
    if not SCHNEE: return
    R=random.Random(seed); m=mat('#d5e4f7',.12,coat=.6); x=x0+R.random()*d
    while x<x1:
        if R.random()<.72: l=R.choice((.10,.14,.2,.3))*R.uniform(.8,1.2); zz=z if f is None else f(x); cyl(x,y,zz-l,.006,l,m,.034+l*.05,10)
        x+=d*R.uniform(.55,1.5)
def rinne(x0,x1,z,y): m=mat('#8a5238',.45,metal=.35); tube([(x0,y,z),(x1,y,z)],.105,m); [ball(x,y,z,.115,m,(.6,1,1),12) for x in(x0,x1)]
def efeu(seed=1,hoch=4.6,fuss=2.2): # rankt an der Hausecke, der Text bleibt frei
    R=random.Random(seed); G=[mat(c,.75) for c in('#2f6f4c','#3f8a58','#56995c','#245a44')]; L_=[]
    for j in range(5):
        x=R.uniform(-.25,.2); z=fuss; h=hoch*R.uniform(.55,1.0); P=[]
        while z<fuss+h: P.append((x,-.13,z)); x=max(-.42,min(.36,x+R.uniform(-.13,.13))); z+=.18
        tube(P,.022,mat('#5b4030',.9)); L_+=[(p,j) for p in P]
    for p,j in L_:
        u=(p[2]-fuss)/hoch
        for _ in range(3):
            if R.random()>1.05-u*.55: continue
            a=p[0]+R.uniform(-.17,.17); z=p[2]+R.uniform(-.09,.09); s_=.085*R.uniform(.75,1.3); ball(a,-.17-R.random()*.09,z,s_,R.choice(G),(1,.42,.86),10,(R.uniform(-.4,.1),R.uniform(-.7,.7),0)); SCHNEE and R.random()<.2 and ball(a,-.23,z+s_*.65,s_*.85,sm_(),(1,.6,.42),10)
HAUS['efeu']=dict(k=0,b=1.4); HAUS['efeu2']=dict(k=0,b=1.4)
exec(open('damenviertel.py').read())
# ---- Das Haus
def schild(x,b):
    z=Z_SCH-.0; box(x,-.12,z,b,.2,SCH_H,mat('#1a2c33',.6,bump=.1,scale=16),.09); r=mat('#c9a060',.45)
    for zz in(z-.03,z+SCH_H-.07): box(x,-.17,zz,b+.1,.24,.1,r,.045)
    for s in(-1,1): box(x+s*(b/2),-.17,z-.03,.1,.24,SCH_H+.06,r,.045)
    klumpen=haube(teile_([(x-b/2-.02,z+SCH_H+.03),(x+b/2+.02,z+SCH_H+.03)],8),-.3,.02,.13,6)
def fensterteil(x,g,W,rf,w=6.3):
    zz=Z_F; rahmen(x,zz,w,F_H,mat(CR_,.6),y=-.08,d=.3,b=.24,bank=False,sprossen=()); box(x,-.2,zz-.42,w+.75,.5,.2,mat('#e0d0ae',.75),.07)
    blumenkasten(x,-.4,zz-.24,w*.94,int(abs(x)*7)+4,BR); raum(x-w/2-.15,x+w/2+.15,zz-.85,zz+F_H+.3,4.0,*rf)
    zapfen(x-w/2-.3,x+w/2+.3,zz-.42,-.42,int(x)+9,.24)
    if SCHNEE: haube(teile_([(x-w/2-.2,zz+F_H+.16),(x+w/2+.2,zz+F_H+.16)],9),-.24,.0,.09,3)
    with grp(x,.0,zz-.86,0,1.13): g()
def tuerteil(x):
    dyn(lambda:tuerF(x,.32,1.5,2.2,'#d9a043')); box(x,2.35,.2,2.2,.08,2.7,mat('#f0b05a',.8,.55),0); [box(x+s*1.0,1.3,.2,.08,2.2,2.7,mat('#c98a4a',.85),0) for s in(-1,1)]; box(x,1.3,.12,2.2,2.2,.1,mat('#8a5a38',.7),0); licht(x,1.2,2.2,55,'#ffb45e',r=.25)
    for i in(0,1): box(x,-.65-.45*i,0,2.4+.3*i,.6,.32-.16*i,mat('#a79c85',.9),.05)
    for s in(-1,1): wandlampe(x+s*1.35,1.98,34)
def klein_(x): # Fenster im Erdgeschoss
    box(x,-.03,1.18,1.45,.08,1.15,scheibe(e=.75),0); rahmen(x,1.18,1.45,1.15,mat(CR_,.6),y=-.08,d=.24,b=.17,sprossen=(.5,),quer=(.55,)); SCHNEE and klump(x,-.32,1.0,.85,.16,.08)
def laterne2(x,y): laterne(x,y,e=170,s=.92); klump(x,y,3.32,.19,.19,.08)
def welle(seed,n,L=24.): # Rauschen in x, das sich nach L wiederholt (-1..1)
    R=random.Random(seed); W=[(k,R.uniform(.5,1)/k**.45,R.uniform(0,2*pi)) for k in n]; g=sum(w[1] for w in W)
    return lambda x:sum(a*math.sin(2*pi*k*x/L+p) for k,a,p in W)/g
def hangmat(vorn,hinten): # vorn wie die Straße beleuchtet, hinten im Ton des Tals
    m=D.materials.new('hang'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.92; L=n.links.new
    g=n.nodes.new('ShaderNodeNewGeometry'); t=n.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],t.inputs[0]); z=n.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1.1; L(g.outputs['Position'],z.inputs['Vector'])
    a=n.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=1.3; L(z.outputs[0],a.inputs[0]); L(t.outputs[1],a.inputs[2])
    r=n.nodes.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs[1].default_value=.7; r.inputs[2].default_value=2.9; L(a.outputs[0],r.inputs[0])
    c=n.nodes.new('ShaderNodeMix'); c.data_type='RGBA'; c.inputs[6].default_value=lib.edel(vorn,0); c.inputs[7].default_value=lib.edel(hinten,0); L(r.outputs[0],c.inputs[0]); L(c.outputs[2],b.inputs['Base Color'])
    lib.M[('hang'+vorn,.92,0,0,0,0,0,0,8)]=m; return m
BUSCH=[(-10.6,1.5,.9,.5),(-6.3,1.1,.6,.34),(-1.9,1.7,1.3,.5),(3.1,1.2,.7,.36),(7.4,1.6,1.0,.55),(10.2,1.0,.5,.3)]
def grpz(x,y,z,fn):
    with grp(x,y,z): fn()
def hang(x0,x1): # Böschung hinter dem Pflaster: Schneewehen oder Gras, wiederholt sich alle 24 Einheiten
    n1,n2,n3=welle(3,(2,3,5,7,10)),welle(5,(1,3,4,7)),welle(8,(5,8,11,17,23)); n4,n5=welle(11,(3,5,8)),welle(13,(4,7,11,13)); st=lambda t:(lambda u:u*u*(3-2*u))(min(1,max(0,t)))
    vk=lambda x:-.3+.55*n3(x)
    def H(x,y):
        yr=2.5+.7*n2(x); zr=.62+.62*n1(x); h=zr*st((y-.5)/(yr-.5)) if y<yr else zr*(1-.8*st((y-yr)/2.2))
        yv=.75+.22*n4(x); zv=max(.05,.24+.34*n5(x)); v=zv*math.exp(-((y-yv)/.42)**2) # vordere Wehe
        return (max(h,v)+.35*min(h,v)+.15)*st((y-vk(x))/.3)-.09*(1-st((y-vk(x))/.16))
    N=int((x1-x0)/.075); Y=[-.7+i*.05 for i in range(38)]+[1.25+i*.12 for i in range(32)]; v=[(x0+(x1-x0)*i/N,y,H(x0+(x1-x0)*i/N,y)) for i in range(N+1) for y in Y]; k=len(Y)
    me=D.meshes.new('m'); me.from_pydata(v,[],[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(N) for j in range(k-1)]); me.update(); obj(me,hangmat('#e4dfe6','#a9aed0') if SCHNEE else hangmat('#5a8a50','#889163'),smooth=True)
    R=random.Random(21); X=[]; wd=lambda x:[q for q in(x-24,x,x+24) if x0+.5<q<x1-.5]
    def halme(l,m): # Grasbüschel als ein Netz
        V=[];F=[]
        for x,y,z,h,bx,by,r in l:
            for j,(dx,dz,w) in enumerate(((0,0,r),(bx*.35,h*.55,r*.8),(bx,h,0.004))): i0=len(V); V+=[(x+dx+w*math.cos(a),y+by*(dz/h)+w*math.sin(a),z+dz) for a in(0,2.1,4.2)]; j and F.extend([(i0-3+q,i0-3+(q+1)%3,i0+(q+1)%3,i0+q) for q in range(3)])
        if V: me=D.meshes.new('m'); me.from_pydata(V,[],F); me.update(); obj(me,m,smooth=True)
    def bueschel(k,yb,hh,m,je=(5,9),dichte=None):
        l=[]
        for i in range(k):
            x=R.uniform(-12,12); y=yb(x)+R.gauss(0,.12); s_=R.uniform(.65,1.25)
            for j in range(R.randint(*je)): a=R.gauss(0,.11); h=hh*s_*R.uniform(.55,1.1); q=(a*1.6+R.gauss(0,.05),R.gauss(0,.04),R.uniform(.036,.056)); [l.append((p+a,y+R.gauss(0,.05),H(x+a,y)-.03,h,*q)) for p in wd(x)]
        halme(l,m)
    H0=H; kamm=lambda x:2.3+.7*n2(x)
    if SCHNEE:
        bueschel(9,lambda x:1.3,.32,mat('#8d7a5c',.9),(3,5))
        for i,(x,y,w,h) in enumerate(BUSCH): [grpz(p,y,H(x,y)-.24,lambda:T.hecke(-w/2,w/2,0,h,40+i)) for p in wd(x)]
    else:
        bueschel(120,lambda x:vk(x)+.22,.2,mat('#4f8f56',.85)); bueschel(150,lambda x:R.uniform(.5,2.),.23,mat('#649a55',.85)); bueschel(150,kamm,.27,mat('#74935c',.9))
        [grpz(p,y,H(x,y)-.24,lambda:T.hecke(-w/2,w/2,0,h,40+i)) for i,(x,y,w,h) in enumerate(BUSCH) for p in wd(x)]
        ku=[[],[],[]]
        for i in range(34): # niedrige Blattkissen
            x=R.uniform(-12,12); y=R.choice((.45,.9,1.6,2.2))+R.gauss(0,.12); g=R.randrange(3)
            for j in range(R.randint(4,8)): a,c=R.gauss(0,.2),R.gauss(0,.08); r=R.uniform(.09,.17); [ku[g].append(((p+a,y+c,H(x+a,y+c)+r*.45),r)) for p in wd(x)]
        [kugeln(l,mat(c,.85)) for l,c in zip(ku,('#3c8a5c','#4f9a58','#5d8a52'))]
        for i in range(74):
            x=R.uniform(-12,12); y=R.choice((.4,.8,1.3,1.9))+R.gauss(0,.15); h=R.uniform(.22,.44); c=mat(R.choice((AM,'#f4c8b4','#fbf3e0',BR,'#c98fb8','#fbf3e0')),.7)
            for p in wd(x):
                z=H(x,y); tube([(p,y,z-.02),(p+.02,y-.02,z+h)],.013,mat('#3c8a5c',.8),res=2); [ball(p+.02+.052*math.cos(a*1.257),y-.05,z+h+.052*math.sin(a*1.257),.04,c,(1,.5,1),8) for a in range(5)]; ball(p+.02,y-.075,z+h,.032,mat('#e0a23a',.6),seg=8)
def boden(b,hinten=False,nur_schatten=False):
    x0,x1=-b/2-RAND-2,b/2+RAND+2; hang(x0,x1) if hinten else fang(box(0,2.0,-.12,x1-x0,4.4,.12,mat('#777777',.9),.03))
    if nur_schatten: fang(box(0,-1.3,-.1,x1-x0,2.9,.16,mat('#777777',.9),0)); return # Straße kommt aus dem durchgehenden Bild
    pflaster(x0,x1,-2.7,.15,.0,mat('#a3957c',.8,var=.1),.5,21,.12); box(0,-2.88,-.1,x1-x0,.3,.2,mat('#a7a08f',.85),.06)
    R=random.Random(7); Q=[]
    for j in range(2):
        x=x0
        while x<x1: w=R.uniform(.8,1.35); Q.append(Matrix.Translation((x+w/2,-2.9,-.32-j*.4))@Matrix.Diagonal((w-.05,.3,.36,1))); x+=w
    o=viele(Q,mat('#6e7484',.85,var=.1),.06); o.modifiers['b'].segments=3; box(0,-2.8,-1.1,x1-x0,.2,1.0,mat('#3f4a68',.85),0)
def sockelteil(b,W):
    m=mat('#8f8c88',.85,var=.1); R=random.Random(4); Q=[]
    for j in range(2):
        x=-b/2-.08
        while x<b/2+.07:
            w=min(R.uniform(.7,1.15),b/2+.08-x); 
            if w>.2 and not any(abs(x+w/2-t)<.95+w/2 for t in TX): Q.append(Matrix.Translation((x+w/2,-.02,.2+j*.36))@Matrix.Diagonal((w-.05,.26,.33,1)))
            x+=w
    viele(Q,m,.06).modifiers['b'].segments=3; box(0,-.08,Z_GES,b+.34,.44,.26,mat(CR_,.6),.09)
    zapfen(-b/2-.05,b/2+.05,Z_GES+.02,-.26,12,.3)
    if SCHNEE: haube(teile_([(-b/2-.12,Z_GES+.25),(b/2+.12,Z_GES+.25)],int(b)),-.28,.0,.1,5)
def leute(n):
    y=-1.5
    if n=='web': figur(-1.7,y,.06,.9,pose='geh',s=1.22,**{**PC,'hemd':'#e2b55c'}); fahrrad(3.3,-1.0,.12,TE,1.05); topf(-3.4,-.7,.06,1.35,BR,'#3c8a5c',8,'#f4c8b4')
    elif n=='chat': figur(2.35,y,.06,.75,pose='tipp',s=1.22,**PE); T.briefkasten(3.6,-1.0,.06,.85); topf(-3.4,-.7,.06,1.35,TE,'#3c8a5c',9,'#fbf3e0'); katze(-2.2,-1.2,.06,.4,'#e08a3c',1.25)
    elif n=='ki': figur(-2.0,y,.06,-.3,pose='wink',th=.35,s=1.22,**PF); hund(-.65-.4,y-.2,.06,-.6,s=1.25,wedel=.4); T.kisten(3.2,-1.1); topf(-3.45,-.7,.06,1.35,'#efe0c2','#3c8a5c',10,AM)
    else:
        b=HAUS[n]['b']/2; R=random.Random(n); p=R.sample([PA,PB,PC,PD,PE,PF],2)
        figur(-min(b-1.4,3.6 if b>10 else 2.3),y,.06,.7,pose=R.choice(['geh','steh','wink']),s=1.22,**p[0]); topf(b-.7,-.7,.06,1.35,BR,'#3c8a5c',8,'#f4c8b4'); topf(-b+.6,-.7,.06,1.35,TE,'#3c8a5c',9,AM)
        if b>10: figur(5.6,y,.06,-.6,pose='geh',s=1.22,**p[1]); hund(6.9,y-.1,.06,-1.2,s=1.25); T.briefkasten(-6.6,-1.0,.06,.85); [laterne2(s*b*.62,-2.1) for s in(-1,1)]
def tafel_(b,w,x): # Tontafel für das bezahlte Angebot
    z0,z1=4.9,8.4; n=10; r=.34; P=[]
    for cx,cz,a0 in((x+w/2-r,z1-r,0),(x-w/2+r,z1-r,pi/2),(x-w/2+r,z0+r,pi),(x+w/2-r,z0+r,1.5*pi)): P+=[(cx+r*math.cos(a0+i*pi/2/n),cz+r*math.sin(a0+i*pi/2/n)) for i in range(n+1)]
    tonform([(P,-.24,.34)],[],mat('#fff1d2',.8),.05,5,.012,2)
    e_m=mat('#fff1d2',.8).node_tree.nodes['Principled BSDF']; e_m.inputs['Emission Color'].default_value=(1,.72,.36,1); e_m.inputs['Emission Strength'].default_value=.42
    for s in(-1,1): ball(x+s*(w/2-.27),-.27,z1-.27,.08,mat('#c9a060',.45),(1,.5,1),16)
    if SCHNEE: haube(teile_([(x-w/2+.25,z1-.02),(x+w/2-.25,z1-.02)],9),-.26,.02,.11,8)
def tanne2(H,r0,seed): # Tanne aus gedrückten Tonzapfen, Schnee liegt auf den Zweigen
    R=random.Random(seed); m=mat('#2f6b58',.8,var=.16); cyl(0,0,0,.2,.9,mat(HD,.85),.16,12); cyl(0,0,.6,r0*.55,H-.9,mat('#234f43',.9),.05,18); n=max(6,round(H/.62))
    for i in range(n):
        u=i/(n-1); z=.75+(H-1.0)*u; r=r0*(1-u)**.9+.1; k=max(5,round(r*8.5)); gr=.34*(1-u*.55)
        for j in range(k):
            a=(j+.5*(i%2))*2*pi/k+R.uniform(-.06,.06); x,y=r*.72*math.cos(a),r*.72*math.sin(a); L_=max(.2,r*.52)
            ball(x,y,z,1,m,(L_,gr*.62,gr*.44),16,(0,.5,a)); SCHNEE and R.random()<.72 and ball(x*.97,y*.97,z+gr*.3,1,sm_(),(L_*.78,gr*.5,gr*.26),14,(0,.5,a))
    ball(0,0,H-.08,.14,m if not SCHNEE else sm_(),(1,1,1.9),14)
def luecke(): # Hecke und Laterne zwischen zwei Häusern
    T.hecke(-2.0,-.55,1.2,.95,5); T.hecke(.85,2.0,1.2,.95,6); wehe(-2.2,2.2,.6,3); laterne2(.15,-2.0)
HAUS['luecke']=dict(k=0,b=2.4)
def brett(b): # Stehendes Schild am Weg: der kostenlose erste Schritt
    w=b-.6; z0,z1=1.5,9.0
    for s_ in(-1,1): X=s_*(b/2-.9); box(X,.12,.0,.34,.34,z1+.35,mat(HO,.7),.09); klump(X,.12,z1+.4,.24,.24,.1); box(X,.12,.0,.62,.62,.34,mat('#8f8c88',.85),.08)
    box(0,-.14,z0,w,.24,z1-z0,mat('#1a2c33',.6,bump=.1,scale=16),.12); r=mat('#c9a060',.45)
    for zz in(z0-.05,z1-.09): box(0,-.2,zz,w+.14,.28,.14,r,.06)
    for s_ in(-1,1): box(s_*w/2,-.2,z0-.05,.14,.28,z1-z0+.1,r,.06)
    haube(teile_([(-w/2-.02,z1+.06),(w/2+.02,z1+.06)],int(b)),-.4,.05,.15,6); boden(b,nur_schatten=True)
    R=random.Random(int(b)); figur(b/2-2.4,-1.6,.06,-.5,pose='geh',s=1.22,**PF) if b>10 else None; topf(-b/2+.5,-1.0,.06,1.35,BR,'#3c8a5c',8,'#f4c8b4')
HAUS['brett']=dict(k=0,b=27); HAUS['brettm']=dict(k=0,b=18.6); HAUS['brettn']=dict(k=0,b=8); HAUS['weg']=dict(k=0,b=27)
def fang(o): o.is_shadow_catcher=True; return o
def traegt(fn): return grp(0,-.5,.0)
def mit(x,y,rot,s_,fn,**k): # Figur, die etwas in beiden Händen trägt
    figur(x,y,.06,rot,pose='arbeit',s=s_,**k)
    with grp(x,y,.06,rot,s_): fn()
def werkzeug(x,y,rot):
    with grp(x,y,.06,rot): box(0,0,0,.62,.34,.32,mat(BR,.6),.05); box(0,0,.3,.64,.36,.06,mat(BD,.6),.02); tube([(-.2,0,.34),(-.2,0,.54),(.2,0,.54),(.2,0,.34)],.035,mat(N1,.5))
buch=lambda c:(lambda:(box(.03,-.5,1.02,.4,.3,.09,mat(c,.7),.02),box(.05,-.5,1.11,.36,.28,.07,mat('#f6ead0',.8),.015)))
LEUTE=dict(p1=lambda:figur(0,-1.5,.06,1.5,pose='steh',s=1.14,kopf=(.25,-.22,0),**{**PC,'hemd':'#e2b55c'}),
 p2=lambda:(figur(-.5,-1.5,.06,.75,pose='tipp',s=1.14,**PE),T.briefkasten(.75,-1.0,.06,.85)),
 p3=lambda:(figur(-.35,-1.5,.06,2.0,pose='wink',th=.35,s=1.14,kopf=(.1,-.25,0),**PF),hund(.6,-1.75,.06,-.9,s=1.25,wedel=F['wedel'],kopf=(.3+F['hkopf'],-.1,0))),
 p4=lambda:fahrrad(0,-1.0,.12,TE,1.05),p5=lambda:katze(0,-1.2,.06,.4,'#e08a3c',1.25,schw=F['ksch'],zu=F['zu'],kopf=(0,F['hdreh'],0)),
 p6=lambda:(figur(-.5,-1.4,.06,-1.9,pose='zeig',s=1.14,hand=(0,.12),kopf=(-.1,-.25,0),**PD),figur(.6,-1.6,.06,-2.1,s=1.14,kopf=(.35,-.25,0),**PB)),
 p7=lambda:mit(0,-1.5,1.25,1.14,lambda:topf(0,-.52,.82,1.0,AM,'#4b9560',5,'#fbf3e0'),kopf=(.1,-.12,0),**PA),
 p8=lambda:mit(0,-1.5,-1.35,1.14,lambda:topf(0,-.52,.82,1.3,BR,'#4b9560',3,'#f4c8b4'),kopf=(-.1,-.14,0),**{**PF,'hemd':'#4f7f9a','haar':'#3a2519','frisur':'kurz','muetze':BR}),
 p9=lambda:figur(0,-1.5,.06,-1.0,pose='tipp',s=1.14,kopf=(0,.18,0),**{**PA,'hemd':'#c98f55','haar':'#17100c','haut':1}),
 p10=lambda:mit(0,-1.5,1.35,1.14,buch('#2a7a74'),kopf=(.1,-.1,0),**{**PE,'hemd':'#d08f34'}),
 p11=lambda:(figur(-.35,-1.5,.06,1.9,pose='zeig',hand=(-.05,.15),s=1.14,kopf=(.2,-.25,0),muetze=AM,**{**PE,'hemd':'#c4552f'}),werkzeug(.55,-1.7,.2)),
 p12=lambda:(mit(-.5,-1.45,1.3,1.14,buch(BR),kopf=(.1,-.12,0),**PD),mit(.55,-1.65,1.5,1.14,buch('#d08f34'),kopf=(-.3,-.05,0),**{**PC,'hemd':'#5b7fae'})),
 p13=lambda:mit(0,-1.5,-1.3,1.14,buch('#3f8a58'),kopf=(-.1,-.12,0),**{**PA,'hemd':'#8a4658'}),
 p14=lambda:(mit(-.4,-1.5,1.4,1.14,lambda:box(0,-.52,.88,.56,.42,.4,mat('#b98a5a',.85),.03),**{**PB,'hemd':'#3c8a5c'}),figur(.75,-1.45,.06,-1.9,pose='zeig',s=1.14,kopf=(-.1,-.25,0),**{**PD,'haar':'#241711','haut':2})))
def vogel_(x,y,z,rot,s,c='#5a6478',b='#d9824a'): # Rotkehlchen aus Ton. fl: 0 sitzt, -1..1 Flügelschlag; vk: Kopf (nicken, drehen)
    with grp(x,y,z,rot,s):
        m=mat(c,.8,var=.1); w=mat('#efe2cc',.8); fl=F['fl']; ball(0,0,.17,.135,m,(1,1.35,.95),20,(-.25,0,0)); ball(0,-.075,.155,.108,mat(b,.8),(.95,1,1),18); ball(0,.0,.075,.09,w,(.9,1.1,.6),14); box(0,.21,.17,.09,.2,.03,m,.012,rx=.25)
        with grp(0,-.09,.31) as g: g.rotation_euler=(F['vk'][0],0,F['vk'][1]); ball(0,0,0,.092,m,seg=18); ball(0,-.045,-.012,.066,mat(b,.8),(.95,.8,.95),14); cyl(0,-.085,-.0,.018,.055,mat('#e0a23a',.5),.002,8,rx=pi/2); [ball(k*.048,-.068,.026,.014,mat(N1,.2),seg=8) for k in(-1,1)]
        for k in(-1,1):
            if fl==0: ball(k*.115,.045,.18,.1,mat('#48516a',.8),(.32,1.25,.72),14,(-.3,0,0))
            else: ball(k*.24,.02,.22+.13*fl,.17,mat('#48516a',.8),(1.1,.62,.13),14,(0,-k*.75*fl,0))
            fl==0 and tube([(k*.04,0,.06),(k*.045,-.02,0),(k*.045,-.06,-.004)],.009,mat('#c98a4a',.6),res=2)
def falter_(c): # Schmetterling
    with grp(0,-1.5,1.,.5): 
        a=1.25*F['fl']; tube([(0,-.12,0),(0,.1,.0)],.022,mat(N1,.6))
        for k in(-1,1):
            with grp(0,0,0) as g: g.rotation_euler=(0,-k*a,0); ball(k*.13,-.05,0,.12,mat(c,.7),(1,.85,.12),16); ball(k*.1,.09,0,.085,mat(AM,.7),(1,.9,.12),14)
def schlitten_(x,y): # Schlitten im Winter, Bollerwagen im Sommer
    with grp(x,y,.06,pi/2):
        if SCHNEE: [tube([(k*.16,-.42,.2),(k*.16,-.34,.03),(k*.16,.32,.02)],.022,mat(N1,.4),res=6) for k in(-1,1)]; [box(k*.09,0,.17,.12,.66,.04,mat('#d9a043',.7),.015) for k in(-1,0,1)]; [box(0,v,.03,.36,.05,.15,mat(HO,.7),.01) for v in(-.2,.2)]
        else: box(0,0,.16,.42,.7,.26,mat(TE,.7),.05); [cyl(k*.25,v,.13,.12,.05,mat(HO,.7),ry=pi/2,bev=.015,seg=18) for k in(-1,1) for v in(-.22,.22)]; [ball(.1*k,.1*j,.44,.11,mat(('#4b9560',AM,BR)[(j+k)%3],.8),seg=12) for k in(-1,1) for j in(-1,0,1)]
def gang1(): g=F['gang']; lib.FEST=True; figur(-.25,-1.5,.06,pi/2,s=1.14,gang=g,gw=.3,muetze=TE if SCHNEE else None,**PA); hund(.95,-1.62,.06,pi/2,s=1.2,gang=(2*g+.2)%1,wedel=.7*math.sin(4*pi*g)); tube([(.08,-1.6,.98),(.45,-1.62,.62),(.80,-1.62,.58)],.014,mat(N1,.6),res=8); lib.FEST=False
def gang2(): g=F['gang']; lib.FEST=True; figur(.35,-1.5,.06,pi/2,s=.86,gang=g,gw=.3,muetze=BR if SCHNEE else AM,**{**PF,'hemd':'#d08f34'}); tube([(.2,-1.55,.62),(-.15,-1.55,.33),(-.42,-1.55,.24)],.013,mat(HO,.7),res=8); schlitten_(-.85,-1.55); lib.FEST=False
def gang3():
    g=F['gang']; lib.FEST=True; figur(0,-1.5,.06,pi/2,s=1.14,gang=g,gw=.3,muetze=BR if SCHNEE else None,**{**PB,'hemd':'#2a5f7a'}); w_=.05*math.sin(4*pi*g); tube([(.3,-1.6,1.12),(.62,-1.62,1.38)],.02,mat(HO,.7)); tube([(.62,-1.62,1.38),(.62+w_,-1.62,1.16)],.01,mat(N1,.5)); cyl(.62+w_,-1.62,.9,.1,.24,mat('#ffc46a',.3,6),.1,16,.03); cyl(.62+w_,-1.62,1.13,.08,.05,mat(N1,.4),.03,14); licht(.75+w_,-1.75,1.0,16,r=.08); lib.FEST=False
LEUTE.update(vogel=lambda:vogel_(0,-1.5,.06,.75,1.25),falter=lambda:falter_('#e8b04a'),falter2=lambda:falter_('#8fb4e8'),gang1=gang1,gang2=gang2,gang3=gang3)
def beet(x0,x1,y,seed): # Sommer: Blumen am Haus
    if SCHNEE: return
    R=random.Random(seed); G=[mat(c,.8) for c in('#3c8a5c','#4f9a58','#2f7a50')]
    for i in range(int((x1-x0)*13)): x=x0+R.random()*(x1-x0); ball(x,y+R.uniform(-.12,.12),.12+R.random()*.1,.12,R.choice(G),(1,.8,1.1),10)
    for i in range(int((x1-x0)*8)):
        x=x0+R.random()*(x1-x0); yy=y+R.uniform(-.16,.1); h=R.uniform(.34,.72); tube([(x,yy,.1),(x+R.uniform(-.05,.05),yy-.02,h)],.014,G[0],res=2); c=mat(R.choice((AM,'#f4c8b4','#fbf3e0',BR,'#c98fb8')),.7)
        for a in range(5): ball(x+.058*math.cos(a*1.257),yy-.05,h+.058*math.sin(a*1.257),.044,c,(1,.5,1),8)
        ball(x,yy-.075,h,.035,mat('#e0a23a',.6),seg=8)
def leine(): # zwischen zwei Häusern: Wäsche im Sommer, Lichterkette im Winter
    P=[(-1.5+i*.25,-.5,8.0-.42*(1-((i-6)/6)**2)) for i in range(13)]; tube(P,.018,mat('#e9dcc0' if not SCHNEE else N1,.7),res=4)
    if SCHNEE: [(cyl(x,y,z-.1,.035,.09,mat(N1,.5),seg=10),ball(x,y,z-.17,.078,mat('#ffc873',.4,7),(1,1,1.25),14)) for x,y,z in P[1:-1]]; return
    for i,(x,c,w,h) in enumerate(((-.95,'#fbf3e0',.42,.6),(-.38,BR,.46,.5),(.2,'#8fb4d8',.34,.66),(.78,AM,.5,.52))):
        z=8.0-.42*(1-(x/1.5)**2); r=math.atan(.42*2*x/2.25); tonform([(re(x,z-h,w,h),-.53,.05)] if i!=1 else [([(x-.16,z-h),(x+.16,z-h),(x+.16,z-.2),(x+.27,z-.26),(x+.31,z-.12),(x+.13,z),(x-.13,z),(x-.31,z-.12),(x-.27,z-.26),(x-.16,z-.2)],-.53,.05)],[],mat(c,.85),.02,4,.012); [box(x+k*w*.36,-.56,z-.06,.045,.05,.13,mat(HO,.7),.01) for k in(-1,1)]
for k_ in LEUTE: HAUS[k_]=dict(k=0,b=1.4)
HAUS['leine']=dict(k=0,b=1.4); HAUS['tafel']=dict(k=0,b=8); HAUS['quer']=dict(k=0,b=18.6)
def strasse_(n): # Figuren, die sich vor dem Haus bewegen
    if n=='web' and F['p1']: x,y,z,rot,d,v,ko,tr=F['p1']; mitgeh(x,y,z,rot,d,v,ko,tr)
    if n=='chat' and F['frage'] is not None:
        kf=F['p2k']; figur(1.95,-1.5,.06,.75,pose='tipp',s=1.14,kopf=kf,**PE); T.briefkasten(3.2,-1.0,.06,.85)
        with grp(1.95,-1.5,.06,.75,1.14): box(0,-.47,1.0,.15,.05,.26,mat(N1,.3),.02,rx=-.5); box(0,-.44,1.03,.11,.03,.2,mat('#cfe0ff',.4,1.4),.01,rx=-.5)
        F['frage']>.03 and sprech(1.2,-1.6,3.0,.62*F['frage'],'?')
def mitgeh(x,y,z,rot,d,v,ko,tr):
    p={**PC,'hemd':'#e2b55c'}
    if not tr: return T.geh(x,y,z,rot,d,v,1.14,kopf=ko,**p)
    alt=lib.figur
    lib.FEST=True; figur(x,y,z,rot,pose='arbeit',s=1.14,kopf=ko,**(dict(gang=(d/(4*.3*1.14))%1,gw=max(.3*v,.001)) if v>.02 else {}),**p); lib.FEST=False
    with grp(x,y,z,rot,1.14): topf(0,-.52,.82,1.0,TE,'#4b9560',3,'#f4c8b4')
def bau(n):
    global TX
    h=HAUS[n]; b=h['b']
    if n in LEUTE: n[:4]!='falt' and fang(box(0,-1.3,-.1,9,3.1,.16,mat('#a3957c',.8),0)); return dyn(LEUTE[n]) if FILM else LEUTE[n]()
    if n in('tafel','quer'): fang(box(0,.5,2,b,1,14,mat('#777777',.8),0)); return tafel_(b,7.1 if n=='tafel' else 17.1,0)
    if n=='luecke': return luecke()
    if n=='leine': return leine()
    if n[:4]=='efeu': return efeu(3 if n=='efeu' else 8,4.4 if n=='efeu' else 3.4)
    if n=='weg': return boden(b,True)
    if n[:5]=='brett': return brett(b)
    wm=putz(h['f']); G=GES[h['g']]; breit=b>10
    FW=6.3 if not breit or len(G)==1 else 4.9; FX=[0] if not breit else ([-b/2+4.4] if len(G)==1 else [-6,0,6]); TX=[0]; G=G if breit else G[:1]
    loch=[(re(x,Z_F,FW,F_H),-.5,1.2) for x in FX]+[(re(x-.0,Z_F-.85,FW+.4,F_H+1.2),.3,3.9) for x in FX]+[(re(0,.2,1.5,2.4),-.5,1.2),(re(0,.15,1.9,2.6),.3,2.2)]+eg_loch(n,b)
    tonform([([(-b/2,-.05),(b/2,-.05),(b/2,Z_G),(-b/2,Z_G)],0,TIEF)],loch,wm,.06,5,.02,1)
    for x,g in zip(FX,G): fensterteil(x,g,wm,RAUMF.get(h['g'],('#d99a55','#8a5a34')),FW)
    if not breit: schild(0,6.3)
    elif len(FX)>1: schild(0,6.3)
    else: schild(FX[0],6.3)
    quader(b,h['f'],h['k']); rohr(b,h['k']); tuerteil(0); sockelteil(b,wm); boden(b); [topf(s_*(b/2-.62),-.75,.06,1.25,(BR,TE)[s_>0],'#3c8a5c',8+s_,('#f4c8b4',AM)[s_>0]) for s_ in(-1,1)]; erdgeschoss(n,b,h['f']); h['f'] in('#a23c22','#8b5824') and wandklinker(b,h['f'],FX,FW); [beet(*q_,-.42,i_) for i_,q_ in enumerate([(s_*(b/2-2.35) -(.9 if b<10 else .9),s_*(b/2-2.35)+(.9 if b<10 else .9)) for s_ in(-1,1)]+([(-4.6,-1.9),(1.9,4.6)] if breit else []))]; STRASSE and dyn(lambda:strasse_(n)); oben(n,b,h)
FILM=os.environ.get('FILM'); AUS=os.environ.get('AUS')=='1'
if __name__=='__main__':
    lib.koll('t'); n=name; STRASSE=bool(FILM) and FILM[0]=='s'; lib.ZIEL=lib.RAUM='f' if FILM else None; h=HAUS[n]; b=h['b']
    # Licht wie in der Straße, die Flächenleuchte als weiche Sonne: überall an der Wand gleich stark
    sonne((1.12,0,2.45),3.0,'#ffa878',.09); sonne((.62,0,-.62),1.25,'#b9c8ff',.16); sonne((.95,0,-.34),.75,'#c3c0dc',.8); sonne((1.1,0,.25),1.15,'#ffc487',.7)
    bau(n); TAF=[]
    if n in FIGHAUS: [licht(s_*(b/2+1.25),-1.6,3.1,190,'#ffb45e',r=.25) for s_ in(-1,1)]
    tonhaut(1.7 if n in FIGHAUS else 1.) if n not in LEUTE else None; bpy.context.view_layer.update()
    if AUS:
        for l_ in D.lights: l_.energy*=(.0 if l_.type!='SUN' else .42)
        for m_ in D.materials:
            n_=m_.node_tree and m_.node_tree.nodes.get('Principled BSDF')
            if n_: n_.inputs['Emission Strength'].default_value*=.02
    root=D.objects.new('schraeg',None); lib.COL.objects.link(root); SH=Matrix(((1,h['k'],0,0),(0,1,0,0),(0,0,1,0),(0,0,0,1)))
    for o in list(D.objects):
        if o.parent is None and o is not root and o.type in('MESH','CURVE','FONT','EMPTY','LIGHT') and not(o.type=='LIGHT' and o.data.type=='SUN'): o.parent=root; o.matrix_parent_inverse=SH
    B=b+2*RAND; OB=25.6; UN=-1.25; HH=OB-UN; W_=440 if b<3 else 1060 if b<10 else 2120 if b<20 else 2060
    c=D.cameras.new('k'); c.type='ORTHO'; c.sensor_fit='HORIZONTAL'; c.ortho_scale=B; o=D.objects.new('k',c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o; c.clip_end=300
    M_=(OB+UN)/2; o.rotation_euler=(pi/2-NEIG,0,0); o.location=(0,-80*math.cos(NEIG)+M_*0,80*math.sin(NEIG)); o.location+=Vector((0,math.sin(NEIG)*M_,math.cos(NEIG)*M_)) # Bildhöhe = z*cos + y*sin
    X=int(W_*f); Y=int(X*HH/B); einst(X,Y,S,True,('#7486ae',.62),.5 if SCHNEE else .5); 
    sc=bpy.context.scene
    for z_,o_ in((0,TAF),):
        for t in TAF: t.hide_render=True
    if n in LEUTE or n=='leine' or n[:4]=='efeu' or n in('luecke','weg'): r=sc.render; r.use_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=0,1,0,(5.6 if n not in('weg','leine') and n[:4]!='efeu' else 4.6 if n=='weg' else 10 if n=='leine' else 8.6)/HH
    s=('' if SCHNEE else '_s')+('_aus' if AUS else '')
    if FILM: exec(open('th_film.py').read())
    else: render(f'out/th/{n}{s}.png')
