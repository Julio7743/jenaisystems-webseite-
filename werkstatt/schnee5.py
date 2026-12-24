"Schnee als eigene Körper: dicke Hauben auf Dächern, Kuppel, Turm, Kaminen, Laternen. Innenräume, Schild und Menschen bleiben frei. Wird von runde5.py benutzt."
import sys,math,random
import lib
from lib import *
MAT={}
def sm_(): 
    if 'c' not in MAT:
        m=D.materials.new('schnee_c'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.93,.95,.99,1); b.inputs['Roughness'].default_value=.75
        n=m.node_tree; t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=2.6; t.inputs['Detail'].default_value=3; k=n.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=.28; k.inputs['Distance'].default_value=.12; n.links.new(t.outputs[0],k.inputs['Height']); n.links.new(k.outputs[0],b.inputs['Normal']); MAT['c']=m
    return MAT['c']
def welle(u,rnd,a=1): # weiche, unregelmäßige Unterkante
    return a*(.5+.5*math.sin(u*2.3+rnd*1.7))*.55+a*(.5+.5*math.sin(u*5.1+rnd*.6))*.45
def dachhaube(x,y,z,w,d,h,ue=.22,rnd=1):
    a=math.atan2(h,w/2); t=min(.42,.16+.026*w); n=26; o=[];u=[]; L=math.hypot(w/2,h)+ue
    for s in(-1,1):
        P=[]
        for i in range(n+1):
            q=i/n*L; X=w/2+ue*math.cos(a)-q*math.cos(a); Z=z-ue*math.sin(a)+q*math.sin(a)+.05
            r=min(1,q/(t*1.1)); dick=t*math.sqrt(max(0,1-(1-r)**2))*(.9+.16*math.sin(q*2.1+rnd+s)); tief=.03+welle(q+s*3,rnd,t*.62)*(0 if i==0 else 1)
            P.append(((x+s*(X+dick*math.sin(a)),Z+dick*math.cos(a)),(x+s*(X-tief*math.sin(a)),Z-tief*math.cos(a))))
        o.append([p[0] for p in P]); u.append([p[1] for p in P])
    kr=z+h+.12+t/math.cos(a)*.86 # First gerundet
    li=[p for p in o[0] if p[0]<x-t*.5]; re=[p for p in o[1] if p[0]>x+t*.5]
    ul=[p for p in u[0] if p[0]<x-.03]; ur=[p for p in u[1] if p[0]>x+.03]
    pts=li+[(x,kr)]+re[::-1]+ur+[(x,z+h-.05-t*.35)]+ul[::-1]
    y0=y-d/2-ue-.09; return poly(pts,y0,d+2*ue+.12,sm_(),min(.09,t*.3))
def klumpen(x,y,z,rx,ry,rz): return ball(x,y,z,1,sm_(),(rx,ry,rz),28)
def kuppelhaube(x,y,z,r,sq,tmax=.98,dick=.17,rnd=2,loch=.0):
    v=[];f=[];N=96;M=22
    for j in range(M+1):
        for i in range(N):
            ph_=i*2*pi/N; g=tmax+.10*math.sin(ph_*5+rnd)+.075*math.sin(ph_*11+rnd*2.1)+.04*math.sin(ph_*17); u=j/M; th=loch+(g-loch)*u; rr=r+dick*math.sqrt(max(0,1-max(0,(u-.86)/.14)**2))
            v.append((rr*math.sin(th)*math.cos(ph_),rr*math.sin(th)*math.sin(ph_),sq*rr*math.cos(th)))
    for j in range(M):
        for i in range(N): f.append((j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N))
    me=D.meshes.new('haube'); me.from_pydata(v,[],f); me.update(); [setattr(p,'use_smooth',True) for p in me.polygons]; return obj(me,sm_(),loc=(x,y,z))
def wrap(name,nach):
    for m in list(sys.modules.values()):
        g=getattr(m,'__dict__',None)
        if g is None or name not in g or not callable(g[name]) or getattr(g[name],'_s',0): continue
        def bau(alt):
            def neu(*a,**k): r=alt(*a,**k); nach(*a,**k); return r
            neu._s=1; return neu
        if g.get('__file__','').endswith(('stadt.py','szene.py','lib.py','runde5.py')) or m.__name__=='__main__': g[name]=bau(g[name])
