# The three lofts, their crews and their camera moves. Run inside tower.py.
D2R = math.radians
WARMW, NEUT, COOLB = (1, .82, .62), (1, .93, .84), (.55, .74, 1)
def polar(R_, th, cy=-6., cx=0.): return cx + R_ * math.sin(D2R(th)), cy + R_ * math.cos(D2R(th))
def crewspan(lo, hi): return max(F0, (lo - 6) // 12 * 12), min(F1, hi + 6)
def runs(lo, hi): return F0 <= hi and F1 >= lo

def workstation(node, scr, big=False, seat=True, phase=0, z_top=.74, props=0):
    """Local +Y is ahead of the person. Desk surface itself belongs to the bank."""
    boxes('keyboard', [((i - 6.5) * .030, .446 + (j - 2) * .028, z_top + .015, .026, .023, .006) for j in range(5) for i in range(14)], TITAN).parent = node
    bevel(box(0, .447, z_top + .001, .45, .17, .014, GRAPH), .005).parent = node
    bevel(box(.36, .44, z_top + .001, .10, .13, .012, TITAN), .005).parent = node
    w, h = (.86, .573) if big else (.70, .467)
    for j, n in enumerate(scr):
        s = 2 * j - 1 if len(scr) == 2 else 0
        screen(n, s * (w / 2 + .012), .90, z_top + .135 + h / 2, w, h, 1.0 if big else .95, -s * .17, parent=node)
        bevel(box(s * (w / 2 + .012), 1.0, z_top, .22, .16, .010, CHAMP), .004).parent = node; box(s * (w / 2 + .012), 1.0, z_top, .035, .022, .32, CHAMP).parent = node
    if props == 1: bevel(box(-.62, .52, z_top, .19, .26, .016, WAL), .004).parent = node; add(cyl(.70, .62, z_top, .038, .085, PORC), node)
    if props == 2: add(cyl(-.66, .60, z_top, .04, .09, CHAMP), node); bevel(box(.66, .5, z_top, .15, .21, .012, PORC), .003).parent = node
def person_at(node, x, y, z, yaw, phase):
    b = typist(x, y, z, yaw, phase, F0, F1); return b

def bank(cx, cy, R_, a0, a1, z, inward=False, m=None):
    """A continuous curved bench. Robots sit at radius R_, the bench is ahead of them."""
    m = m or WAL; r0, r1 = (R_ + .27, R_ + 1.12) if not inward else (R_ - 1.12, R_ - .27); n = max(12, int(abs(a1 - a0) * 1.6))
    arc(cx, cy, r0, r1, a0, a1, z + .690, .05, m, n, .008); arc(cx, cy, r0 + .02, r1 - .02, a0 + .05, a1 - .05, z + .672, .018, CHAMP, n)
    q = r1 - .16 if not inward else r0 + .10
    arc(cx, cy, q, q + .03, a0 + .3, a1 - .3, z + .16, .52, GRAPH, n)
    k = max(2, round(abs(a1 - a0) * R_ * math.pi / 180 / 3.0) + 1)
    for i in range(k):
        t = a0 + .35 + (a1 - a0 - .7) * i / (k - 1); x, y = polar((r0 + r1) / 2, t, cy, cx); o = bevel(box(0, 0, 0, .05, .70, .68, CHAMP), .012); o.location = (x, y, z); o.rotation_euler.z = -D2R(t)

def nichewall(s, z, y0, y1, n, m):
    """A stone side wall with glowing recesses that hold the earlier prototypes."""
    x = s * (HW - .30); step = (y1 - y0) / n
    box(x, (y0 + y1) / 2, z, .5, y1 - y0, 3.1, m); box(x - s * .26, (y0 + y1) / 2, z + 3.1, .60, y1 - y0, .07, CHAMP)
    for i in range(n):
        y = y0 + step * (i + .5); box(x - s * .252, y, z + .95, .02, step * .62, 1.45, GRAPH); box(x - s * .266, y, z + .99, .01, step * .56, 1.37, pb('niche', (1, .74, .48), .5, emit=.62, ecol=(1, .66, .36)))
        box(x - s * .40, y, z + .90, .34, step * .66, .05, CHAMP)
        root, orb, cz = product.orbis(x - s * .42, y, z + .95, .34 + .07 * (i % 3), (BRASS, TITAN, GRAPH)[i % 3], OPAL); root.rotation_euler.z = math.pi / 2


# ================================================================= A  design atelier + software floor
AX, AY, AZ = -.9, 13.0, 40.0
def reveal_mat(base, name):
    """Surface exists only below a rising plane; the edge itself burns."""
    m = base.copy(); m.name = name; nt = m.node_tree; L_ = nt.links; out = nt.nodes['Material Output']; src = out.inputs[0].links[0].from_socket
    g = nt.nodes.new('ShaderNodeNewGeometry'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); L_.new(g.outputs['Position'], sx.inputs[0]); v = nt.nodes.new('ShaderNodeValue'); v.name = 'level'
    d = nt.nodes.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; L_.new(sx.outputs['Z'], d.inputs[0]); L_.new(v.outputs[0], d.inputs[1])
    a_ = nt.nodes.new('ShaderNodeMath'); a_.operation = 'GREATER_THAN'; a_.inputs[1].default_value = 0; L_.new(d.outputs[0], a_.inputs[0]); b_ = nt.nodes.new('ShaderNodeMath'); b_.operation = 'GREATER_THAN'; b_.inputs[1].default_value = -.022; L_.new(d.outputs[0], b_.inputs[0])
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .66, .30, 1); e.inputs[1].default_value = 9; t = nt.nodes.new('ShaderNodeBsdfTransparent')
    m1 = nt.nodes.new('ShaderNodeMixShader'); L_.new(b_.outputs[0], m1.inputs[0]); L_.new(src, m1.inputs[1]); L_.new(e.outputs[0], m1.inputs[2]); m2 = nt.nodes.new('ShaderNodeMixShader'); L_.new(a_.outputs[0], m2.inputs[0]); L_.new(m1.outputs[0], m2.inputs[1]); L_.new(t.outputs[0], m2.inputs[2]); L_.new(m2.outputs[0], out.inputs[0])
    keyed(v.outputs[0], 'default_value', [(0, AZ), (268, AZ + .9), (306, AZ + 2.62)]); m.surface_render_method = 'DITHERED'; return m

def vault(z, n=3.3, H=9.15):
    p_ = lambda q: math.copysign(abs(q) ** (2 / n), q)
    def curve(W_, H_, t): return W_ * p_(math.cos(t)), H_ * p_(math.sin(t))
    T_ = [math.pi * i / 64 for i in range(65)]
    for (y0, y1, low) in ((5.6, 24, 3.15), (24, YR - .1, 7.0)):
        ts = [t for t in T_ if curve(1, H, t)[1] > low]; V, F = [], []; rows = 9
        for k in range(rows):
            y = y0 + (y1 - y0) * k / (rows - 1)
            for t in ts: x, h = curve(half(y) - .06, H + .16, t); V.append((x, y, z + h))
        for k in range(rows - 1):
            for i in range(len(ts) - 1): a_ = k * len(ts) + i; F.append((a_, a_ + 1, a_ + 1 + len(ts), a_ + len(ts)))
        o = mesh('vault', V, F, WAL); o.data.polygons.foreach_set('use_smooth', [True] * len(F))
    k = 0; y = 6.0
    while y < YR - .3:
        W_ = half(y) - .10; V, F = [], []
        for t in T_:
            for (dw, dh) in ((0, 0), (-.40, -.46)):
                x, h = curve(W_ + dw, H + dh, t); V += [(x, y - .075, z + h), (x, y + .075, z + h)]
        for i in range(64):
            a_ = i * 4; b_ = a_ + 4; F += [(a_, b_, b_ + 2, a_ + 2), (a_ + 1, a_ + 3, b_ + 3, b_ + 1), (a_ + 2, b_ + 2, b_ + 3, a_ + 3)]
        mesh('rib', V, F, SATIN)
        if k % 3 == 1: tube([(lambda c_: (c_[0], y, z + c_[1]))(curve(W_ - .415, H - .475, t)) for t in T_[3:-3]], .016, WLINE, res=1)
        y += 1.95; k += 1

