exec(open("/tmp/fhd-work/moving.py").read())
import glob; os.environ["DISPLAY"]=":3"; os.environ["XAUTHORITY"]=glob.glob("/tmp/fhdx/run/.mutter-Xwaylandauth*")[0]
open(W+"/pressed.log","w").close()
K="/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/custom0/"; G="org.gnome.settings-daemon.plugins.media-keys"
def gs(*a): r=subprocess.run(["gsettings","set",*a],capture_output=True,text=True); r.returncode and print(r.stderr)
gs(G,"custom-keybindings",f"['{K}']"); gs(f"{G}.custom-keybinding:{K}","name","x"); gs(f"{G}.custom-keybinding:{K}","binding","<Control><Alt>j")
gs(f"{G}.custom-keybinding:{K}","command",f"python3 -B {W}/pressed.py stop")
gsd=subprocess.Popen(["/usr/libexec/gsd-media-keys"],stdout=Q,stderr=open(W+"/gsd.log","w")); time.sleep(3)
end_mine(); alone("target"); key(SUPER,LEFT); time.sleep(1); pressed=[]
ALT=0xFFE9
def before(d,hand):
    c=serve_control(hand,"/tmp/fhdx/home/ctl.sock")
    def press(): pressed.append(time.monotonic()); key(CTRL,ALT,ord("j"))
    threading.Timer(4.5,press).start()
from control import serve_control
rows,_=play("stop","yaz",[["click 107 89",'type "'+"bu uzun bir metin "*5+'"']*6],think=1,before=before)
end=rows[-1]; print("pressed→end of run",round(end["m"]-pressed[0],2),"s",end["outcome"]); print(open(W+"/pressed.log").read(), "pressed at",pressed)
# --- key → box
gs(f"{G}.custom-keybinding:{K}","command",f"env GDK_BACKEND=x11 DISPLAY=:3 XAUTHORITY={os.environ['XAUTHORITY']} python3 -B {W}/box.py ask 2.5"); time.sleep(1)
w=Windows(keep.bus); time.sleep(.5)
for n in range(3):
    t=time.monotonic(); key(CTRL,ALT,ord("j"))
    while time.monotonic()-t<4 and "python3" not in (w.now[0][0] or ""): time.sleep(.01)
    print("key → box holds the keyboard",round(time.monotonic()-t,2),"s",w.now[0][:1]); time.sleep(4)
# --- his own hand
def idle(): return keep.bus.call_sync("org.gnome.Mutter.IdleMonitor","/org/gnome/Mutter/IdleMonitor/Core","org.gnome.Mutter.IdleMonitor","GetIdletime",None,None,0,500,None).unpack()[0]
try:
    time.sleep(1); print("idle after 1 s of nothing",idle(),"ms"); keep.move(500,900); time.sleep(.1); print("0.1 s after a mouse move of a virtual mouse",idle(),"ms"); t=time.monotonic(); [idle() for _ in range(50)]; print("one reading",round((time.monotonic()-t)*20,2),"ms")
except Exception as e: print(repr(e))
w.close(); gsd.terminate(); end_mine()
