"Ton-Straße: drei Häuser, drei Wege, eine gemeinsame Szene. blender -b -P tonstrasse.py -- [klein] <a|b>"
import sys,os; sys.path.insert(0,os.getcwd())
from szene import *
import lib
from lib import *
import stadt
q=sys.argv[-1]; klein='klein' in sys.argv; f=float(os.environ.get('GR','.5' if klein else '1')); S=int(os.environ.get('SP','28' if klein else '110'))
RR=random.Random(5); SCHNEE=os.environ.get('SCHNEE','1')=='1'
from schnee5 import sm_
def klump(x,y,z,rx,ry,rz): return SCHNEE and ball(x,y,z,1,sm_(),(rx,ry,rz),28)
def haube(P,y0,y1,dick=.24,seed=1,ue=.0):
    "Schneedecke auf einem Dachprofil P (x/z von links nach rechts), weich gerundet"
    if not SCHNEE: return
    n=len(P); N=[]
    for i in range(n):
        a,b=P[max(0,i-1)],P[min(n-1,i+1)]; l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; N.append((-(b[1]-a[1])/l,(b[0]-a[0])/l))
    o_=[(p[0]+N[i][0]*dick*(.55 if i in(0,n-1) else 1+.18*math.sin(i*1.7+seed)),p[1]+N[i][1]*dick*(.55 if i in(0,n-1) else 1+.18*math.sin(i*1.7+seed))) for i,p in enumerate(P)]
    u=[(p[0]-N[i][0]*.05,p[1]-N[i][1]*.05) for i,p in enumerate(P)]
    tonform([(o_+u[::-1],y0,y1-y0)],[],sm_(),.05,7,.05,seed)
def teile_(P,n=6): # Zwischenpunkte
    A=[P[0]]
    for a,b in zip(P,P[1:]): A+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(1,n+1)]
    return A
def wehe(x0,x1,y,seed=1,h=.13):
    R=random.Random(seed); x=x0
    while SCHNEE and x<x1: w=R.uniform(.35,.8); klump(x+w*.5,y+R.uniform(-.06,.06),.05,w*.75,R.uniform(.16,.3),h*R.uniform(.7,1.2)); x+=w
# ---- Handwerk
def tonform(koerper,schnitte,m,voxel=.045,glatt=5,beule=.022,seed=0,loc=(0,0,0)):
    "Weicher Tonkörper: Vollformen minus Öffnungen, neu vernetzt, geglättet, leicht verbeult. Formen als (Punkte x/z, y, Tiefe)"
    alt=len(lib.COL.objects); o=poly(*koerper[0],m); rest=[(poly(*k,m),'UNION') for k in koerper[1:]]+[(poly(*k,m),'DIFFERENCE') for k in schnitte]
    for c,op in rest: b=o.modifiers.new('b','BOOLEAN'); b.object=c; b.operation=op; b.solver='EXACT'
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; s=o.modifiers.new('s','SMOOTH'); s.iterations=glatt; s.factor=.5
    if beule:
        t=D.textures.new('n','CLOUDS'); t.noise_scale=.85; t.noise_depth=2; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=beule*2; d.mid_level=.5; d.texture_coords='LOCAL'
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    for p in me.polygons: p.use_smooth=True
    for c,_ in rest: D.objects.remove(c)
    o.location=loc; return o
def re(x,z,w,h): return [(x-w/2,z),(x+w/2,z),(x+w/2,z+h),(x-w/2,z+h)]
def bo(x,z,w,h,n=14): return [(x-w/2,z),(x+w/2,z)]+[(x+w/2*math.cos(i*pi/n),z+h-w/2+w/2*math.sin(i*pi/n)) for i in range(n+1)]
def rund(x,z,r,n=28): return [(x+r*math.cos(i*2*pi/n),z+r*math.sin(i*2*pi/n)) for i in range(n)]
def handziegel(p0,p1,y0,y1,m,b=.42,l=.5,dick=.075,seed=1,ue=.0):
    "Handgeformte Biberschwänze auf der Dachfläche von der Traufe p0 zum First p1 (x/z), von y0 bis y1"
    R=random.Random(seed); dx,dz=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(dx,dz); a=math.atan2(dz,dx); n=max(2,round(L/(l*.62))); k=max(2,round((y1-y0)/b)); Q=[]
    nx,nz=-math.sin(a),math.cos(a); nx,nz=(nx,nz) if nz>0 else (-nx,-nz)
    for i in range(n):
        t=(i+.36)/n*L
        for j in range(-1,k+1):
            yy=y0+(j+.5+(.5 if i%2 else 0))*(y1-y0)/k
            if yy<y0+.04 or yy>y1-.04: continue
            w=(y1-y0)/k; yy=max(y0+w*.3,min(y1-w*.3,yy)); h=.05+R.uniform(-.008,.014)
            Q.append(Matrix.Translation((p0[0]+dx*t/L+nx*h,yy,p0[1]+dz*t/L+nz*h))@Matrix.Rotation(-a+(.1 if dx>0 else -.1)+R.uniform(-.03,.03),4,'Y')@Matrix.Rotation(R.uniform(-.05,.05),4,'Z')@Matrix.Diagonal((l*1.02,w*.95,dick*R.uniform(.85,1.2),1)))
    o=viele(Q,m,.032); o.modifiers['b'].segments=2; return o
def dach(x,z,w,h,y0,y1,m,ue=.32,seed=1,b=.42):
    "Satteldach, First entlang y: Unterlage und Handziegel"
    a=math.atan2(h,w/2); ex=ue*math.cos(a); ez=ue*math.sin(a); dk=mat('#5a3323',.8)
    for s in(-1,1):
        p0=(x+s*(w/2+ex),z-ez); p1=(x,z+h); n=(-s*math.sin(a)*-1*.1,.1*math.cos(a)); poly([p0,p1,(p1[0],p1[1]+.13),(p0[0]+s*.02,p0[1]+.12)],y0,y1-y0,dk,.03)
        handziegel((p0[0]+s*.03,p0[1]+.1),(p1[0]+s*.06,p1[1]+.1),y0-.05,y1+.05,m,b=b,seed=seed+s)
    if w>2: k_=math.cos(a)*.42; haube(teile_([(x-w/2-ex+k_,z-ez+k_*math.tan(a)+.2),(x,z+h+.3),(x+w/2+ex-k_,z-ez+k_*math.tan(a)+.2)],7),y0-.1,y1,.24,seed)
    n=max(3,round((y1-y0)/.5)); R=random.Random(seed)
    for i in range(n): o=cyl(x,y0+(i+.5)*(y1-y0)/n,z+h+.1-.27,.17,.54,m,rx=pi/2+R.uniform(-.03,.03),bev=.03,seg=18)
def tonhaut(st=1.):
    "Fingerspuren und kleine Dellen über allen Materialien"
    for k,m in list(lib.M.items()):
        n=m.node_tree; b=n.nodes.get('Principled BSDF')
        if not b or k[2]>.3 or m.get('ton') or k[4]>.3 or k[0] in SK: continue
        m['ton']=1; L=n.links.new; tc=n.nodes.new('ShaderNodeTexCoord'); g=n.nodes.new('ShaderNodeNewGeometry')
        a=n.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=2.4; a.inputs['Detail'].default_value=2; L(g.outputs['Position'],a.inputs['Vector'])
        w=n.nodes.new('ShaderNodeTexWave'); w.wave_type='RINGS'; w.inputs['Scale'].default_value=7; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=1; w.inputs['Detail Scale'].default_value=.6; L(g.outputs['Position'],w.inputs['Vector'])
        v=n.nodes.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value=1.7; v.inputs['Detail'].default_value=0; L(tc.outputs['Object'],v.inputs['Vector']); mr=n.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=.52; mr.inputs[2].default_value=.66; L(v.outputs[0],mr.inputs[0])
        x=n.nodes.new('ShaderNodeMath'); x.operation='MULTIPLY'; L(w.outputs['Fac'],x.inputs[0]); L(mr.outputs[0],x.inputs[1])
        y=n.nodes.new('ShaderNodeMath'); y.operation='MULTIPLY_ADD'; y.inputs[1].default_value=.09; L(x.outputs[0],y.inputs[0]); L(a.outputs[0],y.inputs[2])
        u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.5*st; u.inputs['Distance'].default_value=.07; L(y.outputs[0],u.inputs['Height'])
        alt=b.inputs['Normal'].links
        if alt: L(alt[0].from_socket,u.inputs['Normal'])
        L(u.outputs[0],b.inputs['Normal'])
