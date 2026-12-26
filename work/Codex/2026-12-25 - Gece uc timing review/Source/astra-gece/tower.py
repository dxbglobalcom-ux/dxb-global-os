FH, X0, D0, D1 = 5.0, 17.0, 5.5, 24.0          # floor height, half width, floors begin behind an open shaft, depth
LEV = 20; Z = lambda n: n * FH                    # our building: 20 floors
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.014, .026, .060, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = 1.0
# --- the sleeping city: dark blocks that melt into blue air with distance
def aired(name, col):
    m = mat(name, col, .7); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; cd = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 150; mr.inputs[2].default_value = 1500; em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (.020, .036, .078, 1); mx = n.new('ShaderNodeMixShader')
    l.new(cd.outputs['View Distance'], mr.inputs[0]); l.new(mr.outputs[0], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(em.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0]); return m
CITY = aired('city', (.075, .090, .125)); L = []; win = []; street = []
for i in range(-26, 27):
    for j in range(-14, 34):
        x, y = i * 46 + R.uniform(-5, 5), j * 46 + 12 + R.uniform(-5, 5)
        if abs(x) < 60 and -75 < y < 70: continue
        if abs(x + .32 * y) < 45 and y < 0: continue       # the avenue the camera flies along
        d = math.hypot(x, y); h = R.choice([12, 16, 20, 26, 34, 45]) * R.uniform(.8, 1.2) * (1.25 if d < 500 else 1)
        L.append((x, y, 0, R.uniform(22, 34), R.uniform(22, 34), h))
        if R.random() < .3: L.append((x, y, h, 9, 9, R.uniform(3, 8)))
        if R.random() < .5: street.append((x + 23, y - 23, 6, .9, .9, .5))
boxes('city', L, CITY); boxes('street', street, mat('lampglow', (1, .55, .22), emit=3)); box(0, 300, -.5, 3000, 2600, .5, CITY)
lamp('SUN', (0, 0, 300), .55, (.45, .60, 1), 1, aim=(200, 260, 0))
# Architectural miniature: dark glass, bronze fins, illuminated reveals.
steel=mat('anodized',(.13,.15,.18),.23,metal=.72)
wood=mat('walnut',(.22,.098,.048),.49)
gold=mat('brass',(.72,.37,.11),.19,metal=.83)
ice=mat('ice',(.19,.51,1),emit=2.35)
flame=mat('flame',(1,.34,.06),emit=3.2)
line=mat('cove',(1,.59,.28),emit=3.7)
ribbon=mat('ribbon',(.88,.80,.62),emit=1.6)
wall=mat('umber',(.11,.072,.054),.6)
glazing=mat('tint',(.018,.038,.061),.18,metal=.56)
citylights=[mat('l'+str(k),t,emit=.8+.42*k) for k,t in enumerate([(.13,.24,.43),(.52,.38,.24),(.64,.42,.27),(.84,.50,.23)])]
win=[[] for i in range(4)]
for x,y,z,a,b,h in L:
    if z or math.hypot(x,y)>920:continue
    for _ in range(round(a*h/104)):
        n=R.randrange(4);q=R.randrange(1,max(2,int(h/3.5)))
        if R.random()>.3: win[n].append((x+R.randint(-3,3)*2.65,y-b/2-.05,q*3.5,2.1,.10,1.3))
        else:win[n].append((x+a/2+.05,y+R.randint(-3,3)*2.65,q*3.5,.1,2.2,1.3))
for k,arr in enumerate(win):boxes('glints',arr,citylights[k])
# Warm rooftop traces and irregular service blocks in the near field.
traces=[]; roof=[]
for x,y,z,a,b,h in L:
    if z or math.hypot(x,y)>580:continue
    if R.random()>.66:traces.append((x,y-b/2,h,a,.15,.08))
    for j in range(3):roof.append((x+R.uniform(-6,6),y+R.uniform(-5,5),h,3.8,3.3,R.uniform(1,2.8)))
boxes('edge glints',traces,citylights[0]);boxes('plant',roof,CITY)
for k in [-1,1]:
    boxes('avenue' ,[(k*21,y,2,.18,1.2,.22) for y in range(-400,690,8)],line)
    boxes('fins',[(k*17,y,0,.38,.23,100) for y in range(0,25,2)],steel)
    box(k*17,12,0,.09,24,100,glazing)
    box(k*16.8,0,0,.12,.17,100,line)
    boxes('edge',[(k*16.7,12,Z(n)-.46,.83,24,.50) for n in range(1,21)],steel)
    boxes('fin',[(k*(15.9-i*.34),-.07,0,.17,.48,100) for i in range(9)],wood)
