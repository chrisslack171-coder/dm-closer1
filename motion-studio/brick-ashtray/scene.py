# blender -b --factory-startup -P scene.py -- OUT.png [scale%] [samples]    Unit = 1 stud. Test frame: caught by the door.
import bpy, math, random, sys
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; OUT = a[0]; PCT = int(a[1]) if len(a)>1 else 50; SPP = int(a[2]) if len(a)>2 else 48
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
R = random.Random(4); C = bpy.context.collection; S = bpy.context.scene
lin = lambda h: tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (0,2,4)))+(1,)
PAL = dict(red='c91a09',blue='0055bf',yellow='f2cd37',white='f2f2ee',black='1b2a34',grey='9aa3a8',dark='5b6469',tan='e0b27c',skin='f0b987',hair='4a2a18',sky='8fd0f0',teal='1f8f8a',orange='ff7a10',green='237841',steel='b9c0c4')
M = {}
def mat(n, matte=False):
    k=(n,matte)
    if k in M: return M[k]
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(PAL[n]); b.inputs['Coat Weight'].default_value=.15 if matte else .7; b.inputs['Coat Roughness'].default_value=.08
    t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=2.5; t.inputs['Detail'].default_value=6
    r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.4; r.inputs[2].default_value=.75; r.inputs[3].default_value=.45 if matte else .17; r.inputs[4].default_value=.6 if matte else .36
    c=N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'],t.inputs['Vector']); L.new(t.outputs['Fac'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Roughness'])
    if n=='steel': b.inputs['Metallic'].default_value=.85
    M[k]=m; return m
def clear(n,h,glow=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Transmission Weight'].default_value=.85; b.inputs['Roughness'].default_value=.08; b.inputs['IOR'].default_value=1.45
    b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=glow; return m
def finish(o,m,bev=.045,parent=None,seg=3):
    if bev:
        v=o.modifiers.new('b','BEVEL'); v.width=bev; v.segments=seg; v.limit_method='ANGLE'; v.angle_limit=.6
    o.data.materials.append(m) if not o.data.materials else None
    for p in o.data.polygons: p.use_smooth=True
    if bev: o.modifiers.new('n','WEIGHTED_NORMAL')
    if parent: o.parent=parent
    return o
CACHE={}
def box(x,y,z,w,d,h,m,bev=.045,parent=None,rot=(0,0,0)):
    k=('b',w,d,h,m.name,bev); 
    if k in CACHE: o=bpy.data.objects.new('box',CACHE[k])
    else:
        g=bpy.data.meshes.new('box'); X,Y,Z=w/2-.012,d/2-.012,h/2-.008
        g.from_pydata([(i*X,j*Y,l*Z) for i in(-1,1) for j in(-1,1) for l in(-1,1)],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); CACHE[k]=g; o=bpy.data.objects.new('box',g)
    C.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; return finish(o,m,bev,parent)
def cyl(x,y,z,r,h,m,bev=.035,parent=None,rot=(0,0,0),v=40):
    k=('c',r,h,m.name,v)
    if k in CACHE: o=bpy.data.objects.new('cyl',CACHE[k]); C.objects.link(o)
    else:
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v); o=bpy.context.object; CACHE[k]=o.data
    o.location=(x,y,z); o.rotation_euler=rot; return finish(o,m,bev,parent,2)
def brick(x,y,z,w,d,n,hh=1.2,studs=True,parent=None,matte=False,j=.012):
    """Corner x,y,z; w by d studs."""
    m=mat(n,matte); dx=R.uniform(-j,j); dy=R.uniform(-j,j)
    box(x+w/2+dx,y+d/2+dy,z+hh/2,w,d,hh,m,parent=parent)
    if studs:
        for i in range(int(w)):
            for k in range(int(d)): cyl(x+.5+i+dx,y+.5+k+dy,z+hh+.1,.3,.22,m,parent=parent,v=28)
def text(s,x,y,z,size,m,rot=(math.pi/2,0,0),parent=None):
    c=bpy.data.curves.new(s,'FONT'); c.body=s; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.004; c.materials.append(m)
    c.font=bpy.data.fonts.load(FONT); o=bpy.data.objects.new(s,c); C.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; o.parent=parent; return o
import glob, os
FONT=bpy.path.abspath(sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'*.ttf')))[0])
F=1.2
# --- floor and wall
box(0,-1,-.2,16,12,.4,mat('grey',True))
for i in range(16):
    for k in range(12): cyl(-7.5+i,-6.5+k,.1,.3,.22,mat('grey',True),v=28)
for i in range(3):       # smooth aisle strip in front of the door
    box(-6+2*i+1,.0,.2,2,4,.4,mat('blue',True))
