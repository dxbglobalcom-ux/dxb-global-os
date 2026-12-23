"""The office: a round room at the top of a tower, nine metres from its middle to the glass. Metres; Z up; the way he
looks first is +Y; `az` is measured in degrees clockwise from it. Groups say which objects are lit and baked together."""
import math, os, sys
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
from shapes import kit
# Where the columns stand: the bay before him is wide and has no bar in it, so that the day's cards hang free in front of the city; each side bay
# holds one place's three cards between its columns. PAGE SIDE: `STATIONS` in places.js and `PANES` in him.js follow these numbers.
COLUMNS = (40.2, 95.1, 150, 210, 264.9, 319.8); BARS = (58.7, 76.5, 113.7, 131.5); SIT = 122.6

def materials():
    T = A + 'tex/'
    material('marble', rough=.08, image=C + 'pic/up/marble-x4.png', size=2.6, tint=(1.7, 1.6, 1.5))
    material('floor', rough=.07, image=C + 'pic/up/marble-x4.png', size=4.4, tint=(1.9, 1.8, 1.7))
    material('travertine', rough=.5, image=T + 'Travertine009/Travertine009_4K-JPG_Color.jpg', size=2.2, normal=T + 'Travertine009/Travertine009_4K-JPG_NormalGL.jpg', nstr=.6, tint=(1.10, 1.08, 1.04))
    material('walnut', rough=.36, image=T + 'black_walnut_veneer_01/Diffuse.jpg', size=1.1, tint=(1.15, .92, .72))
    material('reed', rough=.42, image=T + 'black_walnut_veneer_01/Diffuse.jpg', size=1.1, tint=(1.15, .92, .72))
    material('velvet', color=(.026, .082, .135), rough=.9); material('silk', color=(.34, .15, .055), rough=.7); material('moss', color=(.040, .062, .016), rough=1)
    material('bronze', color=(.36, .22, .115), rough=.3, metal=1)
    material('brass', color=(.83, .58, .29), rough=.24, metal=1)
    material('dark', color=(.012, .011, .011), rough=.6)
    material('plaster', color=(.60, .52, .44), rough=.92)
    material('ceiling', color=(.05, .038, .03), rough=.85)
    material('boucle', rough=.95, image=T + 'curly_teddy_natural/Diffuse.jpg', size=.55, normal=T + 'curly_teddy_natural/nor_gl.jpg', tint=(1, .98, .95))
    material('linen', rough=.95, image=T + 'rough_linen/Diffuse.jpg', size=.5, normal=T + 'rough_linen/nor_gl.jpg', tint=(.50, .33, .20))
    material('rug', rough=1, image=T + 'Carpet016/Carpet016_4K-JPG_Color.jpg', size=1.2, normal=T + 'Carpet016/Carpet016_4K-JPG_NormalGL.jpg', tint=(.86, .78, .70))
    material('leather', rough=.42, image=T + 'brown_leather/Diffuse.jpg', size=.8, normal=T + 'brown_leather/nor_gl.jpg', tint=(.55, .42, .34))
    material('soil', color=(.03, .022, .016), rough=1)
    material('led', color=(0, 0, 0), emit=(WARM, 26)); material('cove', color=(0, 0, 0), emit=(WARM, 34)); material('slot', color=(0, 0, 0), emit=(WARM, 17))
    material('ring', color=(0, 0, 0), emit=((1, .74, .46), 16)); material('globe', color=(0, 0, 0), emit=((1, .74, .46), 34)); material('wash', color=(0, 0, 0), emit=(WARM, 42)); material('halo', color=(0, 0, 0), emit=(WARM, 11))

