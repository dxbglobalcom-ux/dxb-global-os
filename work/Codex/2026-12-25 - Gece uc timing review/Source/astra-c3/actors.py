"""Porcelain / graphite articulated studio crew. Local +Y is the line of sight.
Mesh dimensions are specified in millimetres. Tracks are local to the root.
"""
import bpy
from math import sin, cos, pi, sqrt, exp, asin, atan2
from mathutils import Vector, Matrix, Euler

_TAU=2*pi
_MATS=(
    ('Nacre', (.775,.754,.704), .12,.29,.26),
    ('Satin', (.515,.531,.529), .31,.32,.16),
    ('Onyx', (.017,.023,.032), .36,.36,.15),
    ('Tendon', (.006,.008,.012), .07,.48,.03),
    ('Black glass', (.003,.005,.009), .4,.107,.58),
    ('Palladium', (.152,.179,.205), .81,.228,.2),
    ('Electrum', (.6,.335,.16), .84,.223,.15),
    ('Pilot', (.83,.765,.605), .32,.19,.3),
)
W,S,K,R,G,M,B,L=range(8)
def _mat(i):
    name,col,met,rough,coat=_MATS[i]
    key="Atelier | "+name
    m=bpy.data.materials.get(key)
    if m: return m
    m=bpy.data.materials.new(key)
    m.diffuse_color=(*col,1)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    for n,v in [('Base Color',(*col,1)),('Roughness',rough),('Metallic',met),('Coat Weight',coat),('Coat Roughness',rough*.65)]: p[n].default_value=v
    if i==L:
        p['Emission Color'].default_value=(1,.81,.55,1)
        p['Emission Strength'].default_value=2.8
    return m

def _pow(x,n): return (-1 if x<0 else 1)*abs(x)**n
def _vec(p): return Vector(p)*.001

class _Form:
    def __init__(self):
        self.v=[]; self.f=[]; self.m=[]
    def grid(self,rows,m,closed=True,cap=True):
        base=len(self.v); n=len(rows[0]); end=base+n*(len(rows)-1)
        for row in rows: self.v.extend(row)
        for i in range(len(rows)-1):
            mat=m[i] if isinstance(m,list) and closed else m
            for j in range(n if closed else n-1):
                a=base+i*n+j; b=base+i*n+(j+1)%n
                self.f.append((a,a+n,b+n,b)); self.m.append(mat[j] if isinstance(mat,list) else mat)
        if cap and closed:
            self.f.extend((tuple(range(base,base+n)), tuple(reversed(range(end,end+n)))))
            self.m.extend((m[0],m[-1]) if isinstance(m,list) else (m,m))
    def lathe(self,rings,m=W,n=32,p=1,c=(0,0,0),axis='Z',warp=None):
        rows=[]
        for ring in rings:
            z,rx,ry,cy,cx=(*ring,*([0]*(5-len(ring))))
            row=[]
            for j in range(n):
                t=_TAU*j/n
                x=rx*_pow(sin(t),p)+cx; y=ry*_pow(cos(t),p)+cy
                xyz=warp(x,y,z,t) if warp else (x,y,z)
                if axis=='X': xyz=xyz[2],xyz[0],xyz[1]
                elif axis=='Y': xyz=xyz[0],xyz[2],-xyz[1]
                row.append(tuple(q+o for q,o in zip(xyz,c)))
            rows.append(row)
        self.grid(rows,m)
    def ball(self,c,r,m=K,n=20,bands=10,p=1):
        a,b,d=r
        self.lathe([(d*sin(t),a*cos(t),b*cos(t)) for t in (pi*(i/bands-.5)*.995 for i in range(bands+1))],m,n,p,c)
    def bezel(self,c,r,d,m=M,axis='Z',n=24):
        h=d*.5; b=min(h*.68,r*.085)
        self.lathe([(-h,r-b,r-b),(b-h,r,r),(h-b,r,r),(h,r-b,r-b)],m,n,1,c,axis)
    def wire(self,pts,r,m=K,n=8):
        rows=[]; u=None
        for i,q in enumerate(pts):
            w=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
            if u is None: u=Vector((1,0,0)) if abs(w.x)<.9 else Vector((0,1,0))
            v=w.cross(u).normalized(); u=v.cross(w)
            rows.append([tuple(Vector(q)+r*(sin(_TAU*j/n)*u+cos(_TAU*j/n)*v)) for j in range(n)])
        self.grid(rows,m)
    def mesh(self,name):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([tuple(a*.001 for a in p) for p in self.v],[],self.f)
        palette=sorted(set(self.m))
        for m in palette: mesh.materials.append(_mat(m))
        mesh.polygons.foreach_set('material_index',[palette.index(v) for v in self.m])
        mesh.polygons.foreach_set('use_smooth',[True]*len(self.f))
        mesh.update()
        return mesh

