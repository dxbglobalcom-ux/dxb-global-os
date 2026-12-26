from pathlib import Path
import sys,os
sys.dont_write_bytecode=True
dest=Path(__file__).resolve().parent
root=dest.parent.parent
kind=sys.argv[sys.argv.index('--')+1]
folder=root/('astra-c' if kind=='room' else 'astra-c2-en/phone')
a0_,a1_=(568,649) if kind=='room' else (650,743)
os.chdir(folder)
__file__=str(folder/'scene.py')
sys.argv=['blender','--',str(dest),'--set',kind]
exec(Path(__file__).read_text().split('L_ = [int(v)')[0])
r.engine='BLENDER_WORKBENCH'
r.image_settings.file_format='JPEG'
r.image_settings.quality=98
r.image_settings.color_mode='RGB'
r.resolution_percentage=100
r.use_motion_blur=False
sc.view_settings.look='None';sc.view_settings.view_transform='Standard';sc.view_settings.exposure=0
sc.display.render_aa='FXAA'
s=sc.display.shading;s.light='STUDIO';s.color_type='TEXTURE';s.show_specular_highlight=False
sc.world.color=(.5,.51,.53)
for m in bpy.data.materials:
    n=m.name
    c=dict(dark=.09,curt=.52,linen=.77,quilt=.41,wood=.19,hb=.26,night=.21,shade=.71,sund=1,far0=.38,far1=.27,far2=.15,window0=.6,window1=.58,hair=.09,glass=.02,satin=.26,cream=.57).get(n,.43)
    v=(c,c,c)
    if n.startswith(('skin','hands','nail')):v=(.86,.33,.51)
    if n.startswith('top'):v=(.45,.12,.24)
    if n=='sund':v=(1,.76,.32)
    if n=='Notification':
        nd=next(t for t in m.node_tree.nodes if t.type=='TEX_IMAGE');m.node_tree.nodes.active=nd
    m.diffuse_color=(*v,1)
if kind=='room':
    for f,c_ in [(568,.24),(597,.24),(636,.76)]:
        sc.world.color=(c_,c_,c_);sc.world.keyframe_insert('color',frame=f)
sc.frame_start=a0_;sc.frame_end=a1_;r.filepath=str(dest)+'/src'
bpy.ops.render.render(animation=True)
for f in range(a0_,a1_+1):(dest/f'src{f:04d}.jpg').replace(dest/f'{f+240:04d}.jpg')