# The tower carries a closed, fluted glass side skin with warm corner reveals.
for sx in [-1,1]:
    boxes('corner',[(sx*17.24,k,0,.065,.09,100) for k in (1,22.9)],line)
    boxes('edge glints',[(sx*17.22,12,5*k-.23,.07,23.88,.044) for k in range(1,21)],ribbon)
    boxes('side lights',[(sx*17.085,j,k*5+.89,.054,1.72,2.21) for j in range(1,24,2) for k in range(1,19) if R.random()>.64],citylights[1])
box(0,24,0,34,.5,100,WALL)
boxes('beams',[(x,0,0,.105,.23,100) for x in range(-15,16,2) if abs(x)>1],steel)
boxes('lintels',[(0,0,Z(n)-.37,34,.32,.4) for n in range(1,21)],steel)
boxes('thin',[(0,-.17,Z(n)-.2,34,.05,.04) for n in range(1,21)],ribbon)
boxes('floor',[(0,14.75,Z(n)-.38,34,18.5,.38) for n in range(21)],FLOOR)
boxes('upright',[(x,7,0,.48,.55,100) for x in (-11,-5.7,5.7,11)],steel)
for n in range(20):
    z=Z(n)
    if n in [8,9,10,11]:continue
    box(0,.56,z+3.99,33,.11,.08,steel)
    boxes('window rail',[(x,.5,z,.042,.062,4.7) for x in range(-16,17)],steel)
    box(0,.38,z+1.5,33,.1,.074,steel)
    for k in range(-3,4):
        lit=n<18 and (k==0 or R.random()>.31)
        if lit:
            box(k*4.25,8,z+4.4,3.54,.18,.05,ribbon)
            box(k*4.25,10,z+.92,2.5,.14,1.4,citylights[R.randrange(2)])
            box(k*4.25,13,z,4.2,.20,4.5,mat('office'+str(k),(.67,.37,.17),emit=R.uniform(.24,.89)))
            box(k*4.25,8.5,z+.83,3.25,.84,.09,DARK)
        else:box(k*4.25,1.85,z,4.25,.2,4.63,glazing)
box(0,-.038,90,25.9,.48,10,glazing)
mark(0,-.52,95.7,10.8)
tx=text=None
cu=bpy.data.curves.new('type','FONT');cu.body='G L O B A L';cu.align_x='CENTER';cu.size=1.44;cu.extrude=.12;cu.bevel_depth=.012
o=bpy.data.objects.new('Global',cu);C.objects.link(o);o.rotation_euler.x=math.pi/2;o.location=(0,-.45,91.46);cu.materials.append(mat('ivory',(.91,.9,.81),emit=2.2))
box(0,12,100,34,24,.4,steel)
for x in [-12,12]:
    box(x,0,90,.085,.38,9.95,line)
    box(x,12,100.38,.14,24,.04,line)
box(0,0,100.36,34,.3,.06,ribbon)
# Deep office sets with real desks and side-lit staff silhouettes.
def branch(x,y,z):
    solid('pot',x,y,z,[(.45,.235),(.44,.24),(.015,.18),(0,.17)],steel)
    for i in range(11):
        u=i*2.39;h=R.uniform(.29,.64);q=bpy.data.objects.new('frond',man.lathe('frond',man.ball(.11,.027,h),mat('leaf',(.046,.13,.064)),.11,.027,seg=9));C.objects.link(q)
        q.location=(x+math.cos(u)*.18,y+math.sin(u)*.18,z+.28+h);q.rotation_euler=(.42,0,u+1.57)
def desk(x,y,z,w):
    bevel(box(x,y,z+.74,w,1.02,.08,wood),.025)
    boxes('legs',[(x+k*(w/2-.14),y,z,.07,.87,.74) for k in (-1,1)],steel)
def monitor(x,y,z):
    box(x,y,z,.09,.08,.56,steel);bevel(box(x,y,z+.25,1.04,.082,.64,DARK));panel('code',x,y-.043,z+.57,.99,.59,1.7)