# ---- Bausteine
def scheibe(h=1.,z0=0,e=1.):
    "Warmes Fensterlicht: unten bernsteinfarben, oben heller, leicht wolkig"
    k=f'scheibe{h:.2f}{e}'; 
    if k in D.materials: return D.materials[k]
    m=D.materials.new(k); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; L=n.links.new; tc=n.nodes.new('ShaderNodeTexCoord'); sp=n.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'],sp.inputs[0]); t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.6; L(tc.outputs['Generated'],t.inputs['Vector'])
    a=n.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.7; L(t.outputs[0],a.inputs[0]); L(sp.outputs[2],a.inputs[2]); r=n.nodes.new('ShaderNodeValToRGB'); c=r.color_ramp; c.elements[0].position=.25; c.elements[0].color=(.62,.13,.012,1); c.elements[1].position=1.25; c.elements[1].color=(1,.52,.14,1); L(a.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.15*e; b.inputs['Base Color'].default_value=(.25,.09,.02,1); b.inputs['Roughness'].default_value=.35; EMIT.append((b,1.15*e)); return m
def raum(x0,x1,z0,z1,T,wandf,bodenf,y=.28):
    w=putz(wandf); cx=(x0+x1)/2; b=x1-x0; box(cx,T,z0,b,.1,z1-z0,w,0); [box(k,(T+y)/2,z0,.08,T-y,z1-z0,w,0) for k in(x0,x1)]; box(cx,(T+y)/2,z1-.03,b,T-y,.06,mat('#e9dcc0',.9),0)
    n=max(3,int(b/.3)); viele([Matrix.Translation((x0+(i+.5)*b/n,(T+y)/2,z0+.02))@Matrix.Diagonal((b/n*.96,T-y,.05,1)) for i in range(n)],mat(bodenf,.5,var=.14),.008)
def rahmen(x,z,w,h,m,y=-.05,d=.2,b=.15,sprossen=(),quer=(),bank=True):
    for k in(-1,1): box(x+k*(w/2+b*.3),y,z-b*.5,b,d,h+b,m,.045,rot=RR.uniform(-.01,.01),ry=RR.uniform(-.006,.006))
    for zz in(z-b*.8,z+h-b*.2): box(x,y,zz,w+b*1.6,d,b,m,.045,ry=RR.uniform(-.006,.006))
    for u in sprossen: box(x-w/2+u*w,y+.02,z,.07,.08,h,m,.02)
    for u in quer: box(x,y+.02,z+u*h,w,.08,.07,m,.02)
    if bank: box(x,y-.1,z-b*1.35,w+.5,.42,.12,mat('#e0d0ae',.75),.045)
def blumenkasten(x,y,z,b,seed=1,c=BR):
    R=random.Random(seed); box(x,y,z,b,.28,.24,mat(c,.75),.05)
    for i in range(int(b*7)): ball(x-b/2+.1+R.random()*(b-.2),y+R.uniform(-.1,.08),z+.26+R.random()*.1,.1,mat(R.choice([TE,'#3c8a5c','#4f8f56']),.75),(1,1,.9),10)
    for i in range(int(b*4)): ball(x-b/2+.08+R.random()*(b-.16),y-.1+R.uniform(-.06,.04),z+.33+R.random()*.1,.062,mat(R.choice([AM,'#f6d9d0','#f4c8b4',BR]),.6),seg=10)
def topf(x,y,z,s=1,c=BR,f='#3c8a5c',seed=1,bl=None):
    R=random.Random(seed)
    with grp(x,y,z,R.random()*3,s):
        cyl(0,0,0,.15,.3,mat(c,.7),.21,20,.03); cyl(0,0,.27,.235,.07,mat(c,.7),bev=.025,seg=20)
        for i in range(9): a=i*2.4; r_=.05+.13*R.random(); ball(r_*math.cos(a),r_*math.sin(a),.42+.22*R.random(),.13,mat(f,.7),(1,1,.95),12)
        if bl:
            for i in range(6): a=i*2.4+.5; ball(.17*math.cos(a),.17*math.sin(a)-.05,.52+.18*R.random(),.065,mat(bl,.6),seg=10)
def tuer(x,z,w,h,farbe,licht_=.62,y=.06,bogen=False,ra='#f0e2c4',stufe=True,vor=None):
    r=mat(ra,.65); m=mat(farbe,.5,coat=.25)
    for k in(-1,1): box(x+k*(w/2+.07),-.04,z,.17,.26,h+.1,r,.05)
    box(x,-.04,z+h,w+.46,.28,.2,r,.055)
    box(x,y,z,w,.12,h,m,.04); box(x,y-.07,z+h*.48,w*.62,.05,h*.42,scheibe(e=licht_/.62),.03); box(x,y-.1,z+h*.48,.05,.05,h*.42,m,.015); box(x,y-.1,z+h*.68,w*.62,.05,.05,m,.015); box(x,y-.07,z+.16,w*.62,.05,h*.24,mat(farbe,.6),.03); ball(x+w*.38,y-.13,z+h*.42,.065,mat(AL,.3,metal=1))
    if stufe: box(x,-.42,z-.14,w+.7,.9,.16,mat('#a79c85',.9),.05)
def wandlampe(x,z,e=30,y=-.02):
    box(x,y-.06,z+.1,.07,.24,.07,mat(N1,.5),.02); kappe(x,y-.24,z+.06,.17,mat(N1,.5),0,(1,1,.8)); ball(x,y-.24,z+.05,.1,mat('#ffc873',.3,7),seg=14); licht(x,y-.36,z-.1,e,'#ffbf70',r=.12)
def blase(x,y,z,s,farbe,art,seite=1,m2=N2,rot=0):
    "Sprechblase aus Ton"
    with grp(x,y,z,rot,s):
        p=[(.72*abs(math.cos(t))**.62*(1 if math.cos(t)>0 else -1),.48*abs(math.sin(t))**.62*(1 if math.sin(t)>0 else -1)) for t in[i*2*pi/40 for i in range(40)]]
        tonform([(p,0,.26),([(seite*.12,-.3),(seite*.5,-.3),(seite*.6,-.78)],.03,.2)],[],mat(farbe,.6,.5 if art=='?' else 0),.035,7,.012); d=mat(m2,.55)
        if art=='?': d=mat('#14203f',.5); tube([(-.17,-.06,.13),(-.12,-.06,.28),(.05,-.06,.32),(.17,-.06,.18),(.05,-.06,.03),(.01,-.06,-.1)],.072,d); ball(.01,-.06,-.27,.085,d)
        elif art=='punkte': [ball(k*.28,-.03,0,.09,d,(1,.7,1)) for k in(-1,0,1)]
        else: tube([(-.4,-.04,.16),(.4,-.04,.16)],.045,d); tube([(-.4,-.04,-.02),(.18,-.04,-.02)],.045,d); tube([(.18,-.04,-.2),(.28,-.04,-.3),(.5,-.04,-.04)],.055,mat(TD,.5),res=1)
def brief3(x,y,z,s=1,rot=0,ry=0,c='#fff3da'):
    with grp(x,y,z,rot,s): o=box(0,0,0,.42,.3,.035,mat(c,.7),.012,ry=ry); tube([(-.19,-.13,.04),(0,.02,.045),(.19,-.13,.04)],.009,mat('#d9ab72',.7),res=1); ball(0,.01,.045,.03,mat(BR,.5),(1,1,.5),10)
def stapel(x,y,z,n,seed=1,b=.46,t=.34):
    R=random.Random(seed)
    for i in range(n): box(x+R.uniform(-.025,.025),y+R.uniform(-.02,.02),z+i*.034,b,t,.034,mat(R.choice(['#fff6e2','#f6ead0','#fbf0da','#efe0c2']),.8),.009,rot=R.uniform(-.12,.12))
def pflaster(x0,x1,y0,y1,z,m,g=.34,seed=3,h=.1,fn=None):
    R=random.Random(seed); Q=[]; ny=round((y1-y0)/g); 
    for j in range(ny):
        x=x0-(g*.5 if j%2 else 0); yy=y0+(j+.5)*(y1-y0)/ny
        while x<x1:
            w=g*R.uniform(.92,1.3); a,b=max(x,x0),min(x+w,x1); cx=(a+b)/2
            if b-a>.08 and(fn is None or fn(cx,yy)): Q.append(Matrix.Translation((cx,yy,z+R.uniform(-.014,.014)))@Matrix.Rotation(R.uniform(-.03,.03),4,'Z')@Matrix.Diagonal((b-a-.035,(y1-y0)/ny-.035,h,1)))
            x+=w
    o=viele(Q,m,.035); o.modifiers['b'].segments=2; return o
def mond(x,y,z,r):
    p=[(r*math.cos(t),r*math.sin(t)) for t in[pi*.32+i*pi*1.36/30 for i in range(31)]]+[(r*.36+r*.86*math.cos(t),r*.86*math.sin(t)) for t in[pi*1.64-i*pi*1.28/30 for i in range(31)]]
    tonform([(p,0,.3)],[],mat('#ffe2a0',.5,1.1),.03,8,.01,loc=(x,y,z))
def fahrrad(x,y,rot=0,f=BR,s=1.12): rad(x,y,.0,rot,f,s)
def briefkasten(x,y,z=0,s=1,c='#d2622f'):
    with grp(x,y,z,0,s): cyl(0,0,0,.07,.95,mat(HO,.7)); tonform([(bo(0,1.0,.62,.62),-.3,.62)],[],mat(c,.45,coat=.4),.03,4,.008); box(0,-.33,1.32,.36,.03,.06,mat('#3a1a12',.8),.01); box(.36,0,1.3,.03,.06,.42,mat(AL,.5),.01); box(.36,-.09,1.6,.03,.2,.14,mat(AL,.5),.015)
B_=q[0] in 'bch'; C_=q[0] in 'ch'; GX,GY,GR_=-.12,1.5,-.8 # wo die Kundschaft im Laden steht
def ladenInnen(x):
    wo=mat(HO,.6)
    for z in(1.0,1.62,2.24):
        box(x-1.0,3.55,z,3.7,.5,.08,wo,.02); R=random.Random(int(z*10))
        for i in range(8): (topf(x-2.6+i*.45,3.45,z+.07,.62,R.choice([BR,TE,'#efe0c2',AM]),R.choice(['#3c8a5c','#5b9a5a',TE]),i,R.choice([None,'#f4c8b4',AM])) if R.random()<.7 else tonvase(x-2.6+i*.45,3.45,z+.07,.5,R.choice([BR,AM,'#efe0c2',TL])))
    box(x-.9,.85,.12,2.6,.5,.62,wo,.05)
    for i,(c,bl) in enumerate(((BR,AM),(TE,'#f4c8b4'),('#efe0c2',BR),(AM,'#fbf3e0'))[:2 if C_ else 4]): topf(x-1.9+i*.62,.8,.72,.85,c,'#4b9560',i+3,bl)
    figur(x-(1.3 if C_ else .3),1.5,.12,.55 if C_ else .1,pose='wink',th=.55,s=1.0,schuerze=BR,hemd='#fbf3e0',hose=N2,haar='#b06a2a',haut=0,frisur='dutt'); (lib.beweg(lambda: ST['gast'] and figur(x+GX,GY,.12,GR_,s=1.14,**GAST)) if B_ else figur(x-1.6,2.0,.12,pi*.72,TE,N2,'#17100c',2,'steh',frisur='locken',s=1.14))
    licht(x-1,1.5,2.95,150,'#ffbe6e',r=.4); licht(x+1.7,1.6,2.5,45,'#ffbe6e',r=.3); licht(x-.9,-1.5,1.6,26,'#ffb35e',r=.7)
    haengelampe(x-1.7,1.6,3.2,.4,TE); haengelampe(x-.2,1.6,3.2,.4,TE)
def bueroInnen(x):
    tisch(x-.75,1.9,.12,2.2,.95,.86,HO); box(x-.75,2.0,1.0,.12,.1,.25,mat(N1,.5),.02); box(x-.75,1.95,1.2,1.35,.1,.92,mat('#111b28',.4),.05); 
    def sch():
        v=ST['schirm']; box(x-.75,1.885,1.26,1.2,.02,.78,mat('#ffe6bd',.5,round(1.25*v,2)) if v>.02 else mat('#1b2838',.3,coat=.6),.0)
        if v>.02:
            for (l,z,c) in((.55,1.8,'#2f7a6c'),(.73,1.64,'#c9a36a'),(.4,1.48,'#c9a36a')):
                w=max(0,min(1,v*3-(1.8-z)*4)); w>.05 and tube([(x-1.15,1.87,z),(x-1.15+l*w,1.87,z)],.034,mat(c,.5))
            licht(x-.75,1.2,1.75,70*v,'#ffe0ae',r=.4); licht(x-.75,-.6,1.7,22*v,'#ffe0ae',r=.4)
    if B_: lib.beweg(sch)
    else: sch()
    box(x-.75,1.5,1.0,.8,.24,.035,mat('#e7dfcd',.6),.012); stuhl(x-1.35,1.15,.12,2.6,AM); katze(x+.12,1.55,.99,.2,'#e08a3c',.95,sitz=False,zu=True); licht(x-1.2,.8,2.8,60 if not B_ else 150,'#8fb0ee' if not B_ else '#c9cde2',r=.5); pflanze(x-1.85,2.9,.12,1.7); box(x+.9,3.55,1.5,.9,.06,.8,mat(HD,.6),.02); box(x+.9,3.5,1.56,.78,.02,.68,mat(TL,.8),0)
    # Oben: Feierabend
    with grp(x-.95,1.5,3.5): 
        tonform([(re(.1,.0,1.2,.55),-.35,.95),(re(.1,.2,1.15,1.15),.35,.28),(re(-.5,.1,.24,.72),-.35,.9),(re(.7,.1,.24,.72),-.35,.9)],[],mat('#c4552f',.85),.04,5,.012); figur(.1,.0,.1,.12,pose='sitz',s=1.08,**PB)
        box(.1,-.42,.78,.52,.05,.36,mat(TE,.7),.015,rx=-.35); cyl(-.95,.4,0,.04,1.45,mat(N1,.5)); cyl(-.95,.4,1.35,.3,.36,mat('#ffd28a',.6,1.6),.17,20); licht(-.95,.1,1.5,46,'#ffbe6e',r=.25)
    licht(x-.7,1.2,5.7,34,'#ffbe6e',r=.4)
def betriebInnen(x):
    box(x-2.75,1.75,.12,1.75,.95,.92,mat(HO,.6),.05); figur(x-2.95,2.75,.12,.25,'#e2b55c',N1,'#6b3a1e',3,'sitz',1.2,frisur='lang') if 0 else None
    if B_:
        cyl(x-3.35,1.42,1.04,.075,.17,mat(BR,.5,coat=.4)); 
        with grp(x-2.75,2.65,.12,.12): stuhl(0,.05,0,0,TE)
        def arb():
            n=ST['stapel']; [stapel(x-2.75+dx,1.55+dy,1.04,int(4+n*h_) if j==1 else int(n*h_),3+j) for j,(dx,dy,h_) in enumerate(((-.42,.12,27),(.55,.05,20),(.08,.2,14)))]
            for (px,pz,pr) in ST.get('blatt',()): box(x-2.75+px,1.55,pz,.46,.34,.03,mat('#fff6e2',.8),.009,ry=pr)
            u=ST['lehn']
            with grp(x-2.75,2.65,.12,.12): lehn(0,0,0,0,u,ST.get('tipp',0),s=1.18,hemd='#e2b55c',hose=N1,haar='#6b3a1e',haut=3,frisur='kurz')
        lib.beweg(arb)
    else:
        stapel(x-2.2,1.6,1.04,4,3); cyl(x-3.2,1.5,1.04,.075,.17,mat(BR,.5,coat=.4)); 
        with grp(x-2.75,2.65,.12,.12): stuhl(0,.05,0,0,TE); figur(0,0,.12,0,'#e2b55c',N1,'#6b3a1e',3,'kopf',1.18,frisur='kurz')
    mg=mat('#4d8a7d',.45,coat=.3); bz=1.02; box(x+.15,1.7,bz-.16,3.9,.62,.2,mat('#2b3444',.6),.08); [cyl(x-1.6+i*.5,1.36,bz-.15,.085,.05,mat('#c9ccd0',.35,metal=.8),rx=pi/2,seg=14) for i in range(8)]; [box(x+k,1.7,.12,.14,.5,.76,mat(HD,.7),.03) for k in(-1.5,.2,1.8)]
    tonform([(re(x+.1,bz+.02,1.35,1.12),1.3,.85)],[(re(x+.1,bz-.1,1.8,.36),1.1,1.2)],mg,.035,5,.014); box(x+.1,1.27,bz+.62,.72,.04,.36,mat('#14222b',.4),.03); 0 if B_ else tube([(x-.18,1.23,bz+.8),(x-.04,1.23,bz+.8),(x+.04,1.23,bz+.92),(x+.12,1.23,bz+.68),(x+.2,1.23,bz+.8),(x+.38,1.23,bz+.8)],.017,mat('#a9f0d2',.4,3),res=1); 0 if B_ else [ball(x+.6,1.27,bz+.5+i*.17,.05,mat(c,.4,2.5),seg=12) for i,c in enumerate(('#ffd27a','#a9f0d2'))]
    tube([(x+.1,1.75,bz+1.1),(x+.1,1.8,bz+1.5),(x+.45,1.9,bz+1.62),(x+.45,1.9,3.3)],.11,mat('#c98a4a',.5,coat=.3))
    if B_:
        def bnd():
            v=ST['masch']; d=ST['band']
            tube([(x-.18,1.23,bz+.8),(x-.04,1.23,bz+.8),(x+.04,1.23,bz+.8+.12*max(v,.02)),(x+.12,1.23,bz+.8-.12*max(v,.02)),(x+.2,1.23,bz+.8),(x+.38,1.23,bz+.8)],.017,mat('#a9f0d2',.4,round(3*v+.02,2)),res=1); [ball(x+.6,1.27,bz+.5+i*.17,.05,mat(c,.4,round(2.5*v+.02,2)),seg=12) for i,c in enumerate(('#ffd27a','#a9f0d2'))]
            for i in range(9): # Briefe auf dem Band: laufen links hinein, rechts geordnet heraus
                p=-1.45+.42*i+d # d läuft von -3.78 bis 0: Die Briefe kommen erst mit dem Band
                if p<-1.55 or -.62<p<.82 or p>1.95: continue
                brief3(x+p,1.68,bz+.05,.95,.12*math.sin(i*2.3) if p<0 else 0)
        lib.beweg(bnd)
    else:
     for i in range(4): brief3(x-1.45+i*.42 if i<2 else x+.55+i*.38,1.68,bz+.05,.95,RR.uniform(-.2,.2))
    for z in(.95,1.5,2.05):
        box(x+1.6,3.6,z,1.7,.5,.07,mat(HO,.6),.02); [stapel(x+1.05+i*.55,3.5,z+.07,5+(i*3+int(z*7))%4,i,.4,.3) for i in range(3)]
    haengelampe(x-2.6,1.7,3.25,.35,AM); haengelampe(x+.1,1.7,3.25,.25,AM); licht(x-2.3,1.0,2.75,120,'#ffbe6e',r=.35); licht(x+.6,.9,2.75,120,'#ffbe6e',r=.35); licht(x-1.2,-1.5,1.6,30,'#ffb35e',r=.8)
# ---- Entwurf A: Modellstraße in der Dämmerung
SB=10.4 # Breite eines Straßenstücks
def sockel(seg):
    v=-3.7; x0,x1=-SB/2+.02,SB/2-.02
    tonform([([(x0,-.95),(x1,-.95),(x1,-.09),(x0,-.09)],v+.1,8.6)],[],mat('#3f4a68',.85),.06,3,.02,seg)
    # Mauerwerk an der Stirnseite
    R=random.Random(seg+7); Q=[]
    for j in range(2):
        x=x0
        while x<x1-.05: w=min(R.uniform(.8,1.35),x1-x); w=x1-x if x1-x-w<.4 else w; Q.append(Matrix.Translation((x+w/2,v+.08,-.72+j*.4))@Matrix.Diagonal((w-.05,.22,.35,1))); x+=w
    o=viele(Q,mat('#6e7484',.85,var=.1),.06); o.modifiers['b'].segments=3
    box(0,v+.22,-.16,SB-.04,.5,.17,mat('#8f929c',.8),.055) # Bordstein vorn
    pflaster(x0,x1,v+.5,-1.62,-.07,mat('#666a78',.6,var=.14),.36,seg,.13)
    box(0,-1.5,-.1,SB-.04,.24,.2,mat('#a7a08f',.85),.06); pflaster(x0,x1,-1.38,.1,.0,mat('#a3957c',.8,var=.1),.52,seg+20,.12); box(0,2.6,-.1,SB-.04,5,.14,mat('#4c5a54',.95),.03)
def ladenA():
    W=putz('#d3885f'); b=5.9; x=-.35; ho=3.45; g=2.75
    umr=[(x-b/2,-.05),(x+b/2,-.05),(x+b/2,ho),(x,ho+g),(x-b/2,ho)]
    tonform([(umr,0,4.2)],[(re(x,.12,b-.6,ho-.15),.3,3.6),(re(x-.95,.85,3.05,1.85),-.5,1.2),(re(x+1.75,-.2,1.2,2.6),-.5,1.2),(rund(x,ho+1.05,.5),-.5,.9)],W,.045,5,.024,1)
    raum(x-b/2+.3,x+b/2-.3,.1,3.25,3.9,'#e9b56a','#a8693a')
    cr=mat('#f4e8cf',.6); rahmen(x-.95,.85,3.05,1.85,mat(TD,.5,coat=.3),sprossen=(.5,)); (tuerB if C_ else lambda i,*a:tuer(*a))(0,x+1.75,.1,1.12,2.3,TE)
    cyl(x,.02,ho+1.05-.09,.56,.18,cr,rx=pi/2,bev=.05); cyl(x,-.04,ho+1.05-.06,.44,.12,scheibe(e=1),rx=pi/2); box(x,-.12,ho+.62,.06,.06,.88,cr,.02); box(x,-.12,ho+1.02,.88,.06,.06,cr,.02)
    dach(x,ho-.02,b,g,-.42,4.5,mat('#a4513b',.65,var=.16),.42,3)
    for s in(-1,1): # Ortgang
        a=math.atan2(g,b/2); tube([(x+s*(b/2+.42*math.cos(a)),-.44,ho-.42*math.sin(a)+.02),(x+s*b*.25,-.45,ho+g*.5+.02),(x,-.44,ho+g+.05)],.11,cr,res=1)
    with grp(x+1.6,1.9,ho+.55): tonform([(re(0,0,.62,1.95),-.3,.6)],[],mat(BR,.85),.04,4,.02); box(0,0,1.92,.82,.8,.16,mat(BD,.8),.05); cyl(-.0,0,2.06,.14,.26,mat('#b5694a',.8),.12,16,.03); klump(0,0,(2.12 if 'nichts' else 0),.36,.36,.13)
    # Markise aus Tonrollen
    n=9; bw=3.5/n
    for i in range(n):
        c=mat(BR if i%2==0 else '#fbf3e0',.8); X=x-.95-1.75+(i+.5)*bw; box(X,-.52,2.86,bw*.99,1.18,.075,c,.03,rx=.44); o=cyl(X,-1.03,2.5,bw*.49,.075,c,rx=pi/2,seg=20,bev=.025)
    lib.schild6(x-.05,-.24,3.12,3.5,.72,e=2.4); licht(x-.05,-1.2,3.35,16,'#ffc070',r=.5)
    # Laden innen
    ladenInnen(x)
    blumenkasten(x-.95,-.32,.52,2.9,4,TD); topf(x+2.75,-.55,.06,1.45,BR,'#3c8a5c',8,'#f4c8b4'); topf(x-3.1,-.6,.06,1.2,TE,'#5b9a5a',9)
    wandlampe(x+2.65,2.55,48 if C_ else 22)
    if C_: licht(x-.95,-1.9,1.5,95,'#ffb35e',r=.9); return
    fahrrad(x+3.75,-.75,.12,TE,1.25)
    baum_ton(-4.35,.9,1.02,2); laterne(4.6,-1.75,e=190,s=1.15); klump(4.6,-1.75,4.12,.24,.24,.1)
    figur(x-3.7,-2.3,.0,1.1,pose='geh',s=1.22,**{**PC,'hemd':'#e2b55c'}) # Kundschaft auf dem Weg hinein
def ant_(x):
    a_=ST['antwort']
    if a_>.03:
        with grp(x-1.62-.72*min(1,a_),-.5-.8*min(1,a_),2.05+1.0*min(1,a_),0,a_) as g: g.rotation_euler=(0,.05,0); blaseR('antwort',1.08)
def tonvase(x,y,z,s,c): cyl(x,y,z,.16*s,.34*s,mat(c,.5,coat=.3),.24*s,18,.03); cyl(x,y,z+.33*s,.24*s,.22*s,mat(c,.5,coat=.3),.12*s,18,.03)
def krone(l,c,oben,f=.13):
    kugeln(l,mat(c,.8,var=.16))
    if SCHNEE: kugeln([((p[0]*1.01,p[1]*1.01,p[2]+r*.42),r*.9) for p,r in l if p[2]>oben and r<.6],sm_())
def baum_ton(x,y,s=1,seed=1,f='#3f8060'):
    "Baum aus gedrückten Tonkugeln"
    R=random.Random(seed)
    with grp(x,y,0,R.random()*6,s):
        cyl(0,0,0,.2,1.9,mat(HD,.85),.12,14,.04); l=[]; n=130
        for i in range(n):
            a=i*2.39996; u=1-2*(i+.5)/n; r=math.sqrt(1-u*u); q=.86+R.uniform(-.1,.14); l.append(((q*r*math.cos(a)*1.05,q*r*math.sin(a)*1.05,2.75+q*u*1.15),.19+R.random()*.1))
        l.append(((0,0,2.72),.98)); krone(l,f,3.25)
def nachthausA():
    W=putz('#6a87b4' if C_ else '#56709c'); b=4.9; x=-.55; h=6.35; umr=[(x-b/2,-.05),(x+b/2,-.05),(x+b/2,h),(x-b/2,h)]
    tonform([(umr,0,4.0)],[(re(x,.12,b-.6,2.95),.3,3.4),(re(x,3.4,b-.6,2.7),.3,3.4),(re(x-.72,.95,2.55,1.8),-.5,1.2),(re(x+1.6,-.2,1.1,2.6),-.5,1.2),(re(x-.95,4.0,1.75,1.65),-.5,1.2),(bo(x+1.4,4.0,.85,1.6),-.5,.75)],W,.045,5,.024,2)
    cr=mat('#f4e8cf',.6); raum(x-b/2+.3,x+b/2-.3,.1,3.05,3.7,'#50689a','#8a5a38'); raum(x-b/2+.3,x+b/2-.3,3.4,6.05,3.7,'#d99a55','#8a5a34')
    rahmen(x-.72,.95,2.55,1.8,cr); tuerB(1,x+1.6,.1,1.05,2.3,'#d9a043',.5); rahmen(x-.95,4.0,1.75,1.65,cr,sprossen=(.5,)); 
    cyl(x+1.4,-.02,3.86,.0001,.0001,cr); box(x+1.4,-.07,3.86,1.25,.34,.13,mat('#e0d0ae',.75),.045); box(x+1.4,.2,4.0,.85,.06,1.6,mat('#2a3c60',.2,coat=.8),0); box(x+1.4,.12,4.0,.06,.07,1.55,cr,.02); box(x+1.4,.12,4.7,.85,.07,.06,cr,.02)
    tube([(x+1.4+.475*math.cos(i*pi/12),-.03,5.17+.475*math.sin(i*pi/12)) for i in range(13)],.08,cr); [box(x+1.4+k*.475,-.03,3.95,.15,.2,1.24,cr,.04) for k in(-1,1)]
    box(x,-.06,3.12,b+.28,.36,.24,cr,.08) # Gesims
    box(x,-.08,h-.08,b+.42,.42,.26,cr,.08)
    # Walmdach mit Gaube
    m=mat('#4c5a78',.75,var=.14); t=b/2+.42; H=2.35; k=1.35
    dk=mat('#33426a',.8)
    me=meshf(lambda bm:(lambda v:[bm.faces.new([v[i] for i in q]) for q in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0))])([bm.verts.new(p) for p in((x-t,-.42,h+.12),(x+t,-.42,h+.12),(x+t,4.4,h+.12),(x-t,4.4,h+.12),(x-k,1.55,h+H),(x+k,1.55,h+H),(x+k,2.45,h+H),(x-k,2.45,h+H))])); obj(me,dk,.05)
    walm(x,h+.16,t,k,-.42,1.55,H-.12,m,4); [seite(x,h+.16,s,t,k,-.42,4.4,1.55,2.45,H-.12,m,6+s) for s in(-1,1)]
    tube([(x-k-.05,1.5,h+H+.02),(x+k+.05,1.5,h+H+.02)],.17,m)
    for s in(-1,1): tube([(x+s*(t+.02),-.44,h+.24),(x+s*(k+.03),1.5,h+H+.04)],.13,m,res=1)
    if SCHNEE:
        def fl(bm):
            a=math.atan2(H-.12,1.97); ny,nz=-math.sin(a),math.cos(a); V=[]
            for d in(.02,.27):
                for u,z_ in((.24,1),(1.0,1)): hw=t+(k-t)*u-.02; V+=[bm.verts.new((x+s_*hw,-.42+1.97*u+ny*d,h+.24+(H-.12)*u+nz*d)) for s_ in(-1,1)]
            [bm.faces.new([V[i] for i in q_]) for q_ in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        o=obj(meshf(fl),sm_()); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.05; q_=o.modifiers.new('s','SMOOTH'); q_.iterations=9; t_=D.textures.new('n','CLOUDS'); t_.noise_scale=.8; d_=o.modifiers.new('d','DISPLACE'); d_.texture=t_; d_.strength=.16
        o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); r.use_smooth_shade=True
        haube(teile_([(x-k-.25,h+H+.1),(x+k+.25,h+H+.1)],8),1.3,2.7,.24,3)
    with grp(x-.1,-.05,h+.55): # Gaube
        tonform([([(-.62,0),(.62,0),(.62,.85),(0,1.35),(-.62,.85)],0,1.6)],[(rund(0,.62,.3),-.4,.7)],W,.035,4,.012); cyl(0,.02,.55,.36,.14,cr,rx=pi/2,bev=.04); cyl(0,-.03,.57,.27,.1,scheibe(e=1),rx=pi/2); [poly([(k*.86,.72),(0,1.42),(0,1.6),(k*.98,.84)],-.2,1.7,mat('#46536f',.75),.05) for k in(-1,1)]
    with grp(x+1.35,2.0,h+1.2): tonform([(re(0,0,.6,1.75),-.3,.6)],[],mat('#8b5a4a',.85),.04,4,.02); box(0,0,1.72,.8,.8,.16,mat('#6b4238',.8),.05); cyl(0,0,1.86,.14,.26,mat('#b5694a',.8),.12,16,.03); klump(0,0,(2.12 if 'nichts' else 0),.36,.36,.13)
    # Büro unten: niemand da, aber der Bildschirm antwortet
    bueroInnen(x)
    if C_:
        blumenkasten(x-.95,-.28,3.62,1.7,14,BR); wandlampe(x+.86,2.6,48); topf(x+2.45,-.55,.06,1.35,TE,'#3c8a5c',28,'#fbf3e0'); licht(x+.3,-1.6,1.7,60,'#ffb35e',r=.9)
        lib.beweg(lambda: ant_(x)); return
    # Gegenüber: jemand fragt per Handy, die Antwort kommt aus dem Fenster
    figur(x+3.75,-1.05,.06,-.75,pose='tipp',s=1.2,**PE); box(x+3.42,-1.5,1.33,.16,.05,.28,mat(N1,.3),.02,rx=-.5,rot=-.75); licht(x+3.3,-1.65,1.7,5,'#cfe4ff',r=.1)
    blase(x+3.55,-1.0,3.2,.92,'#fbf3e0','?',1); blase(x-2.75,-.75,3.05,1.0,'#f2c063','antwort',-1)
    blumenkasten(x-.95,-.28,3.62,1.7,14,BR); wandlampe(x+.86,2.6,26); briefkasten(x-3.05,-.9,.06,.95); topf(x+2.45,-.55,.06,1.35,TE,'#3c8a5c',28,'#fbf3e0')
    laterne(4.6,-1.75,e=190,s=1.15); klump(4.6,-1.75,4.12,.24,.24,.1); katze(x-1.9,-.02,h+2.2,.4,'#2a2f3d',1.05) if 0 else None
