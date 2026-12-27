"""Hintergrundhäuser im Stil des Damenviertels für tal.py: dieselben Obergeschosse wie vorn (damenviertel.py), halb so groß, gedämpfte Farben.
Jeder Haustyp wird einmal gebaut und als Instanz aufgestellt, einzeln oder als Häuserzeile mit gemeinsamer Terrasse.
Auch stadt.haus() baut damit: Kopfbild, Platz, Tal am Morgen und Planetarium zeigen dieselben Häuser.
"""
import sys,os; sys.path.insert(0,os.getcwd())
import tonhaus as TH, tonstrasse as T, lib
from tonstrasse import *
#        Obergeschoss, Wandfarbe der Rückseite und der unteren Geschosse, Breite, Fenster unten (Ort, Licht)
TYP=[('web','#c08c4c'),('chat','#8f93b4'),('ki','#7f9a8c'),('start','#a5543f'),('wachs','#b98388'),('poten','#d2b98c'),('betreu','#8797a6'),('pflege','#c9a160'),('chat','#d8c3a0'),('ki','#b98a62'),('umsetn','#8a9a86')]
PROT={}; __all__=['TYP','prototyp','stell','einzeln','zeile','TH']
SCHNEE=TH.SCHNEE; WEG_=500. # Baukasten steht abseits der Szene
FEIN=TH.tonform
def grob(k,sch,m,voxel=.045,glatt=5,*a,**kw): return FEIN(k,sch,m,max(.062,voxel*1.7),max(2,glatt-2),*a,**kw) # fern genügt gröberer Ton, spart Speicher
def prototyp(i,g=2): # g: Geschosse unter dem Obergeschoss (6.9 bei zwei)
    if (i,g) in PROT: return PROT[i,g]
    n,f=TYP[i]; UG=3.65+3.25*(g-1); alt,ap=lib.COL,lib.P; c=D.collections.new(f'viertel{i}_{g}'); bpy.context.scene.collection.children.link(c); lib.COL=c; lib.P=None; h={**TH.HAUS[n],'f':f,'k':0}; R=random.Random(i*13+5+g); zu=TH.Z_G-UG; cr=mat(TH.STUCK,.6)
    TH.tonform=grob
    with grp(0,WEG_,0):
        TH.oben(n,8,h)
        stein=n in('web','start','pflege'); u=f if not stein else {'web':'#b5734a','start':'#8f4a3a','pflege':'#b8894e'}[n]
        F=[(-2.7,.95,1.15,1.7,.15),(2.7,.95,1.15,1.7,.15)]+[(x,3.95+3.25*k,1.15,1.95,.15) for k in range(g-1) for x in(-2.7,0,2.7)]; F=[(x,zu+z,w,hh,s) for x,z,w,hh,s in F]
        TH.koerper(-4,4,zu-.3,TH.Z_G,u,F,i+3)
        for q_ in F: TH.sprossen_(*q_,R.choice((1.,.6,.4,0,1.,.6)))
        box(0,-.05,zu,1.5,.3,2.6,cr,.06); box(0,-.2,zu+.05,1.15,.12,2.35,mat(HD,.6),.03); box(0,-.1,zu-.3,8.4,.5,.75,mat('#8d8a86',.9,var=.12),.06)
        if g>1: box(0,-.08,zu+3.25,8.3,.34,.24,cr,.06); SCHNEE and TH.haube(TH.teile_([(-4.1,zu+3.48),(4.1,zu+3.48)],12),-.26,-.02,.09,i)
        box(0,4.6,zu-.3,7.9,4.6,UG+TH.Z_E-TH.Z_G+.4,putz(u),.05); box(0,4.6,TH.Z_E,7.6,4.8,1.5,mat(TH.SCHIEFER,.7),.3) # Tiefe des Hauses
        if SCHNEE: ball(0,4.4,TH.Z_E+1.5,1,sm_(),(3.9,2.4,.5),24)
    TH.tonform=FEIN
    for o in list(c.objects):
        if o.type=='LIGHT': D.objects.remove(o)
    lib.LICHT[:]=[l for l in lib.LICHT if l[0].users]
    c.instance_offset=(0,WEG_,0); bpy.context.scene.collection.children.unlink(c); lib.COL,lib.P=alt,ap; PROT[i,g]=(c,zu); return PROT[i,g]
def stell(i,x,y,z,s=.5,g=2,rot=0):
    c,zu=prototyp(i,g); e=D.objects.new('g',None); lib.COL.objects.link(e); e.instance_type='COLLECTION'; e.instance_collection=c; e.location=(x,y,z-zu*s); e.rotation_euler=(0,0,rot); e.scale=(s,)*3; e.parent=lib.P
def einzeln(x,y,w,h,g,rnd): # Ersatz für stadt.haus: gleiche Breite, ähnliche Höhe
    s=w/8; stell(rnd*3%len(TYP),x,y,0,s,max(2,min(3,round(((h+g)/s-8-3.65)/3.25+1))))
def zeile(L,X,y,s,T_,rot=0,rnd=1): # Häuserzeile auf gemeinsamer Terrasse, leicht versetzte Höhen und Tiefen
    n=len(T_); W=4.0*n; d=5*s; x,z=L.platz(X,y,W*s+1.4,d+1.7,rot); hang=y>L.fuss+3; R=random.Random(rnd)
    if n>1: L.steht.extend((x+(i-(n-1)/2)*4*s,y,3.1*s) for i in range(n)); L.steht.remove(next(q_ for q_ in L.steht if q_[:2]==(x,y)))
    with grp(x,y,z,rot,s):
        box(0,.4,-1.6,W+.5,5.4,1.78,mat('#8d8a86',.9,var=.12),.06)
        for i,t in enumerate(T_): stell(t,(i-(n-1)/2)*4.0,-2+R.uniform(0,.35),.16+R.uniform(-.05,.3),.5*R.uniform(.985,1.03))
        if hang:
            Q=[]; b=W+2.2; m=round(b/.92)
            for j in range(4):
                for i in range(m): Q.append(Matrix.Translation((-b/2+(i+.5+(.25 if j%2 else -.25))*b/m,-3.35+R.uniform(-.04,.04),.05-j*.42))@Matrix.Diagonal((b/m*.95,.5,.39,1)))
            viele(Q,mat('#9a958d',.9,var=.16),.05)
        for k in range(n+1): # Büsche zwischen den Eingängen
            X_=-W/2+k*4; kugeln([((X_+R.uniform(-.45,.45),-2.75+R.uniform(-.2,.15),.2+R.random()*.35),.22+R.random()*.13) for _ in range(8)],mat('#3f7a5c',.85,var=.16)); SCHNEE and klump(X_,-2.75,.5,.5,.3,.16)
T.Land.zeile=zeile
T.Land.haus=lambda L,X,y,s=.75,w=4,h=4.4,g=2.5,c=0,da=0,rot=0,rnd=1,fach=False: zeile(L,X,y,s,[(rnd*3+c)%len(TYP)],rot,rnd)
