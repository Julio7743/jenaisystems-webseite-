import bpy, bmesh, math, random
from mathutils import Vector, Matrix
D=bpy.data; pi=math.pi
def hexc(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in v)+(1,)
for b in list(D.objects): D.objects.remove(b)
COL=None
def koll(n):
    global COL
    COL=D.collections.get(n) or D.collections.new(n)
    if n not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(COL)
    return COL
M={}; EMIT=[]; LICHT=[]
# Eine Palette für alle Bilder: Terrakotta, Salbei, Honig, Nachtblau. Laute Farben werden hier beruhigt, nicht in den Szenen.
def edel(c,emit=0):
    r,g,b,_=hexc(c); l=(.4122214708*r+.5363325363*g+.0514459929*b)**(1/3); m=(.2119034982*r+.6806995451*g+.1073969566*b)**(1/3); s=(.0883024619*r+.2817188376*g+.6299787005*b)**(1/3)
    L=.2104542553*l+.793617785*m-.0040720468*s; A=1.9779984951*l-2.428592205*m+.4505937099*s; B=.0259040371*l+.7827717662*m-.808675766*s
    C=math.hypot(A,B); h=math.degrees(math.atan2(B,A))%360
    def um(z,w): return math.exp(-((h-z)/w)**2)
    k=.95-.20*um(68,26)-.30*um(38,20)-.40*um(140,34)-.22*um(190,24)-.34*um(250,42); C*=k*(.80 if emit else 1); C=C if C<.10 else .10+(C-.10)*.5
    h+=-14*um(142,26)-3*um(75,18); L=L+(1-L)*.10*um(68,26) if emit else L*(1-.03*um(68,26)-.05*um(140,34))
    A,B=C*math.cos(math.radians(h)),C*math.sin(math.radians(h)); l=(L+.3963377774*A+.2158037573*B)**3; m=(L-.1055613458*A-.0638541728*B)**3; s=(L-.0894841775*A-1.291485548*B)**3
    return tuple(max(0,min(1,x)) for x in(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s))+(1,)
HOLZ=('#b9793f','#7a4a26','#8a5a30','#c48a4a','#8a6238','#c98f55','#a86b38','#d9a565','#6f4a2a')
def mat(c,rough=.6,emit=0,bump=0,metal=0,var=0,coat=0,trans=0,scale=8):
    k=(c,rough,emit,bump,metal,var,coat,trans,scale)
    if k in M: return M[k]
    if c=='#f0982a' and not emit and(metal or coat>=.5): c='#c79a52'; metal,rough,coat=1,.3,0 # Messing
    m=D.materials.new(str(len(M))); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; f=edel(c,emit)
    b.inputs['Base Color'].default_value=f; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15
    if trans: b.inputs['Transmission Weight'].default_value=trans
    if emit: b.inputs['Base Color'].default_value=tuple(q*(.22 if emit<3 else .6) for q in f[:3])+(1,); b.inputs['Emission Color'].default_value=f; b.inputs['Emission Strength'].default_value=emit; EMIT.append((b,emit))
    if var:
        g=n.nodes.new('ShaderNodeNewGeometry'); h=n.nodes.new('ShaderNodeHueSaturation'); mr=n.nodes.new('ShaderNodeMapRange')
        mr.inputs[3].default_value=1-var; mr.inputs[4].default_value=1+var; n.links.new(g.outputs['Random Per Island'],mr.inputs[0]); n.links.new(mr.outputs[0],h.inputs['Value']); h.inputs['Color'].default_value=f; n.links.new(h.outputs[0],b.inputs['Base Color'])
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6; tc=n.nodes.new('ShaderNodeTexCoord'); n.links.new(tc.outputs['Object'],t.inputs['Vector'])
        u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.04; n.links.new(t.outputs[0],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal'])
        if not var:
            h=n.nodes.new('ShaderNodeHueSaturation'); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=.86; mr.inputs[4].default_value=1.08
            t2=n.nodes.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=.9; n.links.new(tc.outputs['Object'],t2.inputs['Vector']); n.links.new(t2.outputs[0],mr.inputs[0]); n.links.new(mr.outputs[0],h.inputs['Value']); h.inputs['Color'].default_value=f; n.links.new(h.outputs[0],b.inputs['Base Color'])
    if c in HOLZ and not(emit or metal or var or bump): # Maserung, längs gestreckt
        tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,14,14); t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=2.2; t.inputs['Detail'].default_value=5; t.inputs['Distortion'].default_value=.5
        n.links.new(tc.outputs['Object'],mp.inputs[0]); n.links.new(mp.outputs[0],t.inputs['Vector']); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.32; mr.inputs[2].default_value=.68; mr.inputs[3].default_value=.72; mr.inputs[4].default_value=1.14
        h=n.nodes.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value=f; n.links.new(t.outputs[0],mr.inputs[0]); n.links.new(mr.outputs[0],h.inputs['Value']); n.links.new(h.outputs[0],b.inputs['Base Color']); u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.12; u.inputs['Distance'].default_value=.02; n.links.new(t.outputs[0],u.inputs['Height']); n.links.new(u.outputs[0],b.inputs['Normal'])
    M[k]=m; return m