# ---------------------------------------------------------------- the room
def shell():
    ring = np.linspace(0, 360, 144, endpoint=False); V = [(0, 0, 0)] + [polar(9.12, a) for a in ring]; n = len(ring)
    add('floor', V, [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)], [(v[0], v[1]) for v in V], 'floor', 'floor')
    rect = lambda r0, r1, z0, z1: [(r0, z0), (r1, z0), (r1, z1), (r0, z1)]
    sweep('kerb', rect(8.90, 9.08, 0, .09), 0, 360, 144, 'bronze', 'shell', full=True, smooth=False)
    sweep('kerbled', rect(8.865, 8.885, .002, .02), 0, 360, 144, 'led', 'light', full=True, smooth=False)
    sweep('head', rect(8.86, 9.08, TOP - .16, TOP), 0, 360, 144, 'bronze', 'shell', full=True, smooth=False)
    sweep('headled', rect(8.80, 8.83, TOP - .012, TOP - .002), 0, 360, 144, 'led', 'light', full=True, smooth=False)
    for az in BARS:
        for d in (-az, az): box(f'mullion{d}', (.042, .15, TOP - .24), polar(8.97, d, TOP / 2 - .03), d, 'bronze', 'shell', .006, 2)
    for d in (-14.2, 14.2): box(f'joint{d}', (.014, .06, TOP - .24), polar(8.99, d, TOP / 2 - .03), d, 'bronze', 'shell', .003, 2)   # the wide bay: two hairline joints beside the Burj, none before it
    for az in COLUMNS:
        for side in (-1, 1):
            t = side * .205; x, y, _ = polar(8.56, az); x += t * math.cos(rad(az)); y -= t * math.sin(rad(az))
            box(f'pillar{az}{side}', (.25, .80, TOP), (x, y, TOP / 2), az, 'travertine', 'shell', .045, 5)
            fx, fy, _ = polar(7.86, az); fx += t * math.cos(rad(az)); fy -= t * math.sin(rad(az)); ux, uy, _ = polar(8.17, az); ux += t * math.cos(rad(az)); uy -= t * math.sin(rad(az))
            spot((fx, fy, .04), (ux, uy, 2.6), 95, angle=36); spot((fx, fy, TOP - .22), (ux, uy, 2.8), 40, angle=36)
        box(f'slotback{az}', (.18, .02, TOP), polar(8.86, az, TOP / 2), az, 'dark', 'shell', 0); box(f'slot{az}', (.030, .02, TOP - .3), polar(8.80, az, TOP / 2), az, 'slot', 'light', 0)
    # ceiling: walnut fins round a raised, softly lit dome
    sweep('soffit', [(9.1, TOP + .02), (5.62, TOP + .02)], 0, 360, 144, 'ceiling', 'ceiling', closed=False, full=True, smooth=False)
    sweep('lip', [(5.62, TOP + .02), (5.60, TOP - .02), (5.50, TOP - .02), (5.50, TOP + .16), (5.62, TOP + .16)], 0, 360, 144, 'bronze', 'ceiling', full=True, smooth=False)
    q = np.linspace(0, np.pi / 2, 12); prof = [(6.1, TOP + .16)] + [(5.55 + .55 * math.cos(a), TOP + .3 + .42 * math.sin(a)) for a in q] + [(4, TOP + .80), (2, TOP + .92), (.05, TOP + .96)]
    sweep('dome', prof, 0, 360, 144, 'plaster', 'ceiling', closed=False, full=True); sweep('covefloor', [(5.62, TOP + .161), (6.1, TOP + .161)], 0, 360, 144, 'ceiling', 'ceiling', closed=False, full=True, smooth=False)
    sweep('coveled', rect(5.80, 5.86, TOP + .17, TOP + .19), 0, 360, 144, 'cove', 'light', full=True, smooth=False)
    for i in range(200):
        az = i * 1.8; box('fin', (.055, 2.82, .13), polar(7.13, az, TOP - .055), az, 'walnut', 'ceiling', 0)
    sweep('halo', [(2.86, 4.34), (2.94, 4.34), (2.94, 4.40), (2.86, 4.40)], 0, 360, 160, 'brass', 'shell', full=True, smooth=False); sweep('halolight', [(2.862, 4.335), (2.938, 4.335), (2.938, 4.339), (2.862, 4.339)], 0, 360, 160, 'ring', 'light', full=True, smooth=False)
    for az in (30, 150, 270): p = polar(2.9, az); tube(f'cable{az}', [(p[0], p[1], 4.4), (p[0], p[1], 5.4), (p[0], p[1], 6.3)], .005, 'brass', 'shell', 6)
