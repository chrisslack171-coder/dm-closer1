# Small modelling kit for Blender 5.2: materials, rounded shapes, and one toy-style character rig posed by numbers.
import bpy, bmesh, math
from mathutils import Vector as V, Euler, Matrix
def rgb(h): h=h.lstrip('#'); return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/3294 for i in (0,2,4)]+[1]
_m={}
def mat(c,rough=.5,metal=0,emit=0,sss=0,alpha=1,coat=0):
    k=(c,rough,metal,emit,sss,alpha,coat)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(c); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; i=b.inputs
    i['Base Color'].default_value=rgb(c); i['Roughness'].default_value=rough; i['Metallic'].default_value=metal; i['Alpha'].default_value=alpha; i['Coat Weight'].default_value=coat
    if emit: i['Emission Color'].default_value=rgb(c); i['Emission Strength'].default_value=emit
    if sss: i['Subsurface Weight'].default_value=sss; i['Subsurface Radius'].default_value=(.05,.02,.012); i['Subsurface Scale'].default_value=.5
    _m[k]=m; return m
def _nodes(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); lw=n.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.5; ou=n.nodes.new('ShaderNodeOutputMaterial'); return m,n,lw,ou
def flame():
    """Hot yellow core, red-orange edge."""
    if 'flame' in _m: return _m['flame']
    m,n,lw,ou=_nodes('flame'); cr=n.nodes.new('ShaderNodeValToRGB'); em=n.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=1.0; e=cr.color_ramp.elements
    e[0].color=rgb('FFE04A'); e[0].position=.05; e[1].color=rgb('E02A00'); e[1].position=.75; x=e.new(.34); x.color=rgb('FF8C0A')
    n.links.new(lw.outputs['Facing'],cr.inputs[0]); n.links.new(cr.outputs[0],em.inputs[0]); n.links.new(em.outputs[0],ou.inputs[0]); _m['flame']=m; return m
def soft(c,dens=.6,lit=.25):
    """Puff that fades out at its edge."""
    k=('soft',c,dens)
    if k in _m: return _m[k]
    m,n,lw,ou=_nodes('soft'); mr=n.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=.08; mr.inputs['From Max'].default_value=.8; mr.inputs['To Min'].default_value=dens; mr.inputs['To Max'].default_value=0
    b=n.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=rgb(c); b.inputs['Roughness'].default_value=1; b.inputs['Emission Color'].default_value=rgb(c); b.inputs['Emission Strength'].default_value=lit
    n.links.new(lw.outputs['Facing'],mr.inputs['Value']); n.links.new(mr.outputs[0],b.inputs['Alpha']); n.links.new(b.outputs[0],ou.inputs[0]); _m[k]=m; return m
COL=None
def setcol(name):
    global COL; COL=bpy.data.collections.new(name); bpy.context.scene.collection.children.link(COL); return COL
def obj(name,data,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1),parent=None,m=None):
    o=bpy.data.objects.new(name,data); COL.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale; o.parent=parent
    if m: data.materials.append(m)
    return o
def empty(loc=(0,0,0),parent=None): return obj('e',None,loc,parent=parent)
def frombm(f,smooth=True):
    bm=bmesh.new(); f(bm); me=bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth()
    return me
def ball(r,loc,m,parent=None,scale=(1,1,1),rot=(0,0,0),seg=32,cut=None):
    def f(bm):
        bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r)
        if cut: bmesh.ops.delete(bm,geom=[v for v in bm.verts if cut(v.co)],context='VERTS')
    return obj('ball',frombm(f),loc,rot,scale,parent,m)
def box(size,loc,m,parent=None,rot=(0,0,0),bev=.02,seg=4):
    me=frombm(lambda bm:(bmesh.ops.create_cube(bm,size=1),bmesh.ops.scale(bm,vec=size,verts=bm.verts)),smooth=bev>0)
    o=obj('box',me,loc,rot,parent=parent,m=m)
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=min(bev,min(size)*.49); d.segments=seg; d.harden_normals=True
    return o
def cyl(r,h,loc,m,parent=None,rot=(0,0,0),r2=None,bev=0,seg=40):
    o=obj('cyl',frombm(lambda bm:bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h),False),loc,rot,parent=parent,m=m)
    d=o.modifiers.new('b','BEVEL'); d.width=bev or min(r,h)*.12; d.segments=3; d.limit_method='ANGLE'; o.data.shade_smooth(); d.harden_normals=True
    return o