def _object(parent,name,build=None,loc=(0,0,0),rot=(0,0,0)):
    key='Nº7 | '+name
    mesh=None
    if build:
        mesh=bpy.data.meshes.get(key)
        if mesh is None:
            b=_Form(); build(b); mesh=b.mesh(key)
    ob=bpy.data.objects.new(key,mesh)
    bpy.context.collection.objects.link(ob)
    ob.parent=parent; ob.location=_vec(loc); ob.rotation_euler=rot
    if mesh is None: ob.empty_display_size=.06
    return ob

def _head(b):
    # The variable meridian follows the cheeks, then rolls into the brow.
    # Alternating radial offsets model the gasket and the machined glass edge.
    prof=[ # h, breadth, depth, offset, lens angle
        (-11,20,20,50,.05),(-9,33,37,44,.48),(-5,42,49,38,.68),
        (1,49,57,33,.817),(11,56,66,26,.90),(27,63,76,18,1.016),
        (49,71,86,10,1.163),(75,79,94,5,1.304),(102,84,100,2,1.407),
        (129,86,103,0,1.479),(150,86,103,-2,1.514),(169,84,101,-4,1.50),
        (183,80,96,-6,1.449),(193,75,90,-7,1.34),(201,69,83,-8,1.17),
        (206,64,78,-9,.981),(210,60,73,-9,.758),(213,56,69,-9,.465),
        (214.7,53.5,66,-9,.192),(215,53,65.6,-9,.003),
        (220,44,55,-9,.003),(225,31,40,-9,.003),(228,18,23,-9,.003),(229.4,6,8,-9,.003)]
    fine=[]
    for i in range(len(prof)-1):
        a,b0,c,d=(prof[max(0,min(i+k,len(prof)-1))] for k in (-1,0,1,2))
        fine.append(b0)
        if i==18: fine.append(tuple((u+v)/2 for u,v in zip(b0,c))); continue
        fine.append(tuple((9*(u+v)-w-z)/16 for w,u,v,z in zip(a,b0,c,d)))
    prof=fine+[prof[-1]]
    def seam(a,xr,yr,cy,h,t,off=0):
        return ((xr+off)*sin(t),(yr+off)*cos(t)+cy,h)
    # Continuous shell plus a separate black-glass visor with an undercut lip.
    b.lathe([q[:4] for q in prof],W,72)
    rows=[]
    for h,xr,yr,cy,a in prof[:39]:
        row=[]
        for t in [-a+2*a*j/56 for j in range(57)]:
            k=abs(t)/a
            row.append(seam(a,xr,yr,cy,h,t,2.4+1.9*(1-k*k)))
        rows.append(row)
    b.grid(rows,G,False,False)
    for s in (-1,1):
        rim=[]
        for h,xr,yr,cy,a in prof[:39]:
            rim.append([seam(a,xr,yr,cy,h,s*(a+k/xr),off) for k,off in [(0,2.4),(.7,1.96),(1.2,.9),(2.3,.85),(2.6,.945),(3.1,.94),(3.7,-.6)]])
        b.grid(rim if s==1 else [list(reversed(r)) for r in rim], [G,K,R,B,B,K] if s==1 else [K,B,B,R,K,G],False,False)
        # Recessed acoustic pick-up.
        for x,r,d,m in [(80.4,23.5,4.4,R),(82.2,21.8,4.3,S),(84.6,18.3,1.5,B),(85.1,17.1,1.4,W),(85.8,6.6,1.4,K),(86.55,3.8,1,G)]:
            b.bezel((s*x,-20,102),r,d,m,'X',36)
        for j in range(3): b.ball((s*86.35,-20+4*(j-1),90),(1,1,1),K,8,4)
        # Three internal aperture dots sit flush inside the polished mask.
        for t,r in [(.37,2.2),(.445,.85),(.49,.85)]:
            b.ball((s*89.75*sin(t),107.15*cos(t),130),(r,r,r),M,12,6)
    b.bezel((0,107.23,129),1.25,1.4,L,'Y',16)
    # Occipital sensor and inset exhaust at rear.
    b.lathe([(35,7,5,-58),(48,10,4,-76),(74,11,3,-88),(103,8,3,-97),(112,5,2,-98)],K,16,.68)
    for z in range(65,100,6):
        y=-92-(z-75)*.315
        b.wire([(-5.4,y+.1,z),(0,y-.22,z),(5.4,y+.1,z)],.84,M)

