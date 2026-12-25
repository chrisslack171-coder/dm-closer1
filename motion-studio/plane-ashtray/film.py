# blender -b --factory-startup --python-exit-code 1 -P film.py -- still 0.2 3 7   |   -- video 0 767
import sys, os, json, math, random, time
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from kit import *
import kit
A=sys.argv[sys.argv.index('--')+1:]; TM=json.load(open(HERE+'/timing.json')); FPS=TM['fps']; DUR=TM['duration']
def W(word,n=0): return [w['s'] for w in TM['words'] if w['w'].strip('.,?').lower()==word.lower()][n]
SH={s['name']:(s['start'],s['end']) for s in TM['shots']}
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=int(os.environ.get('SPP',20)); S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.06; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.transparent_max_bounces=20; S.cycles.sample_clamp_indirect=4; S.cycles.caustics_reflective=False
S.render.use_persistent_data=True; S.render.resolution_x=720; S.render.resolution_y=1280; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=-.12
S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=95
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; BG=wd.node_tree.nodes['Background'].inputs
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera=cam; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=24
def look(p,t,lens=35,roll=0,fstop=0): 
    cam.location=p; q=(V(t)-V(p)).to_track_quat('-Z','Y'); cam.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler(); cam.data.lens=lens
    cam.data.dof.use_dof=fstop>0; cam.data.dof.aperture_fstop=fstop or 8; cam.data.dof.focus_distance=(V(t)-V(p)).length
R=random.Random(7)
WALL=mat('DDD8CE',.5); PANEL=mat('E9E5DC',.42,coat=.2); GAP=mat('6F6A62',.7); METAL=mat('C9CDD2',.28,1); DARK=mat('22242A',.5); RED=mat('D3262B',.4); WHITE=mat('F6F4EE',.45); PAPER=mat('E9DFC9',.9); FILT=mat('D98B3A',.7); CIGW=mat('FAF8F2',.7); EMB=mat('FF4A0A',.6,emit=1.1); ASH=mat('6D6A67',.9)

def cigarette(parent=None,k=1.0):
    e=empty(parent=parent); a=cyl(.0105*k,.075*k,(0,0,.03*k),CIGW,e); f=cyl(.0108*k,.034*k,(0,0,-.024*k),FILT,e); g=cyl(.0103*k,.012*k,(0,0,.073*k),EMB,e); return e
def nosmoke(loc,r,parent=None):
    e=empty(loc,parent); cyl(r*1.12,.012,(0,0,0),WHITE,e,(math.pi/2,0,0)); box((r*1.15,.012,r*.2),(-.0*r,-.008,0),DARK,e,bev=.003); box((r*.22,.014,r*.2),(r*.5,-.008,0),FILT,e,bev=.003)
    ring(r*.92,r*.095,(0,-.012,0),RED,e,(math.pi/2,0,0)); box((r*1.75,.016,r*.17),(0,-.014,0),RED,e,(0,math.pi/4,0),bev=.004); return e
class Smoke:
    def __init__(s,n,c='F4F4F6',r=.05,dens=.32): s.b=[ball(r*1.5,(0,0,0),soft(c,dens),seg=20) for _ in range(n)]; s.n=n
    def at(s,t,t0,t1,src,every=.16,life=1.5,rise=.42,k=1,wind=0):
        first=math.floor((t-t0)/every)
        for i,b in enumerate(s.b):
            j=first-i; born=t0+j*every; age=(t-born)/life; on=j>=0 and born<=t1 and 0<=age<1
            b.hide_render=not on
            if on:
                p=V(src(born)); r=random.Random(j*31+5); a=r.random()*6.28; b.location=p+V((math.sin(age*5+a)*.05*(.3+age)*k+wind*age**1.3,math.cos(a)*.03*k,rise*age*(1.2-.2*age)))
                z=k*(.35+1.25*age**.6)*(1-age**3)*(.75+.5*r.random()); b.scale=(z,z,z*.9)
