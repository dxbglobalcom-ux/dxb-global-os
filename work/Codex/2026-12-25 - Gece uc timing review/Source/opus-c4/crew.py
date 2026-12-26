"""C4 crew. The film's own porcelain robots (C3 mesh forms) with a new full-body poser:
planted-foot walking, leaning, carrying, camera operating. Local +Y is the line of sight, +X the right hand."""
import sys, types
from math import sin, cos, pi, sqrt, exp, atan2, floor
from pathlib import Path
from mathutils import Vector, Matrix, Euler
sys.dont_write_bytecode = True
_src = (Path(__file__).resolve().parent.parent / 'astra-c3/actors.py').read_text()


def typist(x, y, z, yaw=0, phase=0, lo=0, hi=200):
    """The seated C3 performance, baked only over the frames this shot needs."""
    m = types.ModuleType('crew_typist')
    exec(compile(_src.replace('range(144,577,', f'range({int(lo)},{int(hi)},'), 'actors', 'exec'), m.__dict__)
    return m.robot(x, y, z, yaw, 'type', phase)


base = types.ModuleType('crew_base')
exec(compile(_src, 'actors', 'exec'), base.__dict__)
_obj, _key, _aim = base._object, base._key, base._aim
FEM, TIB, HUM, RAD = .427, .437, .302, .275


def ease(a, b, x):
    u = min(1, max(0, (x - a) / (b - a)))
    return u * u * (3 - 2 * u)


def hand_rot(fingers, palm):
    """Euler for a hand whose fingers point along `fingers` and whose palm faces `palm`."""
    y = Vector(fingers).normalized()
    z = -Vector(palm)
    z = (z - y * z.dot(y)).normalized()
    return Matrix((y.cross(z), y, z)).transposed()


