from lib import *
def einst(w,h,samples=64,transparent=False,welt=('#2b4a6b',.55),expo=0.):
    s=bpy.context.scene; r=s.render; r.engine='CYCLES'; r.resolution_x=w; r.resolution_y=h; r.film_transparent=transparent; r.use_persistent_data=True
    p=bpy.context.preferences.addons['cycles'].preferences
    for t in('OPTIX','CUDA'):
        try:
            p.compute_device_type=t; p.get_devices(); g=[d for d in p.devices if d.type==t]
            if g:
                for d in p.devices: d.use=d.type==t and((('Ti' in d.name)!=(__import__('os').environ.get('KARTE')=='2')) or not any('Ti' in q.name for q in g) or bool(__import__('os').environ.get('ALLE')))
                s.cycles.device='GPU'; break
        except Exception as e: print(e)
    c=s.cycles; c.samples=samples; c.use_denoising=True; c.adaptive_threshold=.02; c.max_bounces=6; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
    try: c.denoiser='OPENIMAGEDENOISE'; c.denoising_use_gpu=True
    except: pass
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=expo
    r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA' if transparent else 'RGB'
    w_=s.world or bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True; b=w_.node_tree.nodes.get('Background'); b.inputs[0].default_value=hexc(welt[0]); b.inputs[1].default_value=welt[1]
FIT='AUTO'
def kamera(pos,ziel,mm=50,shift=(0,0),dof=None,blende=2.8):
    c=bpy.data.cameras.new('k'); c.lens=mm; c.shift_x,c.shift_y=shift; o=bpy.data.objects.new('k',c); bpy.context.scene.collection.objects.link(o); o.location=pos
    o.rotation_euler=(Vector(ziel)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; c.clip_end=500; c.sensor_fit=FIT
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=blende
    return o
def render(name): bpy.context.scene.render.filepath=name; bpy.ops.render.render(write_still=True)
def sonne(rot,e,c,winkel=.1): o=licht(0,0,30,e,c,typ='SUN',rot=rot); o.data.angle=winkel; return o
def zeige(*n):
    for c in bpy.context.scene.collection.children: c.hide_render=c.name not in n