def _neck(b):
    b.lathe([(512,51,48),(540,51,47),(571,45,46),(620,44,43),(634,42,44)],R)
    for z in range(570,629,6): b.bezel((0,0,z),46,4.6,K,'Z',32)
    b.bezel((0,0,562),55,5,B)
    b.bezel((0,0,566),53,3,M)
    for s in [-1,1]:
        b.wire([(s*55,4,545),(s*48,1,572),(s*43,-13,601),(s*40,-24,611)],6.5,M,12)
    b.lathe([(526,42,14,-53),(558,37,13,-50),(584,31,12,-40),(610,29,14,-38),(623,29,12,-32)],W,28)
def _body(b):
    # Flexible interior, stacked floating abdominal plates.
    b.lathe([(-66,99,81),(-25,137,102),(27,145,111),(102,106,82),(190,104,78),(309,127,87),(400,143,96),(484,134,74),(521,79,61)],R,40,.9)
    b.lathe([(-66,81,69),(-55,117,95),(-21,141,108),(7,153,113),(35,149,110),(56,136,104),(69,117,93)],W,40,.88,warp=lambda x,y,z,t:(x,y,z+22*abs(sin(t))*(z+66)/135))
    for j in range(5):
        h=75+j*40; rx=119+((j-1)**2)*1.22; ry=91+j*1.2
        b.lathe([(h,rx-2,ry-3),(h+7,rx,ry),(h+28,rx+2,ry+1),(h+34,rx,ry-1)],K if j<2 else S,36,.86,warp=lambda x,y,z,t:(x,y,z+15*abs(sin(t))))
    def hem(x,y,z,t): return x,y+(z-310)*.035,z+(1-min(1,(z-225)/222))*37*abs(sin(t))**1.8
    profile=[(221,133,98),(224,139,102),(229,141,104),(249,145,106),(289,158,109),(334,174,116),(374,186,121),(410,190,122),(442,187,115),(468,176,105),(488,166,96),(507,150,87),(520,130,80),(534,108,76),(546,84,71),(553,74,68),(554,65,60)]
    b.lathe(profile, [K,B]+[W]*14,64,.89,warp=hem)
    # Side seams trace the scapulae and converge between the shoulder blades.
    for s in [-1,1]:
        path=[]
        for (z,rx,ry),d in zip(profile[3:16], [1.32,1.24,1.17,1.06,.964,.89,.83,.803,.78,.765,.814,.976,1.161]):
            x=rx*sin(d)**.89; y=-ry*cos(d)**.89
            path.append(hem(s*x,y,z,pi-d))
        b.wire(path,.96,S)
        for z,r in [(450,27),(370,22)]:
            b.bezel((s*182,0,z),r,15,K,'X')
    # A thin service spine runs up to the nape.
    b.lathe([(244,4,4,-101),(264,13,7,-105),(307,17,7,-112),(379,21,6,-118),(409,21,6,-118),(438,20,6,-113),(468,16,6,-100),(494,13,6,-87),(520,10,6,-73),(543,6,5,-64)],S,20,.72)
    b.lathe([(278,4,4,-110),(311,8,5,-115),(380,10,5,-121),(410,10,5,-121),(439,10,4,-116),(461,8,3,-107),(483,6,4,-95)],K,20,.7)
    for z in range(345,433,8): b.wire([(-6,-126+(.00093*(z-392)**2),z),(6,-126+(.00093*(z-392)**2),z)],1.4,M)
    b.bezel((0,-124,415),3.7,3,B,'Y')
    b.bezel((0,-125.6,415),2.1,1,L,'Y')
    b.bezel((0,126.3,417),12,2.4,B,'Y')
    b.bezel((0,128,417),10.8,2.2,K,'Y')
    b.wire([(-4,129.5,413),(0,129.5,422),(4,129.5,413)],.95,L)