for n in [8,9,10,11]:
    z=Z(n);m=[wall,glazing,DARK,wall][n-8]
    box(0,13,z,20,.17,4.61,m)
    boxes('wall fins',[(i*.174,12.85,z,.06,.17,4.51) for i in range(-42,43) if abs(i)>13],wood if n!=9 else steel)
    box(0,5.475,z-.36,33,.08,.36,steel)
    box(0,5.42,z-.16,33,.05,.044,line if n!=9 else ice)
    box(0,7.83,z+4.47,22,.135,.08,ribbon)
    lamp('AREA',(0,7.1,z+4.34),400 if n!=10 else 55,WARM if n!=9 else COOL,7,(0,9,z),True,2)
    for s in [-1,1]:
        box(s*4.15,10.9,z,.09,.16,4.56,line if n!=9 else ice)
        lamp('POINT',(s*4,10,z+2),110,WARM if n!=9 else COOL,1,shadow=False)
        if n!=10:
            x=s*3.9; desk(x,8.28,z,2.3);monitor(x,8.52,z+.82);chair(x,7.64,z,180)
            p=person((x,7.67,z),180);p.sit();p.type();breathe(p,n+s)
            branch(s*2.72,10.2,z)
    if n==10:continue
    for s in [-1,1]:
        box(s*1.59,8.43,z,.065,.09,2.97,steel)
        if n==8:box(s*1.59,8.42,z,.71,.83,.06,steel)
    if n!=8:desk(0,8.14,z,5.3)
    if n==8:
        bevel(box(0,8.28,z+.69,3.93,.16,2.28,wood),.046)
        panel('design',0,8.184,z+1.83,3.76,2.115,.96)
        box(0,8.04,z+.65,3.94,.39,.066,wood)
        boxes('pens',[(x,8.0,z+.73,.47,.02,.02) for x in (-1.38,-.76,1.52)],gold)
    if n==9:
        bevel(box(0,8.28,z+.96,3.8,.14,2.17,DARK),.045)
        show(panel('config0',0,8.20,z+2.045,3.72,2.093),0,12.75)
        show(panel('config1',0,8.20,z+2.045,3.72,2.093),12.75)
        for k in [-1,1]:
            monitor(k*2.46,8.38,z+.82)
            box(k*1.95,7.96,z+.832,.8,.25,.035,DARK)
    if n==11:
        for i in range(3):
            x=(i-1)*1.6
            bevel(box(x,8.28,z+1.01,1.58,.13,1.77,DARK),.028)
            q=panel('shop'+str(i),x,8.20,z+1.895,1.52,1.715,1.85)
            show(q,18.82+i*.46)
            box(x,8.28,z+.82,.11,.08,.22,steel)
            box(x,8.28,z+.82,.6,.35,.035,steel)
            box(x,7.92,z+.82,.7,.25,.03,DARK)
