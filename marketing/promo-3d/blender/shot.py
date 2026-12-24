"""One Blender (Cycles) test shot: the Thevaram bus on a village road.
Usage: python3 shot.py [out.png] [samples] [percent of 1080x1920]
Quick look: python3 shot.py q.png 16 35    Full size: python3 shot.py shot.png 24 100
"""
import bpy, math, random, time, sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=sys.argv[1] if len(sys.argv)>1 else 'shot.png'
SAMPLES=int(sys.argv[2]) if len(sys.argv)>2 else 16
PERCENT=int(sys.argv[3]) if len(sys.argv)>3 else 35
from mathutils import Vector, noise
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context.collection
def mat(n,c,r=.8,noise_amt=.25,scale=6,bump=.15,metal=0,emit=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    b.inputs['Base Color'].default_value=(*c,1)
    if emit: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=emit
    if noise_amt:
        co=t.nodes.new('ShaderNodeTexCoord'); N=t.nodes.new('ShaderNodeTexNoise'); N.inputs['Scale'].default_value=scale; N.inputs['Detail'].default_value=8
        t.links.new(co.outputs['Object'],N.inputs['Vector'])
        R=t.nodes.new('ShaderNodeValToRGB'); R.color_ramp.elements[0].position=.3; R.color_ramp.elements[1].position=.7
        R.color_ramp.elements[0].color=(*[x*(1-noise_amt) for x in c],1); R.color_ramp.elements[1].color=(*[min(1,x*(1+noise_amt)) for x in c],1)
        t.links.new(N.outputs[0],R.inputs[0]); t.links.new(R.outputs[0],b.inputs['Base Color'])
        B=t.nodes.new('ShaderNodeBump'); B.inputs['Strength'].default_value=bump; t.links.new(N.outputs[0],B.inputs['Height']); t.links.new(B.outputs[0],b.inputs['Normal'])
    return m
def mesh(n,v,f,m,smooth=False):
    d=bpy.data.meshes.new(n); d.from_pydata(v,[],f); d.update(); d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    o=bpy.data.objects.new(n,d); C.objects.link(o); return o
def box(x,y,z,sx,sy,sz,m,rot=0,bev=0.03,parent=None):
    v=[(a*sx/2,b*sy/2,c*sz/2) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=mesh('b',v,f,m); o.location=(x,y,z); o.rotation_euler[2]=rot
    if bev: q=o.modifiers.new('v','BEVEL'); q.width=bev; q.segments=3
    if parent: o.parent=parent
    return o
def grid(n,x0,x1,y0,y1,k,h,m):
    v=[];f=[]
    for j in range(k+1):
        for i in range(k+1):
            x=x0+(x1-x0)*i/k;y=y0+(y1-y0)*j/k; v.append((x,y,h(x,y)))
    for j in range(k):
        for i in range(k): a=j*(k+1)+i; f.append((a,a+1,a+k+2,a+k+1))
    return mesh(n,v,f,m,True)
earth=mat('earth',(.36,.17,.08),.95,.35,1.5,.5); road=mat('road',(.055,.053,.055),.85,.3,20,.2)
grass=mat('grass',(.10,.17,.03),.9,.5,3,.3); hillm=mat('hill',(.06,.11,.04),1,.6,.12,.6)
grid('ground',-60,60,-12,110,140,lambda x,y:(0 if abs(x)<7 else .25*noise.noise(Vector((x*.2,y*.2,0)))*min(1,(abs(x)-7)/5))-.02,earth)
box(0,48,0,6.2,125,.06,road,bev=0)
white=mat('w',(.8,.78,.7),.7,.2,30)
for y in range(-8,100,5): box(0,y,.034,.12,2.2,.01,white,bev=0)
def H(x,y):
    r=max(0,1-math.hypot((x-25)/150,(y-230)/75)); r2=max(0,1-math.hypot((x+110)/90,(y-250)/70))
    return (62*r**.8+45*r2)*(1+.35*noise.fractal(Vector((x*.018,y*.018,1)),.9,2,6))-2
grid('hills',-260,260,110,330,220,H,hillm)
# houses
tile=mat('tile',(.42,.10,.045),.8,.4,8,.3); wood=mat('wood',(.13,.05,.02),.6,.4,5); dark=mat('dark',(.02,.02,.025),.3,0); conc=mat('conc',(.5,.47,.42),.9,.2,3)
cols=[(.10,.42,.40),(.72,.40,.12),(.65,.25,.28),(.25,.42,.62),(.70,.62,.42),(.38,.52,.26)]
walls=[mat('wall%d'%i,c,.9,.16,1.8,.12) for i,c in enumerate(cols)]
def house(x,y,side,i):
    w=random.uniform(5.5,7);d=random.uniform(6,8);h=random.uniform(3,3.5); W=walls[i%6]; s=-side
    box(x,y,h/2,w,d,h,W); fx=x+s*w/2
    box(fx+s*.9,y,.2,1.8,d,.4,conc)
    box(fx+s*.03,y,1.45,.1,1.1,2.1,wood)
    for k in(-1,1):
        box(fx+s*.03,y+k*d*.3,1.9,.12,1.2,1.1,white); box(fx+s*.06,y+k*d*.3,1.9,.12,1,.9,dark)
        for q in range(4): box(fx+s*.13,y+k*d*.3-.36+q*.24,1.9,.03,.03,.9,wood,bev=0)
    for k in range(4): box(fx+s*1.65,y-d/2+.2+k*(d-.4)/3,1.45,.16,.16,2.2,white if i%2 else wood)
    if i%3!=1:
        # tiled gable roof made of corrugated rows
        ov=.5; rows=int((d+1)/.22)
        for sd in(-1,1):
            run=w/2+(2.2 if sd==s else ov); rise=1.7; n=8; v=[];f=[]
            for r in range(rows*4+1):
                yy=y-d/2-.5+r*.055
                for c in range(n*2+1):
                    t=c/(n*2); step=.05*((c%2))
                    v.append((x+sd*run*t,yy,h+rise*(1-t)+(-.35 if t==1 else 0)*0+.045*math.sin(r/4*2*math.pi)+step))
            m=n*2+1
            for r in range(rows*4):
                for c in range(m-1): a=r*m+c; f.append((a,a+1,a+m+1,a+m))
            mesh('roof',v,f,tile,True)
        for e in(-1,1): mesh('g',[(x-w/2,y+e*d/2,h),(x+w/2,y+e*d/2,h),(x,y+e*d/2,h+1.6)],[(0,1,2)],W)
    else:
        box(x,y,h+.1,w+.6,d+.6,.2,conc); 
        for e in(-1,1): box(x+e*(w/2),y,h+.5,.15,d,.7,W); box(x,y+e*d/2,h+.5,w,.15,.7,W)
        box(fx+s*.9,y,2.65,2,d,.12,conc)
        bpy.ops.mesh.primitive_cylinder_add(radius=.6,depth=1.2,location=(x,y+1,h+1.1)); bpy.context.object.data.materials.append(dark)
i=0
for side in(-1,1):
    y=3 if side<0 else 7
    while y<92: house(side*random.uniform(9.6,10.6),y,side,i); y+=random.uniform(9.5,12.5); i+=1
# coconut palms
trunk=mat('trunk',(.20,.14,.09),.95,.4,9,.5); leaf=mat('leaf',(.07,.17,.025),.45,.4,4,.1)
def frond():
    v=[];f=[];L=3.6
    for k in range(26):
        t=k/25; px=L*t; pz=.9*math.sin(t*1.9)-1.9*t*t; l=.95*math.sin(math.pi*min(1,t*.88+.12))**.7
        for sd in(-1,1):
            b=len(v); v+= [(px-.045,0,pz),(px+.045,0,pz),(px+.35*l,sd*l,pz-.42*l)]; f.append((b,b+1,b+2))
    return v,f
fv,ff=frond(); fm=bpy.data.meshes.new('fr'); fm.from_pydata(fv,[],ff); fm.materials.append(leaf)
def palm(x,y,h):
    lean=random.uniform(-.12,.12); a0=random.random()*6; v=[];f=[];n=14
    for k in range(n+1):
        t=k/n; r=.2-.08*t+(.02 if k%2 else 0)
        for q in range(8): v.append((x+lean*h*t*t+r*math.cos(q*math.pi/4),y+r*math.sin(q*math.pi/4),h*t))
    for k in range(n):
        for q in range(8): f.append((k*8+q,k*8+(q+1)%8,(k+1)*8+(q+1)%8,(k+1)*8+q))
    mesh('t',v,f,trunk,True)
    for k in range(20):
        o=bpy.data.objects.new('f',fm); C.objects.link(o); o.location=(x+lean*h,y,h); o.rotation_euler=(random.uniform(-.2,.2),random.uniform(-.55,.45),a0+k*2.4)
for k in range(34): sd=random.choice((-1,1)); palm(sd*random.uniform(14.5,32),random.uniform(2,105),random.uniform(7.5,12))
palm(-6.1,9,9.5); palm(6.3,27,9); palm(-6.3,33,10)
# scrub
bm=bpy.data.meshes.new('tuft'); v=[];f=[]
for k in range(60):
    a=random.random()*6.28;r=random.random()*.22;h=random.uniform(.12,.4);x=r*math.cos(a);y=r*math.sin(a);b=len(v)
    v+=[(x-.012,y,0),(x+.012,y,0),(x+random.uniform(-.12,.12),y+random.uniform(-.12,.12),h)];f.append((b,b+1,b+2))
bm.from_pydata(v,[],f); bm.materials.append(grass)
for k in range(1500):
    sd=random.choice((-1,1)); o=bpy.data.objects.new('u',bm); C.objects.link(o); o.location=(sd*random.choice((random.uniform(3.4,5.5),random.uniform(13,45))),random.uniform(-6,90)**1,0); o.rotation_euler[2]=random.random()*6; o.scale=[random.uniform(.6,1.5)]*3
# electric poles and wires
for sd in(-1,):
    P=list(range(-2,100,17))
    for y in P: box(4.6,y,3.6,.18,.18,7.2,conc); box(4.6,y,6.8,1.5,.09,.09,conc)
    for a,b in zip(P,P[1:]):
        for dx in(-.65,0,.65):
            c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=.012; s=c.splines.new('POLY'); s.points.add(12)
            for k in range(13): t=k/12; s.points[k].co=(4.6+dx,a+(b-a)*t,6.9-1.6*t*(1-t),1)
            o=bpy.data.objects.new('w',c); C.objects.link(o); c.materials.append(dark)
# bus (front faces camera)
blue=mat('blue',(.02,.12,.42),.25,.0); cream=mat('cream',(.78,.76,.66),.28,0); glass=mat('glass',(.015,.025,.03),.05,0); chrome=mat('chr',(.7,.7,.7),.2,0,metal=1); lamp=mat('lamp',(1,.9,.7),.2,0,emit=1.2); amber=mat('amb',(1,.35,.02),.3,0,emit=2); tyre=mat('tyre',(.015,.015,.015),.9,0); board=mat('board',(.01,.01,.01),.5,0); txt=mat('txt',(1,.55,.06),.4,0,emit=5)
E=bpy.data.objects.new('bus',None); C.objects.link(E); E.location=(1.5,13.5,0); E.rotation_euler[2]=math.radians(-5)
def B(*a,**k): return box(*a,parent=E,**k)
B(0,5,1.05,2.5,10,1.0,blue,bev=.12); B(0,5,1.62,2.52,10.02,.2,white,bev=.02); B(0,5,2.35,2.46,9.95,1.55,cream,bev=.2); B(0,5,3.13,2.3,9.6,.14,cream,bev=.06)
for sd in(-.56,.56): B(sd,-.0,2.15,1.05,.06,.95,glass,bev=.05)
B(0,-.0,2.86,1.9,.08,.3,board,bev=.02); B(0,-.02,2.15,2.3,.03,1.08,white,bev=.04)
for sd in(-.56,.56): B(sd,-.05,2.15,1.02,.03,.92,glass,bev=.04); B(sd,-.08,1.76,.7,.02,.025,dark,bev=0)
B(0,-.02,1.42,2.5,.06,.05,chrome,bev=0)
for k in range(8):
    for sd in(-1,1): B(sd*1.225,1.3+k*1.1,2.25,.04,.92,.72,glass,bev=.02)
B(0,-.03,1.12,1.3,.05,.42,dark,bev=.03)
for k in range(5): B(0,-.06,.96+k*.08,1.25,.03,.025,chrome,bev=0)
B(0,-.12,.55,2.45,.18,.24,chrome,bev=.05)
B(0,-.23,.56,.55,.02,.16,mat('np',(.75,.6,.05),.5,0),bev=0)
for sd in(-1,1):
    for z,r,m in((1.12,.17,lamp),(.84,.08,amber)):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=.1,rotation=(math.pi/2,0,0),location=(sd*.92,-.03,z)); o=bpy.context.object; o.data.materials.append(m); o.parent=E
    for yy in(1.7,7.6):
        bpy.ops.mesh.primitive_torus_add(major_radius=.36,minor_radius=.14,rotation=(0,math.pi/2,0),location=(sd*1.12,yy,.5)); o=bpy.context.object; o.data.materials.append(tyre); o.parent=E; bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_cylinder_add(radius=.27,depth=.2,rotation=(0,math.pi/2,0),location=(sd*1.12,yy,.5)); o=bpy.context.object; o.data.materials.append(chrome); o.parent=E
    B(sd*1.42,-.15,2.3,.16,.08,.42,dark,bev=.03); B(sd*1.32,-.1,2.52,.3,.03,.03,dark,bev=0)
# destination board is image text (Tamil needs shaping)
if True:
    m=bpy.data.materials.new('dest'); m.use_nodes=True; t=m.node_tree; im=t.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.join(HERE,'board_thevaram.png')); b=t.nodes['Principled BSDF']
    t.links.new(im.outputs[0],b.inputs['Emission Color']); t.links.new(im.outputs[0],b.inputs['Base Color']); b.inputs['Emission Strength'].default_value=3
    o=mesh('d',[(-.93,-.05,2.72),(.93,-.05,2.72),(.93,-.05,3.0),(-.93,-.05,3.0)],[(0,1,2,3)],m); uv=o.data.uv_layers.new(); 
    for k,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[k].uv=c
    o.parent=E
