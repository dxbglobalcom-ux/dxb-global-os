"""Everything shown on a screen or drawn on a sheet. Frame numbers are film frames (24 fps)."""
import cairo as ca, math
from bisect import bisect_right
from pathlib import Path
OUT = Path(__file__).resolve().parent / 'art'
PHOTO = ca.ImageSurface.create_from_png(str(OUT / 'photo.png'))      # 1000 x 1200
INK, CREAM, MUTE, COP, MINT, NIGHT, GREEN = '25232a', 'f7f2e7', '8fa0ad', 'e0a065', '8fdcc0', '0f1922', '23443f'
c = a = None


def col(h, al=1): c.set_source_rgba(*[int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], al)
def start(w, h, t):
    global c, a
    a = ca.ImageSurface(ca.FORMAT_RGB24, w, h); c = ca.Context(a); rect(0, 0, w, h, t)
def rect(x, y, w, h, t, al=1): col(t, al); c.rectangle(x, y, w, h); c.fill()
def rr(x, y, w, h, r, t, al=1, line=0):
    c.new_path()
    for px, py, s in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)): c.arc(px, py, r, math.radians(s), math.radians(s + 90))
    c.close_path(); col(t, al)
    if line: c.set_line_width(line); c.stroke()
    else: c.fill()
def stroke(x, y, u, v, t, w=2, al=1): col(t, al); c.set_line_width(w); c.move_to(x, y); c.line_to(u, v); c.stroke()
def ring(x, y, r, t, w=0, al=1):
    col(t, al); c.new_path(); c.arc(x, y, r, 0, math.tau)
    if w: c.set_line_width(w); c.stroke()
    else: c.fill()
def txt(x, y, s, size, t, f='Lato', b=False, al=1, right=False):
    c.select_font_face(f, 0, int(b)); c.set_font_size(size); col(t, al)
    if right: x -= c.text_extents(s).x_advance
    c.move_to(x, y); c.show_text(s); c.new_path()
def tick(x, y, r, t=MINT, w=5):
    ring(x, y, r, t, w * .8); col(t); c.set_line_width(w); c.move_to(x - r * .45, y); c.line_to(x - r * .1, y + r * .38); c.line_to(x + r * .48, y - r * .36); c.stroke()
def photo(x, y, w, h, cx=500, cy=640, span=1000, al=1):
    """The catalogue photograph, cropped to a w:h window `span` px wide around (cx, cy)."""
    k = w / span
    c.save(); c.rectangle(x, y, w, h); c.clip(); c.translate(x + w / 2 - cx * k, y + h / 2 - cy * k); c.scale(k, k); c.set_source_surface(PHOTO); c.get_source().set_extend(ca.EXTEND_PAD); c.paint_with_alpha(al); c.restore()
def save(n): a.write_to_png(str(OUT / f'{n}.png'))
def st(lo, hi, f): u = min(1, max(0, (f - lo) / (hi - lo))); return u * u * (3 - 2 * u)


# --- the shop being written, 372-460 -------------------------------------------------------
SRC = ['import { Lamp } from "./Orbis";', '', 'export function Product() {', '  return (', '    <article>', '      <Lamp finish="brass" />', '      <h1>Orbis</h1>',
       '      <p>Brass · 2700 K</p>', '      <Price eur={249} />', '      <button>Add to cart</button>', '    </article>', '  );', '}']
ENDS = [366, 367, 374, 379, 386, 402, 414, 424, 432, 445, 449, 451, 452]
SYN = {'import': 'c9b2f2', 'export': 'c9b2f2', 'return': 'c9b2f2'}


def codeline(x, y, s, size):
    adv = size * .602; word = ''
    c.select_font_face('DejaVu Sans Mono', 0, 0); c.set_font_size(size)
    t = s.strip()
    if t.startswith(('import', 'export', 'return')):
        k = s.index(t[0]); w = t.split(' ')[0]; txt(x, y, s[:k] + w, size, 'c9b2f2', 'DejaVu Sans Mono'); txt(x + adv * (k + len(w)), y, s[k + len(w):], size, 'dfe8ec', 'DejaVu Sans Mono')
    elif '>' in t and t.startswith('<') and not t.endswith('/>') and '</' in t[1:]:
        i, j = s.index('>') + 1, s.index('</'); txt(x, y, s[:i], size, '8ed9c1', 'DejaVu Sans Mono'); txt(x + adv * i, y, s[i:j], size, 'f3c98b', 'DejaVu Sans Mono'); txt(x + adv * j, y, s[j:], size, '8ed9c1', 'DejaVu Sans Mono')
    else: txt(x, y, s, size, '8ed9c1' if t.startswith('<') else 'dfe8ec', 'DejaVu Sans Mono')


