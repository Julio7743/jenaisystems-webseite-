import sys,os,time; sys.path.insert(0,os.getcwd())
from stadt import *; from rend import *
T0=time.time()
FAR=['#b5563f','#d39a4e','#7f9a8f','#e0cda3','#8797a0','#c47a5f']; DA=['#8a4636','#7a4438','#3c7f78','#8f4f3c']
# Verschiedene Figuren, die zusammen arbeiten. Keine steht für eine echte Person.
PA=dict(hemd=TE,hose=N2,haar='#6b3a1e',haut=3,frisur='lang'); PB=dict(hemd='#d08f34',hose=N1,haar='#2b1d14',haut=0,frisur='kurz'); PC=dict(hemd=BR,hose=N2,haar='#17100c',haut=2,frisur='locken')
PD=dict(hemd='#efe4cc',hose=N2,haar='#b06a2a',haut=0,frisur='dutt'); PE=dict(hemd='#5b7fae',hose=N1,haar='#241711',haut=1,frisur='kurz'); PF=dict(hemd='#3c8a5c',hose=N1,haar='#c98a4a',haut=3,frisur='locken')
def abend(sonn=1.6,feld=9000,w=.62): # kühles Himmelslicht, warmer Rest der Sonne von rechts hinten
    sonne((1.28,0,2.45),sonn*1.6,'#ffa878',.09); sonne((.75,0,-.5),.6,'#c3bfd6',.6); licht(-16,-44,34,feld,'#bdbfdc',typ='AREA',size=46,rot=(.93,0,-.28)); LICHT.pop()
    return ('#7486ae',w)
def morgen():
    sonne((1.0,0,-.75),4.4,'#ffdcae',.03); sonne((.7,0,.9),.7,'#a9cbea',.6); return ('#bcd6ea',.75)
def ueber(kind,near,far,horiz=None):
    m=D.materials.new(kind); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); e=n.nodes.new('ShaderNodeEmission'); n.links.new(e.outputs[0],o.inputs[0]); L=n.links.new
    if kind=='tiefe': # 1/z, linear zwischen nah und fern
        c=n.nodes.new('ShaderNodeCameraData'); d=n.nodes.new('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[0].default_value=1; L(c.outputs['View Z Depth'],d.inputs[1]); r=n.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=1/far; r.inputs[2].default_value=1/near; L(d.outputs[0],r.inputs[0]); L(r.outputs[0],e.inputs[0])
    if kind=='folge': # weiche Einschalt-Reihenfolge von links nach rechts, Türme von unten nach oben
        g=n.nodes.new('ShaderNodeNewGeometry'); s=n.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],s.inputs[0]); r=n.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value,r.inputs[2].default_value=horiz; r.inputs[4].default_value=.55; L(s.outputs[0],r.inputs[0])
        z=n.nodes.new('ShaderNodeMath'); z.operation='MULTIPLY_ADD'; z.inputs[1].default_value=.011; L(s.outputs[2],z.inputs[0]); L(r.outputs[0],z.inputs[2])
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.55; t.inputs['Detail'].default_value=0; L(g.outputs['Position'],t.inputs['Vector']); q=n.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=.75; L(t.outputs[0],q.inputs[0]); L(z.outputs[0],q.inputs[2]); u=n.nodes.new('ShaderNodeMath'); u.operation='SUBTRACT'; u.inputs[1].default_value=.18; u.use_clamp=True; L(q.outputs[0],u.inputs[0]); L(u.outputs[0],e.inputs[0])
    return m
def kleber(kind):
    m=D.materials.new(kind); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; L=n.links.new
    b.inputs['Base Color'].default_value=hexc('#d9d2c4'); b.inputs['Roughness'].default_value=.85; return m
def draht():
    m=D.materials.new('draht'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); e=n.nodes.new('ShaderNodeEmission'); w=n.nodes.new('ShaderNodeWireframe'); w.use_pixel_size=True; w.inputs[0].default_value=.9; x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=hexc('#0f2436'); x.inputs[7].default_value=hexc('#8fd3c6'); n.links.new(w.outputs[0],x.inputs[0]); n.links.new(x.outputs[2],e.inputs[0]); n.links.new(e.outputs[0],o.inputs[0]); return m
def aus(f=0):
    for b,e in EMIT: b.inputs['Emission Strength'].default_value=e*f
    for l,e in LICHT: l.energy=e*f
def paket(name,w,h,s,welt,expo,near=20,far=140,x=(-24,24),was='lit dark tiefe folge'):
    global T0; print('ZEIT bau',name,round(time.time()-T0,1),flush=True)
    sc=bpy.context.scene; vl=bpy.context.view_layer
    for k in was.split():
        t=time.time(); einst(w,h,s,True,welt,expo); vl.material_override=None; aus(1)
        if k=='dark': aus(0)
        if k in('tiefe','folge'):
            vl.material_override=ueber(k,near,far,x); sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.cycles.samples=4; sc.cycles.use_denoising=False
            sc.render.resolution_percentage=50
        else: sc.render.resolution_percentage=100
        if k=='ton': vl.material_override=kleber('ton')
        if k=='draht': vl.material_override=draht(); sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.cycles.samples=24; sc.cycles.use_denoising=False
        render(f'out/{name}_{k}.png'); print('ZEIT',name,k,round(time.time()-t,1),flush=True)
    vl.material_override=None; aus(1)
