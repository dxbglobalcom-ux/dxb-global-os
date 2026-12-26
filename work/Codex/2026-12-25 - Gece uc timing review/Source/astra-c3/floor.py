"""C3, three miniatures in the existing tower. Frame numbers are final 24fps timeline frames."""
from pathlib import Path
import sys,math,time,subprocess
ROOT=Path(__file__).resolve().parent
OLD=ROOT.parent/'astra-c2-en'
sys.path[:0]=[str(ROOT),str(OLD)]
# Reuse C2 production geometry, lens interpolation, renderer and house materials.
def source(filename):return (OLD/filename).read_text()
exec(source('scene.py').split('refresh=[]')[0])
r.image_settings.color_mode='RGB'
sc.frame_end=839
sc.view_settings.exposure=-.87
sc.render.film_transparent=False
a,b=map(int,A[1].split(':')) if ':' in A[1] else (0,0)
frames=list(range(a,b+1)) if a else list(map(int,A[1].split(',')))
OUT.mkdir(exist_ok=True,parents=True)
if '--block' in A:
    def robot(x,y,z,yaw=0,mode='type',phase=0):
        ht=1.33 if mode=='type' else 1.8
        bevel(box(x,y,z+ht-.7,.41,.25,.46,WHITE),.079)
        bevel(box(x,y,z+ht-.21,.19,.215,.23,WHITE),.08)
        return box(x,y,z,.27,.25,ht-.68,DARK)
else:
    from actors import robot
exec(source('city.py').replace('8,9,10,11','8,9,10'))
exec('import numpy as np\n'+'def smooth('+source('tower.py').split('def smooth(')[1].split('# One continuous')[0])
# Draw only occupied floors in each pass.
refresh=[]
graphite=mat('basalt',(.046,.060,.071),.24,metal=.38)
birch=mat('ash',(.39,.202,.105),.39)
brushed=mat('titanium',(.57,.58,.60),.23,metal=.84)
em=mat('milky glass',(1,.90,.72),emit=3.0)
floormat=mat('grey stone',(.108,.113,.121),.29,metal=.16)
green=mat('emerald glass',(.033,.134,.127),.32,metal=.28)
opal=mat('porcelain',(.78,.765,.69),.23)
def tray(x,y,z,w,d,h,m=graphite,edge=.015):
    return bevel(box(x,y,z,w,d,h,m),edge)
