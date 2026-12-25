import bpy,math,sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=int(sys.argv[-1]); S.cycles.use_denoising=True
S.cycles.transmission_bounces=16; S.cycles.max_bounces=24; S.cycles.transparent_max_bounces=16
S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=1024
S.view_settings.view_transform='Standard'; S.view_settings.exposure=-.25
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
def squircle(r,n=4.6,N=160):
  o=[]
  for i in range(N):
    t=2*math.pi*i/N;c,s=math.cos(t),math.sin(t)
    o.append((r*math.copysign(abs(c)**(2/n),c),r*math.copysign(abs(s)**(2/n),s)))
  return o
def solid(name,pts,z,h,bev,mat,seg=10):
  cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
  sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
  for p,(x,y) in zip(sp.points,pts): p.co=(x,y,0,1)
  sp.use_cyclic_u=True;cu.extrude=h/2;cu.bevel_depth=bev;cu.bevel_resolution=seg;cu.offset=-bev
  o=bpy.data.objects.new(name,cu);S.collection.objects.link(o);o.location.z=z;o.data.materials.append(mat)
  return o
def rounded(pts,r,n=12):
  o=[];L=len(pts)
  for i in range(L):
    p,a,b=Vector(pts[i]),Vector(pts[i-1]),Vector(pts[(i+1)%L])
    u=(a-p).normalized();v=(b-p).normalized();ang=u.angle(v);d=r/math.tan(ang/2)
    A=p+u*d;B=p+v*d
    for k in range(n+1):
      t=k/n;q=(1-t)**2*A+2*t*(1-t)*p+t*t*B;o.append(tuple(q))
  return o
def mat(name,f):
  m=bpy.data.materials.new(name);m.use_nodes=True;f(m.node_tree,m.node_tree.nodes['Principled BSDF']);return m
def body(t,b):
  tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');g=t.nodes.new('ShaderNodeTexGradient');r=t.nodes.new('ShaderNodeValToRGB')
  mp.inputs['Rotation'].default_value=(0,0,math.radians(-55));mp.inputs['Location'].default_value=(.5,0,0);mp.inputs['Scale'].default_value=(.36,.36,.36)
  t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],g.inputs[0]);t.links.new(g.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color'])
  e=r.color_ramp.elements;e[0].position=.08;e[0].color=(0,.62,.55,1);e[1].position=.95;e[1].color=(.05,.015,.38,1);x=e.new(.5);x.color=(.0,.16,.62,1)
  b.inputs['Roughness'].default_value=.22;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.03
def glass(t,b):
  b.inputs['Base Color'].default_value=(1,.97,.95,1);b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=.06;b.inputs['IOR'].default_value=1.42
def pearl(t,b):
  b.inputs['Base Color'].default_value=(1,.56,.10,1);b.inputs['Metallic'].default_value=.55;b.inputs['Roughness'].default_value=.2;b.inputs['Coat Weight'].default_value=1
  b.inputs['Emission Color'].default_value=(1,.5,.08,1);b.inputs['Emission Strength'].default_value=.55
MB,MG,MP=mat('b',body),mat('g',glass),mat('p',pearl)
solid('body',squircle(1.45),0,.34,.13,MB,16)
N=96;solid('disc',[(1.16*math.cos(2*math.pi*i/N),1.16*math.sin(2*math.pi*i/N)) for i in range(N)],.42,.12,.08,MG,14)
# play mark whose right side breaks into sound bars
solid('play',rounded([(-.74,.6),(-.74,-.6),(.2,0)],.13),.72,.12,.05,MP,10)
for x,h in((.32,.30),(.56,.56),(.80,.24)):
  w=.078;solid('bar',rounded([(x-w,h),(x-w,-h),(x+w,-h),(x+w,h)],.074),.72,.12,.035,MP,10)
def area(loc,size,e,col):
  l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;l.color=col;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=loc
  o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-2.5,3.2,4.5),2.2,330,(1,.97,.93));area((3.5,-1.5,3),2,120,(.6,.8,1));area((0,-4,2.5),3,90,(.6,1,.95))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.45
c=bpy.data.cameras.new('c');c.lens=78;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);co.location=(0,-2.0,7.4)
co.rotation_euler=(Vector((0,0,.2))-co.location).to_track_quat('-Z','Y').to_euler();S.camera=co
S.render.filepath='/tmp/fy/icon/i.png';bpy.ops.render.render(write_still=True)