def _upper(b):
    b.ball((0,0,0),(61,62,54),K,32,14)
    b.lathe([(-292,33,35),(-265,44,44),(-212,45,49),(-84,58,57),(-36,54,55)],K)
    b.lathe([(-244,43,46),(-240,47,49),(-226,49,51),(-181,55,55),(-139,59,59),(-95,59,62),(-77,57,61),(-72,54,58)],W,32,.92,warp=lambda x,y,z,t:(x,y,z+15*cos(t)))
    b.lathe([(-77,60,63),(-73,65,68),(-53,71,76),(-24,74,79),(2,72,76),(23,66,70),(41,53,57),(54,35,39),(60,14,18),(61,4,5)],[K]+[W]*9,36,1,warp=lambda x,y,z,t:(x,y,z+15*cos(t)*(61-z)/138))
    for s in [-1,1]:
        b.wire([(s*rx,0,z) for z,rx in [(-240,47),(-226,49),(-181,55),(-139,59),(-95,59),(-77,57)]],.88,S)
    b.bezel((0,0,-253),44.3,4,B)
    b.bezel((0,0,-264),44.2,11,M)
def _lower(b):
    b.ball((0,0,0),(43,46,46),R)
    for s in [-1,1]:
        for x,r,d,m in [(39,29,8,K),(43,23,4,M),(45,19,3,K),(47,7,2,B)]:
            b.bezel((s*x,0,0),r,d,m,'X')
    b.lathe([(-275,25,24),(-237,29,28),(-152,39,39),(-44,47,43),(-18,37,36)],K)
    b.lathe([(-238,30,30),(-234,34,32),(-212,35,34),(-175,39,37),(-111,49,44),(-78,52,48),(-56,51,48),(-39,46,43),(-35,42,40)],W,32,.82,warp=lambda x,y,z,t:(x,y,z-15*cos(t)*(z+238)/203))
    for s in [-1,1]:
        b.wire([(s*rx,0,z) for z,rx in [(-234,34),(-212,35),(-175,39),(-111,49),(-78,52),(-56,51),(-39,46)]],.91,S)
    b.bezel((0,0,-243),31,5,B)
    for j in range(3): b.bezel((0,0,-250-6*j),29,4,M)
def _palm(b,s):
    b.ball((0,0,0),(26,26,21),K)
    b.lathe([(0,23,17),(25,33,19),(59,42,18),(83,40,13),(88,35,10)],R,24,.82,axis='Y')
    b.lathe([(5,21,8),(21,30,10),(58,41,9),(73,39,7),(79,33,6)],W,28,.76,(0,0,11),'Y')
    for j in range(4):
        x=s*(j-1.5)*20
        b.wire([(x*.625,24,21-abs(x)*.088),(x,58,20-abs(x)*.089),(x,70,17.4-abs(x)*.092)],.66,S)
    b.wire([(-s*24,26,0),(-s*45,46,-7),(-s*55,66,-16)],9,K,12)
    b.wire([(-s*29,28,6),(-s*44,43,-1)],9.4,W,12)
    b.ball((-s*55,67,-16),(10,10,10),M,12,8)
    b.wire([(-s*55,67,-16),(-s*55,88,-21)],8,W,12)
    b.ball((-s*55,88,-22),(7,8,7),K,12,6)

def _digit(b):
    def joint(y,z,r):
        b.ball((0,y,z),(r,r,r),K,12,6)
        b.bezel((0,y,z),4,2*r+.1,M,'X',12)
    joint(0,0,8.6)
    b.lathe([(4,7,6),(7,8.65,8.3),(25,8,7),(30,6.6,6)],W,12,.87,axis='Y')
    joint(33,0,7.3)
    b.wire([(0,36,-1),(0,49,-6)],7.05,W,12)
    joint(52,-8,6.84)
    b.wire([(0,54,-10),(0,64,-18)],6.85,W,12)
    b.ball((0,65,-20),(6,7,6.3),R,12,6)
def _thigh(b):
    b.ball((0,0,0),(68,72,76),R)
    b.lathe([(-427,47,45),(-387,50,53),(-73,72,79),(-21,62,69)],K)
    b.lathe([(-377,48,53),(-373,53,57),(-337,54,60),(-265,59,68),(-170,72,83),(-114,75,86),(-72,72,82),(-45,64,76),(-38,56,70)],W,32,.92,warp=lambda x,y,z,t:(x,y,z+22*cos(t)*(z+377)/340))
    b.bezel((0,0,-386),53,6,B)