P=None # Elternobjekt
FEST=False # Gehen ohne Rutschen: Der Standfuß wandert genau so schnell nach hinten, wie die Figur vorankommt
# Bewegung: Teile, die sich im Film ändern, werden je Bild neu gebaut. T_ läuft von 0 (Anfang) bis 1 (Standbild).
T_=1.; RAUM=None; ZIEL=None; BEW=[]
def ph(a,b,t=None):
    u=max(0,min(1,((T_ if t is None else t)-a)/(b-a))); return u*u*(3-2*u)
def beweg(fn):
    global COL
    if ZIEL is None or RAUM!=ZIEL: return fn()
    BEW.append((fn,P)); alt=COL; COL=D.collections.get('bew') or koll('bew'); fn(); COL=alt
def stelle(t):
    global T_,COL,P
    T_=t; alt=COL; COL=D.collections['bew']
    for o in list(COL.objects): D.objects.remove(o)
    LICHT[:]=[x for x in LICHT if x[0].users]
    for fn,p in BEW: P=p; fn()
    P=None; COL=alt
def obj(me,m,bev=0,seg=2,smooth=False,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1)):
    o=D.objects.new('o',me); COL.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=sc
    if m: me.materials.append(m)
    if P: o.parent=P
    if smooth:
        for p in me.polygons: p.use_smooth=True
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
        for p in me.polygons: p.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=False
    return o
def meshf(fn):
    bm=bmesh.new(); fn(bm); me=D.meshes.new('m'); bm.to_mesh(me); bm.free(); return me
def box(x,y,z,w,d,h,m,bev=.02,rot=0,rx=0,ry=0):
    "x,y Mitte, z Unterkante"
    me=meshf(lambda b: bmesh.ops.create_cube(b,size=1,matrix=Matrix.Diagonal((w,d,h,1))))
    return obj(me,m,min(bev,min(w,d,h)*.45),2,loc=(x,y,z+h/2),rot=(rx,ry,rot))
def cyl(x,y,z,r,h,m,r2=None,seg=32,bev=0,rx=0,ry=0,rz=0):
    me=meshf(lambda b: bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h))
    o=obj(me,m,bev,loc=(x,y,z+h/2),rot=(rx,ry,rz))
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ball(x,y,z,r,m,sc=(1,1,1),seg=24,rot=(0,0,0)):
    me=meshf(lambda b: bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg//2,radius=r)); return obj(me,m,smooth=True,loc=(x,y,z),sc=sc,rot=rot)
def kappe(x,y,z,r,m,cut=0.,sc=(1,1,1),rot=(0,0,0),dick=.0):
    def f(b):
        bmesh.ops.create_uvsphere(b,u_segments=32,v_segments=24,radius=r); bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z<cut*r-1e-4],context='VERTS')
    return obj(meshf(f),m,smooth=True,loc=(x,y,z),sc=sc,rot=rot)
def tube(pts,r,m,cyc=False,res=6):
    c=D.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; c.use_fill_caps=True; c.resolution_u=res
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    s.use_cyclic_u=cyc; o=D.objects.new('t',c); COL.objects.link(o); c.materials.append(m)
    if P: o.parent=P
    return o
def arm(pts,r,m,hand=None):
    tube(pts,r,m); ball(*pts[0],r,m,seg=12); ball(*pts[-1],r*(1.0 if not hand else 1.12),hand or m,seg=14)
def prism(x,y,z,w,d,h,m,bev=.02):
    "Giebel: Grundfläche w x d, First entlang y"
    def f(b):
        v=[b.verts.new(p) for p in((-w/2,-d/2,0),(w/2,-d/2,0),(0,-d/2,h),(-w/2,d/2,0),(w/2,d/2,0),(0,d/2,h))]
        for q in((0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)): b.faces.new([v[i] for i in q])
    return obj(meshf(f),m,bev,loc=(x,y,z))