def editor(name, lines, shown=None, status='', cursor=None):
    start(1440, 960, NIGHT); rect(0, 0, 1440, 96, '1a2935'); rr(28, 24, 330, 72, 10, NIGHT); txt(60, 70, name, 36, 'f0d7b1', 'DejaVu Sans Mono'); rect(28, 22, 330, 5, COP)
    if status: tick(1190, 50, 21, MINT, 5); txt(1226, 63, status, 38, MINT, b=True)
    y0, dy = 164, 58
    for j, s in enumerate(lines):
        if shown is not None:
            if shown <= 0 and j: break
            part = s[:max(0, shown)]; live = shown <= len(s); shown -= len(s)
        else: part, live = s, False
        if live: rect(0, y0 + j * dy - 42, 1440, 58, '1f313e')
        txt(26, y0 + j * dy, str(j + 1).rjust(2), 32, '5d7484', 'DejaVu Sans Mono'); codeline(112, y0 + j * dy, part, 40)
        if live: rect(112 + len(part) * 40 * .602 + 4, y0 + j * dy - 34, 5, 44, CREAM); break


def page(f):
    W, H = 1440, 960; start(W, H, 'f3eee2')
    rect(0, 0, W, 100, '22302f'); txt(48, 71, 'Orbis', 62, CREAM, 'EB Garamond')
    for x, s in ((900, 'Lamps'), (1060, 'Studio'), (1230, 'Cart')): txt(x, 64, s, 32, CREAM, al=.86)
    wf = 1 - st(446, 452, f); g = 'cfc6b4'
    # wireframe the way a page is really blocked in
    k = st(372, 384, f)
    if wf > 0:
        rect(0, 100, 800, (H - 100) * k, 'e6dfd0')
        if k == 1:
            for r in (242, 226, 118): ring(400, 470, r, g, 3)
            stroke(400, 588, 400, 712, g, 4); rr(288, 724, 224, 36, 8, g, line=3)
        for i, (x, y, w, h) in enumerate([(868, 210, 330, 92), (868, 348, 420, 34), (868, 470, 190, 56), (868, 596, 300, 60), (868, 740, 480, 108)]):
            p = st(376 + i * 4, 386 + i * 4, f)
            if p > 0: rr(868, y, max(12, w * p), h, 8, 'dcd4c5')
    p = st(396, 416, f)
    if p > 0:
        c.save(); c.rectangle(0, 100, 800, (H - 100) * p); c.clip(); photo(0, 100, 800, H - 100, 500, 640, 800); c.restore()
        if p < 1: rect(0, 100 + (H - 100) * p - 3, 800, 6, COP)
    def block(y, h, lo):
        q = st(lo, lo + 6, f)
        if q > 0: rect(840, y, 580, h, 'f3eee2', q)
        return q
    q = block(190, 130, 412)
    if q: txt(862, 302 + 16 * (1 - q), 'Orbis', 150, INK, 'EB Garamond', al=q)
    q = block(336, 60, 422)
    if q: txt(868, 382, 'Brass  ·  2700 K', 44, INK, al=q * .85)
    q = block(455, 90, 430)
    if q: txt(866, 526, '249 €', 72, '7a431d', 'EB Garamond', True, al=q)
    q = block(585, 90, 436)
    if q:
        for i, t in enumerate(('c98f4e', 'b9bec2', '2b2a2d')):
            ring(904 + i * 104, 628, 32 * q, t)
            if i == 0: ring(904, 628, 43 * q, INK, 4)
    q = block(728, 130, 443)
    if q: rr(868, 740, 480, 108, 14, GREEN, q); txt(958, 810, 'Add to cart', 54, CREAM, b=True, al=q)
    if f >= 452: z = st(452, 460, f); rr(1240, 872, 176, 62, 31, GREEN, z); tick(1276, 903, 17, MINT, 4) if z > .5 else None; txt(1304, 916, 'Live', 38, CREAM, b=True, al=z)


# --- other people's real work ---------------------------------------------------------------
CSS = ['.lamp {', '  --brass: #c98f4e;', '  --light: 2700K;', '}', '.lamp .halo {', '  border: 9px solid var(--brass);', '  border-radius: 50%;', '}', '.buy {', '  background: #23443f;', '  color: #f7f2e7;', '}']
CART = ['export async function order(cart) {', '  const pay = await checkout(cart);', '  if (!pay.ok) return retry(cart);', '', '  await stock.reserve("orbis", 1);', '  await ship({', '    to: cart.city,', '    from: "Berlin",', '  });', '  return confirm(cart.email);', '}']


