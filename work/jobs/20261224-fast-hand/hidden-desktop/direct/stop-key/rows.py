"""What accessibility calls each height of the sidebar, beside what the mouse itself brings up there."""
from bench import *
from scenes import clean
from gi.repository import Atspi
def probe():
    hand=core.Operator(); w=cam._windows; clean(); quiet_desktop(); start("gnome-text-editor","--new-window",wait=3); hand.move(1000,300)
    hand.move(1408,560); hand.button("left",True); hand.button("left",False); hand._ks(ord("a"),True); hand._ks(ord("a"),False); time.sleep(.3)
    hand.move(1000,300); hand._ks(CTRL,True); hand._ks(ord("s"),True); hand._ks(ord("s"),False); hand._ks(CTRL,False); time.sleep(2)
    l=cam.eye.look(); fr=next(p for p in l.windows if p.id==l.holder); say(fr,l.area); last=None
    def ext():
        t=w._front_window().get_accessible_at_point(1408-fr.at[0],540-fr.at[1],Atspi.CoordType.WINDOW); out=[]
        while t is not None and len(out)<5:
            e=t.get_extents(Atspi.CoordType.WINDOW); out.append((t.get_role_name(),t.get_name()[:12],e.x,e.y,e.width,e.height)); t=t.get_parent()
        return out
    say(w._asker.ask(ext))
    for y in range(505,625,2):
        n=w.keyboard.names_under(1420-fr.at[0],y-fr.at[1])[:2]
        if n!=last: say("y",y,"in the window",y-fr.at[1],n); last=n
    def tip(): return [(p.at,p.size) for p in cam.eye.look().windows if p.size[1]==34 and p.size[0]>0]
    last=None
    for y in range(520,580,4):
        hand.move(1000,300); time.sleep(.25); hand.move(1420,y); time.sleep(.75); t=tip()
        if t!=last: say("mouse at",y,"brings",t); last=t
    hand.stop(); quiet_desktop()
scene(probe)
