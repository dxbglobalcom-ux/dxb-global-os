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
def branch(x,y,z):
    solid('pot',x,y,z,[(.45,.235),(.44,.24),(.015,.18),(0,.17)],steel)
    for i in range(11):
        u=i*2.39;h=R.uniform(.29,.64);q=bpy.data.objects.new('frond',man.lathe('frond',man.ball(.11,.027,h),mat('leaf',(.046,.13,.064)),.11,.027,seg=9));C.objects.link(q)
        q.location=(x+math.cos(u)*.18,y+math.sin(u)*.18,z+.28+h);q.rotation_euler=(.42,0,u+1.57)