def loft_a():
    global HERO
    z = AZ; shell(z); vault(z)
    for s in (-1, 1): nichewall(s, z, 7.0, 15.4, 4, STONE2)
    # --- the island
    oval(-1.2, 13, z + .86, 2.85, 1.02, .075, STONE2, .985, .02, 2.9); oval(-1.2, 13, z + .835, 2.72, .92, .026, CHAMP, 1, .008, 2.9)
    for x in (-2.75, .35): oval(x, 13, z, .62, .52, .84, CHAMP, .58, .02, 2.2)
    screen('sheet', -2.35, 12.86, z + .941, 2.3, .8625, .85, 0, flat=True, frame=False); box(-2.35, 12.86, z + .930, 2.36, .92, .008, GRAPH)
    for i, m in enumerate((BRASS, TITAN, GRAPH, WAL)): bevel(box(.75 + (i % 2) * .22, 12.62 + (i // 2) * .22, z + .936, .17, .17, .022, m), .004)
    add(cyl(1.30, 13.25, z + .936, .10, .05, BRASS), None); hoop(1.12, 12.72, z + .955, .16, .012, BRASS)
    # drawing in the air
    R_ = .60; s_ = R_ / .832; zc = z + .936 + 1.06 * s_; wire = pb('drawn light', (.8, .92, 1), .5, emit=6, ecol=(.78, .90, 1)); axis = pb('axis light', (1, .7, .4), .5, emit=4.5, ecol=(1, .62, .30))
    cir = lambda rad, y=0, ax='y', cz=zc, n=96: [(AX + rad * math.cos(2 * math.pi * i / n + (math.pi / 2 if ax == 'y' else 0)), 13 + (y if ax == 'y' else rad * math.sin(2 * math.pi * i / n)), cz + (rad * math.sin(2 * math.pi * i / n + math.pi / 2) if ax == 'y' else 0)) for i in range(n + 1)]
    mer = lambda a, rad: [(AX + rad * math.sin(q) * math.cos(a), 13 + rad * math.sin(q) * math.sin(a), zc + rad * math.cos(q)) for q in [math.pi * i / 40 for i in range(81)]]
    L_ = [(cir(R_ + .031, -.03), 212, 236, wire), (cir(R_ - .031, -.03), 216, 240, wire), (cir(R_, .037), 219, 243, wire), (cir(.305), 226, 246, wire), (mer(math.pi / 2, .305), 230, 250, wire), (mer(math.pi / 4, .305), 233, 253, wire), (mer(-math.pi / 4, .305), 236, 256, wire), (cir(.305, 0, 'z'), 238, 256, wire)]
    L_ += [(cir(.339, 0, 'z', z + .94), 240, 256, wire), (cir(.339, 0, 'z', z + .99), 242, 258, wire), ([(AX, 13, z + 1.02), (AX, 13, zc - .305)], 244, 256, wire)]
    L_ += [([(AX, 12.96, z + .80 + .14), (AX, 12.96, zc + .95)], 204, 218, axis), ([(AX - .95, 12.96, zc), (AX + .95, 12.96, zc)], 206, 220, axis), ([(AX + .98, 12.96, zc - R_), (AX + .98, 12.96, zc + R_)], 236, 252, axis)] + [([(AX + .90, 12.96, zc + q), (AX + 1.06, 12.96, zc + q)], 246, 254, axis) for q in (-R_, R_)]
    for pts, a_, b_, m in L_:
        o = tube(pts, .0052 if m is wire else .0036, m, res=1, name='line'); d = o.data; d.bevel_factor_mapping_start = d.bevel_factor_mapping_end = 'SPLINE'
        keyed(d, 'bevel_factor_end', [(a_, 0), (b_, 1)]); keyed(d, 'bevel_factor_start', [(284, 0), (318, .999)])
        for f_, h in ((0, True), (a_, False), (319, True)): o.hide_render = h; o.keyframe_insert('hide_render', frame=f_)
    t_ = label('440 mm', AX + 1.12, 12.96, zc, .115, axis, align='LEFT')
    for f_, h in ((0, True), (252, False), (286, True)): t_.hide_render = h; t_.keyframe_insert('hide_render', frame=f_)
    gl = OPAL.copy(); gl.name = 'orb A'; keyed(gl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', [(296, .25), (322, 5.5)])
    root, orb, _ = product.orbis(AX, 13, z + .936, R_, reveal_mat(BRASS, 'brass rising'), reveal_mat(gl, 'orb rising'))
    for o in root.children:
        for f_, h in ((0, True), (266, False)): o.hide_render = h; o.keyframe_insert('hide_render', frame=f_)
    l = lamp('POINT', (AX, 12.9, zc), 0, (1, .72, .42), .3, shadow=False); keyed(l.data, 'energy', [(298, 0), (322, 46)])
    # --- the people of the atelier
    if runs(168, 400):
        a_, b_ = crewspan(168, 400)
        present(2.35, 13.35, z, math.pi / 2 + .08, (.05, 2.6, 1.35), a_, b_, 0.4, look=Vector((.0, 3.2, 1.65)))
        lean(-3.05, 14.60, z, math.pi - .16, .936, .60, a_, b_, 1.9, look=(-1.75, 1.3, 1.45))
        tablet(-4.55, 12.05, z, -1.15, a_, b_, .8, look=(0, 3.6, 1.6))
        tablet(-6.7, 15.0, z, .45, a_, b_, 2.2, look=(0, 2.4, 1.7)); lean(8.3, 13.55, z, math.pi + .25, .90, .60, a_, b_, .7, look=(0, .9, 1.0), tap=True); present(10.35, 12.3, z, 1.45, (0, 1.6, 1.15), a_, b_, 2.7, low=True)
        walk_from(1.55, 8.75, z, math.pi / 2, 168, a_, min(b_, 330))
        walk_from(-9.8, 17.15, z, -math.pi / 2, 168, a_, b_, box_=True)
    # material model table, right
    oval(9.0, 12.4, z + .84, 1.25, .95, .06, WAL, .97, .02, 2.2); oval(9.0, 12.4, z, .5, .42, .84, GRAPH, .7, .02, 2.2)
    for i in range(3): product.orbis(8.45 + i * .55, 12.35 + .12 * (i % 2), z + .90, .17 + .03 * i, (TITAN, BRASS, GRAPH)[i], OPAL)
    # drafting desk, left, and the light study on its easel
    nd = empty(-10.2, 11.4, z, .55); arc_top = bevel(box(0, .69, .690, 2.1, .85, .05, WAL), .012); arc_top.parent = nd
    for s in (-1, 1): bevel(box(s * .92, .69, 0, .05, .70, .69, CHAMP), .012).parent = nd
    workstation(nd, ('cad0', 'cad2'), props=1); person_at(nd, -10.2, 11.4, z, .55, 1.3)
    e = empty(-7.4, 17.3, z, .30); screen('cad1', 0, 0, 1.75, 2.55, 1.70, .95, parent=e)
    for s in (-1, 1): box(s * .95, .10, 0, .05, .05, 1.0, CHAMP).parent = e; box(s * .95, .10, 0, .07, .70, .03, CHAMP).parent = e
    # --- software terraces, sweeping round the visitor
    def terrace(rad, z0, h, m):
        X_ = [-15.7 + 31.4 * i / 60 for i in range(61)]; slab('terrace', [(x, -6 + math.sqrt(rad * rad - x * x)) for x in X_] + [(15.75, 24), (12.8, YR - .15), (-12.8, YR - .15), (-15.75, 24)], z0, h, m)
        w = math.degrees(math.asin(15.7 / rad)); arc(0, -6, rad - .012, rad + .05, -w, w, z0 + h - .02, .022, CHAMP, 80); arc(0, -6, rad - .006, rad + .01, -w, w, z0 + .012, .016, WLINE, 80)
    for i in range(3): terrace(25.2 + .36 * i, z + .012 + .15 * i, .15, STONE2)
    for i in range(3): terrace(31.5 + .36 * i, z + .462 + .15 * i, .15, STONE2)
    z1, z2 = z + .462, z + .912
    bank(0, -6, 28.5, -23.5, -4.8, z1); bank(0, -6, 28.5, 2.6, 23.5, z1); bank(0, -6, 34.4, -18.6, -1.6, z2); bank(0, -6, 34.4, 1.9, 18.6, z2)
    st_ = [(28.5, -20.6, ('css', 'mobile'), 1), (28.5, -14.6, ('cart', 'tests'), 1), (28.5, -8.4, ('mobile', 'css'), 1), (28.5, 12.4, ('tests', 'cart'), 1), (28.5, 18.8, ('css', 'cad0'), 1),
           (34.4, -15.6, ('cart', 'mobile'), 1), (34.4, -10.4, ('tests', 'css'), 0), (34.4, -5.0, ('parcels', 'cart'), 1), (34.4, 5.2, ('mobile', 'tests'), 1), (34.4, 10.4, ('css', 'cart'), 1), (34.4, 15.6, ('cart', 'parcels'), 0)]
    for i, (R2, th, scr, who) in enumerate(st_):
        x, y = polar(R2, th); zz = z1 if R2 < 30 else z2; nd = empty(x, y, zz, -D2R(th)); workstation(nd, scr, props=i % 3)
        if who: person_at(nd, x, y, zz, -D2R(th), .37 * i + .2)
        else: base_chair(x, y, zz, -D2R(th) + .5)
    x, y = polar(28.5, 6.4); HERO = empty(x, y, z1, -D2R(6.4)); workstation(HERO, ('code', 'page'), big=True, props=0); person_at(HERO, x, y, z1, -D2R(6.4), 1.64)
    root, orb, _ = product.orbis(0, 0, .74, .10, BRASS, OPAL); root.parent = HERO; root.location = (1.02, .86, .74)
    if runs(168, 500):
        a_, b_ = crewspan(168, 500); x, y = polar(33.6, -12.9); tablet(x, y, z2, -D2R(-12.9) - .5, a_, b_, 1.1, look=(0, 1.6, 1.15)); x, y = polar(33.7, 8.0); present(x, y, z2, -D2R(8.0) + .45, (0, 1.5, 1.25), a_, b_, 3.1, low=True)
    label('SOFTWARE', 7.4, 21.6, z + 4.72, .56, WPAN); label('DESIGN', -1.2, 14.4, z + 4.42, .46, WPAN)
    # --- suspended light
    pendant(-1.2, 13, z + 4.85, 9.0, z + 9.0, power=430, col=WARMW, size=1.4); pendant(9.0, 12.4, z + 4.3, 3.6, z + 8.6, power=130, col=WARMW); pendant(-10.2, 12.2, z + 4.3, 3.6, z + 8.4, power=130, col=WARMW)
    for R2, zz, w, n in ((28.9, z + 5.35, 24, 4), (34.8, z + 6.1, 19, 3)):
        arc(0, -6, R2 - .05, R2 + .05, -w, w, zz, .085, GRAPH, 72); arc(0, -6, R2 - .04, R2 + .04, -w + .1, w - .1, zz - .012, .012, WPAN, 72)
        for i in range(2 * n + 1): t = -w + 2 * w * (i + .02) / (2 * n + .04); x, y = polar(R2, t); box(x, y, zz + .08, .012, .012, z + 8.9 - zz, TITAN)
        for i in range(n): t = -w + 2 * w * (i + .5) / n; x, y = polar(R2 - .5, t); l = lamp('AREA', (x, y, zz - .06), 300, NEUT, 4.6, None, True, 1.2); l.rotation_euler.z = -D2R(t)
    lamp('AREA', (0, 14, z + 5.0), 1500, WARMW, 24, (0, 14, z + 9), False, 14)                    # washes the vault from below
    lamp('AREA', (0, 28, z + 6.2), 700, WARMW, 20, (0, 28, z + 9), False, 9)
    lamp('AREA', (-13, 30, z + 6), 420, COOLB, 5, (-2, 18, z + 1), False, 5); lamp('AREA', (12, 33, z + 6.5), 420, COOLB, 5, (3, 20, z + 1), True, 5)   # midnight rim from the prow
    lamp('AREA', (7.5, 4.5, z + 5.5), 210, WARMW, 3, (0, 11, z + 1), True, 3); lamp('AREA', (-9, 5, z + 5.0), 150, NEUT, 3, (-3, 12, z + 1), False, 3)
    m_ = Matrix_of(HERO)
    lamp('AREA', m_ @ Vector((-1.5, -.7, 2.2)), 26, WARMW, .8, m_ @ Vector((0, .3, .9)), True); lamp('AREA', m_ @ Vector((1.7, 1.5, 1.9)), 24, COOLB, .7, m_ @ Vector((0, .1, 1.1)), False); lamp('AREA', m_ @ Vector((0, .84, 1.2)), 5, (.9, .95, 1), .9, m_ @ Vector((0, .2, .95)), False)
    for x, y, h, sd in ((13.2, 9.6, 4.2, 3), (-13.4, 18.4, 4.3, 5), (13.6, 18.0, 4.0, 8)): tree(x, y, z + (.45 if y > 17 else 0), h, sd)
def Matrix_of(e):
    from mathutils import Matrix
    return Matrix.Translation(e.location) @ Matrix.Rotation(e.rotation_euler.z, 4, 'Z')
def base_chair(x, y, z, yaw):
    import crew
    o = crew._obj(None, 'Studio stool', crew.base._chair); o.location = (x, y, z); o.rotation_euler.z = yaw
def walk_from(x, y, z, heading, start, a_, b_, L=.60, period=12.5, box_=False, tag=None):
    """The same walk whatever segment is being rendered: distance is measured from `start`."""
    if b_ < start: return
    n0 = max(0, int((a_ - start) // (2 * period))); f0 = start + n0 * 2 * period; d = n0 * 2 * L; q = Vector((x, y, z)) + Vector((-math.sin(heading) * d, math.cos(heading) * d, 0))
    f0r = int(round(f0)); q -= Vector((-math.sin(heading), math.cos(heading), 0)) * ((f0 - f0r) * L / period) * -1
    b, pos = walk(q.x, q.y, q.z, heading, f0r, b_, L, period, carry=carry_box(.17, 1.02) if box_ else None)
    if box_:
        p = parcel(tag); p.parent = b.root
        for f in range(f0r, int(b_) + 1, 2): p.location = (.022 * math.sin((f - f0r) / period * math.pi - .3), (f - f0r) * L / period + .40, .905 - .016 * math.cos(2 * ((f - f0r) / period * math.pi - .32)) + .115 - .13); p.keyframe_insert('location', frame=f)
    return b
KRAFT = stone_mat('kraft', (.46, .30, .17), (.54, .36, .21), .7, 6)
def parcel(tag=None, w=.34, d=.26, h=.30):
    e = empty(); bevel(box(0, 0, 0, w, d, h, KRAFT), .006).parent = e; box(0, 0, h - .001, .055, d + .004, .003, CHAMP).parent = e; box(0, -d / 2 - .0015, h * .55, .055, .003, h * .45, CHAMP).parent = e
    if tag:
        box(-.02, -d / 2 - .002, .03, .25, .003, .12, PORC).parent = e; label(tag, -.02, -d / 2 - .006, .09, .062, GRAPH, parent=e)
    return e


# ================================================================= B  the film stage
LX, LY, LZ = 0., 19., 50.
def dollyx(f): u = min(1, max(0, (f - 498) / 180)); return 1.9 - 4.3 * u
def headyaw(f): return -math.atan2(LX - dollyx(f), LY - 14.4)
def loft_b():
    z = LZ; shell(z, DARKST, None)
    # the sweep: a pale wave, 12 m wide, 7 m high, its shoulders curling toward the light
    V, F = [], []; prof = [(14.9, 0), (18, 0), (21, 0)] + [(21.4 + 2.2 * math.sin(a), 2.2 * (1 - math.cos(a))) for a in [math.pi / 2 * i / 14 for i in range(15)]] + [(23.6, 4), (23.6, 7.3)]; nx = 40
    for y, h in prof:
        for i in range(nx + 1): u = 2 * i / nx - 1; V.append((LX + 6.3 * u, y - (max(0, y - 18) / 5.6) * 2.4 * abs(u) ** 3.2, z + .02 + h))
    F = [(k * (nx + 1) + i, k * (nx + 1) + i + 1, (k + 1) * (nx + 1) + i + 1, (k + 1) * (nx + 1) + i) for k in range(len(prof) - 1) for i in range(nx)]
    o = mesh('sweep', V, F, pb('sweep', (.33, .235, .165), .74)); o.data.polygons.foreach_set('use_smooth', [True] * len(F)); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .05; s_.offset = 1
    cyl(LX, LY, z + .02, .92, .86, STONE2, 96); hoop(LX, LY, z + .10, .925, .012, WLINE); cyl(LX, LY, z + .88, .93, .03, BRASS, 96)
    gl = OPAL.copy(); gl.name = 'orb B'; E_ = gl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; keyed(E_, 'default_value', [(0, 3.5), (200, 3.5), (503, .22), (560, .22), (582, 5.6), (607, 4.6)])
    product.orbis(LX, LY, z + .91, .832, BRASS, gl)
    l = lamp('POINT', (LX, LY - .1, z + 1.97), 0, (1, .72, .42), .42, shadow=False); keyed(l.data, 'energy', [(0, 120), (200, 120), (503, 3), (560, 3), (582, 165), (607, 130)])
    # --- the grid
    def truss(p, q, s=.32):
        p, q = Vector(p), Vector(q); d = (q - p); n = max(2, round(d.length / .8)); side = Vector((-d.y, d.x, 0)).normalized() * s / 2; up = Vector((0, 0, s / 2)); c4 = [side + up, -side + up, side - up, -side - up]
        for c_ in c4: rod2(p + c_, q + c_, .022, TITAN)
        for a_, b_ in ((0, 1), (2, 3), (0, 2), (1, 3)): tube([p + d * (i / n) + (c4[a_] if i % 2 else c4[b_]) for i in range(n + 1)], .010, TITAN, res=1)
    for y in (8.2, 13.2, 17.4, 25.0): truss((-13, y, z + 8.15), (13, y, z + 8.15))
    for x in (-9.2, 9.2): truss((x, 6.2, z + 8.5), (x, 30, z + 8.5))
    boxes('ceiling grid', [(i * 1.6, 20.5, z + 9.3, .05, 29, .05) for i in range(-9, 10)] + [(0, 6 + 1.6 * i, z + 9.3, 31 if 6 + 1.6 * i < 24 else 25, .05, .05) for i in range(19)], GRAPH)
    for i, (x, y) in enumerate([(-7.6, 13.2), (-5.2, 13.2), (5.2, 13.2), (7.6, 13.2), (-6.4, 17.4), (6.4, 17.4), (-3, 8.2), (3, 8.2), (-8.2, 25), (8.2, 25)]):
        e = empty(x, y, z + 7.72); e.rotation_euler = (Vector((LX + (i % 3 - 1) * 1.6, LY + .6, z + 1.2)) - e.location).to_track_quat('-Z', 'Y').to_euler()
        for o in (product.turned('can', [(-.34, .135), (-.30, .15), (.10, .15), (.18, .10), (.22, .05)], GRAPH, 28), product.turned('lens', [(-.352, .118), (-.342, .12)], WPAN if i % 2 else CLINE, 28)): o.parent = e
        rod2((x, y, z + 7.75), (x, y, z + 8.0), .02, TITAN)
    # --- the travelling light: a five metre blade that rolls over the product when the cue is given
    blade = empty(); G_ = pb('blade', (1, .88, .72), .5, emit=1, ecol=(1, .86, .68)); keyed(G_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', [(0, 5), (548, .5), (562, 14), (640, 9)])
    bevel(box(0, 18.2, 6.10, .34, 5.2, .16, GRAPH), .03).parent = blade; box(0, 18.2, 6.08, .24, 5.0, .02, G_).parent = blade
    for y in (15.9, 20.5): box(0, y, 6.24, .09, .09, .42, TITAN).parent = blade; box(0, y, z + 6.66, 13.6, .10, .12, CHAMP)
    l = lamp('AREA', (0, 18.2, 6.02), 100, (1, .88, .72), .3, None, True, 4.8); l.parent = blade; keyed(l.data, 'energy', [(0, 420), (548, 20), (564, 1000), (628, 620), (672, 420)])
    keyed(blade, 'location', [(0, (-1.5, 0, z)), (548, (-5.6, 0, z)), (562, (-5.4, 0, z)), (628, (3.6, 0, z)), (672, (4.3, 0, z))])
    # --- two great soft sources on booms
    def boom(base, tip, w, h, col, K, name):
        bx, by = base; oval(bx, by, z + .02, .55, .55, .10, GRAPH, .95, .02, 2); rod2((bx, by, z + .1), (bx, by, tip[2] - .35), .055, TITAN); t = Vector(tip); m = Vector((bx, by, tip[2] - .30)); back = m + (m - t) * .32; rod2(back, t, .042, TITAN); bevel(box(back.x, back.y, back.z - .2, .34, .34, .4, GRAPH), .03)
        e = empty(*tip); e.rotation_euler = (Vector((LX, LY, z + 1.8)) - t).to_track_quat('-Z', 'Y').to_euler(); mm = pb(name, col, .5, emit=1, ecol=col)
        bevel(box(0, 0, 0, w, h, .13, GRAPH), .03).parent = e; box(0, 0, .13, w * .55, h * .5, .10, GRAPH).parent = e; q = box(0, 0, -.016, w - .07, h - .07, .014, mm); q.parent = e
        for k in (-1, 1): box(k * (w / 2 + .01), 0, -.10, .02, h, .20, CHAMP).parent = e; box(0, k * (h / 2 + .01), -.10, w, .02, .20, CHAMP).parent = e
        a_ = lamp('AREA', (0, 0, -.03), 100, col, w, None, True, h); a_.parent = e; a_.rotation_euler = (0, 0, 0); keyed(mm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', [(f_, v / 90) for f_, v in K]); keyed(a_.data, 'energy', K)
    boom((-8.6, 11.2), (-4.7, 11.6, z + 6.2), 2.7, 1.8, (1, .86, .70), [(0, 420), (554, 170), (580, 300), (672, 230)], 'soft key'); boom((8.4, 18.6), (5.3, 17.3, z + 4.3), 1.7, 2.3, (.66, .82, 1), [(0, 260), (554, 190), (584, 260), (672, 230)], 'soft rim')
    # --- tracking camera, its operator riding the turntable
    for y in (13.72, 14.32): box(-.3, y, z + .075, 7.6, .055, .06, TITAN)
    boxes('ties', [(-4 + .37 * i, 14.02, z + .025, .13, .95, .05, ) for i in range(21)], GRAPH)
    dolly = empty(0, 14.02, z); turn = empty(0, 0, 0, parent=dolly)
    for f in range(int(F0), int(F1) + 1, 2) if F1 > 498 else (0,): dolly.location.x = dollyx(f); dolly.keyframe_insert('location', frame=f); turn.rotation_euler.z = headyaw(f); turn.keyframe_insert('rotation_euler', frame=f)
    for q in (oval(0, 0, .15, 1.0, 1.0, .10, GRAPH, .97, .015, 2), hoop(0, 0, .245, .985, .012, CHAMP), cyl(0, .30, .25, .11, .75, TITAN), cyl(0, .30, .95, .15, .12, GRAPH), cyl(0, .30, 1.06, .07, .22, CHAMP)): q.parent = turn
    for k in (-1, 1):
        for y in (-.30, .30): box(k * .62, y, .10, .16, .09, .09, GRAPH).parent = dolly
    for dims, m in [((0, .34, 1.26, .27, .50, .27), GRAPH), ((0, .72, 1.29, .32, .20, .21), SOFT), ((0, .05, 1.30, .20, .16, .16), GRAPH), ((-.155, .34, 1.32, .02, .34, .13), CHAMP), ((0, .30, 1.56, .035, .34, .035), CHAMP), ((0, .30, 1.53, .03, .03, .05), GRAPH), ((.145, .26, 1.45, .012, .03, .03), RED)]: bevel(box(*dims, m), .014 if dims[3] > .1 else .003).parent = turn
    for i in range(4): q = product.turned('barrel', [(0, .085 + .006 * (i % 2)), (.075, .085 + .006 * (i % 2))], CHAMP if i == 2 else GRAPH, 36); q.rotation_euler.x = -math.pi / 2; q.location = (0, .60 + .075 * i, 1.395); q.parent = turn
    screen('feed', -.02, -.10, 1.62, .40, .225, 1.1, 0, -.16, parent=turn); label('REC', .155, -.02, 1.46, .035, RED, parent=turn)
    for k in (-1, 1): rod2((k * .10, .16, 1.30), (k * .19, -.30, 1.16), .013, TITAN).parent = turn
    if runs(500, 680):
        a_, b_ = crewspan(500, 680); op = Bot(0, 0, 0)
        for f in range(int(a_), int(b_) + 4, 4):
            t = f / 24; dy = .012 * math.sin(t * 1.3)
            op.pose(f, off=(.02 * math.sin(t * .9), .0), chest=(-.10 + .015 * math.sin(t * 1.1), .015 * math.sin(t * .8), .05 * math.sin(t * .7)), look=(.03 * math.sin(t), .78, 1.36), feet=[(-.17, -.16, .08, 0, .18), (.17, .06, .08, 0, -.16)],
                    wrists=[(-.195, .335 + dy, .935), (.195, .335 - dy, .935)], hands=[((.10, 1, -.25), (.35, -.1, -1)), ((-.10, 1, -.25), (-.35, -.1, -1))], guide=[(-.8, -.3, -.4), (.8, -.3, -.4)], curl=[(-.75, -.9, -.95, -1.0)] * 2)
        op.root.parent = turn; op.root.location = (0, -.70, .25)
        # lighting desk and the hand that gives the cue
        nd = empty(-5.3, 14.1, z, -.86); console(-5.3, 14.1, z, -.86, .93, a_, b_, cue=(546, 612), look=(0, 6.5, 2.4)); lighting_desk(nd)
        nd = empty(6.6, 13.9, z, -.34); cutting_desk(nd); person_at(nd, 6.6, 13.9, z, -.34, 2.2)
        tablet(8.35, 13.2, z, .62, a_, b_, .3, look=(0, 1.9, 1.35))
        lean(-12.75, 15.6, z + 4.46, -math.pi / 2, 1.0, .52, a_, b_, .5, look=(0, 9, -1.6), spread=.42); tablet(-12.9, 19.6, z + 4.46, -math.pi / 2 - .3, a_, b_, 1.7, look=(0, 9, -1.4))
        walk_from(11.0, 8.4, z, .0, 504, a_, b_, box_=True)
    else: lighting_desk(empty(-5.3, 14.1, z, -.86)); cutting_desk(empty(6.6, 13.9, z, -.34)); tablet(-6.3, 13.3, z, -.86, F0, F1, 1); tablet(1.9, 13.0, z, .2, F0, F1, .3)
    # gallery along the left wall
    slab('gallery', [(-HW, 6.6), (-12.4, 6.6), (-12.4, 23.6), (-HW, 23.6)], z + 4.30, .16, GRAPH); box(-12.38, 15.1, z + 4.31, .03, 17, .05, WLINE); box(-12.42, 15.1, z + 5.42, .06, 17, .045, CHAMP); boxes('balusters', [(-12.42, 6.8 + i * .56, z + 4.46, .022, .022, .96) for i in range(31)], TITAN)
    for y in (7.4, 15.1, 22.8): rod2((-14.6, y, z + 4.3), (-12.6, y, z + 9.5), .035, TITAN)
    boxes('acoustic', [(s * (HW - .18), 6 + i * .5, z, .30, .32, 9.4) for s in (-1, 1) for i in range(37)], SOFT); boxes('acoustic line', [(s * (HW - .36), 6 + i * 3.0, z + .3, .02, .035, 8.8) for s in (-1, 1) for i in range(7)], WLINE)
    # set workshop: cases, reflectors, spare frames
    for i, (x, y, w_, d, h) in enumerate([(12.6, 11.2, 1.5, .75, .85), (12.4, 11.25, 1.0, .65, .60), (13.4, 15.0, 1.2, .8, 1.05), (13.3, 17.2, .9, .9, .7), (-9.8, 9.4, 1.3, .7, .75), (10.8, 25.5, 1.6, .9, 1.1)]): bevel(box(x, y, z + .03 + (.85 if i == 1 else 0), w_, d, h, GRAPH), .02); box(x, y, z + .03 + (.85 if i == 1 else 0) + h * .62, w_ + .012, d + .012, .02, CHAMP)
    for x, y, a_, m in ((10.9, 18.6, .5, PORC), (-9.4, 19.4, -.6, PORC)):
        rod2((x, y, z), (x, y, z + 2.5), .018, TITAN); d = product.turned('disc', [(-.008, .62), (.008, .62)], m, 64); d.location = (x, y - .06, z + 2.1); d.rotation_euler = (math.pi / 2 - .1, 0, a_)
        for k in range(3): rod2((x, y, z + .32), (x + .42 * math.cos(k * 2.1), y + .42 * math.sin(k * 2.1), z + .03), .012, TITAN)
    label('FILM STUDIO', 10.4, 25.5, z + 6.5, .60, WPAN, -.25)
    lamp('AREA', (0, 21.2, z + 8.6), 240, (1, .80, .60), 9, (0, 23.5, z + 2.5), False, 2); lamp('AREA', (6.5, 11.5, z + 5.5), 190, WARMW, 3, (6.8, 14.2, z + .8), True, 3); lamp('AREA', (-6.8, 12.0, z + 5), 150, WARMW, 2.4, (-5.4, 14.6, z + .9), True, 2.4)
    lamp('AREA', (-14, 15, z + 8.4), 200, NEUT, 3, (-13.6, 15, z + 4.4), True, 14); lamp('AREA', (12, 14, z + 7.6), 260, NEUT, 4, (12, 14, z), True, 12); lamp('AREA', (0, 33, z + 6), 460, COOLB, 18, (0, 16, z + 1), False, 5); lamp('AREA', (0, 7, z + 8.8), 160, NEUT, 16, (0, 9, z), False, 3)

def lighting_desk(nd):
    bevel(box(0, .68, .86, 1.7, .72, .055, GRAPH), .012).parent = nd; box(0, .33, .87, 1.7, .02, .03, CHAMP).parent = nd
    for s in (-1, 1): bevel(box(s * .74, .70, 0, .05, .60, .86, CHAMP), .012).parent = nd
    boxes('slots', [(-.60 + i * .086, .52, .915, .010, .22, .004) for i in range(15)], SOFT).parent = nd; boxes('faders', [(-.60 + i * .086, .43 + .15 * abs(math.sin(i * 1.7)), .917, .036, .020, .022) for i in range(15)], PORC).parent = nd; boxes('keys', [(-.62 + i * .062, .72 + j * .05, .915, .036, .030, .010) for i in range(21) for j in range(3)], TITAN).parent = nd
    screen('rig', 0, .98, 1.27, 1.02, .574, .95, 0, -.10, parent=nd)
def cutting_desk(nd):
    bevel(box(0, .76, .690, 2.7, .98, .05, WAL), .012).parent = nd; box(0, .28, .70, 2.66, .012, .02, CHAMP).parent = nd
    for s in (-1, 1): bevel(box(s * 1.22, .76, 0, .05, .80, .69, CHAMP), .012).parent = nd
    boxes('keyboard', [((i - 6.5) * .030, .446 + (j - 2) * .028, .755, .026, .023, .006) for j in range(5) for i in range(14)], TITAN).parent = nd; bevel(box(0, .447, .741, .45, .17, .014, GRAPH), .005).parent = nd
    screen('edit', -.60, 1.02, 1.28, 1.14, .641, 1.0, .15, parent=nd); screen('feed', .60, 1.02, 1.28, 1.14, .641, 1.0, -.15, parent=nd)
    for s in (-1, 1): box(s * .60, 1.12, .74, .04, .025, .3, CHAMP).parent = nd; bevel(box(s * .60, 1.10, .74, .30, .20, .012, CHAMP), .004).parent = nd; bevel(box(s * 1.26, 1.0, .74, .15, .18, .28, GRAPH), .02).parent = nd
    q = screen('feed', 1.0, 3.3, 2.15, 2.9, 1.63, .95, -.10, parent=nd)
    for s in (-1, 1): box(1.0 + s * 1.0, 3.42, 0, .05, .05, 1.4, TITAN).parent = nd; box(1.0 + s * 1.0, 3.42, 0, .06, .8, .03, TITAN).parent = nd
def feedcam(cam, f):
    cam.animation_data_clear(); x = dollyx(f); y = headyaw(f); cam.location = (x - math.sin(y) * .92, 14.02 + math.cos(y) * .92, LZ + 1.395); cam.data.lens = 24 + 5 * ease(504, 672, f)
    cam.rotation_euler = (Vector((LX, LY, LZ + 1.72)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.view_settings.exposure = expo(f)


# ================================================================= C  global commerce, round the halo globe
GX, GY, GZ, GR, HR = -2.6, 20.0, 60.0, 2.12, 3.25
def loft_c():
    z = GZ; hc = z + 4.62; shell(z, STONE, None)
    cyl(GX, GY, z + .006, 4.6, .018, DARKST, 128); hoop(GX, GY, z + .026, 4.62, .022, BRASS); hoop(GX, GY, z + .024, 9.75, .014, BRASS); hoop(GX, GY, z + .024, 12.6, .010, BRASS)
    # --- the world as the lamp
    halo = empty(GX, GY, hc); me = bpy.data.meshes.new('great halo'); V, F = [], []; n, k = 200, 28
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(k): b_ = 2 * math.pi * j / k; q = HR + .135 * math.cos(b_); V.append((q * math.cos(a), .17 * math.sin(b_), q * math.sin(a)))
    F = [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for i in range(n) for j in range(k)]
    me.from_pydata(V, [], F); me.materials.append(BRASS); me.polygons.foreach_set('use_smooth', [True] * len(F)); o = bpy.data.objects.new('great halo', me); C.objects.link(o); o.parent = halo; hoop(0, 0, 0, HR - .142, .018, WLINE, 'y', 200).parent = halo
    rod2((GX, GY, hc + HR), (GX, GY, z + 9.6), .045, BRASS); rod2((GX, GY, hc - HR + .05), (GX, GY, hc - GR + .02), .035, BRASS); cyl(GX, GY, z + .02, 1.15, .10, BRASS, 96); rod2((GX, GY, z + .1), (GX, GY, hc - HR), .06, BRASS)
    tilt = empty(GX, GY, hc); tilt.rotation_euler.x = .46; globe = empty(parent=tilt); keyed(globe, 'rotation_euler', [(0, (0, 0, 1.6)), (200, (0, 0, 1.1)), (668, (0, 0, .86)), (752, (0, 0, .02)), (812, (0, 0, -.05))])
    sea = pb('night sea', (.010, .026, .046), .14, .25, .6, emit=1, ecol=(1, .72, .42)); keyed(sea.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', [(0, 1.5), (200, 1.5), (672, 3.6), (680, 2.9), (706, .012)])
    q = product.turned('sea', [(GR * math.sin(math.pi * (i / 48 - .5) * .997), GR * math.cos(math.pi * (i / 48 - .5) * .997)) for i in range(49)], sea, 96); q.parent = globe
    ns = {}; exec('polys=[' + source('displays.py').split('polys=[')[1].split('def geo')[0], ns); L0 = 78
    def at(lon, lat, rad): a, b_ = D2R(lon - L0), D2R(lat); return Vector((rad * math.cos(b_) * math.sin(a), -rad * math.cos(b_) * math.cos(a), rad * math.sin(b_)))
    def inside(x, y, P_):
        c_ = False
        for (x0, y0), (x1, y1) in zip(P_, P_[1:] + P_[:1]):
            if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: c_ = not c_
        return c_
    V, F = [], []; lat = -58.
    while lat < 80:
        m = max(6, int(360 * math.cos(D2R(lat)) / 2.05))
        for i in range(m):
            lon = -180 + 360 * (i + .5 * (int(lat * 2) % 2)) / m
            if any(inside(lon, lat, P_) for P_ in ns['polys']):
                c_ = at(lon, lat, GR + .012); u = c_.cross(Vector((0, 0, 1))).normalized(); v = c_.cross(u).normalized(); n_ = len(V)
                V += [tuple(c_ + .029 * (u * math.cos(a) + v * math.sin(a))) for a in [math.pi / 3 * j for j in range(6)]]; F.append(tuple(range(n_ + 5, n_ - 1, -1)))
        lat += 2.0
    mesh('land', V, F, pb('land light', (.9, .8, .62), .5, emit=1.9, ecol=(1, .82, .58))).parent = globe
    gr = pb('graticule', (.12, .30, .40), .5, emit=.35, ecol=(.35, .62, .85))
    for a in range(0, 180, 30): tube([at(a, 0, 1)] and [tuple(at(a, q, GR + .004)) for q in range(-90, 271, 6)], .0035, gr, res=1).parent = globe
    for b_ in (-30, 0, 30, 60): tube([tuple(at(a, b_, GR + .004)) for a in range(0, 360, 5)], .0035, gr, True, 1).parent = globe
    A0, A1, LO = at(13, 52, 1), at(139.7, 35.6, 1), at(-.1, 51.5, 1); om = A0.angle(A1); rt = pb('route', (1, .55, .16), .5, emit=3.4, ecol=(1, .42, .09)); pts = []
    for i in range(81): u = i / 80; d = (A0 * math.sin((1 - u) * om) + A1 * math.sin(u * om)) / math.sin(om); pts.append(d.normalized() * (GR + .03 + .52 * math.sin(math.pi * u)))
    o = tube(pts, .030, rt, name='route'); o.parent = globe; o.data.bevel_factor_mapping_end = 'SPLINE'; keyed(o.data, 'bevel_factor_end', [(702, 0), (752, 1)])
    for f_, h in ((0, True), (702, False)): o.hide_render = h; o.keyframe_insert('hide_render', frame=f_)
    comet = product.turned('comet', [(.075 * math.sin(math.pi * (i / 12 - .5) * .99), .075 * math.cos(math.pi * (i / 12 - .5) * .99)) for i in range(13)], pb('comet', (1, .9, .75), .5, emit=16, ecol=(1, .86, .62)), 24); comet.parent = globe
    for f in range(700, 756, 2): u = ease(702, 752, f); comet.location = pts[min(80, int(u * 80))]; comet.keyframe_insert('location', frame=f)
    for f_, h in ((0, True), (702, False), (754, True)): comet.hide_render = h; comet.keyframe_insert('hide_render', frame=f_)
    for nm, p, f_on in (('Berlin', A0, 690), ('Tokyo', A1, 750)):
        e = empty(parent=globe); e.location = p * (GR + .02); e.rotation_euler = p.to_track_quat('Z', 'Y').to_euler(); hoop(0, 0, .01, .115, .016, rt, seg=48).parent = e; add(cyl(0, 0.0001, 0, .055, .03, rt), e); w_ = hoop(0, 0, .015, .16, .010, rt, seg=48); w_.parent = e
        for i in range(4): f_ = f_on + i * 20; w_.scale = (1, 1, 1); w_.keyframe_insert('scale', frame=f_); w_.scale = (1.9, 1.9, 1); w_.keyframe_insert('scale', frame=f_ + 19)
        for q in e.children:
            for f_, h in ((0, True), (f_on, False)): q.hide_render = h; q.keyframe_insert('hide_render', frame=f_)
        # names stay upright and face the visitor while the world turns beneath them
        cu = label(nm, 0, 0, 0, .34, pb('city name', (1, .95, .86), .5, emit=3.6, ecol=(1, .93, .82)), font='/usr/share/fonts/truetype/lato/Lato-Bold.ttf' if Path('/usr/share/fonts/truetype/lato/Lato-Bold.ttf').exists() else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
        from mathutils import Matrix as M_
        for f in range(684, 814, 3):
            sc.frame_set(f); a = globe.rotation_euler.z; w = M_.Rotation(.46, 3, 'X') @ (M_.Rotation(a, 3, 'Z') @ (p * (GR + .3))); cu.location = Vector((GX + w.x + (.98 if nm == 'Berlin' else -.10), GY - GR - .22, hc + w.z - .52)); cu.keyframe_insert('location', frame=f)
        w2 = .66 if nm == 'Berlin' else .67; plate = bevel(box(0, 0, 0, w2 * 2, .31 * 2 * .82, .03, GRAPH), .02); plate.parent = cu; plate.location = (0, 0, -.045)
        for o in (cu, plate):
            for f_, h in ((0, True), (f_on, False)): o.hide_render = h; o.keyframe_insert('hide_render', frame=f_)
    # --- three shops and the first order
    for nm, x, y, yaw, w in (('shop2', 4.05, 20.6, -.16, 4.5), ('shop1', 10.4, 19.6, -.46, 4.5), ('shop0', -11.2, 20.4, .42, 4.5)):
        e = empty(x, y, z, yaw); screen(nm, 0, 0, 3.02, w, w * 680 / 1200, .95, parent=e); [add(box(s * w * .36, .10, 0, .06, .06, 1.8, CHAMP), e) for s in (-1, 1)]
        oval(0, .10, 0, w * .44, .30, .06, CHAMP, .98, .015, 3).parent = e
    e = empty(4.05, 20.6, z, -.16); card = screen('order', 0, 0, 6.05, 5.0, 5.0 * 620 / 1200, .92, parent=e)
    keyed(card, 'location', [(0, (0, .12, 4.3)), (742, (0, .12, 4.3)), (757, (0, 0, 6.10))]); keyed(card, 'scale', [(0, (.9, 1, .02)), (742, (.9, 1, .02)), (757, (1, 1, 1))])
    for o in [card] + list(card.children):
        for f_, h in ((0, True), (742, False)): o.hide_render = h; o.keyframe_insert('hide_render', frame=f_)
    # --- curved counters round the globe
    zf = z + .012
    for a0, a1 in ((205, 250), (112, 152), (300, 338)): bank(GX, GY, 8.7, a0, a1, zf, True)
    for i, (a, scr) in enumerate([(212, ('parcels', 'shop0')), (227, ('shop1', 'parcels')), (242, ('shop0', 'mobile')), (119, ('parcels', 'shop2')), (132, ('shop2', 'cart')), (145, ('shop1', 'parcels')), (308, ('parcels', 'shop1')), (328, ('shop0', 'parcels'))]):
        x, y = polar(8.7, a, GY, GX); yaw = math.pi - D2R(a); nd = empty(x, y, zf, yaw); workstation(nd, scr, props=i % 3)
        if i not in (2,): person_at(nd, x, y, zf, yaw, .43 * i)
        else: base_chair(x, y, zf, yaw + .4)
    # dispatch table, right
    oval(10.6, 13.6, zf + .86, 1.9, .75, .06, WAL, .98, .02, 3.2); [oval(x, 13.6, zf, .36, .40, .86, CHAMP, .7, .02, 2.2) for x in (9.4, 11.8)]
    for x, y, h_, t in ((9.6, 13.7, 0, 'BERLIN'), (11.9, 13.75, 0, 'LONDON'), (10.05, 13.72, 0, 'TOKYO'), (9.82, 13.72, .305, 'TOKYO')): p = parcel(t); p.location = (x, y, zf + .92 + h_)
    a_, b_ = crewspan(672, 812) if runs(668, 812) else (F0, F1)
    lean(10.9, 14.72, zf, math.pi, .92, .55, a_, b_, 1.2, look=(0, .8, 1.05), tap=True); tablet(12.7, 12.5, zf, .95, a_, b_, .5, look=(0, 2.2, 1.2)); present(1.55, 17.2, zf, .62, (.2, 4.6, 5.2), a_, b_, 1.4, look=Vector((.4, 5.2, 4.9))); tablet(-8.7, 17.4, zf, -1.1, a_, b_, 2.3, look=(0, 6, 4.2)); tablet(.9, 25.7, zf, 2.55, a_, b_, .9, look=(0, 6, 4.0))
    walk_from(8.2, 10.4, zf, math.pi / 2, 660, a_, b_, box_=True, tag='TOKYO') if F1 > 660 else None
    walk_from(-13.4, 14.2, zf, -.15, 660, a_, b_) if F1 > 660 else None
    # --- rings of light, and a slow rain of glass drops at the edges of the room
    for rad, zz, th in ((5.6, z + 8.75, .030), (8.6, z + 9.05, .026), (11.4, z + 8.45, .024)):
        hoop(GX, GY, zz, rad, .055, GRAPH, seg=160); hoop(GX, GY, zz - .055, rad, th, WPAN, seg=160)
        for i in range(8): x, y = polar(rad, i * 45 + rad, GY, GX); rod2((x, y, zz), (x, y, z + 9.6), .008, TITAN) if abs(x) < half(y) - .3 and 5.6 < y < YR - .3 else None
    drops = []; q = random.Random(9)
    for i in range(150):
        x, y = q.uniform(-15, 15), q.uniform(15, 33)
        if abs(x) > half(y) - .8 or math.hypot(x - GX, y - GY) < 9.2: continue
        drops.append((x, y, z + 4.6 + 3.8 * q.random() ** .7))
    boxes('drop wires', [(x, y, h, .008, .008, z + 9.55 - h) for x, y, h in drops], TITAN)
    dm = product.turned('drop', [(-.09, .012), (-.075, .045), (-.03, .062), (.03, .050), (.10, .010)], OPAL, 20); dm.location = drops[0]
    for p in drops[1:]: o = bpy.data.objects.new('drop', dm.data); C.objects.link(o); o.location = p; e = o.modifiers.new('e', 'EDGE_SPLIT')
    boxes('blades', [(s * (HW - .30), 6.2 + i * 1.15, z, .62, .16, 9.5) for s in (-1, 1) for i in range(16)], STONE2); boxes('blade light', [(s * (HW - .10), 6.2 + i * 1.15 + .57, z + .05, .03, .06, 9.3) for s in (-1, 1) for i in range(15)], WLINE)
    label('GLOBAL COMMERCE', 12.1, 24.6, z + 7.35, .54, WPAN, -.3)
    lamp('AREA', (GX + 1.5, 9.5, z + 8.9), 620, WARMW, 2.6, (GX, GY, hc), True, 2.6); lamp('AREA', (4.5, 12, z + 8.6), 980, WARMW, 7, (4, 13, z), True, 5); lamp('AREA', (-9.5, 14, z + 8.6), 800, WARMW, 6, (-9, 15, z), True, 5); lamp('AREA', (10.5, 20, z + 8.6), 760, WARMW, 6, (10, 20, z), True, 6); lamp('AREA', (-2, 28.5, z + 8.6), 700, NEUT, 12, (-2, 28, z), True, 5)
    lamp('AREA', (-7.5, 12.5, z + 8.2), 330, NEUT, 2.2, (GX, GY, hc), True, 2.2); lamp('AREA', (5, 29, z + 7.2), 620, COOLB, 4, (GX, GY, hc), False, 4); lamp('AREA', (-10, 29, z + 5), 360, COOLB, 4, (GX, GY, hc - 1), False, 4); lamp('AREA', (0, 6.4, z + 7), 220, NEUT, 14, (0, 14, z + 1), False, 2)
    for x, y, h, sd in ((13.6, 26.0, 4.4, 12), (-13.0, 26.4, 4.2, 14), (13.9, 8.2, 3.9, 21)): tree(x, y, zf, h, sd)


# ================================================================= the camera
def hero_matrix():
    from mathutils import Matrix
    return Matrix.Translation((*polar(28.5, 6.4), AZ + .462)) @ Matrix.Rotation(-D2R(6.4), 4, 'Z')
def hero(p, a, lens):
    M = hero_matrix()
    return [*(M @ Vector(p)), *(M @ Vector(a)), lens]
SHOT_A = [(140, [17.6, -56, 61.5, .0, 6, 54, 30]), (160, [8.0, -25, 51.4, -.2, 10, 47.6, 27]), (181, [2.7, -4.6, 45.6, -.7, 14.5, 44.0, 24.5]), (196, [2.0, .7, 44.3, -1.0, 15.2, 43.0, 23.5]), (224, [2.05, 4.9, 43.15, -1.15, 14.4, 42.05, 24]), (258, [1.65, 7.7, 42.3, -.95, 13.4, 41.65, 26]),
          (292, [1.45, 9.0, 41.98, -.85, 13.0, 41.66, 28]), (316, [1.9, 9.9, 42.1, -.55, 13.4, 41.72, 28]), (342, [4.1, 13.6, 43.0, .6, 21.5, 41.8, 25.5]), (364, [5.0, 17.3, 43.25, 1.9, 24.2, 41.6, 25])]
SHOT_A += [(386, hero((1.75, -2.15, 2.12), (.10, .75, 1.0), 26)), (408, hero((1.16, -.66, 1.84), (.10, .80, .97), 26.5)), (450, hero((1.00, -.46, 1.74), (.14, .84, 1.00), 27)), (480, hero((.74, -.30, 1.46), (.33, .90, 1.11), 30)), (504, hero((.66, -.22, 1.40), (.38, .90, 1.13), 31))]
SHOT_B = [(504, [-1.6, 1.3, 48.8, -.5, 17, 49.9, 24]), (524, [-1.8, 1.6, 52.3, -.4, 18, 51.9, 24]), (546, [-2.0, 3.6, 56.0, .1, 18.6, 52.5, 23.5]), (574, [.2, 7.6, 54.4, .0, 18.9, 51.9, 24.5]), (598, [1.75, 10.3, 52.75, -.05, 18.9, 51.75, 26]), (626, [1.75, 12.9, 52.10, .0, 19, 51.90, 29.5]), (644, [1.38, 13.95, 52.04, .0, 19, 51.96, 32]), (660, [1.0, 14.75, 52.02, 0, 19, 51.97, 34]), (672, [.80, 15.2, 51.99, 0, 19, 51.97, 35])]
SHOT_C = [(672, [-.35, 9.2, 64.75, -2.6, 20, 64.62, 26]), (700, [.8, 5.4, 65.4, -1.2, 20, 64.2, 24]), (734, [2.0, 2.9, 65.2, .9, 20, 63.8, 24]), (772, [2.1, 5.8, 64.5, .75, 20.4, 64.3, 27.5]), (808, [1.7, 8.0, 64.2, .55, 20.4, 64.45, 31])]
def expo(f): return -.22 * ease(150, 192, f)
def dof(cam, f):
    d = cam.data.dof; d.use_dof = f > 392 and (f < 504 or f > 628) and f < 672
    if not d.use_dof: return
    p = Vector(camera(f)[:3])
    if f < 504: q = hero_matrix() @ Vector((.25, .82, 1.08)); d.aperture_fstop = 5.6 - 2.4 * ease(392, 420, f)
    else: q = Vector((LX, LY, 51.97)); d.aperture_fstop = 6.0 - 3.4 * ease(628, 660, f)
    d.focus_distance = (q - p).length
