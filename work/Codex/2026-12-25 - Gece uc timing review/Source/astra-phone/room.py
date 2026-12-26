# A private home at dawn.
a0,a1=24.83,26.50;mid=616/24
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; bg = sc.world.node_tree.nodes['Background']
for t, c, s in ((a0, (.012, .028, .080), 1.0), (mid, (.22, .13, .19), 1.0), (a1, (.78, .33, .11), 1.0)): bg.inputs[0].default_value = (*c, 1); bg.inputs[0].keyframe_insert('default_value', frame=t * 24)
box(0, 1, -.1, 8, 7, .1, mat('wood', (.22, .15, .10), .4)); W2 = mat('roomw', (.34, .33, .33), .85); boxes('walls', [(-3.4, 1, 0, .15, 7, 3), (3.2, 2.9, 0, 1.2, .15, 3), (-2.75, 2.9, 0, 1.3, .15, 3), (0, 2.9, 0, 6.6, .15, .62), (0, 2.9, 2.75, 6.6, .15, .3)], W2); boxes('frame', [(x, 2.85, .62, .07, .10, 2.13) for x in (-2.1, .25, 2.6)] + [(.25, 2.85, .60, 4.7, .14, .06), (.25, 2.85, 2.72, 4.7, .10, .07)], DARK)
cur = [(-2.35 + .11 * i, 2.62 + .05 * (i % 2), .05, .10, .10, 2.8) for i in range(7)]; boxes('curtain', cur, mat('curt', (.40, .41, .44), .9))
# outside: the far city behind the window
def glow(name, K, st):
    m = mat(name, K[0][1], emit=st); e = m.node_tree.nodes['Principled BSDF']; e.inputs['Base Color'].default_value = (0, 0, 0, 1)
    for t, c in K: e.inputs['Emission Color'].default_value = (*c, 1); e.inputs['Emission Color'].keyframe_insert('default_value', frame=t * 24)
    return m
for k, (d, c0, c1) in enumerate([(240, (.016, .030, .070), (.42, .26, .20)), (170, (.010, .020, .050), (.27, .17, .15)), (120, (.006, .012, .030), (.14, .095, .10))]): boxes('far', [(-150 + i * 9 + R.uniform(-3, 3), d, -60, R.uniform(6, 10), 6, 60 + R.uniform(-4, 9) * (d / 160)) for i in range(48)], glow(f'far{k}', [(a0, c0), (a1, c1)], 1))
sun = glow('sund', [(a0, (.0, .0, .0)), (mid, (.25, .10, .03)), (a1, (1, .72, .36))], 14); o = bpy.data.objects.new('sun', bpy.data.meshes.new('s')); bpy.ops.mesh.primitive_uv_sphere_add(radius=7, location=(38, 260, -12)); o = bpy.context.object; o.data.materials.append(sun); key(o, 'location', [(a0, (38, 260, -18)), (plan.MARK + .5, (38, 260, 30))], inter='LINEAR')
# bed
LIN, QU = mat('linen', (.72, .72, .73), .9), mat('quilt', (.18, .24, .33), .95)
def soft(x, y, z, a, b, c, m, bev=.08, rot=(0, 0, 0)):
    o = box(0, 0, -c / 2, a, b, c, m); o.location = (x, y, z + c / 2); o.rotation_euler = [math.radians(q) for q in rot]; q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 5; q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2; [setattr(f, 'use_smooth', True) for f in o.data.polygons]; return o
soft(-.35, 1.1, .16, 2.3, 1.9, .16, DARK, .03); soft(-.35, 1.1, .30, 2.2, 1.85, .26, LIN); soft(-1.62, 1.1, .12, .16, 2.1, 1.15, mat('hb', (.24, .25, .28), .9), .05); soft(-1.22, .82, .52, .46, .74, .17, LIN, .09, (0, -16, 0)); soft(-1.22, 1.62, .52, .46, .70, .17, LIN, .09, (0, -16, 0))
box(-1.35, -.32, 0, .5, .42, .50, mat('night', (.30, .20, .13), .5)); box(-1.38, -.28, .50, .13, .13, .02, DARK); box(-1.38, -.28, .52, .03, .03, .22, DARK); bpy.ops.mesh.primitive_cone_add(radius1=.13, radius2=.09, depth=.18, location=(-1.38, -.28, .82)); bpy.context.object.data.materials.append(mat('shade', (.5, .48, .44), .8))
NAVY = (.020, .035, .085); K = dict(h=1.84, top=NAVY, legs=(.07, .07, .08), skin=(.62, .45, .36), hair=(.045, .028, .02))
def family(m): return [o for o in C.objects if o.name in {q.name for e in m.j.values() for q in [e] + list(e.children)}]
def only(m, a, b):
    for e in m.j.values():
        for o in e.children:
            if o.type == 'MESH': show(o, a, b)
