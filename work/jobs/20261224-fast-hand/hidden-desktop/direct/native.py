"""A native form: the mark by picture, and what accessibility says has the keyboard, and when."""
import sys; which=sys.argv[1:]; sys.argv=sys.argv[:1]
exec(open("/tmp/fh4w/tabs.py").read())
import gi; gi.require_version("Atspi","2.0"); from gi.repository import Atspi
from frontwindow import FrontWindow
def focused(window):
    """(role, name, text, seconds): whatever has the keyboard in this window."""
    t=time.monotonic(); stack=[window]
    while stack:
        x=stack.pop(); s=x.get_state_set()
        if s.contains(Atspi.StateType.FOCUSED): return x.get_role_name(),x.get_name(),(Atspi.Text.get_text(x,0,-1) if x.get_text_iface() else None),round(time.monotonic()-t,3)
        if s.contains(Atspi.StateType.SHOWING): stack.extend(c for c in (x.get_child_at_index(i) for i in range(x.get_child_count())) if c)
    return None,round(time.monotonic()-t,3)
def ask(d,f=focused):
    w=d._windows; return w._asker.ask(lambda: (lambda win: win and f(win))(w._front_window()))
end_mine()
if "form" in which:
    p=subprocess.Popen(["python3",W+"/gtkform.py"],stdout=Q,stderr=Q); time.sleep(4)
    with Desktop(Reader(H)) as d: time.sleep(1); d.eye.look().picture.save(OUT+"/native0.png"); print("at start",ask(d),d.eye.look().front)
    if True:
        at=tuple(map(int,[1500,469])); fill("native",V6,at)
        with Desktop(Reader(H)) as d:
            time.sleep(.5); print("keyboard after it:",ask(d))
            for _ in range(3):
                t=time.monotonic(); d.hand._press(("tab",),lambda:True); was=None; seen=[]
                while time.monotonic()-t<.4:
                    f=ask(d); 
                    if f[:3]!=was: was=f[:3]; seen.append((round(time.monotonic()-t,3),f))
                print("  tab:",seen)
    p.terminate()
if "editor" in which:
    open(H+"/eski.txt","w").write("bu benim eski notum\n"); start("gnome-text-editor",H+"/eski.txt",wait=4)
    with Desktop(Reader(H)) as d: time.sleep(.5); print("editor with a text:",ask(d),d.eye.look().front,d.eye.look().title); d.hand._press(("ctrl","n"),lambda:True); time.sleep(1); print("  after ctrl+n:",ask(d)); d.eye.look().picture.save(OUT+"/editor.png")
    quiet_desktop()
if "files" in which:
    os.makedirs(H+"/dxb-bench",exist_ok=True); open(H+"/dxb-bench/a.txt","w").close(); start("nautilus","--new-window",H+"/dxb-bench",wait=4)
    with Desktop(Reader(H)) as d:
        time.sleep(.5); print("files:",ask(d),d.eye.look().front); 
        for keys in (("tab",),("down",),("ctrl","shift","n"),("escape",),("ctrl","l"),("escape",),("ctrl","f"),("escape",)):
            d.hand._press(keys,lambda:True); time.sleep(.9); print("  ","+".join(keys),ask(d),"| dialog",d._windows.front.dialog(),"| place",d.eye.look().place,"holder",d._windows._front.window and d._windows._front.window.get_role_name())
    quiet_desktop()
