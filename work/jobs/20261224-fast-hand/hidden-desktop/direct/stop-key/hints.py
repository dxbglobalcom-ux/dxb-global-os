"""What accessibility tells of a hint under a resting mouse: the program's word, and the compositor's window."""
from bench import *
from gi.repository import Atspi
import tree
w=cam._windows
def tips():
    def ask():
        out=[]
        for p in tree.children(Atspi.get_desktop(0)):
            if p.get_name() not in ("gnome-text-editor","org.gnome.Nautilus","gnome-shell","google-chrome","Google Chrome","xdg-desktop-portal-gnome"): continue
            stack=[(p,0)]
            while stack:
                t,d=stack.pop()
                for c in tree.all_children(t) if d<3 else []:
                    r=c.get_role_name(); s=c.get_state_set()
                    if d==0 or "tip" in r:
                        e=None
                        try: e=c.get_component_iface() and c.get_extents(Atspi.CoordType.WINDOW); e=e and (e.x,e.y,e.width,e.height)
                        except Exception as x: e=str(x)[:40]
                        out.append((p.get_name(),d,r,c.get_name(),s.contains(Atspi.StateType.SHOWING),s.contains(Atspi.StateType.VISIBLE),e))
                    if d<2 and r!="document web": stack.append((c,d+1))
        return out
    return w._asker.ask(ask)
def show(label):
    l=cam.eye.look(); say(label,"| holder",l.holder,"| windows",[(p.id[-5:],p.title[:20],p.at,p.size) for p in l.windows]); 
    for t in tips(): say("      ",t)
def said(x,y):
    """The chain from what lies under this screen point up: role, name, description, help."""
    l=cam.eye.look(); win=next((p for p in l.windows if p.id==l.holder),None)
    def ask():
        f=w._front_window(); t=f.get_accessible_at_point(x-win.at[0],y-win.at[1],Atspi.CoordType.WINDOW); out=[]
        while t is not None and len(out)<9:
            try: h=t.get_help_text()
            except Exception: h="?"
            out.append((t.get_role_name(),t.get_name(),t.get_description(),h)); t=t.get_parent()
        return out
    try: return w._asker.ask(ask)
    except Exception as e: return repr(e)
def hover(hand,x,y,label):
    hand.move(5,700); time.sleep(.8); hand.move(x,y); time.sleep(1.4); l=cam.eye.look(); level=[p.id for p in l.windows].index(l.holder); above=[(p.at,p.size) for p in l.windows[level+1:]]
    say(label,(x,y),"above:",above); [say("     ",c) for c in said(x,y)[:5]]; 
    for at,size in above:
        t=time.time(); 
        try: r=Reader(FH,("tur","eng")).words_in(l.picture,(at[0],at[1],at[0]+size[0],at[1]+size[1]))
        except Exception as e: r=repr(e)
        say("      reads",repr(r),f"{time.time()-t:.2f} s")
def probe():
    hand=core.Operator(); start("gnome-text-editor","--new-window",wait=3); l=cam.eye.look(); a=l.area; say(a)
    for dx in (30,75,-30,-75,-120): hover(hand,(a[0] if dx>0 else a[2])+dx,a[1]+23,"editor bar")
    hand.move(1408,542); hand.button("left",True); hand.button("left",False); time.sleep(.3)
    hand._ks(ord("a"),True); hand._ks(ord("a"),False); time.sleep(.3)
    hand._ks(CTRL,True); hand._ks(ord("s"),True); hand._ks(ord("s"),False); hand._ks(CTRL,False); time.sleep(1.5)
    a=cam.eye.look().area
    for x,y in ((1408,542),(1350,600),(a[2]-60,a[1]+23),(a[0]+60,a[1]+23)): hover(hand,x,y,"save window")
    hand.stop(); quiet_desktop()
scene(probe)