def wall():
    for i in range(5):
        a0 = 153.4 + i * 10.64; sweep(f'panel{i}', [(8.55, .10), (8.70, .10), (8.70, TOP), (8.55, TOP)], a0 + .05, a0 + 10.59, 16, 'travertine', 'shell', smooth=False)
    sweep('wallback', [(8.68, 0), (8.72, 0), (8.72, TOP), (8.68, TOP)], 152, 208, 40, 'dark', 'shell', smooth=False); sweep('wallfoot', [(8.60, 0), (8.70, 0), (8.70, .1), (8.60, .1)], 153.4, 206.6, 40, 'bronze', 'shell', smooth=False)
    font = bpy.data.fonts.load('/home/dxb/DxB Global OS/work/jobs/20261222-acik-isler/looks/ofis/serif-400.ttf')
    for name, mat, group, y, ext, off in (('letters', 'brass', 'shell', 8.43, .022, 0), ('lettershalo', 'halo', 'light', 8.49, .004, 0)):
        c = bpy.data.curves.new(name, 'FONT'); c.body = 'DxB Global'; c.font = font; c.size = .98; c.align_x = 'CENTER'; c.extrude = ext; c.offset = off; c.resolution_u = 8; c.space_character = 1.04
        o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.location = (0, -y, 2.92); o.rotation_euler = (rad(90), 0, rad(180)); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bpy.data.objects.remove(o)
        for v in me.vertices: q, d = v.co.x / 8.43, -v.co.y; v.co.x, v.co.y = d * math.sin(q), -d * math.cos(q)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.clear(); me.materials.append(MATS[mat]); GROUPS.setdefault(group, []).append(o); me.uv_layers.new(name='uv') if not me.uv_layers else None; me.uv_layers[0].name = 'uv'; boxuv(o); autosmooth(o, 30)
    sweep('wallwash', [(8.36, TOP - .10), (8.42, TOP - .10), (8.42, TOP - .09), (8.36, TOP - .09)], 154, 206, 40, 'wash', 'light', smooth=False)