def poly(pts,y,d,m,bev=0,loc=(0,0,0),rot=(0,0,0)):
    "Fläche in x/z, extrudiert um d nach hinten"
    def f(b):
        a=[b.verts.new((p[0],y,p[1])) for p in pts]; fa=b.faces.new(a); r=bmesh.ops.extrude_face_region(b,geom=[fa]); bmesh.ops.translate(b,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,d,0)); bmesh.ops.recalc_face_normals(b,faces=b.faces)
    return obj(meshf(f),m,bev,loc=loc,rot=rot)
ECK=[Vector(p) for p in((-.5,-.5,-.5),(.5,-.5,-.5),(.5,.5,-.5),(-.5,.5,-.5),(-.5,-.5,.5),(.5,-.5,.5),(.5,.5,.5),(-.5,.5,.5))]
FL=((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))
def viele(quader,m,bev=.012):
    "viele Quader (Matrix) als ein Netz"
    v=[];f=[]
    for i,mx in enumerate(quader): v+=[mx@e for e in ECK]; f+=[tuple(8*i+j for j in q) for q in FL]
    me=D.meshes.new('m'); me.from_pydata(v,[],f); me.update()
    return obj(me,m,bev,1)
def ziegel(x,y,z,w,d,h,m,ue=.22,rnd=1):
    "Satteldach mit Ziegeln; First entlang y, Höhe h, Breite w"
    R=random.Random(rnd); q=[]; L=math.hypot(w/2,h); a=math.atan2(h,w/2); n=max(4,int(L/.26)); k=max(4,int((d+2*ue)/.24))
    for s in(-1,1):
        for i in range(n+1):
            t=(i+.3)/(n)*(L+ue)-ue
            for j in range(k):
                yy=y-d/2-ue+(j+.5+(.5 if i%2 else 0)*.0)*(d+2*ue)/k
                X=s*(w/2-t*math.cos(a)); Z=t*math.sin(a)+.05
                q.append(Matrix.Translation((x+X,yy,z+Z))@Matrix.Rotation(s*(a-.09),4,'Y')@Matrix.Diagonal((.32,.225,.05+R.random()*.015,1)))
    viele(q,m); box(x,y,z+h+.02,.2,d+2*ue,.12,m,.05)
def licht(x,y,z,e,c='#ffc873',r=.15,typ='POINT',size=None,rot=(0,0,0),sy=None):
    l=D.lights.new('l',typ); l.energy=e; l.color=hexc(c)[:3]
    if typ=='AREA': l.shape='RECTANGLE'; l.size=size or 1; l.size_y=sy or size or 1
    elif typ=='SPOT': l.spot_size=size or 1.2; l.spot_blend=.8; l.shadow_soft_size=r
    else: l.shadow_soft_size=r
    o=D.objects.new('l',l); COL.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot
    if P: o.parent=P
    if typ!='SUN': LICHT.append((l,e))
    return o
class grp:
    "Gruppe mit eigener Lage"
    def __init__(s,x=0,y=0,z=0,rot=0,sc=1): s.a=(x,y,z,rot,sc)
    def __enter__(s):
        global P; s.alt=P; e=D.objects.new('g',None); COL.objects.link(e); e.location=s.a[:3]; e.rotation_euler=(0,0,s.a[3]); e.scale=(s.a[4],)*3; e.parent=s.alt; P=e; return e
    def __exit__(s,*a):
        global P; P=s.alt