def screen(name,x,y,z,w,h,lum=1.1,twist=0):
    seq={'live':(248,338),'design':(165,251),'code0':(254,338),'web':(254,338),'phone':(254,338),'map':(439,549),'feed':(336,451),'edit':(336,451)}
    def file(f):
        if name not in seq:return OLD/'art'/(name+'.png')
        a,b=seq[name];u=max(a,min(b,f-18))
        if name=='web' and u<289:return ROOT/'art'/f'build-{u:04d}.png'
        if name=='feed':return OLD/'feed'/f'{u:04d}.png'
        return (ROOT if name=='live' else OLD)/'art'/f'{name}-{u:04d}.png'
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(file(frames[0])),check_existing=True)
    e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=lum;nt.links.new(t.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0])
    o=mesh(name,[(i*w/2,0,j*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(0,1,2,3)],m)
    o.location=(x,y,z);o.rotation_euler.z=twist
    uv=o.data.uv_layers.new()
    for i,pt in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=pt
    bezel=.013 if w<1 else .032
    tray(0,.026,-h/2-bezel,w+2*bezel,.049,h+2*bezel,graphite,.009).parent=o
    tray(0,.056,-h/2-bezel,w+2*bezel,.022,h+2*bezel,brushed,.009).parent=o
    if name in seq:refresh.append((t.image,file))
    return o
def label(text,x,y,z,size,m=em):
    cu=bpy.data.curves.new('lobby typography','FONT')
    cu.body=text;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size;cu.extrude=.004
    cu.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',check_existing=True)
    o=bpy.data.objects.new('wayfinding',cu);C.objects.link(o);o.rotation_euler.x=math.pi/2;o.location=(x,y,z);cu.materials.append(m)
def plant(x,y,z,scale=1):
    rod(x,y,z,.215*scale,.52*scale,graphite)
    rod(x,y,z+.48*scale,.221*scale,.024*scale,gold)
    for i in range(15):
        u=i*2.39;h=R.uniform(.22,.58)*scale
        q=bpy.data.objects.new('blade',man.lathe('blade',man.ball(.097,.024,h),mat('monstera',(.054,.194,.079)),.097*scale,.024*scale,seg=9))
        C.objects.link(q);q.location=(x+math.cos(u)*.15*scale,y+math.sin(u)*.15*scale,z+.37*scale+h);q.rotation_euler=(.48,0,u+1.57)
def desk(x,y,z,mode='web',staff=True):
    tray(x,y+.67,z+.681,2.035,.80,.059,wood,.019)
    box(x,y+.263,z+.692,1.97,.012,.008,gold)
    for s in [-1,1]:
        tray(x+s*.88,y+.66,z,.073,.64,.69,graphite)
        rod(x+s*.372,y+.93,z+.74,.024,.44,brushed)
        tray(x+s*.372,y+.895,z+.741,.24,.18,.012,brushed)
    tray(x,y+.447,z+.741,.45,.17,.014,graphite,.005)
    boxes('keyboard',[(x+(i-6.5)*.030,y+.446+(j-2)*.028,z+.755,.026,.023,.006) for j in range(5) for i in range(14)],steel)
    tray(x+.36,y+.44,z+.741,.157,.157,.01,brushed,.004)
    for j,keyname in enumerate({'web':['live','web'],'cad':['design','code0'],'film':['edit','feed'],'market':['shop1','shop2']}[mode]):
        s=2*j-1
        screen(keyname,x+s*.375,y+.852,z+1.14,.718,.478,1.79 if j==0 else 1.22,-s*.105)
    if staff:robot(x,y,z,0,'type',R.random()*4)
def room(n):
    z=Z(n)
    cool=n==10
    box(0,14.7,z+.002,33.2,18.42,.011,floormat)
    boxes('joints',[(x,14.7,z+.013,.009,18.4,.001) for x in range(-16,17,2)]+[(0,y,z+.013,33,.009,.001) for y in range(6,24,2)],graphite)
    box(0,13,z+4.49,33,21.8,.12,graphite)
    box(0,5.46,z-.35,33,.12,.35,graphite)
    box(0,5.39,z-.081,32,.03,.022,em)
    # Bronze ceiling baffles, long pools of indirect light.
    boxes('reeds',[(i*.23,14.5,z+4.36,.06,18,.13) for i in range(-65,66)],wood if not cool else steel)
    for x in [-8,-5.1,-2.62,2.62,5.1,8]:
        box(x,14,z+4.25,.148,17,.106,graphite)
        box(x,14,z+4.24,.104,16.9,.012,em if not cool else ice)
    for y in [6.8,11.9,17.4,21.4]:
        for side in [-1,1]:
            x=side*4.77
            box(x,y,z,.345,.37,4.4,graphite)
            box(x-side*.15,y-.19,z+.08,.024,.02,4.05,line)
            box(side*7.9,y,z+3.99,5.94,.11,.08,em)
    for side in [-1,1]:
        x=side*9.3
        box(x,14.7,z,.14,18.4,4.43,glazing)
        boxes('walnut',[(x-side*.12,5.67+.157*j,z,.118,.074,4.42) for j in range(114) if j%39<25],wood)
        for i in range(3):
            y=8.5+4.8*i
            lamp('AREA',(side*4.2,y,z+3.99),370 if n!=9 else 180,COOL if side==-1 else WARM,4.2,(side*3,y+.1,z+.3),False,1.36)
            desk(side*6.37,7.44+i*4.05,z,('cad','market','film')[i],False)
            plant(side*4.39,7.75+i*5.2,z,1.36)
    # Midnight panorama beyond the glass.
    box(0,23.5,z,21,.14,4.51,glazing)
    boxes('window mullions',[(i*1.41,23.3,z,.075,.16,4.42) for i in range(-7,8)],graphite)
    for shade in citylights:
        boxes('skyline bokeh',[(R.uniform(-10,10),23.17,z+R.uniform(.3,3.8),.085,.024,.047) for _ in range(68)],shade)
    lamp('AREA',(-1.85,7.8,z+4.17),475 if n!=9 else 180,WARM,4.3,(0,9.3,z+.86),True,2.3)
    lamp('AREA',(2,12.85,z+3.89),569,COOL,3.2,(.2,8.2,z+1.15),True,1.6)
    lamp('AREA',(0,18.9,z+4.1),410,WARM,5,(0,16.8,z+.5),False,2.2)
def workplace():
    z=40
    desk(0,9.54,z)
    for s in [-1,1]:
        desk(3.21*s,7.01,z,'cad' if s<0 else 'market')
        desk(3.07*s,11.02,z,'film' if s>0 else 'cad',s<0)
        desk(3.06*s,15.29,z,'cad',False)
        desk(1.34*s,18.19,z,'web',False)
        for k in range(8):
            box(s*(2.49+k*.116),13.56,z,.045,.086,4.2,wood)
    robot(-1.16,8.57,z,-1.77,'direct',1.64)
    robot(1.63,10.57,z,2.09,'watch',.43)
    screen('design',0,13.50,z+2.061,4.64,2.785,1.1)
    box(0,13.65,z+.11,4.92,.17,3.98,graphite)
    label('08    /    DESIGN    +    SOFTWARE',0,13.48,z+3.777,.262)
    for x in [-2.4,2.4]:box(x,13.48,z+.51,.018,.02,3.12,line)
    lamp('AREA',(1.44,10.37,z+1.78),24,(.54,.72,1),.33,(-.08,9.54,z+1.15),False,1.1)
    lamp('AREA',(-1.25,9.94,z+1.75),21,(1,.59,.27),.56,(0,9.6,z+.85),False,.82)
    lamp('AREA',(0,10.32,z+1.55),31,(.75,.9,1),1.2,(0,9.55,z+1.26),False,.45)
def soundstage():
    z=45
    studio=source('studio.py').replace('z=Z(10)','z=Z(9)').replace('[-18,18]','[-2.25,2.25]').replace('(12.3,9)','(12.3,4.43)')
    exec(studio,globals())
    for s in (-1,1):
        desk(s*3.48,9.02,z,'film')
        desk(s*3.13,14.68,z,'film',False)
        for y in [10.82,15.9]:
            for x in [s*2.35,s*4.48]:
                rod(x,y,z,.044,4.3,brushed)
            box(s*3.38,y,z+3.76,2.25,.061,.061,line)
        screen('edit' if s<0 else 'feed',s*3.45,10.67,z+2.4,2.132,1.21,1.39)
        plant(s*5.31,9.2,z,1.6)
    robot(-2.10,7.51,z,-1.37,'direct',.07)
    robot(2.29,7.89,z,1.83,'watch',.42)
    box(-3.45,10.71,z+1.482,2.17,.085,.312,graphite)
    label('09    /    FILM',-3.45,10.64,z+1.638,.221)
    screen('feed',0,-.268,.365,.424,.239,1.4).parent=head
def markets():
    z=50
    for s in [-1,1]:
        desk(s*2.82,7.31,z,'market')
        desk(s*1.41,10.46,z,'market')
        desk(s*5.19,13.24,z,'web',False)
        plant(s*3.92,12.33,z,1.46)
        for k in range(12):box(s*(3.92+k*.135),14,z,.07,.131,4.49,wood)
        box(s*3.885,13.85,z+.29,.037,.058,3.91,line)
    robot(2.91,11.74,z,1.13,'direct',1.93)
    robot(-1.55,7.99,z,-2.36,'watch',.82)
    box(0,14.17,z+.07,7.78,.26,4.38,graphite)
    screen('map',0,13.96,z+2.765,7.33,2.174,1.45)
    label('10    /    GLOBAL COMMERCE',0,13.89,z+4.139,.301)
    for i in range(3):screen('shop'+str(i),(i-1)*2.46,13.91,z+.93,2.37,1.245,1.49)
    lamp('AREA',(0,13.67,z+3.91),240,(.41,.7,1),6.2,(0,10,z+.91),False,.6)
for n in (8,9,10):
    if min(frames)<197 or any((8 if f<361 else 9 if f<458 else 10)==n for f in frames):
        room(n)
        [workplace,soundstage,markets][n-8]()
cam=bpy.data.objects.new('dolly',bpy.data.cameras.new('lens'));C.objects.link(cam);sc.camera=cam
# Match the camera curve of the C2 city right across the splice.
oldcam=source('tower.py')
exec('CAMK='+oldcam.split('CAMK=')[1].split('for f in range(-18')[0])
cam.data.clip_start=.017;cam.data.clip_end=4000
# Lens, dolly and point of interest. Hard cuts are on the product and the next workstation.
path=[
 (126, [28,-92,71,0,3,70,31]),(166.8,[7,-29,52,0,5,48,28]),(198,[.66,-.94,42.85,0,10,41.97,24]),
 (223,[.24,4.10,41.87,-.33,11,41.64,23]),(246,[.875,7.22,41.578,.00,10.6,41.390,25]),
 (267,[1.073,8.945,41.568,-.036,10.140,41.002,28]),
 (292,[.87,9.264,41.501,-.033,10.19,40.978,25.9]),
 (317,[.61,9.37,41.42,.051,10.22,41.005,23.2]),
 (339,[.463,9.39,41.348,.154,10.275,41.09,24.3]),
 (360,[.362,9.417,41.278,.332,10.344,41.133,33])]
stage=[(361,[-2.81,1.15,47.56,.32,9.34,46.84,25]),(394,[-1.39,3.29,46.81,.17,8.98,46.73,24]),(421,[.11,4.01,46.64,.02,8.85,46.73,25]),(457,[1.34,5.08,46.73,-.08,8.88,46.89,27])]
sales=[(458,[1.339,.67,52.386,-.79,11.91,51.57,25]),(486,[.69,4.967,51.598,-.27,12.87,51.71,24]),(510,[.389,7.511,51.83,0,13.7,51.881,23]),(536,[.163,8.85,52.124,-.09,13.92,52.123,22.8]),(567,[-.251,9.352,52.40,-.12,13.93,52.38,22.4])]
def heat():
    return int(subprocess.check_output(['nvidia-smi','--query-gpu=temperature.gpu','--format=csv,noheader,nounits']).decode().splitlines()[0])
for f in frames:
    target=OUT/f'{f:04d}.png'
    if target.exists() and '--replace' not in A:continue
    for im,file in refresh:
        fn=str(file(f))
        if im.filepath!=fn:im.filepath=fn;im.reload()
    # C2 lens F-curves otherwise override this camera at render evaluation.
    if f >= 458 and cam.data.animation_data:cam.data.animation_data_clear()
    sc.frame_set(f-18)
    pos=smooth(path if f<361 else stage if f<458 else sales,f)
    if f<198:
        t=(f-18)/24
        amount=max(0.,min(1.,(f-158)/40))
        k=amount*amount*(3-2*amount)
        prev=np.r_[smooth(CAMK,t),smooth(AIMK,t),cam.data.lens]
        pos=prev*(1-k)+pos*k
        sc.view_settings.exposure=-.87*k
    else:sc.view_settings.exposure=-.87
    cam.location=pos[:3];cam.rotation_euler=(Vector(pos[3:6])-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=pos[6]
    temp=heat()
    if temp>=75:
        while heat()>65:time.sleep(3)
    print('FRAME',f,'TEMP',temp,flush=True)
    r.filepath=str(target);bpy.ops.render.render(write_still=True)
print('COMPLETE',len(frames),flush=True)
