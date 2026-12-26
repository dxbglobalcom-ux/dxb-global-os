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
# Four floors at work on their own: one lamp, drawn, coded, filmed and sold. Nobody in the building.
def branch(x,y,z):
    solid('pot',x,y,z,[(.45,.235),(.44,.24),(.015,.18),(0,.17)],steel)
    for i in range(11):
        u=i*2.39;h=R.uniform(.29,.64);q=bpy.data.objects.new('frond',man.lathe('frond',man.ball(.11,.027,h),mat('leaf',(.046,.13,.064)),.11,.027,seg=9));C.objects.link(q)
        q.location=(x+math.cos(u)*.18,y+math.sin(u)*.18,z+.28+h);q.rotation_euler=(.42,0,u+1.57)
def desk(x,y,z,w):
    bevel(box(x,y,z+.74,w,1.02,.08,wood),.025)
    boxes('legs',[(x+k*(w/2-.14),y,z,.07,.87,.74) for k in (-1,1)],steel)
# Screens that really progress: one material holds every stage of a picture and a clock in seconds.
soft=mat('soft',(1,.74,.46),emit=2.6);pale=mat('pale',(.62,.56,.47),.7)
glass=mat('glass',(.10,.12,.13),.08,metal=.6);nt=glass.node_tree;tr=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.09
nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(nt.nodes['Principled BSDF'].outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs[0]);glass.surface_render_method='BLENDED'
ease=lambda u:u*u*(3-2*u)
def film(name,stages,lum=1.35,bars=()):
    # stages: first picture, then (picture, mode, t0, t1[, from, to]); mode x -x y wipes, mix dissolves, a number types that many rows. Eased unless from/to are given.
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;N,ln=nt.nodes,nt.links.new
    sep=N.new('ShaderNodeSeparateXYZ');ln(N.new('ShaderNodeTexCoord').outputs['UV'],sep.inputs[0]);U,V=sep.outputs[0],sep.outputs[1]
    clock=N.new('ShaderNodeValue').outputs[0]
    if len(stages)>1 or bars:key(clock,'default_value',[(t,float(t)) for t in range(5,26)],inter='LINEAR')
    def op(kind,*v):
        o=N.new('ShaderNodeMath');o.operation=kind
        for s,q in zip(o.inputs,v):
            if isinstance(q,(int,float)):s.default_value=q
            else:ln(q,s)
        return o.outputs[0]
    def ramp(t0,t1,p):
        o=N.new('ShaderNodeMapRange');o.interpolation_type='LINEAR' if p else 'SMOOTHSTEP';ln(clock,o.inputs[0])
        for i,q in enumerate((t0,t1,*(p or (0,1.002)))):o.inputs[i+1].default_value=q
        return o.outputs[0]
    def light(src,k=lum):
        e=N.new('ShaderNodeEmission');e.inputs[1].default_value=k
        if isinstance(src,str):t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(P/'art'/(src+'.png')),check_existing=True);t.extension='EXTEND';ln(t.outputs[0],e.inputs[0])
        else:e.inputs[0].default_value=(*src,1)
        return e.outputs[0]
    def over(fac,top,under):
        o=N.new('ShaderNodeMixShader')
        for s,q in zip(o.inputs,(fac,under,top)):ln(q,s)
        return o.outputs[0]
    along=lambda mode:U if mode=='x' else op('SUBTRACT',1,U if mode=='-x' else V)
    out=light(stages[0])
    for pic,mode,t0,t1,*p in stages[1:]:
        g=ramp(t0,t1,p)
        if mode=='mix':out=over(op('MINIMUM',g,1),light(pic),out)
        elif isinstance(mode,int):
            s=op('ADD',op('FLOOR',op('MULTIPLY',along('y'),mode)),U);out=over(op('LESS_THAN',s,g),light(pic),out)
            out=over(op('LESS_THAN',op('ABSOLUTE',op('SUBTRACT',s,g)),.012),light((1,.62,.28)),out)
        else:out=over(op('LESS_THAN',along(mode),g),light(pic),out)
    for mode,t0,t1,p0,p1,lo,hi,half,tint in bars:
        f=op('LESS_THAN',op('ABSOLUTE',op('SUBTRACT',along(mode),ramp(t0,t1,(p0,p1)))),half);w=V if mode=='x' else U
        for g in (op('GREATER_THAN',w,lo),op('LESS_THAN',w,hi),op('GREATER_THAN',clock,t0),op('LESS_THAN',clock,t1)):f=op('MULTIPLY',f,g)
        out=over(f,light(tint,2.4),out)
    ln(out,N['Material Output'].inputs[0]);return m
def empty(x,y,z,rot=0,par=None):
    o=bpy.data.objects.new('pivot',None);C.objects.link(o);o.location=(x,y,z);o.rotation_euler.z=rot;o.parent=par;return o