# Farben
CR,WH,MI='#efe4cc','#fbf6ea','#d8c9ab'; AM,AL,AD='#f0982a','#ffd27a','#c9730f'; TE,TD,TL='#2a7a74','#17524f','#86bdb3'; BR,BD='#c4552f','#8f3a1f'; N1,N2,N3='#141c28','#22324a','#34496a'; HO,HD='#b9793f','#7a4a26'
SK=['#f2c3a0','#c98a5c','#80502f','#e9b58d']
def figur(x,y,z=0,rot=0,hemd=TE,hose=N2,haar='#3a2519',haut=0,pose='steh',s=1,frisur='kurz',muetze=None,bart=False,schuerze=None,th=.125,hand=(0,0),meld=0,kopf=(0,0,0),gang=None,gw=.24,zug=None):
    sk=mat(SK[haut],.55); h=mat(hemd,.8,bump=.15,scale=40); ho=mat(hose,.85); ha=mat(haar,.7,bump=.3,scale=30); sch=mat(N1,.4)
    with grp(x,y,z,rot,s):
        sitz=pose in('sitz','tippsitz'); zb=.0
        if sitz:
            zb=-.32
            for k in(-1,1): arm([(k*.1,0,.52),(k*.11,-.3,.52),(k*.11,-.36,.2),(k*.11,-.36,.06)],.082,ho); ball(k*.11,-.42,.05,.085,sch,(1,1.6,.7))
        else:
            for k in(-1,1):
                f=.14*k if pose=='geh' else 0
                if gang is not None: # Gehen: Phase 0 bis 1, der Fuß steht und wandert nach hinten, dann schwingt er vor
                    p_=(gang+(.5 if k>0 else 0))*2*pi; f=-gw*math.cos(p_); he=max(0,-math.sin(p_))*.12
                    if FEST: u=(p_%(2*pi))/pi; w=u-1; f,he=(-gw+2*gw*u,0) if u<1 else (gw-2*gw*w*w*(3-2*w),math.sin(pi*w)*.5*gw)
                    arm([(k*.1,0,.82),(k*.105,f*.5-.05-he*.5,.46+he*.35),(k*.1,f+he*.25,.08+he)],.085,ho); ball(k*.1,f-.05+he*.2,.05+he,.09,sch,(1,1.6,.7),rot=(he*3.2,0,0)); continue
                arm([(k*.1,0,.82),(k*.11,f*.6-.02,.45),(k*.11,f,.08)],.085,ho); ball(k*.11,f-.05,.05,.09,sch,(1,1.6,.7))
        # Rumpf
        o=cyl(0,0,.72+zb,.235,.62,h,.165,32); ball(0,0,1.34+zb,.165,h,(1.05,1,.6)); ball(0,0,.74+zb,.235,h if not sitz else ho,(1,1,.45))
        if schuerze: poly([(-.17,.55+zb),(.17,.55+zb),(.13,1.18+zb),(-.13,1.18+zb)],-.255,.03,mat(schuerze,.8),.01)
        cyl(0,0,1.36+zb,.06,.12,sk); K=1.6+zb; g1=grp(0,0,K); g1.__enter__().rotation_euler=(kopf[1],kopf[2],kopf[0]); g2=grp(0,0,-K); g2.__enter__(); ball(0,0,K,.202,sk,(1,.97,1.06),32)
        for k in(-1,1):
            ball(k*.074,-.18,K+.022,.026,mat(N1,.15),(.9,.6,1.15),12); ball(k*.074+.009,-.197,K+.034,.008,mat('#ffffff',.2,.6),seg=8)
            ball(k*.198,0,K-.01,.042,sk,(.6,1,1),12); ball(k*.115,-.158,K-.04,.034,mat(('#e58f76','#a85a3a','#5e3420','#dd8068')[haut],.7),(1,.35,.7),12)
            tube([(k*.05,-.196,K+.083),(k*.08,-.19,K+.09),(k*.112,-.174,K+.076)],.0085 if not muetze else .0105,ha)
        ball(0,-.205,K-.02,.032,sk,(1,.9,.85),12)
        if muetze:
            mm=mat(muetze,.95,bump=.5,scale=60); kappe(0,.012,K+.055,.218,mm,.22,(1,1,1.12),(-.2,0,0)); o=cyl(0,.012,K+.062,.222,.075,mm,bev=.025); o.rotation_euler=(-.2,0,0)
        elif frisur=='kurz': kappe(0,.02,K+.02,.215,ha,.05,(1,1,1.02),(-.42,0,0)); [ball(q*.13,-.12+.03*abs(q),K+.145-.02*abs(q-.3),.07,ha,(1.25,.9,.75),14,(0,.25,0)) for q in(-1,-.35,.35,1)]
        elif frisur=='lang': kappe(0,.02,K+.02,.22,ha,.0,(1,1,1.02),(-.5,0,0)); ball(0,.1,K-.13,.2,ha,(1.08,.62,1.25)); [ball(q*.155,-.09-.03*(1-abs(q)),K+.115-.05*abs(q),.075,ha,(1.15,.8,.85),14) for q in(-1,-.45,.3,1)]; [tube([(q*.19,-.05,K+.08),(q*.222,-.03,K-.08),(q*.19,-.03,K-.27)],.045,ha) for q in(-1,1)]
        elif frisur=='dutt': kappe(0,.02,K+.02,.215,ha,.0,(1,1,1.02),(-.5,0,0)); ball(0,.08,K+.26,.095,ha); [ball(q*.15,-.1,K+.12-.04*abs(q),.07,ha,(1.2,.8,.8),14) for q in(-1,-.4,.4,1)]
        elif frisur=='locken':
            R=random.Random(3)
            for i in range(26):
                a=R.random()*2*pi; b=R.random()*1.25; ball(.19*math.sin(b)*math.cos(a),.05+.18*math.sin(b)*math.sin(a),K+.05+.19*math.cos(b),.075,ha,seg=10)
        if bart:
            # kurzer Vollbart: Schale um Kinn und Wangen, Schnurrbart, freundliches Lächeln
            def f(b):
                bmesh.ops.create_uvsphere(b,u_segments=72,v_segments=54,radius=1)
                S=lambda t:(lambda u:u*u*(3-2*u))(max(0,min(1,t)))
                for v in b.verts:
                    w=abs(math.atan2(v.co.x,-v.co.y)); z=v.co.z*.212
                    li=-.066+.03*S((w-.25)/.5)+.12*S((w-1.05)/.45)
                    m=S((li-z)/.03)*S((1.95-w)/.25); mund=S(1-math.hypot(v.co.x*.21/.062,(z+.082)/.026)); m*=1-mund
                    v.co*=.185+.036*m*(1+.25*S((-z-.12)/.06))
            obj(meshf(f),mat(haar,.9,bump=.7,scale=70),smooth=True,loc=(0,0,K),sc=(1,1,1.06))
            for k in(-1,1): tube([(k*.006,-.212,K-.05),(k*.045,-.211,K-.056),(k*.088,-.186,K-.072)],.0135,ha)
            poly([(.05*math.cos(t*pi/8),-.024*math.sin(t*pi/8)) for t in range(9)],0,.02,mat('#fbeee6',.35),.004,loc=(0,-.214,K-.074),rot=(.12,0,0))
        else: tube([(-.052,-.184,K-.074),(0,-.197,K-.1),(.052,-.184,K-.074)],.0095,mat('#8a3b2a',.6))
        g2.__exit__(); g1.__exit__()
        S=1.27+zb; l=lambda k,p:[(k*.19,0,S)]+p; A=lambda p:arm(p,.062,h,sk)
        if pose=='zeig': A(l(1,[(.38,-.08,S+.08),(.56+hand[0],-.12,S+.34+hand[1])])); A(l(-1,[(-.29,-.05,S-.25),(-.24,-.14,S-.46)]))
        elif pose=='zeigl': A(l(-1,[(-.38+hand[0]*.4,-.08,S+.08+hand[1]*.4),(-.56+hand[0],-.12,S+.34+hand[1])])); A(l(1,[(.29,-.05,S-.25),(.24,-.14,S-.46)]))
        elif pose in('tippsitz','tipp'):
            for k in(-1,1): A(l(k,[(k*.27,-.14,S-.24),(k*.14,-.42,S-.27)]))
        elif pose=='halt':
            for k in(-1,1): A(l(k,[(k*.28,-.12,S-.24),(k*.13,-.3,S-.2)]))
            box(0,-.33,S-.3,.34,.03,.26,mat(WH,.6),.01,rx=-.25)
        elif pose=='wink': A(l(1,[(.36,-.03,S+.1),(.36+.322*math.sin(th),-.05,S+.1+.322*math.cos(th))])); A(l(-1,[(-.27,0,S-.26),(-.24,-.06,S-.48)]))
        elif pose=='arbeit': A(l(1,[(.3,-.18,S-.16),(.2,-.5,S-.1)])); A(l(-1,[(-.3,-.18,S-.18),(-.12,-.48,S-.2)]))
        else:
            f=.12 if pose=='geh' else 0
            for k in(-1,1):
                if k>0 and zug: A(l(1,[(.27,-.04,S-.24),(.24,-.2,S-.36)])); continue
                if gang is not None:
                    f=gw*.95*math.cos((gang+(.5 if k>0 else 0))*2*pi); A(l(k,[(k*.27,f*.35+.03,S-.25),(k*.24,-(-f)-.05,S-.47+abs(f)*.12)])); continue
                A(l(k,[(k*.27,k*f*.5,S-.26+(.3*meld if k>0 else 0)),(k*.25,-k*f-.04,S-.5+(1.15*meld if k>0 else 0))]))