def an():
    wrap('ziegel',lambda x,y,z,w,d,h,m,ue=.22,rnd=1:dachhaube(x,y,z,w,d,h,ue,rnd+w))
    wrap('schornstein',lambda x,y,z,h=1:(box(x,y,z+h+.08,.6,.6,.2,sm_(),.09)))
    wrap('laterne',lambda x,y,z=0,e=70,s=1,tag=False:klumpen(x,y,z+LAT*s,.27*s,.27*s,.13*s))
    def kup(x,y,s=1,rnd=3,park=True):
        with grp(x,y,0,0,s):
            Z=.5; kuppelhaube(0,4.6,Z+3.1,4.97,.86,.93,loch=.19); klumpen(0,4.6,Z+8.03,1.1,1.1,.27); box(0,-.65,Z+3.36,9.8,3.9,.24,sm_(),.11)
            tube([(5.3*math.cos(i*pi/32),4.6+5.3*math.sin(i*pi/32),Z+3.16) for i in range(64)],.13,sm_(),True)
    wrap('planetarium',kup)
    def tur(x,y,h=26,r=2.9,**k):
        with grp(x,y):
            tube([((r-.1)*math.cos(i*pi/32),(r-.1)*math.sin(i*pi/32),h+.27) for i in range(64)],.17,sm_(),True); cyl(0,.1,h+2.2,r*.72+.08,.3,sm_(),seg=72,bev=.13)
            for i in range(3,int((h-1.2)/k.get('e',.86)),4): pass
    wrap('jentower',tur)
    def bet(x,y,s=1,br='',bild=''):
        with grp(x,y,0,0,s): # Markise: nur der obere Rand; Fensterbank, Gesims
            S=22
            for i in range(S): X=-2.95+(i+.5)*5.9/S; l=.34+.16*math.sin(i*.9)+.08*math.sin(i*2.3); klumpen(X,-.12-l*.42,3.13-l*.17,.21,l*.62,.075).rotation_euler=(.36,0,0)
            for i in range(14): klumpen(-2.5+i*.23,-.2,.92,.17,.15,.05+.015*math.sin(i*2))
    wrap('betrieb',bet)
LAT=3.5
def frei(boxen):
    "alles außer den Hauben: Lochmaske; Bäume, Berge, Häuser bekommen Schnee nach der Neigung"
    bpy.context.view_layer.update(); c=sm_(); h=D.materials.new('loch'); h.use_nodes=True; n=h.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(n.nodes.new('ShaderNodeHoldout').outputs[0],o.inputs[0])
    m=D.materials.new('misch'); m.use_nodes=True; n=m.node_tree; L=n.links.new; b=n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.93,.95,.99,1); b.inputs['Roughness'].default_value=.75; out=n.nodes['Material Output']
    g=n.nodes.new('ShaderNodeNewGeometry'); sn=n.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['True Normal'],sn.inputs[0]); sp=n.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],sp.inputs[0])
    t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.1; t.inputs['Detail'].default_value=4; L(g.outputs['Position'],t.inputs['Vector'])
    def ma(op,a,b_):
        x=n.nodes.new('ShaderNodeMath'); x.operation=op
        for i,v in enumerate((a,b_)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: L(v,x.inputs[i])
        return x.outputs[0]
    def sm(v,a,e): x=n.nodes.new('ShaderNodeMapRange'); x.interpolation_type='SMOOTHSTEP'; x.inputs[1].default_value=a; x.inputs[2].default_value=e; L(v,x.inputs[0]); return x.outputs[0]
    k=ma('MULTIPLY',sm(ma('ADD',sn.outputs[2],ma('MULTIPLY',ma('SUBTRACT',t.outputs[0],.5),.5)),.3,.5),sm(sp.outputs[2],1.6,2.2))
    ho=n.nodes.new('ShaderNodeHoldout'); mi=n.nodes.new('ShaderNodeMixShader'); L(k,mi.inputs[0]); L(ho.outputs[0],mi.inputs[1]); L(b.outputs[0],mi.inputs[2]); L(mi.outputs[0],out.inputs[0])
    hg=m.copy() # Handy-Hügel: Schnee nur auf der Kuppe und mit klarer Kante, nicht als Schleier auf dem steilen Hang
    for x in hg.node_tree.nodes:
        if x.type=='MAP_RANGE' and abs(x.inputs[1].default_value-.3)<1e-4: x.inputs[1].default_value=.80; x.inputs[2].default_value=.86
        if x.type=='TEX_NOISE': x.inputs['Scale'].default_value=.5; x.inputs['Detail'].default_value=1
    z=[0,0,0]
    for o in D.objects:
        if o.type not in('MESH','CURVE'): continue
        if any(s.material==c for s in o.material_slots): z[0]+=1; continue
        k_=[o.matrix_world@Vector(q) for q in o.bound_box]; mx=sum((q.x for q in k_))/8; my=sum((q.y for q in k_))/8
        weg=my<-1.5 and max(q.x for q in k_)-min(q.x for q in k_)<4 or any(x0<mx<x1 and y0<my<y1 for x0,x1,y0,y1 in boxen); z[1 if weg else 2]+=1; q=h if weg else hg if o.data.name.startswith('hugel') else m
        if not o.data.materials: o.data.materials.append(q)
        for i in range(len(o.data.materials)): o.data.materials[i]=q
    print('SCHNEE hauben/frei/neigung',z)
