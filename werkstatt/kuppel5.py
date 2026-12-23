"Planetarium von innen: Sternenprojektor (Drehfolge), Publikum von hinten, Stadtpanorama rundum. blender -b -P kuppel5.py -- [klein] projektor|publikum|rundum"
import sys,os; sys.path.insert(0,os.getcwd())
from runde5 import *
q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; S=24 if klein else 120
koll('h')
def projektor(dreh=0):
    me=mat('#1c2a3a',.32,metal=.85,coat=.5); ma=mat('#0f1826',.5,metal=.5); mes=mat('#c98a3a',.28,metal=1.); li=mat('#bcd8ff',.2,2.6)
    # Fuß: Hebesäule mit Ringen
    cyl(0,0,-3.2,1.05,.5,ma,.8,64,.04); cyl(0,0,-2.7,.62,1.5,me,.5,64,.03); cyl(0,0,-1.25,.86,.14,mes,seg=64,bev=.03); cyl(0,0,-1.12,.78,.16,ma,.98,64,.02)
    for i in range(8): a=i*pi/4+dreh; tube([(.95*math.cos(a),.95*math.sin(a),-1.0),(1.18*math.cos(a),1.18*math.sin(a),-.55),(1.12*math.cos(a),1.12*math.sin(a),-.05)],.055,me)
    tube([(1.17*math.cos(i*pi/32),1.17*math.sin(i*pi/32),0) for i in range(64)],.075,mes,True)
    ball(0,0,0,1,me,(1,1,1),96)
    # Sternfeld-Linsen: Reihen über die Kugel, achtzählig, damit die Drehfolge nach 45 Grad nahtlos ist
    for z,r,n,v in((.0,.13,8,.5),(38,.15,8,0),(-36,.13,8,0),(66,.13,8,.5),(19,.055,16,.25),(-18,.055,16,.25),(52,.06,16,.25),(-54,.07,8,.5)):
        b=math.radians(z)
        for i in range(n):
            a=(i+v)*2*pi/n+dreh; d=Vector((math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),math.sin(b))); e=d.to_track_quat('Z','Y').to_euler()
            for (h0,rr,hh,m) in((.95,r*1.35,.09,ma),(1.0,r*1.12,.075,mes if r>.1 else ma),(1.02,r*.72,.062,li)):
                p=d*h0; o=cyl(0,0,0,rr,hh,m,seg=28,bev=.008); o.location=p; o.rotation_euler=e
    cyl(0,0,.93,.3,.16,mes,.22,48,.02); ball(0,0,1.1,.16,li,(1,1,.7),32)
if q=='projektor':
    einst(int(560*f),int(900*f),S,True,('#23406e',.5),.5); kamera((0,-9.5,.9),(0,0,-.95),50)
    licht(-5,-3,2.5,420,'#5fa6ff',r=1.); licht(5,-1.5,-1,420,'#ff9d4a',r=.8); licht(0,-6,5,260,'#a8c8ff',r=1.5); licht(0,4,3.5,900,'#7fb8ff',r=1.2)
    os.makedirs('out/film',exist_ok=True)
    for i in range(1 if klein else 9):
        for o in list(COL.objects) if False else [o for o in D.objects if o.type=='MESH' or o.type=='CURVE']: D.objects.remove(o)
        projektor(i*pi/36); render(f'out/film/proj_{i}.png')