def pflanze(x,y,z,s=1,f=TE,topf=BR):
    with grp(x,y,z,0,s):
        cyl(0,0,0,.13,.26,mat(topf,.7,bump=.1),.18,24,.01); R=random.Random(int(x*99+y*7))
        for i in range(11):
            a=i*2.4; n=.35+R.random()*.35; dx,dy=math.cos(a),math.sin(a)
            o=ball(dx*.16*n*2,dy*.16*n*2,.3+n*.62,.13,mat(f,.5,var=.0),(.42,.16,1.9),12,(0,0,0)); o.rotation_euler=(-dy*.6*n*1.6,dx*.6*n*1.6,a)
def _ico(n):
    b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=n,radius=1); v=[x.co.copy() for x in b.verts]; f=[tuple(q.index for q in p.verts) for p in b.faces]; b.free(); return v,f
ICO=_ico(1); ICO2=_ico(2)
def kugeln(l,m):
    v=[];f=[]; I=ICO2 if len(l)<400 else ICO
    for c,r in l: n=len(v); c=Vector(c); v+=[c+e*r for e in I[0]]; f+=[tuple(n+j for j in q) for q in I[1]]
    me=D.meshes.new('m'); me.from_pydata(v,[],f); me.update(); return obj(me,m,smooth=True)