class Bot:
    def __init__(s, x, y, z, yaw=0, seated=False, stool=True):
        s.seated = seated
        s.root = _obj(None, 'Crew free')
        s.root.location = (x, y, z)
        s.root.rotation_euler.z = yaw
        s.hip = .552 if seated else .935
        if seated and stool:
            _obj(s.root, 'Studio stool', base._chair)
        s.chest = _obj(s.root, 'Carapace', base._body, (0, 0, s.hip * 1000))
        _obj(s.chest, 'Cervical', base._neck, (0, 18, 0))
        s.head = _obj(s.chest, 'Lens', base._head, (0, 24, 618))
        s.legs, s.arms, s.last = [], [], {}
        for sd in (-1, 1):
            s.legs.append((sd, _obj(s.root, 'Femur', base._thigh), _obj(s.root, 'Tibia', base._shin), _obj(s.root, 'Instep', base._boot)))
            up, lo = _obj(s.root, 'Humerus', base._upper), _obj(s.root, 'Radius', base._lower)
            hand = _obj(s.root, 'Metacarpus ' + str(sd), lambda b, q=sd: base._palm(b, q))
            dig = []
            for j in range(4):
                q = _obj(hand, 'Digit', base._digit, ((j - 1.5) * sd * 20, 81 - (0, 0, 3, 10)[j], 1))
                q.scale.y = (.99, 1.08, 1, .84)[j]
                q.rotation_euler.z = -sd * (j - 1) * .046
                dig.append(q)
            s.arms.append((sd, up, lo, hand, dig))

    def _rot(s, ob, m, f):
        e = m.to_euler('XYZ', ob.rotation_euler)
        _key(ob, 'rotation_euler', e, f)

    def pose(s, f, hip=None, off=(0, 0), chest=(-.03, 0, 0), look=None, headadd=(0, 0, 0), feet=None, wrists=None, hands=None, guide=None, curl=(-.5, -.5)):
        """All positions are root-local metres. feet: ((x,y,z,pitch,yaw) L, R). hands: ((fingers, palm) L, R)."""
        h = s.hip if hip is None else hip
        C0 = Vector((off[0], off[1], h))
        R = Euler(chest).to_matrix()
        _key(s.chest, 'location', C0, f)
        _key(s.chest, 'rotation_euler', Euler(chest), f)
        eye = C0 + R @ Vector((0, .024, .72))
        pitch, yaw = 0, 0
        if look is not None:
            d = Vector(look) - eye
            yaw = max(-1.05, min(1.05, -atan2(d.x, d.y) - chest[2]))
            pitch = max(-.72, min(.5, atan2(d.z, sqrt(d.x ** 2 + d.y ** 2)) - chest[0]))
        _key(s.head, 'rotation_euler', Euler((pitch + headadd[0], headadd[1], yaw + headadd[2])), f)
        # legs
        turn = Matrix.Rotation(chest[2] * .45, 3, 'Z')
        feet = feet or [(sd * .125, -.01 + sd * .05, .08, 0, -sd * .13) for sd in (-1, 1)]
        for (sd, fe, ti, bo), (fx, fy, fz, fp, fw) in zip(s.legs, feet):
            hj = C0 + turn @ Vector((sd * .092, 0, 0))
            an = Vector((fx, fy, fz))
            v = an - hj
            L = min(v.length, FEM + TIB - .004)
            u = v.normalized()
            al = (L * L + FEM ** 2 - TIB ** 2) / (2 * L)
            fwd = Vector((-sin(fw) + sd * .10, cos(fw), 0)) if not s.seated else Vector((sd * .15, 1, .55))
            bend = (fwd - u * fwd.dot(u)).normalized()
            kn = hj + u * al + bend * sqrt(max(1e-6, FEM ** 2 - al * al))
            _aim(fe, hj, kn, f)
            _aim(ti, kn, hj + u * L, f)
            _key(bo, 'location', an, f)
            _key(bo, 'rotation_euler', Euler((fp, 0, fw)), f)
        # arms
        for i, (sd, up, lo, hand, dig) in enumerate(s.arms):
            sh = C0 + R @ Vector((sd * .207, .014, .468))
            if wrists and wrists[i] is not None:
                wr = Vector(wrists[i])
                fing, palm = hands[i]
            else:   # relaxed at the side
                wr = C0 + Vector((sd * .262, .055 + .008 * sin(f * .07 + sd), -.052))
                fing, palm = (0, .12, -1), (-sd, .1, 0)
            v = wr - sh
            if v.length > HUM + RAD - .006:
                v = v.normalized() * (HUM + RAD - .006)
                wr = sh + v
            u = v.normalized()
            al = (v.length ** 2 + HUM ** 2 - RAD ** 2) / (2 * v.length)
            g = Vector(guide[i]) if guide and guide[i] is not None else Vector((sd * .42, -.22, -.25))
            bend = (g - u * g.dot(u)).normalized()
            el = sh + u * al + bend * sqrt(max(1e-6, HUM ** 2 - al * al))
            _aim(up, sh, el, f)
            _aim(lo, el, wr, f)
            _key(hand, 'location', wr, f)
            s._rot(hand, hand_rot(fing, palm), f)
            for j, q in enumerate(dig):
                c = curl[i][j] if isinstance(curl[i], (tuple, list)) else curl[i] + .05 * sin(j * 2.1 + f * .05)
                q.rotation_euler.x = c
                q.keyframe_insert('rotation_euler', index=0, frame=f)


# --- contact-true gait -----------------------------------------------------------------
BALL, HEEL, SOLE = .115, -.055, -.080


def foot(P, u, L):
    """Ankle pose for one foot. P is the ankle y of the flat plant, u the phase from that heel strike, stance is 0-.6."""
    def pivot(pitch, on):
        # keep the contact point `on` where it lies when the foot is flat
        cy, cz = on * cos(pitch) - SOLE * sin(pitch), on * sin(pitch) + SOLE * cos(pitch)
        return on - cy, -cz
    if u < .10:
        p = .30 * (1 - u / .10) ** 1.4
        dy, z = pivot(p, HEEL)
        return P + dy, z, p
    if u < .36:
        return P, .08, 0
    if u < .60:
        p = -.62 * ((u - .36) / .24) ** 1.7
        dy, z = pivot(p, BALL)
        return P + dy, z, p
    k = (u - .60) / .40
    d0, z0 = pivot(-.62, BALL)
    d1, z1 = pivot(.30, HEEL)
    e = k * k * (3 - 2 * k)
    e = .35 * k + .65 * e
    p = -.62 + .92 * ease(.05, .85, k)
    return P + d0 + (2 * L + d1 - d0) * e, z0 + (z1 - z0) * k + .055 * sin(pi * k), p