class Fire:
    def __init__(s,n,loc,w,h,seed=1):
        s.e=empty(loc); s.f=[]; r=random.Random(seed); prof=[(.02,0),(.26,.08),(.34,.24),(.26,.45),(.13,.7),(.04,.92),(.005,1)]
        for i in range(n):
            x=(r.random()-.5)*w; y=(r.random()-.5)*w*.55; q=1-abs(x)/w*1.1; g=empty((x,y,0),s.e); L=lathe(prof,flame(),g,n=16)
            s.f.append((g,q*(.6+.6*r.random())*h,r.random()*9,w*(.42+.3*r.random())))
    def at(s,t,k):
        for g,h,p,w in s.f:
            f=.78+.16*math.sin(t*11+p)+.12*math.sin(t*19.3+p*2.1); z=max(.001,h*k*f); g.scale=(max(.001,w*k**.5*(1.08-.12*f)),max(.001,w*k**.5),z); g.rotation_euler=(0,.13*math.sin(t*7+p*3),0); g.hide_render=k<.01
            for c in g.children: c.hide_render=k<.01

# ---------- SET A: cabin side of the bathroom door ----------
CA=setcol('A')
box((6,.1,.1),(0,.09,-.05),GAP,bev=0); fl=box((6,5,.05),(0,-2.4,-.025),mat('34475C',.95),bev=0)
for x in(-1.02,-1.98,1.02,1.98): box((.93,.08,1.02),(x,.04,.56),PANEL,bev=.02); box((.93,.08,1.3),(x,.04,1.76),PANEL,bev=.02)
box((1.1,.08,.42),(0,.04,2.3),PANEL,bev=.02); [box((.06,.12,2.1),(x*.505,.02,1.05),METAL,bev=.012) for x in(-1,1)]; box((1.12,.14,.08),(0,.02,2.08),METAL,bev=.012)
door=empty((-.46,.02,0)); box((.92,.05,2.02),(.46,.02,1.03),mat('EFECE4',.38,coat=.3),door,bev=.015); DX=.46
box((.8,.012,.88),(DX,-.008,.5),mat('E3DFD5',.4,coat=.3),door,bev=.03)
box((.46,.014,.1),(DX,-.012,1.86),mat('1F4E8C',.4),door,bev=.02); text('LAVATORY',.062,(DX,-.021,1.86),WHITE,door)
nosmoke((DX,-.016,1.60),.105,door)
box((.05,.05,.2),(DX+.36,-.03,1.02),METAL,door,bev=.02)
ash=empty((DX,-.012,1.24),door); box((.30,.022,.185),(0,0,0),METAL,ash,bev=.02); box((.25,.008,.135),(0,-.010,0),DARK,ash,bev=.01)
tray=empty((0,-.016,-.062),ash); box((.242,.016,.124),(0,0,.062),mat('DADDE1',.24,1),tray,bev=.012)
box((.115,.006,.016),(-.02,-.010,.05),DARK,tray,bev=.002); box((.03,.006,.016),(.062,-.010,.05),FILT,tray,bev=.002)
for i in range(3): box((.006,.006,.022),(-.075+i*.014,-.010,.078),DARK,tray,(0,.35,0),bev=.002)
bowl=[box((.21,.004,.085),(0,.052,.05),DARK,tray,bev=.001),box((.21,.05,.006),(0,.028,.008),METAL,tray,bev=.002)]+[box((.006,.05,.09),(x,.028,.05),METAL,tray,bev=.002) for x in(-.105,.105)]
asht=[ball(.014,(x,.028,.02),ASH,tray,(1.6,.9,.7)) for x in(-.06,-.02,.03,.065)]
box((2.4,.05,2.4),(0,1.3,1.1),mat('B9D3DE',.6),bev=0); area((0,.7,2.0),(0,1.2,.8),.6,14,'CFE9FF')
area((-1.6,-2.4,2.7),(0,0,1.2),1.5,95,'FFF1DD'); area((1.9,-1.9,1.9),(0,-.2,1.2),1.0,34,'CFE0FF'); area((0,-.5,2.75),(0,-.3,1),.9,22,'FFFFFF')
pax=Toy('E8B48F','E3A72F','C88A1C','2F3A4F','3B2416'); snk=Toy('C98F66','1F8A83','E9F3F0','2A2C33','16120F',hood=True); cigA=cigarette(k=1.25); smA=Smoke(16,r=.035)
def grin(t): return .9
# ---------- SET B: inside the bathroom ----------
CB=setcol('B'); X=20; TILE=mat('E4E8EA',.35,coat=.4)
box((2.2,.08,2.6),(X,.95,1.1),TILE,bev=0); box((.08,2.6,2.6),(X-.92,-.2,1.1),mat('D5DCE0',.4,coat=.3),bev=0); box((.08,2.6,2.6),(X+.92,-.2,1.1),mat('D5DCE0',.4,coat=.3),bev=0); box((2.2,2.6,.06),(X,-.2,-.03),mat('5B6670',.7),bev=0); box((2.2,1.6,.06),(X,.2,2.24),TILE,bev=0)
for z in(.86,1.9): box((1.84,.012,.012),(X,.905,z),GAP,bev=0)
box((.62,.42,.08),(X-.6,.7,.84),mat('F4F4F2',.25,coat=.6),bev=.035); cyl(.15,.02,(X-.58,.62,.885),mat('B7BEC4',.2,1)); tube([(X-.58,.86,.88),(X-.58,.84,1.03),(X-.58,.7,1.0)],.018,METAL)
box((.5,.03,.62),(X-.6,.9,1.45),METAL,bev=.03); box((.44,.012,.56),(X-.6,.88,1.45),mat('AFC3CF',.05,1),bev=.02)
B0=V((X+.55,.9,.98)); box((.46,.05,.62),B0,mat('F1F0EC',.35,coat=.4),bev=.03); box((.36,.012,.17),B0+V((0,-.022,.15)),DARK,bev=.02); flap=empty(B0+V((0,-.034,.225))); box((.34,.014,.15),(0,0,-.075),METAL,flap,bev=.012); text('TRASH',.055,B0+V((0,-.03,-.03)),mat('3A4148',.6))
nosmoke((X+.12,.9,1.62),.1)
det=empty((X+.12,.35,2.2)); cyl(.12,.05,(0,0,0),WHITE,det,bev=.02); led=ball(.016,(.05,-.06,-.03),mat('FF2020',.4,emit=1.5),det); ledL=point((X+.12,.25,2.08),0,'FF3030',.1)
LB=[area((X-.2,-1.6,2.1),(X,.3,1.1),1.1,52,'EAF4FF'),area((X+.1,.2,2.18),(X,.3,.8),.7,16,'FFFFFF')]
sn2=Toy('C98F66','1F8A83','E9F3F0','2A2C33','16120F',hood=True); cigB=cigarette(k=1.25); smB=Smoke(24,r=.05); drops=[ball(.02,(0,0,0),mat('8FD3FF',.05,coat=1),scale=(.7,.7,1.3)) for _ in range(4)]
fB=Fire(12,B0+V((0,-.07,.10)),.36,.60,3); fL=point(B0+V((0,-.4,.45)),0,'FFA040',.2); smF=Smoke(18,'3A3634',.075,.6)
# ---------- SET C: inside the bin ----------
CC=setcol('C'); X3=40
for a in(((.72,.03,1.2),(X3,.3,.45)),((.03,.62,1.2),(X3-.36,0,.45)),((.03,.62,1.2),(X3+.36,0,.45)),((.72,.62,.03),(X3,0,-.13))): box(*a,mat('8F979E',.35,.8),bev=0)
def crumple(sz,seed):
    r=random.Random(seed); n=9; g=[[V(((i/(n-1)-.5)*sz+r.gauss(0,sz*.035),(j/(n-1)-.5)*sz+r.gauss(0,sz*.035),r.gauss(0,sz*.10))) for i in range(n)] for j in range(n)]
    def f(bm):
        v=[[bm.verts.new(p*(1-.45*(p.xy.length/sz)**2)) for p in row] for row in g]
        for j in range(n-1):
            for i in range(n-1): bm.faces.new((v[j][i],v[j][i+1],v[j+1][i+1])); bm.faces.new((v[j][i],v[j+1][i+1],v[j+1][i]))
    return frombm(f,False)