def walm(x,z,t,k,y0,y1,H,m,seed):
    "vordere Walmfläche, Trapez"
    R=random.Random(seed); L=math.hypot(y1-y0,H); a=math.atan2(H,y1-y0); n=round(L/.31); Q=[]
    for i in range(n):
        u=(i+.36)/n; hw=t+(k-t)*u; c=max(3,round(2*hw/.42)); w=2*hw/c
        for j in range(c+(i%2)):
            X=x-hw+(j+(0 if i%2 else .5))*w; X=max(x-hw+w*.3,min(x+hw-w*.3,X))
            Q.append(Matrix.Translation((X,y0+(y1-y0)*u-.05*math.sin(a),z+H*u+.05*math.cos(a)+R.uniform(-.008,.012)))@Matrix.Rotation(a-.1+R.uniform(-.03,.03),4,'X')@Matrix.Rotation(R.uniform(-.05,.05),4,'Z')@Matrix.Diagonal((w*.95,.51,.075*R.uniform(.85,1.2),1)))
    o=viele(Q,m,.032); o.modifiers['b'].segments=2
def seite(x,z,s,t,k,y0,y1,a0,a1,H,m,seed):
    R=random.Random(seed); L=math.hypot(t-k,H); a=math.atan2(H,t-k); n=round(L/.31); Q=[]
    for i in range(n):
        u=(i+.36)/n; ya,yb=y0+(a0-y0)*u,y1+(a1-y1)*u; c=max(2,round((yb-ya)/.42)); w=(yb-ya)/c; X=t+(k-t)*u
        for j in range(c): Q.append(Matrix.Translation((x+s*(X+.05*math.sin(a)),ya+(j+.5)*w,z+H*u+.05*math.cos(a)))@Matrix.Rotation(s*(a-.1),4,'Y')@Matrix.Diagonal((.51,w*.95,.075*R.uniform(.85,1.2),1)))
    o=viele(Q,m,.032); o.modifiers['b'].segments=2
