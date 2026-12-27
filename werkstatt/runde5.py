"Runde 5: Kopfbild, Tageszeiten, Schnee, Planetarium von innen. blender -b -P runde5.py -- [klein] <szene>"
import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
import lib,json,stadt
from bpy_extras.object_utils import world_to_camera_view as wv
SCH=dict(x=0,z=3.42,b=5.5,h=1.12) # Schild am Laden, Maße im Laden
def schildmat(bild='out/schild.png',e=2.0):
    m=D.materials.new('schild'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=D.images.load(os.path.abspath(bild)); n.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Base Color'].default_value=(.01,.01,.012,1); b.inputs['Roughness'].default_value=.4; b.inputs['Emission Strength'].default_value=e; EMIT.append((b,e)); return m
def schild(x,y,z,b,h,bild='out/schild.png'):
    box(x,y+.1,z-.07,b+.14,.2,h+.14,mat('#0e1a26',.4,metal=.4,coat=.4),.04)
    me=D.meshes.new('s'); me.from_pydata([(-b/2,0,0),(b/2,0,0),(b/2,0,h),(-b/2,0,h)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]; me.update(); o=obj(me,schildmat(bild),loc=(x,y-.012,z)); return o
def auslage(br):
    "Blick durchs Schaufenster: Mitte x=-1, Tiefe .3 bis 2.7, Boden .35"
    T=2.6; X=-1; wa=dict(baeckerei='#d99a4e',handwerk='#e0a860',praxis='#8fc4b4',laden='#e9b7a0',buero='#5f7fa8',gastro='#8e3b2c')[br]
    box(X,T,.36,3.6,.1,2.6,mat(wa,.9),0); box(X,1.4,.36,3.6,2.4,.05,mat(HO,.6),0)
    def lampen(c=AM,n=2):
        for i in range(n): k=X-.85+1.7*i/(n-1); cyl(k,.75,2.42,.2,.17,mat(c,.4,1.6),.07); tube([(k,.75,2.6),(k,.75,3.05)],.012,mat(N1))
    if br=='baeckerei':
        for z in(1.25,1.75,2.25):
            box(X,2.35,z,3.3,.4,.06,mat(HD,.6)); R=random.Random(int(z*7))
            for i in range(9): ball(-2.45+i*.36,2.25,z+.13,.13,mat(R.choice(['#c9772c','#e0a04c','#a8571f']),.7),(1.15,.9,.75),12)
        box(X,.75,.4,2.9,.55,.68,mat(HO,.6),.02); box(X,.6,1.08,3.0,.75,.06,mat(WH,.4),.02)
        for i,(c,s) in enumerate((('#d98d3d',(1.5,.8,.7)),('#e8b765',(1,1,.7)),('#a8571f',(1.6,.7,.7)),('#f3d9b1',(1,1,.55)),('#d98d3d',(1,1,.8)))): ball(-2.1+i*.42,.5,1.24,.14,mat(c,.7),s,14)
        figur(.0,1.35,.36,.12,WH,N2,'#5a3420',0,'wink',frisur='dutt',schuerze=BR); lampen()
    if br=='handwerk':
        box(X,T-.09,1.25,3.0,.05,1.5,mat('#8a6238',.8),.02); gr=mat('#c3ccd3',.3,metal=.8); ho=mat(HO,.6)
        with grp(-2.2,T-.16,1.45): box(0,0,0,.07,.06,.8,ho,.02); box(0,0,.76,.46,.1,.16,gr,.03)
        with grp(-1.55,T-.16,1.95): poly([(-.05,-.28),(.62,-.1),(.62,.02),(-.05,.12)],0,.03,gr); box(-.17,0,-.22,.26,.07,.36,mat(BR,.5),.05)
        with grp(-.55,T-.16,1.4): box(0,0,0,.11,.05,.75,gr,.03); cyl(0,0,.72,.17,.05,gr,rx=pi/2); box(0,-.02,.84,.12,.09,.16,mat('#6f4a2a',.8),0)
        with grp(.05,T-.16,1.45): [cyl(i*.17-.1,0,0,.022,.5,gr) for i in range(3)]; [cyl(i*.17-.1,0,.46,.05,.26,mat((AM,TE,BR)[i],.4),bev=.015) for i in range(3)]
        for i in range(4): box(-2.35+i*.09,1.9,.42,.07,.35,1.5+.12*i,mat(('#d9a565','#c48a4a')[i%2],.7),.01,ry=.05)
        box(X,.85,.95,2.9,.75,.12,mat('#c48a4a',.6,bump=.2),.02); [box(X+k*1.25,.85,.38,.16,.6,.6,mat('#8a5a30',.7),.02) for k in(-1,1)]
        box(-1.75,.75,1.07,.72,.36,.3,mat(BR,.4,coat=.4),.03); tube([(-1.98,.75,1.36),(-1.98,.75,1.5),(-1.52,.75,1.5),(-1.52,.75,1.36)],.025,mat(N1)); box(-.85,.7,1.07,.8,.3,.07,mat('#e0b377',.7),.01); [tube([(-.7+i*.12,.6,1.16),(-.62+i*.12,.52,1.19)],.03,mat('#f0cf9a',.8)) for i in range(3)]
        figur(-.15,1.45,.36,.05,TE,N1,'#3a2519',3,'arbeit',schuerze='#b9793f'); lampen(TE)
    if br=='praxis':
        ro=mat('#e0644a',.5,.35); ball(-1.72,T-.1,2.18,.17,ro,(1,.4,1)); ball(-1.46,T-.1,2.18,.17,ro,(1,.4,1)); poly([(-1.885,2.12),(-1.295,2.12),(-1.59,1.8)],T-.14,.08,ro,.03)
        box(-.65,T-.1,1.5,.75,.05,1.0,mat(WH,.6,.3),.02); [box(-.65,T-.135,2.28-i*.2,.5-.07*i,.02,.07+.03*(3-i)/3,mat(N1,.6),0) for i in range(4)]
        box(-1.0,.95,.4,1.7,.5,.82,mat(WH,.5),.05); box(-1.0,.72,.52,1.5,.04,.55,mat('#5aa394',.6),.02); laptop(-1.35,.95,1.22,.1+pi)
        figur(-.75,1.55,.36,.05,WH,N2,'#241711',1,'wink',frisur='dutt'); stuhl(.1,.95,.38,-.5,TE); pflanze(-2.25,1.0,.38,2.0); cyl(-.45,.9,1.22,.09,.16,mat(TE,.5)); [ball(-.45+q*.08,.9,1.52+abs(q)*.03,.07,mat(('#f4c8b4',AM,WH)[q+1],.6),seg=10) for q in(-1,0,1)]; lampen(WH)
    if br=='laden':
        tube([(-2.35,1.7,.4),(-2.35,1.7,2.05),(-.85,1.7,2.05),(-.85,1.7,.4)],.03,mat(N1),res=1)
        for i,c in enumerate((TE,'#efe4cc',BR,N3,AM)):
            with grp(-2.1+i*.25,1.65,0,.45): box(0,0,1.15,.42,.09,.75,mat(c,.9,bump=.3,scale=40),.05); [box(k*.27,0,1.62,.2,.08,.26,mat(c,.9,bump=.3,scale=40),.04,ry=k*.45) for k in(-1,1)]; tube([(0,0,1.9),(0,0,2.05)],.012,mat(N1))
        for z in(1.2,1.75): box(-.1,T-.2,z,1.1,.35,.05,mat(HO,.6),.01)
        for i,(c,h) in enumerate(((TE,.3),(AM,.22),(BR,.34))): cyl(-.45+i*.33,T-.22,1.25,.1,h,mat(c,.35,coat=.5),.06,20,.02); box(-.45+i*.33,T-.22,1.8,.24,.24,.16+.05*i,mat((WH,BR,'#e9c46a')[i],.7),.02)
        box(X,.6,.4,2.9,.6,.42,mat(WH,.5),.04)
        for i,(c,w,h) in enumerate(((BR,.5,.34),(TE,.4,.5),(AM,.46,.28))): x=-2.05+i*.62; box(x,.6,.82,w,.36,h,mat(c,.6),.02); box(x,.6,.82,.07,.37,h+.005,mat(WH,.6),0); [ball(x+k*.07,.6,.85+h,.06,mat(WH,.6),(1.3,.7,.8),10) for k in(-1,1)]
        figur(-.1,1.3,.36,.0,'#e9b13c',N2,'#8a4a22',0,'wink',frisur='lang'); lampen(BR)
    if br=='buero':
        for z in(1.35,1.95):
            box(-.35,T-.2,z,1.7,.34,.05,mat(WH,.6),.01); R=random.Random(int(z*10)); q=-1.12
            while q<.4: b=R.uniform(.08,.15); box(q+b/2,T-.2,z+.05,b*.92,.24,R.uniform(.3,.44),mat(R.choice([TE,AM,BR,'#efe4cc',N3]),.7),.01); q+=b
        box(-1.95,T-.1,1.45,1.05,.05,.95,mat(WH,.6,.25),.02); [box(-2.25+i*.27,T-.14,1.55,.17,.03,h,mat(c,.6),.01) for i,(h,c) in enumerate(((.3,TE),(.46,AM),(.68,BR)))]
        box(X,.8,1.0,2.8,.75,.08,mat(HO,.5),.02); [box(X+k*1.3,.8,.38,.08,.6,.62,mat(N1,.5),.01) for k in(-1,1)]
        laptop(-1.75,.72,1.08,pi+.1); box(-.55,.75,1.08,.34,.2,.03,mat(N1,.4)); box(-.55,.8,1.1,.06,.05,.2,mat(N1,.4)); box(-.55,.76,1.24,.78,.05,.48,mat('#1a2431',.4),.02); cyl(-1.15,.68,1.08,.055,.12,mat(BR,.4)); papier(-1.3,.75,1.085,.3)
        figur(-1.55,1.35,.36,-.05,'#efe4cc',N2,'#17100c',2,'tippsitz',frisur='locken'); figur(.12,1.55,.36,.2,BR,N1,'#3a2519',0,'halt'); lampen(TE); pflanze(-2.42,1.1,1.06,.8)
    if br=='gastro':
        for z in(1.4,1.9):
            box(X-.3,T-.2,z,2.3,.34,.05,mat(HD,.6),.01); R=random.Random(int(z*9))
            for i in range(11): c=R.choice(['#2f6b52','#c4552f','#e0a04c','#dfe6dc','#34496a']); x=-2.35+i*.21; cyl(x,T-.2,z+.05,.055,.22,mat(c,.2,coat=.6)); cyl(x,T-.2,z+.26,.022,.12,mat(c,.2,coat=.6))
        for x in(-2.0,-.75):
            cyl(x,.72,1.02,.42,.05,mat(WH,.6),bev=.015); cyl(x,.72,.4,.05,.64,mat(N1,.5)); cyl(x-.1,.62,1.07,.045,.14,mat('#fff2d0',.5)); ball(x-.1,.62,1.27,.04,mat('#ffb04f',.4,8),(.7,.7,1.5),10); cyl(x+.17,.58,1.07,.13,.025,mat('#dfe6dc',.4)); cyl(x+.17,.58,1.09,.055,.08,mat(BR,.4))
        figur(-1.42,.98,.36,.25,AM,N2,'#b06a2a',0,'steh',frisur='lang'); figur(.05,1.35,.36,0,WH,N1,'#17100c',1,'halt',schuerze=N1); lampen(AM,3)
    licht(X,1.0,2.75,130,'#ffd9a4' if br in('praxis','buero') else '#ffc873',r=.4); licht(X,.45,2.2,16,'#ffe0b4',r=.4)
def betrieb(x,y,s=1,br='baeckerei',bild='out/schild.png'):
    "Ein kleiner Laden mit großem Leuchtschild: 6 breit, First bei 7.6"
    with grp(x,y,0,0,s):
        W=putz('#efe2c6'); h=4.95
        wand(-3,3,.35,3.1,0,.28,[(-1.0,.95,3.0,1.75),(1.85,.35,1.3,2.45)],W); box(0,.14,3.1,6,.28,h-3.1,W,0)
        for k in(-1,1): box(k*2.88,2.4,.35,.24,4.4,h-.35,W,0)
        box(0,4.7,.35,6,.2,h-.35,W,0); box(0,2.3,0,6.1,4.7,.36,mat('#8d8574',.9,bump=.4),.02); box(0,2.3,3.05,5.6,4.4,.12,mat(HO,.7),0)
        poly([(-3,h),(3,h),(0,h+2.45)],0,.25,W); ziegel(0,2.35,h-.05,6.3,4.8,2.6,mat('#2b7f78',.55,var=.22,coat=.3))
        for k in(-1,1): tube([(k*3.3,-.2,h-.22),(k*.02,-.2,h+2.48)],.055,mat(TD,.5))
        schornstein(1.9,2.6,h+.75,1.6); box(0,-.05,h-.12,6.2,.18,.16,mat(MI,.7),.03)
        zz=h+.85; cyl(0,-.03,zz,.46,.1,mat(WH,.5),rx=pi/2,bev=.02); cyl(0,-.09,zz,.38,.06,mat('#ffb04f',.4,1.5),rx=pi/2); box(0,-.13,zz-.36,.05,.05,.8,mat(WH,.5)); box(0,-.13,zz+.03,.78,.05,.05,mat(WH,.5))
        f=mat(TD,.4,coat=.6)
        for k in(-2.5,.5): box(k,-.03,.9,.12,.2,1.85,f)
        for z in(.88,2.66): box(-1,-.03,z,3.12,.2,.12,f)
        box(-1,-.12,.8,3.3,.4,.1,mat(MI,.7),.02)
        auslage(br)
        with grp(1.85,.12):
            box(0,.0,.35,1.26,.08,2.4,mat(TE,.4,coat=.5),.02); box(0,-.05,1.15,.82,.05,1.35,mat('#ffb04f',.3,1.3),0); box(0,-.09,1.78,.86,.04,.05,f); ball(.5,-.1,1.35,.05,mat(AM,.25,metal=1)); box(0,-.09,.55,.8,.04,.38,mat(TD,.4),.02); box(.0,-.13,2.0,.4,.02,.24,mat(BR,.6),.01)
        box(1.85,-.35,0,1.8,.9,.18,mat('#8d8574',.9,bump=.4),.03); box(1.85,-.18,.17,1.6,.5,.18,mat('#a1977f',.9,bump=.4),.03); licht(1.8,1.2,2.6,45,r=.3)
        S=11; bw=5.9/S
        for i in range(S): c=mat(BR if i%2==0 else WH,.85,bump=.1,scale=60); X=-2.95+(i+.5)*bw; box(X,-.45,2.95,bw,1.0,.035,c,0,rx=.36); cyl(X,-.915,2.63,bw/2,.03,c,rx=pi/2,seg=24)
        schild6(SCH['x'],-.36,SCH['z'],SCH['b'],SCH['h'])
        for k in(-2.05,-.7,.7,2.05): tube([(k,-.02,4.78),(k,-.45,4.98),(k,-.82,4.86)],.022,mat(N1)); kappe(k,-.84,4.74,.13,mat(AM,.4,coat=.5),0,(1,1,.8)); ball(k,-.84,4.76,.05,mat('#ffe0a0',.4,8),seg=10)
        [licht(k,-.95,4.72,9,'#ffd9a0',r=.08) for k in(-2.05,-.7,.7,2.05)]; licht(0,-1.5,4.0,40,'#ffcf90',typ='AREA',size=5.2,sy=.9,rot=(-pi/2,0,0))
        pflanze(2.82,-.6,0,1.4); pflanze(-2.75,-.55,0,1.25,'#3c8a5c')
        for k in(-3.0,): pass
TURM=dict(quer=(16.4,9,.92,19.2,3.0),hoch=(-1.2,15,.86,18.2,3.0)); TE_,TN=.56,72
def turm(art): x,y,s,h,r=TURM[art]; g=grp(x,y,0,0,s); g.__enter__(); jentower(0,0,h,r,e=TE_,n=TN); g.__exit__()
LAD=dict(quer=(-7.75,-.4,1.3),hoch=(-5.75,-1.6,1.22))
def hugel(x,y,z,r):
    "Hügel mit ebener Kuppe: Was oben steht, steht mit ganzer Grundfläche. Nach links läuft das Gelände aus dem Bild weiter."
    from mathutils import noise
    def H(X,Y):
        dx,dy=X-x,Y-y; d=math.hypot(dx/(1.9 if dx<0 else 1),dy/(.92 if dy<0 else 1.3))/r; t=max(0,min(1,(d-.80)/.62)); t=t*t*(3-2*t); return z*(1-t)+noise.noise(Vector((X*.25,Y*.25,5)))*.55*min(1,t*4)*(1-t)
    nx,ny=150,90; x0,x1,y0,y1=x-26,x+r*1.5,y-r*1.4,y+r*1.9; v=[]; f=[]
    for j in range(ny+1):
        for i in range(nx+1): X,Y=x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny; v.append((X,Y,H(X,Y)-.03))
    for j in range(ny):
        for i in range(nx): k=j*(nx+1)+i; f.append((k,k+1,k+nx+2,k+nx+1))
    me=D.meshes.new('hugel'); me.from_pydata(v,[],f); me.polygons.foreach_set('use_smooth',[True]*len(f)); obj(me,mat('#3c6a43',.95,bump=.6,scale=5)); R=random.Random(4); n=0
    while n<30:
        a=R.uniform(pi*1.02,1.98*pi); d=R.uniform(.92,1.3)*r; X,Y=x+d*math.cos(a)*(1.5 if math.cos(a)<0 else 1),y+d*.92*math.sin(a); n+=1; q=R.uniform(.45,.85); ball(X,Y,H(X,Y)+q*.45,q,mat(R.choice(['#2f6b52','#3a7a55','#27604f']),.9,bump=.8,scale=6),(1.1,1,.85),16)
def hero5(portrait=False,br='baeckerei'):
    koll('h'); boden(); berge(); a='hoch' if portrait else 'quer'
    if not portrait:
        stadt_hinten(); strasse(-36,36,-34,0,2.2); planetarium(-18.2,2.6,.94); betrieb(*LAD[a],br=br); firmenhaus(5.6,0)
        haus(-1.95,2.2,2.9,5.2,2.2,FAR[0],DA[0],rnd=3,fach=True); haus(13.2,1.0,4.0,4.8,2.7,FAR[1],DA[2],rnd=7); haus(17.6,.8,4.2,5.6,2.6,FAR[4],DA[1],rnd=10); haus(22.2,1.2,4.6,4.8,2.9,FAR[3],DA[0],rnd=12); haus(27,.8,4.6,5.8,2.9,FAR[5],DA[2],rnd=13)
        turm(a); kirche(-3.4,17,s=.62); johannistor(23.2,9,.95)
        for x in(-12.9,-2.9,.0,11.4,19.8): laterne(x,-1.5,e=95)
        baum(-13.9,-.6,s=.95,rnd=2); baum(12.4,-.4,s=1.0,rnd=8); baum(20.4,-.6,s=1.2,rnd=5); baum(-23.9,-.4,s=1.25,rnd=6)
        figur(-1.4,-5.5,0,.1,pose='wink',s=1.5,**PD); figur(-2.6,-5.1,0,.42,pose='halt',s=1.55,**PB); figur(-.2,-5.1,0,-.4,pose='steh',s=1.5,**PC); licht(-.2,-9.5,3.6,150,'#ffc48a',r=.6); katze(-3.75,-5.2,0,.5,s=1.6)
        figur(12.6,-1.7,.1,-.7,TE,N2,'#6b3a1e',3,'halt',frisur='lang',s=1.1); figur(3.4,-2.6,0,-1.35,BR,N2,'#17100c',2,'geh',frisur='locken',s=1.1); figur(-14.2,-2.6,0,.9,N3,N1,'#b06a2a',3,'geh',frisur='dutt',s=1.05); figur(-15.2,-2.4,0,.6,'#d9c49a',N2,'#3a2519',1,'steh',s=.8); figur(-3.9,-2.3,0,-.7,'#c4552f',N2,'#b06a2a',0,'halt',frisur='dutt',s=1.15)
    else:
        for i,(x,y) in enumerate(((-9,34),(-3,33),(2,32),(8,34),(13,33))): haus(x,y,5,5.6+i%3,3.2,FAR[(i+2)%6],DA[(i+1)%4],rnd=50+i)
        strasse(-17,17,-38,0)
        with grp(3.75,0,0,0,.84): firmenhaus(0,0)
        turm(a); hugel(-7.3,15.5,8.3,8.2)
        with grp(-7.3,14.5,8.3,0,1): planetarium(0,0,.86,park=False)
        betrieb(*LAD[a],br=br); haus(10.4,1,3.6,4.8,2.7,FAR[1],DA[2],rnd=7); laterne(-1.35,-2.4,e=95); laterne(8.7,-1.5,e=95); laterne(-10.1,-2.6,e=80)
        figur(-1.45,-5.3,0,.1,pose='wink',s=1.45,**PD); figur(-2.65,-5.0,0,.42,pose='halt',s=1.5,**PB); licht(-1.4,-9,3.4,130,'#ffc48a',r=.6); katze(-.3,-5.0,0,.4,s=1.6); figur(5.6,-3.4,0,-1.2,BR,N2,'#17100c',2,'geh',frisur='locken',s=1.1)
def kam5(p):
    if p: gerade(-.9,-52,4.0,46,.172); return 1080,2200
    gerade(0,-62,4.2,47,.115); return 2560,1500
def rechteck(a,b):
    bpy.context.view_layer.update(); c=bpy.context.scene.camera; u,v=wv(bpy.context.scene,c,Vector(a)),wv(bpy.context.scene,c,Vector(b)); return [round(100*x,3) for x in(min(u.x,v.x),1-max(u.y,v.y),abs(u.x-v.x),abs(u.y-v.y))]
if __name__=='__main__':
    q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; S=24 if klein else 110
    koll('h')
    if q in('h5','h5p'):
        p=q[-1]=='p'; w=abend(); hero5(p); W,Hh=kam5(p); a='hoch' if p else 'quer'; W,Hh=int(W*f),int(Hh*f); einst(W,Hh,S,True,w,.55)
        x,y,s=LAD[a]; d=dict(schild=rechteck((x+s*(SCH['x']-SCH['b']/2),y-s*.352,s*SCH['z']),(x+s*(SCH['x']+SCH['b']/2),y-s*.352,s*(SCH['z']+SCH['h']))),fenster=rechteck((x-s*2.5,y,s*.88),(x+s*.5,y,s*2.8)))
        json.dump(d,open(f'out/{q}.json','w')); print(d); paket(q,W,Hh,S,w,.55,x=(-9,9) if p else (-24,24),was='lit' if klein else 'lit dark tiefe folge')

    def oben(mm,fac,abstand=0): pass
    if q in('tag','tagp','sonne','sonnep','schnee','schneep'):
        p=q[-1]=='p'; art=q[:-1] if p else q
        if art=='schnee': import schnee5; schnee5.an()
        hero5(p); W,Hh=kam5(p); W,Hh=int(W*f),int(Hh*f); sc=bpy.context.scene; vl=bpy.context.view_layer
        import math as mt
        def richt(phi,el): # Lampe schaut entlang -Z; Richtung zur Sonne: phi links/rechts, hinter der Kamera
            d=Vector((mt.sin(phi)*mt.cos(el),-mt.cos(phi)*mt.cos(el),mt.sin(el))); return d.to_track_quat('Z','Y').to_euler()
        if art=='tag':
            aus(.4); w=('#93b6e6',.62); 
            for n in('tag0','tag1'):
                if n=='tag1':
                    for phi,el,e in((-1.0,.6,2.3),(1.0,.6,2.3),(0,1.2,1.7),(0,.25,1.2)): o=sonne(richt(phi,el),e,'#ffdfb0',.3); o.data.use_shadow=False
                einst(W,Hh,S,True,w,.35); render(f'out/{n}{"p" if p else ""}.png'); print('ZEIT',n,flush=True)
        if art=='sonne':
            aus(0); m=D.materials.new('weiss'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); d=n.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(1,1,1,1); n.links.new(d.outputs[0],o.inputs[0]); vl.material_override=m
            so=sonne((0,0,0),mt.pi,'#ffffff',.035); N=24
            for l in list(D.lights): 
                if l!=so.data: l.energy=0
            nr=[int(i) for i in os.environ['NUR'].split(',')] if os.environ.get('NUR') else range(N)
            einst(W,Hh,16,True,('#000000',0),0); sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.cycles.max_bounces=0; sc.render.resolution_percentage=50; sc.render.image_settings.color_depth='16'; os.makedirs('out/sonne',exist_ok=True)
            for i in nr:
                phi=mt.radians(-104+208*i/(N-1)); el=mt.radians(11+41*mt.cos(phi*90/104)); so.rotation_euler=richt(phi,el); render(f'out/sonne/{"p" if p else "q"}{i:02d}.png'); print('ZEIT sonne',i,flush=True)
        if art=='schnee': # nur Schnee: weiße Kappen auf allem, was nach oben zeigt und hoch genug liegt
            w=abend(); x,y,s=LAD['hoch' if p else 'quer']; ku=(-7.3,14.5,.86) if p else (-18.2,2.6,.94); fx,fs=(3.75,.84) if p else (5.6,1)
            schnee5.frei([(x-3.4*s,x+3.4*s,y-1.6*s,y+4.6*s),(fx-5.6*fs,fx+5.6*fs,-1,3.6*fs),(ku[0]-5.9*ku[2],ku[0]+5.9*ku[2],ku[1]-4*ku[2],ku[1]+11*ku[2])])
            if not os.environ.get('NURTIEFE'): einst(W,Hh,S,True,w,.55); render(f'out/{q}.png')
            einst(W,Hh,4,True,w,.55); vl.material_override=ueber('tiefe',20,140,(-9,9) if p else (-24,24)); sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.cycles.samples=4; sc.cycles.use_denoising=False; sc.render.resolution_percentage=50; render(f'out/h5{"p" if p else ""}s_tiefe.png')

    if q[:3]=='br-': # Schaufenster je Branche, dichter gerendert als das Kopfbild
        _,br,a=q.split('-'); p=a=='hoch'; w=abend(); hero5(p,br); W,Hh=kam5(p); einst(W,Hh,48 if klein else 140,True,w,.55); x,y,s=LAD[a]; R=rechteck((x-s*2.5,y,s*.9),(x+s*.5,y,s*2.74)); r=bpy.context.scene.render; r.use_border=True; r.use_crop_to_border=True
        r.resolution_percentage=int(sys.argv[-2]) if sys.argv[-2].isdigit() else 200
        r.border_min_x,r.border_max_x=R[0]/100,(R[0]+R[2])/100; r.border_max_y,r.border_min_y=1-R[1]/100,1-(R[1]+R[3])/100; json.dump(R,open(f'out/br-{a}.json','w')); render(f'out/{q}.png')
    if q in('l5','l5p'): # Ausschnitte: Winken und Katze. Gleiche Kamera wie das Kopfbild
        p=q[-1]=='p'; w=abend(); 
        a=dict(n=0); fi,ka=figur,katze
        ZU=[]
        def fig(*x,**k): 
            if k.get('pose')=='wink' and k.get('s',1)>1.4: ZU.append(('f',x,k)); return
            fi(*x,**k)
        def kat(*x,**k): ZU.append(('k',x,k))
        globals().update(figur=fig,katze=kat); hero5(p); globals().update(figur=fi,katze=ka)
        if p: gerade(-.9,-52,4.0,46,.172); W,Hh=1080,2200
        else: gerade(0,-62,4.2,47,.115); W,Hh=2560,1500
        einst(int(W*f),int(Hh*f),S,True,w,.55); sc=bpy.context.scene; r=sc.render; r.use_border=True; r.use_crop_to_border=False
        lib.ZIEL=lib.RAUM='x'; z={}
        def figb(): _,x,k=[u for u in ZU if u[0]=='f'][0]; fi(*x,**{**k,**z.get('f',{})})
        def katb(): _,x,k=[u for u in ZU if u[0]=='k'][0]; ka(*x,**{**k,**z.get('k',{})})
        lib.beweg(figb); lib.beweg(katb); L={}
        fx,kx=ZU[[u[0] for u in ZU].index('f')][1],ZU[[u[0] for u in ZU].index('k')][1]; fs,ks=ZU[[u[0] for u in ZU].index('f')][2]['s'],1.6
        kasten={'f':((fx[0]-.62*fs,fx[1],1.0*fs),(fx[0]+.72*fs,fx[1],2.0*fs)),'k':((kx[0]-.36*ks,kx[1],-.1),(kx[0]+.42*ks,kx[1],.74*ks))}
        BI={'f':[dict(th=v) for v in(.125,-.22,-.5,.45,.72)],'k':[{},dict(kopf=(-.75,-.12,0)),dict(kopf=(.75,-.12,0)),dict(kopf=(.15,-.42,.12),schw=.5),dict(kopf=(0,-.12,.18),pfote=1.,schw=1.),dict(kopf=(0,-.05,-.12),pfote=.55,schw=.7),dict(zu=True)]}
        for t in 'fk':
            a_,b_=kasten[t]; R=rechteck(a_,b_); L[t]=R; r.border_min_x,r.border_max_x=R[0]/100,(R[0]+R[2])/100; r.border_max_y,r.border_min_y=1-R[1]/100,1-(R[1]+R[3])/100
            for i,v in enumerate(BI[t]): z.clear(); z[t]=v; lib.stelle(1.); render(f"out/film/{q}_{t}{i}.png")
        json.dump(L,open(f'out/{q}.json','w')); print('LAGE',L)