def desk():
    c = (0, -6.45); top = arcslab(.86, 1.72, -72, 72, c); slab('desktop', top, .715, .765, 'marble', 'desk', .01); slab('desktrim', arcslab(.875, 1.705, -72, 72, c), .695, .714, 'brass', 'desk', 0)
    V, F, U, pitch, reeds = [], [], [], .05, 73                         # half-round reeds, each with its own soft light and a sharp groove beside it
    for i in range(reeds):
        for j, q in enumerate(np.linspace(-1, 1, 11)):
            a = -70 + 140 * (i + (q + 1) / 2) / reeds; k = 1.494 + .021 * math.sqrt(max(0, 1 - q * q))
            for z in (.112, .694): V.append(polar(k, a, z, c)); U.append((z, (i + (q + 1) / 2) * pitch))
            if j: n = len(V); F.append((n - 4, n - 3, n - 1, n - 2))
    add('deskfront', V, F, U, 'reed', 'desk'); sweep('deskinner', [(1.40, .1), (1.44, .1), (1.44, .694), (1.40, .694)], -70, 70, 60, 'walnut', 'desk', c, smooth=False)
    sweep('kneeled', [(1.372, .690), (1.380, .690), (1.380, .694), (1.372, .694)], -48, 48, 60, 'led', 'light', c, smooth=False)      # under the stone, where only its light is seen
    sweep('drawerline', [(1.396, .44), (1.401, .44), (1.401, .444), (1.396, .444)], -49, 49, 50, 'dark', 'desk', c, smooth=False); sweep('pull', [(1.374, .462), (1.386, .462), (1.386, .474), (1.374, .474)], -9, 9, 24, 'brass', 'desk', c, smooth=False)
    for s in (-1, 1): sweep(f'drawers{s}', [(.95, .10), (1.42, .10), (1.42, .694), (.95, .694)], min(s * 50, s * 71), max(s * 50, s * 71), 14, 'walnut', 'desk', c, smooth=False)
    for s in (-1, 1):
        for z in (.29, .49): sweep('handle', [(.936, z), (.95, z), (.95, z + .012), (.936, z + .012)], min(s * 54, s * 67), max(s * 54, s * 67), 8, 'brass', 'desk', c, smooth=False)
    sweep('deskfoot', [(1.36, 0), (1.42, 0), (1.42, .1), (1.36, .1)], -69, 69, 60, 'dark', 'desk', c, smooth=False); sweep('plinth', [(1.43, .088), (1.528, .088), (1.528, .112), (1.43, .112)], -70.6, 70.6, 90, 'brass', 'desk', c, smooth=False); sweep('deskled', [(1.46, .078), (1.49, .078), (1.49, .087), (1.46, .087)], -69, 69, 60, 'led', 'light', c, smooth=False)
    slab('pad', arcrect(.885, 1.13, -21, 21, c, .022), .765, .769, 'leather', 'desk', .0015)
    # what his files stand in: a brass rail on the stone, and behind it a second one on a low walnut step
    slab('rail', arcslab(1.150, 1.196, -40, 40, c, 70, 8), .765, .779, 'brass', 'desk', .003); slab('step', arcslab(1.535, 1.640, -32.5, 32.5, c, 60, 8), .765, .918, 'walnut', 'desk', .006); slab('steprail', arcslab(1.555, 1.601, -31.6, 31.6, c, 60, 8), .918, .930, 'brass', 'desk', .003)
    g = polar(1.46, 59, 0, c); slab('lampfoot', oval(g[0], g[1], .078, .078, 0), .765, .785, 'marble', 'desk', .004); slab('lampring', oval(g[0], g[1], .030, .030, 0, 40), .785, .797, 'brass', 'desk', .003); h = polar(1.36, 46, 0, c); t = np.linspace(0, 1, 40); zg = 1.190
    tube('lamparm', [(g[0] + (h[0] - g[0]) * s ** 2.2, g[1] + (h[1] - g[1]) * s ** 2.2, .79 + (zg + .058 - .79) * (math.sin(s * math.pi * .62) / math.sin(math.pi * .62))) for s in t], .0055, 'brass', 'desk', 16); ball('lampglobe', .052, (h[0], h[1], zg), 'globe', 'light')
    sweep('lampcap', [(.0005, zg + .068), (.012, zg + .066), (.021, zg + .057), (.026, zg + .046), (.022, zg + .0475), (.0005, zg + .053)], 0, 360, 36, 'brass', 'desk', (h[0], h[1]), full=True)
    bpy.ops.import_scene.gltf(filepath=A + 'chair/chair.gltf'); parts = [o for o in bpy.context.selected_objects if o.type == 'MESH']; chairs = []
    for o in parts: o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); o.data.uv_layers[0].name = 'uv'
    print('chair', [(o.name, [round(x, 2) for x in o.dimensions], [round(v, 2) for v in o.bound_box[0]]) for o in parts])
    for i, (x, y, turn, k) in enumerate([(0, -7.3, 180, 1.08), (*polar(6.75, -110)[:2], -110 + 28, 1), (*polar(6.75, -130)[:2], -130 - 28, 1)]):
        for o in parts:
            m = o.copy(); m.data = o.data.copy(); bpy.context.scene.collection.objects.link(m); m.data.transform(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(-rad(turn), 4, 'Z') @ Matrix.Scale(k, 4)); m.name = f'chair{i}'; GROUPS.setdefault('soft', []).append(m); m.data.materials[0].name = 'chair'
    for o in parts: bpy.data.objects.remove(o)
    p = polar(6.85, -120); slab('sidetable', oval(p[0], p[1], .27, .27, 0), .04, .46, 'marble', 'desk', .012); slab('sidefoot', oval(p[0], p[1], .22, .22, 0), 0, .04, 'dark', 'desk', 0)