def betriebA():
    W=putz('#5f9484'); b=8.3; x=-.1; h=3.55; n=3; zb=b/n; zh=1.75
    umr=[(x-b/2,-.05),(x+b/2,-.05)]+[p for i in range(n-1,-1,-1) for p in((x-b/2+(i+1)*zb,h),(x-b/2+i*zb+.28,h+zh),(x-b/2+i*zb,h+zh-.05))]
    umr=[(x-b/2,-.05),(x+b/2,-.05),(x+b/2,h)]+[p for i in range(n-1,-1,-1) for p in((x-b/2+i*zb+.02,h+zh),(x-b/2+i*zb,h))]
    tonform([(umr,0,4.4)],[(re(x,.12,b-.6,h-.35),.3,3.8),(re(x-1.25,.75,4.9,2.2),-.5,1.2),(re(x+2.75,-.2,1.25,2.65),-.5,1.2)]+[(rund(x-b/2+i*zb+.88,h+.52,.32),-.5,.8) for i in range(n)],W,.05,5,.024,3)
    cr=mat('#f4e8cf',.6); raum(x-b/2+.3,x+b/2-.3,.1,h-.25,4.1,'#d9774c','#8c5a38')
    rahmen(x-1.25,.75,4.9,2.2,cr,sprossen=(.33,.66) if C_ else (.5,)); (tuerB if C_ else lambda i,*a:tuer(*a))(2,x+2.75,.1,1.18,2.35,'#c4552f')
    for i in range(n): X=x-b/2+i*zb+.88; cyl(X,.02,h+.52-.08,.38,.16,cr,rx=pi/2,bev=.045); cyl(X,-.03,h+.52-.05,.28,.11,scheibe(e=1),rx=pi/2)
    m=mat('#3f7f74',.6,var=.15)
    for i in range(n): # Sheds: links steil verglast, rechts Ziegel
        X=x-b/2+i*zb; p0,p1=(X+zb+(.3 if i==n-1 else -.02),h-(.18 if i==n-1 else -.02)),(X-.02,h+zh+.03)
        poly([p0,p1,(p1[0],p1[1]+.14),(p0[0],p0[1]+.14)],-.36,5.0,mat('#2b574f',.8),.04); handziegel((p0[0],p0[1]+.12),(p1[0]+.04,p1[1]+.12),-.42,4.7,m,seed=30+i)
        u_=lambda t,d=.2:(p1[0]+(p0[0]-p1[0])*t,p1[1]+(p0[1]-p1[1])*t+d); haube([u_(j/8) for j in range(8)],-.5,4.9,.2,i)
        tube([(p0[0],-.4,p0[1]+.06),(p1[0],-.4,p1[1]+.08)],.1,cr,res=1); tube([(X-.02,-.4,h+.02),(X-.02,-.4,h+zh+.06)],.09,cr,res=1)
        [box(X-.05,.35+j*.85,h+.18,.05,.74,zh-.3,scheibe(e=.8 if C_ else 1),.01) for j in range(5)]
        if C_: [box(X-.08,.35+j*.85,h+.1+z_*(zh-.3),.06,.8,.07,cr,.02) for j in range(5) for z_ in(.36,.7)]; [box(X-.08,-.05+j*.85,h+.1,.07,.09,zh-.2,cr,.02) for j in range(6)]
    cyl(x+2.3,2.6,h+.3,.3,2.6,mat('#8d95a6',.45),.27,24,.05); cyl(x+2.3,2.6,h+2.85,.36,.16,mat('#6d7688',.45),bev=.05); 
    # Innen: Tisch, Band, Sortierer, Regal
    betriebInnen(x)
    blumenkasten(x-1.25,-.32,.43,4.7,41,'#c4552f'); wandlampe(x+1.8,2.75,48 if C_ else 26); topf(x+3.75,-.55,.06,1.5,'#efe0c2','#3c8a5c',48,AM); katze(x-1.1,-.02,h+.75,.5,'#e08a3c',1.1) if 0 else None
    kisten(4.55 if C_ else 4.35,-1.1)
    if C_: licht(x-1.25,-1.9,1.5,100,'#ffb35e',r=.9); return
    figur(x+3.35,-2.35,0,-.9,pose='wink',th=.35,s=1.2,**PF)
def kisten(x,y):
    c=mat(HO,.7); box(x,y,.06,.85,.7,.55,c,.05,rot=.12); box(x-.02,y-.36,.2,.6,.03,.06,mat(HD,.7),.01,rot=.12); box(x+.03,y,.61,.62,.55,.42,mat('#c98f55',.7),.05,rot=-.15)
def hecke(x0,x1,y,h,seed,c='#3f8060'):
    R=random.Random(seed); l=[]
    for i in range(int((x1-x0)*h*34)): l.append(((R.uniform(x0,x1),y+R.uniform(-.3,.3),R.uniform(.1,h)),.17+R.random()*.1))
    krone(l,c,h*.8)
def zaun(x0,x1,y):
    m=mat('#efe0c2',.75); n=round((x1-x0)/.34)
    for i in range(n+1): X=x0+(x1-x0)*i/n; tonzaun=box(X,y,.05,.17,.08,1.0+RR.uniform(-.05,.05),m,.04,ry=RR.uniform(-.03,.03))
    [box((x0+x1)/2,y+.07,z,x1-x0+.2,.07,.1,m,.03) for z in(.35,.78)]; [klump(x0+(x1-x0)*i/n,y,1.07,.1,.08,.06) for i in range(n+1)]
def bank(x,y,rot=0):
    with grp(x,y,.06,rot): h=mat(HO,.65); [box(0,-.02+i*.17,.46,1.7,.15,.07,h,.03) for i in(-1,0,1)]; [box(0,.27,.68+i*.2,1.7,.06,.16,h,.03,rx=-.12) for i in(0,1)]; [box(k*.68,.05,0,.1,.5,.46,mat(N1,.6),.03) for k in(-1,1)]
def beiwerk(i):
    if i==0: baum_ton(4.1,3.6,1.2,5,'#4a8a66'); zaun(2.9,5.0,1.3); hecke(-5.0,-3.4,2.6,1.3,2)
    if i==1: hecke(2.4,5.0,2.2,1.5,4); baum_ton(-4.0,2.6,1.35,8,'#467f63'); zaun(-5.0,-3.2,1.3)
    if i==2: baum_ton(4.65,2.4,1.0,11,'#4a8a66'); hecke(-5.1,-4.4,1.8,1.4,6)
def entwurfA():
    for i,(fn) in enumerate((ladenA,nachthausA,betriebA)):
        with grp((i-1)*SB,0,0): sockel(i); fn(); beiwerk(i); [wehe(-5,5,-3.35,i+1,.07) if 0 else None, wehe(-5.0,-3.6,.2,i+4), wehe(3.6,5.0,.3,i+9)]
    # Katze auf dem Ladendach, Lichterkette zwischen den Häusern
# ---- Entwurf B: kleiner Platz bei Nacht, Blick auf Augenhöhe
def kurve(w,g,u_,n=26,po=1.55): # vom Traufpunkt zum First, unten ausgestellt
    return [((w/2+u_)*(1-i/n),g*(i/n)**po if 0 else g*(1-(1-i/n))**po) for i in range(n+1)]
def glocke(x,z,w,g,y0,y1,m,ue=.65,po=1.5,seed=1,unter='#4a2c22'):
    "Geschwungenes Dach aus Handziegeln"
    P=kurve(w,g,ue,24,po); uk=mat(unter,.85)
    for s in(-1,1):
        a=[(x+s*p[0],z+p[1]) for p in P]; b=[(x+s*max(0,p[0]-.02),z+p[1]-.17) for p in P]; poly(a+b[::-1],y0,y1-y0,uk,.03)
        R=random.Random(seed+s); Lg=[0]
        for u,v in zip(P,P[1:]): Lg.append(Lg[-1]+math.hypot(v[0]-u[0],v[1]-u[1]))
        n=round(Lg[-1]/.31); k=round((y1-y0)/.42); w_=(y1-y0)/k; Q=[]
        for i in range(n):
            t=(i+.36)/n*Lg[-1]; j=max(0,min(len(P)-2,sum(1 for v in Lg if v<t)-1)); u=(t-Lg[j])/(Lg[j+1]-Lg[j]); X=P[j][0]+(P[j+1][0]-P[j][0])*u; Z=P[j][1]+(P[j+1][1]-P[j][1])*u; an=math.atan2(P[j+1][1]-P[j][1],P[j][0]-P[j+1][0])
            for q_ in range(k+(i%2)):
                yy=max(y0+w_*.3,min(y1-w_*.3,y0+(q_+(0 if i%2 else .5))*w_)); Q.append(Matrix.Translation((x+s*(X+.05*math.sin(an)),yy,z+Z+.05*math.cos(an)+R.uniform(-.008,.012)))@Matrix.Rotation(s*(an-.12),4,'Y')@Matrix.Rotation(R.uniform(-.06,.06),4,'Z')@Matrix.Diagonal((.52,w_*.95,.08*R.uniform(.85,1.2),1)))
        o=viele(Q,m,.034); o.modifiers['b'].segments=2
    n=round((y1-y0)/.5); [cyl(x,y0+(i+.5)*(y1-y0)/n,z+g-.18,.17,.54,m,rx=pi/2,bev=.03,seg=18) for i in range(n)]
    L_=[(x-p[0],z+p[1]+.1) for p in P[3:]]; haube(L_+[(x+p[0],z+p[1]+.1) for p in P[3:-1]][::-1],y0-.1,y1,.22,seed)