def baum(x,y,z=0,s=1,f='#2f6b52',rnd=1):
    R=random.Random(rnd)
    with grp(x,y,z,R.random()*6,s):
        cyl(0,0,0,.13,1.7,mat(HD,.9,bump=.5),.08,12)
        for i in range(3): a=i*2.1; tube([(0,0,1.1),(.25*math.cos(a),.25*math.sin(a),1.5),(.5*math.cos(a),.5*math.sin(a),2)],.045,mat(HD,.9,bump=.5))
        l=[((0,0,2.35),.82)]
        for i in range(230):
            a=R.random()*2*pi; u=R.random()*2-1; r=(.75+.3*R.random()); q=math.sqrt(1-u*u); l.append(((r*q*math.cos(a)*1.02,r*q*math.sin(a)*1.02,2.35+u*r*1.05),.13+.13*R.random()))
        kugeln(l,mat(f,.85,var=.28))
def laterne(x,y,z=0,e=70,s=1,tag=False):
    e*=1
    with grp(x,y,z,0,s):
        m=mat(N1,.35,metal=.6); cyl(0,0,0,.14,.22,m,.09,16,.01); cyl(0,0,.2,.045,2.7,m,.035,12); cyl(0,0,1.0,.07,.08,m); 
        cyl(0,0,2.88,.12,.06,m,.15,6); cyl(0,0,2.94,.13,.42,mat('#ef9a1e',.3,.55) if tag else mat('#ffc46a',.3,5),.2,6); cyl(0,0,3.36,.26,.2,m,.05,6); ball(0,0,3.6,.05,m)
        if tag: [tube([(.135*math.cos(a),.135*math.sin(a),2.93),(.205*math.cos(a),.205*math.sin(a),3.37)],.018,m) for a in[i*pi/3 for i in range(6)]]
        licht(0,-.05,3.0,e,r=.2)
def rad(x,y,z=0,rot=0,f=BR,s=1):
    with grp(x,y,z,rot,s):
        m=mat(f,.3,coat=1); g=mat(N1,.6); si=mat('#c9ccd0',.25,metal=.9)
        for k in(-.52,.52):
            tube([(k+.33*math.cos(a),0,.35+.33*math.sin(a)) for a in[i*pi/6 for i in range(12)]],.022,g,True)
            for i in range(8): a=i*pi/8; tube([(k-.31*math.cos(a),0,.35-.31*math.sin(a)),(k+.31*math.cos(a),0,.35+.31*math.sin(a))],.004,si)
        for q in([(-.52,0,.35),(-.12,0,.33)],[(-.12,0,.33),(-.24,0,.82)],[(-.12,0,.33),(.36,0,.76)],[(-.22,0,.74),(.36,0,.78)],[(-.52,0,.35),(-.22,0,.74)],[(.52,0,.35),(.34,0,.92)]): tube(q,.024,m)
        box(-.26,0,.84,.24,.12,.05,mat(HD,.6),.02); tube([(.22,-.0,.98),(.34,0,.95),(.4,0,1.0)],.018,g); box(.55,0,.72,.26,.22,.2,mat(HO,.9,bump=.6,scale=30),.02)