def _shin(b):
    b.ball((0,0,0),(52,56,53),K)
    for s in (-1,1):
        b.bezel((s*48,0,0),33,9,M,'X')
        b.bezel((s*53,0,0),28,5,K,'X')
        b.bezel((s*56,0,0),12,2,B,'X')
    b.lathe([(-437,34,32),(-358,35,34),(-92,51,60),(-12,39,43)],K)
    b.lathe([(-384,35,39),(-379,39,43),(-301,43,47,-2),(-186,54,61,-4),(-129,59,70,-7),(-76,58,60,-4),(-48,47,53),(-42,45,48)],W,32,.90,warp=lambda x,y,z,t:(x,y,z+24*cos(t)*(z+384)/342))
    b.bezel((0,0,-392),37,5,B)
    b.ball((0,45,-20),(44,21,55),S)
def _boot(b):
    b.lathe([(-80,50,115,53),(-77,56,121,54),(-64,57,123,54),(-59,56,122,54),(-55,55,121,55)],K,36,.69)
    b.lathe([(-60,55,120,54),(-51,56,122,54),(-34,55,118,52),(-24,52,101,39),(-12,48,73,18),(8,43,53,4),(22,35,39)],W,36,.72)
    b.bezel((0,0,13),38,22,K)

def _chair(b):
    b.lathe([(380,162,165,32),(391,196,196,36),(413,214,209,38),(439,217,211,39),(453,203,201,40),(459,164,183,42)],R,36,.63)
    b.lathe([(374,130,148,30),(381,184,184,30),(397,215,210,38),(412,216,212,37)],M,36,.63)
    b.bezel((0,0,229),33,299,M)
    b.bezel((0,0,161),43,195,K)
    b.bezel((0,0,93),54,42,M)
    for j in range(5):
        a=j*_TAU/5; x=sin(a); y=cos(a)
        b.wire([(x*39,y*39,89),(x*219,y*219,70),(x*282,y*282,54)],17,M)
        b.ball((x*282,y*282,29),(30,30,29),R)
    b.lathe([(431,98,25,-167),(463,163,36,-169),(508,186,44,-159),(565,179,43,-154),(647,159,38,-150),(729,159,33,-154),(767,134,30,-156),(778,105,24,-157),(783,74,15,-157)],K,32,.78,warp=lambda x,y,z,t:(x,y+34*sin(t)**2,z))
    b.wire([(0,-85,383),(0,-197,414),(0,-209,500),(0,-191,653),(0,-185,734)],13,M,14)

def _key(ob,attr,v,f):
    setattr(ob,attr,v)
    ob.keyframe_insert(data_path=attr,frame=f)
def _aim(ob,a,d,f):
    # Local -Z follows bone. Preserve a lateral bend axis.
    z=(a-d).normalized(); y=z.cross(Vector((1,0,0))).normalized(); x=y.cross(z)
    mat=Matrix((x,y,z)).transposed()
    e=mat.to_euler('XYZ',ob.rotation_euler)
    _key(ob,'location',a,f); _key(ob,'rotation_euler',e,f)