def giebel(w,g,ue,h0,po=1.5,x=0):
    P=[p for p in kurve(w,g,ue,24,po) if p[0]<=w/2]; return [(x-w/2,h0),(x+w/2,h0)]+[(x+p[0],h0+p[1]-.12) for p in P if h0+p[1]-.12>h0]+[(x-p[0],h0+p[1]-.12) for p in P[::-1] if h0+p[1]-.12>h0]
def balken(p,y,m,b=.24):
    R=random.Random(int(p[0][0]*31+p[1][1]*17))
    for u,v in zip(p,p[1:]):
        L=math.hypot(v[0]-u[0],v[1]-u[1]); a=math.atan2(v[1]-u[1],v[0]-u[0]); c=box((u[0]+v[0])/2,y,(u[1]+v[1])/2-b/2,L+b*.5,.2,b*R.uniform(.88,1.1),m,.06,ry=-a)
def ladenB():
    x=0; W=putz('#efdcb8'); FA=mat('#7a4a30',.8); cr=mat('#f4e8cf',.6); b=6.1; m=mat('#a8543c',.65,var=.17)
    tonform([([(x-b/2,-.05),(x+b/2,-.05),(x+b/2+.05,3.35),(x-b/2-.05,3.35)],0,4.4)],[(re(x,.12,b-.6,3.0),.3,3.8),(re(x-.95,.8,3.2,1.95),-.5,1.2),(bo(x+1.85,-.2,1.25,2.75),-.5,1.2)],W,.05,6,.05,11)
    gi=giebel(b+.35,4.15,.75,3.2); tonform([(gi,-.38,4.6)],[(re(x-1.0,4.15,.95,1.05),-.9,.8),(re(x+1.0,4.15,.95,1.05),-.9,.8),(rund(x,5.85,.4),-.9,.8)],W,.05,6,.05,12)
    raum(x-b/2+.3,x+b/2-.3,.1,3.15,4.1,'#e9b56a','#a8693a'); rahmen(x-.95,.8,3.2,1.95,mat(TD,.5,coat=.3),b=.18,sprossen=(.33,.66)); ladenInnen(x)
    tuerB(0,x+1.85,.1,1.12,2.3,TE); balken([(x-b/2-.25,3.28),(x+b/2+.25,3.28)],-.4,FA,.3); [box(x+k,-.42,2.98,.24,.55,.24,FA,.07) for k in(-2.7,-1.6,.55,2.75)]
    for k in(-1,1):
        fensterB(x+k*1.0,4.15,.95,1.05,-.4,cr,.75 if k<0 else 0); balken([(x+k*2.55,3.45),(x+k*1.8,5.0)],-.42,FA)
    balken([(x-1.75,5.42),(x+1.75,5.42)],-.42,FA); balken([(x-.06,3.45),(x+.03,5.3)],-.42,FA); balken([(x-1.0,5.45),(x-.45,6.5)],-.42,FA); balken([(x+1.0,5.45),(x+.45,6.5)],-.42,FA); cyl(x,-.44,5.78,.45,.16,cr,rx=pi/2,bev=.05); cyl(x,-.49,5.8,.34,.1,scheibe(e=1),rx=pi/2)
    glocke(x,3.2,b+.35,4.15,-.85,4.7,m,.75,1.5,5)
    n=8; bw=3.7/n
    for i in range(n): c=mat(BR if i%2==0 else '#fbf3e0',.8); X=x-.95-1.85+(i+.5)*bw; box(X,-.55,2.84,bw*.99,1.1,.08,c,.035,rx=.5); cyl(X,-1.02,2.46,bw*.49,.08,c,rx=pi/2,seg=20,bev=.025)
    lib.schild6(x-.1,-.62,3.32,3.3,.66,e=2.4)
    blumenkasten(x-.95,-.32,.47,3.1,4,TD); topf(x+3.0,-.5,.0,1.5,BR,'#3c8a5c',8,'#f4c8b4'); wandlampe(x+2.75,2.5,40)
def fensterB(x,z,w,h,y,cr,an=.7):
    box(x,y+.18,z,w,.06,h,scheibe(e=an/.7) if an else mat('#22304e',.2,coat=.8),0); rahmen(x,z,w,h,cr,y=y-.0,b=.13,sprossen=(.5,),quer=(.6,)); [box(x+k*(w/2+.33),y-.02,z-.05,.42,.09,h+.1,mat(TE,.7),.035,rot=k*-.25) for k in(-1,1)]
def nachthausB():
    x=0; gh=3.75 if len(q)>1 and q[1]=='2' else 5.0; k_=gh/5.0; W=putz('#7189b3'); FA=mat('#4a3a3a',.8); cr=mat('#f4e8cf',.6); b=4.9; m=mat('#5d6a90',.7,var=.14)
    tonform([([(x-b/2,-.05),(x+b/2,-.05),(x+b/2+.06,3.2),(x-b/2-.06,3.2)],0,4.0)],[(re(x,.12,b-.6,2.9),.3,3.4),(re(x-.72,.95,2.55,1.8),-.5,1.2),(bo(x+1.6,-.2,1.15,2.7),-.5,1.2)],putz('#8d8f9c'),.05,6,.05,21)
    c=b+.55; tonform([([(x-c/2,3.1),(x+c/2,3.1),(x+c/2+.05,6.3),(x-c/2-.05,6.3)],-.45,4.6)],[(re(x,3.4,b-.6,2.7),-.1,3.6),(re(x-.95,4.0,1.75,1.65),-.9,1.2),(re(x+1.45,4.0,.9,1.65),-.9,.7)],W,.05,6,.045,22)
    d=c+.4; tonform([(giebel(d,gh,.7,6.15,1.35),-.75,4.9)],[(bo(x,6.95,.95,1.45),-1.2,.8)],W,.05,6,.045,23)
    raum(x-b/2+.3,x+b/2-.3,.1,3.05,3.7,'#50689a','#8a5a38'); raum(x-b/2+.3,x+b/2-.3,3.4,6.05,3.7,'#d99a55','#8a5a34',y=-.1); rahmen(x-.72,.95,2.55,1.8,cr); tuerB(1,x+1.6,.1,1.05,2.3,'#d9a043',.5); bueroInnen(x)
    rahmen(x-.95,4.0,1.75,1.65,cr,y=-.5,sprossen=(.5,)); fensterB(x+1.45,4.0,.8,1.6,-.47,cr,0)
    balken([(x-c/2-.15,3.12),(x+c/2+.15,3.12)],-.5,FA,.3); balken([(x-d/2-.1,6.15),(x+d/2+.1,6.15)],-.8,FA,.3); [box(x+k,-.55,5.86,.22,.55,.24,FA,.07) for k in(-2.5,-1.1,.3,2.5)]; [box(x+k,-.3,2.82,.22,.5,.24,FA,.07) for k in(-2.2,.85,2.3)]
    balken([(x+.35,3.35),(x+.38,5.9)],-.5,FA); balken([(x-2.45,3.4),(x-2.1,4.0)],-.5,FA); [balken([(x+j*2.5,6.4),(x+j*1.35,6.15+1.85*k_)],-.8,FA) for j in(-1,1)]; gh>4.5 and(balken([(x-1.4,8.6),(x+1.4,8.6)],-.8,FA),balken([(x,8.7),(x,10.2)],-.8,FA))
    box(x,-.5,6.95,.95,.05,1.4,scheibe(e=1),0); tube([(x+.52*math.cos(i*pi/12),-.8,7.93+.52*math.sin(i*pi/12)) for i in range(13)],.09,cr); [box(x+k*.52,-.8,6.88,.17,.2,1.08,cr,.05) for k in(-1,1)]; box(x,-.82,6.8,1.45,.35,.14,cr,.05); box(x,-.72,6.95,.07,.07,1.45,cr,.02); box(x,-.72,7.6,.95,.07,.07,cr,.02)
    glocke(x,6.15,d,gh,-1.2,4.4,m,.7,1.35,25,'#2c3452')
    blumenkasten(x-.95,-.75,3.62,1.7,14,BR); wandlampe(x+.86,2.5,40); topf(x+2.7,-.5,0,1.35,TE,'#3c8a5c',28,'#fbf3e0')
    def ant():
        a_=ST['antwort']
        if a_>.03:
            with grp(x-1.62-.62*min(1,a_)*1.0+.0,-.55-.75*min(1,a_),2.05+.98*min(1,a_),0,a_) as g: g.rotation_euler=(0,.05,0); blaseR('antwort',1.08)
    lib.beweg(ant)
def betriebB():
    x=0; W=putz('#6fa090'); ZI=mat('#b5634a',.8,var=.14); cr=mat('#f4e8cf',.6); b=8.6; h=3.5; m=mat('#3f7f74',.6,var=.15); zb=b/2
    def welle_(X0): # geschwungener Shed
        return [(X0+zb*u,h+2.5*(1-u)**1.7) for u in[i/16 for i in range(17)]]
    pr=[]; 
    for i in(1,0): pr+=welle_(x-b/2+i*zb)[::-1]
    tonform([([(x-b/2,-.05),(x+b/2,-.05)]+pr,0,4.6)],[(re(x,.12,b-.6,h-.35),.3,4),(bo(x-1.25,.7,5.0,2.75,20) if 0 else re(x-1.25,.75,4.9,2.3),-.5,1.2),(bo(x+2.8,-.2,1.3,2.8),-.5,1.2)]+[(rund(x-b/2+i*zb+1.1,h+.75,.5),-.5,.8) for i in(0,1)],W,.05,6,.05,31)
    raum(x-b/2+.3,x+b/2-.3,.1,h-.25,4.2,'#d9774c','#8c5a38'); rahmen(x-1.25,.75,4.9,2.3,cr,b=.2,sprossen=(.33,.66),quer=(.72,)); tuerB(2,x+2.8,.1,1.18,2.35,'#c4552f'); betriebInnen(x)
    for i in(0,1):
        X=x-b/2+i*zb; cyl(X+1.1,.02,h+.75-.09,.58,.18,cr,rx=pi/2,bev=.05); cyl(X+1.1,-.04,h+.75-.05,.46,.1,scheibe(e=1),rx=pi/2); box(X+1.1,-.13,h+.29,.06,.06,.92,cr,.02); box(X+1.1,-.13,h+.72,.92,.06,.06,cr,.02)
        P=welle_(X); 
        for j,(u,v) in enumerate(zip(P[::4],P[4::4])): handziegel((v[0],v[1]+.04),(u[0],u[1]+.04),-.45,4.9,m,seed=50+i*9+j)
        haube([(p[0],p[1]+.16) for p in P[:12]],-.52,5.0,.22,i); tube([(p[0],-.42,p[1]+.05) for p in P],.12,cr); tube([(X,-.42,h),(X,-.42,h+2.55)],.11,cr,res=1); [box(X-.06,.4+j*.88,h+.15,.05,.76,2.1,scheibe(e=.2),.01) for j in range(5)]; [box(X-.09,.4+j*.88,h+z,.05,.8,.08,cr,.02) for j in range(5) for z in(.8,1.5)]
    # Backstein am Sockel und am Schlot
    R=random.Random(4); Q=[]
    for j in range(3):
        for i in range(17):
            X=x-b/2+(i+.5+(.5 if j%2 else 0))*b/17
            if X>x+b/2-.1 or x+2.0<X<x+3.6: continue
            Q.append(Matrix.Translation((X,-.04,.14+j*.21))@Matrix.Rotation(R.uniform(-.02,.02),4,'Y')@Matrix.Diagonal((b/17*.93,.16,.18,1)))
    X,Y=x+3.3,3.2
    for j in range(38):
        r=.62-.006*j
        for i in range(12): a=(i+.5*(j%2))*pi/6; Q.append(Matrix.Translation((X+r*math.cos(a),Y+r*math.sin(a),h+.2+j*.15))@Matrix.Rotation(a,4,'Z')@Matrix.Diagonal((.16,r*.5,.135,1)))
    viele(Q,ZI,.03); cyl(X,Y,h,.52,5.8,mat('#5a3323',.9),.36); cyl(X,Y,h+5.75,.52,.22,mat('#8f3a1f',.8),bev=.07)
    wandlampe(x+1.85,2.7,40); blumenkasten(x-1.25,-.32,.43,4.7,41,'#c4552f'); kisten(4.6,-1.0)
# ---- Bewegung: ST beschreibt einen Augenblick. Der Ruhezustand ist das gelöste Bild.
RUHE=dict(tuer=[0,0,0],tl=[1,1,1],gast=1,p1=None,p2=None,schirm=1,frage=(0,0,0,1),antwort=1,nick=0,meld=0,stapel=0.,lehn=1,band=0.,masch=1,schau=None)
ST=dict(RUHE)
def e_(t,a,b): u=max(0,min(1,(t-a)/(b-a))); return u*u*(3-2*u)
def aus_(t,a,b): u=max(0,min(1,(t-a)/(b-a))); return 1-(1-u)**3
def feder(t,a,b,o=1.4): # kommt an, schwingt leicht über und setzt sich
    u=max(0,min(1,(t-a)/(b-a))); return 1+(o+1)*(u-1)**3+o*(u-1)**2