for i in range(46):
    r=random.Random(i+90); o=obj('towel',crumple(.24+.1*r.random(),i),(X3+r.uniform(-.27,.27),r.uniform(-.2,.24),r.uniform(-.08,.12)+.0),(r.uniform(-1,1),r.uniform(-1,1),r.uniform(0,6)),m=mat(('EFE4CE','E3D3B5','F4EDDF')[i%3],.95)); d=o.modifiers.new('s','SOLIDIFY'); d.thickness=.003
area((X3-.05,-.1,1.25),(X3,.02,.1),.34,15,'E6F2FF'); area((X3+.1,-1.1,.75),(X3,0,.15),.6,5,'FFD9B0'); cigC=cigarette(k=1.9); eC=point((X3,-.05,.27),0,'FF9A3C',.08); smC=Smoke(12,'C9C6C2',.03); fC=Fire(15,(X3+.02,.02,.10),.56,.50,11)
# ---------- SET D: the plane, dusk ----------
CD=setcol('D'); X4=80
sky=obj('sky',frombm(lambda bm:bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=60),False),(X4,55,6),(math.pi/2,0,0)); m=bpy.data.materials.new('sky'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); tc=n.nodes.new('ShaderNodeTexCoord'); sp=n.nodes.new('ShaderNodeSeparateXYZ'); cr=n.nodes.new('ShaderNodeValToRGB'); em=n.nodes.new('ShaderNodeEmission'); ou=n.nodes.new('ShaderNodeOutputMaterial')
n.links.new(tc.outputs['Generated'],sp.inputs[0]); n.links.new(sp.outputs['Y'],cr.inputs[0]); n.links.new(cr.outputs[0],em.inputs[0]); n.links.new(em.outputs[0],ou.inputs[0]); E_=cr.color_ramp.elements
for p,c in((.36,'F6A45E'),(.44,'E98A6A'),(.53,'8E6A98'),(.64,'3B4C86')): e=E_.new(p); e.color=rgb(c)
E_[0].color=rgb('FFD08A'); E_[-1].color=rgb('1B2A55'); sky.data.materials.append(m)
pl=empty((X4,0,0)); PW=mat('F1EFEA',.3,coat=.5); f_=lathe([(.03,-3.9),(.2,-3.5),(.36,-2.7),(.46,-1.6),(.48,0),(.48,2.0),(.44,2.75),(.3,3.25),(.12,3.5)],PW,pl); f_.rotation_euler=(0,math.pi/2,0)
def prism(pts,th,m,parent,axis='z'):
    def f(bm):
        o=V((0,0,th/2)) if axis=='z' else V((0,th/2,0)); a=[bm.verts.new(V(p)+o) for p in pts]; b=[bm.verts.new(V(p)-o) for p in pts]; bm.faces.new(a); bm.faces.new(b[::-1])
        for i in range(len(pts)): j=(i+1)%len(pts); bm.faces.new((a[j],a[i],b[i],b[j]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=obj('prism',frombm(f,False),parent=parent,m=m); d=o.modifiers.new('b','BEVEL'); d.width=.025; d.segments=2
for sg in(-1,1):
    prism([(.9,sg*.35,-.18),(-.7,sg*.35,-.18),(-2.3,sg*3.6,.12),(-1.7,sg*3.6,.12)],.08,PW,pl); prism([(-3.0,sg*.1,.15),(-3.7,sg*.1,.15),(-4.25,sg*1.35,.25),(-3.9,sg*1.35,.25)],.05,PW,pl)
    for y,x in((1.45,-.15),(2.5,-.85)): cyl(.15,.75,(x,sg*y,-.18),METAL,pl,(0,math.pi/2,0),bev=.03)
prism([(-2.7,0,.4),(-3.7,0,.35),(-4.2,0,1.55),(-3.75,0,1.55)],.06,mat('2F6DA8',.4),pl,'y')
box((5.6,.02,.09),(-.3,-.478,-.03),mat('2F6DA8',.4),pl,bev=.01)
for i in range(30): box((.055,.03,.085),(-2.75+i*.17,-.462+(.03 if i<4 else 0),.13),mat('FFD98A',.3,emit=1) if i>2 else mat('FF6A1A',.3,emit=1.5),pl,bev=.012)
for i in range(3): box((.09,.03,.08),(2.9+i*.1,-.34+.07*i,.16),DARK,pl,(0,0,.5),bev=.01)
clouds=[]
for i in range(26):
    r=random.Random(i+300); c=empty((X4+r.uniform(-11,16),r.uniform(1.5,22),-4.6-r.random()*3.0-0*r.random())); clouds.append((c,c.location.x)); 
    for j in range(9): ball(r.uniform(.6,1.25),(r.gauss(0,1.7),r.gauss(0,.6),r.gauss(0,.2)),soft('F6E3DC',.8,.28),c,(1.25,1,.8),seg=20)
sun=bpy.data.lights.new('s','SUN'); sun.energy=4.5; sun.angle=.08; sun.color=rgb('FFC48A')[:3]; so=obj('sun',sun); so.rotation_euler=(math.radians(58),0,math.radians(-28)); area((X4-3,-7,3),(X4,0,0),5,260,'A9BCFF'); smD=Smoke(34,'4A4346',.2,.6)

HANG=(math.pi,0,math.pi); T=W; KN=W('knock'); UP=(0,0,0)
def blink(t,ts): return max([max(0,1-abs(t-x)/.09) for x in ts]+[0])
def spring(t,t0,f=3.2,d=5): return 0 if t<t0 else math.exp(-d*(t-t0))*math.sin((t-t0)*f*math.tau)
def put(e,hand,rot,off=(0,0,0)): # cigarette held at a hand; both already posed
    M=hand.matrix_world.copy(); e.matrix_world=M@Matrix.Translation(off)@Euler(rot).to_matrix().to_4x4()
def ash_at(a): tray.rotation_euler=(a,0,0); [setattr(o,'hide_render',a<.12) for o in asht+bowl]
def show(c):
    for k in(CA,CB,CC,CD): k.hide_render=k is not c
def hide(o,h=True):
    o.hide_render=h
    for c in o.children: hide(c,h)
def renderAt(t):
    t=min(t,DUR-1e-4); name=next(k for k,(a,b) in SH.items() if a<=t<b); a,b=SH[name]; u=(t-a)/(b-a); BG['Color'].default_value=rgb('C9D2DC'); BG['Strength'].default_value=.32; br=.006*math.sin(t*3)
    if name in('ashtray','sneak','law','end'): show(CA); door.rotation_euler=(0,0,0); smA.at(t,99,99,lambda b:(0,0,0))
    if name=='ashtray':
        hide(snk.root); hide(cigA); hide(pax.root,False); o=.95*curve(t,(.12,0),(.5,1))+.16*spring(t,.45,3,6); ash_at(o); q=T('So')
        k=curve(t,(.55,0),(2.5,1)); look((.02+.50*k,-.72-2.75*k,1.30+.16*k-.1*u),(0-.35*k,0-.25*k,1.25+.02*k),35)
        ys=curve(t,(1.2,0),(1.7,0),(2.2,1)); sh=curve(t,(q,0),(q+.35,1)); up=curve(t,(T('ashtrays')-.15,0),(T('ashtrays')+.2,1))
        pax.pose((-.56-.55*(1-curve(t,(.5,0),(1.7,1))),-.62,br),yaw=.85-.35*sh,lean=.10-.08*sh,head=(.35-.75*sh+.45*curve(t,(T('new'),0),(T('new')+.3,1))-.35*up,.16-.12*sh,.10*sh),look=(.28-.3*sh+.25*up*0,.18-.15*sh),lid=.2-.12*sh+.75*blink(t,(2.75,4.0)),brow=.2+.9*sh,angry=-.25*sh,smile=-.35,open=.32*up,
            L=curve(t,(1.1,(-.27,-.06,.5)),(1.7,(-.02,-.36,1.13)),(q,(-.02,-.36,1.13)),(q+.4,(-.36,-.34,.92))),Lr=curve(t,(1.1,HANG),(1.7,(.3,.5,.4)),(q,(.3,.5,.4)),(q+.4,(-.9,-.7,.2))),R=curve(t,(q,(.27,-.06,.5)),(q+.4,(.38,-.32,.95))),Rr=curve(t,(q,HANG),(q+.4,(-.9,.7,-.2))),squash=1+.02*math.sin(t*3))
    if name=='sneak':
        hide(pax.root); hide(snk.root,False); hide(cigA,False); ash_at(0); s=t-a; en=curve(t,(a-.25,0),(a+.75,1)); b0=T('breaks'); dr=curve(t,(b0+.1,0),(b0+.45,1)); go=curve(t,(b0+.4,0),(b-.05,1)); door.rotation_euler=(0,0,1.25*dr)
        L_=curve(t,(a+.6,0),(a+.85,-1),(a+1.05,-1),(a+1.3,1),(b0+.05,1),(b0+.3,0)); wk=math.sin(s*15)*(1-en)*.05+math.sin(s*14)*.03*go
        look((.14,-2.85+.2*u,1.45),(.04,0,1.27),36); snk.pose((1.15*(1-en)+.05,-.55+1.15*go,abs(wk)*.7+br),yaw=-.75*(1-en)+.0,lean=.13*(1-go),tilt=wk,head=(.62*L_,.05,.0),look=(.45*L_,0),lid=.3-.1*abs(L_)+.7*blink(t,(a+1.17,)),brow=.1+.35*abs(L_),angry=.45,smile=1.0-.4*abs(L_),
            R=(.17,-.34,.98+.02*math.sin(s*9)),Rr=(.35,-.5,-.3),L=(-.12,-.35,.9),Lr=(.6,.7,.5)); bpy.context.view_layer.update(); put(cigA,snk.hand[1],(0,math.pi/2-.3,.5),(-.005,-.03,.085))
    if name in('smoke',):
        show(CB); hide(fB.e); fB.at(t,0); fL.data.energy=0; smF.at(t,99,99,lambda b:0); hide(sn2.root,False); hide(cigB,False); n=max(0,t-KN); pan=curve(t,(KN+.02,0),(KN+.16,1)); jump=.10*math.sin(min(1,max(0,(t-KN-.03)/.3))*math.pi); shk=spring(t,KN,9,7)*.02
        lk=curve(t,(KN+.1,0),(KN+.3,1),(KN+.62,1),(KN+.85,-1)); puff=curve(t,(a+.15,0),(a+.6,1),(a+1.15,1),(a+1.5,0)); tr=math.sin(t*46)*.012*pan
        look((X-.12+.22*u+shk,-1.75+.28*u,1.42+shk),(X+.02,.35,1.30),31,shk*.6); led.hide_render=(t*2.5)%1>.5; ledL.data.energy=0 if led.hide_render else 5*curve(t,(a+1.2,0),(a+1.6,1)); flap.rotation_euler=(0,0,0)
        sn2.pose((X+.0+tr,.30,jump+br),yaw=.12,lean=-.05*(1-pan),head=(-.12*(1-pan)-.7*lk*(lk>0)+.75*-lk*(lk<0),-.12*(1-pan)*(1-puff)+.22*(lk<0)*-lk,.06*(1-pan)),look=((-.4*lk),.0+.22*(lk<0)*-lk),lid=(.62-.2*puff)*(1-pan),brow=.1+1.3*pan,angry=.1-.75*pan,smile=.8-1.7*pan,open=.0+.85*pan+.12*(1-pan)*(1-puff)*(t>a+1.2),squash=1+.07*spring(t,KN+.33,4,8)-.02*pan,
            R=curve(t,(a+.15,(.30,-.36,.93)),(a+.6,(.075,-.46,1.20)),(a+1.15,(.075,-.46,1.20)),(a+1.5,(.33,-.36,.98)),(KN,(.33,-.36,.98)),(KN+.16,(.42,-.30,1.16))),Rr=curve(t,(a+.15,(.3,.1,-.3)),(a+.6,(.2,-.75,-.2)),(a+1.15,(.2,-.75,-.2)),(a+1.5,(.3,.2,-.3)),(KN,(.3,.2,-.3)),(KN+.16,(-.3,.5,0))),
            L=curve(t,(KN,(-.27,-.1,.55)),(KN+.16,(-.40,-.32,1.14))),Lr=curve(t,(KN,HANG),(KN+.16,(-.3,-.5,0)))); bpy.context.view_layer.update(); put(cigB,sn2.hand[1],(1.25,0,0) if 0 else (math.pi/2-.2,0,0) if t>=KN else (0,-1.15,0),(-.03,-.0,.085) if t>=KN else (-.03,-.03,.09)); tip=cigB.matrix_world@V((0,0,.1))
        smB.at(t,a-1.3,KN,lambda b:tuple(tip),.075,1.7,.42,.62,.34)
        for i,d in enumerate(drops):
            v=(t-KN-.12-i*.05)/.5; d.hide_render=not 0<v<1; sg=-1 if i%2 else 1; d.location=(X+sg*(.27+.22*max(0,v)),.1,1.62+.12*(i//2)+.25*v-.55*v*v)
    if name=='bin':
        show(CC); fC.at(t,curve(t,(b-.75,0),(b,.45))); lnd=T('full'); f=curve(t,(lnd-1.05,0),(lnd-1.04,0),(lnd,1)); v=min(1,max(0,(t-(lnd-1.15))/1.15)); land=1 if v>=1 else 0
        z=1.05-(1.05-.20)*v**1.7 + .05*abs(math.sin(min(1,max(0,(t-lnd)/.3))*math.pi)); cigC.location=(X3+.10-.09*v,-.10+.02*v,z); cigC.rotation_euler=(1.35+4.2*(1-v)*1.1,.35+2.4*(1-v),.75); g=curve(t,(lnd,0),(b,1))
        c0=V((X3-.02,-.86,.62)); look(c0+V((.05*u,.16*u,-.12*u)),(X3+.01,.0,curve(t,(a,.52),(lnd,.22),(b,.2))),30); eC.data.energy=.3+1.0*g*(1+.2*math.sin(t*23)); eC.location=(X3+.05,-.13,.29); smC.at(t,lnd,99,lambda b:(X3+.06,-.12,.24),.08,1.3,.6)
    if name=='fire':
        t1=T('a',2) if False else T('fire'); t1-=.12; t2=T('killed')-.08
        if t<t1:
            show(CC); k=curve(t,(a-.2,.45),(t1,1.15)); fC.at(t,k); look((X3+.03,-.76+.02*u,.50),(X3+.01,0,.34),27); eC.data.energy=5*(1+.25*math.sin(t*21)+.15*math.sin(t*37)); eC.location=(X3,-.1,.5); smC.at(t,a-1,99,lambda b:(X3+.0,-.05,.6),.13,.9,.5); hide(cigC)
        elif t<t2:
            show(CB); hide(sn2.root); hide(cigB); [setattr(d,'hide_render',True) for d in drops]; smB.at(t,99,99,lambda b:0); hide(fB.e,False); k=curve(t,(t1-.4,.35),(t2,1.35)); fB.at(t,k); w=(t-t1)/(t2-t1); flap.rotation_euler=(-1.1,0,0); flap.rotation_euler=(-1.0-.1*math.sin(t*17),0,0)
            look((X-.05-.12*w,-1.05-.5*w,1.35),(X+.42-.12*w,.9,1.22),30); fL.data.energy=8*k*(1+.25*math.sin(t*23)+.15*math.sin(t*41)); led.hide_render=(t*4)%1>.5; ledL.data.energy=0 if led.hide_render else 8; smF.at(t,t1-1.2,99,lambda b:tuple(B0+V((0,-.12,.55))),.07,1.5,.75,1.3)
        else:
            show(CD); BG['Color'].default_value=rgb('5E6A9A'); BG['Strength'].default_value=.55; w=(t-t2)/(b-t2); s=t-t2; pl.location=(X4+.2,0,.15+.12*math.sin(s*1.3)-.25*w); pl.rotation_euler=(.16+.03*math.sin(s*1.1),.07+.05*w,-.42)
            for c,x in clouds: c.location.x=X4-11+((x-X4+11)-s*1.25*(6/(6+c.location.y)+.25))%27
            look((X4+1.2-1.6*w,-18.0+1.8*w,2.6-.3*w),(X4-.75,0,-.45),23); smD.at(t,t2-3.6,99,lambda b:(X4-2.75,1.0,.62),.08,2.7,.5,1.7)
            for o in smD.b:
                if not o.hide_render: j=(o.location.z-.55)/.5; o.location.x-=max(0,j)*7.5; o.location.y+=max(0,j)*2.6; o.location.z+=.25*j
    if name=='law':
        hide(pax.root); hide(snk.root,False); hide(cigA,False); q=T('ashtray'); ash_at(.95); st=curve(t,(q-.95,0),(q-.05,1)); tw=math.sin((t-q)*22)*.012*(q<t<q+.7); dn=curve(t,(q+1.0,0),(q+1.45,1))
        look((-.10+.06*u,-3.0+.45*u,1.42),(.24-.04*u,-.12,1.27),36)
        HP=(.045+tw,-.185,1.385); snk.pose((.56,-.34,br),yaw=-.72,lean=.08,head=(-.15+.55*dn,.20-.15*dn,-.05),look=(-.25+.35*dn,.22-.2*dn),lid=.25+.75*blink(t,(a+.9,q+.95)),brow=.1+.6*dn,angry=-.3,smile=-.3+.8*dn,L=(-.27,-.1,.5),Lr=HANG); 
        # hand target is given in world space, then moved into the body
        bpy.context.view_layer.update(); M=snk.body.matrix_world.inverted(); far=V((.34,-.52,1.16)); wp=far.lerp(V(HP),st).lerp(V((.35,-.5,1.12)),dn); loc=M@wp; r=(math.pi*.80,.0,.95); snk.pose((.56,-.34,br),yaw=-.72,lean=.08,head=(-.15+.55*dn,.20-.15*dn,-.05),look=(-.25+.35*dn,.22-.2*dn),lid=.25+.75*blink(t,(a+.9,q+.95)),brow=.1+.6*dn,angry=-.3,smile=-.3+.8*dn,L=tuple(loc),Lr=r,R=(.27,-.1,.5),Rr=HANG)
        cp=wp+V((-.03,-.0,-.085)); cp=cp.lerp(V((.02,-.075,1.225)),0) if t<q+1 else V((.015,-.085,1.30)); cigA.matrix_world=Matrix.Translation(cp)@Euler((math.pi-.35,.25,0)).to_matrix().to_4x4()
        if t<q: smA.at(t,a-1.2,q,lambda b:tuple(cp+V((-.02,0,-.08))),.09,1.2,.3,.6,-.28)
        else: smA.at(t,q-1.2,q+.1,lambda b:tuple(V(HP)+V((-.03,0,-.12))),.09,1.2,.4,.6,-.05)
    if name=='end':
        hide(cigA); hide(pax.root,False); hide(snk.root,False); p=T('plan'); n1=T('not'); bb=T('B'); shut=curve(t,(bb-.02,0),(bb+.12,1)); ash_at(.95*(1-shut)+.0); push=curve(t,(bb+.35,0),(DUR,1)); hd=math.sin((t-n1)*17)*.22*curve(t,(n1-.05,0),(n1+.1,1),(p-.35,1),(p-.2,0)); g=curve(t,(p-.2,0),(p+.15,1))
        look((0,-4.35+3.55*push,1.40-.10*push),(0,0,1.22+.03*push),35)
        pax.pose((-.52-.25*push,-.45,br),yaw=.55,head=(.25+hd-.2*g,.03,0),look=(.35-.35*g,.05),lid=.42-.1*g+.7*blink(t,(p-.25,)),brow=-.2+.7*g,angry=.6-.8*g,smile=-.6+1.3*g,L=(-.13,-.33,.86),Lr=(.5,1.2,.3),R=curve(t,(p-.25,(.14,-.33,.92)),(p+.1,(.30,-.36,1.02))),Rr=curve(t,(p-.25,(.5,-1.2,-.3)),(p+.1,(.9,.6,-.2))))
        s_=curve(t,(p,0),(p+.3,1)); snk.pose((.52+.25*push,-.45,br+.03*spring(t,p,2,5)),yaw=-.5,head=(-.35+.35*s_,.10-.1*s_,.12*s_),look=(-.35+.3*s_,.08),lid=.15+.75*blink(t,(a+.45,p+.5)),brow=.6+.5*s_,angry=-.7+.4*s_,smile=-.2+1.2*s_,open=.0,L=curve(t,(p,(-.2,-.3,.7)),(p+.3,(-.40,-.32,.98))),Lr=curve(t,(p,(1.6,0,0)),(p+.3,(-.9,-.7,.2))),R=curve(t,(p,(.2,-.3,.7)),(p+.3,(.40,-.32,.98))),Rr=curve(t,(p,(1.6,0,0)),(p+.3,(-.9,.7,-.2))))
OUT=HERE+'/frames'; os.makedirs(OUT,exist_ok=True)
def shot(t,f): renderAt(t); S.render.filepath=f; bpy.ops.render.render(write_still=True)
if A[0]=='still':
    S.render.resolution_percentage=int(os.environ.get('PCT',50))
    for x in A[1:]: t0=time.time(); shot(float(x),f'{OUT}/still_{float(x):06.2f}.jpg'); print('FRAME',x,round(time.time()-t0,1),'s',flush=True)
else:
    for f in range(int(A[1]),int(A[2])+1):
        p=f'{OUT}/{f:05d}.jpg'
        if os.path.exists(p) and not os.environ.get('FORCE'): continue
        shot(f/FPS,p)
        if f%24==0: print('FRAME',f,flush=True)
