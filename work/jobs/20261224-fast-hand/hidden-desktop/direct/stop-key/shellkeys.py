"""On an empty desktop and over the shell's own menus: who has the keyboard, as accessibility tells it?"""
from bench import *
from gi.repository import Atspi
w=cam._windows
def told():
    l=cam.eye.look()
    def ask():
        sh=w._shell(); st=[(s.get_role_name(),s.get_name(),s.get_state_set().contains(Atspi.StateType.FOCUSED),s.get_state_set().contains(Atspi.StateType.ACTIVE)) for s in __import__('tree').children(sh)]
        for s in __import__('tree').children(sh): s.clear_cache_single()
        f=[(t.get_role_name(),t.get_name()) for t,s in w._shell_things(Atspi.StateType.SHOWING) if s.contains(Atspi.StateType.FOCUSED)]
        return st,f
    return repr(l.front)[:30],l.holder and l.holder[:1],l.overview,w._asker.ask(ask)
def probe():
    hand=core.Operator()
    def combo(*syms):
        for x in syms: hand._ks(x,True); time.sleep(.04)
        for x in reversed(syms): hand._ks(x,False); time.sleep(.04)
    def all_():
        for name,do in (("quick settings",lambda:combo(SUPER,ord("s"))),("calendar",lambda:combo(SUPER,ord("v"))),("window menu",lambda:combo(0xFFE9,0x20)),("run dialog",lambda:combo(0xFFE9,0xFFBF))):
            do(); time.sleep(.8); say("  ",name,told()); combo(ESC); time.sleep(.3); combo(ESC); time.sleep(.7)
        hand._ks(0xFFE9,True); time.sleep(.05); combo(0xFF09); time.sleep(.6); say("   switcher",told()); combo(ESC); hand._ks(0xFFE9,False); time.sleep(.5)
    quiet_desktop(); say("EMPTY",told()); hand.move(1700,700); hand.button("left",True); hand.button("left",False); time.sleep(.4); say("EMPTY, clicked",told()); all_(); say("EMPTY",told())
    start("gnome-text-editor","--new-window",wait=3); say("EDITOR",told()); all_(); say("EDITOR",told())
    hand.stop(); quiet_desktop()
scene(probe)