def tuerB(i,x,z,w,h,farbe,licht_=.62):
    "Haustür mit Angeln: Das Blatt schwingt nach innen"
    r=mat('#f0e2c4',.65)
    for k in(-1,1): box(x+k*(w/2+.07),-.04,z,.17,.26,h+.1,r,.05)
    box(x,-.04,z+h,w+.46,.28,.2,r,.055); box(x,-.42,z-.14,w+.7,.9,.16,mat('#a79c85',.9),.05); box(x,.35,.09,w,.8,.03,mat('#a79c85',.9),.0)
    def blatt():
        with grp(x+w/2,.06,0) as g:
            g.rotation_euler=(0,0,-1.75*ST['tuer'][i]); m=mat(farbe,.5,coat=.25); X=-w/2
            box(X,0,z,w,.12,h,m,.04); s=box(X,-.07,z+h*.48,w*.62,.05,h*.42,scheibe(e=round(licht_/.62*ST['tl'][i],2)),.03); box(X,-.1,z+h*.48,.05,.05,h*.42,m,.015); box(X,-.1,z+h*.68,w*.62,.05,.05,m,.015); box(X,-.07,z+.16,w*.62,.05,h*.24,mat(farbe,.6),.03); ball(X-w*.38,-.13,z+h*.42,.065,mat(AL,.3,metal=1)); s['tuer']=1
        if ST['schau'] and ST['schau'][0]==i: # jemand schaut heraus und winkt
            _,v,wi=ST['schau']; figur(x+.08-.16*v,.95-1.0*v,.12,-.12*v,pose='wink',th=wi,s=1.14,kopf=(.1,0,-.05),**SCHAU[i])
    lib.beweg(blatt)
SCHAU=[dict(hemd='#fbf3e0',hose=N2,haar='#17100c',haut=1,schuerze=TE,frisur='kurz'),dict(hemd='#e2b55c',hose=N1,haar='#6b3a1e',haut=3,frisur='lang'),dict(hemd='#4f7f9a',hose=N1,haar='#c98f55',haut=0,bart=True)]
GAST=dict(hemd='#1f8f86',hose=N2,haar='#17100c',haut=2,frisur='locken'); GASSI=dict(hemd='#7f4a3a',hose=N2,haar='#3a2519',haut=3,muetze=TE); FRAGT=dict(hemd='#4f7f9a',hose=N1,haar='#3a2519',haut=1); WINKT=dict(hemd='#3f7a5c',hose=N2,haar='#c98f55',haut=0,bart=True)
def geh(x,y,z,rot,d,v,s,kopf=(0,0,0),**k):
    "d: zurückgelegter Weg, v: 0 steht bis 1 geht"
    lib.FEST=True; g=.3*v; figur(x,y,z,rot,s=s,kopf=kopf,**(dict(gang=(d/(4*.3*s))%1,gw=max(g,.001)) if v>.02 else {}),**k); lib.FEST=False
def weg(t,P): # P: (t,x,y) -> Ort, Richtung, Weg, Tempo. Weich durch die Punkte
    def ort(t):
        if t<=P[0][0]: a,b=P[0],P[1]; u=(t-a[0])/(b[0]-a[0]); return Vector((a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u)) if len(P[0])>3 else Vector(P[0][1:3])
        for i in range(len(P)-1):
            a,b=P[i],P[i+1]
            if t<=b[0]:
                h=b[0]-a[0]; u=(t-a[0])/h
                def ta(j):
                    if j==0: return (Vector(P[1][1:3])-Vector(P[0][1:3]))/(P[1][0]-P[0][0]) if len(P[0])>3 else Vector((0,0))
                    if j==len(P)-1: return Vector((0,0))
                    if (Vector(P[j+1][1:3])-Vector(P[j][1:3])).length<1e-3 or (Vector(P[j][1:3])-Vector(P[j-1][1:3])).length<1e-3: return Vector((0,0))
                    return (Vector(P[j+1][1:3])-Vector(P[j-1][1:3]))/(P[j+1][0]-P[j-1][0])
                A,B_=Vector(a[1:3]),Vector(b[1:3]); return A*(2*u**3-3*u*u+1)+ta(i)*h*(u**3-2*u*u+u)+B_*(3*u*u-2*u**3)+ta(i+1)*h*(u**3-u*u)
        return Vector(P[-1][1:3])
    d=0; n=max(1,int(t*48)); alt=ort(0)
    for i in range(1,n+1): q_=ort(t*i/n); d+=(q_-alt).length; alt=q_
    ge=(ort(t+.02)-ort(t-.02))/.04; return ort(t),ge,d
def lampen(i,ob):
    "Eigene Leuchtstoffe je Haus, damit sich ein Haus allein dimmen lässt"
    ne={}; L=[]; bpy.context.view_layer.update()
    for o in ob:
        if (i==1)!=(o.matrix_world.translation.z<=3.3) and i in(1,9): continue
        if o.type=='LIGHT': L.append((o.data,'energy',o.data.energy,'l')); continue
        if o.type not in('MESH','CURVE','FONT') or o.get('tuer'): continue
        for n,m in enumerate(o.data.materials):
            if not m or not m.use_nodes: continue
            b=m.node_tree.nodes.get('Principled BSDF')
            if b and b.inputs['Emission Strength'].default_value>0:
                k=(m.name,o.type=='FONT')
                if k not in ne: c=m.copy(); ne[k]=c; b2=c.node_tree.nodes['Principled BSDF']; L.append((b2.inputs['Emission Strength'],'default_value',b2.inputs['Emission Strength'].default_value,'s' if k[1] else 'f'))
                o.data.materials[n]=ne[k]
    return L
def lampe(i,l=1,s=1,f=None):
    for o,a,v,k in LAMPEN[i]: setattr(o,a,v*(s if k=='s' else (l if f is None else f) if k=='f' else l))
def platte(rx,ry,yc,n=150,tief=4):
    m_=96; p=[(rx*math.cos(i*2*pi/m_),ry*math.sin(i*2*pi/m_)+yc) for i in range(m_)]
    def f(b):
        v=[b.verts.new((a,c,-1.0)) for a,c in p]; w_=[b.verts.new((a,c,-.06)) for a,c in p]; b.faces.new(w_); b.faces.new(v[::-1]); [b.faces.new((v[i],v[(i+1)%m_],w_[(i+1)%m_],w_[i])) for i in range(m_)]
    obj(meshf(f),mat('#454a59',.85),.12,3); Q=[]
    for i in range(2*n):
        a=(i+.5)*pi/n; X=rx*math.cos(a); Y=ry*math.sin(a)+yc; t=math.atan2(ry*math.cos(a),-rx*math.sin(a)); w_=math.hypot(rx*math.sin(a),ry*math.cos(a))*pi/n
        Q+=[Matrix.Translation((X,Y,-.07))@Matrix.Rotation(t,4,'Z')@Matrix.Diagonal((w_*.94,.46,.2,1))]
        for j in(0,1):
            if (i+j)%2==0: Q.append(Matrix.Translation((X+w_*.5*math.cos(t),Y+w_*.5*math.sin(t),-.36-j*.34))@Matrix.Rotation(t,4,'Z')@Matrix.Diagonal((w_*1.9,.2,.3,1)))
    o=viele(Q,mat('#7b7f8c',.8,var=.1),.05); o.modifiers['b'].segments=2
    pflaster(-rx,rx,yc-ry,min(tief,yc+ry),-.03,mat('#5b5f6e',.3,var=.16,coat=.25),.4,9,.14,lambda X,Y:(X/(rx-.35))**2+((Y-yc)/(ry-.35))**2<1)
class teil: # alles, was darin entsteht, gehört zu Haus i
    def __init__(s,i): s.i=i
    def __enter__(s): s.a=set(D.objects)
    def __exit__(s,*a): TEIL.setdefault(s.i,set()).update(set(D.objects)-s.a)
def lat(x,y,s=1.3): laterne(x,y,e=420,s=s); klump(x,y,3.6*s,.21*s,.21*s,.085*s)
TEIL={}; LAMPEN={}; HAUS=[ladenA,nachthausA,betriebA]; MITTE=(.35,.55,.1)
def haus(i,x,y,r):
    a=set(D.objects)
    with teil(i):
        with grp(x+MITTE[i],y,0,r): HAUS[i]()
    bw=set(D.collections['bew'].objects); ob=[o for o in set(D.objects)-a if o not in bw]; LAMPEN[i]=lampen(i,ob)
    if i==1: LAMPEN[9]=lampen(9,ob)
def strassenstueck(b,seg=1):
    "Durchgehender Steinsockel ohne Fugen: Mauer, Bordstein, Pflaster, Gehweg"
    v=-3.7; x0,x1=-b/2,b/2; t=6.3
    tonform([([(x0+.05,-.95),(x1-.05,-.95),(x1-.05,-.09),(x0+.05,-.09)],v+.12,t+.0-v-.2)],[],mat('#3f4a68',.85),.07,3,.012,seg)
    R=random.Random(seg+7); Q=[]
    def reihe(L,f): # Steine entlang einer Kante der Länge L
        for j in range(2):
            x=0; n=round(L/1.12); w0=[R.uniform(.82,1.2) for _ in range(n+(j%2))]; k=L/sum(w0)
            for w in w0: Q.append(f(x+w*k/2,-.72+j*.4,w*k-.05)); x+=w*k
    reihe(b,lambda x,z,w:Matrix.Translation((x0+x,v+.08,z))@Matrix.Diagonal((w,.24,.35,1)))
    [reihe(t-v-.2,lambda y,z,w,s_=s_:Matrix.Translation((s_*(b/2-.06),v+.2+y,z))@Matrix.Diagonal((.24,w,.35,1))) for s_ in(-1,1)]
    o=viele(Q,mat('#6e7484',.85,var=.1),.06); o.modifiers['b'].segments=3
    Q=[]; n=round(b/1.7); Q+=[Matrix.Translation((x0+(i+.5)*b/n,v+.22,-.075))@Matrix.Rotation(R.uniform(-.004,.004),4,'Z')@Matrix.Diagonal((b/n-.035,.5,.17,1)) for i in range(n)]
    o=viele(Q,mat('#8f929c',.8,var=.06),.05); o.modifiers['b'].segments=3
    pflaster(x0,x1,v+.5,-1.62,-.07,mat('#666a78',.6,var=.14),.36,seg,.13)
    Q=[Matrix.Translation((x0+(i+.5)*b/n,-1.5,-.0))@Matrix.Diagonal((b/n-.03,.24,.2,1)) for i in range(n)]; o=viele(Q,mat('#a7a08f',.85,var=.05),.05); o.modifiers['b'].segments=3
    pflaster(x0,x1,-1.38,.1,.0,mat('#a3957c',.8,var=.1),.52,seg+20,.12); box(0,3.1,-.1,b-.1,6.1,.14,mat('#8792ad' if SCHNEE else '#5f8a5c',.95,var=.06),.05)
SA=12.2
def strasseC():
    strassenstueck(35.0)
    [haus(i,(i-1)*SA,0,0) for i in range(3)]
    with teil(0): baum_ton(-16.2,2.6,1.05,2); fahrrad(-16.1,-.75,.1,TE,1.2)
    with teil(3): hecke(-8.6,-3.2,2.6,1.15,5); zaun(-8.5,-5.5,1.3); laterne(-4.75,-1.95,e=620,s=1.15); klump(-4.75,-1.95,4.12,.24,.24,.1)
    with teil(1): briefkasten(-3.55,-.9,.06,.95)
    with teil(4): laterne(6.75,-1.95,e=620,s=1.15); klump(6.75,-1.95,4.12,.24,.24,.1); hecke(3.1,7.6,2.4,1.2,4)
    with teil(2): baum_ton(16.9,3.0,.0001,11)
    for i in(3,4): LAMPEN[i]=lampen(i,TEIL[i])
    leute(0,0,0,(-7.3,-2.35),None); licht(-6.6,-5.2,2.6,70,'#ffcf9a',r=1.2); leute(1,0,0,None,(4.75,-1.35)); schneerand(35.0,((-17.3,-15.4),(-8.9,-5.0),(2.9,7.9)))
    kater(16.55,-1.15)
def schneerand(b,luecken):
    for i,(a,c) in enumerate(luecken): wehe(a,c,.25,i+4,.15); wehe(a+.2,c-.2,.75,i+14,.2)
def kater(x,y):
    def b(): z,s_,p_=ST.get('kater',(0,.45,0)); katze(x,y,.62+.42,.35,'#e08a3c',1.35,zu=z>.5,schw=s_,kopf=(p_,0,0))
    with teil(2): lib.beweg(b)