def berge(far=True):
    huegel(120,[(-90,10),(-60,19),(-46,17),(-30,22),(-16,27),(-4,23.5),(8,19),(20,24),(32,29),(44,27),(62,20),(90,12)],'#547f74',('#e2d3b2',31),34,-110,110,baeume=0)
    huegel(74,[(-80,9),(-52,12),(-34,9),(-16,8),(4,8),(20,11),(40,14),(80,9)],'#2f6158',None,24,-90,90,rnd=4,baeume=1500)
def stadt_hinten():
    for i,(x,y) in enumerate(((-31,15),(-25,17),(-13,16),(-8.5,14),(-4,17),(1,15),(6,17),(11,15),(20.5,13),(26,15),(31,16))): haus(x,y,4.6,5+i%3,3,FAR[i%6],DA[i%4],rnd=20+i)
    for i,(x,y) in enumerate(((-36,28),(-29,27),(-22,29),(-15,27),(-9,29),(-3,27),(4,29),(10,28),(24,27),(30,29),(37,27))): i!=1 and haus(x,y,5,5.6+i%3,3.2,FAR[(i+2)%6],DA[(i+1)%4],rnd=50+i)
def boden(): box(0,60,-.25,260,122,.1,mat('#2c4a40',1),0)
def hero(portrait=False):
    koll('h'); boden(); berge()
    if not portrait:
        stadt_hinten(); strasse(-36,36,-34,0,2.2)
        planetarium(-17.2,2.6,.94); laden(-7.4,0); firmenhaus(5.6,0)
        haus(-2.55,1.0,3.4,4.6,2.4,FAR[0],DA[0],rnd=3,fach=True); haus(13.2,1.0,4.0,4.8,2.7,FAR[1],DA[2],rnd=7); haus(17.6,.8,4.2,5.6,2.6,FAR[4],DA[1],rnd=9); haus(22.2,1.2,4.6,4.8,2.9,FAR[3],DA[0],rnd=12); haus(27,.8,4.6,5.8,2.9,FAR[5],DA[2],rnd=13)
        with grp(16.2,10,0,0,.86): jentower(0,0,19.2,3.0)
        kirche(-3.4,17,s=.62); johannistor(23.2,9,.95)
        for x in(-11.6,-4.0,.0,11.4,19.8): laterne(x,-1.5,e=95)
        baum(-12.2,-.6,s=.95,rnd=2); baum(12.4,-.4,s=1.0,rnd=8); baum(20.4,-.6,s=1.2,rnd=5); baum(-23.6,-.4,s=1.25,rnd=6)
        figur(-1.35,-5.5,0,.1,pose='wink',s=1.5,**PD); licht(-.2,-9.5,3.6,150,'#ffc48a',r=.6); katze(-2.7,-5.2,0,.5,s=1.6); figur(-5.4,-1.5,.1,-.5,'#c4552f',N2,'#b06a2a',0,'halt',frisur='dutt',s=1.1)
        figur(12.6,-1.7,.1,-.7,TE,N2,'#6b3a1e',3,'halt',frisur='lang',s=1.1); figur(3.4,-2.6,0,-1.35,BR,N2,'#17100c',2,'geh',frisur='locken',s=1.1); figur(-13.2,-2.6,0,.9,N3,N1,'#b06a2a',3,'geh',frisur='dutt',s=1.05); figur(-14.2,-2.4,0,.6,'#d9c49a',N2,'#3a2519',1,'steh',s=.8)
        # Die Bahn ist seit Runde 4 ein eigenes Bild und fährt (leben.py bus)
    else:
        for i,(x,y) in enumerate(((-9,20),(-4,22),(2,20),(8,22),(13,20))): haus(x,y,5,5.6+i%3,3.2,FAR[(i+2)%6],DA[(i+1)%4],rnd=50+i)
        strasse(-17,17,-38,0); firmenhaus(2.0,0)
        with grp(-5.6,13,0,0,.72): jentower(0,0,19.5,3.0)
        planetarium(-8.4,3.4,.62); haus(9.6,1,4,4.8,2.7,FAR[1],DA[2],rnd=7); laterne(-4.1,-1.5,e=95); laterne(8,-1.5,e=95)
        figur(-3.0,-3.6,0,.2,pose='wink',s=1.5,**PD); licht(-2.2,-8,3.4,130,'#ffc48a',r=.6); katze(-1.4,-3.5,0,.4,s=1.6); figur(5.6,-3.4,0,-1.2,BR,N2,'#17100c',2,'geh',frisur='locken',s=1.15)
def gerade(x,y,z,mm,sy,sx=0): # waagerechter Blick, senkrechte Linien bleiben senkrecht
    return kamera((x,y,z),(x,0,z),mm,(sx,sy))
if __name__=='__main__':
    koll('h')
    q=sys.argv[-1]; klein='klein' in sys.argv; f=.5 if klein else 1; S=40 if klein else 110
    if q=='hero': w=abend(); hero(); gerade(0,-62,4.2,47,.115); paket('hero',int(2560*f),int(1500*f),S,w,.55)
    if q=='herop': w=abend(); hero(True); gerade(-.9,-52,4.0,46,.172); paket('herop',int(1080*f),int(2200*f),S,w,.55,x=(-9,9))