def quad(w,h,m,x=0,y=0,z=0,reg=(0,0,1,1),par=None):      # reg: the part of the picture shown, from its top left
    o=mesh('picture',[(i*w/2,0,j*h/2) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3)],m);uv=o.data.uv_layers.new();u0,v0,u1,v1=reg
    for i,pt in enumerate(((u0,1-v1),(u1,1-v1),(u1,1-v0),(u0,1-v0))):uv.data[i].uv=pt
    o.location=(x,y,z);o.parent=par;return o
def screen(x,y,z,w,h,m,rot=0,rim=.03,body=DARK):
    o=empty(x,y,z,rot);bevel(box(0,.045,-h/2-rim,w+2*rim,.07,h+2*rim,body),.012).parent=o;quad(w,h,m,par=o);return o,w,h
def tile(S,m,reg,t,dx=0,dz=0,until=99,lift=0,dur=.44):      # a piece of the finished page glides into its place
    o,w,h=S;u0,v0,u1,v1=reg;x,y,z=((u0+u1)/2-.5)*w,-.005-.002*lift,(.5-(v0+v1)/2)*h
    q=quad((u1-u0)*w,(v1-v0)*h,m,x,y,z,reg,o);show(q,t,until)
    if dx or dz:key(q,'location',[(t,(x+dx,y,z+dz)),(t+dur,(x,y,z))])
def stand(x,y,z,h):      # brushed foot and neck, from the desk top up to height h
    boxes('stand',[(x,y+.06,z+.82,.34,.22,.014),(x,y+.10,z+.82,.05,.03,h-.82)],steel)
def torus(x,y,z,big,small,m,n=64,k=12,upright=True):
    bpy.ops.mesh.primitive_torus_add(major_radius=big,minor_radius=small,major_segments=n,minor_segments=k,location=(x,y,z),rotation=(math.pi/2 if upright else 0,0,0));o=bpy.context.object;o.data.materials.append(m)
    for q in o.data.polygons:q.use_smooth=True
    return o
practical={}
for n in [8,9,10,11]:
    z=Z(n);m=[wall,wall,DARK,wall][n-8];tint=(1,.88,.74) if n==9 else WARM
    box(0,13,z,20,.17,4.61,m)
    boxes('wall fins',[(i*.174,12.85,z,.06,.17,4.51) for i in range(-42,43) if abs(i)>13 or n==9],wood if n!=9 else steel)
    box(0,5.475,z-.36,33,.08,.36,steel)
    box(0,5.42,z-.16,33,.05,.044,line)
    box(0,7.83,z+4.47,22,.135,.08,ribbon)
    lamp('AREA',(0,7.1,z+4.34),400 if n!=10 else 55,tint,7,(0,9,z),True,2)
    for s in [-1,1]:
        practical[n,s]=lamp('POINT',(s*3.6,10.9,z+2.6) if n!=10 or s<0 else (1.6,9.6,z+3.0),110 if n!=10 else 30,tint,1 if n!=10 else .3,shadow=False)
        if n==10 and s<0:continue
        x=s*3.78      # a glazed work bay with lit walnut shelving, deep behind the main action
        boxes('shelf',[(x,12.35,z+q,2.15,.42,.045) for q in (.7,1.5,2.3,3.1,3.9)],wood)
        boxes('shelf frame',[(x+k*1.07,12.35,z,.035,.42,4.4) for k in (-1,1)],steel)
        boxes('shelf light',[(x,12.19,z+q-.014,2.06,.018,.014) for q in (1.5,2.3,3.1,3.9)],line)
        quad(2.5,4.5,glass,x,11.2,z+2.27).visible_shadow=False
        boxes('mullions',[(x+k*1.25,11.2,z,.04,.06,4.56) for k in (-1,0,1)]+[(x,11.2,z+3.0,2.5,.04,.03)],steel)
        rod(s*3.05,10.2,z+3.32,.007,1.28,DARK);rod(s*3.05,10.2,z+3.02,.12,.30,gold);rod(s*3.05,10.2,z+2.95,.10,.07,soft)
        if n!=10:branch(s*2.9,10.3,z)