def stueckC(n):
    strassenstueck(11.3); haus(n,0,0,0)
    if n==0:
        with teil(0): baum_ton(-4.1,3.3,1.0,2); hecke(3.4,5.3,2.2,1.2,4)
        leute(0,0,0,(3.75,-2.35),None); licht(4.2,-5.2,2.6,60,'#ffcf9a',r=1.2); schneerand(11.3,((-5.4,-3.2),(3.2,5.4)))
    if n==1:
        with teil(1): baum_ton(-4.15,3.3,1.05,8,'#467f63'); hecke(2.9,5.3,2.2,1.1,4); briefkasten(-3.45,-.9,.06,.95)
        with teil(3): laterne(-4.6,-1.95,e=620,s=1.15); klump(-4.6,-1.95,4.12,.24,.24,.1)
        LAMPEN[3]=lampen(3,TEIL[3]); leute(1,0,0,None,(3.85,-1.35)); schneerand(11.3,((-5.4,-2.7),(2.7,5.4)))
    if n==2: kater(4.55,-1.1); schneerand(11.3,((-5.5,-4.4),(4.4,5.5)))
# ---- Jena dahinter: dieselben Modelle wie im Kopfbild, kühler und weicher im Dunst
def dunst(nah=62,fern=112,a0=.10,a1=.46,c='#46557f',st=.42):
    for m in D.materials:
        if not m.use_nodes: continue
        n=m.node_tree; o=next((x for x in n.nodes if x.type=='OUTPUT_MATERIAL'),None)
        if not o or not o.inputs[0].links: continue
        L=n.links.new; q_=o.inputs[0].links[0].from_socket; g=n.nodes.new('ShaderNodeCameraData'); r=n.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=nah; r.inputs[2].default_value=fern; r.inputs[3].default_value=a0; r.inputs[4].default_value=a1; L(g.outputs['View Z Depth'],r.inputs[0])
        p_=n.nodes.new('ShaderNodeNewGeometry'); z=n.nodes.new('ShaderNodeSeparateXYZ'); L(p_.outputs['Position'],z.inputs[0]); h=n.nodes.new('ShaderNodeMapRange'); h.inputs[1].default_value=5; h.inputs[2].default_value=-6; h.inputs[4].default_value=0; L(z.outputs[2],h.inputs[0])
        a=n.nodes.new('ShaderNodeMath'); a.operation='ADD'; a.use_clamp=True; L(r.outputs[0],a.inputs[0]); L(h.outputs[0],a.inputs[1]); e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=hexc(c); e.inputs[1].default_value=st; x=n.nodes.new('ShaderNodeMixShader'); L(a.outputs[0],x.inputs[0]); L(q_,x.inputs[1]); L(e.outputs[0],x.inputs[2]); L(x.outputs[0],o.inputs[0])
