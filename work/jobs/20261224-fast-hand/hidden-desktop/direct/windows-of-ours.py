exec(open("/tmp/fhd-work/moving.py").read())
os.environ["DISPLAY"]=":3"; import glob; os.environ["XAUTHORITY"]=glob.glob("/tmp/fhdx/run/.mutter-Xwaylandauth*")[0]
def box(kind,secs,back): return subprocess.Popen(["python3","-B",W+"/box.py",kind,str(secs)],env=os.environ|{"GDK_BACKEND":back},stderr=subprocess.DEVNULL)
end_mine(); alone("target"); key(SUPER,LEFT); time.sleep(1)
with Desktop(Reader(H)) as d:
    def tell(w): l=d.eye.look(); print(f"{w:26} front={l.front!r} place={l.place} title={l.title!r} stack={[(p.id.split('/')[-1],p.size,getattr(p,'at',None)) for p in l.windows]}",flush=True)
    time.sleep(.5); tell("before")
    for back in("wayland","x11"):
        for kind in("ask","sign"):
            p=box(kind,3,back); time.sleep(2); tell(back+" "+kind); d.eye.look().picture.save(f"{OUT}/box-{back}-{kind}.png"); p.wait(); time.sleep(.6); tell("  after it")
end_mine()
