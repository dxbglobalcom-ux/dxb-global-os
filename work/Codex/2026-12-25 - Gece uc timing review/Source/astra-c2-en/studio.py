# Film stage: satin brass halo on a sweep. A tracked camera travels in foreground.
z=Z(10)
pr=[(5.52,0)]+[(10.65+1.65*math.sin(a),1.65*(1-math.cos(a))) for a in [math.pi*i/32 for i in range(17)]]+[(12.3,9)]
cyc=mesh('sweep',[(x,y,z+.015+q) for y,q in pr for x in [-18,18]],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)],mat('sweep',(.29,.17,.104),.7))
for q in cyc.data.polygons:q.use_smooth=True
rod(0,8.87,z+.03,.84,.89,mat('plinth',(.34,.26,.21),.61));rod(0,8.87,z+.91,.845,.026,gold)
rod(0,8.87,z+.94,.46,.115,gold);rod(0,8.87,z+1.05,.09,.13,gold);rod(0,8.87,z+1.17,.017,.47,gold)
bpy.ops.mesh.primitive_torus_add(major_radius=.832,minor_radius=.041,major_segments=100,minor_segments=20,location=(0,8.87,z+2.005),rotation=(math.pi/2,0,0));halo=bpy.context.object;halo.data.materials.append(gold)
for pp in halo.data.polygons:pp.use_smooth=True
bulb=mat('opal',(1,.662,.312),.22,emit=1.0);orb=solid('orb',0,8.87,z+2.005,man.ball(.423,.423,.423,44),bulb);orb.scale=(.423,.423,1)
key(bulb.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',[(15.05,.04),(15.66,6.2),(16.21,4.5)])
l=lamp('POINT',(0,8.84,z+2.005),130,WARM,.45,shadow=False)
key(l.data,'energy',[(15.05,2),(15.66,210),(16.21,155)])
# Two tracking softboxes on independent linear ceiling motors.
for s in [-1,1]:
    def moving(name):
        e=bpy.data.objects.new(name,None);C.objects.link(e);return e
    carriage=moving('focus')
    key(carriage,'location',[(14.5,(s*2.85,8.33,z+3.1)),(16.02,(s*1.65,7.99,z+3.1)),(18.41,(s*2.71,7.78,z+3.1))])
    box(s*2.2,8.1,z+4.19,2.4,.22,.11,steel)
    box(s*2.2,7.971,z+4.17,2.4,.028,.034,line)
    rod(0,0,.24,.046,.83,steel).parent=carriage
    bevel(box(0,0,.92,.3,.28,.14,DARK)).parent=carriage
    gimbal=moving('gimbal');gimbal.parent=carriage
    key(gimbal,'rotation_euler',[(14.5,(-.08,0,-s*.85)),(16.0,(-.47,0,-s*1.066)),(18.41,(-.31,0,-s*1.29))])
    bevel(box(0,0,-.53,.81,.19,1.02,DARK),.052).parent=gimbal
    bevel(box(0,.098,-.49,.77,.024,.95,mat('diffuser',(1,.90,.70),emit=3.0)),.019).parent=gimbal
    for u in [-1,1]:box(u*.388,0,-.5,.018,.2,.91,gold).parent=gimbal
    light=lamp('AREA',(0,.136,0),360,WARM if s>0 else COOL,.79,(0,1,0),True,.83);light.parent=gimbal
    key(light.data,'energy',[(14.7,66),(15.4,290 if s>0 else 135),(17.65,180 if s>0 else 270)])
# A motorised head on a low rail. The interior camera shoots the real moving product view.
body=bpy.data.objects.new('rail-base',None);C.objects.link(body)
key(body,'location',[(14.0,(-1.88,6.6,z)),(17.94,(1.89,6.6,z))],inter='LINEAR')
head=bpy.data.objects.new('tracking-head',None);C.objects.link(head);head.parent=body;head.location=(0,0,1.0)
target=bpy.data.objects.new('optic',None);C.objects.link(target);target.location=(0,8.87,z+1.88)
tc=head.constraints.new('TRACK_TO');tc.target=target;tc.track_axis='TRACK_Y';tc.up_axis='UP_Z'
for y in [6.43,6.77]:
    box(0,y,z+.064,5.75,.075,.09,steel)
    box(0,y-.045,z+.064,5.71,.016,.027,line)
for i in range(-10,11):box(.277*i,6.6,z+.019,.13,.61,.039,DARK)
for dims,m,q in [((0,0,.16,.66,.54,.11),DARK,body),((0,0,.28,.25,.25,.50),steel,body),((0,0,.70,.38,.3,.19),DARK,body),((0,0,-.15,.42,.55,.3),DARK,head),((0,0,.16,.25,.07,.07),gold,head),((0,-.2,.23,.47,.12,.27),DARK,head),((.159,-.283,.06,.05,.028,.049),mat('red',(1,.055,.021),emit=5),head)]:
    bevel(box(*dims,m),.024).parent=q
for i in range(5):
    q=rod(0,.232+i*.056,0,.122+.008*(i%2),.052,gold if i==3 else DARK);q.rotation_euler.x=-math.pi/2;q.parent=head
if SET=='feed':
    cam=bpy.data.objects.new('product-cam',bpy.data.cameras.new('product'));C.objects.link(cam);sc.camera=cam;cam.parent=head;cam.location=(0,.555,0)
    cam.rotation_euler.x=math.pi/2;cam.data.lens=18.0;cam.data.clip_start=.035
    key(cam.data,'lens',[(14.15,18),(15.89,15),(17.3,17),(18.6,21)])