def bei(X,y): return X*(46+y)/42.3 # Bildort (in Einheiten der Vorderkante) -> Weltort in der Tiefe y
class Land:
    "Durchgehende Tonlandschaft: Talboden, Hänge, Terrassen. Jedes Haus bekommt eine ebene Fläche, auf der es ganz steht."
    def __init__(L,prof,x0,x1,seed=4,y0=-5,fuss=33,kamm=76):
        from mathutils import noise
        L.prof,L.x0,L.x1,L.y0,L.fuss,L.kamm,L.noise,L.seed=prof,x0,x1,y0,fuss,kamm,noise,seed; L.ter=[]; L.wege=[]; L.steht=[]
    def roh(L,x,y):
        P=L.prof; i=0
        while i<len(P)-2 and x>P[i+1][0]: i+=1
        a,b=P[i],P[i+1]; t=max(0,min(1,(x-a[0])/(b[0]-a[0]))); t=t*t*(3-2*t); r=a[1]+(b[1]-a[1])*t; s=max(0,min(1,(y-L.fuss)/(L.kamm-L.fuss))); s=s*s*(3-2*s)*.75+s*.25; n=L.noise.noise
        return r*s+n(Vector((x*.07,y*.07,L.seed)))*(.10+2.0*s)*min(1,max(0,(y-4)/8)) + n(Vector((x*.3,y*.3,L.seed+3)))*.22*s
    def H(L,x,y):
        z=L.roh(x,y)
        for(cx,cy,w,d,rot,z0,rand) in L.ter:
            dx,dy=x-cx,y-cy; c,s=math.cos(-rot),math.sin(-rot); u,v=dx*c-dy*s,dx*s+dy*c; q=math.hypot(max(0,abs(u)-w/2),max(0,abs(v)-d/2))
            if q<rand: t=q/rand; t=t*t*(3-2*t); z=z0+(z-z0)*t
        return z
    def platz(L,X,y,w,d,rot=0,rand=3.4,dz=0): # ebene Fläche um den Weltort zu Bildort X in Tiefe y (Mitte)
        x=bei(X,y); z=max(L.H(x+u*w*.4,y+v*d*.4) for u in(-1,0,1) for v in(-1,0,1))*.5+L.H(x,y)*.5+dz; L.ter.append((x,y,w,d,rot,z,rand)); L.steht.append((x,y,max(w,d)*.62)); return x,z
    def haus(L,X,y,s=.75,w=4,h=4.4,g=2.5,c=0,da=0,rot=0,rnd=1,fach=False):
        d=4*s; x,z=L.platz(X,y,w*s+1.5,d+1.7,rot); hang=y>L.fuss+3
        with grp(x,y,z,rot,s):
            st=mat('#8d8a86',.9,var=.12); box(0,0,-1.6,w+.5,4.5,1.78,st,.06)
            with grp(0,-2,.16): stadt.haus(0,0,w,h,g,FAR[c%6],DA[da%4],rnd=rnd,fach=fach)
            if hang: # Stützmauer vor der Terrasse
                R=random.Random(rnd); Q=[]; b=w+2.6; n=7
                for j in range(4):
                    for i in range(n): Q.append(Matrix.Translation((-b/2+(i+.5+(.25 if j%2 else -.25))*b/n,-3.35+R.uniform(-.04,.04),.05-j*.42))@Matrix.Diagonal((b/n*.95,.5,.39,1)))
                viele(Q,mat('#9a958d',.9,var=.16),.05)
            box(w*.02,-2.75,.0,1.3,1.1,.1,mat('#a79c85',.9),.03)
            R=random.Random(rnd+5)
            for k in(-1,1):
                if SCHNEE: [klump(k*(w/2+.45)+R.uniform(-.1,.1),-1.8+i*.95,.05,.42,.62,.2+R.random()*.1) for i in range(4)]
                kugeln([((k*(w/2+.35)+R.uniform(-.3,.3),-2.5+R.uniform(-.25,.2),.2+R.random()*.35),.24+R.random()*.12) for i in range(9)],mat('#3f7a5c',.85,var=.16))
    def bau(L,name,X,y,w,d,fn,rand=5): x,z=L.platz(X,y,w,d,0,rand); g=grp(x,y,z); g.__enter__(); fn(); g.__exit__()
    def weg(L,P,b=1.0): L.wege.append(([(bei(X,y),y) for X,y in P],b))
    def naht(L,x,y): # Abstand zum nächsten Weg
        m=9.
        for P,b in L.wege:
            for (ax,ay),(bx,by) in zip(P,P[1:]):
                vx,vy=bx-ax,by-ay; t=max(0,min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy))); m=min(m,math.hypot(x-ax-vx*t,y-ay-vy*t)/b)
        return m
    def baeume(L,X0,X1,y0,y1,n,seed,s=(.55,.95),rund=.6):
        R=random.Random(seed); k=0; ver=0
        while k<n and ver<n*30:
            ver+=1; y=R.uniform(y0,y1); x=bei(R.uniform(X0,X1),y); q=R.uniform(*s)
            if any(math.hypot(x-a,y-b)<r+1.5*q+.4 or (abs(x-a)<r*1.25 and 0<b-y<5) for a,b,r in L.steht) or L.naht(x,y)<1.5: continue
            z=L.H(x,y)-.12; k+=1; L.steht.append((x,y,1.25*q))
            with grp(x,y,z):
                if R.random()<rund: baum_ton(0,0,q,seed*7+k,R.choice(('#3f8060','#467f63','#3a7358')))
                else: tanne(q*1.15,seed*7+k)
    def boden(L):
        fe_=float(os.environ.get('LN','1')); nx,ny=int((L.x1-L.x0)*2.1*fe_),int(230*fe_); y1=104; ys=[L.y0+(y1-L.y0)*(j/ny)**1.25 for j in range(ny+1)]; v=[];f=[];c=[]
        for y in ys:
            for i in range(nx+1): x=L.x0+(L.x1-L.x0)*i/nx; m=L.naht(x,y); w=max(0,min(1,(1.15-m)/.35)); v.append((x,y,L.H(x,y)-.07*w)); c.append(w)
        for j in range(ny):
            for i in range(nx): a=j*(nx+1)+i; f.append((a,a+1,a+nx+2,a+nx+1))
        me=D.meshes.new('land'); me.from_pydata(v,[],f); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); at=me.color_attributes.new('weg','FLOAT_COLOR','POINT'); at.data.foreach_set('color',[q for w in c for q in(w,w,w,1)])
        m=D.materials.new('land'); m.use_nodes=True; n=m.node_tree; K=n.links.new; b=n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.92
        def N(t,**k):
            o=n.nodes.new(t); [setattr(o,a,q) for a,q in k.items()]; return o
        g=N('ShaderNodeNewGeometry'); t1=N('ShaderNodeTexNoise'); t1.inputs['Scale'].default_value=.16; t1.inputs['Detail'].default_value=3; K(g.outputs['Position'],t1.inputs['Vector'])
        gr=N('ShaderNodeValToRGB'); e=gr.color_ramp.elements; e[0].position=.3; e[0].color=edel('#3f6f58' if SCHNEE else '#417f4f'); e[1].position=.72; e[1].color=edel('#5d8a68' if SCHNEE else '#74ad5f'); K(t1.outputs[0],gr.inputs[0]); aus_f=gr.outputs[0]
        def misch(fac,farbe):
            nonlocal aus_f
            x=N('ShaderNodeMix',data_type='RGBA'); K(fac,x.inputs[0]); K(aus_f,x.inputs[6]); x.inputs[7].default_value=farbe; aus_f=x.outputs[2]
        if SCHNEE: # Schnee liegt, wo es flach ist, mit weichen Rändern
            s=N('ShaderNodeSeparateXYZ'); K(g.outputs['Normal'],s.inputs[0]); t2=N('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=.15; t2.inputs['Detail'].default_value=.6; K(g.outputs['Position'],t2.inputs['Vector']); a=N('ShaderNodeMath',operation='MULTIPLY_ADD'); a.inputs[1].default_value=.26; K(t2.outputs[0],a.inputs[0]); K(s.outputs[2],a.inputs[2]); r=N('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); r.inputs[1].default_value=1.074; r.inputs[2].default_value=1.086; K(a.outputs[0],r.inputs[0]); misch(r.outputs[0],(.42,.49,.66,1)); r2=N('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); r2.inputs[1].default_value=1.066; r2.inputs[2].default_value=1.105; K(a.outputs[0],r2.inputs[0]); kante=N('ShaderNodeBump'); kante.inputs['Strength'].default_value=.9; kante.inputs['Distance'].default_value=.55; K(r2.outputs[0],kante.inputs['Height'])
        w=N('ShaderNodeVertexColor',layer_name='weg'); misch(w.outputs[0],edel('#8f8a86' if SCHNEE else '#b9a27c')); K(aus_f,b.inputs['Base Color'])
        t=N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.5; t.inputs['Detail'].default_value=3; K(g.outputs['Position'],t.inputs['Vector']); u=N('ShaderNodeBump'); u.inputs['Strength'].default_value=.45; u.inputs['Distance'].default_value=.18; K(t.outputs[0],u.inputs['Height']); SCHNEE and K(kante.outputs[0],u.inputs['Normal']); K(u.outputs[0],b.inputs['Normal'])
        o=obj(me,m); return o
def tanne(s,seed):
    R=random.Random(seed)
    with grp(0,0,0,R.random()*6,s):
        cyl(0,0,0,.16,.8,mat(HD,.85),.13,10); m=mat('#35695a',.85,var=.1)
        for i,(z,r,h) in enumerate(((.55,1.05,1.5),(1.35,.84,1.35),(2.1,.6,1.25))):
            o=cyl(0,0,z,r,h,m,.08,22,.09)
            if SCHNEE: cyl(0,0,z+h*.50,r*.60,h*.54,sm_(),.05,22,.08)
def mauer(L,X0,X1,y,h=.8,seed=1):
    R=random.Random(seed); x0,x1=bei(X0,y),bei(X1,y); n=round((x1-x0)/.8); Q=[]
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n; z=min(L.H(x,y),L.H(x,y-.3))-.2; Q+=[Matrix.Translation((x+(.2 if j%2 else 0),y,z+(j+.5)*.36))@Matrix.Diagonal((.76,.45,.34,1)) for j in range(int(h/.36)+1)]
    viele(Q,mat('#928d86',.9,var=.15),.05)
def hinten(n):
    if SCHNEE: import schnee5; schnee5.an()
    stadt.laterne=lambda *a,**k:None # keine halben Laternen am Planetarium
    pla=lambda s:(lambda:planetarium(0,-3.0*s,s,park=False)); tur=lambda h,r:(lambda:(cyl(0,0,-.6,r+.9,.95,mat('#a59c8a',.9),seg=64,bev=.05),jentower(0,0,h,r)))
    if n is None:
        L=Land([(-95,6),(-62,11),(-41,14),(-24,10.5),(-11,8.5),(2,10.5),(15,9),(30,14),(46,17.5),(62,13),(95,7)],-100,100)
        # Tal: die bekannten Bauten auf festem Boden
        L.bau('planetarium',-5.75,30,10.5,11,pla(.80)); L.bau('turm',5.0,33,7.5,7.5,tur(11.67,1.95)); L.bau('kirche',-15.3,33,16,8,lambda:kirche(0,0,s=.70)); L.bau('tor',16.0,29,6,6,lambda:johannistor(0,0,.70))
        if hasattr(L,'zeile'): # Damenviertel (viertel.py): Häuserzeilen im Tal, am Hang und auf dem Berg
            for a in((-20.9,22,.72,(0,1),.10,3),(20.8,24,.74,(2,3),-.10,5),(10.9,31,.71,(5,3,8),.0,8),
                (-21.2,43,.78,(9,4,5),.10,11),(-9.0,48,.76,(0,8,3),.04,13),(-1.9,47,.74,(4,1),.02,14),(9.4,47,.77,(7,2,1),.03,15),(14.7,45,.77,(8,3),-.05,17),(21.4,44,.78,(6,0,8),-.1,18),
                (-18.4,56,.78,(6,7),.07,24),(-5.0,57,.78,(2,5),.02,25),(12.2,57,.78,(4,0,6),-.03,26),(18.6,55,.78,(5,10),-.06,27),
                (-11.9,65,.80,(1,3,8),.05,21),(14.6,67,.82,(0,5),-.04,22),(20.6,65,.80,(3,1,7),-.06,23)): L.zeile(*a)
        else:
            # Reihe im Tal
            for a in((-20.9,21,.72,4.2,4.2,2.6,0,0,.10,3,True),(20.8,23,.74,4.4,4.4,2.6,3,0,-.10,5),(9.2,30,.72,4.2,4.4,2.6,1,0,.08,8,True),(12.2,31,.70,3.8,5.2,2.5,4,2,-.05,9)): L.haus(*a)
            # am Hang
            for a in((-20.9,43,.78,4.2,4.0,2.6,3,1,.10,11),(-8.6,49,.76,4.2,3.9,2.6,1,0,-.05,13,True),(-4.0,46,.74,3.9,4.0,2.5,5,2,.04,14),(8.4,46,.78,4.2,4.0,2.6,3,2,.05,15),(11.9,49,.78,4.0,4.2,2.6,0,0,-.05,16,True),(15.0,46,.78,4.1,4.0,2.6,4,1,-.06,17),(20.9,44,.78,4.2,4.1,2.6,1,2,-.1,18)): L.haus(*a)
            # oben auf dem Berg
            for a in((-11.6,64,.80,4.2,3.8,2.6,1,0,.05,21),(13.6,66,.82,4.2,3.8,2.6,3,0,-.04,22),(21.0,64,.80,4,4.0,2.6,0,2,-.06,23)): L.haus(*a)
        L.weg([(-3.6,16),(-5.6,20),(-5.75,24)],1.0); L.weg([(3.4,14),(4.6,20),(5.0,27)],.95); L.weg([(-22,16),(-19.8,20),(-17.6,27)],.95)
        L.baeume(-8.4,-3.2,15,27,7,31,(.6,.85)); L.baeume(3.0,7.4,15,29,6,32,(.55,.8)); L.baeume(-23.5,-13.5,15,38,13,33,(.6,.95)); L.baeume(15.0,23.5,15,38,13,34,(.6,.95)); L.steht+=[(bei(-15.9,y),y,4.0) for y in range(50,80,4)]; L.baeume(-23,23,38,72,58,35,(.7,1.15),.4); L.baeume(-31,-23.6,16,72,20,41,(.65,1.05),.4); L.baeume(23.6,31,16,72,20,42,(.65,1.05),.4)
        mauer(L,-8.6,-7.3,24,.8,2); mauer(L,6.3,7.4,24,.8,3)
    else:
        pr=([(-60,6),(-30,11),(-12,12.5),(2,9),(16,10.5),(34,13),(60,6)],[(-60,6),(-32,10),(-12,11),(4,9.5),(18,13),(34,12),(60,6)],[(-60,6),(-32,12),(-12,14),(4,10.5),(18,13.5),(34,12),(60,6)])[n]; L=Land(pr,-60,60)
        if n==0:
            L.bau('planetarium',3.0,31,8.5,9,pla(.60)); 
            for a in((-4.6,24,.62,4,4.4,2.5,0,0,.08,3,True),(-2.2,46,.74,4,4.0,2.6,1,2,.04,12),(-4.5,49,.72,4,4.0,2.6,3,0,.06,13),(1.2,51,.70,4,3.8,2.5,5,2,-.04,14)): L.haus(*a)
            L.weg([(4.9,14),(4.2,20),(3.0,25)],.9); L.baeume(-5.6,5.5,15,36,9,31,(.5,.75)); L.baeume(-5.8,5.8,40,72,16,36,(.6,1.0),.4)
        if n==1:
            L.bau('turm',3.72,33,6,6,tur(11.67,1.62))
            for a in((-4.25,30,.62,4,4.4,2.5,0,0,.08,3,True),(-3.9,46,.74,4,4.0,2.6,3,2,.06,12)): L.haus(*a)
            L.weg([(3.4,14),(4.2,20),(3.72,27)],.9); L.baeume(-5.6,5.5,15,36,8,32,(.5,.75)); L.baeume(-5.8,5.8,40,72,16,37,(.6,1.0),.4)
        if n==2:
            L.bau('kirche',-3.9,34,13,7,lambda:kirche(0,0,s=.52))
            for a in((3.9,33,.66,4,4.4,2.5,1,0,-.05,3,True),(.6,34,.64,4,4.4,2.5,0,2,.05,4),(-1.4,48,.74,4,4.0,2.6,3,0,.04,12),(1.9,50,.74,4,4.0,2.6,4,2,-.04,14),(4.6,48,.72,4,4.0,2.6,0,1,-.06,15)): L.haus(*a)
            L.baeume(-5.7,5.7,15,38,10,33,(.5,.8)); L.steht+=[(bei(-4.4,y),y,3.4) for y in range(44,80,4)]; L.baeume(-5.8,5.8,40,74,16,38,(.6,1.0),.4)
    L.boden()
def leute(i,ox,oy,passant,frager):
    if i==0:
        def b():
            g=ST['p2']
            if g: x,y,rot,d,v,ko=g; geh(x,y,0,rot,d,v,1.24,kopf=ko,**GASSI); hx,hy,hr=ST.get('hund',(1.0,-.3,.45)); hund(x+hx,y+hy,0,hr,s=1.3,gang=(d/.75)%1 if v>.05 else None,wedel=math.sin(d*7+ST.get('w',0)),sitz=v<=.05,kopf=ST.get('hkopf',(0,0,0)))
            g=ST['p1']
            if g: x,y,z,rot,d,v,ko=g; geh(x,y,z,rot,d,v,1.14,kopf=ko,**GAST)
        with teil(0): lib.beweg(b)
        ST['p2']=RUHE['p2']=(passant[0],passant[1],.25,0,0,(-.55,.08,0))
    if i==1:
        x,y=frager
        def b():
            figur(x,y,0,-.62+.0*ST['nick'],pose='tipp',s=1.2,kopf=(-.12,.30-.42*ST['nick'],0),**FRAGT)
            with grp(x,y,0,-.62,1.2): box(0,-.47,1.0,.15,.05,.26,mat(N1,.3),.02,rx=-.5); box(0,-.44,1.03,.11,.03,.2,mat('#cfe0ff',.4,1.4),.01,rx=-.5)
            dx,dz,dr,gr=ST['frage']
            if gr>.03:
                with grp(x+.05+dx,y-.05+ST.get('fy',0),3.35+dz,0,gr) as g: g.rotation_euler=(0,dr,0); g.scale=(gr*ST.get('qx',1),gr,gr*ST.get('qz',1)); blaseR('?',.95)
        with teil(1): lib.beweg(b)
BL={}
def blaseR(art,s): # Sprechblasen einmal formen, dann nur noch versetzen
    if art not in BL:
        alt=lib.P,lib.COL; lib.P=None; koll('vorrat'); a=set(D.objects); blase(0,0,0,1,'#ffe2b4' if art=='?' else '#f2c063',art,-1 if art=='?' else 1); BL[art]=[o for o in D.objects if o not in a and o.type!='EMPTY']; bpy.context.scene.collection.children.unlink(D.collections['vorrat']); lib.P,lib.COL=alt
    with grp(0,0,0,0,s):
        for o in BL[art]: c=o.copy(); lib.COL.objects.link(c); c.parent=lib.P
def nacht():
    sonne((.95,0,.75),1.7,'#a9c0ff',.05); sonne((.8,0,-.6),.4,'#c3bfd6',.6); licht(-14,-40,30,6500,'#9fb2e6',typ='AREA',size=46,rot=(.93,0,-.28)); LICHT.pop()
    return ('#4a5f9a',.5)
# Figur mit Händen hinterm Kopf: zurückgelehnt
_figur=lib.figur
def figur(*a,**k):
    po=k.get('pose') or(a[8] if len(a)>8 else None)
    if po!='kopf': return _figur(*a,**k)
    a=list(a); 
    if len(a)>8: a[8]='sitz'
    else: k['pose']='sitz'
    x,y,z,rot=a[:4]; sc=a[9] if len(a)>9 else k.get('s',1); a[:4]=[0,0,0,0]; alt=lib.arm
    if len(a)>9: a[9]=1
    else: k['s']=1
    with grp(x,y,z,rot,sc) as g:
        with grp(0,0,.35) as l:
            l.rotation_euler=(-.26,0,0)
            with grp(0,0,-.35):
                n=[0]
                def arm2(p,r,m,hand=None):
                    if hand: s=1 if p[0][0]>0 else -1; Z=p[0][2]; alt([p[0],(s*.5,.02,Z+.2),(s*.24,.16,Z+.36)],r,m,hand)
                    else: alt(p,r,m,hand)
                lib.arm=arm2; _figur(*a,**k); lib.arm=alt
def lehn(x,y,z,rot,u,t,**k):
    "Sitzende Figur: u=0 tippt gebeugt, u=1 lehnt zurück, Hände hinterm Kopf. Die Hände wandern außen um den Kopf herum."
    s=k.pop('s',1); alt=lib.arm; bz=lambda a,c,b,u:tuple(a[i]*(1-u)**2+2*c[i]*u*(1-u)+b[i]*u*u for i in range(3))
    def arm2(p,r,m,hand=None):
        if not hand: return alt(p,r,m,hand)
        q_=1 if p[0][0]>0 else -1; Z=p[0][2]; w=max(0,min(1,u)); ti=.035*max(0,math.sin(t*2*pi+(1.6 if q_>0 else 0)))*(1-w)
        alt([p[0],bz((q_*.29,-.12,Z-.24),(q_*.52,-.22,Z-.02),(q_*.5,.02,Z+.2),w),bz((q_*.15,-.43,Z-.25+ti),(q_*.72,-.42,Z+.16),(q_*.24,.16,Z+.36),w)],r,m,hand)
    with grp(x,y,z,rot,s):
        with grp(0,0,.35) as l:
            l.rotation_euler=(.13*(1-u)-.26*u,0,0)
            with grp(0,0,-.35): lib.arm=arm2; _figur(0,0,0,0,pose='sitz',kopf=(.0,.34*(1-u)+.02*u,0),**k); lib.arm=alt
if __name__=="__main__":
    lib.koll('t'); os.makedirs('out/ts',exist_ok=True)
    if q[0]=='a':
        w=abend(2.6,15000,.95); entwurfA(); [licht(k,-14,8,700,'#ffcf9a',r=3) for k in(-11,0,11)]; lib.LICHT[-3:]=[]; tonhaut(1.)
        D_=46; Z=8.2; v=-3.7; unten=-1.15; W_=3003; mx=0; B,HH=33.0,11.5
        if len(q)>1: # einzelnes Straßenstück
            n=int(q[1])-1; mx=(n-1)*SB; B,HH=11.2,(9.6,11.5,9.6)[n]; W_=1200
            bpy.context.view_layer.update()
            for o in lib.COL.objects:
                if o.type in('MESH','CURVE','FONT'):
                    X=sum((o.matrix_world@Vector(c)).x for c in o.bound_box)/8
                    if abs(X-mx)>SB/2: o.visible_camera=False
        kamera((0,-D_,Z),(0,0,Z),36*(D_+v)/B,(mx/B,(unten+HH/2-Z)/B)); einst(int(W_*f),int(W_*f*HH/B),S,True,w,.5); render(f'out/ts/{q}.png')
    if q[0] in 'ch': exec(open('ts_lauf.py').read())