# --- 8, the form: a drafting gantry crosses the board on its own; behind it sketch turns to wireframe, then to brass
z=Z(8);bw,bh=3.0,1.6875
desk(0,7.86,z,5.2);boxes('easel',[(k*1.2,8.34,z,.07,.07,3.0) for k in (-1,1)],steel)
S=screen(0,8.2,z+1.98,bw,bh,film('design',['design0',('design1','x',7.75,8.5),('design2','-x',8.95,9.7)],1.0),0,.05,wood)
boxes('board rails',[(0,-.035,k*(bh/2+.075)-.014,bw+.30,.028,.028) for k in (-1,1)],gold).parent=S[0]
gantry=empty(0,0,0,0,S[0]);pen=empty(0,0,0,0,gantry)
box(0,-.075,-bh/2-.12,.034,.03,bh+.24,gold).parent=gantry;box(0,-.092,-bh/2,.007,.004,bh,soft).parent=gantry
boxes('shoes',[(0,-.06,k*(bh/2+.075)-.04,.13,.075,.08) for k in (-1,1)],DARK).parent=gantry
bevel(box(0,-.11,-.055,.10,.06,.11,DARK),.012).parent=pen;box(0,-.142,-.012,.05,.006,.024,soft).parent=pen
gx,gz=[],[]
for t0,t1,sgn in [(7.75,8.5,1),(8.95,9.7,-1)]:      # the pen follows the lamp's own outline, over the top and back underneath
    for i in range(25):
        t=t0+(t1-t0)*i/24;x=sgn*bw*(ease(i/24)-.5);gx.append((t,x));gz.append((t,.094+sgn*math.sqrt(max(0,.533**2-(x+.375)**2))))
key(gantry,'location',gx,0,'LINEAR');key(pen,'location',gz,2,'LINEAR')
stand(-2.12,7.78,z,1.1);screen(-2.12,7.7,z+1.56,.75,1.0,film('detail',['detail0',('detail1','y',8.45,8.9)],1.05),.32,.022)
stand(2.13,7.78,z,1.2);screen(2.13,7.7,z+1.52,.92,.69,film('finish',['finish0',('finish1','mix',9.5,9.72)],1.25),-.32,.022)
for i,w in enumerate((.78,.64)):
    q=rod(-1.25-.1*i,7.50+i*.085,z+.862,.036,w,pale);q.rotation_euler.y=math.pi/2
torus(.62,7.52,z+.838,.13,.0125,gold,64,12,False);boxes('chip',[(1.02,7.52,z+.82,.17,.15,.022)],gold);boxes('chip',[(1.23,7.52,z+.82,.17,.15,.022)],steel);boxes('chip',[(1.44,7.52,z+.82,.17,.15,.022)],pale)
box(0,10.2,z+3.42,3.4,.07,.055,gold);box(0,10.2,z+3.40,3.32,.045,.02,soft);boxes('hangers',[(k*1.4,10.2,z+3.47,.008,.008,1.15) for k in (-1,1)],DARK)
for s in [-1,1]:      # sample library: stock, stones and drawing rolls
    for k,m in enumerate((gold,pale,steel)):boxes('samples',[(s*3.78-.8+i*.29,12.3,z+(1.545,2.345,3.145)[(i+k)%3],.17,.2,.13+.05*((i*3+k)%4)) for i in range(k,6,2)],m)
    for i in range(5):rod(s*3.78+.28+i*.13,12.32,z+3.145,.045,.38+.07*(i*2%5),pale if i%2 else wood)
# --- 9, the software: two terminals write, the page and its mobile twin assemble, are touched, then checked line by line
z=Z(9);desk(0,7.95,z,5.2);scan=[('y',12.75,13.35,0,1,0,1,.004,(1,.62,.25))]
webs,phones=[[film(k+str(i),[k+str(i)],1.0) for i in (0,1,3)] for k in ('site','phone')]
WEB=screen(-.42,8.15,z+1.98,2.4,1.5,film('web page',['site0',('site1','mix',12.15,12.18),('site2','mix',12.4,12.58),('site3','y',12.75,13.35,0,1)],1.0,scan),0,.03)
MOB=screen(1.26,7.95,z+1.80,.64,1.3227,film('mobile page',['phone0',('phone1','mix',12.15,12.18),('phone2','mix',12.4,12.58),('phone3','y',12.75,13.35,0,1)],1.0,scan),-.06,.022,steel)
stand(-.42,8.25,z,1.26);stand(1.26,8.03,z,1.16)
for i,(reg,t,dx,dz) in enumerate([((0,.1,.5625,1),11.12,.34,0),((.5625,0,1,.44),11.34,0,-.30),((.5625,.44,1,.72),11.50,-.34,0),((.5625,.72,1,1),11.66,0,.30),((0,0,.5625,.1),11.60,.2,0)]):tile(WEB,webs[1],reg,t,dx,dz,12.17,i)
for i,(reg,t,dz) in enumerate([((0,0,1,.5645),11.26,-.26),((0,.5645,1,.7903),11.48,.16),((0,.7903,1,1),11.68,.22)]):tile(MOB,phones[1],reg,t,0,dz,12.17,i)
point=mesh('pointer',[(x*1.25,0,q*1.25) for x,q in [(0,0),(0,-.11),(.026,-.087),(.043,-.126),(.06,-.118),(.043,-.081),(.078,-.081)]],[tuple(range(7))],mat('pointer',(.02,.02,.025),.5));point.parent=WEB[0];show(point,11.9)
key(point,'location',[(11.9,(.95,-.022,.30)),(12.34,(.489,-.022,-.21)),(12.8,(.489,-.022,-.21)),(13.3,(.62,-.022,-.45))]);key(point,'scale',[(12.34,(1,1,1)),(12.40,(.78,1,.78)),(12.52,(1,1,1))])
for s,k in [(-1,'web'),(1,'mob')]:
    stand(s*2.16,7.80,z,1.15);screen(s*2.16,7.72,z+1.50,.90,.684,film('terminal'+k,[k+'0',(k+'1',16,10.7,14.0,2,16)],1.55),-s*.36,.02)
    bevel(box(s*2.0,7.58,z+.82,.6,.2,.024,DARK),.008)
    # device shelf: the finished page wakes on every size of screen as its check passes
    for i,(x,h,w,d,kind) in enumerate([(-.62,2.345,.62,.3875,webs),(.18,2.345,.235,.486,phones),(.68,2.345,.235,.486,phones),(-.62,3.145,.235,.486,phones),(.22,3.145,.74,.4625,webs)]):
        D=screen(s*3.78+x,12.2,z+h+d/2+.02,w,d,kind[0],0,.014);tile(D,kind[2],(0,0,1,1),12.85+.09*i+(.05 if s>0 else 0),dur=.1)