# asleep: on his back, head on the pillow. Body axes in the room: up the body = -X (towards the headboard), face = +Z, his left = +Y or -Y by the cross product
from mathutils import Matrix
def lay(m, loc, up, face):
    up, face = Vector(up).normalized(), Vector(face).normalized(); y = -face; x = y.cross(up); M = Matrix((x, y, up)).transposed(); q = m.j['root']; q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = M.to_quaternion(); q.location = loc
S = Man((0, 0, 0), 0, **K); lay(S, (.49, .82, .728), (-1, 0, .02), (0, 0, 1)); S.pose(None, spine=(1, 0, 0), chest=(1, 0, 0), neck=(4, 0, 0), head=(6, 0, -25), shL=(8, -8, 0), elL=(-12, 0, 5), shR=(4, 13, 0), elR=(-8, 0, 0))
for f in range(0, 13): t = plan.ROOM + f * .75; k = f % 2; S.pose(t, chest=(2 - 1.6 * k, 0, 0))       # slow breath
only(S, 0, mid)
q1 = soft(.19, .95, .63, 1.87, 1.77, .23, QU, .10); show(q1, 0, mid)
# awake: sitting against the headboard, phone in his right hand, the good news on it
G = Man((-1.05, .82, -.44), 90, **K); G.j['pelvis'].location.z = .95 * 1.84 / 1.8 + .10
G.pose(None, spine=(-9, 0, 0), chest=(-4, 0, 0), hipL=(-74, 0, 6), hipR=(-70, 0, -8), knL=(18, 0, 0), knR=(26, 0, 0), shL=(-8, -8, 0), elL=(-43, 0, 6))
t = mid; G.pose(t, shR=(-30, 8, 0), elR=(-62, 0, -10), head=(14, 0, 4)); G.pose(plan.DAWN[1] + .5, shR=(-46, 6, 0), elR=(-78, 0, -6), head=(17, 0, -6)); G.pose(plan.MARK - .9, shR=(-46, 6, 0), elR=(-79, 0, -6), head=(12, 0, -8)); G.pose(plan.MARK, shR=(-42, 6, 0), elR=(-70, 0, -6), head=(2, 0, -22), chest=(-1, 0, -4))
only(G, mid, 99); ph = box(0, 0, -.075, .075, .010, .15, DARK); ph.parent = G.j['wrR']; ph.location = (.0, -.045, -.10); ph.rotation_euler = (math.radians(-20), 0, 0); pg = box(0, 0, -.068, .066, .004, .136, mat('phs', (.75, .85, 1), emit=3)); pg.parent = G.j['wrR']; pg.location = (0, -.037, -.10); pg.rotation_euler = (math.radians(-20), 0, 0)
for o in (ph, pg): show(o, mid, 99)
q2 = soft(.11, .95, .61, 1.96, 1.77, .26, QU, .10); show(q2, mid, 99)
# light: moon through the window, then the sun
mo = lamp('AREA', (.6, 2.75, 1.75), 1, (.38, .55, 1), 3.6, aim=(-.4, .6, .6), sy=1.9); mo.data.energy = 60
for t, e, c in ((a0, 55, (.36, .54, 1)), (mid, 60, (.75, .55, .60)), (a1, 210, (1, .70, .42))): mo.data.energy = e; mo.data.color = c; mo.data.keyframe_insert('energy', frame=t * 24); mo.data.keyframe_insert('color', frame=t * 24)
su = lamp('SUN', (0, 9, 4), 0, (1, .62, .30), 1, aim=(-1.2, 0, 0)); su.data.angle = .02
for t, e in ((a0, 0), (mid, .4), (a1, 5.5)): su.data.energy = e; su.data.keyframe_insert('energy', frame=t * 24)
fi = lamp('AREA', (1.2, -2.2, 2.2), 14, (.55, .68, 1), 2.5, aim=(-.6, .8, .7))
for t, e, c in ((a0, 34, (.45, .60, 1)), (a1, 60, (1, .86, .70))): fi.data.energy = e; fi.data.color = c; fi.data.keyframe_insert('energy', frame=t * 24); fi.data.keyframe_insert('color', frame=t * 24)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); sc.camera = cam; cam.data.lens = 34; cam.data.clip_start = .05; cam.data.clip_end = 3000; aim = bpy.data.objects.new('aim', None); C.objects.link(aim); tc = cam.constraints.new('TRACK_TO'); tc.target = aim; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
RANGE = (round(plan.ROOM * 24), round(plan.MARK * 24) - 1)
# Veneer, reveal and fabric details, articulated head and a reading practical.
bronze=mat('satin',(.42,.23,.09),.31,metal=.72)
for j in range(10):
    rod(-2.01+.059*j,2.50+.06*math.cos(j*2.7),.02,.051,2.82,mat('silk',(.39,.32,.25),.8))