DOOR=(-6,-1); top=[13,13,13,13,13,13,13,13,13,12,12,11,11,10]   # cutaway steps down on the right
for c in range(13):
    x=-7; off=c%2
    while x<7:
        w=R.choice([2,3,4]) if x>-7 or not off else 1
        for lim in (DOOR[0],DOOR[1],7):
            if x<lim<x+w: w=lim-x
        run=0
        while run<w and c<top[int(x+7+run)]: run+=1
        if run<w: w=run
        if w<=0: x+=1; continue
        if DOOR[0]<=x<DOOR[1] and c<11: x+=w; continue
        if 2<=x+w and x<6 and 7<=c<10:          # window hole x 2..6
            if x<2: w=2-x
            else: x=6; continue
        stud = any(c+1>=top[int(x+7+i)] for i in range(int(w)))
        brick(x,3,c*F,w,2,'red' if c==5 else 'white',studs=stud); x+=w
# window
box(4,3.6,8.5*F,4,.5,3.6,mat('grey')); box(4,3.32,8.5*F,3.1,.3,2.8,clear('pane','8fd0f0',.55),bev=.6 if False else .2)
# door: stacked blue bricks with a pale frame
for c in range(11):
    parts=[(2,3),(3,2)][c%2]; x=-6
    for w in parts: brick(x,2.6,c*F,w,1,'blue',studs=False); x+=w
box(-4,2.5,9.1*F,3.0,.24,3.0,mat('white'),bev=.12)
ring=bpy.data.meshes.new('r'); bpy.ops.mesh.primitive_torus_add(major_radius=1.12,minor_radius=.15,major_segments=64); t=bpy.context.object; t.scale=(1,1,.45); t.location=(-4,2.36,9.1*F); t.rotation_euler=(math.pi/2,0,0); finish(t,mat('red'),0)
box(-4.12,2.36,9.1*F,1.25,.07,.24,mat('black'),bev=.02); box(-3.36,2.36,9.1*F,.24,.07,.24,mat('orange'),bev=.02)
box(-4,2.31,9.1*F,2.2,.09,.22,mat('red'),bev=.03,rot=(0,math.pi/4,0))
box(-3.5,2.86,11.55*F,4.6,.24,1.05,mat('black'),bev=.08); text('LAVATORY',-3.5,2.73,11.55*F,.82,mat('white'))
box(-1.55,2.4,4.3*F,.45,.35,1.7,mat('steel'),bev=.1)
# the ashtray, its lid tipped open
AX,AZ=-3.9,4.55*F
box(AX,2.45,AZ,2.7,.3,2.0,mat('steel'),bev=.1); box(AX,2.0,AZ-.45,2.1,.8,.95,mat('dark'),bev=.08); box(AX,1.62,AZ-.42,2.2,.14,1.1,mat('steel'),bev=.05,rot=(.42,0,0))
box(AX-.2,2.27,AZ+.62,.9,.06,.17,mat('white'),bev=.02); box(AX+.4,2.27,AZ+.62,.22,.06,.17,mat('orange'),bev=.02)
# --- brick man
E=bpy.data.objects.new('man',None); C.objects.link(E); E.location=(3.3,-1.2,.2); E.rotation_euler=(0,0,-.16)
def b(*k,**q): brick(*k,parent=E,**q)
for s in (-2.05,.05):
    b(s,-1.4,0,2,3,'black',hh=.4,studs=False)
    for c in range(2): b(s,-1,.4+c*F,2,2,'dark',studs=False)
b(-2,-1,2.8,4,2,'black',hh=.4,studs=False)
for c in range(3): b(-2,-1,3.2+c*F,4,2,'yellow',studs=False) if c%2==0 else (b(-2,-1,3.2+c*F,2,2,'yellow',studs=False),b(0,-1,3.2+c*F,2,2,'yellow',studs=False))
box(0,-1.03,5.55,.5,.1,2.0,mat('red'),bev=.04,parent=E); box(0,-1.05,6.6,.75,.12,.4,mat('red'),bev=.05,parent=E)
H=bpy.data.objects.new('head',None); C.objects.link(H); H.parent=E; H.location=(0,0,6.8); H.rotation_euler=(0,.05,-.22)
cyl(0,0,.2,.9,.4,mat('skin'),parent=H)
for c in range(2): brick(-1.5,-1.5,.4+c*F,3,3,'skin',studs=False,parent=H,j=0)
brick(-1.5,-1.5,2.8,3,3,'hair',hh=.8,parent=H,j=.02); brick(-1.5,.5,1.6,3,1,'hair',studs=False,parent=H,j=0)
box(0,-1.62,3.15,3.05,.35,.5,mat('hair'),parent=H)
disc=(math.pi/2,0,0)
for s in (-.68,.68):
    cyl(s,-1.52,1.85,.5,.1,mat('white'),parent=H,rot=disc); cyl(s-.2,-1.59,1.83,.23,.08,mat('black'),parent=H,rot=disc); cyl(s-.27,-1.64,1.92,.07,.04,mat('white'),parent=H,rot=disc,bev=0)
    box(s,-1.55,2.6,.85,.12,.17,mat('hair'),parent=H,bev=.04,rot=(0,.28*(1 if s>0 else -1),0))