# --- 10, the film: lights come up one by one, the camera runs its own rail, the cut plays beside it
z=Z(10);lx=-.72
pr=[(5.52,0)]+[(10.65+1.65*math.sin(a),1.65*(1-math.cos(a))) for a in [math.pi*i/32 for i in range(17)]]+[(12.3,3.72)]
cyc=mesh('sweep',[(x,y,z+.015+q) for y,q in pr for x in [-3.1,1.55]],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)],mat('sweep',(.29,.17,.104),.7))
for q in cyc.data.polygons:q.use_smooth=True
for x,rad,w,m in [(-3.2,.085,4.85,pale),(-3.3,.05,5.05,gold)]:      # the backdrop hangs from a brass tube
    q=rod(x,12.24,z+3.78,rad,w,m);q.rotation_euler.y=math.pi/2
rod(lx,8.87,z+.03,.84,.89,mat('plinth',(.34,.26,.21),.61));rod(lx,8.87,z+.91,.845,.026,gold)
rod(lx,8.87,z+.94,.46,.115,gold);rod(lx,8.87,z+1.05,.09,.13,gold);rod(lx,8.87,z+1.17,.017,.47,gold)
torus(lx,8.87,z+2.005,.832,.041,gold,100,20)
def ignite(m,l,t,glow,watt):      # a fixture and its light rise together, with a small overshoot
    key(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',[(t,.03),(t+.32,glow*1.3),(t+.75,glow)])
    key(l.data,'energy',[(t,watt*.01),(t+.32,watt*1.25),(t+.75,watt)])
bulb=mat('opal',(1,.662,.312),.22,emit=1.0);orb=solid('orb',lx,8.87,z+2.005,man.ball(.423,.423,.423,44),bulb);orb.scale=(.423,.423,1)
ignite(bulb,lamp('POINT',(lx,8.84,z+2.005),130,WARM,.45,shadow=False),15.38,4.5,155)
tall,top,spot=[mat('fixture'+str(i),(1,.80,.57),.4,emit=1.0) for i in range(3)]
e=empty(-2.65,9.6,z+2.2,.95);rod(-2.65,9.66,z+.02,.026,1.5,steel)
bevel(box(0,.07,-.89,.56,.12,1.78,DARK),.03).parent=e;box(0,0,-.83,.47,.014,1.66,tall).parent=e
ignite(tall,lamp('AREA',(-2.56,9.53,z+2.2),190,WARM,.47,(lx,8.87,z+1.9),True,1.66),14.78,2.6,190)
bevel(box(lx,8.9,z+3.40,1.76,.84,.09,DARK),.02);box(lx,8.9,z+3.352,1.68,.76,.046,top)
boxes('hangers',[(lx+k*.7,8.9,z+3.49,.014,.014,1.12) for k in (-1,1)],steel)
ignite(top,lamp('AREA',(lx,8.8,z+3.30),150,WARM,1.6,(lx,8.87,z+1),True,.75),15.05,2.3,150)
frm=Vector((1.95,9.9,z+3.12));to=(Vector((lx,8.87,z+2.0))-frm).normalized()      # small fresnel, seen over the edit display
for off,rad,h,m in [(0,.15,.34,DARK),(.34,.165,.03,gold),(.372,.135,.012,spot)]:
    q=rod(*(frm+to*off),rad,h,m);q.rotation_euler=to.to_track_quat('Z','Y').to_euler()
box(1.95,9.9,z+3.2,.02,.02,1.4,steel);ignite(spot,practical[10,1],15.22,3.2,95)
# the rail: a waist-high brushed beam, graduated in brass
boxes('rail',[(-1.35,y,z+.93,3.34,.036,.04) for y in (6.30,6.48)]+[(x,6.39,z,.07,.30,.93) for x in (-2.86,.16)],steel)
boxes('rail ends',[(x,6.39,z+.92,.09,.34,.10) for x in (-2.98,.28)],DARK);boxes('grades',[(-2.8+i*.12,6.279,z+.94,.012,.006,.02) for i in range(25)],gold)
dolly=empty(0,6.39,z);head=empty(0,0,0,0,dolly)
for dims,par in [((0,0,.972,.44,.30,.075),dolly),((0,0,1.04,.075,.075,.22),dolly),((-.06,-.02,1.52,.03,.03,.2),dolly),((0,-.02,1.25,.30,.50,.29),head),((0,-.31,1.29,.22,.1,.2),head),((0,.60,1.27,.34,.045,.25),head)]:
    bevel(box(*dims,DARK),.016).parent=par
for i in range(6):
    q=rod(0,.235+i*.056,1.395,.112+.008*(i%2),.052,gold if i in (1,4) else DARK);q.rotation_euler.x=-math.pi/2;q.parent=head
S=screen(-.06,-.12,1.86,.60,.3375,film('finder',['camera0',('camera1','mix',15.38,15.75)],1.5),.24,.018);S[0].parent=dolly
key(dolly,'location',[(14.0,-2.22),(18.9,-1.005)],0,'LINEAR');key(head,'rotation_euler',[(14.0,-.54),(18.9,-.12)],2,'LINEAR')
# the edit: playhead, sound wave and picture share one clock, so every cut lands on its clip
P0,P1,T0,T1=60/1600,1540/1600,14.3,18.5
desk(1.62,7.72,z,2.1);bevel(box(1.55,7.40,z+.82,1.25,.32,.045,DARK),.012);boxes('faders',[(1.05+i*.125,7.36+.05*math.sin(i*1.7),z+.865,.05,.026,.022) for i in range(9)],gold);stand(1.40,7.62,z,1.42)
S=screen(1.36,7.5,z+1.95,2.0,1.125,film('edit',['edit0',('edit1','x',T0,T1,P0,P1)],1.55,[('x',T0,T1,P0,P1,.02,.46,.0028,(1,.97,.9))]),-.22,.026)
cuts=film('cuts',['cuts'],1.5);at=[0]+[T0+(u/1600-P0)/(P1-P0)*(T1-T0) for u in (565,1045)]+[99]
for i in range(3):show(quad(.9,.506,cuts,0,-.005,.2594,(i/3,0,(i+1)/3,1),S[0]),at[i],at[i+1])
for i,x in enumerate((1262,1332)):       # sound level, breathing with the wave
    q=box(0,0,0,.034,.002,.46,flame if i else soft);q.parent=S[0];q.location=((x/1600-.5)*2,-.006,(.5-436/900)*1.125)
    key(q,'scale',[(14+j/7,.25+.62*abs(math.sin(j*1.31+i*.35)*math.sin(j*.47+1))) for j in range(33)],2)
boxes('cases',[(3.05+i*.36,12.3,z+q,.28,.26,.3) for i in range(5) for q in (1.545,3.145)],DARK)
for i in range(5):rod(3.05+i*.36,12.24,z+2.345,.10,.16+.05*(i%3),DARK);rod(3.05+i*.36,12.24,z+2.38,.104,.018,gold)
# --- 11, the business: the world in brass relief, one lamp in three languages, the first order comes home
z=Z(11);geo=lambda lo,la:((lo-11)*.01639,z+2.26+la*.0172)
LAND=[[(-168,66),(-162,70),(-156,71),(-141,70),(-128,70),(-115,68),(-108,68),(-95,69),(-94,72),(-85,69),(-82,67),(-87,64),(-94,61),(-94,58),(-88,56.5),(-82,55),(-82,52),(-79,51.5),(-79,55),(-77,57),(-78,62),(-73,62),(-69,59),(-65,60),(-61,56),(-56,53),(-56,51.5),(-60,50),(-66,50),(-65,48),(-61,46),(-66,44),(-70,43),(-70,41.5),(-74,40),(-76,37),(-76,35),(-81,32),(-81,29),(-80,26),(-81,25.5),(-83,29),(-85,30),(-90,29.5),(-94,29.5),(-97,27),(-98,22),(-96,19),(-91,18.7),(-90,21),(-87,21.3),(-88,16),(-84,15.8),(-83.5,11),(-80,9),(-77.7,8.7),(-78,7.4),(-82,8),(-86,11),(-91,14),(-95,16),(-101,17.5),(-105.5,20),(-106,23),(-109.5,27),(-113,31),(-114.5,31),(-112,28),(-109.7,23),(-112,25.5),(-115,29),(-117,33),(-121,35),(-124,40),(-124,46),(-123,49),(-128,51),(-131,55),(-136,58.5),(-144,60),(-150,60),(-153,58.5),(-160,56),(-164,55),(-158,58.5),(-162,59),(-165,61),(-164,64),(-161,64.5)],
 [(-62,67),(-66,62.5),(-72,64),(-78,65),(-73,68),(-80,70),(-89,72.3),(-85,73.5),(-77,72.5),(-68,70)],[(-117,70),(-105,69.3),(-101,70),(-105,73),(-115,73)],[(-45,60),(-51,63),(-53,67),(-54,70),(-58,74.5),(-68,76),(-60,78),(-30,78),(-20,76),(-22,72),(-25,70),(-32,68),(-40,65),(-43,60)],
 [(-85,22),(-80,23),(-75,20.5),(-78,20),(-82,22)],[(-74,20),(-69,19.5),(-69,18),(-74,18.2)],[(-24,65.5),(-16,66.4),(-13.7,65),(-19,63.4),(-23,64)],[(-5.5,50),(1,51),(1.5,53),(-1.5,55),(-2,57.5),(-4,58.6),(-6,57),(-5,55),(-3,54),(-4.5,52.5)],[(-10,52),(-6.4,52.2),(-6.2,54.5),(-8,55.2),(-10,54)],
 [(-77.3,8.3),(-75,11),(-72,12),(-71.5,11),(-64,10.6),(-60,8.5),(-52,5),(-50,1),(-48,-1),(-44,-2.5),(-39,-3.5),(-35,-6),(-35,-9),(-39,-13),(-39,-18),(-41,-22),(-45,-23.5),(-48.5,-26),(-49,-29),(-53,-34),(-58,-34.5),(-57,-38),(-62,-39),(-65,-42),(-66,-46),(-69,-50),(-68,-53),(-71,-54),(-75,-50),(-74,-44),(-73.5,-38),(-71.5,-31),(-70,-20),(-76,-14),(-81,-6),(-80,-3),(-80,1),(-77.5,4)],
 [(-6,35.6),(-2,35),(10,37),(11,34),(15,32),(20,31),(23,32.5),(29,31),(32.3,31),(34,27.5),(37,21),(39.5,15.5),(43,12),(44,10.5),(51,12),(48,5),(42,-1.5),(39,-6),(40.5,-11),(40.5,-15),(35,-20),(35.5,-24),(32.7,-27),(31,-30),(27,-33.5),(20,-34.8),(18,-32.5),(15,-26.5),(12,-17.5),(13.7,-11),(12,-5),(9,-1),(9.5,4),(5,5.5),(2,6.3),(-4,5.2),(-8,4.4),(-13,8.5),(-17,14.5),(-16.5,20),(-13,27.5),(-9.5,30.5),(-9,33)],[(49.3,-12),(50.3,-16),(47,-25),(44,-24.5),(44,-17)],
 [(-9,37),(-9.5,39),(-9,43.3),(-1.8,43.4),(-1.2,46),(-4.7,48.4),(-1.5,48.7),(1.5,50.5),(5,53.2),(8.3,54),(8.2,57),(10.5,57.7),(10.5,55.5),(11,54),(14,54),(19,54.5),(21,57),(24,57.3),(23.5,59.2),(30,59.8),(23,60.2),(21.5,61.5),(25.3,65),(22,65.8),(17.5,62),(17,60.6),(18.5,60),(16.5,57),(14,55.4),(12.8,55.6),(11,59),(8,58),(5.3,59),(5,62),(11,64.5),(15,68.3),(21,70),(28,71),(33,69.5),(41,67.5),(40,66.3),(34,66.8),(35,64.4),(40,64.6),(44,66.3),(46,68),(54,68.5),(60,69),(68,68.5),(68,72),(73,72.5),(75,70),(80,72.5),(87,75),(98,76),(105,77.5),(113,74),(127,73),(140,72.5),(160,69.7),(170,70),(180,69),(190,66),(187,64.4),(179,62.5),(170,60),(163.5,58.5),(162,55),(157,51),(156,57),(163,62),(150,59.5),(142,59),(135,54.6),(141,53),(140,48),(135,43.5),(130.5,42.5),(127.5,39.8),(129.3,37),(129,35.2),(126.5,34.5),(126.6,37.5),(125,39.6),(121.5,39),(121,40.8),(118,39),(122.3,37.2),(119.3,35),(121.8,31.5),(121.5,28.3),(118,24.5),(113.5,22.2),(110,20.4),(108,21.6),(105.8,19),(109,13),(107,10.4),(105,8.7),(104.8,10.5),(101,13.3),(99.5,11),(100.4,7),(103.4,4),(104,1.4),(101,3),(98.5,8),(98.5,13),(97.5,16.6),(94.3,16),(94,19.5),(91.5,22.5),(87,21.3),(82,16.5),(80,13.5),(79.8,10.3),(77.5,8.2),(76,11),(73,17),(72.7,21),(70,21),(67,24.8),(61.5,25.2),(57,27),(52,27.6),(50,30),(48,30),(50,26.6),(51.5,25),(54,24.2),(56.3,26),(59.7,22.4),(55,17.3),(52,15.6),(45,12.8),(43,13.2),(42.5,16.5),(39,21),(35,28),(34.5,31.3),(36,36.5),(31,36.6),(27.5,37),(26.3,39.5),(29,41),(35,42),(41.5,41.5),(38,44.4),(39.3,47),(35,46.3),(36.5,45.3),(33.5,44.5),(31,46.5),(28.3,43.5),(28.3,41.4),(26,40.8),(23.8,40.3),(23,38),(22.5,36.5),(19.5,40.3),(19.3,42),(14,45),(12.4,44.7),(14,42.3),(18.5,40),(16.5,39.8),(16,38),(15.5,40),(12,42),(9,44.3),(4,43.4),(3,42),(-.3,39.5),(-2,36.8),(-5.6,36)],[(47,45),(51,47),(53,45),(51.5,41),(54,37.2),(50,37.5),(49,41)],
 [(52,71),(57,71),(60,75),(68,77),(56,74.5)],[(130,33.5),(131,31.3),(132,33.5),(135.7,33.5),(138.5,34.6),(140.8,35.7),(141.5,39),(141.3,41.4),(140,40.5),(139.5,38.5),(137,37),(133,35.6)],[(140,42),(143,42),(145.5,43.3),(142,45.4),(141.3,43.2)],[(142,46),(143.5,49),(143,54),(142,53)],[(120,23),(121,22),(122,25)],[(120.2,16),(122,18.5),(122.2,16),(124,13),(120.7,13.8)],[(122,7),(125.5,9.7),(126.5,7),(125,5.8)],
 [(95.3,5.6),(98,4),(103.5,-1),(106,-3.5),(105.7,-5.8),(102,-4),(98.5,1.5)],[(105.3,-6.8),(108.5,-6.7),(114.3,-7.8),(114.3,-8.7),(108,-7.8)],[(109,1.5),(111,1.6),(113,3.2),(116.7,7),(119,5.2),(117.8,1),(116,-4),(113,-3.3),(110,-2.9)],[(119.5,-5.5),(119,-2.5),(120,.8),(125,1.5),(121,.2),(121.5,-1),(123.3,-.9),(121.7,-2),(122.5,-4.5),(120.5,-3)],[(131,-.8),(134.5,-.9),(135,-3.3),(138,-1.6),(145,-4.3),(147.5,-6),(150.5,-10.5),(146.5,-8.8),(143,-9.2),(138,-8.3),(137.7,-5.2),(133,-4)],[(80,9.5),(81.7,7.5),(80.3,6)],
 [(113.7,-22.5),(114,-26),(115.7,-32),(115.2,-34.3),(118,-35),(124,-33),(129,-31.7),(133,-32),(136,-35),(138,-33),(138.3,-35.5),(140.5,-38),(146.5,-39),(150,-37.5),(151.5,-33),(153.5,-28.5),(153,-25),(149,-21),(146,-18.8),(145,-15),(142.5,-10.8),(141.5,-13.5),(140.8,-17.4),(139,-17.4),(135.5,-15),(136.8,-12.2),(132.5,-11.2),(130,-13),(129,-15),(126,-14),(122.2,-18),(119,-20)],[(173,-34.5),(178.4,-37.7),(175.3,-41.6),(174,-39)],[(172.7,-40.6),(174,-42),(170.7,-46),(166.5,-46),(171,-42.5)]]
signal=mat('signal',(1,.60,.28),emit=1.0);key(signal.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',[(21.3,.9),(21.6,4.2),(22.3,2.4)])
box(0,9.50,z+1.12,6.24,.03,2.68,signal);bevel(box(0,9.42,z+1.15,6.18,.10,2.62,mat('ocean',(.024,.031,.040),.42)),.02)
cu=bpy.data.curves.new('world','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.016;cu.bevel_depth=.0035;cu.bevel_resolution=1
for poly in LAND:
    sp=cu.splines.new('POLY');sp.points.add(len(poly)-1);sp.use_cyclic_u=True
    for p,g in zip(sp.points,poly):p.co=(geo(*g)[0],geo(*g)[1]-z,0,1)
o=bpy.data.objects.new('world',cu);C.objects.link(o);o.location=(0,9.352,z);o.rotation_euler.x=math.pi/2;cu.materials.append(mat('land',(.66,.41,.20),.34,metal=.35,emit=.5))
for lo,la,big in [(13.4,52.5,.020),(-.1,51.5,.020),(139.7,35.7,.032),(55.3,25.2,.032)]:      # Berlin, London, Tokyo, home
    q=solid('city pin',geo(lo,la)[0],9.31,geo(lo,la)[1],man.ball(big,big,big,16),ribbon);q.scale=(big,big,1)
desk(0,7.80,z,4.7)
for i in range(3):
    x=(i-1)*1.31;t=19.1+.24*i;stand(x,7.86,z,1.0)
    screen(x,7.72,z+1.37,1.2,.84,film('shop'+str(i),[f'shop{i}0',(f'shop{i}1','y',t,t+.55)]+([('shop22','mix',20.35,20.5)] if i==2 else []),1.2),(1-i)*.13,.022)
    bevel(box(x,7.42,z+.82,.62,.2,.022,DARK),.008)
(x0,z0),(x1,z1)=geo(139.7,35.7),geo(55.3,25.2)
arc=[(x0+(x1-x0)*u,9.29-.2*math.sin(math.pi*u),z0+(z1-z0)*u+.34*math.sin(math.pi*u)) for u in [i/40 for i in range(41)]]
cu=bpy.data.curves.new('route','CURVE');cu.dimensions='3D';cu.bevel_depth=.0115;cu.bevel_resolution=2;cu.bevel_factor_mapping_end='SPLINE'
sp=cu.splines.new('POLY');sp.points.add(40)
for p,g in zip(sp.points,arc):p.co=(*g,1)
o=bpy.data.objects.new('route',cu);C.objects.link(o);cu.materials.append(flame);show(o,20.6);T0,T1=20.6,21.45
key(cu,'bevel_factor_end',[(T0+(T1-T0)*i/20,max(.001,ease(i/20))) for i in range(21)],inter='LINEAR')
q=solid('order',*arc[0],man.ball(.034,.034,.034,20),soft);q.scale=(.034,.034,1);show(q,20.45)
key(q,'location',[(T0+(T1-T0)*i/20,tuple(Vector(arc[int(ease(i/20)*39.99)]).lerp(Vector(arc[int(ease(i/20)*39.99)+1]),ease(i/20)*39.99%1))) for i in range(21)],inter='LINEAR')
for (x,h),t in [((x0,z0),20.45),((x1,z1),21.42)]:      # Tokyo calls, home answers
    q=torus(x,9.29,h,.085,.0065,flame,48,8);show(q,t);key(q,'scale',[(t+j*.4,(.25,)*3 if j==0 else (1.0 if j%2 else .72,)*3) for j in range(7)])
S=screen(2.08,9.12,z+2.36,1.15,.55,film('order',['order'],1.15),-.10,.014,gold);box(x0-2.08,.05,.28,.010,.010,z0-z-2.36-.30,gold).parent=S[0]
key(S[0],'scale',[(20.55,(.001,)*3),(20.85,(1.04,)*3),(21.0,(1,)*3)])
for s in [-1,1]:
    for i in range(9):bevel(box(s*3.78-.92+i*.075,12.3,z+1.545,.052,.24,.30+.05*(i%4),[wood,pale,steel][i%3]),.006)
    for i in range(2):      # framed stills of the film on one side, brass on the other
        if s<0:x=-4.28+i;bevel(box(x,12.345,z+2.35,.70,.07,.41,gold),.008);quad(.66,.371,cuts,x,12.303,z+2.555,((i+1)/3,0,(i+2)/3,1))
        else:rod(3.4+i*.75,12.3,z+2.345,.12,.34-.1*i,gold)
# --- the hand-over: as the camera climbs, the project rises through brass inlays in the slab edge
for n,t in [(9,10.35),(10,13.95),(11,18.05)]:
    boxes('inlay',[(i*.34,5.405,Z(n)-.62,.018,.02,.74) for i in range(-4,5)],gold)
    for i in range(-4,5):
        q=box(0,0,0,.022,.012,.15,soft);q.location=(i*.34,5.39,Z(n)-.62);a0=t+abs(i)*.07;show(q,a0,a0+.75);key(q,'location',[(a0,Z(n)-.62),(a0+.72,Z(n)-.03)],2)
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
AIMK=[(0,(-11,5,55)),(2.6,(-3,3,61)),(4.5,(0,3,70)),(6.2,(0,5,48)),(7.5,(0,8,41.87)),(9.78,(0,8,41.83)),(11.53,(0,8,46.98)),(13.45,(0,8,47.03)),(15.09,(0,8,51.77)),(17.59,(.2,8,51.87)),(19.28,(0,8,56.9)),(21.3,(0,8,56.91)),(22.94,(0,8,56.9))]
key(cam.data,'lens',[(0,34),(3,34),(6.6,28),(8.88,39),(10.7,35),(12.48,41),(14.6,34),(17.65,37),(19.52,35),(22.94,37)])
CAMK.insert(0,(-.75,(120,-301,121)));AIMK.insert(0,(-.75,(-13,5,54)))
for f in range(-18,551):
    cam.location=smooth(CAMK,f/24);aim.location=smooth(AIMK,f/24);cam.keyframe_insert('location',frame=f);aim.keyframe_insert('location',frame=f)
