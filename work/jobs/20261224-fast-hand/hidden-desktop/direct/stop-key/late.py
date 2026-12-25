"""The save window that comes late: the same lines with a made-up brain, on the tool of this folder. late.py TOOLDIR N"""
import sys, shutil
from bench import *
from scenes import clean
import shlex
TOOLDIR,N=sys.argv[1],int(sys.argv[2]); HOME2=Path("/tmp/fh13/tool"); FAKE="/home/dxb/DxB Global OS/tools/fast-hand/tests/fake_brain.py"
ENV={**os.environ,"FASTHAND_HOME":str(HOME2),"TEST_PEER_HOME":str(HOME2),"FASTHAND_BRAIN_COMMAND":json.dumps(["python3",FAKE]),"XDG_CONFIG_HOME":H+"/.config"}
def tool(*a): return subprocess.run([sys.executable,"-B",TOOLDIR+"/fasthand.py",*a],env=ENV,capture_output=True,text=True)
def main_():
    tool("down"); (HOME2/"script.json").write_text(json.dumps({"script":[['open "Text Editor"'],["click 710 272",'type "Merhaba, bu bir denemedir."',"press ctrl+s"],["wait 2500","press ctrl+a"],["wait 100","click 901 488","press ctrl+a"]],"delay":2}))
    got=[]
    for n in range(N):
        clean(); quiet_desktop(); before=set((HOME2/"logs").glob("2*.jsonl")); lock=os.open(RUNDIR/"dxb-fast-hand.lock",os.O_RDWR|os.O_CREAT,0o600)
        import fcntl; fcntl.flock(lock,fcntl.LOCK_EX)
        p=subprocess.Popen([sys.executable,"-B",TOOLDIR+"/fasthand.py","run","kaydet","--approve","return","--approve","unnamed","--direct"],env=ENV,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,pass_fds=(lock,),start_new_session=True)
        p.stdin.write(json.dumps({"key":"ab"*32,"mark":"0a1b2c3d","lock":lock}).encode()+b"\n"); p.stdin.close()
        dialog=None; end=time.time()+40
        while p.poll() is None and time.time()<end:
            l=cam.eye.look()
            if dialog is None and l.title=="Save a File": dialog=time.monotonic()
            time.sleep(.03)
        os.close(lock); new=set((HOME2/"logs").glob("2*.jsonl"))-before; r=rows(new.pop()) if new else []
        s=next((x["m"] for x in r if x["ev"]=="step" and x["line"]=="press ctrl+s"),None); shown=[x["m"] for x in r if x["ev"]=="line" and x["line"].startswith("wait")]
        got.append((r[-1]["outcome"],r[-1]["code"]) if r and r[-1]["ev"]=="end" else None); say(n,got[-1],"window after ctrl+s",dialog and s and round(dialog-s,2),"the step was over after",s and shown and round(shown[0]-s,2),[(x["line"][:12],x["outcome"],x.get("why")) for x in r if x["ev"]=="step"][-6:])
    say(TOOLDIR[-40:],{str(g):got.count(g) for g in got}); tool("down"); quiet_desktop()
scene(main_)