def walk(x, y, z, heading, f0, f1, L=.60, period=13.0, carry=None, look=None, lead=0, every=1):
    """Walk along `heading` from (x,y) at f0. L step in metres, period in frames per step. Returns (bot, position(f))."""
    b = Bot(x, y, z, heading)
    v = L / period
    for f in range(int(f0), int(f1) + 1, every):
        n = (f - f0) / period + lead          # steps
        yy = (f - f0) * v
        feet = []
        for sd in (-1, 1):
            c = (n + (0 if sd > 0 else 1)) / 2
            k = floor(c)
            u = c - k
            P = (2 * k - (0 if sd > 0 else 1) - lead) * L + .60 * L
            fy, fz, fp = foot(P, u, L)
            feet.append((sd * .085, fy, fz, fp, -sd * .06))
        ph = n * pi
        bob = .905 - .016 * cos(2 * (ph - .32))
        sway = .022 * sin(ph - .3)
        tw = .085 * cos(ph)
        ch = (-.045, .018 * sin(ph), tw)
        wr = hd = gd = None
        cu = (-.55, -.55)
        if carry:
            wr, hd, gd, cu = carry(f, yy, bob)
        else:
            sw = .23 * cos(ph)
            wr, hd = [], []
            for sd in (-1, 1):
                a = -sd * sw
                wr.append((sway + sd * .262, yy + .03 + a, bob - .045 + .30 * a * a * 2.2))
                hd.append(((0, .18 + 1.4 * a, -1), (-sd, .12, 0)))
        lk = look(f, yy) if look else (0, yy + 6, 1.45)
        b.pose(f, hip=bob, off=(sway, yy), chest=ch, look=lk, feet=feet, wrists=wr, hands=hd, guide=gd, curl=cu)
    return b, lambda f: Vector((x, y, z)) + Matrix.Rotation(heading, 3, 'Z') @ Vector((0, (f - f0) * v, 0))


# --- working poses. Each takes a frame range and a phase so that no two robots share a beat ---
def _breath(f, p):
    t = f / 24 + p
    return .010 * sin(1.1 * t), .006 * sin(1.7 * t + 1), t


def lean(x, y, z, yaw, top, reach, f0, f1, phase=0, look=(0, .9, 1.1), spread=.27, every=4, tap=False):
    """Both palms on a surface of height `top`, weight forward."""
    b = Bot(x, y, z, yaw)
    for f in range(int(f0), int(f1) + every, every):
        sx, sy, t = _breath(f, phase)
        g = sin(t * .7)
        wr = [(-spread, reach + .01 * sin(t * .5), top + .052), (spread, reach, top + .052)]
        cu = [(-.02, -.02, -.02, -.04)] * 2
        if tap:
            k = max(0, sin(t * 1.6)) ** 2
            wr[1] = (spread - .10 + .10 * sin(t * .8), reach + .05 + .05 * sin(t * 1.1), top + .062 + .05 * k)
            cu[1] = (-.05, -.55, -.75, -.85)
        b.pose(f, hip=.925, off=(sx * 1.4, -.02 + sy), chest=(-.33 + .02 * g, .012 * sin(t), .05 * sin(t * .6)), look=Vector(look) + Vector((.25 * sin(t * .55), 0, .10 * g)),
               feet=[(-.13, -.14, .08, 0, .12), (.13, .02, .08, 0, -.12)], wrists=wr, hands=[((.12, 1, -.02), (0, 0, -1)), ((-.12, 1, -.02), (0, 0, -1))],
               guide=[(-.7, -.2, .3), (.7, -.2, .3)], curl=cu)
    return b


def present(x, y, z, yaw, target, f0, f1, phase=0, look=None, every=3, low=False, tablet=True):
    """Right hand draws and turns the object in the air, left forearm holds a tablet."""
    b = Bot(x, y, z, yaw)
    T = Vector(target)
    for f in range(int(f0), int(f1) + every, every):
        sx, sy, t = _breath(f, phase)
        a = t * 1.25
        r = Vector((.13 * cos(a) + .04 * sin(2.3 * t), .03 * sin(a * .5), .15 * sin(a)))
        wrR = Vector((.30, .40, 1.27 if not low else 1.12)) + r
        dirR = (T - wrR).normalized()
        wrL = Vector((-.17, .285, 1.055 + sy)) if tablet else None
        b.pose(f, off=(sx * 1.6, sy), chest=(-.07 + .015 * sin(t), .015 * sin(t * .8), -.06 + .09 * sin(t * .62)), look=(look or T) + Vector((.12 * sin(t * .9), 0, .1 * sin(t * .7))),
               wrists=[wrL, wrR], hands=[((.88, .45, .05), (0, -.12, 1)), (tuple(dirR + Vector((0, 0, .15))), (-.55, .15, -.8))],
               guide=[(-.5, -.3, -.5), (.8, -.25, -.55)], curl=[(-.12,) * 4, (-.06, -.30, -.48, -.60)])
    return b