cyl(0,-1.52,.88,.3,.1,mat('black'),parent=H,rot=disc)
def arm(side,rx,ry,parent=E):
    e=bpy.data.objects.new('arm',None); C.objects.link(e); e.parent=E; e.location=(side*2.5,0,6.35); e.rotation_euler=(rx,ry,0)
    cyl(0,0,-.1,.62,1.1,mat('yellow'),parent=e); cyl(0,0,-1.2,.55,1.1,mat('yellow'),parent=e); cyl(0,0,-2.3,.55,1.1,mat('yellow'),parent=e); cyl(0,0,-3.15,.48,.6,mat('skin'),parent=e)
    return e
L_=arm(-1,-.45,1.8); arm(1,-.2,-2.75)
# cigarette in the raised hand, ember, brick smoke
tip=bpy.data.objects.new('cig',None); C.objects.link(tip); bpy.context.view_layer.update(); tip.location=L_.matrix_world@Vector((0,0,-3.3)); tip.rotation_euler=Vector((.3,-.3,.9)).to_track_quat('Z','Y').to_euler(); tip.scale=(1.25,)*3
EM=clear('ember','ff4a00',.35); EM.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=0
cyl(0,0,.35,.2,.7,mat('tan'),parent=tip); cyl(0,0,1.2,.2,1.4,mat('white'),parent=tip); cyl(0,0,2.0,.21,.25,EM,parent=tip)
bpy.context.view_layer.update(); p=tip.matrix_world@Vector((0,0,2.2)); sm=clear('smoke','f4f6f8',.12)
for i in range(4):
    q=p+Vector((math.sin(i*1.5)*.22+i*.42,.1*i,.55+i*.78)); r=.2+.065*i
    cyl(q.x,q.y,q.z,r,.42,sm if i%2 else mat('grey')); cyl(q.x,q.y,q.z+.27,r*.6,.16,sm if i%2 else mat('grey'),v=24)
# --- the real desk
def wood():
    m=bpy.data.materials.new('wood'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b_=N['Principled BSDF']; b_.inputs['Roughness'].default_value=.42
    c=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.035,.6,1); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.6; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=1.2
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[0].color=lin('8a5a34'); r.color_ramp.elements[1].position=.72; r.color_ramp.elements[1].color=lin('c9986a')
    L.new(c.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector']); L.new(n.outputs['Fac'],r.inputs[0]); L.new(r.outputs[0],b_.inputs['Base Color'])
    u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.12; L.new(n.outputs['Fac'],u.inputs['Height']); L.new(u.outputs[0],b_.inputs['Normal']); return m
def plain(h,r=.5):
    m=bpy.data.materials.new(h); m.use_nodes=True; b_=m.node_tree.nodes['Principled BSDF']; b_.inputs['Base Color'].default_value=lin(h); b_.inputs['Roughness'].default_value=r; return m
box(0,10,-1.4,170,95,2,wood(),bev=.3); box(0,95,40,400,2,200,plain('c4ccd0',.9),bev=0)
cyl(11,25,6.5,5.2,13.5,plain('46606e',.35),bev=.4,v=96)                       # pencil cup
for i,(h,c) in enumerate([(9,'d9a441'),(11,'b8473a'),(8,'3f7d5a'),(12,'d9a441')]):
    x=9+i*1.5; cyl(x,24+i%2*2,13+h/2,.45,h,plain(c,.4),rot=(0,(i-1.5)*.09,0),v=6,bev=0)
cyl(-15,26,5.8,5.4,12,plain('e9e4da',.25),bev=.5,v=96)                         # mug
for x,y,n,w,r in [(-7.3,-10.6,'red',2,.5),(7.4,-8.6,'green',2,-.6),(9.6,-3.5,'yellow',2,.3),(-9.9,-5,'white',2,-.3)]:   # spare bricks
    e=bpy.data.objects.new('loose',None); C.objects.link(e); e.location=(x,y,-.4); e.rotation_euler=(0,0,r); brick(-w/2,-1,0,w,2,n,parent=e)
# --- light
def area(loc,at,sx,sy,w,col):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=w; l.color=col; o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-20,-24,30),(0,0,6),12,16,16000,(1,.96,.9)); area((24,-20,16),(1,0,6),8,20,4200,(.94,.97,1)); area((8,30,34),(0,2,10),22,8,9000,(.86,.93,1)); area((-30,60,45),(0,95,30),40,40,42000,(1,.97,.92))
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.8,.88,1,1); W.node_tree.nodes['Background'].inputs[1].default_value=.32
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.objects.link(co); S.camera=co
co.location=(5.5,-42,8.2); at=Vector((-.1,0,6.7)); co.rotation_euler=(at-co.location).to_track_quat('-Z','Y').to_euler()
cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.lens=52; cam.dof.use_dof=True; cam.dof.focus_distance=(Vector((2.6,-2.5,8))-co.location).length; cam.dof.aperture_fstop=.05; cam.clip_end=600
S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.max_bounces=7; S.cycles.sample_clamp_indirect=6; S.cycles.use_adaptive_sampling=True
S.render.resolution_x=1080; S.render.resolution_y=1920; S.render.resolution_percentage=PCT; S.render.filepath=OUT; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=0
bpy.ops.render.render(write_still=True)