def ring(R,r,loc,m,parent=None,rot=(0,0,0),n=48):
    c=bpy.data.curves.new('ring','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; s=c.splines.new('POLY'); s.points.add(n-1); s.use_cyclic_u=True
    for i,p in enumerate(s.points): a=i/n*math.tau; p.co=(R*math.cos(a),R*math.sin(a),0,1)
    return obj('ring',c,loc,rot,parent=parent,m=m)
def tube(pts,r,m,parent=None,radii=None):
    c=bpy.data.curves.new('tube','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=14; c.use_fill_caps=True; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    o=obj('tube',c,parent=parent,m=m); setpts(o,pts)
    if radii:
        for p,q in zip(s.bezier_points,radii): p.radius=q
    return o
def setpts(o,pts):
    bp=o.data.splines[0].bezier_points; n=len(pts); P=[V(p) for p in pts]
    for i,b in enumerate(bp):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)])*(.25 if 0<i<n-1 else .3); b.handle_left_type=b.handle_right_type='FREE'; b.co=P[i]; b.handle_left=P[i]-t; b.handle_right=P[i]+t
def text(s,size,loc,m,parent=None,rot=(math.pi/2,0,0),depth=.002,font='/usr/share/fonts/opentype/inter/Inter-Bold.otf'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=depth; c.font=bpy.data.fonts.load(font,check_existing=True); return obj('t',c,loc,rot,parent=parent,m=m)
def lathe(prof,m,parent=None,loc=(0,0,0),scale=(1,1,1),n=40,open0=False):
    def f(bm):
        rows=[[bm.verts.new((r*math.cos(i/n*math.tau),r*math.sin(i/n*math.tau),z)) for i in range(n)] for r,z in prof]
        for a,b in zip(rows,rows[1:]):
            for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
        bm.faces.new(rows[-1]); open0 or bm.faces.new(rows[0][::-1])
    o=obj('lathe',frombm(f),loc,scale=scale,parent=parent,m=m); d=o.modifiers.new('s','SUBSURF'); d.levels=d.render_levels=2; return o
def area(loc,target,size,power,color='FFFFFF'):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=rgb(color)[:3]; o=obj('light',l,loc); o.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,power,color,r=.05):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=rgb(color)[:3]; l.shadow_soft_size=r; return obj('light',l,loc)

