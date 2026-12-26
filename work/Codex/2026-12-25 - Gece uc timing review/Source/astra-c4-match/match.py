from pathlib import Path
import sys,os,time
sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
src=HERE.parent/'opus-c4'/'tower.py'
__file__=str(src)
os.chdir(src.parent)
exec(compile(src.read_text().split('t0 = time.time()')[0],str(src),'exec'))
r.engine='BLENDER_WORKBENCH';r.use_motion_blur=False;r.image_settings.file_format='JPEG';r.image_settings.quality=97
sc.view_settings.look='None';sc.view_settings.view_transform='Standard';sc.view_settings.exposure=0
s=sc.display.shading;s.light='STUDIO';s.color_type='TEXTURE';s.show_specular_highlight=False
sc.display.render_aa='FXAA';sc.world.color=(.15,.16,.18)
sc.world.use_nodes=False
print('OBJECTS',len(sc.objects),flush=True)
for m in bpy.data.materials:
 n=m.name.lower()
 if m.node_tree:
  for t in m.node_tree.nodes:
   if t.type=='TEX_IMAGE':m.node_tree.nodes.active=t
 v=.37
 b=m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
 if b:v=.12+.65*max(b.inputs['Base Color'].default_value[:3])**.72
 c=(v,v,v)
 if n in ('ice','name','ribbon','cove') or n.endswith(('land light','opal','warm line','cool line')):c=(.94,.94,.94)
 if n in ('flame','brass','c4 brass','c4 route','c4 comet') or 'orbis' in n:c=(.98,.54,.055)
 if 'night sea' in n:c=(.085,.25,.42)
 if 'porcelain' in n or 'shell' in n:c=(.35,.67,.87)
 if n in ('l0','l1','l2','l3'):c=(.32,)*3
 if n=='atelier | nacre':c=(.25,.55,.74)
 if n in ('c4 city name','ivory','c4 warm panel','c4 land light','orb a','orb b','orb rising'):c=(1,1,1)
 if n in ('c4 graphite','anodized','tint','c4 charcoal felt','atelier | onyx'):c=(.055,)*3
 if n in ('city','c4 midnight stone'):c=(.19,)*3
 if n=='brass rising':c=(1,.52,.025)
 if n=='c4 drawn light':c=(.02,.58,1)
 if n=='c4 axis light':c=(1,.36,.02)
 if n=='c4 pale stone':c=(.52,)*3
 if n=='c4 honed stone':c=(.75,)*3
 if n=='c4 night sea':
  for k,v_ in [(0,(.12,.28,.44)),(671,(.12,.28,.44)),(672,(1,1,1)),(680,(1,1,1)),(706,(.05,.2,.34))]:
   m.diffuse_color=(*v_,1);m.keyframe_insert('diffuse_color',frame=k)
 if n=='city':c=(.122,.13,.14)
 if n in ('l0','l1','l2','l3'):c=(.21,)*3
 if n in ('tint','umber','anodized'):c=(.029,)*3
 if n=='c4 champagne satin':c=(.42,)*3
 if n=='c4 walnut':c=(.25,)*3
 if n=='c4 pale stone':c=(.68,)*3
 m.diffuse_color=(*c,1)
print('MATS',','.join(m.name for m in bpy.data.materials),flush=True)
cam.data.dof.use_dof=False
log=(OUT/f'camera-{frames[0]}.txt').open('w')
if 200<=frames[0]<352:
 # Workbench does not run the shader that assembles the lamp from bottom to top.
 bpy.ops.mesh.primitive_cube_add(size=2,location=(AX,13,AZ+5));mask=bpy.context.object;mask.hide_render=True
 mask.scale=(2,2,4)
 for f_,z_ in [(0,AZ),(268,AZ+.9),(306,AZ+2.62)]:
  mask.location.z=z_+4;mask.keyframe_insert('location',index=2,frame=f_)
 for ob in list(sc.objects):
  if ob.type=='MESH' and ob.active_material and ob.active_material.name in ['brass rising','orb rising']:
   md=ob.modifiers.new('Rise','BOOLEAN');md.operation='DIFFERENCE';md.object=mask;md.solver='EXACT'
for f in frames:
 p=camera(f)
 cam.location=p[:3];cam.rotation_euler=(Vector(p[3:6])-Vector(p[:3])).to_track_quat('-Z','Y').to_euler('XYZ',cam.rotation_euler)
 cam.data.lens=p[6]
 cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f);cam.data.keyframe_insert('lens',frame=f)
def update(scene,*args):
 f=scene.frame_current
 for im,file in refresh:
  fn=str(file(f))
  if bpy.path.abspath(im.filepath)!=fn and Path(fn).exists():im.filepath=fn;im.reload()
def verify(scene,depsgraph):
 if not depsgraph:return
 cam=scene.camera.evaluated_get(depsgraph)
 f=scene.frame_current;p=camera(f)
 err=(cam.matrix_world.translation-Vector(p[:3])).length
 ang=(cam.matrix_world.to_quaternion()@Vector((0,0,-1))).angle(Vector(p[3:6])-Vector(p[:3]))
 print(f,*p,err,ang,abs(cam.data.lens-p[6]),file=log,flush=True)
 if f%48==0 and heat()>=74:
  while heat()>65:time.sleep(3)
sc.frame_start=frames[0];sc.frame_end=frames[-1]
r.filepath=str(OUT)+'/'
bpy.app.handlers.frame_change_pre.append(update)
bpy.app.handlers.frame_change_post.append(verify)
bpy.ops.render.render(animation=True)
log.close()