def tablet(x, y, z, yaw, f0, f1, phase=0, look=(0, 2, 1.5), every=4):
    """Reads and taps a tablet, glances up at the work."""
    b = Bot(x, y, z, yaw)
    for f in range(int(f0), int(f1) + every, every):
        sx, sy, t = _breath(f, phase)
        up = exp(-(((t % 5.2) - 2.6) / .8) ** 2)
        tapk = max(0, sin(t * 5.2)) ** 3 * (1 - up)
        wr = [(-.165, .29, 1.075 + sy), (.13 + .03 * sin(t * 1.9), .335 + .02 * sin(t * 2.3), 1.155 - .018 * tapk + .05 * up)]
        lk = Vector((0, .36, 1.12)).lerp(Vector(look), up)
        b.pose(f, off=(sx * 2, sy), chest=(-.05, .02 * sin(t * .7), .07 * sin(t * .5)), look=lk, wrists=wr,
               hands=[((.88, .45, .05), (0, -.12, 1)), ((-.55, .72, -.28), (-.1, -.25, -1))], guide=[(-.5, -.3, -.5), (.7, -.2, -.4)],
               curl=[(-.12,) * 4, (-.05, -.62, -.8, -.9)])
    return b


def console(x, y, z, yaw, top, f0, f1, cue=None, phase=0, look=(0, 4, 2), every=3):
    """Left hand rides the faders. Right arm lifts on the cue frame and holds the light up with an open palm."""
    b = Bot(x, y, z, yaw)
    for f in range(int(f0), int(f1) + every, every):
        sx, sy, t = _breath(f, phase)
        k = ease(cue[0], cue[0] + 16, f) * (1 - ease(cue[1], cue[1] + 20, f)) if cue else 0
        wl = Vector((-.20 + .10 * sin(t * .9), .43 + .05 * sin(t * 1.4), top + .062))
        rest = Vector((.19 + .07 * sin(t * 1.1 + 1), .43 + .04 * sin(t * 1.7), top + .064))
        high = Vector((.42 + .05 * sin(t * 1.3), .36, 1.62 + .05 * sin(t * 1.6)))
        wr = rest.lerp(high, k)
        wr.y += .10 * sin(pi * k)
        fr = Vector((-.05, 1, -.08)).lerp(Vector((.25, .55, .85)), k)
        pr = Vector((0, .05, -1)).lerp(Vector((-.35, .85, -.45)), k)
        lk = Vector((0, .6, top)).lerp(Vector(look), max(k, .35 + .35 * sin(t * .8)))
        b.pose(f, off=(sx, sy), chest=(-.13 + .10 * k, .02 * k, .05 * sin(t * .6) - .10 * k), look=lk, wrists=[wl, wr],
               hands=[((.05, 1, -.08), (0, .05, -1)), (tuple(fr), tuple(pr))], guide=[(-.7, -.3, -.1), (.8, -.3, -.35)], curl=[(-.16, -.2, -.24, -.3), (-.2 + .16 * k,) * 4])
    return b


def carry_box(half, h, reach=.36):
    """Arms for a walker holding a box: palms press the two sides."""
    def arms(f, yy, bob):
        z = bob + h - .905
        return ([(-half - .028, yy + reach - .06, z), (half + .028, yy + reach - .06, z)], [((.10, 1, .02), (1, 0, 0)), ((-.10, 1, .02), (-1, 0, 0))],
                [(-.8, -.3, -.4), (.8, -.3, -.4)], ((-.03,) * 4, (-.03,) * 4))
    return arms


def carry_tablet(f, yy, bob):
    a = .23 * cos((f % 1000) * .2417)
    return ([(-.165, yy + .285, bob + .165), (.262, yy + .03, bob - .04)], [((.88, .45, .05), (0, -.12, 1)), ((0, .18, -1), (-1, .12, 0))],
            [(-.5, -.3, -.5), None], ((-.12,) * 4, -.55))
