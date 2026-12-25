"""His key held down for 1.5 s while the hand types, and pressed twice: which windows of ours come and go."""
import sys
sys.argv=[sys.argv[0],"Pause","tr"]
exec(open("/tmp/fh13/t/presses2.py").read().replace("scene(main_)",""))
def show():
    global ENV
    (Path("/tmp/fh13/box.env")).write_text("".join(f"export {k}={shlex.quote(ENV[k])}\n" for k in ("FASTHAND_HOME","TEST_PEER_HOME","FASTHAND_BRAIN_COMMAND","XDG_CONFIG_HOME","DISPLAY","XAUTHORITY")))
    gset("org.gnome.desktop.input-sources","sources","[('xkb','tr')]"); say(binder.bind("Pause","/tmp/fh13/t/direct.sh")); time.sleep(2)
    dc.end_browsers(); chrome("/tmp/fh13/t/sayfa.html"); tool("down"); (HOME2/"script.json").write_text(json.dumps({"script":[["click 500 400",*CASES["CAPITALS"]]]*4,"delay":0}))
    note=RUNDIR/"dxb-fast-hand-pressed"
    for name,do in (("held 1.5 s",lambda:his(1.5)),("held 1.5 s",lambda:his(1.5)),("held 0.8 s",lambda:his(.8)),("twice, 0.15 s apart",lambda:(his(),time.sleep(.06),his())),("twice, 0.3 s apart",lambda:(his(),time.sleep(.21),his()))):
        log=begin("CAPITALS")
        if log is None: say(name,"no run began"); rest(); continue
        time.sleep(.5); s0=len(starts()); W.log.clear(); t=time.time(); saw=[]
        th=threading.Thread(target=do); th.start()
        while time.time()-t<3:
            try: v=note.read_text()
            except OSError: v=""
            if v and (not saw or saw[-1]!=v): saw.append(v)
            time.sleep(.002)
        th.join(); e=ends(log)
        d=[json.loads(x) for x in saw if x.startswith("[")]
        say(name,"| end",e and (e[0]["outcome"],round(e[0]["t"]-t,2)),"| starts",len(starts())-s0,"| windows",[(round(a-t,2),k) for a,k,_ in W.log],"| gaps",[(round(b[0]-a[0],2),b[1]) for a,b in zip(d,d[1:])][:8]); time.sleep(1); rest()
    tool("down"); binder.unbind(); dc.end_browsers()
scene(show)