# Film stage: satin brass halo on a sweep. A tracked camera travels in foreground.
z=Z(10)
pr=[(5.52,0)]+[(10.65+1.65*math.sin(a),1.65*(1-math.cos(a))) for a in [math.pi*i/32 for i in range(17)]]+[(12.3,4.5)]
cyc=mesh('sweep',[(x,y,z+.015+q) for y,q in pr for x in [-4.6,4.6]],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)],mat('sweep',(.29,.17,.104),.7))
for q in cyc.data.polygons:q.use_smooth=True
rod(0,8.87,z+.03,.84,.89,mat('plinth',(.34,.26,.21),.61));rod(0,8.87,z+.91,.845,.026,gold)
rod(0,8.87,z+.94,.46,.115,gold);rod(0,8.87,z+1.05,.09,.13,gold);rod(0,8.87,z+1.17,.017,.47,gold)
bpy.ops.mesh.primitive_torus_add(major_radius=.832,minor_radius=.041,major_segments=100,minor_segments=20,location=(0,8.87,z+2.005),rotation=(math.pi/2,0,0));halo=bpy.context.object;halo.data.materials.append(gold)
for pp in halo.data.polygons:pp.use_smooth=True
bulb=mat('opal',(1,.662,.312),.22,emit=1.0);orb=solid('orb',0,8.87,z+2.005,man.ball(.423,.423,.423,44),bulb);orb.scale=(.423,.423,1)
key(bulb.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',[(15.05,.04),(15.66,6.2),(16.21,4.5)])
l=lamp('POINT',(0,8.84,z+2.005),130,WARM,.45,shadow=False)
key(l.data,'energy',[(15.05,2),(15.66,210),(16.21,155)])
for s in [-1,1]:
    x=s*2.68;y=8.15
    rod(x,y,z+.02,.035,2.52,steel)
    box(x,y,z+.02,.52,.48,.07,DARK)
    q=bevel(box(0,0,-.65,.83,.22,1.34,DARK),.05);q.location=(x,y,z+2.42);q.rotation_euler.z=-s*.85
    q=box(0,0,-.59,.73,.02,1.2,ribbon);q.location=(x-s*.09,y+.09,z+2.4);q.rotation_euler.z=-s*.85
    lamp('AREA',(x*.83,8.34,z+2.47),215 if s>0 else 106,WARM if s>0 else COOL,1.14,(0,8.87,z+1.78))
rail=boxes('rail',[(0,y,z+.025,5.9,.045,.045) for y in [6.24,6.54]],steel)
dolly=bpy.data.objects.new('Dolly',None);C.objects.link(dolly)
for dims in [(0,0,.08,.66,.55,.09),(0,0,.17,.09,.09,1.08),(0,0,1.25,.39,.55,.35),(0,0,1.61,.045,.035,.15),(0,0,1.76,.46,.12,.255)]:
    bevel(box(*dims,DARK),.016).parent=dolly
for i in range(5):
    q=rod(0,.235+i*.056,1.415,.12+.008*(i%2),.052,gold if i==3 else DARK);q.rotation_euler.x=-math.pi/2;q.parent=dolly
panel('camera',0,-.066,1.888,.392,.215).parent=dolly
key(dolly,'location',[(14.0,(-1.92,6.39,z)),(18.9,(-.84,6.39,z))],inter='LINEAR')
key(dolly,'rotation_euler',[(14.0,(0,0,-.65)),(18.9,(0,0,-.34))],inter='LINEAR')
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); sc.camera = cam; cam.data.lens = 26
cam.data.lens = 31; cam.data.clip_end = 5000; cam.data.clip_start = .05; aim = bpy.data.objects.new('aim', None); C.objects.link(aim); tc = cam.constraints.new('TRACK_TO'); tc.target = aim; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
E = lambda n: Z(n) + 2.15
import numpy as np
def smooth(K, t):       # a gliding curve through the keys, no stop and no jerk
    T = [k[0] for k in K]; Y = np.array([k[1] for k in K], float); m = np.zeros_like(Y); h = np.diff(T); d = np.diff(Y, axis=0) / h[:, None]
    for i in range(1, len(T) - 1): s_ = np.sign(d[i - 1]) == np.sign(d[i]); m[i] = np.where(s_, 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / np.where(d[i - 1] == 0, 1e-9, d[i - 1]) + (h[i] + 2 * h[i - 1]) / np.where(d[i] == 0, 1e-9, d[i])), 0)
    m[0], m[-1] = d[0] * .8, d[-1]; i = min(max(0, sum(q <= t for q in T) - 1), len(T) - 2); u = (t - T[i]) / h[i]; u = min(max(u, 0), 1)
    return (2 * u**3 - 3 * u**2 + 1) * Y[i] + (u**3 - 2 * u**2 + u) * h[i] * m[i] + (3 * u**2 - 2 * u**3) * Y[i + 1] + (u**3 - u**2) * h[i] * m[i + 1]
# One continuous physical move, accelerating gently through open sections of the atrium.
CAMK=[(0,(109,-277,116)),(2.6,(62,-174,95)),(4.5,(28,-92,71)),(6.2,(7,-29,52)),(7.5,(.66,-.94,42.85)),(8.35,(.42,1.31,42.12)),(9.78,(-.41,2.37,41.96)),(11.53,(-.57,1.67,46.94)),(13.45,(.34,2.02,47.02)),(15.09,(.62,1.67,51.83)),(17.59,(-.31,2.39,51.99)),(19.28,(-.76,1.55,56.98)),(21.3,(.21,2.04,57.02)),(22.94,(.41,2.52,56.94))]
AIMK=[(0,(-11,5,55)),(2.6,(-3,3,61)),(4.5,(0,3,70)),(6.2,(0,5,48)),(7.5,(0,8,41.87)),(9.78,(0,8,41.83)),(11.53,(0,8,46.98)),(13.45,(0,8,47.03)),(15.09,(0,8,51.77)),(17.59,(0,8,51.87)),(19.28,(0,8,56.9)),(21.3,(0,8,56.91)),(22.94,(0,8,56.9))]
key(cam.data,'lens',[(0,34),(3,34),(6.6,28),(8.88,39),(10.7,35),(12.48,41),(14.6,34),(17.65,39),(19.52,35),(22.94,39)])
CAMK.insert(0,(-.75,(120,-301,121)));AIMK.insert(0,(-.75,(-13,5,54)))
for f in range(-18,551):
    cam.location=smooth(CAMK,f/24);aim.location=smooth(AIMK,f/24);cam.keyframe_insert('location',frame=f);aim.keyframe_insert('location',frame=f)