if q=='publikum':
    W,Hh=int(2000*f),int(620*f); einst(W,Hh,S,True,('#1d3560',.9),.5); kamera((0,-9,2.55),(0,0,1.15),42)
    st=mat('#26344f',.75,bump=.1); st2=mat('#141d33',.8)
    def sessel(x,y):
        with grp(x,y,0,0,1):
            box(0,.0,.42,.74,.7,.16,st,.06); box(0,-.3,.3,.76,.16,1.12,st,.07,rx=.16); [box(k*.42,.02,.2,.09,.66,.62,st2,.03) for k in(-1,1)]
    P5=dict(dreh=0)
    R=random.Random(3)
    for j in range(2):
        for i in range(15):
            x=(i-7)*.98+(j%2)*.49; y=j*1.7+.035*x*x*.6; sessel(x,y)
    def person(i,j,**k):
        x=(i-7)*.98+(j%2)*.49; figur(x,j*1.7+.035*x*x*.6+.05,.36+(.34 if j==0 else .2),pi,pose='sitz',s=1.0,**k)
        with grp(x,j*1.7+.035*x*x*.6+.05,.36+(.34 if j==0 else .2),pi): ball(0,.05,1.235,.19,mat(k.get('haar','#3a2519'),.75,bump=.3,scale=30),(1.02,.9,1.0),28)
    person(9,0,**{**JU}) if False else None
    ju={k:v for k,v in JU.items() if k not in('pose',)}; person(5,0,**ju); person(6,0,hemd=TE,haar='#6b3a1e',frisur='dutt',haut=0); person(2,0,hemd='#d9c49a',haar='#17100c',frisur='lang',haut=2); person(10,0,hemd=BR,haar='#e0c070',frisur='lang'); person(11,0,hemd=N3,haar='#3a2519'); person(13,0,hemd=TL,haar='#17100c',frisur='kurz',haut=1)
    person(4,1,hemd=AM,haar='#b06a2a',frisur='lang'); person(8,1,hemd=TE,haar='#5a3315',frisur='dutt',haut=1); person(12,1,hemd=WH,haar='#6b3a1e',frisur='dutt')
    licht(0,6,5.5,5200,'#6fb2ff',r=1.6); licht(-9,3,4,2600,'#4f8dff',r=1.5); licht(9,3,3,2200,'#ffa25a',r=1.5); licht(0,-6,6,420,'#8fb4ff',r=2)
    render('out/publikum.png')
if q=='rundum':
    w=abend(); sc=bpy.context.scene; W,Hh=int(4096*f),int(512*f); einst(W,Hh,S,True,('#16305e',.5),.45)
    def an(gr,r,fn,sc_=1):
        a=math.radians(gr)
        with grp(r*math.sin(a),r*math.cos(a),0,-a,sc_): fn()
    H_=[(FAR[i%6],DA[i%4]) for i in range(40)]
    an(0,30,lambda:firmenhaus(0,0)); an(-24,30,lambda:betrieb(0,0,1.25)); an(22,42,lambda:jentower(0,0,24,3.0)); an(-48,38,lambda:kirche(0,0,s=.85)); an(74,32,lambda:johannistor(0,0,1.0)); an(180,30,lambda:betrieb(0,0,1.2,br='praxis'))
    R=random.Random(8); k=0
    for gr in range(-176,180,9):
        if any(abs((gr-g+180)%360-180)<b for g,b in((0,14),(-24,9),(22,5),(-48,6),(74,8),(180,9))): continue
        c,d=H_[k%40]; k+=1; r=33+R.uniform(0,7); an(gr,r,lambda:haus(0,0,R.uniform(3.6,4.8),R.uniform(3.8,6.2),R.uniform(2.2,3.2),c,d,rnd=k,fach=k%4==0))
        if k%2: an(gr+4.4,28,lambda:baum(0,0,0,R.uniform(.9,1.4),rnd=k))
        if k%3==0: an(gr-4.4,27,lambda:laterne(0,0,e=60))
    for i in range(9): # Kernberge rundum
        an(i*40+13,95,lambda:ball(0,0,-3,1,mat('#1c3a52',.95,bump=.6,scale=2),(R.uniform(34,46),12,R.uniform(15,25)),48))
    c=bpy.data.cameras.new('k'); c.type='PANO'; 
    try: c.panorama_type='EQUIRECTANGULAR'
    except Exception: c.cycles.panorama_type='EQUIRECTANGULAR'
    for t in (c,getattr(c,'cycles',None)):
        for n,v in(('latitude_min',math.radians(-9)),('latitude_max',math.radians(36)),('longitude_min',-pi),('longitude_max',pi)):
            try: setattr(t,n,v)
            except Exception as e: pass
    o=D.objects.new('k',c); sc.collection.objects.link(o); o.location=(0,0,3.2); o.rotation_euler=(pi/2,0,0); sc.camera=o; c.clip_end=500; sc.render.resolution_y=int(W/8)
    render('out/rundum.png')