def tests():
    start(1440, 960, NIGHT); rect(0, 0, 1440, 96, '1a2935'); txt(48, 68, 'Orbis shop  /  checks', 42, 'f0d7b1', b=True)
    for i, (s, t) in enumerate([('Product page opens', '0.8 s'), ('Add to cart', '0.2 s'), ('Card payment', '1.1 s'), ('Berlin  ·  London  ·  Tokyo', '3 of 3'), ('Phone and tablet', '6 of 6'), ('Order e-mail', '0.4 s')]):
        y = 196 + i * 126; rr(40, y - 58, 1360, 104, 12, '172632'); tick(100, y - 6, 27, MINT, 6); txt(158, y + 10, s, 48, CREAM); txt(1364, y + 10, t, 42, MUTE, right=True)


def mobile():
    start(1440, 960, '1b2a30')
    for i, x in enumerate((130, 540, 950)):
        rr(x, 60, 360, 840, 44, '0b1116'); rr(x + 14, 74, 332, 812, 34, 'f3eee2'); photo(x + 14, 130, 332, 390, 500, 640, 780); rect(x + 34, 74, 292, 56, 'f3eee2'); txt(x + 40, 118, 'Orbis', 42, INK, 'EB Garamond')
        txt(x + 40, 598, ('Orbis', 'Cart', 'Thank you')[i], 66, INK, 'EB Garamond'); txt(x + 40, 652, ('Brass  ·  2700 K', '1 lamp  ·  249 €', 'On its way')[i], 32, INK, al=.8)
        rr(x + 40, 740, 280, 84, 12, GREEN); txt(x + 66, 794, ('Add to cart', 'Pay now', 'Track it')[i], 38, CREAM, b=True)


def lampline(x, y, s, t, w=2, al=1):
    c.save(); c.translate(x, y); c.scale(s, s); w /= s
    for r in (208, 187): ring(0, 0, r, t, w, al)
    ring(0, 0, 102, t, w, al)
    for x0, y0, x1, y1 in ((-4, 102, -4, 187), (4, 102, 4, 187), (-20, 208, -20, 240), (20, 208, 20, 240), (-114, 240, 114, 240), (-114, 262, 114, 262), (-114, 240, -114, 262), (114, 240, 114, 262)): stroke(x0, y0, x1, y1, t, w, al)
    c.restore()


def dims(x0, x1, y, s, t=COP, size=34): stroke(x0, y, x1, y, t, 2.5); [stroke(x, y - 14, x, y + 14, t, 2.5) for x in (x0, x1)]; c.set_font_size(size); c.select_font_face('Lato', 0, 0); w = c.text_extents(s).x_advance; rect((x0 + x1 - w) / 2 - 12, y - 22, w + 24, 44, '10222c'); txt((x0 + x1 - w) / 2, y + size * .36, s, size, CREAM)


def sheet():
    """Drawing on the light table, 2400 x 900: front, side and plan of the lamp."""
    start(2400, 900, '10222c')
    for i in range(0, 2400, 50): stroke(i, 0, i, 900, '2b4a58', 1.2, .7)
    for i in range(0, 900, 50): stroke(0, i, 2400, i, '2b4a58', 1.2, .7)
    ink = 'e9f3f5'
    stroke(500, 60, 500, 830, COP, 2, .8); stroke(180, 400, 820, 400, COP, 2, .8); lampline(500, 400, 1.35, ink, 4); dims(219, 781, 820, '440 mm')
    stroke(1200, 60, 1200, 830, COP, 2, .8); rr(1186, 120, 28, 562, 14, ink, line=4); ring(1200, 400, 138, ink, 4); rr(1046, 724, 308, 30, 8, ink, line=4); dims(1046, 1354, 820, '240 mm')
    stroke(1540, 400, 2260, 400, COP, 2, .8); stroke(1900, 60, 1900, 780, COP, 2, .8); ring(1900, 400, 154, ink, 4); ring(1900, 400, 138, ink, 3); rr(1619, 384, 562, 32, 16, ink, line=4)
    txt(60, 90, 'Orbis', 78, CREAM, 'EB Garamond'); txt(1000, 90, 'Side', 36, COP, b=True); txt(1590, 90, 'Plan', 36, COP, b=True); txt(2060, 850, 'Scale 1 : 2', 36, CREAM)


