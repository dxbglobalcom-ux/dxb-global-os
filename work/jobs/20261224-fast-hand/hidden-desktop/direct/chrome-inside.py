"""What accessibility tells of the inside of a Chrome window, in three states."""
exec(open("/tmp/fh4w/moving.py").read())
import gi; gi.require_version("Atspi","2.0"); from gi.repository import Atspi
from tree import children, below
def status(name,value=None):
    from gi.repository import GLib, Gio
    P=("org.a11y.Bus","/org/a11y/bus","org.freedesktop.DBus.Properties")
    if value is None: return keep.bus.call_sync(*P,"Get",GLib.Variant("(ss)",("org.a11y.Status",name)),None,0,500,None).unpack()[0]
    keep.bus.call_sync(*P,"Set",GLib.Variant("(ssv)",("org.a11y.Status",name,GLib.Variant("b",value))),None,0,500,None)
def chrome(): return next((p for p in children(Atspi.get_desktop(0)) if "hrome" in (p.get_name() or "")),None)
def walk(top,limit=4000):
    t=time.monotonic(); n=0; roles={}; focused=[]; fields=[]
    stack=[top]
    while stack and n<limit:
        x=stack.pop(); n+=1
        try:
            r=x.get_role_name(); roles[r]=roles.get(r,0)+1; s=x.get_state_set()
            if s.contains(Atspi.StateType.FOCUSED): focused.append((r,x.get_name()))
            if r in("entry","text","password text","combo box") : fields.append((r,x.get_name(),Atspi.Text.get_text(x,0,-1) if x.get_text_iface() else None))
        except Exception as e: continue
        stack.extend(children(x))
    return n,round(time.monotonic()-t,3),roles,focused,fields
def tell(label):
    c=chrome()
    if c is None: print(label,"no chrome in the tree"); return
    n,s,roles,focused,fields=walk(c); print(label,"things",n,"in",s,"s; focused",focused,"; fields",fields[:14],"; roles",{k:v for k,v in roles.items() if k in("document web","entry","button","push button","panel","frame","section")},flush=True)
def go(label,flags=(),env={},reader=False):
    end_mine(); status("ScreenReaderEnabled",reader); time.sleep(.5)
    mine.append(subprocess.Popen([*CH,*flags,f"--user-data-dir={H}/chrome",f"--app=file://{W}/pages/bilet.html"],env=os.environ|env,stdout=Q,stderr=Q)); time.sleep(6); tell(label)
go("env ACCESSIBILITY_ENABLED=1",env={"ACCESSIBILITY_ENABLED":"1"})
go("env GNOME_ACCESSIBILITY=1",env={"GNOME_ACCESSIBILITY":"1"})
go("ScreenReaderEnabled on before the start",reader=True)
status("ScreenReaderEnabled",False); time.sleep(3); tell("  reader off again, same chrome")
end_mine()
