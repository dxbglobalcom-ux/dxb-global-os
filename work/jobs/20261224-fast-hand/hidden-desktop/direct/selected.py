"""Which files are selected in Files, as accessibility tells it; and what a terminal calls its inside."""
import sys; sys.argv=sys.argv[:1]
exec(open("/tmp/fh4w/moving.py").read())
import gi; gi.require_version("Atspi","2.0"); from gi.repository import Atspi
import shutil
def walk(win,test):
    t=time.monotonic(); stack=[win]; out=[]
    while stack:
        x=stack.pop(); s=x.get_state_set()
        if test(x,s): out.append((x.get_role_name(),x.get_name()))
        if s.contains(Atspi.StateType.SHOWING): stack.extend(c for c in (x.get_child_at_index(i) for i in range(x.get_child_count())) if c)
    return out,round(time.monotonic()-t,3)
B=H+"/dxb-bench"; os.makedirs(B,exist_ok=True); [open(f"{B}/{n}.txt","w").close() for n in "abcd"]
end_mine(); start("nautilus","--new-window",B,wait=4)
with Desktop(Reader(H)) as d:
    ask=lambda f: d._windows._asker.ask(lambda: f(d._windows._front_window())); time.sleep(.5)
    sel=lambda w: walk(w,lambda x,s: s.contains(Atspi.StateType.SELECTED))
    for keys in (("home",),("shift","down"),("shift","right"),("ctrl","a")):
        d.hand._press(keys,lambda:True); time.sleep(.7); print("files after","+".join(keys),ask(sel))
quiet_desktop()
for term in ("ptyxis","gnome-terminal","kgx","xterm"):
    if not shutil.which(term): print(term,"not here"); continue
    p=start(term,wait=6)
    with Desktop(Reader(H)) as d:
        time.sleep(.5); w=d._windows; f=w._asker.ask(w._front_window)
        print(term,"front",d.eye.look().front,d.eye.look().title,"| focused",f and w._asker.ask(lambda: walk(w._front_window(),lambda x,s: s.contains(Atspi.StateType.FOCUSED)))); d.eye.look().picture.save(f"{OUT}/term-{term}.png")
    if p.poll() is None: p.terminate()
quiet_desktop()
