exec((P/'room.py').read_text())
from mathutils import Euler
# Keep the original customer, camera side, wrist and bed. Rig the close-up grip to that wrist.
for q in (ph,pg):
    q.animation_data_clear();q.hide_render=True
for child in G.j['wrR'].children:
    if child.type=='MESH':child.animation_data_clear();child.hide_render=True
sc.frame_set(650)
for part in ['chest','elR','shR','head']:
    obj=G.j[part];rot=obj.rotation_euler.copy();obj.animation_data_clear();obj.rotation_euler=rot
grip=bpy.data.objects.new('Right hand',None);C.objects.link(grip);grip.parent=G.j['wrR'];grip.location=ph.location.copy()
ww=G.j['wrR'].matrix_world.to_quaternion().inverted()
for f,turn,pitch,roll in [(650,67,9,-1.7),(666,68.7,10.75,-.53),(691,68.3,10.7,.1),(720,68.6,10.8,-.25),(743,68.35,10.55,.09)]:
    grip.rotation_euler=(ww@Euler((math.radians(pitch),math.radians(roll),math.radians(turn)),'XYZ').to_quaternion()).to_euler()
    grip.keyframe_insert('rotation_euler',frame=f)
sc.frame_set(650);bpy.context.view_layer.update()
print('Wrist',grip.matrix_world.inverted()@G.j['wrR'].matrix_world.translation,'Device',grip.matrix_world.translation,'eyes',G.j['head'].matrix_world.translation,flush=True)
rim=mat('satin',(.42,.23,.09),.31,metal=.72);shell=mat('glass',(.007,.009,.012),.12,.0,.22)
# Round corners integrated into the 3D body and screen mesh.
def outline(w,h,r):
    pts=[]
    for j,(x,z) in enumerate([(w/2-r,h/2-r),(-w/2+r,h/2-r),(-w/2+r,-h/2+r),(w/2-r,-h/2+r)]):
        for i in range(17):
            t=(j+i/16)*math.pi/2;pts.append((-x-r*math.cos(t),z+r*math.sin(t)))
    return pts
def body(w,h,r,d,y,m):
    pts=outline(w,h,r);nn=len(pts)
    v=[(x,y+o,z) for o in (-d/2,d/2) for x,z in pts]
    faces=[tuple(range(nn-1,-1,-1)),tuple(range(nn,nn*2))]+[(i,(i+1)%nn,(i+1)%nn+nn,i+nn) for i in range(nn)]
    q=bevel(mesh('Rim',v,faces,m),min(.00063,d*.23));q.parent=grip;return q
body(.08625,.168,.012,.010,0,rim);body(.08525,.167,.0118,.0022,.0057,shell)
for side,at,h in [(-1,.018,.024),(1,.032,.016),(1,.009,.016)]:
    q=bevel(box(.0433*side,.0003,at,.0018,.004,h,rim),.00055);q.parent=grip
m=bpy.data.materials.new('Notification');m.use_nodes=True;nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(P/'art/message.png'))
e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=1.65;nt.links.new(t.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0])
sw=.07955;sh=.16225;pts=outline(sw,sh,.0098);q=mesh('Notification',[(x,.00689,z) for x,z in pts],[tuple(range(len(pts)))],m);q.parent=grip;uv=q.data.uv_layers.new()
for i,(x,z) in enumerate(pts):uv.data[i].uv=(.5-x/sw,.5+z/sh)
skin=mat('hands',(.52,.30,.19),.58)
def link(a,b,rad,sy=1):
    a=Vector(a);b=Vector(b);v=b-a
    q=bpy.data.objects.new('grip',man.lathe('hand',man.ball(1,1,v.length/2+rad*.76,22),skin,rad,rad*sy,28));C.objects.link(q)
    q.parent=grip;q.location=(a+b)/2;q.rotation_euler=v.to_track_quat('Z','Y').to_euler()
wrist=grip.matrix_world.inverted()@G.j['wrR'].matrix_world.translation
link(wrist,(-.047,.005,-.059),.026,.85);link((-.026,-.027,-.064),(-.029,-.028,-.015),.025,.68)
link((-.049,-.016,-.058),(-.053,-.008,-.037),.013)
thumb_profile=[(.012,.0006),(.0115,.0031),(.0102,.0052),(.008,.0071),(.004,.0092),(.000,.0098),(-.008,.0101),(-.012,.0095),(-.014,.0095),(-.019,.0101),(-.026,.0112),(-.032,.0126),(-.042,.0157),(-.050,.0175),(-.059,.016),(-.070,.006),(-.073,.001)]
digit=bpy.data.objects.new('Thumb',man.lathe('thumb',thumb_profile,skin,1,.91,48));C.objects.link(digit);digit.parent=grip;digit.location=(-.049,.011,.002);digit.rotation_euler=(-.32,.075,0)
nail=bpy.data.objects.new('Nail',man.lathe('nail',man.ball(1,1,.0076),mat('nail',(.65,.39,.25),.38),.0062,.0019,28));C.objects.link(nail);nail.parent=digit;nail.location=(.001,.0074,.0002);nail.rotation_euler=(.07,0,-.17)
for i in range(4):
    z=.009-i*.019;tip=.0455-i*.00038
    link((-.03,-.019,z-.014),(.009,-.017,z),.0105)
    link((.008,-.017,z),(tip,-.014,z+.001),.00865)
    link((tip,-.014,z+.001),(tip+.003,-.001,z+.001),.00858)
# Daylight and distant wall beyond the foot of the bed.
box(2.4,.4,0,.13,7.6,3,mat('cream',(.6,.46,.32),.86))
box(2.18,1.52,.23,.5,1.96,.52,mat('coffee',(.165,.062,.025),.46))
for i in range(13):box(2.225,1.65+i*.093,0,.075,.039,3,bronze)
for s in [-1,1]:
    lamp('AREA',(1.26,1+s*1.04,1.64),7,(1,.72,.48),1,(2.3,1+s*.33,1.2),False)
cam.animation_data_clear();cam.data.animation_data_clear();aim.animation_data_clear()
cam.data.clip_start=.004;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=13;cam.data.dof.aperture_blades=8
cam.data.dof.aperture_ratio=1.0
for f in range(650,744):
    sc.frame_set(f);bpy.context.view_layer.update();M=grip.matrix_world.copy()
    u=(f-650)/93;t=min(1,(f-650)/30);mix=1-(1-t)**3
    target=M@Vector((.008*(1-mix),.00689,.009*(1-mix)))
    cam.location=M@Vector((-.069*(1-mix)+.003,.39-.166*mix-.007*u,.08*(1-mix)+.001))
    aim.location=target;cam.data.lens=37+23*mix+u;cam.data.dof.focus_distance=(cam.location-target).length
    cam.keyframe_insert('location',frame=f);aim.keyframe_insert('location',frame=f);cam.data.keyframe_insert('lens',frame=f);cam.data.dof.keyframe_insert('focus_distance',frame=f)