def hund(x,y,z=0,rot=0,f='#8a4f26',s=1,gang=None,wedel=0,kopf=(0,0,0),sitz=False,hals=TE):
    "Kleiner Hund, schaut nach -y. gang wie bei figur, wedel -1 bis 1"
    with grp(x,y,z,rot,s):
        m=mat(f,.85,bump=.25,scale=40); d=mat('#4a2a18',.85); w=mat('#f1dcc0',.85); bob=.012*math.sin((gang or 0)*4*pi)
        with grp(0,0,bob) as g:
            if sitz: g.rotation_euler=(-.42,0,0)
            ball(0,.02,.3,.145,m,(.92,1.75,.95)); ball(0,-.17,.33,.13,m,(1,1,1.05)); ball(0,-.2,.27,.1,w,(.8,.75,.9))
            with grp(0,.26,.37) as t: t.rotation_euler=(0,wedel*.75,0); tube([(0,0,0),(0,.07,.1),(0,.09,.24)],.027,m); ball(0,.09,.24,.03,w,seg=10)
        for k in(-1,1):
            for v in(-1,1):
                if sitz and v>0: arm([(k*.09,.18,.16),(k*.12,.08,.07),(k*.12,-.02,.04)],.045,m); continue
                a=0;h=0
                if gang is not None: p_=(gang+(0 if k*v>0 else .5))*2*pi; a=-.11*math.cos(p_); h=max(0,-math.sin(p_))*.06
                arm([(k*.08,v*.17,.26),(k*.085,v*.17+a*.4,.15+h*.5),(k*.085,v*.17+a,.045+h)],.042,m); ball(k*.085,v*.17+a-.015,.035+h,.045,w,(1,1.25,.75),12)
        with grp(0,-.27,.5+bob) as g:
            g.rotation_euler=(kopf[1],kopf[2],kopf[0]); ball(0,0,0,.135,m,(1,1,.95)); ball(0,-.13,-.035,.075,w,(1,1.15,.8)); ball(0,-.215,-.01,.028,mat(N1,.25),seg=10)
            for k in(-1,1): ball(k*.052,-.113,.04,.019,mat(N1,.15),seg=10); ball(k*.058,-.129,.048,.006,mat('#ffffff',.2,.6),seg=6); ball(k*.125,.0,.0,.07,d,(.42,.8,1.35),14,(0,k*-.25,0))
        cyl(0,-.215,.385+bob,.095,.035,mat(hals,.5),rx=.5,bev=.01)
def katze(x,y,z=0,rot=0,f=AM,s=1,sitz=True,kopf=(0,0,0),pfote=0,schw=0,zu=False):
    with grp(x,y,z,rot,s):
        m=mat(f,.85,bump=.2,scale=40)
        if sitz:
            ball(0,.03,.17,.15,m,(.9,1,1.25)); tube([(.08,.14,.05),(.26,.12,.05+.06*schw),(.3+.06*schw,-.05+.1*schw,.06+.26*schw)],.032,m)
            with grp(0,-.04,.42) as g:
                g.rotation_euler=(kopf[1],kopf[2],kopf[0]); ball(0,0,0,.115,m); ball(0,-.115,-.01,.013,mat('#7a3a2a',.4),seg=8)
                for k in(-1,1):
                    cyl(k*.06,0,.07,.045,.1,m,.005,8)
                    if zu: tube([(k*.04-.018,-.105,.02),(k*.04,-.109,.012),(k*.04+.018,-.105,.02)],.005,mat(N1,.3))
                    else: ball(k*.04,-.1,.02,.014,mat(N1,.2),seg=8)
            ball(-.05,-.12,.03,.04,m,(1,1.4,.7),10)
            if pfote: tube([(.07,-.08,.2),(.13,-.17,.2+.12*pfote),(.14,-.2,.22+.26*pfote)],.034,m); ball(.14,-.2,.22+.26*pfote,.042,m,seg=10)
            else: ball(.05,-.12,.03,.04,m,(1,1.4,.7),10)
        else:
            ball(0,0,.13,.24,m,(1.35,.85,.62)); ball(-.27,-.1,.15,.115,m); tube([(.28,.05,.08),(.2+.1*schw,-.2,.06+.05*schw),(-.05+.34*schw,-.24-.04*schw,.06+.2*schw)],.036,m)
            for k in(-1,1): cyl(-.27+k*.06,-.09,.22,.042,.09,m,.005,8)
            for k in(-1,1): tube([(-.27+k*.045-.02,-.212,.155),(-.27+k*.045,-.216,.145),(-.27+k*.045+.02,-.212,.155)],.005,mat(N1,.3))
