exec(open("/tmp/fhd-work/moving.py").read())
import glob; os.environ["DISPLAY"]=":3"; os.environ["XAUTHORITY"]=glob.glob("/tmp/fhdx/run/.mutter-Xwaylandauth*")[0]
def box(kind,secs,back="x11"): return subprocess.Popen(["python3","-B",W+"/box.py",kind,str(secs)],env=os.environ|{"GDK_BACKEND":back},stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL)
def asked(secs,early=False):
    def before(d,hand):
        def out(e):
            if e["ev"]=="question":
                print("   ASK",e["rule"],e["why"],flush=True)
                def serve():
                    p=box("question",secs); 
                    if early: time.sleep(secs-.4)
                    else: p.wait()
                    print("   yes",hand.answer(True,e["n"],e["run"]),flush=True)
                threading.Thread(target=serve).start()
        hand._run.out=out
    return before
end_mine(); beside("target","stream")
play("q3","form",[["press delete"]],think=1.5,before=asked(23),ask_timeout_s=60)
s=box("sign",40); time.sleep(1.5)
play("signed","form",[["click 107 89",'type "ali veli"',"click 111 127",'type "bir not"',"click 51 164"],["press tab"],["click 51 164"]],think=3)
s.terminate(); end_mine()