# sky, sun, haze
w=bpy.data.worlds.new('W'); S.world=w; w.use_nodes=True; t=w.node_tree; sk=t.nodes.new('ShaderNodeTexSky')
sk.sun_elevation=math.radians(17); sk.sun_rotation=math.radians(-62); sk.sun_disc=False
t.links.new(sk.outputs[0],t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value=.11
L=bpy.data.lights.new('sun','SUN'); L.energy=6.5; L.color=(1,.74,.46); L.angle=.012; o=bpy.data.objects.new('sun',L); C.objects.link(o); o.rotation_euler=(math.radians(57),0,math.radians(-32))
hz=bpy.data.materials.new('haze'); hz.use_nodes=True; t=hz.node_tree; t.nodes.clear(); vs=t.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value=.0013; vs.inputs['Anisotropy'].default_value=.5; vs.inputs['Color'].default_value=(1,.86,.7,1); ou=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(vs.outputs[0],ou.inputs['Volume'])
box(0,140,30,600,420,70,hz,bev=0)
cam=bpy.data.cameras.new('c'); cam.lens=40; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.dof.use_dof=True; cam.dof.focus_distance=18; cam.dof.aperture_fstop=1.6
o=bpy.data.objects.new('c',cam); C.objects.link(o); o.location=(-2.1,-4.5,1.5); d=Vector((.75,19,4.6))-o.location; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); S.camera=o
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SAMPLES; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=5; S.cycles.volume_bounces=0
S.render.resolution_x=1080; S.render.resolution_y=1920; S.render.resolution_percentage=PERCENT
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.2
S.render.filepath=os.path.abspath(OUT); S.render.use_persistent_data=True
t0=time.time(); bpy.ops.render.render(write_still=True); print('RENDER_SECONDS',round(time.time()-t0,1))