def cad(i):
    """Design desks: finish, light and joint studies of the same lamp."""
    start(1440, 960, '12222b')
    for k in range(0, 1440, 48): stroke(k, 96, k, 960, '1f3643', 1.5)
    for k in range(96, 960, 48): stroke(0, k, 1440, k, '1f3643', 1.5)
    rect(0, 0, 1440, 96, '1a2f3a'); txt(48, 68, ('Orbis  /  Finish', 'Orbis  /  Light', 'Orbis  /  Joint')[i], 44, CREAM, b=True)
    if i == 0:
        photo(60, 140, 700, 760, 500, 650, 760)
        for j, (t, n) in enumerate((('c98f4e', 'Brass'), ('b9bec2', 'Nickel'), ('2f2d31', 'Graphite'))): ring(900, 260 + j * 210, 66, t); txt(1000, 276 + j * 210, n, 56, CREAM); ring(900, 260 + j * 210, 80, COP, 6) if j == 0 else None
    elif i == 1:
        lampline(520, 480, 1.3, 'e9f3f5', 4)
        for r in range(170, 460, 40): ring(520, 480, r, 'f3c98b', 3, .75 - r / 700)
        txt(1040, 300, '2700 K', 84, 'f3c98b', 'EB Garamond'); txt(1040, 380, 'Warm, no glare', 40, CREAM); txt(1040, 540, '810 lm', 84, 'f3c98b', 'EB Garamond'); txt(1040, 620, 'Dimmable', 40, CREAM)
    else:
        c.save(); c.rectangle(0, 98, 1440, 862); c.clip(); lampline(560, -330, 4.1, 'e9f3f5', 5); c.restore(); stroke(660, 560, 960, 420, COP, 4); txt(976, 420, 'Hidden screw', 50, CREAM); stroke(1030, 700, 1120, 600, COP, 4); txt(1080, 588, '210 mm', 50, CREAM)


def shop(i):
    city, price, btn, tone = [('Berlin', '249 €', 'In den Warenkorb', '20333c'), ('London', '£219', 'Add to bag', '382c29'), ('Tokyo', '¥39,800', 'カートに入れる', '17352f')][i]
    start(1200, 680, tone); photo(0, 0, 520, 680, 500, 640, 760)
    txt(574, 140, city, 104, CREAM, b=True); txt(576, 236, 'Orbis', 74, CREAM, 'EB Garamond', al=.9); txt(576, 380, price, 88, 'f3c98b', 'EB Garamond', True)
    rr(574, 480, 560, 118, 16, 'f1e6d2'); txt(612, 556, btn, 56 if i < 2 else 58, INK, 'Noto Sans CJK JP' if i == 2 else 'Lato', True)


def order(f):
    k = st(752, 760, f); start(1200, 620, 'f4ecdc'); rect(0, 0, 22, 620, 'c98f4e')
    txt(90, 158, 'First order', 104, INK, b=True); txt(84, 366, 'Tokyo', 246, '7a431d', 'EB Garamond', True); stroke(90, 468, 1110, 468, 'cdbfa6', 3); txt(90, 562, 'Orbis, brass  ·  ¥39,800', 66, INK)
    ring(1040, 128, 66, GREEN)
    if k > 0: c.save(); c.rectangle(970, 58, 140 * k, 140); c.clip(); tick(1040, 128, 48, MINT, 11); c.restore()


def parcels():
    start(1440, 960, NIGHT); rect(0, 0, 1440, 96, '1a2935'); txt(48, 68, 'Orbis  /  Stock and delivery', 44, 'f0d7b1', b=True)
    for i, (s, n, t, d) in enumerate([('Berlin', 48, '249 €', '1 day'), ('London', 36, '£219', '2 days'), ('Tokyo', 24, '¥39,800', '3 days')]):
        y = 170 + i * 256; rr(40, y - 30, 1360, 220, 14, '172632'); photo(60, y - 14, 160, 188, 500, 640, 760); txt(260, y + 62, s, 72, CREAM, b=True); txt(260, y + 142, f'{n} in stock', 46, MUTE); txt(1360, y + 62, t, 60, 'f3c98b', 'EB Garamond', True, right=True); txt(1360, y + 142, d, 46, MINT, right=True)