def robot(x,y,z,yaw=0,mode='type',phase=0):
    """Build a linked, independently posed crew member. phase is in seconds."""
    if mode not in ('type','direct','watch'): raise ValueError(mode)
    seated=mode=='type'
    root=_object(None,'Crew '+mode)
    root.location=(x,y,z); root.rotation_euler.z=yaw
    hip=.552 if seated else .955
    if seated: _object(root,'Studio stool',_chair)
    chest=_object(root,'Carapace',_body,(0,0,hip*1000))
    _object(chest,'Cervical',_neck,(0,18,0))
    head=_object(chest,'Lens',_head,(0,24,618))
    arms=[]
    for s in (-1,1):
        h=Vector((s*.092,0,hip))
        k=Vector((s*(.136 if seated else .100),(.421 if seated else .028),(.514 if seated else .521)))
        a=Vector((s*(.14 if seated else .113),(.472 if seated else -.018)+s*.048,.080))
        for name,fn,start,end,length in [('Femur',_thigh,h,k,.427),('Tibia',_shin,k,a,.437)]:
            obj=_object(root,name,fn,1000*start)
            v=(start-end).normalized(); lateral=v.cross(Vector((1,0,0))).normalized(); obj.rotation_euler=Matrix((lateral.cross(v),lateral,v)).transposed().to_euler()
            obj.scale.z=(end-start).length/length
        _object(root,'Instep',_boot,1000*a,(0,0,-s*.105))
        upper=_object(root,'Humerus',_upper); lower=_object(root,'Radius',_lower)
        hand=_object(root,'Metacarpus '+str(s),lambda b:_palm(b,s))
        fingers=[]
        for j in range(4):
            q=_object(hand,'Digit',_digit,((j-1.5)*s*20,81-(0,0,3,10)[j],1))
            q.scale.y=(.99,1.08,1,.84)[j]; q.rotation_euler.z=-s*(j-1)*.046
            fingers.append(q)
        arms.append((s,upper,lower,hand,fingers))
    def keystance(s,t):
        return (Vector((s*(.114+.018*sin(3.43*t+s)+.01*sin(t*7)),.312+.016*sin(4*t+2*s),.804+.004*sin(7*t+2*s))),
                (-.044+.022*sin(t*6+s),.029*sin(t*5),s*.17))
    for f in range(144,577,6):
        t=f/24+phase
        cue=exp(-((t%4.5-2.0)/.72)**2)
        lean=(-.111 if seated else -.042)+.021*sin(1.73*t)
        turn=.042*sin(t*1.52) if seated else .105*sin(t*.99)+(.097*cue if mode=='direct' else 0)
        rot=Euler((lean,.014*sin(t*1.28),turn))
        _key(chest,'rotation_euler',rot,f)
        glance=exp(-((t%4.8-2.4)/.59)**2)
        nod=.055*sin(2.94*t)
        pitch=(-.157-.44*glance if seated else -.106-.16*glance)+nod
        _key(head,'rotation_euler',(pitch,.048*sin(1.53*t),(.13 if seated else .29)*sin(t*1.86)+.044*sin(t*3.2)),f)
        for s,up,lo,hand,digits in arms:
            sh=rot.to_matrix()@Vector((s*.207,.014,.468))+chest.location
            if seated:
                wrist,palm=keystance(s,t)
                guide=Vector((s*.29,.005,.744))
            elif mode=='direct' and s==1:
                wrist=Vector((.308+.066*sin(t*1.9),.337+.115*cue,1.24+.143*cue+.051*sin(2.2*t)))
                palm=(.417+.85*cue,-.48,.3+.14*sin(t*2))
                guide=Vector((.412,.119,1.166))
            else:
                wrist=Vector((s*.245,.126+.041*sin(t*1.9+s),.894+.012*sin(t*1.3)))
                palm=(-1.41,0,-s*1.36)
                guide=Vector((s*.251,-.032,1.125))
            v=wrist-sh; u=v.normalized(); along=(v.length**2+.302**2-.275**2)/(2*v.length)
            projected=guide-sh; bend=(projected-u*projected.dot(u)).normalized()
            elbow=sh+u*along+bend*sqrt(max(.00001,.302**2-along**2))
            _aim(up,sh,elbow,f); _aim(lo,elbow,wrist,f)
            _key(hand,'location',wrist,f); _key(hand,'rotation_euler',palm,f)
            if not seated:
                for j,q in enumerate(digits):
                    q.rotation_euler.x=(-.1-(.075 if j==0 else .44)*(1.1-cue) if mode=='direct' and s==1 else -.52+.085*sin(t*2+j))
                    q.keyframe_insert(data_path='rotation_euler',index=0,frame=f)
    if seated:
        for s,up,lo,hand,digits in arms:
            for j,q in enumerate(digits):
                for f in range(144,577,2):
                    t=f/24+phase
                    stroke=max(0,sin((14.2+j*1.05)*t+s+j*2.7))**2
                    wrist,palm=keystance(s,t)
                    mat=Euler(palm).to_matrix()
                    base=wrist.z+(mat@q.location).z
                    m=mat@Matrix.Rotation(q.rotation_euler.z,3,'Z')
                    # Solve pad height above the deck, allowing two millimetres of travel.
                    along=.065*q.scale.y; low=-.020
                    u=m[2][1]*along+m[2][2]*low
                    v=m[2][2]*along-m[2][1]*low
                    h=.774+.002*sin(t*6+j)*(1-stroke)-.0146*stroke+.0063
                    q.rotation_euler.x=asin(max(-1,min(1,(h-base)/sqrt(u*u+v*v))))-atan2(u,v)
                    q.keyframe_insert(data_path='rotation_euler',index=0,frame=f)
    return root
