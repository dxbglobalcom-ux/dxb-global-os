import bpy,math,random,sys,os,time
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
P=Path(__file__).parent
os.chdir(P)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
r=sc.render;r.engine='BLENDER_WORKBENCH';r.resolution_x=1280;r.resolution_y=720;r.resolution_percentage=100;r.fps=24
sc.frame_start=0;sc.frame_end=1079
sc.view_settings.view_transform='Standard'
sh=sc.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_specular_highlight=False
sc.display.render_aa='FXAA'
sc.world=bpy.data.worlds.new('Overcast');sc.world.color=(.24,.255,.28)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);return m
gray,light,dark,white,black,gold,blue,pink=[mat(n,c) for n,c in zip('gray light dark white black gold blue pink'.split(),[(.35,.37,.39),(.58,.6,.62),(.13,.15,.17),(.9,.91,.92),(.035,.045,.06),(.99,.57,.055),(.12,.48,.7),(.8,.24,.46)])]
cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Lens'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.clip_start=.018;cam.data.clip_end=1600
def key(obj,frame,loc=None,rot=None,scale=None):
 for prop,val in [('location',loc),('rotation_euler',rot),('scale',scale)]:
  if val is not None:setattr(obj,prop,val);obj.keyframe_insert(prop,frame=frame)
def aim(frame,eye,target,lens):
 key(cam,frame,eye,(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler());cam.data.lens=lens;cam.data.keyframe_insert('lens',frame=frame)
meshes={}
for shape,op in [('box',lambda:bpy.ops.mesh.primitive_cube_add(size=1)),('ball',lambda:bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8)),('rod',lambda:bpy.ops.mesh.primitive_cylinder_add(vertices=10,depth=1))]:
 op();o=bpy.context.object
 for m in bpy.data.materials:
  me=o.data.copy();me.materials.append(m);meshes[shape,m]=me
 bpy.data.objects.remove(o,do_unlink=True)
def obj(n,p,s,m):
 o=bpy.data.objects.new(n,meshes[n,m]);sc.collection.objects.link(o);o.location=p;o.scale=s;return o
def box(x,y,z,w,d,h,m):return obj('box',(x,y,z),(w,d,h),m)
def ball(x,y,z,r,m):return obj('ball',(x,y,z),(r,r,r),m)
def rod(a,b,r,m):
 a,b=Vector(a),Vector(b);o=obj('rod',(a+b)/2,(r,r,(b-a).length),m);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def ring(x,y,z,r,t,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=6,major_radius=r,minor_radius=t,location=(x,y,z),rotation=(pi/2,0,0));o=bpy.context.object;o.data.materials.append(m);return o
def label(s,x,y,z,size,m):
 c=bpy.data.curves.new('Type','FONT');c.body=s;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.extrude=.003;c.materials.append(m)
 o=bpy.data.objects.new(s,c);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.x=pi/2;return o
def lamp(x,y,z,s):
 box(x,y,z+.035*s,.52*s,.32*s,.07*s,gold);ring(x,y,z+.6*s,.48*s,.029*s,gold);rod((x,y,z),(x,y,z+.53*s),.026*s,gold);return ball(x,y,z+.6*s,.26*s,white)
def bot(x,y,z):
 for k in [-1,1]:
  box(x+k*.13,y,z+.45,.18,.24,.9,dark);box(x+k*.31,y,z+1.15,.135,.21,.6,light)
 box(x,y,z+1.16,.45,.28,.67,light);ball(x,y,z+1.7,.215,blue);box(x,y-.185,z+1.7,.28,.065,.09,black)
random.seed(37)
box(0,0,-45,1000,1000,1,gray)
for i in range(-10,6):
 for j in range(-3,12):
  if abs(i)<2 and j<2:continue
  h=random.uniform(14,72);box(i*28+random.uniform(-5,5),j*32+random.uniform(-6,6),-45+h/2,random.uniform(12,24),random.uniform(14,25),h,random.choice([gray,dark,light]))
box(0,14,-22.57,31,28,45,dark);box(0,14,34.06,31,28,14,dark)
for z in list(range(-42,0,4))+[30,34]:box(0,-.08,z,31,.2,.26,gray)
for x in [-15,15]:box(x,14,13.5,.65,28,27,dark)
label('DxB',0,-.22,38.5,4,white);label('G L O B A L',0,-.22,36,.94,gold)
for z in [0,9,18,27]:
 box(0,14,z-.245,30,28,.49,light)
 if z<27:
  for x in range(-14,15,4):box(x,27,z+4,.17,.22,9,dark)
  for x in [-11,-6,6,11]:box(x,13,z+8.38,.22,24,.12,white)
for f,eye,t,l in [(0,(62,-205,64),(0,10,9),43),(72,(43,-124,43),(0,8,14),39),(124,(23,-65,30),(0,8,16),33),(152,(11,-34,15),(0,7,10),30),(180,(3,-10,5),(0,10,4),26),(203,(1,-1,3.8),(0,12,3),23)]:aim(f,eye,t,l)
if 'test' in sys.argv:
 r.image_settings.file_format='JPEG';r.filepath=str(P/'test');sc.frame_end=11;bpy.ops.render.render(animation=True);quit()