def fenster(x,y,z,w,h,an=1,rahmen=WH,bank=True,blumen=False,vorhang=True,farbe='#ffbd62',bogen=False):
    "Fenster in Wand mit Außenfläche y (schaut nach -y)"
    f=mat(rahmen,.5); 
    if an:
        R=random.Random(int(x*131+z*57+w*11)); fa=R.choice(['#ff9a34','#ffa544','#ff8e2c','#ffb055']) if farbe=='#ffbd62' else farbe
        box(x,y+.02,z,w,.03,h,mat(fa,.4,.85*an),0); box(x,y+.0,z+h*.55,w*.96,.012,h*.45,mat('#ffc067',.4,1.15*an),0)
        q=R.random(); du=mat('#8a4a1c',.8)
        if q<.35: box(x-w*.2,y-.012,z,w*.28,.01,h*R.uniform(.35,.6),du,0)
        elif q<.6: ball(x+w*.18,y-.01,z+h*.2,w*.16,mat('#4c5a2c',.8),(1,.1,1.3),12); box(x+w*.18,y-.012,z,w*.14,.01,h*.12,du,0)
        elif q<.8: tube([(x-w*.1,y-.01,z+h),(x-w*.1,y-.01,z+h*.8)],.01,du); kappe(x-w*.1,y-.01,z+h*.7,w*.13,mat('#ffd98f',.5,2),0,(1,.15,.9))
    else: box(x,y+.02,z,w,.03,h,mat('#20344e',.06,coat=1),0)
    for k in(-1,1): box(x+k*(w/2+.03),y-.03,z-.04,.08,.12,h+.08,f,.012)
    for zz in(z-.05,z+h-.03): box(x,y-.03,zz,w+.14,.12,.08,f,.012)
    box(x,y-.02,z,.05,.05,h,f,.008); box(x,y-.02,z+h*.62,w,.05,.045,f,.008)
    if vorhang and an:
        for k in(-1,1): box(x+k*(w/2-.1),y-.0,z,.17,.02,h,mat('#f0c98c',.9,.35),.005)
    if bank: box(x,y-.12,z-.12,w+.3,.26,.07,mat(MI,.7),.015)
    if blumen:
        box(x,y-.2,z-.06,w+.1,.2,.17,mat(BR,.7),.02); R=random.Random(int(x*50+z*9))
        q=int(w*11)
        for i in range(q): ball(x-w/2+(i+.5)*w/q,y-.21+R.uniform(-.05,.05),z+.15+R.random()*.08,.065,mat(R.choice([TE,'#3c8a5c',TE]),.7),seg=8)
        for i in range(q//2+2): ball(x-w/2+R.random()*w,y-.27+R.uniform(-.03,.05),z+.18+R.random()*.08,.04,mat(R.choice([AM,'#f6d9d0',BR]),.6),seg=8)
def wand(x0,x1,z0,z1,y,d,loch,m):
    "Wand mit rechteckigen Öffnungen (x,z,w,h)"
    xs=sorted({x0,x1,*[l[0]-l[2]/2 for l in loch],*[l[0]+l[2]/2 for l in loch]}); zs=sorted({z0,z1,*[l[1] for l in loch],*[l[1]+l[3] for l in loch]})
    for a,b in zip(xs,xs[1:]):
        lauf=None
        for c,e in zip(zs,zs[1:]):
            cx,cz=(a+b)/2,(c+e)/2; frei=any(abs(cx-l[0])<l[2]/2 and l[1]<cz<l[1]+l[3] for l in loch)
            if frei:
                if lauf: box((a+b)/2,y+d/2,lauf[0],b-a,d,lauf[1]-lauf[0],m,0); lauf=None
            else: lauf=[lauf[0] if lauf else c,e]
        if lauf: box((a+b)/2,y+d/2,lauf[0],b-a,d,lauf[1]-lauf[0],m,0)
def schornstein(x,y,z,h=1): box(x,y,z,.42,.42,h,mat(BR,.85,bump=.4),.03); box(x,y,z+h,.54,.54,.1,mat(BD,.8),.02); cyl(x,y,z+h+.1,.1,.2,mat(N1,.8))

def schild6(x,y,z,b,h,text='Willkommen',e=1.5):
    "Neutrales Ladenschild: dunkelgrünes Holz, Messingrahmen, warm hinterleuchtete Buchstaben. Kein Name, kein Bezug zu einem Betrieb."
    import os
    box(x,y+.09,z,b,.16,h,mat('#1d3a35',.55,bump=.12,scale=22),.05); me=mat('#d9ab5e',.42,.10,metal=.75); r=h*.04; i=h*.1
    for k in(z+i,z+h-i): box(x,y-.005,k-r/2,b-2*i,.03,r,me,.008)
    for k in(-1,1): box(x+k*(b/2-i),y-.005,z+i,r,.03,h-2*i,me,.008)
    c=D.curves.new('w','FONT'); c.body=text; c.font=D.fonts.load(os.path.abspath('out/schild.ttf')); c.size=h*.56; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.018; c.bevel_depth=.004; c.space_character=1.06
    o=D.objects.new('w',c); COL.objects.link(o); o.location=(x,y-.03,z+h*.5); o.rotation_euler=(pi/2,0,0); c.materials.append(mat('#ffd08a',.4,e)); 
    if P: o.parent=P
    return o