def lounge():
    c = polar(5.75, SIT)[:2]; out = SIT
    sweep('sofabase', rounded(1.42, 2.36, .06, .27, .05, 0), out - 78, out + 78, 60, 'boucle', 'soft', c, ends=.17); sweep('sofafoot', [(1.52, 0), (2.26, 0), (2.26, .07), (1.52, .07)], out - 75, out + 75, 50, 'dark', 'soft', c, smooth=False)
    for i in range(3): a = out - 76.5 + i * 51; sweep(f'seat{i}', rounded(1.40, 2.08, .26, .45, .075, .035), a + .3, a + 50.7, 40, 'boucle', 'soft', c, ends=.13)
    back = [(r + .10 * max(0, z - .3), z) for r, z in rounded(2.02, 2.36, .24, .84, .13, .0)]; sweep('back', back, out - 78, out + 78, 90, 'boucle', 'soft', c, ends=.16)
    for a, t, m, w, lean in ((-59, 9, 'velvet', .54, 18), (-47, -10, 'silk', .44, 23), (24, 5, 'boucle', .50, 17), (52, 8, 'silk', .44, 22), (63, -9, 'velvet', .54, 18)):
        p = polar(1.885, out + a, .455 + w * .46, c); pillow(f'pillow{a}', p, out + a + t, lean, w, w * .94, .20, m, 'soft')
    slab('rug', oval(c[0], c[1], 2.25, 2.25, 0, 96), .001, .018, 'rug', 'soft', .006)
    slab('table', oval(c[0], c[1], .56, .56, 0, 72), .05, .33, 'marble', 'desk', .02); slab('tablefoot', oval(c[0], c[1], .48, .48, 0), 0, .05, 'dark', 'desk', 0)
    q = polar(.94, out + 118, 0, c); slab('table2', oval(q[0], q[1], .30, .30, 0, 64), .02, .46, 'travertine', 'desk', .015)
    b = (c[0] - .08, c[1] + .1); [box(f'book{i}', (.30 - i * .02, .22 - i * .012, .03), (b[0] + i * .008, b[1], .346 + i * .031), 24 + i * 9, m, 'desk', .003, 2) for i, m in enumerate(('leather', 'linen', 'travertine'))]
    bowl = [(.02, .335), (.09, .336), (.145, .375), (.17, .425), (.163, .425), (.138, .382), (.085, .348), (.02, .346)]; sweep('bowl', bowl, 0, 360, 64, 'brass', 'desk', (c[0] + .2, c[1] - .18), full=True)
TREES = [(-50.5, 7.4, 20, .63), (97.5, 7.45, 140, .70), (-81.5, 7.45, 255, .70)]
def trees(full=True):
    with bpy.data.libraries.load(A + 'tree/tree.blend') as (src, dst): dst.objects = ['island_tree_01_LOD1']
    t = dst.objects[0]; bpy.context.scene.collection.objects.link(t); t.data.uv_layers[0].name = 'uv'; print('tree z', min(v.co.z for v in t.data.vertices))
    for i, (az, r, turn, k) in enumerate(TREES):
        p = polar(r, az); shape = lambda k: oval(p[0], p[1], .86 * k, .50 * k, az, 72, 3.2)
        slab(f'planter{i}', shape(1), .07, .60, 'travertine', 'desk', .035); slab(f'planterfoot{i}', shape(.90), 0, .07, 'dark', 'desk', 0); moss(f'moss{i}', p, shape(.935))
        slab(f'planterled{i}', shape(.955), .055, .068, 'led', 'light', 0)
        o = t if i == 0 else t.copy(); o.name = f'tree{i}'
        if i: bpy.context.scene.collection.objects.link(o)
        o.location = (p[0], p[1], .56); o.rotation_euler.z = rad(turn); o.scale = (k,) * 3; GROUPS.setdefault('tree', []).append(o)
        s = polar(r - .42, az - 3.4, .66); spot(s, (p[0], p[1], 2.8), 260, angle=80); s = polar(r + .36, az + 3.0, .66); spot(s, (p[0], p[1], 3.2), 120, angle=85); s = polar(r - 2.6, az + 6, TOP - .2); spot(s, (p[0], p[1], 2.7), 520, angle=46)
def fill():                                                          # quiet pools of light: the sitting places, the desk
    for az, r, pw, an in ((SIT, 5.9, 210, 62), (-120, 6.8, 150, 40), (180, 6.1, 190, 48)): p = polar(r - .5, az); q = polar(r, az); spot((p[0], p[1], TOP - .1), (q[0], q[1], .4), pw, .08, an, (1, .76, .52))
def sky(strength=1.0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; t = nt.nodes.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(C + 'out/world.png'); nt.links.new(t.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = strength
def build():
    kit.clear_scene(); materials(); sky(1.3); shell(); wall(); desk(); lounge(); trees(); fill(); bpy.context.view_layer.update()