box(-1.35,-.32,.41,.53,.45,.016,bronze)
for j in range(6):
    soft(-1.512,.24+j*.337,.52,.085,.316,.704,mat('head',(.23,.13,.09),.88),.035)
for j in range(2):
    soft(-1.18,1.42+j*.23,.696,.24,.68,.466,mat('cushion'+str(j),[(.23,.29,.31),(.32,.23,.15)][j]),.089,(0,-22,0))
for s in (S,G):
    for j in [-1,1]:
        detail=bpy.data.objects.new('Ear',man.lathe('Ear',man.ball(1,1,.022),mat('ear',(.58,.395,.27)),.008,.014,14));C.objects.link(detail);detail.parent=s.j['head'];detail.location=(j*.078,-.01,.077)
        for k,r,h,d,m in [('brow',.018,.003,.121,DARK),('lid',.014,.002 if s==S else .004,.099,DARK)]:
            q=bpy.data.objects.new(k,man.lathe(k,man.ball(1,1,h),m,r,.004,16));C.objects.link(q);q.parent=s.j['head'];q.location=(j*.031,-.100 if k=='lid' else -.095,d)
    q=bpy.data.objects.new('beard',man.lathe('beard',[(.052,.063),(.028,.07),(.001,.063),(-.029,.045),(-.042,.016)],mat('stubble',(.052,.031,.023)),1,1.28,30));C.objects.link(q);q.parent=s.j['head'];q.location=(0,-.013,0)
    only(s,0 if s==S else mid,mid if s==S else 99)
# Different viewpoint at waking, maintaining the side of the bed.
for frame,loc,at,lens in [(567,(.77,-1.72,1.46),(-.55,.93,.92),40),(615,(.57,-1.61,1.35),(-.60,.91,.93),43),(616,(.98,-1.42,1.41),(-.66,.86,1.11),44),(697,(.58,-1.26,1.38),(-.71,.86,1.17),48)]:
    cam.location=loc;aim.location=at;cam.data.lens=lens;cam.keyframe_insert('location',frame=frame);aim.keyframe_insert('location',frame=frame);cam.data.keyframe_insert('lens',frame=frame)
for q in (q1,q2):
    q.modifiers[-1].render_levels=4
    tex=bpy.data.textures.new('ripples','CLOUDS');tex.noise_scale=.42;tex.noise_depth=1
    d=q.modifiers.new('fold','DISPLACE');d.texture=tex;d.strength=.074
for q in (ph,pg):
    q.rotation_mode='XYZ'
    for f in (616,629,643,671,697):
        sc.frame_set(f)
        rot=G.j['wrR'].matrix_world.to_quaternion().inverted() @ (Matrix.Rotation(math.radians(67),4,'Z') @ Matrix.Rotation(math.radians(9),4,'X')).to_quaternion()
        q.rotation_euler=rot.to_euler();q.keyframe_insert('rotation_euler',frame=f)
    q.scale=(1.15,1.3,1.12);bevel(q,.004)
ph.location=(0,-.029,-.094);pg.parent=ph;pg.animation_data_clear();pg.location=(0,.006,0);pg.scale=(1,1,1);pg.rotation_euler=(0,0,0)
for k in range(2):
    win=[]
    for i in range(-24,24):
        for j in range(7):
            if j<5 and R.random()>.54:win.append((i*3.2,116,-16+j*2.7,.76,.14,.56))
    boxes('dusk',win,glow('window'+str(k),[(a0,(.72,.44,.28)),(a1,(.2,.12,.08))],1.2))
show(pg,mid,99)
q=lamp('POINT',(-.74,.65,1.34),.6,(.56,.74,1),.17,shadow=False)
key(q.data,'energy',[(mid-.1,0),(mid+.6,.75),(28.7,.45)])
for part in ['anR','anL']:
    for o in S.j[part].children:
        if o.type=='MESH':o.animation_data_clear();o.hide_render=True
q=lamp('AREA',(-1.06,-.2,1.66),8,(.73,.79,1),1.2,(-1.16,.83,.76))
key(q.data,'energy',[(24.8,8),(25.65,0)])