class Toy:
    """Faces -Y. pose() sets everything from numbers, so any frame can be drawn alone."""
    def __init__(s,skin,top,trim,legs,hair,hood=False):
        SK=mat(skin,.45,sss=.25); T=mat(top,.8); TR=mat(trim,.7); H=mat(hair,.55); W=mat('F7F5F0',.15,coat=.6); K=mat('17120F',.12,coat=1)
        s.root=empty(); s.body=empty(parent=s.root)
        s.torso=lathe([(.15,.40),(.215,.44),(.235,.58),(.225,.78),(.20,.95),(.14,1.05),(.075,1.09)],T,s.body,scale=(1,.78,1))
        for x in(-.1,.1): cyl(.095,.46,(x,0,.22),mat(legs,.8),s.body); box((.15,.26,.09),(x,-.05,.045),mat('F2EFE8',.5),s.body,bev=.04)
        cyl(.075,.12,(0,0,1.09),SK,s.body)
        s.head=empty((0,0,1.12),s.body); h=s.h=empty((0,0,.25),s.head)
        ball(.25,(0,0,0),SK,h,(1,.96,1.08),seg=48); ball(.045,(0,-.255,-.035),SK,h,(1,.95,.9))
        for x in(-1,1): ball(.06,(x*.25,.01,-.01),SK,h,(.5,.8,1.15))
        if hood:
            o=lathe([(.205,-.10),(.222,-.165),(.245,-.175),(.268,-.13),(.292,-.02),(.288,.10),(.235,.22),(.13,.295),(.02,.315)],T,h,(0,0,0),(1,1.09,1),n=48,open0=True); o.rotation_euler=(-math.pi/2,0,0)
            ring(.2,.03,(0,-.035,-.27),T,h,(.2,0,0))
            for a in range(-3,4): ball(.05,(a*.03,-.2,.2-abs(a)*.008),H,h,(1,.7,.8))
            for x in(-.06,.06): tube([(x,-.17,.99),(x*1.1,-.2,.9),(x,-.205,.8)],.009,TR,s.body); ball(.014,(x,-.205,.79),TR,s.body)
        else:
            o=ball(.262,(0,.008,.012),H,h,(1.03,1,1.1),seg=64,cut=lambda c:c.z<.1 and c.y<-.02 or c.z<-.08); d=o.modifiers.new('s','SOLIDIFY'); d.thickness=.03; d.offset=1
            for i in range(9): a=(i-4)/4; ball(.075,(a*.17,-.17+abs(a)*.08,.235-abs(a)*.05),H,h,(1,1.1,.75),(0,a*.5,a*.4))
            ring(.115,.028,(0,-.01,1.055),TR,s.body)
        s.eyes=[];s.lids=[];s.brows=[]
        for x in(-1,1):
            e=empty((x*.095,-.185,.045),h); ball(.07,(0,0,0),W,e,(1,.8,1.12)); p=empty(parent=e)
            iris=ball(.036,(0,-.052,0),mat('5B3A22',.2,coat=1),p,(1,.32,1)); ball(.022,(0,-.0625,0),K,p,(1,.25,1)); ball(.0085,(.014,-.068,.016),mat('FFFFFF',.2,emit=2),p)
            lh=empty(parent=e); lh.scale=(1,.8,1.12); lid=ball(.0765,(0,0,0),SK,lh,cut=lambda c:c.z<-.002); s.eyes.append(p); s.lids.append(lid)
            s.brows.append(tube([(-.055,0,-.008),(0,-.012,.008),(.055,0,-.008)],.015,H,empty((x*.098,-.232,.15),h)))
        s.mouth=tube([(x,-.24,-.12) for x in(-.06,-.03,0,.03,.06)],.0085,mat('6E2F27',.5),h); s.open=ball(.045,(0,-.222,-.128),mat('4A1512',.4),h,(1,.45,1))
        s.arm=[tube([(0,0,0)]*3,.06,T,s.body,[1.05,.95,.85]) for _ in'LR']; s.hand=[]
        for x in(-1,1):
            e=empty(parent=s.body); ball(.0535,(0,0,-.05),T,e); ball(.062,(0,0,0),SK,e,(.95,.75,1.1)); cyl(.058,.035,(0,0,-.05),TR,e)
            for i in range(4): tube([((i-1.5)*.027,0,.045),((i-1.5)*.029,-.008,.08),((i-1.5)*.029,-.03,.098)],.0155,SK,e); ball(.0155,((i-1.5)*.029,-.03,.098),SK,e,seg=12)
            tube([(-x*.045,0,.0),(-x*.08,-.015,.03),(-x*.075,-.03,.06)],.018,SK,e); ball(.018,(-x*.075,-.03,.06),SK,e,seg=12); ball(.068,(x*.185,0,.97),T,s.body); s.hand.append(e)
    def pose(s,loc=(0,0,0),yaw=0,lean=0,tilt=0,head=(0,0,0),look=(0,0),lid=.18,brow=0,angry=0,smile=.3,open=0,L=(-.27,-.06,.5),R=(.27,-.06,.5),Lr=(math.pi,0,0),Rr=(math.pi,0,0),squash=1):
        """head=(yaw,pitch,roll) and look=(x,y) in radians; screen-left hand is L; hands are in body space."""
        s.root.location=loc; s.root.rotation_euler=(0,0,yaw); s.body.rotation_euler=(lean,tilt,0); s.body.scale=(1/squash**.5,1/squash**.5,squash)
        s.head.rotation_euler=Euler((-head[1],head[2],head[0]),'ZYX') if False else Euler((head[1],head[2],head[0]))
        for i,(e,l,b) in enumerate(zip(s.eyes,s.lids,s.brows)):
            e.rotation_euler=(look[1],0,look[0]); l.rotation_euler=(-.95+1.75*lid,0,0); sg=-1 if i==0 else 1
            b.parent.location.z=.15+.035*brow; b.parent.rotation_euler=(0,-sg*angry*.45,0)
        w=.062-.02*open; setpts(s.mouth,[(w*q,-.246+.022*q*q,-.125-.022*smile+.05*smile*q*q) for q in(-1,-.5,0,.5,1)]); s.open.scale=(.75-.1*open,.45,max(.001,open)); s.open.hide_render=open<.03; s.mouth.hide_render=open>.25
        for i,(a,e,p,r) in enumerate(zip(s.arm,s.hand,(L,R),(Lr,Rr))):
            sg=-1 if i==0 else 1; sh=V((sg*.185,0,.97)); h=V(p); mid=(sh+h)/2; d=(h-sh).length; bend=max(0,.56**2-d*d)**.5*.5; el=mid+V((sg*.75,.35,-.6)).normalized()*bend
            wrist=h+Euler(r).to_matrix()@V((0,0,-.05)); setpts(a,[sh,el,wrist]); e.location=h; e.rotation_euler=r
def curve(t,*k):
    """Smooth value through (time, value) keys; flat before the first and after the last."""
    if t<=k[0][0]: return k[0][1]
    for (a,x),(b,y) in zip(k,k[1:]):
        if t<b:
            u=(t-a)/(b-a); u=u*u*u*(u*(6*u-15)+10); return tuple(p+(q-p)*u for p,q in zip(x,y)) if isinstance(x,(tuple,list)) else x+(y-x)*u
    return k[-1][1]