for j in range(3):box(0,21+j,.15+j*.3,30,9-2*j,.3,gray)
for x in [-10,0,10]:
 box(x,21,1.72,7.8,1,.12,gray)
 for k in [-3.6,3.6]:box(x+k,21,1.3,.16,.9,.82,dark)
 if x:
  bot(x,20,.9);box(x,21,2.38,1.8,.12,1.06,black)
  bot(x,10,0);box(x,11,.8,4,1,.15,gray)
box(-2,12,.91,6,2,.17,white)
for x in [-4,0]:box(x,12,.45,.26,1.5,.9,gray)
core=lamp(-1.6,12,1,1.55)
key(core,252,scale=(.01,)*3);key(core,287,scale=(.403,)*3)
# Moving staff member crosses between design and software.
body=box(0,0,0,.39,.33,.72,light);head=ball(0,0,0,.21,blue)
legs=[box(0,0,0,.15,.16,.82,dark) for k in range(2)]
arms=[box(0,0,0,.13,.14,.62,light) for k in range(2)]
for f in range(176,321,4):
 x=4.8-(f-176)*.063; y=15.0; a=sin((f-176)*pi/12)*.51; bob=.045*cos((f-176)*pi/6)
 key(body,f,(x,y,1.14+bob));key(head,f,(x,y,1.72+bob))
 for i,k in enumerate([-1,1]):
  key(legs[i],f,(x+k*.41*sin(a),y+k*.105,.41*cos(a)),(0,k*a,0))
  key(arms[i],f,(x-k*.31*sin(a),y+k*.24,1.08+bob),(0,-k*a,0))

box(-3.7,12.6,1.8,2,.14,1.5,dark);ring(-3.7,12.5,1.9,.4,.021,white)
label('ORBIS',-3.7,12.49,1.31,.16,white)
bot(-4.9,11.4,0);bot(.3,12.5,0)
for x,name in [(-5,'DESIGN'),(4.6,'SOFTWARE')]:
 box(x,26.15,4,5.1,.12,1.12,dark);label(name,x,26,4,.72,white)
for x in [-.63,.63]:
 box(x,21,2.28,1.24,.08,.8,black)
 box(x,20.95,2.28,1.2,.03,.76,dark if x<0 else white)
 box(x,21,1.85,.1,.1,.28,black)
for i,s in enumerate(['function Orbis() {','   return (','     <article>','       <h1>Orbis</h1>','       <button>Add to cart</button>','     </article>','   )','}']):
 t=label(s,-1.17,20.92,2.56-i*.078,.058,blue if i%2 else white);t.data.align_x='LEFT'
 key(t,365+i*8,scale=(.001,)*3);key(t,373+i*8,scale=(1,)*3)
box(.34,20.91,2.28,.55,.02,.64,gray)
ring(.34,20.88,2.31,.21,.012,gold);ball(.34,20.88,2.29,.108,white);box(.34,20.86,2.07,.23,.02,.026,gold)
label('Orbis',.91,20.89,2.47,.16,black);label('249 EUR',.91,20.89,2.3,.072,dark)
for ob in [box(.92,20.9,2.11,.48,.015,.12,blue),label('Add to cart',.92,20.88,2.11,.072,white)]:
 v=ob.scale.copy();key(ob,449,scale=(0,0,0));key(ob,461,scale=v)
lamp(1.7,21,1.78,.53)
box(0,20,1.43,.68,.64,.14,dark);box(0,19.69,1.75,.65,.1,.7,dark)
box(0,20,1.84,.49,.3,.76,light);ball(0,20.03,2.42,.23,blue)
box(0,20.61,1.81,.76,.26,.055,black)
for k in [-1,1]:
 rod((.27*k,20,2.1),(.38*k,20.18,1.8),.085,gray)
 rod((.38*k,20.18,1.8),(.2*k,20.58,1.87),.07,light)
 o=box(.2*k,20.58,1.87,.18,.17,.08,blue)
 for f in range(356,505,3):key(o,f,loc=(.2*k+.045*sin(f*.27),20.59,1.88+.028*k*cos(f)))
for f,eye,t,l in [(232,(1,3,3.2),(-1,13,2),24),(265,(0,7.7,2.55),(-2,12,1.8),29),(311,(-.8,9.3,2.08),(-2.2,12,1.78),30),(333,(1,10.6,2.45),(-.2,14,2),26),(361,(2.3,14,3.5),(0,21,2.16),29),(390,(2.48,17.4,3.43),(0,20.8,2.12),31),(420,(1.86,18.87,3.12),(.05,20.85,2.2),26),(467,(1.34,19.78,2.65),(.46,20.91,2.27),26),(503,(.9,19.6,2.42),(.59,20.9,2.27),33)]:aim(f,eye,t,l)
for f,tag in [(0,'Approach'),(190,'Loft'),(249,'Design'),(349,'Software'),(504,'Studio'),(672,'Commerce'),(808,'Bedroom'),(890,'Notification'),(984,'Brand')]:sc.timeline_markers.new(tag,frame=f)
for src in ['floors.py','dawn.py']:exec(Path(src).read_text())
r.image_settings.file_format='JPEG';r.image_settings.quality=97;r.filepath=str(P/'frames')+'/'
sc.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=str(P/'C4.blend'))
bpy.ops.render.render(animation=True)