def edit(f):
    """The film being cut: five shots of the lamp, sound underneath, a moving playhead."""
    start(1440, 810, '141b22'); rect(0, 0, 1440, 84, '1d2831'); txt(44, 60, 'Orbis film', 42, CREAM, b=True); s = max(0, f - 504); txt(1396, 60, f'00:{s // 24:02d}:{s % 24:02d}', 42, 'f3c98b', 'DejaVu Sans Mono', right=True)
    for i, (cx, cy, sp) in enumerate(((500, 640, 1000), (500, 580, 330), (300, 520, 420), (500, 860, 520), (500, 640, 720))): rr(36 + i * 276, 118, 264, 210, 8, '2a3742'); photo(40 + i * 276, 122, 256, 202, cx, cy, sp)
    x = 36 + 1368 * min(1, s / 168)
    for i, (w0, w1, t, n) in enumerate(((0, .42, 'a5703f', 'Halo'), (.43, .74, '7f5a44', 'Light on'), (.75, 1, 'a5703f', 'Orbis'))): rr(36 + 1368 * w0, 360, 1368 * (w1 - w0) - 6, 104, 8, t); txt(56 + 1368 * w0, 426, n, 42, CREAM, b=True)
    rr(36, 490, 1368, 130, 8, '1f4a42'); rr(36, 640, 1368, 130, 8, '27405a')
    for j in range(226):
        u = j * 6 + 44; h = 8 + 40 * abs(math.sin(j * .19) * math.cos(j * .057)) + 10 * abs(math.sin(j * 1.7)); stroke(u, 555 - h, u, 555 + h, MINT, 3); h = 6 + 34 * abs(math.sin(j * .05 + 1)) * abs(math.cos(j * .9)); stroke(u, 705 - h, u, 705 + h, '9cc3f0', 3)
    stroke(x, 96, x, 780, 'ffb469', 6); ring(x, 100, 13, 'ffb469')


def rig(f):
    """Lighting desk: plan of the stage, five lamps and their real levels."""
    start(1440, 810, '141b22'); rect(0, 0, 1440, 84, '1d2831'); txt(44, 60, 'Stage light', 42, CREAM, b=True); k = st(558, 576, f); txt(1396, 60, 'Cue 2' if f >= 558 else 'Cue 1', 42, 'f3c98b', b=True, right=True)
    for i, (n, lo, hi) in enumerate((('Key', .30, .86), ('Fill', .24, .40), ('Rim', .55, .72), ('Halo', .10, .92), ('Set', .40, .52))):
        v = lo + (hi - lo) * k; x = 90 + i * 270; rr(x, 140, 180, 500, 12, '1f2b35'); rr(x + 10, 630 - 480 * v, 160, 480 * v, 8, 'e0a065' if i != 2 else '7fb0e6'); txt(x + 36, 700, n, 46, CREAM, b=True); txt(x + 36, 760, f'{round(v * 100)}%', 42, MUTE)


if __name__ == '__main__':
    for f in range(372, 461):
        page(f); save(f'page-{f:04d}')
        i = bisect_right(ENDS, f); n = sum(map(len, SRC[:i]))
        if i < len(SRC): n += int(len(SRC[i]) * (f - ENDS[i - 1]) / (ENDS[i] - ENDS[i - 1]))
        editor('Orbis.tsx', SRC, n if i < len(SRC) else None, 'Ready' if f >= 452 else ''); save(f'code-{f:04d}')
    editor('lamp.css', CSS); save('css'); editor('order.ts', CART); save('cart'); tests(); save('tests'); mobile(); save('mobile'); sheet(); save('sheet'); parcels(); save('parcels')
    for i in range(3): cad(i); save(f'cad{i}'); shop(i); save(f'shop{i}')
    for f in range(751, 762): order(f); save(f'order-{f:04d}')
    for f in range(504, 673): edit(f); save(f'edit-{f:04d}'); rig(f); save(f'rig-{f:04d}')
    # contact sheet
    s = ca.ImageSurface(ca.FORMAT_RGB24, 1920, 1300); k = ca.Context(s)
    for i, n in enumerate(['code-0420', 'page-0385', 'page-0408', 'page-0460', 'code-0460', 'css', 'cart', 'tests', 'mobile', 'cad0', 'cad1', 'cad2', 'sheet', 'shop0', 'shop1', 'shop2', 'order-0761', 'parcels', 'edit-0560', 'rig-0610']):
        im = ca.ImageSurface.create_from_png(str(OUT / f'{n}.png')); z = min(476 / im.get_width(), 256 / im.get_height()); k.save(); k.translate(i % 4 * 480, i // 4 * 260); k.scale(z, z); k.set_source_surface(im); k.paint(); k.restore()
    s.write_to_png(str(OUT.parent / 'qa/art.png'))
