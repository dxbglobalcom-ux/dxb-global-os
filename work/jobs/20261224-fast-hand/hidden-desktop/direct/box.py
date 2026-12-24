"""A stand-in for the box: box.py ask|sign|question [seconds]. ask/question: an ordinary window with the keyboard; sign: a small one that takes nothing."""
import os,sys,ctypes,time
assert os.environ.get("DISPLAY") in(":3",None) and os.environ.get("WAYLAND_DISPLAY")=="fh-0"
import gi; gi.require_version("Gtk","4.0"); from gi.repository import Gtk,GLib,Gdk
kind,secs=sys.argv[1],float(sys.argv[2]); T0=time.monotonic()
app=Gtk.Application(application_id=None)
def xmove(win,x,y,override):
    gi.require_version("GdkX11","4.0"); from gi.repository import GdkX11
    X=ctypes.CDLL("libX11.so.6"); X.XOpenDisplay.restype=ctypes.c_void_p; d=X.XOpenDisplay(None)
    xid=win.get_surface().get_xid()
    if override:
        class A(ctypes.Structure): _fields_=[("bp",ctypes.c_ulong),("bpx",ctypes.c_ulong),("b",ctypes.c_ulong),("bx",ctypes.c_ulong),("bg",ctypes.c_int),("wg",ctypes.c_int),("bs",ctypes.c_int),("bpl",ctypes.c_ulong),("bpi",ctypes.c_ulong),("su",ctypes.c_int),("em",ctypes.c_long),("dn",ctypes.c_long),("ov",ctypes.c_int),("cm",ctypes.c_ulong),("cu",ctypes.c_ulong)]
        a=A(); a.ov=1; X.XChangeWindowAttributes(ctypes.c_void_p(d),ctypes.c_ulong(xid),ctypes.c_ulong(1<<9),ctypes.byref(a))
    X.XMoveWindow(ctypes.c_void_p(d),ctypes.c_ulong(xid),x,y); X.XSync(ctypes.c_void_p(d),0)
    return X,d,xid
def activate(a):
    w=Gtk.ApplicationWindow(application=a,title="Hızlı El",decorated=False,resizable=False)
    b=Gtk.Box(spacing=12,margin_top=14,margin_bottom=14,margin_start=18,margin_end=18)
    l=Gtk.Label(label={"ask":"Ne yapayım?","sign":"● Çalışıyor · durdurmak için aynı tuş","question":"teklif.pdf zaten var. Üzerine yazılsın mı?"}[kind]); b.append(l)
    if kind=="ask": e=Gtk.Entry(width_chars=50); b.append(e); w.set_focus(e)
    if kind=="question": [b.append(Gtk.Button(label=t)) for t in("Evet","Hayır")]
    w.set_child(b)
    x11="x11" in type(Gdk.Display.get_default()).__name__.lower()
    if kind=="sign":
        w.set_focusable(False); w.realize()
        if x11:
            xmove(w,1400,1380,True)
            import cairo; w.get_surface().set_input_region(cairo.Region())
        n=[0]
        def tick(): n[0]+=1; l.set_label("● "*(1+n[0]%3)+"Çalışıyor · durdurmak için aynı tuş"); return True
        GLib.timeout_add(500,tick)
    w.present()
    if x11:
        GLib.timeout_add(60,lambda:(xmove(w,1400,1380 if kind=="sign" else 200,False),False)[1])
    w.connect("notify::is-active",lambda *_:print(f"box {kind}: active={w.is_active()} at {time.monotonic()-T0:.2f} s",flush=True))
    GLib.timeout_add(int(secs*1000),lambda:(a.quit(),False)[1])
app.connect("activate",activate); app.run([])
